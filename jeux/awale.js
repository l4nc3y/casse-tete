/* Casse-tête : Awalé, règles abapa (famille duel). Trous 0 à 5 : camp du joueur (de gauche à droite), 6 à 11 : camp de
   l'ordinateur (de droite à gauche) ; semer, c'est avancer d'un indice (sens antihoraire). Camps : 1 joueur, 2 ordinateur.
   État : S.st = {b:[12], sc:[joueur, ordinateur], turn, last:{h,p,end,caps,cap,slam}, quiet (demi-coups sans prise),
   seen (positions depuis la dernière prise), n, res ('win','lose','draw' ou null), why (cause de la fin)}.
   Le coup est joué d'un bloc dans S.st ; l'animation (anim) rejoue seulement l'affichage. */
(()=>{
let CT;
const HUM=1,CPU=2,WIN=10000,STOP={},QUIET=40;
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const BK=[];for(let k=0;k<48;k++)BK.push(new Int8Array(12));
let nodes=0,deadline=0,timer=0,anim=null,oriS=null,oriW=0,portrait=true;

/* ---------- règles ---------- */
const lo=p=>p===HUM?0:6;
function sum(b,p){const a=lo(p);return b[a]+b[a+1]+b[a+2]+b[a+3]+b[a+4]+b[a+5]}
const mkTr=()=>({path:[],caps:[],end:-1,slam:false});
/* sème le trou h pour le camp p dans b, prises comprises ; renvoie le nombre de graines prises ; tr (facultatif) : trace */
function sow(b,h,p,tr){
  let n=b[h],i=h;b[h]=0;
  while(n>0){i=i===11?0:i+1;if(i===h)continue;b[i]++;n--;if(tr)tr.path.push(i)}
  if(tr)tr.end=i;
  const a=lo(3-p);
  if(i<a||i>a+5)return 0;
  let j=i,cap=0;
  while(j>=a&&(b[j]===2||b[j]===3)){cap+=b[j];j--}
  if(!cap)return 0;
  if(cap===sum(b,3-p)){if(tr)tr.slam=true;return 0} /* tout rafler affamerait l'adversaire : rien n'est pris */
  for(let k=i;k>j;k--){if(tr)tr.caps.push(k);b[k]=0}
  return cap;
}
/* coups permis : si le camp adverse est vide, seulement ceux qui le nourrissent */
function legal(b,p){
  const a=lo(p),ms=[];
  for(let h=a;h<a+6;h++)if(b[h])ms.push(h);
  return sum(b,3-p)?ms:ms.filter(h=>h+b[h]>a+5);
}

/* ---------- recherche : négamax alpha-bêta, approfondissement itératif arrêté au temps ---------- */
function ev(b,p,sp,so){
  const a=lo(p),z=lo(3-p);let s=(sp-so)*10;
  for(let k=0;k<6;k++){
    const n=b[a+k],m=b[z+k];
    s+=n===0?-1:n<3?-3:n>11?8:0;
    s-=m===0?-1:m<3?-3:m>11?8:0;
  }
  return s;
}
/* sp, so : graines déjà prises par le camp au trait et par l'autre */
function nm(k,p,sp,so,depth,alpha,beta){
  if((++nodes&511)===0&&Date.now()>deadline)throw STOP;
  if(so>24)return -WIN+k;
  if(so===24&&sp===24)return 0;
  const b=BK[k];
  if(depth<=0)return ev(b,p,sp,so);
  const a=lo(p),feed=!sum(b,3-p),c=BK[k+1];let best=-Infinity,any=false;
  for(let h=a+5;h>=a;h--){
    if(!b[h]||(feed&&h+b[h]<=a+5))continue;
    any=true;c.set(b);
    const cap=sow(c,h,p),v=-nm(k+1,3-p,so,sp+cap,depth-1,-beta,-alpha);
    if(v>best)best=v;
    if(v>alpha)alpha=v;
    if(alpha>=beta)break;
  }
  if(!any){const d=sp+sum(b,p)-so-sum(b,3-p);return d>0?WIN-k:d<0?-WIN+k:0}
  return best;
}
/* noise > 0 : fenêtre pleine et bruit ajouté (niveaux faibles) */
function think(b0,p,sp,so,maxD,budget,noise){
  const ms=legal(b0,p);if(ms.length<2)return ms.length?ms[0]:-1;
  BK[0].set(b0);
  let order=ms.slice().reverse(),best=order[0];
  nodes=0;deadline=Date.now()+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const h of order){
        BK[1].set(BK[0]);const cap=sow(BK[1],h,p);
        let v=-nm(1,3-p,so,sp+cap,d-1,-Infinity,noise?Infinity:-a);
        if(noise)v+=Math.random()*noise;
        if(v>a){a=v;bm=h}
      }
    }catch(e){if(e!==STOP)throw e;break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=WIN-100)break;
  }
  return best;
}
function cpuPick(st,diff){
  const go=(d,ms,noise)=>think(st.b,CPU,st.sc[1],st.sc[0],d,ms,noise);
  if(diff==='facile')return go(1,200,38);
  if(diff==='moyen')return go(3,300,12);
  if(diff==='difficile')return go(7,550,0);
  return go(40,620,0);
}

