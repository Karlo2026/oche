import { el, mainButton, secondButton } from '../dom.js';
import { getAllSessions } from '../../data/db.js';
import { currentStreak } from '../../logic/streak.js';
import { LEVEL_COUNT } from '../../logic/levels.js';
import { dayKey } from '../../logic/dates.js';

/**
 * Ergebnis-Bildschirm einer beendeten Session.
 * @param {{session: object, status: object, onDone: () => void, onNext: (level: number) => void}} options Session, Endstatus, Rückruf für „Fertig“ und für „Nächstes Level“.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function resultScreen({ session, status, onDone, onNext }) {
  const streakLine = el('p', { class: 'sub', text: '' });
  if (session.kind === 'daily' && status.success) {
    getAllSessions().then((sessions) => {
      streakLine.textContent = `Serie: ${currentStreak(sessions, dayKey(new Date()))} Tage`;
    });
  }
  const level = session.kind === 'level' ? session.params.level : null;
  const hasNext = level !== null && status.success && level < LEVEL_COUNT;
  return el('section', { class: 'screen result' },
    el('h1', { text: status.success ? 'Geschafft' : 'Beendet' }),
    el('p', { class: 'result-text', text: status.resultText }),
    streakLine,
    hasNext ? mainButton('Nächstes Level', () => onNext(level + 1)) : null,
    hasNext ? secondButton('Fertig', onDone) : mainButton('Fertig', onDone));
}
