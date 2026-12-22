/* Casse-tête : Démineur (petits jeux).
   Les mines sont placées au premier toucher, jamais sur cette case ni ses voisines, et la grille
   se résout sans deviner : solveur de déduction (règles simples par case chiffrée, règle des paires
   de contraintes voisines, compte total des mines en fin), réparé par déplacements de mines. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const SZ={facile:[8,10,10],moyen:[10,14,22],difficile:[12,18,40],expert:[14,22,64]}; /* largeur, hauteur, mines */
const LONG=400,BUDGET=1500;
const use=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const CROSS='<svg class="x" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="var(--err)" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
let press=null; /* toucher en cours : {c,x,y,long,t} */
const lvl=S=>CT.LL(spec,S.diff);

/* nombre de mines voisines (-1 sur une mine) */
function counts(w,h,mine){
  const A=CT.nbr(w,h).a,N=w*h,num=new Int8Array(N);
  for(let c=0;c<N;c++){
    if(mine[c]){num[c]=-1;continue}
    let k=0;for(const y of A[c])if(mine[y])k++;
    num[c]=k;
  }
  return num;
}

/* Déduction. s : 0 inconnue, 1 ouverte, 2 mine connue (modifié sur place).
   start >= 0 : ouvre d'abord cette case (cascade des zéros).
   firstSafe : s'arrête à la première case sûre inconnue trouvée (indice).
   Renvoie {ok (tout découvert), rev (cases ouvertes), s, safe}. */
function deduce(w,h,num,M,s,start,firstSafe){
  const A=CT.nbr(w,h).a,N=w*h,goal=N-M;
  let rev=0,known=0;
  for(let c=0;c<N;c++){if(s[c]===1)rev++;else if(s[c]===2)known++}
  const flood=c=>{
    if(s[c])return;
    s[c]=1;rev++;
    if(num[c])return;
    const q=[c];
    while(q.length){const x=q.pop();for(const y of A[x])if(!s[y]){s[y]=1;rev++;if(!num[y])q.push(y)}}
  };
  if(start>=0)flood(start);
  for(;;){
    if(rev>=goal)return{ok:true,rev,s,safe:-1};
    let sf=[],mn=[];
    const cons=[];
    for(let c=0;c<N;c++){
      if(s[c]!==1)continue;
      let u=null,k=0;
      for(const y of A[c]){if(s[y]===0)(u||(u=[])).push(y);else if(s[y]===2)k++}
      if(!u)continue;
      const r=num[c]-k;
      if(r===0)sf.push(...u);
      else if(r===u.length)mn.push(...u);
      else cons.push({u,r});
    }
    if(!sf.length&&!mn.length){
      /* paires : si rA - rB = |A\B|, alors A\B est miné et B\A est sûr */
      const cl=new Array(N);
      for(let i=0;i<cons.length;i++)for(const y of cons[i].u)(cl[y]||(cl[y]=[])).push(i);
      const seen=new Int32Array(cons.length).fill(-1);
      for(let i=0;i<cons.length;i++){
        const a=cons[i];
        for(const y of a.u)for(const j of cl[y]){
          if(j===i||seen[j]===i)continue;
          seen[j]=i;
          const b=cons[j],oa=a.u.filter(x=>!b.u.includes(x));
          if(a.r-b.r!==oa.length)continue;
          const ob=b.u.filter(x=>!a.u.includes(x));
          if(!oa.length&&!ob.length)continue;
          mn.push(...oa);sf.push(...ob);
        }
      }
    }
    if(!sf.length&&!mn.length){
      /* compte total */
      const unk=[];for(let c=0;c<N;c++)if(!s[c])unk.push(c);
      const rm=M-known;
      if(rm===0)sf=unk;
      else if(rm===unk.length)mn=unk;
      else return{ok:false,rev,s,safe:-1};
    }
    for(const y of mn)if(!s[y]){s[y]=2;known++}
    for(const y of sf)if(!s[y]){if(firstSafe)return{ok:false,rev,s,safe:y};flood(y)}
  }
}

