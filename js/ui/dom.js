/**
 * Erzeugt ein Element.
 * @param {string} tag Tag-Name.
 * @param {object} [props] `class`, `text`, `on` (Objekt Ereignisname → Funktion), alle anderen Schlüssel werden als Attribute gesetzt (false/null/undefined werden ausgelassen).
 * @param {...(Node|string|null|undefined|false)} children Kinder; Texte werden zu Textknoten.
 * @returns {HTMLElement} Das neue Element.
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === false || value === null || value === undefined) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'on') {
      for (const [name, handler] of Object.entries(value)) node.addEventListener(name, handler);
    } else node.setAttribute(key, value === true ? '' : value);
  }
  append(node, children);
  return node;
}

/**
 * Hängt Kinder an ein Element an.
 * @param {HTMLElement} node Zielelement.
 * @param {Array<Node|string|null|undefined|false>} children Kinder; Leeres wird übersprungen.
 * @returns {void}
 */
export function append(node, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/**
 * Entfernt alle Kinder eines Elements.
 * @param {HTMLElement} node Zielelement.
 * @returns {void}
 */
export function clear(node) {
  node.replaceChildren();
}

/**
 * Erzeugt ein Linien-Icon (24 × 24, Strichstärke 2, keine Füllung).
 * @param {string} shapes SVG-Formen als Markup (feste Zeichenkette aus dem Code).
 * @returns {HTMLElement} Element mit dem Icon.
 */
export function icon(shapes) {
  const wrapper = document.createElement('span');
  wrapper.className = 'icon';
  wrapper.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
  return wrapper;
}

/**
 * Erzeugt einen Segment-Schalter.
 * @param {Array<{label: string, value: string}>} options Auswahl.
 * @param {string} value Aktueller Wert.
 * @param {(value: string) => void} onChange Wird bei Auswahl aufgerufen.
 * @param {boolean} [disabled] Ob der Schalter gesperrt ist.
 * @returns {HTMLElement} Der Schalter.
 */
export function segment(options, value, onChange, disabled = false) {
  const root = el('div', { class: 'segment', role: 'group' });
  for (const option of options) {
    root.append(el('button', {
      type: 'button',
      class: option.value === value ? 'active' : '',
      'aria-pressed': option.value === value ? 'true' : 'false',
      disabled,
      text: option.label,
      on: {
        click: () => {
          for (const button of root.children) {
            button.classList.remove('active');
            button.setAttribute('aria-pressed', 'false');
          }
          const own = root.children[options.indexOf(option)];
          own.classList.add('active');
          own.setAttribute('aria-pressed', 'true');
          onChange(option.value);
        }
      }
    }));
  }
  return root;
}

/** Linien-Icons (Formen für `icon`). */
export const ICONS = {
  back: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cross: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M4.9 4.9L7 7"/><path d="M17 17l2.1 2.1"/><path d="M4.9 19.1L7 17"/><path d="M17 7l2.1-2.1"/>',
  backspace: '<path d="M9 5h11v14H9l-6-7z"/><path d="M13 9l4 6"/><path d="M17 9l-4 6"/>'
};

/**
 * Erzeugt einen Hauptknopf (Kapsel, Fläche `--accent`).
 * @param {string} label Beschriftung.
 * @param {() => void} onClick Rückruf.
 * @param {boolean} [small] Kleine Ausführung (40 px hoch, nicht volle Breite).
 * @returns {HTMLElement} Der Knopf.
 */
export function mainButton(label, onClick, small = false) {
  return el('button', { type: 'button', class: `btn-main${small ? ' small' : ''}`, text: label, on: { click: onClick } });
}

/**
 * Erzeugt einen Zweitknopf (Kapsel, Rahmen 2 px `--text`).
 * @param {string} label Beschriftung.
 * @param {() => void} onClick Rückruf.
 * @param {{small?: boolean, disabled?: boolean, iconShapes?: string}} [options] Kleine Ausführung, gesperrt, Icon vor dem Text.
 * @returns {HTMLElement} Der Knopf.
 */
export function secondButton(label, onClick, { small = false, disabled = false, iconShapes = null } = {}) {
  return el('button', { type: 'button', class: `btn-second${small ? ' small' : ''}`, disabled, on: { click: onClick } },
    iconShapes ? icon(iconShapes) : null, label);
}

/**
 * Erzeugt das Zeichen „erledigt“ (Kreis 20 px mit Haken).
 * @returns {HTMLElement} Das Zeichen.
 */
export function doneMark() {
  const mark = el('span', { class: 'mark-done', role: 'img', 'aria-label': 'erledigt' });
  mark.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 12.5l4 4L18 8"/></svg>';
  return mark;
}

/**
 * Erzeugt das Zeichen „offen“ (Kreis 20 px mit Rand).
 * @returns {HTMLElement} Das Zeichen.
 */
export function openMark() {
  return el('span', { class: 'mark-open', role: 'img', 'aria-label': 'offen' });
}

/**
 * Erzeugt den Titel einer Seite (28 px 900), optional mit Zusatz rechts.
 * @param {string} title Titel.
 * @param {...(Node|string|null)} extra Zusatz rechts.
 * @returns {HTMLElement} Die Titelzeile.
 */
export function pageTitle(title, ...extra) {
  return el('div', { class: 'page-title' }, el('h1', { text: title }), extra.length ? el('div', { class: 'extra' }, ...extra) : null);
}
