/* Casse-tête : Calcudoku (cages et calculs). Jeu à chiffres, rendu par CT.renderDigits.
   p.reg = cage de chaque case, p.cages = [{cells,o,t}] (o : '+', '-', '*', '/', '=' pour une case donnée),
   p.lab = étiquette de la première case de chaque cage. Le pavé va de 1 à n : max est un accesseur
   qui lit la taille de la partie en cours (le moteur lit G.max à chaque dessin des outils). */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const SZ={facile:4,moyen:5,difficile:6,expert:7};
const SYM={'+':'+','-':'−','*':'×','/':'÷'};

/* carré latin aléatoire (retour arrière), repli : carré cyclique mélangé */
function latin(n){
  for(let at=0;at<20;at++){
    const v=new Array(n*n).fill(0),R=new Int32Array(n),C=new Int32Array(n);let nodes=0;
    const rec=c=>{
      if(c===n*n)return true;
      if(++nodes>20000)return false;
      const r=c/n|0,k=c%n,used=R[r]|C[k];
      for(const d of shuffle(range(n).map(i=>i+1))){
        const b=1<<d;if(used&b)continue;
        v[c]=d;R[r]|=b;C[k]|=b;
        if(rec(c+1))return true;
        R[r]&=~b;C[k]&=~b;
      }
      v[c]=0;return false;
    };
    if(rec(0))return v;
  }
  const rows=shuffle(range(n)),cols=shuffle(range(n)),sym=shuffle(range(n).map(i=>i+1));
  return range(n*n).map(c=>sym[(rows[c/n|0]+cols[c%n])%n]);
}
/* découpage en cages de 1 à 4 cases (peu de cages d'une case) */
function partition(n){
  const O=CT.nb(n).o,N=n*n,reg=new Array(N).fill(-1),regs=[];
  const w=[.04,.42,.33,.21];
  const pick=()=>{let x=Math.random();for(let i=0;i<4;i++){x-=w[i];if(x<=0)return i+1}return 4};
  for(const c of shuffle(range(N))){
    if(reg[c]>=0)continue;
    const id=regs.length,cells=[c],sz=pick();reg[c]=id;
    while(cells.length<sz){
      const fr=[];for(const x of cells)for(const y of O[x])if(reg[y]<0&&!fr.includes(y))fr.push(y);
      if(!fr.length)break;
      const y=fr[Math.random()*fr.length|0];reg[y]=id;cells.push(y);
    }
    regs.push(cells);
  }
  for(let id=0;id<regs.length;id++){
    if(regs[id].length!==1||Math.random()<.12)continue;
    const c=regs[id][0];let b=-1;
    for(const y of O[c]){const j=reg[y];if(j!==id&&regs[j].length<4&&(b<0||regs[j].length<regs[b].length))b=j}
    if(b>=0){regs[b].push(c);reg[c]=b;regs[id]=[]}
  }
  return regs.filter(x=>x.length);
}
/* valeur de l'opération o sur les chiffres vals (null si impossible) */
function target(o,vals){
  switch(o){
    case '+':return vals.reduce((a,b)=>a+b,0);
    case '*':return vals.reduce((a,b)=>a*b,1);
    case '-':return Math.abs(vals[0]-vals[1]);
    case '/':{const a=Math.max(vals[0],vals[1]),b=Math.min(vals[0],vals[1]);return a%b?null:a/b}
    default:return vals[0];
  }
}
function opFor(vals){
  const s=vals.length;
  if(s===1)return['=',vals[0]];
  if(s===2){
    const a=Math.max(vals[0],vals[1]),b=Math.min(vals[0],vals[1]),opts=['-','-','+','*'];
    if(a%b===0)opts.push('/','/');
    const o=opts[Math.random()*opts.length|0];
    return[o,target(o,vals)];
  }
  const o=Math.random()<.5?'*':'+';
  return[o,target(o,vals)];
}
/* toutes les façons de remplir une cage (chiffres distincts sur une même ligne ou colonne) */
function tuples(n,cells,o,t){
  const s=cells.length,out=[],cur=new Array(s),rr=cells.map(c=>c/n|0),kk=cells.map(c=>c%n);
  const rec=i=>{
    if(i===s){if(target(o,cur)===t)out.push(cur.slice());return}
    let sm=0,pr=1;for(let j=0;j<i;j++){sm+=cur[j];pr*=cur[j]}
    for(let d=1;d<=n;d++){
      let ok=true;
      for(let j=0;j<i;j++)if(cur[j]===d&&(rr[j]===rr[i]||kk[j]===kk[i])){ok=false;break}
      if(!ok)continue;
      if(o==='+'&&sm+d+(s-i-1)>t)continue;
      if(o==='*'&&t%(pr*d))continue;
      cur[i]=d;rec(i+1);
    }
  };
  rec(0);
  return out;
}
/* solveur : carré latin + cages (filtrage des remplissages compatibles), case la plus contrainte d'abord */
function calcSolve(n,cages,limit,maxNodes){
  const N=n*n,v=new Int8Array(N),R=new Int32Array(n),C=new Int32Array(n),K=cages.length,am=new Int32Array(4),sols=[];
  let nodes=0,aborted=false;
  const rec=()=>{
    if(++nodes>maxNodes){aborted=true;return true}
    let best=-1,bm=0,bc=99;
    for(let q=0;q<K;q++){
      const cells=cages[q].cells,tup=cages[q].tup,s=cells.length;
      let free=0;for(const c of cells)if(!v[c])free++;
      if(!free)continue;
      am.fill(0);let any=false;
      for(const t of tup){
        let ok=true;
        for(let i=0;i<s;i++){
          const c=cells[i],x=t[i];
          if(v[c]){if(v[c]!==x){ok=false;break}}
          else if((R[c/n|0]|C[c%n])&(1<<x)){ok=false;break}
        }
        if(ok){any=true;for(let i=0;i<s;i++)am[i]|=1<<t[i]}
      }
      if(!any)return false;
      for(let i=0;i<s;i++){
        const c=cells[i];if(v[c])continue;
        const k=pop(am[i]);
        if(k<bc){bc=k;best=c;bm=am[i]}
      }
    }
    if(best<0){sols.push(Array.from(v));return sols.length>=limit}
    const r=best/n|0,k=best%n;
    for(let d=1;d<=n;d++){
      if(!(bm&(1<<d)))continue;
      const b=1<<d;
      v[best]=d;R[r]|=b;C[k]|=b;
      const st=rec();
      v[best]=0;R[r]&=~b;C[k]&=~b;
      if(st)return true;
    }
    return false;
  };
  rec();
  return{sols,aborted};
}
function build(n,sol,regs,ops){
  const N=n*n,reg=new Array(N).fill(0),giv=new Array(N).fill(0),lab=new Array(N).fill('');
  regs.forEach((cells,id)=>{
    for(const c of cells)reg[c]=id;
    const [o,t]=ops[id];
    if(cells.length===1)giv[cells[0]]=sol[cells[0]];
    else lab[Math.min(...cells)]=t+SYM[o];
  });
  return{n,reg,col:CT.colorRegions(n,reg,regs),giv,sol:sol.slice(),lab,
    cages:regs.map((cells,id)=>({cells:cells.slice(),o:ops[id][0],t:ops[id][1]}))};
}
function genCalc(d){
  const n=SZ[d],N=n*n,t0=Date.now(),late=()=>Date.now()-t0>2600,maxNodes=n<7?40000:60000;
  let fallback=null;
  for(let at=0;at<80&&!late();at++){
    const sol=latin(n);
    for(let pt=0;pt<6&&!late();pt++){
      const regs=partition(n),ops=regs.map(cells=>opFor(cells.map(c=>sol[c])));
      const cg=regs.map((cells,i)=>({cells,tup:tuples(n,cells,ops[i][0],ops[i][1])}));
      const regOf=new Array(N).fill(0);regs.forEach((cells,id)=>cells.forEach(c=>regOf[c]=id));
      for(let it=0;it<30&&!late();it++){
        const r=calcSolve(n,cg,2,maxNodes);
        if(!r.aborted&&r.sols.length===1)return Object.assign(build(n,sol,regs,ops),{uniq:true});
        if(!fallback)fallback=Object.assign(build(n,sol,regs,ops),{uniq:false});
        if(r.aborted)break;
        const alt=r.sols.find(s=>s.some((x,c)=>x!==sol[c]));
        if(!alt)break;
        /* changer l'opération d'une cage où les deux solutions diffèrent, pour exclure l'autre solution */
        let changed=false;
        for(const c of shuffle(range(N).filter(c=>alt[c]!==sol[c]))){
          const id=regOf[c],cells=regs[id],sv=cells.map(x=>sol[x]),av=cells.map(x=>alt[x]);
          for(const o of shuffle(cells.length===2?['-','/','+','*']:['+','*'])){
            const t=target(o,sv);
            if(t===null||target(o,av)===t)continue;
            ops[id]=[o,t];cg[id].tup=tuples(n,cells,o,t);changed=true;break;
          }
          if(changed)break;
        }
        if(!changed)break;
      }
    }
  }
  return fallback;
}

