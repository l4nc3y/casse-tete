/* Casse-tête : Mot mystère (jeux de lettres). Trouver un mot en six essais.
   Disque plein : lettre bien placée ; losange creux : lettre présente ailleurs ; trait : lettre absente.
   p = {k, w: mot sans accent, t: mot affiché, first, clav, max} ;
   S.st = {g:[essais], f:[[0|1|2,…],…], cur:[lettres de la ligne en cours, '' si vide], rev:[places données]}.
   Listes composées pour ce jeu à partir de mots courants. */
(()=>{
let CT,fresh=null,msg=null,recent=[]; /* dernière ligne validée (animation), message passager, mots déjà servis */
const range=n=>Array.from({length:n},(_,i)=>i);
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();

/* ---------- mots à deviner ---------- */
const RAW={
5:`abîme abord accès achat acide acier actif adieu agent agile aider aigle aimer ajout album algue alibi allée amour ample ancre angle aorte appel appât arbre arche arène armée arôme asile astre atlas atome atout autel avare avion avoir avril azote
bague balai balle banal bande banjo barbe baril baron barre bâton béton biche bijou bilan bison blanc blond bocal boire boîte bombe bonté bonus borne bosse botte bouée boule bourg brave brève bride brise bruit brume bûche bulle buste butin butte
cabas câble cacao cache cadre calme canal canif canne canoë canot carré carte cause céder cèdre chair champ chant chaos chaud chien chiot choix chose chute cible cidre citer civil clair clown cobra cocon coing colis colle colza congé conte copie corde corne corps coton coude coupe cours court crabe craie crâne crème crêpe crête crier crise croix cruel cuire culte cumin cycle cygne
dalle danse datte débat début décor degré délai délit dense dépôt désir dette devin digne digue dinde dîner divan dogme doigt doute douze doyen drame droit drôle durée duvet
ébène écart éclat école écran écrin écrit écrou écume effet égard égout élève élire élite éloge émail encre engin ennui envie envoi épais épave épice épine époux essai essor étage étain étang étape étude évier exact exode
fable façon faire faute fauve félin femme ferme ferry fibre fiche figue filet filon final finir fiole firme flair flore flûte foire folie fonte force forêt forge forme forum fossé foule foyer frais franc frein frère frise froid front fruit fugue fumée furet fusée fusil futur
galet galop gamin gamme garde gazon géant gelée génie genou genre geste gilet givre glace gland globe golfe gomme gorge grade grain grand grave grêle grève grive guêpe guide
habit hache halte hamac haras harpe herbe héron héros hêtre heure hibou hiver homme honte hôtel houle huile humus hutte hyène
idéal igloo image impôt index isolé issue jadis jambe jante jaune jeton jeune joker jouer jouet joute joyau jupon juste kayak koala
label lacet laine lampe lance lapin laque large larme larve laver leçon léger lever lèvre liane libre liège ligne lilas limon linge liste litre livre local logis lotus louer loupe lourd loyal loyer lueur lundi lutin lutte lycée
magie maire major malle maman mamie manie mardi marée marge marin masse match matin mauve mèche melon merci merle mérou messe métal mètre métro meule miche micro mince mixte moine momie monde moral motif moule moyen mulet mural musée myope mythe
nacre nager nappe natif natte navet neige neveu nièce niche noble nocif norme nuage nuque nylon
oasis objet océan odeur offre ogive olive ombre oncle ongle opéra orage ordre orgue orque ortie osier otage oubli ourse outil ovale
pacte paire palme panda panne parka paroi parti patin patio patte pause payer pêche peine pelle perle perte petit phare photo piano pièce piège pince piste pitié pitre pivot pizza place plage plein plier plomb pluie plume poche poêle poème poète poids poing point poire poker polar pomme pompe poney porte poser poste pouce poule poupe prime prise prose proue prune puits pulpe purée
quart quête queue quota radar radio radis rampe ranch rayon récif refus règle reine renne repas repos rêver riche rival rivet robot roche roman ronce ronde rosée rouge route ruban ruche rugby ruine rural
sable sabre salle salon salut santé sapin satin sauce sauge saule sauna savon scène scier score selle semis serre seuil siège signe singe sirop socle sonde songe sorte soupe sport stade steak store style sucre sueur suite sujet super
tabac table tache talon tante tapis tarif tarte tasse taupe temps tenir tenue terme terre texte thème tiare tigre tirer tissu titre toast toile tonne torse total totem trace train trame tribu tronc trône tuile turbo tuyau
union unité usage usine utile vache vague valet valse vanne vaste veine vente verbe verre verso veste vider vigne ville vingt virus vitre vivre voile volet voûte voyou wagon zèbre zeste`,
6:`absent accent accord acteur action adulte aérien agenda agneau agrume aimant alarme alcool alerte alinéa allure alpage amande amarre amical ananas ancien animal anneau annexe aplomb apport argent argile armure artère aspect assaut atroce aubade audace aurore auteur autour avance avenir avenue averse avocat
bagage balade balcon ballet ballon bambou banane bandit banque barque bassin bateau beauté belote berger besace besoin bêtise beurre biceps billet bitume blague blason blouse bobine bolide bonbon bonnet bonsaï bouche boucle bougie boulet boulon bourse bouton brebis brevet brique broche bronze brosse bruine brûler buffet buffle bureau buvard
cabane cactus cadeau cadran cahier caisse calcul calice caméra camion canapé canard canine canton carafe carnet carton casier casque castor caviar céleri cendre cercle cerise chaîne chaise chalet chance charme chasse chemin cheval cheveu chèvre chimie cigale cigare ciment cintre cirage cirque citron client climat cloche cochon coffre colère combat comète comité compas compte condor copain copeau corail cornet couche coucou couler couper couple courge cousin crayon cruche cuisse cuivre cyprès
damier danger danser débris décret déesse défaut défilé déluge demain départ désert dessin détail détour devise devoir diable dictée dicton diesel dindon direct disque divers docile domino donjon dorade dosage double douane douche dragée dragon
éclair éclore écluse écorce écoute écrire effort effroi élixir empire emploi encens enclos endive enduit enfant énigme ennemi entier entrée envers enzyme épaule époque éponge épopée érable erreur escale espace espèce espion espoir esprit essaim essieu estime étable étoffe étoile étrier étroit examen excuse expert exposé extase
façade facile faible famine fanion farine faucon faveur fermer festin feutre fidèle fierté figure flacon flamme flaque flèche fleuve flocon flotte fluide fondre forage format foudre fougue fourmi fracas fraise frange frelon friand friche fureur furtif fusain fusion futaie futile
gagner galant galère garage garant garçon gardon gâteau gaufre gendre gentil gérant gibier girafe gosier gourde gousse goutte gradin graine gramme grange grappe gravir greffe grelot grenat griffe grille grippe grotte groupe guérir guidon
habile hameau hanche hangar harpon hasard hausse hochet homard hublot huître humain humble humeur humide humour hurler idiome iguane imiter impact impair indice inédit infini injure intact intime intrus invité ironie ivoire
jambon jardin jargon jarret jasmin jockey joueur joyeux jumeau jument jungle junior karaté kimono
lagune lancer langue lavabo légume lettre levier levure lézard liasse lierre lièvre limace limite litige livret loisir louche loutre lucide lustre lutrin
madame mairie maison malade malice manche manège manger mangue manoir manque marais marbre marché marine marron massif méduse mélèze membre menace menthe mentir menton mérite mesure métier meuble miette milieu mimosa minute mirage miroir mobile modèle moitié mollet moment montre morale motard moteur mouche moulin mousse mouton muguet muscle museau
narine nature navire nectar nomade nombre notice nougat noyade nuance obscur office offrir oignon oiseau opaque option orange orbite orient orteil otarie ourlet ourson ouvert ouvrir
pagaie palais palier panier pantin paquet parade pardon pareil parent parfum parler parole partir pastel patron paysan pédale peigne pelage pelote pensée pépite perdre permis persil peuple phoque phrase piéton pigeon pilote piment pinède pinson piquet pirate pivert placer plaine plaire planer plante plaque plâtre poésie poivre police pollen portée poteau potion poulet poulie poumon poupée poutre prénom presse preuve prière prince prison profil projet propre public puzzle pyjama python quartz quiche quille
racine raisin rameau ramper rapace rapide rasoir râteau ravage rayure rebond récent record refuge regard région relief remède remise renard repère requin réseau retard retour réveil revenu rideau rigide rigole rivage rocher roseau rosier rotule rouage ruelle rumeur rythme
saison salade salive samedi saumon sauver savane savant savoir séance secret séjour sentir serrer sésame sévère siècle signal sillon simple sirène soldat soleil solide sombre sommet sonate sonnet sonore sortie souche soupir source souris stable statue studio subtil succès sultan surnom
talent tampon tandem tapage teinte témoin temple tenace tendre tennis tirage tiroir tomate torche tortue toucan touffe toupie trafic trèfle trésor tresse tribun tricot triste troupe truffe truite tulipe tunnel turban tuteur unique urbain urgent usager utopie
vaccin valeur valise vallée vanité vapeur vendre ventre verger vernis verrou veston viande violet violon virage visage viseur visite vivace vivant vivier voisin volant volcan volume voyage yaourt zénith`,
7:`abeille abricot absence accueil achever adresse affaire affiche agilité aimable aliment alliage altesse amateur ampoule ancêtre annonce antenne antique apaiser appétit arbitre archive ardoise armoire arrêter arrivée arriver artisan artiste asperge atelier athlète attente auberge autobus automne avarice
bagarre balance baleine banquet baptême barbier barrage barreau basilic bassine batteur beffroi beignet belette berceau biberon biscuit boisson bonheur bonjour bordure bosquet boucher bouquet branche brasier bretzel brigade brioche briquet brochet brouter brûlure buisson buvette
cabinet calèche caleçon calibre camping candeur capable capital caprice capsule capture caramel caresse carotte carreau cascade cellule cerceau céréale certain cerveau chagrin chaleur chamois chanson chanter chapeau charbon chardon chariot charrue château chemise chevron chiffon chiffre choisir chorale cigogne circuit civière clairon clavier cloison clôture cocotte coffret collège collier colline colombe colonne comédie commode commune complet complot concert confort conseil content contour copieux corbeau cortège costume couleur couloir coupole courage coureur coussin couteau coutume couture crapaud cratère cravate croquis croûton cuisine cuisson culture curieux cyclone cymbale
danseur dauphin décider défense dégager demande demeure dentier dépense dernier dessert détente diadème diamant dignité dilemme docteur domaine dortoir dossier douceur douleur drapeau durable
écaille échange écharpe échelle éclipse écolier édifice effacer égalité égoïste élégant élément élevage embargo emblème émotion enclume endroit énergie enfance engrais ennuyer enquête entente épicier épingle épisode épreuve équerre escorte essence estomac estrade étagère étalage étendre éternel étrange étrenne étudier évasion évident exemple exploit express extrait
facteur facture falaise famille fanfare farceur fatigue fenêtre fenouil fermier ferveur feuille février ficelle figuier filleul finesse flamant flambée fleuret fleurir formule fortune fossile fougère fouille foulard fournil fragile freiner fresque frisson fromage froment furieux
galaxie galerie galette gazelle gazette gencive girofle glacier glisser globule gobelet goéland gondole gorille goudron gouffre gourmet gravier gravité gravure grenade grenier griffon grillon grimace grimper grogner guépard guichet guitare gymnase
habitat habiter hameçon hamster haricot herbier hésiter hommage honnête honneur hôpital horizon horloge hostile iceberg immense inconnu insecte insigne instant intense intérêt inutile isoloir ivresse
jachère janvier javelot jongler journal journée juillet jumelle justice kiosque
laitier lanière largeur laurier lavande lecteur lecture légende lessive liberté licorne liquide lisière logique losange loterie loyauté lumière lunaire lunette
machine magasin magique majesté malheur manchot manette manière manteau marelle marmite marquis marteau massage matelas matelot matière matinée médecin mélange mélodie mémoire message météore méthode meunier miracle mission mitaine modeste moineau moisson molaire monnaie monstre montage morceau mortier mousson musique mystère
naturel navette négatif nervure notaire nouveau nuageux obliger occuper octobre olivier opinion orateur oreille orgueil origine ouragan ouvrage ouvrier oxygène
palette palmier panache panneau parasol paresse parfait parquet parrain partage passage passion patient paysage pêcheur peintre peluche pendule pension peureux piscine pivoine placard plafond plaisir planche planète plateau plumage plumeau poignet poireau poisson poivron polaire pommier portail porteur portion potager poterie poulain poussin pouvoir prairie praline premier prendre présage présent primate produit profond progrès prudent puceron pupitre
radieux réalité recette recueil réduire refrain rempart renfort reptile requête réserve respect ressort réunion réussir rivière robinet robuste romarin rouleau royaume rupture
sacoche sagesse sandale sanglot sardine science semaine semelle serpent serrure serveur service sifflet silence soigner solaire sommeil sorcier soudure souffle soulier soupape soupçon sourire spatule spirale sportif station sublime surface symbole système
tableau tablier tambour tanière tartine taureau tempête terrain terrier terrine texture théâtre théière thermos toiture tonneau tornade torrent toucher tourner trapèze travail tribune trophée trousse truelle turbine unanime univers urgence utilité
vacance vacarme vanille variété vautour végétal velours verdict verdure verglas version vertige victime vigueur village violent virgule vitesse vitrail vitrine voilier voiture volière voltige voyager`
};
/* filtre : lettres seulement, longueur exacte, pas de doublon une fois les accents retirés */
const WL={};
for(const k of [5,6,7]){
  const seen=new Set();
  WL[k]=RAW[k].split(/\s+/).map(t=>({t,w:norm(t)})).filter(o=>/^[A-Z]+$/.test(o.w)&&o.w.length===k&&!seen.has(o.w)&&seen.add(o.w));
}

/* ---------- niveaux : longueur, première lettre donnée, clavier colorié ---------- */
const LV={facile:[5,true,true],moyen:[6,false,true],difficile:[7,false,true],expert:[7,false,false]},MAX=6;
const lvl=S=>CT.LL(spec,S.diff);

/* 2 : bien placée ; 1 : présente ailleurs, dans la limite du nombre d'exemplaires restants ; 0 : absente ou en trop */
function score(w,g){
  const r=new Array(w.length).fill(0),left={};
  for(let i=0;i<w.length;i++){if(w[i]===g[i])r[i]=2;else left[w[i]]=(left[w[i]]||0)+1}
  for(let i=0;i<w.length;i++)if(!r[i]&&left[g[i]]>0){r[i]=1;left[g[i]]--}
  return r;
}
/* meilleur état connu de chaque lettre */
function known(p,st){
  const o={};
  st.g.forEach((g,r)=>{for(let i=0;i<p.k;i++)o[g[i]]=Math.max(o[g[i]]||0,st.f[r][i])});
  for(const i of st.rev)o[p.w[i]]=2;
  return o;
}
const newCur=(p,rv)=>range(p.k).map(i=>rv.includes(i)?p.w[i]:'');

/* ---------- coups ---------- */
/* valide la ligne ; renvoie un message si elle est refusée, '' sinon */
function submit(S){
  const p=S.p,st=S.st;
  if(st.cur.includes(''))return 'mot incomplet';
  const w=st.cur.join('');
  if(!/[AEIOUY]/.test(w))return 'il faut au moins une voyelle';
  if(st.g.includes(w))return 'mot déjà essayé';
  st.g.push(w);st.f.push(score(p.w,w));st.cur=newCur(p,st.rev);
  fresh={S,r:st.g.length-1,t:Date.now()};
  /* un essai validé ne s'annule pas : l'historique repart de l'état présent */
  S.hist.length=0;CT.snap();
  return '';
}
function act(S,x){
  if(S.done)return;
  const st=S.st;msg=null;
  if(x[0]==='k'){
    const i=st.cur.indexOf('');if(i<0||!/^k[A-Z]$/.test(x))return;
    CT.snap();st.cur[i]=x[1];
  }else if(x==='erase'){
    let i=-1;for(let j=S.p.k-1;j>=0;j--)if(st.cur[j]&&!st.rev.includes(j)){i=j;break}
    if(i<0)return;
    CT.snap();st.cur[i]='';
  }else if(x==='ok'){
    const m=submit(S);
    if(m){msg={S,t:m,at:Date.now()};CT.render();return}
  }else return;
  CT.render();CT.save();CT.check();
}

/* ---------- aide graduée ---------- */
function explain(S){
  const p=S.p,st=S.st,W=p.w,all=range(p.k),open=all.filter(i=>!st.rev.includes(i));
  if(!open.length)return{steps:[{text:'Toutes les lettres sont en place : il ne reste qu’à valider le mot.',zone:all}],apply:S=>submit(S)?-1:true,label:'Valider le mot'};
  const kn=known(p,st),steps=[],past='.mmy-row.past';
  /* 1. ce que les essais permettent d'exclure */
  if(!st.g.length)steps.push({text:'Aucun essai pour l’instant : rien n’est exclu. Prenez un mot aux lettres toutes différentes et fréquentes, comme E, A, I, S, R, N ou T.',zone:all});
  else{
    const out=Object.keys(kn).filter(x=>!kn[x]).sort(),some=Object.keys(kn).filter(x=>kn[x]===1).sort().slice(0,3);
    let t=out.length?`${out.length>1?'Lettres à écarter':'Lettre à écarter'} : <b>${out.join(', ')}</b>.`:'Aucune des lettres essayées n’est à écarter.';
    for(const x of some){
      const no=all.filter(i=>st.g.some((g,r)=>g[i]===x&&st.f[r][i]!==2)).map(i=>i+1);
      t+=` Le <b>${x}</b> est dans le mot, mais pas en position ${no.join(' ni ')}.`;
    }
    const n=WL[p.k].filter(o=>st.rev.every(i=>o.w[i]===W[i])&&st.g.every((g,r)=>score(o.w,g).every((v,i)=>v===st.f[r][i]))).length;
    if(n)t+=n>1?` Dans la liste du jeu, ${n} mots restent compatibles avec vos essais.`:' Dans la liste du jeu, un seul mot reste compatible avec vos essais.';
    steps.push({text:t,selZone:past});
  }
  /* 2. une lettre du mot : d'abord une lettre encore inconnue, puis une lettre sans place connue */
  const set=all.filter(i=>st.rev.includes(i)||st.f.some(f=>f[i]===2)),cand=open.filter(i=>!set.includes(i)),neu=cand.filter(i=>!kn[W[i]]);
  const i=neu.length?neu[0]:cand.length?cand[0]:open[0],L=W[i];
  if(neu.length)steps.push({text:`Le mot contient un <b>${L}</b>, que vos essais n’ont pas encore révélé.`,selZone:'.mmy-row.cur'});
  else if(cand.length)steps.push(set.some(j=>W[j]===L)?{text:`Le <b>${L}</b> dont vous connaissez la place revient une autre fois dans le mot.`,selZone:past}
    :{text:`Occupez-vous du <b>${L}</b> : vos essais l’ont repéré, mais pas encore à sa place.`,selZone:past});
  else steps.push({text:'Vos essais donnent déjà la place de toutes les lettres : recopiez les disques pleins.',selZone:past});
  /* 3. sa place */
  steps.push({text:`Le <b>${L}</b> va en position <b>${i+1}</b>, dans la case cerclée.`,zone:all,focus:[i]});
  return{steps,apply:S=>{const st=S.st;if(st.rev.includes(i))return -1;CT.snap();st.rev.push(i);st.cur[i]=L;return i},label:'Placer la lettre'};
}

/* ---------- affichage ---------- */
const tile=(l,m,x='',y='')=>`<span class="mmy-c${m===''?'':' m'+m}${x}"${y}><i></i><b>${l}</b></span>`;
function render(S){
  const p=S.p,st=S.st,L=st.g.length,cr=S.done?-1:L;
  if(fresh&&(fresh.S!==S||Date.now()-fresh.t>1100))fresh=null;
  if(msg&&msg.S!==S)msg=null;
  const no=msg&&Date.now()-msg.at<400;
  let o='';
  for(let r=0;r<p.max;r++){
    const now=fresh&&fresh.r===r;
    o+=`<div class="mmy-row${r<L?' past':r===cr?' cur':' fut'}${now?' mmy-new':''}${r===cr&&no?' mmy-no':''}"${now?` style="--e:${fresh.t-Date.now()}ms"`:''}>`;
    const next=r===cr?st.cur.indexOf(''):-1;
    for(let i=0;i<p.k;i++){
      if(r<L)o+=tile(st.g[r][i],st.f[r][i],'',` style="--d:${i}"`);
      else if(r===cr)o+=tile(st.cur[i],'',(st.rev.includes(i)?' fix':st.cur[i]?' on':'')+(i===next?' next':'')+(i===CT.flash?' flash':''),` data-i="${i}"`);
      else o+=tile('','');
    }
    o+='</div>';
  }
  CT.board.className='mmy'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=o;CT.flash=-1;
  CT.sub(S.done?`${lvl(S)} · le mot était ${p.t}`:msg?`${lvl(S)} · ${msg.t}`:`${lvl(S)} · essai ${Math.min(L+1,p.max)} sur ${p.max}`);
}
const ROWS=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'],SAY=['absente','présente ailleurs','bien placée'];
function tools(S,{undo,hint}){
  const p=S.p,st=S.st,kn=p.clav?known(p,st):{},full=!st.cur.includes(''),none=!st.cur.some((l,i)=>l&&!st.rev.includes(i));
  const key=l=>`<button class="mmy-k${kn[l]===undefined?'':' m'+kn[l]}" data-act="g" data-x="k${l}" aria-label="${l}${kn[l]===undefined?'':', '+SAY[kn[l]]}">${l}<i></i></button>`;
  const big=(x,ic,t,off)=>`<button class="mmy-k mmy-w${x==='ok'?' mmy-ok':''}" data-act="g" data-x="${x}" aria-label="${t}"${off?' disabled':''}>${CT.ic(ic)}</button>`;
  return `<div class="mmy-kb">${ROWS.map((r,j)=>`<div class="mmy-kr">${j===2?big('erase','u-erase','Effacer',none):''}${r.split('').map(key).join('')}${j===2?big('ok','u-check','Valider',!full):''}</div>`).join('')}</div><div class="trow">${undo}${hint}</div>`;
}

const spec={
  name:'Mot mystère',alias:'Six essais pour trouver',fam:'lettres',ord:2,pal:'plum',noun:'partie',retry:false,
  label:d=>{const [k,first,clav]=LV[d];return`${k} lettres${first?' · première donnée':clav?'':' · clavier neutre'}`},
  labelName:'Mot',
  rule:'Devinez le mot caché en six essais, en vous aidant des lettres déjà essayées.',
  rules:`<ul><li>${tile('A',2)} Disque plein : la lettre est dans le mot, à cette place.</li><li>${tile('A',1)} Losange creux : la lettre est dans le mot, mais à une autre place.</li><li>${tile('A',0)} Trait : la lettre n’est pas dans le mot, ou n’y est pas une fois de plus.</li><li>Le compte des lettres répétées est exact : si vous jouez deux E et qu’un seul est marqué d’un disque ou d’un losange, le mot n’en contient qu’un.</li><li>Le mot à trouver est un mot français courant, écrit sans accent ni cédille.</li><li>Vos essais sont libres : le jeu n’a pas de dictionnaire complet et accepte toute suite de lettres de la bonne longueur, avec au moins une voyelle (Y compris) et jamais jouée avant.</li></ul><p>Tapez les lettres au clavier, puis touchez la coche pour valider. Touchez une lettre de la ligne en cours pour la retirer. « Annuler » agit sur la ligne en cours ; un essai validé ne se reprend pas. L’indice rappelle ce que vos essais excluent, puis donne une lettre, puis sa place.</p><p>Facile : 5 lettres, la première est donnée et inscrite d’office. Moyen : 6 lettres. Difficile : 7 lettres. Expert : 7 lettres, et le clavier ne retient rien : à vous de relire vos essais.</p>`,
  vignette:`<defs><linearGradient id="v-motmystere-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b783cc"/><stop offset="1" stop-color="#41204f"/></linearGradient><linearGradient id="v-motmystere-t" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fdf8ff"/><stop offset="1" stop-color="#dccbe6"/></linearGradient><radialGradient id="v-motmystere-d" cx=".35" cy=".28" r=".85"><stop stop-color="#a6f3e6"/><stop offset=".45" stop-color="#2cc4b2"/><stop offset="1" stop-color="#0c7a70"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-motmystere-b)"/><rect x="8" y="15" width="80" height="72" rx="11" fill="#1a0622" fill-opacity=".4"/><rect x="8" y="12" width="80" height="72" rx="11" fill="#5b3270"/><rect x="8.8" y="12.8" width="78.4" height="70.4" rx="10.2" fill="none" stroke="#e9c987" stroke-opacity=".7" stroke-width="1.6"/><g fill="url(#v-motmystere-t)"><rect x="15" y="19" width="20" height="17" rx="5"/><rect x="38" y="19" width="20" height="17" rx="5"/><rect x="61" y="19" width="20" height="17" rx="5"/><rect x="15" y="39.5" width="20" height="17" rx="5"/><rect x="38" y="39.5" width="20" height="17" rx="5"/><rect x="61" y="39.5" width="20" height="17" rx="5"/></g><g fill="#fff" fill-opacity=".16"><rect x="15" y="60" width="20" height="17" rx="5"/><rect x="38" y="60" width="20" height="17" rx="5"/><rect x="61" y="60" width="20" height="17" rx="5"/></g><circle cx="25" cy="27.5" r="7.8" fill="url(#v-motmystere-d)"/><rect x="42.2" y="21.7" width="11.6" height="11.6" rx="2" transform="rotate(45 48 27.5)" fill="none" stroke="#d9541e" stroke-width="2"/><path d="M67.5 33.6h7" stroke="#6d5478" stroke-width="1.8" stroke-linecap="round"/><circle cx="25" cy="48" r="7.8" fill="url(#v-motmystere-d)"/><circle cx="48" cy="48" r="7.8" fill="url(#v-motmystere-d)"/><rect x="65.2" y="42.2" width="11.6" height="11.6" rx="2" transform="rotate(45 71 48)" fill="none" stroke="#d9541e" stroke-width="2"/><g font-family="Outfit,system-ui,sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#2b1236"><text x="25" y="31.4">M</text><text x="48" y="31.2">T</text><text x="71" y="31" fill-opacity=".55">A</text><text x="25" y="51.9">M</text><text x="48" y="51.9">O</text><text x="71" y="51.7">S</text></g><text x="25" y="73" font-family="Outfit,system-ui,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">?</text>`,
  glyph:`<circle cx="12" cy="17" r="7" fill="#fff"/><rect x="18.6" y="11.6" width="10.8" height="10.8" rx="1.8" transform="rotate(45 24 17)" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M32 17h8" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-opacity=".6"/><circle cx="12" cy="34" r="7" fill="#fff"/><path d="M20.8 31.2a3.4 3.4 0 1 1 4.7 3.1c-1 .5-1.5 1.1-1.5 2.3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="24" cy="40" r="1.5" fill="#fff"/><circle cx="36" cy="34" r="7" fill="#fff"/>`,
  setup(ct){
    CT=ct;
    ct.css(`#app.gm-motmystere{--sc1:light-dark(#f1e4f7,#2b1836);--sc2:light-dark(#b993cb,#110716);--mk:light-dark(rgba(90,40,115,.1),rgba(215,165,240,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Ccircle cx='36' cy='36' r='15'/%3E%3Cpath d='M112 92l19 19-19 19-19-19z' fill='none' stroke='%23000' stroke-width='5' stroke-linejoin='round'/%3E%3Cpath d='M98 36h28M22 111h28' stroke='%23000' stroke-width='5' stroke-linecap='round'/%3E%3C/svg%3E") center/150px}
.mmy{display:grid;gap:5px;isolation:isolate}
.mmy::before{content:"";position:absolute;inset:-9px;z-index:-1;border-radius:18px;background:var(--tx-grain,none),linear-gradient(165deg,light-dark(#80509a,#45285a),light-dark(#4f2a62,#24122e));box-shadow:inset 0 0 0 1.6px rgba(233,201,135,.7),inset 0 2px 2px 1px rgba(255,255,255,.25),0 20px 38px -6px var(--shd)}
.mmy-row{display:grid;grid-template-columns:repeat(var(--k),var(--cs));gap:5px}
.mmy-c{position:relative;width:var(--cs);height:var(--cs);display:grid;place-items:center;border-radius:calc(var(--cs)*.24);background:linear-gradient(170deg,light-dark(#fdf9ff,#5b3f6b),light-dark(#e4d6ec,#432b51));box-shadow:inset 0 1px 0 light-dark(#fff,rgba(255,255,255,.18)),0 2px 3px rgba(25,5,35,.4)}
.mmy-c b{position:relative;font:600 calc(var(--cs)*.5)/1 Outfit,system-ui,sans-serif;color:light-dark(#2f153b,#f8eefc);pointer-events:none}
.mmy-c i{position:absolute;pointer-events:none}
.mmy-c.m2 i{inset:7%;border-radius:50%;background:radial-gradient(circle at 35% 26%,#a6f3e6,#2cc4b2 46%,#0f8a7e);box-shadow:0 1.5px 3px rgba(0,50,45,.5)}
.mmy-c.m2 b{color:#04302b}
.mmy-c.m1 i{inset:18%;transform:rotate(45deg);border-radius:12%;border:max(2px,calc(var(--cs)*.06)) solid light-dark(#d9541e,#ff9d72)}
.mmy-c.m1 b{font-size:calc(var(--cs)*.44)}
.mmy-c.m0{background:light-dark(#c9b6d4,#33203f);box-shadow:inset 0 1px 3px rgba(30,5,40,.35)}
.mmy-c.m0 i{left:34%;right:34%;bottom:10%;height:max(2px,calc(var(--cs)*.055));border-radius:3px;background:light-dark(#4d3359,#c9b2d6)}
.mmy-c.m0 b{color:light-dark(#4d3359,#c9b2d6);font-size:calc(var(--cs)*.44)}
.mmy-row.fut .mmy-c,.mmy-row.cur .mmy-c:not(.on):not(.fix){background:rgba(255,255,255,.13);box-shadow:inset 0 2px 4px rgba(20,0,30,.4),0 1px 0 rgba(255,255,255,.13)}
.mmy-row.cur .mmy-c:not(.on):not(.fix){background:rgba(255,255,255,.26)}
.mmy-row.cur .next i{left:28%;right:28%;bottom:18%;height:3px;border-radius:3px;background:#fff;opacity:.85}
.mmy-c.fix{background:linear-gradient(170deg,light-dark(#e2fbf6,#2b7068),light-dark(#b4eadf,#1b524c))}
.mmy-c.fix i{width:14%;height:14%;top:9%;right:9%;border-radius:50%;background:light-dark(#0f8a7e,#8df0e1)}
.mmy-new .mmy-c i{animation:motmystere-in .34s cubic-bezier(.3,1.5,.5,1) backwards;animation-delay:calc(var(--d)*95ms + var(--e))}
@keyframes motmystere-in{from{opacity:0;scale:.2}}
.mmy-no{animation:motmystere-no .32s ease}
@keyframes motmystere-no{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.mmy-kb{display:grid;gap:5px;margin-inline:-8px}
.mmy-kr{display:flex;gap:3px;justify-content:center}
.mmy-k{position:relative;flex:1 1 0;max-width:52px;height:48px;border-radius:9px;display:grid;place-items:center;padding-bottom:5px;font:600 19px/1 Outfit,system-ui,sans-serif;background:light-dark(rgba(255,255,255,.85),rgba(255,255,255,.13));box-shadow:inset 0 1px 0 light-dark(#fff,rgba(255,255,255,.16)),0 2px 4px -1px light-dark(rgba(50,15,65,.35),rgba(0,0,0,.6))}
.mmy-k:active{transform:translateY(1px);filter:brightness(1.12)}
.mmy-k:disabled{opacity:.42}
.mmy-k i{position:absolute;left:50%;bottom:6px;width:7px;height:7px;margin-left:-3.5px;pointer-events:none}
.mmy-k.m2{background:linear-gradient(180deg,#4fd6c5,#1fa899);color:#04302b}
.mmy-k.m2 i{border-radius:50%;background:#04302b}
.mmy-k.m1{box-shadow:inset 0 0 0 2px light-dark(#d9541e,#ff9d72)}
.mmy-k.m1 i{transform:rotate(45deg);border:1.8px solid light-dark(#d9541e,#ff9d72)}
.mmy-k.m0{background:light-dark(rgba(90,60,105,.2),rgba(0,0,0,.3));color:color-mix(in srgb,var(--ink) 52%,transparent);box-shadow:none}
.mmy-k.m0 i{height:2px;bottom:9px;width:10px;margin-left:-5px;border-radius:2px;background:currentColor}
.mmy-w{flex:1.75 1 0;max-width:86px;padding-bottom:0}
.mmy-ok{background:var(--acc);color:#fff}
.sheet .mmy-c{--cs:28px;display:inline-grid;vertical-align:middle;margin:0 5px 2px 0}
@media(prefers-reduced-motion:reduce){.mmy-new .mmy-c i,.mmy-no{animation:none}}`);
  },
  gen(d){
    const [k,first,clav]=LV[d],L=WL[k];
    let o=L[Math.random()*L.length|0];
    for(let i=0;i<40&&recent.includes(o.w);i++)o=L[Math.random()*L.length|0];
    recent.push(o.w);if(recent.length>60)recent.shift();
    return{k,w:o.w,t:o.t,first,clav,max:MAX};
  },
  init(p){const rv=p.first?[0]:[];return{st:{g:[],f:[],cur:newCur(p,rv),rev:rv}}},
  render,
  fit(S,W,H){
    const {k,max}=S.p;
    CT.cs=Math.max(28,Math.min(60,Math.floor(Math.min((W-5*(k-1))/k,(H-10-5*(max-1))/max))));
    CT.board.style.cssText=`--k:${k};--cs:${CT.cs}px`;
  },
  toolsLive:true,tools,act,explain,
  down(S,e){
    const t=CT.cellAt(e);if(!t)return;
    const i=+t.dataset.i,st=S.st;if(!st.cur[i]||st.rev.includes(i))return;
    msg=null;CT.snap();st.cur[i]='';CT.render();CT.save();
  },
  key(S,e){
    if(S.done||CT.busy||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Enter'){if(e.target&&e.target.closest&&e.target.closest('button'))return;act(S,'ok')}
    else if(e.key==='Backspace'||e.key==='Delete')act(S,'erase');
    else{const l=e.key.length===1?norm(e.key):'';if(!/^[A-Z]$/.test(l))return;act(S,'k'+l)}
    e.preventDefault();
  },
  afterUndo(S){msg=null;if(!S.hist.length&&S.st.g.length)CT.snap()},
  result(S){
    const g=S.st.g;
    if(g.length&&g[g.length-1]===S.p.w)return 'win';
    return g.length>=S.p.max?'lose':null;
  },
  winTitle:'Mot trouvé',loseTitle:'Six essais épuisés',
  endText(S){const n=S.st.g.length;return S.result==='win'?`<b>${S.p.t}</b>, en ${n} essai${n>1?'s':''}.`:''},
  loseText:S=>`Le mot était <b>${S.p.t}</b>.`
};
(window.CTQ=window.CTQ||[]).push(['motmystere',spec]);
})();
