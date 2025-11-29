const express = require("express");
const router = express.Router();
const adminCtrl = require("../controllers/AdminController");
const authMiddleware = require("../authMiddleware");

// 🔹 Auth (login handled in auth.js)
// router.post("/login", adminCtrl.login); // Removed to avoid conflict
router.get("/me", authMiddleware, adminCtrl.getProfile);

// 🔹 Hospitals
router.get("/hospitals", authMiddleware, adminCtrl.getAllHospitals);
router.delete("/hospitals/:id", authMiddleware, adminCtrl.deleteHospital);

// 🔹 Insurances
router.get("/insurances", authMiddleware, adminCtrl.getAllInsurances);
router.delete("/insurances/:id", authMiddleware, adminCtrl.deleteInsurance);

// 🔹 Patients
router.get("/patients", authMiddleware, adminCtrl.getAllPatients);

// 🔹 Contact Us
router.get("/contacts", authMiddleware, adminCtrl.getAllContacts);

module.exports = router;