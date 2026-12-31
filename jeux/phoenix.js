/* Casse-tête : Phoenix Platinum (arcade).
   Portage du jeu TI-89 / TI-92 Plus « Platinum Edition » 0.83 (3 août 2001) de Patrick Davidson,
   écrit en assembleur 68000 et placé par son auteur dans le domaine public (http://pad.calc.org/).
   Cette version reste elle aussi dans le domaine public.

   Repris du source : les 44 vagues, les trajectoires et formations, la résistance des ennemis (sauf le vaisseau amiral, porté de 700 à 2 600 points), les neuf armes,
   la boutique et ses prix, les bonus de fin, et les images d'origine (style « TI-89 »).
   Changé : écran vertical, pilotage au doigt avec tir automatique, dessins vectoriels, effets, sons, reprise de vague,
   équilibrage (tirs ennemis plus rapides sur un écran plus haut, crédits plus fréquents, bref répit après un choc).
   Ajouté (décembre 2026) : cinq modes (Mission +, Sans fin, Contre la montre, Chasse aux boss, Esquive), bonus en vol,
   multiplicateur, vagues bonus, réglages. Le mode « Mission » reste celui d'avant : aucun de ces ajouts n'y intervient.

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
/* ---------- modes et réglages ----------
   S.opt = {mode, dur, pil, rep}, choisi sur la fiche ; absent dans les parties d'avant (mode Mission). */
const MODES=[
  ['mission','Mission','Les 44 vagues d’origine, sans aucun ajout.'],
  ['plus','Mission +','Les 44 vagues avec bonus en vol, multiplicateur et vagues bonus. Après la victoire, on repart plus dur en gardant ses armes.'],
  ['fin','Sans fin','Des vagues tirées au sort, de plus en plus dures, un boss toutes les cinq vagues. Jusqu’où irez-vous ?'],
  ['chrono','Contre la montre','Le plus de points possible avant la fin du temps. Un vaisseau détruit revient, mais le multiplicateur est perdu.'],
  ['boss','Chasse aux boss','Huit combats de boss à la suite, avec une amélioration à choisir après chacun.'],
  ['esquive','Esquive','Pas de canon : il faut survivre. Frôlez les tirs et ramassez les crédits pour faire monter le score.']
];
const MNAME=Object.fromEntries(MODES.map(m=>[m[0],m[1]]));
const HASREP={mission:1,plus:1,fin:1,boss:1};
const INF=999; /* reprises illimitées */
function conf(d,o){
  o=o||{};const m=o.mode||'mission',b=LV[d]||LV.moyen,L=Object.assign({},b),l0=m==='esquive'?0:b.lock,c0=HASREP[m]?b.cont:0;
  L.lock=o.pil==='libre'?0:o.pil==='horiz'?1:l0;
  L.cont=!HASREP[m]?0:o.rep==='0'?0:o.rep==='5'?5:o.rep==='inf'?INF:c0;
  L.easy=L.lock<l0||L.cont>c0?1:0; /* plus facile que le niveau : record tenu à part */
  return L;
}
const CONF=new WeakMap();
const lv=S=>{let c=CONF.get(S);if(!c)CONF.set(S,c=conf(S.diff,S.opt));return c};
const ramp=S=>1+Math.max(0,S.st.dif)*.014; /* les tirs ennemis se densifient au fil des vagues */
const fireK=S=>lv(S).fire*ramp(S),bvK=S=>lv(S).bv*(1+Math.min(110,Math.max(0,S.st.dif))*.006);

/* ---------- ennemis (type d'entrée, résistance, largeur, hauteur, image, formation) ---------- */
const E={
  e1:['uIn',3,9,8,'e1','std'],e1b:['siIn',3,9,8,'e1','std'],e2:['siIn',4,11,8,'e2','std'],e9:['uIn',6,6,5,'e8','mod'],
  e5:['plIn',6,7,13,'e5','arr'],e3:['spIn',8,10,10,'e3','sp1'],e4:['spIn',12,10,10,'e4','sp2'],e7:['spIn',20,10,10,'e7','sp3'],
  e6:['siIn',16,7,7,'e6','cro'],e0:['opLoc',30,7,7,'e0','' ],tri:['tri',16,13,11,'tri',''],ex:['rndX',24,9,7,'ex',''],
  b1:['boss',40,17,14,'bo1','',-90],b2:['boss',50,17,14,'bo2','',-150],b3:['boss',100,18,9,'bo3','',-100],
  sL:['supL',150,17,11,'supL',''],sR:['supR',150,16,11,'supR',''],fk:['fake',32767,33,-100,'','',-5],
  sw:['swoop',40,16,10,'sw',''],wh:['whWait',40,15,15,'wh',''],mwh:['mwWait',40,15,15,'wh',''],
  mL:['mbL',1,17,14,'bo2',''],mC:['mbC',2600,17,14,'bo2',''],mR:['mbR',1,17,14,'bo2',''],fig:['fig',8,11,11,'e10',''],
  par:['par',1,11,9,'e8',''],dv:['dive',3,9,8,'e1','']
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

/* ---------- vagues des autres modes ----------
   level(S,i) donne la vague i de la partie : {w, sec, i, n, bonus, ti:[titre, sous-titre], hk: résistance ×, pw: force des boss} */
const rng=s=>{s=(Math.abs(s)|0)%2147483646+1;const f=()=>{s=(s*16807)%2147483647;return s/2147483647};f();f();return f};
const parade=a=>({b:0,g:[['par',24]],e:'B',a});
/* Mission + : une vague bonus à la fin d'un secteur sur deux */
const PLUS=[];
LEVELS.forEach((L,j)=>{
  PLUS.push(Object.assign({j},L));
  if(L.i===L.n-1&&L.sec%2===1&&L.sec<12)PLUS.push({w:parade((L.sec>>1)%5),sec:L.sec,i:L.i,n:L.n,j,bonus:1});
});
/* Sans fin et Contre la montre : [difficulté minimale, vague] */
const POOL=[
  [0,W('std',[['e1',20]],'U',14)],[0,W('swi',[['e1',20]],'U',14)],[0,W('std',[['e1b',10],['e2',10]],'S')],[2,W('swi',[['e2',20]],'S')],
  [3,W(0,[['fig',15]],'F',0)],[4,W('std',[['e1',10],['e9',10]],'U',12)],[6,W('swi',[['e9',20]],'U',12)],[7,W(0,[['fig',15]],'F',1)],
  [8,{g:[['tri',7]]}],[9,W('std',[['e5',15]],'P',0)],[11,W('swi',[['e5',20]],'P',-5)],[13,W('std',[['e3',15]],'R')],[15,W('swi',[['e3',20]],'R')],
  [16,W(0,[['sw',8]])],[17,W('std',[['e6',20]],'S')],[18,W(0,[['wh',5]],'W',32)],[20,W('std',[['e3',10],['e4',10]],'R')],[21,{g:[['tri',14]]}],
  [22,W(0,[['ex',12]])],[24,W('swi',[['e4',20]],'R')],[25,W(0,[['wh',8]],'W',20)],[27,W('std',[['e3',10],['e7',10]],'R')],[28,W(0,[['e0',12]])],
  [30,W('swi',[['e7',20]],'R')],[31,W(0,[['sw',15]])],[32,W(0,[['wh',10]],'W',16)],[34,W(0,[['ex',20]])],[36,W(0,[['mwh',20]],'W',18)],[38,W(0,[['e0',20]])]
];
const BOSSES=[
  W('low',[['e1',10],['b1',1]],'U',14),W('low',[['e2',10],['b1',1],['b2',1]],'S'),W('low',[['e9',10],['b3',1]],'U',12),
  W('low',[['e3',10],['b2',3]],'R',0,[-150,-270,-210]),W('low',[['e9',10],['fk',1],['sL',1],['sR',1]],'U',12),W('mul',[['e6',24],['b3',1]],'S'),
  W(0,[['ex',12],['b2',5]],0,0,[-150,-120,-180,-240,-210]),W(0,[['mC',1],['mL',1],['mR',1]])
];
function roll(seed,i,quick){
  const t=quick?i*2.2:i,q=i/5|0,sec=quick?seed%13:(seed+q)%13,o={sec,i,n:0,j:Math.round(t+Math.max(0,t-14)*(quick?0:3)),hk:Math.pow(1.06,Math.max(0,t-10))};
  if(i%5===4)return Object.assign(o,{w:BOSSES[q<8?q:3+q%5],boss:1,hk:Math.sqrt(o.hk),pw:quick||q>1?1+Math.min(3,q>>2):0,ti:[`Vague ${i+1}`,'Boss en approche']});
  if(!quick&&i%10===7)return Object.assign(o,{w:parade((seed+q)%5),bonus:1});
  const lo=Math.min(t-20,16),c=POOL.filter(p=>p[0]<=t&&p[0]>=lo),at=k=>rng(seed*131+k*7919)()*c.length|0;
  let a=at(i);if(i&&a===at(i-1))a=(a+1)%c.length;
  return Object.assign(o,{w:c[a][1],ti:[`Vague ${i+1}`,'']});
}
/* Chasse aux boss : h = résistance de chaque ennemi */
const RUSH=[
  ['Garde rouge',W(0,[['b1',1]],0,0,[-30]),{b1:260},1],
  ['Lance violette',W(0,[['b2',1]],0,0,[-30]),{b2:480},1],
  ['Double garde',W(0,[['b1',2]],0,0,[-30,-75]),{b1:420},2],
  ['Faucheur d’or',W(0,[['b3',1]],0,0,[-30]),{b3:1500},2],
  ['Escadron violet',W(0,[['b2',3]],0,0,[-30,-75,-120]),{b2:800},2],
  ['Croiseurs jumeaux',W(0,[['fk',1],['sL',1],['sR',1]]),{sL:2100,sR:2100},3],
  ['Dernier rempart',W(0,[['b3',1],['b1',2],['b2',1]],0,0,[-30,-75,-120,-165]),{b3:2400,b1:1300,b2:1300},3],
  ['Vaisseau amiral',W(0,[['mC',1],['mL',1],['mR',1]]),{mC:9000},3]
].map(([n,w,h,pw],i,a)=>({w,h,pw,sec:[0,3,2,6,4,8,7,12][i],i,n:a.length,j:6+i*4,ti:[`Combat ${i+1} sur ${a.length}`,n]}));
/* Esquive : une phase dure 20 secondes ; f(S, pas, intensité) lance les tirs */
const PHLEN=660;
const PHASES=[
  ['Éclaireurs',W(0,[['ex',4]]),(S,t,q)=>{if(due(t,95/q))volley(S,3)}],
  ['Rideaux',W(0,[]),(S,t,q)=>{if(due(t,Math.max(54,105/q)))curtain(S,q)}],
  ['Roues',W(0,[['wh',5]],'W',32),(S,t,q)=>{if(due(t,80/q))volley(S,3,'bub')}],
  ['Kamikazes',W(0,[]),(S,t,q)=>{if(due(t,Math.max(13,34/q)))diver(S)}],
  ['Éventails',W(0,[['b1',2]],0,0,[-5,-60]),(S,t,q)=>{if(due(t,64/q))volley(S,5)}],
  ['Triangles',W(0,[['tri',6]]),(S,t,q)=>{if(due(t,60/q))volley(S,3)}],
  ['Spirales',W(0,[['b3',1]],0,0,[-5]),(S,t,q)=>{if(t>45&&due(t,Math.max(3,5.4/q))){const e=S.st.en[0],a=1.2*Math.sin(t*.045);if(e&&e.y>0)for(const z of[a,-a])ray(S,e.x+e.w/2,YY(e.y)+8,z,1.7*bvK(S),'aim')}}],
  ['Tenailles',W(0,[['ex',3]]),(S,t,q)=>{if(due(t,Math.max(70,130/q)))curtain(S,q);if(due(t+31,58/q))diver(S)}]
];
const due=(t,p)=>t>0&&t%Math.max(1,Math.round(p))===0;
const LC={};
function level(S,i){
  const st=S.st,m=st.m;
  if(m==='mission'||!m)return LEVELS[i];
  if(m==='plus')return PLUS[i];
  if(m==='boss')return RUSH[i];
  const k=m+st.seed+'/'+i;if(LC[k])return LC[k];
  if(m==='esquive'){const p=PHASES[i%8];return LC[k]={w:p[1],sec:st.seed%13,i,n:0,j:i*3,ph:i%8,ti:[`Phase ${i+1}`,p[0]]}}
  return LC[k]=roll(st.seed,i,m==='chrono');
}
const count=st=>({mission:LEVELS.length,plus:PLUS.length,boss:RUSH.length})[st.m||'mission']||Infinity;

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
/* articles ajoutés pour les modes à bonus : de quoi dépenser dans les longues parties */
const SHOPX=[
  {k:'bm',p:300,n:'Bombe',t:'Détruit les tirs et blesse tout l’écran, 3 au maximum',ic:'px-bm'},
  {k:'s10',p:450,n:'Grande recharge',t:'+10 points de bouclier',ic:'px-sh'},
  {k:'pw',p:3000,n:'Puissance',t:'Dégâts + 20 %, prix croissant',ic:'px-pw'}
];
const wares=st=>st.m==='plus'||st.m==='fin'?[SHOP[0],SHOPX[1],SHOPX[0],...SHOP.slice(1),SHOPX[2]]:SHOP;
const price=(st,it)=>it.k==='pw'?it.p*(1+st.pwn):st.m==='fin'&&(it.k==='sh'||it.k==='s10')?Math.round(it.p*(1+st.wave/40)/10)*10:it.p; /* Sans fin : réparer coûte de plus en plus */
const NB0=24,NBMAX=40,SHMAX=50,BMAX=3;
const hasW=(st,i)=>i===0||!!(st.weps&(1<<(i-1)));
function shopState(st,it){
  if(it.k==='sh'||it.k==='s10')return st.sh>=SHMAX?'max':'';
  if(it.k==='bm')return st.bomb>=BMAX?'max':'';
  if(it.k==='pw')return '';
  if(it.k==='nb')return st.nb>=NBMAX?'max':'';
  if(it.k==='rf')return st.rapid?'own':'';
  return hasW(st,it.k)?'own':'';
}
function buy(st,it){
  const p=price(st,it);
  if(st.cash<p||shopState(st,it))return false;
  st.cash-=p;
  if(it.k==='sh')st.sh++;
  else if(it.k==='s10')st.sh=Math.min(SHMAX,st.sh+10);
  else if(it.k==='bm')st.bomb++;
  else if(it.k==='pw'){st.pwn++;st.pow*=1.2}
  else if(it.k==='nb')st.nb+=2;
  else if(it.k==='rf')st.rapid=1;
  else{st.weps|=1<<(it.k-1);st.w=it.k}
  return true;
}

/* ---------- état ---------- */
/* champs ajoutés avec les modes ; complète aussi une partie enregistrée avant eux */
const EXTRA=()=>({m:'mission',dif:0,seed:1,loop:0,ser:0,bomb:0,gd:0,dr:0,drp:0,pow:1,pwn:0,reg:0,time:0,bh:0,gx:122,gz:0,pk:null});
function norm(st){const x=EXTRA();if(st.m===undefined)x.dif=Math.max(0,st.wave);for(const k in x)if(st[k]===undefined)st[k]=x[k];return st}
function fresh(d,o){
  const L=conf(d,o),st=base(L),m=o&&o.mode||'mission',q={facile:0,moyen:1,difficile:2,expert:3}[d]||0;
  Object.assign(st,EXTRA(),{m,seed:1+rnd(99991)});
  const arm=n=>{for(let i=1;i<=n;i++)st.weps|=1<<(i-1);st.w=Math.max(st.w,n)};
  if(m==='fin')arm(1);
  else if(m==='chrono'){arm(q?1:2);st.time=Math.round(((o.dur==='5'?300:120))*TPS*L.sp);st.sh=[20,15,12,10][q]}
  else if(m==='boss'){arm(q?1:2);st.sh=[35,28,22,18][q];st.bomb=1}
  else if(m==='esquive')st.sh=[16,13,11,10][q];
  st.sh0=st.sh;
  return st;
}
const bonusOn=st=>!!st.m&&st.m!=='mission';
const mult=st=>bonusOn(st)?1+Math.min(4,st.ser/12|0):1; /* un cran tous les 12 ennemis sans être touché, × 5 au plus */
function base(L){
  return{mode:'play',wave:-1,cyc:0,lt:0,score:0,tb:100000,cash:L.cash,sh:L.sh,nb:NB0,rapid:0,weps:L.weps,w:L.w,lock:0,
    px:121,py:206,inv:0,en:new Array(26).fill(null),eb:[],pb:[],pat:{on:1,s:0,x:0,y:0},xy:[],rest:0,cont:L.cont,chk:null,bonus:null,kills:0};
}
const EV=[]; /* événements du pas de calcul, consommés par l'affichage et le son : [nom, x, y, …] */
const ev=(...a)=>{if(EV.length<200)EV.push(a)};
const remaining=st=>{let n=0;for(const e of st.en)if(e&&e.k!=='fk')n++;return n};
function mk(k){const [t,hp,w,h,spr,form,d]=E[k];return{k,t,hp,mx:hp,x:-300,y:-300,w,h,spr,form,d:d||0,d2:0,tm:0,ox:-300,oy:-300}}

function startWave(S,i){
  const st=S.st,L=level(S,i),w=L.w;
  st.dif=L.j===undefined?i:L.j+st.loop*55;st.bh=0;
  st.mode='play';st.wave=i;st.lt=0;st.rest=0;
  st.pat={on:1,s:0,x:0,y:0};st.xy=w.b?BANK[w.b].slice():[];
  st.en=new Array(26).fill(null);
  st.chk={score:st.score,cash:st.cash,sh:st.sh,nb:st.nb,rapid:st.rapid,weps:st.weps,w:st.w,tb:st.tb};
  if(bonusOn(st))Object.assign(st.chk,{bomb:st.bomb,pow:st.pow,pwn:st.pwn,drp:st.drp,reg:st.reg});
  let s=0,bi=0;
  for(const [k,n] of w.g)for(let j=0;j<n&&s<26;j++){
    const e=mk(k);
    if(e.t==='boss'&&w.d)e.d=w.d[bi++];
    if(k!=='par'&&k!=='fk'&&(L.hk||L.h||st.loop)){
      if(L.h&&L.h[k])e.hp=L.h[k];
      e.hp=Math.round(e.hp*(L.hk||1)*(1+st.loop*3.5));if(st.loop)e.hp=Math.max(e.hp,90*st.loop);
      e.mx=e.hp;
    }
    if(L.pw||st.loop&&(e.mx>=200||e.t==='boss'))e.pw=L.pw||1+st.loop;
    st.en[s++]=e;
  }
  const n=w.g.length?w.g[0][1]:0;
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
  }else if(w.e==='B'){ /* parade : trois groupes de huit, sans danger */
    const G=[[0,1,4],[2,3,0],[1,4,3],[4,2,1],[0,3,2]][w.a];
    for(let j=0;j<n;j++){const e=st.en[j],q=j>>3;e.fg=G[q];e.tm=12+q*88+(j&7)*8;e.d=0;e.spr=['e8','e2','e1'][q]}
  }
  for(const e of st.en)if(e){e.ox=e.x;e.oy=YY(e.y)}
  ev('wave',i);
}

