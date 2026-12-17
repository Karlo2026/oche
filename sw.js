const CACHE_NAME = 'oche-2.0.0';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/archivo-400.woff2',
  './fonts/archivo-600.woff2',
  './fonts/archivo-800.woff2',
  './fonts/archivo-narrow-700.woff2',
  './fonts/plex-mono-400.woff2',
  './fonts/plex-mono-600.woff2',
  './js/data/backup.js',
  './js/data/db.js',
  './js/data/settings.js',
  './js/logic/daily.js',
  './js/logic/darts.js',
  './js/logic/dates.js',
  './js/logic/levels.js',
  './js/logic/missions.js',
  './js/logic/modes.js',
  './js/logic/random.js',
  './js/logic/stats.js',
  './js/logic/streak.js',
  './js/main.js',
  './js/ui/chart.js',
  './js/ui/dom.js',
  './js/ui/format.js',
  './js/ui/pads/cricket-pad.js',
  './js/ui/pads/darts-pad.js',
  './js/ui/pads/hits-pad.js',
  './js/ui/pads/sum-pad.js',
  './js/ui/screens/games.js',
  './js/ui/screens/home.js',
  './js/ui/screens/missions.js',
  './js/ui/screens/path.js',
  './js/ui/screens/result.js',
  './js/ui/screens/session.js',
  './js/ui/screens/settings.js',
  './js/ui/screens/stats.js',
  './js/ui/sheet.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
