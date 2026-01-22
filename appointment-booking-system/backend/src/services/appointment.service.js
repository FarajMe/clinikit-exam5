const db = require('../config/db');
const appointmentModel = require('../models/appointment.model');

async function bookAppointment({ doctorId, patientId, startTime, endTime, reason }) {
  if (!doctorId || !patientId || !startTime || !endTime) {
    throw new Error('Missing required fields');
  }
  if (new Date(startTime) >= new Date(endTime)) {
    throw new Error('Start time must be before end time');
  }

  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(
      'SELECT id FROM appointments WHERE doctor_id = $1 FOR UPDATE',
      [doctorId]
    );

    const overlaps = await appointmentModel.findOverlapping(client, doctorId, startTime, endTime);
    if (overlaps.length > 0) {
      throw new Error('Time slot not available');
    }

    const appointment = await appointmentModel.create(client, {
      doctorId,
      patientId,
      startTime,
      endTime,
      reason
    });

    await client.query('COMMIT');
    return appointment;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  bookAppointment
};