const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// XAMPP (MariaDB) JSON column እንደ string ሲመለስ በደህንነት ወደ Array/Object መቀየሪያ
const parseJsonSafe = (value, fallback = null) => {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

// ISO Date string-ን ወደ MySQL DATETIME (YYYY-MM-DD HH:MM:SS) መቀየሪያ
const toMySqlDateTime = (input) => {
  const date = input ? new Date(input) : new Date();
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 19).replace('T', ' ');
};

// የኮርሱ ባለቤት (Instructor) ወይም Admin መሆኑን ማረጋገጫ
const verifyCourseOwner = async (courseId, user) => {
  const [rows] = await pool.query('SELECT id, instructor_id FROM courses WHERE id = ?', [courseId]);
  if (rows.length === 0) return { error: 404, message: 'Course not found.' };
  if (rows[0].instructor_id !== user.id && user.role !== 'admin') {
    return { error: 403, message: 'Forbidden. You can only manage your own courses.' };
  }
  return { course: rows[0] };
};

// Public መስመሮች ላይ Token ካለ ብቻ req.user ለማንበብ
const getOptionalUser = (req) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

// ==========================================
// 1. GET QUIZZES BY COURSE (Public + Optional User Best Score)
// ==========================================
exports.getQuizzesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const user = getOptionalUser(req);

    const [quizzes] = await pool.query(
      `
      SELECT
        q.id, q.course_id, q.title, q.description,
        q.passing_score, q.time_limit_minutes, q.created_at,
        (SELECT COUNT(*) FROM questions qs WHERE qs.quiz_id = q.id) AS question_count
      FROM quizzes q
      WHERE q.course_id = ?
      ORDER BY q.created_at ASC
      `,
      [courseId]
    );

    const attemptMap = new Map();

    if (user && quizzes.length > 0) {
      const [attempts] = await pool.query(
        `
        SELECT
          quiz_id,
          COUNT(*) AS attempts_count,
          MAX(score) AS best_score,
          MAX(CASE WHEN passed = 1 THEN 1 ELSE 0 END) AS has_passed
        FROM quiz_attempts
        WHERE user_id = ? AND quiz_id IN (?)
        GROUP BY quiz_id
        `,
        [user.id, quizzes.map((q) => q.id)]
      );

      attempts.forEach((a) => {
        attemptMap.set(a.quiz_id, {
          attempts_count: Number(a.attempts_count),
          best_score: Number(a.best_score),
          has_passed: Number(a.has_passed) === 1,
        });
      });
    }

    const formatted = quizzes.map((q) => {
      const stat = attemptMap.get(q.id) || {
        attempts_count: 0,
        best_score: null,
        has_passed: false,
      };
      return {
        ...q,
        question_count: Number(q.question_count),
        ...stat,
      };
    });

    res.json({ quizzes: formatted });
  } catch (error) {
    console.error('Get quizzes by course error:', error);
    res.status(500).json({ message: 'Failed to fetch course quizzes.' });
  }
};

// ==========================================
// 2. GET SINGLE QUIZ + QUESTIONS + USER ATTEMPTS
// ==========================================
exports.getQuizById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT q.*, c.title AS course_title, c.instructor_id
      FROM quizzes q
      JOIN courses c ON q.course_id = c.id
      WHERE q.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const quiz = rows[0];
    const isOwnerOrAdmin = quiz.instructor_id === req.user.id || req.user.role === 'admin';

    if (!isOwnerOrAdmin) {
      const [enrollment] = await pool.query(
        'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
        [req.user.id, quiz.course_id]
      );
      if (enrollment.length === 0) {
        return res.status(403).json({
          message: 'Please enroll in this course to take its quizzes.',
        });
      }
    }

    const [questions] = await pool.query(
      `
      SELECT id, quiz_id, question_text, question_type, options, correct_answer, points
      FROM questions
      WHERE quiz_id = ?
      ORDER BY id ASC
      `,
      [id]
    );

    // ለተማሪ correct_answer-ን ደብቀን እንልካለን (ለ Instructor/Admin ብቻ ይታያል)
    const formattedQuestions = questions.map((qs) => {
      const base = {
        id: qs.id,
        quiz_id: qs.quiz_id,
        question_text: qs.question_text,
        question_type: qs.question_type,
        options: parseJsonSafe(qs.options, null),
        points: Number(qs.points) || 1,
      };
      if (isOwnerOrAdmin) {
        base.correct_answer = qs.correct_answer;
      }
      return base;
    });

    const [attempts] = await pool.query(
      `
      SELECT id, score, passed, started_at, submitted_at
      FROM quiz_attempts
      WHERE user_id = ? AND quiz_id = ?
      ORDER BY submitted_at DESC
      LIMIT 10
      `,
      [req.user.id, id]
    );

    res.json({
      quiz,
      questions: formattedQuestions,
      attempts: attempts.map((a) => ({
        ...a,
        score: Number(a.score),
        passed: Boolean(a.passed),
      })),
    });
  } catch (error) {
    console.error('Get quiz by id error:', error);
    res.status(500).json({ message: 'Failed to load quiz details.' });
  }
};

