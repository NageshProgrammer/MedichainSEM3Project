const express = require('express');
const router = express.Router();
const insuranceController = require('../controllers/insuranceController');

router.post('/signup', insuranceController.signup);
router.post('/login', insuranceController.login);
router.get('/profile', insuranceController.authMiddleware, insuranceController.getProfile);
router.get('/search', insuranceController.authMiddleware, insuranceController.searchPatients);
router.post('/send-otp', insuranceController.authMiddleware, insuranceController.sendOTP);
router.post('/verify-otp', insuranceController.authMiddleware, insuranceController.verifyOTP);
router.put('/update-patient/:id', insuranceController.authMiddleware, insuranceController.updatePatientByInsurance);
router.get('/recent-claims', insuranceController.authMiddleware, insuranceController.recentClaims);
router.get('/claims-stats', insuranceController.authMiddleware, insuranceController.claimsStats);
router.post('/refresh-token', insuranceController.refreshToken);

module.exports = router;