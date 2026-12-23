/* Casse-tête : Cube Racer (arcade), course sans fin en 3D.
   Aucune bibliothèque : WebGL, Web Audio et une couche HTML pour les écrans.

   Plan du fichier
     1. TUNE      : tous les réglages de difficulté
     2. PATTERNS  : motifs de cubes, un par entrée ; pour en ajouter un, copier une ligne
     3. parcours  : assemblage des motifs, palier par palier, avec un passage toujours libre
     4. partie    : déplacement, collisions, paliers, reprise
     5. rendu 3D  6. sons  7. écrans  8. commandes et boucle  9. fiche du jeu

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
  lateral:v=>8.6+.21*(v-15),                     /* vitesse latérale maximale, liée à la vitesse */
  grip:7,                                        /* vivacité : la vitesse latérale est atteinte en 1/grip seconde */
  hard:n=>Math.min(1,n/10),
  effort:.58,                                    /* part de la vitesse latérale exigée au plus par le passage libre */
  clear:n=>lerp(3.1,1.55,Math.min(1,n/10)),      /* rayon toujours libre autour du passage */
  rest:n=>lerp(.55,.32,Math.min(1,n/9)),         /* répit entre deux motifs, en secondes */
  calm:1.15,                                     /* zone dégagée au début d'un palier, en secondes */
  hitX:.72,hitZ:.78,                             /* collision : écart entre centres ; le contact visible est vers 0,95 */
  cost:10,refill:10,start:10,                    /* crédits : prix d'une reprise, recharge de démonstration, solde initial */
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

/* ==================== 4. partie ==================== */
const STEP=1/120; /* pas de calcul fixe, indépendant du nombre d'images par seconde */
const run=()=>({seed:1+(Math.random()*2e9|0),d:0,x:0,vx:0,v:TUNE.speed(0),n:0,t:0,safe:0,cont:0,id:Date.now(),dead:false});
const EV=[]; /* évènements pour l'affichage et le son */
const cubeX=(q,t)=>q.a?q.x+q.a*Math.sin(q.w*t+q.p):q.x;
/* un pas ; steer : -1 à 1 (côtés, clavier), ou {to} : position visée (glisser) */
function step(g,steer,sens){
  const top=TUNE.lateral(g.v)*sens;
  g.t+=STEP;g.v+=(TUNE.speed(g.n)-g.v)*Math.min(1,STEP*2.5);g.d+=g.v*STEP;
  if(typeof steer==='object')g.vx=clamp((steer.to-g.x)*16,-top*1.5,top*1.5);
  else g.vx+=clamp(steer*top-g.vx,-top*TUNE.grip*STEP,top*TUNE.grip*STEP);
  g.x+=g.vx*STEP;const m=TUNE.half-.5;if(Math.abs(g.x)>m){g.x=clamp(g.x,-m,m);g.vx=0}
  if(g.safe>0)g.safe-=STEP;
  if(g.d>=tierAt(g.n+1)){g.n++;EV.push(['tier',g.n])}
  if(g.safe<=0&&touched(g)){g.dead=true;EV.push(['crash'])}
}
function touched(g){
  const L=tier(g.seed,g.n).cubes;let l=0,h=L.length;while(l<h){const m=l+h>>1;if(L[m].z<g.d-TUNE.hitZ)l=m+1;else h=m}
  for(;l<L.length&&L[l].z<g.d+TUNE.hitZ;l++)if(Math.abs(cubeX(L[l],g.t)-g.x)<TUNE.hitX)return true;
  return false;
}
/* pilote automatique : suit le passage libre (écran d'accueil et essais) */
function pilot(g){const a=g.d+g.v*.13,to=along(tier(g.seed,tierOf(a)).path,a);return clamp((to-g.x)*2.2,-1,1)}
/* reprise au début du palier en cours */
function revive(g){Object.assign(g,{d:tierAt(g.n),x:0,vx:0,v:TUNE.speed(g.n),dead:false,safe:.6,cont:g.cont+1})}

