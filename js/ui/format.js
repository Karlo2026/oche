import { formatAverage } from '../logic/modes.js';

const integerFormat = new Intl.NumberFormat('de-DE');

/**
 * Formatiert einen Durchschnitt mit einer Nachkommastelle und Komma.
 * @param {number|null} value Durchschnitt oder null.
 * @returns {string} Text, z. B. „52,8“, bei null „–“.
 */
export function fmtAverage(value) {
  return value === null ? '–' : formatAverage(value);
}

/**
 * Formatiert eine Quote (0 bis 1) als Prozent.
 * @param {number|null} rate Quote oder null.
 * @returns {string} Text, z. B. „38,6 %“, bei null „–“.
 */
export function fmtPercent(rate) {
  return rate === null ? '–' : `${(rate * 100).toFixed(1).replace('.', ',')} %`;
}

/**
 * Formatiert eine ganze Zahl mit Tausenderpunkt.
 * @param {number|null} value Zahl oder null.
 * @returns {string} Text, z. B. „4.187“, bei null „–“.
 */
export function fmtInt(value) {
  return value === null ? '–' : integerFormat.format(value);
}
