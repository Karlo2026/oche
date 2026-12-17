import { el, clear, icon } from './ui/dom.js';
import { placeholderScreen } from './ui/screens/placeholder.js';

const TABS = [
  { route: 'home', label: 'Home', shapes: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>' },
  { route: 'pfad', label: 'Pfad', shapes: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10"/><path d="M6 12h10"/>' },
  { route: 'missionen', label: 'Missionen', shapes: '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 6H4v2a3 3 0 0 0 4 3"/><path d="M16 6h4v2a3 3 0 0 1-4 3"/><path d="M12 14v4"/><path d="M8 20h8"/>' },
  { route: 'statistik', label: 'Statistik', shapes: '<path d="M5 20v-8"/><path d="M12 20V5"/><path d="M19 20v-5"/>' },
  { route: 'spiele', label: 'Spiele', shapes: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' }
];

const appRoot = document.getElementById('app');
const tabbar = document.getElementById('tabbar');

/** Zustand im Speicher: laufende bzw. zuletzt beendete Session. */
export const state = { session: null, finished: null };

/**
 * Baut den Bildschirm zu einer Route.
 * @param {string} route Route ohne `#/`.
 * @returns {HTMLElement|null} Der Bildschirm oder null, wenn die Route unbekannt ist.
 */
function buildScreen(route) {
  switch (route) {
    case 'home': return placeholderScreen('Home');
    case 'pfad': return placeholderScreen('Pfad');
    case 'missionen': return placeholderScreen('Missionen');
    case 'statistik': return placeholderScreen('Statistik');
    case 'spiele': return placeholderScreen('Spiele');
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
 * @returns {void}
 */
function render() {
  const route = location.hash.replace(/^#\//, '');
  const screen = buildScreen(route);
  if (!screen) {
    location.replace('#/home');
    return;
  }
  document.body.classList.remove('no-tabs');
  renderTabs(route);
  clear(appRoot);
  appRoot.append(screen);
}

window.addEventListener('hashchange', render);
render();
