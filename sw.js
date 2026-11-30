const prefix = "calisthenics-log:" + self.registration.scope + ":";
const cacheName = prefix + "2026-11-30-3";
const app = new URL("./", self.registration.scope);
const shell = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== app.origin || !url.pathname.startsWith(app.pathname)) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return await cache.match(app) || Response.error();
    }));
  } else if (shell.some(path => new URL(path, app).href === url.href)) {
    event.respondWith(caches.open(cacheName).then(async cache => {
      return await cache.match(request) || fetch(request);
    }));
  }
});
