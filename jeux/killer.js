/* Casse-tête : Sudoku Killer (cages et sommes). Jeu à chiffres : grille dessinée par CT.renderDigits, contour des cages ajouté par-dessus.
   p.reg, p.col : blocs de 3 × 3 (traits épais et teinte) ; p.cages = [{c : cases, s : somme}], c[0] porte la somme ; p.cg[c] : cage de la case c.
   Préparation : solve() (élimination rapide) guide les retouches des cages ; CT.cdRun, avec le modèle qui rédige l'aide, valide la grille. */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const pick=a=>a[Math.random()*a.length|0];
const one=m=>!!m&&!(m&(m-1));
const F9=0x3fe;
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const digs=m=>lst(CT.cdBits(m));
/* chiffres donnés, poids des tailles de cage (2, 3, 4, 5 cases), taille au plus, rang des techniques admises, rang réellement demandé, éliminations d'affilée au plus */
const LV={
  facile:[16,[.6,.4,0,0],3,2,1,3],
  moyen:[6,[.4,.42,.18,0],4,2,2,4],
  difficile:[0,[.3,.4,.3,0],4,3,2,7],
  expert:[0,[.2,.36,.29,.15],5,4,3,0]};

/* ---------- grille, voisinages, zones de la règle des 45 ---------- */
const BOX=range(81).map(c=>(c/27|0)*3+((c%9)/3|0));
const BN=['en haut à gauche','en haut au centre','en haut à droite','au milieu à gauche','du centre','au milieu à droite','en bas à gauche','en bas au centre','en bas à droite'];
const HOUSES=[
  ...range(9).map(b=>({c:range(81).filter(c=>BOX[c]===b),k:'b',nm:`le <b>bloc</b> ${BN[b]}`})),
  ...range(9).map(r=>({c:range(9).map(k=>r*9+k),k:'r',nm:`la <b>ligne ${r+1}</b>`})),
  ...range(9).map(k=>({c:range(9).map(r=>r*9+k),k:'c',nm:`la <b>colonne ${k+1}</b>`}))];
const PEER=range(81).map(c=>[...new Set(HOUSES.filter(u=>u.c.includes(c)).flatMap(u=>u.c))].filter(x=>x!==c));
const SEE=new Uint8Array(81*81);PEER.forEach((a,c)=>{for(const x of a)SEE[c*81+x]=1});
/* q : nombre de lignes, de colonnes ou de blocs réunis (total : 45 × q) */
const AREAS=HOUSES.map(u=>({c:u.c,q:1,nm:u.nm}));
for(const q of [2,3])for(let a=0;a+q<=9;a++){
  const t=q>2?`${a+1} à ${a+q}`:`${a+1} et ${a+2}`;
  AREAS.push({c:range(9*q).map(i=>a*9+i),q,nm:`les <b>lignes ${t}</b>`},{c:range(81).filter(c=>c%9>=a&&c%9<a+q),q,nm:`les <b>colonnes ${t}</b>`});
}
for(const A of AREAS){A.in=new Uint8Array(81);for(const c of A.c)A.in[c]=1}
/* croisements d'un bloc et d'une ligne : a (trois cases communes), b (reste du bloc), l (reste de la ligne) */
const CROSS=[];
for(const u of HOUSES.slice(0,9))for(const v of HOUSES.slice(9)){
  const a=u.c.filter(c=>v.c.includes(c));
  if(a.length)CROSS.push({a,b:u.c.filter(c=>!a.includes(c)),l:v.c.filter(c=>!a.includes(c))});
}

/* ---------- combinaisons ---------- */
/* CB[l][s] : ensembles (masques) de l chiffres différents de somme s ; SUM[m] : somme des chiffres du masque m */
const CB=range(10).map(()=>({})),SUM=new Int16Array(1024);
for(let m=2;m<1024;m+=2){let s=0;for(let d=1;d<=9;d++)if(m>>d&1)s+=d;SUM[m]=s;const l=pop(m);(CB[l][s]||(CB[l][s]=[])).push(m)}
function combos(mk,s){
  let fix=0,un=0;for(const m of mk){un|=m;if(one(m))fix|=m}
  return(CB[mk.length][s]||[]).filter(C=>!(fix&~C)&&!(C&~un)&&mk.every(m=>m&C));
}
/* chiffres qui laissent les autres cases compléter la somme, case par case */
const ST=new Int32Array(1024),OK=new Uint8Array(1024);let stamp=0;
function exact(mk,s){
  const l=mk.length,al=new Array(l).fill(0);stamp++;
  const go=(i,u)=>{
    if(i===l)return SUM[u]===s;
    if(ST[u]===stamp)return OK[u]===1;
    let r=false;
    for(let m=mk[i]&~u;m;m&=m-1){const b=m&-m;if(SUM[u|b]<=s&&go(i+1,u|b)){al[i]|=b;r=true}}
    ST[u]=stamp;OK[u]=r?1:0;
    return r;
  };
  go(0,0);
  return al;
}
const same=(o,mk)=>{for(let i=0;i<mk.length;i++)if(o[i]!==mk[i])return false;return true};

