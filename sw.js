// WT · funciona sin conexión. Sube VERSION en cada cambio.
const VERSION = 'wt-v55';
const SHELL = ['./', 'index.html', 'app.js', 'shop.js', 'cards.js', 'games.js', 'manifest.webmanifest',
  'juego/estilo.css', 'juego/config.js', 'juego/arte.js', 'juego/arte-3-4.js', 'juego/arte-5-6.js', 'juego/arte-7.js', 'juego/arte-8.js', 'juego/arte-9.js', 'juego/logica.js', 'juego/ui.js',
  'img/joint-v2.webp', 'img/joint-lit-v2.webp', 'img/joint-off-v2.webp', 'img/joint-stub.webp', 'img/cig-v2.webp', 'img/cig-lit-v2.webp', 'img/cig-off-v2.webp', 'img/cig-stub-v2.webp', 'img/logo-cig.webp', 'img/bud.webp', 'img/bud-a.png', 'img/leaf-rate.webp', 'img/papela-v2.webp', 'img/logo-badge.png', 'img/logo-leaf3d.webp', 'img/logo-leaf3d-hd.webp',
  'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase y demás: directo a la red
  const isCode = e.request.mode === 'navigate' || /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (isCode) {
    // red primero (para recibir actualizaciones), caché si no hay conexión
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => { const c = r.clone(); caches.open(VERSION).then(ca => ca.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(VERSION).then(ca => ca.put(e.request, c)); return res; })));
  }
});
