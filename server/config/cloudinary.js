const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// Configure Cloudinary with credentials from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// Verify configuration on startup
const verifyCloudinaryConfig = async () => {
  try {
    const config = cloudinary.config();
    if (!config.cloud_name || config.cloud_name === 'your_cloud_name') {
      throw new Error('CLOUDINARY_CLOUD_NAME not configured');
    }
    // Test connection with a simple API call
    await cloudinary.api.ping();
    console.log(`✅ Cloudinary connected: ${config.cloud_name}`);
  } catch (error) {
    console.warn('⚠️  Cloudinary warning:', error.message);
    console.warn('💡 Image upload will fail until Cloudinary credentials are set');
  }
};

/**
 * Create Cloudinary storage for a specific roll number
 * Stores images in: face-registration/{rollNumber}/
 */
const createCloudinaryStorage = (rollNumber) => {
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `face-registration/${rollNumber || 'temp'}`,
      allowed_formats: ['jpg', 'jpeg', 'png'],
      transformation: [
        { width: 800, height: 800, crop: 'limit', quality: 'auto:good' },
      ],
      resource_type: 'image',
    },
  });
};

// Default storage (folder set dynamically in middleware)
const defaultStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const rollNumber = req.body.rollNumber
      ? req.body.rollNumber.toUpperCase().replace(/\s/g, '_')
      : 'unknown';
    return {
      folder: `face-registration/${rollNumber}`,
      allowed_formats: ['jpg', 'jpeg', 'png'],
      transformation: [
        { width: 800, height: 800, crop: 'limit', quality: 'auto:good' },
      ],
      resource_type: 'image',
    };
  },
});

module.exports = { cloudinary, defaultStorage, createCloudinaryStorage, verifyCloudinaryConfig };
