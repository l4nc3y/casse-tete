/* Casse-tête : Hitori (noircir les doublons). Jeu à marques : S.m 1 = case noircie, 2 = rond « sûre ».
   p.num = chiffres de la grille, p.sol = 1 pour une case noire de la solution.
   Génération : carré latin, noires non adjacentes gardant les blanches connexes, chaque noire reçoit
   un chiffre qui doublonne une blanche de sa ligne ou de sa colonne ; unicité vérifiée par un solveur
   restreint aux cases en conflit (une noire doit toujours doublonner une blanche de sa ligne ou colonne). */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const SZ={facile:5,moyen:6,difficile:8,expert:10};
const lvl=S=>CT.LL(spec,S.diff);

function latin(n){
  for(let at=0;at<20;at++){
    const v=new Array(n*n).fill(0),R=new Int32Array(n),C=new Int32Array(n);let nodes=0;
    const rec=c=>{
      if(c===n*n)return true;
      if(++nodes>20000)return false;
      const r=c/n|0,k=c%n,used=R[r]|C[k];
      for(const d of shuffle(range(n).map(i=>i+1))){
        const b=1<<d;if(used&b)continue;
        v[c]=d;R[r]|=b;C[k]|=b;
        if(rec(c+1))return true;
        R[r]&=~b;C[k]&=~b;
      }
      v[c]=0;return false;
    };
    if(rec(0))return v;
  }
  const rows=shuffle(range(n)),cols=shuffle(range(n)),sym=shuffle(range(n).map(i=>i+1));
  return range(n*n).map(c=>sym[(rows[c/n|0]+cols[c%n])%n]);
}
/* vrai si les cases non noires (black[c] != 1) forment un seul bloc */
function connected(n,black){
  const O=CT.nb(n).o,N=n*n;let start=-1,tot=0;
  for(let c=0;c<N;c++)if(black[c]!==1){tot++;if(start<0)start=c}
  if(start<0)return false;
  const seen=new Uint8Array(N),q=[start];seen[start]=1;
  for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&black[y]!==1){seen[y]=1;q.push(y)}
  return q.length===tot;
}
/* cases de même chiffre dans la même ligne ou colonne */
function sameOf(n,num){
  const N=n*n,same=range(N).map(()=>[]);
  for(let c=0;c<N;c++){
    const r=c/n|0,k=c%n;
    for(let j=0;j<n;j++){
      const a=r*n+j,b=j*n+k;
      if(a!==c&&num[a]===num[c])same[c].push(a);
      if(b!==c&&num[b]===num[c])same[c].push(b);
    }
  }
  return same;
}
/* solveur : st 0 inconnu, 1 noir, 2 blanc. Une case sans doublon est blanche ; noire ⇒ voisines blanches ;
   blanche ⇒ ses doublons noirs ; blanches et indécises connexes ; chaque noire doublonne une blanche. */
function hitoriSolve(n,num,limit,maxNodes){
  const N=n*n,O=CT.nb(n).o,same=sameOf(n,num),sols=[],seen=new Uint8Array(N),q=new Int32Array(N);
  let nodes=0,aborted=false;
  const st0=new Int8Array(N);
  for(let c=0;c<N;c++)if(!same[c].length)st0[c]=2;
  const prop=(st,stack)=>{
    while(stack.length){
      const c=stack.pop();
      if(st[c]===1){for(const x of O[c]){if(st[x]===1)return false;if(!st[x]){st[x]=2;stack.push(x)}}}
      else{for(const x of same[c]){if(st[x]===2)return false;if(!st[x]){st[x]=1;stack.push(x)}}}
    }
    return true;
  };
  const conn=st=>{
    let start=-1,tot=0;
    for(let c=0;c<N;c++)if(st[c]!==1){tot++;if(start<0)start=c}
    if(start<0)return false;
    seen.fill(0);let h=0,t=0;q[t++]=start;seen[start]=1;
    while(h<t){const c=q[h++];for(const y of O[c])if(!seen[y]&&st[y]!==1){seen[y]=1;q[t++]=y}}
    return t===tot;
  };
  const justified=st=>{
    for(let c=0;c<N;c++)if(st[c]===1&&!same[c].some(x=>st[x]===2))return false;
    return true;
  };
  const rec=st=>{
    if(++nodes>maxNodes){aborted=true;return true}
    if(!conn(st))return false;
    const c=st.indexOf(0);
    if(c<0){
      if(!justified(st))return false;
      sols.push(Array.from(st,x=>x===1?1:0));
      return sols.length>=limit;
    }
    for(const val of [1,2]){
      const s2=st.slice();s2[c]=val;
      if(prop(s2,[c])&&rec(s2))return true;
    }
    return false;
  };
  rec(st0);
  return{sols,aborted};
}
function genHitori(d){
  const n=SZ[d],N=n*n,O=CT.nb(n).o,t0=Date.now(),late=()=>Date.now()-t0>2600,maxNodes=n>8?60000:40000;
  let fallback=null;
  for(let at=0;at<500&&!late();at++){
    const lat=latin(n),black=new Array(N).fill(0),target=Math.round(N*(.25+Math.random()*.05));let nbk=0;
    for(const c of shuffle(range(N))){
      if(nbk>=target)break;
      if(O[c].some(x=>black[x]))continue;
      black[c]=1;
      if(!connected(n,black)){black[c]=0;continue}
      nbk++;
    }
    const num=lat.slice();
    const reroll=c=>{
      const r=c/n|0,k=c%n,opts=[];
      for(let j=0;j<n;j++){const a=r*n+j,b=j*n+k;if(!black[a])opts.push(lat[a]);if(!black[b])opts.push(lat[b])}
      if(opts.length)num[c]=opts[Math.random()*opts.length|0];
    };
    for(let c=0;c<N;c++)if(black[c])reroll(c);
    for(let it=0;it<25&&!late();it++){
      const r=hitoriSolve(n,num,2,maxNodes),u=!r.aborted&&r.sols.length===1,p={n,num:num.slice(),sol:black.slice(),uniq:u};
      if(u)return p;
      if(!fallback)fallback=p;
      if(r.aborted)break;
      const alt=r.sols.find(s=>s.some((x,c)=>x!==black[c]));
      if(!alt)break;
      /* nouveau chiffre pour des noires que l'autre solution laisse blanches */
      let cand=range(N).filter(c=>black[c]&&!alt[c]);
      if(!cand.length)cand=range(N).filter(c=>black[c]);
      shuffle(cand).slice(0,2).forEach(reroll);
    }
  }
  return fallback;
}

