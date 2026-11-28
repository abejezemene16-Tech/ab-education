const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const { verifyToken } = require('../middleware/authMiddleware');

// ሁሉም የ Enrollment እና Progress መስመሮች የገባ ተጠቃሚ (Token) ይፈልጋሉ
router.get('/my-enrollments', verifyToken, progressController.getMyEnrollments);
router.post('/enroll/:courseId', verifyToken, progressController.enrollInCourse);
router.get('/course/:courseId', verifyToken, progressController.getCourseProgress);
router.post('/lesson/:lessonId/complete', verifyToken, progressController.toggleLessonComplete);

module.exports = router;