/* ---------- partie ---------- */
const initSt=()=>({b:new Array(12).fill(4),sc:[0,0],turn:HUM,last:null,quiet:0,seen:[],n:0,res:null,why:''});
function close(st,why){
  st.why=why;
  if(why!=='prise'){st.sc[0]+=sum(st.b,HUM);st.sc[1]+=sum(st.b,CPU);st.b=new Array(12).fill(0)}
  st.res=st.sc[0]>st.sc[1]?'win':st.sc[0]<st.sc[1]?'lose':'draw';
}
function play(st,h,p){
  const tr=mkTr(),cap=sow(st.b,h,p,tr);
  st.sc[p-1]+=cap;st.n++;st.turn=3-p;
  st.last={h,p,end:tr.end,caps:tr.caps.slice(),cap,slam:tr.slam};
  if(cap){st.quiet=0;st.seen=[]}else st.quiet++;
  const key=st.b.map(x=>Math.min(35,x).toString(36)).join('')+st.turn,rep=st.seen.filter(x=>x===key).length;
  st.seen.push(key);
  if(st.sc[p-1]>24||(st.sc[0]===24&&st.sc[1]===24))close(st,'prise');
  else if(!legal(st.b,st.turn).length)close(st,'faim');
  else if(rep>=2)close(st,'tour');
  else if(st.quiet>=QUIET)close(st,'calme');
  return tr;
}
function go(S,h,p){
  const st=S.st,b0=st.b.slice(),sc0=st.sc.slice(),tr=play(st,h,p);
  CT.save();
  let calm=false;try{calm=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
  if(calm){settle(S);return}
  b0[h]=0;
  anim={S,b:b0,sc:sc0,tr,p,h,k:0,now:-1,left:tr.path.length};
  CT.busy=true;CT.render();
  clearTimeout(timer);timer=setTimeout(()=>tick(S),170);
}
/* une image de l'animation : une graine posée, puis un trou pris, puis la suite de la partie */
function tick(S){
  timer=0;
  if(!anim||anim.S!==S||CT.S!==S||S.done||CT.view!=='game'){anim=null;if(CT.S===S)CT.busy=false;return}
  const A=anim,P=A.tr.path,C=A.tr.caps,k=A.k++;let ms;
  if(k<P.length){A.b[P[k]]++;A.now=P[k];A.left--;ms=k<P.length-1?(P.length>12?75:120):C.length?380:240}
  else if(k<P.length+C.length){const c=C[k-P.length];A.sc[A.p-1]+=A.b[c];A.b[c]=0;A.now=-1;ms=230}
  else{anim=null;settle(S);return}
  CT.render();
  timer=setTimeout(()=>tick(S),ms);
}
function settle(S){
  CT.busy=false;CT.render();CT.save();
  if(S.st.res){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,350);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S)return;
    if(S.done||S.st.res||S.st.turn!==CPU||CT.view!=='game'){CT.busy=false;return}
    const h=cpuPick(S.st,S.diff);
    if(h>=0)go(S,h,CPU);else{close(S.st,'faim');settle(S)}
  },ms);
}

