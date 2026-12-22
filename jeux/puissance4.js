/* Casse-tête : Quatre en ligne (famille duel). 7 colonnes × 6 rangées, case i = rangée*7 + colonne, rangée 0 en haut.
   Le joueur a les jetons jaunes (1) et commence, l'ordinateur les rouges (2).
   État : S.st = {b:[42], turn, last, n (jetons posés), line (cases alignées), res (0 en cours, 1 gagné, 2 perdu, 3 nul)} */
(()=>{
let CT;
const HUM=1,CPU=2,C=7,R=6,N=42,WIN=100000,STOP={};
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const ORDER=[3,2,4,1,5,0,6],DRS=[0,1,1,1],DCS=[1,0,1,-1];
/* fenêtres de 4 cases (69), à plat : WF[4w..4w+3] */
const WF=[];
for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(let d=0;d<4;d++){
  const er=r+3*DRS[d],ec=c+3*DCS[d];
  if(er<0||er>=R||ec<0||ec>=C)continue;
  for(let k=0;k<4;k++)WF.push((r+k*DRS[d])*C+c+k*DCS[d]);
}
const NW=WF.length/4;
let nodes=0,deadline=0,timer=0,shownS=null,shownN=-1;

function heights(b){const h=[];for(let c=0;c<C;c++){let r=R-1;while(r>=0&&b[r*C+c])r--;h.push(r)}return h}
function landing(b,c){let r=R-1;while(r>=0&&b[r*C+c])r--;return r<0?-1:r*C+c}
function winsAt(b,i,p){
  const r0=(i/C)|0,c0=i%C;
  for(let d=0;d<4;d++){
    const dr=DRS[d],dc=DCS[d];let k=1,r=r0+dr,c=c0+dc;
    while(r>=0&&r<R&&c>=0&&c<C&&b[r*C+c]===p){k++;r+=dr;c+=dc}
    r=r0-dr;c=c0-dc;
    while(r>=0&&r<R&&c>=0&&c<C&&b[r*C+c]===p){k++;r-=dr;c-=dc}
    if(k>=4)return true;
  }
  return false;
}
/* cases de l'alignement gagnant passant par i (toutes directions de 4 et plus) */
function lineAt(b,i,p){
  const r0=(i/C)|0,c0=i%C,out=[];
  for(let d=0;d<4;d++){
    const dr=DRS[d],dc=DCS[d],cells=[i];
    for(const s of [1,-1]){
      let r=r0+dr*s,c=c0+dc*s;
      while(r>=0&&r<R&&c>=0&&c<C&&b[r*C+c]===p){cells.push(r*C+c);r+=dr*s;c+=dc*s}
    }
    if(cells.length>=4)out.push(...cells);
  }
  return out.length?out:null;
}

/* ---------- évaluation par fenêtres de 4 (du point de vue de p) ---------- */
function evalB(b,p){
  const o=3-p;let s=0;
  for(let w=0;w<NW;w++){
    let a=0,z=0;
    for(let k=w*4;k<w*4+4;k++){const v=b[WF[k]];if(v===p)a++;else if(v===o)z++}
    if(a&&z)continue;
    if(a)s+=a===3?50:a===2?10:1;
    else if(z)s-=z===3?60:z===2?10:1;
  }
  for(let r=0;r<R;r++){const v=b[r*C+3];if(v===p)s+=6;else if(v===o)s-=6}
  return s;
}

/* ---------- négamax alpha-bêta, coups depuis le centre ---------- */
function nm(b,h,p,depth,alpha,beta,ply,filled){
  if((++nodes&1023)===0&&Date.now()>deadline)throw STOP;
  if(filled>=N)return 0;
  for(let c=0;c<C;c++){
    const r=h[c];if(r<0)continue;
    const i=r*C+c;b[i]=p;const w=winsAt(b,i,p);b[i]=0;
    if(w)return WIN-ply;
  }
  if(depth<=0)return evalB(b,p);
  let best=-Infinity;
  for(const c of ORDER){
    const r=h[c];if(r<0)continue;
    const i=r*C+c;b[i]=p;h[c]=r-1;
    const v=-nm(b,h,3-p,depth-1,-beta,-alpha,ply+1,filled+1);
    b[i]=0;h[c]=r;
    if(v>best)best=v;
    if(v>alpha)alpha=v;
    if(alpha>=beta)break;
  }
  return best;
}
/* meilleure colonne pour p ; noise > 0 : fenêtre pleine à la racine et bruit ajouté (niveaux faibles) */
function think(b0,p,maxD,budget,noise){
  const b=b0.slice(),h=heights(b),cols=ORDER.filter(c=>h[c]>=0);
  let filled=0;for(let i=0;i<N;i++)if(b[i])filled++;
  if(cols.length<=1)return cols.length?cols[0]:-1;
  for(const c of cols){const i=h[c]*C+c;b[i]=p;const w=winsAt(b,i,p);b[i]=0;if(w)return c}
  let order=cols.slice(),best=order[0];
  nodes=0;deadline=Date.now()+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const c of order){
        const r=h[c],i=r*C+c;b[i]=p;h[c]=r-1;
        let v=-nm(b,h,3-p,d-1,-Infinity,noise?Infinity:-a,1,filled+1);
        b[i]=0;h[c]=r;
        if(noise)v+=Math.random()*noise;
        if(v>a){a=v;bm=c}
      }
    }catch(e){if(e!==STOP)throw e;break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=WIN-100||d>=N-filled)break;
  }
  return best;
}
/* vrai si, après le jeton de p en colonne c, l'adversaire gagne au coup suivant */
function oppWinsAfter(b,h,c,p){
  const r=h[c],i=r*C+c,o=3-p;let bad=false;
  b[i]=p;h[c]=r-1;
  for(let c2=0;c2<C&&!bad;c2++){
    const r2=h[c2];if(r2<0)continue;
    const j=r2*C+c2;b[j]=o;if(winsAt(b,j,o))bad=true;b[j]=0;
  }
  b[i]=0;h[c]=r;
  return bad;
}
function cpuPick(b0,diff){
  const b=b0.slice(),h=heights(b),cols=ORDER.filter(c=>h[c]>=0);
  if(!cols.length)return -1;
  if(cols.length===1)return cols[0];
  if(diff==='facile'){
    const win=cols.find(c=>{const i=h[c]*C+c;b[i]=CPU;const w=winsAt(b,i,CPU);b[i]=0;return w});
    if(win!==undefined&&Math.random()<.7)return win;
    const safe=cols.filter(c=>!oppWinsAfter(b,h,c,CPU)),pool=safe.length?safe:cols;
    return pool[Math.random()*pool.length|0];
  }
  if(diff==='moyen')return think(b0,CPU,4,400,6);
  if(diff==='difficile')return think(b0,CPU,7,650,0);
  return think(b0,CPU,18,650,0);
}

