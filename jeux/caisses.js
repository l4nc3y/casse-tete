/* Casse-tête : Pousse-caisses (petits jeux). Pousser, sans jamais tirer, toutes les caisses sur les emplacements.
   Entrepôts tirés au hasard : une salle connexe, des emplacements, puis les caisses sont tirées en arrière depuis leur
   emplacement (recherche en faisceau) ; un solveur borné résout ensuite la salle à l'endroit, et sa solution est rejouée.
   p = {w,h, wl : murs (0/1), g : emplacements, b : caisses au départ, m : départ du robot, path : [[case de la caisse, direction],…]}
   S.st = {b : caisses, m : robot, f : direction du regard, n : pas, q : poussées}. Directions : 0 haut, 1 droite, 2 bas, 3 gauche. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const num=(a,b)=>a-b;
/* largeur et hauteur (murs compris), caisses, recul au plus, difficulté visée (poussées + 2 par changement de caisse) */
const CFG={facile:[7,8,2,14,10],moyen:[8,8,3,26,22],difficile:[8,9,4,38,34],expert:[9,10,5,52,46]};
const INF=999;
const lvl=S=>CT.LL(spec,S.diff);
const BITS=range(32).map(m=>{let k=0;for(;m;m&=m-1)k++;return k});

/* ---------- salle : distances et cases mortes ----------
   D[i][c] : poussées pour mener une caisse de c à l'emplacement i, sans les autres caisses ; dead[c] : aucun emplacement possible */
let CP=null,CX=null;
function ctx(p){
  if(CP===p)return CX;
  const {w,h,g}=p,N=w*h,wl=Uint8Array.from(p.wl),DV=[-w,1,w,-1],isG=new Uint8Array(N),dead=new Uint8Array(N);
  for(const c of g)isG[c]=1;
  const D=g.map(t=>{
    const a=new Int16Array(N).fill(INF),q=[t];a[t]=0;
    for(let i=0;i<q.length;i++){const c=q[i];for(const v of DV){const b=c-v;if(wl[b]||wl[b-v]||a[b]<INF)continue;a[b]=a[c]+1;q.push(b)}}
    return a;
  });
  for(let c=0;c<N;c++)if(!wl[c]&&D.every(a=>a[c]>=INF))dead[c]=1;
  CP=p;CX={w,h,N,wl,DV,isG,dead,D,g,k:g.length,dp:new Int32Array(1<<g.length),mk:new Int32Array(N),qu:new Int32Array(N),sc:0};
  return CX;
}
/* cases accessibles depuis m : mk[c]===sc ; renvoie la plus petite, qui sert de repère de la zone */
function flood(L,occ,m){
  const {wl,mk,qu,DV}=L,s=++L.sc;let n=1,mn=m;mk[m]=s;qu[0]=m;
  for(let i=0;i<n;i++)for(const v of DV){const x=qu[i]+v;if(wl[x]||occ[x]||mk[x]===s)continue;mk[x]=s;qu[n++]=x;if(x<mn)mn=x}
  return mn;
}
/* poussées au minimum : meilleur partage des emplacements entre les caisses ; INF si une caisse n'a plus de place */
function bound(L,bs){
  const {k,dp,D}=L,full=(1<<k)-1;dp.fill(INF);dp[0]=0;
  for(let m=0;m<full;m++){
    const v=dp[m];if(v>=INF)continue;
    const b=bs[BITS[m]];
    for(let i=0;i<k;i++)if(!(m>>i&1)){const x=v+D[i][b];if(x<dp[m|1<<i])dp[m|1<<i]=x}
  }
  return dp[full];
}
/* caisse bloquée dans les deux axes (mur, case morte des deux côtés, ou voisine elle-même bloquée) */
function frozen(L,occ,b){
  const wl=L.wl,ax=v=>{
    const a=b-v,c=b+v;
    if(wl[a]||wl[c]||(L.dead[a]&&L.dead[c]))return true;
    return(occ[a]&&frozen(L,occ,a))||(occ[c]&&frozen(L,occ,c));
  };
  wl[b]=1;const r=!!(ax(1)&&ax(L.w));wl[b]=0;
  return r;
}
const occOf=(L,bs)=>{const o=new Uint8Array(L.N);for(const b of bs)o[b]=1;return o};
const keyOf=(bs,mn)=>{let k=mn;for(const b of bs)k=k*128+b;return k};

