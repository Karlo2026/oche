import { arrow, el, linkButton, segment } from '../dom.js';
import { openSheet } from '../sheet.js';
import { sumPad } from '../pads/sum-pad.js';
import { dartsPad } from '../pads/darts-pad.js';
import { hitsPad } from '../pads/hits-pad.js';
import { cricketPad } from '../pads/cricket-pad.js';
import { fmtAverage } from '../format.js';
import { CRICKET_NUMBERS, MODES, PLAYER_NAMES, createRandomRests } from '../../logic/modes.js';
import { canCheckout, dartPoints, dartTargetForRest, evaluateCheckoutDarts, isHit, targetLabel } from '../../logic/darts.js';
import { CATEGORY_LABELS } from '../../logic/daily.js';
import { dayKey } from '../../logic/dates.js';
import { putSession, putVisit, deleteVisit } from '../../data/db.js';
import { saveSettings } from '../../data/settings.js';

const GAME_NAMES = {
  x01: 'X01', cricket: 'Cricket', bobs: "Bob's 27", atc: 'Around the Clock', score: 'Score-Training', 'random-checkout': 'Zufalls-Checkout'
};

/**
 * Legt eine neue Session an und speichert sie sofort.
 * @param {{kind: 'daily'|'game'|'level', mode: string, level: string|null, params: object}} options Art, Modus, Stufe und Parameter.
 * @returns {Promise<object>} Die gespeicherte Session.
 */
export async function createSession({ kind, mode, level, params }) {
  const now = new Date();
  const startedAt = now.toISOString();
  const session = {
    id: crypto.randomUUID(),
    kind,
    mode,
    level: kind === 'daily' ? level : null,
    params: mode === 'random-checkout' ? { ...params, rests: createRandomRests(startedAt) } : params,
    day: dayKey(now),
    startedAt,
    endedAt: null,
    completed: false,
    result: null
  };
  await putSession(session);
  return session;
}

/**
 * Kurzschreibweise eines Cricket-Darts, z. B. „T20“, „S19“, „DB“.
 * @param {{segment: number, multiplier: number}} dart Dart.
 * @returns {string} Kurztext.
 */
function cricketDartText(dart) {
  if (dart.segment === 0 || dart.multiplier === 0) return '0';
  if (dart.segment === 25) return dart.multiplier === 2 ? 'DB' : 'S25';
  return `${dart.multiplier === 3 ? 'T' : dart.multiplier === 2 ? 'D' : 'S'}${dart.segment}`;
}

/**
 * Cricket-Marken als Linien-Icon (1 = Strich, 2 = Kreuz, 3 = Kreuz im Kreis).
 * @param {number} count Anzahl Marken von 0 bis 3.
 * @returns {HTMLElement} Das Icon (leer bei 0).
 */
