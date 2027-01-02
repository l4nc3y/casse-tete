/* Aurore Zéro : shoot'em up en 3D, jeu original.
   Parties : 1. données  2. tirs ennemis  3. formations et secteurs  4. boss  5. calcul d'un instant  6. modèles  7. image WebGL 2 (HDR, halo, ondes)
             8. sons et musique  9. écrans  10. effets, commandes, boucle  11. fiche du jeu
   Le calcul (1 à 5) ne touche ni à l'écran ni au son : il remplit W.ev, que l'affichage lit. Terrain : x de -5 à 5, y de 0 (vaisseau) à W.H (arrivée des ennemis). */
(()=>{
'use strict';
/* ==================== 1. données ==================== */
const DT=1/120,PI=Math.PI,TAU=PI*2,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const rng=s=>{let a=(s>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const DIFF={recrue:{n:'Recrue',sp:.74,ct:.5,hp:.75,x:.8},pilote:{n:'Pilote',sp:1,ct:1,hp:1,x:1},as:{n:'As',sp:1.16,ct:1.4,hp:1.2,x:1.6}},DK=Object.keys(DIFF);
/* vaisseaux : arme principale, spécial ; d puissance de base */
const SHIPS={
  aile:{n:'Hirondelle',x:'Équilibrée. Canons jumeaux rapides et précis.',s:'Nova',sx:'Onde de choc qui efface tous les tirs.',hp:4,sp:1,c:'#4fd8ff',un:0},
  mante:{n:'Mante',x:'Éventail dévastateur de près. Plus résistante.',s:'Ruée',sx:'Trois secondes d’invulnérabilité, lames déployées.',hp:5,sp:.95,c:'#ff8a3d',un:1},
  narval:{n:'Narval',x:'Rayon continu qui traverse tout.',s:'Lance solaire',sx:'Un rayon colossal pendant trois secondes.',hp:4,sp:.92,c:'#b57bff',un:2},
  meduse:{n:'Méduse',x:'Missiles à tête chercheuse. Jouez l’esquive, elle vise pour vous.',s:'Essaim',sx:'Trente missiles d’un coup.',hp:3,sp:1.08,c:'#5dffb0',un:3},
  spectre:{n:'Spectre',x:'Lances lourdes qui percent et éclatent.',s:'Singularité',sx:'Un trou noir avale tirs et ennemis.',hp:3,sp:1.05,c:'#ff5d9e',un:5}
},SK=Object.keys(SHIPS);
/* modules : n nom, x effet au niveau l, m niveau maximal, t famille */
const MODS={
  freres:{n:'Missiles Frelon',t:'arme',m:4,x:l=>`${l*2} missiles guidés toutes les secondes`},
  orbes:{n:'Orbes gardiens',t:'arme',m:4,x:l=>`${l+1} orbes tournent autour de vous, blessent et arrêtent les tirs`},
  arc:{n:'Arc voltaïque',t:'arme',m:4,x:l=>`L’éclair frappe ${l+2} ennemis à la chaîne`},
  ailier:{n:'Ailier',t:'arme',m:2,x:l=>`${l} drone${l>1?'s':''} tire${l>1?'nt':''} à vos côtés`},
  lames:{n:'Lames latérales',t:'arme',m:3,x:l=>`Deux lames d’énergie, dégâts ${l*100-20} %`},
  pulsar:{n:'Pulsar',t:'arme',m:3,x:l=>`Une onde dissipe les tirs proches toutes les ${7-l} secondes`},
  degats:{n:'Surcharge',t:'tir',m:5,x:l=>`Dégâts +${l*15} %`},
  cadence:{n:'Cadence',t:'tir',m:4,x:l=>`Tir ${l*14} % plus rapide`},
  multi:{n:'Canons multiples',t:'tir',m:3,x:l=>`${l*2} tirs de plus en éventail`},
  perce:{n:'Perforation',t:'tir',m:2,x:l=>`Les tirs traversent ${l} ennemi${l>1?'s':''}`},
  ricoche:{n:'Ricochet',t:'tir',m:2,x:l=>`Un tir qui touche rebondit vers ${l} autre${l>1?'s':''} cible${l>1?'s':''}`},
  crit:{n:'Œil de faucon',t:'tir',m:4,x:l=>`${l*9} % de chances de tripler les dégâts`},
  explo:{n:'Réaction en chaîne',t:'tir',m:3,x:l=>`Les ennemis détruits explosent, dégâts ${l*40}`},
  gel:{n:'Cryo',t:'tir',m:2,x:l=>`Vos tirs ralentissent les ennemis de ${l*20} %`},
  coque:{n:'Blindage',t:'vie',m:3,x:()=>'Un point de bouclier de plus, et un soin'},
  soin:{n:'Nanites',t:'vie',m:2,x:l=>`Répare un point toutes les ${l>1?28:45} secondes sans dégât`},
  sang:{n:'Récupération',t:'vie',m:2,x:l=>`Un point réparé tous les ${l>1?55:90} ennemis détruits`},
  phenix:{n:'Dernier souffle',t:'vie',m:1,x:()=>'Revenez une fois à la vie, dans une nova'},
  aimant:{n:'Champ magnétique',t:'aide',m:2,x:l=>`Attire les cristaux de ${l>1?'très ':''}loin, et +${l*20} % de cristaux`},
  frole:{n:'Danseur',t:'aide',m:3,x:l=>`Frôler un tir rend ${l*50} % d’énergie en plus`},
  lent:{n:'Distorsion',t:'aide',m:2,x:l=>`Tirs ennemis ${l*9} % plus lents`},
  special:{n:'Condensateur',t:'aide',m:3,x:l=>`Spécial ${l*20} % moins cher`},
  /* fusions : deux modules au niveau 2 */
  f1:{n:'Nuée ardente',t:'fusion',m:1,x:()=>'Les missiles explosent en grappe',q:['freres','explo']},
  f2:{n:'Tempête',t:'fusion',m:1,x:()=>'L’arc voltaïque frappe deux fois plus souvent et triple les dégâts critiques',q:['arc','crit']},
  f3:{n:'Couronne de givre',t:'fusion',m:1,x:()=>'Les orbes gèlent leurs victimes et doublent leurs dégâts',q:['orbes','gel']},
  f4:{n:'Escadrille',t:'fusion',m:1,x:()=>'Deux ailiers de plus, avec toute votre puissance',q:['ailier','multi']},
  f5:{n:'Supernova',t:'fusion',m:1,x:()=>'Chaque Pulsar blesse tous les ennemis à l’écran',q:['pulsar','degats']}
},MK=Object.keys(MODS);
const SHOP={coque:{n:'Coque',x:'Bouclier de départ',v:l=>`+${l}`,m:2,c:[400,1200]},canon:{n:'Canons',x:'Dégâts',v:l=>`+${l*6} %`,m:5,c:[120,240,420,700,1100]},energie:{n:'Réacteur',x:'Énergie gagnée',v:l=>`+${l*12} %`,m:3,c:[150,400,800]},aimant:{n:'Aimant',x:'Portée de ramassage',v:l=>`+${l*30} %`,m:3,c:[80,200,450]},choix:{n:'Atelier de bord',x:'Modules proposés',v:l=>`${3+l}`,m:1,c:[900]},depart:{n:'Arsenal',x:'Modules au départ',v:l=>`${l}`,m:2,c:[500,1500]}};
/* ennemis : hp, r rayon, sc points, e mode de tir */
const FOES={
  eclat:{n:'Éclat',hp:14,r:.34,sc:50,f:'rien'},guepe:{n:'Guêpe',hp:24,r:.38,sc:80,f:'vise',T:2.1},essaim:{n:'Essaim',hp:7,r:.24,sc:30,f:'rien'},lame:{n:'Lame',hp:30,r:.4,sc:120,f:'rien'},
  mine:{n:'Mine',hp:34,r:.42,sc:90,f:'mine'},croiseur:{n:'Croiseur',hp:130,r:.72,sc:400,f:'eventail',T:1.7},sniper:{n:'Tireur',hp:62,r:.45,sc:260,f:'rayon',T:3.3},bastion:{n:'Bastion',hp:230,r:.85,sc:600,f:'anneau',T:2.4},
  tisseur:{n:'Tisseur',hp:150,r:.62,sc:500,f:'spirale',T:.11},porteur:{n:'Porteur',hp:280,r:.95,sc:800,f:'pond',T:2.3},fantome:{n:'Fantôme',hp:90,r:.48,sc:380,f:'triple',T:1.5},roc:{n:'Roche',hp:95,r:.8,sc:150,f:'rien'},caillou:{n:'Éclat de roche',hp:22,r:.38,sc:40,f:'rien'},
  elite:{n:'Élite',hp:640,r:1.05,sc:2500,f:'elite',T:2.2}
};
/* ==================== 2. tirs ennemis ==================== */
/* formes : 0 perle, 1 aiguille, 2 losange, 3 anneau, 4 grosse orbe ; couleurs : 0 rose, 1 bleu, 2 ambre, 3 vert, 4 violet */
function eb(W,x,y,a,sp,o){
  if(W.eb.length>=900)return null;o=o||{};const s=sp*W.bs;const b={x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:o.r||.13,k:o.k||0,c:o.c||0,t:0,w:o.w||0,ac:o.ac||0,mx:(o.mx||9)*W.bs,g:0,sz:o.sz||1,ex:o.ex||0};W.eb.push(b);return b;
}
const aim=(W,x,y)=>Math.atan2(W.p.y-y,W.p.x-x),num=(W,n)=>Math.max(1,Math.round(n*W.bc));
const fan=(W,x,y,a,n,sp,v,o)=>{n=num(W,n);for(let i=0;i<n;i++)eb(W,x,y,a+(n>1?(i/(n-1)-.5)*sp:0),v,o)};
const ringB=(W,x,y,n,v,a0,o)=>{n=num(W,n);for(let i=0;i<n;i++)eb(W,x,y,a0+i/n*TAU,v,o)};
/* rayon ennemi : annoncé pendant wn secondes, puis brûlant pendant T ; suit son porteur s'il en a un */
const laser=(W,o)=>{const l=Object.assign({t:0,wn:1,T:.7,w:.22,L:26,w0:0,c:0,va:0},o);W.lz.push(l);ev(W,'warn',{x:l.x,y:l.y});return l};
const ev=(W,k,o)=>{if(W.ev.length<500)W.ev.push(Object.assign({k},o))};
/* tir de chaque genre d'ennemi, appelé quand son chargeur est prêt */
const FIRE={
  vise(W,e){const a=aim(W,e.x,e.y);fan(W,e.x,e.y,a,W.sec>2?3:1,.34,3.9,{k:1,c:0});return 1},
  eventail(W,e){e.n=(e.n||0)+1;fan(W,e.x,e.y-.4,aim(W,e.x,e.y),e.n%2?5:6,1.05,3.3,{c:2});return 1},
  anneau(W,e){e.n=(e.n||0)+1;ringB(W,e.x,e.y,14,2.5,e.n*.22,{c:4,k:2});return 1},
  spirale(W,e){e.a=(e.a||0)+.42;for(let i=0;i<2;i++)eb(W,e.x,e.y,e.a+i*PI,2.7,{c:3});return 1},
  triple(W,e){const a=aim(W,e.x,e.y);for(let i=0;i<num(W,3);i++)eb(W,e.x,e.y,a,3+i*.8,{c:4,k:1});return 1},
  rayon(W,e){laser(W,{x:e.x,y:e.y,a:aim(W,e.x,e.y),wn:1.05,T:.45,w:.17,c:0,own:e.id});return 1},
  pond(W,e){for(const s of [-1,1])spawn(W,'essaim',{mv:'chase',x:e.x+s*.7,y:e.y-.3,d:s,v:4.6});return 1},
  elite(W,e){e.n=(e.n||0)+1;if(e.n%3===0){for(const s of [-.5,0,.5])laser(W,{x:e.x,y:e.y,a:-PI/2+s,wn:.9,T:.6,w:.2,c:4,own:e.id,rel:1})}else if(e.n%3===1)ringB(W,e.x,e.y,18,2.8,e.n,{c:2,k:2});else for(let i=0;i<3;i++)fan(W,e.x,e.y,aim(W,e.x,e.y),5,.9,2.6+i*.7,{c:0,k:1});return 1}
};
/* ==================== 3. formations et secteurs ==================== */
/* déplacements : position en fonction du temps de vol ; rendent vrai quand l'ennemi a fini */
const MOVE={
  dive(e,t,W){e.x=e.x0+Math.sin(t*e.f+e.ph)*e.am;e.y=W.H+1-e.v*t;return e.y<-1.5},
  sweep(e,t,W){const u=t*e.v/12;e.x=e.d*(6.2-12.4*u);e.y=e.y0-Math.sin(u*PI)*e.am;return u>1.02},
  loop(e,t,W){const u=t*e.v/15,q=1-u,d=e.d,X=[d*2.5,d*5.6,-d*5.4,-d*6.5],H=W.H,Y=[H+1,H*.42,H*.38,H*.95],B=[q*q*q,3*q*q*u,3*q*u*u,u*u*u];e.x=B[0]*X[0]+B[1]*X[1]+B[2]*X[2]+B[3]*X[3];e.y=B[0]*Y[0]+B[1]*Y[1]+B[2]*Y[2]+B[3]*Y[3];return u>1.01},
  hover(e,t,W){const a=Math.min(1,t/1.3),s=1-Math.pow(1-a,3);let y=lerp(W.H+1.4,e.hy,s);if(t>e.T)y+=Math.pow(t-e.T,2)*2.4;e.x=lerp(e.x0,e.hx,s)+Math.sin(t*.9+e.ph)*.5*a;e.y=y+Math.sin(t*1.4+e.ph)*.16;return y>W.H+2.2},
  drift(e,t,W){e.x=e.x0+Math.sin(t*.5+e.ph)*e.am;e.y=W.H+1.2-e.v*t;return e.y<-1.6},
  chase(e,t,W,dt){ /* se cale, puis fonce */
    if(t<.55){e.y-=dt*1.2;e.x+=e.d*dt*1.6;e.ca=aim(W,e.x,e.y)}else{const a=aim(W,e.x,e.y);let d=a-e.ca;d=((d+PI)%TAU+TAU)%TAU-PI;e.ca+=clamp(d,-1.3*dt,1.3*dt);e.x+=Math.cos(e.ca)*e.v*1.25*dt;e.y+=Math.sin(e.ca)*e.v*1.25*dt}return e.y<-1.5||Math.abs(e.x)>7.5||t>9},
  ram(e,t,W,dt){ /* lame : annonce sa trajectoire, puis traverse l'écran */
    if(t<.9){e.x=e.x0;e.y=lerp(W.H+1,W.H-1.6,Math.min(1,t/.6));e.ca=aim(W,e.x,e.y);e.warn=t>.4?1:0}else{e.warn=0;const s=13*(t-.9);e.x+=Math.cos(e.ca)*(4+s)*dt;e.y+=Math.sin(e.ca)*(4+s)*dt}return e.y<-1.5||Math.abs(e.x)>7},
  blink(e,t,W,dt){const n=Math.floor(t/2.1),u=t/2.1-n;if(n!==e.bn){e.bn=n;e.hx=(W.R()*2-1)*3.9;e.hy=W.H*(.6+W.R()*.28)}e.al=u<.16?u/.16:u>.84?(1-u)/.16:1;e.x=e.hx;e.y=e.hy-u*.5;e.gh=e.al<.6;return t>e.T},
  rock(e,t,W,dt){e.x=e.x0+e.vx*t;e.y=e.y1-e.v*t;return e.y<-1.8||Math.abs(e.x)>7.5}
};
function spawn(W,k,o){
  const F=FOES[k],h=F.hp*W.hpm*(o.hp||1);const e=Object.assign({id:W.id++,k,F,x:0,y:W.H+2,x0:0,y0:W.H*.7,f:1.6,am:.8,ph:W.R()*TAU,v:3,d:1,hx:0,hy:W.H*.72,T:7,t:0,hp:h,max:h,r:F.r,ft:F.T?F.T*(.35+W.R()*.5):1e9,hit:0,fz:0,al:1,px:0},o);if(e.mv==='drift'||e.mv==='dive')e.y=W.H+1.2;e.px=e.x;W.en.push(e);return e;
}
const FORM={
  vee(W,k,n){const c=(W.R()*2-1)*2.2;for(let i=0;i<n;i++){const s=i-(n-1)/2;W.q.push([Math.abs(s)*.16,k,{mv:'dive',x0:clamp(c+s*.85,-4.5,4.5),v:3.4,am:.35,ph:0}])}return .8},
  file(W,k,n){const d=W.R()<.5?-1:1;for(let i=0;i<n;i++)W.q.push([i*.22,k,{mv:'loop',d,v:5.2}]);return n*.22},
  double(W,k,n){for(let i=0;i<n;i++)for(const d of [-1,1])W.q.push([i*.26,k,{mv:'loop',d,v:5}]);return n*.26},
  cote(W,k,n){const d=W.R()<.5?-1:1,y0=W.H*(.62+W.R()*.26);for(let i=0;i<n;i++)W.q.push([i*.24,k,{mv:'sweep',d,y0,am:2+W.R()*.1,v:4.6}]);return n*.24},
  croix(W,k,n){const y0=W.H*.84;for(let i=0;i<n;i++){W.q.push([i*.28,k,{mv:'sweep',d:1,y0,am:2.6,v:4.4}]);W.q.push([i*.28+.14,k,{mv:'sweep',d:-1,y0:y0-1.6,am:-1.2,v:4.4}])}return n*.28},
  pluie(W,k,n){for(let i=0;i<n;i++)W.q.push([i*.2,k,{mv:'dive',x0:(W.R()*2-1)*4.4,v:3+W.R()*1.8,am:.5,f:1+W.R()}]);return n*.2},
  ligne(W,k,n){const hy=W.H*(.7+W.R()*.14);for(let i=0;i<n;i++){const hx=n>1?lerp(-3.7,3.7,i/(n-1)):(W.R()*2-1)*2;W.q.push([i*.14,k,{mv:'hover',x0:hx*1.3,hx,hy:hy+(i%2)*.9,T:6.5}])}return .8},
  sol(W,k,n){for(let i=0;i<n;i++)W.q.push([i*.45,k,{mv:'drift',x0:(W.R()*2-1)*4.1,v:1.7+W.R()*.7,am:.4}]);return n*.4},
  lames(W,k,n){for(let i=0;i<n;i++)W.q.push([i*.42,k,{mv:'ram',x0:(W.R()*2-1)*4.2}]);return n*.42},
  clins(W,k,n){for(let i=0;i<n;i++)W.q.push([i*.5,k,{mv:'blink',T:12,bn:-1}]);return 1},
  rocs(W,k,n){for(let i=0;i<n;i++)W.q.push([i*.55,k,{mv:'rock',x0:(W.R()*2-1)*4.2,y1:W.H+1.4,vx:(W.R()*2-1)*.35,v:1.5+W.R()*.9}]);return n*.5}
};
/* secteurs : réservoir de vagues [formation, ennemi, nombre, poids, escorte] */
const SECT=[
  {n:'Mer de nuages',x:'Les éclaireurs du Chœur percent le ciel.',boss:'raie',W:[['vee','eclat',7],['file','eclat',9],['double','eclat',6],['pluie','guepe',6],['cote','guepe',7],['ligne','croiseur',1,'eclat'],['sol','mine',5,'guepe'],['croix','eclat',6],['ligne','guepe',5]]},
  {n:'Nécropole néon',x:'La ville ne dort plus. Elle obéit.',boss:'citadelle',W:[['double','guepe',5],['lames','lame',5,'eclat'],['ligne','sniper',3],['ligne','croiseur',2,'eclat'],['croix','guepe',6],['file','essaim',16],['sol','mine',6,'guepe'],['pluie','guepe',9],['ligne','sniper',2,'lame']]},
  {n:'Anneaux de Kérys',x:'Un serpent de glace dort dans les anneaux.',boss:'leviathan',W:[['rocs','roc',6,'guepe'],['ligne','bastion',1,'guepe'],['rocs','roc',8],['lames','lame',7],['ligne','croiseur',2,'guepe'],['ligne','sniper',4],['croix','essaim',12],['ligne','bastion',2],['file','guepe',10]]},
  {n:'Abysse de corail',x:'Ici, la lumière appartient à autre chose.',boss:'reine',W:[['ligne','tisseur',1,'essaim'],['ligne','porteur',1,'guepe'],['pluie','essaim',22],['ligne','tisseur',2],['sol','mine',9,'essaim'],['ligne','bastion',1,'lame'],['double','guepe',8],['ligne','porteur',1,'sniper'],['ligne','croiseur',3]]},
  {n:'Forge stellaire',x:'Deux soleils captifs gardent la Forge.',boss:'jumeaux',W:[['clins','fantome',3],['lames','lame',9,'guepe'],['ligne','sniper',5],['ligne','tisseur',2,'essaim'],['clins','fantome',4,'mine'],['ligne','bastion',2,'guepe'],['ligne','porteur',2],['croix','guepe',10],['ligne','croiseur',3,'lame']]},
  {n:'La Couronne',x:'Le Chœur chante. Faites-le taire.',boss:'choeur',W:[['ligne','tisseur',2,'sniper'],['clins','fantome',5],['ligne','porteur',2,'lame'],['ligne','bastion',3],['ligne','sniper',6],['double','guepe',12],['rocs','roc',7,'fantome'],['lames','lame',12],['ligne','tisseur',3]]}
];
function wave(W){
  const S=SECT[W.sec].W;let i;do i=W.R()*S.length|0;while(W.last.includes(i));W.last.push(i);if(W.last.length>4)W.last.shift();
  const [f,k,n,esc]=S[i],g=1+W.sub*.13+W.loop*.18;let m=n>3?Math.round(n*g*(W.diff==='as'?1.2:1)):n+(W.R()<(g-1)*1.3?1:0);const q0=W.q.length;let t=FORM[f](W,k,m);
  if(esc){const q1=W.q.length,F2=esc==='lame'?'lames':esc==='sniper'?'ligne':esc==='fantome'?'clins':esc==='mine'?'sol':W.R()<.5?'double':'pluie';t=Math.max(t,1.2+FORM[F2](W,esc,esc==='sniper'||esc==='fantome'?2:Math.round(4*g)));for(let j=q1;j<W.q.length;j++)W.q[j][0]+=1.2}
  for(let j=q0;j<W.q.length;j++)W.q[j][0]+=W.t;W.q.sort((a,b)=>a[0]-b[0]);W.wt=W.t+t+5.2;
}
/* ==================== 4. boss ==================== */
/* attaques : f(boss, monde, temps dans l'attaque, dt, mémoire) ; tic rend vrai à chaque période */
const tic=(m,k,t,T)=>{const n=Math.floor(t/T);if(n!==m[k]){m[k]=n;return true}return false};
const ATK={
  spirale:(arms,T,v,c,w)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){m.q=(m.q||0)+.19+(w||0);ringB(W,b.x,b.y,arms,v,m.q,{c})}},
  doubleSp:(arms,T,v)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){m.q=(m.q||0)+.17;ringB(W,b.x,b.y,arms,v,m.q,{c:0});ringB(W,b.x,b.y,arms,v*.82,-m.q*1.3,{c:1,k:2})}},
  eventails:(n,sp,v,T)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T))for(let i=0;i<3;i++)fan(W,b.x,b.y-.6,aim(W,b.x,b.y),n,sp,v+i*.65,{c:2,k:1})},
  anneaux:(n,v,T)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){m.i=(m.i||0)+1;ringB(W,b.x,b.y,n,v,m.i*.13,{c:m.i%2?4:1,k:2})}},
  fleur:(n,T)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){m.i=(m.i||0)+1;const w=m.i%2?.55:-.55;ringB(W,b.x,b.y,n,2.7,m.i*.3,{c:m.i%2?0:3,w})}},
  pluie:(T,v)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){const c=Math.sin(t*.7)*3.4;for(let i=0;i<num(W,2);i++){let x=(W.R()*2-1)*5;if(Math.abs(x-c)>1)eb(W,x,W.H+.3,-PI/2+(W.R()-.5)*.12,v*(.8+W.R()*.5),{c:1,k:1})}}},
  mur:(T,v)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){const g=clamp((m.g===undefined?0:m.g)+(W.R()*2-1)*2.1,-3.4,3.4);m.g=g;for(let x=-5;x<=5;x+=.62)if(Math.abs(x-g)>1.05)eb(W,x,W.H+.2,-PI/2,v,{c:2,k:3,r:.16})}},
  croix:(n,T,va)=>(b,W,t,dt,m)=>{if(!m.o){m.o=1;const s=W.R()<.5?-1:1;for(let i=0;i<n;i++)laser(W,{x:b.x,y:b.y,a:i/n*TAU+.4,wn:1.3,T:T-1.5,w:.24,c:4,own:b.id,rel:1,va:va*s})}},
  balais:(T)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,2.6)){const s=(m.i=(m.i||0)+1)%2?1:-1;laser(W,{x:b.x+s*1.4,y:b.y,a:-PI/2+s*1.05,wn:.95,T:1.35,w:.24,c:0,own:b.id,dx:s*1.4,va:-s*1.15})}if(tic(m,'b',t,.9))fan(W,b.x,b.y,-PI/2+Math.sin(t)*.5,6,1.5,2.7,{c:2})},
  traits:(T,n)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)){const a=aim(W,b.x,b.y);for(let i=0;i<num(W,n);i++)for(const s of [-1,1])eb(W,b.x+s*1.3,b.y,a+s*.05,3.4+i*.55,{c:0,k:1})}},
  orbes:(T)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T))for(const s of W.diff==='recrue'?[0]:[-.45,.45])eb(W,b.x,b.y,aim(W,b.x,b.y)+s,2.5,{k:4,c:4,r:.38,sz:1,ex:1.25})},
  essaim:(T,n)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T)&&W.en.length<16)for(let i=0;i<n;i++)spawn(W,'essaim',{mv:'chase',x:b.x+(i-(n-1)/2)*.5,y:b.y-.5,d:i%2?1:-1,v:4.4})},
  lasers:(T)=>(b,W,t,dt,m)=>{if(tic(m,'a',t,T))for(let i=0;i<3;i++)laser(W,{x:clamp(W.p.x+(i-1)*2.4+(W.R()-.5),-4.7,4.7),y:W.H+1,a:-PI/2,wn:1.05,T:.55,w:.3,c:1})},
  charge:()=>(b,W,t,dt,m)=>{ /* se cale au-dessus du vaisseau, puis tombe */
    if(t<1){b.ox+=(W.p.x-b.x)*dt*2.5;m.w=0}else if(t<1.7){if(!m.w){m.w=1;ev(W,'warn',{x:b.x,y:b.y});W.colw={x:b.x,t:.7}}}else if(t<2.5)b.oy-=dt*17*Math.min(1,(t-1.7)*3);else b.oy+=(0-b.oy)*dt*2.4;if(t>2.3&&!m.r){m.r=1;ringB(W,b.x,b.y,22,3,.1,{c:2,k:2})}}
};
/* parties : p [dx,dy,rayon,part des points de vie, maillage] ; phases : suites d'attaques [durée, attaque, autre attaque…] */
const BOSS={
  raie:{n:'Raie-Mère',hp:3000,r:1.15,y:.78,sw:[2.3,.5,.5,1.1],p:[[-1.9,-.1,.55,.12,'aile'],[1.9,-.1,.55,.12,'aile']],ph:[
    [[6,ATK.eventails(5,1.1,2.7,1.5)],[6,ATK.spirale(3,.13,2.8,1)]],[[7,ATK.anneaux(16,2.5,1),ATK.traits(2.2,3)],[3.6,ATK.charge()],[6,ATK.pluie(.16,3.4)]],[[7,ATK.doubleSp(4,.14,2.8)],[3.6,ATK.charge()],[7,ATK.eventails(7,1.5,2.9,1.2),ATK.pluie(.3,3)]]]},
  citadelle:{n:'Citadelle',hp:3600,r:1.2,y:.79,sw:[1.2,.35,.2,.8],p:[[-2.3,.1,.5,.1,'tour'],[2.3,.1,.5,.1,'tour'],[-1.25,-.9,.45,.08,'tour'],[1.25,-.9,.45,.08,'tour']],ph:[
    [[7,ATK.traits(1.1,4),ATK.anneaux(12,2.2,1.8)],[6.5,ATK.mur(1.25,2.8)]],[[7,ATK.croix(3,7,.24)],[7,ATK.lasers(1.9),ATK.eventails(4,.8,2.8,1.6)]],[[8,ATK.croix(4,8,.27),ATK.anneaux(9,2.1,1.7)],[7,ATK.mur(1.05,3.2),ATK.traits(2,3)],[6,ATK.balais(6)]]]},
  leviathan:{n:'Léviathan',hp:4600,r:.95,y:.74,worm:12,sw:[3.3,.62,1.9,1.05],p:[],ph:[
    [[7,ATK.eventails(5,1,2.9,1.4)],[7,ATK.spirale(4,.16,2.6,1)]],[[7,ATK.fleur(12,.75)],[7,ATK.pluie(.13,3.8),ATK.traits(2.1,3)]],[[7,ATK.doubleSp(5,.15,2.9)],[7,ATK.lasers(1.7),ATK.fleur(9,1.1)],[6,ATK.anneaux(22,3,.85)]]]},
  reine:{n:'Reine des abysses',hp:5400,r:1.25,y:.77,sw:[1.9,.42,.7,.9],p:[[-1.7,-.6,.5,.09,'bulbe'],[1.7,-.6,.5,.09,'bulbe'],[0,-1.5,.5,.09,'bulbe']],ph:[
    [[7,ATK.orbes(1.8)],[7,ATK.fleur(13,.7)]],[[7,ATK.essaim(1.9,3),ATK.anneaux(14,2.3,1.4)],[7,ATK.doubleSp(5,.16,2.6)],[6,ATK.orbes(1.4),ATK.traits(1.9,3)]],[[8,ATK.fleur(16,.6),ATK.orbes(2.4)],[7,ATK.croix(5,7,.25),ATK.essaim(2.4,2)],[7,ATK.spirale(6,.13,2.9,3,.05)]]]},
  jumeaux:{n:'Soleils jumeaux',hp:5800,r:.95,y:.74,twin:1,sw:[0,.3,.4,.7],p:[],ph:[
    [[7,ATK.spirale(3,.15,2.7,2)],[7,ATK.eventails(4,.8,3,1.2)]],[[7,ATK.fleur(8,.7)],[7,ATK.lasers(1.8),ATK.spirale(2,.16,2.6,0)],[6,ATK.anneaux(14,2.8,1)]],[[7,ATK.doubleSp(4,.15,3)],[7,ATK.balais(7)],[7,ATK.fleur(10,.55),ATK.traits(2,3)]]]},
  choeur:{n:'Le Chœur',hp:8200,r:1.3,y:.76,sw:[1.5,.3,.5,.6],orb:1,p:[[0,2.1,.5,.08,'voix'],[2.1,0,.5,.08,'voix'],[0,-2.1,.5,.08,'voix'],[-2.1,0,.5,.08,'voix']],ph:[
    [[7,ATK.doubleSp(4,.15,2.7)],[7,ATK.mur(1.1,3),ATK.traits(2.2,3)]],[[7,ATK.croix(4,7,.3),ATK.anneaux(11,2.3,1.5)],[7,ATK.orbes(1.3),ATK.fleur(9,1)],[6,ATK.essaim(1.6,4)]],[[7,ATK.balais(7)],[7,ATK.lasers(1.4),ATK.spirale(5,.15,2.6,3)],[7,ATK.fleur(18,.55)]],[[9,ATK.doubleSp(6,.13,3)],[8,ATK.croix(5,8,.3),ATK.orbes(2.2)],[8,ATK.fleur(16,.6),ATK.pluie(.18,3.6)],[3.6,ATK.charge()]]]}
};
function bossIn(W,k){
  const B=BOSS[k],h=B.hp*W.hpm*W.bhp,mk=(o)=>{const e=Object.assign({id:W.id++,k:'boss',bk:k,B,F:{sc:20000,hp:1},x:0,y:W.H+3,ox:0,oy:0,t:0,hp:h,max:h,r:B.r,hit:0,fz:0,al:1,px:0,ph:0,ai:0,at:0,mem:[{},{}],boss:1,inv:1,parts:[],ang:0},o);W.en.push(e);return e};
  const b=mk({});W.boss=b;if(B.twin){b.hp=b.max=h/2;const c=mk({tw:b.id,sd:1});c.hp=c.max=h/2;b.sd=-1;b.tw=c.id}
  for(const [dx,dy,r,f,m] of B.p){const p={id:W.id++,k:'part',pk:m,own:b,F:{sc:1500,hp:1},dx,dy,x:0,y:W.H+3,t:0,hp:h*f,max:h*f,r,hit:0,fz:0,al:1,px:0};b.parts.push(p);W.en.push(p)}
  if(B.worm){b.trail=[];for(let i=0;i<B.worm;i++){const p={id:W.id++,k:'part',pk:'anneau',own:b,seg:i+1,F:{sc:0,hp:1},x:0,y:W.H+4,t:0,hp:1e9,max:1e9,r:.62-.022*i,hit:0,fz:0,al:1,px:0,thru:.35};b.parts.push(p);W.en.push(p)}}
  ev(W,'boss',{b});return b;
}
function bossStep(W,b,dt){
  const B=b.B,s=B.sw,en=Math.min(1,b.t/2.2),y=W.H*B.y;b.t+=dt;b.inv=b.t<2.3||b.brk>0?1:0;if(b.brk>0)b.brk-=dt;
  if(b.ai!=='c'){b.ox*=1-dt*.7}
  if(B.twin){const o=W.en.find(q=>q.id===b.tw),a=b.t*.8+(b.sd<0?PI:0),R=o?2.5:1.3;b.x=Math.cos(a)*R;b.y=lerp(W.H+3,y+Math.sin(a)*(o?1.25:.5),1-Math.pow(1-en,3));b.rage=!o}
  else{b.x=clamp(Math.sin(b.t*s[1]*1.25)*s[0]+b.ox,-4,4)*en;b.y=lerp(W.H+3.2,y+Math.sin(b.t*s[3])*s[2],1-Math.pow(1-en,3))+b.oy}
  if(B.orb)b.ang+=dt*(.45+b.ph*.18);
  if(b.trail){b.trail.unshift([b.x,b.y]);if(b.trail.length>B.worm*16+20)b.trail.pop()}
  for(const p of b.parts){if(p.seg){const q=b.trail[Math.min(b.trail.length-1,p.seg*16)];p.px=p.x;p.x=q[0];p.y=q[1]+p.seg*.05;p.inv=b.inv;p.a=Math.atan2(b.trail[Math.max(0,Math.min(b.trail.length-1,p.seg*16-8))][1]-p.y,b.trail[Math.max(0,Math.min(b.trail.length-1,p.seg*16-8))][0]-p.x)}else{const c=Math.cos(b.ang),n=Math.sin(b.ang);p.x=b.x+p.dx*c-p.dy*n;p.y=b.y+p.dx*n+p.dy*c;p.inv=b.inv}}
  if(b.inv)return;
  /* phases : selon les points de vie */
  const N=B.ph.length,tot=B.twin?W.en.filter(q=>q.boss).reduce((a,q)=>a+q.hp,0)/(b.max*2):b.hp/b.max,ph=clamp(Math.floor((1-tot)*N),0,N-1);
  if(ph>b.ph){b.ph=ph;b.ai=0;b.at=0;b.mem=[{},{}];b.brk=1.3;b.inv=1;b.oy=0;clearB(W,1);W.lz.length=0;ev(W,'phase',{x:b.x,y:b.y,b});drop(W,b.x,b.y,8);return}
  const L=B.ph[b.ph],A=L[b.ai%L.length];b.at+=dt;for(let i=1;i<A.length;i++)A[i](b,W,b.at,dt,b.mem[i-1]);if(b.at>=A[0]){b.ai++;b.at=-.9;b.mem=[{},{}];b.oy=0}
  /* canons des parties encore debout */
  if(!B.worm)for(const p of b.parts)if(p.hp>0){p.t+=dt;if(tic(p,'tk',p.t+p.dx*.3,2.7/(W.bc>1?1.15:1))&&p.t>1)fan(W,p.x,p.y,aim(W,p.x,p.y),2,.3,3.1,{c:1,k:1})}
  if(B.worm&&tic(b,'wk',b.t,.55)){const p=b.parts[(b.wi=(b.wi||0)+3)%b.parts.length];const a=(p.a||0)+PI/2;for(const s of [0,PI])eb(W,p.x,p.y,a+s,2.4,{c:1,k:2})}
}
/* efface les tirs ; g : les change en cristaux */
function clearB(W,g){for(const b of W.eb){if(g&&W.dr.length<160&&W.R()<.35)W.dr.push(gem(b.x,b.y,W));ev(W,'pop',{x:b.x,y:b.y,c:b.c})}W.eb.length=0}
/* ==================== 5. calcul d'un instant ==================== */
const gem=(x,y,W,big)=>({x,y,vx:(W.R()*2-1)*1.6,vy:W.R()*2.2+.4,t:0,k:big||'c'});
const drop=(W,x,y,n)=>{for(let i=0;i<n&&W.dr.length<170;i++)W.dr.push(gem(x+(W.R()-.5)*.5,y+(W.R()-.5)*.5,W))};
/* o : {mode, sec, diff, ship, H, seed, up (hangar), mut} */
function newWorld(o){
  const D=DIFF[o.diff]||DIFF.pilote,S=SHIPS[o.ship]||SHIPS.aile,up=o.up||{},W={o,mode:o.mode,diff:o.diff||'pilote',D,sec:o.sec||0,H:o.H||20,R:rng(o.seed||7),t:0,id:1,pb:[],eb:[],en:[],dr:[],lz:[],q:[],ev:[],zo:[],last:[],score:0,chain:0,mul:1,best:1,mods:{},kills:0,seen:0,hits:0,graze:0,cry:0,sub:0,wv:0,loop:0,wt:0,boss:null,over:0,phase:'in',pt:0,ts:1,secs:[],time:0,up};
  W.bs=D.sp;W.bc=D.ct;W.bhp=1;const p=W.p={x:0,y:-1.5,tx:0,ty:3,ship:o.ship||'aile',S,hp:0,max:S.hp+(up.coque||0),inv:2,lv:1,nrj:40,cd:0,vx:0,sp:0,cs:{},au:0,rg:0,kl:0};p.hp=p.max;W.dmg=1+(up.canon||0)*.06;
  W.len=o.mode==='camp'?3:2;W.free=(up.depart||0)+(o.mode==='titans'?3:0);if(o.mode==='pluie'){W.noGun=1}if(o.sec0!==undefined)W.sec=o.sec0;scale(W);return W;
}
function scale(W){const d=W.mode==='camp'?W.sec:W.loop;W.hpm=W.D.hp*(1+d*(W.mode==='camp'?.42:.5)+(W.mode==='camp'?0:d*d*.05));if(W.mode!=='camp'){W.bs=W.D.sp*(1+Math.min(.32,d*.035));W.bc=W.D.ct*(1+Math.min(.8,d*.08))}W.bhp=1}
const M=(W,k)=>W.mods[k]||0;
/* trois modules au choix, pondérés vers ce qui est déjà commencé */
function offer(W,n){
  const ok=MK.filter(k=>{const m=MODS[k];if(m.q)return !M(W,k)&&m.q.every(q=>M(W,q)>=2);return M(W,k)<m.m}),out=[];for(const k of ok)if(MODS[k].q&&out.length<1)out.push(k);
  let g=0;while(out.length<n&&g++<200){const k=ok[W.R()*ok.length|0];if(!k||out.includes(k)||MODS[k].q)continue;if(W.noGun&&MODS[k].t!=='vie'&&MODS[k].t!=='aide')continue;if(W.R()<(M(W,k)?1:.62))out.push(k)}return out;
}
function take(W,k){W.mods[k]=M(W,k)+1;const p=W.p;if(k==='coque'){p.max++;p.hp=Math.min(p.max,p.hp+2)}ev(W,'mod',{m:k});return W.mods[k]}
const spCost=W=>100*(1-.2*M(W,'special'));
const nrj=(W,v)=>{const p=W.p;if(p.sp>0)return;const a=p.nrj,c=spCost(W);p.nrj=Math.min(c,p.nrj+v*(1+.12*(W.up.energie||0)));if(a<c&&p.nrj>=c)ev(W,'ready',{})};
function special(W){
  const p=W.p;if(p.nrj<spCost(W)||p.sp>0||W.over||p.dead)return false;p.nrj=0;const k=p.ship;ev(W,'special',{s:k,x:p.x,y:p.y});
  if(k==='aile'){W.zo.push({k:'nova',x:p.x,y:p.y,t:0,T:.9,r:0,R:26,d:190});p.inv=Math.max(p.inv,1.6);p.sp=.9}
  else if(k==='mante'){p.sp=3;p.inv=Math.max(p.inv,3.4)}else if(k==='narval'){p.sp=3;p.inv=Math.max(p.inv,1.2)}
  else if(k==='meduse'){p.sp=1.6;p.inv=Math.max(p.inv,1.4)}else{W.zo.push({k:'trou',x:p.x,y:Math.min(W.H-3,p.y+6),t:0,T:3.6,r:3.4,d:120});p.sp=1;p.inv=Math.max(p.inv,1)}return true;
}
function hurt(W,e,d,o){ /* d dégâts ; rend vrai si détruit */
  if(e.hp<=0||e.inv||e.gh)return false;o=o||{};let c=0;if(!o.pure){const q=M(W,'crit')*.09;if(q&&W.R()<q){d*=M(W,'f2')&&o.arc?6:3;c=1}d*=(1+.15*M(W,'degats'))*W.dmg}
  if(e.thru){const b=e.own;e.hit=1;return hurt(W,b,d*e.thru,{pure:1})}
  if(W.p.dead&&e.boss)return false;e.hp-=d;e.hit=1;if(M(W,'gel')&&!e.boss)e.fz=1.2;if(c)ev(W,'crit',{x:e.x,y:e.y,d});if(e.hp<=0){dead(W,e);return true}return false;
}
function dead(W,e){
  const p=W.p;e.gone=1;W.kills+=e.k==='part'?0:1;const s=Math.round(e.F.sc*W.mul*W.D.x);W.score+=s;W.chain+=e.boss?40:1;
  const big=e.boss||e.k==='elite'||e.k==='porteur'||e.k==='bastion'||e.k==='part';ev(W,'boom',{x:e.x,y:e.y,r:e.r,e,big,s});
  nrj(W,big?8:1.6);drop(W,e.x,e.y,e.boss?34:e.k==='elite'?14:big?7:e.r>.55?4:W.R()<.55?1:0);
  if(e.k==='croiseur'&&W.R()<.35||e.k==='porteur'||e.k==='elite')if(p.lv<5)W.dr.push(gem(e.x,e.y,W,'p'));if(e.k==='elite'&&p.hp<p.max)W.dr.push(gem(e.x,e.y,W,'v'));
  const x=M(W,'explo');if(x&&e.k!=='part'&&!e.boss){ev(W,'xp',{x:e.x,y:e.y,r:1.5});for(const q of W.en)if(q!==e&&q.hp>0&&hyp(q.x-e.x,q.y-e.y)<1.5+q.r)q.pend=(q.pend||0)+x*40*Math.sqrt(W.hpm)}
  const g=M(W,'sang');if(g&&++p.kl>=(g>1?55:90)){p.kl=0;if(p.hp<p.max){p.hp++;ev(W,'heal',{})}}
  if(e.k==='mine')ringB(W,e.x,e.y,9,2.5,W.R()*TAU,{c:2});if(e.k==='roc')for(let i=0;i<3;i++)spawn(W,'caillou',{mv:'rock',x0:e.x,y1:e.y,x:e.x,y:e.y,vx:(i-1)*1.7,v:2.2+W.R()});
  if(e.k==='part'&&!e.seg)clearB(W,0);
  if(e.boss){const o=W.en.find(q=>q.boss&&q!==e&&q.hp>0);if(o){o.ph=Math.max(o.ph,1);o.mem=[{},{}];ev(W,'phase',{x:e.x,y:e.y,b:o});W.boss=o}else{for(const q of e.parts||[])if(q.hp>0){q.hp=0;q.gone=1;ev(W,'boom',{x:q.x,y:q.y,r:q.r,e:q,big:!q.seg,s:0})}for(const q of W.en)if(!q.boss&&q.k!=='part'&&q.hp>0){q.hp=0;q.gone=1;ev(W,'boom',{x:q.x,y:q.y,r:q.r,e:q,s:0})}clearB(W,1);W.lz.length=0;W.q.length=0;W.boss=null;W.phase='fall';W.pt=0;ev(W,'bossdead',{x:e.x,y:e.y})}}
}
function hitMe(W){if(W.phase==='fall')return;
  const p=W.p;if(p.inv>0||p.dead||W.over)return;p.hp--;W.hits++;p.rg=0;p.inv=2.2;W.chain=Math.floor(W.chain*.4);ev(W,'hitp',{x:p.x,y:p.y,hp:p.hp});
  W.eb=W.eb.filter(b=>{const q=hyp(b.x-p.x,b.y-p.y)<3.4;if(q)ev(W,'pop',{x:b.x,y:b.y,c:b.c});return !q});if(p.lv>1&&W.diff==='as')p.lv--;
  if(p.hp<=0){if(M(W,'phenix')&&!p.ph){p.ph=1;p.hp=Math.ceil(p.max/2);p.inv=3.5;W.zo.push({k:'nova',x:p.x,y:p.y,t:0,T:.9,r:0,R:26,d:260});ev(W,'special',{s:'aile',x:p.x,y:p.y,phx:1})}else{p.dead=1;p.hp=0;W.phase='mort';W.pt=0;ev(W,'dead',{x:p.x,y:p.y})}}
}
/* le joueur relève son vaisseau : une fois par partie */
function revive(W){const p=W.p;p.dead=0;p.hp=p.max;p.inv=4;W.phase=W.ph0||'vagues';W.rev=1;W.eb.length=0;W.lz.length=0;W.zo.push({k:'nova',x:p.x,y:p.y,t:0,T:.9,r:0,R:26,d:200});ev(W,'special',{s:'aile',x:p.x,y:p.y,phx:1})}
const near=(W,x,y,m,not)=>{let b=null,v=m||99;for(const e of W.en){if(e.hp<=0||e.inv||e.gh||e.y>W.H+.2||not&&not.includes(e.id))continue;const d=hyp(e.x-x,e.y-y);if(d<v){v=d;b=e}}return b};
const pbul=(W,x,y,a,v,d,o)=>{if(W.pb.length<260)W.pb.push(Object.assign({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d,r:.16,k:0,t:0,pc:M(W,'perce'),rc:M(W,'ricoche'),h:null},o))};
/* armes : chaque vaisseau a la sienne, niveau 1 à 5 */
function guns(W,dt){
  const p=W.p,l=p.lv,k=p.ship,mu=M(W,'multi');p.beam=0;if(W.noGun||p.dead||W.phase==='in'&&W.pt<.8||W.phase==='fall'||W.phase==='choix')return;const rate=(1+.14*M(W,'cadence'));
  const every=(n,T)=>{p.cs[n]=(p.cs[n]||0)+dt*rate;if(p.cs[n]>=T){p.cs[n]-=T;if(p.cs[n]>T)p.cs[n]=0;return true}return false},U=PI/2;
  const extra=(d,v,o)=>{for(let i=1;i<=mu;i++)for(const s of [-1,1])pbul(W,p.x+s*.2,p.y+.3,U-s*(.1+i*.11),v,d*.75,o)};
  if(k==='aile'){if(every('m',.1)){const d=5.6+l*.9,w=l>2?[-.34,-.12,.12,.34]:[-.17,.17];for(const q of w)pbul(W,p.x+q,p.y+.5-Math.abs(q)*.7,U,27,d*(l>2?.62:1),{k:0});if(l>3)for(const s of [-1,1])pbul(W,p.x+s*.4,p.y+.1,U-s*.09,26,d*.5);extra(d,26);ev(W,'shot',{k:0})}}
  else if(k==='mante'){if(every('m',.17)){const n=5+l,d=5.6+l*.6;for(let i=0;i<n;i++){const u=i/(n-1)-.5;pbul(W,p.x+u*.5,p.y+.4,U-u*(1+mu*.12),22-Math.abs(u)*3,d,{k:1,life:1,r:.2})}extra(d,20,{k:1,life:1});ev(W,'shot',{k:1})}}
  else if(k==='narval'){p.beam=p.sp>0?0:.16+l*.035;const w=p.beam;p.cs.b=(p.cs.b||0)+dt;if(p.cs.b>=.05){p.cs.b-=.05;beam(W,p.x,p.y+.5,w,(3.3+l*.62)*rate,U);for(let i=1;i<=mu;i++)for(const s of [-1,1])beam(W,p.x,p.y+.4,.1,(3.3+l*.5)*rate*.35,U-s*i*.13);if(tic(p,'bs',W.t,.2))ev(W,'shot',{k:2})}}
  else if(k==='meduse'){if(every('m',.25-.018*l)){const n=2+(l>2?1:0)+(l>4?1:0);for(let i=0;i<n;i++)pbul(W,p.x+(i-(n-1)/2)*.45,p.y+.2,U+((i-(n-1)/2)*-.55),11,7.4+l*1.2,{k:3,hm:1,r:.2,ac:26});ev(W,'shot',{k:3})}if(every('n',.16)){pbul(W,p.x,p.y+.5,U,25,4.6+l*.7);extra(4.5,24)}}
  else if(every('m',.42-.02*l)){const d=34+l*6;pbul(W,p.x,p.y+.5,U,30,d,{k:4,r:.24,pc:3+M(W,'perce'),fr:l>1?4+l:4});for(let i=1;i<=mu;i++)for(const s of [-1,1])pbul(W,p.x+s*.3,p.y+.3,U-s*i*.12,28,d*.45,{k:4,r:.2,pc:2});ev(W,'shot',{k:4})}
  /* modules d'armes */
  const DM=Math.sqrt(W.hpm)*(1+.3*(l-1)),f=M(W,'freres');if(f&&(p.cs.f=(p.cs.f||0)+dt)>1.05){p.cs.f=0;for(let i=0;i<f*2;i++){const s=i%2?1:-1;pbul(W,p.x+s*.35,p.y,U-s*(1+.25*(i>>1)),8,15*DM,{k:3,hm:1,r:.2,ac:24,gr:M(W,'f1'),rc:0,pc:0})}ev(W,'shot',{k:3})}
  const a=M(W,'arc');if(a&&(p.cs.a=(p.cs.a||0)+dt*(M(W,'f2')?2:1))>.85){let c=near(W,p.x,p.y+2,8.5);if(c){p.cs.a=0;const pts=[[p.x,p.y+.3]],ids=[];for(let i=0;i<a+2&&c;i++){pts.push([c.x,c.y]);ids.push(c.id);hurt(W,c,(15+a*4)*DM,{arc:1});c=near(W,c.x,c.y,3.6,ids)}ev(W,'zap',{pts})}}
  const g=M(W,'lames');if(g){p.cs.l=(p.cs.l||0)+dt;if(p.cs.l>.09){p.cs.l=0;for(const e of W.en)if(e.hp>0&&Math.abs(e.y-p.y)<e.r+.35&&Math.abs(e.x-p.x)<2.1+e.r)hurt(W,e,(g*10-2)*DM)}}
  const u=M(W,'pulsar');if(u&&(p.cs.p=(p.cs.p||0)+dt)>7-u){p.cs.p=0;W.zo.push({k:'pulsar',x:p.x,y:p.y,t:0,T:.55,r:0,R:2.6+u*.7,d:0});if(M(W,'f5'))for(const e of W.en)if(e.y<W.H+.3)hurt(W,e,70*DM);ev(W,'pulse',{x:p.x,y:p.y,r:2.6+u*.7,all:M(W,'f5')})}
  const n=M(W,'ailier')*1+(M(W,'f4')?2:0);p.wing=n;if(n&&every('w',.15)){const q=M(W,'f4')?1:.6;for(let i=0;i<n;i++){const w=wingAt(W,i);pbul(W,w[0],w[1]+.2,U,25,(5+l)*q,{k:5})}}
}
const wingAt=(W,i)=>{const p=W.p,s=i%2?1:-1,r=1+(i>>1)*.75;return[clamp(p.x+s*r-(p.lag||0)*.35,-5,5),p.y-.35-(i>>1)*.35]};
function beam(W,x,y,w,d,a){const c=Math.cos(a),s=Math.sin(a);for(const e of W.en){if(e.hp<=0||e.y>W.H+.4)continue;const dx=e.x-x,dy=e.y-y,u=dx*c+dy*s;if(u<-.2)continue;if(Math.abs(dx*s-dy*c)<e.r+w){hurt(W,e,d);if(tic(e,'bm',W.t,.08))ev(W,'spark',{x:clamp(x+c*u,e.x-e.r,e.x+e.r),y:e.y-e.r*.6,c:2})}}}
function step(W,dt){
  if(W.over)return;W.t+=dt;W.pt+=dt;W.time+=dt;const p=W.p;flow(W,dt);
  /* vaisseau : rejoint la cible */
  if(!p.dead){if(W.phase==='in'&&W.pt<1.1){p.y=lerp(-1.5,3,1-Math.pow(1-W.pt/1.1,3));p.tx=p.x;p.ty=p.y}else if(W.phase==='fall'&&W.pt>2.6&&W.leave){p.y+=dt*(6+W.pt*4)}
    else{const s=Math.min(1,dt*26*p.S.sp),x=p.x;p.x=clamp(p.x+(p.tx-p.x)*s,-4.75,4.75);p.y=clamp(p.y+(p.ty-p.y)*s,.7,W.H-1.2);p.vx+=((p.x-x)/dt-p.vx)*Math.min(1,dt*10)}p.lag=(p.lag||0)+(p.vx*.12-(p.lag||0))*Math.min(1,dt*6)}
  if(p.inv>0)p.inv-=dt;if(p.sp>0){p.sp-=dt;if(p.ship==='narval'){p.cs.z=(p.cs.z||0)+dt;if(p.cs.z>.05){p.cs.z=0;beam(W,p.x,p.y+.5,1.05,19*Math.sqrt(W.hpm)*1.3,PI/2);W.eb=W.eb.filter(b=>{const q=Math.abs(b.x-p.x)<1.25&&b.y>p.y;if(q)ev(W,'pop',{x:b.x,y:b.y,c:b.c});return !q})}}
    if(p.ship==='mante'){for(const e of W.en)if(e.hp>0&&hyp(e.x-p.x,e.y-p.y)<1.5+e.r&&tic(e,'mt',W.t,.08))hurt(W,e,22*Math.sqrt(W.hpm)*1.2);W.eb=W.eb.filter(b=>{const q=hyp(b.x-p.x,b.y-p.y)<1.5;if(q)ev(W,'pop',{x:b.x,y:b.y,c:b.c});return !q})}
    if(p.ship==='meduse'){p.cs.s=(p.cs.s||0)+dt;while(p.cs.s>.05){p.cs.s-=.05;const a=PI/2+(W.R()-.5)*3.6;pbul(W,p.x,p.y,a,10,26*Math.sqrt(W.hpm),{k:3,hm:1,r:.24,ac:24,gr:1,big:1})}}}
  const h=M(W,'soin');if(h&&p.hp<p.max&&!p.dead){p.rg+=dt;if(p.rg>(h>1?28:45)){p.rg=0;p.hp++;ev(W,'heal',{})}}
  guns(W,dt);foes(W,dt);shots(W,dt);bullets(W,dt);rays(W,dt);zones(W,dt);drops(W,dt);
  W.mul=Math.min(10,1+Math.floor(W.chain/14)*.5);if(W.mul>W.best)W.best=W.mul;if(W.colw&&(W.colw.t-=dt)<=0)W.colw=null;
}
/* déroulement : entrée, vagues, choix d'un module, boss, chute du boss */
function flow(W,dt){
  const md=W.mode,p=W.p;if(W.phase!=='mort')W.ph0=W.phase;
  while(W.q.length&&W.q[0][0]<=W.t){const s=W.q.shift();if(W.phase!=='fall'){spawn(W,s[1],s[2]);W.seen++}}
  if(W.phase==='in'){if(W.pt>1.6){W.pt=0;W.wv=0;W.wt=0;W.phase=md==='pluie'?'pluie':md==='titans'?'boss0':'vagues';if(W.free>0&&md!=='pluie'){W.phase='choix';W.next='depart';ev(W,'choix',{start:1})}else ev(W,'go',{})}}
  else if(W.phase==='vagues'){
    const max=md==='camp'?8+W.sub:6+Math.min(3,W.loop),left=W.en.filter(e=>e.k!=='mine'&&e.k!=='roc'&&e.k!=='caillou').length;
    if(!W.q.length&&(W.wt===0||left<=1&&W.t>W.wt-4.3||W.t>W.wt+4)){if(W.wv<max){wave(W);W.wv++;if(W.wv===max&&(W.sub===1||md!=='camp'&&W.elite)){W.q.push([W.t+1.4,'elite',{mv:'hover',x0:0,hx:0,hy:W.H*.78,T:26}]);W.q.sort((a,b)=>a[0]-b[0]);W.wt+=8}}
      else if(!W.en.length||W.t>W.wt+13){for(const e of W.en)if(e.hp>0){e.T=0}if(!W.en.length||W.t>W.wt+16){W.sub++;W.phase='pause';W.pt=0;clearB(W,1);if(W.diff!=='as'&&p.hp<p.max){p.hp+=W.diff==='recrue'?Math.min(2,p.max-p.hp):1;ev(W,'heal',{})}}}}
  }else if(W.phase==='pause'){if(W.pt>1.5){if(W.sub>=W.len){W.phase='boss0';W.pt=0}else{W.phase='choix';W.pt=0;W.next='vagues';ev(W,'choix',{})}}}
  else if(W.phase==='boss0'){if(!W.al){W.al=1;ev(W,'alerte',{})}if(W.pt>3.1){W.al=0;W.phase='boss';W.pt=0;bossIn(W,W.bk||SECT[W.sec].boss)}}
  else if(W.phase==='fall'){if(W.pt>3.4){const camp=md==='camp';if(camp){W.over=1;ev(W,'win',{});return}W.secs.push(W.sec);W.loop++;if(md==='titans'&&W.loop>=6){W.over=1;ev(W,'win',{});return}W.phase='choix';W.pt=0;W.next='secteur';ev(W,'choix',{boss:1})}}
  else if(W.phase==='mort'){if(W.pt>1.7&&!W.ask){W.ask=1;ev(W,'fini',{})}}
  else if(W.phase==='pluie'){ /* sans arme : tenir */
    const n=Math.floor(W.pt/18);if(n!==W.pn){W.pn=n;W.pm=[{},{}];W.pa=[ATK.pluie(.15,3.2),ATK.mur(1.3,2.7),ATK.spirale(5,.16,2.5,1),ATK.fleur(14,.72),ATK.doubleSp(4,.17,2.5),ATK.anneaux(18,2.6,.95)];W.pi=[n%6,n>2?(n*2+1)%6:-1];W.loop=n;W.bs=W.D.sp*(1+n*.045);W.bc=W.D.ct*(1+n*.07);if(n){clearB(W,1);ev(W,'palier',{n})}}
    const S={x:Math.sin(W.pt*.6)*2.5,y:W.H*.84,id:-1,ox:0,oy:0};W.src=S;const u=W.pt%18;if(u>1.2&&u<16.8)W.pi.forEach((q,i)=>{if(q>=0)W.pa[q](S,W,u,dt,W.pm[i])});W.score+=dt*60*W.mul*W.D.x}
}
/* l'affichage a fait choisir : on repart */
function goOn(W,route){
  if(W.next==='depart'){W.pt=0;if(--W.free>0){ev(W,'choix',{start:1});return}W.phase=W.mode==='titans'?'boss0':'vagues';ev(W,'go',{});return}
  if(W.next==='secteur'){W.sub=0;W.elite=route==='feu'?1:0;if(route==='calme')W.p.hp=Math.min(W.p.max,W.p.hp+2);const r=W.mode==='titans'?W.loop:null;let s;if(r!==null)s=r;else do s=W.R()*6|0;while(s===W.sec);W.sec=s;scale(W);W.p.inv=2.5;if(W.mode==='titans'){W.phase='boss0';W.pt=0;ev(W,'secteur',{});return}W.phase='in';W.pt=1.1;ev(W,'secteur',{})}
  else{W.phase='vagues';W.wv=0;W.wt=0;W.pt=0}W.p.inv=Math.max(W.p.inv,1.5);
}
function foes(W,dt){
  const p=W.p;for(const e of W.en){
    if(e.hp<=0){continue}if(e.pend){const d=e.pend;e.pend=0;if(hurt(W,e,d,{pure:1}))continue}if(e.hit>0)e.hit=Math.max(0,e.hit-dt*9);if(e.boss){e.px=e.x;bossStep(W,e,dt)}else if(e.k!=='part'){
      const k=e.fz>0?1-.2*M(W,'gel')*(M(W,'f3')&&e.ice?2:1):1;if(e.fz>0)e.fz-=dt;const d2=dt*k;e.t+=d2;const x=e.x;if(MOVE[e.mv](e,e.t,W,d2)){e.hp=0;e.gone=1;W.chain=Math.max(0,W.chain-1);continue}e.vx=(e.vx||0)+((e.x-x)/dt-(e.vx||0))*Math.min(1,dt*7);
      if(e.F.T&&e.y<W.H-.3&&e.y>W.H*.24&&!e.gh&&!(W.phase==='fall')){e.ft-=d2;if(e.ft<=0){e.ft=e.F.T*(.85+W.R()*.3)/(W.bc>1?1.12:W.bc<1?.85:1);FIRE[e.F.f](W,e)}}}
    if(!p.dead&&!e.gh&&!e.inv&&hyp(e.x-p.x,e.y-p.y)<e.r*.8+.12){if(p.inv<=0&&!e.boss&&e.k!=='part')hurt(W,e,80,{pure:1});hitMe(W)}
  }
  if(W.en.some(e=>e.hp<=0))W.en=W.en.filter(e=>e.hp>0);
}
function shots(W,dt){
  for(const b of W.pb){
    b.t+=dt;if(b.hm){const e=near(W,b.x,b.y,16);if(e&&b.t>.12){const a=Math.atan2(e.y-b.y,e.x-b.x),v=Math.min(22,hyp(b.vx,b.vy)+b.ac*dt);let c=Math.atan2(b.vy,b.vx),d=a-c;d=((d+PI)%TAU+TAU)%TAU-PI;c+=clamp(d,-9*dt,9*dt);b.vx=Math.cos(c)*v;b.vy=Math.sin(c)*v}else if(b.t>2.5)b.off=1}
    b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>W.H+.6||b.y<-1||Math.abs(b.x)>6||b.life&&b.t>b.life){b.off=1;continue}
    for(const e of W.en){if(e.hp<=0||e.gh||b.h&&b.h.includes(e.id)||e.y>W.H+.5)continue;const r=e.r+b.r;if(Math.abs(e.x-b.x)<r&&Math.abs(e.y-b.y)<r&&hyp(e.x-b.x,e.y-b.y)<r){
      hurt(W,e,b.k===1?b.d*lerp(1.35,.68,clamp(b.t*1.5,0,1)):b.d);ev(W,'spark',{x:b.x,y:b.y,c:b.k});if(b.gr){ev(W,'xp',{x:b.x,y:b.y,r:1.1});for(const q of W.en)if(q!==e&&q.hp>0&&hyp(q.x-b.x,q.y-b.y)<1.1+q.r)q.pend=(q.pend||0)+b.d*.5}
      if(b.fr){for(let i=0;i<b.fr;i++)pbul(W,b.x,b.y,PI/2+(W.R()-.5)*2.6,17,b.d*.16,{k:5,life:.3,pc:0,rc:0,h:[e.id]});}
      if(b.pc>0){b.pc--;(b.h=b.h||[]).push(e.id)}else if(b.rc>0){(b.h=b.h||[]).push(e.id);b.rc--;const q=near(W,b.x,b.y,4.2,b.h);if(q){const a=Math.atan2(q.y-b.y,q.x-b.x),v=hyp(b.vx,b.vy);b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.d*=.7}else b.off=1}else b.off=1;break}}
  }
  W.pb=W.pb.filter(b=>!b.off);
  /* orbes gardiens */
  const o=M(W,'orbes'),p=W.p;W.orb=[];if(o&&!p.dead)for(let i=0;i<o+1;i++){const a=W.t*2.7+i/(o+1)*TAU,x=p.x+Math.cos(a)*1.25,y=p.y+Math.sin(a)*1.25;W.orb.push([x,y]);for(const e of W.en)if(e.hp>0&&hyp(e.x-x,e.y-y)<e.r+.28&&tic(e,'ob'+i,W.t,.12)){if(M(W,'f3')){e.ice=1;e.fz=1.5}hurt(W,e,(9+o*3)*Math.sqrt(W.hpm)*(M(W,'f3')?2:1));ev(W,'spark',{x,y,c:2})}for(const b of W.eb)if(!b.off&&b.k!==4&&hyp(b.x-x,b.y-y)<.36){b.off=1;ev(W,'pop',{x:b.x,y:b.y,c:b.c})}}
}
function bullets(W,dt){
  const p=W.p,sl=1-.09*M(W,'lent');let h=false;for(const b of W.eb){if(b.off)continue;
    b.t+=dt;const d=dt*sl;if(b.w){const c=Math.cos(b.w*d),s=Math.sin(b.w*d),x=b.vx;b.vx=x*c-b.vy*s;b.vy=x*s+b.vy*c;b.w*=1-d*.5}b.x+=b.vx*d;b.y+=b.vy*d;
    if(b.ex&&b.t>b.ex){b.off=1;ringB(W,b.x,b.y,11,2.6,W.R()*TAU,{c:4});ev(W,'pop',{x:b.x,y:b.y,c:4});continue}
    if(b.y<-.6||b.y>W.H+1.5||Math.abs(b.x)>6){b.off=1;continue}
    if(p.dead)continue;const q=hyp(b.x-p.x,b.y-p.y);if(q<b.r*.72+.1){if(p.inv<=0){b.off=1;h=true}}else if(!b.g&&q<b.r+.58){b.g=1;W.graze++;W.score+=Math.round(10*W.mul);nrj(W,1.25*(1+.5*M(W,'frole')));ev(W,'graze',{x:(b.x+p.x)/2,y:(b.y+p.y)/2})}}
  W.eb=W.eb.filter(b=>!b.off);if(h)hitMe(W);
}
function rays(W,dt){
  const p=W.p;for(const l of W.lz){l.t+=dt;if(l.own){const e=W.en.find(q=>q.id===l.own);if(!e){l.t=99;continue}if(l.t<l.wn*.72||l.rel){l.x=e.x+(l.dx||0);l.y=e.y;if(!l.rel&&!l.va&&l.t<l.wn*.72)l.a=aim(W,l.x,l.y)}}if(l.va&&l.t>l.wn)l.a+=l.va*dt;if(l.t>l.wn&&!l.on){l.on=1;ev(W,'laser',{x:l.x,y:l.y})}
    if(l.t>l.wn&&l.t<l.wn+l.T&&!p.dead){const c=Math.cos(l.a),s=Math.sin(l.a),dx=p.x-l.x,dy=p.y-l.y,u=dx*c+dy*s,v=Math.abs(dx*s-dy*c);if(u>0&&u<l.L){if(v<l.w*.75+.08)hitMe(W);else if(v<l.w+.6&&tic(l,'gz',l.t,.12)){W.graze++;nrj(W,1.25);ev(W,'graze',{x:p.x,y:p.y})}}}}
  if(W.lz.length)W.lz=W.lz.filter(l=>l.t<l.wn+l.T);
}
function zones(W,dt){
  for(const z of W.zo){z.t+=dt;if(z.k==='nova'||z.k==='pulsar'){const r0=z.r;z.r=z.R*(1-Math.pow(1-Math.min(1,z.t/z.T),2));W.eb=W.eb.filter(b=>{const q=hyp(b.x-z.x,b.y-z.y)<z.r;if(q){ev(W,'pop',{x:b.x,y:b.y,c:b.c});if(z.k==='nova'&&W.dr.length<160&&W.R()<.4)W.dr.push(gem(b.x,b.y,W))}return !q});if(z.d)for(const e of W.en){const q=hyp(e.x-z.x,e.y-z.y);if(e.hp>0&&q<z.r+e.r&&!(z.h||(z.h=[])).includes(e.id)){z.h.push(e.id);hurt(W,e,z.d*Math.sqrt(W.hpm)*1.2)}}}
    else if(z.k==='trou'){z.y+=dt*.4;for(const b of W.eb){const dx=z.x-b.x,dy=z.y-b.y,q=hyp(dx,dy)||1;if(q<.5){b.off=1;nrj(W,.2)}else{b.vx+=dx/q*dt*34/(1+q*.35);b.vy+=dy/q*dt*34/(1+q*.35)}}for(const e of W.en)if(e.hp>0){const dx=z.x-e.x,dy=z.y-e.y,q=hyp(dx,dy);if(q<z.r+e.r&&tic(e,'tr',W.t,.1))hurt(W,e,z.d*.16*Math.sqrt(W.hpm))}if(z.t>=z.T){ev(W,'special',{s:'trou',x:z.x,y:z.y});W.zo.push({k:'nova',x:z.x,y:z.y,t:0,T:.6,r:0,R:5,d:170})}}}
  W.zo=W.zo.filter(z=>z.t<z.T);
}
function drops(W,dt){
  const p=W.p,mg=(1.5+M(W,'aimant')*2.4)*(1+.3*(W.up.aimant||0)),all=W.phase==='pause'||W.phase==='fall'||W.phase==='choix';for(const g of W.dr){g.t+=dt;const dx=p.x-g.x,dy=p.y-g.y,q=hyp(dx,dy)||1;if(!p.dead&&(q<mg||all||g.mag)){g.mag=1;const v=Math.min(26,6+g.t*9+(g.mt=(g.mt||0)+dt)*40);g.x+=dx/q*v*dt;g.y+=dy/q*v*dt}else{g.vx*=1-dt*1.4;g.vy+=(-1.5-g.vy)*dt*1.5;g.x=clamp(g.x+g.vx*dt,-4.9,4.9);g.y+=g.vy*dt}
    if(!p.dead&&q<.45){g.off=1;if(g.k==='p'){if(p.lv<5)p.lv++;ev(W,'power',{x:p.x,y:p.y,l:p.lv})}else if(g.k==='v'){p.hp=Math.min(p.max,p.hp+1);ev(W,'heal',{})}else{W.cry+=1+.2*M(W,'aimant');W.score+=Math.round(20*W.mul);W.chain+=.25;nrj(W,.45);ev(W,'gem',{x:p.x,y:p.y})}}else if(g.y<-1)g.off=1}
  W.dr=W.dr.filter(g=>!g.off);
}
/* étoiles d'une mission : finie, neuf ennemis sur dix, sans dégât */
const medals=W=>[1,W.seen&&W.kills/W.seen>=.88?1:0,W.hits?0:1];