/* ---------- solveur ----------
   meilleur d'abord sur (poussées + 2 × poussées minimales restantes) ; nombre de positions et durée bornés.
   {path} si résolu ; lost : true si toutes les suites ont été vues, false si la recherche a été coupée */
function solve(L,b0,m0,maxN,maxMs){
  const nB=[b0.slice().sort(num)],nM=[m0],nG=[0],nP=[-1],nV=[null],B=[],seen=new Set(),occ=new Uint8Array(L.N),T=Date.now();
  const h0=bound(L,nB[0]);if(h0>=INF)return{path:null,lost:true};if(!h0)return{path:[]};
  let f=2*h0,n=0;B[f]=[0];
  for(;;){
    while(f<B.length&&!(B[f]&&B[f].length))f++;
    if(f>=B.length)return{path:null,lost:true};
    const i=B[f].pop(),bs=nB[i];let end=-1;
    for(const b of bs)occ[b]=1;
    const key=keyOf(bs,flood(L,occ,nM[i])),s=L.sc;
    if(!seen.has(key)){
      seen.add(key);n++;
      for(const b of bs)for(let d=0;d<4&&end<0;d++){
        const v=L.DV[d],to=b+v;
        if(L.wl[to]||occ[to]||L.dead[to]||L.mk[b-v]!==s)continue;
        const nb=bs.map(x=>x===b?to:x).sort(num),h=bound(L,nb);if(h>=INF)continue;
        if(h){
          occ[b]=0;occ[to]=1;
          const z=frozen(L,occ,to)&&nb.some(x=>!L.isG[x]&&frozen(L,occ,x));
          occ[to]=0;occ[b]=1;
          if(z)continue;
        }
        const j=nB.length;nB.push(nb);nM.push(b);nG.push(nG[i]+1);nP.push(i);nV.push([b,d]);
        if(!h){end=j;break}
        const ff=nG[j]+2*h;(B[ff]||(B[ff]=[])).push(j);if(ff<f)f=ff;
      }
      if(end<0&&(n>maxN||((n&31)===0&&Date.now()-T>maxMs)))return{path:null,lost:false};
    }
    for(const b of bs)occ[b]=0;
    if(end>=0){const path=[];for(let x=end;x>0;x=nP[x])path.push(nV[x]);return{path:path.reverse()}}
  }
}
/* rejoue une solution avec les seules règles du jeu */
function replay(L,b0,m0,path){
  const occ=occOf(L,b0);let m=m0;
  for(const [b,d] of path){
    const v=L.DV[d];if(!occ[b]||L.wl[b+v]||occ[b+v])return false;
    flood(L,occ,m);if(L.mk[b-v]!==L.sc)return false;
    occ[b]=0;occ[b+v]=1;m=b;
  }
  return L.g.every(c=>occ[c]);
}