/* ---------- règles ---------- */
function calcBad(S,vals){
  const {n,cages}=S.p,bad=new Set();
  for(let c=0;c<n*n;c++){
    const v=vals[c];if(!v)continue;
    const r=c/n|0,k=c%n;
    for(let j=0;j<n;j++){
      const a=r*n+j,b=j*n+k;
      if(a!==c&&vals[a]===v)bad.add(c);
      if(b!==c&&vals[b]===v)bad.add(c);
    }
  }
  for(const g of cages){
    const vs=g.cells.map(c=>vals[c]);
    if(vs.every(Boolean)&&target(g.o,vs)!==g.t)g.cells.forEach(c=>bad.add(c));
  }
  return bad;
}
const PC={};
function peersOf(n){
  if(PC[n])return PC[n];
  return PC[n]=range(n*n).map(c=>{const r=c/n|0,k=c%n,o=[];for(let j=0;j<n;j++){if(j!==k)o.push(r*n+j);if(j!==r)o.push(j*n+k)}return o});
}

/* ---------- aide graduée ----------
   Erreurs (si la solution est unique), puis sur l'état du joueur : case dont la ligne et la colonne
   ont déjà tous les autres chiffres, cage à un seul remplissage possible, chiffre à une seule place
   dans une ligne ou une colonne, case à un seul candidat compte tenu de sa cage ; sinon piste par les notes. */