/* ==================== 6. modèles ==================== */
const hex=h=>{const n=parseInt(h.slice(1),16),f=v=>Math.pow(v/255,2.2);return[f(n>>16),f(n>>8&255),f(n&255)]};
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],mulc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
/* constructeur de maillages : 12 nombres par sommet (place, normale, couleur, éclat, mouvement, phase) */
class Mesh{
  constructor(seed){this.v=[];this.S=[];this.M=[1,0,0,0,0,1,0,0,0,0,1,0];this.R=rng(seed||9);this.e=0;this.an=0;this.ph=0;this.j=.06}
  push(x,y,z,ry,s,rx,rz){ /* déplacement, puis rotations Y, X, Z, puis échelle */
    this.S.push(this.M);const M=this.M,c=Math.cos(ry||0),n=Math.sin(ry||0),cx=Math.cos(rx||0),sx=Math.sin(rx||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);const k=s===undefined?[1,1,1]:Array.isArray(s)?s:[s,s,s];
    const A=[c*cz+n*sx*sz,-c*sz+n*sx*cz,n*cx,cx*sz,cx*cz,-sx,-n*cz+c*sx*sz,n*sz+c*sx*cz,c*cx];for(let i=0;i<3;i++)for(let q=0;q<3;q++)A[i*3+q]*=k[q];
    const o=[];for(let r=0;r<3;r++){for(let q=0;q<3;q++)o.push(M[r*4]*A[q]+M[r*4+1]*A[3+q]+M[r*4+2]*A[6+q]);o.push(M[r*4]*x+M[r*4+1]*y+M[r*4+2]*z+M[r*4+3])}this.M=o;return this;
  }
  pop(){this.M=this.S.pop();return this}
  pt(p){const M=this.M;return[M[0]*p[0]+M[1]*p[1]+M[2]*p[2]+M[3],M[4]*p[0]+M[5]*p[1]+M[6]*p[2]+M[7],M[8]*p[0]+M[9]*p[1]+M[10]*p[2]+M[11]]}
  put(p,n,c){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],this.e,this.an,this.ph)}
  tri(a,b,c,col,ca,cb,cc){ /* facette, normale calculée */
    a=this.pt(a);b=this.pt(b);c=this.pt(c);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hyp(...n);if(l<1e-9)return;n=n.map(q=>q/l);
    this.put(a,n,ca||col);this.put(b,n,cb||col);this.put(c,n,cc||col);
  }
  quad(a,b,c,d,col,lo,hi){const k=1+(this.R()-.5)*this.j*2,q=mulc(col,k);if(lo!==undefined){const A=mulc(q,lo),B=mulc(q,hi);this.tri(a,b,c,q,A,A,B);this.tri(a,c,d,q,A,B,B)}else{this.tri(a,b,c,q);this.tri(a,c,d,q)}}
  box(x,y,z,sx,sy,sz,col,t){ /* posée en y, t : rétrécissement du haut */
    t=t===undefined?1:t;const a=sx/2,b=sz/2,c=a*t,d=b*t,Y=y+sy,P=[[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b],[x-c,Y,z-d],[x+c,Y,z-d],[x+c,Y,z+d],[x-c,Y,z+d]],f=(i,j,k,l,lo,hi)=>this.quad(P[i],P[j],P[k],P[l],col,lo,hi);
    f(3,2,6,7,.74,1);f(1,0,4,5,.74,1);f(2,1,5,6,.74,1);f(0,3,7,4,.74,1);f(7,6,5,4,1.06,1.06);f(0,1,2,3,.6,.6);return this;
  }
  /* révolution : profil [[rayon,hauteur,couleur?],…] du bas vers le haut ; lisse ou à facettes */
  turn(x,y,z,prof,n,col,smooth,tw){
    const P=(i,k)=>{const a=(i+(tw||0))/n*TAU;return[x+Math.cos(a)*prof[k][0],y+prof[k][1],z-Math.sin(a)*prof[k][0]]};
    for(let k=0;k<prof.length-1;k++){const c=prof[k][2]||col,r0=prof[k][0],r1=prof[k+1][0],h=prof[k+1][1]-prof[k][1],up=h>0;
      for(let i=0;i<n;i++){const a=P(i,k),b=P(i+1,k),d=P(i+1,k+1),e=P(i,k+1);
        if(smooth){const l=hyp(h,r1-r0)||1,ny=(r0-r1)/l,nr=h/l,N=q=>{const an=(q+(tw||0))/n*TAU;return this.nrm([Math.cos(an)*nr,ny,-Math.sin(an)*nr])},na=N(i),nb=N(i+1);const c2=prof[k+1][2]&&0||c;if(r0>1e-5){this.put(this.pt(a),na,c);this.put(this.pt(b),nb,c);this.put(this.pt(d),nb,c2)}if(r1>1e-5){this.put(this.pt(a),na,c);this.put(this.pt(d),nb,c2);this.put(this.pt(e),na,c2)}}
        else{const k2=1+(this.R()-.5)*this.j*2,q=mulc(c,k2);if(r0>1e-5)this.tri(a,b,d,q,up?mulc(q,.88):q,up?mulc(q,.88):q);if(r1>1e-5)this.tri(a,d,e,q,up?mulc(q,.88):q)}}}
    return this;
  }
  nrm(n){const M=this.M,o=[M[0]*n[0]+M[1]*n[1]+M[2]*n[2],M[4]*n[0]+M[5]*n[1]+M[6]*n[2],M[8]*n[0]+M[9]*n[1]+M[10]*n[2]],l=hyp(...o)||1;return[o[0]/l,o[1]/l,o[2]/l]}
  cyl(x,y,z,r0,r1,h,n,col,smooth){return this.turn(x,y,z,[[0,0],[r0,0],[r1,h],[0,h]].map(p=>p),n,col,smooth===true?false:false).fixCyl(smooth)}
  fixCyl(){return this}
  cone(x,y,z,r,h,n,col){return this.turn(x,y,z,[[0,0],[r,0],[0,h]],n,col)}
  ball(x,y,z,r,col,o){ /* centre ; o : {sy,n,k,flat,lo} dégradé du bas vers le haut */
    o=o||{};const n=o.n||10,K=o.k||Math.max(4,n*.6|0),sy=o.sy||1,lo=o.lo||.72,Q=(i,k)=>{const a=i/n*TAU,b=-PI/2+k/K*PI,cb=Math.cos(b);return[Math.cos(a)*cb,Math.sin(b),-Math.sin(a)*cb]};
    for(let k=0;k<K;k++)for(let i=0;i<n;i++){const q=[Q(i,k),Q(i+1,k),Q(i+1,k+1),Q(i,k+1)],w=p=>[x+p[0]*r,y+p[1]*r*sy,z+p[2]*r],c=p=>mulc(col,lo+(1.04-lo)*(p[1]*.5+.5));
      if(o.flat){const g=mulc(c([0,(q[0][1]+q[2][1])/2,0]),1+(this.R()-.5)*.1);if(k>0)this.tri(w(q[0]),w(q[1]),w(q[2]),g);if(k<K-1)this.tri(w(q[0]),w(q[2]),w(q[3]),g)}
      else{const N=p=>this.nrm([p[0],p[1]/sy,p[2]]),s=(a)=>this.put(this.pt(w(a)),N(a),c(a));if(k>0){s(q[0]);s(q[1]);s(q[2])}if(k<K-1){s(q[0]);s(q[2]);s(q[3])}}}
    return this;
  }
  gem(x,y,z,r,h,n,col,lo){return this.turn(x,y,z,[[0,0],[r,h*(lo||.45)],[0,h]],n,col)}
  glow(e,f){const o=this.e;this.e=e;f(this);this.e=o;return this}
  move(a,p,f){const A=this.an,P=this.ph;this.an=a;this.ph=p;f(this);this.an=A;this.ph=P;return this}
  done(){return new Float32Array(this.v)}
}
const C={};for(const [k,v] of Object.entries({w:'#c3ccda',g:'#8d99ab',d:'#3a4354',k:'#171b26',k2:'#242a3a',gold:'#e0a64a',gold2:'#8a5a22',cy:'#35d6ff',ora:'#ff8a2e',vio:'#a06bff',gr:'#3dffa2',ros:'#ff3f86',red:'#ff3a30',ice:'#bfe9ff',am:'#ffc23d',ob:'#1a1420',ob2:'#2e2236',ob3:'#4a3550',bl:'#3c7bff',cor:'#ff6f91',teal:'#13b7a8'}))C[k]=hex(v);
/* coque par sections le long de y : [y, demi-largeur, demi-hauteur, z] ; x0 décalage, q carrure (2 : ellipse, plus : boîte) */
Mesh.prototype.loft=function(x0,S,n,col,q,tw){q=2/(q||2.6);const P=(i,s)=>{const a=(i+(tw||0))/n*TAU,c=Math.cos(a),d=Math.sin(a);return[x0+Math.sign(c)*Math.pow(Math.abs(c),q)*s[1],s[0],s[3]+Math.sign(d)*Math.pow(Math.abs(d),q)*s[2]]};for(let k=0;k<S.length-1;k++){const A=S[k],B=S[k+1],c=A[4]||col;for(let i=0;i<n;i++)this.quad(P(i,A),P(i+1,A),P(i+1,B),P(i,B),c)}return this};
/* plaque biseautée : contour convexe dans le plan, épaisseur th, biseau b */
Mesh.prototype.plate=function(L,z,th,b,col,c2){const cx=L.reduce((a,p)=>a+p[0],0)/L.length,cy=L.reduce((a,p)=>a+p[1],0)/L.length,I=L.map(p=>{const dx=cx-p[0],dy=cy-p[1],l=hyp(dx,dy)||1;return[p[0]+dx/l*b,p[1]+dy/l*b]});for(let i=1;i<L.length-1;i++)this.tri([...I[0],z+th],[...I[i],z+th],[...I[i+1],z+th],col);for(let i=0;i<L.length;i++){const j=(i+1)%L.length;this.quad([...L[i],z+th*.35],[...L[j],z+th*.35],[...I[j],z+th],[...I[i],z+th],c2||col);this.quad([...L[i],z-th*.5],[...L[j],z-th*.5],[...L[j],z+th*.35],[...L[i],z+th*.35],mulc(c2||col,.7))}return this};
const both=f=>{f(-1);f(1)},mir=(s,L)=>L.map(p=>[p[0]*s,p[1]]);
/* tuyère lumineuse, tournée vers -y */
Mesh.prototype.jet=function(x,y,z,r,c){this.loft(x,[[y+.16,r*.9,r*.9,z],[y,r*1.15,r*1.15,z]],8,C.d,2);this.glow(3,m=>m.loft(x,[[y+.02,r*.75,r*.75,z],[y+.03,.001,.001,z]],8,c,2));return this};
/* bande lumineuse */
Mesh.prototype.neon=function(a,b,w,z,c,e){const d=[b[0]-a[0],b[1]-a[1]],l=hyp(...d)||1,n=[-d[1]/l*w,d[0]/l*w];this.glow(e||2.2,m=>{m.quad([a[0]-n[0],a[1]-n[1],z],[a[0]+n[0],a[1]+n[1],z],[b[0]+n[0],b[1]+n[1],z],[b[0]-n[0],b[1]-n[1],z],c)});return this};
/* ---------- vaisseaux du joueur : nez vers +y, dessus vers +z ---------- */
function shipMesh(k){
  const m=new Mesh(11),A=hex(SHIPS[k].c);m.an=.75;
  if(k==='aile'){
    m.loft(0,[[-.62,.1,.09,0],[-.4,.17,.15,.02],[.05,.19,.17,.03],[.42,.12,.11,.01],[.86,.015,.02,-.02]],10,C.w);both(s=>{m.plate(mir(s,[[.14,.28],[.78,-.3],[.84,-.56],[.5,-.46],[.14,-.42]]),0,.09,.05,C.w,C.g);m.plate(mir(s,[[.3,.02],[.66,-.3],[.62,-.4],[.3,-.28]]),.06,.05,.03,C.d);m.neon([s*.2,.26],[s*.8,-.32],.018,.075,A);m.loft(s*.84,[[-.66,.05,.05,0],[-.3,.06,.06,0],[.12,.015,.015,0]],6,C.d);m.loft(s*.3,[[-.66,.075,.075,.04],[-.2,.085,.085,.05],[.1,.03,.03,.04]],8,C.g);m.jet(s*.3,-.7,.04,.07,A);m.push(s*.26,-.44,.1,0,1,0,s*-.35);m.plate(mir(s,[[0,.16],[.05,-.2],[-.02,-.24],[-.03,0]]),0,.26,.02,C.w,A);m.pop()});
  }else if(k==='mante'){
    m.loft(0,[[-.55,.2,.14,0],[-.2,.27,.2,.03],[.2,.22,.18,.03],[.5,.12,.1,0],[.62,.04,.04,0]],8,C.w,3.4);both(s=>{m.plate(mir(s,[[.2,.1],[.6,.3],[.98,.02],[.82,-.5],[.3,-.44]]),0,.12,.07,C.w,C.g);m.plate(mir(s,[[.66,.26],[.9,.14],[.74,.92],[.58,.6]]),.02,.1,.04,C.d,C.g);m.neon([s*.78,.2],[s*.71,.8],.022,.13,A,3);m.plate(mir(s,[[.4,.06],[.72,.0],[.66,-.34],[.4,-.3]]),.09,.05,.03,C.d);m.jet(s*.42,-.56,.03,.1,A);m.loft(s*.17,[[.3,.05,.05,.1],[.75,.035,.035,.08]],6,C.d)});m.jet(0,-.6,.03,.09,A);
  }else if(k==='narval'){
    m.loft(0,[[-.7,.09,.1,0],[-.3,.2,.19,.03],[.2,.17,.16,.03],[.5,.09,.09,.02],[.62,.05,.05,.01]],10,C.w);m.glow(2.4,q=>q.loft(0,[[.6,.035,.035,.01],[1.15,.004,.004,0]],6,A));m.loft(0,[[.56,.07,.07,.01],[.64,.06,.06,.01]],8,C.gold);both(s=>{m.plate(mir(s,[[.14,.05],[.44,.2],[.6,-.02],[.56,-.66],[.38,-.72],[.14,-.5]]),0,.1,.05,C.w,C.g);m.neon([s*.46,.12],[s*.5,-.62],.016,.085,A);m.loft(s*.58,[[-.6,.06,.07,0],[.1,.07,.08,0],[.5,.02,.02,0]],6,C.g);m.jet(s*.24,-.72,.02,.075,A);m.push(s*.34,-.3,.08,0,1,0,s*-.5);m.plate([[-.02,.2],[.03,-.28],[-.03,-.3]],0,.3,.01,C.w,A);m.pop()});
  }else if(k==='meduse'){
    m.ball(0,.05,.04,.3,C.w,{n:14,k:7,sy:1});m.push(0,.05,.04,0,1,PI/2);m.turn(0,-.05,0,[[.31,0],[.42,.02],[.42,.07],[.31,.09]],18,C.g);m.glow(2.2,q=>q.turn(0,-.01,0,[[.425,0],[.43,.02],[.425,.04]],18,A));m.pop();both(s=>{m.plate(mir(s,[[.3,.24],[.7,.36],[.86,.1],[.56,-.24],[.3,-.2]]),0,.08,.05,C.w,C.g);m.neon([s*.44,.2],[s*.76,.18],.03,.07,A);for(const x of [.16,.36,.6])m.loft(s*x,[[-.62+x*.4,.014,.014,-.02],[-.2,.045,.045,0],[0,.04,.04,0]],5,C.d);m.jet(s*.2,-.3,0,.07,A)});
  }else{
    both(s=>{m.plate(mir(s,[[.02,.86],[.26,.1],[.9,-.52],[.52,-.42],[.2,-.62],[.02,-.4]]),0,.12,.08,C.k2,C.k);m.plate(mir(s,[[.1,.3],[.26,.02],[.5,-.3],[.2,-.36],[.08,-.1]]),.08,.06,.04,C.g,C.d);m.neon([s*.05,.78],[s*.84,-.46],.014,.09,A,3);m.neon([s*.22,-.55],[s*.5,-.38],.016,.08,A,3);m.jet(s*.16,-.6,.02,.07,A)});m.loft(0,[[-.4,.1,.1,.08],[0,.12,.13,.09],[.4,.05,.06,.06]],8,C.k2);
  }
  /* verrière */
  const cy=k==='meduse'?.05:k==='spectre'?.06:.16,cz=k==='meduse'?.22:k==='spectre'?.17:.14;m.an=1;m.glow(.35,q=>q.loft(0,[[cy-.2,.03,.02,cz],[cy-.06,.085,.085,cz],[cy+.1,.07,.065,cz-.02],[cy+.26,.01,.01,cz-.07]],8,A));
  return m.done();
}
/* ---------- le Chœur : obsidienne, or et lumière ; nez vers -y ---------- */
function foeMesh(k){
  const m=new Mesh(k.charCodeAt(0)+k.length*9);m.an=.8;const O=C.ob,P=C.ob2,Q=C.ob3,G=C.gold,eye=(x,y,z,r,c,e)=>m.glow(e||3.2,q=>q.ball(x,y,z,r,c,{n:8,lo:1}));
  if(k==='eclat'){both(s=>{m.plate(mir(s,[[.02,-.46],[.16,-.05],[.44,.3],[.14,.16],[.02,.26]]),0,.14,.08,P,O);m.neon([s*.03,-.36],[s*.34,.2],.02,.1,C.ros,3)});eye(0,0,.1,.07,C.ros)}
  else if(k==='guepe'){m.loft(0,[[-.42,.03,.03,0],[-.15,.15,.14,.02],[.12,.12,.12,.02],[.24,.17,.15,.02],[.5,.03,.03,0]],8,P);both(s=>{m.plate(mir(s,[[.1,-.02],[.5,-.3],[.62,-.1],[.2,.14]]),.02,.05,.03,Q,G);m.plate(mir(s,[[.12,.16],[.48,.22],[.36,.38],[.1,.28]]),0,.05,.03,Q,G);m.neon([s*.18,0],[s*.54,-.2],.016,.07,C.am,3);m.loft(s*.09,[[-.5,.015,.015,.02],[-.2,.03,.03,.02]],5,G)});eye(0,-.2,.12,.07,C.am)}
  else if(k==='essaim'){m.loft(0,[[-.3,.01,.01,0],[-.05,.12,.1,0],[.2,.04,.04,0]],6,P);both(s=>m.plate(mir(s,[[.05,-.05],[.26,.1],[.08,.22]]),0,.04,.02,Q,O));eye(0,-.05,.08,.06,C.gr)}
  else if(k==='lame'){m.loft(0,[[-.7,.01,.02,0],[-.2,.12,.1,0],[.3,.1,.1,0],[.45,.03,.03,0]],6,O,2);both(s=>{m.plate(mir(s,[[.06,-.62],[.3,.1],[.42,.52],[.1,.3]]),0,.08,.05,G,C.gold2);m.neon([s*.08,-.52],[s*.3,.2],.018,.07,C.red,3.4)});eye(0,.02,.1,.08,C.red)}
  else if(k==='mine'){m.ball(0,0,0,.27,O,{n:10,flat:1});for(let i=0;i<8;i++){const a=i/8*TAU;m.push(Math.cos(a)*.25,Math.sin(a)*.25,0,0,1,0,a-PI/2);m.cone(0,0,0,.06,.2,5,G);m.pop()}m.push(0,0,0,0,1,PI/2);m.glow(3,q=>q.turn(0,.1,0,[[.2,0],[.235,.03],[.2,.06]],12,C.ora));m.pop();eye(0,0,.24,.08,C.ora)}
  else if(k==='croiseur'){m.loft(0,[[-.8,.06,.06,0],[-.4,.24,.2,.02],[.3,.3,.24,.03],[.7,.14,.12,0]],8,P,3);both(s=>{m.plate(mir(s,[[.2,-.3],[.5,-.62],[.82,-.1],[.74,.5],[.22,.5]]),0,.16,.08,Q,O);m.plate(mir(s,[[.34,-.1],[.6,-.2],[.62,.3],[.34,.34]]),.1,.07,.04,G,C.gold2);m.neon([s*.28,-.2],[s*.3,.44],.022,.2,C.am,2.6);m.loft(s*.52,[[-.86,.04,.04,0],[-.4,.07,.07,.02]],6,C.d);m.jet(s*.3,.6,0,.1,C.am)});eye(0,-.34,.2,.11,C.am)}
  else if(k==='sniper'){m.loft(0,[[-.95,.03,.03,0],[-.3,.05,.05,.02],[-.28,.14,.12,.02],[.3,.16,.14,.02],[.46,.06,.06,0]],8,P);both(s=>{m.plate(mir(s,[[.1,0],[.5,.26],[.4,.5],[.1,.3]]),0,.07,.04,Q,O);m.neon([s*.05,-.85],[s*.05,-.32],.012,.05,C.ros,3);m.plate(mir(s,[[.1,-.2],[.3,-.42],[.26,-.1]]),0,.05,.02,G)});eye(0,.02,.15,.1,C.ros)}
  else if(k==='bastion'){m.push(0,0,0,0,1,PI/2);m.turn(0,-.12,0,[[.5,0],[.62,.08],[.56,.24],[.3,.32],[0,.34]],8,P);m.glow(2.6,q=>q.turn(0,.14,0,[[.585,0],[.57,.04]],8,C.vio));m.pop();for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;m.push(Math.cos(a)*.62,Math.sin(a)*.62,.02,0,1,0,a-PI/2);m.plate([[-.3,-.08],[.3,-.08],[.2,.26],[-.2,.26]],0,.2,.06,G,C.gold2);m.pop()}eye(0,0,.24,.17,C.vio)}
  else if(k==='tisseur'){m.ball(0,0,.02,.24,O,{n:10,flat:1});for(let i=0;i<6;i++){const a=i/6*TAU;m.push(0,0,0,0,1,0,a);m.plate([[.2,-.06],[.62,-.02],[.7,.16],[.56,.1],[.2,.06]],0,.08,.03,i%2?G:Q,O);m.neon([.26,0],[.6,.04],.014,.07,C.gr,3);m.pop()}eye(0,0,.24,.12,C.gr)}
  else if(k==='porteur'){m.loft(0,[[-.9,.3,.14,0],[-.5,.44,.26,.02],[.4,.5,.28,.02],[.9,.26,.14,0]],8,P,4);both(s=>{m.plate(mir(s,[[.4,-.7],[.86,-.4],[.98,.3],[.8,.8],[.4,.6]]),0,.2,.08,Q,O);for(let i=0;i<3;i++)m.glow(2.4,q=>q.box(s*.66,-.3+i*.34,.16,.16,.08,.05,C.gr));m.jet(s*.28,.84,0,.13,C.gr)});m.plate([[-.2,-.5],[.2,-.5],[.24,.4],[-.24,.4]],.24,.08,.05,G,C.gold2);eye(0,-.62,.16,.12,C.gr)}
  else if(k==='fantome'){both(s=>{m.plate(mir(s,[[.03,-.56],[.2,-.2],[.5,.1],[.36,.5],[.2,.2],[.03,.4]]),0,.1,.06,Q,P);m.neon([s*.06,-.46],[s*.4,.1],.016,.08,C.vio,3.4)});eye(0,-.08,.11,.09,C.vio)}
  else if(k==='roc'||k==='caillou'){const r=k==='roc'?.78:.36,R=rng(k==='roc'?5:9);m.an=.15;const s0=m.v.length;m.ball(0,0,0,r,hex('#8fa6bd'),{n:9,k:6,flat:1,lo:.55});for(let i=s0;i<m.v.length;i+=12){const q=Math.sin(m.v[i]*7.1+m.v[i+1]*5.3+m.v[i+2]*6.7)*.16+1;m.v[i]*=q;m.v[i+1]*=q*.92;m.v[i+2]*=q}m.an=.6;m.glow(.5,q=>{for(let i=0;i<4;i++){const a=R()*TAU;q.push(Math.cos(a)*r*.6,Math.sin(a)*r*.5,r*.55,0,1,1.2,a);q.gem(0,0,0,r*.13,r*.5,5,C.ice);q.pop()}})}
  else if(k==='elite'){m.loft(0,[[-1,.05,.05,0],[-.5,.28,.24,.03],[.3,.36,.3,.04],[.8,.16,.14,0]],10,O,2.6);both(s=>{m.plate(mir(s,[[.24,-.3],[.7,-.86],[1.16,-.3],[1.02,.5],[.26,.6]]),0,.16,.08,P,G);m.plate(mir(s,[[.8,-.7],[1.3,-.96],[1.24,.1],[1,0]]),.06,.1,.05,G,C.gold2);m.neon([s*.34,-.3],[s*1.0,-.5],.024,.17,C.ros,3);m.neon([s*.34,.3],[s*.9,.4],.024,.17,C.ros,3);m.jet(s*.4,.7,0,.13,C.ros)});eye(0,-.36,.24,.14,C.ros);m.glow(2.6,q=>{q.push(0,.2,.3,0,1,PI/2);q.turn(0,0,0,[[.16,0],[.2,.03],[.16,.06]],12,C.am);q.pop()})}
  return m.done();
}
function bossMesh(k){ /* corps principal et pièces */
  const m=new Mesh(k.length*13+3);m.an=.85;const O=C.ob,P=C.ob2,Q=C.ob3,G=C.gold,g2=C.gold2,eye=(x,y,z,r,c,e)=>m.glow(e||3,q=>q.ball(x,y,z,r,c,{n:12,lo:1})),ringZ=(z,r0,r1,h,c,n,e)=>{const f=q=>{q.push(0,0,z,0,1,PI/2);q.turn(0,0,0,[[r0,0],[r1,h*.3],[r1,h*.7],[r0,h]],n||24,c);q.pop()};e?m.glow(e,f):f(m)};
  if(k==='raie'){m.loft(0,[[-1.5,.08,.08,0],[-.9,.42,.3,.05],[0,.6,.42,.08],[.8,.34,.24,.04],[2.1,.03,.03,0]],12,P,2.4);both(s=>{m.plate(mir(s,[[.4,-.95],[1.2,-.9],[2.5,.1],[2.7,.75],[1.5,.35],[.4,.8]]),0,.18,.14,O,P);m.plate(mir(s,[[.6,-.7],[1.2,-.62],[2.1,.12],[1.4,.14],[.6,.4]]),.13,.08,.06,Q,G);m.neon([s*.7,-.55],[s*2.2,.28],.035,.24,C.cy,2.6);m.neon([s*.7,-.1],[s*1.6,.26],.025,.24,C.cy,2.2);m.plate(mir(s,[[.14,-1.5],[.5,-1.9],[.56,-1.1],[.3,-.9]]),.02,.12,.05,G,g2);m.jet(s*.34,.95,.02,.16,C.cy)});for(let i=0;i<5;i++)m.plate([[-.16+i*.02,-.3+i*.34],[.16-i*.02,-.3+i*.34],[.1,-.05+i*.34],[-.1,-.05+i*.34]],.46-i*.07,.1,.04,G,g2);eye(0,-.72,.34,.24,C.cy);both(s=>eye(s*.34,-1,.2,.09,C.cy))}
  else if(k==='citadelle'){ringZ(-.1,.7,1.3,.5,P,8);ringZ(.2,.3,.9,.4,Q,8);ringZ(.52,.72,.78,.06,C.red,8,2.6);for(let i=0;i<8;i++){const a=i/8*TAU+PI/8;m.push(0,0,0,0,1,0,a);m.plate([[1.1,-.3],[1.5,-.2],[1.5,.2],[1.1,.3]],0,.3,.08,i%2?G:O,g2);m.glow(2,q=>q.box(.98,-.07,.38,.1,.14,.06,C.am));m.pop()}both(s=>{m.plate(mir(s,[[1.3,-.35],[2.3,-.25],[2.3,.35],[1.3,.45]]),-.05,.2,.08,P,O);m.neon([s*1.45,.05],[s*2.1,.05],.04,.17,C.am);m.plate(mir(s,[[.5,-1],[.9,-1.2],[1.5,-1],[1.1,-.6]]),-.05,.16,.06,Q,O)});for(let i=0;i<4;i++){const a=i/4*TAU+PI/4;m.cyl(Math.cos(a)*.42,Math.sin(a)*.42,.5,.05,.05,.01,6,G)}eye(0,0,.56,.3,C.red)}
  else if(k==='leviathan'){m.loft(0,[[-1.35,.1,.1,0],[-.8,.46,.34,.05],[-.1,.66,.46,.08],[.6,.5,.38,.05],[1,.3,.24,0]],10,hex('#5f86a8'),2.6);both(s=>{m.plate(mir(s,[[.3,-1.25],[.56,-1.7],[.66,-.9],[.5,-.7]]),.04,.14,.05,C.ice,hex('#6fa6cc'));m.plate(mir(s,[[.5,-.2],[1.3,.5],[1.1,.9],[.45,.55]]),.05,.1,.06,hex('#3d5f80'),C.ice);m.push(s*.34,.1,.42,0,1,-1,s*-.4);m.glow(.35,q=>q.gem(0,0,0,.14,.8,5,C.ice));m.pop();m.neon([s*.6,0],[s*1.15,.56],.03,.14,C.cy);eye(s*.3,-.74,.3,.12,C.cy)});for(let i=0;i<4;i++){m.push(0,-.5+i*.38,.44-i*.02,0,1,-.9);m.glow(.35,q=>q.gem(0,0,0,.13,.55+.12*(i%2),5,C.ice));m.pop()}}
  else if(k==='reine'){m.ball(0,.1,0,.95,hex('#3b1f5c'),{n:18,k:10,sy:.9,lo:.4});ringZ(-.1,.9,1.25,.3,hex('#6b2f78'),18);ringZ(.02,1.26,1.3,.06,C.cor,18,2.4);for(let i=0;i<12;i++){const a=i/12*TAU;m.push(Math.cos(a)*1.15,.1+Math.sin(a)*1.1,-.05,0,1,0,a-PI/2);m.plate([[-.18,0],[.18,0],[.05,.62],[-.05,.62]],0,.12,.05,i%2?hex('#8a3c74'):hex('#4a2a68'),C.cor);m.glow(2.4,q=>q.ball(0,.5,.08,.07,C.gr,{n:6}));m.pop()}for(let i=0;i<9;i++){const a=i*2.4,r=.18+i*.06;eye(Math.cos(a)*r,.1+Math.sin(a)*r,.9-r*.5,.06+.02*(i%3),i%2?C.gr:C.cor,2.4)}eye(0,-.35,.72,.26,C.gr,2.6)}
  else if(k==='jumeaux'){ringZ(-.12,.55,.9,.3,P,10);for(let i=0;i<10;i++){const a=i/10*TAU;m.push(0,0,0,0,1,0,a);m.plate([[.84,-.12],[1.25,0],[.84,.12]],0,.14,.04,G,g2);m.pop()}ringZ(.16,.56,.6,.06,C.am,20,2.6);m.glow(.85,q=>q.ball(0,0,.02,.5,hex('#ffae3a'),{n:16,k:9,lo:.7}));both(s=>m.plate(mir(s,[[.3,.5],[.5,1],[.9,1.3],[.7,.5]]),.05,.1,.04,G,g2))}
  else if(k==='choeur'){m.ball(0,0,0,.62,O,{n:14,k:9,flat:1,lo:.5});eye(0,0,.36,.4,hex('#fff0d0'),2.6);ringZ(-.06,.86,1.0,.2,G,32);ringZ(.02,1.0,1.04,.06,C.ros,32,2.8);for(let i=0;i<8;i++){const a=i/8*TAU;m.push(0,0,0,0,1,0,a);m.plate([[.6,-.07],[.9,-.03],[.9,.03],[.6,.07]],0,.1,.03,G,g2);m.plate([[1.02,-.12],[1.5,-.02],[1.5,.02],[1.02,.12]],0,.08,.03,Q,G);m.pop()}}
  else if(k==='couronne'){ringZ(-.1,1.84,2.0,.2,P,40);ringZ(0,2.0,2.04,.07,C.vio,40,2.4);for(let i=0;i<20;i++){const a=i/20*TAU;m.push(0,0,0,0,1,0,a);m.plate([[2.02,-.1],[2.4+.18*(i%2),0],[2.02,.1]],0,.09,.03,G,g2);m.pop()}}
  else if(k==='aile'){m.ball(0,0,.04,.34,P,{n:10,flat:1});m.push(0,0,.16,0,1,PI/2);m.turn(0,0,0,[[.3,0],[.42,.04],[.3,.1]],10,G);m.pop();eye(0,-.05,.3,.15,C.cy);m.loft(0,[[-.62,.06,.06,.05],[-.2,.1,.1,.05]],6,C.d)}
  else if(k==='tour'){m.push(0,0,-.08,0,1,PI/2);m.turn(0,0,0,[[.46,0],[.5,.1],[.34,.26],[0,.3]],8,P);m.pop();both(s=>m.loft(s*.13,[[-.72,.05,.05,.16],[-.1,.08,.08,.16]],6,G));eye(0,.06,.24,.14,C.am)}
  else if(k==='bulbe'){m.ball(0,0,0,.42,hex('#6b2f78'),{n:12,k:7,lo:.5});for(let i=0;i<6;i++){const a=i/6*TAU;m.push(Math.cos(a)*.34,Math.sin(a)*.34,.05,0,1,0,a-PI/2);m.cone(0,0,0,.1,.34,5,C.cor);m.pop()}eye(0,0,.34,.2,C.gr)}
  else if(k==='voix'){m.ball(0,0,0,.3,O,{n:8,flat:1});for(let i=0;i<4;i++){const a=i/4*TAU;m.push(0,0,0,0,1,0,a);m.plate([[.26,-.12],[.66,0],[.26,.12]],0,.1,.03,G,g2);m.pop()}eye(0,0,.24,.17,C.vio)}
  else if(k==='anneau'){ringZ(-.3,.3,.62,.5,hex('#54789a'),10);for(let i=0;i<3;i++){const a=(i-1)*.7+PI/2;m.push(Math.cos(a)*.42,0,Math.sin(a)*.3+.1,0,1,-.7,-(a-PI/2)*.8);m.glow(.3,q=>q.gem(0,0,0,.1,.45,5,C.ice));m.pop()}ringZ(.16,.34,.4,.05,C.cy,10,2)}
  return m.done();
}
/* ---------- décors ---------- */
function decMesh(k){
  const m=new Mesh(k.length*7+k.charCodeAt(0));m.an=.1;
  if(k==='ile'){const s0=m.v.length;m.ball(0,0,-.55,1,hex('#8a6a5c'),{n:11,k:7,flat:1,lo:.35,sy:1});for(let i=s0;i<m.v.length;i+=12){const z=m.v[i+2];if(z>0)m.v[i+2]=z*.1;else{const t=1+z*.22;m.v[i]*=t;m.v[i+1]*=t;m.v[i+2]*=1.7}const q=1+.14*Math.sin(m.v[i]*5+m.v[i+1]*4);m.v[i]*=q;m.v[i+1]*=q}const R=rng(4),gr=[hex('#4f7f42'),hex('#6f9a4c'),hex('#3d6a3e'),hex('#8c9a52')];for(let r=3;r>=0;r--)for(let i=0;i<14;i++){const P=(q,k)=>{const a=(q+(k%2)*.5)/14*TAU,w=(k+1)/4*(1+.09*Math.sin(a*3+k)+.05*Math.sin(a*7));return[Math.cos(a)*w,Math.sin(a)*w,.1-.07*(k/3)*(k/3)+(k<2?.05*Math.sin(a*5+k):0)]};const c=mulc(gr[(i*5+r*3)%4],.8+R()*.35);if(r)m.quad(P(i,r),P(i+1,r),P(i+1,r-1),P(i,r-1),c);else m.tri(P(i,0),P(i+1,0),[0,0,.12],c)}for(let i=0;i<34;i++){const a=R()*TAU,r=.2+R()*.68,s=.05+R()*.085;m.ball(Math.cos(a)*r,Math.sin(a)*r,.13+s*.6,s,mulc(mixc(hex('#2f6b38'),hex('#c98a3c'),R()*R()),.9),{n:6,k:5,flat:1,lo:.45})}m.glow(.5,q=>q.ball(.1,-.1,.05,.17,hex('#4fc3d9'),{n:10,k:4,sy:1}));for(let i=0;i<3;i++){const a=R()*TAU;m.push(Math.cos(a)*.4,Math.sin(a)*.4,.06,0,1,PI/2);m.cyl(0,0,0,.05,.045,.35+R()*.3,7,hex('#efe3cd'));m.pop()}}
  else if(k==='arche'){m.an=.3;for(let i=0;i<=8;i++){const a=i/8*PI;m.push(Math.cos(a)*1.5,0,Math.sin(a)*1.3,0,1,0,0);m.box(0,-.22,-.16,.34,.44,.34,hex('#e6d7bd'));m.pop()}}
  else if(k==='roche')return foeMesh('roc');
  else if(k==='corail'){const R=rng(8);for(let i=0;i<9;i++){const a=R()*TAU,r=R()*.5,h=.6+R()*1.3;m.push(Math.cos(a)*r,Math.sin(a)*r,-.2,0,1,PI/2-(R()-.5)*.7,0);m.turn(0,0,0,[[.1,0],[.07,h*.6],[.11,h],[0,h+.06]],7,mixc(hex('#3a1b52'),hex('#8c2f6a'),R()));m.glow(2.2,q=>q.ball(0,h+.04,0,.09,R()<.5?C.gr:C.cor,{n:7}));m.pop()}}
  else if(k==='poutre'){m.an=.5;for(const y of [-.32,.32])m.box(0,y-.06,-.1,24,.12,.2,C.k2);for(let i=-11;i<=11;i++){m.push(i,0,0,0,1,0,i%2?.7:-.7);m.box(0,-.4,-.05,.08,.8,.1,C.k);m.pop()}for(let i=-5;i<=5;i++)m.glow(2.4,q=>q.box(i*2+.5,.3,.1,.3,.05,.03,C.ora))}
  else if(k==='anneau'){m.an=.6;for(let i=0;i<28;i++){const a=i/28*TAU;m.push(Math.cos(a)*7,0,Math.sin(a)*7,-a+PI/2);m.box(0,-.5,-.2,1.5,1,.4,i%2?C.k2:C.k);if(i%2)m.glow(2.6,q=>q.box(0,-.06,-.24,1.1,.12,.03,i%4===1?C.vio:C.ros));m.pop()}}
  else if(k==='gem'){m.an=1;m.glow(1.1,q=>{q.push(0,-.16,0);q.gem(0,0,0,.11,.32,5,C.cy,.5);q.pop()})}
  return m.done();
}

