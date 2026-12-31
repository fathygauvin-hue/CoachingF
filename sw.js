/* Copie hors ligne de la page : réseau d'abord, copie locale si le réseau manque.
   Aucune donnée d'entraînement ne passe par ici. */
const CACHE = 'coachingf-v5';
const PAGE = './';
const POLICES = ['sofia-titres.woff2', 'sofia-texte.woff2', 'objets-3.webp'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([PAGE, ...POLICES].map(u => new Request(u, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('coachingf-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  /* polices et images : copie locale d'abord */
  if (POLICES.some(p => e.request.url.endsWith('/' + p))) { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); return; }
  if (e.request.mode !== 'navigate' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(PAGE, copie))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(PAGE)).then(r => r || Response.error())));
});
