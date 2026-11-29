// Üretildi: scripts/web-build.mjs — uygulamanın web sürümü kaldırıldı; eski kaydı temizler.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.map((a) => caches.delete(a))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then((pencereler) => pencereler.forEach((p) => p.navigate(p.url))),
  );
});