/* ---------- génération ---------- */
const pick=a=>a[Math.random()*a.length|0];
const SHAPES=[[1,1],[1,1],[1,2],[2,1],[1,3],[3,1],[2,2]];
/* salle connexe, sans cul-de-sac d'une case */
function room(w,h,fill){
  const N=w*h,wl=range(N).map(c=>{const r=c/w|0,k=c%w;return r&&k&&r<h-1&&k<w-1?0:1}),DV=[-w,1,w,-1];
  const ok=()=>{
    let first=-1,cnt=0;
    for(let c=0;c<N;c++){if(wl[c])continue;cnt++;if(first<0)first=c;let k=0;for(const v of DV)if(!wl[c+v])k++;if(k<2)return false}
    if(first<0)return false;
    const seen=new Uint8Array(N),q=[first];seen[first]=1;
    for(let i=0;i<q.length;i++)for(const v of DV){const x=q[i]+v;if(!wl[x]&&!seen[x]){seen[x]=1;q.push(x)}}
    return q.length===cnt;
  };
  const target=Math.round((w-2)*(h-2)*fill);let n=0;
  for(let t=0;t<90&&n<target;t++){
    const [a,b]=pick(SHAPES),r=1+(Math.random()*(h-1-a)|0),k=1+(Math.random()*(w-1-b)|0),add=[];
    for(let i=0;i<a;i++)for(let j=0;j<b;j++){const c=(r+i)*w+k+j;if(!wl[c])add.push(c)}
    if(!add.length)continue;
    for(const c of add)wl[c]=1;
    if(ok())n+=add.length;else for(const c of add)wl[c]=0;
  }
  return wl;
}
/* emplacements : le plus souvent groupés, sinon dispersés */
function goals(w,wl,k){
  const fl=range(wl.length).filter(c=>!wl[c]);
  if(Math.random()<.3)return CT.shuffle(fl).slice(0,k);
  const q=[pick(fl)],seen=new Set(q),o=[];
  for(let i=0;i<q.length&&o.length<k;i++){
    if(!i||Math.random()<.75)o.push(q[i]);
    for(const v of CT.shuffle([-w,1,w,-1])){const x=q[i]+v;if(!wl[x]&&!seen.has(x)){seen.add(x);q.push(x)}}
  }
  return o.length===k?o:CT.shuffle(fl).slice(0,k);
}
/* tire les caisses en arrière depuis les emplacements ; renvoie quelques positions éloignées */
function pull(L,depth,width,till){
  const root=L.g.slice().sort(num),occ=occOf(L,root),seen=new Set(),sn=new Uint8Array(L.N),far=[];let lay=[];
  for(let c=0;c<L.N;c++){
    if(L.wl[c]||occ[c]||sn[c])continue;
    const mn=flood(L,occ,c);for(let x=0;x<L.N;x++)if(L.mk[x]===L.sc)sn[x]=1;
    seen.add(keyOf(root,mn));lay.push({b:root,m:c,l:-1,ch:0,s:0});
  }
  occ.fill(0);
  for(let e=0;e<depth&&lay.length&&Date.now()<till;e++){
    const nx=[];
    for(const nd of lay){
      for(const b of nd.b)occ[b]=1;
      flood(L,occ,nd.m);const s=L.sc,mv=[];
      for(const q of nd.b)for(const v of L.DV){const b=q-v,a=b-v;if(L.wl[b]||occ[b]||L.mk[b]!==s||L.wl[a]||occ[a])continue;mv.push([q,b,a])}
      for(const [q,b,a] of mv){
        const nb=nd.b.map(x=>x===q?b:x).sort(num);
        occ[q]=0;occ[b]=1;const key=keyOf(nb,flood(L,occ,a));occ[b]=0;occ[q]=1;
        if(seen.has(key))continue;seen.add(key);
        const ch=nd.ch+(nd.l===q?0:1);let on=0;for(const x of nb)on+=L.isG[x];
        nx.push({b:nb,m:a,l:b,ch,on,s:bound(L,nb)+ch*.5-on*3+Math.random()*3});
      }
      for(const b of nd.b)occ[b]=0;
    }
    nx.sort((x,y)=>y.s-x.s);lay=nx.slice(0,width);
    if(lay.length)far.push(lay[0]);
  }
  return far.sort((x,y)=>y.s-x.s).slice(0,3);
}
function build(w,h,k,depth,fill,till){
  const wl=room(w,h,fill),g=goals(w,wl,k);if(g.length<k)return null;
  const L=ctx({w,h,wl,g});let best=null;
  for(const nd of pull(L,depth,50,till)){
    if(nd.on>(k>3?1:0))continue;
    const r=solve(L,nd.b,nd.m,3000,220);
    if(!r.path||!r.path.length||!replay(L,nd.b,nd.m,r.path))continue;
    let ch=0,at=-1;for(const [b,d] of r.path){if(b!==at)ch++;at=b+L.DV[d]}
    const v=r.path.length+2*(ch-1);
    if(best&&best.v>=v)continue;
    flood(L,occOf(L,nd.b),nd.m);
    const m=pick(range(L.N).filter(c=>L.mk[c]===L.sc));
    best={v,p:{w,h,wl,g,b:nd.b.slice(),m,path:r.path}};
  }
  return best;
}
function gen(d){
  const [w,h,k,depth,aim]=CFG[d],T=Date.now();let best=null;
  for(;;){
    const el=Date.now()-T;
    if(best&&(best.v>=aim||el>900))return best.p;
    if(el>7000)return null;
    /* si rien ne vient, moins de caisses, puis une salle dégagée : toujours vérifiée par le solveur */
    const q=el>2600?2:el>1300?Math.max(2,k-1):k;
    const r=build(w,h,q,depth,el>2600?.05:.16+Math.random()*.12,Date.now()+450);
    if(r&&(!best||r.v>best.v))best=r;
  }
}

