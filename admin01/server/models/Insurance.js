const mongoose = require('mongoose');

const insuranceSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    contactPhone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
      match: [/^[\d+\-() ]{7,20}$/, 'Please provide a valid phone number'],
    },
  },
  { timestamps: true }
);

// Index for faster lookups
insuranceSchema.index({ companyName: 1 });
insuranceSchema.index({ registrationNumber: 1 }, { unique: true });

module.exports = mongoose.model('Insurance', insuranceSchema);
