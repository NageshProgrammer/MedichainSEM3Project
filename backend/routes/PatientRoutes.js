const express = require('express');
const router = express.Router();
const cors = require('cors');
const patientController = require('../controllers/PatientController');

// ✅ CORS setup
router.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:8080',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// -------- Patient Routes --------
router.post('/signup', patientController.signup);
router.post('/login', patientController.login);
router.post('/verify-otp-and-login', patientController.verifyAndLogin);

router.get('/profile', patientController.verifyTokenMiddleware, patientController.getProfile);
router.put('/profile', patientController.verifyTokenMiddleware, patientController.updateProfile);
router.get('/download-medical-records', patientController.verifyTokenMiddleware, patientController.downloadMedicalRecords);

module.exports = router;
