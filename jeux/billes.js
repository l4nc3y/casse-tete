/* Casse-tête : Solitaire des billes (petits jeux). Plateau anglais en croix de 33 trous.
   Les cases sont numérotées sur une grille 7 × 7 (r*7+k) ; le solveur travaille sur les 33 trous.
   Solveur : profondeur d'abord, positions perdantes mémorisées à symétrie près, nœuds et temps bornés. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const rc=(r,k)=>r*7+k;
const HI=new Array(49).fill(-1),BV=[]; /* case → trou, trou → case */
for(let c=0;c<49;c++){const r=c/7|0,k=c%7;if(!((r<2||r>4)&&(k<2||k>4))){HI[c]=BV.length;BV.push(c)}}
const CTR=24,CH=HI[CTR];
const DIRS=[[-1,0],[1,0],[0,-1],[0,1]];
const MV=[]; /* sauts [départ, sautée, arrivée] en indices de trous */
for(const c of BV){
  const r=c/7|0,k=c%7;
  for(const [dr,dk] of DIRS){
    const r2=r+2*dr,k2=k+2*dk;
    if(r2<0||r2>6||k2<0||k2>6)continue;
    const o=c+dr*7+dk,t=rc(r2,k2);
    if(HI[o]<0||HI[t]<0)continue;
    MV.push([HI[c],HI[o],HI[t]]);
  }
}
const TR=[(r,k)=>[r,k],(r,k)=>[k,6-r],(r,k)=>[6-r,6-k],(r,k)=>[6-k,r],(r,k)=>[r,6-k],(r,k)=>[6-r,k],(r,k)=>[k,r],(r,k)=>[6-k,6-r]];
const SYM=TR.map(f=>BV.map(c=>{const [r,k]=f(c/7|0,c%7);return HI[rc(r,k)]}));
const POW=BV.map((_,h)=>2**h);
/* figures classiques (toutes finissent au centre) */
const CROSS6=[rc(1,3),rc(2,2),rc(2,3),rc(2,4),rc(3,3),rc(4,3)];
const PYR16=[rc(1,3),rc(2,2),rc(2,3),rc(2,4),...range(5).map(i=>rc(3,1+i)),...range(7).map(i=>rc(4,i))];
let cache=null; /* dernier chemin gagnant trouvé par l'indice : {start,moves,goal} */
const lvl=S=>CT.LL(spec,S.diff);

/* holes : tableau de 33 valeurs 0/1. Renvoie {path (liste de sauts) ou null, aborted}. */
function pegSolve(holes,center,maxNodes,maxMs){
  const b=Uint8Array.from(holes),K=new Float64Array(8),dead=new Set(),path=[],t0=Date.now();
  let n=0,nodes=0,aborted=false;
  for(let h=0;h<33;h++)if(b[h]){n++;for(let s=0;s<8;s++)K[s]+=POW[SYM[s][h]]}
  const flip=(h,d)=>{for(let s=0;s<8;s++)K[s]+=d*POW[SYM[s][h]]};
  const key=()=>{let m=K[0];for(let s=1;s<8;s++)if(K[s]<m)m=K[s];return m};
  const rec=()=>{
    if(n===1)return !center||b[CH]===1;
    if(aborted)return false;
    if(++nodes>maxNodes||((nodes&1023)===0&&Date.now()-t0>maxMs)){aborted=true;return false}
    const k=key();
    if(dead.has(k))return false;
    for(const m of MV){
      const a=m[0],o=m[1],c=m[2];
      if(!b[a]||!b[o]||b[c])continue;
      b[a]=0;b[o]=0;b[c]=1;n--;flip(a,-1);flip(o,-1);flip(c,1);path.push(m);
      const ok=rec();
      b[a]=1;b[o]=1;b[c]=0;n++;flip(a,1);flip(o,1);flip(c,-1);
      if(ok)return true;
      path.pop();
      if(aborted)return false;
    }
    dead.add(k);
    return false;
  };
  const ok=n>0&&rec();
  return{path:ok?path.map(m=>m.slice()):null,aborted};
}
/* figure tirée à rebours depuis une bille au centre : soluble par construction */
function reverseFig(count){
  for(let at=0;at<300;at++){
    const b=new Array(33).fill(0),rev=[];b[CH]=1;let n=1;
    while(n<count){
      const opts=MV.filter(m=>b[m[2]]&&!b[m[0]]&&!b[m[1]]);
      if(!opts.length)break;
      const m=opts[Math.random()*opts.length|0];
      b[m[2]]=0;b[m[0]]=1;b[m[1]]=1;n++;rev.push(m.slice());
    }
    if(n===count)return{holes:b,path:rev.reverse()};
  }
  return null;
}
/* prochain saut d'un chemin connu si la position actuelle se trouve sur ce chemin */
function pathNext(hb,start,moves){
  if(!start||!moves)return null;
  const b=start.slice(),key=hb.join('');
  for(let i=0;i<moves.length;i++){
    if(b.join('')===key)return moves[i];
    const [a,o,c]=moves[i];
    if(!b[a]||!b[o]||b[c])return null;
    b[a]=0;b[o]=0;b[c]=1;
  }
  return null;
}