/* ---------- partie ---------- */
let walk=null,bump=-1,dg=null;
/* plus court chemin à pied de a à t : liste des cases, ou null */
function steps(L,occ,a,t){
  const prev=new Int16Array(L.N).fill(-1),q=[a];prev[a]=a;
  for(let i=0;i<q.length&&prev[t]<0;i++)for(const v of L.DV){const x=q[i]+v;if(!L.wl[x]&&!occ[x]&&prev[x]<0){prev[x]=q[i];q.push(x)}}
  if(prev[t]<0)return null;
  const o=[t];for(let c=t;c!==a;){c=prev[c];o.push(c)}
  return o.reverse();
}
const dirOf=(L,a,b)=>L.DV.indexOf(b-a);
function canPush(L,st){
  const occ=occOf(L,st.b);flood(L,occ,st.m);
  return st.b.some(b=>L.DV.some(v=>!L.wl[b+v]&&!occ[b+v]&&L.mk[b-v]===L.sc));
}
const isWon=S=>{const L=ctx(S.p);return S.st.b.every(b=>L.isG[b])};
function after(S){
  CT.render();CT.save();CT.check();
  if(!S.done&&!canPush(ctx(S.p),S.st))CT.blocked('Plus aucune caisse ne peut être poussée. Annulez quelques coups.');
}
function step(S,d){
  if(S.done||CT.busy)return;
  const L=ctx(S.p),st=S.st,v=L.DV[d],t=st.m+v,i=st.b.indexOf(t);
  if(L.wl[t]||(i>=0&&(L.wl[t+v]||st.b.includes(t+v)))){bump=d;CT.render();return}
  CT.snap();
  if(i>=0){st.b[i]=t+v;st.q++}
  st.m=t;st.f=d;st.n++;
  after(S);
}
function tap(S,c){
  const L=ctx(S.p),st=S.st;if(c===st.m)return;
  const d=dirOf(L,st.m,c);if(d>=0){step(S,d);return}
  const pa=steps(L,occOf(L,st.b),st.m,c);
  if(!pa){bump=st.f;CT.render();return}
  CT.snap();
  st.f=dirOf(L,pa[pa.length-2],c);st.m=c;st.n+=pa.length-1;walk={S,pa,wk:pa.length-1,bi:-1};
  after(S);
}

/* ---------- affichage ---------- */
const calm=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const CRATE='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="6" width="33" height="32" rx="4" fill="#000" fill-opacity=".3"/><rect class="c1" x="3" y="3" width="34" height="33" rx="4"/><path class="c2" d="M8 14.2h24M8 20h24M8 25.8h24"/><path class="c3" d="M9 30 31 9"/><rect class="c4" x="5.4" y="5.4" width="29.2" height="28.2" rx="2.4"/><path d="M5 5.2q15-2 30 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/><g class="ck"><circle cx="20" cy="19.5" r="9.6"/><path d="M15 19.8l3.7 3.8 6.6-7.6"/></g></svg>';
const BOT='<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="35" rx="13" ry="3" fill="#000" fill-opacity=".3"/><path d="M20 10V5.6" stroke="#5b6470" stroke-width="1.8"/><circle cx="20" cy="4.6" r="2.5" fill="#ff5a4a"/><rect x="4.6" y="17" width="5.6" height="11" rx="2.8" fill="#c94a1c"/><rect x="29.8" y="17" width="5.6" height="11" rx="2.8" fill="#c94a1c"/><rect x="7.5" y="27" width="25" height="8" rx="4" fill="#2c343d"/><path d="M12 31h.1M17.3 31h.1M22.6 31h.1M27.9 31h.1" stroke="#8b98a5" stroke-width="2.6" stroke-linecap="round"/><rect x="8.5" y="9.6" width="23" height="19.6" rx="7" fill="#f0702c"/><path d="M12 12.6q8-3 16 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/><g class="bk"><rect x="13.5" y="15" width="13" height="9" rx="2.4" fill="#b84a16"/><path d="M16 18h8M16 21h8" stroke="#f7a36f" stroke-width="1.3"/></g><g class="ey"><rect x="11" y="14.4" width="18" height="9.6" rx="4.8" fill="#16222c"/><circle cx="16.4" cy="19.2" r="2.3" fill="#7df0ff"/><circle cx="23.6" cy="19.2" r="2.3" fill="#7df0ff"/></g></svg>';
function render(S){
  const p=S.p,L=ctx(p),{w,h,N,wl}=L,st=S.st,B=CT.board,cs=CT.cs;
  const at=c=>`translate(${c%w*cs}px,${(c/w|0)*cs}px)`;
  if(!B.classList.contains('cai')||B._p!==p||B.childElementCount!==N+st.b.length+1){
    B.className='cai';B._p=p;let o='';
    for(let c=0;c<N;c++){
      const r=c/w|0,k=c%w;
      if(wl[c])o+=`<div class="cw${r<h-1&&!wl[c+w]?' fr':''}"></div>`;
      else o+=`<div class="cf${(r+k)&1?' od':''}" data-i="${c}">${L.isG[c]?'<i></i>':''}</div>`;
    }
    o+=st.b.map((c,i)=>`<div class="cb" data-b="${i}" style="transform:${at(c)}">${CRATE}</div>`).join('')+`<div class="cp" style="transform:${at(st.m)}">${BOT}</div>`;
    B.innerHTML=o;
  }
  const W=walk&&walk.S===S&&!calm()?walk:null,bx=B.querySelectorAll('.cb'),pl=B.querySelector('.cp');walk=null;
  let on=0;
  st.b.forEach((c,i)=>{const e=bx[i];e.style.transform=at(c);e.classList.toggle('ok',!!L.isG[c]);on+=L.isG[c]});
  pl.style.transform=at(st.m);pl.className='cp f'+(bump>=0?bump:st.f);
  if(bump>=0){void pl.offsetWidth;pl.classList.add('bp')}
  bump=-1;
  /* un simple nouveau dessin (fin de partie, indice) ne coupe pas l'animation en cours */
  const sig=st.m+'/'+st.b.join();
  if(pl._k!==sig)for(const e of [pl,...bx])if(e._a){e._a.cancel();e._a=null}
  pl._k=sig;
  if(W&&pl.animate){
    const n=W.pa.length-1,ms=Math.min(75,480/n);
    pl._a=pl.animate(W.pa.map(c=>({transform:at(c)})),{duration:ms*n});
    if(W.bi>=0)bx[W.bi]._a=bx[W.bi].animate([{transform:at(W.from)},{transform:at(st.b[W.bi])}],{duration:ms*Math.max(1,n-W.wk),delay:ms*W.wk,fill:'backwards'});
  }
  CT.flash=-1;
  B.classList.toggle('won',!!S.done&&S.result==='win');
  CT.sub(`${lvl(S)} · ${on}/${st.b.length} rangée${on>1?'s':''} · ${st.n} pas, ${st.q} poussée${st.q>1?'s':''}`);
}

