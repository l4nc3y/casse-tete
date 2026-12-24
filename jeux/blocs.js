/* Casse-tête : Blocs à poser (arcade). Trois pièces à placer sur une grille 8 × 8 ; une ligne ou une colonne pleine s'efface.
   Grille : 64 cases, 0 vide, sinon couleur 1 à 7. Pièce : [liste de cases [x,y], couleur, largeur, hauteur] ou null une fois posée. */
(()=>{
const N=8,C=11.5,GX=4,GY=19,TY=131,TC=5.4; /* case, origine, milieu du plateau de pièces, case en réserve */
const lift=p=>8+p[3]*C/2; /* milieu de la pièce tenue, au-dessus du doigt : elle reste entièrement visible */
const HUE=[0,206,142,42,268,12,176,326];
/* formes de base et poids (moyen, grand) ; toutes les orientations distinctes en sont tirées */
const BASE=[['1',2,1,0],['11',4,3,1],['111',5,4,1],['1111',3,4,1],['11111',1,3,1],['11/11',5,5,2],['11/10',5,4,1],['111/100',4,5,1],['111/001',4,5,1],['111/010',4,5,1],['110/011',3,4,1],['011/110',3,4,1],['111/111',2,4,2],['111/100/100',2,4,1],['111/111/111',1,3,2]];
const cells=t=>{const o=[];t.split('/').forEach((r,y)=>[...r].forEach((v,x)=>{if(v==='1')o.push([x,y])}));return o};
const FORMS=[];
BASE.forEach(([t,a,b],i)=>{
  const seen=new Set();let c=cells(t);
  for(let k=0;k<4;k++){const x=Math.min(...c.map(p=>p[0])),y=Math.min(...c.map(p=>p[1]));c=c.map(p=>[p[0]-x,p[1]-y]).sort((p,q)=>p[1]-q[1]||p[0]-q[0]);const id=JSON.stringify(c);if(!seen.has(id)){seen.add(id);FORMS.push({c,a,b,i,w:Math.max(...c.map(p=>p[0]))+1,h:Math.max(...c.map(p=>p[1]))+1})}c=c.map(p=>[-p[1],p[0]])}
  for(const f of FORMS)if(f.i===i&&!f.n)f.n=seen.size;
});
let drag=null,gone=[],land={};
const fits=(g,p,x,y)=>x>=0&&y>=0&&x+p[2]<=N&&y+p[3]<=N&&p[0].every(([u,v])=>!g[(y+v)*N+x+u]);
const anyFit=(g,p)=>{for(let y=0;y<=N-p[3];y++)for(let x=0;x<=N-p[2];x++)if(fits(g,p,x,y))return true;return false};
/* pose sur une copie et efface les lignes pleines : [grille, cases effacées, nombre de lignes] */
function put(g,p,x,y){
  g=g.slice();for(const [u,v] of p[0])g[(y+v)*N+x+u]=p[1];const del=new Set();let n=0;
  for(let i=0;i<N;i++){let r=true,c=true;for(let j=0;j<N;j++){if(!g[i*N+j])r=false;if(!g[j*N+i])c=false}if(r){n++;for(let j=0;j<N;j++)del.add(i*N+j)}if(c){n++;for(let j=0;j<N;j++)del.add(j*N+i)}}
  const D=[...del].map(i=>[i,g[i]]);for(const i of del)g[i]=0;return[g,D,n];
}
/* vrai si les pièces peuvent toutes être posées dans un certain ordre ; b : budget d'essais */
function solvable(g,ps,b){
  if(!ps.length)return true;
  for(let i=0;i<ps.length;i++){const p=ps[i],rest=ps.filter((_,j)=>j!==i);for(let y=0;y<=N-p[3];y++)for(let x=0;x<=N-p[2];x++)if(fits(g,p,x,y)){if(--b.n<0)return false;if(solvable(put(g,p,x,y)[0],rest,b))return true}}
  return false;
}
const def={
  name:'Blocs à poser',alias:'Remplir lignes et colonnes',ord:10,pal:'forest',daily:true,calm:true,hz:60,acc:'#ffe08a',sc:['#1b3a4a','#081319'],hy:121,
  /* g : poids des grandes pièces ; s : pièces dont la pose est garantie à chaque donne */
  lv:{facile:{g:0,s:3},moyen:{g:.45,s:3},difficile:{g:.8,s:2},expert:{g:1.25,s:1}},
  rule:'Glissez les trois pièces sur la grille : une ligne ou une colonne pleine s’efface.',
  rules:`<ul><li>Trois pièces sont proposées. Posez-les dans l’ordre que vous voulez, sans les tourner ; trois nouvelles arrivent ensuite.</li><li>Une ligne ou une colonne entièrement pleine s’efface. Chaque case posée vaut un point ; une ligne en vaut dix, et bien plus si plusieurs s’effacent ensemble.</li><li>Effacez encore dans les trois poses qui suivent : la série continue, et multiplie les points. Vider toute la grille rapporte 300 points.</li><li>La partie s’arrête quand aucune des pièces restantes ne tient.</li></ul>
    <p>Glissez une pièce : elle flotte au-dessus du doigt, et son ombre montre où elle se posera. Relâchez pour la poser, ou hors de la grille pour la reprendre.</p>
    <p>En Facile et en Moyen, les trois pièces peuvent toujours être posées dans un certain ordre. En Difficile, deux au moins ; en Expert, une seule, avec de grandes pièces plus fréquentes.</p>`,
  vignette:`<defs><linearGradient id="v-blocs-f" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#255366"/><stop offset="1" stop-color="#0b1c24"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-blocs-f)"/><g fill="#fff" opacity=".07"><path d="M8 8h15v15H8zM24 8h15v15H24zM40 8h15v15H40zM56 8h15v15H56zM72 8h15v15H72zM8 24h15v15H8zM40 24h15v15H40zM56 24h15v15H56zM8 40h15v15H8zM24 40h15v15H24zM8 72h15v15H8zM24 72h15v15H24z"/></g><g stroke="#fff" stroke-opacity=".3" stroke-width="1"><g fill="#3f9be0"><rect x="8" y="56" width="15" height="15" rx="3"/><rect x="24" y="56" width="15" height="15" rx="3"/><rect x="40" y="56" width="15" height="15" rx="3"/></g><g fill="#3dbb74"><rect x="56" y="56" width="15" height="15" rx="3"/><rect x="72" y="56" width="15" height="15" rx="3"/><rect x="72" y="40" width="15" height="15" rx="3"/><rect x="72" y="24" width="15" height="15" rx="3"/></g><g fill="#9a6be8"><rect x="40" y="72" width="15" height="15" rx="3"/><rect x="56" y="72" width="15" height="15" rx="3"/><rect x="72" y="72" width="15" height="15" rx="3"/></g></g><g transform="translate(3 -3) rotate(-7 40 28)" stroke="#fff" stroke-opacity=".45"><g fill="#f0ab3a"><rect x="22" y="12" width="16" height="16" rx="3"/><rect x="22" y="29" width="16" height="16" rx="3"/><rect x="39" y="29" width="16" height="16" rx="3"/></g></g>`,
  glyph:'<g fill="#fff"><rect x="7" y="7" width="10" height="10" rx="2.500"/><rect x="7" y="19" width="10" height="10" rx="2.500"/><rect x="19" y="19" width="10" height="10" rx="2.500"/><g opacity=".55"><rect x="7" y="33" width="10" height="10" rx="2.500"/><rect x="19" y="33" width="10" height="10" rx="2.500"/><rect x="31" y="33" width="10" height="10" rx="2.500"/></g></g>',
  init(st,L){Object.assign(st,{g:new Array(N*N).fill(0),p:[],cb:0,left:0,ln:0,best:0,n:0});def.deal(st,L)},
  enter(){drag=null;gone=[];land={}},
  one(st,L){let s=0;const W=f=>(f.a*(1-Math.min(1,L.g))+f.b*L.g)/f.n;for(const f of FORMS)s+=W(f);s*=A.rnd(st);for(const f of FORMS)if((s-=W(f))<=0)return[f.c.map(c=>c.slice()),1+f.i%7,f.w,f.h];const f=FORMS[0];return[f.c.map(c=>c.slice()),1,f.w,f.h]},
  deal(st,L){
    let ps=null;
    for(let k=0;k<40;k++){ps=[0,1,2].map(()=>def.one(st,L));for(let i=0;i<(k>33?L.s:k>25?1:0);i++)ps[i]=[[[0,0]],1,1,1];if(solvable(st.g,ps.slice(0,L.s),{n:700}))break}
    /* l'ordre affiché ne trahit pas les pièces garanties */
    for(let i=2;i>0;i--){const j=A.int(st,i+1),t=ps[i];ps[i]=ps[j];ps[j]=t}st.p=ps;
  },
  hud:S=>({big:S.st.cb>1?'× '+S.st.cb:undefined,small:S.st.cb>1?`série, encore ${S.st.left}`:'',col:'#ffe08a'}),
  idle:()=>!gone.length&&!Object.keys(land).length,
  slot:i=>[18+i*32,TY],
  /* case visée par la pièce tenue */
  aim(st){const p=st.p[drag.i];return[Math.round((drag.x-p[2]*C/2-GX)/C),Math.round((drag.y-lift(p)-p[3]*C/2-GY)/C)]},
  down(S,x,y,id){if(drag)return;if(y<TY-18)return;const i=A.clamp(Math.floor((x-2)/32),0,2);if(!S.st.p[i])return;drag={i,x,y,id};A.tone('sine',420,520,.05,.1)},
  move(S,x,y,id){if(drag&&drag.id===id){drag.x=x;drag.y=y}},
  up(S,x,y,id,cancel){
    if(!drag||drag.id!==id)return;const st=S.st,p=st.p[drag.i],[cx,cy]=def.aim(st),i=drag.i;
    if(cancel||!fits(st.g,p,cx,cy)){drag=null;A.tone('sine',300,220,.08,.08);return}
    drag=null;const [g,D,n]=put(st.g,p,cx,cy);st.g=g;st.p[i]=null;st.n++;let pts=p[0].length;for(const [u,v] of p[0])land[(cy+v)*N+cx+u]=1;
    if(n){
      st.cb++;st.left=3;st.ln+=n;st.best=Math.max(st.best,st.cb);const e=10*n*n*st.cb;pts+=e;const mx=GX+(cx+p[2]/2)*C,my=GY+(cy+p[3]/2)*C;
      A.float(mx,my,'+'+A.nf(e),'#ffe08a',6+Math.min(4,n));for(const [c,k] of D)gone.push({x:c%N,y:c/N|0,k,t:-(Math.abs(c%N-cx)+Math.abs((c/N|0)-cy))*.022});
      const f=392*Math.pow(2,Math.min(12,[0,2,4,7,9,12][Math.min(5,st.cb-1)])/12);A.notes([f,f*1.26,f*1.5,f*2].slice(0,1+Math.min(3,n)),'triangle',.06,.28,.2);if(n>1)A.shake(.5*n);
      if(!st.g.some(v=>v)){pts+=300;A.float(50,60,'Grille vidée, + 300','#fff',7);A.notes([523,659,784,1047,1319],'triangle',.08,.35,.18)}
    }else{if(st.left>0&&--st.left===0)st.cb=0;A.tone('triangle',190,130,.08,.22)}
    st.score+=pts;if(st.p.every(q=>!q))def.deal(st,A.lv(S));
    if(!st.p.some(q=>q&&anyFit(st.g,q))){A.over(S);A.tone('sawtooth',220,55,.7,.2)}
    A.save();
  },
  step(S,dt){for(const q of gone)q.t+=dt;gone=gone.filter(q=>{if(q.t>.3){A.burst(GX+(q.x+.5)*C,GY+(q.y+.5)*C,2,[`hsl(${HUE[q.k]} 85% 72%)`],14);return false}return true});for(const k in land)if((land[k]-=dt*7)<=0)delete land[k]},
  after(S,dt){def.step(S,dt)},
  block(g,k,x,y,c,a){const s=A.spr('c'+k,C/2,q=>{q.scale(C/2,C/2);const h=HUE[k];q.fillStyle=A.lin(0,-1,0,1,[`hsl(${h} 82% 68%)`,`hsl(${h} 68% 47%)`],q);A.rr(-.94,-.94,1.88,1.88,.36,q);q.fill();q.fillStyle='rgba(255,255,255,.26)';A.rr(-.72,-.78,1.44,.3,.15,q);q.fill();q.fillStyle='rgba(0,0,0,.16)';A.rr(-.72,.56,1.44,.22,.11,q);q.fill();q.fillStyle='rgba(255,255,255,.3)';q.beginPath();if(k%3===0){q.arc(0,.02,.2,0,7)}else if(k%3===1){q.moveTo(0,-.24);q.lineTo(.24,.02);q.lineTo(0,.28);q.lineTo(-.24,.02)}else q.rect(-.2,-.17,.4,.4);q.fill()});if(a!==undefined)g.globalAlpha=a;A.stamp(s,x,y,c/C);g.globalAlpha=1},
  draw(S,g){
    const st=S.st;
    A.layer('fond',q=>{
      q.fillStyle=A.lin(0,A.y0,0,A.y1,['#255367','#143240','#0a1a22'],q);q.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);q.fillStyle='rgba(0,0,0,.3)';A.rr(GX-2,GY-2,N*C+4,N*C+4,4,q);q.fill();
      for(let i=0;i<N*N;i++){q.fillStyle=((i%N>>2)+(i/N>>2))&1?'rgba(255,255,255,.075)':'rgba(255,255,255,.045)';A.rr(GX+i%N*C+.4,GY+(i/N|0)*C+.4,C-.8,C-.8,1.8,q);q.fill()}
      q.fillStyle='rgba(255,255,255,.05)';A.rr(2,TY-17.5,96,35,5,q);q.fill();
    });
    let ghost=null;if(drag&&st.p[drag.i]){const p=st.p[drag.i],[x,y]=def.aim(st);if(fits(st.g,p,x,y))ghost=[p,x,y,put(st.g,p,x,y)[1]]}
    const lit=ghost?new Set(ghost[3].map(d=>d[0])):null;
    for(let i=0;i<N*N;i++)if(st.g[i]){const k=land[i]||0;def.block(g,lit&&lit.has(i)?ghost[0][1]:st.g[i],GX+(i%N+.5)*C,GY+((i/N|0)+.5)*C,C*(1+k*.1))}
    if(ghost)for(const [u,v] of ghost[0][0])def.block(g,ghost[0][1],GX+(ghost[1]+u+.5)*C,GY+(ghost[2]+v+.5)*C,C,.42);
    for(const q of gone){const k=A.clamp(q.t/.3,0,1);def.block(g,q.k,GX+(q.x+.5)*C,GY+(q.y+.5)*C,C*(1+k*.15)*(1-k*k*.75),1-k*.85)}
    st.p.forEach((p,i)=>{
      if(!p||drag&&drag.i===i)return;const [X,Y]=def.slot(i),ok=st.over||anyFit(st.g,p);for(const [u,v] of p[0])def.block(g,p[1],X+(u+.5-p[2]/2)*TC,Y+(v+.5-p[3]/2)*TC,TC,ok?1:.3);
    });
    if(drag&&st.p[drag.i]){const p=st.p[drag.i],y0=drag.y-lift(p);for(const [u,v] of p[0]){g.fillStyle='rgba(0,0,0,.25)';A.rr(drag.x+(u-p[2]/2)*C+1,y0+(v-p[3]/2)*C+2,C,C,2);g.fill()}for(const [u,v] of p[0])def.block(g,p[1],drag.x+(u+.5-p[2]/2)*C,y0+(v+.5-p[3]/2)*C,C)}
  },
  endText:S=>`${S.st.ln} ligne${S.st.ln>1?'s':''} effacée${S.st.ln>1?'s':''}, meilleure série : ${S.st.best}.`
};
const A=ARC('blocs',def);
})();
