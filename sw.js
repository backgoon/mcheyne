// 오프라인에서도 열리도록 캐시 (네트워크 우선, 3초 안에 안 되면 캐시)
const C = 'mcheyne-v3';
const FILES = ['./', './index.html', './app.webmanifest', './logo-192.png', './logo-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  // 같은 주소를 쓰는 다른 앱의 캐시는 건드리지 않음
  for (const k of await caches.keys()) if (k.startsWith('mcheyne-') && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, rej) => setTimeout(rej, 3000))]);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch {
      return (await c.match(e.request)) || (e.request.mode === 'navigate' && await c.match('./index.html')) || Response.error();
    }
  })());
});