/* ---------- aide graduée ---------- */
/* suite d'une solution connue si la position actuelle s'y trouve */
function along(L,st,b0,path){
  const key=st.b.slice().sort(num).join(),bs=b0.slice();
  for(let i=0;i<path.length;i++){
    const [b,d]=path[i],v=L.DV[d];
    if(bs.slice().sort(num).join()===key){flood(L,occOf(L,st.b),st.m);if(L.mk[b-v]===L.sc)return path.slice(i)}
    const j=bs.indexOf(b);if(j<0)return null;
    bs[j]=b+v;
  }
  return null;
}
let cache=null; /* dernière solution trouvée par l'aide : {p, b, path} */
function known(L,p,st){return along(L,st,p.b,p.path)||(cache&&cache.p===p?along(L,st,cache.b,cache.path):null)}
function route(L,p,st,maxN,maxMs){const a=known(L,p,st);return a?{path:a}:solve(L,st.b,st.m,maxN,maxMs)}
/* rang, dans l'historique, de la dernière position dont une solution est connue ou se trouve vite ; −1 si rien à annuler */
function back(S,L){
  const H=S.hist;if(!H.length)return -1;
  let lo=0,hi=H.length;
  while(hi-lo>1){const m=(lo+hi)>>1;if(route(L,S.p,JSON.parse(H[m].snap).st,1500,90).path)lo=m;else hi=m}
  return lo;
}
const SIDE=['juste en dessous','à sa gauche','juste au-dessus','à sa droite'],TO=['vers le haut','vers la droite','vers le bas','vers la gauche'];
const box=i=>`.cb[data-b="${i}"]`;
function rewind(S,L,steps){
  const i=back(S,L);
  if(i<0){steps.push({text:'Recommencez la partie depuis le menu.'});return{steps}}
  const q=S.hist.length-i;
  steps.push({text:`Revenez ${q>1?`${q} coups`:'un coup'} en arrière avec « Annuler » : une solution existe depuis cette position.`});
  return{steps,apply:S=>{const g=S.hist[i];S.hist.length=i;Object.assign(S,JSON.parse(g.snap));return true},label:'Revenir en arrière'};
}
function explain(S){
  const p=S.p,L=ctx(p),st=S.st,occ=occOf(L,st.b);
  /* caisse coincée */
  const bad=st.b.findIndex(b=>!L.isG[b]&&(L.dead[b]||frozen(L,occ,b)));
  if(bad>=0){
    const b=st.b[bad],fz=frozen(L,occ,b);
    return rewind(S,L,[
      {text:'Une caisse est coincée : elle ne peut plus rejoindre d’emplacement, et la partie ne peut pas se terminer ainsi. Laquelle ?'},
      {text:fz?'Cette caisse est bloquée dans les deux sens, par les murs ou par une voisine elle-même bloquée.':'Depuis cette case, aucune suite de poussées ne mène à un emplacement : le mur empêche de se placer du bon côté de la caisse.',selFocus:box(bad)}
    ]);
  }
  const r=route(L,p,st,9000,800);
  if(!r.path||!r.path.length)return rewind(S,L,[{text:r.lost
    ?'Aucune caisse n’est coincée à elle seule, mais les caisses se gênent : cette position n’a plus de solution.'
    :'Pas de solution trouvée à temps depuis cette position. Gardez toujours un passage derrière chaque caisse, et rangez d’abord les emplacements du fond.'}]);
  if(!known(L,p,st))cache={p,b:st.b.slice(),path:r.path};
  const [b,d]=r.path[0],v=L.DV[d],i=st.b.indexOf(b);let k=1;
  while(k<r.path.length&&r.path[k][0]===b+k*v&&r.path[k][1]===d)k++;
  const end=b+k*v,zone=[];
  for(const y of [-L.w,0,L.w])for(const x of [-1,0,1])if(!L.wl[b+y+x])zone.push(b+y+x);
  return{steps:[
    {text:'La prochaine poussée utile se joue dans la zone teintée. Avant de pousser, vérifiez que vous pourrez encore passer derrière la caisse ensuite.',zone},
    {text:`C’est cette caisse qu’il faut pousser${L.isG[b]?', même si elle est déjà rangée : elle gêne le passage':''}. De quel côté vous placer ?`,zone,selFocus:box(i)},
    {text:`Placez-vous ${SIDE[d]} et poussez-la ${TO[d]}, ${k>1?`de ${k} cases`:'d’une case'}.`,zone:[b-v],focus:[end],selFocus:box(i)}
  ],apply:S=>{
    const s=S.st,pa=steps(L,occOf(L,s.b),s.m,b-v);if(!pa)return false;
    CT.snap();
    const wk=pa.length-1;for(let j=0;j<k;j++)pa.push(b+j*v);
    s.b[i]=end;s.m=end-v;s.f=d;s.n+=wk+k;s.q+=k;
    walk={S,pa,wk,bi:i,from:b};
    return true;
  },label:'Jouer cette poussée'};
}

