const CACHE_NAME = 'corte-exato-3d-v12';
const ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/icon.svg',
  './js/config.js',
  './js/native.js',
  './js/ads.js',
  './js/storage.js',
  './js/audio.js',
  './js/webgl3d.js',
  './js/leaderboard.js',
  './js/recorder.js',
  './js/share.js',
  './js/game3d.js',
  './js/app.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).catch(() => c)));
});