/* plateau du joueur : 49 cases 0/1 */
function jumpsFrom(b,c){
  const r=c/7|0,k=c%7,out=[];
  if(HI[c]<0||!b[c])return out;
  for(const [dr,dk] of DIRS){
    const r2=r+2*dr,k2=k+2*dk;
    if(r2<0||r2>6||k2<0||k2>6)continue;
    const o=c+dr*7+dk,t=rc(r2,k2);
    if(HI[o]<0||HI[t]<0)continue;
    if(b[o]&&!b[t])out.push([c,o,t]);
  }
  return out;
}
const anyMove=b=>BV.some(c=>jumpsFrom(b,c).length>0);
const pegs=b=>BV.reduce((a,c)=>a+(b[c]?1:0),0);
const isWin=S=>{const b=S.st.b;return pegs(b)===1&&(!S.p.goal||b[CTR]===1)};

function doMove(S,m){
  const [a,o,t]=m,b=S.st.b;
  CT.snap();
  b[a]=0;b[o]=0;b[t]=1;S.st.n++;
  S.sel=jumpsFrom(b,t).length?t:-1;
  CT.render();CT.save();CT.check();
  if(!S.done&&!anyMove(b))blockedMsg(S);
}
function blockedMsg(S){
  const n=pegs(S.st.b);
  CT.blocked(n===1?'La dernière bille n’est pas au centre. Annulez quelques coups pour viser le trou central.':`Il reste ${n} billes et plus aucun saut n’est possible.`);
}
let drag=null;

