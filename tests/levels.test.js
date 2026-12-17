import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, LEVEL_COUNT, levelInfo, currentLevel, completedLevels, isUnlocked } from '../js/logic/levels.js';
import { canCheckout } from '../js/logic/darts.js';

const level = (n, completed = true) => ({ kind: 'level', completed, params: { level: n } });

test('Summe der Kapitelgrößen ist 500', () => {
  assert.equal(CHAPTERS.reduce((sum, chapter) => sum + chapter.size, 0), 500);
});

test('Kapitelgrenzen', () => {
  assert.equal(levelInfo(1).chapter, 1);
  assert.equal(levelInfo(20).chapter, 1);
  const l21 = levelInfo(21);
  assert.equal(l21.chapter, 2);
  assert.equal(l21.indexInChapter, 1);
  const l425 = levelInfo(425);
  assert.equal(l425.chapter, 10);
  assert.equal(l425.indexInChapter, 65);
  const l426 = levelInfo(426);
  assert.equal(l426.chapter, 11);
  assert.equal(l426.indexInChapter, 1);
  const l500 = levelInfo(500);
  assert.equal(l500.chapter, 11);
  assert.equal(l500.indexInChapter, 75);
});

test('Modus-Rotation', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => levelInfo(n).mode), ['hit-target', 'min-visit', 'checkout', 'streak-visits', 'hit-target']);
});

test('alle 500 Level: Parameter aus der Kapiteltabelle, Checkouts möglich, deterministisch', () => {
  for (let n = 1; n <= LEVEL_COUNT; n++) {
    const info = levelInfo(n);
    assert.deepEqual(info, levelInfo(n));
    assert.equal(info.params.level, n);
    if (info.mode === 'checkout') assert.ok(canCheckout(info.params.rest, 3), `Level ${n}`);
  }
});

test('Parameter einzelner Kapitel', () => {
  assert.deepEqual(levelInfo(2).params, { min: 26, level: 2 });
  assert.deepEqual(levelInfo(4).params, { min: 20, count: 2, level: 4 });
  assert.equal(levelInfo(1).params.count, 5);
  for (let n = 426; n <= 500; n++) {
    const info = levelInfo(n);
    if (info.mode === 'hit-target') assert.ok(['T20', 'T19'].includes(info.params.target));
    if (info.mode === 'streak-visits') assert.deepEqual([info.params.min, info.params.count], [64, 9]);
  }
});

test('Kapitel 11 hat genau die Reste 161, 164, 167, 170', () => {
  const rests = new Set();
  for (let n = 426; n <= 500; n++) {
    const info = levelInfo(n);
    if (info.mode === 'checkout') rests.add(info.params.rest);
  }
  assert.deepEqual([...rests].sort((a, b) => a - b), [161, 164, 167, 170]);
});

test('currentLevel', () => {
  assert.equal(currentLevel([]), 1);
  assert.equal(currentLevel([level(1), level(2), level(4)]), 3);
  assert.equal(currentLevel([level(1, false)]), 1);
  assert.equal(currentLevel([{ kind: 'daily', completed: true, params: {} }]), 1);
  assert.deepEqual([...completedLevels([level(1), level(2, false)])], [1]);
});

test('isUnlocked', () => {
  const sessions = [level(1), level(2)];
  assert.equal(isUnlocked(3, sessions), true);
  assert.equal(isUnlocked(4, sessions), false);
});
