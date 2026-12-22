/* Casse-tête : Slitherlink (La boucle). Tracer une boucle unique sur les côtés des cases ; un chiffre dit combien de côtés de sa case sont tracés.
   p = {w,h,num:[-1 | 0..3 par case],giv:[côtés donnés, presque toujours vide],sol:[0 | 1 par côté]}
   S.st = {x:[0 inconnu | 1 trait | 2 croix, par côté]}
   Côtés : d'abord les horizontaux (rangée × w + colonne), puis les verticaux (rangée × (w+1) + colonne). */
(()=>{
let CT,drag=null;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
/* largeur, hauteur, rang des règles admises, longueur de l'hypothèse (0 : aucune), part des chiffres gardée au moins, difficulté visée */
const CFG={facile:[5,6,1,0,.66,1],moyen:[6,8,2,0,.5,2],difficile:[8,10,3,0,0,4],expert:[9,12,3,14,0,10]};
const U=100,PAD=46;

/* ---------- structure : points, côtés, cases, coins ---------- */
const SI=[[0,3],[0,1],[1,2],[2,3]],DR=[-1,-1,1,1],DK=[-1,1,1,-1]; /* coins : haut-gauche, haut-droite, bas-droite, bas-gauche */
const NET={};
function net(w,h){
  const key=w+'x'+h;if(NET[key])return NET[key];
  const nH=(h+1)*w,V=(w+1)*(h+1),C=w*h,ev=[],ec=[],vi=range(V).map(()=>[]),ci=[],cs=[],co=[],cd=[],cv=[];
  for(let r=0;r<=h;r++)for(let k=0;k<w;k++){const a=r*(w+1)+k;ev.push([a,a+1]);ec.push([r>0?(r-1)*w+k:-1,r<h?r*w+k:-1])}
  for(let r=0;r<h;r++)for(let k=0;k<=w;k++){const a=r*(w+1)+k;ev.push([a,a+w+1]);ec.push([k>0?r*w+k-1:-1,k<w?r*w+k:-1])}
  const M=ev.length;
  ev.forEach(([a,b],e)=>{vi[a].push(e);vi[b].push(e)});
  for(let c=0;c<C;c++){const r=c/w|0,k=c%w,v=nH+r*(w+1)+k;ci.push([r*w+k,v+1,(r+1)*w+k,v])} /* haut, droite, bas, gauche */
  for(let c=0;c<C;c++){
    const r=c/w|0,k=c%w;
    for(let i=0;i<4;i++){
      const s=SI[i].map(j=>ci[c][j]),v=(r+(i>1?1:0))*(w+1)+k+(i===1||i===2?1:0),rr=r+DR[i],kk=k+DK[i];
      cs.push(s);co.push(vi[v].filter(e=>!s.includes(e)));cv.push(v);
      cd.push(rr>=0&&rr<h&&kk>=0&&kk<w?rr*w+kk:-1);
    }
  }
  /* nœuds : les points, puis les cases ; ne : côtés d'un nœud, nd : nœuds d'un côté */
  const ne=vi.concat(ci),nd=ev.map((v,e)=>[...v,...ec[e].filter(c=>c>=0).map(c=>V+c)]);
  return NET[key]={w,h,nH,M,V,C,ev,ec,vi,ci,cs,co,cd,cv,ne,nd,bord:range(M).filter(e=>ec[e][0]<0||ec[e][1]<0)};
}

/* ---------- une grille prête pour le moteur : motifs fixes, côtés donnés ---------- */
function mk(p){
  const T=net(p.w,p.h),{w,h,C,ci,cs,co,nH}=T,N=p.num;
  const G={T,num:N,NN:T.V+C,NV:T.M,top:1,x0:new Int8Array(T.M),pat:[],par:new Int16Array(T.V),cn:new Int16Array(T.V),cp:new Int16Array(C+1),cr:new Int8Array(C+1),cz:new Int16Array(C+1)};
  for(const e of p.giv)G.x0[e]=1;
  const pat=(l,v,zc,q,t)=>G.pat.push({l,v,zc,q,p:t});
  [[0,0],[0,w-1],[h-1,w-1],[h-1,0]].forEach(([r,k],i)=>{
    const c=r*w+k,n=N[c],q=`Un ${n} dans un coin de la grille : les deux côtés du coin vont ensemble. Que peut-on en tirer ?`;
    if(n===3)pat(cs[c*4+i],1,[c],q,'Dans le coin de la grille, la boucle prend les deux côtés ou aucun. Sans eux, ce 3 n’aurait que deux traits.');
    else if(n===1)pat(cs[c*4+i],2,[c],q,'Dans le coin de la grille, la boucle prend les deux côtés ou aucun. Avec eux, ce 1 aurait deux traits.');
    else if(n===2)pat([...co[c*4+(i+1)%4],...co[c*4+(i+3)%4]],1,[c],q,'Ce 2 a soit les deux côtés du coin, soit les deux autres. Dans les deux cas, la boucle continue le long du bord, de part et d’autre.');
  });
  /* deux 3 côte à côte : la seule exception serait une boucle réduite à ces deux cases */
  const touche=(a,b)=>Math.abs((a/w|0)-(b/w|0))+Math.abs(a%w-b%w)===1?1:0;
  const seuls=(a,b)=>N.every((n,y)=>n<0||y===a||y===b||n===touche(y,a)+touche(y,b));
  const Q3='Deux 3 se touchent dans la zone teintée. C’est un motif à connaître : que donnerait un côté commun vide ?';
  const on='Si le côté commun était vide, les deux 3 formeraient à eux seuls une petite boucle : il est tracé. La boucle serpente alors entre les deux cases, et les deux côtés parallèles sont tracés aussi.';
  const off='La boucle passe entre ces deux 3 et tourne à chaque bout du côté commun, d’un côté ou de l’autre : elle ne continue jamais tout droit.';
  const D3='Deux 3 se touchent par un coin. Combien de traits chacun peut-il amener à ce point commun ?';
  const di='Chaque 3 amène au moins un trait au point commun, et il en faut deux en tout : un chacun. Chaque 3 a donc ses deux traits du coin opposé.';
  for(let c=0;c<C;c++){
    if(N[c]!==3)continue;
    const r=c/w|0,k=c%w;
    if(k<w-1&&N[c+1]===3&&!seuls(c,c+1)){
      pat([ci[c][3],ci[c][1],ci[c+1][1]],1,[c,c+1],Q3,on);
      const l=[];if(r>0)l.push(nH+(r-1)*(w+1)+k+1);if(r<h-1)l.push(nH+(r+1)*(w+1)+k+1);
      if(l.length)pat(l,2,[c,c+1],Q3,off);
    }
    if(r<h-1&&N[c+w]===3&&!seuls(c,c+w)){
      pat([ci[c][0],ci[c][2],ci[c+w][2]],1,[c,c+w],Q3,on);
      const l=[];if(k>0)l.push((r+1)*w+k-1);if(k<w-1)l.push((r+1)*w+k+1);
      if(l.length)pat(l,2,[c,c+w],Q3,off);
    }
    if(r<h-1&&k<w-1&&N[c+w+1]===3)pat([...cs[c*4],...cs[(c+w+1)*4+2]],1,[c,c+w+1],D3,di);
    if(r<h-1&&k>0&&N[c+w-1]===3)pat([...cs[c*4+1],...cs[(c+w-1)*4+3]],1,[c,c+w-1],D3,di);
  }
  return G;
}
const GC=new WeakMap();
const gOf=p=>{let G=GC.get(p);if(!G){G=mk(p);GC.set(p,G)}return G};

/* ---------- règles directes d'un nœud : {bad} impossibilité, {l,v,c} côtés à fixer, null ---------- */
function rul(G,x,n){
  const T=G.T,es=T.ne[n];let on=0,un=0,k=0;
  if(n>=T.V){k=G.num[n-T.V];if(k<0)return null}
  for(let i=0;i<es.length;i++){const v=x[es[i]];if(v===1)on++;else if(!v)un++}
  if(n<T.V){
    if(on>2)return{bad:'s3'};
    if(on===1&&!un)return{bad:'s1'};
    if(!un)return null;
    if(on===2)return{l:es,v:2,c:'s2'};
    if(un===1)return on?{l:es,v:1,c:'suite'}:{l:es,v:2,c:'impasse'};
    return null;
  }
  if(on>k)return{bad:'c+'};
  if(on+un<k)return{bad:'c-'};
  if(!un)return null;
  if(on===k)return{l:es,v:2,c:'plein'};
  if(on+un===k)return{l:es,v:1,c:'juste'};
  return null;
}
/* phrases des règles directes et des impossibilités */
function dit(G,n,c){
  const V=G.T.V,o=n<V?{c,zv:[n],zc:[]}:{c,zv:[],zc:[n-V]},k=n<V?0:G.num[n-V];
  switch(c){
    case 's3':o.p='trois traits se rencontreraient au même point';break;
    case 's1':o.p='un trait s’arrêterait net, sans pouvoir continuer';break;
    case 'c+':o.p=`un ${k} aurait trop de traits autour de lui`;break;
    case 'c-':o.p=`un ${k} n’aurait plus assez de côtés libres`;break;
    case 's2':o.q='Regardez le point marqué : combien de traits y arrivent ?';o.p='Deux traits arrivent déjà à ce point, et la boucle n’y passe qu’une fois.';break;
    case 'suite':o.q='Un trait arrive au point marqué. Par où peut-il continuer ?';o.p='La boucle ne s’arrête jamais, et il ne reste qu’un côté libre à ce point.';break;
    case 'impasse':o.q='Combien de côtés libres reste-t-il au point marqué ?';o.p='Aucun trait n’arrive à ce point et il n’y reste qu’un côté libre : un trait y entrerait sans pouvoir ressortir.';break;
    case 'plein':o.q='Ce chiffre a-t-il déjà tous ses traits ?';o.p=k?`Ce ${k} a déjà son compte de traits.`:'Un 0 n’a aucun trait autour de lui.';break;
    case 'juste':o.q='Comptez les côtés encore libres autour de ce chiffre.';o.p=`Ce ${k} n’a plus que ${k} côté${k>1?'s':''} possible${k>1?'s':''}, en comptant les traits déjà posés : il les prend tous.`;break;
  }
  return o;
}

/* ---------- coins et diagonales ----------
   À un coin d'une case, ses deux côtés portent 0, 1 ou 2 traits (masque de bits) ; avec les deux côtés extérieurs, le point en a 0 ou 2 ;
   les deux coins opposés d'un chiffre n se partagent ses n traits. De case en case, la contrainte suit la diagonale. */
const PA=range(8).map(m=>(m&1?5:0)|(m&2?2:0)|(m&4?1:0));
const RF=range(4).map(n=>range(8).map(m=>{let o=0;for(let t=0;t<3;t++)if((m>>t&1)&&n-t>=0&&n-t<3)o|=1<<(n-t);return o}));
const em=(x,es)=>{let on=0,un=0;for(const e of es){if(x[e]===1)on++;else if(!x[e])un++}return((2<<(on+un))-1)&~((1<<on)-1)};
/* traits possibles à l'extérieur de la case c, à son coin i, en suivant dep cases de la diagonale */
function out(G,x,c,i,dep){
  const T=G.T,d=T.cd[c*4+i];let m=em(x,T.co[c*4+i]);
  if(dep>0&&d>=0&&G.num[d]>=0)m&=RF[G.num[d]][em(x,T.cs[d*4+i])&PA[out(G,x,d,i,dep-1)]];
  return m;
}
function pair(x,es,m,r){
  let on=0;const u=[];
  for(const e of es){if(x[e]===1)on++;else if(!x[e])u.push(e)}
  if(!u.length)return;
  if(u.length===1){const a=m>>on&1,b=m>>(on+1)&1;if(a!==b)r.push([u,b?1:2])}
  else if(m===1)r.push([u,2]);
  else if(m===4)r.push([u,1]);
}
function coin(G,x,c,i,dep){
  const T=G.T,n=G.num[c],s=T.cs[c*4+i],q=T.cs[c*4+(i+2)%4],q0=em(x,q),oM=out(G,x,c,i,dep);
  const sM=em(x,s)&PA[oM]&RF[n][q0];
  if(!sM)return null;
  const r=[];
  pair(x,s,sM,r);pair(x,q,q0&RF[n][sM],r);pair(x,T.co[c*4+i],oM&PA[sM],r);
  return r.length?{r,sM,oM}:null;
}
function ditCoin(G,c,i,dep,a){
  const T=G.T,n=G.num[c],zc=[c];
  for(let k=0,d=c;k<dep;k++){d=T.cd[d*4+i];if(d<0||G.num[d]<0)break;zc.push(d)}
  const o={c:dep?'diagonale':'coin',zc,zv:[T.cv[c*4+i]]};
  let p;
  if(dep){
    o.q='Suivez la diagonale teintée, de coin en coin : chaque chiffre reporte au coin opposé ce qu’il lui reste de traits.';
    p='À un coin partagé, la boucle passe une fois ou pas du tout. Un 3 y amène toujours au moins un trait, un 1 au plus un, et un 2 rend d’un côté ce qu’il ne prend pas de l’autre. ';
  }else{
    o.q=`Regardez le point marqué, à un coin de ce ${n}. Combien de traits peuvent y arriver de l’extérieur de la case ?`;
    p=a.oM===1?`Aucun trait n’arrive de l’extérieur au point marqué : ce ${n} y a ses deux côtés tracés, ou aucun. `
      :a.oM===2?`Un trait arrive de l’extérieur au point marqué : ce ${n} y a exactement un côté tracé. `
      :n===3?'Un 3 a au moins un trait à chacun de ses coins, et il en arrive déjà un de l’extérieur au point marqué. '
      :'La boucle passe une seule fois au point marqué. ';
  }
  const m=n-1;
  p+=a.sM===1?`Ce ${n} n’a donc aucun trait à ce coin : il les prend de l’autre côté.`
    :a.sM===4?`Ce ${n} y prend donc deux traits${n===2?', et aucun en face':''}.`
    :a.sM===2?`À ce coin, ce ${n} a donc un seul trait : il lui en faut ${m===2?'deux':m===1?'un':'zéro'} au coin opposé.`
    :`Comptez alors ce qu’il reste pour les côtés de ce ${n}.`;
  o.p=p;
  return o;
}

/* chiffres tous satisfaits (e : côté supposé tracé, ou -1) */
function clues(G,x,e){
  const {C,ci}=G.T;
  for(let c=0;c<C;c++){
    if(G.num[c]<0)continue;
    let on=0;for(const f of ci[c])if(x[f]===1||f===e)on++;
    if(on!==G.num[c])return false;
  }
  return true;
}
/* longueur de la boucle fermée qui passe par le côté g, 0 si elle est ouverte */
function tour(T,x,g){
  const s=T.ev[g][0];let v=T.ev[g][1],pe=g,len=1;
  while(v!==s){
    let nx=-1;for(const f of T.vi[v])if(f!==pe&&x[f]===1){nx=f;break}
    if(nx<0||len>T.M)return 0;
    pe=nx;v=T.ev[nx][0]===v?T.ev[nx][1]:T.ev[nx][0];len++;
  }
  return len;
}
const total=(G,x)=>{let n=0;for(let e=0;e<G.NV;e++)if(x[e]===1)n++;return n};
const TOT='une petite boucle se refermerait avant la fin';

/* ---------- moteur ----------
   Applique les règles de rang ≤ max jusqu'au bout : {k:1} boucle complète, {k:0} bloqué, {k:-1,ko} impossibilité.
   first : renvoie la première déduction {k:2,d} sans l'appliquer. tr : journal des côtés déduits, lim déductions au plus (hypothèse).
   Rang 1 : points, chiffres, motifs de 3, coins de la grille, boucle fermée trop tôt ; 2 : coin d'un chiffre ; 3 : intérieur et extérieur, diagonales. */
function prop(G,x,max,first,lim,tr){
  const T=G.T,{M,V,C,ev,ec}=T,par=G.par,cn=G.cn;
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
    if(!stop)for(const a of G.pat){
      if(put(a.l,a.v,1,()=>({c:'motif',q:a.q,p:a.p,zc:a.zc,zv:[]}))){if(first)return{k:2,d};break}
    }
    if(ch)continue;
    /* chaînes de traits : une boucle ne se ferme qu'une fois, à la fin */
    for(let v=0;v<V;v++){par[v]=v;cn[v]=0}
    const tot=total(G,x);
    for(let e=0;e<M;e++){
      if(x[e]!==1)continue;
      const a=find(ev[e][0]),b=find(ev[e][1]);
      if(a===b)return cn[a]+1===tot&&clues(G,x,-1)?{k:1}:{k:-1,ko:{c:'boucle',p:TOT,zc:[],zv:[],ze:range(M).filter(f=>x[f]===1&&find(ev[f][0])===a)}};
      par[a]=b;cn[b]+=cn[a]+1;
    }
    if(stop)return{k:0};
    for(let e=0;e<M;e++){
      if(x[e])continue;
      const a=find(ev[e][0]);if(a!==find(ev[e][1]))continue;
      if(cn[a]===tot&&clues(G,x,e))continue;
      if(put([e],2,1,()=>({c:'ferme',q:'Suivez la ligne teintée d’un bout à l’autre : ses deux extrémités se retrouvent voisines.',
        p:'Un trait entre ces deux bouts fermerait la boucle trop tôt : il resterait des chiffres ou des traits en dehors.',zc:[],zv:[],ze:range(M).filter(f=>x[f]===1&&find(ev[f][0])===a)}))){if(first)return{k:2,d};break}
    }
    if(ch)continue;
    if(max<2)return{k:0};
    const coins=dep=>{
      for(let c=0;c<C;c++){
        if(G.num[c]<1)continue;
        for(let i=0;i<4;i++){
          const a=coin(G,x,c,i,dep);if(!a)continue;
          for(const [l,v] of a.r)if(put(l,v,dep?3:2,()=>ditCoin(G,c,i,dep,a)))return true;
        }
      }
      return false;
    };
    if(coins(0)&&first)return{k:2,d};
    if(ch)continue;
    if(max<3)return{k:0};
    if(camps(G,x,put)&&first)return{k:2,d};
    if(ch)continue;
    for(let dep=1;dep<6&&!ch;dep++)if(coins(dep)&&first)return{k:2,d};
  }
  return{k:0};
}
/* intérieur et extérieur : franchir un trait change de camp. Deux cases voisines déjà situées l'une par rapport à l'autre fixent leur côté commun */
function camps(G,x,put){
  const {M,C,ec}=G.T,pa=G.cp,pr=G.cr,sz=G.cz;let q=0;
  for(let c=0;c<=C;c++){pa[c]=c;pr[c]=0;sz[c]=1}
  const root=c=>{q=0;while(pa[c]!==c){q^=pr[c];c=pa[c]}return c},cote=(e,j)=>ec[e][j]<0?C:ec[e][j];
  for(let e=0;e<M;e++){
    if(!x[e])continue;
    const a=root(cote(e,0)),qa=q,b=root(cote(e,1)),qb=q;
    if(a===b)continue;
    const [s,g]=sz[a]<sz[b]?[a,b]:[b,a];
    pa[s]=g;pr[s]=qa^qb^(x[e]===1?1:0);sz[g]+=sz[s];
  }
  for(let e=0;e<M;e++){
    if(x[e])continue;
    const a=root(cote(e,0)),qa=q,b=root(cote(e,1)),qb=q;
    if(a===b&&put([e],qa^qb?1:2,3,()=>ditCamps(G,x,cote(e,0),cote(e,1))))return true;
  }
  return false;
}
function ditCamps(G,x,a,b){
  const {C,ci,ec,bord}=G.T,prev=new Array(C+1).fill(-1),seen=new Uint8Array(C+1),q=[a];seen[a]=1;
  for(let i=0;i<q.length&&!seen[b];i++){
    const c=q[i];
    for(const e of c===C?bord:ci[c]){
      if(!x[e])continue;
      const p0=ec[e][0]<0?C:ec[e][0],p1=ec[e][1]<0?C:ec[e][1],y=p0===c?p1:p0;
      if(!seen[y]){seen[y]=1;prev[y]=e;q.push(y)}
    }
  }
  const zc=[];let n=0,ext=false;
  for(let c=b,g=0;g<=C;g++){
    if(c===C)ext=true;else zc.push(c);
    if(c===a||prev[c]<0)break;
    const e=prev[c];if(x[e]===1)n++;
    const p0=ec[e][0]<0?C:ec[e][0],p1=ec[e][1]<0?C:ec[e][1];c=p0===c?p1:p0;
  }
  return{c:'camps',zc,zv:[],q:'La boucle sépare l’intérieur de l’extérieur. Dans la zone teintée, de quel côté se trouve chaque case ?',
    p:`Suivez la zone teintée d’un bout à l’autre${ext?', en passant par le dehors de la grille':''} : vous franchissez ${n?n+' trait'+(n>1?'s':''):'zéro trait'}. ${n%2?'Ce nombre est impair : un bout est dans la boucle, l’autre dehors, et un trait les sépare.':'Ce nombre est pair : les deux bouts sont du même côté de la boucle, et aucun trait ne les sépare.'}`};
}

/* élimination directe : le côté e à la valeur v, avec ce qu'il impose aussitôt autour de lui, enfreint une règle */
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
    if(len&&!(len===total(G,x)&&clues(G,x,-1)))ko={c:'boucle',p:TOT,zc:[],zv:[],ze:L.filter(f=>x[f]===1)};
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

/* ---------- génération ---------- */
const RING=[[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1]];
/* la case c peut changer de camp sans trou, ni coupure, ni contact par un coin : nombre de voisines dans la région, sinon 0 */
function flipOk(R,w,h,c){
  const r=c/w|0,k=c%w,a=RING.map(([dr,dk])=>{const y=r+dr,z=k+dk;return y>=0&&y<h&&z>=0&&z<w&&R[y*w+z]?1:0});
  let t=0;for(let i=0;i<8;i++)if(a[i]!==a[(i+1)%8])t++;
  const q=a[0]+a[2]+a[4]+a[6];
  return t===2&&q<4?q:0;
}
function region(w,h,part){
  const N=w*h,R=new Array(N).fill(0),goal=Math.round(N*part);let n=1;
  R[(h>>1)*w+(w>>1)]=1;
  for(let t=0;t<N*200&&n<goal;t++){
    const c=Math.random()*N|0;if(R[c])continue;
    const q=flipOk(R,w,h,c);
    if(q&&Math.random()<[0,1,.3,.12][q]){R[c]=1;n++}
  }
  /* on brasse le bord en gardant de préférence un contour long */
  for(let t=0;t<N*6;t++){
    const c=Math.random()*N|0,q=flipOk(R,w,h,c);if(!q)continue;
    if(R[c]?n<=goal*.9:n>=goal*1.1)continue;
    const gain=(R[c]?-1:1)*(4-2*q);
    if(gain>=0||Math.random()<.2){R[c]=1-R[c];n+=R[c]?1:-1}
  }
  return R;
}
function pose(w,h){
  const T=net(w,h),R=region(w,h,.5+Math.random()*.1),dans=c=>c>=0&&R[c]?1:0;
  const sol=T.ec.map(([a,b])=>dans(a)!==dans(b)?1:0);
  return{w,h,num:T.ci.map(l=>l.reduce((s,e)=>s+sol[e],0)),giv:[],sol};
}
function gen(d){
  const [w,h,max,lim,part,want]=CFG[d],N=w*h,t0=Date.now(),el=()=>Date.now()-t0;let best=null,bs=-1;
  for(let at=0;at<3000;at++){
    if(el()>(best?800:1200))break;
    const p=pose(w,h);let r=solve(mk(p),max,0),left=N;
    if(!r.ok)continue;
    const lo=Math.ceil(N*part);
    for(const c of shuffle(range(N))){
      if(left<=lo||el()>1000)break;
      const v=p.num[c];p.num[c]=-1;
      const q=solve(mk(p),max,0);
      if(q.ok){r=q;left--}else p.num[c]=v;
    }
    let s=r.t+Math.min(3,r.lk);
    if(lim)for(const c of shuffle(range(N).filter(c=>p.num[c]>=0))){
      if(el()>1250)break;
      const v=p.num[c];p.num[c]=-1;
      const q=solve(mk(p),max,lim,null,t0+1400);
      if(q.ok){if(q.hyp){s=10;break}}else p.num[c]=v;
    }
    if(s>bs){bs=s;best=p}
    if(bs>=want)break;
  }
  if(best)return best;
  /* dernier recours : tous les chiffres, et quelques traits donnés là où les règles butent */
  const p=pose(w,h);
  for(let k=0;k<400;k++){
    const r=solve(mk(p),Math.min(max,2),0);if(r.ok)break;
    const l=range(p.sol.length).filter(e=>p.sol[e]&&r.x[e]!==1);if(!l.length)break;
    p.giv.push(l[Math.random()*l.length|0]);
  }
  return p;
}

/* ---------- partie ---------- */
function won(S){
  const G=gOf(S.p),T=G.T,x=S.st.x;let f=-1;
  for(let v=0;v<T.V;v++){let n=0;for(const e of T.vi[v])if(x[e]===1){n++;f=e}if(n&&n!==2)return false}
  return f>=0&&tour(T,x,f)===total(G,x)&&clues(G,x,-1);
}
function render(S){
  const p=S.p,G=gOf(p),T=G.T,{w,h}=p,x=S.st.x,W=w*U+2*PAD,H=h*U+2*PAD;
  const px=v=>v%(w+1)*U+PAD,py=v=>(v/(w+1)|0)*U+PAD,seg=e=>{const [a,b]=T.ev[e];return`M${px(a)} ${py(a)}L${px(b)} ${py(b)}`};
  let cells='',nums='',lines='',red='',cr='',hits='',pts='',ins='',nb=0,ok=0;
  const gagne=S.done||won(S),faux=new Uint8Array(T.M);
  if(!gagne)for(let e=0;e<T.M;e++)if(x[e]===1&&!faux[e]&&tour(T,x,e))faux[e]=1; /* boucle fermée trop tôt */
  for(let c=0;c<T.C;c++){
    const r=c/w|0,k=c%w,X=k*U+PAD,Y=r*U+PAD,n=p.num[c];
    cells+=`<rect class="cl" data-i="${c}" x="${X+7}" y="${Y+7}" width="86" height="86" rx="12"/>`;
    if(n<0)continue;
    let on=0,un=0;for(const e of T.ci[c]){if(x[e]===1)on++;else if(!x[e])un++}
    nb++;let cl='nu';
    if(on===n){cl+=' ok';ok++}else if(on>n||on+un<n)cl+=' bad';
    nums+=`<text class="${cl}" x="${X+50}" y="${Y+50}" dy=".355em">${n}</text>`;
  }
  if(S.done)for(let r=0;r<h;r++){
    let i=0;for(let k=0;k<w;k++){if(x[T.nH+r*(w+1)+k]===1)i^=1;if(i)ins+=`M${k*U+PAD} ${r*U+PAD}h100v100h-100z`}
  }
  for(let e=0;e<T.M;e++){
    const [a,b]=T.ev[e];
    if(x[e]===1){if(faux[e])red+=seg(e);else lines+=seg(e)}
    else if(x[e]===2){const mx=(px(a)+px(b))/2,my=(py(a)+py(b))/2;cr+=`M${mx-9} ${my-9}l18 18M${mx+9} ${my-9}l-18 18`}
    hits+=`<path class="hit${e===CT.flash?' fl':''}" data-e="${e}" d="${seg(e)}"/>`;
  }
  let gv='';for(const e of p.giv)gv+=seg(e);
  for(let v=0;v<T.V;v++){
    let n=0;for(const e of T.vi[v])if(x[e]===1)n++;
    const X=px(v),Y=py(v);
    pts+=`<circle class="po" cx="${X}" cy="${Y+2.5}" r="8.5"/><circle class="pi${n>2?' bad':''}" cx="${X}" cy="${Y}" r="${n>2?13:7.5}"/><circle class="pl" cx="${X-2}" cy="${Y-2.5}" r="2.4"/><circle class="pt" data-v="${v}" cx="${X}" cy="${Y}" r="20"/>`;
  }
  CT.board.className='slk'+(S.done?' won':'');
  CT.board.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" aria-hidden="true">${ins?`<path class="in" d="${ins}"/>`:''}${nums}<path class="cr" d="${cr}"/>
    <g class="co"><path class="c0" d="${lines+red}"/><path class="c1" d="${lines}"/><path class="c2" d="${lines}"/><path class="c3" d="${lines}"/><path class="cg" d="${gv}"/><path class="c1 rd" d="${red}"/></g>${cells}${pts}${hits}</svg>`;
  CT.flash=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${ok}/${nb} chiffres satisfaits`);
}

