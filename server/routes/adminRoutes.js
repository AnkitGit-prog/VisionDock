const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const {
  adminLogin,
  getAllStudents,
  getStudentById,
  deleteStudent,
  downloadDataset,
  updateStudentStatus,
  getDashboardStats,
} = require('../controllers/adminController');

// POST /api/admin/login — Public
router.post('/login', adminLogin);

// ─── Protected Routes (require JWT) ──────────────────────────────────────────

// GET /api/admin/stats — Dashboard statistics
router.get('/stats', authMiddleware, getDashboardStats);

// GET /api/admin/students — All students (paginated + searchable)
router.get('/students', authMiddleware, getAllStudents);

// GET /api/admin/students/:id — Single student details
router.get('/students/:id', authMiddleware, getStudentById);

// DELETE /api/admin/students/:id — Delete student + Cloudinary images
router.delete('/students/:id', authMiddleware, deleteStudent);

// GET /api/admin/download — Export dataset as JSON
router.get('/download', authMiddleware, downloadDataset);

// PATCH /api/admin/students/:id/status — Update student status
router.patch('/students/:id/status', authMiddleware, updateStudentStatus);

module.exports = router;
