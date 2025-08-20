const Insurance = require('../models/InsuranceModel');
const Patient = require('../models/PatientModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Authentication middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided', success: false });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error('Token verification error:', err);
    res.status(401).json({ message: 'Invalid or expired token', success: false });
  }
};

exports.signup = async (req, res) => {
  try {
    const { companyName, licenseNumber, contactEmail, password } = req.body;

    if (!companyName || !licenseNumber || !contactEmail || !password) {
      return res.status(400).json({ message: 'All fields are required', success: false });
    }

    let insurance = await Insurance.findOne({ contactEmail });
    if (insurance) {
      return res.status(400).json({ message: 'Insurance company with this email already exists', success: false });
    }

    insurance = await Insurance.findOne({ licenseNumber });
    if (insurance) {
      return res.status(400).json({ message: 'Insurance company with this license number already exists', success: false });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    insurance = new Insurance({
      companyName,
      licenseNumber,
      contactEmail,
      password: hashedPassword,
    });

    await insurance.save();

    res.status(201).json({ message: 'Signup successful', success: true });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.login = async (req, res) => {
  try {
    const { contactEmail, password } = req.body;

    if (!contactEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required', success: false });
    }

    const insurance = await Insurance.findOne({ contactEmail });
    if (!insurance) {
      return res.status(400).json({ message: 'Invalid email or password', success: false });
    }

    const isMatch = await bcrypt.compare(password, insurance.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password', success: false });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: 'Server configuration error: JWT_SECRET is not set', success: false });
    }

    const token = jwt.sign(
      { id: insurance._id, contactEmail: insurance.contactEmail },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({
      message: 'Login successful',
      success: true,
      token,
      insurance: {
        id: insurance._id,
        companyName: insurance.companyName,
        contactEmail: insurance.contactEmail,
        licenseNumber: insurance.licenseNumber,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const insurance = await Insurance.findById(req.user.id).select('-password');
    if (!insurance) {
      return res.status(404).json({ message: 'Insurance profile not found', success: false });
    }
    res.status(200).json({ 
      success: true, 
      insurance: {
        companyName: insurance.companyName,
        contactEmail: insurance.contactEmail,
        licenseNumber: insurance.licenseNumber,
      }
    });
  } catch (err) {
    console.error('Profile fetch error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.searchPatients = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ message: 'Search query is required', success: false });
    }

    const patients = await Patient.find({
      $or: [
        { blockchainId: { $regex: query, $options: 'i' } },
        { name: { $regex: query, $options: 'i' } },
        { 'insuranceInfo.policyNumber': { $regex: query, $options: 'i' } },
      ],
    }).select('name blockchainId insuranceInfo medicalHistory claimAmount lastClaim');

    const formattedPatients = patients.map(patient => ({
      name: patient.name,
      blockchainId: patient.blockchainId,
      policyNumber: patient.insuranceInfo?.policyNumber || 'N/A',
      claimStatus: patient.insuranceInfo?.status || 'pending',
      claimAmount: patient.claimAmount || 'N/A',
      lastClaim: patient.lastClaim || 'N/A',
    }));

    res.status(200).json({ success: true, patients: formattedPatients });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.sendOTP = async (req, res) => {
  try {
    const { blockchainId, phone } = req.body;
    if (!blockchainId || !phone) {
      return res.status(400).json({ message: 'Blockchain ID and phone number are required', success: false });
    }

    const normalizedPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: 'Please enter a valid 10-digit phone number', success: false });
    }

    const patient = await Patient.findOne({ blockchainId, phone: normalizedPhone });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found or phone number does not match', success: false });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    patient.otp = otp;
    patient.otpExpires = otpExpires;
    await patient.save();

    // In production, integrate with Twilio or similar service
    console.log(`OTP for ${blockchainId}: ${otp}`);

    res.status(200).json({ message: 'OTP sent successfully', success: true });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.verifyOTP = async (req, res) => {
  try {
    const { blockchainId, otp } = req.body;
    if (!blockchainId || !otp) {
      return res.status(400).json({ message: 'Blockchain ID and OTP are required', success: false });
    }

    const patient = await Patient.findOne({ blockchainId });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found', success: false });
    }

    if (!patient.otp || patient.otpExpires < Date.now() || patient.otp !== otp) {
      return res.status(400).json({ message: 'Invalid or expired OTP', success: false });
    }

    patient.otp = null;
    patient.otpExpires = null;
    await patient.save();

    res.status(200).json({
      success: true,
      patient: {
        blockchainId: patient.blockchainId,
        name: patient.name,
        policyNumber: patient.insuranceInfo?.policyNumber || 'N/A',
        provider: patient.insuranceInfo?.provider || 'N/A',
        groupNumber: patient.insuranceInfo?.groupNumber || 'N/A',
        effectiveDate: patient.insuranceInfo?.effectiveDate || 'N/A',
        expirationDate: patient.insuranceInfo?.expirationDate || 'N/A',
        status: patient.insuranceInfo?.status || 'pending',
        claimHistory: patient.medicalHistory.map(history => ({
          date: history.date || 'N/A',
          type: history.type || 'N/A',
          provider: history.provider || 'N/A',
          doctor: history.doctor || 'N/A',
          status: history.status || 'N/A',
        })) || [],
      },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.recentClaims = async (req, res) => {
  try {
    const patients = await Patient.find({
      'insuranceInfo.status': { $in: ['approved', 'pending', 'rejected'] },
    })
      .select('name blockchainId insuranceInfo medicalHistory')
      .limit(5)
      .sort({ 'medicalHistory.date': -1 });

    const claims = patients
      .filter(patient => patient.medicalHistory && patient.medicalHistory.length > 0)
      .map(patient => ({
        patientName: patient.name,
        policyNumber: patient.insuranceInfo?.policyNumber || 'N/A',
        amount: patient.medicalHistory[0]?.amount || 'N/A',
        date: patient.medicalHistory[0]?.date || 'N/A',
        status: patient.medicalHistory[0]?.status || 'N/A',
      }));

    res.status(200).json({ success: true, claims });
  } catch (err) {
    console.error('Recent claims error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.claimsStats = async (req, res) => {
  try {
    const patients = await Patient.find({
      'insuranceInfo.status': { $in: ['approved', 'pending', 'rejected'] },
    }).select('insuranceInfo medicalHistory');

    const stats = patients.reduce(
      (acc, patient) => {
        const status = patient.insuranceInfo?.status || 'pending';
        if (status === 'approved') acc.claimsApproved += 1;
        else if (status === 'pending') acc.pendingReview += 1;
        acc.totalProcessed += 1;
        return acc;
      },
      { totalProcessed: 0, pendingReview: 0, claimsApproved: 0 }
    );

    res.status(200).json({ success: true, stats });
  } catch (err) {
    console.error('Claims stats error:', err);
    res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Token is required', success: false });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, { ignoreExpiration: true });
    const insurance = await Insurance.findById(decoded.id);
    if (!insurance) {
      return res.status(404).json({ message: 'Insurance company not found', success: false });
    }

    const newToken = jwt.sign(
      { id: insurance._id, contactEmail: insurance.contactEmail },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(200).json({ success: true, token: newToken });
  } catch (err) {
    console.error('Token refresh error:', err);
    res.status(401).json({ message: 'Invalid token', success: false });
  }
};

// Export middleware for use in routes
exports.authMiddleware = authMiddleware;