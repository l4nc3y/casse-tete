/* Casse-tête : Rebonds (arcade). Une salve de billes par tour ; les briques numérotées perdent un point par choc et descendent d'un rang.
   Grille de 7 colonnes ; brique = [colonne, rang, type, reste, départ] ; types : 0 brique, 1 bille en plus, 2 rayon couché, 3 rayon debout. */
(()=>{
const N=7,C=14,X0=1,Y0=18,ROWS=8,FY=142,BR=1.65,V=118,GAP=.6; /* case, origine, rangs, sol, rayon et vitesse d'une bille */
let aim=null,hit={},ray=[],slide=0,wait=0,said=0;
const px=c=>X0+c*C,py=r=>Y0+r*C;
const hue=(n,t)=>205-165*Math.min(1,n/Math.max(8,t*1.6));
/* direction de tir vers un point ; null si trop bas */
function dir(st,x,y){const dx=x-st.x,dy=y-(FY-BR);if(dy>-3)return null;let a=Math.atan2(dy,dx);a=Math.max(-Math.PI+.14,Math.min(-.14,a));return[Math.cos(a),Math.sin(a)]}
/* choc d'une bille avec la brique la plus proche : renvoie son rang dans st.c et repousse la bille */
function bounce(st,b){
  let k=-1,m=BR*BR,nx=0,ny=0;
  for(let i=0;i<st.c.length;i++){
    /* briques presque jointives pour le calcul : pas de rebond de travers sur un joint */
    const q=st.c[i];if(q[2])continue;const x=px(q[0])+.05,y=py(q[1])+.05,w=C-.1,u=Math.max(x,Math.min(x+w,b.x)),v=Math.max(y,Math.min(y+w,b.y)),dx=b.x-u,dy=b.y-v,d=dx*dx+dy*dy;
    if(d<m){m=d;k=i;nx=dx;ny=dy}
  }
  if(k<0)return -1;
  const d=Math.sqrt(m);
  if(d<1e-6){b.x-=b.vx*.012;b.y-=b.vy*.012;b.vy=-b.vy;return k} /* centre entré dans la brique : demi-tour */
  nx/=d;ny/=d;b.x+=nx*(BR-d);b.y+=ny*(BR-d);const s=b.vx*nx+b.vy*ny;if(s<0){b.vx-=2*s*nx;b.vy-=2*s*ny}
  return k;
}
const def={
  name:'Rebonds',alias:'Salves contre briques',ord:9,pal:'brick',daily:true,calm:true,hz:120,acc:'#ffd27a',sc:['#251a3a','#0b0814'],hy:112,
  /* p : part de cases occupées ; d : chance d'une brique double ; b : billes au départ */
  lv:{facile:{p:.4,d:.08,b:5},moyen:{p:.5,d:.16,b:3},difficile:{p:.58,d:.26,b:2},expert:{p:.66,d:.36,b:1}},
  how:['Visez avec le doigt, relâchez pour tirer.','Ramassez les billes pour grossir la salve.'],
  rule:'Visez et lancez une salve de billes : chaque choc use une brique, et le mur descend à chaque tour.',
  rules:`<ul><li>Le nombre d’une brique est le nombre de chocs qu’il lui faut pour casser. Chaque choc vaut un point.</li><li>Après chaque salve, le mur descend d’un rang. La partie s’arrête quand une brique atteint la ligne du bas.</li><li>Les anneaux donnent une bille de plus. Les éclairs frappent toute une ligne ou toute une colonne, à chaque passage ; ils disparaissent à la fin du tour.</li><li>Vider tout l’écran rapporte dix points par salve jouée.</li></ul>
    <p>Posez le doigt et visez : les pointillés montrent le trajet jusqu’après le premier rebond. Relâchez pour tirer, ou redescendez sous la ligne pour renoncer. Le bouton Rappeler fait rentrer les billes, le bouton Vitesse accélère.</p>
    <p>D’un niveau à l’autre, le mur est plus dense, les briques doubles plus fréquentes et la salve de départ plus petite.</p>`,
  vignette:`<defs><linearGradient id="v-rebonds-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3a2560"/><stop offset="1" stop-color="#120b22"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-rebonds-f)"/><g stroke="#fff" stroke-opacity=".18"><rect x="6" y="8" width="19" height="19" rx="4" fill="#3f8fe8"/><rect x="28" y="8" width="19" height="19" rx="4" fill="#2fb9a8"/><rect x="71" y="8" width="19" height="19" rx="4" fill="#e85a6a"/><rect x="6" y="30" width="19" height="19" rx="4" fill="#e89a3c"/><rect x="50" y="30" width="19" height="19" rx="4" fill="#3f8fe8"/><rect x="71" y="30" width="19" height="19" rx="4" fill="#e89a3c"/></g><circle cx="59.500" cy="17.500" r="5" fill="none" stroke="#fff" stroke-width="2.400"/><circle cx="59.500" cy="17.500" r="1.800" fill="#fff"/><path d="M48 86 88 58 44 28" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.600" stroke-dasharray="1 5" stroke-linecap="round"/><g fill="#fff"><circle cx="48" cy="86" r="5"/><circle cx="61" cy="77" r="4"/><circle cx="74" cy="68" r="4"/><circle cx="82" cy="54" r="4"/><circle cx="67" cy="44" r="4" opacity=".9"/></g><path d="M12 13v9M15 13v9" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><path d="M76 37h8l-5 8" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`,
  glyph:'<g fill="#fff"><rect x="6" y="6" width="10" height="10" rx="2.500"/><rect x="19" y="6" width="10" height="10" rx="2.500" opacity=".7"/><rect x="32" y="6" width="10" height="10" rx="2.500"/><circle cx="14" cy="41" r="4"/></g><path d="M17 37 38 27 26 20" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray=".1 5.500"/>',
  init(st,L){Object.assign(st,{c:[],b:[],n:L.b,x:50,nx:-1,go:0,vx:0,vy:0,cl:0,tu:0,ft:0,fast:0,add:0});for(let i=0;i<3;i++)def.row(st,L)},
  enter(S){aim=null;hit={};ray=[];slide=0;wait=0},
  /* un tour : tout descend, un rang entre par le haut */
  row(st,L){
    st.tu++;for(const q of st.c)q[1]++;const cs=[];for(let i=0;i<N;i++)cs.push(i);
    const plus=cs.splice(A.int(st,cs.length),1)[0];st.c.push([plus,0,1,1,1]);
    if(st.tu>3&&A.rnd(st)<.3)st.c.push([cs.splice(A.int(st,cs.length),1)[0],0,A.rnd(st)<.5?2:3,1,1]);
    let k=0;for(const c of cs)if(A.rnd(st)<L.p||(!k&&c===cs[cs.length-1])){const n=st.tu*(A.rnd(st)<L.d?2:1);st.c.push([c,0,0,n,n]);k++}
  },
  hud:S=>({big:'× '+S.st.n,small:`Salve ${Math.max(1,S.st.tu-2)}`}),
  idle:S=>!S.st.go&&slide<=0&&!ray.length&&!Object.keys(hit).length,
  tools:S=>`${A.tb('fast',S.st.fast?'reb-v2':'reb-v1','Vitesse',S.st.fast)}${A.tb('back','reb-b','Rappeler')}`,
  act(S,x){if(x==='fast'){S.st.fast=S.st.fast?0:1;A.tools()}else if(x==='back'&&S.st.go){S.st.cl=0;for(const b of S.st.b)b.r=1}},
  setup(ct,a){a.tb=ct.gb;ct.sprite(`<symbol id="reb-v1" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></symbol><symbol id="reb-v2" viewBox="0 0 24 24"><path d="M5 6l6 6-6 6M12.500 6l6 6-6 6"/></symbol><symbol id="reb-b" viewBox="0 0 24 24"><path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/></symbol>`)},
  down(S,x,y){if(!S.st.go&&slide<=0)aim={x,y}},
  move(S,x,y){if(aim){aim.x=x;aim.y=y}},
  up(S,x,y,id,cancel){if(!aim)return;const st=S.st,d=cancel?null:dir(st,aim.x,aim.y);aim=null;if(!d||st.go)return;st.go=1;st.vx=d[0]*V;st.vy=d[1]*V;st.cl=st.n;st.nx=-1;st.ft=0;st.b=[];wait=0},
  key(S,k,on){
    if(!on||S.st.go||slide>0)return;if(!aim)aim={x:S.st.x+1,y:FY-60};
    if(k==='ArrowLeft'||k==='ArrowRight'){const a=Math.atan2(aim.y-(FY-BR),aim.x-S.st.x)+(k==='ArrowLeft'?-.05:.05);aim={x:S.st.x+Math.cos(a)*60,y:FY-BR+Math.sin(a)*60}}else if(k===' '||k==='ArrowUp')def.up(S,0,0,0,false);
  },
  step(S,dt){
    if(slide>0)slide=Math.max(0,slide-dt*4.5);for(const k in hit)if((hit[k]-=dt*7)<=0)delete hit[k];for(const r of ray)r[2]-=dt*5;ray=ray.filter(r=>r[2]>0);
    const st=S.st;if(!st.go)return;st.ft+=dt;const n=st.fast||st.ft>14?3:1;for(let i=0;i<n&&st.go;i++)def.sub(S,dt);
  },
  sub(S,dt){
    const st=S.st;wait-=dt;if(st.cl>0&&wait<=0){st.cl--;wait=.062;st.b.push({x:st.x,y:FY-BR,vx:st.vx,vy:st.vy,r:0,h:-1})}
    for(const b of st.b){
      if(b.r){b.vy=V*1.6;b.vx=0;b.y+=b.vy*dt}
      else{
        b.x+=b.vx*dt;b.y+=b.vy*dt;let w=0;if(b.x<BR){b.x=BR;b.vx=Math.abs(b.vx);w=1}else if(b.x>100-BR){b.x=100-BR;b.vx=-Math.abs(b.vx);w=1}if(b.y<Y0-2+BR){b.y=Y0-2+BR;b.vy=Math.abs(b.vy);w=1}
        const i=bounce(st,b);if(i>=0){w=1;def.dmg(S,i,1)}
        /* une bille presque horizontale mettrait trop longtemps à revenir */
        if(w){const m=V*.13;if(Math.abs(b.vy)<m){b.vy=b.vy<0?-m:m;b.vx=Math.sign(b.vx||1)*Math.sqrt(V*V-m*m)}}
        for(let j=st.c.length-1;j>=0;j--){const q=st.c[j];if(!q[2])continue;const x=px(q[0])+C/2,y=py(q[1])+C/2,d=(b.x-x)**2+(b.y-y)**2;
          if(q[2]===1){if(d<22){st.c.splice(j,1);st.add++;A.ring(x,y,7,'#fff');A.tone('sine',880,1320,.1,.12)}}
          else if(d<18){if(b.h!==q[0]*100+q[1]){b.h=q[0]*100+q[1];q[3]=0;def.zap(S,q);break}}else if(b.h===q[0]*100+q[1])b.h=-1}
      }
      if(b.y>FY-BR&&b.vy>0){b.z=1;if(st.nx<0)st.nx=A.clamp(b.x,BR+1,99-BR)}
    }
    st.b=st.b.filter(b=>!b.z);if(!st.b.length&&!st.cl)def.end(S);
  },
  dmg(S,i,n){
    const st=S.st,q=st.c[i],t=Math.min(n,q[3]);q[3]-=t;st.score+=t;hit[q[0]*100+q[1]]=1;
    if(A.clock-said>.035){said=A.clock;A.tone('triangle',300+(q[1]*7+q[0])*14,280,.05,.09)}
    if(q[3]<=0){st.c.splice(i,1);const h=hue(q[4],st.tu);A.burst(px(q[0])+C/2,py(q[1])+C/2,12,[`hsl(${h} 80% 62%)`,'#fff'],34,{r:.9});A.tone('square',190,80,.09,.09)}
  },
  zap(S,q){
    const st=S.st,row=q[2]===2;ray.push([row?1:0,row?q[1]:q[0],1]);A.hiss(3800,1600,.08,.1);
    for(let i=st.c.length-1;i>=0;i--){const c=st.c[i];if(!c[2]&&(row?c[1]===q[1]:c[0]===q[0]))def.dmg(S,i,1)}
  },
  end(S){
    const st=S.st;st.go=0;st.n+=st.add;st.add=0;if(st.nx>=0)st.x=st.nx;
    st.c=st.c.filter(q=>q[2]<2||q[3]);
    if(!st.c.some(q=>!q[2])){const b=st.tu*10;st.score+=b;A.float(50,70,`Mur vidé, + ${b}`,'#ffd27a',7);A.notes([523,659,784,1047],'triangle',.08,.35,.2)}
    def.row(st,A.lv(S));slide=1;st.c=st.c.filter(q=>q[1]<ROWS||!q[2]);
    if(st.c.some(q=>q[1]>=ROWS)){A.over(S);A.shake(2);A.tone('sawtooth',200,45,.8,.22)}
    A.save();
  },
  draw(S,g){
    const st=S.st;
    A.layer('fond',q=>{
      q.fillStyle=A.lin(0,A.y0,0,A.y1,['#2f2050','#170f2b','#0b0716'],q);q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);q.fillStyle='rgba(255,255,255,.035)';q.fillRect(0,Y0-2,100,FY-Y0+2);
      q.fillStyle='rgba(255,255,255,.07)';for(let r=0;r<=ROWS;r++)for(let c=0;c<=N;c++){A.disc(px(c),py(r),.35,q);q.fill()}
      q.strokeStyle='rgba(255,255,255,.35)';q.lineWidth=.5;q.beginPath();q.moveTo(0,FY+.3);q.lineTo(100,FY+.3);q.stroke();
      q.strokeStyle='rgba(255,110,120,.4)';q.setLineDash([1.6,1.6]);q.beginPath();q.moveTo(0,py(ROWS));q.lineTo(100,py(ROWS));q.stroke();q.setLineDash([]);
    });
    const sl=slide*slide*C;
    for(const q of st.c){
      const x=px(q[0]),y=py(q[1])-sl,m=C/2,k=hit[q[0]*100+q[1]]||0;
      if(q[2]===0){
        const h=hue(q[3],st.tu),s=1-k*.05;g.save();g.translate(x+m,y+m);g.scale(s,s);
        g.fillStyle=A.lin(0,-m,0,m,[`hsl(${h} 74% ${62+k*16}%)`,`hsl(${h} 70% ${44+k*16}%)`]);A.rr(-m+GAP,-m+GAP,C-GAP*2,C-GAP*2,2.4);g.fill();g.fillStyle='rgba(255,255,255,.22)';A.rr(-m+1.6,-m+1.4,C-3.2,1.3,.6);g.fill();g.restore();
        A.text(String(q[3]),x+m,y+m+2,q[3]>99?4.6:5.6,'#fff','center',600,'rgba(0,0,0,.25)');
      }else if(q[2]===1){g.strokeStyle='#fff';g.lineWidth=.9;A.disc(x+m,y+m,3.1+Math.sin(A.clock*4)*.25);g.stroke();g.fillStyle='#fff';A.disc(x+m,y+m,1.2);g.fill()}
      else{const c=q[2]===2;g.fillStyle='rgba(255,226,120,.2)';A.disc(x+m,y+m,4.2);g.fill();g.save();g.translate(x+m,y+m);if(!c)g.rotate(Math.PI/2);g.strokeStyle='#ffe27a';g.lineWidth=1.1;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-3.4,0);g.lineTo(3.4,0);g.moveTo(-1.8,-1.6);g.lineTo(-3.4,0);g.lineTo(-1.8,1.6);g.moveTo(1.8,-1.6);g.lineTo(3.4,0);g.lineTo(1.8,1.6);g.stroke();g.restore()}
    }
    for(const [row,i,k] of ray){g.fillStyle=`rgba(255,232,140,${k*.75})`;if(row)g.fillRect(0,py(i)+C/2-k*1.2,100,k*2.4);else g.fillRect(px(i)+C/2-k*1.2,Y0-2,k*2.4,FY-Y0+2)}
    if(aim&&!st.go){
      const d=dir(st,aim.x,aim.y);if(d){ /* trajet, jusqu'à 30 unités après le premier rebond */
        const b={x:st.x,y:FY-BR,vx:d[0],vy:d[1]};let left=1e9,k=0;for(let i=0;i<420&&left>0;i++){b.x+=b.vx*.8;b.y+=b.vy*.8;let w=0;if(b.x<BR||b.x>100-BR){b.vx=-b.vx;b.x+=b.vx*.8;w=1}if(b.y<Y0-2+BR){b.vy=-b.vy;w=1}if(bounce(st,b)>=0)w=1;if(w&&left>1e8)left=30;else left-=.8;if(b.y>FY)break;if(++k%4===0){g.fillStyle=`rgba(255,255,255,${left>1e8?.75:left/45})`;A.disc(b.x,b.y,.6);g.fill()}}
      }
    }
    g.fillStyle='#fff';for(const b of st.b){A.disc(b.x,b.y,BR);g.fill()}
    if(!st.go||st.cl){A.disc(st.x,FY-BR,BR+.35);g.fill();if(!st.go)A.text('× '+st.n,A.clamp(st.x,8,92),FY+5.6,4,'rgba(255,255,255,.8)','center',500)}
    else if(st.nx>=0){g.globalAlpha=.6;A.disc(st.nx,FY-BR,BR);g.fill();g.globalAlpha=1}
  },
  endText:S=>`${Math.max(1,S.st.tu-2)} salve${S.st.tu>3?'s':''}, ${S.st.n} billes à la fin.`
};
const A=ARC('rebonds',def);
})();
