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

/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function nkK(p){
  const {n,num}=p,N=n*n,O=CT.nb(n).o,free=c=>!num[c],total=N-num.reduce((a,b)=>a+b,0),B=[];
  for(let r=0;r+1<n;r++)for(let k=0;k+1<n;k++){const a=r*n+k;B.push([a,a+1,a+n,a+n+1])}
  const sea=(m,c)=>!num[c]&&m[c]===1,isl=(m,c)=>num[c]>0||m[c]===2,unk=(m,c)=>!num[c]&&!m[c];
  const parts=m=>{
    const id=new Int16Array(N).fill(-1),P=[];
    for(let c=0;c<N;c++){
      if(id[c]>=0||!isl(m,c))continue;
      const q=[c];id[c]=P.length;let clue=-1,k=0;
      for(let i=0;i<q.length;i++){if(num[q[i]]){clue=q[i];k++}for(const y of O[q[i]])if(id[y]<0&&isl(m,y)){id[y]=P.length;q.push(y)}}
      P.push({q,clue,k,v:clue<0?0:num[clue]});
    }
    return{id,P,clued:c=>id[c]>=0&&P[id[c]].clue>=0};
  };
  /* cases que l'île i peut atteindre : distance au plus v − taille, sans toucher une autre île chiffrée */
  const reach=(m,Q,i)=>{
    const {id,P,clued}=Q,p=P[i],left=p.v-p.q.length,d=new Int16Array(N).fill(-1),q=p.q.slice();for(const x of q)d[x]=0;
    for(let j=0;j<q.length;j++){const x=q[j];if(d[x]>=left)continue;for(const y of O[x]){if(d[y]>=0||sea(m,y)||(clued(y)&&id[y]!==i)||O[y].some(z=>clued(z)&&id[z]!==i))continue;d[y]=d[x]+1;q.push(y)}}
    return q;
  };
  const outs=(m,q,f)=>{const s=new Set();for(const x of q)for(const y of O[x])if(unk(m,y)&&(!f||f(y)))s.add(y);return[...s]};
  return{N,free,vals:[1,2],nom:{1:'de la mer',2:'une case d’île'},near:c=>O[c],
    ded(m,max){
      const Q=parts(m),{id,P,clued}=Q;
      for(let c=0;c<N;c++)if(unk(m,c)){const a=[...new Set(O[c].filter(clued).map(y=>id[y]))];if(a.length>1)return{t:1,cells:[c],v:1,zone:[...P[a[0]].q,...P[a[1]].q],p:'une case prise entre deux îles chiffrées est de la mer'}}
      for(const p of P)if(p.clue>=0&&p.q.length===p.v){const e=outs(m,p.q);if(e.length)return{t:1,cells:e,v:1,zone:p.q,p:`l’île du ${p.v} est complète : la mer l’entoure`}}
      for(const b of B){const u=b.filter(c=>unk(m,c));if(u.length===1&&b.filter(c=>sea(m,c)).length===3)return{t:1,cells:u,v:2,zone:b,p:'pour éviter un carré de mer de 2 × 2, la quatrième case est de l’île'}}
      const seen=new Uint8Array(N);
      for(let c=0;c<N;c++){
        if(seen[c]||!sea(m,c))continue;
        const q=[c];seen[c]=1;for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&sea(m,y)){seen[y]=1;q.push(y)}
        if(q.length>=total)continue;
        const e=outs(m,q);if(e.length===1)return{t:1,cells:e,v:1,zone:q,p:'un morceau de mer n’a plus qu’une sortie pour rejoindre le reste'};
      }
      P.forEach((p,i)=>{p.i=i});
      for(const p of P){
        if(p.clue>=0&&p.q.length>=p.v)continue;
        const e=outs(m,p.q,y=>p.clue<0||!O[y].some(z=>clued(z)&&id[z]!==p.i));
        if(e.length===1)return{t:1,cells:e,v:2,zone:p.q,p:p.clue<0?'des cases d’île sans chiffre n’ont plus qu’une sortie pour en rejoindre un':`l’île du ${p.v} ne peut plus grandir que d’un côté`};
      }
      const r=new Uint8Array(N),R=P.map((p,i)=>p.clue>=0?reach(m,Q,i):null);
      for(const q of R)if(q)for(const x of q)r[x]=1;
      const e=range(N).filter(c=>unk(m,c)&&!r[c]);
      if(e.length)return{t:1,cells:[e[0]],v:1,zone:CT.nb(n).a[e[0]],p:'aucune île ne peut atteindre cette case sans dépasser son chiffre ou en toucher une autre : c’est de la mer'};
      if(max<2)return null;
      /* île qui a tout juste la place de se compléter */
      for(let i=0;i<P.length;i++)if(R[i]&&P[i].q.length<P[i].v&&R[i].length===P[i].v){const e=R[i].filter(c=>unk(m,c));if(e.length)return{t:2,cells:e,v:2,zone:R[i],p:`l’île du ${P[i].v} n’a plus que ${P[i].v} cases à sa portée : elle les prend toutes`}}
      return null;
    },
    non(m){
      for(const b of B)if(b.every(c=>sea(m,c)))return{p:'la mer formerait un carré de 2 × 2',zone:b};
      const Q=parts(m),{P,id,clued}=Q;
      for(const p of P){if(p.k>1)return{p:'deux îles chiffrées se toucheraient',zone:p.q};if(p.clue>=0&&p.q.length>p.v)return{p:`l’île du ${p.v} serait trop grande`,zone:p.q}}
      const r=new Uint8Array(N);
      for(let i=0;i<P.length;i++)if(P[i].clue>=0){const q=reach(m,Q,i);if(q.length<P[i].v)return{p:`l’île du ${P[i].v} n’aurait plus la place de se compléter`,zone:q};for(const x of q)r[x]=1}
      for(const p of P)if(p.clue<0&&p.q.some(x=>!r[x]))return{p:'une case d’île ne pourrait rejoindre aucun chiffre',zone:p.q};
      /* la mer doit pouvoir se rejoindre */
      const s=range(N).filter(c=>sea(m,c));
      if(s.length){const seen=new Uint8Array(N),q=[s[0]];seen[s[0]]=1;for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(!seen[y]&&!isl(m,y)){seen[y]=1;q.push(y)}const o=s.filter(c=>!seen[c]);if(o.length)return{p:'la mer serait coupée en deux',zone:o.length*2<s.length?o:s.filter(c=>seen[c])}}
      return null;
    },
    fini:m=>range(N).every(c=>num[c]||m[c])};
}
const NT={facile:[2,0,1],moyen:[2,0,2],difficile:[3,0,2],expert:[3,4,4]}; /* rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
/* case c d'une grille n × n vue après une des huit symétries du carré */
function turn(n,c,s){let r=c/n|0,k=c%n;if(s&4)[r,k]=[k,r];if(s&1)r=n-1-r;if(s&2)k=n-1-k;return r*n+k}
/* grilles expert vérifiées (une hypothèse au plus), tirées si le téléphone n'en trouve pas à temps : 0 mer, 9 île, sinon chiffre */
const NK_RES=[
  '1099604900999099900000005903092099090001000909200290000010009930',
  '0000009202901000000000990103900900090904020009000909030900020093',
  '9900599994020009000909000100099000990900049069099000000994906999',
  '9909909930090009030909040905020009000094003990990100000000099301',
  '0000099009930090000050400999900000000939909900009049029094000000',
  '9049030090990990300000000090999049904000000000209039909039000000',
  '0000000001010290100000000094099009900990000010501092000400000999',
  '9950399099000000009209905000599099040000090990100909000400000999',
  '0000000090999010904000019504096009090990000909900109000010000290',
  '1000000000909909902003099901000996000104903990000000009909930599',
  '0002902009000090093010000009009030949020900001009099301000000000',
  '9999000090000999609990040040001050029000990009090990390200000000',
  '6900009999099309990000090009930504900000309099959090009090001000',
  '6999099300990000600001019010100090090920909300009000409990999049',
  '9940290300900009600399099900000099099090905990200000000901039902',
  '9390099300006000109990940000909902909000300009029909020900020000'];
