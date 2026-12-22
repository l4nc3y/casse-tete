/* Casse-tête : Tours de Hanoï (petits jeux). p = {n} ; S.st = {r:[[…],[…],[…]] disques de chaque tige, du bas vers le haut
   (1 = le plus petit), n : coups joués}. La tour part de la tige de gauche et se reconstruit sur celle de droite.
   Aide : le plus grand disque mal placé impose où attendent les plus petits, et ainsi de suite jusqu'au disque à jouer ;
   c'est la suite la plus courte depuis n'importe quelle position. Les disques sont des éléments persistants, animés. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const NM=['de gauche','du milieu','de droite'];
const COL=['#e4574b','#f0883a','#e8b52c','#74b548','#33a596','#4486d6','#8d63cb'];
const nOf=d=>+d.slice(1);
const lvl=S=>CT.LL(spec,S.diff);
const calm=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let G={w:320,cw:106,dh:30,up:44,base:200,h:226}; /* mesures du plateau, fixées par fit */
let drag=null,no=0;
const topOf=(S,c)=>{const t=S.st.r[c];return t.length?t[t.length-1]:0};
const canPut=(S,a,b)=>{const v=topOf(S,a),u=topOf(S,b);return a!==b&&v>0&&(!u||u>v)};
const wOf=(S,v)=>{const mx=G.cw-6,mn=G.cw*.36,n=S.p.n;return Math.round(mn+(mx-mn)*(v-1)/Math.max(1,n-1))};
const put=(el,x,y)=>{el.style.transform=`translate(${x}px,${y}px)`;el._x=x;el._y=y};

function render(S){
  const B=CT.board,n=S.p.n,r=S.st.r;
  if(!B.classList.contains('hn')||B.querySelectorAll('.dk').length!==n){
    B.className='hn';
    B.innerHTML=range(3).map(c=>`<div class="hc" data-i="${c}"><i></i></div>`).join('')
      +'<div class="hb"><span>Départ</span><span></span><span>Arrivée</span></div>'
      +range(n).map(i=>`<div class="dk" data-v="${i+1}" style="--c:${COL[i%COL.length]};--d:${n-i}"><i>${i+1}</i></div>`).join('');
  }
  const sel=S.done?-1:S.sel;
  B.querySelectorAll('.hc').forEach((e,c)=>{e.classList.toggle('sel',c===sel);e.classList.toggle('tg',sel>=0&&canPut(S,sel,c))});
  r.forEach((t,c)=>t.forEach((v,i)=>{
    const el=B.querySelector(`[data-v="${v}"]`),w=wOf(S,v),up=c===sel&&i===t.length-1;
    const x=Math.round(G.cw*(c+.5)-w/2),y=up?4:Math.round(G.base-(i+1)*G.dh),ox=el._x,oy=el._y,oc=el._c;
    el.style.width=w+'px';el.classList.remove('dg');el.classList.toggle('up',up);
    put(el,x,y);el._c=c;
    if(oc!==undefined&&oc!==c&&el.animate&&!calm()){
      const k=(a,b)=>({transform:`translate(${a}px,${b}px)`}),hi=Math.min(4,oy);
      if(el._a)el._a.cancel();
      el._a=el.animate(oy>8&&!el._g?[k(ox,oy),k(ox,4),k(x,4),k(x,y)]:[k(ox,oy),k(x,hi),k(x,y)],{duration:340,easing:'ease-in-out'});
    }
    el._g=false;
    el.classList.remove('no');
    if(no===v){void el.offsetWidth;el.classList.add('no')}
  }));
  no=0;CT.flash=-1;
  B.classList.toggle('won',!!S.done&&S.result==='win');
  const k=S.st.n;
  CT.sub(`${lvl(S)} · ${k} coup${k>1?'s':''} · minimum ${2**n-1}`);
}
function play(S,a,b){
  CT.snap();
  S.st.r[b].push(S.st.r[a].pop());S.st.n++;S.sel=-1;
  CT.render();CT.save();CT.check();
}
/* tige sous le doigt, même un peu en dehors du plateau */
function rodAt(e){
  const q=CT.board.getBoundingClientRect();if(!q.width)return -1;
  return Math.max(0,Math.min(2,Math.floor((e.clientX-q.left)/q.width*3)));
}