/* ==================== 5. rendu 3D ==================== */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const QUAL={basse:{px:1,far:75,sh:0},moyenne:{px:1.6,far:100,sh:1},haute:{px:2.5,far:125,sh:1}};
/* teintes de chaque palier : deux couleurs de cubes, haut du ciel, horizon et brume, sol */
const PAL=[
  ['#4c7bf4','#8b5cf2','#c3cde2','#f2f5fa','#e3e8f1'],['#3a5fe0','#a65bee','#bcc5e0','#eff2fa','#dfe4f0'],['#2b8ce8','#6a55ea','#b9cbe0','#eef4f9','#dce5ee'],
  ['#6a48e2','#bd6ff3','#c4bfe0','#f3f0fa','#e4e0f0'],['#2a50c8','#7f3fd4','#aab4cd','#e6eaf3','#d3d9e7'],['#4634c0','#c36bf0','#b6add2','#eeeaf6','#ddd7ec']
].map(p=>p.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)));
const CORAL=[1,.42,.34];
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
const FS_CUBE=`precision highp float;uniform vec3 uC1,uC2,uK,uG;uniform float uF;varying vec3 vN;varying vec2 vU,vS;varying float vF,vY,vC;
void main(){
  vec3 b=vC>1.5?uK:mix(uC1,uC2,vC);
  float l=vN.y>.5?1.16:vN.z>.5?.93:vN.x<-.5?.8:vN.x>.5?.7:.84;
  vec2 e=min(vU,1.-vU)*vS;float d=min(e.x,e.y),w=.03+vF*.0016;
  vec3 c=b*l;c=mix(c+vec3(.17),c,smoothstep(w*.5,w*1.6,d));                    /* arête éclairée */
  c*=mix(.74,1.,smoothstep(0.,.75,vY));c+=vec3(.05)*smoothstep(.2,1.4,vY);      /* pied plus sombre, tête plus claire */
  float f=1.-exp(-pow(vF/uF*1.7,2.3));gl_FragColor=vec4(mix(c,uG,clamp(f,0.,1.)),1.);
}`;
const VS_SHADE=`attribute vec2 aQ;attribute vec4 iA;attribute vec4 iB;uniform mat4 uM;uniform vec2 uB;varying vec2 vQ;varying float vF;varying vec2 vR;
void main(){
  float h=min(iA.z,2.6),r=iB.x*.5;vec2 a=vec2(r+.3+h*.24,r+.3+h*.1);vec2 c=vec2(iA.x+h*.24,iA.y-h*.06);
  vec3 p=vec3(c.x+aQ.x*a.x,.012,-(c.y+aQ.y*a.y));vQ=aQ*a;vR=a-.34;float f=max(0.,-p.z);p.xy+=uB*f*f;vF=f;gl_Position=uM*vec4(p,1.);
}`;
const FS_SHADE=`precision highp float;uniform float uF;varying vec2 vQ,vR;varying float vF;
void main(){vec2 q=max(abs(vQ)-vR,0.);float d=length(q)/.34;gl_FragColor=vec4(.12,.13,.3,.27*(1.-smoothstep(0.,1.,d))*exp(-pow(vF/uF*1.9,2.)));}`;
const VS_GROUND=`attribute vec2 aQ;uniform mat4 uM;uniform vec2 uB;uniform float uF;varying vec2 vW;
void main(){float f=aQ.y*aQ.y*uF*1.25-8.;vec3 p=vec3(aQ.x*(26.+max(f,0.)*1.5),0.,-f);vW=vec2(p.x,f);float g=max(0.,f);p.xy+=uB*g*g;gl_Position=uM*vec4(p,1.);}`;
const FS_GROUND=`precision highp float;uniform vec3 uS,uG,uC1;uniform float uF,uD,uL,uW;varying vec2 vW;
float line(float v,float s,float w){return 1.-smoothstep(w*.4,w,abs(fract(v/s-.5)-.5)*s);}
void main(){
  float f=max(vW.y,0.),w=.026+f*.0038,k=exp(-f*.035),x=abs(vW.x);
  vec3 c=uS;c=mix(c,c*.965,step(uW,x));
  c=mix(c,c*.88,max(line(vW.x,3.,w),line(vW.y+uD,3.,w*1.5))*k*.75);
  float r=smoothstep(.09+w,.03,abs(x-uW-.12));c=mix(c,uC1,r*.75);                 /* bords du couloir */
  float g=vW.y-uL;c=mix(c,uC1,(1.-smoothstep(.25,.6,abs(g)))*.6*step(x,uW));     /* ligne du palier suivant */
  float a=1.-exp(-pow(f/uF*1.7,2.3));gl_FragColor=vec4(mix(c,uG,clamp(a,0.,1.)),1.);
}`;
const VS_SKY=`attribute vec2 aQ;varying vec2 vQ;void main(){vQ=aQ;gl_Position=vec4(aQ,0.,1.);}`;
const FS_SKY=`precision highp float;uniform vec3 uT,uG;uniform vec2 uR;uniform float uY;varying vec2 vQ;
void main(){float y=vQ.y*uR.y-vQ.x*uR.x-uY;gl_FragColor=vec4(mix(uG,uT,smoothstep(.0,1.,y*1.15)),1.);}`;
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
const MAXI=1400,IA=new Float32Array(MAXI*8);let IN=0;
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
function add(x,f,h,c,w,y,spin){if(IN>=MAXI)return;const i=IN++*8;IA[i]=x;IA[i+1]=f;IA[i+2]=h;IA[i+3]=c;IA[i+4]=w;IA[i+5]=y||0;IA[i+6]=0;IA[i+7]=spin||0}

