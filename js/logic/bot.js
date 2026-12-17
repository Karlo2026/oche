// Bot-Gegner für X01. Reine Funktionen, kein Zugriff auf Uhrzeit oder Speicher.
import { fnv1a, mulberry32 } from './random.js';
import {
  dartPoints,
  isDoubleFinish,
  canCheckout,
  evaluateCheckoutDarts,
  dartTargetForRest,
  isHit
} from './darts.js';

/** Zahlen der Scheibe im Uhrzeigersinn, oben beginnend. */
export const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

/** Reste, die der Bot sich für den letzten Dart stellt, beste zuerst. */
export const LEAVE_ORDER = [40, 32, 16, 36, 24, 20, 8, 12, 28, 4, 38, 34, 30, 26, 22, 18, 14, 10, 6, 2, 50];

/** Die 12 Stufen der normalen Bots: Streuung in mm und 3-Dart-Durchschnitt in 501. */
export const BOT_LEVELS = [
  { level: 1, sigma: 34.9, average: 25 },
  { level: 2, sigma: 28.7, average: 30 },
  { level: 3, sigma: 24.1, average: 35 },
  { level: 4, sigma: 20.8, average: 40 },
  { level: 5, sigma: 18.4, average: 45 },
  { level: 6, sigma: 16.4, average: 50 },
  { level: 7, sigma: 14.8, average: 55 },
  { level: 8, sigma: 13.4, average: 60 },
  { level: 9, sigma: 11.1, average: 70 },
  { level: 10, sigma: 9.3, average: 80 },
  { level: 11, sigma: 7.7, average: 90 },
  { level: 12, sigma: 6.4, average: 100 }
];

/** Streuung in mm → [Streuung, Durchschnitt beim Punkten auf T20, Durchschnitt über ganze 501-Legs]. */
export const SIGMA_TABLE = [
  [4, 141.9, 127.6], [5, 129, 114.2], [6, 118.6, 103.8], [7, 109.9, 95.3],
  [8, 102, 88], [9, 95, 81.5], [10, 88.5, 75.9], [11, 82.7, 70.6],
  [12, 77.5, 65.7], [13, 72.8, 61.6], [14, 68.6, 57.7], [15, 64.9, 54.2],
  [16, 61.6, 51.2], [17, 58.7, 48.4], [18, 56, 45.8], [20, 51.7, 41.4],
  [22, 48.4, 38], [24, 45.9, 35.1], [26, 43.8, 32.7], [28, 42.3, 30.7],
  [30, 40.9, 28.7], [32, 39.8, 27], [35, 38.4, 24.9], [38, 37.3, 23],
  [41, 36.2, 21.2], [45, 34.9, 19.2], [50, 33.4, 17], [55, 32, 15.1],
  [60, 30.8, 13.6], [70, 28.4, 11], [80, 26.3, 9.1], [100, 22.6, 6.4]
];

/** Grenzen der Streuung des dynamischen Bots in mm. */
export const DYNAMIC_SIGMA_MIN = 4;
export const DYNAMIC_SIGMA_MAX = 60;

/** Spiele gegen normale Bots, ab denen der dynamische Bot spielbar ist. */
export const DYNAMIC_UNLOCK_GAMES = 3;

const MAX_REST = 501;

const SETUP_TARGETS = [];
for (let n = 20; n >= 1; n--) SETUP_TARGETS.push('S' + n);
SETUP_TARGETS.push('B');
for (let n = 20; n >= 1; n--) SETUP_TARGETS.push('T' + n);

const FIRST_TARGETS = [];
for (let n = 20; n >= 10; n--) FIRST_TARGETS.push('T' + n);
FIRST_TARGETS.push('B');
for (let n = 20; n >= 1; n--) FIRST_TARGETS.push('S' + n);

/**
 * Punkte eines Zielcodes (S…, D…, T…, B, DB), wenn er getroffen wird.
 * @param {string} target
 * @returns {number}
 */
