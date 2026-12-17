import { el } from '../dom.js';

/**
 * Schreibweise eines Darts, z. B. „T20“, „D16“, „20“, „25“, „50“, „0“.
 * @param {{segment: number, multiplier: number}} dart Dart.
 * @returns {string} Kurztext.
 */
function dartText(dart) {
  if (dart.segment === 0 || dart.multiplier === 0) return '0';
  if (dart.segment === 25) return dart.multiplier === 2 ? '50' : '25';
  if (dart.multiplier === 3) return `T${dart.segment}`;
  if (dart.multiplier === 2) return `D${dart.segment}`;
  return String(dart.segment);
}

/**
 * Pad für die Pfeil-Eingabe.
 * @param {{context: string, rest: number|null, darts: object[], onDart: (dart: {segment: number, multiplier: number}) => void, onUndo: () => void, undoDisabled: boolean}} options Kontext, Rest, Darts der laufenden Aufnahme und Rückrufe.
 * @returns {HTMLElement} Das Pad.
 */
export function dartsPad({ context, rest, darts, onDart, onUndo, undoDisabled }) {
  let mode = null;
  const root = el('div', { class: 'pad' });
  const sum = darts.reduce((total, dart) => total + dart.points, 0);

  /**
   * Schaltet Double oder Triple um (schließen sich aus).
   * @param {'D'|'T'} value Umschalter.
   */
  function toggle(value) {
    mode = mode === value ? null : value;
    draw();
  }

  /** Zeichnet das Pad neu. */
  function draw() {
    const multiplier = mode === 'D' ? 2 : mode === 'T' ? 3 : 1;
    const slots = [0, 1, 2].map((i) => el('div', { class: 'dart-slot', text: darts[i] ? dartText(darts[i]) : '–' }));
    const numbers = Array.from({ length: 20 }, (_, i) => i + 1).map((n) => el('button', {
      type: 'button', class: 'pad-btn number',
      on: { click: () => onDart({ segment: n, multiplier }) }
    }, el('span', { text: String(n) }), mode ? el('small', { class: 'muted', text: String(n * multiplier) }) : null));
    root.replaceChildren(
      el('div', { class: 'dart-row' }, ...slots, el('div', { class: 'dart-sum', text: String(sum) })),
      context === 'checkout' ? el('div', { class: 'muted dart-rest', text: `Rest ${rest - sum}` }) : null,
      el('div', { class: 'toggle-row' },
        el('button', { type: 'button', class: `pad-btn${mode === 'D' ? ' active' : ''}`, 'aria-pressed': mode === 'D' ? 'true' : 'false', text: 'Double', on: { click: () => toggle('D') } }),
        el('button', { type: 'button', class: `pad-btn${mode === 'T' ? ' active' : ''}`, 'aria-pressed': mode === 'T' ? 'true' : 'false', text: 'Triple', on: { click: () => toggle('T') } })),
      el('div', { class: 'grid grid-5' }, ...numbers),
      el('div', { class: 'grid grid-3' },
        el('button', {
          type: 'button', class: 'pad-btn', disabled: mode === 'T',
          on: { click: () => onDart({ segment: 25, multiplier: mode === 'D' ? 2 : 1 }) }
        }, el('span', { text: '25' }), mode === 'D' ? el('small', { class: 'muted', text: '50' }) : null),
        el('button', { type: 'button', class: 'pad-btn', text: 'Daneben', on: { click: () => onDart({ segment: 0, multiplier: 0 }) } }),
        el('button', { type: 'button', class: 'pad-btn', text: 'Rückgängig', disabled: undoDisabled, on: { click: onUndo } }))
    );
  }

  draw();
  return root;
}
