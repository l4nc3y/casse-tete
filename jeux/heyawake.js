/* Casse-tête : Heyawake (Chambres à noircir). Famille « grilles », jeu à marques, contrat en tête de app.js.
   p = {n, reg:[chambre de chaque case], num:[nombre de noires par chambre | -1 = sans nombre], sol:[0/1] (1 = noire), col:[teinte par chambre],
        giv:[0 | 1 noire | 2 blanche] (facultatif : cases données d'office, dernier recours de la génération)} ; S.m : 1 = noircie, 2 = blanche.
   Vocabulaire : un « passage » est la plus courte suite de cases qui touche trois chambres sur une ligne ou une colonne (dernière case
   de la première, toute la deuxième, première case de la troisième) ; la règle des trois chambres revient à y mettre au moins une noire.
   Génération : chambres au hasard, noires posées pour couper chaque passage, puis retouches jusqu'à ce que les déductions suffisent. */
(()=>{
let CT;
const STOP={}; /* interruption d'une recherche trop longue */
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const any=a=>a[Math.random()*a.length|0];
const lvl=S=>CT.LL(spec,S.diff);
/* taille, part minimale des chambres qui gardent leur nombre, rang admis, longueur de l'hypothèse (0 : aucune), rang réellement demandé */
const CFG={
  facile:{n:6,keep:.8,max:1,suite:0,min:1},
  moyen:{n:7,keep:.55,max:2,suite:0,min:2},
  difficile:{n:8,keep:.3,max:2,suite:0,min:2},
  expert:{n:10,keep:0,max:3,suite:4,min:4}
};

/* ---------- structure ---------- */
/* façons de poser des noires sans contact dans une chambre de w × h, rangées par nombre de noires (bit i = i-ème case, ligne par ligne) */
const ARR={};
function arrOf(w,h){
  const key=w+'x'+h;if(ARR[key])return ARR[key];
  const A=w*h,by=range(A+1).map(()=>[]);
  const rec=(i,m,k)=>{
    if(i===A){by[k].push(m);return}
    rec(i+1,m,k);
    if((i%w===0||!(m>>(i-1)&1))&&(i<w||!(m>>(i-w)&1)))rec(i+1,m|(1<<i),k+1);
  };
  rec(0,0,0);
  return ARR[key]=by;
}
function geom(n,reg){
  const N=n*n,rooms=[],spans=[],sOf=range(N).map(()=>[]);
  for(let c=0;c<N;c++)(rooms[reg[c]]||(rooms[reg[c]]=[])).push(c);
  const wd=rooms.map(z=>z.filter(c=>(c/n|0)===(z[0]/n|0)).length),by=rooms.map((z,R)=>arrOf(wd[R],z.length/wd[R]));
  for(let i=0;i<2*n;i++){
    const L=i<n?range(n).map(k=>i*n+k):range(n).map(r=>r*n+i-n),b=[0];
    for(let j=1;j<n;j++)if(reg[L[j]]!==reg[L[j-1]])b.push(j);
    for(let q=1;q+1<b.length;q++){
      const s=L.slice(b[q]-1,b[q+1]+1);
      for(const c of s)sOf[c].push(spans.length);
      spans.push(s);
    }
  }
  return{rooms,wd,by,spans,sOf};
}
const GC=new WeakMap();
function geoOf(p){let g=GC.get(p);if(!g){g=geom(p.n,p.reg);GC.set(p,g)}return g}
/* cases dont le noircissement couperait les autres en deux (points d'articulation des cases non noires) ; null si elles sont déjà coupées */
function cuts(n,v){
  const N=n*n,O=CT.nb(n).o,ix=new Int16Array(N),low=new Int16Array(N),cut=new Uint8Array(N);let t=0,tot=0,s=-1;
  for(let c=0;c<N;c++)if(v[c]!==1){tot++;if(s<0)s=c}
  if(s<0)return null;
  const rec=(c,par)=>{
    ix[c]=low[c]=++t;let kids=0;
    for(const y of O[c]){
      if(v[y]===1||y===par)continue;
      if(ix[y]){if(ix[y]<low[c])low[c]=ix[y];continue}
      kids++;rec(y,c);
      if(low[y]<low[c])low[c]=low[y];
      if(par>=0&&low[y]>=ix[c])cut[c]=1;
    }
    if(par<0&&kids>1)cut[c]=1;
  };
  rec(s,-1);
  return t===tot?cut:null;
}

/* ---------- règles directes et impossibilités (CT.mkRun, CT.mkExplain) ----------
   q : question posée par la première étape de l'aide, p : raisonnement */
function heyK(p,G=geoOf(p)){
  const {n,reg,num,giv}=p,N=n*n,O=CT.nb(n).o,{rooms,by,spans,sOf}=G;
  const all=giv?m=>m.map((x,c)=>giv[c]||x):m=>m;
  /* façons de remplir la chambre R qui respectent les cases déjà connues */
  const fits=(v,R)=>{
    const z=rooms[R];let b=0,w=0;
    for(let i=0;i<z.length;i++){const x=v[z[i]];if(x===1)b|=1<<i;else if(x===2)w|=1<<i}
    return(by[R][num[R]]||[]).filter(s=>(s&b)===b&&!(s&w));
  };
  const nm=R=>`la chambre du ${num[R]}`;
  const K={N,all,free:c=>!giv||!giv[c],vals:[1,2],nom:{1:'une case noire',2:'une case blanche'},dit:{1:'et ses voisines blanches'},
    near:c=>[...O[c],...rooms[reg[c]]],
    ombre:(m,c,v)=>v===1?O[c]:[],
    /* élimination directe : on ne présente que les cases qui en donnent une ; s'il n'y en a pas, toutes restent ouvertes à l'hypothèse */
    skip(m){
      const v=all(m),bad=new Set();
      for(let c=0;c<N;c++){
        if(v[c])continue;
        const w=v.slice();w[c]=1;for(const y of O[c])if(!w[y])w[y]=2;
        const rs=new Set([reg[c]]);for(const y of O[c])rs.add(reg[y]);
        let ko=false;
        for(const R of rs)if(num[R]>=0&&!fits(w,R).length){ko=true;break}
        if(!ko)ko=O[c].some(y=>sOf[y].some(s=>spans[s].every(x=>w[x]===2)));
        if(ko)bad.add(c);
      }
      return bad.size?c=>!bad.has(c):null;
    },
    ded(m,max){
      if(K.end&&Date.now()>K.end)throw STOP;
      const v=all(m);
      for(let c=0;c<N;c++)if(v[c]===1){
        const e=O[c].filter(x=>!v[x]);
        if(e.length)return{t:1,cells:e,v:2,zone:[c,...O[c]],q:'Deux cases noires ne se touchent jamais par un côté. Regardez autour de cette case noire.',p:'les voisines d’une case noire sont blanches'};
      }
      for(let R=0;R<rooms.length;R++){
        if(num[R]<0)continue;
        const z=rooms[R],e=[];let b=0;for(const c of z){if(v[c]===1)b++;else if(!v[c])e.push(c)}
        if(!e.length)continue;
        const q=num[R]-b,ask='Comparez le nombre de cette chambre à ses cases noires et aux places qui lui restent.';
        if(!q)return{t:1,cells:e,v:2,zone:z,q:ask,p:num[R]?`${nm(R)} a toutes ses cases noires : le reste est blanc`:'une chambre qui porte un 0 n’a que des cases blanches'};
        if(e.length===q)return{t:1,cells:e,v:1,zone:z,q:ask,p:`${nm(R)} n’a plus que les places qu’il lui faut : ce sont des cases noires`};
        const F=fits(v,R);
        if(F.length===1){
          const x=z.filter((c,i)=>!v[c]&&(F[0]>>i&1));
          if(x.length)return{t:1,cells:x,v:1,zone:z,q:ask,p:q>1?`les ${q} cases noires qui manquent à ${nm(R)} ne tiennent que d’une façon sans se toucher`:`la case noire qui manque à ${nm(R)} n’a plus qu’une place`};
        }
      }
      for(const s of spans){
        let u=-1,k=0;for(const c of s){if(v[c]===1){k=9;break}if(!v[c]){k++;u=c}}
        if(k===1)return{t:1,cells:[u],v:1,zone:s,q:'Cette suite de cases touche trois chambres. Que lui faut-il absolument ?',p:'une suite de cases blanches ne traverse jamais plus de deux chambres : celle-ci en toucherait trois, et il ne reste qu’une case pour la couper. Elle est noire'};
      }
      if(max<2)return null;
      const cut=cuts(n,v);
      if(cut)for(let c=0;c<N;c++)if(!v[c]&&cut[c])return{t:2,cells:[c],v:2,zone:[c,...CT.nb(n).a[c]],q:'Les cases blanches restent toutes reliées par les côtés. Y a-t-il ici une case qui sert de passage obligé ?',p:'noircie, cette case couperait les cases blanches en deux : elle est blanche'};
      for(let R=0;R<rooms.length;R++){
        if(num[R]<=0)continue;
        const F=fits(v,R);if(F.length<2)continue;
        let a=-1,o=0;for(const s of F){a&=s;o|=s}
        const z=rooms[R],x=z.filter((c,i)=>!v[c]&&(a>>i&1)),y=z.filter((c,i)=>!v[c]&&!(o>>i&1));
        const ask='Essayez de placer les cases noires de cette chambre sans qu’elles se touchent : certaines cases ont-elles toujours la même couleur ?';
        if(x.length)return{t:2,cells:x,v:1,zone:z,q:ask,p:`de toutes les façons de placer les cases noires de ${nm(R)}, ${x.length>1?'ces cases sont toujours noires':'cette case est toujours noire'}`};
        if(y.length)return{t:2,cells:y,v:2,zone:z,q:ask,p:`${nm(R)} ne peut plus avoir son compte de cases noires si ${y.length>1?'l’une de ces cases l’est : elles sont blanches':'cette case l’est : elle est blanche'}`};
      }
      return null;
    },
    non(m){
      const v=all(m);
      for(let c=0;c<N;c++)if(v[c]===1){const x=O[c].find(y=>v[y]===1);if(x!==undefined)return{p:'deux cases noires se toucheraient',zone:[c,x]}}
      for(let R=0;R<rooms.length;R++){
        if(num[R]<0||fits(v,R).length)continue;
        const b=rooms[R].filter(c=>v[c]===1).length;
        return{p:b>num[R]?`${nm(R)} aurait trop de cases noires`:`${nm(R)} n’aurait plus assez de places pour ses cases noires`,zone:rooms[R]};
      }
      for(const s of spans)if(s.every(c=>v[c]===2))return{p:'une suite de cases blanches traverserait trois chambres',zone:s};
      if(!cuts(n,v))return{p:'des cases blanches seraient coupées du reste',zone:range(N).filter(c=>v[c]===1)};
      return null;
    },
    fini:m=>all(m).every(Boolean)};
  return K;
}

/* ---------- génération ---------- */
const RW={'1x1':.08,'1x2':.5,'1x3':.6,'1x4':.15,'2x2':2,'2x3':3,'2x4':.8,'3x3':1.6}; /* fréquence des formes de chambre */
function roomsOf(n){
  const N=n*n,reg=new Array(N).fill(-1);let id=0;
  for(let c=0;c<N;c++){
    if(reg[c]>=0)continue;
    const r=c/n|0,k=c%n,op=[];let fw=0,tot=0;
    while(k+fw<n&&reg[c+fw]<0)fw++;
    for(let w=1;w<=Math.min(fw,4);w++)for(let h=1;h<=Math.min(n-r,4);h++){
      let q=RW[Math.min(w,h)+'x'+Math.max(w,h)];if(!q)continue;
      if(fw-w===1)q*=.12;if(n-r-h===1)q*=.35;
      op.push([w,h,q]);tot+=q;
    }
    let x=Math.random()*tot,s=op[op.length-1];
    for(const o of op){x-=o[2];if(x<=0){s=o;break}}
    for(let i=0;i<s[1];i++)for(let j=0;j<s[0];j++)reg[c+i*n+j]=id;
    id++;
  }
  return reg;
}
/* cases noires : au moins une par passage, sans contact ni coupure, puis autant qu'il en tient ; null si un passage reste ouvert */
function blacksOf(n,G){
  const N=n*n,O=CT.nb(n).o,blk=new Array(N).fill(0),hit=new Uint8Array(G.spans.length);
  const can=c=>!blk[c]&&!O[c].some(y=>blk[y]);
  const put=c=>{blk[c]=1;if(!cuts(n,blk)){blk[c]=0;return false}for(const s of G.sOf[c])hit[s]=1;return true};
  for(const s of shuffle(range(G.spans.length))){
    if(hit[s])continue;
    const o=G.spans[s].filter(can).map(c=>[c,G.sOf[c].reduce((a,x)=>a+(hit[x]?0:1),0)+Math.random()*1.5]).sort((a,b)=>b[1]-a[1]);
    if(!o.some(x=>put(x[0])))return null;
  }
  for(const c of shuffle(range(N)))if(can(c)&&Math.random()<.9)put(c);
  return blk;
}
const allHit=L=>L.G.spans.every(s=>s.some(c=>L.blk[c]));
/* retouche : la chambre de la case u est coupée en deux */
function splitAt(n,L,u){
  const R=L.reg[u],z=L.G.rooms[R],w=L.G.wd[R],h=z.length/w,o=[];
  if(L.G.rooms.length>n*n/2.8)return null;
  for(let i=1;i<w;i++)o.push([1,i]);
  for(let i=1;i<h;i++)o.push([0,i]);
  if(!o.length)return null;
  const [vert,at]=any(o),reg=L.reg.slice(),id=L.G.rooms.length;
  z.forEach((c,i)=>{if((vert?i%w:i/w|0)>=at)reg[c]=id});
  const H={reg,G:geom(n,reg),blk:L.blk};
  return allHit(H)?H:null;
}
/* retouche : la case u change de couleur, et les noires voisines se replacent */
function shiftAt(n,L,u){
  const {o:O,a:A}=CT.nb(n),blk=L.blk.slice();
  if(blk[u])blk[u]=0;else{for(const y of O[u])blk[y]=0;blk[u]=1}
  if(!cuts(n,blk))return null;
  const near=new Set();for(const x of A[u]){near.add(x);for(const y of A[x])near.add(y)}
  near.delete(u);
  for(const c of shuffle([...near]))if(!blk[c]&&!O[c].some(y=>blk[y])){blk[c]=1;if(!cuts(n,blk))blk[c]=0}
  const H={reg:L.reg,G:L.G,blk};
  return allHit(H)?H:null;
}
/* disposition toujours valable : noires en pas de cavalier (une toutes les cinq cases), chambres d'au moins trois cases de côté */
function safeLayout(n){
  const parts={6:[3,3],7:[3,4],8:[4,4],10:[3,4,3]}[n],of=[],s=Math.random()*5|0;
  parts.forEach((w,i)=>{for(let j=0;j<w;j++)of.push(i)});
  const reg=range(n*n).map(c=>of[c/n|0]*parts.length+of[c%n]),blk=range(n*n).map(c=>((c/n|0)+2*(c%n)+s)%5?0:1);
  return{reg,G:geom(n,reg),blk};
}
function heyGen(d){
  const {n,keep,max,suite,min}=CFG[d],N=n*n,t0=Date.now(),el=()=>Date.now()-t0;
  let best=null,bt=-1,part=null,pq=1e9;
  const count=L=>L.G.rooms.map(z=>z.reduce((a,c)=>a+L.blk[c],0));
  const pack=(L,num)=>({n,reg:L.reg.slice(),num:num.slice(),sol:L.blk.slice(),col:CT.colorRegions(n,L.reg,CT.regsOf(L.reg))});
  const test=(L,num,mx,su,ms)=>{
    const K=heyK({n,reg:L.reg,num},L.G);if(ms)K.end=Date.now()+ms;
    let r;
    try{r=CT.mkRun(K,mx,su)}catch(e){if(e!==STOP)throw e;return{ok:false,t:0,q:1e9,m:new Array(N).fill(0)}}
    r.q=r.m.reduce((s,v)=>s+(v?0:1),0);
    if(r.ok&&r.m.some((v,c)=>(v===1)!==(L.blk[c]===1)))r.ok=false;
    return r;
  };
  for(;;){
    const e0=el();if(best&&(bt>=min||e0>1700)||e0>2000)break;
    /* facile : règles directes seules ; si rien ne vient, éliminations directes admises */
    const mx=max<2&&!best&&e0>900?2:max,reg=roomsOf(n),G=geom(n,reg),blk=blacksOf(n,G);
    if(!blk)continue;
    let L={reg,G,blk},num=count(L),r=test(L,num,mx,0);
    for(let it=0,lost=0;it<500&&lost<60&&!r.ok;it++){
      if(el()>2000)break;
      const und=range(N).filter(c=>!r.m[c]);if(!und.length)break;
      lost++;
      const u=any(und),H=Math.random()<.3?splitAt(n,L,u):shiftAt(n,L,u);if(!H)continue;
      const n2=count(H),r2=test(H,n2,mx,0);
      if(r2.ok||r2.q<=r.q){if(r2.q<r.q)lost=0;L=H;num=n2;r=r2}
    }
    if(!r.ok&&suite&&r.q<N*.4&&el()<2100){const f=test(L,num,mx,suite,300);if(f.ok)r=f}
    if(!r.ok){if(r.q<pq){pq=r.q;part=L}continue}
    /* retrait des nombres tant que les déductions suffisent */
    const ids=shuffle(range(num.length)),mk=Math.ceil(keep*num.length);let left=num.length,t=r.t;
    if(t<4)for(const R of ids){
      if(left<=mk||el()>2300)break;
      const o=num[R];num[R]=-1;
      const f=test(L,num,mx,0);
      if(f.ok){left--;t=f.t}else num[R]=o;
    }
    /* expert : un nombre de moins, au prix d'une hypothèse */
    if(suite&&t<4)for(const R of ids){
      const ms=Math.min(300,2500-el());if(ms<30)break;
      if(num[R]<0)continue;
      const o=num[R];num[R]=-1;
      const f=test(L,num,mx,suite,ms);
      if(f.ok){t=f.t;if(t>3)break}else num[R]=o;
    }
    if(t>bt){bt=t;best=pack(L,num)}
  }
  if(best)return best;
  /* dernier recours : grille plus facile, avec tous ses nombres et quelques cases données là où les déductions bloquent */
  const L=part||safeLayout(n),p=pack(L,count(L)),giv=new Array(N).fill(0);let used=false;
  for(let k=0;k<=N;k++){
    const r=CT.mkRun(heyK(used?{...p,giv}:p,L.G),2,0);if(r.ok)break;
    const und=range(N).filter(c=>!giv[c]&&!r.m[c]);if(!und.length)break;
    const c=any(und);giv[c]=p.sol[c]?1:2;used=true;
  }
  if(used)p.giv=giv;
  return p;
}

/* ---------- état et rendu ---------- */
function heyState(S){
  const p=S.p,{n,reg,num,giv}=p,N=n*n,O=CT.nb(n).o,G=geoOf(p),v=S.m.map((x,c)=>giv&&giv[c]||x),bad=new Set(),cut=new Set();let blacks=0;
  for(let c=0;c<N;c++)if(v[c]===1){blacks++;if(O[c].some(y=>v[y]===1))bad.add(c)}
  const room=G.rooms.map((z,R)=>{
    if(num[R]<0)return'';
    let b=0,u=0;for(const c of z){if(v[c]===1)b++;else if(!v[c])u++}
    return b>num[R]||b+u<num[R]?'ko':b===num[R]?'ok':'';
  });
  for(const s of G.spans)if(s.every(c=>v[c]===2))s.forEach(c=>bad.add(c));
  const open=G.spans.some(s=>!s.some(c=>v[c]===1));
  /* blanches coupées en plusieurs blocs : les blocs hors du plus grand sont signalés */
  const comp=new Int16Array(N).fill(-1),blocs=[];
  for(let c=0;c<N;c++){
    if(v[c]===1||comp[c]>=0)continue;
    const q=[c];comp[c]=blocs.length;
    for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(v[y]!==1&&comp[y]<0){comp[y]=blocs.length;q.push(y)}
    blocs.push(q);
  }
  if(blocs.length>1){
    let g=0;for(let i=1;i<blocs.length;i++)if(blocs[i].length>blocs[g].length)g=i;
    blocs.forEach((q,i)=>{if(i!==g)q.forEach(c=>cut.add(c))});
  }
  return{v,bad,cut,room,open,blacks,one:blocs.length===1};
}
function heyWon(S){
  const st=heyState(S),{num,reg}=S.p,b=num.map(()=>0);
  st.v.forEach((x,c)=>{if(x===1)b[reg[c]]++});
  if(!st.one||st.open||num.some((x,R)=>x>=0&&b[R]!==x))return false;
  const O=CT.nb(S.p.n).o;
  return !st.v.some((x,c)=>x===1&&O[c].some(y=>st.v[y]===1));
}
function heyRender(S){
  const p=S.p,{n,reg,num,col,giv}=p,N=n*n,G=geoOf(p),st=heyState(S);let h='';
  for(let c=0;c<N;c++){
    const R=reg[c],x=st.v[c];let cl='cell h'+col[R],inner='';
    if(x===1){cl+=' blk';inner='<i></i>'}else if(x===2){cl+=' wht';inner='<i></i>'}
    if(giv&&giv[c])cl+=' giv';
    if(st.bad.has(c)||st.cut.has(c))cl+=' bad';
    if(c===CT.flash)cl+=' flash';
    if(num[R]>=0&&G.rooms[R][0]===c)inner+=`<b class="${st.room[R]}">${num[R]}</b>`;
    h+=`<div class="${cl}" data-i="${c}" style="--d:${(c/n|0)+c%n}">${inner}</div>`;
  }
  h+=CT.regSvg(n,reg);
  CT.board.className='heya'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${st.blacks} case${st.blacks>1?'s':''} noircie${st.blacks>1?'s':''}`);
}

/* ---------- aide graduée : erreurs, règle directe, puis moteur commun (élimination directe, hypothèse) ---------- */
function putAll(S,cells,v){
  const g=[];for(const c of cells)if(S.m[c]!==v){g.push([c,S.m[c]]);S.m[c]=v}
  if(!g.length)return -1;
  CT.pushHist(g);return g[0][0];
}
const up=s=>s.charAt(0).toUpperCase()+s.slice(1);
function heyExplain(S){
  const p=S.p,{n,sol}=p,N=n*n,O=CT.nb(n).o,K=heyK(p),v=K.all(S.m);
  for(let c=0;c<N;c++){
    if(v[c]!==1)continue;
    const x=O[c].find(y=>v[y]===1);if(x===undefined)continue;
    const b=[c,x].find(y=>!sol[y]&&K.free(y));if(b===undefined)continue;
    return{steps:[
      {text:'Deux cases noires se touchent par un côté : c’est interdit.',zone:[c,x]},
      {text:'Celle-ci est de trop.',zone:[c,x],focus:[b]}
    ],apply:S=>CT.markPut(S,b),label:'Corriger'};
  }
  const wrong=range(N).filter(c=>K.free(c)&&((S.m[c]===1&&!sol[c])||(S.m[c]===2&&sol[c])));
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  const e=K.ded(S.m,9);
  if(e)return{steps:[{text:e.q,zone:e.zone},{text:up(e.p)+'.',zone:e.zone,focus:e.cells}],apply:S=>putAll(S,e.cells,e.v),label:e.v===1?'Noircir':'Marquer blanc',kind:'direct'+e.t};
  const x=CT.mkExplain(S,K);if(x)return x;
  /* dernier recours : une case de la solution */
  const left=range(N).filter(c=>K.free(c)&&sol[c]&&S.m[c]!==1);if(!left.length)return null;
  const c=left[0],z=K.near(c);
  return{steps:[
    {text:'Pas de déduction simple ici. Dans la zone teintée, cherchez les suites de cases qui touchent trois chambres et les places où les couper.',zone:z},
    {text:'Dans la solution, cette case est noire.',zone:z,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}

const CSS=`
#app.gm-heyawake{--sc1:light-dark(#dfe0ee,#1a1c30);--sc2:light-dark(#9fa3c4,#0b0c18);--mk:light-dark(rgba(50,52,100,.1),rgba(170,180,255,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='128'%3E%3Cpath d='M0 0h96v5H0zM0 0h5v128H0zM46 0h3v128h-3zM0 41h96v3H0zM0 84h96v3H0z'/%3E%3C/svg%3E") center/96px 128px}
.heya{--rline:light-dark(#3b2a1c,#e4cfae);display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);gap:1px;background:light-dark(#cdbf9c,#23222f);border-radius:7px;overflow:hidden;box-shadow:0 0 0 2.6px var(--rline),0 0 0 8px light-dark(#7a5a3c,#4a3728),0 0 0 9.5px light-dark(#4d3622,#241910),0 22px 40px -4px var(--shd)}
.heya .cell{position:relative;background:repeating-linear-gradient(90deg,rgba(70,60,20,.05) 0 1px,transparent 1px 4px),var(--h)}
.heya .h0{--h:light-dark(#f4edd6,#3a3b4e)}.heya .h1{--h:light-dark(#e4e8d2,#33434a)}.heya .h2{--h:light-dark(#efe0cb,#4a3f47)}.heya .h3{--h:light-dark(#e1e2ec,#40405f)}.heya .h4{--h:light-dark(#f3dcd2,#4b3a3a)}
.heya .cell i{position:absolute;pointer-events:none}
.heya .blk i{inset:6%;border-radius:34% 40% 32% 42%/40% 34% 42% 32%;background:radial-gradient(110% 90% at 32% 16%,#7d84a6,#3a3f5e 42%,#14162a 88%);box-shadow:inset 0 1.5px 1px rgba(255,255,255,.35),inset 0 -3px 5px rgba(0,0,0,.5),0 2.5px 4px rgba(20,15,10,.5)}
.heya .cell:nth-child(3n) i{border-radius:42% 34% 40% 34%/34% 42% 34% 40%}
.heya .wht{background:repeating-linear-gradient(90deg,rgba(70,60,20,.05) 0 1px,transparent 1px 4px),linear-gradient(light-dark(rgba(255,255,255,.55),rgba(255,255,255,.13)),light-dark(rgba(255,255,255,.3),rgba(255,255,255,.08))),var(--h)}
.heya .wht i{left:41%;top:41%;width:18%;height:18%;border-radius:50%!important;background:light-dark(#fff,#dfe3ff);box-shadow:0 0 0 1.5px light-dark(rgba(80,70,40,.55),rgba(0,0,0,.4))}
.heya .giv::after{content:"";position:absolute;right:7%;bottom:7%;width:14%;height:14%;border-radius:2px;background:light-dark(#8a6a45,#d8b98c)}
.heya .cell b{position:absolute;left:9%;top:6%;font:700 calc(var(--cs)*.42)/1 Outfit,system-ui,sans-serif;color:light-dark(#2a2d52,#eef0ff);pointer-events:none}
.heya .blk b{color:#fff;text-shadow:0 1px 2px #000}
.heya b.ok{opacity:.5}
.heya b.ko{color:#fff;background:var(--err);border-radius:4px;padding:1px 3px;left:5%;top:4%;text-shadow:none}
.heya .bad{background:color-mix(in srgb,var(--err) 42%,var(--h))}
.heya .blk.bad i{background:radial-gradient(110% 90% at 32% 16%,#ff9c90,#b8372c 50%,#5c120c)}`;

const spec={
  name:'Heyawake',alias:'Chambres à noircir',fam:'grilles',ord:25,pal:'basalt',kind:'mark',
  pens:[['hey-blk','Noircir'],['hey-wht','Blanche']],
  rule:'Noircissez des cases sans qu’elles se touchent : aucune ligne droite de cases blanches ne traverse plus de deux chambres, et toutes les blanches restent reliées.',
  rules:`<ul><li>La grille est découpée en chambres rectangulaires. Un nombre donne la quantité exacte de cases noires de sa chambre ; une chambre sans nombre peut en contenir autant qu’on veut, même aucune.</li><li>Deux cases noires ne se touchent jamais par un côté (en diagonale, c’est permis).</li><li>Les cases blanches forment un seul bloc : on passe de l’une à l’autre par les côtés, sans traverser de case noire.</li><li>En ligne droite, une suite de cases blanches ne traverse jamais plus de deux chambres : une case noire doit la couper avant la troisième.</li></ul><p>Outil Blanche : marquez d’un point les cases qui restent blanches, en glissant le doigt pour aller plus vite. Passent en rouge : deux cases noires côte à côte, une suite de cases marquées blanches qui touche trois chambres, les cases blanches coupées du reste et le nombre d’une chambre qui ne peut plus avoir son compte. Une case munie d’un petit carré est donnée d’office.</p><p>De facile à difficile, les règles suffisent, sans rien supposer ; une grille expert demande une hypothèse au plus. L’indice explique chaque déduction.</p>`,
  vignette:`<defs><linearGradient id="v-heyawake-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6a72b5"/><stop offset="1" stop-color="#20264f"/></linearGradient><radialGradient id="v-heyawake-s" cx=".34" cy=".22" r=".85"><stop stop-color="#8d95bb"/><stop offset=".45" stop-color="#3c4163"/><stop offset="1" stop-color="#121427"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-heyawake-b)"/><rect x="12" y="15" width="72" height="72" rx="5" fill="#070a20" fill-opacity=".4"/><rect x="10" y="10" width="76" height="76" rx="6" fill="#4d3622"/><path d="M14 14h34v34H14z" fill="#f6eed4"/><path d="M48 14h34v17H48z" fill="#e3e9d0"/><path d="M48 31h34v34H48z" fill="#f3dccf"/><path d="M14 48h34v34H14z" fill="#e0e2ef"/><path d="M48 65h34v17H48z" fill="#f6eed4"/><path d="M31 14v68M65 14v68M14 31h68M14 65h68M48 48h34M14 48h34" stroke="#6b5a35" stroke-opacity=".28" stroke-width="1"/><path d="M48 14v68M14 48h34M48 31h34M48 65h34" stroke="#3b2a1c" stroke-width="3.4" stroke-linecap="square"/><g fill="#1a1208" fill-opacity=".35"><ellipse cx="40.5" cy="26" rx="8" ry="5"/><ellipse cx="23.5" cy="43" rx="8" ry="5"/><ellipse cx="57.500" cy="43" rx="8" ry="5"/><ellipse cx="74" cy="60" rx="8" ry="5"/><ellipse cx="40.5" cy="60" rx="8" ry="5"/><ellipse cx="57.5" cy="77" rx="8" ry="5"/></g><g fill="url(#v-heyawake-s)"><path d="M33 22c0-5 3-7.500 8-7.500s7.500 3 7 8-3 7-8 7-7-3-7-7.500z"/><path d="M16 39c0-5 3-7.500 8-7.500s7.500 3 7 8-3 7-8 7-7-3-7-7.500z"/><path d="M50 39c0-5 3-7.500 8-7.500s7.500 3 7 8-3 7-8 7-7-3-7-7.500z"/><path d="M66.500 56c0-5 3-7.500 8-7.500s7.500 3 7 8-3 7-8 7-7-3-7-7.500z"/><path d="M33 56c0-5 3-7.500 8-7.500s7.500 3 7 8-3 7-8 7-7-3-7-7.500z"/><path d="M50 73c0-5 3-7.500 8-7.500s7.500 3 7 8-3 7-8 7-7-3-7-7.500z"/></g><g font-family="Outfit,system-ui,sans-serif" font-weight="700" font-size="13" text-anchor="middle" fill="#272b57"><text x="22.500" y="27.500">2</text><text x="22.500" y="61.500">1</text></g>`,
  glyph:`<rect x="5" y="5" width="38" height="38" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 5v38M5 27h19M24 17h19" stroke="#fff" stroke-width="3"/><rect x="28" y="22" width="11" height="11" rx="3.5" fill="#fff"/><rect x="9" y="9.500" width="11" height="11" rx="3.5" fill="#fff"/><rect x="9" y="31" width="8.500" height="8.500" rx="3" fill="#fff" fill-opacity=".45"/>`,
  label:d=>`${CFG[d].n} × ${CFG[d].n}`,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="hey-blk" viewBox="0 0 24 24"><path d="M4 12c0-5.500 3-8 8-8s8 3 8 8-3 8-8 8-8-3-8-8z" fill="currentColor"/><path d="M7.500 9.500c.6-1.800 2-2.800 4-2.900" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" fill="none" stroke-linecap="round"/></symbol>
<symbol id="hey-wht" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="12" cy="12" r="2.600" fill="currentColor"/></symbol>`);
    ct.css(CSS);
  },
  gen:heyGen,locked:(S,c)=>!!(S.p.giv&&S.p.giv[c]),render:heyRender,won:heyWon,explain:heyExplain,
  finish:S=>{S.m=S.m.map(v=>v===1?1:0)}
};
(window.CTQ=window.CTQ||[]).push(['heyawake',spec]);
})();
