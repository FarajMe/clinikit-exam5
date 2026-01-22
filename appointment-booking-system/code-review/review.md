# Code Review: Flawed Appointment Booking Endpoint

## Reviewed Code

```javascript
app.post('/api/appointments', async (req, res) => {
  const { doctorId, patientId, startTime, endTime } = req.body;
  
  const overlap = await pool.query(
    `SELECT * FROM appointments 
     WHERE doctor_id = $1 
     AND status = 'BOOKED'
     AND start_time < $3 
     AND end_time > $2`,
    [doctorId, startTime, endTime]
  );
  
  if (overlap.rows.length > 0) {
    return res.status(400).json({ error: 'Time slot unavailable' });
  }
  
  await pool.query(
    `INSERT INTO appointments (doctor_id, patient_id, start_time, end_time, status)
     VALUES ($1, $2, $3, $4, 'BOOKED')`,
    [doctorId, patientId, startTime, endTime]
  );
  
  res.json({ success: true });
});


## Identified Issues
 1. **Race Condition**
  - **Severity**: Critical
  - **Description**: Two people can book the same time at the same time because the check and save are not done together.
  - **Impact**: Creates double-bookings — breaks the main rule

 2. **No Database Transaction**
  - **Severity**: Critical
  - **Description**: The code checks for overlaps, then saves — but if the server crashes in between, data gets corrupted.
  - **Impact**: System can end up in a broken state

 3. **Missing Input Validation**
  - **Severity**: High
  - **Description**: Doesn’t check if doctorId, startTime, etc. are valid or even exist.
  - **Impact**: Users can send bad data and break the system

 4. **Missing Indexes**
  - **Severity**: High
  - **Description**: The query searches appointments without proper database indexes.
  - **Impact**: Gets very slow when there are many appointments

 5. **No Error Handling**
  - **Severity**: Medium
  - **Description**: If the database fails, the app crashes instead of showing a nice error.
  - **Impact**: Hard to debug; bad user experience.


## Corrected Implementation:
app.post('/api/appointments', async (req, res, next) => {
  const { doctorId, patientId, startTime, endTime } = req.body;

  if (!doctorId || !patientId || !startTime || !endTime) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (new Date(startTime) >= new Date(endTime)) {
    return res.status(400).json({ error: 'Start time must be before end time' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query('SELECT id FROM appointments WHERE doctor_id = $1 FOR UPDATE', [doctorId]);

    const overlap = await client.query(
      `SELECT id FROM appointments 
       WHERE doctor_id = $1 
         AND status = 'BOOKED'
         AND start_time < $3 
         AND end_time > $2`,
      [doctorId, startTime, endTime]
    );

    if (overlap.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Time slot not available' });
    }

    await client.query(
      `INSERT INTO appointments (doctor_id, patient_id, start_time, end_time, status)
       VALUES ($1, $2, $3, $4, 'BOOKED')`,
      [doctorId, patientId, startTime, endTime]
    );

    await client.query('COMMIT');
    res.status(201).json({ success: true });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Booking failed:', error);
    res.status(500).json({ error: 'Failed to book appointment' });
  } finally {
    client.release();
  }
});