import { BOGEY_THREE_DARTS } from './darts.js';
import { CATEGORY_LABELS } from './daily.js';
import { MODES } from './modes.js';
import { fnv1a, mulberry32, pick } from './random.js';

export const CHAPTERS = [
  { name: 'Erster Wurf', size: 20 },
  { name: 'Hobbykeller', size: 25 },
  { name: 'Vereinsheim', size: 30 },
  { name: 'Kreisliga', size: 35 },
  { name: 'Bezirksliga', size: 40 },
  { name: 'Landesliga', size: 45 },
  { name: 'Turnierreise', size: 50 },
  { name: 'Bühnenluft', size: 55 },
  { name: 'Nationalteam', size: 60 },
  { name: 'Halbfinale', size: 65 },
  { name: 'Weltspitze', size: 75 }
];
export const LEVEL_COUNT = 500;
export const LEVEL_ROTATION = ['hit-target', 'min-visit', 'checkout', 'streak-visits'];

/**
 * Alle ganzen Zahlen von `from` bis `to` einschließlich.
 * @param {number} from Erste Zahl.
 * @param {number} to Letzte Zahl.
 * @param {number} [step] Schrittweite.
 * @returns {number[]} Die Zahlen.
 */
export function range(from, to, step = 1) {
  const list = [];
  for (let n = from; n <= to; n += step) list.push(n);
  return list;
}

/**
 * Zielcodes mit gleichem Buchstaben für eine Zahlenfolge.
 * @param {string} letter `S`, `D` oder `T`.
 * @param {number} from Erste Zahl.
 * @param {number} to Letzte Zahl.
 * @returns {string[]} Zielcodes.
 */
function targetsOf(letter, from, to) {
  return range(from, to).map((n) => `${letter}${n}`);
}

/**
 * Reste einer Zahlenfolge ohne Drei-Dart-Bogeys.
 * @param {number} from Erster Rest.
 * @param {number} to Letzter Rest.
 * @param {number} [step] Schrittweite.
 * @returns {number[]} Reste.
 */
function restsOf(from, to, step = 1) {
  return range(from, to, step).filter((rest) => !BOGEY_THREE_DARTS.includes(rest));
}

const LEVEL_TABLE = [
  { targets: ['S20', 'S19', 'S18', 'S17', 'S16'], count: 5, min: 26, streakMin: 20, streakCount: 2, rests: restsOf(2, 20, 2) },
  { targets: targetsOf('S', 1, 20), count: 6, min: 41, streakMin: 26, streakCount: 3, rests: restsOf(22, 40, 2) },
  { targets: ['D20', 'D16', 'D10', 'D8'], count: 3, min: 45, streakMin: 26, streakCount: 4, rests: restsOf(21, 40) },
  { targets: targetsOf('D', 1, 20), count: 4, min: 60, streakMin: 41, streakCount: 3, rests: restsOf(41, 60) },
  { targets: ['T20', 'T19'], count: 3, min: 60, streakMin: 41, streakCount: 4, rests: restsOf(61, 80) },
  { targets: ['T20', 'T19', 'T18', 'T17'], count: 4, min: 81, streakMin: 45, streakCount: 5, rests: restsOf(81, 100) },
  { targets: targetsOf('D', 1, 20), count: 6, min: 85, streakMin: 60, streakCount: 3, rests: restsOf(81, 110) },
  { targets: targetsOf('T', 15, 20), count: 5, min: 100, streakMin: 60, streakCount: 4, rests: restsOf(101, 120) },
  { targets: ['B'], count: 6, min: 100, streakMin: 60, streakCount: 5, rests: restsOf(121, 140) },
  { targets: ['T20', 'T19', 'T18'], count: 8, min: 120, streakMin: 60, streakCount: 7, rests: restsOf(141, 160) },
  { targets: ['T20', 'T19'], count: 12, min: 140, streakMin: 64, streakCount: 9, rests: restsOf(161, 170) }
];

/**
 * Aufgabe eines Levels.
 * @param {number} n Level von 1 bis 500.
 * @returns {{level: number, chapter: number, chapterName: string, indexInChapter: number, chapterSize: number, mode: string, params: object, title: string, category: string}} Kapitel, Modus, Parameter, Titel und Kategorie.
 */
export function levelInfo(n) {
  let chapter = 0;
  let before = 0;
  while (n > before + CHAPTERS[chapter].size) {
    before += CHAPTERS[chapter].size;
    chapter++;
  }
  const row = LEVEL_TABLE[chapter];
  const mode = LEVEL_ROTATION[(n - 1) % 4];
  const rng = mulberry32(fnv1a(`level|${n}`));
  let base;
  if (mode === 'hit-target') base = { target: pick(row.targets, rng), count: row.count };
  else if (mode === 'min-visit') base = { min: row.min };
  else if (mode === 'checkout') base = { rest: pick(row.rests, rng) };
  else base = { min: row.streakMin, count: row.streakCount };
  const params = { ...base, level: n };
  return {
    level: n,
    chapter: chapter + 1,
    chapterName: CHAPTERS[chapter].name,
    indexInChapter: n - before,
    chapterSize: CHAPTERS[chapter].size,
    mode,
    params,
    title: MODES[mode].title(params),
    category: CATEGORY_LABELS[mode]
  };
}

/**
 * Geschaffte Level.
 * @param {object[]} sessions Alle Sessions.
 * @returns {Set<number>} Nummern der geschafften Level.
 */
export function completedLevels(sessions) {
  return new Set(sessions.filter((s) => s.kind === 'level' && s.completed === true).map((s) => s.params.level));
}

/**
 * Das aktuelle Level (kleinstes nicht geschafftes).
 * @param {object[]} sessions Alle Sessions.
 * @returns {number} Level von 1 bis 500; sind alle geschafft: 500.
 */
export function currentLevel(sessions) {
  const done = completedLevels(sessions);
  for (let n = 1; n <= LEVEL_COUNT; n++) {
    if (!done.has(n)) return n;
  }
  return LEVEL_COUNT;
}

/**
 * Ist ein Level freigeschaltet?
 * @param {number} n Level.
 * @param {object[]} sessions Alle Sessions.
 * @returns {boolean} true bei `n <= currentLevel`.
 */
export function isUnlocked(n, sessions) {
  return n <= currentLevel(sessions);
}
