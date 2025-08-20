const Patient = require("../models/Patientmodel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const twilio = require("twilio");

const Hospital = require("../models/Hospitalmodel");

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID || "AC73e4fbb43a46f1168c6435ce9596d087",
  process.env.TWILIO_AUTH_TOKEN || "c10955ceb717b1aab16fd9237f8d5f12"
);

exports.signup = async (req, res) => {
  try {
    const { name, dateOfBirth, age, phone, email, password, bloodType, emergencyContact, address, medicalHistory, insuranceInfo } = req.body;

    if (!name || !dateOfBirth || !age || !phone || !email || !password) {
      return res.status(400).json({ message: "All required fields are required", success: false });
    }

    let patient = await Patient.findOne({ email });
    if (patient) {
      return res.status(400).json({ message: "Patient with this email already exists", success: false });
    }

    patient = await Patient.findOne({ phone });
    if (patient) {
      return res.status(400).json({ message: "Patient with this phone number already exists", success: false });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const blockchainId = `0x${uuidv4().replace(/-/g, "")}`;
    patient = new Patient({
      name,
      dateOfBirth,
      age,
      phone,
      email,
      password: hashedPassword,
      blockchainId,
      bloodType,
      emergencyContact,
      address,
      medicalHistory: medicalHistory || [],
      insuranceInfo: insuranceInfo || {},
    });

    await patient.save();

    res.status(201).json({ message: "Signup successful", success: true });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error: " + (err.message || "Unknown error"), success: false });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required", success: false });
    }

    const patient = await Patient.findOne({ email });
    if (!patient) {
      return res.status(400).json({ message: "Invalid email or password", success: false });
    }

    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password", success: false });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server configuration error: JWT_SECRET is not set", success: false });
    }

    const token = jwt.sign(
      { id: patient._id, email: patient.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      success: true,
      token,
      blockchainId: patient.blockchainId,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        dateOfBirth: patient.dateOfBirth,
        age: patient.age,
        phone: patient.phone,
        bloodType: patient.bloodType,
        emergencyContact: patient.emergencyContact,
        address: patient.address,
        medicalHistory: patient.medicalHistory,
        insuranceInfo: patient.insuranceInfo,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error: " + (err.message || "Unknown error"), success: false });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided", success: false });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const patient = await Patient.findById(decoded.id).select("-password -otp -otpExpires");

    if (!patient) {
      return res.status(404).json({ message: "Patient not found", success: false });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      success: true,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        dateOfBirth: patient.dateOfBirth,
        age: patient.age,
        phone: patient.phone,
        bloodType: patient.bloodType,
        emergencyContact: patient.emergencyContact,
        address: patient.address,
        blockchainId: patient.blockchainId,
        medicalHistory: patient.medicalHistory,
        insuranceInfo: patient.insuranceInfo,
      },
    });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({ message: "Server error: " + (err.message || "Unknown error"), success: false });
  }
};

exports.sendOtp = async (req, res) => {
  try {
    const { blockchainId, phone } = req.body;
    console.log(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Received sendOtp request - blockchainId: ${blockchainId}, phone: ${phone}`);
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided", success: false });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const hospital = await Hospital.findById(decoded.id);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found", success: false });
    }

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required", success: false });
    }

    // Normalize phone number (remove +91 or any country code, keep 10 digits)
    const normalizedPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ message: "Please enter a valid 10-digit phone number", success: false });
    }

    // Find patient with normalized phone and exact blockchainId
    const patient = await Patient.findOne({ blockchainId, phone: normalizedPhone });
    if (!patient) {
      return res.status(404).json({ 
        message: "Patient not found or phone number does not match the registered number", 
        success: false 
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    patient.otp = otp;
    patient.otpExpires = otpExpires;
    await patient.save();

    await client.messages.create({
      body: `Your OTP for MediChain record access is ${otp}. It is valid for 10 minutes.`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${normalizedPhone}`,
    });

    res.status(200).json({ message: "OTP sent successfully", success: true });
  } catch (err) {
    console.error(`[${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}] Send OTP error:`, err);
    res.status(500).json({ message: "Server error: " + (err.message || "Unknown error"), success: false });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { blockchainId, otp } = req.body;
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided", success: false });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const hospital = await Hospital.findById(decoded.id);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found", success: false });
    }

    if (!otp || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Please enter a valid 6-digit OTP", success: false });
    }

    const patient = await Patient.findOne({ blockchainId });
    if (!patient) {
      return res.status(404).json({ message: "Patient not found", success: false });
    }

    if (!patient.otp || patient.otp !== otp || new Date() > patient.otpExpires) {
      return res.status(400).json({ message: "Invalid or expired OTP", success: false });
    }

    // Clear OTP after successful verification
    patient.otp = null;
    patient.otpExpires = null;
    await patient.save();

    res.status(200).json({
      message: "OTP verified successfully",
      success: true,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        dateOfBirth: patient.dateOfBirth,
        age: patient.age,
        phone: patient.phone,
        bloodType: patient.bloodType,
        emergencyContact: patient.emergencyContact,
        address: patient.address,
        blockchainId: patient.blockchainId,
        medicalHistory: patient.medicalHistory,
        insuranceInfo: patient.insuranceInfo,
      },
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    res.status(500).json({ message: "Server error: " + (err.message || "Unknown error"), success: false });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided", success: false });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const patient = await Patient.findById(decoded.id);

    if (!patient) {
      return res.status(404).json({ message: "Patient not found", success: false });
    }

    const { name, dateOfBirth, age, phone, email, bloodType, emergencyContact, address, medicalHistory, insuranceInfo } = req.body;

    if (name) patient.name = name;
    if (dateOfBirth) patient.dateOfBirth = dateOfBirth;
    if (age) patient.age = age;
    if (phone && /^\d{10}$/.test(phone)) {
      const existingPatient = await Patient.findOne({ phone, _id: { $ne: patient._id } });
      if (existingPatient) {
        return res.status(400).json({ message: "Phone number already in use", success: false });
      }
      patient.phone = phone;
    }
    if (email) {
      const existingPatient = await Patient.findOne({ email, _id: { $ne: patient._id } });
      if (existingPatient) {
        return res.status(400).json({ message: "Email already in use", success: false });
      }
      patient.email = email;
    }
    if (bloodType) patient.bloodType = bloodType;
    if (emergencyContact) patient.emergencyContact = emergencyContact;
    if (address) patient.address = address;
    if (medicalHistory) patient.medicalHistory = medicalHistory;
    if (insuranceInfo) patient.insuranceInfo = insuranceInfo;

    await patient.save();

    res.status(200).json({
      message: "Profile updated successfully",
      success: true,
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email,
        dateOfBirth: patient.dateOfBirth,
        age: patient.age,
        phone: patient.phone,
        bloodType: patient.bloodType,
        emergencyContact: patient.emergencyContact,
        address: patient.address,
        blockchainId: patient.blockchainId,
        medicalHistory: patient.medicalHistory,
        insuranceInfo: patient.insuranceInfo,
      },
    });
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Server error: " + (err.message || "Unknown error"), success: false });
  }
};