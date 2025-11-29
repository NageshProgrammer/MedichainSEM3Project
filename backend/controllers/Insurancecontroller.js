const Insurance = require('../models/Insurancemodel');
const Patient = require('../models/Patientmodel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendOTP, verifyOTP } = require('./otpController');
const mongoose = require('mongoose');

// Authentication middleware for Insurance
exports.authMiddleware = (req, res, next) => {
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
            return res.status(400).json({ message: `All fields are required${req.body}`, success: false });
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
            { id: insurance._id, contactEmail: insurance.contactEmail, role: 'insurance' },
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
                _id: insurance._id,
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

        let patients;
        // Check if the query is a valid MongoDB ObjectId
        if (mongoose.Types.ObjectId.isValid(query)) {
            patients = await Patient.find({ _id: query }).select('name blockchainId insuranceInfo claimHistory _id phone');
        } else {
            patients = await Patient.find({
                $or: [
                    { blockchainId: { $regex: query, $options: 'i' } },
                    { name: { $regex: query, $options: 'i' } },
                    { 'insuranceInfo.policyNumber': { $regex: query, $options: 'i' } },
                ],
            }).select('name blockchainId insuranceInfo claimHistory _id phone');
        }

        const formattedPatients = patients.map(patient => ({
            _id: patient._id,
            name: patient.name,
            blockchainId: patient.blockchainId,
            phone: patient.phone, // Include phone number for OTP flow
            policyNumber: patient.insuranceInfo?.policyNumber || 'N/A',
            claimStatus: patient.insuranceInfo?.status || 'N/A',
            lastClaim: patient.claimHistory?.[patient.claimHistory.length - 1]?.date || 'N/A',
            claimAmount: patient.claimHistory?.[patient.claimHistory.length - 1]?.amount || 'N/A',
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
        
        const formattedPhone = `+91${normalizedPhone}`;
        const otpResult = await sendOTP(formattedPhone);

        if (otpResult.status === 'pending') {
            res.status(200).json({ message: 'OTP sent successfully', success: true });
        } else {
            res.status(500).json({ message: 'Failed to send OTP. Please check Twilio config.', success: false, twilioStatus: otpResult.status });
        }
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

        const patient = await Patient.findOne({ blockchainId }).select('-password');
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }
        
        const formattedPhone = `+91${patient.phone}`;
        const verificationResult = await verifyOTP(formattedPhone, otp);

        if (verificationResult.status === 'approved') {
            res.status(200).json({
                success: true,
                patient: patient.toObject()
            });
        } else {
            return res.status(400).json({ message: 'Invalid or expired OTP', success: false });
        }
    } catch (err) {
        console.error('Verify OTP error:', err);
        res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
    }
};

exports.updatePatientByInsurance = async (req, res) => {
    try {
        if (req.user.role !== 'insurance') {
            return res.status(403).json({ message: 'Access denied. Only insurance providers can update this data.', success: false });
        }

        const patientId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({ message: 'Invalid patient ID', success: false });
        }

        const patient = await Patient.findById(patientId);
        if (!patient) {
            return res.status(404).json({ message: 'Patient not found', success: false });
        }

        const { insuranceInfo, claimHistory } = req.body;

        if (insuranceInfo !== undefined) {
            if (typeof insuranceInfo !== 'object' || insuranceInfo === null) {
                return res.status(400).json({ message: 'insuranceInfo must be an object', success: false });
            }
            patient.insuranceInfo = { ...patient.insuranceInfo, ...insuranceInfo };
        }
        
        if (claimHistory !== undefined) {
            if (!Array.isArray(claimHistory)) {
                return res.status(400).json({ message: 'claimHistory must be an array', success: false });
            }
            patient.claimHistory = claimHistory; 
        }

        patient.lastUpdatedBy = {
            insuranceId: new mongoose.Types.ObjectId(req.user.id),
            timestamp: new Date()
        };

        const updatedPatient = await patient.save();

        if (req.io) {
            req.io.to(patient._id.toString()).emit('patient-record-updated', { patient: updatedPatient.toObject() });
        }

        res.status(200).json({
            message: 'Patient insurance data updated successfully',
            success: true,
            patient: updatedPatient.toObject(),
        });

    } catch (err) {
        console.error('Update patient by insurance error:', err);
        res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
    }
};

exports.recentClaims = async (req, res) => {
    try {
        const claims = await Patient.find({
            'lastUpdatedBy.insuranceId': req.user.id,
        })
        .select('name blockchainId insuranceInfo claimHistory')
        .limit(5)
        .sort({ 'lastUpdatedBy.timestamp': -1 });

        const formattedClaims = claims.map(patient => {
            const lastClaim = patient.claimHistory?.[patient.claimHistory.length - 1];
            return {
                patientName: patient.name,
                policyNumber: patient.insuranceInfo?.policyNumber || 'N/A',
                date: lastClaim?.date || 'N/A',
                status: lastClaim?.status || 'N/A',
                amount: lastClaim?.amount || 'N/A',
            };
        });

        res.status(200).json({ success: true, claims: formattedClaims });
    } catch (err) {
        console.error('Recent claims error:', err);
        res.status(500).json({ message: 'Server error: ' + (err.message || 'Unknown error'), success: false });
    }
};

exports.claimsStats = async (req, res) => {
    try {
        const stats = await Patient.aggregate([
            { $match: { 'lastUpdatedBy.insuranceId': new mongoose.Types.ObjectId(req.user.id) } },
            {
                $group: {
                    _id: '$insuranceInfo.status',
                    count: { $sum: 1 }
                }
            }
        ]);
        
        const claimsApproved = stats.find(s => s._id === 'Approved')?.count || 0;
        const pendingReview = stats.find(s => s._id === 'Pending')?.count || 0;
        const totalProcessed = stats.reduce((sum, s) => sum + s.count, 0);

        res.status(200).json({ success: true, stats: { totalProcessed, pendingReview, claimsApproved } });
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
            { id: insurance._id, contactEmail: insurance.contactEmail, role: 'insurance' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ success: true, token: newToken });
    } catch (err) {
        console.error('Token refresh error:', err);
        res.status(401).json({ message: 'Invalid token', success: false });
    }
};
