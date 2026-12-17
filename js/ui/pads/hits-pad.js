import { el } from '../dom.js';

/**
 * Pad für die Treffer-Eingabe.
 * @param {{onHit: (hit: boolean) => void}} options Rückruf für Treffer (true) und Daneben (false).
 * @returns {HTMLElement} Das Pad.
 */
export function hitsPad({ onHit }) {
  return el('div', { class: 'pad' },
    el('div', { class: 'keys' },
      el('div', { class: 'keys-grid cols-2' },
        el('button', { type: 'button', class: 'key hit strong', text: 'Treffer', on: { click: () => onHit(true) } }),
        el('button', { type: 'button', class: 'key hit', text: 'Daneben', on: { click: () => onHit(false) } }))));
}
