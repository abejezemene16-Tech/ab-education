const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const notificationController = require('../controllers/notificationController');

const verifyToken = authMiddleware.verifyToken || authMiddleware;

router.get('/', verifyToken, notificationController.getMyNotifications);

module.exports = router;