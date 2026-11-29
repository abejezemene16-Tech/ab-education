const crypto = require('crypto');
const pool = require('../config/db');

// ልዩ የሰርተፍኬት መለያ ኮድ መፍጠሪያ (ለምሳሌ: AB-2026-8F4A9C12)
const generateCertificateCode = () => {
  const year = new Date().getFullYear();
  const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `AB-${year}-${randomHex}`;
};

// ተማሪው ለዚህ ኮርስ ሰርተፍኬት ብቁ መሆኑን የሚፈትሽ ረዳት ፋንክሽን
const evaluateEligibility = async (userId, courseId) => {
  const [courseRows] = await pool.query(
    `
    SELECT c.id, c.title, c.difficulty, u.full_name AS instructor_name, cat.name AS category_name
    FROM courses c
    JOIN users u ON c.instructor_id = u.id
    JOIN categories cat ON c.category_id = cat.id
    WHERE c.id = ?
    `,
    [courseId]
  );

  if (courseRows.length === 0) {
    return { error: 404, message: 'Course not found.' };
  }

  const [enrollment] = await pool.query(
    'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
    [userId, courseId]
  );
  const isEnrolled = enrollment.length > 0;

  // 1. Lessons Completion
  const [lessonStats] = await pool.query(
    `
    SELECT
      COUNT(l.id) AS total_lessons,
      SUM(CASE WHEN lp.is_completed = 1 THEN 1 ELSE 0 END) AS completed_lessons
    FROM course_modules m
    JOIN lessons l ON l.module_id = m.id
    LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
    WHERE m.course_id = ?
    `,
    [userId, courseId]
  );

  const totalLessons = Number(lessonStats[0]?.total_lessons) || 0;
  const completedLessons = Number(lessonStats[0]?.completed_lessons) || 0;

  // 2. Quizzes Completion
  const [quizStats] = await pool.query(
    `
    SELECT
      COUNT(DISTINCT q.id) AS total_quizzes,
      COUNT(DISTINCT CASE WHEN qa.passed = 1 THEN q.id END) AS passed_quizzes
    FROM quizzes q
    LEFT JOIN quiz_attempts qa ON qa.quiz_id = q.id AND qa.user_id = ?
    WHERE q.course_id = ?
    `,
    [userId, courseId]
  );

  const totalQuizzes = Number(quizStats[0]?.total_quizzes) || 0;
  const passedQuizzes = Number(quizStats[0]?.passed_quizzes) || 0;

  // 3. ቀድሞ የወሰደው ሰርተፍኬት ካለ
  const [existingCertRows] = await pool.query(
    `
    SELECT
      cert.id, cert.certificate_code, cert.issued_at,
      u.full_name AS student_name,
      c.id AS course_id, c.title AS course_title, c.difficulty,
      inst.full_name AS instructor_name,
      cat.name AS category_name
    FROM certificates cert
    JOIN users u ON cert.user_id = u.id
    JOIN courses c ON cert.course_id = c.id
    JOIN users inst ON c.instructor_id = inst.id
    JOIN categories cat ON c.category_id = cat.id
    WHERE cert.user_id = ? AND cert.course_id = ?
    `,
    [userId, courseId]
  );

  const hasContent = totalLessons > 0 || totalQuizzes > 0;
  const lessonsDone = totalLessons === 0 || completedLessons >= totalLessons;
  const quizzesDone = totalQuizzes === 0 || passedQuizzes >= totalQuizzes;
  const eligible = isEnrolled && hasContent && lessonsDone && quizzesDone;

  return {
    course: courseRows[0],
    is_enrolled: isEnrolled,
    total_lessons: totalLessons,
    completed_lessons: completedLessons,
    total_quizzes: totalQuizzes,
    passed_quizzes: passedQuizzes,
    lessons_done: lessonsDone,
    quizzes_done: quizzesDone,
    eligible,
    certificate: existingCertRows[0] || null,
  };
};

// ==========================================
// 1. CHECK CERTIFICATE ELIGIBILITY FOR A COURSE
// ==========================================
exports.getCertificateStatus = async (req, res) => {
  try {
    const { courseId } = req.params;
    const status = await evaluateEligibility(req.user.id, courseId);
    if (status.error) {
      return res.status(status.error).json({ message: status.message });
    }
    res.json(status);
  } catch (error) {
    console.error('Certificate status error:', error);
    res.status(500).json({ message: 'Failed to check certificate status.' });
  }
};

