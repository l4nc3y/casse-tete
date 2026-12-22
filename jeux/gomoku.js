/* Casse-tête : Gomoku (famille duel). Goban n × n (11 ou 13), case i = rangée*n + colonne. Cinq pions alignés ou plus gagnent.
   Le joueur a les noirs (1) et commence, l'ordinateur les blancs (2).
   État : S.st = {b:[n*n], turn, last, who, n (pions posés), line (alignement gagnant), res} ; S.aim : intersection visée, hors annulation.
   Moteur : goban bordé de 4 cases (B), et pour chaque case vide, chaque camp et chaque direction, la figure qu'un pion y formerait (CA) :
   6 cinq, 5 quatre ouvert (deux cases gagnantes), 4 quatre, 3 trois ouvert, 2 trois fermé ou paire ouverte, 1 début, 0 rien. */
(()=>{
let CT;
const HUM=1,CPU=2,WIN=1e7,STOP={};
const T5=100000,T4=20000,T43=10000,T33=5000; /* cinq ; quatre imparable ; quatre et trois ; deux trois */
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const OFF=[-4,-3,-2,-1,1,2,3,4],POW=[1,3,9,27,81,243,729,2187],VAL=[0,3,22,200,170,0,0];
let CLS=null,NN=0,PW=0,B=null,CELLS=[],DL=[],CA=null,R=null,MX=null;
let nodes=0,deadline=0,kind=0,how='',timer=0,shownS=null,shownN=-1,two=false,drag=false;

/* ---------- figures : table des 3^8 voisinages d'une case sur une direction (0 vide, 1 ami, 2 bloqué) ---------- */
function cls(c){
  let v=CLS[c];if(v!==255)return v;
  const g=k=>((c/POW[k])|0)%3;
  let r=1,k=3;while(k>=0&&g(k)===1){r++;k--}
  k=4;while(k<8&&g(k)===1){r++;k++}
  if(r>=5)return CLS[c]=6;
  let n6=0,m=0;
  for(k=0;k<8;k++)if(!g(k)){const x=cls(c+POW[k]);if(x===6)n6++;else if(x>m)m=x}
  v=n6>1?5:n6===1?4:m===5?3:m===4||m===3?2:m===2?1:0;
  return CLS[c]=v;
}
function table(){if(CLS)return;CLS=new Uint8Array(6561).fill(255);for(let c=0;c<6561;c++)cls(c)}
function rate(j,p){
  const C=CA[p];let n5=0,n4=0,n3=0,s=0,m=0;
  for(let d=0;d<4;d++){
    const c=C[d][j];if(c>m)m=c;
    if(c===5)n5++;else if(c===4)n4++;else if(c===3)n3++;
    s+=VAL[c];
  }
  MX[p][j]=m;
  R[p][j]=m===6?T5:n5||n4>1?T4:n4&&n3?T43:n3>1?T33:s;
}
function upd(j,d){
  const dl=DL[d];let a=0,b=0;
  for(let k=0;k<8;k++){const v=B[j+OFF[k]*dl];if(v){a+=POW[k]*(v===1?1:2);b+=POW[k]*(v===2?1:2)}}
  a=CLS[a];b=CLS[b];
  if(CA[1][d][j]!==a){CA[1][d][j]=a;rate(j,1)}
  if(CA[2][d][j]!==b){CA[2][d][j]=b;rate(j,2)}
}
function around(i){for(let d=0;d<4;d++)for(let k=0;k<8;k++){const j=i+OFF[k]*DL[d];if(B[j]===0)upd(j,d)}}
function put(i,p){B[i]=p;around(i)}
function take(i){B[i]=0;for(let d=0;d<4;d++)upd(i,d);around(i)}
const toP=i=>(((i/NN)|0)+4)*PW+i%NN+4;
const toI=j=>(((j/PW)|0)-4)*NN+j%PW-4;
function load(b,n){
  table();NN=n;PW=n+8;
  const Z=PW*PW,tr=()=>[0,1,2,3].map(()=>new Uint8Array(Z));
  B=new Uint8Array(Z).fill(3);CELLS=[];DL=[1,PW,PW+1,PW-1];
  CA=[null,tr(),tr()];R=[null,new Int32Array(Z),new Int32Array(Z)];MX=[null,new Uint8Array(Z),new Uint8Array(Z)];
  for(let i=0;i<n*n;i++){const j=toP(i);CELLS.push(j);B[j]=b[i]}
  for(const j of CELLS)if(!B[j])for(let d=0;d<4;d++)upd(j,d);
}

/* ---------- coups à étudier pour p, du plus prometteur au moins bon ; kind dit la situation ----------
   1 gain immédiat, -1 deux cinq adverses (perdu), 2 un cinq à parer, 3 quatre imparable à faire, 4 trois ouvert à parer, 0 libre */
function moves(p,K){
  const o=3-p,A=R[p],O=R[o],o5=[];let own=-1,thr=false;
  for(const i of CELLS){
    if(B[i])continue;
    if(A[i]>=T5){kind=1;return[i]}
    if(O[i]>=T5)o5.push(i);else if(O[i]>=T4)thr=true;
    if(own<0&&A[i]>=T4)own=i;
  }
  if(o5.length){kind=o5.length>1?-1:2;return o5}
  if(own>=0){kind=3;return[own]}
  kind=thr?4:0;
  const L=[],V=[];
  for(const i of CELLS){
    if(B[i])continue;
    const v=A[i]+O[i]*.9;if(!v)continue;
    if(thr&&MX[p][i]<4&&MX[o][i]<4)continue; /* seules parades : boucher, ou attaquer par un quatre */
    if(L.length>=K&&v<=V[K-1])continue;
    let q=L.length;while(q>0&&V[q-1]<v)q--;
    L.splice(q,0,i);V.splice(q,0,v);
    if(L.length>K){L.pop();V.pop()}
  }
  return L;
}
function ev(p){
  const A=R[p],O=R[3-p];let s=0;
  for(const i of CELLS)if(!B[i])s+=Math.min(A[i],1500)*1.1-Math.min(O[i],1500);
  return Math.round(s);
}
function nm(p,depth,al,be,ply,K){
  if((++nodes&63)===0&&Date.now()>deadline)throw STOP;
  const M=moves(p,K),k=kind;
  if(k===1)return WIN-ply;
  if(k===-1)return -WIN+ply+1;
  if(k===3)return WIN-ply-2;
  if(!M.length)return 0;
  if((depth<=0&&k!==2)||ply>24)return ev(p);
  const nd=k===2?depth:depth-1; /* une réponse forcée ne coûte pas de profondeur */
  let best=-Infinity;
  for(const i of M){
    put(i,p);const v=-nm(3-p,nd,-be,-al,ply+1,K);take(i);
    if(v>best)best=v;
    if(v>al)al=v;
    if(al>=be)break;
  }
  return best;
}
/* suite de quatre : chaque coup de p menace un cinq, l'adversaire n'a qu'une réponse. Premier coup gagnant, ou -1 */
function vcf(p,ply){
  if((++nodes&31)===0&&Date.now()>deadline)throw STOP;
  const o=3-p;let own=-1,o5=-1,on=0,F=[];
  for(const i of CELLS){
    if(B[i])continue;
    if(R[p][i]>=T5)own=i;
    if(R[o][i]>=T5){o5=i;on++}
    if(MX[p][i]>=4)F.push(i);
  }
  if(own>=0)return own;
  if(on>1)return -1;
  if(on)F=F.filter(i=>i===o5);
  for(const i of F)if(R[p][i]>=T4)return i;
  if(ply>=9)return -1;
  F.sort((x,y)=>R[p][y]-R[p][x]);
  for(const i of F){
    put(i,p);
    const W=CELLS.filter(x=>!B[x]&&R[p][x]>=T5);let ok=W.length>1;
    if(W.length===1){put(W[0],o);ok=vcf(p,ply+1)>=0;take(W[0])}
    take(i);
    if(ok)return i;
  }
  return -1;
}
/* meilleur coup (case du goban bordé) ; le goban de travail est rendu dans l'état de départ */
function think(b,n,p,maxD,K,budget){
  load(b,n);how='';
  let order=moves(p,K+3);const k=kind;
  if(!order.length){const c=toP((n*n-1)/2);return B[c]?CELLS.find(i=>!B[i]):c}
  if(order.length===1||k===1||k===-1)return order[0];
  nodes=0;const t0=Date.now();
  deadline=t0+budget*.25;
  try{const m=vcf(p,0);if(m>=0){how='vcf';return m}}catch(e){if(e!==STOP)throw e;load(b,n)}
  let best=order[0];deadline=t0+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const i of order){
        put(i,p);const v=-nm(3-p,d-1,-Infinity,-a,1,K);take(i);
        if(v>a){a=v;bm=i}
      }
    }catch(e){if(e!==STOP)throw e;load(b,n);break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=WIN-60)break;
  }
  return best;
}
function cpuPick(b,n,diff){
  if(diff==='difficile')return toI(think(b,n,CPU,4,8,520));
  if(diff==='expert')return toI(think(b,n,CPU,12,10,620));
  /* facile et moyen : un seul coup d'avance, d'après les figures ; en facile, l'ordinateur ne voit pas toujours les menaces */
  load(b,n);
  const M=moves(CPU,1),easy=diff==='facile';
  if(kind===1||(kind===2&&!easy))return toI(M[0]);
  const blind=easy&&Math.random()<.45,sleepy=easy&&Math.random()<.1,lazy=easy&&Math.random()<.5;
  let best=-1,bv=-1;
  for(const i of CELLS){
    if(B[i])continue;
    let a=R[CPU][i],h=R[HUM][i];
    if(lazy)a=Math.min(a,220);
    if(h>=T5){if(sleepy)h=300}else if(blind)h=Math.min(h,150);
    const v=(a+h*(easy?.7:.85)+1)*(easy?.4+Math.random():.85+Math.random()*.3);
    if(v>bv){bv=v;best=i}
  }
  return best<0?-1:toI(best);
}

