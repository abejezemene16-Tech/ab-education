const { validationResult } = require('express-validator');
const pool = require('../config/db');

const makeSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

// 1. ሁሉንም የታተሙ (Published) ኮርሶች ማምጣት — ከ Search & Filter ጋር (Public)
exports.getAllCourses = async (req, res) => {
  try {
    const { search, category, difficulty } = req.query;

    let query = `
      SELECT 
        c.id, c.title, c.slug, c.description, c.thumbnail_url,
        c.difficulty, c.estimated_duration, c.status, c.created_at,
        cat.id AS category_id, cat.name AS category_name, cat.slug AS category_slug,
        u.id AS instructor_id, u.full_name AS instructor_name,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
        (SELECT COUNT(*) FROM lessons l 
         JOIN course_modules m ON l.module_id = m.id 
         WHERE m.course_id = c.id) AS lesson_count
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      WHERE c.status = 'published'
    `;
    const params = [];

    if (search && search.trim()) {
      query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }

    if (category) {
      query += ' AND (cat.slug = ? OR cat.id = ?)';
      params.push(category, category);
    }

    if (difficulty && ['Beginner', 'Intermediate', 'Advanced'].includes(difficulty)) {
      query += ' AND c.difficulty = ?';
      params.push(difficulty);
    }

    query += ' ORDER BY c.created_at DESC';

    const [courses] = await pool.query(query, params);
    res.json({ courses });
  } catch (error) {
    console.error('Get all courses error:', error);
    res.status(500).json({ message: 'Failed to fetch courses.' });
  }
};

// 2. Instructor የራሱን ኮርሶች፣ Admin ደግሞ የሁሉንም ኮርሶች (Draft + Published) ማምጣት
exports.getMyCourses = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const query = `
      SELECT 
        c.*, 
        cat.name AS category_name,
        u.full_name AS instructor_name,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
        (SELECT COUNT(*) FROM course_modules m WHERE m.course_id = c.id) AS module_count,
        (SELECT COUNT(*) FROM lessons l 
         JOIN course_modules m ON l.module_id = m.id 
         WHERE m.course_id = c.id) AS lesson_count,
        (SELECT COUNT(*) FROM exercises ex WHERE ex.course_id = c.id) AS exercise_count,
        (SELECT COUNT(*) FROM quizzes q WHERE q.course_id = c.id) AS quiz_count
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      ${isAdmin ? '' : 'WHERE c.instructor_id = ?'}
      ORDER BY c.updated_at DESC
    `;

    const params = isAdmin ? [] : [req.user.id];
    const [courses] = await pool.query(query, params);

    res.json({
      courses: courses.map((c) => ({
        ...c,
        student_count: Number(c.student_count) || 0,
        module_count: Number(c.module_count) || 0,
        lesson_count: Number(c.lesson_count) || 0,
        exercise_count: Number(c.exercise_count) || 0,
        quiz_count: Number(c.quiz_count) || 0,
      })),
    });
  } catch (error) {
    console.error('Get my courses error:', error);
    res.status(500).json({ message: 'Failed to fetch your courses.' });
  }
};

