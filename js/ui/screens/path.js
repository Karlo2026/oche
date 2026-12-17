import { ICONS, el, icon, mainButton, pageTitle } from '../dom.js';
import { openSheet } from '../sheet.js';
import { CHAPTERS, LEVEL_COUNT, completedLevels, currentLevel, levelInfo } from '../../logic/levels.js';

/**
 * Nummer des ersten Levels eines Kapitels.
 * @param {number} chapter Kapitel ab 1.
 * @returns {number} Erstes Level.
 */
function firstLevel(chapter) {
  return 1 + CHAPTERS.slice(0, chapter - 1).reduce((sum, c) => sum + c.size, 0);
}

/**
 * Pfad-Bildschirm mit Kapitelwahl und Levelliste.
 * @param {{sessions: object[], onStartLevel: (level: number) => void}} options Alle Sessions und Rückruf zum Starten eines Levels.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function pathScreen({ sessions, onStartLevel }) {
  const done = completedLevels(sessions);
  const current = currentLevel(sessions);
  let chapter = levelInfo(current).chapter;
  const root = el('section', { class: 'screen' });

  /**
   * Zeile eines Levels.
   * @param {number} n Level.
   * @returns {HTMLElement} Die Zeile.
   */
  function levelRow(n) {
    const info = levelInfo(n);
    const isDone = done.has(n);
    const isCurrent = n === current && !isDone;
    const text = el('div', { class: 'text' }, info.title, el('small', { text: info.category }));
    if (isDone) {
      return el('button', {
        type: 'button', class: 'level-row done', 'data-level': n,
        on: {
          click: async () => {
            const answer = await openSheet({
              title: `Level ${n} nochmal spielen?`,
              buttons: [{ label: 'Abbrechen', value: false, style: 'secondary' }, { label: 'Spielen', value: true, style: 'primary' }]
            });
            if (answer) onStartLevel(n);
          }
        }
      }, el('span', { class: 'circle' }, icon(ICONS.check)), text);
    }
    if (isCurrent) {
      return el('div', { class: 'level-row current', 'data-level': n },
        el('span', { class: 'circle', text: String(n) }), text, mainButton('Starten', () => onStartLevel(n), true));
    }
    const lock = icon(ICONS.lock);
    lock.className = 'lock';
    lock.setAttribute('role', 'img');
    lock.setAttribute('aria-label', 'gesperrt');
    return el('div', { class: 'level-row locked', 'data-level': n }, el('span', { class: 'circle', text: String(n) }), text, lock);
  }

  /** Zeichnet Kapitelwahl und Liste neu. */
  function draw(scroll) {
    const size = CHAPTERS[chapter - 1].size;
    const start = firstLevel(chapter);
    const inChapter = Array.from({ length: size }, (_, i) => start + i);
    const finished = inChapter.filter((n) => done.has(n)).length;
    const go = (delta) => () => { chapter += delta; draw(false); };
    const fill = el('div', { class: 'bar-fill' });
    fill.style.width = `${(finished / size) * 100}%`;
    root.replaceChildren(
      pageTitle('Pfad', `${done.size} von ${LEVEL_COUNT}`),
      el('div', { class: 'panel chapter-box' },
        el('div', { class: 'chapter-nav' },
          el('button', { type: 'button', class: 'round-btn on-surface', 'aria-label': 'Vorheriges Kapitel', text: '‹', disabled: chapter === 1, on: { click: go(-1) } }),
          el('div', { class: 'mid' },
            el('div', { class: 'kicker', text: `Kapitel ${chapter}` }),
            el('div', { class: 'name', text: CHAPTERS[chapter - 1].name }),
            el('div', { class: 'count', text: `${finished} von ${size} geschafft` })),
          el('button', { type: 'button', class: 'round-btn on-surface', 'aria-label': 'Nächstes Kapitel', text: '›', disabled: chapter === CHAPTERS.length, on: { click: go(1) } })),
        el('div', { class: 'bar' }, fill)),
      el('div', { class: 'levels' }, ...inChapter.map(levelRow)));
    if (scroll) {
      const row = root.querySelector(`[data-level="${current}"]`);
      if (row) requestAnimationFrame(() => row.scrollIntoView({ block: 'center' }));
    }
  }

  draw(true);
  return root;
}
