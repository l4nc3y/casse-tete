/* Casse-tête : Tuyaux (petits jeux, mais jeu de logique). Chaque case porte un morceau de tuyau à tourner ; le tout forme
   un seul réseau, en arbre, relié à la source centrale. Ouvertures d'une pièce : masque 1 haut, 2 droite, 4 bas, 8 gauche.
   p = {w,h,src, sol : masque juste de chaque case, b : masque de départ, fix : 1 si la pièce est rivée (donnée)}
   S.m[c] = quarts de tour ajoutés (0…3), S.notes[c] = 1 si le joueur a verrouillé la pièce (annulables par CT.pushHist).
   Déductions (next), de la plus simple à la plus fine, sans jamais d'essai :
   1 une seule orientation compatible avec les côtés connus ; 2 côté commun à toutes les orientations possibles ;
   3 deux bouchons face à face ; 4 raccord qui isolerait un bout de réseau, ou qui fermerait une boucle.
   Le même moteur choisit les grilles et rédige l'aide : une grille servie se finit donc par déduction, sa solution est unique. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
/* largeur, hauteur, plus haut rang de déduction admis */
const CFG={facile:[5,6,3],moyen:[6,8,3],difficile:[7,10,4],expert:[9,12,4]};
const lvl=S=>CT.LL(spec,S.diff);
const turn=m=>(m<<1|m>>3)&15;
const rot=(m,k)=>{for(k&=3;k>0;k--)m=turn(m);return m};
const NB1=range(16).map(m=>(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1));
const ORI=range(16).map(m=>{const o=[];for(let i=0;i<4;i++){const x=rot(m,i);if(!o.includes(x))o.push(x)}return o});
const NBC={};
/* voisine de c du côté d : NB[c*4+d], −1 au bord */
function nbs(w,h){
  const key=w+'x'+h;if(NBC[key])return NBC[key];
  const a=[];
  for(let c=0;c<w*h;c++){const r=c/w|0,k=c%w;a.push(r?c-w:-1,k<w-1?c+1:-1,r<h-1?c+w:-1,k?c-1:-1)}
  return NBC[key]=a;
}

/* ---------- moteur de déduction ----------
   o[c], x[c] : côtés sûrement ouverts, sûrement fermés ; f[c] = 1 : orientation trouvée ; why[c*4+d] : raison du côté */
