/* Casse-tête : Relier les paires (Numberlink). Famille « grilles », jeu libre (gestes propres), contrat en tête de app.js.
   p = {n, pairs:[[a,b],…], lab:[0 | numéro de paire], sol:[[cases du chemin de a à b],…]} ;
   S.st = {pa:[[cases],…]} : chemin tracé de chaque paire, qui part toujours d'une de ses deux extrémités. */
(()=>{
let CT,drag=null;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const PSZ={facile:5,moyen:6,difficile:7,expert:8},NCOL=12,U=100;
const TF='font-family="Outfit,system-ui,sans-serif" font-weight="600" text-anchor="middle"';
const lvl=S=>CT.LL(paires,S.diff);

/* ---------- génération ---------- */
/* chemin hamiltonien aléatoire : serpentin puis mouvements « backbite » */
function plHam(n){
  const N=n*n,O=CT.nb(n).o,path=[];
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)path.push(r*n+(r%2?n-1-k:k));
  const pos=new Int16Array(N),upd=()=>{for(let i=0;i<N;i++)pos[path[i]]=i};
  upd();
  for(let s=0;s<N*20;s++){
    if(Math.random()<.5){path.reverse();upd()}
    const e=path[N-1],nb=O[e],x=nb[Math.random()*nb.length|0],j=pos[x];
    if(j===N-2)continue;
    for(let a=j+1,b=N-1;a<b;a++,b--){const t=path[a];path[a]=path[b];path[b]=t;pos[path[a]]=a;pos[path[b]]=b}
  }
  return path;
}
/* découpe en chemins d'au moins 3 cases, coupés le plus souvent avant de se longer eux-mêmes
   (probabilité pt, tirée à chaque appel : toujours couper donnerait trop de chemins courts) */
function plCut(n,path){
  const N=n*n,O=CT.nb(n).o,avg=N/(n+1),mark=new Int16Array(N).fill(-1),segs=[],pt=.5+Math.random()*.5;
  const lim=()=>Math.max(3,Math.round(avg*(.55+Math.random()*.9)));
  let cur=[],id=0,L=lim();
  for(const c of path){
    if(cur.length>=3){
      const last=cur[cur.length-1];
      if(cur.length>=L||(Math.random()<pt&&O[c].some(y=>y!==last&&mark[y]===id))){segs.push(cur);cur=[];id++;L=lim()}
    }
    cur.push(c);mark[c]=id;
  }
  if(cur.length<3){
    if(!segs.length)return null;
    cur=segs.pop().concat(cur);
  }
  segs.push(cur);
  return segs;
}
function plBuild(n,segs){
  const N=n*n,sol=shuffle(segs.map(s=>Math.random()<.5?s.slice().reverse():s.slice()));
  const pairs=sol.map(s=>[s[0],s[s.length-1]]),lab=new Array(N).fill(0);
  pairs.forEach(([a,b],i)=>{lab[a]=i+1;lab[b]=i+1});
  return{n,pairs,lab,sol};
}
/* ---------- déductions : on raisonne sur les passages entre cases voisines (oui, non, inconnu) ----------
   Une extrémité a un seul passage, toute autre case en a deux ; un chemin ne se referme pas et ne rejoint pas un autre nombre ;
   chaque nombre doit pouvoir rejoindre son jumeau. why[e] : passages dont le passage e a été déduit. */
function plNet(n,pairs){
  const N=n*n,E=[],inc=range(N).map(()=>[]),deg=new Int8Array(N).fill(2),lab=new Int8Array(N);
  for(let c=0;c<N;c++){if(c%n<n-1)E.push([c,c+1]);if(c+n<N)E.push([c,c+n])}
  E.forEach(([a,b],i)=>{inc[a].push(i);inc[b].push(i)});
  pairs.forEach(([a,b],i)=>{deg[a]=deg[b]=1;lab[a]=lab[b]=i+1});
  return{n,N,E,inc,deg,lab,pairs};
}
/* propage les règles directes ; {k:1} tout est fixé, {k:0} bloqué, {k:-1,p,z} impossibilité ; lim : passages déduits au plus */
function plProp(G,x,why,lim=1e9,see=false){
  const {N,E,inc,deg,lab,pairs}=G,ko=(p,z)=>({k:-1,p,z}),par=new Int16Array(N),mark=new Int8Array(N);let k=0;
  const find=c=>{while(par[c]!==c)c=par[c]=par[par[c]];return c};
  const set=(e,v,dep)=>{x[e]=v;if(why)why[e]=dep;return ++k>lim};
  for(let ch=true;ch;){
    ch=false;
    for(let c=0;c<N;c++){
      let on=0,un=0;for(const e of inc[c]){if(x[e]===1)on++;else if(!x[e])un++}
      if(on>deg[c])return ko('trop de chemins passeraient par une même case',[c]);
      if(on+un<deg[c])return ko('une case se retrouverait enfermée, sans issue pour le chemin qui doit la traverser',[c]);
      if(!un||see)continue;
      const v=on===deg[c]?2:on+un===deg[c]?1:0;if(!v)continue;
      for(const e of inc[c])if(!x[e]){ch=true;if(set(e,v,inc[c].filter(f=>f!==e&&x[f]&&x[f]!==0)))return{k:0}}
    }
    if(ch)continue;
    for(let c=0;c<N;c++){par[c]=c;mark[c]=lab[c]}
    for(let e=0;e<E.length;e++)if(x[e]===1){
      const a=find(E[e][0]),b=find(E[e][1]);
      if(a===b)return ko('un chemin se refermerait sur lui-même',[E[e][0],E[e][1]]);
      if(mark[a]&&mark[b]&&mark[a]!==mark[b])return ko(`les chemins ${mark[a]} et ${mark[b]} se rejoindraient`,[E[e][0],E[e][1]]);
      par[a]=b;mark[b]=mark[a]||mark[b];
    }
    if(!see)for(let e=0;e<E.length;e++)if(!x[e]){
      const a=find(E[e][0]),b=find(E[e][1]);
      if(a===b||(mark[a]&&mark[b]&&mark[a]!==mark[b])){ch=true;const dep=why?range(E.length).filter(f=>x[f]===1&&(find(E[f][0])===a||find(E[f][0])===b)):null;if(set(e,2,dep))return{k:0}}
    }
    if(ch)continue;
    for(let i=0;i<pairs.length;i++){
      const [s,t]=pairs[i],seen=new Uint8Array(N),q=[s];seen[s]=1;
      for(let j=0;j<q.length&&!seen[t];j++)for(const e of inc[q[j]]){if(x[e]===2)continue;const y=E[e][0]===q[j]?E[e][1]:E[e][0];if(seen[y])continue;const m=mark[find(y)];if(m&&m!==i+1)continue;seen[y]=1;q.push(y)}
      if(!seen[t])return ko(`le chemin ${i+1} ne pourrait plus rejoindre son jumeau`,[s,t]);
    }
  }
  for(let e=0;e<E.length;e++)if(!x[e])return{k:0};
  return{k:1};
}
/* impossibilité visible sans rien suivre : passages d'une case, chemins qui se rejoignent, nombre coupé de son jumeau */
function plBad(G,x){const r=plProp(G,x.slice(),null,0,true);return r.k===-1?r:null}
/* passage e fixé à v, avec ce que cela impose aussitôt aux deux cases qu'il sépare */
function plPut(G,x,e,v){
  const w=x.slice();w[e]=v;
  for(const c of G.E[e]){let on=0,un=0;for(const f of G.inc[c]){if(w[f]===1)on++;else if(!w[f])un++}
    if(un&&on===G.deg[c])for(const f of G.inc[c])if(!w[f])w[f]=2;
    if(un&&on+un===G.deg[c])for(const f of G.inc[c])if(!w[f])w[f]=1}
  return w;
}
/* élimination directe : une des deux valeurs d'un passage enfreint aussitôt une règle */
function plLook(G,x){
  for(let e=0;e<x.length;e++){
    if(x[e])continue;
    for(const v of [1,2]){const r=plBad(G,plPut(G,x,e,v));if(r)return{e,v:3-v,no:v,p:r.p,z:r.z}}
  }
  return null;
}
/* hypothèse : il faut suivre des conséquences (`lim` passages au plus) ; celle qui permet ensuite de tout finir, sinon la plus utile */
function plHyp(G,x,lim){
  const o=[];let best=null,bn=-1;
  for(const L of [4,8,14].filter(l=>l<=lim))for(let e=0;e<x.length;e++){
    if(x[e]||o.some(h=>h.e===e))continue;
    for(const v of [1,2]){const w=x.slice();w[e]=v;const r=plProp(G,w,null,L);if(r.k===-1){o.push({e,v:3-v,no:v,p:r.p,z:r.z,hyp:true});break}}
  }
  for(const h of o){
    const w=x.slice();w[h.e]=h.v;const r=plRun(G,0,w);
    if(r.ok)return{h,r};
    const n=r.x.reduce((s,v)=>s+(v?1:0),0);if(n>bn){bn=n;best={h,r}}
  }
  return best;
}
/* résolution complète ; look : éliminations directes, hyp : hypothèse utilisée (une au plus, si lim > 0) */
function plRun(G,lim,x0){
  const x=x0?x0.slice():new Int8Array(G.E.length);let look=0;
  for(let k=0;k<400;k++){
    const r=plProp(G,x,null);if(r.k)return{ok:r.k===1,look,hyp:0,x};
    const l=plLook(G,x);
    if(!l){const b=lim?plHyp(G,x,lim):null;return b?{ok:b.r.ok,look:look+b.r.look,hyp:1,x:b.r.x}:{ok:false,look,hyp:0,x}}
    x[l.e]=l.v;look++;
  }
  return{ok:false,look,hyp:0,x};
}
const PT={facile:[0,0],moyen:[0,1],difficile:[0,3],expert:[14,100]}; /* longueur de l'hypothèse (0 : aucune), difficulté demandée : éliminations directes, + 100 pour une hypothèse */
function plGen(d){
  const n=PSZ[d],t0=Date.now(),[lim,min]=PT[d];let best=null,bl=-1;
  for(let at=0;at<200000;at++){
    const el=Date.now()-t0;if(best&&(bl>=min||el>2200)||el>9000)break;
    const segs=plCut(n,plHam(n));
    if(!segs||segs.length<n-1||segs.length>Math.min(NCOL,n+4))continue;
    const p=plBuild(n,segs),r=plRun(plNet(n,p.pairs),lim);
    const q=r.look+100*r.hyp;
    if(r.ok&&q>bl){bl=q;best=p}
  }
  return best;
}

/* ---------- partie ---------- */
function plDone(S,i){
  const P=S.st.pa[i];if(P.length<2)return false;
  const e=P[P.length-1];
  return e!==P[0]&&S.p.lab[e]===i+1;
}
function plOwn(S){const own=new Array(S.p.n*S.p.n).fill(-1);S.st.pa.forEach((P,i)=>P.forEach(c=>{own[c]=i}));return own}
/* un pas du chemin i vers la case x : vrai si quelque chose a changé */
function plStep(S,i,x){
  const {n,lab}=S.p,pa=S.st.pa,P=pa[i],h=P[P.length-1];
  const j=P.indexOf(x);
  if(j>=0){if(j===P.length-1)return false;P.length=j+1;return true}
  if(plDone(S,i)||!CT.nb(n).o[h].includes(x))return false;
  if(lab[x]&&lab[x]!==i+1)return false;
  if(!lab[x])for(let q=0;q<pa.length;q++){if(q===i)continue;const t=pa[q].indexOf(x);if(t>0)pa[q].length=t}
  P.push(x);
  return true;
}
const toward=(n,h,x)=>{const dr=(x/n|0)-(h/n|0),dk=x%n-h%n;return Math.abs(dr)>=Math.abs(dk)?h+Math.sign(dr)*n:h+Math.sign(dk)};

function plRender(S){
  const {n,pairs,lab}=S.p,N=n*n,pa=S.st.pa,own=plOwn(S),K=pairs.length;
  let h='',lines='',heads='',dots='',txt='',ndone=0,cov=0;
  for(let c=0;c<N;c++){
    const r=c/n|0,k=c%n;let cl='cell',sty=`--d:${r+k}`;
    if(own[c]>=0){cl+=' on';sty+=`;--pc:var(--pl${own[c]%NCOL})`}
    if(own[c]>=0||lab[c])cov++;
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="${sty}"></div>`;
  }
  const X=c=>(c%n+.5)*U,Y=c=>((c/n|0)+.5)*U;
  pa.forEach((P,i)=>{
    const col=`var(--pl${i%NCOL})`,dn=plDone(S,i);
    if(dn)ndone++;
    if(P.length>1){
      const D=`M${P.map(c=>X(c)+' '+Y(c)).join('L')}`;
      lines+=`<path d="${D}" stroke="color-mix(in srgb,${col} 58%,#000)" stroke-width="${U*.42}"/><path d="${D}" stroke="${col}" stroke-width="${U*.3}"/><path d="${D}" stroke="#fff" stroke-opacity=".5" stroke-width="${U*.07}" transform="translate(${-U*.05} ${-U*.07})"/>`;
      if(!dn){const e=P[P.length-1];heads+=`<circle cx="${X(e)}" cy="${Y(e)}" r="${U*.25}" fill="color-mix(in srgb,${col} 58%,#000)"/><circle cx="${X(e)}" cy="${Y(e)}" r="${U*.19}" fill="${col}"/>`}
    }
  });
  pairs.forEach((ab,i)=>{
    for(const c of ab){
      const q=`var(--pl${i%NCOL})`,x=X(c),y=Y(c);dots+=`<circle cx="${x}" cy="${y+U*.05}" r="${U*.4}" fill="#000" fill-opacity=".45"/><circle cx="${x}" cy="${y}" r="${U*.4}" fill="color-mix(in srgb,${q} 55%,#000)"/><circle cx="${x}" cy="${y-U*.02}" r="${U*.34}" fill="${q}"/><ellipse cx="${x-U*.03}" cy="${y-U*.19}" rx="${U*.22}" ry="${U*.1}" fill="#fff" fill-opacity=".38"/>`;
      txt+=`<text x="${X(c)}" y="${Y(c)}" dy=".35em">${i+1}</text>`;
    }
  });
  h+=`<svg class="ov" viewBox="0 0 ${n*U} ${n*U}" aria-hidden="true"><g class="tu" fill="none" stroke-linecap="round" stroke-linejoin="round">${lines}</g>${heads}${dots}<g fill="#0d1318" font-size="${U*.46}" ${TF}>${txt}</g></svg>`;
  CT.board.className='paires'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${ndone}/${K} paires · ${cov}/${N} cases`);
}
function plWon(S){
  const N=S.p.n*S.p.n,seen=new Uint8Array(N),pa=S.st.pa;let cnt=0;
  for(let i=0;i<pa.length;i++){
    if(!plDone(S,i))return false;
    for(const c of pa[i]){if(seen[c])return false;seen[c]=1;cnt++}
  }
  return cnt===N;
}
function plHint(S){
  const {pairs,sol}=S.p,pa=S.st.pa,K=pairs.length;
  const same=(P,Q)=>P.length===Q.length&&(P.every((c,j)=>c===Q[j])||P.every((c,j)=>c===Q[Q.length-1-j]));
  let pk=range(K).filter(i=>!plDone(S,i));
  if(!pk.length)pk=range(K).filter(i=>!same(pa[i],sol[i]));
  if(!pk.length)return -1;
  const i=pk[Math.random()*pk.length|0],path=sol[i],set=new Set(path);
  CT.snap();
  pa.forEach((P,q)=>{if(q===i)return;const t=P.findIndex(c=>set.has(c));if(t>=0)P.length=t});
  pa[i]=path.slice();
  return path[0];
}

/* ---------- aide graduée ---------- */
/* prolonge le chemin i depuis son bout e jusqu'à la case x (x libre ou jumeau) ; si e est l'autre extrémité,
   le chemin repart de e (il n'avait au plus qu'une case) ; annulable */
function plExt(S,i,e,x){
  CT.snap();
  const pa=S.st.pa,P=pa[i];
  if(P.length&&P[P.length-1]===e)P.push(x);else pa[i]=[e,x];
  return x;
}
/* premier passage sûr au bout d'un chemin, avec les seuls passages qui l'expliquent */
function plDeduce(S,ends){
  const {n,pairs}=S.p,G=plNet(n,pairs),{E,inc}=G,x=new Int8Array(E.length),why=[],ex=new Map(),bw=(a,b)=>inc[a].find(e=>E[e].includes(b));
  const drawn=new Set();for(const P of S.st.pa)for(let j=1;j<P.length;j++){const e=bw(P[j-1],P[j]);x[e]=1;drawn.add(e)}
  let best=null;
  for(let k=0;k<60;k++){
    const r=plProp(G,x,why);if(r.k===-1)break;
    for(const A of ends)for(const e of inc[A.e]){
      if(x[e]!==1||drawn.has(e))continue;
      const y=E[e][0]===A.e?E[e][1]:E[e][0],use=new Set(),q=[e];
      for(const f of q)for(const g of why[f]||[])if(!use.has(g)&&!drawn.has(g)){use.add(g);q.push(g)}
      const cells=[...new Set([...use].filter(f=>x[f]===1).flatMap(f=>E[f]))],xs=[...ex].filter(([f])=>use.has(f)||f===e).map(q=>q[1]),steps=[];
      if(best&&best.x<=xs.length)continue;
      steps.push({text:'Toutes les cases doivent être traversées : une case ordinaire a toujours deux passages, un nombre n’en a qu’un. Cherchez, dans la zone teintée, les cases qui n’ont plus de choix.',zone:cells.length?cells:[A.e,...CT.nb(n).o[A.e]]});
      for(const l of xs)steps.push({text:`${l.hyp?'Ici, il faut faire une hypothèse, la seule dont cette grille ait besoin, et suivre le chemin. ':''}${l.no===1?'Si un chemin reliait':'Si aucun chemin ne reliait'} les deux cases cerclées, ${l.p}. ${l.no===1?'Elles ne sont donc pas reliées.':'Elles sont donc reliées.'}`,zone:l.z,focus:E[l.e]});
      if(cells.length)steps.push({text:'De proche en proche, ces cases sont donc reliées à leurs voisines : le passage y est obligé.',zone:cells});
      steps.push({text:`Le chemin <b>${A.i+1}</b> continue par la case cerclée.`,zone:[A.e],focus:[y]});
      best={x:xs.length,h:{steps,apply:S=>plExt(S,A.i,A.e,y),kind:['passage',...xs.map(l=>l.hyp?'hypothese':'regard')].join('+')}};
    }
    if(best&&best.x<=1||r.k===1)break;
    let l=plLook(G,x);if(!l){if(best||ex.hyp)break;const b=plHyp(G,x,14);if(!b)break;l=b.h;ex.hyp=true}
    x[l.e]=l.v;why[l.e]=[];ex.set(l.e,l);
  }
  return best&&best.h;
}
/* ordre : chemin qui s'écarte de la solution ; bout de chemin qui n'a qu'une sortie ; case libre presque enfermée
   qui oblige un chemin à y entrer ; sinon « prolongez le chemin n » et sa prochaine case dans la solution */
function plExplain(S){
  const {n,pairs,lab,sol}=S.p,N=n*n,pa=S.st.pa,O=CT.nb(n).o,K=pairs.length;
  const ref=i=>{const P=pa[i],s=sol[i];return P.length&&P[0]!==s[0]?s.slice().reverse():s};
  /* erreurs */
  for(let i=0;i<K;i++){
    const P=pa[i];if(P.length<2)continue;
    const R=ref(i);let j=1;
    while(j<P.length&&P[j]===R[j])j++;
    if(j>=P.length)continue;
    const z=P.slice();
    return{steps:[
      {text:`Le chemin <b>${i+1}</b> fait fausse route.`,zone:z},
      {text:'À partir de cette case, il s’écarte du bon trajet : reprenez-le juste avant.',zone:z,focus:[P[j]]}
    ],apply:S=>{CT.snap();const Q=S.st.pa[i];Q.length=j;return Q[j-1]},label:'Corriger'};
  }
  /* bouts ouverts : ends = bouts qu'on peut prolonger ; open = tous les bouts en attente (têtes et jumeaux) */
  const own=plOwn(S),free=c=>own[c]<0&&!lab[c],ends=[],open=new Set();
  for(let i=0;i<K;i++){
    if(plDone(S,i))continue;
    const P=pa[i],[a,b]=pairs[i];
    if(!P.length){ends.push({i,e:a,o:b},{i,e:b,o:a});open.add(a);open.add(b)}
    else{
      const t=P[0]===a?b:a,h=P[P.length-1];
      ends.push({i,e:h,o:t});open.add(h);open.add(t);
      if(P.length===1)ends.push({i,e:t,o:h});
    }
  }
  /* bout qui n'a plus qu'une sortie */
  for(const E of ends){
    const ex=O[E.e].filter(y=>free(y)||y===E.o);
    if(ex.length!==1)continue;
    const x=ex[0],k=E.i+1,z=[E.e,...O[E.e]];
    return{steps:[
      {text:`Regardez ce bout du chemin <b>${k}</b> : de combien de côtés peut-il encore partir ?`,zone:z,focus:[E.e]},
      {text:x===E.o?`Il touche son jumeau, et c’est sa seule possibilité : le chemin <b>${k}</b> se termine ici.`:`Ses autres côtés sont fermés (bord, autre chemin ou autre nombre) : le chemin <b>${k}</b> doit passer par cette case.`,zone:z,focus:[x]}
    ],apply:S=>plExt(S,E.i,E.e,x)};
  }
  /* case libre qui n'a que deux voisines utilisables, dont un bout de chemin */
  for(let c=0;c<N;c++){
    if(!free(c))continue;
    const us=O[c].filter(y=>free(y)||open.has(y));
    if(us.length!==2)continue;
    const E=ends.find(E=>us.includes(E.e));
    if(!E)continue;
    const k=E.i+1,z=[c,...O[c]];
    return{steps:[
      {text:'Une case libre est presque enfermée. Pourtant un chemin doit la traverser, puisque toutes les cases sont utilisées.',zone:z},
      {text:`Elle n’a que deux voisines par où passer, et l’une est un bout du chemin <b>${k}</b> : ce chemin doit entrer dans cette case.`,zone:z,focus:[c,E.e]}
    ],apply:S=>plExt(S,E.i,E.e,c)};
  }
  /* passages forcés, au besoin après une exclusion courte */
  {const x=plDeduce(S,ends);if(x)return x}
  /* dernier recours : prolonger un chemin d'après la solution */
  let i=range(K).find(q=>!plDone(S,q)&&pa[q].length>0);
  if(i===undefined)i=range(K).find(q=>!plDone(S,q));
  if(i===undefined)return null;
  const P=pa[i],R=ref(i),e=P.length?P[P.length-1]:R[0],x=R[P.length?P.length:1],k=i+1;
  if(x===undefined)return null;
  const z=P.length?P.concat(pairs[i]):pairs[i].slice();
  return{steps:[
    {text:`Pas de déduction immédiate. Essayez de prolonger le chemin <b>${k}</b> : par où peut-il passer sans laisser derrière lui une case qu’aucun chemin ne pourrait plus atteindre ?`,zone:z},
    {text:`La prochaine case du chemin <b>${k}</b> est celle-ci.`,zone:z,focus:[e,x]}
  ],apply:S=>plExt(S,i,e,x)};
}

const paires={
  name:'Relier les paires',alias:'Numberlink',fam:'grilles',ord:13,pal:'plum',noun:'grille',
  rule:'Reliez les nombres identiques par des chemins qui ne se croisent pas et qui remplissent toute la grille.',
  rules:`<ul><li>Chaque nombre apparaît deux fois : reliez ces deux cases par un chemin.</li><li>Un chemin passe d’une case à sa voisine en haut, en bas, à gauche ou à droite, jamais en diagonale.</li><li>Les chemins ne se croisent pas et ne partagent aucune case.</li><li>Toutes les cases de la grille doivent être utilisées.</li></ul><p>Posez le doigt sur un nombre et glissez de case en case jusqu’à son jumeau. Revenir en arrière raccourcit le chemin ; passer sur un autre chemin le coupe ; un nombre d’une autre paire bloque le passage. Posez le doigt sur un chemin pour le reprendre depuis cette case, ou sur un nombre pour le retracer depuis le début. Indice : une piste d’abord, puis une piste plus précise ; « Montrer le coup » prolonge le chemin concerné.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-paires-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#34444f"/><stop offset="1" stop-color="#0f161c"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-paires-b)"/><path d="M4 34.5h88M4 61.5h88M34.5 4v88M61.5 4v88" stroke="#fff" stroke-opacity=".07" stroke-width="2"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M21 21V75H48" stroke="#000" stroke-opacity=".4" stroke-width="13" transform="translate(0 3)"/><path d="M21 21V75H48" stroke="#8f2c25" stroke-width="13"/><path d="M21 21V75H48" stroke="#ff5f52" stroke-width="9"/><path d="M21 21V75H48" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" transform="translate(-1.5 -2)"/><path d="M48 21H75V48" stroke="#000" stroke-opacity=".4" stroke-width="13" transform="translate(0 3)"/><path d="M48 21H75V48" stroke="#23508f" stroke-width="13"/><path d="M48 21H75V48" stroke="#4d97ff" stroke-width="9"/><path d="M48 21H75V48" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" transform="translate(-1.5 -2)"/><path d="M48 48H75V75" stroke="#000" stroke-opacity=".4" stroke-width="13" transform="translate(0 3)"/><path d="M48 48H75V75" stroke="#94660c" stroke-width="13"/><path d="M48 48H75V75" stroke="#ffc02e" stroke-width="9"/><path d="M48 48H75V75" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" transform="translate(-1.5 -2)"/></g><circle cx="21" cy="23" r="11.5" fill="#000" fill-opacity=".4"/><circle cx="21" cy="21" r="11.5" fill="#8f2c25"/><circle cx="21" cy="20.4" r="9.6" fill="#ff6d61"/><text x="21" y="25.8" font-size="13.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#10171d">1</text><circle cx="48" cy="77" r="11.5" fill="#000" fill-opacity=".4"/><circle cx="48" cy="75" r="11.5" fill="#8f2c25"/><circle cx="48" cy="74.4" r="9.6" fill="#ff6d61"/><text x="48" y="79.8" font-size="13.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#10171d">1</text><circle cx="48" cy="23" r="11.5" fill="#000" fill-opacity=".4"/><circle cx="48" cy="21" r="11.5" fill="#23508f"/><circle cx="48" cy="20.4" r="9.6" fill="#66a7ff"/><text x="48" y="25.8" font-size="13.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#10171d">2</text><circle cx="48" cy="50" r="11.5" fill="#000" fill-opacity=".4"/><circle cx="48" cy="48" r="11.5" fill="#94660c"/><circle cx="48" cy="47.4" r="9.6" fill="#ffcb4f"/><text x="48" y="52.8" font-size="13.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#10171d">3</text><circle cx="75" cy="77" r="11.5" fill="#000" fill-opacity=".4"/><circle cx="75" cy="75" r="11.5" fill="#94660c"/><circle cx="75" cy="74.4" r="9.6" fill="#ffcb4f"/><text x="75" y="79.8" font-size="13.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#10171d">3</text>`,
  glyph:`<path d="M12 12V36H36" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 24V12H36V24" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="5.8" fill="#fff"/><circle cx="36" cy="36" r="5.8" fill="#fff"/><circle cx="24" cy="24" r="5.8" fill="#fff"/><circle cx="36" cy="24" r="5.8" fill="#fff"/><g font-size="8.5" ${TF} fill="var(--field)"><text x="12" y="15">1</text><text x="36" y="39">1</text><text x="24" y="27">2</text><text x="36" y="27">2</text></g>`,
  label:d=>`${PSZ[d]} × ${PSZ[d]}`,
  setup(ct){
    CT=ct;
    ct.css(`.paires{--pl0:#ff5f52;--pl1:#4d97ff;--pl2:#3fce72;--pl3:#ff9f1f;--pl4:#c07af0;--pl5:#2fd3df;--pl6:#ff6aa6;--pl7:#c98f55;--pl8:#8f9bff;--pl9:#a6e04f;--pl10:#a9bfcb;--pl11:#ffd83d;
display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);background:linear-gradient(165deg,#1c2630,#121a22);border-radius:14px;overflow:hidden;box-shadow:0 0 0 1.5px #0b1116,0 0 0 8px #42525f,0 0 0 9.5px #212c35,0 22px 44px -4px rgba(0,0,0,.75)}
.paires .cell{box-shadow:inset 0 0 0 1.5px rgba(150,190,215,.09),inset 0 2px 5px rgba(0,0,0,.35);border-radius:calc(var(--cs)*.16)}
.paires .on{background:color-mix(in srgb,var(--pc) 20%,transparent)}
.paires .ov .tu{filter:drop-shadow(0 7px 5px rgba(0,0,0,.45))}`);
  },
  gen:plGen,init:p=>({st:{pa:p.pairs.map(()=>[])}}),
  fit(S,W,H){const n=S.p.n;CT.cs=Math.max(24,Math.min(64,Math.floor(Math.min(W,H)/n)));CT.board.style.cssText=`--n:${n};--cs:${CT.cs}px`},
  render:plRender,won:plWon,hint:plHint,explain:plExplain,
  down(S,e){
    drag=null;
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i,lab=S.p.lab,pa=S.st.pa,before=JSON.stringify(S.st);
    let i;
    if(lab[c]){i=lab[c]-1;CT.snap();pa[i]=[c]}
    else{
      i=pa.findIndex(P=>P.includes(c));
      if(i<0)return;
      CT.snap();const P=pa[i];P.length=P.indexOf(c)+1;
    }
    drag={i,before};
    CT.capture(e);CT.render();
  },
  move(S,e){
    if(!drag)return;
    const t=CT.cellAt(e);if(!t)return;
    const x=+t.dataset.i,n=S.p.n;let ch=false;
    for(let g=0;g<2*n;g++){
      const P=S.st.pa[drag.i],h=P[P.length-1];
      if(h===x)break;
      if(!plStep(S,drag.i,P.includes(x)?x:toward(n,h,x)))break;
      ch=true;
    }
    if(ch)CT.render();
  },
  up(S){
    if(!drag)return;
    const d=drag;drag=null;
    if(JSON.stringify(S.st)===d.before){S.hist.pop();CT.render();return}
    CT.render();CT.save();CT.check();
  }
};
(window.CTQ=window.CTQ||[]).push(['paires',paires]);
})();
