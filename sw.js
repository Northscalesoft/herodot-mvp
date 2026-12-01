// Herodot MVP — service worker. Kabuk + kapak + metin cache'lenir.
// Ses dosyaları SADECE kullanıcı "İndir"e basınca cache'e girer (app.js).
// Range istekleri (MP3 seek): Cache API 206 yanıtlarını saklayamaz ve
// tam yanıt döndürmek medyanın başa dönmesine yol açar — ağa bırak.
const CACHE = 'herodot-mvp-v1';
const PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './data/book.json',
  './covers/rojek-evde.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE && k !== 'herodot-mvp-audio').map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (e.request.headers.has('range')) return; // seek: ağa bırak, cache'e sokma
  e.respondWith(
    caches.match(e.request).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
