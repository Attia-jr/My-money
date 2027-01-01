// Keeps the app opening fast and offline. Always tries the network first for the page itself.
const C = 'manny-v12';
const FILES = ['./', 'index.html', 'config.js', 'vendor/supabase.js', 'manifest.webmanifest', 'icons/icon-192.png', 'fonts/manny-logo.woff2', 'icons/mark.svg', 'i18n.js', 'demo.json', 'img/3d/mobile_phone.png', 'dash.html', 'scene.js', 'vendor/three/three.module.min.js', 'vendor/three/three.core.min.js', 'img/3d/bar_chart.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x))))); self.clients.claim(); });
let stuck = 0;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/')) return;
  // Newest version first, but never leave a blank screen on a stuck connection: after 3 seconds open the saved copy,
  // and for the next 15 seconds use saved copies straight away.
  const stop = new AbortController();
  const net = fetch(e.request, { signal: stop.signal }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put(e.request, copy)); } return r; });
  const page = e.request.mode === 'navigate';
  const saved = () => caches.match(e.request, { ignoreSearch: page }).then(r => r || (page ? caches.match('index.html') : undefined));
  let done = false; net.then(() => { done = true; }, () => { done = true; });
  const slow = new Promise(ok => setTimeout(ok, Date.now() - stuck < 15000 ? 50 : 3000)).then(saved).then(r => {
    if (!r || done) return net;
    stuck = Date.now(); setTimeout(() => { if (!done) stop.abort(); }, 20000); return r; });
  e.respondWith(Promise.race([net, slow]).catch(() => saved().then(r => r || Response.error())));
});