/* règle des 45 : cases d'une zone hors des cages entières (out : false), ou cases des cages qui en débordent (out : true), et leur somme v.
   dist : toutes ces cases se voient, leurs chiffres sont donc différents */
function laws(cages,cg){
  const o=[],cnt=new Uint8Array(cages.length);
  const add=(A,out,c,v,t)=>{if(c.length&&c.length<=6)o.push({A,out,c,v,t,dist:c.every((x,i)=>c.every((y,j)=>j<=i||SEE[x*81+y]))})};
  for(const A of AREAS){
    cnt.fill(0);for(const c of A.c)cnt[cg[c]]++;
    let sin=0,sto=0;const out=[];
    for(let i=0;i<cages.length;i++){
      if(!cnt[i])continue;const g=cages[i];sto+=g.s;
      if(cnt[i]===g.c.length)sin+=g.s;else for(const c of g.c)if(!A.in[c])out.push(c);
    }
    add(A,false,A.c.filter(c=>cnt[cg[c]]<cages[cg[c]].c.length),45*A.q-sin,sin);
    add(A,true,out,sto-45*A.q,sto);
  }
  return o;
}

/* ---------- élimination rapide (préparation) ---------- */
function build(sol,cg){
  const cages=[];
  for(let c=0;c<81;c++){const g=cages[cg[c]]||(cages[cg[c]]={c:[],s:0});g.c.push(c);g.s+=sol[c]}
  return{cg,cages,law:laws(cages,cg)};
}
/* chiffres possibles après éliminations ; ex : examen complet des cages et règle des 45 élargie. Jamais plus fort que le modèle de même rang */
function solve(K,giv,ex){
  const {cages,cg,law}=K,cand=giv.map(v=>v?1<<v:F9),fx=new Uint8Array(81),seen=cages.map(g=>g.c.map(()=>-1));
  let ch=true;
  const keep=(c,m)=>{const x=cand[c]&m;if(x!==cand[c]){cand[c]=x;ch=true}};
  while(ch){
    ch=false;
    for(let c=0;c<81;c++)if(!fx[c]&&one(cand[c])){
      fx[c]=1;const m=~cand[c];
      for(const x of PEER[c])keep(x,m);
      for(const x of cages[cg[c]].c)if(x!==c)keep(x,m);
    }
    if(ch)continue;
    for(const u of HOUSES){
      let a=0,b=0;for(const c of u.c){b|=a&cand[c];a|=cand[c]}
      const h=a&~b;if(h)for(const c of u.c){const x=cand[c]&h;if(x)keep(c,x)}
    }
    if(ch)continue;
    cages.forEach((g,i)=>{
      const mk=g.c.map(c=>cand[c]);if(same(seen[i],mk))return;seen[i]=mk;
      if(ex){const al=exact(mk,g.s);g.c.forEach((c,j)=>keep(c,al[j]))}
      else{let u=0;for(const C of combos(mk,g.s))u|=C;for(const c of g.c)keep(c,u)}
    });
    for(const e of law){
      if(e.A.q>1&&!ex)continue;
      let v=e.v;const w=[];for(const c of e.c){if(one(cand[c]))v-=31-Math.clz32(cand[c]);else w.push(c)}
      if(w.length===1)keep(w[0],1<<v);
      else if(ex&&w.length>1&&w.length<5&&e.dist){const al=exact(w.map(c=>cand[c]),v);w.forEach((c,j)=>keep(c,al[j]))}
    }
    if(ch)continue;
    for(const x of CROSS){
      let a=0,b=0,l=0;for(const c of x.a)a|=cand[c];for(const c of x.b)b|=cand[c];for(const c of x.l)l|=cand[c];
      if(a&~b&l)for(const c of x.l)keep(c,~(a&~b));
      if(a&~l&b)for(const c of x.b)keep(c,~(a&~l));
    }
  }
  return cand;
}
const cost=cand=>cand.reduce((a,m)=>a+pop(m)-1,0);

