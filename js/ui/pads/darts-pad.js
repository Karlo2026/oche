import { ICONS, el, icon } from '../dom.js';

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
 * @param {{rest: number|null, darts: object[], onDart: (dart: {segment: number, multiplier: number}) => void, onUndo: () => void, undoDisabled: boolean}} options Rest (null, wenn kein Rest angezeigt wird), Darts der laufenden Aufnahme und Rückrufe.
 * @returns {HTMLElement} Das Pad.
 */
export function dartsPad({ rest, darts, onDart, onUndo, undoDisabled }) {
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
    const slots = [0, 1, 2].map((i) => el('div', { class: `dart-slot${darts[i] ? ' on' : ''}`, text: darts[i] ? dartText(darts[i]) : '–' }));
    const numbers = Array.from({ length: 20 }, (_, i) => i + 1).map((n) => el('button', {
      type: 'button', class: 'key cell',
      on: { click: () => onDart({ segment: n, multiplier }) }
    }, el('span', { text: String(n) }), mode ? el('small', { text: String(n * multiplier) }) : null));
    const toggleKey = (value, label) => el('button', {
      type: 'button', class: `key toggle${mode === value ? ' active' : ''}`, 'aria-pressed': mode === value ? 'true' : 'false',
      text: label, on: { click: () => toggle(value) }
    });
    root.replaceChildren(...[
      el('div', { class: 'dart-row' }, ...slots,
        el('div', { class: 'dart-sum' }, el('small', { text: 'Summe' }), String(sum),
          rest === null ? null : el('div', { class: 'dart-rest', text: `Rest ${rest - sum}` }))),
      el('div', { class: 'keys' },
        el('div', { class: 'keys-grid cols-2' }, toggleKey('D', 'Double'), toggleKey('T', 'Triple')),
        el('div', { class: 'keys-grid cols-5' }, ...numbers),
        el('div', { class: 'keys-grid cols-3' },
          el('button', {
            type: 'button', class: 'key cell', disabled: mode === 'T',
            on: { click: () => onDart({ segment: 25, multiplier: mode === 'D' ? 2 : 1 }) }
          }, el('span', { text: '25' }), mode === 'D' ? el('small', { text: '50' }) : null),
          el('button', { type: 'button', class: 'key cell black', text: 'Daneben', on: { click: () => onDart({ segment: 0, multiplier: 0 }) } }),
          el('button', { type: 'button', class: 'key cell outline', disabled: undoDisabled, on: { click: onUndo } }, icon(ICONS.back), 'Rückgängig')))
    ].filter(Boolean));
  }

  draw();
  return root;
}
