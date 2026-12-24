/* Casse-tête : Bulles (arcade). On tire une bulle de couleur vers la grappe ; trois semblables qui se touchent éclatent, et ce qu'elles tenaient tombe.
   Rangs en quinconce : le rang r est décalé d'une demi-bulle si (r + st.par) est impair ; il a alors 9 cases au lieu de 10.
   Couleurs 1 à 6, 9 pour la bulle joker. */
(()=>{
const D=9.6,R=D/2,X0=2,Y0=19,RH=8.32,LAST=12,SX=50,SY=137,V=150; /* LAST : premier rang interdit */
const COL=[null,['#ff8f8a','#e23b46','#8c1226'],['#9ad0ff','#2f86e6','#123f8f'],['#ffe89a','#efb423','#96610a'],['#b9f2a6','#45b355','#14602d'],['#e3bcff','#9a55dd','#4b1f8a'],['#ffd0a8','#ee7a2e','#8c3a08']];
let aim=null,push=0,drops=[],pops=[];
const w=(st,r)=>(r+st.par)&1?9:10;
const cx=(st,r,c)=>X0+R+c*D+((r+st.par)&1?R:0),cy=r=>Y0+R+r*RH;
const at=(st,r,c)=>r>=0&&r<st.r.length&&c>=0&&c<w(st,r)?st.r[r][c]||0:0;
function near(st,r,c){const o=(r+st.par)&1;return[[r,c-1],[r,c+1],[r-1,c-1+o],[r-1,c+o],[r+1,c-1+o],[r+1,c+o]].filter(([a,b])=>a>=0&&b>=0&&b<w(st,a))}
function colors(st){const s=new Set();for(const r of st.r)for(const v of r)if(v)s.add(v);return[...s].sort()}
function group(st,r,c,k){const q=[[r,c]],seen=new Set([r*20+c]);for(let i=0;i<q.length;i++)for(const [a,b] of near(st,q[i][0],q[i][1]))if(at(st,a,b)===k&&!seen.has(a*20+b)){seen.add(a*20+b);q.push([a,b])}return q}

function symbol(g,k,r){ /* un signe par couleur, pour s'en passer */
  g.fillStyle='rgba(255,255,255,.82)';g.strokeStyle='rgba(255,255,255,.82)';g.lineWidth=r*.17;g.lineCap='round';const s=r*.34;g.beginPath();
  if(k===1){g.arc(0,0,s*.85,0,7);g.fill()}else if(k===2){g.moveTo(0,-s*1.1);g.lineTo(s,s*.75);g.lineTo(-s,s*.75);g.fill()}else if(k===3){g.rect(-s*.8,-s*.8,s*1.6,s*1.6);g.fill()}
  else if(k===4){g.arc(0,0,s*.9,0,7);g.stroke()}else if(k===5){g.moveTo(-s,0);g.lineTo(s,0);g.moveTo(0,-s);g.lineTo(0,s);g.stroke()}else{g.moveTo(0,-s*1.2);g.lineTo(s*.95,0);g.lineTo(0,s*1.2);g.lineTo(-s*.95,0);g.fill()}
}
const def={
  name:'Bulles',alias:'Viser, grouper, faire tomber',ord:11,pal:'sea',daily:true,calm:true,hz:120,acc:'#ffe08a',sc:['#174a63','#06151f'],hy:110,
  /* c : couleurs ; m : tirs sans éclatement avant qu'un rang s'ajoute ; r : rangs au départ */
  lv:{facile:{c:4,m:7,r:5},moyen:{c:5,m:6,r:6},difficile:{c:6,m:5,r:6},expert:{c:6,m:4,r:7}},
  how:['Visez avec le doigt, relâchez pour tirer.','Trois bulles semblables éclatent.'],
  rule:'Tirez les bulles vers la grappe : trois semblables éclatent, et tout ce qu’elles tenaient tombe.',
  rules:`<ul><li>Une bulle tirée se colle à la grappe. Si elle forme un groupe d’au moins trois bulles de la même couleur, le groupe éclate : 10 points par bulle.</li><li>Les bulles qui ne tiennent plus au plafond tombent, et rapportent 20 points chacune, davantage quand elles sont nombreuses.</li><li>Quelques tirs sans éclatement, et un rang entier s’ajoute en haut : les points sous le canon montrent ce qu’il vous reste. Avec le temps, ce nombre diminue.</li><li>Faire tomber huit bulles d’un coup donne une bulle joker, qui prend la couleur du plus grand groupe touché. Tout vider rapporte 500 points.</li><li>La partie s’arrête quand la grappe atteint la ligne du bas.</li></ul>
    <p>Posez le doigt et visez : les pointillés montrent la trajectoire, rebonds compris. Relâchez pour tirer. Touchez le canon ou le bouton Échanger pour prendre la bulle suivante.</p>
    <p>De quatre couleurs en Facile à six en Difficile et en Expert. Chaque couleur porte son signe.</p>`,
  vignette:`<defs><linearGradient id="v-bulles-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1f6f90"/><stop offset="1" stop-color="#08222f"/></linearGradient><radialGradient id="v-bulles-r" cx=".35" cy=".3" r=".8"><stop stop-color="#ff9f9a"/><stop offset=".5" stop-color="#e23b46"/><stop offset="1" stop-color="#8c1226"/></radialGradient><radialGradient id="v-bulles-b" cx=".35" cy=".3" r=".8"><stop stop-color="#aad8ff"/><stop offset=".5" stop-color="#2f86e6"/><stop offset="1" stop-color="#123f8f"/></radialGradient><radialGradient id="v-bulles-j" cx=".35" cy=".3" r=".8"><stop stop-color="#fff0b0"/><stop offset=".5" stop-color="#efb423"/><stop offset="1" stop-color="#96610a"/></radialGradient><radialGradient id="v-bulles-v" cx=".35" cy=".3" r=".8"><stop stop-color="#c6f6b4"/><stop offset=".5" stop-color="#45b355"/><stop offset="1" stop-color="#14602d"/></radialGradient></defs><rect width="96" height="96" fill="url(#v-bulles-f)"/><g><g fill="url(#v-bulles-r)"><circle cx="12" cy="12" r="10"/><circle cx="32" cy="12" r="10"/><circle cx="22" cy="29" r="10"/><circle cx="82" cy="29" r="10"/></g><g fill="url(#v-bulles-b)"><circle cx="52" cy="12" r="10"/><circle cx="42" cy="29" r="10"/><circle cx="12" cy="46" r="10"/></g><g fill="url(#v-bulles-j)"><circle cx="72" cy="12" r="10"/><circle cx="92" cy="12" r="10"/><circle cx="62" cy="29" r="10"/><circle cx="72" cy="46" r="10"/></g><circle cx="32" cy="46" r="10" fill="url(#v-bulles-v)"/><circle cx="2" cy="29" r="10" fill="url(#v-bulles-v)"/></g><path d="M48 80 57 60" stroke="#fff" stroke-width="2.500" stroke-dasharray=".1 6" stroke-linecap="round"/><path d="M30 96a18 18 0 0 1 36 0z" fill="#d6e6ee"/><circle cx="48" cy="84" r="10" fill="url(#v-bulles-j)"/><g fill="#fff" opacity=".7"><circle cx="8" cy="8" r="2.500"/><circle cx="28" cy="8" r="2.500"/><circle cx="48" cy="8" r="2.500"/><circle cx="68" cy="8" r="2.500"/><circle cx="58" cy="25" r="2.500"/><circle cx="38" cy="25" r="2.500"/><circle cx="68" cy="42" r="2.500"/><circle cx="44" cy="80" r="2.500"/></g>`,
  glyph:'<g fill="#fff"><circle cx="13" cy="12" r="6"/><circle cx="26" cy="12" r="6" opacity=".7"/><circle cx="39" cy="12" r="6"/><circle cx="19.500" cy="23" r="6" opacity=".7"/><circle cx="24" cy="41" r="5"/></g><path d="M27 33l5-9" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-dasharray=".1 5"/>',
  init(st,L){Object.assign(st,{par:0,r:[],s:st.s,shot:null,ms:0,n:0,pop:0,fell:0,jk:0});for(let i=0;i<L.r;i++)st.r.unshift(def.mk(st,L));def.trim(st);st.cur=def.pick(st);st.next=def.pick(st)},
  /* un rang : de petites suites d'une même couleur ; dix valeurs, la dixième est ignorée sur un rang décalé */
  mk(st,L){const o=[];let k=1+A.int(st,L.c);for(let i=0;i<10;i++){if(A.rnd(st)<.55)k=1+A.int(st,L.c);o.push(k)}return o},
  pick(st){const c=colors(st);return c.length?c[A.int(st,c.length)]:1},
  max:(st,L)=>Math.max(2,L.m-Math.floor(st.n/45)),
  enter(){aim=null;push=0;drops=[];pops=[]},
  hud:S=>({small:'Suivante'}),
  idle:S=>!S.st.shot&&push<=0&&!drops.length&&!pops.length,
  tools:()=>A.tb('swap','bul-sw','Échanger'),
  setup(ct,a){a.tb=ct.gb;ct.sprite('<symbol id="bul-sw" viewBox="0 0 24 24"><path d="M4 8.500h14M14 4.500l4 4-4 4M20 15.500H6M10 11.500l-4 4 4 4"/></symbol>')},
  act(S,x){if(x==='swap')def.swap(S)},
  swap(S){const st=S.st;if(st.shot||st.over)return;[st.cur,st.next]=[st.next,st.cur];A.tone('sine',520,700,.07,.12);A.save()},
  dir(x,y){const dy=y-SY;if(dy>-4)return null;const a=Math.max(-Math.PI+.17,Math.min(-.17,Math.atan2(dy,x-SX)));return[Math.cos(a),Math.sin(a)]},
  down(S,x,y){aim={x,y,t:Math.hypot(x-SX,y-SY)<9}},move(S,x,y){if(aim){aim.x=x;aim.y=y;if(Math.hypot(x-SX,y-SY)>10)aim.t=false}},
  up(S,x,y,id,cancel){
    if(!aim)return;const a=aim,st=S.st;aim=null;if(cancel||st.shot||push>0)return;if(a.t)return def.swap(S);const d=def.dir(a.x,a.y);if(!d)return;
    st.shot={x:SX,y:SY,vx:d[0]*V,vy:d[1]*V,k:st.cur};st.cur=st.next;st.next=st.jk?9:def.pick(st);if(st.jk)st.jk--;st.n++;A.tone('sine',260,620,.09,.16);
  },
  key(S,k,on){
    if(!on||S.st.shot)return;if(!aim)aim={x:SX+1,y:SY-60,t:false};
    if(k==='ArrowLeft'||k==='ArrowRight'){const a=Math.atan2(aim.y-SY,aim.x-SX)+(k==='ArrowLeft'?-.05:.05);aim={x:SX+Math.cos(a)*60,y:SY+Math.sin(a)*60,t:false}}else if(k===' '||k==='ArrowUp')def.up(S,0,0,0,false);else if(k==='ArrowDown'){aim=null;def.swap(S)}
  },
  /* avance une bulle ; renvoie vrai si elle touche */
  fly(st,b,dt){
    b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<X0+R){b.x=X0+R;b.vx=Math.abs(b.vx)}else if(b.x>98-R){b.x=98-R;b.vx=-Math.abs(b.vx)}if(b.y<=Y0+R)return true;
    const r0=Math.max(0,Math.floor((b.y-Y0-R)/RH)-1),m=(D*.86)**2;
    for(let r=r0;r<Math.min(st.r.length,r0+4);r++)for(let c=0;c<w(st,r);c++)if(st.r[r][c]&&(cx(st,r,c)-b.x)**2+(cy(r)-b.y)**2<m)return true;
    return false;
  },
  /* case libre la plus proche d'un point */
  spot(st,x,y){let b=null,m=1e9;for(let r=0;r<=st.r.length;r++)for(let c=0;c<w(st,r);c++){if(at(st,r,c))continue;if(r&&!near(st,r,c).some(([a,d])=>at(st,a,d)))continue;const e=(cx(st,r,c)-x)**2+(cy(r)-y)**2;if(e<m){m=e;b=[r,c]}}return b},
  step(S,dt){const st=S.st;def.anim(dt);if(st.shot&&def.fly(st,st.shot,dt))def.stick(S)},
  after(S,dt){def.anim(dt)},
  anim(dt){
    if(push>0)push=Math.max(0,push-dt*4);
    for(const d of drops){d.vy+=230*dt;d.x+=d.vx*dt;d.y+=d.vy*dt}if(drops.some(d=>d.y>A.y1+8))drops=drops.filter(d=>d.y<=A.y1+8);
    for(const p of pops){p.t-=dt;if(p.t<=0&&!p.z){p.z=1;A.burst(p.x,p.y,7,[COL[p.k][0],COL[p.k][1],'#fff'],26,{r:.8});A.ring(p.x,p.y,R*1.4,COL[p.k][0],.3);A.tone('sine',480+p.i*55,900+p.i*55,.07,.1)}}pops=pops.filter(p=>!p.z);
  },
  stick(S){
    const st=S.st,b=st.shot,L=A.lv(S);st.shot=null;const p=def.spot(st,b.x,b.y);if(!p)return;const [r,c]=p;while(st.r.length<=r)st.r.push(new Array(10).fill(0));
    let k=b.k;if(k===9){let m=0;k=0;for(const [a,d] of near(st,r,c)){const v=at(st,a,d);if(v){const n=group(st,a,d,v).length;if(n>m){m=n;k=v}}}if(!k)k=def.pick(st)}
    st.r[r][c]=k;const G=group(st,r,c,k);let hit=0;
    if(G.length>=3){
      hit=1;G.forEach(([a,d],i)=>{st.r[a][d]=0;pops.push({x:cx(st,a,d),y:cy(a),k,t:i*.028,i})});st.pop+=G.length;let pts=G.length*10;
      /* tout ce qui n'est plus relié au plafond tombe */
      const ok=new Set(),q=[];for(let i=0;i<w(st,0);i++)if(at(st,0,i)){ok.add(i);q.push([0,i])}for(let i=0;i<q.length;i++)for(const [a,d] of near(st,q[i][0],q[i][1]))if(at(st,a,d)&&!ok.has(a*20+d)){ok.add(a*20+d);q.push([a,d])}
      let f=0;for(let a=0;a<st.r.length;a++)for(let d=0;d<w(st,a);d++)if(st.r[a][d]&&!ok.has(a*20+d)){drops.push({x:cx(st,a,d),y:cy(a),vx:(Math.random()-.5)*22,vy:-Math.random()*20,k:st.r[a][d]});st.r[a][d]=0;f++}
      if(f){st.fell+=f;pts+=f*20+Math.max(0,f-4)*10;A.notes([392,523,659,784].slice(0,1+Math.min(3,f>>1)),'triangle',.07,.25,.16);if(f>=8){st.jk++;A.float(50,84,'Bulle joker !','#ffe08a',7)}}
      st.score+=pts;A.float(b.x,b.y,'+'+A.nf(pts),f?'#ffe08a':'#fff',f?7:5);
    }else A.tone('triangle',220,170,.07,.16);
    def.trim(st);
    if(!st.r.length){st.score+=500;A.float(50,60,'Tout vidé, + 500','#fff',7.5);A.notes([523,659,784,1047,1319],'triangle',.08,.35,.2);st.ms=0;for(let i=0;i<L.r;i++)st.r.unshift(def.mk(st,L));push=1}
    else if(hit)st.ms=0;else if(++st.ms>=def.max(st,L)){st.ms=0;st.par^=1;st.r.unshift(def.mk(st,L));push=1;A.hiss(300,120,.25,.25)}
    /* les couleurs disparues ne sont plus proposées */
    def.trim(st);const C=colors(st);if(st.cur!==9&&!C.includes(st.cur))st.cur=def.pick(st);if(st.next!==9&&!C.includes(st.next))st.next=def.pick(st);
    if(st.r.length>LAST){A.over(S);A.shake(2);A.tone('sawtooth',200,45,.8,.2)}A.save();
  },
  trim(st){st.r.forEach((q,r)=>{if(w(st,r)===9)q[9]=0});while(st.r.length&&!st.r[st.r.length-1].some(v=>v))st.r.pop()},
  ball(k,x,y,z){
    A.stamp(A.spr('b'+k,R,q=>{if(k===9){const h=['#ff6b6b','#ffc34a','#5fd07a','#4aa8ff','#b176f0'];h.forEach((c,i)=>{q.fillStyle=c;q.beginPath();q.moveTo(0,0);q.arc(0,0,R*.95,i*A.TAU/5-.3,(i+1)*A.TAU/5-.28);q.fill()});q.fillStyle='#fff';A.disc(0,0,R*.36,q);q.fill()}
      else{q.fillStyle=A.rad(-R*.3,-R*.35,R*1.35,COL[k],q);A.disc(0,0,R*.95,q);q.fill();symbol(q,k,R)}
      q.fillStyle='rgba(255,255,255,.55)';q.beginPath();q.ellipse(-R*.35,-R*.52,R*.27,R*.15,-.6,0,7);q.fill()}),x,y,z||1);
  },
  draw(S,g){
    const st=S.st,L=A.lv(S),bot=cy(LAST-1)+R+.6;
    A.layer('fond',q=>{
      q.fillStyle=A.lin(0,A.y0,0,A.y1,['#1c6a8a','#0f3b50','#071a25'],q);q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);q.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<26;i++){A.disc((i*37)%100,(i*53)%160,.8+(i%5)*.7,q);q.fill()}
      q.fillStyle='rgba(0,0,0,.2)';q.fillRect(X0-.6,Y0-.6,97.2,bot-Y0);q.fillStyle='rgba(220,240,250,.7)';q.fillRect(X0-.6,Y0-1.4,97.2,1);
      q.strokeStyle='rgba(255,140,140,.5)';q.lineWidth=.5;q.setLineDash([1.8,1.8]);q.beginPath();q.moveTo(X0,bot);q.lineTo(98,bot);q.stroke();q.setLineDash([]);
    });
    const sl=push*push*RH;g.save();g.beginPath();g.rect(A.x0,Y0-.4,A.x1-A.x0,A.y1);g.clip();
    for(let r=0;r<st.r.length;r++)for(let c=0;c<w(st,r);c++)if(st.r[r][c])def.ball(st.r[r][c],cx(st,r,c),cy(r)-sl);g.restore();
    for(const p of pops)def.ball(p.k,p.x,p.y,1.06);for(const d of drops)def.ball(d.k,d.x,d.y);
    if(aim&&!aim.t&&!st.shot&&push<=0){const d=def.dir(aim.x,aim.y);if(d){const b={x:SX,y:SY,vx:d[0],vy:d[1]};let hit=false;for(let i=1;i<420&&!hit;i++){hit=def.fly(st,b,.7);if(!hit&&i%5===0&&i>8){g.fillStyle='rgba(255,255,255,.65)';A.disc(b.x,b.y,.65);g.fill()}}
      if(hit){const p=def.spot(st,b.x,b.y);if(p){g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=.5;A.disc(cx(st,p[0],p[1]),cy(p[0]),R*.86);g.stroke()}}}}
    /* canon */
    const t=aim&&!aim.t&&def.dir(aim.x,aim.y)||[0,-1];g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(SX,SY+8,15,2.4,0,0,7);g.fill();g.save();g.translate(SX,SY);g.rotate(Math.atan2(t[1],t[0])+Math.PI/2);g.fillStyle='#8fb0c0';g.beginPath();g.moveTo(-6.4,1);g.lineTo(-5.2,-9.5);g.lineTo(5.2,-9.5);g.lineTo(6.4,1);g.fill();g.restore();
    g.fillStyle=A.lin(0,SY-7,0,SY+9,['#e9f3f8','#7f9dab']);A.disc(SX,SY,7.6);g.fill();g.fillStyle='#17313d';A.disc(SX,SY,5.7);g.fill();if(!st.shot||st.cur)def.ball(st.cur,SX,SY);
    if(st.shot)def.ball(st.shot.k,st.shot.x,st.shot.y);
    def.ball(st.next,91.5,A.y0+6,.72);
    const m=def.max(st,L);for(let i=0;i<m;i++){g.fillStyle=i<m-st.ms?'#ffe08a':'rgba(255,255,255,.2)';A.disc(SX+(i-(m-1)/2)*3.4,SY+11,1);g.fill()}
  },
  endText:S=>`${S.st.pop} bulle${S.st.pop>1?'s':''} éclatée${S.st.pop>1?'s':''}, ${S.st.fell} tombée${S.st.fell>1?'s':''}, en ${S.st.n} tir${S.st.n>1?'s':''}.`
};
const A=ARC('bulles',def);
})();