/* ---------- affichage ---------- */
/* graines en spirale : la place d'une graine ne dépend que de son rang, elles ne bougent donc pas quand on en ajoute */
function seeds(h,n,nw){
  let s='';const q=Math.max(14,n);
  for(let k=0;k<n;k++){
    const a=(k*137.5+h*53)*Math.PI/180,r=Math.sqrt((k+.4)/q);
    s+=`<i class="sd c${(k*7+h*5)%3}${nw&&k===n-1?' nw':''}" style="left:${(50+Math.cos(a)*r*35).toFixed(1)}%;top:${(50+Math.sin(a)*r*33).toFixed(1)}%"></i>`;
  }
  return s;
}
function bag(n){let s='';for(let k=0;k<n;k++)s+=`<i class="c${(k*5)%3}"></i>`;return s}
const LAND=[11,10,9,8,7,6,0,1,2,3,4,5],PORT=[6,5,7,4,8,3,9,2,10,1,11,0];
function render(S){
  const st=S.st,A=anim&&anim.S===S?anim:null,b=A?A.b:st.b,sc=A?A.sc:st.sc;
  const my=!A&&!S.done&&!st.res&&st.turn===HUM,ok=my?legal(b,HUM):[];
  const L=!A&&!S.done&&st.last&&st.last.p===CPU?st.last:null;
  let g='';
  (portrait?PORT:LAND).forEach((i,k)=>{
    let cl='cell hl '+(i<6?'m':'o');
    if(ok.includes(i))cl+=' can';
    if(A){
      if(i===A.h)cl+=' from';
      if(i===A.now)cl+=' now';
      if(A.left<=0&&A.tr.caps.includes(i))cl+=' cap';
    }else if(L){
      if(i===L.h)cl+=' from';
      if(i===L.end)cl+=' end';
      if(L.caps.includes(i))cl+=' lc';
    }
    if(i===CT.flash)cl+=' flash';
    g+=`<div class="${cl}" data-i="${i}" style="--d:${k}">${seeds(i,b[i],A&&i===A.now)}<em>${b[i]}</em></div>`;
  });
  const store=(who,n,cl)=>`<div class="st ${cl}"><span>${who}</span><div class="bg">${bag(n)}</div><b>${n}</b></div>`;
  CT.board.className='awl '+(portrait?'pt':'ls')+(S.done&&S.result==='win'?' won':'');
  CT.board.innerHTML=store('Ordi',sc[1],'o')+`<div class="gd">${g}</div>`+store('Vous',sc[0],'m');
  CT.flash=-1;
  let t;
  if(A)t=A.p===HUM?'vous semez':'l’ordinateur sème';
  else if(st.res)t=st.res==='win'?'vous gagnez':st.res==='lose'?'l’ordinateur gagne':'égalité';
  else if(st.turn===CPU)t='l’ordinateur réfléchit';
  else if(!sum(b,CPU))t='nourrissez l’ordinateur';
  else t=L&&L.cap?`il a pris ${L.cap}, à vous`:'à vous';
  CT.sub(`${LV[S.diff]||S.diff} · ${sc[0]} – ${sc[1]} · ${t}`);
}

