// Rede primeiro (sempre a versão mais recente online), cache como recurso offline.
const CACHE = 'lusoinfoquiz-v35';
const FILES = ['./', 'index.html', 'rivers-map.html', 'rivers-map.js', 'castles-map.html', 'castles-map.js', 'peaks-map.html', 'peaks-map.js', 'bases-map.html', 'bases-army-map.html', 'bases-navy-map.html', 'bases-air-map.html', 'geology-map.html', 'bases-map.js', 'geology-map.js', 'waterfalls-map.html', 'waterfalls-map.js', 'geosites-map.html', 'geosites-map.js', 'barragens-map.html', 'barragens-map.js', 'games.js', 'quiz-core.js', 'quiz.css', 'style.css', 'game.js', 'maps/distritos.js', 'maps/nuts1.js', 'maps/nuts2.js', 'maps/nuts3.js', 'maps/concelhos.js', 'maps/rivers.js', 'maps/castles.js', 'maps/peaks.js', 'maps/bases.js', 'maps/geology.js', 'maps/waterfalls.js', 'maps/geosites.js', 'maps/barragens.js', 'icon.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(req, copy))); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
