let bcrypt;
try {
  bcrypt = require('bcryptjs');
} catch {
  bcrypt = require('bcrypt');
}
const pool = require('../config/db');

// ከ Category ስም ንጹህ URL slug መፍጠሪያ (ለምሳሌ: "Node.js & Express" -> "nodejs-express")
const slugify = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

// Strong Password Policy (5-Point Check)
const isStrongPassword = (password) => {
  if (typeof password !== 'string') return false;
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

// ==========================================
// 1. PLATFORM OVERVIEW STATISTICS & ANALYTICS
// ==========================================
exports.getDashboardStats = async (req, res) => {
  try {
    const [[userCounts]] = await pool.query(`
      SELECT
        COUNT(*) AS total_users,
        SUM(CASE WHEN r.name = 'student' THEN 1 ELSE 0 END) AS total_students,
        SUM(CASE WHEN r.name = 'instructor' THEN 1 ELSE 0 END) AS total_instructors,
        SUM(CASE WHEN r.name = 'admin' THEN 1 ELSE 0 END) AS total_admins,
        SUM(CASE WHEN u.is_active = 1 THEN 1 ELSE 0 END) AS active_users
      FROM users u
      JOIN roles r ON u.role_id = r.id
    `);

    const [[courseCounts]] = await pool.query(`
      SELECT
        COUNT(*) AS total_courses,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published_courses,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_courses
      FROM courses
    `);

    const [[lessonCounts]] = await pool.query('SELECT COUNT(*) AS total_lessons FROM lessons');
    const [[enrollmentCounts]] = await pool.query(
      'SELECT COUNT(*) AS total_enrollments FROM enrollments'
    );
    const [[certCounts]] = await pool.query(
      'SELECT COUNT(*) AS total_certificates FROM certificates'
    );
    const [[reportCounts]] = await pool.query(`
      SELECT
        COUNT(*) AS total_reports,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_reports
      FROM content_reports
    `);

    // በየ Category ያለው የኮርሶችና የተማሪዎች (Enrollments) ስርጭት ለ Analytics
    const [categoryBreakdown] = await pool.query(`
      SELECT
        cat.id,
        cat.name,
        COUNT(DISTINCT c.id) AS course_count,
        COUNT(DISTINCT e.id) AS enrollment_count
      FROM categories cat
      LEFT JOIN courses c ON c.category_id = cat.id
      LEFT JOIN enrollments e ON e.course_id = c.id
      GROUP BY cat.id, cat.name
      ORDER BY enrollment_count DESC, course_count DESC
    `);

    res.json({
      stats: {
        total_users: Number(userCounts.total_users) || 0,
        total_students: Number(userCounts.total_students) || 0,
        total_instructors: Number(userCounts.total_instructors) || 0,
        total_admins: Number(userCounts.total_admins) || 0,
        active_users: Number(userCounts.active_users) || 0,
        total_courses: Number(courseCounts.total_courses) || 0,
        published_courses: Number(courseCounts.published_courses) || 0,
        draft_courses: Number(courseCounts.draft_courses) || 0,
        total_lessons: Number(lessonCounts.total_lessons) || 0,
        total_enrollments: Number(enrollmentCounts.total_enrollments) || 0,
        total_certificates: Number(certCounts.total_certificates) || 0,
        total_reports: Number(reportCounts.total_reports) || 0,
        pending_reports: Number(reportCounts.pending_reports) || 0,
      },
      categoryBreakdown: categoryBreakdown.map((row) => ({
        id: row.id,
        name: row.name,
        course_count: Number(row.course_count) || 0,
        enrollment_count: Number(row.enrollment_count) || 0,
      })),
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to load platform statistics.' });
  }
};

// ==========================================
// 2. USER & ROLE MANAGEMENT (WITH PROFILE PHOTO)
// ==========================================
exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query(`
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.avatar_url,
        u.is_active,
        u.email_verified,
        u.created_at,
        r.name AS role,
        (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS enrolled_courses,
        (SELECT COUNT(*) FROM courses c WHERE c.instructor_id = u.id) AS created_courses
      FROM users u
      JOIN roles r ON u.role_id = r.id
      ORDER BY u.created_at DESC
    `);

    res.json({
      users: users.map((u) => ({
        ...u,
        is_active: Boolean(u.is_active),
        email_verified: Boolean(u.email_verified),
        enrolled_courses: Number(u.enrolled_courses) || 0,
        created_courses: Number(u.created_courses) || 0,
      })),
    });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: 'Failed to load users.' });
  }
};

