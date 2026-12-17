import { ICONS, el, icon, secondButton } from '../dom.js';

/**
 * Pad für die Treffer-Eingabe.
 * @param {{onHit: (hit: boolean) => void, onUndo: () => void, undoDisabled: boolean}} options Rückruf für Treffer (true) und Daneben (false) sowie für „Rückgängig“.
 * @returns {HTMLElement} Das Pad.
 */
export function hitsPad({ onHit, onUndo, undoDisabled }) {
  return el('div', { class: 'pad' },
    el('div', { class: 'keys-hits' },
      el('button', { type: 'button', class: 'key hit yes', on: { click: () => onHit(true) } }, icon(ICONS.check), 'Treffer'),
      el('button', { type: 'button', class: 'key hit no', on: { click: () => onHit(false) } }, icon(ICONS.cross), 'Daneben')),
    secondButton('Rückgängig', onUndo, { small: true, disabled: undoDisabled, iconShapes: ICONS.back }));
}
