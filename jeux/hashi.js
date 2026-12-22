/* Casse-tête : Hashi (Archipel). Relier les îles par des ponts droits, deux au plus entre deux îles, sans croisement ;
   chaque île porte son nombre de ponts ; toutes les îles forment un seul archipel.
   p = {w,h,cells:[case de chaque île],num:[nombre de chaque île],E:[[a,b,horizontal(1|0),fixe,de,à]],sol:[ponts par arête],uniq}
   S.st = {b:[ponts posés par arête]} */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
/* largeur, hauteur, îles visées, conséquences suivies au plus dans une exclusion (0 = règles seules), exclusions à trouver */
const CFG={facile:[6,8,11,0,0],moyen:[8,10,18,0,0],difficile:[9,12,24,0,0],expert:[10,14,32,10,1]};

/* ---------- structure : arêtes, croisements ---------- */
function buildEdges(w,h,cells){
  const at=new Map(cells.map((c,i)=>[c,i])),E=[];
  cells.forEach((c,i)=>{
    const r=c/w|0,k=c%w;
    for(let kk=k+1;kk<w;kk++){const j=at.get(r*w+kk);if(j!==undefined){E.push([i,j,1,r,k,kk]);break}}
    for(let rr=r+1;rr<h;rr++){const j=at.get(rr*w+k);if(j!==undefined){E.push([i,j,0,k,r,rr]);break}}
  });
  return E;
}
function crosses(e,f){
  if(e[2]===f[2])return false;
  const H=e[2]?e:f,V=e[2]?f:e;
  return H[4]<V[3]&&V[3]<H[5]&&V[4]<H[3]&&H[3]<V[5];
}
const PC=new WeakMap();
function pre(p){
  let P=PC.get(p);if(P)return P;
  const nI=p.cells.length,inc=range(nI).map(()=>[]),X=p.E.map(()=>[]);
  p.E.forEach((e,i)=>{inc[e[0]].push(i);inc[e[1]].push(i)});
  for(let i=0;i<p.E.length;i++)for(let j=i+1;j<p.E.length;j++)if(crosses(p.E[i],p.E[j])){X[i].push(j);X[j].push(i)}
  P={nI,inc,X};PC.set(p,P);return P;
}
function connected(nI,E,b){
  if(!nI)return true;
  const adj=range(nI).map(()=>[]);
  E.forEach((e,i)=>{if(b[i]>0){adj[e[0]].push(e[1]);adj[e[1]].push(e[0])}});
  const seen=new Uint8Array(nI),q=[0];seen[0]=1;
  for(let k=0;k<q.length;k++)for(const y of adj[q[k]])if(!seen[y]){seen[y]=1;q.push(y)}
  return q.length===nI;
}

/* ---------- résolution « comme un joueur » sur des bornes lo..hi de ponts par arête ----------
   règles : un pont posé interdit ceux qui le croisent ; une île compte ses ponts (au moins / au plus) ;
   deux îles de 1 (ou deux îles de 2 en double) ne se relient pas entre elles, elles resteraient isolées ;
   contradiction si un groupe d'îles complètes est fermé sur lui-même. Renvoie 1 résolue, 0 bloquée, -1 contradiction. */