// አዲስ ተጠቃሚ መፍጠር (Student / Instructor / Admin) — በ Admin Dashboard
exports.createUser = async (req, res) => {
  try {
    const {
      full_name,
      email,
      password,
      role = 'student',
      bio = '',
      is_active = true,
    } = req.body;

    if (!full_name || full_name.trim().length < 2) {
      return res.status(400).json({ message: 'Full name must be at least 2 characters.' });
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.',
      });
    }

    const validRoles = ['student', 'instructor', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: 'Role must be student, instructor, or admin.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }

    const [roleRows] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
    if (roleRows.length === 0) {
      return res.status(400).json({ message: 'Selected role was not found in the database.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const activeFlag = is_active === false ? 0 : 1;

    const [result] = await pool.query(
      `
      INSERT INTO users (role_id, full_name, email, password_hash, bio, is_active, email_verified)
      VALUES (?, ?, ?, ?, ?, ?, 1)
      `,
      [roleRows[0].id, full_name.trim(), cleanEmail, passwordHash, bio.trim() || null, activeFlag]
    );

    const [createdRows] = await pool.query(
      `
      SELECT
        u.id,
        u.full_name,
        u.email,
        u.avatar_url,
        u.is_active,
        u.email_verified,
        u.created_at,
        r.name AS role
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
      `,
      [result.insertId]
    );

    const createdUser = createdRows[0];

    res.status(201).json({
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully!`,
      user: {
        ...createdUser,
        is_active: Boolean(createdUser.is_active),
        email_verified: Boolean(createdUser.email_verified),
        enrolled_courses: 0,
        created_courses: 0,
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }
    console.error('Admin create user error:', error);
    res.status(500).json({ message: 'Failed to create user.' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    const { role, is_active } = req.body;

    const [existingRows] = await pool.query(
      `
      SELECT u.id, u.role_id, u.is_active, r.name AS role
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
      `,
      [targetId]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const target = existingRows[0];

    // Admin ራሱን እንዳያግድ ወይም የ Admin ስልጣኑን እንዳያነሳ መከላከያ
    if (targetId === req.user.id) {
      if (role && role !== 'admin') {
        return res.status(400).json({ message: 'You cannot change your own admin role.' });
      }
      if (is_active === false) {
        return res.status(400).json({ message: 'You cannot deactivate your own account.' });
      }
    }

    let nextRoleId = target.role_id;
    if (role) {
      const validRoles = ['admin', 'instructor', 'student'];
      if (!validRoles.includes(role)) {
        return res.status(400).json({ message: 'Invalid role specified.' });
      }
      const [roleRows] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
      if (roleRows.length === 0) {
        return res.status(400).json({ message: 'Role not found.' });
      }
      nextRoleId = roleRows[0].id;
    }

    const nextActive = typeof is_active === 'boolean' ? is_active : Boolean(target.is_active);

    await pool.query('UPDATE users SET role_id = ?, is_active = ? WHERE id = ?', [
      nextRoleId,
      nextActive,
      targetId,
    ]);

    res.json({ message: 'User updated successfully!' });
  } catch (error) {
    console.error('Admin update user error:', error);
    res.status(500).json({ message: 'Failed to update user.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const targetId = Number(req.params.id);

    if (targetId === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }

    const [result] = await pool.query('DELETE FROM users WHERE id = ?', [targetId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'User deleted successfully!' });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user.' });
  }
};

// ==========================================
// 3. COURSE MODERATION (All Courses: Draft & Published)
// ==========================================
exports.getAllCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(`
      SELECT
        c.id,
        c.category_id,
        c.instructor_id,
        c.title,
        c.slug,
        c.thumbnail_url,
        c.difficulty,
        c.estimated_duration,
        c.status,
        c.created_at,
        cat.name AS category_name,
        u.full_name AS instructor_name,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
        (SELECT COUNT(*) FROM course_modules m WHERE m.course_id = c.id) AS module_count,
        (SELECT COUNT(*)
         FROM lessons l
         JOIN course_modules m ON l.module_id = m.id
         WHERE m.course_id = c.id) AS lesson_count,
        (SELECT COUNT(*) FROM exercises ex WHERE ex.course_id = c.id) AS exercise_count,
        (SELECT COUNT(*) FROM quizzes q WHERE q.course_id = c.id) AS quiz_count
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      JOIN users u ON c.instructor_id = u.id
      ORDER BY c.created_at DESC
    `);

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
    console.error('Admin get courses error:', error);
    res.status(500).json({ message: 'Failed to load courses.' });
  }
};

exports.updateCourseStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['draft', 'published'].includes(status)) {
      return res.status(400).json({ message: 'Status must be either draft or published.' });
    }

    const [result] = await pool.query('UPDATE courses SET status = ? WHERE id = ?', [status, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    res.json({ message: `Course marked as ${status}.` });
  } catch (error) {
    console.error('Admin update course status error:', error);
    res.status(500).json({ message: 'Failed to update course status.' });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM courses WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json({ message: 'Course deleted successfully!' });
  } catch (error) {
    console.error('Admin delete course error:', error);
    res.status(500).json({ message: 'Failed to delete course.' });
  }
};

// ==========================================
// 4. ENROLLED STUDENTS DIRECTORY (WITH PROFILE PHOTOS & PROGRESS)
// ==========================================
exports.getAllEnrollments = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        e.id,
        e.enrolled_at,
        u.id AS student_id,
        u.full_name AS student_name,
        u.email AS student_email,
        u.avatar_url AS student_avatar,
        c.id AS course_id,
        c.title AS course_title,
        c.thumbnail_url AS course_thumbnail,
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
        (SELECT MAX(lp.last_accessed_at)
         FROM lesson_progress lp
         JOIN lessons l ON lp.lesson_id = l.id
         JOIN course_modules m ON l.module_id = m.id
         WHERE lp.user_id = e.user_id
           AND m.course_id = c.id) AS last_active_at
      FROM enrollments e
      JOIN users u ON e.user_id = u.id
      JOIN courses c ON e.course_id = c.id
      JOIN categories cat ON c.category_id = cat.id
      ORDER BY e.enrolled_at DESC
    `);

    const enrollments = rows.map((row) => {
      const totalLessons = Number(row.total_lessons) || 0;
      const completedLessons = Number(row.completed_lessons) || 0;
      const progressPercent =
        totalLessons > 0 ? Math.min(100, Math.round((completedLessons / totalLessons) * 100)) : 0;

      return {
        id: row.id,
        student_id: row.student_id,
        student_name: row.student_name,
        student_email: row.student_email,
        student_avatar: row.student_avatar,
        course_id: row.course_id,
        course_title: row.course_title,
        course_thumbnail: row.course_thumbnail,
        category_name: row.category_name,
        total_lessons: totalLessons,
        completed_lessons: completedLessons,
        progress_percent: progressPercent,
        status: progressPercent === 100 && totalLessons > 0 ? 'completed' : 'active',
        enrolled_at: row.enrolled_at,
        last_active_at: row.last_active_at || row.enrolled_at,
      };
    });

    res.json({ enrollments });
  } catch (error) {
    console.error('Admin get enrollments error:', error);
    res.status(500).json({ message: 'Failed to load enrolled students.' });
  }
};

// ==========================================
// 5. CATEGORY MANAGEMENT
// ==========================================
exports.getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(`
      SELECT
        cat.id,
        cat.name,
        cat.slug,
        cat.description,
        cat.created_at,
        COUNT(c.id) AS course_count
      FROM categories cat
      LEFT JOIN courses c ON c.category_id = cat.id
      GROUP BY cat.id
      ORDER BY cat.name ASC
    `);

    res.json({
      categories: categories.map((cat) => ({
        ...cat,
        course_count: Number(cat.course_count) || 0,
      })),
    });
  } catch (error) {
    console.error('Admin get categories error:', error);
    res.status(500).json({ message: 'Failed to load categories.' });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description = '' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const cleanName = name.trim();
    const slug = slugify(cleanName) || `category-${Date.now()}`;

    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
      [cleanName, slug, description.trim() || null]
    );

    const [created] = await pool.query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    res.status(201).json({
      message: 'Category created successfully!',
      category: { ...created[0], course_count: 0 },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'A category with this name already exists.' });
    }
    console.error('Admin create category error:', error);
    res.status(500).json({ message: 'Failed to create category.' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    res.json({ message: 'Category deleted successfully!' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        message: 'Cannot delete this category because courses are currently assigned to it.',
      });
    }
    console.error('Admin delete category error:', error);
    res.status(500).json({ message: 'Failed to delete category.' });
  }
};

