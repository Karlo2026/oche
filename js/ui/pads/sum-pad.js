import { el } from '../dom.js';
import { QUICK_SUMS, isValidVisitSum } from '../../logic/darts.js';

/**
 * Pad für die Summen-Eingabe.
 * @param {{onSubmit: (total: number) => void, onUndo: () => void, undoDisabled: boolean}} options Rückrufe und Zustand von „Rückgängig“.
 * @returns {HTMLElement} Das Pad.
 */
export function sumPad({ onSubmit, onUndo, undoDisabled }) {
  let input = '';
  let invalid = false;

  const display = el('div', { class: 'pad-display' });
  const error = el('p', { class: 'pad-error danger' });
  const okButton = el('button', { type: 'button', class: 'pad-btn primary', text: 'OK', on: { click: submit } });

  /** Zeichnet Anzeige, Fehlertext und OK-Knopf neu. */
  function draw() {
    display.textContent = input === '' ? '0' : input;
    display.classList.toggle('muted', input === '');
    error.textContent = invalid ? 'Diese Summe ist mit drei Darts nicht möglich.' : '';
    okButton.disabled = input === '';
  }

  /** Prüft die Eingabe und gibt sie weiter. */
  function submit() {
    const total = Number(input);
    if (!isValidVisitSum(total)) {
      invalid = true;
      draw();
      return;
    }
    onSubmit(total);
  }

  /**
   * Ändert die Eingabe und blendet den Fehlertext aus.
   * @param {string} next Neue Eingabe.
   */
  function setInput(next) {
    input = next;
    invalid = false;
    draw();
  }

  const quick = el('div', { class: 'grid grid-3' },
    ...QUICK_SUMS.map((value) => el('button', {
      type: 'button', class: 'pad-btn', text: String(value), on: { click: () => setInput(String(value)) }
    })));

  const digit = (d) => el('button', {
    type: 'button', class: 'pad-btn', text: d,
    on: { click: () => { if (input.length < 3) setInput(input === '0' ? d : input + d); } }
  });
  const keys = el('div', { class: 'grid grid-3' },
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit),
    el('button', { type: 'button', class: 'pad-btn', text: '⌫', on: { click: () => setInput(input.slice(0, -1)) } }),
    digit('0'),
    okButton);

  const root = el('div', { class: 'pad' },
    display, error, quick, keys,
    el('button', { type: 'button', class: 'btn undo', text: 'Rückgängig', disabled: undoDisabled, on: { click: onUndo } }));
  draw();
  return root;
}
