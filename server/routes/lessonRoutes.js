const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Module routes (Instructor & Admin)
router.post('/modules', verifyToken, checkRole('instructor', 'admin'), lessonController.createModule);
router.put('/modules/:moduleId', verifyToken, checkRole('instructor', 'admin'), lessonController.updateModule);
router.delete('/modules/:moduleId', verifyToken, checkRole('instructor', 'admin'), lessonController.deleteModule);

// Material routes (View in AB Education Viewer & Delete)
router.get('/materials/:materialId', verifyToken, lessonController.getMaterialById);
router.delete(
  '/materials/:materialId',
  verifyToken,
  checkRole('instructor', 'admin'),
  lessonController.deleteMaterial
);

// Lesson routes
router.post('/', verifyToken, checkRole('instructor', 'admin'), lessonController.createLesson);
router.get('/:lessonId', verifyToken, lessonController.getLessonById);
router.put('/:lessonId', verifyToken, checkRole('instructor', 'admin'), lessonController.updateLesson);
router.delete('/:lessonId', verifyToken, checkRole('instructor', 'admin'), lessonController.deleteLesson);

// Add material to lesson
router.post(
  '/:lessonId/materials',
  verifyToken,
  checkRole('instructor', 'admin'),
  lessonController.addMaterial
);

module.exports = router;