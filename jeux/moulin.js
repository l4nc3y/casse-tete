/* Casse-tête : Moulin, jeu des neuf pions (famille duel). 24 points : i = carré*8 + k, carré 0 dehors, 2 dedans ;
   k de 0 à 7 dans le sens horaire depuis le coin en haut à gauche (pair : coin, impair : milieu de côté).
   Camps : 1 joueur (clair, commence), 2 ordinateur (foncé).
   État : S.st = {b:[24], hd:[0, à poser joueur, à poser ordinateur], turn, rm (1 : le joueur doit retirer un pion),
   last:{p,f,t,x}, n, quiet (coups sans prise ni pose), seen (positions depuis la dernière prise ou pose), res, why} ; S.sel hors annulation.
   Coup de la recherche, sur un entier : départ f, arrivée t, pion retiré x, chacun + 1 (0 : aucun). */
(()=>{
let CT;
const HUM=1,CPU=2,WIN=100000,STOP={},QUIET=50;
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const PX=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
const XY=[],ADJ=[],MILLS=[];
for(let i=0;i<24;i++){
  const r=i>>3,k=i&7,h=(3-r)*41/3;
  XY.push([50+PX[k][0]*h,50+PX[k][1]*h]);
  const a=[r*8+(k+1)%8,r*8+(k+7)%8];
  if(k&1){if(r>0)a.push(i-8);if(r<2)a.push(i+8)}
  ADJ.push(a);
}
for(let r=0;r<3;r++)for(const s of [0,2,4,6])MILLS.push([r*8+s,r*8+s+1,r*8+(s+2)%8]);
for(const k of [1,3,5,7])MILLS.push([k,k+8,k+16]);
/* pour chaque point, les deux autres points de ses deux moulins */
const MT=[];for(let i=0;i<24;i++)MT.push(MILLS.filter(m=>m.includes(i)).map(m=>m.filter(x=>x!==i)));
let nodes=0,deadline=0,timer=0,shownS=null,shownN=-1;

/* ---------- règles ---------- */
const enc=(f,t,x)=>(f+1)|(t+1)<<5|(x+1)<<10,F=m=>(m&31)-1,T=m=>((m>>5)&31)-1,X=m=>((m>>10)&31)-1;
/* un pion de p arrivant en t (venu de f, ou -1) fermerait-il un moulin ? */
function closes(b,t,p,f){for(const [a,c] of MT[t])if(b[a]===p&&b[c]===p&&a!==f&&c!==f)return true;return false}
function removable(b,o){
  const all=[],free=[];
  for(let i=0;i<24;i++)if(b[i]===o){all.push(i);if(!closes(b,i,o,-1))free.push(i)}
  return free.length?free:all;
}
function count(b,p){let c=0;for(let i=0;i<24;i++)if(b[i]===p)c++;return c}
/* tous les coups de p, prises d'abord */
function gen(b,hd,p){
  const out=[],cap=[],o=3-p;let rem=null;
  const add=(f,t)=>{
    if(closes(b,t,p,f)){
      if(!rem)rem=removable(b,o);
      if(rem.length){for(const x of rem)cap.push(enc(f,t,x));return}
    }
    out.push(enc(f,t,-1));
  };
  if(hd[p]>0){for(let t=0;t<24;t++)if(!b[t])add(-1,t)}
  else{
    const fly=count(b,p)<=3;
    for(let f=0;f<24;f++){
      if(b[f]!==p)continue;
      if(fly){for(let t=0;t<24;t++)if(!b[t])add(f,t)}
      else for(const t of ADJ[f])if(!b[t])add(f,t);
    }
  }
  return cap.length?cap.concat(out):out;
}
/* t = -1 : retrait seul */
function make(b,hd,p,m){
  const f=F(m),t=T(m),x=X(m);
  if(t>=0){if(f<0)hd[p]--;else b[f]=0;b[t]=p}
  if(x>=0)b[x]=0;
}
function unmake(b,hd,p,m){
  const f=F(m),t=T(m),x=X(m);
  if(x>=0)b[x]=3-p;
  if(t>=0){b[t]=0;if(f<0)hd[p]++;else b[f]=p}
}

/* ---------- évaluation et recherche ---------- */
function ev(b,hd,p){
  const o=3-p;let cp=0,co=0,mp=0,mo=0,s=0;
  for(let i=0;i<24;i++){
    const v=b[i];if(!v)continue;
    let e=0;for(const y of ADJ[i])if(!b[y])e++;
    if(v===p){cp++;mp+=e}else{co++;mo+=e}
  }
  if(!hd[p]&&cp>3&&!mp)return -WIN/2;
  for(const [x,y,z] of MILLS){
    const a=(b[x]===p)+(b[y]===p)+(b[z]===p),c=(b[x]===o)+(b[y]===o)+(b[z]===o);
    if(a===3)s+=14;else if(a===2&&!c)s+=10;
    if(c===3)s-=14;else if(c===2&&!a)s-=10;
  }
  return s+(cp+hd[p]-co-hd[o])*100+(mp-mo)*3;
}
function nm(b,hd,p,depth,al,be,ply){
  if((++nodes&255)===0&&Date.now()>deadline)throw STOP;
  if(count(b,p)+hd[p]<3)return -WIN+ply;
  if(depth<=0)return ev(b,hd,p);
  const ms=gen(b,hd,p);if(!ms.length)return -WIN+ply;
  let best=-Infinity;
  for(const m of ms){
    make(b,hd,p,m);const v=-nm(b,hd,3-p,depth-1,-be,-al,ply+1);unmake(b,hd,p,m);
    if(v>best)best=v;
    if(v>al)al=v;
    if(al>=be)break;
  }
  return best;
}
const keyOf=(b,turn)=>parseInt(Array.from(b).join(''),3).toString(36)+turn;
/* noise > 0 : fenêtre pleine et bruit (niveaux faibles). Une position déjà vue vaut moins : l'ordinateur ne tourne pas en rond quand il mène */
function think(st,p,ms,maxD,budget,noise){
  if(ms.length<2)return ms.length?ms[0]:0;
  const b=Int8Array.from(st.b),hd=st.hd.slice();
  let order=ms.slice();
  if(!noise)CT.shuffle(order).sort((x,y)=>(X(y)>=0)-(X(x)>=0));
  let best=order[0];
  nodes=0;deadline=Date.now()+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const m of order){
        make(b,hd,p,m);
        let v=-nm(b,hd,3-p,d-1,-Infinity,noise?Infinity:-a,1);
        if(v>0&&v<WIN/2&&st.seen.length&&st.seen.includes(keyOf(b,3-p)))v*=.3;
        unmake(b,hd,p,m);
        if(noise)v+=Math.random()*noise;
        if(v>a){a=v;bm=m}
      }
    }catch(e){if(e!==STOP)throw e;break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=WIN-100)break;
  }
  return best;
}
function cpuPick(st,diff){
  const ms=gen(st.b,st.hd,CPU);
  if(diff==='facile')return think(st,CPU,ms,1,200,60);
  if(diff==='moyen')return think(st,CPU,ms,2,300,16);
  if(diff==='difficile')return think(st,CPU,ms,4,550,0);
  return think(st,CPU,ms,16,620,0);
}

