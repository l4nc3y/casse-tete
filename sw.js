// Service worker de Casse-tête : réseau d'abord, cache en secours (jeu jouable hors ligne).
// Une mise à jour publiée sur GitHub Pages est prise dès que le téléphone a du réseau.
const CACHE = 'casse-tete-v24';
const JEUX = ['grilles', 'nonogramme', 'calcudoku', 'futoshiki', 'hitori', 'akari', 'nurikabe', 'paires', 'hashi',
  'slitherlink', 'masyu', 'rails', 'shikaku', 'galaxies', 'gratteciel', 'kakuro', 'killer', 'irregulier',
  'hidato', 'heyawake', 'aquarium',
  'klondike', 'freecell', 'mahjong', 'spider', 'pyramide', 'golf',
  'reversi', 'puissance4', 'dames', 'awale', 'gomoku', 'moulin', 'morpion',
  'demineur', 'billes', 'allume', 'taquin', 'code', 'caisses', 'tubes', 'tuyaux', 'hanoi',
  'motsmeles', 'motmystere', 'evasion', 'evasion-enigmes', 'evasion-sousmarin', 'evasion-temple', 'evasion-station',
  'evasion-enigmes2', 'evasion-train', 'evasion-phare', 'evasion-pyramide', 'evasion-labo', 'evasion-galion', 'evasion-chateau',
  'evasion-vignettes', 'evasion-enigmes3', 'evasion-foire', 'evasion-musee', 'evasion-alchimie', 'evasion-cinema', 'evasion-cite',
  'phoenix', 'briques', 'serpent', 'cohue', 'cube',
  'fusion', 'tour', 'survivant', 'rebonds', 'blocs', 'bulles', 'ascension', 'helice', 'orbite', 'flipper'];
const FILES = ['./', './index.html', './app.css', './app.js', './arcade.js', './iphone.js', './manifest.webmanifest',
  './apple-touch-icon.png', './icon-192.png', './icon-512.png', ...JEUX.map(j => `./jeux/${j}.js`)];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(FILES.map(f => c.add(f))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const local = new URL(r.url).origin === self.location.origin;
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok && local) {
          const copie = res.clone();
          caches.open(CACHE).then(c => c.put(r, copie));
        }
        return res;
      })
      .catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
