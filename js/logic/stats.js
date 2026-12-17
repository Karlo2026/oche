import { addDays, weekStart } from './dates.js';

/**
 * Verhältnis oder null bei Nenner 0.
 * @param {number} numerator Zähler.
 * @param {number} denominator Nenner.
 * @returns {number|null} Wert zwischen 0 und 1 oder null.
 */
function ratio(numerator, denominator) {
  return denominator === 0 ? null : numerator / denominator;
}

/**
 * Ist das Ziel ein Doppel (D1–D20 oder Bullseye)?
 * @param {string|null} target Zielcode.
 * @returns {boolean} true bei Doppel-Ziel.
 */
function isDoubleTarget(target) {
  return typeof target === 'string' && target[0] === 'D';
}

/**
 * Trefferzähler für Singles, Doubles oder Triples.
 * @param {object[]} darts Alle Darts.
 * @param {string} letter `S`, `D` oder `T`.
 * @returns {{hits: number, attempts: number, rate: number|null}} Zähler und Quote.
 */
function accuracy(darts, letter) {
  const own = darts.filter((dart) => typeof dart.target === 'string' && dart.target[0] === letter);
  const hits = own.filter((dart) => dart.hit === true).length;
  return { hits, attempts: own.length, rate: ratio(hits, own.length) };
}

/**
 * Berechnet alle Kennzahlen aus den Aufnahmen von „Ich“ (Spieler 0).
 * @param {object[]} allVisits Alle Aufnahmen; Aufnahmen anderer Spieler werden ignoriert.
 * @returns {{average: number|null, checkoutRate: number|null, doubleRate: number|null, hitRate: number|null, totalDarts: number, singles: object, doubles: object, triples: object}} Kennzahlen.
 */
export function computeStats(allVisits) {
  const visits = allVisits.filter((visit) => (visit.player ?? 0) === 0);
  const scoring = visits.filter((visit) => visit.context === 'scoring' || visit.context === 'x01');
  const scoringDarts = scoring.reduce((sum, visit) => sum + visit.dartsThrown, 0);
  const scoringTotal = scoring.reduce((sum, visit) => sum + visit.total, 0);

  const attempts = visits.filter((visit) => visit.checkoutAttempt === true);
  const checkouts = attempts.filter((visit) => visit.checkout === true);

  let doubleHits = 0;
  let doubleTries = 0;
  for (const visit of visits) {
    if (visit.inputMode === 'sum' && visit.checkoutAttempt === true) {
      if (visit.checkout) doubleHits += 1;
      doubleTries += visit.doubleAttempts;
    } else if (visit.inputMode === 'darts' || visit.inputMode === 'hits') {
      const doubles = visit.darts.filter((dart) => isDoubleTarget(dart.target));
      doubleHits += doubles.filter((dart) => dart.hit === true).length;
      doubleTries += doubles.length;
    }
  }

  const darts = visits.flatMap((visit) => visit.darts);
  const judged = darts.filter((dart) => dart.hit !== null);

  return {
    average: ratio(scoringTotal * 3, scoringDarts),
    checkoutRate: ratio(checkouts.length, attempts.length),
    doubleRate: ratio(doubleHits, doubleTries),
    hitRate: ratio(judged.filter((dart) => dart.hit === true).length, judged.length),
    totalDarts: visits.reduce((sum, visit) => sum + visit.dartsThrown, 0),
    singles: accuracy(darts, 'S'),
    doubles: accuracy(darts, 'D'),
    triples: accuracy(darts, 'T')
  };
}

/**
 * Durchschnitt und Trefferquote je Woche.
 * @param {object[]} visits Alle Aufnahmen.
 * @param {string} today Heutiger Tag als `YYYY-MM-DD`.
 * @param {number} [weeks] Anzahl Wochen (die letzte ist die Woche von `today`).
 * @returns {Array<{weekStart: string, average: number|null, hitRate: number|null}>} Wochen, älteste zuerst.
 */
export function weeklyStats(visits, today, weeks = 8) {
  const current = weekStart(today);
  return Array.from({ length: weeks }, (_, i) => {
    const start = addDays(current, -7 * (weeks - 1 - i));
    const { average, hitRate } = computeStats(visits.filter((visit) => weekStart(visit.day) === start));
    return { weekStart: start, average, hitRate };
  });
}