/* ---------- partie ---------- */
const initSt=()=>({b:new Array(24).fill(0),hd:[0,9,9],turn:HUM,rm:0,last:null,n:0,quiet:0,seen:[],res:null,why:''});
function endTurn(st,p){
  const o=3-p,L=st.last;
  st.turn=o;
  if(L.f<0||L.x>=0){st.quiet=0;st.seen=[]}else st.quiet++;
  if(count(st.b,o)+st.hd[o]<3){st.res=p===HUM?'win':'lose';st.why='deux';return}
  if(!gen(st.b,st.hd,o).length){st.res=p===HUM?'win':'lose';st.why='bloque';return}
  const k=keyOf(st.b,o),rep=st.seen.filter(x=>x===k).length;st.seen.push(k);
  if(rep>=2){st.res='draw';st.why='tour'}
  else if(st.quiet>=QUIET){st.res='draw';st.why='calme'}
}
function putDown(st,f,t,p){
  const mill=closes(st.b,t,p,f);
  if(f<0)st.hd[p]--;else st.b[f]=0;
  st.b[t]=p;st.last={p,f,t,x:-1};st.n++;
  if(mill&&removable(st.b,3-p).length)st.rm=1;else endTurn(st,p);
}
function takeOff(st,x,p){st.b[x]=0;st.last.x=x;st.rm=0;st.n++;endTurn(st,p)}
function play(st,m,p){
  if(T(m)>=0)putDown(st,F(m),T(m),p);
  if(st.rm&&X(m)>=0)takeOff(st,X(m),p);
}
function after(S){
  CT.render();CT.save();
  if(S.st.res){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,450);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S)return;
    if(S.done||S.st.res||S.st.turn!==CPU||CT.view!=='game'){CT.busy=false;return}
    const m=cpuPick(S.st,S.diff);
    if(m)play(S.st,m,CPU);else{S.st.res='win';S.st.why='bloque'}
    CT.busy=false;
    after(S);
  },ms);
}