/* ==================== 7. image WebGL 2 ==================== */
/* Chaîne : scène en lumière étendue (16 bits flottants, lissée), halo en cinq tailles, puis composition (ondes de choc, aberration, grain, courbe).
   Caméra face au plan de jeu, z vers l'œil ; les décors vivent en z négatif et prennent leur parallaxe de la position de l'œil. */
let gl=null,cv=null,lost=false,VW=1,VH=1,DPR=1,cap=1,land=0,HDR=true;
const QUAL={haute:{px:2,ms:4,pt:1,bl:5},moyenne:{px:1.5,ms:4,pt:.65,bl:4},basse:{px:1,ms:0,pt:.4,bl:3}};
const CAM=17,eye={x:0,y:10};let MAT=null,FHH=20,FWW=10;
/* matrice : le plan z=0 remplit exactement l'écran ; en paysage, tout tourne d'un quart de tour (les ennemis viennent de droite) */
function camera(){
  const W2=FWW/2,H2=FHH/2,ex=eye.x,ey=eye.y-H2,a=-(1/13+1/CAM)*0;const zn=8,zf=-130,wn=1-zn/CAM,wf=1-zf/CAM,za=(-wn-wf)/(zn-zf),zb=-wn-za*zn;
  /* x' = (x - ex z/C)/W2, y' = (y-H2 - ey z/C)/H2, w = 1 - z/C */
  let r0=[1/W2,0,-ex/CAM/W2,0],r1=[0,1/H2,-ey/CAM/H2,-1],r2=[0,0,za,zb],r3=[0,0,-1/CAM,1],A=land?r1:r0.slice(),B=land?r0.map(v=>-v):r1;
  for(let i=0;i<4;i++){A[i]+=(VIS.sx||0)*r3[i];B[i]+=(VIS.sy||0)*r3[i]}
  MAT=new Float32Array([A[0],B[0],r2[0],r3[0],A[1],B[1],r2[1],r3[1],A[2],B[2],r2[2],r3[2],A[3],B[3],r2[3],r3[3]]);
}
const toScr=(x,y)=>{const u=x/FWW*2,v=y/FHH*2-1;return land?[(v+1)/2*VW,(1+u)/2*VH]:[(u+1)/2*VW,(1-v)/2*VH]};
const toWorld=(px,py)=>land?[(py/VH*2-1)*FWW/2,px/VW*FHH]:[(px/VW*2-1)*FWW/2,(1-py/VH)*FHH];
const HEAD=`#version 300 es
precision highp float;precision highp int;
`,TONE='';
/* ambiance de chaque secteur : lumière, couleurs, étalonnage */
const AMB=[
  {sun:[1.9,1.35,.95],dir:[-.5,.45,.75],sky:[.42,.5,.85],gnd:[.5,.28,.34],lift:[1.04,1,.98],fog:[.55,.36,.5],hue:'#ffb07a'},
  {sun:[.75,.8,1.3],dir:[.4,.5,.8],sky:[.28,.3,.72],gnd:[.65,.12,.5],lift:[.98,.98,1.08],fog:[.06,.03,.13],hue:'#ff4fd8'},
  {sun:[1.8,1.85,2],dir:[-.7,.3,.62],sky:[.25,.38,.7],gnd:[.12,.18,.34],lift:[.96,1,1.07],fog:[.02,.035,.08],hue:'#8fd8ff'},
  {sun:[.75,1.15,1.15],dir:[.2,.7,.7],sky:[.12,.5,.5],gnd:[.5,.1,.42],lift:[.96,1.04,1.02],fog:[.005,.05,.07],hue:'#4dffc3'},
  {sun:[2.1,1.25,.55],dir:[.3,-.5,.7],sky:[.7,.36,.2],gnd:[1.15,.34,.08],lift:[1.07,1,.92],fog:[.2,.045,.01],hue:'#ffae3a'},
  {sun:[1.3,1.1,1.75],dir:[-.3,.6,.75],sky:[.45,.3,.85],gnd:[.2,.1,.45],lift:[1.01,.97,1.07],fog:[.05,.02,.1],hue:'#b88cff'}
];
const OBJ_V=HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec3 aX;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 iT;layout(location=8)in vec4 iP;
uniform mat4 uM;out vec3 vW,vN,vC,vL;out vec2 vE;flat out vec4 vT,vP;
void main(){vec4 p=vec4(aP,1.);vW=vec3(dot(i0,p),dot(i1,p),dot(i2,p));vN=vec3(dot(i0.xyz,aN),dot(i1.xyz,aN),dot(i2.xyz,aN));vC=aC;vE=aX.xy;vL=aP;vT=iT;vP=iP;gl_Position=uM*vec4(vW,1.);}`;
/* iT : teinte, éclair blanc ; iP : apparition (0 caché, 1 entier), force de l'éclat, givre, brume */
const OBJ_F=HEAD+`in vec3 vW,vN,vC,vL;in vec2 vE;flat in vec4 vT,vP;uniform vec3 uSun,uDir,uSky,uGnd,uEye,uFog;uniform vec4 uPL[6];uniform vec3 uPC[6];uniform sampler2D uNz;uniform float uT;out vec4 o;
void main(){if(vP.x<1.){float n=texture(uNz,vL.xy*.55+vL.z*.3).r;if(n>vP.x*1.15-.05)discard;}
vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(uEye-vW);float me=vE.y;vec3 c=vC*vT.rgb;
vec2 g=abs(fract(vL.xy*3.1+.5)-.5);float ln=smoothstep(.0,.035,min(g.x,g.y));c*=mix(1.,.72+.28*ln,step(.5,me)*step(vE.x,.01));c*=.88+.24*texture(uNz,vL.xy*.7+vL.z).g*step(vE.x,.01);
c=mix(c,vec3(.5,.8,1.)*(.3+dot(c,vec3(.5))),vP.z*.8);
float d=max(dot(n,uDir),0.);vec3 L=uSun*d+mix(uGnd,uSky,n.z*.5+.5);for(int i=0;i<6;i++){vec3 q=uPL[i].xyz-vW;float e=dot(q,q);L+=uPC[i]*max(0.,dot(n,q)/sqrt(e+.01)*.6+.4)*max(0.,1.-e/uPL[i].w)/(1.+e*.9);}
vec3 r=reflect(-v,n);float h=r.y*.6+r.z*.5;vec3 env=mix(uGnd*.7,uSky*1.25,smoothstep(-.3,.7,h))+uSun*.7*pow(max(dot(r,uDir),0.),24.)+uSky*1.4*smoothstep(.1,.0,abs(h-.12));
float f=pow(1.-max(dot(n,v),0.),3.);vec3 k=c*L*(1.-me*.45)+env*mix(vec3(.05),c*.9+.1,me)*(.55+.9*f);k+=uSky*f*.5;
if(vE.x>0.)k=mix(k,c*(.6+vE.x*vP.y),clamp(vE.x,0.,1.));k=mix(k,vec3(3.2,2.7,2.5),vT.w);if(vP.x<1.)k+=vec3(.5,.3,1.)*2.5*smoothstep(.12,.0,vP.x*1.15-.05-texture(uNz,vL.xy*.55+vL.z*.3).r);
k=mix(k,uFog,vP.w*clamp((-vW.z-3.)/30.,0.,.92));o=vec4(k,1.);}`;
/* immeubles : un cube par immeuble, fenêtres calculées */
const BLD_V=HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 i0;layout(location=3)in vec4 i1;uniform mat4 uM;out vec3 vW,vN,vQ;flat out vec2 vS;void main(){vec3 s=vec3(i0.zw,i1.x);vQ=aP*s;vW=vec3(i0.xy,-34.)+vec3(aP.xy,aP.z)*s;vN=aN;vS=i1.yz;gl_Position=uM*vec4(vW,1.);}`;
const BLD_F=HEAD+`in vec3 vW,vN,vQ;flat in vec2 vS;uniform float uT;uniform vec3 uFog;uniform sampler2D uNz;out vec4 o;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 a=mix(vec3(1.,.25,.75),vec3(.2,.75,1.),step(.5,vS.x));if(vS.x>.82)a=vec3(1.,.62,.2);vec3 c=vec3(.016,.014,.034);float gl=0.;
if(abs(vN.z)<.5){vec2 u=vec2(abs(vN.x)>.5?vQ.y:vQ.x,vQ.z)*vec2(2.6,2.2);vec2 g=floor(u),f=fract(u);float r=hh(g+vS*71.);float on=step(.52,r)*step(.18,f.x)*step(f.x,.82)*step(.25,f.y)*step(f.y,.75);vec3 w=mix(vec3(1.,.72,.42),a,step(.8,r));c+=w*on*(.35+1.1*hh(g*1.7+vS.y))*smoothstep(0.,9.,vQ.z+3.);float e=vS.y>.6?smoothstep(.06,.0,abs(fract(vQ.z*.16-uT*.13+vS.x*7.)-.5)-.0)*1.6:0.;c+=a*e;}
else{vec2 q=abs(vQ.xy);vec2 b=abs(vec2(0.));c+=vec3(.02,.02,.045)*texture(uNz,vQ.xy*.3+vS).r*2.;float bl=step(.985,hh(floor(vQ.xy*3.)+vS*9.))*step(.5,fract(uT*.7+vS.x*9.));c+=vec3(1.,.12,.1)*bl*4.;}
c=mix(c,uFog*1.3,clamp((-vW.z-9.)/30.,0.,.85));o=vec4(c,1.);}`;
/* fond plein écran de chaque secteur : uK choisit le décor */
const SKY_V=HEAD+`layout(location=0)in vec2 aQ;out vec2 vP;uniform vec4 uF;void main(){vP=uF.z>.5?vec2(-aQ.y*uF.x,aQ.x*uF.y):aQ*uF.xy;gl_Position=vec4(aQ,.9999,1.);}`;
const SKY_F=k=>HEAD+`#define K ${k}
in vec2 vP;uniform vec3 uE;uniform float uT,uS,uG;uniform sampler2D uNz;out vec4 o;
/* point du plan de profondeur d vu à cet endroit ; s : vitesse de défilement propre */
vec2 pl(float d,float s){float w=1.+d/${CAM}.;return uE.xy+(vP-uE.xy)*w+vec2(0.,uS*s);}
float fb(vec2 p){return texture(uNz,p).r*.6+texture(uNz,p*2.7+.3).r*.28+texture(uNz,p*7.1).r*.12;}float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 stars(vec2 p,float s){vec3 c=vec3(0.);for(int i=0;i<2;i++){vec2 q=p*(1.+float(i)*.9)*s,g=floor(q);float h=hh(g+float(i)*17.);vec2 f=fract(q)-.5-(vec2(hh(g+3.),hh(g+7.))-.5)*.7;float d=dot(f,f);c+=mix(vec3(1.,.8,.7),vec3(.7,.85,1.),hh(g+1.))*step(.72,h)*exp(-d*900./(h*h))*(.6+.4*sin(uT*2.+h*40.))*2.6;}return c;}
void main(){vec3 c=vec3(0.);
#if K==0
vec2 a=pl(58.,.6),b=pl(30.,1.);float s0=fb(a*.0075+uT*.0006);vec3 sea=mix(vec3(.05,.13,.3),vec3(.95,.5,.34),smoothstep(.35,.8,s0+vP.y*.018));sea+=vec3(1.5,.9,.5)*pow(texture(uNz,a*.05).r,6.)*.5;
float m=fb(b*.011+texture(uNz,b*.004+uT*.0008).r*.12),mx=fb((b+vec2(-2.2,2.))*.011+texture(uNz,(b+vec2(-2.2,2.))*.004+uT*.0008).r*.12);float cv=smoothstep(.43,.6,m),li=clamp((m-mx)*7.+.5,0.,1.);
vec3 cl=mix(vec3(.36,.24,.5),vec3(1.5,.98,.74),li)+vec3(.35,.12,.1)*smoothstep(.5,.75,m);c=mix(sea,cl,cv);
vec2 e=pl(12.,1.55);float t=smoothstep(.57,.82,fb(e*.016+uT*.0015));c=mix(c,vec3(1.1,.72,.66),t*.3);c*=.6;
#elif K==1
vec2 a=pl(34.,1.);vec2 g=abs(fract(a/vec2(4.6,5.4))-.5);float rx=smoothstep(.1,.085,.5-g.x),ry=smoothstep(.085,.07,.5-g.y);c=vec3(.012,.01,.03)+vec3(.05,.02,.08)*texture(uNz,a*.05).r;
float la=step(.02,abs(.5-g.x))*rx;float d1=sign(fract(a.x/4.6)-.5);float v=fract(a.y*.16-uT*(.55+.3*hh(vec2(floor(a.x/4.6+.5),1.)))*d1+hh(vec2(floor(a.x/4.6+.5),d1)));c+=rx*vec3(.03,.03,.06);c+=ry*vec3(.03,.03,.06);c+=(d1>0.?vec3(1.9,.14,.16):vec3(1.6,1.4,1.1))*la*smoothstep(.16,.0,abs(v-.5))*1.5;
float h=fract(a.x*.16-uT*.5+hh(vec2(floor(a.y/5.4+.5),4.)));c+=vec3(.25,.9,1.6)*ry*smoothstep(.12,.0,abs(h-.5));c+=vec3(.9,.12,.7)*.11*fb(a*.02);c=mix(c,vec3(.06,.03,.13)*1.3,.35);
#elif K==2
vec2 q=vP-vec2(0.,1.5)-uE.xy*.12;c=vec3(.006,.009,.022)+stars(vP+uE.xy*.3+vec2(0.,uS*.02),1.1);float nb=fb(vP*.018+uS*.0004);c+=vec3(.1,.16,.42)*pow(nb,2.6)*1.1+vec3(.34,.1,.3)*pow(fb(vP*.02+.4),4.)*1.2;
vec2 pc=vP-vec2(6.6,-3.5);float R=9.,r=length(pc);if(r<R){vec3 n=vec3(pc,sqrt(R*R-r*r))/R;float bd=texture(uNz,vec2(.13,n.y*.55+texture(uNz,n.xy*.25+uT*.001).r*.09)).r;vec3 p=mix(vec3(.16,.28,.55),vec3(.86,.8,.72),smoothstep(.3,.72,bd));float l=max(0.,dot(n,normalize(vec3(-.75,.35,.5))));c=p*p*(l*.62+.01)+vec3(.16,.36,.8)*pow(max(0.,1.-n.z),3.)*l*1.3;}else c+=vec3(.2,.42,.9)*exp(-(r-R)*1.5)*.4*clamp(-pc.x*.1+.5,0.,1.);
vec2 rr=mat2(.94,-.34,.34,.94)*pc;float e=length(rr*vec2(1.,3.6));if(e>11.5&&e<20.&&!(r<R&&rr.y>0.)){float t=texture(uNz,vec2(e*.11,.2)).r*texture(uNz,vec2(e*.47,.6)).r*3.;c=mix(c,vec3(.42,.39,.36)*(.35+.5*t),clamp(t*.62*smoothstep(11.5,12.2,e)*smoothstep(20.,18.5,e),0.,.88));}
#elif K==3
vec2 a=pl(40.,1.),b=pl(20.,1.25);float w=fb(a*.01+uT*.0014);vec4 v=texture(uNz,a*.02+w*.05);c=mix(vec3(.002,.028,.05),vec3(.02,.17,.19),w*w*1.5);c+=vec3(.03,.6,.46)*smoothstep(.1,.0,v.b)*pow(w,2.)*.8;c+=vec3(.5,.06,.3)*smoothstep(.16,.02,texture(uNz,a*.043+.3).b)*smoothstep(.52,.75,fb(a*.013+.5))*1.1;
float p=smoothstep(.8,.98,v.a)*smoothstep(.25,.6,v.b);c+=mix(vec3(.2,1.5,.9),vec3(1.5,.4,1.),step(.9,v.a))*p*(.35+.4*sin(uT*1.3+v.a*60.));float ca=pow(max(0.,1.-abs(texture(uNz,b*.03+uT*.006).r-texture(uNz,b*.037-uT*.005).r)*2.2),12.);c+=vec3(.12,.5,.5)*ca*.35;c*=.9;
#elif K==4
vec2 a=pl(46.,1.);vec2 w=vec2(texture(uNz,a*.008+uT*.0022).r,texture(uNz,a*.008+.5-uT*.0018).r);vec4 v=texture(uNz,a*.021+w*.14);float n=fb(a*.012+w*.2);float gr=smoothstep(.0,.5,v.b);c=mix(vec3(1.9,.62,.1),vec3(.62,.1,.012),gr*.8+n*.35);c+=vec3(1.6,.9,.3)*pow(n,5.)*2.2;c*=.2+.5*smoothstep(.25,.75,n);float fl=smoothstep(.07,.0,abs(fb(a*.006+w*.1+uT*.001)-.5));c+=vec3(2.,.7,.16)*fl*.3;c*=.46;
#else
vec2 a=pl(36.,1.);vec2 h=a*vec2(.42,.36);vec2 r=vec2(1.,1.732),f1=mod(h,r)-r*.5,f2=mod(h-r*.5,r)-r*.5;vec2 f=dot(f1,f1)<dot(f2,f2)?f1:f2;vec2 id=h-f;vec2 k=abs(f);float e=.5-max(k.x,dot(k,normalize(r)));float rn=hh(floor(id*7.+.5));c=mix(vec3(.02,.014,.05),vec3(.06,.045,.13),rn)*(.6+.8*texture(uNz,a*.06).r);
c+=mix(vec3(.5,.2,1.4),vec3(1.5,.25,.7),step(.7,rn))*smoothstep(.03,.0,e)*(.07+1.1*pow(.5+.5*sin(length(id)*1.1-uT*2.4),8.));c+=vec3(1.1,.6,.2)*step(.95,rn)*smoothstep(.2,.3,e)*(.16+.14*sin(uT*3.+rn*90.));
vec2 b=pl(14.,1.5);float au=pow(max(0.,1.-abs(texture(uNz,b*vec2(.022,.006)+uT*.004).r-.5)*2.),9.);c+=mix(vec3(.2,.9,.8),vec3(.7,.25,1.),texture(uNz,b*.01).r)*au*.34;
#endif
c*=uG;o=vec4(c,1.);}`;
const SPR_V=HEAD+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;layout(location=3)in vec4 i2;layout(location=4)in vec4 i3;uniform mat4 uM;out vec2 vQ;flat out vec4 vC,vS;void main(){float c=cos(i1.y),s=sin(i1.y);vec2 q=aQ*vec2(i0.w,i1.x);vQ=aQ;vC=i2;vS=vec4(i1.zw,i3.xy);gl_Position=uM*vec4(i0.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c),i0.z,1.);}`;
const SPR_F=HEAD+`in vec2 vQ;flat in vec4 vC,vS;uniform float uT;uniform sampler2D uNz;out vec4 o;
void main(){float r=length(vQ),a=0.;vec3 c=vC.rgb;int k=int(vS.x+.5);float p=vS.y,q=vS.w;vec2 u=vQ;
if(k==0){a=max(0.,1.-r);a*=a*a;}
else if(k==1){a=smoothstep(1.,.86,r);float w=smoothstep(.5,.26,r);c=mix(c*(1.+.6*smoothstep(.4,.75,r)),vec3(1.9),w);c*=mix(1.,.05,smoothstep(.82,.95,r));}
else if(k==2){float d=abs(u.y)*(1.15+.9*max(0.,-u.x))+max(0.,abs(u.x)-.35)*1.15;a=smoothstep(1.,.84,d);c=mix(c*1.3,vec3(1.9),smoothstep(.42,.16,d));c*=mix(1.,.05,smoothstep(.8,.95,d));}
else if(k==3){float d=abs(u.x)+abs(u.y);a=smoothstep(1.,.88,d);c=mix(c*1.3,vec3(1.8),smoothstep(.44,.2,d));c*=mix(1.,.05,smoothstep(.84,.96,d));}
else if(k==4){a=smoothstep(1.,.88,r)*smoothstep(.34,.46,r);c=mix(c*1.3,vec3(1.8),smoothstep(.1,.03,abs(r-.68)));}
else if(k==5){float n=texture(uNz,u*.3+vec2(uT*.2,p)).r;a=smoothstep(1.,.9,r);c=mix(c*(.5+1.3*n),vec3(2.6),smoothstep(.5+.15*n,.2,r));c*=mix(1.,.1,smoothstep(.86,.97,r));}
else if(k==6){a=max(0.,1.-abs(u.y))*smoothstep(1.,.2,abs(u.x));a*=a;c=mix(c,vec3(2.),a*.6);}
else if(k==7){float n=texture(uNz,u*.2+p).r*.65+texture(uNz,u*.47-p).r*.35;a=smoothstep(.0,.6,1.-r-(n-.45)*1.1);c*=.35+1.4*n*n+max(0.,.6-r)*.5;}
else if(k==8){a=smoothstep(1.,.93,r)*smoothstep(q,1.,r);a*=.7+.6*texture(uNz,vec2(atan(u.y,u.x)*.6,p)).r;}
else if(k==9){float d=abs(u.y)+max(0.,abs(u.x)-.6)*1.4;a=smoothstep(1.,.1,d);c=mix(c*1.15,vec3(2.3),smoothstep(.36,.0,d));}
else if(k==10){float y=u.x-.25+u.y*u.y*.8;a=smoothstep(.34,.0,abs(y))*smoothstep(1.,.7,abs(u.y));c=mix(c,vec3(2.),smoothstep(.08,.0,abs(y)));}
else if(k==11){float w=max(0.,1.-abs(u.x)*14.)*max(0.,1.-abs(u.y)),h=max(0.,1.-abs(u.y)*14.)*max(0.,1.-abs(u.x));float g=max(0.,1.-r);a=w*w+h*h+g*g*g*.9;}
else if(k==12){float n=texture(uNz,vec2(u.x*p*.07-uT*1.7,u.y*.12+p)).r;float w=abs(u.y)*(1.+.35*(n-.5));float ed=smoothstep(-1.,-1.+q,u.x);a=(smoothstep(1.,.0,w)*.55+smoothstep(.42,.2,w))*ed;c=mix(c*(.45+.9*n),vec3(2.3),smoothstep(.26,.06,w));}
else if(k==13){float f=smoothstep(.72,.98,r)*smoothstep(1.,.97,r);vec2 h=u*5.;vec2 g=abs(fract(vec2(h.x+h.y*.577,h.y*1.155))-.5);float x=smoothstep(.43,.5,max(g.x,g.y));a=f+x*.35*smoothstep(1.,.6,r)*p;}
else if(k==14){float l=(u.x+1.)*.5;float n=texture(uNz,vec2(u.x*.25+uT*2.2,u.y*.25+p)).r;float w=abs(u.y)/max(.05,pow(l,.55)*(1.05-.25*n));a=smoothstep(1.,.0,w)*smoothstep(0.,.25,l);c=mix(c,vec3(2.8),smoothstep(.5,.1,w)*l*l);}
else if(k==15){vec2 e=1.-abs(u);a=.9;c=u.x*.5+.5<p?vC.rgb*1.4:vec3(.04);if(e.y<.3)c=vec3(.0);}
else if(k==16){float an=atan(u.y,u.x),s=sin(an*5.+r*14.-uT*9.);a=smoothstep(1.,.35,r)*(.5+.5*s);c=mix(c,vec3(2.4),smoothstep(.45,.3,r)*.6);if(r<.3){a=1.;c=vec3(0.);}else if(r<.36)c=vec3(3.);}
else if(k==17){a=smoothstep(1.,.97,abs(u.x))*step(.25,fract(u.x*p-uT*3.))*smoothstep(1.,.3,abs(u.y));}
else if(k==18){float w=smoothstep(.1,.0,abs(abs(u.x)-.93)+step(1.,abs(u.y)*1.6)*0.)*step(.55,abs(u.y))+smoothstep(.1,.0,abs(abs(u.y)-.93))*step(.55,abs(u.x));a=w;}
a*=vC.a;o=vec4(c*a,a*(1.-vS.z));}`;
/* halo */
const FS_V=HEAD+`layout(location=0)in vec2 aQ;out vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`;
const DN_F=HEAD+`in vec2 vU;uniform sampler2D uX;uniform vec2 uP;uniform float uF;out vec4 o;vec3 s(float x,float y){return min(texture(uX,vU+uP*vec2(x,y)).rgb,vec3(14.));}
void main(){vec3 e=s(0.,0.);vec3 c=e*.125+(s(-2.,2.)+s(2.,2.)+s(-2.,-2.)+s(2.,-2.))*.03125+(s(0.,2.)+s(-2.,0.)+s(2.,0.)+s(0.,-2.))*.0625+(s(-1.,1.)+s(1.,1.)+s(-1.,-1.)+s(1.,-1.))*.125;if(uF>.5){float b=max(c.r,max(c.g,c.b));float k=clamp(b-.62,0.,.7);k=k*k/1.4;c*=max(k,b-.97)/max(b,.001);}o=vec4(c,1.);}`;
const UP_F=HEAD+`in vec2 vU;uniform sampler2D uX;uniform vec2 uP;uniform float uK;out vec4 o;vec3 s(float x,float y){return texture(uX,vU+uP*vec2(x,y)).rgb;}void main(){vec3 c=s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(-1.,1.)+s(1.,1.)+s(-1.,-1.)+s(1.,-1.);o=vec4(c/16.*uK,1.);}`;
/* composition : uW ondes (centre, rayon, force), uA rapport d'écran, uC aberration, uB blanc ou rouge, uD désaturation */
const CMP_F=HEAD+`in vec2 vU;uniform sampler2D uX,uY;uniform vec4 uW[8];uniform float uWw[8];uniform vec2 uA;uniform float uC,uT,uBl,uD;uniform vec4 uB;uniform vec3 uL;out vec4 o;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=vec2(0.);for(int i=0;i<8;i++){if(uW[i].w==0.)continue;vec2 q=(vU-uW[i].xy)*uA;float l=length(q)+1e-4;if(uWw[i]<0.){float f=exp(-l*l/(uW[i].z*uW[i].z))*uW[i].w*smoothstep(.12,.75,l/uW[i].z);d+=vec2(-q.y,q.x)/l*f*.05-q/l*f*.07;}else{float x=(l-uW[i].z)/uWw[i];d-=q/l*exp(-x*x)*uW[i].w;}}
vec2 u=vU+d/uA;vec2 k=(vU-.5)*(uC+length(d)*.35);vec3 c=uC>.0005||dot(d,d)>1e-7?vec3(texture(uX,u-k).r,texture(uX,u).g,texture(uX,u+k).b):texture(uX,u).rgb;
c+=texture(uY,u).rgb*uBl;c*=uL;float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*vec3(.72,.86,1.15),uD);c=mix(c,uB.rgb*2.,uB.a);vec2 v=(vU-.5)*vec2(1.,1.);c*=1.-dot(v,v)*.72;
c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(hh(vU*917.+fract(uT)*37.)-.5)*.022;o=vec4(c,1.);}`;
let PR={};
function prog(v,f){const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||'programme refusé');return o};const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return{p,u}}
let nzT=null,quad=null,sprV=null,sprB=null,instB=null,bldV=null,bldB=null,FB=null;const MESH={};
function vao(data){const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,48,i*12)}for(let i=4;i<9;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{a,b,n:data.length/12}}
function mesh(k){if(MESH[k])return MESH[k];const [t,a]=k.split(':');return MESH[k]=vao(t==='s'?shipMesh(a):t==='f'?foeMesh(a):t==='b'?bossMesh(a):decMesh(a))}
/* bruit répétable : nuages, grain, cellules (distance au bord, numéro) */
function noiseTex(){
  const N=256,d=new Uint8Array(N*N*4),R=rng(77),lat=n=>{const a=[];for(let i=0;i<n*n;i++)a.push(R());return(x,y)=>{const X=x*n/N,Y=y*n/N,i=X|0,j=Y|0,f=X-i,g=Y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a1,b1)=>a[(b1%n)*n+a1%n];return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}},L=[lat(4),lat(8),lat(16),lat(32),lat(64)],K=9,P=[];for(let i=0;i<K*K;i++)P.push([(i%K+.15+R()*.7)/K*N,((i/K|0)+.15+R()*.7)/K*N,R()]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;let s=0,a=.5;for(const l of L){s+=l(x,y)*a;a*=.5}d[k]=clamp((s/.97-.5)*1.6+.5,0,1)*255;d[k+1]=R()*255;let f1=1e9,f2=1e9,id=0;const cx=x/N*K|0,cy=y/N*K|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P[((cy+j+K)%K)*K+(cx+i+K)%K];let dx=Math.abs(q[0]-x),dy=Math.abs(q[1]-y);dx=Math.min(dx,N-dx);dy=Math.min(dy,N-dy);const l=hyp(dx,dy);if(l<f1){f2=f1;f1=l;id=q[2]}else if(l<f2)f2=l}d[k+2]=clamp((f2-f1)/(N/K),0,1)*255;d[k+3]=id*255}
  nzT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,nzT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
}
function initGL(){
  gl=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});if(!gl)return false;HDR=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');for(const k in MESH)delete MESH[k];FB=null;PR={sky:{}};
  PR.obj=prog(OBJ_V,OBJ_F);PR.bld=prog(BLD_V,BLD_F);PR.spr=prog(SPR_V,SPR_F);PR.dn=prog(FS_V,DN_F);PR.up=prog(FS_V,UP_F);PR.cmp=prog(FS_V,CMP_F);gl.activeTexture(gl.TEXTURE0);noiseTex();instB=gl.createBuffer();
  const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
  sprV=gl.createVertexArray();gl.bindVertexArray(sprV);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);sprB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sprB);for(let i=0;i<4;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(1+i,1)}
  const m=new Mesh(1);m.box(0,0,0,1,1,1,[1,1,1]);/* cube : base en z=0, centré en x,y */const v=m.done(),q=[];for(let i=0;i<v.length;i+=12)q.push(v[i],v[i+2],v[i+1],v[i+3],v[i+5],v[i+4]);bldV=gl.createVertexArray();gl.bindVertexArray(bldV);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.STATIC_DRAW);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}bldB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bldB);for(let i=0;i<2;i++){gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(2+i,1)}gl.bindVertexArray(null);return true;
}
const skyP=k=>PR.sky[k]||(PR.sky[k]=prog(SKY_V,SKY_F(k)));
function tex(w,h){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,HDR?gl.RGBA16F:gl.RGBA8,w,h);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
function targets(q){
  const w=cv.width,h=cv.height,k=[w,h,q].join();if(FB&&FB.k===k)return;if(FB){for(const o of [FB.s,...FB.b]){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f)}gl.deleteFramebuffer(FB.m);gl.deleteRenderbuffer(FB.c);gl.deleteRenderbuffer(FB.d)}
  const mk=()=>{const F={k,b:[]};F.s=tex(w,h);const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;F.m=gl.createFramebuffer();F.c=gl.createRenderbuffer();F.d=gl.createRenderbuffer();const ms=Math.min(QUAL[q].ms,gl.getParameter(gl.MAX_SAMPLES));gl.bindRenderbuffer(gl.RENDERBUFFER,F.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,HDR?gl.RGBA16F:gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,F.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ms,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,F.m);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,F.c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,F.d);F.ok=ok&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;let a=w,c=h;for(let i=0;i<QUAL[q].bl;i++){a=Math.max(2,a>>1);c=Math.max(2,c>>1);F.b.push(tex(a,c))}return F};
  while(gl.getError());FB=mk();if(!FB.ok&&HDR){HDR=false;FB=mk()}gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
/* ---------- listes d'une image ---------- */
const IN={L:new Map(),buf:new Float32Array(20*600),R:[]},SPR=[new Float32Array(16*3200),0],SPB=[new Float32Array(16*1400),0],PLs=[];
/* place, rotation (autour de z), échelle ; o : {rx,ry,t,fl,vis,em,fz,fog,sx,sy} */
function inst(k,x,y,z,rz,s,o){
  o=o||{};let L=IN.L.get(k);if(!L){L=[];IN.L.set(k,L)}const c=Math.cos(rz),n=Math.sin(rz),cx=Math.cos(o.rx||0),sx=Math.sin(o.rx||0),cy=Math.cos(o.ry||0),sy=Math.sin(o.ry||0),X=s*(o.sx||1),Y=s*(o.sy||1),t=o.t;
  /* Rz · Rx · Ry */
  L.push((c*cy-n*sx*sy)*X,-n*cx*Y,(c*sy+n*sx*cy)*s,x,(n*cy+c*sx*sy)*X,c*cx*Y,(n*sy-c*sx*cy)*s,y,-cx*sy*X,sx*Y,cx*cy*s,z,t?t[0]:1,t?t[1]:1,t?t[2]:1,o.fl||0,o.vis===undefined?1:o.vis,o.em===undefined?1:o.em,o.fz||0,o.fog||0);
}
/* image plate : k forme, p paramètre, c couleur, a opacité, add 1 lumière 0 matière, q réglage ; B : liste du dessus (tirs ennemis) */
function spr(x,y,z,sx,sy,rot,k,p,c,a,add,q,B){const L=B?SPB:SPR;let i=L[1]*16;const d=L[0];if(i+16>d.length)return;L[1]++;d[i++]=x;d[i++]=y;d[i++]=z;d[i++]=sx;d[i++]=sy;d[i++]=rot;d[i++]=k;d[i++]=p;d[i++]=c[0];d[i++]=c[1];d[i++]=c[2];d[i++]=a;d[i++]=add;d[i++]=q||0;d[i++]=0;d[i]=0}
const plight=(x,y,z,r,c,k)=>{if(PLs.length<6)PLs.push([x,y,z,r*r,c[0]*k,c[1]*k,c[2]*k])};
const beamS=(x0,y0,x1,y1,w,c,a,p,q,B,k)=>{const l=hyp(x1-x0,y1-y0);spr((x0+x1)/2,(y0+y1)/2,.15,l/2,w,Math.atan2(y1-y0,x1-x0),k||12,p===undefined?l:p,c,a,1,q===undefined?.02:q,B)};
const VIS={sec:0,S:0,T:0,g:1,waves:[],ca:0,fl:[1,1,1,0],des:0,bloom:1.05,K:[]};
function drawSprites(L){if(!L[1])return;const p=PR.spr;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uM,false,MAT);gl.uniform1f(p.u.uT,VIS.T);gl.uniform1i(p.u.uNz,1);gl.bindVertexArray(sprV);gl.bindBuffer(gl.ARRAY_BUFFER,sprB);gl.bufferData(gl.ARRAY_BUFFER,L[0].subarray(0,L[1]*16),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L[1])}
function draw(q){
  if(!gl||lost)return;targets(q);const w=cv.width,h=cv.height,A=AMB[VIS.sec],T=VIS.T;camera();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,nzT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FB.m);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  let p=skyP(VIS.sec);gl.useProgram(p.p);gl.uniform4f(p.u.uF,FWW/2,FHH/2,land,0);gl.uniform3f(p.u.uE,eye.x,eye.y-FHH/2,0);gl.uniform1f(p.u.uT,T);gl.uniform1f(p.u.uS,VIS.S);gl.uniform1f(p.u.uG,VIS.g);if(p.u.uNz)gl.uniform1i(p.u.uNz,1);gl.bindVertexArray(quad);gl.depthMask(false);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);
  if(VIS.sec===1)city();
  /* objets 3D */
  let n=0;for(const L of IN.L.values())n+=L.length/20;if(n){if(IN.buf.length<n*20)IN.buf=new Float32Array(n*30);let o=0;IN.R=[];for(const [k,L] of IN.L){if(!L.length)continue;mesh(k);IN.buf.set(L,o*20);IN.R.push([k,o,L.length/20]);o+=L.length/20}gl.bindBuffer(gl.ARRAY_BUFFER,instB);gl.bufferData(gl.ARRAY_BUFFER,IN.buf.subarray(0,n*20),gl.DYNAMIC_DRAW);
    const u=PR.obj.u;gl.useProgram(PR.obj.p);gl.uniformMatrix4fv(u.uM,false,MAT);objU(u,A,T);for(const [k,i0,c] of IN.R){const M=MESH[k];gl.bindVertexArray(M.a);gl.bindBuffer(gl.ARRAY_BUFFER,instB);for(let i=0;i<5;i++)gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,80,i0*80+i*16);gl.drawArraysInstanced(gl.TRIANGLES,0,M.n,c)}}
  /* lumières, particules, tirs */
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);drawSprites(SPR);gl.disable(gl.DEPTH_TEST);drawSprites(SPB);gl.disable(gl.BLEND);gl.depthMask(true);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.m);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.s.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);if(gl.invalidateFramebuffer)gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
  /* halo : descente puis remontée */
  gl.bindVertexArray(quad);gl.activeTexture(gl.TEXTURE0);p=PR.dn;gl.useProgram(p.p);gl.uniform1i(p.u.uX,0);let src=FB.s;FB.b.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(p.u.uP,1/src.w,1/src.h);gl.uniform1f(p.u.uF,i?0:1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);src=b});
  p=PR.up;gl.useProgram(p.p);gl.uniform1i(p.u.uX,0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=FB.b.length-1;i>0;i--){const a=FB.b[i],b=FB.b[i-1];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.uniform2f(p.u.uP,1/a.w,1/a.h);gl.uniform1f(p.u.uK,.82);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}gl.disable(gl.BLEND);
  /* composition */
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);p=PR.cmp;gl.useProgram(p.p);gl.uniform1i(p.u.uX,0);gl.uniform1i(p.u.uY,2);gl.bindTexture(gl.TEXTURE_2D,FB.s.t);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,FB.b[0].t);const W4=new Float32Array(32),Ww=new Float32Array(8);VIS.waves.slice(0,8).forEach((v,i)=>{const s=toScr(v.x,v.y),a=v.hole?v.r:v.r/FWW;W4.set([s[0]/VW,1-s[1]/VH,a,v.f],i*4);Ww[i]=v.hole?-1:v.w/FWW});
  const sw=land?VH:VW;gl.uniform4fv(p.u.uW,W4);gl.uniform1fv(p.u.uWw,Ww);gl.uniform2f(p.u.uA,VW/sw,VH/sw);gl.uniform1f(p.u.uC,VIS.ca);gl.uniform1f(p.u.uT,T);gl.uniform1f(p.u.uBl,VIS.bloom/ (HDR?1:.8)*.34);gl.uniform1f(p.u.uD,VIS.des);gl.uniform4fv(p.u.uB,VIS.fl);gl.uniform3fv(p.u.uL,A.lift);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindVertexArray(null);
}
function objU(u,A,T){const d=A.dir,l=hyp(...d),v=land?[-d[1],d[0],d[2]]:d;gl.uniform3f(u.uDir,v[0]/l,v[1]/l,v[2]/l);gl.uniform3fv(u.uSun,A.sun);gl.uniform3fv(u.uSky,A.sky);gl.uniform3fv(u.uGnd,A.gnd);gl.uniform3fv(u.uFog,A.fog);gl.uniform3f(u.uEye,eye.x,eye.y,CAM);gl.uniform1i(u.uNz,1);gl.uniform1f(u.uT,T);const P=new Float32Array(24),Q=new Float32Array(18);for(let i=0;i<6;i++){const q=PLs[i];if(q){P.set(q.slice(0,4),i*4);Q.set(q.slice(4),i*3)}else P[i*4+3]=1}gl.uniform4fv(u.uPL,P);gl.uniform3fv(u.uPC,Q)}
/* ville : immeubles répartis par blocs, recyclés au fil du défilement */
function city(){
  const S=VIS.S,D=34,w=1+D/CAM,y0=eye.y+(0-eye.y)*w-6,y1=eye.y+(FHH-eye.y)*w+8,bx=4.6,by=5.4,d=[];let n=0;const X=eye.x+(FWW/2+Math.abs(eye.x))*w+3;
  for(let j=Math.floor((y0+S)/by);j<=(y1+S)/by;j++)for(let i=Math.floor(-X/bx);i<=X/bx;i++){const R=rng(i*7919+j*104729+33);for(let k=0;k<2;k++)for(let q=0;q<2;q++){if(R()<.12)continue;const tall=R(),h=4+tall*tall*tall*20+R()*5,sx=1.5+R()*.35,sy=1.8+R()*.4;d.push(i*bx+bx/2+(k-.5)*1.95,j*by+by/2+(q-.5)*2.3-S,sx,sy,h,R(),R(),0);n++}}
  const u=PR.bld.u;gl.useProgram(PR.bld.p);gl.uniformMatrix4fv(u.uM,false,MAT);gl.uniform1f(u.uT,VIS.T);gl.uniform3fv(u.uFog,AMB[1].fog);gl.uniform1i(u.uNz,1);gl.bindVertexArray(bldV);gl.bindBuffer(gl.ARRAY_BUFFER,bldB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,36,n);
}
/* éléments de décor en volume, placés selon le défilement : toujours les mêmes au même endroit */
function decor(){
  const S=VIS.S,T=VIS.T,s=VIS.sec,row=(D,sp,dy,f,pad)=>{const w=1+D/CAM,a=eye.y+(0-eye.y)*w-pad,b=eye.y+(FHH-eye.y)*w+pad,o=S*sp;for(let j=Math.floor((a+o)/dy);j<=(b+o)/dy;j++){const R=rng(j*9973+D*131+s*7);f(R,j*dy-o,w,-D,j)}};
  if(s===0){row(24,1.1,9,(R,y,w,z)=>{const x=(R()<.5?-1:1)*(3.5+R()*7)*1.3,k=1.5+R()*2.2;inst('d:ile',x,y+R()*5,z,R()*TAU,k,{fog:.55});if(R()<.35)inst('d:arche',x,y+R()*5,z+k*.3,R()*TAU,k*.34,{fog:1})},6);row(9,1.6,26,(R,y,w,z)=>{const x=(R()<.5?-1:1)*(6.3+R()*2);inst('d:ile',x,y+R()*14,z,R()*TAU,1+R(),{fog:.3})},5)}
  else if(s===2){row(26,.7,3.4,(R,y,w,z)=>{const x=(R()*2-1)*13,a=R()*TAU;inst('d:roche',x,y+R()*3,z-R()*14,a,.5+R()*2.1,{rx:T*.2*(R()-.5)+a,ry:T*.16*(R()-.5),fog:.55})},5);row(8,1.5,11,(R,y,w,z)=>{const x=(R()<.5?-1:1)*(4.5+R()*3.5),a=R()*TAU;inst('d:roche',x,y+R()*8,z,a,.7+R()*.9,{rx:T*.3*(R()-.5)+a,ry:T*.24*(R()-.5),fog:.2})},4)}
  else if(s===3){row(22,1.1,4.2,(R,y,w,z)=>{const d=R()<.5?-1:1;inst('d:corail',d*(4+R()*8),y+R()*3,z-4,R()*TAU,1.5+R()*1.5,{rx:.12*Math.sin(T*.7+y),ry:.12*Math.cos(T*.6+y*.7),fog:.75,em:.7+.5*Math.sin(T*1.7+y)})},5)}
  else if(s===4){row(17,1.2,15,(R,y,w,z,j)=>{inst('d:poutre',0,y+R()*6,z,(R()-.5)*.7,1.15,{fog:.25})},7);row(30,.8,11,(R,y,w,z)=>inst('d:poutre',(R()-.5)*12,y,z,PI/2+(R()-.5)*.5,1.1,{fog:.5}),10)}
  else if(s===5){row(11,1.6,30,(R,y,w,z)=>inst('d:anneau',0,y+10,z,0,1.25,{fog:.25,em:.8+.4*Math.sin(T*3+y)}),6)}
}
function clearLists(){for(const L of IN.L.values())L.length=0;SPR[1]=SPB[1]=0;PLs.length=0;VIS.waves.length=0}

/* ==================== 8. préférences, sons et musique ==================== */
let CT=null;const PREF='casse-tete.aurore';
let pref={vol:.75,mx:{},q:'haute',ls:0,sens:1.15,lent:1,shk:1,st:{},cry:0,up:{},ship:'aile',best:{},jour:null,vu:{},diff:'recrue'},SAVE=null;
try{const o=JSON.parse(localStorage.getItem(PREF)||'{}');Object.assign(pref,o.pref||{});SAVE=o.save||null}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify({pref,save:SAVE}))}catch(e){}},RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
const MIX=[['mus','Musique'],['tir','Vos tirs'],['exp','Explosions'],['ennemi','Armes ennemies'],['bon','Cristaux et frôlements'],['ui','Boutons et alertes']],mix=k=>{const v=pref.mx[k];return v===undefined?1:Math.pow(v,1.6)};
const SR=48000;
/* synthèse hors temps réel : chaque bruit est calculé une fois, en plusieurs tirages */
const SY={
  norm(a,g){let m=0;for(const v of a)m=Math.max(m,Math.abs(v));m=(g||1)/(m||1);for(let i=0;i<a.length;i++)a[i]*=m;return a},
  /* souffle filtré dont la coupure glisse de f0 à f1 ; d : amortissement en s */
  wind(o,t,f0,f1,d,g,R,hp,at){const k=t*SR|0,n=Math.min(o.length-k,d*7*SR|0);let x=0,y=0,z=0;const h=1-Math.exp(-TAU*(hp||30)/SR);for(let i=0;i<n;i++){const e=Math.exp(-i/(d*SR)),a=1-Math.exp(-TAU*(f1+(f0-f1)*Math.exp(-i/(d*.6*SR)))/SR);x+=a*(R()*2-1-x);y+=a*(x-y);z+=h*(y-z);o[i+k]+=(y-z)*g*e*Math.min(1,i/((at||.0008)*SR))/Math.sqrt(a)}return o},
  /* corps grave qui descend */
  sub(o,t,f0,f1,d,g,w){const k=t*SR|0,n=Math.min(o.length-k,d*7*SR|0);let p=0;for(let i=0;i<n;i++){const f=f1+(f0-f1)*Math.exp(-i/(.05*SR));p+=TAU*f/SR;let s=Math.sin(p);if(w)s=Math.tanh(s*w);o[i+k]+=s*g*Math.exp(-i/(d*SR))*Math.min(1,i/60)}return o},
  chirp(o,t,f0,f1,T,g,h,at){const k=t*SR|0,n=Math.min(o.length-k,T*SR|0);let p=0;for(let i=0;i<n;i++){const u=i/n,f=f0*Math.pow(f1/f0,u);p+=TAU*f/SR;o[i+k]+=(Math.sin(p)+(h||0)*Math.sin(p*2.01)+(h||0)*.5*Math.sin(p*3.02))*g*Math.pow(1-u,1.6)*Math.min(1,i/((at||.001)*SR))}return o},
  bell(o,t,f,d,g,L){const k=t*SR|0;for(const [r,a,q] of L||[[1,1,1],[2.01,.5,.7],[3.98,.22,.4],[6.8,.1,.25]]){const n=Math.min(o.length-k,d*q*7*SR|0);for(let i=0;i<n;i++)o[i+k]+=Math.sin(TAU*f*r*i/SR)*a*g*Math.exp(-i/(d*q*SR))*Math.min(1,i/30)}return o},
  crack(o,t,T,n,R,g){for(let i=0;i<n;i++){const a=t+T*Math.pow(R(),1.5);SY.wind(o,a,3000+R()*5000,800,.004+R()*.012,g*(.3+.7*R())*(1-(a-t)/T*.7),R,300)}return o},
  sat(o,k){for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*k);return o},
  boom(s,R){const o=new Float32Array(SR*[.55,1.1,2,4.2][s]|0),q=[.06,.14,.28,.6][s],g=[.5,.8,1,1][s];SY.wind(o,0,[5200,4200,3600,3200][s],[420,200,120,70][s],q,1.1,R,25);SY.sub(o,0,[150,120,105,90][s]*(.9+.2*R()),[62,44,36,28][s],q*1.3,g,1.6);SY.crack(o,.02,q*5,[5,14,30,80][s],R,.5);if(s===3)for(let i=0;i<5;i++){const t=.15+i*.32+R()*.15;SY.wind(o,t,2600,120,.18,.7,R);SY.sub(o,t,100,34,.2,.6,1.4)}SY.sat(o,1.3);return SY.norm(o,.95)},
  room(sr,R){const n=sr*1.5|0,ch=[];for(let c=0;c<2;c++){const o=new Float32Array(n);let x=0;for(let i=sr*.009|0;i<n;i++){const t=i/sr,a=1-Math.exp(-TAU*(6500*Math.exp(-t*3)+700)/sr);x+=a*(R()*2-1-x);o[i]=x*.03*Math.exp(-t*3.6)}ch.push(o)}return ch}
};
function bank(){
  const R=rng(90210),B={},v=(k,n,f)=>{B[k]=[];for(let i=0;i<n;i++)B[k].push(f(i))},N=(t,f,g)=>{const o=new Float32Array(SR*t|0);f(o);return SY.norm(o,g||.9)};
  v('tir0',4,()=>N(.09,o=>{SY.chirp(o,0,1500+R()*120,420,.07,.5,.25);SY.wind(o,0,5200,1500,.008,.35,R,600)}));v('tir1',4,()=>N(.14,o=>{SY.wind(o,0,3400,500,.022,.8,R,180);SY.sub(o,0,230,110,.03,.5)}));v('tir3',3,()=>N(.24,o=>{SY.wind(o,0,900,3800,.045,.7,R,300,.01);SY.chirp(o,0,300,900,.12,.14)}));v('tir4',3,()=>N(.34,o=>{SY.chirp(o,0,2600,160,.16,.6,.5);SY.sub(o,0,180,60,.07,.7,1.5);SY.wind(o,0,7000,900,.03,.6,R,200)}));
  v('spark',4,()=>N(.05,o=>SY.wind(o,0,7000,2400,.006,1,R,1400)));for(const s of [0,1,2,3])v('boom'+s,s>2?1:s?3:4,()=>SY.boom(s,R));
  v('graze',4,i=>N(.3,o=>{SY.bell(o,0,2900+i*260,.035,.5,[[1,1,1],[1.51,.5,.8]]);SY.wind(o,0,9000,5000,.03,.3,R,3500,.004)}));v('gem',8,i=>N(.3,o=>SY.bell(o,0,880*Math.pow(2,[0,2,4,7,9,12,14,16][i]/12),.05,.7)));v('pop',3,i=>N(.1,o=>SY.chirp(o,0,900+i*160,1900,.05,.5)));
  v('power',1,()=>N(1,o=>[0,4,7,12].forEach((n,i)=>SY.bell(o,i*.07,523*Math.pow(2,n/12),.13,.6))));v('heal',1,()=>N(1.1,o=>[0,7,12].forEach((n,i)=>SY.bell(o,i*.1,392*Math.pow(2,n/12),.2,.6,[[1,1,1],[2,.3,.6]]))));
  v('hit',2,()=>N(1.1,o=>{SY.sub(o,0,190,38,.2,1,2.2);SY.wind(o,0,2400,150,.12,1,R);SY.chirp(o,.02,900,90,.5,.3,.7);SY.sat(o,1.4)}));v('dead',1,()=>N(3,o=>{SY.boom(2,R).forEach((q,i)=>o[i]+=q);SY.chirp(o,.1,700,40,2.2,.35,.6)}));
  v('warn',2,i=>N(.9,o=>{const n=SR*.85|0;let p=0;for(let j=0;j<n;j++){const u=j/n,f=420+u*u*1900+i*60;p+=TAU*f/SR;o[j]+=Math.sin(p)*.5*Math.pow(u,1.5)*(.6+.4*Math.sin(j/SR*TAU*(14+u*26)))}}));v('laser',2,()=>N(1,o=>{SY.wind(o,0,6000,700,.17,.8,R,90);let p=0;for(let i=0;i<SR*.9;i++){const t=i/SR;p+=TAU*(96+14*Math.sin(t*60))/SR;o[i]+=Math.tanh(Math.sin(p)*5+Math.sin(p*3.01)*2)*.55*Math.exp(-t*3.4)}SY.sub(o,0,200,50,.12,.6)}));
  v('zap',3,()=>N(.35,o=>{for(let i=0;i<7;i++)SY.wind(o,R()*.11,9000,1800,.006+R()*.012,.9*R()+.2,R,700);SY.chirp(o,0,2400,180,.16,.3,1)}));v('pulse',1,()=>N(1,o=>{SY.sub(o,0,240,46,.17,.9);SY.wind(o,0,600,5200,.14,.5,R,200,.03)}));
  v('nova',1,()=>N(2.6,o=>{SY.wind(o,0,9000,260,.45,1,R,60);SY.sub(o,0,170,30,.5,1,1.5);SY.chirp(o,0,240,3200,.5,.2,.4,.05);SY.sat(o,1.2)}));v('ready',1,()=>N(1,o=>{SY.bell(o,0,1047,.16,.5);SY.bell(o,.09,1568,.2,.5)}));v('trou',1,()=>N(3.4,o=>{let p=0;for(let i=0;i<SR*3.3;i++){const t=i/SR;p+=TAU*(44+26*Math.sin(t*5))/SR;o[i]+=Math.tanh(Math.sin(p)*3)*.6*Math.min(1,t*4)*Math.min(1,(3.3-t)*2)}SY.wind(o,0,300,1600,1.3,.5,R,80,1)}));
  v('mod',1,()=>N(1.6,o=>{[0,7,12,19,24].forEach((n,i)=>SY.bell(o,i*.055,392*Math.pow(2,n/12),.24,.5));SY.wind(o,0,1200,7000,.16,.14,R,900,.08)}));v('click',2,i=>N(.06,o=>{SY.chirp(o,0,1300+i*90,820,.03,.5,.3);SY.wind(o,0,5000,2500,.004,.3,R,900)}));v('alerte',1,()=>N(2.9,o=>{for(let i=0;i<3;i++){let p=0;for(let j=0;j<SR*.6;j++){const u=j/(SR*.6),f=i%2?311:370;p+=TAU*f/SR;o[(i*.9*SR|0)+j]+=Math.tanh(Math.sin(p)*2.4+Math.sin(p*.5)*1.2)*.5*Math.min(1,u*14)*Math.min(1,(1-u)*6)}}SY.wind(o,0,200,900,1.2,.3,R,60,.6)}));
  v('phase',1,()=>N(2.2,o=>{SY.boom(2,R).forEach((q,i)=>{if(i<o.length)o[i]+=q});SY.chirp(o,0,180,1700,.9,.3,.6,.1)}));v('win',1,()=>N(3.4,o=>[[0,0],[.16,4],[.32,7],[.48,12],[.8,11],[.96,12],[1.12,16]].forEach(([t,n])=>{SY.bell(o,t,523*Math.pow(2,n/12),.42,.5);SY.bell(o,t,261.6*Math.pow(2,n/12),.5,.3)})));v('warp',1,()=>N(2.4,o=>{SY.wind(o,0,200,5200,.7,1,R,60,.7);SY.chirp(o,0,70,420,1.6,.4,.8,.5)}));
  /* percussions de la musique */
  v('kick',1,()=>N(.4,o=>{SY.sub(o,0,210,46,.085,1,1.8);SY.wind(o,0,5000,1200,.004,.3,R,800)}));v('caisse',1,()=>N(.4,o=>{SY.wind(o,0,7500,2600,.055,1,R,500);SY.sub(o,0,290,175,.045,.55)}));v('clap',1,()=>N(.4,o=>{for(const t of [0,.011,.023])SY.wind(o,t,4200,2000,.009,.7,R,800);SY.wind(o,.03,4200,1800,.06,.6,R,800)}));v('hat',2,()=>N(.08,o=>SY.wind(o,0,14000,9000,.011,1,R,7000)));v('hato',1,()=>N(.4,o=>SY.wind(o,0,14000,8000,.07,1,R,6500)));v('tom',1,()=>N(.6,o=>SY.sub(o,0,190,82,.13,1,1.2)));v('crash',1,()=>N(2.4,o=>SY.wind(o,0,14000,5000,.5,1,R,3500)));
  return B;
}
let ac=null,out=null,wet=null,musG=null,duck=null,dly=null,BK=null,hum=null;const BUF=new Map(),lastS={},lastI={};const ready=()=>BK||(BK=bank());
function audio(){
  if(!pref.vol&&!ac)return;
  try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();ready();out=ac.createGain();const pre=ac.createGain(),ws=ac.createWaveShaper(),cu=new Float32Array(2049);for(let i=0;i<2049;i++)cu[i]=Math.tanh((i/1024-1)*4*1.15);ws.curve=cu;pre.gain.value=.25;out.connect(pre);pre.connect(ws);const v=mast=ac.createGain();ws.connect(v);v.connect(ac.destination);
      const rm=SY.room(ac.sampleRate,rng(5)),ir=ac.createBuffer(2,rm[0].length,ac.sampleRate);rm.forEach((d,i)=>ir.getChannelData(i).set(d));wet=ac.createConvolver();wet.normalize=false;wet.buffer=ir;wet.connect(out);
      musG=ac.createGain();duck=ac.createGain();duck.connect(musG);musG.connect(out);const s=ac.createGain();s.gain.value=.3;duck.connect(s);s.connect(wet);dly=ac.createDelay(1.2);const fb=ac.createGain(),lp=ac.createBiquadFilter();fb.gain.value=.38;lp.type='lowpass';lp.frequency.value=2600;dly.connect(lp);lp.connect(fb);fb.connect(dly);lp.connect(duck)}
    mast.gain.value=pref.vol*1.1;musG.gain.value=mix('mus')*.62;if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}
}
let mast=null;
function bufOf(a){let b=BUF.get(a);if(!b){b=ac.createBuffer(1,a.length,SR);b.getChannelData(0).set(a);BUF.set(a,b)}return b}
function play(k,g,o){ /* o : {r hauteur, p place, e écho, d retard, out} */
  if(!ac||ac.state!=='running'||g<=.0005)return null;o=o||{};const L=ready()[k];let i=o.i===undefined?Math.random()*L.length|0:o.i%L.length;if(o.i===undefined&&L.length>1&&lastI[k]===i)i=(i+1)%L.length;lastI[k]=i;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=bufOf(L[i]);s.playbackRate.value=o.r||1;v.gain.value=g;s.connect(v);let e=v;if(o.p&&ac.createStereoPanner){const q=ac.createStereoPanner();q.pan.value=clamp(o.p,-1,1)*.6;v.connect(q);e=q}e.connect(o.out||out);if(o.e){const w=ac.createGain();w.gain.value=o.e;e.connect(w);w.connect(wet)}s.start(o.at||ac.currentTime+(o.d||0));return s;
}
/* table des bruits : [famille de volume, gain, écart minimal en s, écho] */
const TS={tir0:['tir',.1,.045,0],tir1:['tir',.15,.06,0],tir3:['tir',.13,.07,.1],tir4:['tir',.3,.1,.2],spark:['tir',.05,.05,0],boom0:['exp',.24,.045,.15],boom1:['exp',.46,.06,.3],boom2:['exp',.72,.1,.45],boom3:['exp',1,.3,.6],graze:['bon',.1,.05,.25],gem:['bon',.1,.035,.1],pop:['bon',.035,.03,.1],power:['bon',.32,.1,.4],heal:['bon',.34,.1,.4],hit:['exp',.9,.1,.3],dead:['exp',1,.1,.5],warn:['ennemi',.16,.12,.2],laser:['ennemi',.34,.07,.3],zap:['tir',.24,.09,.2],pulse:['tir',.4,.1,.3],nova:['exp',.9,.1,.5],ready:['ui',.26,.2,.4],trou:['exp',.7,.2,.3],mod:['ui',.4,.1,.5],click:['ui',.18,.02,0],alerte:['ui',.34,.5,.4],phase:['exp',.8,.2,.5],win:['ui',.5,.5,.6],warp:['ui',.24,.4,.4]};
function snd(k,o){const t=TS[k];if(!ac||!t)return;const n=ac.currentTime;if(lastS[k]&&n-lastS[k]<t[2])return;lastS[k]=n;o=o||{};play(k,t[1]*mix(t[0])*(o.g||1),{r:(o.r||1)*(.96+Math.random()*.08),p:o.p,e:t[3],d:o.d,i:o.i})}
/* bourdonnement du rayon continu */
function humSet(v,f){if(!ac||ac.state!=='running')return;if(!hum){if(!v)return;const a=ac.createOscillator(),b=ac.createOscillator(),l=ac.createBiquadFilter(),g=ac.createGain();a.type=b.type='sawtooth';a.frequency.value=110;b.frequency.value=110.9;l.type='lowpass';l.frequency.value=900;g.gain.value=0;a.connect(l);b.connect(l);l.connect(g);g.connect(out);a.start();b.start();hum={a,b,l,g}}hum.g.gain.setTargetAtTime(v*mix('tir'),ac.currentTime,.05);hum.l.frequency.setTargetAtTime(f||900,ac.currentTime,.05);const q=f>1500?82:110;hum.a.frequency.setTargetAtTime(q,ac.currentTime,.05);hum.b.frequency.setTargetAtTime(q*1.008,ac.currentTime,.05)}
/* ---------- musique : un thème par secteur, trois intensités (menu, combat, boss) ---------- */
const SONG=[{b:104,r:45,s:[0,2,3,5,7,8,10],c:[0,5,2,6],k:3},{b:118,r:42,s:[0,2,3,5,7,8,10],c:[0,0,5,6],k:8},{b:100,r:47,s:[0,2,3,5,7,9,10],c:[0,3,6,4],k:11},{b:108,r:44,s:[0,1,3,5,7,8,10],c:[0,1,5,4],k:17},{b:126,r:40,s:[0,2,3,5,7,8,11],c:[0,5,3,4],k:23},{b:122,r:46,s:[0,2,3,5,7,8,11],c:[0,5,2,4],k:31}];
const mus={on:false,t:0,i:0,sec:0,lv:0,mel:{}},mf=n=>440*Math.pow(2,(n-69)/12),deg=(S,d)=>S.r+S.s[((d%7)+7)%7]+12*Math.floor(d/7);
/* mélodie : un motif, sa réponse, puis retour (A B A C), toujours la même pour un secteur */
function melody(s){if(mus.mel[s])return mus.mel[s];const S=SONG[s],R=rng(S.k*911+5),mk=()=>{const o=Array(32).fill(null);let d=[0,2,4][R()*3|0],i=0;while(i<30){const l=[2,2,3,4,4,6][R()*6|0];if(R()<.84||!i){o[i]=[d,l];d+=[-2,-1,-1,1,1,2,3,-3][R()*8|0];d=clamp(d,-2,8)}i+=l}return o},A=mk(),B=mk(),E=mk();return mus.mel[s]=[...A,...B,...A,...E]}
function osc(ty,f,t,d,g,o){ /* o : {cut,q,f2,det,dly,at,out} */
  const a=ac.createOscillator(),v=ac.createGain();a.type=ty;a.frequency.setValueAtTime(f,t);if(o.det)a.detune.value=o.det;if(o.f2)a.frequency.exponentialRampToValueAtTime(o.f2,t+d);v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+(o.at||.006));v.gain.setValueAtTime(g,t+Math.max(o.at||.006,d*.35));v.gain.exponentialRampToValueAtTime(.0001,t+d);let e=a;if(o.cut){const l=ac.createBiquadFilter();l.type='lowpass';l.Q.value=o.q||2;l.frequency.setValueAtTime(o.cut,t);if(o.cut2)l.frequency.exponentialRampToValueAtTime(o.cut2,t+d);a.connect(l);e=l}e.connect(v);v.connect(duck);if(o.dly){const w=ac.createGain();w.gain.value=o.dly;v.connect(w);w.connect(dly)}a.start(t);a.stop(t+d+.03)}
function musTick(){
  if(!ac||ac.state!=='running'||!mus.on||!mix('mus'))return;const S=SONG[mus.sec],lv=mus.lv,bpm=S.b*(lv===2?1.06:1),q=60/bpm/4;if(mus.t<ac.currentTime-.1){mus.t=ac.currentTime+.05}dly.delayTime.value=q*3;
  while(mus.t<ac.currentTime+.22){
    const i=mus.i,t=mus.t,st=i&15,bar=i>>4,cd=S.c[bar%4],ph=bar%16,hat=(k,g,o)=>play(k,g,Object.assign({at:t,out:duck},o||{}));
    /* nappe */
    if(st===0)for(const [n,de] of [[0,-7],[2,6],[4,0]])for(const s of [-1,1])osc('sawtooth',mf(deg(S,cd+n)+12),t,q*16.5,lv?.026:.034,{cut:lv===2?1500:850+300*Math.sin(bar*.8),q:.5,at:q*3,det:de+s*8});
    /* arpège */
    const ap=[0,2,4,7,4,2,7,9][(i+(bar&1)*3)%8];if(lv||st%2===0)osc('square',mf(deg(S,cd+ap)+24),t,q*(lv?1.5:2.6),(lv?.03:.036)*(st%4?.75:1),{cut:lv===2?3800:1500+900*Math.sin(i*.05),q:3,cut2:500,dly:.45});
    if(lv){
      /* rythme et basse : la basse s'efface à chaque grosse caisse */
      const kick=lv===2?st%4===0||st===14:st===0||st===8||st===10&&bar%2;if(kick){hat('kick',.62);duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(.45,t);duck.gain.linearRampToValueAtTime(1,t+q*2.6)}
      if(st===4||st===12)hat(lv===2?'clap':'caisse',.3,{e:.2});if(st%2===0||lv===2)hat('hat',st%4===2?.13:.07);if(st===6&&bar%2||st===14)hat('hato',.09);if(ph%8===7&&st>11)hat('tom',.34,{r:1.5-(st-12)*.16});if(st===0&&ph%8===0)hat('crash',.13);
      const bp=lv===2?[1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,1]:[1,0,0,1,0,0,1,0,0,1,0,0,1,0,1,0];if(bp[st])for(const de of [-6,6])osc('sawtooth',mf(deg(S,cd)-(st%8===6?0:12)),t,q*(lv===2?1.1:1.9),.105,{cut:lv===2?900:520,cut2:110,q:5,det:de});
      if(ph>=(lv===2?0:8)){const m=melody(mus.sec)[i%128];if(m){const f=mf(deg(S,m[0]+(cd>3?cd-7:cd)*0)+24+12*(lv===2?0:0));osc('sawtooth',f,t,q*m[1]*1.05,.04,{cut:3200,cut2:1100,q:1.5,det:-5,dly:.35,at:.012});osc('square',f*1.003,t,q*m[1],.02,{cut:2200,q:1,dly:.2})}}
    }
    mus.t+=q;mus.i++}
}
/* ==================== 9. écrans ==================== */
let root=null,scr=null,hud=null,shown='title',phase='title',W=null,rot=false;
const $=(q,e)=>(e||root).querySelector(q),$$=(q,e)=>[...(e||root).querySelectorAll(q)],alive=()=>CT.view==='game'&&CT.S&&CT.S.g==='aurore',nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f'),pl=(n,w)=>`${nf(n)} ${w}${n>1?'s':''}`;
const sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,I={back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',pause:'<path d="M8 5v14M16 5v14"/>',land:'<rect x="3" y="7" width="18" height="10" rx="2.500"/><path d="M17 12h.01"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',gem:'<path d="M12 2l6 8-6 12L6 10z" fill="#35d6ff" stroke="none"/><path d="M12 2l6 8h-6z" fill="#a8f0ff" stroke="none"/>',star:'<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100 6.400 20.200l1.200-6.300L3 9.600l6.300-.8z" fill="currentColor" stroke="none"/>',
  arme:'<path d="M12 3v11M8 8l4-5 4 5M6 21l6-7 6 7"/>',tir:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',vie:'<path d="M12 21s-8-4-8-11V5l8-3 8 3v5c0 7-8 11-8 11z"/>',aide:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',fusion:'<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>'},ico=k=>sv(I[k]);
const cho={sec:0,ship:pref.ship};
/* progression : étoiles par secteur et difficulté, en bits */
const bits=(s,d)=>((pref.st[s]||[0,0,0])[DK.indexOf(d)]||0),cnt3=b=>(b&1)+(b>>1&1)+(b>>2&1),secDone=s=>DK.some(d=>bits(s,d)&1),openSec=s=>s===0||secDone(s-1),stars=()=>SECT.reduce((a,_,s)=>a+DK.reduce((x,d)=>x+cnt3(bits(s,d)),0),0),done=()=>SECT.filter((_,s)=>secDone(s)).length,openShip=k=>done()>=SHIPS[k].un;
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},daily=()=>{const d=day(),R=rng(d*17+3);R();R();const ship=SK[R()*5|0],sec=R()*6|0,L=MK.filter(k=>!MODS[k].q&&MODS[k].t!=='vie'),a=L[R()*L.length|0];let b=a;while(b===a)b=L[R()*L.length|0];return{d,ship,sec,mods:[a,b],seed:d%99991}};
const st3=b=>`<span class="aur-st" aria-label="${cnt3(b)} étoiles sur 3">${[1,2,4].map(k=>`<i class="${b&k?'on':''}">${ico('star')}</i>`).join('')}</span>`;
const b=(x,t,c,d)=>`<button class="aur-b ${c||''}" data-act="g" data-x="${x}" ${d?'disabled':''}>${t}</button>`,head=(t,x,r)=>`<div class="aur-hd"><button class="aur-i" data-act="g" data-x="${x||'title'}" aria-label="Retour">${ico('back')}</button><h3>${t}</h3>${r||''}</div>`,purse=()=>`<span class="aur-pu">${ico('gem')}${nf(pref.cry)}</span>`,seg=(k,v,L)=>`<div class="aur-seg" role="group">${L.map(([a,n])=>`<button data-act="g" data-x="set-${k}-${a}" aria-pressed="${String(a)===String(v)}">${n}</button>`).join('')}</div>`;
const SCREENS={
  title(){const q=daily(),jb=pref.jour&&pref.jour.d===q.d?pref.jour.s:0;return`<button class="aur-i aur-x" data-act="home" aria-label="Retour aux jeux">${ico('back')}</button><button class="aur-i aur-l" data-act="g" data-x="ls" aria-pressed="${!!pref.ls}" aria-label="Paysage">${ico('land')}</button><div class="aur-home"><h2>Aurore <br>Zéro</h2><div class="aur-gap"></div>
    ${SAVE?b('reprise',`Reprendre l’Odyssée<small>Secteur ${SAVE.w.loop+1} · ${nf(SAVE.w.score)} points</small>`,'pri'):''}${b('camp',`Campagne<small>${done()} secteur${done()>1?'s':''} sur 6 · ${pl(stars(),'étoile')}</small>`,SAVE?'':'pri')}
    <div class="aur-two">${b('mode-odys','Odyssée<small>Une vie, des modules à chaque étape</small>')}${b('mode-titans','Titans<small>Six boss d’affilée</small>')}</div><div class="aur-two">${b('mode-pluie','Pluie d’étoiles<small>Sans arme, tenir</small>')}${b('mode-jour',`Défi du jour<small>${jb?`Record : ${nf(jb)}`:SHIPS[q.ship].n}</small>`)}</div>
    <div class="aur-two">${b('hangar',`Hangar<small>${nf(pref.cry)} ${pref.cry>1?'cristaux':'cristal'}</small>`)}${b('reglages','Réglages<small>Sons, commandes, aide</small>')}</div></div>`},
  camp(){const s=cho.sec,S=SECT[s],ok=openSec(s);return`<div class="aur-page">${head('Campagne','title',`<span class="aur-pu">${ico('star')}${stars()}</span>`)}<div class="aur-gap"></div><div class="aur-card"><div class="aur-nav"><button class="aur-i" data-act="g" data-x="sec-prev" aria-label="Secteur précédent" ${s?'':'disabled'}>${ico('back')}</button><div><small>Secteur ${s+1}</small><b>${S.n}</b></div><button class="aur-i" data-act="g" data-x="sec-next" aria-label="Secteur suivant" ${s<5?'':'disabled'}>${ico('next')}</button></div>
    ${ok?`<p>${S.x}</p><div class="aur-df" role="group" aria-label="Difficulté">${DK.map(d=>`<button data-act="g" data-x="set-diff-${d}" aria-pressed="${pref.diff===d}"><span>${DIFF[d].n}</span>${st3(bits(s,d))}</button>`).join('')}</div><p class="aur-k">Étoiles : finir · détruire 9 ennemis sur 10 · sans être touché</p>${shipLine()}${b('go','Décoller','pri')}`:`<p class="aur-k">${ico('lock')} Libérez d’abord ${SECT[s-1].n}.</p>`}</div></div>`},
  mode(){const m=cho.mode,T={odys:['Odyssée','Secteurs sans fin et de plus en plus durs. Après chaque étape, choisissez un module. Une seule vie.'],titans:['Titans','Trois modules pour commencer, un de plus après chaque victoire. Six boss, sans pause.'],pluie:['Pluie d’étoiles','Vos canons sont muets. Esquivez, frôlez les tirs pour gonfler le score, et tenez.'],jour:['Défi du jour','Le même départ pour tous, jusqu’à minuit.']}[m],q=daily(),jour=m==='jour',r=jour?(pref.jour&&pref.jour.d===q.d?pref.jour.s:0):(pref.best[m+pref.diff]||0);return`<div class="aur-page">${head(T[0])}<div class="aur-gap"></div><div class="aur-card"><p>${T[1]}</p>${jour?`<ul class="aur-li"><li><b>${SHIPS[q.ship].n}</b>${SECT[q.sec].n}</li>${q.mods.map(k=>`<li><b>${MODS[k].n}</b>${MODS[k].x(1)}</li>`).join('')}</ul>`:`${seg('diff',pref.diff,DK.map(d=>[d,DIFF[d].n]))}${shipLine()}`}<p class="aur-k">${r?`Record : ${nf(r)}`:'Pas encore de record'}</p>${b('go',m==='odys'&&SAVE?'Nouvelle Odyssée':'Décoller','pri')}</div></div>`},
  hangar(){const k=cho.ship,S=SHIPS[k],i=SK.indexOf(k),ok=openShip(k);return`<div class="aur-page">${head('Hangar',cho.back||'title',purse())}<div class="aur-gap"></div><div class="aur-card"><div class="aur-nav"><button class="aur-i" data-act="g" data-x="ship-${SK[(i+4)%5]}" aria-label="Vaisseau précédent">${ico('back')}</button><div><small>${ok?pref.ship===k?'Vaisseau actuel':'Disponible':'Verrouillé'}</small><b>${S.n}</b></div><button class="aur-i" data-act="g" data-x="ship-${SK[(i+1)%5]}" aria-label="Vaisseau suivant">${ico('next')}</button></div><p>${S.x}</p><p><b class="aur-hi">${S.s}.</b> ${S.sx}</p><p class="aur-k">Bouclier : ${S.hp}</p>
    ${ok?pref.ship===k?'':b('equip','Choisir ce vaisseau','pri'):`<p class="aur-k">${ico('lock')} Libérez ${pl(S.un,'secteur')} de la campagne.</p>`}${b('atelier','Améliorations')}</div></div>`},
  atelier(){return`<div class="aur-card">${head('Améliorations','hangar',purse())}<div class="aur-shop">${Object.entries(SHOP).map(([k,s])=>{const l=pref.up[k]||0,c=s.c[l];return`<div><div><b>${s.n}</b><span>${s.x}${l?` <em>${s.v(l)}</em>`:''}</span></div><span class="aur-pip">${s.c.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span>${c===undefined?'<span class="aur-max">Max</span>':`<button class="aur-b ${pref.cry>=c?'pri':''}" data-act="g" data-x="buy-${k}" ${pref.cry<c?'disabled':''} aria-label="${s.n}, ${c} cristaux">${ico('gem')}${nf(c)}</button>`}</div>`}).join('')}</div></div>`},
  choix(){const L=cho.L||[],r=cho.route;return`<div class="aur-card aur-ch"><h3>${cho.start?'Module de départ':r?'Secteur libéré':'Choisissez un module'}</h3><div class="aur-mods">${L.map(k=>{const m=MODS[k],l=M(W,k)+1;return`<button class="aur-m t-${m.t}" data-act="g" data-x="mod-${k}">${ico(m.t)}<b>${m.n}</b><span>${m.x(l)}</span><em>${m.t==='fusion'?'Fusion':l>1?`Niveau ${l}`:'Nouveau'}</em></button>`}).join('')}</div>${Object.keys(W.mods).length?`<p class="aur-k">${Object.entries(W.mods).map(([k,l])=>`${MODS[k].n}${l>1?` ${l}`:''}`).join(' · ')}</p>`:''}</div>`},
  route(){return`<div class="aur-card mid"><h3>Quelle route ?</h3><div class="aur-col">${b('route-calme',`Route calme<small>Répare deux points de bouclier</small>`,W.p.hp<W.p.max-1?'pri':'')}${b('route-feu','Route de feu<small>Une Élite à chaque étape : cristaux et puissance</small>',W.p.hp<W.p.max-1?'':'pri')}</div></div>`},
  pause(){return`<div class="aur-card mid"><h3>Pause</h3><p class="aur-k">${W.mode==='pluie'?`Palier ${W.loop+1}`:SECT[W.sec].n} · ${nf(W.score)} points</p><div class="aur-col">${b('resume','Continuer','pri')}${b('reglages','Réglages')}${W.mode==='odys'?'':b('restart','Recommencer')}${b('quit','Quitter','txt')}</div>${W.mode==='odys'?'<p class="aur-k">L’Odyssée reprendra au dernier choix de module.</p>':''}</div>`},
  mort(){const c=200;return`<div class="aur-card mid"><h3>Vaisseau perdu</h3><p>${nf(W.score)} points.</p><div class="aur-col">${b('revive',`Seconde chance<small>${nf(c)} cristaux, une fois par partie</small>`,'pri')}${b('fini','Terminer')}</div><p class="aur-k">Vous avez ${nf(pref.cry)} cristaux</p></div>`},
  over(){const w=W.over>0,c=W.mode==='camp',f=W.fin||{};return`<div class="aur-card mid"><h3 class="${w?'ok':''}">${w?c?'Secteur libéré':'Titans vaincus':c?'Mission perdue':'Fin du voyage'}</h3>${w&&c?`<div class="aur-big">${st3(f.b||0)}</div>`:''}<div class="aur-num">${nf(W.score)}</div>${f.rec?'<p class="aur-hi">Nouveau record</p>':f.old?`<p class="aur-k">Record : ${nf(f.old)}</p>`:''}
    <dl><div><dt>Détruits</dt><dd>${nf(W.kills)}${c&&W.seen?` sur ${W.seen}`:''}</dd></div><div><dt>Frôlements</dt><dd>${nf(W.graze)}</dd></div><div><dt>Multiplicateur</dt><dd>×${String(W.best).replace('.',',')}</dd></div><div><dt>Cristaux</dt><dd>+${nf(f.cry||0)}</dd></div></dl>${f.ship?`<p class="aur-hi">Nouveau vaisseau : ${SHIPS[f.ship].n}</p>`:''}
    <div class="aur-col">${w&&c&&W.o.sec<5?b('suite',`Secteur suivant : ${SECT[W.o.sec+1].n}`,'pri'):''}${b('restart',w?'Rejouer':'Réessayer',w&&c&&W.o.sec<5?'':'pri')}<div class="aur-two">${b('hangar','Hangar')}${b('title','Menu')}</div></div></div>`},
  reglages(){return`<div class="aur-card">${head('Réglages',W&&phase==='play'?'pause':'title')}${b('aide','Comment jouer')}<label class="aur-f">Volume général<output>${Math.round(pref.vol*100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(pref.vol*100)}" data-as="vol"></label>${MIX.map(([k,n])=>{const v=Math.round((pref.mx[k]===undefined?1:pref.mx[k])*100);return`<label class="aur-f">${n}<output>${v?v+' %':'Coupé'}</output><input type="range" min="0" max="200" step="5" value="${v}" data-as="mx-${k}"></label>`}).join('')}
    <label class="aur-f">Sensibilité du doigt<output>${Math.round(pref.sens*100)} %</output><input type="range" min="60" max="220" step="5" value="${Math.round(pref.sens*100)}" data-as="sens"></label><div class="aur-f">Ralenti quand le doigt se lève${seg('lent',pref.lent,[[1,'Oui'],[0,'Non']])}</div><div class="aur-f">Écran${seg('ls',pref.ls,[[0,'Portrait'],[1,'Paysage']])}</div><div class="aur-f">Finesse de l’image${seg('q',pref.q,[['haute','Haute'],['moyenne','Moyenne'],['basse','Économe']])}</div><div class="aur-f">Secousses et flashs${seg('shk',pref.shk,[[1,'Oui'],[0,'Non']])}</div></div>`},
  aide(){return`<div class="aur-card">${head('Comment jouer','reglages')}<ul class="aur-li"><li><b>Piloter.</b>Glissez le doigt n’importe où : le vaisseau suit, et tire tout seul. Levez le doigt : le temps ralentit.</li><li><b>Esquiver.</b>Seul le point lumineux au centre du vaisseau est fragile.</li><li><b>Frôler.</b>Passez tout près des tirs : chaque frôlement recharge votre spécial.</li><li><b>Spécial.</b>Quand l’anneau est plein, touchez le bouton, ou posez un second doigt.</li><li><b>Multiplicateur.</b>Il monte à chaque ennemi détruit et chute si vous êtes touché.</li><li><b>Modules.</b>Deux modules au niveau 2 peuvent donner une fusion, en or.</li><li><b>Alertes.</b>Un trait fin annonce un rayon : sortez de la ligne.</li></ul></div>`},
  no3d:()=>`<button class="aur-i aur-x" data-act="home" aria-label="Retour aux jeux">${ico('back')}</button><div class="aur-card mid"><h3>3D indisponible</h3><p>Ce jeu a besoin de WebGL 2, que ce navigateur ne propose pas ou a coupé.</p></div>`
};
const shipLine=()=>`<button class="aur-sl" data-act="g" data-x="hangar"><small>Vaisseau</small><b>${SHIPS[pref.ship].n}</b>${ico('next')}</button>`;
function show(n){shown=n;scr.innerHTML=n?SCREENS[n]():'';scr.hidden=!n;scr.dataset.n=n;scr.scrollTop=0;hud.hidden=phase!=='play'||['over','mort','no3d'].includes(n);hud.classList.toggle('dim',!!n)}
function banner(a,t,c){const e=$('#aur-ban');e.className='aur-ban '+(c||'');e.innerHTML=`<b>${a}</b>${t?`<span>${t}</span>`:''}`;void e.offsetWidth;e.classList.add('on')}
let hk='';
function hudUp(f){
  if(!W)return;const p=W.p,sc=Math.floor(W.score);const e=$('#aur-s');if(e.textContent!==nf(sc))e.textContent=nf(sc);const k=[p.hp,p.max,W.mul,p.lv].join();if(k!==hk||f){const o=hk.split(',');hk=k;$('#aur-h').innerHTML=Array.from({length:p.max},(_,i)=>`<i class="${i<p.hp?'on':''}"></i>`).join('');$('#aur-h').setAttribute('aria-label',`Bouclier ${p.hp} sur ${p.max}`);$('#aur-m').textContent='×'+String(W.mul).replace('.',',');if(+o[2]<W.mul){const m=$('#aur-m');m.classList.remove('up');void m.offsetWidth;m.classList.add('up')}$('#aur-p').innerHTML=W.noGun?'':Array.from({length:5},(_,i)=>`<i class="${i<p.lv?'on':''}"></i>`).join('')}
  const s=$('#aur-sp'),r=p.nrj/spCost(W);s.style.setProperty('--e',r.toFixed(3));s.classList.toggle('rdy',r>=1);const B=W.boss&&W.boss.hp>0?W.boss:null,bb=$('#aur-bb');bb.hidden=!B;if(B){const t=W.en.filter(q=>q.boss),m=B.max*(B.B.twin?2:1),v=t.reduce((a,q)=>a+Math.max(0,q.hp),0)/m;bb.style.setProperty('--b',v.toFixed(4));const n=B.B.n;if(bb.firstChild.textContent!==n){bb.firstChild.textContent=n;bb.querySelector('em').innerHTML=Array.from({length:B.B.ph.length-1},(_,i)=>`<u style="left:${(i+1)/B.B.ph.length*100}%"></u>`).join('')}}
}

/* ==================== 10. effets, commandes et boucle ==================== */
/* couleurs en lumière étendue : tirs ennemis, puis matières */
const BC=[[1.7,.1,.5],[.16,.62,1.9],[1.8,.72,.06],[.14,1.5,.5],[.8,.2,1.9]],SC={aile:[.3,1.3,2.4],mante:[2.4,.95,.25],narval:[1.3,.5,2.6],meduse:[.3,2.2,1.1],spectre:[2.5,.35,1]},FIRE2=[2.6,1.05,.25],GOLD=[2.2,1.4,.4],WHT=[1.6,1.7,1.9],CYA=[.3,1.5,2.4];
let FX=[],DB=[],SW=[],ZP=[],LT=[],shake=0,flash=0,flC=[1,1,1],ca=0,des=0,scroll=5,sV=5,ts=1,tsHold=0,clock=0,gemN=0,gemT=0,hero={k:'',t:0};
const bcol=c=>c===2&&VIS.sec===4?BC[4]:BC[c];
const rnd=(a,b2)=>a+Math.random()*(b2-a),cnt=n=>Math.max(1,Math.round(n*QUAL[pref.q].pt));
/* particule : place, vitesse, durée, tailles, couleur, forme ; st : étirée dans le sens du mouvement ; dr : freinage */
const fx=(x,y,z,vx,vy,vz,T,s0,s1,c,a,k,add,o)=>{if(FX.length<1300*QUAL[pref.q].pt)FX.push(Object.assign({x,y,z,vx,vy,vz,t:0,T,s0,s1,c,a,k,add,r:0,w:0,p:Math.random(),dr:0},o))};
const sparks=(x,y,n,v,c,o)=>{o=o||{};for(let i=0;i<cnt(n);i++){const a=o.a===undefined?Math.random()*TAU:o.a+(Math.random()-.5)*o.sp,u=rnd(.25,1)*v;fx(x,y,.2,Math.cos(a)*u,Math.sin(a)*u,rnd(-1,2),rnd(.2,.6)*(o.T||1),(o.s||.3)*rnd(.5,1),.02,c,1,6,1,{st:1,dr:2.6})}};
const ring=(x,y,r0,r1,c,T,a,th)=>fx(x,y,.1,0,0,0,T,r0,r1,c,a,8,1,{q:th||.72,eo:1}),glowB=(x,y,s,c,T,a)=>fx(x,y,.3,0,0,0,T,s,s*1.5,c,a||1,0,1),star=(x,y,s,c,T)=>fx(x,y,.4,0,0,0,T,s,s*.2,c,1,11,1,{r:rnd(-.3,.3)});
const smoke=(x,y,n,s,c,T,v)=>{for(let i=0;i<cnt(n);i++){const a=Math.random()*TAU,u=Math.random()*(v||1.2);fx(x+Math.cos(a)*s*.3,y+Math.sin(a)*s*.3,-.3,Math.cos(a)*u,Math.sin(a)*u-1,0,rnd(.5,1)*T,s*.5,s*rnd(1,1.6),c,.75,7,.25,{w:rnd(-1,1),dr:1.5,r:Math.random()*TAU})}};
const wav=(x,y,r,f,T,w)=>{SW.push({x,y,r,f,T,w:w||.9,t:0});if(SW.length>7)SW.shift()},light=(x,y,r,c,k,T)=>{LT.push({x,y,r,c,k,T,t:0});if(LT.length>8)LT.shift()},kick2=v=>{shake=Math.min(1.4,Math.max(shake,v))},flashC=(c,v)=>{if(pref.shk){flC=c;flash=Math.max(flash,v)}};
const debris=(e,n,c)=>{for(let i=0;i<cnt(n);i++){const a=Math.random()*TAU,u=rnd(1.5,6);DB.push({x:e.x,y:e.y,z:0,vx:Math.cos(a)*u,vy:Math.sin(a)*u-1,vz:rnd(-6,4),rx:rnd(-9,9),ry:rnd(-9,9),rz:rnd(-5,5),t:0,T:rnd(.5,1.1),s:rnd(.14,.34)*Math.sqrt(e.r*2),k:c||['f:eclat','f:lame','f:fantome'][Math.random()*3|0]})}if(DB.length>90)DB.splice(0,DB.length-90)};
function boomFX(x,y,r,big,e){
  const s=e&&e.boss?3:big?2:r>.5?1:0,p=x/5;snd('boom'+s,{p});const c=e&&(e.k==='roc'||e.k==='caillou')?[.9,1.5,2.2]:FIRE2;
  glowB(x,y,[1,1.7,3,7][s],[2.8,2.1,1.5],[.14,.2,.3,.7][s]);star(x,y,[.8,1.5,2.8,6][s],[2.6,1.7,.9],[.18,.26,.4,.9][s]);ring(x,y,.1,[.9,1.7,3.1,8][s],c,[.3,.42,.6,1.3][s],.9,[.6,.72,.8,.86][s]);if(s>1)ring(x,y,.1,[0,0,2,5][s],GOLD,[.5,.5,.45,1][s],.7,.55);
  sparks(x,y,[7,14,30,90][s],[7,10,14,22][s],c,{s:[.24,.34,.46,.7][s],T:[1,1.2,1.5,2.4][s]});smoke(x,y,[2,5,11,34][s],[.5,.8,1.3,2.4][s],[1.1,.34,.12],[.7,.9,1.2,2][s],[1,1.6,2.4,5][s]);smoke(x,y,[1,2,5,14][s],[.6,1,1.5,2.6][s],[.12,.1,.14],[1,1.2,1.7,2.6][s],1.4);
  light(x,y,[3,4.5,8,20][s],[1,.55,.25],[2.5,4,7,12][s],[.16,.25,.4,1][s]);if(s)wav(x,y,[0,2.2,4.5,15][s],[0,.012,.026,.06][s],[.3,.4,.6,1.4][s],[.5,.5,.8,1.6][s]);kick2([.06,.16,.42,1.3][s]);if(e)debris(e,[3,6,12,36][s],e.k==='roc'?'f:caillou':0);
}
let fl=[],fi=0;const floatT=(x,y,t,c)=>{if(!fl.length)fl=$$('.aur-fl i');const e=fl[fi=(fi+1)%fl.length],s=toScr(x,y);e.textContent=t;e.className='';e.style.left=s[0]+'px';e.style.top=s[1]+'px';void e.offsetWidth;e.className='on '+(c||'')};
function events(){
  let pop=0,sp=0;for(const e of W.ev){const p=(e.x||0)/5;switch(e.k){
    case'shot':snd(['tir0','tir1','','tir3','tir4'][e.k===undefined?0:e.kk]||TSH[W.p.ship],{p:W.p.x/5});glowB(W.p.x,W.p.y+.55,.42,SC[W.p.ship],.06,.8);break;
    case'spark':if(sp++<8){snd('spark',{p});const c=[SC.aile,SC.mante,CYA,SC.meduse,SC.spectre,SC[W.p.ship]][e.c]||WHT;sparks(e.x,e.y,2,5,c,{s:.2,T:.6});glowB(e.x,e.y,.3,c,.07,.8)}break;
    case'pop':if(pop++<46){fx(e.x,e.y,.2,rnd(-1,1),rnd(-1,1),0,rnd(.2,.4),.24,.5,bcol(e.c)||WHT,.9,8,1,{q:.5});if(pop<5)snd('pop')}break;
    case'boom':boomFX(e.x,e.y,e.r,e.big,e.e);if(e.s>=400)floatT(e.x,e.y,nf(e.s));break;
    case'xp':ring(e.x,e.y,.1,e.r,FIRE2,.3,.8,.5);sparks(e.x,e.y,8,8,FIRE2,{s:.3});snd('boom0',{p});light(e.x,e.y,3,[1,.5,.2],2.5,.2);break;
    case'crit':if(Math.random()<.35)floatT(e.x+rnd(-.4,.4),e.y+.3,Math.round(e.d)+' !','c');break;
    case'graze':snd('graze',{p});fx(e.x,e.y,.3,rnd(-2,2),rnd(-1,2),0,.28,.26,.02,WHT,1,11,1);sparks(e.x,e.y,2,4,SC[W.p.ship],{s:.22});break;
    case'gem':gemN=clock-gemT<.5?gemN+1:0;gemT=clock;snd('gem',{i:Math.min(7,gemN>>1),p});break;
    case'power':snd('power');star(e.x,e.y,1.6,GOLD,.4);ring(e.x,e.y,.2,1.8,GOLD,.5,1,.7);floatT(e.x,e.y+.8,'Puissance '+e.l,'g');break;
    case'heal':snd('heal');ring(W.p.x,W.p.y,.2,1.6,[.3,2.2,1],.6,1,.7);break;
    case'hitp':snd('hit');kick2(.9);flashC([1,.1,.16],.5);ca=.02;des=.7;tsHold=.5;wav(e.x,e.y,5,.045,.7);ring(e.x,e.y,.2,3.4,[2.4,.4,.5],.6,1,.75);sparks(e.x,e.y,26,12,SC[W.p.ship],{s:.4,T:1.4});if(navigator.vibrate)try{navigator.vibrate(60)}catch(_){}break;
    case'dead':snd('dead');boomFX(e.x,e.y,1.2,true,null);boomFX(e.x,e.y,.6,false,null);tsHold=1.4;des=1;kick2(1.3);debris({x:e.x,y:e.y,r:.8},16);flashC([1,1,1],.7);break;
    case'warn':snd('warn',{p});break;case'laser':snd('laser',{p});kick2(.22);break;
    case'zap':snd('zap',{p:W.p.x/5});ZP.push({p:e.pts,t:0,s:Math.random()*99});for(const q of e.pts.slice(1)){sparks(q[0],q[1],3,5,[1.2,1.5,2.8],{s:.22});glowB(q[0],q[1],.6,[.8,1.2,2.8],.12)}break;
    case'pulse':snd('pulse');wav(e.x,e.y,e.r,.016,.5);if(e.all)flashC([.6,.7,1],.16);break;
    case'ready':snd('ready');ring(W.p.x,W.p.y,.3,1.5,SC[W.p.ship],.5,1,.75);break;
    case'special':if(e.s==='trou'){boomFX(e.x,e.y,1,true,null);snd('nova');wav(e.x,e.y,7,.05,.8);break}snd(W.p.ship==='spectre'&&!e.phx?'trou':'nova');tsHold=.3;flashC(SC[W.p.ship].map(v=>v/2.5),.42);ca=.012;kick2(.7);if(e.s==='aile'||e.phx)wav(e.x,e.y,24,.05,1,1.6);else wav(e.x,e.y,6,.04,.7);banner(e.phx?'Dernier souffle':SHIPS[W.p.ship].s,'','sp');star(e.x,e.y,3,SC[W.p.ship],.5);break;
    case'mod':snd('mod');ring(W.p.x,W.p.y,.3,2.4,GOLD,.7,1,.7);break;
    case'go':if(W.mode!=='pluie')banner(SECT[W.sec].n,W.mode==='camp'?'':`Secteur ${W.loop+1}`);else banner('Pluie d’étoiles','Esquivez');break;
    case'secteur':setSec(W.sec);snd('warp');sV=60;if(W.mode!=='titans')banner(SECT[W.sec].n,`Secteur ${W.loop+1}`);break;
    case'palier':banner(`Palier ${e.n+1}`,'');snd('phase');setSec(e.n%6);sV=40;break;
    case'alerte':snd('alerte');banner('Alerte',BOSS[SECT[W.sec].boss].n,'al');mus.lv=2;break;case'boss':break;
    case'phase':snd('phase');boomFX(e.x,e.y,.9,true,null);tsHold=.5;kick2(.8);wav(e.x,e.y,10,.05,.9);flashC([1,.8,.6],.3);break;
    case'bossdead':tsHold=1.5;flashC([1,.95,.85],.85);ca=.03;snd('boom3');mus.lv=0;for(let i=0;i<9;i++)LATE.push([clock+.15+i*.19,()=>boomFX(e.x+rnd(-1.8,1.8),e.y+rnd(-1.4,1.4),.8,i%2===0,null)]);break;
    case'choix':choose(e);break;case'win':LATE.push([clock+.5,finish]);snd('win');break;case'fini':dying();break;
  }}W.ev.length=0;
}
const TSH={aile:'tir0',mante:'tir1',narval:'',meduse:'tir3',spectre:'tir4'};let LATE=[];
const setSec=s=>{VIS.sec=s;mus.sec=s};
/* ---------- ce que l'on voit ---------- */
function face(e,dt,k){ /* orientation vers le déplacement, adoucie */
  const vx=e.x-(e._x===undefined?e.x:e._x),vy=e.y-(e._y===undefined?e.y+.1:e._y);e._x=e.x;e._y=e.y;if(hyp(vx,vy)>.0008&&dt>0){const a=Math.atan2(vy,vx)+PI/2;let d=a-(e._a===undefined?a:e._a);d=((d+PI)%TAU+TAU)%TAU-PI;e._a=(e._a===undefined?a:e._a)+d*Math.min(1,dt*9);e._r=(e._r||0)+(clamp(-vx/dt*.09,-.7,.7)-(e._r||0))*Math.min(1,dt*7)}return k?e._a||0:0}
function scene(dt){
  clearLists();decor();for(const l of LT){l.t+=dt;if(l.t<l.T)plight(l.x,l.y,1,l.r,l.c,l.k*(1-l.t/l.T))}LT=LT.filter(l=>l.t<l.T);
  ambient(dt);if(W&&phase==='play')battle(dt);else heroShip(dt);
  for(const s of SW){s.t+=dt;const u=s.t/s.T;if(u<1)VIS.waves.push({x:s.x,y:s.y,r:s.r*(1-Math.pow(1-u,2.2)),w:s.w*(1+u),f:s.f*(1-u)})}SW=SW.filter(s=>s.t<s.T);
  for(const d of DB){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;const u=d.t/d.T;if(u<1){inst(d.k,d.x,d.y,d.z,d.rz*d.t,d.s*(1-u*u*.7),{rx:d.rx*d.t,ry:d.ry*d.t,em:1-u,t:[1.3,.8,.6]});if(Math.random()<dt*14)fx(d.x,d.y,d.z,0,0,0,.4,.09,.2,FIRE2,.6,7,.7)}}DB=DB.filter(d=>d.t<d.T);
  for(const p of FX){p.t+=dt;const u=p.t/p.T;if(u>=1)continue;const q=1-p.dr*dt;p.vx*=q;p.vy*=q;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;const e=p.eo?1-Math.pow(1-u,2.6):u,s=lerp(p.s0,p.s1,e),a=p.a*(p.amb?Math.sin(u*PI):1-u*u);if(p.st){const v=hyp(p.vx,p.vy);spr(p.x,p.y,p.z,s*(.35+v*.1),s*.13,Math.atan2(p.vy,p.vx),6,0,p.c,a,1)}else spr(p.x,p.y,p.z,s,s,p.r,p.k,p.p,p.c,a,p.add,p.q)}FX=FX.filter(p=>p.t<p.T);
  for(const z of ZP){z.t+=dt;const a=1-z.t/.18;if(a<=0)continue;for(let i=1;i<z.p.length;i++){const A=z.p[i-1],B=z.p[i],n=6,nx=-(B[1]-A[1]),ny=B[0]-A[0],l=hyp(nx,ny)||1;let P=A;for(let k=1;k<=n;k++){const u=k/n,j=k<n?Math.sin((Math.floor(z.t*34)*7.3+k*3.7+i*11+z.s)*12.9)*.24:0,Q=[lerp(A[0],B[0],u)+nx/l*j,lerp(A[1],B[1],u)+ny/l*j];beamS(P[0],P[1],Q[0],Q[1],.13,[.7,1.1,2.8],a,1,.02);P=Q}}}ZP=ZP.filter(z=>z.t<.18);
}
/* poussières d'ambiance et traits de vitesse */
function ambient(dt){
  const s=VIS.sec,n=(sV>20?90:9)*QUAL[pref.q].pt*(RM?.3:1);let k=dt*n;while(k>0){if(Math.random()<k){const x=rnd(-6.5,6.5),z=rnd(-6,2),y=FHH+1.5,v=-(sV*(1.25+z*.03)+rnd(0,3));if(sV>20)fx(x,y,z,0,v,0,1.2,rnd(.5,1.3),rnd(.5,1.3),[[1.1,.8,.7],[1.2,.5,1.4],[.6,.9,1.5],[.4,1.4,1.1],[1.8,.9,.3],[1,.6,1.9]][s],.5,6,1,{st:1});else{const c=[[1,.85,.75],[1.2,.3,1],[.7,.9,1.3],[.3,1.5,1],[2.2,.8,.2],[1,.6,1.8]][s];fx(x,rnd(0,FHH),z,rnd(-.3,.3),s===4?rnd(.5,1.6):v*.45,0,rnd(1.4,2.8),rnd(.03,.075),.02,c,s===0?.45:.9,0,1,{amb:1})}}k--}
}
function heroShip(dt){
  const k=shown==='hangar'||shown==='atelier'?cho.ship:pref.ship;if(hero.k!==k){hero.k=k;hero.t=0}hero.t+=dt;const t=hero.t,u=1-Math.pow(1-Math.min(1,t/.9),3),H=shown==='hangar'?.68:shown==='title'||shown==='mode'||shown==='camp'?.6:.62,ok=openShip(k),x=(1-u)*-7*(land?0:1),y=FHH*(land?.72:H)-(1-u)*3+Math.sin(clock*.9)*.14,s=(land?2.9:3.3)*(.96+.04*u),ry=Math.sin(clock*.6)*.62+(1-u)*2.4,rx=-.28+Math.sin(clock*.47)*.16;
  if(['reglages','aide','atelier'].includes(shown))return;inst('s:'+k,x,y,1.5,(land?0:.06)*Math.sin(clock*.5),s,{ry,rx,em:1.1,t:ok?undefined:[.07,.08,.12]});if(ok){const c=SC[k],c2=Math.cos(ry);for(const q of k==='narval'||k==='aile'?[-.3,.3]:k==='mante'?[-.42,0,.42]:[-.18,.18])spr(x+q*s*c2,y-.78*s,1.2,.95*(.9+.2*Math.random()),.24,PI/2,14,Math.random(),c,1,1);plight(x+2.5,y+1,4,6,c,1.2)}
}
const wing=[];
function battle(dt){
  const p=W.p,H=W.H,c=SC[p.ship];
  /* ennemis */
  for(const e of W.en){
    if(e.hp<=0)continue;const fl2=clamp(e.hit,0,1)*.42,fz=e.fz>0?.6:0;if(e.boss){const bk=e.bk,sh=e.brk>0?Math.sin(clock*50)*.05:0,fade=Math.min(1,e.t/1.6),t=e.rage?[1.5,.8,.7]:undefined;inst('b:'+bk,e.x+sh,e.y,0,bk==='jumeaux'||bk==='citadelle'?e.t*.25:Math.sin(e.t*.7)*.05,1,{ry:clamp(-(e.x-(e._x||e.x))/Math.max(dt,.004)*.05,-.4,.4),fl:fl2*.16,t,em:1+.3*Math.sin(clock*5)+(e.brk>0?1.5:0)});e._x=e.x;if(bk==='choeur')inst('b:couronne',e.x+sh,e.y,-.1,e.ang,1,{em:1+.3*Math.sin(clock*3)});if(bk==='jumeaux'){spr(e.x,e.y,-.5,2.4+.1*Math.sin(clock*7),2.4,clock,0,0,[1.4,.5,.1],.5,1);plight(e.x,e.y-2,1.5,6,[1,.6,.2],.7);const o=W.en.find(q=>q.id===e.tw);if(o&&e.sd<0)beamS(e.x,e.y,o.x,o.y,.16,[1.8,.8,.2],.55,3,.02)}if(e.inv&&e.brk>0)spr(e.x,e.y,.8,e.r*1.9,e.r*1.9,clock*.4,13,1,[.8,.7,2],.8,1);if(bk!=='jumeaux')spr(e.x,e.y,-.4,e.r*2.6,e.r*2.6,0,0,0,AMB[VIS.sec].sky.map(v=>v*.6),.45,1);continue}
    if(e.k==='part'){const a=e.seg?(e.a||0)-PI/2:e.pk==='tour'?Math.atan2(p.y-e.y,p.x-e.x)+PI/2:e.pk==='voix'?clock:0;inst('b:'+e.pk,e.x,e.y,e.seg?-.15-e.seg*.02:.08,a,e.seg?e.r*1.6:1,{fl:fl2*.4,em:1+.3*Math.sin(clock*4+e.id)});if(!e.seg&&e.hp<e.max)spr(e.x,e.y+e.r+.2,.5,.42,.05,land?PI/2:0,15,e.hp/e.max,[1.4,.5,.3],1,0);if(!e.seg&&e.pk!=='tour')beamS(e.x,e.y,e.own.x,e.own.y,.05,[.5,.3,.9],.3,2,.02);continue}
    const turnK=e.mv==='loop'||e.mv==='sweep'||e.mv==='chase'||e.mv==='ram',a=face(e,dt,turnK),spin=e.k==='mine'||e.k==='tisseur'||e.k==='bastion'?clock*(e.k==='tisseur'?2.2:.7)+e.id:e.mv==='ram'&&e.t<.9?e.ca+PI/2:a,roc=e.k==='roc'||e.k==='caillou';
    inst('f:'+e.k,e.x,e.y,0,roc?e.id:spin,roc?1:1.12,{rx:roc?clock*.5+e.id:0,ry:roc?clock*.4:e._r||0,fl:fl2,fz,vis:e.al<1?e.al:Math.min(1,.2+e.t*3),em:1+.25*Math.sin(clock*6+e.id)});
    if(e.F.T&&e.ft<.45&&e.ft>0&&e.k!=='tisseur'&&e.y<H)spr(e.x,e.y-(e.k==='sniper'?.5:.15),.5,.5*(1-e.ft/.45)+.1,.5*(1-e.ft/.45)+.1,clock*4,11,0,[2,1,.8],.8,1);
    if(e.warn)beamS(e.x,e.y,e.x+Math.cos(e.ca)*26,e.y+Math.sin(e.ca)*26,.1,[2,.2,.2],.5+.3*Math.sin(clock*40),16,.01,0,17);
    if((e.mv==='loop'||e.mv==='dive'||e.mv==='sweep'||e.mv==='ram')&&Math.random()<dt*26)fx(e.x-Math.cos(spin-PI/2)*e.r*.8,e.y-Math.sin(spin-PI/2)*e.r*.8,-.1,0,0,0,.3,.13,.02,[1.6,.4,.7],.7,0,1);
    if(e.hp<e.max*.999&&e.max>60&&!roc)spr(e.x,e.y+e.r+.28,.5,.3+e.r*.35,.045,land?PI/2:0,15,e.hp/e.max,[1.4,.45,.35],1,0);if(e.k==='elite')plight(e.x,e.y,1.5,4,[1,.3,.6],1.6);
  }
  /* rayons ennemis */
  for(const l of W.lz){const x=l.x+Math.cos(l.a)*l.L,y=l.y+Math.sin(l.a)*l.L,C2=bcol(l.c);if(l.t<l.wn){const u=l.t/l.wn;beamS(l.x,l.y,x,y,.05+.03*u,C2,.35+.6*u,26,.01,1,17);spr(l.x,l.y,.5,.7*u+.15,.7*u+.15,clock*5,11,0,C2.map(v=>v*1.4),u,1)}else{const u=(l.t-l.wn)/l.T,k=Math.min(1,u*14)*Math.min(1,(1-u)*6);beamS(l.x,l.y,x,y,l.w*2.6*k*(1+.08*Math.sin(clock*70)),C2.map(v=>v*1.5),1,l.L,.01,1);spr(l.x,l.y,.5,l.w*5*k,l.w*5*k,clock*6,11,0,C2.map(v=>v*1.6),1,1,0,1);plight(l.x+Math.cos(l.a)*6,l.y+Math.sin(l.a)*6,1,6,C2,1.6*k)}}
  if(W.colw)beamS(W.colw.x,H,W.colw.x,0,1.1,[1.6,.2,.2],.22+.14*Math.sin(clock*36),10,.01,0,17);
  /* tirs du joueur */
  for(const b2 of W.pb){const a=Math.atan2(b2.vy,b2.vx),k=b2.k;if(k===1){const f=Math.max(0,1-b2.t/1);spr(b2.x,b2.y,.1,.24+b2.t*.2,.34+b2.t*.35,a,10,0,c,.35+.65*f,1)}else if(k===3){spr(b2.x,b2.y,.1,b2.big?.34:.26,b2.big?.13:.1,a,9,0,SC.meduse,1,1);if(Math.random()<dt*70)fx(b2.x-Math.cos(a)*.2,b2.y-Math.sin(a)*.2,0,rnd(-.3,.3),rnd(-.3,.3),0,.34,.13,.03,b2.gr?FIRE2:SC.meduse,.75,0,1)}else if(k===4){spr(b2.x,b2.y,.1,.85,.17,a,9,0,SC.spectre,1,1);spr(b2.x-Math.cos(a)*.7,b2.y-Math.sin(a)*.7,.05,1.1,.12,a,6,0,SC.spectre,.7,1)}else spr(b2.x,b2.y,.1,k===5?.2:.34,k===5?.06:.085,a,9,0,k===5?[1.3,1.5,2]:SC.aile,1,.85)}
  /* cristaux et bonus */
  for(const g of W.dr){const o=g.t>8&&Math.sin(g.t*20)>0?.3:1;if(g.k==='c'){spr(g.x,g.y,.1,.13,.2,Math.sin(g.t*3+g.x)*.5,3,0,[.15,1.1,1.5],o,.3);spr(g.x,g.y,.05,.3,.3,0,0,0,[.1,.5,.8],.5*o,1)}else{const C2=g.k==='p'?GOLD:[.3,2.2,1];spr(g.x,g.y,.1,.42+.05*Math.sin(clock*6),.42,clock,4,0,C2,o,.2);spr(g.x,g.y,.15,.26,.26,-clock*2,11,0,C2,1,1);spr(g.x,g.y,.05,.9,.9,0,0,0,C2,.5,1)}}
  player(dt,c);
  for(const z of W.zo){if(z.k==='trou'){const k=Math.min(1,z.t*3)*Math.min(1,(z.T-z.t)*4);spr(z.x,z.y,.6,2*k,2*k,0,16,0,[1.1,.25,1.9],1,0,0,1);spr(z.x,z.y,.3,4.4*k,4.4*k,0,0,0,[.7,.2,1.6],.55,1);spr(z.x,z.y,.3,3.9*k,3.9*k,clock*2,8,.3,[.9,.35,1.9],.5,1,.93);VIS.waves.push({x:z.x,y:z.y,r:.34*k,hole:1,f:1.1*k});for(let i=0;i<cnt(2);i++){const a=Math.random()*TAU,r=rnd(2,4);fx(z.x+Math.cos(a)*r,z.y+Math.sin(a)*r,.2,-Math.cos(a+.7)*r*2.4,-Math.sin(a+.7)*r*2.4,0,.42,.3,.05,[1.4,.5,2.2],.9,6,1,{st:1})}}else{const u=z.t/z.T,a=1-u*u;spr(z.x,z.y,.3,z.r,z.r,clock,8,z.t*.2,z.k==='nova'?c:[.7,1,2.4],a,1,z.k==='nova'?.86:.72);if(z.k==='nova')spr(z.x,z.y,.2,z.r*.97,z.r*.97,0,8,.3,[1.6,1.6,1.9],a*.35,1,.5)}}
  /* tirs ennemis, au-dessus de tout */
  for(const b2 of W.eb){const C2=bcol(b2.c),a=b2.k===1?Math.atan2(b2.vy,b2.vx):b2.k===2?b2.t*3:0,s=b2.k===4?b2.r*1.45:b2.r*1.75,i=Math.min(1,b2.t*7);spr(b2.x,b2.y,.4,s*2.1,s*2.1,0,0,0,C2,.34*i,1,0,1);spr(b2.x,b2.y,.4,b2.k===1?s*1.5:s,b2.k===1?s*.62:s,a,[1,2,3,4,5][b2.k],b2.x%1,C2,i,0,0,1)}
  if(W.src&&W.phase==='pluie'){const s=W.src;inst('b:choeur',s.x,s.y,-.5,clock*.5,.55,{em:1.2});plight(s.x,s.y,1,5,[.8,.5,1],2)}
}
function player(dt,c){
  const p=W.p;if(p.dead)return;const bl=p.inv>0&&p.inv<50&&p.sp<=0&&Math.sin(clock*30)>.2,ry=clamp(p.vx*.075,-.85,.85),jet=.8+.25*Math.random()+clamp((p.ty-p.y)*.25,-.3,.6),s=.95;
  inst('s:'+p.ship,p.x,p.y,0,clamp(-p.vx*.012,-.16,.16),s,{ry,fl:bl?.4:0,em:1.1+(p.sp>0?1:0)});plight(p.x,p.y-1.5,.6,3.4,c,.45);
  const cy=Math.cos(ry);for(const q of p.ship==='mante'?[-.42,0,.42]:p.ship==='meduse'||p.ship==='spectre'?[-.18,.18]:[-.28,.28])spr(p.x+q*s*cy,p.y-.74*s-jet*.16,-.05,.34*jet,.085,PI/2,14,Math.random(),c,1,1);
  if(Math.random()<dt*40)fx(p.x+rnd(-.25,.25),p.y-.8,-.2,rnd(-.3,.3),-5,0,.3,.1,.02,c,.6,0,1);
  /* point sensible */
  spr(p.x,p.y,.6,.17,.17,0,4,0,c,.95,.2,0,1);spr(p.x,p.y,.6,.06,.06,0,0,0,[3,3,3],1,1,0,1);
  if(p.beam&&!W.noGun&&!(W.phase==='in'||W.phase==='fall'||W.phase==='choix')){const w=p.beam*3*(1+.1*Math.sin(clock*60));beamS(p.x,p.y+.6,p.x,W.H+1,w,SC.narval,1,W.H,.03);spr(p.x,p.y+.65,.3,.5,.5,clock*9,11,0,SC.narval,1,1);for(let i=1;i<=M(W,'multi');i++)for(const q of [-1,1]){const a=PI/2-q*i*.13;beamS(p.x,p.y+.5,p.x+Math.cos(a)*W.H,p.y+Math.sin(a)*W.H,.16,SC.narval,.7,W.H,.03)}}
  if(p.sp>0){if(p.ship==='narval'){const k=Math.min(1,p.sp*4)*Math.min(1,(3-p.sp)*6);beamS(p.x,p.y+.5,p.x,W.H+2,2.7*k*(1+.05*Math.sin(clock*50)),[1.3,.35,2.3],.9,W.H*.6,.04);spr(p.x,p.y+.8,.4,2.4*k,2.4*k,clock*7,11,0,[2,1,3],1,1);kick2(.3);VIS.waves.push({x:p.x,y:p.y+1,r:1.5,w:1,f:.008});plight(p.x,p.y+4,2,12,[.7,.4,1],5)}
    else if(p.ship==='mante'){for(let i=0;i<4;i++)spr(p.x,p.y,.4,1.6,1.6,clock*16+i*PI/2,10,0,SC.mante,.9,1);spr(p.x,p.y,.3,1.7,1.7,0,13,.5,SC.mante,.9,1);if(Math.random()<dt*60)sparks(p.x,p.y,1,9,SC.mante,{s:.4})}}
  if(p.inv>0&&p.sp<=0)spr(p.x,p.y,.5,.95,.95,clock,13,.6,c,Math.min(1,p.inv)*.7,1);
  if(W.orb)for(const o of W.orb){const C2=M(W,'f3')?[.6,1.6,2.6]:GOLD;spr(o[0],o[1],.3,.24,.24,clock*5,1,0,C2,1,.2);spr(o[0],o[1],.2,.6,.6,0,0,0,C2,.7,1);if(Math.random()<dt*30)fx(o[0],o[1],.1,0,0,0,.3,.16,.02,C2,.6,0,1)}
  for(let i=0;i<(p.wing||0);i++){const w=wingAt(W,i);inst('s:'+p.ship,w[0],w[1],0,0,.42,{ry,em:1.2});spr(w[0],w[1]-.38,0,.18,.05,PI/2,14,Math.random(),c,1,1)}
  if(M(W,'lames'))for(const q of [-1,1]){beamS(p.x+q*.35,p.y,p.x+q*2.1,p.y+.12,.2,GOLD,.85,2,.1);}
  if(p.nrj>=spCost(W))spr(p.x,p.y,.2,.8+.05*Math.sin(clock*6),.8,clock,8,.2,c,.45,1,.9);
}
/* ---------- déroulement ---------- */
function start(o){W=newWorld(Object.assign({H:clamp(10*(land?VW/VH:VH/VW),14,23),up:Object.assign({},pref.up)},o));for(const k of o.mods||[])W.mods[k]=1;if(o.mode!=='camp'&&o.mode!=='odys'){}enter();snd('warp');sV=60;ca=.02}
function enter(){FX=[];DB=[];SW=[];ZP=[];LT=[];LATE=[];acc=0;ts=1;tsHold=0;des=0;flash=0;hk='';setSec(W.sec);setPhase('play');show('');size();mus.lv=1;mus.on=true;hudUp(true);T2.clear();touch=null;if(pref.ls)fsEnter()}
function setPhase(p){phase=p;root.dataset.p=p}
function choose(e){if(W.mode==='odys'&&!e.start)keep();cho.start=!!e.start;cho.route=!!e.boss;cho.L=offer(W,3+(W.up.choix||0));mus.lv=0;if(!cho.L.length){resume();return}LATE.push([clock+(e.boss?.5:.15),()=>{if(W&&W.phase==='choix')show('choix')}])}
function resume(r){goOn(W,r);if(W.phase!=='choix'){show('');mus.lv=W.phase==='boss0'?2:1}}
/* sauvegarde de l'Odyssée, à chaque choix de module */
const keep=()=>{const p=W.p;SAVE={o:W.o,w:{sec:W.sec,loop:W.loop,sub:W.sub,score:W.score,chain:W.chain,mods:Object.assign({},W.mods),kills:W.kills,graze:W.graze,cry:W.cry,best:W.best,secs:W.secs,elite:W.elite,rev:W.rev,next:W.next,t:W.t},p:{hp:p.hp,max:p.max,lv:p.lv,nrj:p.nrj,ph:p.ph}};savePref()};
function restore(){W=newWorld(Object.assign({},SAVE.o,{H:clamp(10*(land?VW/VH:VH/VW),14,23)}));Object.assign(W,SAVE.w);Object.assign(W.p,SAVE.p);W.mods=Object.assign({},SAVE.w.mods);W.free=0;W.R=rng((SAVE.o.seed||1)+W.kills*31+W.loop*977);scale(W);W.phase='choix';W.p.x=0;W.p.y=W.p.ty=3;enter();choose({boss:W.next==='secteur'})}
function dying(){if(W.mode!=='pluie'&&!W.rev&&pref.cry>=200)show('mort');else{W.over=-1;finish()}}
function finish(){
  if(!W||W.fin)return;const o=W.o,f=W.fin={cry:Math.round(W.cry),b:0};W.score=Math.round(W.score);if(W.over===0)W.over=-1;const d0=done();pref.cry+=f.cry;
  if(W.mode==='camp'){if(W.over>0){const m=medals(W);f.b=m[0]|m[1]<<1|m[2]<<2;const s=pref.st[o.sec]||(pref.st[o.sec]=[0,0,0]);s[DK.indexOf(W.diff)]|=f.b;const k=SK.find(k=>SHIPS[k].un>d0&&SHIPS[k].un<=done());if(k)f.ship=k}const k='c'+o.sec+W.diff;f.old=pref.best[k]||0;if(W.score>f.old){f.rec=W.over>0;pref.best[k]=W.score}}
  else if(W.mode==='jour'){f.old=pref.jour&&pref.jour.d===o.d?pref.jour.s:0;if(W.score>f.old){f.rec=1;pref.jour={d:o.d,s:W.score}}}else{const k=W.mode+W.diff;f.old=pref.best[k]||0;if(W.score>f.old){f.rec=1;pref.best[k]=W.score}if(W.mode==='odys')SAVE=null}
  savePref();if(CT.mark)CT.mark(stars());mus.lv=0;show('over');$$('.aur-big i.on').forEach((e,i)=>setTimeout(()=>{if(alive())snd('ready')},250+i*330));
}
function title(){W=null;setPhase('title');mus.lv=0;mus.on=true;sV=5;setSec(pref.last||0);show('title')}
function press(x,el){
  audio();let m;if(!/^(mod-|go$)/.test(x))snd('click');
  if(x==='title'){if(W&&phase==='play'&&!W.fin){show('pause');return}title()}
  else if(x==='camp'){cho.mode='camp';const k=SECT.findIndex((_,s)=>openSec(s)&&!secDone(s));cho.sec=k<0?pref.last||0:k;setSec(cho.sec);show('camp')}
  else if(x==='sec-prev'||x==='sec-next'){cho.sec=clamp(cho.sec+(x==='sec-prev'?-1:1),0,5);setSec(cho.sec);sV=45;show('camp')}
  else if((m=/^mode-(\w+)$/.exec(x))){cho.mode=m[1];if(m[1]==='jour')setSec(daily().sec);show('mode')}
  else if(x==='go'){const q=daily(),c=cho.mode;if(c==='odys')SAVE=null;if(c==='camp'){pref.last=cho.sec;savePref()}start(c==='camp'?{mode:'camp',sec:cho.sec,diff:pref.diff,ship:pref.ship,seed:Math.random()*1e6|0}:c==='jour'?{mode:'jour',sec:q.sec,diff:'pilote',ship:q.ship,seed:q.seed,d:q.d,mods:q.mods,up:{}}:{mode:c,sec:c==='titans'?0:Math.random()*6|0,diff:pref.diff,ship:pref.ship,seed:Math.random()*1e6|0})}
  else if(x==='reprise'){if(SAVE)restore()}
  else if(x==='hangar'){if(W){W=null;setPhase('title')}cho.ship=pref.ship;cho.back=['camp','mode'].includes(shown)?shown:shown==='atelier'?cho.back:'title';show('hangar')}
  else if(x==='mode'){show('mode')}
  else if((m=/^ship-(\w+)$/.exec(x))){cho.ship=m[1];show('hangar')}
  else if(x==='equip'){pref.ship=cho.ship;savePref();snd('power');show('hangar')}
  else if(x==='atelier')show('atelier');
  else if((m=/^buy-(\w+)$/.exec(x))){const l=pref.up[m[1]]||0,c=SHOP[m[1]].c[l];if(c!==undefined&&pref.cry>=c){pref.cry-=c;pref.up[m[1]]=l+1;savePref();snd('mod');show('atelier')}}
  else if((m=/^mod-(\w+)$/.exec(x))){if(shown!=='choix'||!cho.L.includes(m[1]))return;take(W,m[1]);if(cho.route&&W.mode!=='titans'){show('route');return}resume()}
  else if((m=/^route-(\w+)$/.exec(x))){resume(m[1])}
  else if(x==='pause'){if(!W)return;show('pause')}else if(x==='resume'){show('');touch=null}
  else if(x==='restart'){const o=Object.assign({},W.o);if(o.mode!=='jour'){o.seed=Math.random()*1e6|0;o.up=Object.assign({},pref.up);o.ship=pref.ship}start(o)}
  else if(x==='suite'){cho.sec=W.o.sec+1;cho.mode='camp';pref.last=cho.sec;W=null;setPhase('title');setSec(cho.sec);show('camp')}
  else if(x==='quit'){if(W&&W.mode!=='odys'&&W.cry){pref.cry+=Math.round(W.cry);savePref()}title()}
  else if(x==='revive'){if(pref.cry>=200){pref.cry-=200;savePref();revive(W);W.ask=0;show('');mus.lv=W.boss?2:1}}else if(x==='fini'){W.over=-1;finish()}
  else if(x==='reglages'||x==='aide')show(x);
  else if((m=/^set-(\w+)-(.+)$/.exec(x))){const k=m[1];pref[k]=['ls','lent','shk'].includes(k)?+m[2]:m[2];savePref();if(k==='ls'){if(pref.ls)fsEnter();else fsLeave();size()}if(k==='q'){cap=1;seen=0;slowF=0;size()}const y=scr.scrollTop;show(shown);scr.scrollTop=y}
  else if(x==='ls'){pref.ls=+!pref.ls;savePref();if(pref.ls)fsEnter();else fsLeave();size();if(shown)show(shown)}
  else if(x==='spec'){if(W&&!shown&&!special(W)&&W.p.nrj<spCost(W))banner('Frôlez les tirs pour recharger','','no')}
}
/* ---------- plein écran, taille ---------- */
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsEnter(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||fsEl()||innerWidth>innerHeight)return;try{Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function fsLeave(){if(fsEl())try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function size(){
  const w=Math.max(1,CT.stage.clientWidth),h=Math.max(1,CT.stage.clientHeight);rot=!!(pref.ls&&h>w);VW=rot?h:w;VH=rot?w:h;land=VW>VH?1:0;root.classList.toggle('aur-rot',rot);root.classList.toggle('aur-ls',!!land);root.style.width=rot?VW+'px':'';root.style.height=rot?VH+'px':'';root.style.setProperty('--ch',VH+'px');
  /* le terrain garde ses proportions ; s'il est plus étroit que l'écran (tablette), il reste centré */
  const rr=land?VW/VH:VH/VW;FHH=clamp(10*rr,14,23);FWW=FHH/rr;if(W&&phase==='play'&&Math.abs(W.H-FHH)>.05)W.H=FHH;
  DPR=Math.min(QUAL[pref.q].px,window.devicePixelRatio||1)*cap;const a=Math.max(1,Math.round(VW*DPR)),c=Math.max(1,Math.round(VH*DPR));if(cv.width!==a||cv.height!==c){cv.width=a;cv.height=c}
}
/* ---------- gestes : le vaisseau suit le mouvement du doigt ; un second doigt lance le spécial ---------- */
const loc=e=>{const r=cv.getBoundingClientRect();return rot?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]},T2=new Map();let touch=null,mouse=false,lastPtr='touch';
function bindTouch(){
  const play=()=>W&&phase==='play'&&!shown&&!W.over;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(!play())return;lastPtr=e.pointerType;try{cv.setPointerCapture(e.pointerId)}catch(_){}T2.set(e.pointerId,loc(e));if(!touch){touch={id:e.pointerId,p:loc(e)};if(e.pointerType==='mouse')mouse=true}else press('spec')});
  cv.addEventListener('pointermove',e=>{const q=loc(e);if(e.pointerType==='mouse'){lastPtr='mouse';if(play()){const w=toWorld(q[0],q[1]);W.p.tx=clamp(w[0],-4.75,4.75);W.p.ty=clamp(w[1],.7,W.H-1.2)}return}if(!touch||touch.id!==e.pointerId||!play())return;const a=toWorld(touch.p[0],touch.p[1]),b2=toWorld(q[0],q[1]),k=pref.sens,p=W.p;touch.p=q;if(W.phase==='in'&&W.pt<1.1)return;p.tx=clamp(p.tx+(b2[0]-a[0])*k,-4.75,4.75);p.ty=clamp(p.ty+(b2[1]-a[1])*k,.7,W.H-1.2)});
  const up=e=>{T2.delete(e.pointerId);if(touch&&touch.id===e.pointerId){const n=[...T2.keys()][0];touch=n===undefined?null:{id:n,p:T2.get(n)}}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  let sx=null;scr.addEventListener('pointerdown',e=>{sx=(shown==='camp'||shown==='hangar')&&!e.target.closest('button')?loc(e):null});scr.addEventListener('pointerup',e=>{if(!sx)return;const d=loc(e)[0]-sx[0];sx=null;if(Math.abs(d)>50){if(shown==='camp')press(d>0?'sec-prev':'sec-next');else press('ship-'+SK[(SK.indexOf(cho.ship)+(d>0?4:1))%5])}});
}
const KEYS=new Set();
function keys(dt){if(!KEYS.size||!W)return;const p=W.p,v=(KEYS.has('shift')?4.5:10)*dt;let x=0,y=0;const L=KEYS.has('arrowleft')||KEYS.has('q')||KEYS.has('a'),R2=KEYS.has('arrowright')||KEYS.has('d'),U=KEYS.has('arrowup')||KEYS.has('z')||KEYS.has('w'),D=KEYS.has('arrowdown')||KEYS.has('s');const sx=(R2?1:0)-(L?1:0),sy=(U?1:0)-(D?1:0);if(land){x=-sy;y=sx}else{x=sx;y=sy}if(x||y)lastPtr='key';p.tx=clamp(p.tx+x*v,-4.75,4.75);p.ty=clamp(p.ty+y*v,.7,W.H-1.2)}
/* ---------- boucle ---------- */
let wl=null,raf=0,lastT=0,acc=0,seen=0,slowF=0,hudT=0;async function wake(on){try{if(on){if(!wl&&navigator.wakeLock){wl='…';wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}else if(wl&&wl.release){await wl.release();wl=null}}catch(e){wl=null}}
function kick(){if(!raf){lastT=performance.now();raf=requestAnimationFrame(frame)}}
function frame(now){
  raf=0;if(!alive()){wake(false);mus.on=false;humSet(0);fsLeave();T2.clear();KEYS.clear();touch=null;return}raf=requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;if(document.hidden||!gl||lost)return;clock+=dt;mus.on=true;musTick();
  if(++seen>50){slowF=slowF?slowF*.98+dt*.02:dt;if(seen>170&&slowF>.0225&&cap>.5){cap*=.84;seen=0;slowF=0;size()}}
  for(const l of LATE)if(clock>=l[0]&&!l.f){l.f=1;l[1]()}LATE=LATE.filter(l=>!l.f);
  const run=W&&phase==='play'&&!shown&&!W.fin;let g=dt;
  if(W&&phase==='play'){
    /* le temps : ralenti quand le doigt se lève, à chaque grand moment, arrêté dans les menus */
    if(tsHold>0)tsHold-=dt;const free2=pref.lent&&!touch&&lastPtr==='touch'&&['vagues','boss','pluie'].includes(W.phase)&&!W.p.dead,want=!run?0:tsHold>0?.22:free2?.13:1;ts+=(want-ts)*Math.min(1,dt*(want<ts?18:9));if(!run)ts=0;root.classList.toggle('lent',!!(run&&free2&&ts<.4));
    keys(dt);if(run){acc=Math.min(acc+dt*ts,.1);let n=0;while(acc>=DT&&n++<14&&!W.over){step(W,DT);acc-=DT}}events();g=run?dt*Math.max(ts,.12):dt*.25;if(W&&(hudT-=dt)<0){hudT=.066;hudUp()}
    const p=W&&W.p;if(p)humSet(run&&!p.dead&&p.ship==='narval'?(p.sp>0?.2:p.beam&&W.phase!=='in'&&W.phase!=='fall'?.035:0):0,p.sp>0?2600:900);
  }else humSet(0);
  if(!W||phase!=='play')g=dt;const tv=W&&phase==='play'?W.phase==='boss'||W.phase==='boss0'?3.4:5.4:4;sV+=(tv-sV)*Math.min(1,dt*1.1);VIS.S+=sV*g;VIS.T=clock;
  const px=W&&phase==='play'?W.p.x:Math.sin(clock*.2)*2,py=W&&phase==='play'?W.p.y:FHH/2;eye.x+=(px*.42-eye.x)*Math.min(1,dt*3);eye.y+=(FHH/2+(py-FHH*.3)*.16-eye.y)*Math.min(1,dt*3);
  shake=Math.max(0,shake-dt*1.9);const q=pref.shk&&!RM?shake*shake*.022:0;VIS.sx=Math.sin(clock*73)*q*(land?VH/VW:1);VIS.sy=Math.cos(clock*61)*q*(land?1:VW/VH);ca*=Math.exp(-dt*3.6);des*=Math.exp(-dt*1.5);flash*=Math.exp(-dt*7);VIS.ca=ca<.0006?0:ca;VIS.des=W&&W.phase==='mort'?.85:des<.01?0:des*.8+(ts<.3&&run?.12:0);VIS.fl=[flC[0],flC[1],flC[2],flash<.01?0:flash*.75];VIS.g=shown&&shown!=='title'&&phase==='play'?.5:1;
  scene(g);draw(pref.q);
}
function buildDom(){
  root=document.createElement('div');root.className='aur';
  root.innerHTML=`<canvas class="aur-cv" role="img" aria-label="Le combat, en 3D"></canvas><div class="aur-fl" aria-hidden="true">${'<i></i>'.repeat(14)}</div>
<div class="aur-hud" hidden><div class="aur-top"><div><div class="aur-sc" id="aur-s">0</div><div class="aur-mu" id="aur-m">×1</div></div><button class="aur-i" data-act="g" data-x="pause" aria-label="Pause">${ico('pause')}</button></div><div class="aur-bb" id="aur-bb" hidden><span></span><div><i></i><em></em></div></div>
<div class="aur-bot"><div><div class="aur-hp" id="aur-h" role="img"></div><div class="aur-pw" id="aur-p" aria-hidden="true"></div></div></div><button class="aur-sp" id="aur-sp" data-act="g" data-x="spec" aria-label="Arme spéciale">${sv('<path d="M12 2l2.600 7.400L22 12l-7.400 2.600L12 22l-2.600-7.400L2 12l7.400-2.600z" fill="currentColor" stroke="none"/>')}</button><div class="aur-len">Posez le doigt pour reprendre</div></div>
<div class="aur-ban" id="aur-ban" aria-live="polite"></div><div class="aur-scr" id="aur-scr"></div>`;
  cv=$('.aur-cv');hud=$('.aur-hud');scr=$('#aur-scr');$('#aur-bb').innerHTML='<span></span><div><i></i><em></em></div>';
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{lost=false;try{initGL()}catch(e){}});bindTouch();
}
/* ==================== 11. fiche du jeu ==================== */
const spec={
  name:'Aurore Zéro',alias:'Shoot’em up en 3D',fam:'arcade',ord:18,pal:'sea',noun:'partie',levels:[['std','Classique']],tally:n=>`${n} étoile${n>1?'s':''}`,direct:true,still:true,
  rule:'Traversez six secteurs, frôlez les tirs et faites taire le Chœur.',rules:'<ul><li>Voir l’écran Comment jouer.</li></ul>',
  vignette:`<defs><linearGradient id="v-aur-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#140a33"/><stop offset=".55" stop-color="#4b1d7a"/><stop offset="1" stop-color="#e0457f"/></linearGradient><radialGradient id="v-aur-g"><stop stop-color="#fff3d0"/><stop offset=".4" stop-color="#ffb04a" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a3a" stop-opacity="0"/></radialGradient><linearGradient id="v-aur-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bff4ff" stop-opacity="0"/><stop offset="1" stop-color="#7fe6ff"/></linearGradient></defs>
<path fill="url(#v-aur-s)" d="M0 0h96v96H0z"/><g fill="#fff" opacity=".7"><circle cx="12" cy="14" r=".9"/><circle cx="82" cy="40" r=".8"/><circle cx="24" cy="46" r=".7"/><circle cx="70" cy="8" r=".8"/><circle cx="88" cy="68" r=".9"/></g><circle cx="48" cy="20" r="21" fill="url(#v-aur-g)"/>
<path d="M48 33 41 22 24 17l8-5 10 3 6-7 6 7 10-3 8 5-17 5z" fill="#1d1428"/><path d="M33 15l8 2 1 4zM63 15l-8 2-1 4z" fill="#e0a64a"/><circle cx="48" cy="20" r="3.600" fill="#ff4f86"/><path d="M44 62V34M52 62V34" stroke="url(#v-aur-b)" stroke-width="3" stroke-linecap="round"/>
<g fill="#ff5a96" stroke="#fff" stroke-width="1.300"><circle cx="18" cy="38" r="3.400"/><circle cx="78" cy="38" r="3.400"/><circle cx="10" cy="58" r="3.400"/><circle cx="86" cy="56" r="3.400"/><circle cx="31" cy="48" r="3.400"/><circle cx="66" cy="49" r="3.400"/></g>
<path d="M48 54l6 17 18 11-2 4-16-3-2 4h-8l-2-4-16 3-2-4 18-11z" fill="#eef3fa"/><path d="M48 54l6 17v12l-6 4-6-4V71z" fill="#c4cfdd"/><path d="M48 62l2.600 8L48 75l-2.600-5z" fill="#35d6ff"/><path d="M57 74l12 8M39 74l-12 8" stroke="#35d6ff" stroke-width="1.600" stroke-linecap="round"/><path d="M42 87h4l-2 8zM50 87h4l-2 8z" fill="#8fe9ff"/>`,
  glyph:'<path d="M25 5l5 17 14 11-2 5-13-3-4 8-4-8-13 3-2-5 14-11z" fill="#fff"/><path d="M12 6v8M38 6v8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
  setup(ct){
    CT=ct;ct.css(CSS);document.addEventListener('visibilitychange',()=>{if(document.hidden&&root){T2.clear();touch=null;KEYS.clear();if(W&&phase==='play'&&!shown&&!W.over&&alive())show('pause');if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}else if(ac&&root&&alive())ac.resume().catch(()=>{})});
    document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.as;if(!k||!alive())return;const v=+e.target.value;if(k.startsWith('mx-'))pref.mx[k.slice(3)]=v/100;else pref[k]=v/100;e.target.parentNode.querySelector('output').textContent=v||k==='vol'?v+' %':'Coupé';savePref();audio()});
    document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.as;if(!k||!alive())return;const t={vol:'power','mx-tir':'tir0','mx-exp':'boom2','mx-ennemi':'laser','mx-bon':'gem','mx-ui':'ready'}[k];if(t)snd(t)});
    document.addEventListener('keyup',e=>KEYS.delete(e.key.toLowerCase()));
  },
  gen:()=>({}),init:()=>({st:{}}),score:()=>stars(),
  render(S){if(!root)buildDom();if(root.parentNode!==CT.board){CT.board.className='';CT.board.replaceChildren(root)}if(alive())kick()},
  fit(S){this.render(S);CT.board.removeAttribute('style');size();if(W&&phase==='play')hudUp(true)},
  resumed(){CT.sub('Classique');let ok=!!gl;if(!gl){try{ok=initGL()}catch(e){console.error(e);ok=false}}if(!ok){gl=null;setPhase('no3d');show('no3d');return}seen=0;slowF=0;size();title();kick();setTimeout(ready,400)},
  tools:()=>'',act(S,x,el){press(x,el)},
  key(S,e){if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(!W||phase!=='play')return;if(k==='escape'||k==='p'){if(shown==='pause')press('resume');else if(!shown)press('pause');return}if(shown==='choix'&&k>='1'&&k<='4'&&cho.L[+k-1]){press('mod-'+cho.L[+k-1]);return}if(shown)return;if(k===' '||k==='x'){press('spec');e.preventDefault();return}if(/^(arrow|shift)/.test(k)||'qzsdwa'.includes(k)){KEYS.add(k);e.preventDefault()}}
};
const CSS=`#app.gm-aurore{color-scheme:dark;--sl:0%;--sc1:#140a33;--sc2:#06030f;--ink:#f4f1fb}
#app.gm-aurore .game{inset:0!important}.gm-aurore .gbar,.gm-aurore .tools{display:none}.gm-aurore .stage{padding:0;display:block}.gm-aurore #board{position:absolute;inset:0;touch-action:auto}
.aur{position:absolute;inset:0;overflow:hidden;color:#f4f1fb;background:#06030f;font-family:Outfit,system-ui,sans-serif;--ac:#ffb648;--hi:#7fe6ff;--pn:rgba(20,13,42,.72);--mu:#bdb3d6;--pt:max(12px,env(safe-area-inset-top,0px),var(--mt,0px));--pl:max(14px,env(safe-area-inset-left,0px));--pr:max(14px,env(safe-area-inset-right,0px));--pb:max(14px,env(safe-area-inset-bottom,0px))}
.aur [hidden]{display:none!important}.aur-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.aur svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round;flex:none}.aur button:active{transform:scale(.97)}
.aur-hud{position:absolute;inset:0;pointer-events:none;transition:opacity .25s}.aur-hud.dim{opacity:.25}.aur-hud button{pointer-events:auto}.dim button{pointer-events:none!important}
.aur-top{position:absolute;left:var(--pl);right:var(--pr);top:var(--pt);display:flex;justify-content:space-between;align-items:flex-start}.aur-sc{font-size:27px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums;text-shadow:0 1px 8px rgba(6,3,15,.9)}.aur-mu{font-size:20px;font-weight:600;color:var(--ac);margin-top:4px;transform-origin:0 50%;text-shadow:0 1px 6px rgba(6,3,15,.9)}.aur-mu.up{animation:aurm .4s}@keyframes aurm{30%{transform:scale(1.5)}}
.aur-i{width:46px;height:46px;border-radius:50%;background:var(--pn);color:#f4f1fb;display:grid;place-items:center;flex:none}.aur-i:disabled{opacity:.3}.aur-i[aria-pressed=true]{background:var(--ac);color:#2a1502}
.aur-bb{position:absolute;left:var(--pl);right:var(--pr);top:calc(var(--pt) + 64px);display:grid;gap:4px;max-width:520px;margin:0 auto}.aur-bb span{font-size:15px;font-weight:600;text-shadow:0 1px 6px #06030f}.aur-bb div{height:7px;border-radius:4px;background:rgba(6,3,15,.7);position:relative;overflow:hidden}.aur-bb i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--b,1));background:linear-gradient(90deg,#ff3f86,#ffb648);transition:transform .15s}.aur-bb u{position:absolute;top:0;bottom:0;width:2px;background:#06030f}
.aur-bot{position:absolute;left:var(--pl);bottom:var(--pb)}.aur-hp{display:flex;gap:5px}.aur-hp i{width:20px;height:10px;border-radius:3px;background:rgba(255,255,255,.18);transform:skewX(-18deg)}.aur-hp i.on{background:var(--hi);box-shadow:0 0 10px rgba(127,230,255,.8)}.aur-pw{display:flex;gap:4px;margin-top:7px}.aur-pw i{width:10px;height:4px;border-radius:2px;background:rgba(255,255,255,.18)}.aur-pw i.on{background:var(--ac)}
.aur-sp{position:absolute;right:var(--pr);bottom:var(--pb);width:70px;height:70px;border-radius:50%;display:grid;place-items:center;color:#cfc6e6;background:radial-gradient(circle,var(--pn) 62%,transparent 64%),conic-gradient(var(--hi) calc(var(--e,0)*360deg),rgba(255,255,255,.16) 0)}.aur-sp svg{width:30px;height:30px;opacity:.5}.aur-sp.rdy{color:#2a1502;background:radial-gradient(circle,var(--ac) 62%,transparent 64%),var(--hi);animation:aurr 1.2s infinite}.aur-sp.rdy svg{opacity:1}@keyframes aurr{50%{box-shadow:0 0 26px 4px rgba(255,182,72,.75)}}
.aur-len{position:absolute;left:0;right:0;bottom:calc(var(--pb) + 92px);text-align:center;font-size:16px;font-weight:500;opacity:0;transition:opacity .3s;text-shadow:0 1px 8px #06030f}.lent .aur-len{opacity:1}
.aur-fl{position:absolute;inset:0;pointer-events:none;overflow:hidden}.aur-fl i{position:absolute;font:600 15px/1 Outfit,sans-serif;font-style:normal;opacity:0;margin-left:-16px;text-shadow:0 0 8px rgba(6,3,15,.9)}.aur-fl .c{color:#ffd76e;font-size:17px}.aur-fl .g{color:var(--ac);font-size:18px}.aur-fl .on{animation:aurf .8s ease-out both}@keyframes aurf{0%{opacity:0;transform:scale(.6)}15%{opacity:1;transform:scale(1.15)}100%{opacity:0;transform:translateY(-30px)}}
.aur-ban{position:absolute;left:0;right:0;top:32%;text-align:center;display:grid;gap:2px;opacity:0;pointer-events:none;padding:0 20px}.aur-ban b{font-size:clamp(30px,9vw,44px);font-weight:600;line-height:1.05;letter-spacing:-.02em;text-shadow:0 0 26px rgba(160,107,255,.9),0 2px 10px #06030f}.aur-ban span{font-size:18px;text-shadow:0 1px 8px #06030f}.aur-ban.on{animation:aurb 2.4s ease both}.aur-ban.al b{color:#ff6b8a;text-shadow:0 0 30px rgba(255,63,90,.95)}.aur-ban.al span{font-size:24px;font-weight:600}.aur-ban.sp{top:56%}.aur-ban.sp b{color:var(--ac);font-size:34px}.aur-ban.sp.on{animation-duration:1.1s}.aur-ban.no b{font-size:19px;letter-spacing:0;text-shadow:0 1px 8px #06030f}.aur-ban.no{top:66%}.aur-ban.no.on{animation-duration:1.5s}@keyframes aurb{0%{opacity:0;transform:scale(1.25);filter:blur(8px)}14%,76%{opacity:1;transform:none;filter:none}100%{opacity:0;transform:scale(.97)}}
.aur-scr{position:absolute;inset:0;display:grid;place-items:center;overflow-y:auto;padding:var(--pt) var(--pr) var(--pb) var(--pl);background:rgba(6,3,15,.5);touch-action:pan-y}.aur-scr[data-n=title],.aur-scr[data-n=camp],.aur-scr[data-n=mode],.aur-scr[data-n=hangar]{place-items:stretch;background:linear-gradient(rgba(6,3,15,.5),transparent 30%,transparent 50%,rgba(6,3,15,.82) 86%)}
.aur-x{position:absolute;left:var(--pl);top:var(--pt);z-index:2}.aur-l{position:absolute;right:var(--pr);top:var(--pt);z-index:2}
.aur-home,.aur-page{display:flex;flex-direction:column;gap:8px;width:100%;max-width:440px;margin:0 auto;min-height:100%}.aur-gap{flex:1;min-height:40px}.aur-home h2{margin:0;text-align:center;font-size:clamp(46px,15vw,64px);line-height:.92;font-weight:600;letter-spacing:-.035em;text-shadow:0 0 34px rgba(160,107,255,.95),0 3px 14px rgba(6,3,15,.8)}
.aur-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.aur-col{display:grid;gap:8px}.aur-b{min-height:52px;border-radius:16px;font-size:17px;font-weight:600;line-height:1.15;padding:7px 12px;color:#f4f1fb;background:rgba(84,62,140,.62)}.aur-b small{display:block;font-size:13.500px;font-weight:400;opacity:.88;margin-top:2px}.aur-b.pri{background:linear-gradient(#ffcf6e,#ff9a3d);color:#2a1502}.aur-b.txt{background:none;font-weight:500;min-height:44px}.aur-b:disabled{opacity:.5}.aur-b svg{width:16px;height:16px;vertical-align:-3px;margin-right:3px}
.aur-hd{display:flex;align-items:center;gap:10px}.aur-hd h3{flex:1;margin:0;font-size:25px;font-weight:600;line-height:1.1;text-shadow:0 1px 10px #06030f}.aur-pu{display:flex;gap:5px;align-items:center;font-size:18px;font-weight:600;color:var(--hi);font-variant-numeric:tabular-nums}
.aur-card{width:min(440px,100%);background:rgba(20,13,42,.9);border-radius:24px;padding:16px;display:grid;gap:12px}.aur-card.mid{width:min(350px,100%);text-align:center;padding:20px}.aur-card.mid h3,.aur-ch h3{margin:0;font-size:27px;font-weight:600;line-height:1.1;text-align:center}.aur-card h3.ok{color:var(--ac)}.aur-card p{margin:0;font-size:16px;line-height:1.4;color:#e2dcf0}.aur-k{font-size:14.500px!important;color:var(--mu)!important;text-align:center}.aur-k svg{width:17px;height:17px;vertical-align:-3px}.aur-hi{color:var(--ac)!important;font-weight:600}
.aur-nav{display:flex;align-items:center;justify-content:space-between;text-align:center}.aur-nav .aur-i{background:rgba(84,62,140,.62)}.aur-nav div{display:grid}.aur-nav small{font-size:14px;color:var(--mu)}.aur-nav b{font-size:25px;font-weight:600;line-height:1.1}
.aur-df{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.aur-df button{border-radius:14px;background:rgba(255,255,255,.08);min-height:58px;display:grid;justify-items:center;align-content:center;gap:4px;font-size:16px;font-weight:500;color:#f4f1fb}.aur-df [aria-pressed=true]{background:#f4f1fb;color:#1a0f38;font-weight:600}.aur-st{display:inline-flex;gap:1px}.aur-st i{color:rgba(170,155,210,.45);line-height:0}.aur-st i.on{color:#f59a1f}.aur-st svg{width:17px;height:17px}.aur-big .aur-st svg{width:56px;height:56px}.aur-big i.on{animation:aurs .45s both cubic-bezier(.2,1.8,.4,1)}.aur-big i:nth-child(1){animation-delay:.25s}.aur-big i:nth-child(2){animation-delay:.58s}.aur-big i:nth-child(3){animation-delay:.91s}@keyframes aurs{0%{scale:0}100%{scale:1}}
.aur-sl{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border-radius:14px;padding:9px 10px 9px 14px;color:#f4f1fb;text-align:left;min-height:46px}.aur-sl small{font-size:14px;color:var(--mu)}.aur-sl b{flex:1;font-size:16px;font-weight:600}.aur-sl svg{width:18px;height:18px}
.aur-seg{grid-column:1/-1;display:flex;background:rgba(255,255,255,.1);border-radius:14px;padding:4px;gap:2px}.aur-seg button{flex:1;min-height:42px;border-radius:11px;font-size:15px;font-weight:500;color:#f4f1fb}.aur-seg [aria-pressed=true]{background:#f4f1fb;color:#1a0f38;font-weight:600}
.aur-li{margin:0;padding:0;list-style:none;display:grid;gap:10px;font-size:16px;line-height:1.38;color:#e2dcf0}.aur-li b{display:block;color:var(--ac);font-weight:600}
.aur-f{display:grid;grid-template-columns:1fr auto;gap:7px;font-size:16px;font-weight:500}.aur-f output{color:var(--mu);font-variant-numeric:tabular-nums}.aur-f input{grid-column:1/-1;width:100%;height:32px;margin:0;accent-color:var(--ac);touch-action:pan-y}
.aur-shop{display:grid;gap:7px}.aur-shop>div{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.07);border-radius:15px;padding:7px 8px 7px 13px}.aur-shop>div>div{flex:1;min-width:0;display:grid}.aur-shop b{font-size:16.500px;font-weight:600}.aur-shop span{font-size:14px;color:var(--mu);line-height:1.25}.aur-shop em{font-style:normal;color:#7ff0b4}.aur-shop .aur-b{min-width:84px;min-height:44px;font-size:16px}.aur-pip{display:flex;gap:3px}.aur-pip i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.2)}.aur-pip .on{background:var(--ac)}.aur-max{min-width:84px;text-align:center}
.aur-mods{display:grid;gap:9px}.aur-m{display:grid;grid-template-columns:42px 1fr auto;gap:0 10px;align-items:center;text-align:left;border-radius:18px;padding:13px 14px;color:#f4f1fb;background:rgba(84,62,140,.6);animation:aurc .4s both cubic-bezier(.2,1.2,.4,1)}.aur-m:nth-child(2){animation-delay:.08s}.aur-m:nth-child(3){animation-delay:.16s}.aur-m:nth-child(4){animation-delay:.24s}@keyframes aurc{0%{opacity:0;transform:translateY(26px)}}.aur-m>svg{grid-row:1/3;width:42px;height:42px;padding:9px;border-radius:13px;background:rgba(255,255,255,.14)}.aur-m b{font-size:17.500px;font-weight:600}.aur-m span{grid-column:2/4;font-size:14.500px;line-height:1.3;color:#ddd5ee}.aur-m em{font-style:normal;font-size:13.500px;color:var(--mu)}.t-arme>svg{background:#c6416f}.t-tir>svg{background:#b9651c}.t-vie>svg{background:#1f8a63}.t-aide>svg{background:#2c6fc0}.t-fusion{background:linear-gradient(120deg,#9a6512,#c98a24)}.t-fusion em,.t-fusion span{color:#fff3d6}
.aur-num{font-size:44px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}.aur-card dl{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:7px}.aur-card dl div{background:rgba(255,255,255,.08);border-radius:13px;padding:8px}.aur-card dt{font-size:13.500px;color:var(--mu)}.aur-card dd{margin:0;font-size:18px;font-weight:600}
/* paysage ; aur-rot couche l'image, dont la gauche est alors en haut de l'écran */
.aur-rot{inset:0 auto auto 0;transform-origin:0 0;transform:translateX(var(--ch)) rotate(90deg);--pl:max(14px,env(safe-area-inset-top,0px),var(--mt,0px));--pr:max(14px,env(safe-area-inset-bottom,0px));--pt:max(10px,env(safe-area-inset-right,0px));--pb:max(10px,env(safe-area-inset-left,0px))}.aur-rot .aur-scr{touch-action:manipulation}.aur-rot input{touch-action:none}
.aur-ls .aur-bb{top:var(--pt);width:44%}.aur-ls .aur-ban{top:26%}.aur-ls .aur-ban b{font-size:38px}.aur-ls .aur-len{bottom:var(--pb)}
.aur-ls .aur-scr[data-n=title],.aur-ls .aur-scr[data-n=camp],.aur-ls .aur-scr[data-n=mode],.aur-ls .aur-scr[data-n=hangar]{background:linear-gradient(90deg,rgba(6,3,15,.86),rgba(6,3,15,.5) 44%,transparent 62%)}.aur-ls .aur-home,.aur-ls .aur-page{width:min(400px,50%);margin:0;gap:6px}.aur-ls .aur-home{padding-left:54px}.aur-ls .aur-home h2{font-size:34px;text-align:left}.aur-ls .aur-home h2 br{display:none}.aur-ls .aur-gap{min-height:0}.aur-ls .aur-home .aur-b{min-height:46px;font-size:16px}.aur-ls .aur-page .aur-card{width:100%;padding:12px;gap:8px}
.aur-ls .aur-card{width:min(620px,100%)}.aur-ls .aur-ch{width:min(760px,100%)}.aur-ls .aur-mods{grid-auto-flow:column;grid-auto-columns:1fr}.aur-ls .aur-m{grid-template-columns:42px 1fr;align-content:start}.aur-ls .aur-m span{grid-column:1/3;grid-row:3;margin-top:6px}.aur-ls .aur-m em{grid-column:2}.aur-ls .aur-card.mid{width:min(520px,100%);padding:14px 18px;gap:9px}.aur-ls .aur-card.mid .aur-col{grid-template-columns:1fr 1fr}.aur-ls .aur-card.mid .aur-two{grid-column:1/-1}.aur-ls .aur-shop{grid-template-columns:1fr 1fr}.aur-ls .aur-big .aur-st svg{width:40px;height:40px}.aur-ls .aur-card dl{grid-template-columns:repeat(4,1fr)}.aur-ls .aur-num{font-size:34px}
@media(prefers-reduced-motion:reduce){.aur *{animation-duration:.01s!important}.aur-ban.on,.aur-fl .on{animation-duration:2s!important}}`;
(window.CTQ=window.CTQ||[]).push(['aurore',spec]);
})();
