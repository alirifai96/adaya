/* ADAYA — Service Worker (PWA)
   Aset statis: cache dulu + segarkan di latar. Halaman & config.js: jaringan dulu, cadangan cache.
   Permintaan ke Google Apps Script & login Google TIDAK PERNAH di-cache. Naikkan VERSI tiap rilis. */
var VERSI = 'adaya-1.1.0';
var ASET = [
  './', './index.html', './manifest.json',
  './css/style.css?v=1.1.0',
  './js/ikon.js?v=1.1.0', './js/inti.js?v=1.1.0', './js/ui.js?v=1.1.0', './js/hal-keuangan.js?v=1.1.0',
  './js/hal-rapbs.js?v=1.1.0', './js/hal-mutasi.js?v=1.1.0', './js/hal-admin.js?v=1.1.0', './js/app.js?v=1.1.0',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('adaya-') === 0 && k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) { if (e.data === 'pasang-sekarang') self.skipWaiting(); });

function jaringanDulu(req) {
  return fetch(req).then(function (res) {
    if (res && res.ok) { var salin = res.clone(); caches.open(VERSI).then(function (c) { c.put(req, salin); }); }
    return res;
  }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('./index.html'); }); });
}
function cacheDulu(req) {
  return caches.match(req).then(function (ada) {
    var segar = fetch(req).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) { var salin = res.clone(); caches.open(VERSI).then(function (c) { c.put(req, salin); }); }
      return res;
    }).catch(function () { return ada; });
    return ada || segar;
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                                   // POST ke API: lewat langsung
  var url = new URL(req.url);
  if (/script\.google(usercontent)?\.com$/.test(url.hostname) || /accounts\.google\.com$/.test(url.hostname)) return;   // API & login: jangan disentuh
  if (url.origin === location.origin) {
    if (req.mode === 'navigate' || /\/js\/config\.js$/.test(url.pathname)) { e.respondWith(jaringanDulu(req)); return; }
    e.respondWith(cacheDulu(req));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(cacheDulu(req));   // font: cache dulu
});