function start(w,h){
  const N=w*h,nb=nbs(w,h),st={w,h,N,nb,o:new Uint8Array(N),x:new Uint8Array(N),f:new Uint8Array(N),why:new Array(N*4).fill(null)};
  for(let c=0;c<N;c++)for(let d=0;d<4;d++)if(nb[c*4+d]<0){st.x[c]|=1<<d;st.why[c*4+d]={k:'bord'}}
  return st;
}
function put(st,c,op,cl,w){
  const {o,x,nb,why}=st;
  for(let d=0;d<4;d++){
    const b=1<<d,n=nb[c*4+d],e=(d+2)&3;
    if(!((op|cl)&b)||(o[c]|x[c])&b||n<0)continue;
    if(op&b){o[c]|=b;o[n]|=1<<e}else{x[c]|=b;x[n]|=1<<e}
    why[c*4+d]=w;why[n*4+e]=w;
  }
}
const fixe=(st,c,m)=>{put(st,c,m,~m&15,{k:'sur',c});st.f[c]=1};
/* prochaine déduction ; ty : un masque par pièce, dans n'importe quelle orientation */
function next(st,ty,max){
  const {N,o,x,f,nb}=st;let com=null;
  for(let c=0;c<N;c++){
    if(f[c])continue;
    let n=0,an=15,or=0,last=0;
    for(const m of ORI[ty[c]])if(!(m&x[c])&&(m&o[c])===o[c]){n++;an&=m;or|=m;last=m}
    if(!n)return{bad:true};
    if(n===1)return{t:1,kind:'seul',c,m:last};
    if(!com){const op=an&~o[c],cl=~or&15&~x[c];if(op|cl)com={t:2,kind:'commun',c,op,cl}}
  }
  if(com||max<3)return com;
  /* morceaux déjà raccordés : taille et raccords encore à faire */
  const cp=new Int16Array(N).fill(-1),sz=[],re=[],q=[];
  for(let s=0;s<N;s++){
    if(cp[s]>=0)continue;
    const id=sz.length;let left=0;q.length=0;q.push(s);cp[s]=id;
    for(let i=0;i<q.length;i++){const c=q[i];left+=NB1[ty[c]]-NB1[o[c]];for(let d=0;d<4;d++)if(o[c]>>d&1){const n=nb[c*4+d];if(n>=0&&cp[n]<0){cp[n]=id;q.push(n)}}}
    sz.push(q.length);re.push(left);
  }
  let far=null;
  for(let c=0;c<N;c++)for(let d=1;d<3;d++){
    const n=nb[c*4+d];if(n<0||(o[c]|x[c])>>d&1)continue;
    const A=cp[c],B=cp[n];
    if(A===B){if(!far)far={t:4,kind:'boucle',c,op:0,cl:1<<d}}
    else if(re[A]+re[B]===2&&sz[A]+sz[B]<N){
      if(sz[A]===1&&sz[B]===1)return{t:3,kind:'bouchons',c,op:0,cl:1<<d};
      if(!far)far={t:4,kind:'isole',c,op:0,cl:1<<d};
    }
  }
  return max>3?far:null;
}
const step=(st,e)=>{if(e.kind==='seul')fixe(st,e.c,e.m);else put(st,e.c,e.op,e.cl,{k:e.kind,c:e.c})};
/* résolution complète : left = cases que le moteur ne trouve pas, t = plus haut rang utilisé */
function run(w,h,ty,max,fix){
  const st=start(w,h);let t=1;
  if(fix)for(let c=0;c<st.N;c++)if(fix[c])fixe(st,c,ty[c]);
  for(let k=0;k<st.N*6;k++){const e=next(st,ty,max);if(!e||e.bad)break;if(e.t>t)t=e.t;step(st,e)}
  const left=[];for(let c=0;c<st.N;c++)if(!st.f[c])left.push(c);
  return{left,t};
}

/* ---------- génération ---------- */
const pick=a=>a[Math.random()*a.length|0];
/* arbre couvrant aléatoire, poussé depuis la source, sans pièce à quatre ouvertures sauf nécessité */
function tree(w,h,src){
  const N=w*h,nb=nbs(w,h),m=new Array(N).fill(0),inn=new Uint8Array(N),act=[src];let cnt=1;inn[src]=1;
  const join=(c,d)=>{const n=nb[c*4+d];m[c]|=1<<d;m[n]|=1<<((d+2)&3);inn[n]=1;cnt++;act.push(n)};
  while(act.length){
    const i=Math.random()<.4?act.length-1:Math.random()*act.length|0,c=act[i];
    const ds=range(4).filter(d=>nb[c*4+d]>=0&&!inn[nb[c*4+d]]);
    if(!ds.length||NB1[m[c]]>2){act.splice(i,1);continue}
    join(c,pick(ds));
  }
  while(cnt<N){
    for(let c=0;c<N;c++){
      if(inn[c])continue;
      const ds=range(4).filter(d=>nb[c*4+d]>=0&&inn[nb[c*4+d]]).sort((a,b)=>NB1[m[nb[c*4+a]]]-NB1[m[nb[c*4+b]]]);
      if(ds.length)join(nb[c*4+ds[0]],(ds[0]+2)&3);
    }
  }
  return m;
}
/* retire un raccord de la case c et recoud l'arbre ailleurs ; null si ce n'est pas possible */
function change(w,h,m0,c){
  const N=w*h,nb=nbs(w,h),m=m0.slice(),d0=pick(range(4).filter(d=>m[c]>>d&1)),n0=nb[c*4+d0];
  m[c]&=~(1<<d0);m[n0]&=~(1<<((d0+2)&3));
  const inn=new Uint8Array(N),q=[c];inn[c]=1;
  for(let i=0;i<q.length;i++)for(let d=0;d<4;d++)if(m[q[i]]>>d&1){const n=nb[q[i]*4+d];if(!inn[n]){inn[n]=1;q.push(n)}}
  const o=[];
  for(const a of q)for(let d=0;d<4;d++){
    const n=nb[a*4+d];if(n<0||inn[n]||(a===c&&n===n0))continue;
    if(NB1[m[a]]<3&&NB1[m[n]]<3)o.push([a,d]);
  }
  if(!o.length)return null;
  const [a,d]=pick(o),n=nb[a*4+d];
  m[a]|=1<<d;m[n]|=1<<((d+2)&3);
  return m;
}
function gen(d){
  const [w,h,max]=CFG[d],N=w*h,src=(h>>1)*w+(w>>1),T=Date.now();
  let m=tree(w,h,src),r=run(w,h,m,max);
  /* retouches de l'arbre là où la déduction s'arrête ; en difficile et expert, on cherche aussi une grille de rang 4 */
  while(Date.now()-T<(r.left.length?1100:350)){
    if(!r.left.length&&(max<4||r.t>3))break;
    const c=r.left.length&&Math.random()<.9?pick(r.left):Math.random()*N|0,m2=change(w,h,m,c);
    if(!m2)continue;
    const r2=run(w,h,m2,max);
    if(r2.left.length<=r.left.length){m=m2;r=r2}
  }
  /* s'il reste une ambiguïté, des pièces rivées, déjà bien tournées, la lèvent */
  const fix=new Array(N).fill(0);
  while(r.left.length){fix[pick(r.left)]=1;r=run(w,h,m,max,fix)}
  const b=m.map((x,c)=>{
    if(fix[c])return x;
    const bad=ORI[x].filter(y=>y!==x);
    return bad.length&&Math.random()<.9?pick(bad):x;
  });
  return{w,h,src,sol:m,b,fix};
}