export function targetValue(target) {
  if (target === 'DB') return 50;
  if (target === 'B') return 25;
  const factor = { S: 1, D: 2, T: 3 }[target[0]];
  return factor * Number(target.slice(1));
}

/**
 * Zielcode, auf den der Bot bei diesem Rest mit so vielen übrigen Darts zielt.
 * @param {number} rest 2 bis 501
 * @param {number} dartsLeft 1 bis 3
 * @returns {string}
 */
export function chooseAim(rest, dartsLeft) {
  if (isDoubleFinish(rest)) return rest === 50 ? 'DB' : 'D' + rest / 2;
  let setup = null;
  let setupRank = LEAVE_ORDER.length;
  for (const target of SETUP_TARGETS) {
    const rank = LEAVE_ORDER.indexOf(rest - targetValue(target));
    if (rank !== -1 && rank < setupRank) {
      setup = target;
      setupRank = rank;
    }
  }
  if (setup !== null && dartsLeft >= 2) return setup;
  if (dartsLeft === 3) {
    for (const target of FIRST_TARGETS) {
      if (canCheckout(rest - targetValue(target), 2)) return target;
    }
  }
  if (setup !== null) return setup;
  return 'T20';
}

const AIMS = [null, [], [], []];
for (let dartsLeft = 1; dartsLeft <= 3; dartsLeft++) {
  for (let rest = 2; rest <= MAX_REST; rest++) AIMS[dartsLeft][rest] = chooseAim(rest, dartsLeft);
}

/**
 * Mittelpunkt eines Zielfelds in mm, x nach rechts, y nach oben, 0 = Bullseye.
 * @param {string} target
 * @returns {{ x: number, y: number }}
 */
export function aimPoint(target) {
  if (target === 'DB' || target === 'B') return { x: 0, y: 0 };
  const radius = { S: 134.5, D: 166, T: 103 }[target[0]];
  const index = BOARD_ORDER.indexOf(Number(target.slice(1)));
  const angle = ((90 - index * 18) * Math.PI) / 180;
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

/**
 * Feld der Scheibe an einem Punkt in mm.
 * @param {number} x
 * @param {number} y
 * @returns {{ segment: number, multiplier: number }}
 */
export function fieldAt(x, y) {
  const r = Math.sqrt(x * x + y * y);
  if (r <= 6.35) return { segment: 25, multiplier: 2 };
  if (r <= 15.9) return { segment: 25, multiplier: 1 };
  if (r > 170) return { segment: 0, multiplier: 0 };
  const degrees = (Math.atan2(y, x) * 180) / Math.PI;
  const fromTop = (((90 - degrees + 9) % 360) + 360) % 360;
  const segment = BOARD_ORDER[Math.floor(fromTop / 18) % 20];
  let multiplier = 1;
  if (r >= 99 && r <= 107) multiplier = 3;
  if (r >= 162) multiplier = 2;
  return { segment, multiplier };
}

/**
 * Ein Wurf: Abweichung vom Zielpunkt normalverteilt mit Streuung sigma (mm) in x und y.
 * Verbraucht genau zwei Zufallszahlen.
 * @param {string} target
 * @param {number} sigma
 * @param {() => number} rng
 * @returns {{ segment: number, multiplier: number }}
 */
export function throwDart(target, sigma, rng) {
  const aim = aimPoint(target);
  const length = sigma * Math.sqrt(-2 * Math.log(1 - rng()));
  const turn = 2 * Math.PI * rng();
  return fieldAt(aim.x + length * Math.cos(turn), aim.y + length * Math.sin(turn));
}

/**
 * Eine Aufnahme des Bots in X01 mit Double-Out. Endet nach 3 Darts, Checkout oder Bust.
 * @param {number} rest 2 bis 501
 * @param {number} sigma
 * @param {() => number} rng
 * @returns {{ segment: number, multiplier: number }[]}
 */
export function botVisit(rest, sigma, rng) {
  const darts = [];
  let current = rest;
  for (let i = 0; i < 3; i++) {
    const dart = throwDart(AIMS[3 - i][current], sigma, rng);
    darts.push(dart);
    const next = current - dartPoints(dart.segment, dart.multiplier);
    if (next < 2) break;
    current = next;
  }
  return darts;
}

/**
 * Zufallsquelle für die Bot-Aufnahme Nummer index (0, 1, 2, …) einer Session.
 * @param {string} seed params.botSeed
 * @param {number} index
 * @returns {() => number}
 */
export function botRng(seed, index) {
  return mulberry32(fnv1a(seed + '|' + index));
}

/**
 * Felder einer Bot-Aufnahme, wie sie die Pfeil-Eingabe in X01 speichern würde.
 * @param {number} rest Rest des Bots vor der Aufnahme
 * @param {{ segment: number, multiplier: number }[]} throws
 * @returns {object}
 */
export function botVisitFields(rest, throws) {
  const result = evaluateCheckoutDarts(rest, throws);
  let current = rest;
  const darts = throws.map((t) => {
    const target = dartTargetForRest(current);
    const points = dartPoints(t.segment, t.multiplier);
    current -= points;
    return {
      target,
      segment: t.segment,
      multiplier: t.multiplier,
      points,
      hit: target === null ? null : isHit(target, t.segment, t.multiplier)
    };
  });
  return {
    inputMode: 'darts',
    total: result.total,
    dartsThrown: throws.length,
    darts,
    bust: result.outcome === 'bust',
    checkoutAttempt: canCheckout(rest, 3),
    checkout: result.outcome === 'checkout',
    doubleAttempts: result.doubleAttempts,
    restBefore: rest
  };
}

function interpolate(column, value, resultColumn) {
  const rows = SIGMA_TABLE;
  const ascending = rows[rows.length - 1][column] > rows[0][column];
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i][column];
    const b = rows[i + 1][column];
    const inside = ascending ? value >= a && value <= b : value <= a && value >= b;
    if (inside) {
      const share = b === a ? 0 : (value - a) / (b - a);
      return rows[i][resultColumn] + share * (rows[i + 1][resultColumn] - rows[i][resultColumn]);
    }
  }
  const first = rows[0][column];
  const last = rows[rows.length - 1][column];
  const nearFirst = Math.abs(value - first) < Math.abs(value - last);
  return nearFirst ? rows[0][resultColumn] : rows[rows.length - 1][resultColumn];
}

