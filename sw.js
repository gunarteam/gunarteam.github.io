// Retire the earlier root-scope JátékHub worker on the GitHub Pages origin.
// Viharjárat registers its own offline worker inside GAMES/.
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const prefix = "gunar-hub:" + self.registration.scope + ":";
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(key => key.startsWith(prefix)).map(key => caches.delete(key)));
    } finally {
      await self.clients.claim();
      await self.registration.unregister();
    }
  })());
});