/* ---------- gestes : toucher un côté, ou glisser de point en point ---------- */
const pos=e=>{const b=CT.board.getBoundingClientRect(),u=CT.cs;return[(e.clientX-b.left)/u-PAD/U,(e.clientY-b.top)/u-PAD/U]};
const borne=(v,a,b)=>Math.max(a,Math.min(b,v));
function nearEdge(p,fx,fy){
  const {w,h}=p,r=Math.round(fy),k=Math.round(fx),dy=Math.abs(fy-r),dx=Math.abs(fx-k);
  if(Math.min(dx,dy)>.44||fx<-.5||fy<-.5||fx>w+.5||fy>h+.5)return -1;
  if(dy<=dx)return borne(r,0,h)*w+borne(Math.floor(fx),0,w-1);
  return net(w,h).nH+borne(Math.floor(fy),0,h-1)*(w+1)+borne(k,0,w);
}
function depart(S,f){
  const {w,h}=S.p,[x0,y0]=drag.f,k=borne(Math.round(x0),0,w),r=borne(Math.round(y0),0,h);
  if(drag.e<0||Math.max(Math.abs(x0-k),Math.abs(y0-r))<.3)return r*(w+1)+k;
  /* doigt posé au milieu d'un côté : on part du bout opposé au mouvement */
  const [a,b]=net(w,h).ev[drag.e],D=v=>Math.hypot(v%(w+1)-f[0],(v/(w+1)|0)-f[1]);
  return D(a)>D(b)?a:b;
}
function pas(S,v){
  const T=net(S.p.w,S.p.h),P=drag.path,cur=P[P.length-1].v,x=S.st.x;
  if(P.length>1&&P[P.length-2].v===v){const q=P.pop();x[q.e]=q.old;if(P.length===1)drag.val=-1;return}
  const e=T.vi[cur].find(f=>T.ev[f][0]===v||T.ev[f][1]===v),old=x[e];
  if(drag.val<0)drag.val=old===1&&!gOf(S.p).x0[e]?0:1;
  if(!gOf(S.p).x0[e]&&old!==drag.val&&(drag.val===1||old===1)){
    if(!drag.snap){CT.snap();drag.snap=true}
    x[e]=drag.val;
  }
  P.push({v,e,old});
}