/* place M mines (Uint8Array) pour une ouverture en `first`, grille résoluble sans deviner si possible */
function place(w,h,M,first){
  const N=w*h,A=CT.nbr(w,h).a,prot=new Uint8Array(N);
  prot[first]=1;for(const y of A[first])prot[y]=1;
  const pool=range(N).filter(c=>!prot[c]),m=Math.min(M,pool.length),t0=Date.now();
  const run=mine=>deduce(w,h,counts(w,h,mine),m,new Int8Array(N),first,false);
  let best=null,bestRev=-1;
  for(let at=0;at<500;at++){
    const mine=new Uint8Array(N);
    for(const c of shuffle(pool.slice()).slice(0,m))mine[c]=1;
    let r=run(mine);
    if(r.ok)return mine;
    /* réparation : échanger une case du front avec une case éloignée, garder si l'on découvre autant */
    for(let k=0;k<60;k++){
      if(Date.now()-t0>BUDGET)break;
      const s=r.s,fr=[],inn=[];
      for(let c=0;c<N;c++){
        if(s[c]!==0||prot[c])continue;
        let adj=false;for(const y of A[c])if(s[y]===1){adj=true;break}
        (adj?fr:inn).push(c);
      }
      if(!fr.length)break;
      const x=fr[Math.random()*fr.length|0];
      let dst=inn.filter(c=>mine[c]!==mine[x]);
      if(!dst.length)dst=fr.filter(c=>c!==x&&mine[c]!==mine[x]);
      if(!dst.length)break;
      const y=dst[Math.random()*dst.length|0];
      mine[x]^=1;mine[y]^=1;
      const r2=run(mine);
      if(r2.ok)return mine;
      if(r2.rev>=r.rev)r=r2;else{mine[x]^=1;mine[y]^=1}
    }
    if(r.rev>bestRev){bestRev=r.rev;best=mine.slice()}
    if(Date.now()-t0>BUDGET)break;
  }
  return best;
}

function mineArr(S){
  const {w,h}=S.p,m=new Uint8Array(w*h);
  if(S.st.mines)for(const x of S.st.mines)m[x]=1;
  return m;
}
/* ouvre une case pour le joueur (cascade des zéros, les drapeaux arrêtent la cascade) */
function openAt(S,c,mine,num){
  const st=S.st,A=CT.nbr(S.p.w,S.p.h).a;
  if(st.c[c]!==0)return;
  st.c[c]=1;
  if(mine[c]){st.boom=c;return}
  if(num[c])return;
  const q=[c];
  while(q.length){const x=q.pop();for(const y of A[x])if(st.c[y]===0&&!mine[y]){st.c[y]=1;if(!num[y])q.push(y)}}
}
function changed(){CT.render();CT.save();CT.check()}
function toggleFlag(S,c){
  const st=S.st;if(st.c[c]===1)return;
  CT.snap();st.c[c]=st.c[c]===2?0:2;changed();
}
function chord(S,c){
  const st=S.st,{w,h}=S.p,A=CT.nbr(w,h).a,mine=mineArr(S),num=counts(w,h,mine);
  if(num[c]<=0)return;
  let f=0;const todo=[];
  for(const y of A[c]){if(st.c[y]===2)f++;else if(st.c[y]===0)todo.push(y)}
  if(f!==num[c]||!todo.length)return;
  CT.snap();
  for(const y of todo){openAt(S,y,mine,num);if(st.boom>=0)break}
  changed();
}
/* premier coup : placement des mines en différé (quelques centaines de ms au pire) */
function begin(S,c){
  const {w,h,M}=S.p;
  CT.busy=true;CT.sub('Placement des mines…');
  setTimeout(()=>{
    let mine=null;
    try{mine=place(w,h,M,c)}catch(e){console.error(e)}
    CT.busy=false;
    if(CT.S!==S||S.done||S.st.mines||S.st.c[c]!==0){CT.render();return}
    if(!mine){
      const N=w*h,A=CT.nbr(w,h).a,bad=new Set([c,...A[c]]);
      mine=new Uint8Array(N);
      for(const x of shuffle(range(N).filter(x=>!bad.has(x))).slice(0,M))mine[x]=1;
    }
    const list=[];for(let x=0;x<mine.length;x++)if(mine[x])list.push(x);
    CT.snap();
    S.st.mines=list;
    openAt(S,c,mine,counts(w,h,mine));
    changed();
  },30);
}
function tap(S,c){
  const st=S.st,v=st.c[c];
  if(v===1){chord(S,c);return}
  if(S.fm){toggleFlag(S,c);return}
  if(v===2)return;
  if(!st.mines){begin(S,c);return}
  const mine=mineArr(S);
  CT.snap();openAt(S,c,mine,counts(S.p.w,S.p.h,mine));changed();
}
function clearPress(){if(press){clearTimeout(press.t);press=null}}

