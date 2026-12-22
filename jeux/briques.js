/* Casse-tête : Casse-briques (arcade).
   Terrain de 360 × 500 unités, dix colonnes de briques. La logique avance par pas fixes de 1/120 s et chaque balle
   par sous-pas de 2 unités au plus : rien ne se traverse. Tableaux, bonus, dessins et sons propres à ce jeu. */
(()=>{
let CT;
const W=360,H=500,COLS=10,ROWS=13,N=COLS*ROWS,CW=36,CH=18,TOP=30; /* terrain, grille de briques */
const R=5.5,PY=444,PH=11,NY=486; /* rayon de balle, haut et épaisseur de la raquette, hauteur du filet */
const VX=-7,VY=-41,VW=374,VH=548; /* partie dessinée : terrain, cadre et bandeau du score */
const STEP=1/120,TAU=Math.PI*2,CD=1.5;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const rng=s=>{s=Math.abs(Math.floor(s))%2147483646+1;return()=>{s=(s*16807)%2147483647;return s/2147483647}};

/* w : largeur de la raquette, v : vitesse de la balle, n : balles, drop : chance de bonus par brique cassée */
const LV={
  facile:{w:86,v:215,n:4,drop:.2},
  moyen:{w:72,v:265,n:3,drop:.16},
  difficile:{w:60,v:315,n:3,drop:.14},
  expert:{w:50,v:360,n:2,drop:.13}
};
const lv=S=>LV[S.diff]||LV.moyen;

/* ---------- tableaux : 1 à 3 coups, # incassable ---------- */
const BOARDS=[
  {n:'Le muret',m:['1111111111','1111111111','.11111111.','..111111..']},
  {n:'Créneaux',m:['11..11..11','11..11..11','1111111111','2222222222','1111111111']},
  {n:'Sablier',m:['1111111111','.11111111.','..222222..','...2222...','..222222..','.11111111.','1111111111']},
  {n:'Phare',m:['....22....','...2112...','..111111..','....11....','...1111...','...2222...','...1111...','..222222..','.11111111.','#........#']},
  {n:'Semailles',m:['1.1.1.1.1.','.2.2.2.2.2','1.1.1.1.1.','.2.2.2.2.2','1.1.1.1.1.','.3.3.3.3.3']},
  {n:'Moulin',m:['11......22','111....222','.111..222.','..11..22..','....33....','....33....','..22..11..','.222..111.','222....111','22......11']},
  {n:'Marée',m:['..11....11','.1111..111','1122111122','22..2222..','..11....11','.1111..111','1122111122','#...##...#']},
  {n:'Clé de voûte',m:['....33....','..222222..','.21111112.','211....112','21......12','21.1331.12','21.1111.12','##......##']},
  {n:'Papillon',m:['22......22','122....221','1122..2211','1112332111','..123321..','1112332111','112....211','11......11']},
  {n:'Serrure',m:['1111111111','1##1111##1','1#222222#1','1.233332.1','1.233332.1','1#222222#1','1##1111##1','1111111111']},
  {n:'Escalier',m:['3.........','23........','123.......','1123......','11123.....','.11123....','..11123...','...11123..','....11123.','#....11123']},
  {n:'Treillis',m:['1212121212','#.#.##.#.#','1.1.11.1.1','2.2.22.2.2','1.1.11.1.1','2.2.22.2.2','#.#.##.#.#','1212121212']},
  {n:'Le guetteur',m:['...2222...','.22111122.','2211331122','211.33.112','2211331122','.22111122.','...2222...','..#....#..']},
  {n:'Citadelle',m:['3.3.33.3.3','3333333333','#22222222#','#21111112#','#21.33.12#','#21.33.12#','#21111112#','.22222222.','...#..#...']}
];
/* tableau généré : motif symétrique, incassables isolés (ils ne peuvent rien enfermer) */
function genWall(br,seed,k){
  const r=rng(seed),rows=7+Math.min(4,k>>1)+(r()*2|0),motif=r()*4|0,hard=Math.min(.65,.28+k*.04);
  for(let y=0;y<rows;y++)for(let x=0;x<5;x++){
    let on=motif===0?(x+y)%3!==2:motif===1?(x+Math.abs(y-(rows>>1)))%4!==3:motif===2?r()<.72:y%3!==2||x===4;
    if(r()<.1)on=!on;
    if(!on)continue;
    const q=r();br[y*COLS+x]=br[y*COLS+9-x]=q<hard*.35?3:q<hard?2:1;
  }
  if(br.reduce((n,v)=>n+(v>0?1:0),0)<20)for(let c=0;c<COLS*2;c++)br[c]=br[c]||1;
  const nb=1+Math.min(3,k>>1);
  for(let t=0,put=0;t<40&&put<nb;t++){
    const x=r()*5|0,y=1+(r()*(rows-1)|0),pair=[y*COLS+x,y*COLS+9-x];
    let ok=true;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(const i of pair){const c=i%COLS+dx,l=(i/COLS|0)+dy;if(c>=0&&c<COLS&&l>=0&&l<ROWS&&br[l*COLS+c]<0)ok=false}
    if(ok){br[pair[0]]=br[pair[1]]=-1;put++}
  }
}
/* toute case doit pouvoir être atteinte depuis le bas ; sinon les incassables qui la ferment deviennent cassables */
function openUp(br){
  for(let k=0;k<20;k++){
    const seen=new Uint8Array(N),q=[];
    const go=(c,r)=>{if(c<0||c>=COLS||r<0||r>=ROWS)return;const i=r*COLS+c;if(seen[i]||br[i]<0)return;seen[i]=1;q.push(i)};
    for(let c=0;c<COLS;c++)go(c,ROWS-1);
    while(q.length){const i=q.pop(),c=i%COLS,r=i/COLS|0;go(c+1,r);go(c-1,r);go(c,r+1);go(c,r-1)}
    let bad=false;
    for(let i=0;i<N;i++)if(br[i]>=0&&!seen[i]){bad=true;for(const j of[i-1,i+1,i-COLS,i+COLS])if(br[j]<0)br[j]=1}
    if(!bad)return;
  }
}
function buildWall(p,d,i){
  const br=new Array(N).fill(0);
  if(i<BOARDS.length)BOARDS[i].m.forEach((row,r)=>{for(let c=0;c<COLS;c++){const ch=row[c];br[r*COLS+c]=ch==='#'?-1:(+ch||0)}});
  else genWall(br,p.seed+i*7919,i-BOARDS.length);
  if(d==='facile')for(let c=0;c<N;c++)if(br[c]===3)br[c]=2;
  openUp(br);
  return br;
}
const boardName=i=>i<BOARDS.length?BOARDS[i].n:'';

/* ---------- bonus ---------- (pictogrammes en traits, 24 × 24, communs au terrain et aux règles) */
const BONUS={
  long:{n:'Allonge',t:'raquette une fois et demie plus large',c:'#f0b04a',w:3,s:18,d:'M3 18h18M7 5 3 9l4 4M17 5l4 4-4 4M3 9h18'},
  net:{n:'Filet',t:'rattrape une balle perdue, une seule fois',c:'#58c9a4',w:3,s:0,d:'M3 8h18M3 16h18M4 8l5 8M10 8l5 8M16 8l4 6.4M20 8l-5 8M14 8l-5 8M8 8l-4 6.4'},
  multi:{n:'Essaim',t:'deux balles de plus',c:'#e98bb0',w:3,s:0,d:'M12 3.500a3 3 0 1 0 .01 0M6 13.500a3 3 0 1 0 .01 0M18 13.500a3 3 0 1 0 .01 0'},
  bous:{n:'Boussole',t:'en montant, la balle s’oriente vers une brique',c:'#7fb2f2',w:3,s:10,d:'M12 3a9 9 0 1 0 .01 0M15.800 8.200l-2.200 5.400-5.400 2.200 2.200-5.400z'},
  com:{n:'Comète',t:'la balle traverse les briques cassables',c:'#ff8a4c',w:2,s:6,d:'M16 4.500a3.500 3.500 0 1 0 .01 0M12.500 11.500 4 20M9.500 8.500 4 14M15.500 14.500 10 20'},
  orage:{n:'Orage',t:'cinq briques au hasard prennent un coup',c:'#c9a2f5',w:2,s:0,d:'M7.500 12.500a4 4 0 0 1 0-8 5 5 0 0 1 9.300 0 4 4 0 0 1 0 8M12.500 9.500 9 15.500h5.500L11.500 21'}
};
const BK=Object.keys(BONUS);
function pickBonus(){let n=Math.random()*BK.reduce((s,k)=>s+BONUS[k].w,0);for(const k of BK){n-=BONUS[k].w;if(n<0)return k}return BK[0]}

/* ---------- état ---------- */
function fresh(d){
  const L=LV[d]||LV.moyen;
  return{mode:'play',lv:0,score:0,lives:L.n,px:W/2,pw:L.w,balls:[],br:[],mx:[],nb:0,drops:[],long:0,com:0,bous:0,net:0,combo:0,best:0,broke:0,rest:0,quiet:0,wait:0};
}
const EV=[]; /* événements du calcul, consommés par l'affichage et le son : [nom, x, y, …] */
const ev=(...a)=>{if(EV.length<250)EV.push(a)};
function serve(S){
  const st=S.st,s=lv(S).w*.14;
  st.balls=[{x:clamp(st.px+s,R,W-R),y:PY-R,vx:0,vy:-1,s,q:1,t:0,n:0,g:0}]; /* s : décalage sur la raquette (null : en vol) ; t : temps sans contact utile ; n : déviations ; g : traverse les incassables */
  st.wait=.3;st.combo=0;st.long=st.com=st.bous=0;st.net=0;st.drops=[];
}
function startLevel(S,i){
  const st=S.st;
  st.lv=i;st.br=buildWall(S.p,S.diff,i);st.mx=st.br.slice();st.nb=st.br.reduce((n,v)=>n+(v>0?1:0),0);
  st.mode='play';st.rest=0;st.quiet=0;serve(S);ev('level',i);
}
const speed=(S,b)=>lv(S).v*(1+.028*Math.min(12,S.st.lv))*b.q;
/* direction ramenée à la vitesse v, jamais presque horizontale ni tout à fait verticale */
function setDir(b,vx,vy,v){
  let q=Math.hypot(vx,vy);if(!(q>0)){vx=.2;vy=-1;q=Math.hypot(vx,vy)}
  let ux=vx/q,uy=vy/q;
  if(Math.abs(uy)<.32){uy=uy<0?-.32:.32;ux=(ux<0?-1:1)*Math.sqrt(1-.32*.32)}
  else if(Math.abs(ux)<.04){ux=ux<0?-.04:.04;uy=(uy<0?-1:1)*Math.sqrt(1-.04*.04)}
  b.vx=ux*v;b.vy=uy*v;
}
function turn(b,a){const c=Math.cos(a),s=Math.sin(a),x=b.vx*c-b.vy*s;b.vy=b.vx*s+b.vy*c;b.vx=x}
/* départ de la raquette : l'angle dépend du point d'impact, 61° au plus de la verticale */
function offPaddle(S,b){
  const rel=clamp((b.x-S.st.px)/(S.st.pw/2),-1,1);let a=rel*1.06;if(Math.abs(a)<.05)a=a<0?-.05:.05;
  setDir(b,Math.sin(a),-Math.cos(a),speed(S,b));b.t=0;b.n=0;b.g=0;
}
function launch(S){
  const st=S.st;if(st.mode!=='play'||st.wait>0)return;
  for(const b of st.balls)if(b.s!==null){b.s=null;offPaddle(S,b);ev('launch',b.x,b.y)}
}
const bx=i=>(i%COLS+.5)*CW,by=i=>TOP+((i/COLS|0)+.5)*CH;
function hitBrick(S,i,n,b){
  const st=S.st,v=st.br[i],x=bx(i),y=by(i);
  if(v<0){ev('tin',x,y,i);return}
  if(!v)return;
  if(b){b.t=0;b.n=0}
  st.quiet=0;st.br[i]=Math.max(0,v-n);
  if(st.br[i]){st.score+=10;ev('chip',x,y,i);return}
  st.nb--;st.broke++;st.combo++;if(st.combo>st.best)st.best=st.combo;
  st.score+=50*st.mx[i]+10*Math.min(20,st.combo-1);
  ev('break',x,y,i,st.combo);
  if(st.nb>0&&st.drops.length<3&&Math.random()<lv(S).drop)st.drops.push({x,y,k:pickBonus()});
}
function bricks(S,b){
  const st=S.st;
  if(b.y-R>TOP+ROWS*CH||b.y+R<TOP)return;
  const c0=Math.max(0,Math.floor((b.x-R)/CW)),c1=Math.min(COLS-1,Math.floor((b.x+R)/CW)),r0=Math.max(0,Math.floor((b.y-R-TOP)/CH)),r1=Math.min(ROWS-1,Math.floor((b.y+R-TOP)/CH));
  let best=-1,bd=R*R;
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    const i=r*COLS+c,v=st.br[i];if(!v||(v<0&&b.g))continue;
    const dx=b.x-clamp(b.x,c*CW,(c+1)*CW),dy=b.y-clamp(b.y,TOP+r*CH,TOP+(r+1)*CH),d=dx*dx+dy*dy;
    if(d<bd){bd=d;best=i}
  }
  if(best<0)return;
  if(st.com>0&&st.br[best]>0){hitBrick(S,best,9,b);return}
  const c=best%COLS,r=best/COLS|0,dx=b.x-bx(best),dy=b.y-by(best),sx=dx<0?-1:1,sy=dy<0?-1:1,ox=CW/2+R-Math.abs(dx),oy=CH/2+R-Math.abs(dy);
  /* une face collée à une autre brique ne peut pas être touchée */
  const solid=(k,l)=>{if(k<0||k>=COLS||l<0||l>=ROWS)return false;const v=st.br[l*COLS+k];return v>0||(v<0&&!b.g)};
  const sideX=solid(c+sx,r),sideY=solid(c,r+sy);
  let hor=ox<oy;
  if(hor&&sideX&&!sideY)hor=false;else if(!hor&&sideY&&!sideX)hor=true;
  if(hor&&b.vx*sx>0&&b.vy*sy<0&&!sideY)hor=false;else if(!hor&&b.vy*sy>0&&b.vx*sx<0&&!sideX)hor=true;
  if(hor){b.x=bx(best)+sx*(CW/2+R+.01);if(b.vx*sx<0)b.vx=-b.vx}
  else{b.y=by(best)+sy*(CH/2+R+.01);if(b.vy*sy<0)b.vy=-b.vy}
  hitBrick(S,best,1,b);
}
function nearest(st,b){
  let best=-1,bd=1e9;
  for(let i=0;i<N;i++)if(st.br[i]>0){const dx=bx(i)-b.x,dy=by(i)-b.y;if(dy>-8)continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=i}}
  return best;
}
/* avance une balle ; renvoie false si elle est perdue */
function moveBall(S,b,h){
  const st=S.st,v=speed(S,b);
  b.t+=h;
  const at=st.bous>0?1:st.nb<=3&&st.quiet>12?.4:0; /* dernières briques : légère attirance, pour ne pas traîner */
  if(at&&b.vy<0){
    const i=nearest(st,b);
    if(i>=0){let d=Math.atan2(by(i)-b.y,bx(i)-b.x)-Math.atan2(b.vy,b.vx);while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;turn(b,clamp(d,-2.2*at*h,2.2*at*h))}
  }
  /* balle prise entre des incassables : déviation, puis passage à travers eux au quatrième essai */
  if(b.t>9){b.t=6.5;b.n++;turn(b,(Math.random()<.5?-1:1)*(.14+Math.random()*.22));if(b.n>=4)b.g=1;ev('dev',b.x,b.y)}
  setDir(b,b.vx,b.vy,v);
  const n=Math.max(1,Math.ceil(v*h/2)),d=h/n;
  for(let k=0;k<n;k++){
    b.x+=b.vx*d;b.y+=b.vy*d;
    if(b.x<R){b.x=R;if(b.vx<0){b.vx=-b.vx;ev('wall',0,b.y)}}
    else if(b.x>W-R){b.x=W-R;if(b.vx>0){b.vx=-b.vx;ev('wall',W,b.y)}}
    if(b.y<R){b.y=R;if(b.vy<0){b.vy=-b.vy;ev('wall',b.x,0)}}
    bricks(S,b);
    if(b.vy>0&&b.y+R>=PY&&b.y-R<PY+PH&&Math.abs(b.x-st.px)<st.pw/2+R*.7){
      b.y=PY-R;b.q=Math.min(1.25,b.q+.012);st.combo=0;offPaddle(S,b);ev('paddle',b.x,PY);
    }
    if(st.net&&b.vy>0&&b.y+R>=NY){b.y=NY-R;b.vy=-b.vy;b.t=0;st.net=0;ev('net',b.x,NY)}
    if(b.y>H+R+6)return false;
  }
  return true;
}
function bonus(S,k,x){
  const st=S.st;st.score+=100;ev('bonus',x,PY,k);
  if(BONUS[k].s)st[k]=BONUS[k].s;
  else if(k==='net')st.net=1;
  else if(k==='multi'){
    const src=st.balls.filter(b=>b.s===null)[0];
    if(src)for(const a of[-.38,.38])if(st.balls.length<9){const b=Object.assign({},src,{t:0,n:0,g:0});turn(b,a);setDir(b,b.vx,b.vy,speed(S,b));st.balls.push(b)}
  }else if(k==='orage'){
    const L=[];for(let i=0;i<N;i++)if(st.br[i]>0)L.push(i);
    CT.shuffle(L);for(const i of L.slice(0,5)){ev('bolt',bx(i),by(i));hitBrick(S,i,1,null)}
  }
}
/* ---------- un pas de calcul ---------- */
function tick(S,h){
  const st=S.st,L=lv(S);
  if(st.mode!=='play'){
    st.rest+=h;
    if(st.mode==='clear'&&st.rest>1.5)startLevel(S,st.lv+1);
    return;
  }
  for(const k of['long','com','bous','wait'])if(st[k]>0)st[k]=Math.max(0,st[k]-h);
  st.quiet+=h;
  st.pw+=clamp(L.w*(st.long>0?1.5:1)-st.pw,-110*h,110*h);
  st.px=clamp(st.px,st.pw/2,W-st.pw/2);
  const keep=[];
  for(const b of st.balls){
    if(b.s!==null){b.x=clamp(st.px+b.s,R,W-R);b.y=PY-R;keep.push(b)}
    else if(moveBall(S,b,h))keep.push(b);
    else ev('out',b.x,H);
  }
  st.balls=keep;
  const dr=[];
  for(const o of st.drops.slice()){
    o.y+=105*h;
    if(o.y+9>=PY&&o.y-9<=PY+PH&&Math.abs(o.x-st.px)<st.pw/2+9)bonus(S,o.k,o.x);
    else if(o.y<H+14)dr.push(o);
  }
  /* un orage a pu faire tomber d'autres bonus pendant la boucle */
  for(const o of st.drops)if(o.y<PY-20&&!dr.includes(o))dr.push(o);
  st.drops=dr;
  if(st.nb<=0){
    const pts=500+200*st.lives;st.score+=pts;st.mode='clear';st.rest=0;st.drops=[];
    const extra=(st.lv+1)%4===0&&st.lives<6;if(extra)st.lives++;
    ev('clear',pts,extra?1:0);
  }else if(!st.balls.length){
    st.lives--;
    if(st.lives>0){serve(S);ev('life')}
    else{st.mode='over';st.rest=0;st.drops=[];ev('over')}
  }
}

