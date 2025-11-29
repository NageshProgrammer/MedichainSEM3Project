const express = require('express');
const router = express.Router();
const cors = require('cors');
const hospitalController = require('../controllers/Hospitalcontroller');

// ✅ CORS setup
router.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:8080',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// -------- Hospital Routes --------
router.post('/signup', hospitalController.signup);
router.post('/login', hospitalController.login);
router.post('/verify-otp-and-login', hospitalController.verifyOtpAndLogin);

router.get('/profile', hospitalController.verifyTokenMiddleware, hospitalController.getProfile);
router.get('/search-patients', hospitalController.verifyTokenMiddleware, hospitalController.searchPatients);
router.post('/patient-data', hospitalController.verifyTokenMiddleware, hospitalController.getPatientData);
router.put('/update-patient/:id', hospitalController.verifyTokenMiddleware, hospitalController.updatePatientByHospital);
router.post('/send-patient-otp', hospitalController.verifyTokenMiddleware, hospitalController.sendPatientOtp);

module.exports = router;