function render(S){
  const {w,h,M}=S.p,st=S.st,N=w*h,mine=mineArr(S),num=st.mines?counts(w,h,mine):null;
  const lose=S.done&&S.result==='lose';
  let o='',fl=0;
  for(let c=0;c<N;c++){
    const v=st.c[c],r=c/w|0,k=c%w;let cl='cell',inner='';
    if(v===1){
      if(c===st.boom){cl+=' boom';inner=use('dm-mine')}
      else{cl+=' op';const n=num?num[c]:0;if(n>0)inner=`<b class="n${n}">${n}</b>`}
    }else if(v===2){
      fl++;cl+=' fl';inner=use('dm-flag');
      if(lose&&!mine[c]){cl+=' wrong';inner+=CROSS}
    }else{
      cl+=' hid';
      if(lose&&mine[c]){cl+=' mine';inner=use('dm-mine')}
    }
    if(c===CT.flash)cl+=' flash';
    o+=`<div class="${cl}" data-i="${c}" style="--d:${(r+k)>>1}">${inner}</div>`;
  }
  CT.board.className='dem'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=o;CT.flash=-1;
  const left=M-fl;
  CT.sub(`${lvl(S)} · ${left} mine${Math.abs(left)>1?'s':''} restante${Math.abs(left)>1?'s':''}`);
}

/* dernier recours : découvre une case sûre (déductible si possible, sinon proche de la zone ouverte) */
function safeGuess(S){
  const st=S.st;if(!st.mines)return -1;
  const {w,h,M}=S.p,N=w*h,A=CT.nbr(w,h).a,mine=mineArr(S),num=counts(w,h,mine);
  const s=new Int8Array(N);for(let c=0;c<N;c++)if(st.c[c]===1)s[c]=1;
  let c=-1;
  try{c=deduce(w,h,num,M,s,-1,true).safe}catch(e){c=-1}
  if(c<0||st.c[c]===1||mine[c]){
    const near=[],all=[];
    for(let x=0;x<N;x++){
      if(st.c[x]===1||mine[x])continue;
      all.push(x);
      if(A[x].some(y=>st.c[y]===1))near.push(x);
    }
    const pk=near.length?near:all;if(!pk.length)return -1;
    c=pk[Math.random()*pk.length|0];
  }
  CT.snap();
  if(st.c[c]===2)st.c[c]=0;
  openAt(S,c,mine,num);
  return c;
}

/* ---------- aide graduée ----------
   Les drapeaux faux sont signalés d'abord ; ensuite tous les drapeaux sont justes et comptent comme mines sûres.
   findFact cherche la déduction la plus simple sur ce que voit le joueur : règle simple d'un chiffre,
   puis paire de chiffres qui se partagent des cases cachées, puis compte total. */
