const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadBufferToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(buffer);
  });

const ensureReady = (req, res) => {
  if (!isCloudinaryConfigured()) {
    res.status(503).json({
      message: 'Cloud upload is not configured yet. Please add Cloudinary keys to server/.env.',
    });
    return false;
  }
  if (!req.file) {
    res.status(400).json({ message: 'Please select a file to upload.' });
    return false;
  }
  return true;
};

// 1. Profile Avatar Upload (All authenticated users)
const uploadAvatar = async (req, res) => {
  if (!ensureReady(req, res)) return;
  try {
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'ab-education/avatars',
      resource_type: 'image',
      transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto' }],
    });
    res.status(201).json({
      message: 'Avatar uploaded successfully!',
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    console.error('Avatar upload error:', error.message);
    res.status(500).json({ message: 'Failed to upload avatar to cloud storage.' });
  }
};

// 2. Course Thumbnail Upload (Instructors & Admins)
const uploadThumbnail = async (req, res) => {
  if (!ensureReady(req, res)) return;
  try {
    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'ab-education/courses',
      resource_type: 'image',
      transformation: [{ width: 1280, height: 720, crop: 'limit', quality: 'auto' }],
    });
    res.status(201).json({
      message: 'Course banner uploaded successfully!',
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    console.error('Thumbnail upload error:', error.message);
    res.status(500).json({ message: 'Failed to upload course thumbnail.' });
  }
};

// 3. Lesson Material (PDF / Slides / Notes) Upload (Instructors & Admins)
const uploadMaterial = async (req, res) => {
  if (!ensureReady(req, res)) return;
  try {
    const ext = req.file.originalname.split('.').pop()?.toLowerCase() || 'file';
    const isImage = req.file.mimetype.startsWith('image/');
    const isPdf = req.file.mimetype === 'application/pdf';

    const result = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'ab-education/materials',
      resource_type: isImage || isPdf ? 'auto' : 'raw',
      use_filename: true,
      unique_filename: true,
    });

    res.status(201).json({
      message: 'Material uploaded successfully!',
      url: result.secure_url,
      public_id: result.public_id,
      file_type: ext,
      original_name: req.file.originalname,
    });
  } catch (error) {
    console.error('Material upload error:', error.message);
    res.status(500).json({ message: 'Failed to upload lesson material.' });
  }
};

module.exports = { uploadAvatar, uploadThumbnail, uploadMaterial };