/* ---------- aide graduée ---------- */
/* mv : coup optimal ; big : plus grand disque mal placé et sa destination ; rest : coups restants au minimum */
function best(S){
  const at=[];S.st.r.forEach((t,c)=>t.forEach(v=>{at[v]=c}));
  let t=2,rest=0,mv=null,big=null;
  for(let v=S.p.n;v>0;v--){
    if(at[v]===t)continue;
    mv={v,a:at[v],b:t};if(!big)big=mv;
    rest+=2**(v-1);t=3-at[v]-t;
  }
  return{mv,big,rest};
}
function explain(S){
  const {mv,big,rest}=best(S);if(!mv)return null;
  const D=v=>`[data-v="${v}"]`,wait=3-big.a-big.b,left=rest-1,steps=[];
  if(mv===big)steps.push({text:`Raisonnez par le plus grand disque mal placé : le <b>${big.v}</b>. Sa place est sur la tige ${NM[big.b]}. Peut-il y aller tout de suite ?`,zone:[big.b],selFocus:D(big.v)});
  else{
    const s=big.v>2?'tous les disques plus petits doivent':'le disque plus petit doit';
    steps.push({text:`Raisonnez par le plus grand disque mal placé : le <b>${big.v}</b>, à poser sur la tige ${NM[big.b]}. Pour le libérer, ${s} attendre sur la tige ${NM[wait]}, teintée.`,zone:[wait],selFocus:D(big.v)});
    steps.push({text:`Refaites ce raisonnement avec le disque juste au-dessous en taille, puis le suivant : chacun change de tige d’attente, et ceux qui y sont déjà ne bougent pas. On arrive au disque <b>${mv.v}</b>, le seul à jouer maintenant.`,zone:[mv.a],selFocus:D(mv.v)});
  }
  steps.push({text:`Posez le disque <b>${mv.v}</b> sur la tige ${NM[mv.b]}. ${left?`Il restera ${left} coup${left>1?'s':''} au minimum.`:'C’est le dernier coup.'}`,zone:[mv.b],selFocus:D(mv.v)});
  return{steps,apply:S=>{CT.snap();S.st.r[mv.b].push(S.st.r[mv.a].pop());S.st.n++;S.sel=-1;return true},label:'Jouer ce coup'};
}

