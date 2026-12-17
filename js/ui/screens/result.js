import { el } from '../dom.js';
import { getAllSessions } from '../../data/db.js';
import { currentStreak } from '../../logic/streak.js';
import { dayKey } from '../../logic/dates.js';

/**
 * Ergebnis-Bildschirm einer beendeten Session.
 * @param {{session: object, status: object, onDone: () => void}} options Session, Endstatus und Rückruf für „Fertig“.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function resultScreen({ session, status, onDone }) {
  const streakLine = el('p', { class: 'accent' });
  if (session.kind === 'daily' && status.success) {
    getAllSessions().then((sessions) => {
      streakLine.textContent = `Serie: ${currentStreak(sessions, dayKey(new Date()))} Tage`;
    });
  }
  return el('section', { class: 'screen result' },
    el('h1', { text: status.success ? 'Geschafft' : 'Beendet' }),
    el('p', { class: 'result-text', text: status.resultText }),
    streakLine,
    el('button', { type: 'button', class: 'btn primary', text: 'Fertig', on: { click: onDone } }));
}