/* vrai si v ponts sur l'arête e, ajoutés aux ponts sûrs lo, ferment un groupe d'îles toutes complètes qui n'est pas tout l'archipel */
function closes(p,P,lo,e,v){
  const {nI,inc}=P,E=p.E,at=x=>x===e?v:lo[x],full=i=>{let s=0;for(const x of inc[i])s+=at(x);return s===p.num[i]};
  if(v<1||!full(E[e][0])||!full(E[e][1]))return false;
  const seen=new Uint8Array(nI),q=[E[e][0]];seen[q[0]]=1;
  for(const i of q){if(!full(i))return false;for(const x of inc[i])if(at(x)>0){const j=E[x][0]===i?E[x][1]:E[x][0];if(!seen[j]){seen[j]=1;q.push(j)}}}
  return q.length<nI;
}
let why=null; /* raison de la dernière contradiction : {p:phrase, z:îles} */
function prop(p,P,lo,hi,lim=1e9){
  const {nI,inc,X}=P,num=p.num,E=p.E,M=E.length;let k=0;
  const ko=(t,z)=>{why={p:t,z};return -1};
  for(let ch=true;ch;){
    ch=false;
    for(let e=0;e<M;e++){
      if(lo[e]>hi[e])return ko('deux îles auraient à la fois trop et trop peu de ponts entre elles',[E[e][0],E[e][1]]);
      if(lo[e]>0)for(const f of X[e])if(hi[f]>0){if(lo[f]>0)return ko('deux ponts se croiseraient',[E[e][0],E[e][1],E[f][0],E[f][1]]);hi[f]=0;ch=true;if(++k>lim)return 0}
    }
    for(let i=0;i<nI;i++){
      let sl=0,sh=0;for(const e of inc[i]){sl+=lo[e];sh+=hi[e]}
      if(sl>num[i])return ko(`une île de ${num[i]} aurait trop de ponts`,[i]);
      if(sh<num[i])return ko(`une île de ${num[i]} ne pourrait plus avoir tous ses ponts`,[i]);
      for(const e of inc[i]){
        const nl=num[i]-(sh-hi[e]),nh=num[i]-(sl-lo[e]);
        if(nl>lo[e]){lo[e]=nl;ch=true;if(++k>lim)return 0}
        if(nh<hi[e]){hi[e]=nh;ch=true;if(++k>lim)return 0}
        if(lo[e]>hi[e])return ko(`une île de ${num[i]} ne pourrait plus avoir le bon nombre de ponts`,[i]);
      }
    }
    if(nI>2)for(let e=0;e<M;e++){
      const a=E[e][0],b=E[e][1];
      if(num[a]===num[b]&&num[a]<=2&&hi[e]>=num[a]){hi[e]=num[a]-1;ch=true;if(lo[e]>hi[e])return ko('deux îles complètes resteraient seules entre elles',[a,b])}
    }
  }
  /* un pont qui fermerait un groupe d'îles complètes, coupé du reste, est interdit */
  if(lim>1e8)for(let e=0;e<M;e++)if(lo[e]<hi[e]&&closes(p,P,lo,e,hi[e])){hi[e]--;return prop(p,P,lo,hi,lim)}
  /* groupe fermé : îles reliées par des ponts sûrs, toutes complètes, mais pas tout l'archipel */
  const par=range(nI),find=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
  E.forEach((e,i)=>{if(lo[i]>0)par[find(e[0])]=find(e[1])});
  const size=new Map(),open=new Set();
  for(let i=0;i<nI;i++){
    const r=find(i);size.set(r,(size.get(r)||0)+1);
    let sl=0;for(const e of inc[i])sl+=lo[e];
    if(sl<num[i])open.add(r);
  }
  for(const [r,s] of size)if(s<nI&&!open.has(r))return ko('un groupe d’îles serait complet et coupé du reste de l’archipel',range(nI).filter(i=>find(i)===r));
  for(let e=0;e<M;e++)if(lo[e]!==hi[e])return 0;
  return connected(nI,E,lo)?1:ko('l’archipel serait coupé en deux',[]);
}
/* prochain pont sûr depuis les ponts posés b : par les règles seules, sinon (lim > 0) grâce à une hypothèse
   (« avec v ponts ici, une impossibilité apparaît en `lim` conséquences au plus »), de préférence celle qui permet de tout finir ensuite.
   {e, val, ex:[{e,v,p,z}]} ou null. */