/**
 * 3-Dart-Durchschnitt über ganze 501-Legs bei dieser Streuung.
 * @param {number} sigma
 * @returns {number}
 */
export function legAverageForSigma(sigma) {
  return interpolate(0, sigma, 2);
}

/**
 * Streuung, die beim Punkten auf T20 diesen 3-Dart-Durchschnitt ergibt.
 * @param {number} average
 * @returns {number}
 */
export function sigmaForScoring(average) {
  return interpolate(1, average, 0);
}

/**
 * Durchschnitt beim Punkten: die letzten 30 Aufnahmen des Spielers in X01
 * mit einem Rest von mindestens 182 vor der Aufnahme.
 * @param {object[]} visits alle Aufnahmen
 * @returns {number | null} null ohne solche Aufnahmen
 */
export function playerScoringAverage(visits) {
  const scoring = visits
    .filter((v) => v.context === 'x01' && (v.player ?? 0) === 0 && v.restBefore >= 182)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0))
    .slice(-30);
  if (scoring.length === 0) return null;
  const points = scoring.reduce((sum, v) => sum + v.total, 0);
  const darts = scoring.reduce((sum, v) => sum + v.dartsThrown, 0);
  return (points / darts) * 3;
}

/**
 * Ein X01-Spiel zweier Bots. Gibt den Sieger zurück (0 oder 1).
 * @param {[number, number]} sigmas
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @param {() => number} rng
 * @returns {number}
 */
