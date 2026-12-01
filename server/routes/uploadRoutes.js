const express = require('express');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const { uploadImageMiddleware, uploadMaterialMiddleware } = require('../middleware/upload');
const {
  uploadAvatar,
  uploadThumbnail,
  uploadMaterial,
} = require('../controllers/uploadController');

const router = express.Router();

router.post('/avatar', verifyToken, uploadImageMiddleware, uploadAvatar);
router.post(
  '/thumbnail',
  verifyToken,
  checkRole('instructor', 'admin'),
  uploadImageMiddleware,
  uploadThumbnail
);
router.post(
  '/material',
  verifyToken,
  checkRole('instructor', 'admin'),
  uploadMaterialMiddleware,
  uploadMaterial
);

module.exports = router;