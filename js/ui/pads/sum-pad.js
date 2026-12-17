import { ICONS, el, icon, secondButton } from '../dom.js';
import { QUICK_SUMS, isValidVisitSum } from '../../logic/darts.js';

/**
 * Pad für die Summen-Eingabe.
 * @param {{onSubmit: (total: number) => void, onInput: (text: string) => void, onUndo: () => void, undoDisabled: boolean}} options Rückruf für die fertige Summe, für jede Änderung der Eingabe (die Anzeige steht im Session-Bildschirm) und für „Rückgängig“.
 * @returns {HTMLElement} Das Pad.
 */
export function sumPad({ onSubmit, onInput, onUndo, undoDisabled }) {
  let input = '';
  let invalid = false;

  const error = el('p', { class: 'pad-error' });
  const okButton = el('button', { type: 'button', class: 'key ok', text: 'OK', on: { click: submit } });

  /** Zeichnet Fehlertext und OK-Taste neu und meldet die Eingabe. */
  function draw() {
    onInput(input);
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

  const digit = (d) => el('button', {
    type: 'button', class: 'key digit', text: d,
    on: { click: () => { if (input.length < 3) setInput(input === '0' ? d : input + d); } }
  });
  const backspace = el('button', {
    type: 'button', class: 'key digit soft', 'aria-label': 'Ziffer löschen', on: { click: () => setInput(input.slice(0, -1)) }
  }, icon(ICONS.backspace));
  okButton.classList.add('digit');

  const root = el('div', { class: 'pad' },
    error,
    el('div', { class: 'keys keys-sum' },
      el('div', { class: 'keys-grid cols-3' }, ...QUICK_SUMS.map((value) => el('button', {
        type: 'button', class: 'key quick', text: String(value), on: { click: () => setInput(String(value)) }
      }))),
      el('div', { class: 'keys-grid cols-3' },
        ...'123456789'.split('').map(digit), backspace, digit('0'), okButton)),
    secondButton('Rückgängig', onUndo, { small: true, disabled: undoDisabled, iconShapes: ICONS.back }));
  draw();
  return root;
}