const openApply=cells=>S=>{
  const mine=mineArr(S),num=counts(S.p.w,S.p.h,mine);
  CT.snap();
  for(const x of cells){if(S.st.c[x]===2)S.st.c[x]=0;openAt(S,x,mine,num);if(S.st.boom>=0)break}
  return cells[0];
};
const flagApply=cells=>S=>{CT.snap();for(const x of cells)if(S.st.c[x]===0)S.st.c[x]=2;return cells[0]};
const pl=(n,m)=>`${n} ${m}${n>1?'s':''}`;
function findFact(S){
  const {w,h,M}=S.p,N=w*h,A=CT.nbr(w,h).a,s=S.st.c,num=counts(w,h,mineArr(S));
  const facts=[],cons=[];
  for(let c=0;c<N;c++){
    if(s[c]!==1)continue;
    const u=[],kn=[];
    for(const y of A[c]){if(s[y]===0)u.push(y);else if(s[y]===2)kn.push(y)}
    if(!u.length)continue;
    const r=num[c]-kn.length;
    if(r===0)facts.push({rule:'zero',a:c,kn,safes:u,mines:[]});
    else if(r===u.length)facts.push({rule:'full',a:c,kn,r,safes:[],mines:u});
    else if(r>0)cons.push({c,u,r});
  }
  const f0=facts.find(f=>f.safes.length)||facts[0];
  if(f0)return{f:f0,num};
  let pf=null;
  for(let i=0;i<cons.length;i++)for(let j=0;j<cons.length;j++){
    if(i===j)continue;
    const a=cons[i],b=cons[j];
    if(!a.u.some(x=>b.u.includes(x)))continue;
    const oa=a.u.filter(x=>!b.u.includes(x));
    if(a.r-b.r!==oa.length)continue;
    const ob=b.u.filter(x=>!a.u.includes(x));
    if(!oa.length&&!ob.length)continue;
    const f={rule:'pair',a:a.c,b:b.c,ra:a.r,rb:b.r,ua:a.u,ub:b.u,safes:ob,mines:oa};
    if(ob.length)return{f,num};
    if(!pf)pf=f;
  }
  if(pf)return{f:pf,num};
  let fl=0;const unk=[];
  for(let c=0;c<N;c++){if(s[c]===2)fl++;else if(s[c]===0)unk.push(c)}
  if(unk.length){
    const rm=M-fl;
    if(rm===0)return{f:{rule:'count',safes:unk,mines:[]},num};
    if(rm===unk.length)return{f:{rule:'count',safes:[],mines:unk},num};
  }
  return null;
}
function explain(S){
  const st=S.st,{w,h}=S.p,N=w*h,A=CT.nbr(w,h).a;
  if(!st.mines)return{steps:[{text:'Touchez n’importe quelle case pour commencer : la première case touchée et ses voisines ne sont jamais minées.'}]};
  const mine=mineArr(S),wrong=[];
  for(let c=0;c<N;c++)if(st.c[c]===2&&!mine[c])wrong.push(c);
  if(wrong.length){
    const c=wrong[0],r0=c/w|0,k0=c%w,box=[],n=wrong.length;
    for(let r=Math.max(0,r0-2);r<=Math.min(h-1,r0+2);r++)for(let k=Math.max(0,k0-2);k<=Math.min(w-1,k0+2);k++)box.push(r*w+k);
    return{steps:[
      {text:n>1?`${n} drapeaux sont mal placés. L’un d’eux est dans cette zone.`:'Un drapeau est mal placé dans cette zone : il n’y a pas de mine dessous.',zone:box},
      {text:'Ce drapeau-ci est faux. Retirez-le, puis reprenez le raisonnement à partir des chiffres voisins.',zone:box,focus:[c]}
    ],apply:S=>{CT.snap();S.st.c[c]=0;return c},label:'Retirer le drapeau'};
  }
  const res=findFact(S);
  if(!res)return{steps:[{text:'Aucune déduction sûre n’est possible ici : il faudrait deviner. « Montrer une case sûre » en découvre une sans risque.'}],apply:safeGuess,label:'Montrer une case sûre'};
  const {f,num}=res,near=c=>[c,...A[c]];
  const flagLabel=n=>n>1?'Poser les drapeaux':'Poser le drapeau';
  if(f.rule==='zero'){
    const a=f.a,n=num[a],k=f.kn.length,z=near(a);
    if(!n)return{steps:[{text:'Cette case vide ne touche aucune mine : ses voisines cachées sont sans danger.',zone:z,focus:f.safes}],apply:openApply(f.safes),label:'Découvrir'};
    return{steps:[
      {text:`Regardez ce <b>${n}</b> et ses voisines : combien de mines sûres le touchent déjà ?`,zone:z},
      {text:`Ce ${n} touche déjà ${k>1?`${k} drapeaux`:'un drapeau'} : son compte est complet, il n’y a pas d’autre mine autour de lui.`,zone:z,focus:f.kn},
      {text:f.safes.length>1?'Ses autres voisines cachées sont donc sans danger : découvrez-les.':'Sa dernière voisine cachée est donc sans danger : découvrez-la.',zone:z,focus:f.safes}
    ],apply:openApply(f.safes),label:'Découvrir'};
  }
  if(f.rule==='full'){
    const a=f.a,n=num[a],k=f.kn.length,r=f.r,z=near(a);
    const why=k?`Ce ${n} touche déjà ${k} drapeau${k>1?'x':''} : il lui manque ${pl(r,'mine')}, et il n’a plus que ${r} voisine${r>1?'s':''} cachée${r>1?'s':''}.`
      :`Ce ${n} a besoin de ${pl(n,'mine')} et n’a que ${n} voisine${n>1?'s':''} cachée${n>1?'s':''}.`;
    return{steps:[
      {text:`Regardez ce <b>${n}</b> : comptez ses voisines encore cachées.`,zone:z},
      {text:why,zone:z,focus:[a]},
      {text:r>1?'Ces cases cachées sont donc toutes des mines : posez-y des drapeaux.':'Cette case cachée est donc une mine : posez-y un drapeau.',zone:z,focus:f.mines}
    ],apply:flagApply(f.mines),label:flagLabel(f.mines.length)};
  }
  if(f.rule==='pair'){
    const {a,b,ra,rb}=f,oa=f.mines,ob=f.safes,z=[...new Set([a,b,...f.ua,...f.ub])];
    const NA=`le <b>${num[a]}</b> (${CT.cellName(S,a)})`,NB=`le <b>${num[b]}</b> (${CT.cellName(S,b)})`;
    const why=oa.length
      ?`${NB} attend encore ${pl(rb,'mine')} : les cases cachées qu’il partage avec ${NA} en contiennent au plus ${rb}. ${NA} en attend ${ra} : il lui en faut donc au moins ${ra-rb} parmi ses cases cachées qui ne touchent pas ${NB}, et il n’en a que ${oa.length}.`
      :`${NA} attend encore ${pl(ra,'mine')}, et toutes ses cases cachées touchent aussi ${NB}. ${NB} en attend autant : ses mines sont donc toutes dans cette partie commune.`;
    const end=ob.length
      ?`Conclusion : ${ob.length>1?'les cases cerclées autour':'la case cerclée autour'} de ${NB}, hors de la partie commune, ${ob.length>1?'sont sans danger':'est sans danger'}.`+(oa.length?` Les cases cachées propres à ${NA} sont, elles, des mines.`:'')
      :`Conclusion : ${oa.length>1?'les cases cerclées sont des mines':'la case cerclée est une mine'} ; posez-y ${oa.length>1?'des drapeaux':'un drapeau'}.`;
    return{steps:[
      {text:'Comparez ces deux chiffres voisins : ils se partagent des cases cachées.',zone:z,focus:[a,b]},
      {text:why,zone:z,focus:[a,b]},
      {text:end,zone:z,focus:ob.length?ob:oa}
    ],apply:ob.length?openApply(ob):flagApply(oa),label:ob.length?'Découvrir':flagLabel(oa.length)};
  }
  /* compte total */
  return{steps:[
    {text:'Comparez le compteur de mines restantes, en haut, au nombre de cases encore cachées.'},
    f.safes.length
      ?{text:'Toutes les mines sont repérées par vos drapeaux : les cases encore cachées sont sans danger.',focus:f.safes}
      :{text:'Il reste exactement autant de mines que de cases cachées : ce sont toutes des mines.',focus:f.mines}
  ],apply:f.safes.length?openApply(f.safes):flagApply(f.mines),label:f.safes.length?'Découvrir':flagLabel(f.mines.length)};
}

