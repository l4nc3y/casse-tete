/* Casse-tête : Nurikabe (Îles et mer). Famille « grilles », contrat en tête de app.js.
   p = {n, num:[0 | taille de l'île] (chiffres), sol:[0/1] (1 = mer)} ; S.m : 1 = mer, 2 = point d'île, 0 = non marqué (compte comme île). */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const NSZ={facile:5,moyen:6,difficile:7,expert:8},NMAX={facile:4,moyen:5,difficile:6,expert:6};
const TF='font-family="Outfit,system-ui,sans-serif" font-weight="600" text-anchor="middle"';
const lvl=S=>CT.LL(nurikabe,S.diff);

/* îles aléatoires jamais adjacentes, mer connexe, puis comblement des carrés 2 × 2 de mer */
function nkLayout(n,maxSz){
  const N=n*n,O=CT.nb(n).o,isl=new Array(N).fill(-1),islands=[],target=Math.round(N*(.4+Math.random()*.08));
  const W=[.1,.22,.25,.2,.14,.09];
  const pick=()=>{let t=0;for(let i=0;i<maxSz;i++)t+=W[i];let x=Math.random()*t;for(let i=0;i<maxSz;i++){x-=W[i];if(x<=0)return i+1}return maxSz};
  const free=(c,id)=>isl[c]<0&&O[c].every(y=>isl[y]<0||isl[y]===id);
  let white=0;
  for(const c of shuffle(range(N))){
    if(white>=target)break;
    if(!free(c,-2))continue;
    const id=islands.length,sz=pick(),cells=[c];isl[c]=id;
    while(cells.length<sz){
      const fr=[];
      for(const x of cells)for(const y of O[x])if(free(y,id)&&!fr.includes(y))fr.push(y);
      if(!fr.length)break;
      const y=fr[Math.random()*fr.length|0];isl[y]=id;cells.push(y);
    }
    islands.push(cells);white+=cells.length;
  }
  const seaOk=()=>{
    let s0=-1,cnt=0;
    for(let c=0;c<N;c++)if(isl[c]<0){cnt++;if(s0<0)s0=c}
    if(!cnt)return false;
    const seen=new Uint8Array(N),q=[s0];seen[s0]=1;
    for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(isl[y]<0&&!seen[y]){seen[y]=1;q.push(y)}
    return q.length===cnt;
  };
  if(!seaOk())return null;
  for(let it=0;it<4*N;it++){
    const pools=[];
    for(let r=0;r+1<n;r++)for(let k=0;k+1<n;k++){const a=r*n+k,b=[a,a+1,a+n,a+n+1];if(b.every(x=>isl[x]<0))pools.push(b)}
    if(!pools.length)return{isl,islands};
    const b=pools[Math.random()*pools.length|0];let fixed=false;
    for(const x of shuffle(b.slice())){
      const adj=[...new Set(O[x].map(y=>isl[y]).filter(v=>v>=0))];
      if(adj.length>1)continue;
      if(adj.length&&islands[adj[0]].length>=maxSz)continue;
      const id=adj.length?adj[0]:islands.length;
      isl[x]=id;
      if(seaOk()){if(adj.length)islands[id].push(x);else islands.push([x]);fixed=true;break}
      isl[x]=-1;
    }
    if(!fixed)return null;
  }
  return null;
}

/* formes possibles de l'île d'un chiffre : polyominos connexes de sa taille, contenant sa case,
   sans autre chiffre ni case voisine d'un autre chiffre ; h = cases bordant la forme (forcément mer) */
function nkShapes(n,num,root){
  const N=n*n,O=CT.nb(n).o,k=num[root],bad=new Uint8Array(N);
  for(let c=0;c<N;c++)if(num[c]&&c!==root){bad[c]=1;for(const y of O[c])bad[y]=1}
  if(bad[root])return [];
  const out=[],seen=new Set([String(root)]);
  const grow=cells=>{
    if(cells.length===k){out.push(cells);return}
    const set=new Set(cells);
    for(const x of cells)for(const y of O[x]){
      if(bad[y]||set.has(y))continue;
      const nc=cells.concat(y).sort((a,b)=>a-b),key=nc.join(',');
      if(seen.has(key))continue;
      seen.add(key);grow(nc);
    }
  };
  grow([root]);
  return out.map(cs=>{const s=new Set(cs),h=new Set();for(const x of cs)for(const y of O[x])if(!s.has(y))h.add(y);return{c:cs,h:[...h]}});
}