// ==========================================
// 6. CERTIFICATES REGISTRY
// ==========================================
exports.getAllCertificates = async (req, res) => {
  try {
    const [certificates] = await pool.query(`
      SELECT
        cert.id,
        cert.certificate_code,
        cert.issued_at,
        u.full_name AS student_name,
        u.email AS student_email,
        u.avatar_url AS student_avatar,
        c.id AS course_id,
        c.title AS course_title,
        inst.full_name AS instructor_name
      FROM certificates cert
      JOIN users u ON cert.user_id = u.id
      JOIN courses c ON cert.course_id = c.id
      JOIN users inst ON c.instructor_id = inst.id
      ORDER BY cert.issued_at DESC
    `);

    res.json({ certificates });
  } catch (error) {
    console.error('Admin get certificates error:', error);
    res.status(500).json({ message: 'Failed to load certificate records.' });
  }
};

// ==========================================
// 7. CONTENT MODERATION REPORTS
// ==========================================
exports.getContentReports = async (req, res) => {
  try {
    const [reports] = await pool.query(`
      SELECT
        cr.id,
        cr.target_type,
        cr.target_id,
        cr.reason,
        cr.status,
        cr.created_at,
        u.full_name AS reporter_name,
        u.email AS reporter_email,
        u.avatar_url AS reporter_avatar
      FROM content_reports cr
      JOIN users u ON cr.reported_by = u.id
      ORDER BY FIELD(cr.status, 'pending', 'resolved', 'dismissed'), cr.created_at DESC
    `);

    res.json({ reports });
  } catch (error) {
    console.error('Admin get content reports error:', error);
    res.status(500).json({ message: 'Failed to load content reports.' });
  }
};

