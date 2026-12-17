import { el } from '../dom.js';

/**
 * Pad für die Treffer-Eingabe.
 * @param {{count: number, onHit: (hit: boolean) => void, onUndo: () => void, undoDisabled: boolean}} options Anzahl Darts der laufenden Aufnahme und Rückrufe.
 * @returns {HTMLElement} Das Pad.
 */
export function hitsPad({ count, onHit, onUndo, undoDisabled }) {
  return el('div', { class: 'pad' },
    el('div', { class: 'hits-row' },
      el('button', { type: 'button', class: 'pad-btn hit-big primary', text: 'Treffer', on: { click: () => onHit(true) } }),
      el('button', { type: 'button', class: 'pad-btn hit-big', text: 'Daneben', on: { click: () => onHit(false) } })),
    el('div', { class: 'dots', 'aria-label': `${count} von 3 Darts` },
      ...[0, 1, 2].map((i) => el('span', { class: `dot${i < count ? ' filled' : ''}` }))),
    el('button', { type: 'button', class: 'btn undo', text: 'Rückgängig', disabled: undoDisabled, on: { click: onUndo } }));
}
