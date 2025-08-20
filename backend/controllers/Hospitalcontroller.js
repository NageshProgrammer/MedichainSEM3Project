const Hospital = require("../models/Hospitalmodel");
const Patient = require("../models/Patientmodel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.signup = async (req, res) => {
  try {
    const { hospitalName, registrationNumber, contactEmail, password } = req.body;

    // Validate input
    if (!hospitalName || !registrationNumber || !contactEmail || !password) {
      return res.status(400).json({ message: "All fields are required", success: false });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      return res.status(400).json({ message: "Invalid email format", success: false });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long", success: false });
    }

    // Check for existing hospital
    let hospital = await Hospital.findOne({ contactEmail });
    if (hospital) {
      return res.status(400).json({ message: "Hospital with this email already exists", success: false });
    }

    hospital = await Hospital.findOne({ registrationNumber });
    if (hospital) {
      return res.status(400).json({ message: "Hospital with this registration number already exists", success: false });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new hospital
    hospital = new Hospital({
      hospitalName: hospitalName.trim(),
      registrationNumber: registrationNumber.trim(),
      contactEmail: contactEmail.toLowerCase(),
      password: hashedPassword,
    });

    await hospital.save();

    res.status(201).json({ message: "Signup successful", success: true });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({
      message: `Server error: ${process.env.NODE_ENV === "development" ? err.message : "Unknown error"}`,
      success: false,
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { contactEmail, password } = req.body;

    // Validate input
    if (!contactEmail || !password) {
      return res.status(400).json({ message: "Email and password are required", success: false });
    }

    // Find hospital
    const hospital = await Hospital.findOne({ contactEmail: contactEmail.toLowerCase() });
    if (!hospital) {
      return res.status(400).json({ message: "Invalid email or password", success: false });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, hospital.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password", success: false });
    }

    // Validate JWT secret
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server configuration error: JWT_SECRET is not set", success: false });
    }

    // Generate token
    const token = jwt.sign(
      { id: hospital._id, contactEmail: hospital.contactEmail },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      success: true,
      token,
      hospital: {
        id: hospital._id,
        hospitalName: hospital.hospitalName,
        contactEmail: hospital.contactEmail,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      message: `Server error: ${process.env.NODE_ENV === "development" ? err.message : "Unknown error"}`,
      success: false,
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided", success: false });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token", success: false });
    }

    // Find hospital
    const hospital = await Hospital.findById(decoded.id).select("-password");
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found", success: false });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      success: true,
      hospital: {
        id: hospital._id,
        hospitalName: hospital.hospitalName,
        contactEmail: hospital.contactEmail,
        registrationNumber: hospital.registrationNumber,
      },
    });
  } catch (err) {
    console.error("Profile fetch error:", err);
    res.status(500).json({
      message: `Server error: ${process.env.NODE_ENV === "development" ? err.message : "Unknown error"}`,
      success: false,
    });
  }
};

exports.searchPatients = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "No token provided", success: false });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token", success: false });
    }

    // Find hospital
    const hospital = await Hospital.findById(decoded.id);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found", success: false });
    }

    const query = req.query.query?.trim();
    if (!query) {
      return res.status(400).json({ message: "Search query is required", success: false });
    }

    // Search patients
    const patients = await Patient.find({
      $or: [
        { blockchainId: { $regex: query, $options: "i" } },
        { name: { $regex: query, $options: "i" } },
      ],
    }).select("name age blockchainId medicalHistory status");

    res.status(200).json({
      message: "Patients fetched successfully",
      success: true,
      patients,
    });
  } catch (err) {
    console.error("Search patients error:", err);
    res.status(500).json({
      message: `Server error: ${process.env.NODE_ENV === "development" ? err.message : "Unknown error"}`,
      success: false,
    });
  }
};