/* ---------- affichage ---------- */
/* phase d'un camp : 0 pose, 1 déplacement, 2 saut */
const phase=(st,p)=>st.hd[p]>0?0:count(st.b,p)>3?1:2;
/* pion sélectionné, ou le seul qui puisse jouer */
function selOf(S,ms){
  const fr=[...new Set(ms.map(F))];
  return fr.includes(S.sel)?S.sel:fr.length===1?fr[0]:-1;
}
function render(S){
  const st=S.st,b=st.b,my=!S.done&&!st.res&&st.turn===HUM,rm=my&&!!st.rm,ph=phase(st,HUM);
  const anim=shownS===S&&st.n>shownN&&st.last&&(st.last.x<0||st.last.p===CPU);shownS=S;shownN=st.n;
  const ms=my&&!rm?gen(b,st.hd,HUM):[],sel=my&&!rm&&ph?selOf(S,ms):-1;
  const can=new Set(ph&&!rm?ms.map(F):[]),dest=new Set(sel<0?[]:ms.filter(m=>F(m)===sel).map(T)),out=new Set(rm?removable(b,CPU):[]);
  const L=st.last&&st.last.p===CPU&&!S.done?st.last:null;
  const mill=new Set();
  if(st.last&&(rm||st.last.x>=0))for(const [a,c] of MT[st.last.t]){const v=b[st.last.t];if(v&&b[a]===v&&b[c]===v)[a,c,st.last.t].forEach(x=>mill.add(x))}
  let lines='';
  for(const m of MILLS)if(m.every(x=>mill.has(x))){const p=XY[m[0]],q=XY[m[2]];lines+=`<path class="gl" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}"/>`}
  const sq=h=>`M${50-h} ${50-h}H${50+h}V${50+h}H${50-h}z`,d=sq(41)+sq(82/3)+sq(41/3)+`M50 9V${50-41/3}M50 ${50+41/3}V91M9 50H${50-41/3}M${50+41/3} 50H91`;
  let h=`<svg class="ln" viewBox="0 0 100 100" aria-hidden="true"><path class="l2" d="${d}"/><path class="l1" d="${d}"/>${lines}</svg>`;
  for(let i=0;i<24;i++){
    const v=b[i],[x,y]=XY[i];let cl='cell pt',inner='<u></u>',mv='';
    if(v){
      inner+=`<i class="s${v}"></i>`;
      if(i===sel)cl+=' sel';else if(can.has(i))cl+=' can';
      if(out.has(i))cl+=' out';
      if(mill.has(i))cl+=' mil';
      if(anim&&i===st.last.t){
        if(st.last.f>=0){const q=XY[st.last.f];cl+=' go';mv=`;--dx:${(q[0]-x).toFixed(2)};--dy:${(q[1]-y).toFixed(2)}`}else cl+=' nw';
      }
    }else if(dest.has(i)){cl+=' mv';inner+='<b></b>'}
    if(L){
      if(i===L.t)cl+=' last';
      if(i===L.f)cl+=' from';
      if(i===L.x)cl+=' gone';
    }
    if(i===CT.flash)cl+=' flash';
    h+=`<div class="${cl}" data-i="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--d:${i>>1}${mv}">${inner}</div>`;
  }
  const tray=(p,who)=>{
    const n=st.hd[p];let s='';for(let k=0;k<n;k++)s+=`<i class="s${p}"></i>`;
    return `<div class="tr"><span>${who}</span><div>${s}</div><span>${n?`${n} à poser`:`${count(b,p)} pions`}</span></div>`;
  };
  CT.board.className='mou'+(S.done&&S.result==='win'?' won':'');
  CT.board.innerHTML=tray(CPU,'Ordi')+`<div class="sq">${h}</div>`+tray(HUM,'Vous');
  CT.flash=-1;
  let t;
  if(st.res==='win')t='Vous gagnez';
  else if(st.res==='lose')t='L’ordinateur gagne';
  else if(st.res)t='Partie nulle';
  else if(st.turn===CPU)t='L’ordinateur joue';
  else if(rm)t='Moulin ! Retirez un pion';
  else if(ph===0)t=`Posez un pion (reste ${st.hd[HUM]})`;
  else if(ph===1)t=sel<0?'Déplacez un pion d’un point':'Vers quel point voisin ?';
  else t='Sautez sur un point libre';
  CT.sub(`${t} · ${LV[S.diff]||S.diff}`);
}

