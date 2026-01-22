CREATE TABLE IF NOT EXISTS doctors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  specialty VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  email VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS appointments (
  id SERIAL PRIMARY KEY,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('BOOKED', 'CANCELLED')),
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

  CONSTRAINT valid_time_range CHECK (start_time < end_time),

  CONSTRAINT valid_working_hours 
    CHECK (
      EXTRACT(HOUR FROM start_time) >= 9 AND
      EXTRACT(HOUR FROM end_time) <= 17 AND
      EXTRACT(MINUTE FROM start_time) >= 0 AND
      EXTRACT(MINUTE FROM end_time) <= 59
    ),

  CONSTRAINT same_day_appointment 
    CHECK (DATE(start_time) = DATE(end_time))
);