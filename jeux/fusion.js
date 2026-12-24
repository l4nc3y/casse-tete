/* Casse-tête : Fusion (arcade). Des astres tombent dans un bocal ; deux astres jumeaux qui se touchent n'en font plus qu'un, plus gros.
   Physique : disques corrigés par position (la vitesse se déduit du déplacement), stable même quand le bocal est plein. */
(()=>{
const R=[3.1,4.2,5.5,6.9,8.5,10.3,12.3,14.5,17,19.7,22.6],PT=[1,3,6,10,15,21,28,36,45,55,66];
const NOM=['Poussière','Lune','Rouille','Lagon','Améthyste','Dune','Forêt','Tempête','Géante','Naine rouge','Soleil'];
/* [clair, moyen, sombre, motif] : chaque rang a aussi son motif, pour se passer des couleurs */
const LOOK=[['#f2f4f8','#aab4c6','#59647a','uni'],['#fff6dc','#d9c9a0','#83754f','cratere'],['#ffb999','#dd6a45','#7b2a17','tache'],['#b4fbff','#2fb6cf','#0d5570','bande'],
  ['#ecc9ff','#a160e0','#4b2288','spirale'],['#ffe9a8','#e3a63a','#80500f','bande'],['#c8f7b0','#55ad53','#1c5630','tache'],['#bcd2ff','#4a74e0','#1b2f86','spirale'],
  ['#ffd9bb','#e08a57','#84401d','rayure'],['#ff9f9a','#d93a46','#6e0f24','cratere'],['#fffbe0','#ffc43a','#ea7a12','soleil']];
const L=7,RT=93,FL=146,LINE=36,TOP=26;
const pick=(A,st)=>[0,0,0,1,1,1,2,2,3,4][A.int(st,10)];

function planet(g,k,r){
  const [a,b,c,m]=LOOK[k],T=Math.PI*2;
  const d=g.createRadialGradient(-r*.35,-r*.4,r*.08,0,0,r);d.addColorStop(0,a);d.addColorStop(.5,b);d.addColorStop(1,c);
  g.save();g.beginPath();g.arc(0,0,r*.985,0,T);g.fillStyle=d;g.fill();g.clip();
  g.lineCap='round';
  if(m==='cratere')for(const [x,y,q] of[[-.35,-.1,.2],[.3,-.38,.14],[.28,.32,.24],[-.2,.55,.13],[.62,.02,.1]]){g.fillStyle='rgba(0,0,0,.16)';g.beginPath();g.arc(x*r,y*r,q*r,0,T);g.fill();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=r*.04;g.beginPath();g.arc(x*r,y*r,q*r,.4,2.6);g.stroke()}
  else if(m==='tache')for(const [x,y,q,w] of[[-.4,-.25,.42,.24],[.42,.1,.34,.4],[-.15,.55,.5,.2],[.1,-.72,.4,.16]]){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x*r,y*r,q*r,w*r,.4,0,T);g.fill()}
  else if(m==='bande')for(const [y,w,o] of[[-.5,.12,.2],[-.12,.2,.26],[.32,.1,.2],[.6,.16,.22]]){g.strokeStyle=`rgba(${o>.21?'0,0,0':'255,255,255'},${o})`;g.lineWidth=w*r;g.beginPath();g.moveTo(-r,y*r);g.quadraticCurveTo(0,(y+.16)*r,r,y*r);g.stroke()}
  else if(m==='rayure')for(let i=-4;i<5;i++){g.strokeStyle=i&1?'rgba(0,0,0,.17)':'rgba(255,255,255,.17)';g.lineWidth=r*.13;g.beginPath();g.moveTo(-r,i*r*.23);g.bezierCurveTo(-r*.3,i*r*.23+r*.12,r*.3,i*r*.23-r*.08,r,i*r*.23+r*.05);g.stroke()}
  else if(m==='spirale'){g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=r*.1;g.beginPath();for(let i=0;i<44;i++){const t=i*.24,q=r*.05+t*r*.085;g.lineTo(r*.12+Math.cos(t)*q,r*.08+Math.sin(t)*q*.75)}g.stroke()}
  else if(m==='soleil'){for(let i=0;i<12;i++){const t=i*T/12;g.fillStyle='rgba(255,250,200,.4)';g.beginPath();g.moveTo(Math.cos(t-.1)*r*.5,Math.sin(t-.1)*r*.5);g.lineTo(Math.cos(t)*r*.92,Math.sin(t)*r*.92);g.lineTo(Math.cos(t+.1)*r*.5,Math.sin(t+.1)*r*.5);g.fill()}g.fillStyle='rgba(255,253,225,.75)';g.beginPath();g.arc(0,0,r*.42,0,T);g.fill()}
  g.restore();
  g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=Math.max(.25,r*.03);g.beginPath();g.arc(0,0,r*.97,0,T);g.stroke();
}
const rad=(q,z)=>R[q.k]*z*(q.a<.14?.72+q.a*2:1);
let aim=false,said=0;

const def={
  name:'Fusion',alias:'Marier les astres jumeaux',ord:6,pal:'plum',daily:true,calm:true,hz:120,acc:'#ffd34d',sc:['#1c1840','#080716'],hy:84,
  /* z : taille des astres */
  lv:{facile:{z:.9},moyen:{z:1},difficile:{z:1.07},expert:{z:1.14}},
  how:['Glissez pour viser, relâchez pour lâcher.','Deux astres jumeaux fusionnent.'],
  rule:'Lâchez des astres dans le bocal : deux astres jumeaux qui se touchent fusionnent en un plus gros.',
  rules:`<ul><li>Il existe onze astres, de la poussière au soleil. Deux jumeaux qui se touchent deviennent l’astre de rang suivant. Deux soleils disparaissent en une nova, et rapportent 200 points.</li><li>Plus l’astre créé est gros, plus il rapporte. Les fusions qui s’enchaînent en moins d’une seconde sont multipliées.</li><li>La partie s’arrête quand un astre reste deux secondes au-dessus de la ligne pointillée.</li></ul>
    <p>Glissez le doigt pour viser, relâchez pour lâcher. L’astre suivant est affiché en haut à droite. Au clavier : flèches et espace.</p>
    <p>D’un niveau à l’autre, les astres sont plus gros pour un même bocal. Le Défi du jour donne la même suite d’astres toute la journée.</p>`,
  vignette:`<defs><linearGradient id="v-fusion-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2c2466"/><stop offset="1" stop-color="#0c0a22"/></linearGradient><radialGradient id="v-fusion-s" cx=".35" cy=".3" r=".8"><stop stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffc43a"/><stop offset="1" stop-color="#ea7a12"/></radialGradient><radialGradient id="v-fusion-a" cx=".35" cy=".3" r=".8"><stop stop-color="#b4fbff"/><stop offset=".5" stop-color="#2fb6cf"/><stop offset="1" stop-color="#0d5570"/></radialGradient><radialGradient id="v-fusion-b" cx=".35" cy=".3" r=".8"><stop stop-color="#ecc9ff"/><stop offset=".5" stop-color="#a160e0"/><stop offset="1" stop-color="#4b2288"/></radialGradient><radialGradient id="v-fusion-c" cx=".35" cy=".3" r=".8"><stop stop-color="#ffb999"/><stop offset=".5" stop-color="#dd6a45"/><stop offset="1" stop-color="#7b2a17"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-fusion-f)"/><g fill="#fff"><circle cx="14" cy="14" r="1"/><circle cx="78" cy="10" r="1.300"/><circle cx="60" cy="20" r=".8"/><circle cx="28" cy="26" r=".8"/><circle cx="88" cy="28" r="1"/></g><path d="M12 30v46a10 10 0 0 0 10 10h52a10 10 0 0 0 10-10V30" fill="#fff" fill-opacity=".07" stroke="#cfd6ff" stroke-opacity=".7" stroke-width="2.500" stroke-linecap="round"/><circle cx="35" cy="63" r="20" fill="url(#v-fusion-s)"/><circle cx="66" cy="69" r="14" fill="url(#v-fusion-b)"/><circle cx="66" cy="45" r="10" fill="url(#v-fusion-a)"/><circle cx="48" cy="18" r="10" fill="url(#v-fusion-a)"/><circle cx="49" cy="39" r="5.500" fill="url(#v-fusion-c)"/><path d="M48 29v3" stroke="#fff" stroke-opacity=".6" stroke-width="1.500"/>`,
  glyph:'<path d="M8 14v20a7 7 0 0 0 7 7h18a7 7 0 0 0 7-7V14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="18.500" cy="30" r="7" fill="#fff"/><circle cx="31" cy="32" r="4.500" fill="#fff" opacity=".8"/><circle cx="26" cy="10" r="4.500" fill="#fff" opacity=".8"/>',
  init(st){Object.assign(st,{b:[],cur:pick(A,st),next:pick(A,st),x:50,cool:0,dg:0,ch:0,ct:0,top:0,n:0})},
  enter(){aim=false;said=0},
  hud:S=>({small:'Suivant'}),
  down(S,x){aim=true;def.move(S,x)},
  move(S,x){if(aim){const r=R[S.st.cur]*A.lv(S).z;S.st.x=A.clamp(x,L+r,RT-r)}},
  up(S,x,y,id,cancel){if(aim&&!cancel)def.drop(S);aim=false},
  key(S,k,on){
    if(!on)return;const st=S.st,r=R[st.cur]*A.lv(S).z;
    if(k==='ArrowLeft'||k==='ArrowRight')st.x=A.clamp(st.x+(k==='ArrowLeft'?-5:5),L+r,RT-r);else if(k===' '||k==='ArrowDown')def.drop(S);
  },
  drop(S){
    const st=S.st,z=A.lv(S).z;if(st.cool>0)return;const r=R[st.cur]*z;
    st.b.push({k:st.cur,x:A.clamp(st.x,L+r,RT-r),y:TOP-r*.2,vx:0,vy:20,a:.2,th:0});
    st.cur=st.next;st.next=pick(A,st);st.cool=.5;st.n++;const q=R[st.cur]*z;st.x=A.clamp(st.x,L+q,RT-q);
    A.tone('sine',420,300,.08,.16);A.save();
  },
  step(S,dt){
    const st=S.st,z=A.lv(S).z,b=st.b;if(st.cool>0)st.cool-=dt;if(st.ct>0){st.ct-=dt;if(st.ct<=0)st.ch=0}
    const X0=[],Y0=[],r=[];
    for(let i=0;i<b.length;i++){const q=b[i];q.a+=dt;q.vy+=175*dt;q.vx*=1-.7*dt;X0[i]=q.x;Y0[i]=q.y;q.x+=q.vx*dt;q.y+=q.vy*dt;r[i]=rad(q,z)}
    const mer=[],gone=new Set();
    for(let it=0;it<6;it++){
      for(let i=0;i<b.length;i++){
        const p=b[i];if(gone.has(i))continue;
        for(let j=i+1;j<b.length;j++){
          const q=b[j],s=r[i]+r[j],dx=q.x-p.x,dy=q.y-p.y;if(dx>s||dx<-s||dy>s||dy<-s||gone.has(j))continue;const d2=dx*dx+dy*dy;if(d2>=s*s)continue;
          if(p.k===q.k&&p.a>.1&&q.a>.1){gone.add(i);gone.add(j);mer.push([i,j]);break}
          const d=Math.sqrt(d2)||.01,o=(s-d)*.8,mi=r[i]*r[i],mj=r[j]*r[j],w=mj/(mi+mj),nx=d2?dx/d:.7,ny=d2?dy/d:.7;
          p.x-=nx*o*w;p.y-=ny*o*w;q.x+=nx*o*(1-w);q.y+=ny*o*(1-w);
        }
      }
      for(let i=0;i<b.length;i++){const q=b[i];if(q.x<L+r[i])q.x=L+r[i];if(q.x>RT-r[i])q.x=RT-r[i];if(q.y>FL-r[i])q.y=FL-r[i]}
    }
    let hot=0;
    for(let i=0;i<b.length;i++){
      const q=b[i],hard=q.vy;q.vx=A.clamp((q.x-X0[i])/dt,-70,70);q.vy=A.clamp((q.y-Y0[i])/dt,-60,230);
      if(q.y>FL-r[i]-.05)q.vx*=1-3*dt;if(Math.abs(q.vx)<.25)q.vx=0;q.th+=q.vx/r[i]*dt;
      if(hard>70&&q.vy<hard*.4&&A.clock-said>.06){said=A.clock;A.tone('sine',150-q.k*8,60,.09,Math.min(.3,hard/500))}
      if(q.a>1.2&&q.y-r[i]<LINE&&Math.abs(q.vy)<14)hot=1;
    }
    for(const [i,j] of mer){
      const p=b[i],q=b[j],k=p.k+1,x=(p.x+q.x)/2,y=(p.y+q.y)/2;st.ch++;st.ct=1;const m=Math.max(1,Math.min(8,st.ch));
      const pts=(k>10?200:PT[k])*m;st.score+=pts;if(k>st.top)st.top=Math.min(10,k);
      const c=LOOK[Math.min(k,10)];A.burst(x,y,8+k*2,[c[0],c[1],'#ffffff'],24+k*4,{r:.6+k*.07});A.ring(x,y,R[Math.min(k,10)]*z*1.6,c[0]);A.float(x,y-2,'+'+A.nf(pts),m>1?'#ffd34d':'#fff',4+Math.min(4,m*.6+k*.15));
      const f=262*Math.pow(2,[0,2,4,7,9,12,14,16,19,21,24][Math.min(k,10)]/12);A.tone('triangle',f,f*1.01,.2,.2);A.tone('sine',f*2,f*2,.14,.08,.05);
      if(k>=8)A.shake(.8);if(k>10)A.notes([523,659,784,1047,1319],'triangle',.09,.4,.18);
      if(k<=10)b.push({k,x,y,vx:0,vy:0,a:0,th:p.th});
    }
    if(gone.size)st.b=b.filter((q,i)=>!gone.has(i));
    st.dg=hot?st.dg+dt:Math.max(0,st.dg-dt*2);if(st.dg>2){A.over(S);A.shake(2);A.tone('sawtooth',220,50,.7,.2);A.hiss(1200,100,.6,.2)}
  },
  draw(S,g){
    const st=S.st,z=A.lv(S).z,pl=(k,x,y,s,th)=>A.stamp(A.spr('p'+k+'/'+z,R[k]*z*1.04,q=>planet(q,k,R[k]*z)),x,y,s,th);
    A.layer('fond',q=>{
      q.fillStyle=A.lin(0,A.y0,0,A.y1,['#2a2360','#15123a','#0a0818'],q);q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);
      let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<120;i++){q.fillStyle=`rgba(255,255,255,${.15+r()*.6})`;A.disc(A.x0+r()*(A.x1-A.x0),A.y0+r()*(A.y1-A.y0),.12+r()*.28,q);q.fill()}
      for(const [x,y,w,c] of[[20,60,50,'rgba(150,90,255,.16)'],[85,110,55,'rgba(60,150,255,.13)']]){q.fillStyle=A.rad(x,y,w,[c,'rgba(0,0,0,0)'],q);q.fillRect(x-w,y-w,w*2,w*2)}
      /* bocal */
      q.fillStyle=A.lin(L,0,RT,0,['rgba(200,215,255,.16)','rgba(200,215,255,.03)','rgba(200,215,255,.03)','rgba(200,215,255,.13)'],q);q.fillRect(L,LINE-4,RT-L,FL-LINE+4);
      q.strokeStyle='rgba(205,216,255,.75)';q.lineWidth=1.3;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(L-2.6,LINE-6);q.quadraticCurveTo(L-.7,LINE-5,L-.7,LINE-1);q.lineTo(L-.7,FL+.7);q.lineTo(RT+.7,FL+.7);q.lineTo(RT+.7,LINE-1);q.quadraticCurveTo(RT+.7,LINE-5,RT+2.6,LINE-6);q.stroke();
    });
    const hot=st.dg>0;g.strokeStyle=hot?`rgba(255,90,90,${.6+.4*Math.sin(A.clock*14)})`:'rgba(255,255,255,.28)';g.lineWidth=.5;g.setLineDash([2,1.8]);g.beginPath();g.moveTo(L,LINE);g.lineTo(RT,LINE);g.stroke();g.setLineDash([]);
    if(!st.over){
      const r=R[st.cur]*z;g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=.4;g.setLineDash([1.5,2]);g.beginPath();g.moveTo(st.x,TOP+r);g.lineTo(st.x,FL);g.stroke();g.setLineDash([]);
      g.globalAlpha=st.cool>0?.45:1;pl(st.cur,st.x,TOP-r*.2,1);g.globalAlpha=1;
    }
    for(const q of st.b)pl(q.k,q.x,q.y,rad(q,z)/(R[q.k]*z),q.th);
    /* astre suivant, à taille réduite */
    const n=Math.min(1,3.6/(R[st.next]*z));pl(st.next,91.5,A.y0+6,n);
    if(st.ch>1&&st.ct>0)A.text(`× ${Math.min(8,st.ch)}`,50,A.y0+10,7,'#ffd34d','center',600,'rgba(0,0,0,.4)');
  },
  endText:S=>`Plus bel astre : ${NOM[S.st.top]}. ${S.st.n} astre${S.st.n>1?'s':''} lâché${S.st.n>1?'s':''}.`
};
const A=ARC('fusion',def);
})();
