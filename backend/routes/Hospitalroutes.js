const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/Hospitalcontroller');

router.post('/hospital-signup', hospitalController.signup);
router.post('/hospital-login', hospitalController.login);

module.exports = router;