const db = require('../config/db');

async function findOverlapping(client, doctorId, startTime, endTime) {
  const query = `
    SELECT id
    FROM appointments
    WHERE doctor_id = $1
      AND status = 'BOOKED'
      AND start_time < $3
      AND end_time > $2
  `;
  const result = await client.query(query, [doctorId, startTime, endTime]);
  return result.rows;
}

async function create(client, { doctorId, patientId, startTime, endTime, reason }) {
  const query = `
    INSERT INTO appointments (doctor_id, patient_id, start_time, end_time, status, reason)
    VALUES ($1, $2, $3, $4, 'BOOKED', $5)
    RETURNING *;
  `;
  const result = await client.query(query, [doctorId, patientId, startTime, endTime, reason]);
  return result.rows[0];
}

module.exports = {
  findOverlapping,
  create
};