/* ---------- préparation ---------- */
function fillGrid(){
  for(let at=0;at<8;at++){
    const v=new Array(81).fill(0),R=new Int32Array(9),C=new Int32Array(9),B=new Int32Array(9);let nodes=0;
    const rec=()=>{
      if(++nodes>4000)return false;
      let best=-1,bm=0,bc=10;
      for(let c=0;c<81;c++){
        if(v[c])continue;
        const m=F9&~(R[c/9|0]|C[c%9]|B[BOX[c]]);if(!m)return false;
        const k=pop(m);if(k<bc){bc=k;best=c;bm=m;if(k<2)break}
      }
      if(best<0)return true;
      const r=best/9|0,k=best%9,x=BOX[best];
      for(const d of shuffle(CT.cdBits(bm))){
        const b=1<<d;v[best]=d;R[r]|=b;C[k]|=b;B[x]|=b;
        if(rec())return true;
        v[best]=0;R[r]&=~b;C[k]&=~b;B[x]&=~b;
      }
      return false;
    };
    if(rec())return v;
  }
  const s=shuffle(range(9));return range(81).map(c=>s[((c/9|0)*3+(c/27|0)+c%9)%9]+1);
}
const joined=cs=>{ /* cases d'un seul tenant */
  if(!cs.length)return false;
  const O=CT.nb(9).o,q=[cs[0]];
  for(let i=0;i<q.length;i++)for(const y of O[q[i]])if(cs.includes(y)&&!q.includes(y))q.push(y);
  return q.length===cs.length;
};
/* découpage en cages d'au moins deux cases, chiffres différents dans chacune */
function cut(sol,w,mx){
  const O=CT.nb(9).o;let last=null;
  for(let at=0;at<300;at++){
    const cg=new Array(81).fill(-1),G=[];let lone=0;
    for(const c of shuffle(range(81))){
      if(cg[c]>=0)continue;
      let x=Math.random(),sz=2;for(let i=0;i<4;i++){x-=w[i];if(x<=0){sz=i+2;break}}
      const g=[c];let m=1<<sol[c];cg[c]=G.length;
      while(g.length<sz){
        const fr=[];for(const a of g)for(const y of O[a])if(cg[y]<0&&!(m>>sol[y]&1)&&!fr.includes(y))fr.push(y);
        if(!fr.length)break;
        const y=pick(fr);cg[y]=G.length;g.push(y);m|=1<<sol[y];
      }
      G.push(g);
    }
    /* une case seule rejoint une cage voisine, ou lui prend une case */
    for(let i=0;i<G.length;i++){
      if(G[i].length!==1)continue;
      const c=G[i][0],nb=shuffle(O[c].slice());
      const a=nb.find(y=>cg[y]!==i&&G[cg[y]].length<mx&&!G[cg[y]].some(z=>sol[z]===sol[c]));
      if(a!==undefined){const j=cg[a];G[j].push(c);cg[c]=j;G[i]=[];continue}
      const b=nb.find(y=>cg[y]!==i&&G[cg[y]].length>2&&sol[y]!==sol[c]&&joined(G[cg[y]].filter(z=>z!==y)));
      if(b!==undefined){const j=cg[b];G[j]=G[j].filter(z=>z!==b);G[i].push(b);cg[b]=i;continue}
      lone++;
    }
    const L=G.filter(g=>g.length);L.forEach((g,i)=>{for(const c of g)cg[c]=i});
    last=cg;if(!lone)break;
  }
  return last;
}
/* coupe une cage d'au moins quatre cases en détachant c et une voisine ; faux si le reste n'est plus d'un seul tenant */
function split(cages,cg,c){
  const g=cages[cg[c]].c;if(g.length<4)return false;
  for(const y of shuffle(CT.nb(9).o[c].filter(y=>cg[y]===cg[c]))){
    if(!joined(g.filter(z=>z!==c&&z!==y)))continue;
    cg[c]=cg[y]=cages.length;return true;
  }
  return false;
}
/* retouche les cages près des cases indécises tant que la grille s'éclaircit ; sp : fréquence des coupes */
function tune(sol,cg,giv,ex,mx,sp,end){
  const O=CT.nb(9).o,has=(cs,d)=>cs.some(x=>sol[x]===d);
  let K=build(sol,cg),cand=solve(K,giv,ex),q=cost(cand);
  while(q>0&&Date.now()<end){
    const und=range(81).filter(c=>!one(cand[c]));let c=pick(und);if(Math.random()<.3)c=pick(O[c]);
    const old=cg.slice(),A=cg[c],ca=K.cages[A].c,oth=O[c].filter(y=>cg[y]!==A);
    let ok=false;
    if(ca.length>3&&Math.random()<sp)ok=split(K.cages,cg,c);
    else if(oth.length){
      const y=pick(oth),B=cg[y],cb=K.cages[B].c,ra=ca.filter(x=>x!==c),rb=cb.filter(x=>x!==y),m=Math.random()*3|0;
      if(m===0){if(ca.length>2&&cb.length<mx&&!has(cb,sol[c])&&joined(ra)){cg[c]=B;ok=true}}
      else if(m===1){if(cb.length>2&&ca.length<mx&&!has(ca,sol[y])&&joined(rb)){cg[y]=A;ok=true}}
      else if(!has(ra,sol[y])&&!has(rb,sol[c])&&joined([...ra,y])&&joined([...rb,c])){cg[c]=B;cg[y]=A;ok=true}
    }
    if(!ok)continue;
    const K2=build(sol,cg),c2=solve(K2,giv,ex),q2=cost(c2);
    if(q2<=q){K=K2;cand=c2;q=q2}else for(let i=0;i<81;i++)cg[i]=old[i];
  }
  return q;
}
function gen(d){
  const [ng,w,mx,max,min,cap]=LV[d],ex=max>2,t0=Date.now(),el=()=>Date.now()-t0;let best=null,bt=-1,kept=null;
  for(let at=0;at<40;at++){
    const s0=fillGrid(),g0=new Array(81).fill(0),c0=cut(s0,w,mx);
    for(const c of shuffle(range(81)).slice(0,ng))g0[c]=s0[c];
    const end=t0+Math.min(1500,el()+800),mid=(Date.now()+end)/2;
    let q0=tune(s0,c0,g0,ex,mx,.05,mid);if(q0)q0=tune(s0,c0,g0,ex,mx,.35,end);
    if(!kept||q0<kept.q)kept={sol:s0,cg:c0,giv:g0,q:q0};
    if(q0&&el()<1400&&at<30)continue;
    const {sol,cg,giv}=kept;let q=kept.q;kept=null;
    if(q&&ex){ /* cages plus petites avant de donner des chiffres */
      for(const c of shuffle(range(81)))split(build(sol,cg).cages,cg,c);
      q=tune(sol,cg,giv,ex,3,0,Date.now()+400);
    }
    const K=build(sol,cg);
    for(let i=0;q&&i<81;i++){
      const cand=solve(K,giv,ex),und=range(81).filter(c=>!one(cand[c]));if(!und.length)break;
      const c=und.reduce((a,b)=>pop(cand[b])>pop(cand[a])?b:a);giv[c]=sol[c];
    }
    const p={n:9,reg:BOX.slice(),col:BOX.map(b=>b%2),giv,sol,cages:K.cages,cg},M=model(p);
    let r=CT.cdRun(M,giv,max);
    for(let i=0;i<81&&!r.ok;i++){const c=range(81).find(x=>!r.st.done[x]);if(c===undefined)break;giv[c]=sol[c];r=CT.cdRun(M,giv,max)}
    if(!r.ok)continue;
    if(r.t>bt){
      for(let k=0;cap&&k<2&&el()<1700;k++){const h=CT.cdHeavy(M,giv,max,cap);if(!h)break;giv[h.c]=sol[h.c]}
      bt=r.t;best=p;
    }
    if(bt>=min||el()>1200)break;
  }
  return best;
}