/* ---------- partie ---------- */
const initSt=n=>({b:new Array(n*n).fill(0),turn:HUM,last:-1,who:0,n:0,line:[],res:null});
function lineAt(b,n,i,p){
  const r0=(i/n)|0,c0=i%n,out=[];
  for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
    const L=[i];
    for(const s of [1,-1]){
      let r=r0+dr*s,c=c0+dc*s;
      while(r>=0&&r<n&&c>=0&&c<n&&b[r*n+c]===p){L.push(r*n+c);r+=dr*s;c+=dc*s}
    }
    if(L.length>=5)out.push(...L);
  }
  return[...new Set(out)];
}
function play(st,n,i,p){
  st.b[i]=p;st.last=i;st.who=p;st.n++;
  const L=lineAt(st.b,n,i,p);
  if(L.length){st.line=L;st.res=p===HUM?'win':'lose'}
  else if(st.n>=n*n)st.res='draw';
  else st.turn=3-p;
}
function after(S){
  CT.render();CT.save();
  if(S.st.res){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,350);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S)return;
    if(S.done||S.st.res||S.st.turn!==CPU||CT.view!=='game'){CT.busy=false;return}
    const st=S.st,i=cpuPick(st.b,S.p.n,S.diff);
    if(i>=0)play(st,S.p.n,i,CPU);else st.res='draw';
    CT.busy=false;
    after(S);
  },ms);
}
function mine(S,i){CT.snap();S.aim=-1;drag=false;play(S.st,S.p.n,i,HUM);after(S)}

