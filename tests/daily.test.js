import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyTask, DAILY_PARAMS, LEVELS } from '../js/logic/daily.js';

test('gleicher Tag und gleiche Stufe → gleiche Aufgabe', () => {
  assert.deepEqual(dailyTask('2026-05-05', 'pro'), dailyTask('2026-05-05', 'pro'));
});

test('Rotation der Vorlagen', () => {
  assert.equal(dailyTask('2026-01-01', 'beginner').mode, 'hit-target');
  assert.equal(dailyTask('2026-01-02', 'beginner').mode, 'min-visit');
  assert.equal(dailyTask('2026-01-04', 'beginner').mode, 'checkout');
  assert.equal(dailyTask('2026-01-05', 'beginner').mode, 'hit-target');
  assert.equal(dailyTask('2025-12-31', 'beginner').mode, 'checkout');
});

test('Parameter stammen aus DAILY_PARAMS der Stufe', () => {
  for (let i = 0; i < 40; i++) {
    const day = `2026-02-${String((i % 28) + 1).padStart(2, '0')}`;
    for (const level of LEVELS) {
      const { mode, params } = dailyTask(day, level);
      const base = DAILY_PARAMS[mode][level];
      if (mode === 'hit-target') {
        assert.ok(base.targets.includes(params.target));
        assert.equal(params.count, base.count);
      } else if (mode === 'checkout') {
        assert.ok(base.rests.includes(params.rest));
      } else {
        assert.deepEqual(params, base);
      }
    }
  }
});

test('Kategorie passt zum Modus', () => {
  assert.equal(dailyTask('2026-01-01', 'pro').category, 'Präzision');
  assert.equal(dailyTask('2026-01-04', 'pro').category, 'Checkout');
});
