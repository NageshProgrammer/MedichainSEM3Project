const express = require('express');
const router = express.Router();
const insuranceController = require('../controllers/InsuranceController');

router.post('/insurance-signup', insuranceController.signup);
router.post('/insurance-login', insuranceController.login);
router.get('/insurance/profile', insuranceController.authMiddleware, insuranceController.getProfile);
router.get('/insurance/search', insuranceController.authMiddleware, insuranceController.searchPatients);
router.post('/insurance/send-otp', insuranceController.authMiddleware, insuranceController.sendOTP);
router.post('/insurance/verify-otp', insuranceController.authMiddleware, insuranceController.verifyOTP);
router.get('/insurance/recent-claims', insuranceController.authMiddleware, insuranceController.recentClaims);
router.get('/insurance/claims-stats', insuranceController.authMiddleware, insuranceController.claimsStats);
router.post('/insurance/refresh-token', insuranceController.refreshToken);

module.exports = router;