const CSS=`
#app.gm-hanoi{--sc1:light-dark(#dcefdc,#16281d);--sc2:light-dark(#8fbf98,#08120c);--mk:light-dark(rgba(25,85,50,.1),rgba(150,230,180,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='120'%3E%3Cg%3E%3Crect x='46' y='22' width='28' height='9' rx='4.5'/%3E%3Crect x='36' y='34' width='48' height='9' rx='4.5'/%3E%3Crect x='26' y='46' width='68' height='9' rx='4.5'/%3E%3Crect x='118' y='88' width='28' height='9' rx='4.5'/%3E%3Crect x='108' y='100' width='48' height='9' rx='4.5'/%3E%3C/g%3E%3C/svg%3E") center/160px 120px}
.hn{border-radius:16px;background:var(--tx-feutre),linear-gradient(170deg,light-dark(#3f8a63,#235540),light-dark(#1f5c3f,#103024));box-shadow:inset 0 3px 12px rgba(0,0,0,.45),0 0 0 7px light-dark(#a5733f,#5e4023),0 0 0 8.5px light-dark(#5a3a1b,#28190b),0 24px 44px -4px var(--shd)}
.hn .hc{position:absolute;top:0;bottom:0;width:var(--cw);border-radius:12px}
.hn .hc:nth-child(1){left:0}.hn .hc:nth-child(2){left:var(--cw)}.hn .hc:nth-child(3){left:calc(var(--cw)*2)}
.hn .hc i{position:absolute;left:50%;top:var(--up);bottom:var(--bh);width:12px;margin-left:-6px;border-radius:6px 6px 0 0;background:var(--tx-bois),linear-gradient(90deg,#8a5a2c,#edc288 38%,#c58f50 62%,#74481f);box-shadow:3px 3px 6px rgba(0,0,0,.35);pointer-events:none}
.hn .hc.sel{background:rgba(255,255,255,.07)}
.hn .hc.tg{background:linear-gradient(0deg,rgba(255,240,170,.24),transparent 75%)}
.hn .hb{position:absolute;left:5px;right:5px;bottom:5px;height:calc(var(--bh) - 5px);border-radius:7px;display:grid;grid-template-columns:repeat(3,1fr);align-items:center;text-align:center;font:600 11.5px/1 Outfit,system-ui,sans-serif;letter-spacing:.02em;color:#fff3dc;text-shadow:0 1px 1px rgba(50,20,0,.7);background:var(--tx-bois),linear-gradient(180deg,#b98046,#7c4e23);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.4),0 4px 7px rgba(0,0,0,.4);pointer-events:none}
.hn .dk{position:absolute;left:0;top:0;height:calc(var(--dh) - 2px);border-radius:calc(var(--dh)*.45);pointer-events:none;transition:transform .16s ease-out;will-change:transform}
.hn .dk.dg{transition:none;z-index:3}
.hn .dk.up{z-index:3}
.hn .dk i{position:absolute;inset:0;border-radius:inherit;display:grid;place-items:center;font:700 calc(var(--dh)*.52)/1 Outfit,system-ui,sans-serif;font-style:normal;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);background:linear-gradient(90deg,rgba(0,0,0,.26),rgba(255,255,255,.26) 26%,transparent 52%,rgba(0,0,0,.28)),var(--c);box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.24),0 3px 5px rgba(0,0,0,.4)}
.hn .dk.up i{box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.24),0 0 0 2.5px #fff3c4,0 9px 12px rgba(0,0,0,.45)}
.hn .no i{animation:hanno .3s ease}
@keyframes hanno{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.hn.won .dk i{animation:hanwin .55s ease both;animation-delay:calc(.3s + var(--d)*55ms)}
@keyframes hanwin{45%{transform:translateY(-7px) scale(1.04)}}
@media(prefers-reduced-motion:reduce){.hn .dk{transition:none}.hn .dk i{animation:none!important}}`;

