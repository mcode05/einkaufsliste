/* Service Worker – Einkaufsliste (PWA)
   Cache-Strategie: Cache zuerst, Netz als Rückfall.
   CACHE_VERSION erhöhen (z.B. v2 → v3), sobald sich index.html
   ändert, damit alle Geräte die neue Version laden.            */

const CACHE_VERSION = 'einkauf-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

/* Installation: App-Hülle in den Cache legen */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(cache =>
      // einzeln cachen, damit fehlende Icons den Install nicht abbrechen
      Promise.all(
        ASSETS.map(url => cache.add(url).catch(err => console.log('nicht im Cache:', url)))
      )
    ).then(() => self.skipWaiting())
  );
});

/* Aktivierung: alte Caches entfernen, Kontrolle übernehmen */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

/* Anfragen: erst Cache, dann Netz (GET only) */
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then(cached => cached || fetch(event.request))
  );
});
