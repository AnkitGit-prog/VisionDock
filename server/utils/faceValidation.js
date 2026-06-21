/**
 * Basic image validation utilities
 * Used for server-side checks before/after Cloudinary upload
 */

// Minimum resolution requirements for face recognition
const MIN_WIDTH = 200;
const MIN_HEIGHT = 200;
const MAX_IMAGES = 10;
const MIN_IMAGES = 5;

/**
 * Validate that the file has an allowed MIME type
 */
const isValidImageType = (mimetype) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
  return allowedTypes.includes(mimetype.toLowerCase());
};

/**
 * Validate file size is within limit (5MB)
 */
const isValidFileSize = (sizeBytes, maxMB = 5) => {
  const maxBytes = maxMB * 1024 * 1024;
  return sizeBytes <= maxBytes;
};

/**
 * Validate image count is within acceptable range
 */
const validateImageCount = (count) => {
  if (count < MIN_IMAGES) {
    return {
      valid: false,
      message: `At least ${MIN_IMAGES} face images are required. You uploaded ${count}.`,
    };
  }
  if (count > MAX_IMAGES) {
    return {
      valid: false,
      message: `Maximum ${MAX_IMAGES} images allowed. You uploaded ${count}.`,
    };
  }
  return { valid: true };
};

/**
 * Extract and validate image URLs from multer-cloudinary files
 * Returns array of { url, publicId } objects
 */
const extractImageData = (files) => {
  if (!files || files.length === 0) {
    return [];
  }

  return files.map((file) => ({
    url: file.path || file.secure_url || '',
    publicId: file.filename || file.public_id || '',
  }));
};

/**
 * Validate that all uploaded files have valid Cloudinary URLs
 */
const validateCloudinaryUrls = (files) => {
  const invalidFiles = files.filter(
    (file) => !file.path && !file.secure_url
  );

  if (invalidFiles.length > 0) {
    return {
      valid: false,
      message: `${invalidFiles.length} file(s) failed to upload to Cloudinary properly.`,
    };
  }

  return { valid: true };
};

/**
 * Generate a summary of uploaded images for logging
 */
const generateUploadSummary = (files) => {
  return {
    count: files.length,
    totalSize: files.reduce((sum, f) => sum + (f.size || 0), 0),
    types: [...new Set(files.map((f) => f.mimetype))],
  };
};

module.exports = {
  isValidImageType,
  isValidFileSize,
  validateImageCount,
  extractImageData,
  validateCloudinaryUrls,
  generateUploadSummary,
  MIN_IMAGES,
  MAX_IMAGES,
};
