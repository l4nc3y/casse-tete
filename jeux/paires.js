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
/* solveur : compte les solutions (jusqu'à limit). Prolonge la tête qui a le moins de cases possibles ;
   élagage : case libre sans deux voisins utilisables (impasse), tête qui ne peut plus rejoindre son but,
   zone libre qu'aucune paire ne peut traverser. */
function plSolve(n,pairs,limit,maxNodes,tEnd){
  const N=n*n,O=CT.nb(n).o,K=pairs.length;
  const own=new Int8Array(N).fill(-1),head=new Int16Array(K),tgt=new Int16Array(K),done=new Uint8Array(K);
  const comp=new Int16Array(N),q=new Int16Array(N);
  pairs.forEach(([a,b],i)=>{own[a]=i;own[b]=i;head[i]=a;tgt[i]=b});
  let free=N-2*K,count=0,nodes=0,aborted=false;
  const open=y=>{const o=own[y];return o>=0&&!done[o]&&(y===head[o]||y===tgt[o])};
  const feas=()=>{
    for(let c=0;c<N;c++){
      if(own[c]>=0)continue;
      let d=0;for(const y of O[c])if(own[y]<0||open(y))d++;
      if(d<2)return false;
    }
    comp.fill(-1);let nc=0;
    for(let c=0;c<N;c++){
      if(own[c]>=0||comp[c]>=0)continue;
      let qh=0,qt=0;q[qt++]=c;comp[c]=nc;
      while(qh<qt){const x=q[qh++];for(const y of O[x])if(own[y]<0&&comp[y]<0){comp[y]=nc;q[qt++]=y}}
      nc++;
    }
    const served=new Uint8Array(nc);
    for(let i=0;i<K;i++){
      if(done[i])continue;
      const h=head[i],t=tgt[i];let ok=false;
      for(const y of O[h]){
        if(y===t){ok=true;continue}
        const z=comp[y];
        if(z<0)continue;
        if(O[t].some(w=>comp[w]===z)){ok=true;served[z]=1}
      }
      if(!ok)return false;
    }
    for(let z=0;z<nc;z++)if(!served[z])return false;
    return true;
  };
  const rec=()=>{
    if(++nodes>maxNodes||((nodes&127)===0&&Date.now()>tEnd)){aborted=true;return true}
    if(!feas())return false;
    let bi=-1,bm=null;
    for(let i=0;i<K;i++){
      if(done[i])continue;
      const mv=[];
      for(const y of O[head[i]])if(own[y]<0||y===tgt[i])mv.push(y);
      if(!mv.length)return false;
      if(!bm||mv.length<bm.length){bm=mv;bi=i;if(mv.length===1)break}
    }
    if(bi<0){if(free===0){count++;return count>=limit}return false}
    const h0=head[bi];
    for(const y of bm){
      let s;
      if(y===tgt[bi]){done[bi]=1;s=rec();done[bi]=0}
      else{own[y]=bi;head[bi]=y;free--;s=rec();own[y]=-1;head[bi]=h0;free++}
      if(s)return true;
    }
    return false;
  };
  rec();
  return{count,aborted};
}
function plGen(d){
  const n=PSZ[d],deadline=Date.now()+2600;let fallback=null;
  for(let at=0;at<400;at++){
    const segs=plCut(n,plHam(n));
    if(segs&&segs.length>=n-1&&segs.length<=Math.min(NCOL,n+4)){
      const p=plBuild(n,segs);
      if(!fallback)fallback=p;
      const r=plSolve(n,p.pairs,2,60000,Math.min(deadline,Date.now()+700));
      if(!r.aborted&&r.count===1)return p;
    }else if(segs&&segs.length>1&&!fallback&&at>=40)fallback=plBuild(n,segs);
    if(Date.now()>deadline&&fallback)break;
  }
  return fallback;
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
      lines+=`<path d="M${P.map(c=>X(c)+' '+Y(c)).join('L')}" stroke="${col}"/>`;
      if(!dn){const e=P[P.length-1];heads+=`<circle cx="${X(e)}" cy="${Y(e)}" r="${U*.2}" fill="${col}"/>`}
    }
  });
  pairs.forEach((ab,i)=>{
    for(const c of ab){
      dots+=`<circle cx="${X(c)}" cy="${Y(c)}" r="${U*.37}" fill="var(--pl${i%NCOL})"/>`;
      txt+=`<text x="${X(c)}" y="${Y(c)}" dy=".35em">${i+1}</text>`;
    }
  });
  h+=`<svg class="ov" viewBox="0 0 ${n*U} ${n*U}" aria-hidden="true"><g fill="none" stroke-width="${U*.34}" stroke-linecap="round" stroke-linejoin="round">${lines}</g>${heads}${dots}<g fill="var(--bg)" font-size="${U*.44}" ${TF}>${txt}</g></svg>`;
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
  rules:`<ul><li>Chaque nombre apparaît deux fois : reliez ces deux cases par un chemin.</li><li>Un chemin passe d’une case à sa voisine en haut, en bas, à gauche ou à droite, jamais en diagonale.</li><li>Les chemins ne se croisent pas et ne partagent aucune case.</li><li>Toutes les cases de la grille doivent être utilisées.</li></ul><p>Posez le doigt sur un nombre et glissez de case en case jusqu’à son jumeau. Revenir en arrière raccourcit le chemin ; passer sur un autre chemin le coupe ; un nombre d’une autre paire bloque le passage. Posez le doigt sur un chemin pour le reprendre depuis cette case, ou sur un nombre pour le retracer depuis le début. Indice : une piste d’abord, puis une piste plus précise ; « Montrer le coup » prolonge le chemin concerné.</p>`,
  glyph:`<path d="M12 12V36H36" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 24V12H36V24" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="5.8" fill="#fff"/><circle cx="36" cy="36" r="5.8" fill="#fff"/><circle cx="24" cy="24" r="5.8" fill="#fff"/><circle cx="36" cy="24" r="5.8" fill="#fff"/><g font-size="8.5" ${TF} fill="var(--field)"><text x="12" y="15">1</text><text x="36" y="39">1</text><text x="24" y="27">2</text><text x="36" y="27">2</text></g>`,
  label:d=>`${PSZ[d]} × ${PSZ[d]}`,
  setup(ct){
    CT=ct;
    ct.css(`.paires{--pl0:light-dark(#d23f36,#ff6f61);--pl1:light-dark(#1f66c8,#5ea3ff);--pl2:light-dark(#23914a,#4fcf78);--pl3:light-dark(#de7c00,#ffaa33);--pl4:light-dark(#8a3fb0,#c58bec);--pl5:light-dark(#0a8f9b,#3fd3df);--pl6:light-dark(#c4205f,#f36b9f);--pl7:light-dark(#7a5428,#c9a271);--pl8:light-dark(#4f5bbd,#9aa4f7);--pl9:light-dark(#5f9a1f,#a3dc62);--pl10:light-dark(#4c6470,#a5b9c4);--pl11:light-dark(#a87a00,#e8c547);
display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);background:var(--surf);border-radius:12px;overflow:hidden;box-shadow:0 0 0 1.5px var(--line)}
.paires .cell{box-shadow:inset -1px -1px 0 var(--line)}
.paires .on{background:color-mix(in srgb,var(--pc) 15%,transparent)}`);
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