/* ---------- partie ---------- */
const cur=S=>S.p.b.map((m,c)=>rot(m,S.m[c]));
/* cases atteintes par l'eau depuis la source */
function wet(p,m){
  const nb=nbs(p.w,p.h),f=new Array(p.w*p.h).fill(false),q=[p.src];f[p.src]=true;
  for(let i=0;i<q.length;i++){const c=q[i];for(let d=0;d<4;d++)if(m[c]>>d&1){const n=nb[c*4+d];if(n>=0&&!f[n]&&m[n]>>((d+2)&3)&1){f[n]=true;q.push(n)}}}
  return f;
}
function won(S){
  const p=S.p,m=cur(S),nb=nbs(p.w,p.h);
  for(let c=0;c<m.length;c++)for(let d=0;d<4;d++)if(m[c]>>d&1){const n=nb[c*4+d];if(n<0||!(m[n]>>((d+2)&3)&1))return false}
  return wet(p,m).every(Boolean);
}
let press=null,no=-1;
const drop=()=>{if(press){clearTimeout(press.tm);press=null}};
function rotate(S,c){
  if(S.p.fix[c]||S.notes[c]){no=c;CT.render();return}
  CT.pushHist([[c,S.m[c],S.notes[c]]]);S.m[c]=(S.m[c]+1)&3;
  CT.render();CT.save();CT.check();
}
function lock(S,c){
  if(S.p.fix[c]){no=c;CT.render();return}
  CT.pushHist([[c,S.m[c],S.notes[c]]]);S.notes[c]=S.notes[c]?0:1;
  CT.render();CT.save();
}

