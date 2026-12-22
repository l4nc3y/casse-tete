/* Casse-tête : Allume-tout (petits jeux). Toucher une case inverse elle et ses quatre voisines.
   Indice : résolution par élimination de Gauss sur GF(2), solution la plus courte de l'espace des solutions. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const SZ={facile:[4,5],moyen:[5,8],difficile:[6,12],expert:[7,17]}; /* côté, touchers aléatoires */
const lvl=S=>CT.LL(spec,S.diff);

/* presses (0/1 par case) qui éteignent la grille l, la plus courte ; null si impossible */
function solve(n,l){
  const N=n*n,O=CT.nb(n).o;
  const M=range(N).map(i=>{const r=new Uint8Array(N+1);r[i]=1;for(const y of O[i])r[y]=1;r[N]=l[i]?1:0;return r});
  const pivRow=new Int32Array(N).fill(-1);
  let row=0;
  for(let col=0;col<N&&row<N;col++){
    let p=-1;for(let r=row;r<N;r++)if(M[r][col]){p=r;break}
    if(p<0)continue;
    const t=M[row];M[row]=M[p];M[p]=t;
    for(let r=0;r<N;r++)if(r!==row&&M[r][col])for(let k=col;k<=N;k++)M[r][k]^=M[row][k];
    pivRow[col]=row;row++;
  }
  for(let r=row;r<N;r++)if(M[r][N])return null;
  const free=range(N).filter(c=>pivRow[c]<0);
  if(free.length>12)free.length=12; /* garde-fou : jamais atteint pour 4 à 7 */
  let best=null,bw=N+1;
  for(let mask=0;mask<(1<<free.length);mask++){
    const x=new Array(N).fill(0);
    free.forEach((f,i)=>{if(mask>>i&1)x[f]=1});
    for(let col=0;col<N;col++){
      const r=pivRow[col];if(r<0)continue;
      let v=M[r][N];
      for(const f of free)if(x[f]&&M[r][f])v^=1;
      x[col]=v;
    }
    let w=0;for(const v of x)w+=v;
    if(w<bw){bw=w;best=x}
  }
  return best;
}
function press(n,l,c){const O=CT.nb(n).o;l[c]^=1;for(const y of O[c])l[y]^=1}

/* ---------- aide graduée : méthode « éteindre ligne par ligne » ----------
   Toucher la case sous une case allumée l'éteint sans toucher aux lignes du dessus. Quand seule la
   dernière ligne reste allumée, certaines cases de la première ligne (trouvées par essai des 2^n choix,
   puis descente simulée) règlent ce reste. */
function chaseMask(n,l){
  let best=null;
  for(let mask=0;mask<(1<<n);mask++){
    const x=l.slice();
    for(let k=0;k<n;k++)if(mask>>k&1)press(n,x,k);
    for(let r=0;r<n-1;r++)for(let k=0;k<n;k++)if(x[r*n+k])press(n,x,(r+1)*n+k);
    if(x.some(Boolean))continue;
    const cells=range(n).filter(k=>mask>>k&1);
    if(!best||cells.length<best.length)best=cells;
  }
  return best;
}
function explain(S){
  const n=S.p.n,l=S.st.l;
  let r=-1;
  for(let i=0;i<n-1&&r<0;i++)for(let k=0;k<n;k++)if(l[i*n+k]){r=i;break}
  if(r>=0){
    const row=CT.rowCells(S,r),c=row.find(x=>l[x]),below=c+n;
    return{steps:[
      {text:`Méthode : éteignez la grille ligne par ligne, de haut en bas. La <b>ligne ${r+1}</b> est la première qui a encore des cases allumées.`,zone:row},
      {text:'Cette case est allumée. Quelle case toucher pour l’éteindre sans rallumer les lignes du dessus ?',zone:row,focus:[c]},
      {text:'Touchez la case juste en dessous : elle inverse la case allumée et ne touche à aucune ligne plus haute.',zone:[c],focus:[below]}
    ],apply:S=>{CT.snap();press(n,S.st.l,below);S.st.n++;return below},label:'Toucher cette case'};
  }
  const m=chaseMask(n,l);
  if(!m||!m.length)return null;
  return{steps:[
    {text:'Il ne reste des cases allumées que sur la dernière ligne. Astuce : on touche certaines cases de la <b>première ligne</b>, puis on refait la descente ligne par ligne.',zone:CT.rowCells(S,n-1)},
    {text:`Touchez ${m.length>1?'les cases cerclées':'la case cerclée'} de la première ligne, puis éteignez de nouveau ligne par ligne, de haut en bas : la dernière ligne s’éteindra en même temps.`,zone:CT.rowCells(S,0),focus:m}
  ],apply:S=>{CT.snap();for(const c of m){press(n,S.st.l,c);S.st.n++}return m[0]},label:m.length>1?'Toucher ces cases':'Toucher cette case'};
}

