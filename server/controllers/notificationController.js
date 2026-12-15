const pool = require('../config/db');

// GET /api/notifications — ለተጠቃሚው Role (admin, instructor, student) የሚስማሙ ቀጥታ ማሳወቂያዎች
exports.getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;
    const items = [];

    if (role === 'admin') {
      const [reports] = await pool.query(
        `SELECT id, target_type, target_id, reason, created_at
         FROM content_reports
         WHERE status = 'pending'
         ORDER BY created_at DESC
         LIMIT 5`
      );
      reports.forEach((rep) => {
        items.push({
          id: `admin-report-${rep.id}`,
          title: `Pending ${rep.target_type} report #${rep.id}`,
          message: rep.reason,
          link: '/dashboard/admin',
          category: 'Moderation',
          created_at: rep.created_at,
        });
      });

      const [recentUsers] = await pool.query(
        `SELECT u.id, u.full_name, r.name AS role_name, u.created_at
         FROM users u
         JOIN roles r ON u.role_id = r.id
         ORDER BY u.created_at DESC
         LIMIT 4`
      );
      recentUsers.forEach((u) => {
        items.push({
          id: `admin-user-${u.id}`,
          title: `New ${u.role_name} registered`,
          message: `${u.full_name} joined AB Education.`,
          link: '/dashboard/admin',
          category: 'Users',
          created_at: u.created_at,
        });
      });

      const [recentCourses] = await pool.query(
        `SELECT c.id, c.title, c.status, u.full_name AS instructor_name, c.created_at
         FROM courses c
         JOIN users u ON c.instructor_id = u.id
         ORDER BY c.created_at DESC
         LIMIT 4`
      );
      recentCourses.forEach((c) => {
        items.push({
          id: `admin-course-${c.id}`,
          title: c.status === 'draft' ? 'Draft course awaiting review' : 'Published course active',
          message: `"${c.title}" by ${c.instructor_name}`,
          link: `/courses/${c.id}`,
          category: 'Courses',
          created_at: c.created_at,
        });
      });
    } else if (role === 'instructor') {
      const [newEnrollments] = await pool.query(
        `SELECT e.id, e.enrolled_at, u.full_name AS student_name, c.id AS course_id, c.title AS course_title
         FROM enrollments e
         JOIN courses c ON e.course_id = c.id
         JOIN users u ON e.user_id = u.id
         WHERE c.instructor_id = ?
         ORDER BY e.enrolled_at DESC
         LIMIT 5`,
        [userId]
      );
      newEnrollments.forEach((en) => {
        items.push({
          id: `inst-enroll-${en.id}`,
          title: 'New student enrolled',
          message: `${en.student_name} enrolled in "${en.course_title}"`,
          link: '/dashboard/instructor',
          category: 'Enrollment',
          created_at: en.enrolled_at,
        });
      });

      const [recentQuizAttempts] = await pool.query(
        `SELECT qa.id, qa.score, qa.passed, qa.submitted_at, u.full_name AS student_name, q.title AS quiz_title
         FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.id
         JOIN courses c ON q.course_id = c.id
         JOIN users u ON qa.user_id = u.id
         WHERE c.instructor_id = ?
         ORDER BY qa.submitted_at DESC
         LIMIT 4`,
        [userId]
      );
      recentQuizAttempts.forEach((qa) => {
        items.push({
          id: `inst-quiz-${qa.id}`,
          title: qa.passed ? 'Student passed exam' : 'Exam attempt submitted',
          message: `${qa.student_name} scored ${qa.score}% on "${qa.quiz_title}"`,
          link: '/dashboard/instructor',
          category: 'Exams',
          created_at: qa.submitted_at,
        });
      });

      const [recentSubmissions] = await pool.query(
        `SELECT es.id, es.status, es.submitted_at, u.full_name AS student_name, ex.title AS exercise_title
         FROM exercise_submissions es
         JOIN exercises ex ON es.exercise_id = ex.id
         JOIN courses c ON ex.course_id = c.id
         JOIN users u ON es.user_id = u.id
         WHERE c.instructor_id = ?
         ORDER BY es.submitted_at DESC
         LIMIT 4`,
        [userId]
      );
      recentSubmissions.forEach((sub) => {
        items.push({
          id: `inst-sub-${sub.id}`,
          title: sub.status === 'passed' ? 'Coding lab passed' : 'Coding lab submitted',
          message: `${sub.student_name} submitted "${sub.exercise_title}"`,
          link: '/dashboard/instructor',
          category: 'Exercises',
          created_at: sub.submitted_at,
        });
      });
    } else {
      // Student Notifications
      const [certs] = await pool.query(
        `SELECT cert.id, cert.certificate_code, cert.issued_at, c.title AS course_title
         FROM certificates cert
         JOIN courses c ON cert.course_id = c.id
         WHERE cert.user_id = ?
         ORDER BY cert.issued_at DESC
         LIMIT 3`,
        [userId]
      );
      certs.forEach((cert) => {
        items.push({
          id: `stud-cert-${cert.id}`,
          title: 'QR Certificate Ready!',
          message: `You earned a certificate for "${cert.course_title}"`,
          link: `/verify/${cert.certificate_code}`,
          category: 'Certificate',
          created_at: cert.issued_at,
        });
      });

      const [quizResults] = await pool.query(
        `SELECT qa.id, qa.score, qa.passed, qa.submitted_at, q.id AS quiz_id, q.title AS quiz_title
         FROM quiz_attempts qa
         JOIN quizzes q ON qa.quiz_id = q.id
         WHERE qa.user_id = ?
         ORDER BY qa.submitted_at DESC
         LIMIT 4`,
        [userId]
      );
      quizResults.forEach((qa) => {
        items.push({
          id: `stud-quiz-${qa.id}`,
          title: qa.passed ? `Passed: ${qa.quiz_title}` : `Quiz Result: ${qa.quiz_title}`,
          message: `You scored ${qa.score}% — click to review answers.`,
          link: `/quizzes/${qa.quiz_id}`,
          category: 'Quiz',
          created_at: qa.submitted_at,
        });
      });

      const [latestCourses] = await pool.query(
        `SELECT id, title, created_at
         FROM courses
         WHERE status = 'published'
         ORDER BY created_at DESC
         LIMIT 4`
      );
      latestCourses.forEach((c) => {
        items.push({
          id: `stud-course-${c.id}`,
          title: 'Interactive Course Available',
          message: `Explore "${c.title}" with live code sandbox & labs.`,
          link: `/courses/${c.id}`,
          category: 'Course',
          created_at: c.created_at,
        });
      });
    }

    // Sort newest first & cap at 12
    items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const notifications = items.slice(0, 12);

    if (notifications.length === 0) {
      notifications.push({
        id: `welcome-${role}-${userId}`,
        title: 'Welcome to AB Education!',
        message: 'Your workspace is ready. Explore courses, labs, and assessments.',
        link:
          role === 'admin'
            ? '/dashboard/admin'
            : role === 'instructor'
              ? '/dashboard/instructor'
              : '/courses',
        category: 'System',
        created_at: new Date().toISOString(),
      });
    }

    res.json({ notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Failed to load notifications.' });
  }
};