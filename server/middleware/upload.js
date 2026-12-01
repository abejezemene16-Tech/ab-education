const multer = require('multer');

const storage = multer.memoryStorage();

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MATERIAL_MIME_TYPES = [
  ...IMAGE_MIME_TYPES,
  'application/pdf',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
];

const createUploadMiddleware = (allowedMimeTypes, maxSizeMb) => {
  const uploader = multer({
    storage,
    limits: { fileSize: maxSizeMb * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (allowedMimeTypes.includes(file.mimetype)) {
        return cb(null, true);
      }
      const err = new Error('Unsupported file format.');
      err.status = 400;
      return cb(err);
    },
  }).single('file');

  return (req, res, next) => {
    uploader(req, res, (err) => {
      if (!err) return next();
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          message: `File is too large. Maximum allowed size is ${maxSizeMb}MB.`,
        });
      }
      return res.status(err.status || 400).json({
        message: err.message || 'File upload validation failed.',
      });
    });
  };
};

const uploadImageMiddleware = createUploadMiddleware(IMAGE_MIME_TYPES, 5);
const uploadMaterialMiddleware = createUploadMiddleware(MATERIAL_MIME_TYPES, 10);

module.exports = { uploadImageMiddleware, uploadMaterialMiddleware };