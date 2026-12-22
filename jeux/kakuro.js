/* Casse-tête : Kakuro (mots croisés de sommes). Jeu à chiffres, rendu, mise en page et clavier propres.
   Les tableaux du moteur (S.m, S.notes, p.giv, p.sol) ne portent que les cases BLANCHES, numérotées 0, 1, 2… :
   les cases noires n'existent pas pour lui. p.n : côté de la grille, bord des sommes compris ; p.pos[i] : place de la case blanche i
   (ligne × n + colonne) ; p.at[g] : numéro de la case blanche en g, ou -1 ; p.runs = [{c : cases, s : somme, k : 'h' | 'v', g : case noire qui porte la somme}] ;
   p.of[i] : les deux suites de la case i.
   Préparation : solve() (élimination rapide) guide les retouches ; CT.cdRun, avec le modèle qui rédige l'aide, valide la grille. */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const pick=a=>a[Math.random()*a.length|0];
const one=m=>!!m&&!(m&(m-1));
const F9=0x3fe;
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const digs=m=>lst(CT.cdBits(m));
/* côté, plus longue suite, rang des techniques admises, rang réellement demandé, éliminations d'affilée au plus */
const LV={facile:[6,4,2,2,3],moyen:[7,5,2,2,4],difficile:[9,6,3,3,6],expert:[10,7,4,3,8]};

/* ---------- combinaisons ---------- */
/* CB[l][s] : ensembles (masques) de l chiffres différents de somme s ; SUM[m] : somme des chiffres du masque m */
const CB=range(10).map(()=>({})),SUM=new Int16Array(1024);
for(let m=2;m<1024;m+=2){let s=0;for(let d=1;d<=9;d++)if(m>>d&1)s+=d;SUM[m]=s;const l=pop(m);(CB[l][s]||(CB[l][s]=[])).push(m)}
/* combinaisons encore possibles pour des cases aux chiffres possibles mk */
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

/* ---------- forme de la grille ---------- */
/* cases blanches (1) : symétrie centrale, suites de 2 à L cases, une seule zone, aucune ligne vide */
function shape(n,L){
  const w=new Array(n*n).fill(0),inner=range(n*n).filter(c=>(c/n|0)&&c%n);
  for(const c of inner)w[c]=1;
  const len=(c,st)=>{let k=1;for(let x=c-st;w[x];x-=st)k++;for(let x=c+st;w[x];x+=st)k++;return k};
  const sym=c=>(n-(c/n|0))*n+n-c%n,low=inner.length*.5,high=inner.length*.76;
  const tidy=()=>{for(let ch=true;ch;){ch=false;for(const c of inner)if(w[c]&&(len(c,1)<2||len(c,n)<2)){w[c]=0;ch=true}}};
  const good=()=>{
    const W=inner.filter(c=>w[c]);if(W.length<low)return false;
    for(let i=1;i<n;i++){let a=0,b=0;for(let j=1;j<n;j++){a+=w[i*n+j];b+=w[j*n+i]}if(!a||!b)return false}
    const q=[W[0]],s=new Set(q);
    for(let i=0;i<q.length;i++)for(const y of [q[i]-1,q[i]+1,q[i]-n,q[i]+n])if(w[y]&&!s.has(y)){s.add(y);q.push(y)}
    return s.size===W.length;
  };
  for(let t=0;t<300;t++){
    const W=inner.filter(c=>w[c]),long=W.filter(c=>len(c,1)>L||len(c,n)>L);
    if(!long.length&&W.length<=high)return w;
    const c=pick(long.length?long:W),old=w.slice();
    w[c]=0;w[sym(c)]=0;tidy();
    if(!good())for(const x of inner)w[x]=old[x];
  }
  return null;
}
function frame(n,w){
  const pos=[],at=new Array(n*n).fill(-1),runs=[];
  for(let g=0;g<n*n;g++)if(w[g]){at[g]=pos.length;pos.push(g)}
  const of=pos.map(()=>[]);
  for(const [st,k] of [[1,'h'],[n,'v']])for(const g of pos){
    if(w[g-st])continue;
    const c=[];for(let x=g;w[x];x+=st)c.push(at[x]);
    for(const x of c)of[x].push(runs.length);
    runs.push({c,s:0,k,g:g-st});
  }
  return{n,pos,at,runs,of};
}
/* remplissage : chiffres différents dans chaque suite, extrêmes favorisés (leurs sommes ont moins de combinaisons) */
function fillK(K){
  const N=K.pos.length,v=new Array(N).fill(0),U=new Int32Array(K.runs.length),W=[0,1.6,1.35,1.1,.8,.75,.8,1.1,1.35,1.6];let nodes=0;
  const rec=i=>{
    if(i===N)return true;
    if(++nodes>6000)return false;
    const [a,b]=K.of[i],fr=CT.cdBits(F9&~(U[a]|U[b])).map(d=>[Math.random()*W[d],d]).sort((x,y)=>y[0]-x[0]);
    for(const [,d] of fr){
      v[i]=d;U[a]|=1<<d;U[b]|=1<<d;
      if(rec(i+1))return true;
      U[a]&=~(1<<d);U[b]&=~(1<<d);
    }
    v[i]=0;return false;
  };
  if(rec(0))return v;
  return K.pos.map(g=>((g/K.n|0)+g%K.n)%9+1);
}

