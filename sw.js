/* Service worker — The Gentlemen's Golf Club (Formats de jeu)
   Version du 22/12/2026 (branchement de la base partagée Firebase).
   Pages : réseau d'abord (une nouvelle version déposée sur GitHub arrive toute seule),
   copie en cache si le téléphone n'a pas de réseau sur le parcours.
   Outils Firebase (gstatic.com, version fixe) : gardés en cache dès le premier chargement,
   pour que l'app démarre aussi sans réseau. */
const CACHE = 'gtc-2026-12-24d';
const FB_CACHE = 'gtc-firebase-13.5.1';
const FB_PREFIX = 'https://www.gstatic.com/firebasejs/13.5.1/';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => null)))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== FB_CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.url.startsWith(FB_PREFIX)) { /* outils Firebase : cache d'abord (la version ne change pas) */
    e.respondWith(caches.open(FB_CACHE).then(c => c.match(req).then(r => r || fetch(req).then(res => {
      if (res && res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  if (url.origin !== location.origin) return; /* polices Google, etc. : laissées au navigateur */
  e.respondWith(
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) /* toujours vérifier s'il y a une nouvelle version */
      .then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
