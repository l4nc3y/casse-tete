/* Casse-tête : Mahjong solitaire (paires de tuiles empilées). Famille « cartes » ; contrat en tête de app.js.
   Partie S.p : t[i] = [x, y, z] en demi-tuiles (x, y) et couche z ; ab, lf, rt = tuiles posées dessus, voisines
   à gauche, voisines à droite ; kd[i] = motif 0..35 (famille = kd÷9, valeur = kd%9 + 1) ; ord = ordre de dessin.
   État S.st.a[i] = 1 tant que la tuile i est en place ; S.sel = tuile choisie (−1 : aucune). */
(()=>{
let CT,NO=-1,L={tw:40,th:51,dd:4,pad:4};
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
/* dispositions : par couche, rectangles [x, y, colonnes, lignes] en tuiles (demi-tuiles permises) */
const LAY={
  l1:[[[0,0,4,6],[-1,2.5,1,1],[4,2.5,1,1]],[[1,1,2,4]],[[1,2.5,2,1]]],
  l2:[[[0,0,6,7]],[[1,1,4,5]],[[2,2,2,3]],[[2,2.5,2,2]]],
  l3:[[[0,0,7,8]],[[1,1,5,6]],[[2,2,3,4]],[[3,2,1,4]],[[3,3,1,2]]],
  l4:[[[0,0,8,9]],[[1,1,6,7]],[[2,2,4,5]],[[3,3,2,3]],[[3,3.5,2,2]]]
};
const count=d=>LAY[d].flat().reduce((a,r)=>a+r[2]*r[3],0);
const FAMS=['ronds rouges','triangles verts','carrés bleus','étoiles violettes'];
/* un symbole par motif : v formes de la famille, disposées comme sur un dé */
const SHAPES=(()=>{
  const F=['<circle r="8"/><circle r="4.8" fill="#fff" fill-opacity=".5"/><circle r="2.2"/>','<path d="M0-8.5 8.5 7h-17z"/><path d="M0-4 4.2 4.4h-8.4z" fill="#fff" fill-opacity=".35"/>',
    '<rect x="-7" y="-7" width="14" height="14" rx="2.5"/><rect x="-3.6" y="-3.6" width="7.2" height="7.2" rx="1.2" fill="#fff" fill-opacity=".45"/>','<path d="M0-9l2.7 5.7 6.3.7-4.7 4.3 1.3 6.2L0 4.8l-5.6 3.1 1.3-6.2L-9-2.6l6.3-.7z"/>'];
  const a=12,b=30,c=48,P=[[[b,b]],[[b,a],[b,c]],[[a,a],[b,b],[c,c]],[[a,a],[c,a],[a,c],[c,c]],[[a,a],[c,a],[b,b],[a,c],[c,c]],[[a,a],[c,a],[a,b],[c,b],[a,c],[c,c]],[[a,10],[b,17],[c,24],[a,37],[c,37],[a,52],[c,52]],[[a,8],[c,8],[a,23],[c,23],[a,38],[c,38],[a,53],[c,53]],[[a,a],[b,a],[c,a],[a,b],[b,b],[c,b],[a,c],[b,c],[c,c]]],Z=[1.9,1.5,1.2,1.25,1.1,1.05,.92,.88,.95];
  return F.map((f,i)=>P.map((p,v)=>`<symbol id="mj-${i}-${v+1}" viewBox="0 0 60 60">${p.map(([x,y])=>`<g transform="translate(${x} ${y}) scale(${Z[v]})">${f}</g>`).join('')}</symbol>`).join('')).join('');
})();
const CSS=`
.mj{position:relative}
.mj .mt{--tk:#e9d9b0;--tb:#2f7d54;position:absolute;width:var(--tw);height:var(--th);border-radius:calc(var(--tw)*.13);background:linear-gradient(150deg,#fffef8,#f3ead4 60%,#e6d8b8);box-shadow:inset 0 0 0 1px rgba(110,80,30,.35),inset 1.5px 1.5px 0 rgba(255,255,255,.95),calc(var(--dd)*.55) calc(var(--dd)*.55) 0 var(--tk),var(--dd) var(--dd) 0 var(--tb),calc(var(--dd) + 3px) calc(var(--dd) + 5px) 7px rgba(0,0,0,.5)}
.mj .mt svg{position:absolute;left:9%;top:23%;width:82%;height:72%;fill:currentColor;pointer-events:none}
.mj .mt b{position:absolute;left:9%;top:5%;font:700 calc(var(--tw)*.27)/1 Outfit,system-ui,sans-serif;pointer-events:none;opacity:.85}
.mj .f0{color:#c22d24}.mj .f1{color:#17713f}.mj .f2{color:#1f55ad}.mj .f3{color:#7a36a3}
.mj .bl::after{content:"";position:absolute;inset:0;border-radius:inherit;background:rgba(38,22,10,.3);pointer-events:none}
.mj .on{background:linear-gradient(150deg,#fff6cf,#ffd766);transform:translate(-2px,-4px);box-shadow:inset 0 0 0 2px #e58b12,calc(var(--dd)*.55) calc(var(--dd)*.55) 0 var(--tk),var(--dd) var(--dd) 0 var(--tb),0 0 16px 4px rgba(255,205,80,.75)}
#board.mj .mt.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 22%,transparent),var(--dd) var(--dd) 0 var(--tb)!important}
#board.mj .mt.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),var(--dd) var(--dd) 0 var(--tb),0 0 0 2.5px var(--hint)!important}
.mj .no{animation:mjno .32s ease}
@keyframes mjno{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
@media(prefers-reduced-motion:reduce){.mj .no{animation:none}}`;

/* tuile libre : rien posé dessus, et côté gauche ou côté droit dégagé */
const isFree=(p,a,i)=>!!a[i]&&!p.ab[i].some(j=>a[j])&&(!p.lf[i].some(j=>a[j])||!p.rt[i].some(j=>a[j]));

/* part de parties gagnées par un joueur qui retire des paires libres sans calculer, en préférant celles qui libèrent le plus de tuiles */
function mjEase(P,kd,tries,a0){
  const N=kd.length;let win=0;
  for(let q=0;q<tries;q++){
    const a=a0?a0.slice():new Array(N).fill(1);let left=a.reduce((s,x)=>s+(x?1:0),0);
    while(left){
      const by={};for(let i=0;i<N;i++)if(isFree(P,a,i))(by[kd[i]]||(by[kd[i]]=[])).push(i);
      let best=null,bv=-1;
      for(const k in by){
        const g=by[k];if(g.length<2)continue;
        for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){
          a[g[i]]=a[g[j]]=0;let v=g.length===4?3:Math.random()*1.5;
          for(const x of [g[i],g[j]])for(const y of [...P.lf[x],...P.rt[x]])if(isFree(P,a,y))v++;
          a[g[i]]=a[g[j]]=1;if(v>bv){bv=v;best=[g[i],g[j]]}
        }
      }
      if(!best)break;a[best[0]]=a[best[1]]=0;left-=2;
    }
    if(!left)win++;
  }
  return win/tries;
}
function genMj(d){
  const t=[];
  LAY[d].forEach((rects,z)=>{for(const [x0,y0,w,h] of rects)for(let y=0;y<h;y++)for(let x=0;x<w;x++)t.push([Math.round((x0+x)*2),Math.round((y0+y)*2),z])});
  const mx=Math.min(...t.map(q=>q[0])),my=Math.min(...t.map(q=>q[1]));
  for(const q of t){q[0]-=mx;q[1]-=my}
  const N=t.length,ab=[],lf=[],rt=[];
  for(let i=0;i<N;i++){
    const [x,y,z]=t[i],A=[],Lf=[],R=[];
    for(let j=0;j<N;j++){
      if(j===i)continue;
      const [x2,y2,z2]=t[j];
      if(Math.abs(y2-y)>=2)continue;
      if(z2>z){if(Math.abs(x2-x)<2)A.push(j)}
      else if(z2===z){if(x2<x&&x2>=x-2)Lf.push(j);else if(x2>x&&x2<=x+2)R.push(j)}
    }
    ab.push(A);lf.push(Lf);rt.push(R);
  }
  const P={t,ab,lf,rt};
  /* partie gagnable par construction : on vide la structure pleine par paires de tuiles libres tirées au hasard ;
     cet ordre de retrait, joué à l'endroit, est une solution. Les motifs sont ensuite donnés paire par paire. */
  let keep=null,ke=-1;const t0=Date.now();
  for(let at=0;at<300;at++){
    const a=new Array(N).fill(1),pairs=[];
    for(let k=0;k<N/2;k++){
      const fr=[];
      for(let i=0;i<N;i++)if(isFree(P,a,i))fr.push(i);
      if(fr.length<2)break;
      const u=fr.splice(Math.random()*fr.length|0,1)[0],v=fr[Math.random()*fr.length|0];
      a[u]=0;a[v]=0;pairs.push([u,v]);
    }
    if(pairs.length!==N/2)continue;
    let ks=[];
    while(ks.length<pairs.length)ks=ks.concat(shuffle(range(36)));
    ks=shuffle(ks.slice(0,pairs.length));
    const kd=new Array(N).fill(0);
    pairs.forEach(([u,v],q)=>{kd[u]=ks[q];kd[v]=ks[q]});
    /* on garde une donne qu'un joueur sans calcul gagne assez souvent (un essai sur trois, ou la meilleure trouvée) */
    const e=mjEase(P,kd,12);if(e>ke){ke=e;keep=kd}
    if(ke<.34&&Date.now()-t0<1200&&at<298)continue;
    const ord=range(N).sort((i,j)=>t[i][2]-t[j][2]||t[i][1]-t[j][1]||t[i][0]-t[j][0]);
    return{t,ab,lf,rt,kd:keep,ord,
      w:Math.max(...t.map(q=>q[0]))+2,h:Math.max(...t.map(q=>q[1]))+2,zm:Math.max(...t.map(q=>q[2]))};
  }
  return null;
}
function freePair(S){
  const p=S.p,a=S.st.a,seen={};
  for(let i=0;i<a.length;i++){
    if(!isFree(p,a,i))continue;
    const k=p.kd[i];
    if(seen[k]!==undefined)return[seen[k],i];
    seen[k]=i;
  }
  return null;
}

/* quart du plateau où se trouve le centre de la tuile : [0 gauche / 1 droite, 0 haut / 1 bas] */
const quad=(p,i)=>[p.t[i][0]+1<p.w/2?0:1,p.t[i][1]+1<p.h/2?0:1];

/* ---------- aide graduée ---------- */
const QX=['à gauche','à droite'],QY=['en haut','en bas'];
const tq=i=>`[data-t="${i}"]`;
function explain(S){
  const p=S.p,a=S.st.a,N=a.length;
  /* nombre de tuiles que chaque tuile bloque (posée dessus ou voisine de côté) */
  const cnt=new Array(N).fill(0);
  for(let t=0;t<N;t++){
    if(!a[t])continue;
    for(const j of p.ab[t])if(a[j])cnt[j]++;
    for(const j of p.lf[t])if(a[j])cnt[j]++;
    for(const j of p.rt[t])if(a[j])cnt[j]++;
  }
  const sc=i=>cnt[i]+2*p.t[i][2];
  const by={};
  for(let i=0;i<N;i++)if(isFree(p,a,i))(by[p.kd[i]]||(by[p.kd[i]]=[])).push(i);
  const pairs=[];
  for(const k in by){const l=by[k].slice().sort((x,y)=>sc(y)-sc(x));if(l.length>=2)pairs.push([l[0],l[1]])}
  if(!pairs.length)return{steps:[{text:'Aucune paire de tuiles libres : annulez la dernière paire (bouton Annuler) ou recommencez la partie.'}]};
  pairs.sort((x,y)=>sc(y[0])+sc(y[1])-sc(x[0])-sc(x[1]));
  /* de préférence une paire après laquelle un joueur simulé finit encore la partie */
  let pick=pairs[0];
  for(let q=0,t0=Date.now();q<pairs.length&&Date.now()-t0<250;q++){
    const b=a.slice();b[pairs[q][0]]=b[pairs[q][1]]=0;let ok=false;
    for(let k=0;k<12&&!ok;k++)ok=mjEase(p,p.kd,1,b)>0;
    if(ok){pick=pairs[q];break}
  }
  const [i,j]=pick,qa=quad(p,i),qb=quad(p,j);
  let zone,t1;
  if(qa[0]===qb[0]&&qa[1]===qb[1]){zone=`[data-qx="${qa[0]}"][data-qy="${qa[1]}"]`;t1=`Une paire de tuiles libres se trouve dans le quart du plateau ${QY[qa[1]]} ${QX[qa[0]]}.`}
  else if(qa[0]===qb[0]){zone=`[data-qx="${qa[0]}"]`;t1=`Une paire de tuiles libres se trouve dans la moitié ${qa[0]?'droite':'gauche'} du plateau.`}
  else if(qa[1]===qb[1]){zone=`[data-qy="${qa[1]}"]`;t1=`Une paire de tuiles libres se trouve dans la moitié ${qa[1]?'basse':'haute'} du plateau.`}
  else{zone=`[data-qx="${qa[0]}"][data-qy="${qa[1]}"]`;t1=`Une paire de tuiles libres existe ; l’une des deux est ${QY[qa[1]]} ${QX[qa[0]]}.`}
  if(pairs.length>1)t1+=' Plusieurs paires sont possibles : retirez d’abord les tuiles des empilements hauts et celles qui en bloquent d’autres.';
  const k=p.kd[i],z=p.t[i][2],n=cnt[i];
  const why=z>0?`, posée sur ${z} couche${z>1?'s':''}`:n>0?`, et elle bloque ${n} tuile${n>1?'s':''}`:'';
  return{steps:[
    {text:t1,selZone:zone},
    {text:`Cette tuile (<b>${k%9+1}</b>, ${FAMS[k/9|0]}) est libre${why}. Sa jumelle est libre elle aussi.`,selZone:zone,selFocus:tq(i)},
    {text:'Retirez ces deux tuiles.',selFocus:tq(i)+','+tq(j)}
  ],apply:S=>{
    CT.snap();
    S.st.a[i]=0;S.st.a[j]=0;S.sel=-1;
    if(S.st.a.some(Boolean)&&!freePair(S))CT.blocked('Aucune paire de tuiles libres ne reste. Annulez la dernière paire ou recommencez la partie.');
    return true;
  }};
}

function render(S){
  const p=S.p,a=S.st.a,{tw,th,dd,pad}=L,zm=p.zm;let h='',left=0;
  for(const i of p.ord){
    if(!a[i])continue;
    left++;
    const [x,y,z]=p.t[i],k=p.kd[i],fam=k/9|0,v=k%9+1;
    const cl='mt f'+fam+(isFree(p,a,i)?'':' bl')+(S.sel===i?' on':'')+(NO===i?' no':''),[qx,qy]=quad(p,i);
    h+=`<div class="${cl}" data-t="${i}" data-qx="${qx}" data-qy="${qy}" aria-label="${v}, ${FAMS[fam]}" style="left:${Math.round(pad+x*tw/2+(zm-z)*dd)}px;top:${Math.round(pad+y*th/2+(zm-z)*dd)}px"><svg aria-hidden="true"><use href="#mj-${fam}-${v}"/></svg><b>${v}</b></div>`;
  }
  CT.board.className='mj'+(S.done?' won':'');CT.board.innerHTML=h;NO=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${left} tuile${left>1?'s':''} restante${left>1?'s':''}`);
}
function fit(S,W,H){
  const p=S.p,cols=p.w/2,rows=p.h/2,zm=p.zm,k=.09;
  let tw=Math.floor(Math.min((W-10)/(cols+(zm+1)*k),(H-10)/(rows*1.28+(zm+1)*k)));
  tw=Math.max(22,Math.min(66,tw));
  const th=Math.round(tw*1.28),dd=Math.max(2,Math.round(tw*k)),pad=4;
  L={tw,th,dd,pad};
  CT.board.style.cssText=`width:${Math.ceil(cols*tw+(zm+1)*dd+2*pad+2)}px;height:${Math.ceil(rows*th+(zm+1)*dd+2*pad+2)}px;--tw:${tw}px;--th:${th}px;--dd:${dd}px`;
}
function down(S,e){
  const el=e.target.closest('[data-t]');if(!el||!CT.board.contains(el))return;
  const i=+el.dataset.t,p=S.p,a=S.st.a;if(!a[i])return;
  if(!isFree(p,a,i)){NO=i;CT.render();return}
  if(S.sel===i){S.sel=-1;CT.render();CT.save();return}
  const s=S.sel;
  if(s>=0&&a[s]&&p.kd[s]===p.kd[i]){
    CT.snap();
    a[s]=0;a[i]=0;S.sel=-1;
    CT.render();CT.save();CT.check();
    if(!S.done&&!freePair(S))CT.blocked('Aucune paire de tuiles libres ne reste. Annulez la dernière paire ou recommencez la partie.');
    return;
  }
  S.sel=i;CT.render();CT.save();
}

const spec={
  name:'Mahjong solitaire',alias:'Paires de tuiles',fam:'cartes',ord:3,pal:'brick',noun:'partie',
  levels:[['l1','Petit'],['l2','Moyen'],['l3','Grand'],['l4','Géant']],
  label:d=>`${count(d)} tuiles`,labelName:'Plateau',
  rule:'Retirez les tuiles par paires identiques, à condition qu’elles soient libres.',
  rules:`<ul><li>Les tuiles sont empilées en couches. Une tuile est libre si aucune tuile n’est posée dessus, même en partie, et si son côté gauche ou son côté droit est dégagé.</li><li>Deux tuiles libres identiques (même forme, même couleur, même chiffre) se retirent ensemble.</li><li>36 motifs : quatre familles (ronds rouges, triangles verts, carrés bleus, étoiles violettes), numérotées de 1 à 9.</li><li>Chaque disposition est construite pour pouvoir être vidée entièrement, mais un mauvais choix de paire peut bloquer la partie.</li></ul><p>Touchez une tuile libre pour la choisir, puis sa jumelle pour retirer la paire ; touchez-la de nouveau pour la relâcher. Les tuiles bloquées sont légèrement grisées. Annuler remet la dernière paire.</p><p>Indice : une piste d’abord (la partie du plateau), puis une tuile, puis la paire ; « Montrer le coup » la retire, mais la partie ne compte plus pour le record.</p><p>Chaque partie proposée peut être vidée entièrement, et les plateaux où presque chaque choix mène à l’impasse sont écartés.</p>`,
  vignette:`<defs><linearGradient id="v-mahjong-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a83c44"/><stop offset="1" stop-color="#430f16"/></linearGradient><linearGradient id="v-mahjong-c" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffef8"/><stop offset="1" stop-color="#ece0c2"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-mahjong-b)"/><rect x="50" y="40" width="34" height="43.52" rx="5" fill="#000" fill-opacity=".35"/><rect x="49.5" y="37.5" width="34" height="43.52" rx="5" fill="#2f7d54"/><rect x="47.5" y="35.5" width="34" height="43.52" rx="5" fill="#e9d9b0"/><rect x="45" y="33" width="34" height="43.52" rx="5" fill="url(#v-mahjong-c)"/><g transform="translate(62 55) scale(1.3)"><path d="M0-10.4l3.1 6.7 7.3.8-5.4 5L6.5 9.3 0 5.7l-6.5 3.6L-5 2.1l-5.4-5 7.3-.8z" fill="#7a36a3"/><path d="M0-10.4V.8l3.1-4.5zM10.4-2.9 0 .8l5 1.3zM6.5 9.3 0 .8v4.9zM-6.5 9.3 0 .8l-5 1.3zM-10.4-2.9 0 .8l-3.1-4.5z" fill="#c99be4" fill-opacity=".75"/></g><rect x="18" y="21" width="38" height="48.64" rx="5" fill="#000" fill-opacity=".35"/><rect x="17.5" y="18.5" width="38" height="48.64" rx="5" fill="#2f7d54"/><rect x="15.5" y="16.5" width="38" height="48.64" rx="5" fill="#e9d9b0"/><rect x="13" y="14" width="38" height="48.64" rx="5" fill="url(#v-mahjong-c)"/><circle cx="23" cy="25" r="5.2" fill="#c22d24"/><circle cx="23" cy="25" r="3" fill="#fff" fill-opacity=".55"/><circle cx="23" cy="25" r="1.4" fill="#c22d24"/><circle cx="41" cy="25" r="5.2" fill="#c22d24"/><circle cx="41" cy="25" r="3" fill="#fff" fill-opacity=".55"/><circle cx="41" cy="25" r="1.4" fill="#c22d24"/><circle cx="23" cy="38.5" r="5.2" fill="#c22d24"/><circle cx="23" cy="38.5" r="3" fill="#fff" fill-opacity=".55"/><circle cx="23" cy="38.5" r="1.4" fill="#c22d24"/><circle cx="41" cy="38.5" r="5.2" fill="#c22d24"/><circle cx="41" cy="38.5" r="3" fill="#fff" fill-opacity=".55"/><circle cx="41" cy="38.5" r="1.4" fill="#c22d24"/><circle cx="23" cy="52" r="5.2" fill="#c22d24"/><circle cx="23" cy="52" r="3" fill="#fff" fill-opacity=".55"/><circle cx="23" cy="52" r="1.4" fill="#c22d24"/><circle cx="41" cy="52" r="5.2" fill="#c22d24"/><circle cx="41" cy="52" r="3" fill="#fff" fill-opacity=".55"/><circle cx="41" cy="52" r="1.4" fill="#c22d24"/>`,
  glyph:`<rect x="17" y="15" width="22" height="28" rx="4" fill="#fff" fill-opacity=".4"/><rect x="11" y="9" width="22" height="28" rx="4" fill="#fff" fill-opacity=".6"/><rect x="9" y="6" width="22" height="28" rx="4" fill="#fff"/><circle cx="20" cy="13.5" r="3.2" fill="var(--field)"/><text x="20" y="30" font-size="12" font-family="Outfit,system-ui,sans-serif" font-weight="600" fill="var(--field)" text-anchor="middle">8</text>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(CSS);ct.sprite(SHAPES)},
  gen:genMj,
  init:p=>({st:{a:new Array(p.t.length).fill(1)},sel:-1}),
  render,fit,down,explain,
  afterUndo:S=>{S.sel=-1},
  won:S=>!S.st.a.some(Boolean)
};
(window.CTQ=window.CTQ||[]).push(['mahjong',spec]);
})();
