import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fnv1a, mulberry32 } from '../js/logic/random.js';
import { evaluateCheckoutDarts } from '../js/logic/darts.js';
import {
  BOARD_ORDER,
  BOT_LEVELS,
  fieldAt,
  aimPoint,
  chooseAim,
  throwDart,
  botVisit,
  botVisitFields,
  botRng,
  sigmaForScoring,
  legAverageForSigma,
  playerScoringAverage,
  dynamicSigma,
  winChance,
  dynamicStrength
} from '../js/logic/bot.js';

const T = (n) => ({ segment: n, multiplier: 3 });
const S = (n) => ({ segment: n, multiplier: 1 });
const DB = { segment: 25, multiplier: 2 };

function legAverage(sigma, legs, seed) {
  const rng = mulberry32(fnv1a(seed));
  let darts = 0;
  for (let i = 0; i < legs; i++) {
    let rest = 501;
    for (;;) {
      const throws = botVisit(rest, sigma, rng);
      const result = evaluateCheckoutDarts(rest, throws);
      darts += throws.length;
      if (result.outcome === 'checkout') break;
      if (result.outcome === 'open') rest -= result.total;
    }
  }
  return (501 * legs * 3) / darts;
}

function session(i, opponent, completed, result) {
  return {
    id: 's' + i,
    mode: 'x01',
    startedAt: `2026-12-${String(10 + i).padStart(2, '0')}T10:00:00.000Z`,
    completed,
    result,
    params: { opponent }
  };
}

const scoringVisits = [];
for (let i = 0; i < 12; i++) {
  scoringVisits.push({
    context: 'x01',
    player: 0,
    restBefore: 501,
    total: 45,
    dartsThrown: 3,
    createdAt: `2026-12-10T10:${String(i).padStart(2, '0')}:00.000Z`
  });
}

test('fieldAt: Bull, Ring, Rand und Richtungen', () => {
  assert.deepEqual(fieldAt(0, 0), { segment: 25, multiplier: 2 });
  assert.deepEqual(fieldAt(0, 10), { segment: 25, multiplier: 1 });
  assert.deepEqual(fieldAt(0, 103), { segment: 20, multiplier: 3 });
  assert.deepEqual(fieldAt(0, 171), { segment: 0, multiplier: 0 });
  assert.deepEqual(fieldAt(150, 0), { segment: 6, multiplier: 1 });
  assert.deepEqual(fieldAt(0, -150), { segment: 3, multiplier: 1 });
  assert.deepEqual(fieldAt(-150, 0), { segment: 11, multiplier: 1 });
});

test('aimPoint trifft genau das Zielfeld', () => {
  for (const n of BOARD_ORDER) {
    for (const [letter, multiplier] of [['S', 1], ['D', 2], ['T', 3]]) {
      const point = aimPoint(letter + n);
      assert.deepEqual(fieldAt(point.x, point.y), { segment: n, multiplier });
    }
  }
});

test('chooseAim: Checkout-Wege und Vorbereitung', () => {
  const cases = [
    [170, 3, 'T20'], [110, 2, 'T20'], [107, 3, 'T19'], [100, 2, 'T20'], [81, 3, 'T15'],
    [61, 3, 'T7'], [60, 3, 'S20'], [50, 3, 'DB'], [41, 1, 'S1'], [40, 1, 'D20'],
    [3, 3, 'S1'], [2, 1, 'D1'], [501, 3, 'T20'], [159, 3, 'T20']
  ];
  for (const [rest, dartsLeft, target] of cases) assert.equal(chooseAim(rest, dartsLeft), target, `${rest}/${dartsLeft}`);
});

test('ohne Streuung trifft der Bot immer', () => {
  const rng = mulberry32(1);
  assert.deepEqual(throwDart('D16', 0, rng), { segment: 16, multiplier: 2 });
  assert.deepEqual(botVisit(501, 0, rng), [T(20), T(20), T(20)]);
  assert.deepEqual(botVisit(170, 0, rng), [T(20), T(20), DB]);
  assert.deepEqual(botVisit(32, 0, rng), [{ segment: 16, multiplier: 2 }]);
});

