/* Casse-tête : Tri de couleurs (petits jeux). Tubes de quatre doses, deux tubes vides au départ.
   p = {k : couleurs, t : tubes (du fond vers le haut, couleurs 0…k−1), path : solution [[de, vers, doses],…]}
   S.st = {t : tubes, n : versements}. Une donne n'est servie que si le solveur l'a résolue.
   Solveur : meilleur d'abord sur (coups + 2 × regroupements manquants), positions vues mémorisées à l'ordre des tubes près,
   nombre de positions et durée bornés. Il travaille sur des chaînes : une lettre par dose. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const CAP=4,NC={facile:5,moyen:7,difficile:9,expert:11};
const lvl=S=>CT.LL(spec,S.diff);
/* nom, couleur, encre du signe, nom du signe, signe (viewBox 0 0 20 20, couleur courante) */
const COL=[
  ['rouge','#e2403a','#fff','rond','<circle cx="10" cy="10" r="5.6"/>'],
  ['bleu','#2f6fe0','#fff','triangle','<path d="M10 3.8l6.8 12H3.2z"/>'],
  ['jaune','#f7cf2e','#5b4300','carré','<rect x="4.8" y="4.8" width="10.4" height="10.4" rx="1.2"/>'],
  ['vert','#2c9a4b','#fff','croix','<path d="M8 3.6h4V8h4.4v4H12v4.4H8V12H3.6V8H8z"/>'],
  ['orange','#f58a1f','#4a2200','anneau','<circle cx="10" cy="10" r="4.8" fill="none" stroke="currentColor" stroke-width="3"/>'],
  ['violet','#8b45d6','#fff','losange','<path d="M10 2.8l5.8 7.2-5.8 7.2L4.2 10z"/>'],
  ['turquoise','#3fd0d8','#05404a','vagues','<path d="M3.4 8q3.3-4.4 6.6 0t6.6 0M3.4 13.6q3.3-4.4 6.6 0t6.6 0" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>'],
  ['rose','#f79ccb','#6b1444','étoile','<path d="M10 2.6l2.3 4.8 5.2.6-3.9 3.5 1.1 5.2L10 14.1l-4.7 2.6 1.1-5.2L2.5 8l5.2-.6z"/>'],
  ['brun','#8a5630','#fff','barres','<path d="M4.4 5.6h11.2M4.4 10h11.2M4.4 14.4h11.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'],
  ['blanc','#eef2f5','#3a4652','croissant','<path d="M12.6 3.4a7 7 0 1 0 3.9 9.8 5.8 5.8 0 0 1-3.9-9.8z"/>'],
  ['ardoise','#47566b','#fff','sablier','<path d="M4.6 3.8h10.8L11.4 10l4 6.2H4.6l4-6.2z"/>']
];
const nm=c=>`<b>${COL[c][0]}</b> (${COL[c][3]})`;
const voy=c=>/^[aeiou]/.test(COL[c][0]);
const le=c=>(voy(c)?'l’':'le ')+nm(c),de=c=>(voy(c)?'d’':'de ')+nm(c);
const ds=q=>q>1?`${q} doses`:'une dose';

