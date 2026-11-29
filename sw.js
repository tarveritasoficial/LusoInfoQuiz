// Rede primeiro (sempre a versão mais recente online), cache como recurso offline.
const CACHE = 'viriato-v10';
const FILES = ['./', 'index.html', 'rivers.html', 'rivers.js', 'rivers-map.html', 'rivers-map.js', 'style.css', 'game.js', 'maps/distritos.js', 'maps/nuts1.js', 'maps/nuts2.js', 'maps/nuts3.js', 'maps/concelhos.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
