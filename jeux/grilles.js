/* Casse-tête : les six premiers jeux (Camping, Tectonic, Sudoku, Binairo, Bataille d'étoiles, Bataille navale).
   Module de référence pour le contrat décrit en tête de app.js. */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const lvl=S=>CT.LL(CT.GAMES[S.g],S.diff);
const pic=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const per=f=>({facile:f('facile'),moyen:f('moyen'),difficile:f('difficile'),expert:f('expert')});
const sq=o=>d=>`${o[d]} × ${o[d]}`;
/* aide graduée : outils communs (Camping, Binairo, Bataille d'étoiles, Bataille navale).
   Lignes numérotées 0..n-1, colonnes n..2n-1 ; les nombres au bord portent data-row / data-col. */
const sw=(x,one,many)=>x>1?many:one;
const lineName=(i,n)=>i<n?`ligne ${i+1}`:`colonne ${i-n+1}`;
const lineKind=(i,n)=>i<n?'ligne':'colonne';
const lineSel=(i,n)=>i<n?`[data-row="${i}"]`:`[data-col="${i-n}"]`;
const lineCells=(i,n)=>i<n?range(n).map(k=>i*n+k):range(n).map(r=>r*n+(i-n));
/* jeux à marques : marque posée qui contredit la solution (1 sans solution, 2 sur une case de la solution) */
function markWrong(S,cells){const sol=S.p.sol;return cells.filter(c=>(S.m[c]===1&&!sol[c])||(S.m[c]===2&&sol[c]))}
/* vrai si la solution donne bien la marque v (1 ou 2) à toutes ces cases : garde-fou des déductions */
const markOk=(S,cells,v)=>cells.length>0&&cells.every(c=>(S.p.sol[c]?1:2)===v);
/* pose d'un coup les valeurs de la solution (marques ou cycle), annulable en une fois ; renvoie la première case */
function putSol(S,cells){
  const mark=CT.GAMES[S.g].kind==='mark',sol=S.p.sol;
  CT.pushHist(cells.map(c=>[c,S.m[c]]));
  for(const c of cells)S.m[c]=mark?(sol[c]?1:2):sol[c];
  return cells[0];
}
function setup(ct){
  CT=ct;if(ready)return;ready=true;
  CT.sprite(`<symbol id="i-tree" viewBox="0 0 24 24"><rect x="10.9" y="14" width="2.2" height="8" rx="1.1" fill="var(--trunk)"/><path d="M12 1.8c3.5 0 6.3 2.7 6.3 6 0 .5 0 .9-.1 1.3 1.6.9 2.6 2.6 2.6 4.4 0 2.9-2.4 5.2-5.4 5.2H8.6c-3 0-5.4-2.3-5.4-5.2 0-1.8 1-3.5 2.6-4.4-.1-.4-.1-.8-.1-1.3 0-3.3 2.8-6 6.3-6z" fill="var(--leaf)"/><path d="M12 1.8c3.5 0 6.3 2.7 6.3 6 0 .5 0 .9-.1 1.3 1.6.9 2.6 2.6 2.6 4.4 0 2.9-2.4 5.2-5.4 5.2H12z" fill="var(--leaf2)"/><circle cx="9" cy="7.4" r="1.7" fill="#fff" fill-opacity=".22"/></symbol>
<symbol id="i-tent" viewBox="0 0 24 24"><path d="M12 3.5 2.2 20H12z" fill="var(--tent)"/><path d="M12 3.5 21.8 20H12z" fill="var(--tent2)"/><path d="M12 10.5 8.6 20h6.8z" fill="var(--door)"/><path d="M1.6 20.7h20.8" stroke="var(--door)" stroke-width="1.2" stroke-linecap="round" opacity=".35"/></symbol>
<symbol id="i-grass" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--grass)"/><circle cx="12" cy="12" r="2.6" fill="var(--leaf)"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9l-5.7 3.2 1.4-6.4-4.9-4.4 6.5-.7z" fill="var(--gold)" stroke="var(--gold2)" stroke-width=".8" stroke-linejoin="round"/></symbol>
<symbol id="i-dot" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--tile)"/><circle cx="12" cy="12" r="2.6" fill="var(--muted)"/></symbol>
<symbol id="i-ship" viewBox="0 0 24 24"><rect x="2" y="8" width="20" height="8" rx="4" fill="currentColor"/></symbol>
<symbol id="i-water" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--sea-l)"/><path d="M6 10.5c2-1.5 4-1.5 6 0s4 1.5 6 0M6 14.5c2-1.5 4-1.5 6 0s4 1.5 6 0" stroke="var(--sea)" stroke-width="1.6" fill="none" stroke-linecap="round"/></symbol>
<symbol id="i-wave" viewBox="0 0 24 24"><path d="M5 10c2.3-1.8 4.7-1.8 7 0s4.7 1.8 7 0M5 14.5c2.3-1.8 4.7-1.8 7 0s4.7 1.8 7 0" stroke="var(--acc)" stroke-width="1.8" fill="none" stroke-linecap="round"/></symbol>`);
}
const ART=(tr,body,style='')=>`<svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice"${style?` style="${style}"`:''} aria-hidden="true"><g transform="${tr}">${body}</g></svg>`;
const T='font-family="Outfit,system-ui,sans-serif" font-weight="600" fill="#fff" text-anchor="middle"';

/* ================= Camping ================= */
function tentsMatch(n,tree,tent){
  const O=CT.nb(n).o,trees=[];let nt=0;
  for(let c=0;c<n*n;c++){if(tree[c])trees.push(c);if(tent[c])nt++}
  if(trees.length!==nt)return false;
  const owner=new Map();
  const aug=(t,seen)=>{for(const x of O[t]){if(!tent[x]||seen.has(x))continue;seen.add(x);if(!owner.has(x)||aug(owner.get(x),seen)){owner.set(x,t);return true}}return false};
  for(const t of trees)if(!aug(t,new Set()))return false;
  return true;
}
function tentsCount(n,tree,rowT,colT,limit,maxNodes){
  const {o:O,a:A}=CT.nb(n),N=n*n,order=[];
  for(let c=0;c<N;c++)if(!tree[c]&&O[c].some(x=>tree[x]))order.push(c);
  const pos=new Int32Array(N).fill(-1);order.forEach((c,i)=>pos[c]=i);
  const tent=new Uint8Array(N),rc=new Int32Array(n),cc=new Int32Array(n),rr=new Int32Array(n),cr=new Int32Array(n);
  for(const c of order){rr[c/n|0]++;cr[c%n]++}
  for(let i=0;i<n;i++)if(rr[i]<rowT[i]||cr[i]<colT[i])return{count:0,aborted:false};
  let count=0,nodes=0,aborted=false;
  const treeOk=(c,i)=>{for(const t of O[c]){if(!tree[t])continue;let ok=false;for(const x of O[t])if(tent[x]||pos[x]>i){ok=true;break}if(!ok)return false}return true};
  const rec=i=>{
    if(++nodes>maxNodes){aborted=true;return true}
    if(i===order.length){
      for(let k=0;k<n;k++)if(rc[k]!==rowT[k]||cc[k]!==colT[k])return false;
      if(!tentsMatch(n,tree,tent))return false;
      return ++count>=limit;
    }
    const c=order[i],r=c/n|0,k=c%n;let stop=false;
    rr[r]--;cr[k]--;
    if(rc[r]<rowT[r]&&cc[k]<colT[k]&&!A[c].some(x=>tent[x])){
      tent[c]=1;rc[r]++;cc[k]++;stop=rec(i+1);tent[c]=0;rc[r]--;cc[k]--;
    }
    if(!stop&&rc[r]+rr[r]>=rowT[r]&&cc[k]+cr[k]>=colT[k]&&treeOk(c,i))stop=rec(i+1);
    rr[r]++;cr[k]++;
    return stop;
  };
  rec(0);
  return{count,aborted};
}
function genTents(n){
  const {o:O,a:A}=CT.nb(n),N=n*n,target=Math.round(N*.19),t0=Date.now();
  let fallback=null;
  for(let at=0;at<400;at++){
    const tree=new Uint8Array(N),tent=new Uint8Array(N);let k=0;
    for(const c of shuffle(range(N))){if(k>=target)break;if(!A[c].some(x=>tent[x])){tent[c]=1;k++}}
    let ok=true;
    for(const t of shuffle(range(N).filter(c=>tent[c]))){
      const op=O[t].filter(x=>!tent[x]&&!tree[x]);
      if(!op.length){ok=false;break}
      tree[op[Math.random()*op.length|0]]=1;
    }
    if(!ok)continue;
    const rowT=range(n).map(r=>range(n).reduce((s,j)=>s+tent[r*n+j],0));
    const colT=range(n).map(j=>range(n).reduce((s,r)=>s+tent[r*n+j],0));
    const p={n,tree:Array.from(tree),rowT,colT,sol:Array.from(tent)};
    const res=tentsCount(n,tree,rowT,colT,2,80000);
    if(!res.aborted&&res.count===1)return p;
    if(!fallback)fallback=p;
    if(Date.now()-t0>2500)break;
  }
  return fallback;
}
function campState(S){
  const {n,tree,rowT,colT}=S.p,m=S.m,{o:O,a:A}=CT.nb(n);
  const bad=new Set(),badTree=new Set();let tents=0;
  for(let c=0;c<n*n;c++){
    if(m[c]===1){tents++;if(A[c].some(x=>m[x]===1)||!O[c].some(x=>tree[x]))bad.add(c)}
    if(tree[c]&&!O[c].some(x=>!tree[x]&&m[x]!==2))badTree.add(c);
  }
  const ls=(cells,T)=>{let t=0,u=0;for(const c of cells){if(tree[c])continue;if(m[c]===1)t++;else if(m[c]===0)u++}return t>T||t+u<T?'bad':t===T?'done':''};
  const row=range(n).map(i=>ls(range(n).map(k=>i*n+k),rowT[i]));
  const col=range(n).map(i=>ls(range(n).map(r=>r*n+i),colT[i]));
  return{bad,badTree,row,col,tents,total:rowT.reduce((a,b)=>a+b,0)};
}
function renderCamp(S){
  const {n,tree,rowT,colT}=S.p,m=S.m,st=campState(S);
  let h='<div></div>';
  for(let k=0;k<n;k++)h+=`<button class="cnt ${st.col[k]}" data-col="${k}" aria-label="Colonne ${k+1}, ${colT[k]} tentes">${colT[k]}</button>`;
  for(let r=0;r<n;r++){
    h+=`<button class="cnt ${st.row[r]}" data-row="${r}" aria-label="Ligne ${r+1}, ${rowT[r]} tentes">${rowT[r]}</button>`;
    for(let k=0;k<n;k++){
      const c=r*n+k;let cl='cell',inner='';
      if(tree[c]){cl+=' tree'+(st.badTree.has(c)?' bad':'');inner=pic('i-tree')}
      else if(m[c]===1){cl+=' tent'+(st.bad.has(c)?' bad':'');inner=pic('i-tent')}
      else if(m[c]===2){cl+=' grass';inner='<i></i>'}
      if(c===CT.flash)cl+=' flash';
      h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
    }
  }
  CT.board.className='camp'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${st.tents}/${st.total} tentes`);
}
function campWon(S){
  const st=campState(S);
  if(st.bad.size||st.row.some(x=>x!=='done')||st.col.some(x=>x!=='done'))return false;
  return tentsMatch(S.p.n,S.p.tree,S.m.map(v=>v===1));
}
function artCamping(){
  const n=6,p=genTents(n);if(!p)return'';
  const cs=38,st=43,shown=new Set(shuffle(range(n*n).filter(c=>p.sol[c])).slice(0,4));let s='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n,x=k*st,y=r*st,grass=!p.tree[c]&&!p.sol[c]&&(r+2*k)%3===0;
    s+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="8" fill="#fff" fill-opacity="${grass?.2:.08}"/>`;
    if(p.tree[c])s+=`<use href="#i-tree" x="${x+4}" y="${y+4}" width="${cs-8}" height="${cs-8}"/>`;
    else if(shown.has(c))s+=`<use href="#i-tent" x="${x+4}" y="${y+4}" width="${cs-8}" height="${cs-8}"/>`;
  }
  for(let k=0;k<n;k++)s+=`<text x="${k*st+cs/2}" y="-12" text-anchor="middle">${p.colT[k]}</text>`;
  for(let r=0;r<n;r++)s+=`<text x="-16" y="${r*st+cs/2+6}" text-anchor="middle">${p.rowT[r]}</text>`;
  return `<svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" style="--leaf:#86d6a2;--leaf2:#5fbb80;--trunk:#d3a06e" aria-hidden="true"><g transform="translate(150 46) rotate(-7)" font-family="Outfit,system-ui,sans-serif" font-weight="600" font-size="17" fill="#fff" fill-opacity=".8">${s}</g></svg>`;
}
/* aide graduée : erreurs, ligne ou colonne qui a ses tentes (herbe), case qui ne touche aucun arbre, cases autour d'une tente,
   ligne ou colonne dont les cases vides suffisent tout juste (tentes), arbre qui n'a plus qu'une place, sinon case de la solution */
