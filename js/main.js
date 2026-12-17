import { el, clear, icon } from './ui/dom.js';
import { placeholderScreen } from './ui/screens/placeholder.js';
import { homeScreen } from './ui/screens/home.js';
import { gamesScreen } from './ui/screens/games.js';
import { statsScreen } from './ui/screens/stats.js';
import { sessionScreen, createSession } from './ui/screens/session.js';
import { resultScreen } from './ui/screens/result.js';
import { openSettings } from './ui/screens/settings.js';
import { getAllSessions, getAllVisits, getVisitsBySession, openDb, putSession } from './data/db.js';
import { applyTheme, loadSettings, saveSettings } from './data/settings.js';
import { dayKey } from './logic/dates.js';

const TABS = [
  { route: 'home', label: 'Home', shapes: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>' },
  { route: 'pfad', label: 'Pfad', shapes: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10"/><path d="M6 12h10"/>' },
  { route: 'missionen', label: 'Missionen', shapes: '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a3 3 0 0 0 4 3"/><path d="M16 6h4v2a3 3 0 0 1-4 3"/><path d="M12 14v4"/><path d="M8 20h8"/>' },
  { route: 'statistik', label: 'Statistik', shapes: '<path d="M5 20v-8"/><path d="M12 20V5"/><path d="M19 20v-5"/>' },
  { route: 'spiele', label: 'Spiele', shapes: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' }
];

const appRoot = document.getElementById('app');
const tabbar = document.getElementById('tabbar');
const settings = loadSettings();

/** Zustand im Speicher: laufende bzw. zuletzt beendete Session und Ursprungs-Tab. */
const state = { session: null, finished: null, origin: 'home' };
let renderToken = 0;

/**
 * Startet eine neue Session und wechselt in den Session-Bildschirm.
 * @param {{kind: string, mode: string, level: string|null, params: object}} spec Art, Modus, Stufe und Parameter.
 * @returns {Promise<void>}
 */
async function startSession(spec) {
  state.origin = spec.kind === 'daily' ? 'home' : 'spiele';
  state.session = await createSession(spec);
  state.finished = null;
  location.hash = '#/session';
}

/**
 * Baut den Bildschirm zu einer Route.
 * @param {string} route Route ohne `#/`.
 * @returns {Promise<HTMLElement|null>} Der Bildschirm oder null, wenn die Route nicht angezeigt werden kann.
 */
async function buildScreen(route) {
  switch (route) {
    case 'home': {
      const [sessions, visits] = await Promise.all([getAllSessions(), getAllVisits()]);
      return homeScreen({
        settings, sessions, visits, today: dayKey(new Date()),
        onLevel: (level) => { settings.dailyLevel = level; saveSettings(settings); render(); },
        onStart: startSession,
        onSettings: () => openSettings(settings)
      });
    }
    case 'pfad': return placeholderScreen('Pfad');
    case 'missionen': return placeholderScreen('Missionen');
    case 'statistik': return statsScreen({ visits: await getAllVisits() });
    case 'spiele': return gamesScreen({ onStart: startSession });
    case 'session':
      if (!state.session) return null;
      return sessionScreen({
        session: state.session,
        settings,
        onDone: (session, status) => {
          state.finished = { session, status };
          state.session = null;
          location.hash = '#/ergebnis';
        },
        onCancel: () => {
          state.session = null;
          location.hash = `#/${state.origin}`;
        }
      });
    case 'ergebnis':
      if (!state.finished) return null;
      return resultScreen({ ...state.finished, onDone: () => { location.hash = `#/${state.origin}`; } });
    default: return null;
  }
}

/**
 * Zeichnet die Tab-Leiste und markiert den aktiven Eintrag.
 * @param {string} active Aktive Route.
 * @returns {void}
 */
function renderTabs(active) {
  clear(tabbar);
  const list = el('div', { class: 'tabs' });
  for (const tab of TABS) {
    list.append(el('a', {
      href: `#/${tab.route}`,
      class: tab.route === active ? 'active' : '',
      'aria-current': tab.route === active ? 'page' : false
    }, icon(tab.shapes), tab.label));
  }
  tabbar.append(list);
}

/**
 * Wertet den Hash aus und zeigt den passenden Bildschirm.
 * @returns {Promise<void>}
 */
async function render() {
  const token = ++renderToken;
  const route = location.hash.replace(/^#\//, '');
  const screen = await buildScreen(route);
  if (token !== renderToken) return;
  if (!screen) {
    location.replace('#/home');
    return;
  }
  const full = route === 'session' || route === 'ergebnis';
  document.body.classList.toggle('no-tabs', full);
  renderTabs(route);
  clear(appRoot);
  appRoot.append(screen);
}

/**
 * Beendet Sessions, die beim letzten Mal nicht abgeschlossen wurden.
 * @returns {Promise<void>}
 */
async function closeInterruptedSessions() {
  for (const session of await getAllSessions()) {
    if (session.endedAt !== null) continue;
    const visits = await getVisitsBySession(session.id);
    const last = visits[visits.length - 1];
    await putSession({ ...session, endedAt: last ? last.createdAt : session.startedAt, completed: false, result: null });
  }
}

/**
 * Startet die App.
 * @returns {Promise<void>}
 */
async function start() {
  applyTheme(settings.theme);
  try {
    await openDb();
  } catch {
    appRoot.textContent = 'Speicher nicht verfügbar. Bitte den privaten Modus beenden.';
    return;
  }
  await closeInterruptedSessions();
  window.addEventListener('hashchange', render);
  await render();
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');

start();
