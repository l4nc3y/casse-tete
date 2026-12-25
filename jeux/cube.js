/* Casse-tête : Cube Racer (arcade), course sans fin en 3D.
   Aucune bibliothèque : WebGL, Web Audio et une couche HTML pour les écrans.

   Plan du fichier
     1. TUNE      : tous les réglages de difficulté
     2. PATTERNS  : motifs de cubes, un par entrée ; pour en ajouter un, copier une ligne
     3. parcours  : assemblage des motifs, palier par palier, avec un passage toujours libre ;
                    3 bis. WILD : motifs et assemblage du monde ouvert, sans bord ; 3 ter. CANYON : entonnoirs et couloirs imposés
     4. partie    : déplacement, collisions, paliers, reprise
     5. rendu 3D  6. sons, 6 bis. musique  7. écrans  8. commandes et boucle  9. fiche du jeu

   Repère : x vers la droite, z vers l'avant (distance parcourue), 1 unité = 1 cube = 1 point. */
(()=>{
let CT;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const rng=s=>{s=Math.floor(Math.abs(s))%2147483646+1;const f=()=>{s=(s*16807)%2147483647;return s/2147483647};f();f();return f};

/* ==================== 1. réglages de difficulté ====================
   n : numéro du palier, à partir de 0 ; hard(n) va de 0 (début) à 1 (difficulté maximale des motifs) */
const TUNE={
  half:9,                                        /* demi-largeur du couloir */
  length:n=>300+80*n,                            /* longueur du palier n, donc points à marquer avant le Speed Up suivant */
  speed:n=>15+28*(1-Math.exp(-n/6.5)),           /* vitesse (unités par seconde) : 15 au départ, 43 au plus */
  ramp:3.2,                                      /* durée de l'accélération à chaque Speed Up, en secondes, en douceur */
  lateral:v=>8.6+.21*(v-15),                     /* vitesse latérale maximale, liée à la vitesse */
  grip:7,                                        /* vivacité : la vitesse latérale est atteinte en 1/grip seconde */
  hard:n=>Math.min(1,n/10),
  effort:.58,                                    /* part de la vitesse latérale exigée au plus par le passage libre */
  clear:n=>lerp(3.1,1.55,Math.min(1,n/10)),      /* rayon toujours libre autour du passage */
  rest:n=>lerp(.55,.32,Math.min(1,n/9)),         /* répit entre deux motifs, en secondes */
  calm:1.15,                                     /* zone dégagée au début d'un palier, en secondes */
  hitX:.72,hitZ:.78,                             /* collision : écart entre centres ; le contact visible est vers 0,95 */
  cost:10,refill:10,start:10,                    /* crédits : prix d'une reprise, recharge de démonstration, solde initial */
  gem:10,                                        /* points d'un cristal (monde ouvert) */
  day:85,                                        /* durée d'un cycle jour et nuit, en secondes */
  award:(score,record)=>record||score>=1000?2:1  /* crédits gagnés à chaque collision */
};
const T0=[0];
const tierAt=n=>{while(T0.length<=n)T0.push(T0[T0.length-1]+TUNE.length(T0.length-1));return T0[n]}; /* distance où commence le palier n */
const tierOf=d=>{let n=0;while(tierAt(n+1)<=d)n++;return n};

/* ==================== 2. motifs ====================
   Chaque motif reçoit c (le chantier) et r (hasard entre 0 et 1), pose ses cubes et fait avancer le passage :
     c.z, c.x  position actuelle du passage      c.t  difficulté de 0 à 1      c.v  vitesse du palier
     c.go(x, longueur)  mène le passage à x ; allonge le trajet si le virage serait trop serré
     c.cube(x, z, options)  pose un cube {h: hauteur, a: amplitude, w: pulsation, p: phase} (a > 0 : cube mobile)
     c.row(z, trou, largeur)  mur d'un bord à l'autre, percé d'un trou centré
   Les cubes trop proches du passage sont retirés ensuite : un motif n'a pas à s'en soucier.
   [nom, premier palier, fréquence, pose] */
const PATTERNS=[
  ['champ',0,3,(c,r)=>{ /* cubes épars */
    const z0=c.z,k=3+(r()*3|0);for(let i=0;i<k;i++)c.go(c.x+(r()-.5)*9,c.v*.55);
    for(let z=z0;z<c.z;z+=2)for(let i=lerp(.9,2.8,c.t)+r();i>=1;i--)c.cube((r()*2-1)*(c.W-.5),z+r()*2);
  }],
  ['murs',0,3,(c,r)=>{ /* murs percés d'une brèche */
    for(let i=0,k=3+(r()*2+c.t*2|0);i<k;i++){c.go((r()*2-1)*(c.W-2.5),c.v*lerp(1.15,.64,c.t));c.row(c.z,c.x,lerp(7,3.7,c.t)+r())}
    c.go(c.x,1.5);
  }],
  ['couloir',0,3,(c,r)=>{ /* deux parois qui serpentent */
    const z0=c.z,w=lerp(4.4,2.4,c.t),s=r()<.5?1:-1;
    for(let i=0,k=4+(r()*3|0);i<k;i++)c.go(c.x+s*(i&1?-1:1)*(2+r()*3.5),c.v*.55);
    walls(c,z0,c.z,w);
  }],
  ['zigzag',1,3,(c,r)=>{ /* parois en ligne brisée, virages francs */
    const z0=c.z,w=lerp(4.6,2.7,c.t),a=3+r()*2;let s=c.x>0?-1:1;
    for(let i=0,k=5+(r()*3|0);i<k;i++){c.go(c.x+s*a*(i?2:1)*.8,0);s=-s}
    walls(c,z0,c.z,w);
  }],
  ['damier',1,2,(c,r)=>{ /* quinconce régulier */
    const z0=c.z,d=lerp(5.4,3.6,c.t);for(let i=0;i<4;i++)c.go(c.x+(r()-.5)*8,c.v*.5);
    let k=0;for(let z=z0;z<c.z;z+=lerp(5.5,4,c.t),k++)for(let x=-c.W+.5+(k&1?d/2:0);x<c.W;x+=d)c.cube(x,z);
  }],
  ['portes',1,2,(c,r)=>{ /* murs à deux brèches : un choix à faire */
    for(let i=0,k=3+(r()*2|0);i<k;i++){
      c.go((r()*2-1)*(c.W-2.5),c.v*lerp(1,.62,c.t));const o=c.x>0?-c.W+2+r()*4:c.W-2-r()*4,g=lerp(6.4,3.7,c.t);
      for(let x=-c.W+.5;x<c.W;x++)if(Math.abs(x-c.x)>g/2&&Math.abs(x-o)>g/2)c.cube(x,c.z);
    }
    c.go(c.x,1.5);
  }],
  ['slalom',2,2,(c,r)=>{ /* demi-murs, un bord puis l'autre */
    let s=c.x>0?-1:1;
    for(let i=0,k=3+(r()*3|0);i<k;i++){const x=s*(c.W-lerp(3.2,2.5,c.t));c.go(x,c.v*.6);for(let q=0;q<c.W*2-lerp(6.2,4.6,c.t);q++)c.cube(-s*(c.W-.5-q),c.z);s=-s}
    c.go(c.x,1.5);
  }],
  ['ilots',2,2,(c,r)=>{ /* blocs de quatre à neuf cubes */
    const z0=c.z;for(let i=0;i<5;i++)c.go(c.x+(r()-.5)*9,c.v*.5);
    for(let z=z0+1;z<c.z;z+=lerp(6.5,4.6,c.t)){const n=r()<.4?3:2,x=(r()*2-1)*(c.W-1.5);for(let i=0;i<n;i++)for(let j=0;j<n;j++)c.cube(x+i-(n-1)/2,z+j,{h:1+((i+j)&1)*.35});if(r()<c.t)c.cube((r()*2-1)*(c.W-.5),z+3)}
  }],
  ['vague',3,3,(c,r)=>{ /* flanc dense qui déferle autour du passage */
    const z0=c.z,s=r()<.5?1:-1;for(let i=0;i<5;i++)c.go(c.x+s*(i&1?-1:1)*(3+r()*3),c.v*.5);
    for(let z=z0;z<c.z;z+=1.5){const p=c.at(z),e=TUNE.clear(c.n)+.9+Math.sin(z*.35)*.7;for(let x=-c.W+.5;x<c.W;x+=1.02){const q=Math.abs(x-p)-e;if(q>0&&r()<lerp(.34,.6,c.t)*(q<1.6?1:.55))c.cube(x,z+r()*.5,{h:1+.7*Math.abs(Math.sin(z*.3+x*.4))})}}
  }],
  ['diagonales',3,2,(c,r)=>{ /* files obliques parallèles */
    const s=c.x>0?-1:1,z0=c.z;c.go(s*(c.W-2),c.v*1.6);const b=(c.x-c.at(z0))/(c.z-z0),o=c.at(z0);
    for(let z=z0;z<c.z;z+=1.15)for(let k=-4;k<=4;k++)if(k)c.cube(o+b*(z-z0)+k*lerp(4.6,3.7,c.t)-Math.sign(k)*.9,z);
  }],
  ['navettes',4,2,(c,r)=>{ /* cubes qui vont et viennent */
    for(let i=0,k=5+(r()*3|0);i<k;i++){c.go(c.x+(r()-.5)*8,c.v*.55);for(let x=-c.W+1.5+r()*2;x<c.W-1;x+=4.4+r())c.cube(x,c.z,{a:1+r()*.9,w:1.5+r()*1.3,p:r()*6.3})}
  }]
];
/* deux parois à la distance w du passage, avec une entrée en entonnoir */
function walls(c,a,b,w){for(let z=a;z<b;z+=1.08){const e=w+Math.max(0,1-(z-a)/(c.v*.55))*(c.W-w),p=c.at(z);for(const s of[-1,1])for(let k=0;k<2;k++){const x=p+s*(e+k*1.04);if(Math.abs(x)<c.W)c.cube(x,z,{h:k?1.5:1})}}}

/* ==================== 3. parcours ====================
   Un palier est entièrement déterminé par la graine de la partie et son numéro : la reprise retrouve le même.
   Le passage libre est une ligne brisée que le vaisseau peut toujours suivre (TUNE.effort) ; aucun cube n'y reste. */
function build(seed,n){
  const r=rng(seed*31+n*7919+5),A=tierAt(n),B=tierAt(n+1),v=TUNE.speed(n),W=TUNE.half,m=TUNE.effort*TUNE.lateral(v)/v,cubes=[],path=[[A,0]];
  const c={W,n,v,t:TUNE.hard(n),z:A+v*TUNE.calm,x:0,
    go(x,len){x=clamp(x,-W+1.8,W-1.8);c.z+=Math.max(len,Math.abs(x-c.x)/m,.01);c.x=x;path.push([c.z,x])},
    cube(x,z,o){if(Math.abs(x)<W&&z>A+v*TUNE.calm*.85&&z<B-2)cubes.push(Object.assign({x,z,h:1,a:0,w:0,p:0,c:r()},o))},
    row(z,g,w){for(let x=-W+.5;x<W;x++)if(Math.abs(x-g)>w/2)c.cube(x,z)},
    at:z=>along(path,z)};
  path.push([c.z,0]);
  const bag=[];PATTERNS.forEach((p,i)=>{if(p[1]<=n)for(let k=p[1]===n?p[2]*2:p[2];k--;)bag.push(i)}); /* un motif nouveau est plus fréquent à son premier palier */
  let last=-1;
  while(c.z<B-v*.8){let i=bag[r()*bag.length|0];if(i===last)i=bag[r()*bag.length|0];last=i;PATTERNS[i][3](c,r);c.go(c.x,v*TUNE.rest(n))}
  const k=TUNE.clear(n),ok=cubes.filter(q=>{for(const z of[q.z-1,q.z,q.z+1])if(Math.abs(q.x-along(path,z))-q.a<k)return false;return true}).sort((a,b)=>a.z-b.z);
  /* cubes de décor, hors du couloir */
  const deco=[];for(let z=A;z<B;z+=3.4)for(const s of[-1,1])if(r()<.8){const f=r();deco.push({x:s*(W+2.6+f*f*30),z:z+r()*3,h:.8+r()*(1.2+f*5),s:1+r()*1.5,c:r()})}
  deco.sort((a,b)=>a.z-b.z);
  return{n,A,B,cubes:ok,path,deco};
}
function along(p,z){let l=0,h=p.length-1;if(z>=p[h][0])return p[h][1];while(l<h-1){const m=l+h>>1;if(p[m][0]<=z)l=m;else h=m}const a=p[l],b=p[h];return b[0]===a[0]?b[1]:lerp(a[1],b[1],clamp((z-a[0])/(b[0]-a[0]),0,1))}
let W3={seed:-1,t:{}};
function tier(seed,n){if(W3.seed!==seed)W3={seed,t:{}};return W3.t[n]||(W3.t[n]=build(seed,n))}

/* ==================== 3 bis. monde ouvert ====================
   Une grille sans fin : des rangs successifs, découpés en cases de CELL de large, décalées d'un rang à l'autre pour qu'aucune allée ne file
   tout droit. Chaque case reçoit un motif tenant dans 10 unités de part et d'autre de son centre : l'allée entre deux cases reste libre.
     [nom, premier palier, fréquence, pose, 1 pour y dégager un sentier]
     c.L  longueur de la case    c.t  difficulté de 0 à 1    c.m  déport possible par unité avancée
     c.cube(x, z, options)    c.gem(x, z)  cristal
   Case et contenu ne dépendent que de la graine : on peut revenir sur ses pas ou reprendre un palier. */
const CELL=23.5;
const WILD=[
  ['bois',0,4,(c,r)=>{for(let z=1;z<c.L;z+=2.3)for(let i=lerp(.45,1.6,Math.min(1,c.t*1.25))+r()*.7;i>=.6;i--)c.cube((r()*2-1)*10,z+r()*1.8)},1],
  ['murs',0,3,(c,r)=>{const k=2,e=c.L/k*c.m*.5;let o=(r()*2-1)*6;for(let i=0;i<k;i++){const z=c.L*(i+.5)/k,g=lerp(7.2,4.1,Math.min(1,c.t*1.6));if(i)o=clamp(o+(r()*2-1)*e,-7,7); /* la brèche suivante reste à portée */for(let x=-10;x<=10;x+=1.02)if(Math.abs(x-o)>g/2)c.cube(x,z);if(r()<.5)c.gem(o,z)}}],
  ['couloir',0,2,(c,r)=>{const w=lerp(4.9,2.9,Math.min(1,c.t*1.5)),a=2.2+r()*1.6,p=r()*6.3,q=6.3/c.L*(1+r()*.4),f=z=>a*Math.sin(p+q*z);for(let z=0;z<c.L;z+=1.08){const e=w+Math.max(0,1-z/9)*2.6;for(const s of[-1,1])c.cube(f(z)+s*e,z,{h:1.2})}for(let i=0;i<5;i++)c.gem(f(c.L*.35+i*3.4),c.L*.35+i*3.4)}],
  ['portail',0,2,(c,r)=>{const o=(r()*2-1)*4,z=c.L*.5;for(const s of[-1,1])for(let i=0;i<2;i++)for(let j=0;j<2;j++)c.cube(o+s*(3.4+i*1.02),z+j*1.02,{h:4.6});for(let i=-2;i<3;i++)c.gem(o,z+i*3.2);for(let i=0;i<3+c.t*4;i++)c.cube((r()*2-1)*10,r()<.5?r()*c.L*.25:c.L*(.75+r()*.25))}],
  ['tours',1,3,(c,r)=>{for(let i=0,k=3+(c.t*2|0);i<k;i++){const n=r()<.4?3:2,x=(r()*2-1)*8.4,z=c.L*(i+.3+r()*.3)/k,h=1.6+r()*3.2;for(let a=0;a<n;a++)for(let b=0;b<n;b++)c.cube(x+a*1.02-(n-1)/2,z+b*1.02,{h:h*(((a+b)&1)?.72:1)})}},1],
  ['damier',1,2,(c,r)=>{const d=lerp(6,4.7,c.t);let k=0;for(let z=1;z<c.L;z+=Math.max(lerp(6.8,5.4,c.t),d*.5/c.m*.8),k++)for(let x=-10+(k&1?d/2:0);x<=10;x+=d)c.cube(x,z)},1],
  ['chevron',1,3,(c,r)=>{const g=lerp(5.2,3.9,c.t)/2,n=8,up=r()<.55;for(let i=0;i<n;i++)for(const s of[-1,1])c.cube(s*(up?g+i*1.05:.5+i*1.15),up?c.L*.78-i*c.L*.075:c.L*.2+i*c.L*.08,{h:1+i*.12});if(up)for(let i=0;i<4;i++)c.gem(0,c.L*.6+i*3.2)}],
  ['anneau',2,2,(c,r)=>{const R=8.2,z0=c.L/2,o=(r()-.5)*1.3,q=(r()-.5)*1.3,g=lerp(.36,.27,c.t);for(let a=0;a<6.28;a+=.125){const d=(b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));if(d(-1.571+o)>g&&d(1.571+q)>g)c.cube(R*Math.cos(a),z0+R*1.35*Math.sin(a),{h:1.5})}for(let i=-1;i<2;i++)c.gem(i*2.4,z0)}],
  ['diagonales',2,2,(c,r)=>{const s=r()<.5?1:-1,k=lerp(8.4,6.4,c.t);for(let j=-1;j<2;j++)for(let z=0;z<c.L*.8;z+=1.5){const x=j*k+s*(z/(c.L*.8)-.5)*9;if(Math.abs(x)<10)c.cube(x,z+c.L*.1)}},1],
  ['navettes',3,2,(c,r)=>{for(let i=0;i<4;i++){const z=c.L*(i+.5)/4;for(let x=-8+r()*2;x<9;x+=5.4)c.cube(x,z,{a:.9+r()*.7,w:1.3+r()*1.1,p:r()*6.3})}},1]
];
let WC={seed:-1,rows:{},cells:new Map()};
const mix=(...a)=>{let h=2166136261;for(const v of a){h=Math.imul(h^(v|0),16777619);h^=h>>>13}return(h>>>0)%2147480000+1};
/* rangs d'un palier : [début, longueur, décalage] */
function rows(seed,n){
  if(WC.seed!==seed)WC={seed,rows:{},cells:new Map()};if(WC.rows[n])return WC.rows[n];
  const r=rng(mix(seed,n,77)),A=tierAt(n),B=tierAt(n+1),v=TUNE.speed(n),t=TUNE.hard(n),L=v*lerp(2.4,1.9,t),gap=v*lerp(.8,.32,Math.min(1,t*1.6)),out=[];
  let z=A+v*TUNE.calm;const k=Math.max(1,Math.round((B-z)/(L+gap))),q=(B-z)/k;for(let i=0;i<k;i++)out.push([z+i*q,q-gap,r()*CELL]);
  return WC.rows[n]=out;
}
function cell(seed,n,k,i){
  const R=rows(seed,n)[k],id=n+'.'+k+'.'+i;let c=WC.cells.get(id);if(c)return c;if(WC.cells.size>900){let k=300;for(const o of WC.cells.keys()){WC.cells.delete(o);if(!--k)break}} /* les plus anciennes seulement : tout vider ferait une saccade */
  const r=rng(mix(seed,n,k,i)),t=TUNE.hard(n),x0=(i+.5)*CELL+R[2],cubes=[],gems=[],b={L:R[1],t,m:TUNE.lateral(TUNE.speed(n))/TUNE.speed(n),cube(x,z,o){if(Math.abs(x)<=10.6&&z>=0&&z<=R[1])cubes.push(Object.assign({x:x0+x,z:R[0]+z,h:1,a:0,w:0,p:0,c:r()},o))},gem(x,z){if(z>=0&&z<=R[1])gems.push([x0+x,R[0]+z])}};
  if(r()>Math.max(.07,.44-.09*n)){let s=0;for(const p of WILD)if(p[1]<=n)s+=p[2];s*=r();for(const p of WILD)if(p[1]<=n&&(s-=p[2])<=0){b.way=p[4];p[3](b,r);break}}
  else for(let j=0;j<5;j++)b.gem((r()<.5?-1:1)*j*.9,R[1]*.3+j*3.4); /* clairière */
  /* sentier : une sinuosité douce traverse chaque case et reste dégagée, quel que soit le motif */
  const pa=r()*6.3,pw=1.5+r()*2.5,pq=Math.min(.45*b.m/pw,3.2/R[1]),pc=(r()*2-1)*4,pr=lerp(2.1,1.6,t),way=z=>x0+pc+pw*Math.sin(pa+pq*(z-R[0]));
  if(b.way)for(let i=cubes.length;i--;){const q=cubes[i];if([-1.2,0,1.2].some(e=>Math.abs(q.x-way(q.z+e))-q.a<pr))cubes.splice(i,1)}
  c={cubes,gems:gems.filter(g=>cubes.every(q=>Math.abs(q.x-g[0])-q.a>1.7||Math.abs(q.z-g[1])>2.2)).map((g,j)=>({x:g[0],z:g[1],id:id+'.'+j}))};
  WC.cells.set(id,c);return c;
}
/* appelle f(case) pour chaque case touchant la zone z0..z1, x0..x1 (x0 et x1 : fonctions de la distance, pour ne garder que le visible) */
function around(g,z0,z1,xs,f){
  const seed=g.seed,K=Object.values(g.can).filter(k=>k&&k.end+20>z0);
  for(let n=tierOf(Math.max(0,z0));tierAt(n)<z1;n++){const L=rows(seed,n);for(let k=0;k<L.length;k++){const R=L[k];if(R[0]>z1)break;if(R[0]+R[1]<z0)continue;const w=xs(R[0]+R[1]);for(let i=Math.floor((w[0]-10.6-R[2])/CELL);i<=Math.floor((w[1]+10.6-R[2])/CELL);i++){let c=cell(seed,n,k,i);for(const q of K)c=canCut(q,c);f(c)}}}
  for(const q of K)canView(q,z0,z1,xs,f);
}
/* ==================== 3 ter. entonnoirs ====================
   Dans le monde ouvert, une étape sur deux environ (CANYON.has) barre l'horizon d'un mur géant percé d'un entonnoir, qui mène à un couloir
   sinueux et semé d'obstacles, de longueur variable. Forme et longueur ne dépendent que de la graine ; le centre est fixé quand le mur est
   encore hors de vue (CANYON.see), face au vaisseau, où qu'il soit. Comme en mode Couloir, un passage reste toujours libre : la pente de
   l'axe et le déport entre obstacles, ajoutés, restent sous 55 % de ce que le vaisseau sait faire. */
const CANYON={
  has:(seed,n)=>n>0&&(n===1||rng(mix(seed,n,991))()<.5||!CANYON.has(seed,n-1)), /* jamais au premier palier, toujours au deuxième, puis au hasard, sans deux paliers de suite sans */
  see:155,                                        /* distance à laquelle le centre est fixé : au-delà de la vue */
  sweep:.2,                                       /* le mur recule d'autant vers les côtés */
  axis:.29,shift:.23,                             /* parts de la vitesse latérale prises par l'axe et par les obstacles */
  half:t=>lerp(5.8,5.1,Math.min(1,t*1.2)),        /* demi-largeur du couloir */
  mouth:t=>lerp(80,112,t),                        /* profondeur de l'entonnoir */
  time:r=>3.5+r*7,                                /* durée du couloir, en secondes */
  clear:t=>lerp(2.65,2.15,Math.min(1,t*1.2))       /* rayon toujours libre autour du passage */
};
/* début du mur, col et sortie, sans construire le reste */
function canSpan(seed,n){
  const r=rng(mix(seed,n,313)),v=TUNE.speed(n),t=TUNE.hard(n),U=CANYON.mouth(t),a=tierAt(n)+v*TUNE.calm+35,room=tierAt(n+1)-v*.6-18-a-U,len=Math.min(room,v*CANYON.time(r())),Zw=a+r()*(room-len);
  return{Zw,Z0:Zw+U,Z1:Zw+U+len};
}
function canyon(seed,n,cx){
  const {Zw,Z0,Z1}=canSpan(seed,n),r=rng(mix(seed,n,717)),v=TUNE.speed(n),t=TUNE.hard(n),m=TUNE.lateral(v)/v,w0=CANYON.half(t),e=CANYON.axis*m,end=Z1+18,cubes=[],gems=[],axis=[[Zw-400,0],[Z0,0]],rooms=[];
  /* l'axe : zigzags, ondulations et salles se suivent */
  let z=Z0,x=0,last=-1;const go=(X,l)=>{z+=Math.max(l||0,Math.abs(X-x)/e,.01);x=X;axis.push([z,x])};
  go(0,v*.35);
  while(z<Z1){
    let k=r()*5|0;k=k<2?0:k<4?1:2;if(k===last)k=(k+1)%3;last=k;
    if(k===0){let s=r()<.5?1:-1;const a=2.6+r()*2.6;for(let i=0,q=3+(r()*3|0);i<q&&z<Z1;i++){go(x+s*a*(i?2:1),0);go(x,1.5);s=-s}}
    else if(k===1){const a=(r()<.5?1:-1)*(3+r()*3),z1=z,x1=x,q=e/Math.abs(a),L=(1+(r()*2|0))*6.283/q;while(z<Math.min(z1+L,Z1)){const p=(z+2-z1)*q;z+=2;x=x1+a*Math.sin(p);axis.push([z,x])}}
    else{const a=z;go(x,v*(1.5+r()*.8));rooms.push([a,z,2.2+r()*1.6])}
  }
  axis.push([Z1+400,along(axis,Z1)]);
  const at=z=>along(axis,z),s=.42*m,half=z=>{if(z<Z0)return w0+s*(Z0-z);if(z>Z1)return w0+(z-Z1)*.85;let w=w0;for(const q of rooms)w+=q[2]*smooth(q[0],q[0]+7,z)*(1-smooth(q[1]-7,q[1],z));return w},W1=half(Zw);
  const put=(x,z,o)=>cubes.push(Object.assign({x:cx+x,z,h:1,a:0,w:0,p:0,c:2},o));
  /* obstacles, et passage qui les évite */
  const R=CANYON.clear(t),safe=[[Zw-400,0],[Z0+v*.5,0]],raw=[];let o=0;z=Z0+v*.75;
  const bar=(x,z,q)=>raw.push([x,z,q]);let prev=-1;
  while(z<Z1-v*.35){
    const lim=w0-R-.5;let k=r()*(n>2?5:4)|0;if(k===prev)k=(k+1)%(n>2?5:4);prev=k;
    const side=o>.2?-1:o<-.2?1:r()<.5?-1:1;let g=side*lim*(.6+r()*.4);if(k===1)g=side*Math.max(1.3+R*.55,lim*.75);g=clamp(g,-lim,lim);
    z+=Math.max(v*lerp(1.15,.75,t),Math.abs(g-o)/(CANYON.shift*m)+1.6);if(z>Z1-4)break;o=g;
    const c=at(z),W=half(z);safe.push([z-1.2,o],[z+1.2,o]);
    if(k===0){const gap=lerp(6,4.7,t)/2;for(let x=-W+1;x<=W-1;x+=1.02)if(Math.abs(x-o)>gap)bar(c+x,z,{h:1.5})}       /* mur percé d'un côté */
    else if(k===1){for(const a of[-.51,.51])for(const b of[0,1.02])bar(c+a-side*.3,z+b,{h:2.6})}                        /* pilier au milieu */
    else if(k===2){for(let i=0;i<6+t*4;i++)bar(c+(r()*2-1)*(W-1),z-3+r()*6,{h:.8+r()*.5})}                              /* semis */
    else if(k===3){for(let i=0;i<4;i++)gems.push([z+(i-1.5)*3,i])}                                                       /* cristaux à suivre */
    else bar(c-Math.sign(o||1)*Math.max(.4,W-3),z,{h:1.1,a:1.1+r()*.5,w:1.5+r()*1.2,p:r()*6.3});                          /* cube qui va et vient */
  }
  /* éperons : quelques cubes qui dépassent d'une paroi */
  for(let q=Z0+v*.6;q<Z1-6;q+=lerp(9,6.5,t)+r()*5){const s=r()<.5?-1:1,w=half(q),k=1+(r()*3|0);for(let i=0;i<k;i++)for(let d=0;d<2;d++)bar(at(q)+s*(w-1-i*1.02),q+d*1.02,{h:1.7-i*.3})}
  safe.push([Z1,o],[Z1+400,o]);const off=z=>along(safe,z),way=z=>at(z)+off(z);
  for(const[x,z,q]of raw)if(Math.abs(x-at(z))<half(z)-.4+(q.a||0)&&![-1,0,1].some(d=>Math.abs(x-way(z+d))-(q.a||0)<R))put(x,z,q);
  /* parois : deux rangs, plus hautes vers le col */
  let i=0;for(let z=Zw;z<end;z+=1.06,i++){const p=at(z),w=half(z),hi=z<Z0?lerp(6.5,3.2,smooth(Zw,Z0,z)):z>Z1?lerp(2.6,1.2,(z-Z1)/18):2.3+.7*Math.sin(z*.21);for(const s of[-1,1])for(let k=0;k<2;k++)put(p+s*(w+k*1.04),z,{h:k?hi:hi*.55,c:.5+.5*Math.sin(z*.11+k*.8+(s>0?0:1))})}
  /* balises de l'entrée, et porte au-dessus du col ; y : cube en hauteur, sans collision */
  for(const s of[-1,1])for(let a=0;a<2;a++)for(let b=0;b<2;b++)put(s*(W1+.5+a*1.02),Zw-1+b*1.02,{h:12});
  for(const s of[-1,1])put(s*(w0+1.05),Z0,{h:6.2});for(let x=-w0-1.05;x<=w0+1.06;x+=(2*w0+2.1)/Math.round((2*w0+2.1)/1.02))put(x,Z0,{h:1,y:6.2});
  /* cristaux : un filet montre le chemin de l'entonnoir */
  const G=gems.map(([z])=>[way(z),z]);for(let i=0;i<5;i++)G.push([0,lerp(Zw,Z0,.35+i*.13)]);
  const box=[],B=q=>box[Math.floor((q.z-Zw+20)/12)]||(box[Math.floor((q.z-Zw+20)/12)]={cubes:[],gems:[]});
  for(const q of cubes)B(q).cubes.push(q);
  G.filter(([x,z])=>!cubes.some(q=>!q.y&&Math.abs(q.z-z)<1.6&&Math.abs(q.x-cx-x)-q.a<1.5)).forEach(([x,z],i)=>{const q={x:cx+x,z,id:'c'+n+'.'+i};B(q).gems.push(q)});
  return{n,cx,Zw,Z0,Z1,end,W1,box,at:z=>cx+at(z),way:z=>cx+way(z),half,wing:new Map(),cut:new WeakMap()};
}
/* le mur, sans fin de chaque côté : ses cubes naissent à la demande */
const wall=(K,s,j)=>{const id=s*(j+1);let q=K.wing.get(id);if(!q){const u=(j>>1)*1.02+2.5,k=j&1;q={x:K.cx+s*(K.W1+u),z:K.Zw-u*CANYON.sweep+k*1.04,h:k?6.5+2.2*Math.abs(Math.sin(u*.12)):3.6,a:0,w:0,p:0,c:.5+.5*Math.sin(u*.13+k*.8)};K.wing.set(id,q)}return q};
function canView(K,z0,z1,xs,f){
  if(K.end<z0)return;
  for(let i=Math.max(0,Math.floor((z0-K.Zw+20)/12)),e=Math.floor((z1-K.Zw+20)/12);i<=e&&i<K.box.length;i++)if(K.box[i])f(K.box[i]);
  const w=xs(Math.min(z1,K.Zw)),out={cubes:[],gems:[]};
  for(const s of[-1,1]){const a=s>0?w[0]-K.cx:K.cx-w[1],b=s>0?w[1]-K.cx:K.cx-w[0];
    /* bande visible en largeur, puis en distance */
    const lo=Math.max(0,a-K.W1-2.5,(K.Zw-z1)/CANYON.sweep),hi=Math.min(b-K.W1-2.5,(K.Zw+1.1-z0)/CANYON.sweep);
    for(let j=Math.max(0,Math.floor(lo/1.02)-1)*2,e=Math.ceil(hi/1.02)*2+1;hi>=0&&j<=e;j++)out.cubes.push(wall(K,s,j))}
  if(out.cubes.length)f(out);
}
/* place nette : ni cube ni cristal du monde ouvert devant le mur, dans l'entonnoir, dans le couloir ou à sa sortie */
function inCan(K,x,z){
  const u=Math.abs(x-K.cx),zw=K.Zw-Math.max(0,u-K.W1)*CANYON.sweep;if(z<zw-30||z>K.end+18)return false;if(z<zw+3.5)return true;
  return z<K.Zw?false:Math.abs(x-K.at(z))<K.half(Math.min(z,K.end))+2.6;
}
function canCut(K,c){
  let q=K.cut.get(c);if(q)return q;const a=c.cubes.filter(o=>!inCan(K,o.x,o.z)),b=c.gems.filter(o=>!inCan(K,o.x,o.z));
  q=a.length===c.cubes.length&&b.length===c.gems.length?c:{cubes:a,gems:b};K.cut.set(c,q);return q;
}
/* prépare les entonnoirs qui approchent */
function canPlan(g){
  for(let n=g.n;n<g.n+3;n++){if(g.can[n]!==undefined)continue;if(!CANYON.has(g.seed,n)){g.can[n]=null;continue}if(canSpan(g.seed,n).Zw-g.d<CANYON.see)g.can[n]=canyon(g.seed,n,g.x)}
  if(g.can[g.n-2])delete g.can[g.n-2];
}
const canNear=g=>{for(const k of[g.n,g.n+1]){const K=g.can[k];if(K&&K.Zw-g.d<105&&g.d<K.Z1)return K}return null};
function hitWild(g){
  let hit=false;around(g,g.d-1.4,g.d+1.4,()=>[g.x-2.6,g.x+2.6],c=>{
    for(const q of c.cubes)if(!q.y&&Math.abs(q.z-g.d)<TUNE.hitZ&&Math.abs(cubeX(q,g.t)-g.x)<TUNE.hitX)hit=true;
    for(const m of c.gems)if(Math.abs(m.z-g.d)<1.1&&Math.abs(m.x-g.x)<1.35&&!g.got.has(m.id)){g.got.add(m.id);g.b+=TUNE.gem;EV.push(['gem',m.x])}
  });
  return hit&&g.safe<=0;
}
/* pilote du monde ouvert (écran d'accueil et essais) : cherche, tranche de temps par tranche, une trajectoire qui reste libre.
   Colonnes de PX unités, tranches de PT secondes ; la valeur d'une case est le temps de survie qu'elle permet. */
const PX=.4,PN=111,PT=.09,PJ=28,PB=new Uint8Array(PN*PJ),PV=new Float32Array(PN*(PJ+1));
function pilotWild(g){
  if(g.plan&&g.t<g.plan.t)return clamp((g.plan.x-g.x)*4,-1,1);
  const h=PN>>1,top=TUNE.lateral(g.v)*.86,m=Math.floor(top*PT/PX+.001)||1,near=PX*h+2;PB.fill(0);
  around(g,g.d-1,g.d+g.v*PT*PJ+2,()=>[g.x-near,g.x+near],c=>{for(const q of c.cubes){
    if(q.y)continue;const a=(q.z-g.d-TUNE.hitZ-.1)/g.v/PT,b=(q.z-g.d+TUNE.hitZ+.1)/g.v/PT;if(b<0)continue;
    for(let j=Math.max(0,Math.floor(a));j<=Math.min(PJ-1,Math.ceil(b));j++){const x=(cubeX(q,g.t+j*PT)-g.x)/PX+h,w=(TUNE.hitX+.22)/PX;for(let i=Math.max(0,Math.ceil(x-w));i<=Math.min(PN-1,Math.floor(x+w));i++)PB[j*PN+i]=1}
  }});
  /* un entonnoir approche : la tranche la plus lointaine attire vers son passage */
  const K=canNear(g),zf=g.d+g.v*PT*PJ;for(let i=0;i<PN;i++)PV[PN*PJ+i]=K?-Math.abs(g.x+(i-h)*PX-K.way(zf))*.06:0;
  for(let j=PJ-1;j>=0;j--)for(let i=0;i<PN;i++){
    const o=j*PN+i;if(PB[o]){PV[o]=-9;continue}let b=-1e9;
    for(let s=-m;s<=m;s++){const k=i+s;if(k<0||k>=PN)continue;const v=PV[(j+1)*PN+k]-Math.abs(s)*.012;if(v>b)b=v}
    PV[o]=b+1-(i&&PB[o-1]||i<PN-1&&PB[o+1]?.05:0);
  }
  let i=h,x2=0,x6=0;for(let j=0;j<12;j++){let b=-1e9,bi=i;for(let s=-m;s<=m;s++){const k=i+s;if(k<0||k>=PN)continue;const v=PV[(j+1)*PN+k]-Math.abs(s)*.012;if(v>b){b=v;bi=k}}i=bi;if(j===1)x2=i;if(j===5)x6=i}
  g.plan={t:g.t+.05,x:g.x+(x2-h)*PX,mid:g.x+(x6-h)*PX,free:PV[h]};return clamp((g.plan.x-g.x)*5,-1,1);
}

/* ==================== 4. partie ==================== */
const STEP=1/120; /* pas de calcul fixe, indépendant du nombre d'images par seconde */
const run=w=>({w:!!w,seed:1+(Math.random()*2e9|0),d:0,x:0,vx:0,v:TUNE.speed(0),v0:0,r:1,n:0,t:0,safe:0,cont:0,b:0,got:new Set(),can:{},told:0,plan:null,id:Date.now(),dead:false});
const pts=g=>Math.floor(g.d)+g.b; /* score : distance et cristaux */
const EV=[]; /* évènements pour l'affichage et le son */
const cubeX=(q,t)=>q.a?q.x+q.a*Math.sin(q.w*t+q.p):q.x;
/* un pas ; steer : -1 à 1 (côtés, clavier), ou {to} : position visée (glisser) */
function step(g,steer,sens){
  const top=TUNE.lateral(g.v)*sens;
  g.t+=STEP;g.r=Math.min(1,g.r+STEP/TUNE.ramp);g.v=g.r<1?lerp(g.v0,TUNE.speed(g.n),smooth(0,1,g.r)):TUNE.speed(g.n);g.d+=g.v*STEP;
  if(typeof steer==='object')g.vx=clamp((steer.to-g.x)*16,-top*1.5,top*1.5);
  else g.vx+=clamp(steer*top-g.vx,-top*TUNE.grip*STEP,top*TUNE.grip*STEP);
  g.x+=g.vx*STEP;const m=TUNE.half-.5;if(!g.w&&Math.abs(g.x)>m){g.x=clamp(g.x,-m,m);g.vx=0}
  if(g.safe>0)g.safe-=STEP;
  if(g.d>=tierAt(g.n+1)){g.n++;g.v0=g.v;g.r=0;EV.push(['tier',g.n])}
  if(g.w){canPlan(g);const K=canNear(g);if(K&&g.told!==K.n){g.told=K.n;EV.push(['can',K.n])}}
  if(g.w?hitWild(g):g.safe<=0&&touched(g)){g.dead=true;EV.push(['crash'])}
}
function touched(g){
  const L=tier(g.seed,g.n).cubes;let l=0,h=L.length;while(l<h){const m=l+h>>1;if(L[m].z<g.d-TUNE.hitZ)l=m+1;else h=m}
  for(;l<L.length&&L[l].z<g.d+TUNE.hitZ;l++)if(Math.abs(cubeX(L[l],g.t)-g.x)<TUNE.hitX)return true;
  return false;
}
/* pilote automatique : suit le passage libre (écran d'accueil et essais) */
function pilot(g){if(g.w)return pilotWild(g);const a=g.d+g.v*.13,to=along(tier(g.seed,tierOf(a)).path,a);return clamp((to-g.x)*2.2,-1,1)}
/* reprise au début du palier en cours */
function revive(g){Object.assign(g,{d:tierAt(g.n),x:0,vx:0,v:TUNE.speed(g.n),r:1,plan:null,dead:false,safe:.6,cont:g.cont+1,can:{},told:0});if(g.w)canPlan(g)}

/* ==================== 5. rendu 3D ==================== */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const QUAL={basse:{px:1,far:75,sh:0},moyenne:{px:1.6,far:100,sh:1},haute:{px:2.5,far:125,sh:1}};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
/* cubes : deux teintes par palier, fondues l'une dans l'autre au Speed Up */
const PAL=[['#4c7bf4','#8b5cf2'],['#2f8fe6','#6f5bf0'],['#17a7b8','#4a6cf0'],['#7a4cf0','#d765d8'],['#3f57d8','#e0608f'],['#8a3fe0','#f08a5a'],['#1f9fa0','#8f6bf5']].map(p=>p.map(hex));
/* heures du cycle, de 0 à 1 : haut du ciel, milieu, horizon et brume, sol, lumière sur les cubes, nuit (0 à 1) */
const HOURS=[
  [0,'#8fb0e4','#cfdcf0','#f6eee6','#e6e8f0','#fff8f0',0],
  [.14,'#9db4e2','#d3deef','#f2f5fa','#e3e8f1','#ffffff',0],
  [.34,'#a3b5e2','#dcdff0','#f7f1ee','#e6e6f0','#fffaf2',0],
  [.45,'#8285d0','#e8b3c4','#ffd9b0','#dcc6cf','#ffe6cc',.04],
  [.53,'#42409a','#c8619c','#ff9f6b','#9c7ca6','#ffc4a0',.3],
  [.61,'#191c5a','#5a3b92','#c0628a','#4c4280','#c9a6e6',.72],
  [.7,'#060a26','#121a4c','#2c3a7e','#1b234e','#8f9fe8',1],
  [.84,'#050f2a','#0f2a52','#235a80','#16304e','#8fc4e8',1],
  [.92,'#26307e','#8a68b4','#f0a08c','#6c6298','#d8b4d8',.55],
  [1,'#8fb0e4','#cfdcf0','#f6eee6','#e6e8f0','#fff8f0',0]
].map(h=>[h[0],...h.slice(1,6).map(hex),h[6]]);
const DAWN=.1; /* heure du départ */
function hour(t){t=((t%1)+1)%1;let i=0;while(HOURS[i+1][0]<t)i++;const a=HOURS[i],b=HOURS[i+1],k=smooth(0,1,(t-a[0])/(b[0]-a[0]));return{t,top:blend(a[1],b[1],k),mid:blend(a[2],b[2],k),fog:blend(a[3],b[3],k),floor:blend(a[4],b[4],k),lit:blend(a[5],b[5],k),night:lerp(a[6],b[6],k)}}
const CORAL=[1,.42,.34],GEM=[.25,1,.86];
let cv=null,gl=null,inst=null,P={},B={},VW=390,VH=700,DPR=2,lost=false,cap=1;
const VS_CUBE=`attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;attribute vec4 iA;attribute vec4 iB;
uniform mat4 uM;uniform vec2 uB;uniform float uF;varying vec3 vN;varying vec2 vU,vS;varying float vF,vY,vC;
void main(){
  float far=iA.y,up=smoothstep(uF,uF*.86,far),h=iA.z*mix(.02,1.,up);
  vec3 p=vec3(aP.x*iB.x,aP.y*h,aP.z*iB.x),n=aN;
  if(iB.w!=0.){float c=cos(iB.w),s=sin(iB.w);p.y-=h*.5;p.xy=mat2(c,s,-s,c)*p.xy;p.yz=mat2(c,s,-s,c)*p.yz;n.xy=mat2(c,s,-s,c)*n.xy;n.yz=mat2(c,s,-s,c)*n.yz;p.y+=h*.5;}
  vY=p.y+iB.y;p+=vec3(iA.x,iB.y,-far);float f=max(0.,-p.z);p.xy+=uB*f*f;
  vN=n;vU=aU;vS=abs(aN.y)>.5?vec2(iB.x):vec2(iB.x,h);vF=f;vC=iA.w;gl_Position=uM*vec4(p,1.);
}`;
const FS_CUBE=`precision highp float;uniform vec3 uC1,uC2,uK,uJ,uG,uL;uniform float uF,uN,uV;varying vec3 vN;varying vec2 vU,vS;varying float vF,vY,vC;
void main(){
  float gem=step(2.5,vC);vec3 b=vC>2.5?uJ:vC>1.5?uK:mix(uC1,uC2,vC);
  float s=clamp(uV,-1.,1.),l=vN.y>.5?1.16:vN.z>.5?.93:vN.x<-.5?.76-.14*s:vN.x>.5?.76+.14*s:.84;  /* le côté du soleil est plus clair */
  vec2 e=min(vU,1.-vU)*vS;float d=min(e.x,e.y),w=.03+vF*.0016,k=1.-smoothstep(w*.5,w*1.6,d);
  vec3 c=b*l*uL*mix(1.,.86,uN);
  c*=mix(.74,1.,smoothstep(0.,.75,vY));c+=vec3(.05)*smoothstep(.2,1.4,vY)*(1.-uN);  /* pied plus sombre, tête plus claire */
  c+=b*uN*.4*exp(-pow(vF/30.,2.));                                                /* phare du vaisseau */
  vec3 q=mix(c+vec3(.17),b*1.25+vec3(.22),uN);c=mix(c,q,k);                        /* arête : reflet le jour, néon la nuit */
  c+=b*uN*.16*(1.-smoothstep(0.,.34,d));
  c=mix(c,b*(.8+.35*vN.y)+vec3(.12),gem);
  float f=1.-exp(-pow(vF/uF*1.7,2.3));gl_FragColor=vec4(mix(c,uG+b*uN*k*.12,clamp(f,0.,1.)),1.);
}`;
const VS_SHADE=`attribute vec2 aQ;attribute vec4 iA;attribute vec4 iB;uniform mat4 uM;uniform vec2 uB;uniform float uV;varying vec2 vQ;varying float vF;varying vec2 vR;
void main(){
  float h=min(iA.z,2.6),r=iB.x*.5;float k=uV*h*.42;vec2 a=vec2(r+.3+abs(k),r+.3+h*.1);vec2 c=vec2(iA.x-k,iA.y-h*.06);
  vec3 p=vec3(c.x+aQ.x*a.x,.012,-(c.y+aQ.y*a.y));vQ=aQ*a;vR=a-.34;float f=max(0.,-p.z);p.xy+=uB*f*f;vF=f;gl_Position=uM*vec4(p,1.);
}`;
const FS_SHADE=`precision highp float;uniform float uF,uN;varying vec2 vQ,vR;varying float vF;
void main(){vec2 q=max(abs(vQ)-vR,0.);float d=length(q)/.34;gl_FragColor=vec4(.1,.1,.26,mix(.27,.34,uN)*(1.-smoothstep(0.,1.,d))*exp(-pow(vF/uF*1.9,2.)));}`;
const VS_GROUND=`attribute vec2 aQ;uniform mat4 uM;uniform vec2 uB;uniform float uF,uX;varying vec2 vW;
void main(){float f=aQ.y*aQ.y*uF*1.25-8.;vec3 p=vec3(uX+aQ.x*(26.+max(f,0.)*1.5),0.,-f);vW=vec2(p.x,f);float g=max(0.,f);p.xy+=uB*g*g;gl_Position=uM*vec4(p,1.);}`;
const FS_GROUND=`precision highp float;uniform vec3 uS,uG,uC1,uC2;uniform float uF,uD,uT,uW,uN,uP;varying vec2 vW;
float line(float v,float s,float w){return 1.-smoothstep(w*.4,w,abs(fract(v/s-.5)-.5)*s);}
void main(){
  float f=max(vW.y,0.),w=.026+f*.0038,k=exp(-f*.035),x=abs(vW.x);
  vec3 c=uS;c=mix(c,c*.965,step(uW,x));
  c+=mix(uC1,uC2,.5)*uN*.3*exp(-pow((f-7.)/17.,2.))*exp(-pow((vW.x-uP)/(2.2+f*.3),2.));  /* phare */
  float g0=max(line(vW.x,3.,w),line(vW.y+uD,3.,w*1.5));c=mix(c,mix(c*.88,c+uC1*.42,uN),g0*mix(k*.75,exp(-f*.022)*.8,uN));
  float r=smoothstep(.09+w,.03,abs(x-uW-.12));c=mix(c,uC1,r*.75);                 /* bords du couloir */
  float g=vW.y-uT;c=mix(c,uC1,(1.-smoothstep(.25,.6,abs(g)))*.6*step(x,uW));     /* ligne du palier suivant */
  float a=1.-exp(-pow(f/uF*2.15,1.75));gl_FragColor=vec4(mix(c,uG,clamp(a,0.,1.)),1.);
}`;
const VS_SKY=`attribute vec2 aQ;varying vec2 vQ;void main(){vQ=aQ;gl_Position=vec4(aQ,0.,1.);}`;
const FS_SKY=`precision highp float;uniform vec3 uT,uH,uG,uC1;uniform vec2 uR,uO;uniform vec4 uU,uZ;uniform float uY,uN,uK,uA,uQ;varying vec2 vQ;
float h1(float n){return fract(sin(n*127.1)*43758.55);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
void main(){
  float y=vQ.y*uR.y-vQ.x*uR.x-uY,x=vQ.x*uA*uR.y+vQ.y*uR.x/max(uA,.01);
  vec3 c=mix(uG,uH,smoothstep(0.,.42,y));c=mix(c,uT,smoothstep(.22,1.05,y));
  vec2 p=vec2(x,y);
  if(uQ>.5&&y>0.){
    /* étoiles, plus rares près de l'horizon */
    vec2 g=(p+vec2(uO.x*.03,0.))*26.,i=floor(g);float s=h2(i);vec2 o=fract(g)-.5-(vec2(h2(i+7.),h2(i+13.))-.5)*.7;
    c+=vec3(.85,.9,1.)*smoothstep(.055+.05*h2(i+3.),0.,length(o))*step(.8,s)*(.55+.45*sin(uK*(1.+s*3.)+s*40.))*uN*uN*smoothstep(.08,.5,y);
    /* aurore, en fin de nuit */
    float a=n1(x*2.3+uK*.05)*.32+.34+.05*sin(x*5.+uK*.3);c+=mix(vec3(.1,.75,.6),uC1,smoothstep(.0,.3,y-a))*uZ.w*smoothstep(-.02,.05,y-a)*smoothstep(.42,.04,y-a)*(.5+.5*n1(x*22.+uK*.25))*.5;
    /* nuages étirés */
    vec2 q=vec2(x*1.4+uK*.012+uO.x*.02,y*7.);float m=n2(q)*.6+n2(q*2.3+4.)*.4;m=smoothstep(.52,.86,m)*smoothstep(.02,.16,y)*smoothstep(.95,.35,y);
    c=mix(c,mix(uG*1.05+vec3(.05),uH,.3),m*.55*(1.-uN*.75));
  }
  /* soleil, puis lune */
  float d=length(p-uU.xy);c+=uZ.rgb*(exp(-d*3.4)*.42+exp(-d*d*60.)*.3)*uU.z;c=mix(c,mix(uZ.rgb,vec3(1.),.55),smoothstep(.088,.08,d)*uU.z);
  vec2 l=p-vec2(uU.w,.38);float e=length(l);c+=vec3(.5,.6,.95)*exp(-e*5.)*.3*uN;c=mix(c,vec3(.93,.95,1.),smoothstep(.062,.056,e)*(1.-smoothstep(.058,.05,length(l-vec2(.03,.014))))*uN);
  /* deux lignes de relief dans la brume */
  float r1=-.005+.15*n1(x*2.1+uO.x*.05+3.)+.035*n1(x*7.3+uO.x*.17),r2=-.03+.1*n1(x*3.7+uO.x*.1+40.)+.02*n1(x*13.+uO.x*.35);
  c=mix(c,mix(uG,mix(uH,uT,.35),.42),smoothstep(.006,-.006,y-r1)*.8*smoothstep(-.05,.03,y));
  c=mix(c,mix(uG,mix(uH,uT,.6),.5),smoothstep(.006,-.006,y-r2)*.8*smoothstep(-.05,.015,y));
  c=mix(c,uG,smoothstep(.05,-.035,y));gl_FragColor=vec4(c,1.);
}`;
const VS_FLAT=`attribute vec3 aP;attribute vec4 aC;uniform mat4 uM;varying vec4 vC;void main(){vC=aC;gl_Position=uM*vec4(aP,1.);}`;
const FS_FLAT=`precision highp float;varying vec4 vC;void main(){gl_FragColor=vC;}`;

function prog(v,f){
  const p=gl.createProgram();for(const [t,s] of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(p));
  const r={p,a:{},u:{}};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES)||0;i<n;i++){const q=gl.getActiveAttrib(p,i).name;r.a[q]=gl.getAttribLocation(p,q)}
  for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;i<n;i++){const q=gl.getActiveUniform(p,i).name;r.u[q]=gl.getUniformLocation(p,q)}
  return r;
}
const buf=(d,t)=>{const b=gl.createBuffer();gl.bindBuffer(t||gl.ARRAY_BUFFER,b);gl.bufferData(t||gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
const MAXI=3000,IA=new Float32Array(MAXI*8);let IN=0;
function initGL(){
  const o={antialias:true,alpha:false,powerPreference:'high-performance'};
  gl=cv.getContext('webgl',o)||cv.getContext('experimental-webgl',o);if(!gl)return false;
  inst=gl.getExtension('ANGLE_instanced_arrays');if(!inst)return false;
  /* cube : 5 faces, celle du dessous ne se voit jamais (sauf les éclats, trop petits pour la remarquer) */
  const F=[[[0,1,0],[[-.5,1,.5],[.5,1,.5],[.5,1,-.5],[-.5,1,-.5]]],[[0,0,1],[[-.5,0,.5],[.5,0,.5],[.5,1,.5],[-.5,1,.5]]],[[-1,0,0],[[-.5,0,-.5],[-.5,0,.5],[-.5,1,.5],[-.5,1,-.5]]],[[1,0,0],[[.5,0,.5],[.5,0,-.5],[.5,1,-.5],[.5,1,.5]]],[[0,-1,0],[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]]]],v=[],x=[],U=[[0,0],[1,0],[1,1],[0,1]];
  F.forEach(([n,q],i)=>{q.forEach((p,k)=>v.push(...p,...n,...U[k]));x.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
  B.cube=buf(new Float32Array(v));B.idx=buf(new Uint16Array(x),gl.ELEMENT_ARRAY_BUFFER);
  B.quad=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));
  const g=[],N=48;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;for(let j=0;j<8;j++){const l=j/4-1,r=(j+1)/4-1;g.push(l,a,r,a,l,b,l,b,r,a,r,b)}}
  B.ground=buf(new Float32Array(g));B.gn=g.length/2;
  B.inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B.inst);gl.bufferData(gl.ARRAY_BUFFER,IA.byteLength,gl.DYNAMIC_DRAW);
  B.flat=gl.createBuffer();
  P={cube:prog(VS_CUBE,FS_CUBE),shade:prog(VS_SHADE,FS_SHADE),ground:prog(VS_GROUND,FS_GROUND),sky:prog(VS_SKY,FS_SKY),flat:prog(VS_FLAT,FS_FLAT)};
  return true;
}
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const persp=(f,as,n,z)=>{const t=1/Math.tan(f/2);return[t/as,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]};
const rotX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},rotZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},move=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
function attr(l,n,st,of,div){if(l===undefined||l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);inst.vertexAttribDivisorANGLE(l,div||0)}
function clearAttr(p){for(const k in p.a){inst.vertexAttribDivisorANGLE(p.a[k],0);gl.disableVertexAttribArray(p.a[k])}}
let OX=0; /* origine de l'affichage : suit le vaisseau, par multiples du quadrillage, pour garder la précision loin du départ */
function add(x,f,h,c,w,y,spin){if(IN>=MAXI)return;const i=IN++*8;IA[i]=x-OX;IA[i+1]=f;IA[i+2]=h;IA[i+3]=c;IA[i+4]=w;IA[i+5]=y||0;IA[i+6]=0;IA[i+7]=spin||0}