/* ---------- aide graduée ---------- */
const EV={s2:1,plein:1}; /* évidences que le joueur n'a pas besoin de marquer d'une croix */
const list=(a,k)=>(a||[]).map(v=>`[data-${k}="${v}"]`);
const step=(text,o,l)=>{const s={text,zone:o.zc||[],selZone:[...list(o.zv,'v'),...list(o.ze,'e')].join(',')};if(l)s.selFocus=list(l,'e').join(',');return s};
const fin=(l,v)=>v===1?(l.length>1?'<b>Tracez les côtés cerclés.</b>':'<b>Tracez le côté cerclé.</b>'):(l.length>1?'<b>Les côtés cerclés restent vides</b> : mettez-y une croix.':'<b>Le côté cerclé reste vide</b> : mettez-y une croix.');
function explain(S){
  const p=S.p,G=gOf(p),T=G.T,st=S.st.x;
  const autour=e=>[...new Set(T.ev[e].flatMap(v=>T.vi[v]).flatMap(f=>T.ec[f]))].filter(c=>c>=0);
  const joue=(l,v)=>S=>{CT.snap();for(const e of l)S.st.x[e]=v;return l[0]};
  const faux=range(T.M).filter(e=>st[e]&&(st[e]===1)!==(p.sol[e]===1));
  if(faux.length){
    const e=faux[0],z={zc:autour(e)};
    return{steps:[
      step(faux.length>1?`${faux.length} côtés marqués ne vont pas avec la solution. Vérifiez d’abord la zone teintée.`:'Un côté marqué ne va pas avec la solution. Vérifiez la zone teintée.',z),
      step(st[e]===1?'Ce trait est de trop : recomptez les chiffres et les points autour de lui.':'Cette croix est de trop : la boucle a besoin de ce côté.',z,[e])
    ],apply:joue([e],0),label:'Corriger'};
  }
  const x=Int8Array.from(st);let d=null;
  for(let k=0;k<600;k++){
    const r=prop(G,x,3,true,0,null);
    if(r.k!==2)break;
    if(!EV[r.d.c]){d=r.d;break}
    for(const e of r.d.l)x[e]=r.d.v;
  }
  if(d)return{steps:[step(d.q,d),step(`${d.p} ${fin(d.l,d.v)}`,d,d.l)],apply:joue(d.l,d.v),kind:d.c};
  const NOM=['','un trait','une croix'],l=look(G,x);
  if(l){
    const z={zc:autour(l.e)};
    return{steps:[
      step('Aucune règle ne conclut seule ici, mais un côté de cette zone n’a qu’une valeur possible. Essayez-les du regard.',z),
      step(`Que donnerait ${NOM[l.no]} sur le côté cerclé, avec ce que cela impose juste à côté ?`,z,[l.e]),
      step(`Avec ${NOM[l.no]} ici, ${l.ko.p}. ${fin([l.e],l.v)}`,l.ko,[l.e])
    ],apply:joue([l.e],l.v),kind:'regard'};
  }
  const b=bestHyp(G,x,3,14,Date.now()+1000,1e9);
  if(b){
    const q=b.h,z={zc:autour(q.e)};
    return{steps:[
      step('Les règles directes ne suffisent plus : c’est l’endroit de faire une hypothèse, la seule dont cette grille ait besoin. Cherchez dans la zone teintée.',z),
      step(`Supposez ${NOM[q.no]} sur le côté cerclé, et suivez les conséquences de proche en proche.`,z,[q.e]),
      step(`Avec ${NOM[q.no]} ici, les côtés teintés sont fixés l’un après l’autre, et ${q.ko.p}. C’est impossible. ${fin([q.e],q.v)}`,{zc:q.ko.zc,zv:q.ko.zv,ze:q.tr.concat(q.ko.ze||[])},[q.e])
    ],apply:joue([q.e],q.v),kind:'hypothese'};
  }
  const e=range(T.M).find(f=>p.sol[f]&&x[f]!==1);if(e===undefined)return null;
  return{steps:[step('Pas de déduction immédiate. Regardez la zone teintée : par où la boucle peut-elle passer ?',{zc:autour(e)}),step(`La boucle passe par ce côté. ${fin([e],1)}`,{zc:autour(e)},[e])],apply:joue([e],1)};
}

