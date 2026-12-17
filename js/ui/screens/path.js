import { el, pageHead } from '../dom.js';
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
    const locked = !isDone && !isCurrent;
    const text = el('div', { class: 'text' }, info.title, el('small', { text: info.category }));
    const num = el('div', { class: 'num' }, el('span', { class: isDone ? 'strike' : '', text: String(n) }));
    if (isDone) {
      return el('button', {
        type: 'button', class: 'level-row', 'data-level': n,
        on: {
          click: async () => {
            const answer = await openSheet({
              title: `Level ${n} nochmal spielen?`,
              buttons: [{ label: 'Abbrechen', value: false, style: 'secondary' }, { label: 'Spielen', value: true, style: 'primary' }]
            });
            if (answer) onStartLevel(n);
          }
        }
      }, num, text, el('div', { class: 'state', text: 'geschafft' }));
    }
    if (isCurrent) {
      return el('div', { class: 'level-row current', 'data-level': n }, num, text,
        el('button', { type: 'button', class: 'start', text: 'Starten', on: { click: () => onStartLevel(n) } }));
    }
    return el('div', { class: `level-row${locked ? ' locked' : ''}`, 'data-level': n }, num, text, el('div', { class: 'state', text: 'gesperrt' }));
  }

  /** Zeichnet Kapitelwahl und Liste neu. */
  function draw(scroll) {
    const size = CHAPTERS[chapter - 1].size;
    const start = firstLevel(chapter);
    const inChapter = Array.from({ length: size }, (_, i) => start + i);
    const finished = inChapter.filter((n) => done.has(n)).length;
    const go = (delta) => () => { chapter += delta; draw(false); };
    root.replaceChildren(
      pageHead('Pfad', el('span', { text: `${done.size} von ${LEVEL_COUNT}` })),
      el('div', { class: 'chapter-nav' },
        el('button', { type: 'button', 'aria-label': 'Vorheriges Kapitel', text: '‹', disabled: chapter === 1, on: { click: go(-1) } }),
        el('div', { class: 'mid' },
          el('div', { class: 'name', text: `Kapitel ${chapter} · ${CHAPTERS[chapter - 1].name}` }),
          el('div', { class: 'mono13 muted', text: `${finished} von ${size} geschafft` })),
        el('button', { type: 'button', 'aria-label': 'Nächstes Kapitel', text: '›', disabled: chapter === CHAPTERS.length, on: { click: go(1) } })),
      el('div', { class: 'levels' }, ...inChapter.map(levelRow)));
    if (scroll) {
      const row = root.querySelector(`[data-level="${current}"]`);
      if (row) requestAnimationFrame(() => row.scrollIntoView({ block: 'center' }));
    }
  }

  draw(true);
  return root;
}