/* ---------- affichage ---------- */
const PX=[[20,-.6],[40.6,20],[20,40.6],[-.6,20]],FL=['M20-.6V3.4','M40.6 20H36.6','M20 40.6V36.6','M-.6 20H3.4'];
function pipe(m){
  const ds=range(4).filter(d=>m>>d&1),at=d=>PX[d].join(' ');let p='',end='';
  if(ds.length===1){p=`M20 20L${at(ds[0])}`;end='<circle class="p1" cx="20" cy="20" r="10.6"/><circle class="p2" cx="20" cy="20" r="9.2"/><circle class="p4" cx="20" cy="20" r="6"/><circle class="p5" cx="17.6" cy="17.4" r="1.7"/>'}
  else if(ds.length===2&&ds[1]-ds[0]!==2)p=`M${at(ds[0])}Q20 20 ${at(ds[1])}`;
  else p=ds.map(d=>`M20 20L${at(d)}`).join('');
  const fl=ds.map(d=>FL[d]).join('');
  return `<path class="l1" d="${p}"/><path class="k1" d="${fl}"/><path class="l2" d="${p}"/><path class="k2" d="${fl}"/>${end}<path class="l3" d="${p}"/><path class="l4" d="${p}"/>`;
}
const HUB='<svg class="hub" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12.6" fill="#07323c"/><circle cx="20" cy="20" r="11.2" fill="#e9b23c"/><circle cx="20" cy="20" r="8" fill="#0d6f8c"/><path d="M20 13.2c3 3.8 4.6 6 4.6 8.2a4.6 4.6 0 0 1-9.2 0c0-2.2 1.6-4.4 4.6-8.2z" fill="#c9f3ff"/></svg>';
const LOCK='<svg class="lk" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.8 5.6V4a2.2 2.2 0 0 1 4.4 0v1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="2.4" y="5.4" width="7.2" height="5.2" rx="1.2" fill="currentColor"/></svg>';
function render(S){
  const p=S.p,N=p.w*p.h,B=CT.board,m=cur(S),f=wet(p,m);
  if(!B.classList.contains('tuy')||B._p!==p||B.childElementCount!==N){
    B.className='tuy';B._p=p;
    B.innerHTML=p.b.map((x,c)=>`<div class="tc${p.fix[c]?' fx':''}" data-i="${c}" style="--d:${Math.abs((c/p.w|0)-(p.src/p.w|0))+Math.abs(c%p.w-p.src%p.w)}"><svg class="tp" viewBox="0 0 40 40" aria-hidden="true">${pipe(x)}</svg>${c===p.src?HUB:''}${LOCK}</div>`).join('');
    for(const el of B.children)el._a=0;
  }
  let n=0;
  for(let c=0;c<N;c++){
    const el=B.children[c],sv=el.firstElementChild,g=((S.m[c]*90-el._a)%360+360)%360;
    if(g)el._a+=g===270?-90:g;
    sv.style.transform=`rotate(${el._a}deg)`;
    if(f[c])n++;
    el.classList.toggle('wet',f[c]);el.classList.toggle('lkd',!!S.notes[c]);
    el.classList.toggle('flash',c===CT.flash);el.classList.remove('no');
    if(c===no){void el.offsetWidth;el.classList.add('no')}
  }
  no=-1;CT.flash=-1;
  B.classList.toggle('won',!!S.done&&S.result==='win');
  CT.sub(`${lvl(S)} · ${n}/${N} pièces en eau`);
}

