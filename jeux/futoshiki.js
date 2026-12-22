/* Casse-tête : Futoshiki (plus grand, plus petit). Jeu à chiffres, rendu et mise en page propres.
   p.h[c] : signe entre c et c+1 (1 : c < c+1, -1 : c > c+1, 0 : aucun) ; p.v[c] : entre c et c+n (1 : haut < bas).
   Réutilise digitSet, les notes et digitHint du moteur (S.sel, S.m, S.notes, p.giv, p.sol, cellMax, peers). */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const SZ={facile:4,moyen:5,difficile:6,expert:7},GIV={facile:.3,moyen:.15,difficile:.05,expert:0};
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
/* modèle de déduction (CT.cdRun) : lignes, colonnes, et la règle des signes */
function futoModel(p){
  const {n}=p,N=n*n,full=(1<<(n+1))-2,{gt,lo,hi}=relsOf(p);
  const init=range(N).map(c=>{let m=0;for(let d=lo[c];d<=n+1-hi[c];d++)m|=1<<d;return m});
  const units=[...range(n).map(r=>({c:range(n).map(j=>r*n+j),d:full,k:'r',nm:`la <b>ligne ${r+1}</b>`})),...range(n).map(k=>({c:range(n).map(j=>j*n+k),d:full,k:'c',nm:`la <b>colonne ${k+1}</b>`}))];
  return{N,units,peers:peersOf(n),init,
    extra(cand,done,tier){
      if(tier!==2)return null;
      for(let a=0;a<N;a++)for(const b of gt[a]){ /* a < b */
        const mx=31-Math.clz32(cand[b]),mn=31-Math.clz32(cand[a]&-cand[a]);
        const ra=done[a]?0:cand[a]&~((1<<mx)-1),rb=done[b]?0:cand[b]&((1<<(mn+1))-1);
        if(ra)return{t:2,kind:'signe',a,b,v:mx,lt:true,rem:[[a,ra]],need:[[b,~cand[b]]]};
        if(rb)return{t:2,kind:'signe',a,b,v:mn,lt:false,rem:[[b,rb]],need:[[a,~cand[a]]]};
      }
      return null;
    },
    say:e=>e.lt?{text:`La case cerclée est plus petite que la case teintée, qui vaut au plus ${e.v}. Barrez ${CT.cdBits(e.rem[0][1]).join(', ')} dans la case cerclée.`,zone:[e.b],focus:[e.a]}
      :{text:`La case cerclée est plus grande que la case teintée, qui vaut au moins ${e.v}. Barrez ${CT.cdBits(e.rem[0][1]).join(', ')} dans la case cerclée.`,zone:[e.a],focus:[e.b]}};
}
const RG={facile:[2,1,2],moyen:[2,2,2],difficile:[3,2,4],expert:[4,3,6]}; /* rang des techniques admises, rang réellement demandé, éliminations d'affilée au plus */
function genFuto(d){
  const n=SZ[d],N=n*n,[max,min,cap]=RG[d],t0=Date.now();let best=null,bt=-1;
  for(let at=0;at<80;at++){
    const sol=latin(n),giv=new Array(N).fill(0),h=new Array(N).fill(0),v=new Array(N).fill(0),p={n,sol,giv,h,v,uniq:true};
    for(const c of shuffle(range(N)).slice(0,Math.round(GIV[d]*N)))giv[c]=sol[c];
    for(let c=0;c<N;c++){
      if(c%n<n-1)h[c]=sol[c]<sol[c+1]?1:-1;
      if(c+n<N)v[c]=sol[c]<sol[c+n]?1:-1;
    }
    /* tous les signes d'abord ; si les déductions bloquent, on donne une case de plus */
    let r=CT.cdRun(futoModel(p),giv,max);
    for(let it=0;it<N&&!r.ok;it++){
      const pool=range(N).filter(c=>!r.st.done[c]);if(!pool.length)break;
      const c=pool[Math.random()*pool.length|0];giv[c]=sol[c];
      r=CT.cdRun(futoModel(p),giv,max);
    }
    if(!r.ok)continue;
    /* retrait des signes, dans un ordre aléatoire, tant que les déductions suffisent */
    let t=r.t;
    for(const [q,c] of shuffle([...range(N).filter(c=>h[c]).map(c=>[0,c]),...range(N).filter(c=>v[c]).map(c=>[1,c])])){
      if(Date.now()-t0>3200)break;
      const A=q?v:h,old=A[c];A[c]=0;
      const r2=CT.cdRun(futoModel(p),giv,max);
      if(r2.ok)t=r2.t;else A[c]=old;
    }
    if(t<=bt){if(Date.now()-t0>2500)break;continue}
    for(let w;(w=CT.cdHeavy(futoModel(p),giv,max,cap));)giv[w.c]=sol[w.c];
    t=CT.cdRun(futoModel(p),giv,max).t;
    if(t>bt){bt=t;best=p}
    if(bt>=min||Date.now()-t0>2500)break;
  }
  return best;
}

