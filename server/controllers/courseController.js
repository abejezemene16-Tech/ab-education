const { validationResult } = require('express-validator');
const pool = require('../config/db');

const makeSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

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

// 2. የገባው አስተማሪ የራሱን ኮርሶች ማምጣት — Draft + Published (Instructor/Admin)
exports.getMyCourses = async (req, res) => {
  try {
    const [courses] = await pool.query(
      `
      SELECT 
        c.*, 
        cat.name AS category_name,
        (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count,
        (SELECT COUNT(*) FROM course_modules m WHERE m.course_id = c.id) AS module_count,
        (SELECT COUNT(*) FROM lessons l 
         JOIN course_modules m ON l.module_id = m.id 
         WHERE m.course_id = c.id) AS lesson_count
      FROM courses c
      JOIN categories cat ON c.category_id = cat.id
      WHERE c.instructor_id = ?
      ORDER BY c.updated_at DESC
      `,
      [req.user.id]
    );

    res.json({ courses });
  } catch (error) {
    console.error('Get my courses error:', error);
    res.status(500).json({ message: 'Failed to fetch your courses.' });
  }
};

// 3. የአንድ ኮርስ ሙሉ መረጃ ከ Modules እና Lessons ዝርዝር ጋር (በ id ወይም slug)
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

// 4. አዲስ ኮርስ መፍጠር (Instructor & Admin)
exports.createCourse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      category_id,
      title,
      description,
      objectives,
      thumbnail_url,
      difficulty = 'Beginner',
      estimated_duration,
      status = 'draft',
    } = req.body;

    // Category መኖሩን ማረጋገጥ
    const [catCheck] = await pool.query('SELECT id FROM categories WHERE id = ?', [
      category_id,
    ]);
    if (catCheck.length === 0) {
      return res.status(400).json({ message: 'Selected category does not exist.' });
    }

    // Unique slug መፍጠር
    let slug = makeSlug(title);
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
        category_id,
        req.user.id,
        title.trim(),
        slug,
        description.trim(),
        objectives || null,
        thumbnail_url || null,
        difficulty,
        estimated_duration || null,
        validStatus,
      ]
    );

    const [created] = await pool.query('SELECT * FROM courses WHERE id = ?', [
      result.insertId,
    ]);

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
      title = course.title,
      description = course.description,
      objectives = course.objectives,
      thumbnail_url = course.thumbnail_url,
      difficulty = course.difficulty,
      estimated_duration = course.estimated_duration,
      status = course.status,
    } = req.body;

    await pool.query(
      `
      UPDATE courses
      SET category_id = ?, title = ?, description = ?, objectives = ?,
          thumbnail_url = ?, difficulty = ?, estimated_duration = ?, status = ?
      WHERE id = ?
      `,
      [
        category_id,
        title.trim(),
        description.trim(),
        objectives,
        thumbnail_url,
        difficulty,
        estimated_duration,
        status,
        id,
      ]
    );

    const [updated] = await pool.query('SELECT * FROM courses WHERE id = ?', [id]);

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