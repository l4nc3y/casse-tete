/* Casse-tête : Hitori (noircir les doublons). Jeu à marques : S.m 1 = case noircie, 2 = rond « sûre ».
   p.num = chiffres de la grille, p.sol = 1 pour une case noire de la solution.
   Génération : carré latin, noires non adjacentes gardant les blanches connexes, chaque noire reçoit
   un chiffre qui doublonne une blanche de sa ligne ou de sa colonne ; grille gardée si des
   déductions simples suffisent à la résoudre (CT.mkRun), donc solution unique, avec une hypothèse au plus en expert. */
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
/* règles directes et impossibilités (CT.mkRun, CT.mkExplain) */
function hitoriK(p){
  const {n,num}=p,N=n*n,O=CT.nb(n).o,same=sameOf(n,num);
  const lines=[...range(n).map(r=>range(n).map(k=>r*n+k)),...range(n).map(k=>range(n).map(r=>r*n+k))],nm=i=>i<n?`la ligne ${i+1}`:`la colonne ${i-n+1}`;
  const live=(m,c)=>same[c].some(x=>m[x]!==1);
  const cutBy=(m,c)=>{const b=m.map(x=>x===1?1:0);if(!connected(n,b))return false;b[c]=1;return !connected(n,b)};
  return{N,free:()=>true,vals:[1,2],nom:{1:'une case noire',2:'une case blanche'},dit:{1:'et ses voisines blanches',2:'et ses doubles noircis'},near:c=>[...O[c],...same[c]],
    ombre:(m,c,v)=>v===1?O[c]:same[c],
    skip:m=>c=>!live(m,c),
    ded(m,max){
      for(let c=0;c<N;c++){
        if(m[c]===1){const e=O[c].filter(x=>!m[x]&&live(m,x));if(e.length)return{t:1,cells:e,v:2,zone:[c,...O[c]],p:'les voisines de la case noire sont blanches'}}
        else if(m[c]===2){const e=same[c].filter(x=>!m[x]);if(e.length)return{t:1,cells:e,v:1,zone:[c,...e],p:`le ${num[c]} blanc rend noirs les autres ${num[c]} de sa ligne et de sa colonne`}}
      }
      for(let i=0;i<2*n;i++){
        const L=lines[i];
        for(let j=0;j+1<n;j++){
          const a=num[L[j]];
          if(num[L[j+1]]===a){const e=L.filter((c,q)=>q!==j&&q!==j+1&&num[c]===a&&!m[c]);if(e.length)return{t:1,cells:e,v:1,zone:L,p:`dans ${nm(i)}, un des deux ${a} voisins restera blanc : les autres ${a} sont noirs`}}
          if(j+2<n&&num[L[j+2]]===a&&!m[L[j+1]]&&live(m,L[j+1]))return{t:1,cells:[L[j+1]],v:2,zone:L,p:`dans ${nm(i)}, une case est prise entre deux ${a} : l’un d’eux sera noir, elle est donc blanche`};
        }
      }
      if(max>1)for(let c=0;c<N;c++)if(!m[c]&&live(m,c)&&cutBy(m,c))return{t:2,cells:[c],v:2,zone:[c,...O[c]],p:'noircie, cette case couperait les cases blanches en deux : elle est blanche'};
      return null;
    },
    non(m){
      for(let c=0;c<N;c++){
        if(m[c]===1){const x=O[c].find(x=>m[x]===1);if(x!==undefined)return{p:'deux cases noires se toucheraient',zone:[c,x]}}
        else if(m[c]===2){const x=same[c].find(x=>m[x]===2);if(x!==undefined)return{p:`deux ${num[c]} resteraient blancs sur une même ligne ou colonne`,zone:[c,x]}}
      }
      if(!connected(n,m))return{p:'des cases blanches seraient coupées du reste',zone:range(N).filter(c=>m[c]===1)};
      return null;
    },
    fini:m=>range(N).every(c=>m[c]===1||!live(m,c))};
}
const HT={facile:[1,0,1],moyen:[2,0,1],difficile:[2,0,2],expert:[3,4,4]}; /* rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
function genHitori(d){
  const n=SZ[d],N=n*n,O=CT.nb(n).o,t0=Date.now(),[max,suite,min]=HT[d];
  let best=null,bt=-1;
  for(let at=0;at<20000;at++){
    const el=Date.now()-t0;if(best&&(bt>=min||el>2200)||el>9000)break;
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
    for(let it=0;it<25;it++){
      const p={n,num:num.slice(),sol:black.slice(),uniq:true},r=CT.mkRun(hitoriK(p),max,suite);
      if(r.ok&&r.m.every((v,c)=>(v===1)===(black[c]===1))){if(r.t>bt){bt=r.t;best=p}break}
      /* nouveau chiffre pour des noires que les déductions ne trouvent pas */
      const cand=range(N).filter(c=>black[c]&&r.m[c]!==1);if(!cand.length)break;
      shuffle(cand).slice(0,2).forEach(reroll);
    }
  }
  return best;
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
  /* 6. case dont une des deux marques est impossible : moteur commun */
  {const x=CT.mkExplain(S,hitoriK(S.p));if(x)return x}
  /* 7. piste générale */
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
  rules:`<ul><li>Noircissez des cases de sorte qu’aucun chiffre ne figure deux fois parmi les cases blanches d’une même ligne ou d’une même colonne.</li><li>Deux cases noires ne se touchent jamais par un côté (en diagonale, c’est permis).</li><li>Les cases blanches forment un seul bloc : on passe de l’une à l’autre par les côtés, sans traverser de case noire.</li><li>On ne noircit une case que pour supprimer un doublon : un chiffre seul dans sa ligne et sa colonne reste blanc.</li></ul><p>Outil Sûre : entourez les cases qui restent blanches. Glissez le doigt pour traiter plusieurs cases d’un coup. Passent en rouge : deux cases noires côte à côte, deux cases entourées portant le même chiffre sur une ligne ou une colonne, et les cases blanches coupées du reste. De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-hitori-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b95f66"/><stop offset="1" stop-color="#561c25"/></linearGradient><linearGradient id="v-hitori-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffaf2"/><stop offset="1" stop-color="#f0dccf"/></linearGradient><linearGradient id="v-hitori-n" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a4448"/><stop offset="1" stop-color="#120a0b"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-hitori-b)"/><rect x="12" y="13.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="12" y="12" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="13.76" y="13.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="23" y="28.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">3</text><rect x="37" y="13.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="37" y="12" width="22" height="22" rx="3.96" fill="url(#v-hitori-n)"/><rect x="38.76" y="13.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="48" y="28.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#8a7477">1</text><rect x="62" y="13.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="62" y="12" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="63.76" y="13.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="73" y="28.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">3</text><rect x="12" y="38.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="12" y="37" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="13.76" y="38.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="23" y="53.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">2</text><rect x="37" y="38.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="37" y="37" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="38.76" y="38.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="48" y="53.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">3</text><rect x="62" y="38.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="62" y="37" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="63.76" y="38.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="73" y="53.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">1</text><circle cx="73" cy="48.5" r="8.8" fill="none" stroke="#c0392f" stroke-width="2"/><rect x="12" y="63.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="12" y="62" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="13.76" y="63.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="23" y="78.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">1</text><rect x="37" y="63.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="37" y="62" width="22" height="22" rx="3.96" fill="url(#v-hitori-n)"/><rect x="38.76" y="63.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="48" y="78.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#8a7477">2</text><rect x="62" y="63.54" width="22" height="22" rx="3.96" fill="rgba(0,0,0,.28)"/><rect x="62" y="62" width="22" height="22" rx="3.96" fill="url(#v-hitori-w)"/><rect x="63.76" y="63.1" width="18.48" height="2.2" rx="1.1" fill="#fff" fill-opacity=".45"/><text x="73" y="78.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3a2427">3</text>`,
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
    ct.css(`.hito{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:var(--gap);isolation:isolate}
.hito::before{content:"";position:absolute;inset:-9px;z-index:-1;border-radius:16px;background:var(--tx-bois),linear-gradient(160deg,light-dark(#a8505a,#5c2831),light-dark(#6f2630,#2e1217));box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 20px 36px -10px var(--shd)}
.hito .cell{position:relative;background:linear-gradient(165deg,light-dark(#fffaf3,#5a4648),light-dark(#f3e3d8,#483639));border-radius:calc(var(--cs)*.16);display:grid;place-items:center;font:600 calc(var(--cs)*.5)/1 Outfit,system-ui,sans-serif;color:light-dark(#3a2427,#f6e9e6);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 0 rgba(90,30,30,.16),0 1.5px 3px rgba(40,5,10,.35)}
.hito .cell b{font-weight:inherit;position:relative;pointer-events:none}
.hito .blk{background:radial-gradient(120% 90% at 30% 12%,light-dark(#5b4549,#1d1214),light-dark(#1f1315,#0a0607) 62%);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),inset 0 3px 5px rgba(0,0,0,.6)}
.hito .blk b{opacity:.38}
.hito .ring{background:linear-gradient(165deg,light-dark(#fff3cf,#7a5f3c),light-dark(#f8dfa0,#64492a))}
.hito .ring i{position:absolute;inset:9%;border-radius:50%;box-shadow:inset 0 0 0 max(1.5px,calc(var(--cs)*.055)) light-dark(#c0392f,#ffb08f);opacity:.85;pointer-events:none}
.hito .bad{background:color-mix(in srgb,var(--err) 40%,light-dark(#fff,#483639));color:light-dark(#8c1610,#fff)}
.hito .blk.bad{background:color-mix(in srgb,var(--err) 70%,#1f1315);color:#fff}`);
  },
  gen:genHitori,render:renderHitori,fit:fitHitori,won:wonHitori,explain:hitoriExplain,
  finish:S=>{S.m=S.m.map(v=>v===1?1:0)}
};
(window.CTQ=window.CTQ||[]).push(['hitori',spec]);
})();