/* ---------- modèle de déduction (CT.cdRun, CT.cdExplain) ---------- */
const cageNm=g=>`la cage de somme <b>${g.s}</b>`;
const quoi=e=>e.rem.length<4?` : ${e.rem.map(([c,m])=>`${digs(m)} en ligne ${(c/9|0)+1}, colonne ${c%9+1}`).join(' ; ')}`:' dans les cases cerclées';
function model(p){
  const {cages,cg}=p,law=laws(cages,cg),idle=[0,1].map(()=>cages.map(g=>g.c.map(()=>-1)));
  /* règle des 45 : rang 2 pour une case d'une ligne, d'une colonne ou d'un bloc ; rang 3 pour plusieurs lignes ou plusieurs cases */
  const r45=(cand,done,tier)=>{
    for(const e of law){
      if(tier===2&&e.A.q>1)continue;
      let k=0;const w=[];for(const c of e.c){if(done[c])k+=31-Math.clz32(cand[c]);else w.push(c)}
      const v=e.v-k;
      if(w.length===1){
        const c=w[0],m=cand[c]&~(v>0&&v<10?1<<v:0);
        if(m)return{t:tier,kind:'r45',e,k,v,P:e.A.c,rem:[[c,m]],need:[]};
      }else if(tier===3&&e.dist&&w.length>1&&w.length<5){
        const al=exact(w.map(c=>cand[c]),v),rem=[];w.forEach((c,i)=>{const m=cand[c]&~al[i];if(m)rem.push([c,m])});
        if(rem.length)return{t:3,kind:'v45',e,k,v,w,P:e.A.c,rem,need:w.map(c=>[c,~cand[c]])};
      }
    }
    return null;
  };
  return{N:81,init:new Array(81).fill(F9),peers:range(81).map(c=>[...new Set([...PEER[c],...cages[cg[c]].c])].filter(x=>x!==c)),
    /* une cage compte comme une zone pour les chiffres communs à toutes ses combinaisons */
    units:[...HOUSES.map(u=>({c:u.c,d:F9,k:u.k,nm:u.nm})),...cages.map(g=>({c:g.c,d:(CB[g.c.length][g.s]||[]).reduce((a,m)=>a&m,F9),k:'g',nm:cageNm(g)}))],
    extra(cand,done,tier){
      const x=r45(cand,done,tier);if(x)return x;
      const I=idle[tier-2];
      for(let q=0;q<cages.length;q++){
        const g=cages[q],cs=g.c;if(cs.every(c=>done[c]))continue;
        const mk=cs.map(c=>cand[c]);if(same(I[q],mk))continue; /* déjà vu, sans rien à en tirer */
        const need=cs.map(c=>[c,~cand[c]]),rest=al=>{const o=[];cs.forEach((c,i)=>{const m=mk[i]&~al[i];if(m&&!done[c])o.push([c,m])});return o};
        if(tier===2){
          const ok=combos(mk,g.s);let u=0,all=F9;for(const C of ok){u|=C;all&=C}
          const rem=rest(mk.map(()=>u));
          if(rem.length)return{t:2,kind:'combi',g,ok,P:cs,rem,need};
          if(ok.length)for(const d of CT.cdBits(all)){
            const b=1<<d,pl=cs.filter(c=>cand[c]&b),c=pl[0];
            if(pl.length===1&&!done[c]&&cand[c]&~b)return{t:2,kind:'oblige',g,v:d,P:cs,rem:[[c,cand[c]&~b]],need};
          }
        }else{
          const rem=rest(exact(mk,g.s));
          if(rem.length)return{t:3,kind:'exact',g,P:cs,rem,need};
        }
        I[q]=mk;
      }
      return null;
    },
    say(e){
      const cl=e.rem.map(x=>x[0]);
      if(e.kind==='r45'||e.kind==='v45'){
        const {A,out,t,v:tot}=e.e,z=45*A.q,un=e.kind==='r45';
        const calc=out?`Les cages qui y touchent font ${t} ; leurs cases qui dépassent valent ${t} − ${z} = ${tot}.`:t?`Les cages entièrement dedans font ${t} ; les autres cases valent ${z} − ${t} = ${tot}.`:'Aucune cage n’y tient en entier.';
        return{text:`Règle des 45 : ${A.nm}, c’est ${z} en tout. ${calc}${e.k?` Parmi ces cases, celles déjà remplies font ${e.k}.`:''} ${un?`La case cerclée vaut donc <b>${e.v}</b>.`:`Les ${e.w.length} cases encore vides totalisent donc <b>${e.v}</b> : barrez les chiffres qui ne permettent pas d’y arriver${quoi(e)}.`}`,
          zone:out?[...new Set([...A.c,...e.e.c])]:A.c,focus:un?cl:e.w};
      }
      const g=e.g,nm=cageNm(g);
      if(e.kind==='combi'){
        const k=e.ok.length;
        return{text:`Regardez ${nm} : ${g.c.length} chiffres différents à trouver. ${k<=4?`${k>1?'Combinaisons encore possibles':'Seule combinaison possible'} : ${e.ok.map(m=>`<b>${CT.cdBits(m).join(' + ')}</b>`).join(' ; ')}`:`Il reste ${k} combinaisons`}. Barrez ce qu’${k>1?'elles n’utilisent':'elle n’utilise'} pas${quoi(e)}.`,zone:g.c,focus:cl};
      }
      if(e.kind==='oblige')return{text:`Dans ${nm}, toutes les combinaisons encore possibles contiennent le <b>${e.v}</b>, et seule la case cerclée peut le recevoir. Barrez-y les autres chiffres.`,zone:g.c,focus:cl};
      return{text:`Dans ${nm}, essayez les chiffres des cases cerclées : avec certains, les autres cases ne peuvent plus compléter la somme. Barrez-les${quoi(e)}.`,zone:g.c,focus:cl};
    }};
}

