/* Évasion : jeu d'évasion en images fixes. Ce fichier contient le moteur et le premier lieu, la maison de l'horloger (quatre à sept
   pièces selon le niveau). Les autres lieux sont dans evasion-<lieu>.js, à charger après evasion-enigmes.js (bibliothèque d'énigmes) ;
   ils s'inscrivent par ESC.add(clé, description), dont le format est décrit devant la fonction add().
   Pour la maison de l'horloger :
   S.p  : tirage de la partie (codes, ordres, mesures), différent à chaque fois ;
   S.st : ce qui est acquis : f (étapes franchies), inv (objets portés), ax (rouages posés) ;
   S.v  : ce qu'on regarde et les réglages en cours : r pièce, z gros plan, sel objet en main, msg texte, n indices lus…
   Tout le scénario est dans GOALS, dans l'ordre : chaque étape a sa pièce, sa condition, son effet et ses pistes. Le jeu et l'aide
   passent par la même fonction go() ; une étape ajoutée à la table est donc aussitôt jouable et expliquée.
   Les dessins sont dans ROOMS (pièces) et ZOOMS (gros plans), en SVG de 360 × 420. */
(()=>{
'use strict';
let CT,fx=null,pt=null,play=0,ac=null,mast=null;
const PREF='casse-tete.evasion';let pref={son:1,ls:1}; /* ls : paysage plein écran */
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
const LV={facile:0,moyen:1,difficile:2,expert:3};
/* lieux : SCN[clé] ; SC(S) est celui de la partie */
const SCN={},SC=S=>SCN[S.p.sc||'manoir']||SCN.manoir;
const GEARS=['temps','livre','feu','musique','plante','astre'];
const NAMES={cle1:'Clé de cuivre',cle2:'Clé de fer',cle3:'Clé de la serre',cle4:'Clé des combles',allum:'Allumettes',lant:'Lanterne éteinte',lampe:'Lanterne allumée',
  temps:'Rouage au sablier',livre:'Rouage au livre',feu:'Rouage à la flamme',musique:'Rouage à la note',plante:'Rouage à la feuille',astre:'Rouage à l’étoile'};
const RIDDLE={temps:'Je cours sans jambes et ne reviens jamais.',livre:'J’ai des feuilles, mais ni tronc ni racines.',feu:'Nourrissez-moi, je vis. Donnez-moi à boire, je meurs.',
  musique:'On me joue, mais nul ne me gagne.',plante:'Je bois par les pieds et je me nourris de lumière.',astre:'Présente le jour, il faut la nuit pour me voir.'};
const MARK=['lune','soleil','etoile','oeil','clef'],MARKN=['la lune','le soleil','l’étoile','l’œil','la clef'],BCOL=['#3d7cc9','#cf4636','#e0a02e','#36915c','#8f5cc0'];
const DISH=['tasses','casseroles','assiettes'];
const BELL=['#e0604c','#e8a93c','#5fb36a','#4f9bd6','#a878d8'],NOTE=[523,587,659,784,880];
const ROOM={hall:'Hall d’entrée',bib:'Bibliothèque',cui:'Cuisine',cave:'Cave',ate:'Atelier',ser:'Serre',obs:'Observatoire'};
const WHERE={hall:'dans le hall',bib:'dans la bibliothèque',cui:'dans la cuisine',cave:'à la cave',ate:'à l’atelier, au premier étage',ser:'dans la serre',obs:'à l’observatoire, sous les combles'};
const INTRO={hall:'Le hall. La grande porte n’a pas de serrure, seulement un mécanisme.',bib:'La bibliothèque sent la cire et le vieux papier.',cui:'La cuisine. Quelqu’un a laissé la bouilloire sur le feu.',
  cave:'La lanterne éclaire une chaudière éteinte et des murs humides.',ate:'L’atelier de l’horloger. Un automate vous regarde.',ser:'La serre. Au milieu, un bouton de fleur grand comme une lampe.',obs:'L’observatoire. Toute la voûte céleste au-dessus de vous.'};
const FLOORS=[['Combles',['obs']],['Premier étage',['ate']],['Rez-de-chaussée',['hall','bib','cui','ser']],['Sous-sol',['cave']]];
const HOUSE=[['hall','bib','cui','cave'],['hall','bib','cui','cave','ate'],['hall','bib','cui','cave','ate','ser'],['hall','bib','cui','cave','ate','ser','obs']];

/* ==================== tirage ==================== */
const ri=n=>Math.random()*n|0,pick=a=>a[ri(a.length)];
const hm=t=>{t=(t%720+720)%720;const h=Math.floor(t/60)||12,m=t%60;return `${h} h ${String(m).padStart(2,'0')}`};
const dur=t=>{const h=Math.floor(t/60),m=t%60;return h?`${h} heure${h>1?'s':''} et ${m} minutes`:`${m} minutes`};
function gen(d){
  const L=LV[d]===undefined?1:LV[d],mix=CT.shuffle,n=L<2?4:5;
  /* livres : bks = ordre sur l'étagère, ord = ordre où les tirer */
  const set=mix([0,1,2,3,4]).slice(0,n),bks=mix(set.slice());let ord=mix(set.slice());while(ord.every((x,i)=>x===bks[i]))ord=mix(set.slice());
  let t;do t=60+5*ri(120);while(t%60===0);
  /* cuisine : nombre de tasses, de casseroles, d'assiettes, et calcul de chaque chiffre [genre, i, j] */
  const q=[3+ri(3),2+ri(3),3+ri(4)];
  const sums=[[0,1],[1,2],[0,2]].filter(([i,j])=>q[i]+q[j]<=9),dbl=[0,1,2].filter(i=>q[i]*2<=9),i2=pick(sums),d2=pick([[0,1],[2,1],[0,2]]),df=q[d2[0]]>=q[d2[1]]?d2:[d2[1],d2[0]];
  const one=mix([0,1,2]);
  const ex=mix(L===0?one.map(i=>['=',i,i]):L===1?[['=',one[0],one[0]],['=',one[1],one[1]],['+',i2[0],i2[1]]]:L===2?[['=',one[0],one[0]],['+',i2[0],i2[1]],['-',df[0],df[1]]]:[['*',pick(dbl),0],['+',i2[0],i2[1]],['-',df[0],df[1]]]);
  /* chaudière : débits des vannes, pression à atteindre (somme d'au moins deux vannes, jamais toutes) */
  const nv=3+L,va=mix([1,2,3,4,5,6,7,8,9]).slice(0,nv),so=mix(Array.from({length:nv},(_,i)=>i)).slice(0,2+(L>1?1:0)),T=so.reduce((s,i)=>s+va[i],0);
  const seq=[];while(seq.length<3+Math.max(1,L)){const x=ri(5);if(seq.length>1&&seq[seq.length-1]===x&&seq[seq.length-2]===x)continue;seq.push(x)}
  const jug=pick(L<3?[[3,5,4],[3,7,5],[4,5,3]]:[[5,7,6],[4,9,6],[5,8,4]]);
  const ring=[1+ri(7),1+ri(7),1+ri(7)];
  return{L,bks,ord,t,adv:pick([10,15,20,25,35,40]),q,ex,va,so:so.slice().sort((a,b)=>a-b),T,seq,jug,ring,ax:mix(GEARS.slice(0,3+L))};
}
const digit=(p,[k,i,j])=>k==='='?p.q[i]:k==='+'?p.q[i]+p.q[j]:k==='*'?p.q[i]*2:p.q[i]-p.q[j];
const codeOf=p=>p.ex.map(e=>digit(p,e));
const exTxt=([k,i,j])=>k==='='?`les ${DISH[i]}`:k==='+'?`les ${DISH[i]} et les ${DISH[j]} ensemble`:k==='*'?`deux fois les ${DISH[i]}`:`les ${DISH[i]}, moins les ${DISH[j]}`;
function timeClue(p){
  if(p.L===0)return `Toutes les horloges de la maison se sont arrêtées à <b>${hm(p.t)}</b>.`;
  if(p.L===1)return `Toutes les horloges de la maison se sont arrêtées <b>${dur(720-p.t)}</b> avant minuit.`;
  if(p.L===2)return `J’ai vu la pendule s’arrêter dans le miroir de l’entrée : elle semblait y marquer <b>${hm(720-p.t)}</b>.`;
  return `J’ai vu la pendule s’arrêter dans le miroir de l’entrée : elle semblait y marquer <b>${hm(720-p.t-p.adv)}</b>. Et ce jour-là, elle avançait de <b>${p.adv} minutes</b>.`;
}
const press=S=>S.p.va.reduce((s,x,i)=>s+(S.v.va[i]?x:0),0);
/* cruches : plus court chemin jusqu'à la mesure demandée ; coups : r remplir, v vider, p verser */
function jugPath(S){
  const [A,B,T]=S.p.jug,cap=[A,B],q=[{s:S.v.jug.slice(),w:[]}],seen=new Set([S.v.jug.join()]);
  for(let k=0;k<q.length;k++){
    const {s,w}=q[k];if(s[0]===T||s[1]===T)return w;
    for(let i=0;i<2;i++)for(const a of['r','p','v']){
      const n=s.slice(),j=1-i;if(a==='r')n[i]=cap[i];else if(a==='v')n[i]=0;else{const x=Math.min(n[i],cap[j]-n[j]);n[i]-=x;n[j]+=x}
      if(!seen.has(n.join())){seen.add(n.join());q.push({s:n,w:[...w,[a,i]]})}
    }
  }
  return [];
}
const jugTxt=(p,[a,i])=>a==='r'?`remplir la ${p.jug[i]}`:a==='v'?`vider la ${p.jug[i]}`:`verser la ${p.jug[i]} dans la ${p.jug[1-i]}`;

/* ==================== scénario ==================== */
const give=(S,k)=>{S.st.inv.push(k)},lose=(S,k)=>{S.st.inv=S.st.inv.filter(x=>x!==k)};
/* k étape, r pièce, h élément à montrer, lv niveau à partir duquel elle existe, if condition, run effet, m texte, s pistes, z gros plan à garder, n son, d durée de l'animation */
const GOALS=[
  {k:'man',r:'hall',h:'manteau',run:S=>give(S,'cle1'),m:'Dans la poche du manteau : une petite clé de cuivre.',n:'prise',s:['Le propriétaire a oublié quelque chose en partant. Regardez ce qui est accroché dans le hall.','Fouillez le manteau.']},
  {k:'bib',r:'hall',h:'d-bib',if:f=>f.man,run:S=>lose(S,'cle1'),m:'La clé de cuivre tourne : la bibliothèque est ouverte.',n:'porte',s:['Vous portez une clé de cuivre. Quelle porte peut-elle ouvrir ?','Touchez la clé dans vos objets, puis la porte de gauche.']},
  {k:'livres',r:'bib',h:'biblio',if:f=>f.bib,m:S=>S.p.L?'Un déclic. La bibliothèque pivote et dévoile un vieil ascenseur !':'Un déclic. La bibliothèque pivote et dévoile une niche !',n:'porte',d:1300,
    s:S=>['Certains livres portent un symbole : il faut les tirer dans un ordre précis, affiché ailleurs dans la maison.',`Le portrait du hall porte ${S.p.ord.length} médailles, avec les mêmes symboles.${S.p.L>1?' Lisez bien l’inscription du cadre : elle dit dans quel sens regarder.':''}`,`Tirez dans l’ordre : ${S.p.ord.map(i=>MARKN[i]).join(', ')}.`]},
  {k:'t_livre',if:f=>f.livres,r:'bib'},
  {k:'t_cle2',if:f=>f.livres,r:'bib'},
  {k:'cui',r:'hall',h:'d-cui',if:f=>f.t_cle2,run:S=>lose(S,'cle2'),m:'La clé de fer ouvre la cuisine.',n:'porte',s:['La clé de fer correspond à une porte du rez-de-chaussée.','Touchez la clé de fer, puis la porte de droite du hall.']},
  {k:'tir',r:'hall',h:'tiroir',m:'Le tiroir grince et s’ouvre.',n:'bois',s:['Un meuble du hall n’a pas encore été fouillé.','Ouvrez le tiroir de la console, sous le manteau.']},
  {k:'t_allum',if:f=>f.tir,r:'hall'},
  {k:'horloge',r:'hall',h:'horloge',run:S=>{S.v.t=S.p.t},m:'Le balancier repart, et le coffre de la pendule s’ouvre.',n:'carillon',
    s:S=>['La pendule du hall attend l’heure juste. Une lettre en parle, dans la bibliothèque.',S.p.L===0?'La lettre donne l’heure exacte. Réglez les aiguilles, puis lancez le balancier.':S.p.L===1?'La lettre dit combien de temps il restait avant minuit : retirez cette durée de 12 h.':`Un miroir inverse le cadran : l’heure vraie et l’heure vue font 12 h à elles deux.${S.p.L>2?' Retirez ensuite l’avance de la pendule.':''}`,`Réglez la pendule sur <b>${hm(S.p.t)}</b> et lancez le balancier.`]},
  {k:'t_temps',if:f=>f.horloge,r:'hall'},
  {k:'placard',r:'cui',h:'placard',if:f=>f.cui,m:'Le cadenas saute. Une lanterne attend dans le placard.',n:'clef',
    s:S=>['Le cadenas demande trois chiffres. Le billet épinglé au-dessus dit où les prendre.','Le billet parle de vaisselle : comptez les tasses et les assiettes à droite, les casseroles sous la poutre.',`Il y a ${S.p.q[0]} tasses, ${S.p.q[1]} casseroles et ${S.p.q[2]} assiettes. Reste à suivre le billet, chiffre par chiffre.`,`Le code est <b>${codeOf(S.p).join(' ')}</b>.`]},
  {k:'t_lant',if:f=>f.placard,r:'cui'},
  {k:'lampe',h:'',if:f=>f.t_allum&&f.t_lant,run:S=>{lose(S,'allum');lose(S,'lant');give(S,'lampe')},m:'Une allumette craque : la lanterne éclaire.',n:'feu',s:['Deux de vos objets vont ensemble.','Touchez les allumettes, puis la lanterne.']},
  {k:'cave',r:'cui',h:'trappe',if:f=>f.lampe,run:S=>lose(S,'lampe'),m:'Vous éclairez l’échelle : la cave est accessible.',n:'bois',s:['Avec de la lumière, un passage de la cuisine devient praticable.','Touchez la lanterne allumée, puis la trappe du sol de la cuisine.']},
  {k:'chaud',r:'cave',h:'chaud',if:f=>f.cave,m:S=>S.p.L?'La chaudière gronde. Le coffre s’ouvre, et la vapeur monte vers l’ascenseur !':'La chaudière gronde, et la vapeur force la porte du coffre !',n:'vapeur',d:1300,
    s:S=>['La chaudière ne s’allume qu’à la bonne pression : l’aiguille doit toucher le trait rouge.',S.p.L>1?`Ouvrez les vannes une à une pour connaître leur débit. Il faut ${S.p.T} en tout.`:`Les débits sont gravés sur les vannes. Il faut ${S.p.T} en tout.`,`Ouvrez seulement les vannes ${S.p.so.map(i=>i+1).join(', ').replace(/, (\d+)$/,' et $1')}, puis allumez.`]},
  {k:'t_feu',if:f=>f.chaud,r:'cave'},
  {k:'auto',lv:1,r:'ate',h:'automate',if:f=>f.chaud&&f.livres,m:'L’automate salue, et le tiroir de son socle s’ouvre.',n:'carillon',
    s:S=>['L’ascenseur caché dans la bibliothèque marche maintenant à la vapeur. À l’atelier, l’automate connaît un air.','Touchez « Écouter », puis rejouez l’air sur les cloches. Le numéro de chaque cloche s’allume : le son n’est pas indispensable.',`L’air est : ${S.p.seq.map(x=>x+1).join(' ')}.`]},
  {k:'t_musique',lv:1,if:f=>f.auto,r:'ate'},
  {k:'t_cle3',lv:2,if:f=>f.auto,r:'ate'},
  {k:'ser',lv:2,r:'cui',h:'d-ser',if:f=>f.t_cle3,run:S=>lose(S,'cle3'),m:'La porte vitrée s’ouvre sur un air chaud et humide.',n:'porte',s:['La clé de la serre ouvre une porte vitrée.','Cette porte est dans la cuisine, à droite. Touchez la clé, puis la porte.']},
  {k:'plante',lv:2,r:'ser',h:'plante',if:f=>f.ser,m:'La plante boit, grandit d’un coup, et sa fleur s’ouvre !',n:'eau',d:1600,
    s:S=>{const w=jugPath(S);return[`La plante veut exactement ${S.p.jug[2]} litres, et vos deux cruches n’ont aucune graduation.`,'Versez une cruche dans l’autre : ce qui reste quand la seconde est pleine est une mesure nouvelle.',w.length?`À partir de l’eau que vous avez maintenant : ${w.map(x=>jugTxt(S.p,x)).join(' ; ')}. Puis arrosez.`:'Vous avez la bonne mesure : choisissez cette cruche et arrosez.']}},
  {k:'t_plante',lv:2,if:f=>f.plante,r:'ser'},
  {k:'t_cle4',lv:3,if:f=>f.plante,r:'ser'},
  {k:'com',lv:3,r:'bib',h:'lift',if:f=>f.t_cle4,run:S=>lose(S,'cle4'),m:'La clé tourne dans le tableau de l’ascenseur : les combles sont accessibles.',n:'clef',z:'ascenseur',s:['La dernière clé débloque un étage.','Ouvrez le tableau de l’ascenseur, touchez la clé des combles, puis le bouton « Combles ».']},
  {k:'anneaux',lv:3,r:'obs',h:'anneaux',if:f=>f.com,run:S=>{S.v.ri=[0,0,0]},m:'La constellation est complète. Le cadran se déverrouille.',n:'carillon',
    s:S=>{const w=ringMoves(S.v.ri);return['Les trois anneaux portent chacun un morceau de constellation : les traits doivent se rejoindre.','Une commande entraîne parfois deux anneaux. Commencez par l’anneau du centre, qu’une seule commande fait tourner, puis celui du milieu, puis le plus grand.',w.length?`Il reste à faire : ${w.join(' ; ')}.`:'Les anneaux sont alignés.']}},
  {k:'t_astre',lv:3,if:f=>f.anneaux,r:'obs'},
  ...GEARS.map((g,i)=>({k:'p_'+g,lv:Math.max(0,i-2),r:'hall',h:'porte',z:'porte',if:f=>f['t_'+g],run:S=>{lose(S,g);S.st.ax.push(g)},m:S=>S.st.ax.length<3+S.p.L?`Le rouage s’emboîte. Il en manque encore ${3+S.p.L-S.st.ax.length}.`:'Tous les rouages sont en place. Le levier est libéré !',n:'clef',
    s:S=>[`Le ${NAMES[g].toLowerCase()} a sa place dans la grande porte.`,S.p.L?`Chaque axe porte une devinette. Cherchez celle-ci : « ${RIDDLE[g]} »`:'Chaque axe porte un symbole : posez le rouage sur le sien.',`C’est l’axe numéro ${S.p.ax.indexOf(g)+1}. Touchez le rouage, puis l’axe.`]})),
  {k:'levier',r:'hall',h:'porte',if:(f,S)=>S.st.ax.length===3+S.p.L,m:'Les rouages tournent, les verrous glissent : la porte s’ouvre !',n:'fin',d:1500,s:['Le mécanisme est complet. Il ne manque que le geste.','Ouvrez le mécanisme de la grande porte et abaissez le levier.']},
  {k:'sortie',r:'hall',h:'go-dehors',if:f=>f.levier,m:'L’air frais du matin. Vous êtes dehors !',n:'carillon',d:1500,s:['La porte est ouverte : sortez !']}
];
/* étapes t_<objet> : prendre un objet posé dans une pièce */
const taking=(goals,names)=>{for(const q of goals)if(q.k.startsWith('t_')){const it=q.k.slice(2);Object.assign(q,{h:q.k,run:S=>give(S,it),m:`Vous prenez : ${names[it].toLowerCase()}.`,n:'prise',s:['Un objet est à portée de main.',`Prenez l’objet : ${names[it].toLowerCase()}.`]})}};
taking(GOALS,NAMES);
const GOAL=Object.fromEntries(GOALS.map(q=>[q.k,q]));
const val=(x,S)=>typeof x==='function'?x(S):x;
const ready=(q,S)=>!S.st.f[q.k]&&(q.lv||0)<=S.p.L&&(!q.if||!!q.if(S.st.f,S));
/* avancement : part des étapes franchies parmi celles que compte le lieu à ce niveau ; 100 % seulement dehors */
const pct=S=>{if(S.st.f.sortie)return 100;const l=SC(S).goals.filter(q=>(q.lv||0)<=S.p.L);return Math.min(99,Math.round(100*l.filter(q=>S.st.f[q.k]).length/l.length))};
/* étape à conseiller : d'abord l'énigme ouverte, puis la pièce où l'on se trouve */
const next=S=>{const l=SC(S).goals.filter(q=>ready(q,S));return l.find(q=>q.k===S.v.z)||l.find(q=>!q.r||q.r===S.v.r)||l[0]||null};
/* franchit une étape : seul endroit où la partie avance */
function go(k){
  const S=CT.S,q=SC(S).goal[k],n0=S.st.inv.length;if(!q||!ready(q,S))return false;
  CT.pushHist({snap:JSON.stringify({st:S.st,v:S.v})});
  S.st.f[k]=1;if(q.run)q.run(S);
  if(q.r)S.v.r=q.r;S.v.z=q.z||null;S.v.sel=null;S.v.msg=val(q.m,S);setFx(k,q.d||900);fx.g=S.st.inv.length>n0||k==='lampe';snd(q.n);return true;
}
const access=(r,S)=>SC(S).access(r,S);
const accM=(r,S)=>{const f=S.st.f;return HOUSE[S.p.L].includes(r)&&!!({hall:1,bib:f.bib,cui:f.cui,cave:f.cave,ate:f.chaud&&f.livres,ser:f.ser,obs:f.com})[r]};

/* ==================== anneaux ==================== */
/* commandes : a tourne le grand et le moyen, b le moyen et le petit, c le grand seul ; un pas = 45° */
const RING=[[1,1,0],[0,1,1],[1,0,0]],RNAME=['Grand et moyen','Moyen et petit','Grand seul'];
function ringMoves(r){
  const m=x=>((x%8)+8)%8,b=m(-r[2]),a=m(-r[1]-b),c=m(-r[0]-a),o=[];
  for(const [i,n] of[[1,b],[0,a],[2,c]])if(n)o.push(`${RNAME[i].toLowerCase()}, ${n>4?8-n:n} cran${(n>4?8-n:n)>1?'s':''} vers la ${n>4?'gauche':'droite'}`);
  return o;
}

/* ==================== sons ==================== */
function audio(){
  if(!pref.son)return;
  try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mast=ac.createGain();mast.gain.value=.5;mast.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){ac=null}
}
function tone(y,f0,f1,t,v,at=0){
  const T=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=y;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
  g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(v,T+.006);g.gain.exponentialRampToValueAtTime(.0006,T+t);o.connect(g);g.connect(mast);o.start(T);o.stop(T+t+.03);
}
let nb=null;
function hiss(f0,f1,t,v,at=0){
  const T=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();
  if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  s.buffer=nb;s.loop=true;q.type='bandpass';q.frequency.setValueAtTime(f0,T);q.frequency.exponentialRampToValueAtTime(f1,T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0006,T+t);s.connect(q);q.connect(g);g.connect(mast);s.start(T);s.stop(T+t+.03);
}
function snd(n,x){
  if(!pref.son||!ac||!n)return;
  try{switch(n){
    case 'tap':tone('triangle',420,320,.05,.12);break;
    case 'cran':tone('square',900,500,.03,.06);hiss(2400,1500,.04,.12);break;
    case 'faux':tone('sawtooth',150,95,.22,.12);tone('sawtooth',142,90,.22,.1);break;
    case 'prise':tone('triangle',620,630,.16,.16);tone('triangle',930,940,.28,.14,.08);break;
    case 'clef':hiss(3000,1800,.05,.25);tone('square',300,180,.06,.1,.07);tone('triangle',150,90,.18,.3,.14);break;
    case 'porte':hiss(3000,1800,.05,.25);tone('sawtooth',95,135,.7,.06,.12);tone('sine',90,45,.35,.35,.65);break;
    case 'bois':hiss(500,260,.25,.3);tone('sine',130,80,.16,.3,.12);break;
    case 'feu':hiss(5000,2200,.4,.25);break;
    case 'eau':hiss(700,1900,.7,.25);[0,.12,.26,.4].forEach((a,i)=>tone('sine',380+i*90,620+i*90,.12,.1,a));break;
    case 'vapeur':hiss(900,5200,1.1,.3);tone('sine',48,70,1.1,.4);break;
    case 'carillon':[523,659,784,1047].forEach((f,i)=>{tone('sine',f,f,1,.16,i*.14);tone('sine',f*2.76,f*2.76,.3,.03,i*.14)});break;
    case 'fin':for(let i=0;i<9;i++)hiss(2600,1500,.03,.2,i*.1);tone('sawtooth',70,110,1.1,.08,.2);tone('sine',80,38,.6,.5,1);break;
    case 'cloche':tone('sine',NOTE[x],NOTE[x],.9,.22);tone('sine',NOTE[x]*2.76,NOTE[x]*2.76,.25,.05);break;
  }}catch(_){}
}

/* ==================== dessin : outils ==================== */
const U=k=>`url(#esc-${k})`;
const R=(x,y,w,h,f,rx=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
const C=(x,y,r,f,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const E=(x,y,a,b,f,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const P=(d,f,o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
const W=(d,c,w,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const T=(x,y,t,z,f,o='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="middle" ${o}>${t}</text>`;
const at=(x,y,c,s=1)=>`<g transform="translate(${x} ${y})${s!==1?` scale(${s})`:''}">${c}</g>`;
/* élément qui se touche : dessin, puis zone sensible, cerclée par l'aide */
const H=(id,x,y,w,h,c='',rx=8)=>`<g data-h="${id}">${c}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></g>`;
const hash=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
/* animation d'une action : k son nom, d sa durée, from l'état d'avant. A() donne la classe à l'élément concerné tant qu'elle dure */
function setFx(k,d=600,from=0){fx={S:CT.S,k,t:Date.now(),d,from}}
const on=k=>!!fx&&fx.S===CT.S&&fx.k===k&&Date.now()-fx.t<fx.d;
const A=(k,c,s='')=>{const o=on(k);return (o?`class="${c}" `:'')+(s||o?`style="${s}${o?`;animation-delay:${Math.min(0,fx.t-Date.now())}ms`:''}"`:'')};

const star=(r,n=5,q=.45)=>{let d='';for(let i=0;i<2*n;i++){const a=-Math.PI/2+i*Math.PI/n,k=i&1?r*q:r;d+=(i?'L':'M')+(k*Math.cos(a)).toFixed(1)+' '+(k*Math.sin(a)).toFixed(1)}return d+'Z'};
/* symboles, centrés sur 0, rayon 8 environ */
const SY={
  temps:f=>P('M-6 -8H6L1.2 0L6 8H-6L-1.2 0Z',f),
  livre:f=>P('M-9 -6Q-4.500 -8 0 -5Q4.500 -8 9 -6V5.500Q4.500 3.500 0 6.500Q-4.500 3.500 -9 5.500Z',f)+W('M0 -4V5','#0006',1.2),
  feu:f=>P('M1 -9Q7 -2 5.500 3.500A5.700 5.700 0 0 1 -5.500 3.500Q-6 0 -3 -3Q-2.500 -.5 -1 -.5Q2 -4 1 -9Z',f),
  musique:f=>E(-4,5,3.2,2.5,f)+E(5,3.5,3.2,2.5,f)+P('M-2.300 5V-6.500L8.200 -8V3.500H6.700V-4L-.8 -2.900V5Z',f),
  plante:f=>P('M-1 8V2Q-8 2 -8 -6Q-1 -6 0 -1Q1 -7 8 -8Q8 0 1 1.500V8Z',f),
  astre:f=>P(star(9),f),
  lune:f=>P('M3 -8A8 8 0 0 0 3 8A9.500 9.500 0 0 1 3 -8Z',f),
  soleil:f=>C(0,0,4,f)+W('M0 -8.500V-6.500M0 8.500V6.500M-8.500 0H-6.500M8.500 0H6.500M-6 -6L-4.600 -4.600M6 6L4.600 4.600M-6 6L-4.600 4.600M6 -6L4.600 -4.600',f,1.8),
  etoile:f=>P(star(8.5),f),
  oeil:f=>P('M-9 0Q0 -8.500 9 0Q0 8.500 -9 0Z',f)+C(0,0,3,'#0009'),
  clef:f=>C(0,-4.5,3,'none',`stroke="${f}" stroke-width="2.200"`)+W('M0 -1V8M0 7.500H3.500M0 4H3',f,2.2)
};
const gearD=(r,n)=>{let d='';const w=Math.PI/n;for(let i=0;i<n;i++)for(const [o,k] of[[-.6,.82],[-.36,1],[.36,1],[.6,.82]]){const a=(i*2+o)*w;d+=(d?'L':'M')+(r*k*Math.cos(a)).toFixed(1)+' '+(r*k*Math.sin(a)).toFixed(1)}return d+'Z'};
const gear=(r,k,f=U('laiton'),n=12)=>P(gearD(r,n),f,'stroke="#5a3508" stroke-width="1"')+C(0,0,(r*.6).toFixed(1),'#4a2c08','opacity=".35"')+(k?`<g transform="scale(${(r/21).toFixed(2)})">${SY[k]('#fff3d0')}</g>`:C(0,0,(r*.2).toFixed(1),'#2a1804'));
const key=f=>C(-9,0,6.5,'none',`stroke="${f}" stroke-width="4"`)+W('M-3 0H15M9 0V6M14 0V7',f,3.6);
const lantern=lit=>(lit?C(0,2,19,U('glow')):'')+W('M-6 -11Q0 -20 6 -11','#c9ced3',2)+R(-7,-12,14,4,U('steel'),1.5)+R(-8,-8,16,18,lit?'#ffd36b':'#3a4650',2,'stroke="#c9ced3" stroke-width="1.500"')+(lit?P('M0 -5Q5 1 3 5A3.300 3.300 0 0 1 -3 5Q-4 1 0 -5Z','#fff6d8'):'')+R(-9,10,18,5,U('steel'),1.5);
/* objet, centré sur 0, rayon 17 environ */
const item=k=>k==='cle1'?key('#e0854a'):k==='cle2'?key('#aeb9c2'):k==='cle3'?key('#6fc08a'):k==='cle4'?key('#f0c550')
  :k==='allum'?R(-13,-6,26,15,'#c8452f',2)+R(-13,-6,26,5,'#f3e3bd',1)+W('M-8 -8L6 -15','#e8cf98',2.4)+C(7,-15.5,2.4,'#7a2416')
  :k==='lant'?lantern(0):k==='lampe'?lantern(1):gear(17,k);
/* objet posé dans une pièce, à prendre */
const loot=(S,k,x,y,s=1)=>{const q=SC(S).goal['t_'+k];return ready(q,S)?H('t_'+k,x-21,y-21,42,42,at(x,y,`<g class="esc-bob">${C(0,0,24,U('glow'))}${SC(S).item(k)}</g>`,s),21):''};
const floor=k=>R(0,318,360,102,U(k))+[-160,-60,30,110,180,250,330,420,520].map(x=>W(`M${(180+(x-180)*.55).toFixed(0)} 318L${x} 420`,'#000',1.2,'opacity=".25"')).join('')+R(0,318,360,9,'#000',0,'opacity=".28"');
const dado=(y=238)=>R(0,y,360,320-y,U('woodD'))+[0,1,2,3,4,5,6,7].map(i=>R(4+i*45,y+10,37,302-y,'none',3,'stroke="#a06a3c" stroke-opacity=".4" stroke-width="1.500"')).join('')+R(0,y-4,360,6,U('wood'));
const stripes=(c,o)=>[0,1,2,3,4,5,6,7,8].map(i=>R(6+i*41,0,18,320,c,0,`opacity="${o}"`)).join('');
const bricks=(c,o)=>{let d='';for(let r=0;r<13;r++){d+=`M0 ${r*25}H360`;for(let k=0;k<7;k++)d+=`M${k*56+(r&1?28:0)} ${r*25}v25`}return W(d,c,1.4,`opacity="${o}"`)};
/* porte entre deux pièces : fermée (d-…) ou ouverte (go-…) ; name : plaque ; out : ce qu'on voit derrière ;
   glass : true pour une porte vitrée, ou {leaf(y,w,h) dessin du battant, f couleur du cadre} */
function door(S,id,x,y,w,h,open,name,out,glass){
  const leaf=glass&&glass.leaf?glass.leaf(y,w,h):R(0,y,w,h,glass?'#2f5a4a':U('wood'),2)+(glass?[0,1,2].map(i=>R(6,y+8+i*52,w-12,46,'#a9e3d6',2,'opacity=".45"')).join('')+W(`M10 ${y+46}L${w-12} ${y+14}`,'#fff',2,'opacity=".5"'):R(7,y+10,w-14,h*.36,'none',2,'stroke="#3c200c" stroke-width="2"')+R(7,y+h*.55,w-14,h*.38,'none',2,'stroke="#3c200c" stroke-width="2"'))+C(w-8,y+h*.5,3.4,U('laiton'));
  return H((open?'go-':'d-')+id,x-6,y-6,w+12,h+6,R(x-7,y-7,w+14,h+8,glass&&glass.f||U('woodD'),4)+R(x,y,w,h,open?out||'#ffdf9c':'#0a0608')+(open?R(x,y,w,h,U('glowV')):'')
    +at(x,0,`<g ${A(id,'esc-leaf',`transform:scaleX(${open?.26:1})`)}>${leaf}</g>`)+(name?R(x+w/2-30,y-24,60,13,U('laiton'),3)+T(x+w/2,y-14.5,name,8.6,'#3a2208','font-weight="600"'):''));
}
const flame=(x,y,s=1)=>at(x,y,`<g class="esc-flick">${C(0,-6,16,U('glow'))}${P('M0 -14Q6 -5 4 0A4.500 4.500 0 0 1 -4 0Q-6 -5 0 -14Z','#ffb347')}${P('M0 -8Q3 -3 2 0A2.200 2.200 0 0 1 -2 0Q-3 -3 0 -8Z','#fff3c8')}</g>`,s);
const win=(x,y,w,h)=>R(x-5,y-5,w+10,h+10,U('wood'),3)+R(x,y,w,h,U('nuit'))+C(x+w*.68,y+h*.27,w*.13,'#f6f0d6')+[0,1,2,3,4,5].map(i=>C((x+hash(i+x)*w).toFixed(1),(y+hash(i*3+y)*h*.7).toFixed(1),.9,'#fff')).join('')+P(`M${x} ${y+h}V${y+h*.8}Q${x+w*.3} ${y+h*.66} ${x+w*.55} ${y+h*.8}T${x+w} ${y+h*.76}V${y+h}Z`,'#0c1730')+W(`M${x+w/2} ${y}V${y+h}M${x} ${y+h/2}H${x+w}`,'#7a4a28',3.4);
const hands=(t,r,c,w,anim)=>{const g=(k,l,q)=>`<g ${anim?A('aig','esc-turn',`transform:rotate(${t*k}deg);--f:${fx?fx.from*k:0}deg`):`transform="rotate(${t*k%360})"`}>${W(`M0 ${(r*.12).toFixed(1)}V${(-r*l).toFixed(1)}`,c,q)}</g>`;return g(.5,.5,w*1.5)+g(6,.8,w)+C(0,0,w*1.3,c)};
/* ascenseur vu de face */
const lift=(S,x,y,w,h,live)=>H('lift',x-4,y,w+8,h,R(x-5,y-5,w+10,h+5,U('laiton'),4)+R(x,y,w,h,U('cab'))+(live?R(x,y,w,h,U('glowV')):'')+W([1,2,3,4].map(i=>`M${x+w*i/5} ${y}V${y+h}`).join('')+[1,2,3].map(i=>`M${x} ${y+h*i/4}H${x+w}`).join(''),'#d9a441',1.6,'opacity=".55"')+C(x+w/2,y-14,5,live?'#7dff9a':'#7a2a20'));
const rings=(r,k,S)=>{
  const q=a=>a*Math.PI/180,pp=(d,a)=>`${(d*Math.cos(q(a))).toFixed(1)} ${(d*Math.sin(q(a))).toFixed(1)}`;
  const ARM=[[20,42,50,34],[140,150,172,192],[250,232,262,284]],dot=(d,a,z)=>`<g transform="translate(${pp(d,a)})">${P(star(z,4,.38),'#fff6d0')}</g>`;
  const part=[
    ARM.map(a=>W(`M${pp(67,a[2])}L${pp(85,a[3])}`,'#ffe9a8',2)+dot(85,a[3],7)).join(''),
    ARM.map(a=>W(`M${pp(35,a[0])}L${pp(51,a[1])}L${pp(66,a[2])}`,'#ffe9a8',2)+dot(51,a[1],6)).join(''),
    ARM.map(a=>W(`M0 0L${pp(34,a[0])}`,'#ffe9a8',2)).join('')+dot(0,0,9)];
  return `<g transform="scale(${k})">${C(0,0,106,U('laiton'))}${[[100,'#141a44'],[67,'#1d2558'],[34.500,'#283070']].map(([d,c],i)=>`<g ${S?A('ring','esc-turn',`transform:rotate(${r[i]*45}deg);--f:${(r[i]-(fx&&fx.from?fx.from[i]:0))*45}deg`):`transform="rotate(${r[i]*45})"`}>${C(0,0,d,c,'stroke="#d9a441" stroke-width="1.600"')}${part[i]}</g>`).join('')}</g>`;
};
const jugs=(S,big)=>{
  const {p,v}=S,u=big?15:5;
  return [0,1].map(i=>{const h=p.jug[i]*u,w=big?58:20,x=big?(i?212:112):(i?292:262),y=big?292:246,l=v.jug[i]/p.jug[i],old=fx&&fx.S===S&&fx.k==='eau'?fx.from[i]/p.jug[i]:l,sel=big&&v.js===i;
    const g=at(x,y,R(-w/2,-h,w,h,'#cfeaf2',big?8:3,'opacity=".22"')+`<g ${A('eau','esc-fill',`transform:scaleY(${l.toFixed(3)});--f:${old.toFixed(3)}`)}>${R(-w/2+2,-h+2,w-4,h-3,U('eau'),big?6:2)}</g>`+R(-w/2,-h,w,h,'none',big?8:3,`stroke="${sel?'#ffd36b':'#e6f6fb'}" stroke-width="${sel?4:big?2.5:1.4}"`)+W(big?`M${w/2} ${-h+12}q18 4 14 20q-3 12 -14 13`:`M${w/2} ${-h+4}q7 2 0 9`,sel?'#ffd36b':'#e6f6fb',big?3:1.4)+(big?T(0,18,`${p.jug[i]} litres`,13,'#f3dfb4'):''));
    return big?H('j'+i,x-36,y-Math.max(h,90)-6,82,Math.max(h,90)+30,g):g;
  }).join('');
};

/* ==================== pièces ==================== */
const ROOMS={
  hall(S){
    const {st,v,p}=S,f=st.f;let s=R(0,0,360,320,U('wH'))+stripes('#bfe6da',.05)+R(0,0,360,11,U('wood'))+dado()+floor('fW');
    s+=P('M118 336H242L290 410H70Z','#7c2434')+W('M126 343H234L272 403H88Z','#e0b25a',2,'opacity=".7"');
    s+=W('M180 0V22M150 30Q180 14 210 30','#d9a441',2.5)+[150,180,210].map(x=>flame(x,28,.55)).join('')+C(180,40,150,U('glow'),'opacity=".55"');
    /* grande porte */
    const leaf=(c='')=>P('M0 318V130Q0 76 48 76V318Z',U('wood'))+W('M8 306V232H40V306ZM8 218V134Q8 92 40 88V218Z','#3c200c',2)+[104,164,224,284].map(y=>C(4.500,y+20,2.2,U('laiton'))).join('')+c,o=f.levier?.2:1;
    s+=H(f.levier?'go-dehors':'porte',122,64,116,256,P('M122 318V128Q122 64 180 64T238 128V318Z',U('woodD'))
      +P('M132 318V130Q132 76 180 76T228 130V318Z',f.levier?U('aube'):'#0a0608')+(f.levier?C(180,190,20,'#fff6d8')+P('M132 318V262Q156 246 180 260T228 254V318Z','#5f8f4e')+P('M166 318Q178 280 176 262L184 262Q188 288 200 318Z','#e9cf9a'):'')
      +at(132,0,`<g ${A('levier','esc-leaf2',`transform:scaleX(${o})`)}>${leaf()}</g>`)+`<g transform="translate(228 0) scale(-1 1)"><g ${A('levier','esc-leaf2',`transform:scaleX(${o})`)}>${leaf()}</g></g>`
      +(f.levier?'':at(180,196,C(0,0,31,U('steel'),'stroke="#2c363e" stroke-width="2"')+C(0,0,26,'#28323a')+p.ax.map((g,i)=>{const a=i*2*Math.PI/p.ax.length-Math.PI/2,x=(16*Math.cos(a)).toFixed(1),y=(16*Math.sin(a)).toFixed(1);return at(x,y,st.ax.includes(g)?gear(8.500,null,U('laiton'),9):C(0,0,2.6,'#8fa0ad'))}).join(''))));
    s+=door(S,'bib',14,146,50,172,f.bib,'Bibliothèque','#7a3040')+door(S,'cui',296,146,50,172,f.cui,'Cuisine','#c98a52');
    /* portrait */
    s+=H('portrait',76,38,46,62,R(76,38,46,62,U('laiton'),3)+R(81,43,36,52,'#3a2a22')+C(99,62,8.500,'#e2b48c')+P('M84 95Q84 74 99 74T114 95Z','#22303f')+P('M90 59Q99 46 108 59Q104 55 99 55T90 59Z','#d8d8d4')+[0,1,2,3].map(i=>C(90+i*6,86,2,BCOL[i])).join(''));
    /* pendule */
    s+=H('horloge',80,108,42,212,P('M82 122Q101 100 120 122V126H82Z',U('wood'))+R(84,124,34,196,U('wood'),2)+C(101,142,14,'#f6ecd2','stroke="#d9a441" stroke-width="2"')+at(101,142,hands(v.t,13,'#2a1a10',1.3))
      +R(90,164,22,58,'#120a06',2)+at(101,164,`<g ${f.horloge?'class="esc-pend"':''}>${W('M0 0V40','#d9a441',1.6)}${C(0,43,6,U('laiton'))}</g>`)+R(88,234,26,74,f.horloge?'#120a06':'#4a2a14',2,'stroke="#2a1508" stroke-width="1.500"')+(f.horloge?at(88,0,`<g ${A('horloge','esc-leaf',"transform:scaleX(.26)")}>${R(0,234,26,74,U('wood'),2)}</g>`):''))+loot(S,'temps',103,272,.8);
    /* manteau et console */
    s+=H('manteau',242,124,44,104,W('M250 124H278','#d9a441',3)+W('M264 124V132','#d9a441',3)+`<g ${A('man','esc-shake')}>`+P('M264 130Q276 132 280 146L286 214Q275 222 264 220Q253 222 242 214L248 146Q252 132 264 130Z','#3b4a63')+W('M264 134V218M252 184H259M269 184H276','#1f2a3b',2)+P('M257 131L264 146L271 131L276 136L264 156L252 136Z','#2a3649')+'</g>');
    s+=R(240,252,48,6,U('wood'),2)+R(243,258,42,20,U('wood'),1)+R(245,278,5,40,'#4a2a14')+R(278,278,5,40,'#4a2a14');
    s+=H('tiroir',238,250,52,40,f.tir?R(246,261,36,14,'#120a06',1)+at(264,0,`<g ${A('tir','esc-tir')}>${P('M-20 268H20L23 282H-23Z','#2a1508')}${R(-23,282,46,13,U('wood'),2)}${C(0,288,2.4,U('laiton'))}</g>`):R(246,261,36,14,'#6d4021',1.5,'stroke="#3c200c" stroke-width="1.200"')+C(264,268,2.4,U('laiton')))+loot(S,'allum',264,270,.72);
    return s;
  },
  bib(S){
    const {st,p}=S,f=st.f;let s=R(0,0,360,320,U('wB'))+stripes('#ffd0c0',.045)+R(0,0,360,11,U('wood'))+dado()+floor('fW')+E(180,372,150,30,'#23425a','opacity=".8"')+E(180,372,136,25,'none','stroke="#e0b25a" stroke-width="1.600" opacity=".6"');
    s+=H('fenetre',10,66,74,122,win(15,70,64,112)+P('M6 58H88V66H6Z',U('laiton'))+P('M8 64Q26 120 10 188H4V64ZM86 64Q70 120 84 188H92V64Z','#8c2b34'));
    /* passage caché derrière la bibliothèque */
    s+=R(100,40,160,280,U('woodD'),4)+R(108,50,144,270,'#0e0a12');
    if(f.livres){
      s+=p.L?lift(S,124,72,112,248,f.chaud):R(118,70,124,250,U('cab'))+P('M118 110Q180 40 242 110V70H118Z','#0e0a12')+C(180,170,90,U('glow'));
      s+=R(138,226,84,6,U('laiton'),2)+loot(S,'livre',160,204)+loot(S,'cle2',204,206);
    }
    let bk=R(0,50,144,270,U('wood'),2);
    for(let r=0;r<5;r++){
      const y=58+r*52;bk+=R(6,y,132,46,'#1c0f08',1);let x=8,i=0;
      if(r===2){const n=p.bks.length,w=15;bk+=p.bks.map((b,j)=>{const X=20+j*(104-w)/(n-1);return R(X.toFixed(0),y+4,w,42,BCOL[b],1.5)+at((X+w/2).toFixed(0),y+25,SY[MARK[b]]('#fff3d0'),.7)}).join('');continue}
      while(x<130){const w=5+hash(r*40+i)*7,h=27+hash(r*61+i*3)*15;bk+=R(x.toFixed(1),(y+46-h).toFixed(1),w.toFixed(1),h.toFixed(1),['#7a3b2a','#3d5a6b','#6b6a34','#4b3a6a','#8a6a3a','#2f5a48'][hash(r*17+i*7)*6|0],1);x+=w+.8;i++}
    }
    const sheet=at(108,0,`<g ${A('livres','esc-leaf2',`transform:scaleX(${f.livres?.12:1})`)}>${bk}</g>`);
    s+=f.livres?`<g pointer-events="none">${sheet}</g>`:H('biblio',104,46,152,274,sheet);
    /* bureau */
    s+=R(4,244,92,8,U('wood'),2)+R(8,252,84,14,'#6d4021')+R(10,266,8,54,'#4a2a14')+R(80,266,8,54,'#4a2a14')+R(22,226,5,18,'#f3ead2',1)+flame(24.500,226,.7);
    s+=H('lettre',34,216,56,36,P('M42 232L82 228L88 244L40 246Z',U('pap'))+W('M50 235L78 232M50 239L80 236','#7a6a4a',1.2)+W('M84 226L92 212','#e8e0d0',2.4));
    s+=H('globe',262,238,32,82,W('M278 280V312M266 316H290','#d9a441',3)+C(278,264,14,'#3f7f9a')+P('M270 256Q276 250 282 256T288 266Q280 270 276 264T270 256Z','#7fae5a')+W('M266 252A17 17 0 0 0 290 276','#d9a441',2));
    return s+door(S,'hall',300,146,48,172,1,'Hall','#2f6d68');
  },
  cui(S){
    const {st,p}=S,f=st.f;let s=R(0,0,360,320,U('wK'));
    for(let r=0;r<5;r++)for(let k=0;k<12;k++)s+=R(k*30+1,170+r*30,28,28,(r+k)&1?'#e8dcc2':'#cfe0dc',2,'opacity=".32"');
    s+=R(0,16,360,12,U('wood'))+floor('fT')+C(90,210,130,U('glow'),'opacity=".5"');
    let g='';for(let i=0;i<p.q[1];i++)g+=at(82+i*34,28,W('M0 0V13','#2a1a10',2.4)+C(0,25,13,U('cuivre'))+C(0,25,8.500,'#7a3d18'));
    s+=H('poeles',64,28,140,46,g);
    g=R(218,92,136,6,U('wood'),1.5);for(let i=0;i<p.q[2];i++)g+=at(230+i*21,81,C(0,0,10.500,'#f1f5f6','stroke="#5c7f96" stroke-width="1.400"')+C(0,0,6,'none','stroke="#5c7f96" stroke-width="1"'));
    for(let i=0;i<p.q[0];i++)g+=at(234+i*25,98,W('M0 0V5','#2a1a10',1.6)+P('M-7 6H7V13Q7 19 0 19T-7 13Z','#e9c9a4')+W('M7 8Q13 10 7 15','#e9c9a4',2.2));
    s+=H('vaisselle',218,66,136,54,g);
    s+=door(S,'hall',10,146,44,172,1,'Hall','#2f6d68');
    /* fourneau */
    s+=H('fourneau',64,184,66,136,R(64,214,66,106,'#262c33',5)+R(60,210,74,7,'#3b444d',2)+R(72,236,50,38,'#120a06',4)+at(97,272,`<g class="esc-flick">${P('M-16 0Q-12 -16 -6 -6Q0 -26 6 -6Q12 -16 16 0Z','#ff9a3c')}${P('M-8 0Q-4 -10 0 -4Q4 -12 8 0Z','#ffe08a')}</g>`)+[78,97,116].map(x=>C(x,226,3,U('laiton'))).join('')
      +P('M82 210Q80 190 97 190T112 210Z',U('steel'))+W('M112 202L122 194M88 190Q97 178 106 190','#8fa0ad',3)+`<g class="esc-steam">${W('M124 190q5 -6 0 -12t2 -12','#fff',3,'opacity=".6"')}</g>`);
    /* placard, cadenas, billet */
    s+=H('billet',146,118,42,54,`<g transform="rotate(-4 167 144)">${R(148,120,38,50,U('pap'),1.5)}${W('M154 134H180M154 142H180M154 150H174M154 158H178','#7a6a4a',1.4)}${C(167,122,2.8,'#cf4636')}</g>`);
    const pd=R(0,196,37,116,'#8a5a34',2)+R(5,204,27,46,'none',1.5,'stroke="#3c200c" stroke-width="1.600"')+R(5,258,27,46,'none',1.5,'stroke="#3c200c" stroke-width="1.600"');
    s+=H('placard',138,186,84,134,R(138,188,84,132,U('wood'),3)+R(142,194,76,120,'#120a06')+at(143,0,`<g ${A('placard','esc-leaf',`transform:scaleX(${f.placard?.2:1})`)}>${pd}</g>`)+`<g transform="translate(217 0) scale(-1 1)"><g ${A('placard','esc-leaf',`transform:scaleX(${f.placard?.2:1})`)}>${pd}</g></g>`
      +(f.placard?R(148,284,64,4,'#6d4021'):at(180,254,W('M-6 -4V-10A6 6 0 0 1 6 -10V-4','#c9ced3',3)+R(-10,-5,20,17,U('laiton'),3)+C(0,2,2.4,'#3a2208'))))+loot(S,'lant',180,264);
    /* trappe */
    s+=H(f.cave?'go-cave':'trappe',134,340,122,62,f.cave?P('M150 346H242L254 396H138Z','#050608')+W('M172 350L166 396M212 350L218 396M170 362H214M169 376H216M167 390H218','#a87a48',3)+P('M150 346H242L254 396H138Z',U('glowV'))+`<g ${A('cave','esc-in')}>${P('M146 344H246V336H146Z',U('wood'))}</g>`:P('M150 346H242L254 396H138Z','#6d4021','stroke="#2a1508" stroke-width="2.500"')+W('M173 346L167 396M196 346V396M219 346L225 396','#2a1508',1.6)+C(196,384,6,'none','stroke="#c9ced3" stroke-width="3"'));
    s+=p.L>1?door(S,'ser',300,152,48,166,f.ser,'Serre','#4fa08a',true):H('evier',286,150,68,170,win(294,156,52,74)+R(286,250,68,70,U('wood'),3)+R(284,244,72,9,U('steel'),2)+W('M320 244V232Q320 226 328 226','#c9ced3',3.500));
    return s;
  },
  cave(S){
    const {st}=S,f=st.f;let s=R(0,0,360,320,U('wC'))+bricks('#000',.3)+floor('fS');
    s+=W('M0 60H120V110M360 84H240V120M300 84V40H360M60 60V20','#7a5a44',11)+W('M0 57H120M360 81H240','#c99a78',2.5,'opacity=".5"');
    s+=H('go-cui',10,30,52,290,W('M22 28V320M52 28V320','#8a5a34',6)+W([60,95,130,165,200,235,270,300].map(y=>`M22 ${y}H52`).join(''),'#a87a48',5));
    s+=at(92,96,`<g class="esc-flick">${C(0,10,95,U('glow'))}</g>`+W('M0 -36V-14','#2a1a10',2.5)+lantern(1),1.15);
    s+=H('tonneaux',66,246,56,74,[[84,296,24],[108,300,18],[92,262,17]].map(([x,y,r])=>C(x,y,r,U('wood'),'stroke="#2a1508" stroke-width="2"')+C(x,y,r*.7,'none','stroke="#8f9aa3" stroke-width="2.400"')+C(x,y,2.4,'#2a1508')).join(''));
    /* chaudière */
    s+=H('chaud',126,92,122,228,R(150,60,22,50,'#5a3a2c')+P('M130 140Q130 98 188 98T246 140V318H130Z',U('cuivre'),'stroke="#4a2210" stroke-width="3"')+W('M131 176H245M131 246H245','#4a2210',5)+[144,166,188,210,232].map(x=>C(x,176,2.4,'#f7cfa0')+C(x,246,2.4,'#f7cfa0')).join('')
      +C(188,138,22,'#f4ead0','stroke="#4a2210" stroke-width="4"')+at(188,138,W('M-11 9A14 14 0 1 1 11 9','#2a1a10',1.6)+`<g ${A('chaud','esc-turn',`transform:rotate(${f.chaud?40:-120}deg);--f:-120deg`)}>${W('M0 3V-13','#c22',2.4)}</g>`+C(0,0,2.4,'#2a1a10'))
      +[158,188,218].map(x=>at(x,211,C(0,0,11,'none','stroke="#c22c22" stroke-width="4"')+W('M-9 0H9M0 -9V9','#c22c22',3))).join('')+R(160,262,56,42,'#120a06',6,'stroke="#4a2210" stroke-width="3"')
      +(f.chaud?at(188,302,`<g class="esc-flick">${C(0,-14,60,U('glow'))}${P('M-20 0Q-16 -20 -8 -8Q0 -34 8 -8Q16 -20 20 0Z','#ff8a3c')}${P('M-10 0Q-4 -14 0 -6Q4 -16 10 0Z','#ffe08a')}</g>`)+`<g class="esc-steam">${W('M160 60q8 -10 0 -20t4 -22','#fff',6,'opacity=".45"')}</g>`:W('M168 298H208M170 292H206','#4a3a30',3)));
    /* coffre de fer */
    s+=H('coffre',268,206,82,114,R(270,208,78,112,'#4a5763',4,'stroke="#1d252c" stroke-width="3"')+R(277,215,64,98,'#0b0f13',2)+at(277,0,`<g ${A('chaud','esc-leaf',`transform:scaleX(${f.chaud?.2:1})`)}>${R(0,215,64,98,U('steel'),2)}${W('M8 224H56V304H8Z','#4a5763',2.4)}${C(32,264,9,'#4a5763')}${W('M32 257V271M25 264H39','#dfe8ee',2.6)}</g>`));
    return s+loot(S,'feu',312,268);
  },
  ate(S){
    const {st}=S,f=st.f;let s=R(0,0,360,320,U('wA'));
    s+=P('M0 0H360V40L250 0H110L0 40Z',U('woodD'))+W('M0 44L112 0M360 44L248 0','#2a170c',9)+dado(258)+floor('fW');
    s+=H('fenetre',122,24,116,82,C(180,64,42,U('wood'))+`<g clip-path="${U('hublot')}">${R(140,26,80,80,U('nuit'))}${C(196,50,8,'#f6f0d6')}${P('M140 106V84L152 74L162 84V78L176 78V90L190 80L204 90V84H222V106Z','#0c1730')}</g>`+W('M180 29V99M145 64H215','#7a4a28',3.500));
    const sp=f.auto?' class="esc-spin"':'',sr=f.auto?' class="esc-spin esc-rev"':'';
    s+=H('rouages',14,60,88,96,at(48,104,`<g${sp}>${gear(33,null,U('cuivre'),16)}</g>`)+at(86,76,`<g${sr}>${gear(18,null,U('steel'),9)}</g>`)+at(82,136,`<g${sr}>${gear(14,null,U('laiton'),8)}</g>`));
    /* établi */
    s+=H('etabli',6,196,104,124,R(6,226,104,9,U('wood'),2)+R(12,235,9,85,'#4a2a14')+R(94,235,9,85,'#4a2a14')+R(18,204,28,22,U('steel'),2)+R(24,196,16,8,'#4a5763')+P('M56 226L62 206H72L78 226Z','#8fd0c4','opacity=".8"')+W('M86 224L100 206','#d9a441',4)+R(20,262,72,5,'#6d4021')+[30,48,66,82].map((x,i)=>R(x-6,244,12,18,BCOL[i],2)).join(''));
    /* automate */
    s+=H('automate',124,116,118,204,R(136,272,94,48,U('wood'),4)+R(130,264,106,10,U('laiton'),3)
      +`<g ${A('auto','esc-salut')}>${P('M152 264Q150 206 183 206T214 264Z','#8c2b34')}${W('M183 212V262','#5a1820',2)}${[222,236,250].map(y=>C(183,y,2.8,U('laiton'))).join('')}${W('M158 222Q140 236 146 252M208 222Q226 236 220 252','#a63a44',10)}${C(146,253,6,'#f0dcc0')}${C(220,253,6,'#f0dcc0')}${R(176,196,14,14,U('laiton'))}${E(183,174,24,27,'#f3e2c8','stroke="#a07a50" stroke-width="1.500"')}${C(174,172,4,f.auto?'#ffd36b':'#22303f')}${C(192,172,4,f.auto?'#ffd36b':'#22303f')}${W('M175 187Q183 192 191 187M183 176V181','#a0563a',2)}${C(168,182,4,'#e79a86','opacity=".6"')}${C(198,182,4,'#e79a86','opacity=".6"')}${P('M160 154H206L200 122H166Z','#22303f')}${R(154,150,58,7,'#22303f',3)}${R(165,142,36,5,U('laiton'))}</g>`
      +BELL.map((c,i)=>P(`M${143+i*19} 264Q${144+i*19} 250 ${150+i*19} 250T${157+i*19} 264Z`,c)).join('')+(f.auto?R(146,282,74,30,'#120a06',2):R(146,282,74,30,'#6d4021',2,'stroke="#3c200c" stroke-width="1.500"')+C(183,297,3,U('laiton'))));
    s+=loot(S,'musique',166,298,.85)+loot(S,'cle3',206,298,.8);
    return s+lift(S,276,150,72,168,true)+T(312,132,'Ascenseur',9.500,'#f3dfb4');
  },
  ser(S){
    const {st}=S,f=st.f;let s=R(0,0,360,320,U('wS'))+C(270,46,18,'#f6f0d6')+C(270,46,60,U('glow'),'opacity=".5"');
    s+=P('M0 0H360V70L180 6L0 70Z','#0d2b2a','opacity=".5"')+W('M0 70L180 6L360 70M60 48V318M120 28V318M180 6V318M240 28V318M300 48V318M0 140H360M0 220H360','#dff5ec',3,'opacity=".5"')+R(0,286,360,34,'#5a6b52')+floor('fT');
    const palm=(x,y,k,n)=>at(x,y,Array.from({length:n},(_,i)=>`<g transform="rotate(${-70+i*140/(n-1)})">${P('M0 0Q-9 -34 0 -72Q9 -34 0 0Z',U('feuille'),'stroke="#1d5228" stroke-width="1"')}</g>`).join(''),k);
    s+=`<g class="esc-sway">${palm(84,300,1.1,6)}</g>`+R(66,296,36,26,U('cuivre'),4);
    s+=door(S,'cui',10,150,44,168,1,'Cuisine','#c98a52');
    /* la grande plante */
    const big=f.plante;
    s+=H('plante',122,96,116,224,at(180,286,`<g ${A('plante','esc-grow')}>${W(big?'M0 0Q-14 -60 0 -118':'M0 0Q-6 -28 0 -56','#4f9a4a',big?10:7)}${(big?[[-20,-36,-60,1],[14,-52,58,1],[-12,-84,-48,.8]]:[[-6,-20,-62,.6],[4,-26,62,.6]]).map(([x,y,a,k])=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${P('M0 0Q-14 -24 0 -56Q14 -24 0 0Z',U('feuille'),'stroke="#1d5228" stroke-width="1.200"')}</g>`).join('')}
      ${big?at(0,-136,C(0,0,58,U('glow'))+[0,1,2,3,4,5,6,7].map(i=>`<g transform="rotate(${i*45})">${P('M0 0Q-16 -26 0 -48Q16 -26 0 0Z',i&1?'#ff9ac0':'#f0628f','stroke="#a02c58" stroke-width="1.200"')}</g>`).join('')+C(0,0,17,'#ffd36b')):at(0,-70,P('M0 -34Q22 -10 12 14Q0 24 -12 14Q-22 -10 0 -34Z','#c2447a','stroke="#7a1f48" stroke-width="1.500"')+W('M0 -30Q-4 -6 0 18','#7a1f48',1.6)+P('M-14 10Q-8 26 0 20Q8 26 14 10Q6 16 0 12Q-6 16 -14 10Z','#4f9a4a'))}</g>`)
      +P('M146 282H214L206 322H154Z',U('cuivre'),'stroke="#4a2210" stroke-width="2"')+R(142,276,76,10,U('cuivre'),3,'stroke="#4a2210" stroke-width="1.500"')+(big?'':at(180,304,R(-22,-9,44,18,U('pap'),2)+T(0,5,`${S.p.jug[2]} L`,13,'#4a2a14','font-weight="600"'))));
    s+=loot(S,'plante',180,150,.95)+loot(S,'cle4',222,232,.85);
    s+=H('table',244,150,108,170,W('M330 160H312V178','#c9ced3',7)+C(330,160,6,'#c22c22')+R(246,246,104,9,U('wood'),2)+R(252,255,8,65,'#4a2a14')+R(334,255,8,65,'#4a2a14')+jugs(S,false));
    return s;
  },
  obs(S){
    const {st,v}=S,f=st.f;let s=R(0,0,360,320,U('wO'));
    for(let i=0;i<80;i++){const z=hash(i*5+2);s+=C((hash(i)*360).toFixed(1),(hash(i*3+7)*250).toFixed(1),(.5+z*1.1).toFixed(1),z>.7?'#ffe9b8':'#dfe6ff',i%9===0?'class="esc-twin"':'')}
    s+=P('M-20 250Q120 120 380 30V70Q150 160 -20 300Z','#8f86d8','opacity=".14"')+W('M0 320Q10 60 180 6Q350 60 360 320M90 320Q96 90 180 6Q264 90 270 320','#5a5488',7)+W('M14 200H346M40 110H320','#5a5488',4)+R(0,276,360,44,'#241f45')+R(0,272,360,6,U('laiton'))+floor('fW');
    s+=H('anneaux',92,104,132,190,R(150,240,16,60,U('laiton'),2)+E(158,304,40,8,U('laiton'))+at(158,178,`<g ${A('anneaux','esc-ding')}>${rings(v.ri,.6,null)}</g>`)+(f.anneaux?at(158,178,C(0,0,70,U('glow'))):''));
    s+=H('lunette',236,130,116,190,W('M292 236L262 316M292 236L324 316M292 236V312','#8a5a34',7)+`<g transform="rotate(-34 292 226)">${R(244,212,92,28,U('laiton'),5)}${R(330,206,18,40,U('laiton'),4)}${R(228,218,20,16,'#4a3414',3)}${W('M270 212V240M306 212V240','#7a4f12',3)}</g>`+C(292,236,8,'#4a3414'));
    s+=loot(S,'astre',158,178,1.1);
    return s+lift(S,12,150,60,168,true)+T(42,132,'Ascenseur',9.500,'#f3dfb4');
  }
};

/* ==================== gros plans ==================== */
const B=(id,x,y,w,h,t,pri)=>H(id,x,y,w,h,R(x,y,w,h,pri?U('laiton'):'#ffffff1c',12,pri?'':'stroke="#f3dfb4" stroke-opacity=".35"')+T(x+w/2,y+h/2+5,t,14.500,pri?'#3a2208':'#f7ead0','font-weight="600"'),12);
const zoom=(t,c)=>`<g ${A('zoom','esc-zi')}><rect data-h="x" x="-720" y="-420" width="1800" height="1260" fill="#05060a" opacity=".66"/><g data-h="pan">${R(12,22,336,378,U('pan'),18,'stroke="#d9a441" stroke-opacity=".55" stroke-width="1.500"')}</g>${T(180,53,t,17,'#f3dfb4','font-weight="600"')}${c}${H('x',300,26,44,44,W('M315 41L329 55M329 41L315 55','#f3dfb4',2.6))}</g>`;
const medal=(i,x,y,k,col)=>at(x,y,P('M-7 -26H7L4 -8H-4Z',col?BCOL[i]:'#8a7350')+C(0,4,14,col?BCOL[i]:'#a98a55','stroke="#ffe6a6" stroke-width="2.500"')+at(0,4,SY[MARK[i]]('#fff6dc'),.95),k);
const shown=p=>p.L>1?p.ord.slice().reverse():p.ord;
const AXP={3:[[92,160],[180,214],[268,160]],4:[[104,140],[256,140],[104,240],[256,240]],5:[[84,140],[180,140],[276,140],[132,240],[228,240]],6:[[84,140],[180,140],[276,140],[84,240],[180,240],[276,240]]};
const ZOOMS={
  porte(S){
    const {p,st}=S,n=p.ax.length,full=st.ax.length===n;
    return zoom('Mécanisme de la porte',R(28,72,304,232,'#28323a',14,'stroke="#8fa0ad" stroke-width="2"')+p.ax.map((g,i)=>{
      const [x,y]=AXP[n][i],ok=st.ax.includes(g);
      return H('ax-'+i,x-42,y-42,84,92,C(x,y,36,'#161d23','stroke="#8fa0ad" stroke-width="1.500" stroke-dasharray="4 4"')+(ok?at(x,y,`<g ${A('p_'+g,'esc-pose')}>${gear(35,g)}</g>`):C(x,y,5,U('steel'))+(p.L?'':at(x,y-20,SY[g]('#dfe8ee'),.9)))+R(x-13,y+36,26,14,U('laiton'),3)+T(x,y+47,['I','II','III','IV','V','VI'][i],10,'#3a2208','font-weight="600"'),14);
    }).join('')+B('levier',90,322,180,50,full?'Abaisser le levier':`${st.ax.length} rouage${st.ax.length>1?'s':''} sur ${n}`,full));
  },
  horloge(S){
    const ro=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];let s=C(180,176,104,U('wood'))+C(180,176,96,'#f8efd8','stroke="#d9a441" stroke-width="4"');
    for(let i=0;i<60;i++){const a=i*6*Math.PI/180,k=i%5?90:86;s+=W(`M${(180+92*Math.sin(a)).toFixed(1)} ${(176-92*Math.cos(a)).toFixed(1)}L${(180+k*Math.sin(a)).toFixed(1)} ${(176-k*Math.cos(a)).toFixed(1)}`,'#4a3414',i%5?1:2.2)}
    ro.forEach((t,i)=>{const a=i*Math.PI/6;s+=T((180+72*Math.sin(a)).toFixed(1),(176-72*Math.cos(a)+5).toFixed(1),t,14,'#3a2208','font-weight="600"')});
    return zoom('Pendule du hall',s+at(180,176,hands(S.v.t,82,'#2a1a10',4,true))+T(97,306,'Heures',12,'#d8c69c')+T(263,306,'Minutes',12,'#d8c69c')+B('h-',30,312,62,40,'−')+B('h+',102,312,62,40,'+')+B('m-',196,312,62,40,'−')+B('m+',268,312,62,40,'+')+B('balancier',80,358,200,36,'Lancer le balancier',1));
  },
  livres(S){
    const {p,v}=S,n=p.bks.length,w=n>4?50:58,g=8,x0=180-(n*w+(n-1)*g)/2;
    return zoom('Les livres marqués',R(26,96,308,220,'#1c0f08',6,'stroke="#8a5a34" stroke-width="5"')+`<g ${A('faux','esc-shake')}>`+p.bks.map((b,i)=>{
      const x=x0+i*(w+g),o=v.bk.indexOf(b);
      return H('bk-'+b,x,104,w,206,`<g ${A('bk-'+b,'esc-tire',`transform:translateY(${o<0?0:22}px)`)}>${R(x,o<0?116:104,w,o<0?194:190,BCOL[b],4,'stroke="#0005" stroke-width="2"')}${R(x+3,o<0?116:104,5,o<0?194:190,'#fff',2,'opacity=".16"')}${W(`M${x+6} 140H${x+w-6}M${x+6} 148H${x+w-6}M${x+6} 264H${x+w-6}M${x+6} 272H${x+w-6}`,'#ffe6a6',2)}${at(x+w/2,206,SY[MARK[b]]('#fff3d0'),1.9)}</g>`+(o<0?'':C(x+w/2,298,11,U('laiton'))+T(x+w/2,302.5,o+1,13,'#3a2208','font-weight="600"')),4);
    }).join('')+'</g>'+R(26,312,308,9,U('wood'),2)+B('remet',100,340,160,42,'Tout remettre'));
  },
  portrait(S){
    const p=S.p,l=shown(p),n=l.length;
    return zoom('Portrait du maître des lieux',R(52,70,256,268,U('laiton'),8)+R(66,84,228,240,'#33261f',3)+R(66,84,228,240,U('glowV'))
      +P('M88 324Q90 224 180 216Q270 224 272 324Z','#22303f')+P('M160 206H200V232L180 250L160 232Z','#e8e8e2')+P('M174 226H186L190 246L180 254L170 246Z','#8c2b34')+E(180,164,36,44,'#e2b48c')+P('M142 160Q138 112 180 112T218 160Q210 134 180 134T142 160Z','#d8d8d4')+C(167,160,4,'#22303f')+C(193,160,4,'#22303f')+W('M157 160A10 10 0 1 0 177 160A10 10 0 1 0 157 160M177 158H183','#d9a441',1.8)+P('M160 186Q170 178 180 184Q190 178 200 186Q190 192 180 188Q170 192 160 186Z','#d8d8d4')
      +l.map((i,k)=>medal(i,180+(k-(n-1)/2)*40,288,1.15,p.L<3)).join('')+R(66,346,228,30,U('laiton'),5)+T(180,366,p.L>1?'« Un horloger lit toujours à rebours »':'Anselme Corvin, maître horloger',12.500,'#3a2208','font-weight="600"'));
  },
  cadenas(S){
    const v=S.v;
    return zoom('Cadenas du placard',`<g ${A('faux','esc-shake')}>`+W('M122 172V130A58 58 0 0 1 238 130V172','#c9ced3',18)+W('M118 168V130A62 62 0 0 1 180 68','#fff',3,'opacity=".4"')+R(66,160,228,156,U('laiton'),22,'stroke="#7a4f12" stroke-width="3"')+v.pad.map((d,i)=>{
      const x=88+i*66;return R(x,200,52,76,'#f8efd8',8,'stroke="#7a4f12" stroke-width="2.500"')+`<g ${A('pad-'+i,'esc-chiffre')}>${T(x+26,252,d,40,'#2a1a10','font-weight="600"')}</g>`+H('pu-'+i,x-4,160,60,40,W(`M${x+17} 187L${x+26} 178L${x+35} 187`,'#3a2208',4))+H('pd-'+i,x-4,276,60,40,W(`M${x+17} 289L${x+26} 298L${x+35} 289`,'#3a2208',4));
    }).join('')+'</g>'+B('ouvrir',110,336,140,44,'Ouvrir',1));
  },
  chaudiere(S){
    const {p,v}=S,tot=p.va.reduce((a,b)=>a+b,0),an=x=>-120+240*x/tot,cur=press(S),n=p.va.length,sp=n>4?308/n:70,x0=180-(n-1)*sp/2,r=Math.min(24,sp/2-3),old=fx&&fx.S===S&&fx.k==='vanne'?fx.from:cur;let s=C(180,158,86,U('cuivre'),'stroke="#4a2210" stroke-width="3"')+C(180,158,76,'#f8efd8');
    for(let i=0;i<=tot;i++)s+=`<g transform="translate(180 158) rotate(${an(i).toFixed(1)})">${W(`M0 -70V${i%5?-64:-58}`,'#4a3414',i%5?1.2:2.4)}</g>`;
    for(let i=0;i<=tot;i+=5){const a=an(i)*Math.PI/180;s+=T((180+48*Math.sin(a)).toFixed(1),(158-48*Math.cos(a)+4).toFixed(1),i,11,'#4a3414')}
    s+=`<g transform="translate(180 158) rotate(${an(p.T).toFixed(1)})">${W('M0 -73V-54','#d3261c',5)}</g>`+at(180,158,`<g ${A('vanne','esc-turn',`transform:rotate(${an(cur).toFixed(1)}deg);--f:${an(old).toFixed(1)}deg`)}>${W('M0 12V-62','#8c1d16',4)}</g>`+C(0,0,8,U('laiton')));
    s+=T(180,206,'pression',11,'#7a6a4a')+R(24,276,312,12,'#7a5a44',5);
    s+=p.va.map((a,i)=>{const x=x0+i*sp,o=v.va[i];return H('va-'+i,(x-sp/2+1).toFixed(1),254,(sp-2).toFixed(1),74,at(x.toFixed(1),282,`<g ${fx&&fx.k==='vanne'&&v.last===i?A('vanne','esc-turn',`transform:rotate(${o?135:0}deg);--f:${o?0:135}deg`):`transform="rotate(${o?135:0})"`}>${C(0,0,r,'none',`stroke="${o?'#4fc27a':'#d3423a'}" stroke-width="7"`)}${W(`M${-r} 0H${r}M0 ${-r}V${r}`,o?'#4fc27a':'#d3423a',5)}</g>`+C(0,0,5,'#2a1a10'))+T(x.toFixed(1),323,p.L>1?i+1:`${i+1} : ${a}`,12.500,'#f3dfb4'),10)}).join('');
    return zoom('Chaudière',s+B('allumer',100,344,160,42,'Mise à feu',1));
  },
  automate(S){
    const {p,v}=S;
    return zoom('L’automate musicien',at(0,-46,E(180,174,44,48,'#f3e2c8','stroke="#a07a50" stroke-width="2"')+C(163,170,7,'#22303f')+C(197,170,7,'#22303f')+C(165,168,2,'#fff')+C(199,168,2,'#fff')+W('M164 196Q180 206 196 196','#a0563a',3)+C(152,188,7,'#e79a86','opacity=".6"')+C(208,188,7,'#e79a86','opacity=".6"')+P('M140 138H220L212 118H148Z','#22303f')+R(130,134,100,9,'#22303f',4))
      +p.seq.map((_,i)=>C(180+(i-(p.seq.length-1)/2)*20,204,6,i<v.au?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.200"')).join('')+R(30,226,300,7,U('laiton'),3)
      +BELL.map((c,i)=>H('cl-'+i,33+i*60,228,54,104,at(60+i*60,233,`<g data-b="${i}" ${A('cl-'+i,'esc-ding')}>${W('M0 0V12','#d9a441',3)}${P('M-8 14Q-8 8 0 8T8 14Q10 44 23 56H-23Q-10 44 -8 14Z',c,'stroke="#0005" stroke-width="1.500"')}${P('M-5 16Q-6 38 -14 50','none','stroke="#fff" stroke-width="3" opacity=".4" stroke-linecap="round"')}${C(0,61,6,'#6d4021')}${T(0,46,i+1,17,'#fff','font-weight="600"')}</g>`))).join('')+B('ecouter',100,344,160,42,'Écouter',1));
  },
  cruches(S){
    const p=S.p;
    return zoom(`Il faut ${p.jug[2]} litres exactement`,R(28,298,304,8,U('wood'),2)+jugs(S,true)+at(296,292,P('M-22 0L-18 -26H18L22 0Z',U('cuivre'),'transform="scale(1 -1) translate(0 26)"')+W('M0 -26V-60','#4f9a4a',5)+P('M0 -86Q14 -70 8 -58Q0 -52 -8 -58Q-14 -70 0 -86Z','#c2447a'))+B('eau',26,338,98,46,'Remplir')+B('vide',131,338,98,46,'Vider')+B('arroser',236,338,98,46,'Arroser',1));
  },
  anneaux(S){
    return zoom('Cadran des étoiles',at(180,166,rings(S.v.ri,.92,S))+RNAME.map((t,i)=>{const y=270+i*42;return T(180,y+25,t,14,'#f3dfb4')+B(`r-${i}--1`,30,y,76,38,'↶')+B(`r-${i}-1`,254,y,76,38,'↷')}).join(''));
  },
  ascenseur(S){
    const {p,st,v}=S,l=[['obs','Combles · Observatoire'],['ate','Premier étage · Atelier'],['bib','Rez-de-chaussée · Bibliothèque']].filter(x=>HOUSE[p.L].includes(x[0]));
    return zoom('Ascenseur à vapeur',R(40,80,280,40+l.length*72,U('cab'),16,'stroke="#d9a441" stroke-width="3"')+l.map(([r,t],i)=>{const y=100+i*72,here=v.r===r,ok=access(r,S);return H('et-'+r,56,y,248,58,R(56,y,248,58,here?U('laiton'):'#ffffff1c',12)+C(86,y+29,12,here?'#fff6d8':ok?'#7dff9a':'#7a2a20','stroke="#d9a441" stroke-width="2.500"')+`<text x="110" y="${y+34}" font-size="14" font-weight="600" fill="${here?'#3a2208':'#f7ead0'}">${t}</text>`+(ok?'':at(284,y+30,C(0,-3,4.500,'#120a06')+P('M-2 0H2L4 11H-4Z','#120a06'))),12)}).join(''));
  }
};
/* textes à lire : billet de papier par-dessus l'image, repris dans le carnet */
const PAPERS={
  lettre:S=>['Lettre inachevée',`<p>Ma chère Élise,</p><p>La maison s’est figée avec moi. ${timeClue(S.p)}</p><p>Réglez la pendule du hall sur l’heure juste et lancez son balancier : elle vous rendra ce que je lui ai confié.</p><p class="sg">A. Corvin</p>`],
  billet:S=>['Billet du placard',`<p>Pour ne plus oublier le cadenas, compter ce qu’il y a dans cette cuisine :</p><ol>${S.p.ex.map(e=>`<li>${exTxt(e)}</li>`).join('')}</ol><p class="sg">un chiffre par ligne</p>`]
};

/* ==================== actions ==================== */
const say=t=>{CT.S.v.msg=t};
const look=k=>{const n=CT.S.v.n;if(!n.includes(k))n.push(k)};
function open(z,t){const v=CT.S.v;v.z=z;setFx('zoom',260);if(t)say(t);snd('tap')}
function enter(r){const S=CT.S;if(!access(r,S))return;S.v.r=r;S.v.z=null;S.v.sel=null;say(SC(S).intro[r]);setFx('*entree',420);snd('bois')}
const bad=(t,fxk='faux')=>{say(t);setFx(fxk,450);snd('faux')};
const LOCK='Touchez un objet ci-dessous, puis la porte.';
/* un toucher sur l'élément h ; u : objet en main */
function tap(h){
  const S=CT.S;
  if(h==='pan')return;
  if(h==='x'){S.v.z=null;snd('tap');return}
  if(h.startsWith('go-')&&h!=='go-dehors'){enter(h.slice(3));return}
  if(h.startsWith('t_')){go(h);return}
  SC(S).tap(h);
}
function tapM(h){
  const S=CT.S,{st,v,p}=S,f=st.f,u=v.sel;let m;
  const wrong=()=>{say(`${NAMES[u]} : cela ne sert à rien ici.`);snd('faux')};
  if(h==='pan')return;
  if(h==='x'){v.z=null;snd('tap');return}
  if(h==='go-dehors'){go('sortie');return}
  if(h.startsWith('go-')){enter(h.slice(3));return}
  if(h.startsWith('t_')){go(h);return}
  if((m=/^ax-(\d)$/.exec(h))){
    const g=p.ax[+m[1]];look('enigmes');
    if(st.ax.includes(g)){say(`${NAMES[g]}, bien en place.`);return}
    if(!u){say(p.L?`Axe ${+m[1]+1} : « ${RIDDLE[g]} »`:'Un axe vide, marqué d’un symbole. Choisissez un rouage, puis touchez l’axe.');snd('tap');return}
    if(!GEARS.includes(u)){wrong();return}
    if(u===g)go('p_'+g);else bad(p.L?`Il ne s’emboîte pas. L’axe dit : « ${RIDDLE[g]} »`:'Il ne s’emboîte pas : le symbole est différent.');
    return;
  }
  if((m=/^bk-(\d)$/.exec(h))){
    const b=+m[1];if(v.bk.includes(b))return;v.bk.push(b);setFx(h,350);snd('bois');
    if(v.bk.length===p.ord.length){if(v.bk.every((x,i)=>x===p.ord[i]))go('livres');else{v.bk=[];bad('Les livres reprennent leur place : ce n’est pas le bon ordre.')}}
    return;
  }
  if((m=/^p([ud])-(\d)$/.exec(h))){const i=+m[2];v.pad[i]=(v.pad[i]+(m[1]==='u'?1:9))%10;setFx('pad-'+i,220);snd('cran');return}
  if((m=/^va-(\d)$/.exec(h))){const i=+m[1],old=press(S);v.va[i]=v.va[i]?0:1;v.last=i;setFx('vanne',500,old);snd('cran');say(`Pression : ${press(S)}. Il faut ${p.T}.`);return}
  if((m=/^cl-(\d)$/.exec(h))){
    const i=+m[1];play++;snd('cloche',i);setFx(h,400);
    if(i===p.seq[v.au]){v.au++;if(v.au===p.seq.length)go('auto');else say('Oui, continuez…')}
    else{v.au=0;say('L’automate secoue la tête. Reprenez l’air depuis le début.')}
    return;
  }
  if((m=/^j(\d)$/.exec(h))){
    const i=+m[1];if(v.js<0){v.js=i;snd('tap');say('Cruche choisie. Remplissez-la, videz-la, ou touchez l’autre pour y verser l’eau.');return}
    if(v.js===i){v.js=-1;return}
    const a=v.js,old=v.jug.slice(),x=Math.min(v.jug[a],p.jug[i]-v.jug[i]);if(!x){say(v.jug[a]?'L’autre cruche est déjà pleine.':'Cette cruche est vide. Celle que vous touchez est maintenant choisie.');v.js=i;return}
    v.jug[a]-=x;v.jug[i]+=x;setFx('eau',500,old);snd('eau');say(`${v.jug[0]} litre${v.jug[0]>1?'s':''} dans la première, ${v.jug[1]} dans la seconde.`);return;
  }
  if((m=/^r-(\d)-(-?1)$/.exec(h))){
    const w=RING[+m[1]],s=+m[2];v.ri=v.ri.map((x,i)=>((x+w[i]*s)%8+8)%8);setFx('ring',400,w.map(x=>x*s));snd('cran');
    if(v.ri.every(x=>!x))go('anneaux');return;
  }
  if((m=/^et-(\w+)$/.exec(h))){
    const r=m[1];if(r===v.r){say('Vous y êtes déjà.');return}
    if(access(r,S)){enter(r);snd('vapeur');return}
    if(u==='cle4'&&r==='obs'){const r0=v.r;go('com');S.v.r=r0;return}
    if(u){wrong();return}
    say('Une petite serrure bloque ce bouton.');snd('faux');return;
  }
  switch(h){
    case 'manteau':if(!f.man)go('man');else say('Les poches sont vides.');break;
    case 'd-bib':if(u==='cle1')go('bib');else if(u)wrong();else{say(`Fermée à clé. ${LOCK}`);snd('faux')}break;
    case 'd-cui':if(u==='cle2')go('cui');else if(u)wrong();else{say(`Fermée à clé, une grosse serrure de fer. ${LOCK}`);snd('faux')}break;
    case 'd-ser':if(u==='cle3')go('ser');else if(u)wrong();else{say(`Fermée à clé. Derrière la vitre, tout est vert. ${LOCK}`);snd('faux')}break;
    case 'tiroir':if(!f.tir)go('tir');else say('Le tiroir est ouvert.');break;
    case 'portrait':look('portrait');open('portrait','Le maître des lieux, fier de ses médailles.');break;
    case 'horloge':if(f.horloge)say('Elle bat de nouveau, à l’heure juste.');else open('horloge','La pendule est arrêtée. Réglez les aiguilles, puis lancez le balancier.');break;
    case 'h-':case 'h+':case 'm-':case 'm+':{const s=(h[0]==='h'?60:5)*(h[1]==='+'?1:-1),n=v.t+s;v.t=(n+720)%720;setFx('aig',350,v.t-s);snd('cran');say(hm(v.t));break}
    case 'balancier':if(v.t===p.t)go('horloge');else bad('Le balancier oscille, puis s’arrête : ce n’est pas la bonne heure.');break;
    case 'porte':if(u&&GEARS.includes(u)){v.z='porte';setFx('zoom',260);say('Sur quel axe poser ce rouage ?')}else open('porte',st.ax.length===3+p.L?'Tout est en place. Le levier attend.':`Un mécanisme sans ses rouages : il en faut ${3+p.L}. Touchez un axe pour l’examiner.`);break;
    case 'levier':if(!go('levier'))bad('Le levier est bloqué tant qu’il manque des rouages.');break;
    case 'biblio':open('livres',`${p.bks.length} livres dépassent, chacun marqué d’un symbole.`);break;
    case 'remet':v.bk=[];snd('bois');break;
    case 'lettre':look('lettre');open('lettre','Une lettre jamais envoyée. Elle est notée dans votre carnet.');break;
    case 'billet':look('billet');open('billet','Un pense-bête, noté dans votre carnet.');break;
    case 'globe':setFx('globe',300);say('Un vieux globe. Il manque deux continents.');break;
    case 'fenetre':say('Des barreaux, et la nuit derrière. Pas par là.');break;
    case 'lift':if(!f.chaud){say('Un ascenseur à vapeur. L’aiguille de pression est à zéro : il faudrait allumer la chaudière.');snd('faux')}else open('ascenseur','Le tableau s’allume. Quel étage ?');break;
    case 'poeles':say('Des casseroles de cuivre, bien alignées sous la poutre.');break;
    case 'vaisselle':say('Les assiettes sur l’étagère, les tasses à leurs crochets.');break;
    case 'fourneau':say('La bouilloire siffle doucement. Quelqu’un était là il y a peu.');break;
    case 'evier':say('Un évier de pierre. Le robinet goutte.');break;
    case 'placard':if(f.placard)say('Le placard est ouvert.');else open('cadenas','Un cadenas à trois chiffres.');break;
    case 'ouvrir':if(v.pad.join()===codeOf(p).join())go('placard');else bad('Le cadenas résiste.');break;
    case 'trappe':if(u==='lampe')go('cave');else if(u)wrong();else{say(st.inv.includes('lampe')?'Il fait noir là-dessous. Touchez la lanterne, puis la trappe.':'Une échelle s’enfonce dans le noir complet. Impossible de descendre sans lumière.');snd('faux')}break;
    case 'tonneaux':say('Des tonneaux vides. Ils sentent encore le cidre.');break;
    case 'coffre':say(f.chaud?'Le coffre est ouvert.':'Un coffre de fer, relié à la chaudière par un tuyau. Aucune serrure.');break;
    case 'chaud':if(f.chaud)say('La chaudière ronronne.');else open('chaudiere',p.L>1?`Ouvrez les bonnes vannes : la pression doit être de ${p.T}. Leurs débits sont effacés.`:`Ouvrez les bonnes vannes : la pression doit être de ${p.T}.`);break;
    case 'allumer':if(press(S)===p.T)go('chaud');else bad('La soupape siffle et la flamme s’éteint : ce n’est pas la bonne pression.');break;
    case 'rouages':say(f.auto?'Les rouages tournent en cadence.':'Des rouages arrêtés, trop grands pour la porte.');break;
    case 'etabli':say('Des outils de précision et des flacons d’huile, rangés par couleur.');break;
    case 'automate':if(f.auto)say('L’automate vous adresse un clin d’œil.');else{v.au=0;open('automate','Il a cinq cloches devant lui. Écoutez son air, puis rejouez-le.')}break;
    case 'ecouter':melody();break;
    case 'plante':case 'table':if(f.plante)say('La fleur est grande ouverte.');else open('cruches',`Deux cruches sans graduation, et une étiquette : ${p.jug[2]} litres. Touchez une cruche.`);break;
    case 'eau':case 'vide':{const i=v.js;if(i<0){say('Choisissez d’abord une cruche.');break}const old=v.jug.slice();v.jug[i]=h==='eau'?p.jug[i]:0;setFx('eau',500,old);snd('eau');say(`${v.jug[0]} litre${v.jug[0]>1?'s':''} dans la première, ${v.jug[1]} dans la seconde.`);break}
    case 'arroser':{const i=v.js;if(i<0){say('Choisissez d’abord la cruche à verser.');break}if(v.jug[i]===p.jug[2])go('plante');else{say(`Cette cruche contient ${v.jug[i]} litre${v.jug[i]>1?'s':''} : il en faut exactement ${p.jug[2]}.`);snd('faux')}break}
    case 'anneaux':if(f.anneaux)say('La constellation brille.');else open('anneaux','Trois anneaux, trois morceaux de ciel. Les traits doivent se rejoindre.');break;
    case 'lunette':say('Dans la lunette, une constellation à trois branches partant d’une même étoile.');break;
  }
}
/* l'automate joue son air : cloches allumées une à une, avec le son */
function melody(){
  const S=CT.S,id=++play;S.v.au=0;say('Écoutez et regardez les cloches…');
  S.p.seq.forEach((b,i)=>setTimeout(()=>{
    if(id!==play||CT.S!==S||S.done||CT.view!=='game'||S.v.z!=='automate')return;
    const e=CT.board.querySelector(`[data-b="${b}"]`);snd('cloche',b);if(!e)return;
    e.classList.remove('esc-ding');void e.getBoundingClientRect();e.style.animationDelay='0ms';e.classList.add('esc-ding');
  },350+i*620));
}
function act(S,h){tap(h);CT.render();CT.save();CT.check()}

/* ==================== feuilles ==================== */
function plan(S){
  const c=SC(S),ROOM=c.room;
  CT.sheet(`<h3>Plan</h3><div class="esc-pl">${c.floors.map(([n,l])=>{const q=l.filter(r=>c.house(S.p.L).includes(r));return q.length?`<p class="lab">${n}</p><div>${q.map(r=>{const ok=access(r,S),h=S.v.r===r;return `<button data-act="g" data-x="aller-${r}" ${ok&&!h?'':'disabled'}${h?' class="ici"':''}><b>${ok?ROOM[r]:'?'}</b><span>${h?'Vous êtes ici':ok?'Y aller':'Fermé'}</span></button>`}).join('')}</div>`:''}).join('')}</div><button class="btn sec" data-act="close">Fermer</button>`,'pal-ochre');
}
function book(S){
  const {p,v}=S,n=v.n,c=SC(S);
  if(c!==SCN.manoir){ /* autres lieux : tous les textes lus */
    CT.sheet(`<h3>Carnet</h3>${n.length?'':'<p>Rien pour l’instant. Les indices que vous lisez sont notés ici.</p>'}${n.filter(k=>c.papers[k]).map(k=>{const [t,h]=c.papers[k](S);return `<div class="esc-nt"><b>${t}</b>${h}</div>`}).join('')}<button class="btn sec" data-act="close">Fermer</button>`,'pal-ochre');return;
  }
  const l=shown(p);
  CT.sheet(`<h3>Carnet</h3>${n.length?'':'<p>Rien pour l’instant. Les indices que vous lisez dans la maison sont notés ici.</p>'}
    ${n.includes('portrait')?`<div class="esc-nt"><b>Médailles du portrait</b><svg viewBox="0 0 ${l.length*44} 56" style="width:${l.length*44}px;max-width:100%">${l.map((i,k)=>medal(i,22+k*44,30,1,p.L<3)).join('')}</svg>${p.L>1?'<p>« Un horloger lit toujours à rebours »</p>':''}</div>`:''}
    ${['lettre','billet'].filter(k=>n.includes(k)).map(k=>{const [t,h]=PAPERS[k](S);return `<div class="esc-nt"><b>${t}</b>${h}</div>`}).join('')}
    ${n.includes('enigmes')?`<div class="esc-nt"><b>Axes de la grande porte</b>${p.L?`<ol>${p.ax.map(g=>`<li>${RIDDLE[g]}${S.st.ax.includes(g)?' (posé)':''}</li>`).join('')}</ol>`:'<p>Chaque axe porte le symbole de son rouage.</p>'}</div>`:''}
    <button class="btn sec" data-act="close">Fermer</button>`,'pal-ochre');
}

/* ==================== couleurs ==================== */
const GR={wH:['#33726e','#12302f'],wB:['#6b3042','#2a1019'],wK:['#b98755','#5a3a22'],wC:['#3d4957','#141a22'],wA:['#46618a','#1a2438'],wS:['#34867f','#123c3a'],wO:['#090d2a','#32296a'],wood:['#a56b3c','#5b3418'],woodD:['#5e3a22','#2a170c'],fW:['#6b4426','#22130a'],fT:['#8f8272','#38312a'],fS:['#3f4853','#101419'],
  nuit:['#14234a','#4f70a4'],aube:['#8fc4ea','#ffd9a0'],steel:['#e4edf2','#6d7c89'],cuivre:['#f3ab72','#8a4a1e'],pap:['#fdf3da','#e4cd9a'],pan:['#33283a','#15101c'],eau:['#a9e8f8','#2f86b5'],feuille:['#9bdb74','#2f7a3a'],cab:['#5f4d2e','#1e170e'],laiton:['#ffe6a6','#b5771f']};
const grads=t=>Object.entries(t).map(([k,[a,b]])=>`<linearGradient id="esc-${k}" x1="0" y1="0" x2="${k==='laiton'||k==='steel'?.4:0}" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('');
const DEFS=grads(GR)
  +'<linearGradient id="esc-glowV" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe6a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe6a8" stop-opacity=".05"/></linearGradient><radialGradient id="esc-glow"><stop stop-color="#ffe2a0" stop-opacity=".6"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient><radialGradient id="esc-vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient><linearGradient id="esc-ailG" x1="1" y1="0" x2="0" y2="0"><stop stop-color="#07060a" stop-opacity="0"/><stop offset=".09" stop-color="#07060a" stop-opacity=".4"/><stop offset=".3" stop-color="#07060a" stop-opacity=".64"/></linearGradient><linearGradient id="esc-ailD" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#07060a" stop-opacity="0"/><stop offset=".09" stop-color="#07060a" stop-opacity=".4"/><stop offset=".3" stop-color="#07060a" stop-opacity=".64"/></linearGradient><clipPath id="esc-cadre"><rect x="-720" y="0" width="1800" height="420"/></clipPath><clipPath id="esc-hublot"><circle cx="180" cy="64" r="35"/></clipPath>';
const bar0={S:null,n:0}; /* dernier avancement affiché : la barre glisse depuis lui */
const CSS=`.esc-av{position:absolute;left:0;right:0;top:0;height:4px;pointer-events:none;background:rgba(0,0,0,.42);z-index:1;overflow:hidden}
.esc-av::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#c07f22,#ffd36b);transform-origin:0 50%;transform:scaleX(var(--b));animation:esc-av .7s ease-out}
@keyframes esc-av{from{transform:scaleX(var(--a))}}
@media(prefers-reduced-motion:reduce){.esc-av::before{animation:none}}
.gm-evasion .gs{font-weight:600;color:#f3e6cc}
#app.gm-evasion{color-scheme:dark;--sl:0%;--sc1:#2a1d14;--sc2:#0c0908;--sx:radial-gradient(80% 40% at 50% 10%,rgba(255,190,100,.16),transparent)}
.gm-evasion .stage{padding:4px 8px}
.gm-evasion .tools{gap:7px;padding-block:6px 10px}
.esc{border-radius:18px;overflow:hidden;box-shadow:0 0 0 2px #7a4f12,0 0 0 5px #2a1a0c,0 18px 34px -10px rgba(0,0,0,.8)}
.esc>svg{display:block;width:100%;height:100%;font-family:Outfit,system-ui,sans-serif}
.esc text,.esc [fill="url(#esc-glow)"]{pointer-events:none}
.esc [data-h]{cursor:pointer}
.esc .hit{fill:transparent;pointer-events:all}
#board.esc .ct-hz,#board.esc .ct-hc{outline:none;animation:none;box-shadow:none!important}
.esc .ct-hc>.hit{fill:rgba(106,167,255,.2);stroke:#9cc6ff;stroke-width:3;animation:esc-hint 1.2s ease-in-out infinite}
.esc-pap{position:absolute;inset:0;display:grid;place-items:center;background:rgba(5,6,10,.62);padding:4% 5%}
.esc-pap>div{position:relative;max-height:100%;overflow:auto;background:linear-gradient(170deg,#fdf3da,#e4cd9a);color:#3a2a18;border-radius:6px;padding:14px 16px;font:500 14.5px/1.42 Georgia,serif;box-shadow:0 16px 30px rgba(0,0,0,.6);transform:rotate(-1deg);animation:esc-zi .25s ease-out}
.esc-pap h4{margin:0 0 8px;font:600 18px/1.2 Outfit,system-ui,sans-serif}
.esc-pap p{margin:0 0 9px}.esc-pap ol{margin:0 0 9px;padding-left:22px}.esc-pap .sg{text-align:right;font-style:italic;margin:0}
.esc-msg{margin:0;min-height:42px;display:grid;place-items:center;text-align:center;font-size:14.5px;line-height:1.38;text-wrap:balance;color:#f3e6cc}
.esc-inv{display:grid;grid-template-columns:repeat(var(--c,6),minmax(0,1fr));gap:6px}
.esc-inv>*{height:48px;border-radius:12px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,220,160,.14);display:grid;place-items:center}
.esc-inv svg{width:40px;height:40px;max-width:100%}
.esc-inv [aria-pressed=true]{background:rgba(255,211,107,.26);box-shadow:inset 0 0 0 2.500px #ffd36b}
.esc-inv .esc-new{animation:esc-pop .5s cubic-bezier(.3,1.6,.5,1)}
.gm-evasion .trow .tbtn{height:48px}
.esc-pl{display:grid;gap:4px}
.esc-pl>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px}
.esc-pl button{min-height:54px;border-radius:12px;background:var(--surf);padding:6px 12px;text-align:left;display:grid;align-content:center}
.esc-pl button b{font-weight:600}.esc-pl button span{font-size:13px;color:var(--muted)}
.esc-pl button:disabled{opacity:.55}.esc-pl .ici{opacity:1!important;box-shadow:inset 0 0 0 2px var(--acc)}
.esc-nt{background:var(--surf);border-radius:14px;padding:12px 14px;display:grid;gap:6px}
.esc-nt ol{margin:0;padding-left:20px}
.esc-in{animation:esc-in .4s ease-out}.esc-zi{animation:esc-zi .24s ease-out}
.esc-leaf{animation:esc-leaf .9s cubic-bezier(.4,0,.3,1)}.esc-leaf2{animation:esc-leaf 1.3s cubic-bezier(.5,0,.3,1)}
.esc-turn{animation:esc-turn .4s cubic-bezier(.3,1.3,.6,1)}
.esc-fill{animation:esc-fill .45s ease-in-out}
.esc-shake{animation:esc-shake .4s ease}
.esc-tir{animation:esc-tir .5s ease-out}
.esc-tire{animation:esc-tire .3s ease-out}
.esc-chiffre{animation:esc-chiffre .2s ease-out}
.esc-pose{animation:esc-pose .8s cubic-bezier(.3,1.2,.5,1)}
.esc-salut{transform-box:fill-box;transform-origin:50% 100%;animation:esc-salut .9s ease-in-out}
.esc-grow{animation:esc-grow 1.500s cubic-bezier(.3,1.3,.5,1)}
.esc-ding{animation:esc-ding .4s ease-out}
.esc-white{animation:esc-white 1.400s ease-in}
.esc-bob{animation:esc-bob 1.800s ease-in-out infinite}
.esc-flick{animation:esc-flick 1.300s ease-in-out infinite}
.esc-steam{animation:esc-steam 2.200s linear infinite}
.esc-pend{animation:esc-pend 1.600s ease-in-out infinite alternate}
.esc-spin{animation:esc-spin 9s linear infinite}.esc-rev{animation-direction:reverse;animation-duration:5s}
.esc-sway{transform-box:fill-box;transform-origin:50% 100%;animation:esc-sway 4s ease-in-out infinite alternate}
.esc-twin{animation:esc-flick 2.600s ease-in-out infinite}
@keyframes esc-hint{50%{stroke-opacity:.35}}
@keyframes esc-in{from{opacity:0}}
@keyframes esc-zi{from{opacity:0}}
@keyframes esc-leaf{from{transform:scaleX(1)}}
@keyframes esc-turn{from{transform:rotate(var(--f))}}
@keyframes esc-fill{from{transform:scaleY(var(--f))}}
@keyframes esc-shake{20%{transform:translateX(-5px)}45%{transform:translateX(5px)}70%{transform:translateX(-3px)}}
@keyframes esc-tir{from{transform:translateY(-16px)}}
@keyframes esc-tire{from{transform:translateY(0)}}
@keyframes esc-chiffre{from{opacity:.2;transform:translateY(-12px)}}
@keyframes esc-pose{from{opacity:0;transform:scale(1.700) rotate(-160deg)}}
@keyframes esc-salut{40%{transform:rotate(9deg)}70%{transform:rotate(-4deg)}}
@keyframes esc-grow{from{transform:scale(.45)}}
@keyframes esc-ding{0%{opacity:1}20%{transform:rotate(11deg);opacity:.45}50%{transform:rotate(-8deg);opacity:1}}
@keyframes esc-white{from{opacity:0}}
@keyframes esc-pop{from{transform:scale(.3);opacity:0}}
@keyframes esc-bob{50%{transform:translateY(-4px)}}
@keyframes esc-flick{30%{opacity:.82}55%{opacity:1}75%{opacity:.75}}
@keyframes esc-steam{from{opacity:0;transform:translateY(8px)}40%{opacity:1}to{opacity:0;transform:translateY(-12px)}}
@keyframes esc-pend{from{transform:rotate(9deg)}to{transform:rotate(-9deg)}}
@keyframes esc-spin{to{transform:rotate(360deg)}}
@keyframes esc-sway{from{transform:rotate(-1.500deg)}to{transform:rotate(1.500deg)}}
.esc-pap p{text-wrap:pretty}
/* paysage plein écran */
#esc-safe{position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:max(env(safe-area-inset-top,0px),var(--mt,0px)) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
.esc-ail{pointer-events:none}.esc-ail *{animation:none!important}
.esc-ls #app.gm-evasion{--gp:10px;--gl:calc(var(--esc-l) + var(--gp));--gr:calc(var(--esc-r) + var(--gp));--gt:calc(var(--esc-t) + 8px);--gb:calc(var(--esc-d) + 10px);--wl:calc(var(--esc-side) - var(--gl) - var(--gp));--wr:calc(var(--esc-side) - var(--gr) - var(--gp))}
.esc-ls #app.gm-evasion .game,.esc-ls #app.gm-evasion .shw{position:absolute;inset:0!important}
.esc-rot #app.gm-evasion .game,.esc-rot #app.gm-evasion .shw{inset:0 auto auto 0!important;width:var(--esc-w);height:var(--esc-h);transform-origin:0 0;transform:translateX(var(--esc-h)) rotate(90deg)}
.esc-ls #app.gm-evasion .stage{position:absolute;inset:0;padding:0;display:block}
.esc-ls .esc{border-radius:0;box-shadow:none}
.esc-ls #app.gm-evasion .gbar,.esc-ls #app.gm-evasion .tools{display:contents}
.esc-ls #app.gm-evasion .gbar>*,.esc-ls #app.gm-evasion .tools>*,.esc-ls #app.gm-evasion .hintbar{position:absolute;z-index:2;margin:0}
.esc-ls #app.gm-evasion .gbar>.ib{top:var(--gt);background:rgba(5,6,10,.5)}
.esc-ls #app.gm-evasion .gbar>.ib:first-child{left:var(--gl)}
.esc-ls #app.gm-evasion .gbar>.ib:last-child{right:var(--gr)}
.esc-ls #app.gm-evasion .gbar>div:nth-child(2){top:var(--gt);left:calc(var(--gl) + 52px);width:calc(var(--wl) - 52px);height:44px;display:grid;align-content:center}
.esc-ls #app.gm-evasion .gt{display:none}
.esc-ls #app.gm-evasion .gs{white-space:normal;line-height:1.25;font-size:13.5px;margin:0;color:#f3e6cc}
.esc-ls .hb-txt{text-wrap:pretty}
.esc-ls #app.gm-evasion .timer{top:calc(var(--gt) + 5px);right:calc(var(--gr) + 52px);background:rgba(5,6,10,.5);box-shadow:none}
.esc-ls .esc-msg{left:var(--gl);width:var(--wl);top:calc(var(--gt) + 56px);max-height:calc(100% - var(--gt) - 56px - var(--gb));overflow:auto;min-height:0;padding:10px 12px;border-radius:14px;background:rgba(5,6,10,.55);text-align:left;justify-items:start;text-wrap:pretty}
.esc-ls .esc-inv{right:var(--gr);width:var(--wr);top:calc(var(--gt) + 56px);max-height:calc(100% - var(--gt) - 56px - var(--gb) - 116px);overflow-y:auto;grid-template-columns:repeat(3,minmax(0,1fr))}
.esc-ls .esc-inv>*{height:46px;background:rgba(255,255,255,.1)}
.esc-ls #app.gm-evasion .tools>.trow{right:var(--gr);width:var(--wr);bottom:var(--gb);grid-auto-flow:row;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.esc-ls #app.gm-evasion .tools .tbtn{grid-column:span 2;height:50px;font-size:11.5px;border-radius:12px;background:rgba(40,34,30,.86)}
.esc-ls #app.gm-evasion .tools .tbtn:nth-child(n+4){grid-column:span 3}
.esc-ls #app.gm-evasion .tools .tbtn .ic{width:21px;height:21px}
.esc-ls #app.gm-evasion .tools>.acts{right:var(--gr);width:var(--wr);bottom:var(--gb);grid-template-columns:1fr}
.esc-ls #app.gm-evasion .hintbar{z-index:3;left:var(--gl);width:var(--wl);padding:0;top:calc(var(--gt) + 56px);max-height:calc(100% - var(--gt) - 56px - var(--gb));overflow-y:auto;border-radius:16px}
.esc-ls #app.gm-evasion .hintbar:not([hidden])~.tools .esc-msg{display:none}
.esc-ls #app.gm-evasion .hbox{padding:10px}
.esc-ls #app.gm-evasion .hb-top>.ic{display:none}
.esc-ls #app.gm-evasion .hb-act{justify-content:stretch}.esc-ls #app.gm-evasion .hbb{flex:1 1 auto;padding:0 8px}
.esc-lit #app.gm-evasion .tools{display:none}
.esc-ls .esc-pap{padding:10px 60px}
.esc-ls .esc-pap>div{max-width:min(560px,100%)}
.esc-ls #app.gm-evasion .shw{align-items:center}
.esc-ls #app.gm-evasion .sheet{border-radius:20px;max-width:min(620px,calc(100% - var(--esc-l) - var(--esc-r) - 24px));max-height:calc(100% - 20px);padding:18px 20px}
.esc-ls .esc-pl>div{grid-template-columns:repeat(3,minmax(0,1fr))}
.vues:has(>[data-g="evasion"]){position:relative;grid-template-columns:none;grid-template-rows:repeat(2,auto);grid-auto-flow:column;grid-auto-columns:28.5%;overflow-x:auto;overflow-y:hidden;min-height:max-content;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;margin:0 -20px;padding:6px 20px 8px;scrollbar-width:thin}
.sheet:has(.vues>[data-g="evasion"]),.sheet :has(>.vues>[data-g="evasion"]){grid-auto-rows:max-content}
@media(min-height:900px){.vues:has(>[data-g="evasion"]){grid-template-rows:repeat(3,auto)}}
@media(min-width:520px){.vues:has(>[data-g="evasion"]){grid-auto-columns:21%}}
@media(max-height:480px){.vues:has(>[data-g="evasion"]){grid-auto-columns:17%}}
@media(prefers-reduced-motion:reduce){.esc *,.esc-inv *{animation:none!important}.esc .esc-ding{animation:esc-ding .4s ease-out!important}}`;

/* ==================== lieux ==================== */
SCN.manoir={names:NAMES,room:ROOM,where:WHERE,intro:INTRO,floors:FLOORS,house:L=>HOUSE[L],rooms:ROOMS,zooms:ZOOMS,papers:PAPERS,goals:GOALS,goal:GOAL,access:accM,tap:tapM,item,gen,
  combo:(a,b)=>(a==='allum'&&b==='lant')||(a==='lant'&&b==='allum')?'lampe':null,out:'Dehors !',win:'Vous êtes dehors !',first:'hall',start:'Vous vous réveillez dans le hall d’une maison inconnue. La porte ne s’ouvre pas.',
  init:p=>({t:0,bk:[],pad:[0,0,0],va:p.va.map(()=>0),last:-1,au:0,jug:[0,0],js:-1,ri:p.ring.slice()})};
const MODES=[['manoir','Manoir','La maison de l’horloger : une grande porte sans serrure, dont il faut retrouver les rouages. Quatre à sept pièces.']];
/* Un lieu décrit par des tables (voir evasion-sousmarin.js) :
     n nom court, d phrase de la fiche, start premier texte, out mot de la fin, win titre de la fin ;
     rooms [[clé, nom, « à tel endroit », texte d'entrée, dessin(S)],…] : la première est ouverte, les autres le sont par l'étape de même clé ;
     floors [[étage,[pièces]],…] ; items {clé:[nom, dessin centré]} ; combo [[objet, objet, étape],…] ;
     enig {clé:{t type d'énigme, title, …réglages}} : tirage dans S.p.z[clé], réglages du joueur dans S.v.q[clé], réussite = étape de même clé ;
     goals : étapes, comme GOALS ci-dessus ; les pistes d'une énigme sont complétées par celles de son type ;
     papers {clé:S=>[titre, html]} ; gen(L,z) → champs ajoutés au tirage ;
     spots {élément : texte | fonction(S,f,u) → texte | {goal ou z ou paper, use objet requis, if condition, no refus, say texte, done texte après}} */
const PZ={};
function add(id,D){
  const names={},room={},where={},intro={},rooms={},zooms=Object.assign({},D.zooms);
  for(const k in D.items)names[k]=D.items[k][0];
  for(const [k,n,w,i,d] of D.rooms){room[k]=n;where[k]=w;intro[k]=i;rooms[k]=d}
  for(const k in D.enig){const e=D.enig[k];zooms[k]=S=>zoom(val(e.title,S),PZ[e.t].draw(S,S.p.z[k],S.v.q[k],e))}
  const first=D.rooms[0][0],goals=D.goals.map(q=>{const e=D.enig[q.k];return e?Object.assign({},q,{s:S=>[...val(q.s,S),...PZ[e.t].hint(S.p.z[q.k],S.v.q[q.k],e,S)]}):Object.assign({},q)});
  taking(goals,names);
  SCN[id]={names,room,where,intro,rooms,zooms,goals,goal:Object.fromEntries(goals.map(q=>[q.k,q])),floors:D.floors,house:()=>Object.keys(room),papers:D.papers||{},item:k=>D.items[k][1],
    access:(r,S)=>r===first||!!(room[r]&&S.st.f[r]),first,start:D.start,out:D.out,win:D.win,
    combo:(a,b)=>{const c=(D.combo||[]).find(c=>c[0]===a&&c[1]===b||c[0]===b&&c[1]===a);return c?c[2]:null},
    gen(d){const L=LV[d]===undefined?1:LV[d],z={};for(const k in D.enig){const e=D.enig[k];z[k]=PZ[e.t].gen(L,e);z[k].L=L}return Object.assign({L,z},D.gen?D.gen(L,z):{})},
    init(p){const q={};for(const k in D.enig)q[k]=PZ[D.enig[k].t].init(p.z[k],D.enig[k]);return{q}},
    tap(h){
      const S=CT.S,v=S.v,f=S.st.f,u=v.sel;
      if(h.startsWith('q-')){const e=D.enig[v.z];if(e&&PZ[e.t].tap(h.slice(2),S.p.z[v.z],v.q[v.z],e,S))go(v.z);return}
      const s=D.spots[h];if(s===undefined)return;
      if(typeof s==='string'){say(s);return}
      if(typeof s==='function'){const r=s(S,f,u);if(typeof r==='string')say(r);return}
      const g=s.goal||s.z;
      if(g&&f[g]){say(val(s.done,S)||'Il n’y a plus rien à faire ici.');return}
      if(s.if&&!s.if(f)){say(val(s.no,S));snd('faux');return}
      if(s.paper){look(s.paper);open(s.paper,val(s.say,S));return}
      if(s.z){open(s.z,val(s.say,S));return}
      if(s.use&&u!==s.use){say(u?`${names[u]} : cela ne sert à rien ici.`:val(s.no,S));snd('faux');return}
      go(g);
    }};
  MODES.push([id,D.n,D.d]);
}
/* pour les autres fichiers : outils de dessin, actions, bibliothèque d'énigmes */
/* seconde série de lieux : ces fichiers sont chargés d'ici, dans cet ordre, sans rien changer aux pages. Un lieu de plus : l'ajouter à la liste */
const MORE=['enigmes4','enigmes5','enigmes6','vignettes2','banque','mine','monastere','usine','detective','cuisine','jardin','marais','aeroport','casino','enigmes7','enigmes8','enigmes9','enigmes10','opera','polaire','volcan','ecole','observatoire','ferme','cirque','imprimerie','dirigeable','labyrinthe','viking','noel','jungle','poupee','centrale','palais','echecs','ovni','chocolat','magasin'];
const HERE=((document.currentScript||{}).src||'jeux/evasion.js').replace(/[^/]*$/,'');
function more(){
  for(const n of MORE){
    const u=`${HERE}evasion-${n}.js`;if([...document.scripts].some(s=>s.src.split('?')[0].endsWith(`/evasion-${n}.js`)))continue;
    const s=document.createElement('script');s.src=u;s.async=false;
    s.onload=()=>{if(CT&&CT.view==='game'&&CT.S&&CT.S.g==='evasion'&&CT.S.p.sc===n){CT.render();CT.tools()}}; /* partie reprise avant l'arrivée de son lieu */
    if(n===MORE[MORE.length-1])s.addEventListener('load',()=>{const b=document.querySelector('.vues [data-g="evasion"][aria-pressed="true"]');if(b)b.click()}); /* fiche ouverte pendant le chargement : la compléter */
    document.head.appendChild(s);
  }
}
/* fiche : les vignettes défilent de côté ; garder la place d'un dessin à l'autre et montrer le lieu choisi */
let vx=null;
function vuesLook(){
  const b=document.querySelector('.vues>[data-g="evasion"][aria-pressed="true"]');if(!b){vx=null;return}
  const v=b.parentNode;if(vx!==null)v.scrollLeft=vx;
  const l=b.offsetLeft-v.offsetLeft;if(l<v.scrollLeft||l+b.offsetWidth>v.scrollLeft+v.clientWidth)v.scrollLeft=l-(v.clientWidth-b.offsetWidth)/2;
  vx=v.scrollLeft;v.addEventListener('scroll',()=>{vx=v.scrollLeft},{passive:true});
  if(!v.previousElementSibling||!v.previousElementSibling.classList.contains('esc-nb'))v.insertAdjacentHTML('beforebegin',`<p class="rule esc-nb">${MODES.length} lieux, à faire défiler de côté.</p>`);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',more);else more();
const VUES={}; /* vignettes de la fiche, 96 × 64 (evasion-vignettes.js) */
window.ESC={add,vues:o=>Object.assign(VUES,o),PZ,U,R,C,E,P,W,T,H,B,at,A,SY,star,hash,floor,door,loot,flame,key,gear,bricks,item,win,setFx,snd,say,bad,go,give,lose,look,open,enter,ri,pick,zoom,
  fx:()=>fx&&fx.S===CT.S?fx:null,mix:a=>CT.shuffle(a),grad:t=>CT.sprite(grads(t)),sprite:t=>CT.sprite(t),ct:()=>CT,css:t=>CT.css(t)};

/* ==================== paysage plein écran ====================
   Android et ordinateur : vrai plein écran, orientation verrouillée. L'iPhone n'offre ni l'un ni l'autre aux pages web : l'image est
   tournée d'un quart de tour, et reste droite si le téléphone pivote de lui-même. La mise en page tient à deux classes de <html>,
   esc-ls (paysage) et esc-rot (image tournée), sans effet sur les autres jeux.
   Les pièces sont dessinées sur 360 × 420 : en paysage, wings() prolonge le décor de chaque côté par son reflet, sans les éléments
   à toucher. Une pièce ajoutée n'a donc rien de particulier à prévoir. */
let LS=false,WW=0,HH=0,noFs=false; /* noFs : le joueur a quitté le plein écran, ne pas l'y remettre à chaque toucher */
const root=document.documentElement,box=document.getElementById('app');
const inGame=()=>CT.view==='game'&&box.classList.contains('gm-evasion');
const touch=()=>!!(window.matchMedia&&matchMedia('(any-pointer:coarse)').matches);
const fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
/* échelle de l'image : toute la hauteur, en gardant au moins 140 px de chaque côté */
const scaleL=()=>Math.max(.4,Math.min(HH/420,(WW-280)/360));
function layout(){
  const w=box.clientWidth,h=box.clientHeight,in_=inGame(),rot=!!(in_&&pref.ls&&h>w&&touch()),on=rot||!!(in_&&w>h&&(pref.ls||h<520)),old=LS+'/'+WW+'/'+HH;
  LS=on;WW=rot?h:w;HH=rot?w:h;
  root.classList.toggle('esc-ls',on);root.classList.toggle('esc-rot',rot);
  if(on){
    /* marges de l'encoche, moins ce que la page a déjà laissé libre */
    let p=document.getElementById('esc-safe');if(!p){p=document.createElement('i');p.id='esc-safe';document.body.appendChild(p)}
    const c=getComputedStyle(p),b=box.getBoundingClientRect(),n=(k,free)=>Math.max(0,(parseFloat(c[k])||0)-Math.max(0,free));
    const t=n('paddingTop',b.top),r=n('paddingRight',innerWidth-b.right),d=n('paddingBottom',innerHeight-b.bottom),l=n('paddingLeft',b.left);
    const m=rot?{t:r,r:d,d:l,l:t}:{t,r,d,l},set=(k,v)=>root.style.setProperty('--esc-'+k,Math.round(v)+'px');
    set('w',WW);set('h',HH);set('side',(WW-360*scaleL())/2);for(const k in m)set(k,m[k]);
  }
  if(in_&&CT.S&&old!==LS+'/'+WW+'/'+HH){CT.tools();spec.fit(CT.S);CT.render()}
}
function fsEnter(){
  if(fsOn())return;const f=root.requestFullscreen||root.webkitRequestFullscreen;if(!f)return;
  try{Promise.resolve(f.call(root,{navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}).then(layout)}catch(e){}
}
function fsLeave(){if(fsOn())try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
/* sur téléphone, le plein écran se demande au premier toucher ; sur ordinateur, seulement par le bouton Paysage */
const fsAuto=()=>{if(pref.ls&&!noFs&&touch()&&inGame())fsEnter()};
function wings(){
  const g=CT.board.querySelector('.esc-room');if(!g)return;
  const c=g.cloneNode(true);c.removeAttribute('class');c.removeAttribute('style');
  /* seul le décor se prolonge : tout ce qui précède le premier élément à toucher, puis les bandes et voiles de toute la largeur */
  let seen=false;for(const e of[...c.children]){if(e.matches('[data-h]')||e.querySelector('[data-h]'))seen=true;if(seen&&!(e.getAttribute('width')==='360'||e.querySelector('[width="360"]')||/^M0 .*H360|L360 /.test(e.getAttribute('d')||'')))e.remove()}
  /* une seule lune, un seul soleil : les disques du ciel et leur halo ne se reflètent pas, ni ce qui porte la classe esc-seul */
  const sky=[...c.children].filter(e=>e.tagName==='circle'&&+e.getAttribute('r')>=14&&+e.getAttribute('r')<=30),at_=e=>e.getAttribute('cx')+' '+e.getAttribute('cy'),no=new Set(sky.map(at_));
  for(const e of[...c.children])if(e.tagName==='circle'&&no.has(at_(e))&&+e.getAttribute('r')>=14)e.remove();
  for(const e of c.querySelectorAll('[data-h],text,.esc-seul'))e.remove();
  for(const x of[1,719])/* 1 : léger recouvrement, sinon un trait fin paraît à la jonction */{const a=document.createElementNS('http://www.w3.org/2000/svg','g');a.setAttribute('class','esc-ail');a.setAttribute('transform',`matrix(-1 0 0 1 ${x} 0)`);a.append(...c.cloneNode(true).childNodes);g.before(a)}
}

/* ==================== jeu ==================== */
const spec={
  name:'Évasion',alias:'Escape game',fam:'aventure',ord:1,pal:'ochre',noun:'partie',
  modeArt:k=>VUES[k]||'',modeLabel:'Lieu',
  modes:MODES,recKey:(d,o)=>`evasion-${d}${o&&o.mode&&o.mode!=='manoir'?'.'+o.mode:''}`,
  rule:'Choisissez un lieu, fouillez ses pièces, résolvez ses énigmes et trouvez la sortie.',
  rules:`<ul><li>Chaque lieu a son histoire, ses pièces à débloquer et ses propres énigmes. Au Manoir, la grande porte du hall attend ses rouages, cachés dans la maison.</li><li>Touchez ce que vous voyez pour l’examiner. Une porte ouverte mène à la pièce voisine.</li><li>Les objets trouvés sont rangés à droite de l’image, ou dessous en portrait. Pour en utiliser un, touchez-le, puis touchez l’endroit où il sert. Deux objets peuvent aussi aller ensemble.</li><li>Codes, heures et combinaisons changent à chaque partie : une réponse déjà connue ne servira pas deux fois.</li></ul>
    <p>Le pourcentage affiché en haut, et la fine barre dorée, disent où vous en êtes de l’évasion.</p>
    <p>Le Plan montre les étages et permet d’aller d’un coup dans une pièce ouverte. Le Carnet garde les indices que vous avez lus. L’Indice commence par une piste vague, puis se précise ; il peut aussi faire l’étape à votre place.</p>
    <p>Le jeu s’affiche en paysage, plein écran : tournez le téléphone vers la gauche. Le bouton Portrait revient à l’image debout.</p>
    <p>Au Manoir, le niveau change le nombre de pièces : quatre en Facile, sept en Expert. Dans les autres lieux, les cinq pièces sont toujours là, et le niveau rend les énigmes plus longues et les indices moins directs.</p>`,
  labelName:'Tableaux',label:(d,o)=>{const L=LV[d]||0,c=SCN[o&&o.mode]||SCN.manoir;return String(c.house(L).length)},
  winTitle:S=>SC(S).win,histMax:30,toolsLive:true,snapKeys:['st'],
  vignette:`<defs><linearGradient id="v-evasion-m" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f6a66"/><stop offset="1" stop-color="#0f2726"/></linearGradient><linearGradient id="v-evasion-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b3743f"/><stop offset="1" stop-color="#5a3216"/></linearGradient><linearGradient id="v-evasion-l" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#fff0c0"/><stop offset="1" stop-color="#c07f22"/></linearGradient><linearGradient id="v-evasion-j" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff6d0"/><stop offset="1" stop-color="#ffb860"/></linearGradient><radialGradient id="v-evasion-g"><stop stop-color="#ffe2a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>
<rect width="96" height="96" fill="url(#v-evasion-m)"/><path d="M8 0h9v96H8zM30 0h9v96h-9zM74 0h9v96h-9z" fill="#fff" opacity=".05"/><rect y="78" width="96" height="18" fill="#3a2212"/><path d="M30 96 40 78h30l22 18z" fill="#ffcf80" opacity=".5"/>
<path d="M22 82V40Q22 10 48 10t26 30v42z" fill="#3c200e"/><path d="M28 82V41Q28 16 48 16t20 25v41z" fill="url(#v-evasion-j)"/><circle cx="58" cy="48" r="34" fill="url(#v-evasion-g)"/>
<path d="M28 82V41Q28 16 48 16l4 1v69z" fill="url(#v-evasion-b)"/><path d="M33 74V54h13v22zM33 48V40q0-14 13-17v25z" fill="none" stroke="#3c200e" stroke-width="1.600"/>
<g transform="translate(61 60)"><path d="${gearD(21,12)}" fill="url(#v-evasion-l)" stroke="#5a3508" stroke-width="1.400"/><circle r="11.500" fill="#5a3508" opacity=".45"/><circle cy="-2.500" r="4.200" fill="#22120a"/><path d="M-2.200 0h4.400l2.400 9h-9.200z" fill="#22120a"/></g>
<g transform="translate(27 76) rotate(-24)"><circle r="6" fill="none" stroke="#ffd36b" stroke-width="3.600"/><path d="M6 0h20M20 0v6M25 0v7" fill="none" stroke="#ffd36b" stroke-width="3.600" stroke-linecap="round"/></g>`,
  glyph:'<g fill="none" stroke="#fff" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M12 42V18a12 12 0 0 1 24 0v24z"/><path d="M6 42h36"/></g><circle cx="24" cy="24" r="4" fill="#fff"/><path d="M22 26h4l2 9h-8z" fill="#fff"/>',
  setup(ct){
    CT=ct;ct.css(CSS);
    /* la taille est relue sur la page elle-même, à chaque changement réel : pendant une rotation, l'iPhone annonce d'abord l'ancienne */
    new MutationObserver(vuesLook).observe(document.getElementById('sheet'),{childList:true});
    new ResizeObserver(()=>{if(inGame()||LS)layout()}).observe(box);
    new MutationObserver(()=>{if(inGame())layout();else if(LS){fsLeave();layout();root.classList.remove('esc-lit')}}).observe(box,{attributes:true,attributeFilter:['class']});
    for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{if(!inGame())return;if(!fsOn())noFs=true;layout()});
    ct.sprite(DEFS+`<symbol id="esc-plan" viewBox="0 0 24 24"><path d="M3.500 11 12 4l8.500 7v9h-17z"/><path d="M3.500 14.500h17M12 14.500V20M12 4v7"/></symbol><symbol id="esc-carnet" viewBox="0 0 24 24"><rect x="5" y="3.500" width="14" height="17" rx="2"/><path d="M8.500 3.500v17M12 8.500h4M12 12h4"/></symbol>
<symbol id="esc-land" viewBox="0 0 24 24"><rect x="2.500" y="6.500" width="19" height="11" rx="2"/><path d="M18.500 11v2"/></symbol><symbol id="esc-port" viewBox="0 0 24 24"><rect x="6.500" y="2.500" width="11" height="19" rx="2"/><path d="M11 18.500h2"/></symbol><symbol id="esc-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol><symbol id="esc-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>`);
  },
  /* le lieu n'est connu qu'à init (réglages de la fiche) : le tirage s'y fait, une seule fois par partie */
  gen:d=>({d}),
  init(p,d,o){
    if(!p.sc){const k=o&&SCN[o.mode]?o.mode:'manoir';Object.assign(p,SCN[k].gen(d));p.sc=k}
    const c=SCN[p.sc];return{st:{f:{},inv:[],ax:[]},v:Object.assign({r:c.first,z:null,sel:null,msg:c.start,n:[]},c.init(p))};
  },
  resumed(){noFs=false;layout();fsAuto()},
  fit(S){
    if(LS){CT.board.style.cssText=`width:${WW}px;height:${HH}px`;return}
    const k=Math.max(.5,Math.min((CT.stage.clientWidth-20)/360,(CT.stage.clientHeight-14)/420,1.7));
    CT.board.style.cssText=`width:${Math.floor(360*k)}px;height:${Math.floor(420*k)}px`;
  },
  render(S){
    if(S.p.sc&&!SCN[S.p.sc]){CT.board.className='esc';CT.board.innerHTML='';return} /* lieu pas encore chargé */
    const {v,st}=S,c=SC(S),pp=c.papers[v.z];CT.board.className='esc';
    const k=LS?scaleL():1,w=LS?WW/k:360,H0=LS?HH/k:420,x0=180-w/2;
    let h=`<svg viewBox="${x0.toFixed(1)} ${(210-H0/2).toFixed(1)} ${w.toFixed(1)} ${H0.toFixed(1)}"><g ${A('*entree','esc-in')}${LS?' clip-path="url(#esc-cadre)"':''}><g class="esc-room">${c.rooms[v.r](S)}</g>`;
    if(LS)h+=`<g pointer-events="none">${R(-720,0,720,420,U('ailG'))}${R(360,0,720,420,U('ailD'))}</g>`;
    h+=`<rect x="${x0.toFixed(1)}" width="${w.toFixed(1)}" height="420" fill="${U('vig')}" pointer-events="none"/></g>`;
    if(v.z&&!pp&&c.zooms[v.z])h+=c.zooms[v.z](S);
    if(st.f.sortie)h+=`<g ${A('sortie','esc-white')}>${R(-720,-420,1800,1260,'#fff3d8',0,'opacity=".86"')}${T(180,205,c.out,36,'#6a3f10','font-weight="600"')}</g>`;
    h+='</svg>';
    if(pp){const [t,b]=pp(S);h+=`<div class="esc-pap" data-h="x"><div><h4>${t}</h4>${b}</div></div>`}
    CT.board.innerHTML=h;if(LS)wings();root.classList.toggle('esc-lit',!!(LS&&pp));
    const n=pct(S),old=bar0.S===S?bar0.n:n;bar0.S=S;bar0.n=n;
    CT.board.insertAdjacentHTML('beforeend',`<i class="esc-av" role="progressbar" aria-label="Avancement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" style="--a:${old/100};--b:${n/100}"></i>`);
    CT.sub(LS?`${n} % · ${c.room[v.r]}`:`${n} % · ${c.room[v.r]} · ${CT.LL(spec,S.diff)}`);
  },
  tools(S,{hint}){
    if(S.p.sc&&!SCN[S.p.sc])return'<p class="esc-msg">Ouverture du lieu…</p>';
    const {st,v}=S,{names:NAMES,item}=SC(S),n=Math.max(6,st.inv.length),got=fx&&fx.S===S&&Date.now()-fx.t<500&&fx.g;
    return `<p class="esc-msg" aria-live="polite">${v.msg}</p><div class="esc-inv" style="--c:${n}">${st.inv.map((k,i)=>`<button data-act="g" data-x="obj-${k}" aria-pressed="${v.sel===k}" aria-label="${NAMES[k]}"${got&&i===st.inv.length-1?' class="esc-new"':''}><svg viewBox="-20 -20 40 40" aria-hidden="true">${item(k)}</svg></button>`).join('')}${'<i></i>'.repeat(n-st.inv.length)}</div>
      <div class="trow t5">${CT.gb('plan','esc-plan','Plan')}${CT.gb('carnet','esc-carnet','Carnet')}${CT.gb('son',pref.son?'esc-son':'esc-muet',pref.son?'Son':'Muet')}${CT.gb('ls',pref.ls?'esc-port':'esc-land',pref.ls?'Portrait':'Paysage')}${hint}</div>`;
  },
  act(S,x){
    audio();
    if(x==='son'){pref.son=pref.son?0:1;savePref();audio();CT.tools();return}
    if(x==='ls'){pref.ls=pref.ls?0:1;savePref();noFs=false;if(pref.ls)fsEnter();else fsLeave();layout();CT.tools();return}
    if(S.done)return;fsAuto();
    if(x==='plan'){plan(S);return}
    if(x==='carnet'){book(S);return}
    if(x.startsWith('aller-')){CT.closeSheet();enter(x.slice(6))}
    else if(x.startsWith('obj-')){
      const k=x.slice(4),v=S.v,u=v.sel,{names:NAMES,combo}=SC(S),both=u&&u!==k?combo(u,k):null;
      if(!S.st.inv.includes(k))return;
      if(u===k){v.sel=null;say(`Vous rangez l’objet : ${NAMES[k].toLowerCase()}.`)}
      else if(both){const {r,z}=v;go(both);v.r=r;v.z=z}
      else{v.sel=k;say(`${NAMES[k]} en main. Touchez l’endroit où l’utiliser.`);snd('tap')}
    }else return;
    CT.render();CT.save();CT.check();
  },
  down(S,e){const t=e.target.closest&&e.target.closest('[data-h]');pt=t?t.dataset.h:null},
  up(S,e,cancel){
    const h=pt;pt=null;if(cancel||!h)return;
    const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('[data-h]');if(!t||t.dataset.h!==h||!CT.board.contains(t))return;
    audio();fsAuto();act(S,h);
  },
  key(S,e){if(e.key==='Escape'&&S.v.z&&!S.done){act(S,'x');e.preventDefault()}},
  won:S=>!!S.st.f.sortie,
  explain(S){
    const q=next(S);if(!q)return null;
    const WHERE=SC(S).where,sel=[q.h,q.k.startsWith('p_')&&S.p.ax?'ax-'+S.p.ax.indexOf(q.k.slice(2)):'',q.k==='com'?'et-obs':'',q.k==='levier'?'levier':''].filter(Boolean).map(h=>`[data-h="${h}"]`).join(',');
    /* texte relu à l'affichage : les pistes qui partent des réglages en cours restent justes */
    const steps=val(q.s,S).map((t0,i)=>({get text(){return val(q.s,S)[i]||t0},...(i&&sel?{selFocus:sel}:{})}));
    if(q.r&&q.r!==S.v.r)steps.unshift({text:`Rien à faire dans cette pièce pour l’instant. Allez voir ${WHERE[q.r]}.`});
    return{steps,apply:()=>go(q.k),label:'Faire l’étape'};
  }
};
(window.CTQ=window.CTQ||[]).push(['evasion',spec]);
})();
