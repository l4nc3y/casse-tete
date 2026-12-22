/* Casse-tête : Sudoku irrégulier (zones biscornues). Jeu à chiffres, rendu par CT.renderDigits.
   p.n : côté ; p.reg[c] : zone de la case c ; p.col[zone] : teinte. Le pavé va de 1 à n : max est un accesseur
   qui lit la taille de la partie en cours, comme dans Calcudoku. */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const pick=a=>a[Math.random()*a.length|0];
const one=m=>!!m&&!(m&(m-1));
const full=n=>(1<<(n+1))-2;
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const digs=m=>lst(CT.cdBits(m));
/* côté, cases données visées, rang des techniques admises, rang réellement demandé, éliminations d'affilée au plus */
const LV={facile:[6,13,1,1,0],moyen:[7,16,2,2,2],difficile:[8,18,3,2,4],expert:[9,20,4,3,5]};

/* ---------- zones ---------- */
/* découpage de départ : blocs réguliers (6, 8, 9) ou lignes (7) */
function start(n){
  const h={6:2,8:2,9:3}[n]||1,w=n/h;
  return range(n*n).map(c=>((c/n|0)/h|0)*h+((c%n)/w|0));
}
/* échanges de cases entre zones voisines, d'un seul tenant et à taille constante ; les formes compactes sont un peu favorisées */
function zones(n){
  const N=n*n,O=CT.nb(n).o,reg=start(n);
  const whole=id=>{
    const q=[reg.indexOf(id)],s=new Uint8Array(N);s[q[0]]=1;
    for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(reg[y]===id&&!s[y]){s[y]=1;q.push(y)}
    return q.length===n;
  };
  const near=(c,id)=>{let k=0;for(const y of O[c])if(reg[y]===id)k++;return k};
  for(let it=0,k=0;it<5000&&k<130;it++){
    const a=Math.random()*N|0,A=reg[a],B=reg[pick(O[a])];if(A===B)continue;
    const L=[];for(let c=0;c<N;c++)if(reg[c]===B&&O[c].some(y=>y!==a&&reg[y]===A))L.push(c);
    if(!L.length)continue;
    const b=pick(L),old=near(a,A)+near(b,B);
    reg[a]=B;reg[b]=A;
    const now=near(a,B)+near(b,A);
    if((now>=old||Math.random()<Math.exp((now-old)/1.3))&&whole(A)&&whole(B))k++;
    else{reg[a]=A;reg[b]=B}
  }
  /* une zone droite, confondue avec une ligne ou une colonne, n'apporterait rien */
  for(const z of CT.regsOf(reg))if(z.every(c=>(c/n|0)===(z[0]/n|0))||z.every(c=>c%n===z[0]%n))return null;
  return reg;
}
/* teintes : jamais la même pour deux zones qui se touchent, cinq au plus */
function tints(n,reg){
  const O=CT.nb(n).o,adj=range(n).map(()=>new Set());
  reg.forEach((r,c)=>{for(const y of O[c])if(reg[y]!==r)adj[r].add(reg[y])});
  const col=new Array(n).fill(-1),order=range(n).sort((a,b)=>adj[b].size-adj[a].size),used=[0,0,0,0,0];
  const rec=i=>{
    if(i===n)return true;
    const id=order[i];
    for(const k of range(5).sort((a,b)=>used[a]-used[b])){
      if([...adj[id]].some(x=>col[x]===k))continue;
      col[id]=k;used[k]++;if(rec(i+1))return true;
      col[id]=-1;used[k]--;
    }
    return false;
  };
  return rec(0)?col:CT.colorRegions(n,reg,CT.regsOf(reg));
}
/* grille complète pour ces zones, ou null : abandon dès qu'un chiffre n'a plus de place dans une zone, ou après max essais */
function fillGrid(n,reg,max){
  const N=n*n,F=full(n),v=new Array(N).fill(0),R=new Int32Array(n),C=new Int32Array(n),G=new Int32Array(n);let nodes=0;
  const rec=()=>{
    if(++nodes>max)return -1;
    let best=-1,bm=0,bc=99;const o=G.slice();
    for(let c=0;c<N;c++){
      if(v[c])continue;
      const m=F&~(R[c/n|0]|C[c%n]|G[reg[c]]);if(!m)return 0;
      o[reg[c]]|=m;const k=pop(m);if(k<bc){bc=k;best=c;bm=m}
    }
    if(best<0)return 1;
    for(let i=0;i<n;i++)if(o[i]!==F)return 0;
    const r=best/n|0,k=best%n,g=reg[best];
    for(const d of shuffle(CT.cdBits(bm))){
      const b=1<<d;v[best]=d;R[r]|=b;C[k]|=b;G[g]|=b;
      const s=rec();if(s)return s;
      v[best]=0;R[r]&=~b;C[k]&=~b;G[g]&=~b;
    }
    return 0;
  };
  return rec()===1?v:null;
}

