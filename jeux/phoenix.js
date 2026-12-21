/* Casse-tête : Phoenix Platinum (arcade).
   Portage du jeu TI-89 / TI-92 Plus « Platinum Edition » 0.83 (3 août 2001) de Patrick Davidson,
   écrit en assembleur 68000 et placé par son auteur dans le domaine public (http://pad.calc.org/).
   Cette version reste elle aussi dans le domaine public.

   Repris du source : les 44 vagues, les trajectoires et formations, la résistance des ennemis (sauf le vaisseau amiral, porté de 700 à 2 600 points), les neuf armes,
   la boutique et ses prix, les bonus de fin, et les images d'origine (style « TI-89 »).
   Changé : écran vertical, pilotage au doigt avec tir automatique, dessins vectoriels, effets, sons, reprise de vague,
   équilibrage (tirs ennemis plus rapides sur un écran plus haut, crédits plus fréquents, bref répit après un choc).

   Repères : x garde les coordonnées d'origine (48 à 208). Les ennemis gardent leur y d'origine, étiré à l'affichage par YY().
   La logique avance par pas fixes de 1/33 s comme sur la calculatrice ; l'affichage interpole entre deux pas. */
(()=>{
let CT;
const X0=48,FW=160,FH=246,TPS=33,VK=1.45; /* bord gauche, taille du terrain, pas par seconde, étirement vertical */
const YY=y=>y>20?20+(y-20)*VK:y;
const rnd=n=>Math.random()*n|0;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');

/* ---------- niveaux ----------
   sh, cash, weps, ship : valeurs de départ du source (skill 1 à 3) ; fire : cadence ennemie ; bv : vitesse des tirs ennemis ;
   drop : une chance sur N de lâcher des crédits ; cont : reprises de vague ; lock : vaisseau limité à gauche / droite ; sp : tempo */
const LV={
  facile:{sh:30,cash:200,weps:1,w:1,fire:.8,bv:.85,drop:10,cont:3,lock:0,sp:1},
  moyen:{sh:20,cash:50,weps:0,w:0,fire:1.05,bv:1.05,drop:11,cont:2,lock:0,sp:1},
  difficile:{sh:10,cash:0,weps:0,w:0,fire:1.2,bv:1.15,drop:10,cont:1,lock:1,sp:1},
  expert:{sh:10,cash:0,weps:0,w:0,fire:1.1,bv:1.1,drop:10,cont:0,lock:1,sp:1.5}
};
const lv=S=>LV[S.diff]||LV.moyen;
const ramp=S=>1+Math.max(0,S.st.wave)*.014; /* les tirs ennemis se densifient au fil des vagues */
const fireK=S=>lv(S).fire*ramp(S),bvK=S=>lv(S).bv*(1+Math.max(0,S.st.wave)*.006);

/* ---------- ennemis (type d'entrée, résistance, largeur, hauteur, image, formation) ---------- */
const E={
  e1:['uIn',3,9,8,'e1','std'],e1b:['siIn',3,9,8,'e1','std'],e2:['siIn',4,11,8,'e2','std'],e9:['uIn',6,6,5,'e8','mod'],
  e5:['plIn',6,7,13,'e5','arr'],e3:['spIn',8,10,10,'e3','sp1'],e4:['spIn',12,10,10,'e4','sp2'],e7:['spIn',20,10,10,'e7','sp3'],
  e6:['siIn',16,7,7,'e6','cro'],e0:['opLoc',30,7,7,'e0','' ],tri:['tri',16,13,11,'tri',''],ex:['rndX',24,9,7,'ex',''],
  b1:['boss',40,17,14,'bo1','',-90],b2:['boss',50,17,14,'bo2','',-150],b3:['boss',100,18,9,'bo3','',-100],
  sL:['supL',150,17,11,'supL',''],sR:['supR',150,16,11,'supR',''],fk:['fake',32767,33,-100,'','',-5],
  sw:['swoop',40,16,10,'sw',''],wh:['whWait',40,15,15,'wh',''],mwh:['mwWait',40,15,15,'wh',''],
  mL:['mbL',1,17,14,'bo2',''],mC:['mbC',2600,17,14,'bo2',''],mR:['mbR',1,17,14,'bo2',''],fig:['fig',8,11,11,'e10','']
};
const grid=(rows)=>{const o=[];for(const [x,y,n,s] of rows)for(let i=0;i<n;i++)o.push(x+i*(s||20),y);return o};
const BANK={
  std:grid([[70,20,5],[70,35,5],[70,50,5],[70,65,5]]),
  swi:grid([[67,20,5],[73,35,5],[67,50,5],[73,65,5]]),
  low:grid([[70,54,5],[70,69,5]]),
  mul:grid([[64,52,8,12],[64,61,8,12],[64,70,8,12]])
};
/* figures des chapelets : [durée, vx, vy] (quarts de pixel) */
const FIG=[
  {head:[40,0,4],loop:[[20,0,4],[10,2,2],[106,4,0],[10,2,-2],[20,0,-4],[10,-2,-2],[106,-4,0],[10,-2,2]]},
  {head:[40,0,4],loop:[[20,0,4],[12,2,2],[20,4,0],[64,4,-2],[20,4,0],[12,2,2],[20,0,4],[12,-2,2],[20,-4,0],[64,-4,-2],[20,-4,0],[12,-2,2]]}
];
/* vague : {b:banque, g:[[type,nombre],…], e:entrée, a:argument, d:retards des boss} */
const W=(b,g,e,a,d)=>({b,g,e,a,d});
const TRI={g:[['tri',0]]};
const SECT=[
  [W('std',[['e1',20]],'U',14),W('swi',[['e1',20]],'U',14),W('low',[['e1',10],['b1',1]],'U',14)],
  [W('std',[['e1b',10],['e2',10]],'S'),W('swi',[['e2',20]],'S'),W(0,[['fig',15]],'F',0),W('low',[['e2',10],['b1',1]],'S'),TRI],
  [W('std',[['e1',10],['e9',10]],'U',12),W('swi',[['e9',20]],'U',12),W(0,[['fig',15]],'F',1),W('low',[['e9',10],['b1',1]],'U',12),TRI],
  [W('std',[['e5',15]],'P',0),W('swi',[['e5',20]],'P',-5),W('low',[['e5',10],['b1',1]],'P',-5),TRI],
  [W('std',[['e3',15]],'R'),W('swi',[['e3',20]],'R'),W('low',[['e3',10],['b1',1],['b2',1]],'R')],
  [W('std',[['e3',10],['e4',10]],'R'),W('swi',[['e4',20]],'R'),W('low',[['e4',10],['b2',3]],'R',0,[-150,-270,-210])],
  [W('std',[['e6',20]],'S'),W('swi',[['e6',20]],'S'),W('mul',[['e6',24],['b3',1]],'S')],
  [W('std',[['e3',10],['e7',10]],'R'),W('swi',[['e7',20]],'R'),W('low',[['e7',10],['b2',3]],'R',0,[-150,-270,-210])],
  [W(0,[['sw',15]]),W('low',[['e9',10],['fk',1],['sL',1],['sR',1]],'U',12)],
  [W(0,[['wh',5]],'W',32),W(0,[['wh',8]],'W',20),W(0,[['wh',10]],'W',16),W(0,[['wh',16]],'W',10),W(0,[['mwh',20]],'W',18)],
  [W(0,[['ex',12]]),W(0,[['ex',12],['b2',3]],0,0,[-150,-120,-180]),W(0,[['ex',20],['b2',5]],0,0,[-150,-120,-180,-240,-210])],
  [W(0,[['e0',12]]),W(0,[['e0',12],['b2',3]],0,0,[-150,-120,-180]),W(0,[['e0',20],['b2',5]],0,0,[-150,-120,-180,-240,-210])],
  [W(0,[['sw',15]]),W(0,[['mC',1],['mL',1],['mR',1]])]
];
/* triangles : leur nombre est le numéro du niveau dans la table d'origine (boutiques comprises) */
const LEVELS=[];
{let num=0;SECT.forEach((s,k)=>{s.forEach((w,i)=>{num++;LEVELS.push({w:w===TRI?{g:[['tri',num]]}:w,sec:k,i,n:s.length})});num++})}

/* ---------- armes et boutique (prix d'origine) ---------- */
const WNAME=['Canon simple','Double canon','Triple canon','Quadruple canon','Double plasma','Arches dorées','Triple plasma','Plasma de luxe','Arme ultime'];
const SHOP=[
  {k:'sh',p:50,n:'Recharge de bouclier',t:'+1 point, 50 au maximum'},
  {k:'nb',p:100,n:'Munitions',t:'+2 tirs simultanés à l’écran'},
  {k:1,p:250,t:'Deux tirs droits'},{k:2,p:400,t:'Trois tirs rapides en éventail'},{k:3,p:500,t:'Quatre tirs croisés'},
  {k:'rf',p:1000,n:'Tir rapide',t:'Cadence presque doublée'},
  {k:4,p:1500,t:'Deux tirs, puissance × 4'},{k:5,p:2000,t:'Reculent, puis remontent'},
  {k:6,p:2500,t:'Trois tirs plasma'},{k:7,p:3000,t:'Quatre tirs, puissance × 10'},{k:8,p:4000,t:'Cinq boules en éventail'}
];
const NB0=24,NBMAX=40,SHMAX=50;
const hasW=(st,i)=>i===0||!!(st.weps&(1<<(i-1)));
function shopState(st,it){
  if(it.k==='sh')return st.sh>=SHMAX?'max':'';
  if(it.k==='nb')return st.nb>=NBMAX?'max':'';
  if(it.k==='rf')return st.rapid?'own':'';
  return hasW(st,it.k)?'own':'';
}
function buy(st,it){
  if(st.cash<it.p||shopState(st,it))return false;
  st.cash-=it.p;
  if(it.k==='sh')st.sh++;
  else if(it.k==='nb')st.nb+=2;
  else if(it.k==='rf')st.rapid=1;
  else{st.weps|=1<<(it.k-1);st.w=it.k}
  return true;
}

/* ---------- état ---------- */
function fresh(d){
  const L=LV[d]||LV.moyen;
  return{mode:'play',wave:-1,cyc:0,lt:0,score:0,tb:100000,cash:L.cash,sh:L.sh,nb:NB0,rapid:0,weps:L.weps,w:L.w,lock:0,
    px:121,py:206,inv:0,en:new Array(26).fill(null),eb:[],pb:[],pat:{on:1,s:0,x:0,y:0},xy:[],swp:0,rest:0,cont:L.cont,chk:null,bonus:null,kills:0};
}
const EV=[]; /* événements du pas de calcul, consommés par l'affichage et le son : [nom, x, y, …] */
const ev=(...a)=>{if(EV.length<200)EV.push(a)};
const remaining=st=>{let n=0;for(const e of st.en)if(e&&e.k!=='fk')n++;return n};
function mk(k){const [t,hp,w,h,spr,form,d]=E[k];return{k,t,hp,mx:hp,x:-300,y:-300,w,h,spr,form,d:d||0,d2:0,tm:0,ox:-300,oy:-300}}

function startWave(S,i){
  const st=S.st,L=LEVELS[i],w=L.w;
  st.mode='play';st.wave=i;st.lt=0;st.rest=0;
  st.pat={on:1,s:0,x:0,y:0};st.xy=w.b?BANK[w.b].slice():[];
  st.en=new Array(26).fill(null);
  st.chk={score:st.score,cash:st.cash,sh:st.sh,nb:st.nb,rapid:st.rapid,weps:st.weps,w:st.w,tb:st.tb};
  let s=0,bi=0;
  for(const [k,n] of w.g)for(let j=0;j<n&&s<26;j++){
    const e=mk(k);
    if(e.t==='boss'&&w.d)e.d=w.d[bi++];
    st.en[s++]=e;
  }
  const n=w.g[0][1];
  const form=st.en.map((e,j)=>e&&['uIn','siIn','plIn','spIn'].includes(e.t)?j:-1).filter(j=>j>=0);
  if(w.e==='U'){
    let l=13,r=13;
    for(const j of form){const e=st.en[j];if(st.xy[j*2]>=110){e.y=r;r-=w.a;e.x=196}else{e.y=l;l-=w.a;e.x=49}}
  }else if(w.e==='S'){
    for(const j of form){const e=st.en[j],x=st.xy[j*2]+32;e.x=x>=142?x+64:x-64;e.y=st.xy[j*2+1]-64}
    st.pat={on:0,s:1,x:32,y:0};
  }else if(w.e==='P'){
    for(const j of form){const e=st.en[j];st.xy[j*2+1]+=w.a;e.x=st.xy[j*2];e.y=st.xy[j*2+1]-72}
    st.pat.on=0;
  }else if(w.e==='R'){
    let l=122,r=122;
    for(const j of form){const e=st.en[j];if(st.xy[j*2]>=110){e.y=r;r+=12;e.x=196}else{e.y=l;l+=12;e.x=48}}
  }else if(w.e==='F'){
    for(let j=0;j<n;j++){const e=st.en[j];e.x=65;e.y=-5;e.tm=1+19*j;e.fg=w.a;e.fs=-2}
  }else if(w.e==='W'){
    for(let j=0;j<n;j++)st.en[j].d=1+w.a*j;
  }
  for(const e of st.en)if(e){e.ox=e.x;e.oy=YY(e.y)}
  ev('wave',i);
}

/* ---------- tirs ennemis ---------- */
const EBMAX=26;
function eShot(S,o){const st=S.st;if(o.c?st.eb.length<EBMAX+8:st.eb.length<EBMAX){o.ox=o.x;o.oy=o.y;st.eb.push(o);return o}return null}
/* tir visé depuis (x,y) (y déjà étiré) : jamais vers le haut ni à plus de 70° de la verticale, comme l'original */
function aimed(S,x,y,kind){
  const st=S.st,sz=kind==='ball'?7:kind==='bub'?5:3,dy=st.py-y+3,dx=st.px+4-x;
  if(dy<=0||Math.abs(dx)>3.2*dy)return null;
  const v=(kind==='ball'?3.7:2.3)*bvK(S),q=Math.hypot(dx,dy),o=(sz>>1)-1;
  return{k:kind,x:x-o,y:y-o,w:sz,h:sz,vx:v*dx/q,vy:v*dy/q,dmg:kind==='ball'?2:1};
}
function fireAt(S,x,y,kind){const b=aimed(S,x,y,kind);if(b&&eShot(S,b))ev('eshot',x,y,kind)}
const fireTop=(S,e)=>fireAt(S,e.x+3,YY(e.y)+3,'aim');
function formShot(S,e){
  const y=YY(e.y),bv=bvK(S);
  if(e.form==='std')eShot(S,{k:'bomb',x:e.x+3,y:y+8,w:3,h:5,vx:0,vy:1.9*bv,dmg:1});
  else if(e.form==='mod')eShot(S,{k:'miss',x:e.x+1,y:y+6,w:3,h:9,vx:0,vy:3.1*bv,dmg:1});
  else if(e.form==='arr')eShot(S,{k:'arrow',x:e.x+1,y:y+3,w:5,h:11,vx:0,vy:3.1*bv,dmg:1});
  else if(e.form==='cro'){const r=S.st.px-e.x+4>0;eShot(S,{k:r?'gr':'gl',x:e.x+1,y:y+3,w:5,h:5,vx:(r?1.5:-1.5)*bv,vy:1.5*bv,dmg:1})}
  else fireTop(S,e);
}
const CH={std:62,mod:52,arr:75,cro:100,sp1:85,sp2:53,sp3:50};
const luck=(S,n)=>Math.random()*n<fireK(S);

/* ---------- mouvements ennemis (d7 : compteur de boucle de l'original, dont la parité alterne à chaque pas) ---------- */
const SWOOP=[[50,1,83,190],[170,-1,70,70],[90,1,57,150],[130,-1,44,110]];
function opFly(S,e,d7){
  let r=rnd(64);
  if(d7&1){r=rnd(e.k==='ex'?98:64);if(Math.random()*64<fireK(S))fireTop(S,e)}
  e.y+=e.d;
  if(e.y>=86||(e.y===68&&!(r&2)))e.d=-1;
  else if(e.y<=50||e.y===68)e.d=1;
  e.x+=e.d2;
  if(e.x<=64)e.d2=1;else if(e.x>=192)e.d2=-1;
  else if(!(e.x&31))e.d2=r&8?-1:1;
}
function bossMain(S,e){
  const st=S.st,c=st.cyc;
  e.x+=e.d;
  if(e.x>=205-e.w){e.d=-1;return}
  if(e.x<=50){e.d=1;return}
  if(c&1){e.y+=e.d2;if(e.y<=20)e.d2=1;else if(e.y>=40)e.d2=-1;return}
  if((c>>1)&31||e.t==='fakeM')return;
  fireAt(S,e.x+2,YY(e.y)+8,'aim');fireAt(S,e.x+15,YY(e.y)+8,'aim');
}
function supShot(S,e,d7,c){if((c&63)===d7&&e.x>0){const b=aimed(S,e.x+e.w/2,YY(e.y)+9,'ball');if(b&&eShot(S,b))ev('eshot',e.x,YY(e.y),'ball')}}
function move(S,e,i){
  const st=S.st,c=st.cyc,d7=c&1?25-i:i,P=st.pat,bx=st.xy[i*2],by=st.xy[i*2+1],gx=P.x+bx,gy=P.y+by;
  const wheel=()=>{if((c&31)===d7)fireAt(S,e.x+6,YY(e.y)+6,'bub')};
  switch(e.t){
    /* entrée en U */
    case 'uIn':e.y+=1+(c&1);if(e.y>=78)e.t=e.x>127?'uDL':'uDR';break;
    case 'uDR':e.y++;e.x++;if(e.y>=88)e.t='uR';break;
    case 'uDL':e.y++;e.x--;if(e.y>=88)e.t='uL';break;
    case 'uR':e.x++;if(e.x>=gx-8)e.t='uUR';break;
    case 'uL':e.x--;if(e.x<=gx+8)e.t='uUL';break;
    case 'uUR':e.y--;e.x++;if(e.x>=gx)e.t='uU';break;
    case 'uUL':e.y--;e.x--;if(e.x<=gx)e.t='uU';break;
    case 'uU':e.x=gx;e.y--;if(e.y<=gy)e.t='form';break;
    /* entrée simple, en deux nuées */
    case 'siIn':e.x+=bx>=110?-1:1;e.y++;if(st.lt>=64){e.t='form';P.on=1}break;
    /* entrée par le haut, en tirant */
    case 'plIn':e.y+=2;if(st.lt>=36){e.t='form';P.on=1}if(d7&1&&luck(S,75))formShot(S,e);break;
    /* entrée par les côtés, en remontant */
    case 'spIn':e.y-=2;if(d7&1&&luck(S,90))fireTop(S,e);if(e.y<=gy+8)e.t=e.x>127?'spUL':'spUR';break;
    case 'spUL':e.y-=2;e.x--;if(e.y<=gy)e.t='spL';break;
    case 'spUR':e.y-=2;e.x++;if(e.y<=gy)e.t='spR';break;
    case 'spL':e.y=gy;e.x-=2;if(e.x<=gx)e.t='form';break;
    case 'spR':e.y=gy;e.x+=2;if(e.x>=gx)e.t='form';break;
    case 'form':
      e.x=gx;e.y=gy;
      if(d7&1&&luck(S,CH[e.form]))formShot(S,e);
      if(e.form[0]==='s'&&e.form[1]==='p'&&st.left<7){e.t='opFly';e.d=-1;e.d2=Math.random()<.5?-1:1}
      break;
    case 'fig':{
      const F=FIG[e.fg],g=e.fs===-2?[0,0,0]:e.fs===-1?F.head:F.loop[e.fs];
      e.x+=g[1]/4;e.y+=g[2]/4;
      if(--e.tm<=0){e.fs=e.fs+1;if(e.fs>=F.loop.length)e.fs=0;e.tm=(e.fs===-1?F.head:F.loop[e.fs])[0]}
      if(e.y>=30&&luck(S,127))fireTop(S,e);
      break}
    case 'rndX':e.x=64+rnd(128);e.y=-rnd(90)-1;e.d=1;e.d2=1;e.t='opFly';e.ox=e.x;break;
    case 'opLoc':e.x=64+rnd(128);e.y=52+rnd(32);e.tm=10;e.t='opIn';e.ox=e.x;e.oy=YY(e.y);break;
    case 'opIn':if(--e.tm<=0){e.t='opFly';e.d=1;e.d2=1}break;
    case 'opFly':opFly(S,e,d7);break;
    case 'whWait':if(--e.d<=0){e.t='whIn';e.x=e.ox=29;e.y=0;e.oy=0}break;
    case 'whIn':wheel();e.x++;e.y+=2;if(e.y>=50){e.t='wh1';e.d=64}break;
    case 'wh1':wheel();e.x+=2;if(c&1)e.y--;if(--e.d<=0){e.t='wh2';e.d=16}break;
    case 'wh2':wheel();e.y+=2;if(c&1)e.x++;if(--e.d<=0){e.t='wh3';e.d=64}break;
    case 'wh3':wheel();e.x-=2;if(c&1)e.y++;if(--e.d<=0){e.t='wh4';e.d=16}break;
    case 'wh4':wheel();e.y-=2;if(c&1)e.x--;if(--e.d<=0){e.t='wh1';e.d=64}break;
    case 'mwWait':if(--e.d<=0){e.t='mw1';e.x=e.ox=57;e.y=0;e.oy=0}break;
    case 'mw1':wheel();if(++e.y>=72)e.t='mw2';break;
    case 'mw2':wheel();if(++e.x>=185)e.t='mw3';break;
    case 'mw3':wheel();if(--e.y<=20)e.t='mw4';break;
    case 'mw4':wheel();if(--e.x<=57)e.t='mw1';break;
    case 'tri':
      if(e.x===-300){e.x=e.ox=64+rnd(120);e.y=1;e.oy=1;e.d=1;e.d2=1}
      e.x+=e.d;if(e.x<64)e.d=1+rnd(3);else if(e.x>188)e.d=-1-rnd(2);
      e.y+=e.d2;if(e.y<20)e.d2=1+rnd(3);else if(e.y>80)e.d2=-1-rnd(2);
      /* l'original les fait tirer tous ensemble ; ici chacun son tour */
      if(((c+i*13)&255)===0)fireAt(S,e.x+6,YY(e.y)+5,'bub');
      break;
    case 'boss':case 'fake':
      if(e.d<0){if(++e.d===0){e.x=e.ox=68;e.y=0;e.oy=0}break}
      if(++e.y>=20){e.t=e.t==='boss'?'bossM':'fakeM';e.d=1;e.d2=1}
      break;
    case 'bossM':case 'fakeM':bossMain(S,e);break;
    case 'supL':case 'supR':{
      const f=st.en[i-(e.t==='supL'?1:2)];if(!f)break;
      if(e.x===-300&&f.x>0)e.ox=-1;
      e.x=f.x+(e.t==='supL'?0:17);e.y=f.y;if(e.ox===-1){e.ox=e.x;e.oy=YY(e.y)}
      supShot(S,e,d7,c+1);break}
    case 'swoop':{
      if(e.y<0){
        if(c&31)break;
        const q=rnd(4);if(st.swp&(1<<q))break;
        st.swp|=1<<q;e.d=q;e.x=e.ox=SWOOP[q][0];e.y=0;e.oy=0;break;
      }
      if((c&63)===d7&&!(c&1))fireAt(S,e.x+7,YY(e.y)+5,S.diff==='expert'?'ball':'aim');
      if((c+i*9)%96===0)fireAt(S,e.x+7,YY(e.y)+5,'aim');
      const [,v,sy,ex]=SWOOP[e.d];
      if(e.x===ex)e.y--;else if(e.y>=sy)e.x+=v;else e.y++;
      if(e.y<0){e.y=-300;e.x=-300;e.ox=-300;e.oy=-300}
      break}
    case 'mbC':
      if(e.y<0){e.y=0;e.d=1;e.x=e.ox=119;e.oy=0;break}
      if(e.y<38){e.y++;break}
      if(c&1){
        e.x+=e.d;
        const guard=(s,x,d)=>{if(!st.en[s]){const w=mk('wh');w.t='gUp';w.hp=w.mx=70;w.x=w.ox=x;w.y=34;w.oy=YY(34);w.d=d;st.en[s]=w}};
        if(e.x<=80){e.d=1;guard(3,81,-1)}else if(e.x>=159){e.d=-1;guard(4,143,1)}
      }else if(((c>>1)&31)===3){
        const s=st.en.findIndex((q,j)=>j>=5&&!q);if(s<0)break;
        const b=aimed(S,e.x+8,YY(e.y)+12,'ball');
        if(b)st.en[s]={k:'bmb',t:'bmb',hp:20,mx:20,x:b.x,y:b.y,w:7,h:7,spr:'ball',form:'',d:b.vx*.75,d2:b.vy*.75,raw:1,ox:b.x,oy:b.y};
      }
      break;
    case 'mbL':case 'mbR':{const f=st.en[0];if(!f||f.t!=='mbC')break;if(e.x===-300)e.ox=-1;e.x=f.x+(e.t==='mbL'?-17:17);e.y=f.y;if(e.ox===-1){e.ox=e.x;e.oy=YY(e.y)}break}
    case 'mbDie':e.x+=e.d;e.d*=1.04;if(e.x<20||e.x>222)st.en[i]=null;break;
    case 'gUp':e.y-=2;if(e.y<=22)e.t='gSl';break;
    case 'gSl':e.x+=e.d;if(e.x<=49||e.x>=193)e.t='gDn';break;
    case 'gDn':if(++e.y>=71)e.t='gDf';break;
    case 'gDf':if(((c+1)&63)===0)fireAt(S,e.x+7,YY(e.y)+9,'ball');break;
    case 'bmb':e.x+=e.d;e.y+=e.d2;if(e.y>st.py||e.x<X0-8||e.x>X0+FW)kill(S,i,e.y>st.py);break;
  }
}
const eY=e=>e.raw?e.y:YY(e.y);

/* ---------- destructions ---------- */
function cash(S,x,y,v){eShot(S,{c:v,k:v===50?'c50':v===100?'c100':'c500',x,y,w:v===50?6:12,h:7,vx:0,vy:1.45,dmg:0})}
const ENTRY=new Set(['uIn','uDR','uDL','uR','uL','uUR','uUL','siIn','plIn','spIn','spUL','spUR','spL','spR']);
function kill(S,i,quiet){
  const st=S.st,e=st.en[i],x=e.x+e.w/2,y=eY(e)+e.h/2;
  if(e.k==='mL'||e.k==='mR')return;
  const big=e.w>=15,boss=e.mx>=40&&e.w>=16&&e.t!=='swoop';
  if(!quiet){
    const pts=boss?Math.min(e.mx,700)*100:ENTRY.has(e.t)?2000:500;
    st.score+=pts;st.kills++;
    if(pts>500)ev('pts',x,y,pts);
  }
  st.en[i]=null;
  if(e.t==='swoop')st.swp&=~(1<<e.d);
  ev(boss?'bang':'boom',x,y,e.spr,big);
  if(quiet)return;
  if(e.k==='mC'){for(const s of[1,2]){const q=st.en[s];if(q){q.t='mbDie';q.d=s===1?-2:2;q.w=0;q.h=-1000}}return}
  if(e.form==='sp3'&&!e.small&&e.t!=='opFly'&&rnd(4)===0){
    st.en[i]=Object.assign(e,{t:'opFly',small:1,spr:'es',hp:8,mx:8,w:8,h:8,d:1,d2:1});return;
  }
  const L=lv(S);
  if(e.w>=16){if(boss)cash(S,x-6,y,rnd(S.diff==='facile'?2:4)===0?500:100);else if(rnd(3)===0)cash(S,x-6,y,100)}
  else if(rnd(L.drop)===0)cash(S,x-3,y,st.wave>=16&&rnd(4)===0?100:50);
}
function hurt(S,n,x,y){
  const st=S.st;
  st.sh=Math.max(0,st.sh-n);ev('hurt',x,y);
  if(st.sh<=0&&st.mode==='play'){st.mode='dead';st.rest=0;ev('die',st.px+6.5,st.py+4)}
}

/* ---------- tirs du joueur : [dx, dy, vx, vy, dégâts, largeur, hauteur, image, type (2 : arche)] ---------- */
const V=1.8;
const GUN=[
  [[-1,-5,0,-4,2,3,10,'b_std']],
  [[-6,-6,0,-4,2,3,10,'b_std'],[4,-6,0,-4,2,3,10,'b_std']],
  [[-1,-5,-2.4,-4,2,4,4,'b_tri'],[-1,-5,0,-5,2,4,4,'b_tri'],[-1,-5,2.4,-4,2,4,4,'b_tri']],
  [[-7,0,-2,-6,2,5,7,'b_quad'],[-7,0,2,-6,2,5,7,'b_quad'],[5,0,-2,-6,2,5,7,'b_quad'],[5,0,2,-6,2,5,7,'b_quad']],
  [[-6,-4,0,-6,8,5,11,'b_pla'],[2,-4,0,-6,8,5,11,'b_pla']],
  [[3,4,1,2.5,16,4,8,'b_arch',2],[-6,4,-1,2.5,16,4,8,'b_arch',2]],
  [[-2,-4,0,-6,8,5,11,'b_pla'],[-6,-4,-1,-6,8,5,11,'b_pla'],[2,-4,1,-6,8,5,11,'b_pla']],
  [[-3,-4,-.4,-8,20,5,10,'b_ult'],[1,-4,.4,-8,20,5,10,'b_ult'],[-7,-4,-2,-8,20,5,10,'b_ult'],[5,-4,2,-8,20,5,10,'b_ult']],
  [[-3,0,0,-6,25,7,7,'ball'],[-3,0,-2,-5.5,25,7,7,'ball'],[-3,0,2,-5.5,25,7,7,'ball'],[-3,0,-4,-5,25,7,7,'ball'],[-3,0,4,-5,25,7,7,'ball']]
];
function shoot(S){
  const st=S.st;let n=0;
  for(const [dx,dy,vx,vy,dmg,w,h,spr,ty] of GUN[st.w]){
    if(st.pb.length>=st.nb)break;
    const x=st.px+6+dx,y=st.py+dy;st.pb.push({x,y,w,h,vx,vy:vy*V,dmg,k:spr,ty:ty||0,ox:x,oy:y});n++;
  }
  if(n)ev('shot',st.px+6.5,st.py,st.w);
}
const hit=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&bx<ax+aw&&ay<by+bh&&by<ay+ah;

/* ---------- un pas de calcul ---------- */
function tick(S,fire){
  const st=S.st,dead=st.mode==='dead';
  st.cyc++;st.lt++;if(st.tb>0&&!dead)st.tb--;if(st.inv>0)st.inv--;
  /* mouvement d'ensemble de la formation : un rectangle de 32 × 16 */
  const P=st.pat;
  if(P.on){
    const vert=P.s&1,neg=P.s&2;
    if(!vert||!(st.cyc&1)){const k=vert?'y':'x';P[k]+=neg?-1:1;if(!(P[k]&(vert?15:31)))P.s=(P.s+1)&3}
  }
  st.left=remaining(st);
  for(let i=0;i<26;i++){const e=st.en[i];if(!e)continue;e.ox=e.x;e.oy=eY(e);move(S,e,i)}
  /* contact entre un ennemi et le vaisseau */
  if(!dead)for(let i=0;i<26;i++){
    const e=st.en[i];if(!e||e.h<=0||e.y<=0)continue;
    if(!hit(st.px+2,st.py+1,9,6,e.x+1,eY(e)+1,e.w-2,e.h-2))continue;
    if(st.inv)continue;
    st.inv=9;e.hp-=4;hurt(S,2,st.px+6,st.py);
    if(e.hp<=0)kill(S,i);
    if(st.mode==='dead')break;
  }
  /* tirs ennemis et crédits */
  const ne=[];
  for(const b of st.eb){
    b.ox=b.x;b.oy=b.y;
    if(b.k==='gl'&&(b.x-6<st.px||b.x<X0+2)||b.k==='gr'&&(b.x-6>st.px||b.x>X0+FW-8)){b.k='gd';b.vx=0;b.vy*=1.3}
    if(b.c&&!dead){const dx=st.px+6.5-b.x-b.w/2,dy=st.py+4-b.y-3,q=Math.hypot(dx,dy);if(q<30&&q>1){b.x+=dx/q*2.6;b.y+=dy/q*2.6}}
    b.x+=b.vx;b.y+=b.vy;
    if(b.y>FH+4||b.x<X0-12||b.x>X0+FW+8)continue;
    if(!st.mode||dead){ne.push(b);continue}
    if(b.c){if(hit(st.px-2,st.py-2,17,12,b.x,b.y,b.w,b.h)){st.cash+=b.c;ev('cash',b.x+3,b.y,b.c);continue}}
    else if(hit(st.px+2.5,st.py+1.5,8,5,b.x+.5,b.y+.5,b.w-1,b.h-1)){if(!st.inv){hurt(S,b.dmg,b.x+1,b.y+2);st.inv=8}continue}
    ne.push(b);
  }
  st.eb=ne;
  /* tir : première salve immédiate, puis cadence fixe */
  if(st.lock>0)st.lock--;
  if(fire&&!dead&&st.lock<=0){shoot(S);st.lock=st.rapid?4:7}
  const nb=[];
  for(const b of st.pb){
    b.ox=b.x;b.oy=b.y;b.y+=b.vy;b.x+=b.vx;if(b.ty===2)b.vy-=.5*V;
    if(b.y+b.h<0||b.y>FH+20||b.x<X0-8||b.x>X0+FW+4)continue;
    let gone=false;
    for(let i=0;i<26;i++){
      const e=st.en[i];if(!e||e.h<=0||e.y<=0)continue;
      const ey=eY(e);
      if(!hit(b.x,b.y,b.w,b.h,e.x,ey,e.w,e.h))continue;
      gone=true;
      const tg=e.k==='mL'||e.k==='mR'?0:i,t=st.en[tg];
      if(!t)break;
      t.hp-=b.dmg;t.fl=3;if(t!==e)e.fl=3;
      ev('hit',b.x+b.w/2,Math.max(ey,b.y),b.k);
      if(t.hp<0)kill(S,tg);
      break;
    }
    if(!gone)nb.push(b);
  }
  st.pb=nb;
  if(dead){st.rest++;return}
  /* vague terminée : on laisse retomber les derniers crédits */
  if(!remaining(st)){
    st.rest++;
    const last=st.wave+1>=LEVELS.length,falling=st.eb.some(b=>b.c),shop=!last&&LEVELS[st.wave+1].sec!==LEVELS[st.wave].sec;
    if(st.rest>(falling?130:last?45:shop?28:10)){
      if(last){
        const b=st.bonus={base:st.score,time:st.tb,sh:st.sh*1000,cash:st.cash*10};
        st.score+=b.time+b.sh+b.cash;st.mode='won';
      }else if(shop&&st.cash>=50){st.eb=[];st.pb=[];st.mode='shop'}
      else startWave(S,st.wave+1);
    }
  }
}
/* reprise de la vague après une défaite : score divisé par deux, bouclier de départ */
function resumeWave(S){
  const st=S.st,k=st.chk,n=st.cont-1,L=lv(S);
  Object.assign(st,k,{score:Math.floor(k.score/2),sh:Math.max(k.sh,L.sh),cont:n,mode:'play',eb:[],pb:[],px:121,py:206,inv:30,lock:0,swp:0});
  startWave(S,st.wave);
}

/* ==================== affichage ==================== */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAU=Math.PI*2;
let cv=null,cx=null,K=2,cssW=0,cssH=0; /* K : pixels réels par pixel du jeu */
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

/* ---------- préférences (son, style), propres à ce jeu ---------- */
const PREF='casse-tete.phoenix';
let pref={son:1,retro:0};
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};

/* ---------- images d'origine (4 niveaux de gris, 3 pixels par caractère), extraites de sprites.asm ---------- */
const SPR={ship:'13.8.40m1D0t0VGrS7qDN1__T___tV_qDN1z3_mS',b_ult:'3.12.C___________',b_std:'3.9.C________',b_quad:'5.7.FpC_FpFpypyy',
b_pla:'5.11.30_F______________m',b_tri:'4.4.FF__F0',b_arch:'4.6.FF____yy',ball:'7.7.3y3PpPdvczcSsS3y0',
e1:'9.8.m03y0Ft0tr_NrLNDLS3Lm0_0',e2:'11.8.m00Fm03_py_________py_y00_000m',e8:'6.5.m3__rNDS3m',e5:'7.13.m0_0___rL-glLNrLzLVLNrL__y_y3y0',
e6:'7.7.y3_py_y3y3_py_y3m',ex:'9.7._0__p_F_y3_mF_y_p__0_',tri:'13.11.00m000C000Dm00DN003Lm03LN03LrS0rxN0rI5SrL5L____y',sw0:'16.10.t000D-mm33lSF3mtx3VSEzm__3VlzL_xt_LVz-mDV3lS0y0tx000Em',
sw1:'16.10.x000Ezmm33ViF3mxt3VSD-m__3lVzL_tx_LV-zmDT3Vi0y0xt000Dm',bo1:'17.14.m0000Fm0003_m000_____________LV_LVzLVrL_rLTLN_LLrLVzLNLL_zLTLVpzLrNy3____03___m0',bo2:'17.14._m00F__PcP__zPcN__sPcV__MPb__zcPd__rcPV__PcP__zPcN__sPcV__6Pa__m6P0_y06G0_00400m',bo3:'18.9.y0Fm0__0_y3yFpy_Fm3_mF_00_03y03_mF_0Fpy_Fm_0_y3yy0Fm0_',
supL:'17.11.m00003m0000Fm0000______-PcPcVsPcPc_cPcPdzcPcPlvcPcPFPcPcOF____G',supR:'16.11.00000m0000y0000______vcPcRzcPcP_cPcPlsPcPd-PcPc_PcPcVV____0',miss:'3.9.ppp___CCC',bomb:'3.5.C___C',
aim:'3.3.___',bub:'5.5.Fp0y3mC_0',arrow:'5.11.mFp__FmC0m30CF_FmC0',c50:'6.7.0mF_CmF_0pF_0m',
c100:'12.7.0m0mF_F_CmCmF_F_0p0pF_F_0m0m',c500:'12.7.0mFyF_CFCmC3F_C30pC3F_CF0mFy',gl:'6.5.03CCCmF0Fy',gr:'6.5.C0330p0F3_',
gd:'6.5.0m0mCp3y0m',e0_0:'7.7.F_F__mFy3_0___F_0',e0_1:'7.7.F_FF_mFC3_0Fp_FF0',e0_2:'7.7.FF3FFmFC3F0F3FFF0',
e0_3:'7.7.FF0CFmCC300F30FC0',e0_4:'7.7.CF00C0CC000F300C0',e0_5:'7.7.C000C00C000F000C0',wh0:'15.15.0___03___mFrPNy_LPL_zLPLVzLPLVzLPLV-ggglzLPLVzLPLVzLPLV_LPL_FrPNy3___m0___0',
e10_0:'11.11.00000000000mFmF3Lm_zN_mrSF0_0m00000000000',e3_0:'10.10.0m00Fy0DLmDLNpLLmrLSzLN0rN03_000m0',e4_0:'10.10.0m00Fy0F_mFr_prNmzLy_r_0__03_000m0',e7_0:'10.10.0m00Fy0F_mF__p__m__y___0__03_000m0',
es_0:'8.8.0003m0_m__m__m_m0y0000',wh1:'15.15.0___03___mFrLdy_LML_zLMLV-LMLVzgPLVzLgLVzLPgVzLbLlzLbLV_LbL_FsLNy3___m0___0',e10_1:'11.11.00C000C000y0FyC3Lm0DN00rS33_03m0030003000',e3_1:'10.10.0300Fy0DLmDLNFLLmrLVDLN0rN03_00C00',
e4_1:'10.10.0300Fy0FzmFr_FrNmzL_Fr_0__03_00C00',e7_1:'10.10.0300Fy0F_mF__F__m___F__0__03_00C00',es_1:'7.8.003F0FyF_p_yFy0ym00',wh2:'15.15.0___03___mFrLNy_bLM_zPLPVzMLbVzLcLVzLPLVzLcLVzMLbVzPLPV_bLM_FrLNy3___m0___0',
e10_2:'8.11.0_y0C00m0Fm3LmDN0rS0_00m0303_m',e3_2:'10.10.00C0Fy3DLmDLN3LLmrLSDLN0rNC3_03000',e4_2:'10.10.00C0Fy3F_mFr_3rNmzLyFr_0__C3_03000',e7_2:'10.10.00C0Fy3F_mF__3__m__yF__0__C3_03000',
es_2:'7.8.0C0F0FyF_p_yFy0y0C0',wh3:'15.15.0___03___mFsLNy_LbL_zLbLVzLbLlzLPgVzLgLVzgPLV-LMLVzLMLV_LML_FrLdy3___m0___0',e10_3:'11.11.0m00C003m00m_m03Lm0DN00rS00_mm00y003000m0',e3_3:'9.9.000C_p3LSDLNDLNDLNDLN3LSC_p',
e4_3:'9.9.000C_p3_yFr_FLVFLVFr_3_yC_p',e7_3:'9.9.000C_p3_yF__F__F__F__3_yC_p',es_3:'7.8.000FCFyF_p_yFyCy000',x0:'10.9.33m330mypC_0y0m0y3mCCpCm_y00mC',
x1:'10.9.33mF30mypFF3F_p_0yC_FpCm_y00yC',x2:'11.9.33m3pmF33CCF0FF03F3m3pCpCmFFm03mm',x3:'11.9.33m30mC0pC_Cm330030m33Cm30p33C3mm',x4:'11.9.33m300CmmCCC333000mm3CC330m00m3mm',
x5:'11.10.30m30m3000mm00CC0p00000030m0300mp0CC0',x6:'12.10.30m0m330000p30000000p00C0000C000003C0mC0',x7:'11.10.30m3000m0000000C000000m000000p00C03C0',X0:'12.11.0000000003003mp0F0m33y30C_C33mmm00m0300m0003',
X1:'12.12.000000C03300pmp0F0m30m30yyCp3mmy0003pCmm03030C00',X2:'15.13.0000000C0033000pmp00F0m3mym0pm0m0_0mCmm00m033pCmmC3330m0Cm0000m00',X3:'15.13.0C0m000C003330mpmp00F0m3p3330mym00p0p0mm0my0CpCmmm333330Cm0000mm0',X4:'16.13.0C0m0303000CCC30pmm033m00ymC0C33ym003000CC33000mp0ymp0mF0p00p00000m_00',
X5:'15.13.0C0m0m0C000330mmmm03000C3ym003000mmmm00C030mmp0m0330C3C0Cmm000m_0',X6:'15.14.0C0m0m0C000330mm0003000C00m003000mmmm0000000Cm000330C3C00mm000m300m003',X7:'17.14.03000300m0C000C00mm00000000CC0000C00C00C0000mC0000C00030030m0C00CC000003003000m0',X8:'16.14.00m00C0000C000C0m00000000000000000000mm000p000000000000000mC0000000300C0030'};
const TILE={star:["00000000000100001a00004000000000000000000000000000000000000000000000000000000000000000", "000000000g0000fe0009g0002gW000AW0000000000000000000000000000000000400006G0000G00000000", "0000000000000000000G0000000000000000000000000000000000100001a0040400000000000000000000", "0000000000000000000000000000000G000000000000000000000040000000000000000000000000000000"],edge:["LLW005LM001LLO00LLLW05LLM01LLM00LLM005LM001LM000LM0005M0001LO000LLW005LM001LLO00LLO000", "000bLG00bLK00bLL00bLLG0bLLK02LLL009LLG00bLK002LL0009LG000bK000bL000bLG00bLK00bLL002LLG", "LLW005LW001LW000LO0005M0001LW000LM0005LO001LLW00LLM005LM001LM000LLO005LLW01LLW00LLW000", "000bLG002LK0009L0002LG000bK0009L0009LG009LK009LL009LLG00bLK002LL002LLG02LLK009LL000bLG"],sm:'0302000003300220000100003020202203002202103323300222131003333030',em:'0323010301210101'};
const A64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const LCD=[[196,207,178],[139,151,126],[88,99,82],[28,34,27]];
const retroImg={};
function cells(s,n){const o=[];for(const ch of s){const v=A64.indexOf(ch);o.push(v>>4,(v>>2)&3,v&3)}return o.slice(0,n)}
function paint(w,h,c,opaque){
  const m=mkc(w,h),g=m.getContext('2d'),d=g.createImageData(w,h);
  c.forEach((v,i)=>{if(!v&&!opaque)return;const q=LCD[v];d.data.set([q[0],q[1],q[2],255],i*4)});
  g.putImageData(d,0,0);return m;
}
function retro(k){
  if(retroImg[k])return retroImg[k];
  const s=SPR[k];if(!s)return null;
  const [w,h,d]=s.split('.');return retroImg[k]=paint(+w,+h,cells(d,w*h));
}
let retroTiles=null;
function tiles(){
  if(!retroTiles)retroTiles={star:TILE.star.map(t=>paint(16,16,cells(t,256),true)),edge:TILE.edge.map(t=>paint(16,16,cells(t,256),true))};
  return retroTiles;
}

/* ---------- dessins modernes : tracés vectoriels centrés sur 0,0, en pixels du jeu ----------
   teintes : [clair, moyen, sombre, lueur] */
const HUE={
  ship:['#ffffff','#bcd3ff','#4a64b4','#6fb4ff'],
  e1:['#ffd0dc','#ff5c86','#8c1845','#ff3d74'],e2:['#fff0c2','#ffb02e','#8a4608','#ff9d1c'],e8:['#eeffc4','#a4e843','#386b10','#97f02c'],
  e5:['#d2fff4','#2fdcbd','#0b5f5c','#1ff0c8'],e3:['#dcf1ff','#54b2ff','#17468f','#3aa2ff'],e4:['#eee2ff','#a77cff','#43208f','#9560ff'],
  e7:['#ffe0c8','#ff6a3c','#7c160c','#ff4a1c'],e6:['#fffbc4','#f5dc3a','#7d6206','#ffe32c'],ex:['#ffe1ba','#ff9640','#86360a','#ff8420'],
  e0:['#e2fffb','#62e6e0','#126a7a','#3cf2f2'],e10:['#dcffe2','#50e07c','#0f6236','#36f070'],tri:['#ffdcfa','#ee66d8','#6c1868','#ff52e2'],
  sw:['#eaf0ff','#8fa4dc','#2c3a78','#6f8cff'],wh:['#fff0dc','#d8a878','#5a3a28','#ff9a4c'],
  bo1:['#ffd6d6','#e0485c','#5a0f26','#ff3a58'],bo2:['#e6dcff','#8468e0','#2a1a68','#8a5cff'],bo3:['#fff0c0','#f0a430','#6e3206','#ffae2c'],
  sup:['#d8f6ff','#4c9cc4','#123a5a','#38c4ff'],es:['#ffe4d0','#ff8250','#8c2410','#ff5a28']
};
const half=(g,p)=>{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))g.lineTo(q[0],q[1]);for(const q of p.slice().reverse())g.lineTo(-q[0],q[1]);g.closePath()};
const poly=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
const vgrad=(g,y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const rgrad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
/* coque : dégradé, filet clair */
function hull(g,H,y0,y1){g.fillStyle=vgrad(g,y0,y1,H[0],H[1],H[2]);g.fill();g.lineWidth=.45;g.lineJoin='round';g.strokeStyle=H[0];g.stroke()}
function plate(g,H,y0,y1){g.fillStyle=vgrad(g,y0,y1,H[1],H[2]);g.fill();g.lineWidth=.35;g.strokeStyle=H[1];g.stroke()}
function eye(g,x,y,r,H){g.fillStyle='#0b0d1c';disc(g,x,y,r*1.35);g.fill();g.fillStyle=rgrad(g,x,y,r,'#ffffff',H[0],H[3]);disc(g,x,y,r);g.fill()}
function blades(g,H,n,r0,r1,w){for(let i=0;i<n;i++){g.save();g.rotate(i*TAU/n);g.beginPath();g.moveTo(-w,-r0);g.quadraticCurveTo(-w*.2,-r1*.8,w*1.2,-r1);g.quadraticCurveTo(w*1.1,-r0*1.2,w,-r0);g.closePath();plate(g,H,-r1,0);g.restore()}}
const ART={
  ship:[17,14,(g,H)=>{
    half(g,[[0,-1],[2,1],[5.2,1.6],[5.2,-3.6],[6.6,-3.6],[7.1,1],[7.1,5.2],[5,4.4],[2.4,4.9],[0,4.4]]);hull(g,H,-4,6);
    half(g,[[0,-6.6],[1.1,-4.2],[1.9,.6],[1.6,4.8],[0,5.4]]);g.fillStyle=vgrad(g,-6,5,'#ffffff','#e4edff','#7d97da');g.fill();
    g.fillStyle=vgrad(g,-3.4,1.2,'#8ff4ff','#1383e6');g.beginPath();g.ellipse(0,-1.1,.95,2.2,0,0,TAU);g.fill();
    g.fillStyle='#ff5a7a';g.fillRect(-6.4,-3.6,.9,2);g.fillRect(5.5,-3.6,.9,2);
  }],
  e1:[11,10,(g,H)=>{half(g,[[0,-1.4],[1.9,-1.6],[3,-4.6],[4.6,-4.4],[5,-1],[4.2,1.8],[2,3.9],[0,4.6]]);hull(g,H,-5,5);half(g,[[0,-.2],[1.6,-.3],[2.4,1],[0,3]]);g.fillStyle=H[2];g.fill();eye(g,0,.9,1,H)}],
  e2:[13,10,(g,H)=>{half(g,[[0,-1],[2.4,-1.1],[4.2,-4.4],[6,-4.4],[5.3,0],[6,4.4],[4.2,4.4],[2.4,1.7],[0,1.6]]);hull(g,H,-5,5);half(g,[[0,-2.8],[1.7,-1.9],[2.3,.2],[1.5,2.4],[0,3.1]]);plate(g,H,-3,3);eye(g,0,.2,1.05,H)}],
  e8:[9,9,(g,H)=>{half(g,[[0,-1],[2,-1.3],[2.9,-3.6],[4,-3],[3.7,.4],[1.6,3],[0,3.9]]);hull(g,H,-4,4);eye(g,0,.6,.85,H)}],
  e5:[9,15,(g,H)=>{half(g,[[0,-4.4],[1.7,-4.6],[2.6,-7],[3.8,-6.6],[3.9,3.4],[2,6.6],[0,7]]);hull(g,H,-7,7);g.fillStyle=H[2];g.fillRect(-2.3,-3,4.6,1);g.fillStyle=vgrad(g,-1,3.6,H[0],H[3]);g.fillRect(-2,-1,1.4,4.4);g.fillRect(.6,-1,1.4,4.4)}],
  e3:[13,13,(g,H)=>{blades(g,H,4,3,6.2,1.3);disc(g,0,0,4.1);hull(g,H,-4,4);g.fillStyle=rgrad(g,-.8,-.9,3.2,'#ffffff',H[1],H[2]);disc(g,0,0,2.8);g.fill()}],
  e4:[13,13,(g,H)=>{blades(g,H,4,3,6.4,1.5);disc(g,0,0,4.5);hull(g,H,-4.5,4.5);g.fillStyle='#120a2c';disc(g,0,0,2.7);g.fill();g.fillStyle=rgrad(g,0,0,1.8,'#fff',H[0],H[3]);disc(g,0,0,1.6);g.fill()}],
  e7:[14,14,(g,H)=>{blades(g,H,6,3.4,6.6,1.2);disc(g,0,0,4.7);hull(g,['#ffb08a','#a02a18','#3c0808',H[3]],-5,5);g.fillStyle=rgrad(g,0,0,2.9,'#fff6d8','#ffb02e','#ff4a1c');disc(g,0,0,2.4);g.fill()}],
  es:[10,10,(g,H)=>{blades(g,H,4,1.8,4.6,1.3);g.fillStyle=rgrad(g,0,0,2.4,'#fff',H[1],H[2]);disc(g,0,0,2.3);g.fill()}],
  e6:[10,10,(g,H)=>{for(const a of[.785,-.785]){g.save();g.rotate(a);g.beginPath();g.roundRect(-1.25,-4.9,2.5,9.8,1);hull(g,H,-5,5);g.restore()}eye(g,0,0,1.15,H)}],
  ex:[12,10,(g,H)=>{for(const a of[.95,-.95]){g.save();g.rotate(a);g.beginPath();g.roundRect(-1.4,-5.5,2.8,11,1);hull(g,H,-5,5);g.restore()}eye(g,0,0,1.3,H)}],
  e0:[10,10,(g,H)=>{g.beginPath();g.roundRect(-3.8,-3.8,7.6,7.6,2);g.roundRect(-1.6,-1.6,3.2,3.2,.7);g.fillStyle=vgrad(g,-4,4,H[0],H[1],H[2]);g.fill('evenodd');g.lineWidth=.4;g.strokeStyle=H[0];g.stroke();g.fillStyle=H[3];g.globalAlpha=.55;g.fillRect(-1.2,-1.2,2.4,2.4);g.globalAlpha=1}],
  e10:[14,14,(g,H)=>{g.beginPath();g.rect(-5,-.75,10,1.5);plate(g,H,-1,1);for(const s of[-1,1]){g.beginPath();g.roundRect(s*5.4-.8,-3,1.6,6,.6);hull(g,H,-3,3)}disc(g,0,0,2.7);hull(g,H,-3,3);eye(g,0,0,1,H)}],
  tri:[16,14,(g,H)=>{half(g,[[0,-6],[1,-5.4],[6.8,4.2],[6.3,5.4],[0,5.4]]);hull(g,H,-6,6);half(g,[[0,-3],[4,3.6],[0,3.6]]);g.fillStyle=H[2];g.fill();eye(g,0,1.4,1.35,H)}],
  sw:[19,13,(g,H)=>{g.beginPath();g.rect(-7,-.8,14,1.9);plate(g,H,-1,1.4);for(const s of[-1,1]){poly(g,[[s*6.2,-5.4],[s*8,-4.6],[s*8.4,0],[s*8,4.6],[s*6.2,5.4]]);hull(g,H,-5,5);g.fillStyle=H[3];g.fillRect(s*7-.35,-3,.7,6)}half(g,[[0,-2.6],[1.6,-2.4],[2.7,-4.4],[3.4,-1.6],[2.6,1.8],[0,3.8]]);hull(g,H,-4,4);eye(g,0,.2,1.2,['#fff','#fff','','#ff5a7a'])}],
  wh:[18,18,(g,H)=>{disc(g,0,0,7.6);g.fillStyle='#1a1420';g.fill();g.lineWidth=2.2;g.strokeStyle=vgrad(g,-7.6,7.6,H[0],H[1],H[2]);disc(g,0,0,6.6);g.stroke();g.lineWidth=1.1;g.strokeStyle=H[1];for(let i=0;i<4;i++){g.save();g.rotate(i*TAU/4);g.beginPath();g.moveTo(0,-1.5);g.lineTo(0,-5.8);g.stroke();g.fillStyle=H[3];disc(g,0,-6.6,.7);g.fill();g.restore()}eye(g,0,0,1.8,H)}],
  bo1:[21,18,(g,H)=>{half(g,[[0,-3.6],[5,-3.6],[7,-7.4],[8.8,-7.2],[9,2.4],[7,6],[3.6,7.4],[0,7.4]]);hull(g,H,-7,8);half(g,[[.7,-1.6],[6.2,-1.6],[6.6,2.6],[4.6,5.2],[.7,5.4]]);g.save();g.beginPath();poly(g,[[.8,-1],[6.4,-1.8],[6.8,2.4],[4.8,5],[.8,5.2]]);g.fillStyle=vgrad(g,-2,5,'#ffe9c2',H[3],H[2]);g.fill();poly(g,[[-.8,-1],[-6.4,-1.8],[-6.8,2.4],[-4.8,5],[-.8,5.2]]);g.fill();g.restore();half(g,[[0,-3],[2,-3],[1,1],[0,2]]);g.fillStyle=H[2];g.fill()}],
  bo2:[21,18,(g,H)=>{half(g,[[0,-5.6],[4.6,-5.6],[4.4,3],[0,7.2]]);g.fillStyle=vgrad(g,-6,7,H[2],H[3],'#ffffff');g.fill();g.lineWidth=.4;g.strokeStyle=H[0];for(let y=-4;y<5;y+=2){g.globalAlpha=.55;g.beginPath();g.moveTo(-3.8,y);g.lineTo(0,y+1.6);g.lineTo(3.8,y);g.stroke()}g.globalAlpha=1;for(const s of[-1,1]){poly(g,[[s*4.2,-7],[s*8.8,-7],[s*8.8,4.6],[s*7,7.2],[s*6.2,5],[s*4.2,3]]);hull(g,H,-7,7);g.fillStyle=H[3];g.fillRect(s*6.6-.5,-4.6,1,6)}}],
  bo3:[22,13,(g,H)=>{for(const x of[-4.6,4.6])for(const a of[.95,-.95]){g.save();g.translate(x,0);g.rotate(a);g.beginPath();g.roundRect(-1.5,-5.9,3,11.8,1);hull(g,H,-6,6);g.restore()}for(const x of[-4.6,4.6])eye(g,x,0,1.6,H);eye(g,0,0,1,H)}],
  supL:[21,15,(g,H)=>{poly(g,[[-8.9,-5.8],[-6.8,-4.6],[-5.4,-2.6],[8.5,-2.6],[8.5,5.4],[-6.4,5.4],[-8.3,3.4]]);hull(g,H,-6,6);g.fillStyle=H[2];g.fillRect(-4.6,-.8,13.1,4.4);g.fillStyle=H[3];for(let x=-3.6;x<8;x+=3)g.fillRect(x,.2,1.8,2.4)}],
  supR:[21,15,(g,H)=>{poly(g,[[8.9,-5.8],[6.8,-4.6],[5.4,-2.6],[-8.5,-2.6],[-8.5,5.4],[6.4,5.4],[8.3,3.4]]);hull(g,H,-6,6);g.fillStyle=H[2];g.fillRect(-8.5,-.8,13.1,4.4);g.fillStyle=H[3];for(let x=-7.4;x<4;x+=3)g.fillRect(x,.2,1.8,2.4)}],
  /* tirs du joueur */
  b_std:[7,14,g=>bolt(g,1.5,10,'#7fe9ff','#1aa7ff')],b_tri:[8,8,g=>bolt(g,1.7,5.5,'#c4f4ff','#2fc4ff')],b_quad:[8,11,g=>bolt(g,1.8,7.5,'#d5e4ff','#5478ff')],
  b_pla:[10,16,g=>bolt(g,2.5,11,'#f0c8ff','#c04bff')],b_arch:[9,13,g=>bolt(g,2,8,'#fff0b8','#ffb51c')],b_ult:[10,15,g=>bolt(g,2.4,10.5,'#d8fff6','#22e0c0')],
  ballp:[12,12,g=>orb(g,3.6,'#d4f0ff','#2f9dff')],
  /* tirs ennemis : cœur blanc, halo chaud, toujours lisibles sur le fond */
  aim:[8,8,g=>orb(g,1.9,'#ffb3c4','#ff2f5e')],bub:[10,10,g=>orb(g,2.7,'#ffc4f2','#e83cc8')],ball:[13,13,g=>orb(g,3.8,'#ffd2a8','#ff5a1f')],
  bomb:[8,10,g=>bolt(g,1.7,5.5,'#ffc2cf','#ff3a5e')],miss:[8,14,g=>bolt(g,1.5,9.5,'#ffdca8','#ff7a1f')],arrow:[10,15,g=>{bolt(g,1.3,11,'#ffd0a8','#ff6a1f');poly(g,[[-2.6,1.5],[0,6],[2.6,1.5],[0,3]]);g.fillStyle='#fff1e0';g.fill()}],
  gd:[9,9,g=>{poly(g,[[-2.6,-1],[0,3.2],[2.6,-1],[0,.3]]);g.shadowColor='#ff3a7a';g.shadowBlur=2.8*K;g.fillStyle='#ffc4dc';g.fill();g.fill()}],
  c50:[13,13,g=>coin(g,4.2,'$')],c100:[18,13,g=>{g.save();g.translate(2.6,0);coin(g,4.2,'');g.restore();g.save();g.translate(-2.4,0);coin(g,4.4,'$');g.restore()}],
  c500:[17,17,g=>{coin(g,6,'D',['#e9f7ff','#8fd8ff','#2b6fc0'])}]
};
function bolt(g,w,h,a,b){g.shadowColor=b;g.shadowBlur=3*K;g.fillStyle=b;g.beginPath();g.roundRect(-w,-h/2,w*2,h,w);g.fill();g.fill();g.shadowBlur=0;g.fillStyle=vgrad(g,-h/2,h/2,'#ffffff',a,b);g.beginPath();g.roundRect(-w*.62,-h/2+.6,w*1.24,h-1.2,w*.6);g.fill()}
function orb(g,r,a,b){g.shadowColor=b;g.shadowBlur=2.6*K;g.fillStyle=b;disc(g,0,0,r);g.fill();g.fill();g.shadowBlur=0;g.fillStyle=rgrad(g,0,0,r*.85,'#ffffff','#ffffff',a);disc(g,0,0,r*.68);g.fill()}
function coin(g,r,t,c){c=c||['#fff6c4','#ffc72e','#a8660a'];g.shadowColor=c[1];g.shadowBlur=2.4*K;g.fillStyle=c[2];disc(g,0,0,r);g.fill();g.shadowBlur=0;g.fillStyle=vgrad(g,-r,r,c[0],c[1]);disc(g,0,0,r*.86);g.fill();if(t){g.fillStyle=c[2];g.font=`600 ${r*1.5}px Outfit,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,r*.1)}}
const HK={supL:'sup',supR:'sup'};
let sprites={};
/* image d'un dessin à l'échelle courante ; white : silhouette blanche (touché) */
function sprite(k,white){
  const id=white?k+'!':k;if(sprites[id])return sprites[id];
  const a=ART[k];if(!a)return null;
  const pad=5,w=a[0]+pad*2,h=a[1]+pad*2,m=mkc(w*K,h*K),g=m.getContext('2d');
  if(white){g.drawImage(sprite(k).m,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,m.width,m.height)}
  else{
    const H=HUE[HK[k]||k];
    if(H){/* lueur sous la coque */
      const b=mkc(w*K,h*K),q=b.getContext('2d');q.translate(b.width/2,b.height/2);q.scale(K,K);a[2](q,H);
      g.shadowColor=H[3];g.shadowBlur=3.2*K;g.globalAlpha=.85;g.drawImage(b,0,0);g.shadowBlur=0;g.globalAlpha=1;g.clearRect(0,0,0,0);g.drawImage(b,0,0);
    }else{g.translate(m.width/2,m.height/2);g.scale(K,K);a[2](g)}
  }
  return sprites[id]={m,w,h};
}

/* ---------- fond : dégradé et nébuleuse par secteur, trois plans d'étoiles, parois qui défilent ---------- */
const SKY=[[228,262],[262,300],[200,230],[168,200],[286,330],[250,214],[14,340],[330,280],[210,184],[28,8],[150,178],[190,250],[350,14]];
let bgC=null,bgSec=-1,wallC=null,stars=null;
function seeded(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
function makeBg(sec){
  const q=.5,m=mkc(FW*q*2,FH*q*2),g=m.getContext('2d'),[a,b]=SKY[sec%SKY.length],r=seeded(sec*97+11);
  g.scale(q*2,q*2);
  g.fillStyle=vgrad(g,0,FH,`hsl(${a} 55% 9%)`,`hsl(${b} 50% 6%)`,'#04050c');g.fillRect(0,0,FW,FH);
  g.globalCompositeOperation='lighter';
  for(let i=0;i<9;i++){const x=r()*FW,y=r()*FH*.95,R=34+r()*62;g.fillStyle=rgrad(g,x,y,R,`hsl(${i&1?a:b} 75% ${12+r()*8}% / .5)`,`hsl(${i&1?a:b} 75% 10% / 0)`);g.fillRect(0,0,FW,FH)}
  bgC=m;bgSec=sec;
  /* parois */
  const H=256;wallC=mkc(14*K,H*K);const w=wallC.getContext('2d');w.scale(K,K);
  const pts=[];for(let y=0;y<H;y+=16)pts.push([5+r()*6.5,y+r()*9]);
  const shape=(o,f)=>{w.beginPath();w.moveTo(-1,-20);for(let k=-1;k<=1;k++)for(const [x,y] of pts)w.lineTo(Math.max(.6,x-o),y+k*H);w.lineTo(-1,H+20);w.closePath();w.fillStyle=f;w.fill()};
  const lg=w.createLinearGradient(0,0,12,0);lg.addColorStop(0,`hsl(${a} 30% 7%)`);lg.addColorStop(1,`hsl(${a} 38% 27%)`);
  shape(0,lg);w.lineWidth=.6;w.strokeStyle=`hsl(${b} 80% 62% / .75)`;w.stroke();
  shape(3.4,`hsl(${a} 34% 12% / .85)`);
  w.lineWidth=.35;w.strokeStyle=`hsl(${a} 45% 34% / .7)`;for(let i=1;i<pts.length;i+=2){w.beginPath();w.moveTo(0,pts[i][1]-6);w.lineTo(pts[i][0]-1,pts[i][1]);w.stroke()}
}
function makeStars(){const r=seeded(4242);stars=[];for(let i=0;i<78;i++){const z=i<44?0:i<68?1:2;stars.push([r()*FW,r()*FH,z,.35+r()*.65])}}

/* ---------- effets ---------- */
let parts=[],rings=[],floats=[],shake=0,red=0,banner=null,scroll=0,muzzle=0,retroBoom=[];
const COL={b_std:'#7fe9ff',b_tri:'#bff0ff',b_quad:'#a8c0ff',b_pla:'#e0a0ff',b_arch:'#ffd76a',b_ult:'#9ffbe6',ball:'#a8dcff'};
function resetFx(){parts=[];rings=[];floats=[];retroBoom=[];shake=red=muzzle=0;EV.length=0}
function burst(x,y,n,sp,col,life){for(let i=0;i<n&&parts.length<420;i++){const a=Math.random()*TAU,v=sp*(.25+Math.random()*.75);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:life*(.5+Math.random()*.5),c:col[i%col.length],r:.5+Math.random()*1.1})}}
function events(S){
  for(const e of EV){
    const [n,x,y]=e;
    if(n==='hit')burst(x,y,3,45,[COL[e[3]]||'#fff','#fff'],.22);
    else if(n==='boom'){const H=HUE[HK[e[3]]||e[3]]||HUE.e7;burst(x,y,e[4]?26:15,e[4]?95:75,['#fff',H[0],H[1],'#ffcf7a'],.55);rings.push({x,y,l:0,m:.35,r:e[4]?16:10,c:H[1]});retroBoom.push({x,y,l:0,big:e[4]});if(e[4])shake=Math.max(shake,1.2)}
    else if(n==='bang'){const H=HUE[HK[e[3]]||e[3]]||HUE.bo1;burst(x,y,70,150,['#fff',H[0],H[1],'#ffcf7a','#ff8a3c'],1);for(const [r,m] of[[30,.5],[52,.75]])rings.push({x,y,l:0,m,r,c:H[0]});retroBoom.push({x,y,l:0,big:1});shake=5}
    else if(n==='pts')floats.push({x,y,l:0,t:'+'+nf(e[3]),c:'#ffe9a8'});
    else if(n==='cash'){floats.push({x,y,l:0,t:'+$'+e[3],c:'#ffd24a'});burst(x,y,8,40,['#fff3b0','#ffc72e'],.35)}
    else if(n==='hurt'){burst(x,y,12,70,['#fff','#ff5a7a','#ffb0c0'],.4);shake=Math.max(shake,2.6);red=1}
    else if(n==='die'){burst(x,y,110,170,['#fff','#8ff4ff','#ffcf7a','#ff7a3c'],1.3);for(const [r,m] of[[26,.4],[60,.8],[95,1.2]])rings.push({x,y,l:0,m,r,c:'#cfe9ff'});retroBoom.push({x,y,l:0,big:1});shake=7}
    else if(n==='shot')muzzle=1;
    else if(n==='wave'){const L=LEVELS[x];banner={l:0,a:L.i===0?`Secteur ${L.sec+1}`:'',b:x===LEVELS.length-1?'Vaisseau amiral':`Vague ${L.i+1} sur ${L.n}`};subtitle(S)}
    sound(n,e);
  }
  EV.length=0;
}
function stepFx(dt){
  for(const p of parts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2.4*dt;p.vy*=1-2.4*dt}
  parts=parts.filter(p=>p.l<p.m);
  for(const a of[rings,floats,retroBoom])for(const p of a)p.l+=dt;
  rings=rings.filter(p=>p.l<p.m);floats=floats.filter(p=>p.l<.9);retroBoom=retroBoom.filter(p=>p.l<(p.big?.54:.48));
  shake=Math.max(0,shake-dt*11);red=Math.max(0,red-dt*3.2);muzzle=Math.max(0,muzzle-dt*14);
  if(banner&&(banner.l+=dt)>1.9)banner=null;
}

/* ---------- sons de synthèse (créés au premier toucher) ---------- */
let ac=null,mast=null,nz=null;const lastS={};
function audio(){
  if(!pref.son)return;
  try{
    if(!ac){
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      ac=new C();mast=ac.createGain();mast.gain.value=.5;const c=ac.createDynamicsCompressor();mast.connect(c);c.connect(ac.destination);
      nz=ac.createBuffer(1,ac.sampleRate*.9|0,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
function tone(type,f0,f1,t,v,at){
  const T=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);o.connect(g);g.connect(mast);o.start(T);o.stop(T+t+.02);
}
function noise(f0,f1,t,v){
  const T=ac.currentTime,s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;l.type='lowpass';
  l.frequency.setValueAtTime(f0,T);l.frequency.exponentialRampToValueAtTime(f1,T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);s.connect(l);l.connect(g);g.connect(mast);s.start(T);s.stop(T+t+.02);
}
function sound(n,e){
  if(!pref.son||!ac||ac.state!=='running')return;
  const now=ac.currentTime,gap={shot:.05,hit:.05,boom:.045,eshot:.08}[n]||0;
  if(now-(lastS[n]||-1)<gap)return;lastS[n]=now;
  try{switch(n){
    case 'shot':{const w=e[3];if(w<4)tone('square',880+w*60,260,.07,.045);else if(w===5)tone('sine',300,900,.14,.08);else tone('sawtooth',w>6?520:620,120,.11,.05);break}
    case 'hit':tone('triangle',1500,700,.035,.05);break;
    case 'boom':noise(3200,220,e[4]?.38:.24,.24);tone('triangle',e[4]?180:260,50,.22,.16);break;
    case 'bang':noise(4200,90,.85,.5);tone('sine',150,30,.8,.45);break;
    case 'die':noise(3000,60,.88,.55);tone('sawtooth',420,35,.9,.2);break;
    case 'hurt':tone('sawtooth',210,70,.2,.2);noise(900,200,.15,.2);break;
    case 'cash':tone('sine',988,988,.08,.14);tone('sine',1319,1319,.16,.14,.07);break;
    case 'wave':tone('triangle',392,392,.12,.1);tone('triangle',587,587,.2,.1,.11);break;
    case 'buy':tone('sine',660,660,.09,.14);tone('sine',990,990,.2,.14,.08);break;
    case 'win':[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.3,.16,i*.13));break;
  }}catch(_){}
}

/* ---------- dessin d'une image ---------- */
const FONT='Outfit,system-ui,sans-serif';
const lerp=(a,b,t)=>a+(b-a)*t;
function put(k,x,y,rot,white,al){const s=sprite(k,white);if(!s)return;if(al!==undefined)cx.globalAlpha=al;if(rot){cx.save();cx.translate(x,y);cx.rotate(rot);cx.drawImage(s.m,-s.w/2,-s.h/2,s.w,s.h);cx.restore()}else cx.drawImage(s.m,x-s.w/2,y-s.h/2,s.w,s.h);if(al!==undefined)cx.globalAlpha=1}
function text(t,x,y,sz,col,al,w){cx.font=`${w||600} ${sz}px ${FONT}`;cx.textAlign=al||'left';cx.textBaseline='alphabetic';cx.fillStyle=col;cx.fillText(t,x,y)}
const SPIN={e3:.16,e4:.18,e7:.2,es:.26,e10:.12,wh:.14};
function drawModern(S,f,t){
  const st=S.st,sec=st.wave>=0?LEVELS[st.wave].sec:0;
  if(bgSec!==sec||!bgC)makeBg(sec);if(!stars)makeStars();
  cx.setTransform(K,0,0,K,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
  cx.imageSmoothingEnabled=true;
  cx.drawImage(bgC,0,0,FW,FH+1); /* +1 : la dernière ligne de pixels peut être partielle */
  if(shake>0&&!RM)cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  for(const [x,y,z,a] of stars){const v=[7,17,38][z],yy=(y+scroll*v)%FH,h=[.7,1,2.6][z],w=[.6,.8,.8][z];cx.globalAlpha=a*[.55,.75,.7][z];cx.fillStyle=z===2?'#cfe4ff':'#ffffff';cx.fillRect(x,yy,w,h)}
  cx.globalAlpha=1;
  const wy=(scroll*30)%256;
  for(const o of[wy-256,wy]){if(o<FH)cx.drawImage(wallC,0,o,14,256);cx.save();cx.translate(FW,0);cx.scale(-1,1);const p=o+100;for(const q of[p-256,p,p+256])if(q<FH&&q>-256)cx.drawImage(wallC,0,q,14,256);cx.restore()}
  cx.save();cx.translate(-X0,0);
  /* crédits */
  for(const b of st.eb)if(b.c)put(b.k,lerp(b.ox,b.x,f)+b.w/2,lerp(b.oy,b.y,f)+3.5+Math.sin(t*5+b.x)*.6);
  /* ennemis */
  for(let i=0;i<26;i++){
    const e=st.en[i];if(!e||e.k==='fk'||e.x<-100)continue;
    const x=lerp(e.ox,e.x,f)+(e.w||17)/2,y=lerp(e.oy,eY(e),f)+(e.h>0?e.h:14)/2;
    if(y<-12)continue;
    const k=e.spr,rot=SPIN[k]?t*SPIN[k]*33*(i&1?1:-1):e.t==='form'?0:k==='e1'||k==='e8'||k==='e2'?clamp((e.x-e.ox)*-.12,-.3,.3):0;
    if(e.t==='opIn'){const q=1-e.tm/10;cx.save();cx.translate(x,y);cx.scale(1,.15+q*.85);cx.translate(-x,-y);put(k,x,y,0,true,.3+.5*q);cx.restore();continue}
    put(k,x,y,rot);
    if(e.fl>0)put(k,x,y,rot,true,.3+.18*e.fl);
    if(e.mx>=40&&e.hp<e.mx&&e.k!=='mL'&&e.k!=='mR'){const w=e.w+4,q=clamp(e.hp/e.mx,0,1);cx.fillStyle='rgba(6,8,20,.7)';cx.fillRect(x-w/2-.4,y-e.h/2-4.2,w+.8,2);cx.fillStyle=q>.5?'#7dffb0':q>.25?'#ffd24a':'#ff5a6e';cx.fillRect(x-w/2,y-e.h/2-3.8,w*q,1.2)}
  }
  /* tirs du joueur */
  for(const b of st.pb){const k=b.k==='ball'?'ballp':b.k;put(k,lerp(b.ox,b.x,f)+b.w/2,lerp(b.oy,b.y,f)+b.h/2,b.vx?Math.atan2(b.vx,-b.vy):b.ty===2&&b.vy>0?Math.PI:0)}
  /* vaisseau */
  if(st.mode!=='dead'){
    const x=st.px+6.5,y=st.py+4,bank=clamp(vxs*.02,-.22,.22),fl=.75+Math.random()*.5;
    cx.save();cx.translate(x,y);cx.rotate(bank);
    cx.globalCompositeOperation='lighter';
    for(const q of[-3.4,3.4]){cx.fillStyle=vgrad(cx,4,4+7*fl,'rgba(190,240,255,.95)','rgba(40,120,255,0)');cx.beginPath();cx.moveTo(q-1.1,4.2);cx.lineTo(q+1.1,4.2);cx.lineTo(q,4+7*fl);cx.fill()}
    if(muzzle>0){cx.fillStyle=rgrad(cx,0,-6,5,`rgba(190,240,255,${.7*muzzle})`,'rgba(80,160,255,0)');cx.fillRect(-6,-12,12,12)}
    cx.globalCompositeOperation='source-over';
    put('ship',0,0,0,false,st.inv>0&&(st.cyc>>1)&1?.45:1);
    if(red>.05){const s=cx.createRadialGradient(0,0,6,0,0,12);s.addColorStop(0,'rgba(110,200,255,0)');s.addColorStop(.8,`rgba(150,215,255,${red*.6})`);s.addColorStop(1,'rgba(110,200,255,0)');cx.fillStyle=s;cx.fillRect(-13,-13,26,26)}
    cx.restore();
  }
  /* tirs ennemis, par-dessus tout le reste */
  for(const b of st.eb)if(!b.c){const x=lerp(b.ox,b.x,f)+b.w/2,y=lerp(b.oy,b.y,f)+b.h/2,g=b.k==='gl'||b.k==='gr';put(g?'gd':b.k,x,y,g?(b.k==='gl'?.785:-.785):0)}
  cx.globalCompositeOperation='lighter';
  for(const p of parts){const q=1-p.l/p.m;cx.globalAlpha=q;cx.fillStyle=p.c;const r=p.r*(.4+q*.6);cx.fillRect(p.x-r/2,p.y-r/2,r,r)}
  for(const p of rings){const q=p.l/p.m;cx.globalAlpha=(1-q)*.8;cx.strokeStyle=p.c;cx.lineWidth=2.2*(1-q)+.2;disc(cx,p.x,p.y,p.r*(1-(1-q)*(1-q)));cx.stroke()}
  cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
  for(const p of floats){cx.globalAlpha=clamp((.9-p.l)*3,0,1);text(p.t,clamp(p.x,X0+16,X0+FW-16),p.y-6-p.l*14,6.4,p.c,'center')}
  cx.globalAlpha=1;cx.restore();
  cx.setTransform(K,0,0,K,0,0);
  if(red>0){const g=cx.createRadialGradient(FW/2,FH/2,70,FW/2,FH/2,150);g.addColorStop(0,'rgba(255,30,70,0)');g.addColorStop(1,`rgba(255,30,70,${red*.42})`);cx.fillStyle=g;cx.fillRect(0,0,FW,FH)}
  hud(st);
}
function hud(st){
  cx.fillStyle=vgrad(cx,0,20,'rgba(3,4,12,.82)','rgba(3,4,12,0)');cx.fillRect(0,0,FW,20);
  text(nf(st.score),5,10.6,8.4,'#fff');
  text('$'+nf(st.cash),FW-5,10.6,8.4,'#ffd24a','right');
  /* bouclier : une graduation pour 5 points */
  const w=44,x=FW/2-w/2+4,q=clamp(st.sh/SHMAX,0,1),low=st.sh<=5,c=low?'#ff5a6e':st.sh<=12?'#ffc14a':'#62d8ff';
  cx.fillStyle='rgba(255,255,255,.16)';cx.beginPath();cx.roundRect(x,6,w,3.6,1.8);cx.fill();
  if(q>0){cx.fillStyle=c;cx.beginPath();cx.roundRect(x,6,Math.max(2.4,w*q),3.6,1.8);cx.fill()}
  text(String(st.sh),x-2.5,10.4,7,low?'#ff8a98':'#dff4ff','right');
}
function overlayText(a,b,dark){
  const y=FH*.45;
  if(!dark){cx.fillStyle=vgrad(cx,y-26,y+24,'rgba(4,6,18,0)','rgba(4,6,18,.72)','rgba(4,6,18,0)');cx.fillRect(0,y-26,FW,50)}
  if(a)text(a,FW/2,y-1,15,dark||'#fff','center');
  if(b)text(b,FW/2,a?y+10:y+3,8,dark||'#bcd6ff','center',500);
}
/* style TI-89 : images et décor d'origine sur un écran à cristaux liquides de 160 × 246 points */
let lcd=null;
function drawRetro(S,f,t){
  const st=S.st;if(!lcd)lcd=mkc(FW,FH);
  const g=lcd.getContext('2d'),T=tiles(),R=Math.round;
  const sy=127-(Math.floor(scroll*16)&127),ey=127-(Math.floor(scroll*30)&127);
  for(let c=0;c<10;c++){const edge=c===0||c===9,y0=edge?ey:sy;for(let r=0;r<=16;r++){const row=((y0>>4)+r)&7,k=edge?+TILE.em[row*2+(c?1:0)]:+TILE.sm[row*8+c-1];g.drawImage((edge?T.edge:T.star)[k],c*16,r*16-(y0&15))}}
  const pt=(k,x,y)=>{const m=retro(k);if(m)g.drawImage(m,R(x)-X0,R(y))};
  const an=(st.cyc>>2)&3;
  for(const e of st.en){
    if(!e||e.k==='fk'||e.x<-100)continue;
    const k=e.spr,n=['e10','e3','e4','e7','es','wh'].includes(k)?k==='wh'?'wh'+(st.cyc&3):k+'_'+an:k==='sw'?'sw'+((st.cyc>>1)&1):k==='e0'?'e0_'+(e.t==='opIn'?clamp(e.tm>>1,0,5):0):k;
    pt(n,lerp(e.ox,e.x,f),lerp(e.oy,eY(e),f));
  }
  for(const b of st.eb)pt(b.k,lerp(b.ox,b.x,f),lerp(b.oy,b.y,f));
  for(const b of st.pb)pt(b.k,lerp(b.ox,b.x,f),lerp(b.oy,b.y,f));
  for(const p of retroBoom)pt(p.big?'X'+Math.min(8,p.l/.06|0):'x'+Math.min(7,p.l/.06|0),p.x-6,p.y-6);
  if(st.mode!=='dead'&&!(st.inv>0&&(st.cyc>>1)&1))pt('ship',st.px,st.py);
  g.fillStyle='rgb(196,207,178)';g.fillRect(0,0,FW,12);g.fillStyle='rgb(28,34,27)';g.fillRect(0,12,FW,1);
  cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.imageSmoothingEnabled=false;
  cx.drawImage(lcd,0,0,cv.width,cv.height);
  if(K>=3){cx.fillStyle='rgba(196,207,178,.22)';for(let x=1;x<FW;x++)cx.fillRect(Math.round(x*K),0,1,cv.height);for(let y=1;y<FH;y++)cx.fillRect(0,Math.round(y*K),cv.width,1)}
  cx.setTransform(K,0,0,K,0,0);
  const mono=(s,x,al)=>{cx.font='600 6.6px ui-monospace,Menlo,Consolas,monospace';cx.textAlign=al;cx.textBaseline='alphabetic';cx.fillStyle='#1c221b';cx.fillText(s,x,8.6)};
  mono('Crédits:$'+st.cash,4,'left');mono('Bouclier:'+st.sh,FW/2+10,'center');mono(String(st.score),FW-4,'right');
}
function draw(S,f,t){
  if(!cx)return;
  if(pref.retro)drawRetro(S,f,t);else drawModern(S,f,t);
  const dark=pref.retro?'#1c221b':'',st=S.st;
  if(S.done)return;
  if(paused&&st.mode==='play'){
    if(pref.retro){cx.fillStyle='rgba(196,207,178,.86)';cx.fillRect(14,FH*.45-22,FW-28,44)}
    else{cx.fillStyle='rgba(4,6,18,.5)';cx.fillRect(0,0,FW,FH)}
    const nw=st.cyc<2;
    overlayText(nw?'Prêt ?':'Pause',nw?'Glissez le doigt : le vaisseau suit':'Touchez l’écran pour reprendre',dark);
    if(nw){text('et tire tout seul',FW/2,FH*.45+(pref.retro?18:19),8,dark||'#bcd6ff','center',500)}
  }else if(banner&&st.mode==='play'){
    const l=banner.l,a=clamp(Math.min(l*6,(1.9-l)*3),0,1);cx.globalAlpha=a;
    if(pref.retro){cx.fillStyle='rgba(196,207,178,.86)';cx.fillRect(30,FH*.45-20,FW-60,36)}
    overlayText(banner.a||banner.b,banner.a?banner.b:'',dark);cx.globalAlpha=1;
  }
}

/* ==================== boucle, commandes ==================== */
let raf=0,last=0,acc=0,frac=0,paused=true,dirty=true,cur=null,shown=null,vxs=0,clock=0;
let ptr=null,aimX=0,aimY=0,touchMode=true,space=false;const held=new Set();
const PY0=124,PY1=224,LOCKY=212;
const sheetOpen=()=>!document.getElementById('sheet').hidden;
const alive=S=>S&&S.g==='phoenix'&&CT.view==='game'&&!S.done&&S.st;
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function subtitle(S){
  const st=S.st,w=Math.max(0,st.wave),L=LEVELS[w];
  CT.sub(`${CT.LL(spec,S.diff)} · Secteur ${L.sec+1}/${SECT.length} · Vague ${L.i+1}/${L.n}`);
}
function setPause(S,p){
  if(paused===p)return;
  paused=p;dirty=true;if(!p)audio();ptr=p?null:ptr;held.clear();space=false;CT.tools();
  if(p)CT.save();
}
function steer(S,dt){
  const st=S.st,L=lv(S),ox=st.px;
  if(held.size){
    const v=105*dt,dx=(held.has('r')?1:0)-(held.has('l')?1:0),dy=(held.has('d')?1:0)-(held.has('u')?1:0);
    st.px+=dx*v;st.py+=dy*v;aimX=st.px;aimY=st.py;
  }else{const m=300*dt;st.px+=clamp(aimX-st.px,-m,m);st.py+=clamp(aimY-st.py,-m,m)}
  st.px=clamp(st.px,55,188);st.py=L.lock?LOCKY:clamp(st.py,PY0,PY1);
  vxs+=((st.px-ox)/Math.max(dt,.004)*.12-vxs)*Math.min(1,dt*14);
}
function frame(now){
  raf=0;const S=CT.S;if(!alive(S)){cur=null;return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)),st=S.st;last=now;
  if(sheetOpen()){if(st.mode==='play')setPause(S,true);return}
  if(st.mode==='shop'){if(shown==='shop'){shown=null;leaveShop(S)}else{draw(S,1,clock);openShop(S)}return}
  if(paused){if(dirty){dirty=false;draw(S,frac,clock)}return}
  clock+=dt;scroll+=dt*lv(S).sp;
  if(st.mode==='play')steer(S,dt);
  const step=1/(TPS*lv(S).sp);acc+=dt;
  while(acc>=step){
    acc-=step;for(const e of st.en)if(e&&e.fl>0)e.fl--;
    tick(S,touchMode||space);events(S);
    if(st.mode==='shop'||st.mode==='won')break;
  }
  frac=acc/step;stepFx(dt);draw(S,frac,clock);
  if(st.wave>0&&!S.hist.length)CT.pushHist([]); /* partie entamée : l'accueil demande confirmation avant de l'abandonner */
  if(st.mode==='won'){sound('win',[]);draw(S,1,clock);CT.end('win');return}
  if(st.mode==='dead'&&st.rest>50*lv(S).sp){
    if(st.cont>0)openDead(S);
    else CT.end('lose');
  }
}

/* ---------- feuilles : boutique, vaisseau détruit ---------- */
function openShop(S){
  const st=S.st,sh=document.querySelector('#sheet .sheet'),again=shown==='shop'&&sh,top=again?sh.scrollTop:0;
  if(shown!=='shop')CT.save();
  shown='shop';
  CT.sheet(`<h3>Boutique Platinum</h3><p>Crédits <b class="pxc">$${nf(st.cash)}</b> · Bouclier <b class="pxc">${st.sh}</b> sur ${SHMAX}</p>
    <div class="pxs">${SHOP.map((it,i)=>{const s=shopState(st,it),poor=st.cash<it.p;
      return `<button class="pxi" data-act="g" data-x="buy${i}" ${s||poor?'disabled':''}><span class="pxg">${typeof it.k==='number'?wicon(it.k):CT.ic(it.k==='sh'?'px-sh':it.k==='nb'?'px-nb':'px-rf')}</span><span class="pxt"><b>${typeof it.k==='number'?WNAME[it.k]:it.n}</b><small>${it.t}</small></span><span class="pxp">${s==='own'?'Acquis':s==='max'?'Au maximum':'$'+nf(it.p)}</span></button>`}).join('')}</div>
    <button class="btn pri pxgo" data-act="g" data-x="go">${CT.ic('u-play')}Secteur ${LEVELS[st.wave].sec+2}</button>`,'pal-basalt'+(again?' pxna':''));
  if(top)document.querySelector('#sheet .sheet').scrollTop=top;
}
function leaveShop(S){startWave(S,S.st.wave+1);events(S);paused=false;acc=0;last=performance.now();aimX=S.st.px;aimY=S.st.py;CT.tools();CT.save()}
function openDead(S){
  const st=S.st,n=st.cont;CT.save();
  CT.sheet(`<h3>Vaisseau détruit</h3><p>Reprendre au début de la vague, avec les armes de ce moment-là et le score divisé par deux ? Il reste ${n} reprise${n>1?'s':''}.</p>
    <div class="acts"><button class="btn pri" data-act="g" data-x="cont">${CT.ic('u-restart')}Reprendre</button><button class="btn sec" data-act="g" data-x="stop">Terminer</button></div>`,'pal-basalt');
}

/* ---------- outils : armes, pause ---------- */
const WI=[
  '<path d="M12 5v14"/>','<path d="M8 5v14M16 5v14"/>','<path d="M12 4v15M6 6l3 12M18 6l-3 12"/>','<path d="M6 5l4 13M10 5 6 18M14 5l4 13M18 5l-4 13"/>',
  '<path d="M8 5v14M16 5v14" stroke-width="4.4"/>','<path d="M10 9c0 7-6 9-6 3s2-7 2-8M14 9c0 7 6 9 6 3s-2-7-2-8"/>','<path d="M12 5v14M5 6l2 12M19 6l-2 12" stroke-width="3.8"/>',
  '<path d="M9.5 4v15M14.5 4v15M3.5 7l1.5 12M20.5 7 19 19" stroke-width="3"/>',
  '<g fill="currentColor" stroke="none"><circle cx="12" cy="5" r="2.6"/><circle cx="6.5" cy="7" r="2.3"/><circle cx="17.5" cy="7" r="2.3"/><circle cx="3.2" cy="12.5" r="2"/><circle cx="20.8" cy="12.5" r="2"/><path d="M12 12l3 8H9z"/></g>'];
const wicon=i=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${WI[i]}</svg>`;
function toolsHtml(S){
  const st=S.st;
  if(paused&&st.mode==='play')return `<div class="trow pxw">${CT.gb('son',pref.son?'px-son':'px-muet',pref.son?'Son activé':'Son coupé')}${CT.gb('style','px-lcd',pref.retro?'Style moderne':'Style TI-89')}${CT.gb('play','u-play',st.cyc<2?'Jouer':'Reprendre')}</div>`;
  const own=WNAME.map((_,i)=>i).filter(i=>hasW(st,i));
  return `<div class="trow pxw${own.length>5?' pxn':''}">${own.map(i=>`<button class="tbtn" data-act="g" data-x="w${i}" aria-pressed="${st.w===i}" aria-label="${WNAME[i]}">${wicon(i)}<span>${i+1}</span></button>`).join('')}<button class="tbtn" data-act="g" data-x="pause" aria-label="Pause">${CT.ic('px-pause')}<span>Pause</span></button></div>`;
}
function weapon(S,i){const st=S.st;if(st.mode==='play'&&hasW(st,i)&&st.w!==i){st.w=i;CT.tools()}}

/* ---------- jeu ---------- */
const GLYPH='<path d="M24 5l3.4 7.5 1.4 9.5 7.2 2.400V13.500h4.200L42 24.500v12.300l-7-2.3-7.3 1.700L24 38l-3.7-1.8-7.3-1.7-7 2.300V24.500l1.8-11H12v10.900l7.2-2.4 1.4-9.500z" fill="#fff"/><path d="M24 13.500c1.5 0 2.3 3 2.3 6s-.8 5-2.3 5-2.3-2-2.3-5 .8-6 2.3-6z" fill="var(--field)"/><path d="M14.5 38.500l1.7 6 1.7-6zM30.1 38.500l1.7 6 1.7-6z" fill="#fff" opacity=".7"/>';
function art(){
  const en=(x,y,c,o)=>`<path transform="translate(${x} ${y})" d="M0-3 5-4 8-12 13-11 13-2 6 9 0 12-6 9-13-2-13-11-8-12-5-4z" fill="${c}" opacity="${o||1}"/><circle cx="${x}" cy="${y+2}" r="3" fill="#fff"/>`;
  const r=seeded(77);let s='';for(let i=0;i<60;i++)s+=`<circle cx="${(r()*400).toFixed(1)}" cy="${(r()*150).toFixed(1)}" r="${(.4+r()*.9).toFixed(1)}" opacity="${(.3+r()*.6).toFixed(2)}"/>`;
  return `<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="150" fill="#090b1e"/><g fill="#fff">${s}</g>
    ${[130,165,200,235,270].map(x=>en(x,28,'#ff5c86')).join('')}${[147,182,218,253].map(x=>en(x,56,'#ffb02e')).join('')}
    <g fill="#7fe9ff"><rect x="190" y="74" width="4" height="16" rx="2"/><rect x="206" y="74" width="4" height="16" rx="2"/></g><circle cx="150" cy="92" r="4" fill="#ff4a72"/><circle cx="246" cy="84" r="4" fill="#ff4a72"/>
    <g transform="translate(176 98)" style="--field:#1383e6">${GLYPH}</g></svg>`;
}
const spec={
  name:'Phoenix Platinum',alias:'TI-89, 2001',fam:'arcade',ord:1,pal:'basalt',noun:'partie',
  levels:[['facile','Facile'],['moyen','Moyen'],['difficile','Difficile'],['expert','Démentiel']],
  label:d=>({facile:'44 vagues, 3 reprises',moyen:'44 vagues, 2 reprises',difficile:'44 vagues, 1 reprise',expert:'44 vagues, sans reprise'})[d]||'',
  labelName:'Mission',retry:true,winTitle:'Mission accomplie',loseTitle:'Vaisseau détruit',
  rule:'Glissez le doigt pour piloter le vaisseau : il tire tout seul. Détruisez les 44 vagues, ramassez les crédits et améliorez vos armes à la boutique.',
  rules:`<ul><li>Glissez le doigt n’importe où sur l’écran : le vaisseau suit le mouvement et tire sans arrêt. Un second doigt change d’arme avec les boutons du bas.</li><li>Chaque tir reçu use le bouclier d’un point (les grosses boules, deux). À zéro, le vaisseau est détruit.</li><li>Les ennemis lâchent parfois des crédits ($). Approchez-vous pour les attirer.</li><li>La boutique ouvre à la fin de chaque secteur, à partir de 50 crédits.</li><li>Un ennemi rapporte 500 points, 2 000 s’il est détruit pendant l’entrée de la vague, davantage pour un boss. À la fin, le temps, le bouclier et les crédits restants donnent un bonus.</li><li>En niveaux Difficile et Démentiel, le vaisseau ne se déplace qu’à gauche et à droite. Démentiel va une fois et demie plus vite.</li></ul>
    <p>Au clavier : flèches pour piloter, Espace pour tirer, 1 à 9 pour les armes, P pour la pause. Le bouton Pause donne aussi le son et le style TI-89, avec les images d’origine.</p>
    <p>D’après « Platinum Edition » pour TI-89 et TI-92 Plus, de Patrick Davidson (2001), écrit en assembleur 68000 et placé dans le domaine public.</p>`,
  glyph:GLYPH,art,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="px-pause" viewBox="0 0 24 24"><path d="M8.5 5.500v13M15.5 5.500v13" stroke-width="3"/></symbol>
<symbol id="px-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="px-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>
<symbol id="px-lcd" viewBox="0 0 24 24"><rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M8.5 5.500h7v5h-7z" fill="currentColor"/><path d="M9 14.500h.1M12 14.500h.1M15 14.500h.1M9 18h.1M12 18h.1M15 18h.1" stroke-width="2.2"/></symbol>
<symbol id="px-sh" viewBox="0 0 24 24"><path d="M12 3l7.5 2.500v6c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.500v-6z"/><path d="M12 8.500v6M9 11.500h6"/></symbol>
<symbol id="px-nb" viewBox="0 0 24 24"><path d="M6 20V9.500C6 7 7 5.5 8 4c1 1.5 2 3 2 5.500V20zM14 20V9.500c0-2.5 1-4 2-5.5 1 1.5 2 3 2 5.500V20z"/></symbol>
<symbol id="px-rf" viewBox="0 0 24 24"><path d="M13.5 2.5 5 13.500h6l-1.5 8L19 10h-6.500z"/></symbol>`);
    ct.css(`.gm-phoenix .timer{display:none}
.gm-phoenix .gbar{grid-template-columns:44px minmax(0,1fr) 44px;padding-block:6px 4px}
.gm-phoenix .stage{padding:0}
.gm-phoenix .tools{padding-block:8px 10px;padding-inline:max(12px,env(safe-area-inset-left,0px)) max(12px,env(safe-area-inset-right,0px))}
.phx{display:grid;place-items:center;overflow:hidden;background:#04050c;touch-action:none}
.phx.lcd{background:#c4cfb2}
.phx.rnd{border-radius:16px}
.phx canvas{display:block;width:100%;height:100%;touch-action:none}
.pxw{touch-action:none}
.pxw .tbtn{touch-action:none;-webkit-user-select:none;user-select:none}
.pxn{gap:4px!important}
.pxn .tbtn{border-radius:11px}
.pxn .tbtn[data-x=pause] span{font-size:0}
.pxc{color:var(--ink);font-variant-numeric:tabular-nums}
.pxs{display:grid;gap:6px}
.pxi{display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;gap:12px;min-height:54px;padding:6px 14px;border-radius:14px;background:var(--surf);text-align:left}
.pxi:active{background:var(--surf2)}
.pxg{color:var(--acc-ink);display:grid;place-items:center}
.pxt b{display:block;font-weight:600;font-size:15px;line-height:1.25}
.pxt small{display:block;font-size:13px;line-height:1.3;color:var(--muted)}
.pxp{font:600 16px Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--acc-ink)}
.pxi:disabled{cursor:default}
.pxi:disabled .pxg,.pxi:disabled .pxt b,.pxi:disabled .pxp{color:var(--muted)}
.sheet.pxna{animation:none}
.pxgo{position:sticky;bottom:0;box-shadow:0 0 0 8px var(--bg),0 24px 0 16px var(--bg)}`);
    /* un second doigt n'émet pas toujours de « click » : le choix d'arme réagit dès l'appui */
    ct.toolsEl.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-x]'),S=CT.S;if(!b||!alive(S)||sheetOpen())return;
      const m=/^w(\d)$/.exec(b.dataset.x);if(m){e.preventDefault();weapon(S,+m[1])}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive(CT.S)&&CT.S.st.mode==='play')setPause(CT.S,true)});
    document.addEventListener('keyup',e=>{const k=KEY[e.key];if(k)held.delete(k);if(e.key===' ')space=false});
    window.addEventListener('blur',()=>{held.clear();space=false});
  },
  gen:()=>({v:1}),
  init(p,d){const S={diff:d,st:fresh(d)};startWave(S,0);return{st:S.st}},
  snapKeys:['none'],
  score:S=>S.st.score,
  render(S){
    if(!cv){cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','Terrain de jeu');cx=cv.getContext('2d',{alpha:false})}
    if(cv.parentNode!==CT.board)CT.board.replaceChildren(cv);
    CT.board.className='phx'+(pref.retro?' lcd':'')+(rnd1?' rnd':'');
    subtitle(S);dirty=true;
    if(alive(S))kick();else draw(S,1,clock);
  },
  fit(S,W0,H0){
    const W=CT.stage.clientWidth,H=CT.stage.clientHeight,k=Math.max(1,Math.min(W/FW,H/FH));
    cssW=Math.floor(FW*k);cssH=Math.floor(FH*k);rnd1=cssW<W-8;
    CT.board.style.cssText=`width:${cssW}px;height:${cssH}px`;
    const dpr=Math.min(3,window.devicePixelRatio||1);
    if(!cv)this.render(S);
    const w=Math.round(cssW*dpr);
    if(cv.width!==w){cv.width=w;cv.height=Math.round(cssH*dpr);K=w/FW;sprites={};bgC=null}
  },
  resumed(S){
    if(cur!==S.st){resetFx();cur=S.st;shown=null;acc=0;frac=1;vxs=0;scroll=0}
    paused=S.st.mode==='play';dirty=true;banner=S.st.cyc<2?{l:0,a:'Secteur 1',b:'Vague 1 sur 3'}:null;
    aimX=S.st.px;aimY=S.st.py;ptr=null;held.clear();space=false;touchMode=true;
    CT.tools();subtitle(S);kick();
  },
  tools:toolsHtml,
  down(S,e){
    audio();const st=S.st;
    if(st.mode!=='play')return;
    if(paused)setPause(S,false);
    touchMode=true;if(ptr)return;
    CT.capture(e);ptr={id:e.pointerId,x:e.clientX,y:e.clientY};aimX=st.px;aimY=st.py;
  },
  move(S,e){
    if(!ptr||e.pointerId!==ptr.id)return;
    const k=FW/cssW*1.15,L=lv(S);
    aimX=clamp(aimX+(e.clientX-ptr.x)*k,55,188);aimY=L.lock?LOCKY:clamp(aimY+(e.clientY-ptr.y)*k,PY0,PY1);
    ptr.x=e.clientX;ptr.y=e.clientY;
  },
  up(S,e){if(ptr&&e.pointerId===ptr.id)ptr=null},
  act(S,x){
    const st=S.st,m=/^w(\d)$/.exec(x),b=/^buy(\d+)$/.exec(x);audio();
    if(m)weapon(S,+m[1]);
    else if(b){if(st.mode==='shop'&&buy(st,SHOP[+b[1]])){sound('buy',[]);openShop(S)}}
    else if(x==='go'){CT.closeSheet()}
    else if(x==='pause')setPause(S,true);
    else if(x==='play')setPause(S,false);
    else if(x==='son'){pref.son=pref.son?0:1;savePref();if(pref.son)audio();else if(ac)ac.suspend().catch(()=>{});CT.tools()}
    else if(x==='style'){pref.retro=pref.retro?0:1;savePref();CT.render();CT.tools()}
    else if(x==='cont'){CT.closeSheet();if(st.mode==='dead'&&st.cont>0){resumeWave(S);resetFx();ev('wave',st.wave);events(S);aimX=st.px;aimY=st.py;last=performance.now();acc=0;CT.tools();CT.save()}}
    else if(x==='stop'){CT.closeSheet();CT.end('lose')}
  },
  key(S,e){
    const st=S.st,k=KEY[e.key];
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(k||e.key===' '){
      e.preventDefault();if(e.repeat)return;
      if(paused)setPause(S,false);audio();touchMode=false;
      if(k)held.add(k);else{space=true;st.lock=0}
    }else if(e.key==='p'||e.key==='P'||e.key==='Escape')setPause(S,!paused);
    else if(e.key>='1'&&e.key<='9')weapon(S,+e.key-1);
  },
  endText(S){
    const st=S.st,b=st.bonus,w=Math.max(0,st.wave),L=LEVELS[w];
    return b?`Combat ${nf(b.base)}, temps ${nf(b.time)}, bouclier ${nf(b.sh)}, crédits ${nf(b.cash)}.`:`Secteur ${L.sec+1}, vague ${L.i+1} sur ${L.n}. ${st.kills} ennemi${st.kills>1?'s':''} détruit${st.kills>1?'s':''}.`;
  }
};
let rnd1=false;
const KEY={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',q:'l',d:'r',z:'u',s:'d'};
(window.CTQ=window.CTQ||[]).push(['phoenix',spec]);
})();
