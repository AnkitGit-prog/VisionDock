const express = require('express');
const router = express.Router();

const { uploadFaces } = require('../middleware/uploadMiddleware');
const {
  registerStudent,
  getRegistrationStatus,
  registerValidationRules,
} = require('../controllers/studentController');

// POST /api/students/register
// Public — Upload face images and register student
router.post('/register', uploadFaces, registerValidationRules, registerStudent);

// GET /api/students/status
// Public — Check if a student is already registered
router.get('/status', getRegistrationStatus);

module.exports = router;
