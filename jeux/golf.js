/* Casse-tête : Golf (un rang de plus ou de moins). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..51 = enseigne×13 + (rang−1) ; enseignes 0 pique, 1 cœur, 2 trèfle, 3 carreau (impaire = rouge).
   État S.st : t[7] colonnes (la carte jouable est la dernière), s talon (dessus = fin), w défausse (dessus = fin), mv = coups joués.
   Coup : −1 = tirer du talon ; 0..6 = poser sur la défausse la carte du bas de cette colonne.
   p : deck, loop (1 : as et roi se suivent ; 0 : rien ne se pose sur un roi), sol = suite de coups gagnante trouvée à la création.
   Plateau : data-q (c<carte>, S talon, T<colonne vide>), data-z (T, S, W, E), data-col dans les colonnes. */
(()=>{
let CT,NO='',POS=null,OLD=null,NOW=null,LN=null,L={cw:44,ch:62,g:4,pad:4,fu:26,gap:20,bw:340};
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const RN=['as','2','3','4','5','6','7','8','9','10','valet','dame','roi'];
const SN=['pique','cœur','trèfle','carreau'];
const FAN=12; /* cartes de la défausse montrées en éventail */
const SUITS=`<symbol id="golf-0" viewBox="0 0 24 24"><path d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z"/></symbol>
<symbol id="golf-1" viewBox="0 0 24 24"><path d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z"/></symbol>
<symbol id="golf-2" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.6"/><circle cx="6.9" cy="14.2" r="4.6"/><circle cx="17.1" cy="14.2" r="4.6"/><circle cx="12" cy="12.4" r="2.8"/><path d="M12 12l-2.4 10h4.8z"/></symbol>
<symbol id="golf-3" viewBox="0 0 24 24"><path d="M12 1.8 20 12l-8 10.2L4 12z"/></symbol>
<symbol id="golf-10" viewBox="0 0 48 40"><path d="M9 27c0-9 6-15 15-15s15 6 15 15z" fill="currentColor"/><path d="M12 25c1-6 5-10 11-10" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="6" y="26" width="36" height="6.5" rx="3.2" fill="#dca535"/><path d="M33 16C34 7 40 3 45 3c0 7-4 13-11 15z" fill="#dca535"/><path d="M34 17c2-6 5-10 9-12" stroke="#8a5a0c" stroke-width="1.2" fill="none"/></symbol>
<symbol id="golf-11" viewBox="0 0 48 40"><path d="M5 31C6 20 13 13 24 13s18 7 19 18l-6 1c-1-8-6-12-13-12s-12 4-13 12z" fill="#dca535"/><path d="M24 2l3.5 6.5L24 15l-3.5-6.5z" fill="currentColor"/><circle cx="12" cy="17" r="3.2" fill="currentColor"/><circle cx="36" cy="17" r="3.2" fill="currentColor"/><circle cx="6.5" cy="27" r="2.3" fill="currentColor"/><circle cx="41.5" cy="27" r="2.3" fill="currentColor"/><circle cx="24" cy="26" r="3" fill="currentColor"/></symbol>
<symbol id="golf-12" viewBox="0 0 48 40"><path d="M6 10l9 8 9-14 9 14 9-8-4 20H10z" fill="#dca535"/><path d="M6 10l9 8 9-14v26H10z" fill="#f4cd6c"/><rect x="10" y="30.5" width="28" height="5" rx="1.5" fill="currentColor"/><circle cx="6" cy="9" r="2.6" fill="currentColor"/><circle cx="42" cy="9" r="2.6" fill="currentColor"/><circle cx="24" cy="4" r="3" fill="currentColor"/><circle cx="24" cy="23" r="3" fill="currentColor"/></symbol>`;
const CSS=`#app.gm-golf{color-scheme:dark;--sl:26%;--sc1:#5b7a28;--sc2:#1b290b;--sx:var(--tx-feutre),radial-gradient(120% 80% at 50% 35%,transparent 45%,rgba(0,0,0,.35))}
.golf{position:relative}
.golf .cd,.golf .sl{position:absolute;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw)*.12)}
.golf .cd{background:linear-gradient(155deg,#fffffb,#f6f1e2 70%,#e9e1cc);color:#1d2024;overflow:hidden;box-shadow:0 0 0 .8px rgba(20,25,20,.5),0 2px 5px rgba(0,0,0,.38)}
.golf .rd{color:#c8202b}
.golf .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.05);display:flex;align-items:center;gap:calc(var(--cw)*.02);font:600 calc(var(--cw)*.36)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.golf .ix b{font-weight:600}
.golf .ix .dx{font-size:.86em;letter-spacing:-.1em;margin-right:.08em}
.golf .ix svg{width:calc(var(--cw)*.27);height:calc(var(--cw)*.27);fill:currentColor;flex:none}
.golf .pp{position:absolute;left:calc(var(--cw)*.2);top:calc(var(--ch)*.4);width:calc(var(--cw)*.6);height:calc(var(--cw)*.6);fill:currentColor;pointer-events:none}
.golf .fg .pp{left:calc(var(--cw)*.35);top:auto;bottom:calc(var(--cw)*.1);width:calc(var(--cw)*.3);height:calc(var(--cw)*.3)}
.golf .fg .co{position:absolute;left:14%;width:72%;top:33%;height:calc(var(--cw)*.6);pointer-events:none}
.golf .fg::after{content:"";position:absolute;left:9%;right:9%;top:31%;bottom:4%;border:1.2px solid #c69a3a;border-radius:calc(var(--cw)*.07);background:linear-gradient(160deg,rgba(255,214,110,.32),rgba(214,150,40,.12));pointer-events:none}
.golf .dn{background:radial-gradient(circle at 50% 50%,rgba(255,224,150,.95) 0 9%,transparent 10%),repeating-linear-gradient(45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),repeating-linear-gradient(-45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),linear-gradient(160deg,#a32a3c,#5e1020);box-shadow:inset 0 0 0 calc(var(--cw)*.055) #fbf6e6,inset 0 0 0 calc(var(--cw)*.055 + 1.5px) #c69a3a,0 0 0 .8px rgba(0,0,0,.5),0 2px 5px rgba(0,0,0,.38)}
.golf .nb{position:absolute;right:calc(var(--cw)*.1);bottom:calc(var(--cw)*.1);padding:calc(var(--cw)*.05) calc(var(--cw)*.09);border-radius:99px;background:rgba(40,5,12,.82);font:700 calc(var(--cw)*.26)/1 Outfit,system-ui,sans-serif;font-style:normal;color:#ffe3a3;pointer-events:none}
.golf .sl{background:rgba(0,0,0,.16);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.24),inset 0 3px 8px rgba(0,0,0,.25)}
.golf .tp{box-shadow:0 0 0 2px rgba(255,226,150,.9),0 3px 8px rgba(0,0,0,.45)}
#board.golf .cd.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 24%,transparent),0 0 0 1px rgba(0,0,0,.3)!important}
#board.golf .cd.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),0 0 0 2.5px var(--hint)!important}
.golf .no{animation:golfno .32s ease}
.golf .mo{animation:golfmo .22s ease-out}
@keyframes golfno{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes golfmo{0%{transform:translate(var(--dx),var(--dy));z-index:5}100%{transform:none;z-index:5}}
@media(prefers-reduced-motion:reduce){.golf .no,.golf .mo{animation:none}}`;

/* ---------- règles ---------- */
const top=a=>a[a.length-1];
/* une carte de rang b (0..12) se pose sur une carte de rang a */
const follows=(loop,a,b)=>{const d=Math.abs(a-b);return loop?d===1||d===12:a!==12&&d===1};
const left=st=>st.t.reduce((a,c)=>a+c.length,0);
const canPlay=(st,loop,k)=>st.t[k].length>0&&follows(loop,top(st.w)%13,top(st.t[k])%13);
const plays=(st,loop)=>range(7).filter(k=>canPlay(st,loop,k));
function step(st,m){st.w.push(m<0?st.s.pop():st.t[m].pop());st.mv++}
const start=p=>({t:range(7).map(k=>p.deck.slice(k*5,k*5+5)),w:[p.deck[35]],s:p.deck.slice(36),mv:0});
const clone=st=>JSON.parse(JSON.stringify(st));

/* ---------- recherche complète, bornée ----------
   Position : hauteur des sept colonnes, cartes restantes au talon, rang du dessus de la défausse (30 bits en tout).
   Résultat : {line} suite gagnante ; {line:null,lost:true} perdue, preuve faite ; {line:null,lost:false} borne atteinte. */
function solve(st,loop,cap,ms){
  const T=st.t.map(c=>c.map(x=>x%13)),D=st.s.map(x=>x%13);
  const KC=T.map(c=>{const o=[0];c.forEach((r,i)=>o.push(o[i]+(r===12?1:0)));return o}); /* rois parmi les h premières cartes */
  let bz=12;while((1<<bz)<cap*2)bz++;
  const M=(1<<bz)-1,A=new Int32Array(M+1),line=[],t1=Date.now()+ms;let cnt=0,over=false,H0=0;
  T.forEach((c,k)=>{H0|=c.length<<(3*k)});
  const go=(H,s,r)=>{
    if(!H)return true;
    if(over)return false;
    if(!loop){ /* chaque roi posé arrête la suite : il faut une carte du talon pour repartir */
      let n=r===12?1:0;for(let k=0;k<7;k++)n+=KC[k][H>>(3*k)&7];
      if(n-1>s)return false;
    }
    const a=(H|(s<<21)|(r<<26))+1;
    let h=Math.imul(a,0x9E3779B1);h=(h^(h>>>15))&M;
    while(A[h]){if(A[h]===a)return false;h=(h+1)&M}
    if(++cnt>cap||(!(cnt&1023)&&Date.now()>t1)){over=true;return false}
    A[h]=a;
    for(let k=0;k<7;k++){
      const n=H>>(3*k)&7;if(!n)continue;
      const x=T[k][n-1];if(!follows(loop,r,x))continue;
      line.push(k);if(go(H-(1<<(3*k)),s,x))return true;line.pop();
    }
    if(s>0){line.push(-1);if(go(H,s-1,D[s-1]))return true;line.pop()}
    return false;
  };
  const ok=go(H0,D.length,top(st.w)%13);
  return ok?{line,lost:false}:{line:null,lost:!over};
}
/* rejoue la suite de coups avec les règles du jeu : les colonnes doivent finir vides */
function wins(st,loop,sol){
  const w=clone(st);
  for(const m of sol){if(m<0?!w.s.length:!canPlay(w,loop,m))return false;step(w,m)}
  return !left(w);
}
function gen(d){
  const loop=d==='classique'?0:1,t0=Date.now();
  for(let k=0;k<2000&&Date.now()-t0<2600;k++){
    const p={deck:shuffle(range(52)),loop,sol:null},st=start(p),r=solve(st,loop,25000,300);
    if(r.line&&wins(st,loop,r.line)){p.sol=r.line;return p}
  }
  return null; /* le moteur recommence ; aucune donne non vérifiée n'est servie */
}

/* ---------- ligne gagnante suivie par l'aide : position → coup ---------- */
const sig=st=>st.t.map(c=>c.length).join('')+'/'+st.s.length+'/'+top(st.w)%13;
function known(S){
  if(!LN||LN.p!==S.p){LN={p:S.p,map:new Map()};if(S.p.sol)learn(start(S.p),S.p.sol)}
  return LN.map;
}
function learn(st,sol){const w=clone(st);for(const m of sol){LN.map.set(sig(w),m);step(w,m)}}
/* {m} coup gagnant ; {lost:true} partie perdue, preuve faite ; {lost:false} recherche inachevée */
function look(S,st,cap,ms){
  const map=known(S),k=sig(st);if(map.has(k))return{m:map.get(k)};
  const r=solve(st,S.p.loop,cap,ms);
  if(r.line&&wins(st,S.p.loop,r.line)){learn(st,r.line);return{m:map.get(k)}}
  return{lost:r.lost};
}
/* dernière position encore gagnable de l'historique : une position gagnable n'a que des positions gagnables avant elle, d'où la dichotomie */
function back(S){
  const H=S.hist,at=i=>JSON.parse(H[i].snap).st,good=i=>look(S,at(i),40000,60).m!==undefined;
  if(!H.length||!good(0))return null;
  let a=0,b=H.length;while(b-a>1){const m=(a+b)>>1;if(good(m))a=m;else b=m}
  return{n:H.length-a,st:at(a)};
}

/* ---------- actions ---------- */
function play(S,m){CT.snap();step(S.st,m)}
function blockCheck(S){
  const st=S.st;
  if(left(st)&&!st.s.length&&!plays(st,S.p.loop).length)CT.blocked('Le talon est épuisé et aucune carte du bas des colonnes ne suit celle de la défausse. Annulez quelques coups ou recommencez la donne.');
}
function after(S){CT.render();CT.save();CT.check();if(!S.done)blockCheck(S)}
function down(S,e){
  const el=e.target.closest('[data-z]');if(!el||!CT.board.contains(el))return;
  const z=el.dataset.z,st=S.st;
  if(z==='S'){
    if(st.s.length){play(S,-1);after(S)}else{NO='S';CT.render()}
  }else if(z==='T'){
    const k=+el.dataset.k;
    if(canPlay(st,S.p.loop,k)){play(S,k);after(S)}else{NO='c'+top(st.t[k]);CT.render()}
  }
}

/* ---------- aide graduée ---------- */
const q=k=>`[data-q="${k}"]`;
const theC=c=>{const r=c%13;return(r===0?'l’':r===11?'la ':'le ')+`<b>${RN[r]} de ${SN[c/13|0]}</b>`};
const anR=r=>(r===11?'une ':'un ')+RN[r];
function explain(S){
  const st=S.st,loop=S.p.loop,P=plays(st,loop),r=!P.length&&!st.s.length?{lost:true}:look(S,st,500000,650);
  let m=r.m,pre='';
  if(m===undefined){
    const b=back(S),plus=b?` La dernière position sûrement gagnable est ${b.n} coup${b.n>1?'s':''} plus tôt.`:'';
    const again=b?S=>{CT.snap();S.st=b.st;return true}:null;
    if(r.lost)return{steps:[{text:`<b>Cette partie est perdue</b> : aucune suite de coups ne vide plus les colonnes, toutes ont été examinées.${plus||' Annulez des coups ou recommencez la donne.'}`}],apply:again,label:'Y revenir'};
    pre='<b>Aucune suite de coups gagnante trouvée</b> en un temps de recherche limité : la partie est peut-être perdue, ce n’est pas prouvé.';
    if(b)return{steps:[{text:pre+plus}],apply:again,label:'Y revenir'};
    m=P.length?P[0]:-1;pre+=' ';
  }
  const apply=S=>{play(S,m);blockCheck(S);return true};
  const w=top(st.w),want=range(13).filter(x=>follows(loop,w%13,x)).map(anR).join(' ou '),see=want?`La défausse montre ${theC(w)} : elle accepte ${want}.`:`La défausse montre ${theC(w)} : rien ne se pose sur un roi.`;
  if(m<0)return{steps:[
    {text:pre+see+(P.length?' Une carte convient, mais la poser maintenant n’est pas forcément le bon choix.':want?' Le bas des colonnes en offre-t-il ?':''),selZone:q('c'+w)},
    {text:P.length?'Gardez cette carte pour plus tard : touchez le talon pour découvrir la suivante.':'Aucune carte ne convient : touchez le talon pour découvrir la suivante.',selFocus:q('S')}
  ],apply,label:'Tirer'};
  /* longueur de la série que la suite gagnante enchaîne sans tirer */
  const map=known(S),v=clone(st);let n=0;
  for(let x=m;x!==undefined&&x>=0&&n<35;x=map.get(sig(v))){step(v,x);n++}
  const c=top(st.t[m]);
  return{steps:[
    {text:pre+see+(P.length>1?` ${P.length} colonnes en offrent : le choix compte.`:''),selZone:q('c'+w)},
    {text:`Regardez la <b>colonne ${m+1}</b>${n>1?` : en commençant par elle, ${n} cartes peuvent s’enchaîner sans tirer du talon`:''}.`,selZone:`[data-col="${m}"]`},
    {text:`Posez ${theC(c)} sur ${theC(w)}.`,selZone:q('c'+w),selFocus:q('c'+c)}
  ],apply};
}

/* ---------- dessin ---------- */
const cls=key=>NO&&NO===key?' no':'';
const pos=(x,y)=>`left:${Math.round(x)}px;top:${Math.round(y)}px`;
/* glissement depuis la place occupée au dessin précédent (ou depuis from) */
function slide(key,x,y,from){
  NOW.set(key,[x,y]);
  const o=OLD&&(OLD.get(key)||from);if(!o)return{c:'',s:''};
  const dx=Math.round(o[0]-x),dy=Math.round(o[1]-y);if(!dx&&!dy)return{c:'',s:''};
  return{c:' mo',s:`;--dx:${dx}px;--dy:${dy}px`};
}
function face(c,x,y,attr,key,an){
  const s=c/13|0,r=c%13;
  return `<div class="cd ${s&1?'rd':'nr'}${r>9?' fg':''}${an.c}${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}${an.s}"><span class="ix">${r===9?'<b class="dx">10</b>':`<b>${RK[r]}</b>`}<svg aria-hidden="true"><use href="#golf-${s}"/></svg></span>${r>9?`<svg class="co" aria-hidden="true"><use href="#golf-${r}"/></svg>`:''}<svg class="pp" aria-hidden="true"><use href="#golf-${s}"/></svg></div>`;
}
function render(S){
  const st=S.st,{cw,ch,g,pad,fu,gap,bw}=L,X=k=>pad+k*(cw+g);let h='';
  OLD=POS&&POS.S===S?POS.m:null;NOW=new Map();
  st.t.forEach((col,k)=>{
    if(!col.length){h+=`<div class="sl" data-z="E" data-col="${k}" data-q="T${k}" style="${pos(X(k),pad)}"></div>`;return}
    col.forEach((c,j)=>{const y=pad+j*fu;h+=face(c,X(k),y,`data-z="T" data-k="${k}" data-col="${k}"`,'c'+c,slide('c'+c,X(k),y,null))});
  });
  /* talon, puis défausse en éventail : la carte à suivre est la dernière, à droite */
  const y1=pad+4*fu+ch+gap,drawn=OLD&&OLD.get('#')[0]>st.s.length;
  if(st.s.length)h+=`<div class="cd dn${cls('S')}" data-z="S" data-q="S" style="${pos(pad,y1)}"><i class="nb">${st.s.length}</i></div>`;
  else h+=`<div class="sl${cls('S')}" data-z="S" data-q="S" style="${pos(pad,y1)}"></div>`;
  const n=st.w.length,from=Math.max(0,n-FAN),x0=pad+cw+3*g,ox=Math.min(Math.round(cw*.42),Math.floor((bw-pad-cw-x0)/(FAN-1)));
  for(let i=from;i<n;i++){
    const c=st.w[i],x=x0+(i-from)*ox,an=slide('c'+c,x,y1,drawn&&i===n-1?[pad,y1]:null);
    if(i===n-1)an.c+=' tp';
    h+=face(c,x,y1,'data-z="W"','c'+c,an);
  }
  NOW.set('#',[st.s.length,0]);
  CT.board.className='golf'+(S.done?' won':'');CT.board.innerHTML=h;
  POS={S,m:NOW};NO='';
  const r=left(st);
  CT.sub(`${CT.LL(spec,S.diff)} · ${r} carte${r>1?'s':''}`);
}
function fit(S,W,H){
  const g=W<420?4:7,pad=4;
  let cw=Math.floor((W-2*pad-6*g)/7);
  cw=Math.max(26,Math.min(cw,88,Math.floor((H-2*pad)/(1.4*4))));
  const ch=Math.round(cw*1.4),gap=Math.max(10,Math.round(ch*.36)),fu=Math.max(Math.round(ch*.32),Math.min(Math.round(ch*.6),Math.floor((H-2*pad-2*ch-gap)/4)));
  L={cw,ch,g,pad,fu,gap,bw:7*cw+6*g+2*pad};POS=null;
  CT.board.style.cssText=`width:${L.bw}px;height:${2*pad+2*ch+gap+4*fu}px;--cw:${cw}px;--ch:${ch}px`;
}

/* ---------- vignette ---------- */
const SP=['M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z','M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z','M12 2.4a4.6 4.6 0 0 0-4 6.9 4.6 4.6 0 1 0 2.7 7.7L9.6 22h4.8l-1.1-5a4.6 4.6 0 1 0 2.7-7.7 4.6 4.6 0 0 0-4-6.9z','M12 1.8 20 12l-8 10.2L4 12z'];
function vCard(x,y,rot,w,txt,s){
  const h=w*1.42,k=w*.025,f=v=>v.toFixed(2),col=s&1?'#cf2430':'#1d2024';
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${f(-w/2)}" y="${f(-h/2+2.5)}" width="${w}" height="${f(h)}" rx="4" fill="#000" fill-opacity=".32"/><rect x="${f(-w/2)}" y="${f(-h/2)}" width="${w}" height="${f(h)}" rx="4" fill="url(#v-golf-c)" stroke="#2a3a10" stroke-opacity=".35" stroke-width=".6"/><text x="${f(-w*.28)}" y="${f(-h/2+w*.38)}" font-size="${f(w*.38)}" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="${col}">${txt}</text><path transform="translate(${f(-12*k)} ${f(h*.12-12*k)}) scale(${f(k)})" d="${SP[s]}" fill="${col}"/></g>`;
}
const VIG=`<defs><linearGradient id="v-golf-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bfe3ef"/><stop offset="1" stop-color="#eaf6d8"/></linearGradient><linearGradient id="v-golf-h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fbf3f"/><stop offset="1" stop-color="#34591a"/></linearGradient><linearGradient id="v-golf-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffffb"/><stop offset="1" stop-color="#efe6d0"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-golf-b)"/><path d="M0 40C22 26 44 30 62 36s26 4 34 0v60H0z" fill="#a9cf62"/><path d="M0 52c26-14 60-10 96-2v46H0z" fill="url(#v-golf-h)"/><ellipse cx="76" cy="50" rx="9" ry="2.6" fill="#1d3209"/><path d="M76 50V12" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M77 12l-20 6.5L77 26z" fill="#e2483a"/>${vCard(24,62,-13,29,'6',1)}${vCard(44,62,0,29,'7',0)}${vCard(64,68,13,29,'8',3)}`;

const spec={
  name:'Golf',alias:'Un rang de plus ou de moins',fam:'cartes',ord:6,pal:'moss',noun:'partie',
  levels:[['boucle','Facile'],['classique','Classique']],
  rule:'Videz les sept colonnes en posant sur la défausse des cartes d’un rang de plus ou de moins.',
  rules:`<ul><li>Sept colonnes de cinq cartes, toutes visibles. Seule la carte du bas de chaque colonne peut être jouée.</li><li>Elle se pose sur la défausse si elle a un rang de plus ou de moins que la dernière carte posée, quelle que soit l’enseigne : un 6 accepte un 5 ou un 7.</li><li>Ordre des rangs : as (A), 2 à 10, valet (V), dame (D), roi (R).</li><li>Quand rien ne convient, ou pour préparer la suite, le talon donne une carte. Il en contient seize et ne se parcourt qu’une fois.</li><li>La partie est gagnée quand les colonnes sont vides.</li></ul><p>Touchez une colonne : sa carte du bas part sur la défausse si elle convient. Touchez le talon pour tirer. La défausse s’étale en éventail ; la carte à suivre est la dernière, à droite, entourée d’un liseré clair.</p><p>Niveaux : en Facile, l’as et le roi se suivent, la série peut donc tourner en boucle. En Classique, ils ne se suivent pas et rien ne se pose sur un roi : il faut tirer pour repartir. Chaque donne proposée est gagnable : une suite de coups complète a été vérifiée avant de vous la servir. L’indice suit une partie gagnante quand il en trouve une depuis votre position, et vous prévient quand la partie est perdue.</p>`,
  vignette:VIG,
  glyph:`<rect x="6" y="14" width="19" height="27" rx="3.2" fill="#fff" fill-opacity=".55" transform="rotate(-10 15.5 27.5)"/><rect x="14" y="14" width="19" height="27" rx="3.2" fill="#fff"/><path transform="translate(16.9 21) scale(.55)" d="${SP[3]}" fill="var(--field)"/><path d="M39 42V7" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M38.5 6.5L25 11.5l13.5 5z" fill="#fff"/>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(CSS);ct.sprite(SUITS)},
  gen,
  init:p=>({st:start(p)}),
  render,fit,down,explain,
  won:S=>!left(S.st)
};
(window.CTQ=window.CTQ||[]).push(['golf',spec]);
})();
