CREATE INDEX IF NOT EXISTS idx_appointments_doctor_time 
ON appointments (doctor_id, start_time, end_time);

CREATE INDEX IF NOT EXISTS idx_appointments_status 
ON appointments (status);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date 
ON appointments (doctor_id, CAST(start_time AT TIME ZONE 'UTC' AS DATE));