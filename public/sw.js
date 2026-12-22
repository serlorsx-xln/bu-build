const CACHE = "bubuild-shell-v6";
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/icon.png", "/apple-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Only cache content-hashed Next assets: chunks/[name]-[hash].js,
  // css/[hash].css. Unhashed dev files (webpack.js, main-app.js) keep the
  // same URL and must not be cached.
  const hashedNextAsset =
    url.pathname.startsWith("/_next/static/") &&
    /[/.-][a-f0-9]{8,}\.(js|css)$/i.test(url.pathname);

  const precachedPng =
    url.pathname === "/icon.png" || url.pathname === "/apple-icon.png";

  if (
    hashedNextAsset ||
    url.pathname.startsWith("/fonts/") ||
    url.pathname.endsWith(".woff2") ||
    precachedPng
  ) {
    event.respondWith(
      caches.match(request).then((cached) => cached ?? fetch(request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return res;
      })),
    );
    return;
  }

  // Navigation: network-first with offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => res)
        .catch(() =>
          caches.match(request).then((cached) => cached ?? caches.match(OFFLINE_URL)),
        ),
    );
  }
});
