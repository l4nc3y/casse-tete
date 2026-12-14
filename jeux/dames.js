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

const CSS=`
.dam{display:grid;grid-template-columns:repeat(10,var(--cs));grid-auto-rows:var(--cs);border-radius:6px;overflow:hidden;box-shadow:0 0 0 3px light-dark(#6a450b,#4a3414)}
.dam .lt{background:light-dark(#f1e4c8,#8f7d5c)}
.dam .cell{position:relative;display:grid;place-items:center;background:light-dark(#a3743a,#4b3519)}
.dam .cell i{position:relative;width:80%;height:80%;border-radius:50%;pointer-events:none}
.dam .ph{background:radial-gradient(circle at 35% 30%,#fffdf6,#e6dbc2 64%);box-shadow:0 1.5px 2px rgba(0,0,0,.42),inset 0 0 0 calc(var(--cs)*.06) rgba(120,90,40,.22)}
.dam .pc{background:radial-gradient(circle at 35% 30%,#5d4c40,#19120e 64%);box-shadow:0 1.5px 2px rgba(0,0,0,.5),inset 0 0 0 calc(var(--cs)*.06) rgba(255,255,255,.14)}
.dam .k::after{content:"";position:absolute;inset:26%;border-radius:50%;border:calc(var(--cs)*.065) solid #e3a41c}
.dam .sel{box-shadow:inset 0 0 0 3px light-dark(#f2bf47,#f2bf47)}
.dam .must{box-shadow:inset 0 0 0 2px #e5733c}
.dam .mv b{position:absolute;left:37%;top:37%;width:26%;height:26%;border-radius:50%;background:rgba(255,255,255,.6);pointer-events:none}
.dam .lp{background:light-dark(#8a6230,#5d4522)}
.dam .lc::before{content:"";position:absolute;left:40%;top:40%;width:20%;height:20%;border-radius:50%;background:rgba(208,59,49,.6);pointer-events:none}`;

const spec={
  name:'Dames',alias:'Règles internationales',fam:'duel',ord:3,pal:'ochre',versus:true,noun:'partie',
  rule:'Damier de 10 × 10 : prise obligatoire et majoritaire, dames volantes. Prenez toutes les pièces adverses ou bloquez-les.',
  rules:`<ul><li>Damier de 10 × 10, vingt pions chacun sur les cases foncées. Vous avez les blancs et vous commencez.</li><li>Un pion avance d’une case en diagonale. Il prend en sautant par-dessus une pièce adverse voisine, en avant comme en arrière, et peut enchaîner plusieurs prises : c’est une rafle.</li><li>La prise est obligatoire, et il faut prendre le plus grand nombre de pièces possible ; une dame compte comme un pion.</li><li>Les pièces prises ne sont retirées qu’à la fin de la rafle, et on ne saute jamais deux fois la même pièce.</li><li>Un pion qui termine son coup sur la dernière rangée devient dame. La dame se déplace et prend à longue distance, et s’arrête sur n’importe quelle case libre après la pièce prise.</li><li>On gagne quand l’adversaire n’a plus de pièce ou ne peut plus jouer. La partie est nulle après 25 coups de chaque camp sans prise ni déplacement de pion.</li></ul><p>Touchez une de vos pièces : ses cases d’arrivée sont marquées d’un point, touchez ensuite la case voulue. Les pièces cerclées d’orange sont celles qui peuvent prendre. Si plusieurs rafles mènent à la même case, la première trouvée est jouée. Le dernier coup de l’ordinateur reste teinté, les pièces qu’il a prises marquées d’un point rouge.</p>`,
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
  hint(S){
    const st=S.st;if(st.res||st.turn!==HUM)return false;
    const m=think(st.b,HUM,8,400,0,st.quiet);
    if(!m)return false;
    S.sel=m.f;
    return m.t;
  },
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