// ==========================================
// 3. CREATE QUIZ (Instructor & Admin)
// ==========================================
exports.createQuiz = async (req, res) => {
  try {
    const {
      course_id,
      title,
      description = '',
      passing_score = 70,
      time_limit_minutes = null,
    } = req.body;

    if (!course_id || !title || !title.trim()) {
      return res.status(400).json({ message: 'course_id and title are required.' });
    }

    const parsedPassing = Number(passing_score);
    if (Number.isNaN(parsedPassing) || parsedPassing < 1 || parsedPassing > 100) {
      return res.status(400).json({ message: 'passing_score must be between 1 and 100.' });
    }

    const parsedTime =
      time_limit_minutes === '' || time_limit_minutes === null || time_limit_minutes === undefined
        ? null
        : Number(time_limit_minutes);

    if (parsedTime !== null && (Number.isNaN(parsedTime) || parsedTime < 1)) {
      return res.status(400).json({ message: 'time_limit_minutes must be at least 1 minute.' });
    }

    const check = await verifyCourseOwner(course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const [result] = await pool.query(
      `
      INSERT INTO quizzes (course_id, title, description, passing_score, time_limit_minutes)
      VALUES (?, ?, ?, ?, ?)
      `,
      [course_id, title.trim(), description.trim() || null, parsedPassing, parsedTime]
    );

    const [created] = await pool.query('SELECT * FROM quizzes WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Quiz created successfully!',
      quiz: created[0],
    });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ message: 'Failed to create quiz.' });
  }
};

// ==========================================
// 4. UPDATE QUIZ (Instructor & Admin)
// ==========================================
exports.updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM quizzes WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Quiz not found.' });

    const existing = rows[0];
    const check = await verifyCourseOwner(existing.course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const {
      title = existing.title,
      description = existing.description,
      passing_score = existing.passing_score,
      time_limit_minutes = existing.time_limit_minutes,
    } = req.body;

    const parsedPassing = Number(passing_score);
    if (Number.isNaN(parsedPassing) || parsedPassing < 1 || parsedPassing > 100) {
      return res.status(400).json({ message: 'passing_score must be between 1 and 100.' });
    }

    const parsedTime =
      time_limit_minutes === '' || time_limit_minutes === null || time_limit_minutes === undefined
        ? null
        : Number(time_limit_minutes);

    await pool.query(
      `
      UPDATE quizzes
      SET title = ?, description = ?, passing_score = ?, time_limit_minutes = ?
      WHERE id = ?
      `,
      [title.trim(), description ? description.trim() : null, parsedPassing, parsedTime, id]
    );

    const [updated] = await pool.query('SELECT * FROM quizzes WHERE id = ?', [id]);
    res.json({ message: 'Quiz updated successfully!', quiz: updated[0] });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({ message: 'Failed to update quiz.' });
  }
};

// ==========================================
// 5. DELETE QUIZ (Instructor & Admin)
// ==========================================
exports.deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT course_id FROM quizzes WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Quiz not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    await pool.query('DELETE FROM quizzes WHERE id = ?', [id]);
    res.json({ message: 'Quiz deleted successfully!' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ message: 'Failed to delete quiz.' });
  }
};

