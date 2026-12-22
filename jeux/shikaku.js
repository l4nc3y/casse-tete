/* Casse-tête : Shikaku (Rectangles). Découper la grille en rectangles contenant chacun un seul nombre, égal à sa surface.
   Un rectangle s'écrit [ligne haute, colonne gauche, ligne basse, colonne droite].
   p = {w,h,num:[0 | nombre par case],cells:[case de chaque nombre],sol:[rectangle de chaque nombre],col:[teinte de chaque nombre]}
   S.st = {re:[rectangles posés]} */
(()=>{
let CT,drag=null,fresh='';
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const any=a=>a[Math.random()*a.length|0];
/* largeur, hauteur, surface maximale, rang de déduction admis, rang demandé, éliminations d'affilée au plus */
const CFG={facile:[5,6,8,2,1,1],moyen:[7,8,9,3,2,2],difficile:[8,10,10,3,3,3],expert:[10,13,12,4,4,4]};
const area=q=>(q[2]-q[0]+1)*(q[3]-q[1]+1);
const meet=(q,s)=>q[0]<=s[2]&&s[0]<=q[2]&&q[1]<=s[3]&&s[1]<=q[3];
const cellsOf=(q,w)=>{const o=[];for(let r=q[0];r<=q[2];r++)for(let k=q[1];k<=q[3];k++)o.push(r*w+k);return o};
const pl=(n,s)=>n>1?s+'s':s;

/* ---------- déductions sur les rectangles candidats ----------
   Rang 1 : un nombre n'a plus qu'un rectangle possible. Rang 2 : une case qu'un seul nombre peut atteindre.
   Rang 3 : cases communes à tous les rectangles possibles d'un nombre, interdites aux autres.
   Rang 4 : élimination directe, un rectangle qui priverait un voisin de toute place ou une case de tout nombre. Jamais d'hypothèse. */
const MC=new WeakMap();
function model(p){
  let M=MC.get(p);if(M)return M;
  const {w,h,num,cells}=p,W=w+1,P=new Int16Array(W*(h+1));
  for(let r=0;r<h;r++)for(let k=0;k<w;k++)P[(r+1)*W+k+1]=P[r*W+k+1]+P[(r+1)*W+k]-P[r*W+k]+(num[r*w+k]?1:0);
  const inside=(a,b,c,d)=>P[(c+1)*W+d+1]-P[a*W+d+1]-P[(c+1)*W+b]+P[a*W+b];
  const C=[],own=[],at=range(w*h).map(()=>[]);
  cells.forEach((c0,i)=>{
    const r=c0/w|0,k=c0%w,v=num[c0],l=[];
    for(let hh=1;hh<=h&&hh<=v;hh++){
      if(v%hh)continue;const ww=v/hh;if(ww>w)continue;
      for(let a=Math.max(0,r-hh+1);a<=Math.min(r,h-hh);a++)for(let b=Math.max(0,k-ww+1);b<=Math.min(k,w-ww);b++){
        const q=[a,b,a+hh-1,b+ww-1];if(inside(q[0],q[1],q[2],q[3])!==1)continue;
        const z=cellsOf(q,w),x=C.length;l.push(x);C.push({i,q,z});for(const c of z)at[c].push(x);
      }
    }
    own.push(l);
  });
  M={w,h,N:w*h,nI:cells.length,num,C,own,at};MC.set(p,M);return M;
}
/* kill : 0 candidat possible, -1 écarté par ce qui est posé, n > 0 écarté par la déduction n de la chaîne */
function place(M,st,x){
  const A=M.C[x];st.done[A.i]=1;
  for(const c of A.z){st.cov[c]=1;for(const y of M.at[c])if(y!==x&&!st.kill[y])st.kill[y]=-1}
}
function start(M,rects){
  const st={kill:new Int16Array(M.C.length),done:new Uint8Array(M.nI),cov:new Uint8Array(M.N)};
  for(const q of rects){const s=String(q),x=M.at[q[0]*M.w+q[1]].find(y=>String(M.C[y].q)===s);if(x!==undefined)place(M,st,x)}
  return st;
}
/* éliminations de rang t : {t,kind,i,rem:candidats écartés,need:candidats dont l'absence est utilisée,…} */
function elims(M,st,t){
  const {w,N,nI,C,own,at,num}=M,{kill,done,cov}=st,out=[],live=i=>own[i].filter(x=>!kill[x]);
  const has=(x,c)=>{const q=C[x].q,r=c/w|0,k=c%w;return r>=q[0]&&r<=q[2]&&k>=q[1]&&k<=q[3]};
  if(t===2){
    const who=new Int16Array(N).fill(-1);
    for(let i=0;i<nI;i++)if(!done[i])for(const x of own[i])if(!kill[x])for(const c of C[x].z)who[c]=who[c]===-1||who[c]===i?i:-2;
    for(let c=0;c<N;c++){
      const i=who[c];if(cov[c]||num[c]||i<0)continue;
      const rem=own[i].filter(x=>!kill[x]&&!has(x,c));
      if(rem.length)out.push({t,kind:'case',i,c,rem,need:at[c].filter(x=>C[x].i!==i&&kill[x]>0)});
    }
    return out.sort((a,b)=>b.rem.length-a.rem.length);
  }
  if(t===3){
    for(let i=0;i<nI;i++){
      if(done[i])continue;
      const A=live(i);if(!A.length)continue;
      const box=C[A[0]].q.slice();
      for(const x of A){const q=C[x].q;box[0]=Math.max(box[0],q[0]);box[1]=Math.max(box[1],q[1]);box[2]=Math.min(box[2],q[2]);box[3]=Math.min(box[3],q[3])}
      if(area(box)<2)continue;
      const rem=[];
      for(const c of cellsOf(box,w))for(const x of at[c])if(!kill[x]&&C[x].i!==i&&!done[C[x].i]&&!rem.includes(x))rem.push(x);
      if(rem.length)out.push({t,kind:'commun',i,box,rem,need:own[i].filter(x=>kill[x]>0)});
    }
    return out;
  }
  /* candidats qui recouvrent tous ceux de A, groupés par nombre */
  const group=(A,ok,put)=>{
    const by=new Map();
    for(let x=0;x<C.length;x++){
      if(kill[x]||done[C[x].i]||!ok(x)||!A.every(y=>meet(C[x].q,C[y].q)))continue;
      const l=by.get(C[x].i);if(l)l.push(x);else by.set(C[x].i,[x]);
    }
    for(const [i,rem] of by)put(i,rem);
  };
  const lost=(L,rem)=>L.filter(y=>kill[y]>0&&rem.some(x=>!meet(C[x].q,C[y].q)));
  for(let k=0;k<nI;k++){
    if(done[k])continue;const A=live(k);if(!A.length||A.length>4)continue;
    group(A,x=>C[x].i!==k,(i,rem)=>out.push({t,kind:'prive',i,k,rem,need:lost(own[k],rem)}));
  }
  for(let c=0;c<N;c++){
    if(cov[c]||num[c])continue;const A=at[c].filter(x=>!kill[x]);if(!A.length||A.length>4)continue;
    group(A,x=>!has(x,c),(i,rem)=>out.push({t,kind:'orphelin',i,c,rem,need:lost(at[c],rem)}));
  }
  return out;
}
/* pose d'un coup tous les rectangles uniques ; vrai s'il y en avait */
function singles(M,st){
  let mv=false;
  for(let i=0;i<M.nI;i++){
    if(st.done[i])continue;let x=-1,n=0;for(const y of M.own[i])if(!st.kill[y]){x=y;n++}
    if(n===1){place(M,st,x);mv=true}
  }
  return mv;
}
/* résolution complète avec les seules déductions : ok, plus haut rang utilisé, nombres indécis, candidats restants */
function run(p,max){
  const M=model(p),st=start(M,[]);let t=1;
  for(let k=0;k<2000;k++){
    if(singles(M,st))continue;
    let E=[];for(let r=2;r<=max&&!E.length;r++){E=elims(M,st,r);if(E.length&&r>t)t=r}
    if(!E.length)break;
    for(const e of E)for(const x of e.rem)st.kill[x]=-1;
  }
  const und=range(M.nI).filter(i=>!st.done[i]);let q=0;for(const i of und)for(const x of M.own[i])if(!st.kill[x])q++;
  return{ok:!und.length,t,und,q};
}
/* prochain rectangle sûr depuis l'état b : {x,i,keep:[éliminations utiles, dans l'ordre],ask:candidats écartés utiles} ou null */
function chain(M,b){
  const st={kill:b.kill.slice(),done:b.done,cov:b.cov},ded=[null];
  for(let round=0;round<60;round++){
    let best=null;
    for(let i=0;i<M.nI;i++){
      if(st.done[i])continue;
      const A=M.own[i].filter(x=>!st.kill[x]);if(A.length!==1)continue;
      const ask=new Set(),keep=new Set(),q=[];
      const need=l=>{for(const x of l){const n=st.kill[x];if(n<=0||ask.has(x))continue;ask.add(x);if(!keep.has(n)){keep.add(n);q.push(n)}}};
      need(M.own[i]);for(const n of q)need(ded[n].need);
      if(!best||keep.size<best.keep.length)best={x:A[0],i,ask,keep:[...keep].sort((a,c)=>a-c).map(n=>ded[n])};
    }
    if(best)return best;
    let E=[];for(let t=2;t<=4&&!E.length;t++)E=elims(M,st,t);
    if(!E.length)return null;
    for(const e of E){
      const rem=e.rem.filter(x=>!st.kill[x]);if(!rem.length)continue;
      e.rem=rem;const n=ded.length;ded.push(e);for(const x of rem)st.kill[x]=n;
    }
  }
  return null;
}
/* plus longue suite d'éliminations que l'aide devrait enchaîner avant de poser un rectangle */
function longest(p){
  const M=model(p),st=start(M,[]);let mx=0;
  for(let k=0;k<=M.nI;k++){
    while(singles(M,st));
    if(st.done.every(Boolean))return mx;
    const r=chain(M,st);if(!r)return 99;
    mx=Math.max(mx,r.keep.length);place(M,st,r.x);
  }
  return mx;
}

/* ---------- génération ---------- */
function weight(ww,hh){
  const a=ww*hh,m=Math.min(ww,hh),L=Math.max(ww,hh);if(a===1)return 1e-6;
  let x=a===2?.35:a<=6?1:.7;if(m===1)x*=L<=2?1:L===3?.8:L===4?.3:.06;
  return x;
}
/* rattache les cases seules à une parcelle voisine ; vrai s'il n'en reste pas */
function fixOnes(R,maxA){
  let all=true;
  for(let i=0;i<R.length;i++){
    if(!R[i]||area(R[i])>1)continue;
    const [r,k]=R[i];let ok=false;
    for(const j of shuffle(range(R.length))){
      if(j===i||!R[j])continue;
      const [a,b,c,d]=R[j];let s=null,rest=null;
      if(r>=a&&r<=c&&(k===b-1||k===d+1)){
        if(a!==c){if((r!==a&&r!==c)||(c-a)*(d-b+1)<2)continue;rest=r===a?[a+1,b,c,d]:[a,b,c-1,d]}
        s=[r,Math.min(k,b),r,Math.max(k,d)];
      }else if(k>=b&&k<=d&&(r===a-1||r===c+1)){
        if(b!==d){if((k!==b&&k!==d)||(c-a+1)*(d-b)<2)continue;rest=k===b?[a,b+1,c,d]:[a,b,c,d-1]}
        s=[Math.min(r,a),k,Math.max(r,c),k];
      }
      if(!s||area(s)>Math.min(maxA,6))continue;
      R[i]=s;R[j]=rest;ok=true;break;
    }
    if(!ok)all=false;
  }
  return all;
}
/* pavage aléatoire de la grille par des rectangles ; toujours un pavage valable */
function partition(w,h,maxA){
  for(let t=0;;t++){
    const g=new Uint8Array(w*h),R=[];
    for(let c=0;c<w*h;c++){
      if(g[c])continue;
      const r=c/w|0,k=c%w,op=[];let mw=w-k,tot=0;
      for(let hh=1;r+hh<=h&&mw>0;hh++){
        let n=0;while(n<mw&&!g[(r+hh-1)*w+k+n])n++;
        mw=n;
        for(let ww=1;ww<=mw&&ww*hh<=maxA;ww++){const x=weight(ww,hh);tot+=x;op.push([ww,hh,x])}
      }
      let u=Math.random()*tot,o=op[op.length-1];for(const e of op){u-=e[2];if(u<=0){o=e;break}}
      const q=[r,k,r+o[1]-1,k+o[0]-1];for(const x of cellsOf(q,w))g[x]=1;
      R.push(q);
    }
    if(fixOnes(R,maxA)||t>=25)return R.filter(Boolean);
  }
}
/* coupe un rectangle en deux morceaux d'au moins m cases, ou null */
function cut(q,m){
  const [a,b,c,d]=q,o=[];
  for(let r=a;r<c;r++)o.push([[a,b,r,d],[r+1,b,c,d]]);
  for(let k=b;k<d;k++)o.push([[a,b,c,k],[a,k+1,c,d]]);
  const f=o.filter(x=>area(x[0])>=m&&area(x[1])>=m);
  return f.length?any(f):null;
}
function pack(w,h,g){
  const num=new Array(w*h).fill(0);for(const z of g)num[z.c]=area(z.q);
  return{w,h,num,cells:g.map(z=>z.c),sol:g.map(z=>z.q.slice())};
}
/* teintes différentes pour deux parcelles voisines */
function tint(p){
  const {w,h,sol}=p,id=new Int16Array(w*h),nb=sol.map(()=>new Set()),col=sol.map(()=>-1);
  sol.forEach((q,i)=>{for(const c of cellsOf(q,w))id[c]=i});
  const O=CT.nbr(w,h).o;for(let c=0;c<w*h;c++)for(const y of O[c])if(id[y]!==id[c])nb[id[c]].add(id[y]);
  sol.forEach((q,i)=>{const used=new Set([...nb[i]].map(j=>col[j])),fr=range(6).filter(k=>!used.has(k));col[i]=fr.length?any(fr):i%6});
  p.col=col;return p;
}
function gen(d){
  const [w,h,maxA,max,min,cap]=CFG[d],t0=Date.now(),spot=q=>({q,c:any(cellsOf(q,w))});let best=null,bs=-1;
  for(let at=0;at<500;at++){
    const el=Date.now()-t0;if(best&&(bs>=min||el>1200))break;
    let g=partition(w,h,maxA).map(spot),p=pack(w,h,g),r=run(p,max),lost=0;
    /* retouches : nombre déplacé dans sa parcelle, parcelle indécise coupée en deux ; coupe systématique si le temps manque */
    while(!r.ok){
      const el=Date.now()-t0,late=el>1900;if(best&&el>1200)break;
      const i=any(r.und),g2=g.slice();
      const two=late||lost>=14?cut(g[i].q,late?1:2):null;
      if(two)g2.splice(i,1,spot(two[0]),spot(two[1]));else g2[i]=spot(g[i].q);
      const p2=pack(w,h,g2),r2=run(p2,max);
      if(two||r2.q<=r.q){lost=two||r2.q<r.q?0:lost+1;g=g2;p=p2;r=r2}else lost++;
    }
    if(!r.ok)continue;
    const v=longest(p)<=cap?r.t:0;if(v>bs){bs=v;best=p}
  }
  return tint(best);
}

/* ---------- partie ---------- */
const lvl=S=>CT.LL(spec,S.diff);
const numsIn=(p,q)=>cellsOf(q,p.w).filter(c=>p.num[c]);
const fair=(p,q)=>{const n=numsIn(p,q);return n.length===1&&p.num[n[0]]===area(q)};
function cellOf(S,e){
  const b=CT.board.getBoundingClientRect(),{w,h}=S.p,lim=(v,m)=>Math.max(0,Math.min(m-1,Math.floor(v/CT.cs)));
  return lim(e.clientY-b.top,h)*w+lim(e.clientX-b.left,w);
}
function dragRect(S){
  const w=S.p.w,a=drag.c0,b=drag.c1,r=[a/w|0,b/w|0],k=[a%w,b%w];
  return[Math.min(r[0],r[1]),Math.min(k[0],k[1]),Math.max(r[0],r[1]),Math.max(k[0],k[1])];
}
/* rectangle en cours de tracé, avec sa surface : seul élément redessiné pendant le geste */
function preview(S){
  let el=CT.board.querySelector('.sk-pv');
  if(!drag||drag.S!==S||!drag.mv||drag.c0===drag.c1){if(el)el.remove();return}
  const q=dragRect(S),cs=CT.cs,ok=fair(S.p,q),a=area(q),w=S.p.w,down=(drag.c1/w|0)<(drag.c0/w|0),hh=q[2]-q[0]+1,ww=q[3]-q[1]+1;
  if(!el){el=document.createElement('div');CT.board.appendChild(el)}
  el.className='sk-pv'+(ok?' ok':'')+(down?' dn':'');
  el.style.cssText=`left:${q[1]*cs}px;top:${q[0]*cs}px;width:${ww*cs}px;height:${hh*cs}px`;
  el.innerHTML=`<span>${a}${ok?CT.ic('u-check'):''}</span>`;
  CT.sub(`${ww} × ${hh} = ${a} cases`);
}
function render(S){
  const p=S.p,{w,h,num,cells,col}=p,N=w*h,re=S.st.re,cs=CT.cs;let t='',cov=0,good=0;
  for(const q of re){
    const n=numsIn(p,q),ok=fair(p,q),a=area(q),i=n.length?cells.indexOf(n[0]):-1;
    cov+=a;if(ok)good++;
    t+=`<div class="sk-p c${i<0?9:col[i]}${ok?'':' bad'}${fresh===String(q)?' new':''}" style="left:${q[1]*cs+1.5}px;top:${q[0]*cs+1.5}px;width:${(q[3]-q[1]+1)*cs-3}px;height:${(q[2]-q[0]+1)*cs-3}px">${ok?'':`<i>${a}</i>`}</div>`;
  }
  for(let c=0;c<N;c++)t+=`<div class="cell${c===CT.flash?' flash':''}" data-i="${c}" style="--d:${(c/w|0)+c%w}">${num[c]?`<b>${num[c]}</b>`:''}</div>`;
  CT.board.className='shikaku'+(S.done?' won':'');CT.board.innerHTML=t;CT.flash=-1;fresh='';
  CT.sub(`${lvl(S)} · ${good}/${cells.length} parcelles · ${cov}/${N} cases`);
  preview(S);
}
function put(S,q){
  CT.snap();S.st.re=S.st.re.filter(x=>!meet(x,q));S.st.re.push(q.slice());fresh=String(q);
}
const drop=(S,q)=>{const s=String(q);CT.snap();S.st.re=S.st.re.filter(x=>String(x)!==s)};
const commit=()=>{CT.render();CT.save();CT.check()};

/* ---------- aide graduée ---------- */
const near=(p,c,d)=>{const {w,h}=p,r=c/w|0,k=c%w,o=[];for(let a=Math.max(0,r-d);a<=Math.min(h-1,r+d);a++)for(let b=Math.max(0,k-d);b<=Math.min(w-1,k+d);b++)o.push(a*w+b);return o};
const list=(a,et)=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+` ${et} `+a[a.length-1];
function shapes(p,v){
  const o=[];for(let a=1;a*a<=v;a++)if(v%a===0){const b=v/a;if((a<=p.h&&b<=p.w)||(a<=p.w&&b<=p.h))o.push(`${a} × ${b}`)}
  return list(o,'ou');
}
function say(p,M,e,ask){
  const nm=i=>`<b>${p.num[p.cells[i]]}</b>`,use=e.rem.filter(x=>ask.has(x)),n=use.length;
  if(e.kind==='case')return{text:`Quel nombre peut atteindre la case cerclée ? Seulement le ${nm(e.i)} de la case teintée : son rectangle la contient forcément.`,zone:[p.cells[e.i]],focus:[e.c]};
  if(e.kind==='commun'){
    const by=new Map();for(const x of use)by.set(M.C[x].i,(by.get(M.C[x].i)||0)+1);
    const l=[...by].map(([i,k])=>`${k} ${pl(k,'position')} au ${nm(i)}`);
    return{text:`Le ${nm(e.i)} cerclé a encore plusieurs positions, mais toutes couvrent les cases teintées : aucun autre nombre ne peut les prendre.${l.length?` Cela retire ${list(l,'et')}.`:''}`,zone:cellsOf(e.box,p.w),focus:[p.cells[e.i]]};
  }
  const end=e.kind==='prive'?`ne laisse${n>1?'raient':'rait'} plus aucune place au ${nm(e.k)} cerclé`:`empêche${n>1?'raient':'rait'} tout nombre d’atteindre la case cerclée`;
  return{text:n>1?`Le ${nm(e.i)} de la zone teintée a ${n} positions, dont celle-ci, qui ${end}. Écartez-les.`:`Un rectangle posé ici pour le ${nm(e.i)} ${end}. Écartez cette position.`,
    zone:M.C[use.length?use[0]:e.rem[0]].z,focus:[e.kind==='prive'?p.cells[e.k]:e.c]};
}
function explain(S){
  const p=S.p,{w,num,cells,sol}=p,re=S.st.re,good=new Set(sol.map(String)),wrong=re.filter(q=>!good.has(String(q)));
  if(wrong.length){
    const v=wrong.find(q=>!fair(p,q)),q=v||wrong[0],z=cellsOf(q,w),n=numsIn(p,q),a=area(q);
    const apply=S=>{drop(S,q);return true};
    if(v)return{steps:[
      {text:'Une parcelle posée ne respecte pas la règle : un seul nombre, égal à sa surface.',zone:z},
      {text:n.length===1?`Elle couvre ${a} ${pl(a,'case')} pour un <b>${num[n[0]]}</b> : retirez-la.`:n.length?`Elle contient ${n.length} nombres : retirez-la.`:'Elle ne contient aucun nombre : retirez-la.',zone:z,focus:n}
    ],apply,label:'Corriger'};
    const rows=[];for(let r=q[0];r<=q[2];r++)for(let k=0;k<w;k++)rows.push(r*w+k);
    return{steps:[
      {text:`Toutes les parcelles ont la bonne surface, mais ${wrong.length>1?`${wrong.length} d’entre elles sont mal placées`:'l’une d’elles est mal placée'}. Cherchez d’abord dans la bande teintée.`,zone:rows},
      {text:`Avec la parcelle du <b>${num[n[0]]}</b> ainsi posée, les autres nombres ne pourraient plus remplir la grille. Retirez-la.`,zone:z,focus:n}
    ],apply,label:'Corriger'};
  }
  const M=model(p),r=chain(M,start(M,re));
  if(!r){ /* ne devrait pas arriver : la grille a été vérifiée avec les mêmes déductions */
    const i=range(cells.length).find(i=>!re.some(q=>String(q)===String(sol[i])));if(i===undefined)return null;
    return{steps:[{text:'Comparez les rectangles possibles pour ce nombre et pour ses voisins.',zone:near(p,cells[i],2),focus:[cells[i]]},{text:'Voici sa parcelle.',zone:cellsOf(sol[i],w),focus:[cells[i]]}],apply:S=>{put(S,sol[i]);return cells[i]}};
  }
  const {q,z}=M.C[r.x],c=cells[r.i],v=num[c],apply=S=>{put(S,q);return c},dim=`${q[2]-q[0]+1} ${pl(q[2]-q[0]+1,'ligne')} sur ${q[3]-q[1]+1} ${pl(q[3]-q[1]+1,'colonne')}`;
  if(!r.keep.length)return{steps:[
    {text:'Dans la zone teintée, un nombre n’a plus qu’une seule façon de placer son rectangle. Lequel ?',zone:near(p,c,2)},
    {text:v===1?'Un <b>1</b> n’occupe que sa propre case.':`Le <b>${v}</b> cerclé demande un rectangle de ${v} cases : ${shapes(p,v)}. Les bords, les autres nombres et les parcelles posées ne laissent qu’une position.`,zone:near(p,c,2),focus:[c]},
    {text:`La parcelle du <b>${v}</b> occupe les cases teintées : ${dim}.`,zone:z,focus:[c]}
  ],apply,kind:'unique'};
  const n=r.keep.length,first=say(p,M,r.keep[0],r.ask);
  return{steps:[
    {text:`Aucun nombre n’a encore une place unique, mais ${n>1?`${n} remarques à la suite suffisent`:'une remarque suffit'} pour en trouver une. Commencez par cette zone.`,zone:[...new Set([...(first.zone||[]),...(first.focus||[])].flatMap(x=>near(p,x,1)))]},
    ...r.keep.map(e=>say(p,M,e,r.ask)),
    {text:`Il ne reste alors qu’une position pour le <b>${v}</b> cerclé : les cases teintées, ${dim}.`,zone:z,focus:[c]}
  ],apply,kind:r.keep.map(e=>e.kind).join('+')};
}

const CSS=`
#app.gm-shikaku{--sc1:light-dark(#fdeec6,#2c2110);--sc2:light-dark(#d9b366,#120c04);--mk:light-dark(rgba(120,80,10,.12),rgba(255,210,120,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Cg fill='none' stroke='%23000' stroke-width='7'%3E%3Cpath d='M-10 150C90 100 290 110 410 160M-10 180C90 135 290 145 410 192M-10 212C90 172 290 182 410 226M-10 246C90 210 290 220 410 262M-10 282C90 250 290 260 410 300'/%3E%3C/g%3E%3C/svg%3E") bottom center/max(100%,560px) auto no-repeat}
.shikaku{display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);border-radius:7px;isolation:isolate;--ln:light-dark(rgba(110,75,20,.24),rgba(255,225,160,.13));
background:linear-gradient(90deg,var(--ln) 1px,transparent 1px) -.5px 0/var(--cs) 100%,linear-gradient(180deg,var(--ln) 1px,transparent 1px) 0 -.5px/100% var(--cs),var(--tx-papier),linear-gradient(165deg,light-dark(#fff8e2,#3a2f1a),light-dark(#f1e0b4,#2a2111));
box-shadow:0 0 0 1.5px light-dark(#7a531a,#1a1206),0 0 0 8px light-dark(#b98a45,#5f4520),0 0 0 9.5px light-dark(#80591f,#2e200c),0 22px 40px -4px var(--shd)}
.shikaku .cell{position:relative;z-index:1;display:grid;place-items:center}
.shikaku .cell b{width:68%;height:68%;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 38% 28%,#fffdf4,#f3e3bb 75%,#dcc387);color:#3d2706;font:700 calc(var(--cs)*.42)/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 0 0 1.5px #7a531a,0 2px 3px rgba(60,35,0,.4);pointer-events:none}
.shikaku .sk-p{position:absolute;border-radius:calc(var(--cs)*.16);background:var(--fu),linear-gradient(160deg,color-mix(in srgb,#fff 22%,var(--pc)),var(--pc));box-shadow:inset 0 0 0 1.8px color-mix(in srgb,var(--pc) 52%,#2a1a00),inset 0 3px 0 rgba(255,255,255,.3),0 2px 4px rgba(50,30,0,.35);pointer-events:none}
.shikaku .c0{--pc:light-dark(#efc85f,#97752a);--fu:repeating-linear-gradient(90deg,rgba(90,55,0,.14) 0 2px,transparent 2px 8px)}
.shikaku .c1{--pc:light-dark(#93c763,#4b7431);--fu:repeating-linear-gradient(0deg,rgba(20,60,0,.15) 0 2px,transparent 2px 8px)}
.shikaku .c2{--pc:light-dark(#c9976a,#7a5235);--fu:repeating-linear-gradient(45deg,rgba(60,25,0,.15) 0 2px,transparent 2px 8px)}
.shikaku .c3{--pc:light-dark(#b9a0dc,#64508a);--fu:repeating-linear-gradient(135deg,rgba(50,20,90,.14) 0 2px,transparent 2px 8px)}
.shikaku .c4{--pc:light-dark(#84bfd6,#34677c);--fu:repeating-linear-gradient(90deg,rgba(0,45,70,.13) 0 1.5px,transparent 1.5px 5px)}
.shikaku .c5{--pc:light-dark(#ee9f7d,#8f4e35);--fu:repeating-linear-gradient(0deg,rgba(90,25,0,.13) 0 1.5px,transparent 1.5px 5px)}
.shikaku .c9{--pc:light-dark(#c9c4b8,#59554b);--fu:none}
.shikaku .bad{--fu:repeating-linear-gradient(135deg,color-mix(in srgb,var(--err) 60%,transparent) 0 4px,transparent 4px 10px);box-shadow:inset 0 0 0 3px var(--err),0 2px 4px rgba(50,30,0,.35)}
.shikaku .sk-p>i{position:absolute;right:3px;bottom:3px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;display:grid;place-items:center;background:#b3261c;color:#fff;font:700 12px/1 Outfit,system-ui,sans-serif}
.shikaku .new{animation:sk-new .22s ease-out}
@keyframes sk-new{from{transform:scale(.88);opacity:.3}}
.shikaku .sk-pv{position:absolute;z-index:2;border-radius:calc(var(--cs)*.16);background:color-mix(in srgb,var(--hint) 20%,transparent);box-shadow:inset 0 0 0 3px var(--hint);pointer-events:none}
.shikaku .sk-pv.ok{background:rgba(60,170,80,.3);box-shadow:inset 0 0 0 3px #2c8a45}
.shikaku .sk-pv span{position:absolute;left:50%;top:-6px;transform:translate(-50%,-100%);display:flex;align-items:center;gap:3px;padding:5px 11px;border-radius:14px;background:var(--hint);color:light-dark(#fff,#0b1524);font:700 19px/1 Outfit,system-ui,sans-serif;box-shadow:0 3px 8px rgba(0,0,0,.35)}
.shikaku .sk-pv.dn span{top:auto;bottom:-6px;transform:translate(-50%,100%)}
.shikaku .sk-pv.ok span{background:#2c8a45;color:#fff}
.shikaku .sk-pv span .ic{width:17px;height:17px;stroke-width:3}
.shikaku.won .sk-p{animation:sk-won .7s ease-in-out}
@keyframes sk-won{50%{filter:brightness(1.22)}}
@media(prefers-reduced-motion:reduce){.shikaku .sk-p{animation:none!important}}`;

/* vignette : trois parcelles et leurs nombres */
const plot=(x,y,w,h,c,e,l,n)=>`<rect x="${x}" y="${y+2}" width="${w}" height="${h}" rx="6" fill="#3a2404" fill-opacity=".4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/><path d="${l}" stroke="${e}" stroke-opacity=".35" stroke-width="2.4"/><rect x="${x+1}" y="${y+1}" width="${w-2}" height="${h-2}" rx="5" fill="none" stroke="${e}" stroke-width="2"/>${n}`;
const pin=(x,y,t)=>`<circle cx="${x}" cy="${y+1.5}" r="10.5" fill="#3a2404" fill-opacity=".4"/><circle cx="${x}" cy="${y}" r="10.5" fill="#7a531a"/><circle cx="${x}" cy="${y}" r="8.8" fill="#fff6dc"/><text x="${x}" y="${y+4.8}" font-size="13.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#3d2706">${t}</text>`;

const spec={
  name:'Shikaku',alias:'Rectangles',fam:'grilles',ord:18,pal:'ochre',noun:'grille',
  rule:'Découpez la grille en rectangles : chacun contient un seul nombre, égal à sa surface.',
  rules:`<ul><li>Toute la grille est découpée en rectangles (ou en carrés) qui ne se chevauchent pas.</li><li>Chaque rectangle contient un seul nombre.</li><li>Ce nombre donne la surface du rectangle, en cases.</li></ul><p>Posez le doigt sur un coin et glissez jusqu’au coin opposé : la surface s’affiche pendant le tracé, et le cadre devient vert quand le compte est bon. Un nouveau rectangle remplace ceux qu’il recouvre. Touchez un rectangle pour l’effacer. Un rectangle hachuré de rouge n’a pas la bonne surface, ou ne contient pas exactement un nombre. Indice : une piste d’abord, puis le raisonnement ; « Montrer le coup » pose la parcelle.</p><p>Aucun niveau ne demande d’hypothèse. En facile, il suffit de chercher les rectangles uniques et les cases qu’un seul nombre peut atteindre ; ensuite, il faut repérer les cases communes à toutes les positions d’un nombre ; en expert, écarter aussi les rectangles qui ne laisseraient plus de place à un voisin.</p>`,
  vignette:`<defs><linearGradient id="v-shikaku-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e2bd74"/><stop offset="1" stop-color="#8f6222"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-shikaku-b)"/>${plot(7,7,53,53,'#f3cf68','#7a531a','M18 9v49M28 9v49M38 9v49M48 9v49',pin(21,45,4))}${plot(63,7,26,82,'#93c763','#2f5c14','M65 18h22M65 30h22M65 42h22M65 54h22M65 66h22M65 78h22',pin(76,22,3))}${plot(7,63,53,26,'#b9a0dc','#4a3472','M12 87l22-22M26 87l22-22M40 87l18-18M9 76l11-11',pin(46,76,2))}`,
  glyph:`<rect x="5" y="5" width="24" height="24" rx="3.5" fill="#fff"/><rect x="32" y="5" width="11" height="38" rx="3.5" fill="#fff" fill-opacity=".55"/><rect x="5" y="32" width="24" height="11" rx="3.5" fill="#fff" fill-opacity=".3"/><text x="17" y="22.5" font-size="15" font-family="Outfit,system-ui,sans-serif" font-weight="600" text-anchor="middle" fill="var(--field)">4</text>`,
  label:d=>`${CFG[d][0]} × ${CFG[d][1]}`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen,init:()=>({st:{re:[]}}),
  fit(S,W,H){const {w,h}=S.p;CT.cs=Math.max(18,Math.min(62,Math.floor(Math.min(W/w,H/h))));CT.board.style.cssText=`--w:${w};--cs:${CT.cs}px`},
  render,explain,
  down(S,e){const c=cellOf(S,e);drag={S,id:e.pointerId,c0:c,c1:c,mv:false};CT.capture(e)},
  move(S,e){
    if(!drag||drag.S!==S||drag.id!==e.pointerId)return;
    const c=cellOf(S,e);if(c===drag.c1)return;
    drag.c1=c;drag.mv=true;preview(S);
  },
  up(S,e,cancel){
    if(!drag)return;
    if(drag.S!==S){drag=null;return}
    if(drag.id!==e.pointerId)return;
    const c=drag.c0,q=dragRect(S),tap=!drag.mv,same=drag.c0===drag.c1;drag=null;
    if(cancel||(same&&!tap)){CT.render();return}
    if(!tap){
      if(S.st.re.some(x=>String(x)===String(q))){CT.render();return}
      put(S,q);commit();return;
    }
    const on=S.st.re.find(x=>meet(x,q));
    if(on){drop(S,on);commit()}
    else if(S.p.num[c]===1){put(S,q);commit()}
  },
  won(S){const re=S.st.re;let n=0;for(let i=0;i<re.length;i++){if(!fair(S.p,re[i]))return false;for(let j=0;j<i;j++)if(meet(re[i],re[j]))return false;n+=area(re[i])}return n===S.p.w*S.p.h},
  finish(){drag=null}
};
(window.CTQ=window.CTQ||[]).push(['shikaku',spec]);
})();
