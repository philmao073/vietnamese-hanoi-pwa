/* Vietnamese Hanoi PWA Service Worker */
const SHELL_CACHE = 'vn-pwa-shell-20270101080501';
const AUDIO_CACHE = 'vn-pwa-audio-v1';
const PRECACHE = [
  "./",
  "./index.html",
  "./phrases.html",
  "./chart.html",
  "./book.html",
  "./guide.html",
  "./lesson01.html",
  "./lesson02.html",
  "./lesson03.html",
  "./lesson04.html",
  "./lesson05.html",
  "./lesson06.html",
  "./pwa_shell.css?v=20270101080501",
  "./pwa_shell.js?v=20270101080501",
  "./pwa_shell.css",
  "./pwa_shell.js",
  "./manifest.webmanifest",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/qr_phrases.png",
  "./icons/qr_home.png"
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.allSettled(PRECACHE.map((url) => cache.add(url)))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('vn-pwa-shell-') && k !== SHELL_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Cache-First for extracted MP3 audio files
  if (url.pathname.includes('/audio/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) return cached;
        const resp = await fetch(req);
        if (resp && resp.ok) {
          cache.put(req, resp.clone());
        }
        return resp;
      })
    );
    return;
  }

  // Network-First for HTML, manifest, shell assets, and audio_manifest.json
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.ok) {
          const copy = resp.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(req, copy));
        }
        return resp;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return caches.match('./phrases.html') || caches.match('./index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
