const pool = require('../config/db');

// 1. ተማሪ ኮርስ ላይ Enroll ማድረግ
exports.enrollInCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const [courses] = await pool.query(
      'SELECT id, title, status FROM courses WHERE id = ?',
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    if (courses[0].status !== 'published') {
      return res.status(400).json({ message: 'You can only enroll in published courses.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.id, courseId]
    );

    if (existing.length > 0) {
      return res.status(200).json({ message: 'Already enrolled in this course.', alreadyEnrolled: true });
    }

    await pool.query('INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)', [
      req.user.id,
      courseId,
    ]);

    res.status(201).json({
      message: `Successfully enrolled in ${courses[0].title}!`,
      alreadyEnrolled: false,
    });
  } catch (error) {
    console.error('Enroll error:', error);
    res.status(500).json({ message: 'Failed to enroll in course.' });
  }
};

// 2. የገባው ተማሪ የተመዘገበባቸውን ኮርሶች ከ Progress % ጋር ማምጣት (ለ StudentDashboard)
exports.getMyEnrollments = async (req, res) => {
  try {
    const [enrollments] = await pool.query(
      `
      SELECT 
        e.id AS enrollment_id,
        e.enrolled_at,
        c.id AS course_id,
        c.title,
        c.slug,
        c.description,
        c.thumbnail_url,
        c.difficulty,
        c.estimated_duration,
        cat.name AS category_name,
        u.full_name AS instructor_name,
        (SELECT COUNT(*) FROM lessons l
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id) AS total_lessons,
        (SELECT COUNT(*) FROM lesson_progress lp
         JOIN lessons l ON lp.lesson_id = l.id
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id AND lp.user_id = e.user_id AND lp.is_completed = TRUE) AS completed_lessons
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      WHERE e.user_id = ?
      ORDER BY e.enrolled_at DESC
      `,
      [req.user.id]
    );

    const formatted = enrollments.map((row) => {
      const total = Number(row.total_lessons) || 0;
      const completed = Number(row.completed_lessons) || 0;
      const progress_percent = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        ...row,
        total_lessons: total,
        completed_lessons: completed,
        progress_percent,
      };
    });

    res.json({ enrollments: formatted });
  } catch (error) {
    console.error('Get my enrollments error:', error);
    res.status(500).json({ message: 'Failed to fetch your enrollments.' });
  }
};

// 3. ለአንድ የተወሰነ ኮርስ የተማሪውን Enrollment እና የጨረሳቸውን Lessons ዝርዝር ማምጣት
exports.getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;

    const [enrollRows] = await pool.query(
      'SELECT id, enrolled_at FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.id, courseId]
    );

    const isEnrolled = enrollRows.length > 0;

    const [totalRows] = await pool.query(
      `
      SELECT COUNT(*) AS total
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      WHERE m.course_id = ?
      `,
      [courseId]
    );

    const [completedRows] = await pool.query(
      `
      SELECT lp.lesson_id
      FROM lesson_progress lp
      JOIN lessons l ON lp.lesson_id = l.id
      JOIN course_modules m ON l.module_id = m.id
      WHERE lp.user_id = ? AND m.course_id = ? AND lp.is_completed = TRUE
      `,
      [req.user.id, courseId]
    );

    const total_lessons = Number(totalRows[0].total) || 0;
    const completed_lesson_ids = completedRows.map((r) => r.lesson_id);
    const completed_lessons = completed_lesson_ids.length;
    const progress_percent =
      total_lessons > 0 ? Math.round((completed_lessons / total_lessons) * 100) : 0;

    res.json({
      isEnrolled,
      enrolledAt: isEnrolled ? enrollRows[0].enrolled_at : null,
      total_lessons,
      completed_lessons,
      progress_percent,
      completed_lesson_ids,
    });
  } catch (error) {
    console.error('Get course progress error:', error);
    res.status(500).json({ message: 'Failed to fetch course progress.' });
  }
};

// 4. ትምህርትን "Completed" ወይም "Incomplete" ብሎ መመዝገብ
exports.toggleLessonComplete = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const isCompleted = req.body.is_completed !== undefined ? Boolean(req.body.is_completed) : true;

    const [lessonRows] = await pool.query(
      `
      SELECT l.id, m.course_id
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      WHERE l.id = ?
      `,
      [lessonId]
    );

    if (lessonRows.length === 0) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }

    const courseId = lessonRows[0].course_id;

    // ተማሪው Enroll ማድረጉን ማረጋገጥ
    const [enrollment] = await pool.query(
      'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.id, courseId]
    );

    if (enrollment.length === 0) {
      return res.status(403).json({
        message: 'You must be enrolled in this course to track progress.',
      });
    }

    const completedAt = isCompleted ? new Date() : null;

    await pool.query(
      `
      INSERT INTO lesson_progress (user_id, lesson_id, is_completed, completed_at)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        is_completed = VALUES(is_completed),
        completed_at = VALUES(completed_at)
      `,
      [req.user.id, lessonId, isCompleted, completedAt]
    );

    res.json({
      message: isCompleted ? 'Lesson marked as completed!' : 'Lesson marked as incomplete.',
      lesson_id: Number(lessonId),
      is_completed: isCompleted,
    });
  } catch (error) {
    console.error('Toggle lesson progress error:', error);
    res.status(500).json({ message: 'Failed to update lesson progress.' });
  }
};