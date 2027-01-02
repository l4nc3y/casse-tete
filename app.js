/* Casse-tête : moteur commun (accueil en tuiles, fiche, état de partie, outils, historique, records).
   Les jeux sont dans jeux/*.js. Fichier commun aux deux versions (claude.ai et GitHub Pages).
   Les jeux d'arcade courts passent par un socle, arcade.js, qui a son propre contrat en tête de fichier.

   ===== Contrat d'un jeu =====
   Un fichier de jeu s'enregistre ainsi, sans rien utiliser de CT au chargement :
     (window.CTQ=window.CTQ||[]).push(['cle',(()=>{ let CT; ... return {setup(ct){CT=ct; ...}, ...}; })()]);
   setup(ct) est appelé une fois à l'enregistrement : y garder ct, y appeler ct.css(...) et ct.sprite(...).

   Champs de la spec (S = état de la partie, toujours passé en premier argument) :
     name, alias, rule (une phrase), rules (HTML <ul>…</ul><p>…</p>), glyph (contenu SVG, viewBox 0 0 48 48, blanc sur la couleur),
     vignette (contenu SVG, viewBox 0 0 96 96, scène en couleurs de l'accueil et de la fiche ; identifiants de dégradés préfixés v-<jeu>-)
     fam : 'grilles' | 'cartes' | 'duel' | 'petits' | 'lettres' | 'aventure' | 'arcade' ; ord : rang dans la famille ; pal : forest basalt brick ochre plum sea slate moss
     levels : [[clé,libellé],…] (défaut : facile, moyen, difficile, expert) ; label(d) : taille affichée dans la fiche ; labelName (défaut 'Grille')
     noun : 'grille' | 'partie' (défaut : 'grille' si kind, sinon 'partie') ; versus : true pour un duel (victoires et défaites, pas de record de temps)
     modes : [[clé,libellé,phrase],…] et opts : [{k,n,v:[[valeur,libellé],…],if(o),main}] : modes et réglages proposés sur la fiche (facultatif) ;
       la première valeur est celle par défaut, main affiche le réglage hors du volet « Réglages ». Le choix est gardé dans S.opt et passé à
       init(p,d,opt) et label(d,opt). recKey(d,opt) : clé de record ; recNote(d,opt) : précision après « Record » ; noWin(opt) : mode sans victoire
     winTitle, loseTitle : texte ou fonction de S
     direct : true pour un jeu qui a son propre accueil : la tuile l'ouvre sans fiche, rien n'est repris ensuite ; il signale
       ses scores avec CT.mark(score)
     tally(n) : texte de la tuile à la place de « Record n » (facultatif)
     unit : unité ajoutée au score, par exemple ' m' (facultatif)
     score(S) → nombre : le record est alors le meilleur score, gagné ou perdu, au lieu du meilleur temps (facultatif)
     art() : SVG d'illustration de la fiche, pour un jeu sans vignette (facultatif)
     gen(d) → p : partie générée (objet JSON pur : tableaux ordinaires, jamais de tableau typé), ou null
     init(p,d) → champs ajoutés à S (défaut : m et notes de p.n×p.n cases, pen, notesMode, sel)
     kind : 'mark' (deux marques au doigt, glisser), 'digit' (pavé de chiffres, notes), 'cycle' (toucher fait tourner 0,1,2) ou absent (jeu libre)
     render(S) : dessine CT.board (className, innerHTML) et appelle CT.sub(texte) pour le sous-titre
     fit(S,W,H) : fixe CT.cs et le style du plateau pour la place W×H (défaut selon kind)
     tools(S,{undo,hint}) → HTML des outils (jeu libre) ; toolsLive : true pour redessiner les outils à chaque render
     down(S,e) / move(S,e) / up(S,e) : gestes sur le plateau (jeu libre) ; CT.cellAt(e) donne la case [data-i] sous le doigt
     act(S,nom,bouton) : boutons data-act="g" data-x="nom" des outils
     key(S,e) : clavier (facultatif)
     won(S) → booléen, ou result(S) → 'win' | 'lose' | 'draw' | null ; finish(S,res) : nettoyage à la fin
     explain(S) → aide graduée (voir « aide graduée » plus bas) : {steps:[{text,zone,focus,selZone,selFocus},…], apply(S), label} ou null.
       Étape 1 : où regarder et quelle règle appliquer, sans la réponse ; étape 2 (et 3) : plus précis (la case, le raisonnement) ;
       apply : joue le coup comme hint. Ordre conseillé : d'abord les erreurs du joueur (CT.wrongHint), puis la déduction la plus simple.
     hint(S) → joue un coup utile : index de case à faire clignoter, true (fait) ou -1 / false (rien). Sans explain, l'indice le joue
       directement ; sans hint ni explain : pas de bouton Indice
     snapKeys : champs de S sauvés par CT.snap() pour Annuler (défaut ['st'])
   Jeux à marques : pens [[symbole,libellé],[symbole,libellé]], locked(S,c), counters (compteurs de ligne et colonne), toolsTop(S), afterTools(S) ; p.sol (0/1) sert à l'indice
   Jeux à chiffres : max, cellMax(S,c), peers(S,c), zone(S,c), bad(S,vals) → Set, cellExtra(S,c) → HTML ajouté dans la case ; p.n, p.reg, p.col, p.giv, p.sol
   Outils du moteur : CT.sub, CT.render, CT.tools, CT.save, CT.check, CT.end(res), CT.snap, CT.pushHist, CT.capture(e), CT.cellAt(e),
     CT.sheet(html,cls), CT.closeSheet, CT.blocked(texte), CT.tb(act,icône,libellé), CT.gb(nom,icône,libellé,actif), CT.cs, CT.flash, CT.busy, CT.S,
     CT.digitPut(S,c[,v]), CT.markPut(S,c[,v]) (posent la solution, annulables, renvoient c), CT.wrongHint(S,cases,fix), CT.cellName(S,c),
     CT.rowCells(S,r), CT.colCells(S,k), CT.closeHint,
     CT.cdRun(M,vals,rang) et CT.cdExplain(S,M,rang) (jeux à chiffres : résolution par déductions, sans essai ; voir « déductions à la main »),
     CT.mkRun(K,rang,suite) et CT.mkExplain(S,K,suite) (même chose pour les jeux à marques),
     CT.board, CT.stage, CT.range, CT.shuffle, CT.pop, CT.fmt, CT.ic, CT.pic, CT.nb(n), CT.nbr(w,h), CT.regsOf, CT.colorRegions, CT.regConnected, CT.regSvg */
