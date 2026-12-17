const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Dedicated AI Rate Limiter (80 AI requests per 15 minutes per IP)
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'You reached the AI request limit for now. Please wait a few minutes and try again.',
  },
});

router.use(verifyToken, aiLimiter);

// Available Free Gemini Models for the Composer Dropdown
router.get('/models', aiController.getAvailableModels);

// Real Amharic & English Voice Playback (Text-to-Speech)
router.post('/tts', aiController.textToSpeech);

// Real-Time Streaming SSE Endpoint (supports text + images + PDF/code files)
router.post('/stream', aiController.streamAssistant);

// Standard JSON Endpoints
router.post('/tutor', aiController.codingTutor);
router.post('/explain-quiz', aiController.explainQuizMistake);
router.post('/study-guide', aiController.studyGuide);

// Instructor & Admin Authoring AI Endpoint
router.post(
  '/generate-quiz',
  checkRole('instructor', 'admin'),
  aiController.generateQuizQuestions
);

module.exports = router;