/* ---------- aide graduée ---------- */
const uniq=a=>[...new Set(a)];
/* alignements de deux pions de p dont le troisième point est libre : [{on:[a,c], t}] */
function pairs(b,p){
  const o=[];
  for(const m of MILLS){const on=m.filter(x=>b[x]===p),e=m.filter(x=>!b[x]);if(on.length===2&&e.length===1)o.push({on,t:e[0]})}
  return o;
}
function explain(S){
  const st=S.st;if(S.done||st.res||st.turn!==HUM)return null;
  const b=st.b,label='Jouer ce coup';
  const cp=pairs(b,CPU);
  /* pourquoi retirer le pion x */
  const whyX=x=>{
    const l=gen(b,st.hd,CPU).filter(m=>X(m)>=0),on=cp.filter(q=>q.on.includes(x));
    if(on.some(q=>l.some(m=>T(m)===q.t&&F(m)!==x)))return 'il faisait partie d’un moulin que l’ordinateur pouvait fermer au prochain coup';
    if(on.length)return 'il formait avec un autre pion le début d’un moulin';
    const e=ADJ[x].filter(y=>!b[y]).length;
    return ADJ[x].length===4?'il tient un croisement, d’où partent quatre chemins':e>=2?'c’est un pion encore mobile':'d’après l’analyse sur plusieurs coups d’avance, c’est le plus utile à l’ordinateur';
  };
  /* 0. moulin formé : choisir le pion à retirer */
  if(st.rm){
    const R=removable(b,CPU),x=X(think(st,HUM,R.map(i=>enc(-1,-1,i)),12,300,0)),inP=R.filter(i=>i!==x&&cp.some(q=>q.on.includes(i)));
    const cand=[x,...inP,...R.filter(i=>i!==x&&!inP.includes(i))].slice(0,3);
    return{steps:[
      {text:'Moulin formé : retirez un pion adverse, <b>hors moulin</b> si possible. Cherchez celui qui aide le plus l’ordinateur.',zone:R},
      {text:R.length>1?'Les plus gênants sont ceux qui préparent un moulin ou qui vous barrent la route.':'Un seul pion peut être retiré.',focus:cand},
      {text:`Retirez ce pion : ${whyX(x)}.`,focus:[x]}
    ],apply:S=>{const s=S.st;if(S.done||s.res||!s.rm||s.b[x]!==CPU)return false;CT.snap();S.sel=-1;takeOff(s,x,HUM);after(S);return x},label:'Retirer ce pion'};
  }
  const ms=gen(b,st.hd,HUM);if(!ms.length)return null;
  const m=think(st,HUM,ms,12,320,0),f=F(m),t=T(m),x=X(m),ph=phase(st,HUM);
  const apply=S=>{
    const s=S.st;if(S.done||s.res||s.rm||s.turn!==HUM||!gen(s.b,s.hd,HUM).includes(m))return false;
    CT.snap();S.sel=-1;play(s,m,HUM);after(S);return t;
  };
  const foc=m=>F(m)<0?[T(m)]:[F(m),T(m)],act=f<0?'Posez un pion ici':'Déplacez ce pion vers l’autre point cerclé';
  if(uniq(ms.map(m=>m&1023)).length===1)return{steps:[{text:'Vous n’avez qu’<b>un seul coup</b> possible.',focus:foc(m)}],apply,label};
  /* situation après le coup choisi */
  const b2=b.slice(),hd2=st.hd.slice();make(b2,hd2,HUM,m);
  const danger=uniq(gen(b,st.hd,CPU).filter(m=>X(m)>=0).map(T)),left=uniq(gen(b2,hd2,CPU).filter(m=>X(m)>=0).map(T));
  const next=uniq(gen(b2,hd2,HUM).filter(m=>X(m)>=0).map(T)),mine=uniq(ms.filter(m=>X(m)>=0).map(T));
  const parts=[];
  if(x>=0)parts.push(`vous fermez un <b>moulin</b>. Retirez alors l’autre pion désigné : ${whyX(x)}`);
  if(danger.includes(t))parts.push('vous bouchez le point où l’ordinateur allait fermer un moulin');
  if(x<0&&next.length>1)parts.push('vous menacez de fermer un moulin à deux endroits, et l’ordinateur ne pourra en boucher qu’un');
  else if(x<0&&next.length===1)parts.push('vous pourrez fermer un moulin au coup suivant');
  if(!parts.length){
    if(ADJ[t].length===4)parts.push('ce croisement ouvre quatre chemins, vos pions y restent mobiles');
    else parts.push('d’après l’analyse sur plusieurs coups d’avance, c’est le coup le plus solide');
  }
  let why=`${act} : ${parts.join(' ; de plus, ')}.`;
  if(left.length)why+=' L’ordinateur pourra tout de même fermer un moulin, mais les autres coups sont jugés moins bons.';
  else if(danger.length&&!danger.includes(t))why+=' L’ordinateur ne pourra plus fermer le moulin qu’il préparait.';
  const last={text:why,focus:x>=0?[...foc(m),x]:foc(m)};
  /* coups distincts, classés selon la position obtenue */
  const val=q=>{const c=b.slice(),h=st.hd.slice();make(c,h,HUM,q);return ev(c,h,HUM)-(gen(c,h,CPU).some(z=>X(z)>=0)?90:0)};
  const seen=new Set([m&1023]),alt=[];
  for(const q of ms){const k=q&1023;if(!seen.has(k)){seen.add(k);alt.push([q,val(q)])}}
  alt.sort((p,q)=>q[1]-p[1]);
  const cand=uniq([m,...alt.slice(0,2).map(q=>q[0])].flatMap(q=>ph===0?[T(q)]:[F(q)]));
  const s2={text:ph===0?(cand.length>1?'Comparez ces points : ce sont les plus utiles.':'Un point se détache.'):cand.length>1?'Ces pions ont les meilleurs coups. Lequel ouvre ou ferme quelque chose ?':'Ce pion a le meilleur coup. Vers quel point ?',focus:cand};
  const pzone=(p,T0)=>uniq(pairs(b,p).filter(q=>T0.includes(q.t)).flatMap(q=>q.on));
  /* 1. fermer un moulin */
  if(x>=0)return{steps:[
    {text:'Vous pouvez <b>fermer un moulin</b> : regardez vos pions déjà alignés par deux.',zone:pzone(HUM,mine)},
    {text:mine.length>1?'Plusieurs points ferment un moulin. Lequel vous sert le plus ensuite ?':'Voici le point qui complète l’alignement.',zone:pzone(HUM,mine),focus:mine},
    last],apply,label};
  /* 2. l'ordinateur menace d'en fermer un */
  if(danger.length)return{steps:[
    {text:`<b>Danger</b> : l’ordinateur peut fermer ${danger.length>1?'plusieurs moulins':'un moulin'} au prochain coup et vous prendre un pion.`,zone:pzone(CPU,danger)},
    {text:left.length?'La menace ne peut pas être entièrement parée : cherchez le coup qui vous donne le plus en échange.':ph===0?'Occupez le point libre de cet alignement avant lui.':'Amenez un pion sur le point libre de cet alignement avant lui.',zone:pzone(CPU,danger),focus:danger},
    last],apply,label};
  /* 3. idée selon la phase */
  const cross=[9,11,13,15];
  let s1;
  if(next.length>1)s1={text:'Cherchez une <b>double menace</b> : un pion commun à deux alignements, pour préparer deux moulins à la fois.',zone:uniq(pairs(b2,HUM).flatMap(q=>q.on)).filter(i=>i!==t)};
  else if(ph===0)s1={text:'Phase de pose. Visez les <b>croisements</b> du carré du milieu : ils ont quatre voisins, et vos pions n’y seront pas bloqués.',zone:cross};
  else if(ph===1){
    const mills=MILLS.filter(q=>q.every(i=>b[i]===HUM));
    s1=mills.length?{text:'Un moulin peut <b>s’ouvrir puis se refermer</b> : sortez un de ses pions, puis ramenez-le pour reprendre un pion adverse.',zone:uniq(mills.flat())}
      :{text:'Gardez vos pions <b>mobiles</b> et rapprochez-en trois d’une même ligne. Un pion sans voisin libre ne sert plus à rien.',zone:uniq(ms.map(F))};
  }else s1={text:'Avec trois pions, vous <b>sautez</b> où vous voulez : alignez-en deux et gardez un œil sur les moulins adverses.',zone:uniq(ms.map(F))};
  return{steps:[s1,s2,last],apply,label};
}

