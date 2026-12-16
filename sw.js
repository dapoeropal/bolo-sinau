// Service Worker - BOLO Sinau Moco Tulis (Auto-Update & Offline Ready)
const CACHE_NAME = "bolo-sinau-v9";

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

const AUDIO_ASSETS = [
  "./audio/a.mp3", "./audio/i.mp3", "./audio/u.mp3", "./audio/e.mp3", "./audio/o.mp3",
  "./audio/b.mp3", "./audio/c.mp3", "./audio/d.mp3", "./audio/f.mp3", "./audio/g.mp3",
  "./audio/h.mp3", "./audio/j.mp3", "./audio/k.mp3", "./audio/l.mp3", "./audio/m.mp3",
  "./audio/n.mp3", "./audio/p.mp3", "./audio/r.mp3", "./audio/s.mp3", "./audio/t.mp3",
  "./audio/v.mp3", "./audio/w.mp3", "./audio/y.mp3", "./audio/z.mp3",
  "./audio/ng.mp3", "./audio/ny.mp3", "./audio/kh.mp3", "./audio/sy.mp3"
];

// 1. Install: Simpan file inti + pre-cache audio yang sudah tersedia di folder ./audio/
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(CORE_ASSETS);
      // Pakai allSettled supaya file audio yang belum di-upload (404) tidak menggagalkan install SW
      await Promise.allSettled(
        AUDIO_ASSETS.map(async (url) => {
          const res = await fetch(url, { cache: "no-cache" });
          if (res && res.ok) {
            await cache.put(url, res);
          }
        })
      );
    })
  );
  self.skipWaiting();
});

// 2. Activate: Hapus cache versi lama & ambil alih semua tab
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
//    - File lokal (kodingan & audio sendiri) -> Network-First
//    - Aset eksternal (CDN)                  -> Stale-While-Revalidate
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
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (req.mode === "navigate") return caches.match("./index.html");
            return new Response("", { status: 404, statusText: "Offline Not Cached" });
          })
        )
    );
    return;
  }

  // Untuk CDN (Tailwind, Google Fonts, FontAwesome, Twemoji)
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