function nextBridge(p,P,b,lim){
  const {lo,hi}=bounds(p);for(let e=0;e<lo.length;e++)lo[e]=b[e];
  const found=l=>{for(let e=0;e<l.length;e++)if(l[e]>b[e])return e;return -1};
  if(prop(p,P,lo,hi)===-1)return null;
  let e=found(lo);if(e>=0)return{e,val:lo[e],ex:[]};
  if(!lim)return null;
  const seen=new Set();let first=null;
  for(let L=2;L<=lim;L+=2)for(let i=0;i<lo.length;i++){
    if(lo[i]===hi[i])continue;
    for(const v of [hi[i],lo[i]]){
      if(seen.has(i*3+v))continue;
      let l=lo.slice(),h=hi.slice();l[i]=v;h[i]=v;
      if(prop(p,P,l,h,L)!==-1)continue;
      seen.add(i*3+v);const x={e:i,v,p:why.p,z:why.z};
      l=lo.slice();h=hi.slice();if(v===l[i])l[i]++;else h[i]--;
      if(l[i]>h[i]||prop(p,P,l,h)===-1)continue;
      e=found(l);if(e<0)continue;
      const c=b.slice();c[e]=l[e];const r={e,val:l[e],ex:[x]};
      if(playOut(p,P,0,c).ok)return r;
      if(!first)first=r;
    }
  }
  return first;
}
/* joue la grille avec nextBridge, une hypothèse au plus : {ok, ex : hypothèses faites} */
function playOut(p,P,lim,b0){
  const b=b0?b0.slice():new Array(p.E.length).fill(0);let ex=0;
  for(let k=0;k<200;k++){
    if(b.every((x,i)=>x===p.sol[i]))return{ok:true,ex};
    const r=nextBridge(p,P,b,ex?0:lim);if(!r||r.val>p.sol[r.e])return{ok:false,ex};
    if(r.ex.length)ex++;b[r.e]=r.val;
  }
  return{ok:false,ex};
}
function bounds(p){
  const lo=new Int8Array(p.E.length),hi=Int8Array.from(p.E,e=>Math.min(2,p.num[e[0]],p.num[e[1]]));
  return{lo,hi};
}

/* ---------- génération ---------- */
function genHashi(d){
  const [w,h,target,lim,min]=CFG[d],N=w*h,T0=Date.now(),D=[[0,1],[0,-1],[1,0],[-1,0]];
  let best=null,bx=-1;
  for(let at=0;at<100000;at++){
    const el=Date.now()-T0;if(best&&el>2200||el>9000)break;
    const isl=new Int16Array(N).fill(-1),br=new Uint8Array(N),cells=[],bridges=new Map();
    const start=Math.random()*N|0;isl[start]=0;cells.push(start);
    const free=c=>isl[c]<0&&!br[c];
    const nearIsl=c=>{const r=c/w|0,k=c%w;return(k>0&&isl[c-1]>=0)||(k<w-1&&isl[c+1]>=0)||(r>0&&isl[c-w]>=0)||(r<h-1&&isl[c+w]>=0)};
    const maxLen=Math.max(2,Math.round(Math.min(w,h)/2));
    for(let t=0;t<target*80&&cells.length<target;t++){
      const a=cells[Math.random()*cells.length|0],[dr,dk]=D[Math.random()*4|0];
      const len=2+(Math.random()*(maxLen-1)|0);
      let r=a/w|0,k=a%w,ok=true;const path=[];
      for(let s=1;s<len;s++){r+=dr;k+=dk;if(r<0||r>=h||k<0||k>=w){ok=false;break}const c=r*w+k;if(!free(c)){ok=false;break}path.push(c)}
      if(!ok)continue;
      r+=dr;k+=dk;if(r<0||r>=h||k<0||k>=w)continue;
      const t2=r*w+k;if(!free(t2)||nearIsl(t2))continue;
      isl[t2]=cells.length;cells.push(t2);
      for(const c of path)br[c]=1;
      bridges.set(Math.min(a,t2)+','+Math.max(a,t2),Math.random()<.35?2:1);
    }
    if(cells.length<Math.ceil(target*.75))continue;
    const E=buildEdges(w,h,cells),sol=E.map(e=>{const a=cells[e[0]],b=cells[e[1]];return bridges.get(Math.min(a,b)+','+Math.max(a,b))||0});
    if(sol.reduce((s,x)=>s+(x?1:0),0)!==bridges.size)continue;
    /* quelques ponts en plus, pour former des boucles */
    const pathOf=e=>e[2]?range(e[5]-e[4]-1).map(i=>e[3]*w+e[4]+1+i):range(e[5]-e[4]-1).map(i=>(e[4]+1+i)*w+e[3]);
    E.forEach((e,i)=>{
      if(sol[i]||Math.random()>.3)return;
      const pa=pathOf(e);if(pa.some(c=>br[c]))return;
      for(const c of pa)br[c]=1;
      sol[i]=Math.random()<.3?2:1;
    });
    const num=cells.map(()=>0);E.forEach((e,i)=>{num[e[0]]+=sol[i];num[e[1]]+=sol[i]});
    if(num.some(x=>!x))continue;
    const p={w,h,cells,num,E,sol,uniq:true};
    const r=playOut(p,pre(p),lim);
    if(!r.ok)continue;
    if(r.ex>bx){bx=r.ex;best=p}
    if(bx>=min)break;
  }
  return best;
}