// 2B. Instructor Enrolled Students Directory (ከ Profile Photo እና Progress ጋር)
exports.getInstructorStudents = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const params = isAdmin ? [] : [req.user.id];

    const [rows] = await pool.query(
      `
      SELECT
        e.id,
        e.enrolled_at,
        u.id AS student_id,
        u.full_name AS student_name,
        u.email AS student_email,
        u.avatar_url AS student_avatar,
        c.id AS course_id,
        c.title AS course_title,
        cat.name AS category_name,
        (SELECT COUNT(*)
         FROM lessons l
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id) AS total_lessons,
        (SELECT COUNT(*)
         FROM lesson_progress lp
         JOIN lessons l ON lp.lesson_id = l.id
         JOIN course_modules m ON l.module_id = m.id
         WHERE lp.user_id = e.user_id
           AND m.course_id = c.id
           AND lp.is_completed = 1) AS completed_lessons,
        (SELECT COUNT(DISTINCT qa.quiz_id)
         FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.id
         WHERE qa.user_id = e.user_id
           AND q.course_id = c.id
           AND qa.passed = 1) AS quizzes_passed,
        (SELECT MAX(lp.last_accessed_at)
         FROM lesson_progress lp
         JOIN lessons l ON lp.lesson_id = l.id
         JOIN course_modules m ON l.module_id = m.id
         WHERE lp.user_id = e.user_id
           AND m.course_id = c.id) AS last_active_at
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON e.user_id = u.id
      ${isAdmin ? '' : 'WHERE c.instructor_id = ?'}
      ORDER BY e.enrolled_at DESC
      `,
      params
    );

    const students = rows.map((row) => {
      const totalLessons = Number(row.total_lessons) || 0;
      const completedLessons = Number(row.completed_lessons) || 0;
      const progressPercent =
        totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

      let status = 'not_started';
      if (totalLessons > 0 && progressPercent === 100) {
        status = 'completed';
      } else if (completedLessons > 0) {
        status = 'in_progress';
      }

      return {
        id: row.id,
        student_id: row.student_id,
        student_name: row.student_name,
        student_email: row.student_email,
        student_avatar: row.student_avatar,
        course_id: row.course_id,
        course_title: row.course_title,
        category_name: row.category_name,
        total_lessons: totalLessons,
        completed_lessons: completedLessons,
        quizzes_passed: Number(row.quizzes_passed) || 0,
        progress_percent: progressPercent,
        status,
        enrolled_at: row.enrolled_at,
        last_active_at: row.last_active_at || row.enrolled_at,
      };
    });

    res.json({ students });
  } catch (error) {
    console.error('Get instructor students error:', error);
    res.status(500).json({ message: 'Failed to load enrolled students.' });
  }
};

