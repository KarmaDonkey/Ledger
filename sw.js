// Ledger offline support.
// - The app page: network first (so updates arrive as usual), the saved copy
//   when there is no connection or the connection is too slow.
// - The screenshot reader files in /vendor/tesseract/: saved copy first,
//   saved the first time they are fetched.
// Everything else (rate lookups, fonts, OneDrive) goes straight to the network.
var APP_CACHE = 'ledger-app-v1';
var READER_CACHE = 'ledger-reader-v1';
var SLOW_MS = 4000;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (event) { event.waitUntil(self.clients.claim()); });

function appKey(url) {
  var p = url.pathname;
  if (p.charAt(p.length - 1) === '/') p += 'index.html';
  return url.origin + p;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.indexOf('/vendor/tesseract/') !== -1) {
    event.respondWith(caches.open(READER_CACHE).then(function (cache) {
      return cache.match(req.url).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req.url, res.clone());
          return res;
        });
      });
    }));
    return;
  }

  var isPage = req.mode === 'navigate' || req.destination === 'document' ||
    /\/(index\.html)?$/.test(url.pathname);
  if (!isPage) return;
  var key = appKey(url);
  event.respondWith(caches.open(APP_CACHE).then(function (cache) {
    var network = fetch(req).then(function (res) {
      if (res && res.ok) cache.put(key, res.clone());
      return res;
    });
    var timeout = new Promise(function (resolve) {
      setTimeout(function () { resolve(null); }, SLOW_MS);
    });
    return Promise.race([network, timeout]).then(function (res) {
      if (res) return res;
      // slow: use the saved copy if there is one, but let the download finish and refresh it
      event.waitUntil(network.catch(function () {}));
      return cache.match(key).then(function (hit) { return hit || network; });
    }).catch(function () {
      return cache.match(key).then(function (hit) {
        return hit || new Response('Ledger is offline and has not been prepared for offline use yet.', { status: 503, headers: { 'Content-Type': 'text/plain' } });
      });
    });
  }));
});