/* effets : secousse, éclats, teinte du palier, élan de caméra */
const fx={shake:0,bits:[],pal:0,palT:1,roll:0,cam:0,px:0,run:0,day:DAWN,gust:[]};
const col=()=>{const a=PAL[(fx.pal+PAL.length-1)%PAL.length],b=PAL[fx.pal%PAL.length],t=fx.palT;return a.map((c,i)=>blend(c,b[i],smooth(0,1,t)))};
let clock=0;
/* Le calcul avance par pas fixes, l'écran à son propre rythme : une image tombe entre deux pas. On affiche donc la partie là où elle en est
   à cet instant précis ; sinon le vaisseau avance tantôt d'un pas, tantôt de trois, et saccade dès qu'il file de côté. */
const VG={};
const view=g=>{const k=g.dead?0:Math.min(acc,STEP),m=TUNE.half-.5;Object.assign(VG,g);VG.t+=k;VG.d+=g.v*k;VG.x=g.w?g.x+g.vx*k:clamp(g.x+g.vx*k,-m,m);return VG};
function draw(g){
  if(!gl||lost)return;
  const Q=QUAL[pref.q],far=Q.far,C=col(),H=hour(fx.day),as=cv.width/cv.height,tall=as<1;
  const fov=((tall?64:48)+fx.run*9)*Math.PI/180,sh=RM?0:fx.shake,cx=fx.cam+(Math.random()-.5)*sh*.7,cy=(tall?3.7:3)+(Math.random()-.5)*sh*.5,cz=tall?6.3:5.4,pit=tall?.2:.2,roll=fx.roll;
  OX=Math.round(cx/3)*3;
  const M=mul(persp(fov,as,.3,far*1.6),mul(rotZ(roll),mul(rotX(pit),move(OX-cx,-cy,-cz))));
  /* le couloir ondule doucement : effet visuel seul, nul près du vaisseau */
  const bend=RM?[0,0]:[Math.sin(g.d*.0047)*.00075,Math.sin(g.d*.0031+1)*.0004-.0002];
  gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(H.fog[0],H.fog[1],H.fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  /* ciel */
  let p=P.sky;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.quad);attr(p.a.aQ,2,0,0);
  const hy=Math.tan(pit)/Math.tan(fov/2);const S=smooth(-.06,.02,H.t<.8?.6-H.t:H.t-.9)*(1-smooth(.6,.64,H.t)*(1-smooth(.88,.9,H.t))),su=H.t<.8?(H.t+.1)/.68:(H.t-.9)/.68,wx=clamp(as,.6,1.5),sx=lerp(-.62,.42,su)*wx,sy=Math.sin(Math.PI*clamp(su,0,1))*1.25-.03;
  const U=(k,...v)=>{if(p.u[k]!==undefined)gl['uniform'+v.length+'f'](p.u[k],...v)};
  gl.uniform3fv(p.u.uT,H.top);gl.uniform3fv(p.u.uH,H.mid);gl.uniform3fv(p.u.uG,H.fog);gl.uniform3fv(p.u.uC1,C[1]);U('uR',Math.sin(roll)*as,Math.cos(roll));U('uO',g.x+g.d*.012,0);U('uU',sx,sy,S,lerp(.5,-.35,clamp((H.t-.58)/.36,0,1))*wx);
  U('uZ',...blend([1,.93,.78],[1,.55,.3],smooth(.36,.52,H.t)),smooth(.72,.8,H.t)*(1-smooth(.86,.93,H.t)));U('uY',hy);U('uN',H.night);U('uK',clock);U('uA',as);U('uQ',pref.q==='basse'?0:1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);clearAttr(p);
  const sun=H.night>.8?-.5:clamp((su-.5)*2.1,-1,1);
  gl.enable(gl.DEPTH_TEST);
  const com=p=>{gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uM,false,M);if(p.u.uB)gl.uniform2f(p.u.uB,bend[0],bend[1]);if(p.u.uF)gl.uniform1f(p.u.uF,far);if(p.u.uG)gl.uniform3fv(p.u.uG,H.fog);if(p.u.uL)gl.uniform3fv(p.u.uL,blend(H.lit,[1,1,1],.45));if(p.u.uN)gl.uniform1f(p.u.uN,H.night);if(p.u.uV)gl.uniform1f(p.u.uV,sun);if(p.u.uC1)gl.uniform3fv(p.u.uC1,C[0]);if(p.u.uC2)gl.uniform3fv(p.u.uC2,C[1])};
  /* sol */
  p=P.ground;com(p);gl.uniform3fv(p.u.uS,H.floor);gl.uniform1f(p.u.uX,cx-OX);gl.uniform1f(p.u.uP,g.x-OX);gl.uniform1f(p.u.uD,g.d%3);gl.uniform1f(p.u.uT,tierAt(g.n+1)-g.d);gl.uniform1f(p.u.uW,g.w?1e4:TUNE.half);gl.bindBuffer(gl.ARRAY_BUFFER,B.ground);attr(p.a.aQ,2,0,0);gl.drawArrays(gl.TRIANGLES,0,B.gn);clearAttr(p);
  /* cubes visibles : palier en cours et suivant */
  IN=0;const gems=[];
  if(g.w){
    const hw=Math.tan(fov/2)*as*1.12,xs=z=>{const w=(Math.max(0,z-g.d)+cz)*hw+4;return[cx-w,cx+w]};
    around(g,g.d-5,g.d+far,xs,c=>{
      for(const q of c.cubes){const f=q.z-g.d;if(f>-5&&f<far&&Math.abs(q.x-cx)<(f+cz)*hw+3)add(cubeX(q,g.t),f,q.h,q.c,1,q.y)}
      for(const m of c.gems){const f=m.z-g.d;if(f>-3&&f<far*.7&&!g.got.has(m.id))gems.push(m.x,f)}
    });
  }else for(let n=Math.max(0,g.n-1);n<=g.n+1;n++){
    if(tierAt(n)>g.d+far)break;const T=tier(g.seed,n);if(T.B<g.d-6)continue;
    const from=(L,z)=>{let l=0,h=L.length;while(l<h){const m=l+h>>1;if(L[m].z<z)l=m+1;else h=m}return l};
    for(let L=T.cubes,i=from(L,g.d-5);i<L.length&&L[i].z<g.d+far;i++){const q=L[i];add(cubeX(q,g.t),q.z-g.d,q.h,q.c,1)}
    for(let L=T.deco,i=from(L,g.d-5);i<L.length&&L[i].z<g.d+far;i++){const q=L[i];add(q.x,q.z-g.d,q.h,q.c,q.s)}
  }
  const solid=IN;for(let i=0;i<gems.length;i+=2)add(gems[i],gems[i+1],.52,3,.42,.42+Math.sin(clock*2.6+gems[i+1]*.4)*.08,clock*1.8+gems[i]);
  for(const b of fx.bits)add(b.x,b.f,b.s,b.c,b.s,b.y,b.a);
  gl.bindBuffer(gl.ARRAY_BUFFER,B.inst);gl.bufferSubData(gl.ARRAY_BUFFER,0,IA.subarray(0,IN*8));
  const pi=p=>{gl.bindBuffer(gl.ARRAY_BUFFER,B.inst);attr(p.a.iA,4,32,0,1);attr(p.a.iB,4,32,16,1)};
  if(Q.sh&&solid){p=P.shade;com(p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,B.quad);attr(p.a.aQ,2,0,0);pi(p);inst.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP,0,4,solid);clearAttr(p);gl.depthMask(true);gl.disable(gl.BLEND)}
  if(IN){p=P.cube;com(p);gl.uniform3fv(p.u.uK,CORAL);gl.uniform3fv(p.u.uJ,GEM);gl.bindBuffer(gl.ARRAY_BUFFER,B.cube);attr(p.a.aP,3,32,0);attr(p.a.aN,3,32,12);attr(p.a.aU,2,32,24);pi(p);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,B.idx);inst.drawElementsInstancedANGLE(gl.TRIANGLES,30,gl.UNSIGNED_SHORT,0,IN);clearAttr(p)}
  if(!g.dead)ship(g,M);
}
/* vaisseau : un triangle en relief, sa traînée et son ombre */
function ship(g,M){
  const v=[],bank=clamp(-g.vx*.045,-.5,.5),yaw=clamp(g.vx*.02,-.28,.28),hov=.12+Math.sin(clock*3.2)*.025,cb=Math.cos(bank),sb=Math.sin(bank),cw=Math.cos(yaw),sw=Math.sin(yaw);
  const T=(x,y,z,fl)=>{let X=x*cb-y*sb,Y=x*sb+y*cb;if(fl){X=x;Y=.02}const u=X*cw-z*sw,w=X*sw+z*cw;return[g.x-OX+u,fl?.02:Y+hov,w]};
  const tri=(a,b,c,k,al)=>{for(const q of[a,b,c])v.push(...q,k[0],k[1],k[2],al===undefined?1:al)};
  /* ombre */
  const sN=T(.12,0,-.92,1),sL=T(-.56,0,.5,1),sR=T(.74,0,.5,1),sc=[.12,.13,.3];tri(sN,sL,sR,sc,.2);
  /* traînée */
  const len=.7+g.v*.045,k=[1,.55,.42];for(const s of[-1,1]){const a=T(s*.46,.1,.4),b=T(s*.3,.1,.34),c=[a[0]-g.vx*.03,a[1]-.02,a[2]+len];v.push(...a,...k,.55,...b,...k,.3,...c,...k,0)}
  const f=T(0,.16,.32),fl=T(-.13,.14,.3),fr=T(.13,.14,.3),tip=[f[0]-g.vx*.02,f[1],f[2]+.55+Math.random()*.12];v.push(...fl,1,.8,.55,.95,...fr,1,.8,.55,.95,...tip,1,.6,.4,0);
  /* filets de vitesse */
  for(const q of fx.gust){const x=q.x-OX,a=q.a*fx.run*.55,l=2+g.v*.09,e=.018;v.push(x-e,q.y,-q.f,1,1,1,a,x+e,q.y,-q.f,1,1,1,a,x,q.y,-q.f+l,1,1,1,0)}
  const alpha=v.length/7;
  const N=T(0,.1,-.8),L=T(-.52,.06,.44),R=T(.52,.06,.44),H=T(0,.36,.14),K=T(0,.1,.22),wh=g.safe>0&&(clock*12&1)?.35:0,cc=(r,g2,b)=>[r+wh,g2+wh,b+wh];
  tri(N,L,H,cc(1,.5,.41));tri(N,H,R,cc(.9,.33,.28));tri(L,K,H,cc(.66,.2,.22));tri(K,R,H,cc(.56,.16,.2));
  const p=P.flat;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uM,false,M);gl.bindBuffer(gl.ARRAY_BUFFER,B.flat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);attr(p.a.aP,3,28,0);attr(p.a.aC,4,28,12);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,alpha);gl.depthMask(true);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,alpha,v.length/7-alpha);clearAttr(p);
}
function burst(g){
  for(let i=0;i<(RM?10:34);i++){const a=Math.random()*6.3,s=2+Math.random()*7;fx.bits.push({x:g.x+(Math.random()-.5)*.5,y:.2+Math.random()*.3,f:Math.random()*.4,vx:Math.cos(a)*s*.8+g.vx*.3,vy:2+Math.random()*6,vf:-Math.abs(Math.sin(a))*s*.6+1,s:.07+Math.random()*.16,c:i%4?2:Math.random(),a:Math.random()*6+.1,w:(Math.random()-.5)*16,l:0})}
}
function spark(g,x){for(let i=0;i<(RM?3:9);i++)fx.bits.push({x:x+(Math.random()-.5)*.3,y:.5,f:.2,vx:(Math.random()-.5)*6+g.vx*.6,vy:2+Math.random()*4,vf:Math.random()*4,s:.05+Math.random()*.07,c:3,a:Math.random()*6+.1,w:(Math.random()-.5)*14,l:.6})}
function stepFx(dt,g){
  clock+=dt;fx.shake=Math.max(0,fx.shake-dt*2.1);fx.palT=Math.min(1,fx.palT+dt/TUNE.ramp);fx.day=DAWN+(phase!=='title'?g.t:clock)/TUNE.day;
  /* élan : le champ de vision s'ouvre avec la vitesse, et un peu plus pendant l'accélération, sans à-coup */
  const boost=g.r<1?Math.sin(Math.PI*g.r):0,want=g.dead?0:clamp((g.v-15)/28,0,1)*.6+boost*.55;fx.run+=(want-fx.run)*Math.min(1,dt*1.8);
  if(!RM){while(fx.gust.length<22)fx.gust.push({f:Math.random()*60,x:g.x+(Math.random()-.5)*18,y:.4+Math.random()*4.5,a:Math.random()});for(const q of fx.gust){q.f-=(g.v+14)*dt;if(q.f<-6){q.f=50+Math.random()*20;q.x=g.x+(Math.random()-.5)*20;q.y=.4+Math.random()*4.5}}}
  /* caméra : suit avec un léger retard ; formule exacte pour un déplacement régulier, donc insensible aux écarts de durée entre images */
  if(Math.abs(g.x-fx.px)>4)fx.px=g.x;if(dt>0){const l=(g.x-fx.px)/dt/14,e=Math.exp(-14*dt);fx.cam=g.x-l+(fx.cam-fx.px+l)*e;fx.px=g.x}
  fx.roll+=((RM?0:clamp(g.vx*.0085,-.11,.11))*(g.dead?0:1)-fx.roll)*Math.min(1,dt*7);
  for(const b of fx.bits){b.l+=dt;b.vy-=17*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.f+=b.vf*dt;b.a+=b.w*dt;if(b.y<.02){b.y=.02;b.vy*=-.4;b.vx*=.6;b.vf*=.6;b.w*=.5}if(b.l>1.1)b.s*=1-dt*4}
  fx.bits=fx.bits.filter(b=>b.l<2);
}

