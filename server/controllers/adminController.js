const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Student = require('../models/Student');
const { cloudinary } = require('../config/cloudinary');

// ─── Admin Login ──────────────────────────────────────────────────────────────
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    // Find admin and include password for comparison
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Admin account has been deactivated.',
      });
    }

    // Compare password
    const isPasswordValid = await admin.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(`✅ Admin logged in: ${admin.email}`);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      admin: admin.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get All Students (paginated + searchable) ────────────────────────────────
const getAllStudents = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const { search, branch, semester, status } = req.query;

    // Build query
    const query = {};

    if (search) {
      query.$or = [
        { rollNumber: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (branch) query.branch = branch;
    if (semester) query.semester = parseInt(semester);
    if (status) query.status = status;

    const [students, total] = await Promise.all([
      Student.find(query)
        .select('name rollNumber branch semester email status registrationDate imageUrls')
        .sort({ registrationDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments(query),
    ]);

    // Add imageCount to each student
    const studentsWithCount = students.map((s) => ({
      ...s,
      imageCount: s.imageUrls?.length || 0,
      imageUrls: undefined, // Don't send full URLs in list view
      thumbnailUrl: s.imageUrls?.[0]?.url || null,
    }));

    return res.status(200).json({
      success: true,
      data: studentsWithCount,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalStudents: total,
        limit,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Student By ID ────────────────────────────────────────────────────────
const getStudentById = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Student ───────────────────────────────────────────────────────────
const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    // Delete all images from Cloudinary
    if (student.imageUrls && student.imageUrls.length > 0) {
      const deletePromises = student.imageUrls.map(({ publicId }) => {
        if (publicId) {
          return cloudinary.uploader.destroy(publicId).catch((err) => {
            console.error(`⚠️ Failed to delete image ${publicId}:`, err.message);
          });
        }
        return Promise.resolve();
      });

      await Promise.all(deletePromises);
      console.log(`🗑️ Deleted ${student.imageUrls.length} images from Cloudinary for: ${student.rollNumber}`);
    }

    // Delete from MongoDB
    await Student.findByIdAndDelete(req.params.id);

    console.log(`🗑️ Student deleted: ${student.rollNumber}`);

    return res.status(200).json({
      success: true,
      message: `Student ${student.name} (${student.rollNumber}) deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Download Dataset ─────────────────────────────────────────────────────────
const downloadDataset = async (req, res, next) => {
  try {
    const { status, branch, semester } = req.query;
    const query = {};

    if (status) query.status = status;
    if (branch) query.branch = branch;
    if (semester) query.semester = parseInt(semester);

    const students = await Student.find(query)
      .select('-__v -ipAddress')
      .sort({ rollNumber: 1 })
      .lean();

    const dataset = students.map((s) => ({
      id: s._id,
      name: s.name,
      rollNumber: s.rollNumber,
      branch: s.branch,
      semester: s.semester,
      email: s.email,
      status: s.status,
      registrationDate: s.registrationDate,
      imageCount: s.imageUrls?.length || 0,
      imageUrls: s.imageUrls?.map((img) => img.url) || [],
      imagePublicIds: s.imageUrls?.map((img) => img.publicId) || [],
    }));

    const exportData = {
      exportDate: new Date().toISOString(),
      totalStudents: dataset.length,
      filters: { status, branch, semester },
      students: dataset,
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="face-dataset-${new Date().toISOString().split('T')[0]}.json"`
    );

    return res.status(200).json(exportData);
  } catch (error) {
    next(error);
  }
};

// ─── Update Student Status ────────────────────────────────────────────────────
const updateStudentStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const validStatuses = ['pending', 'active', 'rejected'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        status,
        ...(notes && { notes: notes.trim() }),
      },
      { new: true, runValidators: true }
    ).select('-ipAddress -__v');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    console.log(`📝 Student status updated: ${student.rollNumber} → ${status}`);

    return res.status(200).json({
      success: true,
      message: `Student status updated to "${status}"`,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Dashboard Stats ──────────────────────────────────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const [total, pending, active, rejected, branchStats] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'pending' }),
      Student.countDocuments({ status: 'active' }),
      Student.countDocuments({ status: 'rejected' }),
      Student.aggregate([
        { $group: { _id: '$branch', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    // Recent registrations (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentCount = await Student.countDocuments({
      registrationDate: { $gte: sevenDaysAgo },
    });

    return res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        active,
        rejected,
        recentRegistrations: recentCount,
        branchDistribution: branchStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  adminLogin,
  getAllStudents,
  getStudentById,
  deleteStudent,
  downloadDataset,
  updateStudentStatus,
  getDashboardStats,
};
