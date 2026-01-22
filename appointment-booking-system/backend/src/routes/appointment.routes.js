const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');

router.post('/appointments', appointmentController.book);
router.post('/appointments/:id/cancel', appointmentController.cancelAppointment);

module.exports = router;