/* ---------- modèle de déduction (CT.cdRun, CT.cdExplain) ---------- */
/* règle des restes : q lignes voisines et les q zones qui les recouvrent le mieux contiennent les mêmes chiffres ;
   les cases x (lignes hors des zones) portent donc les mêmes chiffres que les cases y (zones hors des lignes) */
function leftovers(n,reg,regs){
  const o=[];
  for(const kind of ['ligne','colonne'])for(let q=1;q<n;q++)for(let a=0;a+q<=n;a++){
    const pos=c=>kind==='ligne'?c/n|0:c%n,inn=c=>pos(c)>=a&&pos(c)<a+q;
    const cnt=regs.map(z=>z.filter(inn).length),top=range(n).sort((x,y)=>cnt[y]-cnt[x]).slice(0,q);
    if(q*n-top.reduce((s,i)=>s+cnt[i],0)>3)continue;
    const x=range(n*n).filter(c=>inn(c)&&!top.includes(reg[c])),y=top.flatMap(i=>regs[i].filter(c=>!inn(c)));
    if(x.length)o.push({x,y,q,nm:q>1?`les <b>${kind}s ${a+1} ${q>2?'à':'et'} ${a+q}</b>`:`la <b>${kind} ${a+1}</b>`});
  }
  return o.sort((e,f)=>e.x.length-f.x.length||e.q-f.q);
}
function model(n,reg){
  const N=n*n,F=full(n),regs=CT.regsOf(reg),W=leftovers(n,reg,regs);
  const units=[
    ...regs.map(z=>({c:z,d:F,k:'z',nm:`la zone de la case <b>ligne ${(z[0]/n|0)+1}, colonne ${z[0]%n+1}</b>`})),
    ...range(n).map(r=>({c:range(n).map(k=>r*n+k),d:F,k:'r',nm:`la <b>ligne ${r+1}</b>`})),
    ...range(n).map(k=>({c:range(n).map(r=>r*n+k),d:F,k:'c',nm:`la <b>colonne ${k+1}</b>`}))];
  return{N,units,peers:peersOf(n,reg),init:new Array(N).fill(F),
    extra(cand,done,tier){
      for(const w of W){
        if((w.x.length>1)!==(tier===3))continue;
        const mx=w.x.reduce((a,c)=>a|cand[c],0),my=w.y.reduce((a,c)=>a|cand[c],0),rem=[];
        for(const c of w.x)if(!done[c]&&cand[c]&~my)rem.push([c,cand[c]&~my]);
        for(const c of w.y)if(!done[c]&&cand[c]&~mx)rem.push([c,cand[c]&~mx]);
        if(rem.length){const P=[...w.x,...w.y];return{t:tier,kind:'reste',w,P,rem,need:P.map(c=>[c,~cand[c]])}}
      }
      return null;
    },
    say(e){
      const {x,q,nm}=e.w,k=x.length,cl=e.rem.map(r=>r[0]),quoi=e.rem.length<4?` : ${e.rem.map(([c,m])=>`${digs(m)} en ligne ${(c/n|0)+1}, colonne ${c%n+1}`).join(' ; ')}`:' dans les cases cerclées';
      return{text:`Comparez ${nm} et ${q>1?`les ${q} zones qui les recouvrent`:'la zone qui la recouvre'} presque : les mêmes chiffres des deux côtés. Leurs cases communes retirées, il reste ${k>1?`${k} cases de chaque côté, avec les mêmes chiffres`:'une case de chaque côté : les deux cases teintées portent le même chiffre'}. Barrez ce que l’autre côté exclut${quoi}.`,zone:e.P,focus:cl};
    }};
}
/* cases de la même ligne, de la même colonne ou de la même zone (le dernier découpage est gardé en mémoire) */
let PK='',PV=null;
function peersOf(n,reg){
  const key=reg.join();if(key===PK)return PV;
  PK=key;
  return PV=range(n*n).map(c=>range(n*n).filter(x=>x!==c&&((x/n|0)===(c/n|0)||x%n===c%n||reg[x]===reg[c])));
}

