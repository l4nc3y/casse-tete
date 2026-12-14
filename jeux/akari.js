/* Casse-tête : Akari (Éclairage). Famille « grilles », contrat en tête de app.js.
   p = {n, wall:[0/1], num:[-1 | 0..4] (chiffre des murs, -1 = sans chiffre), sol:[0/1] (ampoules)} ; S.m : 1 = ampoule, 2 = point. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pic=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const SZ={facile:7,moyen:8,difficile:10,expert:12};
const KEEP={facile:.6,moyen:.4,difficile:.2,expert:0}; /* part minimale des murs qui gardent leur chiffre */
const TF='font-family="Outfit,system-ui,sans-serif" font-weight="600" text-anchor="middle"';
const lvl=S=>CT.LL(akari,S.diff);

/* cases vues depuis chaque case blanche (même ligne ou colonne, jusqu'au premier mur), sans la case elle-même */
function akVis(n,wall){
  const N=n*n,vis=new Array(N);
  for(let c=0;c<N;c++){
    if(wall[c]){vis[c]=[];continue}
    const r=c/n|0,k=c%n,o=[];
    for(let kk=k-1;kk>=0&&!wall[r*n+kk];kk--)o.push(r*n+kk);
    for(let kk=k+1;kk<n&&!wall[r*n+kk];kk++)o.push(r*n+kk);
    for(let rr=r-1;rr>=0&&!wall[rr*n+k];rr--)o.push(rr*n+k);
    for(let rr=r+1;rr<n&&!wall[rr*n+k];rr++)o.push(rr*n+k);
    vis[c]=o;
  }
  return vis;
}
let VP=null,VV=null;
const visOf=p=>{if(VP!==p){VP=p;VV=akVis(p.n,p.wall)}return VV};

function akAllLit(N,wall,bulb,vis){
  const l=new Uint8Array(N);
  for(let c=0;c<N;c++)if(bulb[c]){l[c]=1;for(const x of vis[c])l[x]=1}
  for(let c=0;c<N;c++)if(!wall[c]&&!l[c])return false;
  return true;
}

/* solveur : compte les solutions (jusqu'à limit). Branche sur la case non éclairée qui a le moins de places
   possibles pour l'éclairer, en interdisant les places déjà essayées ; un mur chiffré qui n'a plus que juste
   assez de places les impose. */
function akSolve(n,wall,num,vis,limit,maxNodes,tEnd){
  const N=n*n,O=CT.nb(n).o,whites=[],nw=[],wn=new Array(N);
  for(let c=0;c<N;c++){
    if(wall[c]){if(num[c]>=0)nw.push(c);wn[c]=[];continue}
    whites.push(c);wn[c]=O[c].filter(y=>wall[y]&&num[y]>=0);
  }
  const bulb=new Uint8Array(N),forb=new Uint8Array(N),lit=new Int16Array(N),wb=new Int8Array(N),sols=[];
  let nodes=0,aborted=false;
  const can=c=>{if(lit[c]||forb[c])return false;for(const w of wn[c])if(wb[w]>=num[w])return false;return true};
  const put=(c,d)=>{bulb[c]=d>0?1:0;lit[c]+=d;for(const x of vis[c])lit[x]+=d;for(const w of wn[c])wb[w]+=d};
  const rec=()=>{
    if(++nodes>maxNodes||((nodes&63)===0&&Date.now()>tEnd)){aborted=true;return true}
    let forced=-1;
    for(const w of nw){
      const need=num[w]-wb[w];
      if(need<0)return false;
      if(!need)continue;
      let av=0,first=-1;
      for(const x of O[w])if(!wall[x]&&can(x)){av++;if(first<0)first=x}
      if(av<need)return false;
      if(av===need&&forced<0)forced=first;
    }
    let opts=null;
    if(forced>=0)opts=[forced];
    else{
      let bc=1e9;
      for(const u of whites){
        if(lit[u])continue;
        const o=[];
        if(can(u))o.push(u);
        for(const x of vis[u])if(can(x))o.push(x);
        if(!o.length)return false;
        if(o.length<bc){bc=o.length;opts=o;if(bc===1)break}
      }
      if(!opts){
        for(const w of nw)if(wb[w]!==num[w])return false;
        sols.push(Array.from(bulb));
        return sols.length>=limit;
      }
    }
    const fz=[];let stop=false;
    for(const x of opts){
      put(x,1);stop=rec();put(x,-1);
      if(stop)break;
      if(opts.length>1){forb[x]=1;fz.push(x)}
    }
    for(const x of fz)forb[x]=0;
    return stop;
  };
  rec();
  return{sols,aborted};
}

