/* Casse-tête : Ascension (arcade). Une grenouille rebondit de feuille en feuille, toujours plus haut.
   h : hauteur, vers le haut, 0 au départ ; à l'écran, y = 150 - (h - cam). Les bords gauche et droit communiquent. */
(()=>{
const G=165,VJ=92,VS=150,FR=3.6; /* gravité, saut, ressort, demi-largeur de la grenouille */
/* feuille : [x, h, largeur, type, vitesse, phase, état] ; types : 0 feuille, 1 mobile, 2 sèche (casse), 3 champignon ressort */
let grip=null,keys=0,lean=0;
const PR='casse-tete.ascension';let pref={tilt:0};try{Object.assign(pref,JSON.parse(localStorage.getItem(PR)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(PR,JSON.stringify(pref))}catch(e){}};
/* inclinaison : l'iPhone la refuse sans un accord donné à la suite d'un appui */
const tilt={on:false,v:0,read(e){if(e.gamma===null||e.gamma===undefined)return;const b=(e.beta||0)*Math.PI/180,g=e.gamma*Math.PI/180;tilt.v=Math.asin(Math.max(-1,Math.min(1,Math.cos(b)*Math.sin(g))))*180/Math.PI},
  start(end){
    if(tilt.on)return end(true);const E=window.DeviceOrientationEvent,go=()=>{window.addEventListener('deviceorientation',tilt.read);tilt.on=true;end(true)};
    if(!E)return end(false);if(typeof E.requestPermission==='function')E.requestPermission().then(r=>r==='granted'?go():end(false),()=>end(false));else go();
  }};
const def={
  name:'Ascension',alias:'De feuille en feuille',ord:12,pal:'moss',daily:true,hz:120,acc:'#d8f08a',sc:['#2c5a3c','#0d1c22'],unit:' m',
  /* w : largeur des feuilles ; a : guêpes, à partir de cette hauteur ; k : montée de la difficulté */
  lv:{facile:{w:21,a:900,k:2600},moyen:{w:18,a:500,k:1700},difficile:{w:16,a:280,k:1100},expert:{w:14,a:150,k:700}},
  how:['Glissez le doigt à gauche ou à droite :','la grenouille suit et rebondit seule.'],
  rule:'Guidez la grenouille qui rebondit de feuille en feuille, sans jamais redescendre sous l’écran.',
  rules:`<ul><li>La grenouille rebondit seule sur chaque feuille ; vous la dirigez. Sortir d’un côté fait rentrer de l’autre.</li><li>Certaines feuilles se déplacent. Les feuilles sèches, brunes, se brisent sans vous porter. Un champignon rouge vous propulse très haut.</li><li>Une aigrette de pissenlit vous emporte quelques secondes, à l’abri de tout.</li><li>Évitez les guêpes, ou retombez dessus pour les chasser : 10 mètres de plus.</li><li>La partie s’arrête si vous tombez sous l’écran ou si une guêpe vous pique.</li></ul>
    <p>Posez le doigt n’importe où et glissez : la grenouille suit vos déplacements. Le bouton Incliner la dirige en penchant le téléphone. Au clavier : flèches.</p>
    <p>D’un niveau à l’autre, les feuilles sont plus étroites, et les guêpes arrivent plus tôt.</p>`,
  vignette:`<defs><linearGradient id="v-ascension-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#86c8d8"/><stop offset="1" stop-color="#2f7a52"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-ascension-f)"/><circle cx="76" cy="18" r="9" fill="#fff6cf"/><path d="M0 0h12c3 30-4 60 2 96H0z" fill="#5a4630"/><g fill="#3f9a4a"><path d="M8 84q24-13 46 0-22 11-46 0z"/><path d="M48 60q21-12 42 0-21 10-42 0z"/><path d="M8 40q17-10 34 0-17 9-34 0z"/></g><g fill="none" stroke="#a8e07a" stroke-width="1.400"><path d="M12 84h38M52 60h34M12 40h27"/></g><path d="M50 82q12-10 16-20" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray=".1 5" stroke-linecap="round"/><path d="M57 45l-9 10M75 45l9 10" stroke="#6fbf3a" stroke-width="5" stroke-linecap="round"/><ellipse cx="66" cy="38" rx="14" ry="11.500" fill="#8bd64e"/><ellipse cx="66" cy="43" rx="9" ry="5.500" fill="#e2f7b8"/><circle cx="58" cy="28" r="5.500" fill="#8bd64e"/><circle cx="74" cy="28" r="5.500" fill="#8bd64e"/><circle cx="58" cy="27" r="3.400" fill="#fff"/><circle cx="74" cy="27" r="3.400" fill="#fff"/><circle cx="58.500" cy="26" r="1.700" fill="#16240e"/><circle cx="74.500" cy="26" r="1.700" fill="#16240e"/><path d="M60 39q6 4.500 12 0" fill="none" stroke="#3a6a1c" stroke-width="1.800" stroke-linecap="round"/>`,
  glyph:'<g fill="#fff"><ellipse cx="24" cy="22" rx="9" ry="7"/><circle cx="18" cy="15" r="3.600"/><circle cx="30" cy="15" r="3.600"/><path d="M6 40q10-6 20 0-10 5-20 0zM28 34q8-5 15 0-7 4-15 0z" opacity=".75"/></g><path d="M24 9V3M20.500 6 24 2.500 27.500 6" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>',
  init(st,L){Object.assign(st,{x:50,h:14,v:VJ,cam:0,top:0,p:[[50,6,34,0,0,0,0]],b:[],f:[],gen:6,fly:0,face:1,kick:0,bonus:0,nb:0,last:0,t:0,sq:0});def.grow(st,190,L)},
  enter(S){grip=null;keys=0;lean=0},release(){grip=null;keys=0},
  /* prolonge le chemin : une feuille solide au moins tous les 20 unités, largement à portée d'un saut (25,6) */
  grow(st,to,L){
    while(st.gen<to){
      const D=1-Math.exp(-st.gen/L.k),gap=A.lerp(8,18.5,D)*(.75+A.rnd(st)*.33),w=L.w*(1-.28*D)*(.88+A.rnd(st)*.24);st.gen+=gap;
      const x=w/2+3+A.rnd(st)*(94-w),mob=A.rnd(st)<.08+.42*D&&st.gen>120,sp=A.rnd(st)<.055;st.p.push([x,st.gen,w,mob?1:sp?3:0,mob?(9+17*D)*(A.rnd(st)<.5?-1:1):0,A.rnd(st)*6,0]);
      if(A.rnd(st)<.1+.22*D){const x2=(x+30+A.rnd(st)*40)%84+8;st.p.push([x2,st.gen+3+A.rnd(st)*5,w*.95,2,0,A.rnd(st)*6,0])}
      if(st.gen>L.a&&st.gen-st.last>70&&A.rnd(st)<.1+.16*D){st.last=st.gen;st.b.push([15+A.rnd(st)*70,st.gen+9,(8+10*D)*(A.rnd(st)<.5?-1:1),A.rnd(st)*6])}
      else if(st.gen>200&&A.rnd(st)<.016)st.f.push([x,st.gen+7]);
    }
  },
  tools:()=>A.tb('tilt','asc-tilt','Incliner',pref.tilt&&tilt.on),
  setup(ct,a){a.tb=ct.gb;ct.sprite('<symbol id="asc-tilt" viewBox="0 0 24 24"><rect x="7.500" y="4" width="9" height="16" rx="2" transform="rotate(18 12 12)"/><path d="M3.500 9a9 9 0 0 1 2.500-4M20.500 15a9 9 0 0 1-2.500 4"/></symbol>')},
  act(S,x){if(x!=='tilt')return;if(pref.tilt&&tilt.on){pref.tilt=0;save();A.tools();return}tilt.start(ok=>{pref.tilt=ok?1:0;save();A.tools();if(!ok)A.float(50,70,'Inclinaison non autorisée','#ffe08a',5);A.redraw()})},
  hud:S=>({}),
  down(S,x,y,id){grip={id,x}},
  move(S,x,y,id){if(grip&&grip.id===id){const st=S.st,d=(x-grip.x)*1.45;grip.x=x;st.x+=d;if(Math.abs(d)>.15)st.face=d<0?-1:1;lean=A.clamp(lean+d*.12,-1,1)}},
  up(S,x,y,id){if(grip&&grip.id===id)grip=null},
  key(S,k,on){if(k==='ArrowLeft')keys=on?-1:keys<0?0:keys;if(k==='ArrowRight')keys=on?1:keys>0?0:keys},
  step(S,dt){
    const st=S.st,L=A.lv(S),h0=st.h;st.t+=dt;let mv=keys*62;
    if(pref.tilt&&tilt.on&&!grip)mv+=A.clamp(Math.sign(tilt.v)*Math.max(0,Math.abs(tilt.v)-1.5)*4.2,-85,85);
    st.x+=mv*dt;if(Math.abs(mv)>6)st.face=mv<0?-1:1;lean+=(mv/85-lean)*Math.min(1,dt*7);if(st.x<-2)st.x+=104;if(st.x>102)st.x-=104;
    if(st.fly>0){st.fly-=dt;st.v+=(112-st.v)*Math.min(1,dt*5);if(st.fly<=0)st.v=72}else st.v-=G*dt;
    st.h+=st.v*dt;if(st.sq>0)st.sq=Math.max(0,st.sq-dt*5);
    const near=(x,w)=>Math.abs(st.x-x)<w||Math.abs(st.x-x+104)<w||Math.abs(st.x-x-104)<w;
    for(const p of st.p){
      if(p[3]===1){p[0]+=p[4]*dt;if(p[0]<p[2]/2){p[0]=p[2]/2;p[4]=Math.abs(p[4])}else if(p[0]>100-p[2]/2){p[0]=100-p[2]/2;p[4]=-Math.abs(p[4])}}
      if(p[6]>0)p[6]+=dt;
      if(st.v<0&&st.fly<=0&&h0>=p[1]&&st.h<p[1]&&near(p[0],p[2]/2+FR*.6)){
        const Y=150-p[1]+st.cam;
        if(p[3]===2){if(!p[6]){p[6]=.001;A.hiss(1400,400,.12,.2);A.burst(p[0],Y,8,['#b98a4e','#7d5628'],16,{g:60})}continue}
        st.h=p[1];st.sq=1;if(p[3]===3){st.v=VS;p[5]=9;A.tone('sine',220,900,.28,.25);A.ring(p[0],Y,12,'#ff9a8a')}else{st.v=VJ;A.tone('sine',300,520,.09,.13)}
        A.burst(st.x,Y,3,['#dff5b0'],9);break;
      }
    }
    for(const b of st.b){
      b[0]+=b[2]*dt;if(b[0]<6){b[0]=6;b[2]=Math.abs(b[2])}else if(b[0]>94){b[0]=94;b[2]=-Math.abs(b[2])}
      const bh=b[1]+Math.sin(st.t*2.4+b[3])*1.6,c=st.h+3.6;if(b[4]||st.fly>0||!near(b[0],5.2)||Math.abs(c-bh)>5.6)continue;
      const Y=150-bh+st.cam;if(st.v<0&&c>bh+1){b[4]=1;st.v=VJ*1.08;st.sq=1;st.bonus+=10;st.nb++;A.float(b[0],Y,'+10 m','#ffe08a');A.burst(b[0],Y,14,['#ffd23a','#2a2210','#fff'],26);A.tone('square',420,160,.12,.12)}
      else{A.over(S);st.v=40;A.shake(1.5);A.burst(st.x,Y,16,['#ff8a7a','#fff'],26);A.tone('sawtooth',360,70,.6,.2);return}
    }
    for(const f of st.f)if(!f[2]&&st.fly<=0&&near(f[0],6)&&Math.abs(st.h+3-f[1])<6){f[2]=1;st.fly=2.4;A.notes([523,659,784,1047],'sine',.07,.3,.14)}
    if(st.h>st.top)st.top=st.h;st.score=Math.floor(st.top/5)+st.bonus;
    const want=st.h-66;if(want>st.cam)st.cam+=(want-st.cam)*Math.min(1,dt*9);
    def.grow(st,st.cam+190,L);
    if(st.p.length&&st.p[0][1]<st.cam-12){const m=st.cam-12;st.p=st.p.filter(p=>p[1]>m);st.b=st.b.filter(b=>b[1]>m&&!b[4]);st.f=st.f.filter(f=>f[1]>m&&!f[2])}
    if(st.h<st.cam-8-(A.y1-150)){A.over(S);A.tone('sine',420,60,.7,.25)}
  },
  after(S,dt){const st=S.st;st.v-=G*dt;st.h+=st.v*dt},
  leaf(g,p,t){
    const w=p[2],ty=p[3];
    if(ty===2){const k=Math.min(1,p[6]*3);g.globalAlpha=1-k;for(const s of[-1,1]){g.save();g.translate(s*k*3,k*8);g.rotate(s*k*.7);g.fillStyle='#a87b42';g.beginPath();g.moveTo(0,-.4);g.quadraticCurveTo(s*w*.28,-2.4,s*w/2,.2);g.quadraticCurveTo(s*w*.26,2.6,0,1.6);g.lineTo(s*.7,.6);g.closePath();g.fill();g.strokeStyle='#6d4a20';g.lineWidth=.4;g.stroke();g.restore()}g.globalAlpha=1;return}
    g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(0,2.2,w*.46,1.5,0,0,7);g.fill();
    g.fillStyle=ty===1?'#4fb0b8':'#4aa84f';g.beginPath();g.moveTo(-w/2,0);g.quadraticCurveTo(0,-2.9,w/2,0);g.quadraticCurveTo(0,4.4,-w/2,0);g.fill();
    g.fillStyle=ty===1?'#8fe0e2':'#8edb72';g.beginPath();g.moveTo(-w/2,0);g.quadraticCurveTo(0,-2.9,w/2,0);g.quadraticCurveTo(0,.7,-w/2,0);g.fill();
    g.strokeStyle='rgba(10,50,30,.35)';g.lineWidth=.35;g.beginPath();g.moveTo(-w/2+1,.1);g.lineTo(w/2-1,.1);g.stroke();
    if(ty===1){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.6;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.moveTo(s*(w/2-2.6),-1.2);g.lineTo(s*(w/2-1),.1);g.lineTo(s*(w/2-2.6),1.4);g.stroke()}}
    if(ty===3){let q=1;if(p[5]>8){p[5]=Math.max(8,p[5]-.06);q=.55} /* écrasé juste après le rebond */g.fillStyle='#f1e4cf';g.fillRect(-1.5,-4.4*q,3,4.4*q);g.fillStyle='#dd4438';g.beginPath();g.ellipse(0,-4*q,4.8,3.4*q,0,Math.PI,0);g.fill();g.fillStyle='#fff';for(const [x,y,r] of[[-2.4,-5,.7],[.4,-6.2,.8],[2.6,-4.8,.6]]){A.disc(x,y*q,r);g.fill()}}
  },
  frog(g,st){
    const up=st.v>0,s=st.sq,sx=1+s*.24,sy=1-s*.26;g.save();g.scale(st.face,1);g.rotate(A.clamp(lean,-1,1)*.18*st.face);g.scale(sx,sy);
    g.strokeStyle='#5fae34';g.lineWidth=1.7;g.lineCap=g.lineJoin='round';for(const k of[-1,1]){g.beginPath();g.moveTo(k*2.6,-1.6);if(up&&s<.3){g.lineTo(k*3.4,1.6);g.lineTo(k*4.4,3.6)}else{g.lineTo(k*4.8,-1.8);g.lineTo(k*3.6,.2)}g.stroke()}
    g.fillStyle=A.lin(0,-8,0,0,['#a6e868','#5fb234']);g.beginPath();g.ellipse(0,-3.6,4.4,3.7,0,0,7);g.fill();g.fillStyle='#e6f9c2';g.beginPath();g.ellipse(.4,-2.2,2.9,1.9,0,0,7);g.fill();
    for(const k of[-1,1]){g.fillStyle='#8ad650';A.disc(k*2.4+.4,-7,1.8);g.fill();g.fillStyle='#fff';A.disc(k*2.4+.6,-7.2,1.2);g.fill();g.fillStyle='#14220c';A.disc(k*2.4+.9,-7.2-(up?.3:-.3),.62);g.fill()}
    g.strokeStyle='#33601a';g.lineWidth=.5;g.beginPath();g.moveTo(-1.4,-4);g.quadraticCurveTo(.6,st.over?-5:-2.6,2.4,-4);g.stroke();
    if(st.fly>0){g.strokeStyle='#fff';g.lineWidth=.4;g.beginPath();g.moveTo(0,-7);g.lineTo(0,-14);g.stroke();for(let i=0;i<13;i++){const a=-Math.PI*(i/12);g.beginPath();g.moveTo(0,-14);g.lineTo(Math.cos(a)*6,-14+Math.sin(a)*5);g.stroke();A.disc(Math.cos(a)*6,-14+Math.sin(a)*5,.5);g.fillStyle='#fff';g.fill()}}
    g.restore();
  },
  draw(S,g){
    const st=S.st,k=A.clamp(st.cam/4500,0,1),mix=(a,b,c)=>{const t=k*2,p=t<1?a:b,q=t<1?b:c,u=t<1?t:t-1;return`rgb(${p.map((v,i)=>Math.round(A.lerp(v,q[i],u))).join()})`},W=A.x1-A.x0,H=A.y1-A.y0;
    /* sous-bois, ciel ouvert, puis nuit étoilée */
    g.fillStyle=A.lin(0,A.y0,0,A.y1,[mix([112,178,170],[104,170,226],[14,18,54]),mix([46,112,82],[190,222,240],[58,50,116])]);g.fillRect(A.x0-2,A.y0-2,W+4,H+4);
    if(k>.55){g.globalAlpha=(k-.55)*2;g.fillStyle='#fff';for(let i=0;i<46;i++){const y=((i*47.3+st.cam*.05)%H)+A.y0;A.disc(A.x0+(i*61.7)%W,y,.18+(i%4)*.12);g.fill()}g.globalAlpha=1}
    for(let i=0;i<7;i++){const y=((i*41+st.cam*.22)%(H+40))+A.y0-20,x=A.x0+(i*53.7)%W;g.fillStyle=k<.3?'rgba(20,70,50,.16)':'rgba(255,255,255,.16)';for(const [dx,r] of[[-8,5],[0,7.5],[9,5.5]]){A.disc(x+dx,y,r);g.fill()}}
    /* tiges sur les côtés */
    for(const s of[0,1]){const X=s?A.x1:A.x0;g.fillStyle=k<.6?'rgba(38,66,38,.75)':'rgba(24,30,62,.6)';g.beginPath();g.moveTo(X,A.y0);for(let y=A.y0;y<=A.y1+4;y+=6)g.lineTo(X+(s?-1:1)*(4+Math.sin((y-st.cam*.6)*.07+s*2)*1.8),y);g.lineTo(X,A.y1+4);g.fill()}
    if(st.cam<60){g.fillStyle='#24512f';g.fillRect(A.x0,150-1+st.cam,W,60)}
    const Y=h=>150-h+st.cam,best=(A.best()-st.bonus)*5;if(best>50&&best<st.cam+H+20){const y=Y(best);g.strokeStyle='rgba(255,224,138,.6)';g.lineWidth=.5;g.setLineDash([2,2]);g.beginPath();g.moveTo(0,y);g.lineTo(100,y);g.stroke();g.setLineDash([]);A.text('Record',96,y-1.2,3.6,'#ffe08a','right',500)}
    for(const p of st.p){const y=Y(p[1]);if(y<A.y0-8||y>A.y1+8||p[6]>.4)continue;g.save();g.translate(p[0],y);def.leaf(g,p);g.restore()}
    for(const f of st.f)if(!f[2]){g.save();g.translate(f[0],Y(f[1])+Math.sin(A.clock*3)*.6);g.fillStyle='rgba(255,255,255,.25)';A.disc(0,-1,4.6);g.fill();g.strokeStyle='#fff';g.lineWidth=.4;for(let i=0;i<14;i++){const a=i*A.TAU/14;g.beginPath();g.moveTo(0,-1);g.lineTo(Math.cos(a)*3.6,-1+Math.sin(a)*3.6);g.stroke()}g.restore()}
    for(const b of st.b)if(!b[4]){
      g.save();g.translate(b[0],Y(b[1]+Math.sin(st.t*2.4+b[3])*1.6));g.scale(b[2]<0?-1:1,1);g.fillStyle='rgba(235,248,255,.7)';const f=Math.sin(A.clock*50)*.5;for(const x of[-1,1]){g.beginPath();g.ellipse(x,-3.4,1.3,2.6,x*.4+f*.5,0,7);g.fill()}
      g.fillStyle='#ffcf33';g.beginPath();g.ellipse(0,0,4,2.6,0,0,7);g.fill();g.fillStyle='#2a2210';g.fillRect(-1.6,-2.4,1.1,4.8);g.fillRect(.5,-2.5,1.1,5);g.beginPath();g.moveTo(-3.8,-.6);g.lineTo(-5.8,0);g.lineTo(-3.8,.6);g.fill();g.fillStyle='#fff';A.disc(2.7,-.7,.8);g.fill();g.fillStyle='#000';A.disc(2.9,-.6,.4);g.fill();g.restore();
    }
    for(const dx of[-104,0,104]){const x=st.x+dx;if(x<-8||x>108)continue;g.save();g.translate(x,Y(st.h));def.frog(g,st);g.restore()}
  },
  endText:S=>S.st.nb?`${S.st.nb} guêpe${S.st.nb>1?'s':''} chassée${S.st.nb>1?'s':''}.`:''
};
const A=ARC('ascension',def);
})();
