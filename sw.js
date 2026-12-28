const CACHE_NAME = "poonam-shopping-auto-v1";
const LOGO_FILES = ["logo.png", "icon-192.png", "icon-512.png", "qr-payment.png"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const isLogoOrAppFile =
    LOGO_FILES.some((name) => url.pathname.endsWith("/" + name) || url.pathname.endsWith(name)) ||
    url.pathname.endsWith("manifest.json") ||
    url.pathname.endsWith("index.html");

  if (isLogoOrAppFile) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