/* ---------- aide graduée ---------- */
const DN=['en haut','à droite','en bas','à gauche'];
const et=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const fixer=(c,k)=>S=>{CT.pushHist([[c,S.m[c],S.notes[c]]]);S.m[c]=k;S.notes[c]=1;return c};
function explain(S){
  const p=S.p,{w,h,sol,b}=p,N=w*h,nb=nbs(w,h),m=cur(S);
  const need=c=>range(4).find(k=>rot(b[c],k)===sol[c]);
  const row=c=>range(w).map(k=>(c/w|0)*w+k);
  /* pièce verrouillée de travers */
  const bad=range(N).filter(c=>S.notes[c]&&m[c]!==sol[c]);
  if(bad.length){
    const c=bad[0];
    return{steps:[
      {text:bad.length>1?`${bad.length} pièces verrouillées sont mal tournées. Commencez par la <b>ligne ${(c/w|0)+1}</b>.`:`Une pièce verrouillée est mal tournée dans la <b>ligne ${(c/w|0)+1}</b>.`,zone:row(c)},
      {text:'C’est cette pièce : elle ne peut pas rester ainsi dans un réseau complet et sans fuite.',zone:row(c),focus:[c]}
    ],apply:fixer(c,need(c)),label:'Corriger'};
  }
  /* on part des pièces rivées et verrouillées, puis on déduit jusqu'à la première pièce qui n'est pas dans le bon sens */
  const st=start(w,h);
  for(let c=0;c<N;c++)if(p.fix[c]||S.notes[c])fixe(st,c,sol[c]);
  for(let k=0;k<N*6;k++){
    const e=next(st,sol,4);if(!e||e.bad)return null;
    if(e.kind!=='seul'||m[e.c]===e.m){step(st,e);continue}
    const c=e.c,kinds=new Set(),say=[],zone=[c],see=[c];
    for(let d=0;d<4;d++)if(nb[c*4+d]>=0)zone.push(nb[c*4+d]);
    for(let d=0;d<4;d++){
      if(!((st.o[c]|st.x[c])>>d&1))continue;
      const y=st.why[c*4+d],op=st.o[c]>>d&1,n=nb[c*4+d];
      if(!y||y.k==='commun'&&y.c===c)continue; /* conséquence de la pièce elle-même */
      kinds.add(y.k);if(n>=0)see.push(n);
      say.push(`${DN[d]}, `+(y.k==='bord'?'c’est le bord'
        :y.k==='sur'?`la voisine, dont le sens est sûr, ${op?'s’ouvre vers elle':'lui tourne le dos'}`
        :y.k==='commun'?`la voisine ${op?'s’ouvre vers elle':'est fermée de ce côté'} dans tous les sens encore possibles`
        :y.k==='bouchons'?'deux bouchons face à face seraient coupés de la source'
        :y.k==='isole'?'un raccord fermerait un morceau de réseau coupé du reste'
        :'un raccord fermerait une boucle'));
    }
    const t1=kinds.has('boucle')?'Le réseau ne fait jamais de boucle : deux pièces déjà reliées par un autre chemin ne se raccordent pas directement.'
      :kinds.has('isole')?'Aucun morceau de réseau ne peut se refermer sur lui-même sans la source. Voyez quels raccords l’enfermeraient.'
      :kinds.has('bouchons')?'Deux bouchons ne se raccordent jamais entre eux : ils resteraient seuls, coupés de la source.'
      :kinds.has('commun')?'Une pièce n’a pas besoin d’être placée pour renseigner ses voisines : un côté peut être ouvert, ou fermé, dans tous ses sens possibles.'
      :kinds.has('sur')?'Les pièces dont le sens est sûr imposent des ouvertures et des fermetures à leurs voisines.'
      :'Un tuyau ne débouche jamais sur le bord de la grille.';
    const op=range(4).filter(d=>e.m>>d&1).map(d=>DN[d]);
    return{steps:[
      {text:`${t1} Dans la zone teintée, une pièce n’a plus qu’un sens possible.`,zone},
      {text:`Pour la pièce cerclée : ${say.join(' ; ')}. Quel sens reste-t-il ?`,zone:see,focus:[c]},
      {text:`Une seule position convient : ${op.length>1?'ouvertures':'ouverture'} ${et(op)}. Tournez la pièce, puis verrouillez-la.`,zone:see,focus:[c]}
    ],apply:fixer(c,need(c)),label:'Tourner et verrouiller'};
  }
  return null;
}

