const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  hospitalName: { type: String, required: true },
  registrationNumber: { type: String, required: true },
  contactEmail: { type: String, required: true },
  contactPhone: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Hospital', hospitalSchema);