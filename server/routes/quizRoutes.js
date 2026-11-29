const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Student quiz attempt history (MUST be before /:id)
router.get('/my-attempts', verifyToken, quizController.getMyQuizAttempts);

// List quizzes for a course (Public + optional user best score)
router.get('/course/:courseId', quizController.getQuizzesByCourse);

// Question Update & Delete (MUST be before /:id)
router.put(
  '/questions/:questionId',
  verifyToken,
  checkRole('instructor', 'admin'),
  quizController.updateQuestion
);
router.delete(
  '/questions/:questionId',
  verifyToken,
  checkRole('instructor', 'admin'),
  quizController.deleteQuestion
);

// Single quiz + questions + user attempts
router.get('/:id', verifyToken, quizController.getQuizById);

// Submit quiz answers for auto-grading
router.post('/:id/submit', verifyToken, quizController.submitQuiz);

// Add question to a quiz
router.post(
  '/:quizId/questions',
  verifyToken,
  checkRole('instructor', 'admin'),
  quizController.addQuestion
);

// Quiz CRUD (Instructor & Admin)
router.post('/', verifyToken, checkRole('instructor', 'admin'), quizController.createQuiz);
router.put('/:id', verifyToken, checkRole('instructor', 'admin'), quizController.updateQuiz);
router.delete('/:id', verifyToken, checkRole('instructor', 'admin'), quizController.deleteQuiz);

module.exports = router;