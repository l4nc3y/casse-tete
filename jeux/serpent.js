/* Casse-tête : Serpent (arcade).
   Grille en portrait ; unité de dessin : une case. La logique avance case par case, l'affichage glisse entre deux cases.
   Directions : 0 haut, 1 droite, 2 bas, 3 gauche. Le corps est une liste d'index de cases, tête en premier. */
(()=>{
let CT;
const TAU=Math.PI*2,CD=1.5,GRACE=.09; /* compte à rebours ; sursis accordé devant un obstacle, pour un virage au dernier moment */
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const M=.45,HB=1.45; /* bordure et bandeau du score, en cases */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const rng=s=>{s=Math.abs(Math.floor(s))%2147483646+1;return()=>{s=(s*16807)%2147483647;return s/2147483647}};

/* c, r : grille (c + r impair, voir field) ; v : cases par seconde ; wrap : bords ouverts ; ob : paires d'obstacles ; rare : durée d'une luciole (s) */
const LV={
  facile:{c:11,r:14,v:5,wrap:1,ob:0,rare:9},
  moyen:{c:12,r:17,v:6.5,wrap:0,ob:0,rare:8},
  difficile:{c:13,r:18,v:8,wrap:0,ob:5,rare:7},
  expert:{c:14,r:19,v:9.5,wrap:0,ob:9,rare:6}
};
const lv=S=>LV[S.diff]||LV.moyen;

/* ---------- terrain ----------
   Les obstacles vont par paires, symétriques par rapport au centre. Avec c + r impair, les deux cases d'une paire sont de couleurs
   opposées sur un damier : les cases libres restent équilibrées, condition nécessaire pour pouvoir remplir la grille.
   Chaque obstacle garde une case libre tout autour (bord compris) : aucune zone close, aucun cul-de-sac. */
const SHAPES=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]]];
function fieldOk(ob,C,R){
  const N=C*R,seen=new Uint8Array(N),q=[];let free=0,start=-1;
  const nb=i=>{const x=i%C,y=i/C|0,o=[];for(let d=0;d<4;d++){const u=x+DX[d],v=y+DY[d];if(u>=0&&u<C&&v>=0&&v<R&&!ob[v*C+u])o.push(v*C+u)}return o};
  for(let i=0;i<N;i++)if(!ob[i]){free++;if(start<0)start=i;if(nb(i).length<2)return false}
  if(start<0)return false;
  seen[start]=1;q.push(start);
  for(let k=0;k<q.length;k++)for(const j of nb(q[k]))if(!seen[j]){seen[j]=1;q.push(j)}
  return q.length===free;
}
function field(L){
  const C=L.c,R=L.r,mid=C>>1;
  if(L.ob)for(let a=0;a<30;a++){
    const ob=new Array(C*R).fill(0);
    for(let t=0,put=0;t<300&&put<L.ob;t++){
      const s=SHAPES[Math.random()*SHAPES.length|0],x0=1+(Math.random()*(C-2)|0),y0=1+(Math.random()*(R-2)|0);
      const A=s.map(([x,y])=>[x0+x,y0+y]),B=A.map(([x,y])=>[C-1-x,R-1-y]),all=A.concat(B);
      /* le couloir de départ reste libre */
      if(all.some(([x,y])=>x<1||x>C-2||y<1||y>R-2||(x===mid&&y>=R-8)))continue;
      if(A.some(([x,y])=>B.some(([u,v])=>Math.abs(x-u)<2&&Math.abs(y-v)<2)))continue;
      if(all.some(([x,y])=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(ob[(y+dy)*C+x+dx])return true;return false}))continue;
      for(const [x,y] of all)ob[y*C+x]=1;
      put++;
    }
    if(fieldOk(ob,C,R))return ob;
  }
  return new Array(C*R).fill(0);
}

