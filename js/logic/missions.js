import { completedLevels } from './levels.js';
import { longestStreak } from './streak.js';

export const TIERS = ['bronze', 'silber', 'gold', 'platin'];
export const TIER_LABELS = { bronze: 'Bronze', silber: 'Silber', gold: 'Gold', platin: 'Platin' };

const number = new Intl.NumberFormat('de-DE');

const isScoring = (visit) => visit.context === 'scoring' || visit.context === 'x01';
const darts = (visits) => visits.flatMap((visit) => visit.darts);
const targetHits = (visits, letter) => darts(visits)
  .filter((dart) => typeof dart.target === 'string' && dart.target[0] === letter && dart.hit === true).length;

/** Definition aller Mission-Typen: Titel-Vorlage, Wertfunktion und Ziele je Stufe. */
const TYPES = [
  {
    type: 'doubles', title: (n) => `${n} Doubles treffen`, goals: [50, 250, 1000, 5000],
    value: (sessions, visits) => targetHits(visits, 'D') + visits.filter((v) => v.inputMode === 'sum' && v.checkout === true).length
  },
  { type: 'triples', title: (n) => `${n} Triples treffen`, goals: [40, 200, 800, 4000], value: (sessions, visits) => targetHits(visits, 'T') },
  {
    type: 'daily', title: (n) => `${n} Tageschallenges schaffen`, goals: [10, 50, 150, 365],
    value: (sessions) => sessions.filter((s) => s.kind === 'daily' && s.completed === true).length
  },
  { type: 'streak', title: (n) => `Serie von ${n} Tagen`, goals: [7, 30, 100, 365], value: (sessions) => longestStreak(sessions) },
  {
    type: 'darts', title: (n) => `${n} Darts werfen`, goals: [1000, 10000, 50000, 200000],
    value: (sessions, visits) => visits.reduce((sum, v) => sum + v.dartsThrown, 0)
  },
  { type: 'checkouts', title: (n) => `${n} Checkouts`, goals: [10, 100, 500, 2000], value: (sessions, visits) => visits.filter((v) => v.checkout === true).length },
  { type: 'levels', title: (n) => `${n} Level im Pfad`, goals: [20, 100, 250, 500], value: (sessions) => completedLevels(sessions).size },
  {
    type: 'tons', title: (n) => `${n}× 100 oder mehr`, goals: [10, 100, 500, 2000],
    value: (sessions, visits) => visits.filter((v) => isScoring(v) && v.total >= 100).length
  },
  {
    type: 'max', title: (n) => `${n}× 180`, goals: [1, 10, 50, 180],
    value: (sessions, visits) => visits.filter((v) => isScoring(v) && v.total === 180).length
  },
  {
    type: 'legs', title: (n) => `${n} X01-Legs gewinnen`, goals: [5, 50, 200, 1000],
    value: (sessions, visits) => visits.filter((v) => v.context === 'x01' && v.checkout === true).length
  },
  {
    type: 'cricket', title: (n) => `${n} Cricket-Spiele beenden`, goals: [5, 25, 100, 300],
    value: (sessions) => sessions.filter((s) => s.mode === 'cricket' && s.result !== null && s.result !== undefined).length
  },
  {
    type: 'bobs', title: (n) => `Bob's 27 ${n}× durchspielen`, goals: [1, 10, 50, 100],
    value: (sessions) => sessions.filter((s) => s.mode === 'bobs' && s.completed === true).length
  }
];

/**
 * Berechnet alle 48 Missionen aus den gespeicherten Daten (nur Aufnahmen von „Ich“).
 * @param {object[]} sessions Alle Sessions.
 * @param {object[]} allVisits Alle Aufnahmen; Aufnahmen des Gasts werden ignoriert.
 * @returns {Array<{id: string, type: string, tier: string, title: string, value: number, goal: number, done: boolean}>} Missionen nach Stufe, dann in Tabellenreihenfolge.
 */
export function computeMissions(sessions, allVisits) {
  const visits = allVisits.filter((visit) => (visit.player ?? 0) === 0);
  const values = new Map(TYPES.map((entry) => [entry.type, entry.value(sessions, visits)]));
  const missions = [];
  TIERS.forEach((tier, tierIndex) => {
    for (const entry of TYPES) {
      const goal = entry.goals[tierIndex];
      const value = values.get(entry.type);
      missions.push({
        id: `${entry.type}-${tier}`,
        type: entry.type,
        tier,
        title: entry.title(number.format(goal)),
        value,
        goal,
        done: value >= goal
      });
    }
  });
  return missions;
}