/* ---------- aide graduée ---------- */
const gr=n=>`${n} graine${n>1?'s':''}`;
const MINE=[0,1,2,3,4,5],HIS=[6,7,8,9,10,11];
function explain(S){
  const st=S.st;if(anim||S.done||st.res||st.turn!==HUM)return null;
  const b=st.b,ms=legal(b,HUM);if(!ms.length)return null;
  const best=think(b,HUM,st.sc[0],st.sc[1],40,300,0),label='Jouer ce coup';
  const apply=S=>{
    const s=S.st;if(S.done||s.res||s.turn!==HUM||!legal(s.b,HUM).includes(best))return false;
    CT.snap();go(S,best,HUM);return best;
  };
  /* pour chaque coup : prise, trou d'arrivée, meilleure prise que l'ordinateur pourrait faire aussitôt */
  const info=new Map();
  for(const h of ms){
    const t=b.slice(),tr=mkTr(),cap=sow(t,h,HUM,tr);let rep=0;
    for(const x of legal(t,CPU))rep=Math.max(rep,sow(t.slice(),x,CPU));
    info.set(h,{cap,end:tr.end,slam:tr.slam,rep});
  }
  /* ce que l'ordinateur prendrait si c'était à lui */
  const T=new Set();let thr=0;
  for(const h of HIS)if(b[h]){
    const tr=mkTr(),c=sow(b.slice(),h,CPU,tr);
    if(c){thr=Math.max(thr,c);for(const x of tr.caps)T.add(x)}
  }
  const I=info.get(best),win=st.sc[0]+I.cap>24,net=h=>info.get(h).cap-info.get(h).rep;
  let why=`Semez ce trou de ${gr(b[best])} : la dernière tombe dans l’autre trou cerclé`;
  if(I.cap)why+=` et vous prenez <b>${gr(I.cap)}</b>.`;
  else if(I.slam)why+='. Cette prise raflerait tout le camp adverse : elle ne rapporte donc rien, mais le coup reste bon.';
  else why+='.';
  if(win)why+=' Vous atteignez 25 graines : la partie est gagnée.';
  else if(!I.rep)why+=thr?' L’ordinateur perd la prise qu’il préparait.':' L’ordinateur n’aura aucune prise à faire aussitôt.';
  else if(I.rep<thr)why+=` L’ordinateur ne pourra plus prendre que ${gr(I.rep)}, au lieu de ${thr}.`;
  else why+=` L’ordinateur pourra prendre ${gr(I.rep)}, mais l’analyse sur plusieurs coups d’avance juge ce coup le meilleur.`;
  const last={text:why,focus:[best,I.end]};
  if(ms.length===1)return{steps:[{text:sum(b,CPU)?'Vous n’avez qu’<b>un seul trou</b> à semer.':'Un seul trou permet de <b>nourrir</b> l’ordinateur, dont le camp est vide.',zone:MINE},last],apply,label};
  const cand=[best,...ms.filter(h=>h!==best).sort((x,y)=>net(y)-net(x))].slice(0,3);
  /* 1. camp adverse vide : obligation de nourrir */
  if(!sum(b,CPU))return{steps:[
    {text:'Le camp de l’ordinateur est vide : vous devez le <b>nourrir</b>, avec un semis qui atteint ses trous.',zone:HIS},
    {text:'Ces trous contiennent assez de graines pour passer de l’autre côté. Préférez celui qui expose le moins les vôtres.',zone:HIS,focus:cand},
    last],apply,label};
  /* 2. une prise en danger */
  if(T.size&&!win){
    return{steps:[
      {text:`L’ordinateur <b>menace</b> de prendre jusqu’à ${gr(thr)} dans la zone teintée. Un trou de 1 ou 2 graines est vulnérable : s’il y pose sa dernière graine, il le vide.`,zone:[...T]},
      {text:I.cap?'Vous pouvez aussi prendre de votre côté : comparez ce que chaque coup gagne et ce qu’il laisse prendre.':'Trois parades : vider le trou menacé, le faire passer à 3 graines ou plus, ou changer le compte du trou qui attaque. Comparez ces coups.',zone:[...T],focus:cand},
      last],apply,label};
  }
  /* 3. une prise à faire */
  const caps=ms.filter(h=>info.get(h).cap);
  if(I.cap)return{steps:[
    {text:'Une <b>prise</b> est possible. Cherchez un semis dont la dernière graine tombe dans un trou adverse de 1 ou 2 graines.',zone:HIS.filter(h=>b[h]===1||b[h]===2)},
    {text:caps.length>1?`${caps.length} de vos trous permettent une prise. Comptez aussi ce que l’ordinateur pourra reprendre.`:'Comptez les graines de ce trou : où tombe la dernière ?',zone:HIS.filter(h=>b[h]===1||b[h]===2),focus:caps.length>1?[best,...caps.filter(h=>h!==best)].slice(0,3):[best]},
    last],apply,label};
  /* 4. une prise tentante mais mauvaise, ou un coup d'attente */
  const weak=MINE.filter(h=>b[h]===1||b[h]===2);
  return{steps:[
    caps.length?{text:'Une prise est possible, mais l’analyse préfère <b>un autre coup</b>. Regardez ce que l’ordinateur pourrait faire après cette prise.',zone:caps}
      :weak.length?{text:'Pas de prise immédiate. Évitez de laisser des trous de <b>1 ou 2 graines</b> à sa portée : ce sont ses cibles.',zone:weak}
      :{text:'Pas de prise ni de menace. Gardez vos <b>gros trous</b> en réserve et jouez ceux qui ne vous affaiblissent pas.',zone:MINE},
    {text:'Ces coups vous exposent le moins au coup suivant.',focus:cand},
    last],apply,label};
}