/* ---------- état ---------- */
const EV=[]; /* événements du calcul, consommés par l'affichage et le son : [nom, x, y, …] */
const ev=(...a)=>{if(EV.length<100)EV.push(a)};
function fresh(p){
  const x=p.c>>1,y=p.r-5,body=[0,1,2,3].map(k=>(y+k)*p.c+x);
  return{mode:'play',body,pt:body[3],d:0,q:[],grow:0,food:-1,rare:null,eat:0,rares:0,score:0,wait:1,rest:0}; /* pt : case que la queue quitte ; q : virages en attente ; wait : attend la première direction */
}
/* case libre au hasard, si possible à trois cases au moins de la tête ; -1 s'il n'y en a plus */
function spawn(S){
  const {p,st}=S,no=new Uint8Array(p.c*p.r),free=[],h=st.body[0];
  for(const c of st.body)no[c]=1;
  if(st.food>=0)no[st.food]=1;if(st.rare)no[st.rare.c]=1;
  for(let i=0;i<no.length;i++)if(!no[i]&&!p.ob[i])free.push(i);
  if(!free.length)return -1;
  const far=free.filter(i=>Math.abs(i%p.c-h%p.c)+Math.abs((i/p.c|0)-(h/p.c|0))>2),L=far.length?far:free;
  return L[Math.random()*L.length|0];
}
const stepT=S=>1/(lv(S).v*(1+Math.min(.45,S.st.eat*.012)));
/* case suivante dans la direction d, -1 hors de la grille */
function next(S,d){
  const {c:C,r:R}=S.p,h=S.st.body[0];let x=h%C+DX[d],y=(h/C|0)+DY[d];
  if(lv(S).wrap){x=(x+C)%C;y=(y+R)%R}
  return x<0||x>=C||y<0||y>=R?-1:y*C+x;
}
/* case mortelle : bord, obstacle, corps ; la case de la queue se libère si le serpent ne grandit pas */
function lethal(S,n){
  const {p,st}=S;if(n<0||p.ob[n])return true;
  const i=st.body.indexOf(n);
  return i>=0&&!(i===st.body.length-1&&!st.grow);
}
const X=(S,c)=>c%S.p.c+.5,Y=(S,c)=>(c/S.p.c|0)+.5;
function step(S){
  const {p,st}=S,d=st.q.length?st.q.shift():st.d,n=next(S,d);
  st.d=d;
  if(lethal(S,n)){const h=st.body[0];st.mode='dead';st.rest=0;st.q=[];ev('dead',X(S,h)+DX[d]*.5,Y(S,h)+DY[d]*.5);return}
  let grow=false;const ate=n===st.food,lit=!!st.rare&&n===st.rare.c;
  st.body.unshift(n);
  if(ate){st.eat++;st.score+=10;st.food=-1;grow=true;ev('eat',X(S,n),Y(S,n))}
  else if(lit){
    const pts=20+Math.round(8*st.rare.t/st.rare.m)*10;
    st.rares++;st.score+=pts;st.rare=null;st.grow+=2;ev('rare',X(S,n),Y(S,n),pts);
  }
  if(!grow&&st.grow>0){st.grow--;grow=true}
  st.pt=st.body[st.body.length-1];
  if(!grow)st.body.pop();
  if(st.body.length>=p.free){st.mode='won';st.rest=0;st.score+=1000;st.food=-1;st.rare=null;ev('won',p.c/2,p.r/2);return}
  if(st.food<0)st.food=spawn(S);
  if(ate&&st.eat%5===0&&!st.rare){const c=spawn(S),m=lv(S).rare;if(c>=0){st.rare={c,t:m,m};ev('luciole',X(S,c),Y(S,c))}}
}
/* virage demandé : deux au plus en attente, jamais de demi-tour */
function turn(S,d){
  const st=S.st,q=st.q;if(st.mode!=='play'||paused)return;
  const l=q.length?q[q.length-1]:st.d;
  if((d+2)%4===l)return;
  if(st.wait){st.wait=0;st.d=d;acc=stepT(S);return}
  if(d===l||q.length>=2)return;
  q.push(d);
}

