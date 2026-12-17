import { el } from './dom.js';

/**
 * Öffnet ein Dialog-Blatt von unten.
 * @param {{title: string, text?: string, buttons: Array<{label: string, value: *, style?: 'primary'|'secondary'|'danger', disabled?: boolean}>, content?: Node, onOpen?: (buttons: HTMLElement[]) => void}} options Titel, Text, Knöpfe, optionaler Inhalt und optionaler Rückruf mit den Knopf-Elementen.
 * @returns {Promise<*>} Wert des gedrückten Knopfs.
 */
export function openSheet({ title, text, buttons, content, onOpen }) {
  return new Promise((resolve) => {
    const close = (value) => {
      backdrop.remove();
      resolve(value);
    };
    const row = el('div', { class: 'sheet-buttons' });
    const elements = [];
    for (const button of buttons) {
      const node = el('button', {
        type: 'button',
        class: button.style === 'primary' ? 'btn-main' : button.style === 'danger' ? 'btn-main btn-danger' : 'btn-second',
        disabled: button.disabled === true,
        text: button.label,
        on: { click: () => close(button.value) }
      });
      elements.push(node);
      row.append(node);
    }
    const backdrop = el('div', { class: 'sheet-backdrop' },
      el('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        el('h2', { text: title }),
        text ? el('p', { class: 'muted', text }) : null,
        content ?? null,
        row
      )
    );
    document.body.append(backdrop);
    if (onOpen) onOpen(elements);
  });
}