/* effets : secousse, éclats, teinte du palier, élan de caméra */
const fx={shake:0,bits:[],pal:0,palT:1,kick:0,roll:0,cam:0,flash:0};
const col=()=>{const a=PAL[(fx.pal+PAL.length-1)%PAL.length],b=PAL[fx.pal%PAL.length],t=fx.palT;return a.map((c,i)=>c.map((v,k)=>lerp(v,b[i][k],t)))};
let clock=0;
function draw(g){
  if(!gl||lost)return;
  const Q=QUAL[pref.q],far=Q.far,C=col(),as=cv.width/cv.height,tall=as<1;
  const fov=((tall?66:50)+fx.kick*7)*Math.PI/180,sh=RM?0:fx.shake,cx=fx.cam+(Math.random()-.5)*sh*.7,cy=(tall?3.7:3)+(Math.random()-.5)*sh*.5,cz=tall?6.3:5.4,pit=tall?.2:.2,roll=fx.roll;
  const M=mul(persp(fov,as,.3,far*1.6),mul(rotZ(roll),mul(rotX(pit),move(-cx,-cy,-cz))));
  /* le couloir ondule doucement : effet visuel seul, nul près du vaisseau */
  const bend=RM?[0,0]:[Math.sin(g.d*.0047)*.00075,Math.sin(g.d*.0031+1)*.0004-.0002];
  gl.viewport(0,0,cv.width,cv.height);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.clearColor(C[3][0],C[3][1],C[3][2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  /* ciel */
  let p=P.sky;gl.useProgram(p.p);gl.bindBuffer(gl.ARRAY_BUFFER,B.quad);attr(p.a.aQ,2,0,0);
  const hy=Math.tan(pit)/Math.tan(fov/2);gl.uniform3fv(p.u.uT,C[2]);gl.uniform3fv(p.u.uG,C[3]);gl.uniform2f(p.u.uR,Math.sin(roll)*as,Math.cos(roll));gl.uniform1f(p.u.uY,hy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);clearAttr(p);
  gl.enable(gl.DEPTH_TEST);
  const com=p=>{gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uM,false,M);if(p.u.uB)gl.uniform2f(p.u.uB,bend[0],bend[1]);if(p.u.uF)gl.uniform1f(p.u.uF,far);if(p.u.uG)gl.uniform3fv(p.u.uG,C[3]);if(p.u.uC1)gl.uniform3fv(p.u.uC1,C[0]);if(p.u.uC2)gl.uniform3fv(p.u.uC2,C[1])};
  /* sol */
  p=P.ground;com(p);gl.uniform3fv(p.u.uS,C[4]);gl.uniform1f(p.u.uD,g.d%3);gl.uniform1f(p.u.uL,tierAt(g.n+1)-g.d);gl.uniform1f(p.u.uW,TUNE.half);gl.bindBuffer(gl.ARRAY_BUFFER,B.ground);attr(p.a.aQ,2,0,0);gl.drawArrays(gl.TRIANGLES,0,B.gn);clearAttr(p);
  /* cubes visibles : palier en cours et suivant */
  IN=0;
  for(let n=Math.max(0,g.n-1);n<=g.n+1;n++){
    if(tierAt(n)>g.d+far)break;const T=tier(g.seed,n);if(T.B<g.d-6)continue;
    const from=(L,z)=>{let l=0,h=L.length;while(l<h){const m=l+h>>1;if(L[m].z<z)l=m+1;else h=m}return l};
    for(let L=T.cubes,i=from(L,g.d-5);i<L.length&&L[i].z<g.d+far;i++){const q=L[i];add(cubeX(q,g.t),q.z-g.d,q.h,q.c,1)}
    for(let L=T.deco,i=from(L,g.d-5);i<L.length&&L[i].z<g.d+far;i++){const q=L[i];add(q.x,q.z-g.d,q.h,q.c,q.s)}
  }
  const solid=IN;for(const b of fx.bits)add(b.x,b.f,b.s,b.c,b.s,b.y,b.a);
  gl.bindBuffer(gl.ARRAY_BUFFER,B.inst);gl.bufferSubData(gl.ARRAY_BUFFER,0,IA.subarray(0,IN*8));
  const pi=p=>{gl.bindBuffer(gl.ARRAY_BUFFER,B.inst);attr(p.a.iA,4,32,0,1);attr(p.a.iB,4,32,16,1)};
  if(Q.sh&&solid){p=P.shade;com(p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,B.quad);attr(p.a.aQ,2,0,0);pi(p);inst.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP,0,4,solid);clearAttr(p);gl.depthMask(true);gl.disable(gl.BLEND)}
  if(IN){p=P.cube;com(p);gl.uniform3fv(p.u.uK,CORAL);gl.bindBuffer(gl.ARRAY_BUFFER,B.cube);attr(p.a.aP,3,32,0);attr(p.a.aN,3,32,12);attr(p.a.aU,2,32,24);pi(p);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,B.idx);inst.drawElementsInstancedANGLE(gl.TRIANGLES,30,gl.UNSIGNED_SHORT,0,IN);clearAttr(p)}
  if(!g.dead)ship(g,M);
}
/* vaisseau : un triangle en relief, sa traînée et son ombre */
function ship(g,M){
  const v=[],bank=clamp(-g.vx*.045,-.5,.5),yaw=clamp(g.vx*.02,-.28,.28),hov=.12+Math.sin(clock*3.2)*.025,cb=Math.cos(bank),sb=Math.sin(bank),cw=Math.cos(yaw),sw=Math.sin(yaw);
  const T=(x,y,z,fl)=>{let X=x*cb-y*sb,Y=x*sb+y*cb;if(fl){X=x;Y=.02}const u=X*cw-z*sw,w=X*sw+z*cw;return[g.x+u,fl?.02:Y+hov,w]};
  const tri=(a,b,c,k,al)=>{for(const q of[a,b,c])v.push(...q,k[0],k[1],k[2],al===undefined?1:al)};
  /* ombre */
  const sN=T(.12,0,-.92,1),sL=T(-.56,0,.5,1),sR=T(.74,0,.5,1),sc=[.12,.13,.3];tri(sN,sL,sR,sc,.2);
  /* traînée */
  const len=.7+g.v*.045,k=[1,.55,.42];for(const s of[-1,1]){const a=T(s*.46,.1,.4),b=T(s*.3,.1,.34),c=[a[0]-g.vx*.03,a[1]-.02,a[2]+len];v.push(...a,...k,.55,...b,...k,.3,...c,...k,0)}
  const f=T(0,.16,.32),fl=T(-.13,.14,.3),fr=T(.13,.14,.3),tip=[f[0]-g.vx*.02,f[1],f[2]+.55+Math.random()*.12];v.push(...fl,1,.8,.55,.95,...fr,1,.8,.55,.95,...tip,1,.6,.4,0);
  const alpha=v.length/7;
  const N=T(0,.1,-.8),L=T(-.52,.06,.44),R=T(.52,.06,.44),H=T(0,.36,.14),K=T(0,.1,.22),wh=g.safe>0&&(clock*12&1)?.35:0,cc=(r,g2,b)=>[r+wh,g2+wh,b+wh];
  tri(N,L,H,cc(1,.5,.41));tri(N,H,R,cc(.9,.33,.28));tri(L,K,H,cc(.66,.2,.22));tri(K,R,H,cc(.56,.16,.2));
  const p=P.flat;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uM,false,M);gl.bindBuffer(gl.ARRAY_BUFFER,B.flat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);attr(p.a.aP,3,28,0);attr(p.a.aC,4,28,12);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,alpha);gl.depthMask(true);gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,alpha,v.length/7-alpha);clearAttr(p);
}
function burst(g){
  for(let i=0;i<(RM?10:34);i++){const a=Math.random()*6.3,s=2+Math.random()*7;fx.bits.push({x:g.x+(Math.random()-.5)*.5,y:.2+Math.random()*.3,f:Math.random()*.4,vx:Math.cos(a)*s*.8+g.vx*.3,vy:2+Math.random()*6,vf:-Math.abs(Math.sin(a))*s*.6+1,s:.07+Math.random()*.16,c:i%4?2:Math.random(),a:Math.random()*6+.1,w:(Math.random()-.5)*16,l:0})}
}
function stepFx(dt,g){
  clock+=dt;fx.shake=Math.max(0,fx.shake-dt*2.1);fx.kick+=(0-fx.kick)*Math.min(1,dt*2.4);fx.palT=Math.min(1,fx.palT+dt*.9);
  fx.cam+=(g.x-fx.cam)*Math.min(1,dt*14);fx.roll+=((RM?0:clamp(g.vx*.0085,-.11,.11))*(g.dead?0:1)-fx.roll)*Math.min(1,dt*7);
  for(const b of fx.bits){b.l+=dt;b.vy-=17*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.f+=b.vf*dt;b.a+=b.w*dt;if(b.y<.02){b.y=.02;b.vy*=-.4;b.vx*=.6;b.vf*=.6;b.w*=.5}if(b.l>1.1)b.s*=1-dt*4}
  fx.bits=fx.bits.filter(b=>b.l<2);
}

