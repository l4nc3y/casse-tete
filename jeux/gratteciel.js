/* Casse-tête : Gratte-ciel (immeubles visibles). Jeu à chiffres, rendu et mise en page propres.
   Lignes numérotées 0..n-1, colonnes n..2n-1. p.a[L] : immeubles vus depuis la gauche ou le haut de la ligne L,
   p.b[L] : depuis la droite ou le bas (0 : pas de nombre). p.lim : nombre de rangements d'une ligne que l'on accepte d'énumérer.
   Le même modèle (gcModel) choisit les grilles et rédige l'aide. */
(()=>{
let CT,ready=false;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const pop=m=>{let k=0;while(m){m&=m-1;k++}return k};
const one=m=>!!m&&!(m&(m-1));
const full=n=>(1<<(n+1))-2;
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a[a.length-1];
const digs=m=>lst(CT.cdBits(m));
const SZ={facile:4,moyen:5,difficile:6,expert:7};
/* rang des techniques admises, rang réellement demandé, éliminations d'affilée au plus, rangements d'une ligne au plus, part de nombres gardés au bord */
const RG={facile:[2,1,2,8,.8],moyen:[2,2,3,8,.6],difficile:[3,2,4,24,.4],expert:[4,3,6,80,0]};

const lineOf=(n,L)=>L<n?range(n).map(j=>L*n+j):range(n).map(j=>j*n+L-n);
const lineNm=(n,L)=>L<n?`la <b>ligne ${L+1}</b>`:`la <b>colonne ${L-n+1}</b>`;
const seenBy=h=>{let m=0,k=0;for(const x of h)if(x>m){m=x;k++}return k};
/* nombres au bord : cases rangées depuis le bord d'où l'on regarde */
function sidesOf(p){
  const {n,a,b}=p,o=[];
  for(let L=0;L<2*n;L++){
    const c=lineOf(n,L);
    if(a[L])o.push({id:'a'+L,L,k:a[L],c,from:L<n?'la gauche':'le haut'});
    if(b[L])o.push({id:'b'+L,L,k:b[L],c:c.slice().reverse(),from:L<n?'la droite':'le bas'});
  }
  return o;
}
const PC={};
function peersOf(n){
  if(PC[n])return PC[n];
  return PC[n]=range(n*n).map(c=>{const r=c/n|0,k=c%n,o=[];for(let j=0;j<n;j++){if(j!==k)o.push(r*n+j);if(j!==r)o.push(j*n+k)}return o});
}

/* ---------- déductions ---------- */
/* rangements d'une ligne compatibles avec les chiffres possibles mk et les nombres a et b : {k, u : chiffres utilisés par case, ex : exemples},
   null s'il y en a plus de lim. Résultats gardés en mémoire : les mêmes lignes reviennent sans cesse pendant la préparation. */
let MEMO=new Map(),memoN=0;
function ways(n,a,b,mk,lim){
  let key=0;for(let i=0;i<n;i++)key=key*128+(mk[i]>>1);
  const t=((n*8+a)*8+b)*1024+lim;
  let M=MEMO.get(t);if(!M)MEMO.set(t,M=new Map());
  const old=M.get(key);if(old!==undefined)return old;
  const cur=new Array(n).fill(0),u=new Array(n).fill(0),ex=[];let k=0;
  const rec=(i,used,mx,vis)=>{
    if(i===n){
      if(b){let m=0,q=0;for(let j=n-1;j>=0;j--)if(cur[j]>m){m=cur[j];q++}if(q!==b)return true}
      if(++k>lim)return false;
      for(let j=0;j<n;j++)u[j]|=1<<cur[j];
      if(ex.length<4)ex.push(cur.slice());
      return true;
    }
    for(let m=mk[i]&~used;m;m&=m-1){
      const d=31-Math.clz32(m&-m),v=d>mx?vis+1:vis,top=d>mx?d:mx;
      if(a&&(top===n?v!==a:v>=a))continue;
      cur[i]=d;if(!rec(i+1,used|(1<<d),top,v))return false;
    }
    return true;
  };
  rec(0,0,0,0);
  const r=k>lim?null:{k,u,ex};
  if(++memoN>30000){MEMO=new Map();memoN=0;MEMO.set(t,M=new Map())}
  M.set(key,r);
  return r;
}
/* modèle de déduction (CT.cdRun) : lignes, colonnes, règles du bord, rangements d'une ligne */
function gcModel(p){
  const {n,a,b,lim}=p,F=full(n),side=sidesOf(p);
  const units=range(2*n).map(L=>({c:lineOf(n,L),d:F,k:L<n?'r':'c',nm:lineNm(n,L)}));
  const lines=(cand,done,max,t)=>{
    for(let L=0;L<2*n;L++){
      if(!a[L]&&!b[L])continue;
      const cs=units[L].c;if(cs.every(c=>done[c]))continue;
      const w=ways(n,a[L],b[L],cs.map(c=>cand[c]),lim);if(!w||w.k>max)continue;
      const rem=[];cs.forEach((c,i)=>{const m=cand[c]&~w.u[i];if(m&&!done[c])rem.push([c,m])});
      if(rem.length)return{t,kind:'ligne',L,w,P:cs,rem,need:cs.map(c=>[c,~cand[c]])};
    }
    return null;
  };
  return{N:n*n,units,peers:peersOf(n),init:new Array(n*n).fill(F),
    extra(cand,done,tier){
      if(tier===3)return lines(cand,done,lim,3);
      for(const s of side){
        const rem=[];
        s.c.forEach((c,i)=>{
          if(done[c])return;
          const ok=s.k===1?(i?F&~(1<<n):1<<n):s.k===n?1<<(i+1):full(Math.min(n,n-s.k+1+i)),m=cand[c]&~ok;
          if(m)rem.push([c,m]);
        });
        if(rem.length)return{t:2,kind:s.k===1?'un':s.k===n?'tous':'bord',s,P:s.c,rem,need:[]};
      }
      return lines(cand,done,Math.min(8,lim),2);
    },
    say(e){
      const cl=e.rem.map(x=>x[0]);
      if(e.kind==='ligne'){
        const L=e.L,vu=[];
        if(a[L])vu.push(`${a[L]} depuis ${L<n?'la gauche':'le haut'}`);
        if(b[L])vu.push(`${b[L]} depuis ${L<n?'la droite':'le bas'}`);
        const list=e.w.k&&e.w.k<=4?` : ${e.w.ex.map(x=>`<b>${x.join(' ')}</b>`).join(' ; ')}`:'';
        return{text:`Dans ${lineNm(n,L)}, on voit ${vu.join(' et ')}. Compte tenu des chiffres encore possibles, il reste ${e.w.k>1?`${e.w.k} façons`:'une seule façon'} de ranger les immeubles${list}. Barrez ce qu’aucune n’utilise${e.rem.length<4?` : ${e.rem.map(([c,m])=>`${digs(m)} en ${CT.cellName({p},c)}`).join(' ; ')}`:' dans les cases cerclées'}.`,
          zone:e.P,focus:cl,selFocus:`[data-g="a${L}"],[data-g="b${L}"]`};
      }
      const s=e.s,ou=`Depuis ${s.from}, dans ${lineNm(n,s.L)}`,sel=`[data-g="${s.id}"]`;
      if(e.kind==='un')return{text:`${ou}, on ne voit qu’un immeuble. Le plus haut, <b>${n}</b>, est donc tout au bord et cache les autres. Barrez les autres chiffres de cette case, et le ${n} plus loin.`,zone:s.c,focus:cl,selFocus:sel};
      if(e.kind==='tous')return{text:`${ou}, on voit les ${n} immeubles : aucun n’en cache un autre. Ils montent donc de 1 à ${n} à partir du bord.`,zone:s.c,focus:cl,selFocus:sel};
      return{text:`${ou}, on voit ${s.k} immeubles : il faut garder de quoi monter. La case du bord vaut au plus ${n-s.k+1}${s.k>2?`, la suivante au plus ${n-s.k+2}, et ainsi de suite`:''}. Barrez ce qui dépasse dans ${cl.length>1?'les cases cerclées':'la case cerclée'}.`,zone:s.c,focus:cl,selFocus:sel};
    }};
}

/* ---------- préparation ---------- */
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
function gen(d){
  const n=SZ[d],N=n*n,[max,min,cap,lim,part]=RG[d],t0=Date.now(),el=()=>Date.now()-t0;let best=null,bt=-1;
  for(let at=0;at<60;at++){
    const sol=latin(n),giv=new Array(N).fill(0),a=[],b=[];
    for(let L=0;L<2*n;L++){const h=lineOf(n,L).map(c=>sol[c]);a.push(seenBy(h));b.push(seenBy(h.reverse()))}
    const p={n,sol,giv,a,b,lim},run=()=>CT.cdRun(gcModel(p),giv,max);
    /* tous les nombres d'abord ; si les déductions bloquent, on donne une case de plus */
    let r=run();
    for(let it=0;it<N&&!r.ok;it++){
      const pool=range(N).filter(c=>!r.st.done[c]);if(!pool.length)break;
      const c=pool[Math.random()*pool.length|0];giv[c]=sol[c];r=run();
    }
    if(!r.ok)continue;
    let t=r.t;
    for(const c of shuffle(range(N).filter(c=>giv[c]))){
      if(el()>1600)break;
      giv[c]=0;const q=run();if(q.ok)t=q.t;else giv[c]=sol[c];
    }
    /* retrait des nombres du bord tant que les déductions suffisent */
    let left=4*n;const keep=Math.ceil(part*4*n);
    for(const [A,L] of shuffle([...range(2*n).map(L=>[a,L]),...range(2*n).map(L=>[b,L])])){
      if(left<=keep||el()>2000)break;
      const v=A[L];A[L]=0;const q=run();
      if(q.ok){t=q.t;left--}else A[L]=v;
    }
    if(t>bt){
      for(let w;(w=CT.cdHeavy(gcModel(p),giv,max,el()>2300?99:cap));)giv[w.c]=sol[w.c];
      t=run().t;
      if(t>bt){bt=t;best=p}
    }
    if(bt>=min||el()>1700)break;
  }
  return best;
}

/* ---------- aide graduée ---------- */
/* case qui se remplit d'un coup d'œil : la réponse n'arrive qu'à la dernière étape */
function direct(S,M){
  const vals=CT.digVals(S),N=M.N,n=S.p.n;
  const cand=range(N).map(c=>{if(vals[c])return 0;let m=M.init[c];for(const x of M.peers[c])if(vals[x])m&=~(1<<vals[x]);return m});
  for(const u of M.units)for(const d of CT.cdBits(u.d)){
    if(u.c.some(c=>vals[c]===d))continue;
    const pl=u.c.filter(c=>cand[c]&(1<<d));if(pl.length!==1)continue;
    const c=pl[0],oth=u.c.filter(x=>x!==c&&!vals[x]),see=range(N).filter(x=>vals[x]===d&&oth.some(e=>M.peers[e].includes(x)));
    return{steps:[
      {text:`Dans ${u.nm}, un chiffre n’a plus qu’une place possible. Lequel ?`,zone:u.c},
      {text:oth.length?`C’est le <b>${d}</b> : ${see.length>1?`les ${d} cerclés l’interdisent`:`le ${d} cerclé l’interdit`} aux autres cases vides.`:`C’est le <b>${d}</b> : il ne manque plus que lui.`,zone:u.c,focus:see},
      {text:`Il ne reste que cette case pour le ${d}.`,zone:u.c,focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  for(let c=0;c<N;c++){
    if(!one(cand[c]))continue;
    const r=c/n|0,d=31-Math.clz32(cand[c]);
    return{steps:[
      {text:`Une case de la <b>ligne ${r+1}</b> n’a plus qu’un chiffre possible.`,zone:CT.rowCells(S,r)},
      {text:`Cette case : sa ligne et sa colonne contiennent déjà ${digs(M.init[c]&~cand[c])}. Que reste-t-il ?`,zone:M.peers[c],focus:[c]}
    ],apply:S=>CT.digitPut(S,c,d)};
  }
  return null;
}
function explain(S){
  const {n,sol,giv}=S.p,N=n*n,vals=CT.digVals(S);
  const wrong=range(N).filter(c=>!giv[c]&&S.m[c]&&S.m[c]!==sol[c]);
  if(wrong.length)return CT.wrongHint(S,wrong,(S,c)=>CT.digitPut(S,c));
  const M=gcModel(S.p),x=direct(S,M)||CT.cdExplain(S,M);if(x)return x;
  /* dernier recours : la case la plus contrainte */
  let best=-1,bm=0;
  for(let c=0;c<N;c++){
    if(vals[c])continue;
    let m=full(n);for(const y of M.peers[c])if(vals[y])m&=~(1<<vals[y]);
    if(best<0||pop(m)<pop(bm)){best=c;bm=m}
  }
  if(best<0)return null;
  const row=CT.rowCells(S,best/n|0);
  return{steps:[
    {text:`Pas de déduction simple ici. Notez les hauteurs possibles de la <b>ligne ${(best/n|0)+1}</b> (mode Notes), puis comparez-les aux nombres du bord.`,zone:row},
    {text:`Commencez par cette case : sa ligne et sa colonne lui laissent ${digs(bm)}.`,zone:row,focus:[best]}
  ],apply:S=>CT.digitPut(S,best)};
}

/* ---------- règles et rendu ---------- */
/* viol : nombres du bord contredits ; fine : nombres respectés, l'immeuble le plus haut étant visible */
function gcBad(S,vals,viol,fine){
  const {n}=S.p,N=n*n,P=peersOf(n),bad=new Set();
  for(let c=0;c<N;c++)if(vals[c]&&P[c].some(x=>vals[x]===vals[c]))bad.add(c);
  for(const s of sidesOf(S.p)){
    let m=0,k=0,i=0;
    while(i<n){const v=vals[s.c[i]];if(!v)break;i++;if(v>m){m=v;k++}if(v===n)break}
    if(k>s.k||(m===n&&k!==s.k)){for(const c of s.c.slice(0,i))bad.add(c);if(viol)viol.add(s.id)}
    else if(m===n&&fine)fine.add(s.id);
  }
  return bad;
}
function render(S){
  const {n,giv,a,b}=S.p,N=n*n,vals=CT.digVals(S),viol=new Set(),fine=new Set(),bad=gcBad(S,vals,viol,fine);
  const sel=S.sel>=0&&!S.done?S.sel:-1,zone=sel>=0?new Set(peersOf(n)[sel]):null,sr=sel>=0?sel/n|0:-9,sk=sel>=0?sel%n:-9;
  const clue=(A,q,L,side)=>`<div class="gn ${side}${A[L]?'':' nil'}${viol.has(q+L)?' x':fine.has(q+L)?' ok':''}${L===sr||L===n+sk?' on':''}" data-g="${q+L}">${A[L]||''}</div>`;
  let h='<div></div>',filled=0;
  for(let k=0;k<n;k++)h+=clue(a,'a',n+k,'top');
  h+='<div></div>';
  for(let r=0;r<n;r++){
    h+=clue(a,'a',r,'lef');
    for(let k=0;k<n;k++){
      const c=r*n+k,v=vals[c];let cl='cell',inner='';
      if(giv[c])cl+=' giv';else if(S.hyp&&S.hyp[c]&&v)cl+=' hyp';
      if(c===sel)cl+=' sel';else if(zone&&zone.has(c))cl+=' same-r';
      if(bad.has(c))cl+=' bad';
      if(c===CT.flash)cl+=' flash';
      if(v){filled++;inner=`<span class="im" style="--h:${(v/n).toFixed(3)}"></span><b>${v}</b>`}
      else if(S.notes[c])inner=`<span class="notes${n>6?' n9':''}">`+range(n).map(i=>`<i>${S.notes[c]&(1<<(i+1))?i+1:''}</i>`).join('')+'</span>';
      h+=`<div class="${cl}" data-i="${c}" style="--d:${r+k}">${inner}</div>`;
    }
    h+=clue(b,'b',r,'rig');
  }
  h+='<div></div>';
  for(let k=0;k<n;k++)h+=clue(b,'b',n+k,'bot');
  h+='<div></div>';
  CT.board.className='gcl'+(S.done?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  CT.sub(`${CT.LL(spec,S.diff)} · ${filled}/${N} cases`);
}
function fit(S,W,H){
  const n=S.p.n,cs=Math.max(22,Math.min(64,Math.floor((Math.min(W,H)-3*(n+1))/(n+1.26)))),hs=Math.max(17,Math.floor(cs*.62));
  CT.cs=cs;
  CT.board.style.cssText=`--n:${n};--cs:${cs}px;--hs:${hs}px`;
}
const CSS=`#app.gm-gratteciel{--sc1:light-dark(#dbe7f5,#1a2638);--sc2:light-dark(#93abc8,#0a111b);--mk:light-dark(rgba(38,60,92,.17),rgba(130,170,220,.07));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'%3E%3Cpath d='M0 200V90h34V60h30v70h22V30h12V14h6v16h14v90h26V74h40v50h24V44h36v66h20V84h32v46h18V24h30v80h22V68h34v132z'/%3E%3C/svg%3E") bottom center/max(100%,520px) auto no-repeat}
.gcl{display:grid;gap:3px;position:relative;isolation:isolate;grid-template-columns:var(--hs) repeat(var(--n),var(--cs)) var(--hs);grid-template-rows:var(--hs) repeat(var(--n),var(--cs)) var(--hs)}
.gcl::before{content:"";position:absolute;inset:-7px;z-index:-1;border-radius:18px;background:var(--tx-grain),linear-gradient(160deg,light-dark(#64799a,#33445d),light-dark(#3d4f6b,#1a2536));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px rgba(0,0,0,.14),0 20px 36px -10px var(--shd)}
.gcl .cell{position:relative;overflow:hidden;display:grid;place-items:center;border-radius:calc(var(--cs)*.14);background:linear-gradient(170deg,light-dark(#ffffff,#2a374b),light-dark(#e9f0f8,#1f2a3b));font:600 calc(var(--cs)*.52)/1 Outfit,system-ui,sans-serif;color:light-dark(#274b7c,#bcd5f5);--im:light-dark(rgba(92,124,168,.3),rgba(140,176,222,.24));--wi:light-dark(rgba(255,255,255,.6),rgba(15,24,38,.42));box-shadow:inset 0 1px 0 light-dark(#fff,rgba(255,255,255,.12)),0 2px 3px rgba(10,20,40,.32)}
.gcl .cell b{position:relative;font-weight:inherit;text-shadow:0 0 3px light-dark(#fff,#1b2636),0 0 6px light-dark(#fff,#1b2636)}
.gcl .im{position:absolute;left:16%;right:16%;bottom:0;height:calc(6% + var(--h)*82%);border-radius:2px 2px 0 0;background:repeating-linear-gradient(0deg,transparent 0 3px,var(--wi) 3px 5px,transparent 5px 7px) 0 0/22% 100%,linear-gradient(90deg,var(--im) 68%,color-mix(in srgb,var(--im) 60%,rgba(20,40,80,.35)) 68%);background-repeat:repeat-x,no-repeat;pointer-events:none}
.gcl .giv{background:linear-gradient(170deg,light-dark(#dbe5f1,#43546f),light-dark(#c3d2e4,#334259));color:light-dark(#16202e,#f1f6fc)}
.gcl .same-r{background:linear-gradient(170deg,light-dark(#eaf2fd,#34455f),light-dark(#d5e3f6,#29384e))}
.gcl .giv.same-r{background:linear-gradient(170deg,light-dark(#cedcee,#50658a),light-dark(#b5c9e2,#3e506e))}
.gcl .sel{background:linear-gradient(170deg,light-dark(#fff3cf,#57647a),light-dark(#ffe6a3,#455268));box-shadow:0 0 0 2.5px light-dark(#f0b429,#ffd069),0 3px 8px rgba(10,20,40,.45)}
.gcl .hyp{color:var(--hyp)}
.gcl .hyp b{font-style:italic}
.gcl .bad{color:var(--err);background:color-mix(in srgb,var(--err) 22%,light-dark(#fff,#222e40))}
.gcl .gn{position:relative;display:grid;place-items:center;border-radius:7px;font:600 calc(var(--hs)*.74)/1 Outfit,system-ui,sans-serif;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 1px 1px rgba(10,20,40,.6)}
.gcl .gn.on{background:rgba(255,255,255,.16)}
.gcl .gn.ok{opacity:.55}
.gcl .gn.x{background:var(--err);color:light-dark(#fff,#2b0a07);text-shadow:none}
.gcl .gn::after{content:"";position:absolute;border:3.5px solid transparent;opacity:.6}
.gcl .gn.nil::after{display:none}
.gcl .top::after{bottom:-2px;left:calc(50% - 3.5px);border-top-color:#fff;border-bottom:0}
.gcl .bot::after{top:-2px;left:calc(50% - 3.5px);border-bottom-color:#fff;border-top:0}
.gcl .lef::after{right:-2px;top:calc(50% - 3.5px);border-left-color:#fff;border-right:0}
.gcl .rig::after{left:-2px;top:calc(50% - 3.5px);border-right-color:#fff;border-left:0}`;
const TV='font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle"';

const spec={
  name:'Gratte-ciel',alias:'Immeubles visibles',fam:'grilles',ord:20,pal:'slate',kind:'digit',hypo:true,
  get max(){const S=CT&&CT.S;return S&&S.g==='gratteciel'&&S.p?S.p.n:7},
  get fullAt(){return this.max},
  rule:'Des immeubles de 1 à n étages, tous différents dans chaque ligne et chaque colonne ; un nombre au bord dit combien on en voit depuis là.',
  rules:`<ul><li>Chaque case porte un immeuble. Son chiffre est sa hauteur, de 1 à n pour une grille de n × n cases.</li><li>Dans une ligne ou une colonne, toutes les hauteurs sont différentes.</li><li>Un nombre au bord dit combien d’immeubles on voit en regardant de là : un immeuble cache tous les plus bas placés derrière lui.</li><li>Exemple : depuis la gauche, la suite 2 4 1 3 montre deux immeubles, le 2 et le 4.</li></ul><p>Touchez une case puis un chiffre du pavé. Mode Notes : notez les hauteurs possibles ; un chiffre posé efface les notes devenues impossibles dans sa ligne et sa colonne. Mode Hypothèse : les chiffres d’essai s’affichent en orange, « Tout retirer » les efface d’un coup. Un nombre du bord pâlit quand il est respecté et passe en rouge quand il est contredit.</p><p>Toutes les grilles se résolvent par la seule logique, sans jamais deviner. Facile et moyen : règles du bord et lignes presque décidées. Difficile et expert : moins de nombres au bord, et des lignes à plusieurs rangements possibles.</p>`,
  vignette:`<defs><linearGradient id="v-gratteciel-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#33507c"/><stop offset=".6" stop-color="#c98a86"/><stop offset="1" stop-color="#ffd59a"/></linearGradient><linearGradient id="v-gratteciel-a" x1="0" y1="0" x2="1" y2="0"><stop offset=".62" stop-color="#f2f6fb"/><stop offset=".62" stop-color="#b9c8da"/></linearGradient><linearGradient id="v-gratteciel-b" x1="0" y1="0" x2="1" y2="0"><stop offset=".62" stop-color="#8ba6c8"/><stop offset=".62" stop-color="#5d7a9f"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-gratteciel-s)"/><circle cx="74" cy="25" r="9" fill="#ffe9b8"/><path d="M0 70V52h9V42h11v14h12V36h9v20h16V46h10v12h12V40h9v14h8v16z" fill="#2a3d5c" fill-opacity=".45"/><rect y="78" width="96" height="18" fill="#26354c"/><path d="M0 87h96" stroke="#ffd98a" stroke-width="2" stroke-dasharray="8 7"/><rect x="9" y="60" width="17" height="20" rx="1.5" fill="url(#v-gratteciel-a)"/><rect x="30" y="44" width="17" height="36" rx="1.5" fill="url(#v-gratteciel-b)"/><rect x="51" y="52" width="17" height="28" rx="1.5" fill="url(#v-gratteciel-a)"/><path d="M80 12v8" stroke="#dfe8f3" stroke-width="2"/><rect x="72" y="19" width="17" height="61" rx="1.5" fill="url(#v-gratteciel-b)"/><g fill="#ffe08a"><path d="M33 49h3v3h-3zM38 49h2v3h-2zM33 72h3v3h-3zM75 24h3v3h-3zM80 24h2v3h-2zM75 30h3v3h-3zM75 70h3v3h-3zM80 70h2v3h-2zM12 64h3v3h-3zM54 56h3v3h-3zM59 56h2v3h-2z"/></g><g ${TV} font-size="14"><text x="16" y="77" fill="#26406a">1</text><text x="37" y="66" fill="#fff">3</text><text x="58" y="75" fill="#26406a">2</text><text x="79" y="55" fill="#fff">4</text></g>`,
  glyph:`<rect x="6" y="27" width="8" height="14" rx="1.5" fill="#fff" fill-opacity=".6"/><rect x="16" y="17" width="8" height="24" rx="1.5" fill="#fff"/><rect x="26" y="23" width="8" height="18" rx="1.5" fill="#fff" fill-opacity=".6"/><rect x="36" y="7" width="8" height="34" rx="1.5" fill="#fff"/><path d="M4 43h42" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  setup(ct){CT=ct;if(ready)return;ready=true;ct.css(CSS)},
  gen,render,fit,explain,
  bad:(S,vals)=>gcBad(S,vals,null,null),
  cellMax:S=>S.p.n,
  peers:(S,c)=>peersOf(S.p.n)[c],
  zone:(S,c)=>new Set(peersOf(S.p.n)[c])
};
(window.CTQ=window.CTQ||[]).push(['gratteciel',spec]);
})();
