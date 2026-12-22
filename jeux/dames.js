/* Casse-tête : Dames, règles internationales (famille duel). Damier 10 × 10, case i = rangée*10 + colonne, rangée 0 en haut ;
   cases jouables : (rangée + colonne) impaire. Pièces : 1 pion du joueur, 2 dame du joueur, -1 et -2 pour l'ordinateur.
   Le joueur a les blancs, monte vers la rangée 0 et commence.
   Coup : {f, t, cap:[cases prises], path:[cases d'atterrissage, départ compris]}.
   État : S.st = {b:[100], turn (1 ou -1), last (dernier coup + camp s), quiet (demi-coups sans prise ni coup de pion), n, res} ; S.sel hors annulation. */
(()=>{
let CT;
const HUM=1,CPU=-1,N=100,WIN=100000,STOP={};
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const DD=[[-1,-1],[-1,1],[1,-1],[1,1]],NB=[[],[],[],[]];
for(let i=0;i<N;i++){
  const r=(i/10)|0,c=i%10;
  for(let d=0;d<4;d++){const rr=r+DD[d][0],cc=c+DD[d][1];NB[d].push(rr>=0&&rr<10&&cc>=0&&cc<10?rr*10+cc:-1)}
}
const DARK=[];for(let i=0;i<N;i++)if((((i/10)|0)+i%10)%2===1)DARK.push(i);
const QUIET_MAX=50; /* 25 coups de chaque camp */
let nodes=0,deadline=0,timer=0;

/* ---------- génération des coups ---------- */
/* rafles de la pièce en f : les pièces prises restent sur le damier jusqu'à la fin (elles bloquent le passage
   et ne se sautent qu'une fois) ; la pièce qui joue est soulevée de sa case de départ */
function capsFrom(b,f,out){
  const pc=b[f],s=pc>0?1:-1,king=pc===2||pc===-2,taken=[],path=[f];
  b[f]=0;
  const rec=pos=>{
    let ext=false;
    for(let d=0;d<4;d++){
      const nb=NB[d];
      if(!king){
        const m=nb[pos];if(m<0)continue;
        const t=nb[m];if(t<0)continue;
        if(b[m]*s<0&&b[t]===0&&taken.indexOf(m)<0){
          taken.push(m);path.push(t);rec(t);taken.pop();path.pop();ext=true;
        }
      }else{
        let m=nb[pos];
        while(m>=0&&b[m]===0)m=nb[m];
        if(m<0||b[m]*s>=0||taken.indexOf(m)>=0)continue;
        for(let t=nb[m];t>=0&&b[t]===0;t=nb[t]){
          taken.push(m);path.push(t);rec(t);taken.pop();path.pop();ext=true;
        }
      }
    }
    if(!ext&&taken.length)out.push({f,t:pos,cap:taken.slice(),path:path.slice()});
  };
  rec(f);
  b[f]=pc;
}
/* coups légaux du camp s : prise obligatoire et majoritaire, sinon déplacements simples */
function legal(b,s){
  const caps=[];
  for(const i of DARK)if(b[i]*s>0)capsFrom(b,i,caps);
  if(caps.length){
    let mx=0;for(const m of caps)if(m.cap.length>mx)mx=m.cap.length;
    const seen=new Set(),out=[];
    for(const m of caps){
      if(m.cap.length!==mx)continue;
      const k=m.f+'-'+m.t+'-'+m.cap.slice().sort((x,y)=>x-y).join('.');
      if(!seen.has(k)){seen.add(k);out.push(m)}
    }
    return out;
  }
  const out=[];
  for(const i of DARK){
    const pc=b[i];if(pc*s<=0)continue;
    if(pc===s){
      for(const d of s===HUM?[0,1]:[2,3]){const t=NB[d][i];if(t>=0&&b[t]===0)out.push({f:i,t,cap:[],path:[i,t]})}
    }else{
      for(let d=0;d<4;d++)for(let t=NB[d][i];t>=0&&b[t]===0;t=NB[d][t])out.push({f:i,t,cap:[],path:[i,t]});
    }
  }
  return out;
}
/* joue m sur b (promotion seulement si le coup s'achève sur la dernière rangée) ; renvoie de quoi le défaire */
function apply(b,m){
  const pc=b[m.f],u=[pc];
  for(const c of m.cap){u.push(b[c]);b[c]=0}
  b[m.f]=0;
  const r=(m.t/10)|0;
  b[m.t]=pc===1&&r===0?2:pc===-1&&r===9?-2:pc;
  return u;
}
function unapply(b,m,u){
  b[m.t]=0;
  for(let k=0;k<m.cap.length;k++)b[m.cap[k]]=u[k+1];
  b[m.f]=u[0];
}
const quietAfter=(q,pc,m)=>m.cap.length||pc===1||pc===-1?0:q+1;

/* ---------- évaluation (du point de vue du camp s) : matériel, avancement, centre ---------- */
function evalB(b,s){
  let v=0;
  for(let k=0;k<50;k++){
    const i=DARK[k],pc=b[i];if(!pc)continue;
    const r=(i/10)|0,c=i%10;let x;
    if(pc===1||pc===-1){const adv=pc>0?9-r:r;x=100+adv*3+(adv===0?6:0)}
    else x=300;
    if(c>=2&&c<=7&&r>=2&&r<=7)x+=5;
    v+=pc>0?x:-x;
  }
  return s===HUM?v:-v;
}

/* ---------- négamax alpha-bêta ; les prises prolongent la recherche (elles sont forcées) ---------- */
function nm(b,s,depth,alpha,beta,ply,quiet){
  if((++nodes&511)===0&&Date.now()>deadline)throw STOP;
  if(quiet>=QUIET_MAX)return 0;
  const ms=legal(b,s);
  if(!ms.length)return -WIN+ply;
  if(depth<=0&&(!ms[0].cap.length||depth<=-8))return evalB(b,s);
  let best=-Infinity;
  for(const m of ms){
    const pc=b[m.f],u=apply(b,m);
    const v=-nm(b,-s,depth-1,-beta,-alpha,ply+1,quietAfter(quiet,pc,m));
    unapply(b,m,u);
    if(v>best)best=v;
    if(v>alpha)alpha=v;
    if(alpha>=beta)break;
  }
  return best;
}
/* meilleur coup pour s, approfondissement itératif borné en temps ; noise > 0 : fenêtre pleine et bruit (niveaux faibles) */
function think(b0,s,maxD,budget,noise,quiet){
  const b=b0.slice(),ms=legal(b,s);
  if(ms.length<=1)return ms[0]||null;
  let order=ms.slice(),best=order[0];
  nodes=0;deadline=Date.now()+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const m of order){
        const pc=b[m.f],u=apply(b,m);
        let v=-nm(b,-s,d-1,-Infinity,noise?Infinity:-a,1,quietAfter(quiet,pc,m));
        unapply(b,m,u);
        if(noise)v+=Math.random()*noise;
        if(v>a){a=v;bm=m}
      }
    }catch(e){if(e!==STOP)throw e;break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=WIN-1000)break;
  }
  return best;
}
function cpuPick(st,diff){
  const q=st.quiet;
  if(diff==='facile')return think(st.b,CPU,1,300,150,q);
  if(diff==='moyen')return think(st.b,CPU,3,450,30,q);
  if(diff==='difficile')return think(st.b,CPU,5,700,0,q);
  return think(st.b,CPU,30,700,0,q);
}