/* ---------- aide graduée ---------- */
/* case qui se remplit d'un coup d'œil : la réponse n'arrive qu'à la dernière étape */
function direct(S,M){
  const vals=CT.digVals(S);
  const cand=range(81).map(c=>{if(vals[c])return 0;let m=F9;for(const x of M.peers[c])if(vals[x])m&=~(1<<vals[x]);return m});
  for(const u of M.units)for(const d of CT.cdBits(u.d)){
    if(u.c.some(c=>vals[c]===d))continue;
    const pl=u.c.filter(c=>cand[c]&(1<<d));if(pl.length!==1)continue;
    const c=pl[0],oth=u.c.filter(x=>x!==c&&!vals[x]),see=range(81).filter(x=>vals[x]===d&&oth.some(e=>M.peers[e].includes(x)));
    return{steps:[
      {text:u.k==='g'?`Regardez ${u.nm}. Un chiffre figure dans toutes ses combinaisons : où peut-il aller ?`:`Dans ${u.nm}, un chiffre n’a plus qu’une place possible. Lequel ?`,zone:u.c},
      {text:oth.length?`C’est le <b>${d}</b> : ${see.length>1?`les ${d} cerclés l’interdisent`:`le ${d} cerclé l’interdit`} aux autres cases vides.`:`C’est le <b>${d}</b> : il ne manque plus que lui.`,zone:u.c,focus:see},
      {text:`Il ne reste que cette case pour le ${d}.`,zone:u.c,focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  for(let c=0;c<81;c++){
    if(!one(cand[c]))continue;
    const b=HOUSES[BOX[c]],d=31-Math.clz32(cand[c]);
    return{steps:[
      {text:`Dans ${b.nm}, une case n’a plus qu’un chiffre possible.`,zone:b.c},
      {text:'Cette case : sa ligne, sa colonne, son bloc et sa cage contiennent déjà huit chiffres différents. Lequel manque ?',zone:M.peers[c],focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  return null;
}
function explain(S){
  const {sol,giv,cages}=S.p,vals=CT.digVals(S);
  const wrong=range(81).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  for(const g of cages){
    const e=g.c.filter(c=>!vals[c]);if(e.length!==1)continue;
    const t=g.c.reduce((a,c)=>a+vals[c],0);
    return{steps:[
      {text:'Une cage n’a plus qu’une case vide : sa somme donne le dernier chiffre.',zone:g.c},
      {text:`La somme est ${g.s} et les chiffres posés font ${t}. Que manque-t-il ?`,zone:g.c,focus:e}
    ],apply:S=>CT.digitPut(S,e[0])};
  }
  const M=model(S.p),x=direct(S,M)||CT.cdExplain(S,M);if(x)return x;
  /* dernier recours : la case la plus contrainte */
  let best=-1,bm=F9;
  for(let c=0;c<81;c++){
    if(vals[c])continue;
    let m=F9;for(const y of M.peers[c])if(vals[y])m&=~(1<<vals[y]);
    if(best<0||pop(m)<pop(bm)){best=c;bm=m}
  }
  if(best<0)return null;
  const z=cages[S.p.cg[best]].c;
  return{steps:[
    {text:'Pas de déduction courte ici. Notez les combinaisons de la cage teintée et des cages voisines (mode Notes), et pensez à la règle des 45 sur ses lignes, ses colonnes et ses blocs.',zone:z},
    {text:`Commencez par cette case : il lui reste ${digs(bm)}, avant de compter la somme de sa cage.`,zone:z,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}

/* ---------- règles et rendu ---------- */
/* 'x' : somme contredite, 'ok' : cage complète et juste */
function cageState(g,vals){
  let s=0,e=0,m=0,dup=false;for(const c of g.c){const v=vals[c];if(!v){e++;continue}s+=v;if(m>>v&1)dup=true;m|=1<<v}
  return(e?s+e*(e+1)/2>g.s:s!==g.s)?'x':!e&&!dup?'ok':'';
}
function bad(S,vals){
  const {cages,cg}=S.p,o=new Set();
  for(let c=0;c<81;c++){const v=vals[c];if(v&&(PEER[c].some(x=>vals[x]===v)||cages[cg[c]].c.some(x=>x!==c&&vals[x]===v)))o.add(c)}
  for(const g of cages)if(cageState(g,vals)==='x')for(const c of g.c)if(vals[c])o.add(c);
  return o;
}
/* contour en pointillés de chaque cage, en retrait dans les cases (cases de CS px séparées de 1 px) */
function cageSvg(p){
  const cs=CT.cs,st=cs+1,i=Math.max(2.4,cs*.075),W=9*cs+8,cg=p.cg,f=x=>+x.toFixed(1);let d='';
  const is=(r,k,id)=>r>=0&&k>=0&&r<9&&k<9&&cg[r*9+k]===id;
  for(let a=0;a<9;a++)for(const s of [-1,1])for(let b=0;b<9;b++){
    const y=f(a*st+(s<0?i:cs-i)),h=cg[a*9+b],v=cg[b*9+a];
    if(!is(a+s,b,h)&&!(is(a,b-1,h)&&!is(a+s,b-1,h))){
      let e=b;while(is(a,e+1,h)&&!is(a+s,e+1,h))e++;
      d+=`M${f(is(a,b-1,h)?b*st-1-i:b*st+i)} ${y}H${f(is(a,e+1,h)?(e+1)*st+i:e*st+cs-i)}`;
    }
    if(!is(b,a+s,v)&&!(is(b-1,a,v)&&!is(b-1,a+s,v))){
      let e=b;while(is(e+1,a,v)&&!is(e+1,a+s,v))e++;
      d+=`M${y} ${f(is(b-1,a,v)?b*st-1-i:b*st+i)}V${f(is(e+1,a,v)?(e+1)*st+i:e*st+cs-i)}`;
    }
  }
  return`<svg class="ov" viewBox="0 0 ${W} ${W}" aria-hidden="true"><path class="kl-d" d="${d}"/></svg>`;
}
function render(S){
  CT.renderDigits(S);
  CT.board.insertAdjacentHTML('beforeend',cageSvg(S.p));
}
const CSS=`#app.gm-killer{--rline:light-dark(#42191f,#f0d3d6);--gline:light-dark(#e0cfcd,#43302f);--sc1:light-dark(#f6e2da,#2d1518);--sc2:light-dark(#cf9187,#14080a);--mk:light-dark(rgba(120,40,48,.12),rgba(255,170,175,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cg fill='none' stroke='%23000' stroke-width='3' stroke-dasharray='8 6'%3E%3Cpath d='M12 12h62v30H44v32H12zM92 20h44v80h-44zM14 96h58v40H14z'/%3E%3C/g%3E%3C/svg%3E") center/150px}
.tect.kl{--t0:light-dark(#fffdf9,#251a1b);--t1:light-dark(#f7e7df,#3a272a);--frc:light-dark(#a14a4f,#6b2c34);--fre:light-dark(#742a33,#3b151b)}
.tect.kl .cell{font-size:calc(var(--cs)*.52)}
.tect.kl .cell>b{top:calc(var(--cs)*.08)}
.tect.kl .notes.n9{padding:33% 11% 9%;font-size:max(7px,calc(var(--cs)*.2))}
.tect.kl .kl-s{position:absolute;left:calc(var(--cs)*.12);top:calc(var(--cs)*.11);font:700 max(8.5px,calc(var(--cs)*.235))/1 Inter,system-ui,sans-serif;letter-spacing:-.03em;color:light-dark(#8a2b35,#ffbcc1);pointer-events:none}
.tect.kl .kl-s.ok{opacity:.5}
.tect.kl .kl-s.x{color:var(--err)}
.tect.kl .kl-d{fill:none;stroke:light-dark(#a4525a,#d9959c);stroke-width:1.2;stroke-dasharray:3 2.4}`;
const TV='font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle"';
const T='font-family="Outfit,system-ui,sans-serif" font-weight="600" fill="#fff" text-anchor="middle"';

const spec={
  name:'Sudoku Killer',alias:'Cages et sommes',fam:'grilles',ord:22,pal:'brick',kind:'digit',hypo:true,max:9,fullAt:9,boardClass:'kl',
  rule:'Un sudoku où des cages en pointillés donnent la somme de leurs chiffres, tous différents.',
  rules:`<ul><li>Comme au sudoku, chaque ligne, chaque colonne et chaque bloc de 3 × 3 contient les chiffres de 1 à 9, une seule fois.</li><li>Les pointillés délimitent des cages. Le petit nombre dans leur coin est la somme de leurs chiffres.</li><li>Un chiffre ne se répète jamais dans une cage.</li><li>À retenir : une ligne, une colonne ou un bloc totalise toujours 45. Quand des cages le remplissent à une case près, cette case se calcule.</li></ul><p>Touchez une case puis un chiffre du pavé. Mode Notes : notez les chiffres possibles ; un chiffre posé efface les notes devenues impossibles dans sa ligne, sa colonne, son bloc et sa cage. Mode Hypothèse : les chiffres d’essai s’affichent en orange, « Tout retirer » les efface d’un coup. Une somme pâlit quand sa cage est juste et passe en rouge quand elle est contredite.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner. Facile et moyen : des chiffres donnés et de petites cages. Difficile et expert : les sommes seules, avec la règle des 45 sur plusieurs cases ou plusieurs lignes ; un chiffre n’est donné que s’il le faut pour que la grille reste faisable.</p>`,
  vignette:`<defs><linearGradient id="v-killer-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d0645f"/><stop offset="1" stop-color="#5f1822"/></linearGradient><linearGradient id="v-killer-p" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#f4e0d6"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-killer-b)"/><rect x="12" y="16" width="72" height="72" rx="8" fill="#2b070c" fill-opacity=".32"/><rect x="12" y="12" width="72" height="72" rx="8" fill="url(#v-killer-p)"/><path d="M36 12v72M60 12v72M12 36h72M12 60h72" stroke="#c99a94" stroke-width="1"/><path d="M15 15h42v18H33v24H15z" fill="#ffd9a8" fill-opacity=".75"/><path d="M39 39h42v42H63V57H39z" fill="#f3b9b9" fill-opacity=".7"/><g fill="none" stroke="#8f2c37" stroke-width="1.8" stroke-dasharray="4 2.6"><path d="M15 15h42v18H33v24H15zM63 15h18v18H63zM39 39h42v42H63V57H39zM15 63h42v18H15z"/></g><g ${TV} font-size="9" fill="#8f2c37"><text x="22.5" y="25">12</text><text x="67.5" y="25">6</text><text x="46.5" y="49">18</text><text x="22" y="73">9</text></g><g ${TV} font-size="16" fill="#3a1218"><text x="48" y="31">1</text><text x="24" y="54">8</text><text x="74" y="55" fill="#c2414e">9</text><text x="72" y="79">4</text><text x="47" y="79" fill="#c2414e">7</text></g>`,
  glyph:`<rect x="6" y="6" width="36" height="36" rx="5" fill="none" stroke="#fff" stroke-width="3"/><path d="M11 11h26v10H22v16H11z" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 2.2"/><path d="M26 25h11v12H26z" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 2.2"/><text x="29.5" y="19.5" font-size="9" ${T}>15</text><text x="31.5" y="34.5" font-size="9" ${T}>7</text>`,
  label:()=>'9 × 9',
  setup(ct){CT=ct;if(ready)return;ready=true;ct.css(CSS)},
  gen,render,explain,bad,
  cellMax:()=>9,
  peers:(S,c)=>[...new Set([...PEER[c],...S.p.cages[S.p.cg[c]].c])],
  zone:(S,c)=>new Set([...PEER[c],...S.p.cages[S.p.cg[c]].c]),
  cellExtra(S,c){const g=S.p.cages[S.p.cg[c]];return g.c[0]===c?`<span class="kl-s ${cageState(g,CT.digVals(S))}">${g.s}</span>`:''}
};
(window.CTQ=window.CTQ||[]).push(['killer',spec]);
})();