/* ---------- état et rendu ---------- */
function hitoriState(S){
  const {n,num}=S.p,m=S.m,N=n*n,O=CT.nb(n).o,bad=new Set();let blacks=0,dup=false;
  for(let c=0;c<N;c++){
    if(m[c]===1){blacks++;for(const x of O[c])if(m[x]===1)bad.add(c)}
    const r=c/n|0,k=c%n;
    if(m[c]===1)continue;
    for(let j=0;j<n;j++){
      const a=r*n+j,b=j*n+k;
      if(a!==c&&m[a]!==1&&num[a]===num[c]){dup=true;if(m[c]===2&&m[a]===2)bad.add(c)}
      if(b!==c&&m[b]!==1&&num[b]===num[c]){dup=true;if(m[c]===2&&m[b]===2)bad.add(c)}
    }
  }
  /* blanches coupées en plusieurs blocs : les blocs hors du plus grand sont signalés */
  const comp=new Int32Array(N).fill(-1),sizes=[];
  for(let c=0;c<N;c++){
    if(m[c]===1||comp[c]>=0)continue;
    const id=sizes.length,q=[c];comp[c]=id;
    for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(m[y]!==1&&comp[y]<0){comp[y]=id;q.push(y)}
    sizes.push(q.length);
  }
  if(sizes.length>1){
    let big=0;for(let i=1;i<sizes.length;i++)if(sizes[i]>sizes[big])big=i;
    for(let c=0;c<N;c++)if(comp[c]>=0&&comp[c]!==big)bad.add(c);
  }
  return{bad,blacks,dup,split:sizes.length!==1};
}
function renderHitori(S){
  const {n,num}=S.p,m=S.m,st=hitoriState(S);let h='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n;let cl='cell';
    if(m[c]===1)cl+=' blk';else if(m[c]===2)cl+=' ring';
    if(st.bad.has(c))cl+=' bad';
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}"><b>${num[c]}</b>${m[c]===2?'<i></i>':''}</div>`;
  }
  CT.board.className='hito'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${st.blacks} case${st.blacks>1?'s':''} noircie${st.blacks>1?'s':''}`);
}
function fitHitori(S,W,H){
  const n=S.p.n,gap=n>8?2:3,cs=Math.max(20,Math.min(64,Math.floor((Math.min(W,H)-gap*(n-1))/n)));
  CT.cs=cs;
  CT.board.style.cssText=`--n:${n};--cs:${cs}px;--gap:${gap}px`;
}
function wonHitori(S){
  const st=hitoriState(S);
  return !st.bad.size&&!st.dup&&!st.split;
}

/* ---------- aide graduée ----------
   Erreurs (si la solution est unique), puis sur l'état du joueur : case entourée dont les doublons sont à
   noircir, paire de chiffres identiques côte à côte, chiffre pris en sandwich (A B A), voisine d'une case noire,
   case qui couperait les blanches. Les cases à entourer ne sont proposées que si elles ont encore un doublon. */
function hitoriExplain(S){
  const {n,num,sol}=S.p,m=S.m,N=n*n,O=CT.nb(n).o;
  if(S.p.uniq!==false){
    const wrong=range(N).filter(c=>(m[c]===1&&!sol[c])||(m[c]===2&&sol[c]));
    if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  }
  const lines=[...range(n).map(r=>CT.rowCells(S,r)),...range(n).map(k=>CT.colCells(S,k))];
  const lname=L=>L<n?`la <b>ligne ${L+1}</b>`:`la <b>colonne ${L-n+1}</b>`,word=L=>L<n?'ligne':'colonne';
  const live=c=>lines[c/n|0].some(x=>x!==c&&num[x]===num[c]&&m[x]!==1)||lines[n+c%n].some(x=>x!==c&&num[x]===num[c]&&m[x]!==1);
  const setTo=(cells,val)=>S=>{
    const g=[];
    for(const c of cells)if(S.m[c]!==val){g.push([c,S.m[c]]);S.m[c]=val}
    if(!g.length)return -1;
    CT.pushHist(g);return g[0][0];
  };
  /* 1. case entourée : ses doublons sont noirs */
  for(let c=0;c<N;c++){
    if(m[c]!==2)continue;
    for(const L of [c/n|0,n+c%n]){
      const t=lines[L].filter(x=>x!==c&&num[x]===num[c]&&m[x]===0);
      if(!t.length)continue;
      return{steps:[
        {text:`Dans ${lname(L)}, une case entourée a un doublon encore indécis.`,zone:lines[L]},
        {text:`Ce <b>${num[c]}</b> entouré reste blanc : tout autre ${num[c]} de la ${word(L)} serait un doublon, il faut le noircir.`,zone:lines[L],focus:[c,...t]}
      ],apply:setTo(t,1),label:'Noircir'};
    }
  }
  /* 2. deux chiffres identiques côte à côte */
  for(let L=0;L<2*n;L++){
    const cells=lines[L];
    for(let j=0;j+1<n;j++){
      const a=cells[j],b=cells[j+1];
      if(num[a]!==num[b])continue;
      const t=cells.filter(x=>x!==a&&x!==b&&num[x]===num[a]&&m[x]===0);
      if(!t.length)continue;
      return{steps:[
        {text:`${lname(L).charAt(0).toUpperCase()+lname(L).slice(1)} contient deux chiffres identiques côte à côte.`,zone:cells},
        {text:`Les deux <b>${num[a]}</b> voisins ne peuvent pas être noircis tous les deux (deux cases noires ne se touchent pas), ni rester blancs tous les deux (doublon) : l’un d’eux restera blanc. Tout autre ${num[a]} de la ${word(L)} est donc un doublon à noircir.`,zone:cells,focus:[a,b,...t]}
      ],apply:setTo(t,1),label:'Noircir'};
    }
  }
  /* 3. sandwich A B A : la case du milieu est blanche */
  for(let L=0;L<2*n;L++){
    const cells=lines[L];
    for(let j=0;j+2<n;j++){
      const a=cells[j],b=cells[j+1],c=cells[j+2];
      if(num[a]!==num[c]||m[b]!==0||!live(b))continue;
      return{steps:[
        {text:`Dans ${lname(L)}, une case est prise entre deux chiffres identiques.`,zone:cells},
        {text:`Les deux <b>${num[a]}</b> encadrent cette case : l’un d’eux au moins sera noirci. Si la case du milieu l’était aussi, deux cases noires se toucheraient : elle est donc blanche.`,zone:cells,focus:[a,b,c]}
      ],apply:setTo([b],2),label:'Entourer la case'};
    }
  }
  /* 4. voisine d'une case noire */
  for(let c=0;c<N;c++){
    if(m[c]!==1)continue;
    const x=O[c].find(y=>m[y]===0&&live(y));
    if(x===undefined)continue;
    return{steps:[
      {text:'Une case noire touche une case encore indécise qui a un doublon.',zone:[c,...O[c]]},
      {text:'Deux cases noires ne se touchent jamais : cette voisine de la case noire est blanche. Entourez-la ; ses doublons deviendront à noircir.',zone:[c,...O[c]],focus:[x]}
    ],apply:setTo([x],2),label:'Entourer la case'};
  }
  /* 5. case qui couperait les blanches */
  const blk=m.map(x=>x===1?1:0),whole=connected(n,blk);
  for(let c=0;c<N&&whole;c++){
    if(m[c]!==0||!live(c)||O[c].some(y=>m[y]===1))continue;
    blk[c]=1;const cut=!connected(n,blk);blk[c]=0;
    if(!cut)continue;
    return{steps:[
      {text:'Une case indécise, si on la noircissait, couperait les cases blanches en plusieurs blocs.',zone:[c,...O[c]]},
      {text:'Cette case : noircie, elle isolerait des cases blanches du reste de la grille. Elle est donc blanche.',zone:[c,...O[c]],focus:[c]}
    ],apply:setTo([c],2),label:'Entourer la case'};
  }
  /* 6. piste générale */
  const left=range(N).filter(c=>sol[c]&&m[c]!==1);
  if(!left.length)return null;
  const c=left[Math.random()*left.length|0],L=c/n|0;
  return{steps:[
    {text:`Pas de déduction simple. Cherchez dans ${lname(L)} un doublon dont une seule des cases peut être noircie sans toucher une autre case noire ni couper les cases blanches.`,zone:lines[L]},
    {text:'Cette case est à noircir.',zone:lines[L],focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}
const T='font-family="Outfit,system-ui,sans-serif" font-weight="600" text-anchor="middle"';

const spec={
  name:'Hitori',alias:'Noircir les doublons',fam:'grilles',ord:10,pal:'brick',kind:'mark',
  pens:[['hito-blk','Noircir'],['hito-ring','Sûre']],
  rule:'Noircissez des cases pour qu’aucun chiffre ne se répète dans une ligne ou une colonne, sans coller deux cases noires ni couper les blanches.',
  rules:`<ul><li>Noircissez des cases de sorte qu’aucun chiffre ne figure deux fois parmi les cases blanches d’une même ligne ou d’une même colonne.</li><li>Deux cases noires ne se touchent jamais par un côté (en diagonale, c’est permis).</li><li>Les cases blanches forment un seul bloc : on passe de l’une à l’autre par les côtés, sans traverser de case noire.</li><li>On ne noircit une case que pour supprimer un doublon : un chiffre seul dans sa ligne et sa colonne reste blanc.</li></ul><p>Outil Sûre : entourez les cases qui restent blanches. Glissez le doigt pour traiter plusieurs cases d’un coup. Passent en rouge : deux cases noires côte à côte, deux cases entourées portant le même chiffre sur une ligne ou une colonne, et les cases blanches coupées du reste.</p>`,
  glyph:`<g fill="#fff"><rect x="5" y="5" width="11" height="11" rx="2.5"/><rect x="18.5" y="5" width="11" height="11" rx="2.5" fill-opacity=".25"/><rect x="32" y="5" width="11" height="11" rx="2.5"/>`+
    `<rect x="5" y="18.5" width="11" height="11" rx="2.5"/><rect x="18.5" y="18.5" width="11" height="11" rx="2.5"/><rect x="32" y="18.5" width="11" height="11" rx="2.5"/>`+
    `<rect x="5" y="32" width="11" height="11" rx="2.5"/><rect x="18.5" y="32" width="11" height="11" rx="2.5"/><rect x="32" y="32" width="11" height="11" rx="2.5" fill-opacity=".25"/></g>`+
    `<g ${T} font-size="8.5" style="fill:var(--field)"><text x="10.5" y="13.6">1</text><text x="37.5" y="13.6">3</text><text x="10.5" y="27.1">2</text><text x="24" y="27.1">3</text><text x="37.5" y="27.1">1</text><text x="10.5" y="40.6">3</text><text x="24" y="40.6">1</text></g>`+
    `<g ${T} font-size="8.5" fill="#fff" fill-opacity=".6"><text x="24" y="13.6">3</text><text x="37.5" y="40.6">1</text></g>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){
    CT=ct;if(ready)return;ready=true;
    ct.sprite(`<symbol id="hito-blk" viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" rx="3.5" fill="currentColor"/></symbol>
<symbol id="hito-ring" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="2.2" fill="none"/></symbol>`);
    ct.css(`.hito{--hblk:light-dark(#3a2427,#8a3a44);display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:var(--gap)}
.hito .cell{position:relative;background:var(--tile);border-radius:calc(var(--cs)*.18);display:grid;place-items:center;font:500 calc(var(--cs)*.5)/1 Outfit,system-ui,sans-serif;color:var(--ink)}
.hito .cell b{font-weight:inherit;position:relative;pointer-events:none}
.hito .blk{background:var(--hblk);color:#fff}
.hito .blk b{opacity:.4}
.hito .ring i{position:absolute;inset:11%;border-radius:50%;box-shadow:inset 0 0 0 max(1.5px,calc(var(--cs)*.05)) var(--acc-ink);pointer-events:none}
.hito .bad{background:color-mix(in srgb,var(--err) 22%,var(--tile));color:var(--err)}
.hito .blk.bad{background:color-mix(in srgb,var(--err) 55%,var(--hblk));color:#fff}`);
  },
  gen:genHitori,render:renderHitori,fit:fitHitori,won:wonHitori,explain:hitoriExplain,
  finish:S=>{S.m=S.m.map(v=>v===1?1:0)}
};
(window.CTQ=window.CTQ||[]).push(['hitori',spec]);
})();
