const mongoose = require('mongoose');
const Hospital = require('../models/Hospital');
const Patient = require('../models/Patient');

// Fetch all hospitals
exports.getAllHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find({}, 'hospitalName registrationNumber contactEmail contactPhone');
    console.log('Hospitals fetched:', hospitals);
    res.json(hospitals);
  } catch (err) {
    console.error('Error fetching hospitals:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Fetch patients for a specific hospital
exports.getHospitalPatients = async (req, res) => {
  try {
    const hospitalId = req.params.id;

    // Validate hospitalId
    if (!mongoose.Types.ObjectId.isValid(hospitalId)) {
      return res.status(400).json({ message: 'Invalid hospital ID' });
    }

    const hospital = await Hospital.findById(hospitalId, 'hospitalName');
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }

    const patients = await Patient.find({ 'lastUpdatedBy.hospitalId': hospitalId }).select('-password');

    const formattedPatients = patients.map(patient => ({
      id: patient._id,
      name: patient.name || 'Unknown',
      age: patient.age || 'N/A',
      condition: patient.diagnosis || 'N/A',
      dateAdmitted: patient.medicalHistory?.[0]?.date || 'N/A',
      blockchainId: patient.blockchainId || null,
      email: patient.email || 'N/A',
      medicalHistory: patient.medicalHistory || [],
      prescriptions: patient.prescriptions || [],
      lastUpdated: patient.lastUpdatedBy?.timestamp || patient.updatedAt || null
    }));

    console.log(`Patients fetched for hospital: ${hospital.hospitalName}`, formattedPatients);
    res.json({ hospitalName: hospital.hospitalName, patients: formattedPatients });
  } catch (err) {
    console.error('Error fetching hospital patients:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete a hospital
exports.deleteHospital = async (req, res) => {
  try {
    const hospitalId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(hospitalId)) {
      return res.status(400).json({ message: 'Invalid hospital ID' });
    }

    const hospital = await Hospital.findByIdAndDelete(hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: 'Hospital not found' });
    }
    res.json({ message: 'Hospital deleted successfully' });
  } catch (err) {
    console.error('Error deleting hospital:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
