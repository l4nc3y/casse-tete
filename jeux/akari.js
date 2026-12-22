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

/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function akK(p,vis=visOf(p)){
  const {n,wall,num}=p,N=n*n,O=CT.nb(n).o,nw=range(N).filter(c=>wall[c]&&num[c]>=0),wh=range(N).filter(c=>!wall[c]);
  const wn=range(N).map(c=>wall[c]?[]:O[c].filter(y=>wall[y]&&num[y]>=0));
  const st=m=>{
    const lit=new Uint8Array(N);for(const c of wh)if(m[c]===1){lit[c]=1;for(const x of vis[c])lit[x]=1}
    const nb=new Int8Array(N);for(const w of nw)for(const y of O[w])if(!wall[y]&&m[y]===1)nb[w]++;
    return{lit,nb,can:c=>!m[c]&&!lit[c]&&!wn[c].some(w=>nb[w]>=num[w])};
  };
  return{N,free:c=>!wall[c],vals:[1,2],nom:{1:'une ampoule',2:'un point'},near:c=>[...O[c],...vis[c]],
    skip:m=>{const s=st(m);return c=>!s.can(c)},
    ded(m){
      const {lit,nb,can}=st(m);
      for(const w of nw){
        const q=num[w]-nb[w];if(q<0)continue;
        const f=O[w].filter(y=>!wall[y]&&can(y));
        if(q&&f.length===q)return{t:1,cells:f,v:1,zone:[w,...O[w]],p:`le mur ${num[w]} n’a plus que les places qu’il lui faut : ce sont des ampoules`};
        if(!q){const e=O[w].filter(y=>!wall[y]&&!m[y]&&!lit[y]);if(e.length)return{t:1,cells:e,v:2,zone:[w,...O[w]],p:`le mur ${num[w]} a son compte : pas d’ampoule sur ses autres côtés`}}
      }
      for(const u of wh){
        if(lit[u])continue;
        let s=can(u)?u:-1,k=s<0?0:1;for(const x of vis[u])if(can(x)){k++;s=x;if(k>1)break}
        if(k===1)return{t:1,cells:[s],v:1,zone:[u,...vis[u]],p:'une case dans l’ombre ne peut plus être éclairée que d’un seul endroit'};
      }
      return null;
    },
    non(m){
      for(const c of wh)if(m[c]===1){const x=vis[c].find(x=>m[x]===1);if(x!==undefined)return{p:'deux ampoules s’éclaireraient',zone:[c,x]}}
      const {lit,nb,can}=st(m);
      for(const w of nw){if(nb[w]>num[w])return{p:`le mur ${num[w]} aurait trop d’ampoules`,zone:[w,...O[w]]};if(nb[w]+O[w].filter(y=>!wall[y]&&can(y)).length<num[w])return{p:`le mur ${num[w]} n’aurait plus assez de places pour ses ampoules`,zone:[w,...O[w]]}}
      for(const u of wh)if(!lit[u]&&!can(u)&&!vis[u].some(can))return{p:'une case ne pourrait plus être éclairée de nulle part',zone:[u,...vis[u]]};
      return null;
    },
    fini(m){const {lit,nb}=st(m);return wh.every(c=>lit[c])&&nw.every(w=>nb[w]===num[w])}};
}
const AT={facile:[1,0,1],moyen:[2,0,2],difficile:[2,0,2],expert:[3,4,4]}; /* rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
function akGen(d){
  const n=SZ[d],N=n*n,O=CT.nb(n).o,t0=Date.now(),[max,suite,min]=AT[d];
  let best=null,bt=-1;
  for(let at=0;at<20000;at++){
    const el=Date.now()-t0;if(best&&(bt>=min||el>2400)||el>9000)break;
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
    /* tous les chiffres d'abord ; un mur de plus dans une zone où les déductions bloquent */
    const run=num=>CT.mkRun(akK({n,wall,num},vis),max,suite);
    let r=run(numOf());
    for(let it=0;it<14&&!r.ok;it++){
      const pool=range(N).filter(c=>!wall[c]&&!bulb[c]&&!r.m[c]);if(!pool.length)break;
      let fixed=false;
      for(const c of shuffle(pool).slice(0,8)){
        wall[c]=1;const v2=akVis(n,wall);
        if(akAllLit(N,wall,bulb,v2)){vis=v2;fixed=true;break}
        wall[c]=0;
      }
      if(!fixed)break;
      r=run(numOf());
    }
    if(!r.ok||wall.reduce((a,b)=>a+b,0)>N*.3)continue;
    const num=numOf();let t=r.t;
    if(r.m.some((v,c)=>(v===1)!==(bulb[c]===1)))continue;
    /* retrait des chiffres tant que les déductions suffisent */
    const walls=shuffle(range(N).filter(c=>wall[c])),minKeep=Math.ceil(KEEP[d]*walls.length);
    let given=walls.length;
    for(const c of walls){
      if(given<=minKeep||Date.now()-t0>3500)break;
      const v=num[c];num[c]=-1;
      const r2=run(num);
      if(r2.ok){given--;t=r2.t}else num[c]=v;
    }
    if(t>bt){bt=t;best={n,wall,num,sol:bulb}}
  }
  return best;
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

