import { BOGEY_THREE_DARTS, targetLabel } from './darts.js';
import { fnv1a, mulberry32, pick } from './random.js';

/**
 * Formatiert einen Durchschnitt mit einer Nachkommastelle und Komma.
 * @param {number} value Durchschnitt.
 * @returns {string} Text, z. B. „52,8“.
 */
export function formatAverage(value) {
  return value.toFixed(1).replace('.', ',');
}

/**
 * Baut einen Status (noch nicht fertig) mit den Standardwerten.
 * @param {object} fields Überschriebene Felder.
 * @returns {object} Status.
 */
function status(fields) {
  return {
    done: false,
    success: false,
    progressText: '',
    target: null,
    rest: null,
    result: null,
    resultText: '',
    ...fields
  };
}

/**
 * Summe der geworfenen Darts aller Aufnahmen.
 * @param {object[]} visits Aufnahmen.
 * @returns {number} Anzahl Darts.
 */
function countDarts(visits) {
  return visits.reduce((sum, visit) => sum + visit.dartsThrown, 0);
}

/**
 * Anzahl Darts mit `hit === true`.
 * @param {object[]} visits Aufnahmen.
 * @returns {number} Anzahl Treffer.
 */
function countHits(visits) {
  return visits.reduce((sum, visit) => sum + visit.darts.filter((dart) => dart.hit === true).length, 0);
}

/**
 * Zielfolge für Around the Clock.
 * @param {'all'|'doubles'|'triples'} variant Variante.
 * @returns {string[]} Zielcodes in Reihenfolge.
 */
function atcSequence(variant) {
  const numbers = Array.from({ length: 20 }, (_, i) => i + 1);
  if (variant === 'doubles') return [...numbers.map((n) => `D${n}`), 'DB'];
  if (variant === 'triples') return numbers.map((n) => `T${n}`);
  return [...numbers.map((n) => `N${n}`), 'B'];
}

/**
 * Durchschnitt pro drei Darts.
 * @param {object[]} visits Aufnahmen.
 * @returns {number|null} Durchschnitt oder null ohne Darts.
 */
function averageOf(visits) {
  const darts = countDarts(visits);
  if (darts === 0) return null;
  return (visits.reduce((sum, visit) => sum + visit.total, 0) / darts) * 3;
}

const hitTarget = {
  id: 'hit-target',
  context: 'target',
  inputModes: ['hits'],
  title: (params) => `Triff ${params.count}× ${targetLabel(params.target)}`,
  evaluate(params, visits) {
    const hits = countHits(visits);
    const darts = countDarts(visits);
    const done = hits >= params.count;
    return status({
      done,
      success: done,
      progressText: `${hits} / ${params.count} Treffer · ${darts} Darts`,
      target: params.target,
      result: done ? darts : null,
      resultText: done ? `Geschafft mit ${darts} Darts` : ''
    });
  }
};

const minVisit = {
  id: 'min-visit',
  context: 'scoring',
  inputModes: ['sum', 'darts'],
  title: (params) => `Wirf mindestens ${params.min} Punkte in einer Aufnahme`,
  evaluate(params, visits) {
    const index = visits.findIndex((visit) => visit.total >= params.min);
    const done = index !== -1;
    const used = done ? visits.slice(0, index + 1) : visits;
    const best = used.length ? Math.max(...used.map((visit) => visit.total)) : '–';
    return status({
      done,
      success: done,
      progressText: `Aufnahmen: ${used.length} · Beste: ${best}`,
      result: done ? used.length : null,
      resultText: done ? `Geschafft in Aufnahme ${used.length}` : ''
    });
  }
};

