const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/Hospitalcontroller');
const PatientController = require('../controllers/PatientController');

router.post('/hospital-signup', hospitalController.signup);
router.post('/hospital-login', hospitalController.login);
router.get('/hospital/profile', hospitalController.getProfile);
router.get('/patient/search', hospitalController.searchPatients);
router.post('/patient/send-otp', PatientController.sendOtp); // Expects { blockchainId, phone }
router.post('/patient/verify-otp', PatientController.verifyOtp);
router.post('/patient/signup', PatientController.signup);
router.post('/patient/login', PatientController.login);
router.get('/patient/profile', PatientController.getProfile);
// router.get('/patient/download-medical-records', PatientController.downloadMedicalRecordsPdf); // Commented out

module.exports = router;