(()=>{
'use strict';
const CT=window.CT={};
const $=s=>document.querySelector(s);
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const pad2=x=>String(x).padStart(2,'0');
const nf=n=>String(Math.round(n||0)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f'); /* 12 500 */
const fmt=s=>{s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h}:${pad2(m)}:${pad2(s%60)}`:`${m}:${pad2(s%60)}`};
const ic=id=>`<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
const pic=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const DIFFS=[['facile','Facile'],['moyen','Moyen'],['difficile','Difficile'],['expert','Expert']];
const FAMS=[['grilles','Grilles logiques'],['cartes','Cartes et tuiles'],['duel','Contre l’ordinateur'],['petits','Petits jeux'],['lettres','Jeux de lettres'],['aventure','Aventure'],['arcade','Arcade']];

/* ---------- gabarit ---------- */
const UI=`<symbol id="u-back" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></symbol>
<symbol id="u-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/></symbol>
<symbol id="u-undo" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></symbol>
<symbol id="u-bulb" viewBox="0 0 24 24"><path d="M9 18h6M10 21.5h4"/><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.5.4.8 1 .8 1.7h6c0-.7.3-1.3.8-1.7A6.5 6.5 0 0 0 12 2.5z"/></symbol>
<symbol id="u-pencil" viewBox="0 0 24 24"><path d="M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></symbol>
<symbol id="u-erase" viewBox="0 0 24 24"><path d="M5 15.5 14.5 6a2 2 0 0 1 2.8 0l2.7 2.7a2 2 0 0 1 0 2.8L11.5 20H9.5z"/><path d="M9 11.5l5.5 5.5M12 20h8"/></symbol>
<symbol id="u-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></symbol>
<symbol id="u-new" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></symbol>
<symbol id="u-restart" viewBox="0 0 24 24"><path d="M4 13a8 8 0 1 0 2.3-5.7L4 9.5"/><path d="M4 4v5.5h5.5"/></symbol>
<symbol id="u-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17" r=".7" fill="currentColor"/></symbol>
<symbol id="u-hypo" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-dasharray="2.6 2.8"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.6"/><circle cx="12" cy="17" r=".7" fill="currentColor"/></symbol>
<symbol id="u-flag" viewBox="0 0 24 24"><path d="M6 21V4"/><path d="M6 4.5h11l-2.5 4 2.5 4H6" fill="currentColor"/></symbol>
<symbol id="u-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
<symbol id="u-stack" viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="16" rx="2.5"/><path d="M9 9h6M9 13h6"/></symbol>`;
const root=document.getElementById('app');
root.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs id="sprites">${UI}</defs></svg>
<section id="home" class="view home"><div class="wrap gut">
  <header class="htop"><div><h1>Casse-tête</h1><p class="lead" id="lead"></p></div><div class="tot" id="tot"></div></header>
  <div id="games"></div>
  <p class="foot" id="foot">Parties en cours et records restent enregistrés sur cet appareil.</p>
</div></section>
<section id="game" class="view game" hidden>
  <header class="gbar gut">
    <button class="ib" data-act="home" aria-label="Retour à l’accueil">${ic('u-back')}</button>
    <div><div class="gt" id="gtitle"></div><div class="gs" id="gsub"></div></div>
    <div class="timer" id="timer" aria-label="Temps">0:00</div>
    <button class="ib" data-act="menu" aria-label="Menu">${ic('u-more')}</button>
  </header>
  <div class="stage" id="stage"><div id="board"></div><div class="gen" id="gen" hidden><div><div class="spin"></div>Préparation de la partie…</div></div></div>
  <div class="hintbar gut" id="hintbar" hidden aria-live="polite"></div>
  <div class="tools gut" id="tools"></div>
</section>
<div class="shw" id="sheet" hidden></div>`;
const home=$('#home'),game=$('#game'),board=$('#board'),stage=$('#stage'),tools=$('#tools'),shw=$('#sheet'),hbar=$('#hintbar');
const css=t=>{const s=document.createElement('style');s.textContent=t;(document.head||document.documentElement).appendChild(s)};
const sprite=t=>$('#sprites').insertAdjacentHTML('beforeend',t);

/* ---------- stockage ---------- */
const STORE='casse-tete.v1';
let db={pref:{},best:{},hi:{},wins:{},loss:{},draw:{},cur:{},opt:{}};
function loadDb(){try{const t=localStorage.getItem(STORE);if(t){const d=JSON.parse(t);db={pref:d.pref||{},best:d.best||{},hi:d.hi||{},wins:d.wins||{},loss:d.loss||{},draw:d.draw||{},cur:d.cur||{},opt:d.opt||{}}}}catch(e){}}
function saveDb(){try{localStorage.setItem(STORE,JSON.stringify(db))}catch(e){}}

/* ---------- voisinages et zones ---------- */
const NBC={};
function nbr(w,h){
  const key=w+'x'+h;if(NBC[key])return NBC[key];
  const o=[],a=[];
  for(let c=0;c<w*h;c++){
    const r=c/w|0,k=c%w,oo=[],aa=[];
    for(let dr=-1;dr<=1;dr++)for(let dk=-1;dk<=1;dk++){
      if(!dr&&!dk)continue;const rr=r+dr,kk=k+dk;
      if(rr<0||rr>=h||kk<0||kk>=w)continue;
      aa.push(rr*w+kk);if(!dr||!dk)oo.push(rr*w+kk);
    }
    o.push(oo);a.push(aa);
  }
  return NBC[key]={o,a};
}
const nb=n=>nbr(n,n);
function regsOf(reg){const regs=[];reg.forEach((r,c)=>{(regs[r]||(regs[r]=[])).push(c)});return regs}
function colorRegions(n,reg,regs){
  const O=nb(n).o,col=new Array(regs.length).fill(-1);
  const order=range(regs.length).sort((a,b)=>regs[b].length-regs[a].length);
  for(const id of order){
    const u=new Set();
    for(const c of regs[id])for(const y of O[c]){const j=reg[y];if(j!==id&&col[j]>=0)u.add(col[j])}
    let k=0;while(u.has(k))k++;col[id]=k%5;
  }
  return col;
}
function regConnected(n,reg,R){
  const O=nb(n).o,cells=[];reg.forEach((x,c)=>{if(x===R)cells.push(c)});
  if(!cells.length)return false;
  const seen=new Set([cells[0]]),q=[cells[0]];
  for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(reg[y]===R&&!seen.has(y)){seen.add(y);q.push(y)}
  return seen.size===cells.length;
}
/* bordures épaisses entre zones, pour un plateau .tect de n×n cases de CS px séparées de 1 px */
function regSvg(n,reg){
  const st=CS+1,W=n*CS+n-1;let d='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n;
    if(k<n-1&&reg[c]!==reg[c+1]){const x=(k+1)*st-.5;d+=`M${x} ${r*st-1}V${(r+1)*st}`}
    if(r<n-1&&reg[c]!==reg[c+n]){const y=(r+1)*st-.5;d+=`M${k*st-1} ${y}H${(k+1)*st}`}
  }
  return `<svg class="ov" viewBox="0 0 ${W} ${W}" aria-hidden="true"><path d="${d}" stroke="#000" stroke-opacity=".2" stroke-width="3" transform="translate(0 1.4)" stroke-linecap="square" fill="none"/><path d="${d}" stroke="var(--rline)" stroke-width="2.6" stroke-linecap="square" fill="none"/></svg>`;
}

/* ---------- textures du décor : dessinées une fois, en transparence, posées par le CSS sur n'importe quelle couleur (--tx-*) ---------- */
let texOk=false;
function textures(){
  if(texOk)return;texOk=true;
  try{
    /* bruit lissé périodique : gx × gy mailles sur une image w × h */
    const noise=(w,h,gx,gy)=>{
      const g=Array.from({length:gx*gy},Math.random),s=t=>t*t*(3-2*t),o=new Float32Array(w*h);
      for(let y=0;y<h;y++){const fy=y/h*gy,j=fy|0,v=s(fy-j),j2=(j+1)%gy;for(let x=0;x<w;x++){const fx=x/w*gx,i=fx|0,u=s(fx-i),i2=(i+1)%gx;
        o[y*w+x]=(g[j*gx+i]*(1-u)+g[j*gx+i2]*u)*(1-v)+(g[j2*gx+i]*(1-u)+g[j2*gx+i2]*u)*v}}
      return o;
    };
    /* f(x,y,i) entre −1 (ombre) et 1 (lumière) */
    const make=(name,w,h,f)=>{
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);
      for(let i=0;i<w*h;i++){const v=f(i%w,i/w|0,i),k=v>0?255:0;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=k;d.data[i*4+3]=Math.min(255,Math.abs(v)*255)}
      x.putImageData(d,0,0);document.documentElement.style.setProperty('--tx-'+name,`url(${c.toDataURL()}) 0 0/${w/2}px ${h/2}px`);
    };
    const r=()=>Math.random()*2-1;
    make('grain',160,160,()=>r()*.055);
    const p1=noise(192,192,24,24),p2=noise(192,192,96,96);
    make('papier',192,192,(x,y,i)=>(p1[i]-.5)*.05+(p2[i]-.5)*.07+r()*.02);
    const f1=noise(192,192,64,64),f2=noise(192,192,12,12);
    make('feutre',192,192,(x,y,i)=>(f1[i]-.5)*.16+(f2[i]-.5)*.05+r()*.07);
    const w1=noise(512,256,4,64),w2=noise(512,256,8,128),w3=noise(512,256,3,6);
    make('bois',512,256,(x,y,i)=>{const a=Math.sin((w3[i]*5+y*14/256)*Math.PI*2);return(w1[i]-.5)*.24+(w2[i]-.5)*.2+a*.035-(w2[i]>.86?.1:0)});
  }catch(e){}
}

/* ---------- registre des jeux ---------- */
const GAMES={};
let booted=false;
function add(key,spec){
  if(!key||!spec||GAMES[key])return;
  spec.id=key;
  try{spec.setup&&spec.setup(CT)}catch(e){console.error('Casse-tête : jeu '+key,e);return}
  if(spec.kind==='digit'){spec.render=spec.render||renderDigits;spec.won=spec.won||digitWon;if(spec.hint===undefined)spec.hint=digitHint}
  if(spec.kind==='mark'){spec.locked=spec.locked||(()=>false);if(spec.hint===undefined)spec.hint=markHint}
  GAMES[key]=spec;
  if(booted&&view==='home')renderHome();
}
const levels=G=>G.levels||DIFFS;
const LL=(G,d)=>{const l=levels(G).find(x=>x[0]===d);return l?l[1]:d};
const noun=G=>G.noun||(G.kind?'grille':'partie');
const pref=g=>{const G=GAMES[g],lv=levels(G),p=db.pref[g];return lv.some(x=>x[0]===p)?p:(lv[1]||lv[0])[0]};

/* modes et réglages choisis pour un jeu (valeurs inconnues ramenées à la première) */
const okv=(l,v)=>l.some(x=>x[0]===v)?v:l[0][0];
function curOpt(g){
  const G=GAMES[g];if(!G.modes&&!G.opts)return undefined;
  const p=db.opt[g]||{},o={};if(G.modes)o.mode=okv(G.modes,p.mode);for(const q of G.opts||[])o[q.k]=okv(q.v,p[q.k]);
  return o;
}
const recK=(g,d,o)=>GAMES[g].recKey?GAMES[g].recKey(d,o):g+'-'+d;
const modeName=(G,o)=>{const m=G.modes&&o&&G.modes.find(x=>x[0]===o.mode);return m?m[1]:''};
const txt=(v,S)=>typeof v==='function'?v(S):v;
let optsOpen=false;
const seg=(act,k,v,cur,g,n,name,cls='')=>`<div class="seg${cls}" style="--nl:${n}" role="group" aria-label="${name}">${v.map(([x,l])=>`<button data-act="${act}" data-g="${g}" data-k="${k}" data-v="${x}" aria-pressed="${x===cur}">${l}</button>`).join('')}</div>`;
/* feuille redessinée sur place après un réglage : même défilement, sans animation */
function again(g){
  const y=$('#sheet .sheet')?$('#sheet .sheet').scrollTop:0;if(view==='game')menuSheet();else fiche(g);
  const n=$('#sheet .sheet');if(n){n.style.animation='none';n.scrollTop=y}
}
/* choix du mode et des réglages, sur la fiche et dans le menu */
function modesHtml(g){
  const G=GAMES[g],o=curOpt(g);if(!o)return '';
  const vis=(G.opts||[]).filter(q=>!q.if||q.if(o)),row=q=>`<div class="optr"><span class="lab">${q.n}</span>${seg('opt',q.k,q.v,o[q.k],g,q.v.length,q.n)}</div>`;
  const main=vis.filter(q=>q.main),more=vis.filter(q=>!q.main),m=G.modes&&G.modes.find(x=>x[0]===o.mode),ch=more.filter(q=>o[q.k]!==q.v[0][0]).length;
  /* modeArt(clé) : dessin 96 × 64 d'un mode ; les modes se choisissent alors par vignettes, cochées une fois gagnées */
  const won=k=>levels(G).filter(([d])=>db.wins[recK(g,d,{...o,mode:k})]).map(l=>l[1]),wl=G.modeArt?won(o.mode):[];
  const pics=()=>`<div class="vues" role="group" aria-label="${G.modeLabel||'Mode'}">${G.modes.map(([k,n])=>{const w=won(k).length;return `<button data-act="opt" data-g="${g}" data-k="mode" data-v="${k}" aria-pressed="${k===o.mode}"><span class="vue"><svg viewBox="0 0 96 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${G.modeArt(k)}</svg>${w?`<i class="vok" role="img" aria-label="Terminé">${ic('u-check')}</i>`:''}</span><span class="vn">${n}</span></button>`}).join('')}</div>`;
  return (G.modes?`${G.modeArt?pics():seg('opt','mode',G.modes,o.mode,g,G.modes.length===4||G.modes.length===2?2:3,'Mode',' modes'+(G.modes.length===5?' m5':''))}${wl.length?`<p class="rule"><b>Terminé</b> en niveau ${wl.join(', ').toLowerCase()}.</p>`:''}${m&&m[2]?`<p class="rule">${m[2]}</p>`:''}`:'')+main.map(row).join('')
    +(more.length?`<button class="optb" data-act="opts" data-g="${g}" aria-expanded="${optsOpen}">Réglages${ch?` <b>${ch} modifié${ch>1?'s':''}</b>`:''}<svg class="ic" aria-hidden="true"><use href="#u-back"/></svg></button>${optsOpen?more.map(row).join(''):''}`:'');
}

/* ---------- état de partie ---------- */
let S=null,view='home',tStart=0,busy=false,CS=40,flashC=-1,drag=null,sheetOk=null;
const curEl=()=>S?S.el+(tStart?(Date.now()-tStart)/1000:0):0;
function pause(){if(S&&tStart){S.el+=(Date.now()-tStart)/1000;tStart=0}}
function resume(){if(S&&!S.done&&view==='game'&&!busy&&!tStart&&!document.hidden)tStart=Date.now()}
function save(){if(!S)return;if(tStart){const now=Date.now();S.el+=(now-tStart)/1000;tStart=now}if(!S.done&&!GAMES[S.g].direct)db.cur[S.g]=S;saveDb()}
/* score d'un jeu « direct » : record et nombre de parties, sans passer par end() */
function mark(v){if(!S)return;const k=recK(S.g,S.diff,S.opt);if(v>(db.hi[k]||0))db.hi[k]=v;db.loss[k]=(db.loss[k]||0)+1;saveDb()}
function tick(){if(view==='game'&&S)$('#timer').textContent=fmt(curEl())}
function pushHist(g){const G=GAMES[S.g];S.hist.push(g);if(S.hist.length>(G.histMax||(g&&g.snap?120:400)))S.hist.shift()}
function snap(){const G=GAMES[S.g],o={};for(const k of G.snapKeys||['st'])o[k]=S[k];pushHist({snap:JSON.stringify(o)})}
const hasProgress=st=>!!(st&&st.hist&&st.hist.length);
const sub=t=>{$('#gsub').textContent=t};
function initState(G,p,d,o){
  if(G.init)return G.init(p,d,o);
  const N=p.n*p.n;
  return{m:new Array(N).fill(0),notes:new Array(N).fill(0),pen:1,notesMode:false,sel:G.kind==='digit'&&p.giv?p.giv.findIndex(v=>!v):-1};
}

function newGame(g,d){
  closeSheet();pause();
  const G=GAMES[g];if(!G)return;
  S=null;busy=true;showGame(g);
  board.className='';board.removeAttribute('style');board.innerHTML='';tools.innerHTML='';
  $('#gtitle').textContent=G.name;sub(LL(G,d)+' · préparation…');$('#timer').textContent='0:00';
  $('#gen').hidden=false;
  setTimeout(()=>{
    let p=null;for(let i=0;i<3&&!p;i++){try{p=G.gen(d)}catch(e){console.error(e);p=null}}
    busy=false;$('#gen').hidden=true;
    if(view!=='game'||app.dataset.g!==g)return;
    if(!p){sub('Échec de la préparation, réessayez.');return}
    const o=curOpt(g);
    S=Object.assign({g,diff:d,p,el:0,hints:0,aides:0,hist:[],done:false,result:null},o?{opt:o}:{},initState(G,p,d,o));
    if(!G.direct){db.cur[g]=S;saveDb()}
    enterGame();
  },60);
}
const app=root;
function openGame(st){if(!GAMES[st.g])return;closeSheet();busy=false;$('#gen').hidden=true;S=st;showGame(st.g);enterGame()}
function showGame(g){textures();const G=GAMES[g];view='game';app.className=`pal-${G.pal||'forest'} gm-${g}`;app.dataset.g=g;home.hidden=true;game.hidden=false}
function enterGame(){closeHint();$('#gtitle').textContent=GAMES[S.g].name;renderTools();fit();resume();tick();const G=GAMES[S.g];if(G.resumed)G.resumed(S)}
function goHome(){closeHint();pause();save();view='home';game.hidden=true;home.hidden=false;app.className='';delete app.dataset.g;renderHome()}
function askNew(g,d){
  const cur=db.cur[g],G=GAMES[g];
  if(cur&&!cur.done&&hasProgress(cur))confirmSheet('Abandonner la partie en cours ?',`La partie de ${G.name} en niveau ${LL(G,cur.diff).toLowerCase()}${modeName(G,cur.opt)?` (${modeName(G,cur.opt)})`:''} sera remplacée.`,`Nouvelle ${noun(G)}`,()=>newGame(g,d),`pal-${G.pal}`);
  else newGame(g,d);
}
function restart(){
  if(busy)return; /* l'ordinateur joue : son coup différé viserait la partie remise à zéro */
  const G=GAMES[S.g];
  closeHint();
  Object.assign(S,{el:0,hints:0,aides:0,hist:[],done:false,result:null,hyp:null,hypMode:false},initState(G,S.p,S.diff,S.opt));
  tStart=0;db.cur[S.g]=S;resume();renderTools();fit();save();
  if(G.resumed)G.resumed(S);
}

/* ---------- mise en page du plateau ---------- */
function fit(){
  if(!S||view!=='game')return;
  const G=GAMES[S.g],W=stage.clientWidth-32,H=stage.clientHeight-16;
  if(G.fit)G.fit(S,W,H);
  else{
    const n=S.p.n;
    if(G.counters){
      const gap=n>9?2:3;
      CS=Math.max(14,Math.min(64,Math.floor(Math.min((W-gap*n)/(n+.7),(H-gap*n)/(n+.7)))));
      board.style.cssText=`--n:${n};--cs:${CS}px;--hs:${Math.max(18,Math.round(CS*.7))}px;--gap:${gap}px`;
    }else if(G.kind==='cycle'){
      const gap=n>9?2:3;
      CS=Math.max(18,Math.min(64,Math.floor((Math.min(W,H)-gap*(n-1))/n)));
      board.style.cssText=`--n:${n};--cs:${CS}px;--gap:${gap}px`;
    }else{
      CS=Math.max(20,Math.min(76,Math.floor((Math.min(W,H)-(n-1))/n)));
      board.style.cssText=`--n:${n};--cs:${CS}px`;
    }
  }
  render();
}
const ro=new ResizeObserver(()=>fit());ro.observe(stage);
/* dans un jeu plein cadre, un glissement hors des listes ne doit pas entraîner la page */
/* image couchée par un quart de tour (jeu en paysage sur un téléphone tenu droit) : les curseurs du navigateur s'y perdent.
   Le doigt est suivi ici : dans la longueur il règle le curseur, en travers il fait défiler l'écran. */
let cur=null;const couche=e=>{if(!e||e.type!=='range'||view!=='game')return null;const r=e.getBoundingClientRect();return r.height>r.width*1.5?r:null};
document.addEventListener('touchstart',e=>{if(e.cancelable&&couche(e.target))e.preventDefault()},{passive:false});
document.addEventListener('pointerdown',e=>{const r=couche(e.target);if(!r)return;e.preventDefault();let s=e.target.parentNode;while(s&&s!==document.body&&!(s.scrollHeight>s.clientHeight+1&&/auto|scroll/.test(getComputedStyle(s).overflowY)))s=s.parentNode;cur={e:e.target,id:e.pointerId,x:e.clientX,y:e.clientY,r,s:s===document.body?null:s,t:s&&s.scrollTop,k:0};try{e.target.setPointerCapture(e.pointerId)}catch(_){}},{passive:false});
const regle=y=>{const i=cur.e,a=+i.min||0,b=i.max===''?100:+i.max,p=+i.step||1,v=Math.min(b,Math.max(a,a+Math.round((y-cur.r.top)/cur.r.height*(b-a)/p)*p));if(+i.value!==v){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}};
document.addEventListener('pointermove',e=>{if(!cur||e.pointerId!==cur.id)return;const dx=e.clientX-cur.x,dy=e.clientY-cur.y;if(!cur.k&&Math.hypot(dx,dy)>7)cur.k=Math.abs(dy)>=Math.abs(dx)?1:2;if(cur.k===1)regle(e.clientY);else if(cur.k===2&&cur.s)cur.s.scrollTop=cur.t+dx});
for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>{if(!cur||e.pointerId!==cur.id)return;if(t==='pointerup'&&!cur.k)regle(e.clientY);if(cur.k!==2)cur.e.dispatchEvent(new Event('change',{bubbles:true}));cur=null});
/* un jeu « still » ne laisse pas la page bouger sous le doigt, sauf dans un écran qui a vraiment de quoi défiler */
const glisse=e=>{for(let n=e;n&&n!==document.body&&n.nodeType===1;n=n.parentNode)if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY))return true;return false};
document.addEventListener('touchmove',e=>{if(view==='game'&&S&&GAMES[S.g].still&&e.cancelable&&!e.target.closest('.sheet,input')&&!glisse(e.target))e.preventDefault()},{passive:false});
function render(){
  if(!S)return;const G=GAMES[S.g];
  try{G.render(S)}catch(e){console.error(e)}
  if(G.kind==='digit'||G.toolsLive)renderTools();
  hintMarks();
}

/* ---------- jeux à marques ---------- */
function markApply(c,first){
  if(GAMES[S.g].locked(S,c)||drag.seen.has(c))return;
  drag.seen.add(c);
  const cur=S.m[c];
  if(!first){if(drag.val===1)return;if(drag.val===0&&cur!==drag.from)return;if(drag.val===2&&cur!==0)return}
  if(cur===drag.val)return;
  drag.group.push([c,cur]);S.m[c]=drag.val;render();
}
function fillLine(type,i){
  const G=GAMES[S.g],w=S.p.w||S.p.n,h=S.p.h||S.p.n;
  const cells=(type==='r'?range(w).map(j=>i*w+j):range(h).map(j=>j*w+i)).filter(c=>!G.locked(S,c));
  const grp=[];
  for(const c of cells)if(S.m[c]===0){grp.push([c,0]);S.m[c]=2}
  if(!grp.length)for(const c of cells)if(S.m[c]===2){grp.push([c,2]);S.m[c]=0}
  if(grp.length){pushHist(grp);render();save();check()}
}
function markHint(S){
  const G=GAMES[S.g],sol=S.p.sol,N=sol.length,free=range(N).filter(i=>!G.locked(S,i));
  const wrong=free.filter(i=>(S.m[i]===1&&!sol[i])||(S.m[i]===2&&sol[i]));
  const pk=wrong.length?wrong:free.filter(i=>sol[i]&&S.m[i]!==1);
  if(!pk.length)return -1;
  const c=pk[Math.random()*pk.length|0];
  pushHist([[c,S.m[c]]]);S.m[c]=sol[c]?1:2;
  return c;
}

/* ---------- jeux à chiffres ---------- */
const digVals=S=>S.p.giv.map((v,c)=>v||S.m[c]);
function renderDigits(S){
  const G=GAMES[S.g],{n,reg,giv,col}=S.p,N=n*n,vals=digVals(S),bad=G.bad(S,vals),nine=G.max>6;
  const sel=S.sel>=0&&!S.done?S.sel:-1,zone=sel>=0&&G.zone?G.zone(S,sel):null;
  let h='',filled=0;
  for(let c=0;c<N;c++){
    const r=c/n|0,k=c%n;let cl='cell t'+(col?col[reg[c]]:0),inner='';
    if(giv[c])cl+=' giv';
    else if(S.hyp&&S.hyp[c]&&vals[c])cl+=' hyp';
    if(c===sel)cl+=' sel';else if(zone&&zone.has(c))cl+=' same-r';
    if(bad.has(c))cl+=' bad';
    if(c===flashC)cl+=' flash';
    if(vals[c]){filled++;inner=`<b>${vals[c]}</b>`}
    else if(S.notes[c])inner=`<span class="notes${nine?' n9':''}">`+range(G.max).map(i=>`<i>${S.notes[c]&(1<<(i+1))?i+1:''}</i>`).join('')+'</span>';
    if(G.cellExtra)inner+=G.cellExtra(S,c);
    h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
  }
  h+=regSvg(n,reg);
  board.className='tect'+(G.max===9?' sudo':'')+(G.boardClass?' '+G.boardClass:'')+(S.done?' won':'');board.innerHTML=h;flashC=-1;
  sub(`${LL(G,S.diff)} · ${filled}/${N} cases`);
}
function digitSet(d){
  if(!S||S.done)return;
  const G=GAMES[S.g];if(G.kind!=='digit')return;
  const c=S.sel;if(c==null||c<0||S.p.giv[c])return;
  if(d>G.cellMax(S,c))return;
  const H=hypArr(S),grp=[[c,S.m[c],S.notes[c],H[c]]];
  if(S.notesMode&&d){if(S.m[c])return;S.notes[c]^=1<<d}
  else{
    const nv=d&&S.m[c]===d?0:d,nh=nv&&S.hypMode?1:0;
    if(nv===S.m[c]&&nh===H[c]&&(nh||!S.notes[c]))return;
    const wasH=H[c];
    S.m[c]=nv;H[c]=nh;
    /* un chiffre d'hypothèse garde les notes (de sa case et des voisines) : l'effacer remet la grille comme avant */
    if(!nh&&!(wasH&&!nv))S.notes[c]=0;
    if(nv&&!nh)for(const x of G.peers(S,c))if(x!==c&&S.notes[x]&(1<<nv)){grp.push([x,S.m[x],S.notes[x]]);S.notes[x]&=~(1<<nv)}
  }
  pushHist(grp);render();save();check();
}
/* hypothèse (jeux à chiffres) : S.hyp[c]=1 pour un chiffre posé en mode Hypothèse ; « Tout retirer » les efface, « Garder » les valide */
function hypArr(S){if(!S.hyp||S.hyp.length!==S.m.length)S.hyp=new Array(S.m.length).fill(0);return S.hyp}
const hypCount=S=>S.hyp?S.hyp.reduce((a,b)=>a+(b?1:0),0):0;
const hypOk=G=>G.kind==='digit'&&(G.hypo===true||(G.hypo!==false&&G.render===renderDigits));
function hypEnd(keep){
  if(!S||S.done)return;
  const H=hypArr(S),grp=[];
  H.forEach((h,c)=>{if(h){grp.push([c,S.m[c],S.notes[c],1]);H[c]=0;if(!keep)S.m[c]=0}});
  S.hypMode=false;
  if(grp.length)pushHist(grp);
  render();renderTools();save();check();
}
function digitWon(S){const v=digVals(S);return v.every(Boolean)&&!GAMES[S.g].bad(S,v).size}
function digitHint(S){
  const G=GAMES[S.g],{sol,giv}=S.p,N=sol.length,s=S.sel;let c=-1;
  if(s>=0&&!giv[s]&&S.m[s]!==sol[s])c=s;
  else{
    const wrong=range(N).filter(i=>!giv[i]&&S.m[i]&&S.m[i]!==sol[i]),empty=range(N).filter(i=>!giv[i]&&!S.m[i]);
    const pk=wrong.length?wrong:empty;if(!pk.length)return -1;
    c=pk[Math.random()*pk.length|0];
  }
  return digitPut(S,c);
}
/* pose la valeur de la solution en c (jeux à chiffres), notes voisines nettoyées, annulable ; renvoie c */
function digitPut(S,c,v){
  const G=GAMES[S.g],H=hypArr(S);if(v===undefined)v=S.p.sol[c];
  const grp=[[c,S.m[c],S.notes[c],H[c]]];
  S.m[c]=v;S.notes[c]=0;H[c]=0;
  if(v)for(const x of G.peers(S,c))if(x!==c&&S.notes[x]&(1<<v)){grp.push([x,S.m[x],S.notes[x]]);S.notes[x]&=~(1<<v)}
  pushHist(grp);S.sel=c;
  return c;
}
/* pose la valeur de la solution en c (jeux à marques ou à cycle : S.m[c]=valeur), annulable ; renvoie c */
function markPut(S,c,v){
  if(v===undefined){const G=GAMES[S.g];v=G.kind==='mark'?(S.p.sol[c]?1:2):S.p.sol[c]}
  pushHist([[c,S.m[c]]]);S.m[c]=v;
  return c;
}

/* ---------- déductions « à la main » sur des candidats (Tectonic, Sudoku, Calcudoku, Futoshiki) ----------
   Modèle M : {N, units:[{c:cases, d:masque des chiffres à y placer, nm:nom, k:'r'|'c'|autre}], peers:[cases qui excluent un même chiffre],
   init:[masque de départ], extra(cand,tier) → déduction propre au jeu ou null}. Bit d du masque = chiffre d possible.
   Techniques, par rang : 1 case à un seul chiffre, chiffre à une seule place ; 2 chiffre enfermé, paire, règle propre au jeu ;
   3 paire cachée, triplets ; 4 rectangle (X-Wing), pivot (XY-Wing). Jamais d'essai.
   Le même moteur choisit les grilles (gen) et rédige l'aide : une grille acceptée se résout donc avec les seules pistes. */
const bits=m=>{const o=[];for(let d=1;m>>d;d++)if(m>>d&1)o.push(d);return o};
const one=m=>m&&!(m&(m-1));
const low=m=>31-Math.clz32(m);
function cdStart(M,vals){
  const cand=new Int32Array(M.N),done=new Uint8Array(M.N);
  for(let c=0;c<M.N;c++){cand[c]=vals[c]?1<<vals[c]:M.init[c];if(vals[c])done[c]=1}
  for(let c=0;c<M.N;c++)if(done[c])for(const x of M.peers[c])if(!done[x])cand[x]&=~cand[c];
  return{cand,done};
}
function cdPlace(M,st,c,d){st.cand[c]=1<<d;st.done[c]=1;for(const x of M.peers[c])if(!st.done[x])st.cand[x]&=~(1<<d)}
function cdSets(M){ /* voisinages en ensembles, calculés une fois par modèle */
  if(!M.ps)M.ps=M.peers.map(a=>new Set(a));
  return M.ps;
}
/* prochaine déduction ; need : candidats dont l'absence est utilisée, rem : candidats retirés ; elim : passer outre les cases déjà remplissables */
function cdNext(M,st,max,elim){
  const {cand,done}=st,N=M.N,U=M.units;
  for(let c=0;c<N;c++)if(!cand[c])return{bad:true};
  for(const u of U){
    let once=0,twice=0,dn=0;
    for(const c of u.c){if(done[c]){dn|=cand[c];continue}twice|=once&cand[c];once|=cand[c]}
    if(u.d&~(once|dn))return{bad:true};
    const h=once&~twice&~dn&u.d;
    if(h&&!elim){const b=h&-h,c=u.c.find(x=>!done[x]&&cand[x]&b);return{t:1,kind:'place',c,d:low(b),u,need:u.c.filter(x=>x!==c&&!done[x]).map(x=>[x,b])}}
  }
  if(!elim)for(let c=0;c<N;c++)if(!done[c]&&one(cand[c]))return{t:1,kind:'seul',c,d:low(cand[c]),need:[[c,~cand[c]]]};
  if(max<2)return null;
  const ps=cdSets(M);
  /* retire le masque m des cases qui voient toutes les cases P */
  const seen=(P,m)=>{const o=[];for(const x of M.peers[P[0]])if(!done[x]&&cand[x]&m&&!P.includes(x)&&P.every(p=>ps[p].has(x)))o.push([x,cand[x]&m]);return o};
  if(M.extra){const e=M.extra(cand,done,2);if(e)return e}
  /* chiffre enfermé */
  for(const u of U){
    let dn=0;for(const c of u.c)if(done[c])dn|=cand[c];
    for(const d of bits(u.d&~dn)){
      const b=1<<d,P=u.c.filter(c=>cand[c]&b);if(P.length>4)continue;
      const rem=seen(P,b).filter(([x])=>!u.c.includes(x));
      if(rem.length)return{t:2,kind:'enferme',d,u,P,rem,need:u.c.filter(x=>!P.includes(x)&&!done[x]).map(x=>[x,b])};
    }
  }
  /* paire : deux cases qui se voient et n'ont que les deux mêmes chiffres */
  const two=[];for(let c=0;c<N;c++)if(!done[c]&&pop(cand[c])===2)two.push(c);
  for(const a of two)for(const b of two){
    if(b<=a||cand[a]!==cand[b]||!ps[a].has(b))continue;
    const rem=seen([a,b],cand[a]);
    if(rem.length)return{t:2,kind:'paire',m:cand[a],P:[a,b],rem,need:[[a,~cand[a]],[b,~cand[a]]]};
  }
  if(max<3)return null;
  if(M.extra){const e=M.extra(cand,done,3);if(e)return e}
  for(const u of U){
    const fr=u.c.filter(c=>!done[c]);let left=u.d;for(const c of u.c)if(done[c])left&=~cand[c];
    if(fr.length<4)continue;
    const ds=bits(left),where=ds.map(d=>fr.filter(c=>cand[c]&(1<<d)));
    /* paire cachée */
    for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++){
      const P=[...new Set([...where[i],...where[j]])];if(P.length!==2)continue;
      const m=(1<<ds[i])|(1<<ds[j]),rem=P.filter(c=>cand[c]&~m).map(c=>[c,cand[c]&~m]);
      if(rem.length)return{t:3,kind:'cachee',m,u,P,rem,need:fr.filter(c=>!P.includes(c)).map(c=>[c,m])};
    }
    /* triplet : trois cases de l'unité pour trois chiffres */
    const T=fr.filter(c=>pop(cand[c])<=3);
    for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++)for(let k=j+1;k<T.length;k++){
      const P=[T[i],T[j],T[k]],m=cand[P[0]]|cand[P[1]]|cand[P[2]];if(pop(m)!==3)continue;
      const rem=seen(P,m);
      if(rem.length)return{t:3,kind:'triplet',m,u,P,rem,need:P.map(c=>[c,~m])};
    }
    if(fr.length>=6)for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++)for(let k=j+1;k<ds.length;k++){
      const P=[...new Set([...where[i],...where[j],...where[k]])];if(P.length!==3)continue;
      const m=(1<<ds[i])|(1<<ds[j])|(1<<ds[k]),rem=P.filter(c=>cand[c]&~m).map(c=>[c,cand[c]&~m]);
      if(rem.length)return{t:3,kind:'cache3',m,u,P,rem,need:fr.filter(c=>!P.includes(c)).map(c=>[c,m])};
    }
  }
  if(max<4)return null;
  /* rectangle : dans deux lignes, un chiffre n'a que les deux mêmes colonnes (et l'inverse) */
  for(const [ka,kb] of [['r','c'],['c','r']]){
    const A=U.filter(u=>u.k===ka),B=U.filter(u=>u.k===kb);if(!A.length||!B.length)continue;
    for(let d=1;d<=9;d++){
      const b=1<<d,L=[];
      A.forEach((u,i)=>{const j=[];u.c.forEach((c,q)=>{if(cand[c]&b)j.push(q)});if(j.length===2&&!u.c.some(c=>done[c]&&cand[c]===b))L.push([i,j])});
      for(let x=0;x<L.length;x++)for(let y=x+1;y<L.length;y++){
        const [i1,j1]=L[x],[i2,j2]=L[y];if(j1[0]!==j2[0]||j1[1]!==j2[1])continue;
        const P=[A[i1].c[j1[0]],A[i1].c[j1[1]],A[i2].c[j1[0]],A[i2].c[j1[1]]],rem=[];
        for(const j of j1)for(const c of B[j].c)if(!P.includes(c)&&!done[c]&&cand[c]&b)rem.push([c,b]);
        if(rem.length)return{t:4,kind:'rectangle',d,P,ua:[A[i1],A[i2]],ub:[B[j1[0]],B[j1[1]]],rem,need:[...A[i1].c,...A[i2].c].filter(c=>!P.includes(c)&&!done[c]).map(c=>[c,b])};
      }
    }
  }
  /* pivot : une case xy voit une case xz et une case yz ; ce qui voit les deux dernières n'est pas z */
  for(const p of two)for(const a of two){
    if(a===p||!ps[p].has(a)||pop(cand[p]&cand[a])!==1)continue;
    for(const q of two){
      if(q<=a||q===p||!ps[p].has(q))continue;
      const z=cand[a]&cand[q];if(!one(z)||z&cand[p]||(cand[a]|cand[q])!==(cand[p]|z)||cand[a]===cand[q])continue;
      const rem=seen([a,q],z).filter(([x])=>x!==p);
      if(rem.length)return{t:4,kind:'pivot',P:[p,a,q],m:cand[p],d:low(z),rem,need:[p,a,q].map(c=>[c,~cand[c]])};
    }
  }
  return null;
}
/* résolution complète : ok, plus haut rang utilisé, nombre de déductions de rang ≥ 2 */
function cdRun(M,vals,max){
  const st=cdStart(M,vals);let t=1,hard=0;
  for(let k=0;k<4000;k++){
    let left=false;for(let c=0;c<M.N;c++)if(!st.done[c]){left=true;break}
    if(!left)return{ok:true,t,hard};
    const e=cdNext(M,st,max);if(!e||e.bad)return{ok:false,t,hard,st};
    if(e.t>t)t=e.t;
    if(e.rem){hard++;for(const [c,m] of e.rem)st.cand[c]&=~m}else cdPlace(M,st,e.c,e.d);
  }
  return{ok:false,t,hard,st};
}
/* toutes les cases qui se remplissent sans autre élimination */
function cdPuts(M,st){
  const {cand,done}=st,o=[];
  for(let c=0;c<M.N;c++)if(!done[c]&&one(cand[c]))o.push({t:1,kind:'seul',c,d:low(cand[c]),need:[[c,~cand[c]]]});
  for(const u of M.units){
    let once=0,twice=0,dn=0;
    for(const c of u.c){if(done[c]){dn|=cand[c];continue}twice|=once&cand[c];once|=cand[c]}
    for(const d of bits(once&~twice&~dn&u.d)){const b=1<<d,c=u.c.find(x=>!done[x]&&cand[x]&b);o.push({t:1,kind:'place',c,d,u,need:u.c.filter(x=>x!==c&&!done[x]).map(x=>[x,b])})}
  }
  return o;
}
/* case à remplir qui demande le moins d'éliminations, avec les seules éliminations qui y mènent ; null si le moteur est bloqué */
function cdChain(M,vals,max){
  const st=cdStart(M,vals),el=[],e0=cdNext(M,st,1);
  if(e0)return e0.bad?null:{put:e0,keep:[]};
  let best=null;const tried=new Set();
  for(let k=0;k<150&&max>1;k++){
    const e=cdNext(M,st,max,true);if(!e||e.bad)break;
    el.push(e);for(const [c,m] of e.rem)st.cand[c]&=~m;
    for(const p of cdPuts(M,st)){
      const id=p.c*20+p.d;if(tried.has(id+'/'+p.kind+(p.u?p.u.nm:'')))continue;tried.add(id+'/'+p.kind+(p.u?p.u.nm:''));
      const want=new Map(),ask=need=>{for(const [c,m] of need)want.set(c,(want.get(c)||0)|m)},keep=[];
      ask(p.need);
      for(let i=el.length-1;i>=0&&(!best||keep.length<best.keep.length);i--)if(el[i].rem.some(([c,m])=>(want.get(c)||0)&m)){keep.unshift(el[i]);ask(el[i].need)}
      if(!best||keep.length<best.keep.length)best={put:p,keep};
    }
    if(best&&best.keep.length<=2)break;
  }
  return best;
}
/* première case qui demanderait plus de cap éliminations d'affilée (à donner d'office) ; null si la grille reste digeste */
function cdHeavy(M,vals,max,cap){
  const v=Array.from(vals);
  for(let k=0;k<=M.N;k++){
    const st=cdStart(M,v);let e;
    while((e=cdNext(M,st,1))&&!e.bad)cdPlace(M,st,e.c,e.d);
    for(let c=0;c<M.N;c++)if(st.done[c])v[c]=low(st.cand[c]);
    if(v.every(Boolean))return null;
    const r=cdChain(M,v,max);if(!r)return{c:v.findIndex(x=>!x)};
    if(r.keep.length>cap)return r.put;
    v[r.put.c]=r.put.d;
  }
  return null;
}
const listFr=(a,et='et')=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+` ${et} `+a[a.length-1];
function cdText(M,e){
  const T=e.rem.map(x=>x[0]),n=T.length,cer=n>1?'des cases cerclées':'de la case cerclée',D=e.d?`<b>${e.d}</b>`:'',L=e.m?`<b>${listFr(bits(e.m))}</b>`:'';
  const com=P=>M.units.find(u=>u!==e.u&&P.every(c=>u.c.includes(c))&&T.every(c=>u.c.includes(c)));
  switch(e.kind){
    case 'enferme':{const v=com(e.P);return{text:`Dans ${e.u.nm}, le ${D} ne peut aller que dans les cases teintées. ${v?`Elles sont toutes dans ${v.nm}`:`${n>1?'Les cases cerclées les voient':'La case cerclée les voit'} toutes`} : barrez le ${e.d} ${cer}.`,zone:e.P,focus:T}}
    case 'paire':return{text:`Les deux cases teintées n’acceptent que ${L} : elles se partagent ces deux chiffres. Barrez-les ${cer}, qui ${n>1?'les voient':'les voit'} toutes les deux.`,zone:e.P,focus:T};
    case 'cachee':return{text:`Dans ${e.u.nm}, les chiffres ${L} ne tiennent que dans les deux cases cerclées : elles sont prises par eux. Barrez-y tout le reste.`,zone:e.u.c,focus:e.P};
    case 'triplet':return{text:`Dans ${e.u.nm}, les trois cases teintées n’acceptent que ${L} : elles se partagent ces trois chiffres. Barrez-les ${cer}.`,zone:e.P,focus:T};
    case 'cache3':return{text:`Dans ${e.u.nm}, les chiffres ${L} ne tiennent que dans les trois cases cerclées. Barrez-y tout le reste.`,zone:e.u.c,focus:e.P};
    case 'rectangle':return{text:`Dans ${e.ua[0].nm} et dans ${e.ua[1].nm}, le ${D} n’a que les deux places teintées, face à face. Il occupe donc deux coins opposés du rectangle : barrez-le ailleurs dans ${e.ub[0].nm} et dans ${e.ub[1].nm}.`,zone:e.P,focus:T};
    case 'pivot':return{text:`Prenez la case qui n’accepte que ${L} parmi les trois teintées. Qu’elle vaille l’un ou l’autre, une des deux autres vaudra <b>${e.d}</b>. Barrez le ${e.d} ${cer}, qui ${n>1?'voient':'voit'} ces deux-là.`,zone:e.P,focus:T};
    default:return M.say(e);
  }
}
/* aide graduée issue du moteur : une étape par élimination utile, puis la case à remplir ; null si la grille n'y suffit pas */
function cdExplain(S,M,max=4){
  const r=cdChain(M,digVals(S),max);if(!r)return null;
  const {put,keep}=r,{c,d,u}=put,steps=[];
  if(keep.length)steps.push({text:`Notez les chiffres possibles (mode Notes). ${keep.length>1?`${keep.length} déductions mènent`:'Une déduction mène'} à une nouvelle case : commencez par cette zone.`,zone:keep[0].u?keep[0].u.c:keep[0].P||[]});
  for(const e of keep)steps.push(cdText(M,e));
  steps.push(put.kind==='place'?{text:`Dans ${u.nm}, le <b>${d}</b> n’a plus qu’une place possible : la case cerclée.`,zone:u.c,focus:[c]}
    :{text:`La case cerclée n’a plus qu’un chiffre possible : le <b>${d}</b>.`,zone:[...M.peers[c]],focus:[c]});
  return{steps,apply:S=>digitPut(S,c,d),kind:keep.length?keep.map(e=>e.kind).join('+'):put.kind};
}

/* ---------- déductions « à la main » pour les jeux à marques ----------
   Un jeu fournit K = {N, free(c), vals:[1,2], nom:{1:'une tente',2:'de l’herbe'}, ded(m,t) → {t,cells,v,p,zone} (règle directe de rang ≤ t ; p : phrase),
   non(m) → {p,zone} ou null (impossibilité visible d'un coup d'œil), fini(m),
   ombre(m,c,v) → cases que la marque v posée en c exclut aussitôt (facultatif : cases autour d'une étoile, reste d'une ligne complète)}.
   Quand aucune règle directe ne s'applique :
   1. élimination directe (rang 2) : la marque, avec son ombre, enfreint aussitôt une règle ; rien à supposer ni à suivre ;
   2. hypothèse (rang 4) : il faut suivre une à `suite` conséquences pour voir l'impossibilité. UNE SEULE par grille, et seulement en expert.
   Même moteur pour choisir les grilles et pour l'aide : une grille acceptée se finit avec les seules pistes. */
const mkPut=(K,m,c,v)=>{const w=m.slice();w[c]=v;if(K.ombre)for(const x of K.ombre(w,c,v))if(!w[x])w[x]=3-v;return w};
function mkLook(K,m){
  const skip=K.skip?K.skip(m):null; /* cases dont la marque n'apprendrait rien */
  for(let c=0;c<K.N;c++){
    if(m[c]||!K.free(c)||(skip&&skip(c)))continue;
    for(const v of K.vals){const r=K.non(mkPut(K,m,c,v));if(r)return{t:2,look:true,c,cells:[c],v:3-v,no:v,tr:[],r}}
  }
  return null;
}
/* hypothèses possibles, de la plus courte à la plus longue */
function mkHyps(K,m,suite){
  const skip=K.skip?K.skip(m):null,o=[];
  for(let c=0;c<K.N;c++){
    if(m[c]||!K.free(c)||(skip&&skip(c)))continue;
    for(const v of K.vals){
      const w=mkPut(K,m,c,v),tr=[];
      while(tr.length<suite){
        const d=K.ded(w,1);if(!d)break;
        for(const x of d.cells)w[x]=d.v;tr.push(d);
        const r=K.non(w);if(r){o.push({t:4,look:true,hyp:true,c,cells:[c],v:3-v,no:v,tr,r});break}
      }
    }
  }
  return o.sort((a,b)=>a.tr.length-b.tr.length);
}
/* l'hypothèse qui permet ensuite de finir sans en refaire une ; à défaut (partie mal engagée), la plus utile */
function mkBest(K,m,max,suite){
  let best=null,bn=-1;
  for(const e of mkHyps(K,m,suite)){
    const w=m.slice();w[e.c]=e.v;const r=mkRun(K,max,0,w);
    if(r.ok)return{e,r};
    const n=r.m.reduce((s,v)=>s+(v?1:0),0);if(n>bn){bn=n;best={e,r}}
  }
  return best;
}
/* résolution complète depuis m (grille vide par défaut) : t, plus haut rang utilisé (4 : une hypothèse) ; suite = 0 : sans hypothèse */
function mkRun(K,max,suite=0,m0){
  const m=m0?m0.slice():new Array(K.N).fill(0);let t=1,look=0;
  for(let k=0;k<K.N*2;k++){
    if(K.fini(m))return{ok:!K.non(m),m,t,look};
    const e=K.ded(m,max)||(max>1?mkLook(K,m):null);
    if(!e){
      const b=suite?mkBest(K,m,max,suite):null;
      return b?{ok:b.r.ok,m:b.r.m,t:4,look:look+1+b.r.look}:{ok:false,m,t,look};
    }
    if(e.t>t)t=e.t;if(e.look)look++;
    for(const x of e.cells)m[x]=e.v;
  }
  return{ok:false,m,t,look};
}
function mkExplain(S,K,suite=4){
  const m=S.m.map((v,c)=>K.free(c)?v:0);let e=K.ded(m,9)||mkLook(K,m);
  if(!e){const b=mkBest(K,m,9,suite);e=b&&b.e}
  if(!e)return null;
  const apply=S=>{const g=e.cells.filter(c=>S.m[c]!==e.v);if(!g.length)return -1;pushHist(g.map(c=>[c,S.m[c]]));for(const c of g)S.m[c]=e.v;return g[0]};
  const up=s=>s.charAt(0).toUpperCase()+s.slice(1);
  if(!e.look)return{steps:[{text:'Une règle s’applique dans la zone teintée. Que peut-on en conclure ?',zone:e.zone||[]},{text:up(e.p)+'.',zone:e.zone||[],focus:e.cells}],apply,kind:'direct'+e.t};
  const near=[...new Set([e.c,...K.near(e.c)])],omb=K.ombre&&K.dit&&K.dit[e.no]&&mkPut(K,m,e.c,e.no).some((v,c)=>v&&!m[c]&&c!==e.c)?` (${K.dit[e.no]})`:'';
  if(!e.hyp)return{steps:[{text:'Regardez la zone teintée. Pour une de ses cases, l’une des deux marques est exclue d’office.',zone:near},
    {text:`La case cerclée peut-elle recevoir ${K.nom[e.no]} ? Regardez ce que cela laisserait aux règles voisines.`,zone:near,focus:[e.c]},
    {text:`Avec ${K.nom[e.no]} ici${omb}, ${e.r.p}. La case reçoit donc ${K.nom[e.v]}.`,zone:e.r.zone||[],focus:[e.c]}],apply,kind:'regard'};
  const seq=e.tr.map(d=>d.p);
  return{steps:[{text:'Les règles directes ne suffisent plus : c’est l’endroit de faire une hypothèse, la seule dont cette grille ait besoin. Cherchez dans la zone teintée.',zone:near},
    {text:`Supposez ${K.nom[e.no]} dans la case cerclée${omb} et suivez les conséquences : ${seq[0]}…`,zone:near,focus:[e.c]},
    {text:`Avec ${K.nom[e.no]} ici, ${seq.join(' ; puis ')} ; et ${e.r.p}. C’est impossible : la case reçoit donc ${K.nom[e.v]}.`,zone:e.r.zone||[],focus:[e.c,...new Set(e.tr.flatMap(d=>d.cells))]}],apply,kind:'hypothese'};
}

/* ---------- commun ---------- */
function undo(){
  if(!S||S.done||busy)return;
  const G=GAMES[S.g],grp=S.hist.pop();if(!grp)return;
  if(grp.snap)Object.assign(S,JSON.parse(grp.snap));
  else for(let i=grp.length-1;i>=0;i--){const [c,pm,pn,ph]=grp[i];S.m[c]=pm;if(pn!==undefined)S.notes[c]=pn;if(ph!==undefined)hypArr(S)[c]=ph}
  if(G.afterUndo)G.afterUndo(S);
  render();renderTools();save();
}
/* ---------- aide graduée ----------
   G.explain(S) → null, ou {steps:[étape,…], apply(S), label}
   étape : {text (HTML court), zone:[cases data-i à teinter], focus:[cases data-i à cercler], selZone, selFocus (sélecteurs CSS dans le plateau)}
   Les étapes vont de la piste la plus vague à la plus précise, sans donner la réponse ; apply joue le coup (dernier recours).
   L'aide se ferme dès que la partie change (S[snapKeys] ou S.m / S.st). Seul « Montrer le coup » retire le record. */
let HS=null;
function sigOf(){
  const G=GAMES[S.g],o=[];
  for(const k of G.snapKeys||['m','st'])o.push(S[k]);
  try{return JSON.stringify(o)}catch(e){return String(Math.random())}
}
function closeHint(){
  HS=null;
  if(!hbar.hidden){hbar.hidden=true;hbar.innerHTML=''}
  board.querySelectorAll('.ct-hz,.ct-hc').forEach(e=>e.classList.remove('ct-hz','ct-hc'));
}
function hintMarks(){
  board.querySelectorAll('.ct-hz,.ct-hc').forEach(e=>e.classList.remove('ct-hz','ct-hc'));
  if(!HS)return;
  if(!S||S.done||HS.S!==S||HS.sig!==sigOf()){closeHint();return}
  const st=HS.steps[HS.i];if(!st)return;
  const mark=(list,cl)=>{for(const c of list||[]){const e=board.querySelector(`[data-i="${c}"]`);if(e)e.classList.add(cl)}};
  const markSel=(sel,cl)=>{if(sel)try{board.querySelectorAll(sel).forEach(e=>e.classList.add(cl))}catch(e){}};
  mark(st.zone,'ct-hz');markSel(st.selZone,'ct-hz');
  mark(st.focus,'ct-hc');markSel(st.selFocus,'ct-hc');
}
function showHint(){
  const st=HS.steps[HS.i],n=HS.steps.length,more=HS.i<n-1;
  hbar.innerHTML=`<div class="hbox"><div class="hb-top">${ic('u-bulb')}<div class="hb-txt">${n>1?`<span class="hb-n">Piste ${HS.i+1} sur ${n}</span>`:''}${st?st.text:''}</div><button class="hb-x" data-act="hint-close" aria-label="Fermer l’indice"><svg class="ic" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg></button></div>
    ${more||HS.apply?`<div class="hb-act">${more?'<button class="hbb" data-act="hint-more">Plus précis</button>':''}${HS.apply?`<button class="hbb pri" data-act="hint-apply">${HS.label||'Montrer le coup'}</button>`:''}</div>`:''}</div>`;
  hbar.hidden=false;
  hintMarks();
}
function hint(){
  if(!S||S.done||busy)return;
  if(HS&&HS.S===S&&HS.sig===sigOf()){if(HS.i<HS.steps.length-1){HS.i++;showHint()}return}
  const G=GAMES[S.g];
  if(hypOk(G)&&hypCount(S)){
    HS={S,sig:sigOf(),i:0,steps:[{text:'Une hypothèse est en cours (chiffres en orange). Les pistes partent des chiffres sûrs : touchez « Tout retirer » ou « Garder » avant de demander une piste.',focus:S.hyp.map((h,c)=>h?c:-1).filter(c=>c>=0)}],apply:null};
    showHint();return;
  }
  let h=null;
  if(G.explain){try{h=G.explain(S)}catch(e){console.error(e);h=null}}
  else if(G.hint)h={steps:[],apply:G.hint};
  if(!h||(!h.steps||!h.steps.length)&&!h.apply){
    HS={S,sig:sigOf(),i:0,steps:[{text:'Aucune piste trouvée pour l’instant.'}],apply:null};showHint();return;
  }
  if(!h.steps||!h.steps.length){HS=null;applyHint(h.apply);return}
  S.aides=(S.aides||0)+1;
  HS={S,sig:sigOf(),i:0,steps:h.steps,apply:h.apply||null,label:h.label};
  showHint();save();
}
function applyHint(fn){
  if(!S||S.done||busy||!fn)return;
  closeHint();
  let r=null;try{r=fn(S)}catch(e){console.error(e)}
  if(r===false||r===-1||r==null)return;
  S.hints++;if(typeof r==='number')flashC=r;
  render();renderTools();save();check();
}
/* aide toute faite pour des cases fausses (jeux à solution connue) : ligne, puis case, puis correction */
function wrongHint(S,wrong,fix){
  const w=S.p.w||S.p.n,c=wrong[0],r=c/w|0,n=wrong.length,row=range(w).map(k=>r*w+k);
  return{steps:[
    {text:n>1?`${n} cases sont fausses. Commencez par vérifier la <b>ligne ${r+1}</b>.`:`Une case est fausse dans la <b>ligne ${r+1}</b>.`,zone:row},
    {text:'Cette case ne va pas avec la solution : ce qui y est posé doit changer.',zone:row,focus:[c]}
  ],apply:S=>fix(S,c),label:'Corriger'};
}
const cellName=(S,c)=>{const w=S.p.w||S.p.n;return `ligne ${(c/w|0)+1}, colonne ${c%w+1}`};
const rowCells=(S,r)=>{const w=S.p.w||S.p.n;return range(w).map(k=>r*w+k)};
const colCells=(S,k)=>{const w=S.p.w||S.p.n,h=S.p.h||S.p.n;return range(h).map(r=>r*w+k)};
function check(){
  if(!S||S.done)return;
  const G=GAMES[S.g];
  let r=null;
  try{r=G.result?G.result(S):(G.won&&G.won(S)?'win':null)}catch(e){console.error(e)}
  if(r)end(r);
}
function end(res){
  if(!S||S.done)return;
  const G=GAMES[S.g];
  closeHint();pause();S.done=true;S.result=res;
  if(G.finish)try{G.finish(S,res)}catch(e){console.error(e)}
  const key=recK(S.g,S.diff,S.opt),t=Math.floor(S.el),prev=G.score?db.hi[key]:db.best[key];let rec=false;
  if(G.score){const v=G.score(S);if(v>(prev||0)){db.hi[key]=v;rec=true}}
  if(res==='win'){
    db.wins[key]=(db.wins[key]||0)+1;
    if(!G.score&&!G.versus&&!S.hints&&(!prev||t<prev)){db.best[key]=t;rec=true}
  }else if(res==='lose')db.loss[key]=(db.loss[key]||0)+1;
  else db.draw[key]=(db.draw[key]||0)+1;
  delete db.cur[S.g];saveDb();
  render();renderTools();tick();
  const st=S;
  setTimeout(()=>{if(S===st&&S.done&&view==='game'&&shw.hidden)endSheet(t,rec,prev)},800);
}
const tb=(act,icon,label,extra='')=>`<button class="tbtn" data-act="${act}" ${extra}>${icon.startsWith('<')?icon:ic(icon)}<span>${label}</span></button>`;
const gb=(name,icon,label,pressed)=>tb('g',icon,label,`data-x="${name}"${pressed===undefined?'':` aria-pressed="${!!pressed}"`}`);
function renderTools(){
  if(!S)return;
  const G=GAMES[S.g];
  tools.classList.toggle('notes-on',G.kind==='digit'&&!!S.notesMode&&!S.done);
  tools.classList.toggle('hyp-on',G.kind==='digit'&&!!S.hypMode&&!S.notesMode&&!S.done);
  if(S.done){
    const again=S.result!=='win'&&G.retry!==false?`<button class="btn sec" data-act="sheet-restart">${ic('u-restart')}Rejouer</button>`:'';
    tools.innerHTML=`<div class="acts">${again}<button class="btn pri" data-act="sheet-new">${ic('u-new')}Nouvelle ${noun(G)}</button></div>`;
    return;
  }
  const ub=tb('undo','u-undo','Annuler'),hb=G.hint||G.explain?tb('hint','u-bulb','Indice'):'';
  if(G.tools){tools.innerHTML=G.tools(S,{undo:ub,hint:hb})}
  else if(G.kind==='mark'){
    const [a,b]=G.pens,k=hb?2:1;
    tools.innerHTML=(G.toolsTop?G.toolsTop(S):'')+`<div class="trow" style="grid-auto-flow:row;grid-template-columns:minmax(0,2fr) repeat(${k},minmax(0,1fr))">
      <div class="seg pen" role="group" aria-label="Outil">
        <button data-act="pen" data-v="1" aria-pressed="${S.pen!==2}">${pic(a[0])}${a[1]}</button>
        <button data-act="pen" data-v="2" aria-pressed="${S.pen===2}">${pic(b[0])}${b[1]}</button>
      </div>${ub}${hb}</div>`;
  }else if(G.kind==='cycle'){
    tools.innerHTML=`<div class="trow">${ub}${hb}</div>`;
  }else if(G.kind==='digit'){
    const c=S.sel,size=c>=0?G.cellMax(S,c):G.max,locked=c<0||S.p.giv[c],cnt=new Array(G.max+1).fill(0);
    digVals(S).forEach(v=>{if(v)cnt[v]++});
    const hy=hypOk(G),hc=hy?hypCount(S):0;
    const hrow=hy&&(S.hypMode||hc)?`<div class="hyprow"><span>${hc?`Hypothèse : <b>${hc}</b> chiffre${hc>1?'s':''}`:'Hypothèse : les chiffres posés seront marqués'}</span>${hc?'<button class="hbb" data-act="hyp-keep">Garder</button><button class="hbb pri" data-act="hyp-drop">Tout retirer</button>':''}</div>`:'';
    tools.innerHTML=hrow+`<div class="pad${G.max>5?' p9':''}" style="--k:${G.max}">${range(G.max).map(i=>i+1).map(d=>`<button data-act="digit" data-v="${d}"${cnt[d]>=(G.fullAt||99)?' class="full"':''} ${d>size||locked?'disabled':''}>${d}</button>`).join('')}</div>
      <div class="trow${hy&&hb?' t5':''}">${tb('notes','u-pencil','Notes',`aria-pressed="${!!S.notesMode}"`)}${hy?tb('hypo','u-hypo','Hypothèse',`aria-pressed="${!!S.hypMode}"`):''}${tb('erase','u-erase','Effacer')}${ub}${hb}</div>`;
  }else tools.innerHTML=`<div class="trow">${ub}${hb}</div>`;
  if(G.afterTools)G.afterTools(S);
}

/* ---------- feuilles ---------- */
function openSheet(html,cls=''){shw.innerHTML=`<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;shw.hidden=false}
function closeSheet(){shw.hidden=true;shw.innerHTML='';sheetOk=null}
function confirmSheet(title,text,ok,fn,cls){openSheet(`<h3>${title}</h3><p>${text}</p><div class="acts"><button class="btn pri" data-act="ok">${ok}</button><button class="btn sec" data-act="close">Annuler</button></div>`,cls);sheetOk=fn}
function rulesSheet(g,back){
  const G=GAMES[g];
  openSheet(`<h3>Règles : ${G.name}</h3>${G.rules||`<p>${G.rule}</p>`}${back?`<button class="btn pri" data-act="open" data-g="${g}">Retour</button>`:'<button class="btn pri" data-act="close">Compris</button>'}`,`pal-${G.pal}`);
}
function menuSheet(){
  const g=S.g,G=GAMES[g],d=pref(g),lv=levels(G);
  openSheet(`<h3>${G.name}</h3>
    ${G.modes?`<div class="optm"><p class="lab">Mode de la prochaine ${noun(G)}</p>${modesHtml(g)}</div>`:''}
    ${lv.length>1?`<div><p class="lab">Niveau de la prochaine ${noun(G)}</p><div class="seg" style="--nl:${lv.length}">${lv.map(([k,l])=>`<button data-act="mdiff" data-d="${k}" aria-pressed="${k===d}">${l}</button>`).join('')}</div></div>`:''}
    <button class="mi" data-act="sheet-new">${ic('u-new')}Nouvelle ${noun(G)}</button>
    ${G.retry===false?'':`<button class="mi" data-act="sheet-restart">${ic('u-restart')}Recommencer cette ${noun(G)}</button>`}
    <button class="mi" data-act="sheet-rules">${ic('u-help')}Règles du jeu</button>
    <button class="btn sec" data-act="close">Fermer</button>`,`pal-${G.pal}`);
}
function endSheet(t,rec,prev){
  const G=GAMES[S.g],key=recK(S.g,S.diff,S.opt),lvl=LL(G,S.diff).toLowerCase()+(modeName(G,S.opt)?` (${modeName(G,S.opt)}${G.recNote?G.recNote(S.diff,S.opt):''})`:''),extra=G.endText?G.endText(S):'';
  let title,msg='',big='';
  if(G.score){
    title=S.result==='win'?txt(G.winTitle,S)||'Partie gagnée':txt(G.loseTitle,S)||'Perdu';
    big=nf(G.score(S))+(G.unit||'');
    msg=rec?(prev?`Nouveau record en niveau ${lvl}. L’ancien était de ${nf(prev)}${G.unit||''}.`:`Premier record en niveau ${lvl}.`):db.hi[key]?`Record en niveau ${lvl} : ${nf(db.hi[key])}${G.unit||''}.`:'';
  }else if(S.result==='win'){
    title=txt(G.winTitle,S)||(noun(G)==='grille'?'Grille résolue':'Partie gagnée');
    if(G.versus){const w=db.wins[key]||0;msg=`${w} victoire${w>1?'s':''} en niveau ${lvl}.`}
    else{
      big=fmt(t);
      if(S.hints)msg=`${S.hints} coup${S.hints>1?'s':''} montré${S.hints>1?'s':''} par l’indice : ce temps ne compte pas pour le record.`;
      else if(rec)msg=prev?`Nouveau record en niveau ${lvl}. L’ancien était de ${fmt(prev)}.`:`Premier record en niveau ${lvl}.`;
      else msg=`Record en niveau ${lvl} : ${fmt(db.best[key])}.`;
      if(!S.hints&&S.aides)msg+=` Pistes consultées : ${S.aides}.`;
    }
  }else if(S.result==='lose'){title=txt(G.loseTitle,S)||'Perdu';msg=G.loseText?G.loseText(S):''}
  else{title='Match nul'}
  const again=S.result!=='win'&&G.retry!==false?`<button class="btn sec" data-act="sheet-restart">Rejouer</button>`:'';
  openSheet(`<h3>${title}</h3>${big?`<div class="big">${big}</div>`:''}${extra?`<p>${extra}</p>`:''}${msg?`<p>${msg}</p>`:''}<div class="acts"><button class="btn pri" data-act="sheet-new">Nouvelle ${noun(G)}</button>${again}<button class="btn sec" data-act="sheet-home">Accueil</button></div>`,`pal-${G.pal}`);
}
/* partie bloquée sans être perdue (plus aucun coup) : l'utilisateur peut annuler */
function blocked(text){
  if(!S)return;const G=GAMES[S.g];
  openSheet(`<h3>Plus aucun coup</h3><p>${text||''}</p><div class="acts"><button class="btn pri" data-act="undo-close">${ic('u-undo')}Annuler le dernier coup</button><button class="btn sec" data-act="sheet-restart">Recommencer</button><button class="btn sec" data-act="sheet-new">Nouvelle ${noun(G)}</button></div>`,`pal-${G.pal}`);
}
function fiche(g){
  const G=GAMES[g];if(!G)return;
  const d=pref(g),lv=levels(G),opt=curOpt(g),key=recK(g,d,opt),cur=db.cur[g],best=G.score?db.hi[key]:db.best[key],wins=db.wins[key]||0;
  let art='';if(G.vignette)art=`${vign(G,' preserveAspectRatio="xMidYMid slice"')}<span class="fvg">${vign(G)}</span>`;else try{art=G.art?G.art():''}catch(e){art=''}
  if(!art)art=`<svg class="fglyph" viewBox="0 0 48 48" aria-hidden="true">${G.glyph||''}</svg>`;
  const nn=noun(G),lost=db.loss[key]||0;
  const stat=G.versus
    ?`<span>Victoires <b>${wins}</b></span><span>Défaites <b>${db.loss[key]||0}</b></span>${db.draw[key]?`<span>Nuls <b>${db.draw[key]}</b></span>`:''}`
    :`${G.label?`<span>${G.labelName||'Grille'} <b>${G.label(d,opt)}</b></span>`:''}<span>Record${G.recNote?G.recNote(d,opt):''} <b>${best?(G.score?nf(best)+(G.unit||''):fmt(best)):'aucun'}</b></span><span>${G.noWin&&G.noWin(opt)?`<b>${lost}</b> ${lost>1?'parties jouées':'partie jouée'}`:`<b>${wins}</b> `+(nn==='grille'?(wins>1?'grilles résolues':'grille résolue'):(wins>1?'parties gagnées':'partie gagnée'))}</span>`;
  const resume=cur&&!cur.done?`<button class="btn sec" data-act="resume" data-g="${g}">Reprendre · ${modeName(G,cur.opt)||LL(G,cur.diff)} ${fmt(cur.el)}</button>`:'';
  openSheet(`<div class="fart">${art}</div>
    <div class="gh"><h3>${G.name}</h3><span class="alias">${G.alias||''}</span><button class="ib" data-act="rules" data-g="${g}" aria-label="Règles de ${G.name}">${ic('u-help')}</button></div>
    <p class="rule">${G.rule||''}</p>
    ${modesHtml(g)}
    ${lv.length>1?`<div class="seg" style="--nl:${lv.length}" role="group" aria-label="Niveau">${lv.map(([k,l])=>`<button data-act="diff" data-g="${g}" data-d="${k}" aria-pressed="${k===d}">${l}</button>`).join('')}</div>`:''}
    <div class="stat">${stat}</div>
    <div class="acts"><button class="btn pri" data-act="play" data-g="${g}">${ic('u-play')}Nouvelle ${nn}</button>${resume}</div>`,`fiche pal-${G.pal} gm-${g}${G.modes?' fmode':''}`);
}

/* ---------- accueil ---------- */
/* vignette d'accueil (scène pleine tuile, 96 × 96) ; à défaut, le pictogramme blanc */
const vign=(G,x='')=>G.vignette?`<svg class="vg" viewBox="0 0 96 96" aria-hidden="true"${x}>${G.vignette}</svg>`:`<svg viewBox="0 0 48 48" aria-hidden="true"${x}>${G.glyph||''}</svg>`;
function tileHtml(G){
  const g=G.id,cur=db.cur[g],d=pref(g),key=recK(g,d,curOpt(g)),going=cur&&!cur.done;
  let s;
  if(going)s=`En cours · ${modeName(G,cur.opt)||LL(G,cur.diff)}`;
  else if(G.versus){const w=db.wins[key]||0;s=w?`${w} victoire${w>1?'s':''} · ${LL(G,d)}`:(G.alias||LL(G,d))}
  else if(G.score)s=db.hi[key]?G.tally?G.tally(db.hi[key]):`Record ${nf(db.hi[key])}${G.unit||''}${levels(G).length>1?` · ${LL(G,d)}`:''}`:(G.alias||LL(G,d));
  else s=db.best[key]?`Record ${fmt(db.best[key])} · ${LL(G,d)}`:(G.alias||LL(G,d));
  return `<button class="tile pal-${G.pal||'forest'}" data-act="open" data-g="${g}"><span class="tart">${vign(G)}${going?'<i class="tdot"></i>':''}</span><span class="tname">${G.name}</span><span class="tsub">${s}</span></button>`;
}
function renderHome(){
  const tot=Object.values(db.wins).reduce((a,b)=>a+b,0),all=Object.values(GAMES);
  $('#tot').innerHTML=tot?`<b>${tot}</b><span>${tot>1?'parties gagnées':'partie gagnée'}</span>`:'';
  $('#lead').textContent=`${all.length} jeux, à jouer au doigt.`;
  $('#games').innerHTML=FAMS.map(([f,label])=>{
    const list=all.filter(G=>(G.fam||'grilles')===f).sort((a,b)=>(a.ord||99)-(b.ord||99));
    return list.length?`<h2 class="fam">${label}</h2><div class="tiles">${list.map(tileHtml).join('')}</div>`:'';
  }).join('');
}

/* ---------- événements ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,g=b.dataset.g;
  switch(a){
    case 'open':if(GAMES[g].direct)newGame(g,levels(GAMES[g])[0][0]);else fiche(g);break;
    case 'diff':db.pref[g]=b.dataset.d;saveDb();fiche(g);renderHome();break;
    case 'opt':{const o=curOpt(g);if(!o)break;o[b.dataset.k]=b.dataset.v;db.opt[g]=o;saveDb();again(g);if(view!=='game')renderHome();break}
    case 'opts':optsOpen=!optsOpen;again(g);break;
    case 'play':askNew(g,pref(g));break;
    case 'resume':if(db.cur[g])openGame(db.cur[g]);break;
    case 'rules':rulesSheet(g,true);break;
    case 'home':closeSheet();goHome();break;
    case 'menu':if(S)menuSheet();break;
    case 'mdiff':db.pref[S.g]=b.dataset.d;saveDb();menuSheet();break;
    case 'close':closeSheet();break;
    case 'ok':{const f=sheetOk;closeSheet();if(f)f();break}
    case 'pen':if(S){S.pen=+b.dataset.v;renderTools();save()}break;
    case 'undo':undo();break;
    case 'undo-close':closeSheet();undo();break;
    case 'hint':hint();break;
    case 'hint-more':if(HS&&HS.i<HS.steps.length-1){HS.i++;showHint()}break;
    case 'hint-apply':if(HS&&HS.apply)applyHint(HS.apply);break;
    case 'hint-close':closeHint();break;
    case 'notes':if(S){S.notesMode=!S.notesMode;if(S.notesMode)S.hypMode=false;renderTools()}break;
    case 'hypo':if(S){S.hypMode=!S.hypMode;if(S.hypMode)S.notesMode=false;renderTools();save()}break;
    case 'hyp-keep':hypEnd(true);break;
    case 'hyp-drop':hypEnd(false);break;
    case 'erase':digitSet(0);break;
    case 'digit':digitSet(+b.dataset.v);break;
    case 'g':if(S&&!busy){const G=GAMES[S.g];if(G.act)G.act(S,b.dataset.x,b)}break;
    case 'sheet-new':closeSheet();if(S)askNew(S.g,pref(S.g));break;
    case 'sheet-restart':closeSheet();if(S)restart();break;
    case 'sheet-rules':if(S)rulesSheet(S.g,false);break;
    case 'sheet-home':closeSheet();goHome();break;
  }
});
shw.addEventListener('click',e=>{if(e.target===shw)closeSheet()});
const cellAt=e=>{const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest('[data-i]');return t&&board.contains(t)?t:null};
const capture=e=>{try{board.setPointerCapture(e.pointerId)}catch(_){}};
board.addEventListener('pointerdown',e=>{
  if(!S||S.done||busy||!shw.hidden)return;
  const G=GAMES[S.g];
  if(G.down){e.preventDefault();G.down(S,e);return}
  const t=e.target.closest('[data-i],[data-row],[data-col]');if(!t||!board.contains(t))return;
  e.preventDefault();
  if(G.kind==='mark'){
    if(t.dataset.row!==undefined)return fillLine('r',+t.dataset.row);
    if(t.dataset.col!==undefined)return fillLine('c',+t.dataset.col);
    const c=+t.dataset.i;if(G.locked(S,c))return;
    const pen=S.pen===2?2:1;
    drag={val:S.m[c]===pen?0:pen,from:pen,group:[],seen:new Set()};
    markApply(c,true);
    capture(e);
  }else if(G.kind==='cycle'){
    const c=+t.dataset.i;if(S.p.giv[c])return;
    pushHist([[c,S.m[c]]]);S.m[c]=(S.m[c]+1)%3;render();save();check();
  }else if(G.kind==='digit'){S.sel=+t.dataset.i;render();save()}
});
board.addEventListener('pointermove',e=>{
  if(drag){const t=cellAt(e);if(t)markApply(+t.dataset.i,false);return}
  if(S&&!S.done&&!busy){const G=GAMES[S.g];if(G.move)G.move(S,e)}
});
const endDrag=()=>{if(!drag)return;const g=drag.group;drag=null;if(g.length){pushHist(g);save();check()}};
board.addEventListener('pointerup',e=>{endDrag();if(S&&!S.done&&!busy){const G=GAMES[S.g];if(G.up)G.up(S,e)}});
board.addEventListener('pointercancel',e=>{endDrag();if(S&&!S.done){const G=GAMES[S.g];if(G.up)G.up(S,e,true)}});
window.addEventListener('pointerup',endDrag);
document.addEventListener('keydown',e=>{
  if(view!=='game'||!S||!shw.hidden)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){undo();e.preventDefault();return}
  const G=GAMES[S.g];
  if(typeof G.key==='function'){G.key(S,e);return}
  if(G.kind!=='digit')return;
  const n=S.p.n,d=e.key.length===1?+e.key:NaN;
  if(d>=1&&d<=G.max)digitSet(d);
  else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')digitSet(0);
  else if(e.key==='n'){S.notesMode=!S.notesMode;if(S.notesMode)S.hypMode=false;renderTools()}
  else if(e.key==='h'&&hypOk(G)){S.hypMode=!S.hypMode;if(S.hypMode)S.notesMode=false;renderTools()}
  else if(e.key.startsWith('Arrow')){
    const c=S.sel>=0?S.sel:0,r=c/n|0,k=c%n,dd={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
    if(!dd)return;
    S.sel=Math.min(n-1,Math.max(0,r+dd[0]))*n+Math.min(n-1,Math.max(0,k+dd[1]));render();e.preventDefault();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}else resume()});
window.addEventListener('pagehide',()=>{pause();save()});
setInterval(tick,500);

/* ---------- interface publique ---------- */
Object.assign(CT,{$,range,shuffle,pop,fmt,ic,pic,DIFFS,css,sprite,nb,nbr,regsOf,colorRegions,regConnected,regSvg,
  board,stage,tools,sub,render,tools:renderTools,save,check,end,mark,snap,pushHist,capture,cellAt,
  sheet:openSheet,closeSheet,blocked,tb,gb,markHint,digitHint,digitWon,renderDigits,digVals,digitSet,LL,levels,GAMES,
  digitPut,markPut,wrongHint,mkRun,mkExplain,cdRun,cdHeavy,cdExplain,cdBits:bits,cellName,rowCells,colCells,closeHint});
CT.toolsEl=tools;
Object.defineProperty(CT,'S',{get:()=>S});
Object.defineProperty(CT,'cs',{get:()=>CS,set:v=>{CS=v}});
Object.defineProperty(CT,'flash',{get:()=>flashC,set:v=>{flashC=v}});
Object.defineProperty(CT,'busy',{get:()=>busy,set:v=>{busy=!!v;if(busy)pause();else resume()}});
Object.defineProperty(CT,'view',{get:()=>view});

/* ---------- démarrage ---------- */
function makeIcon(){
  if(document.querySelector('link[rel="apple-touch-icon"]'))return;
  try{
    const cv=document.createElement('canvas');cv.width=cv.height=180;const x=cv.getContext('2d');
    const gr=x.createLinearGradient(0,0,180,180);gr.addColorStop(0,'#246b4a');gr.addColorStop(1,'#272e5c');
    x.fillStyle=gr;x.fillRect(0,0,180,180);
    const tri=(c,p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[2],p[3]);x.lineTo(p[4],p[5]);x.fill()};
    tri('#e5733c',[90,38,28,140,90,140]);tri('#c2552a',[90,38,152,140,90,140]);tri('#6e2a12',[90,82,70,140,110,140]);
    const l=document.createElement('link');l.rel='apple-touch-icon';l.href=cv.toDataURL('image/png');(document.head||document.documentElement).appendChild(l);
  }catch(e){}
}
/* jeux ajoutés depuis : app.js les charge lui-même quand la page ne les cite pas encore */
const PLUS=['profondeurs','billard','brume','aurore'],HERE=((document.currentScript||{}).src||'app.js').replace(/[^/]*$/,'');
function loadPlus(){for(const n of PLUS)if(!GAMES[n]&&![...document.scripts].some(s=>s.src.split('?')[0].endsWith(`/jeux/${n}.js`))){const s=document.createElement('script');s.src=`${HERE}jeux/${n}.js`;(document.head||document.documentElement).appendChild(s)}}
function boot(data){
  if(booted)return;booted=true;loadPlus();
  loadDb();makeIcon();
  if(/iP(hone|ad|od)/.test(navigator.userAgent)&&!navigator.standalone)
    $('#foot').textContent+=' Pour l’installer : bouton Partager de Safari, puis « Sur l’écran d’accueil ».';
  renderHome();
  if(data&&data.view==='game'&&data.g&&db.cur[data.g])openGame(db.cur[data.g]);
  if('serviceWorker' in navigator&&location.protocol==='https:'&&document.querySelector('link[rel="manifest"]'))
    navigator.serviceWorker.register('sw.js').catch(()=>{});
}
const pending=Array.isArray(window.CTQ)?window.CTQ:[];
window.CTQ={push:(...items)=>{for(const a of items)add(a[0],a[1]);return 0}};
for(const a of pending)add(a[0],a[1]);
const hot=window.claude&&window.claude.hot;
try{if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>{save();return{view,g:S&&S.g}})}catch(e){}
/* reprise après rechargement à chaud de claude.ai ; démarrage assuré même si l'interface diffère */
const go=()=>{
  try{
    if(hot&&typeof hot.ready==='function'){
      const r=hot.ready(x=>boot(x||{}));
      if(r&&typeof r.then==='function')r.then(x=>boot(x||{}),()=>boot({}));
      else if(r&&typeof r==='object')boot(r);
    }else if(hot&&hot.data)boot(hot.data);
  }catch(e){}
  setTimeout(()=>boot({}),300);
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0);
})();