/* ---------- règles et solveur ---------- */
const enc=t=>t.map(u=>u.map(c=>String.fromCharCode(97+c)).join(''));
const col=s=>s.charCodeAt(s.length-1)-97;
const run=s=>{const n=s.length;if(!n)return 0;let k=1;while(k<n&&s[n-1-k]===s[n-1])k++;return k};
const blocks=t=>{let n=0;for(const s of t)for(let i=0;i<s.length;i++)if(!i||s[i]!==s[i-1])n++;return n};
/* versements qui changent quelque chose : [de, vers, doses, genre] ; genre 0 : regroupement complet, 1 : vers un tube vide, 2 : partiel */
function pours(t){
  const o=[],e1=t.indexOf('');
  for(let a=0;a<t.length;a++){
    const s=t[a],n=s.length,r=run(s);if(!n||r===CAP)continue;
    for(let b=0;b<t.length;b++){
      const u=t[b],m=u.length;if(b===a||m===CAP)continue;
      if(!m){if(b===e1&&r<n)o.push([a,b,r,1])}
      else if(u[m-1]===s[n-1]){const q=Math.min(r,CAP-m);o.push([a,b,q,q===r?0:2])}
    }
  }
  return o;
}
const pour=(t,m)=>{const w=t.slice(),s=w[m[0]],i=s.length-m[2];w[m[1]]+=s.slice(i);w[m[0]]=s.slice(0,i);return w};
/* {path} si résolu ; lost : true si toutes les suites ont été vues, false si la recherche a été coupée */
function search(t0,k,maxN,maxMs){
  const T=[t0],par=[-1],mv=[null],g=[0],B=[],seen=new Set(),D=Date.now(),h0=blocks(t0)-k;
  if(h0<=0)return{path:[]};
  let f=2*h0,n=0;B[f]=[0];
  for(;;){
    while(f<B.length&&!(B[f]&&B[f].length))f++;
    if(f>=B.length)return{path:null,lost:true};
    const i=B[f].pop(),t=T[i],key=t.slice().sort().join('|');
    if(seen.has(key))continue;
    seen.add(key);n++;
    if(n>maxN||((n&63)===0&&Date.now()-D>maxMs))return{path:null,lost:false};
    for(const m of pours(t)){
      const w=pour(t,m),h=blocks(w)-k,j=T.length;
      T.push(w);par.push(i);mv.push(m);g.push(g[i]+1);
      if(h<=0){const path=[];for(let x=j;x>0;x=par[x])path.push(mv[x].slice(0,3));return{path:path.reverse()}}
      const ff=g[j]+2*h;(B[ff]||(B[ff]=[])).push(j);if(ff<f)f=ff;
    }
  }
}
/* suite d'une solution connue si la position actuelle s'y trouve */
function along(t,start,path){
  if(!start||!path)return null;
  const key=t.join('|');let w=start;
  for(let i=0;i<path.length;i++){if(w.join('|')===key)return path.slice(i);w=pour(w,path[i])}
  return null;
}
let cache=null; /* dernière solution trouvée par l'aide : {start, path} */
function route(p,t,maxN,maxMs){
  const a=along(t,enc(p.t),p.path)||(cache&&along(t,cache.start,cache.path));
  return a?{path:a}:search(t,p.k,maxN,maxMs);
}
/* plus aucun coup utile : seuls restent des versements partiels, qui se font et se défont sans rien dégager */
function stuck(t){
  const q=[t],seen=new Set([t.join('|')]);
  for(let i=0;i<q.length;i++){
    if(i>80)return false;
    for(const m of pours(q[i])){
      if(m[3]!==2)return false;
      const w=pour(q[i],m),k=w.join('|');if(!seen.has(k)){seen.add(k);q.push(w)}
    }
  }
  return true;
}
const isWon=t=>t.every(u=>!u.length||(u.length===CAP&&u.every(c=>c===u[0])));

function gen(d){
  const T=Date.now(),K=NC[d];
  for(let at=0;at<200;at++){
    const el=Date.now()-T;if(el>1100)break;
    const k=el>750?Math.max(4,K-3):K; /* en dernier recours, moins de couleurs */
    const a=CT.shuffle(range(k*CAP).map(i=>i%k)),t=range(k).map(i=>a.slice(i*CAP,(i+1)*CAP));
    if(blocks(enc(t))<k*CAP*.78)continue;
    t.push([],[]);
    const r=search(enc(t),k,2500,300);
    if(r.path&&r.path.length)return{k,t,path:r.path};
  }
  /* donne en chaîne, soluble par construction : chaque tube n'attend que la dose du dessus d'un autre */
  const t=range(4).map(i=>[i,i,i,(i+1)%4]);t.push([],[]);
  return{k:4,t,path:search(enc(t),4,5000,1000).path||[]};
}