const CSS=`
#app.gm-slitherlink{--sc1:light-dark(#dfe7ee,#1c2733);--sc2:light-dark(#93a8bd,#0b1118);--mk:light-dark(rgba(45,70,100,.1),rgba(160,190,225,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='170' height='150'%3E%3Cg fill='none' stroke='%23000' stroke-width='6' stroke-linejoin='round'%3E%3Cpath d='M18 22h52v28h34v46H70v28H18V84h24V56H18z'/%3E%3C/g%3E%3Ccircle cx='140' cy='38' r='5'/%3E%3Ccircle cx='140' cy='112' r='5'/%3E%3C/svg%3E") center/170px 150px}
.slk{--hint:#7db6ff;--err:#ff7a6b;border-radius:14px;background:var(--tx-grain),radial-gradient(130% 100% at 25% 0%,#4b5a67,#2b3641 60%,#222c35);box-shadow:inset 0 3px 9px rgba(0,0,0,.55),0 0 0 8px light-dark(#b9874f,#6a4929),0 0 0 9.5px light-dark(#7c5328,#38240f),0 22px 40px -4px var(--shd)}
.slk svg{display:block;overflow:visible}
.slk .nu{font:600 54px/1 Outfit,system-ui,sans-serif;text-anchor:middle;fill:#f1f4f2;transition:fill .15s,opacity .15s}
.slk .nu.ok{fill:#a9bcc8;opacity:.55}
.slk .nu.bad{fill:var(--err)}
.slk .cr{stroke:#b9c7d2;stroke-opacity:.62;stroke-width:4.5;stroke-linecap:round;fill:none}
.slk .co path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.slk .c0{stroke:#000;stroke-opacity:.42;stroke-width:21;transform:translate(3px,6px)}
.slk .c1{stroke:#7b4312;stroke-width:20}
.slk .c2{stroke:#f2b557;stroke-width:14.5}
.slk .c3{stroke:#b26c1c;stroke-width:14.5;stroke-dasharray:3 9;stroke-linecap:butt!important;stroke-opacity:.75}
.slk .cg{stroke:#fff3d6;stroke-width:5}
.slk .rd{stroke:#e2493b;stroke-width:16}
.slk .po{fill:#000;fill-opacity:.5}
.slk .pi{fill:#d9b26a;stroke:#6d4b17;stroke-width:1.5}
.slk .pi.bad{fill:var(--err);stroke:#fff}
.slk .pl{fill:#fff;fill-opacity:.75}
.slk .cl{fill:transparent}
.slk .pt{fill:transparent}
.slk .hit{fill:none;stroke:transparent;stroke-width:26;stroke-linecap:round}
.slk .cl.ct-hz{fill:color-mix(in srgb,var(--hint) 24%,transparent);outline:none!important}
.slk .pt.ct-hz{fill:color-mix(in srgb,var(--hint) 45%,transparent);stroke:var(--hint);stroke-width:4;outline:none!important}
.slk .hit.ct-hz{stroke:color-mix(in srgb,var(--hint) 42%,transparent);outline:none!important}
.slk .hit.ct-hc{stroke:var(--hint);stroke-opacity:.85;outline:none!important;animation:slkh 1.2s ease-in-out infinite!important}
@keyframes slkh{50%{stroke-opacity:.4}}
.slk .hit.fl{animation:slkf .8s ease 2}
@keyframes slkf{50%{stroke:#fff6d8}}
.slk .in{fill:#f2b557;fill-opacity:.24;animation:slki .7s ease-out both}
@keyframes slki{from{fill-opacity:0}}
.slk.won .co{animation:slkw .8s ease 2}
@keyframes slkw{50%{filter:brightness(1.35)}}
@media(prefers-reduced-motion:reduce){.slk .in,.slk.won .co,.slk .hit.fl,.slk .hit.ct-hc{animation:none!important}.slk .nu{transition:none}}`;

