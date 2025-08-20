const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  dateOfBirth: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number'],
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
  },
  password: {
    type: String,
    required: true,
  },
  blockchainId: {
    type: String,
    default: null,
    index: true,
  },
  bloodType: {
    type: String,
  },
  emergencyContact: {
    type: String,
  },
  address: {
    type: String,
  },
  medicalHistory: [{
    date: String,
    type: String,
    provider: String,
    doctor: String,
    status: String,
  }],
  insuranceInfo: {
    provider: String,
    policyNumber: String,
    groupNumber: String,
    effectiveDate: String,
    expirationDate: String,
    status: String,
  },
  otp: {
    type: String,
    default: null,
  },
  otpExpires: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

patientSchema.index({ blockchainId: 1 });

module.exports = mongoose.model('Patient', patientSchema);