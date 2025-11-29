const Patient = require('../models/Patientmodel');
const Hospital = require('../models/Hospitalmodel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { sendOTP, verifyOTP } = require('./otpController');
const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');

exports.verifyTokenMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: 'No token provided', success: false });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid or expired token', success: false });
    }
};

exports.signup = async (req, res) => {
  try {
    const { name, dateOfBirth, age, phone, email, password } = req.body;

    // ✅ Step 1: Validate inputs
    if (!name || !dateOfBirth || !age || !phone || !email || !password) {
      return res.status(400).json({ message: 'All fields are required', success: false });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email format', success: false });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters', success: false });
    }

    if (!/^\+?\d{10,14}$/.test(phone)) {
      return res.status(400).json({ message: 'Phone number must be valid (e.g., +919876543210)', success: false });
    }

    // ✅ Step 2: Check if user already exists
    const existingUser = await Patient.findOne({
      $or: [{ email: email.toLowerCase() }, { phone }],
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'Email or phone number already exists',
        success: false,
      });
    }

    // ✅ Step 3: Hash password & generate blockchain ID
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const blockchainId = `0x${uuidv4().replace(/-/g, '')}`;

    // ✅ Step 4: Create new patient
    const newPatient = new Patient({
      name,
      dateOfBirth,
      age: parseInt(age),
      phone,
      email: email.toLowerCase(),
      password: hashedPassword,
      blockchainId,
      isVerified: true,
    });

    await newPatient.save();

    // ✅ Step 5: Respond success
    res.status(201).json({
      message: 'Signup successful. You can now log in with your email and password.',
      success: true,
    });

  } catch (err) {
    console.error('Signup error details:', err);

    // ✅ Step 6: Handle duplicate key errors cleanly
    if (err.code === 11000) {
      const duplicateField = Object.keys(err.keyPattern)[0];
      return res.status(400).json({
        message: `${duplicateField.charAt(0).toUpperCase() + duplicateField.slice(1)} already exists`,
        success: false,
      });
    }

    // ✅ Step 7: Generic error fallback
    res.status(500).json({
      message: 'Server error: ' + (err.message || 'Unknown error'),
      success: false,
    });
  }
};


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password required', success: false });
        }

        const patient = await Patient.findOne({ email: email.toLowerCase() });
        if (!patient) {
            return res.status(400).json({ message: 'Invalid credentials', success: false });
        }

        const isMatch = await bcrypt.compare(password, patient.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials', success: false });
        }

        const token = jwt.sign(
            { id: patient._id, email: patient.email, role: 'patient' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: 'Login successful.',
            success: true,
            token,
            blockchainId: patient.blockchainId,
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error', success: false });
    }
};

exports.verifyAndLogin = async (req, res) => {
    try {
        const { phone, code } = req.body;
        if (!phone || !code) {
            return res.status(400).json({ message: 'Phone number and OTP are required', success: false });
        }

        const patient = await Patient.findOne({ phone });
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        const verificationResult = await verifyOTP(phone, code);

        if (verificationResult.status === 'approved') {
            if (!patient.isVerified) {
                patient.isVerified = true;
                await patient.save();
            }

            const token = jwt.sign(
                { id: patient._id, email: patient.email, role: 'patient' },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            res.status(200).json({
                message: 'OTP verified successfully. Login complete.',
                success: true,
                token,
                patient: {
                    id: patient._id,
                    name: patient.name,
                    email: patient.email,
                    blockchainId: patient.blockchainId,
                },
            });
        } else {
            res.status(400).json({ message: 'Invalid OTP. Please try again.', success: false });
        }
    } catch (err) {
        console.error('OTP verification error:', err);
        res.status(500).json({ message: 'Server error', success: false });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user.id).select('-password');
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        res.status(200).json({
            message: 'Profile fetched successfully',
            success: true,
            patient,
        });
    } catch (err) {
        console.error('Profile fetch error:', err);
        res.status(500).json({ message: 'Server error', success: false });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user.id);
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        const { name, dateOfBirth, age, phone, email, bloodType, emergencyContact, address } = req.body;

        const updates = { name, dateOfBirth, age, phone, email, bloodType, emergencyContact, address };

        for (const key in updates) {
            if (updates[key] !== undefined) {
                if (key === 'age') {
                    patient[key] = parseInt(updates[key]);
                } else if (key === 'email') {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates[key])) {
                        return res.status(400).json({ message: 'Invalid email format', success: false });
                    }
                    const existingPatient = await Patient.findOne({ email: updates[key], _id: { $ne: patient._id } });
                    if (existingPatient) {
                        return res.status(400).json({ message: 'Email already in use', success: false });
                    }
                    patient.email = updates[key].toLowerCase();
                } else if (key === 'phone') {
                    if (!/^\+?\d{10,14}$/.test(updates[key])) {
                        return res.status(400).json({ message: 'Phone number must be valid', success: false });
                    }
                    const existingPatient = await Patient.findOne({ phone: updates[key], _id: { $ne: patient._id } });
                    if (existingPatient) {
                        return res.status(400).json({ message: 'Phone number already in use', success: false });
                    }
                    patient.phone = updates[key];
                } else {
                    patient[key] = updates[key];
                }
            }
        }

        await patient.save();
        res.status(200).json({ message: 'Profile updated successfully', success: true, patient });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ message: 'Server error', success: false });
    }
};