/* ---------- élimination rapide (préparation) ---------- */
/* chiffres possibles après toutes les éliminations de somme ; ex : examen complet des suites, sinon combinaisons seulement */
function solve(K,giv,ex){
  const R=K.runs,cand=giv.map(v=>v?1<<v:F9),wait=new Uint8Array(R.length).fill(1),q=range(R.length);
  while(q.length){
    const i=q.pop(),r=R[i],mk=r.c.map(c=>cand[c]);wait[i]=0;let al;
    if(ex)al=exact(mk,r.s);
    else{
      al=mk.slice();for(let j=0;j<mk.length;j++)if(one(mk[j]))for(let k=0;k<mk.length;k++)if(k!==j)al[k]&=~mk[j];
      let u=0;for(const C of combos(al,r.s))u|=C;
      al=al.map(m=>m&u);
    }
    r.c.forEach((c,j)=>{
      const m=cand[c]&al[j];if(m===cand[c])return;
      cand[c]=m;for(const x of K.of[c])if(!wait[x]){wait[x]=1;q.push(x)}
    });
  }
  return cand;
}
const cost=cand=>cand.reduce((a,m)=>a+pop(m)-1,0);
/* retouche les chiffres près des cases indécises tant que la grille s'éclaircit ; renvoie ce qui reste indécis */
function tune(K,v,ex,end){
  const R=K.runs,z=new Array(v.length).fill(0),sum=i=>{R[i].s=R[i].c.reduce((a,c)=>a+v[c],0)};
  const clean=i=>{let m=0;for(const c of R[i].c){if(m>>v[c]&1)return false;m|=1<<v[c]}return true};
  R.forEach((r,i)=>sum(i));
  let cand=solve(K,z,ex),q=cost(cand);
  while(q>0&&Date.now()<end){
    const und=[];cand.forEach((m,c)=>{if(!one(m))und.push(c)});
    let c=pick(und);if(Math.random()<.2)c=pick(R[pick(K.of[c])].c);
    const old=[[c,v[c]]];let used=0;
    for(const i of K.of[c])for(const x of R[i].c)used|=1<<v[x];
    const fr=CT.cdBits(F9&~used);
    if(fr.length&&Math.random()<.7)v[c]=pick(fr);
    else{
      const y=pick(R[pick(K.of[c])].c);if(y===c)continue;
      old.push([y,v[y]]);const t=v[c];v[c]=v[y];v[y]=t;
    }
    const tch=[...new Set(old.flatMap(([x])=>K.of[x]))];
    if(tch.every(clean)){
      tch.forEach(sum);
      const c2=solve(K,z,ex),q2=cost(c2);
      if(q2<=q||Math.random()<.01){cand=c2;q=q2;continue}
    }
    for(const [x,d] of old)v[x]=d;
    tch.forEach(sum);
  }
  return q;
}