/* ==================== 6. sons de synthèse ==================== */
const PREF='casse-tete.cube';
let pref={cr:TUNE.start,best:0,hi:[],vol:.7,sens:1,q:'haute',ctl:'cotes',seen:0};
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
if(!QUAL[pref.q])pref.q='haute';
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
let ac=null,mast=null,noise=null;
function audio(){
  if(!pref.vol)return;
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
function sound(n){
  if(!pref.vol||!ac||ac.state!=='running')return;
  try{switch(n){
    case 'tier':[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f*1.005,.22,.17,i*.07));hiss(500,6000,.45,.1);break;
    case 'crash':hiss(3800,90,.6,.6);tone('sine',150,34,.55,.6);tone('sawtooth',320,60,.25,.14);break;
    case 'click':tone('sine',620,760,.06,.12);break;
    case 'count':tone('sine',523,523,.09,.18);break;
    case 'go':tone('sine',784,784,.2,.2);break;
    case 'coin':tone('triangle',988,988,.09,.16);tone('triangle',1319,1319,.22,.16,.08);break;
  }}catch(e){}
}

/* ==================== 7. écrans ====================
   phase : title, play, count (compte à rebours), pause, crash (instant du choc), over */
let phase='title',G=run(),root=null,hud=null,scr=null,wait=0,cnt=0,won=null,cont=false;
const $=(q,e)=>(e||root).querySelector(q);
const btn=(x,t,c,d)=>`<button class="cub-b ${c||''}" data-act="g" data-x="${x}" ${d?'disabled':''}>${t}</button>`;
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
const SCREENS={
  title:()=>`<button class="cub-x" data-act="home" aria-label="Retour aux jeux"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="cub-home"><h2>CUBE<br>RACER</h2><p class="cub-foot">${pref.best?`Record <b>${nf(pref.best)}</b> · `:''}${credits(pref.cr)}</p>
    <div class="cub-col">${btn('play','Play','pri')}${btn('help','Help')}${btn('scores','Hiscores')}${btn('settings','Settings')}</div></div>`,
  help:()=>`${back}<div class="cub-card"><h3>Help</h3><ul>
    <li><b>But :</b> avancez le plus loin possible sans toucher un cube. Un point par mètre.</li>
    <li><b>Au doigt :</b> ${pref.ctl==='cotes'?'gardez le doigt posé à gauche ou à droite de l’écran.':'glissez le doigt, le vaisseau suit.'} Le choix se fait dans Settings.</li>
    <li><b>Au clavier :</b> flèches gauche et droite, P pour la pause, Entrée pour jouer.</li>
    <li><b>Speed Up :</b> à chaque palier, la vitesse augmente et de nouveaux motifs apparaissent. Un passage reste toujours libre.</li>
    <li><b>Crédits :</b> +1 par course, +2 dès 1 000 points ou pour un record. ${TUNE.cost} crédits permettent de reprendre au début du dernier palier.</li></ul></div>`,
  scores:()=>`${back}<div class="cub-card"><h3>Hiscores</h3>${pref.hi.length?`<ol class="cub-hi">${pref.hi.map(h=>`<li class="${h.id===G.id&&phase==='over'?'me':''}"><b>${nf(h.s)}</b><span>palier ${h.n+1}${h.c?` · ${h.c} reprise${h.c>1?'s':''}`:''}</span><time>${new Date(h.id).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}</time></li>`).join('')}</ol>`:'<p>Aucun score pour l’instant.</p>'}</div>`,
  settings:()=>`${back}<div class="cub-card"><h3>Settings</h3>
    <label class="cub-f">Volume <output>${Math.round(pref.vol*100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(pref.vol*100)}" data-set="vol"></label>
    <label class="cub-f">Sensibilité <output>${Math.round(pref.sens*100)} %</output><input type="range" min="75" max="160" step="5" value="${Math.round(pref.sens*100)}" data-set="sens"></label>
    <div class="cub-f">Commandes ${seg('ctl',[['cotes','Côtés'],['glisser','Glisser']])}</div>
    <div class="cub-f">Qualité ${seg('q',[['basse','Basse'],['moyenne','Moyenne'],['haute','Haute']])}</div></div>`,
  pause:()=>`<div class="cub-card mid"><h3>Pause</h3><div class="cub-col">${btn('resume','Reprendre','pri')}${btn('settings','Settings')}${btn('quit','Quitter la course')}</div></div>`,
  over:()=>`<div class="cub-card mid"><h3 class="oh">Oh no !</h3><div class="cub-big">${nf(G.d|0)}</div>
    <p>${won.rec?'<b>Nouveau record</b>':`Record ${nf(pref.best)}`} · palier ${G.n+1}</p>
    <p class="cub-cr"><b>+${won.cr}</b> crédit${won.cr>1?'s':''} <span>Solde : ${pref.cr}</span></p>
    <div class="cub-col">${btn('restart','Recommencer','pri')}${btn('continue','Continuer','',!G.n)}${btn('share','Partager')}${btn('title','Accueil','txt')}</div>
    ${G.n?'':'<p class="cub-n">Continuer est possible dès le palier 2.</p>'}</div>`,
  buy:()=>pref.cr>=TUNE.cost
    ?`<div class="cub-card mid"><h3>Continuer ?</h3><p>Dépenser <b>${TUNE.cost} crédits</b> sur ${pref.cr} pour reprendre au début du palier ${G.n+1}, à ${nf(tierAt(G.n))} points.</p><div class="cub-col">${btn('pay',`Reprendre · ${TUNE.cost} crédits`,'pri')}${btn('over','Annuler')}</div></div>`
    :`<div class="cub-card mid"><h3>Crédits insuffisants</h3><p>Il faut ${TUNE.cost} crédits pour reprendre, vous en avez ${pref.cr}.</p><div class="cub-col">${btn('refill',`Recharger + ${TUNE.refill} (gratuit, démo)`,'pri')}${btn('over','Annuler')}</div></div>`,
  no3d:()=>`<div class="cub-card mid"><h3>3D indisponible</h3><p>Ce navigateur n’affiche pas la 3D (WebGL). Essayez de le mettre à jour ou de fermer des onglets.</p><div class="cub-col"><button class="cub-b pri" data-act="home">Retour aux jeux</button></div></div>`
};
const seg=(k,l)=>`<span class="cub-seg">${l.map(([v,t])=>`<button data-act="g" data-x="set-${k}-${v}" aria-pressed="${pref[k]===v}">${t}</button>`).join('')}</span>`;
let shown='';
function show(n){shown=n;scr.innerHTML=n?SCREENS[n]():'';scr.hidden=!n;scr.dataset.n=n;hud.hidden=!(phase==='play'||phase==='count'||phase==='crash');scr.scrollTop=0}
let lastS=-1;
function hudUp(){const s=G.d|0;if(s!==lastS){lastS=s;$('#cub-s').textContent=nf(s);$('#cub-r').textContent=nf(Math.max(pref.best,s))}}
function toast(a,b){const t=$('#cub-toast');t.innerHTML=`<b>${a}</b>${b?`<span>${b}</span>`:''}`;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
const tierLabel=()=>{$('#cub-t').textContent=`Palier ${G.n+1}`};

function setPhase(p){phase=p}
function start(){G=run();Object.assign(fx,{bits:[],pal:0,palT:1,shake:0,cam:0,roll:0});steer.clear();setPhase('play');cont=false;show('');tierLabel();lastS=-1;hudUp();if(!pref.seen){pref.seen=1;savePref();toast('C’est parti',pref.ctl==='cotes'?'Touchez à gauche ou à droite':'Glissez pour diriger')}}
function countdown(){steer.clear();setPhase('count');cnt=3;wait=.55;show('');tierLabel();lastS=-1;hudUp();toast('3');sound('count')}
function pause(){if(phase!=='play'&&phase!=='count')return;steer.clear();setPhase('pause');show('pause')}
function title(){G=run();Object.assign(fx,{bits:[],pal:0,palT:1,shake:0});setPhase('title');show('title')}
/* fin de course : crédits, tableau des scores, record du site */
function over(){
  const s=G.d|0,rec=s>pref.best,cr=TUNE.award(s,rec);won={rec,cr};pref.cr+=cr;if(rec)pref.best=s;
  pref.hi=pref.hi.filter(h=>h.id!==G.id);pref.hi.push({s,n:G.n,id:G.id,c:G.cont});pref.hi.sort((a,b)=>b.s-a.s);pref.hi=pref.hi.slice(0,10);savePref();
  if(CT.mark)CT.mark(s);setPhase('over');show('over');sound('coin');
}
async function share(b){
  const t=`CUBE RACER : ${nf(G.d|0)} points, palier ${G.n+1}. Qui fait mieux ?${/^http/.test(location.protocol)?' '+location.href.split('#')[0]:''}`;let ok=false;
  try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0;-webkit-user-select:text;user-select:text';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(_){}}
  b.textContent=ok?'Score copié':'Copie impossible';setTimeout(()=>{if(b.isConnected)b.textContent='Partager'},1800);
}

/* ==================== 8. commandes et boucle ==================== */
const steer={l:false,r:false,p:new Map(),to:null,x0:0,s0:0,
  clear(){this.l=this.r=false;this.p.clear();this.to=null},
  /* côtés : le dernier doigt posé l'emporte ; glisser : déplacement relatif du doigt */
  get(){
    if(this.l!==this.r)return this.l?-1:1;
    if(this.to!==null)return{to:this.to};
    let s=0;if(pref.ctl==='cotes')for(const v of this.p.values())s=v;return s;
  }};
function bindTouch(){
  const side=e=>{const r=cv.getBoundingClientRect();return e.clientX-r.left<r.width/2?-1:1};
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();audio();if(phase!=='play'&&phase!=='count')return;
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    steer.p.delete(e.pointerId);steer.p.set(e.pointerId,side(e));
    if(pref.ctl==='glisser'){steer.x0=e.clientX;steer.s0=G.x;steer.to=G.x}
  });
  cv.addEventListener('pointermove',e=>{
    if(!steer.p.has(e.pointerId))return;
    if(pref.ctl==='cotes')steer.p.set(e.pointerId,side(e));
    else steer.to=clamp(steer.s0+(e.clientX-steer.x0)/Math.min(VW,460)*13*pref.sens,-TUNE.half,TUNE.half);
  });
  const up=e=>{steer.p.delete(e.pointerId);if(!steer.p.size)steer.to=null};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  /* iPhone : ni loupe, ni menu Copier, ni défilement ; le son se débloque au relâchement */
  cv.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});cv.addEventListener('touchend',audio);
}
let raf=0,last=0,acc=0,slow=0,seen=0;
const alive=()=>CT.view==='game'&&CT.S&&CT.S.g==='cube';
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(now){
  raf=0;if(!alive())return;raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(document.hidden)return;
  /* finesse réduite d'elle-même si l'appareil ne suit pas */
  if(++seen>50){slow=slow?slow*.98+dt*.02:dt;if(seen>170&&slow>.0225&&cap>.45){cap*=.8;seen=0;slow=0;size()}}
  if(phase==='play'||phase==='title'){
    acc+=dt;const auto=phase==='title';
    while(acc>=STEP&&!G.dead){acc-=STEP;step(G,auto?pilot(G):steer.get(),auto?1:pref.ctl==='glisser'?1:pref.sens)}
    for(const e of EV){
      if(e[0]==='tier'){fx.pal=G.n;fx.palT=0;fx.kick=1;if(!auto){toast('Speed Up',`Palier ${G.n+1}`);tierLabel();sound('tier')}}
      else if(auto)title();
      else{burst(G);fx.shake=1;sound('crash');if(navigator.vibrate)try{navigator.vibrate(60)}catch(_){}setPhase('crash');wait=.95;steer.clear()}
    }
    EV.length=0;if(!auto)hudUp();
  }else if(phase==='count'){
    wait-=dt;if(wait<=0){cnt--;if(cnt>0){wait=.55;toast(String(cnt));sound('count')}else{setPhase('play');acc=0;toast('Go');sound('go')}}
  }else if(phase==='crash'){wait-=dt;if(wait<=0)over()}
  if(phase!=='pause')stepFx(dt,G);
  draw(G);
}
function size(){
  const w=Math.max(1,CT.stage.clientWidth),h=Math.max(1,CT.stage.clientHeight);VW=w;VH=h;DPR=Math.min(QUAL[pref.q].px,window.devicePixelRatio||1)*cap;
  const a=Math.max(1,Math.round(w*DPR)),b=Math.max(1,Math.round(h*DPR));if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
}
const from={}; /* écran d'où l'on a ouvert Settings, Help ou Hiscores */
function press(x,b){
  audio();if(x!=='share')sound('click');
  if(x==='play'||x==='restart')start();
  else if(x==='help'||x==='scores'||x==='settings'){from.s=shown;show(x)}
  else if(x==='title'){if(from.s&&(shown==='help'||shown==='scores'||shown==='settings')){const s=from.s;from.s='';show(s)}else title()}
  else if(x==='pause')pause();
  else if(x==='resume')countdown();
  else if(x==='quit')title();
  else if(x==='continue')show('buy');
  else if(x==='over')show('over');
  else if(x==='refill'){pref.cr+=TUNE.refill;savePref();sound('coin');show('buy')}
  else if(x==='pay'){if(pref.cr<TUNE.cost||!G.dead)return;pref.cr-=TUNE.cost;savePref();revive(G);Object.assign(fx,{bits:[],shake:0,cam:0,roll:0,pal:G.n,palT:1});countdown()}
  else if(x==='share')share(b);
  else if(/^set-/.test(x)){const [,k,v]=x.split('-');pref[k]=v;savePref();if(k==='q'){cap=1;seen=0;slow=0;size()}const y=scr.scrollTop;show('settings');scr.scrollTop=y}
}

