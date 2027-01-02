# Casse-tête : version autonome pour GitHub Pages

Projet personnel, sans lien avec MesDim ni avec les données de l'entreprise.

## Contenu du dossier

| Fichier | Rôle | À publier |
|---|---|---|
| `index.html` | Page d'entrée : en-tête de l'application installable, chargement des fichiers ci-dessous | oui |
| `app.css` | Styles communs (accueil en tuiles, fiche, barre de jeu, outils, grilles) | oui |
| `app.js` | Moteur commun : accueil, fiche, parties, outils, annulation, records. Le contrat d'un jeu est décrit en tête du fichier | oui |
| `arcade.js` | Socle des jeux d'arcade courts (Fusion à Flipper) ; son contrat est en tête du fichier | oui |
| `jeux/*.js` | Un fichier par jeu ; `grilles.js` regroupe les six premiers (Camping, Tectonic, Sudoku, Binairo, Bataille d'étoiles, Bataille navale) | oui, tout le dossier |
| `sons/` | Musique de La Cohue | oui |
| `manifest.webmanifest` | Nom, couleurs et icônes de l'application installée | oui |
| `sw.js` | Service worker : jeu jouable hors ligne, réseau d'abord | oui |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Icônes, à générer avec `icone.html` | oui |
| `icone.html` | Génère les trois icônes PNG | non |
| `essais.html` | Page d'essais : joue chaque jeu avec ses indices et relève les erreurs | non |
| `LISEZMOI.md` | Ce document | non |

Les 70 jeux :

- **grilles logiques** (26) : Camping, Tectonic, Sudoku, Binairo, Bataille d'étoiles, Bataille
  navale, Nonogramme, Calcudoku, Futoshiki, Hitori, Akari, Nurikabe, Relier les paires, Hashi,
  Slitherlink, Masyu, Voies ferrées, Shikaku, Galaxies, Gratte-ciel, Kakuro, Sudoku Killer,
  Sudoku irrégulier, Chemin de nombres (Hidato), Heyawake, Aquarium ;
- **cartes et tuiles** (6) : Klondike, FreeCell, Mahjong solitaire, Spider, Pyramide, Golf ;
- **contre l'ordinateur** (7) : Reversi, Quatre en ligne, Dames, Awalé, Gomoku, Moulin, Morpion
  géant ;
- **petits jeux** (9) : Démineur, Solitaire des billes, Allume-tout, Taquin, Code couleurs,
  Pousse-caisses, Tri de couleurs, Tuyaux, Tours de Hanoï ;
- **jeux de lettres** (2) : Mots mêlés, Mot mystère (listes de mots dans leurs fichiers) ;
- **aventure** (2) : Évasion (un fichier par lieu, `evasion-<lieu>.js`), Les Profondeurs ;
- **arcade** (18) : Phoenix Platinum, Casse-briques, Serpent, La Cohue, Cube Racer, Billard, Fusion, La Tour,
  Survivant, Rebonds, Blocs à poser, Bulles, Ascension, Hélice, Orbite, Flipper, Le Dernier Phare, Aurore Zéro.

**Modes de Phoenix** (décembre 2026), choisis sur la fiche du jeu :

| Mode | Principe |
|---|---|
| Mission | Les 44 vagues d'origine, inchangées ; garde les records d'avant |
| Mission + | Les 44 vagues, 6 vagues bonus, bonus en vol, multiplicateur ; se rejoue en boucles plus dures |
| Sans fin | Vagues tirées au sort (`roll`, `POOL`, `BOSSES`), un boss toutes les cinq vagues |
| Contre la montre | 2 ou 5 minutes, sans boutique : les armes tombent en jeu |
| Chasse aux boss | Huit combats (`RUSH`), une amélioration au choix entre deux (`GIFTS`) |
| Esquive | Sans canon, phases de 20 secondes (`PHASES`) |

Pilotage et reprises se règlent sur la fiche. Un réglage qui facilite la partie a son propre record.
Pour un autre jeu, les champs `modes`, `opts`, `recKey`, `recNote` et `noWin` sont décrits en tête d'`app.js`.

**La Cohue** (décembre 2026) reprend le principe de « Run In Crowd », jeu iPhone d'Ursine Paw
(2012) : courir en foule dans un monde différent chaque jour. Code, dessins, personnages et sons
sont originaux. Le parcours vient d'une graine (la date et le niveau au Monde du jour) et le calcul
est au pas fixe : une course se rejoue à partir de ses seuls appuis, d'où le fantôme du record du
jour. Les rivaux sont joués par l'appareil. Au Duel, on court seul avec son
fantôme, sur un parcours fixe par niveau ou sur celui du jour ; il a 15 pas d'avance (`LEAD`) pour
rester visible. Pieux et crochets sont facultatifs (option `pic`) ; les courses sans pieux ont des
clés de record finissant par `-s`. L'univers est sombre : créatures d'ombre en contre-jour, la
couleur étant réservée aux dangers, aux braises et à la lueur du joueur. Si l'appareil ne suit pas,
la finesse de l'image baisse d'elle-même. Paysage plein écran : vrai plein écran verrouillé
sur Android ; sur iPhone, où les pages web n'y ont pas droit, l'image est tournée d'un quart de tour
(classes `coh-ls` et `coh-rot` de `<html>`, sans effet sur les autres jeux). La musique est `sons/cohue.mp3`,
fournie par Thierry (vérifier les droits avant toute publication) : une fois lue jusqu'à 1 min 45,
elle reprend à 33 s, en boucle ; sans ce fichier, le jeu joue une musique de synthèse.
Braises, lueurs et record du jour sont sous la clé
`casse-tete.cohue` du `localStorage`.

**Cube Racer** (décembre 2026) : course sans fin en 3D, WebGL sans bibliothèque. Toute la courbe de
difficulté est dans `TUNE` et les motifs de cubes dans `PATTERNS`, en tête de `jeux/cube.js` ; un
passage libre est garanti à chaque palier, quel que soit le motif ajouté. Le jeu a son propre accueil
(champ `direct` du contrat). Crédits, scores et réglages sont sous la clé `casse-tete.cube`. La
recharge de crédits est une démonstration gratuite : aucun paiement n'est branché.
Commandes : côtés, glisser ou inclinaison (gyroscope ; réglages dans `TILT`). L'iPhone demande l'accès aux
mouvements au premier appui sur Inclinaison et exige une page en https. Le bouton Paysage couche l'image sans dépendre de la rotation de l'écran.
Deux mondes : `PATTERNS` pour le couloir, `WILD` pour le monde ouvert (grille sans fin, un sentier libre par
case). `TUNE.ramp` règle la durée de l'accélération, `TUNE.day` celle du cycle jour et nuit, `HOURS` ses couleurs.

**Aurore Zéro** (`jeux/aurore.js`, janvier 2027) : shoot'em up en 3D, jeu original. Campagne de six secteurs avec boss à plusieurs phases, trois
difficultés et étoiles, Odyssée sans fin (modules à choisir, fusions, sauvegarde), Titans, Pluie d'étoiles, Défi du jour ; cinq vaisseaux, hangar
d'améliorations. Portrait et paysage, trois finesses d'image (ajustée seule si le téléphone peine), musique générée, un volume par famille de sons.
Demande WebGL 2 (iOS 15 ou plus récent). Progression dans `casse-tete.aurore`.

**Le Dernier Phare** (`jeux/brume.js`, janvier 2027) : défense de tours en 3D, jeu original. Douze îles, trois difficultés, sans fin et
défi du jour. Réglages en tête du fichier : `TOWERS` (tours et spécialisations), `FOES` (créatures), `MAPS` (îles et chemins), `HPM`
(résistance par île, calibrée avec un joueur automatique), `SHOP` (atelier), `MODS` (défi du jour), `BIO` (couleurs des îles). Le calcul de
la bataille ne dépend ni de l'écran ni du son. Progression sous la clé `casse-tete.brume`. WebGL 2 requis.

**iPhone** (`iphone.js`) : sur l'icône de l'écran d'accueil, iOS peut décaler les appuis de la hauteur de la barre
d'état. Le fichier recale la page, mesure le décalage restant par deux cibles et corrige les appuis pour tous les
jeux. Réglage gardé sous `casse-tete.iphone`, à refaire par le lien en bas de l'accueil.

Casse-briques et Serpent gardent leurs réglages (son, croix directionnelle) sous les clés
`casse-tete.briques` et `casse-tete.serpent` du `localStorage`.

**Phoenix Platinum** est le portage du jeu « Platinum Edition » 0.83 pour TI-89 et
TI-92 Plus, écrit en assembleur 68000 par Patrick Davidson (3 août 2001) et placé par lui
dans le domaine public. Il demande que les versions modifiées le citent, restent librement
distribuables et fournissent leur source : l'en-tête de `jeux/phoenix.js` et les règles du
jeu le mentionnent, à conserver. Le son et le style (moderne ou TI-89) sont gardés à part,
sous la clé `casse-tete.phoenix` du `localStorage`.

## Des parties faisables à la main

- **Grilles logiques** : `app.js` contient deux moteurs de déduction, l'un pour les jeux à
  chiffres (`cdRun`, `cdExplain`), l'autre pour les jeux à marques (`mkRun`, `mkExplain`).
  Le même moteur valide la grille à sa création et rédige les indices : une grille n'est
  proposée que si les indices suffisent à la finir. Relier les paires, Hashi et Nonogramme
  suivent la même règle avec leur propre moteur.
- **Hypothèses** : aucune de facile à difficile, une au plus en expert. Une élimination
  directe (« une étoile ici ne laisserait plus de place à cette zone ») n'en est pas une ;
  dès qu'il faut suivre une conséquence pour voir l'impossibilité, c'en est une. Le réglage
  est dans la table de chaque jeu (`CAMP_T`, `STAR_T`, `NAV_T`, `AT`, `HT`, `NT`, `PT`, `CFG`).
- **Cartes et tuiles** : au Klondike et au FreeCell, une donne n'est proposée que si un joueur
  simulé l'a gagnée ; au Klondike, il ne voit que les cartes visibles. Au Mahjong, la
  donne est construite à partir d'une solution. À la Pyramide et au Golf, la donne est toujours
  gagnable ; au Spider, elle est servie sans garantie quand le joueur simulé n'a pas abouti à
  temps, et l'écran le dit.
- **Essais** : `essais.html`, ouvert dans Edge ou Chrome sur le PC, lance une partie par
  niveau, la joue avec les indices et signale les erreurs, les grilles que les indices ne
  finissent pas, les plateaux qui débordent et les créations trop longues. Il ne touche ni aux
  parties ni aux records. À relancer après toute modification d'un jeu ou du moteur.
- Pour modifier une règle de déduction, changer le moteur ou la table du jeu, jamais
  l'indice seul : les deux doivent rester d'accord.

## Graphismes

- **Décors** (`app.css`, section « décors ») : chaque jeu a son fond (`#app.gm-<jeu>`), en
  clair et en sombre. Huit jeux gardent un fond sombre dans les deux thèmes (Bataille
  d'étoiles, Akari, Relier les paires, Klondike, FreeCell, Mahjong, Reversi, Allume-tout).
- **Matières** : bois, feutre, papier et grain sont dessinés par `textures()` dans `app.js` à
  l'ouverture du premier jeu ; aucune image n'est téléchargée.
- **Vignettes** : le champ `vignette` de chaque jeu (SVG de 96 × 96) sert à l'accueil et à la
  fiche. Sans lui, l'ancien pictogramme `glyph` est utilisé.

## Mise en ligne

1. **Icônes** : ouvrir `icone.html` dans Edge ou Chrome sur le PC, télécharger les
   trois images et les déposer dans ce dossier, sans changer leurs noms.
2. **Dépôt** : sur github.com, avec un compte **personnel**, créer un dépôt
   (par exemple `casse-tete`). Il doit être **public** avec un compte gratuit
   (un dépôt privé n'a GitHub Pages qu'avec un abonnement payant).
3. **Fichiers** : « Add file », puis « Upload files ». Glisser `index.html`, `app.css`,
   `app.js`, `manifest.webmanifest`, `sw.js`, les trois PNG **et le dossier `jeux`
   entier** (le glisser-déposer d'un dossier garde son arborescence), puis
   « Commit changes ».
4. **Pages** : Settings, puis Pages. Dans « Build and deployment », choisir la source
   « Deploy from a branch », la branche `main` et le dossier `/ (root)`, puis Save.
   L'adresse s'affiche après une à deux minutes :
   `https://<compte>.github.io/casse-tete/`.
5. **iPhone** : ouvrir l'adresse dans Safari, toucher Partager, puis
   « Sur l'écran d'accueil ». Le jeu s'ouvre alors en plein écran, avec l'icône à la
   tente orange.

## Bon à savoir

- Les parties et les records restent sur le téléphone (`localStorage`). L'application
  installée sur l'écran d'accueil a **son propre stockage**, séparé de celui de Safari :
  les records faits dans Safari ne s'y retrouvent pas.
- Mise à jour : remplacer dans le dépôt les fichiers qui ont changé, en gardant
  l'arborescence (`jeux/…`). Le téléphone prend la nouvelle version à la prochaine
  ouverture avec du réseau. Hors ligne, il garde la dernière version chargée.
- Un jeu ajouté : déposer `jeux/<nom>.js`, ajouter sa ligne `<script>` dans les deux
  `index.html` et son nom dans les listes `JEUX` de `sw.js` (et changer `CACHE`) et
  d'`essais.html`. Les règles d'écriture d'un jeu sont dans `Personnel/CONSIGNES_JEUX.md`.
- Un fichier de jeu manquant ou en erreur fait seulement disparaître ce jeu de
  l'accueil ; les autres restent jouables.
- Les polices (Outfit, Inter) viennent de Google Fonts. Hors ligne, le téléphone
  utilise sa police système.
- Ne rien déposer d'autre dans ce dépôt public : ni donnée, ni document, ni
  identifiant de l'entreprise.

## Deux pages, un seul code

- `Personnel/index.html` : page publiée sur claude.ai
  (https://claude.ai/artifact/6SJsL2kSJzuazyVYXxSnQ7). Contenu seul, sans en-tête
  HTML ; `app.css`, `app.js` et `jeux/*.js` sont publiés avec elle, depuis ce dossier.
- `Personnel/github-pages/index.html` : document complet. Il ajoute les marges de
  sécurité haut et bas de l'iPhone, le manifeste, les icônes statiques et le service
  worker.

Le code des jeux n'existe qu'une fois, dans ce dossier : les deux pages se limitent à
leur en-tête et à la liste des fichiers à charger (même liste, même ordre).

**Billard** (`jeux/billard.js`) : huit modes (8-Ball, 9-Ball, Blackball, Snooker, Carambole, Contre la montre, Défis,
Entraînement), seul, à deux ou contre l'ordinateur. Toutes les constantes physiques sont dans `PHY` et les dimensions des
tables dans `TABLES`, avec leurs sources en tête du fichier. Les règles sont dans `GAMES`, les défis dans `DEFIS`, les
niveaux de l'adversaire dans `LEVELS`. Les sons sont calculés
d'après la physique des chocs (`SND`, sans enregistrement) puis passent par l'acoustique d'une salle. Volumes par famille : `MIX`. Parties, réglages et records sous la clé `casse-tete.billard`. WebGL 2 requis.