/* ---------- affichage ---------- */
let G={tw:44,u:36,rh:220,cols:4,gx:8,up:16},anim=null,no=-1;
const calm=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function place(i,n){
  const r=i/G.cols|0,k=i%G.cols,last=n-r*G.cols,m=Math.min(G.cols,last),off=(G.cols-m)*(G.tw+G.gx)/2;
  return[Math.round(off+k*(G.tw+G.gx)),r*G.rh];
}
const dose=(c,i,cl='',st='')=>`<i class="td${cl}" style="bottom:${i*G.u}px;--c:${COL[c][1]};color:${COL[c][2]};${st}"><svg viewBox="0 0 20 20" aria-hidden="true">${COL[c][4]}</svg></i>`;
function render(S){
  const t=S.st.t,n=t.length,sel=S.done?-1:S.sel,A=anim&&anim.S===S&&!calm()?anim:null,rows=Math.ceil(n/G.cols);
  anim=null;let h='',ok=0;
  for(let r=0;r<rows;r++)h+=`<div class="ts" style="top:${(r+1)*G.rh-15}px"></div>`;
  t.forEach((u,i)=>{
    const [x,y]=place(i,n),full=u.length===CAP&&u.every(c=>c===u[0]);if(full)ok++;
    let cl='tu',gs='',b='';
    if(i===sel)cl+=' sel';if(full)cl+=' ok';if(i===no)cl+=' no';if(i===CT.flash)cl+=' flash';
    const fresh=A&&A.b===i?u.length-A.q:u.length;
    u.forEach((c,j)=>{b+=dose(c,j,(j===u.length-1?' top':'')+(j>=fresh?' in':''),j>=fresh?`--w:${.17+(j-fresh)*.08}s`:'')});
    if(A&&A.a===i){
      const [x2,y2]=place(A.b,n);cl+=' pa';gs=` style="--dx:${x2-x}px;--dy:${y2-y-6}px;--rt:${x2>=x?98:-98}deg"`;
      for(let j=0;j<A.q;j++)b+=dose(A.c,u.length+j,' gh',`--w:${.17+(A.q-1-j)*.08}s`);
    }
    h+=`<div class="${cl}" data-i="${i}" style="left:${x}px;top:${y}px"><div class="tg"${gs}><div class="tl">${b}</div>${full?`<u${A&&A.b===i?' class="nw"':''}></u>`:''}</div></div>`;
  });
  no=-1;CT.flash=-1;
  CT.board.className='tub'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=h;
  const k=S.st.n;
  CT.sub(`${lvl(S)} · ${ok}/${S.p.k} couleur${S.p.k>1?'s':''} · ${k} coup${k>1?'s':''}`);
}

/* ---------- coups ---------- */
/* verse le dessus du tube a dans le tube b ; false si c'est interdit */
function move(S,a,b){
  const A=S.st.t[a],B=S.st.t[b];
  if(a===b||!A.length||B.length>=CAP)return false;
  const c=A[A.length-1];if(B.length&&B[B.length-1]!==c)return false;
  CT.snap();
  let q=0;while(A.length&&A[A.length-1]===c&&B.length<CAP){B.push(A.pop());q++}
  S.st.n++;S.sel=-1;anim={S,a,b,q,c};
  return true;
}
function play(S,a,b){
  if(!move(S,a,b))return false;
  CT.render();CT.save();CT.check();
  if(!S.done&&stuck(enc(S.st.t)))CT.blocked('Aucun versement ne regroupe plus de couleurs et il n’y a plus de tube vide. Annulez quelques coups.');
  return true;
}