/* ---------- partie ---------- */
function initSt(){
  const b=new Array(N).fill(0);
  for(const i of DARK){const r=(i/10)|0;if(r<4)b[i]=CPU;else if(r>5)b[i]=HUM}
  return{b,turn:HUM,last:null,quiet:0,n:0,res:null};
}
function count(b){let h=0,c=0;for(const i of DARK){if(b[i]>0)h++;else if(b[i]<0)c++}return [h,c]}
function play(st,m,s){
  const pc=st.b[m.f];
  apply(st.b,m);
  st.quiet=quietAfter(st.quiet,pc,m);
  st.last={f:m.f,t:m.t,cap:m.cap.slice(),path:m.path.slice(),s};
  st.n++;st.turn=-s;
  if(!legal(st.b,-s).length)st.res=s===HUM?'win':'lose';
  else if(st.quiet>=QUIET_MAX)st.res='draw';
}
function after(S){
  CT.render();CT.save();
  if(S.st.res){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,400);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S||S.done||S.st.res||S.st.turn!==CPU){CT.busy=false;return}
    const st=S.st,m=cpuPick(st,S.diff);
    if(m)play(st,m,CPU);else st.res='win';
    CT.busy=false;
    after(S);
  },ms||400);
}
/* pièce sélectionnée : celle du joueur si elle peut jouer, sinon la seule pièce jouable s'il n'y en a qu'une */
function selOf(S,ms){
  const fr=new Set(ms.map(m=>m.f));
  if(fr.has(S.sel))return S.sel;
  return fr.size===1?ms[0].f:-1;
}

