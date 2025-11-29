const express = require('express');
const router = express.Router();
const InsuranceController = require('../controllers/InsuranceController');

router.get('/', InsuranceController.getAllInsurance);
router.get('/:id', InsuranceController.getInsuranceById);
router.post('/', InsuranceController.createInsurance);
router.put('/:id', InsuranceController.updateInsurance);
router.delete('/:id', InsuranceController.deleteInsurance);
router.get('/:id/patients', InsuranceController.getInsurancePatients);

module.exports = router;