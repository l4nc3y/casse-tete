/* Casse-tête : Survivant (arcade). Un petit sous-marin dans les abysses, des créatures de toutes parts, des armes qui tirent seules.
   Le monde est sans bord ; l'écran suit le sous-marin. Positions en unités du monde, sous-marin affiché au point (50, 80). */
(()=>{
const CX=50,CY=80,MAXE=130;
/* créatures : rayon, vie, vitesse, dégâts, expérience, première apparition (s), fréquence */
const KIND=[
  {r:2.3,h:7,v:12,d:6,x:1,t:0,f:6},{r:3.1,h:20,v:8.5,d:8,x:2,t:25,f:4},{r:2.1,h:11,v:21,d:6,x:2,t:55,f:3},
  {r:4.3,h:62,v:7,d:13,x:5,t:95,f:2},{r:3.4,h:36,v:14,d:10,x:4,t:160,f:2},{r:9,h:700,v:8.2,d:22,x:45,t:1e9,f:0}
];
/* améliorations : [nom, niveau maximal, phrase, arme ?] */
const UP={
  torp:['Torpilles',6,'Visent la créature la plus proche.',1],harp:['Harpon',6,'Transperce tout, droit devant.',1],mine:['Satellites',6,'Tournent autour de vous.',1],
  sonar:['Sonar',6,'Une onde frappe et repousse.',1],arc:['Décharge',6,'La foudre saute de cible en cible.',1],
  mot:['Moteur',5,'Vitesse + 10 %.',0],aim:['Aimant',5,'Ramasse de plus loin.',0],coq:['Coque',5,'Vie + 25, réparation comprise.',0],cad:['Cadence',5,'Armes plus rapides de 9 %.',0],
  pui:['Puissance',5,'Dégâts + 14 %.',0],reg:['Réparation',4,'Rend un peu de vie en continu.',0],soin:['Secours',99,'Rend 40 points de vie.',0]
};
const need=n=>4+n*5+Math.floor(n*n*.35);
let stick=null,key={},fxs=[],flash=0; /* fxs : ondes, éclairs, transitoires */
const lvl=(st,k)=>st.w[k]||0;

const ART={
  torp:g=>{g.fillStyle='#ffd27a';g.beginPath();g.ellipse(0,0,5.4,2.1,-.6,0,7);g.fill();g.fillStyle='#ff7a4a';g.beginPath();g.moveTo(-3.6,1.2);g.lineTo(-6.6,1.6);g.lineTo(-5,4.6);g.fill()},
  harp:g=>{g.strokeStyle='#d9e6ff';g.lineWidth=1.3;g.lineCap='round';g.beginPath();g.moveTo(-5,5);g.lineTo(4,-4);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(6,-6);g.lineTo(5,-.6);g.lineTo(.6,-5);g.fill()},
  mine:g=>{g.strokeStyle='#8fe3ff';g.lineWidth=.6;g.beginPath();g.arc(0,0,5,0,7);g.stroke();for(let i=0;i<3;i++){g.fillStyle='#62d0ff';g.beginPath();g.arc(Math.cos(i*2.1)*5,Math.sin(i*2.1)*5,1.7,0,7);g.fill()}},
  sonar:g=>{g.strokeStyle='#8dffd6';g.lineWidth=.9;for(const r of[1.8,3.7,5.6]){g.globalAlpha=1.15-r*.13;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.globalAlpha=1},
  arc:g=>{g.fillStyle='#ffe95e';g.beginPath();g.moveTo(1.5,-6);g.lineTo(-3.6,1);g.lineTo(-.4,1);g.lineTo(-1.6,6);g.lineTo(3.7,-1.4);g.lineTo(.5,-1.4);g.closePath();g.fill()},
  mot:g=>{g.fillStyle='#b9c6e6';for(let i=0;i<4;i++){g.save();g.rotate(i*1.571+.4);g.beginPath();g.ellipse(0,-3.2,1.7,3,.3,0,7);g.fill();g.restore()}},
  aim:g=>{g.strokeStyle='#ff6f7d';g.lineWidth=2.4;g.beginPath();g.arc(0,-.4,3.7,Math.PI,0);g.lineTo(3.7,4.6);g.moveTo(-3.7,-.4);g.lineTo(-3.7,4.6);g.stroke();g.fillStyle='#fff';g.fillRect(-4.9,3,2.4,2);g.fillRect(2.5,3,2.4,2)},
  coq:g=>{g.fillStyle='#8fb6ff';g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(4,-4,5,-3.6);g.quadraticCurveTo(5,3.4,0,6);g.quadraticCurveTo(-5,3.4,-5,-3.6);g.quadraticCurveTo(-4,-4,0,-6);g.fill()},
  cad:g=>{g.strokeStyle='#ffd27a';g.lineWidth=1.5;g.lineCap=g.lineJoin='round';g.beginPath();for(const x of[-4,.6]){g.moveTo(x,-4);g.lineTo(x+4,0);g.lineTo(x,4)}g.stroke()},
  pui:g=>{g.fillStyle='#ff8a5c';g.beginPath();for(let i=0;i<16;i++){const r=i&1?2.7:6,a=i*Math.PI/8;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()},
  reg:g=>{g.fillStyle='#7ff0a4';g.fillRect(-1.6,-5,3.2,10);g.fillRect(-5,-1.6,10,3.2)},soin:g=>{g.fillStyle='#ff9fb0';g.fillRect(-1.6,-5,3.2,10);g.fillRect(-5,-1.6,10,3.2)}
};
/* créatures, tournées vers la droite */
const BEAST=[
  g=>{g.fillStyle='#7fd6e8';g.beginPath();g.ellipse(.2,0,2.3,1.3,0,0,7);g.fill();g.beginPath();g.moveTo(-1.6,0);g.lineTo(-3,-1.4);g.lineTo(-3,1.4);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(1.2,-.3,.55,0,7);g.fill();g.fillStyle='#10202c';g.beginPath();g.arc(1.4,-.3,.28,0,7);g.fill()},
  g=>{g.strokeStyle='rgba(240,150,220,.8)';g.lineWidth=.5;for(const y of[-1.7,-.6,.6,1.7]){g.beginPath();g.moveTo(-.6,y);g.quadraticCurveTo(-2.2,y+.7,-3.8,y*.8);g.stroke()}g.fillStyle='#e88ad4';g.beginPath();g.moveTo(-.8,-3);g.quadraticCurveTo(4.4,-2.6,3.1,0);g.quadraticCurveTo(4.4,2.6,-.8,3);g.closePath();g.fill();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(1.4,-1,.7,.5,0,0,7);g.fill()},
  g=>{g.fillStyle='#ffd15a';g.beginPath();g.moveTo(3,0);g.lineTo(-1.6,-1.5);g.lineTo(-.8,0);g.lineTo(-1.6,1.5);g.fill();g.fillStyle='#d98a1c';g.beginPath();g.moveTo(-.8,0);g.lineTo(-3.1,-1.9);g.lineTo(-3.1,1.9);g.fill();g.fillStyle='#1c1206';g.beginPath();g.arc(1.3,-.2,.35,0,7);g.fill()},
  g=>{g.fillStyle='#b8453c';for(const s of[-1,1]){g.beginPath();g.ellipse(3,s*3,1.8,1.1,s*.5,0,7);g.fill();for(const x of[-2.4,-.6]){g.fillRect(x,s>0?3:-4.6,.7,1.6)}}g.fillStyle='#e0614f';g.beginPath();g.ellipse(0,0,3.7,3.4,0,0,7);g.fill();g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.arc(2.4,s*1.1,.7,0,7);g.fill()}g.fillStyle='#210a08';for(const s of[-1,1]){g.beginPath();g.arc(2.7,s*1.1,.35,0,7);g.fill()}},
  g=>{g.fillStyle='#6b56c9';g.beginPath();g.ellipse(0,0,3.4,2.6,0,0,7);g.fill();g.beginPath();g.moveTo(-2.4,0);g.lineTo(-4.6,-2);g.lineTo(-4.6,2);g.fill();g.strokeStyle='#9a88f0';g.lineWidth=.35;g.beginPath();g.moveTo(1,-2.3);g.quadraticCurveTo(3,-4.4,4.4,-2.4);g.stroke();g.fillStyle='#fff6a0';g.beginPath();g.arc(4.4,-2.2,.75,0,7);g.fill();g.fillStyle='#fff';g.beginPath();for(let i=0;i<4;i++){g.moveTo(3-i*.7,.7);g.lineTo(2.7-i*.7,1.8);g.lineTo(2.4-i*.7,.7)}g.fill();g.beginPath();g.arc(1.6,-.8,.7,0,7);g.fill();g.fillStyle='#120c2a';g.beginPath();g.arc(1.8,-.8,.35,0,7);g.fill()},
  g=>{g.strokeStyle='#7a2f6a';g.lineWidth=2;g.lineCap='round';for(let i=0;i<7;i++){const a=2+i*.38;g.beginPath();g.moveTo(Math.cos(a)*5,Math.sin(a)*5);g.quadraticCurveTo(Math.cos(a+.3)*9,Math.sin(a+.3)*9,Math.cos(a)*11,Math.sin(a)*11);g.stroke()}g.fillStyle='#b04a96';g.beginPath();g.ellipse(1,0,7.6,6.6,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.14)';for(const [x,y,r] of[[-2,-3,1.5],[-3,2,1.1],[0,4,1]]){g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#ffe07a';g.beginPath();g.ellipse(4,0,2.5,3,0,0,7);g.fill();g.fillStyle='#1c0a18';g.beginPath();g.ellipse(4.6,0,.8,2.3,0,0,7);g.fill()}
];
function sub(g){
  g.fillStyle='#e9a92c';g.beginPath();g.ellipse(0,0,3.7,2.3,0,0,7);g.fill();g.fillStyle='#ffd15a';g.beginPath();g.ellipse(.2,-.6,3,1.3,0,0,7);g.fill();
  g.fillStyle='#b87a14';g.fillRect(-1.2,-3.3,2,1.4);g.fillStyle='#8a939f';g.beginPath();g.ellipse(-4,0,.5,1.9,0,0,7);g.fill();
  g.fillStyle='#bff3ff';g.beginPath();g.arc(1.7,-.1,1.15,0,7);g.fill();g.strokeStyle='#8a5a0c';g.lineWidth=.35;g.stroke();
}
const def={
  name:'Survivant',alias:'Seul dans les abysses',ord:8,pal:'sea',hz:60,acc:'#8fe3ff',sc:['#0c2f45','#03101b'],
  /* q : nombre de créatures ; h : leur vie ; d : leurs dégâts */
  lv:{facile:{q:.75,h:.8,d:.65},moyen:{q:1,h:1,d:1},difficile:{q:1.2,h:1.15,d:1.25},expert:{q:1.45,h:1.35,d:1.5}},
  how:['Glissez pour vous déplacer : les armes tirent seules.','Ramassez les perles pour monter de niveau.'],
  rule:'Déplacez le sous-marin, les armes tirent seules : tenez le plus longtemps possible face à la horde.',
  rules:`<ul><li>Les créatures arrivent de partout, de plus en plus nombreuses. Leur contact vous coûte de la vie.</li><li>Une créature vaincue laisse une perle. Assez de perles, et vous choisissez une amélioration parmi trois : jusqu’à quatre armes, et autant de renforts que vous voulez.</li><li>Un gardien arrive toutes les 90 secondes. Il est lent mais coriace, et laisse un trésor.</li><li>Chaque créature rapporte des points, chaque seconde en ajoute un.</li></ul>
    <p>Posez le doigt n’importe où et glissez : le sous-marin suit la direction. Levez le doigt pour vous arrêter. Au clavier : flèches.</p>
    <p>D’un niveau à l’autre, les créatures sont plus nombreuses, plus solides et plus dangereuses.</p>`,
  vignette:`<defs><radialGradient id="v-survivant-f" cy=".45"><stop stop-color="#1f7f9c"/><stop offset="1" stop-color="#04182a"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-survivant-f)"/><circle cx="48" cy="50" r="28" fill="none" stroke="#8dffd6" stroke-opacity=".5" stroke-width="1.500"/><circle cx="48" cy="50" r="37" fill="none" stroke="#8dffd6" stroke-opacity=".22" stroke-width="1.500"/><g fill="#e88ad4"><path d="M14 22q10-12 20 0z"/><path d="M70 82q9-11 18 0z"/></g><path d="M17 23v7M22 23v9M27 23v8M31 23v5M73 83v6M79 83v8M84 83v6" stroke="#e88ad4" stroke-width="1.600" stroke-linecap="round"/><g fill="#7fd6e8"><path d="M78 26l-10 5 10 5 6-5zM86 31l6-5v10z"/><path d="M14 70l10 4-9 6-6-4zM8 75l-6-4v9z"/></g><g fill="#e0614f"><ellipse cx="80" cy="56" rx="8" ry="6.500"/><circle cx="71" cy="51" r="3"/><circle cx="71" cy="62" r="3"/></g><circle cx="76" cy="54" r="1.500" fill="#fff"/><circle cx="76" cy="59" r="1.500" fill="#fff"/><ellipse cx="48" cy="51" rx="15" ry="9.500" fill="#e9a92c"/><ellipse cx="49" cy="48.500" rx="12" ry="5.500" fill="#ffd15a"/><path d="M43 37h9v6h-9z" fill="#b87a14"/><ellipse cx="32" cy="51" rx="2" ry="7.500" fill="#a8b2be"/><circle cx="55" cy="50" r="5" fill="#bff3ff" stroke="#8a5a0c" stroke-width="1.500"/><circle cx="60" cy="24" r="2.400" fill="#fff"/><circle cx="36" cy="80" r="2.400" fill="#fff"/><circle cx="24" cy="50" r="1.800" fill="#fff"/>`,
  glyph:'<ellipse cx="24" cy="26" rx="11" ry="7" fill="#fff"/><path d="M20 14h7v5h-7z" fill="#fff"/><circle cx="29" cy="25.500" r="3" fill="#2a6f88"/><g fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" opacity=".7"><path d="M6 10l5 4M42 10l-5 4M6 42l5-4M42 42l-5-4"/></g>',
  init(st){Object.assign(st,{t:0,x:0,y:0,a:0,hp:100,mh:100,xp:0,lv:1,k:0,e:[],b:[],gm:[],w:{torp:1},cd:{torp:.4,harp:1,sonar:1.5,arc:1},iv:0,sp:0,boss:90,pick:null,pt:0,pend:0,ma:0})},
  enter(){stick=null;key={};fxs=[];flash=0},release(){stick=null;key={}},
  hud(S){const t=Math.floor(S.st.t);return{big:`${t/60|0}:${String(t%60).padStart(2,'0')}`,small:`Niveau ${S.st.lv} · ${S.st.k} vaincue${S.st.k>1?'s':''}`}},
  down(S,x,y,id){
    const st=S.st;if(st.pick){if(st.pt>.4){const i=Math.floor((y-46)/27);if(x>6&&x<94&&i>=0&&i<st.pick.length&&(y-46)%27<24.5)def.choose(S,i)}return}
    stick={id,x0:x,y0:y,x,y};
  },
  move(S,x,y,id){if(!stick||stick.id!==id)return;stick.x=x;stick.y=y;const dx=x-stick.x0,dy=y-stick.y0,d=Math.hypot(dx,dy);if(d>11){stick.x0=x-dx/d*11;stick.y0=y-dy/d*11}},
  up(S,x,y,id){if(stick&&stick.id===id)stick=null},
  key(S,k,on){if(S.st.pick){if(on&&'123'.includes(k)&&S.st.pick[k-1])def.choose(S,k-1);return}key[k]=on},
  choose(S,i){
    const st=S.st,k=st.pick[i];st.pick=null;
    if(k==='soin')st.hp=Math.min(st.mh,st.hp+40);else st.w[k]=lvl(st,k)+1;if(k==='coq'){st.mh+=25;st.hp=Math.min(st.mh,st.hp+25)}
    if(st.cd[k]===undefined)st.cd[k]=.2;A.notes([523,784],'triangle',.07,.2,.18);if(st.pend>0){st.pend--;def.offer(S)}
    st.iv=Math.max(st.iv,.6);A.save();
  },
  offer(S){
    const st=S.st,arms=Object.keys(UP).filter(k=>UP[k][3]&&lvl(st,k)).length,L=[];
    for(const k in UP)if(k!=='soin'&&lvl(st,k)<UP[k][1]&&(!UP[k][3]||lvl(st,k)||arms<4))L.push(k);
    const o=[];while(o.length<3&&L.length)o.push(L.splice(A.int(st,L.length),1)[0]);while(o.length<3&&!o.includes('soin'))o.push('soin');
    st.pick=o;st.pt=0;stick=null;A.notes([440,554,659,880],'triangle',.06,.25,.16);
  },
  hurt(S,q,d){
    const st=S.st;q.h-=d;q.f=.12;if(q.h>0||q.z)return;q.z=1;st.k++;const K=KIND[q.k];st.score+=K.x*10;
    if(q.k===5){for(let i=0;i<9;i++)st.gm.push([q.x+Math.cos(i*.7)*7,q.y+Math.sin(i*.7)*7,5]);A.shake(2);A.float(CX,40,'Gardien vaincu','#ffd27a',6.5);A.notes([392,523,659,784,1047],'triangle',.08,.35,.2)}
    else if(st.gm.length<140)st.gm.push([q.x,q.y,K.x]);else st.gm[A.int(st,140)][2]+=K.x;
    const X=q.x-st.x+CX,Y=q.y-st.y+CY;A.burst(X,Y,q.k===5?40:5,['#bdf3ff','#ffffff',['#7fd6e8','#e88ad4','#ffd15a','#e0614f','#9a88f0','#b04a96'][q.k]],q.k===5?50:18,{r:.6});
    if(A.clock-flash>.05){flash=A.clock;A.tone('sine',300+Math.random()*120,110,.08,.09)}
  },
  step(S,dt){
    const st=S.st,L=A.lv(S);if(st.pick){st.pt+=dt;return}
    const pw=1+.14*lvl(st,'pui'),ra=1-.09*lvl(st,'cad');st.t+=dt;st.score+=dt;if(st.iv>0)st.iv-=dt;st.hp=Math.min(st.mh,st.hp+lvl(st,'reg')*.45*dt);
    /* déplacement */
    let mx=0,my=0;if(stick){mx=(stick.x-stick.x0)/8;my=(stick.y-stick.y0)/8}
    if(key.ArrowLeft)mx--;if(key.ArrowRight)mx++;if(key.ArrowUp)my--;if(key.ArrowDown)my++;
    const m=Math.hypot(mx,my);if(m>.12){const q=Math.min(1,m)/m,v=23*(1+.1*lvl(st,'mot'));st.x+=mx*q*v*dt;st.y+=my*q*v*dt;st.a=Math.atan2(my,mx)}
    /* arrivées, juste hors de l'écran */
    const put=(k,h)=>{const a=A.rnd(st)*A.TAU,w=Math.min(75,A.x1-CX)+8,g=84,c=Math.cos(a),s=Math.sin(a),f=Math.min(w/Math.max(.01,Math.abs(c)),g/Math.max(.01,Math.abs(s)));st.e.push({k,x:st.x+c*f,y:st.y+s*f,h,m:h,f:0,o:0})};
    st.sp+=dt*(1.1+st.t/24)*L.q;
    while(st.sp>=1){st.sp--;if(st.e.length>=MAXE)continue;let s=0;for(const K of KIND)if(K.t<=st.t)s+=K.f;s*=A.rnd(st);let k=0;for(let i=0;i<5;i++)if(KIND[i].t<=st.t&&(s-=KIND[i].f)<=0){k=i;break}put(k,KIND[k].h*L.h*(1+st.t/130))}
    if(st.t>=st.boss){st.boss+=90;put(5,KIND[5].h*L.h*(1+st.t/160));A.float(CX,44,'Un gardien approche','#ff9f8a',6);A.tone('sawtooth',90,55,1,.22)}
    /* créatures */
    const E=st.e;
    for(let i=0;i<E.length;i++){
      const q=E[i],K=KIND[q.k];let dx=st.x-q.x,dy=st.y-q.y;const d=Math.hypot(dx,dy)||1;
      if(q.f>0)q.f-=dt;if(q.o>0)q.o-=dt;const v=K.v*(1+Math.min(.45,st.t/900));q.x+=dx/d*v*dt;q.y+=dy/d*v*dt;q.a=Math.atan2(dy,dx);
      if(d>150&&q.k!==5){const a=Math.atan2(dy,dx);q.x=st.x+Math.cos(a)*80;q.y=st.y+Math.sin(a)*92} /* distancée : elle revient de l'autre côté */
      for(let j=i+1;j<E.length;j++){const p=E[j],s=(K.r+KIND[p.k].r)*.8;dx=p.x-q.x;if(dx>s||dx<-s)continue;dy=p.y-q.y;if(dy>s||dy<-s)continue;const e=dx*dx+dy*dy;if(e>=s*s||!e)continue;const n=Math.sqrt(e),o=(s-n)*.25/n;p.x+=dx*o;p.y+=dy*o;q.x-=dx*o;q.y-=dy*o}
      if(d<K.r+2.4&&st.iv<=0){st.hp-=K.d*L.d;st.iv=.55;A.shake(1.2);A.burst(CX,CY,10,['#ff8a7a','#fff'],24);A.tone('sawtooth',170,70,.18,.2);if(st.hp<=0){st.hp=0;A.over(S);A.burst(CX,CY,50,['#ffd15a','#ff8a5c','#fff'],44,{m:1});A.tone('sine',160,30,1,.4);A.hiss(1500,80,.9,.3);return}}
    }
    const X=q=>q.x-st.x+CX,Y=q=>q.y-st.y+CY,near=(x,y,skip)=>{let b=null,m=70*70;for(const q of E){if(q.z||skip&&skip.includes(q))continue;const e=(q.x-x)**2+(q.y-y)**2;if(e<m){m=e;b=q}}return b};
    const due=(k,every)=>{if(!lvl(st,k))return false;st.cd[k]-=dt;if(st.cd[k]>0)return false;st.cd[k]=every*ra;return true};
    let n;
    if(due('torp',.95)){n=lvl(st,'torp');const q=near(st.x,st.y);if(q){const a=Math.atan2(q.y-st.y,q.x-st.x),c=1+(n>>1);for(let i=0;i<c;i++){const u=a+(i-(c-1)/2)*.2;st.b.push({k:0,x:st.x,y:st.y,vx:Math.cos(u)*62,vy:Math.sin(u)*62,l:1.3,d:(8+3.5*n)*pw,p:n>=5?2:1,i:[]})}A.tone('square',520,240,.05,.05)}else st.cd.torp=.1}
    if(due('harp',1.7)){n=lvl(st,'harp');for(let i=0;i<(n>=4?2:1);i++){const u=st.a+i*Math.PI;st.b.push({k:1,x:st.x,y:st.y,vx:Math.cos(u)*80,vy:Math.sin(u)*80,l:1.1,d:(16+7*n)*pw,p:99,i:[]})}A.hiss(2600,900,.12,.12)}
    if(due('sonar',2.7)){n=lvl(st,'sonar');const r=15+4*n;fxs.push({t:'o',r,l:0,m:.45});A.tone('sine',880,440,.35,.08);for(const q of E){const dx=q.x-st.x,dy=q.y-st.y,d=Math.hypot(dx,dy)||1;if(d<r+KIND[q.k].r){def.hurt(S,q,(8+5*n)*pw);const o=q.k===5?1:6;q.x+=dx/d*o;q.y+=dy/d*o}}}
    if(due('arc',1.6)){n=lvl(st,'arc');const done=[],pts=[[CX,CY]];let x=st.x,y=st.y;for(let i=0;i<=n;i++){const q=near(x,y,done);if(!q||(q.x-x)**2+(q.y-y)**2>(i?26*26:52*52))break;done.push(q);x=q.x;y=q.y;pts.push([X(q),Y(q)]);def.hurt(S,q,(13+6*n)*pw)}if(done.length){fxs.push({t:'z',p:pts,l:0,m:.2});A.hiss(4200,1200,.1,.14)}else st.cd.arc=.2}
    n=lvl(st,'mine');if(n){st.ma+=dt*2.6;const c=1+n,r=12+n*.8;for(let i=0;i<c;i++){const a=st.ma+i*A.TAU/c,x=st.x+Math.cos(a)*r,y=st.y+Math.sin(a)*r;for(const q of E)if(q.o<=0&&(q.x-x)**2+(q.y-y)**2<(KIND[q.k].r+1.9)**2){q.o=.4;def.hurt(S,q,(8+3.5*n)*pw)}}}
    /* tirs */
    for(const b of st.b){
      b.l-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      for(const q of E)if(!q.z&&b.p>0&&(q.x-b.x)**2+(q.y-b.y)**2<(KIND[q.k].r+(b.k?2:1.3))**2){if(!q.n)q.n=++st.k0||(st.k0=1);if(b.i.includes(q.n))continue;b.i.push(q.n);b.p--;def.hurt(S,q,b.d)}
    }
    st.b=st.b.filter(b=>b.l>0&&b.p>0);st.e=E.filter(q=>!q.z);
    /* perles */
    const mg=8*(1+.45*lvl(st,'aim'));let got=0;
    for(const p of st.gm){const dx=st.x-p[0],dy=st.y-p[1],d=Math.hypot(dx,dy)||1;if(d<mg){const v=Math.min(d,(50+40*(1-d/mg))*dt);p[0]+=dx/d*v;p[1]+=dy/d*v}if(d<3){got+=p[2];p[2]=0}}
    if(got){st.gm=st.gm.filter(p=>p[2]);st.xp+=got;A.tone('sine',740+Math.random()*160,1180,.05,.05);let up=0;while(st.xp>=need(st.lv)){st.xp-=need(st.lv);st.lv++;up++}if(up){st.pend+=up-1;def.offer(S)}}
    for(const f of fxs)f.l+=dt;fxs=fxs.filter(f=>f.l<f.m);
  },
  draw(S,g){
    const st=S.st,w=A.x1-A.x0,h=A.y1-A.y0,X=x=>x-st.x+CX,Y=y=>y-st.y+CY,hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.55;return v-Math.floor(v)};
    A.layer('mer',q=>{q.fillStyle='#04141f';q.fillRect(A.x0,A.y0,w,h);q.fillStyle=A.rad(CX,CY,100,['#1b6480','#0c3a52','#04141f'],q);q.fillRect(A.x0,A.y0,w,h)});
    /* fond marin, sur deux plans */
    for(const [c,p,s] of[[24,.55,0],[19,1,9]]){const ox=st.x*p,oy=st.y*p;for(let i=Math.floor((ox-CX+A.x0)/c);i<=(ox-CX+A.x1)/c+1;i++)for(let j=Math.floor((oy-CY+A.y0)/c);j<=(oy-CY+A.y1)/c+1;j++){
      const a=hash(i+s,j),b=hash(j,i+s+5);if(a<.45)continue;const x=(i+b*.8)*c-ox+CX,y=(j+a*.8)*c-oy+CY;
      if(p<1){g.fillStyle='rgba(140,215,240,.07)';A.disc(x,y,1+b*2.6);g.fill()}
      else if(a>.78){g.strokeStyle='rgba(70,190,150,.3)';g.lineWidth=.7;g.lineCap='round';g.beginPath();for(const k of[-1,0,1]){g.moveTo(x+k,y);g.quadraticCurveTo(x+k*2+Math.sin(A.clock+i+k)*.8,y-3,x+k*2.4+Math.sin(A.clock*1.3+i)*1.2,y-5-b*2)}g.stroke()}
      else{g.fillStyle='rgba(2,14,24,.35)';g.beginPath();g.ellipse(x,y,2+b*3,1.3+b*1.6,b,0,7);g.fill()}
    }}
    for(const p of st.gm){const x=X(p[0]),y=Y(p[1]);if(x<A.x0-3||x>A.x1+3||y<A.y0-3||y>A.y1+3)continue;const s=p[2]>=5?1.5:p[2]>1?1.15:.85;A.stamp(A.spr('perle'+(p[2]>=5),3,q=>{q.fillStyle=A.rad(0,0,2.8,[p[2]>=5?'rgba(255,220,120,.7)':'rgba(150,240,255,.6)','rgba(0,0,0,0)'],q);q.fillRect(-3,-3,6,6);q.fillStyle=p[2]>=5?'#ffe08a':'#e2fbff';A.disc(0,0,1,q);q.fill()}),x,y,s)}
    for(const q of st.e){
      const x=X(q.x),y=Y(q.y);if(x<A.x0-12||x>A.x1+12||y<A.y0-12||y>A.y1+12)continue;const r=q.k===5?13:6,back=Math.cos(q.a||0)<0,id='b'+q.k+(q.f>0?'f':'')+(back?'g':'');
      A.stamp(A.spr(id,r,c=>{if(back)c.scale(1,-1);BEAST[q.k](c);if(q.f>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.75)';c.fillRect(-r,-r,r*2,r*2)}}),x,y,1,(q.a||0)+Math.sin(A.clock*7+q.m+q.k)*.1);
      if(q.k===5){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x-9,y-13,18,1.6);g.fillStyle='#ff8a7a';g.fillRect(x-9,y-13,18*A.clamp(q.h/q.m,0,1),1.6)}
    }
    for(const b of st.b){const x=X(b.x),y=Y(b.y),a=Math.atan2(b.vy,b.vx);g.save();g.translate(x,y);g.rotate(a);if(b.k){g.strokeStyle='#e4eeff';g.lineWidth=.9;g.beginPath();g.moveTo(-6,0);g.lineTo(3,0);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(5,0);g.lineTo(1.6,-1.7);g.lineTo(1.6,1.7);g.fill()}else{g.fillStyle='rgba(255,170,90,.4)';g.beginPath();g.moveTo(-5,0);g.lineTo(0,-.9);g.lineTo(0,.9);g.fill();g.fillStyle='#ffdf9a';g.beginPath();g.ellipse(0,0,1.7,.85,0,0,7);g.fill()}g.restore()}
    const n=lvl(st,'mine');if(n){const c=1+n,r=12+n*.8;for(let i=0;i<c;i++){const a=st.ma+i*A.TAU/c;A.stamp(A.spr('sat',3.6,q=>{q.fillStyle=A.rad(0,0,3.6,['rgba(120,215,255,.7)','rgba(0,0,0,0)'],q);q.fillRect(-4,-4,8,8);q.fillStyle='#d6f5ff';A.disc(0,0,1.4,q);q.fill()}),CX+Math.cos(a)*r,CY+Math.sin(a)*r)}}
    for(const f of fxs){const k=f.l/f.m;if(f.t==='o'){g.strokeStyle=`rgba(141,255,214,${(1-k)*.9})`;g.lineWidth=2.2*(1-k)+.3;A.disc(CX,CY,f.r*k);g.stroke()}else{g.strokeStyle=`rgba(255,240,140,${1-k})`;g.lineWidth=.9;g.lineJoin='round';g.beginPath();f.p.forEach(([x,y],i)=>{if(!i)return g.moveTo(x,y);const [a,b]=f.p[i-1];for(let s=1;s<4;s++)g.lineTo(a+(x-a)*s/4+(Math.random()-.5)*3,b+(y-b)*s/4+(Math.random()-.5)*3);g.lineTo(x,y)});g.stroke()}}
    if(!st.over){
      const back=Math.cos(st.a)<0;g.globalAlpha=st.iv>0&&(A.clock*12&1)?.5:1;A.stamp(A.spr('sub'+back,6,q=>{if(back)q.scale(1,-1);sub(q)}),CX,CY,1,st.a);g.globalAlpha=1;
      g.fillStyle='rgba(0,0,0,.45)';A.rr(CX-6,CY+5,12,1.5,.7);g.fill();g.fillStyle=st.hp<st.mh*.3?'#ff7a6a':'#7ff0a4';A.rr(CX-6,CY+5,Math.max(.1,12*st.hp/st.mh),1.5,.7);g.fill();
    }
    /* expérience */
    g.fillStyle='rgba(0,0,0,.4)';g.fillRect(A.x0,A.y1-2,w,2);g.fillStyle='#8fe3ff';g.fillRect(A.x0,A.y1-2,w*Math.min(1,st.xp/need(st.lv)),2);
    if(stick&&!st.pick){g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=.5;A.disc(stick.x0,stick.y0,9);g.stroke();g.fillStyle='rgba(255,255,255,.3)';A.disc(stick.x,stick.y,3.6);g.fill()}
    if(st.pick){
      g.fillStyle='rgba(2,12,20,.72)';g.fillRect(A.x0,A.y0,w,h);A.text(`Niveau ${st.lv}`,50,33,8,'#fff','center');A.text('Choisissez une amélioration',50,40,4.4,'#bfe3f2','center',500);
      st.pick.forEach((k,i)=>{const y=46+i*27,u=UP[k],n=lvl(st,k);g.fillStyle=u[3]?'#17465e':'#233a5c';A.rr(6,y,88,24.5,4);g.fill();g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=.4;g.stroke();
        g.save();g.translate(18,y+12.2);ART[k](g);g.restore();A.text(u[0],30,y+10.5,5.6,'#fff');A.text(u[2],30,y+17.3,3.5,'#cfe4f0','left',500);A.text(k==='soin'?'':n?`Niv. ${n+1}`:u[3]?'Arme':'Nouveau',91,y+10.3,3.7,'#ffd27a','right',500)});
    }
  },
  endText(S){const t=Math.floor(S.st.t);return `${t/60|0} min ${String(t%60).padStart(2,'0')} s, ${S.st.k} créature${S.st.k>1?'s':''} vaincue${S.st.k>1?'s':''}, niveau ${S.st.lv}.`}
};
const A=ARC('survivant',def);
})();
