import { el, segment } from '../dom.js';
import { openSheet } from '../sheet.js';

const GAMES = [
  { name: 'Around the Clock', text: '1 bis 20 und Bull der Reihe nach treffen.' },
  { name: 'Score-Training', text: '10 oder 20 Aufnahmen auf ein Triple. Ergebnis ist dein Durchschnitt.' },
  { name: 'Zufalls-Checkout', text: '10 zufällige Reste zwischen 2 und 170, je 3 Darts.' }
];

/**
 * Öffnet das Einstellungs-Blatt eines Spiels.
 * @param {string} name Name des Spiels.
 * @returns {Promise<{mode: string, params: object}|null>} Modus und Parameter oder null.
 */
async function configure(name) {
  const content = el('div');
  const choice = { variant: 'all', target: 'T20', visits: 10 };
  if (name === 'Around the Clock') {
    content.append(segment([
      { label: 'Alle Felder', value: 'all' }, { label: 'Nur Doubles', value: 'doubles' }, { label: 'Nur Triples', value: 'triples' }
    ], choice.variant, (value) => { choice.variant = value; }));
  } else if (name === 'Score-Training') {
    content.append(
      segment([{ label: 'Triple 20', value: 'T20' }, { label: 'Triple 19', value: 'T19' }], choice.target, (value) => { choice.target = value; }),
      segment([{ label: '10 Aufnahmen', value: 10 }, { label: '20 Aufnahmen', value: 20 }], choice.visits, (value) => { choice.visits = value; }));
  }
  await openSheet({ title: name, content, buttons: [{ label: "Los geht's", value: true, style: 'primary' }] });
  if (name === 'Around the Clock') return { mode: 'atc', params: { variant: choice.variant } };
  if (name === 'Score-Training') return { mode: 'score', params: { target: choice.target, visits: choice.visits } };
  return { mode: 'random-checkout', params: {} };
}

/**
 * Spiele-Bildschirm mit drei Karten.
 * @param {{onStart: (spec: object) => void}} options Rückruf zum Starten einer Session.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function gamesScreen({ onStart }) {
  return el('section', { class: 'screen' },
    el('h1', { text: 'Spiele' }),
    ...GAMES.map((game) => el('div', { class: 'card' },
      el('h2', { text: game.name }),
      el('p', { class: 'muted', text: game.text }),
      el('button', {
        type: 'button', class: 'btn primary', text: 'Starten',
        on: { click: async () => {
          const spec = await configure(game.name);
          onStart({ kind: 'game', level: null, ...spec });
        } }
      }))));
}
