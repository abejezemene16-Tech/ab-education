const pool = require('../config/db');

// ጽሑፍን ወደ URL-friendly slug የሚቀይር ረዳት ፋንክሽን (ለምሳሌ: "Web Dev" -> "web-dev")
const makeSlug = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

// 1. ሁሉንም Categories ከታተሙ ኮርሶች ብዛት ጋር ማምጣት (Public)
exports.getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(`
      SELECT 
        c.id, c.name, c.slug, c.description, c.created_at,
        COUNT(CASE WHEN co.status = 'published' THEN 1 END) AS course_count
      FROM categories c
      LEFT JOIN courses co ON c.id = co.category_id
      GROUP BY c.id
      ORDER BY c.name ASC
    `);

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Failed to fetch categories.' });
  }
};

// 2. አዲስ Category መፍጠር (Admin ብቻ)
exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const slug = makeSlug(name);

    const [existing] = await pool.query(
      'SELECT id FROM categories WHERE name = ? OR slug = ?',
      [name.trim(), slug]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Category already exists.' });
    }

    const [result] = await pool.query(
      'INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)',
      [name.trim(), slug, description || null]
    );

    const [newCategory] = await pool.query(
      'SELECT * FROM categories WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'Category created successfully!',
      category: newCategory[0],
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Failed to create category.' });
  }
};

// 3. Category ማጥፋት (Admin ብቻ)
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM categories WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    res.json({ message: 'Category deleted successfully!' });
  } catch (error) {
    // በዚህ Category ስር ኮርሶች ካሉ MySQL ON DELETE RESTRICT ስለሚከለክል ግልጽ መልዕክት እንመልሳለን
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        message: 'Cannot delete this category because courses are linked to it.',
      });
    }
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Failed to delete category.' });
  }
};