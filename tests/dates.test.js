import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, dayIndex, dayKey, weekStart } from '../js/logic/dates.js';

test('addDays über die Zeitumstellung', () => {
  assert.equal(addDays('2026-03-28', 2), '2026-03-30');
});

test('addDays über den Jahreswechsel', () => {
  assert.equal(addDays('2026-01-01', -1), '2025-12-31');
});

test('dayIndex zählt ab 2026-01-01', () => {
  assert.equal(dayIndex('2026-01-01'), 0);
  assert.equal(dayIndex('2026-01-05'), 4);
  assert.equal(dayIndex('2025-12-31'), -1);
});

test('dayKey formatiert lokal mit führender Null', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('weekStart liefert den Montag der Woche', () => {
  assert.equal(weekStart('2026-12-17'), '2026-12-14');
  assert.equal(weekStart('2026-12-14'), '2026-12-14');
  assert.equal(weekStart('2026-12-20'), '2026-12-14');
  assert.equal(weekStart('2027-01-01'), '2026-12-28');
});