// 2C. Instructor Learning Analytics (Trend + Completion Breakdown + Per-Course Metrics)
exports.getInstructorAnalytics = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const range = ['30d', '90d', 'all'].includes(req.query.range) ? req.query.range : 'all';
    const scopeParams = isAdmin ? [] : [req.user.id];

    const [courseRows] = await pool.query(
      `
      SELECT
        c.id,
        c.title,
        c.status,
        c.difficulty,
        cat.name AS category_name,
        (SELECT COUNT(*) FROM course_modules m WHERE m.course_id = c.id) AS module_count,
        (SELECT COUNT(*)
         FROM lessons l
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id) AS lesson_count,
        (SELECT COUNT(*) FROM exercises ex WHERE ex.course_id = c.id) AS exercise_count,
        (SELECT COUNT(*) FROM quizzes q WHERE q.course_id = c.id) AS quiz_count
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      ${isAdmin ? '' : 'WHERE c.instructor_id = ?'}
      ORDER BY c.created_at DESC
      `,
      scopeParams
    );

    const [enrollmentRows] = await pool.query(
      `
      SELECT
        e.id,
        e.user_id,
        e.course_id,
        e.enrolled_at,
        u.full_name AS student_name,
        u.email AS student_email,
        u.avatar_url AS student_avatar,
        c.title AS course_title,
        cat.name AS category_name,
        (SELECT COUNT(*)
         FROM lessons l
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id) AS total_lessons,
        (SELECT COUNT(*)
         FROM lesson_progress lp
         JOIN lessons l ON lp.lesson_id = l.id
         JOIN course_modules m ON l.module_id = m.id
         WHERE lp.user_id = e.user_id
           AND m.course_id = c.id
           AND lp.is_completed = 1) AS completed_lessons
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON e.user_id = u.id
      ${isAdmin ? '' : 'WHERE c.instructor_id = ?'}
      ORDER BY e.enrolled_at DESC
      `,
      scopeParams
    );

    const [[certRow]] = await pool.query(
      `
      SELECT COUNT(*) AS cert_count
      FROM certificates cert
      JOIN courses c ON cert.course_id = c.id
      ${isAdmin ? '' : 'WHERE c.instructor_id = ?'}
      `,
      scopeParams
    );

    const [quizAttemptRows] = await pool.query(
      `
      SELECT
        qa.id,
        qa.score,
        qa.passed,
        qa.submitted_at,
        u.full_name AS student_name,
        u.avatar_url AS student_avatar,
        q.title AS quiz_title,
        c.title AS course_title
      FROM quiz_attempts qa
      JOIN quizzes q ON qa.quiz_id = q.id
      JOIN courses c ON q.course_id = c.id
      JOIN users u ON qa.user_id = u.id
      ${isAdmin ? '' : 'WHERE c.instructor_id = ?'}
      ORDER BY qa.submitted_at DESC
      LIMIT 6
      `,
      scopeParams
    );

    // Optional date range filter
    const now = Date.now();
    const cutoffMs =
      range === '30d'
        ? now - 30 * 24 * 60 * 60 * 1000
        : range === '90d'
          ? now - 90 * 24 * 60 * 60 * 1000
          : 0;

    const filteredEnrollments = enrollmentRows.filter((row) => {
      if (!cutoffMs) return true;
      return new Date(row.enrolled_at).getTime() >= cutoffMs;
    });

    let completedCount = 0;
    let inProgressCount = 0;
    let notStartedCount = 0;
    let totalProgressSum = 0;
    const uniqueLearnerIds = new Set();
    const perCourseMap = new Map();

    filteredEnrollments.forEach((row) => {
      uniqueLearnerIds.add(row.user_id);
      const totalLessons = Number(row.total_lessons) || 0;
      const completedLessons = Number(row.completed_lessons) || 0;
      const pct =
        totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

      totalProgressSum += pct;
      if (totalLessons > 0 && pct === 100) {
        completedCount += 1;
      } else if (completedLessons > 0) {
        inProgressCount += 1;
      } else {
        notStartedCount += 1;
      }

      if (!perCourseMap.has(row.course_id)) {
        perCourseMap.set(row.course_id, { enrollments: 0, progressSum: 0, completed: 0 });
      }
      const bucket = perCourseMap.get(row.course_id);
      bucket.enrollments += 1;
      bucket.progressSum += pct;
      if (totalLessons > 0 && pct === 100) bucket.completed += 1;
    });

    const totalEnrollments = filteredEnrollments.length;
    const avgProgress =
      totalEnrollments > 0 ? Math.round(totalProgressSum / totalEnrollments) : 0;
    const completionRate =
      totalEnrollments > 0 ? Math.round((completedCount / totalEnrollments) * 100) : 0;

    // Build 6-month enrollment trend ending with current month
    const trendBuckets = [];
    const monthLookup = new Map();
    const currentDate = new Date();

    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      const entry = { key, label, enrollments: 0 };
      trendBuckets.push(entry);
      monthLookup.set(key, entry);
    }

    filteredEnrollments.forEach((row) => {
      const d = new Date(row.enrolled_at);
      if (Number.isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (monthLookup.has(key)) {
        monthLookup.get(key).enrollments += 1;
      }
    });

    const coursePerformance = courseRows.map((c) => {
      const statsBucket = perCourseMap.get(c.id) || {
        enrollments: 0,
        progressSum: 0,
        completed: 0,
      };
      return {
        id: c.id,
        title: c.title,
        category_name: c.category_name,
        status: c.status,
        difficulty: c.difficulty,
        module_count: Number(c.module_count) || 0,
        lesson_count: Number(c.lesson_count) || 0,
        exercise_count: Number(c.exercise_count) || 0,
        quiz_count: Number(c.quiz_count) || 0,
        student_count: statsBucket.enrollments,
        completed_count: statsBucket.completed,
        avg_progress:
          statsBucket.enrollments > 0
            ? Math.round(statsBucket.progressSum / statsBucket.enrollments)
            : 0,
      };
    });

    // Recent Learner Activity Feed (Enrollments + Quiz Attempts)
    const recentActivity = [];
    enrollmentRows.slice(0, 6).forEach((row) => {
      const totalLessons = Number(row.total_lessons) || 0;
      const completedLessons = Number(row.completed_lessons) || 0;
      const pct =
        totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

      recentActivity.push({
        id: `enroll-${row.id}`,
        type: pct === 100 && totalLessons > 0 ? 'completed' : 'enrolled',
        student_name: row.student_name,
        student_email: row.student_email,
        student_avatar: row.student_avatar,
        course_title: row.course_title,
        category_name: row.category_name,
        badge: pct === 100 && totalLessons > 0 ? 'Completed 100%' : `${pct}% Progress`,
        created_at: row.enrolled_at,
      });
    });

    quizAttemptRows.forEach((qa) => {
      recentActivity.push({
        id: `quiz-${qa.id}`,
        type: qa.passed ? 'quiz_passed' : 'quiz_attempt',
        student_name: qa.student_name,
        student_email: '',
        student_avatar: qa.student_avatar,
        course_title: `${qa.quiz_title} (${qa.course_title})`,
        category_name: '',
        badge: `${qa.score}% ${qa.passed ? 'Passed' : 'Attempt'}`,
        created_at: qa.submitted_at,
      });
    });

    recentActivity.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const publishedCourses = courseRows.filter((c) => c.status === 'published').length;
    const totalLessons = courseRows.reduce((sum, c) => sum + (Number(c.lesson_count) || 0), 0);
    const totalExercises = courseRows.reduce((sum, c) => sum + (Number(c.exercise_count) || 0), 0);
    const totalQuizzes = courseRows.reduce((sum, c) => sum + (Number(c.quiz_count) || 0), 0);

    res.json({
      range,
      summary: {
        total_courses: courseRows.length,
        published_courses: publishedCourses,
        draft_courses: courseRows.length - publishedCourses,
        total_lessons: totalLessons,
        total_exercises: totalExercises,
        total_quizzes: totalQuizzes,
        total_enrollments: totalEnrollments,
        unique_learners: uniqueLearnerIds.size,
        completed_enrollments: completedCount,
        in_progress_enrollments: inProgressCount,
        not_started_enrollments: notStartedCount,
        avg_progress: avgProgress,
        completion_rate: completionRate,
        certificates_issued: Number(certRow?.cert_count) || 0,
      },
      monthlyTrend: trendBuckets,
      coursePerformance,
      recentActivity: recentActivity.slice(0, 8),
    });
  } catch (error) {
    console.error('Get instructor analytics error:', error);
    res.status(500).json({ message: 'Failed to load instructor analytics.' });
  }
};

