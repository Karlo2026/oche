import { el, pageHead } from '../dom.js';
import { lineChart } from '../chart.js';
import { computeStats, weeklyStats } from '../../logic/stats.js';
import { trainingDays } from '../../logic/streak.js';
import { fmtAverage, fmtInt, fmtPercent } from '../format.js';

/**
 * Zeile mit Balken für Singles, Doubles oder Triples.
 * @param {string} label Bezeichnung.
 * @param {{hits: number, attempts: number, rate: number|null}} entry Zähler und Quote.
 * @returns {HTMLElement} Die Zeile.
 */
function accuracyRow(label, entry) {
  const fill = el('div', { class: 'bar-fill' });
  fill.style.width = `${(entry.rate ?? 0) * 100}%`;
  return el('div', { class: 'accuracy' },
    el('div', { class: 'accuracy-text' },
      el('span', { text: label }),
      el('span', { text: `${fmtInt(entry.hits)} von ${fmtInt(entry.attempts)}` }),
      el('span', { text: fmtPercent(entry.rate) })),
    el('div', { class: 'bar' }, fill));
}

/**
 * Beschriftung einer Woche, z. B. „7.12.“.
 * @param {string} weekStart Montag als `YYYY-MM-DD`.
 * @returns {string} Tag und Monat ohne führende Nullen.
 */
function weekLabel(weekStart) {
  const [, m, d] = weekStart.split('-').map(Number);
  return `${d}.${m}.`;
}

/**
 * Statistik-Bildschirm.
 * @param {{visits: object[], today: string}} options Alle Aufnahmen und heutiger Tag.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function statsScreen({ visits, today }) {
  const screen = el('section', { class: 'screen' }, pageHead('Statistik'));
  if (visits.length === 0) {
    screen.append(el('p', { class: 'muted', text: 'Noch keine Würfe. Starte die Tageschallenge auf Home.' }));
    return screen;
  }
  const stats = computeStats(visits);
  const weeks = weeklyStats(visits, today);
  const labels = weeks.map((week) => weekLabel(week.weekStart));
  const tiles = [
    ['3-Dart-Durchschnitt', fmtAverage(stats.average)],
    ['Checkout-Quote', fmtPercent(stats.checkoutRate)],
    ['Double-Quote', fmtPercent(stats.doubleRate)],
    ['Trefferquote', fmtPercent(stats.hitRate)],
    ['Gesamte Darts', fmtInt(stats.totalDarts)],
    ['Trainingstage', fmtInt(trainingDays(visits))]
  ];
  screen.append(
    el('div', { class: 'tiles' }, ...tiles.map(([label, value]) => el('div', { class: 'tile' },
      el('div', { class: 'tile-label', text: label }), el('div', { class: 'tile-value', text: value })))),
    el('div', { class: 'section' },
      el('h2', { text: 'Verlauf' }),
      el('div', { class: 'chart-title', text: '3-Dart-Durchschnitt' }),
      lineChart({ values: weeks.map((week) => week.average), labels, format: fmtAverage }),
      el('div', { class: 'chart-title', text: 'Trefferquote' }),
      lineChart({ values: weeks.map((week) => week.hitRate), labels, format: fmtPercent })),
    el('div', { class: 'section' },
      el('h2', { text: 'Genauigkeit' }),
      accuracyRow('Singles', stats.singles), accuracyRow('Doubles', stats.doubles), accuracyRow('Triples', stats.triples)));
  return screen;
}
