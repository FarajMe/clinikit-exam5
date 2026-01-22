test('detects overlapping appointments', () => {
  const existing = { start: '10:00', end: '11:00' };
  const newSlot = { start: '10:30', end: '11:30' };
  
  const overlaps = newSlot.start < existing.end && newSlot.end > existing.start;
  expect(overlaps).toBe(true);
});