import { el, pageTitle } from '../dom.js';
import { TIERS, TIER_LABELS, computeMissions } from '../../logic/missions.js';
import { fmtInt } from '../format.js';

/**
 * Balken mit Füllung.
 * @param {number} share Anteil von 0 bis 1.
 * @param {string} className Zusätzliche Klassen (Höhe, Farbe).
 * @returns {HTMLElement} Der Balken.
 */
function bar(share, className) {
  const fill = el('div', { class: 'bar-fill' });
  fill.style.width = `${Math.min(1, share) * 100}%`;
  return el('div', { class: `bar ${className}` }, fill);
}

/**
 * Missionen-Bildschirm mit vier Stufen.
 * @param {{sessions: object[], visits: object[]}} options Alle Sessions und Aufnahmen.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function missionsScreen({ sessions, visits }) {
  const missions = computeMissions(sessions, visits);
  const finished = missions.filter((mission) => mission.done).length;
  const screen = el('section', { class: 'screen' },
    pageTitle('Missionen'),
    el('div', { class: 'panel' },
      el('h2', { text: `${finished} von 48 Abzeichen` }),
      bar(finished / 48, 'h10 accent')));
  for (const tier of TIERS) {
    const list = missions.filter((mission) => mission.tier === tier);
    screen.append(
      el('div', { class: 'tier-head' },
        el('span', { class: 'name', text: TIER_LABELS[tier] }),
        el('span', { class: 'count', text: `${list.filter((mission) => mission.done).length} / ${list.length}` })),
      el('div', { class: 'missions-list' }, ...list.map((mission) => el('div', { class: `mission${mission.done ? ' done' : ''}` },
        el('div', { class: 'mission-line' },
          el('span', { class: 't', text: mission.title }),
          mission.done
            ? el('span', { class: 'chip-done', text: 'erledigt' })
            : el('span', { class: 'v', text: `${fmtInt(Math.min(mission.value, mission.goal))} / ${fmtInt(mission.goal)}` })),
        bar(mission.done ? 1 : mission.value / mission.goal, 'h6')))));
  }
  return screen;
}