/* ==================== 6. sons de synthèse ==================== */
const PREF='casse-tete.cube';
let pref={cr:TUNE.start,best:0,hi:[],vol:.7,mus:.8,sens:1,q:'haute',ctl:'cotes',seen:0,ls:0,g0:0,w:1,wb:0,wh:[]}; /* w : monde ouvert ; best et hi : couloir, wb et wh : monde ouvert */
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
if(!QUAL[pref.q])pref.q='haute';
const best=()=>pref.w?pref.wb:pref.best,hiList=()=>pref.w?pref.wh:pref.hi;
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
let ac=null,mast=null,noise=null;
function audio(){
  if(!pref.vol&&!pref.mus)return;
  try{
    if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mast=ac.createGain();mast.connect(ac.destination)}
    mast.gain.value=pref.vol*.7;if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
function tone(type,f0,f1,t,v,at){
  const T=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);o.connect(g);g.connect(mast);o.start(T);o.stop(T+t+.02);
}
function hiss(f0,f1,t,v){
  if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const T=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type='lowpass';b.frequency.setValueAtTime(f0,T);b.frequency.exponentialRampToValueAtTime(f1,T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);s.connect(b);b.connect(g);g.connect(mast);s.start(T);s.stop(T+t);
}
let gemT=0,gemK=0;
function sound(n){
  if(!pref.vol||!ac||ac.state!=='running')return;
  try{switch(n){
    case 'tier':[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f*1.005,.22,.17,i*.07));hiss(500,6000,.45,.1);break;
    case 'crash':hiss(3800,90,.6,.6);tone('sine',150,34,.55,.6);tone('sawtooth',320,60,.25,.14);break;
    case 'gem':{const n=performance.now();gemK=n-gemT<900?Math.min(gemK+1,9):0;gemT=n;const f=784*Math.pow(2,[0,2,4,7,9,12,14,16,19,21][gemK]/12);tone('triangle',f,f*1.004,.16,.13);tone('sine',f*2,f*2,.1,.05,.03);break}
    case 'can':tone('sawtooth',82,165,.7,.12);tone('triangle',330,494,.35,.13);tone('triangle',494,659,.4,.13,.18);break;
    case 'click':tone('sine',620,760,.06,.12);break;
    case 'count':tone('sine',523,523,.09,.18);break;
    case 'go':tone('sine',784,784,.2,.2);break;
    case 'coin':tone('triangle',988,988,.09,.16);tone('triangle',1319,1319,.22,.16,.08);break;
  }}catch(e){}
}