/* ==================== affichage ==================== */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,cx=null,K=2,cssW=0; /* K : pixels réels par unité */
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const vgrad=(g,y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const rgrad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
/* k > 0 : vers le blanc ; k < 0 : vers le noir */
const shade=(c,k)=>{const o=[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16);return Math.round(k>0?v+(255-v)*k:v*(1+k))});return `rgb(${o.join(',')})`};
/* émaux : quatre teintes par tableau, une par rangée */
const GLAZE=[['#d9603f','#e09a35','#d8607f','#c94f35'],['#3f9fae','#5fb58c','#4a78d0','#8fb84e'],['#a35bb5','#d8607f','#6f6bd0','#e09a35'],['#5fb58c','#d9c08a','#3f9fae','#d9603f'],['#4a78d0','#a35bb5','#3f9fae','#d8607f'],['#e09a35','#d9603f','#a8b84a','#d9c08a']];
const HUES=[12,196,286,150,224,34];
let imgs={},bg=null,bgLv=-1,wl=null,wallDirty=true;
const color=(st,i)=>GLAZE[st.lv%GLAZE.length][(i/COLS|0)%4];
function brickImg(col,hp,mx){
  const id=hp<0?'#':col+hp+mx;if(imgs[id])return imgs[id];
  const m=mkc(CW*K,CH*K),g=m.getContext('2d');g.scale(K,K);
  const x=.9,y=.9,w=CW-1.8,h=CH-1.8;
  g.save();rr(g,x,y,w,h,3.2);g.clip();
  if(hp<0){
    g.fillStyle=vgrad(g,y,y+h,'#c3cad6','#7d8798','#474f5e');g.fillRect(x,y,w,h);
    g.strokeStyle='rgba(20,24,34,.3)';g.lineWidth=2;for(let k=-16;k<w+4;k+=7){g.beginPath();g.moveTo(x+k,y+h);g.lineTo(x+k+h,y);g.stroke()}
    g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x,y,w,1);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y+h-1.4,w,1.4);
    for(const u of[4,w-2.2])for(const v of[4,h-2.2]){g.fillStyle='#2f3643';disc(g,u,v,1.5);g.fill();g.fillStyle='#e3e8f0';disc(g,u-.3,v-.4,.8);g.fill()}
  }else{
    g.fillStyle=vgrad(g,y,y+h,shade(col,.3),col,shade(col,-.3));g.fillRect(x,y,w,h);
    g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.ellipse(x+w*.34,y+1.6,w*.36,h*.27,0,0,TAU);g.fill();
    g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,y,w,.9);g.fillStyle='rgba(0,0,0,.26)';g.fillRect(x,y+h-1.6,w,1.6);
    if(hp>1){g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1.1;rr(g,x+2.4,y+2.4,w-4.8,h-4.8,2);g.stroke();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=.6;rr(g,x+3.1,y+3.1,w-6.2,h-6.2,1.6);g.stroke()}
    /* clous : un par coup restant, à partir de deux */
    if(hp>1)for(let k=0;k<hp;k++){const u=CW/2+(k-(hp-1)/2)*7.4,v=CH/2;g.fillStyle='rgba(0,0,0,.38)';disc(g,u,v+.5,2.3);g.fill();g.fillStyle='#fff3dc';disc(g,u,v-.1,1.8);g.fill();g.fillStyle='rgba(120,80,40,.35)';disc(g,u+.3,v+.4,1);g.fill()}
    for(let k=0;k<mx-hp;k++){
      const p=k?[[x+w,y+3],[w*.8,h*.45],[w*.86,h*.7],[w*.7,y+h]]:[[w*.2,y],[w*.27,h*.4],[w*.16,h*.62],[w*.26,y+h]];
      for(const [o,c,l] of[[.6,'rgba(255,255,255,.35)',.6],[0,'rgba(20,8,4,.7)',.9]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0]+o,q[1]):g.moveTo(q[0]+o,q[1]));g.stroke()}
    }
  }
  g.restore();
  g.strokeStyle='rgba(10,4,6,.45)';g.lineWidth=.7;rr(g,x,y,w,h,3.2);g.stroke();
  return imgs[id]=m;
}
const putBrick=(g,st,i,dy=0)=>{const m=brickImg(color(st,i),st.br[i],st.mx[i]);g.drawImage(m,(i%COLS)*CW,TOP+(i/COLS|0)*CH+dy,m.width/K,m.height/K)};
/* mur dessiné une fois, repris tel quel tant qu'aucune brique ne change */
function wall(st){
  if(!wl||wl.width!==cv.width||wl.height!==cv.height){wl=mkc(cv.width,cv.height);wallDirty=true}
  if(!wallDirty)return;
  wallDirty=false;
  const g=wl.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,wl.width,wl.height);g.setTransform(K,0,0,K,-VX*K,-VY*K);
  g.fillStyle='rgba(0,0,0,.34)';
  for(let i=0;i<N;i++)if(st.br[i]){rr(g,(i%COLS)*CW+2.6,TOP+(i/COLS|0)*CH+4,CW-1.8,CH-1.8,3.2);g.fill()}
  for(let i=0;i<N;i++)if(st.br[i])putBrick(g,st,i);
}
function makeBg(i){
  bgLv=i;bg=mkc(cv.width,cv.height);
  const g=bg.getContext('2d'),h=HUES[i%HUES.length],r=rng(i*97+13);
  g.setTransform(K,0,0,K,-VX*K,-VY*K);
  g.fillStyle='#140b0c';g.fillRect(VX,VY,VW,VH);
  g.fillStyle=vgrad(g,0,H,`hsl(${h} 34% 16%)`,`hsl(${h+14} 36% 11%)`,`hsl(${h+24} 40% 6%)`);g.fillRect(0,0,W,H+8);
  /* appareil de pierres en creux */
  for(let y=0,k=0;y<H+8;y+=20,k++)for(let x=k&1?-25:0;x<W;x+=50){g.fillStyle=`rgba(255,255,255,${(.01+r()*.032).toFixed(3)})`;rr(g,x+1,y+1,48,18,2);g.fill();g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+2,y+18,46,1)}
  g.fillStyle=rgrad(g,W/2,140,260,`hsl(${h} 70% 55% / .16)`,`hsl(${h} 70% 40% / 0)`);g.fillRect(0,0,W,H);
  g.fillStyle=vgrad(g,PY+PH,H+8,'rgba(0,0,0,0)','rgba(0,0,0,.55)');g.fillRect(0,PY+PH,W,H+8-PY-PH);
  /* cadre de cuivre, ouvert en bas, et bandeau */
  const cu=(x0,x1)=>{const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,'#5b2f1c');q.addColorStop(.45,'#d99a63');q.addColorStop(1,'#6b3a22');return q};
  g.fillStyle=cu(VX,0);g.fillRect(VX,-7,7,H+15);g.fillStyle=cu(W,W+7);g.fillRect(W,-7,7,H+15);
  g.fillStyle=vgrad(g,-7,0,'#8a5232','#e0a672','#6b3a22');g.fillRect(VX,-7,VW,7);
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,3);g.fillRect(0,0,2,H+8);
  g.fillStyle=vgrad(g,VY,-7,`hsl(${h} 30% 15%)`,`hsl(${h} 34% 9%)`);g.fillRect(VX,VY,VW,34);
}

