/* Casse-tête : Nonogramme (picross). Jeu à marques : S.m 1 = case noircie, 2 = croix ; p.sol 0/1.
   Génération : image aléatoire lissée, acceptée si un solveur ligne par ligne la résout entièrement
   (donc solution unique, sans essai-erreur) ; sinon on retouche une case indécise et on recommence. */
(()=>{
let CT,ready=false,LW=40,TH=40;
const range=n=>Array.from({length:n},(_,i)=>i);
const pic=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;
const SZ={facile:5,moyen:8,difficile:10,expert:12};
const lvl=S=>CT.LL(spec,S.diff);
const sum=a=>a.reduce((x,y)=>x+y,0);

/* suites de cases pleines d'une ligne (tableau de booléens) */
function runs(a){const o=[];let k=0;for(const x of a){if(x)k++;else if(k){o.push(k);k=0}}if(k)o.push(k);return o}
const LC={};
function lines(n){
  if(LC[n])return LC[n];
  return LC[n]=[...range(n).map(r=>range(n).map(k=>r*n+k)),...range(n).map(k=>range(n).map(r=>r*n+k))];
}
function cluesOf(n,sol){
  const L=lines(n),cl=L.map(cells=>runs(cells.map(c=>sol[c]===1)));
  return{rows:cl.slice(0,n),cols:cl.slice(n)};
}

/* Une ligne : v (0 inconnu, 1 plein, 2 vide) mis à jour sur place pour cells.
   F[i][j] : les i premières cases portent exactement les j premières suites (case i-1 vide ou i = 0).
   B[i][j] : les cases à partir de i portent les suites j et suivantes.
   Renvoie false si la ligne est impossible, sinon le nombre de cases déduites. */
function solveLine(v,cells,clue){
  const L=cells.length,k=clue.length,W=k+1;
  const val=new Int8Array(L);for(let i=0;i<L;i++)val[i]=v[cells[i]];
  const emp=new Int32Array(L+1);for(let i=0;i<L;i++)emp[i+1]=emp[i]+(val[i]===2?1:0);
  const fits=(s,len)=>s+len<=L&&emp[s+len]-emp[s]===0;
  const F=new Uint8Array((L+1)*W),B=new Uint8Array((L+1)*W);
  F[0]=1;
  for(let i=0;i<=L;i++)for(let j=0;j<=k;j++){
    if(!F[i*W+j])continue;
    if(i<L&&val[i]!==1)F[(i+1)*W+j]=1;
    if(j<k){
      const len=clue[j];
      if(fits(i,len)){
        if(i+len===L)F[L*W+j+1]=1;
        else if(val[i+len]!==1)F[(i+len+1)*W+j+1]=1;
      }
    }
  }
  if(!F[L*W+k])return false;
  B[L*W+k]=1;
  for(let i=L-1;i>=0;i--)for(let j=k;j>=0;j--){
    let ok=0;
    if(val[i]!==1&&B[(i+1)*W+j])ok=1;
    if(!ok&&j<k){
      const len=clue[j];
      if(fits(i,len)){
        if(i+len===L){if(B[L*W+j+1])ok=1}
        else if(val[i+len]!==1&&B[(i+len+1)*W+j+1])ok=1;
      }
    }
    B[i*W+j]=ok;
  }
  const canE=new Uint8Array(L),diff=new Int32Array(L+1);
  for(let i=0;i<L;i++){
    if(val[i]===1)continue;
    for(let j=0;j<=k;j++)if(F[i*W+j]&&B[(i+1)*W+j]){canE[i]=1;break}
  }
  for(let j=0;j<k;j++){
    const len=clue[j];
    for(let s=0;s+len<=L;s++){
      if(!F[s*W+j]||!fits(s,len))continue;
      let ok;
      if(s+len===L)ok=B[L*W+j+1];
      else ok=val[s+len]!==1&&B[(s+len+1)*W+j+1];
      if(ok){diff[s]++;diff[s+len]--;if(s+len<L)canE[s+len]=1} /* la case de séparation après le bloc est vide */
    }
  }
  let ch=0,acc=0;
  for(let i=0;i<L;i++){
    acc+=diff[i];
    const f=acc>0,e=canE[i]===1;
    if(!f&&!e)return false;
    if(val[i]===0){
      if(f&&!e){v[cells[i]]=1;ch++}
      else if(!f&&e){v[cells[i]]=2;ch++}
    }
  }
  return ch;
}
/* résolution ligne par ligne jusqu'au point fixe : {ok, v} (ok = tout est déduit) */
function lineSolve(n,rows,cols){
  const N=n*n,v=new Int8Array(N),L=lines(n),clues=[...rows,...cols];
  for(let pass=0;pass<400;pass++){
    let ch=0;
    for(let i=0;i<2*n;i++){
      const r=solveLine(v,L[i],clues[i]);
      if(r===false)return{ok:false,v};
      ch+=r;
    }
    if(!ch)break;
  }
  for(let c=0;c<N;c++)if(!v[c])return{ok:false,v};
  return{ok:true,v};
}
/* image aléatoire, lissée par vote majoritaire (taches plutôt que bruit) */
function randGrid(n){
  const N=n*n,p0=n<=5?.6:.55;
  let g=range(N).map(()=>Math.random()<p0?1:0);
  if(n>5){
    const A=CT.nb(n).a;
    g=g.map((x,c)=>{let s=x,t=1;for(const y of A[c]){s+=g[y];t++}return 2*s>t?1:2*s<t?0:x});
  }
  return g;
}
function genNono(d){
  const n=SZ[d],N=n*n,t0=Date.now(),late=()=>Date.now()-t0>2500;
  let fallback=null;
  for(let at=0;at<5000&&!late();at++){
    let sol=randGrid(n);
    const dens=sum(sol)/N;
    if(dens<.4||dens>.72)continue;
    for(let fix=0;fix<15&&!late();fix++){
      const {rows,cols}=cluesOf(n,sol);
      const r=lineSolve(n,rows,cols);
      if(r.ok)return{n,sol:sol.slice(),rows,cols,uniq:true};
      if(!fallback)fallback={n,sol:sol.slice(),rows,cols,uniq:false};
      const und=range(N).filter(c=>!r.v[c]);
      if(!und.length)break;
      const c=und[Math.random()*und.length|0];
      sol=sol.slice();sol[c]=sol[c]?0:1;
    }
  }
  return fallback;
}

/* ---------- état et rendu ---------- */
function lineSt(m,cells,clue){
  const r=runs(cells.map(c=>m[c]===1));
  if(r.length===clue.length&&r.every((x,i)=>x===clue[i]))return'done';
  const mx=clue.length?Math.max(...clue):0;
  if(sum(r)>sum(clue)||r.some(x=>x>mx))return'bad';
  return'';
}
function gridSvg(n,cs){
  const W=n*cs;let thin='',thick='';
  for(let i=1;i<n;i++){const p=`M${i*cs} 0V${W}M0 ${i*cs}H${W}`;if(i%5)thin+=p;else thick+=p}
  return `<svg class="ngl" viewBox="0 0 ${W} ${W}" style="left:${LW}px;top:${TH}px;width:${W}px;height:${W}px" aria-hidden="true">`+
    (thin?`<path d="${thin}" stroke="var(--ngl)" stroke-width="1" fill="none"/>`:'')+
    (thick?`<path d="${thick}" stroke="var(--rline)" stroke-width="1.7" fill="none"/>`:'')+
    `<rect x=".75" y=".75" width="${W-1.5}" height="${W-1.5}" stroke="var(--rline)" stroke-width="1.5" fill="none"/></svg>`;
}
const clueHtml=cl=>(cl.length?cl:[0]).map(x=>`<span>${x}</span>`).join('');
function renderNono(S){
  const {n,rows,cols,sol}=S.p,m=S.m,L=lines(n);
  let h='<div class="nc0"></div>';
  for(let k=0;k<n;k++)h+=`<div class="ncl ${lineSt(m,L[n+k],cols[k])}${k%2?' alt':''}" data-col="${k}" aria-label="Colonne ${k+1}">${clueHtml(cols[k])}</div>`;
  for(let r=0;r<n;r++){
    h+=`<div class="nrw ${lineSt(m,L[r],rows[r])}${r%2?' alt':''}" data-row="${r}" aria-label="Ligne ${r+1}">${clueHtml(rows[r])}</div>`;
    for(let k=0;k<n;k++){
      const c=r*n+k;let cl='cell',inner='';
      if(m[c]===1)cl+=' on';
      else if(m[c]===2){cl+=' x';inner=pic('nono-x')}
      if(c===CT.flash)cl+=' flash';
      h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
    }
  }
  h+=gridSvg(n,CT.cs);
  CT.board.className='nono'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${lvl(S)} · ${m.filter(v=>v===1).length}/${sum(sol)} cases noircies`);
}
function fitNono(S,W,H){
  const {n,rows,cols}=S.p,kr=Math.max(1,...rows.map(x=>x.length)),kc=Math.max(1,...cols.map(x=>x.length));
  const wide=[...rows,...cols].some(x=>x.some(v=>v>9));
  let cs=64,f=9,u=9,lw=0,th=0;
  for(;cs>=12;cs--){
    f=Math.max(9,Math.min(17,Math.round(cs*.5)));
    u=Math.round(f*(wide?1.2:.9));
    lw=kr*u+6;th=kc*Math.round(f*1.12)+6;
    if(lw+n*cs<=W&&th+n*cs<=H)break;
  }
  cs=Math.max(12,cs);
  LW=lw;TH=th;CT.cs=cs;
  CT.board.style.cssText=`--n:${n};--cs:${cs}px;--lw:${lw}px;--th:${th}px;--cf:${f}px;--cu:${u}px`;
}
function wonNono(S){
  const {n,rows,cols}=S.p,L=lines(n),cl=[...rows,...cols];
  return L.every((cells,i)=>lineSt(S.m,cells,cl[i])==='done');
}

/* ---------- aide graduée ----------
   Erreurs (si la solution est unique), puis, sur l'état du joueur, la ligne qui apprend quelque chose avec
   l'explication la plus simple : ligne déjà complète (croix), blocs qui remplissent toute la ligne,
   chevauchement d'un long bloc, puis déduction générale du solveur ligne par ligne. */
const putMarks=(fill,blank)=>S=>{
  const g=[];
  for(const c of fill)if(S.m[c]!==1){g.push([c,S.m[c]]);S.m[c]=1}
  for(const c of blank)if(S.m[c]!==2){g.push([c,S.m[c]]);S.m[c]=2}
  if(!g.length)return -1;
  CT.pushHist(g);return g[0][0];
};
function nonoExplain(S){
  const {n,sol,rows,cols}=S.p,m=S.m,N=n*n,L=lines(n),clues=[...rows,...cols];
  if(S.p.uniq!==false){
    const wrong=range(N).filter(c=>(m[c]===1&&!sol[c])||(m[c]===2&&sol[c]));
    if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.markPut(S,c));
  }
  const v=Int8Array.from(m.map(x=>x===1?1:x===2?2:0));
  let best=null;
  const better=(a,b)=>{
    if(!b)return true;
    if(a.type!==b.type)return a.type<b.type;
    return a.fill.length+a.blank.length>b.fill.length+b.blank.length;
  };
  for(let i=0;i<2*n;i++){
    const cells=L[i],clue=clues[i],len=cells.length,unk=cells.filter(c=>!v[c]);
    if(!unk.length)continue;
    const k=clue.length,tot=sum(clue)+Math.max(0,k-1),r=runs(cells.map(c=>v[c]===1));
    let cand=null;
    if(r.length===k&&r.every((x,j)=>x===clue[j]))cand={type:0,i,fill:[],blank:unk};
    else if(k&&tot===len){
      const pat=[];clue.forEach((x,j)=>{for(let q=0;q<x;q++)pat.push(1);if(j<k-1)pat.push(0)});
      cand={type:1,i,fill:unk.filter(c=>pat[cells.indexOf(c)]===1),blank:unk.filter(c=>pat[cells.indexOf(c)]===0)};
    }else{
      const slack=len-tot,ov=[],blocks=[];let pos=0;
      for(let j=0;j<k;j++){
        const bl=clue[j];
        if(bl>slack){
          const nw=[];for(let q=pos+slack;q<pos+bl;q++)if(!v[cells[q]])nw.push(cells[q]);
          if(nw.length){ov.push(...nw);blocks.push({len:bl,pos,slack})}
        }
        pos+=bl+1;
      }
      if(ov.length)cand={type:2,i,fill:ov,blank:[],blocks};
      else{
        const w=v.slice(),res=solveLine(w,cells,clue);
        if(res===false)cand={type:-1,i,fill:[],blank:[]};
        else if(res>0)cand={type:3,i,fill:unk.filter(c=>w[c]===1),blank:unk.filter(c=>w[c]===2)};
      }
    }
    if(cand&&better(cand,best))best=cand;
  }
  if(best){
    const i=best.i,row=i<n,idx=row?i:i-n,cells=L[i],clue=clues[i];
    const name=`la <b>${row?'ligne':'colonne'} ${idx+1}</b>`,Name=name.charAt(0).toUpperCase()+name.slice(1);
    const sel=row?`[data-row="${idx}"]`:`[data-col="${idx}"]`,word=row?'ligne':'colonne';
    const ct=clue.length?clue.join(' '):'0',targets=[...best.fill,...best.blank];
    const apply=putMarks(best.fill,best.blank);
    if(best.type===-1)return{steps:[
      {text:`${Name} ne peut plus être juste : ses cases noires et ses croix ne permettent plus de placer les blocs ${ct}.`,zone:cells,selZone:sel}
    ]};
    if(best.type===0)return{steps:[
      {text:clue.length?`${Name} a déjà tous ses blocs (${ct}).`:`${Name} porte un <b>0</b> : elle ne contient aucune case noire.`,zone:cells,selZone:sel},
      {text:`Ses cases restantes sont donc blanches : marquez-les d’une croix (toucher les nombres de la ${word} le fait d’un coup).`,zone:cells,focus:best.blank,selZone:sel}
    ],apply,label:'Poser les croix'};
    if(best.type===1)return{steps:[
      {text:`Regardez ${name} : additionnez ses blocs (${ct}) et les cases blanches obligatoires entre eux.`,zone:cells,selZone:sel},
      {text:`${sum(clue)} cases noires + ${clue.length-1} séparation${clue.length>2?'s':''} = ${cells.length} : les blocs prennent toute la ${word}, il n’y a qu’une façon de les placer.`,zone:cells,focus:targets,selZone:sel}
    ],apply};
    if(best.type===2){
      const b=best.blocks[0],a0=b.pos+1,b0=b.pos+b.len,a1=a0+b.slack,b1=b0+b.slack;
      const [deb,fin]=row?['tout à gauche','tout à droite']:['tout en haut','tout en bas'];
      return{steps:[
        {text:`Dans ${name}, un bloc est si long qu’il recouvre forcément certaines cases, où qu’on le place.`,zone:cells,selZone:sel},
        {text:`Le bloc de <b>${b.len}</b> : poussé ${deb}, il occupe les cases ${a0} à ${b0} ; poussé ${fin}, les cases ${a1} à ${b1}. Les cases ${a1} à ${b0} sont noires dans les deux cas${best.blocks.length>1?' (même raisonnement pour un autre bloc de la '+word+')':''}.`,zone:cells,focus:best.fill,selZone:sel}
      ],apply,label:'Noircir ces cases'};
    }
    return{steps:[
      {text:`${Name} permet une déduction, en tenant compte des cases déjà noircies et des croix.`,zone:cells,selZone:sel},
      {text:`Essayez de placer les blocs ${ct} de toutes les façons compatibles avec ce qui est déjà marqué : les cases cerclées sont ${best.fill.length&&best.blank.length?'noires (ou blanches) dans toutes ces façons':best.fill.length?'noires dans toutes ces façons':'blanches dans toutes ces façons'}.`,zone:cells,focus:targets,selZone:sel}
    ],apply};
  }
  const left=range(N).filter(c=>(sol[c]&&m[c]!==1)||(!sol[c]&&m[c]===0));
  if(!left.length)return null;
  const c=left.find(x=>sol[x])??left[0];
  return{steps:[
    {text:'Pas de déduction sur une seule ligne : croisez les nombres d’une ligne et d’une colonne.'},
    {text:`Cette case est ${sol[c]?'noire':'blanche'} dans la solution.`,focus:[c]}
  ],apply:S=>CT.markPut(S,c)};
}

const spec={
  name:'Nonogramme',alias:'Picross',fam:'grilles',ord:7,pal:'slate',kind:'mark',
  pens:[['nono-fill','Noircir'],['nono-x','Croix']],
  rule:'Noircissez les cases pour retrouver l’image : les nombres donnent, dans l’ordre, les longueurs des suites de cases noires.',
  rules:`<ul><li>Les nombres à gauche d’une ligne, ou au-dessus d’une colonne, donnent dans l’ordre la longueur de chaque suite de cases noires.</li><li>Deux suites d’une même ligne sont séparées par au moins une case blanche.</li><li>Un 0 signale une ligne ou une colonne entièrement blanche.</li><li>La grille se résout par la seule logique, sans deviner.</li></ul><p>Outil Croix : marquez les cases sûrement blanches. Glissez le doigt pour traiter plusieurs cases d’un coup. Touchez les nombres d’une ligne ou d’une colonne pour en couvrir de croix les cases vides (une seconde fois pour les retirer). Les nombres d’une ligne exacte pâlissent ; ils passent en rouge quand la ligne a trop de cases noires.</p>`,
  vignette:`<defs><linearGradient id="v-nonogramme-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5f7fa8"/><stop offset="1" stop-color="#24344c"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-nonogramme-b)"/><rect x="12" y="13.5" width="72" height="72" rx="7" fill="#0b1420" fill-opacity=".28"/><rect x="12" y="11" width="72" height="72" rx="7" fill="#f4f8fc"/><rect x="16.6" y="19" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="24.5" y="19" width="7.2" height="7.2" rx="1.3" fill="#ff7a86"/><rect x="32.4" y="19" width="7.2" height="7.2" rx="1.3" fill="#ff7a86"/><rect x="40.3" y="19" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="48.2" y="19" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="56.1" y="19" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="64" y="19" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="71.9" y="19" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="16.6" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#ff7a86"/><rect x="24.5" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#ff7a86"/><rect x="32.4" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#ff7a86"/><rect x="40.3" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#ff7a86"/><rect x="48.2" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="56.1" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="64" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="71.9" y="26.9" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="16.6" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="24.5" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="32.4" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="40.3" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="48.2" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="56.1" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="64" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="71.9" y="34.8" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="16.6" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="24.5" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="32.4" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="40.3" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="48.2" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="56.1" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="64" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="71.9" y="42.7" width="7.2" height="7.2" rx="1.3" fill="#e8465a"/><rect x="16.6" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="24.5" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="32.4" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="40.3" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="48.2" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="56.1" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="64" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="71.9" y="50.6" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="16.6" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="24.5" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="32.4" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="40.3" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="48.2" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="56.1" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="64" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="71.9" y="58.5" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="16.6" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="24.5" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="32.4" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="40.3" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="48.2" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#c22b45"/><rect x="56.1" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="64" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/><rect x="71.9" y="66.4" width="7.2" height="7.2" rx="1.3" fill="#dbe5f0"/>`,
  glyph:`<g fill="#fff"><rect x="15" y="9" width="5.2" height="5.2" rx="1.2" fill-opacity=".9"/><rect x="27" y="9" width="5.2" height="5.2" rx="1.2" fill-opacity=".9"/>`+
    `<rect x="9" y="15" width="5.2" height="5.2" rx="1.2"/><rect x="15" y="15" width="5.2" height="5.2" rx="1.2"/><rect x="21" y="15" width="5.2" height="5.2" rx="1.2"/><rect x="27" y="15" width="5.2" height="5.2" rx="1.2"/><rect x="33" y="15" width="5.2" height="5.2" rx="1.2"/>`+
    `<rect x="9" y="21" width="5.2" height="5.2" rx="1.2"/><rect x="15" y="21" width="5.2" height="5.2" rx="1.2"/><rect x="21" y="21" width="5.2" height="5.2" rx="1.2"/><rect x="27" y="21" width="5.2" height="5.2" rx="1.2"/><rect x="33" y="21" width="5.2" height="5.2" rx="1.2"/>`+
    `<rect x="15" y="27" width="5.2" height="5.2" rx="1.2"/><rect x="21" y="27" width="5.2" height="5.2" rx="1.2"/><rect x="27" y="27" width="5.2" height="5.2" rx="1.2"/>`+
    `<rect x="21" y="33" width="5.2" height="5.2" rx="1.2"/></g>`+
    `<g fill="#fff" fill-opacity=".28"><rect x="21" y="9" width="5.2" height="5.2" rx="1.2"/><rect x="9" y="27" width="5.2" height="5.2" rx="1.2"/><rect x="33" y="27" width="5.2" height="5.2" rx="1.2"/><rect x="15" y="33" width="5.2" height="5.2" rx="1.2"/><rect x="27" y="33" width="5.2" height="5.2" rx="1.2"/><rect x="9" y="9" width="5.2" height="5.2" rx="1.2"/><rect x="33" y="9" width="5.2" height="5.2" rx="1.2"/><rect x="9" y="33" width="5.2" height="5.2" rx="1.2"/><rect x="33" y="33" width="5.2" height="5.2" rx="1.2"/></g>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){
    CT=ct;if(ready)return;ready=true;
    ct.sprite(`<symbol id="nono-fill" viewBox="0 0 24 24"><rect x="4.5" y="4.5" width="15" height="15" rx="3" fill="currentColor"/></symbol>
<symbol id="nono-x" viewBox="0 0 24 24"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></symbol>`);
    ct.css(`.nono{--ngl:light-dark(#b9c6d8,#33445b);--nfill:light-dark(#24384f,#d9e7f8);--frc:light-dark(#6e8bb0,#3a4d66);--fre:light-dark(#41597a,#1c2838);display:grid;grid-template-columns:var(--lw) repeat(var(--n),var(--cs));grid-template-rows:var(--th) repeat(var(--n),var(--cs))}
.nono::before{top:calc(var(--th) - 7px);left:calc(var(--lw) - 7px)}
.nono .cell{background:light-dark(#fdfefe,#1c2735);display:grid;place-items:center}
.nono .cell.on{background:linear-gradient(150deg,light-dark(#48658a,#f3f8ff),var(--nfill) 60%);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -1.5px 0 rgba(0,0,0,.25),inset 0 0 0 .5px rgba(0,0,0,.12)}
.nono .cell.x{color:light-dark(#8fa2bb,#5d7491);background:light-dark(#eaf0f7,#172130)}
.nono .cell svg{width:52%;height:52%;pointer-events:none}
.nono .nrw,.nono .ncl{font:600 var(--cf)/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--ink);display:flex}
.nono .nrw{justify-content:flex-end;align-items:center;padding-right:9px;border-radius:7px 0 0 7px}
.nono .nrw span{width:var(--cu);text-align:center}
.nono .ncl{flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:9px;border-radius:7px 7px 0 0}
.nono .ncl span{height:calc(var(--cf)*1.12);display:grid;place-items:center}
.nono .alt{background:light-dark(rgba(255,255,255,.42),rgba(255,255,255,.07))}
.nono .done{opacity:.4}
.nono .bad{color:light-dark(#b3261c,#ff8c82)}
.nono .ngl{position:absolute;pointer-events:none}`);
  },
  gen:genNono,render:renderNono,fit:fitNono,won:wonNono,explain:nonoExplain,
  finish:S=>{S.m=S.m.map(v=>v===1?1:2)}
};
(window.CTQ=window.CTQ||[]).push(['nonogramme',spec]);
})();