/* solveur : place les îles une à une (la plus contrainte d'abord) ; élagage : chevauchements et contacts,
   carré 2 × 2 de cases que plus aucune île ne peut couvrir, mer certaine non reliable */
function nkSolve(n,num,limit,maxNodes,tEnd){
  const N=n*n,O=CT.nb(n).o,clues=[];
  for(let c=0;c<N;c++)if(num[c])clues.push(c);
  const K=clues.length,shapes=clues.map(c=>nkShapes(n,num,c)),res={count:0,aborted:false};
  if(shapes.some(s=>!s.length))return res;
  const occ=new Int8Array(N),halo=new Int16Array(N),cov=new Uint8Array(N),used=new Uint8Array(K),seen=new Uint8Array(N),q=new Int16Array(N);
  const fits=sh=>{for(const c of sh.c)if(occ[c]||halo[c])return false;return true};
  const put=(sh,d)=>{for(const c of sh.c)occ[c]+=d;for(const y of sh.h)halo[y]+=d};
  const sea=c=>!occ[c]&&!cov[c];
  let nodes=0;
  const rec=lists=>{
    if(++nodes>maxNodes||((nodes&63)===0&&Date.now()>tEnd)){res.aborted=true;return true}
    cov.fill(0);
    const nl=new Array(K);let best=-1;
    for(let i=0;i<K;i++){
      if(used[i])continue;
      const L=[];
      for(const sh of lists[i])if(fits(sh)){L.push(sh);for(const c of sh.c)cov[c]=1}
      if(!L.length)return false;
      nl[i]=L;
      if(best<0||L.length<nl[best].length)best=i;
    }
    for(let r=0;r+1<n;r++)for(let k=0;k+1<n;k++){const a=r*n+k;if(sea(a)&&sea(a+1)&&sea(a+n)&&sea(a+n+1))return false}
    let s0=-1,tot=0;
    for(let c=0;c<N;c++)if(sea(c)){tot++;if(s0<0)s0=c}
    if(tot){
      seen.fill(0);let qh=0,qt=0,got=0;q[qt++]=s0;seen[s0]=1;
      while(qh<qt){const x=q[qh++];if(!cov[x])got++;for(const y of O[x])if(!seen[y]&&!occ[y]){seen[y]=1;q[qt++]=y}}
      if(got<tot)return false;
    }
    if(best<0){res.count++;return res.count>=limit}
    used[best]=1;let stop=false;
    for(const sh of nl[best]){put(sh,1);stop=rec(nl);put(sh,-1);if(stop)break}
    used[best]=0;
    return stop;
  };
  rec(shapes);
  return res;
}

function nkGen(d){
  const n=NSZ[d],N=n*n,deadline=Date.now()+2600;let fallback=null;
  for(let at=0;at<300;at++){
    const L=nkLayout(n,NMAX[d]);
    if(L){
      for(let tr=0;tr<3;tr++){
        const num=new Array(N).fill(0);
        for(const cells of L.islands)num[cells[Math.random()*cells.length|0]]=cells.length;
        const p={n,num,sol:L.isl.map(v=>v<0?1:0)};
        if(!fallback)fallback=p;
        const r=nkSolve(n,num,2,5000,Math.min(deadline,Date.now()+700));
        if(!r.aborted&&r.count===1)return p;
        if(Date.now()>deadline)return fallback;
      }
    }
    if(Date.now()>deadline&&fallback)break;
  }
  return fallback;
}