/* ==================== 6 bis. musique ====================
   Thème original en mi mineur, 126 à la minute, calculé une fois par l'appareil (aucun fichier à télécharger) en cinq pistes qui bouclent
   ensemble : fond (basse et nappe), rythme, arpège, chant, roulement. Le jeu ne fait ensuite que doser les pistes selon le moment.
   Les cristaux tintent dans la même gamme. Une mesure dure exactement 84 000 échantillons à 44 100 Hz : les boucles tombent juste. */
const SR=44100,BAR=84000/SR,BEAT=BAR/4;
const HARM=[[40,[52,59,64,67]],[36,[52,60,64,67]],[43,[50,59,62,67]],[38,[50,57,62,66]],[40,[52,59,64,67]],[36,[52,60,64,67]],[45,[52,57,60,64]],[35,[51,54,59,66]]]; /* basse et accord de chaque mesure */
/* chant : [note, durée en temps], 0 = silence ; seize mesures */
const CHANT=[
  71,1.5,76,.5,74,1,71,1, 67,1.5,69,.5,72,1,71,1, 74,1.5,79,.5,78,1,74,1, 69,1,74,1,78,1,76,1,
  76,1.5,79,.5,83,1.5,81,.5, 79,1,76,1,72,1,76,1, 81,1.5,79,.5,76,1,72,1, 75,2,78,1,71,1,
  76,.5,0,.5,76,.5,79,.5,78,.5,76,.5,71,1, 72,.5,0,.5,72,.5,76,.5,74,.5,72,.5,67,1, 71,.5,0,.5,71,.5,74,.5,79,1,78,.5,74,.5, 81,1,78,1,74,1,69,1,
  83,1.5,81,.5,79,1,76,1, 76,1.5,74,.5,72,1,67,1, 72,.5,74,.5,76,.5,79,.5,81,2, 78,1,75,1,71,2];
