const express = require("express");
const jwt = require("jsonwebtoken");
const Admin = require("../models/AdminModel");
const Hospital = require("../models/Hospital");
const Insurance = require("../models/Insurance");
const Patient = require("../models/Patient");
const Contact = require("../models/Contact");

// 🔹 Get Admin Profile
exports.getProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.json(admin);
  } catch (err) {
    console.error("Error fetching profile:", err);
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
};

// 🔹 CRUD Hospital
exports.getAllHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find();
    res.json(hospitals);
  } catch (err) {
    console.error("Error fetching hospitals:", err);
    res.status(500).json({ message: "Error fetching hospitals" });
  }
};
exports.deleteHospital = async (req, res) => {
  try {
    await Hospital.findByIdAndDelete(req.params.id);
    res.json({ message: "Hospital deleted" });
  } catch (err) {
    console.error("Error deleting hospital:", err);
    res.status(500).json({ message: "Error deleting hospital" });
  }
};

// 🔹 CRUD Insurance
exports.getAllInsurances = async (req, res) => {
  try {
    const insurances = await Insurance.find();
    res.json(insurances);
  } catch (err) {
    console.error("Error fetching insurances:", err);
    res.status(500).json({ message: "Error fetching insurances" });
  }
};
exports.deleteInsurance = async (req, res) => {
  try {
    await Insurance.findByIdAndDelete(req.params.id);
    res.json({ message: "Insurance deleted" });
  } catch (err) {
    console.error("Error deleting insurance:", err);
    res.status(500).json({ message: "Error deleting insurance" });
  }
};

// 🔹 CRUD Patients
exports.getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find().populate("insuranceId", "companyName");
    res.json(patients);
  } catch (err) {
    console.error("Error fetching patients:", err);
    res.status(500).json({ message: "Error fetching patients" });
  }
};

// 🔹 ContactUs Messages
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    console.error("Error fetching contacts:", err);
    res.status(500).json({ message: "Failed to fetch contacts" });
  }
};