/* ==================== affichage ==================== */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,cx=null,K=20,bg=null,bgP=null; /* K : pixels réels par case */
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const vgrad=(g,y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const rgrad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const vw=p=>p.c+2*M,vh=p=>p.r+2*M+HB;
const base=g=>g.setTransform(K,0,0,K,M*K,(M+HB)*K);
function stone(g,x,y,w,h,r,k){
  g.fillStyle='rgba(0,0,0,.4)';rr(g,x+.05,y+.09,w,h,r);g.fill();
  g.fillStyle=vgrad(g,y,y+h,`hsl(84 9% ${54+k*8}%)`,`hsl(96 9% ${39+k*6}%)`,`hsl(120 11% ${24+k*4}%)`);rr(g,x,y,w,h,r);g.fill();
  g.strokeStyle='rgba(8,14,6,.6)';g.lineWidth=.035;g.stroke();
}
function makeBg(S){
  const {c:C,r:R,ob}=S.p,wrap=lv(S).wrap,r=rng(C*131+R*17+ob.reduce((s,v,i)=>s+v*i,0));
  bgP=S.p;bg=mkc(cv.width,cv.height);const g=bg.getContext('2d');base(g);
  g.fillStyle='#0c1208';g.fillRect(-M,-M-HB,vw(S.p),vh(S.p));
  g.fillStyle=vgrad(g,-M-HB,-M,'#27331a','#151d0e');g.fillRect(-M,-M-HB,vw(S.p),HB);
  /* sol de mousse, en damier discret pour se repérer */
  for(let y=0;y<R;y++)for(let x=0;x<C;x++){g.fillStyle=(x+y)&1?`hsl(92 31% ${12.5+r()*1.6}%)`:`hsl(94 30% ${15.5+r()*1.6}%)`;g.fillRect(x,y,1.02,1.02)}
  for(let k=0;k<C*R*1.6;k++){const x=r()*C,y=r()*R,a=r()*.6-.3;g.strokeStyle=`hsl(${80+r()*30} 40% ${24+r()*16}% / .4)`;g.lineWidth=.03;g.beginPath();g.moveTo(x,y);g.lineTo(x+a*.3,y-.12-r()*.08);g.stroke()}
  g.fillStyle=rgrad(g,C/2,R*.4,R*.75,'rgba(190,230,120,.1)','rgba(20,40,10,0)','rgba(0,0,0,.3)');g.fillRect(0,0,C,R);
  if(wrap){
    /* bords ouverts : lisière claire et chevrons tournés vers l'extérieur */
    g.fillStyle='#1d2a12';for(const a of[[-M,-M,C+2*M,M],[-M,R,C+2*M,M],[-M,0,M,R],[C,0,M,R]])g.fillRect(a[0],a[1],a[2],a[3]);
    g.strokeStyle='#a9cf62';g.lineWidth=.07;g.lineCap=g.lineJoin='round';
    const chev=(x,y,d)=>{const ux=DX[d],uy=DY[d];g.beginPath();g.moveTo(x-ux*.07+uy*.15,y-uy*.07+ux*.15);g.lineTo(x+ux*.08,y+uy*.08);g.lineTo(x-ux*.07-uy*.15,y-uy*.07-ux*.15);g.stroke()};
    for(let x=0;x<C;x+=2){chev(x+.5,-M/2,0);chev(x+.5,R+M/2,2)}
    for(let y=1;y<R;y+=2){chev(-M/2,y+.5,3);chev(C+M/2,y+.5,1)}
    g.globalAlpha=.4;g.lineWidth=.04;g.strokeRect(0,0,C,R);g.globalAlpha=1;
  }else{
    /* murets de pierre */
    const run=(len,f)=>{let x=0;while(x<len-.01){let w=.7+r()*.7;if(len-x-w<.5)w=len-x;f(x,w,r());x+=w}};
    run(C+2*M,(x,w,k)=>stone(g,x-M+.02,-M+.02,w-.04,M-.05,.12,k));run(C+2*M,(x,w,k)=>stone(g,x-M+.02,R+.02,w-.04,M-.05,.12,k));
    run(R,(y,h,k)=>stone(g,-M+.02,y+.02,M-.05,h-.04,.12,k));run(R,(y,h,k)=>stone(g,C+.02,y+.02,M-.05,h-.04,.12,k));
    g.fillStyle=vgrad(g,0,.3,'rgba(0,0,0,.4)','rgba(0,0,0,0)');g.fillRect(0,0,C,.3);
  }
  /* rochers moussus */
  for(let i=0;i<ob.length;i++)if(ob[i]){
    const x=i%C,y=i/C|0,k=r();stone(g,x+.05,y+.05,.9,.88,.24,k);
    g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.ellipse(x+.38,y+.24,.22,.09,-.2,0,TAU);g.fill();
    g.fillStyle='hsl(88 45% 34% / .85)';g.beginPath();g.ellipse(x+.62,y+.2,.27,.12,.15,0,TAU);g.fill();g.beginPath();g.ellipse(x+.24,y+.7,.13,.16,.3,0,TAU);g.fill();
    g.strokeStyle='rgba(10,16,8,.4)';g.lineWidth=.04;g.beginPath();g.moveTo(x+.5,y+.42);g.lineTo(x+.6,y+.6);g.lineTo(x+.54,y+.78);g.stroke();
  }
}

/* ---------- effets ---------- */
let parts=[],rings=[],floats=[],clock=0,shake=0,ha=-TAU/4,want=false;
function resetFx(){parts=[];rings=[];floats=[];shake=0;EV.length=0}
function burst(x,y,n,c,v){if(RM)n=Math.min(n,4);for(let i=0;i<n&&parts.length<200;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.7);parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q,l:0,m:.35+Math.random()*.35,r:.05+Math.random()*.07,c:c[i%c.length]})}}
function events(S){
  for(const e of EV){
    const [n,x,y]=e;
    if(n==='eat'){burst(x,y,10,['#ff6b6b','#ffd0c4','#b8dc68'],4.5);rings.push({x,y,l:0,m:.3,r:.9,c:'#ff9a8a'});floats.push({x,y,l:0,t:'+10',c:'#ffe1d6'})}
    else if(n==='rare'){burst(x,y,24,['#fff3b0','#ffd84a','#c8f0ff'],6);rings.push({x,y,l:0,m:.5,r:1.7,c:'#ffe27a'});floats.push({x,y,l:-.2,t:'+'+e[3],c:'#ffe88a'})}
    else if(n==='luciole'){rings.push({x,y,l:0,m:.5,r:1.2,c:'#ffe27a'});want=true}
    else if(n==='dead'){burst(x,y,16,['#fff','#e6e0c0','#8a9478'],5);shake=.22}
    else if(n==='won')for(let k=0;k<6;k++)burst(Math.random()*S.p.c,Math.random()*S.p.r,14,['#fff3b0','#b8dc68','#ff9a8a'],6);
    sound(n,e);
  }
  if(EV.length)subtitle(S);
  EV.length=0;
}
function stepFx(dt){
  for(const p of parts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2.5*dt;p.vy*=1-2.5*dt}
  parts=parts.filter(p=>p.l<p.m);
  for(const a of[rings,floats])for(const p of a)p.l+=dt;
  rings=rings.filter(p=>p.l<p.m);floats=floats.filter(p=>p.l<.8);
  shake=Math.max(0,shake-dt*.6);
}