function render(S){
  const {n}=S.p,l=S.st.l;let o='';
  for(let c=0;c<n*n;c++){
    const r=c/n|0,k=c%n;let cl='cell'+(l[c]?' on':'');
    if(c===CT.flash)cl+=' flash';
    o+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}"></div>`;
  }
  CT.board.className='lum'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=o;CT.flash=-1;
  const k=S.st.n;
  CT.sub(`${lvl(S)} · ${k} coup${k>1?'s':''}`);
}

const spec={
  name:'Allume-tout',alias:'Éteindre la grille',fam:'petits',ord:3,pal:'ochre',noun:'partie',
  label:d=>`${SZ[d][0]} × ${SZ[d][0]}`,
  rule:'Toucher une case inverse elle et ses quatre voisines. Éteignez toute la grille.',
  rules:`<ul><li>Toucher une case l’allume si elle est éteinte, l’éteint si elle est allumée.</li><li>Ses voisines du haut, du bas, de gauche et de droite s’inversent en même temps.</li><li>Le but est d’éteindre toutes les cases.</li></ul><p>L’ordre des touchers ne compte pas, et toucher deux fois la même case revient à ne rien faire. L’indice enseigne la méthode « ligne par ligne » : d’abord la ligne à traiter, puis la case à toucher.</p>`,
  vignette:`<defs><linearGradient id="v-allume-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#332c3f"/><stop offset="1" stop-color="#120f18"/></linearGradient><radialGradient id="v-allume-o" cx=".5" cy=".42" r=".75"><stop stop-color="#fffdf0"/><stop offset=".35" stop-color="#ffe48a"/><stop offset=".75" stop-color="#ffb733"/><stop offset="1" stop-color="#e8741c"/></radialGradient><linearGradient id="v-allume-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5c546e"/><stop offset="1" stop-color="#2c2738"/></linearGradient><radialGradient id="v-allume-g"><stop stop-color="#ffb52e" stop-opacity=".75"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-allume-b)"/><circle cx="48" cy="48" r="50" fill="url(#v-allume-g)"/><rect x="10" y="12.5" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="10" y="10" width="23.4" height="23.4" rx="6" fill="url(#v-allume-f)"/><ellipse cx="21.7" cy="15.5" rx="8" ry="3" fill="#fff" fill-opacity="0.16"/><rect x="36.3" y="12.5" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="36.3" y="10" width="23.4" height="23.4" rx="6" fill="url(#v-allume-o)"/><ellipse cx="48" cy="15.5" rx="8" ry="3" fill="#fff" fill-opacity="0.6"/><rect x="62.6" y="12.5" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="62.6" y="10" width="23.4" height="23.4" rx="6" fill="url(#v-allume-f)"/><ellipse cx="74.3" cy="15.5" rx="8" ry="3" fill="#fff" fill-opacity="0.16"/><rect x="10" y="38.8" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="10" y="36.3" width="23.4" height="23.4" rx="6" fill="url(#v-allume-o)"/><ellipse cx="21.7" cy="41.8" rx="8" ry="3" fill="#fff" fill-opacity="0.6"/><rect x="36.3" y="38.8" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="36.3" y="36.3" width="23.4" height="23.4" rx="6" fill="url(#v-allume-o)"/><ellipse cx="48" cy="41.8" rx="8" ry="3" fill="#fff" fill-opacity="0.6"/><rect x="62.6" y="38.8" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="62.6" y="36.3" width="23.4" height="23.4" rx="6" fill="url(#v-allume-o)"/><ellipse cx="74.3" cy="41.8" rx="8" ry="3" fill="#fff" fill-opacity="0.6"/><rect x="10" y="65.1" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="10" y="62.6" width="23.4" height="23.4" rx="6" fill="url(#v-allume-f)"/><ellipse cx="21.7" cy="68.1" rx="8" ry="3" fill="#fff" fill-opacity="0.16"/><rect x="36.3" y="65.1" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="36.3" y="62.6" width="23.4" height="23.4" rx="6" fill="url(#v-allume-o)"/><ellipse cx="48" cy="68.1" rx="8" ry="3" fill="#fff" fill-opacity="0.6"/><rect x="62.6" y="65.1" width="23.4" height="23.4" rx="6" fill="#000" fill-opacity=".45"/><rect x="62.6" y="62.6" width="23.4" height="23.4" rx="6" fill="url(#v-allume-f)"/><ellipse cx="74.3" cy="68.1" rx="8" ry="3" fill="#fff" fill-opacity="0.16"/>`,
  glyph:`<rect x="5" y="5" width="11" height="11" rx="3" fill="#fff" fill-opacity=".3"/><rect x="18.5" y="5" width="11" height="11" rx="3" fill="#fff"/><rect x="32" y="5" width="11" height="11" rx="3" fill="#fff" fill-opacity=".3"/><rect x="5" y="18.5" width="11" height="11" rx="3" fill="#fff"/><rect x="18.5" y="18.5" width="11" height="11" rx="3" fill="#fff"/><rect x="32" y="18.5" width="11" height="11" rx="3" fill="#fff"/><rect x="5" y="32" width="11" height="11" rx="3" fill="#fff" fill-opacity=".3"/><rect x="18.5" y="32" width="11" height="11" rx="3" fill="#fff"/><rect x="32" y="32" width="11" height="11" rx="3" fill="#fff" fill-opacity=".3"/>`,
  setup(ct){
    CT=ct;
    ct.css(`.lum{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:var(--gap);padding:var(--gap);border-radius:calc(var(--cs)*.32);background:var(--tx-grain),linear-gradient(165deg,#3b3540,#1b1820);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.2),inset 0 0 0 1px rgba(0,0,0,.5),0 0 0 6px #2a2530,0 0 0 7.5px #100d13,0 24px 44px -4px rgba(0,0,0,.8)}
.lum .cell{position:relative;border-radius:calc(var(--cs)*.24);background:radial-gradient(circle at 50% 34%,#57506a,#322d40 70%);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.16),inset 0 -4px 0 rgba(0,0,0,.4),0 2px 3px rgba(0,0,0,.6);transition:box-shadow .18s}
.lum .cell::after{content:"";position:absolute;left:14%;right:14%;top:9%;height:30%;border-radius:50%;background:linear-gradient(rgba(255,255,255,.22),transparent)}
.lum .on{background:radial-gradient(circle at 50% 42%,#fffdf0 0,#ffeb9c 24%,#ffbe3a 58%,#ee7a12 100%);box-shadow:0 0 calc(var(--cs)*.5) calc(var(--cs)*.06) rgba(255,170,40,.6),inset 0 1.5px 0 rgba(255,255,255,.7),inset 0 -4px 0 rgba(160,60,0,.35)}
.lum .on::after{background:linear-gradient(rgba(255,255,255,.75),transparent)}
.lum .flash{animation:lumflash .9s ease 2}
@keyframes lumflash{50%{box-shadow:inset 0 0 0 4px #fff,0 0 0 2px #ffb733}}`);
  },
  gen(d){
    const [n,k]=SZ[d],N=n*n;
    let best=null,bw=-1;
    for(let at=0;at<40;at++){
      const l=new Array(N).fill(0);
      for(const c of shuffle(range(N)).slice(0,k))press(n,l,c);
      if(!l.some(Boolean))continue;
      const s=solve(n,l);if(!s)continue;
      const w=s.reduce((a,b)=>a+b,0);
      if(w>bw){bw=w;best=l}
      if(w>=Math.ceil(k*.7))break;
    }
    return best?{n,l:best}:null;
  },
  init:p=>({st:{l:p.l.slice(),n:0}}),
  render,
  fit(S,W,H){
    const n=S.p.n,gap=n>5?5:6;
    const cs=Math.max(28,Math.min(80,Math.floor((Math.min(W,H)-gap*(n+1))/n)));
    CT.cs=cs;CT.board.style.cssText=`--n:${n};--cs:${cs}px;--gap:${gap}px`;
  },
  down(S,e){
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i;
    CT.snap();press(S.p.n,S.st.l,c);S.st.n++;
    CT.render();CT.save();CT.check();
  },
  explain,
  won:S=>S.st.l.every(v=>!v)
};
(window.CTQ=window.CTQ||[]).push(['allume',spec]);
})();