/* ---------- effets ---------- */
let parts=[],floats=[],rings=[],flashes=[],bolts=[],trail=[],shake=0,intro=9,banner=null,clock=0,squash=0;
function resetFx(){parts=[];floats=[];rings=[];flashes=[];bolts=[];trail=[];shake=squash=0;intro=9;banner=null;EV.length=0}
function shards(x,y,n,c,sp){if(RM)n=Math.min(n,4);for(let i=0;i<n&&parts.length<260;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7),s=1.2+Math.random()*2.6;parts.push({x:x+(Math.random()-.5)*CW*.7,y:y+(Math.random()-.5)*CH*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,a:Math.random()*TAU,w:(Math.random()-.5)*14,s,l:0,m:.45+Math.random()*.4,c:Math.random()<.35?shade(c,.35):Math.random()<.4?shade(c,-.35):c})}}
let want=false; /* enregistrement demandé par un moment clé */
function events(S){
  const st=S.st;
  for(const e of EV){
    const [n,x,y]=e;
    if(n==='break'){wallDirty=true;shards(x,y,11,color(st,e[3]),120);if(e[4]>=3)floats.push({x,y,l:0,t:'×'+e[4],c:'#ffe2a6'})}
    else if(n==='chip'){wallDirty=true;shards(x,y,4,color(st,e[3]),70);flashes.push({i:e[3],l:0})}
    else if(n==='tin')flashes.push({i:e[3],l:0});
    else if(n==='paddle'||n==='launch')squash=1;
    else if(n==='net'){rings.push({x,y,l:0,m:.4,r:34,c:'#58c9a4'})}
    else if(n==='bonus'){const b=BONUS[e[3]];rings.push({x,y,l:0,m:.4,r:36,c:b.c});floats.push({x:clamp(x,50,W-50),y:PY-22,l:-.35,t:b.n,c:b.c})}
    else if(n==='bolt')bolts.push({x,y,l:0,s:1+Math.random()*1e6|0});
    else if(n==='level'){wallDirty=true;intro=0;trail=[];banner={l:0,m:2,a:`Tableau ${x+1}`,b:boardName(x)};subtitle(S);want=true}
    else if(n==='clear'){banner={l:0,m:1.5,a:'Tableau franchi',b:`+${nf(x)}${y?' et une balle de plus':''}`};want=true}
    else if(n==='life'){shake=4;want=true;banner=null}
    else if(n==='over'){shake=5;banner=null}
    sound(n,e);
  }
  EV.length=0;
}
function stepFx(dt){
  for(const p of parts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=330*dt;p.a+=p.w*dt}
  parts=parts.filter(p=>p.l<p.m);
  for(const a of[floats,rings,flashes,bolts,trail])for(const p of a)p.l+=dt;
  floats=floats.filter(p=>p.l<.8);rings=rings.filter(p=>p.l<p.m);flashes=flashes.filter(p=>p.l<.16);bolts=bolts.filter(p=>p.l<.35);trail=trail.filter(p=>p.l<.16);
  shake=Math.max(0,shake-dt*12);squash=Math.max(0,squash-dt*6);intro+=dt;
  if(banner&&(banner.l+=dt)>banner.m)banner=null;
}