const CSS=`
#app.gm-moulin{--sc1:light-dark(#f3ddd3,#351a1c);--sc2:light-dark(#bd7f74,#150809);--sx:var(--tx-grain);--mk:light-dark(rgba(120,30,30,.09),rgba(255,180,160,.045));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cg fill='none' stroke='%23000' stroke-width='4'%3E%3Cpath d='M14 14h112v112H14zM34 34h72v72H34zM54 54h32v32H54zM70 14v40M70 86v40M14 70h40M86 70h40'/%3E%3C/g%3E%3C/svg%3E") center/140px}
.mou{display:grid;grid-template-columns:var(--sz);gap:5px;padding:7px 9px;border-radius:18px;background:var(--tx-bois),linear-gradient(160deg,light-dark(#a4564c,#7a3a35),light-dark(#6f2a28,#421a1a));box-shadow:inset 0 2px 0 rgba(255,220,200,.35),inset 0 -4px 0 rgba(30,0,0,.3),0 8px 0 -2px light-dark(#4c1a19,#260c0c),0 26px 36px -8px var(--shd)}
.mou .sq{position:relative;width:var(--sz);height:var(--sz);border-radius:9px;background:var(--tx-bois),linear-gradient(150deg,light-dark(#f2dcb4,#c4a474),light-dark(#d9b57e,#93754a));box-shadow:inset 0 3px 7px rgba(60,15,0,.5),0 1px 0 rgba(255,225,205,.35)}
.mou .ln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mou .ln path{fill:none;stroke-linejoin:round;stroke-linecap:round}
.mou .l1{stroke:#5b2a1a;stroke-width:1.15}
.mou .l2{stroke:#fff2d4;stroke-width:1.15;stroke-opacity:.6;transform:translate(.35px,.55px)}
.mou .gl{stroke:#ff9a2e;stroke-width:3.4;stroke-opacity:.85}
.mou .pt{position:absolute;width:var(--cs);height:var(--cs);margin:calc(var(--cs)*-.5) 0 0 calc(var(--cs)*-.5);border-radius:50%;display:grid;place-items:center}
.mou .pt>*{grid-area:1/1;pointer-events:none}
.mou .pt u{width:22%;height:22%;border-radius:50%;background:#5b2a1a;box-shadow:0 1px 0 rgba(255,242,212,.7)}
.mou .pt i{position:relative;width:78%;height:78%;border-radius:50%}
.mou .s1{background:radial-gradient(circle at 34% 24%,#fff 0,transparent 32%),radial-gradient(circle,#fff8e6 0 24%,#cdb98c 26% 31%,#fbf1d8 33% 56%,#cdb98c 58% 62%,#f1e3c2 64%);box-shadow:0 2px 0 #b39c6c,0 4px 5px rgba(50,15,0,.55)}
.mou .s2{background:radial-gradient(circle at 34% 24%,rgba(255,255,255,.4) 0,transparent 32%),radial-gradient(circle,#4a2226 0 12%,#1c0a0c 14% 40%,#4a2226 42% 58%,#1c0a0c 60% 64%,#351518 66%);box-shadow:0 2px 0 #120506,0 4px 5px rgba(50,15,0,.6)}
.mou .pt b{width:44%;height:44%;border-radius:50%;background:rgba(255,154,46,.9);box-shadow:0 0 0 3px rgba(255,255,255,.55),0 0 8px rgba(255,154,46,.9)}
.mou .can i{outline:2px solid rgba(255,154,46,.75);outline-offset:1.5px}
.mou .sel i{outline:3.5px solid #ff8a1c;outline-offset:1px;transform:translateY(-2px)}
.mou .out i{outline:3px dashed #e0301e;outline-offset:1px}
.mou .mil i{box-shadow:0 2px 0 rgba(60,20,0,.7),0 0 0 2.5px #ff9a2e,0 0 12px rgba(255,154,46,.9)}
.mou .last::after{content:"";grid-area:1/1;z-index:1;width:18%;height:18%;border-radius:50%;background:#ff8a3c;box-shadow:0 0 5px #ff8a3c;pointer-events:none}
.mou .from::before{content:"";position:absolute;inset:20%;border-radius:50%;border:2.5px dashed #c2511c;pointer-events:none}
.mou .gone::before{content:"";position:absolute;inset:26%;pointer-events:none;background:linear-gradient(45deg,transparent 42%,#d42c1a 43% 57%,transparent 58%),linear-gradient(-45deg,transparent 42%,#d42c1a 43% 57%,transparent 58%)}
.mou .tr{height:24px;display:grid;grid-template-columns:62px minmax(0,1fr) 62px;align-items:center;color:#ffe9dc;font:600 12.5px/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}
.mou .tr span:last-child{text-align:right}
.mou .tr div{display:flex;justify-content:center;gap:2px}
.mou .tr i{width:14px;height:14px;border-radius:50%;flex:none}
.mou .nw i{animation:mouin .22s ease-out both}
.mou .go i{z-index:2;animation:mougo .28s ease-in-out both}
@keyframes mouin{from{transform:scale(1.5);opacity:.2}}
@keyframes mougo{from{transform:translate(calc(var(--dx)*var(--sz)/100),calc(var(--dy)*var(--sz)/100))}}
.mou-ph{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;font-size:12.5px;line-height:1.2;text-align:center}
.mou-ph span{padding:5px 4px;border-radius:9px;color:color-mix(in srgb,var(--ink) 68%,transparent);background:light-dark(rgba(255,255,255,.4),rgba(255,255,255,.05))}
.mou-ph .on{background:var(--acc);color:#fff;font-weight:600}
@media(prefers-reduced-motion:reduce){.mou .nw i,.mou .go i{animation:none}}`;