/* ---------- préparation ---------- */
function gen(d){
  const [n,target,max,min,cap]=LV[d],N=n*n,t0=Date.now(),el=()=>Date.now()-t0;let best=null,bt=-1;
  for(let at=0;at<600;at++){
    if(best&&el()>1700)break;
    /* zones sans grille trouvée en quelques essais : on en tire d'autres ; passé le délai, découpage régulier */
    const late=!best&&el()>1800,reg=late?start(n):zones(n);if(!reg)continue;
    let sol=null;for(let k=0;k<2&&!sol;k++)sol=fillGrid(n,reg,late?60000:900);
    if(!sol)continue;
    const M=model(n,reg),g=sol.slice();let given=N,t=1;
    for(const c of shuffle(range(N))){
      if(given<=target||el()>2400)break;
      const v=g[c];g[c]=0;
      const r=CT.cdRun(M,g,max);
      if(r.ok){given--;t=r.t}else g[c]=v;
    }
    if(t<=bt)continue;
    for(let k=0;k<4&&el()<2300;k++){const w=CT.cdHeavy(M,g,max,cap);if(!w)break;g[w.c]=sol[w.c]}
    t=CT.cdRun(M,g,max).t;
    if(t>bt){bt=t;best={n,reg,col:tints(n,reg),sol,giv:g}}
    if(bt>=min)break;
  }
  return best;
}