function marks(count) {
  const wrapper = el('span', { class: 'mark-icon' });
  if (count === 0) return wrapper;
  const shapes = count === 1
    ? '<path d="M5 17L17 5"/>'
    : `<path d="M5 17L17 5"/><path d="M5 5l12 12"/>${count === 3 ? '<circle cx="11" cy="11" r="10"/>' : ''}`;
  wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${shapes}</svg>`;
  return wrapper;
}

/**
 * Zeile einer Aufnahmen-Tabelle.
 * @param {string[]|Node[]} cells Zellen.
 * @param {string} [className] Zusätzliche Klassen.
 * @returns {HTMLElement} Die Zeile.
 */
function logRow(cells, className = '') {
  return el('div', { class: `log-row ${className}`.trim() }, ...cells.map((cell) => el('div', { class: 'log-cell' }, cell)));
}

/**
 * Session-Bildschirm mit Aufgabenzeile, Aufnahmen-Tabelle, Eingabe-Umschalter und Tastenblock.
 * @param {{session: object, settings: object, onDone: (session: object, status: object) => void, onCancel: () => void}} options Session, Einstellungen (inputMode wird hier gespeichert) und Rückrufe.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function sessionScreen({ session, settings, onDone, onCancel }) {
  const mode = MODES[session.mode];
  const root = el('section', { class: 'screen session' });
  const visits = [];
  let running = [];
  let inputMode = mode.inputModes.length > 1 ? settings.inputMode : mode.inputModes[0];
  let inputValue = '';
  let inputEl = null;
  const pending = [];
  const isCheckoutLike = mode.context === 'checkout' || mode.context === 'x01';

  /**
   * Merkt sich einen laufenden Speichervorgang.
   * @param {Promise<void>} promise Speichervorgang.
   */
  function track(promise) {
    pending.push(promise);
  }

  /**
   * Status mit den gespeicherten Aufnahmen.
   * @returns {object} Status.
   */
  function savedStatus() {
    return mode.evaluate(session.params, visits);
  }

  /**
   * Die laufende Aufnahme in der Form, die `evaluate` braucht.
   * @returns {object} Laufende Aufnahme.
   */
  function runningVisit() {
    return { inputMode, context: mode.context, total: null, dartsThrown: running.length, darts: running, bust: false, checkout: false };
  }

  /**
   * Status mit den gespeicherten Aufnahmen; bei Treffer- und Cricket-Eingabe zusätzlich mit der laufenden.
   * @returns {object} Status.
   */
  function currentStatus() {
    const withRunning = (inputMode === 'hits' || inputMode === 'cricket') && running.length > 0;
    return mode.evaluate(session.params, withRunning ? [...visits, runningVisit()] : visits);
  }

  /**
   * Baut eine Aufnahme mit den Standardfeldern.
   * @param {object} fields Überschriebene Felder.
   * @returns {object} Aufnahme.
   */
  function makeVisit(fields) {
    const now = new Date();
    const visit = {
      id: crypto.randomUUID(),
      sessionId: session.id,
      day: dayKey(now),
      seq: visits.length,
      inputMode,
      context: mode.context,
      total: null,
      dartsThrown: 0,
      darts: [],
      bust: false,
      checkoutAttempt: mode.context === 'checkout',
      checkout: false,
      doubleAttempts: null,
      restBefore: null,
      createdAt: now.toISOString(),
      ...fields
    };
    if (mode.context === 'x01' || mode.context === 'cricket') {
      const status = savedStatus();
      visit.player = status.player;
      if (mode.context === 'x01') visit.leg = status.board.leg;
    }
    return visit;
  }

  /**
   * Beendet die Session regulär und zeigt das Ergebnis.
   * @param {object} status Endstatus.
   */
  async function finish(status) {
    session.endedAt = new Date().toISOString();
    session.completed = status.success;
    session.result = status.result;
    await Promise.all(pending);
    await putSession(session);
    onDone(session, status);
  }

  /**
   * Speichert eine Aufnahme und beendet bei Bedarf die Session.
   * @param {object} visit Aufnahme.
   */
  function commit(visit) {
    const status = mode.evaluate(session.params, [...visits, visit]);
    visits.push(visit);
    running = [];
    track(putVisit(visit));
    if (status.done) finish(status);
    else draw();
  }

  /** Rückgängig nach Abschnitt 6 von Stufe 1. */
  function undo() {
    if (inputMode !== 'sum' && running.length) {
      running = running.slice(0, -1);
    } else if (visits.length) {
      const last = visits.pop();
      track(deleteVisit(last.id));
      running = inputMode !== 'sum' && last.darts.length ? last.darts.slice(0, -1) : [];
    }
    draw();
  }

  /**
   * Verarbeitet einen Tipp der Treffer-Eingabe.
   * @param {boolean} hit Treffer oder daneben.
   */
  function onHit(hit) {
    const target = currentStatus().target;
    running = [...running, { target, segment: null, multiplier: null, points: null, hit }];
    const visit = makeVisit({ dartsThrown: running.length, darts: running });
    if (running.length === 3 || mode.evaluate(session.params, [...visits, visit]).done) commit(visit);
    else draw();
  }

  /**
   * Verarbeitet einen Dart der Cricket-Eingabe.
   * @param {{segment: number, multiplier: number}} input Segment und Multiplikator.
   */
  function onCricketDart(input) {
    running = [...running, {
      target: null, segment: input.segment, multiplier: input.multiplier, points: dartPoints(input.segment, input.multiplier), hit: null
    }];
    const visit = makeVisit({ dartsThrown: running.length, darts: running });
    if (running.length === 3 || mode.evaluate(session.params, [...visits, visit]).done) commit(visit);
    else draw();
  }

  /**
   * Verarbeitet einen Dart der Pfeil-Eingabe.
   * @param {{segment: number, multiplier: number}} input Segment und Multiplikator.
   */
  function onDart(input) {
    const status = currentStatus();
    const points = dartPoints(input.segment, input.multiplier);
    let target = null;
    if (isCheckoutLike) {
      target = dartTargetForRest(status.rest - running.reduce((sum, dart) => sum + dart.points, 0));
    } else if (session.mode === 'score') {
      target = session.params.target;
    }
    const dart = {
      target,
      segment: input.segment,
      multiplier: input.multiplier,
      points,
      hit: target ? isHit(target, input.segment, input.multiplier) : null
    };
    running = [...running, dart];
    if (isCheckoutLike) {
      const result = evaluateCheckoutDarts(status.rest, running);
      if (result.outcome !== 'open' || running.length === 3) {
        const attempt = mode.context === 'checkout' || canCheckout(status.rest, 3);
        commit(makeVisit({
          total: result.total,
          dartsThrown: running.length,
          darts: running,
          bust: result.outcome === 'bust',
          checkout: result.outcome === 'checkout',
          checkoutAttempt: attempt,
          doubleAttempts: attempt ? result.doubleAttempts : null,
          restBefore: status.rest
        }));
        return;
      }
    } else if (running.length === 3) {
      commit(makeVisit({ total: running.reduce((sum, d) => sum + d.points, 0), dartsThrown: 3, darts: running }));
      return;
    }
    draw();
  }

  /**
   * Fragt die Anzahl Doppelversuche ab.
   * @param {number} min Kleinste Antwort.
   * @param {number} max Größte Antwort.
   * @returns {Promise<number>} Antwort.
   */
  function askDoubles(min, max) {
    const buttons = [];
    for (let i = min; i <= max; i++) buttons.push({ label: String(i), value: i, style: 'secondary' });
    return openSheet({ title: 'Wie viele Darts gingen aufs Doppel?', buttons });
  }

  /**
   * Verarbeitet eine Summe.
   * @param {number} input Eingegebene Summe.
   */
  async function onSum(input) {
    if (mode.context === 'scoring') {
      commit(makeVisit({ total: input, dartsThrown: 3 }));
      return;
    }
    const rest = currentStatus().rest;
    const attempt = mode.context === 'checkout' || canCheckout(rest, 3);
    const common = { checkoutAttempt: attempt, restBefore: rest };
    const bust = async () => {
      const doubles = attempt ? await askDoubles(0, 3) : null;
      commit(makeVisit({ ...common, total: 0, dartsThrown: 3, bust: true, doubleAttempts: doubles }));
    };
    if (input === rest && attempt) {
      const darts = await openSheet({
        title: 'Ausgecheckt! Mit wie vielen Darts?',
        buttons: [
          ...[1, 2, 3].map((k) => ({ label: String(k), value: k, style: 'secondary', disabled: !canCheckout(rest, k) })),
          { label: 'Kein Doppel, Bust', value: 'bust', style: 'secondary' }
        ]
      });
      if (darts === 'bust') {
        await bust();
        return;
      }
      const doubles = await askDoubles(1, darts);
      commit(makeVisit({ ...common, total: input, dartsThrown: darts, checkout: true, doubleAttempts: doubles }));
    } else if (input >= rest || rest - input === 1) {
      await bust();
    } else {
      const doubles = attempt ? await askDoubles(0, 3) : null;
      commit(makeVisit({ ...common, total: input, dartsThrown: 3, doubleAttempts: doubles }));
    }
  }

  /** Abbrechen nach Rückfrage. */
  async function cancel() {
    const answer = await openSheet({
      title: 'Training abbrechen?',
      text: 'Bisherige Aufnahmen bleiben in der Statistik.',
      buttons: [
        { label: 'Weiter trainieren', value: false, style: 'primary' },
        { label: 'Abbrechen', value: true, style: 'danger' }
      ]
    });
    if (!answer) return;
    running = [];
    session.endedAt = new Date().toISOString();
    session.completed = false;
    session.result = null;
    await Promise.all(pending);
    await putSession(session);
    onCancel();
  }

  /**
   * Das Eingabefeld der laufenden Zeile (Text und Strich dahinter).
   * @returns {HTMLElement} Das Feld.
   */
  function inputField() {
    const sumText = inputMode === 'darts' && running.length ? String(running.reduce((sum, dart) => sum + dart.points, 0)) : '';
    const field = el('span', { class: 'input', text: inputMode === 'sum' ? inputValue : sumText });
    inputEl = inputMode === 'sum' ? field : null;
    return el('span', {}, field, el('span', { class: 'caret' }));
  }

  /**
   * Tabelle „Nr. | Punkte | Schnitt“ bzw. „Nr. | Punkte | Rest“.
   * @param {object} status Aktueller Status.
   * @returns {HTMLElement} Tabelle.
   */
  function simpleLog(status) {
    const checkoutLog = mode.context === 'checkout';
    const rows = [logRow(['Nr.', 'Punkte', checkoutLog ? 'Rest' : 'Schnitt'], 'head')];
    let sumTotal = 0;
    let sumDarts = 0;
    visits.forEach((visit, i) => {
      sumTotal += visit.total;
      sumDarts += visit.dartsThrown;
      const last = checkoutLog ? String(visit.restBefore - (visit.bust ? 0 : visit.total)) : fmtAverage((sumTotal / sumDarts) * 3);
      rows.push(logRow([String(i + 1), visit.bust ? 'Bust' : String(visit.total), last]));
    });
    rows.push(logRow([String(visits.length + 1), inputField(), checkoutLog ? String(status.rest) : ''], 'run'));
    if (session.mode === 'score') {
      for (let n = visits.length + 2; n <= session.params.visits; n++) rows.push(logRow([String(n), '–', '–'], 'future'));
    }
    return el('div', { class: 'log' }, ...rows);
  }

  /**
   * Anzeige für X01: Spielerkopf und Tabelle des laufenden Legs.
   * @param {object} status Aktueller Status.
   * @returns {HTMLElement} Anzeige.
   */
  function x01Board(status) {
    const { board } = status;
    const players = board.players;
    const heads = Array.from({ length: players }, (_, p) => el('div', { class: `player${status.player === p ? ' active' : ''}` },
      el('div', { class: 'name', text: PLAYER_NAMES[p] }),
      el('div', { class: 'rest', text: String(board.rests[p]) }),
      el('div', { class: 'meta', text: `Legs ${board.legsWon[p]} · Schnitt ${fmtAverage(board.averages[p])}` })));
    const leg = visits.filter((visit) => (visit.leg ?? 0) === board.leg);
    const rows = [];
    if (players === 1) {
      rows.push(logRow(['Nr.', 'Punkte', 'Rest'], 'head'));
      leg.forEach((visit, i) => rows.push(logRow([String(i + 1), visit.bust ? 'Bust' : String(visit.total), String(visit.restBefore - (visit.bust ? 0 : visit.total))])));
      rows.push(logRow([String(leg.length + 1), inputField(), String(status.rest)], 'run'));
    } else {
      rows.push(logRow(['Nr.', PLAYER_NAMES[0], PLAYER_NAMES[1]], 'head'));
      const grid = [];
      const place = (index, player, value) => {
        const round = Math.floor(index / 2);
        grid[round] = grid[round] ?? [String(round + 1), '', ''];
        grid[round][1 + player] = value;
      };
      leg.forEach((visit, i) => place(i, visit.player, visit.bust ? 'Bust' : String(visit.total)));
      place(leg.length, status.player, inputField());
      const runRound = Math.floor(leg.length / 2);
      grid.forEach((cells, round) => rows.push(logRow(cells, round === runRound ? 'run' : '')));
    }
    return el('div', {},
      el('div', { class: `players p${players}` }, ...heads),
      el('div', { class: 'log' }, ...rows));
  }

  /**
   * Anzeige für Cricket: Marken-Tabelle und laufende Aufnahme.
   * @param {object} status Aktueller Status.
   * @returns {HTMLElement} Anzeige.
   */
  function cricketBoard(status) {
    const { board } = status;
    const players = board.players;
    const head = players === 2
      ? el('div', { class: 'cricket-row head' }, el('div'),
        ...[0, 1].map((p) => el('div', { class: `player${status.player === p ? ' active' : ''}` },
          el('div', { class: 'name', text: PLAYER_NAMES[p] }), el('div', { class: 'pts', text: String(board.points[p]) }))))
      : null;
    const rows = CRICKET_NUMBERS.map((number, i) => {
      const allClosed = board.marks[0][i] >= 3 && (players === 1 || board.marks[1][i] >= 3);
      return el('div', { class: `cricket-row${allClosed ? ' closed' : ''}` },
        el('div', { class: 'num', text: number === 25 ? 'Bull' : String(number) }),
        ...Array.from({ length: players }, (_, p) => el('div', { class: 'marks' }, marks(board.marks[p][i]))));
    });
    const slots = [0, 1, 2].map((i) => el('div', { class: 'dart-slot', text: running[i] ? cricketDartText(running[i]) : '–' }));
    return el('div', { class: `cricket p${players}` }, head, ...rows, el('div', { class: 'dart-row' }, ...slots));
  }

  /**
   * Anzeige für Zielspiele: Zielname und drei Quadrate für die Darts.
   * @param {object} status Aktueller Status.
   * @returns {HTMLElement} Anzeige.
   */
  function targetBoard(status) {
    return el('div', { class: 'target-board' },
      el('div', { class: 'target-name', text: targetLabel(status.target) }),
      el('div', { class: 'dots', 'aria-label': `${running.length} von 3 Darts` },
        ...[0, 1, 2].map((i) => el('span', { class: `dot${i < running.length ? ' filled' : ''}` }))));
  }

  /**
   * Der Inhaltsbereich passend zum Kontext.
   * @param {object} status Aktueller Status.
   * @returns {HTMLElement} Inhaltsbereich.
   */
  function content(status) {
    let inner;
    if (mode.context === 'x01') inner = x01Board(status);
    else if (mode.context === 'cricket') inner = cricketBoard(status);
    else if (mode.context === 'target') inner = targetBoard(status);
    else inner = simpleLog(status);
    return el('div', { class: 'session-content' }, inner);
  }

  /** Zeichnet den ganzen Bildschirm neu. */
  function draw() {
    const status = currentStatus();
    const hasUndoInRow = inputMode === 'sum' || inputMode === 'hits';
    const undoDisabled = inputMode === 'sum' ? visits.length === 0 : visits.length === 0 && running.length === 0;
    let pad;
    if (inputMode === 'sum') pad = sumPad({ onSubmit: onSum, onInput: (text) => { inputValue = text; if (inputEl) inputEl.textContent = text; } });
    else if (inputMode === 'darts') pad = dartsPad({ context: 'checkout', rest: status.rest, darts: running, onDart, onUndo: undo, undoDisabled });
    else if (inputMode === 'hits') pad = hitsPad({ onHit });
    else pad = cricketPad({ onDart: onCricketDart, onUndo: undo, undoDisabled });
    const name = session.kind === 'game' ? GAME_NAMES[session.mode] : session.kind === 'level' ? `Level ${session.params.level}` : CATEGORY_LABELS[session.mode];
    const area = content(status);
    root.replaceChildren(
      el('header', { class: 'session-head' },
        el('button', { type: 'button', class: 'link-btn back', on: { click: cancel } }, el('span', { class: 'flip' }, arrow()), 'Abbrechen'),
        el('div', { class: 'session-title', text: name })),
      el('div', { class: 'task' },
        el('div', { class: 'task-title', text: mode.title(session.params) }),
        el('div', { class: 'mono13 muted', text: status.progressText })),
      area,
      el('div', { class: 'control-row' },
        mode.inputModes.length > 1
          ? segment([{ label: 'Summe', value: 'sum' }, { label: 'Pfeile', value: 'darts' }], inputMode, (value) => {
            inputMode = value;
            settings.inputMode = value;
            saveSettings(settings);
            draw();
          }, running.length > 0)
          : el('span'),
        hasUndoInRow ? linkButton('Rückgängig', undo, undoDisabled) : null),
      pad);
    area.scrollTop = area.scrollHeight;
  }

  draw();
  return root;
}
