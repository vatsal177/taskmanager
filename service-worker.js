/* TaskFlow Service Worker — offline-first cache */
const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = `taskflow-${CACHE_VERSION}`;
const APP_SHELL = [
'./',
'./index.html',
'./manifest.webmanifest'
// (Optional) add icon files here if you add real PNGs
];


self.addEventListener('install', (event) => {
event.waitUntil(
caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
);
});


self.addEventListener('activate', (event) => {
event.waitUntil(
caches.keys().then((keys) => Promise.all(keys.filter(k => k.startsWith('taskflow-') && k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())
);
});


// Cache-first for same-origin GET; network-first fallback
self.addEventListener('fetch', (event) => {
const req = event.request;
if (req.method !== 'GET') return; // let non-GET pass through
const url = new URL(req.url);
if (url.origin === self.location.origin) {
event.respondWith(
caches.match(req).then((cached) => {
const fetchPromise = fetch(req).then((netRes) => {
// Update cache in background
const clone = netRes.clone();
caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(()=>{});
return netRes;
}).catch(() => cached);
return cached || fetchPromise;
})
);
}
});