const hz=n=>440*Math.pow(2,(n-69)/12);
function stem(bars,ch,make){ /* calcule une piste ; ce qui résonne après la fin est reversé au début : la boucle ne s'entend pas */
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,n=bars*84000,x=new O(ch,n+SR*2,SR);make(x);
  return new Promise((ok,no)=>{x.oncomplete=e=>ok(e.renderedBuffer);const p=x.startRendering();if(p&&p.catch)p.catch(no)}).then(b=>{const o=x.createBuffer(ch,n,SR);for(let c=0;c<ch;c++){const s=b.getChannelData(c),d=o.getChannelData(c);d.set(s.subarray(0,n));for(let i=0;i<SR*2;i++)d[i]+=s[n+i]}return o});
}
/* outils des pistes : x contexte, to sortie */
function onde(x,to,type,f,t,d,v,o){ /* o : a attaque, r chute, det désaccord, q filtre [départ, fin, durée], pan */
  o=o||{};const s=x.createOscillator(),g=x.createGain();s.type=type;s.frequency.value=f;s.detune.value=o.det||0;let n=s;
  if(o.q){const b=x.createBiquadFilter();b.type='lowpass';b.Q.value=o.res||1;b.frequency.setValueAtTime(o.q[0],t);b.frequency.exponentialRampToValueAtTime(o.q[1],t+o.q[2]);n.connect(b);n=b}
  const a=o.a||.004,r=o.r||.05;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,Math.max(t+a,t+d-r));g.gain.linearRampToValueAtTime(0,t+d+r);n.connect(g);n=g;
  if(o.pan&&x.createStereoPanner){const p=x.createStereoPanner();p.pan.value=o.pan;n.connect(p);n=p}
  n.connect(to);s.start(t);s.stop(t+d+r+.02);return s;
}
function bruit(x,to,type,f,t,d,v,q){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();if(!x.bb){x.bb=x.createBuffer(1,SR,SR);const w=x.bb.getChannelData(0),r=rng(4242);for(let i=0;i<SR;i++)w[i]=r()*2-1}s.buffer=x.bb;b.type=type;b.frequency.value=f;b.Q.value=q||.8;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b);b.connect(g);g.connect(to);s.start(t,(t*7.3)%.5);s.stop(t+d+.01)}
function frappe(x,to,f0,f1,t,d,v){const s=x.createOscillator(),g=x.createGain();s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(f1,t+d*.35);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(g);g.connect(to);s.start(t);s.stop(t+d+.01)}
function echo(x,to,t,fb,v){const i=x.createGain(),d=x.createDelay(2),g=x.createGain(),w=x.createGain(),f=x.createBiquadFilter();d.delayTime.value=t;g.gain.value=fb;w.gain.value=v;f.type='lowpass';f.frequency.value=3200;i.connect(to);i.connect(d);d.connect(f);f.connect(g);g.connect(d);f.connect(w);w.connect(to);return i}
const PISTES={
  fond:()=>stem(8,2,x=>{
    const p=x.createGain();p.connect(x.destination); /* la grosse caisse « creuse » le fond à chaque temps */
    for(let i=0;i<32;i++){const t=i*BEAT;p.gain.setValueAtTime(.42,t);p.gain.linearRampToValueAtTime(1,t+BEAT*.62)}
    HARM.forEach(([b,c],m)=>{const t=m*BAR;
      for(let i=0;i<16;i++){if(i%4===0&&i)continue;const up=i%4===2,k=b+(up?12:0),s=t+i*BEAT/4;if(i%4===3&&m%2===0&&i<12)continue;onde(x,p,'sawtooth',hz(k),s,BEAT*.2,.2,{q:[1500,260,.16],res:4});onde(x,p,'square',hz(k-(k>47?12:0)),s,BEAT*.2,.13,{q:[600,200,.18]})}
      c.forEach((n,i)=>{for(const d of[-7,8])onde(x,p,'sawtooth',hz(n),t,BAR-.05,.034,{a:.12,r:.16,det:d,q:[700,1500,BAR*.8],pan:(d>0?1:-1)*(.35+i*.12)})});
      onde(x,p,'sine',hz(b<40?b+12:b),t,BAR-.04,.1,{a:.02});
    });
  }),
  rythme:()=>stem(4,1,x=>{const o=x.destination;
    for(let b=0;b<16;b++){const t=b*BEAT;frappe(x,o,170,46,t,.3,.72);bruit(x,o,'highpass',3000,t,.012,.18);
      if(b%2){for(const d of[0,.011,.023])bruit(x,o,'bandpass',1500,t+d,.05,.3,.9);bruit(x,o,'bandpass',1900,t+.03,.17,.34,.7)}
      for(let i=0;i<4;i++)bruit(x,o,'highpass',8200,t+i*BEAT/4,i===2?.1:.032,i===2?.17:i?.075:.05)}
    [[13.5,150],[14,130],[14.25,130],[14.5,110],[15,96],[15.5,82],[15.75,82]].forEach(([b,f])=>frappe(x,o,f*1.7,f,b*BEAT,.22,.34));
  }),
  arpege:()=>stem(8,2,x=>{
    const e=echo(x,x.destination,BEAT*.75,.42,.38),P=[0,2,1,3,2,4,3,1,5,3,4,2,3,1,2,0];
    HARM.forEach(([,c],m)=>{const l=[...c.slice(1).map(n=>n+12),...c.slice(1).map(n=>n+24)];for(let i=0;i<16;i++){const n=l[P[i]],t=m*BAR+i*BEAT/4,v=i%4===0?.13:.09;onde(x,e,'square',hz(n),t,BEAT*.16,v*.6,{q:[3600,500,.13],res:3,pan:i&1?.5:-.5,r:.04});onde(x,e,'triangle',hz(n),t,BEAT*.18,v,{pan:i&1?.5:-.5,r:.05})}});
  }),
  chant:()=>stem(16,1,x=>{
    const e=echo(x,x.destination,BEAT*1.5,.34,.32);let t=0;
    for(let i=0;i<CHANT.length;i+=2){const n=CHANT[i],d=CHANT[i+1]*BEAT;if(n){const L=[onde(x,e,'sawtooth',hz(n),t,d*.86,.1,{a:.012,r:.06,det:-6,q:[1100,2900,.09]}),onde(x,e,'sawtooth',hz(n),t,d*.86,.1,{a:.012,r:.06,det:6,q:[1100,2900,.09]}),onde(x,e,'triangle',hz(n-12),t,d*.86,.12,{a:.01,r:.06})];
      if(d>BEAT*.9){const l=x.createOscillator(),g=x.createGain();l.frequency.value=5.4;g.gain.setValueAtTime(0,t+.18);g.gain.linearRampToValueAtTime(13,t+.4);l.connect(g);for(const s of L)g.connect(s.detune);l.start(t);l.stop(t+d+.1)}}t+=d}
  }),
  roulement:()=>stem(2,1,x=>{const o=x.destination;
    for(let i=0;i<32;i++){const t=i*BEAT/4,a=[1,.45,.6,.9,.45,.6,.95,.5][i%8];frappe(x,o,i%8===6?190:150,i%8===6?104:82,t,.17,.3*a);bruit(x,o,'highpass',6500,t,.03,.1*a);if(i>=24)bruit(x,o,'bandpass',1800,t,.07,.05+.03*(i-24))}
    for(let i=0;i<16;i++)onde(x,o,'sawtooth',hz(28+(i%8===7?1:0)),i*BEAT/2,BEAT*.3,.16,{q:[900,160,.2],res:5});
  })
};
/* dosage : [fond, rythme, arpège, chant, roulement, ouverture du filtre en hertz, temps de passage] */
const MIX={
  accueil:[.9,.4,.85,0,0,6500,.5],course:[1,.95,.6,0,0,16000,.25],plein:[1,1,.55,.95,0,16000,.4],
  approche:[.9,.35,.9,0,.45,900,.7],gorge:[1,1,.85,0,.95,16000,.08],pause:[.8,.25,.6,0,0,2200,.25],choc:[.7,0,.2,0,0,700,.1]
};
const NOMS=Object.keys(PISTES);
const music={buf:null,wait:false,src:null,t0:0,g:[],out:null,f:null,key:'',vol:-1,
  /* fond et arpège d'abord : la musique commence dès qu'ils sont prêts, les autres pistes la rejoignent en mesure */
  load(){if(this.buf||this.wait||!pref.mus||!(window.OfflineAudioContext||window.webkitOfflineAudioContext))return;this.wait=true;const B=[];
    [0,2,1,3,4].reduce((p,i)=>p.then(()=>PISTES[NOMS[i]]()).then(b=>{B[i]=b;if(B[0]&&B[2])this.buf=B;return new Promise(r=>setTimeout(r,20))}),Promise.resolve()).catch(e=>console.error(e))},
  /* toutes les pistes partent ensemble, sur le premier temps */
  play(){
    if(!this.buf||!ac||ac.state!=='running'||!pref.mus)return;this.stop(.05);
    if(!this.out){this.out=ac.createGain();this.out.gain.value=0;this.f=ac.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=2600;const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=3.5;c.attack.value=.006;c.release.value=.18;this.f.connect(c);c.connect(this.out);this.out.connect(ac.destination);this.vol=-1}
    this.t0=ac.currentTime+.06;this.g=[];this.key='';this.src=[];this.join();
  },
  join(){for(let i=0;i<NOMS.length;i++){const b=this.buf[i];if(!b||this.src[i])continue;
    const T=Math.max(this.t0,ac.currentTime+.05),s=ac.createBufferSource(),g=ac.createGain();g.gain.value=0;s.buffer=b;s.loop=true;s.connect(g);g.connect(this.f);s.start(T,(T-this.t0)%b.duration);this.g[i]=g;this.src[i]=s;this.key=''}},
  stop(t){if(!this.src)return;const T=ac.currentTime;this.src.forEach((s,i)=>{const g=this.g[i].gain;g.cancelScheduledValues(T);g.setTargetAtTime(0,T,(t||.1)/3);try{s.stop(T+(t||.1)*2)}catch(e){}});this.src=null;this.nb=0;this.key=''},
  mood(){
    if(phase==='crash')return'choc';if(phase==='pause')return'pause';if(phase==='count')return'course';if(phase!=='play')return'accueil';
    const K=G.w&&canNear(G);if(K)return G.d<K.Z0-G.v*.25?'approche':'gorge';return G.n||G.t>14?'plein':'course';
  },
  tick(){
    if(!pref.mus){if(this.src)this.stop(.2);return}if(!this.buf){this.load();return}if(!ac||ac.state!=='running')return;
    if(!this.src){this.play();if(!this.src)return}else if(this.nb!==NOMS.length)this.join();this.nb=this.src.filter(Boolean).length;
    if(this.vol!==pref.mus){this.vol=pref.mus;this.out.gain.setTargetAtTime(pref.mus*pref.mus*.72,ac.currentTime,.05)}
    const k=this.mood();if(k===this.key)return;this.key=k;const M=MIX[k],T=ac.currentTime;
    this.g.forEach((g,i)=>g.gain.setTargetAtTime(M[i],T,M[6]));this.f.frequency.setTargetAtTime(M[5],T,M[6]);
  }
};

