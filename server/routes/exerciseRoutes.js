const express = require('express');
const router = express.Router();
const exerciseController = require('../controllers/exerciseController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Student submission summary (MUST be before /:id)
router.get('/my-submissions', verifyToken, exerciseController.getMySubmissions);

// List exercises for a course (Public + optional status if Bearer token sent)
router.get('/course/:courseId', exerciseController.getExercisesByCourse);

// List exercises attached to a specific lesson
router.get('/lesson/:lessonId', verifyToken, exerciseController.getExercisesByLesson);

// Single exercise + user submission history
router.get('/:id', verifyToken, exerciseController.getExerciseById);

// Submit exercise code for auto-evaluation
router.post('/:id/submit', verifyToken, exerciseController.submitExercise);

// Instructor & Admin CRUD
router.post('/', verifyToken, checkRole('instructor', 'admin'), exerciseController.createExercise);
router.put('/:id', verifyToken, checkRole('instructor', 'admin'), exerciseController.updateExercise);
router.delete('/:id', verifyToken, checkRole('instructor', 'admin'), exerciseController.deleteExercise);

module.exports = router;