test('botVisitFields: Checkout 170', () => {
  const fields = botVisitFields(170, [T(20), T(20), DB]);
  assert.equal(fields.inputMode, 'darts');
  assert.equal(fields.total, 170);
  assert.equal(fields.dartsThrown, 3);
  assert.equal(fields.checkout, true);
  assert.equal(fields.bust, false);
  assert.equal(fields.checkoutAttempt, true);
  assert.equal(fields.doubleAttempts, 1);
  assert.equal(fields.restBefore, 170);
  assert.deepEqual(fields.darts[0], { target: null, segment: 20, multiplier: 3, points: 60, hit: null });
  assert.deepEqual(fields.darts[2], { target: 'DB', segment: 25, multiplier: 2, points: 50, hit: true });
});

test('botVisitFields: Bust auf 32', () => {
  const fields = botVisitFields(32, [S(16), S(16)]);
  assert.equal(fields.bust, true);
  assert.equal(fields.total, 0);
  assert.equal(fields.dartsThrown, 2);
  assert.equal(fields.doubleAttempts, 2);
  assert.equal(fields.darts[1].target, 'D8');
  assert.equal(fields.darts[1].hit, false);
});

test('botRng: gleiche Nummer, gleiche Würfe', () => {
  assert.deepEqual(botVisit(501, 15, botRng('abc', 4)), botVisit(501, 15, botRng('abc', 4)));
});

test('jede Bot-Stufe erreicht ihren Durchschnitt (±2)', () => {
  for (const level of BOT_LEVELS) {
    const average = legAverage(level.sigma, 4000, 'test|' + level.level);
    assert.ok(Math.abs(average - level.average) <= 2, `Stufe ${level.level}: ${average}`);
  }
});

test('Tabelle: Streuung und Durchschnitte', () => {
  assert.equal(sigmaForScoring(64.9), 15);
  assert.equal(legAverageForSigma(15), 54.2);
  assert.equal(sigmaForScoring(200), 4);
  assert.equal(sigmaForScoring(10), 100);
});

test('playerScoringAverage: nur eigene Aufnahmen ab Rest 182', () => {
  const visits = [
    ...scoringVisits,
    { context: 'x01', player: 1, restBefore: 501, total: 180, dartsThrown: 3, createdAt: '2026-12-11T10:00:00.000Z' },
    { context: 'x01', player: 0, restBefore: 100, total: 100, dartsThrown: 3, createdAt: '2026-12-11T10:01:00.000Z' }
  ];
  assert.equal(playerScoringAverage(visits), 45);
  assert.equal(playerScoringAverage([]), null);
});

test('dynamicSigma: Gewinnchance zwischen 42 und 58 %', () => {
  const games = [
    { start: 501, legsToWin: 1, firstPlayer: 0 },
    { start: 301, legsToWin: 1, firstPlayer: 1 },
    { start: 501, legsToWin: 2, firstPlayer: 0 }
  ];
  for (const sigmaPlayer of [10, 20, 35]) {
    for (const game of games) {
      const chance = winChance(sigmaPlayer, dynamicSigma(sigmaPlayer, game), game, 2000, 'test');
      assert.ok(chance >= 0.42 && chance <= 0.58, `${sigmaPlayer} ${JSON.stringify(game)}: ${chance}`);
    }
  }
});

test('dynamicStrength: gesperrt bis 3 beendete Bot-Spiele', () => {
  const game = { start: 501, legsToWin: 1, firstPlayer: 0 };
  const two = [session(1, 'bot', true, 1), session(2, 'bot', false, 0), session(3, 'guest', true, 1)];
  const locked = dynamicStrength(two, scoringVisits, game);
  assert.equal(locked.unlocked, false);
  assert.equal(locked.gamesLeft, 1);
  const three = [...two, session(4, 'bot', true, 1), session(5, 'bot', false, null)];
  const open = dynamicStrength(three, scoringVisits, game);
  assert.equal(open.unlocked, true);
  assert.equal(open.gamesLeft, 0);
  assert.ok(open.chance >= 45 && open.chance <= 55);
});

test('dynamicStrength: Siege machen den Bot stärker', () => {
  const game = { start: 501, legsToWin: 1, firstPlayer: 0 };
  const base = [session(1, 'bot', true, 1), session(2, 'bot', false, 0), session(4, 'bot', true, 1)];
  const before = dynamicStrength(base, scoringVisits, game);
  const won = [
    ...base,
    session(6, 'dynamic', true, 1),
    session(7, 'dynamic', true, 1),
    session(8, 'dynamic', true, 1),
    session(9, 'dynamic', false, 0)
  ];
  const after = dynamicStrength(won, scoringVisits, game);
  assert.equal(after.wins, 3);
  assert.equal(after.losses, 1);
  assert.ok(after.sigma < before.sigma);
});
