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
const SHAPES=`<symbol id="mj-0" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></symbol>
<symbol id="mj-1" viewBox="0 0 24 24"><path d="M12 2.5 22 20.5H2z"/></symbol>
<symbol id="mj-2" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/></symbol>
<symbol id="mj-3" viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.4 3.6 1.5-7.1-5.4-4.9 7.2-.8z"/></symbol>`;
const CSS=`.mj{position:relative}
.mj .mt{position:absolute;width:var(--tw);height:var(--th);border-radius:calc(var(--tw)*.14);background:linear-gradient(160deg,light-dark(#fffdf6,#f2ede1),light-dark(#efe6d1,#d8cfbb));border:1px solid light-dark(rgba(70,50,20,.3),rgba(0,0,0,.6));box-shadow:var(--dd) var(--dd) 0 light-dark(#cbb994,#8c7f62),calc(var(--dd) + 1px) calc(var(--dd) + 2px) 4px rgba(0,0,0,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--tw)*.03)}
.mj .mt svg{width:calc(var(--tw)*.34);height:calc(var(--tw)*.34);fill:currentColor;pointer-events:none;flex:none}
.mj .mt b{font:600 calc(var(--tw)*.56)/.9 Outfit,system-ui,sans-serif;pointer-events:none}
.mj .f0{color:#b8322a}.mj .f1{color:#1d7346}.mj .f2{color:#2353a0}.mj .f3{color:#7a3a9c}
.mj .bl::after{content:"";position:absolute;inset:-1px;border-radius:inherit;background:rgba(45,30,10,.14);pointer-events:none}
.mj .on{background:light-dark(#ffe6a0,#f0d488);outline:2.5px solid var(--acc);outline-offset:0;transform:translate(-1px,-2px)}
#board.mj .mt.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 22%,transparent),var(--dd) var(--dd) 0 light-dark(#cbb994,#8c7f62)!important}
#board.mj .mt.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),var(--dd) var(--dd) 0 light-dark(#cbb994,#8c7f62),0 0 0 2.5px var(--hint)!important}
.mj .no{animation:mjno .32s ease}
@keyframes mjno{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
@media(prefers-reduced-motion:reduce){.mj .no{animation:none}}`;

/* tuile libre : rien posé dessus, et côté gauche ou côté droit dégagé */
const isFree=(p,a,i)=>!!a[i]&&!p.ab[i].some(j=>a[j])&&(!p.lf[i].some(j=>a[j])||!p.rt[i].some(j=>a[j]));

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
    const ord=range(N).sort((i,j)=>t[i][2]-t[j][2]||t[i][1]-t[j][1]||t[i][0]-t[j][0]);
    return{t,ab,lf,rt,kd,ord,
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
  const [i,j]=pairs[0],qa=quad(p,i),qb=quad(p,j);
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
    h+=`<div class="${cl}" data-t="${i}" data-qx="${qx}" data-qy="${qy}" aria-label="${v}, ${FAMS[fam]}" style="left:${Math.round(pad+x*tw/2+(zm-z)*dd)}px;top:${Math.round(pad+y*th/2+(zm-z)*dd)}px"><svg aria-hidden="true"><use href="#mj-${fam}"/></svg><b>${v}</b></div>`;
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
  rules:`<ul><li>Les tuiles sont empilées en couches. Une tuile est libre si aucune tuile n’est posée dessus, même en partie, et si son côté gauche ou son côté droit est dégagé.</li><li>Deux tuiles libres identiques (même forme, même couleur, même chiffre) se retirent ensemble.</li><li>36 motifs : quatre familles (ronds rouges, triangles verts, carrés bleus, étoiles violettes), numérotées de 1 à 9.</li><li>Chaque disposition est construite pour pouvoir être vidée entièrement, mais un mauvais choix de paire peut bloquer la partie.</li></ul><p>Touchez une tuile libre pour la choisir, puis sa jumelle pour retirer la paire ; touchez-la de nouveau pour la relâcher. Les tuiles bloquées sont légèrement grisées. Annuler remet la dernière paire.</p><p>Indice : une piste d’abord (la partie du plateau), puis une tuile, puis la paire ; « Montrer le coup » la retire, mais la partie ne compte plus pour le record.</p>`,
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
