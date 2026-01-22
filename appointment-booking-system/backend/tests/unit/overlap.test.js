// Simple test for overlap logic
test('detects overlapping appointments', () => {
  const existing = { start: '10:00', end: '11:00' };
  const newSlot = { start: '10:30', end: '11:30' };
  
  // Overlap if: new.start < existing.end AND new.end > existing.start
  const overlaps = newSlot.start < existing.end && newSlot.end > existing.start;
  expect(overlaps).toBe(true);
});