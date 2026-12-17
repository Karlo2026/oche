import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dartPoints, isHit, isValidVisitSum, canCheckout, evaluateCheckoutDarts, dartTargetForRest, targetLabel
} from '../js/logic/darts.js';

const T20 = { segment: 20, multiplier: 3 };
const D16 = { segment: 16, multiplier: 2 };
const D18 = { segment: 18, multiplier: 2 };
const S20 = { segment: 20, multiplier: 1 };
const S2 = { segment: 2, multiplier: 1 };
const DB = { segment: 25, multiplier: 2 };
const S0 = { segment: 0, multiplier: 0 };

test('dartPoints', () => {
  assert.equal(dartPoints(20, 3), 60);
  assert.equal(dartPoints(25, 2), 50);
  assert.equal(dartPoints(25, 1), 25);
  assert.equal(dartPoints(0, 0), 0);
});

test('isHit', () => {
  assert.equal(isHit('N20', 20, 2), true);
  assert.equal(isHit('S20', 20, 3), false);
  assert.equal(isHit('B', 25, 1), true);
  assert.equal(isHit('DB', 25, 1), false);
  assert.equal(isHit('DB', 25, 2), true);
  assert.equal(isHit('T19', 19, 3), true);
  assert.equal(isHit('D16', 16, 2), true);
});

test('targetLabel', () => {
  assert.equal(targetLabel('S20'), 'Single 20');
  assert.equal(targetLabel('D16'), 'Doppel 16');
  assert.equal(targetLabel('T20'), 'Triple 20');
  assert.equal(targetLabel('N20'), '20');
  assert.equal(targetLabel('B'), 'Bull');
  assert.equal(targetLabel('DB'), 'Bullseye');
});

test('isValidVisitSum', () => {
  assert.equal(isValidVisitSum(180), true);
  assert.equal(isValidVisitSum(179), false);
  assert.equal(isValidVisitSum(163), false);
  assert.equal(isValidVisitSum(162), true);
  assert.equal(isValidVisitSum(181), false);
  assert.equal(isValidVisitSum(-1), false);
  assert.equal(isValidVisitSum(2.5), false);
});

test('canCheckout', () => {
  assert.equal(canCheckout(50, 1), true);
  assert.equal(canCheckout(42, 1), false);
  assert.equal(canCheckout(99, 2), false);
  assert.equal(canCheckout(100, 2), true);
  assert.equal(canCheckout(170, 3), true);
  assert.equal(canCheckout(169, 3), false);
  assert.equal(canCheckout(171, 3), false);
});

test('evaluateCheckoutDarts: Doppel 16 auf 32', () => {
  const result = evaluateCheckoutDarts(32, [D16]);
  assert.equal(result.outcome, 'checkout');
  assert.equal(result.doubleAttempts, 1);
});

test('evaluateCheckoutDarts: Rest 0 ohne Doppel ist Bust', () => {
  const result = evaluateCheckoutDarts(40, [S20, S20]);
  assert.equal(result.outcome, 'bust');
  assert.equal(result.total, 0);
});

test('evaluateCheckoutDarts: Rest 1 ist Bust', () => {
  assert.equal(evaluateCheckoutDarts(3, [S2]).outcome, 'bust');
});

test('evaluateCheckoutDarts: Bullseye checkt 50', () => {
  assert.equal(evaluateCheckoutDarts(50, [DB]).outcome, 'checkout');
});

test('evaluateCheckoutDarts: offen mit einem Doppelversuch', () => {
  const result = evaluateCheckoutDarts(100, [T20, S20]);
  assert.equal(result.outcome, 'open');
  assert.equal(result.total, 80);
  assert.equal(result.doubleAttempts, 1);
});

test('evaluateCheckoutDarts: daneben, dann Doppel 18', () => {
  const result = evaluateCheckoutDarts(36, [S0, D18]);
  assert.equal(result.outcome, 'checkout');
  assert.equal(result.doubleAttempts, 2);
  assert.equal(result.dartsUsed, 2);
});

test('dartTargetForRest', () => {
  assert.equal(dartTargetForRest(50), 'DB');
  assert.equal(dartTargetForRest(32), 'D16');
  assert.equal(dartTargetForRest(41), null);
  assert.equal(dartTargetForRest(60), null);
});
