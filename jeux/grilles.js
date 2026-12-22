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
  CT.sprite(`<symbol id="i-tree" viewBox="0 0 24 24"><ellipse cx="13" cy="21" rx="7" ry="1.9" fill="#0a2a10" fill-opacity=".3"/><path d="M10.9 16h2.4l.5 5.2h-3.4z" fill="#7a4a26"/><path d="M12 1.4 17 8h-2l4 5.2h-2.3L21 18.4H3L7.3 13.2H5L9 8H7z" fill="#2f8a4c"/><path d="M12 1.4 17 8h-2l4 5.2h-2.3L21 18.4h-9z" fill="#1f6a3a"/><path d="M12 1.4 7 8h2l-.8 1L12 5.2zM7.3 13.2 5.8 15l5.2-3.2L8 9.3 5 13.2z" fill="#8fd27a" fill-opacity=".55"/></symbol>
<symbol id="i-tent" viewBox="0 0 24 24"><ellipse cx="12.5" cy="20.4" rx="10.5" ry="2" fill="#0a2a10" fill-opacity=".28"/><path d="M12 3.2 1.8 20.2H12z" fill="#ff9a4d"/><path d="M12 3.2 22.2 20.2H12z" fill="#d9541f"/><path d="M12 3.2 1.8 20.2h3L12.3 6z" fill="#ffd0a0" fill-opacity=".7"/><path d="M12 9.5 7.6 20.2h8.8z" fill="#5a200c"/><path d="M12 9.5 7.6 20.2h2.3z" fill="#ffd36b"/><path d="M12 3.2V1.2l3 .9-3 .9" fill="#ffe08a"/></symbol>
<symbol id="i-grass" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--grass)"/><circle cx="12" cy="12" r="2.6" fill="var(--leaf)"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 1.6l3.1 6.7 7.3.8-5.4 5 1.5 7.2L12 17.7l-6.5 3.6L7 14.1l-5.4-5 7.3-.8z" fill="#ffc933" stroke="#b87a0a" stroke-width=".7" stroke-linejoin="round"/><path d="M12 1.6v11.2l3.1-4.5zM22.4 9.1 12 12.8l5 1.3zM18.5 21.3 12 12.8v4.9zM5.5 21.3 12 12.8l-5 1.3zM1.6 9.1 12 12.8 8.9 8.3z" fill="#fff3b8" fill-opacity=".75"/></symbol>
<symbol id="i-dot" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--tile)"/><circle cx="12" cy="12" r="2.6" fill="var(--muted)"/></symbol>
<symbol id="i-ship" viewBox="0 0 24 24"><rect x="1.5" y="7" width="21" height="10" rx="5" fill="currentColor"/><circle cx="8" cy="12" r="2" fill="#7d929d"/><circle cx="15" cy="12" r="2" fill="#7d929d"/></symbol>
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
/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function campK(p){
  const {n,tree,rowT,colT}=p,N=n*n,{o:O,a:A}=CT.nb(n),free=c=>!tree[c];
  const L=range(2*n).map(i=>({c:lineCells(i,n),T:i<n?rowT[i]:colT[i-n],nm:`la ${lineName(i,n)}`})),trees=range(N).filter(c=>tree[c]);
  /* places qui restent dans une ligne : une case sur deux dans chaque suite de cases libres */
  const room=(l,m)=>{let t=0,s=0,run=0;for(const c of l.c){if(m[c]===1)t++;if(free(c)&&!m[c])run++;else{s+=(run+1)>>1;run=0}}return[t,s+((run+1)>>1)]};
  return{N,free,vals:[1,2],nom:{1:'une tente',2:'de l’herbe'},dit:{1:'et l’herbe qu’elle impose autour d’elle et dans sa ligne ou sa colonne complète'},near:c=>A[c],
    ombre(m,c,v){if(v!==1)return[];const o=A[c].filter(free);for(const l of [L[c/n|0],L[n+c%n]])if(l.c.filter(x=>m[x]===1).length===l.T)o.push(...l.c.filter(x=>free(x)&&!m[x]));return o},
    ded(m,max){
      for(const l of L){
        let t=0;const e=[];for(const c of l.c){if(m[c]===1)t++;else if(free(c)&&!m[c])e.push(c)}
        if(!e.length)continue;
        if(t===l.T)return{t:1,cells:e,v:2,zone:l.c,p:`${l.nm} a toutes ses tentes : ses cases vides sont de l’herbe`};
        if(e.length===l.T-t)return{t:1,cells:e,v:1,zone:l.c,p:`${l.nm} n’a plus que les places qu’il lui faut : ce sont des tentes`};
      }
      for(let c=0;c<N;c++){
        if(m[c]===1){const e=A[c].filter(x=>free(x)&&!m[x]);if(e.length)return{t:1,cells:e,v:2,zone:[c,...A[c]],p:'les cases autour de la tente sont de l’herbe'}}
        else if(free(c)&&!m[c]&&!O[c].some(x=>tree[x]))return{t:1,cells:[c],v:2,zone:[c,...O[c]],p:'une case qui ne touche aucun arbre par un côté est de l’herbe'};
      }
      for(const t of trees){
        if(O[t].some(x=>m[x]===1))continue;
        const e=O[t].filter(x=>free(x)&&!m[x]);
        if(e.length===1)return{t:1,cells:e,v:1,zone:[t,...O[t]],p:'un arbre n’a plus qu’une place pour sa tente'};
      }
      if(max<2)return null;
      /* arbre dont on connaît la tente : une tente qui ne touche que lui (parmi les arbres encore seuls) est la sienne */
      const own=new Map(),used=new Set();
      for(let ch=true;ch;){
        ch=false;
        for(let x=0;x<N;x++)if(m[x]===1&&!used.has(x)){const q=O[x].filter(t=>tree[t]&&!own.has(t));if(q.length===1){own.set(q[0],x);used.add(x);ch=true}}
        for(const t of trees)if(!own.has(t)&&!O[t].some(x=>free(x)&&!m[x])){const q=O[t].filter(x=>m[x]===1&&!used.has(x));if(q.length===1){own.set(t,q[0]);used.add(q[0]);ch=true}}
      }
      for(let c=0;c<N;c++)if(free(c)&&!m[c]){
        const q=O[c].filter(t=>tree[t]);
        if(q.length&&q.every(t=>own.has(t)))return{t:2,cells:[c],v:2,zone:[...q,...q.map(t=>own.get(t))],p:`${q.length>1?'les arbres voisins de cette case ont déjà leur tente':'le seul arbre voisin de cette case a déjà sa tente'} : elle ne peut servir à personne, c’est de l’herbe`};
      }
      return null;
    },
    non(m){
      for(const l of L){const [t,s]=room(l,m);if(t>l.T)return{p:`${l.nm} aurait trop de tentes`,zone:l.c};if(t+s<l.T)return{p:`${l.nm} n’aurait plus assez de places pour ses tentes`,zone:l.c}}
      for(let c=0;c<N;c++)if(m[c]===1&&A[c].some(x=>m[x]===1))return{p:'deux tentes se toucheraient',zone:[c,...A[c]]};
      for(const t of trees)if(!O[t].some(x=>free(x)&&m[x]!==2))return{p:'un arbre n’aurait plus de place pour sa tente',zone:[t,...O[t]]};
      return null;
    },
    fini:m=>L.every(l=>l.c.filter(c=>m[c]===1).length===l.T)};
}
const CAMP_T={facile:[1,0,1],moyen:[2,0,1],difficile:[2,0,2],expert:[3,4,4]}; /* rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
function genTents(n,d='moyen'){
  const {o:O,a:A}=CT.nb(n),N=n*n,target=Math.round(N*.19),t0=Date.now(),[max,suite,min]=CAMP_T[d];
  let best=null,bt=-1;
  for(let at=0;at<20000;at++){
    const el=Date.now()-t0;if(best&&(bt>=min||el>2200)||el>9000)break;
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
    const r=CT.mkRun(campK(p),max,suite);
    if(r.ok&&r.t>bt&&r.m.every((v,c)=>(v===1)===(p.sol[c]===1))){bt=r.t;best=p}
  }
  return best;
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
  /* 6. arbres déjà servis, puis case dont une des deux marques est impossible : moteur commun */
  {const x=CT.mkExplain(S,campK(S.p));if(x)return x}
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
  rules:`<ul><li>Chaque arbre a sa tente, posée juste à côté : en haut, en bas, à gauche ou à droite.</li><li>Une tente appartient à un seul arbre, et chaque arbre à une seule tente.</li><li>Les tentes ne se touchent jamais, pas même en diagonale.</li><li>Les nombres au bord donnent le nombre de tentes de chaque ligne et de chaque colonne.</li></ul><p>Outil Herbe : marquez les cases sans tente, en glissant le doigt pour aller plus vite. Touchez un nombre pour couvrir d’herbe les cases vides de sa ligne ou de sa colonne.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-camping-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffd9a0"/><stop offset="1" stop-color="#f28a6a"/></linearGradient><linearGradient id="v-camping-h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5fae6a"/><stop offset="1" stop-color="#2f7a4a"/></linearGradient><linearGradient id="v-camping-t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffb066"/><stop offset="1" stop-color="#e8642a"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-camping-s)"/><circle cx="70" cy="26" r="10" fill="#fff3c9"/><path d="M0 58C16 44 30 50 44 54S76 40 96 52V96H0z" fill="#7a5a86" fill-opacity=".55"/><path d="M0 66c20-10 44-6 60-4s28-4 36-2v36H0z" fill="url(#v-camping-h)"/><g transform="translate(15 72) scale(1.15)"><rect x="-1.6" y="0" width="3.2" height="6" rx="1" fill="#5f3a1d"/><path d="M0-30 9-16H5L12-6H7.5L15 3h-30l7.5-9H-12l7-10h-4z" fill="#1f6a3f"/><path d="M0-30 9-16H5L12-6H7.5L15 3H0z" fill="#154d2e"/></g><g transform="translate(84 70) scale(1)"><rect x="-1.6" y="0" width="3.2" height="6" rx="1" fill="#5f3a1d"/><path d="M0-30 9-16H5L12-6H7.5L15 3h-30l7.5-9H-12l7-10h-4z" fill="#1f6a3f"/><path d="M0-30 9-16H5L12-6H7.5L15 3H0z" fill="#154d2e"/></g><g transform="translate(74 64) scale(0.7)"><rect x="-1.6" y="0" width="3.2" height="6" rx="1" fill="#5f3a1d"/><path d="M0-30 9-16H5L12-6H7.5L15 3h-30l7.5-9H-12l7-10h-4z" fill="#1f6a3f"/><path d="M0-30 9-16H5L12-6H7.5L15 3H0z" fill="#154d2e"/></g><ellipse cx="47" cy="84" rx="28" ry="4" fill="#0c3018" fill-opacity=".35"/><path d="M46 44 20 83h26z" fill="#ffb469"/><path d="M46 44 74 83H46z" fill="#de5a22"/><path d="M46 44 20 83h7L47 50z" fill="#ffe0b8"/><path d="M46 57 35 83h23z" fill="#54200e"/><path d="M46 57 35 83h6z" fill="#ffd36b"/>`,
  glyph:`<path d="M24 8 5 39h38z" fill="#fff"/><path d="M24 8v31h19z" fill="#fff" fill-opacity=".72"/><path d="M24 21 17.5 39h13z" fill="var(--field)"/>`,
  label:sq(CAMP_SZ),setup,art:artCamping,explain:campExplain,
  gen:d=>genTents(CAMP_SZ[d],d),locked:(S,c)=>!!S.p.tree[c],render:renderCamp,won:campWon,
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
/* modèle de déduction (CT.cdRun) : une unité par zone, voisinage = zone et cases qui se touchent */
function tectModel(n,reg,regs){
  const A=CT.nb(n).a;
  return{N:n*n,units:regs.map(z=>({c:z,d:(1<<(z.length+1))-2,nm:z.length>1?`la zone de ${z.length} cases`:'la zone d’une case',k:'z'})),
    peers:range(n*n).map(c=>[...new Set([...A[c],...regs[reg[c]]])].filter(x=>x!==c)),init:reg.map(r=>(1<<(regs[r].length+1))-2)};
}
/* max : rang des techniques admises ; min : rang que la grille doit vraiment demander (sinon on recommence, dans le temps imparti).
   Une grille acceptée se résout par déductions seules, donc sa solution est unique. */
function genTect(n,keep,max=2,min=1,cap=2){
  const N=n*n,T0=Date.now();let best=null,bt=-1;
  for(let at=0;at<20000;at++){
    if(best&&Date.now()-T0>2500)break;
    const {reg,regs}=partition(n);
    const f=tectSolve(n,reg,regs,new Array(N).fill(0),1,30000,true);
    if(!f.sol)continue;
    const M=tectModel(n,reg,regs),sol=f.sol,g=sol.slice(),minKeep=Math.ceil(keep*N);
    let given=N,t=1;
    for(const c of shuffle(range(N))){
      if(given<=minKeep||Date.now()-T0>3000)break;
      const v=g[c];g[c]=0;
      const r=CT.cdRun(M,g,max);
      if(r.ok){given--;t=r.t}else g[c]=v;
    }
    if(t<min&&best)continue;
    /* une case qui demanderait trop d'éliminations d'affilée est donnée */
    for(let w;(w=CT.cdHeavy(M,g,max,cap));)g[w.c]=sol[w.c];
    t=CT.cdRun(M,g,max).t;
    if(t>bt){bt=t;best={n,reg,regs,col:CT.colorRegions(n,reg,regs),sol,giv:g}}
    if(bt>=min)break;
  }
  return best;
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
  /* 6. paires, triplets, rectangles, pivots : moteur commun */
  {const x=CT.cdExplain(S,tectModel(n,reg,regs));if(x)return x}
  /* dernier recours : la case la plus contrainte */
  let best=-1;for(let c=0;c<N;c++)if(cand[c]&&(best<0||pop(cand[c])<pop(cand[best])))best=c;
  if(best<0)return null;
  const z=regs[reg[best]];
  return{steps:[
    {text:'Pas de déduction simple ici. Notez les chiffres possibles de cette zone (mode Notes) : deux cases qui se partagent les deux mêmes chiffres les interdisent ailleurs dans la zone, et dans les cases qui les touchent toutes les deux.',zone:z},
    {text:`Cette case n’a que ${pop(cand[best])} possibilités : ${digits(cand[best]).join(', ')}.`,zone:z,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}
const TECT_SZ={facile:5,moyen:6,difficile:7,expert:8},TECT_KEEP={facile:.5,moyen:.3,difficile:0,expert:0},TECT_T={facile:[1,1,0],moyen:[2,1,1],difficile:[2,2,2],expert:[4,3,5]};
const tectonic={
  name:'Tectonic',alias:'Suguru, Kemaru',fam:'grilles',ord:2,pal:'basalt',kind:'digit',max:5,
  rule:'Une zone de n cases contient les chiffres 1 à n. Deux chiffres égaux ne se touchent jamais, même en diagonale.',
  rules:`<ul><li>La grille est découpée en zones de 1 à 5 cases.</li><li>Une zone de n cases contient chacun des chiffres de 1 à n, une seule fois.</li><li>Deux cases voisines, même en diagonale, ne portent jamais le même chiffre.</li></ul><p>Mode Notes : notez les chiffres possibles d’une case. Un chiffre posé efface les notes devenues impossibles autour de lui et dans sa zone.</p><p>Mode Hypothèse : les chiffres posés s’affichent en orange et en italique, sans toucher aux notes. « Tout retirer » les efface d’un coup si l’essai mène à une impossibilité, « Garder » les valide.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner. Facile : placer les chiffres un à un. Moyen et difficile : repérer aussi un chiffre enfermé ou une paire. Expert : triplets et déductions croisées, avec les notes.</p>`,
  vignette:`<defs><linearGradient id="v-tectonic-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a57ad"/><stop offset="1" stop-color="#252d66"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-tectonic-b)"/><path d="M14 18h34v22H31v17H14z" fill="#0b1030" fill-opacity=".28" transform="translate(1.5 3)"/><path d="M14 18h34v22H31v17H14z" fill="#ffd27a"/><path d="M51 18h31v39H65V40H51z" fill="#0b1030" fill-opacity=".28" transform="translate(1.5 3)"/><path d="M51 18h31v39H65V40H51z" fill="#8fe0b0"/><path d="M14 60h20V43h28v17H48v22H14z" fill="#0b1030" fill-opacity=".28" transform="translate(1.5 3)"/><path d="M14 60h20V43h28v17H48v22H14z" fill="#ff9fb2"/><path d="M51 63h14v-3h17v22H51z" fill="#0b1030" fill-opacity=".28" transform="translate(1.5 3)"/><path d="M51 63h14v-3h17v22H51z" fill="#a9b8ff"/><text x="23" y="34" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a3005">3</text><text x="39.5" y="34" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a3005">1</text><text x="73.5" y="34" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#0f3d24">2</text><text x="48" y="57" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a1428">4</text><text x="24" y="77" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a1428">2</text><text x="66" y="78" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#1b2566">1</text>`,
  glyph:`<rect x="6" y="6" width="36" height="36" rx="6" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 6v18H6M24 24h18M24 24v18" stroke="#fff" stroke-width="3" fill="none"/><text x="15" y="20" font-size="11" ${T}>1</text><text x="33" y="20" font-size="11" ${T} fill-opacity=".7">2</text><text x="15" y="38" font-size="11" ${T} fill-opacity=".7">3</text><text x="33" y="38" font-size="11" ${T}>1</text>`,
  label:sq(TECT_SZ),setup,art:artTect,explain:tectExplain,
  gen:d=>genTect(TECT_SZ[d],TECT_KEEP[d],...TECT_T[d]),bad:tectBad,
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
/* modèle de déduction (CT.cdRun) */
const SUDO_M={N:81,peers:PEER9,init:new Array(81).fill(0x3fe),units:UNITS9.map((c,i)=>({c,d:0x3fe,k:i<9?'r':i<18?'c':'b',nm:i<9?`la <b>ligne ${i+1}</b>`:i<18?`la <b>colonne ${i-8}</b>`:`le <b>bloc</b> ${['en haut à gauche','en haut au centre','en haut à droite','au milieu à gauche','du centre','au milieu à droite','en bas à gauche','en bas au centre','en bas à droite'][i-18]}`}))};
/* cases données visées, rang des techniques admises, rang réellement demandé, éliminations d'affilée au plus */
const SUDO_CLUES={facile:[38,1,1,0],moyen:[30,1,1,0],difficile:[25,2,2,3],expert:[22,4,3,5]};
function genSudoku(diff){
  const [target,max,min,cap]=SUDO_CLUES[diff],T0=Date.now();let best=null,bt=-1;
  for(let at=0;at<60;at++){
    const f=sudoSolve(new Array(81).fill(0),1,200000,true);if(!f.sol)continue;
    const sol=f.sol,g=sol.slice();let given=81,t=1;
    for(const c of shuffle(range(81))){
      if(given<=target||Date.now()-T0>3500)break;
      const v=g[c];g[c]=0;
      const r=CT.cdRun(SUDO_M,g,max);
      if(r.ok){given--;t=r.t}else g[c]=v;
    }
    if(t<min&&best&&Date.now()-T0<2800)continue;
    for(let w;(w=CT.cdHeavy(SUDO_M,g,max,cap));)g[w.c]=sol[w.c];
    t=CT.cdRun(SUDO_M,g,max).t;
    if(t>bt){bt=t;best={n:9,reg:BOX9.slice(),col:BOX9.map(b=>b%2),sol,giv:g}}
    if(bt>=min||Date.now()-T0>2800)break;
  }
  return best;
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
  {const x=CT.cdExplain(S,SUDO_M);if(x)return x}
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
  rules:`<ul><li>La grille de 9 × 9 est divisée en neuf blocs de 3 × 3.</li><li>Chaque ligne, chaque colonne et chaque bloc contient les chiffres de 1 à 9, une seule fois.</li></ul><p>Mode Notes : notez les chiffres possibles d’une case. Un chiffre posé efface les notes devenues impossibles dans sa ligne, sa colonne et son bloc. Sur le pavé, un chiffre déjà posé neuf fois pâlit.</p><p>Mode Hypothèse : les chiffres posés s’affichent en orange et en italique, sans toucher aux notes. « Tout retirer » les efface d’un coup, « Garder » les valide.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner. Facile et moyen : case à un seul chiffre, chiffre à une seule place. Difficile : chiffres enfermés et paires. Expert : triplets, rectangles et pivots, que l’indice explique pas à pas.</p>`,
  vignette:`<defs><linearGradient id="v-sudoku-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c25762"/><stop offset="1" stop-color="#6d1f2a"/></linearGradient><linearGradient id="v-sudoku-p" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#f3e4da"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-sudoku-b)"/><g transform="rotate(-6 48 48)"><rect x="15" y="18" width="66" height="66" rx="6" fill="#2b070c" fill-opacity=".28"/><rect x="15" y="15" width="66" height="66" rx="6" fill="url(#v-sudoku-p)"/><rect x="37" y="15" width="22" height="22" rx="0" fill="#f6d9d3"/><rect x="15" y="37" width="22" height="22" rx="0" fill="#f6d9d3"/><rect x="59" y="37" width="22" height="22" rx="0" fill="#f6d9d3"/><rect x="37" y="59" width="22" height="22" rx="0" fill="#f6d9d3"/><path d="M37 15v66M59 15v66M15 37h66M15 59h66" stroke="#7d2f39" stroke-width="2"/><text x="26" y="31.5" font-size="15.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#2b1216">5</text><text x="70" y="31.5" font-size="15.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#c2414e">9</text><text x="48" y="53.5" font-size="15.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#2b1216">7</text><text x="26" y="75.5" font-size="15.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#c2414e">2</text><text x="70" y="75.5" font-size="15.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#2b1216">4</text><text x="48" y="31.5" font-size="15.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#c2414e">3</text></g>`,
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
/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function binK(p){
  const {n,giv}=p,N=n*n,h=n/2,lines=binLines(n),free=c=>!giv[c],nm=i=>`la ${lineName(i,n)}`;
  /* façons de placer les q ronds manquants de la sorte x (q petit), sans trois à la suite ni copie d'une ligne pleine */
  const ways=(li,v,x,q)=>{
    const L=lines[li],e=range(n).filter(j=>!v[L[j]]),a=L.map(c=>v[c]),out=[],base=li<n?0:n;
    const full=[];for(let s=base;s<base+n;s++)if(s!==li&&lines[s].every(c=>v[c]))full.push(lines[s].map(c=>v[c]).join(''));
    let dup=false;
    const rec=(from,left)=>{
      if(!left){
        const w=a.slice();for(const j of e)if(!w[j])w[j]=3-x;
        for(let i=0;i+2<n;i++)if(w[i]===w[i+1]&&w[i]===w[i+2])return;
        if(full.includes(w.join(''))){dup=true;return}
        out.push(w);return;
      }
      for(let i=from;i<e.length;i++){a[e[i]]=x;rec(i+1,left-1);a[e[i]]=0}
    };
    rec(0,q);return{out,e,dup};
  };
  return{N,free,vals:[1,2],nom:{1:'un rond plein',2:'un rond vide'},near:c=>[...lineCells(c/n|0,n),...lineCells(n+c%n,n)],
    ded(m,max){
      const v=m.map((x,c)=>giv[c]||x);
      for(let li=0;li<2*n;li++){
        const L=lines[li];
        for(let i=0;i+1<n;i++){
          const a=v[L[i]];if(!a)continue;
          if(v[L[i+1]]===a)for(const j of [i-1,i+2])if(j>=0&&j<n&&!v[L[j]])return{t:1,cells:[L[j]],v:3-a,zone:L,p:`dans ${nm(li)}, deux ${BNAMES[a]} se suivent : la case d’à côté est un ${BNAME[3-a]}`};
          if(i+2<n&&v[L[i+2]]===a&&!v[L[i+1]])return{t:1,cells:[L[i+1]],v:3-a,zone:L,p:`dans ${nm(li)}, deux ${BNAMES[a]} encadrent une case : c’est un ${BNAME[3-a]}`};
        }
        const e=L.filter(c=>!v[c]);
        if(e.length)for(const x of [1,2])if(L.filter(c=>v[c]===x).length===h)return{t:1,cells:e,v:3-x,zone:L,p:`${nm(li)} a tous ses ${BNAMES[x]} : le reste, ce sont des ${BNAMES[3-x]}`};
      }
      for(let q=1;q<=max-1&&q<=2;q++)for(let li=0;li<2*n;li++){
        const L=lines[li];
        for(const x of [1,2]){
          if(h-L.filter(c=>v[c]===x).length!==q)continue;
          const W=ways(li,v,x,q);if(!W.out.length)continue;
          for(const y of [3-x,x]){
            const e=W.e.filter(j=>W.out.every(w=>w[j]===y)).map(j=>L[j]);
            if(e.length)return{t:q+1,cells:e,v:y,zone:L,p:`il ne manque ${q>1?`que deux ${BNAMES[x]}`:`qu’un ${BNAME[x]}`} dans ${nm(li)}. Aux places cerclées, ${y===x?`il en faut un`:`il ne peut pas aller`} : sinon trois ${BNAMES[3-x]} se suivraient${W.dup?`, ou ${nm(li)} en copierait une autre`:''}. ${e.length>1?`Ce sont des ${BNAMES[y]}`:`C’est un ${BNAME[y]}`}`};
          }
        }
      }
      return null;
    },
    non(m){
      const v=m.map((x,c)=>giv[c]||x);
      for(let li=0;li<2*n;li++){
        const L=lines[li];let a=0,b=0;
        for(let i=0;i<n;i++){const x=v[L[i]];if(x===1)a++;else if(x===2)b++;if(x&&i+2<n&&x===v[L[i+1]]&&x===v[L[i+2]])return{p:`trois ${BNAMES[x]} se suivraient dans ${nm(li)}`,zone:L}}
        if(a>h||b>h)return{p:`${nm(li)} aurait trop de ${BNAMES[a>h?1:2]}`,zone:L};
        if(a+b===n){const key=L.map(c=>v[c]).join(''),base=li<n?0:n;for(let s=base;s<li;s++)if(lines[s].every(c=>v[c])&&lines[s].map(c=>v[c]).join('')===key)return{p:`${nm(li)} serait la copie de ${nm(s)}`,zone:[...L,...lines[s]]}}
      }
      return null;
    },
    fini:m=>m.every((x,c)=>giv[c]||x)};
}
const BIN_T={facile:[1,0,1,.4],moyen:[1,0,1,0],difficile:[2,0,2,0],expert:[3,0,3,0]}; /* rang admis, suite, rang réellement demandé, part minimale de cases données */
function genBin(n,diff){
  const N=n*n,[max,suite,min,keep]=BIN_T[diff],t0=Date.now(),minKeep=Math.ceil(keep*N);let best=null,bt=-1;
  for(let at=0;at<60;at++){
    if(best&&(bt>=min||Date.now()-t0>2200))break;
    const f=binSolve(n,new Array(N).fill(0),1,50000,true);if(!f.sol)continue;
    const sol=f.sol,g=sol.slice(),K=binK({n,giv:g});let given=N,t=1;
    for(const c of shuffle(range(N))){
      if(given<=minKeep||Date.now()-t0>3500)break;
      const v=g[c];g[c]=0;
      const r=CT.mkRun(K,max,suite);
      if(r.ok){given--;t=r.t}else g[c]=v;
    }
    if(t>bt){bt=t;best={n,sol,giv:g}}
  }
  return best;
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
  /* 5. un ou deux ronds manquants dans une ligne, puis case dont une sorte est impossible : moteur commun */
  {const x=CT.mkExplain(S,binK(S.p));if(x)return x}
  /* 6. grille ancienne : hypothèse qui mène, par les règles, à une impossibilité */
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
  rules:`<ul><li>Remplissez la grille de ronds pleins et de ronds vides.</li><li>Chaque ligne et chaque colonne contient autant de ronds pleins que de ronds vides.</li><li>Jamais plus de deux ronds identiques côte à côte, en ligne comme en colonne.</li><li>Deux lignes ne sont jamais identiques, deux colonnes non plus.</li></ul><p>Touchez une case pour y poser un rond plein, une deuxième fois pour un rond vide, une troisième fois pour la vider. Les ronds foncés sur fond gris sont donnés.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner ; l’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-binairo-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e0a63f"/><stop offset="1" stop-color="#8f5a0c"/></linearGradient><radialGradient id="v-binairo-o" cx=".36" cy=".28" r=".8"><stop stop-color="#ffe3a0"/><stop offset=".45" stop-color="#dd8f1a"/><stop offset="1" stop-color="#8a4d02"/></radialGradient><radialGradient id="v-binairo-n" cx=".36" cy=".28" r=".8"><stop stop-color="#a5abb3"/><stop offset=".45" stop-color="#363b43"/><stop offset="1" stop-color="#0c0e11"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-binairo-b)"/><rect x="13" y="13" width="33" height="33" rx="8" fill="#fdf0d2"/><rect x="13" y="13" width="33" height="5" rx="2.5" fill="#7a4a05" fill-opacity=".22"/><rect x="49" y="13" width="33" height="33" rx="8" fill="#fdf0d2"/><rect x="49" y="13" width="33" height="5" rx="2.5" fill="#7a4a05" fill-opacity=".22"/><rect x="13" y="49" width="33" height="33" rx="8" fill="#fdf0d2"/><rect x="13" y="49" width="33" height="5" rx="2.5" fill="#7a4a05" fill-opacity=".22"/><rect x="49" y="49" width="33" height="33" rx="8" fill="#fdf0d2"/><rect x="49" y="49" width="33" height="5" rx="2.5" fill="#7a4a05" fill-opacity=".22"/><circle cx="29.5" cy="31.5" r="11.5" fill="#5a3200" fill-opacity=".28"/><circle cx="29.5" cy="29.5" r="11.5" fill="url(#v-binairo-n)"/><circle cx="65.5" cy="67.5" r="11.5" fill="#5a3200" fill-opacity=".28"/><circle cx="65.5" cy="65.5" r="11.5" fill="url(#v-binairo-o)"/><g fill="none" stroke-width="5.5"><circle cx="65.5" cy="31" r="9" stroke="#5a3200" stroke-opacity=".3"/><circle cx="65.5" cy="29.5" r="9" stroke="#d98a17"/><path d="M57.5 26a9 9 0 0 1 13-4" stroke="#ffd98a" stroke-width="2"/><circle cx="29.5" cy="67" r="9" stroke="#000" stroke-opacity=".3"/><circle cx="29.5" cy="65.5" r="9" stroke="#2b3037"/><path d="M21.5 62a9 9 0 0 1 13-4" stroke="#9aa1aa" stroke-width="2"/></g>`,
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
/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function starK(p){
  const {n,k,reg}=p,N=n*n,A=CT.nb(n).a,zones=CT.regsOf(reg).filter(Boolean);
  const Z=zones.map((c,i)=>({c,nm:'une zone',id:i})),R=range(n).map(r=>({c:range(n).map(j=>r*n+j),nm:`la ligne ${r+1}`})),C=range(n).map(j=>({c:range(n).map(r=>r*n+j),nm:`la colonne ${j+1}`})),U=[...Z,...R,...C];
  const AS=A.map(a=>new Set(a));
  const need=(u,m)=>{let q=k;for(const c of u.c)if(m[c]===1)q--;return q},left=(u,m)=>u.c.filter(c=>!m[c]);
  const holds=(e,q)=>q<=0||(q===1?e.length>0:e.some((a,i)=>e.some((b,j)=>j>i&&!AS[a].has(b))));
  return{N,free:()=>true,vals:[1,2],nom:{1:'une étoile',2:'un point'},dit:{1:'et les points qu’elle impose autour d’elle et dans ce qu’elle complète'},near:c=>A[c],
    ombre(m,c,v){if(v!==1)return[];const o=A[c].slice();for(const u of [R[c/n|0],C[c%n],Z.find(z=>z.c.includes(c))])if(!need(u,m))o.push(...u.c.filter(x=>!m[x]));return o},
    ded(m,max){
      for(let c=0;c<N;c++)if(m[c]===1){const e=A[c].filter(x=>!m[x]);if(e.length)return{t:1,cells:e,v:2,zone:[c,...A[c]],p:'les cases autour de l’étoile sont des points'}}
      for(const u of U){
        const e=left(u,m);if(!e.length)continue;const q=need(u,m);
        if(!q)return{t:1,cells:e,v:2,zone:u.c,p:`${u.nm} a toutes ses étoiles : le reste, ce sont des points`};
        if(e.length===q)return{t:1,cells:e,v:1,zone:u.c,p:`${u.nm} n’a plus que les places qu’il lui faut : ce sont des étoiles`};
      }
      if(max<2)return null;
      /* groupes : j zones enfermées dans j lignes (ou j lignes dans j zones) y prennent toutes les étoiles */
      for(let j=1;j<=(max>2?3:1);j++)for(const [LN,mot] of [[R,'lignes'],[C,'colonnes']])for(let a=0;a+j<=n;a++){
        const W=LN.slice(a,a+j),set=new Set(W.flatMap(u=>u.c));let q=0;for(const u of W)q+=need(u,m);
        if(!q)continue;
        const nm=j>1?`les ${mot} ${a+1} à ${a+j}`:W[0].nm;
        const inn=Z.filter(z=>{const e=left(z,m);return e.length&&e.every(c=>set.has(c))}),qi=inn.reduce((s,z)=>s+need(z,m),0);
        if(inn.length&&qi===q){
          const is=new Set(inn.flatMap(z=>z.c)),e=[...set].filter(c=>!m[c]&&!is.has(c));
          if(e.length)return{t:j>1?3:2,cells:e,v:2,zone:inn.flatMap(z=>left(z,m)),p:`${inn.length>1?`les ${inn.length} zones teintées ne peuvent mettre leurs étoiles que dans ${nm}`:`une zone ne peut mettre ${q>1?'ses étoiles':'son étoile'} que dans ${nm}`}, qui n’en ${j>1?'attendent':'attend'} pas d’autre : ailleurs dans ${nm}, ce sont des points`};
        }
        const ov=Z.filter(z=>z.c.some(c=>set.has(c)&&!m[c])),qo=ov.reduce((s,z)=>s+need(z,m),0);
        if(qo===q){
          const e=ov.flatMap(z=>z.c.filter(c=>!m[c]&&!set.has(c)));
          if(e.length)return{t:j>1?3:2,cells:e,v:2,zone:[...set].filter(c=>!m[c]),p:`toutes les places libres ${j>1?'des':'de'} ${j>1?`${mot} ${a+1} à ${a+j}`:nm} sont dans ${ov.length>1?`${ov.length} zones, qui y mettront toutes leurs étoiles`:'une même zone, qui y mettra toutes ses étoiles'} : le reste de ${ov.length>1?'ces zones':'cette zone'}, ce sont des points`};
        }
      }
      return null;
    },
    non(m){
      for(let c=0;c<N;c++)if(m[c]===1&&A[c].some(x=>m[x]===1))return{p:'deux étoiles se toucheraient',zone:[c,...A[c]]};
      for(const u of U){const q=need(u,m);if(q<0)return{p:`${u.nm} aurait trop d’étoiles`,zone:u.c};if(!holds(left(u,m),q))return{p:`${u.nm} n’aurait plus assez de places pour ${k>1?'ses étoiles':'son étoile'}`,zone:u.c}}
      return null;
    },
    fini:m=>R.every(u=>need(u,m)===0)};
}
const STAR_T={facile:[2,0,1],moyen:[2,0,2],difficile:[3,0,2],expert:[3,4,4]}; /* rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
/* case c d'une grille n × n vue après une des huit symétries du carré */
function turn(n,c,s){let r=c/n|0,k=c%n;if(s&4)[r,k]=[k,r];if(s&1)r=n-1-r;if(s&2)k=n-1-k;return r*n+k}
/* grilles expert vérifiées (une hypothèse au plus), tirées si le téléphone n'en trouve pas à temps (tournées ou retournées au hasard) : zones, puis colonnes des étoiles */
const STAR_RES=[
  '9999995557999995557749999588874000488487440444448644044442264444424226111422222633333662263333366666.39573916480257024618',
  '3355999999333559969931319996663111977769333199976900111999990001444299008884422200088888220008822222.26047935072946183518',
  '0222111111022222111107772221110777779998777777999877677499886666749983656674993355559999335555599933.06240749275913581368',
  '2299993777229993337722299933772299993677555996368754556666885441166686441111666644100666664000066666.59072946183618350724',
  '3333333322733333362277333566227999356622799005552199990011119899900111988840011199884400019944444011.24791579053816380624',
  '4444444669884444669988499999998889959551889955551188222555518882555551787000031177733333337773333333.18361835792409460257',
  '6688833311668888333168888833310084888931004488899900048899990005555977005525999750552555775555255555.05290739173518462846',
  '3322999999332991966933299116693999911666339944466603007744460000777555000077755500007775550008888855.38052806246914791537',
  '6665557999665585799986688777998888770009377777709937700000093333000009331312222911131424291111144449.35092407257913681468',
  '6666880009666680009966668000096222200003622443333377244533337744455533774445511377444555137774555511.49164927052705381638',
  '6663333555663336655566636665250666692227001169222700111927770999992777098899222409988822449988222244.37153759024806294618',
  '5999888886599988888659990888865555008822755500422277100442227711114222711113322371333333337777333333.19572904264806381537',
  '5555599933565559933366665999334446999993666661119966677199998887718990888788820088888822208222222222.48164802571379350926',
  '9999996444999988645499998866550999888655000086665500111166560777766666277777336622777736662227733366.79147935183508260426',
  '5558888777555558888755551888775555111177222551117722550006672999066667999996666633399994663399944446.39173957024618460258',
  '5555599990555699999059569999705956697777599999977754993333384499322288419122222841112228884111222888.19370946284618350725'];
function starsReserve(){
  const n=10,k=2,s=Math.random()*8|0,[z,e]=STAR_RES[Math.random()*STAR_RES.length|0].split('.'),reg=new Array(n*n),sol=new Array(n*n).fill(0);
  for(let c=0;c<n*n;c++){const x=turn(n,c,s);reg[x]=+z[c];if(e.slice((c/n|0)*2,(c/n|0)*2+2).includes(String(c%n)))sol[x]=1}
  return{n,k,reg,col:CT.colorRegions(n,reg,CT.regsOf(reg)),sol};
}
function genStars(diff){
  const [n,k]=STARS[diff],N=n*n,t0=Date.now(),[max,suite,min]=STAR_T[diff],O=CT.nb(n).o,TM=diff==='expert'?4500:9000;
  let best=null,bt=-1;
  for(let at=0;at<4000;at++){
    const el=Date.now()-t0;if(best&&(bt>=min||el>2500)||el>TM)break;
    const f=starsSolve(n,k,null,1,20000,true);if(!f.sols.length)continue;
    const sol=rowsToCells(n,f.sols[0]),reg=starsRegions(n,k,sol);if(!reg)continue;
    /* on retouche les zones près des cases encore indécises tant que la grille se laisse mieux résoudre */
    const test=()=>{const r=CT.mkRun(starK({n,k,reg}),max,suite);r.q=r.m.reduce((s,v)=>s+(v?0:1),0);r.bad=r.m.some((v,c)=>v&&(v===1)!==(sol[c]===1));return r};
    let r=test();
    for(let it=0,lost=0;it<220&&!r.ok&&lost<45;it++){
      if(Date.now()-t0>(best?2500:TM))break;
      const und=range(N).filter(c=>!r.m[c]&&!sol[c]);if(!und.length)break;
      const c=und[Math.random()*und.length|0],R=reg[c],oth=shuffle(O[c].map(y=>reg[y]).filter(x=>x!==R));
      if(!oth.length){lost++;continue}
      reg[c]=-2;
      if(!CT.regConnected(n,reg,R)){reg[c]=R;lost++;continue}
      reg[c]=oth[0];
      const r2=test();
      if(!r2.bad&&(r2.ok||r2.q<=r.q)){lost=r2.q<r.q?0:lost+1;r=r2}else{reg[c]=R;lost++}
    }
    if(r.ok&&!r.bad&&r.t>bt){bt=r.t;best={n,k,reg:reg.slice(),col:CT.colorRegions(n,reg,CT.regsOf(reg)),sol}}
  }
  return best||(diff==='expert'?starsReserve():null);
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
  /* 5. groupes de zones, puis case dont une des deux marques est impossible : moteur commun */
  {const x=CT.mkExplain(S,starK(S.p));if(x)return x}
  /* 6. grille ancienne : hypothèse qui mène, par les règles 1 à 3, à une impossibilité */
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
  rules:`<ul><li>La grille est découpée en autant de zones qu’elle a de lignes.</li><li>Chaque ligne, chaque colonne et chaque zone contient le même nombre d’étoiles : une en facile et en moyen, deux en difficile et en expert.</li><li>Deux étoiles ne se touchent jamais, pas même en diagonale.</li></ul><p>Outil Point : marquez les cases sans étoile, en glissant le doigt pour aller plus vite.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-etoiles-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1a1046"/><stop offset="1" stop-color="#7a2f74"/></linearGradient><radialGradient id="v-etoiles-g"><stop stop-color="#ffd86b" stop-opacity=".65"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-etoiles-b)"/><circle cx="12" cy="14" r="1.5" fill="#fff"/><circle cx="80" cy="12" r="1" fill="#fff"/><circle cx="88" cy="44" r="1" fill="#fff"/><circle cx="10" cy="58" r="1.5" fill="#fff"/><circle cx="24" cy="86" r="1" fill="#fff"/><circle cx="76" cy="84" r="1" fill="#fff"/><circle cx="58" cy="10" r="1.5" fill="#fff"/><circle cx="36" cy="20" r="1" fill="#fff"/><path d="M0 96V80c18-10 30-4 48-8s30-6 48 0v24z" fill="#0c0726" fill-opacity=".6"/><circle cx="48" cy="47" r="40" fill="url(#v-etoiles-g)"/><g transform="translate(48 49) scale(2.7)"><path d="M0-10.4l3.1 6.7 7.3.8-5.4 5L6.5 9.3 0 5.7l-6.5 3.6L-5 2.1l-5.4-5 7.3-.8z" fill="#ffcb3a"/><path d="M0-10.4V.8l3.1-4.5zM10.4-2.9 0 .8l5 1.3zM6.5 9.3 0 .8v4.9zM-6.5 9.3 0 .8l-5 1.3zM-10.4-2.9 0 .8l-3.1-4.5z" fill="#fff2b0" fill-opacity=".75"/></g><g transform="translate(20 34) scale(0.75)"><path d="M0-10.4l3.1 6.7 7.3.8-5.4 5L6.5 9.3 0 5.7l-6.5 3.6L-5 2.1l-5.4-5 7.3-.8z" fill="#ffcb3a"/><path d="M0-10.4V.8l3.1-4.5zM10.4-2.9 0 .8l5 1.3zM6.5 9.3 0 .8v4.9zM-6.5 9.3 0 .8l-5 1.3zM-10.4-2.9 0 .8l-3.1-4.5z" fill="#fff2b0" fill-opacity=".75"/></g><g transform="translate(79 64) scale(0.85)"><path d="M0-10.4l3.1 6.7 7.3.8-5.4 5L6.5 9.3 0 5.7l-6.5 3.6L-5 2.1l-5.4-5 7.3-.8z" fill="#ffcb3a"/><path d="M0-10.4V.8l3.1-4.5zM10.4-2.9 0 .8l5 1.3zM6.5 9.3 0 .8v4.9zM-6.5 9.3 0 .8l-5 1.3zM-10.4-2.9 0 .8l-3.1-4.5z" fill="#fff2b0" fill-opacity=".75"/></g>`,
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
const shipSvg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SHP[x]}<circle class="tu1" cx="12" cy="12" r="4.6"/><circle class="tu2" cx="12" cy="12" r="2.4"/></svg>`;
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
/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function navK(p){
  const {n,fleet,rowT,colT,giv}=p,N=n*n,{o:O,a:A}=CT.nb(n),free=c=>!giv[c],big=Math.max(...fleet);
  const L=range(2*n).map(i=>({c:lineCells(i,n),T:i<n?rowT[i]:colT[i-n],nm:`la ${lineName(i,n)}`}));
  const D=range(N).map(c=>A[c].filter(x=>!O[c].includes(x))),tot={};for(const s of fleet)tot[s]=(tot[s]||0)+1;
  const at=(c,dr,dk)=>{const r=(c/n|0)+dr,k=c%n+dk;return r<0||r>=n||k<0||k>=n?-1:r*n+k};
  const isS=(m,c)=>c>=0&&(m[c]===1||(giv[c]>0&&giv[c]!==WAT)),isW=(m,c)=>c<0||m[c]===2||giv[c]===WAT;
  /* navires commencés : cases, bouts libres, terminé ou non */
  const ships=m=>{
    const seen=new Uint8Array(N),o=[];
    for(let c=0;c<N;c++){
      if(seen[c]||!isS(m,c))continue;
      const q=[c];seen[c]=1;for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&isS(m,y)){seen[y]=1;q.push(y)}
      q.sort((a,b)=>a-b);
      const a=q[0],b=q[q.length-1],hz=q.length>1&&b-a<n,vt=q.length>1&&!hz;
      const ends=(hz?[at(a,0,-1),at(b,0,1)]:vt?[at(a,-1,0),at(b,1,0)]:[at(a,0,-1),at(a,0,1),at(a,-1,0),at(a,1,0)]).filter(x=>!isW(m,x));
      o.push({q,ends,done:!ends.length});
    }
    return o;
  };
  const rest=sh=>{const r={...tot};for(const s of sh)if(s.done)r[s.q.length]=(r[s.q.length]||0)-1;return r};
  const top=r=>{let b=0;for(const s in r)if(r[s]>0)b=Math.max(b,+s);return b};
  /* places encore possibles pour un navire de s cases */
  const fits=(m,s,sh)=>{
    const fin=new Set(sh.filter(x=>x.done).flatMap(x=>x.q)),cnt=L.map(l=>l.c.reduce((t,c)=>t+(isS(m,c)?1:0),0));
    return navPlac(n,s).filter(P=>{
      const add=new Map();
      for(let i=0;i<s;i++){const c=P.cells[i];if(isW(m,c)||fin.has(c)||(giv[c]&&giv[c]!==P.pc[i]))return false;if(!isS(m,c)){add.set(c/n|0,(add.get(c/n|0)||0)+1);add.set(n+c%n,(add.get(n+c%n)||0)+1)}}
      if(P.halo.some(c=>isS(m,c)))return false;
      for(const [i,x] of add)if(cnt[i]+x>L[i].T)return false;
      return true;
    });
  };
  const pcs=x=>`${x} case${x>1?'s':''}`;
  return{N,free,vals:[1,2],nom:{1:'un morceau de navire',2:'de l’eau'},dit:{1:'et l’eau qu’il impose en diagonale et dans sa ligne ou sa colonne complète'},near:c=>A[c],
    ombre(m,c,v){if(v!==1)return[];const o=D[c].filter(free);for(const l of [L[c/n|0],L[n+c%n]])if(l.c.filter(x=>isS(m,x)).length===l.T)o.push(...l.c.filter(x=>free(x)&&!m[x]));return o},
    ded(m,max){
      const unk=c=>c>=0&&free(c)&&!m[c];
      for(let c=0;c<N;c++)if(isS(m,c)){const e=D[c].filter(unk);if(e.length)return{t:1,cells:e,v:2,zone:[c,...A[c]],p:'les cases en diagonale d’un morceau de navire sont de l’eau'}}
      for(let c=0;c<N;c++){
        const g=giv[c];if(!g||g===WAT)continue;
        const u=at(c,-1,0),d=at(c,1,0),l=at(c,0,-1),r=at(c,0,1);let sh=[],wa=[];
        if(g===PO)wa=[u,d,l,r];else if(g===PL){sh=[r];wa=[l,u,d]}else if(g===PR){sh=[l];wa=[r,u,d]}else if(g===PT){sh=[d];wa=[u,l,r]}else if(g===PB){sh=[u];wa=[d,l,r]}
        else{
          const hz=isW(m,u)||isW(m,d)||isS(m,l)||isS(m,r),vt=isW(m,l)||isW(m,r)||isS(m,u)||isS(m,d);
          if(hz!==vt){if(hz){sh=[l,r];wa=[u,d]}else{sh=[u,d];wa=[l,r]}}
        }
        const a=sh.filter(unk),b=wa.filter(unk);
        if(a.length)return{t:1,cells:a,v:1,zone:[c,...O[c]],p:'la forme du morceau révélé montre de quel côté le navire continue'};
        if(b.length)return{t:1,cells:b,v:2,zone:[c,...O[c]],p:'la forme du morceau révélé montre de quels côtés il n’y a que de l’eau'};
      }
      for(const l of L){
        let t=0;const e=[];for(const c of l.c){if(isS(m,c))t++;else if(unk(c))e.push(c)}
        if(!e.length)continue;
        if(t===l.T)return{t:1,cells:e,v:2,zone:l.c,p:`${l.nm} a toutes ses cases de navire : le reste est de l’eau`};
        if(e.length===l.T-t)return{t:1,cells:e,v:1,zone:l.c,p:`${l.nm} n’a plus que les places qu’il lui faut : ce sont des morceaux de navire`};
      }
      if(max<2)return null;
      const sh=ships(m),R=rest(sh),b=top(R);
      for(const s of sh){
        if(s.done)continue;
        if(s.q.length===b){const e=s.ends.filter(unk);if(e.length)return{t:2,cells:e,v:2,zone:s.q,p:`ce navire a déjà ${pcs(b)}, la plus grande taille qui reste à trouver : il est terminé, ses bouts sont de l’eau`}}
        if(!(R[s.q.length]>0)&&s.ends.length===1&&unk(s.ends[0]))return{t:2,cells:s.ends,v:1,zone:s.q,p:`il ne reste plus de navire de ${pcs(s.q.length)} à trouver : celui-ci continue, et il n’a qu’un côté pour cela`};
      }
      if(b>1){
        const F=fits(m,b,sh);
        if(F.length&&F.length===R[b]){const e=[...new Set(F.flatMap(P=>P.cells))].filter(unk);if(e.length)return{t:2,cells:e,v:1,zone:F.flatMap(P=>P.cells),p:`${R[b]>1?`les ${R[b]} navires de ${b} cases n’ont`:`le navire de ${b} cases n’a`} plus que ${R[b]>1?`${R[b]} emplacements possibles`:'cet emplacement possible'}`}}
        if(max>2&&F.length>1&&F.length<=6){const e=F[0].cells.filter(c=>unk(c)&&F.every(P=>P.cells.includes(c)));if(e.length)return{t:3,cells:e,v:1,zone:[...new Set(F.flatMap(P=>P.cells))],p:`où que l’on place un navire de ${b} cases, il occupe la case cerclée`}}
      }
      return null;
    },
    non(m){
      for(const l of L){let t=0,f=0;for(const c of l.c){if(isS(m,c))t++;else if(free(c)&&!m[c])f++}if(t>l.T)return{p:`${l.nm} aurait trop de cases de navire`,zone:l.c};if(t+f<l.T)return{p:`${l.nm} n’aurait plus assez de places`,zone:l.c}}
      for(let c=0;c<N;c++)if(isS(m,c)&&D[c].some(x=>isS(m,x)))return{p:'deux navires se toucheraient par un coin',zone:[c,...A[c]]};
      const sh=ships(m);
      for(const s of sh)if(s.q.length>big)return{p:`un navire aurait ${pcs(s.q.length)}, plus que le plus grand de la flotte`,zone:s.q};
      const R=rest(sh),b=top(R);
      for(const s in R)if(R[s]<0)return{p:`il y aurait trop de navires de ${pcs(+s)}`,zone:sh.filter(x=>x.done&&x.q.length===+s).flatMap(x=>x.q)};
      for(const s of sh)if(!s.done&&s.q.length>b)return{p:`un navire aurait au moins ${pcs(s.q.length)}, alors qu’il n’en reste plus d’aussi grand à trouver`,zone:s.q};
      if(b>1&&fits(m,b,sh).length<R[b])return{p:`il n’y aurait plus de place pour ${R[b]>1?`les ${R[b]} navires`:'le navire'} de ${pcs(b)}`,zone:[]};
      return null;
    },
    fini:m=>L.every(l=>l.c.filter(c=>isS(m,c)).length===l.T)};
}
/* rang admis, suite, rang réellement demandé */
const NAV_T={facile:[1,0,1],moyen:[2,0,1],difficile:[2,0,2],expert:[3,3,2]};
function genNav(diff){
  const {n,fleet,extra}=NAV[diff],N=n*n,t0=Date.now(),[max,suite,min]=NAV_T[diff];let best=null,bs=1e9;
  for(let at=0;at<400;at++){
    const el=Date.now()-t0;if(best&&(at>=6||el>1500))break;
    const pl=navRandom(n,fleet);if(!pl)continue;
    const {sol,pc}=pl,giv=new Array(N).fill(0);
    const rowT=range(n).map(r=>range(n).reduce((a,k)=>a+sol[r*n+k],0)),colT=range(n).map(k=>range(n).reduce((a,r)=>a+sol[r*n+k],0));
    const p={n,fleet:fleet.slice(),rowT,colT,giv,sol};
    /* on révèle une case de plus chaque fois que les déductions bloquent */
    let r=CT.mkRun(navK(p),max,suite),k=0;
    while(!r.ok&&k<N){
      const pool=range(N).filter(c=>!giv[c]&&!r.m[c]);if(!pool.length)break;
      const c=pool[Math.random()*pool.length|0];giv[c]=sol[c]?pc[c]:WAT;k++;
      r=CT.mkRun(navK(p),max,suite);
    }
    if(!r.ok)continue;
    /* puis on retire celles qui ne servent plus */
    for(const c of shuffle(range(N).filter(c=>giv[c]))){const g=giv[c];giv[c]=0;const r2=CT.mkRun(navK(p),max,suite);if(r2.ok)r=r2;else giv[c]=g}
    const used=giv.filter(Boolean).length,score=used+(r.t<min?100:0);
    if(score<bs){
      bs=score;
      let x=Math.round(N*extra);for(const c of shuffle(range(N).filter(c=>!giv[c]))){if(x<=0)break;giv[c]=sol[c]?pc[c]:WAT;x--}
      best=p;
    }
  }
  return best;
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
  /* 6. flotte restante, puis case dont une des deux marques est impossible : moteur commun */
  {const x=CT.mkExplain(S,navK(S.p));if(x)return x}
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
  rules:`<ul><li>La flotte à retrouver est dessinée sous la grille.</li><li>Les navires sont droits, horizontaux ou verticaux, et ne se touchent jamais, pas même en diagonale.</li><li>Les nombres au bord donnent le nombre de cases occupées par un navire dans chaque ligne et chaque colonne.</li><li>Certaines cases sont révélées : de l’eau, ou un morceau de navire dont la forme dit s’il s’agit d’un bout, d’un milieu ou d’un navire d’une case.</li></ul><p>Outil Eau : marquez les cases vides, en glissant le doigt pour aller plus vite. Touchez un nombre pour remplir d’eau les cases restantes de sa ligne ou de sa colonne. Un navire terminé, bordé d’eau à ses deux bouts, pâlit dans la flotte.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-navale-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bfeaf4"/><stop offset="1" stop-color="#eafaf6"/></linearGradient><linearGradient id="v-navale-m" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2f9db8"/><stop offset="1" stop-color="#0b4a5e"/></linearGradient><linearGradient id="v-navale-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5b7080"/><stop offset="1" stop-color="#22323d"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-navale-s)"/><circle cx="74" cy="20" r="8" fill="#fff"/><path d="M0 58q12-6 24 0t24 0 24 0 24 0V96H0z" fill="#5fbdd0"/><path d="M12 54h72l-9 18H23z" fill="url(#v-navale-c)"/><path d="M12 54h72l-1.5 3H13.5z" fill="#9db4c2"/><path d="M34 42h26v12H34z" fill="#7e95a3"/><path d="M40 32h14v10H40z" fill="#a9bdc9"/><rect x="45" y="20" width="3" height="13" rx="1" fill="#4d626f"/><path d="M48 21l10 3-10 3z" fill="#e5493c"/><rect x="62" y="46" width="8" height="8" rx="2" fill="#4d626f"/><rect x="68" y="47" width="14" height="2.6" rx="1.3" fill="#33444f"/><rect x="24" y="46" width="8" height="8" rx="2" fill="#4d626f"/><rect x="12" y="47" width="14" height="2.6" rx="1.3" fill="#33444f"/><circle cx="43" cy="37" r="1.3" fill="#24333d"/><circle cx="47" cy="37" r="1.3" fill="#24333d"/><circle cx="51" cy="37" r="1.3" fill="#24333d"/><path d="M0 70q12-7 24 0t24 0 24 0 24 0V96H0z" fill="url(#v-navale-m)"/><path d="M6 82q7-4 14 0t14 0M54 86q7-4 14 0t14 0" stroke="#bdeaf3" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/>`,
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
