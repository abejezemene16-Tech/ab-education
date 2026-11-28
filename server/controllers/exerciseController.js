const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// XAMPP (MariaDB) JSON column እንደ string ሲመለስ በደህንነት ወደ Array/Object መቀየሪያ
const parseJsonSafe = (value, fallback = []) => {
  if (!value) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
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

// Public መስመሮች ላይ Token ካለ ብቻ req.user ለማንበብ (Guest እንዳይከለከል)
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
// SAFE AUTOMATED RULE EVALUATOR (Zero server-side eval)
// ==========================================
const evaluateRules = (
  rules,
  { html = '', css = '', js = '', consoleOutput = '', consoleErrors = [] }
) => {
  const safeHtml = String(html || '');
  const safeCss = String(css || '');
  const safeJs = String(js || '');
  const safeConsole = String(consoleOutput || '');
  const safeErrors = Array.isArray(consoleErrors)
    ? consoleErrors.map((e) => String(e).trim()).filter(Boolean)
    : [];

  const normalizedCss = safeCss.replace(/\s+/g, ' ').toLowerCase();
  const normalizedJs = safeJs.replace(/\s+/g, ' ').toLowerCase();

  const feedback = rules.map((rule, index) => {
    const type = rule.type || 'html_contains';
    const rawValue = String(rule.value || '').trim();
    const lowerValue = rawValue.toLowerCase();
    const message = rule.message || `Rule ${index + 1}: ${type} (${rawValue})`;

    let passed;

    switch (type) {
      case 'html_tag': {
        // ለምሳሌ value: "h1" -> <h1 ...> መኖሩን ይፈትሻል
        const tag = lowerValue.replace(/[<>]/g, '');
        const regex = new RegExp(`<${tag}(\\s|>|\\/)`, 'i');
        passed = regex.test(safeHtml);
        break;
      }
      case 'html_text': {
        // HTML ታጎችን አጽድቶ የተጠየቀው ጽሑፍ መኖሩን ይፈትሻል
        const textOnly = safeHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
        passed = textOnly.includes(lowerValue);
        break;
      }
      case 'html_attr': {
        // ለምሳሌ value: "href" ወይም "class="
        passed = safeHtml.toLowerCase().includes(lowerValue);
        break;
      }
      case 'html_contains': {
        passed = safeHtml.toLowerCase().includes(lowerValue);
        break;
      }
      case 'css_property': {
        // ለምሳሌ value: "color" -> color : መኖሩን ይፈትሻል
        const propRegex = new RegExp(
          `${lowerValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`,
          'i'
        );
        passed = propRegex.test(safeCss);
        break;
      }
      case 'css_contains': {
        // ለምሳሌ value: "display: flex" ወይም "background-color: blue"
        const compactCss = normalizedCss.replace(/\s*:\s*/g, ':');
        const compactVal = lowerValue.replace(/\s+/g, ' ').replace(/\s*:\s*/g, ':');
        passed = compactCss.includes(compactVal);
        break;
      }
      case 'js_contains': {
        passed = normalizedJs.includes(lowerValue.replace(/\s+/g, ' '));
        break;
      }
      case 'console_output': {
        // ከ Sandboxed iframe የተሰበሰበው console.log ውጤት
        passed = safeConsole.toLowerCase().includes(lowerValue);
        break;
      }
      default: {
        passed = `${safeHtml}\n${safeCss}\n${safeJs}`.toLowerCase().includes(lowerValue);
      }
    }

    return {
      rule_index: index + 1,
      type,
      expected: rawValue,
      message,
      passed,
    };
  });

  // ተማሪው script.js ውስጥ ኮድ ጽፎ Syntax/Runtime Error ካለበት እንዳያልፍ መከልከል
  if (safeJs.trim().length > 0 && safeErrors.length > 0) {
    feedback.push({
      rule_index: feedback.length + 1,
      type: 'js_no_errors',
      expected: 'Zero JavaScript errors',
      message: `JavaScript code must run without errors (${safeErrors[0]})`,
      passed: false,
    });
  }

  const passedCount = feedback.filter((f) => f.passed).length;
  const allPassed = feedback.length > 0 ? passedCount === feedback.length : true;

  return {
    status: allPassed ? 'passed' : 'failed',
    passed_count: passedCount,
    total_rules: feedback.length,
    feedback,
  };
};

// ==========================================
// 1. GET EXERCISES BY COURSE (Public + Optional User Status)
// ==========================================
exports.getExercisesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const user = getOptionalUser(req);

    const [exercises] = await pool.query(
      `
      SELECT 
        e.id, e.course_id, e.lesson_id, e.title, e.instructions,
        e.exercise_type, e.starter_html, e.starter_css, e.starter_js,
        e.validation_rules, e.created_at,
        l.title AS lesson_title
      FROM exercises e
      LEFT JOIN lessons l ON e.lesson_id = l.id
      WHERE e.course_id = ?
      ORDER BY e.created_at ASC
      `,
      [courseId]
    );

    let passedSet = new Set();
    let attemptedSet = new Set();

    if (user && exercises.length > 0) {
      const [subs] = await pool.query(
        `
        SELECT exercise_id,
               MAX(CASE WHEN status = 'passed' THEN 1 ELSE 0 END) AS has_passed
        FROM exercise_submissions
        WHERE user_id = ? AND exercise_id IN (?)
        GROUP BY exercise_id
        `,
        [user.id, exercises.map((e) => e.id)]
      );

      subs.forEach((s) => {
        attemptedSet.add(s.exercise_id);
        if (s.has_passed === 1) passedSet.add(s.exercise_id);
      });
    }

    const formatted = exercises.map((ex) => ({
      ...ex,
      validation_rules: parseJsonSafe(ex.validation_rules, []),
      is_passed: passedSet.has(ex.id),
      is_attempted: attemptedSet.has(ex.id),
    }));

    res.json({ exercises: formatted });
  } catch (error) {
    console.error('Get exercises by course error:', error);
    res.status(500).json({ message: 'Failed to fetch course exercises.' });
  }
};