/* ---------- aide graduée ---------- */
/* plus récente position de l'historique dont une solution est connue ou se trouve vite : son rang, ou −1 */
function back(S){
  const H=S.hist;if(!H.length)return -1;
  let lo=0,hi=H.length;
  while(hi-lo>1){const m=(lo+hi)>>1;if(route(S.p,enc(JSON.parse(H[m].snap).st.t),1500,100).path)lo=m;else hi=m}
  return lo;
}
function explain(S){
  const t=enc(S.st.t),r=route(S.p,t,6000,700);
  if(!r.path||!r.path.length){
    const i=back(S),q=S.hist.length-i,s1=r.lost?'Cette position ne peut plus être terminée, quels que soient les versements : une couleur est enfermée sans réserve pour la dégager.'
      :'Pas de solution trouvée à temps depuis cette position. Regroupez d’abord les couleurs déjà en surface et gardez un tube vide aussi longtemps que possible.';
    if(i<0)return{steps:[{text:s1}]};
    return{steps:[{text:s1},{text:`Revenez ${q>1?`${q} coups`:'un coup'} en arrière avec « Annuler » : cette position-là a une solution.`}],
      apply:S=>{const g=S.hist[i];S.hist.length=i;Object.assign(S,JSON.parse(g.snap));S.sel=-1;return true},label:'Revenir en arrière'};
  }
  if(!along(t,enc(S.p.t),S.p.path)&&!(cache&&along(t,cache.start,cache.path)))cache={start:t,path:r.path};
  const [a,b,q]=r.path[0],c=col(t[a]),left=t[a].length-q,free=t[b]==='',under=left?S.st.t[a][left-1]:-1,steps=[];
  if(free)steps.push({text:'Le bon coup est ici d’utiliser un tube vide. C’est votre seule réserve : quelle couleur y mettre pour dégager le plus de choses ?',zone:range(t.length).filter(i=>t[i]==='')});
  else steps.push({text:'Les tubes teintés ont la même couleur en surface. Regroupez-la avant d’ouvrir un tube vide : lequel verser dans l’autre ?',zone:range(t.length).filter(i=>t[i]&&col(t[i])===c)});
  steps.push({text:`Videz le dessus de ce tube : ${ds(q)} ${de(c)}. ${under<0?'Il devient libre et servira de nouvelle réserve.':under===c?'Le reste de cette couleur ira dans un autre tube.':`Dessous apparaît ${le(under)}.`}`,zone:steps[0].zone,focus:[a]});
  steps.push({text:free?'Versez cette couleur dans le tube vide cerclé.':`Versez cette couleur sur ${le(c)} de l’autre tube cerclé.`,focus:[a,b]});
  return{steps,apply:S=>move(S,a,b),label:'Verser'};
}

