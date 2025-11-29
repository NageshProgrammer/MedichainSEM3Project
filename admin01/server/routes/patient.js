const express = require('express');
const router = express.Router();
const PatientController = require('../controllers/PatientController');

router.get('/', PatientController.getAllPatients);
router.get('/hospital/:hospitalId', PatientController.getPatientsByHospital);
router.get('/insurance/:insuranceId', PatientController.getPatientsByInsurance);
router.get('/blockchain/:blockchainId', PatientController.getPatientByBlockchainId);
router.get('/:id', PatientController.getPatientById);

module.exports = router;