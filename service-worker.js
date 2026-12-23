/* LEOOSTORE service worker — Web Push + persistent public asset cache */
const CACHE_NAME = "leoostore-public-v1";
const STATIC_DESTINATIONS = new Set(["style", "script", "image", "font"]);

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("leoostore-public-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

/* Keep existing Web Push behavior intact. */
self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { body: event.data?.text() || "" }; }
  event.waitUntil(self.registration.showNotification(String(data.title || "LEOOSTORE.id").slice(0, 80), {
    body: String(data.body || "Ada kabar baru untuk kamu.").slice(0, 180),
    icon: "./assets/icon.webp?v=20261119", badge: "./assets/icon.webp?v=20261119",
    tag: String(data.tag || "leoostore-notification").slice(0, 100),
    data: { url: data.url || "./" }
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "./", self.location.origin).href;
  event.waitUntil((async () => {
    const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of list) if (client.url.startsWith(self.location.origin) && "focus" in client) {
      await client.focus(); if ("navigate" in client) await client.navigate(target); return;
    }
    if (clients.openWindow) await clients.openWindow(target);
  })());
});

/* Cache only public same-origin GET resources. Never cache API/POST/payment data. */
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isPage = request.mode === "navigate" || /\.html?$/i.test(url.pathname);
  const isStatic = STATIC_DESTINATIONS.has(request.destination);
  if (!isPage && !isStatic) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (isPage) {
      try {
        const fresh = await fetch(request);
        if (fresh.ok && fresh.type === "basic") await cache.put(request, fresh.clone());
        return fresh;
      } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        throw error;
      }
    }

    const cached = await cache.match(request);
    if (cached) {
      event.waitUntil(fetch(request).then(response => {
        if (response.ok && response.type === "basic") return cache.put(request, response);
      }).catch(() => {}));
      return cached;
    }
    const fresh = await fetch(request);
    if (fresh.ok && fresh.type === "basic") await cache.put(request, fresh.clone());
    return fresh;
  })());
});
