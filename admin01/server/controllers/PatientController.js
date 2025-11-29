const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const Hospital = require('../models/Hospital');
const Insurance = require('../models/Insurance');

// 🔹 Helper function to format patient consistently
const formatPatient = (patient) => ({
  id: patient._id,
  name: patient.name || 'Unknown',
  age: patient.age || 'N/A',
  condition: patient.diagnosis || 'N/A',
  blockchainId: patient.blockchainId || null,
  email: patient.email || 'N/A',
  medicalHistory: patient.medicalHistory || [],
  prescriptions: patient.prescriptions || [],
  insuranceInfo: patient.insuranceInfo || {},   // ✅ Added
  claimHistory: patient.claimHistory || [],     // ✅ Added
  lastUpdated: patient.lastUpdatedBy?.timestamp || patient.updatedAt || null,
  hospitalId: patient.lastUpdatedBy?.hospitalId || null,
  insurance: patient.insuranceId
    ? {
        id: patient.insuranceId._id,
        companyName: patient.insuranceId.companyName,
        registrationNumber: patient.insuranceId.registrationNumber,
        contactEmail: patient.insuranceId.contactEmail,
        contactPhone: patient.insuranceId.contactPhone,
      }
    : null,
});

// 🔹 Fetch all patients
exports.getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .select('-password')
      .populate('insuranceId', 'companyName registrationNumber contactEmail contactPhone');

    res.json(patients.map(formatPatient));
  } catch (err) {
    console.error('Error fetching patients:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Fetch a single patient by ID
exports.getPatientById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid patient ID' });
    }

    const patient = await Patient.findById(id)
      .select('-password')
      .populate('insuranceId', 'companyName registrationNumber contactEmail contactPhone');

    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    res.json(formatPatient(patient));
  } catch (err) {
    console.error('Error fetching patient by ID:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Fetch patients by hospital
exports.getPatientsByHospital = async (req, res) => {
  try {
    const { hospitalId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(hospitalId)) {
      return res.status(400).json({ message: 'Invalid hospital ID' });
    }

    const hospital = await Hospital.findById(hospitalId, 'hospitalName');
    if (!hospital) return res.status(404).json({ message: 'Hospital not found' });

    const patients = await Patient.find({ 'lastUpdatedBy.hospitalId': hospitalId })
      .select('-password')
      .populate('insuranceId', 'companyName registrationNumber contactEmail contactPhone');

    res.json({
      hospitalName: hospital.hospitalName,
      patients: patients.map(formatPatient),
    });
  } catch (err) {
    console.error('Error fetching patients by hospital:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Fetch patients by insurance
exports.getPatientsByInsurance = async (req, res) => {
  try {
    const { insuranceId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(insuranceId)) {
      return res.status(400).json({ message: 'Invalid insurance ID' });
    }

    const insurance = await Insurance.findById(insuranceId, 'companyName');
    if (!insurance) return res.status(404).json({ message: 'Insurance not found' });

    const patients = await Patient.find({ insuranceId })
      .select('-password')
      .populate('insuranceId', 'companyName registrationNumber contactEmail contactPhone');

    res.json({
      insuranceName: insurance.companyName,
      patients: patients.map(formatPatient),
    });
  } catch (err) {
    console.error('Error fetching patients by insurance:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Fetch patient by blockchain ID
exports.getPatientByBlockchainId = async (req, res) => {
  try {
    const { blockchainId } = req.params;
    if (!blockchainId) return res.status(400).json({ message: 'Blockchain ID is required' });

    const patient = await Patient.findOne({ blockchainId })
      .select('-password')
      .populate('insuranceId', 'companyName registrationNumber contactEmail contactPhone');

    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    res.json({ patient: formatPatient(patient) });
  } catch (err) {
    console.error('Error fetching patient by blockchain ID:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