/* ==================== 7. écrans ====================
   phase : title, play, count (compte à rebours), pause, crash (instant du choc), over */
let phase='title',G=run(true),root=null,hud=null,scr=null,wait=0,cnt=0,won=null,cont=false;
const $=(q,e)=>(e||root).querySelector(q);
const btn=(x,t,c,d)=>`<button class="cub-b ${c||''}" data-act="g" data-x="${x}" ${d?'disabled':''}>${t}</button>`;
const tog=(x,t,on,d)=>`<button data-act="g" data-x="${x}" aria-pressed="${!!on}"><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${t}</button>`;
let msg='';const note=()=>msg?`<p class="cub-msg" role="status">${msg}</p>`:'';
const credits=n=>`${n} crédit${n>1?'s':''}`;
function buildDom(){
  root=document.createElement('div');root.className='cub';
  root.innerHTML=`<canvas class="cub-cv" role="img" aria-label="Couloir de cubes en 3D"></canvas>
<div class="cub-hud" hidden><div class="cub-sc"><b id="cub-s">0</b><small>Record <span id="cub-r">0</span></small></div><div class="cub-tier" id="cub-t"></div><button class="cub-p" data-act="g" data-x="pause" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 5.500v13M15.500 5.500v13"/></svg></button></div>
<div class="cub-toast" id="cub-toast" aria-live="polite"></div><div class="cub-scr" id="cub-scr"></div>`;
  cv=$('.cub-cv');hud=$('.cub-hud');scr=$('#cub-scr');
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
  cv.addEventListener('webglcontextrestored',()=>{lost=false;try{initGL()}catch(e){}});
  bindTouch();
}
const back='<button class="cub-x" data-act="g" data-x="title" aria-label="Retour"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>';
const WORLDS=[['1','Monde ouvert'],['0','Couloir']];
const SCREENS={
  title:()=>`<button class="cub-x" data-act="home" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="cub-home"><h2>CUBE<br>RACER</h2><p class="cub-foot">${best()?`Record <b>${nf(best())}</b> · `:''}${credits(pref.cr)}</p>
    <div class="cub-col">${seg('w',WORLDS)}${btn('play','Play','pri')}${btn('help','Help')}${btn('scores','Hiscores')}${btn('settings','Settings')}<div class="cub-tg">${tog('tg-ls','Paysage',pref.ls,'<rect x="2.500" y="6.500" width="19" height="11" rx="2.500"/><path d="M18 10.500v3"/>')}${tog('tg-tilt','Inclinaison',pref.ctl==='incliner','<rect x="3.500" y="8" width="17" height="9" rx="2" transform="rotate(-18 12 12.500)"/><path d="M4 4.500a11 11 0 0 1 5-2M20 20.500a11 11 0 0 1-5 2"/>')}</div>${note()}</div></div>`,
  help:()=>`${back}<div class="cub-card"><h3>Help</h3><ul>
    <li><b>But :</b> avancez le plus loin possible sans toucher un cube. Un point par mètre.</li>
    <li><b>Diriger :</b> ${{cotes:'gardez le doigt posé à gauche ou à droite de l’écran.',glisser:'glissez le doigt, le vaisseau suit.',incliner:'penchez le téléphone comme un volant.'}[pref.ctl]} Le choix se fait dans Settings.</li>
    <li><b>Paysage :</b> l’image se couche d’elle-même : tournez le téléphone vers la gauche. Avec l’inclinaison, verrouillez la rotation de l’écran pour qu’il ne bascule pas en pleine course.</li>
    <li><b>Au clavier :</b> flèches gauche et droite, P pour la pause, Entrée pour jouer.</li>
    <li><b>Monde ouvert :</b> aucun bord, allez où vous voulez. Chaque cristal rapporte ${TUNE.gem} points. <b>Couloir :</b> deux bords, un seul chemin.</li>
    <li><b>Entonnoirs :</b> dans le monde ouvert, dès le palier 2 et environ une étape sur deux, un mur géant barre l’horizon. Visez l’ouverture entre les deux balises, puis suivez le couloir jusqu’à la sortie.</li>
    <li><b>Speed Up :</b> à chaque palier, la vitesse monte en douceur et de nouveaux motifs apparaissent. Un passage reste toujours libre.</li>
    <li><b>Crédits :</b> +1 par course, +2 dès 1 000 points ou pour un record. ${TUNE.cost} crédits permettent de reprendre au début du dernier palier.</li></ul></div>`,
  scores:()=>`${back}<div class="cub-card"><h3>Hiscores</h3>${seg('w',WORLDS)}${hiList().length?`<ol class="cub-hi">${hiList().map(h=>`<li class="${h.id===G.id&&phase==='over'?'me':''}"><b>${nf(h.s)}</b><span>palier ${h.n+1}${h.c?` · ${h.c} reprise${h.c>1?'s':''}`:''}</span><time>${new Date(h.id).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</time></li>`).join('')}</ol>`:'<p>Aucun score pour l’instant.</p>'}</div>`,
  settings:()=>`${back}<div class="cub-card"><h3>Settings</h3>
    <label class="cub-f">Musique <output>${Math.round(pref.mus*100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(pref.mus*100)}" data-set="mus"></label>
    <label class="cub-f">Effets <output>${Math.round(pref.vol*100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(pref.vol*100)}" data-set="vol"></label>
    <label class="cub-f">Sensibilité <output>${Math.round(pref.sens*100)} %</output><input type="range" min="75" max="160" step="5" value="${Math.round(pref.sens*100)}" data-set="sens"></label>
    <div class="cub-f">Commandes ${seg('ctl',[['cotes','Côtés'],['glisser','Glisser'],['incliner','Incliner']])}${note()}</div>
    ${pref.ctl==='incliner'?`<div class="cub-f">Position neutre ${btn('center',pref.g0?'Remettre à plat':'Régler sur la position actuelle')}</div>`:''}
    <div class="cub-f">Affichage ${seg('ls',[['0','Automatique'],['1','Paysage']])}</div>
    <div class="cub-f">Qualité ${seg('q',[['basse','Basse'],['moyenne','Moyenne'],['haute','Haute']])}</div></div>`,
  pause:()=>`<div class="cub-card mid"><h3>Pause</h3><div class="cub-col">${btn('resume','Reprendre','pri')}${btn('settings','Settings')}${btn('quit','Quitter la course')}</div></div>`,
  over:()=>`<div class="cub-card mid"><h3 class="oh">Oh no !</h3><div class="cub-big">${nf(pts(G))}</div>
    <p>${won.rec?'<b>Nouveau record</b>':`Record ${nf(best())}`} · palier ${G.n+1}${G.b?` · ${G.b/TUNE.gem} cristaux`.replace(' 1 cristaux',' 1 cristal'):''}</p>
    <p class="cub-cr"><b>+${won.cr}</b> crédit${won.cr>1?'s':''} <span>Solde : ${pref.cr}</span></p>
    <div class="cub-col">${btn('restart','Recommencer','pri')}${btn('continue','Continuer','',!G.n)}${btn('share','Partager')}${btn('title','Accueil','txt')}</div>
    ${G.n?'':'<p class="cub-n">Continuer est possible dès le palier 2.</p>'}</div>`,
  buy:()=>pref.cr>=TUNE.cost
    ?`<div class="cub-card mid"><h3>Continuer ?</h3><p>Dépenser <b>${TUNE.cost} crédits</b> sur ${pref.cr} pour reprendre au début du palier ${G.n+1}, à ${nf(tierAt(G.n)+G.b)} points.</p><div class="cub-col">${btn('pay',`Reprendre · ${TUNE.cost} crédits`,'pri')}${btn('over','Annuler')}</div></div>`
    :`<div class="cub-card mid"><h3>Crédits insuffisants</h3><p>Il faut ${TUNE.cost} crédits pour reprendre, vous en avez ${pref.cr}.</p><div class="cub-col">${btn('refill',`Recharger + ${TUNE.refill} (gratuit, démo)`,'pri')}${btn('over','Annuler')}</div></div>`,
  no3d:()=>`<div class="cub-card mid"><h3>3D indisponible</h3><p>Ce navigateur n’affiche pas la 3D (WebGL). Essayez de le mettre à jour ou de fermer des onglets.</p><div class="cub-col"><button class="cub-b pri" data-act="home">Retour aux jeux</button></div></div>`
};
const seg=(k,l)=>`<span class="cub-seg">${l.map(([v,t])=>`<button data-act="g" data-x="set-${k}-${v}" aria-pressed="${String(pref[k])===v}">${t}</button>`).join('')}</span>`;
let shown='';
function show(n){shown=n;scr.innerHTML=n?SCREENS[n]():'';scr.hidden=!n;scr.dataset.n=n;hud.hidden=!(phase==='play'||phase==='count'||phase==='crash');scr.scrollTop=0}
let lastS=-1;
function hudUp(){const s=pts(G);if(s!==lastS){lastS=s;$('#cub-s').textContent=nf(s);$('#cub-r').textContent=nf(Math.max(best(),s))}}
function toast(a,b){const t=$('#cub-toast');t.innerHTML=`<b>${a}</b>${b?`<span>${b}</span>`:''}`;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
const tierLabel=()=>{$('#cub-t').textContent=`Palier ${G.n+1}`};

function setPhase(p){phase=p;wake(p==='play'||p==='count')}
/* l'écran ne doit pas s'éteindre pendant une course sans appui (inclinaison) */
let lock=null,want=false;
function wake(on){want=on;if(!navigator.wakeLock)return;if(on&&(!lock||lock.released))navigator.wakeLock.request('screen').then(l=>{lock=l;if(!want){l.release().catch(()=>{});lock=null}}).catch(()=>{});else if(!on&&lock){lock.release().catch(()=>{});lock=null}}
function start(){G=run(pref.w);Object.assign(fx,{bits:[],pal:0,palT:1,shake:0,cam:0,roll:0});acc=0;steer.clear();setPhase('play');cont=false;show('');tierLabel();lastS=-1;hudUp();if(!pref.seen){pref.seen=1;savePref();toast('C’est parti',{cotes:'Touchez à gauche ou à droite',glisser:'Glissez pour diriger',incliner:'Penchez le téléphone'}[pref.ctl])}}
function countdown(){steer.clear();setPhase('count');cnt=3;wait=.55;show('');tierLabel();lastS=-1;hudUp();toast('3');sound('count')}
function pause(){if(phase!=='play'&&phase!=='count')return;steer.clear();setPhase('pause');show('pause')}
function title(){G=run(pref.w);Object.assign(fx,{bits:[],pal:0,palT:1,shake:0});setPhase('title');show('title')}
/* fin de course : crédits, tableau des scores, record du site */
function over(){
  const s=pts(G),rec=s>best(),cr=TUNE.award(s,rec);won={rec,cr};pref.cr+=cr;keep(s,rec);setPhase('over');show('over');sound('coin');
}
/* score gardé au tableau et au record ; une course reprise garde le meilleur de ses scores */
function keep(s,rec){
  const old=hiList().find(h=>h.id===G.id),L=hiList().filter(h=>h.id!==G.id);L.push(old&&old.s>=s?old:{s,n:G.n,id:G.id,c:G.cont});L.sort((a,b)=>b.s-a.s);L.length=Math.min(L.length,10);
  if(pref.w){pref.wh=L;if(rec)pref.wb=s}else{pref.hi=L;if(rec)pref.best=s}savePref();
  if(CT.mark)CT.mark(s);
}
/* course quittée depuis la pause : le score compte, sans crédit */
function quit(){const s=pts(G);if(s>0&&!G.dead)keep(s,s>best());title()}
async function share(b){
  const t=`CUBE RACER : ${nf(pts(G))} points, palier ${G.n+1}${G.w?', monde ouvert':''}. Qui fait mieux ?${/^http/.test(location.protocol)?' '+location.href.split('#')[0]:''}`;let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;-webkit-user-select:text;user-select:text';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(_){}}
  b.textContent=ok?'Score copié':'Copie impossible';setTimeout(()=>{if(b.isConnected)b.textContent='Partager'},1800);
}

/* ==================== 8. commandes et boucle ==================== */
const steer={l:false,r:false,p:new Map(),to:null,x0:0,s0:0,
  clear(){this.l=this.r=false;this.p.clear();this.to=null},
  /* côtés : le dernier doigt posé l'emporte ; glisser : déplacement relatif du doigt */
  get(){
    if(this.l!==this.r)return this.l?-1:1;
    if(pref.ctl==='incliner')return tilt.get();
    if(this.to!==null)return{to:this.to};
    let s=0;if(pref.ctl==='cotes')for(const v of this.p.values())s=v;return s;
  }};
/* inclinaison : la gravité, ramenée dans le repère de l'image, dit de combien son bord droit est plus bas que le gauche. Le calcul passe par
   un vecteur et non par les angles bruts : il vaut téléphone à plat, debout ou couché, sans saut. zéro : zone morte ; plein : angle du braquage complet. */
const TILT={zero:1.5,plein:20,courbe:1.15};
const tilt={on:false,raw:0,at:-1e9,ask:false,
  read(e){
    if(e.beta===null||e.gamma===null||e.beta===undefined)return;
    const k=Math.PI/180,b=e.beta*k,g=e.gamma*k,ux=-Math.cos(b)*Math.sin(g),uy=Math.sin(b),o=window.orientation,s=typeof o==='number'?o:screen.orientation?screen.orientation.angle:0;
    const a=rot?90:(s+360)%360,x=a===90?-uy:a===270?uy:a===180?-ux:ux;
    tilt.raw=Math.asin(clamp(-x,-1,1))/k;tilt.at=performance.now();
  },
  get(){
    if(performance.now()-this.at>600)return 0;
    const t=this.raw-pref.g0,v=Math.min(1,Math.max(0,Math.abs(t)-TILT.zero)/(TILT.plein/pref.sens));return Math.sign(t)*Math.pow(v,TILT.courbe);
  },
  /* l'iPhone n'accorde l'accès aux mouvements qu'à la suite d'un appui, et le redemande après une fermeture : fin(vrai ou faux, message) */
  start(fin){
    if(this.on)return fin(true);if(this.ask)return;this.ask=true;
    const end=(ok,m)=>{this.ask=false;this.on=ok;if(!ok)window.removeEventListener('deviceorientation',this.read);fin(ok,m)};
    const D=window.DeviceOrientationEvent,listen=()=>{const t0=performance.now();this.at=-1e9;window.addEventListener('deviceorientation',this.read);
      const i=setInterval(()=>{if(this.at>0){clearInterval(i);end(true)}else if(performance.now()-t0>1200){clearInterval(i);end(false,'Aucun capteur d’inclinaison détecté sur cet appareil.')}},50)};
    if(!D)return end(false,'Ce navigateur ne donne pas accès à l’inclinaison.');
    if(typeof D.requestPermission!=='function')return listen();
    D.requestPermission().then(r=>r==='granted'?listen():end(false,'Accès aux mouvements refusé. Fermez complètement le navigateur, rouvrez le jeu, puis choisissez Autoriser.'),()=>end(false,'Accès aux mouvements impossible. Appuyez de nouveau sur Inclinaison.'));
  }};
/* choix de l'inclinaison, puis retour à l'écran affiché */
function tiltPick(){const n=shown;tilt.start((ok,m)=>{if(ok){pref.ctl='incliner';savePref()}msg=ok?'':m;if(shown===n)show(n)})}
/* avant une course : réveille le capteur si besoin ; sans lui, retour aux côtés */
function ready(go){if(pref.ctl!=='incliner'||tilt.on)return go();const n=shown;tilt.start((ok,m)=>{if(shown!==n)return;if(ok)go();else{pref.ctl='cotes';savePref();title();msg=m;show('title')}})}

/* position du doigt dans le repère de l'image, que celle-ci soit droite ou couchée */
const along1=e=>rot?e.clientY:e.clientX;
function bindTouch(){
  const side=e=>{const r=cv.getBoundingClientRect();return along1(e)-(rot?r.top:r.left)<(rot?r.height:r.width)/2?-1:1};
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();audio();if(phase!=='play'&&phase!=='count')return;
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    steer.p.delete(e.pointerId);steer.p.set(e.pointerId,side(e));
    if(pref.ctl==='glisser'){steer.x0=along1(e);steer.s0=G.x;steer.to=G.x}
  });
  cv.addEventListener('pointermove',e=>{
    if(!steer.p.has(e.pointerId))return;
    if(pref.ctl==='cotes')steer.p.set(e.pointerId,side(e));
    else steer.to=steer.s0+(along1(e)-steer.x0)/Math.min(VW,460)*13*pref.sens;if(!G.w&&steer.to!==null)steer.to=clamp(steer.to,-TUNE.half,TUNE.half);
  });
  const up=e=>{steer.p.delete(e.pointerId);if(!steer.p.size)steer.to=null};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  /* iPhone : ni loupe, ni menu Copier, ni défilement ; le son se débloque au relâchement */
  cv.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});cv.addEventListener('touchend',audio);
}
let raf=0,last=0,acc=0,slow=0,seen=0;
const alive=()=>CT.view==='game'&&CT.S&&CT.S.g==='cube';
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
/* L'iPhone arrondit l'heure des images à la milliseconde : 16, 17, 17, 16... On retient la cadence réelle de l'écran quand l'écart n'est qu'un arrondi. */
let per=0,odd=0;
function pace(d){if(!per||odd>5){per=d;odd=0;return d}if(Math.abs(d-per)<.0021){per+=(d-per)*.04;odd=0;return per}odd++;return d}
function frame(now){
  raf=0;if(!alive()){wake(false);music.stop(.3);fsLeave();return}raf=requestAnimationFrame(frame);
  const dt=pace(Math.min(.05,Math.max(0,(now-last)/1000)));last=now;if(document.hidden)return;
  /* finesse réduite d'elle-même si l'appareil ne suit pas */
  if(++seen>50){slow=slow?slow*.98+dt*.02:dt;if(seen>170&&slow>.0225&&cap>.45){cap*=.8;seen=0;slow=0;size()}}
  if(phase==='play'||phase==='title'){
    acc+=dt;const auto=phase==='title';
    while(acc>=STEP&&!G.dead){acc-=STEP;step(G,auto?pilot(G):steer.get(),auto?1:pref.ctl==='cotes'?pref.sens:1)}
    for(const e of EV){
      if(e[0]==='can'){if(!auto){toast('Entonnoir','Visez l’ouverture');sound('can')}}
      else if(e[0]==='tier'){fx.pal=G.n;fx.palT=0;if(!auto){toast('Speed Up',`Palier ${G.n+1}`);tierLabel();sound('tier')}}
      else if(e[0]==='gem'){if(!auto){spark(G,e[1]);sound('gem')}}
      else if(auto)title();
      else{burst(G);fx.shake=1;sound('crash');if(navigator.vibrate)try{navigator.vibrate(60)}catch(_){}setPhase('crash');wait=.95;steer.clear()}
    }
    EV.length=0;if(!auto)hudUp();
  }else if(phase==='count'){
    wait-=dt;if(wait<=0){cnt--;if(cnt>0){wait=.55;toast(String(cnt));sound('count')}else{setPhase('play');acc=0;toast('Go');sound('go')}}
  }else if(phase==='crash'){wait-=dt;if(wait<=0)over()}
  music.tick();
  const v=view(G);if(phase!=='pause')stepFx(dt,v);
  draw(v);
  const nuit=hour(fx.day).night>.2;if(nuit!==dark){dark=nuit;root.classList.toggle('cub-nuit',nuit)} /* textes clairs la nuit */
}
let dark=false;
/* Paysage : l'iPhone ne laisse pas une page verrouiller l'orientation. Si l'écran est resté debout, l'image est tournée d'un quart de tour ;
   s'il a pivoté de lui-même, elle reste droite. Android : vrai plein écran, orientation verrouillée. */