const spec={
  name:'Démineur',alias:'Sans hasard',fam:'petits',ord:1,pal:'slate',noun:'partie',
  rule:'Découvrez toutes les cases sans mine. Chaque chiffre compte les mines autour de lui.',
  rules:`<ul><li>Chaque case découverte indique combien de mines la touchent, diagonales comprises.</li><li>Découvrez toutes les cases sans mine pour gagner ; une mine touchée fait perdre la partie.</li><li>La première case touchée n’est jamais minée, ses voisines non plus, et la grille se résout toujours par déduction, sans avoir à deviner.</li></ul><p>Touchez une case pour la découvrir. Appui long, ou outil Drapeau, pour poser ou retirer un drapeau. Touchez un chiffre entouré d’autant de drapeaux pour découvrir ses autres voisines. L’indice guide pas à pas : d’abord où regarder, puis le raisonnement, et en dernier recours le coup lui-même.</p>`,
  vignette:`<defs><linearGradient id="v-demineur-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6d88a8"/><stop offset="1" stop-color="#2c3d52"/></linearGradient><linearGradient id="v-demineur-h" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e9f1f9"/><stop offset="1" stop-color="#93aac4"/></linearGradient><radialGradient id="v-demineur-m" cx=".36" cy=".28" r=".8"><stop stop-color="#8a95a3"/><stop offset=".45" stop-color="#2b333f"/><stop offset="1" stop-color="#0a0d12"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-demineur-b)"/><rect x="9" y="10.71" width="24.5" height="24.5" rx="4" fill="rgba(10,25,45,.45)"/><rect x="9" y="9" width="24.5" height="24.5" rx="4" fill="url(#v-demineur-h)"/><rect x="10.96" y="10.22" width="20.58" height="2.45" rx="1.23" fill="#fff" fill-opacity=".45"/><rect x="35.7" y="10.71" width="24.5" height="24.5" rx="4" fill="rgba(10,25,45,.45)"/><rect x="35.7" y="9" width="24.5" height="24.5" rx="4" fill="url(#v-demineur-h)"/><rect x="37.66" y="10.22" width="20.58" height="2.45" rx="1.23" fill="#fff" fill-opacity=".45"/><rect x="62.4" y="10.71" width="24.5" height="24.5" rx="4" fill="rgba(10,25,45,.45)"/><rect x="62.4" y="9" width="24.5" height="24.5" rx="4" fill="url(#v-demineur-h)"/><rect x="64.36" y="10.22" width="20.58" height="2.45" rx="1.23" fill="#fff" fill-opacity=".45"/><rect x="9" y="37.42" width="24.5" height="24.5" rx="4" fill="rgba(10,25,45,.45)"/><rect x="9" y="35.7" width="24.5" height="24.5" rx="4" fill="url(#v-demineur-h)"/><rect x="10.96" y="36.93" width="20.58" height="2.45" rx="1.23" fill="#fff" fill-opacity=".45"/><rect x="35.7" y="35.7" width="24.5" height="24.5" rx="3" fill="#f4ecd9"/><rect x="35.7" y="35.7" width="24.5" height="3" rx="1.5" fill="#5a4a20" fill-opacity=".25"/><rect x="62.4" y="35.7" width="24.5" height="24.5" rx="3" fill="#f4ecd9"/><rect x="62.4" y="35.7" width="24.5" height="3" rx="1.5" fill="#5a4a20" fill-opacity=".25"/><rect x="9" y="64.11" width="24.5" height="24.5" rx="4" fill="rgba(10,25,45,.45)"/><rect x="9" y="62.4" width="24.5" height="24.5" rx="4" fill="url(#v-demineur-h)"/><rect x="10.96" y="63.63" width="20.58" height="2.45" rx="1.23" fill="#fff" fill-opacity=".45"/><rect x="35.7" y="64.11" width="24.5" height="24.5" rx="4" fill="rgba(10,25,45,.45)"/><rect x="35.7" y="62.4" width="24.5" height="24.5" rx="4" fill="url(#v-demineur-h)"/><rect x="37.66" y="63.63" width="20.58" height="2.45" rx="1.23" fill="#fff" fill-opacity=".45"/><rect x="62.4" y="62.4" width="24.5" height="24.5" rx="3" fill="#f4ecd9"/><rect x="62.4" y="62.4" width="24.5" height="3" rx="1.5" fill="#5a4a20" fill-opacity=".25"/><text x="74.7" y="53.8" font-size="18" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#22702b">2</text><text x="74.7" y="80.5" font-size="18" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#1f5fd1">1</text><path d="M48 32v32M32 48h32M36.7 36.7l22.6 22.6M59.3 36.7 36.7 59.3" stroke="#1a212b" stroke-width="3.4" stroke-linecap="round"/><circle cx="48" cy="48" r="11.5" fill="url(#v-demineur-m)"/><circle cx="44" cy="43.5" r="2.6" fill="#fff" fill-opacity=".85"/><g transform="translate(9.5 9) scale(1)"><rect x="7.5" y="4" width="2.2" height="16" rx="1" fill="#fff"/><path d="M9.7 4.6c3-1.6 5 1.4 9.5 0v8.5c-4.5 1.4-6.5-1.6-9.5 0z" fill="#e0392d"/></g>`,
  glyph:`<path d="M24 6v36M6 24h36M11.3 11.3l25.4 25.4M36.7 11.3 11.3 36.7" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="24" cy="24" r="11.5" fill="#fff"/><circle cx="20" cy="20" r="3.2" fill="var(--field)"/>`,
  label:d=>`${SZ[d][0]} × ${SZ[d][1]} · ${SZ[d][2]} mines`,
  histMax:80,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="dm-flag" viewBox="0 0 24 24"><path d="M5 20.5c0-1.8 2-2.8 4.5-2.8s4.5 1 4.5 2.8z" fill="#2b3a4d"/><rect x="8.3" y="3" width="2.2" height="16" rx="1" fill="#f4f6f8"/><path d="M10.5 3.6c3-1.6 5 1.4 9.5 0v8c-4.5 1.4-6.5-1.6-9.5 0z" fill="var(--dmf)"/><path d="M10.5 3.6c3-1.6 5 1.4 9.5 0v2.3c-4.5 1.4-6.5-1.6-9.5 0z" fill="#fff" fill-opacity=".3"/></symbol>
<symbol id="dm-mine" viewBox="0 0 24 24"><path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8 5.8 18.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="6.2" fill="currentColor"/><circle cx="12" cy="12" r="4.4" fill="#fff" fill-opacity=".1"/><circle cx="9.8" cy="9.6" r="1.8" fill="#fff" fill-opacity=".8"/></symbol>`);
    ct.css(`.dem{--dmh:light-dark(#a9bdd4,#4a617d);--dmo:light-dark(#f4ecd9,#1b222c);--dmf:light-dark(#e0392d,#ff5b4d);display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);gap:var(--gap);isolation:isolate}
.dem::before{content:"";position:absolute;inset:-7px;z-index:-1;border-radius:12px;background:var(--tx-grain),linear-gradient(160deg,light-dark(#5e7694,#33465c),light-dark(#3a5069,#1a2634));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 20px 36px -10px var(--shd)}
.dem .cell{position:relative;display:grid;place-items:center;border-radius:calc(var(--cs)*.16);font:700 calc(var(--cs)*.64)/1 Outfit,system-ui,sans-serif;color:var(--ink)}
.dem .hid,.dem .fl{background:linear-gradient(155deg,light-dark(#dfe9f4,#6b86a6),var(--dmh) 55%,light-dark(#8ea6c1,#3b506a));box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 0 -2px 0 rgba(20,40,70,.3)}
.dem .op{background:var(--dmo);box-shadow:inset 0 1.5px 2px light-dark(rgba(90,70,30,.28),rgba(0,0,0,.6))}
.dem .cell svg{width:82%;height:82%;pointer-events:none}
.dem .boom{background:radial-gradient(circle,#ffe08a,#ff7a2b 45%,#c21f14);color:#26100c}
.dem .mine{color:light-dark(#1d2633,#0d1219)}
.dem .wrong>svg:first-child{opacity:.45}
.dem .wrong .x{position:absolute;left:9%;top:9%}
.dem b{font-weight:inherit;pointer-events:none}
.dem .n1{color:light-dark(#1f5fd1,#82b1ff)}.dem .n2{color:light-dark(#22702b,#74d17d)}.dem .n3{color:light-dark(#c62828,#ff7b72)}.dem .n4{color:light-dark(#4527a0,#b9a2ff)}
.dem .n5{color:light-dark(#8a4b00,#f2a65a)}.dem .n6{color:light-dark(#00695e,#5fd3c4)}.dem .n7{color:light-dark(#37474f,#d3dbe0)}.dem .n8{color:light-dark(#5c5c5c,#a8a8a8)}`);
  },
  gen:d=>{const [w,h,M]=SZ[d];return{w,h,M}},
  init:p=>({st:{mines:null,c:new Array(p.w*p.h).fill(0),boom:-1},fm:false}),
  render,
  fit(S,W,H){
    const {w,h}=S.p,gap=w>=12?1:2;
    const cs=Math.max(14,Math.min(46,Math.floor(Math.min((W-gap*(w-1))/w,(H-gap*(h-1))/h))));
    CT.cs=cs;CT.board.style.cssText=`--w:${w};--cs:${cs}px;--gap:${gap}px`;
  },
  tools:(S,{undo,hint})=>`<div class="trow">${CT.gb('flag','u-flag','Drapeau',!!S.fm)}${undo}${hint}</div>`,
  act(S,x){if(x==='flag'){S.fm=!S.fm;CT.tools();CT.save()}},
  down(S,e){
    const t=CT.cellAt(e);if(!t)return;
    CT.capture(e);clearPress();
    const c=+t.dataset.i,pr={c,x:e.clientX,y:e.clientY,long:false,t:0};
    pr.t=setTimeout(()=>{
      if(press!==pr)return;
      pr.long=true;
      if(CT.S!==S||S.done||CT.busy)return;
      if(S.st.c[c]!==1)toggleFlag(S,c);
    },LONG);
    press=pr;
  },
  move(S,e){if(press&&!press.long&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)clearPress()},
  up(S,e,cancel){
    const pr=press;if(!pr)return;
    clearTimeout(pr.t);press=null;
    if(cancel||pr.long)return;
    tap(S,pr.c);
  },
  explain,
  result(S){
    const st=S.st;
    if(st.boom>=0)return 'lose';
    if(!st.mines)return null;
    let open=0;for(const v of st.c)if(v===1)open++;
    return open===S.p.w*S.p.h-st.mines.length?'win':null;
  },
  finish(S,res){if(res==='win'&&S.st.mines)for(const x of S.st.mines)S.st.c[x]=2},
  loseText:()=>'Une mine a sauté. Les mines restantes sont révélées, les drapeaux mal placés sont barrés.'
};
(window.CTQ=window.CTQ||[]).push(['demineur',spec]);
})();
