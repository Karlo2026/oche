import { el, linkButton, pageHead, segment } from '../dom.js';
import { openSheet } from '../sheet.js';

const GAMES = [
  { name: 'X01', text: '301 oder 501, Double-Out, allein oder gegen einen Gast.' },
  { name: 'Cricket', text: '20 bis 15 und Bull schließen, allein oder gegen einen Gast.' },
  { name: "Bob's 27", text: 'Alle Doppel der Reihe nach. Wer nichts trifft, verliert Punkte.' },
  { name: 'Around the Clock', text: '1 bis 20 und Bull der Reihe nach treffen.' },
  { name: 'Score-Training', text: '10 oder 20 Aufnahmen auf ein Triple. Ergebnis ist dein Durchschnitt.' },
  { name: 'Zufalls-Checkout', text: '10 zufällige Reste zwischen 2 und 170, je 3 Darts.' }
];

const PLAYERS = [{ label: 'Allein', value: 1 }, { label: 'Gegen Gast', value: 2 }];

/**
 * Öffnet das Einstellungs-Blatt eines Spiels.
 * @param {string} name Name des Spiels.
 * @returns {Promise<{mode: string, params: object}>} Modus und Parameter.
 */
async function configure(name) {
  const content = el('div');
  const choice = { variant: 'all', target: 'T20', visits: 10, start: 501, legsToWin: 1, players: 1 };
  const pick = (key) => (value) => { choice[key] = value; };
  if (name === 'X01') {
    content.append(
      segment([{ label: '301', value: 301 }, { label: '501', value: 501 }], choice.start, pick('start')),
      segment([{ label: '1 Leg', value: 1 }, { label: 'Best of 3', value: 2 }, { label: 'Best of 5', value: 3 }], choice.legsToWin, pick('legsToWin')),
      segment(PLAYERS, choice.players, pick('players')));
  } else if (name === 'Cricket') {
    content.append(segment(PLAYERS, choice.players, pick('players')));
  } else if (name === 'Around the Clock') {
    content.append(segment([
      { label: 'Alle Felder', value: 'all' }, { label: 'Nur Doubles', value: 'doubles' }, { label: 'Nur Triples', value: 'triples' }
    ], choice.variant, pick('variant')));
  } else if (name === 'Score-Training') {
    content.append(
      segment([{ label: 'Triple 20', value: 'T20' }, { label: 'Triple 19', value: 'T19' }], choice.target, pick('target')),
      segment([{ label: '10 Aufnahmen', value: 10 }, { label: '20 Aufnahmen', value: 20 }], choice.visits, pick('visits')));
  }
  await openSheet({ title: name, content, buttons: [{ label: "Los geht's", value: true, style: 'primary' }] });
  switch (name) {
    case 'X01': return { mode: 'x01', params: { start: choice.start, legsToWin: choice.legsToWin, players: choice.players } };
    case 'Cricket': return { mode: 'cricket', params: { players: choice.players } };
    case "Bob's 27": return { mode: 'bobs', params: {} };
    case 'Around the Clock': return { mode: 'atc', params: { variant: choice.variant } };
    case 'Score-Training': return { mode: 'score', params: { target: choice.target, visits: choice.visits } };
    default: return { mode: 'random-checkout', params: {} };
  }
}

/**
 * Spiele-Bildschirm als Liste.
 * @param {{onStart: (spec: object) => void}} options Rückruf zum Starten einer Session.
 * @returns {HTMLElement} Der Bildschirm.
 */
export function gamesScreen({ onStart }) {
  return el('section', { class: 'screen' },
    pageHead('Spiele'),
    ...GAMES.map((game) => el('div', { class: 'game-row' },
      el('div', { class: 'game-text' },
        el('div', { class: 'game-name', text: game.name }),
        el('div', { class: 'muted game-desc', text: game.text })),
      linkButton('Starten', async () => {
        const spec = await configure(game.name);
        onStart({ kind: 'game', level: null, ...spec });
      }))));
}