const CSS=`
#app.gm-tuyaux{--sc1:light-dark(#d4eef2,#0c2f39);--sc2:light-dark(#6fb3c1,#04151b);--mk:light-dark(rgba(10,85,105,.1),rgba(130,220,240,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='170' height='170'%3E%3Cg fill='none' stroke='%23000' stroke-width='13'%3E%3Cpath d='M-10 40h60q24 0 24 24v40q0 24 24 24h82M130-10v52q0 20 20 20h30'/%3E%3C/g%3E%3Cpath d='M36 28h9v24h-9zM62 84h24v9H62zM118 20h24v9h-24z'/%3E%3C/svg%3E") center/170px}
.tuy{display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);border-radius:7px;background:light-dark(#c3dbe0,#0b2028);box-shadow:0 0 0 6px light-dark(#3c7f8e,#1b4a57),0 0 0 7.5px light-dark(#1f5966,#0a2730),0 22px 40px -4px var(--shd)}
.tuy .tc{position:relative;background:var(--tx-grain),linear-gradient(150deg,light-dark(#eef7f8,#1b3a45),light-dark(#dbebee,#142d36));box-shadow:inset 0 0 0 .7px light-dark(rgba(20,80,95,.22),rgba(150,220,235,.13))}
.tuy .tp{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;transition:transform .17s ease-out}
.tuy .tp path{fill:none}
.tuy .l1{stroke:light-dark(#35505a,#050f13);stroke-width:15.5}
.tuy .k1{stroke:light-dark(#35505a,#050f13);stroke-width:20}
.tuy .l2{stroke:light-dark(#b9c9cf,#8299a2);stroke-width:12.6}
.tuy .k2{stroke:light-dark(#d9e4e8,#a5bac2);stroke-width:17}
.tuy .l3{stroke:light-dark(#54707a,#1d323a);stroke-width:6.6;transition:stroke .2s}
.tuy .l4{stroke:rgba(255,255,255,.14);stroke-width:1.6;transition:stroke .2s}
.tuy .p1{fill:light-dark(#35505a,#050f13)}.tuy .p2{fill:light-dark(#b9c9cf,#8299a2)}.tuy .p4{fill:light-dark(#54707a,#1d323a);transition:fill .2s}.tuy .p5{fill:rgba(255,255,255,.3)}
.tuy .wet .l2,.tuy .wet .p2{stroke:light-dark(#a9dcec,#7fc4d8)}
.tuy .wet .p2{fill:light-dark(#a9dcec,#7fc4d8);stroke:none}
.tuy .wet .l3{stroke:light-dark(#0a9be0,#2fc0ff)}
.tuy .wet .p4{fill:light-dark(#0a9be0,#2fc0ff)}
.tuy .wet .l4{stroke:rgba(255,255,255,.75)}
.tuy .wet .p5{fill:#fff}
.tuy .hub{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 1px 1.5px rgba(0,20,30,.5))}
.tuy .lk{display:none;position:absolute;right:1px;top:1px;width:30%;height:30%;color:light-dark(#8a4b00,#ffcf7a);pointer-events:none}
.tuy .lkd{background:linear-gradient(150deg,light-dark(#fbeccb,#4b3d1d),light-dark(#f0dba9,#3a2f15))}
.tuy .lkd .lk{display:block}
.tuy .fx{background:radial-gradient(circle at 12% 12%,var(--rv) 0 5%,transparent 6.5%),radial-gradient(circle at 88% 12%,var(--rv) 0 5%,transparent 6.5%),radial-gradient(circle at 12% 88%,var(--rv) 0 5%,transparent 6.5%),radial-gradient(circle at 88% 88%,var(--rv) 0 5%,transparent 6.5%),linear-gradient(150deg,light-dark(#cfdadd,#34505b),light-dark(#b8c8cd,#28414b));--rv:light-dark(#4c646d,#b9ced6)}
.tuy .no .tp{animation:tuyno .28s ease}
@keyframes tuyno{25%{translate:-2.5px 0}75%{translate:2.5px 0}}
.tuy.won .tc{animation:tuywin .5s ease both;animation-delay:calc(var(--d)*45ms)}
@keyframes tuywin{45%{filter:brightness(1.3)}}
@media(prefers-reduced-motion:reduce){.tuy .tp,.tuy .tp *{transition:none}.tuy .tp,.tuy.won .tc{animation:none!important}}`;

