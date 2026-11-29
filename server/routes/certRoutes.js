const express = require('express');
const router = express.Router();
const certController = require('../controllers/certController');
const { verifyToken } = require('../middleware/authMiddleware');

// Public QR / Certificate Code Verification (Login ሳያስፈልግ)
router.get('/verify/:code', certController.verifyCertificate);

// Student's earned certificates
router.get('/my', verifyToken, certController.getMyCertificates);

// Check eligibility for a specific course
router.get('/course/:courseId/status', verifyToken, certController.getCertificateStatus);

// Issue certificate once eligible
router.post('/issue/:courseId', verifyToken, certController.issueCertificate);

module.exports = router;