/* ---------- aide graduée ---------- */
/* pose la valeur v sur plusieurs cases en un seul coup annulable ; renvoie la première */
function akPut(S,cells,v){
  const grp=cells.map(c=>[c,S.m[c]]);
  for(const c of cells)S.m[c]=v;
  CT.pushHist(grp);
  return cells[0];
}
const pl=(k,s)=>k>1?s+'s':s;
/* ordre : ampoules qui se voient, mur trop entouré, autres erreurs ; puis mur qui n'a plus que ses places,
   mur complet (ou 0) dont les voisines restent libres, case dans l'ombre éclairable d'un seul endroit ;
   sinon la case la plus contrainte et l'ampoule de la solution */
function akExplain(S){
  const {n,wall,num,sol}=S.p,N=n*n,m=S.m,vis=visOf(S.p),O=CT.nb(n).o;
  const isB=c=>!wall[c]&&m[c]===1;
  const around=w=>O[w].filter(y=>!wall[y]);
  const nB=w=>around(w).filter(isB).length;
  const seg=(a,b)=>{const lo=Math.min(a,b),hi=Math.max(a,b),st=(a/n|0)===(b/n|0)?1:n,o=[];for(let c=lo;c<=hi;c+=st)o.push(c);return o};
  /* erreurs */
  for(let c=0;c<N;c++)if(isB(c))for(const x of vis[c])if(isB(x)){
    const bad=!sol[c]?c:!sol[x]?x:-1;
    if(bad<0)continue;
    const z=seg(c,x);
    return{steps:[
      {text:'Deux ampoules s’éclairent l’une l’autre : elles sont sur la même ligne ou la même colonne, sans mur entre elles. C’est interdit.',zone:z,focus:[c,x]},
      {text:'Celle-ci est de trop.',zone:z,focus:[bad]}
    ],apply:S=>CT.markPut(S,bad),label:'Corriger'};
  }
  for(let w=0;w<N;w++){
    if(!wall[w]||num[w]<0||nB(w)<=num[w])continue;
    const bs=around(w).filter(isB),bad=bs.find(c=>!sol[c]);
    if(bad===undefined)continue;
    const z=[w,...around(w)];
    return{steps:[
      {text:`Ce mur porte le chiffre <b>${num[w]}</b>, mais ${bs.length} ${pl(bs.length,'ampoule')} le ${bs.length>1?'touchent':'touche'}.`,zone:z,focus:[w]},
      {text:'Celle-ci est de trop.',zone:z,focus:[bad]}
    ],apply:S=>CT.markPut(S,bad),label:'Corriger'};
  }
  const wrong=range(N).filter(c=>!wall[c]&&((m[c]===1&&!sol[c])||(m[c]===2&&sol[c])));
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  /* état : cases éclairées, places encore possibles pour une ampoule */
  const lit=new Uint8Array(N);
  for(let c=0;c<N;c++)if(isB(c)){lit[c]=1;for(const x of vis[c])lit[x]=1}
  const sat=w=>num[w]>=0&&nB(w)>=num[w];
  const cand=c=>!wall[c]&&m[c]===0&&!lit[c]&&!O[c].some(w=>wall[w]&&sat(w));
  /* mur qui n'a plus que juste assez de places */
  for(let w=0;w<N;w++){
    if(!wall[w]||num[w]<0)continue;
    const need=num[w]-nB(w);if(need<=0)continue;
    const fr=around(w).filter(cand);
    if(fr.length!==need)continue;
    const z=[w,...around(w)];
    return{steps:[
      {text:'Regardez ce mur chiffré : comptez les ampoules qui lui manquent et les places où elles peuvent encore aller.',zone:z,focus:[w]},
      {text:`Il lui manque <b>${need}</b> ${pl(need,'ampoule')} et il ne reste que ${need} ${pl(need,'place')} ${pl(need,'possible')} autour de lui ; les autres voisines sont des murs, déjà éclairées, marquées d’un point ou interdites par un autre mur. ${need>1?'Toutes reçoivent':'Elle reçoit'} une ampoule.`,zone:z,focus:fr}
    ],apply:S=>akPut(S,fr,1)};
  }
  /* mur qui a déjà son compte (ou mur 0) : ses voisines libres n'auront pas d'ampoule */
  for(let w=0;w<N;w++){
    if(!wall[w]||!sat(w))continue;
    const fr=around(w).filter(c=>m[c]===0&&!lit[c]);
    if(!fr.length)continue;
    const z=[w,...around(w)];
    const t=num[w]===0?'Un mur marqué <b>0</b> ne touche aucune ampoule.':`Ce mur a déjà ses <b>${num[w]}</b> ${pl(num[w],'ampoule')}.`;
    return{steps:[
      {text:'Regardez ce mur chiffré et comptez les ampoules qui le touchent déjà. Que peut-on dire de ses voisines encore libres ?',zone:z,focus:[w]},
      {text:`${t} Ses voisines encore libres ne peuvent donc pas recevoir d’ampoule : marquez-les d’un point.`,zone:z,focus:fr}
    ],apply:S=>akPut(S,fr,2),label:'Marquer les points'};
  }
  /* case dans l'ombre : d'où peut-elle encore être éclairée ? */
  let best=null;
  for(let u=0;u<N;u++){
    if(wall[u]||lit[u])continue;
    const src=[];
    if(cand(u))src.push(u);
    for(const x of vis[u])if(cand(x))src.push(x);
    if(!src.length)continue;
    if(!best||src.length<best.src.length)best={u,src};
    if(src.length===1)break;
  }
  if(!best)return null;
  const {u,src}=best,line=[u,...vis[u]];
  if(src.length===1){
    const s=src[0];
    return{steps:[
      {text:'Une case encore dans l’ombre ne peut plus être éclairée que d’un seul endroit. Rappel : une ampoule éclaire toute sa ligne et toute sa colonne, jusqu’au premier mur.',zone:line},
      {text:'Cette case doit être éclairée. Dans sa ligne et sa colonne, les autres places sont exclues : déjà éclairées, marquées d’un point ou à côté d’un mur qui a son compte.',zone:line,focus:[u]},
      {text:s===u?'Il ne reste qu’elle-même : elle reçoit l’ampoule.':'Il ne reste que cette case : l’ampoule va ici.',zone:line,focus:[s]}
    ],apply:S=>akPut(S,[s],1)};
  }
  /* case dont une des deux marques est impossible : moteur commun */
  {const x=CT.mkExplain(S,akK(S.p));if(x)return x}
  const s=src.find(c=>sol[c]);
  if(s===undefined)return null;
  return{steps:[
    {text:'Pas de déduction immédiate. Prenez cette case dans l’ombre et listez les endroits d’où elle peut être éclairée ; essayez-en un et voyez s’il mène à une contradiction.',zone:line,focus:[u]},
    {text:`Elle peut être éclairée depuis ${src.length} endroits. Le bon est celui-ci.`,zone:line,focus:[s]}
  ],apply:S=>akPut(S,[s],1)};
}

