/* Casse-tête : Voies ferrées (Une seule ligne). Relier la gare A (bord gauche) à la gare B (bord bas ou droit) par une voie unique ;
   les nombres du bord donnent le nombre de cases occupées par la voie dans chaque ligne et chaque colonne.
   p = {w,h,a,b,bs:[bord de B : 1 droite, 2 bas],rl:[cases par ligne],cl:[cases par colonne],giv:[cases données, gares comprises],sol:[0 | 1 par passage]}
   S.st = {x} : d'abord un nombre par passage entre cases voisines (0 inconnu, 1 voie, 2 barré), puis un par case (0 inconnu, 1 la voie y passe, 2 vide).
   Passages : les horizontaux (rangée × (w-1) + colonne), puis les verticaux (rangée × w + colonne). */
(()=>{
let CT,drag=null;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
/* largeur, hauteur, rang des règles admises, longueur de l'hypothèse (0 : aucune), tronçons donnés au moins (hors gares), difficulté visée */
const CFG={facile:[6,6,1,0,4,1],moyen:[7,8,2,0,3,2],difficile:[9,9,3,0,1,4],expert:[10,10,3,14,0,10]};
const U=100,ML=66,MT=74,MN=74,MG=66; /* marges : gare A, nombres du haut, nombres de droite, gare B */
const mr=p=>MN+(p.bs===1?MG:0),mb=p=>p.bs===2?MG:14;

/* ---------- structure ----------
   directions : 0 haut, 1 droite, 2 bas, 3 gauche. li : cases de chaque ligne puis de chaque colonne.
   Variables du moteur : M passages, puis N cases. Nœuds : N cases, puis h lignes et w colonnes. */
const NET={};
function net(w,h){
  const key=w+'x'+h;if(NET[key])return NET[key];
  const N=w*h,nH=h*(w-1),ev=[],ad=new Array(N*4).fill(-1),nb=new Array(N*4).fill(-1);
  const lie=(a,b,d)=>{const e=ev.length;ev.push([a,b]);ad[a*4+d]=e;ad[b*4+(d+2)%4]=e;nb[a*4+d]=b;nb[b*4+(d+2)%4]=a};
  for(let r=0;r<h;r++)for(let k=0;k<w-1;k++)lie(r*w+k,r*w+k+1,1);
  for(let r=0;r<h-1;r++)for(let k=0;k<w;k++)lie(r*w+k,(r+1)*w+k,2);
  const M=ev.length,ne=range(N).map(c=>range(4).map(d=>ad[c*4+d]).filter(e=>e>=0));
  const li=[...range(h).map(r=>range(w).map(k=>r*w+k)),...range(w).map(k=>range(h).map(r=>r*w+k))];
  const nd=[...ev,...range(N).map(c=>[c,N+(c/w|0),N+h+c%w])];
  return NET[key]={w,h,N,nH,M,ev,ad,nb,ne,li,nd};
}
function mk(p){
  const T=net(p.w,p.h),{w,h,N,M,nH}=T,tg=[...p.rl,...p.cl],xt=new Int8Array(N),cut=[];
  xt[p.a]++;xt[p.b]++;
  const G={T,a:p.a,b:p.b,xt,tg,TOT:p.rl.reduce((s,v)=>s+v,0),NN:N+h+w,NV:M+N,top:1,x0:new Int8Array(M+N),par:new Int16Array(N),sz:new Int16Array(N),cut};
  for(const c of p.giv){for(const e of T.ne[c])G.x0[e]=p.sol[e]?1:2;G.x0[M+c]=1}
  /* frontières droites : la voie les franchit un nombre impair de fois si elles séparent les gares, pair sinon */
  const pose=(nom,es,z,da,db,avant,apres)=>{const odd=da!==db;cut.push({nom,es,z,odd,deux:!odd&&(da?apres:avant)>0})};
  let s=0;
  for(let r=0;r<h-1;r++){s+=p.rl[r];pose('ces deux lignes',range(w).map(k=>nH+r*w+k),[...T.li[r],...T.li[r+1]],(p.a/w|0)<=r,(p.b/w|0)<=r,s,G.TOT-s)}
  s=0;
  for(let k=0;k<w-1;k++){s+=p.cl[k];pose('ces deux colonnes',range(h).map(r=>r*(w-1)+k),[...T.li[h+k],...T.li[h+k+1]],p.a%w<=k,p.b%w<=k,s,G.TOT-s)}
  return G;
}
const GC=new WeakMap();
const gOf=p=>{let G=GC.get(p);if(!G){G=mk(p);GC.set(p,G)}return G};

/* ---------- règles directes d'une case ou d'une ligne : {bad} impossibilité, {l,v,c} variables à fixer, null ---------- */
function rul(G,x,n){
  const T=G.T,M=T.M;
  if(n>=T.N){
    const L=T.li[n-T.N],t=G.tg[n-T.N];let on=0,un=0;
    for(let i=0;i<L.length;i++){const v=x[M+L[i]];if(v===1)on++;else if(!v)un++}
    if(on>t)return{bad:'l+'};
    if(on+un<t)return{bad:'l-'};
    if(!un)return null;
    if(on===t)return{l:L.map(c=>M+c),v:2,c:'lp'};
    if(on+un===t)return{l:L.map(c=>M+c),v:1,c:'lj'};
    return null;
  }
  const es=T.ne[n],u=x[M+n];let on=G.xt[n],un=0;
  for(let i=0;i<es.length;i++){const v=x[es[i]];if(v===1)on++;else if(!v)un++}
  if(on>2)return{bad:'c3'};
  if(u===2){if(on)return{bad:'c2'};return un?{l:es,v:2,c:'vide'}:null}
  if(on===1&&!un)return{bad:'c1'};
  if(u===1&&on+un<2)return{bad:'c0'};
  if(!u&&on)return{l:[M+n],v:1,c:'ici'};
  if(!u&&un<2)return{l:[M+n],v:2,c:'cul'};
  if(!un)return null;
  if(on===2)return{l:es,v:2,c:'s2'};
  if(u===1&&on+un===2)return{l:es,v:1,c:'deux'};
  return null;
}
const nomL=(T,i)=>i<T.h?`la ligne ${i+1}`:`la colonne ${i-T.h+1}`;
function dit(G,n,c){
  const T=G.T,i=n-T.N,o=i>=0?{c,zc:T.li[i],zl:[i]}:{c,zc:[n]},t=i>=0?G.tg[i]:0,L=i>=0?nomL(T,i):'';
  switch(c){
    case 'l+':o.p=`${L} aurait plus de ${t} case${t>1?'s':''} de voie`;break;
    case 'l-':o.p=`${L} ne pourrait plus avoir ${t} case${t>1?'s':''} de voie`;break;
    case 'c3':o.p='la voie aurait un embranchement';break;
    case 'c2':o.p='la voie passerait par une case qui doit rester vide';break;
    case 'c1':o.p='la voie s’arrêterait dans une case, sans pouvoir continuer';break;
    case 'c0':o.p='une case où la voie doit passer n’aurait plus deux ouvertures';break;
    case 'lp':o.q=`Comptez les cases de voie dans ${L}.`;o.p=t>1?`Les ${t} cases de voie de ${L} sont déjà connues : tout le reste est vide.`:t?`La seule case de voie de ${L} est déjà connue : tout le reste est vide.`:`Aucune voie ne passe dans ${L}.`;break;
    case 'lj':o.q=`Combien de cases restent possibles dans ${L} ?`;o.p=`Il ne reste que ${t} case${t>1?'s':''} possible${t>1?'s':''} dans ${L}, en comptant celles qui sont connues, et il en faut ${t} : la voie passe par toutes.`;break;
    case 'vide':o.p='Cette case est vide : aucune voie n’y entre.';o.q='Cette case est vide. Que deviennent ses côtés ?';break;
    case 'ici':o.p='Une voie touche cette case : elle est occupée.';o.q='Une voie touche cette case.';break;
    case 's2':o.p='La voie de cette case est complète.';o.q='La voie de cette case est-elle complète ?';break;
    case 'cul':o.q='Par combien de côtés la voie peut-elle encore entrer dans cette case ?';o.p='Il faut une entrée et une sortie. Il reste moins de deux côtés ouverts à cette case : la voie n’y passe pas.';break;
    case 'deux':o.q='La voie passe par cette case. Par où peut-elle entrer et sortir ?';o.p='La voie passe ici, et il ne reste que deux côtés possibles : ce sont l’entrée et la sortie.';break;
  }
  return o;
}
const BOUCLE='la voie tournerait en rond',TOT='la voie arriverait à la gare B avant d’être passée par toutes ses cases';
/* longueur du circuit fermé qui passe par le passage g, 0 s'il est ouvert */
function tour(T,x,g){
  const s=T.ev[g][0];let v=T.ev[g][1],pe=g,len=1;
  while(v!==s){
    let nx=-1;for(const f of T.ne[v])if(f!==pe&&x[f]===1){nx=f;break}
    if(nx<0||len>T.M)return 0;
    pe=nx;v=T.ev[nx][0]===v?T.ev[nx][1]:T.ev[nx][0];len++;
  }
  return len;
}
/* cases parcourues depuis la gare A en suivant la voie posée */
function trajet(T,x,a){
  const P=[a];let v=a,pe=-1;
  while(P.length<=T.N){
    let nx=-1;for(const f of T.ne[v])if(f!==pe&&x[f]===1){nx=f;break}
    if(nx<0)break;
    pe=nx;v=T.ev[nx][0]===v?T.ev[nx][1]:T.ev[nx][0];P.push(v);
  }
  return P;
}

/* ---------- moteur ----------
   Applique les règles de rang ≤ max jusqu'au bout : {k:1} voie complète, {k:0} bloqué, {k:-1,ko} impossibilité.
   first : renvoie la première déduction {k:2,d} sans l'appliquer. tr : journal des variables fixées, lim déductions au plus (hypothèse).
   Rang 1 : comptes, entrée et sortie d'une case, circuit ou arrivée prématurée ; 2 : dernière case d'une ligne, frontières ;
   3 (dans solve) : élimination directe. */
function prop(G,x,max,first,lim,tr){
  const T=G.T,{M,N,ev}=T,par=G.par,sz=G.sz;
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
    for(let n=0;n<G.NN;n++){
      const r=rul(G,x,n);if(!r)continue;
      if(r.bad)return{k:-1,ko:dit(G,n,r.bad)};
      if(!stop&&put(r.l,r.v,1,()=>dit(G,n,r.c))&&first)return{k:2,d};
    }
    if(ch)continue;
    for(let c=0;c<N;c++){par[c]=c;sz[c]=1}
    const suite=r=>range(M).filter(f=>x[f]===1&&find(ev[f][0])===r);
    for(let e=0;e<M;e++){
      if(x[e]!==1)continue;
      const a=find(ev[e][0]),b=find(ev[e][1]);
      if(a===b)return{k:-1,ko:{c:'boucle',p:BOUCLE,zc:[],ze:suite(a)}};
      par[a]=b;sz[b]+=sz[a];
    }
    const ra=find(G.a),rb=find(G.b);
    if(ra===rb)return sz[ra]===G.TOT?{k:1}:{k:-1,ko:{c:'tot',p:TOT,zc:[],ze:suite(ra)}};
    if(stop)return{k:0};
    for(let e=0;e<M;e++){
      if(x[e])continue;
      const a=find(ev[e][0]),b=find(ev[e][1]);
      if(a===b){
        if(put([e],2,1,()=>({c:'rond',q:'Suivez le tronçon teinté d’un bout à l’autre : ses deux extrémités se retrouvent voisines.',p:'Relier ces deux bouts ferait tourner la voie en rond.',zc:[],ze:suite(a)}))){if(first)return{k:2,d};break}
      }else if(((a===ra&&b===rb)||(a===rb&&b===ra))&&sz[a]+sz[b]!==G.TOT){
        if(put([e],2,1,()=>({c:'tot',q:'Les deux tronçons teintés partent chacun d’une gare. Peuvent-ils déjà se rejoindre ?',p:`Relier ces deux tronçons terminerait la ligne avec ${sz[a]+sz[b]} cases, alors que les nombres du bord en demandent ${G.TOT} en tout.`,zc:[G.a,G.b],ze:[...suite(a),...suite(b)]}))){if(first)return{k:2,d};break}
      }
    }
    if(ch)continue;
    if(max<2)return{k:0};
    /* une seule case encore à trouver dans une ligne : la voie ne peut pas y longer deux cases inconnues */
    for(let i=0;i<T.li.length;i++){
      const L=T.li[i];let on=0;for(const c of L)if(x[M+c]===1)on++;
      if(G.tg[i]-on!==1)continue;
      const l=[];for(let j=0;j+1<L.length;j++)if(!x[M+L[j]]&&!x[M+L[j+1]])l.push(T.ad[L[j]*4+(i<T.h?1:2)]);
      if(put(l,2,2,()=>({c:'derniere',zc:L,zl:[i],q:`Combien de cases de voie manque-t-il à ${nomL(T,i)} ?`,p:`Il ne manque qu’une case à ${nomL(T,i)}. La voie ne peut donc pas y passer d’une case inconnue à une autre : cela en ferait deux.`}))&&first)return{k:2,d};
    }
    if(ch)continue;
    for(const q of G.cut){
      let on=0,un=0;for(const e of q.es){if(x[e]===1)on++;else if(!x[e])un++}
      let v=0;
      if(un===1)v=(on+1)%2===(q.odd?1:0)?1:2;
      else if(un===2&&!on&&q.deux)v=1;
      if(v&&put(q.es,v,2,()=>({c:'frontiere',zc:q.z,q:`Regardez la frontière entre ${q.nom}. Combien de fois la voie doit-elle la franchir ?`,
        p:un===2?`Les deux gares sont du même côté, et il y a de la voie de l’autre : il faut un aller et un retour, et il ne reste que deux passages entre ${q.nom}.`
          :`${q.odd?'Les deux gares sont de part et d’autre : la voie franchit cette frontière un nombre impair de fois.':'Les deux gares sont du même côté : la voie franchit cette frontière un nombre pair de fois.'} Elle la franchit déjà ${on} fois, et il ne reste qu’un passage inconnu.`}))&&first)return{k:2,d};
    }
  }
  return{k:0};
}

/* élimination directe : la variable e à la valeur v, avec ce qu'elle impose aussitôt autour d'elle, enfreint une règle */
function trial(G,x,e,v){
  const T=G.T,L=[e];let ko=null,voie=false;
  x[e]=v;
  for(const n of T.nd[e]){
    for(let j=0;j<3&&!ko;j++){
      const r=rul(G,x,n);if(!r)break;
      if(r.bad){ko=dit(G,n,r.bad);break}
      for(const f of r.l)if(!x[f]){x[f]=r.v;L.push(f)}
    }
    if(ko)break;
  }
  for(let i=0;i<L.length&&!ko;i++)for(const n of T.nd[L[i]]){const r=rul(G,x,n);if(r&&r.bad){ko=dit(G,n,r.bad);break}}
  for(let i=0;i<L.length&&!ko;i++)if(L[i]<T.M&&x[L[i]]===1){
    voie=true;
    if(tour(T,x,L[i]))ko={c:'boucle',p:BOUCLE,zc:[],ze:L.filter(f=>f<T.M&&x[f]===1)};
  }
  if(voie&&!ko){const P=trajet(T,x,G.a);if(P[P.length-1]===G.b&&P.length!==G.TOT)ko={c:'tot',p:TOT,zc:P}}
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
   Trajet simple de A à B, allongé par des détours et brassé ; puis des tronçons sont donnés là où le moteur bute, et retirés s'ils sont inutiles. */
function chemin(w,h){
  const N=w*h,a=Math.random()*h|0,bs=Math.random()<.6?2:1,P=[];
  if(bs===2){
    const kb=1+(Math.random()*(w-1)|0);
    for(let k=0;k<=kb;k++)P.push(a*w+k);
    for(let r=a+1;r<h;r++)P.push(r*w+kb);
  }else{
    const rb=Math.random()*h|0,kx=Math.random()*w|0;
    for(let k=0;k<=kx;k++)P.push(a*w+k);
    for(let r=a;r!==rb;){r+=Math.sign(rb-a);P.push(r*w+kx)}
    for(let k=kx+1;k<w;k++)P.push(rb*w+k);
  }
  const pris=new Uint8Array(N);for(const c of P)pris[c]=1;
  const goal=Math.round(N*(.48+Math.random()*.12));
  for(let t=0,fin=N*4;t<6000&&fin>0;t++){
    if(P.length>=goal)fin--;
    if(P.length<goal&&Math.random()<.6){
      /* détour : deux cases libres à côté de deux cases qui se suivent */
      const i=Math.random()*(P.length-1)|0,c=P[i],n=P[i+1],s=Math.random()<.5?1:-1;let y;
      if(Math.abs(n-c)===1&&w>1&&(c/w|0)===(n/w|0)){const r=(c/w|0)+s;if(r<0||r>=h)continue;y=s*w}
      else{const k=c%w+s;if(k<0||k>=w)continue;y=s}
      if(pris[c+y]||pris[n+y])continue;
      pris[c+y]=pris[n+y]=1;P.splice(i+1,0,c+y,n+y);
    }else if(P.length>2){
      /* virage basculé de l'autre côté */
      const i=1+(Math.random()*(P.length-2)|0),u=P[i-1],v=P[i+1];
      if((u/w|0)===(v/w|0)||u%w===v%w)continue;
      const y=u+v-P[i];if(pris[y])continue;
      pris[P[i]]=0;pris[y]=1;P[i]=y;
    }
  }
  return{P,bs};
}
function pose(w,h){
  const T=net(w,h),{P,bs}=chemin(w,h),sol=new Array(T.M).fill(0),rl=new Array(h).fill(0),cl=new Array(w).fill(0);
  P.forEach((c,i)=>{rl[c/w|0]++;cl[c%w]++;if(i)sol[T.ne[c].find(e=>T.ev[e].includes(P[i-1]))]=1});
  return{P,p:{w,h,a:P[0],b:P[P.length-1],bs,rl,cl,giv:[P[0],P[P.length-1]],sol}};
}
function gen(d){
  const [w,h,max,lim,mini,want]=CFG[d],T=net(w,h),t0=Date.now(),el=()=>Date.now()-t0;let best=null,bs=-1e9;
  for(let at=0;at<3000;at++){
    if(best&&el()>650)break;
    const {P,p}=pose(w,h);let r=solve(mk(p),max,0);
    while(!r.ok){
      const l=P.filter(c=>!p.giv.includes(c)&&T.ne[c].some(e=>!r.x[e]));if(!l.length)break;
      p.giv.push(l[Math.random()*l.length|0]);r=solve(mk(p),max,0);
    }
    if(!r.ok)continue;
    const reste=shuffle(P.filter(c=>!p.giv.includes(c)));
    while(p.giv.length-2<mini&&reste.length)p.giv.push(reste.pop());
    const sans=c=>{const g=p.giv;p.giv=g.filter(y=>y!==c);return g};
    for(const c of shuffle(p.giv.slice(2))){
      if(p.giv.length-2<=mini||el()>1000)break;
      const g=sans(c),q=solve(mk(p),max,0);
      if(q.ok)r=q;else p.giv=g;
    }
    r=solve(mk(p),max,0);
    let s=r.t+Math.min(3,r.lk);
    if(lim)for(const c of shuffle(p.giv.slice(2))){
      if(el()>1200)break;
      const g=sans(c),q=solve(mk(p),max,lim,null,t0+1400);
      if(q.ok){if(q.hyp){s=10;break}}else p.giv=g;
    }
    const note=s*4-Math.max(0,p.giv.length-2-mini);
    if(note>bs){bs=note;best=p}
    if(s>=want&&p.giv.length-2<=mini+3)break;
  }
  return best;
}

/* ---------- partie ---------- */
const deg=(G,x,c)=>{let n=G.xt[c];for(const e of G.T.ne[c])if(x[e]===1)n++;return n};
function won(S){
  const p=S.p,G=gOf(p),T=G.T,x=S.st.x,P=trajet(T,x,G.a);let n=0;
  for(let e=0;e<T.M;e++)if(x[e]===1)n++;
  if(P[P.length-1]!==G.b||P.length!==G.TOT||n!==P.length-1)return false;
  const c=new Array(T.li.length).fill(0);
  for(const y of P){c[y/p.w|0]++;c[T.h+y%p.w]++}
  return c.every((v,i)=>v===G.tg[i]);
}
/* directions de la voie dans la case c, quais des gares compris */
function dirs(p,T,x,c){
  const D=range(4).filter(d=>{const e=T.ad[c*4+d];return(e>=0&&x[e]===1)||(c===p.a&&d===3)||(c===p.b&&d===p.bs)});
  return D;
}
function render(S){
  const p=S.p,G=gOf(p),T=G.T,{w,h}=p,{M,N}=T,x=S.st.x,gv=new Set(p.giv),W=w*U+ML+mr(p),H=h*U+MT+mb(p);
  let sol='',voie='',marq='',cells='',hits='',er='',num='',ok=0;
  const use=(id,X,Y,a)=>`<use href="#rails-${id}" transform="translate(${X} ${Y})${a?` rotate(${a} 50 50)`:''}"/>`;
  const rond=new Uint8Array(N);
  for(let e=0;e<M;e++)if(x[e]===1&&tour(T,x,e)){rond[T.ev[e][0]]=1;rond[T.ev[e][1]]=1}
  for(let c=0;c<N;c++){
    const X=c%w*U,Y=(c/w|0)*U,D=dirs(p,T,x,c),u=x[M+c];
    sol+=`<rect class="so s${((c/w|0)+c%w)%2}${gv.has(c)?' gv':''}${rond[c]?' ko':''}" x="${X+1}" y="${Y+1}" width="98" height="98" rx="7"/>`;
    if(gv.has(c))sol+=`<path class="cl4" d="M${X+10} ${Y+10}h0M${X+90} ${Y+10}h0M${X+10} ${Y+90}h0M${X+90} ${Y+90}h0"/>`;
    if(D.length)ok++;
    if(D.length===2){
      if(D[1]-D[0]===2)voie+=use('dr',X,Y,D[0]*90);
      else voie+=use('co',X,Y,D[0]===0&&D[1]===3?270:D[0]*90);
    }else for(const d of D)voie+=use('de',X,Y,d*90);
    if(D.length>2)er+=`<circle class="er" cx="${X+50}" cy="${Y+50}" r="17"/>`;
    if(!D.length&&u===2)marq+=`<path class="cx" d="M${X+38} ${Y+38}l24 24M${X+62} ${Y+38}l-24 24"/>`;
    if(D.length&&u===2)er+=`<path class="cx ko" d="M${X+38} ${Y+38}l24 24M${X+62} ${Y+38}l-24 24"/>`;
    if(!D.length&&u===1)marq+=`<circle class="ic" cx="${X+50}" cy="${Y+50}" r="21"/><circle class="id" cx="${X+50}" cy="${Y+50}" r="8"/>`;
    cells+=`<rect class="cl${c+M===CT.flash?' fl':''}" data-i="${c}" x="${X+2}" y="${Y+2}" width="96" height="96" rx="9"/>`;
  }
  for(let e=0;e<M;e++){
    const [a]=T.ev[e],X=a%w*U,Y=(a/w|0)*U,H0=e<T.nH;
    hits+=`<path class="hit${e===CT.flash?' fl':''}" data-e="${e}" d="${H0?`M${X+76} ${Y+50}h48`:`M${X+50} ${Y+76}v48`}"/>`;
    if(x[e]===2&&!G.x0[e])marq+=`<path class="ba" d="${H0?`M${X+100} ${Y+30}v40`:`M${X+30} ${Y+100}h40`}"/>`;
  }
  for(let i=0;i<T.li.length;i++){
    let n=0,q=0;for(const c of T.li[i]){if(deg(G,x,c)||x[M+c]===1)n++;else if(x[M+c]===2)q++}
    const t=G.tg[i],X=i<h?w*U+mr(p)-36:(i-h)*U+50,Y=i<h?i*U+50:-38,cl=n>t||T.li[i].length-q<t?' ko':n===t?' ok':'';
    num+=`<g class="nb${cl}" data-l="${i}"><rect x="${X-31}" y="${Y-31}" width="62" height="62" rx="17"/><text x="${X}" y="${Y}" dy=".355em">${t}</text></g>`;
  }
  /* gares : panneau émaillé et amorce de voie */
  const ya=(p.a/w|0)*U+50,gb=p.bs===2?[p.b%w*U+50,h*U+37]:[w*U+37,(p.b/w|0)*U+50];
  const am=(X,Y,v)=>v?`<path class="am" d="M${X-16} ${Y}v16M${X+16} ${Y}v16"/>`:`<path class="am" d="M${X} ${Y-16}h16M${X} ${Y+16}h16"/>`;
  const gare=(X,Y,l)=>`<g class="ga"><path d="M${X-25} ${Y+27}V${Y-13}L${X} ${Y-31}L${X+25} ${Y-13}V${Y+27}z"/><path class="to" d="M${X-29} ${Y-11}L${X} ${Y-32}L${X+29} ${Y-11}"/><text x="${X}" y="${Y+7}" dy=".355em">${l}</text></g>`;
  const gares=am(-16,ya)+(p.bs===2?am(gb[0],h*U,true):am(w*U,gb[1]))+gare(-37,ya,'A')+gare(gb[0],gb[1],'B');
  CT.board.className='rls'+(S.done?' won':'');
  CT.board.innerHTML=`<svg viewBox="${-ML} ${-MT} ${W} ${H}" width="100%" height="100%" aria-hidden="true"><rect class="ca" x="-9" y="-9" width="${w*U+18}" height="${h*U+18}" rx="15"/><rect class="te" width="${w*U}" height="${h*U}" rx="8"/>${sol}${gares}<g class="vo">${voie}</g>${marq}${er}${S.done?train(p,T,x):''}${num}${cells}${hits}</svg>`;
  CT.flash=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${ok}/${G.TOT} cases de voie`);
}
/* locomotive qui parcourt la ligne terminée */
function train(p,T,x){
  try{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return''}catch(e){return''}
  const w=p.w,P=trajet(T,x,p.a),cx=c=>c%w*U+50,cy=c=>(c/w|0)*U+50;
  let d=`M-10 ${cy(p.a)}L0 ${cy(p.a)}`;
  P.forEach((c,i)=>{
    const n=P[i+1],X=n===undefined?cx(c)+(p.bs===1?50:0):(cx(c)+cx(n))/2,Y=n===undefined?cy(c)+(p.bs===2?50:0):(cy(c)+cy(n))/2;
    d+=`Q${cx(c)} ${cy(c)} ${X} ${Y}`;
  });
  return`<g class="lo"><rect x="-34" y="-19" width="62" height="38" rx="8"/><rect class="lt" x="-30" y="-14" width="22" height="28" rx="4"/><circle class="lc" cx="12" cy="0" r="7"/><path class="lf" d="M28 -11v22"/><animateMotion dur="3.2s" rotate="auto" fill="freeze" calcMode="linear" path="${d}"/></g>`;
}

/* ---------- gestes ---------- */
const pos=e=>{const b=CT.board.getBoundingClientRect(),u=CT.cs;return[(e.clientX-b.left)/u-ML/U,(e.clientY-b.top)/u-MT/U]};
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
const caseEn=(p,f)=>borne(Math.floor(f[1]),0,p.h-1)*p.w+borne(Math.floor(f[0]),0,p.w-1);
const garde=()=>{if(!drag.snap){CT.snap();drag.snap=true}};
/* nombre du bord : marque vide tout ce qui est encore inconnu dans la ligne, ou retire ces marques */
function remplit(S,i){
  const G=gOf(S.p),M=G.T.M,x=S.st.x,L=G.T.li[i].filter(c=>!deg(G,x,c)&&!G.x0[M+c]);
  const a=L.filter(c=>!x[M+c]),b=L.filter(c=>x[M+c]===2);
  if(!a.length&&!b.length)return;
  CT.snap();
  if(a.length)for(const c of a)x[M+c]=2;else for(const c of b)x[M+c]=0;
  CT.render();CT.save();CT.check();
}
/* marque « pas de voie » au doigt */
function croix(S,c){
  const G=gOf(S.p),M=G.T.M,x=S.st.x,o=x[M+c];
  if(drag.val<0)drag.val=o===2?0:2;
  if(G.x0[M+c]||deg(G,x,c)||o===drag.val||(drag.val===0&&o!==2))return false;
  garde();x[M+c]=drag.val;return true;
}
/* un pas de la voie vers la case voisine v ; faux si le passage est interdit par un tronçon donné */
function pas(S,v){
  const G=gOf(S.p),T=G.T,M=T.M,P=drag.path,cur=P[P.length-1].v,x=S.st.x;
  if(P.length>1&&P[P.length-2].v===v){for(const [i,o] of P.pop().rec)x[i]=o;if(P.length===1)drag.val=-1;return true}
  const e=T.ad[cur*4+range(4).find(i=>T.nb[cur*4+i]===v)],old=x[e],rec=[];
  if(G.x0[e]){if(old===2)return false;P.push({v,rec});return true}
  if(drag.val<0)drag.val=old===1&&deg(G,x,cur)===1?0:1; /* repartir du bout d'une voie en la remontant : on l'efface */
  if(drag.val===1?old!==1:old===1){
    garde();
    rec.push([e,old]);x[e]=drag.val;
    if(drag.val===1)for(const c of [cur,v])if(x[M+c]===2){rec.push([M+c,2]);x[M+c]=0}
  }
  P.push({v,rec});
  return true;
}
function touche(S,f){
  const p=S.p,G=gOf(p),T=G.T,x=S.st.x,c=caseEn(p,f);
  if(S.pen===3){
    const dx=f[0]-c%p.w-.5,dy=f[1]-(c/p.w|0)-.5;if(Math.max(Math.abs(dx),Math.abs(dy))<.14)return false;
    const e=T.ad[c*4+(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0))];
    if(e<0||G.x0[e])return false;
    CT.snap();x[e]=x[e]===2?0:2;return true;
  }
  if(G.x0[T.M+c])return false;
  const l=T.ne[c].filter(e=>x[e]===1&&!G.x0[e]);
  if(!l.length&&deg(G,x,c))return false;
  CT.snap();
  if(l.length)for(const e of l)x[e]=0;else x[T.M+c]=x[T.M+c]===1?0:1;
  return true;
}

/* ---------- aide graduée ---------- */
const EV={ici:1,vide:1,s2:1}; /* évidences que le joueur n'a pas besoin de marquer */
const sel=(a,k)=>(a||[]).map(v=>`[data-${k}="${v}"]`);
function explain(S){
  const p=S.p,G=gOf(p),T=G.T,M=T.M,st=S.st.x,dans=new Uint8Array(T.N);
  for(let e=0;e<M;e++)if(p.sol[e])for(const c of T.ev[e])dans[c]=1;
  const step=(text,o,l)=>{
    const ze=o.ze||[],s={text,zone:[...(o.zc||[]),...ze.filter(v=>v>=M).map(v=>v-M)],selZone:[...sel(o.zl,'l'),...sel(ze.filter(v=>v<M),'e')].join(',')};
    if(l){s.focus=l.filter(v=>v>=M).map(v=>v-M);s.selFocus=sel(l.filter(v=>v<M),'e').join(',')}
    return s;
  };
  const autour=v=>({zc:[...new Set((v<M?T.ev[v]:[v-M]).flatMap(c=>[c,...range(4).map(d=>T.nb[c*4+d])]))].filter(c=>c>=0)});
  const joue=(l,v)=>S=>{CT.snap();for(const e of l)S.st.x[e]=v;return l[0]};
  const fin=(l,v)=>{
    const n=l.length>1;
    if(l[0]<M)return v===1?(n?'<b>La voie franchit les passages cerclés.</b>':'<b>La voie franchit le passage cerclé.</b>'):(n?'<b>Les passages cerclés sont fermés</b> : barrez-les.':'<b>Le passage cerclé est fermé</b> : barrez-le.');
    return v===1?(n?'<b>La voie passe par les cases cerclées</b> : marquez-les, le tracé viendra ensuite.':'<b>La voie passe par la case cerclée</b> : marquez-la, le tracé viendra ensuite.'):(n?'<b>Les cases cerclées sont vides.</b>':'<b>La case cerclée est vide.</b>');
  };
  const vrai=v=>v<M?p.sol[v]===1:dans[v-M]===1,faux=range(G.NV).filter(v=>st[v]&&(st[v]===1)!==vrai(v));
  if(faux.length){
    const v=faux[0],z=autour(v);
    return{steps:[
      step(faux.length>1?`${faux.length} marques ne vont pas avec la solution. Vérifiez d’abord la zone teintée.`:'Une marque ne va pas avec la solution. Vérifiez la zone teintée.',z),
      step(v<M?(st[v]===1?'La voie ne franchit pas ce passage.':'Ce passage est barré à tort : la voie le franchit.'):(st[v]===1?'La voie ne passe pas par cette case.':'Cette case n’est pas vide : la voie y passe.'),z,[v])
    ],apply:joue([v],0),label:'Corriger'};
  }
  const x=Int8Array.from(st);let d=null;
  for(let k=0;k<900;k++){
    const r=prop(G,x,2,true,0,null);
    if(r.k!==2)break;
    if(!EV[r.d.c]){d=r.d;break}
    for(const e of r.d.l)x[e]=r.d.v;
  }
  if(d)return{steps:[step(d.q,d),step(`${d.p} ${fin(d.l,d.v)}`,d,d.l)],apply:joue(d.l,d.v),kind:d.c};
  /* supposition refusée, en toutes lettres */
  const si=(e,v)=>e<M?(v===1?'la voie franchissait le passage cerclé':'la voie ne franchissait pas le passage cerclé'):(v===1?'la voie passait par la case cerclée':'la case cerclée restait vide');
  const l=look(G,x);
  if(l){
    const z=autour(l.e);
    return{steps:[
      step('Aucune règle ne conclut seule ici, mais un choix de cette zone est impossible. Essayez-les du regard.',z),
      step(`Que se passerait-il juste à côté si ${si(l.e,l.no)} ?`,z,[l.e]),
      step(`Si ${si(l.e,l.no)}, ${l.ko.p}. ${fin([l.e],l.v)}`,l.ko,[l.e])
    ],apply:joue([l.e],l.v),kind:'regard'};
  }
  const b=bestHyp(G,x,3,14,Date.now()+1000,1e9);
  if(b){
    const q=b.h,z=autour(q.e);
    return{steps:[
      step('Les règles directes ne suffisent plus : c’est l’endroit de faire une hypothèse, la seule dont cette grille ait besoin. Cherchez dans la zone teintée.',z),
      step(`Supposez que ${si(q.e,q.no).replace('franchissait','franchisse').replace('passait','passe').replace('restait','reste')}, et suivez les conséquences de proche en proche.`,z,[q.e]),
      step(`Si ${si(q.e,q.no)}, la zone teintée se fixerait de proche en proche, et ${q.ko.p}. C’est impossible. ${fin([q.e],q.v)}`,{zc:q.ko.zc,zl:q.ko.zl,ze:q.tr.concat(q.ko.ze||[])},[q.e])
    ],apply:joue([q.e],q.v),kind:'hypothese'};
  }
  const e=range(M).find(f=>p.sol[f]&&x[f]!==1);if(e===undefined)return null;
  return{steps:[step('Pas de déduction immédiate. Regardez la zone teintée : par où la voie peut-elle passer ?',autour(e)),step(fin([e],1),autour(e),[e])],apply:joue([e],1)};
}

/* ---------- dessin de la voie (repère 100 × 100, sortie vers le haut ou vers le haut et la droite) ---------- */
const TR=(a,b,c,d)=>`M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}`;
const piece=(id,axe,trav,fers,plus='')=>`<g id="rails-${id}" fill="none"><path d="${axe}" stroke="var(--rl-b2)" stroke-width="74"/><path d="${axe}" stroke="var(--rl-b)" stroke-width="66"/><path d="${trav}" stroke="#000" stroke-opacity=".28" stroke-width="10" transform="translate(1.5 3)"/><path d="${trav}" stroke="var(--rl-t)" stroke-width="10"/><path d="${fers}" stroke="#000" stroke-opacity=".35" stroke-width="8" transform="translate(1.5 2.5)"/><path d="${fers}" stroke="var(--rl-r)" stroke-width="7.5"/><path d="${fers}" stroke="var(--rl-l)" stroke-width="3"/>${plus}</g>`;
const droite=[12.5,37.5,62.5,87.5].map(y=>TR(21,y,79,y)).join('');
const courbe=[11.25,33.75,56.25,78.75].map(a=>{const t=a*Math.PI/180,q=r=>[100-r*Math.cos(t),r*Math.sin(t)];return TR(...q(21),...q(79))}).join('');
const SPR=piece('dr','M50 0V100',droite,'M34 0V100M66 0V100')
  +piece('co','M50 0A50 50 0 0 0 100 50',courbe,'M66 0A34 34 0 0 0 100 34M34 0A66 66 0 0 0 100 66')
  +piece('de','M50 0V50',[12.5,37.5].map(y=>TR(21,y,79,y)).join(''),'M34 0V48M66 0V48','<path d="M22 51H78" stroke="#8c2f39" stroke-width="9" stroke-linecap="round"/><path d="M28 50H72" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-dasharray="8 7"/>')
  +`<symbol id="rails-v" viewBox="0 0 24 24"><path d="M8 3v18M16 3v18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M4.5 7h15M4.5 12h15M4.5 17h15" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></symbol><symbol id="rails-x" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></symbol><symbol id="rails-b" viewBox="0 0 24 24"><path d="M3 5h6v14H3M21 5h-6v14h6" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.8"/><path d="M12 4v16" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></symbol>`;

const CSS=`
#app.gm-rails{--sc1:light-dark(#f4e3d3,#2c1a15);--sc2:light-dark(#cf9f8a,#120907);--mk:light-dark(rgba(110,40,30,.13),rgba(240,170,140,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 260'%3E%3Cg fill='none' stroke='%23000'%3E%3Cpath d='M-20 236C90 236 130 150 420 96M-20 206C80 206 120 122 420 70' stroke-width='5'/%3E%3Cpath d='M8 198l6 46M44 192l12 46M80 180l16 44M116 164l18 40M152 148l18 38M190 134l16 36M230 122l14 34M272 110l12 32M314 98l10 32M356 86l10 32M394 76l8 30' stroke-width='7'/%3E%3C/g%3E%3C/svg%3E") bottom center/max(100%,560px) auto no-repeat}
.rls{--rl-b:light-dark(#b9aea1,#6b635b);--rl-b2:light-dark(#8f8477,#463f39);--rl-t:light-dark(#7a4a26,#4a2c16);--rl-r:light-dark(#59626b,#8b959e);--rl-l:light-dark(#dfe6ea,#e9eff3)}
.rls svg{display:block;overflow:visible}
.rls .ca{fill:light-dark(#8a4a34,#4a261b);stroke:light-dark(#5d2e1f,#26120c);stroke-width:3;filter:drop-shadow(0 12px 14px var(--shd))}
.rls .te{fill:light-dark(#7ea35c,#23361f)}
.rls .so{fill:light-dark(#a9c983,#33492c)}
.rls .s1{fill:light-dark(#b4d28f,#3a5232)}
.rls .gv{fill:light-dark(#d9cba6,#5a5138)}
.rls .so.ko{fill:color-mix(in srgb,var(--err) 45%,light-dark(#b4d28f,#3a5232))}
.rls .cl4{stroke:light-dark(#8d7c50,#a1936a);stroke-width:8;stroke-linecap:round}
.rls .cx{stroke:light-dark(rgba(40,70,20,.6),rgba(210,235,190,.55));stroke-width:7;stroke-linecap:round;fill:none}
.rls .cx.ko{stroke:var(--err)}
.rls .ba{stroke:#fff;stroke-width:9;stroke-linecap:round;fill:none;filter:drop-shadow(0 0 1px #000) drop-shadow(0 1px 1px rgba(0,0,0,.6))}
.rls .ic{fill:none;stroke:light-dark(#6b4a26,#e2cfa6);stroke-width:5;stroke-dasharray:9 7.5}
.rls .id{fill:light-dark(#6b4a26,#e2cfa6)}
.rls .er{fill:var(--err);stroke:#fff;stroke-width:4}
.rls .nb rect{fill:light-dark(rgba(255,255,255,.78),rgba(255,255,255,.1))}
.rls .nb text{font:600 42px/1 Outfit,system-ui,sans-serif;text-anchor:middle;fill:var(--ink)}
.rls .nb.ok{opacity:.5}
.rls .nb.ko rect{fill:var(--err)}
.rls .nb.ko text{fill:light-dark(#fff,#2b0a07)}
.rls .am{stroke:var(--rl-r);stroke-width:7;fill:none}
.rls .ga path{fill:light-dark(#fbf3e4,#e9dcc4);stroke:#5d2e1f;stroke-width:3;stroke-linejoin:round}
.rls .ga .to{fill:none;stroke:#a5333f;stroke-width:9;stroke-linecap:round}
.rls .ga text{font:700 32px/1 Outfit,system-ui,sans-serif;text-anchor:middle;fill:#6a222a}
.rls .cl{fill:transparent}
.rls .hit{fill:none;stroke:transparent;stroke-width:30;stroke-linecap:round}
.rls .cl.ct-hz{fill:color-mix(in srgb,var(--hint) 22%,transparent);outline:none!important}
.rls .cl.ct-hc{fill:color-mix(in srgb,var(--hint) 24%,transparent);stroke:var(--hint);stroke-width:7;outline:none!important;animation:railsh 1.2s ease-in-out infinite!important}
.rls .hit.ct-hz{stroke:color-mix(in srgb,var(--hint) 42%,transparent);outline:none!important}
.rls .hit.ct-hc{stroke:var(--hint);stroke-opacity:.8;outline:none!important;animation:railsh 1.2s ease-in-out infinite!important}
.rls .nb.ct-hz{outline:none!important}
.rls .nb.ct-hz rect{stroke:var(--hint);stroke-width:6}
@keyframes railsh{50%{stroke-opacity:.3}}
.rls .cl.fl{animation:railsc .8s ease 2}
@keyframes railsc{50%{fill:rgba(255,246,216,.6)}}
.rls .hit.fl{animation:railsf .8s ease 2}
@keyframes railsf{50%{stroke:rgba(255,246,216,.8)}}
.rls .lo rect{fill:#a5333f;stroke:#4a141b;stroke-width:3}
.rls .lo .lt{fill:#f3e3c4;stroke:none}
.rls .lo .lc{fill:#2b2f34}
.rls .lo .lf{stroke:#ffd76a;stroke-width:6;stroke-linecap:round}
.rails-pens{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.rails-pens button{flex-direction:column;gap:1px!important;font-size:12px!important}
@media(prefers-reduced-motion:reduce){.rls .cl.fl,.rls .hit.fl,.rls .cl.ct-hc,.rls .hit.ct-hc{animation:none!important}}`;

const spec={
  name:'Voies ferrées',alias:'Une seule ligne',fam:'grilles',ord:17,pal:'brick',noun:'grille',labelName:'Grille',
  rule:'Posez une voie unique de la gare A à la gare B. Les nombres du bord donnent les cases occupées dans chaque ligne et chaque colonne.',
  rules:`<ul><li>La voie part de la gare A, à gauche, et arrive à la gare B, en bas ou à droite. Elle passe d’une case à sa voisine, tout droit ou en tournant.</li><li>Elle ne se croise pas, ne se divise pas et ne tourne pas en rond : toute la voie posée appartient à la même ligne.</li><li>Chaque nombre du bord donne le nombre de cases occupées par la voie dans sa ligne ou sa colonne.</li><li>Les tronçons posés sur un fond clair sont donnés et ne bougent pas.</li></ul><p>Avec « Voie », glissez le doigt de case en case ; revenir en arrière efface, et toucher un tronçon le retire. Toucher une case libre y note qu’une voie passe, sans dire par où. Avec « Vide », touchez ou glissez pour marquer les cases sans voie. Avec « Barrer », touchez la limite entre deux cases pour noter que la voie ne la franchit pas. Touchez un nombre pour marquer vide tout le reste de sa ligne.</p><p>En facile, les comptes et l’entrée et la sortie de chaque case suffisent. En moyen s’ajoutent la dernière case d’une ligne et les frontières que la voie doit franchir ; en difficile, il faut écarter d’un regard le passage impossible. De facile à difficile, rien n’est à supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-rails-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bcd98f"/><stop offset="1" stop-color="#6d9a4c"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-rails-b)"/><g fill="#fff" fill-opacity=".14"><rect x="0" y="0" width="32" height="32"/><rect x="64" y="0" width="32" height="32"/><rect x="32" y="32" width="32" height="32"/><rect x="0" y="64" width="32" height="32"/><rect x="64" y="64" width="32" height="32"/></g><g fill="none"><path d="M-2 72H20A28 28 0 0 0 48 44V-2" stroke="#867b6e" stroke-width="27"/><path d="M-2 72H20A28 28 0 0 0 48 44V-2" stroke="#b9aea1" stroke-width="24"/><path d="M-2 72H20A28 28 0 0 0 48 44V-2" stroke="#6f4322" stroke-width="21" stroke-dasharray="4 5.2"/><path d="M-2 66H20A22 22 0 0 0 42 44V-2M-2 78H20A34 34 0 0 0 54 44V-2" stroke="#4e575f" stroke-width="3.4"/><path d="M-2 66H20A22 22 0 0 0 42 44V-2M-2 78H20A34 34 0 0 0 54 44V-2" stroke="#e6edf1" stroke-width="1.4"/></g><path d="M64 88V63L78 52L92 63V88z" fill="#000" fill-opacity=".25" transform="translate(1.5 3)"/><path d="M64 88V63L78 52L92 63V88z" fill="#fbf3e4" stroke="#5d2e1f" stroke-width="1.6" stroke-linejoin="round"/><path d="M61.5 64.5L78 51.5L94.5 64.5" fill="none" stroke="#a5333f" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><text x="78" y="82" font-size="17" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#6a222a">B</text><circle cx="78" cy="20" r="11" fill="#fff" fill-opacity=".92"/><text x="78" y="25.4" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3d2a20">5</text>`,
  glyph:`<g fill="none" stroke="#fff" stroke-linecap="round"><path d="M18 6v14a6 6 0 0 1-6 6H6M30 6v14a18 18 0 0 1-18 18H6" stroke-width="3.2"/><path d="M14 10h20M14 17h20M17 25l12 9M10 22v20" stroke-width="2.8" stroke-opacity=".7"/></g><circle cx="37" cy="37" r="5.5" fill="#fff"/>`,
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}`,
  setup(ct){CT=ct;ct.css(CSS);ct.sprite(SPR)},
  gen,
  init(p){return{st:{x:Array.from(gOf(p).x0)},pen:1}},
  fit(S,W,H){
    const p=S.p,a=(p.w*U+ML+mr(p))/U,b=(p.h*U+MT+mb(p))/U,cs=Math.max(20,Math.min(60,Math.floor(Math.min(W/a,H/b)*2)/2));
    CT.cs=cs;CT.board.style.cssText=`width:${a*cs}px;height:${b*cs}px`;
  },
  tools(S,{undo,hint}){
    const b=(v,i,t)=>`<button data-act="pen" data-v="${v}" aria-pressed="${(S.pen||1)===v}">${CT.pic(i)}${t}</button>`;
    return`<div class="trow" style="grid-auto-flow:row;grid-template-columns:minmax(0,2.4fr) repeat(2,minmax(0,1fr))"><div class="seg pen rails-pens" role="group" aria-label="Outil">${b(1,'rails-v','Voie')}${b(2,'rails-x','Vide')}${b(3,'rails-b','Barrer')}</div>${undo}${hint}</div>`;
  },
  render,won,explain,
  down(S,e){
    const p=S.p,f=pos(e);drag=null;
    if(f[1]<-.05&&f[0]>=0&&f[0]<p.w){remplit(S,p.h+Math.floor(f[0]));return}
    if(f[0]>p.w+(p.bs===1?MG/U:.05)&&f[1]>=0&&f[1]<p.h){remplit(S,Math.floor(f[1]));return}
    if(f[0]<-.3||f[1]<-.3||f[0]>p.w+.3||f[1]>p.h+.3)return;
    const c=caseEn(p,f);
    drag={S,f,path:[{v:c,rec:[]}],val:-1,snap:false,loin:false,avant:JSON.stringify(S.st),pen:S.pen||1};
    CT.capture(e);
    if(drag.pen===2&&croix(S,c))CT.render();
  },
  move(S,e){
    if(!drag||drag.S!==S)return;
    const p=S.p,w=p.w,f=pos(e);
    if(Math.hypot(f[0]-drag.f[0],f[1]-drag.f[1])>.35)drag.loin=true;
    if(f[0]<-.3||f[1]<-.3||f[0]>w+.3||f[1]>p.h+.3)return;
    const c=caseEn(p,f),k=c%w,r=c/w|0;
    if(drag.pen===2){if(croix(S,c))CT.render();return}
    if(drag.pen===3||Math.max(Math.abs(f[0]-k-.5),Math.abs(f[1]-r-.5))>.42)return; /* zone centrale de la case : évite les faux pas en diagonale */
    let ch=false;
    for(let g=0;g<w+p.h;g++){
      const cur=drag.path[drag.path.length-1].v,dr=r-(cur/w|0),dk=k-cur%w;
      if(!dr&&!dk)break;
      if(!pas(S,Math.abs(dr)>=Math.abs(dk)?cur+Math.sign(dr)*w:cur+Math.sign(dk)))break;
      ch=true;
    }
    if(ch)CT.render();
  },
  up(S,ev,cancel){
    const d=drag;drag=null;
    if(!d||d.S!==S)return;
    if(d.snap){
      if(JSON.stringify(S.st)===d.avant){S.hist.pop();CT.render();return}
    }else if(cancel||d.loin||d.pen===2||!touche(S,d.f))return;
    CT.render();CT.save();CT.check();
  },
  finish(){drag=null}
};
(window.CTQ=window.CTQ||[]).push(['rails',spec]);
})();
