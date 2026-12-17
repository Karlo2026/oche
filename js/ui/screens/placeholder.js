import { el } from '../dom.js';

/**
 * Baut einen Platzhalter-Bildschirm.
 * @param {string} title Titel des Bildschirms.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function placeholderScreen(title) {
  return el('section', { class: 'screen' },
    el('h1', { text: title }),
    el('p', { class: 'muted', text: 'Kommt in einer späteren Version.' })
  );
}