// 3. የአንድ ኮርስ ሙሉ መረጃ ከ Modules እና Lessons ዝርዝር ጋር (በ id ወይም slug — Draft ቢሆንም!)
exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;
    const isNumeric = /^\d+$/.test(id);

    const [rows] = await pool.query(
      `
      SELECT 
        c.*,
        cat.name AS category_name, cat.slug AS category_slug,
        u.full_name AS instructor_name, u.bio AS instructor_bio, u.avatar_url AS instructor_avatar,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      WHERE ${isNumeric ? 'c.id = ?' : 'c.slug = ?'}
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const course = rows[0];

    // የኮርሱን Modules ማምጣት
    const [modules] = await pool.query(
      'SELECT id, title, order_index FROM course_modules WHERE course_id = ? ORDER BY order_index ASC',
      [course.id]
    );

    // ለእያንዳንዱ Module የ Lessons ርዕሶችን ማምጣት
    const [lessons] = await pool.query(
      `
      SELECT l.id, l.module_id, l.title, l.order_index
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      WHERE m.course_id = ?
      ORDER BY m.order_index ASC, l.order_index ASC
      `,
      [course.id]
    );

    const structuredModules = modules.map((mod) => ({
      ...mod,
      lessons: lessons.filter((l) => l.module_id === mod.id),
    }));

    res.json({
      course: {
        ...course,
        modules: structuredModules,
      },
    });
  } catch (error) {
    console.error('Get course detail error:', error);
    res.status(500).json({ message: 'Failed to fetch course details.' });
  }
};

// 4. አዲስ ኮርስ መፍጠር (Instructor & Admin — Admin ለሌላ Instructor መድቦ መፍጠር ይችላል)
exports.createCourse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0]?.msg || 'Invalid course data.',
        errors: errors.array(),
      });
    }

    const {
      category_id,
      instructor_id,
      title,
      description,
      objectives,
      thumbnail_url,
      difficulty = 'Beginner',
      estimated_duration,
      status = 'draft',
    } = req.body;

    // Category መኖሩን ማረጋገጥ
    const [catCheck] = await pool.query('SELECT id FROM categories WHERE id = ?', [category_id]);
    if (catCheck.length === 0) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    // Admin ከሆነ ለፈለገው Instructor/Admin መመደብ ይችላል፤ ካልመረጠ በራሱ ID ይፈጠራል
    let assignedInstructorId = req.user.id;
    if (req.user.role === 'admin' && instructor_id) {
      const [instRows] = await pool.query(
        `
        SELECT u.id, r.name AS role
        FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = ?
        `,
        [Number(instructor_id)]
      );
      if (instRows.length === 0) {
        return res.status(400).json({ message: 'Selected instructor does not exist.' });
      }
      if (!['instructor', 'admin'].includes(instRows[0].role)) {
        return res.status(400).json({
          message: 'Course can only be assigned to an instructor or admin account.',
        });
      }
      assignedInstructorId = instRows[0].id;
    }

    // Unique slug መፍጠር
    let slug = makeSlug(title) || `course-${Date.now()}`;
    const [slugExists] = await pool.query('SELECT id FROM courses WHERE slug = ?', [slug]);
    if (slugExists.length > 0) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const validStatus = status === 'published' ? 'published' : 'draft';

    const [result] = await pool.query(
      `
      INSERT INTO courses 
        (category_id, instructor_id, title, slug, description, objectives, thumbnail_url, difficulty, estimated_duration, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        Number(category_id),
        assignedInstructorId,
        title.trim(),
        slug,
        description.trim(),
        objectives ? String(objectives).trim() : null,
        thumbnail_url ? String(thumbnail_url).trim() : null,
        difficulty,
        estimated_duration ? String(estimated_duration).trim() : null,
        validStatus,
      ]
    );

    const [created] = await pool.query(
      `
      SELECT c.*, cat.name AS category_name, u.full_name AS instructor_name
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      WHERE c.id = ?
      `,
      [result.insertId]
    );

    res.status(201).json({
      message: 'Course created successfully!',
      course: created[0],
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Failed to create course.' });
  }
};