/* ---------- partie ---------- */
const initSt=()=>({b:new Array(N).fill(0),turn:HUM,last:-1,n:0,line:[],res:0});
function drop(st,i,p){
  st.b[i]=p;st.last=i;st.n++;
  const L=lineAt(st.b,i,p);
  if(L){st.line=L;st.res=p}
  else if(st.n>=N)st.res=3;
  else st.turn=3-p;
}
function after(S){
  CT.render();CT.save();
  if(S.st.res){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,450);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S||S.done||S.st.res||S.st.turn!==CPU){CT.busy=false;return}
    const st=S.st,c=cpuPick(st.b,S.diff),i=c>=0?landing(st.b,c):-1;
    if(i>=0)drop(st,i,CPU);else st.res=3;
    CT.busy=false;
    after(S);
  },ms||450);
}

function render(S){
  const st=S.st,my=!S.done&&!st.res&&st.turn===HUM;
  const anim=shownS===S&&st.n>shownN;shownS=S;shownN=st.n;
  const land=new Set();
  if(my)for(let c=0;c<C;c++){const i=landing(st.b,c);if(i>=0)land.add(i)}
  const line=new Set(st.line);
  let h='';
  for(let i=0;i<N;i++){
    const r=(i/C)|0,c=i%C,v=st.b[i];let cl='cell',inner='';
    if(v){inner=`<i class="t${v}"></i>`;if(anim&&i===st.last)cl+=' drop'}
    else if(land.has(i)){cl+=' mv';inner='<b></b>'}
    if(i===st.last&&v===CPU&&!st.res)cl+=' last';
    if(line.size){if(line.has(i))cl+=' wl';else if(v)cl+=' dim'}
    if(i===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${i}" style="--r:${r};--d:${r+c}">${inner}</div>`;
  }
  CT.board.className='p4'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  let t;
  if(st.res===1)t='quatre alignés, vous gagnez';
  else if(st.res===2)t='l’ordinateur aligne quatre';
  else if(st.res===3)t='grille pleine, match nul';
  else if(st.turn===CPU)t='l’ordinateur joue';
  else t='à vous (jaune)';
  CT.sub(`${LV[S.diff]||S.diff} · ${t}`);
}

/* ---------- aide graduée : gain immédiat, menace à bloquer, piège sous la colonne, puis l'idée du coup ---------- */
function explain(S){
  const st=S.st;if(S.done||st.res||st.turn!==HUM)return null;
  const b=st.b.slice(),h=heights(b),cols=ORDER.filter(c=>h[c]>=0);if(!cols.length)return null;
  const label='Jouer ce coup',name=c=>`colonne ${c+1}`;
  const land=c=>h[c]*C+c;
  const colCells=c=>{const o=[];for(let r=0;r<R;r++)o.push(r*C+c);return o};
  const winCols=p=>cols.filter(c=>{const i=land(c);b[i]=p;const w=winsAt(b,i,p);b[i]=0;return w});
  const lineCells=(c,p)=>{const i=land(c);b[i]=p;const L=lineAt(b,i,p)||[];b[i]=0;return [...new Set(L)].filter(x=>x!==i)};
  const mk=c=>S=>{
    const s=S.st;if(S.done||s.res||s.turn!==HUM)return false;
    const i=landing(s.b,c);if(i<0)return false;
    CT.snap();drop(s,i,HUM);after(S);return i;
  };
  /* 1. gagner tout de suite */
  const mine=winCols(HUM);
  if(mine.length){
    const c=mine[0],z=lineCells(c,HUM);
    return{steps:[
      {text:'Vous pouvez <b>gagner tout de suite</b> : regardez vos jetons déjà alignés.',zone:z},
      {text:`Il manque un seul jeton : il tomberait ici, ${name(c)}.`,zone:z,focus:[land(c)]}
    ],apply:mk(c),label};
  }
  /* 2. menace de l'ordinateur à bloquer */
  const threats=winCols(CPU);
  if(threats.length){
    const c=threats[0],z=[...new Set(threats.flatMap(x=>lineCells(x,CPU)))];
    if(threats.length===1)return{steps:[
      {text:'L’ordinateur <b>menace</b> d’aligner quatre jetons au prochain coup.',zone:z},
      {text:`Bloquez-le : son quatrième jeton tomberait ici, ${name(c)}. Jouez-y avant lui.`,zone:z,focus:[land(c)]}
    ],apply:mk(c),label};
    return{steps:[
      {text:'L’ordinateur a <b>deux menaces</b> d’alignement en même temps.',zone:z},
      {text:'Vous ne pourrez en bloquer qu’une : bloquez-en une et espérez qu’il ne voie pas l’autre.',zone:z,focus:threats.map(land)}
    ],apply:mk(c),label};
  }
  if(cols.length===1){const c=cols[0];return{steps:[{text:`Une seule colonne est encore libre : la ${name(c)}.`,focus:[land(c)]}],apply:mk(c),label}}
  const best=think(st.b,HUM,12,300,0);if(best<0)return null;
  const poison=cols.filter(c=>oppWinsAfter(b,h,c,HUM)),ok=cols.filter(c=>!poison.includes(c));
  /* ce que fait le coup choisi : menaces de trois créées, alignements adverses coupés */
  const i=land(best),cutW=[];let made=0;
  for(let w=0;w<NW;w++){
    let has=false,a=0,z=0;
    for(let k=w*4;k<w*4+4;k++){const x=WF[k];if(x===i)has=true;const v=b[x];if(v===HUM)a++;else if(v===CPU)z++}
    if(!has)continue;
    if(!z&&a===2)made++;
    if(!a&&z>=2)for(let k=w*4;k<w*4+4;k++)cutW.push(WF[k]);
  }
  const cut=cutW.length/4,parts=[];
  if(made)parts.push(made>1?`il forme ${made} alignements de trois avec une case libre`:'il forme un alignement de trois avec une case libre');
  if(cut)parts.push(cut>1?`il coupe ${cut} alignements possibles de l’ordinateur`:'il coupe un alignement possible de l’ordinateur');
  if(!parts.length)parts.push(best>=2&&best<=4?'il renforce votre présence au centre ; d’après l’analyse sur plusieurs coups d’avance, c’est le coup le plus solide':'d’après l’analyse sur plusieurs coups d’avance, c’est le coup le plus solide');
  let why=`Jouez dans la ${name(best)} : ${parts.join(', et ')}.`;
  if(poison.includes(best))why+=' Il permet pourtant à l’ordinateur de gagner au-dessus : tous les coups sont mauvais ici.';
  /* étape 1 : le piège d'abord, sinon l'idée générale */
  const near=[best-1,best,best+1].filter(c=>c>=0&&c<C).flatMap(colCells);
  let s1;
  if(poison.length&&!poison.includes(best))s1={text:`Attention : jouer dans ${poison.length>1?'certaines colonnes':'une colonne'} permettrait à l’ordinateur de <b>gagner juste au-dessus</b> de votre jeton.`,zone:poison.flatMap(colCells)};
  else if(made)s1={text:'Cherchez à créer une <b>menace</b> : trois jetons alignés avec la quatrième case encore libre.',zone:near};
  else if(best>=2&&best<=4)s1={text:'Jouez près du <b>centre</b> : un jeton central participe à plus d’alignements possibles.',zone:[2,3,4].flatMap(colCells)};
  else if(cut)s1={text:'Pensez à la défense : l’ordinateur prépare des alignements qu’il vaut mieux <b>couper</b> tôt.',zone:[...new Set(cutW)]};
  else s1={text:'Cherchez le coup qui prolonge vos jetons sans ouvrir de case utile à l’ordinateur.',zone:near};
  /* étape 2 : deux ou trois colonnes candidates (le coup de l'IA et les meilleures selon l'évaluation) */
  const sc=c=>{const x=land(c);b[x]=HUM;const v=evalB(b,HUM);b[x]=0;return v};
  const cand=[best,...(ok.length?ok:cols).filter(c=>c!==best).sort((x,y)=>sc(y)-sc(x))].slice(0,3);
  const s2={text:cand.length>1?'Comparez ces colonnes : ce sont les plus prometteuses.':'Un seul coup évite le piège.',zone:s1.zone,focus:cand.map(land)};
  return{steps:[s1,s2,{text:why,focus:[i]}],apply:mk(best),label};
}

const CSS=`
.p4{display:grid;grid-template-columns:repeat(7,var(--cs));grid-auto-rows:var(--cs);gap:var(--g);padding:calc(var(--g)*2);border-radius:18px;background:var(--tx-grain),linear-gradient(165deg,#5a78e6,#2f49b4 55%,#22358c);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),inset 0 -5px 0 rgba(0,0,30,.3),0 9px 0 -2px #1a2a72,0 26px 34px -8px var(--shd)}
.p4 .cell{position:relative;display:grid;place-items:center;border-radius:50%;background:light-dark(#bcd6fb,#0c1230);box-shadow:inset 0 4px 5px rgba(0,5,50,.5),0 1.5px 0 rgba(255,255,255,.25)}
.p4 .cell i{width:92%;height:92%;border-radius:50%;pointer-events:none;position:relative}
.p4 .t1{background:radial-gradient(circle at 34% 26%,rgba(255,255,255,.85) 0,transparent 24%),radial-gradient(circle,#ffd34d 0 52%,#e09a10 54% 60%,#ffc229 62%);box-shadow:inset 0 -2px 3px rgba(130,70,0,.5),0 2px 3px rgba(0,0,40,.4)}
.p4 .t2{background:radial-gradient(circle at 34% 26%,rgba(255,255,255,.75) 0,transparent 24%),radial-gradient(circle,#f2574a 0 52%,#a91d14 54% 60%,#e23d30 62%);box-shadow:inset 0 -2px 3px rgba(80,0,0,.55),0 2px 3px rgba(0,0,40,.4)}
.p4 .mv b{width:24%;height:24%;border-radius:50%;background:light-dark(rgba(40,60,150,.42),rgba(190,205,255,.35));pointer-events:none}
.p4 .last::after{content:"";position:absolute;left:41%;top:41%;width:18%;height:18%;border-radius:50%;background:#fff;box-shadow:0 0 5px rgba(255,255,255,.9);pointer-events:none}
.p4 .wl i{box-shadow:0 0 0 calc(var(--cs)*.06) #fff,0 0 calc(var(--cs)*.35) calc(var(--cs)*.12) rgba(255,255,255,.75)}
.p4 .dim i{opacity:.42}
.p4 .drop i{animation:p4d calc(150ms + var(--r) * 45ms) cubic-bezier(.45,0,.9,.6) both}
@keyframes p4d{from{transform:translateY(calc(-1 * (var(--r) + 1) * (var(--cs) + var(--g)) - var(--g)))}}
@media(prefers-reduced-motion:reduce){.p4 .drop i{animation:none}}`;

const spec={
  name:'Quatre en ligne',alias:'Alignez quatre jetons',fam:'duel',ord:2,pal:'basalt',versus:true,noun:'partie',
  rule:'Faites tomber vos jetons dans les colonnes : le premier qui en aligne quatre gagne.',
  rules:`<ul><li>Chacun à son tour fait tomber un jeton dans une colonne : il s’arrête sur la plus basse case libre.</li><li>Le premier qui aligne quatre jetons, en ligne, en colonne ou en diagonale, gagne.</li><li>Si la grille est pleine sans alignement, c’est un match nul.</li></ul><p>Vos jetons sont jaunes et vous commencez. Touchez n’importe quelle case d’une colonne pour y jouer : les petits points montrent où tombera le jeton. Le dernier jeton de l’ordinateur porte un point blanc.</p>`,
  vignette:`<defs><linearGradient id="v-puissance4-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d6ebff"/><stop offset="1" stop-color="#8dbcf5"/></linearGradient><linearGradient id="v-puissance4-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5f7ff0"/><stop offset="1" stop-color="#243a96"/></linearGradient><radialGradient id="v-puissance4-y" cx=".36" cy=".28" r=".8"><stop stop-color="#fff3b8"/><stop offset=".45" stop-color="#ffce3d"/><stop offset="1" stop-color="#e29a10"/></radialGradient><radialGradient id="v-puissance4-r" cx=".36" cy=".28" r=".8"><stop stop-color="#ffc4bb"/><stop offset=".45" stop-color="#ee4b3d"/><stop offset="1" stop-color="#a81c12"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-puissance4-s)"/><rect x="7" y="17" width="82" height="76" rx="9" fill="#1a2a72"/><rect x="7" y="13" width="82" height="76" rx="9" fill="url(#v-puissance4-b)"/><circle cx="19" cy="23.5" r="8.6" fill="#a9cbf7"/><path d="M10.4 23.5a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="38.4" cy="23.5" r="8.6" fill="#a9cbf7"/><path d="M29.8 23.5a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="57.8" cy="23.5" r="8.6" fill="#a9cbf7"/><path d="M49.2 23.5a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="77.2" cy="23.5" r="8.6" fill="#a9cbf7"/><path d="M68.6 23.5a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="19" cy="41.8" r="8.6" fill="#a9cbf7"/><path d="M10.4 41.8a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="38.4" cy="41.8" r="8.6" fill="#a9cbf7"/><path d="M29.8 41.8a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="57.8" cy="41.8" r="8.6" fill="#a9cbf7"/><path d="M49.2 41.8a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="57.8" cy="41.8" r="8.6" fill="url(#v-puissance4-r)"/><circle cx="57.8" cy="41.8" r="5.6" fill="none" stroke="#96180f" stroke-width="1.2" stroke-opacity=".7"/><circle cx="77.2" cy="41.8" r="8.6" fill="#a9cbf7"/><path d="M68.6 41.8a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="19" cy="60.1" r="8.6" fill="#a9cbf7"/><path d="M10.4 60.1a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="38.4" cy="60.1" r="8.6" fill="#a9cbf7"/><path d="M29.8 60.1a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="38.4" cy="60.1" r="8.6" fill="url(#v-puissance4-r)"/><circle cx="38.4" cy="60.1" r="5.6" fill="none" stroke="#96180f" stroke-width="1.2" stroke-opacity=".7"/><circle cx="57.8" cy="60.1" r="8.6" fill="#a9cbf7"/><path d="M49.2 60.1a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="57.8" cy="60.1" r="8.6" fill="url(#v-puissance4-y)"/><circle cx="57.8" cy="60.1" r="5.6" fill="none" stroke="#c47f0c" stroke-width="1.2" stroke-opacity=".7"/><circle cx="77.2" cy="60.1" r="8.6" fill="#a9cbf7"/><path d="M68.6 60.1a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="19" cy="78.4" r="8.6" fill="#a9cbf7"/><path d="M10.4 78.4a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="19" cy="78.4" r="8.6" fill="url(#v-puissance4-y)"/><circle cx="19" cy="78.4" r="5.6" fill="none" stroke="#c47f0c" stroke-width="1.2" stroke-opacity=".7"/><circle cx="38.4" cy="78.4" r="8.6" fill="#a9cbf7"/><path d="M29.8 78.4a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="38.4" cy="78.4" r="8.6" fill="url(#v-puissance4-r)"/><circle cx="38.4" cy="78.4" r="5.6" fill="none" stroke="#96180f" stroke-width="1.2" stroke-opacity=".7"/><circle cx="57.8" cy="78.4" r="8.6" fill="#a9cbf7"/><path d="M49.2 78.4a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="57.8" cy="78.4" r="8.6" fill="url(#v-puissance4-y)"/><circle cx="57.8" cy="78.4" r="5.6" fill="none" stroke="#c47f0c" stroke-width="1.2" stroke-opacity=".7"/><circle cx="77.2" cy="78.4" r="8.6" fill="#a9cbf7"/><path d="M68.6 78.4a8.6 8.6 0 0 1 17.2 0c-3-5-14-5-17.2 0z" fill="#0b1c60" fill-opacity=".35"/><circle cx="77.2" cy="78.4" r="8.6" fill="url(#v-puissance4-y)"/><circle cx="77.2" cy="78.4" r="5.6" fill="none" stroke="#c47f0c" stroke-width="1.2" stroke-opacity=".7"/>`,
  glyph:`<rect x="5" y="9" width="38" height="31" rx="6" fill="#fff" fill-opacity=".18"/><circle cx="12.5" cy="16.5" r="3.6" fill="#fff" fill-opacity=".3"/><circle cx="20.2" cy="16.5" r="3.6" fill="#fff" fill-opacity=".3"/><circle cx="27.8" cy="16.5" r="3.6" fill="#fff" fill-opacity=".3"/><circle cx="35.5" cy="16.5" r="3.6" fill="#fff" fill-opacity=".3"/><circle cx="12.5" cy="24.5" r="3.6" fill="#fff" fill-opacity=".3"/><circle cx="20.2" cy="24.5" r="3.6" fill="#fff" fill-opacity=".55"/><circle cx="27.8" cy="24.5" r="3.6" fill="#fff" fill-opacity=".3"/><circle cx="35.5" cy="24.5" r="3.6" fill="#fff" fill-opacity=".55"/><circle cx="12.5" cy="32.5" r="3.6" fill="#fff"/><circle cx="20.2" cy="32.5" r="3.6" fill="#fff"/><circle cx="27.8" cy="32.5" r="3.6" fill="#fff"/><circle cx="35.5" cy="32.5" r="3.6" fill="#fff"/>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:()=>({v:1}),
  init:()=>({st:initSt()}),
  render,
  fit(S,W,H){
    const g=4,cs=Math.max(26,Math.min(68,Math.floor(Math.min((W-10*g)/C,(H-9*g)/R))));
    CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px;--g:${g}px`;
  },
  down(S,e){
    const st=S.st;if(S.done||st.res||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');if(!t)return;
    const i=landing(st.b,(+t.dataset.i)%C);if(i<0)return;
    CT.snap();drop(st,i,HUM);after(S);
  },
  explain,
  result(S){const r=S.st.res;return r===1?'win':r===2?'lose':r===3?'draw':null},
  endText(S){const st=S.st;return st.res===3?'La grille est pleine, sans alignement.':`Partie jouée en ${Math.ceil(st.n/2)} coups.`},
  afterUndo(S){shownS=S;shownN=S.st.n},
  resumed(S){
    clearTimeout(timer);timer=0;
    if(!S.done&&!S.st.res&&S.st.turn===CPU)cpuLater(S,500);else CT.busy=false;
  }
};
(window.CTQ=window.CTQ||[]).push(['puissance4',spec]);
})();
