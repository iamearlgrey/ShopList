// Caches just the app shell (HTML/CSS/JS/fonts) so the app OPENS
// instantly with zero signal. It does NOT cache your list data —
// that's Firestore's job (via enableIndexedDbPersistence in data.js),
// which handles read/write caching and sync separately and more
// reliably than anything we'd hand-roll here.

const CACHE_NAME = "kitchen-list-shell-v1";
const SHELL_FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./data.js",
  "./dates.js",
  "./default-items.js",
  "./config.js",
  "./manifest.json",
  "./fonts/Poppins-Bold.ttf",
  "./fonts/Poppins-Medium.ttf",
  "./fonts/LiberationSans-Regular.ttf",
  "./fonts/LiberationSans-Bold.ttf",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Only handle same-origin shell files ourselves. Everything else
  // (Firestore's own network calls, the html2canvas CDN script, etc.)
  // passes straight through untouched.
  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
