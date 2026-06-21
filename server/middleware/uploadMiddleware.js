const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary } = require('../config/cloudinary');

// Allowed MIME types
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 10;

/**
 * Cloudinary storage with dynamic folder based on rollNumber from request body
 */
const cloudinaryStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const rollNumber = req.body.rollNumber
      ? req.body.rollNumber.toUpperCase().replace(/[\s\/\\]/g, '_')
      : 'temp';

    return {
      folder: `face-registration/${rollNumber}`,
      allowed_formats: ['jpg', 'jpeg', 'png'],
      transformation: [
        {
          width: 480,
          height: 480,
          crop: 'fill',
          quality: 70,
          fetch_format: 'jpg',
        },
      ],
      resource_type: 'image',
      public_id: `${rollNumber}_face_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  },
});

/**
 * File filter — only allow image types
 */
const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type: ${file.mimetype}. Only JPG, JPEG, and PNG images are allowed.`
      ),
      false
    );
  }
};

/**
 * Multer instance configured with Cloudinary storage
 */
const upload = multer({
  storage: cloudinaryStorage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
});

/**
 * Middleware: accept array of 'images', min 5 required
 * Validation of minimum count is done in controller
 */
const uploadFaces = upload.array('images', MAX_FILES);

/**
 * Wrapper to handle multer errors gracefully
 */
const handleUploadFaces = (req, res, next) => {
  uploadFaces(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: `File too large. Maximum file size is ${MAX_FILE_SIZE / (1024 * 1024)}MB per image.`,
        });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          success: false,
          message: `Too many files. Maximum ${MAX_FILES} images allowed.`,
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`,
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || 'File upload failed',
      });
    }
    next();
  });
};

module.exports = { uploadFaces: handleUploadFaces };