/* ---------- aide graduée ----------
   Erreurs (si la solution est unique), puis sur l'état du joueur : case dont la ligne et la colonne ont déjà
   les autres chiffres, plus grand ou plus petit chiffre à une seule place (les signes l'interdisent ailleurs),
   case à un seul candidat grâce aux signes, autre chiffre à une seule place ; sinon piste par les notes. */
function relsOf(p){
  const {n,h,v}=p,N=n*n,gt=range(N).map(()=>[]),lt=range(N).map(()=>[]);
  const rel=(a,b)=>{gt[a].push(b);lt[b].push(a)};
  for(let c=0;c<N;c++){
    if(c%n<n-1){if(h[c]===1)rel(c,c+1);else if(h[c]===-1)rel(c+1,c)}
    if(c+n<N){if(v[c]===1)rel(c,c+n);else if(v[c]===-1)rel(c+n,c)}
  }
  const lo=new Array(N).fill(0),hi=new Array(N).fill(0),on=new Array(N).fill(0);
  const dLo=c=>{if(lo[c])return lo[c];if(on[c])return 1;on[c]=1;let m=0;for(const x of lt[c])m=Math.max(m,dLo(x));on[c]=0;return lo[c]=m+1};
  const dHi=c=>{if(hi[c])return hi[c];if(on[c])return 1;on[c]=1;let m=0;for(const x of gt[c])m=Math.max(m,dHi(x));on[c]=0;return hi[c]=m+1};
  for(let c=0;c<N;c++){dLo(c);dHi(c)}
  return{gt,lt,lo,hi};
}
const digitsOf=(n,m)=>range(n).map(i=>i+1).filter(d=>m&(1<<d));
function futoExplain(S){
  const {n,sol,giv}=S.p,N=n*n,vals=CT.digVals(S),P=peersOf(n),full=(1<<(n+1))-2,{gt,lt,lo,hi}=relsOf(S.p);
  if(S.p.uniq!==false){
    const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
    if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  }
  /* candidats : ligne et colonne, voisins remplis reliés par un signe, longueur des chaînes de signes */
  const info=range(N).map(c=>{
    if(vals[c])return null;
    let rc=full;for(const x of P[c])if(vals[x])rc&=~(1<<vals[x]);
    let U=n+1-hi[c],uw=U<n?'chain':null,L=lo[c],lw=L>1?'chain':null;
    for(const x of gt[c])if(vals[x]&&vals[x]-1<=U){U=vals[x]-1;uw=x}
    for(const x of lt[c])if(vals[x]&&vals[x]+1>=L){L=vals[x]+1;lw=x}
    let b=0;for(let d=Math.max(1,L);d<=Math.min(n,U);d++)b|=1<<d;
    return{rc,U,L,uw,lw,m:rc&b};
  });
  const put=(c,d)=>S=>CT.digitPut(S,c,d);
  const lineName=L=>L<n?`la <b>ligne ${L+1}</b>`:`la <b>colonne ${L-n+1}</b>`;
  const lineCells=L=>L<n?CT.rowCells(S,L):CT.colCells(S,L-n);
  /* 1. ligne et colonne suffisent */
  for(let c=0;c<N;c++){
    const it=info[c];if(!it||!it.rc||(it.rc&(it.rc-1)))continue;
    const r=c/n|0;
    return{steps:[
      {text:`Une case de la <b>ligne ${r+1}</b> n’a plus qu’un chiffre possible : regardez sa ligne et sa colonne.`,zone:CT.rowCells(S,r)},
      {text:`Cette case : sa ligne et sa colonne contiennent déjà ${digitsOf(n,full&~it.rc).join(', ')}. Quel chiffre manque ?`,zone:P[c],focus:[c]}
    ],apply:put(c,digitsOf(n,it.rc)[0])};
  }
  /* chiffre à une seule place dans une ligne ou une colonne (ext : seulement n et 1) */
  const hidden=ext=>{
    for(let L=0;L<2*n;L++){
      const cells=lineCells(L);
      for(let d=1;d<=n;d++){
        if(ext&&d!==1&&d!==n)continue;
        if(cells.some(c=>vals[c]===d))continue;
        const places=cells.filter(c=>info[c]&&info[c].m&(1<<d));
        if(places.length!==1)continue;
        const c=places[0],bySign=cells.filter(x=>x!==c&&info[x]&&(info[x].rc&(1<<d))&&!(info[x].m&(1<<d)));
        const why=d===n&&n>1?`une case plus petite qu’une autre (pointe d’un signe tournée vers elle, directement ou par une chaîne de signes) ne peut pas valoir ${n}`
          :d===1?'une case plus grande qu’une autre ne peut pas valoir 1'
          :`un signe l’interdit, compte tenu des chiffres voisins ou de la longueur des chaînes de signes`;
        return{steps:[
          {text:`Dans ${lineName(L)}, un chiffre n’a plus qu’une place possible.`,zone:cells},
          {text:`C’est le <b>${d}</b>. Sur les autres cases vides, soit leur ${L<n?'colonne':'ligne'} le contient déjà, soit ${why}.`,zone:cells,focus:bySign},
          {text:`Il ne reste que cette case pour le ${d}.`,zone:cells,focus:[c]}
        ],apply:put(c,d)};
      }
    }
    return null;
  };
  let hh=hidden(true);if(hh)return hh;
  /* 2. case à un seul candidat grâce aux signes */
  for(let c=0;c<N;c++){
    const it=info[c];if(!it||!it.m||(it.m&(it.m-1)))continue;
    const r=c/n|0,parts=[],near=[];
    if(it.uw==='chain')parts.push(`${hi[c]>2?`par une chaîne de signes, elle est plus petite que ${hi[c]-1} cases de plus en plus grandes`:'elle est plus petite qu’une case voisine'} : elle vaut au plus <b>${it.U}</b>`);
    else if(it.uw!==null){parts.push(`elle est plus petite que le ${vals[it.uw]} voisin : elle vaut au plus <b>${it.U}</b>`);near.push(it.uw)}
    if(it.lw==='chain')parts.push(`${lo[c]>2?`par une chaîne de signes, elle est plus grande que ${lo[c]-1} cases de plus en plus petites`:'elle est plus grande qu’une case voisine'} : elle vaut au moins <b>${it.L}</b>`);
    else if(it.lw!==null){parts.push(`elle est plus grande que le ${vals[it.lw]} voisin : elle vaut au moins <b>${it.L}</b>`);near.push(it.lw)}
    const ex=digitsOf(n,full&~it.rc);
    if(ex.length)parts.push(`sa ligne et sa colonne contiennent déjà ${ex.join(', ')}`);
    return{steps:[
      {text:`Une case de la <b>ligne ${r+1}</b> n’a plus qu’un chiffre possible, grâce aux signes qui l’entourent.`,zone:CT.rowCells(S,r)},
      {text:`Cette case : ${parts.join(' ; ')}. Quel chiffre reste-t-il ?`,zone:P[c],focus:[c,...near]}
    ],apply:put(c,digitsOf(n,it.m)[0])};
  }
  hh=hidden(false);if(hh)return hh;
  /* 3. signes entre cases vides, paires, triplets, rectangles, pivots : moteur commun */
  {const x=CT.cdExplain(S,futoModel(S.p));if(x)return x}
  /* 4. piste générale */
  let best=-1;
  for(let c=0;c<N;c++)if(info[c]&&info[c].m&&(best<0||pop(info[c].m)<pop(info[best].m)))best=c;
  if(best<0){best=range(N).find(c=>!vals[c]);if(best===undefined)return null}
  const r=best/n|0;
  return{steps:[
    {text:`Pas de déduction simple. Notez les candidats (mode Notes) de la <b>ligne ${r+1}</b> : une case plus petite qu’une voisine ne peut pas valoir ${n}, une case plus grande ne peut pas valoir 1.`,zone:CT.rowCells(S,r)},
    {text:info[best]&&info[best].m?`Cette case n’a que ${pop(info[best].m)} possibilités : ${digitsOf(n,info[best].m).join(', ')}.`:'Commencez par cette case.',zone:CT.rowCells(S,r),focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}

/* ---------- règles et rendu ---------- */
function futoBad(S,vals,viol){
  const {n,h,v}=S.p,N=n*n,bad=new Set();
  for(let c=0;c<N;c++){
    const x=vals[c];if(!x)continue;
    const r=c/n|0,k=c%n;
    for(let j=0;j<n;j++){
      const a=r*n+j,b=j*n+k;
      if(a!==c&&vals[a]===x)bad.add(c);
      if(b!==c&&vals[b]===x)bad.add(c);
    }
  }
  const test=(a,b,s,key)=>{
    if(!s||!vals[a]||!vals[b])return;
    if(s===1?vals[a]>=vals[b]:vals[a]<=vals[b]){bad.add(a);bad.add(b);if(viol)viol.add(key)}
  };
  for(let c=0;c<N;c++){
    if(c%n<n-1)test(c,c+1,h[c],'h'+c);
    if(c+n<N)test(c,c+n,v[c],'v'+c);
  }
  return bad;
}
const PC={};
function peersOf(n){
  if(PC[n])return PC[n];
  return PC[n]=range(n*n).map(c=>{const r=c/n|0,k=c%n,o=[];for(let j=0;j<n;j++){if(j!==k)o.push(r*n+j);if(j!==r)o.push(j*n+k)}return o});
}
const SIGN={lt:'M16 4.5 8 12l8 7.5',gt:'M8 4.5l8 7.5-8 7.5',up:'M4.5 16 12 8l7.5 8',dn:'M4.5 8 12 16l7.5-8'};
const sign=(t,x)=>`<svg viewBox="0 0 24 24" class="${x?'x':''}" aria-hidden="true"><path d="${SIGN[t]}"/></svg>`;
function renderFuto(S){
  const {n,giv,h,v}=S.p,N=n*n,vals=CT.digVals(S),viol=new Set(),bad=futoBad(S,vals,viol);
  const sel=S.sel>=0&&!S.done?S.sel:-1,zone=sel>=0?new Set(peersOf(n)[sel]):null,nine=n>6;
  let out='',filled=0;
  for(let R=0;R<2*n-1;R++)for(let K=0;K<2*n-1;K++){
    const r=R>>1,k=K>>1,c=r*n+k;
    if(!(R&1)&&!(K&1)){
      let cl='cell',inner='';
      if(giv[c])cl+=' giv';
      if(c===sel)cl+=' sel';else if(zone&&zone.has(c))cl+=' same-r';
      if(bad.has(c))cl+=' bad';
      if(c===CT.flash)cl+=' flash';
      if(vals[c]){filled++;inner=`<b>${vals[c]}</b>`}
      else if(S.notes[c])inner=`<span class="notes${nine?' n9':''}">`+range(n).map(i=>`<i>${S.notes[c]&(1<<(i+1))?i+1:''}</i>`).join('')+'</span>';
      out+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
    }
    else if(!(R&1))out+=`<div class="fg">${h[c]?sign(h[c]===1?'lt':'gt',viol.has('h'+c)):''}</div>`;
    else if(!(K&1))out+=`<div class="fg">${v[c]?sign(v[c]===1?'up':'dn',viol.has('v'+c)):''}</div>`;
    else out+='<div class="fg"></div>';
  }
  CT.board.className='futo'+(S.done?' won':'');CT.board.innerHTML=out;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${filled}/${N} cases`);
}
function fitFuto(S,W,H){
  const n=S.p.n,cs=Math.max(20,Math.min(64,Math.floor(Math.min(W,H)/(n+(n-1)*.45)))),g=Math.floor(cs*.45);
  const tpl=`repeat(${n-1},${cs}px ${g}px) ${cs}px`;
  CT.cs=cs;
  CT.board.style.cssText=`--n:${n};--cs:${cs}px;--g:${g}px;grid-template-columns:${tpl};grid-template-rows:${tpl}`;
}
const T='font-family="Outfit,system-ui,sans-serif" font-weight="600" fill="#fff" text-anchor="middle"';

const spec={
  name:'Futoshiki',alias:'Plus grand, plus petit',fam:'grilles',ord:9,pal:'basalt',kind:'digit',
  get max(){const S=CT&&CT.S;return S&&S.g==='futoshiki'&&S.p?S.p.n:7},
  get fullAt(){return this.max},
  rule:'Un chiffre de 1 à n par ligne et par colonne, en respectant les signes plus grand et plus petit entre les cases.',
  rules:`<ul><li>Une grille de n × n cases reçoit les chiffres de 1 à n, une seule fois par ligne et par colonne.</li><li>Un signe entre deux cases voisines indique laquelle porte le plus grand chiffre : la pointe du signe est tournée vers le plus petit.</li><li>Certains chiffres sont donnés au départ, de moins en moins selon le niveau.</li></ul><p>Touchez une case puis un chiffre du pavé. Mode Notes : notez les chiffres possibles ; un chiffre posé efface les notes devenues impossibles dans sa ligne et sa colonne. Un signe non respecté passe en rouge.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner ; l’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-futoshiki-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7480d6"/><stop offset="1" stop-color="#30397c"/></linearGradient><linearGradient id="v-futoshiki-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#dfe3fb"/></linearGradient><linearGradient id="v-futoshiki-y" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0c4"/><stop offset="1" stop-color="#f0cf80"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-futoshiki-b)"/><rect x="11" y="13.03" width="29" height="29" rx="5.22" fill="rgba(0,0,0,.28)"/><rect x="11" y="11" width="29" height="29" rx="5.22" fill="url(#v-futoshiki-w)"/><rect x="13.32" y="12.45" width="24.36" height="2.9" rx="1.45" fill="#fff" fill-opacity=".45"/><rect x="56" y="13.03" width="29" height="29" rx="5.22" fill="rgba(0,0,0,.28)"/><rect x="56" y="11" width="29" height="29" rx="5.22" fill="url(#v-futoshiki-y)"/><rect x="58.32" y="12.45" width="24.36" height="2.9" rx="1.45" fill="#fff" fill-opacity=".45"/><rect x="11" y="58.03" width="29" height="29" rx="5.22" fill="rgba(0,0,0,.28)"/><rect x="11" y="56" width="29" height="29" rx="5.22" fill="url(#v-futoshiki-y)"/><rect x="13.32" y="57.45" width="24.36" height="2.9" rx="1.45" fill="#fff" fill-opacity=".45"/><rect x="56" y="58.03" width="29" height="29" rx="5.22" fill="rgba(0,0,0,.28)"/><rect x="56" y="56" width="29" height="29" rx="5.22" fill="url(#v-futoshiki-w)"/><rect x="58.32" y="57.45" width="24.36" height="2.9" rx="1.45" fill="#fff" fill-opacity=".45"/><text x="25.5" y="33" font-size="20" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a44a0">2</text><text x="70.5" y="33" font-size="20" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a3d08">5</text><text x="25.5" y="78" font-size="20" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a3d08">4</text><text x="70.5" y="78" font-size="20" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a44a0">1</text><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M51 19.5 45 25.5l6 6M45 64.5l6 6-6 6M19.5 51l6-6 6 6"/></g>`,
  glyph:`<rect x="5" y="5" width="15" height="15" rx="3.5" fill="#fff" fill-opacity=".9"/><rect x="28" y="5" width="15" height="15" rx="3.5" fill="#fff" fill-opacity=".35"/><rect x="5" y="28" width="15" height="15" rx="3.5" fill="#fff" fill-opacity=".35"/><rect x="28" y="28" width="15" height="15" rx="3.5" fill="#fff" fill-opacity=".9"/>`+
    `<path d="M26 9.5l-3.5 3 3.5 3M9 25.5l3.5-3 3.5 3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`+
    `<g ${T}><text x="12.5" y="16.5" font-size="11" style="fill:var(--field)">1</text><text x="35.5" y="39.5" font-size="11" style="fill:var(--field)">3</text></g>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){
    CT=ct;if(ready)return;ready=true;
    ct.css(`.futo{display:grid;position:relative;isolation:isolate}
.futo::before{content:"";position:absolute;inset:-9px;z-index:-1;border-radius:18px;background:var(--tx-grain),linear-gradient(160deg,light-dark(#7480cf,#2f3873),light-dark(#4b56a4,#1a2049));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 20px 36px -10px var(--shd)}
.futo .cell{position:relative;background:linear-gradient(165deg,light-dark(#ffffff,#3a4378),light-dark(#e4e7fa,#2b3362));border-radius:calc(var(--cs)*.2);display:grid;place-items:center;font:600 calc(var(--cs)*.55)/1 Outfit,system-ui,sans-serif;color:light-dark(#3a44a0,#c3c9ff);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 0 light-dark(rgba(40,50,130,.18),rgba(0,0,0,.3)),0 2px 4px rgba(10,15,60,.32)}
.futo .cell b{font-weight:inherit;position:relative}
.futo .giv{background:linear-gradient(165deg,light-dark(#fdf3d6,#8c93c9),light-dark(#f0dca6,#6c74ad));color:light-dark(#3a2c08,#0f1330)}
.futo .same-r{background:linear-gradient(165deg,light-dark(#dfe4ff,#4b569c),light-dark(#c6cefa,#3b4585))}
.futo .giv.same-r{background:linear-gradient(165deg,light-dark(#f6e4b0,#a0a7dc),light-dark(#e6ca82,#7f87c2))}
.futo .sel{background:linear-gradient(165deg,light-dark(#cfd7ff,#6370c2),light-dark(#b0bbfb,#5260ae));box-shadow:0 0 0 2.5px light-dark(#ffcf4d,#ffd970),0 3px 8px rgba(10,15,60,.45)}
.futo .bad{color:var(--err);background:color-mix(in srgb,var(--err) 26%,light-dark(#fff,#2b3362))}
.futo .fg{display:grid;place-items:center;pointer-events:none}
.futo .fg svg{width:calc(var(--g)*1.35);height:calc(var(--g)*1.35);overflow:visible;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 0 rgba(10,15,60,.6))}
.futo .fg svg.x{stroke:light-dark(#ffb1a8,#ff8c82)}`);
  },
  gen:genFuto,render:renderFuto,fit:fitFuto,explain:futoExplain,
  bad:(S,vals)=>futoBad(S,vals,null),
  cellMax:S=>S.p.n,
  peers:(S,c)=>peersOf(S.p.n)[c],
  zone:(S,c)=>new Set(peersOf(S.p.n)[c])
};
(window.CTQ=window.CTQ||[]).push(['futoshiki',spec]);
})();
