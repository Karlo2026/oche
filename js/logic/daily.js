import { dayIndex } from './dates.js';
import { fnv1a, mulberry32, pick } from './random.js';

export const LEVELS = ['beginner', 'advanced', 'pro', 'expert'];
export const LEVEL_LABELS = { beginner: 'Anfänger', advanced: 'Fortgeschritten', pro: 'Pro', expert: 'Experte' };
export const DAILY_ROTATION = ['hit-target', 'min-visit', 'streak-visits', 'checkout'];
export const CATEGORY_LABELS = { 'hit-target': 'Präzision', 'min-visit': 'Scoring', 'streak-visits': 'Konstanz', 'checkout': 'Checkout' };

export const DAILY_PARAMS = {
  'hit-target': {
    beginner: { targets: ['S20', 'S19', 'S18', 'S17', 'S16'], count: 10 },
    advanced: { targets: ['D20', 'D16', 'D10', 'D8'], count: 5 },
    pro:      { targets: ['T20', 'T19', 'T18'], count: 6 },
    expert:   { targets: ['T20', 'T19', 'T18'], count: 12 }
  },
  'min-visit': {
    beginner: { min: 41 }, advanced: { min: 60 }, pro: { min: 100 }, expert: { min: 140 }
  },
  'streak-visits': {
    beginner: { min: 26, count: 3 }, advanced: { min: 41, count: 5 },
    pro:      { min: 60, count: 5 }, expert:   { min: 60, count: 9 }
  },
  'checkout': {
    beginner: { rests: [32, 36, 40, 24, 20, 16] },
    advanced: { rests: [42, 50, 56, 60, 48, 52] },
    pro:      { rests: [70, 81, 85, 90, 96, 100] },
    expert:   { rests: [110, 121, 130, 141, 150, 170] }
  }
};

/**
 * Wählt die Tagesaufgabe für Tag und Stufe.
 * @param {string} day Tag als `YYYY-MM-DD`.
 * @param {'beginner'|'advanced'|'pro'|'expert'} level Stufe.
 * @returns {{mode: string, params: object, category: string}} Modus, Parameter und Kategorie.
 */
export function dailyTask(day, level) {
  const mode = DAILY_ROTATION[((dayIndex(day) % 4) + 4) % 4];
  const rng = mulberry32(fnv1a(`${day}|${level}`));
  const base = DAILY_PARAMS[mode][level];
  let params;
  if (mode === 'hit-target') params = { target: pick(base.targets, rng), count: base.count };
  else if (mode === 'min-visit') params = { min: base.min };
  else if (mode === 'streak-visits') params = { min: base.min, count: base.count };
  else params = { rest: pick(base.rests, rng) };
  return { mode, params, category: CATEGORY_LABELS[mode] };
}
