// Lets the web page be installed, and lets it open again without the internet.
// It always asks for the newest file first, so an update is never hidden behind an old copy, and new and old code never get mixed.
const KEEP = 'night-turn';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('night-turn') && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(KEEP); try { const f = await (/\.(js|css|webmanifest)$|\/$/.test(new URL(r.url).pathname) ? fetch(r, { cache: 'no-cache' }) : fetch(r)); if (f.ok && f.status === 200) c.put(r, f.clone()).catch(() => {}); return f; } catch (x) { const old = await c.match(r, { ignoreSearch: true }); if (old) return old; throw x; } })());
});