const CSS=`
#app.gm-caisses{--sc1:light-dark(#f1e2c2,#2e2412);--sc2:light-dark(#c79f62,#120c05);--mk:light-dark(rgba(110,70,10,.09),rgba(255,210,130,.04));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cg fill='none' stroke='%23000' stroke-width='5' stroke-linejoin='round'%3E%3Cpath d='M18 22h44v44H18zM18 66l44-44M92 92h40v40H92zM92 92l40 40'/%3E%3C/g%3E%3C/svg%3E") center/150px}
.cai{display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);border-radius:10px;overflow:hidden;background:light-dark(#5d4a37,#2a2018);box-shadow:0 0 0 2px light-dark(#4a3825,#1a130c),0 22px 40px -4px var(--shd)}
.cai .cw{position:relative;background:var(--tx-grain),linear-gradient(160deg,light-dark(#8d7760,#54463a),light-dark(#76624e,#44382d));box-shadow:inset 1px 1px 0 rgba(255,255,255,.13),inset -1px -1px 0 rgba(0,0,0,.13)}
.cai .fr::after{content:"";position:absolute;left:0;right:0;bottom:0;height:36%;background:linear-gradient(90deg,transparent 47%,rgba(0,0,0,.3) 47% 53%,transparent 53%),linear-gradient(180deg,rgba(255,255,255,.22) 0 7%,transparent 7%),linear-gradient(180deg,light-dark(#5b4835,#33291f),light-dark(#453524,#241c14))}
.cai .cf{position:relative;display:grid;place-items:center;background:var(--tx-grain),light-dark(#e9dcc3,#3a3229);box-shadow:inset 0 0 0 .5px light-dark(rgba(90,60,20,.16),rgba(255,230,190,.07))}
.cai .od{background:var(--tx-grain),light-dark(#e0d1b4,#332b23)}
.cai .cf i{width:64%;height:64%;border-radius:18%;border:max(2px,calc(var(--cs)*.075)) dashed light-dark(#1f7a4d,#58cf90);background:radial-gradient(circle,light-dark(#1f7a4d,#58cf90) 0 17%,transparent 19%),light-dark(rgba(31,122,77,.14),rgba(88,207,144,.13));pointer-events:none}
.cai .cb,.cai .cp{position:absolute;left:0;top:0;width:var(--cs);height:var(--cs);pointer-events:none;transition:transform .1s linear;border-radius:12%}
.cai .cp{z-index:2}
.cai .cb svg,.cai .cp svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.cai .c1{fill:#c98c45}.cai .c2{fill:none;stroke:#8f5a22;stroke-width:1.4}.cai .c3{fill:none;stroke:#e2b06b;stroke-width:5}.cai .c4{fill:none;stroke:#a06a2c;stroke-width:3.6}
.cai .ck{display:none}
.cai .ok .c1{fill:#4fa564}.cai .ok .c2{stroke:#2a7440}.cai .ok .c3{stroke:#8ed29b}.cai .ok .c4{stroke:#2f8048}
.cai .ok .ck{display:block}.cai .ck circle{fill:#1d6b3a}.cai .ck path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.cai .bk{display:none}
.cai .f0 .ey{display:none}.cai .f0 .bk{display:block}
.cai .f1 .ey{transform:translateX(3.4px)}.cai .f3 .ey{transform:translateX(-3.4px)}
.cai .bp svg{animation:caibp .18s ease}
.cai .f0.bp{--bx:0;--by:-9%}.cai .f1.bp{--bx:9%;--by:0}.cai .f2.bp{--bx:0;--by:9%}.cai .f3.bp{--bx:-9%;--by:0}
@keyframes caibp{50%{transform:translate(var(--bx),var(--by))}}
.cai.won .cb svg{animation:caiwin .5s ease both .25s}
.cai.won .cp svg{animation:caiwin .5s ease .3s 3}
@keyframes caiwin{45%{transform:translateY(-14%)}}
@media(prefers-reduced-motion:reduce){.cai .cb,.cai .cp{transition:none}.cai svg{animation:none!important}}`;

