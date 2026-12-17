import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODES, createRandomRests } from '../js/logic/modes.js';
import { BOGEY_THREE_DARTS } from '../js/logic/darts.js';

/** Aufnahme mit Pfeilen im Modus „hits“ aus einer Liste von Treffer-Werten. */
function hitVisit(hits) {
  return {
    inputMode: 'hits', context: 'target', total: null, dartsThrown: hits.length,
    darts: hits.map((hit) => ({ target: 'X', segment: null, multiplier: null, points: null, hit })),
    bust: false, checkout: false
  };
}

/** Aufnahmen aus lauter Treffern bzw. Fehlwürfen; Gruppen zu je 3 Darts. */
function hitVisits(hits) {
  const visits = [];
  for (let i = 0; i < hits.length; i += 3) visits.push(hitVisit(hits.slice(i, i + 3)));
  return visits;
}

function sumVisit(total, extra = {}) {
  return { inputMode: 'sum', context: 'scoring', total, dartsThrown: 3, darts: [], bust: false, checkout: false, ...extra };
}

test('hit-target: 6 Treffer in 8 Darts', () => {
  const hits = [true, false, true, true, false, true, true, true];
  const status = MODES['hit-target'].evaluate({ target: 'T20', count: 6 }, hitVisits(hits));
  assert.equal(status.done, true);
  assert.equal(status.success, true);
  assert.equal(status.result, 8);
  assert.equal(status.resultText, 'Geschafft mit 8 Darts');
});

test('hit-target: Fortschritt und Ziel', () => {
  const status = MODES['hit-target'].evaluate({ target: 'T20', count: 6 }, hitVisits([true, false]));
  assert.equal(status.done, false);
  assert.equal(status.target, 'T20');
  assert.equal(status.progressText, '1 / 6 Treffer · 2 Darts');
});

test('min-visit: Summen 45, 60 bei Minimum 60 → fertig in Aufnahme 2', () => {
  const status = MODES['min-visit'].evaluate({ min: 60 }, [sumVisit(45), sumVisit(60)]);
  assert.equal(status.done, true);
  assert.equal(status.result, 2);
  assert.equal(status.resultText, 'Geschafft in Aufnahme 2');
});

test('min-visit: Fortschrittstext ohne Aufnahmen', () => {
  const status = MODES['min-visit'].evaluate({ min: 60 }, []);
  assert.equal(status.progressText, 'Aufnahmen: 0 · Beste: –');
});

test('streak-visits: 45, 50, 20, 41, 60, 80 bei 41 / 3 → Ergebnis 6', () => {
  const visits = [45, 50, 20, 41, 60, 80].map((total) => sumVisit(total));
  const status = MODES['streak-visits'].evaluate({ min: 41, count: 3 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.result, 6);
  assert.equal(status.resultText, 'Geschafft nach 6 Aufnahmen');
});

test('checkout: false, false, true → Ergebnis 3', () => {
  const visits = [false, false, true].map((checkout) => sumVisit(0, { checkout, context: 'checkout' }));
  const status = MODES.checkout.evaluate({ rest: 32 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.result, 3);
  assert.equal(status.resultText, 'Ausgecheckt im 3. Versuch');
  assert.equal(status.rest, 32);
});

test('checkout: laufender Versuch', () => {
  const status = MODES.checkout.evaluate({ rest: 32 }, [sumVisit(0, { checkout: false })]);
  assert.equal(status.progressText, 'Rest 32 · Versuch 2');
});

test('atc triples: 20 Treffer → fertig', () => {
  const status = MODES.atc.evaluate({ variant: 'triples' }, hitVisits(Array(20).fill(true)));
  assert.equal(status.done, true);
  assert.equal(status.success, true);
});

test('atc triples: 19 Treffer → Ziel T20', () => {
  const status = MODES.atc.evaluate({ variant: 'triples' }, hitVisits(Array(19).fill(true)));
  assert.equal(status.done, false);
  assert.equal(status.target, 'T20');
});

test('atc all: nach 20 Treffern ist das Ziel B', () => {
  const status = MODES.atc.evaluate({ variant: 'all' }, hitVisits(Array(20).fill(true)));
  assert.equal(status.done, false);
  assert.equal(status.target, 'B');
});

test('atc doubles: Reihenfolge beginnt bei D1 und endet bei DB', () => {
  assert.equal(MODES.atc.evaluate({ variant: 'doubles' }, []).target, 'D1');
  assert.equal(MODES.atc.evaluate({ variant: 'doubles' }, hitVisits(Array(20).fill(true))).target, 'DB');
});

test('score: 10 Aufnahmen à 60 → Durchschnitt 60,0', () => {
  const visits = Array.from({ length: 10 }, () => sumVisit(60));
  const status = MODES.score.evaluate({ target: 'T20', visits: 10 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.result, 60);
  assert.equal(status.resultText, 'Durchschnitt 60,0');
});

test('score: Fortschritt zeigt Strich ohne Aufnahmen', () => {
  const status = MODES.score.evaluate({ target: 'T20', visits: 10 }, []);
  assert.equal(status.progressText, 'Aufnahme 1 von 10 · Schnitt –');
});

test('random-checkout: createRandomRests', () => {
  const rests = createRandomRests('x');
  assert.equal(rests.length, 10);
  for (const rest of rests) {
    assert.ok(rest >= 2 && rest <= 170);
    assert.ok(!BOGEY_THREE_DARTS.includes(rest));
  }
  assert.deepEqual(createRandomRests('x'), rests);
});

test('random-checkout: Rest folgt der Aufgabe, fertig nach 10', () => {
  const params = { rests: createRandomRests('y') };
  const visits = Array.from({ length: 10 }, (_, i) => sumVisit(0, { checkout: i < 4, context: 'checkout' }));
  assert.equal(MODES['random-checkout'].evaluate(params, visits.slice(0, 2)).rest, params.rests[2]);
  const status = MODES['random-checkout'].evaluate(params, visits);
  assert.equal(status.done, true);
  assert.equal(status.rest, null);
  assert.equal(status.result, 4);
  assert.equal(status.resultText, '4 von 10 ausgecheckt');
});

test('Titel der Modi', () => {
  assert.equal(MODES['hit-target'].title({ target: 'D16', count: 5 }), 'Triff 5× Doppel 16');
  assert.equal(MODES.checkout.title({ rest: 40 }), 'Checke 40 aus');
});
