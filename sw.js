// Service Worker - BOLO Sinau Moco Tulis (Auto-Update & Offline Ready)
const CACHE_NAME = "bolo-sinau-v4";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./data-misi.js",
  "./voice-manager.js",
  "./app.js",
  "./manifest.json",
  "./icon.png"
];

// 1. Install: Simpan file inti & langsung aktifkan tanpa menunggu
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// 2. Activate: Hapus cache versi lama & ambil alih semua tab yang terbuka
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. Fetch:
//    - File lokal (kodingan sendiri) -> Network-First (selalu cek update terbaru di GitHub)
//    - Aset eksternal (Font / CDN)   -> Stale-While-Revalidate (cepat & tetap update)
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;

  if (isSameOrigin) {
    event.respondWith(
      fetch(new Request(req, { cache: "no-cache" }))
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const resClone = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkRes;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  // Untuk CDN (Tailwind, Google Fonts, FontAwesome)
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && (networkRes.status === 200 || networkRes.type === "opaque")) {
            const resClone = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
          }
          return networkRes;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});