const CSS=`
#app.gm-tubes{color-scheme:dark;--sl:16%;--sc1:#4a2c5c;--sc2:#180d22;--sx:radial-gradient(60% 30% at 82% 8%,rgba(255,150,210,.2),transparent),radial-gradient(70% 34% at 10% 92%,rgba(90,150,255,.18),transparent);--mk:rgba(230,190,255,.045);
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='170'%3E%3Ccircle cx='30' cy='34' r='15'/%3E%3Ccircle cx='58' cy='14' r='6'/%3E%3Ccircle cx='112' cy='104' r='21'/%3E%3Ccircle cx='82' cy='134' r='8'/%3E%3Ccircle cx='132' cy='62' r='5'/%3E%3C/svg%3E") center/150px 170px}
.tub .ts{position:absolute;left:-6px;right:-6px;height:14px;border-radius:7px;background:var(--tx-bois),linear-gradient(180deg,#a9774a,#5f3c1e);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.35),0 9px 14px -2px rgba(0,0,0,.6)}
.tub .tu{position:absolute;width:var(--tw);height:calc(var(--rh) - 6px);border-radius:12px}
.tub .tg{position:absolute;left:1px;right:1px;bottom:3px;height:var(--gh);transform-origin:50% 0;transition:transform .14s ease-out;pointer-events:none}
.tub .tg::before{content:"";position:absolute;left:-2px;right:-2px;top:-2px;height:7px;border-radius:5px;background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(200,215,240,.3));box-shadow:0 1px 2px rgba(0,0,0,.4);z-index:2}
.tub .tl{position:absolute;inset:0;overflow:hidden;border-radius:5px 5px calc(var(--tw)*.44) calc(var(--tw)*.44);background:linear-gradient(90deg,rgba(255,255,255,.22),rgba(255,255,255,.06) 30%,rgba(255,255,255,.05) 70%,rgba(255,255,255,.17));box-shadow:inset 0 0 0 1.6px rgba(235,240,255,.5),0 6px 10px rgba(0,0,0,.35)}
.tub .tl::after{content:"";position:absolute;left:12%;top:5%;bottom:12%;width:13%;border-radius:9px;background:linear-gradient(180deg,rgba(255,255,255,.65),rgba(255,255,255,.12))}
.tub .td{position:absolute;left:2px;right:2px;height:calc(var(--u) + .6px);display:grid;place-items:center;transform-origin:50% 100%;background:linear-gradient(90deg,rgba(255,255,255,.2),transparent 34%,transparent 64%,rgba(0,0,0,.24)),var(--c)}
.tub .td svg{width:calc(var(--u)*.54);height:calc(var(--u)*.54);fill:currentColor;opacity:.92}
.tub .td.top::before{content:"";position:absolute;left:0;right:0;top:-3px;height:7px;border-radius:50%;background:color-mix(in srgb,#fff 38%,var(--c))}
.tub .ok u{position:absolute;left:14%;right:14%;top:-11px;height:17px;border-radius:4px 4px 6px 6px;background:var(--tx-bois),linear-gradient(90deg,#b98552,#edc594 40%,#9a6635);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 2px 3px rgba(0,0,0,.4);z-index:3}
.tub .ok u.nw{animation:tubcork .25s ease-out .5s both}
.tub .sel .tg{transform:translateY(-13px)}
.tub .sel .tl{box-shadow:inset 0 0 0 2px #ffe9a8,0 0 14px 3px rgba(255,220,130,.6)}
.tub .no .tg{animation:tubno .3s ease}
.tub .flash .tg{animation:tubno .3s ease 2}
.tub .pa{z-index:5}
.tub .pa .tg{animation:tubpour .56s ease-in-out}
.tub .td.in{animation:tubin .2s linear var(--w) both}
.tub .td.gh{animation:tubout .2s linear var(--w) both}
.tub.won .tg{animation:tubwin .6s ease both .3s}
@keyframes tubpour{0%{transform:translateY(-13px)}30%,64%{transform:translate(var(--dx),var(--dy)) rotate(var(--rt))}100%{transform:none}}
@keyframes tubin{from{transform:scaleY(0)}}
@keyframes tubout{to{transform:scaleY(0);opacity:0}}
@keyframes tubcork{from{transform:translateY(-14px);opacity:0}}
@keyframes tubno{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes tubwin{45%{transform:translateY(-9px)}}
@media(prefers-reduced-motion:reduce){.tub .tg{transition:none}.tub .tg,.tub .td,.tub u{animation:none!important}}`;

const vt=(x,l)=>{let s=`<g transform="translate(${x} 0)"><rect x="1.5" y="24" width="19" height="60" rx="9" fill="#0a0312" fill-opacity=".4"/><clipPath id="v-tubes-c${x}"><path d="M0 20h19v50.5a9.5 9.5 0 0 1-19 0z"/></clipPath><g clip-path="url(#v-tubes-c${x})"><rect width="19" height="82" fill="#fff" fill-opacity=".2"/>`;
  l.forEach((c,i)=>{s+=`<rect y="${66-i*14}" width="19" height="14.3" fill="${COL[c][1]}"/><g transform="translate(4.5 ${68-i*14}) scale(.5)" color="${COL[c][2]}" fill="currentColor">${COL[c][4]}</g>`});
  return s+`<rect x="2.6" y="24" width="2.8" height="48" rx="1.4" fill="#fff" fill-opacity=".5"/></g><path d="M0 20h19v50.5a9.5 9.5 0 0 1-19 0z" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.4"/><rect x="-1.5" y="17" width="22" height="4.5" rx="2.2" fill="#f3eaff"/></g>`};
