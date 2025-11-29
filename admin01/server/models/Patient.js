const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // if you are storing login credentials

  diagnosis: { type: String },

  blockchainId: { type: String, unique: true }, // e.g. blockchain address

  medicalHistory: [
    {
      date: { type: Date, default: Date.now },
      description: { type: String },
      doctor: { type: String }
    }
  ],

  prescriptions: [
    {
      medication: { type: String },
      dosage: { type: String },
      date: { type: Date, default: Date.now },
      prescribedBy: { type: String }
    }
  ],

  // 🔹 Insurance Reference
  insuranceId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Insurance',
    required: false
  },

  // 🔹 Claim History
  claimHistory: [
    {
      date: { type: Date, required: true },
      type: { type: String, required: true }, // health, life, etc.
      provider: { type: String, required: true },
      doctor: { type: String },
      status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
      amount: { type: Number, required: true }
    }
  ],

  // 🔹 Insurance Info
  insuranceInfo: {
    policyNumber: { type: String },
    coverageDetails: { type: String },
    effectiveDate: { type: Date },
    expiryDate: { type: Date },
    claimStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' }
  },

  // 🔹 Hospital (keep as is)
  lastUpdatedBy: {
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    timestamp: { type: Date, default: Date.now }
  }

}, { timestamps: true });

module.exports = mongoose.model('Patient', patientSchema);