function campExplain(S){
  const {n,tree,rowT,colT,sol}=S.p,m=S.m,N=n*n,{o:O,a:A}=CT.nb(n);
  const wrong=markWrong(S,range(N).filter(c=>!tree[c]));
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  const empty=c=>!tree[c]&&m[c]===0;
  const lines=range(2*n).map(i=>({i,cells:lineCells(i,n),T:i<n?rowT[i]:colT[i-n]}));
  const tents=x=>x.cells.filter(c=>m[c]===1).length;
  /* 1. ligne ou colonne qui a déjà ses tentes (les nombres 0 d'abord) */
  for(const L of [...lines.filter(x=>!x.T),...lines.filter(x=>x.T)]){
    const e=L.cells.filter(empty);
    if(!e.length||tents(L)!==L.T||!markOk(S,e,2))continue;
    const nm=lineName(L.i,n),sel=lineSel(L.i,n);
    return{steps:[
      {text:`Regardez la <b>${nm}</b> : comparez son nombre aux tentes déjà posées.`,zone:L.cells,selFocus:sel},
      {text:L.T?`Elle a déjà ${L.T>1?`ses ${L.T} tentes`:'sa tente'} : ses cases vides ne peuvent plus en recevoir. C’est de l’herbe.`:`Son nombre est 0 : aucune tente dans cette ${lineKind(L.i,n)}. Toutes ses cases sont de l’herbe.`,zone:L.cells,focus:e,selFocus:sel}
    ],apply:S=>putSol(S,e)};
  }
  /* 2. case qui ne touche aucun arbre par un côté */
  const lonely=range(N).filter(c=>empty(c)&&!O[c].some(x=>tree[x]));
  if(lonely.length){
    const r=lonely[0]/n|0,row=CT.rowCells(S,r),e=lonely.filter(c=>(c/n|0)===r);
    if(markOk(S,e,2))return{steps:[
      {text:`Une tente touche toujours son arbre par un côté, jamais seulement par un coin. Regardez la <b>ligne ${r+1}</b>.`,zone:row},
      {text:`${e.length>1?'Ces cases ne touchent':'Cette case ne touche'} aucun arbre par un côté : pas de tente possible, c’est de l’herbe.`,zone:row,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  /* 3. cases qui touchent une tente, même en diagonale */
  for(let t=0;t<N;t++){
    if(m[t]!==1)continue;
    const e=A[t].filter(empty);
    if(!e.length||!markOk(S,e,2))continue;
    const z=[t,...A[t]];
    return{steps:[
      {text:'Deux tentes ne se touchent jamais, même en diagonale. Regardez autour de cette tente.',zone:z},
      {text:'Les cases vides qui touchent cette tente, même par un coin, ne peuvent pas recevoir de tente : c’est de l’herbe.',zone:z,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  /* 4. ligne ou colonne dont les cases vides suffisent tout juste */
  for(const L of lines){
    const e=L.cells.filter(empty),miss=L.T-tents(L);
    if(miss<=0||e.length!==miss||!markOk(S,e,1))continue;
    const nm=lineName(L.i,n),sel=lineSel(L.i,n);
    return{steps:[
      {text:`Regardez la <b>${nm}</b> : comptez ses cases encore vides.`,zone:L.cells,selFocus:sel},
      {text:`Il lui manque ${miss} ${sw(miss,'tente','tentes')} et il reste exactement ${miss} ${sw(miss,'case vide','cases vides')} : ${miss>1?'chacune reçoit':'elle reçoit'} une tente.`,zone:L.cells,focus:e,selFocus:sel}
    ],apply:S=>putSol(S,e)};
  }
  /* 5. arbre sans tente qui n'a plus qu'une case possible */
  for(let t=0;t<N;t++){
    if(!tree[t]||O[t].some(x=>m[x]===1))continue;
    const e=O[t].filter(empty);
    if(e.length!==1||!markOk(S,e,1))continue;
    const z=[t,...O[t]];
    return{steps:[
      {text:'Chaque arbre a sa tente juste à côté, par un côté. Cet arbre n’a pas encore la sienne : où peut-elle aller ?',zone:z,focus:[t]},
      {text:'Ses autres voisins sont de l’herbe, des arbres ou le bord : il ne reste que cette case pour sa tente.',zone:z,focus:e}
    ],apply:S=>CT.markPut(S,e[0])};
  }
  /* dernier recours : une case de la solution */
  const miss=range(N).filter(c=>sol[c]&&m[c]!==1),rest=miss.length?miss:range(N).filter(empty);
  if(!rest.length)return null;
  const c=rest[0],r=c/n|0,row=CT.rowCells(S,r);
  return{steps:[
    {text:`Pas de déduction simple ici. Dans la <b>ligne ${r+1}</b>, cherchez deux cases vides qui se touchent : elles ne peuvent pas recevoir deux tentes. Pensez aussi aux arbres voisins qui se disputent une même case.`,zone:row,selFocus:`[data-row="${r}"]`},
    {text:`Dans la solution, cette case ${sol[c]?'porte une tente':'est de l’herbe'}.`,zone:row,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}
const CAMP_SZ={facile:6,moyen:8,difficile:10,expert:12};
const camping={
  name:'Camping',alias:'Tentes',fam:'grilles',ord:1,pal:'forest',kind:'mark',counters:true,pens:[['i-tent','Tente'],['i-grass','Herbe']],
  rule:'Une tente à côté de chaque arbre. Les tentes ne se touchent jamais, même en diagonale.',
  rules:`<ul><li>Chaque arbre a sa tente, posée juste à côté : en haut, en bas, à gauche ou à droite.</li><li>Une tente appartient à un seul arbre, et chaque arbre à une seule tente.</li><li>Les tentes ne se touchent jamais, pas même en diagonale.</li><li>Les nombres au bord donnent le nombre de tentes de chaque ligne et de chaque colonne.</li></ul><p>Outil Herbe : marquez les cases sans tente, en glissant le doigt pour aller plus vite. Touchez un nombre pour couvrir d’herbe les cases vides de sa ligne ou de sa colonne.</p>`,
  glyph:`<path d="M24 8 5 39h38z" fill="#fff"/><path d="M24 8v31h19z" fill="#fff" fill-opacity=".72"/><path d="M24 21 17.5 39h13z" fill="var(--field)"/>`,
  label:sq(CAMP_SZ),setup,art:artCamping,explain:campExplain,
  gen:d=>genTents(CAMP_SZ[d]),locked:(S,c)=>!!S.p.tree[c],render:renderCamp,won:campWon,
  finish:S=>{S.m=S.m.map((v,c)=>S.p.tree[c]?0:v===1?1:2)}
};

/* ================= Tectonic ================= */
function partition(n){
  const O=CT.nb(n).o,N=n*n,reg=new Array(N).fill(-1),regs=[];
  const w=[.02,.1,.2,.3,.38];
  const pick=()=>{let x=Math.random();for(let i=0;i<5;i++){x-=w[i];if(x<=0)return i+1}return 5};
  for(const c of shuffle(range(N))){
    if(reg[c]>=0)continue;
    const id=regs.length,cells=[c],sz=pick();reg[c]=id;
    while(cells.length<sz){
      const fr=[];for(const x of cells)for(const y of O[x])if(reg[y]<0&&!fr.includes(y))fr.push(y);
      if(!fr.length)break;
      const y=fr[Math.random()*fr.length|0];reg[y]=id;cells.push(y);
    }
    regs.push(cells);
  }
  for(let id=0;id<regs.length;id++){
    if(regs[id].length!==1||Math.random()<.15)continue;
    const c=regs[id][0];let b=-1;
    for(const y of O[c]){const j=reg[y];if(j!==id&&regs[j].length<5&&(b<0||regs[j].length<regs[b].length))b=j}
    if(b>=0){regs[b].push(c);reg[c]=b;regs[id]=[]}
  }
  const out=[],map=new Map();
  regs.forEach((cells,id)=>{if(cells.length){map.set(id,out.length);out.push(cells)}});
  for(let c=0;c<N;c++)reg[c]=map.get(reg[c]);
  return{reg,regs:out};
}
function tectSolve(n,reg,regs,givens,limit,maxNodes,rand){
  const A=CT.nb(n).a,N=n*n,R=regs.length,v=Int8Array.from(givens);
  const full=regs.map(r=>(1<<(r.length+1))-2),used=new Int32Array(R),cm=new Int32Array(N);
  const none={count:0,sol:null,aborted:false};
  for(let c=0;c<N;c++)if(v[c]){
    const b=1<<v[c];
    if(used[reg[c]]&b||v[c]>regs[reg[c]].length)return none;
    used[reg[c]]|=b;
    for(const x of A[c])if(v[x]===v[c])return none;
  }
  let count=0,nodes=0,sol=null,aborted=false;
  const rec=()=>{
    if(++nodes>maxNodes){aborted=true;return true}
    let best=-1,bm=0,bc=9;
    for(let c=0;c<N;c++){
      if(v[c]){cm[c]=0;continue}
      let m=full[reg[c]]&~used[reg[c]];
      for(const x of A[c])if(v[x])m&=~(1<<v[x]);
      if(!m)return false;
      cm[c]=m;const k=pop(m);
      if(k<bc){bc=k;best=c;bm=m}
    }
    if(best<0){count++;if(!sol)sol=Array.from(v);return count>=limit}
    if(bc>1){
      for(let r=0;r<R&&bc>1;r++){
        const miss=full[r]&~used[r];if(!miss)continue;
        for(let d=1;d<=5;d++){
          if(!(miss&(1<<d)))continue;
          let cnt=0,at=-1;
          for(const c of regs[r])if(cm[c]&(1<<d)){cnt++;at=c;if(cnt>1)break}
          if(!cnt)return false;
          if(cnt===1){best=at;bm=1<<d;bc=1;break}
        }
      }
    }
    const ds=[];for(let d=1;d<=5;d++)if(bm&(1<<d))ds.push(d);
    if(rand)shuffle(ds);
    const r=reg[best];
    for(const d of ds){v[best]=d;used[r]|=1<<d;const s=rec();v[best]=0;used[r]&=~(1<<d);if(s)return true}
    return false;
  };
  rec();
  return{count,sol,aborted};
}
/* résolution « comme un joueur » sur des masques de candidats (bit d = chiffre d possible) :
   règles simples = chiffre posé (zone et voisines), chiffre à une seule place dans sa zone, chiffre d'une zone dont toutes
   les places touchent une même case (cette case ne peut pas le porter). Renvoie 1 résolue, 0 bloquée, -1 contradiction. */
function tectProp(n,reg,regs,cand){
  const A=CT.nb(n).a,N=n*n;
  for(let ch=true;ch;){
    ch=false;
    for(let c=0;c<N;c++){
      const m=cand[c];if(!m)return -1;
      if(m&(m-1))continue;
      for(const x of A[c])if(cand[x]&m){cand[x]&=~m;if(!cand[x])return -1;ch=true}
      for(const x of regs[reg[c]])if(x!==c&&cand[x]&m){cand[x]&=~m;if(!cand[x])return -1;ch=true}
    }
    for(const z of regs)for(let d=1;d<=z.length;d++){
      const b=1<<d,P=[];let placed=false;
      for(const c of z)if(cand[c]&b){P.push(c);if(cand[c]===b)placed=true}
      if(!P.length)return -1;
      if(placed)continue;
      if(P.length===1){cand[P[0]]=b;ch=true;continue}
      for(const x of A[P[0]]){
        if(reg[x]===reg[P[0]]||!(cand[x]&b))continue;
        if(P.every(p=>A[p].includes(x))){cand[x]&=~b;if(!cand[x])return -1;ch=true}
      }
    }
  }
  for(let c=0;c<N;c++)if(cand[c]&(cand[c]-1))return 0;
  return 1;
}
/* règles simples, puis au plus `depth` niveaux d'hypothèse : une hypothèse (case = d) dont les conséquences,
   par les règles du niveau inférieur, mènent à une contradiction élimine d */
function tectLogic(n,reg,regs,cand,depth){
  for(;;){
    const r=tectProp(n,reg,regs,cand);
    if(r!==0||!(depth>0))return r;
    let prog=false;
    for(let k=2;k<=5;k++)for(let c=0;c<cand.length;c++){
      const m=cand[c];if(pop(m)!==k)continue;
      for(let d=1;d<=5;d++){
        if(!(cand[c]&(1<<d)))continue;
        const t=cand.slice();t[c]=1<<d;
        if(tectLogic(n,reg,regs,t,depth-1)===-1){cand[c]&=~(1<<d);prog=true;if(!cand[c])return -1}
      }
    }
    if(!prog)return 0;
  }
}
const tectCand=(n,reg,regs,g)=>Int32Array.from({length:n*n},(_,c)=>g[c]?1<<g[c]:(1<<(regs[reg[c]].length+1))-2);
const tectLevel=(n,reg,regs,g,depth)=>tectLogic(n,reg,regs,tectCand(n,reg,regs,g),depth)===1;
/* depth : nombre maximal de niveaux d'hypothèse nécessaires (0 = logique seule). Une grille résolue ainsi a une solution unique.
   En expert (depth 1), on cherche une grille qui demande vraiment une hypothèse. */
function genTect(n,keep,depth=0){
  const N=n*n,T0=Date.now();let fallback=null;
  for(let at=0;at<300;at++){
    const {reg,regs}=partition(n);
    const f=tectSolve(n,reg,regs,new Array(N).fill(0),1,30000,true);
    if(!f.sol)continue;
    const sol=f.sol,g=sol.slice(),minKeep=Math.ceil(keep*N),t0=Date.now(),lim=depth>0?1500:2200;
    let given=N;
    for(const c of shuffle(range(N))){
      if(given<=minKeep||Date.now()-t0>lim)break;
      const v=g[c];g[c]=0;
      if(tectLevel(n,reg,regs,g,depth))given--;else g[c]=v;
    }
    const p={n,reg,regs,col:CT.colorRegions(n,reg,regs),sol,giv:g};
    if(!(depth>0)||!tectLevel(n,reg,regs,g,0))return p;
    if(!fallback)fallback=p;
    if(Date.now()-T0>3000)break;
  }
  return fallback;
}
function tectBad(S,vals){
  const {n,reg,regs}=S.p,A=CT.nb(n).a,bad=new Set();
  for(let c=0;c<n*n;c++){
    const v=vals[c];if(!v)continue;
    if(v>regs[reg[c]].length)bad.add(c);
    for(const x of A[c])if(vals[x]===v)bad.add(c);
    for(const x of regs[reg[c]])if(x!==c&&vals[x]===v)bad.add(c);
  }
  return bad;
}
function artTect(){
  const p=genTect(5,.55);if(!p)return'';
  const {n,reg,col,sol,giv}=p,cs=44,W=n*cs,op=[.05,.11,.17,.23,.29];let s='',d='',g='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n,x=k*cs,y=r*cs;
    s+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="#fff" fill-opacity="${op[col[reg[c]]]}"/>`;
    if(giv[c]||(c*7)%5<2)s+=`<text x="${x+cs/2}" y="${y+cs/2+9}" text-anchor="middle" fill-opacity="${giv[c]?1:.55}">${sol[c]}</text>`;
    if(k<n-1&&reg[c]!==reg[c+1])d+=`M${x+cs} ${y}V${y+cs}`;
    if(r<n-1&&reg[c]!==reg[c+n])d+=`M${x} ${y+cs}H${x+cs}`;
  }
  for(let i=1;i<n;i++)g+=`M${i*cs} 0V${W}M0 ${i*cs}H${W}`;
  return `<svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(160 30) rotate(5)" fill="#fff" font-family="Outfit,system-ui,sans-serif" font-weight="600" font-size="24">${s}<path d="${g}" stroke="#fff" stroke-opacity=".18" fill="none"/><path d="${d}" stroke="#fff" stroke-width="3" stroke-linecap="square" fill="none"/><rect width="${W}" height="${W}" rx="6" stroke="#fff" stroke-width="3" fill="none"/></g></svg>`;
}
/* aide graduée : erreurs, zone d'une case, zone à laquelle il ne manque qu'un chiffre, chiffre à une seule place dans sa zone,
   case à un seul candidat, sinon piste par les notes et case la plus contrainte */
function tectExplain(S){
  const {n,reg,regs,sol,giv}=S.p,N=n*n,A=CT.nb(n).a,vals=CT.digVals(S);
  const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  const cand=range(N).map(c=>{
    if(vals[c])return 0;
    const z=regs[reg[c]];let m=(1<<(z.length+1))-2;
    for(const x of z)if(vals[x])m&=~(1<<vals[x]);
    for(const x of A[c])if(vals[x])m&=~(1<<vals[x]);
    return m;
  });
  const digits=m=>[1,2,3,4,5].filter(d=>m&(1<<d));
  /* 1. zone d'une seule case */
  for(let c=0;c<N;c++)if(!vals[c]&&regs[reg[c]].length===1&&sol[c]===1)return{steps:[
    {text:'Une zone de n cases contient les chiffres 1 à n. Combien de cases a cette zone ?',zone:[c]},
    {text:'Elle n’a qu’une case : elle contient donc le <b>1</b>.',zone:[c],focus:[c]}
  ],apply:S=>CT.digitPut(S,c)};
  /* 2. zone à laquelle il ne manque qu'un chiffre */
  for(const z of regs){
    const e=z.filter(c=>!vals[c]);
    if(z.length<2||e.length!==1)continue;
    const c=e[0];
    return{steps:[
      {text:'Une zone est presque pleine. Une zone de n cases contient chacun des chiffres de 1 à n.',zone:z},
      {text:`Il ne manque qu’un chiffre à cette zone de ${z.length} cases : lequel ?`,zone:z,focus:[c]}
    ],apply:S=>CT.digitPut(S,c)};
  }
  /* 3. chiffre qui n'a plus qu'une place dans sa zone */
  for(const z of regs){
    for(let d=1;d<=z.length;d++){
      if(z.some(c=>vals[c]===d))continue;
      const places=z.filter(c=>cand[c]&(1<<d));
      if(places.length!==1||sol[places[0]]!==d)continue;
      const c=places[0],others=z.filter(x=>!vals[x]&&x!==c);
      const seen=range(N).filter(x=>vals[x]===d&&others.some(e=>A[e].includes(x)));
      return{steps:[
        {text:'Dans cette zone, un chiffre n’a plus qu’une place possible.',zone:z},
        {text:`C’est le <b>${d}</b>. Les ${d} cerclés touchent les autres cases vides de la zone, même en diagonale.`,zone:z,focus:seen},
        {text:`Il ne reste que cette case pour le ${d}.`,zone:z,focus:[c]}
      ],apply:S=>CT.digitPut(S,c)};
    }
  }
  /* 4. case qui n'a plus qu'un chiffre possible */
  for(let c=0;c<N;c++)if(cand[c]&&pop(cand[c])===1&&sol[c]===31-Math.clz32(cand[c])){
    const z=regs[reg[c]];
    return{steps:[
      {text:'Une case de cette zone n’a plus qu’un seul chiffre possible.',zone:z},
      {text:'Cette case : regardez les chiffres de sa zone et ceux des cases qui la touchent, même en diagonale. Un seul chiffre reste permis.',zone:[...new Set([...z,...A[c]])],focus:[c]}
    ],apply:S=>CT.digitPut(S,c)};
  }
  /* 5. chiffre enfermé : toutes ses places dans une zone touchent une même case, qui ne peut donc pas le porter */
  const c2=cand.slice(),why=new Map();
  for(const z of regs)for(let d=1;d<=z.length;d++){
    if(z.some(c=>vals[c]===d))continue;
    const P=z.filter(c=>cand[c]&(1<<d));if(P.length<2)continue;
    for(const x of A[P[0]])if(reg[x]!==reg[P[0]]&&c2[x]&(1<<d)&&P.every(p=>A[p].includes(x))){c2[x]&=~(1<<d);if(!why.has(x))why.set(x,{d,P})}
  }
  for(const [x,w] of why){
    if(pop(c2[x])!==1||sol[x]!==31-Math.clz32(c2[x]))continue;
    return{steps:[
      {text:`Dans la zone teintée, le <b>${w.d}</b> ne peut aller que dans ces cases-là. Toutes touchent une même case voisine, hors de la zone.`,zone:w.P},
      {text:`Cette case touche toutes les places possibles du ${w.d} : quel que soit son emplacement, il la toucherait. Elle ne peut donc pas être un ${w.d}. Que lui reste-t-il ?`,zone:w.P,focus:[x]}
    ],apply:S=>CT.digitPut(S,x)};
  }
  /* 6. hypothèse : une case à deux chiffres dont l'un mène, par les règles simples, à une impossibilité */
  const base=Int32Array.from(cand.map((m,c)=>vals[c]?1<<vals[c]:m));
  for(let c=0;c<N;c++){
    if(vals[c]||pop(cand[c])!==2)continue;
    const ds=digits(cand[c]);
    for(const d of ds){
      const other=ds[0]===d?ds[1]:ds[0];
      if(sol[c]!==other)continue;
      const t=base.slice();t[c]=1<<d;
      if(tectProp(n,reg,regs,t)!==-1)continue;
      const z=regs[reg[c]];
      return{steps:[
        {text:'Plus de déduction directe : c’est le moment d’une <b>hypothèse</b>. Dans cette zone, une case n’a que deux chiffres possibles.',zone:z},
        {text:`Cette case ne peut valoir que ${ds[0]} ou ${ds[1]}. Activez « Hypothèse », posez le <b>${d}</b>, puis déroulez les conséquences : un chiffre finira par n’avoir plus de place.`,zone:z,focus:[c]},
        {text:`Le ${d} mène à une impossibilité : touchez « Tout retirer ». Cette case vaut donc ${other}.`,focus:[c]}
      ],apply:S=>CT.digitPut(S,c)};
    }
  }
  /* dernier recours : la case la plus contrainte */
  let best=-1;for(let c=0;c<N;c++)if(cand[c]&&(best<0||pop(cand[c])<pop(cand[best])))best=c;
  if(best<0)return null;
  const z=regs[reg[best]];
  return{steps:[
    {text:'Pas de déduction simple ici. Notez les chiffres possibles de cette zone (mode Notes) : deux cases qui se partagent les deux mêmes chiffres les interdisent ailleurs dans la zone, et dans les cases qui les touchent toutes les deux.',zone:z},
    {text:`Cette case n’a que ${pop(cand[best])} possibilités : ${digits(cand[best]).join(', ')}.`,zone:z,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}
const TECT_SZ={facile:5,moyen:6,difficile:7,expert:8},TECT_KEEP={facile:.5,moyen:.36,difficile:0,expert:0},TECT_HYP={facile:0,moyen:0,difficile:0,expert:1};
const tectonic={
  name:'Tectonic',alias:'Suguru, Kemaru',fam:'grilles',ord:2,pal:'basalt',kind:'digit',max:5,
  rule:'Une zone de n cases contient les chiffres 1 à n. Deux chiffres égaux ne se touchent jamais, même en diagonale.',
  rules:`<ul><li>La grille est découpée en zones de 1 à 5 cases.</li><li>Une zone de n cases contient chacun des chiffres de 1 à n, une seule fois.</li><li>Deux cases voisines, même en diagonale, ne portent jamais le même chiffre.</li></ul><p>Mode Notes : notez les chiffres possibles d’une case. Un chiffre posé efface les notes devenues impossibles autour de lui et dans sa zone.</p><p>Mode Hypothèse : les chiffres posés s’affichent en orange et en italique, sans toucher aux notes. « Tout retirer » les efface d’un coup si l’essai mène à une impossibilité, « Garder » les valide.</p><p>Niveaux : de facile à difficile, la grille se résout par la seule logique. En expert, elle demande au plus un niveau d’hypothèse : un essai dont on déroule les conséquences jusqu’à une impossibilité, jamais d’essai dans l’essai.</p>`,
  glyph:`<rect x="6" y="6" width="36" height="36" rx="6" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 6v18H6M24 24h18M24 24v18" stroke="#fff" stroke-width="3" fill="none"/><text x="15" y="20" font-size="11" ${T}>1</text><text x="33" y="20" font-size="11" ${T} fill-opacity=".7">2</text><text x="15" y="38" font-size="11" ${T} fill-opacity=".7">3</text><text x="33" y="38" font-size="11" ${T}>1</text>`,
  label:sq(TECT_SZ),setup,art:artTect,explain:tectExplain,
  gen:d=>genTect(TECT_SZ[d],TECT_KEEP[d],TECT_HYP[d]),bad:tectBad,
  cellMax:(S,c)=>S.p.regs[S.p.reg[c]].length,peers:(S,c)=>new Set([...CT.nb(S.p.n).a[c],...S.p.regs[S.p.reg[c]]]),zone:(S,c)=>new Set(S.p.regs[S.p.reg[c]])
};

/* ================= Sudoku ================= */
const BOX9=range(81).map(c=>(c/27|0)*3+((c%9)/3|0));
const UNITS9=[...range(9).map(r=>range(9).map(k=>r*9+k)),...range(9).map(k=>range(9).map(r=>r*9+k)),...range(9).map(b=>range(81).filter(c=>BOX9[c]===b))];
const PEER9=range(81).map(c=>[...new Set(UNITS9.filter(u=>u.includes(c)).flat())].filter(x=>x!==c));
function sudoSolve(g,limit,maxNodes,rand){
  const v=Int8Array.from(g),R=new Int32Array(9),C=new Int32Array(9),B=new Int32Array(9);
  for(let c=0;c<81;c++)if(v[c]){
    const b=1<<v[c],r=c/9|0,k=c%9,x=BOX9[c];
    if((R[r]|C[k]|B[x])&b)return{count:0,sol:null,aborted:false};
    R[r]|=b;C[k]|=b;B[x]|=b;
  }
  let count=0,nodes=0,sol=null,aborted=false;
  const rec=()=>{
    if(++nodes>maxNodes){aborted=true;return true}
    let best=-1,bm=0,bc=10;
    for(let c=0;c<81;c++){
      if(v[c])continue;
      const m=0x3fe&~(R[c/9|0]|C[c%9]|B[BOX9[c]]);
      if(!m)return false;
      const k=pop(m);
      if(k<bc){bc=k;best=c;bm=m;if(k===1)break}
    }
    if(best<0){count++;if(!sol)sol=Array.from(v);return count>=limit}
    const ds=[];for(let d=1;d<=9;d++)if(bm&(1<<d))ds.push(d);
    if(rand)shuffle(ds);
    const r=best/9|0,k=best%9,x=BOX9[best];
    for(const d of ds){
      const b=1<<d;v[best]=d;R[r]|=b;C[k]|=b;B[x]|=b;
      const s=rec();
      v[best]=0;R[r]&=~b;C[k]&=~b;B[x]&=~b;
      if(s)return true;
    }
    return false;
  };
  rec();
  return{count,sol,aborted};
}
/* vrai si la grille se résout avec les seuls « singletons » (case à un seul candidat, chiffre à une seule place) */
function sudoSingles(g){
  const v=Array.from(g),cand=new Int32Array(81);
  for(;;){
    let prog=false,empty=0;
    for(let c=0;c<81;c++){
      if(v[c])continue;
      let m=0x3fe;for(const x of PEER9[c])if(v[x])m&=~(1<<v[x]);
      if(!m)return false;
      empty++;cand[c]=m;
      if(!(m&(m-1))){v[c]=31-Math.clz32(m);prog=true}
    }
    if(!empty)return true;
    if(prog)continue;
    for(const u of UNITS9)for(let d=1;d<=9;d++){
      let cnt=0,at=-1;
      for(const c of u){if(v[c]===d){cnt=-1;break}if(!v[c]&&cand[c]&(1<<d)){cnt++;at=c}}
      if(cnt===1){v[at]=d;prog=true}
    }
    if(!prog)return false;
  }
}
const SUDO_CLUES={facile:[38,true],moyen:[30,true],difficile:[26,false],expert:[0,false]};
function genSudoku(diff){
  const [target,logic]=SUDO_CLUES[diff];
  for(let at=0;at<10;at++){
    const f=sudoSolve(new Array(81).fill(0),1,200000,true);if(!f.sol)continue;
    const sol=f.sol,g=sol.slice(),t0=Date.now();let given=81;
    for(const c of shuffle(range(81))){
      if(given<=target||Date.now()-t0>3000)break;
      const v=g[c];g[c]=0;
      let ok;
      if(logic)ok=sudoSingles(g);
      else{const r=sudoSolve(g,2,60000,false);ok=r.count===1&&!r.aborted}
      if(ok)given--;else g[c]=v;
    }
    return{n:9,reg:BOX9.slice(),col:BOX9.map(b=>b%2),sol,giv:g};
  }
  return null;
}
function artSudoku(){
  const f=sudoSolve(new Array(81).fill(0),1,50000,true);if(!f.sol)return'';
  const cs=30,W=270;let s='',g='',G='';
  for(let c=0;c<81;c++){const r=c/9|0,k=c%9;if(Math.random()<.5)s+=`<text x="${k*cs+cs/2}" y="${r*cs+cs/2+6.5}" text-anchor="middle" fill-opacity="${Math.random()<.65?1:.5}">${f.sol[c]}</text>`}
  for(let i=1;i<9;i++){const p=`M${i*cs} 0V${W}M0 ${i*cs}H${W}`;if(i%3)g+=p;else G+=p}
  return ART('translate(112 22) rotate(-6)',`<rect width="${W}" height="${W}" fill="#fff" fill-opacity=".07"/><g fill="#fff" font-family="Outfit,system-ui,sans-serif" font-weight="600" font-size="18">${s}</g><path d="${g}" stroke="#fff" stroke-opacity=".2" fill="none"/><path d="${G}" stroke="#fff" stroke-width="2.5" fill="none"/><rect width="${W}" height="${W}" rx="5" stroke="#fff" stroke-width="3" fill="none"/>`);
}
/* aide graduée (exemple de référence pour explain) : erreurs, puis chiffre à une seule place dans un bloc,
   case à un seul candidat, chiffre à une seule place dans une ligne ou une colonne, sinon piste par les notes */
function sudoExplain(S){
  const {sol,giv}=S.p,vals=CT.digVals(S);
  const wrong=range(81).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  const cand=range(81).map(c=>{if(vals[c])return 0;let m=0x3fe;for(const x of PEER9[c])if(vals[x])m&=~(1<<vals[x]);return m});
  const uName=i=>i<9?`la <b>ligne ${i+1}</b>`:i<18?`la <b>colonne ${i-8}</b>`:'le <b>bloc</b> en surbrillance';
  const digits=m=>range(9).map(i=>i+1).filter(d=>m&(1<<d));
  const hidden=ui=>{
    const u=UNITS9[ui];
    for(let d=1;d<=9;d++){
      if(u.some(c=>vals[c]===d))continue;
      const places=u.filter(c=>cand[c]&(1<<d));
      if(places.length!==1)continue;
      const c=places[0],empty=u.filter(x=>!vals[x]&&x!==c);
      const seen=range(81).filter(x=>vals[x]===d&&empty.some(e=>PEER9[e].includes(x)));
      return{steps:[
        {text:`Dans ${uName(ui)}, un chiffre n’a plus qu’une place possible.`,zone:u},
        {text:`C’est le <b>${d}</b>. Les ${d} cerclés « voient » toutes les autres cases vides de cette zone.`,zone:u,focus:seen},
        {text:`Il ne reste que cette case pour le ${d}.`,zone:u,focus:[c]}
      ],apply:S=>CT.digitPut(S,c)};
    }
    return null;
  };
  for(let b=0;b<9;b++){const h=hidden(18+b);if(h)return h}
  for(let c=0;c<81;c++)if(cand[c]&&pop(cand[c])===1){
    const box=UNITS9[18+BOX9[c]];
    return{steps:[
      {text:'Une case de ce bloc n’a plus qu’un seul chiffre possible.',zone:box},
      {text:'Cette case : sa ligne, sa colonne et son bloc contiennent déjà huit chiffres différents. Lequel manque ?',zone:PEER9[c],focus:[c]}
    ],apply:S=>CT.digitPut(S,c)};
  }
  for(let ui=0;ui<18;ui++){const h=hidden(ui);if(h)return h}
  let best=-1;for(let c=0;c<81;c++)if(cand[c]&&(best<0||pop(cand[c])<pop(cand[best])))best=c;
  if(best<0)return null;
  const box=UNITS9[18+BOX9[best]];
  return{steps:[
    {text:'Pas de déduction simple ici. Notez les candidats de ce bloc (mode Notes) : deux chiffres enfermés dans deux cases interdisent ces chiffres ailleurs dans la zone.',zone:box},
    {text:`Cette case n’a que ${pop(cand[best])} possibilités : ${digits(cand[best]).join(', ')}.`,zone:box,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}
const sudoku={
  name:'Sudoku',alias:'Classique',fam:'grilles',ord:3,pal:'brick',kind:'digit',max:9,fullAt:9,
  rule:'Les chiffres de 1 à 9, une seule fois par ligne, par colonne et par bloc de 3 × 3.',
  rules:`<ul><li>La grille de 9 × 9 est divisée en neuf blocs de 3 × 3.</li><li>Chaque ligne, chaque colonne et chaque bloc contient les chiffres de 1 à 9, une seule fois.</li></ul><p>Mode Notes : notez les chiffres possibles d’une case. Un chiffre posé efface les notes devenues impossibles dans sa ligne, sa colonne et son bloc. Sur le pavé, un chiffre déjà posé neuf fois pâlit.</p><p>Mode Hypothèse : les chiffres posés s’affichent en orange et en italique, sans toucher aux notes. « Tout retirer » les efface d’un coup, « Garder » les valide.</p>`,
  glyph:`<rect x="6" y="6" width="36" height="36" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M18 6v36M30 6v36M6 18h36M6 30h36" stroke="#fff" stroke-opacity=".55" stroke-width="2"/><text x="12" y="16" font-size="9" ${T}>5</text><text x="24" y="28" font-size="9" ${T}>3</text><text x="36" y="40" font-size="9" ${T}>9</text><text x="36" y="16" font-size="9" ${T} fill-opacity=".6">1</text>`,
  label:()=>'9 × 9',setup,art:artSudoku,
  gen:genSudoku,explain:sudoExplain,bad:(S,vals)=>{const bad=new Set();for(let c=0;c<81;c++){const v=vals[c];if(v&&PEER9[c].some(x=>vals[x]===v))bad.add(c)}return bad},
  cellMax:()=>9,peers:(S,c)=>PEER9[c],zone:(S,c)=>new Set(PEER9[c])
};

/* ================= Binairo (1 = rond plein, 2 = rond vide) ================= */
const BLC={};
function binLines(n){if(BLC[n])return BLC[n];return BLC[n]=[...range(n).map(r=>range(n).map(k=>r*n+k)),...range(n).map(k=>range(n).map(r=>r*n+k))]}
function binProp(n,v,lines){
  const h=n/2;
  for(let ch=true;ch;){
    ch=false;
    for(const L of lines){
      for(let i=0;i+2<n;i++){
        const a=v[L[i]],b=v[L[i+1]],c=v[L[i+2]];
        if(a&&a===b&&b===c)return false;
        if(a&&a===b&&!c){v[L[i+2]]=3-a;ch=true}
        else if(b&&b===c&&!a){v[L[i]]=3-b;ch=true}
        else if(a&&a===c&&!b){v[L[i+1]]=3-a;ch=true}
      }
      let c1=0,c2=0;for(const x of L){if(v[x]===1)c1++;else if(v[x]===2)c2++}
      if(c1>h||c2>h)return false;
      if(c1+c2<n&&(c1===h||c2===h)){const f=c1===h?2:1;for(const x of L)if(!v[x])v[x]=f;ch=true}
    }
  }
  for(let s=0;s<2;s++){
    const seen=new Set();
    for(let i=0;i<n;i++){
      let key='';for(const x of lines[s*n+i]){if(!v[x]){key=null;break}key+=v[x]}
      if(key===null)continue;
      if(seen.has(key))return false;
      seen.add(key);
    }
  }
  return true;
}
function binSolve(n,g,limit,maxNodes,rand){
  const lines=binLines(n);let count=0,nodes=0,sol=null,aborted=false;
  const rec=v=>{
    if(++nodes>maxNodes){aborted=true;return true}
    if(!binProp(n,v,lines))return false;
    const c=v.indexOf(0);
    if(c<0){count++;if(!sol)sol=Array.from(v);return count>=limit}
    for(const x of rand&&Math.random()<.5?[2,1]:[1,2]){const w=v.slice();w[c]=x;if(rec(w))return true}
    return false;
  };
  rec(Int8Array.from(g));
  return{count,sol,aborted};
}
function binLogic(n,g){const v=Int8Array.from(g);return binProp(n,v,binLines(n))&&v.indexOf(0)<0}
function genBin(n,diff){
  const N=n*n,logic=diff!=='expert',minKeep=Math.ceil((diff==='facile'?.4:0)*N);
  for(let at=0;at<30;at++){
    const f=binSolve(n,new Array(N).fill(0),1,50000,true);if(!f.sol)continue;
    const sol=f.sol,g=sol.slice(),t0=Date.now();let given=N;
    for(const c of shuffle(range(N))){
      if(given<=minKeep||Date.now()-t0>2500)break;
      const v=g[c];g[c]=0;
      let ok;
      if(logic)ok=binLogic(n,g);
      else{const r=binSolve(n,g,2,20000,false);ok=r.count===1&&!r.aborted}
      if(ok)given--;else g[c]=v;
    }
    return{n,sol,giv:g};
  }
  return null;
}
function binBad(S){
  const {n,giv}=S.p,v=range(n*n).map(c=>giv[c]||S.m[c]),bad=new Set(),h=n/2,lines=binLines(n);
  for(const L of lines){
    for(let i=0;i+2<n;i++){const a=v[L[i]];if(a&&a===v[L[i+1]]&&a===v[L[i+2]]){bad.add(L[i]);bad.add(L[i+1]);bad.add(L[i+2])}}
    for(const x of [1,2]){const cs=L.filter(c=>v[c]===x);if(cs.length>h)cs.forEach(c=>bad.add(c))}
  }
  for(let s=0;s<2;s++){
    const full=lines.slice(s*n,s*n+n).filter(L=>L.every(c=>v[c])),key=L=>L.map(c=>v[c]).join('');
    for(let i=0;i<full.length;i++)for(let j=i+1;j<full.length;j++)if(key(full[i])===key(full[j])){full[i].forEach(c=>bad.add(c));full[j].forEach(c=>bad.add(c))}
  }
  return{bad,v};
}
function renderBin(S){
  const {n,giv}=S.p,{bad,v}=binBad(S);let h='',filled=0;
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n;let cl='cell';
    if(giv[c])cl+=' giv';
    if(v[c]){cl+=' v'+v[c];filled++}
    if(bad.has(c))cl+=' bad';
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${v[c]?'<i></i>':''}</div>`;
  }
  CT.board.className='bin'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${filled}/${n*n} cases`);
}
function artBin(){
  const n=8,f=binSolve(n,new Array(n*n).fill(0),1,20000,true);if(!f.sol)return'';
  const cs=34;let s='';
  for(let c=0;c<n*n;c++){
    const x=(c%n)*cs,y=(c/n|0)*cs,cx=x+cs/2,cy=y+cs/2;
    s+=`<rect x="${x+2}" y="${y+2}" width="${cs-4}" height="${cs-4}" rx="8" fill="#fff" fill-opacity=".08"/>`;
    if(Math.random()<.62)s+=f.sol[c]===1?`<circle cx="${cx}" cy="${cy}" r="10.5" fill="#fff" fill-opacity=".92"/>`:`<circle cx="${cx}" cy="${cy}" r="9" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".92"/>`;
  }
  return ART('translate(108 16) rotate(5)',s);
}
/* aide graduée : erreurs, deux identiques côte à côte, deux identiques autour d'une case libre, moitié atteinte,
   ligne presque pleine qui en copierait une autre, hypothèse qui mène à une impossibilité, sinon case de la solution */
const BNAME=['','rond plein','rond vide'],BNAMES=['','ronds pleins','ronds vides'];
function binExplain(S){
  const {n,sol,giv}=S.p,N=n*n,h=n/2,lines=binLines(n);
  const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  const v=range(N).map(c=>giv[c]||S.m[c]);
  const trio=(li,pair,t,a,gap)=>{
    const L=lines[li],nm=lineName(li,n);
    return{steps:[
      {text:`Dans la <b>${nm}</b>, deux ronds identiques ${gap?'encadrent une case libre':'sont côte à côte'}. Jamais trois identiques à la suite.`,zone:L},
      {text:gap?`Ces deux ${BNAMES[a]} encadrent une case : un troisième au milieu ferait trois à la suite.`:`Ces deux ${BNAMES[a]} se suivent : les cases juste avant et juste après ne peuvent pas en recevoir un troisième.`,zone:L,focus:pair},
      {text:`Cette case reçoit donc un <b>${BNAME[3-a]}</b>.`,zone:L,focus:[t]}
    ],apply:S=>CT.markPut(S,t)};
  };
  /* 1. deux identiques côte à côte, puis 2. identiques de part et d'autre d'une case libre */
  for(const gap of [false,true])for(let li=0;li<2*n;li++){
    const L=lines[li];
    for(let i=0;i+1<n;i++){
      const a=v[L[i]];if(!a)continue;
      if(!gap&&v[L[i+1]]===a){
        for(const j of [i-1,i+2])if(j>=0&&j<n&&!v[L[j]]&&sol[L[j]]===3-a)return trio(li,[L[i],L[i+1]],L[j],a,false);
      }
      if(gap&&i+2<n&&v[L[i+2]]===a&&!v[L[i+1]]&&sol[L[i+1]]===3-a)return trio(li,[L[i],L[i+2]],L[i+1],a,true);
    }
  }
  /* 3. ligne ou colonne qui a déjà sa moitié d'une sorte */
  for(let li=0;li<2*n;li++){
    const L=lines[li],e=L.filter(c=>!v[c]);if(!e.length)continue;
    for(const x of [1,2]){
      if(L.filter(c=>v[c]===x).length!==h||!e.every(c=>sol[c]===3-x))continue;
      return{steps:[
        {text:`Comptez les ronds de la <b>${lineName(li,n)}</b> : il y faut autant de ronds pleins que de ronds vides.`,zone:L},
        {text:`Elle a déjà ses ${h} ${BNAMES[x]} : ses cases libres reçoivent des ${BNAMES[3-x]}.`,zone:L,focus:e}
      ],apply:S=>putSol(S,e)};
    }
  }
  /* 4. ligne presque pleine qui serait identique à une ligne complète */
  for(let li=0;li<2*n;li++){
    const L=lines[li],e=range(n).filter(j=>!v[L[j]]);
    if(e.length!==2)continue;
    const base=li<n?0:n;
    for(let mi=base;mi<base+n;mi++){
      const M=lines[mi];
      if(mi===li||M.some(c=>!v[c])||v[M[e[0]]]===v[M[e[1]]])continue;
      if(!range(n).every(j=>!v[L[j]]||v[L[j]]===v[M[j]]))continue;
      if(!e.every(j=>sol[L[j]]===3-v[M[j]]))continue;
      const t=e.map(j=>L[j]),kind=li<n?'lignes':'colonnes';
      return{steps:[
        {text:`La <b>${lineName(li,n)}</b> n’a plus que deux cases libres. Deux ${kind} ne sont jamais identiques : comparez-la aux ${kind} déjà pleines.`,zone:L},
        {text:`Remplie comme la ${lineName(mi,n)}, elle lui serait identique. Ses deux cases libres prennent donc l’ordre inverse.`,zone:[...L,...M],focus:t}
      ],apply:S=>putSol(S,t)};
    }
  }
  /* 5. hypothèse : l'autre sorte mène, par les règles, à une impossibilité */
  for(let c=0;c<N;c++){
    if(v[c])continue;
    const w=Int8Array.from(v);w[c]=3-sol[c];
    if(binProp(n,w,lines))continue;
    const r=c/n|0,row=lines[r];
    return{steps:[
      {text:`Pas de règle directe ici. Faites une hypothèse dans la <b>ligne ${r+1}</b> et suivez ses conséquences.`,zone:row},
      {text:`Supposez un ${BNAME[3-sol[c]]} dans cette case, puis appliquez les règles : vous aboutirez à une impossibilité (trois identiques à la suite, trop de ronds d’une sorte, ou deux lignes ou deux colonnes identiques).`,zone:row,focus:[c]}
    ],apply:S=>CT.markPut(S,c)};
  }
  /* dernier recours : une case de la solution */
  const e=range(N).filter(c=>!v[c]);if(!e.length)return null;
  const c=e[0],r=c/n|0,row=lines[r];
  return{steps:[
    {text:`Pas de déduction simple ici. Regardez la <b>ligne ${r+1}</b> : comptez ce qu’il lui manque de chaque sorte.`,zone:row},
    {text:`Dans la solution, cette case est un ${BNAME[sol[c]]}.`,zone:row,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}
const BIN_SZ={facile:6,moyen:8,difficile:10,expert:12};
const binairo={
  name:'Binairo',alias:'Takuzu',fam:'grilles',ord:4,pal:'ochre',kind:'cycle',
  rule:'Autant de ronds pleins que de ronds vides dans chaque ligne et chaque colonne, jamais trois identiques à la suite.',
  rules:`<ul><li>Remplissez la grille de ronds pleins et de ronds vides.</li><li>Chaque ligne et chaque colonne contient autant de ronds pleins que de ronds vides.</li><li>Jamais plus de deux ronds identiques côte à côte, en ligne comme en colonne.</li><li>Deux lignes ne sont jamais identiques, deux colonnes non plus.</li></ul><p>Touchez une case pour y poser un rond plein, une deuxième fois pour un rond vide, une troisième fois pour la vider. Les ronds foncés sur fond gris sont donnés.</p>`,
  glyph:`<circle cx="15" cy="15" r="8" fill="#fff"/><circle cx="33" cy="15" r="6.5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="15" cy="33" r="6.5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="33" cy="33" r="8" fill="#fff"/>`,
  label:sq(BIN_SZ),setup,art:artBin,explain:binExplain,
  gen:d=>genBin(BIN_SZ[d],d),render:renderBin,
  won:S=>{const {bad,v}=binBad(S);return v.every(Boolean)&&!bad.size},
  hint:S=>{
    const {sol,giv}=S.p,N=sol.length;
    const wrong=range(N).filter(i=>!giv[i]&&S.m[i]&&S.m[i]!==sol[i]),empty=range(N).filter(i=>!giv[i]&&!S.m[i]);
    const pk=wrong.length?wrong:empty;if(!pk.length)return -1;
    const c=pk[Math.random()*pk.length|0];
    CT.pushHist([[c,S.m[c]]]);S.m[c]=sol[c];
    return c;
  }
};

/* ================= Bataille d'étoiles ================= */
const STARS={facile:[6,1],moyen:[8,1],difficile:[9,2],expert:[10,2]};
const SMC={};
function starMasks(n,k){const key=n+'-'+k;if(SMC[key])return SMC[key];const o=[];for(let m=0;m<1<<n;m++)if(!(m&(m>>1))&&pop(m)===k)o.push(m);return SMC[key]=o}
function rowsToCells(n,rows){return range(n*n).map(c=>rows[c/n|0]>>(c%n)&1)}
function starsSolve(n,k,reg,limit,maxNodes,rand){
  const masks=starMasks(n,k),cc=new Int8Array(n),rc=new Int8Array(n),rows=new Int32Array(n),sols=[];
  const rem=new Int16Array((n+1)*n);
  if(reg)for(let r=n-1;r>=0;r--){for(let R=0;R<n;R++)rem[r*n+R]=rem[(r+1)*n+R];for(let j=0;j<n;j++)rem[r*n+reg[r*n+j]]++}
  let nodes=0,aborted=false;
  const rec=(r,prev)=>{
    if(++nodes>maxNodes){aborted=true;return true}
    if(r===n){sols.push(Array.from(rows));return sols.length>=limit}
    const block=prev|(prev<<1)|(prev>>1),cap=(n-r)>>1;
    for(const m of rand?shuffle(masks.slice()):masks){
      if(m&block)continue;
      let ok=true,j=0;
      for(;j<n;j++)if(m>>j&1){
        const R=reg?reg[r*n+j]:0;
        if(cc[j]>=k||(reg&&rc[R]>=k)){ok=false;break}
        cc[j]++;if(reg)rc[R]++;
      }
      if(ok){
        for(let i=0;i<n&&ok;i++)if(cc[i]+cap<k)ok=false;
        if(ok&&reg)for(let R=0;R<n&&ok;R++)if(k-rc[R]>rem[(r+1)*n+R])ok=false;
        if(ok){rows[r]=m;if(rec(r+1,m))return true}
      }
      for(let i=0;i<j;i++)if(m>>i&1){cc[i]--;if(reg)rc[reg[r*n+i]]--}
    }
    return false;
  };
  rec(0,0);
  return{sols,aborted};
}
function starsRegions(n,k,sol){
  const O=CT.nb(n).o,N=n*n,reg=new Array(N).fill(-1),stars=shuffle(range(N).filter(c=>sol[c])),groups=[];
  if(k===1)stars.forEach(s=>groups.push([s]));
  else{
    const left=new Set(stars);
    for(const s of stars){
      if(!left.has(s))continue;
      left.delete(s);
      let best=-1,bd=1e9;
      for(const t of left){const d=Math.abs((s/n|0)-(t/n|0))+Math.abs(s%n-t%n)+Math.random()*1.5;if(d<bd){bd=d;best=t}}
      if(best<0)return null;
      left.delete(best);groups.push([s,best]);
    }
  }
  groups.forEach((g,id)=>g.forEach(c=>reg[c]=id));
  for(let id=0;id<groups.length;id++){
    const g=groups[id];if(g.length<2)continue;
    const [a,b]=g,prev=new Int32Array(N).fill(-1),q=[a];prev[a]=a;let found=false;
    for(let i=0;i<q.length&&!found;i++){
      const x=q[i];
      for(const y of shuffle(O[x].slice())){
        if(prev[y]>=0)continue;
        if(y===b){prev[y]=x;found=true;break}
        if(reg[y]!==-1)continue;
        prev[y]=x;q.push(y);
      }
    }
    if(!found)return null;
    for(let y=prev[b];y!==a;y=prev[y])reg[y]=id;
  }
  let free=reg.filter(x=>x<0).length;
  while(free>0){
    const fr=[];
    for(let c=0;c<N;c++)if(reg[c]<0)for(const y of O[c])if(reg[y]>=0)fr.push([c,reg[y]]);
    if(!fr.length)return null;
    const [c,id]=fr[Math.random()*fr.length|0];reg[c]=id;free--;
  }
  return reg;
}
function genStars(diff){
  const [n,k]=STARS[diff],N=n*n,t0=Date.now();
  const build=(reg,sol)=>({n,k,reg:reg.slice(),col:CT.colorRegions(n,reg,CT.regsOf(reg)),sol});
  let fallback=null;
  for(let at=0;at<300;at++){
    const f=starsSolve(n,k,null,1,20000,true);if(!f.sols.length)continue;
    const sol=rowsToCells(n,f.sols[0]),reg=starsRegions(n,k,sol);if(!reg)continue;
    for(let it=0;it<400;it++){
      const r=starsSolve(n,k,reg,2,120000,false);
      if(!fallback)fallback=build(reg,sol);
      if(r.aborted)break;
      if(r.sols.length===1)return build(reg,sol);
      const alt=r.sols.map(x=>rowsToCells(n,x)).find(s=>s.some((v,c)=>v!==sol[c]));
      if(!alt)break;
      let moved=false;
      for(const c of shuffle(range(N).filter(c=>alt[c]&&!sol[c]))){
        const R=reg[c],others=shuffle(CT.nb(n).o[c].map(y=>reg[y]).filter(x=>x!==R));
        if(!others.length)continue;
        reg[c]=-2;
        if(!CT.regConnected(n,reg,R)){reg[c]=R;continue}
        reg[c]=others[0];moved=true;break;
      }
      if(!moved||Date.now()-t0>3500)break;
    }
    if(Date.now()-t0>3500)break;
  }
  return fallback;
}
function starsState(S){
  const {n,k,reg}=S.p,m=S.m,A=CT.nb(n).a,rows=new Array(n).fill(0),cols=new Array(n).fill(0),regs=new Array(n).fill(0),bad=new Set();let count=0;
  for(let c=0;c<n*n;c++)if(m[c]===1){count++;rows[c/n|0]++;cols[c%n]++;regs[reg[c]]++}
  for(let c=0;c<n*n;c++)if(m[c]===1&&(A[c].some(x=>m[x]===1)||rows[c/n|0]>k||cols[c%n]>k||regs[reg[c]]>k))bad.add(c);
  return{bad,count,rows,cols,regs};
}
function renderStars(S){
  const {n,k,reg,col}=S.p,N=n*n,m=S.m,st=starsState(S);let h='';
  for(let c=0;c<N;c++){
    const r=c/n|0,kk=c%n;let cl='cell t'+col[reg[c]],inner='';
    if(m[c]===1){cl+=' star';inner=pic('i-star')}
    else if(m[c]===2){cl+=' dot';inner='<i></i>'}
    if(st.bad.has(c))cl+=' bad';
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${r+kk}">${inner}</div>`;
  }
  h+=CT.regSvg(n,reg);
  CT.board.className='tect etoiles'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${k} ★ par zone · ${st.count}/${k*n}`);
}
function artStars(){
  const n=6,f=starsSolve(n,1,null,1,20000,true);if(!f.sols.length)return'';
  const sol=rowsToCells(n,f.sols[0]),reg=starsRegions(n,1,sol);if(!reg)return'';
  const col=CT.colorRegions(n,reg,CT.regsOf(reg)),cs=42,W=n*cs,op=[.05,.11,.17,.23,.29];let s='',d='',g='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n,x=k*cs,y=r*cs;
    s+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" fill="#fff" fill-opacity="${op[col[reg[c]]]}"/>`;
    if(sol[c]&&c%4)s+=`<use href="#i-star" x="${x+7}" y="${y+7}" width="${cs-14}" height="${cs-14}"/>`;
    else if(!sol[c]&&(c*5)%7===0)s+=`<circle cx="${x+cs/2}" cy="${y+cs/2}" r="3" fill="#fff" fill-opacity=".5"/>`;
    if(k<n-1&&reg[c]!==reg[c+1])d+=`M${x+cs} ${y}V${y+cs}`;
    if(r<n-1&&reg[c]!==reg[c+n])d+=`M${x} ${y+cs}H${x+cs}`;
  }
  for(let i=1;i<n;i++)g+=`M${i*cs} 0V${W}M0 ${i*cs}H${W}`;
  return ART('translate(160 26) rotate(-5)',`${s}<path d="${g}" stroke="#fff" stroke-opacity=".18" fill="none"/><path d="${d}" stroke="#fff" stroke-width="3" stroke-linecap="square" fill="none"/><rect width="${W}" height="${W}" rx="6" stroke="#fff" stroke-width="3" fill="none"/>`,'--gold:#f6c453;--gold2:#d9a12a');
}
/* aide graduée : erreurs, cases autour d'une étoile, ligne / colonne / zone qui a ses étoiles, unité dont les cases libres
   suffisent tout juste, zone enfermée dans une ligne ou une colonne (et l'inverse), hypothèse qui mène à une impossibilité,
   sinon case de la solution */
function starExplain(S){
  const {n,k,reg,sol}=S.p,N=n*n,m=S.m,A=CT.nb(n).a,regs=CT.regsOf(reg).filter(Boolean);
  const wrong=markWrong(S,range(N));
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  const star=c=>m[c]===1,empty=c=>m[c]===0;
  const lineU=[...range(n).map(r=>({cells:CT.rowCells(S,r),nm:`la <b>ligne ${r+1}</b>`})),...range(n).map(j=>({cells:CT.colCells(S,j),nm:`la <b>colonne ${j+1}</b>`}))];
  const zoneU=regs.map(z=>({cells:z,nm:'cette zone'})),units=[...zoneU,...lineU];
  const its=x=>x>1?`ses ${x} étoiles`:'son étoile';
  /* 1. cases qui touchent une étoile */
  for(let s=0;s<N;s++){
    if(!star(s))continue;
    const e=A[s].filter(empty);
    if(!e.length||!markOk(S,e,2))continue;
    const z=[s,...A[s]];
    return{steps:[
      {text:'Deux étoiles ne se touchent jamais, même en diagonale. Regardez autour de cette étoile.',zone:z},
      {text:'Les cases libres qui touchent cette étoile, même par un coin, ne peuvent pas en recevoir : ce sont des points.',zone:z,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  /* 2. ligne, colonne ou zone qui a déjà ses étoiles */
  for(const u of units){
    const e=u.cells.filter(empty);
    if(!e.length||u.cells.filter(star).length!==k||!markOk(S,e,2))continue;
    return{steps:[
      {text:`Regardez ${u.nm} : combien d’étoiles a-t-elle déjà ?`,zone:u.cells},
      {text:`Elle a déjà ${its(k)} : ses autres cases sont des points.`,zone:u.cells,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  /* 3. ligne, colonne ou zone dont les cases libres suffisent tout juste */
  for(const u of units){
    const e=u.cells.filter(empty),miss=k-u.cells.filter(star).length;
    if(miss<=0||e.length!==miss||!markOk(S,e,1))continue;
    return{steps:[
      {text:`Regardez ${u.nm} : comptez ses cases encore libres.`,zone:u.cells},
      {text:`Il lui manque ${miss} ${sw(miss,'étoile','étoiles')} et il reste exactement ${miss} ${sw(miss,'case libre','cases libres')} : ${miss>1?'ce sont des étoiles':'c’est une étoile'}.`,zone:u.cells,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  /* 4. zone dont les cases libres tiennent dans une ligne ou une colonne (passe 0), ligne ou colonne dont les cases libres
     tiennent dans une zone (passe 1) : si l'autre n'attend pas plus d'étoiles, ses autres cases libres sont des points */
  for(const pass of [0,1])for(const z of pass?lineU:zoneU){
    const zm=k-z.cells.filter(star).length,ze=z.cells.filter(empty);
    if(zm<=0||!ze.length)continue;
    for(const l of pass?zoneU:lineU){
      if(!ze.every(c=>l.cells.includes(c)))continue;
      const lm=k-l.cells.filter(star).length,t=l.cells.filter(c=>empty(c)&&!z.cells.includes(c));
      if(lm!==zm||!t.length||!markOk(S,t,2))continue;
      const both=[...new Set([...z.cells,...l.cells])],where=zm>1?`Ses ${zm} étoiles manquantes y seront donc.`:'Son étoile y sera donc.';
      const q=zm>1?'peuvent encore aller ses étoiles manquantes':'peut encore aller son étoile';
      return{steps:[
        {text:`Regardez ${z.nm} : où ${q} ?`,zone:z.cells},
        {text:pass?`Toutes ses cases libres sont dans une même zone. ${where}`:`Toutes ses cases libres sont dans ${l.nm}. ${where}`,zone:both,focus:ze},
        {text:pass?`Or cette zone n’attend plus que ${lm} ${sw(lm,'étoile','étoiles')} : ses cases libres hors de ${z.nm} sont des points.`:`Or ${l.nm} n’attend plus que ${lm} ${sw(lm,'étoile','étoiles')} : ses cases libres hors de cette zone sont des points.`,zone:both,focus:t}
      ],apply:S=>putSol(S,t)};
    }
  }
  /* 5. hypothèse : poser l'autre marque mène, par les règles 1 à 3, à une impossibilité */
  const prop=w=>{
    for(let ch=true;ch;){
      ch=false;
      for(let c=0;c<N;c++)if(w[c]===1)for(const x of A[c]){if(w[x]===1)return false;if(!w[x]){w[x]=2;ch=true}}
      for(const u of units){
        let s=0,e=0;for(const c of u.cells){if(w[c]===1)s++;else if(!w[c])e++}
        if(s>k||s+e<k)return false;
        if(e&&s===k){for(const c of u.cells)if(!w[c])w[c]=2;ch=true}
        else if(e&&s+e===k){for(const c of u.cells)if(!w[c])w[c]=1;ch=true}
      }
    }
    return true;
  };
  for(const want of [0,1])for(let c=0;c<N;c++){
    if(!empty(c)||sol[c]!==want)continue;
    const w=Int8Array.from(m);w[c]=want?2:1;
    if(prop(w))continue;
    const r=c/n|0,row=CT.rowCells(S,r);
    return{steps:[
      {text:`Pas de règle directe ici. Faites une hypothèse dans la <b>ligne ${r+1}</b> et suivez ses conséquences.`,zone:row},
      {text:`Supposez ${want?'un point':'une étoile'} dans cette case, puis appliquez les règles : une ligne, une colonne ou une zone ne pourra plus avoir ${its(k)}.`,zone:row,focus:[c]}
    ],apply:S=>CT.markPut(S,c)};
  }
  /* dernier recours : une case de la solution */
  const miss=range(N).filter(c=>sol[c]&&m[c]!==1),rest=miss.length?miss:range(N).filter(empty);
  if(!rest.length)return null;
  const c=rest[0],z=regs.find(x=>x.includes(c))||[c];
  return{steps:[
    {text:'Pas de déduction simple ici. Cherchez deux zones dont les cases libres tiennent dans deux lignes (ou deux colonnes) : elles y prennent toutes les étoiles, et le reste de ces lignes est fait de points.',zone:z},
    {text:`Dans la solution, cette case ${sol[c]?'porte une étoile':'est un point'}.`,zone:z,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}
const etoiles={
  name:'Bataille d’étoiles',alias:'Star Battle',fam:'grilles',ord:5,pal:'plum',kind:'mark',pens:[['i-star','Étoile'],['i-dot','Point']],
  rule:'Autant d’étoiles dans chaque ligne, chaque colonne et chaque zone. Elles ne se touchent jamais, même en diagonale.',
  rules:`<ul><li>La grille est découpée en autant de zones qu’elle a de lignes.</li><li>Chaque ligne, chaque colonne et chaque zone contient le même nombre d’étoiles : une en facile et en moyen, deux en difficile et en expert.</li><li>Deux étoiles ne se touchent jamais, pas même en diagonale.</li></ul><p>Outil Point : marquez les cases sans étoile, en glissant le doigt pour aller plus vite.</p>`,
  glyph:`<path d="M24 5l5.6 12 13 1.4-9.8 8.8 2.8 12.8L24 33.6 12.4 40l2.8-12.8-9.8-8.8 13-1.4z" fill="#fff"/>`,
  label:d=>`${STARS[d][0]} × ${STARS[d][0]} · ${STARS[d][1]} étoile${STARS[d][1]>1?'s':''}`,setup,art:artStars,explain:starExplain,
  gen:genStars,render:renderStars,
  won:S=>{const k=S.p.k,st=starsState(S);return !st.bad.size&&[...st.rows,...st.cols,...st.regs].every(x=>x===k)},
  finish:S=>{S.m=S.m.map(v=>v===1?1:0)}
};

/* ================= Bataille navale ================= */
const NAV={
  facile:{n:6,fleet:[3,2,2,1,1,1],extra:.1},
  moyen:{n:8,fleet:[4,3,2,2,1,1,1],extra:.05},
  difficile:{n:10,fleet:[4,3,3,2,2,2,1,1,1,1],extra:.02},
  expert:{n:12,fleet:[5,4,3,3,2,2,2,1,1,1,1],extra:0}
};
const PO=1,PL=2,PR=3,PT=4,PB=5,PM=6,WAT=7; /* morceaux : seul, bout gauche, bout droit, bout haut, bout bas, milieu ; eau */
const SHP={0:'<rect x="5" y="5" width="14" height="14" rx="4.5"/>',1:'<circle cx="12" cy="12" r="8.5"/>',2:'<path d="M24 3.5H12a8.5 8.5 0 0 0 0 17H24z"/>',3:'<path d="M0 3.5H12a8.5 8.5 0 0 1 0 17H0z"/>',4:'<path d="M3.5 24V12a8.5 8.5 0 0 1 17 0V24z"/>',5:'<path d="M3.5 0V12a8.5 8.5 0 0 0 17 0V0z"/>',6:'<rect x="3.5" y="3.5" width="17" height="17" rx="2"/>'};
const shipSvg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SHP[x]}</svg>`;
const NPC={};
function navPlac(n,s){
  const key=n+'-'+s;if(NPC[key])return NPC[key];
  const A=CT.nb(n).a,o=[];
  for(let r=0;r<n;r++)for(let k=0;k<n;k++){
    if(s===1){o.push({cells:[r*n+k],pc:[PO]});continue}
    if(k+s<=n)o.push({cells:range(s).map(i=>r*n+k+i),pc:range(s).map(i=>i===0?PL:i===s-1?PR:PM)});
    if(r+s<=n)o.push({cells:range(s).map(i=>(r+i)*n+k),pc:range(s).map(i=>i===0?PT:i===s-1?PB:PM)});
  }
  for(const p of o){const own=new Set(p.cells),halo=new Set();for(const c of p.cells)for(const y of A[c])if(!own.has(y))halo.add(y);p.halo=[...halo]}
  return NPC[key]=o;
}
function navRandom(n,fleet){
  const N=n*n,blk=new Uint8Array(N),sol=new Uint8Array(N),pc=new Uint8Array(N);
  for(const s of fleet.slice().sort((a,b)=>b-a)){
    const ok=navPlac(n,s).filter(p=>p.cells.every(c=>!blk[c]));
    if(!ok.length)return null;
    const p=ok[Math.random()*ok.length|0];
    p.cells.forEach((c,i)=>{sol[c]=1;pc[c]=p.pc[i];blk[c]=1});p.halo.forEach(y=>blk[y]=1);
  }
  return{sol:Array.from(sol),pc:Array.from(pc)};
}
function navSolve(n,fleet,rowT,colT,giv,limit,maxNodes){
  const N=n*n,occ=new Uint8Array(N),blk=new Int16Array(N),ru=new Int16Array(n),cu=new Int16Array(n);
  const ships=fleet.slice().sort((a,b)=>b-a),L=ships.length,gShip=range(N).filter(c=>giv[c]&&giv[c]!==WAT),sols=[];
  let nodes=0,aborted=false;
  const fits=p=>{
    for(let i=0;i<p.cells.length;i++){const c=p.cells[i],g=giv[c];if(blk[c]||g===WAT||(g&&g!==p.pc[i]))return false}
    for(const y of p.halo){const g=giv[y];if(g&&g!==WAT)return false}
    return true;
  };
  const put=(p,d)=>{for(const c of p.cells){occ[c]+=d;ru[c/n|0]+=d;cu[c%n]+=d;blk[c]+=d}for(const y of p.halo)blk[y]+=d};
  const feasible=()=>{
    for(const c of gShip)if(!occ[c]&&blk[c])return false;
    for(let r=0;r<n;r++){const d=rowT[r]-ru[r];if(!d)continue;let f=0;for(let k=0;k<n;k++){const c=r*n+k;if(!blk[c]&&cu[k]<colT[k]&&giv[c]!==WAT)f++}if(f<d)return false}
    for(let k=0;k<n;k++){const d=colT[k]-cu[k];if(!d)continue;let f=0;for(let r=0;r<n;r++){const c=r*n+k;if(!blk[c]&&ru[r]<rowT[r]&&giv[c]!==WAT)f++}if(f<d)return false}
    return true;
  };
  const rec=(i,from)=>{
    if(++nodes>maxNodes){aborted=true;return true}
    if(i===L){
      for(const c of gShip)if(!occ[c])return false;
      sols.push(Array.from(occ));return sols.length>=limit;
    }
    const s=ships[i],P=navPlac(n,s);
    for(let j=from;j<P.length;j++){
      const p=P[j];if(!fits(p))continue;
      put(p,1);
      let ok=true;
      for(const c of p.cells){const r=c/n|0,k=c%n;if(ru[r]>rowT[r]||cu[k]>colT[k]){ok=false;break}}
      if(ok&&feasible()&&rec(i+1,i+1<L&&ships[i+1]===s?j+1:0))return true;
      put(p,-1);
    }
    return false;
  };
  rec(0,0);
  return{count:sols.length,sols,aborted};
}
function genNav(diff){
  const {n,fleet,extra}=NAV[diff],N=n*n,t0=Date.now();let fallback=null;
  for(let at=0;at<200;at++){
    const pl=navRandom(n,fleet);if(!pl)continue;
    const {sol,pc}=pl,giv=new Array(N).fill(0),reveal=c=>{giv[c]=sol[c]?pc[c]:WAT};
    const rowT=range(n).map(r=>range(n).reduce((a,k)=>a+sol[r*n+k],0)),colT=range(n).map(k=>range(n).reduce((a,r)=>a+sol[r*n+k],0));
    let uniq=false;
    for(let it=0;it<60;it++){
      const r=navSolve(n,fleet,rowT,colT,giv,2,150000);
      if(!r.aborted&&r.count===1){uniq=true;break}
      const alt=r.aborted?null:r.sols.find(s=>s.some((v,c)=>v!==sol[c]));
      let pool=alt?range(N).filter(c=>!giv[c]&&alt[c]!==sol[c]):range(N).filter(c=>!giv[c]&&sol[c]);
      if(!pool.length)pool=range(N).filter(c=>!giv[c]);
      if(!pool.length)break;
      reveal(pool[Math.random()*pool.length|0]);
      if(Date.now()-t0>4000)break;
    }
    let x=Math.round(N*extra);
    for(const c of shuffle(range(N).filter(c=>!giv[c]))){if(x<=0)break;reveal(c);x--}
    const p={n,fleet:fleet.slice(),rowT,colT,giv,sol};
    if(uniq)return p;
    if(!fallback)fallback=p;
    if(Date.now()-t0>4000)break;
  }
  return fallback;
}
function navState(S){
  const {n,giv,rowT,colT,fleet}=S.p,m=S.m,N=n*n,{o:O,a:A}=CT.nb(n);
  const ship=c=>m[c]===1||(giv[c]>0&&giv[c]!==WAT);
  const water=c=>m[c]===2||giv[c]===WAT;
  const bad=new Set(),found={},sizes=[],seen=new Uint8Array(N),max=Math.max(...fleet);let cells=0;
  for(let c=0;c<N;c++){
    if(!ship(c))continue;
    cells++;
    for(const x of A[c])if(!O[c].includes(x)&&ship(x)){bad.add(c);break}
  }
  const shut=(r,k)=>r<0||r>=n||k<0||k>=n||water(r*n+k);
  for(let c=0;c<N;c++){
    if(!ship(c)||seen[c])continue;
    const comp=[c];seen[c]=1;
    for(let i=0;i<comp.length;i++)for(const y of O[comp[i]])if(ship(y)&&!seen[y]){seen[y]=1;comp.push(y)}
    comp.sort((a,b)=>a-b);
    const L=comp.length,r0=comp[0]/n|0,k0=comp[0]%n,hz=comp.every(x=>(x/n|0)===r0),vt=comp.every(x=>x%n===k0);
    sizes.push(L);
    if(!(hz||vt)||L>max){comp.forEach(x=>bad.add(x));continue}
    const e=comp[L-1],r1=e/n|0,k1=e%n;
    let closed;
    if(L===1)closed=shut(r0-1,k0)&&shut(r0+1,k0)&&shut(r0,k0-1)&&shut(r0,k0+1);
    else if(hz)closed=shut(r0,k0-1)&&shut(r0,k1+1);
    else closed=shut(r0-1,k0)&&shut(r1+1,k0);
    if(closed)found[L]=(found[L]||0)+1;
  }
  const ls=(cs,T)=>{let t=0,u=0;for(const c of cs){if(ship(c))t++;else if(!water(c))u++}return t>T||t+u<T?'bad':t===T?'done':''};
  const row=range(n).map(i=>ls(range(n).map(k=>i*n+k),rowT[i]));
  const col=range(n).map(i=>ls(range(n).map(r=>r*n+i),colT[i]));
  return{ship,water,bad,found,sizes,cells,total:rowT.reduce((a,b)=>a+b,0),row,col};
}
function navShape(n,c,ship,isW){
  const r=c/n|0,k=c%n;
  const st=(rr,kk)=>rr<0||rr>=n||kk<0||kk>=n?'W':ship(rr*n+kk)?'S':isW(rr*n+kk)?'W':'U';
  const u=st(r-1,k),d=st(r+1,k),l=st(r,k-1),rt=st(r,k+1);
  if(u==='W'&&d==='W'&&l==='W'&&rt==='W')return PO;
  if((l==='S'&&rt==='S')||(u==='S'&&d==='S'))return PM;
  if(rt==='S'&&l==='W')return PL;
  if(l==='S'&&rt==='W')return PR;
  if(d==='S'&&u==='W')return PT;
  if(u==='S'&&d==='W')return PB;
  return 0;
}
function fleetInner(S,st){
  const left={...st.found};
  return S.p.fleet.slice().sort((a,b)=>b-a).map(s=>{const got=left[s]>0;if(got)left[s]--;return `<span class="${got?'got':''}">${'<i></i>'.repeat(s)}</span>`}).join('');
}
function renderNav(S){
  const {n,giv,rowT,colT}=S.p,m=S.m,st=navState(S);
  let h='<div></div>';
  for(let k=0;k<n;k++)h+=`<button class="cnt ${st.col[k]}" data-col="${k}" aria-label="Colonne ${k+1}, ${colT[k]} cases de navire">${colT[k]}</button>`;
  for(let r=0;r<n;r++){
    h+=`<button class="cnt ${st.row[r]}" data-row="${r}" aria-label="Ligne ${r+1}, ${rowT[r]} cases de navire">${rowT[r]}</button>`;
    for(let k=0;k<n;k++){
      const c=r*n+k;let cl='cell',inner='';
      if(giv[c]===WAT){cl+=' wgiv';inner=pic('i-wave')}
      else if(giv[c]){cl+=' sgiv';inner=shipSvg(giv[c])}
      else if(m[c]===1){cl+=' ship';inner=shipSvg(navShape(n,c,st.ship,st.water))}
      else if(m[c]===2){cl+=' water';inner='<i></i>'}
      if(st.bad.has(c))cl+=' bad';
      if(c===CT.flash)cl+=' flash';
      h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
    }
  }
  CT.board.className='camp navale'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${st.cells}/${st.total} cases de navire`);
  const fl=document.getElementById('fleet');if(fl)fl.innerHTML=fleetInner(S,st);
}
function artNav(){
  const n=7,pl=navRandom(n,[3,2,2,1,1]);if(!pl)return'';
  const cs=32,st=37;let s='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n,x=k*st,y=r*st;
    s+=`<rect x="${x}" y="${y}" width="${cs}" height="${cs}" rx="7" fill="#fff" fill-opacity="${pl.sol[c]||(r+2*k)%4?.08:.16}"/>`;
    if(pl.sol[c]&&(c*3)%5)s+=`<svg x="${x}" y="${y}" width="${cs}" height="${cs}" viewBox="0 0 24 24" fill="#fff" fill-opacity=".9">${SHP[pl.pc[c]]}</svg>`;
  }
  for(let k=0;k<n;k++)s+=`<text x="${k*st+cs/2}" y="-12" text-anchor="middle">${range(n).reduce((a,r)=>a+pl.sol[r*n+k],0)}</text>`;
  for(let r=0;r<n;r++)s+=`<text x="-16" y="${r*st+cs/2+6}" text-anchor="middle">${range(n).reduce((a,k)=>a+pl.sol[r*n+k],0)}</text>`;
  return `<svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(150 44) rotate(6)" font-family="Outfit,system-ui,sans-serif" font-weight="600" font-size="17" fill="#fff" fill-opacity=".8">${s}</g></svg>`;
}
/* aide graduée : erreurs, diagonales d'un morceau de navire, morceau révélé qui impose ses voisins, ligne ou colonne complète (eau),
   ligne ou colonne dont les cases libres suffisent tout juste (navires), navire unique qui ne tient qu'à un endroit,
   sinon case de la solution */
const PNAME={1:'un navire d’une seule case',2:'le bout gauche d’un navire',3:'le bout droit d’un navire',4:'le bout haut d’un navire',5:'le bout bas d’un navire',6:'un milieu de navire'};
function navExplain(S){
  const {n,giv,rowT,colT,fleet,sol}=S.p,N=n*n,m=S.m,{o:O,a:A}=CT.nb(n);
  const free=range(N).filter(c=>!giv[c]);
  const wrong=markWrong(S,free);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  const ship=c=>m[c]===1||(giv[c]>0&&giv[c]!==WAT),water=c=>m[c]===2||giv[c]===WAT,empty=c=>!giv[c]&&m[c]===0;
  const at=(r,k)=>r<0||r>=n||k<0||k>=n?-1:r*n+k;
  /* 1. cases en diagonale d'un morceau de navire */
  for(let s=0;s<N;s++){
    if(!ship(s))continue;
    const e=A[s].filter(x=>!O[s].includes(x)&&empty(x));
    if(!e.length||!markOk(S,e,2))continue;
    const z=[s,...A[s]];
    return{steps:[
      {text:'Les navires ne se touchent jamais, même par un coin. Regardez autour de ce morceau de navire.',zone:z},
      {text:'Ses cases en diagonale sont toujours de l’eau : un navire droit ne s’y prolonge pas, et un autre navire le toucherait par un coin.',zone:z,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  /* 2. morceau révélé dont la forme impose ses voisins */
  for(let g=0;g<N;g++){
    const p=giv[g];if(!p||p===WAT)continue;
    const r=g/n|0,k=g%n,cU=at(r-1,k),cD=at(r+1,k),cL=at(r,k-1),cR=at(r,k+1);
    const st=c=>c<0||water(c)?'W':ship(c)?'S':'U';
    let sh=[],wa=[],why='';
    if(p===PO){wa=[cU,cD,cL,cR];why=`C’est ${PNAME[PO]} : toutes les cases qui le touchent sont de l’eau.`}
    else if(p===PL){sh=[cR];wa=[cL,cU,cD];why='C’est le bout gauche d’un navire : il continue à droite ; à gauche, au-dessus et en dessous, c’est de l’eau.'}
    else if(p===PR){sh=[cL];wa=[cR,cU,cD];why='C’est le bout droit d’un navire : il continue à gauche ; à droite, au-dessus et en dessous, c’est de l’eau.'}
    else if(p===PT){sh=[cD];wa=[cU,cL,cR];why='C’est le bout haut d’un navire : il continue vers le bas ; au-dessus, à gauche et à droite, c’est de l’eau.'}
    else if(p===PB){sh=[cU];wa=[cD,cL,cR];why='C’est le bout bas d’un navire : il continue vers le haut ; en dessous, à gauche et à droite, c’est de l’eau.'}
    else if(p===PM){
      const hz=st(cU)==='W'||st(cD)==='W'||st(cL)==='S'||st(cR)==='S',vt=st(cL)==='W'||st(cR)==='W'||st(cU)==='S'||st(cD)==='S';
      if(hz===vt)continue;
      if(hz){sh=[cL,cR];wa=[cU,cD];why='C’est un milieu de navire, et une case voisine (ou le bord) montre qu’il est horizontal : il continue à gauche et à droite ; au-dessus et en dessous, c’est de l’eau.'}
      else{sh=[cU,cD];wa=[cL,cR];why='C’est un milieu de navire, et une case voisine (ou le bord) montre qu’il est vertical : il continue en haut et en bas ; à gauche et à droite, c’est de l’eau.'}
    }else continue;
    const e=[...sh,...wa].filter(c=>c>=0&&empty(c));
    if(!e.length||!e.every(c=>(sol[c]?1:2)===(sh.includes(c)?1:2)))continue;
    const z=[g,...O[g]];
    return{steps:[
      {text:'Regardez ce morceau de navire révélé : sa forme dit comment le navire continue.',zone:z,focus:[g]},
      {text:why,zone:z,focus:e}
    ],apply:S=>putSol(S,e)};
  }
  const lines=range(2*n).map(i=>({i,cells:lineCells(i,n),T:i<n?rowT[i]:colT[i-n]}));
  /* 3. ligne ou colonne qui a toutes ses cases de navire (les nombres 0 d'abord) */
  for(const L of [...lines.filter(x=>!x.T),...lines.filter(x=>x.T)]){
    const e=L.cells.filter(empty);
    if(!e.length||L.cells.filter(ship).length!==L.T||!markOk(S,e,2))continue;
    const nm=lineName(L.i,n),sel=lineSel(L.i,n);
    return{steps:[
      {text:`Regardez la <b>${nm}</b> : comparez son nombre aux cases de navire déjà trouvées.`,zone:L.cells,selFocus:sel},
      {text:L.T?`Elle a déjà ${L.T>1?`ses ${L.T} cases de navire`:'sa case de navire'} : ses cases libres sont de l’eau.`:`Son nombre est 0 : aucun navire dans cette ${lineKind(L.i,n)}. Tout y est de l’eau.`,zone:L.cells,focus:e,selFocus:sel}
    ],apply:S=>putSol(S,e)};
  }
  /* 4. ligne ou colonne dont les cases libres suffisent tout juste */
  for(const L of lines){
    const e=L.cells.filter(empty),miss=L.T-L.cells.filter(ship).length;
    if(miss<=0||e.length!==miss||!markOk(S,e,1))continue;
    const nm=lineName(L.i,n),sel=lineSel(L.i,n);
    return{steps:[
      {text:`Regardez la <b>${nm}</b> : comptez ses cases encore libres.`,zone:L.cells,selFocus:sel},
      {text:`Il lui manque ${miss} ${sw(miss,'case','cases')} de navire et il reste exactement ${miss} ${sw(miss,'case libre','cases libres')} : ${miss>1?'toutes sont occupées':'elle est occupée'} par un navire.`,zone:L.cells,focus:e,selFocus:sel}
    ],apply:S=>putSol(S,e)};
  }
  /* 5. navire présent en un seul exemplaire qui ne tient qu'à un endroit (le plus grand d'abord) */
  const cnt={};for(const s of fleet)cnt[s]=(cnt[s]||0)+1;
  const big=Math.max(...fleet);
  for(const s of Object.keys(cnt).map(Number).sort((a,b)=>b-a)){
    if(s<2||cnt[s]!==1)continue;
    const fit=navPlac(n,s).filter(p=>{
      for(let i=0;i<s;i++){const c=p.cells[i];if(water(c)||(giv[c]&&giv[c]!==p.pc[i]))return false}
      if(p.halo.some(ship))return false;
      for(const L of lines){
        const inside=L.cells.filter(c=>p.cells.includes(c)).length;
        if(inside&&inside+L.cells.filter(c=>ship(c)&&!p.cells.includes(c)).length>L.T)return false;
      }
      return true;
    });
    if(fit.length!==1)continue;
    const p=fit[0],e=p.cells.filter(empty),t=e.length?e:p.halo.filter(empty);
    if(!markOk(S,t,e.length?1:2))continue;
    return{steps:[
      {text:`Pensez à la flotte : le navire de ${s} cases${s===big?', le plus grand,':''} n’existe qu’en un exemplaire. Où peut-il encore tenir ?`,zone:[]},
      {text:e.length?'Avec l’eau, les nombres au bord et les autres navires, il ne tient qu’ici : ces cases sont occupées par ce navire.':'Il ne tient qu’ici, et il y est déjà : les cases qui le bordent sont de l’eau.',zone:p.cells,focus:t}
    ],apply:S=>putSol(S,t)};
  }
  /* dernier recours : une case de la solution */
  const miss=free.filter(c=>sol[c]&&m[c]!==1),rest=miss.length?miss:free.filter(empty);
  if(!rest.length)return null;
  const c=rest[0],r=c/n|0,row=CT.rowCells(S,r);
  return{steps:[
    {text:`Pas de déduction simple ici. Regardez la <b>ligne ${r+1}</b> : où peuvent tenir les navires de la flotte qui restent à placer, avec les nombres au bord ?`,zone:row,selFocus:`[data-row="${r}"]`},
    {text:`Dans la solution, cette case ${sol[c]?'est occupée par un navire':'est de l’eau'}.`,zone:row,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}
const navale={
  name:'Bataille navale',alias:'Bimaru',fam:'grilles',ord:6,pal:'sea',kind:'mark',counters:true,pens:[['i-ship','Navire'],['i-water','Eau']],
  rule:'Retrouvez la flotte cachée. Les nombres au bord comptent les cases de navire de chaque ligne et de chaque colonne.',
  rules:`<ul><li>La flotte à retrouver est dessinée sous la grille.</li><li>Les navires sont droits, horizontaux ou verticaux, et ne se touchent jamais, pas même en diagonale.</li><li>Les nombres au bord donnent le nombre de cases occupées par un navire dans chaque ligne et chaque colonne.</li><li>Certaines cases sont révélées : de l’eau, ou un morceau de navire dont la forme dit s’il s’agit d’un bout, d’un milieu ou d’un navire d’une case.</li></ul><p>Outil Eau : marquez les cases vides, en glissant le doigt pour aller plus vite. Touchez un nombre pour remplir d’eau les cases restantes de sa ligne ou de sa colonne. Un navire terminé, bordé d’eau à ses deux bouts, pâlit dans la flotte.</p>`,
  glyph:`<path d="M6 24a6 6 0 0 1 6-6h9v12h-9a6 6 0 0 1-6-6z" fill="#fff"/><rect x="23" y="18" width="10" height="12" rx="1.5" fill="#fff"/><path d="M35 18h1a6 6 0 0 1 0 12h-1z" fill="#fff"/><path d="M6 38c3-2 6-2 9 0s6 2 9 0 6-2 9 0 6 2 9 0" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  label:d=>`${NAV[d].n} × ${NAV[d].n} · ${NAV[d].fleet.length} navires`,setup,art:artNav,explain:navExplain,
  gen:genNav,locked:(S,c)=>!!S.p.giv[c],render:renderNav,
  toolsTop:()=>'<div class="fleet" id="fleet" aria-label="Flotte"></div>',
  afterTools:S=>{const fl=document.getElementById('fleet');if(fl)fl.innerHTML=fleetInner(S,navState(S))},
  won:S=>{
    const st=navState(S),n=S.p.n;
    if(st.bad.size||st.row.some(x=>x!=='done')||st.col.some(x=>x!=='done'))return false;
    const a=st.sizes.slice().sort((x,y)=>y-x),b=S.p.fleet.slice().sort((x,y)=>y-x);
    if(a.length!==b.length||a.some((x,i)=>x!==b[i]))return false;
    const giv=S.p.giv,notShip=c=>!st.ship(c);
    for(let c=0;c<giv.length;c++)if(giv[c]&&giv[c]!==WAT&&navShape(n,c,st.ship,notShip)!==giv[c])return false;
    return true;
  },
  finish:S=>{S.m=S.m.map((v,c)=>S.p.giv[c]?0:v===1?1:2)}
};

(window.CTQ=window.CTQ||[]).push(['camping',camping],['tectonic',tectonic],['sudoku',sudoku],['binairo',binairo],['etoiles',etoiles],['navale',navale]);
})();
