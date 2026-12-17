import { el, mainButton, linkButton, pageHead, segment } from '../dom.js';
import { MODES } from '../../logic/modes.js';
import { LEVELS, LEVEL_LABELS, dailyTask } from '../../logic/daily.js';
import { LEVEL_COUNT, completedLevels, currentLevel, levelInfo } from '../../logic/levels.js';
import { countedDays, currentStreak, isDailyDoneToday, longestStreak, trainingDays } from '../../logic/streak.js';
import { fmtInt } from '../format.js';

const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/**
 * Kopfzeile-Datum, z. B. „Do 17.12.“.
 * @param {string} today Tag als `YYYY-MM-DD`.
 * @returns {string} Wochentag, Tag und Monat.
 */
function dateText(today) {
  const [y, m, d] = today.split('-').map(Number);
  return `${WEEKDAYS[new Date(y, m - 1, d).getDay()]} ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.`;
}

/**
 * Monatskalender mit durchgestrichenen Tagen der geschafften Tageschallenge.
 * @param {string} today Heutiger Tag als `YYYY-MM-DD`.
 * @param {Set<string>} counted Gezählte Tage.
 * @returns {HTMLElement} Der Kalender.
 */
function calendar(today, counted) {
  const [y, m, todayDay] = today.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(el('div', { class: 'cal-cell' }));
  for (let d = 1; d <= days; d++) {
    const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const classes = ['cal-cell'];
    if (counted.has(key)) classes.push('done');
    if (d === todayDay) classes.push('today');
    if (d > todayDay) classes.push('future');
    cells.push(el('div', { class: classes.join(' '), text: String(d) }));
  }
  return el('div', { class: 'section' },
    el('div', { class: 'cal-head' },
      el('span', { class: 'title', text: `${MONTHS[m - 1]} ${y}` }),
      el('span', { class: 'legend', text: '/ = Tageschallenge geschafft' })),
    el('div', { class: 'cal-grid' },
      ...['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((name) => el('div', { class: 'cal-dow', text: name })),
      ...cells));
}

/**
 * Home-Bildschirm mit Serie, Kalender, Pfad-Zeile und Tageschallenge.
 * @param {{settings: object, sessions: object[], visits: object[], today: string, onLevel: (level: string) => void, onStart: (spec: object) => void, onStartLevel: (level: number) => void, onSettings: () => void}} options Einstellungen, Daten, heutiger Tag und Rückrufe.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function homeScreen({ settings, sessions, visits, today, onLevel, onStart, onStartLevel, onSettings }) {
  const task = dailyTask(today, settings.dailyLevel);
  const done = isDailyDoneToday(sessions, today);
  const allDone = completedLevels(sessions).size >= LEVEL_COUNT;
  const info = levelInfo(currentLevel(sessions));
  return el('section', { class: 'screen' },
    pageHead('Oche', el('span', { text: dateText(today) }), linkButton('Einstellungen', onSettings)),
    el('div', { class: 'streak' },
      el('div', { class: 'streak-num', text: fmtInt(currentStreak(sessions, today)) }),
      el('div', { class: 'streak-side' },
        el('div', { class: 'title', text: 'Tage in Folge' }),
        el('div', { class: 'row' }, el('span', { text: 'Rekord' }), el('span', { text: fmtInt(longestStreak(sessions)) })),
        el('div', { class: 'row' }, el('span', { text: 'Gesamt' }), el('span', { text: fmtInt(trainingDays(visits)) })),
        done
          ? el('div', { class: 'status' }, el('span', { class: 'square' }), 'Heute erledigt')
          : el('div', { class: 'status open' }, el('span', { class: 'square' }), 'Heute offen'))),
    calendar(today, countedDays(sessions)),
    el('div', { class: 'section' },
      el('div', { class: 'label', text: 'Pfad' }),
      allDone
        ? el('p', { class: 'name', text: 'Alle 500 Level geschafft' })
        : el('div', { class: 'path-row' },
          el('div', {},
            el('div', { class: 'name', text: `Level ${info.level} · ${info.chapterName}` }),
            el('div', { text: info.title })),
          linkButton('Weiter', () => onStartLevel(info.level)))),
    el('div', { class: 'section' },
      el('div', { class: 'label', text: 'Tageschallenge' }),
      segment(LEVELS.map((level) => ({ label: LEVEL_LABELS[level], value: level })), settings.dailyLevel, onLevel),
      el('div', { class: 'task-head' },
        el('div', { class: 'task-title', text: MODES[task.mode].title(task.params) }),
        el('div', { class: 'cat', text: task.category })),
      mainButton(done ? 'Nochmal spielen' : 'Training starten',
        () => onStart({ kind: 'daily', mode: task.mode, level: settings.dailyLevel, params: task.params }))));
}