export function simulateGame(sigmas, game, rng) {
  const legsWon = [0, 0];
  let leg = 0;
  while (legsWon[0] < game.legsToWin && legsWon[1] < game.legsToWin) {
    const rests = [game.start, game.start];
    let player = (game.firstPlayer + leg) % 2;
    for (;;) {
      const throws = botVisit(rests[player], sigmas[player], rng);
      const result = evaluateCheckoutDarts(rests[player], throws);
      if (result.outcome === 'checkout') {
        legsWon[player]++;
        break;
      }
      if (result.outcome === 'open') rests[player] -= result.total;
      player = 1 - player;
    }
    leg++;
  }
  return legsWon[0] === game.legsToWin ? 0 : 1;
}

/**
 * Anteil gewonnener Spiele von Spieler 0 in games simulierten Spielen.
 * Gleiche Einstellungen nutzen immer dieselben Zufallszahlen.
 * @param {number} sigmaPlayer
 * @param {number} sigmaBot
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @param {number} [games]
 * @param {string} [seed]
 * @returns {number} 0 bis 1
 */
export function winChance(sigmaPlayer, sigmaBot, game, games = 600, seed = 'win') {
  const rng = mulberry32(fnv1a(`${seed}|${game.start}|${game.legsToWin}|${game.firstPlayer}`));
  let wins = 0;
  for (let i = 0; i < games; i++) {
    if (simulateGame([sigmaPlayer, sigmaBot], game, rng) === 0) wins++;
  }
  return wins / games;
}

/**
 * Streuung des dynamischen Bots, bei der der Spieler eine Gewinnchance von 50 % hat.
 * @param {number} sigmaPlayer
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @returns {number} auf eine Nachkommastelle gerundet
 */
export function dynamicSigma(sigmaPlayer, game) {
  let strong = DYNAMIC_SIGMA_MIN;
  let weak = DYNAMIC_SIGMA_MAX;
  if (winChance(sigmaPlayer, strong, game) >= 0.5) return strong;
  if (winChance(sigmaPlayer, weak, game) <= 0.5) return weak;
  for (let i = 0; i < 10; i++) {
    const middle = (strong + weak) / 2;
    if (winChance(sigmaPlayer, middle, game) < 0.5) strong = middle;
    else weak = middle;
  }
  return Math.round(((strong + weak) / 2) * 10) / 10;
}

function byStart(a, b) {
  return a.startedAt < b.startedAt ? -1 : a.startedAt > b.startedAt ? 1 : 0;
}

/**
 * Alles, was der dynamische Bot vor einem Spiel braucht.
 * @param {object[]} sessions alle Sessions
 * @param {object[]} visits alle Aufnahmen
 * @param {{ start: number, legsToWin: number, firstPlayer: number }} game
 * @returns {{ unlocked: boolean, gamesLeft: number, wins: number, losses: number,
 *   sigma: number | null, average: number | null, chance: number | null }}
 */
export function dynamicStrength(sessions, visits, game) {
  const finished = sessions.filter((s) => s.mode === 'x01' && s.result !== null);
  const botGames = finished.filter((s) => s.params.opponent === 'bot').length;
  const dynamicGames = finished.filter((s) => s.params.opponent === 'dynamic').sort(byStart);
  const wins = dynamicGames.filter((s) => s.completed).length;
  const losses = dynamicGames.length - wins;
  const base = { wins, losses, sigma: null, average: null, chance: null };
  const scoring = playerScoringAverage(visits);
  if (botGames < DYNAMIC_UNLOCK_GAMES || scoring === null) {
    return { ...base, unlocked: false, gamesLeft: Math.max(0, DYNAMIC_UNLOCK_GAMES - botGames) };
  }
  const recent = dynamicGames.slice(-10);
  const net = recent.filter((s) => s.completed).length * 2 - recent.length;
  const correction = Math.max(-15, Math.min(15, net * 1.5));
  const sigmaPlayer = sigmaForScoring(scoring + correction);
  const sigma = dynamicSigma(sigmaPlayer, game);
  return {
    ...base,
    unlocked: true,
    gamesLeft: 0,
    sigma,
    average: Math.round(legAverageForSigma(sigma)),
    chance: Math.round(winChance(sigmaPlayer, sigma, game) * 100)
  };
}