const CSS=`
#app.gm-awale{--sc1:light-dark(#f6dfb4,#3a2812);--sc2:light-dark(#d08f4e,#150c05);--sx:var(--tx-grain);--mk:light-dark(rgba(120,55,10,.1),rgba(255,190,110,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='72'%3E%3Cpath d='M0 20L12 4l12 16L36 4l12 16L60 4l12 16L84 4l12 16v7L84 11 72 27 60 11 48 27 36 11 24 27 12 11 0 27zM12 44l9 9-9 9-9-9zM60 44l9 9-9 9-9-9zM36 48l5 5-5 5-5-5zM84 48l5 5-5 5-5-5z'/%3E%3C/svg%3E") center/96px 72px}
.awl{display:grid;grid-template-columns:min-content;gap:var(--g);padding:12px;border-radius:26px;background:var(--tx-bois),linear-gradient(160deg,light-dark(#c07a3a,#8a5426),light-dark(#8b4f1f,#5a3213));box-shadow:inset 0 2px 0 rgba(255,225,170,.45),inset 0 -4px 0 rgba(40,15,0,.35),0 7px 0 -2px light-dark(#5d3212,#2c1707),0 26px 38px -8px var(--shd)}
.awl .gd{display:grid;grid-template-columns:repeat(6,var(--cw));grid-auto-rows:var(--ch);gap:var(--m) var(--g);justify-content:center}
.awl.pt .gd{grid-template-columns:repeat(2,var(--cw));gap:var(--g) var(--m)}
.awl .hl{position:relative;border-radius:50%;background:radial-gradient(ellipse at 50% 62%,#7a451d 0,#4f2a0f 58%,#351a07 100%);box-shadow:inset 0 5px 8px rgba(15,5,0,.75),inset 0 -2px 3px rgba(255,190,120,.22),0 1.5px 0 rgba(255,215,160,.35)}
.awl .hl .sd{position:absolute;width:var(--sd);height:calc(var(--sd)*.9);margin:calc(var(--sd)*-.45) 0 0 calc(var(--sd)*-.5);pointer-events:none}
.awl .sd,.awl .bg i{border-radius:50%;background:radial-gradient(circle at 34% 26%,#fbfdf4 0,#c3ccb4 32%,#7b876c 76%,#5b664e);box-shadow:0 1.5px 2px rgba(0,0,0,.6)}
.awl .c1{background:radial-gradient(circle at 34% 26%,#fffdf0 0,#d6cfae 32%,#948a62 76%,#6b6343)}
.awl .c2{background:radial-gradient(circle at 34% 26%,#f5fbfa 0,#b2c1ba 32%,#6d7f79 76%,#4d5d58)}
.awl .hl em{position:absolute;min-width:20px;height:18px;padding:0 4px;border-radius:9px;display:grid;place-items:center;font:600 12.5px/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;background:rgba(38,17,3,.82);color:#ffe9c4;pointer-events:none;z-index:1}
.awl .o em{left:-3px;top:-3px}
.awl .m em{right:-3px;bottom:-3px}
.awl .can{box-shadow:inset 0 5px 8px rgba(15,5,0,.75),inset 0 -2px 3px rgba(255,190,120,.22),0 0 0 2px rgba(255,226,160,.75)}
.awl .can em{background:#ffe2a0;color:#3a1c05}
.awl .from{box-shadow:inset 0 5px 8px rgba(15,5,0,.75),0 0 0 3px #ff8a3c}
.awl .now{box-shadow:inset 0 5px 8px rgba(15,5,0,.6),0 0 0 3px #ffe08a,0 0 14px rgba(255,220,130,.8)}
.awl .cap{box-shadow:inset 0 0 0 3px #ff6a4d,inset 0 0 16px rgba(255,90,60,.8),0 0 0 2px #ff6a4d}
.awl .end::after,.awl .lc::after{content:"";position:absolute;left:50%;width:9px;height:9px;margin-left:-4.5px;border-radius:50%;background:#ff8a3c;box-shadow:0 0 0 2px rgba(40,15,0,.7),0 0 7px #ff8a3c;pointer-events:none;z-index:1}
.awl .end::after{top:-3px}
.awl .lc::after{top:calc(50% - 7px);width:14px;height:14px;margin-left:-7px;background:none;border:2.5px solid #ff6a4d;box-shadow:none}
.awl .st{height:var(--sh);border-radius:999px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px;padding:0 14px;color:#ffe9c4;font:600 13px/1 Outfit,system-ui,sans-serif;background:linear-gradient(180deg,#3d1f0a,#64381a);box-shadow:inset 0 4px 7px rgba(15,5,0,.7),0 1.5px 0 rgba(255,215,160,.35)}
.awl .st b{font-size:22px;font-weight:600;font-variant-numeric:tabular-nums}
.awl .bg{display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:1px;max-height:calc(var(--sh) - 4px);overflow:hidden}
.awl .bg i{width:8px;height:8px;flex:none}
.awl .nw{animation:awlin .16s ease-out both}
@keyframes awlin{from{transform:translateY(-14px) scale(1.5);opacity:.3}}
@media(prefers-reduced-motion:reduce){.awl .nw{animation:none}}`;

