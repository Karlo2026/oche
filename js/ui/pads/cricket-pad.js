import { ICONS, el, icon } from '../dom.js';

/**
 * Pad für die Cricket-Eingabe.
 * @param {{onDart: (dart: {segment: number, multiplier: number}) => void, onUndo: () => void, undoDisabled: boolean}} options Rückrufe und Zustand von „Rückgängig“.
 * @returns {HTMLElement} Das Pad.
 */
export function cricketPad({ onDart, onUndo, undoDisabled }) {
  let multiplier = 1;
  const root = el('div', { class: 'pad' });

  /** Zeichnet das Pad neu. */
  function draw() {
    const toggle = (value, label) => el('button', {
      type: 'button', class: `key toggle${multiplier === value ? ' active' : ''}`, 'aria-pressed': multiplier === value ? 'true' : 'false',
      text: label, on: { click: () => { multiplier = value; draw(); } }
    });
    root.replaceChildren(el('div', { class: 'keys' },
      el('div', { class: 'keys-grid cols-3' }, toggle(1, 'Single'), toggle(2, 'Double'), toggle(3, 'Triple')),
      el('div', { class: 'keys-grid cols-3' },
        ...[20, 19, 18, 17, 16, 15].map((n) => el('button', {
          type: 'button', class: 'key cell', text: String(n), on: { click: () => onDart({ segment: n, multiplier }) }
        }))),
      el('div', { class: 'keys-grid cols-3' },
        el('button', {
          type: 'button', class: 'key cell small-text', text: 'Bull', disabled: multiplier === 3,
          on: { click: () => onDart({ segment: 25, multiplier: multiplier === 2 ? 2 : 1 }) }
        }),
        el('button', { type: 'button', class: 'key cell black', text: 'Daneben', on: { click: () => onDart({ segment: 0, multiplier: 0 }) } }),
        el('button', { type: 'button', class: 'key cell outline', disabled: undoDisabled, on: { click: onUndo } }, icon(ICONS.back), 'Rückgängig'))));
  }

  draw();
  return root;
}