const spec={
  name:'Tri de couleurs',alias:'Une couleur par tube',fam:'petits',ord:7,pal:'plum',noun:'partie',
  label:d=>`${NC[d]} couleurs, ${NC[d]+2} tubes`,labelName:'Tubes',
  rule:'Versez les couleurs d’un tube à l’autre jusqu’à n’avoir qu’une seule couleur par tube.',
  rules:`<ul><li>Chaque tube contient quatre doses au plus. Deux tubes sont vides au départ.</li><li>On verse la couleur du dessus d’un tube dans un tube vide, ou sur la même couleur s’il reste de la place.</li><li>Toutes les doses de cette couleur qui se suivent passent ensemble, autant que la place le permet.</li><li>La partie est gagnée quand chaque couleur remplit son tube, qui reçoit alors un bouchon.</li></ul><p>Touchez un tube pour le soulever, puis le tube d’arrivée. Toucher de nouveau le même tube le repose. Chaque couleur porte un signe, pour la reconnaître sans se fier à la teinte.</p><p>De 5 couleurs en facile à 11 en expert, toujours avec deux tubes vides. Chaque partie proposée a une solution. L’indice dit quoi regarder, puis quel tube vider, puis où verser ; dans une impasse, il indique combien de coups annuler.</p>`,
  vignette:`<defs><linearGradient id="v-tubes-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a56bc4"/><stop offset="1" stop-color="#2f1742"/></linearGradient><linearGradient id="v-tubes-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c18a58"/><stop offset="1" stop-color="#6b4422"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-tubes-b)"/><circle cx="82" cy="12" r="22" fill="#fff" fill-opacity=".1"/><rect x="4" y="78" width="88" height="9" rx="4.5" fill="url(#v-tubes-w)"/>${vt(12,[1,1,7])}${vt(38.5,[2,2,2])}${vt(65,[6,0,1])}`,
  glyph:`<path d="M7 7h12v28a6 6 0 0 1-12 0zM29 7h12v28a6 6 0 0 1-12 0z" fill="#fff" fill-opacity=".28"/><path d="M7 21h12v14a6 6 0 0 1-12 0zM29 28h12v7a6 6 0 0 1-12 0z" fill="#fff"/><path d="M5 7h16M27 7h16" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>`,
  histMax:400,
  setup(ct){CT=ct;ct.css(CSS)},
  gen,
  init:p=>({st:{t:p.t.map(u=>u.slice()),n:0},sel:-1}),
  render,
  fit(S,W,H){
    const n=S.p.t.length,gx=8,up=18;
    const size=cols=>{const rows=Math.ceil(n/cols),tw=Math.min(58,Math.floor((W-gx*(cols-1))/cols));return{cols,rows,tw,u:Math.floor(Math.min((tw-2)*.86,(H/rows-up-22)/4.4))}};
    const one=size(n),two=size(Math.ceil(n/2)),q=one.u>=two.u?one:two;
    const u=Math.max(14,q.u),gh=Math.round(u*4.4),rh=gh+up+20,tw=Math.max(24,Math.min(q.tw,Math.round(u*1.5)));
    G={tw,u,rh,cols:q.cols,gx,up};CT.cs=u;
    CT.board.style.cssText=`width:${q.cols*tw+(q.cols-1)*gx}px;height:${q.rows*rh}px;--tw:${tw}px;--u:${u}px;--rh:${rh}px;--gh:${gh}px`;
  },
  down(S,e){
    const el=CT.cellAt(e);if(!el){if(S.sel>=0){S.sel=-1;CT.render()}return}
    const i=+el.dataset.i,s=S.sel,t=S.st.t;
    if(s===i){S.sel=-1;CT.render();return}
    if(s>=0&&play(S,s,i))return;
    const u=t[i];
    if(!u.length||(u.length===CAP&&u.every(c=>c===u[0]))){no=i;CT.render();return}
    S.sel=i;CT.render();
  },
  afterUndo(S){S.sel=-1},
  explain,
  won:S=>isWon(S.st.t)
};
(window.CTQ=window.CTQ||[]).push(['tubes',spec]);
})();
