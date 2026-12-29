const cacheName = "gunar-viharjarat-offline-alap-1";
const assets = [
  "./index.html", "./game.css?v=alap-1", "./engine.js", "./art.js?v=alap-1", "./game.js?v=alap-1",
  "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "../assets/viharjarat.webp", "../assets/gunar-jelveny.jpg"
].map(path => new URL(path, self.location).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("gunar-viharjarat-offline-") && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const directory = new URL("./", self.location);
  const gamePage = event.request.mode === "navigate" &&
    (url.pathname === directory.pathname || url.pathname === new URL("index.html", directory).pathname) &&
    url.origin === directory.origin;
  if (!gamePage && !assets.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName).catch(() => undefined);
    const key = gamePage ? assets[0] : url.href;
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache?.put(key, response.clone()).catch(() => {});
      if (response.status >= 500) return await cache?.match(key).catch(() => undefined) || response;
      return response;
    } catch {
      return await cache?.match(key).catch(() => undefined) || Response.error();
    }
  })());
});
