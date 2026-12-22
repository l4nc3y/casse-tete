/* Casse-tête : Chemin de nombres (Hidato). Famille « grilles », jeu libre (gestes propres), contrat en tête de app.js.
   p = {w, h, N, ok:[1 = case, 0 = trou], giv:[nombre donné | 0], sol:[nombre de la solution | 0]} (carré de w × w cases, trous compris) ;
   S.st = {v:[nombre posé par le joueur | 0]} ; S.cur : case de départ du prochain coup, S.last : son nombre ; S.dir : 1 (nombre suivant) ou -1 (précédent).
   Génération : chemin au hasard qui passe par toutes les cases, puis retrait des nombres tant que les déductions suffisent. */
(()=>{
let CT,drag=null,warn=null;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const any=a=>a[Math.random()*a.length|0];
const lvl=S=>CT.LL(spec,S.diff);
/* formes possibles [forme, côté, taille des coins ôtés], part minimale de nombres donnés, rang admis, rang réellement demandé */
const CFG={
  facile:{sh:[['carre',5,0]],keep:.42,max:1,min:1,nm:'5 × 5'},
  moyen:{sh:[['carre',6,0],['losange',7,2]],keep:.3,max:2,min:2,nm:'6 × 6 ou losange 7 × 7'},
  difficile:{sh:[['carre',7,0],['croix',8,2]],keep:.2,max:3,min:3,nm:'7 × 7 ou croix 8 × 8'},
  expert:{sh:[['carre',8,0],['losange',8,2]],keep:.1,max:4,min:4,nm:'8 × 8 ou losange 8 × 8'}
};

/* ---------- structure : C = cases, O = voisines de chaque case (diagonales comprises) ---------- */
function mask(sh,n,s){
  return range(n*n).map(c=>{
    const r=c/n|0,k=c%n,a=Math.min(r,n-1-r),b=Math.min(k,n-1-k);
    return sh==='losange'?(a+b<s?0:1):sh==='croix'?(a<s&&b<s?0:1):1;
  });
}
function graph(n,ok){
  const A=CT.nb(n).a;
  return{n,C:range(n*n).filter(c=>ok[c]),O:range(n*n).map(c=>ok[c]?A[c].filter(y=>ok[y]):[])};
}
const GC=new WeakMap();
function geo(p){let g=GC.get(p);if(!g){g=graph(p.w,p.ok);GC.set(p,g)}return g}

/* ---------- déductions ----------
   scan : pour chaque nombre manquant, les cases vides assez proches du nombre connu qui le précède et de celui qui le suit
   (pas comptés à travers les cases vides) ; ko : impossibilité ({t} nombre sans place, {c} case sans nombre, {a,b} voisins qui ne se touchent pas) */
function scan(Q,v){
  const {n,C,O}=Q,N=C.length,pos=new Array(N+2).fill(-1),cand=new Array(N+1).fill(null),lst=new Array(n*n).fill(null),gaps=[];
  let a=0,miss=0,ko=null;
  for(const c of C){if(v[c])pos[v[c]]=c;else lst[c]=[]}
  for(let t=1;t<=N;t++){
    if(pos[t]<0){miss++;continue}
    if(a&&t-a===1){if(!ko&&!O[pos[a]].includes(pos[t]))ko={a,b:t}}
    else if(a)gaps.push([a,t]);
    a=t;
  }
  const walk=(s,lim)=>{
    const d=new Int8Array(n*n),q=[s];
    for(let i=0;i<q.length;i++){const x=q[i];if(d[x]>=lim)continue;for(const y of O[x])if(!v[y]&&!d[y]){d[y]=d[x]+1;q.push(y)}}
    return d;
  };
  for(const [a,b] of gaps){
    const L=b-a,da=walk(pos[a],L-1),db=walk(pos[b],L-1);
    for(let t=a+1;t<b;t++)cand[t]=[];
    for(const c of C)if(da[c]&&db[c])for(let t=a+da[c];t<=b-db[c];t++){cand[t].push(c);lst[c].push(t)}
  }
  if(!ko)for(let t=1;t<=N&&!ko;t++)if(cand[t]&&!cand[t].length)ko={t};
  if(!ko)for(const c of C)if(lst[c]&&!lst[c].length){ko={c};break}
  return{v,pos,cand,lst,gaps,miss,ko};
}
/* rang 1 : nombre à une seule place ; rang 2 : case qu'un seul nombre peut occuper */
function singles(Q,A,max){
  const o=[];
  A.cand.forEach((l,t)=>{if(l&&l.length===1)o.push({r:1,k:'nombre',t,c:l[0]})});
  if(max>1)for(const c of Q.C)if(A.lst[c]&&A.lst[c].length===1)o.push({r:2,k:'case',t:A.lst[c][0],c});
  return o;
}
/* rang 3 : tous les chemins entre deux nombres connus proches (quatre nombres manquants au plus) */
function gapStep(Q,A){
  for(const [a,b] of A.gaps){
    if(b-a>5)continue;
    const use=range(b-a-1).map(()=>new Set()),cnt=new Map(),path=[];let paths=0,over=false;
    const rec=(x,t)=>{
      if(over)return;
      if(t===b){
        if(++paths>250){over=true;return}
        path.forEach((c,i)=>{use[i].add(c);cnt.set(c,(cnt.get(c)||0)+1)});
        return;
      }
      for(const y of Q.O[x])if(!A.v[y]&&!path.includes(y)&&A.cand[t].includes(y)){path.push(y);rec(y,t+1);path.pop()}
    };
    rec(A.pos[a],a+1);
    if(over||!paths)continue;
    const all=[...cnt.keys()],X=all.filter(c=>cnt.get(c)===paths),g={r:3,a,b,paths,all,X};
    for(let i=0;i<use.length;i++)if(use[i].size===1&&A.cand[a+1+i].length>1)return{...g,k:'passage',t:a+1+i,c:[...use[i]][0]};
    if(X.length)for(let t=1;t<A.cand.length;t++){
      const l=A.cand[t];if(!l||t>a&&t<b)continue;
      const m=l.filter(c=>!X.includes(c));if(m.length===1&&l.length>1)return{...g,k:'pris',t,c:m[0]};
    }
    for(const c of Q.C){
      const l=A.lst[c];if(!l||l.length<2)continue;
      const m=l.filter(t=>t>a&&t<b?use[t-a-1].has(c):!X.includes(c));if(m.length===1)return{...g,k:'reste',t:m[0],c};
    }
  }
  return null;
}
/* rang 4 : de deux possibilités, l'une enfreint aussitôt une règle (élimination directe, sans rien suivre) */
function tryStep(Q,A){
  const bad=(c,t)=>{const w=A.v.slice();w[c]=t;return scan(Q,w).ko};
  for(let t=1;t<A.cand.length;t++){
    const l=A.cand[t];if(!l||l.length!==2)continue;
    for(let i=0;i<2;i++){const ko=bad(l[i],t);if(ko)return{r:4,k:'essai',t,c:l[1-i],no:l[i],ko}}
  }
  for(const c of Q.C){
    const l=A.lst[c];if(!l||l.length!==2)continue;
    for(let i=0;i<2;i++){const ko=bad(c,l[i]);if(ko)return{r:4,k:'essai2',t:l[1-i],c,no:l[i],ko}}
  }
  return null;
}
/* prochaine déduction au-delà des règles directes */
const hard=(Q,A,max)=>(max>2&&gapStep(Q,A))||(max>3&&tryStep(Q,A))||null;
/* résolution complète : ok, plus haut rang utilisé */
function run(Q,g,max){
  const v=g.slice();let t=1;
  for(let k=0;k<=Q.C.length;k++){
    const A=scan(Q,v);
    if(A.ko)return{ok:false,t};
    if(!A.miss)return{ok:true,t};
    const s=singles(Q,A,max);
    if(s.length){for(const e of s){v[e.c]=e.t;if(e.r>t)t=e.r}continue}
    const e=hard(Q,A,max);if(!e)return{ok:false,t};
    v[e.c]=e.t;if(e.r>t)t=e.r;
  }
  return{ok:false,t};
}

/* ---------- génération ---------- */
/* chemin qui passe une fois par chaque case : on avance vers la case la plus enclavée, puis on brasse en retournant des bouts de chemin */
function pathOf(Q){
  const {C,O,n}=Q,N=C.length;
  for(let at=0;at<300;at++){
    const seen=new Uint8Array(n*n),path=[any(C)];seen[path[0]]=1;
    while(path.length<N){
      let b=-1,bd=1e9;
      for(const y of O[path[path.length-1]]){
        if(seen[y])continue;
        const d=O[y].reduce((s,z)=>s+(seen[z]?0:1),0)+Math.random()*.9;if(d<bd){bd=d;b=y}
      }
      if(b<0)break;
      seen[b]=1;path.push(b);
    }
    if(path.length<N)continue;
    for(let s=0;s<N*10;s++){
      if(Math.random()<.5)path.reverse();
      const j=path.indexOf(any(O[path[N-1]]));if(j===N-2)continue;
      const tail=path.splice(j+1).reverse();path.push(...tail);
    }
    return path;
  }
  return null;
}
function hdGen(d){
  const {sh,keep,max,min}=CFG[d],t0=Date.now(),el=()=>Date.now()-t0;let best=null,bt=-1;
  for(let at=0;at<80;at++){
    if(best&&(bt>=min||el()>1500))break;
    const [f,n,s]=any(sh);let ok=mask(f,n,s),Q=graph(n,ok),path=pathOf(Q);
    if(!path){ok=mask('carre',n,0);Q=graph(n,ok);path=range(n*n).map(c=>{const r=c/n|0,k=c%n;return r*n+(r%2?n-1-k:k)})}
    const N=path.length,sol=new Array(n*n).fill(0),mk=Math.ceil(keep*N);path.forEach((c,i)=>{sol[c]=i+1});
    const g=sol.slice();let left=N;
    /* le rang 4 est plus lent : on ne l'emploie que pour les derniers retraits */
    for(const mx of max>3?[3,4]:[max])for(const c of shuffle(Q.C.slice())){
      if(left<=mk||el()>2300)break;
      const o=g[c];if(!o||o===1||o===N)continue;
      g[c]=0;if(run(Q,g,mx).ok)left--;else g[c]=o;
    }
    const r=run(Q,g,max);
    if(r.ok&&r.t>bt){bt=r.t;best={w:n,h:n,N,ok,giv:g,sol}}
  }
  return best;
}

/* ---------- état ---------- */
const val=(S,c)=>S.p.giv[c]||S.st.v[c];
const vals=S=>S.p.giv.map((x,c)=>x||S.st.v[c]);
function posOf(S){const o=new Array(S.p.N+2).fill(-1);vals(S).forEach((x,c)=>{if(x)o[x]=c});return o}
/* case de départ : celle que le joueur a choisie, à défaut le 1 (ou le dernier nombre si l'on descend) */
const curOf=(S,pos)=>S.cur>=0&&val(S,S.cur)?S.cur:pos[S.dir<0?S.p.N:1];
/* prochain nombre à poser : t, à côté de la case from ; les nombres déjà en place sont sautés ; null si la grille est pleine */
function nextOf(S,pos=posOf(S)){
  const N=S.p.N,d=S.dir<0?-1:1,go=t=>{while(t+d>=1&&t+d<=N&&pos[t+d]>=0)t+=d;return t},out=t=>t+d<1||t+d>N;
  let t=go(val(S,curOf(S,pos)));
  if(out(t)){t=go(d>0?1:N);if(out(t))return null}
  return{t:t+d,from:pos[t],d};
}
/* cases en défaut : deux nombres connus trop éloignés pour le nombre de pas qui les sépare */
function badOf(S,pos){
  const n=S.p.w,o=new Set();let a=0;
  for(let t=1;t<=S.p.N;t++){
    if(pos[t]<0)continue;
    if(a){const x=pos[a],y=pos[t];if(Math.max(Math.abs((x/n|0)-(y/n|0)),Math.abs(x%n-y%n))>t-a){o.add(x);o.add(y)}}
    a=t;
  }
  return o;
}
function hdWon(S){
  const pos=posOf(S),O=geo(S.p).O;
  for(let t=1;t<=S.p.N;t++)if(pos[t]<0||(t>1&&!O[pos[t-1]].includes(pos[t])))return false;
  return true;
}
function place(S,c,t){CT.snap();S.st.v[c]=t;S.cur=c;S.last=t;CT.render();CT.save();CT.check()}
/* le nombre t vient d'être retiré : le départ revient au nombre connu qui le précède dans le sens choisi */
function back(S,t){
  const pos=posOf(S),d=S.dir<0?-1:1;let x=t-d;while(x>=1&&x<=S.p.N&&pos[x]<0)x-=d;
  S.cur=x>=1&&x<=S.p.N?pos[x]:-1;S.last=S.cur>=0?x:0;
}
function wipe(S,c){
  const t=S.st.v[c];if(!t)return;
  CT.snap();S.st.v[c]=0;back(S,t);
  CT.render();CT.save();
}
function refuse(S,c){
  const w=warn={S,c};CT.render();
  setTimeout(()=>{if(warn!==w)return;warn=null;if(CT.S===S&&!S.done&&CT.view==='game')CT.render()},420);
}

/* ---------- rendu ---------- */
function hdRender(S){
  const p=S.p,{w:n,N,ok,giv}=p,O=geo(p).O,pos=posOf(S),bad=badOf(S,pos),nx=S.done?null:nextOf(S,pos),cur=S.done?-1:curOf(S,pos),cs=CT.cs,st=cs+(n>6?2:3),W=n*st-(st-cs);
  let h='',ln='',ko='',cnt=0;
  for(let c=0;c<n*n;c++){
    if(!ok[c]){h+='<div class="hole"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#hd-leaf"/></svg></div>';continue}
    const x=val(S,c);let cl='cell',inner='';
    if(x){cnt++;cl+=giv[c]?' giv':' put';if(x===1||x===N)cl+=' end';inner=`<b>${x}</b>`}
    else if(nx&&O[nx.from].includes(c)){cl+=' can';inner=`<em>${nx.t}</em>`}
    if(c===cur)cl+=' cur';if(nx&&c===nx.from)cl+=' src';
    if(bad.has(c))cl+=' bad';
    if(warn&&warn.S===S&&warn.c===c)cl+=' no';
    if(c===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${x?(x/N*22).toFixed(1):0}">${inner}</div>`;
  }
  /* trait entre deux nombres qui se suivent, raccourci pour ne pas couvrir les chiffres */
  for(let t=1;t<N;t++){
    const a=pos[t],b=pos[t+1];if(a<0||b<0||!O[a].includes(b))continue;
    const x1=(a%n)*st+cs/2,y1=(a/n|0)*st+cs/2,x2=(b%n)*st+cs/2,y2=(b/n|0)*st+cs/2,q=.33,f=v=>v.toFixed(1);
    ln+=`M${f(x1+(x2-x1)*q)} ${f(y1+(y2-y1)*q)}L${f(x2-(x2-x1)*q)} ${f(y2-(y2-y1)*q)}`;
  }
  if(ln)ko=`<path class="hd-l0" d="${ln}"/><path class="hd-l1" d="${ln}"/>`;
  h+=`<svg class="ov" viewBox="0 0 ${W} ${W}" aria-hidden="true">${ko}</svg>`;
  CT.board.className='hida'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${cnt}/${N} nombres`);
}
function hdTools(S,{undo,hint}){
  const x=nextOf(S),c=curOf(S,posOf(S));
  return `<div class="hd-bar">${x?`<span>Prochain nombre</span><b>${x.t}</b><span>à côté du ${x.t-x.d}</span>`:'<span>Tous les nombres sont posés</span>'}</div><div class="trow">${CT.gb('dir',S.dir<0?'hd-dn':'hd-up',S.dir<0?'Précédent':'Suivant')}${CT.tb('g','u-erase','Effacer',`data-x="gomme"${c>=0&&S.st.v[c]?'':' disabled'}`)}${undo}${hint}</div>`;
}

/* ---------- aide graduée : erreurs, puis déduction la plus simple dans l'état du joueur ---------- */
function hdExplain(S){
  const p=S.p,Q=geo(p),{sol,N}=p,O=Q.O,v=vals(S);
  const wrong=Q.C.filter(c=>S.st.v[c]&&S.st.v[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>{CT.snap();S.st.v[c]=0;return c});
  const A=scan(Q,v);if(!A.miss)return null;
  const s=singles(Q,A,4),touch=e=>A.pos[e.t-1]>=0||A.pos[e.t+1]>=0;
  const e=s.find(e=>e.r===1&&touch(e))||s[0]||hard(Q,A,4);
  const B=x=>`<b>${x}</b>`,lo=t=>{while(A.pos[t]<0)t--;return t},hi=t=>{while(A.pos[t]<0)t++;return t};
  const put=(c,t)=>S=>{CT.snap();S.st.v[c]=t;S.cur=c;S.last=t;return c};
  if(!e){
    /* dernier recours : le nombre manquant qui a le moins de places */
    let t=0;for(let i=1;i<=N;i++)if(A.cand[i]&&(!t||A.cand[i].length<A.cand[t].length))t=i;
    const c=sol.indexOf(t),z=[A.pos[lo(t)],A.pos[hi(t)]];
    return{steps:[
      {text:`Pas de déduction simple ici. Entre le ${B(lo(t))} et le ${B(hi(t))}, cherchez les cases où le ${B(t)} peut aller.`,zone:[...z,...A.cand[t]]},
      {text:`Dans la solution, le ${B(t)} est dans la case cerclée.`,zone:z,focus:[c]}
    ],apply:put(c,t)};
  }
  const {t,c}=e,a=lo(t),b=hi(t),ends=[A.pos[a],A.pos[b]],pas=x=>`${x} pas`;
  const dist=`à ${pas(t-a)} du ${B(a)} et à ${pas(b-t)} du ${B(b)}`;
  let steps;
  if(e.k==='nombre')steps=[
    {text:`Regardez entre le ${B(a)} et le ${B(b)} : ${b-a>2?'un des nombres qui manquent n’a plus':'le nombre qui manque n’a plus'} qu’une place possible.`,zone:ends},
    {text:`C’est le ${B(t)}. Il est ${dist}, en passant de case vide en case vide. Quelles cases sont assez proches des deux ?`,zone:ends},
    {text:`Une seule convient : la case cerclée reçoit le ${B(t)}.`,zone:ends,focus:[c]}];
  else if(e.k==='case')steps=[
    {text:'Toutes les cases finissent par être remplies. Dans la zone teintée, l’une d’elles n’accepte plus qu’un seul nombre.',zone:[c,...O[c]]},
    {text:'C’est la case cerclée. Comptez les pas depuis les nombres connus : la plupart des nombres manquants ne peuvent pas venir jusqu’ici à temps.',zone:[c,...O[c]],focus:[c]},
    {text:`Seul le ${B(t)} le peut : il est ${dist}.`,zone:ends,focus:[c]}];
  else if(e.r===3){
    const G=[A.pos[e.a],A.pos[e.b]],one=e.paths===1,U=[...G,...e.all],need=[...G,...e.X];
    steps=[{text:`Dessinez les chemins possibles entre le ${B(e.a)} et le ${B(e.b)} : il n’y a que ${e.b-e.a-1} nombre${e.b-e.a>2?'s':''} à placer entre eux.`,zone:G}];
    if(e.k==='passage')steps.push({text:one?`Un seul chemin convient : il passe par les cases teintées. Où tombe le ${B(t)} ?`:`Tous les chemins possibles restent dans les cases teintées. Où tombe le ${B(t)} dans chacun d’eux ?`,zone:U},
      {text:`${one?'Sur ce chemin':'Quel que soit le chemin'}, le ${B(t)} est dans la case cerclée.`,zone:U,focus:[c]});
    else if(e.k==='pris')steps.push({text:`${one?'Un seul chemin convient':'Tous les chemins possibles ont des cases en commun'} : les cases teintées sont donc prises par les nombres de ${e.a+1} à ${e.b-1}. Quel autre nombre comptait sur elles ?`,zone:need},
      {text:`Le ${B(t)}, ${dist}, n’a plus qu’une place : la case cerclée.`,zone:need,focus:[c]});
    else steps.push({text:`${one?'Un seul chemin convient, celui des cases teintées':'Les chemins possibles restent dans les cases teintées'}. Tenez-en compte : une case de la grille n’accepte alors plus qu’un seul nombre.`,zone:U},
      {text:`C’est la case cerclée, et ce nombre est le ${B(t)}, ${dist}.`,zone:U,focus:[c]});
  }else{
    const k=e.ko,why=k.t?`le ${B(k.t)} n’aurait plus aucune place`:k.c!==undefined?'une case teintée ne pourrait plus recevoir aucun nombre':`le ${B(k.a)} et le ${B(k.b)} se suivraient sans se toucher`;
    const z=k.t?[A.pos[lo(k.t)],A.pos[hi(k.t)]]:k.c!==undefined?[k.c]:[A.pos[k.a],A.pos[k.b]].filter(x=>x>=0);
    if(e.k==='essai')steps=[
      {text:`Regardez entre le ${B(a)} et le ${B(b)} : un nombre y hésite entre deux cases, mais l’une des deux est exclue d’office.`,zone:ends},
      {text:`C’est le ${B(t)} : il ne peut aller que dans les deux cases cerclées. Laquelle bloquerait aussitôt un autre nombre ou une autre case ?`,zone:ends,focus:[c,e.no]},
      {text:`Dans l’autre case, ${why}. Le ${B(t)} va donc dans la case cerclée.`,zone:[...z,e.no],focus:[c]}];
    else steps=[
      {text:'Dans la zone teintée, une case n’accepte plus que deux nombres, et l’un des deux est exclu d’office.',zone:[c,...O[c]]},
      {text:`La case cerclée n’accepte que le ${B(Math.min(t,e.no))} ou le ${B(Math.max(t,e.no))}. Lequel bloquerait aussitôt un autre nombre ou une autre case ?`,zone:[c,...O[c]],focus:[c]},
      {text:`Avec le ${B(e.no)} ici, ${why}. C’est donc le ${B(t)}.`,zone:z,focus:[c]}];
  }
  return{steps,apply:put(c,t),label:'Poser le nombre',kind:e.k};
}

const CSS=`
#app.gm-hidato{--sc1:light-dark(#dff0d8,#14271c);--sc2:light-dark(#83b48b,#07130c);--mk:light-dark(rgba(25,85,50,.13),rgba(140,220,160,.055));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cpath d='M22 62C18 38 32 20 60 16c2 28-12 44-38 46zM92 128c-2-20 10-34 34-36 0 22-12 36-34 36z'/%3E%3Cpath d='M112 44c-12-6-16-18-10-32 14 6 18 18 10 32zM30 122c-10-8-10-20 0-30 10 10 10 22 0 30z'/%3E%3C/svg%3E") center/150px}
.hida{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:var(--gap);isolation:isolate}
.hida::before{content:"";position:absolute;inset:-9px;z-index:-1;border-radius:18px;background:var(--tx-feutre),linear-gradient(160deg,light-dark(#6da563,#2f5a3a),light-dark(#3d7a48,#142c1d));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1.5px rgba(10,45,20,.25),0 20px 36px -10px var(--shd)}
.hida .cell{position:relative;display:grid;place-items:center;border-radius:calc(var(--cs)*.26);background:light-dark(rgba(12,55,26,.26),rgba(0,0,0,.34));box-shadow:inset 0 2px 4px rgba(5,30,12,.35),0 1px 0 rgba(255,255,255,.14);font:700 calc(var(--cs)*.44)/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.hida .cell b{font-weight:inherit;position:relative;pointer-events:none}
.hida .cell em{font-style:normal;font-weight:500;font-size:.78em;color:#fff;opacity:.5;pointer-events:none}
.hida .giv{background:linear-gradient(160deg,#6d757a,#3c4448);color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.6);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),inset 0 -2.5px 0 rgba(0,0,0,.3),0 2.5px 4px rgba(5,25,10,.5)}
.hida .put{background:linear-gradient(160deg,light-dark(#fffdf2,#e9e6cf),light-dark(#e4e2c6,#bdbb9c));color:#24472f;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.8),inset 0 -2.5px 0 rgba(80,80,30,.25),0 2.5px 4px rgba(5,25,10,.45)}
.hida .end{background:linear-gradient(160deg,#f0b545,#a8690f);color:#fff}
.hida .can{background:light-dark(rgba(255,255,255,.24),rgba(255,255,255,.13));box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.4)}
.hida .src{outline:2px dashed #ffe08a;outline-offset:-3px}
.hida .cur{outline:3px solid #ffd45a;outline-offset:-1px}
.hida .bad{background:linear-gradient(160deg,#ef6a5e,#a82a20);color:#fff}
.hida .no{animation:hd-no .36s ease}
@keyframes hd-no{20%{transform:translateX(-4px)}50%{transform:translateX(4px)}80%{transform:translateX(-2px)}}
.hida .hole{display:grid;place-items:center}
.hida .hole svg{width:66%;height:66%;opacity:.75;pointer-events:none}
.hida .hole:nth-child(2n) svg{transform:rotate(95deg) scale(.85)}
.hida .hd-l0,.hida .hd-l1{fill:none;stroke-linecap:round}
.hida .hd-l0{stroke:rgba(30,50,10,.55);stroke-width:calc(var(--cs)*.13)}
.hida .hd-l1{stroke:#ffdf7e;stroke-width:calc(var(--cs)*.075)}
.hd-bar{display:flex;align-items:center;justify-content:center;gap:10px;min-height:38px;font-size:14px;color:color-mix(in srgb,var(--ink) 78%,transparent)}
.hd-bar b{min-width:46px;height:36px;padding:0 10px;border-radius:11px;display:grid;place-items:center;font:700 21px/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#24472f;background:linear-gradient(160deg,#fffdf2,#dedbba);box-shadow:inset 0 1.5px 0 #fff,inset 0 -2px 0 rgba(80,80,30,.25),0 2px 5px rgba(5,25,10,.4)}
@media(prefers-reduced-motion:reduce){.hida .no{animation:none}}`;

const spec={
  name:'Chemin de nombres',alias:'Suite à relier',fam:'grilles',ord:24,pal:'forest',noun:'grille',
  rule:'Placez tous les nombres pour que deux nombres qui se suivent se touchent toujours, par un côté ou par un coin.',
  rules:`<ul><li>Chaque case reçoit un nombre, de 1 au nombre de cases de la grille, une seule fois chacun.</li><li>Deux nombres qui se suivent sont toujours dans des cases voisines : en haut, en bas, à gauche, à droite ou en diagonale.</li><li>Certains nombres sont donnés, dont le premier et le dernier (cases dorées).</li></ul><p>Touchez un nombre pour partir de lui, puis une case voisine pour y poser le suivant ; vous pouvez aussi glisser le doigt de case en case. Le prochain nombre est affiché sous la grille et en transparence dans les cases où il peut se poser ; les nombres déjà en place sont sautés. Le bouton Suivant / Précédent change le sens de la suite. Pour retirer un nombre, touchez-le quand il est encadré, ou servez-vous du bouton Effacer. Un trait relie les nombres qui se suivent ; deux nombres trop éloignés l’un de l’autre passent en rouge.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner. Facile : compter les pas entre deux nombres connus. Moyen : repérer aussi une case qu’un seul nombre peut atteindre. Difficile : passages obligés entre deux nombres proches. Expert : écarter l’une de deux possibilités. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-hidato-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7fbf74"/><stop offset="1" stop-color="#1f5a36"/></linearGradient><linearGradient id="v-hidato-p" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffdf2"/><stop offset="1" stop-color="#d9d6b4"/></linearGradient><linearGradient id="v-hidato-g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7b848a"/><stop offset="1" stop-color="#363e42"/></linearGradient><linearGradient id="v-hidato-o" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffcb62"/><stop offset="1" stop-color="#b06f12"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-hidato-b)"/><path d="M0 22C2 8 10 1 24 0H0zM96 70c-14 2-22 12-22 26h22z" fill="#174a2b" fill-opacity=".55"/><g fill="#0b2c17" fill-opacity=".4"><rect x="13" y="16" width="22" height="22" rx="6"/><rect x="37" y="16" width="22" height="22" rx="6"/><rect x="61" y="16" width="22" height="22" rx="6"/><rect x="13" y="40" width="22" height="22" rx="6"/><rect x="37" y="40" width="22" height="22" rx="6"/><rect x="61" y="40" width="22" height="22" rx="6"/><rect x="13" y="64" width="22" height="22" rx="6"/><rect x="37" y="64" width="22" height="22" rx="6"/><rect x="61" y="64" width="22" height="22" rx="6"/></g><g fill="url(#v-hidato-p)"><rect x="37" y="37" width="22" height="22" rx="6"/><rect x="61" y="13" width="22" height="22" rx="6"/><rect x="13" y="61" width="22" height="22" rx="6"/><rect x="37" y="61" width="22" height="22" rx="6"/></g><rect x="13" y="13" width="22" height="22" rx="6" fill="url(#v-hidato-o)"/><rect x="61" y="37" width="22" height="22" rx="6" fill="url(#v-hidato-g)"/><path d="M31 31l10 10M55 41l10-10M72 32v8M65 55L55 65M40 72h-8" stroke="#3d4a12" stroke-width="5" stroke-linecap="round"/><path d="M31 31l10 10M55 41l10-10M72 32v8M65 55L55 65M40 72h-8" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/><g font-family="Outfit,system-ui,sans-serif" font-weight="700" font-size="14" text-anchor="middle" fill="#24472f"><text x="24" y="29" fill="#fff">1</text><text x="48" y="53">2</text><text x="72" y="29">3</text><text x="72" y="53" fill="#fff">4</text><text x="48" y="77">5</text><text x="24" y="77">6</text></g>`,
  glyph:`<path d="M12 12l12 12L36 12v24L12 36" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><g fill="#fff"><rect x="5" y="5" width="14" height="14" rx="4"/><rect x="17" y="17" width="14" height="14" rx="4"/><rect x="29" y="5" width="14" height="14" rx="4"/><rect x="29" y="29" width="14" height="14" rx="4"/><rect x="5" y="29" width="14" height="14" rx="4"/></g><g font-family="Outfit,system-ui,sans-serif" font-weight="600" font-size="10" text-anchor="middle" style="fill:var(--field)"><text x="12" y="15.500">1</text><text x="24" y="27.500">2</text><text x="36" y="15.500">3</text><text x="36" y="39.500">4</text><text x="12" y="39.500">5</text></g>`,
  label:d=>CFG[d].nm,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="hd-up" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></symbol>
<symbol id="hd-dn" viewBox="0 0 24 24"><path d="M20 12H5M11 6l-6 6 6 6"/></symbol>
<symbol id="hd-leaf" viewBox="0 0 24 24"><path d="M4 20C3 10 9 4 20 4c1 11-5 17-16 16z" fill="#2b6b3a"/><path d="M4 20C8 14 13 9 20 4c1 11-5 17-16 16z" fill="#1e5530"/><path d="M4 20C8 14 12 10 17 7" stroke="#a9d79a" stroke-opacity=".7" stroke-width="1.200" fill="none" stroke-linecap="round"/></symbol>`);
    ct.css(CSS);
  },
  gen:hdGen,
  init:p=>({st:{v:new Array(p.w*p.h).fill(0)},cur:p.giv.indexOf(1),dir:1,last:1}),
  /* le nombre de départ a disparu avec l'annulation : repartir du nombre connu juste avant */
  afterUndo(S){if(!(S.cur>=0&&val(S,S.cur))&&S.last)back(S,S.last)},
  fit(S,W,H){
    const n=S.p.w,g=n>6?2:3,c=Math.max(24,Math.min(64,Math.floor((Math.min(W,H-6)-g*(n-1))/n)));
    CT.cs=c;CT.board.style.cssText=`--n:${n};--cs:${c}px;--gap:${g}px`;
  },
  render:hdRender,tools:hdTools,toolsLive:true,won:hdWon,explain:hdExplain,
  act(S,x){
    if(S.done)return;
    if(x==='dir'){S.dir=S.dir<0?1:-1;CT.render();CT.save()}
    else if(x==='gomme'){const c=curOf(S,posOf(S));if(c>=0)wipe(S,c)}
  },
  down(S,e){
    drag=null;
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i;
    if(val(S,c)){
      /* un nombre posé, déjà encadré, est retiré au lever du doigt s'il n'a pas glissé */
      drag={S,c,last:c,off:S.cur===c&&!!S.st.v[c]};
      S.cur=c;S.last=val(S,c);CT.capture(e);CT.render();CT.save();
      return;
    }
    const nx=nextOf(S);if(!nx)return;
    if(!geo(S.p).O[nx.from].includes(c)){refuse(S,c);return}
    drag={S,c,last:c,off:false};
    CT.capture(e);place(S,c,nx.t);
  },
  /* glisser : chaque case voisine traversée près de son centre reçoit le nombre suivant */
  move(S,e){
    if(!drag||drag.S!==S)return;
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i;if(c===drag.last)return;
    const b=t.getBoundingClientRect();
    if(Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)>b.width*.38)return;
    drag.off=false;
    if(val(S,c)){drag.last=c;return}
    const nx=nextOf(S);if(!nx||nx.from!==drag.last||!geo(S.p).O[nx.from].includes(c))return;
    drag.last=c;place(S,c,nx.t);
  },
  up(S,e,cancel){
    const d=drag;drag=null;
    if(d&&!cancel&&d.S===S&&d.off)wipe(S,d.c);
  },
  finish(){drag=null;warn=null}
};
(window.CTQ=window.CTQ||[]).push(['hidato',spec]);
})();
