/* Casse-tête : Orbite (arcade). Une comète tourne sur un anneau ; un appui inverse son sens. Elle ramasse des étoiles, évite les éclats
   lancés par le pulsar et ne doit pas heurter les barrières. Angles en radians, anneau de rayon R autour de (CX, CY). */
(()=>{
const CX=50,CY=82,R=35,BW=.075; /* demi-largeur d'une barrière */
let trail=[],pulse=0;
const wrap=a=>{a%=Math.PI*2;if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;return a};
const X=(a,r)=>CX+Math.cos(a)*(r===undefined?R:r),Y=(a,r)=>CY+Math.sin(a)*(r===undefined?R:r);
const def={
  name:'Orbite',alias:'Un seul doigt, deux sens',ord:14,pal:'slate',daily:true,hz:120,acc:'#8fe3ff',sc:['#14204a','#050716'],
  /* v, vm : vitesse de départ et limite (rad/s) ; s : intervalle entre deux salves ; b : première barrière (étoiles) */
  lv:{facile:{v:1.35,vm:2.2,s:2.5,b:14,p:15},moyen:{v:1.65,vm:2.7,s:2,b:8,p:18},difficile:{v:1.95,vm:3.1,s:1.65,b:5,p:21},expert:{v:2.25,vm:3.6,s:1.35,b:3,p:24}},
  how:['Touchez pour changer de sens.','Ramassez les étoiles, évitez tout le reste.'],
  rule:'Touchez l’écran pour inverser le sens de la comète : ramassez les étoiles, évitez les éclats et les barrières.',
  rules:`<ul><li>La comète tourne sans arrêt sur l’anneau. Un appui inverse son sens, et rien d’autre.</li><li>Une étoile vaut un point. Deux étoiles prises en moins de deux secondes comptent double, puis triple, jusqu’à cinq.</li><li>Le pulsar, au centre, lance des éclats : un trait clignotant annonce chacun d’eux. Ils ne sont dangereux qu’en traversant l’anneau.</li><li>Des barrières se dressent sur l’anneau, annoncées elles aussi, puis disparaissent. Il faut faire demi-tour avant.</li><li>La vitesse augmente avec les étoiles.</li></ul>
    <p>Touchez n’importe où. Au clavier : espace.</p>
    <p>D’un niveau à l’autre, la comète est plus rapide, les éclats plus fréquents et les barrières plus précoces.</p>`,
  vignette:`<defs><radialGradient id="v-orbite-f"><stop stop-color="#2b3f8c"/><stop offset="1" stop-color="#070a1f"/></radialGradient><radialGradient id="v-orbite-p"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ff9ad0"/><stop offset="1" stop-color="#ff5fae" stop-opacity="0"/></radialGradient><radialGradient id="v-orbite-c"><stop stop-color="#fff"/><stop offset=".4" stop-color="#8fe3ff"/><stop offset="1" stop-color="#3aa8ff" stop-opacity="0"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-orbite-f)"/><g fill="#fff"><circle cx="10" cy="14" r="1"/><circle cx="86" cy="10" r="1.200"/><circle cx="90" cy="84" r="1"/><circle cx="7" cy="80" r="1.200"/><circle cx="50" cy="5" r=".8"/></g><circle cx="48" cy="48" r="33" fill="none" stroke="#8fb0ff" stroke-opacity=".5" stroke-width="2.500"/><path d="M18.500 63A33 33 0 0 1 24.700 24.700" fill="none" stroke="#8fe3ff" stroke-width="5" stroke-linecap="round" opacity=".45"/><circle cx="24.700" cy="24.700" r="12" fill="url(#v-orbite-c)"/><circle cx="24.700" cy="24.700" r="5" fill="#fff"/><circle cx="48" cy="48" r="17" fill="url(#v-orbite-p)"/><path d="M58 44l14-9-7 13zM42 58l-3 17 10-14z" fill="#ff8ac4"/><path d="M78 60l8 5" stroke="#ff6070" stroke-width="6" stroke-linecap="round"/><path d="M62 9l2.600 5.400 6 .8-4.400 4.100 1.100 5.900L62 22.300l-5.300 2.900 1.100-5.900-4.400-4.100 6-.8z" fill="#ffd34d"/>`,
  glyph:'<circle cx="24" cy="24" r="16" fill="none" stroke="#fff" stroke-width="2.600" opacity=".6"/><circle cx="24" cy="24" r="5" fill="#fff"/><circle cx="12.700" cy="12.700" r="5" fill="#fff"/><path d="M8 30A16 16 0 0 1 9 18" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><path d="M37 8l1.500 3.200 3.500.4-2.600 2.400.7 3.500L37 15.800l-3.100 1.700.7-3.500-2.600-2.400 3.500-.4z" fill="#fff"/>',
  init(st){Object.assign(st,{a:-Math.PI/2,d:1,t:0,sh:[],bar:[],g:0,ns:2,nb:0,cb:0,ct:0,n:0,mc:1});def.star(st)},
  enter(){trail=[];pulse=0},
  hud:S=>({big:S.st.cb>1?'× '+Math.min(5,S.st.cb):undefined,small:S.st.cb>1?'enchaînement':'',col:'#ffd34d'}),
  /* étoile à portée : jamais sous la comète, ni derrière une barrière pour les deux sens à la fois */
  star(st,sure){ /* sure : ne déplace l'étoile que vers une place atteignable */
    let best=null,m=-1;for(let i=0;i<14;i++){const a=A.rnd(st)*A.TAU-Math.PI,d=Math.abs(wrap(a-st.a));if(d<.7)continue;let k=9;for(const b of st.bar)k=Math.min(k,Math.abs(wrap(a-b.a)));if(k<.35)continue;if(def.free(st,a)){st.g=a;return}if(k>m){m=k;best=a}}if(!sure)st.g=best===null?st.a+Math.PI:best;
  },
  /* vrai si un des deux chemins vers a est libre de barrières */
  free(st,a){const go=s=>{let L=((a-st.a)*s)%A.TAU;if(L<0)L+=A.TAU;return!st.bar.some(b=>{let p=((b.a-st.a)*s)%A.TAU;if(p<0)p+=A.TAU;return p<L})};return go(1)||go(-1)},
  speed:(st,L)=>Math.min(L.vm,L.v+(L.vm-L.v)*(1-Math.exp(-st.n/38))),
  turn(S){const st=S.st;st.d=-st.d;A.tone('sine',st.d>0?520:440,st.d>0?640:360,.06,.12);A.ring(X(st.a),Y(st.a),5,'#8fe3ff',.25)},
  down(S){def.turn(S)},key(S,k,on){if(on&&(k===' '||k.startsWith('Arrow')))def.turn(S)},
  step(S,dt){
    const st=S.st,L=A.lv(S),v=def.speed(st,L);st.t+=dt;st.a=wrap(st.a+st.d*v*dt);if(st.ct>0&&(st.ct-=dt)<=0)st.cb=0;pulse=Math.max(0,pulse-dt*3);
    if(!trail.length||st.t-trail[trail.length-1][1]>.016||trail[trail.length-1][1]>st.t){trail.push([st.a,st.t]);if(trail.length>26)trail.shift()}
    /* étoile */
    if(Math.abs(wrap(st.a-st.g))<.13){
      st.cb++;st.ct=2;st.n++;const m=Math.min(5,st.cb);st.mc=Math.max(st.mc,m);st.score+=m;const x=X(st.g),y=Y(st.g);A.burst(x,y,14,['#ffd34d','#fff6c8','#ff9a4a'],26);A.ring(x,y,9,'#ffd34d');A.float(x,y-4,'+'+m,'#ffd34d',5+m*.5);
      const f=523*Math.pow(2,[0,2,4,7,9][m-1]/12);A.tone('triangle',f,f,.16,.2);A.tone('sine',f*2,f*2,.1,.07,.05);def.star(st);
      if(st.n>=L.b&&st.bar.length<(st.n>L.b+25?2:1)&&A.rnd(st)<.5){ /* barrière : loin de la comète, et jamais sur l'étoile */
        for(let i=0;i<20;i++){const a=A.rnd(st)*A.TAU-Math.PI;if(Math.abs(wrap(a-st.a))<1.15||Math.abs(wrap(a-st.g))<.4||st.bar.some(b=>Math.abs(wrap(a-b.a))<1.5))continue;st.bar.push({a,t:0,l:4.5+A.rnd(st)*2.5});if(!def.free(st,st.g))st.bar.pop();else{A.tone('square',180,140,.12,.07);break}}
      }
    }
    /* salves : un éclat vise l'endroit où sera la comète, les autres partent au hasard ou en éventail */
    st.ns-=dt;
    if(st.ns<=0&&st.n>0){
      const D=1-Math.exp(-st.n/30);st.ns=L.s*(1.15-.4*D)*(.8+A.rnd(st)*.4);const k=1+(A.rnd(st)<.25+.5*D?1:0)+(A.rnd(st)<.4*D?1:0),fly=.75+R/L.p,to=st.a+st.d*v*fly*(A.rnd(st)<.6?1:-.5),fan=A.rnd(st)<.4;
      for(let i=0;i<k;i++)st.sh.push({a:i===0?to:fan?to+i*.5:A.rnd(st)*A.TAU,r:0,w:.75+i*(fan?0:.18)});
    }
    for(const s of st.sh){
      if(s.w>0){s.w-=dt;if(s.w<=0){pulse=1;s.r=5;A.tone('sawtooth',300,150,.08,.05)}continue}s.r+=L.p*(1+st.n*.004)*dt;
      if(Math.abs(s.r-R)<3.2&&Math.abs(wrap(s.a-st.a))*R<3.5)return def.dead(S);
    }
    st.sh=st.sh.filter(s=>s.r<95);
    for(const b of st.bar){b.t+=dt;if(b.t>1&&b.t<b.l&&Math.abs(wrap(b.a-st.a))<BW+.065)return def.dead(S)}st.bar=st.bar.filter(b=>b.t<b.l+.3);
    if(!def.free(st,st.g)&&!st.bar.some(b=>b.t<1))def.star(st,true);
  },
  dead(S){const st=S.st,x=X(st.a),y=Y(st.a);A.over(S);A.shake(1.8);A.burst(x,y,40,['#8fe3ff','#fff','#ff8ac4'],40,{m:.9});A.ring(x,y,22,'#fff',.6);A.tone('sawtooth',420,50,.7,.25);A.hiss(2400,120,.5,.25)},
  draw(S,g){
    const st=S.st;
    A.layer('fond',q=>{
      q.fillStyle='#050716';q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);q.fillStyle=A.rad(CX,CY,95,['#23357c','#0e1640','#050716'],q);q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);
      let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<130;i++){q.fillStyle=`rgba(255,255,255,${.15+r()*.6})`;A.disc(A.x0+r()*(A.x1-A.x0),A.y0+r()*(A.y1-A.y0),.1+r()*.28,q);q.fill()}
      q.strokeStyle='rgba(150,180,255,.13)';q.lineWidth=5;A.disc(CX,CY,R,q);q.stroke();q.strokeStyle='rgba(170,195,255,.5)';q.lineWidth=.55;A.disc(CX,CY,R,q);q.stroke();
      q.strokeStyle='rgba(170,195,255,.1)';q.lineWidth=.3;for(const k of[14,24,46]){A.disc(CX,CY,k,q);q.stroke()}
    });
    /* annonces, éclats */
    for(const s of st.sh)if(s.w>0){g.strokeStyle=`rgba(255,138,196,${(A.clock*9&1?.3:.65)*Math.min(1,(.95-s.w)*3)})`;g.lineWidth=.6;g.setLineDash([1.2,1.8]);g.beginPath();g.moveTo(X(s.a,8),Y(s.a,8));g.lineTo(X(s.a,R+6),Y(s.a,R+6));g.stroke();g.setLineDash([])}
    for(const s of st.sh)if(s.w<=0){g.save();g.translate(X(s.a,s.r),Y(s.a,s.r));g.rotate(s.a);g.fillStyle=A.lin(-10,0,0,0,['rgba(255,95,174,0)','rgba(255,95,174,.6)']);g.beginPath();g.moveTo(-10,0);g.lineTo(0,-1.7);g.lineTo(0,1.7);g.fill();g.fillStyle='#ff8ac4';g.beginPath();g.moveTo(3.4,0);g.lineTo(-1.4,-2.1);g.lineTo(-.4,0);g.lineTo(-1.4,2.1);g.fill();g.fillStyle='#fff';A.disc(.8,0,.6);g.fill();g.restore()}
    /* barrières */
    for(const b of st.bar){
      g.save();g.translate(X(b.a),Y(b.a));g.rotate(b.a);const on=b.t>1,k=on?Math.min(1,(b.t-1)*8)*(b.t>b.l?Math.max(0,1-(b.t-b.l)/.3):1):0;
      if(!on){g.strokeStyle=`rgba(255,96,112,${A.clock*10&1?.35:.8})`;g.lineWidth=.6;g.setLineDash([1.2,1.2]);A.rr(-6,-2.5,12,5,1.6);g.stroke();g.setLineDash([])}
      else{g.fillStyle=`rgba(255,70,90,${.25*k})`;A.rr(-7.5*k,-4,15*k,8,3);g.fill();g.fillStyle='#ff6070';A.rr(-6*k,-2.4,12*k,4.8,1.6);g.fill();g.strokeStyle='#fff';g.lineWidth=.7;g.globalAlpha=k;g.beginPath();for(const x of[-3.4,0,3.4]){g.moveTo(x-1,-1.5);g.lineTo(x+1,1.5)}g.stroke();if(b.l-b.t<.9&&A.clock*10&1){g.globalAlpha=.4;g.fillStyle='#fff';A.rr(-6,-2.4,12,4.8,1.6);g.fill()}}
      g.restore();
    }
    /* pulsar */
    const p=1+Math.sin(A.clock*3)*.05+pulse*.25;g.fillStyle=A.rad(CX,CY,15*p,['#ffffff','rgba(255,154,208,.8)','rgba(255,95,174,0)']);A.disc(CX,CY,15*p);g.fill();g.fillStyle='#fff';A.disc(CX,CY,3.6*p);g.fill();
    /* étoile */
    {const x=X(st.g),y=Y(st.g),q=1+Math.sin(A.clock*5)*.1;g.fillStyle=A.rad(x,y,8,['rgba(255,211,77,.55)','rgba(255,211,77,0)']);A.disc(x,y,8);g.fill();g.save();g.translate(x,y);g.rotate(A.clock*.9);g.fillStyle='#ffd34d';g.beginPath();for(let i=0;i<10;i++){const r=(i&1?1.5:3.5)*q,a=i*Math.PI/5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill();g.restore()}
    /* comète */
    if(!st.over){
      trail.forEach(([a],i)=>{const k=(i+1)/trail.length;g.globalAlpha=k*.45;g.fillStyle='#6fd0ff';A.disc(X(a),Y(a),.5+k*2.2);g.fill()});g.globalAlpha=1;
      const x=X(st.a),y=Y(st.a);g.fillStyle=A.rad(x,y,7,['rgba(200,245,255,.9)','rgba(110,205,255,.35)','rgba(80,170,255,0)']);A.disc(x,y,7);g.fill();g.fillStyle='#fff';A.disc(x,y,2.6);g.fill();
      const b=st.a+st.d*.17;g.save();g.translate(X(b),Y(b));g.rotate(st.a+st.d*Math.PI/2);g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.moveTo(1.5,0);g.lineTo(-.8,-1.3);g.lineTo(-.8,1.3);g.fill();g.restore();
    }
  },
  endText:S=>`${S.st.n} étoile${S.st.n>1?'s':''} en ${Math.floor(S.st.t)} secondes, enchaînement × ${S.st.mc} au mieux.`
};
const A=ARC('orbite',def);
})();
