import { BOGEY_THREE_DARTS, targetLabel } from './darts.js';
import { fnv1a, mulberry32, pick } from './random.js';

export const PLAYER_NAMES = ['Ich', 'Gast'];
export const CRICKET_NUMBERS = [20, 19, 18, 17, 16, 15, 25];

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
    player: null,
    board: null,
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

/**
 * Durchschnitt pro drei Darts eines Spielers in X01.
 * @param {number} total Summe der Punkte.
 * @param {number} darts Summe der Darts.
 * @returns {number|null} Durchschnitt oder null ohne Darts.
 */
function perThree(total, darts) {
  return darts === 0 ? null : (total / darts) * 3;
}

/**
 * Gegner einer X01-Session.
 * @param {{opponent?: string, players?: number}} params Parameter der Session.
 * @returns {'none'|'guest'|'bot'|'dynamic'} Gegner; fehlt das Feld: `'guest'` bei `players` 2, sonst `'none'`.
 */
export function x01Opponent(params) {
  if (params.opponent !== undefined) return params.opponent;
  return params.players === 2 ? 'guest' : 'none';
}

/**
 * Namen der Spieler einer X01-Session.
 * @param {{opponent?: string, players?: number, botLevel?: number|null}} params Parameter der Session.
 * @returns {string[]} Namen von Spieler 0 und 1.
 */
export function playerNames(params) {
  const opponent = x01Opponent(params);
  if (opponent === 'bot') return ['Ich', `Bot ${params.botLevel}`];
  if (opponent === 'dynamic') return ['Ich', 'Dyn. Bot'];
  return PLAYER_NAMES;
}

const x01 = {
  id: 'x01',
  context: 'x01',
  inputModes: ['sum', 'darts'],
  title: () => 'X01',
  evaluate(params, visits) {
    const { start, legsToWin, players } = params;
    const firstPlayer = params.firstPlayer ?? 0;
    const names = playerNames(params);
    const rests = [start, start];
    const legsWon = [0, 0];
    const dartsInLeg = [0, 0];
    const totals = [0, 0];
    const dartsAll = [0, 0];
    let leg = 0;
    let player = firstPlayer % players;
    let winner = null;
    for (const visit of visits) {
      const p = player;
      dartsInLeg[p] += visit.dartsThrown;
      dartsAll[p] += visit.dartsThrown;
      totals[p] += visit.bust ? 0 : visit.total;
      if (!visit.bust) rests[p] -= visit.total;
      if (visit.checkout) {
        legsWon[p] += 1;
        if (legsWon[p] >= legsToWin) {
          winner = p;
          break;
        }
        leg += 1;
        rests[0] = start;
        rests[1] = start;
        dartsInLeg[0] = 0;
        dartsInLeg[1] = 0;
        player = (firstPlayer + leg) % players;
      } else {
        player = players === 2 ? 1 - p : 0;
      }
    }
    const done = winner !== null;
    const averages = [perThree(totals[0], dartsAll[0]), perThree(totals[1], dartsAll[1])];
    const board = { start, legsToWin, players, leg, legsWon: [...legsWon], rests: [...rests], dartsInLeg: [...dartsInLeg], averages };
    const progressText = players === 1
      ? `Leg ${leg + 1} · Rest ${rests[player]} · ${dartsInLeg[player]} Darts`
      : `Leg ${leg + 1} · ${names[player]} wirft`;
    const base = { done, progressText, rest: done ? null : rests[player], player, board };
    if (!done) return status(base);
    const darts = dartsAll[0] + dartsAll[1];
    if (players === 1) {
      return status({
        ...base, success: true, result: darts,
        resultText: legsToWin === 1 ? `${start} in ${darts} Darts` : `${legsToWin} Legs in ${darts} Darts`
      });
    }
    const won = winner === 0;
    return status({
      ...base, success: won, result: legsWon[0],
      resultText: `${won ? 'Gewonnen' : 'Verloren'} ${legsWon[0]}:${legsWon[1]}`
    });
  }
};

const cricket = {
  id: 'cricket',
  context: 'cricket',
  inputModes: ['cricket'],
  title: () => 'Cricket',
  evaluate(params, visits) {
    const { players } = params;
    const marks = [Array(7).fill(0), Array(7).fill(0)];
    const points = [0, 0];
    let darts = 0;
    let winner = null;
    let player = 0;
    let dartsInVisit = 0;
    const closed = (p) => marks[p].every((count) => count >= 3);
    for (let v = 0; v < visits.length && winner === null; v++) {
      const p = players === 2 ? v % 2 : 0;
      const visit = visits[v];
      for (const dart of visit.darts) {
        darts += 1;
        const index = CRICKET_NUMBERS.indexOf(dart.segment);
        if (index !== -1 && dart.multiplier > 0) {
          const count = dart.segment === 25 ? (dart.multiplier === 2 ? 2 : 1) : dart.multiplier;
          for (let i = 0; i < count; i++) {
            if (marks[p][index] < 3) marks[p][index] += 1;
            else if (players === 2 && marks[1 - p][index] < 3) points[p] += dart.segment;
          }
        }
        if (players === 1) {
          if (closed(0)) winner = 0;
        } else if (closed(p) && points[p] >= points[1 - p]) {
          winner = p;
        }
        if (winner !== null) break;
      }
      const complete = visit.darts.length === 3;
      dartsInVisit = complete ? 0 : visit.darts.length;
      player = players === 2 ? (complete ? 1 - p : p) : 0;
    }
    const done = winner !== null;
    const open = marks[0].filter((count) => count < 3).length;
    const board = { players, marks: marks.map((row) => [...row]), points: [...points], dartsInVisit };
    const progressText = players === 1
      ? `${darts} Darts · offen: ${open}`
      : `${PLAYER_NAMES[player]} wirft · ${points[0]}:${points[1]}`;
    const base = { done, progressText, player, board };
    if (!done) return status(base);
    if (players === 1) {
      return status({ ...base, success: true, result: darts, resultText: `Alles zu in ${darts} Darts` });
    }
    const won = winner === 0;
    return status({
      ...base, success: won, result: won ? 1 : 0,
      resultText: `${won ? 'Gewonnen' : 'Verloren'} ${points[0]}:${points[1]}`
    });
  }
};

const bobs = {
  id: 'bobs',
  context: 'target',
  inputModes: ['hits'],
  title: () => "Bob's 27",
  evaluate(params, visits) {
    let score = 27;
    let rounds = 0;
    let crashed = false;
    for (const visit of visits) {
      if (visit.darts.length < 3) break;
      const value = rounds < 20 ? 2 * (rounds + 1) : 50;
      const hits = visit.darts.filter((dart) => dart.hit === true).length;
      score += hits > 0 ? hits * value : -value;
      rounds += 1;
      if (score <= 0) {
        crashed = true;
        break;
      }
      if (rounds === 21) break;
    }
    const done = crashed || rounds === 21;
    const round = done ? rounds : rounds + 1;
    const target = round <= 20 ? `D${round}` : 'DB';
    const base = {
      done,
      progressText: `Ziel: ${targetLabel(target)} · Stand ${score} · Runde ${round} von 21`,
      target: done ? null : target,
      board: { score, round }
    };
    if (!done) return status(base);
    const success = !crashed;
    return status({
      ...base, success, result: score,
      resultText: success ? `Endstand ${score}` : `Abgestürzt in Runde ${rounds}`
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
  'random-checkout': randomCheckout,
  x01,
  cricket,
  bobs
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