const vs=(x,y,r=3.4)=>`<circle cx="${x}" cy="${y+1}" r="${r}" fill="#000" fill-opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#v-awale-s)"/>`;
const vh=(x,y,L)=>`<ellipse cx="${x}" cy="${y+1.4}" rx="12" ry="13.6" fill="#f0b873" fill-opacity=".45"/><ellipse cx="${x}" cy="${y}" rx="12" ry="13.6" fill="url(#v-awale-h)"/>`+L.map(([a,b])=>vs(x+a,y+b)).join('');
const spec={
  name:'Awalé',alias:'Semer et récolter',fam:'duel',ord:4,pal:'ochre',versus:true,noun:'partie',histMax:60,
  rule:'Semez les graines d’un de vos trous et récoltez celles de l’ordinateur : 25 graines pour gagner.',
  rules:`<ul><li>Chaque camp a six trous de quatre graines. Le vôtre est en bas, ou à droite quand le plateau est debout.</li><li>À votre tour, videz un de vos trous et semez ses graines une par une dans les trous suivants, dans le sens inverse des aiguilles d’une montre. À partir de 12 graines, le trou de départ est sauté.</li><li>Si la dernière graine tombe chez l’adversaire et porte ce trou à 2 ou 3 graines, vous les prenez, ainsi que celles des trous adverses qui précèdent tant qu’ils en contiennent aussi 2 ou 3.</li><li>Interdit d’affamer : si le camp adverse est vide, vous devez jouer un coup qui le nourrit, s’il en existe un. Une prise qui raflerait toutes les graines adverses ne prend rien.</li><li>La partie est gagnée dès 25 graines. À 24 partout, elle est nulle.</li><li>Si personne ne peut plus nourrir l’autre, ou si la partie tourne en rond (même position pour la troisième fois sans prise entre-temps, ou 20 coups de chaque camp sans prise), chacun ramasse les graines de son camp et on compte.</li></ul><p>Touchez un de vos trous entourés de clair pour le semer. Le petit nombre donne les graines du trou. Après le coup de l’ordinateur, le trou qu’il a vidé est cerclé d’orange, celui de sa dernière graine porte un point, et ceux qu’il a pris un rond rouge.</p><p>En facile, l’ordinateur ne regarde que son propre coup et se trompe souvent ; en moyen, il prévoit votre réponse ; en difficile et en expert, il calcule de plus en plus loin.</p>`,
  vignette:`<defs><linearGradient id="v-awale-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f7dfae"/><stop offset="1" stop-color="#d38f49"/></linearGradient><linearGradient id="v-awale-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c98343"/><stop offset="1" stop-color="#864a1c"/></linearGradient><radialGradient id="v-awale-h" cx=".5" cy=".65" r=".65"><stop stop-color="#7a451d"/><stop offset="1" stop-color="#351a07"/></radialGradient><radialGradient id="v-awale-s" cx=".35" cy=".28" r=".8"><stop stop-color="#fdfff6"/><stop offset=".45" stop-color="#c6cfb6"/><stop offset="1" stop-color="#6b765c"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-awale-f)"/><path d="M0 12L8 2l8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10 8 10 8-10 8 10v5L88 7l-8 10-8-10-8 10-8-10-8 10-8-10-8 10-8-10-8 10L8 7 0 17z" fill="#8c3f12" fill-opacity=".35"/><rect x="5" y="22" width="86" height="68" rx="15" fill="#4d290e"/><rect x="5" y="18" width="86" height="68" rx="15" fill="url(#v-awale-b)"/><path d="M12 24c20-3 50-3 72 0" stroke="#ffe0ae" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/>${vh(21,36,[[-4,-3],[4,-2],[0,5]])}${vh(48,36,[[-4,-4],[4,-4],[-4,4],[4,4],[0,0]])}${vh(75,36,[[0,1]])}${vh(21,68,[[-4,-4],[4,-4],[-4,4],[4,4]])}${vh(48,68,[])}${vh(75,68,[[-4,-3],[4,-3],[0,-7],[-4,5],[4,5],[0,1]])}${vs(48,54,3.8)}`,
  glyph:`<rect x="4" y="11" width="40" height="26" rx="9" fill="#fff" fill-opacity=".2"/><g fill="#fff" fill-opacity=".32"><circle cx="13" cy="18.5" r="5"/><circle cx="24" cy="18.5" r="5"/><circle cx="35" cy="18.5" r="5"/><circle cx="13" cy="29.5" r="5"/><circle cx="24" cy="29.5" r="5"/><circle cx="35" cy="29.5" r="5"/></g><g fill="#fff"><circle cx="11.4" cy="17.5" r="1.7"/><circle cx="14.8" cy="19.6" r="1.7"/><circle cx="24" cy="18.5" r="1.7"/><circle cx="33.4" cy="28.2" r="1.7"/><circle cx="36.8" cy="28.2" r="1.7"/><circle cx="35" cy="31.4" r="1.7"/><circle cx="12" cy="29.5" r="1.7"/></g>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:()=>({v:1}),
  init:()=>({st:initSt()}),
  render,
  /* debout ou couché selon la place ; l'orientation ne change pas quand le bandeau d'aide réduit la hauteur */
  fit(S,W,H){
    const P=12,g=7,m=16,sh=Math.round(Math.max(30,Math.min(52,H*.1))),inH=H-2*P-2*sh-2*g-6;
    const ph=Math.max(20,Math.min(92,(inH-5*g)/6)),pt=[Math.min(ph*1.75,150,(W-2*P-m)/2),ph];
    const lw=Math.max(20,Math.min(110,(W-2*P-5*g)/6)),ls=[lw,Math.max(20,Math.min(lw*1.45,(inH-m)/2))];
    if(oriS!==S||oriW!==W){portrait=Math.min(pt[0],pt[1])>=Math.min(ls[0],ls[1]);oriS=S;oriW=W}
    const [cw,ch]=(portrait?pt:ls).map(Math.floor),mn=Math.min(cw,ch);
    CT.cs=mn;
    CT.board.style.cssText=`--cw:${cw}px;--ch:${ch}px;--g:${g}px;--m:${m}px;--sh:${sh}px;--sd:${Math.max(8,Math.round(mn*.25))}px`;
  },
  down(S,e){
    const st=S.st;if(anim||S.done||st.res||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');if(!t)return;
    const i=+t.dataset.i;if(i>5||!st.b[i])return;
    if(!legal(st.b,HUM).includes(i)){CT.sub('Ce trou ne nourrit pas l’ordinateur');return}
    CT.snap();go(S,i,HUM);
  },
  explain,
  result:S=>anim&&anim.S===S?null:S.st.res||null,
  endText(S){
    const st=S.st,w={faim:'Un camp ne pouvait plus être nourri : chacun a ramassé ses graines. ',tour:'La même position est revenue trois fois : chacun a ramassé ses graines. ',calme:'Vingt coups de chaque camp sans prise : chacun a ramassé ses graines. '}[st.why]||'';
    return `${w}Score final : ${gr(st.sc[0])} contre ${st.sc[1]}.`;
  },
  afterUndo(){clearTimeout(timer);timer=0;anim=null},
  resumed(S){
    clearTimeout(timer);timer=0;
    if(anim){anim=null;CT.render()}
    CT.busy=false;
    if(S.done)return;
    if(S.st.res)CT.check();
    else if(S.st.turn===CPU)cpuLater(S,500);
  }
};
(window.CTQ=window.CTQ||[]).push(['awale',spec]);
})();
