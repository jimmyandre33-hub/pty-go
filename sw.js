/* PTY GO — service worker: deja la app 100% offline tras la primera visita */
const CACHE = 'ptygo-v2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* cache-first: si está guardado se sirve local; si no, va a la red y se guarda
   (esto cachea también las fuentes de Google la primera vez que hay internet) */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).then(res => {
        const copy = res.clone();
        if (res.ok || res.type === 'opaque')
          caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)
    )
  );
});