const vp=(x,y,w)=>`<circle cx="${x+.5}" cy="${y+2.2}" r="8.4" fill="#2a0c06" fill-opacity=".45"/><circle cx="${x}" cy="${y+1.2}" r="8.4" fill="${w?'#b39c6c':'#120506'}"/><circle cx="${x}" cy="${y}" r="8.4" fill="url(#v-moulin-${w?'w':'n'})"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${w?'#c6b083':'#170709'}" stroke-width="1.3"/>`;
const spec={
  name:'Moulin',alias:'Jeu des neuf pions',fam:'duel',ord:6,pal:'brick',versus:true,noun:'partie',toolsLive:true,histMax:80,
  rule:'Alignez trois pions pour former un moulin et retirer un pion adverse, jusqu’à n’en laisser que deux.',
  rules:`<ul><li><b>1. Pose.</b> Chacun a neuf pions et en pose un à son tour sur un point libre. Vous avez les pions clairs et vous commencez.</li><li><b>2. Déplacement.</b> Une fois vos neuf pions posés, vous en déplacez un par tour, le long d’une ligne, vers un point voisin libre.</li><li><b>3. Saut.</b> Un camp réduit à trois pions peut sauter sur n’importe quel point libre.</li><li><b>Moulin.</b> Trois pions alignés sur une ligne tracée forment un moulin : retirez aussitôt un pion adverse. Un pion pris dans un moulin est protégé, sauf si tous le sont. Fermer deux moulins d’un coup ne retire qu’un pion.</li><li>On peut ouvrir un moulin puis le refermer plus tard : il compte à nouveau.</li><li>Un camp réduit à deux pions, ou qui ne peut plus bouger, a perdu.</li><li>La partie est nulle après 50 coups, les deux camps confondus, sans prise ni pose, ou si la même position revient pour la troisième fois.</li></ul><p>Touchez un point pour poser. Ensuite, touchez un pion puis son point d’arrivée. Les pions que vous pouvez retirer sont cerclés de rouge. Le dernier pion joué par l’ordinateur porte un point orange ; un cercle en pointillé marque son départ et une croix le pion qu’il a pris.</p><p>En facile, l’ordinateur ne regarde que son propre coup et laisse souvent passer vos moulins ; en moyen, il prévoit votre réponse ; en difficile et en expert, il calcule de plus en plus loin.</p>`,
  vignette:`<defs><linearGradient id="v-moulin-b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f6e2bc"/><stop offset="1" stop-color="#d3a86c"/></linearGradient><linearGradient id="v-moulin-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b0605a"/><stop offset="1" stop-color="#6a2526"/></linearGradient><radialGradient id="v-moulin-w" cx=".35" cy=".27" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fbf1d8"/><stop offset="1" stop-color="#dcc896"/></radialGradient><radialGradient id="v-moulin-n" cx=".35" cy=".27" r=".8"><stop stop-color="#8d5a5e"/><stop offset=".45" stop-color="#3d1a1d"/><stop offset="1" stop-color="#190809"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-moulin-c)"/><rect x="6" y="6" width="84" height="84" rx="6" fill="url(#v-moulin-b)"/><path d="M17 17h62v62H17zM29 29h38v38H29zM48 17v12M48 67v12M17 48h12M67 48h12" fill="none" stroke="#5b2a1a" stroke-width="2.2" stroke-linejoin="round"/><path d="M17 17h62" stroke="#ff9a2e" stroke-width="5" stroke-opacity=".85" stroke-linecap="round"/>${vp(17,17,1)}${vp(48,17,1)}${vp(79,17,1)}${vp(29,48)}${vp(67,67)}${vp(17,79)}${vp(67,48,1)}`,
  glyph:`<path d="M7 7h34v34H7zM16 16h16v16H16zM24 7v9M24 32v9M7 24h9M32 24h9" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><g fill="#fff"><circle cx="7.5" cy="7.5" r="4.6"/><circle cx="24" cy="7.5" r="4.6"/><circle cx="40.5" cy="7.5" r="4.6"/><circle cx="16" cy="32" r="4"/><circle cx="32" cy="24" r="4"/></g>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:()=>({v:1}),
  init:()=>({st:initSt(),sel:-1}),
  render,
  fit(S,W,H){
    const sz=Math.floor(Math.max(200,Math.min(560,W-18,H-14-2*29)));
    CT.cs=Math.floor(sz*.135);
    CT.board.style.cssText=`--sz:${sz}px;--cs:${CT.cs}px`;
  },
  tools(S,{undo,hint}){
    const ph=phase(S.st,HUM);
    return `<div class="mou-ph">${['1. Pose','2. Déplacement','3. Saut'].map((t,k)=>`<span${k===ph?' class="on"':''}>${t}</span>`).join('')}</div><div class="trow">${undo}${hint}</div>`;
  },
  down(S,e){
    const st=S.st;if(S.done||st.res||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');
    if(!t){if(S.sel>=0){S.sel=-1;CT.render()}return}
    const i=+t.dataset.i;
    if(st.rm){
      if(removable(st.b,CPU).includes(i)){CT.snap();S.sel=-1;takeOff(st,i,HUM);after(S)}
      else if(st.b[i]===CPU)CT.sub('Ce pion est protégé par un moulin');
      return;
    }
    if(st.hd[HUM]>0){
      if(!st.b[i]){CT.snap();putDown(st,-1,i,HUM);after(S)}
      return;
    }
    const ms=gen(st.b,st.hd,HUM),sel=selOf(S,ms);
    if(sel>=0&&ms.some(m=>F(m)===sel&&T(m)===i)){CT.snap();S.sel=-1;putDown(st,sel,i,HUM);after(S);return}
    S.sel=ms.some(m=>F(m)===i)&&S.sel!==i?i:-1;
    CT.render();
  },
  explain,
  result:S=>S.st.res||null,
  endText(S){
    return{deux:S.st.res==='win'?'L’ordinateur n’a plus que deux pions.':'Il ne vous reste que deux pions.',
      bloque:S.st.res==='win'?'L’ordinateur ne peut plus bouger.':'Vos pions ne peuvent plus bouger.',
      tour:'La même position est revenue trois fois.',calme:'Cinquante coups sans prise ni pose.'}[S.st.why]||'';
  },
  afterUndo(S){S.sel=-1;shownS=S;shownN=S.st.n},
  resumed(S){
    clearTimeout(timer);timer=0;S.sel=-1;CT.busy=false;
    if(!S.done&&!S.st.res&&S.st.turn===CPU)cpuLater(S,500);
  }
};
(window.CTQ=window.CTQ||[]).push(['moulin',spec]);
})();