function akGen(d){
  const n=SZ[d],N=n*n,O=CT.nb(n).o,t0=Date.now(),cap=n>8?12000:30000;
  let fallback=null;
  for(let at=0;at<50;at++){
    /* murs, symétrie centrale */
    const wall=new Array(N).fill(0),target=Math.round(N*(.18+Math.random()*.04));
    let w=0;
    for(const c of shuffle(range(N))){
      if(w>=target)break;
      if(wall[c])continue;
      wall[c]=1;w++;
      const m=N-1-c;if(m!==c){wall[m]=1;w++}
    }
    let vis=akVis(n,wall);
    /* ampoules gloutonnes : chaque case encore dans l'ombre reçoit une ampoule */
    const bulb=new Array(N).fill(0),lit=new Uint8Array(N);
    for(const c of shuffle(range(N))){
      if(wall[c]||lit[c])continue;
      bulb[c]=1;lit[c]=1;for(const x of vis[c])lit[x]=1;
    }
    const numOf=()=>wall.map((v,c)=>v?O[c].reduce((s,y)=>s+bulb[y],0):-1);
    /* unicité avec tous les chiffres ; sinon, un mur posé là où l'autre solution a une ampoule */
    let uniq=false;
    for(let it=0;it<20;it++){
      const r=akSolve(n,wall,numOf(),vis,2,cap*2,t0+2400);
      if(r.aborted)break;
      if(r.sols.length<2){uniq=r.sols.length===1;break}
      const alt=r.sols.find(s=>s.some((v,c)=>v!==bulb[c]));
      if(!alt)break;
      let fixed=false;
      for(const c of shuffle(range(N).filter(c=>alt[c]&&!bulb[c]))){
        wall[c]=1;
        const v2=akVis(n,wall);
        if(akAllLit(N,wall,bulb,v2)){vis=v2;fixed=true;break}
        wall[c]=0;
      }
      if(!fixed||Date.now()-t0>2200)break;
    }
    const num=numOf(),p={n,wall,num,sol:bulb};
    if(!uniq){if(!fallback)fallback=p;if(Date.now()-t0>2200)break;continue}
    /* retrait des chiffres tant que l'unicité tient */
    const walls=shuffle(range(N).filter(c=>wall[c])),minKeep=Math.ceil(KEEP[d]*walls.length);
    let given=walls.length;
    for(const c of walls){
      if(given<=minKeep||Date.now()-t0>2700)break;
      const v=num[c];num[c]=-1;
      const r=akSolve(n,wall,num,vis,2,cap,t0+2800);
      if(!r.aborted&&r.sols.length===1)given--;else num[c]=v;
    }
    return p;
  }
  return fallback;
}

