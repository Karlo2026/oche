import { el, icon, segment } from '../dom.js';
import { MODES } from '../../logic/modes.js';
import { LEVELS, LEVEL_LABELS, dailyTask } from '../../logic/daily.js';
import { currentStreak, isDailyDoneToday, longestStreak, trainingDays } from '../../logic/streak.js';
import { fmtInt } from '../format.js';

const GEAR = '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M4.9 4.9L7 7"/><path d="M17 17l2.1 2.1"/><path d="M4.9 19.1L7 17"/><path d="M17 7l2.1-2.1"/>';

/**
 * Home-Bildschirm mit Serie und Tageschallenge.
 * @param {{settings: object, sessions: object[], visits: object[], today: string, onLevel: (level: string) => void, onStart: (spec: object) => void, onSettings: () => void}} options Einstellungen, Daten, heutiger Tag und Rückrufe.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function homeScreen({ settings, sessions, visits, today, onLevel, onStart, onSettings }) {
  const task = dailyTask(today, settings.dailyLevel);
  const done = isDailyDoneToday(sessions, today);
  return el('section', { class: 'screen' },
    el('div', { class: 'head-row' },
      el('h1', { text: 'Oche' }),
      el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Einstellungen', on: { click: onSettings } }, icon(GEAR))),
    el('div', { class: 'card' },
      el('div', { class: 'streak-num', text: fmtInt(currentStreak(sessions, today)) }),
      el('div', { text: 'Tage Serie' }),
      el('div', { class: 'muted', text: `Längste Serie: ${fmtInt(longestStreak(sessions))}` }),
      el('div', { class: 'muted', text: `Trainingstage insgesamt: ${fmtInt(trainingDays(visits))}` })),
    el('div', { class: 'card' },
      segment(LEVELS.map((level) => ({ label: LEVEL_LABELS[level], value: level })), settings.dailyLevel, onLevel),
      el('div', { class: 'muted', text: task.category }),
      el('h2', { text: MODES[task.mode].title(task.params) }),
      done ? el('p', { class: 'accent', text: 'Heute geschafft' }) : el('p', { class: 'muted', text: 'Heute offen' }),
      el('button', {
        type: 'button', class: 'btn primary', text: done ? 'Nochmal spielen' : 'Starten',
        on: { click: () => onStart({ kind: 'daily', mode: task.mode, level: settings.dailyLevel, params: task.params }) }
      })));
}
