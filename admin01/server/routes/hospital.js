const express = require('express');
const router = express.Router();
const HospitalController = require('../controllers/HospitalController');
// const { verifyTokenMiddleware } = require('../controllers/PatientController');

// GET all hospitals
router.get('/', HospitalController.getAllHospitals);

// DELETE a hospital
router.delete('/:id', HospitalController.deleteHospital);

// GET patients for a hospital
router.get('/:id/patients', HospitalController.getHospitalPatients);

module.exports = router;