function render(S){
  const st=S.st,b=st.b,my=!S.done&&!st.res&&st.turn===HUM;
  const ms=my?legal(b,HUM):[],sel=my?selOf(S,ms):-1;
  const froms=new Set(ms.map(m=>m.f)),dest=new Set(ms.filter(m=>m.f===sel).map(m=>m.t));
  const capt=ms.length>0&&ms[0].cap.length>0;
  const L=st.last&&st.last.s===CPU&&!S.done?st.last:null,lp=new Set(L?L.path:[]),lc=new Set(L?L.cap:[]);
  let h='';
  for(let i=0;i<N;i++){
    const r=(i/10)|0,c=i%10;
    if((r+c)%2===0){h+='<div class="lt"></div>';continue}
    const pc=b[i];let cl='cell',inner='';
    if(pc)inner=`<i class="${pc>0?'ph':'pc'}${pc===2||pc===-2?' k':''}"></i>`;
    if(i===sel)cl+=' sel';else if(capt&&froms.has(i))cl+=' must';
    if(dest.has(i)){cl+=' mv';inner+='<b></b>'}
    if(lp.has(i))cl+=' lp';
    if(lc.has(i))cl+=' lc';
    if(i===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${i}" style="--d:${r+c}">${inner}</div>`;
  }
  CT.board.className='dam'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  const hc=count(b);let t;
  if(st.res==='win')t='vous gagnez';
  else if(st.res==='lose')t='l’ordinateur gagne';
  else if(st.res==='draw')t='match nul';
  else if(st.turn===CPU)t='l’ordinateur joue';
  else t=capt?`prise obligatoire (${ms[0].cap.length})`:'à vous';
  const left=!st.res&&st.quiet>=30?` · nul dans ${Math.ceil((QUIET_MAX-st.quiet)/2)} coups`:'';
  CT.sub(`${LV[S.diff]||S.diff} · Vous ${hc[0]} – ${hc[1]} Ordi · ${t}${left}`);
}

/* ---------- aide graduée : prise obligatoire, pièce en prise, puis l'idée du coup ---------- */
const pieces=n=>`${n} pièce${n>1?'s':''}`;
const uniq=a=>[...new Set(a)];
function explain(S){
  const st=S.st;if(S.done||st.res||st.turn!==HUM)return null;
  const b=st.b,ms=legal(b,HUM);if(!ms.length)return null;
  const best=think(b,HUM,8,300,0,st.quiet);if(!best)return null;
  const label='Jouer ce coup',key=best.cap.join('.');
  const doIt=S=>{
    const s=S.st;if(S.done||s.res||s.turn!==HUM)return false;
    const m=legal(s.b,HUM).find(x=>x.f===best.f&&x.t===best.t&&x.cap.join('.')===key);if(!m)return false;
    CT.snap();S.sel=-1;play(s,m,HUM);after(S);return m.t;
  };
  /* prises que l'ordinateur pourrait faire juste après le coup m (nombre de pièces, 0 si aucune) */
  const replyCap=m=>{const t=b.slice();apply(t,m);const r=legal(t,CPU);return r.length&&r[0].cap.length?r[0].cap.length:0};
  const rcB=replyCap(best),promo=(b[best.f]===1)&&best.t<10;
  const after1=rcB?`l’ordinateur pourra reprendre ${pieces(rcB)}, mais l’analyse sur plusieurs coups juge ce coup le meilleur (reprise possible ou moindre mal).`:'l’ordinateur n’aura aucune prise à faire aussitôt.';
  const finish=promo?' Votre pion devient dame.':'';
  /* 1. prise obligatoire et majoritaire */
  const k=ms[0].cap.length;
  if(k){
    const froms=uniq(ms.map(m=>m.f));
    const s1={text:k>1?`Vous devez prendre : la prise est <b>obligatoire et majoritaire</b>, la rafle de ${k} pièces est imposée.`:'Vous devez prendre : la prise est <b>obligatoire</b>.',zone:froms};
    const s3={text:`Prenez avec la pièce cerclée${best.t===best.f?' (elle revient sur sa case)':', jusqu’à l’autre case cerclée'} : ${after1}${finish}`,zone:best.cap,focus:uniq([best.f,best.t])};
    if(ms.length===1)return{steps:[s1,s3],apply:doIt,label};
    const dests=uniq([best.t,...ms.map(m=>m.t)]).slice(0,3);
    return{steps:[s1,
      {text:`${ms.length} prises de ${pieces(k)} sont possibles. Avant de choisir, regardez ce que l’ordinateur pourra reprendre après chacune.`,zone:froms,focus:dests},
      s3],apply:doIt,label};
  }
  const s3={text:`Jouez la pièce cerclée sur l’autre case cerclée : ${rcB?`l’ordinateur sera obligé de prendre ${pieces(rcB)} ; d’après l’analyse sur plusieurs coups, c’est pourtant la meilleure suite (reprise possible ou moindre mal).`:'l’ordinateur n’aura aucune prise à faire.'}${finish}`,focus:uniq([best.f,best.t])};
  if(ms.length===1)return{steps:[{text:'Un seul coup est possible.',focus:uniq([best.f,best.t])}],apply:doIt,label};
  const safe=ms.filter(m=>!replyCap(m));
  const cands=uniq([...(rcB?[]:[best.f]),...safe.map(m=>m.f)]).slice(0,3);
  /* 2. une de vos pièces est en prise */
  const en=legal(b,CPU),risk=en.length&&en[0].cap.length?uniq(en.flatMap(m=>m.cap)):[];
  if(risk.length){
    return{steps:[
      {text:`L’ordinateur <b>menace</b> de prendre : ${risk.length>1?'plusieurs de vos pièces sont':'une de vos pièces est'} en prise.`,zone:risk},
      safe.length
        ?{text:'Mettez-la à l’abri : déplacez-la, ou occupez la case où l’ordinateur atterrirait. Ces pièces peuvent jouer sans rien laisser prendre.',zone:risk,focus:cands}
        :{text:'Aucun coup n’évite toute prise : cherchez celui qui vous permettra de reprendre ensuite.',zone:risk},
      s3],apply:doIt,label};
  }
  /* 3. cas général : sacrifice, promotion, ou jeu groupé */
  const c0=best.f%10,third=DARK.filter(i=>{const c=i%10;return c0<4?c<=4:c0>5?c>=5:c>=2&&c<=7});
  let s1;
  if(rcB)s1={text:'Un <b>sacrifice</b> mérite d’être étudié : offrir une pièce oblige l’ordinateur à prendre, ce qui peut ouvrir une reprise.',zone:third};
  else if(promo||(b[best.f]===1&&best.t<30))s1={text:'Un de vos pions peut avancer vers la <b>promotion</b> : sur la dernière rangée, il deviendra dame.',zone:DARK.filter(i=>i<30)};
  else s1={text:'Pas de prise ni de menace. Avancez en gardant vos pièces <b>groupées</b> et soutenues : une pièce isolée devient une cible.',zone:third};
  const s2=rcB
    ?{text:'Cette pièce peut s’offrir. Où l’ordinateur atterrira-t-il après sa prise, et pourrez-vous reprendre ?',zone:s1.zone,focus:[best.f]}
    :{text:'Ces pièces peuvent jouer sans rien laisser prendre à l’ordinateur.',zone:s1.zone,focus:cands};
  return{steps:[s1,s2,s3],apply:doIt,label};
}

const CSS=`
.dam{display:grid;grid-template-columns:repeat(10,var(--cs));grid-auto-rows:var(--cs);border-radius:3px;box-shadow:0 0 0 1.5px #2c1808,0 0 0 9px light-dark(#7a4a20,#4a2e14),0 0 0 10.5px light-dark(#42260d,#22130a),0 24px 44px -4px var(--shd)}
.dam::after{content:"";position:absolute;inset:0;background:var(--tx-bois),linear-gradient(160deg,rgba(255,255,255,.14),transparent 45%,rgba(0,0,0,.14));opacity:.6;pointer-events:none}
.dam .lt{background:light-dark(#f7e5c0,#a98d63)}
.dam .cell{position:relative;display:grid;place-items:center;background:light-dark(#9a6431,#57391b)}
.dam .cell i{position:relative;z-index:1;width:84%;height:84%;border-radius:50%;pointer-events:none}
.dam .ph{background:radial-gradient(circle at 36% 26%,#fff 0,transparent 30%),radial-gradient(circle,#fbf2dd 0 34%,#cdb98f 36% 40%,#f8edd3 42% 54%,#cdb98f 56% 60%,#efe1c0 62%);box-shadow:0 2px 0 #b9a273,0 5px 5px rgba(0,0,0,.5)}
.dam .pc{background:radial-gradient(circle at 36% 26%,rgba(255,255,255,.35) 0,transparent 30%),radial-gradient(circle,#3b2a22 0 34%,#130b07 36% 40%,#382720 42% 54%,#130b07 56% 60%,#2a1c15 62%);box-shadow:0 2px 0 #0c0704,0 5px 5px rgba(0,0,0,.55)}
.dam .k::after{content:"";position:absolute;inset:18%;background:linear-gradient(#ffd766,#c78612);-webkit-mask:var(--mo-cr) center/contain no-repeat;mask:var(--mo-cr) center/contain no-repeat;filter:drop-shadow(0 1px 0 rgba(0,0,0,.5))}
:root{--mo-cr:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M3 7l4.6 4L12 4l4.4 7L21 7l-2 11H5zM5 19.5h14V22H5z'/%3E%3C/svg%3E")}
.dam .sel{box-shadow:inset 0 0 0 3px #ffd34d,inset 0 0 12px rgba(255,211,77,.8)}
.dam .must{box-shadow:inset 0 0 0 2.5px #ff8a3c}
.dam .mv b{position:absolute;left:35%;top:35%;width:30%;height:30%;border-radius:50%;background:#ffe39a;box-shadow:0 0 7px rgba(255,220,130,.9);pointer-events:none;z-index:1}
.dam .lp{background:light-dark(#7a7a2c,#5f5f24)}
.dam .lc::before{content:"";position:absolute;left:38%;top:38%;width:24%;height:24%;border-radius:50%;background:rgba(224,66,50,.8);pointer-events:none;z-index:1}`;

const spec={
  name:'Dames',alias:'Règles internationales',fam:'duel',ord:3,pal:'ochre',versus:true,noun:'partie',
  rule:'Damier de 10 × 10 : prise obligatoire et majoritaire, dames volantes. Prenez toutes les pièces adverses ou bloquez-les.',
  rules:`<ul><li>Damier de 10 × 10, vingt pions chacun sur les cases foncées. Vous avez les blancs et vous commencez.</li><li>Un pion avance d’une case en diagonale. Il prend en sautant par-dessus une pièce adverse voisine, en avant comme en arrière, et peut enchaîner plusieurs prises : c’est une rafle.</li><li>La prise est obligatoire, et il faut prendre le plus grand nombre de pièces possible ; une dame compte comme un pion.</li><li>Les pièces prises ne sont retirées qu’à la fin de la rafle, et on ne saute jamais deux fois la même pièce.</li><li>Un pion qui termine son coup sur la dernière rangée devient dame. La dame se déplace et prend à longue distance, et s’arrête sur n’importe quelle case libre après la pièce prise.</li><li>On gagne quand l’adversaire n’a plus de pièce ou ne peut plus jouer. La partie est nulle après 25 coups de chaque camp sans prise ni déplacement de pion.</li></ul><p>Touchez une de vos pièces : ses cases d’arrivée sont marquées d’un point, touchez ensuite la case voulue. Les pièces cerclées d’orange sont celles qui peuvent prendre. Si plusieurs rafles mènent à la même case, la première trouvée est jouée. Le dernier coup de l’ordinateur reste teinté, les pièces qu’il a prises marquées d’un point rouge.</p>`,
  vignette:`<defs><linearGradient id="v-dames-l" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7e6c2"/><stop offset="1" stop-color="#e4c791"/></linearGradient><linearGradient id="v-dames-d" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a86f38"/><stop offset="1" stop-color="#6f4119"/></linearGradient><radialGradient id="v-dames-w" cx=".36" cy=".28" r=".8"><stop stop-color="#ffffff"/><stop offset=".45" stop-color="#f8edd3"/><stop offset="1" stop-color="#dcc79a"/></radialGradient><radialGradient id="v-dames-n" cx=".36" cy=".28" r=".8"><stop stop-color="#7a5f50"/><stop offset=".45" stop-color="#35251d"/><stop offset="1" stop-color="#170e09"/></radialGradient></defs><rect x="0" y="0" width="32.2" height="32.2" rx="0" fill="url(#v-dames-l)"/><rect x="32" y="0" width="32.2" height="32.2" rx="0" fill="url(#v-dames-d)"/><rect x="64" y="0" width="32.2" height="32.2" rx="0" fill="url(#v-dames-l)"/><rect x="0" y="32" width="32.2" height="32.2" rx="0" fill="url(#v-dames-d)"/><rect x="32" y="32" width="32.2" height="32.2" rx="0" fill="url(#v-dames-l)"/><rect x="64" y="32" width="32.2" height="32.2" rx="0" fill="url(#v-dames-d)"/><rect x="0" y="64" width="32.2" height="32.2" rx="0" fill="url(#v-dames-l)"/><rect x="32" y="64" width="32.2" height="32.2" rx="0" fill="url(#v-dames-d)"/><rect x="64" y="64" width="32.2" height="32.2" rx="0" fill="url(#v-dames-l)"/><circle cx="48" cy="20.5" r="14" fill="#000" fill-opacity=".35"/><circle cx="48" cy="18.5" r="14" fill="#0c0704"/><circle cx="48" cy="16" r="14" fill="url(#v-dames-n)"/><circle cx="48" cy="16" r="10" fill="none" stroke="#120a06" stroke-width="1.6"/><circle cx="48" cy="16" r="6" fill="none" stroke="#120a06" stroke-width="1.4"/><circle cx="16" cy="52.5" r="14" fill="#000" fill-opacity=".35"/><circle cx="16" cy="50.5" r="14" fill="#b9a273"/><circle cx="16" cy="48" r="14" fill="url(#v-dames-w)"/><circle cx="16" cy="48" r="10" fill="none" stroke="#c9b588" stroke-width="1.6"/><circle cx="16" cy="48" r="6" fill="none" stroke="#c9b588" stroke-width="1.4"/><circle cx="80" cy="52.5" r="14" fill="#000" fill-opacity=".35"/><circle cx="80" cy="50.5" r="14" fill="#0c0704"/><circle cx="80" cy="48" r="14" fill="url(#v-dames-n)"/><circle cx="80" cy="48" r="10" fill="none" stroke="#120a06" stroke-width="1.6"/><circle cx="80" cy="48" r="6" fill="none" stroke="#120a06" stroke-width="1.4"/><circle cx="48" cy="84.5" r="14" fill="#000" fill-opacity=".35"/><circle cx="48" cy="82.5" r="14" fill="#b9a273"/><circle cx="48" cy="80" r="14" fill="url(#v-dames-w)"/><circle cx="48" cy="80" r="10" fill="none" stroke="#c9b588" stroke-width="1.6"/><circle cx="48" cy="80" r="6" fill="none" stroke="#c9b588" stroke-width="1.4"/><path d="M41 74.5l3.2 2.8L48 71l3.8 6.3 3.2-2.8-1.4 9h-11.2z" fill="#d99a1e"/>`,
  glyph:`<rect x="6" y="6" width="18" height="18" fill="#fff" fill-opacity=".2"/><rect x="24" y="24" width="18" height="18" fill="#fff" fill-opacity=".2"/><rect x="6" y="6" width="36" height="36" rx="4" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle cx="33" cy="15" r="6.5" fill="#fff"/><circle cx="15" cy="33" r="6.5" fill="#fff"/><circle cx="15" cy="33" r="3" fill="none" stroke="var(--field)" stroke-width="1.8"/>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:()=>({v:1}),
  init:()=>({st:initSt(),sel:-1}),
  render,
  fit(S,W,H){const cs=Math.max(22,Math.min(60,Math.floor((Math.min(W,H)-8)/10)));CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px`},
  down(S,e){
    const st=S.st;if(S.done||st.res||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');
    if(!t){S.sel=-1;CT.render();return}
    const i=+t.dataset.i,ms=legal(st.b,HUM),sel=selOf(S,ms);
    if(sel>=0){
      const m=ms.find(x=>x.f===sel&&x.t===i);
      if(m){CT.snap();S.sel=-1;play(st,m,HUM);after(S);return}
    }
    S.sel=st.b[i]>0&&ms.some(x=>x.f===i)?i:-1;
    CT.render();
  },
  explain,
  result:S=>S.st.res||null,
  endText(S){
    if(S.st.res==='draw')return 'Nul : 25 coups de chaque camp sans prise ni déplacement de pion.';
    const hc=count(S.st.b);
    return `Pièces restantes : ${hc[0]} pour vous, ${hc[1]} pour l’ordinateur.`;
  },
  afterUndo(S){S.sel=-1},
  resumed(S){
    clearTimeout(timer);timer=0;S.sel=-1;
    if(!S.done&&!S.st.res&&S.st.turn===CPU)cpuLater(S,500);else CT.busy=false;
  }
};
(window.CTQ=window.CTQ||[]).push(['dames',spec]);
})();
