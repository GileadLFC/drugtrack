// Drug Track service worker – caches the app so it opens offline.
const CACHE = 'drugtrack-0.2.0-mxrv6m13';
const ASSETS = ["./","./.nojekyll","./app-2CF4PBG5.js","./chunk-SQE76S5B.js","./config.js","./icon-192.png","./icon-512-maskable.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest","./styles.css"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__/')) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/config.js')) {
    // Network first (3 s limit on slow connections), cached app otherwise.
    e.respondWith(Promise.race([
      fetch(req).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(req.mode === 'navigate' ? './index.html' : req, c)); } return r; }),
      new Promise((_, rej) => setTimeout(rej, 3000))
    ]).catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req).then((r) => r || fetch(req))));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req).then((res) => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); } return res; })));
});