const streakVisits = {
  id: 'streak-visits',
  context: 'scoring',
  inputModes: ['sum', 'darts'],
  title: (params) => `Wirf ${params.count}-mal hintereinander mindestens ${params.min} Punkte`,
  evaluate(params, visits) {
    let streak = 0;
    let used = 0;
    for (const visit of visits) {
      used++;
      streak = visit.total >= params.min ? streak + 1 : 0;
      if (streak >= params.count) break;
    }
    const done = streak >= params.count;
    return status({
      done,
      success: done,
      progressText: `In Folge: ${streak} / ${params.count} · Aufnahmen: ${used}`,
      result: done ? used : null,
      resultText: done ? `Geschafft nach ${used} Aufnahmen` : ''
    });
  }
};

const checkout = {
  id: 'checkout',
  context: 'checkout',
  inputModes: ['sum', 'darts'],
  title: (params) => `Checke ${params.rest} aus`,
  evaluate(params, visits) {
    const index = visits.findIndex((visit) => visit.checkout === true);
    const done = index !== -1;
    const attempts = done ? index + 1 : visits.length;
    return status({
      done,
      success: done,
      progressText: done ? `Rest ${params.rest} · Versuch ${attempts}` : `Rest ${params.rest} · Versuch ${attempts + 1}`,
      rest: params.rest,
      result: done ? attempts : null,
      resultText: done ? `Ausgecheckt im ${attempts}. Versuch` : ''
    });
  }
};

const atc = {
  id: 'atc',
  context: 'target',
  inputModes: ['hits'],
  title: () => 'Around the Clock',
  evaluate(params, visits) {
    const sequence = atcSequence(params.variant);
    const hits = countHits(visits);
    const darts = countDarts(visits);
    const done = hits >= sequence.length;
    const shown = sequence[Math.min(hits, sequence.length - 1)];
    return status({
      done,
      success: done,
      progressText: `Ziel: ${targetLabel(shown)} · Darts: ${darts}`,
      target: done ? null : sequence[hits],
      result: done ? darts : null,
      resultText: done ? `Geschafft mit ${darts} Darts` : ''
    });
  }
};

const score = {
  id: 'score',
  context: 'scoring',
  inputModes: ['sum', 'darts'],
  title: () => 'Score-Training',
  evaluate(params, visits) {
    const done = visits.length >= params.visits;
    const average = averageOf(visits);
    const shown = average === null ? '–' : formatAverage(average);
    const number = done ? visits.length : visits.length + 1;
    return status({
      done,
      success: done,
      progressText: `Aufnahme ${number} von ${params.visits} · Schnitt ${shown}`,
      result: done ? average : null,
      resultText: done ? `Durchschnitt ${shown}` : ''
    });
  }
};

const randomCheckout = {
  id: 'random-checkout',
  context: 'checkout',
  inputModes: ['sum', 'darts'],
  title: () => 'Zufalls-Checkout',
  evaluate(params, visits) {
    const done = visits.length >= 10;
    const count = visits.filter((visit) => visit.checkout === true).length;
    const rest = done ? null : params.rests[visits.length];
    return status({
      done,
      success: done,
      progressText: done ? `Ausgecheckt: ${count}` : `Rest ${rest} · Aufgabe ${visits.length + 1} von 10 · Ausgecheckt: ${count}`,
      rest,
      result: done ? count : null,
      resultText: done ? `${count} von 10 ausgecheckt` : ''
    });
  }
};

export const MODES = {
  'hit-target': hitTarget,
  'min-visit': minVisit,
  'streak-visits': streakVisits,
  checkout,
  atc,
  score,
  'random-checkout': randomCheckout
};

/**
 * Erzeugt die 10 Reste für den Zufalls-Checkout.
 * @param {string} seedText Startwert als Text (ISO-Startzeit der Session).
 * @returns {number[]} 10 Reste zwischen 2 und 170 ohne Drei-Dart-Bogeys.
 */
export function createRandomRests(seedText) {
  const rng = mulberry32(fnv1a(seedText));
  const candidates = [];
  for (let rest = 2; rest <= 170; rest++) {
    if (!BOGEY_THREE_DARTS.includes(rest)) candidates.push(rest);
  }
  return Array.from({ length: 10 }, () => pick(candidates, rng));
}