const akari={
  name:'Akari',alias:'Éclairage',fam:'grilles',ord:11,pal:'ochre',kind:'mark',pens:[['ak-bulb','Ampoule'],['ak-dot','Point']],
  rule:'Placez des ampoules pour éclairer toutes les cases blanches. Deux ampoules ne s’éclairent jamais.',
  rules:`<ul><li>Une ampoule éclaire sa case et, en ligne droite, toute sa ligne et toute sa colonne, jusqu’au premier mur.</li><li>Toutes les cases blanches doivent être éclairées.</li><li>Deux ampoules ne s’éclairent jamais l’une l’autre.</li><li>Le chiffre d’un mur indique combien d’ampoules le touchent, en haut, en bas, à gauche ou à droite. Un mur sans chiffre en touche autant qu’on veut.</li></ul><p>Touchez une case pour y poser une ampoule, encore une fois pour l’enlever. Outil Point : marquez les cases sans ampoule, en glissant le doigt pour aller plus vite. Les ampoules qui se voient et les murs qui ont trop d’ampoules passent en rouge ; un mur satisfait pâlit. Indice : une piste d’abord, puis une piste plus précise ; « Montrer le coup » le joue.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-akari-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b2740"/><stop offset="1" stop-color="#141019"/></linearGradient><radialGradient id="v-akari-g"><stop stop-color="#ffd45e" stop-opacity=".95"/><stop offset=".45" stop-color="#ffb52e" stop-opacity=".4"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient><radialGradient id="v-akari-l" cx=".36" cy=".28" r=".8"><stop stop-color="#fffdf0"/><stop offset=".45" stop-color="#ffe07a"/><stop offset="1" stop-color="#f5a51c"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-akari-b)"/><rect x="6" y="6" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="27.5" y="6" width="19.5" height="19.5" rx="3" fill="#0b090f"/><rect x="49" y="6" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="70.5" y="6" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="6" y="27.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="27.5" y="27.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="49" y="27.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="70.5" y="27.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="6" y="49" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="27.5" y="49" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="49" y="49" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="70.5" y="49" width="19.5" height="19.5" rx="3" fill="#0b090f"/><rect x="6" y="70.5" width="19.5" height="19.5" rx="3" fill="#0b090f"/><rect x="27.5" y="70.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="49" y="70.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><rect x="70.5" y="70.5" width="19.5" height="19.5" rx="3" fill="#fff" fill-opacity=".07"/><text x="37.3" y="21" font-size="13" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#ffd98a">1</text><circle cx="48" cy="46" r="46" fill="url(#v-akari-g)"/><path d="M48 21a19 19 0 0 0-11 34.5c2.2 1.7 3.5 4 3.5 6.5h15c0-2.5 1.3-4.8 3.5-6.5A19 19 0 0 0 48 21z" fill="url(#v-akari-l)"/><path d="M43 61l-3-15 4 3 4-4 4 4 4-3-3 15" fill="none" stroke="#c26a00" stroke-width="1.8" stroke-linejoin="round"/><rect x="40.5" y="63" width="15" height="4" rx="2" fill="#cfd3da"/><rect x="40.5" y="68" width="15" height="4" rx="2" fill="#9ea4ae"/><rect x="43.5" y="73" width="9" height="3.5" rx="1.7" fill="#6b717b"/>`,
  glyph:`<rect x="5" y="5" width="17" height="17" rx="3.5" fill="#fff"/><text x="13.5" y="18" font-size="12" ${TF} fill="var(--field)">1</text><path d="M32 17a8 8 0 0 0-4.7 14.5c.8.6 1.2 1.4 1.2 2.3V35h7v-1.2c0-.9.4-1.7 1.2-2.3A8 8 0 0 0 32 17z" fill="#fff"/><path d="M29 38.5h6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M32 8.5v3.2M44.5 25h-3.2M19.5 25h3.2M41 15.5l-2.3 2.3" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="ak-bulb" viewBox="0 0 24 24"><path d="M12 2.6a6.6 6.6 0 0 0-3.9 11.9c.7.5 1.1 1.3 1.1 2.1v1h5.6v-1c0-.8.4-1.6 1.1-2.1A6.6 6.6 0 0 0 12 2.6z" fill="var(--gold)" stroke="var(--gold2)" stroke-width="1" stroke-linejoin="round"/><path d="M9.4 19.1h5.2M10.2 21.3h3.6" stroke="var(--gold2)" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.7" cy="8" r="1.5" fill="#fff" fill-opacity=".55"/></symbol>
<symbol id="ak-dot" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" fill="var(--muted)"/></symbol>`);
    ct.css(`.akari{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:1px;background:#14121b;border-radius:9px;overflow:hidden;box-shadow:0 0 0 1px #14121b,0 0 0 8px #5b4630,0 0 0 9.5px #33261a,0 22px 44px -4px rgba(0,0,0,.75)}
.akari .cell{position:relative;display:grid;place-items:center;background:linear-gradient(160deg,#4a4a63,#3e3e55);transition:background-color .15s}
.akari .lit{background:radial-gradient(circle,#ffdf94,#eeb546)}
.akari .bulb{background:radial-gradient(circle,#fff 10%,#ffd24a 60%,#f39a1c)}
.akari .wall{background:linear-gradient(160deg,#2b2833,#17151d);color:#fff;font:700 calc(var(--cs)*.52)/1 Outfit,system-ui,sans-serif;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -2px 0 rgba(0,0,0,.4)}
.akari .wall b{font-weight:inherit}
.akari .wall.ok b{color:#ffcf5e;opacity:.55}
.akari .wall.bad{background:#b3342a}
.akari .cell>svg{width:88%;height:88%;pointer-events:none;--gold:#fffbe0;--gold2:#8a4a00;filter:drop-shadow(0 1px 2px rgba(140,60,0,.65))}
.akari .bulb.bad{background:radial-gradient(circle,#ffd6d0,#e8655a)}
.akari .bulb.bad svg{--gold:#ff6e62;--gold2:#8f1e15}
.akari .dot i{width:18%;height:18%;border-radius:50%;background:#a7a7c4}
.akari .lit.dot i{background:#a4701a}`);
  },
  gen:akGen,locked:(S,c)=>!!S.p.wall[c],render:akRender,won:akWon,explain:akExplain,
  finish:S=>{S.m=S.m.map(v=>v===1?1:0)}
};
(window.CTQ=window.CTQ||[]).push(['akari',akari]);
})();
