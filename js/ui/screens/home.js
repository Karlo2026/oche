import { ICONS, doneMark, el, icon, mainButton, openMark, secondButton } from '../dom.js';
import { MODES } from '../../logic/modes.js';
import { LEVELS, LEVEL_LABELS, dailyTask } from '../../logic/daily.js';
import { addDays } from '../../logic/dates.js';
import { LEVEL_COUNT, completedLevels, currentLevel, levelInfo } from '../../logic/levels.js';
import { countedDays, currentStreak, isDailyDoneToday, longestStreak, trainingDays } from '../../logic/streak.js';
import { fmtInt } from '../format.js';

const SVG = 'http://www.w3.org/2000/svg';
const RADIUS = 104;
const GAP = 1.2;

/**
 * Punkt auf dem Ring.
 * @param {number} degrees Winkel in Grad (0 = 3 Uhr, im Uhrzeigersinn).
 * @returns {string} `x y` mit zwei Nachkommastellen.
 */
function ringPoint(degrees) {
  const rad = (degrees * Math.PI) / 180;
  return `${(120 + RADIUS * Math.cos(rad)).toFixed(2)} ${(120 + RADIUS * Math.sin(rad)).toFixed(2)}`;
}

/**
 * Serienring: 20 Segmente für die letzten 20 Tage.
 * @param {string} today Heutiger Tag als `YYYY-MM-DD`.
 * @param {Set<string>} counted Gezählte Tage.
 * @param {number} streak Aktuelle Serie.
 * @returns {SVGElement} Der Ring.
 */
function streakRing(today, counted, streak) {
  const svg = document.createElementNS(SVG, 'svg');
  const set = (node, attributes) => { for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value)); return node; };
  const hits = Array.from({ length: 20 }, (_, k) => counted.has(addDays(today, k - 19)));
  set(svg, {
    class: 'ring', viewBox: '0 0 240 240', role: 'img',
    'aria-label': `Die letzten 20 Tage, ${hits.filter(Boolean).length} davon mit geschaffter Tageschallenge`
  });
  hits.forEach((on, k) => {
    const from = -90 + k * 18 + GAP;
    const to = -90 + (k + 1) * 18 - GAP;
    svg.append(set(document.createElementNS(SVG, 'path'), {
      class: `seg${on ? ' on' : ''}`, d: `M ${ringPoint(from)} A ${RADIUS} ${RADIUS} 0 0 1 ${ringPoint(to)}`
    }));
  });
  const count = set(document.createElementNS(SVG, 'text'), { class: 'count', x: 120, y: 132 });
  count.textContent = fmtInt(streak);
  const label = set(document.createElementNS(SVG, 'text'), { class: 'count-label', x: 120, y: 160 });
  label.textContent = 'Tage Serie';
  svg.append(count, label);
  return svg;
}

/**
 * Home-Bildschirm mit Serienring, Pfad-Fläche und Tageschallenge.
 * @param {{settings: object, sessions: object[], visits: object[], today: string, onLevel: (level: string) => void, onStart: (spec: object) => void, onStartLevel: (level: number) => void, onSettings: () => void}} options Einstellungen, Daten, heutiger Tag und Rückrufe.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function homeScreen({ settings, sessions, visits, today, onLevel, onStart, onStartLevel, onSettings }) {
  const task = dailyTask(today, settings.dailyLevel);
  const done = isDailyDoneToday(sessions, today);
  const allDone = completedLevels(sessions).size >= LEVEL_COUNT;
  const info = levelInfo(currentLevel(sessions));
  const chips = el('div', { class: 'chips' }, ...LEVELS.map((level) => el('button', {
    type: 'button', class: `chip${level === settings.dailyLevel ? ' active' : ''}`, text: LEVEL_LABELS[level],
    'aria-pressed': level === settings.dailyLevel ? 'true' : 'false', on: { click: () => onLevel(level) }
  })));
  return el('section', { class: 'screen' },
    el('div', { class: 'home-head' },
      el('h1', { text: 'Oche' }),
      el('button', { type: 'button', class: 'round-btn', 'aria-label': 'Einstellungen', on: { click: onSettings } }, icon(ICONS.gear))),
    streakRing(today, countedDays(sessions), currentStreak(sessions, today)),
    done
      ? el('div', { class: 'status done' }, doneMark(), 'Heute erledigt')
      : el('div', { class: 'status' }, openMark(), 'Heute offen'),
    el('div', { class: 'numbers' },
      el('span', { text: `Längste Serie: ${fmtInt(longestStreak(sessions))}` }),
      el('span', { text: `Trainingstage insgesamt: ${fmtInt(trainingDays(visits))}` })),
    el('div', { class: 'panel' },
      el('div', { class: 'panel-head' },
        el('span', { class: 'title', text: 'Pfad' }),
        allDone ? null : el('span', { class: 'side', text: `Kapitel ${info.chapter} · ${info.chapterName}` })),
      ...(allDone
        ? [el('p', { class: 'all-done', text: 'Alle 500 Level geschafft' })]
        : [el('div', {}, el('div', { class: 'big-line', text: `Level ${info.level}` }), el('div', { class: 'level-title', text: info.title })),
          secondButton('Weiter', () => onStartLevel(info.level))])),
    el('div', { class: 'panel' },
      el('div', { class: 'panel-head' },
        el('span', { class: 'title', text: 'Tageschallenge' }),
        el('span', { class: 'side', text: task.category })),
      chips,
      el('div', { class: 'task-title', text: MODES[task.mode].title(task.params) }),
      done
        ? secondButton('Nochmal spielen', () => onStart({ kind: 'daily', mode: task.mode, level: settings.dailyLevel, params: task.params }))
        : mainButton('Starten', () => onStart({ kind: 'daily', mode: task.mode, level: settings.dailyLevel, params: task.params }))));
}