// ==========================================
// 2. GET EXERCISES BY LESSON (ለ LessonViewer Related Exercises)
// ==========================================
exports.getExercisesByLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;

    const [exercises] = await pool.query(
      `
      SELECT 
        e.id, e.course_id, e.lesson_id, e.title, e.instructions,
        e.exercise_type, e.created_at,
        (SELECT COUNT(*) FROM exercise_submissions es
         WHERE es.exercise_id = e.id AND es.user_id = ? AND es.status = 'passed') AS pass_count
      FROM exercises e
      WHERE e.lesson_id = ?
      ORDER BY e.created_at ASC
      `,
      [req.user.id, lessonId]
    );

    const formatted = exercises.map((ex) => ({
      ...ex,
      is_passed: Number(ex.pass_count) > 0,
    }));

    res.json({ exercises: formatted });
  } catch (error) {
    console.error('Get exercises by lesson error:', error);
    res.status(500).json({ message: 'Failed to fetch lesson exercises.' });
  }
};

// ==========================================
// 3. GET SINGLE EXERCISE + PREVIOUS SUBMISSIONS
// ==========================================
exports.getExerciseById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
      SELECT 
        e.*,
        c.title AS course_title, c.instructor_id,
        l.title AS lesson_title
      FROM exercises e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN lessons l ON e.lesson_id = l.id
      WHERE e.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Exercise not found.' });
    }

    const exercise = rows[0];
    const isOwnerOrAdmin =
      exercise.instructor_id === req.user.id || req.user.role === 'admin';

    if (!isOwnerOrAdmin) {
      const [enrollment] = await pool.query(
        'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
        [req.user.id, exercise.course_id]
      );
      if (enrollment.length === 0) {
        return res.status(403).json({
          message: 'Please enroll in this course to practice its exercises.',
        });
      }
    }

    // የተማሪውን የቅርብ 10 ሙከራዎች (Submissions) ማምጣት
    const [submissions] = await pool.query(
      `
      SELECT id, submitted_html, submitted_css, submitted_js, status, feedback, submitted_at
      FROM exercise_submissions
      WHERE user_id = ? AND exercise_id = ?
      ORDER BY submitted_at DESC
      LIMIT 10
      `,
      [req.user.id, id]
    );

    const formattedSubmissions = submissions.map((s) => ({
      ...s,
      feedback: parseJsonSafe(s.feedback, []),
    }));

    res.json({
      exercise: {
        ...exercise,
        validation_rules: parseJsonSafe(exercise.validation_rules, []),
      },
      submissions: formattedSubmissions,
    });
  } catch (error) {
    console.error('Get exercise detail error:', error);
    res.status(500).json({ message: 'Failed to fetch exercise details.' });
  }
};