/* ---------- modèle de déduction (CT.cdRun, CT.cdExplain) ---------- */
const rowOf=(p,c)=>p.pos[c]/p.n|0,colOf=(p,c)=>p.pos[c]%p.n;
const cellNm=(p,c)=>`ligne ${rowOf(p,c)}, colonne ${colOf(p,c)}`;
const runNm=(p,r)=>`la suite de somme <b>${r.s}</b> (${r.k==='h'?`ligne ${rowOf(p,r.c[0])}`:`colonne ${colOf(p,r.c[0])}`})`;
const peersK=(p,c)=>p.of[c].flatMap(i=>p.runs[i].c).filter(x=>x!==c);
const same=(o,mk)=>{for(let i=0;i<mk.length;i++)if(o[i]!==mk[i])return false;return true};
function model(p){
  const N=p.pos.length,R=p.runs,idle=[0,1].map(()=>R.map(r=>r.c.map(()=>-1)));
  return{N,init:new Array(N).fill(F9),peers:range(N).map(c=>peersK(p,c)),
    /* chiffres à placer d'office : ceux de toutes les combinaisons de la somme */
    units:R.map(r=>({c:r.c,d:(CB[r.c.length][r.s]||[]).reduce((a,m)=>a&m,F9),k:r.k,nm:runNm(p,r)})),
    extra(cand,done,tier){
      const I=idle[tier-2];
      for(let q=0;q<R.length;q++){
        const g=R[q],cs=g.c;if(cs.every(c=>done[c]))continue;
        const mk=cs.map(c=>cand[c]);if(same(I[q],mk))continue; /* déjà vu, sans rien à en tirer */
        const need=cs.map(c=>[c,~cand[c]]),cut=al=>{const o=[];cs.forEach((c,i)=>{const m=mk[i]&~al[i];if(m&&!done[c])o.push([c,m])});return o};
        if(tier===2){
          const ok=combos(mk,g.s);let u=0,all=F9;for(const C of ok){u|=C;all&=C}
          const rem=cut(mk.map(()=>u));
          if(rem.length)return{t:2,kind:'combi',g,ok,P:cs,rem,need};
          if(ok.length)for(const d of CT.cdBits(all)){
            const b=1<<d,pl=cs.filter(c=>cand[c]&b),c=pl[0];
            if(pl.length===1&&!done[c]&&cand[c]&~b)return{t:2,kind:'oblige',g,v:d,P:cs,rem:[[c,cand[c]&~b]],need};
          }
        }else{
          const rem=cut(exact(mk,g.s));
          if(rem.length)return{t:3,kind:'exact',g,P:cs,rem,need};
        }
        I[q]=mk;
      }
      return null;
    },
    say(e){
      const g=e.g,cl=e.rem.map(x=>x[0]),nm=runNm(p,g),quoi=e.rem.length<4?` : ${e.rem.map(([c,m])=>`${digs(m)} en ${cellNm(p,c)}`).join(' ; ')}`:' dans les cases cerclées',sel=`[data-q="${R.indexOf(g)}"]`;
      if(e.kind==='combi'){
        const k=e.ok.length;
        return{text:`Regardez ${nm} : ${g.c.length} chiffres différents à trouver. ${k<=4?`${k>1?'Combinaisons encore possibles':'Seule combinaison possible'} : ${e.ok.map(m=>`<b>${CT.cdBits(m).join(' + ')}</b>`).join(' ; ')}`:`Il reste ${k} combinaisons`}. Barrez ce qu’${k>1?'elles n’utilisent':'elle n’utilise'} pas${quoi}.`,zone:g.c,focus:cl,selFocus:sel};
      }
      if(e.kind==='oblige')return{text:`Dans ${nm}, toutes les combinaisons encore possibles contiennent le <b>${e.v}</b>, et seule la case cerclée peut le recevoir. Barrez-y les autres chiffres.`,zone:g.c,focus:cl,selFocus:sel};
      return{text:`Dans ${nm}, essayez les chiffres des cases cerclées : avec certains, les autres cases ne peuvent plus compléter la somme. Barrez-les${quoi}.`,zone:g.c,focus:cl,selFocus:sel};
    }};
}

