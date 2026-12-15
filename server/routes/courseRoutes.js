const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

const courseValidation = [
  body('category_id').isInt({ min: 1 }).withMessage('Valid category is required.'),
  body('instructor_id')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage('Valid instructor ID is required.'),
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters.'),
  body('description')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters.'),
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Difficulty must be Beginner, Intermediate, or Advanced.'),
  body('status')
    .optional()
    .isIn(['draft', 'published'])
    .withMessage('Status must be draft or published.'),
];

// Public Catalog
router.get('/', courseController.getAllCourses);

// Instructor/Admin courses, students & analytics (MUST be before /:id)
router.get(
  '/my-courses',
  verifyToken,
  checkRole('instructor', 'admin'),
  courseController.getMyCourses
);

router.get(
  '/instructor/students',
  verifyToken,
  checkRole('instructor', 'admin'),
  courseController.getInstructorStudents
);

router.get(
  '/instructor/analytics',
  verifyToken,
  checkRole('instructor', 'admin'),
  courseController.getInstructorAnalytics
);

// Single course detail (by id or slug — works for Draft & Published)
router.get('/:id', courseController.getCourseById);

// Create, Update, Delete (Instructor & Admin only)
router.post(
  '/',
  verifyToken,
  checkRole('instructor', 'admin'),
  courseValidation,
  courseController.createCourse
);

router.put(
  '/:id',
  verifyToken,
  checkRole('instructor', 'admin'),
  courseController.updateCourse
);

router.delete(
  '/:id',
  verifyToken,
  checkRole('instructor', 'admin'),
  courseController.deleteCourse
);

module.exports = router;