// 5. ኮርስ ማስተካከል / Publish ማድረግ (ባለቤቱ Instructor ወይም Admin ብቻ)
exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const course = rows[0];

    // Ownership Check — ባለቤቱ አስተማሪ ወይም Admin ካልሆነ አይፈቀድም
    if (course.instructor_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Forbidden. You can only edit your own courses.',
      });
    }

    const {
      category_id = course.category_id,
      instructor_id,
      title = course.title,
      description = course.description,
      objectives = course.objectives,
      thumbnail_url = course.thumbnail_url,
      difficulty = course.difficulty,
      estimated_duration = course.estimated_duration,
      status = course.status,
    } = req.body;

    // Admin ኮርሱን ወደ ሌላ Instructor ማዛወር ከፈለገ
    let nextInstructorId = course.instructor_id;
    if (
      req.user.role === 'admin' &&
      instructor_id &&
      Number(instructor_id) !== course.instructor_id
    ) {
      const [instRows] = await pool.query(
        `
        SELECT u.id, r.name AS role
        FROM users u
        JOIN roles r ON u.role_id = r.id
        WHERE u.id = ?
        `,
        [Number(instructor_id)]
      );
      if (instRows.length === 0 || !['instructor', 'admin'].includes(instRows[0].role)) {
        return res.status(400).json({
          message: 'Course can only be assigned to a valid instructor or admin account.',
        });
      }
      nextInstructorId = instRows[0].id;
    }

    await pool.query(
      `
      UPDATE courses
      SET category_id = ?, instructor_id = ?, title = ?, description = ?, objectives = ?,
          thumbnail_url = ?, difficulty = ?, estimated_duration = ?, status = ?
      WHERE id = ?
      `,
      [
        Number(category_id),
        nextInstructorId,
        String(title).trim(),
        String(description).trim(),
        objectives,
        thumbnail_url,
        difficulty,
        estimated_duration,
        status,
        id,
      ]
    );

    const [updated] = await pool.query(
      `
      SELECT c.*, cat.name AS category_name, u.full_name AS instructor_name
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      WHERE c.id = ?
      `,
      [id]
    );

    res.json({
      message: 'Course updated successfully!',
      course: updated[0],
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Failed to update course.' });
  }
};

// 6. ኮርስ ማጥፋት (ባለቤቱ Instructor ወይም Admin ብቻ)
exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT instructor_id FROM courses WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    if (rows[0].instructor_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Forbidden. You can only delete your own courses.',
      });
    }

    await pool.query('DELETE FROM courses WHERE id = ?', [id]);
    res.json({ message: 'Course deleted successfully!' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Failed to delete course.' });
  }
};