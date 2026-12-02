const pool = require('../config/db');

// ረዳት ፋንክሽን፦ የገባው ተጠቃሚ የኮርሱ ባለቤት (Instructor) ወይም Admin መሆኑን ማረጋገጫ
const verifyCourseOwner = async (courseId, user) => {
  const [rows] = await pool.query('SELECT id, instructor_id FROM courses WHERE id = ?', [courseId]);
  if (rows.length === 0) return { error: 404, message: 'Course not found.' };
  if (rows[0].instructor_id !== user.id && user.role !== 'admin') {
    return { error: 403, message: 'Forbidden. You can only manage your own courses.' };
  }
  return { course: rows[0] };
};

// ==========================================
// 1. MODULES CRUD
// ==========================================

// አዲስ Module መፍጠር (Instructor / Admin)
exports.createModule = async (req, res) => {
  try {
    const { course_id, title, order_index } = req.body;

    if (!course_id || !title || !title.trim()) {
      return res.status(400).json({ message: 'course_id and module title are required.' });
    }

    const check = await verifyCourseOwner(course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    let nextOrder = order_index;
    if (!nextOrder) {
      const [maxRows] = await pool.query(
        'SELECT COALESCE(MAX(order_index), 0) AS max_order FROM course_modules WHERE course_id = ?',
        [course_id]
      );
      nextOrder = maxRows[0].max_order + 1;
    }

    const [result] = await pool.query(
      'INSERT INTO course_modules (course_id, title, order_index) VALUES (?, ?, ?)',
      [course_id, title.trim(), nextOrder]
    );

    const [created] = await pool.query('SELECT * FROM course_modules WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json({
      message: 'Module created successfully!',
      module: created[0],
    });
  } catch (error) {
    console.error('Create module error:', error);
    res.status(500).json({ message: 'Failed to create module.' });
  }
};

