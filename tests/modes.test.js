import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODES, createRandomRests, playerNames, x01Opponent } from '../js/logic/modes.js';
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

/** Aufnahme für X01: Summe, optional Checkout oder Bust. */
function x01Visit(total, extra = {}) {
  return { inputMode: 'sum', context: 'x01', total, dartsThrown: 3, darts: [], bust: false, checkout: false, ...extra };
}

/** Aufnahme für Cricket aus Kurzschreibweisen [Segment, Multiplikator]. */
function cricketVisit(...darts) {
  return {
    inputMode: 'cricket', context: 'cricket', total: null, dartsThrown: darts.length, bust: false, checkout: false,
    darts: darts.map(([segment, multiplier]) => ({ target: null, segment, multiplier, points: null, hit: null }))
  };
}

test('x01 allein: 501 in 9 Darts', () => {
  const visits = [x01Visit(180), x01Visit(180), x01Visit(141, { checkout: true })];
  const status = MODES.x01.evaluate({ start: 501, legsToWin: 1, players: 1 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.success, true);
  assert.equal(status.result, 9);
  assert.equal(status.resultText, '501 in 9 Darts');
});

test('x01: Bust lässt den Rest unverändert', () => {
  const params = { start: 301, legsToWin: 1, players: 1 };
  const before = MODES.x01.evaluate(params, [x01Visit(180), x01Visit(89)]);
  assert.equal(before.rest, 32);
  const after = MODES.x01.evaluate(params, [x01Visit(180), x01Visit(89), x01Visit(0, { bust: true })]);
  assert.equal(after.rest, 32);
  assert.equal(after.progressText, 'Leg 1 · Rest 32 · 9 Darts');
});

test('x01 zu zweit: Ich gewinnt 1:0', () => {
  const visits = [x01Visit(100), x01Visit(60), x01Visit(100), x01Visit(60), x01Visit(101, { checkout: true })];
  const status = MODES.x01.evaluate({ start: 301, legsToWin: 1, players: 2 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.success, true);
  assert.equal(status.resultText, 'Gewonnen 1:0');
});

test('x01 zu zweit: Gast gewinnt, Verloren', () => {
  const visits = [x01Visit(60), x01Visit(100), x01Visit(60), x01Visit(100), x01Visit(60), x01Visit(101, { checkout: true })];
  const status = MODES.x01.evaluate({ start: 301, legsToWin: 1, players: 2 }, visits);
  assert.equal(status.success, false);
  assert.equal(status.resultText, 'Verloren 0:1');
});

test('x01 Best of 3: Leg 2 beginnt Spieler 1', () => {
  const params = { start: 101, legsToWin: 2, players: 2 };
  const first = MODES.x01.evaluate(params, [x01Visit(101, { checkout: true })]);
  assert.equal(first.done, false);
  assert.equal(first.player, 1);
  assert.equal(first.board.leg, 1);
  assert.deepEqual(first.board.legsWon, [1, 0]);
  assert.deepEqual(first.board.rests, [101, 101]);
  assert.equal(first.progressText, 'Leg 2 · Gast wirft');
});

test('cricket allein: alles zu nach 8 Darts', () => {
  const visits = [
    cricketVisit([20, 3], [19, 3], [18, 3]),
    cricketVisit([17, 3], [16, 3], [15, 3]),
    cricketVisit([25, 2], [25, 1])
  ];
  const status = MODES.cricket.evaluate({ players: 1 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.result, 8);
  assert.equal(status.resultText, 'Alles zu in 8 Darts');
});

test('cricket zu zweit: Punkte und Spielerwechsel', () => {
  const status = MODES.cricket.evaluate({ players: 2 }, [cricketVisit([20, 3], [20, 3], [0, 0])]);
  assert.deepEqual(status.board.points, [60, 0]);
  assert.equal(status.player, 1);
  assert.equal(status.progressText, 'Gast wirft · 60:0');
});

test('cricket zu zweit: alles zu, aber weniger Punkte → nicht fertig', () => {
  const miss = cricketVisit([0, 0], [0, 0], [0, 0]);
  const visits = [
    miss,
    cricketVisit([20, 3], [20, 3], [20, 3]),
    cricketVisit([20, 3], [19, 3], [18, 3]),
    miss,
    cricketVisit([17, 3], [16, 3], [15, 3]),
    miss,
    cricketVisit([25, 2], [25, 1])
  ];
  const status = MODES.cricket.evaluate({ players: 2 }, visits);
  assert.equal(status.done, false);
  assert.equal(status.board.points[1], 120);
});

test('cricket zu zweit: Sieg mit mindestens gleich vielen Punkten', () => {
  const visits = [
    cricketVisit([20, 3], [19, 3], [18, 3]),
    cricketVisit([0, 0], [0, 0], [0, 0]),
    cricketVisit([17, 3], [16, 3], [15, 3]),
    cricketVisit([0, 0], [0, 0], [0, 0]),
    cricketVisit([25, 2], [25, 1])
  ];
  const status = MODES.cricket.evaluate({ players: 2 }, visits);
  assert.equal(status.done, true);
  assert.equal(status.success, true);
  assert.equal(status.resultText, 'Gewonnen 0:0');
});

/** Treffer-Aufnahme für Bob's 27 mit gegebener Trefferzahl. */
function bobsVisit(hits, darts = 3) {
  return hitVisit(Array.from({ length: darts }, (_, i) => i < hits));
}

test("bobs: 21 Runden mit je 1 Treffer → 497", () => {
  const status = MODES.bobs.evaluate({}, Array.from({ length: 21 }, () => bobsVisit(1)));
  assert.equal(status.done, true);
  assert.equal(status.success, true);
  assert.equal(status.result, 497);
  assert.equal(status.resultText, 'Endstand 497');
});

test("bobs: 5 Runden ohne Treffer → abgestürzt", () => {
  const status = MODES.bobs.evaluate({}, Array.from({ length: 5 }, () => bobsVisit(0)));
  assert.equal(status.done, true);
  assert.equal(status.success, false);
  assert.equal(status.result, -3);
  assert.equal(status.resultText, 'Abgestürzt in Runde 5');
});

test("bobs: Aufnahme mit 2 Darts zählt noch nicht als Runde", () => {
  const status = MODES.bobs.evaluate({}, [bobsVisit(1), bobsVisit(1, 2)]);
  assert.equal(status.target, 'D2');
  assert.equal(status.board.round, 2);
  assert.equal(status.board.score, 29);
  assert.equal(status.progressText, 'Ziel: Doppel 2 · Stand 29 · Runde 2 von 21');
});

test('x01Opponent: Standard aus players, sonst das Feld', () => {
  assert.equal(x01Opponent({ players: 2 }), 'guest');
  assert.equal(x01Opponent({ players: 1 }), 'none');
  assert.equal(x01Opponent({ players: 2, opponent: 'bot' }), 'bot');
});

test('playerNames: Bot, dynamischer Bot und Gast', () => {
  assert.deepEqual(playerNames({ opponent: 'bot', botLevel: 7, players: 2 }), ['Ich', 'Bot 7']);
  assert.deepEqual(playerNames({ opponent: 'dynamic', players: 2 }), ['Ich', 'Dyn. Bot']);
  assert.deepEqual(playerNames({ players: 2 }), ['Ich', 'Gast']);
});

test('x01 mit firstPlayer 1: Spieler 1 beginnt Leg 1, Spieler 0 Leg 2', () => {
  const params = { start: 501, legsToWin: 2, players: 2, firstPlayer: 1 };
  assert.equal(MODES.x01.evaluate(params, []).player, 1);
  const after = MODES.x01.evaluate(params, [x01Visit(501, { checkout: true })]);
  assert.equal(after.player, 0);
});
