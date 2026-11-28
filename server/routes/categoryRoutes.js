const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Public route
router.get('/', categoryController.getAllCategories);

// Admin-only routes
router.post('/', verifyToken, checkRole('admin'), categoryController.createCategory);
router.delete('/:id', verifyToken, checkRole('admin'), categoryController.deleteCategory);

module.exports = router;