/* Casse-tête : Masyu (Boucle et perles). Une boucle unique passe par le centre des cases et par toutes les perles :
   on tourne sur une noire et on va tout droit avant et après ; on traverse une blanche tout droit et on tourne juste avant ou juste après.
   p = {w,h,pe:[0 | 1 noire | 2 blanche, par case],giv:[passages donnés, presque toujours vide],sol:[0 | 1 par passage]}
   S.st = {x:[0 inconnu | 1 trait | 2 croix, par passage]}
   Passages entre cases voisines : d'abord les horizontaux (rangée × (w-1) + colonne), puis les verticaux (rangée × w + colonne). */
(()=>{
let CT,drag=null;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
/* largeur, hauteur, rang des règles admises, longueur de l'hypothèse (0 : aucune), part des perles gardée au moins, difficulté visée */
const CFG={facile:[6,6,1,0,.8,1],moyen:[7,8,2,0,.6,2],difficile:[8,10,3,0,0,4],expert:[9,11,3,14,0,10]};
const U=100,PAD=12;

/* ---------- structure ----------
   directions : 0 haut, 1 droite, 2 bas, 3 gauche. ad : passage d'une case dans une direction, nb : case voisine (-1 hors de la grille).
   ef : carrés de part et d'autre d'un passage (la boucle est le bord d'une région de ces carrés, pour la génération) */
const NET={};
function net(w,h){
  const key=w+'x'+h;if(NET[key])return NET[key];
  const N=w*h,nH=h*(w-1),ev=[],ef=[],ad=new Array(N*4).fill(-1),nb=new Array(N*4).fill(-1);
  const lie=(a,b,d)=>{const e=ev.length;ev.push([a,b]);ad[a*4+d]=e;ad[b*4+(d+2)%4]=e;nb[a*4+d]=b;nb[b*4+(d+2)%4]=a};
  for(let r=0;r<h;r++)for(let k=0;k<w-1;k++){lie(r*w+k,r*w+k+1,1);ef.push([r>0?(r-1)*(w-1)+k:-1,r<h-1?r*(w-1)+k:-1])}
  for(let r=0;r<h-1;r++)for(let k=0;k<w;k++){lie(r*w+k,(r+1)*w+k,2);ef.push([k>0?r*(w-1)+k-1:-1,k<w-1?r*(w-1)+k:-1])}
  const ne=range(N).map(c=>range(4).map(d=>ad[c*4+d]).filter(e=>e>=0));
  const nd=ev.map(([a,b])=>[...new Set([a,b,...range(4).map(d=>nb[a*4+d]),...range(4).map(d=>nb[b*4+d])])].filter(c=>c>=0));
  /* frontières droites entre deux lignes ou deux colonnes : passages qui les traversent, cases de part et d'autre */
  const cut=[];
  for(let r=0;r<h-1;r++)cut.push({nom:'ces deux lignes',es:range(w).map(k=>nH+r*w+k),a:c=>(c/w|0)<=r,z:[...range(w).map(k=>r*w+k),...range(w).map(k=>(r+1)*w+k)]});
  for(let k=0;k<w-1;k++)cut.push({nom:'ces deux colonnes',es:range(h).map(r=>r*(w-1)+k),a:c=>c%w<=k,z:range(h).flatMap(r=>[r*w+k,r*w+k+1])});
  return NET[key]={w,h,N,nH,M:ev.length,ev,ef,ad,nb,ne,nd,cut};
}
function mk(p){
  const T=net(p.w,p.h),G={T,pe:p.pe,NN:T.N,NV:T.M,top:1,x0:new Int8Array(T.M),par:new Int16Array(T.N),cn:new Int16Array(T.N),pl:range(T.N).filter(c=>p.pe[c])};
  for(const e of p.giv)G.x0[e]=1;
  return G;
}
const GC=new WeakMap();
const gOf=p=>{let G=GC.get(p);if(!G){G=mk(p);GC.set(p,G)}return G};

/* ---------- règles directes d'une case : {bad} impossibilité, {l,v,c} passages à fixer, null ---------- */
function rul(G,x,c){
  const es=G.T.ne[c],pe=G.pe[c];let on=0,un=0;
  for(let i=0;i<es.length;i++){const v=x[es[i]];if(v===1)on++;else if(!v)un++}
  if(on>2)return{bad:'c3'};
  if(on===1&&!un)return{bad:'c1'};
  if(pe&&on+un<2)return{bad:'p0'};
  if(un){
    if(on===2)return{l:es,v:2,c:'s2'};
    if(un===1)return on?{l:es,v:1,c:'suite'}:{l:es,v:2,c:'impasse'};
    if(pe&&on+un===2)return{l:es,v:1,c:'p2'};
  }
  return pe===1?noire(G,x,c):pe===2?blanche(G,x,c):null;
}
function noire(G,x,c){
  const {ad,nb}=G.T,a=c*4,ok=[];
  for(let d=0;d<4;d++){const e=ad[a+d],n=nb[a+d],f=n<0?-1:ad[n*4+d];ok.push(e>=0&&x[e]!==2&&f>=0&&x[f]!==2&&G.pe[n]!==1)}
  if((!ok[0]&&!ok[2])||(!ok[1]&&!ok[3]))return{bad:'n0'};
  for(let d=0;d<4;d++){
    const e=ad[a+d];if(e<0||x[e]!==1)continue;
    if(!ok[d])return{bad:'n1'};
    const f=ad[nb[a+d]*4+d],g=ad[a+(d+2)%4];
    if(g>=0&&x[g]===1)return{bad:'n2'};
    if(!x[f])return{l:[f],v:1,c:'nd'};
    if(g>=0&&!x[g])return{l:[g],v:2,c:'nt'};
  }
  for(let d=0;d<4;d++){
    if(ok[d])continue;
    const e=ad[a+d];if(e>=0&&!x[e])return{l:[e],v:2,c:'nx'};
    const o=(d+2)%4,l=[ad[a+o],ad[nb[a+o]*4+o]].filter(f=>!x[f]);
    if(l.length)return{l,v:1,c:'no'};
  }
  return null;
}
function blanche(G,x,c){
  const {ad,nb}=G.T,a=c*4,mur=e=>e<0||x[e]===2;
  /* en partant de ce côté, la boucle irait encore tout droit dans la case voisine */
  const droit=d=>{const n=nb[a+d];if(n<0)return false;const f=ad[n*4+d];return G.pe[n]===2||(f>=0&&x[f]===1)||(mur(ad[n*4+(d+1)%4])&&mur(ad[n*4+(d+3)%4]))};
  const clos=[0,1].map(i=>mur(ad[a+i])||mur(ad[a+i+2])),lon=[0,1].map(i=>droit(i)&&droit(i+2)),no=[clos[0]||lon[0],clos[1]||lon[1]];
  const mis=[0,1].map(i=>[i,i+2].some(d=>ad[a+d]>=0&&x[ad[a+d]]===1));
  if(no[0]&&no[1])return{bad:'b0'};
  if(mis[0]&&mis[1])return{bad:'b1'};
  for(let i=0;i<2;i++){
    if(!mis[i]&&!no[1-i])continue;
    if(no[i])return{bad:'b2'};
    const l=[ad[a+i],ad[a+i+2]].filter(e=>!x[e]);
    if(l.length)return{l,v:1,c:mis[i]?'bs':clos[1-i]?'bo':'bl'};
    const m=[ad[a+1-i],ad[a+3-i]].filter(e=>e>=0&&!x[e]);
    if(m.length)return{l:m,v:2,c:'bx'};
    for(const d of [i,i+2]){
      if(!droit(d))continue;
      const o=(d+2)%4,f=ad[nb[a+o]*4+o];
      if(f>=0&&!x[f])return{l:[f],v:2,c:'bt'};
    }
  }
  return null;
}
function dit(G,n,c){
  const o={c,zc:[n]};
  switch(c){
    case 'c3':o.p='trois traits se rencontreraient dans une même case';break;
    case 'c1':o.p='la boucle entrerait dans une case sans pouvoir en sortir';break;
    case 'p0':o.p='une perle ne pourrait plus être traversée';break;
    case 'n0':o.p='une perle noire ne pourrait plus tourner et aller tout droit de chaque côté';break;
    case 'n1':o.p='la boucle ne pourrait pas aller tout droit après une perle noire';break;
    case 'n2':o.p='la boucle irait tout droit sur une perle noire';break;
    case 'b0':o.p='une perle blanche ne pourrait plus être traversée tout droit avec un virage juste avant ou juste après';break;
    case 'b1':o.p='la boucle tournerait sur une perle blanche';break;
    case 'b2':o.p='une perle blanche serait traversée sans virage juste avant ni juste après, ou resterait bloquée';break;
    case 's2':o.q='Combien de traits passent déjà dans cette case ?';o.p='Deux traits arrivent dans cette case : la boucle n’y repassera pas.';break;
    case 'suite':o.q='Un trait entre dans cette case. Par où peut-il sortir ?';o.p='La boucle ne s’arrête jamais, et il ne reste qu’une sortie à cette case.';break;
    case 'impasse':o.q='Combien de passages libres reste-t-il à cette case ?';o.p='Il ne reste qu’un passage libre à cette case vide : la boucle y entrerait sans pouvoir ressortir.';break;
    case 'p2':o.q='La boucle passe par toutes les perles. Combien de passages libres reste-t-il à celle-ci ?';o.p='Il ne reste que deux passages possibles à cette perle, et la boucle doit la traverser.';break;
    case 'nd':o.q='Un trait part d’une perle noire. Que fait la boucle dans la case suivante ?';o.p='Après une perle noire, la boucle va tout droit dans la case suivante.';break;
    case 'nt':o.q='Un trait part d’une perle noire. Peut-il continuer en face ?';o.p='La boucle tourne sur une perle noire : elle ne continue jamais en face.';break;
    case 'nx':o.q='De chaque côté de cette perle noire, la boucle peut-elle aller tout droit sur deux cases ?';o.p='De ce côté, la boucle ne pourrait pas aller tout droit sur deux cases : un bord, une croix ou une autre perle noire l’en empêche.';break;
    case 'no':o.q='Cette perle noire est fermée d’un côté. Comme on y tourne, que reste-t-il ?';o.p='La boucle tourne ici : elle prend un seul des deux côtés opposés. L’un est fermé, elle part donc de l’autre, tout droit sur deux cases.';break;
    case 'bs':o.q='Un trait arrive sur une perle blanche. Que fait la boucle ?';o.p='La boucle traverse une perle blanche tout droit.';break;
    case 'bo':o.q='Dans quel sens la boucle peut-elle traverser cette perle blanche tout droit ?';o.p='Un des deux sens est fermé : la boucle traverse cette perle blanche dans l’autre.';break;
    case 'bl':o.q='Essayez les deux sens de passage sur cette perle blanche. Où serait le virage, juste avant ou juste après ?';o.p='Dans un des deux sens, la boucle irait tout droit avant et après la perle, sans aucun virage. Elle passe donc dans l’autre sens.';break;
    case 'bx':o.q='Le sens de passage de cette perle blanche est connu. Que deviennent les deux autres côtés ?';o.p='La boucle traverse cette perle tout droit : les deux autres côtés ne servent pas.';break;
    case 'bt':o.q='D’un côté de cette perle blanche, la boucle continue tout droit. Et de l’autre ?';o.p='Il faut un virage juste avant ou juste après une perle blanche. D’un côté, la boucle va tout droit : elle tourne donc de l’autre, sans continuer en face.';break;
  }
  return o;
}

/* toutes les perles ont leurs deux traits (e : passage supposé tracé, ou -1) */
function perles(G,x,e){
  for(const c of G.pl){let n=0;for(const f of G.T.ne[c])if(x[f]===1||f===e)n++;if(n!==2)return false}
  return true;
}
/* longueur de la boucle fermée qui passe par le passage g, 0 si elle est ouverte */
function tour(T,x,g){
  const s=T.ev[g][0];let v=T.ev[g][1],pe=g,len=1;
  while(v!==s){
    let nx=-1;for(const f of T.ne[v])if(f!==pe&&x[f]===1){nx=f;break}
    if(nx<0||len>T.M)return 0;
    pe=nx;v=T.ev[nx][0]===v?T.ev[nx][1]:T.ev[nx][0];len++;
  }
  return len;
}
const total=(G,x)=>{let n=0;for(let e=0;e<G.NV;e++)if(x[e]===1)n++;return n};
const TOT='une petite boucle se refermerait avant la fin';

/* ---------- moteur ----------
   Applique les règles de rang ≤ max jusqu'au bout : {k:1} boucle complète, {k:0} bloqué, {k:-1,ko} impossibilité.
   first : renvoie la première déduction {k:2,d} sans l'appliquer. tr : journal des passages déduits, lim déductions au plus (hypothèse).
   Rang 1 : cases, perles, boucle fermée trop tôt ; 2 : frontière droite, traversée un nombre pair de fois ; 3 (dans solve) : élimination directe. */
function prop(G,x,max,first,lim,tr){
  const T=G.T,{M,N,ev}=T,par=G.par,cn=G.cn;
  let ch=true,stop=false,k=0,d=null;
  const put=(l,v,t,say)=>{
    const u=[];for(const e of l)if(!x[e])u.push(e);
    if(!u.length)return false;
    ch=true;
    if(first){d=Object.assign({l:u,v,t},say());return true}
    for(const e of u)x[e]=v;
    if(t>G.top)G.top=t;
    if(tr){for(const e of u)tr.push(e);if(++k>=lim)stop=true}
    return stop;
  };
  const find=v=>{while(par[v]!==v)v=par[v]=par[par[v]];return v};
  while(ch){
    ch=false;
    for(let n=0;n<N;n++){
      const r=rul(G,x,n);if(!r)continue;
      if(r.bad)return{k:-1,ko:dit(G,n,r.bad)};
      if(!stop&&put(r.l,r.v,1,()=>dit(G,n,r.c))&&first)return{k:2,d};
    }
    if(ch)continue;
    for(let c=0;c<N;c++){par[c]=c;cn[c]=0}
    const tot=total(G,x);
    for(let e=0;e<M;e++){
      if(x[e]!==1)continue;
      const a=find(ev[e][0]),b=find(ev[e][1]);
      if(a===b)return cn[a]+1===tot&&perles(G,x,-1)?{k:1}:{k:-1,ko:{c:'boucle',p:TOT,zc:[],ze:range(M).filter(f=>x[f]===1&&find(ev[f][0])===a)}};
      par[a]=b;cn[b]+=cn[a]+1;
    }
    if(stop)return{k:0};
    for(let e=0;e<M;e++){
      if(x[e])continue;
      const a=find(ev[e][0]);if(a!==find(ev[e][1]))continue;
      if(cn[a]===tot&&perles(G,x,e))continue;
      if(put([e],2,1,()=>({c:'ferme',q:'Suivez la ligne teintée d’un bout à l’autre : ses deux extrémités se retrouvent voisines.',
        p:'Un trait entre ces deux bouts fermerait la boucle trop tôt : il resterait des perles ou des traits en dehors.',zc:[],ze:range(M).filter(f=>x[f]===1&&find(ev[f][0])===a)}))){if(first)return{k:2,d};break}
    }
    if(ch)continue;
    if(max<2)return{k:0};
    for(const q of T.cut){
      let on=0,un=0;for(const e of q.es){if(x[e]===1)on++;else if(!x[e])un++}
      let v=0;
      if(un===1)v=on%2?1:2;
      else if(un===2&&!on&&deux(G,x,q))v=1;
      if(v&&put(q.es,v,2,()=>({c:'frontiere',zc:q.z,q:`Regardez la frontière entre ${q.nom}. Combien de fois la boucle la traverse-t-elle ?`,
        p:un===2?`Il y a des perles ou des traits de part et d’autre de ${q.nom} : la boucle doit franchir la frontière au moins deux fois, et il ne reste que deux passages.`
          :`Une boucle franchit toujours une frontière un nombre pair de fois : à l’aller et au retour. Entre ${q.nom}, elle passe déjà ${on} fois et il ne reste qu’un passage inconnu.`}))&&first)return{k:2,d};
    }
  }
  return{k:0};
}
/* il y a une perle ou un trait de chaque côté de la frontière q */
function deux(G,x,q){
  let a=false,b=false;
  for(const c of G.pl){if(q.a(c))a=true;else b=true}
  if(!a||!b)for(let e=0;e<G.NV;e++)if(x[e]===1)for(const c of G.T.ev[e]){if(q.a(c))a=true;else b=true}
  return a&&b;
}

/* élimination directe : le passage e à la valeur v, avec ce qu'il impose aussitôt autour de lui, enfreint une règle */
function trial(G,x,e,v){
  const T=G.T,L=[e];let ko=null;
  x[e]=v;
  for(const n of T.nd[e]){
    const r=rul(G,x,n);if(!r)continue;
    if(r.bad){ko=dit(G,n,r.bad);break}
    for(const f of r.l)if(!x[f]){x[f]=r.v;L.push(f)}
  }
  for(let i=0;i<L.length&&!ko;i++)for(const n of T.nd[L[i]]){const r=rul(G,x,n);if(r&&r.bad){ko=dit(G,n,r.bad);break}}
  for(let i=0;i<L.length&&!ko;i++)if(x[L[i]]===1){
    const len=tour(T,x,L[i]);
    if(len&&!(len===total(G,x)&&perles(G,x,-1)))ko={c:'boucle',p:TOT,zc:[],ze:L.filter(f=>x[f]===1)};
  }
  for(const f of L)x[f]=0;
  return ko;
}
function look(G,x){
  for(let e=0;e<G.NV;e++)if(!x[e])for(let v=1;v<3;v++){const ko=trial(G,x,e,v);if(ko)return{e,v:3-v,no:v,ko}}
  return null;
}
function sweep(G,x){
  let n=0;
  for(let e=0;e<G.NV;e++)if(!x[e])for(let v=1;v<3;v++)if(trial(G,x,e,v)){x[e]=3-v;n++;break}
  return n;
}
/* hypothèse : une impossibilité apparaît en lim conséquences au plus ; de préférence celle qui permet ensuite de tout finir */
function bestHyp(G,x,max,lim,fin,cap){
  const o=[],vu=new Set();let best=null,bn=-1;
  for(const L of [3,6,10,14]){
    if(L>lim)break;
    for(let e=0;e<G.NV;e++){
      if(x[e]||vu.has(e))continue;
      if(Date.now()>fin)break;
      for(let v=1;v<3;v++){
        const y=x.slice(),tr=[];y[e]=v;
        const r=prop(G,y,1,false,L,tr);
        if(r.k===-1){vu.add(e);o.push({e,v:3-v,no:v,ko:r.ko,tr});break}
      }
    }
  }
  for(const h of o.slice(0,cap)){
    const y=x.slice();y[h.e]=h.v;
    const r=solve(G,max,0,y);
    if(r.ok)return{h,r};
    let n=0;for(const v of r.x)if(v)n++;
    if(n>bn){bn=n;best={h,r}}
    if(Date.now()>fin)break;
  }
  return best;
}
/* résolution complète : ok, t rang le plus haut (4 : hypothèse), lk éliminations directes, hyp hypothèses (une au plus) */
function solve(G,max,lim,x0,fin){
  const x=(x0||G.x0).slice();let lk=0;G.top=1;
  for(let k=0;k<400;k++){
    const r=prop(G,x,max,false,0,null);
    if(r.k===1)return{ok:true,t:G.top,lk,hyp:0,x};
    if(r.k===-1||max<3)break;
    const n=sweep(G,x);if(n){lk+=n;continue}
    if(lim){const b=bestHyp(G,x,max,lim,fin||Date.now()+1000,12);if(b&&b.r.ok)return{ok:true,t:4,lk:lk+b.r.lk,hyp:1,x:b.r.x}}
    break;
  }
  return{ok:false,t:G.top,lk,hyp:0,x};
}

/* ---------- génération ----------
   La boucle est le bord d'une région de carrés ; on pose toutes les perles possibles, puis on retouche la région là où
   le moteur bute, jusqu'à ce qu'il résolve tout. Restent à retirer les perles inutiles. */
const RING=[[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1]];
/* le carré c peut changer de camp sans trou, ni coupure, ni contact par un coin : nombre de voisins dans la région, sinon 0 */
function flipOk(R,w,h,c){
  const r=c/w|0,k=c%w,a=RING.map(([dr,dk])=>{const y=r+dr,z=k+dk;return y>=0&&y<h&&z>=0&&z<w&&R[y*w+z]?1:0});
  let t=0;for(let i=0;i<8;i++)if(a[i]!==a[(i+1)%8])t++;
  const q=a[0]+a[2]+a[4]+a[6];
  return t===2&&q<4?q:0;
}
function region(w,h,part){
  const N=w*h,R=new Array(N).fill(0),goal=Math.max(4,Math.round(N*part));let n=1;
  R[(h>>1)*w+(w>>1)]=1;
  for(let t=0;t<N*200&&n<goal;t++){
    const c=Math.random()*N|0;if(R[c])continue;
    const q=flipOk(R,w,h,c);
    if(q&&Math.random()<[0,1,.3,.1][q]){R[c]=1;n++}
  }
  for(let t=0;t<N*4;t++){
    const c=Math.random()*N|0,q=flipOk(R,w,h,c);if(!q)continue;
    if(R[c]?n<=goal*.9:n>=goal*1.1)continue;
    if((R[c]?-1:1)*(4-2*q)>=0||Math.random()<.2){R[c]=1-R[c];n+=R[c]?1:-1}
  }
  return R;
}
/* grille à perles complètes pour la région R, et ce que le moteur en résout ; u : passages restés inconnus (0 : tout est résolu) */
function juge(T,R,max){
  const dans=c=>c>=0&&R[c]?1:0,sol=T.ef.map(([a,b])=>dans(a)!==dans(b)?1:0),pe=new Array(T.N).fill(0);
  const va=(c,d)=>{const e=T.ad[c*4+d];return e>=0&&sol[e]===1};
  for(let c=0;c<T.N;c++){
    const D=range(4).filter(d=>va(c,d));if(D.length!==2)continue;
    const s=D.map(d=>va(T.nb[c*4+d],d));
    if(D[1]-D[0]===2){if(!s[0]||!s[1])pe[c]=2}
    else if(s[0]&&s[1])pe[c]=1;
  }
  const p={w:T.w,h:T.h,pe,giv:[],sol},r=solve(mk(p),max,0),unk=[];
  if(!r.ok)for(let e=0;e<T.M;e++)if(!r.x[e])unk.push(e);
  return{p,r,unk,u:r.ok?0:unk.length+1,len:sol.reduce((s,v)=>s+v,0)};
}
function gen(d){
  const [w,h,max,lim,part,want]=CFG[d],T=net(w,h),fw=w-1,fh=h-1,t0=Date.now(),el=()=>Date.now()-t0;
  let best=null,bs=-1,moins=null;
  for(let at=0;at<3000;at++){
    if(at&&el()>(best?650:900))break;
    const R=region(fw,fh,.42+Math.random()*.1);
    let cur=juge(T,R,Math.min(max,2)),rate=0;
    if(!moins||cur.u<moins.u)moins=cur;
    while(cur.u&&rate<160&&el()<900){
      rate++;
      if(!cur.unk.length)break;
      const F=T.ef[cur.unk[Math.random()*cur.unk.length|0]].filter(f=>f>=0);let f=F[Math.random()*F.length|0];
      if(Math.random()<.4){const o=RING[Math.random()*8|0],r=(f/fw|0)+o[0],k=f%fw+o[1];if(r<0||r>=fh||k<0||k>=fw)continue;f=r*fw+k}
      if(!flipOk(R,fw,fh,f))continue;
      R[f]=1-R[f];
      const q=juge(T,R,Math.min(max,2));
      if(q.len>=w*h*.5&&(q.u<=cur.u||Math.random()<.02)){if(q.u<cur.u)rate=0;cur=q;if(cur.u<moins.u)moins=cur}
      else R[f]=1-R[f];
    }
    if(cur.u)continue;
    const p=cur.p,L=shuffle(range(T.N).filter(c=>p.pe[c])),lo=Math.ceil(L.length*part);let left=L.length,r=cur.r;
    for(const c of L){
      if(left<=lo||el()>1050)break;
      const v=p.pe[c];p.pe[c]=0;
      const q=solve(mk(p),max,0);
      if(q.ok){r=q;left--}else p.pe[c]=v;
    }
    let s=r.t+Math.min(3,r.lk);
    if(lim)for(const c of L){
      if(!p.pe[c])continue;
      if(el()>1250)break;
      const v=p.pe[c];p.pe[c]=0;
      const q=solve(mk(p),max,lim,null,t0+1400);
      if(q.ok){if(q.hyp){s=10;break}}else p.pe[c]=v;
    }
    if(s>bs){bs=s;best=p}
    if(bs>=want)break;
  }
  if(best)return best;
  /* dernier recours : la grille la mieux résolue, avec quelques traits donnés là où les règles butent */
  const p=moins.p;
  for(let k=0;k<400;k++){
    const r=solve(mk(p),Math.min(max,2),0);if(r.ok)break;
    const l=range(T.M).filter(e=>p.sol[e]&&r.x[e]!==1);if(!l.length)break;
    p.giv.push(l[Math.random()*l.length|0]);
  }
  return p;
}

/* ---------- partie ---------- */
const deg=(T,x,c)=>{let n=0;for(const e of T.ne[c])if(x[e]===1)n++;return n};
/* la perle c enfreint sa règle avec les traits déjà posés */
function perr(T,pe,x,c){
  const D=range(4).filter(d=>{const e=T.ad[c*4+d];return e>=0&&x[e]===1});
  if(D.length>2)return true;
  const suit=d=>{const f=T.ad[T.nb[c*4+d]*4+d];return f>=0&&x[f]===1},fini=d=>deg(T,x,T.nb[c*4+d])>=2;
  if(pe===1)return(D.length===2&&D[1]-D[0]===2)||D.some(d=>!suit(d)&&fini(d));
  return D.length===2&&(D[1]-D[0]!==2||D.every(suit));
}
function won(S){
  const p=S.p,T=net(p.w,p.h),x=S.st.x;let f=-1,tot=0;
  for(let e=0;e<T.M;e++)if(x[e]===1){f=e;tot++}
  if(f<0)return false;
  for(let c=0;c<T.N;c++){
    const n=deg(T,x,c);if(n&&n!==2)return false;
    if(p.pe[c]&&(n!==2||perr(T,p.pe[c],x,c)))return false;
  }
  return tour(T,x,f)===tot;
}
function render(S){
  const p=S.p,T=net(p.w,p.h),{w,h}=p,x=S.st.x,W=w*U+2*PAD,H=h*U+2*PAD;
  const px=c=>(c%w+.5)*U+PAD,py=c=>((c/w|0)+.5)*U+PAD,seg=e=>{const [a,b]=T.ev[e];return`M${px(a)} ${py(a)}L${px(b)} ${py(b)}`};
  const gagne=S.done||won(S),faux=new Uint8Array(T.M);
  if(!gagne)for(let e=0;e<T.M;e++)if(x[e]===1&&tour(T,x,e))faux[e]=1; /* boucle fermée trop tôt */
  let fond='',cells='',lines='',red='',cr='',hits='',pl='',er='',gv='',nb=0,ok=0;
  for(let c=0;c<T.N;c++){
    const X=px(c),Y=py(c),v=p.pe[c],n=deg(T,x,c);
    fond+=`<rect class="f${((c/w|0)+c%w)%2}" x="${X-47}" y="${Y-47}" width="94" height="94" rx="14"/>`;
    cells+=`<rect class="cl" data-i="${c}" x="${X-47}" y="${Y-47}" width="94" height="94" rx="14"/>`;
    if(n>2)er+=`<circle class="er" cx="${X}" cy="${Y}" r="15"/>`;
    if(!v)continue;
    nb++;const mal=perr(T,v,x,c);if(n===2&&!mal)ok++;
    pl+=`<g class="pe${mal?' bad':''}"><ellipse cx="${X+3}" cy="${Y+8}" rx="33" ry="31" fill="#000" fill-opacity=".45"/><circle class="pr" cx="${X}" cy="${Y}" r="32" fill="url(#masyu-${v===1?'n':'b'})"/><ellipse cx="${X-10}" cy="${Y-14}" rx="11" ry="7" fill="#fff" fill-opacity="${v===1?.6:.95}" transform="rotate(-32 ${X-10} ${Y-14})"/>${mal?`<circle class="pm" cx="${X}" cy="${Y}" r="38"/>`:''}</g>`;
  }
  for(let e=0;e<T.M;e++){
    const [a,b]=T.ev[e];
    if(x[e]===1){if(faux[e])red+=seg(e);else lines+=seg(e)}
    else if(x[e]===2){const mx=(px(a)+px(b))/2,my=(py(a)+py(b))/2;cr+=`M${mx-9} ${my-9}l18 18M${mx+9} ${my-9}l-18 18`}
    hits+=`<path class="hit${e===CT.flash?' fl':''}" data-e="${e}" d="${seg(e)}"/>`;
  }
  for(const e of p.giv)gv+=seg(e);
  CT.board.className='msy'+(S.done?' won':'');
  CT.board.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" aria-hidden="true">${fond}<g class="co"><path class="c0" d="${lines+red}"/><path class="c1" d="${lines}"/><path class="c2" d="${lines}"/><path class="c3" d="${lines}"/><path class="cg" d="${gv}"/><path class="c1 rd" d="${red}"/></g>${pl}${er}<path class="cr" d="${cr}"/>${cells}${hits}</svg>`;
  CT.flash=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${ok}/${nb} perles enfilées`);
}

/* ---------- gestes : glisser de case en case, ou toucher le passage entre deux cases ---------- */
const pos=e=>{const b=CT.board.getBoundingClientRect(),u=CT.cs;return[(e.clientX-b.left)/u-PAD/U,(e.clientY-b.top)/u-PAD/U]};
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
const caseEn=(p,f)=>borne(Math.floor(f[1]),0,p.h-1)*p.w+borne(Math.floor(f[0]),0,p.w-1);
/* sens du geste : trait, gomme (on repart du bout d'une ligne en la remontant) ou croix */
function pas(S,v){
  const p=S.p,T=net(p.w,p.h),P=drag.path,cur=P[P.length-1].v,x=S.st.x;
  if(P.length>1&&P[P.length-2].v===v){const q=P.pop();x[q.e]=q.old;if(P.length===1)drag.val=-1;return}
  const d=range(4).find(i=>T.nb[cur*4+i]===v),e=T.ad[cur*4+d],old=x[e];
  if(drag.val<0){drag.val=S.pen===2?(old===2?0:2):(old===1&&deg(T,x,cur)===1?0:1);drag.de=old}
  const va=drag.val===1?old!==1:drag.val===2?old===0:old!==0&&old===drag.de;
  if(va&&!gOf(p).x0[e]){
    if(!drag.snap){CT.snap();drag.snap=true}
    x[e]=drag.val;
  }
  P.push({v,e,old});
}

/* ---------- aide graduée ---------- */
const EV={s2:1}; /* évidence que le joueur n'a pas besoin de marquer d'une croix */
const list=a=>(a||[]).map(v=>`[data-e="${v}"]`).join(',');
const step=(text,o,l)=>{const s={text,zone:o.zc||[],selZone:list(o.ze)};if(l)s.selFocus=list(l);return s};
const fin=(l,v)=>v===1?(l.length>1?'<b>La boucle suit les passages cerclés.</b>':'<b>La boucle suit le passage cerclé.</b>'):(l.length>1?'<b>Les passages cerclés sont fermés</b> : mettez-y une croix.':'<b>Le passage cerclé est fermé</b> : mettez-y une croix.');
function explain(S){
  const p=S.p,G=gOf(p),T=G.T,st=S.st.x,autour=e=>({zc:T.nd[e]});
  const joue=(l,v)=>S=>{CT.snap();for(const e of l)S.st.x[e]=v;return l[0]};
  const faux=range(T.M).filter(e=>st[e]&&(st[e]===1)!==(p.sol[e]===1));
  if(faux.length){
    const e=faux[0],z=autour(e);
    return{steps:[
      step(faux.length>1?`${faux.length} passages marqués ne vont pas avec la solution. Vérifiez d’abord la zone teintée.`:'Un passage marqué ne va pas avec la solution. Vérifiez la zone teintée.',z),
      step(st[e]===1?'Ce trait est de trop : relisez la règle des perles voisines.':'Cette croix est de trop : la boucle a besoin de ce passage.',z,[e])
    ],apply:joue([e],0),label:'Corriger'};
  }
  const x=Int8Array.from(st);let d=null;
  for(let k=0;k<600;k++){
    const r=prop(G,x,2,true,0,null);
    if(r.k!==2)break;
    if(!EV[r.d.c]){d=r.d;break}
    for(const e of r.d.l)x[e]=r.d.v;
  }
  if(d)return{steps:[step(d.q,d),step(`${d.p} ${fin(d.l,d.v)}`,d,d.l)],apply:joue(d.l,d.v),kind:d.c};
  const NOM=['','un trait','une croix'],l=look(G,x);
  if(l){
    const z=autour(l.e);
    return{steps:[
      step('Aucune règle ne conclut seule ici, mais un passage de cette zone n’a qu’une valeur possible. Essayez-les du regard.',z),
      step(`Que donnerait ${NOM[l.no]} sur le passage cerclé, avec ce que cela impose juste à côté ?`,z,[l.e]),
      step(`Avec ${NOM[l.no]} ici, ${l.ko.p}. ${fin([l.e],l.v)}`,l.ko,[l.e])
    ],apply:joue([l.e],l.v),kind:'regard'};
  }
  const b=bestHyp(G,x,3,14,Date.now()+1000,1e9);
  if(b){
    const q=b.h,z=autour(q.e);
    return{steps:[
      step('Les règles directes ne suffisent plus : c’est l’endroit de faire une hypothèse, la seule dont cette grille ait besoin. Cherchez dans la zone teintée.',z),
      step(`Supposez ${NOM[q.no]} sur le passage cerclé, et suivez les conséquences de proche en proche.`,z,[q.e]),
      step(`Avec ${NOM[q.no]} ici, les passages teintés sont fixés l’un après l’autre, et ${q.ko.p}. C’est impossible. ${fin([q.e],q.v)}`,{zc:q.ko.zc,ze:q.tr.concat(q.ko.ze||[])},[q.e])
    ],apply:joue([q.e],q.v),kind:'hypothese'};
  }
  const e=range(T.M).find(f=>p.sol[f]&&x[f]!==1);if(e===undefined)return null;
  return{steps:[step('Pas de déduction immédiate. Regardez la zone teintée : par où la boucle peut-elle passer ?',autour(e)),step(`La boucle passe par ici. ${fin([e],1)}`,autour(e),[e])],apply:joue([e],1)};
}

const CSS=`
#app.gm-masyu{--sc1:light-dark(#efe1f4,#2a1633);--sc2:light-dark(#b98fcb,#110716);--mk:light-dark(rgba(90,40,115,.12),rgba(215,160,240,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='160'%3E%3Cpath d='M20 20h90v60h50v60H60V90H20z' fill='none' stroke='%23000' stroke-width='4' stroke-linejoin='round'/%3E%3Ccircle cx='65' cy='20' r='11'/%3E%3Ccircle cx='110' cy='80' r='11'/%3E%3Ccircle cx='110' cy='140' r='11'/%3E%3Ccircle cx='20' cy='55' r='11'/%3E%3C/svg%3E") center/180px 160px}
.msy{--hint:#8fc4ff;--err:#ff7a6b;border-radius:16px;background:var(--tx-feutre),radial-gradient(120% 90% at 50% 20%,#6d3a80,#43204f 60%,#2f1538);box-shadow:inset 0 4px 12px rgba(0,0,0,.6),0 0 0 3px #e8c777,0 0 0 8px light-dark(#8a5a2c,#5a3a1a),0 0 0 9.5px light-dark(#5e3a18,#2f1c0a),0 22px 40px -4px var(--shd)}
.msy svg{display:block;overflow:visible}
.msy .f0{fill:#fff;fill-opacity:.055}
.msy .f1{fill:#fff;fill-opacity:.1}
.msy .co path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.msy .c0{stroke:#000;stroke-opacity:.42;stroke-width:18;transform:translate(3px,6px)}
.msy .c1{stroke:#7a5410;stroke-width:17}
.msy .c2{stroke:#f0cf72;stroke-width:12}
.msy .c3{stroke:#fff8dc;stroke-width:4;stroke-dasharray:7 6;stroke-linecap:butt!important;stroke-opacity:.85}
.msy .cg{stroke:#fff;stroke-width:6}
.msy .rd{stroke:#ea5446;stroke-width:15}
.msy .cr{stroke:#f3dcfb;stroke-opacity:.75;stroke-width:5;stroke-linecap:round;fill:none}
.msy .pm{fill:none;stroke:var(--err);stroke-width:6;stroke-dasharray:12 7}
.msy .er{fill:var(--err);stroke:#fff;stroke-width:3}
.msy .cl{fill:transparent}
.msy .hit{fill:none;stroke:transparent;stroke-width:34;stroke-linecap:round}
.msy .cl.ct-hz{fill:color-mix(in srgb,var(--hint) 24%,transparent);outline:none!important}
.msy .hit.ct-hz{stroke:color-mix(in srgb,var(--hint) 42%,transparent);outline:none!important}
.msy .hit.ct-hc{stroke:var(--hint);stroke-opacity:.8;outline:none!important;animation:msyh 1.2s ease-in-out infinite!important}
@keyframes msyh{50%{stroke-opacity:.35}}
.msy .hit.fl{animation:msyf .8s ease 2}
@keyframes msyf{50%{stroke:#fff6d8}}
.msy.won .pe{animation:msyw .9s ease 2;transform-box:fill-box;transform-origin:center}
@keyframes msyw{40%{transform:scale(1.14)}}
@media(prefers-reduced-motion:reduce){.msy.won .pe,.msy .hit.fl,.msy .hit.ct-hc{animation:none!important}}`;

const spec={
  name:'Masyu',alias:'Boucle et perles',fam:'grilles',ord:16,pal:'plum',noun:'grille',labelName:'Grille',
  rule:'Tracez une seule boucle qui enfile toutes les perles : on tourne sur les noires, on traverse les blanches tout droit.',
  rules:`<ul><li>La boucle passe de case en case, en haut, en bas, à gauche ou à droite, sans jamais se croiser. Elle n’a pas besoin de passer par toutes les cases, mais elle passe par toutes les perles.</li><li><b>Perle noire</b> : la boucle y tourne, et va tout droit dans la case juste avant et dans la case juste après.</li><li><b>Perle blanche</b> : la boucle la traverse tout droit, et tourne dans la case juste avant, dans la case juste après, ou dans les deux.</li></ul><p>Avec « Tracer », glissez le doigt de case en case ; revenir en arrière efface, et repartir du bout d’une ligne en la remontant l’efface aussi. Touchez l’espace entre deux cases pour poser ou retirer un seul trait. Avec « Croix », les mêmes gestes marquent les passages fermés. Une perle dont la règle est enfreinte est entourée de rouge. Il arrive qu’un trait soit donné au départ : un filet blanc le signale, et il ne s’efface pas.</p><p>En facile, les perles et les cases voisines suffisent. En moyen s’ajoutent les frontières que la boucle franchit un nombre pair de fois ; en difficile, il faut écarter d’un regard le trait impossible. De facile à difficile, rien n’est à supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><radialGradient id="v-masyu-b" cx=".4" cy=".2" r="1"><stop stop-color="#9a5cb3"/><stop offset="1" stop-color="#321440"/></radialGradient><radialGradient id="v-masyu-w" cx=".36" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".55" stop-color="#f3e9ee"/><stop offset="1" stop-color="#b59fb0"/></radialGradient><radialGradient id="v-masyu-n" cx=".36" cy=".3" r=".8"><stop stop-color="#7d7a90"/><stop offset=".45" stop-color="#2d2a3a"/><stop offset="1" stop-color="#08070d"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-masyu-b)"/><g fill="#fff" fill-opacity=".07"><rect x="6" y="6" width="26" height="26" rx="5"/><rect x="64" y="6" width="26" height="26" rx="5"/><rect x="35" y="35" width="26" height="26" rx="5"/><rect x="6" y="64" width="26" height="26" rx="5"/><rect x="64" y="64" width="26" height="26" rx="5"/></g><g fill="none" stroke-linejoin="round"><path d="M19 19H77V48H48V77H19z" stroke="#000" stroke-opacity=".4" stroke-width="6" transform="translate(1 3)"/><path d="M19 19H77V48H48V77H19z" stroke="#7a5410" stroke-width="6"/><path d="M19 19H77V48H48V77H19z" stroke="#f3d47a" stroke-width="4"/><path d="M19 19H77V48H48V77H19z" stroke="#fffbe6" stroke-width="1.3" stroke-dasharray="2.4 2"/></g><g fill="#000" fill-opacity=".4"><circle cx="20" cy="22" r="10.5"/><circle cx="49" cy="22" r="10.5"/><circle cx="20" cy="51" r="10.5"/></g><circle cx="19" cy="19" r="10.5" fill="url(#v-masyu-n)"/><circle cx="48" cy="19" r="10.5" fill="url(#v-masyu-w)"/><circle cx="19" cy="48" r="10.5" fill="url(#v-masyu-w)"/><g fill="#fff" fill-opacity=".8"><ellipse cx="15.5" cy="14.5" rx="3.4" ry="2" transform="rotate(-32 15.5 14.5)"/><ellipse cx="44.5" cy="14.5" rx="3.4" ry="2" transform="rotate(-32 44.5 14.5)"/><ellipse cx="15.5" cy="43.5" rx="3.4" ry="2" transform="rotate(-32 15.5 43.5)"/></g>`,
  glyph:`<path d="M12 12h24v13H25v12H12z" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><circle cx="24.5" cy="12" r="5.6" fill="#fff"/><circle cx="12" cy="12" r="5.2" fill="var(--field)" stroke="#fff" stroke-width="2.6"/><circle cx="12" cy="24.5" r="5.6" fill="#fff"/>`,
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}`,
  setup(ct){
    CT=ct;ct.css(CSS);
    ct.sprite(`<symbol id="masyu-t" viewBox="0 0 24 24"><path d="M5 18V6h14v8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="17.5" r="3.4" fill="currentColor"/></symbol><symbol id="masyu-x" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></symbol>
<radialGradient id="masyu-b" cx=".36" cy=".3" r=".8"><stop stop-color="#ffffff"/><stop offset=".55" stop-color="#f4ebf0"/><stop offset=".85" stop-color="#cbb6c6"/><stop offset="1" stop-color="#a48c9f"/></radialGradient><radialGradient id="masyu-n" cx=".36" cy=".3" r=".8"><stop stop-color="#77748c"/><stop offset=".4" stop-color="#2e2b3b"/><stop offset="1" stop-color="#07060b"/></radialGradient>`);
  },
  gen,
  init(p){const x=new Array(p.sol.length).fill(0);for(const e of p.giv)x[e]=1;return{st:{x},pen:1}},
  fit(S,W,H){
    const {w,h}=S.p,a=w+2*PAD/U,b=h+2*PAD/U,cs=Math.max(20,Math.min(60,Math.floor(Math.min(W/a,H/b)*2)/2));
    CT.cs=cs;CT.board.style.cssText=`width:${a*cs}px;height:${b*cs}px`;
  },
  tools(S,{undo,hint}){
    const b=(v,i,t)=>`<button data-act="pen" data-v="${v}" aria-pressed="${(S.pen===2?2:1)===v}">${CT.pic(i)}${t}</button>`;
    return`<div class="trow" style="grid-auto-flow:row;grid-template-columns:minmax(0,2fr) repeat(2,minmax(0,1fr))"><div class="seg pen" role="group" aria-label="Outil">${b(1,'masyu-t','Tracer')}${b(2,'masyu-x','Croix')}</div>${undo}${hint}</div>`;
  },
  render,won,explain,
  down(S,e){
    const f=pos(e);
    drag={S,f,path:[{v:caseEn(S.p,f),e:-1,old:0}],val:-1,de:0,snap:false,loin:false,avant:JSON.stringify(S.st)};
    CT.capture(e);
  },
  move(S,e){
    if(!drag||drag.S!==S)return;
    const p=S.p,w=p.w,f=pos(e);
    if(Math.hypot(f[0]-drag.f[0],f[1]-drag.f[1])>.35)drag.loin=true;
    const c=caseEn(p,f),k=c%w,r=c/w|0;
    if(Math.max(Math.abs(f[0]-k-.5),Math.abs(f[1]-r-.5))>.42)return; /* zone centrale de la case : évite les faux pas en diagonale */
    let ch=false;
    for(let g=0;g<w+p.h;g++){
      const cur=drag.path[drag.path.length-1].v,dr=r-(cur/w|0),dk=k-cur%w;
      if(!dr&&!dk)break;
      pas(S,Math.abs(dr)>=Math.abs(dk)?cur+Math.sign(dr)*w:cur+Math.sign(dk));ch=true;
    }
    if(ch)CT.render();
  },
  up(S,ev,cancel){
    const d=drag;drag=null;
    if(!d||d.S!==S)return;
    if(d.snap){
      if(JSON.stringify(S.st)===d.avant){S.hist.pop();CT.render();return}
    }else{
      if(cancel||d.loin)return;
      const p=S.p,T=net(p.w,p.h),c=caseEn(p,d.f),dx=d.f[0]-c%p.w-.5,dy=d.f[1]-(c/p.w|0)-.5;
      if(Math.max(Math.abs(dx),Math.abs(dy))<.2)return;
      const e=T.ad[c*4+(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))],v=S.pen===2?2:1;
      if(e<0||gOf(p).x0[e])return;
      CT.snap();S.st.x[e]=S.st.x[e]===v?0:v;
    }
    CT.render();CT.save();CT.check();
  },
  finish(){drag=null}
};
(window.CTQ=window.CTQ||[]).push(['masyu',spec]);
})();
