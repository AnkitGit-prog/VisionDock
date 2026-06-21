const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9\-\/]+$/i, 'Roll number can only contain letters, numbers, hyphens, and slashes'],
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
      enum: {
        values: ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'Other'],
        message: '{VALUE} is not a valid branch',
      },
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 8'],
      max: [8, 'Semester must be between 1 and 8'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    imageUrls: {
      type: [
        {
          url: {
            type: String,
            required: true,
          },
          publicId: {
            type: String,
            required: true,
          },
        },
      ],
      validate: {
        validator: function (arr) {
          return arr.length >= 5;
        },
        message: 'At least 5 face images are required for registration',
      },
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'active', 'rejected'],
        message: '{VALUE} is not a valid status',
      },
      default: 'pending',
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for performance (rollNumber & email already unique via schema definition)
studentSchema.index({ status: 1 });
studentSchema.index({ branch: 1, semester: 1 });
studentSchema.index({ registrationDate: -1 });

// Pre-save hook to uppercase rollNumber
studentSchema.pre('save', function (next) {
  if (this.rollNumber) {
    this.rollNumber = this.rollNumber.toUpperCase().trim();
  }
  next();
});

// Virtual for image count
studentSchema.virtual('imageCount').get(function () {
  return this.imageUrls ? this.imageUrls.length : 0;
});

// Virtual for formatted registration date
studentSchema.virtual('registrationDateFormatted').get(function () {
  if (!this.registrationDate) return null;
  return this.registrationDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
});

module.exports = mongoose.model('Student', studentSchema);
