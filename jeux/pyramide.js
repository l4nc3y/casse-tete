/* Casse-tête : Pyramide (paires de treize). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..51 = enseigne×13 + (rang−1) ; enseignes 0 pique, 1 cœur, 2 trèfle, 3 carreau (impaire = rouge).
   État S.st : py[28] cartes de la pyramide, rangée par rangée (−1 = retirée), s talon (dessus = fin), w défausse (dessus = fin),
   ps = numéro du passage en cours, mv = coups joués. Place 28 = dessus de la défausse.
   Coup : −1 = tirer du talon, ou y remettre la défausse s'il est vide ; 0..28 = roi retiré à cette place ; a×100+b+100 = paire (a < b).
   p : deck, ps nombre de passages permis, sol = suite de coups gagnante trouvée à la création.
   Plateau : data-q (c<carte>, S talon, W défausse vide), data-z (P pyramide, S, W). */
(()=>{
let CT,NO='',SEL=null,POS=null,OLD=null,NOW=null,LN=null,L={cw:44,ch:62,g:4,pad:4,step:40,gap:14,bw:340,bh:400};
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const RN=['as','2','3','4','5','6','7','8','9','10','valet','dame','roi'];
const SN=['pique','cœur','trèfle','carreau'];
const SUITS=`<symbol id="pyramide-0" viewBox="0 0 24 24"><path d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z"/></symbol>
<symbol id="pyramide-1" viewBox="0 0 24 24"><path d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z"/></symbol>
<symbol id="pyramide-2" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.6"/><circle cx="6.9" cy="14.2" r="4.6"/><circle cx="17.1" cy="14.2" r="4.6"/><circle cx="12" cy="12.4" r="2.8"/><path d="M12 12l-2.4 10h4.8z"/></symbol>
<symbol id="pyramide-3" viewBox="0 0 24 24"><path d="M12 1.8 20 12l-8 10.2L4 12z"/></symbol>
<symbol id="pyramide-10" viewBox="0 0 48 40"><path d="M9 27c0-9 6-15 15-15s15 6 15 15z" fill="currentColor"/><path d="M12 25c1-6 5-10 11-10" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="6" y="26" width="36" height="6.5" rx="3.2" fill="#dca535"/><path d="M33 16C34 7 40 3 45 3c0 7-4 13-11 15z" fill="#dca535"/><path d="M34 17c2-6 5-10 9-12" stroke="#8a5a0c" stroke-width="1.2" fill="none"/></symbol>
<symbol id="pyramide-11" viewBox="0 0 48 40"><path d="M5 31C6 20 13 13 24 13s18 7 19 18l-6 1c-1-8-6-12-13-12s-12 4-13 12z" fill="#dca535"/><path d="M24 2l3.5 6.5L24 15l-3.5-6.5z" fill="currentColor"/><circle cx="12" cy="17" r="3.2" fill="currentColor"/><circle cx="36" cy="17" r="3.2" fill="currentColor"/><circle cx="6.5" cy="27" r="2.3" fill="currentColor"/><circle cx="41.5" cy="27" r="2.3" fill="currentColor"/><circle cx="24" cy="26" r="3" fill="currentColor"/></symbol>
<symbol id="pyramide-12" viewBox="0 0 48 40"><path d="M6 10l9 8 9-14 9 14 9-8-4 20H10z" fill="#dca535"/><path d="M6 10l9 8 9-14v26H10z" fill="#f4cd6c"/><rect x="10" y="30.5" width="28" height="5" rx="1.5" fill="currentColor"/><circle cx="6" cy="9" r="2.6" fill="currentColor"/><circle cx="42" cy="9" r="2.6" fill="currentColor"/><circle cx="24" cy="4" r="3" fill="currentColor"/><circle cx="24" cy="23" r="3" fill="currentColor"/></symbol>`;
const CSS=`#app.gm-pyramide{color-scheme:dark;--sl:26%;--sc1:#85601f;--sc2:#2e1d07;--sx:var(--tx-feutre),radial-gradient(120% 80% at 50% 35%,transparent 45%,rgba(0,0,0,.35))}
.pyramide{position:relative}
.pyramide .cd,.pyramide .sl{position:absolute;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw)*.12)}
.pyramide .cd{background:linear-gradient(155deg,#fffffb,#f6f1e2 70%,#e9e1cc);color:#1d2024;overflow:hidden;box-shadow:0 0 0 .8px rgba(20,25,20,.5),0 2px 5px rgba(0,0,0,.38)}
.pyramide .rd{color:#c8202b}
.pyramide .lk{background:linear-gradient(155deg,#d3cbb6,#bdb39a)}
.pyramide .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.05);display:flex;align-items:center;gap:calc(var(--cw)*.02);font:600 calc(var(--cw)*.34)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.pyramide .ix b{font-weight:600}
.pyramide .ix .dx{font-size:.86em;letter-spacing:-.1em;margin-right:.08em}
.pyramide .ix svg{width:calc(var(--cw)*.25);height:calc(var(--cw)*.25);fill:currentColor;flex:none}
.pyramide .pp{position:absolute;left:calc(var(--cw)*.2);top:calc(var(--ch)*.4);width:calc(var(--cw)*.6);height:calc(var(--cw)*.6);fill:currentColor;pointer-events:none}
.pyramide .fg .pp{left:calc(var(--cw)*.35);top:auto;bottom:calc(var(--cw)*.1);width:calc(var(--cw)*.3);height:calc(var(--cw)*.3)}
.pyramide .fg .co{position:absolute;left:14%;width:72%;top:33%;height:calc(var(--cw)*.6);pointer-events:none}
.pyramide .fg::after{content:"";position:absolute;left:9%;right:9%;top:31%;bottom:4%;border:1.2px solid #c69a3a;border-radius:calc(var(--cw)*.07);background:linear-gradient(160deg,rgba(255,214,110,.32),rgba(214,150,40,.12));pointer-events:none}
.pyramide .dn{background:radial-gradient(circle at 50% 50%,rgba(255,224,150,.95) 0 9%,transparent 10%),repeating-linear-gradient(45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),repeating-linear-gradient(-45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),linear-gradient(160deg,#a32a3c,#5e1020);box-shadow:inset 0 0 0 calc(var(--cw)*.055) #fbf6e6,inset 0 0 0 calc(var(--cw)*.055 + 1.5px) #c69a3a,0 0 0 .8px rgba(0,0,0,.5),0 2px 5px rgba(0,0,0,.38)}
.pyramide .nb{position:absolute;right:calc(var(--cw)*.1);bottom:calc(var(--cw)*.1);padding:calc(var(--cw)*.05) calc(var(--cw)*.09);border-radius:99px;background:rgba(40,5,12,.82);font:700 calc(var(--cw)*.26)/1 Outfit,system-ui,sans-serif;font-style:normal;color:#ffe3a3;pointer-events:none}
.pyramide .sl{background:rgba(0,0,0,.16);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.24),inset 0 3px 8px rgba(0,0,0,.25);display:grid;place-items:center;color:rgba(255,255,255,.5)}
.pyramide .sl svg.ic{width:44%;height:44%;pointer-events:none}
.pyramide .cd.sel{box-shadow:0 0 0 3px #ffc93d,0 6px 12px rgba(0,0,0,.5);transform:translateY(-5px)}
#board.pyramide .cd.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 24%,transparent),0 0 0 1px rgba(0,0,0,.3)!important}
#board.pyramide .cd.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),0 0 0 2.5px var(--hint)!important}
.pyramide .no{animation:pyramideno .32s ease}
.pyramide .mo{animation:pyramidemo .22s ease-out}
.pyramide .go{animation:pyramidego .34s ease-in both;pointer-events:none}
@keyframes pyramideno{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes pyramidemo{0%{transform:translate(var(--dx),var(--dy));z-index:5}100%{transform:none;z-index:5}}
@keyframes pyramidego{30%{transform:scale(1.12);opacity:1}100%{transform:scale(.5) translateY(-30px);opacity:0}}
@media(prefers-reduced-motion:reduce){.pyramide .no,.pyramide .mo{animation:none}.pyramide .go{display:none}}`;

/* ---------- géométrie : la carte i (rangée ROW[i]) est couverte par les cartes i+ROW+1 et i+ROW+2 ---------- */
const ROW=[],COL=[];
for(let r=0;r<7;r++)for(let k=0;k<=r;k++){ROW.push(r);COL.push(k)}
const COV=range(28).map(i=>i>20?0:(1<<(i+ROW[i]+1))|(1<<(i+ROW[i]+2)));
const UNDER=new Array(28).fill(0); /* toutes les cartes à retirer avant la carte i */
for(let i=20;i>=0;i--)UNDER[i]=COV[i]|UNDER[i+ROW[i]+1]|UNDER[i+ROW[i]+2];
const FULL=(1<<28)-1;

/* ---------- règles ---------- */
const top=a=>a[a.length-1];
const val=c=>c%13+1;
const pairOf=(a,b)=>a<b?a*100+b+100:b*100+a+100;
const placesOf=m=>m<100?[m]:[(m/100|0)-1,m%100];
const cardAt=(st,a)=>a===28?(st.w.length?top(st.w):-1):st.py[a];
const free=(st,i)=>st.py[i]>=0&&(i>20||(st.py[i+ROW[i]+1]<0&&st.py[i+ROW[i]+2]<0));
const openP=st=>{const o=range(28).filter(i=>free(st,i));if(st.w.length)o.push(28);return o};
const canDraw=(st,ps)=>st.s.length>0||(st.w.length>0&&st.ps<ps);
const left=st=>st.py.reduce((a,c)=>a+(c>=0?1:0),0);
function removals(st){
  const P=openP(st),o=[];
  P.forEach((a,x)=>{
    const v=val(cardAt(st,a));if(v===13){o.push(a);return}
    for(let y=x+1;y<P.length;y++)if(v+val(cardAt(st,P[y]))===13)o.push(pairOf(a,P[y]));
  });
  return o;
}
function step(st,m){
  if(m<0){if(st.s.length)st.w.push(st.s.pop());else{st.s=st.w.reverse();st.w=[];st.ps++}}
  else for(const a of placesOf(m)){if(a===28)st.w.pop();else st.py[a]=-1}
  st.mv++;
}
const start=p=>({py:p.deck.slice(0,28),s:p.deck.slice(28),w:[],ps:1,mv:0});
const clone=st=>JSON.parse(JSON.stringify(st));

/* ---------- recherche complète, bornée ----------
   Position : cartes restantes de la pyramide, cartes retirées du talon, avancement du talon, retours restants. Un roi libre est retiré
   aussitôt (il ne sert à rien d'autre). Une carte dont tous les partenaires sont partis ou bloqués sous elle condamne la position.
   Résultat : {line} suite gagnante ; {line:null,lost:true} perdue, preuve faite ; {line:null,lost:false} borne atteinte. */
function solve(st,passes,cap,ms){
  const Q=st.w.concat(st.s.slice().reverse()),n=Q.length,V=st.py.map(c=>c<0?0:val(c)),W=Q.map(val),pm=[],sm=[];let mask0=0;
  for(let i=0;i<28;i++){
    let a=0,b=0;if(V[i])mask0|=1<<i;
    if(V[i]&&V[i]<13){
      for(let j=0;j<28;j++)if(V[j]&&V[i]+V[j]===13&&!(UNDER[i]>>j&1)&&!(UNDER[j]>>i&1))a|=1<<j;
      for(let j=0;j<n;j++)if(V[i]+W[j]===13)b|=1<<j;
    }
    pm.push(a);sm.push(b);
  }
  let bz=12;while((1<<bz)<cap*2)bz++;
  const M=(1<<bz)-1,A=new Int32Array(M+1),B=new Int32Array(M+1),line=[],t1=Date.now()+ms;let cnt=0,over=false;
  const go=(mask,rm,ptr,rec)=>{
    if(!mask)return true;
    if(over)return false;
    let t=ptr-1;while(t>=0&&(rm>>t&1))t--;
    ptr=t+1;
    const a=mask|(rec<<28),b=rm|(ptr<<24);
    let h=Math.imul(a,0x9E3779B1)^Math.imul(b,0x85EBCA6B);h=(h^(h>>>15))&M;
    while(A[h]){if(A[h]===a&&B[h]===b)return false;h=(h+1)&M}
    if(++cnt>cap||(!(cnt&1023)&&Date.now()>t1)){over=true;return false}
    A[h]=a;B[h]=b;
    const F=[];let king=-1;
    for(let i=0;i<28;i++){
      if(!(mask>>i&1))continue;
      if(V[i]<13&&!(mask&pm[i])&&!(sm[i]&~rm))return false;
      if(!(mask&COV[i])){F.push(i);if(V[i]===13)king=i}
    }
    const play=(m,k2,r2,p2,c2)=>{line.push(m);if(go(k2,r2,p2,c2))return true;line.pop();return false};
    if(king>=0)return play(king,mask&~(1<<king),rm,ptr,rec);
    if(t>=0&&W[t]===13)return play(28,mask,rm|(1<<t),ptr,rec);
    for(let x=0;x<F.length;x++)for(let y=x+1;y<F.length;y++)
      if(V[F[x]]+V[F[y]]===13&&play(pairOf(F[x],F[y]),mask&~(1<<F[x])&~(1<<F[y]),rm,ptr,rec))return true;
    if(t>=0)for(const i of F)if(V[i]+W[t]===13&&play(pairOf(i,28),mask&~(1<<i),rm|(1<<t),ptr,rec))return true;
    let p=ptr;while(p<n&&(rm>>p&1))p++;
    if(p<n)return play(-1,mask,rm,p+1,rec);
    if(rec>0&&ptr>0)return play(-1,mask,rm,0,rec-1);
    return false;
  };
  const ok=go(mask0,0,st.w.length,passes-st.ps);
  return ok?{line,lost:false}:{line:null,lost:!over};
}
/* rejoue la suite de coups avec les règles du jeu : la pyramide doit finir vide */
function wins(st,passes,sol){
  const w=clone(st);
  for(const m of sol){
    if(m<0){if(!canDraw(w,passes))return false}
    else if(!removals(w).includes(m))return false;
    step(w,m);
  }
  return !left(w);
}

/* ---------- donnes ---------- */
/* secours : une partie jouée à blanc, sur des places sans carte, fixe l'ordre des retraits ; les paires de treize y sont ensuite distribuées.
   Elle n'emploie qu'un passage du talon : la donne convient à tous les niveaux. */
function build(passes){
  let mask=FULL,ptr=0,rm=0,kings=4;const g1=[],g2=[],line=[];
  for(let k=0;k<400&&mask;k++){
    const F=range(28).filter(i=>(mask>>i&1)&&!(mask&COV[i]));let t=ptr-1;while(t>=0&&(rm>>t&1))t--;
    const C=t>=0?F.concat(28):F;
    if(ptr<24&&(Math.random()<.45||(C.length<2&&!kings))){ptr++;line.push(-1);continue}
    if(C.length<2||(kings&&Math.random()<.12)){
      if(!kings)return null;
      const i=F[Math.random()*F.length|0];kings--;g1.push(i);line.push(i);mask&=~(1<<i);continue;
    }
    const [a,b]=shuffle(C.slice()).slice(0,2).sort((x,y)=>x-y);
    g2.push([a,b===28?28+t:b]);line.push(pairOf(a,b));mask&=~(1<<a);
    if(b===28)rm|=1<<t;else mask&=~(1<<b);
  }
  if(mask||g2.length>24)return null;
  const P=[],K=shuffle([12,25,38,51]),at=new Array(52).fill(-1);
  for(let v=1;v<7;v++){const x=shuffle(range(4)),y=shuffle(range(4));for(let i=0;i<4;i++)P.push(shuffle([x[i]*13+v-1,y[i]*13+12-v]))}
  shuffle(P);
  g2.forEach(([a,b],i)=>{at[a]=P[i][0];at[b]=P[i][1]});
  g1.forEach((a,i)=>{at[a]=K[i]});
  const rest=shuffle(P.slice(g2.length).flat().concat(K.slice(g1.length)));
  for(let i=0;i<52;i++)if(at[i]<0)at[i]=rest.pop();
  return{deck:at.slice(0,28).concat(at.slice(28).reverse()),ps:passes,sol:line};
}
function gen(d){
  const ps=d==='p1'?1:d==='p2'?2:3,t0=Date.now();
  for(let k=0;k<400&&Date.now()-t0<1000;k++){
    const p={deck:shuffle(range(52)),ps,sol:null},st=start(p),r=solve(st,ps,30000,300);
    if(r.line&&wins(st,ps,r.line)){p.sol=r.line;return p}
  }
  for(let k=0;k<200;k++){const p=build(ps);if(p&&wins(start(p),ps,p.sol))return p}
  return null;
}

/* ---------- ligne gagnante suivie par l'aide : position → coup ---------- */
const sig=st=>st.py.map(c=>c<0?0:1).join('')+'/'+st.w.join()+'/'+st.s.join()+'/'+st.ps;
function known(S){
  if(!LN||LN.p!==S.p){LN={p:S.p,map:new Map()};if(S.p.sol)learn(start(S.p),S.p.sol)}
  return LN.map;
}
function learn(st,sol){const w=clone(st);for(const m of sol){LN.map.set(sig(w),m);step(w,m)}}
/* {m} coup gagnant ; {lost:true} partie perdue, preuve faite ; {} recherche inachevée */
function look(S,st,cap,ms){
  const map=known(S),k=sig(st);if(map.has(k))return{m:map.get(k)};
  const r=solve(st,S.p.ps,cap,ms);
  if(r.line&&wins(st,S.p.ps,r.line)){learn(st,r.line);return{m:map.get(k)}}
  return{lost:r.lost};
}
/* dernière position encore gagnable de l'historique : une position gagnable n'a que des positions gagnables avant elle, d'où la dichotomie */
function back(S){
  const H=S.hist,at=i=>JSON.parse(H[i].snap).st,good=i=>look(S,at(i),20000,60).m!==undefined;
  if(!H.length||!good(0))return null;
  let a=0,b=H.length;while(b-a>1){const m=(a+b)>>1;if(good(m))a=m;else b=m}
  return{n:H.length-a,st:at(a)};
}

/* ---------- actions ---------- */
function play(S,m){CT.snap();step(S.st,m);SEL=null}
function blockCheck(S){
  const st=S.st;
  if(left(st)&&!canDraw(st,S.p.ps)&&!removals(st).length)CT.blocked('Le talon est épuisé et aucune paire de cartes libres ne fait treize. Annulez quelques coups ou recommencez la donne.');
}
function after(S){CT.render();CT.save();CT.check();if(!S.done)blockCheck(S)}
const selOf=S=>SEL&&SEL.S===S&&SEL.mv===S.st.mv?SEL.a:-1;
function down(S,e){
  const el=e.target.closest('[data-z]');if(!el||!CT.board.contains(el))return;
  const z=el.dataset.z,st=S.st;
  if(z==='S'){
    if(canDraw(st,S.p.ps)){play(S,-1);after(S)}else{NO='S';CT.render()}
    return;
  }
  const a=z==='W'?28:+el.dataset.k,c=cardAt(st,a),s=selOf(S);
  if(!(c>=0)||(a<28&&!free(st,a))){SEL=null;NO=el.dataset.q||'';CT.render();return}
  if(val(c)===13){play(S,a);after(S);return}
  if(s>=0&&s!==a&&val(cardAt(st,s))+val(c)===13){play(S,pairOf(s,a));after(S);return}
  SEL=s===a?null:{S,a,mv:st.mv};CT.render();
}

/* ---------- aide graduée ---------- */
const q=k=>`[data-q="${k}"]`;
const theC=c=>{const r=c%13;return(r===0?'l’':r===11?'la ':'le ')+`<b>${RN[r]} de ${SN[c/13|0]}</b>`};
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
function explain(S){
  const st=S.st,ps=S.p.ps,R=removals(st),draw=canDraw(st,ps),r=!R.length&&!draw?{lost:true}:look(S,st,250000,600);
  let m=r.m,pre='';
  if(m===undefined){
    const b=back(S),plus=b?` La dernière position sûrement gagnable est ${b.n} coup${b.n>1?'s':''} plus tôt.`:'';
    const again=b?S=>{CT.snap();S.st=b.st;SEL=null;return true}:null;
    if(r.lost)return{steps:[{text:`<b>Cette partie est perdue</b> : toutes les suites de coups ont été examinées, aucune ne vide la pyramide.${plus||' Annulez des coups ou recommencez la donne.'}`}],apply:again,label:'Y revenir'};
    pre='<b>Aucune suite de coups gagnante trouvée</b> en un temps de recherche limité : la partie est peut-être perdue, ce n’est pas prouvé.';
    if(b)return{steps:[{text:pre+plus}],apply:again,label:'Y revenir'};
    m=R.length?R[0]:-1;pre+=' ';
  }
  const apply=S=>{play(S,m);blockCheck(S);return true};
  if(m<0){
    const recy=!st.s.length;
    return{steps:[
      {text:pre+(R.length?'Une paire est possible, mais elle peut attendre : une carte du talon doit d’abord passer sur la défausse.':'Aucune paire de cartes libres ne fait treize pour l’instant.'),selZone:'[data-z="P"]:not(.lk),[data-z="W"]'},
      {text:recy?`Le talon est vide : touchez-le pour y remettre la défausse et commencer le passage ${st.ps+1} sur ${ps}.`:'Touchez le talon pour découvrir la carte suivante.',selFocus:q('S')}
    ],apply,label:recy?'Remettre la défausse':'Tirer'};
  }
  const P=placesOf(m),C=P.map(a=>cardAt(st,a)),w=P.includes(28);
  if(P.length<2)return{steps:[
    {text:pre+'Une carte libre vaut treize à elle seule.',selZone:'[data-z="P"]:not(.lk),[data-z="W"]'},
    {text:`Touchez ${theC(C[0])}${w?', sur la défausse':''} : un roi se retire sans partenaire.`,selFocus:q('c'+C[0])}
  ],apply};
  const many=R.length>1?` ${R.length} retraits sont possibles : le choix compte.`:'';
  return{steps:[
    {text:pre+(w?'La carte du dessus de la défausse fait treize avec une carte libre de la pyramide.':'Deux cartes libres de la pyramide font treize ensemble.')+many,selZone:w?'[data-z="W"]':'[data-z="P"]:not(.lk)'},
    {text:`${cap1(theC(C[0]))} vaut ${val(C[0])} : il lui faut un partenaire de valeur ${13-val(C[0])}${val(C[0])<3?` (${RN[12-val(C[0])]})`:''}.`,selFocus:q('c'+C[0])},
    {text:`Retirez ${theC(C[0])} et ${theC(C[1])}${w?', sur la défausse':''} : ${val(C[0])} + ${val(C[1])} = 13.`,selFocus:q('c'+C[0])+','+q('c'+C[1])}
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
  return `<div class="cd ${s&1?'rd':'nr'}${r>9?' fg':''}${an.c}${key?cls(key):''}" ${attr}${key?` data-q="${key}"`:''} style="${pos(x,y)}${an.s}"><span class="ix">${r===9?'<b class="dx">10</b>':`<b>${RK[r]}</b>`}<svg aria-hidden="true"><use href="#pyramide-${s}"/></svg></span>${r>9?`<svg class="co" aria-hidden="true"><use href="#pyramide-${r}"/></svg>`:''}<svg class="pp" aria-hidden="true"><use href="#pyramide-${s}"/></svg></div>`;
}
function render(S){
  const st=S.st,{cw,ch,g,pad,step:sy,gap,bw}=L,sel=selOf(S);let h='';
  OLD=POS&&POS.S===S?POS.m:null;NOW=new Map();
  /* pyramide */
  for(let i=0;i<28;i++){
    const c=st.py[i];if(c<0)continue;
    const x=bw/2-cw/2+(COL[i]-ROW[i]/2)*(cw+g),y=pad+ROW[i]*sy,an=slide('c'+c,x,y,null);
    if(!free(st,i))an.c+=' lk';else if(sel===i)an.c+=' sel';
    h+=face(c,x,y,`data-z="P" data-k="${i}"`,'c'+c,an);
  }
  /* talon et défausse */
  const y1=pad+6*sy+ch+gap,xs=bw/2-cw-2*g,xw=bw/2+2*g,nw=st.w.length;
  if(st.s.length)h+=`<div class="cd dn${cls('S')}" data-z="S" data-q="S" style="${pos(xs,y1)}"><i class="nb">${st.s.length}</i></div>`;
  else h+=`<div class="sl${cls('S')}" data-z="S" data-q="S" style="${pos(xs,y1)}">${nw&&st.ps<S.p.ps?CT.ic('u-restart'):''}</div>`;
  if(!nw)h+=`<div class="sl${cls('W')}" data-z="W" data-q="W" style="${pos(xw,y1)}"></div>`;
  for(let i=Math.max(0,nw-2);i<nw;i++){
    const c=st.w[i],an=slide('c'+c,xw,y1,i===nw-1&&OLD&&OLD.get('#')[0]>st.s.length?[xs,y1]:null);
    if(i===nw-1&&sel===28)an.c+=' sel';
    h+=face(c,xw,y1,'data-z="W"','c'+c,an);
  }
  NOW.set('#',[st.s.length,0]);
  /* cartes retirées à l'instant : elles s'effacent */
  if(OLD){
    const here=new Set([...st.py,...st.w,...st.s]);
    for(const [k,o] of OLD)if(k!=='#'&&!here.has(+k.slice(1)))h+=face(+k.slice(1),o[0],o[1],'aria-hidden="true"','',{c:' go',s:''});
  }
  CT.board.className='pyramide'+(S.done?' won':'');CT.board.innerHTML=h;
  POS={S,m:NOW};NO='';
  const n=left(st);
  CT.sub(`Passage ${st.ps}/${S.p.ps} · ${n} carte${n>1?'s':''}`);
}
function fit(S,W,H){
  const g=W<420?4:7,pad=6;
  let cw=Math.floor((W-2*pad-6*g)/7);
  cw=Math.max(26,Math.min(cw,88,Math.floor((H-2*pad)/(1.4*5.3))));
  const ch=Math.round(cw*1.4),gap=Math.max(8,Math.round(ch*.22)),step=Math.max(Math.round(ch*.42),Math.min(Math.round(ch*.7),Math.floor((H-2*pad-2*ch-gap)/6)));
  L={cw,ch,g,pad,step,gap,bw:7*cw+6*g+2*pad,bh:2*pad+2*ch+gap+6*step};POS=null;
  CT.board.style.cssText=`width:${L.bw}px;height:${L.bh}px;--cw:${cw}px;--ch:${ch}px`;
}

/* ---------- vignette ---------- */
const SP=['M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z','M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z','M12 2.4a4.6 4.6 0 0 0-4 6.9 4.6 4.6 0 1 0 2.7 7.7L9.6 22h4.8l-1.1-5a4.6 4.6 0 1 0 2.7-7.7 4.6 4.6 0 0 0-4-6.9z','M12 1.8 20 12l-8 10.2L4 12z'];
function vCard(x,y,w,txt,s){
  const h=w*1.42,k=w*.024,f=v=>v.toFixed(2),col=s&1?'#cf2430':'#1d2024';
  return `<g transform="translate(${x} ${y})"><rect x="${f(-w/2)}" y="${f(-h/2+2)}" width="${w}" height="${f(h)}" rx="3" fill="#000" fill-opacity=".35"/><rect x="${f(-w/2)}" y="${f(-h/2)}" width="${w}" height="${f(h)}" rx="3" fill="url(#v-pyramide-c)" stroke="#4a3208" stroke-opacity=".4" stroke-width=".6"/><text x="${f(-w*.24)}" y="${f(-h/2+w*.42)}" font-size="${f(w*.42)}" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="${col}">${txt}</text><path transform="translate(${f(-12*k)} ${f(h*.16-12*k)}) scale(${f(k)})" d="${SP[s]}" fill="${col}"/></g>`;
}
const VIG=`<defs><linearGradient id="v-pyramide-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e9a63a"/><stop offset=".62" stop-color="#b46d1a"/><stop offset="1" stop-color="#4a2c08"/></linearGradient><linearGradient id="v-pyramide-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffffb"/><stop offset="1" stop-color="#efe6d0"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-pyramide-b)"/><circle cx="76" cy="19" r="9" fill="#ffe9a8"/><circle cx="76" cy="19" r="14" fill="#ffe9a8" fill-opacity=".25"/><path d="M48 6L104 84H-8z" fill="#6b3f0c" fill-opacity=".38"/><path d="M48 6L104 84H62z" fill="#3a2005" fill-opacity=".3"/>${vCard(48,28,22,'R',1)}${vCard(36,46,22,'9',0)}${vCard(60,46,22,'4',3)}${vCard(24,66,22,'6',3)}${vCard(48,66,22,'D',2)}${vCard(72,66,22,'7',0)}`;

const spec={
  name:'Pyramide',alias:'Paires de treize',fam:'cartes',ord:5,pal:'ochre',noun:'partie',
  levels:[['p3','3 passages'],['p2','2 passages'],['p1','1 passage']],
  rule:'Retirez par paires les cartes libres dont la somme fait treize, jusqu’à vider la pyramide.',
  rules:`<ul><li>Vingt-huit cartes forment une pyramide de sept rangées. Une carte est libre quand les deux cartes posées sur elle sont parties ; les cartes couvertes sont plus sombres.</li><li>On retire deux cartes libres dont la somme fait 13 : as et dame, 2 et valet, 3 et 10, 4 et 9, 5 et 8, 6 et 7. L’as (A) vaut 1, le valet (V) 11, la dame (D) 12.</li><li>Le roi (R) vaut 13 : il se retire seul.</li><li>La carte du dessus de la défausse est libre aussi : elle forme une paire avec une carte de la pyramide.</li><li>Le talon donne une carte à la fois. Quand il est vide, la défausse y retourne, tant qu’il reste un passage.</li><li>La partie est gagnée quand la pyramide est vide, même s’il reste des cartes au talon.</li></ul><p>Touchez une carte libre pour la choisir, puis sa partenaire : la paire s’en va. Un roi part dès qu’on le touche. Touchez une carte choisie pour y renoncer, et le talon pour tirer ou pour y remettre la défausse.</p><p>Niveaux : le talon se parcourt trois fois, deux fois ou une seule. Chaque donne proposée est gagnable : une suite de coups complète a été vérifiée avant de vous la servir. L’indice suit une partie gagnante quand il en trouve une depuis votre position, et vous prévient quand la partie est perdue.</p>`,
  vignette:VIG,
  glyph:`<g fill="#fff"><rect x="18" y="5" width="12" height="16" rx="2.4"/><rect x="11" y="15" width="12" height="16" rx="2.4" fill-opacity=".8"/><rect x="25" y="15" width="12" height="16" rx="2.4" fill-opacity=".8"/></g><g fill="#fff" stroke="var(--field)" stroke-width="1.6"><rect x="4" y="26" width="12.5" height="17" rx="2.6"/><rect x="17.7" y="26" width="12.5" height="17" rx="2.6"/><rect x="31.5" y="26" width="12.5" height="17" rx="2.6"/></g><path d="M24 30l3 4.5-3 4.5-3-4.5z" fill="var(--field)"/>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(CSS);ct.sprite(SUITS)},
  gen,
  init:p=>{SEL=null;return{st:start(p)}},
  render,fit,down,explain,
  won:S=>!left(S.st)
};
(window.CTQ=window.CTQ||[]).push(['pyramide',spec]);
})();
