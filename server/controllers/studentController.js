const { validationResult, body } = require('express-validator');
const Student = require('../models/Student');
const { cloudinary } = require('../config/cloudinary');
const {
  validateImageCount,
  extractImageData,
  validateCloudinaryUrls,
  generateUploadSummary,
} = require('../utils/faceValidation');

// ─── Validation Rules ─────────────────────────────────────────────────────────
const registerValidationRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),

  body('rollNumber')
    .trim()
    .notEmpty().withMessage('Roll number is required')
    .matches(/^[A-Z0-9\-\/]+$/i).withMessage('Roll number contains invalid characters')
    .isLength({ min: 2, max: 30 }).withMessage('Roll number must be 2-30 characters'),

  body('branch')
    .notEmpty().withMessage('Branch is required')
    .isIn(['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'Other']).withMessage('Invalid branch selected'),

  body('semester')
    .notEmpty().withMessage('Semester is required')
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
];

// ─── Register Student ─────────────────────────────────────────────────────────
const registerStudent = async (req, res, next) => {
  try {
    // 1. Validate request body
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      // If files were uploaded, clean them up from Cloudinary
      if (req.files && req.files.length > 0) {
        await cleanupCloudinaryFiles(req.files);
      }
      return res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors.array().map((e) => ({
          field: e.path,
          message: e.msg,
        })),
      });
    }

    const { name, rollNumber, branch, semester, email } = req.body;
    const normalizedRoll = rollNumber.toUpperCase().trim();

    // 2. Check for duplicate roll number or email
    const existingStudent = await Student.findOne({
      $or: [
        { rollNumber: normalizedRoll },
        { email: email.toLowerCase().trim() },
      ],
    });

    if (existingStudent) {
      // Clean up uploaded files if student already exists
      if (req.files && req.files.length > 0) {
        await cleanupCloudinaryFiles(req.files);
      }

      const duplicateField =
        existingStudent.rollNumber === normalizedRoll ? 'rollNumber' : 'email';
      return res.status(409).json({
        success: false,
        message: `A student with this ${duplicateField === 'rollNumber' ? 'roll number' : 'email'} is already registered.`,
        field: duplicateField,
      });
    }

    // 3. Validate uploaded images
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No images uploaded. Please provide at least 5 face photos.',
      });
    }

    const imageCountValidation = validateImageCount(req.files.length);
    if (!imageCountValidation.valid) {
      await cleanupCloudinaryFiles(req.files);
      return res.status(400).json({
        success: false,
        message: imageCountValidation.message,
      });
    }

    // 4. Validate Cloudinary URLs
    const urlValidation = validateCloudinaryUrls(req.files);
    if (!urlValidation.valid) {
      await cleanupCloudinaryFiles(req.files);
      return res.status(500).json({
        success: false,
        message: urlValidation.message,
      });
    }

    // 5. Extract image data from uploaded files
    const imageUrls = extractImageData(req.files);

    // 6. Get client IP address
    const ipAddress =
      req.headers['x-forwarded-for']?.split(',')[0].trim() ||
      req.socket.remoteAddress ||
      req.ip;

    // 7. Create and save student
    const student = new Student({
      name: name.trim(),
      rollNumber: normalizedRoll,
      branch,
      semester: parseInt(semester),
      email: email.toLowerCase().trim(),
      imageUrls,
      ipAddress,
      status: 'pending',
    });

    await student.save();

    // Log upload summary
    const uploadSummary = generateUploadSummary(req.files);
    console.log(`✅ Student registered: ${normalizedRoll} | Images: ${uploadSummary.count}`);

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Your face data has been submitted for review.',
      data: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        branch: student.branch,
        semester: student.semester,
        email: student.email,
        imageCount: student.imageCount,
        status: student.status,
        registrationDate: student.registrationDate,
      },
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      await cleanupCloudinaryFiles(req.files);
    }
    next(error);
  }
};

// ─── Get Registration Status ──────────────────────────────────────────────────
const getRegistrationStatus = async (req, res, next) => {
  try {
    const { rollNumber, email } = req.query;

    if (!rollNumber && !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide rollNumber or email to check status.',
      });
    }

    const query = {};
    if (rollNumber) query.rollNumber = rollNumber.toUpperCase().trim();
    if (email) query.email = email.toLowerCase().trim();

    const student = await Student.findOne(query).select(
      'name rollNumber branch semester email status registrationDate imageCount'
    );

    if (!student) {
      return res.status(200).json({
        success: true,
        registered: false,
        message: 'No registration found for this roll number / email.',
      });
    }

    return res.status(200).json({
      success: true,
      registered: true,
      message: 'Student is already registered.',
      data: {
        name: student.name,
        rollNumber: student.rollNumber,
        status: student.status,
        registrationDate: student.registrationDate,
        imageCount: student.imageCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Helper: Cleanup Cloudinary Files ────────────────────────────────────────
const cleanupCloudinaryFiles = async (files) => {
  try {
    const deletePromises = files.map((file) => {
      const publicId = file.filename || file.public_id;
      if (publicId) {
        return cloudinary.uploader.destroy(publicId);
      }
      return Promise.resolve();
    });
    await Promise.all(deletePromises);
    console.log(`🧹 Cleaned up ${files.length} files from Cloudinary`);
  } catch (cleanupError) {
    console.error('⚠️ Failed to cleanup Cloudinary files:', cleanupError.message);
  }
};

module.exports = {
  registerStudent,
  getRegistrationStatus,
  registerValidationRules,
};
