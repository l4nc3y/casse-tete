/* Casse-tête : Flipper (arcade). Une table d'horloger : engrenages, leviers, cibles, puits du carillon.
   Physique au pas de 1/240 s : bille contre segments, disques et leviers (capsules en rotation). Table : x de 4 à 89, couloir de lancement de 89 à 97. */
(()=>{
const BR=2.2,G=78,VM=205,MX=v=>93-v; /* rayon, pente, vitesse limite, symétrie de l'aire de jeu */
const W=[]; /* murs : [x1,y1,x2,y2,rebond, sens unique] */
{
  const P=[];for(let i=0;i<=20;i++){const a=Math.PI+i*Math.PI/20;P.push([50.5+46.5*Math.cos(a),56+38*Math.sin(a)])}
  for(let i=0;i<20;i++)W.push([...P[i],...P[i+1],.35]);
  W.push([4,56,4,160,.35],[97,56,97,148,.35],[89,60,89,160,.35],[89,146,97,146,.1]);
  W.push([89,60,95.6,46,.3,1]); /* la bille sort du couloir et n'y revient pas */
  for(const m of[v=>v,MX])W.push([m(12),103,m(12),118,.3],[m(12),118,m(29.5),129.6,.25],[m(18),103,m(18),113.5,.35],[m(18),113.5,m(27),119.5,.35]);
  /* rails des trois couloirs du haut */
  for(const x of[31,41,51,61])W.push([x,27,x,35,.4]);
}
const SLING=[[18,103,27,119.5],[MX(18),103,MX(27),119.5]];
const GEAR=[[33,54,6.4],[60,51,6.4],[46.5,69,6.4]];
const LANE=[[36,31],[46,31],[56,31]];
const TARG=[[5.6,74],[5.6,81],[5.6,88],[87.4,74],[87.4,81],[87.4,88]]; /* milieu de chaque cible, longue de 5 */
const WELL=[73,70,3.4];
const FL=[{x:29.2,y:131.3,s:1},{x:MX(29.2),y:131.3,s:-1}],LEN=14,FR=1.7,REST=.5,UP=-.52,WF=13; /* leviers : pivot, repos, levé, vitesse angulaire */
let touch=new Map(),keyL=0,keyR=0,flash={},spin=[0,0,0],rot=[0,0,0];

const def={
  name:'Flipper',alias:'La table de l’horloger',ord:15,pal:'ochre',hz:240,acc:'#ffd27a',sc:['#4a3018','#140b06'],
  /* b : billes ; s : durée de la sauvegarde de bille, en secondes ; g : pente */
  lv:{facile:{b:5,s:16,g:.88},moyen:{b:3,s:10,g:1},difficile:{b:3,s:6,g:1.12},expert:{b:2,s:0,g:1.25}},
  how:['Touchez à gauche ou à droite : levier du même côté.','Gardez le doigt posé pour charger le lancement.'],
  rule:'Gardez la bille en jeu avec les deux leviers, allumez les couloirs et les cibles, puis visez le puits du carillon.',
  rules:`<ul><li>Les engrenages rapportent 100 points par choc, les catapultes au-dessus des leviers 50, les cibles 250.</li><li>Trois couloirs en haut : les allumer tous vaut 1 000 points et augmente le multiplicateur, jusqu’à 6. Un coup de levier décale les lumières.</li><li>Six cibles sur les côtés : les toucher toutes arme le carillon. Mettez alors la bille dans le puits, à droite, pour 5 000 points. Sans carillon armé, le puits vaut 500 points.</li><li>Une bille perdue trop vite après le lancement est rendue, une fois : le voyant « Sauvée » reste allumé tant que cela dure.</li><li>Le multiplicateur vaut pour tous les points ; il revient à 1 quand la bille est perdue.</li></ul>
    <p>La moitié gauche de l’écran commande le levier gauche, la moitié droite le levier droit. Gardez le doigt posé pour tenir la bille. Au lancement, plus vous appuyez longtemps, plus la bille part fort. Au clavier : flèches gauche et droite, espace pour lancer.</p>
    <p>Cinq billes et une pente douce en Facile, trois billes en Moyen et en Difficile, deux billes sans sauvegarde en Expert.</p>`,
  vignette:`<defs><linearGradient id="v-flipper-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7a4c22"/><stop offset="1" stop-color="#241208"/></linearGradient><radialGradient id="v-flipper-b" cx=".35" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".5" stop-color="#b9c2cc"/><stop offset="1" stop-color="#4a525c"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-flipper-f)"/><path d="M6 96V44a42 38 0 0 1 84 0v52" fill="none" stroke="#e0b060" stroke-width="3.500"/><g fill="#e8b04a" stroke="#7a4a12" stroke-width="1.200"><path d="M30 20l2-4h5l2 4 4-1 3.500 3.500-1 4 4 2v5l-4 2 1 4-3.500 3.500-4-1-2 4h-5l-2-4-4 1-3.500-3.500 1-4-4-2v-5l4-2-1-4L26 19z"/><path d="M63 32l1.500-3.500h4L70 32l3.500-1 3 3-1 3.500 3.500 1.500v4L75.500 44.500l1 3.500-3 3-3.500-1-1.500 3.500h-4L63 50l-3.500 1-3-3 1-3.500L54 43v-4l3.500-1.500-1-3.500 3-3z"/></g><circle cx="34.500" cy="31" r="6" fill="#ff6a4a"/><circle cx="66.500" cy="41" r="5" fill="#49c8d8"/><path d="M14 66l12 14M82 66 70 80" stroke="#e0b060" stroke-width="4" stroke-linecap="round"/><path d="M22 80l20 9" stroke="#ff6a4a" stroke-width="7.500" stroke-linecap="round"/><path d="M74 80 55 73" stroke="#ff6a4a" stroke-width="7.500" stroke-linecap="round"/><circle cx="22" cy="80" r="2" fill="#fff"/><circle cx="74" cy="80" r="2" fill="#fff"/><circle cx="50" cy="61" r="7" fill="url(#v-flipper-b)"/>`,
  glyph:'<path d="M8 32l12 7M40 32l-12 7" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/><circle cx="25" cy="25" r="4.500" fill="#fff"/><circle cx="16" cy="13" r="6" fill="none" stroke="#fff" stroke-width="3"/><circle cx="33" cy="11" r="6" fill="none" stroke="#fff" stroke-width="3"/>',
  init(st,L){Object.assign(st,{b:null,left:L.b,mu:1,ln:[0,0,0],tg:[0,0,0,0,0,0],arm:0,sv:0,f:[REST,REST],pw:0,hold:0,wl:0,t:0,still:0,jk:0,hits:0,re:0});def.serve(st)},
  enter(S){flash={};spin=[0,0,0];rot=[0,0,0];def.release(S)},release(S){touch.clear();keyL=keyR=0;S.st.pw=S.st.hold=0},
  serve(st){st.b={x:93,y:143.8,vx:0,vy:0};st.pw=0;st.hold=0;st.still=0},
  inLane:b=>b.x>89&&b.y>58,
  ready:st=>st.b&&def.inLane(st.b)&&st.b.y>142.5&&Math.abs(st.b.vy)<6,
  hud:S=>({big:`${S.st.left} bille${S.st.left>1?'s':''}`,small:S.st.mu>1?`Points × ${S.st.mu}`:S.st.left===1?'la dernière':'celle-ci comprise'}),
  down(S,x,y,id){if(def.ready(S.st)){S.st.hold=1;touch.set(id,'P');return}touch.set(id,x<50?'L':'R');def.flick(S,x<50?0:1)},
  up(S,x,y,id){const k=touch.get(id);touch.delete(id);if(k==='P'&&S.st.hold)def.launch(S)},
  key(S,k,on){
    const st=S.st;if(k===' '||k==='ArrowDown'){if(on&&def.ready(st))st.hold=1;else if(!on&&st.hold)def.launch(S);return}
    if(k==='ArrowLeft'){keyL=on?1:0;if(on)def.flick(S,0)}if(k==='ArrowRight'){keyR=on?1:0;if(on)def.flick(S,1)}
  },
  launch(S){const st=S.st;st.hold=0;if(!def.ready(st))return;st.b.vy=-(118+72*st.pw);st.pw=0;st.sv=st.re?0:A.lv(S).s;A.hiss(500,2400,.25,.3);A.tone('sine',120,320,.18,.2)},
  /* bruit du levier ; les lumières des couloirs se décalent */
  flick(S,i){A.tone('square',110,70,.04,.13);const l=S.st.ln;if(i)l.unshift(l.pop());else l.push(l.shift())},
  add(S,p,x,y,c){const v=p*S.st.mu;S.st.score+=v;if(p>=250&&x!==undefined)A.float(x,y,'+'+A.nf(v),c||'#ffd27a',p>=5000?8:4.6)},
  /* rebond sur un point de contact ; e : élasticité ; (sx, sy) : vitesse de la surface */
  hit(b,nx,ny,pen,e,sx,sy){b.x+=nx*pen;b.y+=ny*pen;const v=(b.vx-(sx||0))*nx+(b.vy-(sy||0))*ny;if(v>=0)return 0;const q=-v>7?e:0;b.vx-=(1+q)*v*nx;b.vy-=(1+q)*v*ny;return -v},
  seg(x1,y1,x2,y2,b,r){const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((b.x-x1)*dx+(b.y-y1)*dy)/(dx*dx+dy*dy))),px=x1+dx*t,py=y1+dy*t,ex=b.x-px,ey=b.y-py,d=Math.hypot(ex,ey);return d<r?[d>1e-6?ex/d:-dy/Math.hypot(dx,dy),d>1e-6?ey/d:dx/Math.hypot(dx,dy),r-d,px,py]:null},
  step(S,dt){
    const st=S.st,L=A.lv(S);st.t+=dt;for(let i=0;i<3;i++){spin[i]*=1-1.6*dt;rot[i]+=spin[i]*dt}for(const k in flash)if((flash[k]-=dt*4)<=0)delete flash[k];
    if(st.hold)st.pw=Math.min(1,st.pw+dt*1.15);
    let l=keyL,r=keyR;for(const v of touch.values())if(v==='L')l=1;else if(v==='R')r=1;
    const om=[0,0];[l,r].forEach((on,i)=>{const a=st.f[i],to=on?UP:REST,d=to-a,m=WF*dt;const n=Math.abs(d)<=m?to:a+Math.sign(d)*m;om[i]=(n-a)/dt;st.f[i]=n});
    const b=st.b;if(!b)return;
    if(st.wl>0){ /* la bille est dans le puits */
      st.wl-=dt;b.x=WELL[0];b.y=WELL[1];b.vx=b.vy=0;if(st.wl<=0){b.vx=-34-A.rnd(st)*20;b.vy=48+A.rnd(st)*14;b.y+=WELL[2]+BR+.4;b.w=.5;A.hiss(700,1800,.12,.2)}return;
    }
    if(b.w>0)b.w-=dt;if(st.sv>0&&!def.inLane(b))st.sv-=dt;
    b.vy+=G*L.g*dt;const sp=Math.hypot(b.vx,b.vy);if(sp>VM){b.vx*=VM/sp;b.vy*=VM/sp}b.x+=b.vx*dt;b.y+=b.vy*dt;
    /* murs */
    for(const w of W){
      const h=def.seg(w[0],w[1],w[2],w[3],b,BR);if(!h)continue;
      if(w[5]&&(b.vy<0||h[0]>0))continue; /* sens unique : ne retient que ce qui redescend, du côté du jeu */
      const v=def.hit(b,h[0],h[1],h[2],w[4]);if(v>45)A.tone('triangle',190,120,.03,Math.min(.12,v/1500));
    }
    /* catapultes */
    SLING.forEach((s,i)=>{const h=def.seg(s[0],s[1],s[2],s[3],b,BR+.5);if(!h)return;const v=def.hit(b,h[0],h[1],h[2],.4);if(v>14){b.vx+=h[0]*62;b.vy+=h[1]*62;flash['s'+i]=1;def.add(S,50);A.tone('square',260,130,.07,.13)}});
    /* engrenages */
    GEAR.forEach((q,i)=>{const dx=b.x-q[0],dy=b.y-q[1],d=Math.hypot(dx,dy)||.01,R=q[2]+BR;if(d>=R)return;def.hit(b,dx/d,dy/d,R-d,.5);const n=b.vx*dx/d+b.vy*dy/d;if(n<80){b.vx+=dx/d*(80-n);b.vy+=dy/d*(80-n)}flash['g'+i]=1;spin[i]=(b.vx>0?1:-1)*14;st.hits++;def.add(S,100);A.burst(q[0]+dx/d*q[2],q[1]+dy/d*q[2],5,['#ffd27a','#fff'],26);A.tone('triangle',520+i*110,700+i*110,.1,.2);A.tone('sine',1040+i*220,1040+i*220,.08,.06)});
    /* cibles */
    TARG.forEach((q,i)=>{const h=def.seg(q[0],q[1]-2.5,q[0],q[1]+2.5,b,BR+.6);if(!h)return;const v=def.hit(b,h[0],h[1],h[2],.5);if(v<8)return;flash['t'+i]=1;if(!st.tg[i]){st.tg[i]=1;def.add(S,250,q[0]<50?14:79,q[1]);A.tone('sine',700+i*70,900+i*70,.12,.18);if(st.tg.every(v=>v)&&!st.arm){st.arm=1;A.float(46,84,'Carillon armé !','#ffd27a',7);A.notes([523,659,784],'triangle',.1,.4,.18)}}});
    /* couloirs du haut */
    LANE.forEach((q,i)=>{if(Math.abs(b.x-q[0])<3.4&&Math.abs(b.y-q[1])<2){if(!flash['l'+i]){def.add(S,50);A.tone('sine',880,880,.07,.1);if(!st.ln[i]){st.ln[i]=1;if(st.ln.every(v=>v)){st.ln=[0,0,0];st.mu=Math.min(6,st.mu+1);def.add(S,1000,46,40);A.float(46,47,`Points × ${st.mu}`,'#8fe8f0',6);A.notes([659,784,988,1319],'triangle',.07,.3,.17)}}}flash['l'+i]=1}});
    /* puits */
    if(!(b.w>0)&&(b.x-WELL[0])**2+(b.y-WELL[1])**2<(WELL[2]*.75)**2&&sp<150){
      st.wl=1.1;if(st.arm){st.arm=0;st.tg=[0,0,0,0,0,0];st.jk++;def.add(S,5000,46,62);A.shake(1.6);A.ring(WELL[0],WELL[1],30,'#ffd27a',.9);A.burst(WELL[0],WELL[1],40,['#ffd27a','#fff','#ff8a5a'],50,{m:1});A.notes([523,784,1047,1319,1568],'triangle',.12,.7,.22);st.sv=Math.max(st.sv,L.s*.6)}
      else{def.add(S,500,WELL[0]-6,WELL[1]-6);A.notes([392,523],'triangle',.09,.3,.17)}return;
    }
    /* leviers */
    FL.forEach((f,i)=>{
      const a=f.s>0?st.f[i]:Math.PI-st.f[i],h=def.seg(f.x,f.y,f.x+Math.cos(a)*LEN,f.y+Math.sin(a)*LEN,b,BR+FR);if(!h)return;
      const w=om[i]*f.s,rx=h[3]-f.x,ry=h[4]-f.y,v=def.hit(b,h[0],h[1],h[2],om[i]?.25:.3,-w*ry,w*rx);if(v>50)A.tone('triangle',150,90,.04,.12);
    });
    /* bille perdue, bille coincée */
    if(b.y>158){
      if(st.sv>0){st.sv=0;st.re=1;def.serve(st);A.float( /* une seule sauvegarde par bille */46,104,'Bille sauvée','#8fe8f0',7);A.tone('sine',330,660,.3,.18);return}
      st.left--;st.sv=st.re=0;A.tone('sine',300,60,.8,.28);if(st.left<=0){st.b=null;st.left=0;A.over(S);return}st.mu=1;st.ln=[0,0,0];def.serve(st);A.save();return;
    }
    if(b.x<0||b.x>101||b.y<8||b.x!==b.x){def.serve(st);return} /* sortie de table : ne doit pas arriver */
    if(Math.hypot(b.vx,b.vy)<3&&!def.inLane(b)&&!l&&!r){st.still+=dt;if(st.still>2.5){st.still=0;b.vx+=(A.rnd(st)-.5)*60;b.vy-=45}}else st.still=0;
  },
  gear(g,x,y,r,a,on){
    g.save();g.translate(x,y);g.fillStyle='rgba(0,0,0,.3)';A.disc(.8,1.4,r*1.04);g.fill();g.rotate(a);
    g.fillStyle=on?'#ffe6a8':'#d79a3c';g.beginPath();for(let i=0;i<12;i++){const t=i*Math.PI/6;for(const [d,q] of[[-.17,.84],[-.1,1.04],[.1,1.04],[.17,.84]])g.lineTo(Math.cos(t+d)*r*q,Math.sin(t+d)*r*q)}g.closePath();g.fill();g.strokeStyle='#6d430f';g.lineWidth=.35;g.stroke();
    g.fillStyle=on?'#fff':'#8a5518';A.disc(0,0,r*.66);g.fill();g.fillStyle=on?'#ffb08a':'#e2563a';A.disc(0,0,r*.5);g.fill();g.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<4;i++){const t=i*Math.PI/2;A.disc(Math.cos(t)*r*.31,Math.sin(t)*r*.31,r*.09);g.fill()}g.restore();
  },
  draw(S,g){
    const st=S.st;
    A.layer('table',q=>{
      q.fillStyle=A.lin(0,A.y0,0,A.y1,['#4a2d14','#2a1708','#170b04'],q);q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);
      /* plateau */
      q.beginPath();q.moveTo(4,170);q.lineTo(4,56);for(let i=0;i<20;i++)q.lineTo(W[i][2],W[i][3]);q.lineTo(97,170);q.closePath();q.fillStyle=A.lin(0,18,0,150,['#1f5a5c','#17413f','#0d2526'],q);q.fill();q.save();q.clip();
      q.strokeStyle='rgba(255,215,140,.1)';q.lineWidth=.5;for(const [x,y,r] of[[46.5,60,34],[46.5,60,28],[46.5,60,12]]){A.disc(x,y,r,q);q.stroke()}
      for(let i=0;i<12;i++){const a=i*Math.PI/6;q.lineWidth=i%3?.6:1.3;q.beginPath();q.moveTo(46.5+Math.cos(a)*29,60+Math.sin(a)*29);q.lineTo(46.5+Math.cos(a)*33,60+Math.sin(a)*33);q.stroke()}
      q.fillStyle='rgba(0,0,0,.3)';q.fillRect(89,56,8,120);q.restore();
      /* catapultes */
      SLING.forEach((s,i)=>{const m=i?MX:v=>v;q.fillStyle='#b5482f';q.beginPath();q.moveTo(m(18),103);q.lineTo(m(27),119.5);q.lineTo(m(18),113.5);q.closePath();q.fill()});
      /* laiton des murs */
      const run=(c,w)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(4,170);q.lineTo(4,56);for(let i=0;i<20;i++)q.lineTo(W[i][2],W[i][3]);q.lineTo(97,146);q.lineTo(89,146);q.moveTo(89,170);q.lineTo(89,60);for(const v of W.slice(25)){q.moveTo(v[0],v[1]);q.lineTo(v[2],v[3])}q.stroke()};
      run('rgba(0,0,0,.35)',2.4);run('#8a5a1c',1.7);run('#e9bf6c',.8);
      q.strokeStyle='rgba(233,191,108,.45)';q.lineWidth=.6;q.setLineDash([1,1]);q.beginPath();q.moveTo(89,60);q.lineTo(95.6,46);q.stroke();q.setLineDash([]);
    });
    /* lumières */
    LANE.forEach((q,i)=>{const on=st.ln[i];g.fillStyle=on?'#ffe27a':'rgba(255,255,255,.14)';A.disc(q[0],q[1]+1,1.9);g.fill();if(on){g.fillStyle='rgba(255,226,122,.25)';A.disc(q[0],q[1]+1,4);g.fill()}});
    TARG.forEach((q,i)=>{const on=st.tg[i],f=flash['t'+i]||0;g.fillStyle=on?'#ffe27a':f?'#fff':'#e2563a';A.rr(q[0]-.9,q[1]-2.5,1.8,5,.7);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.3;g.stroke()});
    /* puits */
    {const [x,y,r]=WELL,k=st.arm?.6+.4*Math.sin(A.clock*8):0;if(k){g.fillStyle=`rgba(255,210,122,${k*.4})`;A.disc(x,y,r*2.4);g.fill()}g.fillStyle='#08100f';A.disc(x,y,r);g.fill();g.strokeStyle=st.arm?'#ffe27a':'#a87a34';g.lineWidth=.9;g.stroke();A.text('Carillon',x,y+r+4.6,3,st.arm?'#ffe27a':'rgba(255,255,255,.45)','center',500)}
    GEAR.forEach((q,i)=>def.gear(g,q[0],q[1],q[2],rot[i]+A.clock*.25*(i&1?-1:1),(flash['g'+i]||0)>.35));
    SLING.forEach((s,i)=>{const f=flash['s'+i]||0;g.strokeStyle=f?'#fff':'#ffcf8a';g.lineWidth=1.1+f;g.lineCap='round';g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3]);g.stroke()});
    if(st.sv>0&&(st.sv>3||A.clock*6&1)){g.fillStyle='#8fe8f0';A.rr(37.5,141,18,5.4,2.6);g.fill();A.text('Sauvée',46.5,145,3.4,'#07282b','center',600)}
    /* leviers */
    FL.forEach((f,i)=>{const a=f.s>0?st.f[i]:Math.PI-st.f[i],x=f.x+Math.cos(a)*LEN,y=f.y+Math.sin(a)*LEN;g.lineCap='round';g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=FR*2.1;g.beginPath();g.moveTo(f.x+.6,f.y+1.4);g.lineTo(x+.6,y+1.4);g.stroke();g.strokeStyle='#ff6a4a';g.lineWidth=FR*2;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(x,y);g.stroke();g.strokeStyle='#ffc2a8';g.lineWidth=.7;g.beginPath();g.moveTo(f.x,f.y-.5);g.lineTo(x,y-.5);g.stroke();g.fillStyle='#f3d08a';A.disc(f.x,f.y,1.2);g.fill()});
    /* lanceur */
    const rd=def.ready(st);g.fillStyle='#c8ccd2';const y=145.8+(st.hold?st.pw*3:0);g.fillRect(91,y,4,1.6);g.fillRect(92.4,y,1.2,12);
    if(rd){g.fillStyle='rgba(0,0,0,.45)';A.rr(84.4,100,2.6,42,1.3);g.fill();g.fillStyle=A.lin(0,142,0,100,['#ffe27a','#ff5a3a']);const h=42*st.pw;if(h>1){A.rr(84.4,142-h,2.6,h,1.2);g.fill()}if(!st.hold&&!A.paused())A.text('Gardez appuyé, relâchez pour lancer',46.5,96,3.9,'#fff','center',500,'rgba(0,0,0,.5)')}
    const b=st.b;if(b&&b.y<160){const k=st.wl>0?.7:1;g.fillStyle='rgba(0,0,0,.35)';A.disc(b.x+.6,b.y+1.1,BR*k);g.fill();g.fillStyle=A.rad(b.x-.7,b.y-.8,BR*1.7*k,['#ffffff','#c3ccd6','#59626d']);A.disc(b.x,b.y,BR*k);g.fill()}
  },
  endText:S=>`${S.st.hits} choc${S.st.hits>1?'s':''} d’engrenage, ${S.st.jk} carillon${S.st.jk>1?'s':''}.`
};
const A=ARC('flipper',def);
})();