exports.getPatientData = async (req, res) => {
    try {
        if (req.user.role !== 'hospital') {
            return res.status(403).json({ message: 'Access denied. Only hospitals can view this data.', success: false });
        }

        const { blockchainId, otp } = req.body;
        if (!blockchainId || !otp) {
            return res.status(400).json({ message: 'Blockchain ID and OTP are required', success: false });
        }

        const patient = await Patient.findOne({ blockchainId }).select('-password');
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        const verificationResult = await verifyOTP(patient.phone, otp);

        if (verificationResult.status === 'approved') {
            res.status(200).json({
                message: 'Patient data fetched successfully',
                success: true,
                patient,
            });
        } else {
            res.status(400).json({ message: 'Invalid OTP for patient access.', success: false });
        }
    } catch (err) {
        console.error('Get Patient Data error:', err);
        res.status(500).json({ message: 'Server error', success: false });
    }
};

exports.updateByHospital = async (req, res) => {
    try {
        if (req.user.role !== 'hospital') {
            return res.status(403).json({ message: 'Access denied. Only hospitals can update patient data.', success: false });
        }

        const patientId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID', success: false });
        }

        const patient = await Patient.findById(patientId);
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        const { diagnosis, medicalHistory, prescriptions, labReports, immunizations, treatmentPlan, insuranceInfo } = req.body;

        if (diagnosis !== undefined) patient.diagnosis = diagnosis;
        if (treatmentPlan !== undefined) patient.treatmentPlan = treatmentPlan;
        if (insuranceInfo !== undefined) {
            patient.insuranceInfo = { ...patient.insuranceInfo, ...insuranceInfo };
        }
        if (medicalHistory) patient.medicalHistory = [...patient.medicalHistory, ...medicalHistory];
        if (prescriptions) patient.prescriptions = [...patient.prescriptions, ...prescriptions];
        if (labReports) patient.labReports = [...patient.labReports, ...labReports];
        if (immunizations) patient.immunizations = [...patient.immunizations, ...immunizations];

        patient.lastUpdatedBy = {
            hospitalId: req.user.id,
            doctorId: req.body.doctorId,
            timestamp: new Date()
        };

        await patient.save();

        if (req.io) {
            req.io.to(patient._id.toString()).emit('patient-record-updated', { patient: patient.toObject() });
        }

        res.status(200).json({ message: 'Patient data updated successfully', success: true, patient });
    } catch (err) {
        console.error('Update patient by hospital error:', err);
        res.status(500).json({ message: 'Server error', success: false });
    }
};

exports.downloadMedicalRecords = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user.id).select('-password');
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        const doc = new PDFDocument();
        const filename = `Medical_Records_${patient.name.replace(/ /g, '_')}.pdf`;

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

        doc.pipe(res);

        doc.fontSize(20).text('Medical Records', { align: 'center' }).moveDown();
        doc.fontSize(14).text(`Patient Name: ${patient.name}`).moveDown(0.5);
        doc.text(`Blockchain ID: ${patient.blockchainId}`).moveDown();
        doc.text(`Date of Birth: ${patient.dateOfBirth}`).moveDown();
        doc.text(`Blood Type: ${patient.bloodType || 'N/A'}`).moveDown();
        doc.text(`Email: ${patient.email}`).moveDown();
        doc.text(`Phone: ${patient.phone}`).moveDown();

        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown();

        doc.fontSize(16).text('Medical History', { underline: true }).moveDown();
        if (patient.medicalHistory && patient.medicalHistory.length > 0) {
            patient.medicalHistory.forEach(record => {
                doc.fontSize(12).text(`- ${record.type} on ${record.date} by Dr. ${record.doctor} at ${record.provider}`).moveDown(0.5);
                doc.text(`  Status: ${record.status}`).moveDown();
            });
        } else {
            doc.text('No medical history found.');
        }

        doc.end();

    } catch (err) {
        console.error('Download error:', err);
        res.status(500).json({ message: 'Failed to generate medical records PDF', success: false });
    }
};