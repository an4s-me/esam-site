/* offline: the site opens without a connection after the first visit. Pages always come from the network when there is one. */
const V = 'esam-29466482', IMG = 'esam-img-1', CORE = ["/","/assets/app.42de01ad.css","/assets/data.87fa379c.js","/assets/app.2ec01995.js","/assets/readex-ar.4866f6da.woff2","/assets/readex-la.5daa8807.woff2"], MAX = 180;
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('esam-') && n !== V && n !== IMG).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const keep = async (name, req, res) => { const c = await caches.open(name); await c.put(req, res); if (name === IMG) { const k = await c.keys(); if (k.length > MAX) await Promise.all(k.slice(0, k.length - MAX).map(x => c.delete(x))); } };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('/').then(m => m || Response.error()))); return; }
  const name = u.pathname.startsWith('/assets/') ? V : u.pathname.startsWith('/img/') ? IMG : ''; if (!name) return;
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok && res.status === 200) { const c = res.clone(); e.waitUntil(keep(name, r, c)); } return res; })));
});