/* ==================== 9. fiche du jeu ==================== */
const spec={
  name:'Cube Racer',alias:'Course sans fin en 3D',fam:'arcade',ord:5,pal:'slate',noun:'partie',levels:[['std','Classique']],
  direct:true, /* pas de fiche ni de partie enregistrée : le jeu a son propre accueil */
  rule:'Filez entre les cubes : la vitesse augmente à chaque palier.',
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
.cub{position:absolute;inset:0;overflow:hidden;color:#1f2547;font-family:Outfit,system-ui,sans-serif;--pt:max(14px,env(safe-area-inset-top,0px));--pl:max(16px,env(safe-area-inset-left,0px));--pr:max(16px,env(safe-area-inset-right,0px));--pb:max(16px,env(safe-area-inset-bottom,0px))}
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
@media(max-height:560px) and (orientation:landscape){.cub-scr[data-n=title]{place-items:center;padding-top:var(--pt)}.cub-home{grid-template-columns:auto 250px;width:auto;align-items:center;gap:20px 56px;text-align:left}.cub-home .cub-col{gap:8px}.cub-home .cub-b{min-height:46px}.cub-home .cub-col{grid-row:1/3;grid-column:2}.cub-home h2{align-self:end}.cub-foot{align-self:start}
.cub-card.mid{width:min(560px,100%);padding:16px 20px;gap:8px}.cub-card.mid .cub-col{grid-template-columns:1fr 1fr}.cub-big{font-size:52px}.cub-scr{padding-left:calc(var(--pl) + 54px);padding-top:var(--pt)}.cub-toast{top:20%}}
@media(prefers-reduced-motion:reduce){.cub-toast.on{animation-name:cubr}@keyframes cubr{0%,80%{opacity:1}100%{opacity:0}}}`);
    document.addEventListener('keyup',e=>{const k=KEYS[e.key];if(k)steer[k]=false});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive())pause()});
    window.addEventListener('blur',()=>{if(alive())pause()});
  },
  gen:()=>({}),
  init:()=>({st:{}}),
  score:()=>G.d|0,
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
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.set;if(!k||!alive())return;pref[k]=+e.target.value/100;e.target.parentNode.querySelector('output').textContent=e.target.value+' %';savePref();if(k==='vol')audio()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.set==='vol'&&alive()){audio();sound('tier')}});
(window.CTQ=window.CTQ||[]).push(['cube',spec]);
})();
