/* Casse-tête : Galaxies (Zones symétriques). Découper la grille en zones d'un seul tenant, chacune autour d'un seul centre,
   qui la laisse inchangée par demi-tour.
   Coordonnées d'un centre en demi-cases : [y,x], impair = milieu d'une case, pair = trait entre deux cases (1 à 2h-1, 1 à 2w-1).
   p = {w,h,ctr:[[y,x],…],sol:[centre de chaque case],col:[teinte de chaque centre]}
   S.st = {o:[centre de chaque case, -1 : libre]} ; les cases sous un centre lui sont rattachées dès le départ.
   Une case et sa symétrique sont toujours rattachées ou libérées ensemble. */
(()=>{
let CT,drag=null,sel=-1,selS=null,warn=[],ask=false,warnT=0,warnS=null,litS=null,litOn=[]; /* litOn : zones déjà allumées au dernier dessin */
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const any=a=>a[Math.random()*a.length|0];
/* largeur, hauteur, taille maximale d'une zone, rang de déduction admis, rang demandé */
const CFG={facile:[5,5,7,1,1],moyen:[6,7,9,2,2],difficile:[7,9,12,3,2],expert:[9,11,15,4,4]};
const pl=(n,s)=>n>1?s+'s':s;

/* ---------- structure ---------- */
function under(y,x,w){
  const f=v=>v%2?[(v-1)/2]:[v/2-1,v/2],o=[];
  for(const r of f(y))for(const k of f(x))o.push(r*w+k);
  return o;
}
const MC=new WeakMap();
function model(p){
  let G=MC.get(p);if(G)return G;
  const {w,h,ctr}=p,N=w*h,K=ctr.length;
  const sy=ctr.map(([y,x])=>{const s=new Int16Array(N);for(let c=0;c<N;c++){const r=y-1-(c/w|0),k=x-1-c%w;s[c]=r>=0&&r<h&&k>=0&&k<w?r*w+k:-1}return s});
  const cc=ctr.map(([y,x])=>under(y,x,w)),lock=new Int16Array(N).fill(-1);
  cc.forEach((l,i)=>{for(const c of l)lock[c]=i});
  G={w,h,N,K,O:CT.nbr(w,h).o,sy,cc,lock};MC.set(p,G);return G;
}

/* ---------- déductions ----------
   Rang 1 : une case qu'un seul centre peut atteindre (symétrique dans la grille, libre, et chemin possible).
   Rang 2 : une case rattachée mais isolée, ou un centre, n'a qu'une sortie pour se rejoindre. Rang 3 : passage obligé plus loin sur le chemin.
   Rang 4 : élimination directe, un centre de trop pour une case parce qu'il en couperait aussitôt une autre. Jamais d'hypothèse.
   Chaque déduction rattache au moins une case et sa symétrique : l'aide avance toujours. */
/* cases que le centre i peut encore atteindre ; ban : case supposée refusée, avec sa symétrique */
function reach(G,o,i,ban=-1){
  const s=new Uint8Array(G.N),q=G.cc[i].slice(),sy=G.sy[i];for(const c of q)s[c]=1;
  for(let j=0;j<q.length;j++)for(const y of G.O[q[j]]){
    if(s[y])continue;const z=sy[y];
    if(z<0||(o[y]>=0&&o[y]!==i)||(o[z]>=0&&o[z]!==i)||(ban>=0&&(y===ban||z===ban)))continue;
    s[y]=1;q.push(y);
  }
  return{q,s};
}
/* cases de la zone i reliées à son centre par des cases déjà rattachées */
function linked(G,o,i){
  const s=new Uint8Array(G.N),q=G.cc[i].slice();for(const c of q)s[c]=1;
  for(let j=0;j<q.length;j++)for(const y of G.O[q[j]])if(!s[y]&&o[y]===i){s[y]=1;q.push(y)}
  return{q,s};
}
/* conséquence immédiate et interdite du rattachement de c à i, ou null */
function clash(G,o,R,cnt,c,i){
  const z=G.sy[i][c],o2=o.slice(),n2=cnt.slice(),old=[];o2[c]=i;o2[z]=i;
  for(let j=0;j<G.K;j++){
    if(j===i||!(R[j].s[c]||R[j].s[z]))continue;
    const r=reach(G,o2,j);
    for(const x of R[j].q){if(r.s[x])continue;if(o[x]===j)return{k:'coupe',j,x};n2[x]--;old.push(x)}
  }
  for(const x of old)if(o2[x]<0&&!n2[x])return{k:'orphelin',x};
  return null;
}
/* déductions du plus petit rang disponible ([] : aucune, null : impossibilité) ; quick : la première suffit au rang 4 */
function ded(G,o,max,quick){
  const {N,K,O,sy}=G,R=[],cnt=new Uint8Array(N),who=new Int16Array(N),D=[];
  for(let i=0;i<K;i++){const r=reach(G,o,i);R.push(r);for(const c of r.q){cnt[c]++;who[c]=i}}
  for(let c=0;c<N;c++){
    if(o[c]>=0){if(!R[o[c]].s[c])return null;continue}
    if(!cnt[c])return null;
    if(cnt[c]===1){const i=who[c];D.push({t:1,kind:'seul',i,cells:[c,sy[i][c]]})}
  }
  if(D.length||max<2)return D;
  const far=[];
  for(let i=0;i<K;i++){
    const L=linked(G,o,i),done=new Uint8Array(N);
    for(let c=0;c<N;c++){
      if(o[c]!==i||L.s[c]||done[c])continue;
      const T=[c];done[c]=1;for(const a of T)for(const y of O[a])if(o[y]===i&&!done[y]){done[y]=1;T.push(y)}
      far.push({i,T,L:L.q});
      const outs=l=>[...new Set(l.flatMap(a=>O[a]).filter(y=>o[y]<0&&R[i].s[y]))];
      const a=outs(T),b=outs(L.q);let x=-1;
      if(a.length===1)x=a[0];else if(b.length&&b.every(y=>y===b[0]||y===sy[i][b[0]]))x=b[0];
      if(x>=0)D.push({t:2,kind:'sortie',i,T,L:L.q,cells:[x,sy[i][x]]});
    }
  }
  if(D.length||max<3)return D;
  for(const {i,T,L} of far)for(const x of R[i].q)
    if(o[x]<0&&x<sy[i][x]&&!reach(G,o,i,x).s[T[0]])D.push({t:3,kind:'passage',i,T,L,cells:[x,sy[i][x]]});
  if(D.length||max<4)return D;
  for(let c=0;c<N;c++){
    if(o[c]>=0||cnt[c]>3)continue;
    const no=[],yes=[];
    for(let i=0;i<K&&yes.length<2;i++){if(!R[i].s[c])continue;const x=clash(G,o,R,cnt,c,i);if(x)no.push({i,...x});else yes.push(i)}
    if(yes.length!==1)continue;
    D.push({t:4,kind:'exclu',i:yes[0],cells:[c,sy[yes[0]][c]],no});if(quick)return D;
  }
  return D;
}
/* résolution complète depuis les seuls centres */
function run(p,max){
  const G=model(p),o=G.lock.slice();let t=1;
  for(let k=0;k<400;k++){
    const D=ded(G,o,max,true);if(!D||!D.length)break;
    if(D[0].t>t)t=D[0].t;
    for(const d of D)for(const c of d.cells)o[c]=d.i;
  }
  const und=range(G.N).filter(c=>o[c]<0);
  return{ok:!und.length,t,und};
}

/* ---------- génération ---------- */
const single=(c,w)=>({y:2*(c/w|0)+1,x:2*(c%w)+1,c:[c]});
/* zone symétrique tirée au hasard autour de la case libre c, de `goal` cases environ ; null si le centre tiré n'a pas la place */
function grow(w,h,O,own,c,goal){
  const y=2*(c/w|0)+1+(Math.random()*3|0)-1,x=2*(c%w)+1+(Math.random()*3|0)-1;
  if(y<1||x<1||y>2*h-1||x>2*w-1)return null;
  const cells=under(y,x,w);if(cells.some(a=>own[a]>=0))return null;
  const inz=new Set(cells),opp=b=>{const r=y-1-(b/w|0),k=x-1-b%w;return r>=0&&r<h&&k>=0&&k<w?r*w+k:-1};
  while(cells.length<goal){
    const fr=[];
    for(const a of cells)for(const b of O[a]){if(own[b]>=0||inz.has(b))continue;const s=opp(b);if(s>=0&&own[s]<0)fr.push(b)}
    if(!fr.length)break;
    const b=any(fr),s=opp(b);for(const a of [b,s])if(!inz.has(a)){inz.add(a);cells.push(a)}
  }
  return{y,x,c:cells};
}
/* réunion de deux zones voisines si elle est encore symétrique autour d'un centre situé dans la zone, sinon null */
function join(a,b,w){
  const c=a.c.concat(b.c),rs=c.map(v=>v/w|0),ks=c.map(v=>v%w),s=new Set(c);
  const y=Math.min(...rs)+Math.max(...rs)+1,x=Math.min(...ks)+Math.max(...ks)+1;
  for(let i=0;i<c.length;i++)if(!s.has((y-1-rs[i])*w+x-1-ks[i]))return null;
  return under(y,x,w).every(v=>s.has(v))?{y,x,c}:null;
}
/* complète les zones Z0 en un découpage de toute la grille */
function fill(w,h,Z0,mz){
  const N=w*h,O=CT.nbr(w,h).o,own=new Int16Array(N).fill(-1),Z=Z0.slice();
  Z.forEach((z,i)=>{for(const c of z.c)own[c]=i});
  for(const c of shuffle(range(N))){
    if(own[c]>=0)continue;
    const goal=3+(Math.random()*(mz-2)|0);let best=single(c,w);
    for(let t=0;t<7&&best.c.length<goal;t++){const z=grow(w,h,O,own,c,goal);if(z&&z.c.length>best.c.length)best=z}
    for(const x of best.c)own[x]=Z.length;Z.push(best);
  }
  /* petites zones réunies à une voisine quand la symétrie le permet */
  for(let i=0;i<Z.length;i++){
    const a=Z[i];if(!a||a.c.length>2)continue;
    const js=new Set();for(const c of a.c)for(const y of O[c])if(own[y]!==i)js.add(own[y]);
    for(const j of js){
      const u=join(a,Z[j],w);if(!u||u.c.length>mz)continue;
      for(const c of Z[j].c)own[c]=i;Z[j]=null;Z[i]=u;i--;break;
    }
  }
  return Z.filter(Boolean);
}
function pack(w,h,Z){
  const sol=new Array(w*h).fill(-1);Z.forEach((z,i)=>{for(const c of z.c)sol[c]=i});
  return{w,h,ctr:Z.map(z=>[z.y,z.x]),sol};
}
/* teintes différentes pour deux zones voisines de la solution */
function tint(p){
  const {w,h,sol,ctr}=p,O=CT.nbr(w,h).o,nb=ctr.map(()=>new Set()),col=ctr.map(()=>-1);
  for(let c=0;c<w*h;c++)for(const y of O[c])if(sol[y]!==sol[c])nb[sol[c]].add(sol[y]);
  ctr.forEach((_,i)=>{const used=new Set([...nb[i]].map(j=>col[j])),fr=range(6).filter(k=>!used.has(k));col[i]=fr.length?any(fr):i%6});
  p.col=col;return p;
}
function gen(d){
  const [w,h,mz,max,min]=CFG[d],t0=Date.now();let best=null,bs=-1;
  const cost=(Z,r)=>r.und.length+.4*Z.reduce((s,z)=>s+(z.c.length===1?1:0),0);
  for(let at=0;at<500;at++){
    const el=Date.now()-t0;if(best&&(bs>=min||el>1200))break;
    let Z=fill(w,h,[],mz),p=pack(w,h,Z),r=run(p,max);
    /* retouches : on efface une zone indécise et une ou deux voisines, puis on recompose ce morceau ;
       si le temps manque, la zone indécise éclate en zones d'une case (plus de centres, donc plus facile) */
    while(!r.ok){
      const el=Date.now()-t0,late=el>1900;if(best&&el>1200)break;
      const a=p.sol[any(r.und)];let Y;
      if(late)Y=[...Z.filter((_,i)=>i!==a),...Z[a].c.map(c=>single(c,w))];
      else{
        const O=CT.nbr(w,h).o,out=new Set([a]);
        const js=shuffle([...new Set(Z[a].c.flatMap(c=>O[c]).map(c=>p.sol[c]))].filter(j=>j!==a));
        for(const j of js.slice(0,1+(Math.random()*2|0)))out.add(j);
        Y=fill(w,h,Z.filter((_,i)=>!out.has(i)),mz);
      }
      const p2=pack(w,h,Y),r2=run(p2,max);
      if(late||cost(Y,r2)<=cost(Z,r)){Z=Y;p=p2;r=r2}
    }
    if(r.ok&&r.t>bs){bs=r.t;best=p}
  }
  return tint(best);
}

/* ---------- partie ---------- */
const lvl=S=>CT.LL(spec,S.diff);
const curSel=S=>selS===S&&!S.done?sel:-1;
const pick=(S,i)=>{sel=i;selS=S};
/* état des zones : lit (d'un seul tenant et qui ne peut plus grandir), loose (cases pas encore reliées), dead (liaison devenue impossible) */
function zones(S){
  const G=model(S.p),o=S.st.o,kn=range(G.K).map(()=>[]);
  for(let c=0;c<G.N;c++)if(o[c]>=0)kn[o[c]].push(c);
  return kn.map((l,i)=>{
    const R=reach(G,o,i),L=linked(G,o,i),loose=l.filter(c=>!L.s[c]);
    return{cells:l,loose,dead:loose.filter(c=>!R.s[c]),lit:!loose.length&&R.q.every(c=>o[c]===i)};
  });
}
function cellOf(S,e){
  const b=CT.board.getBoundingClientRect(),{w,h}=S.p,r=Math.floor((e.clientY-b.top)/CT.cs),k=Math.floor((e.clientX-b.left)/CT.cs);
  return r<0||k<0||r>=h||k>=w?-1:r*w+k;
}
function refuse(S,cells,msg){
  warn=cells;ask=!!msg;warnS=S;clearTimeout(warnT);
  warnT=setTimeout(()=>{warn=[];ask=false;if(CT.S===S&&!S.done&&CT.view==='game')CT.render()},550);
}
/* rattache x et sa symétrique au centre i ; seules des cases libres se prennent. Vrai si la grille change */
function attach(S,i,x){
  const G=model(S.p),o=S.st.o,z=G.sy[i][x];
  if(o[x]>=0)return false;
  if(z<0||o[z]>=0){refuse(S,z<0?[x]:[x,z]);return false}
  if(!drag||!drag.ch)CT.snap();
  if(drag)drag.ch=true;
  S.st.o[x]=i;S.st.o[z]=i;return true;
}
function render(S){
  const p=S.p,G=model(p),{w,h,ctr,col}=p,N=G.N,o=S.st.o,cs=CT.cs,Z=zones(S),on=curSel(S),B=c=>`M${c%w*cs} ${(c/w|0)*cs}h${cs}v${cs}h${-cs}z`;
  let defs='',body='',wall='',link='',cells='',pts='',lit=0,cov=0;
  const soft=Z.map(()=>''),was=litS===S?litOn:Z.map(z=>z.lit); /* seules les zones qui viennent de s'allumer s'animent */
  if(warnS!==S){warn=[];ask=false}
  for(let c=0;c<N;c++){
    if(o[c]>=0)cov++;
    const r=c/w|0,k=c%w;
    for(const [ok,y,seg] of [[k<w-1,c+1,`M${(k+1)*cs} ${r*cs}v${cs}`],[r<h-1,c+w,`M${k*cs} ${(r+1)*cs}h${cs}`]]){
      if(!ok||o[c]===o[y])continue;
      if(o[c]>=0&&o[y]>=0)wall+=seg;else soft[Math.max(o[c],o[y])]+=seg;
    }
    let cl='cell';
    if(c===CT.flash)cl+=' flash';
    if(drag&&drag.S===S&&drag.i<0&&drag.mv&&drag.path.includes(c))cl+=' pend';
    if(warn.includes(c))cl+=' no';
    cells+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}"></div>`;
  }
  Z.forEach((z,i)=>{
    const [y,x]=ctr[i],cx=x*cs/2,cy=y*cs/2,v=`--c:var(--gx${col[i]})`,d=z.cells.map(B).join('');
    if(z.lit){
      lit++;const far=Math.max(...z.cells.map(c=>Math.hypot((c%w+.5)*cs-cx,((c/w|0)+.5)*cs-cy)))+cs*.7;
      defs+=`<radialGradient id="gx-g${i}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${far.toFixed(1)}"><stop offset="0" style="stop-color:color-mix(in srgb,var(--gx${col[i]}) 45%,#fff)"/><stop offset=".35" style="stop-color:var(--gx${col[i]})"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--gx${col[i]}) 45%,#0b1030)"/></radialGradient>`;
    }
    body+=`<path class="gx-z${z.lit?' lit':''}" style="${v}" d="${d}"${z.lit?` fill="url(#gx-g${i})"`:''}/>`;
    if(soft[i])body+=`<path class="gx-s" style="${v}" d="${soft[i]}"/>`;
    if(z.loose.length){
      body+=`<path class="gx-l" d="${z.loose.map(c=>`M${(c%w+.15)*cs} ${((c/w|0)+.85)*cs}l${cs*.7} ${-cs*.7}`).join('')}"/>`;
      link+=`<path class="gx-k${z.dead.length?' bad':''}" style="${v}" d="${z.loose.map(c=>`M${cx} ${cy}L${(c%w+.5)*cs} ${((c/w|0)+.5)*cs}`).join('')}"/>`;
    }
    if(z.dead.length)link+=`<path class="gx-x" d="${z.dead.map(c=>`M${(c%w+.3)*cs} ${((c/w|0)+.3)*cs}l${cs*.4} ${cs*.4}m0 ${-cs*.4}l${-cs*.4} ${cs*.4}`).join('')}"/>`;
    pts+=`<i class="gx-c${z.lit?' lit':''}${z.lit&&!was[i]?' new':''}${i===on?' on':''}" data-z="${i}" style="left:${cx}px;top:${cy}px;${v}">${z.lit?'<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-12C1.4-3.4 3.4-1.4 12 0 3.4 1.4 1.4 3.4 0 12-1.4 3.4-3.4 1.4-12 0-3.4-1.4-1.4-3.4 0-12z"/></svg>':''}</i>`;
  });
  litS=S;litOn=Z.map(z=>z.lit);
  CT.board.className='galax'+(S.done?' won':'')+(ask?' ask':'');
  CT.board.innerHTML=`<svg class="gx-v" width="${w*cs}" height="${h*cs}" viewBox="0 0 ${w*cs} ${h*cs}" aria-hidden="true"><defs>${defs}</defs>${body}<path class="gx-w2" d="${wall}"/><path class="gx-w" d="${wall}"/>${link}</svg>${cells}${pts}`;
  CT.flash=-1;
  CT.sub(`${lvl(S)} · ${lit}/${ctr.length} galaxies · ${cov}/${N} cases`);
}

/* ---------- aide graduée ---------- */
function near(p,c,d){const {w,h}=p,r=c/w|0,k=c%w,o=[];for(let a=Math.max(0,r-d);a<=Math.min(h-1,r+d);a++)for(let b=Math.max(0,k-d);b<=Math.min(w-1,k+d);b++)o.push(a*w+b);return o}
function explain(S){
  const p=S.p,G=model(p),{w,sol,ctr}=p,{N,K,O,sy}=G,o=S.st.o,zs=i=>`[data-z="${i}"]`,mine=i=>range(N).filter(c=>o[c]===i);
  const set=(cells,i)=>S=>{CT.snap();for(const c of cells)S.st.o[c]=i;if(i>=0)pick(S,i);return cells[0]};
  const wrong=range(N).filter(c=>o[c]>=0&&o[c]!==sol[c]);
  if(wrong.length){
    const i=o[wrong[0]],W=wrong.filter(c=>o[c]===i),z=mine(i),many=new Set(wrong.map(c=>o[c])).size;
    return{steps:[
      {text:many>1?`${many} zones ont pris des cases qui ne leur reviennent pas. Commencez par vérifier celle-ci.`:'Une zone a pris des cases qui ne lui reviennent pas. Vérifiez celle-ci.',zone:z,selFocus:zs(i)},
      {text:'Avec les cases cerclées dans cette zone, la grille ne peut plus se terminer : elles vont à un autre centre. Libérez-les.',zone:z,focus:W}
    ],apply:set(W,-1),label:'Corriger'};
  }
  const D=ded(G,o,4,false);
  if(!D||!D.length){ /* ne devrait pas arriver : la grille a été vérifiée avec les mêmes déductions */
    const c=range(N).find(c=>o[c]<0);if(c===undefined)return null;const i=sol[c],cl=[c,sy[i][c]];
    return{steps:[{text:'Comparez les centres qui peuvent encore atteindre cette case.',zone:near(p,c,1),focus:[c]},{text:'Elle revient au centre entouré, avec sa symétrique.',focus:cl,selFocus:zs(i)}],apply:set(cl,i)};
  }
  const t=D[0].t;
  if(t===1){
    /* la plus facile à voir : peu de centres écartés par un chemin coupé, et case voisine de sa zone */
    const why=(c,j)=>{const z=sy[j][c];return z<0?'hors':o[z]>=0&&o[z]!==j?'pris':'loin'};
    let best=null,bv=1e9;
    for(const d of D){const c=d.cells[0];let v=O[c].some(y=>o[y]===d.i)?0:3;for(let j=0;j<K;j++)if(j!==d.i&&why(c,j)==='loin')v+=2;if(v<bv){bv=v;best=d}}
    const {i,cells}=best,c=cells[0],dist=j=>Math.hypot(ctr[j][0]-2*(c/w|0)-1,ctr[j][1]-2*(c%w)-1);
    const js=range(K).filter(j=>j!==i).sort((a,b)=>dist(a)-dist(b)).slice(0,3),n={hors:0,pris:0,loin:0};for(const j of js)n[why(c,j)]++;
    const say=[['hors','sa symétrique sortirait de la grille'],['pris','sa symétrique tomberait sur une case déjà prise'],['loin','aucun chemin libre ne mène jusqu’à elle']].filter(([k])=>n[k]).map(([k,s])=>`pour ${n[k]} centre${n[k]>1?'s':''} voisin${n[k]>1?'s':''}, ${s}`);
    return{steps:[
      {text:'Dans la zone teintée, une case ne peut appartenir qu’à un seul centre. Pour chaque centre voisin, cherchez où tomberait la case symétrique.',zone:near(p,c,1)},
      {text:`Examinez la case cerclée.${say.length?` ${say.join(' ; ').replace(/^p/,'P')}.`:''} Quel centre reste-t-il ?`,zone:near(p,c,1),focus:[c]},
      {text:'Seul le centre entouré peut l’atteindre : la case lui revient, et sa symétrique aussi.',zone:mine(i),focus:cells,selFocus:zs(i)}
    ],apply:set(cells,i),kind:'seul'};
  }
  if(t<4){
    const d=D.reduce((a,b)=>b.T.length+b.L.length<a.T.length+a.L.length?b:a),z=[...d.T,...d.L];
    return{steps:[
      {text:'Des cases sont rattachées à ce centre sans lui être encore reliées. Par où peut passer la liaison ?',zone:z,selFocus:zs(d.i)},
      {text:t===2?'D’un côté, il ne reste qu’une sortie : toutes les autres cases sont prises, ou leur symétrique l’est.':'Suivez tous les chemins possibles, sans oublier que chaque case prise entraîne sa symétrique : ils passent tous par un même endroit.',zone:z,selFocus:zs(d.i)},
      {text:'La liaison passe forcément par ici : la case et sa symétrique reviennent à ce centre.',zone:z,focus:d.cells,selFocus:zs(d.i)}
    ],apply:set(d.cells,d.i),kind:d.kind};
  }
  const d=D.reduce((a,b)=>b.no.length<a.no.length?b:a),c=d.cells[0],all=[d.i,...d.no.map(x=>x.i)].sort((a,b)=>a-b);
  return{steps:[
    {text:'Aucune case n’a un centre unique. Mais dans la zone teintée, l’une hésite entre quelques centres dont un seul convient.',zone:near(p,c,1)},
    {text:`La case cerclée est accessible à ${all.length} ${pl(all.length,'centre')}, entourés. Pour chacun, regardez quelles cases elle prendrait avec sa symétrique, et ce qui resterait aux voisines.`,zone:near(p,c,1),focus:[c],selFocus:all.map(zs).join(',')},
    ...d.no.map(x=>({text:`Si le centre entouré prenait les deux cases teintées, la case cerclée ${x.k==='coupe'?'serait coupée de son propre centre':'ne pourrait plus être atteinte par aucun centre'}. Ce centre est donc exclu.`,zone:[c,sy[x.i][c]],focus:[x.x],selFocus:zs(x.i)})),
    {text:'Il ne reste qu’un centre possible : la case lui revient, et sa symétrique aussi.',zone:mine(d.i),focus:d.cells,selFocus:zs(d.i)}
  ],apply:set(d.cells,d.i),kind:'exclu'};
}

const CSS=`
#app.gm-galaxies{color-scheme:dark;--sl:0%;--sc1:#080d28;--sc2:#1c1140;--sx:radial-gradient(1.5px 1.5px at 9% 17%,#fff,transparent),radial-gradient(1.1px 1.1px at 23% 6%,#bcd0ff,transparent),radial-gradient(1.7px 1.7px at 66% 11%,#ffe6b8,transparent),radial-gradient(1.2px 1.2px at 91% 24%,#fff,transparent),radial-gradient(1.3px 1.3px at 4% 48%,#cfe0ff,transparent),radial-gradient(1.5px 1.5px at 96% 57%,#fff,transparent),radial-gradient(1.2px 1.2px at 38% 90%,#ffd9ec,transparent),radial-gradient(1.6px 1.6px at 14% 83%,#fff,transparent),radial-gradient(1.2px 1.2px at 77% 88%,#bcd0ff,transparent),radial-gradient(1px 1px at 49% 3%,#fff,transparent),radial-gradient(1px 1px at 84% 74%,#fff,transparent),radial-gradient(65% 30% at 90% 6%,rgba(70,120,255,.3),transparent),radial-gradient(70% 34% at 4% 92%,rgba(190,70,200,.26),transparent)}
.galax{--gx0:#5f9dff;--gx1:#ff7fa9;--gx2:#58d6a6;--gx3:#ffb950;--gx4:#b18cff;--gx5:#46cfe3;display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);isolation:isolate;border-radius:6px;background:radial-gradient(1.2px 1.2px at 22% 31%,rgba(255,255,255,.55),transparent),radial-gradient(1px 1px at 71% 18%,rgba(255,255,255,.5),transparent),radial-gradient(1.2px 1.2px at 54% 66%,rgba(255,255,255,.45),transparent),radial-gradient(1px 1px at 12% 79%,rgba(255,255,255,.5),transparent),radial-gradient(1px 1px at 88% 83%,rgba(255,255,255,.45),transparent),linear-gradient(165deg,#141b45,#0a0e28);
box-shadow:0 0 0 2px #c3cdf5,0 0 0 8px #37427f,0 0 0 9.5px #1a2150,0 0 34px 4px rgba(90,120,255,.22),0 22px 44px -4px rgba(0,0,0,.75)}
.galax .gx-v{position:absolute;left:0;top:0;pointer-events:none}
.galax .cell{position:relative;box-shadow:inset 0 0 0 .5px rgba(180,200,255,.17)}
.galax .cell.pend{background:rgba(255,255,255,.22);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.6)}
.galax .cell.no::after{content:"";position:absolute;inset:24%;background:linear-gradient(45deg,transparent 43%,#ff7a6b 43% 57%,transparent 57%),linear-gradient(-45deg,transparent 43%,#ff7a6b 43% 57%,transparent 57%)}
.galax .cell.no{box-shadow:inset 0 0 0 2px #ff7a6b}
.galax .gx-z:not(.lit){fill:var(--c);fill-opacity:.27}
.galax .gx-z.lit{fill-opacity:.88}
.galax .gx-s{fill:none;stroke:var(--c);stroke-width:2;stroke-opacity:.75;stroke-dasharray:4 3}
.galax .gx-w2{fill:none;stroke:#060a20;stroke-width:5;stroke-opacity:.6;stroke-linecap:round}
.galax .gx-w{fill:none;stroke:#e6ecff;stroke-width:2.2;stroke-linecap:round}
.galax .gx-l{fill:none;stroke:#fff;stroke-opacity:.35;stroke-width:1.6;stroke-linecap:round}
.galax .gx-k{fill:none;stroke:color-mix(in srgb,var(--c) 60%,#fff);stroke-width:1.8;stroke-dasharray:1.5 5;stroke-linecap:round}
.galax .gx-k.bad{stroke:#ff7a6b}
.galax .gx-x{fill:none;stroke:#ff7a6b;stroke-width:3;stroke-linecap:round}
.galax .gx-c{position:absolute;width:calc(var(--cs)*.32);height:calc(var(--cs)*.32);margin:calc(var(--cs)*-.16) 0 0 calc(var(--cs)*-.16);border-radius:50%;background:radial-gradient(circle at 40% 34%,#fff 30%,color-mix(in srgb,var(--c) 55%,#fff));box-shadow:0 0 0 1.5px rgba(6,10,32,.75),0 0 9px 2px color-mix(in srgb,var(--c) 70%,transparent);pointer-events:none}
.galax .gx-c.on{box-shadow:0 0 0 2px #0a0e28,0 0 0 4.5px #fff,0 0 14px 5px var(--c)}
.galax .gx-c.lit{width:calc(var(--cs)*.56);height:calc(var(--cs)*.56);margin:calc(var(--cs)*-.28) 0 0 calc(var(--cs)*-.28);background:none;box-shadow:none}
.galax .gx-c.lit svg{display:block;width:100%;height:100%;fill:#fff;overflow:visible;stroke:rgba(10,14,40,.5);stroke-width:1.2;filter:drop-shadow(0 0 3px #fff)}
.galax .gx-c.new svg{animation:gx-in .4s cubic-bezier(.3,1.6,.5,1)}
.galax .gx-c.lit.on svg{fill:#ffe9a8}
@keyframes gx-in{from{transform:scale(.5) rotate(-45deg)}}
.galax.ask .gx-c{animation:gx-ask .5s ease-in-out}
@keyframes gx-ask{50%{transform:scale(1.5)}}
.galax.won .cell{animation:none}
.galax.won .gx-v{animation:gx-won 1s ease-in-out}
@keyframes gx-won{50%{filter:brightness(1.35)}}
@media(prefers-reduced-motion:reduce){.galax .gx-c,.galax .gx-c svg,.galax.won .gx-v{animation:none!important}}`;

const spec={
  name:'Galaxies',alias:'Zones symétriques',fam:'grilles',ord:19,pal:'basalt',noun:'grille',
  rule:'Découpez le ciel en galaxies : chacune contient un seul centre et reste identique quand on la fait tourner d’un demi-tour autour de lui.',
  rules:`<ul><li>Chaque case appartient à une galaxie, et une seule.</li><li>Chaque galaxie contient exactement un centre. Il se trouve au milieu d’une case, d’un côté ou au coin de quatre cases.</li><li>Une galaxie est d’un seul tenant : ses cases se touchent par un côté.</li><li>Elle est symétrique par demi-tour autour de son centre : à chaque case répond la case opposée, à la même distance de l’autre côté.</li></ul><p>Posez le doigt sur un centre, ou sur sa galaxie, et glissez sur les cases à lui rattacher : la case symétrique suit toute seule. Vous pouvez aussi partir d’une case libre et glisser jusqu’à une galaxie. Pour une case éloignée, touchez le centre, puis la case : un pointillé rappelle à qui elle appartient tant qu’elle n’est pas reliée. Touchez une case rattachée pour la libérer. Glisser ne prend que des cases libres ; une croix signale une case refusée, parce que sa symétrique est prise ou hors de la grille. Une galaxie d’un seul tenant qui ne peut plus grandir s’illumine. Indice : une piste d’abord, puis le raisonnement ; « Montrer le coup » rattache la case.</p><p>Aucun niveau ne demande d’hypothèse. En facile, il suffit de chercher les cases qu’un seul centre peut atteindre ; ensuite, il faut aussi relier des cases isolées à leur centre ; en expert, écarter un centre qui priverait aussitôt une autre case du sien.</p>`,
  vignette:`<defs><linearGradient id="v-galaxies-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1c2560"/><stop offset="1" stop-color="#0a0c26"/></linearGradient><radialGradient id="v-galaxies-a" gradientUnits="userSpaceOnUse" cx="48" cy="48" r="46"><stop stop-color="#fff"/><stop offset=".3" stop-color="#8db8ff"/><stop offset="1" stop-color="#3a50b8"/></radialGradient><radialGradient id="v-galaxies-h"><stop stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-galaxies-b)"/><path d="M0 0H60V12H12V60H0z" fill="#ff7fa9" fill-opacity=".34"/><path d="M96 96H36V84H84V36H96z" fill="#ffb950" fill-opacity=".34"/><path d="M12 12H60V36H84V84H36V60H12z" fill="url(#v-galaxies-a)"/><path d="M36 12v24M12 36h72M60 36v48M12 60h72M36 36v24" stroke="#0a0c26" stroke-opacity=".22" stroke-width="1.5"/><path d="M12 12H60V36H84V84H36V60H12z" fill="none" stroke="#eef3ff" stroke-width="3" stroke-linejoin="round"/><g fill="none" stroke="#fff" stroke-linecap="round" stroke-opacity=".75" stroke-width="3"><path d="M48 48c-4-12-16-14-24-6"/><path d="M48 48c4 12 16 14 24 6"/></g><circle cx="48" cy="48" r="19" fill="url(#v-galaxies-h)"/><path d="M48 32c1.8 11.500 4.500 14.200 16 16-11.500 1.800-14.200 4.500-16 16-1.800-11.500-4.500-14.200-16-16 11.500-1.800 14.200-4.500 16-16z" fill="#fff"/><g fill="#fff"><circle cx="74" cy="17" r="1.8"/><circle cx="86" cy="26" r="1.1"/><circle cx="20" cy="76" r="1.6"/><circle cx="9" cy="86" r="1.1"/><circle cx="28" cy="89" r="1"/><circle cx="68" cy="7" r="1"/></g>`,
  glyph:`<path d="M8 10h20v14h12v14H20V24H8z" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 15.500c.9 5.900 2.600 7.600 8.500 8.500-5.900.9-7.600 2.600-8.500 8.500-.9-5.900-2.600-7.600-8.500-8.500 5.900-.9 7.600-2.600 8.500-8.500z" fill="#fff"/>`,
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen,init:p=>({st:{o:Array.from(model(p).lock)}}),
  fit(S,W,H){const {w,h}=S.p;CT.cs=Math.max(20,Math.min(64,Math.floor(Math.min(W/w,H/h))));CT.board.style.cssText=`--w:${w};--cs:${CT.cs}px`},
  render,explain,
  down(S,e){
    const c=cellOf(S,e);if(c<0)return;
    const i=S.st.o[c];
    drag={S,id:e.pointerId,c0:c,last:c,i,path:[c],x:e.clientX,y:e.clientY,mv:false,ch:false};
    CT.capture(e);
  },
  move(S,e){
    if(!drag||drag.S!==S||drag.id!==e.pointerId)return;
    const c=cellOf(S,e);if(c<0||c===drag.last)return;
    if(!drag.mv&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<CT.cs*.3)return;
    drag.mv=true;const w=S.p.w;
    /* toutes les cases traversées, même si le doigt va vite */
    for(let g=0;g<40&&drag.last!==c;g++){
      const l=drag.last,dr=(c/w|0)-(l/w|0),dk=c%w-l%w,x=Math.abs(dr)>=Math.abs(dk)?l+Math.sign(dr)*w:l+Math.sign(dk);
      drag.last=x;
      if(drag.i>=0){attach(S,drag.i,x);continue}
      if(S.st.o[x]<0){drag.path.push(x);continue}
      drag.i=S.st.o[x];for(const y of drag.path.reverse())attach(S,drag.i,y); /* parti d'une case libre : la galaxie touchée prend le trajet */
    }
    if(drag.i>=0)pick(S,drag.i);
    CT.render();
  },
  up(S,e,cancel){
    if(!drag)return;
    if(drag.S!==S){drag=null;return}
    if(drag.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(d.mv||cancel){CT.render();if(d.ch){CT.save();CT.check()}return}
    const c=d.c0,G=model(S.p),i=S.st.o[c];
    if(i>=0){
      if(G.lock[c]>=0){pick(S,curSel(S)===i?-1:i);CT.render();return}
      CT.snap();S.st.o[c]=-1;S.st.o[G.sy[i][c]]=-1;pick(S,i);CT.render();CT.save();return;
    }
    const s=curSel(S);
    if(s<0){refuse(S,[],true);CT.render();return}
    const ok=attach(S,s,c);CT.render();if(ok){CT.save();CT.check()}
  },
  won(S){return S.st.o.every(i=>i>=0)&&zones(S).every((z,i)=>!z.loose.length&&z.cells.every(c=>S.st.o[model(S.p).sy[i][c]]===i))},
  finish(){drag=null;sel=-1;warn=[];ask=false}
};
(window.CTQ=window.CTQ||[]).push(['galaxies',spec]);
})();