function akState(S){
  const {n,wall,num}=S.p,N=n*n,m=S.m,vis=visOf(S.p),O=CT.nb(n).o;
  const lit=new Uint8Array(N),bad=new Set(),wbad=new Set(),wok=new Set();
  let whites=0,nl=0;
  for(let c=0;c<N;c++)if(!wall[c]&&m[c]===1){lit[c]=1;for(const x of vis[c]){lit[x]=1;if(m[x]===1)bad.add(c)}}
  for(let c=0;c<N;c++){
    if(wall[c]){
      if(num[c]>=0){
        let b=0;for(const y of O[c])if(!wall[y]&&m[y]===1)b++;
        if(b>num[c])wbad.add(c);else if(b===num[c])wok.add(c);
      }
      continue;
    }
    whites++;if(lit[c])nl++;
  }
  return{lit,bad,wbad,wok,whites,nl};
}
function akRender(S){
  const {n,wall,num}=S.p,N=n*n,m=S.m,st=akState(S);let h='';
  for(let c=0;c<N;c++){
    const r=c/n|0,k=c%n;let cl='cell',inner='';
    if(wall[c]){
      cl+=' wall';
      if(st.wbad.has(c))cl+=' bad';else if(st.wok.has(c))cl+=' ok';
      if(num[c]>=0)inner=`<b>${num[c]}</b>`;
    }else{
      if(st.lit[c])cl+=' lit';
      if(m[c]===1){cl+=' bulb'+(st.bad.has(c)?' bad':'');inner=pic('ak-bulb')}
      else if(m[c]===2){cl+=' dot';inner='<i></i>'}
    }
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
  }
  CT.board.className='akari'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${st.nl}/${st.whites} cases éclairées`);
}
function akWon(S){
  const st=akState(S),{wall,num}=S.p;
  if(st.bad.size||st.wbad.size||st.nl!==st.whites)return false;
  for(let c=0;c<wall.length;c++)if(wall[c]&&num[c]>=0&&!st.wok.has(c))return false;
  return true;
}

const akari={
  name:'Akari',alias:'Éclairage',fam:'grilles',ord:11,pal:'ochre',kind:'mark',pens:[['ak-bulb','Ampoule'],['ak-dot','Point']],
  rule:'Placez des ampoules pour éclairer toutes les cases blanches. Deux ampoules ne s’éclairent jamais.',
  rules:`<ul><li>Une ampoule éclaire sa case et, en ligne droite, toute sa ligne et toute sa colonne, jusqu’au premier mur.</li><li>Toutes les cases blanches doivent être éclairées.</li><li>Deux ampoules ne s’éclairent jamais l’une l’autre.</li><li>Le chiffre d’un mur indique combien d’ampoules le touchent, en haut, en bas, à gauche ou à droite. Un mur sans chiffre en touche autant qu’on veut.</li></ul><p>Touchez une case pour y poser une ampoule, encore une fois pour l’enlever. Outil Point : marquez les cases sans ampoule, en glissant le doigt pour aller plus vite. Les ampoules qui se voient et les murs qui ont trop d’ampoules passent en rouge ; un mur satisfait pâlit.</p>`,
  glyph:`<rect x="5" y="5" width="17" height="17" rx="3.5" fill="#fff"/><text x="13.5" y="18" font-size="12" ${TF} fill="var(--field)">1</text><path d="M32 17a8 8 0 0 0-4.7 14.5c.8.6 1.2 1.4 1.2 2.3V35h7v-1.2c0-.9.4-1.7 1.2-2.3A8 8 0 0 0 32 17z" fill="#fff"/><path d="M29 38.5h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M32 8.5v3.2M44.5 25h-3.2M19.5 25h3.2M41 15.5l-2.3 2.3" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="ak-bulb" viewBox="0 0 24 24"><path d="M12 2.6a6.6 6.6 0 0 0-3.9 11.9c.7.5 1.1 1.3 1.1 2.1v1h5.6v-1c0-.8.4-1.6 1.1-2.1A6.6 6.6 0 0 0 12 2.6z" fill="var(--gold)" stroke="var(--gold2)" stroke-width="1" stroke-linejoin="round"/><path d="M9.4 19.1h5.2M10.2 21.3h3.6" stroke="var(--gold2)" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.7" cy="8" r="1.5" fill="#fff" fill-opacity=".55"/></symbol>
<symbol id="ak-dot" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" fill="var(--muted)"/></symbol>`);
    ct.css(`.akari{--akw:light-dark(#2d2a24,#4a463d);display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:1px;background:color-mix(in srgb,var(--muted) 30%,var(--bg));border-radius:10px;overflow:hidden;box-shadow:0 0 0 1.5px color-mix(in srgb,var(--muted) 30%,var(--bg))}
.akari .cell{position:relative;display:grid;place-items:center;background:var(--bg);transition:background-color .15s}
.akari .lit{background:color-mix(in srgb,var(--gold) 24%,var(--bg))}
.akari .wall{background:var(--akw);color:#fff;font:600 calc(var(--cs)*.5)/1 Outfit,system-ui,sans-serif}
.akari .wall b{font-weight:inherit}
.akari .wall.ok b{opacity:.42}
.akari .wall.bad{background:color-mix(in srgb,var(--err) 65%,var(--akw))}
.akari .cell>svg{width:76%;height:76%;pointer-events:none}
.akari .bulb.bad{background:color-mix(in srgb,var(--err) 22%,var(--bg))}
.akari .bulb.bad svg{--gold:var(--err);--gold2:color-mix(in srgb,var(--err) 65%,#000)}
.akari .dot i{width:16%;height:16%;border-radius:50%;background:var(--muted);opacity:.75}`);
  },
  gen:akGen,locked:(S,c)=>!!S.p.wall[c],render:akRender,won:akWon,
  finish:S=>{S.m=S.m.map(v=>v===1?1:0)}
};
(window.CTQ=window.CTQ||[]).push(['akari',akari]);
})();
