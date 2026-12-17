/**
 * Zweistellige Zahl mit führender Null.
 * @param {number} n Zahl.
 * @returns {string} Text mit mindestens zwei Stellen.
 */
function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Zerlegt einen Tages-Schlüssel in Jahr, Monat, Tag.
 * @param {string} day Tag als `YYYY-MM-DD`.
 * @returns {number[]} Jahr, Monat, Tag.
 */
function parseDay(day) {
  return day.split('-').map(Number);
}

/**
 * Lokales Datum als Tages-Schlüssel.
 * @param {Date} date Datum.
 * @returns {string} Tag als `YYYY-MM-DD`.
 */
export function dayKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Verschiebt einen Tag um n Tage (ohne Zeitzonenfehler).
 * @param {string} day Tag als `YYYY-MM-DD`.
 * @param {number} n Anzahl Tage, auch negativ.
 * @returns {string} Neuer Tag als `YYYY-MM-DD`.
 */
export function addDays(day, n) {
  const [y, m, d] = parseDay(day);
  const shifted = new Date(Date.UTC(y, m - 1, d + n));
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

/**
 * Anzahl Tage seit 2026-01-01.
 * @param {string} day Tag als `YYYY-MM-DD`.
 * @returns {number} Tagesindex, kann negativ sein.
 */
export function dayIndex(day) {
  const [y, m, d] = parseDay(day);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 0, 1)) / 86400000);
}

/**
 * Montag der Woche eines Tages.
 * @param {string} day Tag als `YYYY-MM-DD`.
 * @returns {string} Montag der Woche als `YYYY-MM-DD`.
 */
export function weekStart(day) {
  const [y, m, d] = parseDay(day);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}
