const V = 'cuantum-box-v1';
const BASE = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/logo-cubo.png',
  'fonts/orbitron-500.woff2', 'fonts/orbitron-800.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Red primero (así apps.json siempre sale actualizado); si no hay conexión, usa lo guardado */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      const copia = res.clone();
      caches.open(V).then(c => c.put(r, copia));
      return res;
    }).catch(() => caches.match(r))
  );
});
