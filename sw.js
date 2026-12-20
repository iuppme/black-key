// iupp.me service worker: the network always comes first, the saved copy
// is only for when there is no connection.
const CACHE = 'iupp-v84';
const SHELL = ['/', '/phoel/', '/zhao-anmeng/', '/iuppme/', '/chat/', '/blog/', '/blog/hello/', '/blog/fangcun/', '/blog/yufu/', '/blog/xinghe/', '/blog/xiwen/', '/guestbook/', '/kin/', '/phoel/photos/', '/deep.css?v=81', '/deep.js?v=81',
  '/pwa.js', '/fonts.css?v=18', '/share.js?v=11', '/counter.js', '/manifest.webmanifest', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/favicon.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(SHELL.map(url =>
        fetch(url, { cache: 'no-store' }).then(res => { if (res.ok) return cache.put(url, res); }).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // the guestbook store and other sites are left alone
  if (req.headers.has('range')) return;
  const isPage = req.mode === 'navigate' || req.destination === 'document' || req.destination === 'iframe' || url.pathname === '/deep.css' || url.pathname === '/deep.js';
  event.respondWith(
    fetch(isPage ? new Request(req.url, { cache: 'no-store', credentials: 'same-origin' }) : req)
      .then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || Response.error()))
  );
});