/* ---------- aide graduée ---------- */
/* case qui se remplit d'un coup d'œil : la réponse n'arrive qu'à la dernière étape */
function direct(S,M){
  const vals=CT.digVals(S),N=M.N;
  const cand=range(N).map(c=>{if(vals[c])return 0;let m=M.init[c];for(const x of M.peers[c])if(vals[x])m&=~(1<<vals[x]);return m});
  for(const u of M.units)for(const d of CT.cdBits(u.d)){
    if(u.c.some(c=>vals[c]===d))continue;
    const pl=u.c.filter(c=>cand[c]&(1<<d));if(pl.length!==1)continue;
    const c=pl[0],oth=u.c.filter(x=>x!==c&&!vals[x]),see=range(N).filter(x=>vals[x]===d&&oth.some(e=>M.peers[e].includes(x)));
    return{steps:[
      {text:`Dans ${u.k==='z'?'la zone teintée':u.nm}, un chiffre n’a plus qu’une place possible. Lequel ?`,zone:u.c},
      {text:oth.length?`C’est le <b>${d}</b> : ${see.length>1?`les ${d} cerclés l’interdisent`:`le ${d} cerclé l’interdit`} aux autres cases vides.`:`C’est le <b>${d}</b> : il ne manque plus que lui.`,zone:u.c,focus:see},
      {text:`Il ne reste que cette case pour le ${d}.`,zone:u.c,focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  for(let c=0;c<N;c++){
    if(!one(cand[c]))continue;
    const z=M.units.find(u=>u.c.includes(c)).c,d=31-Math.clz32(cand[c]);
    return{steps:[
      {text:'Une case de la zone teintée n’a plus qu’un chiffre possible.',zone:z},
      {text:'Cette case : sa ligne, sa colonne et sa zone contiennent déjà tous les autres chiffres. Lequel manque ?',zone:M.peers[c],focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  return null;
}
function explain(S){
  const {n,reg,sol,giv}=S.p,N=n*n,vals=CT.digVals(S);
  const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  const M=model(n,reg),x=direct(S,M)||CT.cdExplain(S,M);if(x)return x;
  /* dernier recours : la case la plus contrainte */
  let best=-1,bm=0;
  for(let c=0;c<N;c++){
    if(vals[c])continue;
    let m=M.init[c];for(const y of M.peers[c])if(vals[y])m&=~(1<<vals[y]);
    if(best<0||pop(m)<pop(bm)){best=c;bm=m}
  }
  if(best<0)return null;
  const z=range(N).filter(c=>reg[c]===reg[best]);
  return{steps:[
    {text:'Pas de déduction simple ici. Notez les chiffres possibles de la zone teintée (mode Notes) : deux cases qui se partagent deux chiffres les interdisent au reste de la zone.',zone:z},
    {text:`Commencez par cette case : il lui reste ${digs(bm)}.`,zone:z,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}

const CSS=`#app.gm-irregulier{--rline:light-dark(#3a1f49,#ead6f5);--gline:light-dark(#d9cbe2,#3d3047);--sc1:light-dark(#f1e5f7,#28182f);--sc2:light-dark(#bb9acd,#110815);--mk:light-dark(rgba(94,48,116,.13),rgba(220,170,245,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cpath d='M10 14h48v24h24v24H34V38H10zM100 20h24v24h24v48h-24V68h-24zM22 90h24v24h48v24H46v-24H22z'/%3E%3C/svg%3E") center/160px}
.tect.irr{--t0:light-dark(#ffffff,#2b2233);--t1:light-dark(#d5e2fd,#24386b);--t2:light-dark(#fde3b4,#5a4114);--t3:light-dark(#c9ecd2,#1d5236);--t4:light-dark(#fbd0e0,#632746);--frc:light-dark(#83569a,#523162);--fre:light-dark(#5c3570,#2b1735)}
.tect.irr .cell{color:light-dark(#6a2f86,#e6c2f7)}
.tect.irr .giv{color:var(--ink)}
.tect.irr .hyp{color:var(--hyp)}
.tect.irr .bad{color:var(--err)}`;
const TV='font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle"';
const T='font-family="Outfit,system-ui,sans-serif" font-weight="600" fill="#fff" text-anchor="middle"';

const spec={
  name:'Sudoku irrégulier',alias:'Zones biscornues',fam:'grilles',ord:23,pal:'plum',kind:'digit',hypo:true,boardClass:'irr',
  get max(){const S=CT&&CT.S;return S&&S.g==='irregulier'&&S.p?S.p.n:9},
  get fullAt(){return this.max},
  rule:'Les chiffres de 1 à n, une seule fois par ligne, par colonne et par zone de forme libre.',
  rules:`<ul><li>La grille de n × n cases est découpée en n zones de n cases, aux formes irrégulières, chacune d’un seul tenant.</li><li>Chaque ligne, chaque colonne et chaque zone contient les chiffres de 1 à n, une seule fois.</li><li>Une zone se reconnaît à sa teinte et à son trait épais.</li></ul><p>Touchez une case puis un chiffre du pavé. Mode Notes : notez les chiffres possibles ; un chiffre posé efface les notes devenues impossibles dans sa ligne, sa colonne et sa zone. Mode Hypothèse : les chiffres d’essai s’affichent en orange, « Tout retirer » les efface d’un coup, « Garder » les valide.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner. Facile : case à un seul chiffre, chiffre à une seule place. Ensuite : chiffres enfermés, paires et règle des restes (quand une zone recouvre une ligne à une case près, la case qui dépasse porte le même chiffre que celle qui manque). Expert : triplets, rectangles et pivots, que l’indice explique pas à pas.</p>`,
  vignette:`<defs><linearGradient id="v-irregulier-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a874c4"/><stop offset="1" stop-color="#47235a"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-irregulier-b)"/><rect x="12" y="16" width="72" height="72" rx="8" fill="#1f0a2b" fill-opacity=".34"/><rect x="12" y="12" width="72" height="72" rx="8" fill="#fff"/><path d="M20 12h28v18H30v36H12V20a8 8 0 0 1 8-8z" fill="#cfe0ff"/><path d="M48 12h28a8 8 0 0 1 8 8v28H48z" fill="#ffdc9c"/><path d="M30 30h18v54H20a8 8 0 0 1-8-8V66h18z" fill="#f9c3d8"/><path d="M48 48h36v28a8 8 0 0 1-8 8H48z" fill="#c3ecd0"/><path d="M30 12v72M48 12v72M66 12v72M12 30h72M12 48h72M12 66h72" stroke="#7b4b93" stroke-opacity=".28" stroke-width="1"/><path d="M48 12v72M48 48h36M12 66h18V30h18" fill="none" stroke="#3a1a4c" stroke-width="3" stroke-linejoin="round" stroke-linecap="square"/><rect x="12" y="12" width="72" height="72" rx="8" fill="none" stroke="#3a1a4c" stroke-width="3"/><g ${TV} font-size="14"><text x="21" y="27" fill="#27408a">1</text><text x="57" y="27" fill="#7a4b05">3</text><text x="75" y="45" fill="#7a4b05">2</text><text x="39" y="45" fill="#8a2350">4</text><text x="21" y="63" fill="#27408a">4</text><text x="75" y="63" fill="#1c6238">1</text><text x="39" y="80" fill="#8a2350">1</text><text x="57" y="80" fill="#1c6238">4</text></g>`,
  glyph:`<rect x="6" y="6" width="36" height="36" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 6v9h-9v18H6M15 15h18v9h9M33 24v9h-9v9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linejoin="round"/><g ${T} font-size="9"><text x="24" y="28">5</text><text x="36" y="18" fill-opacity=".75">2</text><text x="15" y="40" fill-opacity=".75">7</text></g>`,
  label:d=>`${LV[d][0]} × ${LV[d][0]}`,
  setup(ct){CT=ct;if(ready)return;ready=true;ct.css(CSS)},
  gen,explain,
  bad(S,vals){const {n,reg}=S.p,P=peersOf(n,reg),o=new Set();for(let c=0;c<n*n;c++)if(vals[c]&&P[c].some(x=>vals[x]===vals[c]))o.add(c);return o},
  cellMax:S=>S.p.n,
  peers:(S,c)=>peersOf(S.p.n,S.p.reg)[c],
  zone:(S,c)=>new Set(peersOf(S.p.n,S.p.reg)[c])
};
(window.CTQ=window.CTQ||[]).push(['irregulier',spec]);
})();