const ARW=['M12 19V5M6 11l6-6 6 6','M5 12h14M13 6l6 6-6 6','M12 5v14M6 13l6 6 6-6','M19 12H5M11 6l-6 6 6 6'],LBL=['Haut','Droite','Bas','Gauche'];
const ico=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const vc=(x,y,ok)=>`<g transform="translate(${x} ${y})"><rect x="1" y="3" width="25" height="25" rx="3.5" fill="#1d0f00" fill-opacity=".35"/><rect width="25" height="25" rx="3.5" fill="${ok?'#4fa564':'#d0924a'}"/><path d="M4 21 21 4" stroke="${ok?'#8ed29b':'#ecc081'}" stroke-width="4"/><rect x="2" y="2" width="21" height="21" rx="2" fill="none" stroke="${ok?'#2f8048':'#9c6428'}" stroke-width="3"/><path d="M3 1.4h19" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/>${ok?'<circle cx="12.5" cy="12.5" r="7.4" fill="#1d6b3a"/><path d="M8.8 12.8l2.8 2.8 5-5.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>':''}</g>`;
const spec={
  name:'Pousse-caisses',alias:'Ranger l’entrepôt',fam:'petits',ord:6,pal:'ochre',noun:'partie',
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}, ${CFG[d][2]} caisses`,labelName:'Entrepôt',
  rule:'Poussez toutes les caisses sur les emplacements. On pousse, on ne tire jamais.',
  rules:`<ul><li>Le robot avance d’une case vers le haut, le bas, la gauche ou la droite.</li><li>S’il y a une caisse devant lui, il la pousse d’une case, à condition que la case suivante soit libre.</li><li>Il ne pousse qu’une caisse à la fois et ne peut pas la tirer : une caisse dans un coin y reste.</li><li>La partie est gagnée quand chaque emplacement a sa caisse. N’importe quelle caisse convient.</li></ul><p>Glissez le doigt dans une direction pour avancer d’une case. Touchez une case libre pour y aller directement, ou une caisse voisine du robot pour la pousser. L’outil « Croix » affiche quatre flèches.</p><p>De 2 caisses en facile à 5 en expert. Les entrepôts sont tirés au hasard et chacun est résolu par l’ordinateur avant d’être proposé. L’indice montre où agir, puis quelle caisse, puis la poussée ; il signale aussi une caisse coincée et le nombre de coups à annuler.</p>`,
  vignette:`<defs><linearGradient id="v-caisses-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3e4c6"/><stop offset="1" stop-color="#cfae78"/></linearGradient><linearGradient id="v-caisses-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9a8068"/><stop offset="1" stop-color="#5f4a36"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-caisses-f)"/><path d="M32 22v74M64 22v74M0 54h96M0 86h96" stroke="#7a5320" stroke-opacity=".18"/><rect width="96" height="17" fill="url(#v-caisses-w)"/><rect y="17" width="96" height="8" fill="#443220"/><path d="M16 17v8M48 17v8M80 17v8" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/><rect x="66" y="58" width="23" height="23" rx="4" fill="#1f7a4d" fill-opacity=".18" stroke="#1f7a4d" stroke-width="2.6" stroke-dasharray="5 3"/><circle cx="77.5" cy="69.5" r="3.6" fill="#1f7a4d"/>${vc(62,29,1)}${vc(36,57,0)}<g transform="translate(1.5 52) scale(.85)"><ellipse cx="20" cy="35" rx="13" ry="3" fill="#1d0f00" fill-opacity=".35"/><path d="M20 10V5.6" stroke="#5b6470" stroke-width="1.8"/><circle cx="20" cy="4.6" r="2.5" fill="#ff5a4a"/><rect x="4.6" y="17" width="5.6" height="11" rx="2.8" fill="#c94a1c"/><rect x="29.8" y="17" width="7.4" height="6" rx="3" fill="#c94a1c"/><rect x="7.5" y="27" width="25" height="8" rx="4" fill="#2c343d"/><path d="M12 31h.1M17.3 31h.1M22.6 31h.1M27.9 31h.1" stroke="#8b98a5" stroke-width="2.6" stroke-linecap="round"/><rect x="8.5" y="9.6" width="23" height="19.6" rx="7" fill="#f0702c"/><path d="M12 12.6q8-3 16 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/><rect x="14" y="14.4" width="17" height="9.6" rx="4.8" fill="#16222c"/><circle cx="19.6" cy="19.2" r="2.3" fill="#7df0ff"/><circle cx="26.2" cy="19.2" r="2.3" fill="#7df0ff"/></g>`,
  glyph:`<rect x="20" y="16" width="22" height="22" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M23.5 34.5l15-15" stroke="#fff" stroke-width="3" stroke-opacity=".6"/><path d="M4 27h10M10 22l5 5-5 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 42h40" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-opacity=".6"/>`,
  histMax:600,
  setup(ct){CT=ct;ct.css(CSS)},
  gen,
  init:p=>({st:{b:p.b.slice(),m:p.m,f:2,n:0,q:0},croix:false}),
  render,
  fit(S,W,H){
    const {w,h}=S.p,cs=Math.max(20,Math.min(56,Math.floor(Math.min(W/w,H/h))));
    CT.cs=cs;CT.board.style.cssText=`--w:${w};--cs:${cs}px`;
  },
  tools:(S,{undo,hint})=>`${S.croix?`<div class="trow">${[3,0,2,1].map(d=>CT.gb('d'+d,ico(ARW[d]),LBL[d])).join('')}</div>`:''}<div class="trow">${undo}${CT.gb('croix',ico('M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'),'Croix',S.croix)}${hint}</div>`,
  act(S,x){
    if(S.done)return;
    if(x==='croix'){S.croix=!S.croix;CT.tools();CT.save()}
    else if(/^d[0-3]$/.test(x))step(S,+x[1]);
  },
  down(S,e){
    const el=CT.cellAt(e);
    dg={S,x:e.clientX,y:e.clientY,c:el?+el.dataset.i:-1,go:false};CT.capture(e);
  },
  move(S,e){
    const g=dg;if(!g||g.S!==S||g.go)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
    g.go=true;step(S,Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
  },
  up(S,e,cancel){
    const g=dg;dg=null;if(!g||g.S!==S||g.go||cancel||g.c<0)return;
    tap(S,g.c);
  },
  key(S,e){
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(d<0)return;e.preventDefault();step(S,d);
  },
  explain,
  won:isWon,
  endText(S){const {n,q}=S.st;return `${q} poussée${q>1?'s':''} et ${n} pas.`},
  finish(){dg=null}
};
(window.CTQ=window.CTQ||[]).push(['caisses',spec]);
})();
