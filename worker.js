// Keeps a copy of the app and the photos you've seen, so it works without a signal.
const APP = 'use-it-up-app-2925adc328f7', SEEN = 'use-it-up-seen', FILES = ["./","food.js","shops.js","scan.js","photos.js","world.js","picks.js","scene.js","gear.js","kitchen3d.js","dishes.js","app.js","look.css","online.js","install.js","app.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
const PHOTOS = /^https:\/\/(www\.themealdb\.com\/images|upload\.wikimedia\.org|thumb\.wikimedia\.org|[\w.-]+\.staticflickr\.com|images\.openfoodfacts\.org|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('use-it-up-app-') && k !== APP).map(k => caches.delete(k)))).then(() => clients.claim())));
let count = 0;
async function photo(req) {
  const c = await caches.open(SEEN), had = await c.match(req.url);
  if (had) return had;
  let r;
  try { r = await fetch(req.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' }); } catch { return fetch(req); }
  if (r.ok) { c.put(req.url, r.clone()).catch(() => {}); if (++count % 40 === 0) c.keys().then(all => all.slice(0, Math.max(0, all.length - 400)).forEach(k => c.delete(k))); }
  return r;
}
addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) e.respondWith(caches.open(APP).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
  else if (PHOTOS.test(u.href)) e.respondWith(photo(e.request));
});