// ==========================================
// 2. ISSUE CERTIFICATE (Once Course & Quizzes are Completed)
// ==========================================
exports.issueCertificate = async (req, res) => {
  try {
    const { courseId } = req.params;
    const status = await evaluateEligibility(req.user.id, courseId);

    if (status.error) {
      return res.status(status.error).json({ message: status.message });
    }

    // ቀድሞ ተሰጥቶት ከነበረ ያንኑ ይመልሳል
    if (status.certificate) {
      return res.json({
        message: 'Certificate already issued for this course.',
        certificate: status.certificate,
      });
    }

    if (!status.eligible) {
      return res.status(400).json({
        message:
          'You have not completed all requirements yet. Finish all lessons and pass all course quizzes to earn your certificate.',
        requirements: {
          completed_lessons: status.completed_lessons,
          total_lessons: status.total_lessons,
          passed_quizzes: status.passed_quizzes,
          total_quizzes: status.total_quizzes,
        },
      });
    }

    const code = generateCertificateCode();

    await pool.query(
      `
      INSERT INTO certificates (user_id, course_id, certificate_code)
      VALUES (?, ?, ?)
      `,
      [req.user.id, courseId, code]
    );

    const [createdRows] = await pool.query(
      `
      SELECT
        cert.id, cert.certificate_code, cert.issued_at,
        u.full_name AS student_name,
        c.id AS course_id, c.title AS course_title, c.difficulty,
        inst.full_name AS instructor_name,
        cat.name AS category_name
      FROM certificates cert
      JOIN users u ON cert.user_id = u.id
      JOIN courses c ON cert.course_id = c.id
      JOIN users inst ON c.instructor_id = inst.id
      JOIN categories cat ON c.category_id = cat.id
      WHERE cert.certificate_code = ?
      `,
      [code]
    );

    res.status(201).json({
      message: 'Congratulations! Your certificate has been issued!',
      certificate: createdRows[0],
    });
  } catch (error) {
    console.error('Issue certificate error:', error);
    res.status(500).json({ message: 'Failed to issue certificate.' });
  }
};

// ==========================================
// 3. GET MY CERTIFICATES (ለ StudentDashboard)
// ==========================================
exports.getMyCertificates = async (req, res) => {
  try {
    const [certificates] = await pool.query(
      `
      SELECT
        cert.id, cert.certificate_code, cert.issued_at,
        u.full_name AS student_name,
        c.id AS course_id, c.title AS course_title, c.difficulty,
        inst.full_name AS instructor_name,
        cat.name AS category_name
      FROM certificates cert
      JOIN users u ON cert.user_id = u.id
      JOIN courses c ON cert.course_id = c.id
      JOIN users inst ON c.instructor_id = inst.id
      JOIN categories cat ON c.category_id = cat.id
      WHERE cert.user_id = ?
      ORDER BY cert.issued_at DESC
      `,
      [req.user.id]
    );

    res.json({ certificates });
  } catch (error) {
    console.error('Get my certificates error:', error);
    res.status(500).json({ message: 'Failed to fetch certificates.' });
  }
};

// ==========================================
// 4. PUBLIC VERIFY CERTIFICATE BY CODE (QR Verification)
// ==========================================
exports.verifyCertificate = async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ valid: false, message: 'Certificate code is required.' });
    }

    const [rows] = await pool.query(
      `
      SELECT
        cert.id, cert.certificate_code, cert.issued_at,
        u.full_name AS student_name,
        c.id AS course_id, c.title AS course_title, c.difficulty,
        inst.full_name AS instructor_name,
        cat.name AS category_name
      FROM certificates cert
      JOIN users u ON cert.user_id = u.id
      JOIN courses c ON cert.course_id = c.id
      JOIN users inst ON c.instructor_id = inst.id
      JOIN categories cat ON c.category_id = cat.id
      WHERE UPPER(cert.certificate_code) = ?
      `,
      [code]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        valid: false,
        message: 'No valid certificate found for this verification code.',
      });
    }

    res.json({
      valid: true,
      message: 'Verified authentic AB Education certificate.',
      certificate: rows[0],
    });
  } catch (error) {
    console.error('Verify certificate error:', error);
    res.status(500).json({ valid: false, message: 'Failed to verify certificate.' });
  }
};