let rot=false,wide=null;
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsEnter(){
  const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||fsEl()||innerWidth>innerHeight)return;
  try{Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}
}
function fsLeave(){if(fsEl())try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function size(){
  const w=Math.max(1,CT.stage.clientWidth),h=Math.max(1,CT.stage.clientHeight);rot=!!(pref.ls&&h>w);VW=rot?h:w;VH=rot?w:h;
  root.classList.toggle('cub-rot',rot);root.classList.toggle('cub-ls',VW>VH&&VH<=560);root.style.width=rot?VW+'px':'';root.style.height=rot?VH+'px':'';root.style.setProperty('--ch',VH+'px');
  if(wide!==null&&wide!==VW>VH)pause();wide=VW>VH; /* l'écran vient de basculer : la course attend */DPR=Math.min(QUAL[pref.q].px,window.devicePixelRatio||1)*cap;
  const a=Math.max(1,Math.round(VW*DPR)),b=Math.max(1,Math.round(VH*DPR));if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
}
const from={}; /* écran d'où l'on a ouvert Settings, Help ou Hiscores */
function press(x,b){
  audio();if(x!=='share')sound('click');if(!/^(tg|set)-/.test(x))msg='';
  if(x==='play'||x==='restart'){if(pref.ls)fsEnter();ready(start)}
  else if(x==='tg-ls'||/^set-ls-/.test(x)){pref.ls=x==='tg-ls'?+!pref.ls:+x.slice(7);savePref();if(pref.ls)fsEnter();else fsLeave();size();show(shown)}
  else if(x==='set-ctl-incliner'||x==='tg-tilt'&&pref.ctl!=='incliner')tiltPick();
  else if(x==='tg-tilt'){pref.ctl='cotes';savePref();msg='';show(shown)}
  else if(/^set-w-/.test(x)){pref.w=+x.slice(6);savePref();if(shown==='title')title();else show(shown)}
  else if(x==='center'){pref.g0=pref.g0?0:clamp(Math.round(tilt.raw),-45,45);savePref();show('settings')}
  else if(x==='help'||x==='scores'||x==='settings'){from.s=shown;show(x)}
  else if(x==='title'){if(from.s&&(shown==='help'||shown==='scores'||shown==='settings')){const s=from.s;from.s='';show(s)}else title()}
  else if(x==='pause')pause();
  else if(x==='resume')ready(countdown);
  else if(x==='quit')quit();
  else if(x==='continue')show('buy');
  else if(x==='over')show('over');
  else if(x==='refill'){pref.cr+=TUNE.refill;savePref();sound('coin');show('buy')}
  else if(x==='pay'){if(pref.cr<TUNE.cost||!G.dead)return;pref.cr-=TUNE.cost;savePref();revive(G);Object.assign(fx,{bits:[],shake:0,cam:0,roll:0,pal:G.n,palT:1});countdown()}
  else if(x==='share')share(b);
  else if(/^set-/.test(x)){const [,k,v]=x.split('-');pref[k]=v;msg='';savePref();if(k==='q'){cap=1;seen=0;slow=0;size()}const y=scr.scrollTop;show('settings');scr.scrollTop=y}
}

/* ==================== 9. fiche du jeu ==================== */
const spec={
  name:'Cube Racer',alias:'Course sans fin en 3D',fam:'arcade',ord:5,pal:'slate',noun:'partie',levels:[['std','Classique']],
  direct:true,still:true, /* pas de fiche ni de partie enregistrée : le jeu a son propre accueil */
  rule:'Filez entre les cubes, dans un monde sans bord ou dans le couloir.',
  rules:'<ul><li>Voir l’écran Help du jeu.</li></ul>',
  vignette:`<defs><linearGradient id="v-cube-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b9c6e2"/><stop offset=".5" stop-color="#f4f6fb"/><stop offset="1" stop-color="#d9e0ee"/></linearGradient></defs>
<rect width="96" height="96" fill="url(#v-cube-s)"/><path d="M48 42 4 96M48 42 26 96M48 42v54M48 42l22 54M48 42l44 54M22 60h52M8 76h80" stroke="#a9b6d2" stroke-width=".8" opacity=".7"/>
<g opacity=".55"><path d="M33 38h7v8h-7z" fill="#8fa5ee"/><path d="M58 37h7v9h-7z" fill="#b09aee"/><path d="M47 36h5v6h-5z" fill="#a5b2ee"/></g>
<path d="M12 45h17v18H12z" fill="#4c74ea"/><path d="M12 45l5-5h15l-3 5z" fill="#86a4fb"/><path d="M29 45l3-5v17l-3 6z" fill="#3354bd"/>
<path d="M65 46h20v21H65z" fill="#8556ea"/><path d="M65 46l-3-6h17l6 6z" fill="#b795fb"/><path d="M65 46l-3-6v18l3 9z" fill="#6238bd"/>
<path d="M-6 66h23v25H-6z" fill="#7a4fe6"/><path d="M-6 66l8-7h20l-5 7z" fill="#ad8cfa"/><path d="M17 66l5-7v24l-5 8z" fill="#5a33b4"/>
<path d="M50 60 37 88l13-6 13 6z" fill="#1f2450" opacity=".22" transform="translate(3 3)"/><path d="M50 58 36 86l14-7z" fill="#ff8069"/><path d="M50 58l14 28-14-7z" fill="#e65447"/>`,
  glyph:'<path d="M24 26 14 43l10-4 10 4z" fill="#fff"/><path d="M5 10h13v13H5zM30 10h13v13H30z" fill="#fff" opacity=".75"/>',
  setup(ct){
    CT=ct;
    ct.css(`#app.gm-cube{color-scheme:light;--sl:0%;--sc1:#c9d3e6;--sc2:#e6ebf4;--ink:#1f2547}
#app.gm-cube .game{inset:0!important}
.gm-cube .gbar,.gm-cube .tools{display:none}
.gm-cube .stage{padding:0;display:block}
.gm-cube #board{position:absolute;inset:0;touch-action:auto}
.cub{position:absolute;inset:0;overflow:hidden;color:#1f2547;font-family:Outfit,system-ui,sans-serif;--pt:max(14px,env(safe-area-inset-top,0px),var(--mt,0px));--pl:max(16px,env(safe-area-inset-left,0px));--pr:max(16px,env(safe-area-inset-right,0px));--pb:max(16px,env(safe-area-inset-bottom,0px))}
.cub-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.cub-hud{position:absolute;inset:0;pointer-events:none}.cub-hud[hidden],.cub-scr[hidden]{display:none}
.cub-sc{position:absolute;left:var(--pl);top:var(--pt);display:grid;line-height:1}
.cub-sc b{font-size:40px;font-weight:600;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.cub-sc small{font-size:14px;font-weight:500;color:#4c557d;margin-top:5px;font-variant-numeric:tabular-nums}
.cub-tier{position:absolute;top:calc(var(--pt) + 12px);right:calc(var(--pr) + 58px);font-size:15px;font-weight:500;color:#4c557d}
.cub-p,.cub-x{width:46px;height:46px;border-radius:15px;background:rgba(255,255,255,.72);display:grid;place-items:center}
.cub-p{position:absolute;right:var(--pr);top:var(--pt);pointer-events:auto}
.cub-p svg,.cub-x svg{width:24px;height:24px;fill:none;stroke:#1f2547;stroke-width:2.600;stroke-linecap:round;stroke-linejoin:round}
.cub-x{position:absolute;left:var(--pl);top:var(--pt);z-index:2}
.cub-toast{position:absolute;left:0;right:0;top:27%;display:grid;justify-items:center;gap:2px;text-align:center;pointer-events:none;opacity:0}
.cub-toast b{font-size:50px;font-weight:600;letter-spacing:-.02em;line-height:1;color:#4a3bd0}
.cub-toast span{font-size:18px;font-weight:500;color:#3a4270}
.cub-toast.on{animation:cubt 1.45s ease both}
@keyframes cubt{0%{opacity:0;transform:scale(.72)}14%{opacity:1;transform:scale(1.05)}24%{transform:scale(1)}72%{opacity:1}100%{opacity:0;transform:scale(1.08)}}
.cub-scr{position:absolute;inset:0;display:grid;place-items:center;overflow-y:auto;padding:calc(var(--pt) + 58px) var(--pr) var(--pb) var(--pl);background:linear-gradient(rgba(233,238,247,.62),rgba(233,238,247,.34));touch-action:pan-y}
.cub-scr[data-n=title]{place-items:start center;padding-top:max(calc(var(--pt) + 56px),11vh);background:linear-gradient(rgba(235,240,248,.78),rgba(235,240,248,.12) 75%)}
.cub-scr[data-n=pause],.cub-scr[data-n=over],.cub-scr[data-n=buy],.cub-scr[data-n=no3d]{padding-top:var(--pt)}
.cub-home{width:min(300px,100%);display:grid;gap:22px;justify-items:center;text-align:center}
.cub-home h2{margin:0;font-size:66px;line-height:.9;font-weight:600;letter-spacing:-.03em;color:#1f2547}
.cub-col{display:grid;gap:10px;width:100%}
.cub-b{min-height:52px;border-radius:16px;background:rgba(255,255,255,.86);font-size:18px;font-weight:500;padding:8px 14px;color:#1f2547}
.cub-b.pri{background:#4a3bd0;color:#fff;font-weight:600}.cub-b.txt{background:none;min-height:44px;color:#4c557d}
.cub-b:active{transform:scale(.98)}.cub-b:disabled{opacity:.42}
.cub-foot{margin:0;font-size:15px;color:#3a4270}
.cub-card{width:min(400px,100%);background:rgba(255,255,255,.93);border-radius:24px;padding:22px 20px;display:grid;gap:14px}
.cub-card.mid{width:min(340px,100%);text-align:center}
.cub-card h3{margin:0;font-size:30px;font-weight:600;letter-spacing:-.02em;line-height:1.1}
.cub-card h3.oh{font-size:42px;color:#d8483c}
.cub-card p{margin:0;font-size:16px;line-height:1.4;color:#3a4270}
.cub-card ul{margin:0;padding:0;list-style:none;display:grid;gap:11px;font-size:16px;line-height:1.4;color:#3a4270}.cub-card ul b{color:#1f2547}
.cub-big{font-size:68px;line-height:.95;font-weight:600;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.cub-cr b{color:#4a3bd0;font-size:20px}.cub-cr span{margin-left:8px;color:#5a638a}
.cub-n{font-size:14px!important}
.cub-hi{margin:0;padding:0;list-style:none;display:grid;counter-reset:h}
.cub-hi li{counter-increment:h;display:grid;grid-template-columns:26px 74px 1fr auto;align-items:baseline;gap:6px;padding:9px 4px;border-top:1px solid #e2e6f1;font-size:15px;color:#4c557d}
.cub-hi li:first-child{border:0}.cub-hi li::before{content:counter(h)}.cub-hi b{font-size:19px;font-weight:600;color:#1f2547;font-variant-numeric:tabular-nums}.cub-hi .me b{color:#4a3bd0}
.cub-f{display:grid;grid-template-columns:1fr auto;gap:8px;font-size:16px;font-weight:500}
.cub-f output{color:#4c557d;font-variant-numeric:tabular-nums}.cub-f input{grid-column:1/-1;width:100%;height:32px;margin:0;accent-color:#4a3bd0;touch-action:pan-x}
.cub-seg{grid-column:1/-1;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:#e4e8f3;border-radius:14px;padding:4px;gap:2px}
.cub-seg button{min-height:42px;border-radius:11px;font-size:15px;font-weight:500}.cub-seg button[aria-pressed=true]{background:#fff;font-weight:600}
.cub-tg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cub-tg button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:48px;border-radius:16px;background:rgba(255,255,255,.86);font-size:16px;font-weight:500;color:#3a4270}
.cub-tg svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.cub-tg button[aria-pressed=true]{background:#dcd8fb;color:#3a2db8;font-weight:600;box-shadow:inset 0 0 0 2px #4a3bd0}
.cub-msg{grid-column:1/-1;margin:0;font-size:15px;line-height:1.35;color:#a32f25;text-align:center;font-weight:500}.cub-f .cub-b{grid-column:1/-1;min-height:46px;font-size:15px;background:#e4e8f3}
/* la nuit */
.cub-sc b,.cub-sc small,.cub-tier,.cub-toast b,.cub-toast span,.cub-home h2,.cub-foot{transition:color .9s}
.cub-nuit .cub-sc b,.cub-nuit .cub-home h2,.cub-nuit .cub-toast b{color:#fff}.cub-nuit .cub-sc small,.cub-nuit .cub-tier,.cub-nuit .cub-foot,.cub-nuit .cub-toast span{color:#d3dbfa}
.cub-nuit .cub-scr{background:linear-gradient(rgba(10,14,48,.5),rgba(10,14,48,.18))}
.cub-home .cub-seg{background:rgba(255,255,255,.6)}.cub-home .cub-seg button{min-height:44px;font-size:16px;color:#1f2547}.cub-nuit .cub-home .cub-seg button[aria-pressed=false]{color:#fff}.cub-nuit .cub-home .cub-seg{background:rgba(255,255,255,.24)}
/* image couchée : la gauche de l'image est en haut de l'écran */
.cub-rot{inset:0 auto auto 0;transform-origin:0 0;transform:translateX(var(--ch)) rotate(90deg);--pl:max(16px,env(safe-area-inset-top,0px),var(--mt,0px));--pr:max(16px,env(safe-area-inset-bottom,0px));--pt:max(14px,env(safe-area-inset-right,0px));--pb:max(16px,env(safe-area-inset-left,0px))}
.cub-rot .cub-scr{touch-action:manipulation}.cub-rot .cub-f input{touch-action:none}
.cub-ls .cub-scr[data-n=title]{place-items:center;padding-top:var(--pt)}
.cub-ls .cub-home{grid-template-columns:auto 250px;width:auto;align-items:center;gap:20px 56px;text-align:left}
.cub-ls .cub-home .cub-col{gap:8px}
.cub-ls .cub-home .cub-b{min-height:46px}
.cub-ls .cub-home .cub-col{grid-row:1/3;grid-column:2}
.cub-ls .cub-home h2{align-self:end}
.cub-ls .cub-foot{align-self:start}
.cub-ls .cub-card.mid{width:min(560px,100%);padding:16px 20px;gap:8px}
.cub-ls .cub-card.mid .cub-col{grid-template-columns:1fr 1fr}
.cub-ls .cub-big{font-size:52px}
.cub-ls .cub-scr{padding-left:calc(var(--pl) + 54px);padding-top:var(--pt)}
.cub-ls .cub-toast{top:20%}
.cub-ls .cub-tg{gap:8px}.cub-ls .cub-tg button{min-height:42px;font-size:15px}.cub-ls .cub-card{width:min(560px,100%)}
@media(prefers-reduced-motion:reduce){.cub-toast.on{animation-name:cubr}@keyframes cubr{0%,80%{opacity:1}100%{opacity:0}}}`);
    document.addEventListener('keyup',e=>{const k=KEYS[e.key];if(k)steer[k]=false});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){if(alive())pause();if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}else if(ac&&alive())ac.resume().catch(()=>{})}); /* pas de musique page cachée */
    /* l'iPhone n'autorise le son qu'au moment d'un appui : celui qui ouvre le jeu compte, la musique part donc dès l'accueil */
    for(const n of['click','touchend'])document.addEventListener(n,e=>{if(alive()||e.target.closest&&e.target.closest('[data-act=open][data-g=cube]')){audio();music.load()}},true);
    window.addEventListener('blur',()=>{if(alive())pause()});
  },
  gen:()=>({}),
  init:()=>({st:{}}),
  score:()=>pts(G),
  render(S){
    if(!root)buildDom();
    if(root.parentNode!==CT.board){CT.board.className='';CT.board.replaceChildren(root)}
    if(alive())kick();
  },
  fit(S){this.render(S);CT.board.removeAttribute('style');size()},
  resumed(){
    CT.sub('Classique');let ok=!!gl;
    if(!gl){try{ok=initGL()}catch(e){console.error(e);ok=false}}
    if(!ok){gl=null;setPhase('no3d');show('no3d');return}
    acc=0;seen=0;slow=0;title();kick();
  },
  tools:()=>'',
  act(S,x,b){press(x,b)},
  key(S,e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;const k=KEYS[e.key];
    if(k&&(phase==='play'||phase==='count')){e.preventDefault();audio();steer[k]=true}
    else if(e.key==='p'||e.key==='P'||e.key==='Escape'){if(phase==='pause')press('resume');else pause()}
    else if(e.key==='Enter'&&!(e.target&&e.target.closest&&e.target.closest('button'))){const x={title:'play',over:'restart',pause:'resume',buy:'pay'}[shown];if(x){e.preventDefault();press(x)}}
  }
};
const KEYS={ArrowLeft:'l',ArrowRight:'r',q:'l',Q:'l',a:'l',A:'l',d:'r',D:'r'};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.set;if(!k||!alive())return;pref[k]=+e.target.value/100;e.target.parentNode.querySelector('output').textContent=e.target.value+' %';savePref();if(k==='vol'||k==='mus')audio()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.set==='vol'&&alive()){audio();sound('tier')}});
(window.CTQ=window.CTQ||[]).push(['cube',spec]);
})();