exports.createContentReport = async (req, res) => {
  try {
    const { target_type, target_id, reason } = req.body;
    const validTypes = ['course', 'lesson', 'exercise', 'quiz', 'review'];

    if (!validTypes.includes(target_type) || !target_id || !reason || !reason.trim()) {
      return res.status(400).json({
        message: 'target_type, target_id, and reason are required.',
      });
    }

    const [result] = await pool.query(
      `
      INSERT INTO content_reports (reported_by, target_type, target_id, reason)
      VALUES (?, ?, ?, ?)
      `,
      [req.user.id, target_type, Number(target_id), reason.trim()]
    );

    res.status(201).json({
      message: 'Content report submitted for admin review.',
      report_id: result.insertId,
    });
  } catch (error) {
    console.error('Create content report error:', error);
    res.status(500).json({ message: 'Failed to submit content report.' });
  }
};

exports.updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'resolved', 'dismissed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be pending, resolved, or dismissed.' });
    }

    const [result] = await pool.query('UPDATE content_reports SET status = ? WHERE id = ?', [
      status,
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    res.json({ message: `Report marked as ${status}.` });
  } catch (error) {
    console.error('Admin update report status error:', error);
    res.status(500).json({ message: 'Failed to update report status.' });
  }
};

// ==========================================
// 8. SYSTEM ACTIVITY FEED (LIVE AGGREGATED PLATFORM LOGS)
// ==========================================
exports.getSystemActivity = async (req, res) => {
  try {
    const [
      [recentUsers],
      [recentCourses],
      [recentEnrollments],
      [recentQuizzes],
      [recentCerts],
      [recentReports],
    ] = await Promise.all([
      pool.query(`
        SELECT u.id, u.full_name, u.email, u.avatar_url, u.created_at, r.name AS role
        FROM users u
        JOIN roles r ON u.role_id = r.id
        ORDER BY u.created_at DESC
        LIMIT 10
      `),
      pool.query(`
        SELECT c.id, c.title, c.status, c.created_at, u.full_name AS actor_name, u.email AS actor_email, u.avatar_url AS actor_avatar
        FROM courses c
        JOIN users u ON c.instructor_id = u.id
        ORDER BY c.created_at DESC
        LIMIT 10
      `),
      pool.query(`
        SELECT e.id, e.enrolled_at, u.full_name AS actor_name, u.email AS actor_email, u.avatar_url AS actor_avatar, c.title AS course_title
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        JOIN courses c ON e.course_id = c.id
        ORDER BY e.enrolled_at DESC
        LIMIT 10
      `),
      pool.query(`
        SELECT qa.id, qa.score, qa.passed, qa.submitted_at, u.full_name AS actor_name, u.email AS actor_email, u.avatar_url AS actor_avatar, q.title AS quiz_title
        FROM quiz_attempts qa
        JOIN users u ON qa.user_id = u.id
        JOIN quizzes q ON qa.quiz_id = q.id
        ORDER BY qa.submitted_at DESC
        LIMIT 10
      `),
      pool.query(`
        SELECT cert.id, cert.certificate_code, cert.issued_at, u.full_name AS actor_name, u.email AS actor_email, u.avatar_url AS actor_avatar, c.title AS course_title
        FROM certificates cert
        JOIN users u ON cert.user_id = u.id
        JOIN courses c ON cert.course_id = c.id
        ORDER BY cert.issued_at DESC
        LIMIT 10
      `),
      pool.query(`
        SELECT cr.id, cr.target_type, cr.target_id, cr.status, cr.reason, cr.created_at, u.full_name AS actor_name, u.email AS actor_email, u.avatar_url AS actor_avatar
        FROM content_reports cr
        JOIN users u ON cr.reported_by = u.id
        ORDER BY cr.created_at DESC
        LIMIT 10
      `),
    ]);

    const activities = [];

    recentUsers.forEach((u) => {
      activities.push({
        id: `user-${u.id}`,
        category: 'user',
        action: 'user.registered',
        actor_name: u.full_name,
        actor_email: u.email,
        actor_avatar: u.avatar_url,
        target: `${u.role.toUpperCase()} Account`,
        details: `New ${u.role} account created on AB Education`,
        status: 'success',
        created_at: u.created_at,
      });
    });

    recentCourses.forEach((c) => {
      activities.push({
        id: `course-${c.id}`,
        category: 'course',
        action: c.status === 'published' ? 'course.published' : 'course.draft_created',
        actor_name: c.actor_name,
        actor_email: c.actor_email,
        actor_avatar: c.actor_avatar,
        target: c.title,
        details: `Course status set to ${c.status}`,
        status: c.status === 'published' ? 'success' : 'info',
        created_at: c.created_at,
      });
    });

    recentEnrollments.forEach((e) => {
      activities.push({
        id: `enroll-${e.id}`,
        category: 'enrollment',
        action: 'course.enrolled',
        actor_name: e.actor_name,
        actor_email: e.actor_email,
        actor_avatar: e.actor_avatar,
        target: e.course_title,
        details: `Student enrolled in "${e.course_title}"`,
        status: 'info',
        created_at: e.enrolled_at,
      });
    });

    recentQuizzes.forEach((qa) => {
      activities.push({
        id: `quiz-${qa.id}`,
        category: 'exam',
        action: qa.passed ? 'exam.passed' : 'exam.attempted',
        actor_name: qa.actor_name,
        actor_email: qa.actor_email,
        actor_avatar: qa.actor_avatar,
        target: qa.quiz_title,
        details: `Scored ${qa.score}% (${qa.passed ? 'Passed' : 'Needs retry'})`,
        status: qa.passed ? 'success' : 'warning',
        created_at: qa.submitted_at,
      });
    });

    recentCerts.forEach((cert) => {
      activities.push({
        id: `cert-${cert.id}`,
        category: 'certificate',
        action: 'certificate.issued',
        actor_name: cert.actor_name,
        actor_email: cert.actor_email,
        actor_avatar: cert.actor_avatar,
        target: cert.course_title,
        details: `QR Code ${cert.certificate_code} issued`,
        status: 'success',
        created_at: cert.issued_at,
      });
    });

    recentReports.forEach((rep) => {
      activities.push({
        id: `report-${rep.id}`,
        category: 'report',
        action: `report.${rep.status}`,
        actor_name: rep.actor_name,
        actor_email: rep.actor_email,
        actor_avatar: rep.actor_avatar,
        target: `${rep.target_type} #${rep.target_id}`,
        details: rep.reason,
        status: rep.status === 'pending' ? 'warning' : 'info',
        created_at: rep.created_at,
      });
    });

    activities.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({ activities: activities.slice(0, 40) });
  } catch (error) {
    console.error('Admin get system activity error:', error);
    res.status(500).json({ message: 'Failed to load system activity.' });
  }
};