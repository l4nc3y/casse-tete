/* Casse-tête : Hélice (arcade). Une bille rebondit sur les plateaux d'une colonne ; on tourne la colonne pour la laisser tomber par les brèches.
   Vue de trois quarts : un plateau est une ellipse de 12 secteurs. La bille reste devant (angle π/2) ; seule la colonne tourne.
   z : profondeur, vers le bas. Plateau i à la profondeur i × GAP. Secteur : 0 brèche, 1 sûr, 2 brûlant. */
(()=>{
const NS=12,GAP=27,RX=37,RY=13.5,RP=9,TH=3.4,BX=25,BR=3.1,G=210,VB=78,SA=Math.PI*2/NS; /* RX, RY : plateau ; RP : colonne ; TH : épaisseur ; BX : distance de la bille à l'axe */
let grip=null,keys=0,bits=[],squash=0,glow=0;
const hue=(st,i)=>(st.h+Math.floor(i/12)*47)%360;
const def={
  name:'Hélice',alias:'Laisser tomber la bille',ord:13,pal:'plum',daily:true,hz:120,acc:'#ffd9a0',sc:['#3a2a5c','#100a20'],
  /* b : secteurs brûlants au plus ; g : brèches au départ ; r : premier plateau tournant ; k : montée de la difficulté */
  lv:{facile:{b:2,g:4,r:60,k:60},moyen:{b:3,g:3,r:30,k:42},difficile:{b:4,g:3,r:16,k:30},expert:{b:5,g:2,r:8,k:20}},
  how:['Glissez à gauche ou à droite pour tourner la tour.','Évitez les secteurs rouges.'],
  rule:'Faites tourner la tour pour que la bille tombe de plateau en plateau, sans toucher les secteurs brûlants.',
  rules:`<ul><li>La bille rebondit seule. Amenez une brèche sous elle pour la laisser tomber.</li><li>Un plateau franchi vaut un point ; les plateaux franchis d’une seule chute valent de plus en plus : 1, 2, 3…</li><li>Après trois plateaux d’affilée, la bille s’enflamme : elle brise le plateau suivant, même brûlant.</li><li>Rebondir sur un secteur rouge, marqué d’une croix, termine la partie.</li></ul>
    <p>Glissez le doigt à gauche ou à droite, n’importe où. Au clavier : flèches.</p>
    <p>D’un niveau à l’autre, les brèches sont plus rares, les secteurs brûlants plus nombreux, et des plateaux se mettent à tourner seuls de plus en plus tôt.</p>`,
  vignette:`<defs><linearGradient id="v-helice-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5a3f8f"/><stop offset="1" stop-color="#1a1036"/></linearGradient><linearGradient id="v-helice-c"><stop stop-color="#8a7ab0"/><stop offset=".4" stop-color="#f3eefc"/><stop offset="1" stop-color="#6f6094"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-helice-f)"/><g><path d="M8 78v7c0 9 18 15 40 15s40-6 40-15v-7z" fill="#2a8f86"/><ellipse cx="48" cy="78" rx="40" ry="14" fill="#4fd0c0"/><path d="M48 78 20 88q12 5 28 4z" fill="#1a1036"/></g><path d="M39 0h18v78q-9 4-18 0z" fill="url(#v-helice-c)"/><g><path d="M8 34v7c0 9 18 15 40 15V48C26 48 8 42 8 34z" fill="#c9742a"/><path d="M48 48v8c22 0 40-6 40-15v-7z" fill="#a8323c"/><path d="M48 20c22 0 40 6 40 14 0 4-5 7.500-12 10L57 37c1-1 1-2 0-3-2-3-16-3-18 0-1 2 0 4 9 4.500V48C26 48 8 42 8 34s18-14 40-14z" fill="#ffb45a"/><path d="M57 37l19 7c-7 2.500-17 4-28 4v-9c4 0 8-1 9-2z" fill="#ee5560"/></g><circle cx="38" cy="66" r="8" fill="#fff" opacity=".18"/><path d="M32 52v-10M38 50V38M44 52v-8" stroke="#ffd27a" stroke-width="2.200" stroke-linecap="round" opacity=".8"/><circle cx="38" cy="64" r="7.500" fill="#fff1d0"/><circle cx="35.500" cy="61.500" r="2.400" fill="#fff"/>`,
  glyph:'<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M42 16c0 4-8 7-18 7S6 20 6 16s8-7 18-7c4 0 8 .5 11 1.500"/><path d="M42 35c0 4-8 7-18 7S6 39 6 35c0-3 4-5 9-6"/></g><path d="M21 4h6v36h-6z" fill="#fff" opacity=".6"/><circle cx="34" cy="28" r="4" fill="#fff"/>',
  init(st,L){Object.assign(st,{h:A.int(st,360),a:0,z:-14,v:0,d:[],n:0,cam:-61,cb:0,mx:0,br:0,t:0});for(let i=0;i<8;i++)def.disk(st,L)},
  /* plateau suivant : une brèche large, parfois une seconde ; il reste toujours au moins trois secteurs sûrs */
  disk(st,L){
    const i=st.n++,D=1-Math.exp(-i/L.k),s=new Array(NS).fill(1);
    if(i){
      const k=Math.max(2,Math.round(L.g-D*1.2+(A.rnd(st)<.25?1:0))),o=A.int(st,NS);for(let j=0;j<k;j++)s[(o+j)%NS]=0;if(A.rnd(st)<.35){const p=(o+k+2+A.int(st,NS-k-4))%NS;s[p]=0;if(A.rnd(st)<.5)s[(p+1)%NS]=0}
      let b=Math.min(L.b,Math.floor(A.rnd(st)*(1+D*L.b)+(i>2?D*1.4:0)+(i>4?.45:0)));for(let g=0;g<40&&b>0;g++){const p=A.int(st,NS);if(s[p]!==1)continue;s[p]=2;b--;let safe=0;for(const v of s)if(v===1)safe++;if(safe<3){s[p]=1;break}}
    }else{s[NS-3]=0;s[NS-2]=0;s[NS-4]=0}
    st.d.push({i,s,o:0,w:i>=L.r&&A.rnd(st)<.2+.3*D?(A.rnd(st)<.5?-1:1)*(.35+.75*D):0});
  },
  enter(S){grip=null;keys=0;bits=[];squash=0;glow=0},release(){grip=null;keys=0},
  hud:S=>({big:S.st.cb>1?'× '+S.st.cb:undefined,small:S.st.cb>=3?'en feu':'',col:'#ffb45a'}),
  down(S,x,y,id){grip={id,x}},move(S,x,y,id){if(grip&&grip.id===id){S.st.a-=(x-grip.x)*.034;grip.x=x}},up(S,x,y,id){if(grip&&grip.id===id)grip=null},
  key(S,k,on){if(k==='ArrowLeft')keys=on?-1:keys<0?0:keys;if(k==='ArrowRight')keys=on?1:keys>0?0:keys},
  /* secteur sous la bille */
  under:(st,d)=>{let a=(Math.PI/2-st.a-d.o)%A.TAU;if(a<0)a+=A.TAU;return Math.floor(a/SA)%NS},
  shatter(S,d,fire){
    const st=S.st,Y=d.i*GAP-st.cam;for(let j=0;j<NS;j++)if(d.s[j]){const a=st.a+d.o+(j+.5)*SA;bits.push({x:50+Math.cos(a)*22,y:Y+Math.sin(a)*8,vx:Math.cos(a)*(26+Math.random()*30),vy:-10-Math.random()*26,r:Math.random()*6,w:(Math.random()-.5)*12,l:0,c:d.s[j]===2?'#ee5560':`hsl(${hue(st,d.i)} 72% 62%)`})}
    d.x=1;if(fire)st.br++;
  },
  step(S,dt){
    const st=S.st,L=A.lv(S),z0=st.z;st.t+=dt;st.a-=keys*3.4*dt;for(const d of st.d)d.o+=d.w*dt;
    st.v=Math.min(150,st.v+G*dt);st.z+=st.v*dt;
    if(st.v>0)for(const d of st.d){
      const p=d.i*GAP-BR;if(d.x||z0>p||st.z<p)continue;
      const k=d.s[def.under(st,d)],Y=d.i*GAP-st.cam+BX*RY/RX;
      if(!k){st.cb++;st.mx=Math.max(st.mx,st.cb);st.score+=st.cb;def.shatter(S,d);const f=330*Math.pow(2,Math.min(14,st.cb*2)/12);A.tone('triangle',f,f*1.02,.13,.17);if(st.cb===3){glow=1;A.hiss(700,2600,.3,.2)}if(st.cb>1)A.float(62,Y-4,'+'+st.cb,'#ffd27a',4.5+Math.min(4,st.cb*.5));continue}
      if(st.cb>=3){st.score+=st.cb;st.cb=0;def.shatter(S,d,true);st.z=p;st.v=-VB;A.shake(1.4);A.ring(50,Y,26,'#ffb45a');A.burst(50,Y,18,['#ffd27a','#ff7a3a','#fff'],36);A.hiss(1600,200,.25,.3);A.tone('square',150,60,.16,.2);return}
      st.cb=0;st.z=p;
      if(k===2){A.over(S);A.shake(1.6);A.burst(50,Y,22,['#ff8a7a','#fff1d0','#ee5560'],34);A.tone('sawtooth',260,50,.6,.25);return}
      st.v=-VB;squash=1;A.tone('sine',210,150,.07,.16);A.burst(50,Y+1,3,[`hsl(${hue(st,d.i)} 80% 78%)`],9);return;
    }
    while(st.d.length&&(st.d[0].x||st.d[0].i*GAP-st.cam<-30))st.d.shift();while(st.n*GAP-st.cam<230)def.disk(st,L);
    const want=st.z-58;if(want>st.cam)st.cam+=(want-st.cam)*Math.min(1,dt*(st.cb>1?14:8));
    def.fade(dt);
  },
  fade(dt){squash=Math.max(0,squash-dt*6);glow=Math.max(0,glow-dt*2);for(const b of bits){b.l+=dt;b.vy+=150*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.w*dt}if(bits.length)bits=bits.filter(b=>b.l<.8)},
  after(S,dt){def.fade(dt)},
  plate(g,st,d,y){
    const a0=st.a+d.o,h=hue(st,d.i),E=(a,rx,ry,dy)=>[50+Math.cos(a)*rx,y+dy+Math.sin(a)*ry],rp=RP*RY/RX;
    /* tranche, puis faces des brèches, puis dessus */
    for(let j=0;j<NS;j++){const k=d.s[j];if(!k)continue;const a=a0+j*SA,b=a+SA+.012;
      g.fillStyle=k===2?'#9c2431':`hsl(${h} 58% ${35+8*Math.cos((a+b)/2-2.2)}%)`;g.beginPath();g.ellipse(50,y,RX,RY,0,a,b);g.ellipse(50,y+TH,RX,RY,0,b,a,true);g.closePath();g.fill();
      for(const [e,n] of[[a,(j+NS-1)%NS],[b,(j+1)%NS]])if(!d.s[n]){const p=E(e,RX,RY,0),q=E(e,RP,rp,0);g.fillStyle=k===2?'#7d1b27':`hsl(${h} 55% 30%)`;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(q[0],q[1]+TH);g.lineTo(p[0],p[1]+TH);g.fill()}
    }
    for(let j=0;j<NS;j++){const k=d.s[j];if(!k)continue;const a=a0+j*SA,b=a+SA+.012;
      g.fillStyle=k===2?'#ee5560':`hsl(${h} 74% ${60+(j&1)*4}%)`;g.beginPath();g.ellipse(50,y,RX,RY,0,a,b);g.ellipse(50,y,RP,rp,0,b,a,true);g.closePath();g.fill();
      if(k===2){const m=a+SA/2,[x,v]=E(m,25,25*RY/RX,0);g.strokeStyle='rgba(255,225,220,.9)';g.lineWidth=.9;g.lineCap='round';g.beginPath();g.moveTo(x-2,v-1);g.lineTo(x+2,v+1);g.moveTo(x+2,v-1);g.lineTo(x-2,v+1);g.stroke()}
    }
  },
  draw(S,g){
    const st=S.st,h=hue(st,Math.max(0,Math.floor(st.cam/GAP)+2)),W=A.x1-A.x0,H=A.y1-A.y0;
    g.fillStyle=A.lin(0,A.y0,0,A.y1,[`hsl(${(h+200)%360} 38% 34%)`,`hsl(${(h+230)%360} 42% 20%)`,`hsl(${(h+250)%360} 48% 9%)`]);g.fillRect(A.x0-2,A.y0-2,W+4,H+4);
    g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<16;i++){const y=A.y1-((i*31.7+st.cam*.35)%(H+20))+10;A.disc(A.x0+(i*47.3)%W,y,1+(i%5)*1.4);g.fill()}
    /* de bas en haut : chaque plateau, puis le tronçon de colonne qu'il porte */
    const pole=(y0,y1)=>{g.fillStyle=A.lin(50-RP,0,50+RP,0,['#6f6094','#f6f1ff','#8a7ab0','#5a4c7c']);g.beginPath();g.moveTo(50-RP,y0);g.lineTo(50-RP,y1);g.ellipse(50,y1,RP,RP*RY/RX,0,Math.PI,0,true);g.lineTo(50+RP,y0);g.closePath();g.fill()};
    const L=st.d.filter(d=>!d.x&&d.i*GAP-st.cam<A.y1+20),bz=st.z-st.cam;let ball=false;
    const put=()=>{ball=true;if(!st.over)def.ball(g,st,bz)};
    pole((L.length?L[L.length-1].i*GAP-st.cam:0)-4,A.y1+10);
    for(let n=L.length-1;n>=0;n--){
      const d=L[n],y=d.i*GAP-st.cam;def.plate(g,st,d,y);const up=n?L[n-1].i*GAP-st.cam:A.y0-10;pole(up-2,y);
      if(!ball&&d.i*GAP>=st.z-.01&&!(n&&L[n-1].i*GAP>=st.z-.01))put();
    }
    if(!ball)put();
    for(const b of bits){g.save();g.translate(b.x,b.y);g.rotate(b.r);g.globalAlpha=Math.max(0,1-b.l/.8);g.fillStyle=b.c;g.beginPath();g.moveTo(-5,-1.6);g.lineTo(5,-2.6);g.lineTo(4,2.4);g.lineTo(-4,1.6);g.fill();g.restore()}
  },
  ball(g,st,bz){
    const x=50,y=bz+BX*RY/RX,fire=st.cb>=3;
    /* ombre sur le plateau du dessous */
    const n=st.d.find(d=>!d.x&&d.i*GAP>=st.z-.01);if(n&&n.s[def.under(st,n)]){const q=n.i*GAP-st.cam+BX*RY/RX,k=A.clamp(1-(q-y)/40,.2,1);g.fillStyle=`rgba(0,0,0,${.32*k})`;g.beginPath();g.ellipse(x,q,BR*1.2*k,BR*.5*k,0,0,7);g.fill()}
    if(st.v>40){const l=Math.min(18,st.v*.12);g.fillStyle=A.lin(0,y-l,0,y,fire?['rgba(255,120,40,0)','rgba(255,160,60,.85)']:['rgba(255,241,208,0)','rgba(255,241,208,.4)']);g.beginPath();g.moveTo(x-BR*.9,y);g.lineTo(x,y-l);g.lineTo(x+BR*.9,y);g.fill()}
    if(fire||glow>0){g.fillStyle=A.rad(x,y,BR*3.4,['rgba(255,170,60,.85)','rgba(255,110,40,.25)','rgba(255,90,30,0)']);A.disc(x,y,BR*3.4);g.fill()}
    g.save();g.translate(x,y);g.scale(1+squash*.22,1-squash*.2);g.fillStyle=A.rad(-1,-1.2,BR*1.7,fire?['#fff8dc','#ffb03a','#e0521a']:['#ffffff','#ffeab8','#d79a4a']);A.disc(0,0,BR);g.fill();g.restore();
  },
  endText:S=>`Plus longue chute : ${S.st.mx} plateau${S.st.mx>1?'x':''}. ${S.st.br} brisé${S.st.br>1?'s':''} par le feu.`
};
const A=ARC('helice',def);
})();
