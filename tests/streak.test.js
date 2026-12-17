import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentStreak, longestStreak, trainingDays, isDailyDoneToday } from '../js/logic/streak.js';

const daily = (day, completed = true) => ({ kind: 'daily', day, completed });

test('Serie: 15., 16., 17. und heute 17. → 3', () => {
  const sessions = [daily('2026-03-15'), daily('2026-03-16'), daily('2026-03-17')];
  assert.equal(currentStreak(sessions, '2026-03-17'), 3);
});

test('Serie: heute offen zählt bis gestern → 2', () => {
  const sessions = [daily('2026-03-15'), daily('2026-03-16')];
  assert.equal(currentStreak(sessions, '2026-03-17'), 2);
});

test('Serie: Lücke bis gestern → 0', () => {
  const sessions = [daily('2026-03-14'), daily('2026-03-15')];
  assert.equal(currentStreak(sessions, '2026-03-17'), 0);
});

test('längste Serie über eine Lücke hinweg', () => {
  const sessions = [
    daily('2026-03-01'), daily('2026-03-02'),
    daily('2026-03-05'), daily('2026-03-06'), daily('2026-03-07')
  ];
  assert.equal(longestStreak(sessions), 3);
  assert.equal(longestStreak([]), 0);
});

test('nicht geschaffte Tages-Session und Spiel-Session zählen nicht', () => {
  const sessions = [daily('2026-03-17', false), { kind: 'game', day: '2026-03-16', completed: true }];
  assert.equal(currentStreak(sessions, '2026-03-17'), 0);
  assert.equal(isDailyDoneToday(sessions, '2026-03-17'), false);
  assert.equal(isDailyDoneToday([daily('2026-03-17')], '2026-03-17'), true);
});

test('Trainingstage zählt verschiedene Tage', () => {
  assert.equal(trainingDays([{ day: 'a' }, { day: 'a' }, { day: 'b' }]), 2);
});

test('Trainingstage ignoriert Aufnahmen des Gasts', () => {
  assert.equal(trainingDays([{ day: 'a', player: 0 }, { day: 'b', player: 1 }, { day: 'c' }]), 2);
});
