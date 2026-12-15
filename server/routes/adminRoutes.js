const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// ማንኛውም የገባ ተጠቃሚ ችግር ያለበትን ይዘት Report ማድረግ ይችላል
router.post('/reports', verifyToken, adminController.createContentReport);

// ከዚህ በታች ያሉት ሁሉም መስመሮች ለ ADMIN ብቻ የተጠበቁ ናቸው
router.use(verifyToken, checkRole('admin'));

// Platform Statistics & Analytics
router.get('/stats', adminController.getDashboardStats);

// User & Role Management
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.patch('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Course Moderation
router.get('/courses', adminController.getAllCourses);
router.patch('/courses/:id/status', adminController.updateCourseStatus);
router.delete('/courses/:id', adminController.deleteCourse);

// Enrolled Students Directory
router.get('/enrollments', adminController.getAllEnrollments);

// Category Management
router.get('/categories', adminController.getAllCategories);
router.post('/categories', adminController.createCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// Certificates Registry
router.get('/certificates', adminController.getAllCertificates);

// Content Reports Moderation
router.get('/reports', adminController.getContentReports);
router.patch('/reports/:id', adminController.updateReportStatus);

// System Activity Logs
router.get('/activity', adminController.getSystemActivity);

module.exports = router;