/* ---------- sons de synthèse (créés au premier toucher), réglage propre à ce jeu ---------- */
const PREF='casse-tete.briques';
let pref={son:1};
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
let ac=null,mast=null,nz=null;const lastS={};
function audio(){
  if(!pref.son)return;
  try{
    if(!ac){
      const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
      ac=new C();mast=ac.createGain();mast.gain.value=.5;const c=ac.createDynamicsCompressor();mast.connect(c);c.connect(ac.destination);
      nz=ac.createBuffer(1,ac.sampleRate*.5|0,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
function tone(type,f0,f1,t,v,at){
  const T=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);o.connect(g);g.connect(mast);o.start(T);o.stop(T+t+.02);
}
function noise(f0,f1,t,v){
  const T=ac.currentTime,s=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;l.type='lowpass';
  l.frequency.setValueAtTime(f0,T);l.frequency.exponentialRampToValueAtTime(f1,T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);s.connect(l);l.connect(g);g.connect(mast);s.start(T);s.stop(T+t+.02);
}
const GAMME=[0,2,5,7,9,12,14,17,19,21,24];
function sound(n,e){
  if(!pref.son||!ac||ac.state!=='running')return;
  const now=ac.currentTime,gap={wall:.05,tin:.05,chip:.04,break:.03,bolt:.2}[n]||0;
  if(now-(lastS[n]||-1)<gap)return;lastS[n]=now;
  try{switch(n){
    case 'break':{const f=330*Math.pow(2,GAMME[Math.min(GAMME.length-1,Math.max(0,e[4]-1))]/12);tone('triangle',f,f*.98,.16,.16);noise(2600,500,.09,.12);break}
    case 'chip':noise(1800,600,.07,.14);tone('triangle',260,200,.07,.1);break;
    case 'tin':tone('square',1480,1400,.05,.03);tone('sine',2230,2200,.12,.05);break;
    case 'wall':tone('sine',300,250,.04,.07);break;
    case 'paddle':tone('sine',170,240,.09,.2);break;
    case 'launch':tone('sine',220,520,.14,.14);break;
    case 'net':tone('sine',420,180,.25,.18);break;
    case 'bonus':tone('triangle',494,494,.09,.13);tone('triangle',740,740,.18,.13,.08);break;
    case 'bolt':noise(5000,200,.35,.3);break;
    case 'life':tone('sawtooth',230,80,.35,.14);break;
    case 'over':tone('sawtooth',220,60,.7,.18);tone('sine',110,40,.8,.25);break;
    case 'clear':[392,494,587,784].forEach((f,i)=>tone('triangle',f,f,.26,.14,i*.1));break;
    case 'count':tone('sine',e[1],e[1],.09,.12);break;
  }}catch(_){}
}

/* ---------- dessin d'une image ---------- */
const FONT='Outfit,system-ui,sans-serif';
function text(t,x,y,sz,col,al,w){cx.font=`${w||600} ${sz}px ${FONT}`;cx.textAlign=al||'left';cx.textBaseline='alphabetic';cx.fillStyle=col;cx.fillText(t,x,y)}
const P2={};
function icon(k,x,y,s,col){
  if(!P2[k])P2[k]=new Path2D(BONUS[k].d);
  cx.save();cx.translate(x,y);cx.scale(s/24,s/24);cx.translate(-12,-12);cx.strokeStyle=col;cx.lineWidth=2.3;cx.lineCap=cx.lineJoin='round';cx.stroke(P2[k]);cx.restore();
}
function token(k,x,y,r){
  const c=BONUS[k].c;
  cx.fillStyle='rgba(0,0,0,.35)';disc(cx,x+1.4,y+2,r);cx.fill();
  cx.fillStyle=vgrad(cx,y-r,y+r,shade(c,.45),c,shade(c,-.45));disc(cx,x,y,r);cx.fill();
  cx.fillStyle='#1c1216';disc(cx,x,y,r*.82);cx.fill();
  icon(k,x,y,r*1.22,shade(c,.35));
}
function paddle(st){
  const w=st.pw,x=st.px-w/2,y=PY+(RM?0:squash*1.6),h=PH;
  cx.fillStyle='rgba(0,0,0,.4)';rr(cx,x+2,y+4,w,h,h/2);cx.fill();
  cx.fillStyle=vgrad(cx,y,y+h,'#ffe3b8','#c98a4e','#6e3f22');rr(cx,x,y,w,h,h/2);cx.fill();
  const e=Math.min(12,w*.2);
  cx.save();rr(cx,x,y,w,h,h/2);cx.clip();
  cx.fillStyle=vgrad(cx,y,y+h,'#ff9c78','#cf4f38','#6d1f1c');cx.fillRect(x,y,e,h);cx.fillRect(x+w-e,y,e,h);
  cx.fillStyle='rgba(40,14,8,.5)';cx.fillRect(x+e,y,1,h);cx.fillRect(x+w-e-1,y,1,h);
  cx.fillStyle='rgba(255,255,255,.45)';rr(cx,x+4,y+1.4,w-8,1.8,.9);cx.fill();
  cx.restore();
  cx.fillStyle='rgba(60,26,12,.55)';for(const o of[-5,0,5]){disc(cx,st.px+o,y+h*.6,1);cx.fill()}
}
function ball(st,b,ex){
  const fl=b.s===null&&ex,x=b.x+(fl?b.vx*ex:0),y=Math.min(b.y+(fl?b.vy*ex:0),b.vy>0&&b.y<PY-R?PY-R:1e9);
  if(st.com>0){cx.fillStyle=rgrad(cx,x,y,R*3,'rgba(255,170,80,.75)','rgba(255,90,30,.25)','rgba(255,90,30,0)');disc(cx,x,y,R*3);cx.fill()}
  cx.fillStyle='rgba(0,0,0,.35)';disc(cx,x+2,y+3.5,R);cx.fill();
  cx.globalAlpha=b.g?.55:1;
  cx.fillStyle=rgrad(cx,x-R*.35,y-R*.4,R*1.5,'#ffffff',st.com>0?'#ffd9a0':'#f6ead2',st.com>0?'#ff7a35':'#b79a76');disc(cx,x,y,R);cx.fill();
  cx.globalAlpha=1;
}
function overlay(a,b,al=1){
  const y=H*.62;cx.globalAlpha=al;
  cx.fillStyle=vgrad(cx,y-46,y+38,'rgba(14,6,8,0)','rgba(14,6,8,.82)','rgba(14,6,8,0)');cx.fillRect(0,y-46,W,84);
  if(a)text(a,W/2,y,30,'#fff','center');
  if(b)text(b,W/2,a?y+21:y+3,a?15:17,a?'#f0c9a4':'#fff','center',500);
  cx.globalAlpha=1;
}
function hud(st){
  text(nf(st.score),4,VY+24,21,'#fff');
  for(let i=0;i<Math.min(6,st.lives);i++){const x=W-6-i*14,y=VY+17;cx.fillStyle=rgrad(cx,x-1.5,y-2,8,'#fff','#f1dfc0','#a58560');disc(cx,x,y,4.8);cx.fill()}
  /* bonus en cours : pictogramme et temps restant */
  const on=['long','bous','com'].filter(k=>st[k]>0);
  on.forEach((k,i)=>{
    const x=W/2+(i-(on.length-1)/2)*31,y=VY+17,c=BONUS[k].c;
    cx.fillStyle='rgba(0,0,0,.4)';disc(cx,x,y,12.6);cx.fill();icon(k,x,y,15,shade(c,.3));
    cx.strokeStyle=c;cx.lineWidth=2.2;cx.lineCap='round';cx.beginPath();cx.arc(x,y,12.2,-TAU/4,-TAU/4+TAU*clamp(st[k]/BONUS[k].s,.01,1));cx.stroke();
  });
  if(!on.length&&st.combo>=3)text(`Enchaînement ${st.combo}`,W/2,VY+22,14,'#ffd9a0','center',500);
}
function draw(S,ex){
  if(!cx)return;
  const st=S.st;
  if(!bg||bgLv!==st.lv)makeBg(st.lv);
  wall(st);
  cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.drawImage(bg,0,0);
  const sx=shake>0&&!RM?(Math.random()-.5)*shake:0,sy=shake>0&&!RM?(Math.random()-.5)*shake:0;
  cx.setTransform(K,0,0,K,(sx-VX)*K,(sy-VY)*K);
  cx.save();cx.beginPath();cx.rect(0,0,W,H+8);cx.clip();
  /* briques : elles tombent en place au début du tableau */
  if(intro<.75&&!RM){
    for(let i=0;i<N;i++)if(st.br[i]){const q=clamp((intro-(i/COLS|0)*.025-Math.abs(i%COLS-4.5)*.03)/.3,0,1),u=1-(1-q)*(1-q)*(1-q);if(!q)continue;cx.globalAlpha=q;putBrick(cx,st,i,-(1-u)*46)}
    cx.globalAlpha=1;
  }else cx.drawImage(wl,VX,VY,cv.width/K,cv.height/K);
  for(const f of flashes)if(st.br[f.i]){cx.fillStyle=`rgba(255,255,255,${(.6*(1-f.l/.16)).toFixed(3)})`;rr(cx,(f.i%COLS)*CW+.9,TOP+(f.i/COLS|0)*CH+.9,CW-1.8,CH-1.8,3.2);cx.fill()}
  /* filet */
  if(st.net){cx.strokeStyle='#58c9a4';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(0,NY);cx.lineTo(W,NY);cx.stroke();cx.globalAlpha=.55;cx.lineWidth=.8;cx.beginPath();for(let x=-8;x<W;x+=10){cx.moveTo(x,NY);cx.lineTo(x+8,NY+8);cx.moveTo(x+8,NY);cx.lineTo(x,NY+8)}cx.moveTo(0,NY+8);cx.lineTo(W,NY+8);cx.stroke();cx.globalAlpha=1}
  if(st.mode!=='over')paddle(st);
  for(const p of trail){const q=1-p.l/.16;cx.globalAlpha=q*.32;cx.fillStyle=p.c;disc(cx,p.x,p.y,R*q);cx.fill()}
  cx.globalAlpha=1;
  if(st.mode==='play')for(const b of st.balls)ball(st,b,ex);
  for(const o of st.drops)token(o.k,o.x,o.y+(RM?0:Math.sin(o.y*.09)*.8),11);
  for(const p of parts){const q=1-p.l/p.m;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.globalAlpha=Math.min(1,q*2);cx.fillStyle=p.c;cx.fillRect(-p.s,-p.s*.6,p.s*2,p.s*1.2);cx.restore()}
  cx.globalAlpha=1;
  for(const p of rings){const q=p.l/p.m;cx.globalAlpha=(1-q)*.8;cx.strokeStyle=p.c;cx.lineWidth=3*(1-q)+.4;disc(cx,p.x,p.y,p.r*(1-(1-q)*(1-q)));cx.stroke()}
  for(const b of bolts){
    const r=rng(b.s),q=1-b.l/.35;cx.globalAlpha=q;
    for(const [w,c] of[[5,'rgba(190,140,255,.45)'],[1.6,'#fff']]){const z=rng(b.s);cx.strokeStyle=c;cx.lineWidth=w;cx.lineJoin='round';cx.beginPath();cx.moveTo(b.x+(z()-.5)*30,0);for(let k=1;k<5;k++)cx.lineTo(b.x+(z()-.5)*22,b.y*k/5);cx.lineTo(b.x,b.y);cx.stroke()}
    cx.fillStyle='rgba(220,190,255,.7)';disc(cx,b.x,b.y,10*q*(.7+r()*.3));cx.fill();
  }
  for(const p of floats){const q=clamp((.8-p.l)*3,0,1),y=p.y-4-Math.max(0,p.l)*24,x=clamp(p.x,24,W-24);cx.globalAlpha=q;cx.font=`600 15px ${FONT}`;cx.textAlign='center';cx.lineWidth=3;cx.lineJoin='round';cx.strokeStyle='rgba(16,6,8,.8)';cx.strokeText(p.t,x,y);text(p.t,x,y,15,p.c,'center')}
  cx.globalAlpha=1;
  if(!S.done){
    if(paused){
      cx.fillStyle='rgba(12,5,8,.5)';cx.fillRect(0,0,W,H+8);
      const nw=!S.hist.length&&!moving(st);
      overlay(nw?'Prêt ?':'Pause',nw?'Glissez pour viser, relâchez pour lancer':'Touchez le plateau pour reprendre');
    }else if(cd>0)overlay(String(Math.ceil(cd/(CD/3))),'');
    else if(banner)overlay(banner.a,banner.b,clamp(Math.min(banner.l*6,(banner.m-banner.l)*4),0,1));
    else if(st.mode==='play'&&st.balls.some(b=>b.s!==null))overlay('',ptr?'Relâchez pour lancer':'Touchez, visez, relâchez');
  }
  cx.restore();
  cx.setTransform(K,0,0,K,-VX*K,-VY*K);
  hud(st);
}

/* ==================== boucle, commandes ==================== */
let raf=0,last=0,acc=0,cd=0,cdn=0,paused=true,dirty=true,cur=null,ptr=null,aim=W/2;
const held=new Set();
const sheetOpen=()=>!document.getElementById('sheet').hidden;
const alive=S=>S&&S.g==='briques'&&CT.view==='game'&&!S.done&&S.st;
const moving=st=>st.mode==='play'&&st.balls.some(b=>b.s===null);
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
function subtitle(S){const n=boardName(S.st.lv);CT.sub(`${CT.LL(spec,S.diff)} · Tableau ${S.st.lv+1}${n?' : '+n:''}`)}
function setPause(S,p){
  if(paused===p)return;
  paused=p;dirty=true;held.clear();cd=0;
  if(p){ptr=null;CT.save()}
  else{audio();aim=S.st.px;last=performance.now();acc=0;if(moving(S.st)){cd=CD;cdn=0}else S.st.wait=0} /* compte à rebours si une balle est en vol */
  CT.tools();
}
function steer(S,dt){
  const st=S.st;
  if(held.size){st.px+=((held.has('r')?1:0)-(held.has('l')?1:0))*430*dt;aim=st.px}else st.px=aim;
  st.px=clamp(st.px,st.pw/2,W-st.pw/2);
}
function frame(now){
  raf=0;const S=CT.S;if(!alive(S)){cur=null;return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)),st=S.st;last=now;
  if(!paused&&(sheetOpen()||document.hidden))setPause(S,true);
  if(paused){if(dirty){dirty=false;draw(S,0)}return}
  clock+=dt;steer(S,dt);
  if(cd>0){
    const n=Math.ceil(cd/(CD/3));if(n!==cdn){cdn=n;sound('count',['count',n===1?660:440])}
    cd-=dt;stepFx(dt);draw(S,0);return;
  }
  acc+=dt;
  while(acc>=STEP){acc-=STEP;tick(S,STEP)}
  events(S);stepFx(dt);
  if(st.mode==='play'&&!RM)for(const b of st.balls)if(b.s===null&&trail.length<120)trail.push({x:b.x,y:b.y,l:0,c:st.com>0?'#ff9a4a':'#ffe9c8'});
  draw(S,acc);
  if(st.score>0&&!S.hist.length)CT.pushHist([]); /* partie entamée : l'accueil demande confirmation avant de l'abandonner */
  if(want){want=false;CT.save()}
  if(st.mode==='over'&&st.rest>.9)CT.end(st.lv>=BOARDS.length?'win':'lose');
}

/* ---------- jeu ---------- */
const svgIc=k=>`<svg class="ic brq-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${BONUS[k].d}"/></svg>`;
const KEY={ArrowLeft:'l',ArrowRight:'r',q:'l',d:'r'};
const GLYPH='<g fill="#fff"><rect x="5" y="7" width="11" height="6.500" rx="1.600"/><rect x="18.500" y="7" width="11" height="6.500" rx="1.600"/><rect x="32" y="7" width="11" height="6.500" rx="1.600"/><rect x="5" y="16" width="11" height="6.500" rx="1.600" opacity=".75"/><rect x="32" y="16" width="11" height="6.500" rx="1.600" opacity=".75"/><circle cx="26" cy="27.500" r="3.600"/><rect x="13" y="37" width="22" height="5" rx="2.500"/></g>';
const vb=(x,y,c)=>`<rect x="${x}" y="${y+1.6}" width="19" height="10" rx="2.4" fill="#000" opacity=".35"/><rect x="${x}" y="${y}" width="19" height="10" rx="2.4" fill="${c}"/><rect x="${x+1.5}" y="${y+1}" width="16" height="2.6" rx="1.3" fill="#fff" opacity=".35"/><rect x="${x+1}" y="${y+8}" width="17" height="1.6" rx=".8" fill="#000" opacity=".22"/>`;
const spec={
  name:'Casse-briques',alias:'Balle et raquette',fam:'arcade',ord:2,pal:'brick',noun:'partie',
  label:d=>({facile:'4 balles, allure calme',moyen:'3 balles, allure vive',difficile:'3 balles, allure rapide',expert:'2 balles, très rapide'})[d]||'',
  labelName:'Départ',winTitle:'Tous les tableaux franchis',loseTitle:'Plus de balle',
  rule:'Renvoyez la balle avec la raquette et cassez toutes les briques du tableau.',
  rules:`<ul><li>La balle repart selon l’endroit où elle touche la raquette : droit au centre, de biais vers les bords.</li><li>Les clous d’une brique donnent le nombre de coups qu’il lui faut encore. Les briques d’acier rayé ne cassent pas et n’empêchent pas de finir.</li><li>Les briques cassées sans repasser par la raquette forment un enchaînement : chacune rapporte 10 points de plus que la précédente.</li><li>Une brique lâche parfois un bonus, à attraper avec la raquette.</li>${BK.map(k=>`<li class="brq-b">${svgIc(k)}<span><b>${BONUS[k].n}</b> : ${BONUS[k].t}.</span></li>`).join('')}<li>Tous les quatre tableaux, une balle de plus. Après les ${BOARDS.length} tableaux dessinés, d’autres sont composés au hasard : la partie compte alors comme gagnée.</li></ul>
    <p>Glissez le doigt n’importe où sur le plateau : la raquette suit son mouvement. Gardez-le plus bas qu’elle pour ne pas la cacher. Relâchez pour lancer la balle. Au clavier : flèches, Espace pour lancer, P pour la pause.</p>
    <p>Le niveau règle la vitesse de la balle, la largeur de la raquette et le nombre de balles.</p>`,
  vignette:`<defs><linearGradient id="v-briques-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a2430"/><stop offset="1" stop-color="#1c0c16"/></linearGradient><linearGradient id="v-briques-p" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe3b8"/><stop offset=".5" stop-color="#c98a4e"/><stop offset="1" stop-color="#6e3f22"/></linearGradient><radialGradient id="v-briques-o" cx=".35" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f3e2c2"/><stop offset="1" stop-color="#a98a62"/></radialGradient><linearGradient id="v-briques-t" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#ffd9a0" stop-opacity=".7"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-briques-b)"/>${[[-7,'#d9603f'],[14,'#d9603f'],[35,'#d9603f'],[56,'#d9603f'],[77,'#d9603f']].map(([x,c])=>vb(x,12,c)).join('')}${[4,25,67].map(x=>vb(x,24,'#e09a35')).join('')}${vb(88,24,'#e09a35')}${vb(-7,36,'#4fae9a')}${vb(14,36,'#4fae9a')}${vb(77,36,'#4fae9a')}<path d="M54 43l5.500 5L34 79l-4-3z" fill="url(#v-briques-t)"/><g fill="#e09a35"><rect x="47" y="25" width="5" height="4" rx="1" transform="rotate(24 49 27)"/><rect x="58" y="30" width="4" height="3" rx="1" transform="rotate(-30 60 31)"/><rect x="43" y="34" width="3.500" height="3" rx="1" transform="rotate(50 45 35)"/></g><circle cx="57" cy="45" r="6" fill="url(#v-briques-o)"/><rect x="17" y="80.500" width="38" height="8" rx="4" fill="#000" opacity=".4"/><rect x="16" y="78" width="38" height="8" rx="4" fill="url(#v-briques-p)"/><path d="M20 78h3v8h-3a4 4 0 0 1 0-8zM50 78h-3v8h3a4 4 0 0 0 0-8z" fill="#cf4f38"/>`,
  glyph:GLYPH,
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="brq-pause" viewBox="0 0 24 24"><path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/></symbol>
<symbol id="brq-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="brq-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>`);
    ct.css(`#app.gm-briques{color-scheme:dark;--sl:0%;--sc1:#2c1418;--sc2:#110a12;--sx:radial-gradient(80% 34% at 50% 0%,rgba(224,120,70,.2),transparent),radial-gradient(70% 30% at 10% 100%,rgba(160,60,90,.18),transparent)}
.gm-briques .timer{display:none}
.gm-briques .gbar{grid-template-columns:44px minmax(0,1fr) 44px;padding-block:6px 4px}
.gm-briques .stage{padding:0}
.gm-briques .tools{padding-block:8px 10px}
.brq{display:grid;place-items:center;overflow:hidden;touch-action:none}
.brq canvas{display:block;border-radius:14px;touch-action:none;box-shadow:0 14px 30px -10px rgba(0,0,0,.8)}
.sheet .brq-b{list-style:none;display:grid;grid-template-columns:26px minmax(0,1fr);gap:10px;align-items:center;margin-left:-20px}
.brq-i{color:var(--acc-ink)}
.brq-b b{color:var(--ink);font-weight:600}`);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive(CT.S)&&!paused)setPause(CT.S,true)});
    document.addEventListener('keyup',e=>{const k=KEY[e.key];if(k)held.delete(k)});
    window.addEventListener('blur',()=>held.clear());
  },
  gen:()=>({seed:1+Math.floor(Math.random()*1e9)}),
  init(p,d){const S={p,diff:d,st:fresh(d)};startLevel(S,0);return{st:S.st}},
  snapKeys:['none'],
  score:S=>S.st.score,
  render(S){
    if(!cv){cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','Terrain de jeu');cx=cv.getContext('2d',{alpha:false})}
    if(cv.parentNode!==CT.board)CT.board.replaceChildren(cv);
    CT.board.className='brq';
    subtitle(S);dirty=true;wallDirty=true;
    if(alive(S))kick();else draw(S,0);
  },
  fit(S){
    const w=CT.stage.clientWidth,h=CT.stage.clientHeight,k=Math.max(.4,Math.min((w-6)/VW,(h-6)/VH));
    if(!cv)this.render(S);
    cssW=Math.floor(VW*k);const cssH=Math.floor(VH*k);
    CT.board.style.cssText=`width:${w}px;height:${h}px`;
    cv.style.cssText=`width:${cssW}px;height:${cssH}px`;
    const px=Math.round(cssW*Math.min(3,window.devicePixelRatio||1));
    if(cv.width!==px){cv.width=px;cv.height=Math.round(px*VH/VW);K=px/VW;imgs={};bg=null;wl=null}
  },
  resumed(S){
    if(cur!==S.st){resetFx();cur=S.st;acc=0}
    paused=true;cd=0;ptr=null;held.clear();want=false;aim=S.st.px;dirty=true;
    CT.tools();subtitle(S);kick();
  },
  tools(S){
    const go=!S.hist.length&&!moving(S.st)?'Jouer':'Reprendre';
    return `<div class="trow">${CT.gb('son',pref.son?'brq-son':'brq-muet',pref.son?'Son activé':'Son coupé')}${paused?CT.gb('play','u-play',go):CT.gb('pause','brq-pause','Pause')}</div>`;
  },
  down(S,e){
    audio();
    if(paused)setPause(S,false);
    if(ptr)return;
    CT.capture(e);ptr={id:e.pointerId,x:e.clientX};aim=S.st.px;
  },
  move(S,e){
    if(!ptr||e.pointerId!==ptr.id)return;
    const w=S.st.pw/2;
    aim=clamp(aim+(e.clientX-ptr.x)*VW/Math.max(1,cssW)*1.15,w,W-w);ptr.x=e.clientX;
  },
  up(S,e,cancel){
    if(!ptr||e.pointerId!==ptr.id)return;
    ptr=null;if(!cancel&&!paused&&cd<=0){steer(S,0);for(const b of S.st.balls)if(b.s!==null)b.x=clamp(S.st.px+b.s,R,W-R);launch(S)}
  },
  act(S,x){
    audio();
    if(x==='pause')setPause(S,true);
    else if(x==='play')setPause(S,false);
    else if(x==='son'){pref.son=pref.son?0:1;savePref();if(pref.son)audio();else if(ac)ac.suspend().catch(()=>{});CT.tools()}
  },
  key(S,e){
    if(S.done||e.metaKey||e.ctrlKey||e.altKey)return;
    const k=KEY[e.key];
    if(k||e.key===' '){
      e.preventDefault();if(e.repeat)return;
      if(paused)setPause(S,false);
      if(k)held.add(k);else if(cd<=0)launch(S);
    }else if(e.key==='p'||e.key==='P'||e.key==='Escape')setPause(S,!paused);
  },
  endText(S){
    const st=S.st;
    return `Tableau ${st.lv+1} atteint, ${st.broke} brique${st.broke>1?'s':''} cassée${st.broke>1?'s':''}, meilleur enchaînement : ${st.best}.`;
  }
};
(window.CTQ=window.CTQ||[]).push(['briques',spec]);
})();