function nkReserve(){
  const n=8,s=Math.random()*8|0,z=NK_RES[Math.random()*NK_RES.length|0],num=new Array(n*n),sol=new Array(n*n);
  for(let c=0;c<n*n;c++){const x=turn(n,c,s),v=+z[c];num[x]=v===9?0:v;sol[x]=v?0:1}
  return{n,num,sol};
}
function nkGen(d){
  const n=NSZ[d],N=n*n,O=CT.nb(n).o,t0=Date.now(),[max,suite,min]=NT[d],TMAX=d==='expert'?5000:9000;let best=null,bt=-1;
  const joined=(q0,ok)=>{const seen=new Set([q0]),q=[q0];for(const x of q)for(const y of O[x])if(!seen.has(y)&&ok(y)){seen.add(y);q.push(y)}return q.length};
  /* disposition valable : îles d'un seul tenant qui ne se touchent pas, mer reliée et sans carré */
  const valid=(isl,Z)=>{
    let s0=-1,ns=0;for(let c=0;c<N;c++){if(isl[c]<0){ns++;s0=c}else if(O[c].some(y=>isl[y]>=0&&isl[y]!==isl[c]))return false}
    if(!ns||joined(s0,y=>isl[y]<0)!==ns)return false;
    for(let r=0;r+1<n;r++)for(let k=0;k+1<n;k++){const a=r*n+k;if(isl[a]<0&&isl[a+1]<0&&isl[a+n]<0&&isl[a+n+1]<0)return false}
    return Z.every((z,i)=>!z.length||joined(z[0],y=>isl[y]===i)===z.length);
  };
  const any=a=>a[Math.random()*a.length|0];
  for(let at=0;at<200000;at++){
    const el=Date.now()-t0;if(best&&(bt>=min||el>2200)||el>TMAX)break;
    const L=nkLayout(n,NMAX[d]);if(!L)continue;
    let g={isl:L.isl.slice(),Z:L.islands.map(z=>z.slice()),cl:L.islands.map(z=>any(z))};
    const test=(g,mx,su)=>{
      const num=new Array(N).fill(0);g.Z.forEach((z,i)=>{if(z.length)num[g.cl[i]]=z.length});
      const r=CT.mkRun(nkK({n,num}),mx,su);r.num=num;r.q=0;r.bad=false;
      r.m.forEach((v,c)=>{if(num[c])return;if(!v)r.q++;else if((v===1)!==(g.isl[c]<0))r.bad=true});
      return r;
    };
    /* retouches (chiffre déplacé, île agrandie, rognée ou décalée) tant que la grille se laisse mieux résoudre */
    let r=test(g,2,0);
    for(let it=0,lost=0;it<400&&lost<60&&!r.ok;it++){
      if(Date.now()-t0>(best?2200:TMAX))break;
      if(r.q<N*.3&&suite&&lost%20===19){const f=test(g,max,suite);if(f.ok&&!f.bad)break}
      const h={isl:g.isl.slice(),Z:g.Z.map(z=>z.slice()),cl:g.cl.slice()},k=Math.random();lost++;
      const und=range(N).filter(c=>!r.num[c]&&!r.m[c]),u=k<.85&&und.length?any(und):Math.random()*N|0,i=h.isl[u];
      let shape=true;
      if(i>=0){
        if(Math.random()<.5||h.Z[i].length<2){h.cl[i]=u;shape=false}
        else{h.Z[i]=h.Z[i].filter(c=>c!==u);h.isl[u]=-1;if(h.cl[i]===u)h.cl[i]=any(h.Z[i])}
      }else{
        const near=[...new Set(O[u].map(y=>h.isl[y]).filter(v=>v>=0))];
        if(near.length>1)continue;
        if(near.length&&h.Z[near[0]].length<NMAX[d]){const j=near[0];h.Z[j].push(u);h.isl[u]=j;if(Math.random()<.4&&h.Z[j].length>2){const x=any(h.Z[j]);if(x!==u){h.Z[j]=h.Z[j].filter(c=>c!==x);h.isl[x]=-1;if(h.cl[j]===x)h.cl[j]=u}}}
        else if(!near.length){h.isl[u]=h.Z.length;h.Z.push([u]);h.cl.push(u)}
        else continue;
      }
      if(shape&&!valid(h.isl,h.Z))continue;
      const r2=test(h,2,0);
      if(!r2.bad&&(r2.ok||r2.q<=r.q)){if(r2.q<r.q)lost=0;g=h;r=r2}
    }
    if(!r.ok||min>2)r=test(g,max,suite);
    if(r.ok&&!r.bad&&r.t>bt){bt=r.t;best={n,num:r.num,sol:g.isl.map(v=>v<0?1:0)}}
  }
  return best||(d==='expert'?nkReserve():null);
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
  /* île qui a tout juste la place, puis case dont une des deux marques est impossible : moteur commun */
  {const x=CT.mkExplain(S,nkK(S.p));if(x)return x}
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
  rules:`<ul><li>Chaque île contient un seul chiffre, égal à son nombre de cases.</li><li>Deux îles ne se touchent jamais par un côté ; elles peuvent se toucher en diagonale.</li><li>Toutes les cases de mer forment un seul bloc, relié par les côtés.</li><li>La mer ne forme jamais de carré de 2 × 2 cases.</li></ul><p>Touchez une case pour la mettre en mer, encore une fois pour l’effacer. Outil Île : marquez d’un point les cases d’île, en glissant le doigt pour aller plus vite. Les cases laissées vides comptent comme de l’île. Les carrés de mer et les îles impossibles passent en rouge. Indice : une piste d’abord, puis une piste plus précise ; « Montrer le coup » le joue.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-nurikabe-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#58c0c9"/><stop offset="1" stop-color="#15687a"/></linearGradient><radialGradient id="v-nurikabe-s" cx=".36" cy=".28" r=".8"><stop stop-color="#fff2c8"/><stop offset=".45" stop-color="#f1cf83"/><stop offset="1" stop-color="#d3a44e"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-nurikabe-b)"/><g stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none" stroke-linecap="round"><path d="M8 16q6-4 12 0t12 0M62 88q6-4 12 0t12 0M6 80q5-3 10 0t10 0M70 12q5-3 10 0t10 0"/></g><path d="M20 52c0-16 14-24 30-23s31 9 30 24-16 22-32 21-28-7-28-22z" fill="#fff" fill-opacity=".45"/><path d="M24 51c0-13 12-19.5 26-18.5s26.5 8 26 20-14 18-27.5 17.5S24 64 24 51z" fill="url(#v-nurikabe-s)"/><g transform="translate(36 54) scale(1)"><path d="M0 0C1.5-7 1.8-12 0-18" stroke="#8a5a2a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0-18c-6-6-13-4-15 2 5-3 9-3 15-2zM0-18c6-6 13-4 15 2-5-3-9-3-15-2zM0-18c-8-1-12 4-11 10 3-5 6-8 11-10zM0-18c8-1 12 4 11 10-3-5-6-8-11-10zM0-18c-2-7 1-11 6-12-1 5-2 8-6 12z" fill="#2f8a45"/></g><g transform="translate(63 50) scale(0.8)"><path d="M0 0C1.5-7 1.8-12 0-18" stroke="#8a5a2a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0-18c-6-6-13-4-15 2 5-3 9-3 15-2zM0-18c6-6 13-4 15 2-5-3-9-3-15-2zM0-18c-8-1-12 4-11 10 3-5 6-8 11-10zM0-18c8-1 12 4 11 10-3-5-6-8-11-10zM0-18c-2-7 1-11 6-12-1 5-2 8-6 12z" fill="#2f8a45"/></g><text x="50" y="65" font-size="19" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#5a3a0c">5</text><circle cx="80" cy="28" r="7.5" fill="#fff" fill-opacity=".45"/><circle cx="80" cy="28" r="5.5" fill="url(#v-nurikabe-s)"/><circle cx="16" cy="34" r="6" fill="#fff" fill-opacity=".45"/><circle cx="16" cy="34" r="4.2" fill="url(#v-nurikabe-s)"/>`,
  glyph:`<rect x="4" y="4" width="12" height="12" rx="2.5" fill="#fff" fill-opacity=".22"/><rect x="18" y="4" width="12" height="12" rx="2.5" fill="#fff" fill-opacity=".22"/><rect x="32" y="4" width="12" height="12" rx="2.5" fill="#fff"/><rect x="4" y="18" width="12" height="12" rx="2.5" fill="#fff"/><rect x="18" y="18" width="12" height="12" rx="2.5" fill="#fff" fill-opacity=".22"/><rect x="32" y="18" width="12" height="12" rx="2.5" fill="#fff"/><rect x="4" y="32" width="12" height="12" rx="2.5" fill="#fff"/><rect x="18" y="32" width="12" height="12" rx="2.5" fill="#fff"/><rect x="32" y="32" width="12" height="12" rx="2.5" fill="#fff"/><text x="10" y="13.6" font-size="9.5" ${TF} fill="#fff">3</text>`,
  label:d=>`${NSZ[d]} × ${NSZ[d]}`,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="nk-sea" viewBox="0 0 24 24"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="var(--acc)"/><path d="M6.5 10.5c1.8-1.3 3.7-1.3 5.5 0s3.7 1.3 5.5 0M6.5 14.5c1.8-1.3 3.7-1.3 5.5 0s3.7 1.3 5.5 0" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round"/></symbol>
<symbol id="nk-dot" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="var(--bg)" stroke="var(--muted)" stroke-width="1.3"/><circle cx="12" cy="12" r="2.6" fill="var(--muted)"/></symbol>`);
    ct.css(`.nurikabe{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:1px;border-radius:9px;overflow:hidden;background:var(--mo-sw),linear-gradient(170deg,light-dark(#4fb3c4,#12596a),light-dark(#1f7f95,#093743));box-shadow:0 0 0 7px light-dark(#c79a5c,#5e4526),0 0 0 8.5px light-dark(#8f6730,#34240f),0 22px 40px -4px var(--shd)}
:root{--mo-sw:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='36'%3E%3Cg fill='none' stroke='%23fff' stroke-opacity='.34' stroke-width='1.8' stroke-linecap='round'%3E%3Cpath d='M4 10c4-4 8-4 12 0s8 4 12 0M32 27c3.5-3.5 7-3.5 10.5 0s7 3.5 10.5 0'/%3E%3C/g%3E%3C/svg%3E") 0 0/56px 36px}
.nurikabe .cell{position:relative;display:grid;place-items:center;background:light-dark(#e9f1ef,#33484c);color:light-dark(#4a2f0c,#241503);font:700 calc(var(--cs)*.5)/1 Outfit,system-ui,sans-serif;box-shadow:inset 0 1px 0 light-dark(rgba(255,255,255,.9),rgba(255,255,255,.1)),inset 0 0 0 1px light-dark(rgba(30,90,100,.1),rgba(0,0,0,.15))}
.nurikabe .cell b{font-weight:inherit}
.nurikabe .clue,.nurikabe .isl{background:radial-gradient(circle at 40% 32%,light-dark(#fff0c4,#ecd498),light-dark(#f2d38a,#c9a25a));box-shadow:inset 0 0 0 1px rgba(150,100,20,.22),inset 0 1px 0 rgba(255,255,255,.6)}
.nurikabe .sea{background:transparent;box-shadow:none}
.nurikabe .isl i{width:64%;height:64%;background:light-dark(#4d8f3c,#3d7a30);-webkit-mask:var(--mo-pa) center/contain no-repeat;mask:var(--mo-pa) center/contain no-repeat}
:root{--mo-pa:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M11.5 22c1-5 1.2-8 .7-12C9 8 5.5 8.5 3 12c0-4 3-6.5 6.5-6C7.5 4 5.5 3.5 3.5 4 6 1.5 10 2 12 5c2-3 6-3.5 8.5-1-2-.5-4 0-6 2 3.5-.5 6.5 2 6.5 6-2.5-3.5-5.5-4-8.2-2.2.7 4.2.6 8 .2 12.2z'/%3E%3C/svg%3E")}
.nurikabe .bad{background:color-mix(in srgb,var(--err) 45%,light-dark(#fff0c4,#c9a25a));color:light-dark(#8c1610,#3a0602)}
.nurikabe .sea.bad{background:color-mix(in srgb,var(--err) 65%,transparent)}`);
  },
  gen:nkGen,locked:(S,c)=>S.p.num[c]>0,render:nkRender,won:nkWon,hint:nkHint,explain:nkExplain,
  finish:S=>{S.m=S.m.map((v,c)=>S.p.num[c]?0:v===1?1:2)}
};
(window.CTQ=window.CTQ||[]).push(['nurikabe',nurikabe]);
})();
