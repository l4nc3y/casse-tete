// Service worker de Casse-tête : réseau d'abord, cache en secours (jeu jouable hors ligne).
// Une mise à jour publiée sur GitHub Pages est prise dès que le téléphone a du réseau.
const CACHE = 'casse-tete-v26';
const JEUX = [
  'grilles', 'nonogramme', 'calcudoku', 'futoshiki', 'hitori', 'akari', 'nurikabe', 'paires', 'hashi',
  'slitherlink', 'masyu', 'rails', 'shikaku', 'galaxies', 'gratteciel', 'kakuro', 'killer', 'irregulier', 'hidato',
  'heyawake', 'aquarium', 'klondike', 'freecell', 'mahjong', 'spider', 'pyramide', 'golf', 'reversi', 'puissance4',
  'dames', 'awale', 'gomoku', 'moulin', 'morpion', 'demineur', 'billes', 'allume', 'taquin', 'code', 'caisses',
  'tubes', 'tuyaux', 'hanoi', 'motsmeles', 'motmystere', 'phoenix', 'briques', 'serpent', 'cohue', 'cube',
  'billard', 'brume', 'aurore', 'ascension', 'blocs', 'bulles', 'evasion', 'evasion-aeroport', 'evasion-alchimie', 'evasion-banque',
  'evasion-casino', 'evasion-centrale', 'evasion-chateau', 'evasion-chocolat', 'evasion-cinema', 'evasion-cirque',
  'evasion-cite', 'evasion-cuisine', 'evasion-detective', 'evasion-dirigeable', 'evasion-echecs', 'evasion-ecole',
  'evasion-enigmes', 'evasion-enigmes10', 'evasion-enigmes2', 'evasion-enigmes3', 'evasion-enigmes4',
  'evasion-enigmes5', 'evasion-enigmes6', 'evasion-enigmes7', 'evasion-enigmes8', 'evasion-enigmes9',
  'evasion-ferme', 'evasion-foire', 'evasion-galion', 'evasion-imprimerie', 'evasion-jardin', 'evasion-jungle',
  'evasion-labo', 'evasion-labyrinthe', 'evasion-magasin', 'evasion-marais', 'evasion-mine', 'evasion-monastere',
  'evasion-musee', 'evasion-noel', 'evasion-observatoire', 'evasion-opera', 'evasion-ovni', 'evasion-palais',
  'evasion-phare', 'evasion-polaire', 'evasion-poupee', 'evasion-pyramide', 'evasion-sousmarin', 'evasion-station',
  'evasion-temple', 'evasion-train', 'evasion-usine', 'evasion-vignettes', 'evasion-vignettes2', 'evasion-viking',
  'evasion-volcan', 'flipper', 'fusion', 'helice', 'orbite', 'profondeurs', 'rebonds', 'survivant', 'tour'];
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
