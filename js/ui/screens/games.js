import { el, mainButton, pageTitle, segment } from '../dom.js';
import { openSheet } from '../sheet.js';
import { getAllSessions, getAllVisits } from '../../data/db.js';
import { BOT_LEVELS, dynamicStrength } from '../../logic/bot.js';
import { x01Opponent } from '../../logic/modes.js';

const GAMES = [
  { name: 'X01', text: '301 oder 501, Double-Out, allein, gegen einen Gast oder einen Bot.' },
  { name: 'Cricket', text: '20 bis 15 und Bull schließen, allein oder gegen einen Gast.' },
  { name: "Bob's 27", text: 'Alle Doppel der Reihe nach. Wer nichts trifft, verliert Punkte.' },
  { name: 'Around the Clock', text: '1 bis 20 und Bull der Reihe nach treffen.' },
  { name: 'Score-Training', text: '10 oder 20 Aufnahmen auf ein Triple. Ergebnis ist dein Durchschnitt.' },
  { name: 'Zufalls-Checkout', text: '10 zufällige Reste zwischen 2 und 170, je 3 Darts.' }
];

const PLAYERS = [{ label: 'Allein', value: 1 }, { label: 'Gegen Gast', value: 2 }];
const OPPONENTS = [
  { label: 'Allein', value: 'none' }, { label: 'Gast', value: 'guest' }, { label: 'Bot', value: 'bot' }, { label: 'Dynamisch', value: 'dynamic' }
];

/**
 * Öffnet das Einstellungs-Blatt von X01 mit Gegnerwahl.
 * @returns {Promise<{mode: string, params: object}>} Modus und Parameter.
 */
async function configureX01() {
  const [sessions, visits] = await Promise.all([getAllSessions(), getAllVisits()]);
  const botGames = sessions.filter((s) => s.mode === 'x01' && ['bot', 'dynamic'].includes(x01Opponent(s.params)));
  const lastBot = botGames.filter((s) => s.params.opponent === 'bot').sort((a, b) => (a.startedAt < b.startedAt ? -1 : 1)).pop();
  const choice = { start: 501, legsToWin: 1, opponent: 'none', level: lastBot?.params.botLevel ?? 4 };
  const firstPlayer = botGames.length % 2;
  let dynamic = null;
  let run = 0;
  let startButton = null;
  const area = el('div', { class: 'screen' });

  /** Zeichnet den Bereich unter der Gegnerwahl und setzt „Starten“. */
  function drawArea() {
    area.replaceChildren();
    if (startButton) startButton.disabled = false;
    if (choice.opponent === 'bot') {
      const info = BOT_LEVELS[choice.level - 1];
      area.append(
        el('div', { class: 'setting-label', text: 'Stärke' }),
        el('div', { class: 'bot-chips' }, ...BOT_LEVELS.map((entry) => el('button', {
          type: 'button', class: `chip${entry.level === choice.level ? ' active' : ''}`, text: String(entry.level),
          'aria-pressed': entry.level === choice.level ? 'true' : 'false',
          on: { click: () => { choice.level = entry.level; drawArea(); } }
        }))),
        el('p', { class: 'bot-info', text: `Bot ${info.level} · Schnitt ca. ${info.average}` }));
    } else if (choice.opponent === 'dynamic') {
      const mine = ++run;
      dynamic = null;
      if (startButton) startButton.disabled = true;
      area.append(el('div', { class: 'panel' }, el('p', { class: 'muted', text: 'Stärke wird berechnet …' })));
      setTimeout(() => {
        const strength = dynamicStrength(sessions, visits, { start: choice.start, legsToWin: choice.legsToWin, firstPlayer });
        if (mine !== run || choice.opponent !== 'dynamic') return;
        dynamic = strength;
        area.replaceChildren(el('div', { class: 'panel' }, ...(strength.unlocked
          ? [
            el('div', { class: 'big-line', text: `Schnitt ca. ${strength.average}` }),
            el('p', { class: 'chance', text: `Deine Gewinnchance: ${strength.chance} %` }),
            el('p', { class: 'note', text: `Bilanz: ${strength.wins} Siege · ${strength.losses} Niederlagen` }),
            el('p', { class: 'note', text: 'Die Stärke wird vor jedem Spiel neu berechnet und bleibt im Spiel gleich.' })]
          : [
            el('div', { class: 'locked-title', text: 'Noch gesperrt' }),
            el('p', { class: 'muted', text: `Der dynamische Bot wird nach 3 beendeten Spielen gegen einen normalen Bot freigeschaltet. Noch ${strength.gamesLeft}.` })])));
        if (startButton) startButton.disabled = !strength.unlocked;
      }, 0);
    } else {
      run++;
    }
  }

  const opponentSegment = segment(OPPONENTS, choice.opponent, (value) => { choice.opponent = value; drawArea(); });
  opponentSegment.classList.add('small');
  const content = el('div', { class: 'screen' },
    segment([{ label: '301', value: 301 }, { label: '501', value: 501 }], choice.start, (value) => {
      choice.start = value;
      if (choice.opponent === 'dynamic') drawArea();
    }),
    segment([{ label: '1 Leg', value: 1 }, { label: 'Best of 3', value: 2 }, { label: 'Best of 5', value: 3 }], choice.legsToWin, (value) => {
      choice.legsToWin = value;
      if (choice.opponent === 'dynamic') drawArea();
    }),
    opponentSegment,
    area);
  await openSheet({
    title: 'X01', content, buttons: [{ label: 'Starten', value: true, style: 'primary' }],
    onOpen: ([button]) => { startButton = button; }
  });
  const none = { botLevel: null, botSigma: null, botAverage: null, botSeed: null };
  const base = { start: choice.start, legsToWin: choice.legsToWin, firstPlayer: choice.opponent === 'none' || choice.opponent === 'guest' ? 0 : firstPlayer };
  let params;
  if (choice.opponent === 'none') params = { ...base, players: 1, opponent: 'none', ...none };
  else if (choice.opponent === 'guest') params = { ...base, players: 2, opponent: 'guest', ...none };
  else if (choice.opponent === 'bot') {
    const info = BOT_LEVELS[choice.level - 1];
    params = { ...base, players: 2, opponent: 'bot', botLevel: info.level, botSigma: info.sigma, botAverage: info.average, botSeed: crypto.randomUUID() };
  } else {
    params = { ...base, players: 2, opponent: 'dynamic', botLevel: null, botSigma: dynamic.sigma, botAverage: dynamic.average, botSeed: crypto.randomUUID() };
  }
  return { mode: 'x01', params };
}

/**
 * Öffnet das Einstellungs-Blatt eines Spiels.
 * @param {string} name Name des Spiels.
 * @returns {Promise<{mode: string, params: object}>} Modus und Parameter.
 */
async function configure(name) {
  if (name === 'X01') return configureX01();
  const content = el('div', { class: 'screen' });
  const choice = { variant: 'all', target: 'T20', visits: 10, start: 501, legsToWin: 1, players: 1 };
  const pick = (key) => (value) => { choice[key] = value; };
  if (name === 'Cricket') {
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
    pageTitle('Spiele'),
    ...GAMES.map((game) => el('div', { class: 'game-card' },
      el('div', { class: 'game-name', text: game.name }),
      el('div', { class: 'game-desc', text: game.text }),
      mainButton('Starten', async () => {
        const spec = await configure(game.name);
        onStart({ kind: 'game', level: null, ...spec });
      }, true))));
}