/* ---------- préparation ---------- */
function gen(d){
  const [n,L,max,min,cap]=LV[d],ex=max>2,t0=Date.now(),el=()=>Date.now()-t0;let best=null,bt=-1,kept=null;
  for(let at=0;at<40;at++){
    let w=null;for(let i=0;i<12&&!w;i++)w=shape(n,L);
    if(!w)w=range(n*n).map(c=>(c/n|0)&&c%n?1:0);
    const K0=frame(n,w),v0=fillK(K0),q0=tune(K0,v0,ex,t0+Math.min(1500,el()+600));
    if(!kept||q0<kept.q)kept={K:K0,v:v0,q:q0};
    if(q0&&el()<1400&&at<30)continue;
    const {K,v,q}=kept,N=K.pos.length;kept=null;
    /* ce qui reste indécis est donné, une case à la fois */
    const giv=new Array(N).fill(0);
    for(let i=0;q&&i<N;i++){
      const cand=solve(K,giv,ex),und=range(N).filter(c=>!one(cand[c]));if(!und.length)break;
      const c=und.reduce((a,b)=>pop(cand[b])>pop(cand[a])?b:a);giv[c]=v[c];
    }
    const p={n,pos:K.pos,at:K.at,runs:K.runs,of:K.of,giv,sol:v.slice()},M=model(p);
    let r=CT.cdRun(M,giv,max);
    for(let i=0;i<N&&!r.ok;i++){const c=range(N).find(x=>!r.st.done[x]);if(c===undefined)break;giv[c]=v[c];r=CT.cdRun(M,giv,max)}
    if(!r.ok)continue;
    if(r.t>bt){
      for(let k=0;k<2&&el()<2000;k++){const h=CT.cdHeavy(M,giv,max,cap);if(!h)break;giv[h.c]=v[h.c]}
      const t=CT.cdRun(M,giv,max).t;
      if(t>bt){bt=t;best=p}
    }
    if(bt>=min||el()>1300)break;
  }
  return best;
}