function nkState(S){
  const {n,num}=S.p,N=n*n,m=S.m,O=CT.nb(n).o,bad=new Set();
  const sea=c=>!num[c]&&m[c]===1,def=c=>num[c]>0||m[c]===2;
  let seaN=0,clueSum=0;
  for(let c=0;c<N;c++){if(sea(c))seaN++;clueSum+=num[c]}
  for(let r=0;r+1<n;r++)for(let k=0;k+1<n;k++){const a=r*n+k,b=[a,a+1,a+n,a+n+1];if(b.every(sea))b.forEach(x=>bad.add(x))}
  const comps=pred=>{
    const seen=new Uint8Array(N),out=[];
    for(let c=0;c<N;c++){
      if(seen[c]||!pred(c))continue;
      const q=[c];seen[c]=1;
      for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&pred(y)){seen[y]=1;q.push(y)}
      out.push(q);
    }
    return out;
  };
  const info=cs=>{let k=0,v=0;for(const c of cs)if(num[c]){k++;v=num[c]}return{k,v}};
  /* îles marquées : deux chiffres reliés, ou plus de cases que le chiffre */
  for(const cs of comps(def)){const {k,v}=info(cs);if(k>1||(k===1&&cs.length>v))cs.forEach(x=>bad.add(x))}
  /* îles fermées (entourées de mer) : un seul chiffre, égal à la taille */
  const white=comps(c=>!sea(c));
  for(const cs of white){if(cs.some(c=>!def(c)))continue;const {k,v}=info(cs);if(k!==1||cs.length!==v)cs.forEach(x=>bad.add(x))}
  return{bad,seaN,seaTotal:N-clueSum,white};
}
function nkRender(S){
  const {n,num}=S.p,N=n*n,m=S.m,st=nkState(S);let h='';
  for(let c=0;c<N;c++){
    const r=c/n|0,k=c%n;let cl='cell',inner='';
    if(num[c]){cl+=' clue';inner=`<b>${num[c]}</b>`}
    else if(m[c]===1)cl+=' sea';
    else if(m[c]===2){cl+=' isl';inner='<i></i>'}
    if(st.bad.has(c))cl+=' bad';
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
  }
  CT.board.className='nurikabe'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${st.seaN}/${st.seaTotal} cases de mer`);
}
function nkWon(S){
  const st=nkState(S),{n,num}=S.p,N=n*n,O=CT.nb(n).o,m=S.m;
  if(st.bad.size||!st.seaN)return false;
  for(const cs of st.white){let k=0,v=0;for(const c of cs)if(num[c]){k++;v=num[c]}if(k!==1||cs.length!==v)return false}
  const sea=c=>!num[c]&&m[c]===1;
  let s0=-1;for(let c=0;c<N;c++)if(sea(c)){s0=c;break}
  const seen=new Uint8Array(N),q=[s0];seen[s0]=1;
  for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&sea(y)){seen[y]=1;q.push(y)}
  return q.length===st.seaN;
}
function nkHint(S){
  const {num,sol}=S.p,N=num.length,free=range(N).filter(c=>!num[c]);
  const wrong=free.filter(c=>(S.m[c]===1&&!sol[c])||(S.m[c]===2&&sol[c]));
  const pk=wrong.length?wrong:free.filter(c=>!S.m[c]);
  if(!pk.length)return -1;
  const c=pk[Math.random()*pk.length|0];
  CT.pushHist([[c,S.m[c]]]);S.m[c]=sol[c]?1:2;
  return c;
}

/* ---------- aide graduée ---------- */
function nkPut(S,cells,v){
  const grp=cells.map(c=>[c,S.m[c]]);
  for(const c of cells)S.m[c]=v;
  CT.pushHist(grp);
  return cells[0];
}
const pl=(k,s)=>k>1?s+'s':s;
/* ordre : carré de mer, autres erreurs ; puis case entre deux îles chiffrées, île complète, coin de carré de mer,
   mer à une seule sortie, île à une seule sortie, case qu'aucune île ne peut atteindre ; sinon une case de la solution */
function nkExplain(S){
  const {n,num,sol}=S.p,N=n*n,m=S.m,O=CT.nb(n).o;
  const sea=c=>!num[c]&&m[c]===1,isl=c=>num[c]>0||m[c]===2,unk=c=>!num[c]&&m[c]===0;
  const blocks=[];
  for(let r=0;r+1<n;r++)for(let k=0;k+1<n;k++){const a=r*n+k;blocks.push([a,a+1,a+n,a+n+1])}
  /* erreurs */
  for(const b of blocks){
    if(!b.every(sea))continue;
    const bad=b.find(c=>!sol[c]);
    if(bad===undefined)continue;
    return{steps:[
      {text:'Quatre cases de mer forment un carré de 2 × 2 : c’est interdit.',zone:b},
      {text:'Celle-ci n’est pas de la mer : elle appartient à une île.',zone:b,focus:[bad]}
    ],apply:S=>CT.markPut(S,bad),label:'Corriger'};
  }
  const wrong=range(N).filter(c=>!num[c]&&((m[c]===1&&!sol[c])||(m[c]===2&&sol[c])));
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  /* morceaux d'île déjà marqués (chiffres et points) */
  const cid=new Int16Array(N).fill(-1),comps=[];
  for(let c=0;c<N;c++){
    if(cid[c]>=0||!isl(c))continue;
    const id=comps.length,q=[c];cid[c]=id;
    for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(cid[y]<0&&isl(y)){cid[y]=id;q.push(y)}
    let clue=-1;for(const x of q)if(num[x])clue=x;
    comps.push({cells:q,clue,v:clue>=0?num[clue]:0});
  }
  const clued=c=>cid[c]>=0&&comps[cid[c]].clue>=0;
  const exits=cp=>{const s=new Set();for(const x of cp.cells)for(const y of O[x])if(unk(y))s.add(y);return[...s]};
  /* case vide entre deux îles chiffrées */
  for(let c=0;c<N;c++){
    if(!unk(c))continue;
    const ids=[...new Set(O[c].filter(clued).map(y=>cid[y]))];
    if(ids.length<2)continue;
    const z=[...comps[ids[0]].cells,...comps[ids[1]].cells];
    return{steps:[
      {text:'Une case vide touche deux îles qui ont chacune leur chiffre. Peut-elle appartenir à une île ?',zone:z},
      {text:'Si cette case était de l’île, elle relierait deux chiffres en une seule île, ce qui est interdit : c’est de la mer.',zone:z,focus:[c]}
    ],apply:S=>nkPut(S,[c],1)};
  }
  /* île complète : ses bords sont de la mer */
  for(const cp of comps){
    if(cp.clue<0||cp.cells.length!==cp.v)continue;
    const ex=exits(cp);if(!ex.length)continue;
    const t=cp.v===1?'Un <b>1</b> est une île d’une seule case : elle est déjà complète.':`L’île du <b>${cp.v}</b> a déjà ses ${cp.v} cases : elle est complète.`;
    return{steps:[
      {text:'Une île a déjà toutes ses cases. Que deviennent les cases qui la bordent ?',zone:cp.cells},
      {text:`${t} Les cases qui la touchent par un côté ne peuvent pas l’agrandir : ce sont des cases de mer.`,zone:cp.cells,focus:ex}
    ],apply:S=>nkPut(S,ex,1),label:'Poser la mer'};
  }
  /* coin de carré de mer */
  for(const b of blocks){
    const u=b.filter(unk);
    if(u.length!==1||b.filter(sea).length!==3)continue;
    return{steps:[
      {text:'Trois cases de mer forment le coin d’un carré. Attention à la règle du carré de 2 × 2.',zone:b},
      {text:'Si cette case était de la mer, les quatre formeraient un carré de mer de 2 × 2, interdit : c’est une case d’île.',zone:b,focus:u}
    ],apply:S=>nkPut(S,u,2),label:'Marquer l’île'};
  }
  /* morceau de mer à une seule sortie */
  const seaTotal=N-num.reduce((a,b)=>a+b,0),seen=new Uint8Array(N);
  for(let c=0;c<N;c++){
    if(seen[c]||!sea(c))continue;
    const q=[c];seen[c]=1;
    for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&sea(y)){seen[y]=1;q.push(y)}
    if(q.length>=seaTotal)continue;
    const ex=[...new Set(q.flatMap(x=>O[x].filter(unk)))];
    if(ex.length!==1)continue;
    return{steps:[
      {text:'Ce morceau de mer est presque enfermé. Or toute la mer doit former un seul bloc.',zone:q},
      {text:'Il n’a plus qu’une sortie pour rejoindre le reste de la mer : cette case est donc de la mer.',zone:q,focus:ex}
    ],apply:S=>nkPut(S,ex,1)};
  }
  /* île (incomplète ou sans chiffre) à une seule sortie */
  for(const cp of comps){
    if(cp.clue>=0&&cp.cells.length>=cp.v)continue;
    const me=cid[cp.cells[0]];
    const ex=exits(cp).filter(y=>cp.clue<0||!O[y].some(z=>clued(z)&&cid[z]!==me));
    if(ex.length!==1)continue;
    const st=cp.clue>=0
      ?[{text:'Une île incomplète n’a plus qu’une direction pour grandir.',zone:cp.cells},
        {text:`L’île du <b>${cp.v}</b> a encore besoin de ${cp.v-cp.cells.length} ${pl(cp.v-cp.cells.length,'case')}. Ses autres côtés sont de la mer, le bord, ou touchent une autre île : elle doit grandir par ici.`,zone:cp.cells,focus:ex}]
      :[{text:'Des cases d’île marquées ne sont reliées à aucun chiffre. Par où peuvent-elles le rejoindre ?',zone:cp.cells},
        {text:'Toute île contient un chiffre : ces cases doivent en rejoindre un, et elles n’ont plus que cette sortie. C’est une case d’île.',zone:cp.cells,focus:ex}];
    return{steps:st,apply:S=>nkPut(S,ex,2),label:'Marquer l’île'};
  }
  /* cases qu'aucune île ne peut atteindre sans dépasser son chiffre ni toucher une autre île */
  const reach=new Uint8Array(N);
  for(const cp of comps){
    if(cp.clue<0)continue;
    const me=cid[cp.clue],left=cp.v-cp.cells.length,dist=new Int16Array(N).fill(-1),q=[];
    for(const x of cp.cells){dist[x]=0;reach[x]=1;q.push(x)}
    for(let i=0;i<q.length;i++){
      const x=q[i];if(dist[x]>=left)continue;
      for(const y of O[x]){
        if(dist[y]>=0||sea(y)||clued(y))continue;
        if(O[y].some(z=>clued(z)&&cid[z]!==me))continue;
        dist[y]=dist[x]+1;reach[y]=1;q.push(y);
      }
    }
  }
  for(let c=0;c<N;c++){
    if(!unk(c)||reach[c])continue;
    const row=CT.rowCells(S,c/n|0);
    return{steps:[
      {text:'Dans cette ligne, une case est trop loin de tous les chiffres pour faire partie d’une île.',zone:row},
      {text:'Chaque île a un nombre de cases limité : aucune ne peut s’étendre jusqu’ici sans dépasser son chiffre ou toucher une autre île. Cette case est donc de la mer.',zone:row,focus:[c]}
    ],apply:S=>nkPut(S,[c],1)};
  }
  /* dernier recours */
  const unks=range(N).filter(unk);
  if(!unks.length)return null;
  let c=unks.find(x=>O[x].some(y=>clued(y)&&comps[cid[y]].cells.length<comps[cid[y]].v));
  if(c===undefined)c=unks[0];
  const z=[c,...O[c]];
  return{steps:[
    {text:'Pas de déduction immédiate. Pour chaque île incomplète, comptez les cases qui lui manquent et cherchez par où elle peut grandir, sans oublier que la mer doit rester d’un seul tenant.',zone:z},
    {text:`Cette case est ${sol[c]?'de la mer':'une case d’île'}.`,zone:z,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}

const nurikabe={
  name:'Nurikabe',alias:'Îles et mer',fam:'grilles',ord:12,pal:'sea',kind:'mark',pens:[['nk-sea','Mer'],['nk-dot','Île']],
  rule:'Coloriez la mer autour des îles : chaque chiffre donne la taille de son île, la mer forme un seul bloc sans carré de 2 × 2.',
  rules:`<ul><li>Chaque île contient un seul chiffre, égal à son nombre de cases.</li><li>Deux îles ne se touchent jamais par un côté ; elles peuvent se toucher en diagonale.</li><li>Toutes les cases de mer forment un seul bloc, relié par les côtés.</li><li>La mer ne forme jamais de carré de 2 × 2 cases.</li></ul><p>Touchez une case pour la mettre en mer, encore une fois pour l’effacer. Outil Île : marquez d’un point les cases d’île, en glissant le doigt pour aller plus vite. Les cases laissées vides comptent comme de l’île. Les carrés de mer et les îles impossibles passent en rouge. Indice : une piste d’abord, puis une piste plus précise ; « Montrer le coup » le joue.</p>`,
  glyph:`<rect x="4" y="4" width="12" height="12" rx="2.5" fill="#fff" fill-opacity=".22"/><rect x="18" y="4" width="12" height="12" rx="2.5" fill="#fff" fill-opacity=".22"/><rect x="32" y="4" width="12" height="12" rx="2.5" fill="#fff"/><rect x="4" y="18" width="12" height="12" rx="2.5" fill="#fff"/><rect x="18" y="18" width="12" height="12" rx="2.5" fill="#fff" fill-opacity=".22"/><rect x="32" y="18" width="12" height="12" rx="2.5" fill="#fff"/><rect x="4" y="32" width="12" height="12" rx="2.5" fill="#fff"/><rect x="18" y="32" width="12" height="12" rx="2.5" fill="#fff"/><rect x="32" y="32" width="12" height="12" rx="2.5" fill="#fff"/><text x="10" y="13.6" font-size="9.5" ${TF} fill="#fff">3</text>`,
  label:d=>`${NSZ[d]} × ${NSZ[d]}`,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="nk-sea" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--acc)"/><path d="M6.5 10.5c1.8-1.3 3.7-1.3 5.5 0s3.7 1.3 5.5 0M6.5 14.5c1.8-1.3 3.7-1.3 5.5 0s3.7 1.3 5.5 0" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/></symbol>
<symbol id="nk-dot" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="var(--bg)" stroke="var(--muted)" stroke-width="1.3"/><circle cx="12" cy="12" r="2.6" fill="var(--muted)"/></symbol>`);
    ct.css(`.nurikabe{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:1px;background:color-mix(in srgb,var(--muted) 35%,var(--bg));border-radius:10px;overflow:hidden;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--muted) 35%,var(--bg))}
.nurikabe .cell{position:relative;display:grid;place-items:center;background:var(--tile);color:var(--ink);font:600 calc(var(--cs)*.5)/1 Outfit,system-ui,sans-serif;transition:background-color .15s}
.nurikabe .cell b{font-weight:inherit}
.nurikabe .clue,.nurikabe .isl{background:var(--bg)}
.nurikabe .sea{background:var(--acc)}
.nurikabe .isl i{width:16%;height:16%;border-radius:50%;background:var(--muted);opacity:.75}
.nurikabe .bad{background:color-mix(in srgb,var(--err) 18%,var(--bg));color:var(--err)}
.nurikabe .sea.bad{background:color-mix(in srgb,var(--err) 55%,var(--acc))}`);
  },
  gen:nkGen,locked:(S,c)=>S.p.num[c]>0,render:nkRender,won:nkWon,hint:nkHint,explain:nkExplain,
  finish:S=>{S.m=S.m.map((v,c)=>S.p.num[c]?0:v===1?1:2)}
};
(window.CTQ=window.CTQ||[]).push(['nurikabe',nurikabe]);
})();