const digitsOf=(n,m)=>range(n).map(i=>i+1).filter(d=>m&(1<<d));
const cageName=g=>`« ${g.t}${SYM[g.o]||''} »`;
function calcExplain(S){
  const {n,sol,giv,cages,reg}=S.p,N=n*n,vals=CT.digVals(S),P=peersOf(n),full=(1<<(n+1))-2;
  if(S.p.uniq!==false){
    const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
    if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  }
  const rc=range(N).map(c=>{if(vals[c])return 0;let m=full;for(const x of P[c])if(vals[x])m&=~(1<<vals[x]);return m});
  const cm=rc.slice(),info=cages.map(g=>{
    const empt=g.cells.filter(c=>!vals[c]);
    if(!empt.length)return null;
    const all=tuples(n,g.cells,g.o,g.t);
    const ok=all.filter(t=>g.cells.every((c,i)=>vals[c]?vals[c]===t[i]:!!(rc[c]&(1<<t[i]))));
    g.cells.forEach((c,i)=>{if(!vals[c])cm[c]&=ok.reduce((a,t)=>a|(1<<t[i]),0)});
    return{all,ok,empt};
  });
  const lineName=L=>L<n?`la <b>ligne ${L+1}</b>`:`la <b>colonne ${L-n+1}</b>`;
  const lineCells=L=>L<n?CT.rowCells(S,L):CT.colCells(S,L-n);
  const putAll=list=>S=>{let f=-1;for(const [c,d] of list){if(!S.m[c]&&!S.p.giv[c]){CT.digitPut(S,c,d);if(f<0)f=c}}return f};
  /* 1. ligne et colonne suffisent */
  for(let c=0;c<N;c++)if(rc[c]&&!(rc[c]&(rc[c]-1))){
    const r=c/n|0,d=digitsOf(n,rc[c])[0];
    return{steps:[
      {text:`Une case de la <b>ligne ${r+1}</b> n’a plus qu’un chiffre possible : regardez sa ligne et sa colonne.`,zone:CT.rowCells(S,r)},
      {text:`Cette case : sa ligne et sa colonne contiennent déjà ${digitsOf(n,full&~rc[c]).join(', ')}. Quel chiffre manque ?`,zone:P[c],focus:[c]}
    ],apply:putAll([[c,d]])};
  }
  /* 2. cage à un seul remplissage */
  for(let id=0;id<cages.length;id++){
    const g=cages[id],it=info[id];
    if(!it||it.ok.length!==1)continue;
    const combos=[...new Set(it.all.map(t=>t.slice().sort((a,b)=>a-b).join(', ')))];
    const t=it.ok[0],list=g.cells.map((c,i)=>[c,t[i]]).filter(([c])=>!vals[c]);
    const op={'+':'la somme','*':'le produit','-':'l’écart','/':'le quotient'}[g.o]||'le résultat';
    return{steps:[
      {text:`La cage ${cageName(g)} ne peut plus se remplir que d’une seule façon.`,zone:g.cells},
      {text:`${op.charAt(0).toUpperCase()+op.slice(1)} de ses ${g.cells.length} chiffres vaut ${g.t}. `+
        (combos.length<=6?`Combinaisons possibles : ${combos.map(s=>`{${s}}`).join(' ; ')}. `:`Il y a ${combos.length} combinaisons au départ. `)+
        'Les chiffres déjà placés dans ses lignes et ses colonnes n’en laissent qu’une, dans un seul ordre.',zone:g.cells,focus:it.empt}
    ],apply:putAll(list),label:'Remplir la cage'};
  }
  /* 3. chiffre à une seule place dans une ligne ou une colonne */
  for(let L=0;L<2*n;L++){
    const cells=lineCells(L);
    for(let d=1;d<=n;d++){
      if(cells.some(c=>vals[c]===d))continue;
      const places=cells.filter(c=>!vals[c]&&cm[c]&(1<<d));
      if(places.length!==1)continue;
      const c=places[0];
      return{steps:[
        {text:`Dans ${lineName(L)}, un chiffre n’a plus qu’une place possible.`,zone:cells},
        {text:`C’est le <b>${d}</b> : les autres cases vides ne peuvent pas le recevoir, soit parce que leur ${L<n?'colonne':'ligne'} le contient déjà, soit parce que le calcul de leur cage l’interdit.`,zone:cells},
        {text:`Il ne reste que cette case pour le ${d}.`,zone:cells,focus:[c]}
      ],apply:putAll([[c,d]])};
    }
  }
  /* 4. case à un seul candidat, compte tenu de sa cage */
  for(let c=0;c<N;c++)if(cm[c]&&!(cm[c]&(cm[c]-1))){
    const r=c/n|0,g=cages[reg[c]],d=digitsOf(n,cm[c])[0];
    return{steps:[
      {text:`Une case de la <b>ligne ${r+1}</b> n’a plus qu’un chiffre possible, si l’on tient compte du calcul de sa cage.`,zone:CT.rowCells(S,r)},
      {text:`Sa ligne et sa colonne laissent ${digitsOf(n,rc[c]).join(', ')} ; parmi eux, la cage ${cageName(g)} n’en accepte qu’un.`,zone:g.cells,focus:[c]}
    ],apply:putAll([[c,d]])};
  }
  /* 5. piste générale */
  let best=-1;
  for(let c=0;c<N;c++)if(!vals[c]&&cm[c]&&(best<0||pop(cm[c])<pop(cm[best])))best=c;
  if(best<0){best=range(N).find(c=>!vals[c]);if(best===undefined)return null}
  const g=cages[reg[best]];
  return{steps:[
    {text:`Pas de déduction simple. Notez les candidats (mode Notes) des cases de la cage ${cageName(g)}, en tenant compte de son calcul et des chiffres de leurs lignes et colonnes.`,zone:g.cells},
    {text:cm[best]?`Cette case n’a que ${pop(cm[best])} possibilités : ${digitsOf(n,cm[best]).join(', ')}.`:'Commencez par cette case.',zone:g.cells,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}
const T='font-family="Outfit,system-ui,sans-serif" font-weight="600" fill="#fff" text-anchor="middle"';

const spec={
  name:'Calcudoku',alias:'Cages et calculs',fam:'grilles',ord:8,pal:'moss',kind:'digit',boardClass:'calc',
  get max(){const S=CT&&CT.S;return S&&S.g==='calcudoku'&&S.p?S.p.n:7},
  get fullAt(){return this.max},
  rule:'Un chiffre de 1 à n par ligne et par colonne ; les chiffres de chaque cage donnent le résultat indiqué.',
  rules:`<ul><li>Une grille de n × n cases reçoit les chiffres de 1 à n, une seule fois par ligne et par colonne.</li><li>La grille est découpée en cages entourées d’un trait épais. L’étiquette d’une cage donne un résultat et une opération : les chiffres de la cage, combinés par cette opération, donnent ce résultat.</li><li>Pour − et ÷ (cages de deux cases), on part du plus grand chiffre.</li><li>Un chiffre peut se répéter dans une cage, s’il n’est ni sur la même ligne ni sur la même colonne.</li><li>Les cages d’une seule case sont données.</li></ul><p>Touchez une case puis un chiffre du pavé. Mode Notes : notez les chiffres possibles ; un chiffre posé efface les notes devenues impossibles dans sa ligne et sa colonne. Une cage complète et fausse passe en rouge.</p>`,
  glyph:`<rect x="6" y="6" width="36" height="36" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 6v18h18M6 33h18" stroke="#fff" stroke-width="3" fill="none"/><path d="M24 24v18M6 24h18M33 24v18" stroke="#fff" stroke-opacity=".4" stroke-width="1.6" fill="none"/><text x="14.5" y="15.5" font-size="8.5" ${T}>12×</text><text x="15" y="30" font-size="9" ${T} fill-opacity=".75">4</text><text x="33" y="19" font-size="9" ${T} fill-opacity=".75">3</text><text x="28.5" y="38" font-size="9" ${T}>2</text>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){
    CT=ct;if(ready)return;ready=true;
    ct.css(`.tect.calc .cdl{position:absolute;left:3px;top:2px;font:600 max(9px,calc(var(--cs)*.21))/1 Inter,system-ui,sans-serif;color:var(--ink);letter-spacing:-.02em;white-space:nowrap;pointer-events:none}
.tect.calc .cell>b{top:calc(var(--cs)*.07)}
.tect.calc .notes{padding:30% 6% 3%}`);
  },
  gen:genCalc,bad:calcBad,explain:calcExplain,
  cellMax:S=>S.p.n,
  peers:(S,c)=>peersOf(S.p.n)[c],
  zone:(S,c)=>new Set(peersOf(S.p.n)[c]),
  cellExtra:(S,c)=>S.p.lab[c]?`<span class="cdl">${S.p.lab[c]}</span>`:''
};
(window.CTQ=window.CTQ||[]).push(['calcudoku',spec]);
})();