/* ---------- affichage ---------- */
function render(S){
  const st=S.st,n=S.p.n,my=!S.done&&!st.res&&st.turn===HUM,aim=my&&two&&S.aim>=0&&!st.b[S.aim]?S.aim:-1;
  const anim=shownS===S&&st.n>shownN;shownS=S;shownN=st.n;
  let d='';for(let k=0;k<n;k++)d+=`M.5 ${k+.5}H${n-.5}M${k+.5} .5V${n-.5}`;
  const q=n>11?3:2,m=(n-1)/2,stars=[[q,q],[q,n-1-q],[n-1-q,q],[n-1-q,n-1-q],[m,m]];
  let h=`<svg class="ln" viewBox="0 0 ${n} ${n}" aria-hidden="true"><path d="${d}" class="l"/>${stars.map(([r,c])=>`<circle cx="${c+.5}" cy="${r+.5}" r=".11"/>`).join('')}${aim>=0?`<path class="a" d="M.5 ${((aim/n)|0)+.5}H${n-.5}M${aim%n+.5} .5V${n-.5}"/>`:''}</svg>`;
  const wl=new Set(st.line);
  for(let i=0;i<n*n;i++){
    const v=st.b[i];let cl='cell',inner='';
    if(v){
      inner=`<i class="s${v}"></i>`;
      if(anim&&i===st.last)cl+=' nw';
      if(i===st.last&&v===CPU&&!st.res)cl+=' last';
      if(wl.size)cl+=wl.has(i)?' wl':' dim';
    }else if(i===aim){cl+=' aim';inner='<i class="s1"></i>'}
    if(i===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${i}" style="--d:${((i/n)|0)+i%n}">${inner}</div>`;
  }
  CT.board.className='gmk'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  let t;
  if(st.res==='win')t='cinq alignés, vous gagnez';
  else if(st.res==='lose')t='l’ordinateur aligne cinq';
  else if(st.res)t='goban plein, match nul';
  else if(st.turn===CPU)t='l’ordinateur joue';
  else t=!two?'à vous (noir)':aim<0?'touchez pour viser':'touchez encore pour poser';
  CT.sub(`${LV[S.diff]||S.diff} · ${t}`);
}

/* ---------- aide graduée ---------- */
/* pions du camp p qui forment, avec la case j, une figure de rang au moins min */
function stones(j,p,min){
  const o=[];
  for(let d=0;d<4;d++){
    if(CA[p][d][j]<min)continue;
    for(const s of [1,-1])for(let k=1;k<5;k++){const v=B[j+s*k*DL[d]];if(v===p)o.push(toI(j+s*k*DL[d]));else if(v)break}
  }
  return[...new Set(o)];
}
/* carré de 5 × 5 autour d'une case, pour situer sans montrer */
function around5(i,n){
  const r0=Math.max(0,Math.min(n-5,((i/n)|0)-1)),c0=Math.max(0,Math.min(n-5,i%n-3)),o=[];
  for(let r=r0;r<r0+5;r++)for(let c=c0;c<c0+5;c++)o.push(r*n+c);
  return o;
}
function explain(S){
  const st=S.st,n=S.p.n;if(S.done||st.res||st.turn!==HUM)return null;
  const label='Jouer ce coup';
  const mk=i=>S=>{const s=S.st;if(S.done||s.res||s.turn!==HUM||s.b[i])return false;mine(S,i);return i};
  if(!st.n){
    const c=(n*n-1)/2;
    return{steps:[{text:'Le goban est vide. Un pion posé près du <b>centre</b> peut servir dans toutes les directions.',zone:[-1,0,1].flatMap(r=>[-1,0,1].map(k=>c+r*n+k))},{text:'Le point central est le plus libre de tous : commencez là.',focus:[c]}],apply:mk(c),label};
  }
  load(st.b,n);
  const at=(p,v)=>CELLS.filter(i=>!B[i]&&R[p][i]>=v);
  /* 1. gagner tout de suite */
  const w=at(HUM,T5);
  if(w.length){
    const z=stones(w[0],HUM,6),i=toI(w[0]);
    return{steps:[{text:'Vous pouvez <b>gagner tout de suite</b> : il ne manque qu’un pion à cet alignement.',zone:z},{text:'Posez le cinquième pion ici.',zone:z,focus:[i]}],apply:mk(i),label};
  }
  /* 2. parer un cinq */
  const l=at(CPU,T5);
  if(l.length){
    const z=[...new Set(l.flatMap(j=>stones(j,CPU,6)))],i=toI(l[0]);
    return l.length===1?{steps:[{text:'<b>Danger</b> : l’ordinateur a quatre pions en ligne et gagne au prochain coup.',zone:z},{text:'Une seule case complète son alignement : occupez-la avant lui.',zone:z,focus:[i]}],apply:mk(i),label}
      :{steps:[{text:'L’ordinateur a <b>deux façons</b> d’aligner cinq pions au prochain coup.',zone:z},{text:'Vous ne pouvez en boucher qu’une : bouchez-en une, en espérant qu’il manque l’autre.',zone:z,focus:l.map(toI)}],apply:mk(i),label};
  }
  /* 3. quatre imparable */
  const f=at(HUM,T4);
  if(f.length){
    const j=f[0],z=stones(j,HUM,4),i=toI(j);
    return{steps:[{text:'Vous pouvez créer un <b>quatre imparable</b> : deux cases gagnantes à la fois.',zone:z},{text:f.length>1?'Plusieurs cases conviennent. Laquelle laisse deux façons d’aligner cinq pions ?':'Une case prolonge ces pions et laisse deux façons d’en aligner cinq.',zone:z,focus:f.slice(0,3).map(toI)},
      {text:'Posez ici : l’ordinateur ne pourra boucher qu’une des deux cases gagnantes, et vous prendrez l’autre.',zone:z,focus:[i]}],apply:mk(i),label};
  }
  const thr=at(CPU,T4),tz=[...new Set(thr.flatMap(j=>stones(j,CPU,4)))];
  const best=think(st.b,n,HUM,8,9,320),forced=how==='vcf';if(best===undefined)return null;
  const i=toI(best),a=R[HUM][best],h=R[CPU][best],ma=MX[HUM][best],mh=MX[CPU][best],parts=[];
  /* ce que fait vraiment le coup choisi */
  if(a>=T43)parts.push('il forme un quatre et un trois ouvert à la fois, deux menaces que l’ordinateur ne peut guère parer ensemble');
  else if(a>=T33)parts.push('il forme deux trois ouverts à la fois : l’ordinateur ne pourra en arrêter qu’un');
  else if(ma===4)parts.push('il aligne quatre pions, et l’ordinateur doit répondre aussitôt');
  else if(ma===3)parts.push('il forme un trois ouvert, qui menace de devenir un quatre imparable');
  const open3=thr.some(j=>MX[CPU][j]===5); /* sinon : deux quatre à la fois */
  if(h>=T4)parts.push(open3?'il ferme le trois ouvert de l’ordinateur':'il occupe la case où l’ordinateur aurait formé deux quatre à la fois');
  else if(h>=T33)parts.push('il occupe la case où l’ordinateur aurait eu une double menace');
  else if(mh===4)parts.push('il empêche l’ordinateur d’aligner quatre pions');
  else if(mh===3)parts.push('il prive l’ordinateur d’un trois ouvert');
  if(!parts.length)parts.push(ma===2?'il prépare un trois ouvert ou un quatre pour le coup suivant':'d’après l’analyse sur plusieurs coups d’avance, c’est le coup le plus solide');
  const last={text:`Posez ici : ${parts.join(', et ')}.${forced?' C’est le début d’une <b>suite de quatre</b> : chaque coup oblige l’ordinateur à répondre, jusqu’au gain.':''}`,focus:[i]};
  const val=j=>R[HUM][j]+R[CPU][j]*.9;
  const others=CELLS.filter(j=>!B[j]&&j!==best&&val(j)>0&&(!thr.length||MX[CPU][j]>=4||MX[HUM][j]>=4)).sort((x,y)=>val(y)-val(x));
  const cand=[best,...others].slice(0,3).map(toI);
  /* 4. trois ouvert adverse */
  if(thr.length)return{steps:[
    {text:open3?'<b>Danger</b> : l’ordinateur a un trois ouvert. Sans réponse, il en fera un quatre à deux issues, impossible à arrêter.':'<b>Danger</b> : au croisement de ces pions, l’ordinateur peut former deux quatre d’un seul coup.',zone:tz},
    {text:forced||(ma>=4&&h<T4)?'Vous pouvez boucher, ou contre-attaquer par un quatre, qui l’oblige à répondre d’abord. Comparez ces cases.':'Bouchez cet alignement, de préférence là où votre pion sert aussi les vôtres. Comparez ces cases.',zone:tz,focus:cand},
    last],apply:mk(i),label};
  /* 5. attaque ou construction */
  let s1;const near=around5(i,n);
  if(forced)s1={text:'Vous avez l’initiative : cherchez une <b>suite de quatre</b>, dont chaque coup force la réponse de l’ordinateur.',zone:near};
  else if(a>=T33)s1={text:'Cherchez une case qui crée <b>deux menaces</b> à la fois, au croisement de deux alignements.',zone:near};
  else if(h>=T33)s1={text:'L’ordinateur prépare une <b>double menace</b> au croisement de deux alignements : cherchez ce croisement.',zone:near};
  else if(ma===3)s1={text:'Cherchez à former un <b>trois ouvert</b> : trois pions alignés, libres des deux côtés.',zone:near};
  else if(mh>=3)s1={text:'Pensez à la défense : l’ordinateur peut former un trois ouvert ou un quatre dans cette zone.',zone:near};
  else s1={text:'Pas de menace immédiate. Placez vos pions pour qu’ils se croisent sur <b>plusieurs directions</b>, près des autres.',zone:near};
  return{steps:[s1,{text:cand.length>1?'Comparez ces cases : ce sont les plus actives.':'Une case se détache.',zone:near,focus:cand},last],apply:mk(i),label};
}

const CSS=`
#app.gm-gomoku{--sc1:light-dark(#dfe7ee,#25313f);--sc2:light-dark(#93a6b8,#0d131b);--sx:var(--tx-grain);--mk:light-dark(rgba(45,70,95,.12),rgba(170,200,235,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'%3E%3Cg fill='none' stroke='%23000' stroke-width='2.4'%3E%3Ccircle cx='60' cy='60' r='54'/%3E%3Ccircle cx='60' cy='60' r='38'/%3E%3Ccircle cx='60' cy='60' r='22'/%3E%3Ccircle cx='0' cy='30' r='54'/%3E%3Ccircle cx='0' cy='30' r='38'/%3E%3Ccircle cx='120' cy='30' r='54'/%3E%3Ccircle cx='120' cy='30' r='38'/%3E%3C/g%3E%3C/svg%3E") center/120px 60px}
.gmk{display:grid;grid-template-columns:repeat(var(--n),var(--cs));grid-auto-rows:var(--cs);padding:7px;border-radius:7px;background:var(--tx-bois),linear-gradient(160deg,light-dark(#f0c983,#c99a55),light-dark(#d9a458,#9c6f35));box-shadow:inset 0 1.5px 0 rgba(255,245,215,.7),inset 0 -2px 0 rgba(90,50,5,.3),0 9px 0 -1px light-dark(#a3712f,#5f4019),0 10px 0 0 rgba(60,30,0,.45),0 30px 36px -8px var(--shd)}
.gmk .ln{position:absolute;left:7px;top:7px;width:calc(100% - 14px);height:calc(100% - 14px);pointer-events:none}
.gmk .ln .l{stroke:#4a2c0c;stroke-width:.036;stroke-opacity:.85;fill:none;stroke-linecap:square}
.gmk .ln circle{fill:#4a2c0c}
.gmk .ln .a{stroke:#c2341c;stroke-width:.07;fill:none}
.gmk .cell{position:relative;display:grid;place-items:center;border-radius:50%}
.gmk .cell i{width:90%;height:90%;border-radius:50%;pointer-events:none}
.gmk .s1{background:radial-gradient(circle at 34% 26%,#8c959d 0,#3a4147 24%,#15181b 64%);box-shadow:0 2px 3px rgba(50,25,0,.6)}
.gmk .s2{background:radial-gradient(circle at 34% 26%,#fff 0,#f8f8f3 40%,#cfcfc4 84%,#b4b4a7);box-shadow:0 2px 3px rgba(50,25,0,.6)}
.gmk .aim i{opacity:.55;box-shadow:0 0 0 2.5px #c2341c}
.gmk .last::after{content:"";position:absolute;left:37%;top:37%;width:26%;height:26%;border-radius:50%;background:#e0482c;pointer-events:none}
.gmk .wl i{box-shadow:0 0 0 2.5px #ff7a2e,0 0 12px 3px rgba(255,130,50,.85)}
.gmk .dim i{opacity:.5}
.gmk .nw i{animation:gmkin .2s ease-out both}
@keyframes gmkin{from{transform:scale(1.45);opacity:.2}}
@media(prefers-reduced-motion:reduce){.gmk .nw i{animation:none}}`;

const vp=(x,y,w)=>`<circle cx="${x+.6}" cy="${y+1.8}" r="8" fill="#3a1f04" fill-opacity=".45"/><circle cx="${x}" cy="${y}" r="8" fill="url(#v-gomoku-${w?'w':'n'})"/>`;
const spec={
  name:'Gomoku',alias:'Cinq à la suite',fam:'duel',ord:5,pal:'slate',versus:true,noun:'partie',toolsLive:true,
  rule:'Posez vos pions sur le goban : le premier qui en aligne cinq gagne.',
  rules:`<ul><li>Vous avez les noirs et vous commencez. Chacun pose à son tour un pion sur une intersection libre ; les pions ne bougent plus.</li><li>Le premier qui aligne cinq pions ou plus, en ligne, en colonne ou en diagonale, gagne.</li><li>Si le goban est plein sans alignement, la partie est nulle.</li><li>À connaître : un <b>trois ouvert</b> (trois pions libres des deux côtés) menace de devenir un quatre à deux issues, qu’on ne peut plus arrêter. Il faut y répondre tout de suite.</li></ul><p>Touchez une intersection pour y poser un pion. Quand les intersections sont trop serrées pour le doigt, la pose se fait en deux temps : un premier toucher vise (faites glisser pour ajuster), un second au même endroit, ou le bouton Poser, confirme. Le dernier pion de l’ordinateur porte un point rouge.</p><p>Goban de 11 × 11 en facile et moyen, de 13 × 13 en difficile et expert. En facile, l’ordinateur oublie une partie de vos menaces ; en moyen, il les pare toutes sans calculer plus loin ; ensuite il prévoit plusieurs coups et cherche les suites forcées.</p>`,
  vignette:`<defs><linearGradient id="v-gomoku-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f4d08c"/><stop offset="1" stop-color="#cf9548"/></linearGradient><radialGradient id="v-gomoku-n" cx=".35" cy=".27" r=".8"><stop stop-color="#98a2aa"/><stop offset=".4" stop-color="#353c42"/><stop offset="1" stop-color="#0e1113"/></radialGradient><radialGradient id="v-gomoku-w" cx=".35" cy=".27" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#f3f3ec"/><stop offset="1" stop-color="#b9b9ac"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-gomoku-b)"/><path d="M12 0v96M30 0v96M48 0v96M66 0v96M84 0v96M0 12h96M0 30h96M0 48h96M0 66h96M0 84h96" stroke="#5a360f" stroke-width="1.3" stroke-opacity=".8"/><path d="M12 84L84 12" stroke="#ff7a2e" stroke-width="7" stroke-opacity=".75" stroke-linecap="round"/>${vp(12,84)}${vp(30,66)}${vp(48,48)}${vp(66,30)}${vp(84,12)}${vp(30,48,1)}${vp(48,66,1)}${vp(48,30,1)}${vp(66,48,1)}${vp(66,66)}${vp(30,30,1)}`,
  glyph:`<path d="M10 4v40M19.3 4v40M28.6 4v40M38 4v40M4 10h40M4 19.3h40M4 28.6h40M4 38h40" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/><g fill="#fff"><circle cx="10" cy="38" r="4.4"/><circle cx="19.3" cy="28.6" r="4.4"/><circle cx="28.6" cy="19.3" r="4.4"/><circle cx="38" cy="10" r="4.4"/></g><g fill="none" stroke="#fff" stroke-width="1.8"><circle cx="19.3" cy="19.3" r="3.6"/><circle cx="28.6" cy="28.6" r="3.6"/></g>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:d=>({n:d==='facile'||d==='moyen'?11:13}),
  init:p=>({st:initSt(p.n),aim:-1}),
  render,
  fit(S,W,H){
    const n=S.p.n,cs=Math.max(16,Math.min(54,Math.floor((Math.min(W,H-8)-14)/n)));
    CT.cs=cs;two=cs<28;
    CT.board.style.cssText=`--n:${n};--cs:${cs}px`;
  },
  tools(S,{undo,hint}){
    return `<div class="trow">${undo}${two?CT.tb('g','u-check','Poser',`data-x="pose"${S.aim>=0&&S.st.turn===HUM?'':' disabled'}`):''}${hint}</div>`;
  },
  act(S,x){const st=S.st;if(x==='pose'&&!S.done&&!st.res&&st.turn===HUM&&S.aim>=0&&!st.b[S.aim])mine(S,S.aim)},
  down(S,e){
    const st=S.st;if(S.done||st.res||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');if(!t)return;
    const i=+t.dataset.i;if(st.b[i])return;
    if(!two||S.aim===i){mine(S,i);return}
    S.aim=i;drag=true;CT.capture(e);CT.render();
  },
  move(S,e){
    if(!drag||!two||S.st.turn!==HUM)return;
    const t=CT.cellAt(e);if(!t)return;
    const i=+t.dataset.i;if(i===S.aim||S.st.b[i])return;
    S.aim=i;CT.render();
  },
  up(){drag=false},
  explain,
  result:S=>S.st.res||null,
  endText(S){const st=S.st;return st.res==='draw'?'Le goban est plein, sans alignement de cinq.':`Partie jouée en ${Math.ceil(st.n/2)} coups.`},
  afterUndo(S){S.aim=-1;drag=false;shownS=S;shownN=S.st.n},
  resumed(S){
    clearTimeout(timer);timer=0;drag=false;S.aim=-1;CT.busy=false;
    if(!S.done&&!S.st.res&&S.st.turn===CPU)cpuLater(S,500);
  }
};
(window.CTQ=window.CTQ||[]).push(['gomoku',spec]);
})();
