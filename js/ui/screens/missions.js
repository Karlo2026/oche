import { el, pageHead } from '../dom.js';
import { TIERS, TIER_LABELS, computeMissions } from '../../logic/missions.js';
import { fmtInt } from '../format.js';

/**
 * Missionen-Bildschirm mit vier Stufen.
 * @param {{sessions: object[], visits: object[]}} options Alle Sessions und Aufnahmen.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function missionsScreen({ sessions, visits }) {
  const missions = computeMissions(sessions, visits);
  const finished = missions.filter((mission) => mission.done).length;
  const screen = el('section', { class: 'screen' }, pageHead('Missionen', el('span', { text: `${finished} von 48` })));
  for (const tier of TIERS) {
    const list = missions.filter((mission) => mission.tier === tier);
    const fill = (mission) => {
      const bar = el('div', { class: 'bar-fill' });
      bar.style.width = `${Math.min(1, mission.value / mission.goal) * 100}%`;
      return bar;
    };
    screen.append(el('div', { class: 'section' },
      el('div', { class: 'tier-head' },
        el('span', { class: 'name', text: TIER_LABELS[tier] }),
        el('span', { class: 'mono13 muted', text: `${list.filter((mission) => mission.done).length} / ${list.length}` })),
      ...list.map((mission) => el('div', { class: 'mission' },
        el('div', { class: 'mission-line' },
          mission.done ? el('span', { class: 'mark strike' }) : null,
          el('span', { class: 't', text: mission.title }),
          mission.done
            ? el('span', { class: 'v done', text: 'erledigt' })
            : el('span', { class: 'v', text: `${fmtInt(Math.min(mission.value, mission.goal))} / ${fmtInt(mission.goal)}` })),
        el('div', { class: 'bar' }, fill(mission))))));
  }
  return screen;
}
