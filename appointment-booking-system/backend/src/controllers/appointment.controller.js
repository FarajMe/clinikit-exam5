const appointmentService = require('../services/appointment.service');

exports.book = async (req, res, next) => {
  try {
    const { doctorId, patientId, startTime, endTime, reason } = req.body;
    const appointment = await appointmentService.bookAppointment({
      doctorId,
      patientId,
      startTime,
      endTime,
      reason
    });
    res.status(201).json(appointment);
  } catch (error) {
    if (error.message === 'Time slot not available') {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query(
      'UPDATE appointments SET status = $1 WHERE id = $2 AND status = $3 RETURNING *',
      ['CANCELLED', id, 'BOOKED']
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};