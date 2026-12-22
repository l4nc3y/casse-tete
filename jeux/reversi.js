/* Casse-tête : Reversi (famille duel). Plateau 8 × 8, case i = rangée*8 + colonne.
   Le joueur a les pions foncés (1) et commence, l'ordinateur les clairs (2).
   État : S.st = {b:[64], turn (1, 2, ou 0 en fin de partie), pass (camp qui vient de passer), last, who, fl (pions retournés), n (coups), over} */
(()=>{
let CT;
const HUM=1,CPU=2,STOP={};
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const DR=[-1,-1,-1,0,0,1,1,1],DC=[-1,0,1,-1,1,-1,0,1];
/* table de positions : coins précieux, cases voisines des coins dangereuses */
const W=[
 100,-20, 10,  5,  5, 10,-20,100,
 -20,-50, -2, -2, -2, -2,-50,-20,
  10, -2,  1,  1,  1,  1, -2, 10,
   5, -2,  1,  0,  0,  1, -2,  5,
   5, -2,  1,  0,  0,  1, -2,  5,
  10, -2,  1,  1,  1,  1, -2, 10,
 -20,-50, -2, -2, -2, -2,-50,-20,
 100,-20, 10,  5,  5, 10,-20,100];
const CORN=[0,7,56,63],NEAR=[[1,8,9],[6,15,14],[48,57,49],[55,62,54]];
let nodes=0,deadline=0,timer=0,shownS=null,shownN=-1;

const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
function flipsOf(b,i,p){
  const o=3-p,r0=i>>3,c0=i&7,out=[];
  for(let d=0;d<8;d++){
    const dr=DR[d],dc=DC[d];let r=r0+dr,c=c0+dc,n=0;
    while(inb(r,c)&&b[r*8+c]===o){r+=dr;c+=dc;n++}
    if(n&&inb(r,c)&&b[r*8+c]===p)for(let k=1;k<=n;k++)out.push((r0+dr*k)*8+c0+dc*k);
  }
  return out;
}
function canPlay(b,i,p){
  if(b[i])return false;
  const o=3-p,r0=i>>3,c0=i&7;
  for(let d=0;d<8;d++){
    const dr=DR[d],dc=DC[d];let r=r0+dr,c=c0+dc,n=0;
    while(inb(r,c)&&b[r*8+c]===o){r+=dr;c+=dc;n++}
    if(n&&inb(r,c)&&b[r*8+c]===p)return true;
  }
  return false;
}
function movesOf(b,p){const m=[];for(let i=0;i<64;i++)if(!b[i]&&canPlay(b,i,p))m.push(i);return m}
function count(b){let h=0,c=0;for(let i=0;i<64;i++){if(b[i]===HUM)h++;else if(b[i]===CPU)c++}return [h,c]}

/* ---------- évaluations (du point de vue du camp p) ---------- */
function evPos(b,p){let s=0;for(let i=0;i<64;i++){const v=b[i];if(v)s+=v===p?W[i]:-W[i]}return s}
function evExp(b,p){
  const o=3-p;let s=evPos(b,p),cp=0,co=0,e=0;
  for(let k=0;k<4;k++){
    const v=b[CORN[k]];
    if(v===p)cp++;else if(v===o)co++;
    if(v)for(const x of NEAR[k]){const w=b[x];if(w)s+=(w===p?1:-1)*(4-W[x])}
  }
  for(let i=0;i<64;i++)if(!b[i])e++;
  const mp=movesOf(b,p).length,mo=movesOf(b,o).length;
  s+=Math.round(90*(mp-mo)/(mp+mo+2))+25*(cp-co);
  if(e<16){const hc=count(b);s+=(p===HUM?hc[0]-hc[1]:hc[1]-hc[0])*(16-e)}
  return s;
}
function final(b,p){const hc=count(b),d=p===HUM?hc[0]-hc[1]:hc[1]-hc[0];return d>0?10000+d:d<0?-10000+d:0}

/* ---------- recherche alpha-bêta (négamax), bornée en temps ---------- */
function negamax(b,p,depth,alpha,beta,passed,ev){
  if((++nodes&511)===0&&Date.now()>deadline)throw STOP;
  if(depth<=0)return ev(b,p);
  const ms=movesOf(b,p);
  if(!ms.length){
    if(passed)return final(b,p);
    return -negamax(b,3-p,depth-1,-beta,-alpha,true,ev);
  }
  ms.sort((x,y)=>W[y]-W[x]);
  let best=-Infinity;
  for(const m of ms){
    const f=flipsOf(b,m,p);b[m]=p;for(const x of f)b[x]=p;
    const v=-negamax(b,3-p,depth-1,-beta,-alpha,false,ev);
    b[m]=0;for(const x of f)b[x]=3-p;
    if(v>best)best=v;
    if(v>alpha)alpha=v;
    if(alpha>=beta)break;
  }
  return best;
}
/* approfondissement itératif : garde le meilleur coup de la dernière profondeur achevée */
function bestMove(b0,p,maxD,ms,ev,budget){
  const b=b0.slice();let empty=0;for(let i=0;i<64;i++)if(!b[i])empty++;
  let order=ms.slice().sort((x,y)=>W[y]-W[x]),best=order[0];
  nodes=0;deadline=Date.now()+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const m of order){
        const f=flipsOf(b,m,p);b[m]=p;for(const x of f)b[x]=p;
        const v=-negamax(b,3-p,d-1,-Infinity,-a,false,ev);
        b[m]=0;for(const x of f)b[x]=3-p;
        if(v>a){a=v;bm=m}
      }
    }catch(e){if(e!==STOP)throw e;break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=10000||d>=empty)break;
  }
  return best;
}
function cpuPick(b,diff){
  const ms=movesOf(b,CPU);
  if(!ms.length)return -1;
  if(ms.length===1)return ms[0];
  if(diff==='facile'){
    const w=ms.map(m=>1+flipsOf(b,m,CPU).length);
    let x=Math.random()*w.reduce((a,v)=>a+v,0);
    for(let k=0;k<ms.length;k++){x-=w[k];if(x<0)return ms[k]}
    return ms[ms.length-1];
  }
  if(diff==='moyen'){
    const t=b.slice();let best=ms[0],bv=-Infinity;
    for(const m of ms){
      const f=flipsOf(t,m,CPU);t[m]=CPU;for(const x of f)t[x]=CPU;
      const v=evPos(t,CPU)+Math.random()*8;
      t[m]=0;for(const x of f)t[x]=HUM;
      if(v>bv){bv=v;best=m}
    }
    return best;
  }
  if(diff==='difficile')return bestMove(b,CPU,4,ms,evPos,650);
  return bestMove(b,CPU,20,ms,evExp,650);
}

