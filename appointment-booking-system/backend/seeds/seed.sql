DELETE FROM appointments;
DELETE FROM doctors;
DELETE FROM patients;

INSERT INTO doctors (name, specialty) VALUES
  ('Dr. Ahmad Khalil', 'Dermatology'),
  ('Dr. Tony Haddad', 'Cardiology'),
  ('Dr. Rima Zaydan', 'Pediatrics');


INSERT INTO patients (name, phone, email) VALUES
('Karim Mansour', '+96170123456', 'karim.mansour@gmail.com'),
('Maya Khoury', '+96176112233', 'maya.khoury@gmail.com'),
('Hadi Nassar', NULL, NULL),
('Nour Daher', '+96181223344', 'nour.daher@gmail.com'),
('Fadi Salameh', NULL, 'fadi.salameh@gmail.com');


INSERT INTO appointments (doctor_id, patient_id, start_time, end_time, status, reason) VALUES
  (1, 1, '2026-01-22 09:00:00+00', '2026-01-22 09:30:00+00', 'BOOKED', 'Annual skin check'),
  (1, 2, '2026-01-22 10:00:00+00', '2026-01-22 10:30:00+00', 'BOOKED', 'Skin allergy'),
  (1, 3, '2026-01-22 14:00:00+00', '2026-01-22 14:30:00+00', 'CANCELLED', 'Rescheduled'),

  (2, 4, '2026-01-22 11:00:00+00', '2026-01-22 11:30:00+00', 'BOOKED', 'Follow-up ECG'),
  (2, 5, '2026-01-22 15:00:00+00', '2026-01-22 15:30:00+00', 'BOOKED', 'Blood pressure check'),

  (3, 1, '2026-01-23 09:30:00+00', '2026-01-23 10:00:00+00', 'BOOKED', 'Child vaccination'),
  (3, 2, '2026-01-23 13:00:00+00', '2026-01-23 13:30:00+00', 'CANCELLED', 'Child sick');