import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fnv1a, mulberry32 } from '../js/logic/random.js';

test('fnv1a ist deterministisch', () => {
  assert.equal(fnv1a('oche'), fnv1a('oche'));
  assert.notEqual(fnv1a('oche'), fnv1a('Oche'));
});

test('fnv1a des leeren Textes', () => {
  assert.equal(fnv1a(''), 2166136261);
});

test('mulberry32 liefert gleiche Folge bei gleichem Startwert', () => {
  const a = mulberry32(42);
  const b = mulberry32(42);
  for (let i = 0; i < 20; i++) assert.equal(a(), b());
});

test('mulberry32 liefert Werte in [0, 1)', () => {
  const next = mulberry32(7);
  for (let i = 0; i < 1000; i++) {
    const value = next();
    assert.ok(value >= 0 && value < 1);
  }
});
