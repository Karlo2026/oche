import { el } from '../dom.js';

/**
 * Pad für die Treffer-Eingabe.
 * @param {{count: number, onHit: (hit: boolean) => void, onUndo: () => void, undoDisabled: boolean}} options Anzahl Darts der laufenden Aufnahme und Rückrufe.
 * @returns {HTMLElement} Das Pad.
 */
export function hitsPad({ count, onHit, onUndo, undoDisabled }) {
  return el('div', { class: 'pad' },
    el('div', { class: 'dots', 'aria-label': `${count} von 3 Darts` },
      ...[0, 1, 2].map((i) => el('span', { class: `dot${i < count ? ' filled' : ''}` }))),
    el('button', { type: 'button', class: 'link-btn', text: 'Rückgängig', disabled: undoDisabled, on: { click: onUndo } }),
    el('div', { class: 'keys' },
      el('div', { class: 'keys-grid cols-2' },
        el('button', { type: 'button', class: 'key hit strong', text: 'Treffer', on: { click: () => onHit(true) } }),
        el('button', { type: 'button', class: 'key hit', text: 'Daneben', on: { click: () => onHit(false) } }))));
}
