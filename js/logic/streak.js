import { addDays } from './dates.js';

/**
 * Tage mit geschaffter Tagesaufgabe.
 * @param {object[]} sessions Alle Sessions.
 * @returns {Set<string>} Gezählte Tage.
 */
export function countedDays(sessions) {
  return new Set(sessions.filter((s) => s.kind === 'daily' && s.completed === true).map((s) => s.day));
}

/**
 * Aktuelle Serie in Tagen.
 * @param {object[]} sessions Alle Sessions.
 * @param {string} today Heutiger Tag als `YYYY-MM-DD`.
 * @returns {number} Länge der Serie; heute offen zählt die Serie bis gestern.
 */
export function currentStreak(sessions, today) {
  const days = countedDays(sessions);
  let day = days.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = addDays(day, -1);
  }
  return count;
}

/**
 * Längste Serie direkt aufeinanderfolgender Tage.
 * @param {object[]} sessions Alle Sessions.
 * @returns {number} Länge der längsten Serie.
 */
export function longestStreak(sessions) {
  const days = countedDays(sessions);
  let longest = 0;
  for (const day of days) {
    if (days.has(addDays(day, -1))) continue;
    let length = 0;
    for (let next = day; days.has(next); next = addDays(next, 1)) length++;
    longest = Math.max(longest, length);
  }
  return longest;
}

/**
 * Anzahl verschiedener Trainingstage von „Ich“ (Spieler 0).
 * @param {object[]} visits Alle Aufnahmen; Aufnahmen anderer Spieler werden ignoriert.
 * @returns {number} Anzahl Tage.
 */
export function trainingDays(visits) {
  return new Set(visits.filter((visit) => (visit.player ?? 0) === 0).map((visit) => visit.day)).size;
}

/**
 * Wurde die Tagesaufgabe heute geschafft?
 * @param {object[]} sessions Alle Sessions.
 * @param {string} today Heutiger Tag als `YYYY-MM-DD`.
 * @returns {boolean} true, wenn heute gezählt ist.
 */
export function isDailyDoneToday(sessions, today) {
  return countedDays(sessions).has(today);
}