const disc=(x,y,w,c)=>`<rect x="${x-w/2}" y="${y+1.6}" width="${w}" height="10" rx="5" fill="#00170b" fill-opacity=".4"/><rect x="${x-w/2}" y="${y}" width="${w}" height="10" rx="5" fill="${c}"/><rect x="${x-w/2+3}" y="${y+1.4}" width="${w-6}" height="2.4" rx="1.2" fill="#fff" fill-opacity=".5"/>`;
const spec={
  name:'Tours de Hanoï',alias:'Un disque à la fois',fam:'petits',ord:9,pal:'forest',noun:'partie',
  levels:[['d3','3 disques'],['d4','4 disques'],['d5','5 disques'],['d6','6 disques'],['d7','7 disques']],
  label:d=>`${2**nOf(d)-1} coups au minimum`,labelName:'Tour',
  rule:'Reconstruisez la tour sur la tige de droite, un disque à la fois, sans jamais poser un disque sur un plus petit.',
  rules:`<ul><li>La tour est sur la tige de gauche, le plus grand disque en bas. Il faut la reconstruire sur la tige de droite.</li><li>On ne déplace qu’un disque à la fois : celui du dessus d’une tige.</li><li>Un disque ne se pose jamais sur un disque plus petit que lui.</li></ul><p>Touchez une tige pour soulever son disque, puis la tige d’arrivée ; ou faites glisser le disque d’une tige à l’autre. Toucher de nouveau la tige de départ repose le disque.</p><p>Chaque disque de plus double à peu près le nombre de coups : 7 au minimum avec 3 disques, 127 avec 7. L’indice part du plus grand disque à libérer et remonte jusqu’au coup à jouer, depuis n’importe quelle position.</p>`,
  vignette:`<defs><linearGradient id="v-hanoi-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7cc794"/><stop offset="1" stop-color="#1f5c3f"/></linearGradient><linearGradient id="v-hanoi-w" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#8a5a2c"/><stop offset=".4" stop-color="#f0c88f"/><stop offset="1" stop-color="#7a4c22"/></linearGradient><linearGradient id="v-hanoi-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c98f52"/><stop offset="1" stop-color="#774a20"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-hanoi-b)"/><circle cx="76" cy="16" r="26" fill="#fff" fill-opacity=".12"/><rect x="27" y="24" width="6" height="54" rx="3" fill="url(#v-hanoi-w)"/><rect x="67" y="24" width="6" height="54" rx="3" fill="url(#v-hanoi-w)"/><rect x="6" y="79" width="84" height="10" rx="4" fill="#00170b" fill-opacity=".35"/><rect x="6" y="76" width="84" height="10" rx="4" fill="url(#v-hanoi-s)"/><rect x="8" y="77" width="80" height="2" rx="1" fill="#fff" fill-opacity=".4"/>${disc(30,65,46,'#4486d6')}${disc(30,54,36,'#33a596')}${disc(30,43,26,'#e8b52c')}${disc(70,65,34,'#f0883a')}${disc(70,12,20,'#e4574b')}`,
  glyph:`<path d="M15 9v28M35 9v28" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-opacity=".6"/><rect x="4" y="37" width="40" height="4" rx="2" fill="#fff"/><rect x="5" y="30" width="20" height="5.5" rx="2.75" fill="#fff"/><rect x="8" y="23" width="14" height="5.5" rx="2.75" fill="#fff"/><rect x="30" y="30" width="10" height="5.5" rx="2.75" fill="#fff"/>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:d=>({n:nOf(d)}),
  init:p=>({st:{r:[range(p.n).map(i=>p.n-i),[],[]],n:0},sel:-1}),
  render,
  fit(S,W,H){
    const n=S.p.n,cw=Math.floor(Math.min(W,450)/3),bh=26,dh=Math.max(15,Math.min(36,Math.floor((H-bh-6)/(n+2.5))));
    const up=Math.round(dh*1.45),h=up+Math.round(dh*(n+.7))+bh;
    G={w:cw*3,cw,dh,up,base:h-bh,h};CT.cs=dh;
    CT.board.style.cssText=`width:${cw*3}px;height:${h}px;--cw:${cw}px;--dh:${dh}px;--up:${up}px;--bh:${bh}px`;
  },
  down(S,e){
    const c=rodAt(e),s=S.sel;drag=null;if(c<0)return;
    if(s>=0&&s!==c&&topOf(S,s)){
      if(canPut(S,s,c))play(S,s,c);else{no=topOf(S,s);CT.render()}
      return;
    }
    if(!topOf(S,c))return;
    drag={S,c,x:e.clientX,y:e.clientY,mv:false,tog:s===c};
    S.sel=c;CT.capture(e);CT.render();
  },
  move(S,e){
    const d=drag;if(!d||d.S!==S)return;
    const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.mv&&Math.hypot(dx,dy)<9)return;
    const v=topOf(S,d.c),el=v?CT.board.querySelector(`[data-v="${v}"]`):null;if(!el)return;
    const w=wOf(S,v),x=Math.max(-8,Math.min(G.w-w+8,G.cw*(d.c+.5)-w/2+dx)),y=Math.max(-6,Math.min(G.base-G.dh,4+dy));
    d.mv=true;el.classList.add('dg');el._g=true;put(el,Math.round(x),Math.round(y));
  },
  up(S,e,cancel){
    const d=drag;drag=null;if(!d||d.S!==S)return;
    if(!d.mv||cancel){if(d.tog||cancel)S.sel=-1;CT.render();return}
    const c=rodAt(e);
    if(canPut(S,d.c,c)){play(S,d.c,c);return}
    if(c!==d.c)no=topOf(S,d.c);
    S.sel=-1;CT.render();
  },
  key(S,e){
    if(S.done||CT.busy||!['1','2','3'].includes(e.key))return;
    const c=+e.key-1,s=S.sel;
    if(s>=0&&s!==c){if(canPut(S,s,c))play(S,s,c);else{no=topOf(S,s);CT.render()}}
    else{S.sel=s===c||!topOf(S,c)?-1:c;CT.render()}
  },
  afterUndo(S){S.sel=-1},
  explain,
  endText(S){const m=2**S.p.n-1,k=S.st.n;return k<=m?`${k} coups : le minimum, sans un coup de trop.`:`${k} coups, pour un minimum de ${m}.`},
  won:S=>S.st.r[2].length===S.p.n
};
(window.CTQ=window.CTQ||[]).push(['hanoi',spec]);
})();
