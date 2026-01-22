const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctor.controller');

router.get('/doctors', doctorController.getDoctors);

module.exports = router;