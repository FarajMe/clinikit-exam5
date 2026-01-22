const appointmentService = require("../services/appointment.service");
const db = require('../config/db');

exports.book = async (req, res, next) => {
  try {
    const { doctorId, patientId, startTime, endTime, reason } = req.body;
    const appointment = await appointmentService.bookAppointment({
      doctorId,
      patientId,
      startTime,
      endTime,
      reason,
    });
    res.status(201).json(appointment);
  } catch (error) {
    if (error.message === "Time slot not available") {
      return res.status(400).json({ error: error.message });
    }
    next(error);
  }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.query(
      "UPDATE appointments SET status = $1 WHERE id = $2 AND status = $3 RETURNING *",
      ["CANCELLED", id, "BOOKED"],
    );
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.getAppointments = async (req, res, next) => {
  try {
    const { doctorId, date } = req.query;
    
    if (!doctorId || !date) {
      return res.status(400).json({ error: 'doctorId and date are required' });
    }

    const startOfDay = new Date(date + 'T00:00:00Z');
    const endOfDay = new Date(date + 'T23:59:59Z');

    const query = `
      SELECT * FROM appointments 
      WHERE doctor_id = $1 
        AND start_time >= $2
        AND start_time <= $3
      ORDER BY start_time;
    `;

    const result = await db.query(query, [doctorId, startOfDay, endOfDay]);
    res.json(result.rows);
  } catch (error) {
    console.error('Appointments fetch error:', error.message);
    next(error);
  }
};
