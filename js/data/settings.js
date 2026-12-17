import { LEVELS } from '../logic/daily.js';

const KEY = 'oche.settings';
const DEFAULTS = { theme: 'system', dailyLevel: 'beginner', inputMode: 'sum', colorScheme: 'papier' };

/** Farbschemata in der Reihenfolge der Auswahl. */
export const COLOR_SCHEMES = [
  { value: 'papier', label: 'Papier' },
  { value: 'lavendel', label: 'Lavendel' },
  { value: 'kreide', label: 'Kreide' },
  { value: 'ozean', label: 'Ozean' },
  { value: 'tafel', label: 'Tafel' }
];

/**
 * Liest die Einstellungen; fehlende oder ungültige Werte werden durch Standardwerte ersetzt.
 * @returns {{theme: string, dailyLevel: string, inputMode: string, colorScheme: string}} Einstellungen.
 */
export function loadSettings() {
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    stored = {};
  }
  return {
    theme: ['system', 'light', 'dark'].includes(stored.theme) ? stored.theme : DEFAULTS.theme,
    dailyLevel: LEVELS.includes(stored.dailyLevel) ? stored.dailyLevel : DEFAULTS.dailyLevel,
    inputMode: ['sum', 'darts'].includes(stored.inputMode) ? stored.inputMode : DEFAULTS.inputMode,
    colorScheme: COLOR_SCHEMES.some((scheme) => scheme.value === stored.colorScheme) ? stored.colorScheme : DEFAULTS.colorScheme
  };
}

/**
 * Speichert die Einstellungen.
 * @param {{theme: string, dailyLevel: string, inputMode: string, colorScheme: string}} settings Einstellungen.
 * @returns {void}
 */
export function saveSettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

/**
 * Setzt Darstellung und Farbschema am `<html>`-Element und die Statusleistenfarbe (`theme-color`) auf den Wert von `--bg`.
 * @param {{theme: string, colorScheme: string}} settings Einstellungen.
 * @returns {void}
 */
export function applyAppearance(settings) {
  const root = document.documentElement;
  if (settings.theme === 'light' || settings.theme === 'dark') root.setAttribute('data-theme', settings.theme);
  else root.removeAttribute('data-theme');
  root.setAttribute('data-scheme', settings.colorScheme);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
}

/**
 * Liest `--bg`, `--soft` und `--accent` eines Farbschemas in der gerade gültigen Darstellung.
 * @param {string} scheme Farbschema.
 * @returns {string[]} Drei Farbwerte.
 */
export function schemeColors(scheme) {
  const root = document.documentElement;
  const before = root.getAttribute('data-scheme');
  root.setAttribute('data-scheme', scheme);
  const style = getComputedStyle(root);
  const colors = ['--bg', '--soft', '--accent'].map((name) => style.getPropertyValue(name).trim());
  root.setAttribute('data-scheme', before);
  return colors;
}
