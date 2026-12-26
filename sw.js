const CACHE = 'nvc-v4';
const CORE = [
  './', 'index.html', 'styles.css?v=1', 'app.js?v=1', 'vocab-pro.js?v=3', 'pro.js?v=4', 'lib/icons.js?v=3', 'lib/confetti.js?v=3', 'manifest.webmanifest',
  'assets/hero_primary.webp', 'assets/kids_mascot.webp', 'icons/icon-192.png'
];
const HOME = new URL('./', self.registration.scope).pathname;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const isPage = req.mode === 'navigate';
  if (isPage) {
    const p = new URL(req.url).pathname, home = p === HOME || p === HOME + 'index.html';
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(home ? 'index.html' : req, cp)); } return r; })
      .catch(() => home ? caches.match('index.html') : caches.match(req).then(h => h || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); }
    return r;
  })));
});