/* ---------- aide graduée ---------- */
function explain(S){
  const p=S.p,{sol,giv,runs}=p,N=sol.length,vals=CT.digVals(S);
  const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length){
    const c=wrong[0],row=range(N).filter(x=>rowOf(p,x)===rowOf(p,c)),k=wrong.length;
    return{steps:[
      {text:k>1?`${k} cases sont fausses. Commencez par vérifier la <b>ligne ${rowOf(p,c)}</b>.`:`Une case est fausse dans la <b>ligne ${rowOf(p,c)}</b>.`,zone:row},
      {text:'Cette case ne va pas avec la solution : ce qui y est posé doit changer.',zone:row,focus:[c]}
    ],apply:S=>CT.digitPut(S,c),label:'Corriger'};
  }
  /* 1. suite à laquelle il ne manque qu'une case */
  for(let q=0;q<runs.length;q++){
    const g=runs[q],e=g.c.filter(c=>!vals[c]);if(e.length!==1)continue;
    const t=g.c.reduce((a,c)=>a+vals[c],0),sel=`[data-q="${q}"]`;
    return{steps:[
      {text:'Une suite n’a plus qu’une case vide : sa somme donne le dernier chiffre.',zone:g.c},
      {text:`La somme est ${g.s} et les chiffres posés font ${t}. Que manque-t-il ?`,zone:g.c,focus:e,selFocus:sel}
    ],apply:S=>CT.digitPut(S,e[0])};
  }
  const M=model(p);
  /* 2. chiffre présent dans toutes les combinaisons d'une suite, avec une seule place libre */
  const free=(c,d)=>!vals[c]&&!M.peers[c].some(x=>vals[x]===d);
  for(const u of M.units)for(const d of CT.cdBits(u.d)){
    if(u.c.some(c=>vals[c]===d))continue;
    const pl=u.c.filter(c=>free(c,d));if(pl.length!==1)continue;
    const c=pl[0],see=range(N).filter(x=>vals[x]===d&&u.c.some(y=>y!==c&&!vals[y]&&M.peers[y].includes(x)));
    return{steps:[
      {text:`Regardez ${u.nm}. Un chiffre figure dans toutes ses combinaisons : où peut-il aller ?`,zone:u.c},
      {text:`C’est le <b>${d}</b>. ${see.length>1?`Les ${d} cerclés l’interdisent`:`Le ${d} cerclé l’interdit`} aux autres cases vides de la suite.`,zone:u.c,focus:see},
      {text:`Il ne reste que cette case pour le ${d}.`,zone:u.c,focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  /* 3. combinaisons, croisements, paires, triplets : moteur commun */
  const x=CT.cdExplain(S,M);
  if(x){
    if(x.steps.length<2)x.steps.unshift({text:'Une case de la zone teintée n’a plus qu’un chiffre possible, compte tenu de ses deux suites.',zone:x.steps[0].zone});
    return x;
  }
  /* dernier recours : la case la plus contrainte */
  let best=-1,bm=F9;
  for(let c=0;c<N;c++){
    if(vals[c])continue;
    let m=F9;for(let d=1;d<=9;d++)if(!free(c,d))m&=~(1<<d);
    if(best<0||pop(m)<pop(bm)){best=c;bm=m}
  }
  if(best<0)return null;
  const z=[best,...M.peers[best]];
  return{steps:[
    {text:'Pas de déduction simple ici. Notez les chiffres possibles des deux suites teintées (mode Notes), à partir des combinaisons de leurs sommes.',zone:z},
    {text:'Commencez par la case où elles se croisent.',zone:z,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}

/* ---------- règles et rendu ---------- */
/* st[q] : 'x' suite contredite, 'ok' suite complète et juste */
function check(S,vals,st){
  const bad=new Set();
  S.p.runs.forEach((r,q)=>{
    let s=0,e=0,m=0,dup=0;
    for(const c of r.c){const v=vals[c];if(!v){e++;continue}s+=v;if(m>>v&1)dup|=1<<v;m|=1<<v}
    if(dup)for(const c of r.c)if(vals[c]&&dup>>vals[c]&1)bad.add(c);
    if(e?s+e*(e+1)/2>r.s:s!==r.s){for(const c of r.c)if(vals[c])bad.add(c);if(st)st[q]='x'}
    else if(!e&&!dup&&st)st[q]='ok';
  });
  return bad;
}
function render(S){
  const p=S.p,{n,at,runs,giv}=p,vals=CT.digVals(S),st=runs.map(()=>''),bad=check(S,vals,st),N=giv.length;
  const sel=S.sel>=0&&!S.done?S.sel:-1,zone=sel>=0?new Set(peersK(p,sel)):null,on=sel>=0?p.of[sel]:[];
  const head={};runs.forEach((r,q)=>{(head[r.g]||(head[r.g]={}))[r.k]=q});
  let h='',filled=0;
  for(let g=0;g<n*n;g++){
    const c=at[g];
    if(c<0){
      const x=head[g],t=k=>x[k]===undefined?'':`<span class="s${k}${st[x[k]]?' '+st[x[k]]:''}${on.includes(x[k])?' on':''}" data-q="${x[k]}">${runs[x[k]].s}</span>`;
      h+=x?`<div class="bk q">${t('h')}${t('v')}</div>`:'<div class="bk"></div>';
      continue;
    }
    const v=vals[c];let cl='cell',inner='';
    if(giv[c])cl+=' giv';else if(S.hyp&&S.hyp[c]&&v)cl+=' hyp';
    if(c===sel)cl+=' sel';else if(zone&&zone.has(c))cl+=' same-r';
    if(bad.has(c))cl+=' bad';
    if(c===CT.flash)cl+=' flash';
    if(v){filled++;inner=`<b>${v}</b>`}
    else if(S.notes[c])inner='<span class="notes n9">'+range(9).map(i=>`<i>${S.notes[c]&(1<<(i+1))?i+1:''}</i>`).join('')+'</span>';
    h+=`<div class="${cl}" data-i="${c}" style="--d:${(g/n|0)+g%n}">${inner}</div>`;
  }
  CT.board.className='kkr'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${filled}/${N} cases`);
}
function fit(S,W,H){
  const n=S.p.n,cs=Math.max(20,Math.min(62,Math.floor((Math.min(W,H)-2*(n-1))/n)));
  CT.cs=cs;
  CT.board.style.cssText=`--n:${n};--cs:${cs}px`;
}
/* clavier : le moteur suppose une grille pleine, d'où ces déplacements par p.at */
function key(S,e){
  const {n,pos,at}=S.p,d=e.key.length===1?+e.key:NaN;
  if(S.done)return;
  if(d>=1&&d<=9)CT.digitSet(d);
  else if(e.key==='Backspace'||e.key==='Delete'||e.key==='0')CT.digitSet(0);
  else if(e.key==='n'){S.notesMode=!S.notesMode;if(S.notesMode)S.hypMode=false;CT.tools()}
  else if(e.key==='h'){S.hypMode=!S.hypMode;if(S.hypMode)S.notesMode=false;CT.tools()}
  else{
    const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(!mv)return;
    e.preventDefault();
    if(S.sel<0)S.sel=0;
    else for(let r=(pos[S.sel]/n|0)+mv[0],k=pos[S.sel]%n+mv[1];r>0&&r<n&&k>0&&k<n;r+=mv[0],k+=mv[1])if(at[r*n+k]>=0){S.sel=at[r*n+k];break}
    CT.render();
  }
}
const CSS=`#app.gm-kakuro{--sc1:light-dark(#eef3df,#1f2912);--sc2:light-dark(#a5bd7c,#0d1407);--mk:light-dark(rgba(64,92,24,.12),rgba(190,225,130,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='132' height='132'%3E%3Cg fill='none' stroke='%23000' stroke-width='3'%3E%3Cpath d='M12 12h42v42H12zM12 12l42 42M78 78h42v42H78zM78 78l42 42'/%3E%3C/g%3E%3Cpath d='M78 12h42v42H78zM12 78h42v42H12z' fill-opacity='.45'/%3E%3C/svg%3E") center/132px}
.kkr{display:grid;gap:2px;position:relative;isolation:isolate;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs)}
.kkr::before{content:"";position:absolute;inset:-7px;z-index:-1;border-radius:14px;background:var(--tx-grain),linear-gradient(160deg,light-dark(#5b7433,#364a1c),light-dark(#33451a,#141d09));box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 1px rgba(0,0,0,.2),0 20px 36px -10px var(--shd)}
.kkr .bk{position:relative;border-radius:calc(var(--cs)*.1);background:rgba(0,0,0,.16);color:#f4f8e8;font:600 max(9.5px,calc(var(--cs)*.33))/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums}
.kkr .bk.q{background:linear-gradient(to top right,transparent calc(50% - .8px),rgba(235,245,205,.6) calc(50% - .4px),rgba(235,245,205,.6) calc(50% + .4px),transparent calc(50% + .8px)),light-dark(#2f3f1a,#222f11);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1px 0 rgba(0,0,0,.3)}
.kkr .bk span{position:absolute;min-width:1.45em;padding:.1em 0;text-align:center;border-radius:4px}
.kkr .sh{top:6%;right:3%}
.kkr .sv{bottom:6%;left:3%}
.kkr .bk .on{background:light-dark(#ffe08a,#e8c566);color:#26330f}
.kkr .bk .ok{opacity:.5}
.kkr .bk .x{background:var(--err);color:light-dark(#fff,#2b0a07)}
.kkr .cell{position:relative;display:grid;place-items:center;border-radius:calc(var(--cs)*.12);background:linear-gradient(170deg,light-dark(#fffef8,#3b4430),light-dark(#f1efdc,#2f3726));font:600 calc(var(--cs)*.58)/1 Outfit,system-ui,sans-serif;color:light-dark(#44601a,#cfe79d);box-shadow:inset 0 1px 0 light-dark(#fff,rgba(255,255,255,.12)),inset 0 -1.5px 0 light-dark(rgba(80,90,30,.2),rgba(0,0,0,.3)),0 1px 2px rgba(15,25,0,.35)}
.kkr .cell b{font-weight:inherit;position:relative}
.kkr .giv{background:linear-gradient(170deg,light-dark(#e3e6cd,#5a6549),light-dark(#d2d7b5,#4b563b));color:light-dark(#1c2410,#fbfdf2)}
.kkr .same-r{background:linear-gradient(170deg,light-dark(#eef5d6,#4b5a36),light-dark(#dde9bb,#3d4a2b))}
.kkr .sel{background:linear-gradient(170deg,light-dark(#fff2c4,#6a6a3c),light-dark(#ffe493,#57582f));box-shadow:0 0 0 2.5px light-dark(#f0b429,#ffd069),0 3px 8px rgba(15,25,0,.45)}
.kkr .hyp{color:var(--hyp)}
.kkr .hyp b{font-style:italic}
.kkr .bad{color:var(--err);background:color-mix(in srgb,var(--err) 22%,light-dark(#fffef8,#343c2a))}`;
const TV='font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle"';
const T='font-family="Outfit,system-ui,sans-serif" font-weight="700" fill="#fff" text-anchor="middle"';

const spec={
  name:'Kakuro',alias:'Mots croisés de sommes',fam:'grilles',ord:21,pal:'moss',kind:'digit',hypo:true,max:9,
  rule:'Des chiffres de 1 à 9, tous différents dans chaque suite de cases blanches, qui donnent la somme inscrite à son début.',
  rules:`<ul><li>Les cases blanches forment des suites horizontales et verticales, comme les mots d’une grille de mots croisés. Chaque suite compte au moins deux cases.</li><li>Une case blanche reçoit un chiffre de 1 à 9.</li><li>La somme d’une suite est inscrite dans la case noire à son début : en haut à droite de la diagonale pour la suite horizontale, en bas à gauche pour la suite verticale.</li><li>Un chiffre ne se répète jamais dans une même suite.</li></ul><p>Touchez une case puis un chiffre du pavé : les sommes de ses deux suites s’allument. Mode Notes : notez les chiffres possibles. Mode Hypothèse : les chiffres d’essai s’affichent en orange, « Tout retirer » les efface d’un coup. Une somme pâlit quand sa suite est juste et passe en rouge quand elle est contredite.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner ; quelques chiffres sont parfois donnés au départ. Facile et moyen : combinaisons des sommes et croisements. Par exemple, 4 en deux cases, c’est toujours 1 et 3. Difficile et expert : suites plus longues, où il faut vérifier que les autres cases peuvent compléter la somme.</p>`,
  vignette:`<defs><linearGradient id="v-kakuro-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#93b352"/><stop offset="1" stop-color="#3f5719"/></linearGradient><linearGradient id="v-kakuro-w" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffef6"/><stop offset="1" stop-color="#ebe9cf"/></linearGradient><linearGradient id="v-kakuro-n" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3b4e20"/><stop offset="1" stop-color="#1f2b0f"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-kakuro-b)"/><rect x="10" y="13" width="76" height="76" rx="9" fill="#12190a" fill-opacity=".4"/><rect x="10" y="10" width="76" height="76" rx="9" fill="#2a3815"/><g fill="url(#v-kakuro-n)"><rect x="13" y="13" width="22" height="22" rx="4"/><rect x="37" y="13" width="22" height="22" rx="4"/><rect x="61" y="13" width="22" height="22" rx="4"/><rect x="13" y="37" width="22" height="22" rx="4"/><rect x="13" y="61" width="22" height="22" rx="4"/></g><path d="M37 13l22 22M61 13l22 22M13 37l22 22M13 61l22 22" stroke="#d7e8a9" stroke-width="1.4" stroke-opacity=".75"/><g fill="url(#v-kakuro-w)"><rect x="37" y="37" width="22" height="22" rx="4"/><rect x="61" y="37" width="22" height="22" rx="4"/><rect x="37" y="61" width="22" height="22" rx="4"/></g><rect x="61" y="61" width="22" height="22" rx="4" fill="#ffd970"/><g ${TV} font-size="9.5" fill="#f3f8e2"><text x="43.5" y="32">4</text><text x="68" y="32">11</text><text x="28.5" y="47">10</text><text x="28.5" y="71">5</text></g><g ${TV} font-size="17" fill="#44601a"><text x="48" y="54">1</text><text x="72" y="54">9</text><text x="48" y="78">3</text><text x="72" y="78" fill="#6a4500">2</text></g>`,
  glyph:`<rect x="6" y="6" width="17" height="17" rx="3" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M7 7l15 15" stroke="#fff" stroke-width="2"/><rect x="26" y="6" width="16" height="17" rx="3" fill="#fff" fill-opacity=".9"/><rect x="6" y="26" width="17" height="16" rx="3" fill="#fff" fill-opacity=".9"/><rect x="26" y="26" width="16" height="16" rx="3" fill="#fff" fill-opacity=".35"/><g ${T} font-size="11"><text x="34" y="18.5" style="fill:var(--field)">7</text><text x="14.5" y="38" style="fill:var(--field)">9</text></g>`,
  label:d=>`${LV[d][0]} × ${LV[d][0]}`,
  setup(ct){CT=ct;if(ready)return;ready=true;ct.css(CSS)},
  init:p=>({m:p.giv.map(()=>0),notes:p.giv.map(()=>0),pen:1,notesMode:false,sel:p.giv.findIndex(v=>!v)}),
  gen,render,fit,key,explain,
  bad:(S,vals)=>check(S,vals,null),
  cellMax:()=>9,
  peers:(S,c)=>peersK(S.p,c),
  zone:(S,c)=>new Set(peersK(S.p,c))
};
(window.CTQ=window.CTQ||[]).push(['kakuro',spec]);
})();