// ==========================================
// 4. CREATE EXERCISE (Instructor & Admin)
// ==========================================
exports.createExercise = async (req, res) => {
  try {
    const {
      course_id,
      lesson_id = null,
      title,
      instructions,
      exercise_type = 'html',
      starter_html = '',
      starter_css = '',
      starter_js = '',
      validation_rules,
    } = req.body;

    if (!course_id || !title || !title.trim() || !instructions || !instructions.trim()) {
      return res.status(400).json({
        message: 'course_id, title, and instructions are required.',
      });
    }

    if (!Array.isArray(validation_rules) || validation_rules.length === 0) {
      return res.status(400).json({
        message: 'At least one validation rule is required.',
      });
    }

    const validTypes = ['html', 'css', 'javascript', 'combined'];
    if (!validTypes.includes(exercise_type)) {
      return res.status(400).json({
        message: 'exercise_type must be html, css, javascript, or combined.',
      });
    }

    const check = await verifyCourseOwner(course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const [result] = await pool.query(
      `
      INSERT INTO exercises
        (course_id, lesson_id, title, instructions, exercise_type, starter_html, starter_css, starter_js, validation_rules)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        course_id,
        lesson_id || null,
        title.trim(),
        instructions.trim(),
        exercise_type,
        starter_html,
        starter_css,
        starter_js,
        JSON.stringify(validation_rules),
      ]
    );

    const [created] = await pool.query('SELECT * FROM exercises WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Exercise created successfully!',
      exercise: {
        ...created[0],
        validation_rules: parseJsonSafe(created[0].validation_rules, []),
      },
    });
  } catch (error) {
    console.error('Create exercise error:', error);
    res.status(500).json({ message: 'Failed to create exercise.' });
  }
};

// ==========================================
// 5. UPDATE EXERCISE (Instructor & Admin)
// ==========================================
exports.updateExercise = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM exercises WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Exercise not found.' });

    const ex = rows[0];
    const check = await verifyCourseOwner(ex.course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const {
      lesson_id = ex.lesson_id,
      title = ex.title,
      instructions = ex.instructions,
      exercise_type = ex.exercise_type,
      starter_html = ex.starter_html,
      starter_css = ex.starter_css,
      starter_js = ex.starter_js,
      validation_rules,
    } = req.body;

    const rulesJson = Array.isArray(validation_rules)
      ? JSON.stringify(validation_rules)
      : typeof ex.validation_rules === 'string'
        ? ex.validation_rules
        : JSON.stringify(ex.validation_rules);

    await pool.query(
      `
      UPDATE exercises
      SET lesson_id = ?, title = ?, instructions = ?, exercise_type = ?,
          starter_html = ?, starter_css = ?, starter_js = ?, validation_rules = ?
      WHERE id = ?
      `,
      [
        lesson_id || null,
        title.trim(),
        instructions.trim(),
        exercise_type,
        starter_html,
        starter_css,
        starter_js,
        rulesJson,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM exercises WHERE id = ?', [id]);
    res.json({
      message: 'Exercise updated successfully!',
      exercise: {
        ...updated[0],
        validation_rules: parseJsonSafe(updated[0].validation_rules, []),
      },
    });
  } catch (error) {
    console.error('Update exercise error:', error);
    res.status(500).json({ message: 'Failed to update exercise.' });
  }
};

// ==========================================
// 6. DELETE EXERCISE (Instructor & Admin)
// ==========================================
exports.deleteExercise = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT course_id FROM exercises WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Exercise not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    await pool.query('DELETE FROM exercises WHERE id = ?', [id]);
    res.json({ message: 'Exercise deleted successfully!' });
  } catch (error) {
    console.error('Delete exercise error:', error);
    res.status(500).json({ message: 'Failed to delete exercise.' });
  }
};

// ==========================================
// 7. SUBMIT EXERCISE & AUTO-GRADE (Student / Enrolled User)
// ==========================================
exports.submitExercise = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      submitted_html = '',
      submitted_css = '',
      submitted_js = '',
      console_output = '',
      console_errors = [],
    } = req.body;

    const [rows] = await pool.query(
      `
      SELECT e.*, c.instructor_id
      FROM exercises e
      JOIN courses c ON e.course_id = c.id
      WHERE e.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Exercise not found.' });
    }

    const exercise = rows[0];
    const isOwnerOrAdmin =
      exercise.instructor_id === req.user.id || req.user.role === 'admin';

    if (!isOwnerOrAdmin) {
      const [enrollment] = await pool.query(
        'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
        [req.user.id, exercise.course_id]
      );
      if (enrollment.length === 0) {
        return res.status(403).json({
          message: 'You must be enrolled in this course to submit exercises.',
        });
      }
    }

    const rules = parseJsonSafe(exercise.validation_rules, []);
    const evaluation = evaluateRules(rules, {
      html: submitted_html,
      css: submitted_css,
      js: submitted_js,
      consoleOutput: console_output,
      consoleErrors: console_errors,
    });

    const [insertResult] = await pool.query(
      `
      INSERT INTO exercise_submissions
        (user_id, exercise_id, submitted_html, submitted_css, submitted_js, status, feedback)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        req.user.id,
        id,
        submitted_html,
        submitted_css,
        submitted_js,
        evaluation.status,
        JSON.stringify(evaluation.feedback),
      ]
    );

    const [savedRows] = await pool.query(
      'SELECT * FROM exercise_submissions WHERE id = ?',
      [insertResult.insertId]
    );

    res.status(201).json({
      message:
        evaluation.status === 'passed'
          ? 'Great job! All checks passed!'
          : 'Some checks did not pass yet. Review the feedback and try again.',
      ...evaluation,
      submission: {
        ...savedRows[0],
        feedback: parseJsonSafe(savedRows[0].feedback, []),
      },
    });
  } catch (error) {
    console.error('Submit exercise error:', error);
    res.status(500).json({ message: 'Failed to submit exercise.' });
  }
};

// ==========================================
// 8. GET MY EXERCISE SUBMISSIONS SUMMARY (ለ StudentDashboard)
// ==========================================
exports.getMySubmissions = async (req, res) => {
  try {
    const [submissions] = await pool.query(
      `
      SELECT 
        es.id, es.exercise_id, es.status, es.submitted_at,
        e.title AS exercise_title, e.exercise_type, e.course_id,
        c.title AS course_title
      FROM exercise_submissions es
      JOIN exercises e ON es.exercise_id = e.id
      JOIN courses c ON e.course_id = c.id
      WHERE es.user_id = ?
      ORDER BY es.submitted_at DESC
      LIMIT 20
      `,
      [req.user.id]
    );

    const [passedCountRows] = await pool.query(
      `
      SELECT COUNT(DISTINCT exercise_id) AS completed_exercises
      FROM exercise_submissions
      WHERE user_id = ? AND status = 'passed'
      `,
      [req.user.id]
    );

    res.json({
      completed_exercises: Number(passedCountRows[0].completed_exercises) || 0,
      submissions,
    });
  } catch (error) {
    console.error('Get my submissions error:', error);
    res.status(500).json({ message: 'Failed to fetch exercise submissions.' });
  }
};