/* ---------- réglages propres à ce jeu, sons de synthèse (créés au premier toucher) ---------- */
const PREF='casse-tete.serpent';
let pref={son:1,croix:0};
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
let ac=null,mast=null;
function audio(){
  if(!pref.son)return;
  try{
    if(!ac){
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      ac=new C();mast=ac.createGain();mast.gain.value=.5;mast.connect(ac.destination);
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
function tone(type,f0,f1,t,v,at){
  const T=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);o.connect(g);g.connect(mast);o.start(T);o.stop(T+t+.02);
}
function sound(n,e){
  if(!pref.son||!ac||ac.state!=='running')return;
  try{switch(n){
    case 'eat':tone('sine',330,620,.09,.24);tone('triangle',760,820,.07,.1,.06);break;
    case 'luciole':tone('sine',1175,1175,.12,.08);tone('sine',1568,1568,.2,.07,.1);break;
    case 'rare':[784,988,1175,1568].forEach((f,i)=>tone('sine',f,f,.16,.15,i*.06));break;
    case 'dead':tone('sawtooth',240,60,.4,.18);tone('sine',120,40,.5,.3);break;
    case 'won':[523,659,784,988,1175].forEach((f,i)=>tone('triangle',f,f,.32,.17,i*.12));break;
    case 'count':tone('sine',e[1],e[1],.09,.14);break;
  }}catch(_){}
}

/* ---------- serpent ---------- */
/* direction d'une case à sa voisine ; troisième valeur : vrai si l'on passe par un bord ouvert */
function unit(S,a,b){
  const C=S.p.c;let dx=b%C-a%C,dy=(b/C|0)-(a/C|0);const far=Math.abs(dx)>1||Math.abs(dy)>1;
  if(dx>1)dx=-1;else if(dx<-1)dx=1;
  if(dy>1)dy=-1;else if(dy<-1)dy=1;
  return[dx,dy,far];
}
/* tracés du corps (coupés aux bords ouverts), de la tête jusqu'à la troisième case avant la fin ; f : avancée entre deux cases */
function trace(S,f){
  const B=S.st.body,n=B.length,P=c=>[X(S,c),Y(S,c)],out=[],[ux,uy,far]=unit(S,B[1],B[0]),p0=P(B[0]),p1=P(B[1]),H=[p1[0]+ux*f,p1[1]+uy*f],heads=[H];
  if(far){const G=[p0[0]-ux*(1-f),p0[1]-uy*(1-f)];heads.push(G);out.push([G,[p0[0]-ux,p0[1]-uy]])}
  let line=[H,p1];out.push(line);
  for(let i=1;i<n-3;i++){
    const [vx,vy,w]=unit(S,B[i],B[i+1]),a=P(B[i]),b=P(B[i+1]);
    if(w){line.push([a[0]+vx,a[1]+vy]);line=[[b[0]-vx,b[1]-vy],b];out.push(line)}else line.push(b);
  }
  /* queue effilée : pastilles [x, y, distance au bout] */
  const tail=[],end=S.st.pt!==B[n-1],tot=2+(end?1-f:0),seg=[[B[n-3],B[n-2],1],[B[n-2],B[n-1],1]];if(end)seg.push([B[n-1],S.st.pt,1-f]);
  seg.forEach(([a,b,len],j)=>{
    const [vx,vy,w]=unit(S,a,b),A=P(a),Q=P(b);
    for(let t=0;t<=len+.001;t+=.125){tail.push([A[0]+vx*t,A[1]+vy*t,tot-j-t]);if(w)tail.push([Q[0]-vx*(1-t),Q[1]-vy*(1-t),tot-j-t])}
  });
  return{out,heads,tail,ux,uy};
}
function line(g,p){
  g.moveTo(p[0][0],p[0][1]);
  for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);
  const e=p[p.length-1];g.lineTo(e[0],e[1]);
}
function snake(S,f){
  const st=S.st,B=st.body,n=B.length,T=trace(S,f),dead=st.mode==='dead';
  const pal=dead?['#1b2114','#8d9779','#b4bb9f','#5d664d']:['#1f330c','#a5cf3f','#d8ee86','#5c8a1e'];
  const pass=(w,c,ox,oy)=>{
    cx.strokeStyle=cx.fillStyle=c;cx.lineWidth=w*2;cx.lineCap=cx.lineJoin='round';
    cx.save();cx.translate(ox,oy);
    cx.beginPath();for(const p of T.out)line(cx,p);cx.stroke();
    cx.beginPath();for(const [x,y,e] of T.tail){const r=w*(.26+.74*Math.pow(clamp(e/2,0,1),.7));cx.moveTo(x+r,y);cx.arc(x,y,r,0,TAU)}cx.fill();
    cx.restore();
  };
  pass(.38,'rgba(0,0,0,.35)',.06,.13);pass(.4,pal[0],0,0);pass(.345,pal[1],0,0);
  /* losanges du dos : ils avancent avec le serpent */
  cx.fillStyle=pal[3];cx.beginPath();
  for(let i=1;i<n-2;i++){
    const [vx,vy,w]=unit(S,B[i+1],B[i]),r=i&1?.17:.11,at=(x,y)=>{cx.moveTo(x,y-r);cx.lineTo(x+r,y);cx.lineTo(x,y+r);cx.lineTo(x-r,y);cx.closePath()};
    at(X(S,B[i+1])+vx*f,Y(S,B[i+1])+vy*f);if(w)at(X(S,B[i])-vx*(1-f),Y(S,B[i])-vy*(1-f));
  }
  cx.fill();
  cx.globalAlpha=.5;pass(.055,pal[2],-.13,-.17);cx.globalAlpha=1;
  /* tête */
  const H=T.heads[0],near=c=>c>=0&&Math.abs(X(S,c)-H[0])+Math.abs(Y(S,c)-H[1])<1.9,open=!dead&&(near(st.food)||(st.rare&&near(st.rare.c)));
  for(const [x,y] of T.heads){
    cx.save();cx.translate(x,y);cx.rotate(ha);
    if(!dead&&!open&&(clock*1.1%1)<.28){cx.strokeStyle='#ff5d6c';cx.lineWidth=.06;cx.beginPath();cx.moveTo(.4,0);cx.lineTo(.68,0);cx.moveTo(.68,0);cx.lineTo(.8,-.09);cx.moveTo(.68,0);cx.lineTo(.8,.09);cx.stroke()}
    const hd=()=>{cx.beginPath();cx.moveTo(-.38,-.3);cx.bezierCurveTo(-.1,-.52,.3,-.44,.52,-.16);cx.quadraticCurveTo(.6,0,.52,.16);cx.bezierCurveTo(.3,.44,-.1,.52,-.38,.3);cx.quadraticCurveTo(-.5,0,-.38,-.3);cx.closePath()};
    hd();cx.fillStyle=vgrad(cx,-.45,.45,pal[2],pal[1],pal[1]);cx.fill();cx.strokeStyle=pal[0];cx.lineWidth=.055;cx.stroke();
    if(open){cx.fillStyle='#6e1a24';cx.beginPath();cx.moveTo(.12,0);cx.lineTo(.6,-.21);cx.quadraticCurveTo(.5,0,.6,.21);cx.closePath();cx.fill()}
    for(const s of[-1,1]){
      if(dead){cx.strokeStyle=pal[0];cx.lineWidth=.06;cx.beginPath();cx.moveTo(.02,s*.24-.08);cx.lineTo(.18,s*.24+.08);cx.moveTo(.18,s*.24-.08);cx.lineTo(.02,s*.24+.08);cx.stroke();continue}
      cx.fillStyle='#fffbe6';disc(cx,.1,s*.25,.13);cx.fill();cx.fillStyle='#18210c';disc(cx,.14,s*.25,.07);cx.fill();cx.fillStyle='#fff';disc(cx,.165,s*.25-.03,.022);cx.fill();
    }
    cx.restore();
  }
}
function berry(x,y){
  const q=RM?1:1+Math.sin(clock*4)*.05;
  cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(x+.05,y+.32,.3,.11,0,0,TAU);cx.fill();
  cx.save();cx.translate(x,y);cx.scale(q,q);
  cx.fillStyle=rgrad(cx,-.1,-.06,.5,'#ff9d92','#e8323f','#8c0f22');disc(cx,0,.05,.32);cx.fill();
  cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.ellipse(-.12,-.07,.08,.05,-.6,0,TAU);cx.fill();
  cx.strokeStyle='#5d7a2a';cx.lineWidth=.06;cx.lineCap='round';cx.beginPath();cx.moveTo(0,-.24);cx.quadraticCurveTo(.02,-.36,.1,-.42);cx.stroke();
  cx.fillStyle='#8fc24a';cx.beginPath();cx.moveTo(.02,-.26);cx.quadraticCurveTo(-.14,-.48,-.32,-.36);cx.quadraticCurveTo(-.2,-.18,.02,-.26);cx.fill();
  cx.restore();
}
function firefly(x,y,r){
  const t=r.t/r.m,b=RM?0:Math.sin(clock*5)*.05,blink=t<.3&&!RM&&(clock*6%1)<.4;
  cx.fillStyle=rgrad(cx,x,y,1.05,`rgba(255,236,130,${blink?.25:.6})`,'rgba(255,210,70,.16)','rgba(255,200,60,0)');disc(cx,x,y,1.05);cx.fill();
  /* anneau du temps restant */
  cx.lineCap='round';cx.strokeStyle='rgba(0,0,0,.35)';cx.lineWidth=.08;disc(cx,x,y,.46);cx.stroke();
  cx.strokeStyle=t<.3?'#ff9a5a':'#ffe27a';cx.beginPath();cx.arc(x,y,.46,-TAU/4,-TAU/4+TAU*clamp(t,.01,1));cx.stroke();
  cx.save();cx.translate(x,y+b);
  cx.fillStyle='rgba(215,240,255,.75)';const w=RM?.5:.4+Math.abs(Math.sin(clock*26))*.25;for(const s of[-1,1]){cx.beginPath();cx.ellipse(s*.15,-.1,.18,.09,s*-w,0,TAU);cx.fill()}
  cx.fillStyle='#4a3a1c';cx.beginPath();cx.ellipse(0,-.07,.09,.14,0,0,TAU);cx.fill();
  cx.fillStyle=blink?'#d8a93a':'#fff3a0';cx.beginPath();cx.ellipse(0,.12,.1,.14,0,0,TAU);cx.fill();
  cx.restore();
}

/* ---------- dessin d'une image ---------- */
const FONT='Outfit,system-ui,sans-serif';
/* texte posé en pixels réels : une police de moins d'un pixel mise à l'échelle serait mal rendue ; x, y et taille restent en cases */
function text(t,x,y,sz,col,al,w,edge){
  cx.save();cx.setTransform(1,0,0,1,0,0);
  cx.font=`${w||600} ${(sz*K).toFixed(1)}px ${FONT}`;cx.textAlign=al||'left';cx.textBaseline='alphabetic';
  const u=(x+M)*K,v=(y+M+HB)*K;
  if(edge){cx.lineWidth=.14*K;cx.lineJoin='round';cx.strokeStyle='rgba(8,14,4,.8)';cx.strokeText(t,u,v)}
  cx.fillStyle=col;cx.fillText(t,u,v);cx.restore();
}
function overlay(S,a,b){
  const {c:C,r:R}=S.p,y=R*.42;
  cx.fillStyle=vgrad(cx,y-2,y+1.8,'rgba(8,14,4,0)','rgba(8,14,4,.85)','rgba(8,14,4,0)');cx.fillRect(0,y-2,C,3.8);
  if(a)text(a,C/2,y,1.05,'#fff','center');
  if(b)text(b,C/2,a?y+.8:y+.1,.52,'#d3e6ac','center',500);
}
function draw(S,f){
  if(!cx)return;
  const {p,st}=S;
  if(!bg||bgP!==p)makeBg(S);
  cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.drawImage(bg,0,0);
  base(cx);
  text(nf(st.score),0,-M-.42,.82,'#fff');
  text(`Longueur ${st.body.length} sur ${p.free}`,p.c,-M-.44,.52,'#cfe0a8','right',500);
  cx.save();cx.beginPath();cx.rect(0,0,p.c,p.r);cx.clip();
  if(shake>0&&!RM)cx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  if(st.food>=0)berry(X(S,st.food),Y(S,st.food));
  if(st.rare)firefly(X(S,st.rare.c),Y(S,st.rare.c),st.rare);
  snake(S,f);
  for(const q of rings){const k=q.l/q.m;cx.globalAlpha=(1-k)*.85;cx.strokeStyle=q.c;cx.lineWidth=.12*(1-k)+.02;disc(cx,q.x,q.y,q.r*(1-(1-k)*(1-k)));cx.stroke()}
  for(const q of parts){cx.globalAlpha=1-q.l/q.m;cx.fillStyle=q.c;disc(cx,q.x,q.y,q.r);cx.fill()}
  cx.globalAlpha=1;
  for(const q of floats){cx.globalAlpha=clamp((.8-q.l)*3,0,1);text(q.t,clamp(q.x,1,p.c-1),Math.max(.8,q.y-.5-Math.max(0,q.l)*1.2),.58,q.c,'center',600,true)}
  cx.globalAlpha=1;
  if(!S.done){
    if(paused){
      cx.fillStyle='rgba(8,14,4,.5)';cx.fillRect(0,0,p.c,p.r);
      overlay(S,st.wait?'Prêt ?':'Pause',st.wait?'Glissez dans une direction':'Touchez pour reprendre');
    }else if(cd>0)overlay(S,String(Math.ceil(cd/(CD/3))),'');
    else if(st.wait)overlay(S,'','Glissez dans une direction');
  }
  cx.restore();
}

/* ==================== boucle, commandes ==================== */
let raf=0,last=0,acc=0,frac=1,cd=0,cdn=0,paused=true,dirty=true,cur=null,ptr=null;
const sheetOpen=()=>!document.getElementById('sheet').hidden;
const alive=S=>S&&S.g==='serpent'&&CT.view==='game'&&!S.done&&S.st;
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function subtitle(S){CT.sub(`${CT.LL(spec,S.diff)} · ${lv(S).wrap?'Bords ouverts':lv(S).ob?'Murs et rochers':'Murs autour'}`)}
function setPause(S,p){
  if(paused===p)return;
  paused=p;dirty=true;cd=0;
  if(p){ptr=null;CT.save()}
  else{audio();last=performance.now();if(!S.st.wait&&S.st.mode==='play'){cd=CD;cdn=0}}
  CT.tools();
}
function frame(now){
  raf=0;const S=CT.S;if(!alive(S)){cur=null;return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)),st=S.st;last=now;
  if(!paused&&(sheetOpen()||document.hidden))setPause(S,true);
  if(paused){if(dirty){dirty=false;draw(S,frac)}return}
  clock+=dt;
  if(cd>0){
    const n=Math.ceil(cd/(CD/3));if(n!==cdn){cdn=n;sound('count',['count',n===1?660:440])}
    cd-=dt;stepFx(dt);draw(S,frac);return;
  }
  if(st.mode!=='play')st.rest+=dt;
  else if(!st.wait){
    if(st.rare){st.rare.t=Math.max(0,st.rare.t-dt);if(!st.rare.t)st.rare=null}
    acc+=dt;
    const T=stepT(S);
    for(let k=0;k<3&&st.mode==='play'&&acc>=T;k++){
      if(acc<T+GRACE&&lethal(S,next(S,st.q.length?st.q[0]:st.d)))break;
      acc=Math.min(acc-T,T*.5);step(S);
    }
    frac=st.mode==='play'?clamp(acc/T,0,1):1;
  }
  /* la tête pivote vers sa direction */
  const [ux,uy]=unit(S,st.body[1],st.body[0]);let d=Math.atan2(uy,ux)-ha;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;ha+=d*Math.min(1,dt*24);
  events(S);stepFx(dt);draw(S,frac);
  if(st.score>0&&!S.hist.length)CT.pushHist([]); /* partie entamée : l'accueil demande confirmation avant de l'abandonner */
  if(want){want=false;CT.save()}
  if(st.mode==='dead'&&st.rest>.8)CT.end('lose');
  else if(st.mode==='won'&&st.rest>1)CT.end('win');
}