/* ---------- tirs ennemis ---------- */
const EBMAX=26;
function eShot(S,o){const st=S.st,cap=st.m==='esquive'?110:st.m==='boss'?60:st.m==='fin'||st.m==='plus'?EBMAX+Math.min(44,Math.max(0,st.dif-20)*.6|0):EBMAX;if(o.c||o.it?st.eb.length<cap+8:st.eb.length<cap){o.ox=o.x;o.oy=o.y;st.eb.push(o);return o}return null}
/* tir visé depuis (x,y) (y déjà étiré) : jamais vers le haut ni à plus de 70° de la verticale, comme l'original */
function aimed(S,x,y,kind){
  const st=S.st,sz=kind==='ball'?7:kind==='bub'?5:3,dy=st.py-y+3,dx=st.px+4-x;
  if(dy<=0||Math.abs(dx)>3.2*dy)return null;
  const v=(kind==='ball'?3.7:2.3)*bvK(S),q=Math.hypot(dx,dy),o=(sz>>1)-1;
  return{k:kind,x:x-o,y:y-o,w:sz,h:sz,vx:v*dx/q,vy:v*dy/q,dmg:kind==='ball'?2:1};
}
function fireAt(S,x,y,kind){const b=aimed(S,x,y,kind);if(b&&eShot(S,b))ev('eshot',x,y,kind)}
/* tirs ajoutés : rayon d'angle donné, éventail visé, rideau troué, kamikaze */
function ray(S,x,y,a,v,kind){const w=kind==='ball'?7:kind==='bub'?5:3,o=(w>>1)-1;return eShot(S,{k:kind,x:x-o,y:y-o,w,h:w,vx:v*Math.sin(a),vy:v*Math.cos(a),dmg:kind==='ball'?2:1})}
function fan(S,x,y,n,gap,kind){
  const st=S.st,dy=Math.max(20,st.py-y+3),a=clamp(Math.atan2(st.px+4-x,dy),-1.15,1.15),v=(kind==='ball'?3:2)*bvK(S);
  for(let i=0;i<n;i++)ray(S,x,y,a+(i-(n-1)/2)*gap,v,kind);
  ev('eshot',x,y,kind);
}
function volley(S,n,kind){ /* Esquive : un ennemi présent tire un éventail */
  const c=S.st.en.filter(e=>e&&e.y>0&&e.x>40&&!e.raw);if(!c.length)return;
  const e=c[rnd(c.length)];fan(S,e.x+e.w/2,YY(e.y)+e.h/2+2,n,.24,kind||'aim');
}
function curtain(S,q){
  const st=S.st,g=st.gx=clamp(st.gx+(rnd(2)?1:-1)*(28+rnd(50)),66,190),half=Math.max(15,25-q*4);
  for(let x=54;x<206;x+=11)if(Math.abs(x+1.5-g)>half)eShot(S,{k:'bomb',x,y:14,w:3,h:5,vx:0,vy:1.75*bvK(S),dmg:1});
  ev('eshot',g,14,'bomb');
}
function diver(S){
  const st=S.st,i=st.en.findIndex(e=>!e);if(i<0)return;
  const e=mk('dv');e.x=e.ox=clamp(rnd(3)?60+rnd(125):st.px,60,184);e.y=e.oy=-8;e.raw=1;e.tm=24;e.spr=['e5','e1','e2'][rnd(3)];st.en[i]=e;
}
/* attaques de boss renforcées (Chasse aux boss, boss tardifs) */
function rage(S,e,i){
  const c=S.st.cyc+i*37,p=e.pw,x=e.x+e.w/2,y=YY(e.y)+9;
  if(due(c,112-p*10))fan(S,x,y,p>1?5:3,.23,'aim');
  if(e.hp<e.mx*.5&&due(c+50,150-p*12))fan(S,x,y,p>2?3:1,.3,'ball');
}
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
    case 'bossM':case 'fakeM':bossMain(S,e);if(e.pw&&e.t==='bossM')rage(S,e,i);break;
    /* vague bonus : trajectoires de parade */
    case 'par':{
      if(e.tm>0){e.tm--;break}
      const s=++e.d,f=e.fg,m=f===1||f===3;let x,y;
      if(f<2){x=38+s*1.55;y=52+30*Math.sin(s/17)}
      else if(f<4){x=125+58*Math.sin(s/20);y=-6+s*.42+s*s*.004}
      else{x=38+s*1.25+22*Math.sin(s/9);y=48+24*Math.cos(s/9)}
      if(m)x=247-x;
      e.x=x-e.w/2;e.y=y;if(s===1){e.ox=e.x;e.oy=YY(y)}
      if(s>40&&(e.x<30||e.x>216||e.y>172))st.en[i]=null;
      break}
    /* kamikaze (Esquive) : s'arrête, vise, plonge */
    case 'dive':
      if(e.tm>0){e.y+=(26-e.y)*.16;if(--e.tm===0){const dx=st.px+2-e.x,dy=Math.max(30,st.py-e.y),q=Math.hypot(dx,dy),v=3.5*bvK(S);e.d=v*dx/q;e.d2=v*dy/q}}
      else{e.x+=e.d;e.y+=e.d2;if(e.y>FH+8||e.x<X0-14||e.x>X0+FW+6)st.en[i]=null}
      break;
    case 'supL':case 'supR':{
      const f=st.en[i-(e.t==='supL'?1:2)];if(!f)break;
      if(e.x===-300&&f.x>0)e.ox=-1;
      e.x=f.x+(e.t==='supL'?0:17);e.y=f.y;if(e.ox===-1){e.ox=e.x;e.oy=YY(e.y)}
      supShot(S,e,d7,c+1);if(e.pw&&e.y>=20)rage(S,e,i);break}
    case 'swoop':{
      if(e.y<0){
        if(c&31)break;
        /* un seul ennemi par couloir. On regarde qui est vraiment à l'écran : un ennemi ressorti vivant libère sa place, sinon la vague resterait vide */
        const q=rnd(4);if(st.en.some(o=>o&&o.t==='swoop'&&o.y>=0&&o.d===q))break;
        e.d=q;e.x=e.ox=SWOOP[q][0];e.y=0;e.oy=0;break;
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
      if(e.pw)rage(S,e,i);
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
/* bonus en vol : réparation, bouclier temporaire, bombe, drones, arme (Contre la montre) */
const WUP=[1,2,3,4,6,7,8];
const nextW=st=>{const b=Math.max(...WUP.map((w,i)=>hasW(st,w)?i:-1));return b+1<WUP.length?WUP[b+1]:-1};
function item(S,x,y,it){eShot(S,{it,k:'i_'+it,x:clamp(x-5,X0+12,X0+FW-22),y,w:10,h:10,vx:0,vy:1.2,dmg:0})}
function loot(S,x,y,big){
  const st=S.st;
  if(st.m==='esquive')return;
  if(st.m==='chrono'&&st.kills%28===0&&(nextW(st)>=0||!st.rapid)){item(S,x,y,'w');return}
  if(st.eb.filter(b=>b.it).length>=2||!big&&rnd(26))return;
  drop(S,x,y);
}
function drop(S,x,y){
  const st=S.st,P=[['rep',st.sh>=SHMAX?0:st.sh<12?6:3],['gd',1.4],['bm',st.bomb<BMAX&&st.m!=='esquive'?2:0],['dr',st.drp||st.m==='esquive'?0:2]];
  let q=Math.random()*P.reduce((a,p)=>a+p[1],0);for(const [k,n] of P){if((q-=n)<0){item(S,x,y,k);return}}
}
const REP=5,secs=(S,n)=>Math.round(n*TPS*lv(S).sp);
function take(S,b){
  const st=S.st;let nm='';
  if(b.it==='rep')st.sh=Math.min(SHMAX,st.sh+(st.m==='esquive'?2:REP));
  else if(b.it==='gd')st.gd=secs(S,8);
  else if(b.it==='bm')st.bomb=Math.min(BMAX,st.bomb+1);
  else if(b.it==='dr')st.dr=secs(S,20);
  else if(b.it==='w'){const w=nextW(st);if(w>=0&&(st.rapid||w<=4)){st.weps|=1<<(w-1);st.w=w;nm=WNAME[w]}else{st.rapid=1;nm='Tir rapide'}}
  ev('item',b.x+5,b.y,b.it,nm);
}
function bomb(S){
  const st=S.st;if(st.mode!=='play'||st.bomb<=0||!bonusOn(st))return false;
  st.bomb--;st.inv=Math.max(st.inv,12);ev('nuke',st.px+6.5,st.py);
  let n=0;st.eb=st.eb.filter(b=>b.c||b.it||(n++,false));st.score+=n*50*mult(st);
  const d=(50+st.dif*5)*st.pow;
  for(let i=0;i<26;i++){const e=st.en[i];if(!e||e.k==='fk'||e.k==='mL'||e.k==='mR'||e.y<=0||e.x<40)continue;e.hp-=d;e.fl=3;if(e.hp<0)kill(S,i)}
  return true;
}
const ENTRY=new Set(['uIn','uDR','uDL','uR','uL','uUR','uUL','siIn','plIn','spIn','spUL','spUR','spL','spR']);
function kill(S,i,quiet){
  const st=S.st,e=st.en[i],x=e.x+e.w/2,y=eY(e)+e.h/2;
  if(e.k==='mL'||e.k==='mR')return;
  const big=e.w>=15,boss=e.mx>=40&&e.w>=16&&e.t!=='swoop';
  if(!quiet){
    const pts=(e.t==='par'?300:boss?Math.min(e.mx,700)*100:ENTRY.has(e.t)?2000:500)*mult(st);
    st.score+=pts;st.kills++;
    if(bonusOn(st))st.ser++;
    if(e.t==='par')st.bh++;
    if(pts>500)ev('pts',x,y,pts);
  }
  st.en[i]=null;
  ev(boss?'bang':'boom',x,y,e.spr,big);
  if(quiet||e.t==='par')return;
  if(bonusOn(st))loot(S,x,y,boss&&st.m!=='boss');
  if(e.k==='mC'){for(const s of[1,2]){const q=st.en[s];if(q){q.t='mbDie';q.d=s===1?-2:2;q.w=0;q.h=-1000}}return}
  if(e.form==='sp3'&&!e.small&&e.t!=='opFly'&&rnd(4)===0){
    st.en[i]=Object.assign(e,{t:'opFly',small:1,spr:'es',hp:8,mx:8,w:8,h:8,d:1,d2:1});return;
  }
  if(st.m==='chrono'||st.m==='boss'||st.m==='esquive')return; /* pas de boutique dans ces modes */
  const L=lv(S);
  if(e.w>=16){if(boss)cash(S,x-6,y,rnd(S.diff==='facile'||st.m==='fin'?2:4)===0?500:100);else if(rnd(3)===0)cash(S,x-6,y,100)}
  else if(rnd(L.drop)===0)cash(S,x-3,y,st.dif>=16&&rnd(4)===0?100:50);
}
function hurt(S,n,x,y){
  const st=S.st;
  if(st.gd>0){ev('block',x,y);return}
  st.ser=0;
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
  if(st.m==='esquive')return;
  const aid=st.dr>0||st.drp;
  for(const [dx,dy,vx,vy,dmg,w,h,spr,ty] of GUN[st.w]){
    if(st.pb.length>=st.nb+(aid?12:0))break;
    const x=st.px+6+dx,y=st.py+dy;st.pb.push({x,y,w,h,vx,vy:vy*V,dmg:dmg*(st.pow||1),k:spr,ty:ty||0,ox:x,oy:y});n++;
  }
  if(aid)for(const q of[-15,15]){const g=st.w>=4,x=st.px+6.5+q-1.5,y=st.py-4;st.pb.push({x,y,w:g?5:3,h:10,vx:0,vy:-5*V,dmg:[2,2,2,3,5,8,8,14,18][st.w]*(st.pow||1),k:g?'b_pla':'b_std',ty:0,ox:x,oy:y})}
  if(n)ev('shot',st.px+6.5,st.py,st.w);
}
const hit=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&bx<ax+aw&&ay<by+bh&&by<ay+ah;

/* ---------- un pas de calcul ---------- */
function tick(S,fire){
  const st=S.st,dead=st.mode==='dead';
  st.cyc++;st.lt++;if(st.tb>0&&!dead)st.tb--;if(st.inv>0)st.inv--;
  const M=st.m,esq=M==='esquive';
  if(bonusOn(st)&&!dead){
    if(st.gd>0)st.gd--;if(st.dr>0)st.dr--;
    if(st.reg&&st.cyc%secs(S,7)===0&&st.sh<SHMAX)st.sh++;
    if(M==='boss'&&st.lt%secs(S,22)===0)drop(S,X0+20+rnd(120),6);
  }
  if(M==='chrono'){
    const k=secs(S,1);if(st.time%k===0&&st.time<=5*k&&st.time>0)ev('tic');
    if(--st.time<=0){st.time=0;st.mode='over';return}
  }
  if(esq&&!dead){
    const L=level(S,st.wave),q=Math.min(2.6,(1+st.wave*.07)*lv(S).fire);
    if(st.lt<PHLEN){
      PHASES[L.ph][2](S,st.lt,q);
      if(due(st.lt+20,72)){const x=X0+20+rnd(118);eShot(S,{c:50,k:'c50',x,y:4,w:6,h:7,vx:0,vy:1.45,dmg:0})}
      if(st.lt===330&&st.wave%2===1)drop(S,X0+20+rnd(118),4);
      if(st.cyc%3===0)st.score+=10*mult(st);
    }else if(st.lt===PHLEN){
      for(let i=0;i<26;i++){const e=st.en[i];if(e&&e.x>40&&e.y>0)kill(S,i,true)}
      st.en=new Array(26).fill(null);st.eb=st.eb.filter(b=>b.c||b.it);
      const p=2000*mult(st);st.score+=p;ev('msg',st.px+6.5,st.py-10,'+'+nf(p));
    }else if(st.lt>PHLEN+36){startWave(S,st.wave+1);return}
  }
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
    const e=st.en[i];if(!e||e.h<=0||e.y<=0||e.t==='par')continue;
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
    if((b.c||b.it)&&!dead){const dx=st.px+6.5-b.x-b.w/2,dy=st.py+4-b.y-3,q=Math.hypot(dx,dy);if(q<30&&q>1){b.x+=dx/q*2.6;b.y+=dy/q*2.6}}
    b.x+=b.vx;b.y+=b.vy;
    if(b.y>FH+4||b.x<X0-12||b.x>X0+FW+8)continue;
    if(!st.mode||dead){ne.push(b);continue}
    if(b.it){if(hit(st.px-3,st.py-3,19,14,b.x,b.y,b.w,b.h)){take(S,b);continue}}
    else if(b.c){if(hit(st.px-2,st.py-2,17,12,b.x,b.y,b.w,b.h)){if(esq){st.ser+=2;st.score+=300*mult(st);ev('gem',b.x+3,b.y,300*mult(st));continue}st.cash+=b.c;ev('cash',b.x+3,b.y,b.c);continue}}
    else if(hit(st.px+2.5,st.py+1.5,8,5,b.x+.5,b.y+.5,b.w-1,b.h-1)){if(!st.inv){hurt(S,b.dmg,b.x+1,b.y+2);st.inv=8}continue}
    else if(esq&&!b.g&&!st.inv&&Math.hypot(b.x+b.w/2-st.px-6.5,b.y+b.h/2-st.py-4)<12){b.g=1;st.gz++;st.ser++;st.score+=100*mult(st);ev('graze',b.x+1,b.y+1)}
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
  if(dead){
    st.rest++;
    if(M==='chrono'&&st.rest>secs(S,1.3)){Object.assign(st,{mode:'play',sh:st.sh0,inv:secs(S,2),px:121,py:206,rest:0,eb:st.eb.filter(b=>b.it)});ev('back')}
    return;
  }
  if(esq)return;
  /* vague terminée : on laisse retomber les derniers crédits */
  if(!remaining(st)){
    st.rest++;
    const Lc=level(S,st.wave),last=st.wave+1>=count(st),falling=st.eb.some(b=>b.c||b.it),shop=!last&&M!=='chrono'&&level(S,st.wave+1).sec!==Lc.sec;
    if(Lc.bonus&&st.rest===1){
      const all=st.bh===24,p=all?10000*mult(st):0;st.score+=p;if(all)st.sh=Math.min(SHMAX,st.sh+REP);
      ev('msg',X0+FW/2,FH*.4,all?`Sans-faute ! +${nf(p)}`:`${st.bh} sur 24`,all);
    }
    if(st.rest>(falling?130:last?45:shop?28:Lc.bonus?40:10)){
      if(last){
        const b=st.bonus={base:st.score,time:st.tb,sh:st.sh*1000,cash:st.cash*10};
        if(M==='boss')b.time=Math.max(0,60000-100*Math.round(st.cyc/secs(S,1))); /* 100 points par seconde gagnée sur dix minutes */
        if(M==='boss'||M==='plus')b.cash=0; /* Mission + : les crédits restent en caisse pour la boucle suivante */
        st.score+=b.time+b.sh+b.cash;st.mode=M==='plus'?'loop':'won';
      }else if(M==='boss'){st.eb=[];st.pb=[];st.pk=offers(st);st.mode='pick'}
      else if(shop&&st.cash>=50){st.eb=[];st.pb=[];st.mode='shop'}
      else startWave(S,st.wave+1);
    }
  }
}
/* Chasse aux boss : trois améliorations au choix, dont l'arme suivante tant qu'il en reste */
const GIFTS={
  w:['Arme supérieure','','px-w'],rf:['Tir rapide','Cadence presque doublée','px-rf'],pw:['Puissance','Dégâts + 25 %','px-pw'],s:['Réparation','+15 points de bouclier','px-sh'],
  dr:['Drones','Deux drones tirent avec vous jusqu’à la fin','px-dr'],bm:['Bombes','+2 bombes','px-bm'],rg:['Autoréparation','+1 point de bouclier toutes les 7 secondes','px-rg']
};
function offers(st){
  const o=nextW(st)>=0?['w']:[],p=['pw','s'];
  if(!st.rapid)p.push('rf');if(!st.drp)p.push('dr');if(st.bomb<2)p.push('bm');if(!st.reg)p.push('rg');
  while(o.length<3&&p.length)o.push(p.splice(rnd(p.length),1)[0]);
  return o;
}
function accept(S,k){
  const st=S.st;
  if(k==='w'){const w=nextW(st);if(w>=0){st.weps|=1<<(w-1);st.w=w}}
  else if(k==='rf')st.rapid=1;else if(k==='pw')st.pow*=1.25;else if(k==='s')st.sh=Math.min(SHMAX,st.sh+15);
  else if(k==='dr')st.drp=1;else if(k==='bm')st.bomb=Math.min(BMAX,st.bomb+2);else if(k==='rg')st.reg=1;
  st.pk=null;st.sh=Math.min(SHMAX,st.sh+4);startWave(S,st.wave+1);
}
/* Mission + : nouvelle boucle, score, armes et bouclier conservés */
function nextLoop(S){const st=S.st;st.loop++;st.tb=100000;st.bonus=null;startWave(S,0)}
/* reprise de la vague après une défaite : score divisé par deux, bouclier de départ */
function resumeWave(S){
  const st=S.st,k=st.chk,n=st.cont>=INF?INF:st.cont-1,L=lv(S);
  Object.assign(st,k,{score:Math.floor(k.score/2),sh:Math.max(k.sh,bonusOn(st)?st.sh0:L.sh),ser:0,gd:0,dr:0,cont:n,mode:'play',eb:[],pb:[],px:121,py:206,inv:30,lock:0});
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
/* pastilles des bonus et drone, même palette de quatre gris */
const PILL={i_rep:'00300 00300 33333 00300 00300',i_gd:'33333 30003 30003 03030 00300',i_bm:'00033 00300 03330 33333 03330',i_dr:'00300 03330 33333 30303 30003',i_w:'00300 03330 30303 00300 00300',
  dr:'00300 00300 02320 23332 30303'};
function pill(k){
  const m=PILL[k].split(' ');if(k==='dr')return paint(5,5,m.join('').split('').map(Number));
  const c=[];for(let y=0;y<11;y++)for(let x=0;x<11;x++){const e=(x===0||x===10)+(y===0||y===10);c.push(e===2?0:e?3:x>2&&x<8&&y>2&&y<8?+m[y-3][x-3]||1:1)}
  return paint(11,11,c);
}
function retro(k){
  if(retroImg[k])return retroImg[k];
  if(PILL[k])return retroImg[k]=pill(k);
  const s=SPR[k];if(!s)return null;
  const [w,h,d]=s.split('.');return retroImg[k]=paint(+w,+h,cells(d,w*h));
}
let retroTiles=null;
function tiles(){
  if(!retroTiles)retroTiles={star:TILE.star.map(t=>paint(16,16,cells(t,256),true)),edge:TILE.edge.map(t=>paint(16,16,cells(t,256),true))};
  return retroTiles;
}

/* ---------- dessins modernes : maquettes éclairées ----------
   Chaque vaisseau est une pile de pièces (forme, hauteur, chanfrein, matière). bake() en tire une carte de relief, l'éclaire
   (lumière en haut à gauche, reflet, ombre des creux, contre-jour) et garde l'image. Unités : pixels du jeu, origine au centre. */
const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const IRON='#4a536b',DARK='#262c3d',STEEL='#9aa5bd',WHITE='#e6ecf7';
/* couleur de peinture, lueur, éclats clairs (particules) */
const HUE={
  ship:['#3f7bff','#7fdcff','#d6f0ff'],e1:['#e0315f','#ff5a86','#ffd0dc'],e2:['#e8930f','#ffc14a','#fff0c2'],e8:['#6fb51d','#b8ff4a','#eeffc4'],
  e5:['#109c86','#3dffd4','#d2fff4'],e3:['#1f74d6','#5cc0ff','#dcf1ff'],e4:['#6b3fd6','#b48cff','#eee2ff'],e7:['#c93312','#ff8a3c','#ffe0c8'],
  e6:['#c9a80c','#ffee5c','#fffbc4'],ex:['#d0620f','#ffa04a','#ffe1ba'],e0:['#1597a0','#6dfff6','#e2fffb'],e10:['#1f9a4c','#6bff9a','#dcffe2'],
  tri:['#b52aa0','#ff7cec','#ffdcfa'],sw:['#4a5fb8','#8fb0ff','#eaf0ff'],wh:['#b06a2c','#ffb067','#fff0dc'],
  bo1:['#b81f38','#ff5470','#ffd6d6'],bo2:['#5a35c4','#a884ff','#e6dcff'],bo3:['#c47a10','#ffc04a','#fff0c0'],sup:['#1c6d98','#58dcff','#d8f6ff'],es:['#d9481c','#ff9a5c','#ffe4d0']
};
const HK={supL:'sup',supR:'sup'};
const hue=k=>HUE[HK[k]||k]||HUE.e7;
const poly=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
const vgrad=(g,y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const rgrad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
function boxBlur(a,w,h,r){
  if(r<1)return a;const t=new Float32Array(a.length),n=2*r+1;
  for(let p=0;p<2;p++){
    for(let y=0;y<h;y++){let s=0;const o=y*w;for(let x=-r;x<=r;x++)s+=a[o+clamp(x,0,w-1)];for(let x=0;x<w;x++){t[o+x]=s/n;s+=a[o+Math.min(w-1,x+r+1)]-a[o+Math.max(0,x-r)]}}
    for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=t[clamp(y,0,h-1)*w+x];for(let y=0;y<h;y++){a[y*w+x]=s/n;s+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}
  }
  return a;
}
/* éclaire un relief H (hauteur), A (couleur), E (lumière propre), Mt (métal), al (opacité) */
function light(w,h,k,H,A,E,Mt,al,rim){
  const m=mkc(w,h),g=m.getContext('2d'),im=g.createImageData(w,h),d=im.data,soft=boxBlur(H.slice(),w,h,Math.max(1,Math.round(k*.9)));
  const lx=-.5,ly=-.66,lz=.56,hx=-.29,hy=-.38,hz=.88;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,a=al[i];if(a<=.004)continue;
    const gx=(H[y*w+Math.min(w-1,x+1)]-H[y*w+Math.max(0,x-1)])*k*.5,gy=(H[Math.min(h-1,y+1)*w+x]-H[Math.max(0,y-1)*w+x])*k*.5;
    const q=1/Math.sqrt(gx*gx+gy*gy+1),nx=-gx*q,ny=-gy*q,nz=q;
    const df=Math.max(0,nx*lx+ny*ly+nz*lz),sp=Math.pow(Math.max(0,nx*hx+ny*hy+nz*hz),26)*Mt[i],bk=Math.pow(Math.max(0,nx*.45+ny*.8),1.6)*.55;
    const ao=clamp(1-(soft[i]-H[i])*.55,.35,1.12),sky=.5-.5*ny;
    for(let c=0;c<3;c++){
      const v=A[i*3+c]*(.2+.13*sky+1.02*df)*ao+sp*.72+rim[c]*bk*(.35+.65*Mt[i])+E[i*3+c];
      d[i*4+c]=255*Math.pow(clamp(v,0,1),.86);
    }
    d[i*4+3]=255*a;
  }
  g.putImageData(im,0,0);return m;
}
function bake(w,h,k,draw,H3){
  const W=Math.ceil(w*k),Hh=Math.ceil(h*k),n=W*Hh,H=new Float32Array(n),A=new Float32Array(n*3),E=new Float32Array(n*3),Mt=new Float32Array(n),al=new Float32Array(n);
  const t=mkc(W,Hh),g=t.getContext('2d',{willReadFrequently:true});
  const mask=f=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,Hh);g.setTransform(k,0,0,k,W/2,Hh/2);g.fillStyle=g.strokeStyle='#fff';g.lineJoin='round';g.lineCap='round';f(g);const s=g.getImageData(0,0,W,Hh).data,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=s[i*4+3]/255;return o};
  /* pièce : o = {c couleur, h hauteur, b chanfrein, m métal} */
  const part=(f,o)=>{
    const a=mask(f),c=rgb(o.c),b=o.b||.5,s=boxBlur(a.slice(),W,Hh,Math.max(1,Math.round(b*k*.5))),mt=o.m===undefined?.55:o.m;
    for(let i=0;i<n;i++){const q=a[i];if(!q)continue;const e=clamp((s[i]-.45)*1.9,0,1),z=(o.h||1)+b*Math.sin(e*1.5708);H[i]+=(z-H[i])*q;for(let j=0;j<3;j++){A[i*3+j]+=(c[j]-A[i*3+j])*q;E[i*3+j]*=1-q}Mt[i]+=(mt-Mt[i])*q;al[i]=Math.max(al[i],q)}
  };
  const L={
    /* contour symétrique donné par sa moitié droite ; pièce et son reflet ; formes libres */
    h:(p,o)=>part(g=>{poly(g,[...p,...p.slice().reverse().map(q=>[-q[0],q[1]])]);g.fill()},o),
    m:(p,o)=>part(g=>{poly(g,p);g.fill();poly(g,p.map(q=>[-q[0],q[1]]));g.fill()},o),
    p:(p,o)=>part(g=>{poly(g,p);g.fill()},o),
    f:(f,o)=>part(f,o),
    d:(x,y,r,o)=>part(g=>{disc(g,x,y,r);g.fill();if(o.two){disc(g,-x,y,r);g.fill()}},o),
    r:(x,y,w,h,q,o)=>part(g=>{g.beginPath();g.roundRect(x,y,w,h,q);if(o.two)g.roundRect(-x-w,y,w,h,q);g.fill()},o),
    /* rainure : segments [x1,y1,x2,y2], reflétés */
    cut:(s,w=.22,z=.5)=>{const a=mask(g=>{g.lineWidth=w;for(const [x,y,u,v] of s)for(const q of[1,-1]){g.beginPath();g.moveTo(x*q,y);g.lineTo(u*q,v);g.stroke()}});for(let i=0;i<n;i++)if(a[i]&&al[i]){H[i]-=z*a[i];for(let j=0;j<3;j++)A[i*3+j]*=1-.55*a[i]}},
    /* lumière propre : cœur blanc, bord coloré */
    glow:(f,c,s=1)=>{const a=mask(f),b=boxBlur(a.slice(),W,Hh,Math.max(1,Math.round(k*.35))),q=rgb(c);for(let i=0;i<n;i++)if(a[i]){const e=clamp((b[i]-.45)*2,0,1)*s;for(let j=0;j<3;j++){A[i*3+j]*=1-a[i];E[i*3+j]=Math.max(E[i*3+j],a[i]*(q[j]*(.75+.25*e)+(1-q[j])*e*e*.95))}al[i]=Math.max(al[i],a[i]);H[i]+=.3*a[i]}}
  };
  L.eye=(x,y,r,c,two)=>{L.d(x,y,r*1.5,{c:'#11141f',h:2.2,b:.35,m:.9,two});L.glow(g=>{disc(g,x,y,r);g.fill();if(two){disc(g,-x,y,r);g.fill()}},c)};
  draw(L);
  return light(W,Hh,k,H,A,E,Mt,al,H3);
}
/* k : clé ; [largeur, hauteur, échelle de dessin, pièces(L, peinture, lueur, angle), nombre d'images d'une rotation, part de tour] */
const petals=(L,n,a,f)=>{for(let i=0;i<n;i++)L.f(g=>{g.save();g.rotate(a+i*TAU/n);f(g);g.restore()},f.o)};
const petal=(o,p)=>{const f=g=>{poly(g,p);g.fill()};f.o=o;return f};
const ART={
  ship:[19,18,1.12,(L,c,l)=>{
    L.m([[1.5,.2],[6.2,2.2],[7.6,1.2],[7.8,4.6],[6.4,5.6],[2.2,5]],{c:WHITE,h:1,b:.9,m:.7});
    L.m([[2.6,1.6],[5.8,3],[5.8,4.4],[2.6,4]],{c,h:1.7,b:.4,m:.5});
    L.m([[6.6,-2.6],[7.4,-1.6],[8,1.4],[8,5.4],[6.9,6.6],[6.1,4],[6,.4]],{c:STEEL,h:1.7,b:.8,m:.9});L.m([[6.7,-1],[7.3,.4],[7.4,3.6],[6.7,4.6]],{c,h:2.3,b:.4,m:.6});L.r(4.1,-1.2,.9,3.6,.4,{c:IRON,h:1.9,b:.4,m:1,two:1});
    L.r(2,2.6,2,4.2,.8,{c:IRON,h:2,b:.8,m:.9,two:1});
    L.h([[0,-8.4],[.8,-6.2],[1.7,-1.4],[2.1,3.4],[1.3,6],[0,6.4]],{c:WHITE,h:2.2,b:1.2,m:.8});
    L.h([[0,-8.4],[.8,-6.2],[1.05,-4.8],[0,-4.4]],{c,h:2.7,b:.6,m:.6});
    L.cut([[0,2.4,1.9,2],[1,-4.4,1.3,-1],[4,2.6,4,4.8],[5.4,2.4,5.4,5]]);
    L.f(g=>{g.beginPath();g.ellipse(0,-1.5,1.05,2.5,0,0,TAU);g.fill()},{c:'#0c2348',h:3,b:.8,m:1});
    L.glow(g=>{g.beginPath();g.ellipse(-.15,-2.2,.5,1.3,0,0,TAU);g.fill()},'#58c4ff',.6);
    L.glow(g=>{for(const s of[-1,1]){g.fillRect(s*3-.65,6.1,1.3,.7);g.fillRect(s*4.55-.3,-1.5,.6,.5)}},l);
  }],
  e1:[14,13,1.18,(L,c,l)=>{
    L.h([[0,-1.4],[1.7,-1.7],[2.5,-4.4],[3.5,-5.4],[4.7,-4],[5.1,-.8],[4.3,1.8],[2.3,3.8],[0,4.6]],{c:IRON,h:1,b:1.1,m:.8});
    L.m([[2,-.7],[3.1,-3.9],[3.7,-4.4],[4.3,-3.3],[4.5,-.7],[3.7,1.4],[2,2.8]],{c,h:1.7,b:.55,m:.5});
    L.h([[0,-2.2],[.9,-1.4],[1.2,1.4],[0,3.9]],{c:STEEL,h:2.1,b:.8,m:.9});
    L.cut([[2.6,-2.2,4.5,-1.8],[2.1,.8,4.2,.2]]);L.eye(0,.5,.72,l);L.glow(g=>{for(const s of[-1,1]){g.beginPath();g.ellipse(s*2.1,2,.8,.28,-s*.7,0,TAU);g.fill()}},l);
  }],
  e2:[16,13,1.15,(L,c,l)=>{
    L.m([[1.2,-1.4],[4.2,-4.8],[6.4,-5],[5.4,-1],[5.4,1],[6.4,5],[4.2,4.6],[1.2,1.6]],{c:IRON,h:1,b:.9,m:.8});
    L.m([[2.6,-1.5],[4.5,-3.8],[5.5,-4],[4.7,-.7],[4.7,.9],[5.5,4],[4.5,3.6],[2.6,1.6]],{c,h:1.6,b:.5,m:.5});
    L.cut([[3.1,-2.3,5.1,-2.3],[3.1,2.3,5.1,2.3],[2.6,0,4.7,0]]);
    L.d(0,0,2.5,{c:STEEL,h:1.8,b:1.4,m:.9});L.d(0,0,1.7,{c:DARK,h:2.6,b:.4,m:.8});L.eye(0,0,.95,l);
    L.glow(g=>{for(const s of[-1,1])for(const y of[-4.4,4.3]){disc(g,s*5.6,y,.32);g.fill()}},l);
  }],
  e8:[13,13,1.5,(L,c,l)=>{
    L.h([[0,-.8],[1.6,-1.4],[2.3,-3.6],[3.4,-3.9],[3.7,-1],[2.8,1.6],[1.2,3.4],[0,4.4]],{c:IRON,h:1,b:.9,m:.8});
    L.m([[1.5,-.7],[2.5,-3.1],[3,-3],[3,-.7],[2.2,1.2],[1.1,2.5]],{c,h:1.6,b:.45,m:.5});
    L.h([[0,-1.5],[.7,-.9],[.6,2.4],[0,3.8]],{c:WHITE,h:2,b:.5,m:.9});L.eye(0,.2,.55,l);
  }],
  e5:[12,18,1.1,(L,c,l)=>{
    L.h([[0,-4.6],[1.7,-4.8],[2.5,-7.4],[3.7,-7],[4.1,-2],[4.1,3.4],[2.4,6.4],[0,7.4]],{c:IRON,h:1,b:1.1,m:.8});
    L.h([[0,-3.4],[3,-3.6],[3.3,2.8],[1.9,5.2],[0,6]],{c,h:1.7,b:.8,m:.5});
    L.r(1,-2.4,1.5,5,.5,{c:DARK,h:1.4,b:.3,m:.9,two:1});L.glow(g=>{for(const s of[-1,1])for(let i=0;i<3;i++)g.fillRect(s*1.75-.5,-2+i*1.6,1,.95)},l);
    L.r(-.45,-4.8,.9,11,.4,{c:STEEL,h:2.2,b:.4,m:1});L.cut([[2.6,-6,3.7,-5.8],[3.2,-1,4.1,-1],[3.1,1.4,4.1,1.4]]);L.eye(0,5.2,.55,l);
  }],
  e3:[16,16,1.12,(L,c,l,a)=>{
    petals(L,4,a,petal({c:STEEL,h:.8,b:.5,m:1},[[-1.3,-3],[-.6,-5.6],[1.8,-6.8],[1.5,-3]]));
    L.d(0,0,4.5,{c:IRON,h:1.2,b:1.2,m:.8});L.d(0,0,3.7,{c,h:1.9,b:1.5,m:.5});
    L.f(g=>{g.lineWidth=.35;for(let i=0;i<4;i++){g.save();g.rotate(a+i*TAU/4);g.beginPath();g.moveTo(0,-1.8);g.lineTo(0,-3.6);g.stroke();g.restore()}},{c:DARK,h:1.7,b:.1,m:.4});
    L.d(0,0,2,{c:'#0d2140',h:2.8,b:1.2,m:1});L.glow(g=>{disc(g,-.35,-.4,.85);g.fill()},l,.8);
  }],
  e4:[16,16,1.12,(L,c,l,a)=>{
    petals(L,4,a,petal({c,h:.9,b:.6,m:.7},[[-1.6,-3],[-1.2,-5.4],[.2,-7],[1.4,-5],[1.6,-3]]));
    L.f(g=>{g.beginPath();g.arc(0,0,4.7,0,TAU);g.arc(0,0,2.7,0,TAU,true);g.fill()},{c:IRON,h:1.4,b:1.2,m:.9});
    L.f(g=>{g.lineWidth=.7;g.beginPath();g.arc(0,0,3.8,0,TAU);g.stroke()},{c:STEEL,h:2.6,b:.4,m:1});
    L.d(0,0,2.6,{c:'#0c0818',h:.3,b:.2,m:.2});L.glow(g=>{disc(g,0,0,1.5);g.fill();g.lineWidth=.3;g.beginPath();g.arc(0,0,2.2,a,a+4.2);g.stroke()},l);
  }],
  e7:[17,17,1.12,(L,c,l,a)=>{
    petals(L,6,a,petal({c:STEEL,h:.8,b:.5,m:1},[[-1.1,-3.4],[-.1,-7],[1.1,-3.4]]));
    L.d(0,0,4.9,{c:'#5b2018',h:1.2,b:1.4,m:.8});
    petals(L,6,a,petal({c,h:2.1,b:.5,m:.6},[[-1.5,-2.5],[-1.9,-4.2],[1.9,-4.2],[1.5,-2.5]]));
    L.glow(g=>{disc(g,0,0,2);g.fill();g.lineWidth=.35;for(let i=0;i<6;i++){g.save();g.rotate(a+(i+.5)*TAU/6);g.beginPath();g.moveTo(0,-1.8);g.lineTo(0,-4.4);g.stroke();g.restore()}},l);
  }],
  es:[12,12,1.2,(L,c,l,a)=>{petals(L,4,a,petal({c,h:.9,b:.6,m:.8},[[-1.4,-1.4],[0,-5],[1.4,-1.4]]));L.d(0,0,2.1,{c:IRON,h:1.6,b:.9,m:.9});L.glow(g=>{disc(g,0,0,1.1);g.fill()},l)}],
  e6:[13,13,1.3,(L,c,l)=>{
    petals(L,4,TAU/8,petal({c:IRON,h:1,b:.8,m:.8},[[-1.2,0],[-1.5,-4.4],[0,-5.6],[1.5,-4.4],[1.2,0]]));
    petals(L,4,TAU/8,petal({c,h:1.7,b:.4,m:.5},[[-.8,-1.8],[-.95,-4],[0,-4.8],[.95,-4],[.8,-1.8]]));
    L.d(0,0,1.9,{c:STEEL,h:2,b:.9,m:.9});L.eye(0,0,.8,l);
  }],
  ex:[15,13,1.2,(L,c,l)=>{
    for(const s of[1,-1])L.f(g=>{g.save();g.rotate(s*.95);g.beginPath();g.roundRect(-1.4,-6.4,2.8,12.8,1.2);g.fill();g.restore()},{c:IRON,h:1,b:.9,m:.8});
    for(const s of[1,-1])L.f(g=>{g.save();g.rotate(s*.95);for(const y of[-5.7,1.9]){g.beginPath();g.roundRect(-.85,y,1.7,3.8,.6);g.fill()}g.restore()},{c,h:1.7,b:.4,m:.5});
    L.d(0,0,2.1,{c:STEEL,h:2,b:1,m:.9});L.eye(0,0,.95,l);L.glow(g=>{for(const [x,y] of[[5,-3.6],[-5,-3.6],[5,3.6],[-5,3.6]]){disc(g,x,y,.35);g.fill()}},l);
  }],
  e0:[13,13,1.3,(L,c,l)=>{
    L.f(g=>{g.beginPath();g.roundRect(-4.2,-4.2,8.4,8.4,2.4);g.roundRect(-1.8,-1.8,3.6,3.6,.8);g.fill('evenodd')},{c:IRON,h:1,b:1.2,m:.9});
    L.f(g=>{for(let i=0;i<4;i++){g.save();g.rotate(i*TAU/4);g.beginPath();g.roundRect(-2.1,-3.7,4.2,1.3,.5);g.fill();g.restore()}},{c,h:2.1,b:.4,m:.6});
    L.cut([[2.2,-2.2,3.8,-3.8],[2.2,2.2,3.8,3.8]]);L.f(g=>{g.beginPath();g.rect(-1.8,-1.8,3.6,3.6);g.fill()},{c:'#041a20',h:.3,b:.1,m:.1});L.glow(g=>{g.beginPath();g.roundRect(-1.1,-1.1,2.2,2.2,.5);g.fill()},l);
  }],
  e10:[17,17,1.12,(L,c,l,a)=>{
    const r=f=>g=>{g.save();g.rotate(a);f(g);g.restore()};
    L.f(r(g=>g.fillRect(-5.6,-.7,11.2,1.4)),{c:STEEL,h:.9,b:.6,m:1});
    L.f(r(g=>{for(const s of[-1,1]){g.beginPath();g.roundRect(s*5.9-1.1,-3.7,2.2,7.4,.9);g.fill()}}),{c:IRON,h:1.2,b:.9,m:.8});
    L.f(r(g=>{for(const s of[-1,1]){g.beginPath();g.roundRect(s*5.9-.6,-2.9,1.2,5.8,.5);g.fill()}}),{c,h:2,b:.4,m:.5});
    L.d(0,0,3,{c:IRON,h:1.6,b:1.2,m:.9});L.d(0,0,2.2,{c,h:2.4,b:.8,m:.5});L.eye(0,0,1,l);
  }],
  tri:[18,16,1.1,(L,c,l)=>{
    L.h([[0,-6.8],[1.1,-6],[7.4,4.4],[6.6,5.9],[0,5.9]],{c:IRON,h:1,b:1.3,m:.8});L.h([[0,-4.8],[5.4,4.6],[0,4.6]],{c,h:1.9,b:.8,m:.5});
    L.h([[0,-2.4],[3.3,3.5],[0,3.5]],{c:DARK,h:1.4,b:.3,m:.8});L.cut([[1.2,-3,2.3,-3.6],[3.4,1,4.7,.3],[2.6,4.6,2.6,5.9]]);L.eye(0,1.5,1.25,l);
    L.glow(g=>{for(const [x,y] of[[0,-5.8],[6.2,5],[-6.2,5]]){disc(g,x,y,.38);g.fill()}},l);
  }],
  sw:[22,16,1.08,(L,c,l)=>{
    L.r(-7.4,-1,14.8,2,.6,{c:STEEL,h:.9,b:.7,m:1});
    L.m([[6.2,-6],[7.6,-6.4],[8.8,-3.8],[9,0],[8.8,3.8],[7.6,6.4],[6.2,6]],{c:IRON,h:1.1,b:.9,m:.8});L.m([[6.9,-4.6],[7.8,-4.4],[8.2,0],[7.8,4.4],[6.9,4.6]],{c,h:1.8,b:.4,m:.6});
    L.cut([[6.4,-2,8.7,-2],[6.4,2,8.7,2]]);
    L.h([[0,-3.2],[1.8,-3.2],[2.7,-5.2],[3.6,-2.4],[3.1,1.6],[1.4,4],[0,4.8]],{c:WHITE,h:1.8,b:1.2,m:.8});L.h([[0,-2],[1.6,-1.8],[1.7,1],[0,3]],{c,h:2.8,b:.6,m:.6});L.eye(0,0,1,'#ff6a86');
    L.glow(g=>{for(const s of[-1,1])g.fillRect(s*7.5-.25,-1.2,.5,2.4)},l);
  }],
  wh:[22,22,1.08,(L,c,l,a)=>{
    L.d(0,0,7.8,{c:DARK,h:.4,b:.6,m:.4});
    petals(L,4,a,petal({c:STEEL,h:1.2,b:.6,m:1},[[-.7,0],[-1.1,-6.4],[1.1,-6.4],[.7,0]]));
    L.f(g=>{g.beginPath();g.arc(0,0,8.2,0,TAU);g.arc(0,0,5.7,0,TAU,true);g.fill()},{c:IRON,h:1.5,b:1.4,m:.9});
    petals(L,8,a,petal({c,h:2.5,b:.4,m:.6},[[-1,-6.3],[-1.2,-7.7],[1.2,-7.7],[1,-6.3]]));
    L.d(0,0,2.8,{c:STEEL,h:2.2,b:1.2,m:1});L.eye(0,0,1.4,l);L.glow(g=>{for(let i=0;i<4;i++){g.save();g.rotate(a+(i+.5)*TAU/4);disc(g,0,-7,.4);g.fill();g.restore()}},l);
  }],
  bo1:[25,22,1.12,(L,c,l)=>{
    L.h([[0,-3.8],[4.6,-4],[6.6,-8.4],[8.6,-8.8],[9.6,-5],[9.4,2.6],[7.4,6.4],[3.6,8.2],[0,8.4]],{c:IRON,h:1,b:1.6,m:.8});
    L.m([[5.8,-4.4],[7.3,-7.6],[8.4,-7.4],[8.7,-3.6],[8.4,1.6],[6.6,1.2]],{c,h:1.9,b:.7,m:.6});
    L.m([[.8,-1.8],[5.6,-2.4],[5.9,2.2],[4.1,5.2],[.8,5.8]],{c:DARK,h:1.2,b:.4,m:.9});
    L.glow(g=>{for(const s of[-1,1])for(let i=0;i<4;i++){g.beginPath();g.roundRect(s*3.2-2.1+i*.12,-1.3+i*1.55,4.2-i*.5,.85,.3);g.fill()}},l,.7);
    L.h([[0,-4.6],[1.5,-3.8],[1.1,3],[0,7.6]],{c:STEEL,h:2.6,b:.9,m:1});L.cut([[6.4,2.6,9.2,2],[4.4,6,6,7.2],[6.8,-2,8.6,-2.4],[2.4,-4,2.6,-2]]);
    L.r(6.9,2.4,1.4,4.6,.6,{c:STEEL,h:2.2,b:.6,m:1,two:1});L.eye(0,-1.4,1.1,l);L.glow(g=>{for(const s of[-1,1]){disc(g,s*7.6,6.6,.5);g.fill();disc(g,s*8,-8,.4);g.fill()}},l);
  }],
  bo2:[25,22,1.08,(L,c,l)=>{
    L.h([[0,-6],[4.8,-6],[4.6,3.2],[0,7.8]],{c:DARK,h:.8,b:.6,m:.7});
    L.glow(g=>{g.lineWidth=.85;for(let y=-4.6;y<4;y+=1.9){g.beginPath();g.moveTo(-3.9,y);g.lineTo(0,y+2);g.lineTo(3.9,y);g.stroke()}},l,.8);
    L.m([[4,-8],[8.7,-8],[9.2,-5],[9.2,4.4],[7.2,8.2],[6,5.4],[4,3.6]],{c:IRON,h:1.4,b:1.3,m:.85});
    L.m([[5,-6.6],[8,-6.6],[8.2,3.6],[7,5.6],[5,2.8]],{c,h:2.3,b:.6,m:.6});L.r(5.7,-4.8,1.7,5.6,.6,{c:DARK,h:2.2,b:.3,m:.9,two:1});L.glow(g=>{for(const s of[-1,1])for(let i=0;i<3;i++)g.fillRect(s*6.55-.45,-4.2+i*1.7,.9,1.1)},l);
    L.h([[0,-7.4],[4.2,-7.4],[4.2,-5.4],[0,-5.4]],{c:STEEL,h:2,b:.6,m:1});L.cut([[5.2,1.6,8.2,1.6],[1.4,-7.4,1.4,-5.4],[8.5,-3,9.2,-3],[8.5,0,9.2,0]]);
    L.glow(g=>{for(const s of[-1,1]){disc(g,s*7.1,7,.45);g.fill()}},l);
  }],
  bo3:[27,17,1.12,(L,c,l)=>{
    for(const x of[-5,5])for(const s of[1,-1])L.f(g=>{g.save();g.translate(x,0);g.rotate(s*.95);g.beginPath();g.roundRect(-1.7,-6.8,3.4,13.6,1.4);g.fill();g.restore()},{c:IRON,h:1,b:1.1,m:.85});
    for(const x of[-5,5])for(const s of[1,-1])L.f(g=>{g.save();g.translate(x,0);g.rotate(s*.95);for(const y of[-6,2.2]){g.beginPath();g.roundRect(-1,y,2,3.8,.7);g.fill()}g.restore()},{c,h:1.9,b:.5,m:.6});
    L.r(-3.4,-1.1,6.8,2.2,.7,{c:STEEL,h:1.8,b:.7,m:1});L.d(5,0,2.6,{c:IRON,h:2.1,b:1.2,m:.9,two:1});L.eye(5,0,1.35,l,true);L.eye(0,0,.8,l);
    L.glow(g=>{for(const x of[-5,5])for(const u of[-4.9,4.9])for(const y of[-3.5,3.5]){disc(g,x+u,y,.4);g.fill()}},l);
  }],
  supL:[24,18,1.06,(L,c,l)=>supHull(L,c,l,-1)],supR:[24,18,1.06,(L,c,l)=>supHull(L,c,l,1)]
};
/* demi-croiseur : s = −1 (gauche) ou 1 (droite) */
function supHull(L,c,l,s){
  const P=p=>p.map(q=>[q[0]*s,q[1]]);
  L.p(P([[9.4,-6.8],[7.2,-5.6],[5.6,-3],[-8.6,-3],[-8.6,6],[6.6,6],[9,3.6]]),{c:IRON,h:1,b:1.3,m:.85});
  L.p(P([[8.3,-4.6],[6.8,-3.8],[5.6,-1.6],[6,3.8],[7.8,2.6]]),{c,h:1.9,b:.6,m:.6});
  L.p(P([[4.8,-1.6],[-8.6,-1.6],[-8.6,3],[4.8,3]]),{c:DARK,h:1.4,b:.4,m:.8});
  L.f(g=>{for(let x=-7.6;x<4;x+=3){g.beginPath();g.roundRect(Math.min(x*s,(x+2.2)*s),-1,2.2,3.4,.5);g.fill()}},{c,h:1.9,b:.4,m:.6});
  L.glow(g=>{for(let x=-7.1;x<4;x+=3)g.fillRect(Math.min(x*s,(x+1.2)*s),-.1,1.2,1.6)},l);
  L.f(g=>{for(let x=-6;x<5;x+=4.4){g.beginPath();g.roundRect(Math.min(x*s,(x+1.2)*s),4,1.2,3,.4);g.fill()}},{c:STEEL,h:2,b:.5,m:1});
  L.f(g=>{g.lineWidth=.3;for(const x of[-5.4,-2.4,.6,3.6]){g.beginPath();g.moveTo(x*s,-3);g.lineTo(x*s,-1.7);g.stroke()}},{c:DARK,h:.6,b:.1,m:.3});
  L.glow(g=>{disc(g,8.6*s,-5.6,.45);g.fill()},l);
}
/* bonus : pastille colorée et pictogramme */
function gem(g,a,b,f){
  g.shadowColor=a;g.shadowBlur=4*K;g.fillStyle=b;g.beginPath();g.roundRect(-5.6,-5.6,11.2,11.2,3.4);g.fill();g.fill();g.shadowBlur=0;
  g.fillStyle=vgrad(g,-5.6,5.6,'#ffffff',a,b);g.beginPath();g.roundRect(-5.4,-5.4,10.8,10.8,3.2);g.fill();
  g.fillStyle=vgrad(g,-4.4,4.4,b,'#0b1024');g.beginPath();g.roundRect(-4.5,-4.5,9,9,2.4);g.fill();
  g.fillStyle=g.strokeStyle='#fff';g.lineWidth=1.3;g.lineCap=g.lineJoin='round';f(g);
}
/* tirs, pièces : dessin direct, sans relief */
const FLAT={
  i_rep:[14,14,g=>gem(g,'#7dffb0','#0f8a4c',g=>{g.beginPath();g.moveTo(0,-2.4);g.lineTo(0,2.4);g.moveTo(-2.4,0);g.lineTo(2.4,0);g.stroke()})],
  i_gd:[14,14,g=>gem(g,'#7fdcff','#1766c4',g=>{poly(g,[[0,-3],[2.6,-2],[2.4,.6],[0,3],[-2.4,.6],[-2.6,-2]]);g.fill()})],
  i_bm:[14,14,g=>gem(g,'#ffb067','#c2410c',g=>{disc(g,-.4,.7,2.1);g.fill();g.lineWidth=.8;g.beginPath();g.moveTo(1,-.8);g.lineTo(2.4,-2.4);g.stroke()})],
  i_dr:[14,14,g=>gem(g,'#d9b8ff','#6b2fd0',g=>{for(const x of[-1.8,1.8]){poly(g,[[x,-2.4],[x+1.5,2],[x,1.1],[x-1.5,2]]);g.fill()}})],
  i_w:[14,14,g=>gem(g,'#ffe58a','#b07a00',g=>{g.beginPath();g.moveTo(0,2.6);g.lineTo(0,-2.4);g.moveTo(-2.1,-.4);g.lineTo(0,-2.5);g.lineTo(2.1,-.4);g.stroke()})],
  b_std:[8,17,g=>bolt(g,1.3,11,'#9ff0ff','#1aa7ff')],b_tri:[9,10,g=>bolt(g,1.6,6,'#c4f4ff','#2fc4ff')],b_quad:[9,12,g=>bolt(g,1.7,8,'#d5e4ff','#5478ff')],
  b_pla:[12,19,g=>{bolt(g,2.4,12,'#f0c8ff','#b03cff')}],b_arch:[11,15,g=>bolt(g,2,9,'#fff0b8','#ffb51c')],b_ult:[12,18,g=>bolt(g,2.3,11.5,'#d8fff6','#12dcb8')],
  ballp:[15,15,g=>{orb(g,3.6,'#d4f0ff','#2f9dff');g.strokeStyle='rgba(190,235,255,.75)';g.lineWidth=.35;g.beginPath();g.ellipse(0,0,5,1.7,.5,0,TAU);g.stroke();g.beginPath();g.ellipse(0,0,5,1.7,-.9,0,TAU);g.stroke()}],
  aim:[9,9,g=>orb(g,1.9,'#ffb3c4','#ff2f5e')],bub:[12,12,g=>{orb(g,2.3,'#ffc4f2','#e83cc8');g.strokeStyle='#ffb0ee';g.lineWidth=.45;disc(g,0,0,3.3);g.stroke()}],
  ball:[16,16,g=>{orb(g,3.7,'#ffe0b0','#ff5a1f');g.strokeStyle='rgba(255,190,120,.8)';g.lineWidth=.4;disc(g,0,0,4.9);g.stroke()}],
  bomb:[9,12,g=>bolt(g,1.6,6,'#ffc2cf','#ff3a5e')],miss:[9,17,g=>{bolt(g,1.3,10,'#ffdca8','#ff7a1f');poly(g,[[-2,-3.6],[0,-1.8],[2,-3.6],[1.1,-5.4],[-1.1,-5.4]]);g.fillStyle='#ffb35c';g.fill()}],
  arrow:[11,18,g=>{bolt(g,1.1,12,'#ffd0a8','#ff6a1f');poly(g,[[-2.8,1.4],[0,7],[2.8,1.4],[0,3]]);g.fillStyle='#fff1e0';g.fill();poly(g,[[-2,-6.4],[0,-4],[2,-6.4],[0,-5.4]]);g.fillStyle='#ffb27a';g.fill()}],
  gd:[11,11,g=>{poly(g,[[-2.8,-1.6],[0,3.6],[2.8,-1.6],[0,-.2]]);g.shadowColor='#ff3a7a';g.shadowBlur=3*K;g.fillStyle='#ffc4dc';g.fill();g.fill()}],
  c50:[14,14,g=>coin(g,4.3,'$')],c100:[19,14,g=>{g.save();g.translate(2.8,0);coin(g,4.2,'');g.restore();g.save();g.translate(-2.4,0);coin(g,4.5,'$');g.restore()}],
  c500:[18,18,g=>{coin(g,6,'D',['#f2fbff','#8fd8ff','#2b6fc0'])}]
};
function bolt(g,w,h,a,b){
  g.shadowColor=b;g.shadowBlur=3.4*K;g.fillStyle=b;g.beginPath();g.roundRect(-w,-h/2,w*2,h,w);g.fill();g.fill();g.shadowBlur=0;
  g.fillStyle=vgrad(g,-h/2,h/2,'#ffffff',a,b);g.beginPath();g.roundRect(-w*.66,-h/2+.4,w*1.32,h-.8,w*.6);g.fill();
  g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.roundRect(-w*.3,-h/2+.9,w*.6,h*.55,w*.3);g.fill();
}
function orb(g,r,a,b){g.shadowColor=b;g.shadowBlur=3*K;g.fillStyle=b;disc(g,0,0,r);g.fill();g.fill();g.shadowBlur=0;g.fillStyle=rgrad(g,-r*.2,-r*.25,r*.95,'#ffffff','#ffffff',a,b);disc(g,0,0,r*.9);g.fill()}
function coin(g,r,t,c){
  c=c||['#fff6c4','#ffc72e','#9a5a06'];g.shadowColor=c[1];g.shadowBlur=2.8*K;g.fillStyle=c[2];disc(g,0,0,r);g.fill();g.shadowBlur=0;
  g.fillStyle=vgrad(g,-r,r,c[0],c[1],c[2]);disc(g,0,0,r*.95);g.fill();g.fillStyle=vgrad(g,-r,r,c[2],c[1],c[0]);disc(g,0,0,r*.76);g.fill();g.fillStyle=vgrad(g,-r,r,c[0],c[1]);disc(g,0,0,r*.68);g.fill();
  if(t){g.fillStyle=c[2];g.font=`600 ${r*1.3}px Outfit,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,r*.09)}
}
const TURN={e3:[8,4],e4:[8,4],e7:[6,6],es:[6,4],e10:[12,2],wh:[8,4]}; /* images par motif, symétrie : l'éclairage reste fixe pendant la rotation */
let sprites={};
/* image d'un dessin à l'échelle courante ; fr : image de rotation ; white : silhouette blanche (touché) */
function sprite(k,white,fr=0){
  const id=k+(fr||'')+(white?'!':'');if(sprites[id])return sprites[id];
  let m,w,h;
  if(white){
    const s=sprite(k,false,fr);if(!s)return null;w=s.w;h=s.h;m=mkc(s.m.width,s.m.height);const g=m.getContext('2d');
    g.drawImage(s.m,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,m.width,m.height);
  }else if(ART[k]){
    const a=ART[k],H=hue(k),z=a[2],pad=4;w=(a[0]+pad*2)*z;h=(a[1]+pad*2)*z;
    const T=TURN[k],ang=T?fr/T[0]*TAU/T[1]:0,b=bake(w/z,h/z,Math.min(K*z,k==='ship'?9:6.4),L=>a[3](L,H[0],H[1],ang),rgb(H[1]).map(v=>v*.8));
    m=mkc(b.width,b.height);const g=m.getContext('2d');
    g.shadowColor=H[1];g.shadowBlur=2.6*K;g.globalAlpha=.6;g.drawImage(b,0,0);g.shadowBlur=0;g.globalAlpha=1;g.drawImage(b,0,0);
  }else{
    const a=FLAT[k];if(!a)return null;const pad=5;w=a[0]+pad*2;h=a[1]+pad*2;m=mkc(w*K,h*K);const g=m.getContext('2d');g.translate(m.width/2,m.height/2);g.scale(K,K);a[2](g);
  }
  return sprites[id]={m,w,h};
}

/* ---------- bruit fractal pour les décors ---------- */
function seeded(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
function noiseField(seed,per){ /* bruit de valeur lissé, périodique en y (per) */
  const r=seeded(seed),P=new Float32Array(4096).map(()=>r()),at=(x,y,q)=>P[((x*73+((y%q)+q)%q*157)&4095)];
  const one=(x,y,q)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (at(i,j,q)*(1-a)+at(i+1,j,q)*a)*(1-b)+(at(i,j+1,q)*(1-a)+at(i+1,j+1,q)*a)*b};
  return(x,y,oct=4)=>{let s=0,a=.5,f=1,t=0;for(let o=0;o<oct;o++){s+=a*one(x*f+o*17,y*f,per*f);t+=a;a*=.5;f*=2}return s/t};
}
const hsl=(h,s,l)=>{h=((h%360)+360)%360/30;const f=n=>{const k=(n+h)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]};

/* ---------- décor d'un secteur : nébuleuse, planète, trois plans d'étoiles, parois rocheuses éclairées ---------- */
/* teinte dominante, teinte d'appui, planète [type, x, y, rayon, teinte, anneau] */
const SKY=[[228,272,['roche',134,70,30,215]],[268,312,['gaz',22,52,44,28,1]],[204,232,['glace',138,96,36,196]],[172,206,['gaz',18,120,52,168]],[292,332,['roche',128,44,24,300]],[246,206,['gaz',142,86,50,258,1]],[8,344,['lave',26,66,40,12]],
  [324,276,['roche',136,120,34,330]],[212,180,['glace',20,48,30,208]],[24,352,['lave',134,74,48,20]],[152,186,['gaz',24,92,46,140]],[196,250,['glace',138,54,40,190,1]],[352,18,['lave',80,40,58,356]]];
let bgC=null,bgSec=-1,wallC=null,wallB=null,planC=null,stars=null,sun=null;
function makeBg(sec){
  const [a,b,pl]=SKY[sec%SKY.length];bgSec=sec;
  /* nébuleuse : deux nuages de teintes différentes, filaments sombres */
  const w=120,h=186,m=mkc(w,h),g=m.getContext('2d'),im=g.createImageData(w,h),N=noiseField(sec*97+11,64),A=hsl(a,.75,.5),B=hsl(b,.8,.55);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/26,v=y/26,q=N(u+3,v,3),n1=N(u+q*1.6,v+q*1.2,5),n2=N(u*1.3+9-q,v*1.3+q,5),dk=N(u*2.2+20,v*2.2,4);
    const c1=Math.pow(clamp((n1-.42)*2.6,0,1),1.7)*.52,c2=Math.pow(clamp((n2-.47)*2.8,0,1),1.8)*.55,f=clamp(1.25-dk*.95,.25,1),i=(y*w+x)*4,fade=.62+.38*(1-y/h);
    for(let c=0;c<3;c++){const base=[.014,.017,.045][c];im.data[i+c]=255*clamp(base+(A[c]*c1+B[c]*c2+(c1*c2)*.9)*f*fade,0,1)}
    im.data[i+3]=255;
  }
  g.putImageData(im,0,0);bgC=m;planC=makePlanet(sec,pl);
  wallC=makeWall(sec*31+5,16,a,b,1);wallB=makeWall(sec*31+6,22,a,b,.42);
}
function makePlanet(sec,[type,,,r,h,ring]){
  const k=Math.min(3.2,K*.55),R=r*k,S=Math.ceil(R*(ring?4.2:2.5)),m=mkc(S,S),g=m.getContext('2d'),im=g.createImageData(S,S),N=noiseField(sec*13+3,64),o=S/2;
  const c1=hsl(h,.55,.55),c2=hsl(h+(type==='gaz'?24:-16),.5,.28),c3=hsl(h+30,.35,.8);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const u=(x-o)/R,v=(y-o)/R,d=u*u+v*v,i=(y*S+x)*4;
    if(d>1.32)continue;
    const D=Math.sqrt(d);
    if(D>1){const t=clamp(1-(D-1)/.14,0,1),lt=clamp((-u*.62-v*.6)*.9+.35,0,1);im.data[i]=255*c3[0];im.data[i+1]=255*c3[1];im.data[i+2]=255*c3[2];im.data[i+3]=255*Math.pow(t,2.4)*lt*.55;continue}
    const z=Math.sqrt(1-d),lon=Math.atan2(u,z),lat=Math.asin(clamp(v,-1,1));
    let t,e=0;
    if(type==='gaz'){const w=N(lon*1.5+4,lat*3+9,4);t=.5+.5*Math.sin(lat*15+w*6);t=t*.75+w*.25}
    else{t=N(lon*2.6+6,lat*2.6+7,5);t=clamp((t-.3)*2.2,0,1);if(type==='lave')e=Math.pow(clamp(1-Math.abs(N(lon*4+2,lat*4+5,4)-.5)*14,0,1),2)}
    const lt=clamp(u*-.62+v*-.55+z*.42+.04,0,1),rim=Math.pow(1-z,3)*clamp(-u*.6-v*.6+.35,0,1);
    for(let c=0;c<3;c++){let q=(c2[c]*(1-t)+c1[c]*t);if(type==='glace')q=q*.6+c3[c]*.4*t;im.data[i+c]=255*clamp(q*(lt*1.05+.02)+c3[c]*rim*.8+(c===0?1:c===1?.38:.08)*e*(.35+.65*lt)*.9,0,1)}
    im.data[i+3]=255;
    /* bord fondu dans le halo */
    const ed=clamp((1-D)*R*.7,0,1);if(ed<1){const lt=clamp((-u*.62-v*.6)*.9+.35,0,1)*.55;for(let c=0;c<3;c++)im.data[i+c]=im.data[i+c]*ed+255*c3[c]*(1-ed);im.data[i+3]=255*(ed+(1-ed)*lt)}
  }
  g.putImageData(im,0,0);
  if(ring){
    const f=mkc(S,S),q=f.getContext('2d');q.translate(o,o);q.rotate(-.38);q.scale(1,.26);
    for(let i=0;i<26;i++){const rr=R*(1.35+i*.026),n=N(i*.9,3,2);q.strokeStyle=`hsl(${h+20} 40% ${48+n*34}% / ${(.12+n*.5).toFixed(2)})`;q.lineWidth=R*.028;q.beginPath();q.arc(0,0,rr,0,TAU);q.stroke()}
    /* moitié arrière derrière la planète */
    const bk=mkc(S,S),z=bk.getContext('2d');z.save();z.translate(o,o);z.rotate(-.38);z.beginPath();z.rect(-S,-S,2*S,S);z.restore();z.save();z.clip();z.drawImage(f,0,0);z.restore();z.drawImage(m,0,0);
    z.save();z.translate(o,o);z.rotate(-.38);z.beginPath();z.rect(-S,0,2*S,S);z.setTransform(1,0,0,1,0,0);z.clip();z.drawImage(f,0,0);z.restore();
    return{m:bk,s:S/k};
  }
  return{m,s:S/k};
}
/* paroi : relief rocheux périodique (256) éclairé, veines lumineuses et balises */
function makeWall(seed,wd,a,b,lum){
  const H=256,k=clamp(K*.62,1.2,4),W=Math.ceil(wd*k),Hh=Math.round(H*k),n=W*Hh,Z=new Float32Array(n),A=new Float32Array(n*3),E=new Float32Array(n*3),M=new Float32Array(n).fill(.18*lum),al=new Float32Array(n),N=noiseField(seed,32),N2=noiseField(seed+9,16),R=seeded(seed+1);
  const rock=hsl(a,.24,.36*lum+.05),dark=hsl(a+12,.3,.16*lum+.03),vein=hsl(b,.95,.6),lamps=[];for(let i=0;i<6;i++)lamps.push([13+i*41+R()*20,R()]);
  for(let y=0;y<Hh;y++){
    const v=y/k/8;
    const e=wd*(.36+.42*N2(2.3,v*.5,2)+.24*N(7.1,v*2,3)); /* multiples entiers de la période : la paroi se raccorde */
    for(let x=0;x<W;x++){
      const u=x/k,i=y*W+x,q=N(u/7+3,v,4),d=e-u-q*2.2;if(d<0){al[i]=clamp(1+d*k*.8,0,1);if(!al[i])continue}else al[i]=1;
      Z[i]=Math.min(d,3.4)*.75+q*5+Math.abs(N(u/3+9,v*2,3)-.5)*3;
      const t=clamp((q-.32)*2.4,0,1),vn=Math.pow(clamp(1-Math.abs(N(u/6+15,v,3)-.5)*22,0,1),3)*clamp(d*.5,0,1)*(lum>.8?.85:.25);
      for(let c=0;c<3;c++){A[i*3+c]=dark[c]*(1-t)+rock[c]*t;E[i*3+c]=vein[c]*vn}
    }
  }
  const m=light(W,Hh,k,Z,A,E,M,al,hsl(b,.8,.5).map(v=>v*.55*lum));
  if(lum>.8){const g=m.getContext('2d');g.scale(k,k);for(const [y,q] of lamps){const x=2.4+q*2;g.fillStyle='#151a28';g.beginPath();g.roundRect(x-1.6,y-3,3.2,6,.8);g.fill();g.fillStyle=vgrad(g,y-2.2,y+2.2,'#fff',`hsl(${b} 95% 70%)`);g.beginPath();g.roundRect(x-.55,y-2.1,1.1,4.2,.5);g.fill();g.globalCompositeOperation='lighter';g.fillStyle=rgrad(g,x,y,9,`hsl(${b} 95% 60% / .5)`,`hsl(${b} 95% 50% / 0)`);g.fillRect(x-9,y-9,18,18);g.globalCompositeOperation='source-over'}}
  return{m,w:wd};
}
function makeStars(){
  const r=seeded(4242);stars=[];for(let i=0;i<120;i++){const z=i<70?0:i<104?1:2;stars.push([r()*FW,r()*FH,z,.3+r()*.7,r()*TAU,z&&r()<.3?1:0])}
  sun=mkc(32,32);const g=sun.getContext('2d');g.fillStyle=rgrad(g,16,16,16,'rgba(255,255,255,1)','rgba(255,255,255,.35)','rgba(255,255,255,0)');g.fillRect(0,0,32,32);
}
/* boules de feu : du blanc à la fumée, avec un contour irrégulier */
let fire=null;
function fires(){
  if(fire)return fire;
  const S=48,N=noiseField(77,32);fire=[];
  for(let f=0;f<9;f++){
    const m=mkc(S,S),g=m.getContext('2d'),im=g.createImageData(S,S),t=f/8;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const u=(x-S/2+.5)/(S/2),v=(y-S/2+.5)/(S/2),d=Math.sqrt(u*u+v*v),n=N(u*1.7+5+f*.12,v*1.7+8,4),q=clamp((.86-d+(n-.5)*(.5+t*.9))*(3.4-t*1.4),0,1),h=clamp((1-d*.9)*1.25+(n-.5)*1.3-t*1.25,0,1),i=(y*S+x)*4;
      /* du blanc au jaune, à l'orange, au rouge sombre, puis à la fumée */
      const RP=[[.16,.15,.18],[.42,.1,.07],[.95,.34,.06],[1,.72,.2],[1,.97,.82]],z=h*3.999,j=z|0,w=z-j;
      for(let c=0;c<3;c++)im.data[i+c]=255*(RP[j][c]*(1-w)+RP[j+1][c]*w);
      im.data[i+3]=255*q*q*(3-2*q)*(1-Math.pow(t,1.8)*.93);
    }
    g.putImageData(im,0,0);fire.push(m);
  }
  return fire;
}

/* ---------- effets : étincelles filantes, boules de feu, fumée, débris, ondes ---------- */
let parts=[],puffs=[],chunks=[],rings=[],floats=[],shake=0,red=0,flashW=0,banner=null,scroll=0,muzzle=0,retroBoom=[],lowQ=false,slow=0;
const COL={b_std:'#7fe9ff',b_tri:'#bff0ff',b_quad:'#a8c0ff',b_pla:'#e0a0ff',b_arch:'#ffd76a',b_ult:'#9ffbe6',ball:'#a8dcff'};
function resetFx(){parts=[];puffs=[];chunks=[];rings=[];floats=[];retroBoom=[];shake=red=muzzle=flashW=0;EV.length=0}
function burst(x,y,n,sp,col,life,w){if(lowQ)n=n*.5|0;for(let i=0;i<n&&parts.length<380;i++){const a=Math.random()*TAU,v=sp*(.2+Math.random()*.8);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:life*(.45+Math.random()*.55),c:col[i%col.length],r:(w||.55)*(.6+Math.random()*.8)})}}
function blaze(x,y,n,r,life,sp){for(let i=0;i<n&&puffs.length<90;i++){const a=Math.random()*TAU,q=Math.random();puffs.push({x:x+Math.cos(a)*r*.45*q,y:y+Math.sin(a)*r*.45*q,vx:Math.cos(a)*sp*q,vy:Math.sin(a)*sp*q+6,l:-Math.random()*life*.35,m:life*(.7+Math.random()*.5),r:r*(.55+Math.random()*.6),a:Math.random()*TAU,w:(Math.random()-.5)*2.4})}}
function debris(x,y,n,sp,c){for(let i=0;i<n&&chunks.length<60;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7),s=.7+Math.random()*1.5;chunks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,m:.7+Math.random()*.7,a:Math.random()*TAU,w:(Math.random()-.5)*16,c:Math.random()<.45?c:Math.random()<.5?'#69728a':'#343b4e',p:[[-s,-s*.5],[s*.4,-s*.8],[s,s*.3],[-s*.2,s*.7]]})}}
function events(S){
  for(const e of EV){
    const [n,x,y]=e;
    if(n==='hit'){burst(x,y,4,70,[COL[e[3]]||'#fff','#fff'],.2,.45);rings.push({x,y,l:0,m:.14,r:3.4,c:COL[e[3]]||'#fff',f:1})}
    else if(n==='boom'){const H=hue(e[3]),b=e[4];burst(x,y,b?26:15,b?130:100,['#fff',H[2],H[1],'#ffcf7a'],.5);blaze(x,y,b?9:6,b?8.5:5.6,b?.62:.48,b?26:18);debris(x,y,b?9:5,b?75:58,H[0]);rings.push({x,y,l:0,m:.32,r:b?19:12,c:H[1]});retroBoom.push({x,y,l:0,big:b});if(b)shake=Math.max(shake,1.4)}
    else if(n==='bang'){const H=hue(e[3]);burst(x,y,80,210,['#fff',H[2],H[1],'#ffcf7a','#ff8a3c'],1);blaze(x,y,26,15,1.05,46);debris(x,y,26,120,H[0]);for(const [r,m] of[[22,.35],[44,.6]])rings.push({x,y,l:0,m,r,c:H[2]});retroBoom.push({x,y,l:0,big:1});shake=5.5;flashW=.55}
    else if(n==='pts')floats.push({x,y,l:0,t:'+'+nf(e[3]),c:'#ffe9a8'});
    else if(n==='cash'){floats.push({x,y,l:0,t:'+$'+e[3],c:'#ffd24a'});burst(x,y,10,60,['#fff3b0','#ffc72e'],.35);rings.push({x,y,l:0,m:.28,r:9,c:'#ffd24a'})}
    else if(n==='hurt'){burst(x,y,14,100,['#fff','#7fdcff','#ff8aa0'],.35);shake=Math.max(shake,2.6);red=1}
    else if(n==='die'){burst(x,y,110,230,['#fff','#8ff4ff','#ffcf7a','#ff7a3c'],1.2);blaze(x,y,30,15,1.2,52);debris(x,y,26,130,'#3f7bff');for(const [r,m] of[[22,.35],[56,.75]])rings.push({x,y,l:0,m,r,c:'#cfe9ff'});retroBoom.push({x,y,l:0,big:1});shake=7;flashW=.8}
    else if(n==='shot')muzzle=1;
    else if(n==='wave'){banner=bannerOf(S);subtitle(S);warm=null;if(bonusOn(S.st)&&S.st.m!=='esquive')CT.tools()}
    else if(n==='item'){const [t,c]=ITEM[e[3]];floats.push({x,y,l:0,t:e[4]||t,c});burst(x,y,16,80,['#fff',c],.45);rings.push({x,y,l:0,m:.35,r:14,c});CT.tools()}
    else if(n==='nuke'){for(const [r,m] of[[60,.4],[130,.65],[210,.9]])rings.push({x,y,l:0,m,r,c:'#ffd9a0'});burst(x,y,90,320,['#fff','#ffcf7a','#ff8a3c'],1);flashW=1;shake=6;CT.tools()}
    else if(n==='msg')floats.push({x,y,l:-.7,t:e[3],c:e[4]?'#7dffb0':'#ffe9a8'});
    else if(n==='graze')burst(x,y,3,60,['#fff','#9ff0ff'],.25,.4);
    else if(n==='gem'){floats.push({x,y,l:0,t:'+'+nf(e[3]),c:'#ffd24a'});burst(x,y,8,60,['#fff3b0','#ffc72e'],.35)}
    else if(n==='block'){burst(x,y,8,90,['#fff','#7fdcff'],.3);rings.push({x:S.st.px+6.5,y:S.st.py+4,l:0,m:.25,r:17,c:'#7fdcff'})}
    else if(n==='back')rings.push({x:S.st.px+6.5,y:S.st.py+4,l:0,m:.6,r:34,c:'#7fdcff'});
    sound(n,e);
  }
  EV.length=0;
}
const ITEM={rep:['Réparation','#7dffb0'],gd:['Bouclier total','#7fdcff'],bm:['Bombe','#ffb067'],dr:['Drones','#d9b8ff'],w:['Arme','#ffe58a']};
/* annonce de la vague */
function bannerOf(S){
  const st=S.st,x=st.wave,L=level(S,x);
  if(L.bonus)return{l:0,a:'Vague bonus',b:'Sans danger : visez le sans-faute'};
  if(L.ti)return{l:0,a:L.ti[0],b:L.ti[1]};
  const last=x===count(st)-1;
  return{l:0,a:L.i===0?`Secteur ${L.sec+1}`:'',b:last?'Vaisseau amiral':L.i===0&&st.loop?`Boucle ${st.loop+1}`:`Vague ${L.i+1} sur ${L.n}`};
}
function stepFx(dt){
  for(const p of parts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2.6*dt;p.vy*=1-2.6*dt}
  for(const p of puffs){p.l+=dt;if(p.l>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.w*dt}}
  for(const p of chunks){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=26*dt;p.a+=p.w*dt}
  parts=parts.filter(p=>p.l<p.m);puffs=puffs.filter(p=>p.l<p.m);chunks=chunks.filter(p=>p.l<p.m);
  for(const a of[rings,floats,retroBoom])for(const p of a)p.l+=dt;
  rings=rings.filter(p=>p.l<p.m);floats=floats.filter(p=>p.l<.9);retroBoom=retroBoom.filter(p=>p.l<(p.big?.54:.48));
  shake=Math.max(0,shake-dt*11);red=Math.max(0,red-dt*3);flashW=Math.max(0,flashW-dt*3.4);muzzle=Math.max(0,muzzle-dt*13);
  if(banner&&(banner.l+=dt)>2)banner=null;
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
    case 'item':[660,880,1175].forEach((f,i)=>tone('sine',f,f,.12,.12,i*.05));break;
    case 'nuke':noise(5000,60,.88,.6);tone('sine',190,28,.85,.5);break;
    case 'block':tone('sine',1200,1800,.07,.07);break;
    case 'gem':tone('sine',1319,1319,.1,.12);break;
    case 'graze':tone('sine',2100,2500,.03,.03);break;
    case 'tic':tone('square',1046,1046,.06,.06);break;
    case 'back':tone('triangle',330,880,.3,.14);break;
    case 'msg':if(e[4]){[784,988,1319].forEach((f,i)=>tone('triangle',f,f,.2,.14,i*.09))}break;
    case 'win':[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.3,.16,i*.13));break;
  }}catch(_){}
}

/* ---------- dessin d'une image ---------- */
const FONT='Outfit,system-ui,sans-serif';
const lerp=(a,b,t)=>a+(b-a)*t;
function put(k,x,y,rot,white,al,fr){const s=sprite(k,white,fr);if(!s)return;if(al!==undefined)cx.globalAlpha=al;if(rot){cx.save();cx.translate(x,y);cx.rotate(rot);cx.drawImage(s.m,-s.w/2,-s.h/2,s.w,s.h);cx.restore()}else cx.drawImage(s.m,x-s.w/2,y-s.h/2,s.w,s.h);if(al!==undefined)cx.globalAlpha=1}
function text(t,x,y,sz,col,al,w){cx.font=`${w||600} ${sz}px ${FONT}`;cx.textAlign=al||'left';cx.textBaseline='alphabetic';cx.fillStyle=col;cx.fillText(t,x,y)}
const SPIN={e3:.16,e4:.15,e7:.17,es:.24,e10:.12,wh:.13};
/* images de la vague préparées quelques-unes à la fois, pour ne jamais bloquer l'affichage */
let warm=null;
function warmUp(S){
  if(!warm){
    warm=[];const add=k=>{const n=TURN[k]?TURN[k][0]:1;for(let i=0;i<n;i++)warm.push([k,i])};
    add('ship');for(const k of new Set(S.st.en.filter(Boolean).map(e=>e.spr)))if(k)add(k);
    if(S.st.en.some(e=>e&&e.form==='sp3'))add('es');if(S.st.en.some(e=>e&&e.k==='mC'))add('wh');
    const nx=S.st.wave+1<count(S.st)?level(S,S.st.wave+1):null;if(nx){for(const [k] of nx.w.g)if(E[k][4])add(E[k][4]);if(nx.bonus){add('e2');add('e1')}}
    warm=warm.filter(([k,i])=>!sprites[k+(i||'')]);warm.reverse();
  }
  const t=performance.now();while(warm.length&&performance.now()-t<6){const [k,i]=warm.pop();sprite(k,false,i)}
}
const drawSprite=(m,x,y,w,h)=>cx.drawImage(m,x,y,w,h);
let bloomC=null;
function bloom(){
  if(lowQ)return;const w=Math.round(cv.width/7),h=Math.round(cv.height/7);
  if(!bloomC||bloomC.width!==w){bloomC=mkc(w,h)}
  const g=bloomC.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(cv,0,0,w,h);g.globalCompositeOperation='multiply';g.drawImage(bloomC,0,0);
  cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='lighter';cx.globalAlpha=.5;cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
  cx.drawImage(bloomC,-cv.width*.006,-cv.height*.006,cv.width*1.012,cv.height*1.012);cx.restore();
}
/* flamme de réacteur : trois langues superposées */
function flame(x,y,w,l,a,b){for(const [q,z,c] of[[1,1,b],[.62,.7,a],[.3,.42,'rgba(255,255,255,.95)']]){cx.fillStyle=vgrad(cx,y,y+l*z,c,'rgba(0,0,0,0)');cx.beginPath();cx.moveTo(x-w*q,y);cx.quadraticCurveTo(x-w*q*.9,y+l*z*.5,x,y+l*z);cx.quadraticCurveTo(x+w*q*.9,y+l*z*.5,x+w*q,y);cx.fill()}}
function wall(w,off){const H=256,p=((off%H)+H)%H;for(let o=p-H;o<FH;o+=H)cx.drawImage(w.m,0,o,w.w,H)}
function drawModern(S,f,t){
  const st=S.st,sec=st.wave>=0?level(S,st.wave).sec:0;
  if(bgSec!==sec||!bgC)makeBg(sec);if(!stars)makeStars();warmUp(S);
  cx.setTransform(K,0,0,K,0,0);cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.imageSmoothingEnabled=true;
  /* nébuleuse : lente dérive */
  const dr=(1-Math.cos(scroll*.012))*.5;cx.drawImage(bgC,-6,-18*dr-1,FW+12,FH+22);
  if(shake>0&&!RM)cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  const star=z0=>{for(const [x,y,z,a,ph,big] of stars){if(z!==z0)continue;const v=[4,12,34][z],yy=(y+scroll*v)%FH;
    if(big){const q=1.5+Math.sin(t*2+ph)*.5;cx.globalAlpha=a*.5;cx.drawImage(sun,x-q,yy-q,q*2,q*2)}
    cx.globalAlpha=a*[.6+.25*Math.sin(t*1.7+ph),.85,.55][z];cx.fillStyle=z===2?'#bcd8ff':ph>5?'#ffd9b8':ph>4?'#bfe0ff':'#fff';if(z===2)cx.fillRect(x,yy,.5,5.5);else cx.fillRect(x,yy,[.5,.85][z],[.5,.85][z])}cx.globalAlpha=1};
  star(0);
  const [, ,pl]=SKY[sec%SKY.length],py=pl[2]+Math.min(70,scroll*.7%240);cx.globalAlpha=.82;cx.drawImage(planC.m,pl[1]-planC.s/2,py-planC.s/2,planC.s,planC.s);cx.globalAlpha=1;
  star(1);
  for(const [w,v,o] of [[wallB,16,60],[wallC,30,0]]){wall(w,scroll*v+o);cx.save();cx.translate(FW,0);cx.scale(-1,1);wall(w,scroll*v+o+110);cx.restore()}
  star(2);
  cx.save();cx.translate(-X0,0);
  /* fumée et crédits */
  const FI=fires();
  for(const b of st.eb)if(b.it){const s=sprite(b.k),z=1+.07*Math.sin(t*7+b.x),x=lerp(b.ox,b.x,f)+5,y=lerp(b.oy,b.y,f)+5;cx.drawImage(s.m,x-s.w/2*z,y-s.h/2*z,s.w*z,s.h*z)}
  for(const b of st.eb)if(b.c){const x=lerp(b.ox,b.x,f)+b.w/2,y=lerp(b.oy,b.y,f)+3.5,q=Math.cos(t*4+b.x),s=sprite(b.k);cx.drawImage(s.m,x-s.w/2*Math.max(.25,Math.abs(q)),y-s.h/2,s.w*Math.max(.25,Math.abs(q)),s.h)}
  /* ennemis : réacteurs, coque, éclat d'impact, dégâts */
  for(let i=0;i<26;i++){
    const e=st.en[i];if(!e||e.k==='fk'||e.x<-100)continue;
    const x=lerp(e.ox,e.x,f)+(e.w||17)/2,y=lerp(e.oy,eY(e),f)+(e.h>0?e.h:14)/2+(e.t==='form'?Math.sin(t*2.4+i*1.7)*.35:0);
    if(y<-14)continue;
    const k=e.spr,T=TURN[k],ang=T?((t*SPIN[k]*33*(i&1?1:-1))%(TAU/T[1])+TAU/T[1])%(TAU/T[1]):0,fr=T?Math.floor(ang/(TAU/T[1])*T[0])%T[0]:0;
    const rot=T||e.t==='form'?0:k==='e1'||k==='e8'||k==='e2'||k==='sw'?clamp((e.x-e.ox)*-.13,-.32,.32):0;
    if(e.t==='opIn'){const q=1-e.tm/10;cx.save();cx.translate(x,y);cx.scale(1+(1-q)*.6,.12+q*.88);cx.translate(-x,-y);put(k,x,y,0,true,.25+.6*q);cx.restore();continue}
    if(!T&&!lowQ&&k!=='ball'){cx.globalCompositeOperation='lighter';const H=hue(k),n=e.w>12?[-e.w*.3,e.w*.3]:[0],l=(e.w>12?6:3.6)*(.8+Math.random()*.4);for(const d of n){cx.fillStyle=vgrad(cx,y-e.h/2+1.5,y-e.h/2-l,H[1]+'cc',H[1]+'00');cx.beginPath();cx.moveTo(x+d-1.1,y-e.h/2+1.5);cx.lineTo(x+d+1.1,y-e.h/2+1.5);cx.lineTo(x+d,y-e.h/2-l);cx.fill()}cx.globalCompositeOperation='source-over'}
    put(k,x,y,rot,false,undefined,fr);
    if(e.fl>0)put(k,x,y,rot,true,.22+.17*e.fl,fr);
    if(e.mx>=40&&e.hp<e.mx*.5&&!paused&&Math.random()<.16){blaze(x+(Math.random()-.5)*e.w,y+(Math.random()-.5)*8,1,3.2,.5,8);burst(x+(Math.random()-.5)*e.w,y,2,50,['#ffcf7a','#fff'],.3,.4)}
    if(e.mx>=40&&e.w>=15&&e.hp<e.mx&&!['mL','mR','mC'].includes(e.k)){const w=e.w+4,q=clamp(e.hp/e.mx,0,1);cx.fillStyle='rgba(6,8,20,.75)';cx.beginPath();cx.roundRect(x-w/2-.5,y-e.h/2-6.3,w+1,2.2,1.1);cx.fill();cx.fillStyle=q>.5?'#7dffb0':q>.25?'#ffd24a':'#ff5a6e';cx.beginPath();cx.roundRect(x-w/2,y-e.h/2-5.8,Math.max(1.2,w*q),1.2,.6);cx.fill()}
  }
  /* tirs du joueur */
  for(const b of st.pb){const k=b.k==='ball'?'ballp':b.k;put(k,lerp(b.ox,b.x,f)+b.w/2,lerp(b.oy,b.y,f)+b.h/2,b.k==='ball'?t*9:b.vx?Math.atan2(b.vx,-b.vy):b.ty===2&&b.vy>0?Math.PI:0)}
  /* vaisseau */
  if(st.mode!=='dead'){
    const x=st.px+6.5,y=st.py+4,bank=clamp(vxs*.02,-.24,.24),fl=.85+Math.random()*.3,sq=1-Math.abs(bank)*.45;
    cx.save();cx.translate(x,y);cx.rotate(bank);cx.scale(sq,1);cx.globalCompositeOperation='lighter';
    for(const q of[-3.35,3.35])flame(q,7,1.35,9*fl,'rgba(130,225,255,.95)','rgba(40,110,255,.75)');flame(0,6.6,.8,5*fl,'rgba(130,225,255,.8)','rgba(40,110,255,.5)');
    cx.fillStyle=rgrad(cx,0,9,13,'rgba(70,150,255,.3)','rgba(40,100,255,0)');cx.fillRect(-14,-4,28,26);
    if(muzzle>0){cx.fillStyle=rgrad(cx,0,-9,8,`rgba(210,245,255,${.85*muzzle})`,'rgba(80,160,255,0)');cx.fillRect(-9,-18,18,18)}
    cx.globalCompositeOperation='source-over';
    put('ship',0,0,0,false,st.inv>0&&(st.cyc>>1)&1?.55:1);
    if((st.dr>0&&(st.dr>60||(st.cyc>>2)&1))||st.drp){const s=sprite('ship');for(const q of[-15,15]){const v=Math.sin(t*3+q)*1.2;cx.globalCompositeOperation='lighter';flame(q,3+v,.8,4.5*fl,'rgba(217,184,255,.9)','rgba(110,50,220,.6)');cx.globalCompositeOperation='source-over';cx.drawImage(s.m,q-s.w*.22,v-s.h*.22,s.w*.44,s.h*.44)}}
    if(st.gd>0&&(st.gd>70||(st.cyc>>2)&1)){cx.globalCompositeOperation='lighter';cx.fillStyle=rgrad(cx,0,0,15,'rgba(90,190,255,.04)','rgba(90,190,255,.12)','rgba(140,225,255,.55)');disc(cx,0,0,15);cx.fill();cx.strokeStyle='rgba(210,245,255,.85)';cx.lineWidth=.6;disc(cx,0,0,14.6+Math.sin(t*9)*.4);cx.stroke();cx.globalCompositeOperation='source-over'}
    if(red>.05){/* bouclier : dôme alvéolé */
      cx.globalCompositeOperation='lighter';cx.fillStyle=rgrad(cx,0,0,14,'rgba(90,190,255,0)','rgba(90,190,255,.02)',`rgba(120,215,255,${red*.75})`);disc(cx,0,0,14);cx.fill();
      cx.strokeStyle=`rgba(190,240,255,${red*.55})`;cx.lineWidth=.3;cx.save();disc(cx,0,0,13.6);cx.clip();for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const u=a*5.2+(b&1?2.6:0),v=b*4.5;cx.beginPath();for(let q=0;q<6;q++)cx.lineTo(u+3*Math.cos(q*TAU/6+TAU/12),v+3*Math.sin(q*TAU/6+TAU/12));cx.closePath();cx.stroke()}cx.restore();
      cx.lineWidth=.6;disc(cx,0,0,13.6);cx.stroke();cx.globalCompositeOperation='source-over'}
    cx.restore();
  }
  /* explosions */
  for(const p of chunks){const q=1-p.l/p.m;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.globalAlpha=Math.min(1,q*2.4);cx.fillStyle=p.c;poly(cx,p.p);cx.fill();cx.fillStyle='rgba(255,255,255,.28)';poly(cx,p.p.map(([a,b])=>[a*.55,b*.55-.2]));cx.fill();cx.restore()}
  for(const p of puffs){if(p.l<0)continue;const q=p.l/p.m,r=p.r*(.6+Math.sqrt(q)*.95),m=FI[Math.min(8,q*9|0)];cx.globalAlpha=1;cx.globalCompositeOperation=q<.34?'lighter':'source-over';cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.drawImage(m,-r,-r,r*2,r*2);cx.restore()}
  cx.globalCompositeOperation='lighter';cx.lineCap='round';
  for(const p of parts){const q=1-p.l/p.m;cx.globalAlpha=q;cx.strokeStyle=p.c;cx.lineWidth=p.r*(.5+q*.6);cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);cx.stroke()}
  for(const p of rings){const q=p.l/p.m,r=p.r*(1-(1-q)*(1-q));cx.globalAlpha=(1-q)*.75;if(p.f){cx.fillStyle=p.c;disc(cx,p.x,p.y,p.r*(1-q));cx.fill()}else{cx.strokeStyle=p.c;cx.lineWidth=Math.min(1.6,p.r*.09)*(1-q)+.15;disc(cx,p.x,p.y,r);cx.stroke()}}
  cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
  /* tirs ennemis, par-dessus tout le reste */
  for(const b of st.eb)if(!b.c&&!b.it){const x=lerp(b.ox,b.x,f)+b.w/2,y=lerp(b.oy,b.y,f)+b.h/2,g=b.k==='gl'||b.k==='gr';put(g?'gd':b.k,x,y,g?(b.k==='gl'?.785:-.785):0)}
  cx.restore();cx.setTransform(K,0,0,K,0,0);
  bloom();
  cx.save();cx.translate(-X0,0);
  for(const p of floats){const q=clamp((.9-p.l)*3,0,1),z=1+Math.max(0,.12-p.l)*4;cx.globalAlpha=q;const x=clamp(p.x,X0+16,X0+FW-16),y=p.y-6-p.l*14;cx.lineWidth=1.4;cx.strokeStyle='rgba(5,6,16,.75)';cx.lineJoin='round';cx.font=`600 ${6.4*z}px ${FONT}`;cx.textAlign='center';cx.strokeText(p.t,x,y);text(p.t,x,y,6.4*z,p.c,'center')}
  cx.restore();cx.globalAlpha=1;
  if(red>0){const g=cx.createRadialGradient(FW/2,FH/2,70,FW/2,FH/2,150);g.addColorStop(0,'rgba(255,30,70,0)');g.addColorStop(1,`rgba(255,30,70,${red*.4})`);cx.fillStyle=g;cx.fillRect(0,0,FW,FH+1)}
  if(flashW>0&&!RM){cx.fillStyle=`rgba(225,240,255,${flashW*.45})`;cx.fillRect(0,0,FW,FH+1)}
  /* assombrissement des bords */
  {const g=cx.createRadialGradient(FW/2,FH*.5,FW*.55,FW/2,FH*.5,FH*.68);g.addColorStop(0,'rgba(0,0,6,0)');g.addColorStop(1,'rgba(0,0,6,.5)');cx.fillStyle=g;cx.fillRect(0,0,FW,FH+1)}
  hud(S);
}
const mmss=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const left=S=>Math.ceil(S.st.time/(TPS*lv(S).sp)),lived=S=>Math.floor(S.st.cyc/(TPS*lv(S).sp));
/* ce que la caisse ne sert pas à montrer : temps restant, combat, temps tenu */
const corner=S=>({chrono:()=>mmss(left(S)),boss:()=>`${S.st.wave+1}/${count(S.st)}`,esquive:()=>mmss(lived(S))})[S.st.m];
function hud(S){
  const st=S.st,cor=corner(S);
  cx.fillStyle=vgrad(cx,0,24,'rgba(3,4,12,.88)','rgba(3,4,12,.5)','rgba(3,4,12,0)');cx.fillRect(0,0,FW,24);
  text(nf(st.score),5,11.4,9,'#fff');
  if(cor)text(cor(),FW-5,11.4,9,st.m==='chrono'&&left(S)<=10?'#ff8a98':'#ffd98a','right');
  else{cx.save();cx.translate(FW-9.4,8.3);const c=sprite('c50');cx.drawImage(c.m,-c.w*.42,-c.h*.42,c.w*.84,c.h*.84);cx.restore();
    text(nf(st.cash),FW-15.4,11.4,9,'#ffd98a','right')}
  /* multiplicateur et sa jauge */
  if(bonusOn(st)){
    const m=mult(st),q=m>=5?1:(st.ser%12)/12,c=['#9fb4d8','#7fdcff','#7dffb0','#ffd24a','#ff8a5c'][m-1];
    text('× '+m,5,20.6,7.4,c);cx.fillStyle='rgba(255,255,255,.17)';cx.beginPath();cx.roundRect(5,22.6,14,1.5,.75);cx.fill();
    if(q>0){cx.fillStyle=c;cx.beginPath();cx.roundRect(5,22.6,Math.max(1.5,14*q),1.5,.75);cx.fill()}
  }
  /* bouclier : dix segments de 5 points */
  const x=FW/2-18,q=st.sh,low=q<=5,col=low?'#ff5a6e':q<=12?'#ffc14a':'#62d8ff';
  cx.fillStyle=col;cx.beginPath();cx.moveTo(x-15.6,4.4);cx.lineTo(x-12.6,5.5);cx.lineTo(x-12.6,8.2);cx.quadraticCurveTo(x-13,10.6,x-15.6,11.9);cx.quadraticCurveTo(x-18.2,10.6,x-18.6,8.2);cx.lineTo(x-18.6,5.5);cx.closePath();cx.fill();
  text(String(q),x-2,11,7.2,low?'#ff8a98':'#e8f6ff','right');
  for(let i=0;i<10;i++){const a=clamp(q/5-i,0,1),u=x+i*4.5;cx.fillStyle='rgba(255,255,255,.17)';poly(cx,[[u+1.1,5.4],[u+4.6,5.4],[u+3.5,11],[u,11]]);cx.fill();if(a>0){cx.save();poly(cx,[[u+1.1,5.4],[u+4.6,5.4],[u+3.5,11],[u,11]]);cx.clip();cx.fillStyle=vgrad(cx,5.4,11,'#ffffff',col,col);cx.fillRect(u,5.4,4.6*a+(a<1?0:.2),5.6);cx.restore()}}
  /* vaisseau amiral : grande jauge */
  const e=st.en.find(e=>e&&e.k==='mC');
  if(e&&e.y>=0){const a=clamp(e.hp/e.mx,0,1),w=FW-44;text('Vaisseau amiral',FW/2,21.6,5.4,'#e6dcff','center',500);cx.fillStyle='rgba(8,8,24,.75)';cx.beginPath();cx.roundRect(22,23.4,w,3,1.5);cx.fill();cx.fillStyle=vgrad(cx,23.4,26.4,'#efe6ff','#9a6bff','#5a35c4');cx.beginPath();cx.roundRect(22.4,23.8,Math.max(2,(w-.8)*a),2.2,1.1);cx.fill()}
}
function overlayText(a,b,dark,l=9){
  const y=FH*.45,o=clamp(l*4,0,1);
  if(!dark){
    const w=FW*.5*(1-(1-o)*(1-o));cx.fillStyle=vgrad(cx,y-24,y+20,'rgba(4,6,18,0)','rgba(4,6,18,.78)','rgba(4,6,18,0)');cx.fillRect(0,y-24,FW,44);
    for(const v of[y-17.5,y+15.5]){const g=cx.createLinearGradient(FW/2-w,0,FW/2+w,0);g.addColorStop(0,'rgba(127,220,255,0)');g.addColorStop(.5,'rgba(160,230,255,.9)');g.addColorStop(1,'rgba(127,220,255,0)');cx.fillStyle=g;cx.fillRect(FW/2-w,v,w*2,.5)}
  }
  if(a)text(a,FW/2,y-1,15.5,dark||'#fff','center');
  if(b)text(b,FW/2,a?y+10:y+3.4,a?8:11,dark||(a?'#bcd6ff':'#fff'),'center',a?500:600);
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
  if(st.mode!=='dead'){
    if(st.dr>0||st.drp)for(const q of[-15,15])pt('dr',st.px+4+q,st.py+1);
    if(st.gd>0&&(st.gd>70||(st.cyc>>2)&1)){g.strokeStyle='rgb(28,34,27)';g.lineWidth=1;g.beginPath();g.arc(R(st.px)-X0+6.5,R(st.py)+4,12,0,TAU);g.stroke()}
  }
  for(const p of retroBoom)pt(p.big?'X'+Math.min(8,p.l/.06|0):'x'+Math.min(7,p.l/.06|0),p.x-6,p.y-6);
  if(st.mode!=='dead'&&!(st.inv>0&&(st.cyc>>1)&1))pt('ship',st.px,st.py);
  g.fillStyle='rgb(196,207,178)';g.fillRect(0,0,FW,12);g.fillStyle='rgb(28,34,27)';g.fillRect(0,12,FW,1);
  cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.imageSmoothingEnabled=false;
  cx.drawImage(lcd,0,0,cv.width,cv.height);
  if(K>=3){cx.fillStyle='rgba(196,207,178,.22)';for(let x=1;x<FW;x++)cx.fillRect(Math.round(x*K),0,1,cv.height);for(let y=1;y<FH;y++)cx.fillRect(0,Math.round(y*K),cv.width,1)}
  cx.setTransform(K,0,0,K,0,0);
  const mono=(s,x,al)=>{cx.font='600 6.6px ui-monospace,Menlo,Consolas,monospace';cx.textAlign=al;cx.textBaseline='alphabetic';cx.fillStyle='#1c221b';cx.fillText(s,x,8.6)};
  const cor=corner(S);mono(cor?{chrono:'Temps:',boss:'Combat:',esquive:'Temps:'}[st.m]+cor():'Crédits:$'+st.cash,4,'left');
  if(bonusOn(st)){cx.font='600 6.6px ui-monospace,Menlo,Consolas,monospace';cx.textAlign='left';cx.fillStyle='#1c221b';cx.fillText('x'+mult(st),4,20)}
  mono('Bouclier:'+st.sh,FW/2+10,'center');mono(String(st.score),FW-4,'right');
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
    overlayText(nw?'Prêt ?':'Pause',nw?'Glissez le doigt pour piloter':'Touchez l’écran pour reprendre',dark);
  }else if(banner&&st.mode==='play'){
    const l=banner.l,a=clamp(Math.min(l*6,(2-l)*3),0,1);cx.globalAlpha=a;
    if(pref.retro){cx.fillStyle='rgba(196,207,178,.86)';cx.fillRect(30,FH*.45-20,FW-60,36)}
    overlayText(banner.a,banner.b,dark,l);cx.globalAlpha=1;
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
  const st=S.st,w=Math.max(0,st.wave),L=level(S,w),d=CT.LL(spec,S.diff),m=st.m||'mission';
  if(m==='mission'||m==='plus')CT.sub(`${d} · ${m==='plus'&&st.loop?`Boucle ${st.loop+1} · `:''}Secteur ${L.sec+1}/${SECT.length} · ${L.bonus?'Bonus':`Vague ${L.i+1}/${L.n}`}`);
  else CT.sub(`${d} · ${MNAME[m]} · ${{fin:'Vague',chrono:'Vague',boss:'Combat',esquive:'Phase'}[m]} ${w+1}`);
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
  if(st.mode==='pick'||st.mode==='loop'){if(shown!==st.mode&&st.mode==='loop')sound('win',[]);draw(S,1,clock);(st.mode==='pick'?openPick:openLoop)(S);return}
  if(st.mode==='shop'){if(shown==='shop'){shown=null;leaveShop(S)}else{draw(S,1,clock);openShop(S)}return}
  if(paused){if(!pref.retro)warmUp(S);if(dirty){dirty=false;draw(S,frac,clock)}return}
  clock+=dt;scroll+=dt*lv(S).sp;
  if(st.mode==='play')steer(S,dt);
  const step=1/(TPS*lv(S).sp);acc+=dt;
  while(acc>=step){
    acc-=step;for(const e of st.en)if(e&&e.fl>0)e.fl--;
    tick(S,touchMode||space);events(S);
    if(st.mode!=='play'&&st.mode!=='dead')break;
  }
  /* appareil lent : on renonce au halo et à la moitié des étincelles */
  if(!lowQ){slow=dt>.03?slow+1:Math.max(0,slow-.25);if(slow>45)lowQ=true}
  frac=acc/step;stepFx(dt);draw(S,frac,clock);
  if((st.wave>0||st.m&&st.m!=='mission'&&st.cyc>330)&&!S.hist.length)CT.pushHist([]); /* partie entamée : l'accueil demande confirmation avant de l'abandonner */
  if(st.mode==='won'){sound('win',[]);draw(S,1,clock);CT.end('win');return}
  if(st.mode==='over'){sound('win',[]);draw(S,1,clock);CT.end('lose');return}
  if(st.mode==='dead'&&st.m!=='chrono'&&st.rest>50*lv(S).sp){
    if(st.cont>0)openDead(S);
    else CT.end(st.loop?'win':'lose');
  }
}

/* ---------- feuilles : boutique, vaisseau détruit ---------- */
function openShop(S){
  const st=S.st,sh=document.querySelector('#sheet .sheet'),again=shown==='shop'&&sh,top=again?sh.scrollTop:0;
  if(shown!=='shop'){CT.save();if(!pref.retro)setTimeout(()=>{if(CT.S===S&&st.mode==='shop'){makeBg(level(S,st.wave+1).sec);warm=null;warmUp(S)}},80)} /* le décor suivant se prépare pendant les achats */
  shown='shop';
  CT.sheet(`<h3>Boutique Platinum</h3><p>Crédits <b class="pxc">$${nf(st.cash)}</b> · Bouclier <b class="pxc">${st.sh}</b> sur ${SHMAX}</p>
    <div class="pxs">${wares(st).map((it,i)=>{const p=price(st,it),s=shopState(st,it),poor=st.cash<p;
      return `<button class="pxi" data-act="g" data-x="buy${i}" ${s||poor?'disabled':''}><span class="pxg">${typeof it.k==='number'?wicon(it.k):CT.ic(it.ic||(it.k==='sh'?'px-sh':it.k==='nb'?'px-nb':'px-rf'))}</span><span class="pxt"><b>${typeof it.k==='number'?WNAME[it.k]:it.n}</b><small>${it.t}</small></span><span class="pxp">${s==='own'?'Acquis':s==='max'?'Au maximum':'$'+nf(p)}</span></button>`}).join('')}</div>
    <button class="btn pri pxgo" data-act="g" data-x="go">${CT.ic('u-play')}${st.m==='fin'?`Vague ${st.wave+2}`:`Secteur ${level(S,st.wave).sec+2}`}</button>`,'pal-basalt'+(again?' pxna':''));
  if(top)document.querySelector('#sheet .sheet').scrollTop=top;
}
/* Chasse aux boss : choix d'une amélioration */
function openPick(S){
  const st=S.st;
  if(shown!=='pick'){CT.save();if(!pref.retro)setTimeout(()=>{if(CT.S===S&&st.mode==='pick'){makeBg(level(S,st.wave+1).sec);warm=null;warmUp(S)}},80)}
  shown='pick';
  CT.sheet(`<h3>${level(S,st.wave).ti[1]} : vaincu</h3><p>Choisissez une amélioration. Bouclier <b class="pxc">${st.sh}</b> sur ${SHMAX}, plus 4 points de réparation.</p>
    <div class="pxs">${st.pk.map(k=>{const g=GIFTS[k],w=nextW(st);return `<button class="pxi" data-act="g" data-x="pick-${k}"><span class="pxg">${k==='w'?wicon(w):CT.ic(g[2])}</span><span class="pxt"><b>${k==='w'?WNAME[w]:g[0]}</b><small>${k==='w'?'Arme supérieure : '+SHOP.find(i=>i.k===w).t.toLowerCase():g[1]}</small></span><span class="pxp"></span></button>`}).join('')}</div>
    <p>Ensuite : ${level(S,st.wave+1).ti[1]}.</p>`,'pal-basalt');
}
/* Mission + : repartir pour une boucle ou s'arrêter là */
function openLoop(S){
  const st=S.st;if(shown!=='loop')CT.save();shown='loop';
  CT.sheet(`<h3>Mission accomplie</h3><div class="big">${nf(st.score)}</div><p>Repartir pour la boucle ${st.loop+2} ? Les ennemis seront plus résistants et tireront davantage. Vous gardez score, armes, crédits et bouclier.</p>
    <div class="acts"><button class="btn pri" data-act="g" data-x="loop">${CT.ic('u-play')}Boucle ${st.loop+2}</button><button class="btn sec" data-act="g" data-x="stop">Terminer</button></div>`,'pal-basalt');
}
function relaunch(S){resetFx();ev('wave',S.st.wave);events(S);shown=null;paused=false;acc=0;last=performance.now();aimX=S.st.px;aimY=S.st.py;CT.tools();CT.save()}
function leaveShop(S){startWave(S,S.st.wave+1);events(S);paused=false;acc=0;last=performance.now();aimX=S.st.px;aimY=S.st.py;CT.tools();CT.save()}
function openDead(S){
  const st=S.st,n=st.cont;CT.save();
  CT.sheet(`<h3>Vaisseau détruit</h3><p>Reprendre au début de la vague, avec les armes de ce moment-là et le score divisé par deux ? ${n>=INF?'Reprises illimitées.':`Il reste ${n} reprise${n>1?'s':''}.`}</p>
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
  const plus=bonusOn(st),all=st.m==='esquive'?[]:WNAME.map((_,i)=>i).filter(i=>hasW(st,i)),own=plus?all.slice(-5):all; /* avec le bouton Bombe, seules les cinq meilleures armes tiennent */
  const bb=plus&&st.m!=='esquive'?`<button class="tbtn pxb" data-act="g" data-x="bomb" ${st.bomb>0?'':'disabled'} aria-label="Bombe, ${st.bomb} en réserve">${CT.ic('px-bm')}<span>× ${st.bomb}</span></button>`:'';
  return `<div class="trow pxw${own.length>5?' pxn':''}">${bb}${own.map(i=>`<button class="tbtn" data-act="g" data-x="w${i}" aria-pressed="${st.w===i}" aria-label="${WNAME[i]}">${wicon(i)}<span>${i+1}</span></button>`).join('')}<button class="tbtn" data-act="g" data-x="pause" aria-label="Pause">${CT.ic('px-pause')}<span>Pause</span></button></div>`;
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
  modes:MODES,
  opts:[
    {k:'dur',n:'Durée',v:[['2','2 minutes'],['5','5 minutes']],if:o=>o.mode==='chrono',main:1},
    {k:'pil',n:'Pilotage',v:[['auto','Selon le niveau'],['libre','Libre'],['horiz','Horizontal']]},
    {k:'rep',n:'Reprises',v:[['auto','Selon le niveau'],['0','Aucune'],['5','5'],['inf','Illimitées']],if:o=>!!HASREP[o.mode]}
  ],
  label(d,o){
    o=o||{};const m=o.mode||'mission',L=conf(d,o),n=L.cont,r=n>=INF?'reprises illimitées':n?`${n} reprise${n>1?'s':''}`:'sans reprise';
    return{mission:`44 vagues, ${r}`,plus:`44 vagues et ${PLUS.length-44} bonus, ${r}`,fin:r,chrono:o.dur==='5'?'5 minutes':'2 minutes',boss:`${RUSH.length} combats, ${r}`,esquive:'un seul vaisseau'}[m];
  },
  labelName:'Partie',retry:true,
  /* un record par mode, par durée, et à part quand un réglage rend la partie plus facile ; le mode Mission garde la clé d'avant */
  recKey(d,o){o=o||{};const m=o.mode||'mission';return `phoenix-${d}${m==='mission'?'':'.'+m}${m==='chrono'&&o.dur==='5'?'5':''}${conf(d,o).easy?'.aide':''}`},
  recNote:(d,o)=>conf(d,o).easy?' avec aide':'',
  noWin:o=>['fin','chrono','esquive'].includes(o&&o.mode),
  winTitle:S=>S.st.m==='boss'?'Tous les boss vaincus':'Mission accomplie',loseTitle:S=>S.st.m==='chrono'?'Temps écoulé':'Vaisseau détruit',
  rule:'Glissez le doigt pour piloter le vaisseau : il tire tout seul. Choisissez un mode de jeu, puis un niveau.',
  rules:`<ul><li>Glissez le doigt n’importe où sur l’écran : le vaisseau suit le mouvement et tire sans arrêt. Un second doigt change d’arme avec les boutons du bas.</li><li>Chaque tir reçu use le bouclier d’un point (les grosses boules, deux). À zéro, le vaisseau est détruit.</li><li>Les ennemis lâchent parfois des crédits ($). Approchez-vous pour les attirer.</li><li>La boutique ouvre à la fin de chaque secteur, à partir de 50 crédits.</li><li>Un ennemi rapporte 500 points, 2 000 s’il est détruit pendant l’entrée de la vague, davantage pour un boss. À la fin, le temps, le bouclier et les crédits restants donnent un bonus.</li><li>En niveaux Difficile et Démentiel, le vaisseau ne se déplace qu’à gauche et à droite. Démentiel va une fois et demie plus vite.</li></ul>
    <p><b>Les modes</b></p><ul>${MODES.map(m=>`<li><b>${m[1]}</b> : ${m[2]}</li>`).join('')}</ul>
    <p><b>Bonus en vol</b> (tous les modes sauf Mission)</p><ul><li>Vert : réparation. Bleu : bouclier total pendant 8 secondes. Violet : deux drones pendant 20 secondes. Orange : une bombe, 3 au maximum. Doré : arme supérieure (Contre la montre).</li><li>La bombe efface les tirs et blesse tous les ennemis : bouton du bas, ou touche B.</li><li>Le multiplicateur monte d’un cran tous les 12 ennemis détruits sans être touché, jusqu’à × 5. Un tir reçu le remet à × 1.</li><li>Vagues bonus (Mission + et Sans fin) : les 24 ennemis ne tirent pas et ne blessent pas. Un sans-faute donne 10 000 points, multipliés, et 5 points de bouclier.</li><li>Esquive : une phase dure 20 secondes. Un tir frôlé rapporte 100 points, un crédit 300, multipliés.</li></ul>
    <p><b>Réglages</b> : pilotage et reprises suivent le niveau, ou votre choix. Un réglage qui facilite la partie a son propre record.</p>
    <p>Au clavier : flèches pour piloter, Espace pour tirer, 1 à 9 pour les armes, B pour la bombe, P pour la pause. Le bouton Pause donne aussi le son et le style TI-89, avec les images d’origine.</p>
    <p>D’après « Platinum Edition » pour TI-89 et TI-92 Plus, de Patrick Davidson (2001), écrit en assembleur 68000 et placé dans le domaine public.</p>`,
  vignette:`<defs><linearGradient id="v-phoenix-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0a0a26"/><stop offset="1" stop-color="#4a1450"/></linearGradient><radialGradient id="v-phoenix-p" cx=".36" cy=".28" r=".8"><stop stop-color="#ffc98a"/><stop offset=".45" stop-color="#c4552e"/><stop offset="1" stop-color="#3a0f1c"/></radialGradient><linearGradient id="v-phoenix-v" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#7f8fb0"/></linearGradient><radialGradient id="v-phoenix-f"><stop stop-color="#d8f6ff"/><stop offset=".4" stop-color="#4ac8ff" stop-opacity=".8"/><stop offset="1" stop-color="#4ac8ff" stop-opacity="0"/></radialGradient><radialGradient id="v-phoenix-n"><stop stop-color="#ff4fa0" stop-opacity=".45"/><stop offset="1" stop-color="#ff4fa0" stop-opacity="0"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-phoenix-b)"/><circle cx="20" cy="74" r="40" fill="url(#v-phoenix-n)"/><circle cx="14" cy="14" r="0.8" fill="#fff"/><circle cx="34" cy="30" r="1.3" fill="#fff"/><circle cx="62" cy="10" r="0.8" fill="#fff"/><circle cx="88" cy="52" r="1.3" fill="#fff"/><circle cx="10" cy="50" r="0.8" fill="#fff"/><circle cx="84" cy="84" r="1.3" fill="#fff"/><circle cx="50" cy="22" r="0.8" fill="#fff"/><circle cx="26" cy="90" r="1.3" fill="#fff"/><circle cx="78" cy="20" r="20" fill="url(#v-phoenix-p)"/><rect x="30.5" y="24" width="3.2" height="15" rx="1.6" fill="#6ff0ff"/><rect x="62.3" y="24" width="3.2" height="15" rx="1.6" fill="#6ff0ff"/><ellipse cx="40.5" cy="83" rx="6" ry="12" fill="url(#v-phoenix-f)"/><ellipse cx="55.5" cy="83" rx="6" ry="12" fill="url(#v-phoenix-f)"/><path d="M48 28c5 7 7 16 7 26l19 14v8l-18-3-3 6H43l-3-6-18 3v-8l19-14c0-10 2-19 7-26z" fill="#1a2240" transform="translate(0 2)"/><path d="M48 28c5 7 7 16 7 26l19 14v8l-18-3-3 6H43l-3-6-18 3v-8l19-14c0-10 2-19 7-26z" fill="url(#v-phoenix-v)"/><path d="M48 28c5 7 7 16 7 26l19 14v8l-18-3-3 6h-5z" fill="#3d4b70" fill-opacity=".45"/><path d="M48 40c2.5 4 3.5 8 3.5 13h-7c0-5 1-9 3.5-13z" fill="#2f9bff"/><path d="M48 40c-2.5 4-3.5 8-3.5 13h3z" fill="#bfe6ff"/><rect x="30.5" y="52" width="3.2" height="14" rx="1.5" fill="#d9e0ee"/><rect x="62.3" y="52" width="3.2" height="14" rx="1.5" fill="#8c98b5"/><path d="M22 68l6-4.4v9.4l-6 1.5zM74 68l-6-4.4v9.4l6 1.5z" fill="#e5493c"/>`,
  glyph:GLYPH,art,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="px-pause" viewBox="0 0 24 24"><path d="M8.5 5.500v13M15.5 5.500v13" stroke-width="3"/></symbol>
<symbol id="px-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="px-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>
<symbol id="px-lcd" viewBox="0 0 24 24"><rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M8.5 5.500h7v5h-7z" fill="currentColor"/><path d="M9 14.500h.1M12 14.500h.1M15 14.500h.1M9 18h.1M12 18h.1M15 18h.1" stroke-width="2.2"/></symbol>
<symbol id="px-sh" viewBox="0 0 24 24"><path d="M12 3l7.5 2.500v6c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.500v-6z"/><path d="M12 8.500v6M9 11.500h6"/></symbol>
<symbol id="px-nb" viewBox="0 0 24 24"><path d="M6 20V9.500C6 7 7 5.5 8 4c1 1.5 2 3 2 5.500V20zM14 20V9.500c0-2.5 1-4 2-5.5 1 1.5 2 3 2 5.500V20z"/></symbol>
<symbol id="px-bm" viewBox="0 0 24 24"><circle cx="10.5" cy="14.500" r="6.500" fill="currentColor"/><path d="M15 9.500l2.500-2.500M17.500 7c1-1.500 2.500-1 3-2.500"/></symbol>
<symbol id="px-pw" viewBox="0 0 24 24"><path d="M12 20V5M5.500 11.500 12 5l6.500 6.500M7 20h10"/></symbol>
<symbol id="px-dr" viewBox="0 0 24 24"><path d="M6.500 6l3.500 11-3.500-2.500L3 17zM17.500 6 21 17l-3.500-2.500L14 17z" fill="currentColor"/></symbol>
<symbol id="px-rg" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500M12 8.500v7M8.500 12h7"/></symbol>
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
.pxb:not(:disabled){color:#ffb067}
.pxb:disabled{opacity:.45}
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
      else if(b.dataset.x==='bomb'){e.preventDefault();bombAt=performance.now();if(!paused&&bomb(S))audio()}
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive(CT.S)&&CT.S.st.mode==='play')setPause(CT.S,true)});
    document.addEventListener('keyup',e=>{const k=KEY[e.key];if(k)held.delete(k);if(e.key===' ')space=false});
    window.addEventListener('blur',()=>{held.clear();space=false});
  },
  gen:()=>({v:1}),
  init(p,d,o){const S={diff:d,opt:o,st:fresh(d,o)};startWave(S,0);return{st:S.st}},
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
    if(cv.width!==w){cv.width=w;cv.height=Math.round(cssH*dpr);K=w/FW;sprites={};bgC=null;warm=null}
  },
  resumed(S){
    norm(S.st);
    if(cur!==S.st){resetFx();cur=S.st;shown=null;acc=0;frac=1;vxs=0;scroll=0;warm=null}
    paused=S.st.mode==='play';dirty=true;banner=S.st.cyc<2?bannerOf(S):null;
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
    else if(b){if(st.mode==='shop'&&buy(st,wares(st)[+b[1]])){sound('buy',[]);openShop(S)}}
    else if(x==='go'){CT.closeSheet()}
    else if(x==='pause')setPause(S,true);
    else if(x==='play')setPause(S,false);
    else if(x==='son'){pref.son=pref.son?0:1;savePref();if(pref.son)audio();else if(ac)ac.suspend().catch(()=>{});CT.tools()}
    else if(x==='style'){pref.retro=pref.retro?0:1;savePref();CT.render();CT.tools()}
    else if(x==='cont'){CT.closeSheet();if(st.mode==='dead'&&st.cont>0){resumeWave(S);resetFx();ev('wave',st.wave);events(S);aimX=st.px;aimY=st.py;last=performance.now();acc=0;CT.tools();CT.save()}}
    else if(x==='bomb'){if(performance.now()-bombAt>700&&!paused)bomb(S)} /* clavier ; au doigt, la bombe est partie dès l'appui */
    else if(/^pick-/.test(x)){const k=x.slice(5);if(st.mode==='pick'&&st.pk&&st.pk.includes(k)){CT.closeSheet();sound('buy',[]);accept(S,k);relaunch(S)}}
    else if(x==='loop'){if(st.mode==='loop'){CT.closeSheet();nextLoop(S);relaunch(S)}}
    else if(x==='stop'){CT.closeSheet();CT.end(st.mode==='loop'||st.loop?'win':'lose')}
  },
  key(S,e){
    const st=S.st,k=KEY[e.key];
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(k||e.key===' '){
      e.preventDefault();if(e.repeat)return;
      if(paused)setPause(S,false);audio();touchMode=false;
      if(k)held.add(k);else{space=true;st.lock=0}
    }else if(e.key==='p'||e.key==='P'||e.key==='Escape')setPause(S,!paused);
    else if((e.key==='b'||e.key==='B')&&!e.repeat){if(!paused)bomb(S)}
    else if(e.key>='1'&&e.key<='9')weapon(S,+e.key-1);
  },
  endText(S){
    const st=S.st,b=st.bonus,w=Math.max(0,st.wave),L=level(S,w),m=st.m||'mission',k=`${nf(st.kills)} ennemi${st.kills>1?'s':''} détruit${st.kills>1?'s':''}.`;
    if(m==='fin')return `Vague ${w+1}. ${k}`;
    if(m==='chrono')return `${S.opt.dur==='5'?'5':'2'} minutes, ${w+1} vague${w?'s':''}. ${k}`;
    if(m==='esquive')return `${mmss(lived(S))} de survie, phase ${w+1}, ${st.gz} tir${st.gz>1?'s':''} frôlé${st.gz>1?'s':''}.`;
    if(m==='boss')return b?`Temps ${nf(b.time)}, bouclier ${nf(b.sh)}. ${k}`:`Combat ${w+1} sur ${count(st)} : ${L.ti[1]}.`;
    if(m==='plus')return `${st.loop?`Boucle ${st.loop+1}, secteur`:'Secteur'} ${L.sec+1}. ${k}`;
    return b?`Combat ${nf(b.base)}, temps ${nf(b.time)}, bouclier ${nf(b.sh)}, crédits ${nf(b.cash)}.`:`Secteur ${L.sec+1}, vague ${L.i+1} sur ${L.n}. ${st.kills} ennemi${st.kills>1?'s':''} détruit${st.kills>1?'s':''}.`;
  }
};
let rnd1=false,bombAt=-1e4;
const KEY={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',q:'l',d:'r',z:'u',s:'d'};
(window.CTQ=window.CTQ||[]).push(['phoenix',spec]);
})();