// Module ማስተካከል (Instructor / Admin)
exports.updateModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const [rows] = await pool.query('SELECT * FROM course_modules WHERE id = ?', [moduleId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Module not found.' });

    const mod = rows[0];
    const check = await verifyCourseOwner(mod.course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const title = req.body.title ? req.body.title.trim() : mod.title;
    const order_index = req.body.order_index ?? mod.order_index;

    await pool.query(
      'UPDATE course_modules SET title = ?, order_index = ? WHERE id = ?',
      [title, order_index, moduleId]
    );

    const [updated] = await pool.query('SELECT * FROM course_modules WHERE id = ?', [moduleId]);
    res.json({ message: 'Module updated successfully!', module: updated[0] });
  } catch (error) {
    console.error('Update module error:', error);
    res.status(500).json({ message: 'Failed to update module.' });
  }
};

// Module ማጥፋት (Instructor / Admin)
exports.deleteModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const [rows] = await pool.query('SELECT course_id FROM course_modules WHERE id = ?', [moduleId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Module not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    await pool.query('DELETE FROM course_modules WHERE id = ?', [moduleId]);
    res.json({ message: 'Module deleted successfully!' });
  } catch (error) {
    console.error('Delete module error:', error);
    res.status(500).json({ message: 'Failed to delete module.' });
  }
};

// ==========================================
// 2. LESSONS CRUD
// ==========================================

// አዲስ Lesson መፍጠር (Instructor / Admin)
exports.createLesson = async (req, res) => {
  try {
    const {
      module_id,
      title,
      content,
      starter_html = null,
      starter_css = null,
      starter_js = null,
      order_index,
    } = req.body;

    if (!module_id || !title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({
        message: 'module_id, title, and lesson content are required.',
      });
    }

    const [modRows] = await pool.query('SELECT course_id FROM course_modules WHERE id = ?', [
      module_id,
    ]);
    if (modRows.length === 0) {
      return res.status(404).json({ message: 'Module not found.' });
    }

    const check = await verifyCourseOwner(modRows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    let nextOrder = order_index;
    if (!nextOrder) {
      const [maxRows] = await pool.query(
        'SELECT COALESCE(MAX(order_index), 0) AS max_order FROM lessons WHERE module_id = ?',
        [module_id]
      );
      nextOrder = maxRows[0].max_order + 1;
    }

    const [result] = await pool.query(
      `
      INSERT INTO lessons
        (module_id, title, content, starter_html, starter_css, starter_js, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [module_id, title.trim(), content, starter_html, starter_css, starter_js, nextOrder]
    );

    const [created] = await pool.query('SELECT * FROM lessons WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Lesson created successfully!',
      lesson: created[0],
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ message: 'Failed to create lesson.' });
  }
};

// የአንድን Lesson ሙሉ ይዘት ማምጣት (Enrolled Student / Course Instructor / Admin)
exports.getLessonById = async (req, res) => {
  try {
    const { lessonId } = req.params;

    const [rows] = await pool.query(
      `
      SELECT 
        l.*,
        m.course_id, m.title AS module_title,
        c.title AS course_title, c.instructor_id
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      JOIN courses c ON m.course_id = c.id
      WHERE l.id = ?
      `,
      [lessonId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }

    const lesson = rows[0];

    const isOwnerOrAdmin =
      lesson.instructor_id === req.user.id || req.user.role === 'admin';

    if (!isOwnerOrAdmin) {
      const [enrollment] = await pool.query(
        'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
        [req.user.id, lesson.course_id]
      );
      if (enrollment.length === 0) {
        return res.status(403).json({
          message: 'Please enroll in this course to access its lessons.',
        });
      }
    }

    const [materials] = await pool.query(
      'SELECT * FROM lesson_materials WHERE lesson_id = ? ORDER BY uploaded_at ASC',
      [lessonId]
    );

    const [progressRows] = await pool.query(
      'SELECT is_completed, completed_at FROM lesson_progress WHERE user_id = ? AND lesson_id = ?',
      [req.user.id, lessonId]
    );

    res.json({
      lesson: {
        ...lesson,
        materials,
        is_completed: progressRows.length > 0 ? Boolean(progressRows[0].is_completed) : false,
        completed_at: progressRows.length > 0 ? progressRows[0].completed_at : null,
      },
    });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ message: 'Failed to fetch lesson.' });
  }
};

// Lesson ማስተካከል (Instructor / Admin)
exports.updateLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const [rows] = await pool.query(
      `
      SELECT l.*, m.course_id
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      WHERE l.id = ?
      `,
      [lessonId]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Lesson not found.' });

    const lesson = rows[0];
    const check = await verifyCourseOwner(lesson.course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const {
      title = lesson.title,
      content = lesson.content,
      starter_html = lesson.starter_html,
      starter_css = lesson.starter_css,
      starter_js = lesson.starter_js,
      order_index = lesson.order_index,
    } = req.body;

    await pool.query(
      `
      UPDATE lessons
      SET title = ?, content = ?, starter_html = ?, starter_css = ?, starter_js = ?, order_index = ?
      WHERE id = ?
      `,
      [title.trim(), content, starter_html, starter_css, starter_js, order_index, lessonId]
    );

    const [updated] = await pool.query('SELECT * FROM lessons WHERE id = ?', [lessonId]);
    res.json({ message: 'Lesson updated successfully!', lesson: updated[0] });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ message: 'Failed to update lesson.' });
  }
};

// Lesson ማጥፋት (Instructor / Admin)
exports.deleteLesson = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const [rows] = await pool.query(
      `
      SELECT m.course_id
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      WHERE l.id = ?
      `,
      [lessonId]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Lesson not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    await pool.query('DELETE FROM lessons WHERE id = ?', [lessonId]);
    res.json({ message: 'Lesson deleted successfully!' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ message: 'Failed to delete lesson.' });
  }
};

// ==========================================
// 3. LESSON MATERIALS (PDF / Slides / Cheat Sheets)
// ==========================================

// አንድን የተያያዘ ፋይል በ AB Education Viewer ለመክፈት ማምጣት
exports.getMaterialById = async (req, res) => {
  try {
    const { materialId } = req.params;

    const [rows] = await pool.query(
      `
      SELECT
        mat.*,
        l.title AS lesson_title,
        m.title AS module_title,
        m.course_id,
        c.title AS course_title,
        c.instructor_id
      FROM lesson_materials mat
      JOIN lessons l ON mat.lesson_id = l.id
      JOIN course_modules m ON l.module_id = m.id
      JOIN courses c ON m.course_id = c.id
      WHERE mat.id = ?
      `,
      [materialId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Study material not found.' });
    }

    const material = rows[0];
    const isOwnerOrAdmin =
      material.instructor_id === req.user.id || req.user.role === 'admin';

    if (!isOwnerOrAdmin) {
      const [enrollment] = await pool.query(
        'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
        [req.user.id, material.course_id]
      );
      if (enrollment.length === 0) {
        return res.status(403).json({
          message: 'Please enroll in this course to view its study materials.',
        });
      }
    }

    res.json({ material });
  } catch (error) {
    console.error('Get material error:', error);
    res.status(500).json({ message: 'Failed to fetch study material.' });
  }
};

exports.addMaterial = async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { title, file_url, file_type = 'pdf' } = req.body;

    if (!title || !file_url) {
      return res.status(400).json({ message: 'Material title and file_url are required.' });
    }

    const [rows] = await pool.query(
      `
      SELECT m.course_id
      FROM lessons l
      JOIN course_modules m ON l.module_id = m.id
      WHERE l.id = ?
      `,
      [lessonId]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Lesson not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    const [result] = await pool.query(
      'INSERT INTO lesson_materials (lesson_id, title, file_url, file_type) VALUES (?, ?, ?, ?)',
      [lessonId, title.trim(), file_url.trim(), file_type]
    );

    const [created] = await pool.query('SELECT * FROM lesson_materials WHERE id = ?', [
      result.insertId,
    ]);

    res.status(201).json({ message: 'Material added successfully!', material: created[0] });
  } catch (error) {
    console.error('Add material error:', error);
    res.status(500).json({ message: 'Failed to add material.' });
  }
};

exports.deleteMaterial = async (req, res) => {
  try {
    const { materialId } = req.params;
    const [rows] = await pool.query(
      `
      SELECT m.course_id
      FROM lesson_materials mat
      JOIN lessons l ON mat.lesson_id = l.id
      JOIN course_modules m ON l.module_id = m.id
      WHERE mat.id = ?
      `,
      [materialId]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Material not found.' });

    const check = await verifyCourseOwner(rows[0].course_id, req.user);
    if (check.error) return res.status(check.error).json({ message: check.message });

    await pool.query('DELETE FROM lesson_materials WHERE id = ?', [materialId]);
    res.json({ message: 'Material deleted successfully!' });
  } catch (error) {
    console.error('Delete material error:', error);
    res.status(500).json({ message: 'Failed to delete material.' });
  }
};