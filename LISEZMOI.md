# Casse-tête : version autonome pour GitHub Pages

Projet personnel, sans lien avec MesDim ni avec les données de l'entreprise.

## Contenu du dossier

| Fichier | Rôle | À publier |
|---|---|---|
| `index.html` | Page d'entrée : en-tête de l'application installable, chargement des fichiers ci-dessous | oui |
| `app.css` | Styles communs (accueil en tuiles, fiche, barre de jeu, outils, grilles) | oui |
| `app.js` | Moteur commun : accueil, fiche, parties, outils, annulation, records. Le contrat d'un jeu est décrit en tête du fichier | oui |
| `arcade.js` | Socle des dix jeux d'arcade courts (Fusion à Flipper) : toile, boucle, pause, sons, effets, défi du jour. Sans lui, ces dix jeux n'apparaissent pas | oui |
| `iphone.js` | Correctif des appuis décalés sur l'icône de l'écran d'accueil | oui |
| `sons/` | Musique de La Cohue (`cohue.mp3`) | oui, tout le dossier |
| `jeux/*.js` | Un fichier par jeu ; `grilles.js` regroupe les six premiers (Camping, Tectonic, Sudoku, Binairo, Bataille d'étoiles, Bataille navale) | oui, tout le dossier |
| `manifest.webmanifest` | Nom, couleurs et icônes de l'application installée | oui |
| `sw.js` | Service worker : jeu jouable hors ligne, réseau d'abord | oui |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Icônes, à générer avec `icone.html` | oui |
| `icone.html` | Génère les trois icônes PNG | non |
| `essais.html` | Page d'essais : joue chaque jeu avec ses indices et relève les erreurs | non |
| `LISEZMOI.md` | Ce document | non |

Les 66 jeux :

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
- **aventure** (1) : Évasion (jeu d'évasion) ;
- **arcade** (15) : Phoenix Platinum, Casse-briques, Serpent, La Cohue, Cube Racer, Fusion, La Tour,
  Survivant, Rebonds, Blocs à poser, Bulles, Ascension, Hélice, Orbite, Flipper.

**Les dix jeux d'arcade courts** (24 décembre 2026) partagent `arcade.js`. Les réglages de difficulté
sont dans le champ `lv` de chaque fichier, avec leur signification en commentaire.

| Jeu | Fichier | Principe | Défi du jour |
|---|---|---|---|
| Fusion | `fusion.js` | Lâcher des astres dans un bocal, marier les jumeaux | oui |
| La Tour | `tour.js` | Poser chaque étage au bon moment | oui |
| Survivant | `survivant.js` | Tenir face à une horde, armes automatiques, améliorations au choix | non |
| Rebonds | `rebonds.js` | Salves de billes contre des briques numérotées | oui |
| Blocs à poser | `blocs.js` | Trois pièces à placer, lignes et colonnes à effacer | oui |
| Bulles | `bulles.js` | Viser et grouper trois bulles semblables | oui |
| Ascension | `ascension.js` | Rebondir de feuille en feuille, au doigt ou en inclinant | oui |
| Hélice | `helice.js` | Tourner la tour pour laisser tomber la bille | oui |
| Orbite | `orbite.js` | Un appui inverse le sens de la comète | oui |
| Flipper | `flipper.js` | Deux leviers, trois couloirs, six cibles, un puits | non |

Au Défi du jour, le départ et la graine de tirage sont les mêmes toute la journée ; quand le tirage dépend
de la partie (Blocs à poser, Bulles), la suite change avec les coups joués. Le réglage du son est commun
aux dix jeux, sous la clé `casse-tete.arcade` du `localStorage` ; l'inclinaison d'Ascension est sous
`casse-tete.ascension`, et l'iPhone redemande un appui sur Incliner à chaque ouverture.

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
fournie par Thierry et libre de droits (confirmé le 24/12/2026) ; sans ce fichier, le jeu ne joue que
ses compositions. De 33 s à 1 min 45, elle forme une boucle parfaite de 72 s. Le jeu l'analyse au
premier lancement (`listen` : tempo, mesures, notes de chaque mesure), puis enchaîne au hasard huit
versions fabriquées en direct (`MUS`, table `PL`) : l'original, Abysses, Tambours, Galop, Brume, Éclats,
Veillée et Cortège. Aucun fichier de plus : elles transforment le morceau et y ajoutent des instruments
de synthèse. S'y mêlent huit compositions originales dans un style proche (table `OWN`, fonction `piece`),
qui n'empruntent rien au morceau : La Meute, Steppe, Boréale, Forge, Caravane, Sept lieues, Néon et Valse des
ombres ; accords, tempo et mélodie sont retirés au sort à chaque passage. Le bouton Musique ouvre un écran pour écouter chaque version et en écarter ; il affiche
aussi le tempo et la tonalité trouvés. Si les coupes tombent à côté du rythme, imposer le découpage dans `GRID`.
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

**Évasion** (décembre 2026) : jeu d'évasion en images fixes, dessinées en SVG (`jeux/evasion.js`). Une maison, quatre
étages : hall, bibliothèque, cuisine et cave en Facile ; l'atelier en plus en Moyen, la serre en Difficile, l'observatoire
en Expert. Codes, ordres et mesures sont tirés au sort par `gen`. Tout le scénario tient dans la table `GOALS` : chaque
étape y a sa pièce, sa condition, son effet et ses pistes, et l'aide lit la même table. Dessins des pièces dans `ROOMS`,
gros plans dans `ZOOMS`, textes à lire dans `PAPERS`. Le réglage du son est sous la clé `casse-tete.evasion`.

Les autres lieux d'Évasion ont cinq tableaux chacun et se choisissent sur la fiche du jeu : Sous-marin
(`evasion-sousmarin.js`), Temple (`evasion-temple.js`), Station spatiale (`evasion-station.js`), Train de nuit
(`evasion-train.js`), Phare (`evasion-phare.js`), Pyramide (`evasion-pyramide.js`), Labo secret (`evasion-labo.js`),
Galion (`evasion-galion.js`), Château hanté (`evasion-chateau.js`), Fête foraine (`evasion-foire.js`), Musée la nuit
(`evasion-musee.js`), Alchimiste (`evasion-alchimie.js`), Studio de cinéma (`evasion-cinema.js`), Cité engloutie
(`evasion-cite.js`). Ils partagent trois bibliothèques d'énigmes, à charger avant eux : `evasion-enigmes.js`
(interrupteurs, code, carte, réglages liés, déductions, ordre, câbles, dalles, miroirs, balance, onde),
`evasion-enigmes2.js` (tuyaux, labyrinthe, signal en morse, mélodie, motif, triage, formule) et `evasion-enigmes3.js`
(palais des glaces, lasers, mélanges, montage, écluses). Les vignettes de la fiche sont dans `evasion-vignettes.js`,
une par lieu ; un lieu gagné y porte une coche. Tout jeu peut avoir les siennes : champ `modeArt(clé)` du contrat, qui
rend un dessin SVG de 96 × 64. Pour ajouter un lieu : un fichier `jeux/evasion-<lieu>.js` qui appelle `ESC.add(...)`
(format décrit dans `evasion.js`) et sa vignette, à déclarer dans les deux `index.html`, `sw.js` et `essais.html`.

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
   `app.js`, `arcade.js`, `iphone.js`, `manifest.webmanifest`, `sw.js`, les trois PNG
   **et les dossiers `jeux` et `sons` entiers** (le glisser-déposer d'un dossier garde son
   arborescence), puis « Commit changes ».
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
  HTML ; `app.css`, `app.js`, `arcade.js`, `jeux/*.js` et `sons/cohue.mp3` sont publiés avec
  elle, depuis ce dossier. `iphone.js` n'y est pas chargé : il ne corrige que l'icône de l'écran
  d'accueil de la version GitHub Pages.
- `Personnel/github-pages/index.html` : document complet. Il ajoute les marges de
  sécurité haut et bas de l'iPhone, le manifeste, les icônes statiques et le service
  worker.

Le code des jeux n'existe qu'une fois, dans ce dossier : les deux pages se limitent à
leur en-tête et à la liste des fichiers à charger (même liste, même ordre, `iphone.js` excepté).
