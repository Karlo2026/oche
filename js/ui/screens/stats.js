import { el } from '../dom.js';
import { computeStats } from '../../logic/stats.js';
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
      el('span', { class: 'muted', text: `${fmtInt(entry.hits)} von ${fmtInt(entry.attempts)}` }),
      el('span', { class: 'accuracy-rate', text: fmtPercent(entry.rate) })),
    el('div', { class: 'bar' }, fill));
}

/**
 * Statistik-Bildschirm.
 * @param {{visits: object[]}} options Alle Aufnahmen.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function statsScreen({ visits }) {
  const screen = el('section', { class: 'screen' }, el('h1', { text: 'Statistik' }));
  if (visits.length === 0) {
    screen.append(el('p', { class: 'muted', text: 'Noch keine Würfe. Starte die Tageschallenge auf Home.' }));
    return screen;
  }
  const stats = computeStats(visits);
  const tiles = [
    [fmtAverage(stats.average), '3-Dart-Durchschnitt'],
    [fmtPercent(stats.checkoutRate), 'Checkout-Quote'],
    [fmtPercent(stats.doubleRate), 'Double-Quote'],
    [fmtPercent(stats.hitRate), 'Trefferquote'],
    [fmtInt(stats.totalDarts), 'Gesamte Darts'],
    [fmtInt(trainingDays(visits)), 'Trainingstage']
  ];
  screen.append(
    el('div', { class: 'tiles' }, ...tiles.map(([value, label]) => el('div', { class: 'tile' },
      el('div', { class: 'tile-value', text: value }), el('div', { class: 'muted tile-label', text: label })))),
    el('h2', { text: 'Genauigkeit' }),
    el('div', { class: 'card' },
      accuracyRow('Singles', stats.singles), accuracyRow('Doubles', stats.doubles), accuracyRow('Triples', stats.triples)));
  return screen;
}
