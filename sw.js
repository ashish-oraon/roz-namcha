// Keeps the app's own files on the device. Your data never passes through here: requests to Google are left alone.
const CACHE = 'roz-e34646d42d8b', FILES = ["./","./inter-latin-wght-normal-B-_oQOMI.woff2","./index-Dtj-QwBC.css","./index-CdjLBIor.js","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest"];
const OWN = { cacheName: CACHE, ignoreVary: true };
const fresh = url => fetch(url, { cache: 'no-cache' });

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('roz-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event, url = new URL(request.url), home = new URL('./', self.location);
  if (request.method !== 'GET' || url.origin !== home.origin || !url.pathname.startsWith(home.pathname)) return;
  if (request.mode === 'navigate') {
    // The newest page if it answers in time, otherwise the one kept here.
    const kept = () => caches.match('./', OWN);
    const network = fresh(url.href);
    const late = new Promise(resolve => setTimeout(resolve, 4000)).then(kept).then(page => page ?? network);
    event.respondWith(Promise.race([network.then(r => (r.ok ? r : kept().then(page => page ?? r))), late]).catch(() => kept().then(page => page ?? Response.error())));
    return;
  }
  event.respondWith(caches.match(request, OWN).then(hit => hit ?? fetch(request)));
});