// ==========================================
// 6. ADD QUESTION TO QUIZ (Instructor & Admin)
// ==========================================
exports.addQuestion = async (req, res) => {
  try {
    const { quizId } = req.params;
    const {
      question_text,
      question_type = 'mcq',
      options = null,
      correct_answer,
      points = 1,
    } = req.body;

    const [quizRows] = await pool.query('SELECT course_id FROM quizzes WHERE id = ?', [quizId]);
    if (quizRows.length === 0) return res.status(404).json({ message: 'Quiz not found.' });

    const check = await verifyCourseOwner(quizRows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    if (!question_text || !question_text.trim() || !correct_answer || !String(correct_answer).trim()) {
      return res.status(400).json({ message: 'question_text and correct_answer are required.' });
    }

    const validTypes = ['mcq', 'true_false', 'short_answer'];
    if (!validTypes.includes(question_type)) {
      return res.status(400).json({
        message: 'question_type must be mcq, true_false, or short_answer.',
      });
    }

    let formattedOptions = null;
    if (question_type === 'mcq') {
      if (!Array.isArray(options) || options.filter((o) => String(o).trim()).length < 2) {
        return res.status(400).json({
          message: 'Multiple-choice questions require at least 2 options.',
        });
      }
      formattedOptions = JSON.stringify(options.map((o) => String(o).trim()).filter(Boolean));
    } else if (question_type === 'true_false') {
      formattedOptions = JSON.stringify(['True', 'False']);
    }

    const parsedPoints = Math.max(1, Number(points) || 1);

    const [result] = await pool.query(
      `
      INSERT INTO questions (quiz_id, question_text, question_type, options, correct_answer, points)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        quizId,
        question_text.trim(),
        question_type,
        formattedOptions,
        String(correct_answer).trim(),
        parsedPoints,
      ]
    );

    const [created] = await pool.query('SELECT * FROM questions WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Question added successfully!',
      question: {
        ...created[0],
        options: parseJsonSafe(created[0].options, null),
      },
    });
  } catch (error) {
    console.error('Add question error:', error);
    res.status(500).json({ message: 'Failed to add question.' });
  }
};

// ==========================================
// 7. UPDATE QUESTION (Instructor & Admin)
// ==========================================
exports.updateQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const [rows] = await pool.query(
      `
      SELECT qs.*, q.course_id
      FROM questions qs
      JOIN quizzes q ON qs.quiz_id = q.id
      WHERE qs.id = ?
      `,
      [questionId]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Question not found.' });

    const existing = rows[0];
    const check = await verifyCourseOwner(existing.course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const {
      question_text = existing.question_text,
      question_type = existing.question_type,
      options = parseJsonSafe(existing.options, null),
      correct_answer = existing.correct_answer,
      points = existing.points,
    } = req.body;

    let formattedOptions = null;
    if (question_type === 'mcq') {
      formattedOptions = JSON.stringify(
        (Array.isArray(options) ? options : []).map((o) => String(o).trim()).filter(Boolean)
      );
    } else if (question_type === 'true_false') {
      formattedOptions = JSON.stringify(['True', 'False']);
    }

    await pool.query(
      `
      UPDATE questions
      SET question_text = ?, question_type = ?, options = ?, correct_answer = ?, points = ?
      WHERE id = ?
      `,
      [
        question_text.trim(),
        question_type,
        formattedOptions,
        String(correct_answer).trim(),
        Math.max(1, Number(points) || 1),
        questionId,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM questions WHERE id = ?', [questionId]);
    res.json({
      message: 'Question updated successfully!',
      question: {
        ...updated[0],
        options: parseJsonSafe(updated[0].options, null),
      },
    });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Failed to update question.' });
  }
};

// ==========================================
// 8. DELETE QUESTION (Instructor & Admin)
// ==========================================
exports.deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const [rows] = await pool.query(
      `
      SELECT qs.id, q.course_id
      FROM questions qs
      JOIN quizzes q ON qs.quiz_id = q.id
      WHERE qs.id = ?
      `,
      [questionId]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Question not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    await pool.query('DELETE FROM questions WHERE id = ?', [questionId]);
    res.json({ message: 'Question deleted successfully!' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Failed to delete question.' });
  }
};

// ==========================================
// 9. SUBMIT QUIZ & AUTO-GRADE (Student / Enrolled User)
// ==========================================
exports.submitQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers = [], started_at = null } = req.body;

    const [quizRows] = await pool.query(
      `
      SELECT q.*, c.instructor_id
      FROM quizzes q
      JOIN courses c ON q.course_id = c.id
      WHERE q.id = ?
      `,
      [id]
    );

    if (quizRows.length === 0) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const quiz = quizRows[0];
    const isOwnerOrAdmin = quiz.instructor_id === req.user.id || req.user.role === 'admin';

    if (!isOwnerOrAdmin) {
      const [enrollment] = await pool.query(
        'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
        [req.user.id, quiz.course_id]
      );
      if (enrollment.length === 0) {
        return res.status(403).json({
          message: 'You must be enrolled in this course to submit this quiz.',
        });
      }
    }

    const [questions] = await pool.query(
      'SELECT * FROM questions WHERE quiz_id = ? ORDER BY id ASC',
      [id]
    );

    if (questions.length === 0) {
      return res.status(400).json({ message: 'This quiz has no questions yet.' });
    }

    // የተማሪውን መልሶች በ question_id ማደራጀት
    const answerLookup = new Map();
    if (Array.isArray(answers)) {
      answers.forEach((item) => {
        if (item && item.question_id !== undefined) {
          answerLookup.set(Number(item.question_id), String(item.selected_answer ?? '').trim());
        }
      });
    }

    let totalPoints = 0;
    let earnedPoints = 0;

    const gradedBreakdown = questions.map((qs) => {
      const pts = Number(qs.points) || 1;
      totalPoints += pts;

      const selected = answerLookup.get(qs.id) || '';
      const expected = String(qs.correct_answer || '').trim();
      const isCorrect =
        selected.length > 0 && selected.toLowerCase() === expected.toLowerCase();

      if (isCorrect) earnedPoints += pts;

      return {
        question_id: qs.id,
        question_text: qs.question_text,
        question_type: qs.question_type,
        selected_answer: selected,
        correct_answer: expected,
        is_correct: isCorrect,
        points: pts,
        earned_points: isCorrect ? pts : 0,
      };
    });

    const score =
      totalPoints > 0 ? Number(((earnedPoints / totalPoints) * 100).toFixed(2)) : 0;
    const passed = score >= Number(quiz.passing_score);

    // 1. quiz_attempts ቴብል ላይ መመዝገብ
    const [attemptRes] = await pool.query(
      `
      INSERT INTO quiz_attempts (user_id, quiz_id, score, passed, started_at)
      VALUES (?, ?, ?, ?, ?)
      `,
      [req.user.id, id, score, passed, toMySqlDateTime(started_at)]
    );

    const attemptId = attemptRes.insertId;

    // 2. quiz_answers ቴብል ላይ የእያንዳንዱን ጥያቄ መልስ መመዝገብ
    const answerValues = gradedBreakdown.map((item) => [
      attemptId,
      item.question_id,
      item.selected_answer || null,
      item.is_correct,
    ]);

    await pool.query(
      `
      INSERT INTO quiz_answers (attempt_id, question_id, selected_answer, is_correct)
      VALUES ?
      `,
      [answerValues]
    );

    res.status(201).json({
      message: passed
        ? `Congratulations! You passed with ${score}%.`
        : `You scored ${score}%. Minimum passing score is ${quiz.passing_score}%.`,
      attempt: {
        id: attemptId,
        quiz_id: Number(id),
        score,
        passed,
        passing_score: Number(quiz.passing_score),
        earned_points: earnedPoints,
        total_points: totalPoints,
        correct_count: gradedBreakdown.filter((b) => b.is_correct).length,
        total_questions: gradedBreakdown.length,
        submitted_at: new Date().toISOString(),
      },
      results: gradedBreakdown,
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Failed to submit quiz.' });
  }
};

// ==========================================
// 10. GET MY QUIZ ATTEMPTS SUMMARY (ለ StudentDashboard)
// ==========================================
exports.getMyQuizAttempts = async (req, res) => {
  try {
    const [attempts] = await pool.query(
      `
      SELECT
        qa.id, qa.quiz_id, qa.score, qa.passed, qa.submitted_at,
        q.title AS quiz_title, q.passing_score, q.course_id,
        c.title AS course_title
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      JOIN courses c ON q.course_id = c.id
      WHERE qa.user_id = ?
      ORDER BY qa.submitted_at DESC
      LIMIT 20
      `,
      [req.user.id]
    );

    const [passedRows] = await pool.query(
      `
      SELECT COUNT(DISTINCT quiz_id) AS passed_quizzes
      FROM quiz_attempts
      WHERE user_id = ? AND passed = 1
      `,
      [req.user.id]
    );

    res.json({
      passed_quizzes: Number(passedRows[0].passed_quizzes) || 0,
      attempts: attempts.map((a) => ({
        ...a,
        score: Number(a.score),
        passed: Boolean(a.passed),
      })),
    });
  } catch (error) {
    console.error('Get my quiz attempts error:', error);
    res.status(500).json({ message: 'Failed to fetch quiz history.' });
  }
};