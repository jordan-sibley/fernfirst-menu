// Offline-first cache for this PWA
const CACHE = "fernfirst-lunchmenu-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./service-worker.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon-180.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => (k === CACHE) ? null : caches.delete(k)));
    self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(event.request, { ignoreSearch:true });
    if (cached) return cached;
    try{
      const fresh = await fetch(event.request);
      if (event.request.method === "GET" && new URL(event.request.url).origin === location.origin){
        cache.put(event.request, fresh.clone());
      }
      return fresh;
    }catch(e){
      return cached || new Response("Offline", {status: 200, headers: {"Content-Type":"text/plain"}});
    }
  })());
});