const spec={
  name:'Slitherlink',alias:'La boucle',fam:'grilles',ord:15,pal:'slate',noun:'grille',labelName:'Grille',
  rule:'Tracez une seule boucle sur les côtés des cases. Chaque chiffre dit combien de côtés de sa case sont tracés.',
  rules:`<ul><li>La boucle suit les côtés des cases et revient à son point de départ.</li><li>Il n’y en a qu’une : elle ne se croise pas, ne se touche pas et ne laisse aucun trait à part.</li><li>Un chiffre de 0 à 3 donne le nombre de traits autour de sa case.</li><li>Une case sans chiffre peut avoir n’importe quel nombre de traits.</li></ul><p>Touchez un côté : un premier toucher pose un trait, un deuxième une croix (côté vide), un troisième efface. Glissez le doigt de point en point pour tracer plusieurs côtés d’un coup ; revenir en arrière défait le tracé, et glisser le long de traits déjà posés les efface. Un chiffre satisfait s’estompe, un chiffre impossible passe en rouge. Il arrive qu’un trait soit donné au départ : un filet clair le signale, et il ne s’efface pas.</p><p>En facile, les chiffres et les points suffisent. En moyen s’ajoutent les coins des chiffres, puis en difficile les diagonales, l’intérieur et l’extérieur de la boucle. De facile à difficile, rien n’est à supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-slitherlink-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a6d80"/><stop offset="1" stop-color="#1d2833"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-slitherlink-b)"/><path d="M18 18h40v20h20v40H38V58H18z" fill="#f2b557" fill-opacity=".2"/><g fill="none" stroke-linejoin="round"><path d="M18 18h40v20h20v40H38V58H18z" stroke="#000" stroke-opacity=".4" stroke-width="8" transform="translate(1.5 3)"/><path d="M18 18h40v20h20v40H38V58H18z" stroke="#7b4312" stroke-width="7.6"/><path d="M18 18h40v20h20v40H38V58H18z" stroke="#f6bd62" stroke-width="5.4"/><path d="M18 18h40v20h20v40H38V58H18z" stroke="#b26c1c" stroke-width="5.4" stroke-dasharray="1.4 3.6" stroke-opacity=".8"/></g><g fill="#e4c07c" stroke="#5d3f12" stroke-width=".8"><circle cx="18" cy="18" r="3"/><circle cx="38" cy="18" r="3"/><circle cx="58" cy="18" r="3"/><circle cx="78" cy="18" r="3"/><circle cx="18" cy="38" r="3"/><circle cx="38" cy="38" r="3"/><circle cx="58" cy="38" r="3"/><circle cx="78" cy="38" r="3"/><circle cx="18" cy="58" r="3"/><circle cx="38" cy="58" r="3"/><circle cx="58" cy="58" r="3"/><circle cx="78" cy="58" r="3"/><circle cx="18" cy="78" r="3"/><circle cx="38" cy="78" r="3"/><circle cx="58" cy="78" r="3"/><circle cx="78" cy="78" r="3"/></g><g font-family="Outfit,system-ui,sans-serif" font-weight="700" font-size="13" text-anchor="middle" fill="#fff"><text x="28" y="32.6">2</text><text x="68" y="32.6">1</text><text x="48" y="52.6">0</text><text x="28" y="72.6">2</text><text x="68" y="72.6">2</text></g>`,
  glyph:`<path d="M10 10h18v10h10v18H20V28H10z" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="3.6" stroke-linejoin="round"/><g fill="#fff"><circle cx="38" cy="10" r="2.4"/><circle cx="10" cy="38" r="2.4"/></g><text x="24" y="29" font-family="Outfit,system-ui,sans-serif" font-weight="700" font-size="12" text-anchor="middle" fill="#fff">2</text>`,
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen,
  init(p){const x=new Array(p.sol.length).fill(0);for(const e of p.giv)x[e]=1;return{st:{x}}},
  fit(S,W,H){
    const {w,h}=S.p,a=w+2*PAD/U,b=h+2*PAD/U,cs=Math.max(20,Math.min(62,Math.floor(Math.min(W/a,H/b)*2)/2));
    CT.cs=cs;CT.board.style.cssText=`width:${a*cs}px;height:${b*cs}px`;
  },
  render,won,explain,
  down(S,e){
    const f=pos(e);
    drag={S,f,e:nearEdge(S.p,f[0],f[1]),path:null,val:-1,snap:false,avant:JSON.stringify(S.st)};
    CT.capture(e);
  },
  move(S,e){
    if(!drag||drag.S!==S)return;
    const {w,h}=S.p,f=pos(e);
    if(!drag.path){
      if(Math.hypot(f[0]-drag.f[0],f[1]-drag.f[1])<.42)return;
      drag.path=[{v:depart(S,f),e:-1,old:0}];
    }
    const k=borne(Math.round(f[0]),0,w),r=borne(Math.round(f[1]),0,h);
    if(Math.max(Math.abs(f[0]-k),Math.abs(f[1]-r))>.4)return;
    let ch=false;
    for(let g=0;g<w+h;g++){
      const cur=drag.path[drag.path.length-1].v,dr=r-(cur/(w+1)|0),dk=k-cur%(w+1);
      if(!dr&&!dk)break;
      pas(S,Math.abs(dr)>=Math.abs(dk)?cur+Math.sign(dr)*(w+1):cur+Math.sign(dk));ch=true;
    }
    if(ch)CT.render();
  },
  up(S,ev,cancel){
    const d=drag;drag=null;
    if(!d||d.S!==S)return;
    if(d.path){
      if(d.snap&&JSON.stringify(S.st)===d.avant){S.hist.pop();CT.render();return}
      if(!d.snap)return;
    }else{
      if(cancel||d.e<0||gOf(S.p).x0[d.e])return;
      CT.snap();S.st.x[d.e]=(S.st.x[d.e]+1)%3;
    }
    CT.render();CT.save();CT.check();
  },
  finish(){drag=null}
};
(window.CTQ=window.CTQ||[]).push(['slitherlink',spec]);
})();
