const Hospital = require("../models/Hospitalmodel");
const Patient = require("../models/Patientmodel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { sendOTP, verifyOTP } = require("./otpController");
const mongoose = require("mongoose");

// ================= Middleware =================
exports.verifyTokenMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token)
      return res.status(401).json({ message: "No token provided", success: false });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Token verification error:`, err);
    return res.status(401).json({ message: "Invalid or expired token", success: false });
  }
};

// ================= Signup =================
exports.signup = async (req, res) => {
  try {
    const {
      hospitalName,
      registrationNumber,
      contactEmail,
      contactPhone,
      department,
      address,
      password,
    } = req.body;

    console.log(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Received signup body:`, req.body);

    if (!hospitalName || !registrationNumber || !contactEmail || !contactPhone || !department || !address || !password) {
      return res.status(400).json({ message: "All fields are required", success: false });
    }

    const existingHospital = await Hospital.findOne({
      $or: [{ contactEmail: contactEmail.toLowerCase() }, { contactPhone }],
    });
    if (existingHospital) {
      return res.status(400).json({ message: "Email or phone number already exists", success: false });
    }

    const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt(10));
    const newHospital = new Hospital({
      hospitalName: hospitalName.trim(),
      registrationNumber: registrationNumber.trim(),
      contactEmail: contactEmail.toLowerCase().trim(),
      contactPhone: contactPhone.trim(),
      department: department.trim(),
      address: address.trim(),
      password: hashedPassword,
      isVerified: false,
    });

    await newHospital.save();
    await sendOTP(contactPhone);

    res.status(201).json({
      message: "Hospital created. An OTP has been sent for verification.",
      success: true,
      phone: contactPhone,
    });
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Hospital signup error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};

// ================= Login =================
exports.login = async (req, res) => {
  try {
    const { contactEmail, password } = req.body;
    if (!contactEmail || !password) {
      return res.status(400).json({ message: "Email and password required", success: false });
    }

    const hospital = await Hospital.findOne({ contactEmail: contactEmail.toLowerCase().trim() });
    if (!hospital) {
      return res.status(400).json({ message: "Invalid credentials (hospital not found)", success: false });
    }

    const isMatch = await bcrypt.compare(password, hospital.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials (wrong password)", success: false });
    }

    const token = jwt.sign(
      { id: hospital._id, email: hospital.contactEmail, role: "hospital" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful.",
      success: true,
      token,
      hospital: {
        id: hospital._id,
        name: hospital.hospitalName,
        email: hospital.contactEmail,
      },
    });
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Hospital login error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};

// ================= Verify OTP and Login =================
exports.verifyOtpAndLogin = async (req, res) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) {
      return res.status(400).json({ message: "Phone and OTP are required", success: false });
    }

    const hospital = await Hospital.findOne({ contactPhone: phone });
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found", success: false });
    }

    const verificationResult = await verifyOTP(phone, code);
    if (verificationResult.status === "approved") {
      if (!hospital.isVerified) {
        hospital.isVerified = true;
        await hospital.save();
      }

      const token = jwt.sign(
        { id: hospital._id, email: hospital.contactEmail, role: "hospital" },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
      );

      res.status(200).json({
        message: "OTP verified successfully. Login complete.",
        success: true,
        token,
        hospital: {
          id: hospital._id,
          name: hospital.hospitalName,
          email: hospital.contactEmail,
        },
      });
    } else {
      return res.status(400).json({ message: "Invalid OTP. Please try again.", success: false });
    }
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] OTP verification error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};

// ================= Get Profile =================
exports.getProfile = async (req, res) => {
  try {
    const hospital = await Hospital.findById(req.user.id).select("-password");
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found", success: false });
    }
    res.status(200).json({
      message: "Hospital profile fetched successfully",
      success: true,
      hospital,
    });
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Hospital profile error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};

// ================= Search Patients =================
exports.searchPatients = async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res.status(403).json({ message: "Access denied. Only hospitals can perform this action.", success: false });
    }

    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ message: "Search query is required", success: false });
    }

    const searchRegex = new RegExp(query, "i");
    const patients = await Patient.find({
      $or: [
        { name: { $regex: searchRegex } },
        { blockchainId: { $regex: searchRegex } },
      ],
    }).select("name age blockchainId medicalHistory phone status");

    res.status(200).json({ message: "Patients found successfully", success: true, patients });
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Search patients error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};

