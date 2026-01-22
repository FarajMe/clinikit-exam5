const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointment.controller');

router.post('/appointments', appointmentController.book);
router.post('/appointments/:id/cancel', appointmentController.cancelAppointment);
router.get('/appointments', appointmentController.getAppointments);

module.exports = router;