/* vignette : pièces du jeu dessinées en couleurs fixes */
const vp=(x,y,m,on)=>{
  const ds=range(4).filter(d=>m>>d&1),at=d=>PX[d].join(' '),p=ds.length===2&&ds[1]-ds[0]!==2?`M${at(ds[0])}Q20 20 ${at(ds[1])}`:ds.map(d=>`M20 20L${at(d)}`).join(''),fl=ds.map(d=>FL[d]).join('');
  const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,wa=on?'#1fb0f5':'#3b5661',me=on?'#b5e4f2':'#c3d2d8',one=ds.length===1;
  return `<g transform="translate(${x} ${y}) scale(.8)">${L(p,'#0a2b35',16)}${L(fl,'#0a2b35',20)}${L(p,me,12.6)}${L(fl,'#e4eef1',17)}${one?`<circle cx="20" cy="20" r="11" fill="#0a2b35"/><circle cx="20" cy="20" r="9.4" fill="${me}"/><circle cx="20" cy="20" r="6" fill="${wa}"/>`:''}${L(p,wa,6.6)}${L(p,on?'#dff7ff':'#6f8a95',1.6)}</g>`;
};
const spec={
  name:'Tuyaux',alias:'Tout raccorder',fam:'petits',ord:8,pal:'sea',noun:'partie',
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}`,
  rule:'Tournez les morceaux de tuyau pour former un seul réseau sans fuite, relié à la source.',
  rules:`<ul><li>Chaque case contient un morceau de tuyau, qui tourne sur place par quarts de tour.</li><li>Chaque ouverture doit rejoindre celle de la case voisine : aucune ne donne sur le bord ni sur une paroi.</li><li>Toutes les pièces forment un seul réseau, relié à la source du centre, et ce réseau ne fait jamais de boucle.</li></ul><p>Touchez une pièce pour la tourner d’un quart de tour. Appuyez longuement dessus, ou choisissez l’outil « Verrou », pour bloquer une pièce dont vous êtes sûr. L’eau remplit les tuyaux raccordés à la source ; une pièce rivée aux quatre coins est donnée et ne tourne pas.</p><p>De 5 × 6 en facile à 9 × 12 en expert. Chaque grille a une seule solution, qui se trouve par déduction, sans rien supposer : commencez par les bords, puis suivez les pièces sûres. En difficile et en expert, il faut le plus souvent aussi repérer les raccords qui fermeraient une boucle ou isoleraient un morceau. L’indice explique la déduction suivante.</p>`,
  vignette:`<defs><linearGradient id="v-tuyaux-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3f9fb4"/><stop offset="1" stop-color="#0c4a56"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-tuyaux-b)"/><g fill="none" stroke="#fff" stroke-opacity=".13"><path d="M32 0v96M64 0v96M0 32h96M0 64h96"/></g>${vp(0,0,6,1)}${vp(32,0,8,1)}${vp(64,0,5,0)}${vp(0,32,3,1)}${vp(32,32,12,1)}${vp(64,32,9,0)}${vp(0,64,2,0)}${vp(32,64,3,1)}${vp(64,64,8,1)}<circle cx="48" cy="48" r="11.5" fill="#07323c"/><circle cx="48" cy="48" r="10" fill="#f0bb45"/><circle cx="48" cy="48" r="7" fill="#0d6f8c"/><path d="M48 42.4c2.6 3.2 4 5.1 4 7a4 4 0 0 1-8 0c0-1.9 1.4-3.8 4-7z" fill="#d4f5ff"/>`,
  glyph:`<g fill="none" stroke="#fff" stroke-width="7"><path d="M4 14h12q8 0 8 8v4q0 8 8 8h12"/><path d="M36 4v12" stroke-opacity=".5"/></g><path d="M4 8h4v12H4zM40 28h4v12h-4zM30 4h12v4H30z" fill="#fff"/><circle cx="36" cy="18" r="5" fill="#fff" fill-opacity=".5"/>`,
  snapKeys:['m','notes'],histMax:600,
  setup(ct){CT=ct;ct.css(CSS)},
  gen,
  init:p=>({m:new Array(p.w*p.h).fill(0),notes:new Array(p.w*p.h).fill(0),verrou:false}),
  render,
  fit(S,W,H){
    const {w,h}=S.p,cs=Math.max(20,Math.min(64,Math.floor(Math.min(W/w,H/h))));
    CT.cs=cs;CT.board.style.cssText=`--w:${w};--cs:${cs}px`;
  },
  tools:(S,{undo,hint})=>`<div class="trow">${undo}${CT.gb('verrou','<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.5" rx="2.4"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>','Verrou',S.verrou)}${hint}</div>`,
  act(S,x){if(x==='verrou'&&!S.done){S.verrou=!S.verrou;CT.tools();CT.save()}},
  down(S,e){
    drop();
    const el=CT.cellAt(e);if(!el)return;
    const c=+el.dataset.i,q={S,c,x:e.clientX,y:e.clientY,long:true,tm:0};
    CT.capture(e);
    q.tm=setTimeout(()=>{
      if(press!==q)return;
      if(CT.S!==S||S.done||CT.view!=='game'){press=null;return}
      if(q.long){press=null;lock(S,c)}
    },430);
    press=q;
  },
  move(S,e){if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press.long=false},
  up(S,e,cancel){
    const q=press;drop();if(!q||q.S!==S||cancel)return;
    const el=CT.cellAt(e);if(!el||+el.dataset.i!==q.c)return;
    if(S.verrou)lock(S,q.c);else rotate(S,q.c);
  },
  explain,won,
  finish(){drop()}
};
(window.CTQ=window.CTQ||[]).push(['tuyaux',spec]);
})();