// ================= Send Patient OTP =================
exports.sendPatientOtp = async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res.status(403).json({ message: "Access denied. Only hospitals can perform this action.", success: false });
    }

    const { patientPhone } = req.body;
    if (!patientPhone) {
      return res.status(400).json({ message: "Patient phone number is required", success: false });
    }

    const formattedPhone = `+91${patientPhone.replace(/^\+91/, '')}`;
    await sendOTP(formattedPhone);

    res.status(200).json({ message: "OTP sent to patient successfully.", success: true });
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Send patient OTP error:`, err);
    res.status(500).json({ message: "Failed to send OTP to patient. Check Twilio config.", success: false });
  }
};

// ================= Get Patient Data =================
exports.getPatientData = async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res.status(403).json({ message: "Access denied. Only hospitals can view this data.", success: false });
    }

    const { blockchainId, otp } = req.body;
    if (!blockchainId || !otp) {
      return res.status(400).json({ message: "Blockchain ID and OTP are required", success: false });
    }

    const patient = await Patient.findOne({ blockchainId }).select("-password");
    if (!patient) {
      return res.status(404).json({ message: "Patient not found", success: false });
    }

    const formattedPhone = `+91${patient.phone.replace(/^\+91/, '')}`;
    const verificationResult = await verifyOTP(formattedPhone, otp);

    if (verificationResult.status === "approved") {
      res.status(200).json({ message: "Patient data fetched successfully", success: true, patient });
    } else {
      return res.status(400).json({ message: "Invalid OTP for patient access.", success: false });
    }
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Get Patient Data error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};

// ================= Update Patient By Hospital =================
exports.updatePatientByHospital = async (req, res) => {
  try {
    if (req.user.role !== "hospital") {
      return res.status(403).json({ message: "Access denied. Only hospitals can update patient data.", success: false });
    }

    const patientId = req.params.id;
    const {
      diagnosis,
      medicalHistory,
      prescriptions,
      labReports,
      immunizations,
      treatmentPlan,
      doctorId,
      hospitalId,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(patientId)) {
      return res.status(400).json({ message: "Invalid patient ID", success: false });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found", success: false });
    }

    if (diagnosis !== undefined && typeof diagnosis !== "string") {
      return res.status(400).json({ message: "Diagnosis must be a string", success: false });
    }
    if (treatmentPlan !== undefined && typeof treatmentPlan !== "string") {
      return res.status(400).json({ message: "Treatment plan must be a string", success: false });
    }

    const validateArray = (array, fieldName, requiredFields) => {
      if (array && !Array.isArray(array)) return { valid: false, message: `${fieldName} must be an array` };
      if (array) {
        for (const item of array) {
          for (const field of requiredFields) {
            if (!item[field]) return { valid: false, message: `Missing ${field} in ${fieldName}` };
            if (field === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(item[field])) {
              return { valid: false, message: `Invalid date format in ${fieldName}` };
            }
          }
        }
      }
      return { valid: true };
    };

    const validations = [
      validateArray(medicalHistory, "medicalHistory", ["date", "type", "provider", "doctor", "status"]),
      validateArray(prescriptions, "prescriptions", ["medicine", "dosage", "doctor", "date"]),
      validateArray(labReports, "labReports", ["name", "link", "hash"]),
      validateArray(immunizations, "immunizations", ["vaccine", "date"]),
    ];

    for (const validation of validations) {
      if (!validation.valid) return res.status(400).json({ message: validation.message, success: false });
    }

    if (diagnosis !== undefined) patient.diagnosis = diagnosis;
    if (treatmentPlan !== undefined) patient.treatmentPlan = treatmentPlan;
    if (Array.isArray(medicalHistory)) patient.medicalHistory = medicalHistory;
    if (Array.isArray(prescriptions)) patient.prescriptions = prescriptions;
    if (Array.isArray(labReports)) patient.labReports = labReports;
    if (Array.isArray(immunizations)) patient.immunizations = immunizations;

    patient.lastUpdatedBy = {
      doctorId: doctorId ? new mongoose.Types.ObjectId(doctorId) : null,
      hospitalId: hospitalId ? new mongoose.Types.ObjectId(hospitalId) : req.user.id,
    };

    const savedPatient = await patient.save();
    res.status(200).json({ message: "Patient data updated successfully", success: true, patient: savedPatient.toJSON() });
  } catch (err) {
    console.error(`[${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}] Update patient by hospital error:`, err);
    res.status(500).json({ message: "Server error", success: false });
  }
};
