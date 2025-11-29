const mongoose = require('mongoose');
const Insurance = require('../models/Insurance');
const Patient = require('../models/Patient');

// 🔹 Helper: consistent patient formatting
const formatPatient = (patient) => ({
  id: patient._id,
  name: patient.name || 'Unknown',
  age: patient.age || 'N/A',
  condition: patient.diagnosis || 'N/A',
  blockchainId: patient.blockchainId || null,
  email: patient.email || 'N/A',
  medicalHistory: patient.medicalHistory || [],
  prescriptions: patient.prescriptions || [],
  insuranceInfo: patient.insuranceInfo || {},   // ✅ Insurance Info
  claimHistory: patient.claimHistory || [],     // ✅ Claim History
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

// 🔹 Fetch all insurance companies
exports.getAllInsurance = async (req, res) => {
  try {
    const insurances = await Insurance.find(
      {},
      'companyName registrationNumber contactEmail contactPhone'
    );
    res.json(insurances);
  } catch (err) {
    console.error('Error fetching insurances:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Fetch insurance by ID
exports.getInsuranceById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid insurance ID' });
    }

    const insurance = await Insurance.findById(
      id,
      'companyName registrationNumber contactEmail contactPhone'
    );

    if (!insurance) {
      return res.status(404).json({ message: 'Insurance not found' });
    }

    res.json(insurance);
  } catch (err) {
    console.error('Error fetching insurance by ID:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Create insurance
exports.createInsurance = async (req, res) => {
  try {
    const { companyName, registrationNumber, contactEmail, contactPhone } = req.body;
    if (!companyName || !registrationNumber || !contactEmail || !contactPhone) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const newInsurance = new Insurance({
      companyName,
      registrationNumber,
      contactEmail,
      contactPhone,
    });

    await newInsurance.save();
    res.status(201).json(newInsurance);
  } catch (err) {
    console.error('Error creating insurance:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Update insurance
exports.updateInsurance = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid insurance ID' });
    }

    const updatedInsurance = await Insurance.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedInsurance) {
      return res.status(404).json({ message: 'Insurance not found' });
    }

    res.json(updatedInsurance);
  } catch (err) {
    console.error('Error updating insurance:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Delete insurance
exports.deleteInsurance = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid insurance ID' });
    }

    const insurance = await Insurance.findByIdAndDelete(id);
    if (!insurance) {
      return res.status(404).json({ message: 'Insurance not found' });
    }

    res.json({ message: 'Insurance deleted successfully' });
  } catch (err) {
    console.error('Error deleting insurance:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 🔹 Fetch patients for an insurance company
exports.getInsurancePatients = async (req, res) => {
  try {
    const { id: insuranceId } = req.params;

    // Validate insuranceId
    if (!mongoose.Types.ObjectId.isValid(insuranceId)) {
      return res.status(400).json({ message: 'Invalid insurance ID' });
    }

    const insurance = await Insurance.findById(insuranceId, 'companyName');
    if (!insurance) {
      return res.status(404).json({ message: 'Insurance not found' });
    }

    // ✅ Case 1: Patients linked via insuranceId reference
    const patientsByRef = await Patient.find({ insuranceId })
      .select('-password')
      .populate('insuranceId', 'companyName registrationNumber contactEmail contactPhone');

    // ✅ Case 2: Patients that have insuranceInfo (but no insuranceId)
    const patientsByInfo = await Patient.find({
      "insuranceInfo.policyNumber": { $exists: true, $ne: null }
    }).select('-password');

    // Merge & remove duplicates
    const allPatients = [
      ...patientsByRef,
      ...patientsByInfo.filter(
        (infoPatient) => !patientsByRef.some(
          (refPatient) => String(refPatient._id) === String(infoPatient._id)
        )
      ),
    ];

    res.json({
      insuranceName: insurance.companyName,
      patients: allPatients.map(formatPatient),
    });
  } catch (err) {
    console.error('Error fetching insurance patients:', err);
    res.status(500).json({ message: 'Error fetching insurance patients', error: err.message });
  }
};
