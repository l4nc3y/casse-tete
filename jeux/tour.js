/* Casse-tête : La Tour (arcade). Un appui pose l'étage qui glisse ; ce qui dépasse est coupé.
   Vue isométrique : x part vers la droite et l'avant, z vers la gauche et l'avant. Un étage = [x, z, largeur en x, largeur en z]. */
(()=>{
const S0=10,HT=6.4,SX=2.72,SY=1.42,AMP=15; /* taille de départ, hauteur d'un étage, projection, amplitude */
let fall=[],zoom=1,cam=0,glow=0,rise=1;
const spd=(L,n)=>Math.min(L.m,L.v+n*L.a);
const far=n=>Math.min(1,96/(n*HT+30)); /* échelle à laquelle toute la tour tient à l'écran */
const hue=(st,n)=>(st.h+n*5.5)%360;

function box(g,x,z,w,d,y,h,H,a){
  /* y : hauteur écran du dessus */
  const P=(u,v)=>[50+(u-v)*SX,y+(u+v)*SY],B=P(x+w/2,z-d/2),C=P(x+w/2,z+d/2),D=P(x-w/2,z+d/2),E=P(x-w/2,z-d/2);
  const f=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();g.fill()},dn=p=>[p[0],p[1]+h];
  f(`hsl(${H} 58% ${36+(a||0)*22}%)`,B,C,dn(C),dn(B));f(`hsl(${H} 55% ${47+(a||0)*20}%)`,D,C,dn(C),dn(D));f(`hsl(${H} 72% ${66+(a||0)*20}%)`,E,B,C,D);
  g.strokeStyle=`hsl(${H} 90% 88% / .35)`;g.lineWidth=.3;g.beginPath();g.moveTo(D[0],D[1]);g.lineTo(C[0],C[1]);g.lineTo(B[0],B[1]);g.stroke();
}
const def={
  name:'La Tour',alias:'Empiler au bon moment',ord:7,pal:'ochre',daily:true,hz:120,cd:0,acc:'#ffd9a0',sc:['#2b3b63','#0e1326'],unit:'',rest:1.8,
  /* v : vitesse de départ ; a : gain par étage ; m : vitesse limite ; t : tolérance du parfait */
  lv:{facile:{v:10,a:.08,m:22,t:.6},moyen:{v:13,a:.11,m:28,t:.42},difficile:{v:16,a:.14,m:34,t:.3},expert:{v:20,a:.18,m:42,t:.22}},
  how:['Touchez pour poser l’étage.','Ce qui dépasse est coupé.'],
  rule:'Touchez l’écran au bon moment pour poser chaque étage : ce qui dépasse est coupé.',
  rules:`<ul><li>Un étage glisse au-dessus de la tour, un coup dans un sens, un coup dans l’autre. Un appui le pose.</li><li>La partie qui dépasse tombe : l’étage suivant est d’autant plus petit. La partie s’arrête quand un étage tombe entièrement à côté.</li><li>Un étage posé pile est parfait : rien n’est coupé. À partir de quatre parfaits de suite, l’étage s’élargit un peu.</li><li>Un étage vaut un point.</li></ul>
    <p>Touchez n’importe où. Au clavier : espace.</p>
    <p>D’un niveau à l’autre, l’étage glisse plus vite et le parfait se mérite. Chaque étage a sa propre allure ; au Défi du jour, la suite est la même toute la journée.</p>`,
  vignette:`<defs><linearGradient id="v-tour-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3c4f86"/><stop offset="1" stop-color="#f0a477"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-tour-f)"/><circle cx="76" cy="20" r="8" fill="#fff3d6" opacity=".85"/><g><path d="M20 78 48 92v14H20z" fill="#3f6fd0"/><path d="M76 78 48 92v14h28z" fill="#2c4f9c"/><path d="M48 64 76 78 48 92 20 78z" fill="#7ba5f5"/></g><g><path d="M20 66 48 80v12L20 78z" fill="#5a62d2"/><path d="M76 66 48 80v12l28-14z" fill="#4046a2"/><path d="M48 52 76 66 48 80 20 66z" fill="#9aa0f8"/></g><g><path d="M24 54 48 66v12L24 66z" fill="#8557cf"/><path d="M72 54 48 66v12l24-12z" fill="#5f3aa0"/><path d="M48 42 72 54 48 66 24 54z" fill="#bb95f6"/></g><g><path d="M27 41.500 48 52v12L27 53.500z" fill="#bb52b0"/><path d="M69 41.500 48 52v12l21-10.500z" fill="#8a3782"/><path d="M48 31 69 41.500 48 52 27 41.500z" fill="#ee93e2"/></g><g><path d="M12 20 33 30.500v11L12 31z" fill="#e2627c"/><path d="M54 20 33 30.500v11L54 31z" fill="#ac3f57"/><path d="M33 9.500 54 20 33 30.500 12 20z" fill="#ffa3b4"/></g>`,
  glyph:'<path d="M24 5 38 11 24 17 10 11z" fill="#fff"/><path d="M8 20l16 7 16-7M8 28l16 7 16-7M8 36l16 7 16-7" fill="none" stroke="#fff" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round"/>',
  init(st,L){st.h=A.int(st,360);st.t=[[0,0,S0,S0]];st.pf=0;st.bp=0;st.np=0;st.fl=-1;def.next(st,L)},
  next(st,L){const n=st.t.length;st.ax=n&1;st.dir=A.rnd(st)<.5?1:-1;st.p=-AMP*st.dir;st.v=spd(L,n)*(.86+A.rnd(st)*.28)},
  enter(S){fall=[];zoom=1;cam=S.st.t.length;glow=0;rise=1},
  hud:S=>({big:S.st.pf>1?`× ${S.st.pf}`:undefined,small:S.st.pf>1?'parfaits':'',col:'#ffe08a'}),
  down(S){def.put(S)},
  key(S,k,on){if(on&&(k===' '||k==='Enter'||k==='ArrowDown'))def.put(S)},
  put(S){
    const st=S.st,L=A.lv(S),t=st.t[st.t.length-1],ax=st.ax,c0=t[ax],size=t[2+ax],off=st.p,H=hue(st,st.t.length),n=t.slice(),o=Math.abs(off),sg=Math.sign(off)||1;
    if(o>=size){ /* à côté */
      n[ax]=c0+off;fall.push({b:n,y:0,v:0,H,s:sg,ax,i:st.t.length});A.over(S);A.shake(1.2);A.tone('sine',200,45,.7,.35);A.hiss(700,120,.5,.2);return;
    }
    if(o<=L.t){
      st.pf++;st.np++;st.bp=Math.max(st.bp,st.pf);glow=1;
      if(st.pf>=4)n[2+ax]=Math.min(S0,size+.55);
      const f=392*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,st.pf-1)]/12);A.tone('triangle',f,f,.28,.22);A.tone('sine',f*1.5,f*1.5,.2,.09,.05);
    }else{
      const ov=size-o,c=c0+off/2,cut=t.slice();n[ax]=c;n[2+ax]=ov;cut[ax]=c+sg*size/2;cut[2+ax]=o;
      fall.push({b:cut,y:0,v:0,H,s:sg,ax,i:st.t.length});st.pf=0;A.tone('square',150,90,.07,.12);A.hiss(1800,500,.09,.22);
    }
    st.t.push(n);st.score++;rise=0;def.next(st,L);if(st.score%10===0)A.save();
  },
  step(S,dt){
    const st=S.st;st.p+=st.dir*st.v*dt;if(st.p>AMP){st.p=AMP;st.dir=-1}else if(st.p<-AMP){st.p=-AMP;st.dir=1}
    def.move2(S,dt);
  },
  move2(S,dt){
    cam+=(S.st.t.length-cam)*Math.min(1,dt*7);glow=Math.max(0,glow-dt*2.4);rise=Math.min(1,rise+dt*6);
    for(const f of fall){f.v+=70*dt;f.y+=f.v*dt;f.b[f.ax]+=f.s*4*dt}fall=fall.filter(f=>f.y<140);
  },
  after(S,dt){
    def.move2(S,dt);zoom+=(far(S.st.t.length)-zoom)*Math.min(1,dt*2.6);
  },
  draw(S,g){
    const st=S.st,n=st.t.length,h=(st.h+n*5.5+200)%360;
    /* ciel, qui change de teinte avec la hauteur */
    g.fillStyle=A.lin(0,A.y0,0,A.y1,[`hsl(${h} 42% 24%)`,`hsl(${(h+28)%360} 46% 40%)`,`hsl(${(h+55)%360} 58% 60%)`]);g.fillRect(A.x0-2,A.y0-2,A.x1-A.x0+4,A.y1-A.y0+4);
    for(let i=0;i<9;i++){const y=((i*37.7+cam*2.2)%(A.y1-A.y0+40))+A.y0-20,x=A.x0+((i*61.3+A.clock*(.6+i%3*.4))%(A.x1-A.x0+50))-25;g.fillStyle='rgba(255,255,255,.07)';for(const [dx,r] of[[-7,4],[0,6],[8,4.5]]){A.disc(x+dx,y,r);g.fill()}}
    /* dessus de l'étage i à l'écran */
    const Y=i=>84+(cam-1-i)*HT;
    g.save();
    if(zoom<.999){ /* fin de partie : recul pour montrer toute la tour */
      const q=Math.min(1,(1-zoom)/(1-far(n))),sh=Math.min(0,54-zoom*(n*HT+12))*q;g.translate(50,84+sh);g.scale(zoom,zoom);g.translate(-50,-84);
    }
    const from=zoom<.999?0:Math.max(0,n-16);
    for(const f of fall)if(f.s<0)box(g,f.b[0],f.b[1],f.b[2],f.b[3],Y(f.i)+f.y,HT,f.H);
    for(let i=from;i<n;i++){const t=st.t[i];box(g,t[0],t[1],t[2],t[3],Y(i),i===0?HT*9:HT+.2,hue(st,i),i===n-1?glow*.55:0)}
    if(glow>0){const t=st.t[n-1],k=1+(1-glow)*.5,w=t[2]*k/2,d=t[3]*k/2,P=(u,v)=>[50+(u-v)*SX,Y(n-1)+(u+v)*SY];g.strokeStyle=`rgba(255,255,255,${glow*.8})`;g.lineWidth=.8;g.beginPath();[[-w,-d],[w,-d],[w,d],[-w,d]].forEach(([a,b],i)=>{const p=P(t[0]+a,t[1]+b);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.stroke()}
    if(!st.over){const t=st.t[n-1].slice();t[st.ax]+=st.p;box(g,t[0],t[1],t[2],t[3],Y(n)-(1-rise)*3,HT,hue(st,n))}
    for(const f of fall)if(f.s>=0)box(g,f.b[0],f.b[1],f.b[2],f.b[3],Y(f.i)+f.y,HT,f.H);
    g.restore();
  },
  endText:S=>`${S.st.np} étage${S.st.np>1?'s':''} parfait${S.st.np>1?'s':''}, ${S.st.bp} de suite au mieux.`
};
const A=ARC('tour',def);
})();
