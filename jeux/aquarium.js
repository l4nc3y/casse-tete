/* Casse-tête : Aquarium (Remplir les bassins). Famille « grilles », jeu à marques, contrat en tête de app.js.
   p = {n, reg:[bassin de chaque case], rowT, colT:[cases pleines par ligne, par colonne], sol:[0/1] (1 = eau), col:[teinte par bassin],
        giv:[0 | 1 eau | 2 air] (facultatif : bassins donnés d'office, dernier recours de la génération)} ; S.m : 1 = eau, 2 = air.
   Un bassin se résume à son niveau : le nombre de ses lignes pleines, comptées depuis le bas. Les marques de S.m restent toujours
   conformes à cette règle : poser de l'eau remplit aussi ce qui est à la même hauteur ou plus bas, poser de l'air vide ce qui est plus haut. */
(()=>{
let CT,drag=null;
let seenS=null,seenW=null; /* eau du dernier rendu, pour n'animer que les cases qui viennent de se remplir */
const STOP={}; /* interruption d'une recherche trop longue */
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const any=a=>a[Math.random()*a.length|0];
const lvl=S=>CT.LL(spec,S.diff);
/* taille, cases par bassin en moyenne, rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
const CFG={
  facile:{n:6,avg:4.6,max:1,suite:0,min:1},
  moyen:{n:7,avg:5,max:2,suite:0,min:2},
  difficile:{n:8,avg:5.2,max:2,suite:0,min:2},
  expert:{n:10,avg:5.6,max:3,suite:4,min:4}
};

/* ---------- structure ---------- */
/* tk : cases de chaque bassin ; need[c] : niveau à partir duquel la case c est pleine ; H : hauteur de chaque bassin ;
   lines : lignes puis colonnes, avec leurs cases groupées par bassin ; rep[c] : première case du même bassin sur la même ligne */
function geom(n,reg){
  const N=n*n,tk=[],top=[],bot=[],rep=new Array(N).fill(0);
  for(let c=0;c<N;c++){const R=reg[c],r=c/n|0;if(!tk[R]){tk[R]=[];top[R]=r}tk[R].push(c);bot[R]=r}
  const need=range(N).map(c=>bot[reg[c]]-(c/n|0)+1),H=tk.map((z,R)=>bot[R]-top[R]+1);
  const lines=range(2*n).map(i=>{
    const c=i<n?range(n).map(k=>i*n+k):range(n).map(r=>r*n+i-n),mp=new Map();
    for(const x of c){if(!mp.has(reg[x]))mp.set(reg[x],[]);mp.get(reg[x]).push(x)}
    const g=[...mp.values()];
    if(i<n)for(const b of g)for(const x of b)rep[x]=b[0];
    return{c,g,row:i<n,nm:i<n?`la ligne ${i+1}`:`la colonne ${i-n+1}`,sel:i<n?`[data-row="${i}"]`:`[data-col="${i-n}"]`};
  });
  return{tk,need,H,lines,rep};
}
const GC=new WeakMap();
function geoOf(p){let g=GC.get(p);if(!g){g=geom(p.n,p.reg);GC.set(p,g)}return g}
/* sommes possibles des largeurs a (bit s = somme s), sans la largeur d'indice no */
const sums=(a,no)=>{let b=1;a.forEach((x,i)=>{if(i!==no)b|=b<<x});return b};
const cs=x=>`${x} case${x>1?'s':''}`;

/* ---------- règles directes et impossibilités (CT.mkRun, CT.mkExplain) ----------
   q : question posée par la première étape de l'aide, p : raisonnement, sel : nombre du bord concerné */
function aqK(p,G=geoOf(p)){
  const {n,reg,rowT,colT,giv}=p,N=n*n,{tk,need,H,lines,rep}=G,T=i=>i<n?rowT[i]:colT[i-n],free=c=>!giv||!giv[c];
  /* niveaux possibles lo..hi de chaque bassin, et état d'une case : 1 pleine, 2 vide, 0 inconnue */
  const lev=m=>{
    const lo=new Array(H.length).fill(0),hi=H.slice();
    for(let c=0;c<N;c++){const x=(giv&&giv[c])||m[c],R=reg[c];if(x===1){if(need[c]>lo[R])lo[R]=need[c]}else if(x===2&&need[c]-1<hi[R])hi[R]=need[c]-1}
    return{lo,hi,st:c=>lo[reg[c]]>=need[c]?1:hi[reg[c]]<need[c]?2:0};
  };
  const tally=(l,st)=>{let f=0;const u=[];for(const c of l.c){const s=st(c);if(s===1)f++;else if(!s)u.push(c)}return{f,u}};
  const K={N,free,vals:[1,2],nom:{1:'de l’eau',2:'de l’air'},near:c=>tk[reg[c]],
    skip:()=>c=>rep[c]!==c,
    open:m=>{const {st}=lev(m);return range(N).filter(c=>!st(c))},
    ded(m,max){
      if(K.end&&Date.now()>K.end)throw STOP;
      const {st}=lev(m);
      /* même niveau partout dans un bassin */
      for(let c=0;c<N;c++){
        if(m[c]||!free(c))continue;
        const v=st(c);if(!v)continue;
        const z=tk[reg[c]],e=z.filter(x=>!m[x]&&st(x)===v);
        return{t:1,cells:e,v,zone:z,q:'Dans un bassin, l’eau est au même niveau partout. Regardez ce qui est déjà connu de celui-ci.',p:v===1?'l’eau est au même niveau partout dans ce bassin : ce qui est à la même hauteur ou plus bas est plein aussi':'l’eau est au même niveau partout dans ce bassin : ce qui est à la même hauteur ou plus haut est vide aussi'};
      }
      const C=lines.map(l=>tally(l,st));
      for(let i=0;i<2*n;i++){
        const l=lines[i],{f,u}=C[i],q=T(i)-f;if(!u.length)continue;
        const ask=`Regardez ${l.nm} : comparez son nombre aux cases pleines et aux cases encore inconnues.`;
        if(!q)return{t:1,cells:u,v:2,zone:l.c,sel:l.sel,q:ask,p:T(i)?`${l.nm} a son compte de ${cs(T(i))} d’eau : le reste est de l’air`:`${l.nm} porte un 0 : elle ne contient que de l’air`};
        if(u.length===q)return{t:1,cells:u,v:1,zone:l.c,sel:l.sel,q:ask,p:`${l.nm} n’a plus que les places qu’il lui faut : elles sont pleines`};
      }
      /* largeur d'un bassin sur une ligne : tout ou rien */
      for(let i=0;i<n;i++){
        const l=lines[i],{f,u}=C[i],q=T(i)-f;if(!u.length||q<0)continue;
        const ask=`Regardez ${l.nm}. Sur une même ligne, un bassin se remplit d’un bloc : toutes ses cases ou aucune.`;
        for(const b of l.g){
          if(st(b[0]))continue;
          if(b.length>q)return{t:1,cells:b,v:2,zone:l.c,sel:l.sel,q:ask,p:`il ne manque que ${cs(q)} d’eau dans ${l.nm}, et ce bassin y occupe ${cs(b.length)} : l’eau n’y monte pas jusque-là`};
          if(u.length-b.length<q)return{t:1,cells:b,v:1,zone:l.c,sel:l.sel,q:ask,p:`il manque ${cs(q)} d’eau dans ${l.nm} ; sans ce bassin, il n’en resterait que ${u.length-b.length} à remplir : il est donc plein à cette hauteur`};
        }
      }
      if(max<2)return null;
      /* bassin dans une colonne : l'eau y monte depuis le bas */
      for(let i=n;i<2*n;i++){
        const l=lines[i],{f,u}=C[i],q=T(i)-f;if(!u.length||q<0)continue;
        const ask=`Regardez ${l.nm}. Dans une colonne, un bassin se remplit toujours depuis le bas.`;
        for(const b of l.g){
          const x=b.filter(c=>!st(c)),a=x.length,k=q-(u.length-a);if(!a)continue;
          if(a>q)return{t:2,cells:x.slice(0,a-q),v:2,zone:l.c,sel:l.sel,q:ask,p:`il ne manque que ${cs(q)} d’eau dans ${l.nm} : ce bassin, qui se remplit depuis le bas, ne peut pas y monter plus haut`};
          if(k>0)return{t:2,cells:x.slice(a-k),v:1,zone:l.c,sel:l.sel,q:ask,p:`il manque ${cs(q)} d’eau dans ${l.nm}, et les autres bassins n’en offrent que ${u.length-a} : celui-ci en remplit au moins ${k}, depuis le bas`};
        }
      }
      /* sommes de largeurs sur une ligne */
      for(let i=0;i<n;i++){
        const l=lines[i],{f,u}=C[i],q=T(i)-f;if(!u.length||q<0)continue;
        const B=l.g.filter(b=>!st(b[0])),w=B.map(b=>b.length);
        for(let j=0;j<B.length;j++){
          const s=sums(w,j),inn=q>=w[j]&&(s>>(q-w[j])&1),out=s>>q&1;if(inn&&out||!inn&&!out)continue;
          const ask=`Regardez ${l.nm}. Chaque bassin y compte pour toute sa largeur ou pour rien : quelles largeurs donnent le bon total ?`;
          return{t:2,cells:B[j],v:inn?1:2,zone:l.c,sel:l.sel,q:ask,p:`il manque ${cs(q)} d’eau dans ${l.nm}, où les bassins encore inconnus ont pour largeurs ${w.join(', ')}. ${inn?'Sans celui-ci, aucune addition ne donne ce total : il est plein à cette hauteur':'Avec celui-ci, aucune addition ne donne ce total : il est vide à cette hauteur'}`};
        }
      }
      return null;
    },
    non(m){
      const {lo,hi,st}=lev(m);
      for(let R=0;R<H.length;R++)if(lo[R]>hi[R])return{p:'l’eau et l’air ne seraient plus au même niveau partout dans un bassin',zone:tk[R]};
      for(let i=0;i<2*n;i++){
        const l=lines[i],{f,u}=tally(l,st),q=T(i)-f;
        if(q<0)return{p:`${l.nm} aurait trop de cases pleines`,zone:l.c};
        if(u.length<q)return{p:`${l.nm} n’aurait plus assez de cases à remplir`,zone:l.c};
        if(i<n&&q&&!(sums(l.g.filter(b=>!st(b[0])).map(b=>b.length),-1)>>q&1))return{p:`dans ${l.nm}, aucune addition de largeurs de bassins ne donnerait le bon total`,zone:l.c};
      }
      return null;
    },
    fini(m){const {lo,hi}=lev(m);return lo.every((x,R)=>x===hi[R])}};
  return K;
}

/* ---------- génération ---------- */
function tanksOf(n,k){
  const N=n*n,O=CT.nb(n).o,reg=new Array(N).fill(-1),size=new Array(k).fill(1);
  shuffle(range(N)).slice(0,k).forEach((c,i)=>{reg[c]=i});
  for(let left=N-k;left>0;left--){
    const fr=[];for(let c=0;c<N;c++)if(reg[c]<0)for(const y of O[c])if(reg[y]>=0)fr.push([c,reg[y]]);
    /* deux tirages, le plus petit bassin l'emporte : des tailles variées, sans bassin géant */
    const a=any(fr),b=any(fr),x=size[a[1]]<=size[b[1]]?a:b;
    reg[x[0]]=x[1];size[x[1]]++;
  }
  return reg;
}
/* wr[R] : première ligne pleine du bassin R */
function make(n,reg,wr){
  const sol=range(n*n).map(c=>(c/n|0)>=wr[reg[c]]?1:0);
  return{n,reg,rowT:range(n).map(r=>range(n).reduce((s,k)=>s+sol[r*n+k],0)),colT:range(n).map(k=>range(n).reduce((s,r)=>s+sol[r*n+k],0)),sol};
}
function aqGen(d){
  const {n,avg,max,suite,min}=CFG[d],N=n*n,O=CT.nb(n).o,t0=Date.now(),el=()=>Date.now()-t0;
  let best=null,bt=-1,part=null,pq=1e9;
  const test=(p,mx,su,ms)=>{
    const K=aqK(p,geom(n,p.reg));if(ms)K.end=Date.now()+ms;
    let r;
    try{r=CT.mkRun(K,mx,su)}catch(e){if(e!==STOP)throw e;return{ok:false,t:0,q:1e9,open:[]}}
    r.open=r.ok?[]:K.open(r.m);r.q=r.open.length;
    return r;
  };
  const rowR=(G,R)=>[(G.tk[R][0]/n|0),(G.tk[R][G.tk[R].length-1]/n|0)];
  const pour=(G,R)=>{const [a,b]=rowR(G,R);return a+(Math.random()*(b-a+2)|0)};
  for(;;){
    const e0=el();if(best&&(bt>=min||e0>1700)||e0>2100)break;
    /* facile : règles directes seules ; si rien ne vient, rang suivant admis */
    const mx=max<2&&!best&&e0>1000?2:max;
    let reg=tanksOf(n,Math.round(N/avg)),G=geom(n,reg),wr=G.tk.map((z,R)=>pour(G,R)),p=make(n,reg,wr),r=test(p,mx,0);
    /* retouches près des cases encore inconnues : autre niveau, ou case passée au bassin voisin */
    for(let it=0,lost=0;it<500&&lost<60&&!r.ok&&r.open.length;it++){
      if(el()>2100)break;
      if(suite&&it%15===14&&r.q<N*.35){const f=test(p,max,suite,250);if(f.ok){r=f;break}}
      lost++;
      const u=any(r.open),R=reg[u],wr2=wr.slice();let reg2=reg;
      if(Math.random()<.45)wr2[R]=pour(geom(n,reg),R);
      else{
        const oth=O[u].map(y=>reg[y]).filter(x=>x!==R);if(!oth.length)continue;
        reg2=reg.slice();reg2[u]=any(oth);
        if(!CT.regConnected(n,reg2,R))continue;
      }
      const p2=make(n,reg2,wr2),r2=test(p2,mx,0);
      if(r2.ok||r2.q<=r.q){if(r2.q<r.q)lost=0;reg=reg2;wr=wr2;p=p2;r=r2}
    }
    if(!r.ok&&suite&&r.q<N*.5&&el()<2200){const f=test(p,max,suite,250);if(f.ok)r=f}
    if(!r.ok){if(r.q<pq||!part){pq=r.q;part=p}continue}
    if(r.t>bt){bt=r.t;best=p}
  }
  let p=best;
  if(!p){
    /* dernier recours : grille plus facile, un bassin donné à chaque blocage */
    p=part||make(n,range(N).map(c=>c%n),range(n).map(()=>Math.random()*(n+1)|0));
    const G=geom(n,p.reg),giv=new Array(N).fill(0);let used=false;
    for(let k=0;k<=G.tk.length;k++){
      const K=aqK(used?{...p,giv}:p,G),r=CT.mkRun(K,2,0);if(r.ok)break;
      const o=K.open(r.m);if(!o.length)break;
      for(const c of G.tk[p.reg[any(o)]])giv[c]=p.sol[c]?1:2;
      used=true;
    }
    if(used)p.giv=giv;
  }
  p.reg=p.reg.slice();p.col=CT.colorRegions(n,p.reg,CT.regsOf(p.reg));
  return p;
}

/* ---------- coups : une marque entraîne tout ce qui en découle dans le bassin ; grp reçoit [case, ancienne valeur] ---------- */
const lockedAt=(S,c)=>!!(S.p.giv&&S.p.giv[c]);
function flow(S,c,v,grp){
  const n=S.p.n,r=c/n|0;
  for(const x of geoOf(S.p).tk[S.p.reg[c]]){
    const q=x/n|0;if((v===1?q>=r:q<=r)&&S.m[x]!==v){grp.push([x,S.m[x]]);S.m[x]=v}
  }
}
/* retire la marque v de la case c, et de ce qui n'existait que par elle */
function unflow(S,c,v,grp){
  const n=S.p.n,r=c/n|0;
  for(const x of geoOf(S.p).tk[S.p.reg[c]]){
    const q=x/n|0;if((v===1?q<=r:q>=r)&&S.m[x]===v){grp.push([x,v]);S.m[x]=0}
  }
}
function putAll(S,cells,v){
  const g=[];for(const c of cells)flow(S,c,v,g);
  if(!g.length)return -1;
  CT.pushHist(g);return cells[0];
}
/* nombre touché : de l'air dans les cases inconnues de la ligne ou de la colonne ; une deuxième fois, il est retiré */
function airLine(S,i){
  const l=geoOf(S.p).lines[i],g=[],fr=l.c.filter(c=>!lockedAt(S,c));
  for(const c of fr)if(S.m[c]===0)flow(S,c,2,g);
  if(!g.length)for(const c of fr)if(S.m[c]===2)unflow(S,c,2,g);
  if(g.length){CT.pushHist(g);CT.render();CT.save();CT.check()}
}

/* ---------- état et rendu ---------- */
function aqState(S){
  const p=S.p,{n,rowT,colT,giv}=p,v=S.m.map((x,c)=>(giv&&giv[c])||x);
  const ls=(cells,T)=>{let t=0,u=0;for(const c of cells){if(v[c]===1)t++;else if(!v[c])u++}return{t,cl:t>T||t+u<T?'bad':t===T?'done':''}};
  const L=geoOf(p).lines.map((l,i)=>ls(l.c,i<n?rowT[i]:colT[i-n]));
  return{v,L,water:v.reduce((s,x)=>s+(x===1?1:0),0),total:rowT.reduce((a,b)=>a+b,0)};
}
function aqWon(S){
  const p=S.p,{n,rowT,colT,reg}=p,st=aqState(S),G=geoOf(p);
  if(st.L.some((x,i)=>x.t!==(i<n?rowT[i]:colT[i-n])))return false;
  /* même niveau partout : aucune case vide à la hauteur, ou en dessous, d'une case pleine du même bassin */
  const lo=G.H.map(()=>0);
  st.v.forEach((x,c)=>{if(x===1&&G.need[c]>lo[reg[c]])lo[reg[c]]=G.need[c]});
  return st.v.every((x,c)=>x===1||G.need[c]>lo[reg[c]]);
}
const U=100;
function aqRender(S){
  const p=S.p,{n,reg,rowT,colT,col,giv}=p,N=n*n,W=n*U,st=aqState(S),v=st.v;
  if(seenS!==S||!seenW||seenW.length!==N){seenS=S;seenW=v.map(x=>x===1?1:0)}
  let h='<div></div>',bg='',wat='',top='',air='',wall='',fish='';
  for(let k=0;k<n;k++)h+=`<button class="cnt ${st.L[n+k].cl}" data-col="${k}" aria-label="Colonne ${k+1}, ${colT[k]} cases pleines">${colT[k]}</button>`;
  for(let c=0;c<N;c++){
    const r=c/n|0,k=c%n,x=k*U,y=r*U,R=reg[c];
    if(!k)h+=`<button class="cnt ${st.L[r].cl}" data-row="${r}" aria-label="Ligne ${r+1}, ${rowT[r]} cases pleines">${rowT[r]}</button>`;
    h+=`<div class="cell${giv&&giv[c]?' giv':''}${c===CT.flash?' flash':''}" data-i="${c}"></div>`;
    bg+=`<rect class="aq${col[R]}" x="${x}" y="${y}" width="${U}" height="${U}"/>`;
    if(v[c]===1){
      const open=r===0||reg[c-n]!==R||v[c-n]!==1,nw=seenW[c]?'':' class="aqn"';
      /* surface ondulée seulement en haut de la colonne d'eau */
      wat+=open?`<path${nw} d="M${x} ${y+24}q25-15 50 0t50 0V${y+U}H${x}z"/>`:`<path${nw} d="M${x} ${y-1}h${U}v${U+1}H${x}z"/>`;
      if(open)top+=`<path${nw} d="M${x} ${y+24}q25-15 50 0t50 0"/>`;
      else if((c*7+R)%4===0)fish+=`<circle cx="${x+30+(c*13)%40}" cy="${y+58}" r="7"/><circle cx="${x+42+(c*13)%40}" cy="${y+34}" r="4"/>`;
      if(S.done&&(c*5+R)%7===0)fish+=`<use href="#aq-fish" x="${x+14}" y="${y+36}" width="72" height="48"/>`;
    }else if(v[c]===2)air+=`M${x+U*.41} ${y+U*.41}l${U*.18} ${U*.18}M${x+U*.59} ${y+U*.41}l${-U*.18} ${U*.18}`;
    if(k<n-1&&reg[c+1]!==R)wall+=`M${x+U} ${y}v${U}`;
    if(r<n-1&&reg[c+n]!==R)wall+=`M${x} ${y+U}h${U}`;
  }
  let grid='';for(let i=1;i<n;i++)grid+=`M${i*U} 0V${W}M0 ${i*U}H${W}`;
  const rim=`M0 0H${W}V${W}H0z`;
  h+=`<svg class="aqs" viewBox="0 0 ${W} ${W}" aria-hidden="true"><defs><linearGradient id="aq-gw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${W}"><stop style="stop-color:var(--w1)"/><stop offset="1" style="stop-color:var(--w2)"/></linearGradient></defs>`
    +`${bg}<g fill="url(#aq-gw)">${wat}</g><g class="aqb">${fish}</g><g class="aqt">${top}</g><path class="aqg" d="${grid}"/><path class="aqa" d="${air}"/>`
    +`<g class="aqw"><path d="${wall}${rim}"/><path d="${wall}${rim}"/><path d="${wall}"/></g></svg>`;
  CT.board.className='aqua'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  seenW=v.map(x=>x===1?1:0);
  CT.sub(`${lvl(S)} · ${st.water}/${st.total} cases pleines`);
}

/* ---------- aide graduée : erreurs, règle directe, puis moteur commun (élimination directe, hypothèse) ---------- */
const up=s=>s.charAt(0).toUpperCase()+s.slice(1);
function aqExplain(S){
  const p=S.p,{n,sol}=p,N=n*n,K=aqK(p),fix=(S,c)=>putAll(S,[c],sol[c]?1:2);
  const wrong=range(N).filter(c=>K.free(c)&&((S.m[c]===1&&!sol[c])||(S.m[c]===2&&sol[c])));
  if(wrong.length)return CT.wrongHint(S,wrong,fix);
  const e=K.ded(S.m,9);
  if(e)return{steps:[{text:e.q,zone:e.zone,selFocus:e.sel},{text:up(e.p)+'.',zone:e.zone,focus:e.cells,selFocus:e.sel}],apply:S=>putAll(S,e.cells,e.v),label:e.v===1?'Verser l’eau':'Marquer l’air',kind:'direct'+e.t};
  const x=CT.mkExplain(S,K);
  if(x){
    /* le moteur commun ne marque qu'une case : le reste du bassin suit, dans la même action */
    const ap=x.apply;
    x.apply=S=>{const c=ap(S);if(c<0)return c;const g=S.hist[S.hist.length-1];for(const [y] of g.slice())flow(S,y,S.m[y],g);return c};
    return x;
  }
  /* dernier recours : une case de la solution */
  const left=range(N).filter(c=>K.free(c)&&sol[c]&&S.m[c]!==1);if(!left.length)return null;
  const c=left[left.length-1],z=K.near(c);
  return{steps:[
    {text:'Pas de déduction simple ici. Pour ce bassin, essayez chaque niveau et comparez aux nombres des lignes et des colonnes qu’il traverse.',zone:z},
    {text:'Dans la solution, cette case est pleine.',zone:z,focus:[c]}
  ],apply:S=>fix(S,c)};
}

const CSS=`
#app.gm-aquarium{--sc1:light-dark(#d9f3f4,#0b2b3a);--sc2:light-dark(#6fbccb,#04121c);--mk:light-dark(rgba(255,255,255,.4),rgba(130,220,240,.07));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='170' height='190'%3E%3Cg fill='none' stroke='%23000' stroke-width='3'%3E%3Ccircle cx='34' cy='40' r='15'/%3E%3Ccircle cx='62' cy='18' r='7'/%3E%3Ccircle cx='128' cy='92' r='20'/%3E%3Ccircle cx='150' cy='58' r='6'/%3E%3Ccircle cx='48' cy='142' r='10'/%3E%3Ccircle cx='72' cy='168' r='5'/%3E%3C/g%3E%3C/svg%3E") 0 0/170px 190px}
.aqua{--w1:light-dark(#5cc4e4,#2f9fc6);--w2:light-dark(#1b7db4,#0d4f7d);display:grid;grid-template-columns:var(--hs) repeat(var(--n),var(--cs));grid-template-rows:var(--hs) repeat(var(--n),var(--cs));isolation:isolate}
.aqua::before{content:"";position:absolute;z-index:-1;left:calc(var(--hs) - 7px);top:calc(var(--hs) - 7px);right:-7px;bottom:-7px;border-radius:12px;background:var(--tx-grain),linear-gradient(165deg,light-dark(#e8f3f5,#4c6470),light-dark(#a9c3cc,#22323b));box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 0 0 1px rgba(0,30,45,.18),0 18px 34px -10px var(--shd)}
.aqua .cnt{position:relative;z-index:1}
.aqua .cell{position:relative;z-index:1;border-radius:3px}
.aqua .giv::after{content:"";position:absolute;right:9%;bottom:9%;width:13%;height:13%;border-radius:50%;background:light-dark(#fff,#d5eef6);box-shadow:0 0 0 1.5px rgba(0,50,75,.6)}
.aqs{position:absolute;left:var(--hs);top:var(--hs);width:calc(var(--n)*var(--cs));height:calc(var(--n)*var(--cs));pointer-events:none;border-radius:4px;overflow:visible}
.aq0{fill:light-dark(#f7fcfc,#182c36)}.aq1{fill:light-dark(#e6f3ee,#1c3431)}.aq2{fill:light-dark(#f8f1e4,#2f2e30)}.aq3{fill:light-dark(#e9edf8,#202b44)}.aq4{fill:light-dark(#f6e9ee,#33283a)}
.aqt{fill:none;stroke:light-dark(#eafaff,#bfeeff);stroke-width:6;stroke-linecap:round}
.aqb circle{fill:rgba(255,255,255,.16);stroke:rgba(255,255,255,.5);stroke-width:2}
.aqg{fill:none;stroke:light-dark(rgba(20,80,105,.16),rgba(190,230,245,.12));stroke-width:2}
.aqa{fill:none;stroke:light-dark(rgba(60,95,110,.62),rgba(190,220,232,.6));stroke-width:6;stroke-linecap:round}
.aqw path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.aqw path:nth-child(1){stroke:light-dark(#2d6276,#061219);stroke-width:15}
.aqw path:nth-child(2){stroke:light-dark(#a8d3df,#6fa3b5);stroke-width:8}
.aqw path:nth-child(3){stroke:rgba(255,255,255,.75);stroke-width:2.4;transform:translate(-1.5px,-1.5px)}
.aqn{animation:aq-in .42s cubic-bezier(.2,.9,.4,1) both;transform-box:fill-box;transform-origin:50% 100%}
@keyframes aq-in{from{transform:scaleY(.05);opacity:.4}}
.aqua.won .aqt{animation:aq-ok 1s ease-in-out 2}
@keyframes aq-ok{50%{transform:translateY(7px)}}
@media(prefers-reduced-motion:reduce){.aqn,.aqua.won .aqt{animation:none}}`;

const spec={
  name:'Aquarium',alias:'Remplir les bassins',fam:'grilles',ord:26,pal:'sea',kind:'mark',
  pens:[['aq-drop','Eau'],['aq-air','Air']],
  rule:'Remplissez les bassins : dans chacun, l’eau est au même niveau partout. Les nombres au bord comptent les cases pleines.',
  rules:`<ul><li>La grille est découpée en bassins, séparés par des parois de verre.</li><li>L’eau tombe au fond et reste au même niveau dans tout un bassin : si une case est pleine, toutes les cases du même bassin sur la même ligne et plus bas le sont aussi.</li><li>Deux bassins voisins peuvent avoir des niveaux différents. Un bassin peut rester vide ou être plein.</li><li>Les nombres au bord donnent le nombre de cases pleines de chaque ligne et de chaque colonne.</li></ul><p>Outil Eau : touchez une case, et le bassin se remplit d’un coup jusqu’à cette hauteur, avec tout ce qui est plus bas. Touchez de nouveau une case pleine pour faire redescendre l’eau juste en dessous. Outil Air : une croix marque la case et, dans son bassin, tout ce qui est à la même hauteur ou plus haut ; glissez le doigt pour aller plus vite. Touchez un nombre pour mettre de l’air dans les cases encore inconnues de sa ligne ou de sa colonne. « Annuler » défait chaque geste en une seule fois. Une case munie d’un petit point est donnée d’office.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-aquarium-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c4eef1"/><stop offset="1" stop-color="#3a93a8"/></linearGradient><linearGradient id="v-aquarium-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#62cbe8"/><stop offset="1" stop-color="#14689c"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-aquarium-b)"/><ellipse cx="48" cy="87" rx="38" ry="4" fill="#052e3d" fill-opacity=".35"/><rect x="12" y="14" width="72" height="70" rx="6" fill="#f3fbfc" fill-opacity=".82"/><path d="M12 47q6-4 12 0t12 0V84H18a6 6 0 0 1-6-6zM36 62q6-4 12 0t12 0V84H36zM60 34q6-4 12 0t12 0V78a6 6 0 0 1-6 6H60z" fill="url(#v-aquarium-w)"/><path d="M12 47q6-4 12 0t12 0M36 62q6-4 12 0t12 0M60 34q6-4 12 0t12 0" fill="none" stroke="#eefcff" stroke-width="2.200" stroke-linecap="round"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M36 14v70M60 14v70" stroke="#2b6074" stroke-width="5"/><path d="M36 14v70M60 14v70" stroke="#b9e1ea" stroke-width="2.600"/><rect x="12" y="14" width="72" height="70" rx="6" stroke="#2b6074" stroke-width="5"/><rect x="12" y="14" width="72" height="70" rx="6" stroke="#cdebf1" stroke-width="2.600"/></g><path d="M17 20v20" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><g><path d="M66 58c4-6 11-6 15 0-4 6-11 6-15 0z" fill="#ff9a3c"/><path d="M67.500 58l-5-4.500v9z" fill="#e8641f"/><path d="M73 53.800c-1.200 2.600-1.200 5.800 0 8.400" stroke="#fff" stroke-width="1.600" fill="none"/><circle cx="77.500" cy="57" r="1.200" fill="#33180a"/></g><g><path d="M31 68c-4-5-10-5-13.500 0 3.500 5 9.500 5 13.500 0z" fill="#ffd84d"/><path d="M29.500 68l4-3.600v7.200z" fill="#e0a51c"/><circle cx="21" cy="67" r="1.100" fill="#3a2a06"/></g><g fill="#fff" fill-opacity=".7"><circle cx="70" cy="46" r="1.800"/><circle cx="74" cy="41.500" r="1.200"/><circle cx="22" cy="57" r="1.500"/><circle cx="48" cy="72" r="1.800"/><circle cx="52" cy="67.500" r="1.200"/></g>`,
  glyph:`<path d="M7 9v28a4 4 0 0 0 4 4h26a4 4 0 0 0 4-4V9M24 9v32" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M10 24q3.500-2.500 6-.5t5 0V38h-9a2 2 0 0 1-2-2zM27 30q3-2.500 5.500-.5t5.500 0V36a2 2 0 0 1-2 2h-9z" fill="#fff" fill-opacity=".8"/>`,
  label:d=>`${CFG[d].n} × ${CFG[d].n} · ${Math.round(CFG[d].n*CFG[d].n/CFG[d].avg)} bassins`,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="aq-drop" viewBox="0 0 24 24"><path d="M12 2.800c3.600 4.600 6.400 7.900 6.400 11.600a6.400 6.400 0 0 1-12.800 0c0-3.700 2.800-7 6.400-11.600z" fill="#2f9fcf" stroke="#17648f" stroke-width="1"/><path d="M8.600 14.400a3.500 3.500 0 0 0 2.600 3.500" stroke="#fff" stroke-width="1.600" fill="none" stroke-linecap="round"/></symbol>
<symbol id="aq-air" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M9 9l6 6M15 9l-6 6" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></symbol>
<symbol id="aq-fish" viewBox="0 0 60 40"><path d="M14 20c10-15 30-15 40 0-10 15-30 15-40 0z" fill="#ff9a3c"/><path d="M18 20 4 8v24z" fill="#e8641f"/><path d="M33 9.500c-3 6-3 15 0 21" stroke="#fff" stroke-width="4" fill="none"/><circle cx="45" cy="17" r="2.600" fill="#33180a"/></symbol>`);
    ct.css(CSS);
  },
  fit(S,W,H){
    const n=S.p.n,c=Math.max(20,Math.min(60,Math.floor(Math.min(W-6,H-6)/(n+.72))));
    CT.cs=c;CT.board.style.cssText=`--n:${n};--cs:${c}px;--hs:${Math.round(c*.72)}px`;
  },
  gen:aqGen,locked:lockedAt,render:aqRender,won:aqWon,explain:aqExplain,
  down(S,e){
    drag=null;
    const t=e.target.closest('[data-i],[data-row],[data-col]');if(!t||!CT.board.contains(t))return;
    if(t.dataset.row!==undefined){airLine(S,+t.dataset.row);return}
    if(t.dataset.col!==undefined){airLine(S,S.p.n+(+t.dataset.col));return}
    const c=+t.dataset.i;if(lockedAt(S,c))return;
    const pen=S.pen===2?2:1,on=S.m[c]!==pen;
    drag={S,pen,on,grp:[]};
    if(on)flow(S,c,pen,drag.grp);else unflow(S,c,pen,drag.grp);
    CT.capture(e);CT.render();
  },
  /* glisser : pose de l'air dans les cases vides, ou retire la marque touchée au départ ; l'eau se verse case par case */
  move(S,e){
    if(!drag||drag.S!==S||(drag.on&&drag.pen===1))return;
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i;if(lockedAt(S,c)||S.m[c]!==(drag.on?0:drag.pen))return;
    if(drag.on)flow(S,c,drag.pen,drag.grp);else unflow(S,c,drag.pen,drag.grp);
    CT.render();
  },
  up(S){
    if(!drag)return;
    const d=drag;drag=null;if(d.S!==S||!d.grp.length)return;
    CT.pushHist(d.grp);CT.save();CT.check();
  },
  finish:S=>{drag=null;S.m=S.m.map(v=>v===1?1:0)}
};
(window.CTQ=window.CTQ||[]).push(['aquarium',spec]);
})();
