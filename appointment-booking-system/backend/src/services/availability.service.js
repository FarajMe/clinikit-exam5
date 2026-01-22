const db = require('../config/db');

function generateAllSlots(slotMinutes = 30) {
  const slots = [];
  const startHour = 9;
  const endHour = 17;
  const totalMinutes = (endHour - startHour) * 60;
  const numSlots = totalMinutes / slotMinutes;

  for (let i = 0; i < numSlots; i++) {
    const startTotalMin = startHour * 60 + i * slotMinutes;
    const endTotalMin = startTotalMin + slotMinutes;

    const startHourStr = Math.floor(startTotalMin / 60).toString().padStart(2, '0');
    const startMinStr = (startTotalMin % 60).toString().padStart(2, '0');
    const endHourStr = Math.floor(endTotalMin / 60).toString().padStart(2, '0');
    const endMinStr = (endTotalMin % 60).toString().padStart(2, '0');

    slots.push({
      start: `${startHourStr}:${startMinStr}`,
      end: `${endHourStr}:${endMinStr}`
    });
  }
  return slots;
}

async function getAvailability({ doctorId, date, slotMinutes = 30 }) {
  if (!doctorId || !date) {
    throw new Error('doctorId and date are required');
  }

  const query = `
    SELECT 
      TO_CHAR(start_time AT TIME ZONE 'UTC', 'HH24:MI') AS start_time,
      TO_CHAR(end_time AT TIME ZONE 'UTC', 'HH24:MI') AS end_time
    FROM appointments
    WHERE doctor_id = $1
      AND DATE(start_time AT TIME ZONE 'UTC') = $2
      AND status = 'BOOKED'
    ORDER BY start_time;
  `;

  const result = await db.query(query, [doctorId, date]);
  const bookedSlots = result.rows.map(row => ({
    start: row.start_time,
    end: row.end_time
  }));

  const allSlots = generateAllSlots(slotMinutes);

  const availableSlots = allSlots.filter(slot => {
    return !bookedSlots.some(booked => {
      return !(slot.end <= booked.start || slot.start >= booked.end);
    });
  });

  return availableSlots;
}

module.exports = {
  getAvailability
};