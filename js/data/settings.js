import { LEVELS } from '../logic/daily.js';

const KEY = 'oche.settings';
const DEFAULTS = { theme: 'system', dailyLevel: 'beginner', inputMode: 'sum' };

/**
 * Liest die Einstellungen; fehlende oder ungültige Werte werden durch Standardwerte ersetzt.
 * @returns {{theme: string, dailyLevel: string, inputMode: string}} Einstellungen.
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
    inputMode: ['sum', 'darts'].includes(stored.inputMode) ? stored.inputMode : DEFAULTS.inputMode
  };
}

/**
 * Speichert die Einstellungen.
 * @param {{theme: string, dailyLevel: string, inputMode: string}} settings Einstellungen.
 * @returns {void}
 */
export function saveSettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

/**
 * Setzt die Darstellung am `<html>`-Element.
 * @param {'system'|'light'|'dark'} theme Darstellung.
 * @returns {void}
 */
export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light' || theme === 'dark') root.setAttribute('data-theme', theme);
  else root.removeAttribute('data-theme');
}
