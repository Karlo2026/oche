import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeMissions, TIERS } from '../js/logic/missions.js';

const dart = (target, hit) => ({ target, segment: null, multiplier: null, points: null, hit });
const hitsVisit = (darts, player = 0) => ({ inputMode: 'hits', context: 'target', total: null, dartsThrown: darts.length, darts, bust: false, checkout: false, player });
const find = (missions, id) => missions.find((mission) => mission.id === id);

test('48 Einträge, eindeutige ids, Reihenfolge nach Stufe', () => {
  const missions = computeMissions([], []);
  assert.equal(missions.length, 48);
  assert.equal(new Set(missions.map((m) => m.id)).size, 48);
  assert.deepEqual(missions.map((m) => m.tier).filter((tier, i) => i % 12 === 0), TIERS);
  assert.equal(missions[0].id, 'doubles-bronze');
  assert.equal(missions[12].id, 'doubles-silber');
  assert.equal(missions[11].id, 'bobs-bronze');
});

test('50 Doppeltreffer: Bronze erledigt, Silber nicht', () => {
  const visits = Array.from({ length: 17 }, () => hitsVisit([dart('D16', true), dart('D16', true), dart('D16', true)]));
  const missions = computeMissions([], visits);
  assert.equal(find(missions, 'doubles-bronze').value, 51);
  assert.equal(find(missions, 'doubles-bronze').done, true);
  assert.equal(find(missions, 'doubles-silber').done, false);
});

test('Titel mit Tausenderpunkt und Vorlagen', () => {
  const missions = computeMissions([], []);
  assert.equal(find(missions, 'darts-bronze').title, '1.000 Darts werfen');
  assert.equal(find(missions, 'max-bronze').title, '1× 180');
  assert.equal(find(missions, 'bobs-bronze').title, "Bob's 27 1× durchspielen");
  assert.equal(find(missions, 'streak-bronze').title, 'Serie von 7 Tagen');
});

test('Aufnahmen von Spieler 1 zählen nicht', () => {
  const guest = [dart('T20', true), dart('T20', true), dart('T20', true)];
  const missions = computeMissions([], [hitsVisit(guest, 1)]);
  assert.equal(find(missions, 'triples-bronze').value, 0);
  assert.equal(find(missions, 'darts-bronze').value, 0);
});

test('Summen-Checkouts, 180er und Legs', () => {
  const visits = [
    { inputMode: 'sum', context: 'checkout', total: 40, dartsThrown: 2, darts: [], checkout: true },
    { inputMode: 'sum', context: 'x01', total: 180, dartsThrown: 3, darts: [], checkout: false },
    { inputMode: 'sum', context: 'x01', total: 60, dartsThrown: 3, darts: [], checkout: true }
  ];
  const missions = computeMissions([], visits);
  assert.equal(find(missions, 'doubles-bronze').value, 2);
  assert.equal(find(missions, 'checkouts-bronze').value, 2);
  assert.equal(find(missions, 'max-bronze').value, 1);
  assert.equal(find(missions, 'max-bronze').done, true);
  assert.equal(find(missions, 'legs-bronze').value, 1);
  assert.equal(find(missions, 'tons-bronze').value, 1);
});

test('Sessions: Tageschallenge, Cricket, Bob\'s 27, Level', () => {
  const sessions = [
    { kind: 'daily', completed: true, day: '2026-01-01', params: {} },
    { kind: 'game', mode: 'cricket', completed: true, result: 1, params: {} },
    { kind: 'game', mode: 'cricket', completed: false, result: null, params: {} },
    { kind: 'game', mode: 'bobs', completed: true, result: 100, params: {} },
    { kind: 'level', completed: true, params: { level: 3 } }
  ];
  const missions = computeMissions(sessions, []);
  assert.equal(find(missions, 'daily-bronze').value, 1);
  assert.equal(find(missions, 'cricket-bronze').value, 1);
  assert.equal(find(missions, 'bobs-bronze').done, true);
  assert.equal(find(missions, 'levels-bronze').value, 1);
  assert.equal(find(missions, 'streak-bronze').value, 1);
});