/* ---------- partie ---------- */
function initSt(){
  const b=new Array(64).fill(0);
  b[27]=CPU;b[36]=CPU;b[28]=HUM;b[35]=HUM;
  return{b,turn:HUM,pass:0,last:-1,who:0,fl:[],n:0,over:false};
}
function nextTurn(st,p){
  const o=3-p;
  if(movesOf(st.b,o).length){st.turn=o;st.pass=0}
  else if(movesOf(st.b,p).length){st.turn=p;st.pass=o}
  else{st.turn=0;st.pass=0;st.over=true}
}
function play(st,i,p){
  const f=flipsOf(st.b,i,p);
  st.b[i]=p;for(const x of f)st.b[x]=p;
  st.last=i;st.who=p;st.fl=f;st.n++;
  nextTurn(st,p);
}
function after(S){
  CT.render();CT.save();
  if(S.st.over){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,S.st.pass===HUM?700:400);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S||S.done||S.st.turn!==CPU){CT.busy=false;return}
    const st=S.st,m=cpuPick(st.b,S.diff);
    if(m>=0)play(st,m,CPU);else nextTurn(st,CPU);
    CT.busy=false;
    after(S);
  },ms||400);
}

function render(S){
  const st=S.st,my=!S.done&&st.turn===HUM;
  const ms=my?new Set(movesOf(st.b,HUM)):null;
  const anim=shownS===S&&st.n>shownN;shownS=S;shownN=st.n;
  const fl=anim?new Set(st.fl):null;
  let h='';
  for(let i=0;i<64;i++){
    const r=i>>3,c=i&7,v=st.b[i];let cl='cell',inner='';
    if(v){
      inner=`<i class="d${v}"></i>`;
      if(anim&&fl.has(i))cl+=' fl';
      if(anim&&i===st.last)cl+=' nw';
    }else if(ms&&ms.has(i)){cl+=' mv';inner='<b></b>'}
    if(i===st.last&&st.who===CPU&&!S.done)cl+=' last';
    if(i===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${i}" style="--d:${r+c}">${inner}</div>`;
  }
  CT.board.className='rvs'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  const hc=count(st.b);let t;
  if(S.done||st.over)t=hc[0]>hc[1]?'vous gagnez':hc[0]<hc[1]?'l’ordinateur gagne':'égalité';
  else if(st.turn===CPU)t=st.pass===HUM?'vous passez':'l’ordinateur joue';
  else t=st.pass===CPU?'l’ordinateur passe, à vous':'à vous';
  CT.sub(`${LV[S.diff]||S.diff} · Vous ${hc[0]} – ${hc[1]} Ordi · ${t}`);
}

/* ---------- aide graduée : danger d'abord (coin), puis l'idée, les candidats, le coup de l'IA ---------- */
const pions=n=>`${n} pion${n>1?'s':''}`;
function quad(i){
  const r0=(i>>3)<4?0:4,c0=(i&7)<4?0:4,o=[];
  for(let r=r0;r<r0+4;r++)for(let c=c0;c<c0+4;c++)o.push(r*8+c);
  return o;
}
function explain(S){
  const st=S.st;if(S.done||st.over||st.turn!==HUM)return null;
  const b=st.b,ms=movesOf(b,HUM);if(!ms.length)return null;
  const best=bestMove(b,HUM,8,ms,evExp,300),label='Jouer ce coup';
  const apply=S=>{
    const s=S.st;if(S.done||s.over||s.turn!==HUM||!canPlay(s.b,best,HUM))return false;
    CT.snap();play(s,best,HUM);after(S);return best;
  };
  if(ms.length===1)return{steps:[{text:'Vous n’avez qu’<b>un seul coup</b> possible.',focus:[best]}],apply,label};
  /* pour chaque coup : pions retournés, coups laissés à l'ordinateur, coin offert */
  const info=new Map(),t=b.slice();
  for(const m of ms){
    const f=flipsOf(t,m,HUM);t[m]=HUM;for(const x of f)t[x]=HUM;
    const cm=movesOf(t,CPU);
    info.set(m,{fl:f.length,mob:cm.length,corner:cm.some(x=>CORN.includes(x))});
    t[m]=0;for(const x of f)t[x]=CPU;
  }
  const bi=info.get(best),minMob=Math.min(...ms.map(m=>info.get(m).mob));
  const pick=list=>{const o=[best];for(const m of list.slice().sort((x,y)=>info.get(x).mob-info.get(y).mob))if(o.length<3&&!o.includes(m))o.push(m);return o};
  let why=`Jouez ici : vous retournez ${pions(bi.fl)}`;
  if(bi.mob===0)why+=' et l’ordinateur devra passer son tour.';
  else if(bi.mob===minMob)why+=` et l’ordinateur n’aura que ${bi.mob} coup${bi.mob>1?'s':''} possible${bi.mob>1?'s':''}, le moins de choix possible.`;
  else why+=`. L’ordinateur aura ${bi.mob} coups possibles ; d’après l’analyse sur plusieurs coups d’avance, c’est le coup le plus solide.`;
  if(bi.corner)why+=' Il lui ouvre un coin, mais les autres coups sont jugés pires.';
  /* 1. un coin à prendre */
  if(CORN.includes(best)){
    const mine=ms.filter(m=>CORN.includes(m));
    return{steps:[
      {text:'Regardez les <b>coins</b> : un pion posé dans un coin ne peut plus jamais être retourné.',zone:CORN.slice()},
      {text:mine.length>1?'Plusieurs coins vous sont accessibles : lequel est le plus utile ?':'Un coin vous est accessible dès maintenant.',zone:CORN.slice(),focus:mine},
      {text:`Prenez ce coin : il retourne ${pions(bi.fl)} et restera à vous jusqu’à la fin.`,focus:[best]}
    ],apply,label};
  }
  /* 2. l'ordinateur menace déjà un coin, et le coup choisi le lui retire */
  const cpuNow=movesOf(b,CPU).filter(x=>CORN.includes(x));
  if(cpuNow.length&&!bi.corner){
    const saves=ms.filter(m=>!info.get(m).corner);
    return{steps:[
      {text:`L’ordinateur <b>menace</b> de prendre ${cpuNow.length>1?'des coins':'un coin'} au prochain coup.`,zone:cpuNow},
      {text:'Certains de vos coups lui retirent cette possibilité, en retournant les pions qu’il voudrait encadrer. Les voici.',zone:cpuNow,focus:pick(saves)},
      {text:why+' Surtout, il ne lui laisse plus de coin.',focus:[best]}
    ],apply,label};
  }
  /* 3. des coups qui offriraient un coin */
  const risky=ms.filter(m=>info.get(m).corner),safe=ms.filter(m=>!info.get(m).corner);
  if(risky.length&&!bi.corner){
    return{steps:[
      {text:`Attention : ${risky.length>1?`<b>${risky.length} de vos coups</b> offriraient`:'<b>un de vos coups</b> offrirait'} un coin à l’ordinateur (souvent les cases voisines d’un coin vide).`,zone:risky},
      {text:'Préférez un de ces coups : ils ne lui ouvrent aucun coin.',zone:risky,focus:pick(safe)},
      {text:why,focus:[best]}
    ],apply,label};
  }
  /* 4. cas général : limiter les coups de l'adversaire */
  return{steps:[
    {text:'Cherchez un coup qui laisse <b>peu de choix</b> à l’ordinateur, dans cette partie du plateau. Retourner beaucoup de pions n’est pas forcément bon : cela lui donne des pions à encadrer.',zone:quad(best)},
    {text:'Ces coups sont les plus intéressants : comparez combien de coups chacun laisse à l’ordinateur.',focus:pick(safe.length?safe:ms)},
    {text:why,focus:[best]}
  ],apply,label};
}

const CSS=`
.rvs{display:grid;grid-template-columns:repeat(8,var(--cs));grid-auto-rows:var(--cs);gap:2px;padding:6px;border-radius:10px;background:#123b22;box-shadow:inset 0 2px 7px rgba(0,0,0,.6),0 0 0 8px #54331b,0 0 0 9.5px #2f1b0c,0 24px 44px -4px rgba(0,0,0,.75)}
.rvs::after{content:"";position:absolute;inset:0;border-radius:inherit;background:var(--tx-feutre);pointer-events:none}
.rvs .cell{position:relative;display:grid;place-items:center;border-radius:3px;background:linear-gradient(160deg,#2f8f56,#247446)}
.rvs .cell i{position:relative;width:82%;height:82%;border-radius:50%;pointer-events:none;z-index:1}
.rvs .d1{background:radial-gradient(circle at 34% 24%,#8d979c 0,#3a4145 26%,#121517 66%);box-shadow:0 1.5px 0 #e9ece6,0 4px 5px rgba(0,0,0,.55),inset 0 0 0 calc(var(--cs)*.05) rgba(255,255,255,.06)}
.rvs .d2{background:radial-gradient(circle at 34% 24%,#fff 0,#f4f5ef 34%,#c9cec2 78%);box-shadow:0 1.5px 0 #1a1d1f,0 4px 5px rgba(0,0,0,.5),inset 0 0 0 calc(var(--cs)*.05) rgba(120,130,110,.13)}
.rvs .mv b{width:26%;height:26%;border-radius:50%;background:rgba(255,255,255,.3);box-shadow:0 0 0 2px rgba(0,0,0,.14);pointer-events:none}
.rvs .last::after{content:"";position:absolute;left:41%;top:41%;width:18%;height:18%;border-radius:50%;background:#ff7a3a;box-shadow:0 0 6px #ff7a3a;pointer-events:none;z-index:2}
.rvs .fl i{animation:rvf .36s ease both}
.rvs .nw i{animation:rvn .22s ease-out both}
@keyframes rvf{0%{transform:scaleX(1)}45%{transform:scaleX(.08)}100%{transform:scaleX(1)}}
@keyframes rvn{from{transform:scale(1.35);opacity:.3}}
@media(prefers-reduced-motion:reduce){.rvs .fl i,.rvs .nw i{animation:none}}`;

const spec={
  name:'Reversi',alias:'Pions à retourner',fam:'duel',ord:1,pal:'moss',versus:true,noun:'partie',
  rule:'Encadrez les pions adverses pour les retourner. Le plus de pions à la fin l’emporte.',
  rules:`<ul><li>Vous avez les pions foncés et vous commencez ; l’ordinateur a les pions clairs.</li><li>Posez un pion de façon à encadrer, en ligne droite (horizontale, verticale ou diagonale), un ou plusieurs pions adverses entre ce pion et l’un des vôtres : ils sont retournés et changent de camp.</li><li>Un coup doit toujours retourner au moins un pion. Sans coup possible, on passe son tour.</li><li>La partie s’arrête quand aucun des deux ne peut plus jouer : le plus grand nombre de pions l’emporte.</li></ul><p>Les petits points montrent vos coups possibles. Le pion marqué d’un point orange est le dernier posé par l’ordinateur.</p>`,
  vignette:`<defs><linearGradient id="v-reversi-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7d5230"/><stop offset="1" stop-color="#3a200e"/></linearGradient><linearGradient id="v-reversi-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#36a064"/><stop offset="1" stop-color="#1c6a3c"/></linearGradient><radialGradient id="v-reversi-n" cx=".36" cy=".28" r=".8"><stop stop-color="#9aa4a9"/><stop offset=".45" stop-color="#33393d"/><stop offset="1" stop-color="#0d1012"/></radialGradient><radialGradient id="v-reversi-w" cx=".36" cy=".28" r=".8"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="#f2f3ec"/><stop offset="1" stop-color="#bfc5b6"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-reversi-b)"/><rect x="10" y="10" width="76" height="76" rx="5" fill="#0f3a20"/><rect x="12.5" y="12.5" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="36.7" y="12.5" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="60.9" y="12.5" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="12.5" y="36.7" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="36.7" y="36.7" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="60.9" y="36.7" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="12.5" y="60.9" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="36.7" y="60.9" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><rect x="60.9" y="60.9" width="22.6" height="22.6" rx="2" fill="url(#v-reversi-f)"/><ellipse cx="48" cy="49.98" rx="9.3" ry="9.3" fill="#000" fill-opacity=".35"/><circle cx="48" cy="48.3" r="9.3" fill="#e9ece6"/><circle cx="48" cy="47" r="9.3" fill="url(#v-reversi-n)"/><ellipse cx="72.2" cy="49.98" rx="9.3" ry="9.3" fill="#000" fill-opacity=".35"/><circle cx="72.2" cy="48.3" r="9.3" fill="#1a1d1f"/><circle cx="72.2" cy="47" r="9.3" fill="url(#v-reversi-w)"/><ellipse cx="48" cy="74.18" rx="9.3" ry="9.3" fill="#000" fill-opacity=".35"/><circle cx="48" cy="72.5" r="9.3" fill="#1a1d1f"/><circle cx="48" cy="71.2" r="9.3" fill="url(#v-reversi-w)"/><ellipse cx="23.8" cy="74.18" rx="9.3" ry="9.3" fill="#000" fill-opacity=".35"/><circle cx="23.8" cy="72.5" r="9.3" fill="#e9ece6"/><circle cx="23.8" cy="71.2" r="9.3" fill="url(#v-reversi-n)"/><ellipse cx="23.8" cy="25.78" rx="9.3" ry="9.3" fill="#000" fill-opacity=".35"/><circle cx="23.8" cy="24.1" r="9.3" fill="#1a1d1f"/><circle cx="23.8" cy="22.8" r="9.3" fill="url(#v-reversi-w)"/>`,
  glyph:`<rect x="5" y="5" width="38" height="38" rx="6" fill="#fff" fill-opacity=".16"/><path d="M24 5v38M5 24h38" stroke="#fff" stroke-opacity=".4" stroke-width="2"/><circle cx="14.5" cy="14.5" r="6.5" fill="#fff"/><circle cx="33.5" cy="33.5" r="6.5" fill="#fff"/><circle cx="33.5" cy="14.5" r="6.5" fill="#fff" fill-opacity=".38"/><circle cx="14.5" cy="33.5" r="6.5" fill="#fff" fill-opacity=".38"/>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:()=>({v:1}),
  init:()=>({st:initSt()}),
  render,
  fit(S,W,H){const cs=Math.max(24,Math.min(66,Math.floor((Math.min(W,H)-26)/8)));CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px`},
  down(S,e){
    const st=S.st;if(S.done||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');if(!t)return;
    const i=+t.dataset.i;if(!canPlay(st.b,i,HUM))return;
    CT.snap();play(st,i,HUM);after(S);
  },
  explain,
  result(S){
    if(!S.st.over)return null;
    const hc=count(S.st.b);
    return hc[0]>hc[1]?'win':hc[0]<hc[1]?'lose':'draw';
  },
  endText(S){const hc=count(S.st.b);return `Score final : ${hc[0]} pions contre ${hc[1]}.`},
  afterUndo(S){shownS=S;shownN=S.st.n},
  resumed(S){
    clearTimeout(timer);timer=0;
    if(!S.done&&S.st.turn===CPU)cpuLater(S,500);else CT.busy=false;
  }
};
(window.CTQ=window.CTQ||[]).push(['reversi',spec]);
})();