/* ---------- jeu ---------- */
let selI=-1,selS=null,warn=-1,drag=null;
const sumsOf=(p,b)=>{const s=p.cells.map(()=>0);p.E.forEach((e,i)=>{s[e[0]]+=b[i];s[e[1]]+=b[i]});return s};
function edgeBetween(p,i,j){return pre(p).inc[i].find(e=>p.E[e][0]===j||p.E[e][1]===j)??-1}
function edgeFrom(p,i,dir){
  const w=p.w,c=p.cells[i],r=c/w|0,k=c%w;
  for(const e of pre(p).inc[i]){
    const o=p.cells[p.E[e][0]===i?p.E[e][1]:p.E[e][0]],ro=o/w|0,ko=o%w;
    if((dir==='R'&&ro===r&&ko>k)||(dir==='L'&&ro===r&&ko<k)||(dir==='D'&&ko===k&&ro>r)||(dir==='U'&&ko===k&&ro<r))return e;
  }
  return -1;
}
function cycle(S,e){
  const b=S.st.b,nv=(b[e]+1)%3;
  if(nv>0){
    const f=pre(S.p).X[e].find(f=>b[f]>0);
    if(f!==undefined){
      warn=f;CT.render();
      setTimeout(()=>{warn=-1;if(CT.S===S)CT.render()},700);
      return;
    }
  }
  CT.snap();b[e]=nv;CT.render();CT.save();CT.check();
}
function render(S){
  const p=S.p,{w,h,cells,num,E}=p,b=S.st.b,cs=CT.cs,sums=sumsOf(p,b),sel=selS===S?selI:-1;
  const cx=c=>(c%w+.5)*cs,cy=c=>((c/w|0)+.5)*cs;
  let dots='';for(let c=0;c<w*h;c++)dots+=`M${cx(c)} ${cy(c)}h0`;
  let br='',hit='';
  E.forEach((e,i)=>{
    const A=cells[e[0]],B=cells[e[1]],x1=cx(A),y1=cy(A),x2=cx(B),y2=cy(B),cl=i===warn?'br warn':'br';
    const pl=(x1,y1,x2,y2)=>`<line class="bo" x1="${x1+2}" y1="${y1+4}" x2="${x2+2}" y2="${y2+4}"/><line class="${cl}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="bp" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    if(b[i]===1)br+=pl(x1,y1,x2,y2);
    else if(b[i]===2){
      const o=cs*.12,ox=e[2]?0:o,oy=e[2]?o:0;
      br+=pl(x1-ox,y1-oy,x2-ox,y2-oy)+pl(x1+ox,y1+oy,x2+ox,y2+oy);
    }
    hit+=`<line class="hit" data-e="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  });
  let h2='',done=0;
  cells.forEach((c,i)=>{
    let cl='isl';
    if(sums[i]===num[i]){cl+=' ok';done++}else if(sums[i]>num[i])cl+=' over';
    if(i===sel)cl+=' sel';
    if(i===CT.flash)cl+=' flash';
    h2+=`<div class="${cl}" data-i="${i}" style="left:${cx(c)}px;top:${cy(c)}px">${num[i]}</div>`;
  });
  CT.board.className='hashi'+(S.done?' won':'');
  CT.board.innerHTML=`<svg class="hsvg" width="${w*cs}" height="${h*cs}" viewBox="0 0 ${w*cs} ${h*cs}" aria-hidden="true"><path class="dots" d="${dots}"/>${br}${hit}</svg>${h2}`;
  CT.flash=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${done}/${cells.length} îles complètes`);
}

/* ---------- aide graduée ---------- */
function explain(S){
  const p=S.p,P=pre(p),b=S.st.b,E=p.E,num=p.num,nI=P.nI;
  if(p.uniq){
    const wrong=range(E.length).filter(i=>b[i]>p.sol[i]);
    if(wrong.length){
      const e=wrong[0],a=E[e][0],c=E[e][1];
      return{steps:[
        {text:wrong.length>1?`${wrong.length} ponts posés ne vont pas avec la solution. Regardez d’abord autour de ces deux îles.`:'Un pont posé ne va pas avec la solution. Regardez autour de ces deux îles.',zone:[a,c]},
        {text:p.sol[e]?'Entre ces deux îles, il y a un pont de trop : il en faut un seul.':'Ces deux îles ne doivent pas être reliées directement.',zone:[a,c],selFocus:`[data-e="${e}"]`}
      ],apply:S=>{CT.snap();S.st.b[e]=p.sol[e];return true},label:'Corriger'};
    }
  }
  const sums=sumsOf(p,b),hi=[],why=[];
  E.forEach((e,i)=>{
    const a=e[0],c=e[1];let x=Math.min(2,num[a]-(sums[a]-b[i]),num[c]-(sums[c]-b[i])),r='';
    if(b[i]===0&&P.X[i].some(f=>b[f]>0)){x=0;r='croise'}
    while(x>b[i]&&closes(p,P,b,i,x)){x--;r='isole'}
    hi[i]=Math.max(b[i],x);why[i]=r;
  });
  const order=range(nI).filter(i=>sums[i]<num[i]).sort((i,j)=>P.inc[i].length-P.inc[j].length);
  for(const i of order){
    const need=num[i]-sums[i],caps=P.inc[i].map(e=>hi[e]-b[e]),total=caps.reduce((s,x)=>s+x,0);
    for(let k=0;k<P.inc[i].length;k++){
      const e=P.inc[i][k],force=need-(total-caps[k]);
      if(force<=0||force>caps[k])continue;
      const o=E[e][0]===i?E[e][1]:E[e][0],nb=P.inc[i].map(f=>E[f][0]===i?E[f][1]:E[f][0]);
      const reasons=new Set(P.inc[i].map(f=>why[f]).filter(Boolean)),notes=[];
      if(reasons.has('croise'))notes.push('un pont ne peut pas en croiser un autre');
      if(reasons.has('isole'))notes.push('un pont ne peut pas fermer un groupe d’îles complètes, coupé du reste de l’archipel');
      const s=need>1?'s':'',f=force>1?'s':'',tot=b[e]+force;
      return{steps:[
        {text:`Cette île de <b>${num[i]}</b> attend encore ${need} pont${s}. Combien chacune de ses voisines peut-elle encore en recevoir ?`,zone:[i]},
        {text:`Vers ses ${nb.length} voisine${nb.length>1?'s':''}, il reste au plus ${caps.join(', ')} pont${total>1?'s':''} à poser${notes.length?` (${notes.join(' ; ')})`:''}. Même en remplissant les autres au maximum, il en manque ${force}.`,zone:[i,...nb]},
        {text:`Il faut donc ${tot===2?'un pont double':'au moins un pont'} entre ces deux îles.`,zone:[i,o],selFocus:`[data-e="${e}"]`}
      ],apply:S=>{CT.snap();S.st.b[e]=tot;return true}};
    }
  }
  /* une hypothèse, la seule de la grille */
  {
    const r=nextBridge(p,P,b,10);
    if(r&&r.val<=p.sol[r.e]){
      const [a,c]=E[r.e],ed=e=>`[data-e="${e}"]`,steps=[{text:r.ex.length?'Aucune île n’impose un pont à elle seule : c’est l’endroit de faire une hypothèse, la seule dont cette grille ait besoin. Que se passerait-il selon le nombre de ponts entre ces deux îles ?':'Aucune île n’impose un pont à elle seule. Combinez les comptes des îles voisines de ces deux-ci.',zone:r.ex.length?[E[r.ex[0].e][0],E[r.ex[0].e][1]]:[a,c]}];
      for(const x of r.ex)steps.push({text:`${x.v===2?'Avec un pont double':x.v===1?'Avec un pont simple':'Sans pont'} entre ces deux îles, ${x.p}. ${x.v===2?'Pas de pont double ici.':x.v===1?'Ce n’est donc pas un pont simple.':'Il y a donc au moins un pont.'}`,zone:[E[x.e][0],E[x.e][1]],focus:x.z,selFocus:ed(x.e)});
      steps.push({text:`En recomptant les ponts possibles autour de ces îles, il faut ${r.val===2?'un pont double':'au moins un pont'} entre ces deux-là.`,zone:[a,c],selFocus:ed(r.e)});
      return{steps,apply:S=>{CT.snap();S.st.b[r.e]=r.val;return true},kind:r.ex.length?'hypothese':'recompte'};
    }
  }
  /* grille ancienne : piste vers un pont de la solution */
  if(p.uniq){
    const e=range(E.length).filter(i=>p.sol[i]>b[i]).sort((x,y)=>Math.min(P.inc[E[x][0]].length,P.inc[E[x][1]].length)-Math.min(P.inc[E[y][0]].length,P.inc[E[y][1]].length))[0];
    if(e===undefined)return null;
    const a=E[e][0],c=E[e][1];
    return{steps:[
      {text:'Pas de déduction directe ici : faites une hypothèse. Si ces deux îles n’étaient pas reliées, comment l’une d’elles rejoindrait-elle le reste de l’archipel ?',zone:[a,c]},
      {text:'Sans pont entre elles, une île se retrouverait bloquée (pas assez de voisines, ou un groupe d’îles complètes fermé sur lui-même). Ce pont est donc nécessaire.',zone:[a,c],selFocus:`[data-e="${e}"]`}
    ],apply:S=>{CT.snap();S.st.b[e]++;return true}};
  }
  return null;
}

const CSS=`
.hashi{position:relative}
.hashi .hsvg{position:absolute;left:0;top:0;overflow:visible}
.hashi .dots{stroke:light-dark(rgba(255,255,255,.6),rgba(170,230,245,.2));stroke-width:3;stroke-linecap:round}
.hashi .bo{stroke:rgba(0,35,50,.3);stroke-width:calc(var(--cs)*.17);stroke-linecap:butt}
.hashi .br{stroke:#6b3f17;stroke-width:calc(var(--cs)*.17);pointer-events:none}
.hashi .bp{stroke:#e6b26b;stroke-width:calc(var(--cs)*.115);stroke-dasharray:calc(var(--cs)*.1) 1.3px;pointer-events:none}
.hashi .br.warn{stroke:var(--err)}
.hashi .hit{stroke:transparent;stroke-width:calc(var(--cs)*.55);pointer-events:stroke;cursor:pointer}
.hashi .hit.ct-hz{stroke:color-mix(in srgb,var(--hint) 26%,transparent)}
.hashi .hit.ct-hc{stroke:color-mix(in srgb,var(--hint) 50%,transparent)}
.hashi .isl{position:absolute;width:calc(var(--cs)*.86);height:calc(var(--cs)*.86);margin:calc(var(--cs)*-.43) 0 0 calc(var(--cs)*-.43);border-radius:47% 53% 52% 48%/52% 47% 53% 48%;display:grid;place-items:center;background:radial-gradient(circle at 38% 30%,#fff6d8,#f3d790 70%,#dcb25f);box-shadow:0 0 0 2.5px light-dark(rgba(255,255,255,.75),rgba(190,240,250,.35)),0 3px 5px 2px rgba(0,45,60,.35);font:700 calc(var(--cs)*.46)/1 Outfit,system-ui,sans-serif;color:#4a2f0c;transition:background .15s,color .15s}
.hashi .isl:nth-child(3n){border-radius:54% 46% 47% 53%/47% 54% 46% 53%}
.hashi .isl.ok{background:radial-gradient(circle at 38% 30%,#8fd07a,#4c9d4a 62%,#347a3a);color:#fff;text-shadow:0 1px 1px rgba(0,40,0,.45)}
.hashi .isl.over{background:radial-gradient(circle at 38% 30%,#ffc0b6,#e5564a);color:#fff}
.hashi .isl.sel{box-shadow:0 0 0 4px #ffe08a,0 0 14px 4px rgba(255,224,138,.8)}
.hashi .isl.flash{animation:hsf .9s ease 2}
@keyframes hsf{50%{transform:scale(1.18)}}
.hashi.won .isl{animation:hsw .5s ease both}
@keyframes hsw{50%{transform:scale(1.12)}}
@media(prefers-reduced-motion:reduce){.hashi .isl{animation:none!important;transition:none}}`;

const spec={
  name:'Hashi',alias:'Archipel',fam:'grilles',ord:14,pal:'sea',
  rule:'Reliez les îles par des ponts. Chaque nombre dit combien de ponts partent de l’île, et toutes les îles forment un seul archipel.',
  rules:`<ul><li>Chaque île porte un nombre : c’est le nombre de ponts qui en partent.</li><li>Les ponts sont droits, horizontaux ou verticaux, et relient deux îles. Deux îles sont reliées par un pont, par deux ponts, ou pas du tout.</li><li>Les ponts ne se croisent jamais et ne passent pas sur une île.</li><li>À la fin, on peut aller de n’importe quelle île à n’importe quelle autre par les ponts.</li></ul><p>Glissez le doigt d’une île vers une voisine : un premier glissement pose un pont, un deuxième le double, un troisième le retire. Vous pouvez aussi toucher deux îles l’une après l’autre, ou toucher directement un pont. Une île complète se colore ; une île qui a trop de ponts passe en rouge.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction. En expert, il faut parfois se demander ce que donnerait un pont de plus ou de moins : l’impossibilité apparaît en quelques conséquences, et l’indice l’explique.</p>`,
  vignette:`<defs><linearGradient id="v-hashi-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4fb6cb"/><stop offset="1" stop-color="#12586c"/></linearGradient><radialGradient id="v-hashi-s" cx=".36" cy=".28" r=".8"><stop stop-color="#fff4d0"/><stop offset=".45" stop-color="#f3d58a"/><stop offset="1" stop-color="#d2a04a"/></radialGradient><radialGradient id="v-hashi-v" cx=".36" cy=".28" r=".8"><stop stop-color="#a5dd8c"/><stop offset=".45" stop-color="#4f9f4b"/><stop offset="1" stop-color="#2b6b32"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-hashi-b)"/><g stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"><path d="M40 52q5-3 10 0t10 0M6 50q4-3 8 0M78 46q5-3 10 0"/></g><path d="M24 20L72 20" stroke="#003040" stroke-opacity=".35" stroke-width="7" transform="translate(1.5 3)"/><path d="M24 20L72 20" stroke="#6b3f17" stroke-width="7"/><path d="M24 20L72 20" stroke="#efbd78" stroke-width="4.8" stroke-dasharray="3.2 1.2"/><path d="M24 28L72 28" stroke="#003040" stroke-opacity=".35" stroke-width="7" transform="translate(1.5 3)"/><path d="M24 28L72 28" stroke="#6b3f17" stroke-width="7"/><path d="M24 28L72 28" stroke="#efbd78" stroke-width="4.8" stroke-dasharray="3.2 1.2"/><path d="M24 24L24 72" stroke="#003040" stroke-opacity=".35" stroke-width="7" transform="translate(1.5 3)"/><path d="M24 24L24 72" stroke="#6b3f17" stroke-width="7"/><path d="M24 24L24 72" stroke="#efbd78" stroke-width="4.8" stroke-dasharray="3.2 1.2"/><path d="M24 72L72 72" stroke="#003040" stroke-opacity=".35" stroke-width="7" transform="translate(1.5 3)"/><path d="M24 72L72 72" stroke="#6b3f17" stroke-width="7"/><path d="M24 72L72 72" stroke="#efbd78" stroke-width="4.8" stroke-dasharray="3.2 1.2"/><path d="M10 25c-1-9.8 7-15.4 14.7-14s14.7 5.6 14 14-8.4 14-15.4 14-12.6-5.6-13.3-14z" fill="#fff" fill-opacity=".5" transform="translate(0 1)" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><circle cx="24" cy="24" r="13.02" fill="url(#v-hashi-v)"/><text x="24" y="29.6" font-size="16" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">4</text><path d="M59 25c-1-9.1 6.5-14.3 13.65-13s13.65 5.2 13 13-7.8 13-14.3 13-11.7-5.2-12.35-13z" fill="#fff" fill-opacity=".5" transform="translate(0 1)" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><circle cx="72" cy="24" r="12.09" fill="url(#v-hashi-v)"/><text x="72" y="29.6" font-size="16" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">2</text><path d="M11 73c-1-9.1 6.5-14.3 13.65-13s13.65 5.2 13 13-7.8 13-14.3 13-11.7-5.2-12.35-13z" fill="#fff" fill-opacity=".5" transform="translate(0 1)" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><circle cx="24" cy="72" r="12.09" fill="url(#v-hashi-s)"/><text x="24" y="77.6" font-size="16" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a3a0c">3</text><path d="M58 73c-1-9.8 7-15.4 14.7-14s14.7 5.6 14 14-8.4 14-15.4 14-12.6-5.6-13.3-14z" fill="#fff" fill-opacity=".5" transform="translate(0 1)" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><circle cx="72" cy="72" r="13.02" fill="url(#v-hashi-s)"/><text x="72" y="77.6" font-size="16" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a3a0c">5</text>`,
  glyph:`<path d="M19 12h10M19 17h10" stroke="#fff" stroke-width="2.6"/><path d="M12 22v8" stroke="#fff" stroke-width="2.6"/><path d="M36 22v8" stroke="#fff" stroke-opacity=".55" stroke-width="2.6"/><circle cx="12" cy="14.5" r="7.5" fill="#fff"/><circle cx="36" cy="14.5" r="7.5" fill="#fff"/><circle cx="12" cy="37" r="7.5" fill="#fff"/><circle cx="36" cy="37" r="6.2" fill="none" stroke="#fff" stroke-width="2.6"/><g font-family="Outfit,system-ui,sans-serif" font-weight="600" font-size="9.5" text-anchor="middle" fill="var(--field)"><text x="12" y="18">3</text><text x="36" y="18">2</text><text x="12" y="40.5">1</text></g>`,
  label:d=>`${CFG[d][0]} × ${CFG[d][1]} · ${CFG[d][2]} îles environ`,labelName:'Grille',noun:'grille',
  setup(ct){CT=ct;ct.css(CSS)},
  gen:genHashi,
  init:p=>({st:{b:new Array(p.E.length).fill(0)}}),
  fit(S,W,H){
    const {w,h}=S.p,cs=Math.max(18,Math.min(58,Math.floor(Math.min(W/w,H/h))));
    CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px;width:${w*cs}px;height:${h*cs}px`;
  },
  render,
  down(S,e){
    const t=e.target.closest('[data-i],[data-e]');if(!t||!CT.board.contains(t))return;
    CT.capture(e);
    drag={x:e.clientX,y:e.clientY,i:t.dataset.i!==undefined?+t.dataset.i:-1,e:t.dataset.e!==undefined?+t.dataset.e:-1};
  },
  up(S,ev,cancel){
    if(!drag)return;const d=drag;drag=null;if(cancel)return;
    const dx=ev.clientX-d.x,dy=ev.clientY-d.y,dist=Math.hypot(dx,dy);
    if(d.i>=0){
      if(dist>CT.cs*.45){
        const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U');
        selI=-1;
        const e=edgeFrom(S.p,d.i,dir);
        if(e>=0)cycle(S,e);else CT.render();
        return;
      }
      const s=selS===S?selI:-1;
      if(s>=0&&s!==d.i){
        const e=edgeBetween(S.p,s,d.i);
        if(e>=0){selI=-1;cycle(S,e);return}
      }
      selS=S;selI=s===d.i?-1:d.i;CT.render();
    }else if(d.e>=0&&dist<CT.cs*.6){selI=-1;cycle(S,d.e)}
  },
  won(S){
    const p=S.p,b=S.st.b,sums=sumsOf(p,b),X=pre(p).X;
    if(sums.some((s,i)=>s!==p.num[i]))return false;
    for(let e=0;e<b.length;e++)if(b[e]&&X[e].some(f=>b[f]))return false;
    return connected(p.cells.length,p.E,b);
  },
  explain,
  finish(){selI=-1;warn=-1}
};
(window.CTQ=window.CTQ||[]).push(['hashi',spec]);
})();
