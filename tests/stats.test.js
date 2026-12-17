import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStats } from '../js/logic/stats.js';

const dart = (target, hit) => ({ target, segment: null, multiplier: null, points: null, hit });

test('leere Liste: alles null, totalDarts 0', () => {
  const stats = computeStats([]);
  assert.equal(stats.average, null);
  assert.equal(stats.checkoutRate, null);
  assert.equal(stats.doubleRate, null);
  assert.equal(stats.hitRate, null);
  assert.equal(stats.totalDarts, 0);
  assert.equal(stats.singles.rate, null);
  assert.equal(stats.doubles.attempts, 0);
});

test('gemischte Aufnahmen', () => {
  const visits = [
    // Scoring per Summe: 60 Punkte, 3 Darts
    { context: 'scoring', inputMode: 'sum', total: 60, dartsThrown: 3, darts: [], checkoutAttempt: false, checkout: false, doubleAttempts: null },
    // Scoring per Summe: 100 Punkte, 3 Darts
    { context: 'scoring', inputMode: 'sum', total: 100, dartsThrown: 3, darts: [], checkoutAttempt: false, checkout: false, doubleAttempts: null },
    // Checkout per Summe, ausgecheckt, 2 Doppelversuche (kein Scoring)
    { context: 'checkout', inputMode: 'sum', total: 40, dartsThrown: 2, darts: [], checkoutAttempt: true, checkout: true, doubleAttempts: 2 },
    // Checkout per Summe, nicht geschafft, 3 Doppelversuche
    { context: 'checkout', inputMode: 'sum', total: 10, dartsThrown: 3, darts: [], checkoutAttempt: true, checkout: false, doubleAttempts: 3 },
    // Treffer-Aufnahme: D16 getroffen, D16 daneben, S20 getroffen
    { context: 'target', inputMode: 'hits', total: null, dartsThrown: 3, darts: [dart('D16', true), dart('D16', false), dart('S20', true)], checkoutAttempt: false, checkout: false, doubleAttempts: null },
    // Pfeile-Checkout: DB getroffen
    { context: 'checkout', inputMode: 'darts', total: 50, dartsThrown: 1, darts: [dart('DB', true)], checkoutAttempt: true, checkout: true, doubleAttempts: 1 }
  ];
  const stats = computeStats(visits);
  // Durchschnitt: (60 + 100) / 6 Darts * 3 = 80
  assert.equal(stats.average, 80);
  // Checkout-Quote: 2 geschafft (Summe + Pfeile) von 3 Versuchen
  assert.equal(stats.checkoutRate, 2 / 3);
  // Double-Quote: Summe: 1 + 0 = 1 Treffer von 2 + 3 = 5 Versuchen;
  // Treffer: 1 von 2 (D16); Pfeile: 1 von 1 (DB) -> 3 von 8
  assert.equal(stats.doubleRate, 3 / 8);
  // Trefferquote: Darts mit hit: D16 (1), D16 (0), S20 (1), DB (1) -> 3 von 4
  assert.equal(stats.hitRate, 3 / 4);
  // Darts gesamt: 3 + 3 + 2 + 3 + 3 + 1 = 15
  assert.equal(stats.totalDarts, 15);
  assert.deepEqual(stats.singles, { hits: 1, attempts: 1, rate: 1 });
  // Doubles: D16, D16, DB -> 2 von 3
  assert.deepEqual(stats.doubles, { hits: 2, attempts: 3, rate: 2 / 3 });
  assert.deepEqual(stats.triples, { hits: 0, attempts: 0, rate: null });
});
