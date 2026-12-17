import { el } from './dom.js';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * Erzeugt ein SVG-Element.
 * @param {string} name Tag-Name.
 * @param {object} attributes Attribute.
 * @param {string} [text] Textinhalt.
 * @returns {SVGElement} Das Element.
 */
function svgEl(name, attributes, text) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Liniendiagramm mit 8 Punkten.
 * @param {{values: Array<number|null>, labels: string[], format: (value: number) => string}} options Werte (null = keine Daten), Beschriftungen und Formatierung des letzten Werts.
 * @returns {HTMLElement|SVGElement} Das Diagramm oder ein Hinweistext ohne Werte.
 */
export function lineChart({ values, labels, format }) {
  const known = values.filter((value) => value !== null);
  if (known.length === 0) {
    return el('p', { class: 'muted', text: 'Noch keine Daten in den letzten 8 Wochen.' });
  }
  const min = Math.min(...known);
  const max = Math.max(...known);
  const x = (i) => 16 + (i * (334 - 16)) / (values.length - 1);
  const y = (value) => (known.length === 1 || max === min ? 68 : 112 - ((value - min) / (max - min)) * 88);

  const svg = svgEl('svg', { class: 'chart', viewBox: '0 0 350 140', role: 'img' });
  svg.append(svgEl('line', { class: 'axis', x1: 16, y1: 120, x2: 334, y2: 120 }));
  for (let i = 0; i < values.length - 1; i++) {
    if (values[i] !== null && values[i + 1] !== null) {
      svg.append(svgEl('line', { class: 'line', x1: x(i), y1: y(values[i]), x2: x(i + 1), y2: y(values[i + 1]) }));
    }
  }
  const lastIndex = values.map((value) => value !== null).lastIndexOf(true);
  values.forEach((value, i) => {
    if (value === null) return;
    const last = i === lastIndex;
    svg.append(svgEl('circle', { class: last ? 'dot last' : 'dot', cx: x(i), cy: y(value), r: last ? 5 : 3 }));
  });
  const lastX = x(lastIndex);
  svg.append(svgEl('text', {
    class: 'value', x: lastX, y: y(values[lastIndex]) - 10, 'text-anchor': lastX > 300 ? 'end' : 'middle'
  }, format(values[lastIndex])));
  labels.forEach((label, i) => {
    const anchor = i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle';
    svg.append(svgEl('text', { x: x(i), y: 134, 'text-anchor': anchor }, label));
  });
  return svg;
}