function render(S){
  const b=S.st.b,sel=S.done?-1:S.sel,tg=new Set();
  if(sel>=0)for(const m of jumpsFrom(b,sel))tg.add(m[2]);
  let o='',n=0;
  for(let c=0;c<49;c++){
    if(HI[c]<0){o+='<div class="bx"></div>';continue}
    const r=c/7|0,k=c%7;let cl='cell';
    if(b[c]){cl+=' peg';n++}
    if(c===sel)cl+=' sel';
    if(tg.has(c))cl+=' tg';
    if(S.p.goal&&c===CTR)cl+=' ctr';
    if(c===CT.flash)cl+=' flash';
    o+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}"><i></i></div>`;
  }
  CT.board.className='bil'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=o;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${n} bille${n>1?'s':''} restante${n>1?'s':''}`);
}

/* ---------- aide graduée : idée générale, puis la bille, puis le saut (chemin du solveur) ---------- */
const ARMS=[['du haut',c=>(c/7|0)<2],['du bas',c=>(c/7|0)>4],['de gauche',c=>c%7<2],['de droite',c=>c%7>4]];
const DIRTXT={'-14':'vers le haut','14':'vers le bas','-2':'vers la gauche','2':'vers la droite'};
function nb4(c){
  const r=c/7|0,k=c%7,o=[];
  for(const [dr,dk] of DIRS){const r2=r+dr,k2=k+dk;if(r2<0||r2>6||k2<0||k2>6)continue;const y=rc(r2,k2);if(HI[y]>=0)o.push(y)}
  return o;
}
function nextMove(S){
  const b=S.st.b,hb=BV.map(c=>b[c]?1:0),goal=S.p.goal?1:0;
  let m=pathNext(hb,S.p.start,S.p.path);
  if(!m&&cache&&cache.goal===goal)m=pathNext(hb,cache.start,cache.moves);
  if(m)return{m};
  const r=pegSolve(hb,!!goal,250000,1200);
  if(r.path&&r.path.length){cache={start:hb,moves:r.path,goal};return{m:r.path[0]}}
  return{lost:!r.aborted};
}
function explain(S){
  const b=S.st.b,goal=!!S.p.goal;
  if(!anyMove(b))return{steps:[{text:'Plus aucun saut n’est possible : annulez un ou plusieurs coups.'}]};
  const nm=nextMove(S);
  if(!nm.m)return{steps:[{text:nm.lost
    ?`Cette position ne peut plus finir avec une seule bille${goal?' au centre':''}, quoi que vous jouiez : annulez quelques coups.`
    :'Pas de solution trouvée à temps. Idée générale : videz d’abord les bras de la croix, gardez les billes groupées vers le centre et évitez de laisser une bille isolée.'}]};
  const from=BV[nm.m[0]],over=BV[nm.m[1]],to=BV[nm.m[2]];
  const iso=BV.filter(c=>b[c]&&c!==from&&c!==over&&!nb4(c).some(y=>b[y]));
  const lone=iso.find(c=>nb4(c).includes(to));
  let s1;
  if(lone!==undefined)s1={text:'Une bille est isolée : aucune voisine ne peut la faire sauter. Il faut amener une bille à côté d’elle pour la récupérer.',zone:[lone]};
  else{
    const arm=ARMS.find(a=>a[1](over))||ARMS.find(a=>a[1](from));
    s1=arm?{text:`Videz le <b>bras ${arm[0]}</b> de la croix : ses billes deviennent vite impossibles à récupérer.`,zone:BV.filter(arm[1])}
      :{text:'Travaillez au centre du plateau : gardez les billes groupées pour qu’elles puissent encore sauter.',zone:BV.filter(c=>{const r=c/7|0,k=c%7;return r>1&&r<5&&k>1&&k<5})};
  }
  return{steps:[
    s1,
    {text:'Jouez cette bille.',zone:s1.zone,focus:[from]},
    {text:`Elle saute ${DIRTXT[String(to-from)]||''} par-dessus sa voisine et tombe dans le trou cerclé.`,zone:[over],focus:[from,to]}
  ],apply:S=>{const st=S.st;CT.snap();st.b[from]=0;st.b[over]=0;st.b[to]=1;st.n++;S.sel=-1;return to},label:'Jouer ce saut'};
}

function glyph(){
  let s='';
  for(const c of BV){
    const r=c/7|0,k=c%7,x=6+k*6,y=6+r*6;
    s+=c===CTR?`<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.2"/>`:`<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`;
  }
  return s;
}

