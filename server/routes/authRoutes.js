const express = require('express');
const { body } = require('express-validator');
const {
  register,
  verifyEmail,
  resendVerification,
  login,
  googleAuth,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

const strongPasswordRules = (fieldName = 'password', label = 'Password') =>
  body(fieldName)
    .isLength({ min: 8 })
    .withMessage(`${label} must be at least 8 characters long`)
    .matches(/[A-Z]/)
    .withMessage(`${label} must include at least one uppercase letter (A-Z)`)
    .matches(/[a-z]/)
    .withMessage(`${label} must include at least one lowercase letter (a-z)`)
    .matches(/[0-9]/)
    .withMessage(`${label} must include at least one number (0-9)`)
    .matches(/[^A-Za-z0-9]/)
    .withMessage(`${label} must include at least one special character (e.g. !@#$%^&*)`);

// POST /api/auth/register
router.post(
  '/register',
  [
    body('full_name').trim().notEmpty().withMessage('Full name is required'),
    body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
    strongPasswordRules('password', 'Password'),
  ],
  register
);

// POST /api/auth/verify-email
router.post(
  '/verify-email',
  [
    body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
    body('code')
      .trim()
      .isLength({ min: 6, max: 6 })
      .isNumeric()
      .withMessage('A valid 6-digit verification code is required'),
  ],
  verifyEmail
);

// POST /api/auth/resend-verification
router.post(
  '/resend-verification',
  [body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase()],
  resendVerification
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Valid email is required').toLowerCase(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  login
);

// POST /api/auth/google
router.post(
  '/google',
  [body('credential').notEmpty().withMessage('Google credential token is required')],
  googleAuth
);

// GET /api/auth/me (Protected)
router.get('/me', verifyToken, getMe);

// PUT /api/auth/profile (Protected)
router.put(
  '/profile',
  verifyToken,
  [body('full_name').trim().notEmpty().withMessage('Full name is required')],
  updateProfile
);

// PUT /api/auth/change-password (Protected)
router.put(
  '/change-password',
  verifyToken,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    strongPasswordRules('newPassword', 'New password'),
  ],
  changePassword
);

module.exports = router;