/* ---------- jeu ---------- */
const KEY={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,z:0,d:1,s:2,q:3};
const PAD=[[3,'Gauche','l'],[0,'Haut','u'],[1,'Droite','r'],[2,'Bas','b']];
const ARW=['M12 19V6M6 11.500l6-6 6 6','M5 12h13M12.500 6l6 6-6 6','M12 5v13M6 12.500l6 6 6-6','M19 12H6M11.500 6l-6 6 6 6'];
function padPress(S,d){audio();if(paused)setPause(S,false);turn(S,d)}
const spec={
  name:'Serpent',alias:'Grandir sans se mordre',fam:'arcade',ord:3,pal:'moss',noun:'partie',
  label:d=>{const L=LV[d]||LV.moyen;return `${L.c} × ${L.r}, ${L.wrap?'bords ouverts':L.ob?'murs et rochers':'murs autour'}`},
  winTitle:'Grille remplie',loseTitle:'Partie terminée',
  rule:'Guidez le serpent vers les baies : il grandit à chaque bouchée et ne doit jamais se mordre.',
  rules:`<ul><li>Une baie vaut 10 points et allonge le serpent d’une case. L’allure augmente peu à peu.</li><li>Toutes les cinq baies, une luciole apparaît pour quelques secondes. L’anneau montre le temps restant : plus vous la prenez tôt, plus elle rapporte, de 20 à 100 points. Elle allonge le serpent de deux cases.</li><li>La partie s’arrête si la tête touche le corps, un mur ou un rocher. La case que le bout de la queue quitte est libre.</li><li>La partie est gagnée si le serpent remplit toute la grille : 1 000 points de plus.</li></ul>
    <p>Glissez le doigt dans une direction pour tourner, sans avoir à le lever. Deux virages peuvent être demandés d’avance ; le demi-tour est impossible. Le bouton Croix affiche des touches de direction. Au clavier : flèches, P pour la pause.</p>
    <p>En Facile, on traverse les bords pour ressortir en face. En Moyen, des murs entourent la grille. En Difficile et en Expert, s’ajoutent des rochers et une allure plus vive.</p>`,
  vignette:`<defs><linearGradient id="v-serpent-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3b5420"/><stop offset="1" stop-color="#141f0b"/></linearGradient><linearGradient id="v-serpent-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cfe96a"/><stop offset="1" stop-color="#86b22c"/></linearGradient><radialGradient id="v-serpent-r" cx=".35" cy=".3" r=".8"><stop stop-color="#ffa79c"/><stop offset=".5" stop-color="#e8323f"/><stop offset="1" stop-color="#8c0f22"/></radialGradient><radialGradient id="v-serpent-l"><stop stop-color="#fff6b8"/><stop offset=".3" stop-color="#ffe27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-serpent-b)"/><g fill="#fff" opacity=".05"><path d="M0 0h16v16H0zM32 0h16v16H32zM64 0h16v16H64zM16 16h16v16H16zM48 16h16v16H48zM80 16h16v16H80zM0 32h16v16H0zM32 32h16v16H32zM64 32h16v16H64zM16 48h16v16H16zM48 48h16v16H48zM80 48h16v16H80zM0 64h16v16H0zM32 64h16v16H32zM64 64h16v16H64zM16 80h16v16H16zM48 80h16v16H48zM80 80h16v16H80z"/></g><circle cx="80" cy="74" r="17" fill="url(#v-serpent-l)"/><circle cx="80" cy="74" r="3.200" fill="#fffbe0"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 80h36a12 12 0 0 0 12-12v-4a12 12 0 0 0-12-12H30a12 12 0 0 1-12-12v-4a12 12 0 0 1 12-12h22" stroke="#000" stroke-opacity=".35" stroke-width="15" transform="translate(1.500 3)"/><path d="M14 80h36a12 12 0 0 0 12-12v-4a12 12 0 0 0-12-12H30a12 12 0 0 1-12-12v-4a12 12 0 0 1 12-12h22" stroke="#1f330c" stroke-width="16"/><path d="M14 80h36a12 12 0 0 0 12-12v-4a12 12 0 0 0-12-12H30a12 12 0 0 1-12-12v-4a12 12 0 0 1 12-12h22" stroke="url(#v-serpent-s)" stroke-width="13"/><path d="M14 80h36a12 12 0 0 0 12-12v-4a12 12 0 0 0-12-12H30a12 12 0 0 1-12-12v-4a12 12 0 0 1 12-12h16" stroke="#5c8a1e" stroke-width="4" stroke-dasharray=".1 9"/></g><path d="M48 14.500c8-2 17 2 19 9.500-2 7.500-11 11.500-19 9.500z" fill="#d8ee86" stroke="#1f330c" stroke-width="1.600"/><circle cx="57" cy="19" r="2.900" fill="#fffbe6"/><circle cx="57" cy="29" r="2.900" fill="#fffbe6"/><circle cx="58" cy="19" r="1.500" fill="#18210c"/><circle cx="58" cy="29" r="1.500" fill="#18210c"/><path d="M67 24h6l3-2.500M73 24l3 2.500" fill="none" stroke="#ff5d6c" stroke-width="1.500" stroke-linecap="round"/><circle cx="85" cy="25" r="6.500" fill="url(#v-serpent-r)"/><path d="M85 19c-1-4-5-5-8-3.500 1.500 3.500 5 5 8 3.500z" fill="#8fc24a"/>`,
  glyph:'<path d="M9 40h21a6.500 6.500 0 0 0 0-13H18a6.500 6.500 0 0 1 0-13h11" fill="none" stroke="#fff" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><circle cx="29.500" cy="14" r="5" fill="#fff"/><circle cx="41" cy="14" r="3.400" fill="#fff" opacity=".8"/>',
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="srp-pause" viewBox="0 0 24 24"><path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/></symbol>
<symbol id="srp-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="srp-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>
<symbol id="srp-croix" viewBox="0 0 24 24"><path d="M9 3.500h6V9h5.500v6H15v5.500H9V15H3.500V9H9z"/></symbol>`);
    ct.css(`#app.gm-serpent{color-scheme:dark;--sl:0%;--sc1:#202c13;--sc2:#0b1107;--sx:radial-gradient(80% 34% at 50% 0%,rgba(170,215,90,.17),transparent),radial-gradient(60% 26% at 90% 100%,rgba(255,215,90,.1),transparent)}
.gm-serpent .timer{display:none}
.gm-serpent .gbar{grid-template-columns:44px minmax(0,1fr) 44px;padding-block:6px 4px}
.gm-serpent .stage{padding:0}
.gm-serpent .tools{padding-block:8px 10px}
.srp{display:grid;place-items:center;overflow:hidden;touch-action:none}
.srp canvas{display:block;border-radius:14px;touch-action:none;box-shadow:0 14px 30px -10px rgba(0,0,0,.8)}
.srp-pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:46px 46px;gap:8px;touch-action:none}
.srp-pad .tbtn{height:auto;touch-action:none;-webkit-user-select:none;user-select:none}
.srp-l{grid-area:1/1/3/2}.srp-u{grid-area:1/2/2/3}.srp-b{grid-area:2/2/3/3}.srp-r{grid-area:1/3/3/4}`);
    /* la croix réagit dès l'appui, sans attendre le « click » */
    ct.toolsEl.addEventListener('pointerdown',e=>{
      const b=e.target.closest('[data-sd]'),S=CT.S;if(!b||!alive(S)||sheetOpen())return;
      e.preventDefault();padPress(S,+b.dataset.sd);
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive(CT.S)&&!paused)setPause(CT.S,true)});
  },
  gen(d){const L=LV[d]||LV.moyen,ob=field(L);return{c:L.c,r:L.r,ob,free:ob.reduce((n,v)=>n+(v?0:1),0)}},
  init(p,d){const S={p,diff:d,st:fresh(p)};S.st.food=spawn(S);return{st:S.st}},
  snapKeys:['none'],
  score:S=>S.st.score,
  render(S){
    if(!cv){cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','Terrain de jeu');cx=cv.getContext('2d',{alpha:false})}
    if(cv.parentNode!==CT.board)CT.board.replaceChildren(cv);
    CT.board.className='srp';
    subtitle(S);dirty=true;
    if(alive(S))kick();else draw(S,frac);
  },
  fit(S){
    const w=CT.stage.clientWidth,h=CT.stage.clientHeight,p=S.p,k=Math.max(10,Math.min((w-6)/vw(p),(h-6)/vh(p))),cw=Math.floor(vw(p)*k);
    if(!cv)this.render(S);
    CT.board.style.cssText=`width:${w}px;height:${h}px`;
    cv.style.cssText=`width:${cw}px;height:${Math.floor(vh(p)*k)}px`;
    const px=Math.round(cw*Math.min(3,window.devicePixelRatio||1)),py=Math.round(px*vh(p)/vw(p));
    if(cv.width!==px||cv.height!==py){cv.width=px;cv.height=py;bg=null}
    if(K!==px/vw(p)){K=px/vw(p);bg=null}
  },
  resumed(S){
    if(cur!==S.st){resetFx();cur=S.st;acc=0;frac=S.st.wait||S.st.mode!=='play'?1:0;ha=Math.atan2(DY[S.st.d],DX[S.st.d])}
    paused=true;cd=0;ptr=null;want=false;dirty=true;
    CT.tools();subtitle(S);kick();
  },
  tools(S){
    const pad=pref.croix?`<div class="srp-pad" role="group" aria-label="Direction">${PAD.map(([d,l,k])=>`<button class="tbtn srp-${k}" data-sd="${d}" aria-label="${l}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ARW[d]}"/></svg></button>`).join('')}</div>`:'';
    return `${pad}<div class="trow">${CT.gb('son',pref.son?'srp-son':'srp-muet',pref.son?'Son activé':'Son coupé')}${CT.gb('croix','srp-croix','Croix',pref.croix)}${paused?CT.gb('play','u-play',S.st.wait?'Jouer':'Reprendre'):CT.gb('pause','srp-pause','Pause')}</div>`;
  },
  down(S,e){
    audio();
    if(paused)setPause(S,false);
    if(ptr)return;
    CT.capture(e);ptr={id:e.pointerId,x:e.clientX,y:e.clientY};
  },
  move(S,e){
    if(!ptr||e.pointerId!==ptr.id)return;
    const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
    ptr.x=e.clientX;ptr.y=e.clientY;
    turn(S,Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
  },
  up(S,e){if(ptr&&e.pointerId===ptr.id)ptr=null},
  act(S,x){
    audio();
    if(x==='pause')setPause(S,true);
    else if(x==='play')setPause(S,false);
    else if(x==='croix'){pref.croix=pref.croix?0:1;savePref();CT.tools()}
    else if(x==='son'){pref.son=pref.son?0:1;savePref();if(pref.son)audio();else if(ac)ac.suspend().catch(()=>{});CT.tools()}
  },
  key(S,e){
    if(S.done||e.metaKey||e.ctrlKey||e.altKey)return;
    const d=KEY[e.key];
    if(d!==undefined){e.preventDefault();if(!e.repeat)padPress(S,d)}
    else if(e.key==='p'||e.key==='P'||e.key==='Escape')setPause(S,!paused);
    else if(e.key===' '&&paused){e.preventDefault();setPause(S,false)}
  },
  endText(S){
    const st=S.st;
    return `Longueur ${st.body.length} sur ${S.p.free}, ${st.eat} baie${st.eat>1?'s':''}, ${st.rares} luciole${st.rares>1?'s':''}.`;
  }
};
(window.CTQ=window.CTQ||[]).push(['serpent',spec]);
})();
