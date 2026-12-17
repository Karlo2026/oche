import { el } from '../dom.js';
import { segment } from '../dom.js';
import { openSheet } from '../sheet.js';
import { sumPad } from '../pads/sum-pad.js';
import { dartsPad } from '../pads/darts-pad.js';
import { hitsPad } from '../pads/hits-pad.js';
import { MODES, createRandomRests } from '../../logic/modes.js';
import { canCheckout, dartPoints, dartTargetForRest, evaluateCheckoutDarts, isHit, targetLabel } from '../../logic/darts.js';
import { dayKey } from '../../logic/dates.js';
import { putSession, putVisit, deleteVisit } from '../../data/db.js';
import { saveSettings } from '../../data/settings.js';

/**
 * Legt eine neue Session an und speichert sie sofort.
 * @param {{kind: 'daily'|'game', mode: string, level: string|null, params: object}} options Art, Modus, Stufe und Parameter.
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
 * Session-Bildschirm mit Aufgabenkarte, Eingabe-Umschalter, letzten Aufnahmen und Pad.
 * @param {{session: object, settings: object, onDone: (session: object, status: object) => void, onCancel: () => void}} options Session, Einstellungen (inputMode wird hier gespeichert) und Rückrufe.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function sessionScreen({ session, settings, onDone, onCancel }) {
  const mode = MODES[session.mode];
  const root = el('section', { class: 'screen session' });
  let visits = [];
  let running = [];
  let inputMode = mode.inputModes.length > 1 ? settings.inputMode : mode.inputModes[0];
  const pending = [];

  /**
   * Merkt sich einen laufenden Speichervorgang.
   * @param {Promise<void>} promise Speichervorgang.
   */
  function track(promise) {
    pending.push(promise);
  }

  /**
   * Baut eine Aufnahme mit den Standardfeldern.
   * @param {object} fields Überschriebene Felder.
   * @returns {object} Aufnahme.
   */
  function makeVisit(fields) {
    const now = new Date();
    return {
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
  }

  /**
   * Status mit den gespeicherten Aufnahmen; bei Treffer-Eingabe zusätzlich mit der laufenden.
   * @returns {object} Status.
   */
  function currentStatus() {
    const list = inputMode === 'hits' && running.length
      ? [...visits, makeVisit({ dartsThrown: running.length, darts: running })]
      : visits;
    return mode.evaluate(session.params, list);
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
    visits.push(visit);
    running = [];
    track(putVisit(visit));
    const status = mode.evaluate(session.params, visits);
    if (status.done) finish(status);
    else draw();
  }

  /** Rückgängig nach Abschnitt 6. */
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
   * Verarbeitet einen Dart der Pfeil-Eingabe.
   * @param {{segment: number, multiplier: number}} input Segment und Multiplikator.
   */
  function onDart(input) {
    const status = currentStatus();
    const points = dartPoints(input.segment, input.multiplier);
    let target = null;
    if (mode.context === 'checkout') {
      const before = status.rest - running.reduce((sum, dart) => sum + dart.points, 0);
      target = dartTargetForRest(before);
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
    if (mode.context === 'checkout') {
      const result = evaluateCheckoutDarts(status.rest, running);
      if (result.outcome !== 'open' || running.length === 3) {
        commit(makeVisit({
          total: result.total,
          dartsThrown: running.length,
          darts: running,
          bust: result.outcome === 'bust',
          checkout: result.outcome === 'checkout',
          doubleAttempts: result.doubleAttempts,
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
    if (input === rest) {
      const darts = await openSheet({
        title: 'Ausgecheckt! Mit wie vielen Darts?',
        buttons: [1, 2, 3].map((k) => ({ label: String(k), value: k, style: 'secondary', disabled: !canCheckout(rest, k) }))
      });
      const doubles = await askDoubles(1, darts);
      commit(makeVisit({ total: input, dartsThrown: darts, checkout: true, doubleAttempts: doubles, restBefore: rest }));
    } else if (input > rest || rest - input === 1) {
      const doubles = await askDoubles(0, 3);
      commit(makeVisit({ total: 0, dartsThrown: 3, bust: true, doubleAttempts: doubles, restBefore: rest }));
    } else {
      const doubles = await askDoubles(0, 3);
      commit(makeVisit({ total: input, dartsThrown: 3, doubleAttempts: doubles, restBefore: rest }));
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
   * Die letzten fünf Summen, neueste links.
   * @returns {HTMLElement} Reihe der letzten Aufnahmen.
   */
  function recentRow() {
    const last = visits.slice(-5).reverse();
    return el('div', { class: 'recent' },
      ...last.map((visit) => el('span', { class: `chip${visit.bust ? ' danger' : ''}`, text: visit.bust ? 'Bust' : String(visit.total) })));
  }

  /** Zeichnet den ganzen Bildschirm neu. */
  function draw() {
    const status = currentStatus();
    const undoDisabled = visits.length === 0 && running.length === 0;
    let pad;
    if (inputMode === 'sum') {
      pad = sumPad({ onSubmit: onSum, onUndo: undo, undoDisabled: visits.length === 0 });
    } else if (inputMode === 'darts') {
      pad = dartsPad({ context: mode.context, rest: status.rest, darts: running, onDart, onUndo: undo, undoDisabled });
    } else {
      pad = hitsPad({ count: running.length, onHit, onUndo: undo, undoDisabled });
    }
    root.replaceChildren(
      el('header', { class: 'session-head' },
        el('button', { type: 'button', class: 'btn', text: 'Abbrechen', on: { click: cancel } }),
        el('div', { class: 'session-title', text: mode.title(session.params) })),
      el('div', { class: 'card' },
        el('div', { text: mode.title(session.params) }),
        el('div', { class: 'muted', text: status.progressText }),
        mode.context === 'checkout' ? el('div', { class: 'big', text: `Rest ${status.rest}` }) : null,
        mode.context === 'target' ? el('div', { class: 'big', text: targetLabel(status.target) }) : null),
      mode.inputModes.length > 1
        ? segment([{ label: 'Summe', value: 'sum' }, { label: 'Pfeile', value: 'darts' }], inputMode, (value) => {
          inputMode = value;
          settings.inputMode = value;
          saveSettings(settings);
          draw();
        }, running.length > 0)
        : null,
      mode.context !== 'target' ? recentRow() : null,
      pad
    );
  }

  draw();
  return root;
}
