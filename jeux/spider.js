/* Casse-tête : Spider (deux jeux, dix colonnes). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..103 = paquet×13 + (rang−1), huit paquets ; enseigne = paquet modulo le nombre d'enseignes du niveau
   (0 pique, 1 cœur, 2 trèfle, 3 carreau ; impaire = rouge).
   État S.st : ns nombre d'enseignes, s talon (dessus = fin), t[10] colonnes (bas → haut), d[10] = nombre de cartes cachées au bas de
   chaque colonne, f[enseigne] = suites complètes retirées, mv = coups joués.
   Coup : −1 = distribuer ; sinon colonne×1000 + rang dans la colonne×10 + colonne d'arrivée.
   p.sol : partie gagnante trouvée à la création (suite de coups), ou null si la donne n'a pas pu être vérifiée.
   Plateau : data-q (c<carte>, d<carte> cachée, S talon, F<place>, T<colonne vide>), data-z (S, F, T, D, E), data-col dans les colonnes. */
(()=>{
let CT,NO=[],POS=null,OLD=null,NOW=null,RE=null,LN=null,L={cw:31,ch:43,g:2,pad:3,bh:400};
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const RN=['as','2','3','4','5','6','7','8','9','10','valet','dame','roi'];
const SN=['pique','cœur','trèfle','carreau'];
const SUITS=`<symbol id="spider-0" viewBox="0 0 24 24"><path d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z"/></symbol>
<symbol id="spider-1" viewBox="0 0 24 24"><path d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z"/></symbol>
<symbol id="spider-2" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.6"/><circle cx="6.9" cy="14.2" r="4.6"/><circle cx="17.1" cy="14.2" r="4.6"/><circle cx="12" cy="12.4" r="2.8"/><path d="M12 12l-2.4 10h4.8z"/></symbol>
<symbol id="spider-3" viewBox="0 0 24 24"><path d="M12 1.8 20 12l-8 10.2L4 12z"/></symbol>
<symbol id="spider-10" viewBox="0 0 48 40"><path d="M9 27c0-9 6-15 15-15s15 6 15 15z" fill="currentColor"/><path d="M12 25c1-6 5-10 11-10" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="6" y="26" width="36" height="6.5" rx="3.2" fill="#dca535"/><path d="M33 16C34 7 40 3 45 3c0 7-4 13-11 15z" fill="#dca535"/><path d="M34 17c2-6 5-10 9-12" stroke="#8a5a0c" stroke-width="1.2" fill="none"/></symbol>
<symbol id="spider-11" viewBox="0 0 48 40"><path d="M5 31C6 20 13 13 24 13s18 7 19 18l-6 1c-1-8-6-12-13-12s-12 4-13 12z" fill="#dca535"/><path d="M24 2l3.5 6.5L24 15l-3.5-6.5z" fill="currentColor"/><circle cx="12" cy="17" r="3.2" fill="currentColor"/><circle cx="36" cy="17" r="3.2" fill="currentColor"/><circle cx="6.5" cy="27" r="2.3" fill="currentColor"/><circle cx="41.5" cy="27" r="2.3" fill="currentColor"/><circle cx="24" cy="26" r="3" fill="currentColor"/></symbol>
<symbol id="spider-12" viewBox="0 0 48 40"><path d="M6 10l9 8 9-14 9 14 9-8-4 20H10z" fill="#dca535"/><path d="M6 10l9 8 9-14v26H10z" fill="#f4cd6c"/><rect x="10" y="30.5" width="28" height="5" rx="1.5" fill="currentColor"/><circle cx="6" cy="9" r="2.6" fill="currentColor"/><circle cx="42" cy="9" r="2.6" fill="currentColor"/><circle cx="24" cy="4" r="3" fill="currentColor"/><circle cx="24" cy="23" r="3" fill="currentColor"/></symbol>`;
const CSS=`#app.gm-spider{color-scheme:dark;--sl:26%;--sc1:#5f3474;--sc2:#1f0f2b;--sx:var(--tx-feutre),radial-gradient(120% 80% at 50% 35%,transparent 45%,rgba(0,0,0,.35))}
.spider{position:relative}
.spider .cd,.spider .sl{position:absolute;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw)*.12)}
.spider .cd{background:linear-gradient(155deg,#fffffb,#f6f1e2 70%,#e9e1cc);color:#1d2024;overflow:hidden;box-shadow:0 0 0 .8px rgba(20,25,20,.5),0 2px 5px rgba(0,0,0,.38)}
.spider .rd{color:#c8202b}
.spider .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.04);display:flex;align-items:center;gap:calc(var(--cw)*.03);font:600 calc(var(--cw)*.42)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.spider .ix b{font-weight:600}
.spider .ix .dx{font-size:.88em;letter-spacing:-.1em;margin-right:.08em}
.spider .ix svg{width:calc(var(--cw)*.33);height:calc(var(--cw)*.33);fill:currentColor;flex:none}
.spider .pp{position:absolute;left:calc(var(--cw)*.21);top:calc(var(--ch)*.43);width:calc(var(--cw)*.58);height:calc(var(--cw)*.58);fill:currentColor;pointer-events:none}
.spider .fg .pp{left:calc(var(--cw)*.35);top:auto;bottom:calc(var(--cw)*.08);width:calc(var(--cw)*.3);height:calc(var(--cw)*.3)}
.spider .fg .co{position:absolute;left:14%;width:72%;top:36%;height:calc(var(--cw)*.56);pointer-events:none}
.spider .fg::after{content:"";position:absolute;left:8%;right:8%;top:35%;bottom:4%;border:1px solid #c69a3a;border-radius:calc(var(--cw)*.07);background:linear-gradient(160deg,rgba(255,214,110,.32),rgba(214,150,40,.12));pointer-events:none}
.spider .dn{background:radial-gradient(circle at 50% 50%,rgba(255,224,150,.95) 0 9%,transparent 10%),repeating-linear-gradient(45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),repeating-linear-gradient(-45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),linear-gradient(160deg,#a32a3c,#5e1020);box-shadow:inset 0 0 0 calc(var(--cw)*.055) #fbf6e6,inset 0 0 0 calc(var(--cw)*.055 + 1.2px) #c69a3a,0 0 0 .8px rgba(0,0,0,.5),0 2px 5px rgba(0,0,0,.38)}
.spider .nb{position:absolute;right:calc(var(--cw)*.1);bottom:calc(var(--cw)*.1);padding:calc(var(--cw)*.06) calc(var(--cw)*.11);border-radius:99px;background:rgba(40,5,12,.86);font:700 calc(var(--cw)*.34)/1 Outfit,system-ui,sans-serif;font-style:normal;color:#ffe3a3;pointer-events:none}
.spider .sl{background:rgba(0,0,0,.16);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.24),inset 0 3px 8px rgba(0,0,0,.25);display:grid;place-items:center;color:rgba(255,255,255,.3)}
.spider .sl svg{width:46%;height:46%;fill:currentColor;pointer-events:none}
#board.spider .cd.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 24%,transparent),0 0 0 1px rgba(0,0,0,.3)!important}
#board.spider .cd.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),0 0 0 2.5px var(--hint)!important}
.spider .no{animation:spiderno .32s ease}
.spider .mo{animation:spidermo .22s ease-out both}
.spider .fl{animation:spiderfl .26s ease-out both}
.spider .pn{animation:spiderpn .5s cubic-bezier(.3,1.5,.5,1) both}
@keyframes spiderno{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes spidermo{0%{transform:translate(var(--dx),var(--dy));z-index:5}100%{transform:none;z-index:5}}
@keyframes spiderfl{0%{transform:scaleX(.05)}}
@keyframes spiderpn{0%{transform:scale(.4);opacity:0}}
.spider-nt{text-align:center;font-size:12.5px;line-height:1.2;color:color-mix(in srgb,var(--ink) 70%,transparent)}
@media(prefers-reduced-motion:reduce){.spider .no,.spider .mo,.spider .fl,.spider .pn{animation:none}}`;

/* ---------- règles ---------- */
const top=a=>a[a.length-1];
const suit=(c,ns)=>(c/13|0)%ns;
const nCards=st=>st.t.reduce((a,c)=>a+c.length,0);
const suites=st=>st.f.reduce((a,b)=>a+b,0);
const dec=m=>({k:m/1000|0,j:(m/10|0)%100,to:m%10});
/* la carte a prolonge la carte b dans la même enseigne */
const link=(ns,a,b)=>b%13===a%13+1&&suit(a,ns)===suit(b,ns);
function runStart(st,k){const col=st.t[k];let s=col.length-1;while(s>st.d[k]&&link(st.ns,col[s],col[s-1]))s--;return s}
/* on distribue si aucune colonne n'est vide (ou s'il reste trop peu de cartes pour les garnir toutes) */
const canDeal=st=>st.s.length>0&&(st.t.every(c=>c.length)||nCards(st)<10);
/* arrivées possibles de la suite qui commence en j : même enseigne d'abord (la plus longue suite), puis autre enseigne, puis colonne vide */
function dests(st,k,j){
  const c=st.t[k][j],o=[];let em=false;
  for(let to=0;to<10;to++){
    if(to===k)continue;const u=st.t[to];
    if(!u.length){if(j>0&&!em){em=true;o.push({to,q:0})}}
    else if(top(u)%13===c%13+1)o.push({to,q:suit(top(u),st.ns)===suit(c,st.ns)?10+u.length-runStart(st,to):5});
  }
  return o.sort((a,b)=>b.q-a.q);
}
function anyMove(st){for(let k=0;k<10;k++){const n=st.t[k].length;if(n)for(let j=runStart(st,k);j<n;j++)if(dests(st,k,j).length)return true}return false}
/* retire la suite complète qui termine la colonne, puis retourne la carte découverte */
function clear(st,k){
  const col=st.t[k],n=col.length-13;if(n<st.d[k]||n<0||top(col)%13)return;
  for(let i=n+1;i<col.length;i++)if(!link(st.ns,col[i],col[i-1]))return;
  st.f[suit(col[n],st.ns)]++;col.length=n;flip(st,k);
}
function flip(st,k){const n=st.t[k].length;if(st.d[k]&&st.d[k]>=n)st.d[k]=n-1}
function step(st,m){
  if(m<0){for(let k=0;k<10;k++)st.t[k].push(st.s.pop());for(let k=0;k<10;k++)clear(st,k)}
  else{const {k,j,to}=dec(m);st.t[to].push(...st.t[k].splice(j));flip(st,k);clear(st,to)}
  st.mv++;
}
function start(p){
  const t=[],d=[];let i=0;
  for(let k=0;k<10;k++){const n=k<4?6:5;t.push(p.deck.slice(i,i+n));d.push(n-1);i+=n}
  return{ns:p.ns,s:p.deck.slice(i),t,d,f:new Array(p.ns).fill(0),mv:0};
}
const clone=st=>JSON.parse(JSON.stringify(st));

/* ---------- recherche d'une partie gagnante ----------
   Le joueur simulé connaît toutes les cartes. Entre deux distributions, il explore les positions en commençant par la mieux rangée ;
   il garde les meilleures, distribue sur chacune et recommence. Colonnes en chaînes de caractères (code 48 + enseigne×13 + rang). */
const CH=x=>String.fromCharCode(48+x);
const SEQ=range(4).map(s=>{let o='';for(let r=12;r>=0;r--)o+=CH(s*13+r);return o});
const cc=(t,i)=>t.charCodeAt(i)-48;
const tied=(t,i)=>{const a=cc(t,i);return a%13!==12&&cc(t,i-1)-a===1}; /* carte i dans la suite de la carte i−1 */
/* désordre d'une colonne : cartes cachées, ruptures de suite, changements d'enseigne ; une colonne vide vaut cher */
function colCost(t,d){
  const n=t.length;if(!n)return -14;
  let v=d?d*8+2:cc(t,0)%13===12?-2:0,run=1;
  for(let i=d+1;i<n;i++){
    if(tied(t,i)){run++;if(run===4||run===7||run===10)v--;continue}
    run=1;const a=cc(t,i)%13,b=cc(t,i-1)%13;
    v+=b===a+1?3:a>b?8:6;
  }
  return v;
}
const total=x=>x.c.reduce((a,b)=>a+b,0)-15*x.f;
function drop13(x,k){
  const u=x.t[k],n=u.length-13;if(n<0||n<x.d[k])return;
  const a=cc(u,u.length-1);if(a%13||!u.endsWith(SEQ[a/13|0]))return;
  x.t[k]=u.slice(0,n);x.f++;if(x.d[k]&&x.d[k]>=n)x.d[k]=n-1;
}
function child(x,k,j,to){
  const y={t:x.t.slice(),d:x.d.slice(),c:x.c.slice(),s:x.s,f:x.f,v:0,par:x,m:k*1000+j*10+to},u=x.t[k];
  y.t[to]+=u.slice(j);y.t[k]=u.slice(0,j);
  if(y.d[k]&&y.d[k]>=j)y.d[k]=j-1;
  drop13(y,to);
  y.c[k]=colCost(y.t[k],y.d[k]);y.c[to]=colCost(y.t[to],y.d[to]);y.v=total(y);
  return y;
}
function expand(x,add){
  const T=x.t,e0=T.indexOf('');
  for(let k=0;k<10;k++){
    const t=T[k],n=t.length;if(!n)continue;
    let rs=n-1;while(rs>x.d[k]&&tied(t,rs))rs--;
    if(e0>=0&&rs>0)add(child(x,k,rs,e0));
    for(let j=rs;j<n;j++){
      const h=cc(t,j);
      for(let to=0;to<10;to++){
        const u=T[to];if(to===k||!u)continue;
        const b=cc(u,u.length-1);if(b%13!==h%13+1)continue;
        if(j>rs){ /* couper une suite n'a d'intérêt que pour en former une plus longue */
          if(b-h!==1)continue;
          let i=u.length-1;while(i>x.d[to]&&tied(u,i))i--;
          if(u.length-i<=j-rs)continue;
        }
        add(child(x,k,j,to));
      }
    }
  }
}
const keyOf=x=>x.t.map((u,k)=>u+String.fromCharCode(160+x.d[k])).sort().join('|');
/* garnit les colonnes vides avant une distribution, au moindre désordre ; null si c'est impossible */
function fill(x){
  for(let q=0;q<10;q++){
    const e=x.t.indexOf('');if(e<0||x.t.join('').length<10)return x;
    let b=null;
    for(let k=0;k<10;k++){
      const u=x.t[k];
      for(let j=u.length-1;j>0&&j>=x.d[k];j--){const y=child(x,k,j,e);if(!b||y.v<b.v)b=y;if(!tied(u,j))break}
    }
    if(!b)return null;x=b;
  }
  return x;
}
function dealt(x,ST){
  const y={t:x.t.map((u,k)=>u+ST[x.s-1-k]),d:x.d.slice(),c:[],s:x.s-10,f:x.f,v:0,par:x,m:-1};
  for(let k=0;k<10;k++)drop13(y,k);
  y.c=y.t.map((u,k)=>colCost(u,y.d[k]));y.v=total(y);
  return y;
}
const typ=(c,ns)=>suit(c,ns)*13+c%13;
function nodeOf(st){
  const x={t:st.t.map(c=>c.map(q=>CH(typ(q,st.ns))).join('')),d:st.d.slice(),c:[],s:st.s.length,f:suites(st),v:0,par:null,m:0};
  x.c=x.t.map((u,k)=>colCost(u,x.d[k]));x.v=total(x);
  return x;
}
const pathOf=x=>{const o=[];for(;x.par;x=x.par)o.push(x.m);return o.reverse()};
/* o : nodes positions développées entre deux distributions, keep positions gardées, ms budget, jit part de hasard */
function solve(st,o){
  const t1=Date.now()+o.ms,ST=st.s.map(q=>CH(typ(q,st.ns))).join('');
  let seeds=[nodeOf(st)];
  for(let deal=0;deal<7;deal++){
    const last=!seeds[0].s,max=last?o.nodes*3:o.nodes,seen=new Set(),B=[],pool=[];let lo=5000,win=null;
    const add=x=>{
      if(win)return;const q=keyOf(x);if(seen.has(q))return;seen.add(q);
      if(x.f===8){win=x;return}
      pool.push(x);
      const i=Math.max(0,Math.round(x.v+400+(o.jit?Math.random()*o.jit:0)));
      (B[i]||(B[i]=[])).push(x);if(i<lo)lo=i;
    };
    for(const x of seeds)add(x);
    for(let n=0;n<max&&!win;n++){
      while(lo<B.length&&(!B[lo]||!B[lo].length))lo++;
      if(lo>=B.length)break;
      if(!(n&15)&&Date.now()>t1)return null;
      expand(B[lo].pop(),add);
    }
    if(win)return pathOf(win);
    if(last)return null;
    pool.sort((a,b)=>a.v-b.v);
    const next=[],dup=new Set();
    for(const x of pool.slice(0,o.keep*4)){
      const y=fill(x);if(!y)continue;
      const z=dealt(y,ST);if(z.f===8)return pathOf(z);
      const q=keyOf(z);if(dup.has(q))continue;dup.add(q);next.push(z);
    }
    if(!next.length)return null;
    seeds=next.sort((a,b)=>a.v-b.v).slice(0,o.keep);
  }
  return null;
}
const FORCE={1:{nodes:220,keep:14},2:{nodes:600,keep:30},4:{nodes:900,keep:45}};
/* rejoue la suite de coups avec les règles du jeu : elle doit finir les huit suites */
function wins(st,sol){
  const w=clone(st);
  for(const m of sol){
    if(m<0){if(!canDeal(w))return false}
    else{const {k,j,to}=dec(m);if(!w.t[k].length||j<runStart(w,k)||j>=w.t[k].length)return false;const u=w.t[to];if(u.length&&top(u)%13!==w.t[k][j]%13+1)return false}
    step(w,m);
  }
  return suites(w)===8;
}
function gen(d){
  const ns=d==='c4'?4:d==='c2'?2:1,t0=Date.now(),MS=1350,F=FORCE[ns];
  let deck=null;
  for(let at=0;at<60;at++){
    const left=MS-(Date.now()-t0);if(deck&&left<60)break;
    deck=shuffle(range(104));
    const p={deck,ns,sol:null},st=start(p),sol=solve(st,{nodes:F.nodes,keep:F.keep,ms:Math.max(60,left),jit:at&1?4:0});
    if(sol&&wins(st,sol)){p.sol=sol;return p}
  }
  return{deck,ns,sol:null};
}

/* ---------- ligne gagnante suivie par l'aide : position → coup ---------- */
const sig=st=>st.t.map((c,k)=>c.map(q=>typ(q,st.ns)).join()+':'+st.d[k]).join('|')+'/'+st.s.length;
function learn(st,sol){const w=clone(st);for(const m of sol){LN.map.set(sig(w),m);step(w,m)}}
function known(S){
  if(!LN||LN.p!==S.p){LN={p:S.p,map:new Map(),fail:0};if(S.p.sol)learn(start(S.p),S.p.sol)}
  return LN.map;
}
function winMove(S){
  const map=known(S),st=S.st,q=sig(st);let m=map.get(q);if(m!==undefined)return m;
  const F=FORCE[st.ns],tries=LN.fail?[[2,300,3]]:[[1,350,0],[2,600,4]]; /* après un échec, recherches plus courtes */
  for(const [f,ms,jit] of tries){
    const sol=solve(st,{nodes:F.nodes*f,keep:F.keep*f,ms,jit});
    if(sol&&wins(st,sol)){learn(st,sol);LN.fail=0;return map.get(q)}
  }
  LN.fail++;return null;
}
/* dernière position de l'historique dont une suite gagnante est connue */
function back(S){
  const H=S.hist,map=known(S);
  for(let i=H.length-1;i>=0;i--){if(!H[i].snap)continue;const st=JSON.parse(H[i].snap).st;if(map.has(sig(st)))return{n:H.length-i,st}}
  return null;
}
/* sans ligne gagnante : le coup qui range le mieux les colonnes, sans revenir à une position déjà vue, sinon distribuer ; null s'il n'y a rien d'utile */
function guess(S){
  const st=S.st,x=nodeOf(st),vu=new Set(S.hist.filter(h=>h.snap).map(h=>keyOf(nodeOf(JSON.parse(h.snap).st))));let b=null;
  expand(x,y=>{if((!b||y.v<b.v)&&!vu.has(keyOf(y)))b=y});
  if(b&&b.v<x.v)return b.m;
  if(canDeal(st))return -1;
  if(st.s.length){const y=fill(x),o=y?pathOf(y):[];if(o.length)return o[0]}
  return null;
}

/* ---------- actions ---------- */
function play(S,m){CT.snap();step(S.st,m)}
function blockCheck(S){
  const st=S.st;
  if(suites(st)<8&&!canDeal(st)&&!anyMove(st))CT.blocked('Le talon est épuisé et aucune carte ne peut plus être déplacée. Annulez quelques coups ou recommencez la donne.');
}
function after(S){CT.render();CT.save();CT.check();if(!S.done)blockCheck(S)}
/* coup d'une carte touchée ; touchée de nouveau aussitôt, elle essaie la colonne suivante parmi celles qui l'acceptent */
function tapTab(S,k,j){
  const st=S.st;if(!(j>=0&&j<st.t[k].length)||j<runStart(st,k))return null;
  const ds=dests(st,k,j);if(!ds.length)return null;
  const c=st.t[k][j];let seen=RE&&RE.S===S&&RE.c===c&&RE.mv===st.mv?RE.seen:[],r=ds.filter(x=>!seen.includes(x.to));
  if(!r.length){seen=[];r=ds}
  RE={S,c,mv:st.mv+1,seen:[...seen,k,r[0].to]};
  return k*1000+j*10+r[0].to;
}
function down(S,e){
  const el=e.target.closest('[data-z]');if(!el||!CT.board.contains(el))return;
  const z=el.dataset.z,st=S.st;
  if(z==='S'){
    if(canDeal(st)){play(S,-1);after(S);return}
    NO=['S',...range(10).filter(k=>!st.t[k].length).map(k=>'T'+k)];CT.render();
    if(st.s.length)CT.sub('Colonne vide à garnir');
    return;
  }
  if(z==='T'){const m=tapTab(S,+el.dataset.k,+el.dataset.j);if(m!==null){play(S,m);after(S);return}}
  NO=[el.dataset.q||''];CT.render();
}

/* ---------- aide graduée ---------- */
const q=k=>`[data-q="${k}"]`;
const colSel=k=>`[data-col="${k}"]`;
const theC=(c,ns)=>{const r=c%13;return(r===0?'l’':r===11?'la ':'le ')+`<b>${RN[r]} de ${SN[suit(c,ns)]}</b>`};
function explain(S){
  const st=S.st,ns=st.ns;
  if(!canDeal(st)&&!anyMove(st)){
    const b=back(S);
    return{steps:[{text:`<b>Cette partie est perdue</b> : le talon est épuisé et plus aucune carte ne bouge.${b?` La dernière position sûrement gagnable est ${b.n} coup${b.n>1?'s':''} plus tôt.`:' Annulez quelques coups ou recommencez la donne.'}`}],
      apply:b?S=>{CT.snap();S.st=b.st;return true}:null,label:'Y revenir'};
  }
  let m=winMove(S),pre='';
  if(m===null){
    const b=back(S);
    if(b)return{steps:[
      {text:'<b>Aucune suite de coups gagnante trouvée</b> depuis cette position, en un temps de recherche limité. La partie est peut-être perdue ; ce n’est pas prouvé.'},
      {text:`La dernière position sûrement gagnable est ${b.n} coup${b.n>1?'s':''} plus tôt : revenez-y avec le bouton Annuler, ou d’un seul geste ci-dessous.`}
    ],apply:S=>{CT.snap();S.st=b.st;return true},label:'Y revenir'};
    m=guess(S);
    pre='<b>Aucune suite de coups gagnante trouvée</b> dans le temps imparti : la partie est peut-être perdue, sans que ce soit prouvé. ';
    if(m===null)return{steps:[{text:pre+'Aucun coup ne range mieux les colonnes : annulez quelques coups ou recommencez la donne.'}]};
  }
  const apply=S=>{play(S,m);blockCheck(S);return true};
  if(m<0)return{steps:[
    {text:pre+'Les colonnes ont donné ce qu’elles pouvaient pour l’instant. Que reste-t-il à faire ?',selZone:'[data-col]'},
    {text:'Touchez le talon : il pose une carte sur chacune des dix colonnes.',selFocus:'[data-z="S"]'}
  ],apply,label:'Distribuer'};
  const {k,j,to}=dec(m),col=st.t[k],c=col[j],n=col.length-j,u=st.t[to],same=u.length>0&&suit(top(u),ns)===suit(c,ns);
  const run=col.slice(j).map(x=>q('c'+x)).join(','),what=n>1?`la suite de ${n} cartes qui commence par ${theC(c,ns)}`:theC(c,ns);
  const why=j===st.d[k]&&j>0?`Une carte cachée peut être retournée dans la <b>colonne ${k+1}</b>.`
    :j===0?`La <b>colonne ${k+1}</b> peut être entièrement vidée : une colonne vide accueille n’importe quelle suite.`
    :same?`Une suite de même enseigne peut s’allonger avec des cartes de la <b>colonne ${k+1}</b>.`
    :!u.length&&st.s.length&&nCards(st)>=10?`Une colonne est vide : elle peut servir à trier la <b>colonne ${k+1}</b>, et il faudra de toute façon la garnir avant de distribuer.`
    :!u.length?`Une colonne vide peut servir à trier la <b>colonne ${k+1}</b>.`
    :`Dans la <b>colonne ${k+1}</b>, des cartes peuvent partir pour dégager celle du dessous.`;
  const s2=!u.length?`Déplacez ${what} : aucune carte d’un rang au-dessus n’est nécessaire, une colonne vide l’accepte.`
    :`Déplacez ${what} : cherchez une carte d’un rang au-dessus, ${same?'de la même enseigne':'d’une autre enseigne'}.`;
  return{steps:[
    {text:pre+why,selZone:colSel(k)},
    {text:s2,selZone:colSel(k),selFocus:run},
    {text:u.length?`Posez-la sur ${theC(top(u),ns)} (colonne ${to+1}).`:`Posez-la dans la colonne vide (colonne ${to+1}).`,selZone:run,selFocus:q(u.length?'c'+top(u):'T'+to)}
  ],apply};
}

/* ---------- dessin ---------- */
const cls=key=>NO.includes(key)?' no':'';
const pos=(x,y)=>`left:${Math.round(x)}px;top:${Math.round(y)}px`;
/* glissement depuis la place occupée au dessin précédent (ou depuis from) */
function slide(key,x,y,from,wait){
  NOW.set(key,[x,y]);
  const o=OLD&&(OLD.get(key)||from);if(!o)return{c:'',s:''};
  const dx=Math.round(o[0]-x),dy=Math.round(o[1]-y);if(!dx&&!dy)return{c:'',s:''};
  return{c:' mo',s:`;--dx:${dx}px;--dy:${dy}px${wait?`;animation-delay:${wait}ms`:''}`};
}
function face(r,s,x,y,attr,key,an){
  return `<div class="cd ${s&1?'rd':'nr'}${r>9?' fg':''}${an.c}${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}${an.s}"><span class="ix">${r===9?'<b class="dx">10</b>':`<b>${RK[r]}</b>`}<svg aria-hidden="true"><use href="#spider-${s}"/></svg></span>${r>9?`<svg class="co" aria-hidden="true"><use href="#spider-${r}"/></svg>`:''}<svg class="pp" aria-hidden="true"><use href="#spider-${s}"/></svg></div>`;
}
const slot=(x,y,attr,key,inner='')=>`<div class="sl${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}">${inner}</div>`;
function render(S){
  const st=S.st,{cw,ch,g,pad,bh}=L,X=k=>pad+k*(cw+g),ns=st.ns;let h='';
  OLD=POS&&POS.S===S?POS.m:null;NOW=new Map();
  /* talon : un dos par distribution restante */
  const nd=st.s.length/10|0,ox=Math.max(4,Math.round(cw*.16));
  if(nd)for(let i=0;i<nd;i++)h+=`<div class="cd dn${cls('S')}" data-z="S" data-q="${i===nd-1?'S':'S'+i}" style="${pos(pad+i*ox,pad)}">${i===nd-1?`<i class="nb">${nd}</i>`:''}</div>`;
  else h+=slot(pad,pad,'data-z="S"','S');
  const was=OLD&&OLD.get('#'),fresh=was&&was[0]>st.s.length; /* on vient de distribuer */
  NOW.set('#',[st.s.length,0]);
  /* suites terminées : huit places, réservées par enseigne */
  for(let i=0;i<8;i++){
    const s=i%ns,x=X(2+i);
    if((i/ns|0)<st.f[s]){NOW.set('F'+i,[x,pad]);h+=face(12,s,x,pad,'data-z="F"','F'+i,{c:OLD&&!OLD.has('F'+i)?' pn':'',s:''})}
    else h+=slot(x,pad,'data-z="F"','F'+i,`<svg aria-hidden="true"><use href="#spider-${s}"/></svg>`);
  }
  /* colonnes, resserrées si elles dépassent la place */
  const y0=pad+ch+Math.max(3*g,Math.round(ch*.16)),avail=bh-pad-y0-ch,fd0=Math.max(4,Math.round(ch*.13)),fu0=Math.max(14,Math.round(ch*.37));
  for(let k=0;k<10;k++){
    const col=st.t[k],nh=st.d[k],nu=col.length-nh;
    if(!col.length){h+=slot(X(k),y0,`data-z="E" data-col="${k}"`,'T'+k);continue}
    let fd=fd0,fu=fu0;
    if(nh*fd+(nu-1)*fu>avail){fd=Math.min(fd0,3);if(nu>1)fu=Math.max(6,Math.min(fu0,(avail-nh*fd)/(nu-1)))}
    let y=y0;
    for(let j=0;j<col.length;j++){
      const c=col[j];
      if(j<nh){NOW.set('d'+c,[X(k),y]);h+=`<div class="cd dn${cls('d'+c)}" data-z="D" data-col="${k}" data-q="d${c}" style="${pos(X(k),y)}"></div>`;y+=fd}
      else{
        const turned=OLD&&OLD.has('d'+c),an=slide('c'+c,X(k),y,fresh&&!turned?[pad,pad]:null,fresh&&!turned&&!OLD.has('c'+c)?k*22:0);
        if(turned)an.c=' fl';
        h+=face(c%13,suit(c,ns),X(k),y,`data-z="T" data-k="${k}" data-j="${j}" data-col="${k}"`,'c'+c,an);y+=fu;
      }
    }
  }
  CT.board.className='spider'+(S.done?' won':'');CT.board.innerHTML=h;
  POS={S,m:NOW};NO=[];
  const n=suites(st),m=st.mv;
  CT.sub(`${n}/8 suite${n>1?'s':''} · ${m} coup${m>1?'s':''}`);
}
function fit(S,W,H){
  const g=W<420?2:5,pad=3;
  let cw=Math.floor((W-2*pad-9*g)/10);
  cw=Math.max(24,Math.min(cw,84,Math.floor((H-2*pad)/(1.4*4))));
  const ch=Math.round(cw*1.4),bh=Math.max(Math.floor(H),ch*3);
  L={cw,ch,g,pad,bh};POS=null;
  CT.board.style.cssText=`width:${10*cw+9*g+2*pad}px;height:${bh}px;--cw:${cw}px;--ch:${ch}px`;
}

/* ---------- vignette ---------- */
const SP=['M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z','M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z'];
function vCard(x,y,w,txt,s){
  const h=w*1.42,k=w*.026,f=v=>v.toFixed(2),col=s?'#cf2430':'#1d2024';
  return `<g transform="translate(${x} ${y})"><rect x="${f(-w/2)}" y="${f(-h/2+2.5)}" width="${w}" height="${f(h)}" rx="4" fill="#000" fill-opacity=".35"/><rect x="${f(-w/2)}" y="${f(-h/2)}" width="${w}" height="${f(h)}" rx="4" fill="url(#v-spider-c)" stroke="#3a2a40" stroke-opacity=".35" stroke-width=".6"/><text x="${f(-w*.28)}" y="${f(-h/2+w*.36)}" font-size="${f(w*.36)}" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="${col}">${txt}</text><path transform="translate(${f(w*.08)} ${f(-h/2+w*.07)}) scale(${f(k*.5)})" d="${SP[s]}" fill="${col}"/><path transform="translate(${f(-12*k)} ${f(h*.12-12*k)}) scale(${f(k)})" d="${SP[s]}" fill="${col}"/></g>`;
}
const WEB=(()=>{ /* toile : rayons et fils, centrée en haut à droite */
  const P=(a,r)=>`${(74+Math.cos(a)*r).toFixed(1)} ${(20+Math.sin(a)*r).toFixed(1)}`,A=range(12).map(i=>i*Math.PI/6);let d='';
  for(const a of A)d+=`M74 20L${P(a,92)}`;
  for(const r of [11,22,34,48,64,82])A.forEach((a,i)=>{const b=a+Math.PI/6;d+=`${i?'':`M${P(a,r)}`}Q${P((a+b)/2,r*.86)} ${P(b,r)}`});
  return d;
})();
const VIG=`<defs><radialGradient id="v-spider-b" cx=".62" cy=".28" r=".9"><stop stop-color="#9a5fb6"/><stop offset="1" stop-color="#2a1238"/></radialGradient><linearGradient id="v-spider-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffffb"/><stop offset="1" stop-color="#efe6d0"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-spider-b)"/><path d="${WEB}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".9"/>${vCard(30,30,32,'R',0)}${vCard(30,43,32,'D',0)}${vCard(30,56,32,'V',0)}${vCard(30,69,32,'10',0)}${vCard(68,60,32,'8',1)}${vCard(68,73,32,'7',1)}`;

const spec={
  name:'Spider',alias:'Huit suites à former',fam:'cartes',ord:4,pal:'plum',noun:'partie',
  levels:[['c1','1 couleur'],['c2','2 couleurs'],['c4','4 couleurs']],
  rule:'Rangez deux jeux de cartes en huit suites, du roi à l’as, chacune dans une seule enseigne.',
  rules:`<ul><li>Dix colonnes : au départ, seule la dernière carte de chacune est visible.</li><li>Une carte se pose sur une carte de rang immédiatement supérieur, quelle que soit son enseigne (un 6 sur n’importe quel 7).</li><li>Plusieurs cartes ne se déplacent ensemble que si elles forment une suite de même enseigne. N’importe quelle carte ou suite peut occuper une colonne vide.</li><li>Une suite complète de même enseigne, du roi (R) à l’as (A), quitte aussitôt le jeu. Il en faut huit pour gagner.</li><li>Le talon contient cinq distributions : chacune pose une carte sur chaque colonne. On ne distribue pas tant qu’une colonne est vide, sauf s’il reste moins de dix cartes dans les colonnes.</li></ul><p>Touchez une carte pour la déplacer avec celles qui la suivent : elle va de préférence sur une carte de même enseigne, sinon sur une autre, sinon dans une colonne vide. Touchez-la encore, aussitôt après, pour essayer la destination suivante. Touchez le talon pour distribuer. Une carte cachée se retourne d’elle-même.</p><p>Niveaux : une seule enseigne (pique), deux (pique et cœur) ou les quatre. Avant de servir une donne, un joueur simulé, qui connaît toutes les cartes, tente de la gagner en un temps limité. S’il y parvient, la donne est dite « vérifiée » sous le plateau et l’indice suit une partie réellement gagnante. Sinon, surtout à quatre couleurs, elle est servie sans garantie et le jeu vous le dit.</p>`,
  vignette:VIG,
  glyph:`<g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"><path d="M24 24V4M24 24l17-10M24 24l17 10M24 24v20M24 24L7 34M24 24L7 14"/><path d="M24 9l13 7.5v15L24 39l-13-7.5v-15z"/></g><rect x="15" y="12" width="18" height="25" rx="3" fill="#fff"/><path transform="translate(17.4 17.6) scale(.55)" d="${SP[0]}" fill="var(--field)"/>`,
  histMax:200,
  setup(ct){CT=ct;ct.css(CSS);ct.sprite(SUITS)},
  gen,
  init:p=>({st:start(p)}),
  render,fit,down,explain,
  tools:(S,{undo,hint})=>`<div class="spider-nt">${S.p.sol?'Donne vérifiée : elle peut être gagnée':'Donne non vérifiée : aucune garantie de la gagner'}</div><div class="trow">${undo}${hint}</div>`,
  won:S=>suites(S.st)===8
};
(window.CTQ=window.CTQ||[]).push(['spider',spec]);
})();
