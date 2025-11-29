const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema(
  {
    hospitalName: {
      type: String,
      required: true,
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    contactEmail: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
      index: true,
    },
    contactPhone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: {
        validator: function (v) {
          const normalized = v.replace(/^\+91/, '');
          return /^\d{10}$/.test(normalized);
        },
        message:
          'Please enter a valid 10-digit phone number (e.g., +919876543210 or 9876543210)',
      },
      set: function (v) {
        return v.startsWith('+91') ? v : `+91${v.replace(/^\+91/, '')}`;
      },
      index: true,
    },
    department: {
      type: String,
      required: true,
      enum: [
        'All Departments',
        'Cardiology',
        'Orthopedics',
        'Neurology',
        'Pediatrics',
        'Emergency',
      ],
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    additionalInfo: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for faster unique checks
hospitalSchema.index({ contactEmail: 1, contactPhone: 1 }, { unique: true });

module.exports = mongoose.model('Hospital', hospitalSchema);
