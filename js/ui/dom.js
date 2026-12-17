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

/**
 * Erzeugt einen Pfeil nach rechts (22 × 22, Linie 2 px, eckige Enden).
 * @returns {HTMLElement} Element mit dem Pfeil.
 */
export function arrow() {
  const wrapper = document.createElement('span');
  wrapper.className = 'icon';
  wrapper.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="butt" stroke-linejoin="miter" aria-hidden="true"><path d="M3 11h16"/><path d="M12 4l7 7-7 7"/></svg>';
  return wrapper;
}

/**
 * Erzeugt den Hauptknopf (Text links, Pfeil rechts).
 * @param {string} label Beschriftung.
 * @param {() => void} onClick Rückruf.
 * @returns {HTMLElement} Der Knopf.
 */
export function mainButton(label, onClick) {
  return el('button', { type: 'button', class: 'main-btn', on: { click: onClick } }, el('span', { text: label }), arrow());
}

/**
 * Erzeugt einen Nebenknopf (unterstrichener Text).
 * @param {string} label Beschriftung.
 * @param {() => void} onClick Rückruf.
 * @param {boolean} [disabled] Ob der Knopf gesperrt ist.
 * @returns {HTMLElement} Der Knopf.
 */
export function linkButton(label, onClick, disabled = false) {
  return el('button', { type: 'button', class: 'link-btn', disabled, text: label, on: { click: onClick } });
}

/**
 * Erzeugt die Kopfzeile einer Seite (Titel links, Zusatz rechts, Linie darunter).
 * @param {string} title Titel.
 * @param {...(Node|string|null)} extra Zusatz rechts.
 * @returns {HTMLElement} Die Kopfzeile.
 */
export function pageHead(title, ...extra) {
  return el('div', { class: 'page-head' }, el('h1', { text: title }), extra.length ? el('div', { class: 'extra' }, ...extra) : null);
}
