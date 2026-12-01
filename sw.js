/* Mode offline untuk versi yang di-hosting (https). Taruh di folder yang sama dengan file HTML. */
var CACHE = 'perpus-v2';
var CDN = /^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|tessdata\.projectnaptha\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  /* hapus cache versi lama supaya HP tidak memakai salinan usang */
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(req, res) {
  if (res && (res.ok || res.type === 'opaque')) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
  }
  return res;
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    /* halaman: ambil yang terbaru, kalau offline pakai salinan */
    e.respondWith(fetch(req).then(function (r) { return put(req, r); }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || new Response('Sedang offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); });
    }));
  } else if (CDN.test(req.url)) {
    /* pustaka dan font: pakai salinan dulu */
    e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req).then(function (r) { return put(req, r); }); }));
  }
});
