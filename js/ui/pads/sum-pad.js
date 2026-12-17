import { el, icon } from '../dom.js';
import { isValidVisitSum } from '../../logic/darts.js';

const TOP_ROW = [26, 41, 45, 81, 85];
const BACKSPACE = '<path d="M9 5h11v14H9l-6-7z"/><path d="M13 9l4 6"/><path d="M17 9l-4 6"/>';

/**
 * Pad für die Summen-Eingabe.
 * @param {{onSubmit: (total: number) => void, onUndo: () => void, undoDisabled: boolean}} options Rückrufe und Zustand von „Rückgängig“.
 * @returns {HTMLElement} Das Pad.
 */
export function sumPad({ onSubmit, onUndo, undoDisabled }) {
  let input = '';
  let invalid = false;

  const display = el('div', { class: 'pad-display' });
  const error = el('p', { class: 'pad-error' });
  const okButton = el('button', { type: 'button', class: 'key ok', text: 'OK', on: { click: submit } });

  /** Zeichnet Anzeige, Fehlertext und OK-Taste neu. */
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

  const quick = (value, className) => el('button', {
    type: 'button', class: className, text: String(value), on: { click: () => setInput(String(value)) }
  });
  const digit = (d) => el('button', {
    type: 'button', class: 'key', text: d,
    on: { click: () => { if (input.length < 3) setInput(input === '0' ? d : input + d); } }
  });
  const backspace = el('button', {
    type: 'button', class: 'key alt', 'aria-label': 'Ziffer löschen', on: { click: () => setInput(input.slice(0, -1)) }
  }, icon(BACKSPACE));

  const root = el('div', { class: 'pad' },
    display, error,
    el('button', { type: 'button', class: 'link-btn', text: 'Rückgängig', disabled: undoDisabled, on: { click: onUndo } }),
    el('div', { class: 'keys' },
      el('div', { class: 'keys-grid cols-5' }, ...TOP_ROW.map((value) => quick(value, 'key alt quick'))),
      el('div', { class: 'keys-grid cols-4' },
        digit('7'), digit('8'), digit('9'), quick(60, 'key alt'),
        digit('4'), digit('5'), digit('6'), quick(100, 'key alt'),
        digit('1'), digit('2'), digit('3'), quick(140, 'key alt'),
        backspace, digit('0'), okButton, quick(180, 'key alt'))));
  draw();
  return root;
}