const spec={
  name:'Solitaire des billes',alias:'Une bille saute l’autre',fam:'petits',ord:2,pal:'plum',noun:'partie',
  levels:[['croix','Croix'],['pyramide','Pyramide'],['complet','Plateau complet'],['centre','Finir au centre']],
  label:d=>({croix:'6 billes',pyramide:'16 billes',complet:'32 billes',centre:'32 billes, fin au centre'})[d]||'',
  labelName:'Figure',
  rule:'Une bille saute par-dessus une voisine pour tomber dans un trou ; la bille sautée est retirée. Finissez avec une seule bille.',
  rules:`<ul><li>Une bille saute par-dessus une bille voisine, en ligne droite (jamais en diagonale), et tombe dans le trou vide juste derrière.</li><li>La bille sautée est retirée du plateau.</li><li>Le but est de ne laisser qu’une seule bille. En niveau « Finir au centre », elle doit finir dans le trou central, marqué d’un cercle.</li><li>Toutes les figures proposées ont une solution.</li></ul><p>Touchez une bille : ses arrivées possibles s’allument. Touchez ensuite le trou d’arrivée, ou faites glisser la bille jusqu’à lui. L’indice guide pas à pas : l’idée générale, puis la bille à jouer, puis le saut d’une solution quand il en trouve une à temps.</p>`,
  vignette:`<defs><linearGradient id="v-billes-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d9b6ea"/><stop offset="1" stop-color="#8a5aa6"/></linearGradient><radialGradient id="v-billes-w" cx=".36" cy=".28" r=".8"><stop stop-color="#f2cf98"/><stop offset=".45" stop-color="#c98d50"/><stop offset="1" stop-color="#8a5528"/></radialGradient><radialGradient id="v-billes-g" cx=".36" cy=".3" r=".8"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#200030" stop-opacity=".6"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-billes-b)"/><circle cx="48" cy="51" r="41" fill="#2b0a3a" fill-opacity=".28"/><circle cx="48" cy="48" r="41" fill="url(#v-billes-w)"/><circle cx="48" cy="48" r="37" fill="none" stroke="#6b3a12" stroke-opacity=".5" stroke-width="2"/><circle cx="34" cy="22" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="34" cy="20" r="6" fill="#ff6a5a"/><circle cx="34" cy="20" r="6" fill="url(#v-billes-g)"/><circle cx="32" cy="17.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="22" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="48" cy="20" r="6" fill="#ffb03a"/><circle cx="48" cy="20" r="6" fill="url(#v-billes-g)"/><circle cx="46" cy="17.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="62" cy="22" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="62" cy="20" r="6" fill="#ffe04d"/><circle cx="62" cy="20" r="6" fill="url(#v-billes-g)"/><circle cx="60" cy="17.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="20" cy="36" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="20" cy="34" r="6" fill="#ff6a5a"/><circle cx="20" cy="34" r="6" fill="url(#v-billes-g)"/><circle cx="18" cy="31.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="34" cy="36" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="34" cy="34" r="6" fill="#ffb03a"/><circle cx="34" cy="34" r="6" fill="url(#v-billes-g)"/><circle cx="32" cy="31.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="36" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="48" cy="34" r="6" fill="#ffe04d"/><circle cx="48" cy="34" r="6" fill="url(#v-billes-g)"/><circle cx="46" cy="31.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="62" cy="36" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="62" cy="34" r="6" fill="#8fdc5a"/><circle cx="62" cy="34" r="6" fill="url(#v-billes-g)"/><circle cx="60" cy="31.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="76" cy="36" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="76" cy="34" r="6" fill="#43c9b8"/><circle cx="76" cy="34" r="6" fill="url(#v-billes-g)"/><circle cx="74" cy="31.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="20" cy="50" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="20" cy="48" r="6" fill="#ffb03a"/><circle cx="20" cy="48" r="6" fill="url(#v-billes-g)"/><circle cx="18" cy="45.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="34" cy="48" r="4.2" fill="#6b3a12"/><circle cx="48" cy="48" r="4.2" fill="#6b3a12"/><circle cx="62" cy="50" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="62" cy="48" r="6" fill="#43c9b8"/><circle cx="62" cy="48" r="6" fill="url(#v-billes-g)"/><circle cx="60" cy="45.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="76" cy="50" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="76" cy="48" r="6" fill="#5a9bff"/><circle cx="76" cy="48" r="6" fill="url(#v-billes-g)"/><circle cx="74" cy="45.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="20" cy="64" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="20" cy="62" r="6" fill="#ffe04d"/><circle cx="20" cy="62" r="6" fill="url(#v-billes-g)"/><circle cx="18" cy="59.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="34" cy="64" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="34" cy="62" r="6" fill="#8fdc5a"/><circle cx="34" cy="62" r="6" fill="url(#v-billes-g)"/><circle cx="32" cy="59.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="64" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="48" cy="62" r="6" fill="#43c9b8"/><circle cx="48" cy="62" r="6" fill="url(#v-billes-g)"/><circle cx="46" cy="59.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="62" cy="64" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="62" cy="62" r="6" fill="#5a9bff"/><circle cx="62" cy="62" r="6" fill="url(#v-billes-g)"/><circle cx="60" cy="59.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="76" cy="64" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="76" cy="62" r="6" fill="#a57bff"/><circle cx="76" cy="62" r="6" fill="url(#v-billes-g)"/><circle cx="74" cy="59.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="34" cy="78" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="34" cy="76" r="6" fill="#43c9b8"/><circle cx="34" cy="76" r="6" fill="url(#v-billes-g)"/><circle cx="32" cy="73.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="78" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="48" cy="76" r="6" fill="#5a9bff"/><circle cx="48" cy="76" r="6" fill="url(#v-billes-g)"/><circle cx="46" cy="73.8" r="1.6" fill="#fff" fill-opacity=".9"/><circle cx="62" cy="78" r="6" fill="#3a1a02" fill-opacity=".45"/><circle cx="62" cy="76" r="6" fill="#a57bff"/><circle cx="62" cy="76" r="6" fill="url(#v-billes-g)"/><circle cx="60" cy="73.8" r="1.6" fill="#fff" fill-opacity=".9"/>`,
  glyph:glyph(),
  setup(ct){
    CT=ct;
    ct.css(`.bil{display:grid;grid-template-columns:repeat(7,var(--cs));grid-auto-rows:var(--cs);padding:calc(var(--cs)*.25);isolation:isolate}
.bil::before{content:"";position:absolute;inset:calc(var(--cs)*-.12);z-index:-1;border-radius:50%;background:radial-gradient(circle,transparent 63.5%,rgba(50,22,5,.5) 64% 66%,transparent 66.5%),var(--tx-bois),radial-gradient(circle at 34% 24%,light-dark(#eec48c,#a87443),light-dark(#b87a3e,#6b4422) 72%);box-shadow:inset 0 3px 3px rgba(255,255,255,.4),inset 0 -5px 7px rgba(60,25,0,.45),0 24px 44px -6px var(--shd)}
.bil .cell{--h:calc(265 + var(--d)*24);position:relative;display:grid;place-items:center}
.bil .cell i{width:46%;height:46%;border-radius:50%;background:light-dark(#8a5526,#3f2611);box-shadow:inset 0 3px 4px rgba(35,12,0,.65),0 1.5px 0 rgba(255,235,200,.4);pointer-events:none;transition:width .12s,height .12s}
.bil .peg i{width:82%;height:82%;background:radial-gradient(circle at 32% 24%,rgba(255,255,255,.95) 0 7%,rgba(255,255,255,.25) 15%,transparent 26%),radial-gradient(circle at 66% 78%,hsl(var(--h) 95% 82%/.75),transparent 34%),radial-gradient(circle at 42% 38%,hsl(var(--h) 72% 62%),hsl(var(--h) 68% 40%) 55%,hsl(var(--h) 72% 22%));box-shadow:0 4px 5px rgba(40,15,0,.5)}
.bil .sel i{box-shadow:0 0 0 3px #fff,0 0 14px 4px #ffe08a;transform:translateY(-2px)}
.bil .tg i{width:52%;height:52%;background:#ffe08a;box-shadow:0 0 0 3px rgba(255,255,255,.8),0 0 12px 3px #ffd24d}
.bil .ctr::after{content:"";position:absolute;inset:4%;border-radius:50%;border:2.5px dashed light-dark(rgba(90,40,5,.65),rgba(255,220,160,.55));pointer-events:none}`);
  },
  gen(d){
    const fig=d==='croix'?CROSS6:d==='pyramide'?PYR16:null,center=d==='centre';
    let holes=fig?BV.map(c=>fig.includes(c)?1:0):BV.map(c=>c===CTR?0:1);
    const r=pegSolve(holes,center,fig?200000:250000,fig?1200:900);
    let path=r.path;
    if(fig&&!path&&!r.aborted){
      /* la figure n'a pas de solution : figure de même taille tirée à rebours */
      const f=reverseFig(fig.length);
      if(f){holes=f.holes;path=f.path}
    }
    const b=new Array(49).fill(0);BV.forEach((c,h)=>{b[c]=holes[h]});
    return{b,goal:center?1:0,start:holes,path:path||null};
  },
  init:p=>({st:{b:p.b.slice(),n:0},sel:-1}),
  render,
  fit(S,W,H){
    const cs=Math.max(28,Math.min(62,Math.floor(Math.min(W,H)/7.5)));
    CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px`;
  },
  down(S,e){
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i,b=S.st.b;
    if(b[c]){
      drag={from:c,tog:S.sel===c};
      S.sel=c;CT.capture(e);CT.render();
    }else if(S.sel>=0){
      const m=jumpsFrom(b,S.sel).find(x=>x[2]===c);
      if(m)doMove(S,m);else{S.sel=-1;CT.render()}
    }
  },
  up(S,e,cancel){
    const d=drag;drag=null;
    if(!d||cancel)return;
    const t=CT.cellAt(e);if(!t)return;
    const c=+t.dataset.i;
    if(c===d.from){if(d.tog){S.sel=-1;CT.render()}return}
    const m=jumpsFrom(S.st.b,d.from).find(x=>x[2]===c);
    if(m)doMove(S,m);
  },
  afterUndo(S){S.sel=-1},
  resumed(S){if(!S.done&&!anyMove(S.st.b)&&!isWin(S))blockedMsg(S)},
  explain,
  result:S=>!anyMove(S.st.b)&&isWin(S)?'win':null
};
(window.CTQ=window.CTQ||[]).push(['billes',spec]);
})();
