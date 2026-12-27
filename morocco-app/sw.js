// Garde toute l'application sur le téléphone. Changer V à chaque mise à jour.
const V = 'chhal-1';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', ...['lalezar-latin-400', 'lalezar-arabic-400', 'rubik-latin-wght', 'rubik-latin-ext-wght', 'rubik-arabic-wght'].map(f => `fonts/${f}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok && n.status === 200) { const c = n.clone(); caches.open(V).then(x => x.put(e.request, c)); } return n; }))); });
