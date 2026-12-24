/* Casse-tête : Les Profondeurs (aventure). Donjon au tour par tour, case par case : chaque pas compte, rien ne bouge tant que vous ne bougez pas.
   Le calcul (cette première partie) ne touche pas à la page : une partie est un objet JSON pur, S.st, et toute la suite se déduit de sa graine
   et des actions du joueur. Les dégâts ne doivent rien au hasard ; les grands coups sont annoncés un tour à l'avance (m.w).
   Code, dessins, sons, textes et créatures originaux. */
(()=>{
'use strict';
let CT;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const W=23,H=27,N=W*H,D4=[[0,-1],[1,0],[0,1],[-1,0]],D8=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
const X=i=>i%W,Y=i=>i/W|0,I=(x,y)=>y*W+x,inn=(x,y)=>x>0&&y>0&&x<W-1&&y<H-1;
const man=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b)),cheb=(a,b)=>Math.max(Math.abs(X(a)-X(b)),Math.abs(Y(a)-Y(b)));
const rng=s=>{s=Math.floor(Math.abs(s))%2147483646+1;const f=()=>{s=s*16807%2147483647;return s/2147483647};f();f();f();return f};
/* hasard en cours de partie : gardé dans st.r, il ne dépend que des actions */
const rnd=st=>(st.r=st.r*16807%2147483647)/2147483647,ri=(st,n)=>rnd(st)*n|0;
const EV=[],ev=(...a)=>{if(EV.length<200)EV.push(a)}; /* évènements à montrer : vidés par l'affichage */

/* ---------- niveaux ---------- */
/* pv : vie de départ ; rs : seconds souffles ; hm, am : vie et force des créatures ; hu : huile consommée par tour ; g : ce que chaque étage ajoute */
const LV={
  facile:{pv:30,rs:2,hm:.9,am:1,hu:.9,g:1.1},
  moyen:{pv:26,rs:1,hm:1,am:1.2,hu:1,g:1.25},
  difficile:{pv:24,rs:1,hm:1.05,am:1.35,hu:1.1,g:1.4},
  expert:{pv:22,rs:0,hm:1.1,am:1.4,hu:1.2,g:1.7}
};
const OIL=600,LAST=20,HG=.17,AG=.12; /* croissance de la vie et de la force des créatures à chaque étage */
const PAYS=['Les caveaux','Les catacombes','Les mines de cristal','Les forges','L’abîme'],pays=f=>Math.min(4,(f-1)/5|0);

/* ---------- bestiaire ----------
   n nom (avec article), hp, a force à l'étage 1, f étages, w fréquence, c coût, x expérience, ai comportement, ar armure, t : ce qu'il faut savoir */
const MON={
  rat:{n:'le rat',hp:3,a:2,f:[1,7],w:5,c:.6,x:1,ai:'melee',t:'Faible seul, dangereux en bande.'},
  chauve:{n:'la chauve-souris',hp:3,a:2,f:[2,10],w:3,c:.8,x:2,ai:'vol',t:'Vole vite et sans logique.'},
  gobelin:{n:'le gobelin',hp:7,a:3,f:[1,9],w:4,c:1,x:2,ai:'melee',t:'Fonce droit sur vous.'},
  archer:{n:'l’archer',hp:5,a:4,f:[3,15],w:3,c:1.2,x:3,ai:'tir',t:'Vise une ligne, puis tire au tour suivant : quittez la ligne.'},
  gelee:{n:'la gelée',hp:9,a:2,f:[4,13],w:2,c:1.2,x:2,ai:'melee',t:'Se coupe en deux quand on la blesse.'},
  araignee:{n:'l’araignée',hp:6,a:2,f:[5,15],w:3,c:1.2,x:3,ai:'melee',t:'Sa morsure empoisonne trois tours.'},
  brute:{n:'la brute',hp:14,a:7,f:[5,19],w:3,c:2,x:5,ai:'brute',t:'Lève sa masse un tour, écrase au suivant : écartez-vous.'},
  spectre:{n:'le spectre',hp:6,a:3,f:[7,20],w:2.5,c:1.4,x:4,ai:'spectre',t:'Traverse les murs.'},
  mage:{n:'le mage',hp:7,a:6,f:[8,20],w:2.5,c:1.7,x:5,ai:'mage',t:'Marque le sol, qui explose au tour suivant. S’enfuit si on l’approche.'},
  gargouille:{n:'la gargouille',hp:12,a:4,f:[10,22],w:2,c:1.8,x:5,ai:'gargouille',ar:2,t:'Une statue, jusqu’à ce que vous passiez trop près. Peau de pierre.'},
  salamandre:{n:'la salamandre',hp:11,a:4,f:[13,99],w:3,c:1.8,x:6,ai:'melee',t:'Laisse des flammes derrière elle.'},
  chevalier:{n:'le chevalier noir',hp:15,a:5,f:[14,99],w:3,c:2.4,x:8,ai:'charge',ar:1,t:'Prend son élan un tour, puis charge en ligne droite.'},
  mimic:{n:'le faux coffre',hp:12,a:5,f:[99,99],w:0,c:2,x:6,ai:'melee',t:'Ce n’était pas un coffre.'},
  reine:{n:'la Reine des rats',hp:34,a:4,f:[99,99],w:0,c:0,x:14,ai:'reine',boss:1,t:'Appelle ses petits.'},
  golem:{n:'le Golem d’os',hp:52,a:8,f:[99,99],w:0,c:0,x:20,ai:'golem',boss:1,ar:1,t:'Frappe tout autour de lui, après avoir levé les bras.'},
  liche:{n:'la Liche',hp:56,a:6,f:[99,99],w:0,c:0,x:26,ai:'liche',boss:1,t:'Se déplace d’un battement de cils, marque le sol et relève les morts.'},
  dragon:{n:'le Dragon',hp:84,a:7,f:[99,99],w:0,c:0,x:40,ai:'dragon',boss:1,ar:1,t:'Inspire deux tours, puis souffle : le feu reste au sol.'}
};
const BOSS=['reine','golem','liche','dragon'],bossOf=f=>f%5?null:BOSS[(f/5-1)%4];
const Cap=t=>t[0].toUpperCase()+t.slice(1);

/* ---------- objets ---------- */
const OBJ={
  soin:{n:'Potion de soin',d:'Rend la moitié de votre vie.',w:3,p:18},
  rage:{n:'Potion de rage',d:'+4 dégâts pendant dix tours.',w:1.3,p:14},
  ecorce:{n:'Potion d’écorce',d:'Absorbe les huit prochains dégâts.',w:1.5,p:14},
  tele:{n:'Parchemin d’éclipse',d:'Vous transporte loin d’ici.',w:1.4,p:14},
  foudre:{n:'Parchemin de foudre',d:'Frappe toutes les créatures en vue.',w:1.4,p:20},
  gel:{n:'Parchemin de givre',d:'Gèle les créatures en vue pendant cinq tours.',w:1.4,p:18},
  carte:{n:'Carte griffonnée',d:'Révèle tout l’étage.',w:1,p:10},
  couteau:{n:'Couteaux de lancer',d:'Un coup à distance. Choisissez une créature en vue.',w:2,p:12,cible:1},
  bombe:{n:'Bombe',d:'Explose sur neuf cases, vous compris. Choisissez une case.',w:1.6,p:16,cible:1}
};
const ARM={
  epee:{n:'Épée',b:1,d:'Simple et sûre.'},
  dague:{n:'Dague',b:0,d:'Triple les dégâts sur une créature endormie.'},
  hache:{n:'Hache',b:-1,d:'Frappe aussi toutes les créatures autour de vous.'},
  lance:{n:'Lance',b:-1,d:'Touche à deux cases, et tout ce qui est aligné.'},
  marteau:{n:'Marteau',b:0,d:'Repousse d’une case et étourdit contre un mur.'}
};
const armN=w=>`${ARM[w.k].n} (${w.p+ARM[w.k].b})`;
/* talents : [nom, effet, nombre de fois] */
const TAL={
  vigueur:['Vigueur','+6 points de vie',4],poigne:['Poigne','+1 dégât à chaque coup',5],cuir:['Cuir épais','−1 dégât reçu à chaque coup',2],
  vampire:['Soif','Chaque créature abattue rend 1 point de vie',3],esquive:['Réflexes','Un coup sur cinq vous manque',2],riposte:['Riposte','2 dégâts à qui vous frappe de près',2],
  charge:['Élan','+3 dégâts si vous marchiez vers votre cible',2],lanterne:['Grande lanterne','Vous voyez plus loin, l’huile dure plus longtemps',2],besace:['Besace','Une place de plus dans le sac',2],
  lancer:['Bras sûr','+3 dégâts aux couteaux et aux bombes',2],alchimie:['Alchimie','Les potions de soin rendent toute votre vie',1],furtif:['Pas de loup','Les créatures endormies le restent',1],flair:['Flair','Plus d’or, et l’or rend de la vie : 1 point pour 15 pièces',1]
};

/* ---------- étage ---------- */
/* t : carte en texte, # mur, O pilier, . sol, + porte, / porte ouverte, ^ pointes, > escalier, L lave */
const solid=c=>c==='#'||c==='O'||c==='L',opaque=c=>c==='#'||c==='+';
function flood(t,s,pass){const d=new Int16Array(N).fill(-1),q=[s];d[s]=0;for(let i=0;i<q.length;i++){const c=q[i];for(const[a,b]of D4){const n=I(X(c)+a,Y(c)+b);if(n<0||n>=N||d[n]>=0||!pass(n))continue;d[n]=d[c]+1;q.push(n)}}return d}
function rooms(r){
  const t=Array(N).fill('#'),R=[],q=n=>r()*n|0;
  for(let k=0;k<90&&R.length<9;k++){const w=3+q(5),h=3+q(4),x=1+q(W-w-2),y=1+q(H-h-2);if(R.some(o=>x<=o.x+o.w+1&&o.x<=x+w+1&&y<=o.y+o.h+1&&o.y<=y+h+1))continue;R.push({x,y,w,h})}
  for(const o of R)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)t[I(x,y)]='.';
  const cen=o=>[o.x+(o.w>>1),o.y+(o.h>>1)],inR=(x,y)=>R.some(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);
  const dig=(a,b)=>{let[x,y]=cen(a);const[u,v]=cen(b),h=r()<.5;const go=(c,z)=>{while(c?x!==u:y!==v){if(c)x+=Math.sign(u-x);else y+=Math.sign(v-y);if(t[I(x,y)]==='#')t[I(x,y)]=','}};go(h);go(!h)};
  const on=[R[0]],off=R.slice(1);while(off.length){let b=null;for(const a of on)for(const o of off){const[x,y]=cen(a),[u,v]=cen(o),d=Math.abs(x-u)+Math.abs(y-v);if(!b||d<b[0])b=[d,a,o]}dig(b[1],b[2]);on.push(b[2]);off.splice(off.indexOf(b[2]),1)}
  for(let k=0;k<2;k++){const a=R[q(R.length)],b=R[q(R.length)];if(a!==b)dig(a,b)}
  /* portes à l'entrée des salles ; piliers dans les grandes */
  for(let i=0;i<N;i++)if(t[i]===','){const x=X(i),y=Y(i),h=t[i-1]==='#'&&t[i+1]==='#',v=t[i-W]==='#'&&t[i+W]==='#';if((h&&(inR(x,y-1)||inR(x,y+1))||v&&(inR(x-1,y)||inR(x+1,y)))&&r()<.42)t[i]='+'}
  for(let i=0;i<N;i++)if(t[i]===',')t[i]='.';
  for(const o of R)if(o.w>=6&&o.h>=5&&r()<.7)for(const x of[o.x+1,o.x+o.w-2])for(const y of[o.y+1,o.y+o.h-2])t[I(x,y)]='O';
  return{t,R};
}
function caves(r){
  let t=Array.from({length:N},(_,i)=>inn(X(i),Y(i))&&r()>.44?'.':'#');
  for(let k=0;k<5;k++)t=t.map((c,i)=>{const x=X(i),y=Y(i);if(!inn(x,y))return'#';let n=0;for(const[a,b]of D8)if(t[I(x+a,y+b)]==='#')n++;return n>4||n<1&&k<3?'#':n<4?'.':c});
  const seen=new Int16Array(N);let best=[];for(let i=0;i<N;i++)if(t[i]==='.'&&!seen[i]){const d=flood(t,i,n=>t[n]==='.'),g=[];d.forEach((v,j)=>{if(v>=0){seen[j]=1;g.push(j)}});if(g.length>best.length)best=g}
  const s=new Set(best);return{t:t.map((c,i)=>c==='.'&&!s.has(i)?'#':c),n:best.length};
}
function build(st){for(let k=0;k<40;k++){const id=st.id;raw(st,k);const d=flood(st.t,st.h.i,i=>!solid(st.t[i])&&st.t[i]!=='^'&&!pAt(st,i));let ok=true;for(let i=0;i<N;i++)if(d[i]<0&&(st.t[i]==='.'||st.t[i]==='+')&&!pAt(st,i))ok=false;if(ok&&d[st.end]>=0&&st.items.every(o=>d[o.i]>=0)&&st.mons.every(m=>d[m.i]>=0)&&st.props.every(p=>D4.some(([a,b])=>d[p.i+a+b*W]>=0)))return;st.id=id}}
function raw(st,again){
  const f=st.f,L=LV[st.d],r=rng(st.seed*31+f*7919+again*104729),q=n=>r()*n|0,P=pays(f),boss=bossOf(f),pick=a=>a[q(a.length)];
  let t,start,end,arena=null;
  if(boss){
    t=Array(N).fill('#');const ax=5,ay=3,aw=13,ah=12;for(let y=ay;y<ay+ah;y++)for(let x=ax;x<ax+aw;x++)if(!((x===ax||x===ax+aw-1)&&(y===ay||y===ay+ah-1)))t[I(x,y)]='.';
    for(const[x,y]of[[8,6],[14,6],[8,11],[14,11]])t[I(x,y)]='O';
    for(let y=ay+ah;y<20;y++)t[I(11,y)]='.';t[I(11,16)]='+';for(let y=20;y<24;y++)for(let x=8;x<15;x++)t[I(x,y)]='.';
    start=I(11,23);end=I(11,4);arena=I(11,8);
    if(P>=3)for(const[x,y]of[[6,8],[6,9],[16,8],[16,9]])t[I(x,y)]='L';
  }else for(let k=0;;k++){
    const cave=r()<[.25,.15,.7,.35,.5][P],o=cave?caves(r):rooms(r);if(cave&&o.n<170)continue;t=o.t;
    const fl=[];t.forEach((c,i)=>{if(c==='.')fl.push(i)});if(fl.length<120)continue;
    const a=pick(fl),d0=flood(t,a,n=>!solid(t[n]));start=a;for(let i=0;i<N;i++)if(d0[i]>d0[start]&&t[i]==='.')start=i;
    const d=flood(t,start,n=>!solid(t[n]));let m=0;d.forEach(v=>{if(v>m)m=v});const far=fl.filter(i=>d[i]>=m*.72);if(m<20||fl.some(i=>d[i]<0))continue;end=pick(far);break;
  }
  const d=flood(t,start,n=>!solid(t[n])),used=new Set([start,end]),mons=[],items=[],props=[];
  /* une case libre, à bonne distance ; calme : pas dans un passage, où un objet bloquerait la route */
  const open4=i=>D4.filter(([a,b])=>!solid(t[I(X(i)+a,Y(i)+b)])).length,around=i=>D8.filter(([a,b])=>!solid(t[I(X(i)+a,Y(i)+b)])).length;
  const spot=(min,calm)=>{for(let k=0;k<400;k++){const i=q(N);if(t[i]!=='.'||used.has(i)||d[i]<min||calm&&(around(i)<(k<250?7:6)||[...props].some(p=>cheb(p.i,i)<2)))continue;used.add(i);return i}return -1};
  const thing=(k,min,o)=>{const i=spot(min);if(i>=0)items.push(Object.assign({k,i},o))},prop=(k,min,o)=>{const i=spot(min,1);if(i>=0)props.push(Object.assign({k,i},o));return i};
  const mk=(k,i,s)=>{const M=MON[k],h=Math.round(M.hp*L.hm*(1+HG*LV[st.d].g*(f-(M.boss?5*(BOSS.indexOf(k)+1):1))));return{k,i,hp:h,mh:h,s,cd:0,id:st.id=(st.id||0)+1}};
  const equip=(b)=>r()<.56?{k:'arme',w:pick(Object.keys(ARM)),p:3+Math.floor((f+b)*.62+r()*1.2)}:{k:'armure',p:1+Math.floor((f+b)/5.5+r()*.7)};
  const conso=()=>{const l=Object.entries(OBJ);let u=r()*l.reduce((s,[,o])=>s+o.w,0);for(const[k,o]of l)if((u-=o.w)<0)return k;return'soin'};
  if(boss){mons.push(mk(boss,arena,0));props.push({k:'source',i:I(9,21)});props.push({k:'coffre',i:I(13,21),it:equip(2)});thing('huile',0);items.push({k:'soin',i:I(9,23)});
    if(f===5||f===10)for(const i of[I(7,13),I(15,13)])props.push({k:'tonneau',i})}
  else{
    let b=4.4+f*.8;const l=Object.entries(MON).filter(([,m])=>f>=m.f[0]&&f<=m.f[1]);
    while(b>.5){let u=r()*l.reduce((s,[,m])=>s+m.w,0),k=l[0][0];for(const[n,m]of l)if((u-=m.w)<0){k=n;break}const M=MON[k],n=k==='rat'?2+q(2):1,i=spot(8);b-=M.c*n;if(i<0)break;const s=k==='gargouille'?3:r()<.58?0:2;mons.push(mk(k,i,s));for(let z=1;z<n;z++){const c=D8.map(([a,b])=>I(X(i)+a,Y(i)+b)).find(c=>t[c]==='.'&&!used.has(c));if(c!==undefined){used.add(c);mons.push(mk(k,c,s))}}}
    thing('soin',4);thing('huile',5);if(r()<.35)thing('huile',8);
    for(let k=1+q(2);k--;)thing(conso(),5);for(let k=3+q(3);k--;)thing('or',3,{n:3+q(5)+f});
    if(r()<.55||f===1)thing('arme',5,Object.assign(equip(0),{}));if(f>1&&r()<.3){const e=equip(0);thing(e.k,8,e)}
    if(r()<.62)prop('coffre',8,f>5&&r()<.22?{mim:1}:{it:r()<.6?equip(2):{k:conso()}});
    if(f%5===3)prop('marchand',6,{g:[conso(),conso(),'soin'].map((k,j)=>({k,p:Math.round(OBJ[k].p*(1+f*.06))})).concat((e=>[Object.assign(e,{p2:26+f*3})])(equip(3)))});
    if(r()<.28&&f>1)prop('autel',6);if(r()<.3)prop('source',6);
    if(f>2)for(let k=q(4);k--;)prop('tonneau',6);
    if(f>1)for(let k=q(5);k--;){const i=spot(4);if(i>=0&&open4(i)>2)t[i]='^'}
    if(P===3)for(let k=3+q(4);k--;){const i=spot(6,1);if(i>=0){t[i]='L'}}
    t[end]='>';
  }
  Object.assign(st,{t:t.join(''),sn:'0'.repeat(N),mons,items,props,fire:[],ft:0,end,ask:null,boss:boss||0});
  st.h.i=start;st.h.pi=start;st.h.dir=0;st.h.mt=-9;look(st);
}

/* ---------- vue ---------- */
let VIS=new Uint8Array(N),VF=null;
function look(st){
  const h=st.h,c=h.i,x0=X(c),y0=Y(c),R=h.oil>0?5+(h.tal.lanterne||0):2,t=st.t,v=new Uint8Array(N);v[c]=1;
  for(let y=Math.max(0,y0-R);y<=Math.min(H-1,y0+R);y++)for(let x=Math.max(0,x0-R);x<=Math.min(W-1,x0+R);x++){
    const dx=x-x0,dy=y-y0;if(dx*dx+dy*dy>R*R+R*.8)continue;
    const n=Math.max(Math.abs(dx),Math.abs(dy));let ok=true;for(let k=1;k<n&&ok;k++)if(opaque(t[I(Math.round(x0+dx*k/n),Math.round(y0+dy*k/n))]))ok=false;
    if(ok)v[I(x,y)]=1;
  }
  for(const[a,b]of D8)v[I(x0+a,y0+b)]=1;
  const w=v.slice();for(let i=0;i<N;i++)if(v[i]&&!opaque(t[i]))for(const[a,b]of D8){const j=i+a+b*W;if(j>=0&&j<N&&opaque(t[j]))w[j]=1}
  VIS=w;VF=st;let s='';for(let i=0;i<N;i++)s+=w[i]?'1':st.sn[i];st.sn=s;
}
const vis=(st,i)=>{if(VF!==st)look(st);return VIS[i]};
const mAt=(st,i)=>st.mons.find(m=>m.i===i),pAt=(st,i)=>st.props.find(p=>p.i===i&&(!p.vide||p.sec));
const setT=(st,i,c)=>{st.t=st.t.slice(0,i)+c+st.t.slice(i+1)};
const say=(st,t)=>{if(st.log[st.log.length-1]!==t)st.log.push(t);if(st.log.length>30)st.log.shift();st.ln=(st.ln||0)+1};
/* ligne droite dégagée entre deux cases alignées : cases à partir de a, b compris, ou null */
function line(st,a,b){const dx=Math.sign(X(b)-X(a)),dy=Math.sign(Y(b)-Y(a));if(dx&&dy)return null;const o=[];for(let i=a+dx+dy*W;;i+=dx+dy*W){if(solid(st.t[i])||opaque(st.t[i]))return null;o.push(i);if(i===b)return o}}

/* ---------- héros ---------- */
function hero(d){const L=LV[d];return{i:0,pi:0,hp:L.pv,mx:L.pv,sh:0,xp:0,lv:1,oil:OIL,or:0,rs:L.rs,w:{k:'epee',p:2},ar:0,bag:[{k:'soin',n:1},{k:'couteau',n:3}],sl:5,tal:{},rage:0,poi:0,cnt:0,rg:0}}
const T=(st,k)=>st.h.tal[k]||0;
const power=st=>st.h.w.p+ARM[st.h.w.k].b+T(st,'poigne')+(st.h.rage>0?4:0),armor=st=>st.h.ar+T(st,'cuir'),need=lv=>9+9*(lv-1);
function fresh(d,seed,day){const st={v:1,d,seed,day:day||0,f:1,r:seed%2147483646+1,h:hero(d),log:[],turn:0,kills:0,by:'',mode:'play'};build(st);say(st,'Vous descendez dans les Profondeurs. Rien ne bouge tant que vous ne bougez pas.');return st}

/* blesse une créature ; how : manière de frapper */
function wound(st,m,n,how){
  const M=MON[m.k];if(m.s===3&&how!=='souffle'){m.s=1;n=0}
  if(how==='coup'&&!m.s)n*=st.h.w.k==='dague'?3:2;
  n=Math.max(n>0?1:0,Math.round(n-(M.ar||0)));m.hp-=n;m.s=m.s===3?3:1;m.nu=1;ev('hit',m.i,n,m.id);
  if(m.hp<=0){slay(st,m);return}
  if(m.k==='gelee'&&m.hp>1){const c=D4.map(([a,b])=>I(X(m.i)+a,Y(m.i)+b)).find(c=>free(st,c));if(c!==undefined){const h=m.hp>>1;m.hp-=h;st.mons.push({k:'gelee',i:c,hp:h,mh:m.mh,s:1,cd:1,id:++st.id});ev('split',m.i,c)}}
}
function slay(st,m){
  const M=MON[m.k],h=st.h;st.mons.splice(st.mons.indexOf(m),1);st.kills++;ev('die',m.i,m.k);
  h.xp+=M.x;if(T(st,'vampire'))heal(st,T(st,'vampire'));
  if(M.boss){say(st,`${Cap(M.n)} s’effondre. Un escalier apparaît.`);setT(st,st.end,'>');for(const o of st.mons.slice())if(!MON[o.k].boss&&o.cd<90){o.hp=0;ev('die',o.i,o.k);st.mons.splice(st.mons.indexOf(o),1)}drop(st,m.i,{k:'or',n:20+st.f*4});drop(st,m.i,{k:'soin'});if(st.f===LAST)drop(st,m.i,{k:'coeur'})}
  else{const u=rnd(st);if(u<.3)drop(st,m.i,{k:'or',n:1+ri(st,3)+(st.f>>1)});else if(u<.36)drop(st,m.i,{k:'soin'});else if(u<.42)drop(st,m.i,{k:'huile'})}
}
function drop(st,i,o){const c=[i,...D8.map(([a,b])=>I(X(i)+a,Y(i)+b)),...D4.map(([a,b])=>I(clamp(X(i)+2*a,1,W-2),clamp(Y(i)+2*b,1,H-2)))].find(c=>!solid(st.t[c])&&st.t[c]!=='>'&&st.t[c]!=='+'&&!st.items.some(x=>x.i===c)&&!pAt(st,c));if(c!==undefined)st.items.push(Object.assign(o,{i:c}))}
function heal(st,n){const h=st.h,a=Math.min(n,h.mx-h.hp);h.hp+=a;if(a>0)ev('heal',h.i,a);return a}
/* le héros prend n dégâts, avant armure si near ou far ; nu : l'armure ne compte pas */
function hurt(st,n,by,near,nu){
  const h=st.h;if(st.mode!=='play')return;
  if(near&&T(st,'esquive')){h.cnt++;if(h.cnt%5===0||T(st,'esquive')>1&&h.cnt%5===2){ev('miss',h.i);return}}
  n=nu?n:Math.max(1,Math.round(n*.25),Math.round(n)-armor(st));if(h.sh>0){const a=Math.min(h.sh,n);h.sh-=a;n-=a;if(!n){ev('bloc',h.i);return}}
  n=Math.max(1,Math.round(n));h.hp-=n;st.by=by;ev('hurt',h.i,n);st.hu=st.turn;
  if(h.hp<=0){
    if(h.rs>0){h.rs--;h.hp=Math.ceil(h.mx*.6);h.poi=0;for(const m of st.mons)if(vis(st,m.i)){m.fz=Math.max(m.fz||0,4);m.w=null}ev('souffle',h.i);say(st,h.rs?'Second souffle ! Il vous en reste un.':'Second souffle ! C’était le dernier.')}
    else{h.hp=0;st.mode='mort';ev('mort',h.i)}
  }
}
function boom(st,c,R,n,by){ /* explosion ; n dégâts sur les créatures, la moitié sur le héros */
  ev('boom',c,R);const l=[];for(let i=0;i<N;i++)if(cheb(i,c)<=R)l.push(i);
  for(const p of st.props)if(p.k==='tonneau'&&!p.vide&&p.i!==c&&l.includes(p.i)&&!p.m)p.m=2;
  for(const m of st.mons.slice())if(l.includes(m.i))wound(st,m,n,'souffle');
  if(l.includes(st.h.i))hurt(st,n*.5,by||'une explosion');
}
const barrel=(st,p)=>{p.vide=1;boom(st,p.i,1,8+st.f*1.3,'un tonneau de poudre')};

/* ---------- actions du joueur : renvoient vrai si un tour s'est écoulé ---------- */
const free=(st,i,hero)=>!solid(st.t[i])&&!mAt(st,i)&&!pAt(st,i)&&(hero||i!==st.h.i);
function strike(st,m,dir,run){
  const h=st.h,k=h.w.k;let n=power(st)+(run?3*T(st,'charge'):0);ev('slash',h.i,m.i,k);
  const l=[m];if(k==='hache')for(const o of st.mons)if(o!==m&&cheb(o.i,h.i)===1&&o.s!==3)l.push(o);
  if(k==='lance'){const o=mAt(st,m.i+dir[0]+dir[1]*W);if(o&&o.s!==3)l.push(o)}
  for(const o of l)if(st.mons.includes(o))wound(st,o,n,'coup');
  if(k==='marteau'&&st.mons.includes(m)&&!MON[m.k].boss){const c=m.i+dir[0]+dir[1]*W;if(free(st,c)){m.i=c;m.w=null;ev('push',c)}else{m.fz=Math.max(m.fz||0,2);m.w=null}}
}
function step(st,dx,dy){
  const h=st.h,c=h.i+dx+dy*W,run=h.dir===dx+dy*W&&st.turn-h.mt<=1;if(st.mode!=='play'||st.ask)return false;
  const m=mAt(st,c),p=pAt(st,c),t=st.t[c];
  if(m){if(m.s===3&&!m.nu)say(st,'La statue ouvre les yeux.');strike(st,m,[dx,dy],run);return turn(st)}
  if(h.w.k==='lance'&&!solid(t)&&!opaque(t)&&!p){const m2=mAt(st,c+dx+dy*W);if(m2&&m2.s!==3&&vis(st,m2.i)){strike(st,m2,[dx,dy],run);return turn(st)}}
  if(solid(t)){if(t==='L')say(st,'De la lave. Mauvaise idée.');return false}
  if(p)return bump(st,p);
  if(t==='+'){setT(st,c,'/');ev('door',c)}
  h.pi=h.i;h.i=c;h.dir=dx+dy*W;h.mt=st.turn+1;ev('step',c);
  const it=st.items.find(o=>o.i===c);if(it)take(st,it);
  if(t==='>')say(st,'L’escalier. Touchez « Descendre » quand vous serez prêt.');
  return turn(st);
}
function bump(st,p){
  const h=st.h;if(p.sec){say(st,p.k==='source'?'La source est à sec.':'L’autel s’est éteint.');return false}
  if(p.k==='tonneau'){say(st,'La mèche est allumée : écartez-vous !');p.m=2;ev('meche',p.i);return turn(st)}
  if(p.k==='coffre'){p.vide=1;if(p.mim){const M=MON.mimic,x=Math.round(M.hp*LV[st.d].hm*(1+HG*LV[st.d].g*(st.f-1)));st.mons.push({k:'mimic',i:p.i,hp:x,mh:x,s:1,cd:1,id:++st.id});say(st,'Le coffre a des dents !');ev('meche',p.i)}else{st.items.push(Object.assign({},p.it,{i:p.i}));say(st,'Le coffre s’ouvre.');ev('coffre',p.i)}return turn(st)}
  if(p.k==='source'){if(h.hp>=h.mx){say(st,'Une source claire. Revenez quand vous serez blessé.');return false}p.vide=1;p.sec=1;h.poi=0;heal(st,Math.ceil(h.mx*.7));say(st,'L’eau de la source referme vos blessures.');return turn(st)}
  if(p.k==='marchand'){st.ask={k:'marchand',i:p.i};return false}
  if(p.k==='autel'){st.ask={k:'autel',i:p.i};return false}
  return false;
}
/* ramasse : consommables au sac, équipement au choix */
function take(st,o){
  const h=st.h,rm=()=>st.items.splice(st.items.indexOf(o),1);
  if(o.k==='or'){const n=Math.round(o.n*(1+.5*T(st,'flair')));h.or+=n;rm();ev('or',o.i,n);if(T(st,'flair')){h.fl=(h.fl||0)+n;const g=h.fl/15|0;h.fl%=15;if(g)heal(st,g)}return}
  if(o.k==='huile'){h.oil=Math.min(OIL*1.5,h.oil+OIL*.5);rm();ev('huile',o.i);say(st,'Une fiole d’huile : la lanterne se ranime.');return}
  if(o.k==='coeur'){st.ask={k:'coeur'};ev('coffre',o.i);return}
  if(o.k==='arme'||o.k==='armure'){if(!o.no)st.ask={k:'equip',i:o.i};return}
  const s=h.bag.find(b=>b.k===o.k&&(o.k==='couteau'||b.n<2)),kn=h.bag.some(b=>b.k===o.k),n=o.k==='couteau'?3:1;
  if(s||h.bag.length<h.sl){if(s)s.n+=n;else h.bag.push({k:o.k,n});rm();ev('prise',o.i,o.k);say(st,kn?`${OBJ[o.k].n}.`:`${OBJ[o.k].n} : ${OBJ[o.k].d[0].toLowerCase()+OBJ[o.k].d.slice(1)}`);return}
  if(!o.no)st.ask={k:'plein',i:o.i};
}
/* objets du sac : j place, c case visée */
function use(st,j,c){
  const h=st.h,b=h.bag[j];if(!b||st.mode!=='play'||st.ask)return false;const near=st.mons.filter(m=>vis(st,m.i)&&m.s!==3);
  if(b.k==='soin'){if(h.hp>=h.mx&&!h.poi){say(st,'Vous êtes en pleine forme.');return false}h.poi=0;heal(st,T(st,'alchimie')?h.mx:Math.ceil(h.mx*.5))}
  else if(b.k==='rage'){h.rage=10+1;ev('rage',h.i)}
  else if(b.k==='ecorce'){h.sh=Math.max(h.sh,8+(st.f>>2));ev('bloc',h.i)}
  else if(b.k==='foudre'){if(!near.length){say(st,'Aucune créature en vue.');return false}for(const m of near){ev('foudre',m.i);wound(st,m,7+st.f*.9,'sort')}}
  else if(b.k==='gel'){if(!near.length){say(st,'Aucune créature en vue.');return false}for(const m of near){m.fz=MON[m.k].boss?3:5;m.w=null;ev('gel',m.i)}}
  else if(b.k==='carte'){st.sn=[...st.t].map((x,i)=>x!=='#'||D8.some(([a,b])=>{const k=i+a+b*W;return k>=0&&k<N&&st.t[k]!=='#'&&Math.abs(X(k)-X(i))<2})?'1':st.sn[i]).join('');ev('carte',h.i);say(st,'Tout l’étage se dessine.')}
  else if(b.k==='tele'){const d=flood(st.t,h.i,i=>!solid(st.t[i])),l=[];for(let i=0;i<N;i++)if(d[i]>9&&st.t[i]==='.'&&free(st,i)&&!st.mons.some(m=>man(m.i,i)<6)&&!st.items.some(o=>o.i===i))l.push(i);if(!l.length){say(st,'Le parchemin grésille, sans effet.');return false}ev('tele',h.i);h.i=h.pi=l[ri(st,l.length)];ev('tele',h.i);look(st)}
  else if(b.k==='couteau'){const m=mAt(st,c);if(!m||!vis(st,c)){say(st,'Choisissez une créature en vue.');return false}ev('jet',h.i,c,'couteau');wound(st,m,4+st.f*.45+3*T(st,'lancer'),'coup')}
  else if(b.k==='bombe'){if(c===undefined||!vis(st,c)||solid(st.t[c])||opaque(st.t[c])||cheb(c,h.i)>5){say(st,'Trop loin, ou hors de vue.');return false}ev('jet',h.i,c,'bombe');const p=pAt(st,c);if(p&&p.k==='tonneau')p.vide=1;boom(st,c,1,10+st.f*1.3+3*T(st,'lancer'),'votre propre bombe')}
  if(--b.n<=0)h.bag.splice(h.bag.indexOf(b),1);
  return turn(st);
}
const wait=st=>st.mode==='play'&&!st.ask&&turn(st);
function down(st){if(st.mode!=='play'||st.ask||st.t[st.h.i]!=='>')return false;st.f++;heal(st,Math.ceil(st.h.mx*.1));st.h.rage=0;st.h.sh=0;st.log=[];build(st);const m=bossOf(st.f);say(st,m?`Étage ${st.f}. Quelque chose d’énorme respire derrière la porte.`:st.f%5===1&&st.f<22?`Étage ${st.f}. ${PAYS[pays(st.f)]} ${pays(st.f)===4?'s’ouvre':'s’ouvrent'} devant vous.`:`Étage ${st.f}. ${['Le silence retombe.','L’air se fait plus lourd.','Des griffes, quelque part.','La lanterne vacille.'][st.f%4]}`);ev('etage',st.f);return true}

/* ---------- choix en attente (st.ask) : [titre, texte, [[libellé, détail, clé, actif],…]] ---------- */
function offer(st){
  const a=st.ask,h=st.h;if(!a)return null;const o=st.items.find(x=>x.i===a.i);
  if(a.k==='talent')return['Niveau '+h.lv,'Vous gagnez 2 points de vie. Choisissez un talent.',a.l.map(k=>[TAL[k][0]+(T(st,k)?' '+'I'.repeat(T(st,k)+1):''),TAL[k][1],k,1])];
  if(a.k==='equip'&&o){if(o.k==='arme')return[armN({k:o.w,p:o.p}),`${ARM[o.w].d} Vous tenez : ${armN(h.w)}. ${ARM[h.w.k].d}`,[['Prendre',`Dégâts ${o.p+ARM[o.w].b} au lieu de ${h.w.p+ARM[h.w.k].b}`,'oui',1],['Laisser','','non',1]]];return[`Armure (${o.p})`,h.ar?`Vous portez une armure (${h.ar}).`:'Vous ne portez pas d’armure.',[['Prendre',`−${o.p} à chaque coup reçu, au lieu de ${h.ar?'−'+h.ar:'rien'}`,'oui',1],['Laisser','','non',1]]]}
  if(a.k==='plein'&&o)return['Sac plein',`Pour ${OBJ[o.k].n.toLowerCase()} (${OBJ[o.k].d.toLowerCase().replace(/\.$/,'')}), il faut laisser quelque chose.`,[...h.bag.map((b,j)=>['Laisser : '+OBJ[b.k].n+(b.n>1?` × ${b.n}`:''),'',j,1]),['Ne rien changer','','non',1]]];
  if(a.k==='marchand'){const p=st.props.find(p=>p.i===a.i);return['Le marchand égaré',`« Tout doit disparaître. Moi aussi, d’ailleurs. » Vous avez ${h.or} pièces.`,[...p.g.map((g,j)=>g.v?null:[(g.k==='arme'?armN({k:g.w,p:g.p}):g.k==='armure'?`Armure (${g.p})`:OBJ[g.k].n)+` · ${g.p2||g.p} pièces`,g.k==='arme'?`${ARM[g.w].d} Vous tenez : ${armN(h.w)}.`:g.k==='armure'?`Vous portez : ${h.ar||'rien'}.`:OBJ[g.k].d,j,h.or>=(g.p2||g.p)]).filter(Boolean),['Partir','','non',1]]]}
  if(a.k==='autel'){const c=20+st.f*3;return['L’autel oublié','Une voix sans bouche propose un marché. Elle n’en propose qu’un.',[['Donner son sang','−5 points de vie, pour toujours, contre un talent','sang',h.mx>12],[`Donner ${c} pièces`,'Toute votre vie vous est rendue, et 2 points de plus','or',h.or>=c],['S’éloigner','','non',1]]]}
  if(a.k==='coeur')return['Le Cœur des Profondeurs','Il bat encore. Vous pouvez remonter à la lumière avec lui, ou descendre plus loin que quiconque.',[['Remonter à la lumière','La partie est gagnée','fin',1],['Continuer vers l’abîme','L’escalier attend','non',1]]];
  st.ask=null;return null;
}
function talents(st){const l=Object.keys(TAL).filter(k=>T(st,k)<TAL[k][2]),o=[];while(o.length<3&&l.length)o.push(l.splice(ri(st,l.length),1)[0]);return o}
function answer(st,k){
  const a=st.ask,h=st.h,q=offer(st);if(!q||!q[2].some(o=>String(o[2])===String(k)&&o[3]))return false;const o=st.items.find(x=>x.i===a.i),rm=()=>st.items.splice(st.items.indexOf(o),1);st.ask=null;
  const gain=k=>{h.tal[k]=T(st,k)+1;if(k==='vigueur'){h.mx+=6;heal(st,6)}if(k==='besace')h.sl++;say(st,`Talent : ${TAL[k][0]}.`);ev('talent',h.i)};
  if(a.k==='talent')gain(k);
  else if(a.k==='equip'){if(k==='oui'){rm();if(o.k==='arme'){st.items.push({k:'arme',w:h.w.k,p:h.w.p,i:h.i,no:1});h.w={k:o.w,p:o.p}}else{if(h.ar)st.items.push({k:'armure',p:h.ar,i:h.i,no:1});h.ar=o.p}ev('prise',h.i,o.k)}else o.no=1}
  else if(a.k==='plein'){if(k==='non')o.no=1;else{const b=h.bag[+k],n=o.k==='couteau'?3:1;rm();st.items.push({k:b.k,i:h.i,no:1});h.bag[+k]={k:o.k,n};ev('prise',h.i,o.k)}}
  else if(a.k==='marchand'&&k!=='non'){const p=st.props.find(p=>p.i===a.i),g=p.g[+k],c=g.p2||g.p;
    if(g.k==='arme'){h.w={k:g.w,p:g.p}}else if(g.k==='armure')h.ar=g.p;else{const s=h.bag.find(b=>b.k===g.k&&(g.k==='couteau'||b.n<2)),n=g.k==='couteau'?3:1;if(s)s.n+=n;else if(h.bag.length<h.sl)h.bag.push({k:g.k,n});else{say(st,'Votre sac est plein.');st.ask=a;return true}}
    h.or-=c;g.v=1;ev('or',h.i,-c);st.ask=a}
  else if(a.k==='autel'&&k!=='non'){const p=st.props.find(p=>p.i===a.i);p.vide=1;p.sec=1;if(k==='sang'){h.mx-=5;h.hp=Math.min(h.hp,h.mx);ev('hurt',h.i,5);st.ask={k:'talent',l:talents(st)}}else{h.or-=20+st.f*3;h.mx+=2;h.poi=0;heal(st,h.mx)}}
  else if(a.k==='coeur'){if(k==='fin'){st.mode='gagne';ev('gagne',h.i)}else{const c=st.items.find(x=>x.k==='coeur');if(c)c.no=1;h.coeur=1;st.items=st.items.filter(x=>x.k!=='coeur');h.mx+=10;heal(st,h.mx);say(st,'Le Cœur bat contre le vôtre : +10 points de vie.')}}
  level(st);return true;
}
function level(st){const h=st.h;if(st.ask||st.mode!=='play'||h.xp<need(h.lv))return;h.xp-=need(h.lv);h.lv++;h.mx+=2;heal(st,2);const l=talents(st);ev('niveau',h.i);if(l.length)st.ask={k:'talent',l}}

/* ---------- le tour des créatures ---------- */
const pw=(st,m)=>{const M=MON[m.k];return M.a*LV[st.d].am*(1+AG*LV[st.d].g*(st.f-(M.boss?5*BOSS.indexOf(m.k)+5:1)))};
const flame=(st,i,n)=>{if(solid(st.t[i])||opaque(st.t[i]))return;const o=st.fire.find(x=>x.i===i);if(o)o.n=Math.max(o.n,n);else st.fire.push({i,n});ev('feu',i)};
const FEU=new Set(['salamandre','dragon']);
function put(st,m,c){
  if(m.k==='salamandre')flame(st,m.i,3);
  m.i=c;if(st.t[c]==='+')setT(st,c,'/');
  if(st.t[c]==='^'&&m.k!=='chauve'&&m.k!=='spectre'){ev('pic',c);wound(st,m,4+st.f*.5,'souffle')}
}
/* renvoie les cases dans une direction jusqu'à l'obstacle */
function ray(st,a,dx,dy,n){const o=[];let i=a;for(let k=0;k<n;k++){i+=dx+dy*W;if(solid(st.t[i])||opaque(st.t[i])||pAt(st,i))break;o.push(i)}return o}
function go(st,m,D,away){
  let b=-1,bv=away?-1:1e9;const here=D[m.i];
  for(const[a,c]of D4){const i=m.i+a+c*W;if(i<0||i>=N||D[i]<0||!free(st,i))continue;if(!away&&here>=0&&D[i]>here)continue;const smart=m.k!=='rat'&&m.k!=='gobelin'&&m.k!=='brute';if((st.t[i]==='^'&&smart||st.fire.some(x=>x.i===i)&&!FEU.has(m.k)))continue;const v=D[i]+rnd(st)*.5;if(away?v>bv:v<bv){bv=v;b=i}}
  if(b>=0&&(!away||D[b]>=here)){put(st,m,b);return true}return false;
}
function summon(st,k,near,n){for(let z=0;z<n;z++){const l=[];for(let i=0;i<N;i++)if(cheb(i,near)<=2&&free(st,i)&&st.t[i]==='.')l.push(i);if(!l.length)return;const i=l[ri(st,l.length)],M=MON[k],h=Math.max(1,Math.round(M.hp*LV[st.d].hm*(1+HG*.6*LV[st.d].g*(st.f-1))));st.mons.push({k,i,hp:h,mh:h,s:1,cd:1,id:++st.id,inv:1});ev('split',near,i)}}
function hitBy(st,m,mult,near){
  const M=MON[m.k];hurt(st,pw(st,m)*(mult||1),M.n,near);
  if(near&&T(st,'riposte')&&st.mode==='play')wound(st,m,2*T(st,'riposte')+(M.ar||0),'riposte');
}
function foe(st,m,D){
  const h=st.h,M=MON[m.k],d=man(m.i,h.i),see=vis(st,m.i);
  if(m.fz>0){m.fz--;m.w=null;return}
  if(m.cd>0){m.cd--;return}
  if(m.s===3){if(cheb(m.i,h.i)<=2&&see){m.s=1;m.nu=1;ev('voit',m.i);ev('pierre',m.i)}return}
  if(m.s===0){if(M.boss){if(see){m.s=1;ev('voit',m.i)}return}if(!T(st,'furtif')&&see&&cheb(m.i,h.i)<=4&&rnd(st)<.13){m.s=1;ev('voit',m.i)}return}
  if(m.s===2){
    if(see&&cheb(m.i,h.i)<=7){m.s=1;m.lo=0;ev('voit',m.i);return}
    if(rnd(st)<.6){const l=D4.map(([a,b])=>m.i+a+b*W).filter(i=>free(st,i)&&st.t[i]!=='^'&&!(st.t[i]==='>'));if(l.length){let i=l.find(i=>i-m.i===m.dr);if(i===undefined||rnd(st)<.15)i=l[ri(st,l.length)];m.dr=i-m.i;put(st,m,i)}}
    return;
  }
  if(see)m.lo=0;else if((m.lo=(m.lo||0)+1)>14&&!M.boss&&!m.inv){m.s=2;m.w=null;return}
  /* un coup annoncé part maintenant */
  if(m.w){
    const w=m.w;if(w.t>1){w.t--;return}m.w=null;const on=w.c.includes(h.i);
    if(w.k==='masse'){ev('choc',w.c,w.k);if(on)hitBy(st,m,1,true);return}
    if(w.k==='tir'){let c=w.c;const o=c.findIndex(i=>i===h.i||mAt(st,i));ev('jet',m.i,o>=0?c[o]:c[c.length-1],m.k==='golem'?'os':'fleche');if(o>=0){if(c[o]===h.i)hitBy(st,m,1);else wound(st,mAt(st,c[o]),pw(st,m),'fleche')}return}
    if(w.k==='marque'){ev('choc',w.c,w.k);if(on)hitBy(st,m,1);for(const o of st.mons.slice())if(o!==m&&!MON[o.k].boss&&w.c.includes(o.i))wound(st,o,pw(st,m)*.7,'sort');return}
    if(w.k==='souffle'){ev('choc',w.c,w.k);if(on)hitBy(st,m,1.25);for(const i of w.c)flame(st,i,3);return}
    if(w.k==='charge'){let e=m.i,hit=false;for(const i of w.c){if(i===h.i){hit=true;break}if(!free(st,i))break;e=i}ev('charge',m.i,e);m.i=e;m.cd=1;if(hit)hitBy(st,m,1.3,true);return}
  }
  m.n=(m.n||0)+1;const ai=M.ai,dx=Math.sign(X(h.i)-X(m.i)),dy=Math.sign(Y(h.i)-Y(m.i));
  const bite=()=>{ev('att',m.i,h.i,m.id);const b=h.hp+h.sh;hitBy(st,m,1,true);if(m.k==='araignee'&&h.hp+h.sh<b&&st.mode==='play'&&!h.poi){h.poi=3;ev('poison',h.i)}};
  const X5=c=>[c,...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>c+a+b*W)].filter(i=>i>=0&&i<N&&!solid(st.t[i])&&!opaque(st.t[i]));
  if(ai==='vol'){
    if(d===1&&rnd(st)<.75){bite();if(st.mons.includes(m)&&!M.boss)go(st,m,D,true);return}
    if(rnd(st)<.35){const l=D4.map(([a,b])=>m.i+a+b*W).filter(i=>free(st,i));if(l.length)put(st,m,l[ri(st,l.length)])}else go(st,m,D);return;
  }
  if(ai==='spectre'){
    if(d===1){bite();return}
    const ax=Math.abs(X(h.i)-X(m.i)),ay=Math.abs(Y(h.i)-Y(m.i));for(const o of(ax>ay?[dx,dy*W]:[dy*W,dx])){const i=m.i+o;if(o&&!mAt(st,i)&&i!==h.i&&!pAt(st,i)){m.i=i;return}}return;
  }
  if(ai==='tir'){
    const l=d>1&&d<8&&see&&line(st,m.i,h.i);
    if(d===1){if(m.n%3&&go(st,m,D,true))return;ev('att',m.i,h.i,m.id);hitBy(st,m,.6,true);return}
    if(l){m.w={k:'tir',c:ray(st,m.i,dx,dy,8)};ev('vise',m.i);return}
    go(st,m,D);return;
  }
  if(ai==='mage'){
    if(d<3&&m.n%3&&go(st,m,D,true))return;
    if(see&&d<9&&(m.q||0)<=0){m.w={k:'marque',c:X5(h.i)};m.q=2;ev('vise',m.i);return}
    m.q=(m.q||0)-1;if(d>5)go(st,m,D);return;
  }
  if(ai==='brute'){if(d===1){m.w={k:'masse',c:[h.i]};ev('vise',m.i);return}go(st,m,D);return}
  if(ai==='charge'){
    if(d===1){bite();return}
    if(d<8&&see&&line(st,m.i,h.i)){m.w={k:'charge',c:ray(st,m.i,dx,dy,8)};ev('vise',m.i);return}
    go(st,m,D);return;
  }
  if(ai==='reine'){
    if(m.n%6===3&&st.mons.length<5){summon(st,'rat',m.i,2);say(st,'La Reine siffle : ses petits accourent.');return}
    if(d===1)bite();else go(st,m,D);return;
  }
  if(ai==='golem'){
    if(cheb(m.i,h.i)<=1){m.w={k:'masse',c:D8.map(([a,b])=>m.i+a+b*W).filter(i=>!solid(st.t[i]))};ev('vise',m.i);return}
    if(d>2&&line(st,m.i,h.i)&&m.n%2){m.w={k:'tir',c:ray(st,m.i,dx,dy,10)};ev('vise',m.i);return}
    go(st,m,D);return;
  }
  if(ai==='liche'){
    if(m.n%7===4&&st.mons.length<4){summon(st,st.f>20?'spectre':'archer',m.i,1);say(st,'La Liche relève un mort.');return}
    if(d<3||m.n%5===0){const l=[];for(let i=0;i<N;i++)if(free(st,i)&&st.t[i]==='.'&&man(i,h.i)>=4&&man(i,h.i)<=7&&Y(i)<15&&D[i]>0)l.push(i);if(l.length){ev('tele',m.i);m.i=l[ri(st,l.length)];ev('tele',m.i)}return}
    if(see){const c=new Set(X5(h.i));for(let k=m.hp<m.mh/2?3:1;k--;){const i=h.i+ri(st,5)-2+(ri(st,5)-2)*W;if(i>0&&i<N&&!solid(st.t[i])&&!D4.some(([a,b])=>h.i+a+b*W===i))for(const j of X5(i))if(!D4.some(([a,b])=>h.i+a+b*W===j))c.add(j)}m.w={k:'marque',c:[...c]};ev('vise',m.i);return}
    go(st,m,D);return;
  }
  if(ai==='dragon'){
    if(d===1&&m.n%3){bite();return}
    if(see&&(d<=6&&m.n%4!==2||d===1)){
      const h1=Math.abs(X(h.i)-X(m.i))>=Math.abs(Y(h.i)-Y(m.i)),u=h1?[dx||1,0]:[0,dy||1],v=h1?[0,1]:[1,0],c=[];
      for(const s of[0,-1,1]){const o=ray(st,m.i+(s?s*(v[0]+v[1]*W):0),u[0],u[1],7);if(s&&solid(st.t[m.i+s*(v[0]+v[1]*W)]))continue;c.push(...(s?o.slice(1):o))}
      m.w={k:'souffle',c,t:2};ev('vise',m.i);say(st,'Le Dragon inspire…');return;
    }
    go(st,m,D);return;
  }
  /* corps à corps */
  if(d===1){bite();return}
  if(m.k==='gargouille'&&m.n%3===0)return;
  go(st,m,D);
}
function turn(st){
  const h=st.h,L=LV[st.d];st.turn++;st.ft++;look(st);
  if(h.oil>0){h.oil=Math.max(0,h.oil-L.hu*(1-.22*T(st,'lanterne')));if(h.oil===0)say(st,'La lanterne s’éteint. Le froid vous gagne.');else if(h.oil<90&&h.oil+L.hu>=90)say(st,'La lanterne faiblit : trouvez de l’huile.')}
  if(st.t[h.i]==='^'){ev('pic',h.i);hurt(st,3+st.f*.3,'des pointes',0,1)}
  if(h.poi>0){h.poi--;hurt(st,Math.ceil(1+st.f/9),'le poison',0,1)}
  if(h.rage>0)h.rage--;
  if(h.oil>0){if(++h.rg>=16){h.rg=0;if(!h.poi&&h.hp>0&&h.hp<h.mx)h.hp++}}else if(st.ft%7===0)hurt(st,1,'le froid et l’obscurité',0,1);
  for(const p of st.props.slice())if(p.m>0&&!p.vide&&--p.m===0)barrel(st,p);
  if(st.mode==='play'){
    const D=flood(st.t,h.i,i=>!solid(st.t[i])&&!pAt(st,i));
    for(const m of st.mons.slice()){if(st.mode!=='play')break;if(st.mons.includes(m))foe(st,m,D)}
  }
  for(const x of st.fire){if(x.i===h.i)hurt(st,2+st.f*.12,'les flammes',0,1);const m=mAt(st,x.i);if(m&&!FEU.has(m.k)&&m.s!==3)wound(st,m,3+st.f*.3,'souffle');x.n--}
  st.fire=st.fire.filter(x=>x.n>0);
  if(st.mode==='play'){
    look(st);level(st);
    /* s'attarder attire du monde */
    if(!st.boss&&st.ft%130===0&&st.ft<=520){const f=st.f,l=Object.entries(MON).filter(([,m])=>f>=m.f[0]&&f<=m.f[1]&&m.ai!=='gargouille'),k=l[ri(st,l.length)][0],c=[];for(let i=0;i<N;i++)if(st.t[i]==='.'&&free(st,i)&&!vis(st,i)&&man(i,h.i)>9)c.push(i);if(c.length){const x=Math.round(MON[k].hp*L.hm*(1+HG*LV[st.d].g*(f-1)));st.mons.push({k,i:c[ri(st,c.length)],hp:x,mh:x,s:1,cd:0,id:++st.id});say(st,'Quelque chose vous a entendu.')}}
    st.vus=st.vus||{};for(const m of st.mons)if(vis(st,m.i))m.vu=1;for(const m of st.mons)if(vis(st,m.i)&&m.s!==3&&!st.vus[m.k]){st.vus[m.k]=1;say(st,`${Cap(MON[m.k].n)}. ${MON[m.k].t}`)}
  }
  return true;
}
/* cases frappées à la fin du prochain tour */
function danger(st){const s=new Set();for(const m of st.mons)if(m.w&&(m.w.t||1)<=1&&!(m.fz>0))for(const i of m.w.c)s.add(i);for(const p of st.props)if(p.m===1&&!p.vide)for(let i=0;i<N;i++)if(cheb(i,p.i)<=1)s.add(i);for(const x of st.fire)s.add(x.i);return s}
/* chemin du héros vers un ensemble de cases, par ce qu'il connaît ; renvoie la suite des cases ou null */
/* une créature endormie qu'on a déjà vue reste sur le chemin, même hors de vue : sans cela, la marche ferait des allers-retours */
const seen=(st,m)=>m&&(vis(st,m.i)||m.vu&&(m.s===0||m.s===3));
function route(st,goal,o){
  const h=st.h.i,from=new Int16Array(N).fill(-1),q=[h];from[h]=h;const bad=danger(st);
  for(let k=0;k<q.length;k++){const c=q[k];if(c!==h&&goal(c)){const p=[];for(let i=c;i!==h;i=from[i])p.push(i);return p.reverse()}
    if(c!==h&&(pAt(st,c)||seen(st,mAt(st,c))))continue;
    for(const[a,b]of D4){const n=c+a+b*W;if(n<0||n>=N||from[n]>=0||st.sn[n]!=='1'||solid(st.t[n])||(st.t[n]==='^'||bad.has(n))&&!goal(n))continue;if(st.t[n]==='>'&&o&&!goal(n)&&0)continue;from[n]=c;q.push(n)}}
  return null;
}
const foes=st=>st.mons.filter(m=>vis(st,m.i)&&m.s!==3);
/* exploration : ce qui reste à voir ou à prendre, au plus près */
const known=(st,i)=>st.sn[i]==='1';
function explore(st){
  const it=new Map(st.items.map(o=>[o.i,o])),h=st.h;
  const p=route(st,i=>{const o=it.get(i);if(o&&!o.no)return true;if(st.t[i]==='^')return false;if(pAt(st,i))return pAt(st,i).k==='coffre'&&!pAt(st,i).vide;for(const[a,b]of D4){const n=i+a+b*W;if(n>=0&&n<N&&!known(st,n))return true}return false});
  return p||route(st,i=>st.t[i]==='>'&&i!==h.i)||(st.t[h.i]==='>'?null:route(st,i=>{const m=mAt(st,i);return m&&(seen(st,m)||MON[m.k].boss)}));
}

/* ---------- dessins originaux, en tracés 48 × 48 ----------
   Chaque dessin est une liste [couleur, tracé, option] ; un contour sombre commun les rassemble. Option 1 : pas de contour. */
const C=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`,E=(x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`,R4=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
const INK='#15121d',eyes=(x,y,g,r,c)=>[[c||'#fff',C(x,y,r)+C(x+g,y,r),1],[INK,C(x+r*.3,y+.2,r*.55)+C(x+g+r*.3,y+.2,r*.55),1]],glow=(x,y,g,r,c)=>[[c,C(x,y,r)+C(x+g,y,r),1],['#fff',C(x,y,r*.4)+C(x+g,y,r*.4),1]];
const D={
hero:[['#2b7a84','M13 43Q11 27 18 20h13Q37 27 36 43Q24 46 13 43Z'],['#1e5a66','M13 43Q11 27 18 20h5Q19 30 21 44.500Q16 44 13 43Z',1],['#e8b04a','M16 33h18v3H16Z',1],['#3a9ea3','M12 21Q9 6 25 5Q38 7 36 20Q31 27 24 27Q16 27 12 21Z'],['#55bdbb','M14 14Q17 7 25 7Q20 9 18 15Z',1],['#f4cda5',E(27,18,7,6.500)],...eyes(25,18,6,1.900),['#c98f63','M24 22.500q3 1.600 6 0v1q-3 1.600-6 0Z',1]],
rat:[['#d98f9a','M10 36Q2 36 4 27Q6 32 12 32Z'],['#8d7f86','M9 38Q8 24 22 23Q34 22 41 31Q43 36 37 38Z'],['#a8999f','M14 30Q18 25 27 26Q20 28 17 33Z',1],['#d98f9a',C(29,23,4)],['#d98f9a','M41 32l4 1l-4 2Z',1],['#f4d7c8','M16 38h4v3h-4ZM30 38h4v3h-4Z'],...glow(36,30,0,1.800,'#ff5b4a')],
chauve:[['#5a3f78','M24 25Q16 12 3 15Q8 20 7 28Q12 25 15 30Q19 27 24 33Q29 27 33 30Q36 25 41 28Q40 20 45 15Q32 12 24 25Z'],['#76559b','M24 25Q17 15 8 17Q14 20 15 26Q19 24 24 30Q29 24 33 26Q34 20 40 17Q31 15 24 25Z',1],['#7d5ca3','M17 15l3 6h8l3-6l2 12Q31 35 24 35Q17 35 15 27Z'],...glow(21,26,6,1.900,'#ffd34a'),['#fff','M21 31l1.500 3l1.500-3ZM24.500 31l1.500 3l1.500-3Z',1]],
gobelin:[['#7a5230','M15 42V30h18v12Z'],['#5f3e22','M15 38h18v4H15Z',1],['#74a83f','M14 20L2 15Q5 25 14 27ZM34 20l12-5Q43 25 34 27Z'],['#86bd4a','M12 21Q12 8 24 8Q36 8 36 21Q36 32 24 32Q12 32 12 21Z'],['#a3d565','M16 15Q19 10 25 10Q20 13 19 18Z',1],...eyes(19,20,10,2.800,'#ffe680'),['#3f6420','M18 27q6 3.500 12 0v1.600q-6 3-12 0Z',1],['#fff','M20 28l1.300 3l1.300-3ZM26 28.200l1.300 3l1.300-3Z',1],['#b9b2a6','M37 22l3-1l4 16l-3 1Z'],['#6b4a2d','M39 37l6-1.500l.6 2.400l-6 1.500Z']],
archer:[['#e9e2cf','M17 42l1-14h12l1 14h-4l-2-8h-2l-2 8Z'],['#cfc6ae','M19 28h10v2H19ZM19 32h10v2H19Z',1],['#efe9d8','M13 17Q13 6 24 6Q35 6 35 17Q35 22 32 24v4H16v-4Q13 22 13 17Z'],['#fffdf4','M16 13Q19 8 25 8Q20 10 19 15Z',1],[INK,E(20,17,3,3.400)+E(29,17,3,3.400)+'M23.500 21.500h2l-1 2.500Z',1],['#ff9a4a',C(20,17.500,1.200)+C(29,17.500,1.200),1],['#8a5a2f','M40 10Q50 24 40 40l-2-1Q45 24 38 11Z'],['#d8d2c4','M38.500 11h1v28h-1Z',1]],
gelee:[['#3fae8e','M6 38Q4 18 24 15Q44 18 42 38Q42 42 24 42Q6 42 6 38Z'],['#69d6b2','M11 32Q11 20 24 18Q16 23 16 33Q13 35 11 32Z',1],['#2b8a70','M8 38q16 5 32 0q-1 3-16 3t-16-3Z',1],...eyes(20,28,10,3),['#1c5f4d','M21 34q4 3 8 0v1.500q-4 3-8 0Z',1],['#a8f2d8',C(33,23,2)+C(14,24,1.300),1]],
araignee:[['#3a2f45','M22 26L8 14L3 22l2 1l4-6l12 12ZM26 26L40 14l5 8l-2 1l-4-6l-12 12ZM21 30L6 27L2 38l2 .6L8 30l13 3ZM27 30l15-3l4 11l-2 .6L40 30l-13 3Z'],['#5a486b',E(24,33,11,10)],['#77628c','M17 29Q20 24 26 25Q20 27 19 33Z',1],['#c8443e','M24 32l3 4l-3 5l-3-5Z',1],['#6b567e',E(24,20,7.500,6.500)],...glow(21,20,6,1.900,'#ff6a5a'),...glow(22.500,16.500,3,1,'#ff6a5a'),['#efe9d8','M21 25l1.500 4l1-4ZM27 25l-1.500 4l-1-4Z',1]],
brute:[['#6b4a2d','M38 6l6 1l1 12l-3 22h-4l1-22l-3-9Z'],['#8c8791','M36 4h10v13H36Z'],['#a9a4af','M37 5h4v11h-4Z',1],['#a45b45','M7 42Q5 22 14 19h18Q41 22 38 42Z'],['#bf7257','M11 32Q11 23 17 21Q15 28 16 35Z',1],['#5b4632','M8 34h30v8H7Z'],['#e8b04a',C(23,36,2.500),1],['#b86a50','M13 15Q13 5 23 5Q33 5 33 15Q33 24 23 24Q13 24 13 15Z'],['#8c4a37','M15 11h16v2.500H15Z',1],...eyes(19,15.500,8,1.900,'#ffe680'),['#fff','M17 20l1.500-4l1.500 4ZM26 20l1.500-4l1.500 4Z',1],['#7a3b2b','M17 20h12v1.500H17Z',1]],
spectre:[['#8fb4d8','M10 42Q8 8 24 7Q40 8 38 42l-5-4l-4 5l-5-5l-5 5l-4-5Z'],['#c4def2','M14 28Q13 12 23 10Q18 16 18 30Q16 34 14 28Z',1],[INK,E(20,20,2.800,4)+E(30,20,2.800,4)+E(25,29,2.600,3.600),1],['#b9f3ff',C(20,20.500,1.200)+C(30,20.500,1.200),1]],
mage:[['#7a5230','M39 10h2.600v32H39Z'],['#7d3fae','M11 43Q12 26 19 22h11Q37 26 37 43Q24 46 11 43Z'],['#5f2d88','M11 43Q12 26 19 22h4Q18 32 20 45Q15 44 11 43Z',1],['#2a1c38',E(24.500,20,7.500,7)],...glow(22,20,6,2,'#ff7ad8'),['#8f4cc4','M9 18Q24 24 40 18Q31 14 28 2Q19 8 18 15Q12 16 9 18Z'],['#e8b04a','M17 13.500q7 3 13.500 0l.8 2.300q-7.500 3-15 0Z',1],['#ff9be4',C(40.300,8,4.200)],['#fff',C(39,6.800,1.300),1]],
gargouille:[['#77808a','M16 26L2 10Q3 26 10 34ZM32 26L46 10Q45 26 38 34Z'],['#959fa9','M13 42Q10 26 18 22h12Q38 26 35 42Z'],['#b3bcc4','M16 34Q15 27 20 25Q18 31 19 37Z',1],['#8b959f','M15 9l3 5h12l3-5l2 11Q34 28 24 28Q14 28 13 20Z'],['#5f6871','M16 16l6 2v1.500l-6-1.500ZM32 16l-6 2v1.500l6-1.500Z',1],...glow(20,20,8,1.900,'#ffb03a'),['#5f6871','M20 24h8v1.400h-8ZM15 40h6v2h-6ZM27 40h6v2h-6Z',1]],
salamandre:[['#d8501f','M4 30Q2 40 12 42H36Q45 41 44 31Q43 24 35 24Q30 24 27 29Q22 34 14 34Q9 34 9 29Q9 24 4 22Q8 26 4 30Z'],['#f7a23a','M12 40Q24 41 32 34Q36 30 40 31Q40 39 34 40Z',1],['#ffd34a','M16 33l2-7l4 6ZM23 31l3-8l3 5ZM31 24l4-9l3 9Z'],...eyes(37,29,0,2.600,'#fff3b0'),['#7a2a10','M38 35l6-1v1.500l-6 1ZM16 42h5v2h-5ZM30 42h5v2h-5Z',1]],
chevalier:[['#8f2233','M13 22Q6 32 8 43h10V22Z'],['#3b4150','M14 43V27h20v16Z'],['#555d70','M17 28h6v13h-6Z',1],['#4a5162','M13 26Q12 7 24 7Q36 7 35 26Z'],['#6a7388','M16 20Q16 10 23 9Q19 14 20 25h-4Z',1],['#12101a','M17 17h15v4H17ZM23 21h3v5h-3Z',1],...glow(21,19,7,1.500,'#ff4a4a'),['#c2354a','M24 7Q26 0 36 3Q31 5 29 9Z'],['#c9ced9','M38 14l4-6l2 7l-1 18h-4Z'],['#e8b04a','M35 32h11v2.500H35ZM39.500 34.500h3V40h-3Z']],
mimic:[['#8a5326','M6 26h36v16H6Z'],['#6d3f1b','M6 36h36v6H6Z',1],['#a8672f','M6 18Q6 7 14 6h20Q42 7 42 18v3H6Z'],['#5a1424','M8 21h32v6H8Z',1],['#fff','M9 20l3 5l3-5l3 5l3-5l3 5l3-5l3 5l3-5l3 5l3-5ZM10 29l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4l3-4l3 4Z',1],['#e8b04a','M21 7h6v8h-6ZM6 28h36v2H6Z',1],...glow(16,13,16,2.400,'#ff5b4a'),['#e0536a','M20 27h8v8q-4 4-8 0Z']],
reine:[['#d98f9a','M8 40Q-1 38 2 25Q5 34 12 34Z'],['#75616c','M7 42Q5 20 23 18Q38 18 44 31Q46 40 38 42Z'],['#927c88','M13 30Q17 22 27 22Q19 26 17 35Z',1],['#d98f9a',C(27,18,5)+C(37,20,4)],['#75616c','M25 30Q26 20 35 21Q43 23 46 32Q42 37 34 37Q27 37 25 30Z'],['#e8b04a','M26 19l-1-10l5 4l3-7l3 7l5-3l-2 10Q33 17 26 19Z'],['#e0536a',C(33,15,1.600),1],...glow(33,28,6,2.200,'#ff4a4a'),['#fff','M39 34l1.500 4l1.500-4Z',1],['#f4d7c8','M14 42h5v3h-5ZM31 42h5v3h-5Z']],
golem:[['#d8cfb6','M4 24Q2 16 9 15h5v14H7ZM44 24Q46 16 39 15h-5v14h7Z'],['#efe9d8','M3 28h9v12H3ZM36 28h9v12h-9Z'],['#d8cfb6','M12 44V20h24v24h-8v-7h-8v7Z'],['#b8ae92','M15 24h18v2.500H15ZM15 29h18v2.500H15ZM15 34h18v2H15Z',1],['#efe9d8','M13 12Q13 2 24 2Q35 2 35 12v6q-3 4-11 4t-11-4Z'],['#fffdf4','M16 9Q19 4 25 4Q20 6 19 12Z',1],[INK,E(19,12,3.200,3.600)+E(29,12,3.200,3.600)+'M17 18h14v1.400H17Z',1],...glow(19,12.500,10,1.700,'#6affd0')],
liche:[['#e8b04a','M40 6h2.600v37H40Z'],['#2e5a52','M8 44Q9 24 18 20h12Q39 24 39 44Q24 47 8 44Z'],['#1f423c','M8 44Q9 24 18 20h4Q16 30 18 45.500Q12 45 8 44Z',1],['#6affd0','M22 30h4v14h-4Z',1],['#e4ecd8','M14 15Q14 6 24 6Q34 6 34 15Q34 20 31 22v4H17v-4Q14 20 14 15Z'],[INK,E(20,16,3,3.300)+E(29,16,3,3.300)+'M19 23h11v1.200H19Z',1],...glow(20,16.500,9,1.700,'#6affd0'),['#e8b04a','M13 9l1-8l5 4l5-5l5 5l5-4l1 8Q24 5 13 9Z'],['#6affd0',C(41.300,6,4.500)],['#fff',C(40,4.600,1.400),1]],
dragon:[['#8f2130','M18 24L2 6Q1 22 7 32ZM30 24L46 6Q47 22 41 32Z'],['#b83a3a','M15 24L5 11Q5 22 9 29ZM33 24l10-13Q43 22 39 29Z',1],['#c23b34','M10 44Q7 28 17 22h14Q41 28 38 44Z'],['#f0b65a','M17 44Q15 30 24 27Q33 30 31 44Z',1],['#c88c38','M17.500 34h13v1.500h-13ZM16.500 39h15v1.500h-15Z',1],['#d4483d','M12 14l-3-11l7 5h16l7-5l-3 11Q37 28 24 29Q11 28 12 14Z'],['#e86a55','M16 12Q19 8 25 9Q20 11 19 16Z',1],...glow(18,16,12,2.500,'#ffe14a'),[INK,C(21,23,1)+C(27,23,1),1],['#fff','M17 26l1.500 4l1.500-3ZM31 26l-1.500 4l-1.500-3Z',1]],
/* armes, tenues à droite */
epee:[['#dfe5ee','M23 4l3 4v22h-6V8Z'],['#fff','M22 8h1.500v22H22Z',1],['#e8b04a','M14 30h18v4H14Z'],['#7a5230','M21 34h4v8h-4Z'],['#e8b04a',C(23,43,2.500)]],
dague:[['#dfe5ee','M23 12l3.500 5v13h-7V17Z'],['#fff','M22 17h1.500v13H22Z',1],['#8f4cc4','M16 30h14v4H16Z'],['#4a2f63','M21 34h4v9h-4Z']],
hache:[['#7a5230','M21.500 5h4v40h-4Z'],['#c9ced9','M25 8Q38 6 41 20Q36 27 25 24ZM22 8Q9 6 6 20Q11 27 22 24Z'],['#fff','M38 11Q41 15 41 20l-3 3Q39 16 36 10ZM9 11Q6 15 6 20l3 3Q8 16 11 10Z',1]],
lance:[['#8a5a2f','M21.500 14h4v32h-4Z'],['#dfe5ee','M23.500 1l6 10l-6 8l-6-8Z'],['#fff','M23.500 3v14l-5-6Z',1],['#c2354a','M20 19h7l3 7l-6-3l-7 3Z']],
marteau:[['#7a5230','M21.500 16h4v29h-4Z'],['#8c8791','M8 5h31v15H8Z'],['#b3aeb9','M10 6h27v5H10Z',1],['#e8b04a','M14 5h3v15h-3ZM30 5h3v15h-3Z',1]],
/* objets */
soin:[['#c9a26a','M19 5h10v6H19Z'],['#dcebf5','M20 10h8v8q10 5 10 15q0 11-14 11T10 33q0-10 10-15Z'],['#e04a5a','M12 31h24q1 11-12 11T12 31Z',1],['#ff8a94','M15 33q1 5 5 6q-6 0-7-6Z',1],['#fff','M16 26q2-5 6-6v1.500q-3 1.500-4 5Z',1]],
rage:[['#c9a26a','M19 5h10v6H19Z'],['#dcebf5','M20 10h8v8q10 5 10 15q0 11-14 11T10 33q0-10 10-15Z'],['#f28a2a','M12 31h24q1 11-12 11T12 31Z',1],['#ffd34a','M24 29l5 8h-3l1 4l-6-6h3Z',1],['#fff','M16 26q2-5 6-6v1.500q-3 1.500-4 5Z',1]],
ecorce:[['#c9a26a','M19 5h10v6H19Z'],['#dcebf5','M20 10h8v8q10 5 10 15q0 11-14 11T10 33q0-10 10-15Z'],['#5f9a3f','M12 31h24q1 11-12 11T12 31Z',1],['#b4d98a','M24 30q6 2 5 9q-7 0-5-9Z',1],['#fff','M16 26q2-5 6-6v1.500q-3 1.500-4 5Z',1]],
tele:[['#efe2c0','M10 11h28v28H10Z'],['#d8c79c','M7 8h34v6H7ZM7 36h34v6H7Z'],['#4a5fd0','M24 17a8 8 0 1 0 7 12a7 7 0 1 1-7-12Z',1]],
foudre:[['#efe2c0','M10 11h28v28H10Z'],['#d8c79c','M7 8h34v6H7ZM7 36h34v6H7Z'],['#e09a1a','M26 15l-9 12h6l-2 8l10-12h-6Z',1]],
gel:[['#efe2c0','M10 11h28v28H10Z'],['#d8c79c','M7 8h34v6H7ZM7 36h34v6H7Z'],['#2f9ac4','M23 15h2v20h-2ZM15.500 20.800l1-1.700l17 9.800l-1 1.700ZM32.500 19.100l1 1.700l-17 9.800l-1-1.700Z',1]],
carte:[['#efe2c0','M5 12l12-4l14 4l12-4v28l-12 4l-14-4l-12 4Z'],['#d8c79c','M17 8l14 4v28l-14-4Z',1],['#c2354a','M33 18l2-2l2 2l2-2l1.500 1.500l-2 2l2 2L39 23l-2-2l-2 2l-1.500-1.500l2-2Z',1],['#8a6a3a','M9 32l4-5l1.500 1l-4 5ZM16 25l4-1l.4 1.800l-4 1ZM23 24l5-2l.7 1.700l-5 2Z',1]],
couteau:[['#dfe5ee','M10 6l6 3l13 19l-6 4Z'],['#fff','M12 8l2 1l12 18l-2 1Z',1],['#c2354a','M20 32l10-7l2 3l-10 7Z'],['#3b2b20','M27 33l5-3l6 9l-5 3Z']],
bombe:[['#c9a26a','M29 10Q34 3 40 8l-1.500 2Q34 7 31 13Z'],['#3b4150',C(22,28,14.500)],['#6a7388','M12 25Q14 17 22 16Q16 20 15 28Q12 29 12 25Z',1],['#555d70','M25 11l7 5l-3 4l-7-5Z'],['#ffd34a',C(41,8,3)],['#ff7a2c',C(41,8,1.500),1]],
or:[['#d89a2a',C(17,32,9)],['#f5c94f',C(17,30.500,8),1],['#d89a2a',C(31,33,8.500)],['#f5c94f',C(31,31.500,7.500),1],['#d89a2a',C(24,20,9)],['#ffdd6e',C(24,18.500,8),1],['#c98a1e','M23 13h2v11h-2Z',1]],
huile:[['#8c8791','M18 4h12v5H18Z'],['#d8972e','M14 16Q14 9 20 9h8Q34 9 34 16v24q0 4-4 4H18q-4 0-4-4Z'],['#ffd98a','M17 17q0-5 4-6v28q-4 0-4-4Z',1],['#fff1cc','M19 24h10v11H19Z',1],['#e0701a','M24 24.500q5 5 2 9h-4q-3-4 2-9Z',1]],
armure:[['#8792a8','M8 12l10-5q6 5 12 0l10 5l-4 10l-3-1v20H15V21l-3 1Z'],['#aab5ca','M17 10l3 1v28h-3Z',1],['#5f6a80','M23 14h2v26h-2ZM15 30h18v2H15Z',1],['#e8b04a',C(24,20,2.500),1]],
coeur:[['#e0344e','M24 43Q4 29 6 17Q9 6 19 9Q23 11 24 15Q25 11 29 9Q39 6 42 17Q44 29 24 43Z'],['#ff8a9a','M10 20Q10 12 17 12Q12 16 13 25Q10 24 10 20Z',1],['#ffd34a','M24 19l3 6l6 1l-4.500 4l1.200 6l-5.700-3l-5.700 3l1.200-6L15 26l6-1Z',1]],
souffle:[['#dfe5ee','M15 22L1 12Q1 24 6 30Q10 34 17 33ZM33 22L47 12Q47 24 42 30Q38 34 31 33Z'],['#e0344e','M24 41Q11 31 12 21Q14 13 20 15Q23 16 24 20Q25 16 28 15Q34 13 36 21Q37 31 24 41Z'],['#ff8a9a','M15 23Q15 18 19 18Q17 21 18 27Q15 26 15 23Z',1]],
/* mobilier */
coffre:[['#8a5326','M6 22h36v19H6Z'],['#6d3f1b','M6 35h36v6H6Z',1],['#a8672f','M6 22Q6 9 15 8h18Q42 9 42 22Z'],['#c4813f','M10 18Q11 11 17 10.500h6V12Q14 12 13 19Z',1],['#e8b04a','M6 21h36v3H6ZM20 17h8v12h-8Z'],[INK,C(24,22,1.700)+'M23 22h2v5h-2Z',1]],
vide:[['#8a5326','M6 24h36v17H6Z'],['#6d3f1b','M6 35h36v6H6Z',1],['#2a1a10','M8 20h32v7H8Z'],['#7d4a20','M6 8h36v11H6Z'],['#e8b04a','M6 25h36v2.500H6Z',1]],
tonneau:[['#8a4a2a','M11 9Q24 5 37 9Q42 24 37 41Q24 45 11 41Q6 24 11 9Z'],['#a8603a','M15 9Q19 7.500 22 7.500Q18 24 22 43Q18 42.500 15 42Q11 24 15 9Z',1],['#4a4550','M9 15Q24 19 39 15l.6 3.500Q24 22.500 8.500 18.500ZM8.500 31.500Q24 35.500 39.500 31.500L39 35Q24 39 9 35Z',1],['#ffd34a','M24 20l5 8h-10Z',1],[INK,'M23.500 22.500h1.200v3h-1.200ZM23.500 26.200h1.200v1h-1.200Z',1]],
source:[['#8c97a5','M5 28Q5 21 24 21T43 28L40 40Q36 44 24 44T8 40Z'],['#aab5c2','M9 32Q9 38 13 41Q17 43 20 43Q11 38 11 32Z',1],['#2f8fc0',E(24,28,15,4.500)],['#8fdcf5','M14 27q5-2.500 10-1t10-.5q-4 3.500-10 2.500t-10-1Z',1],['#8fdcf5','M22.500 27Q23 14 17 11Q25 10 25.500 27Z'],['#d8f6ff',C(16,12,2)+C(30,17,1.500)+C(33,22,1.100),1]],
sec:[['#8c97a5','M5 28Q5 21 24 21T43 28L40 40Q36 44 24 44T8 40Z'],['#aab5c2','M9 32Q9 38 13 41Q17 43 20 43Q11 38 11 32Z',1],['#4a525e',E(24,28,15,4.500)]],
marchand:[['#5a3a22','M8 14h12v26H8Z'],['#b5563f','M12 43Q12 27 19 22h12Q38 27 38 43Q24 46 12 43Z'],['#8f3f2c','M12 43Q12 27 19 22h4Q17 32 20 45Q15 44 12 43Z',1],['#e9e2cf','M19 25Q25 36 31 25l-1 12q-5 5-10 0Z'],['#f0c49a',E(25,18,8,7.500)],...eyes(22.500,17,6.500,1.700),['#e6a67c',C(27,20.500,2),1],['#d8a23a','M13 13Q14 3 25 3T37 13Q25 9 13 13Z'],['#f2c55c','M10 14Q25 7 40 14l-1 2Q25 10 11 16Z']],
autel:[['#5d5470','M8 44l3-10h26l3 10Z'],['#776c8e','M11 24h26v11H11Z'],['#94879f','M6 17h36v8H6Z'],['#b3a6c0','M8 18.500h32v2H8Z',1],['#c06aff','M24 3q7 6 2.500 13h-5Q17 9 24 3Z'],['#f0d6ff','M24 8q3 4 1 8h-2q-2-4 1-8Z',1],['#c06aff','M22 27h4v5h-4Z',1]],
autelvide:[['#5d5470','M8 44l3-10h26l3 10Z'],['#776c8e','M11 24h26v11H11Z'],['#94879f','M6 17h36v8H6Z'],['#b3a6c0','M8 18.500h32v2H8Z',1]]
};
/* tuiles : couleurs de chaque contrée [sol, joint, sol clair, dessus du mur, face du mur, joint du mur, arête] */
const PAL=[
  ['#5b5468','#474156','#675f76','#241f30','#7d7390','#5d556f','#9a8fb0'],
  ['#5f5a48','#4b4738','#6d6753','#262318','#948a68','#6f674c','#b3a880'],
  ['#3d5468','#2f4355','#476179','#131f2c','#4f7d99','#3a6079','#76b3cf'],
  ['#5e4640','#493531','#6d524a','#241413','#8d5a48','#693f33','#b87a5e'],
  ['#46385f','#362a4c','#53436f','#150d24','#6b4d92','#50376f','#9a74c4']
];
const svg=(k,x)=>`<svg viewBox="0 0 48 48" aria-hidden="true"${x||''}>${D[k].map(([c,p,o])=>o?'':`<path d="${p}" fill="${INK}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`).join('')}${D[k].map(([c,p])=>`<path d="${p}" fill="${c}"/>`).join('')}</svg>`;
const icoOf=o=>o.k==='arme'?o.w:o.k;

/* ---------- préférences, sons ---------- */
const PREF='casse-tete.profondeurs';let pref={son:1};try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},DORD=Object.keys(LV),daySeed=(dy,d)=>(dy*37+DORD.indexOf(d)*1973+977)%2147480000;
let ac=null,mast=null,nbuf=null;
function audio(){if(!pref.son)return;try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();mast=ac.createGain();mast.gain.value=.5;mast.connect(ac.destination)}if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){ac=null}}
function tone(type,f0,f1,t,v,at){const t0=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+t);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0008,t0+t);o.connect(g);g.connect(mast);o.start(t0);o.stop(t0+t+.02)}
function hiss(f0,f1,t,v,at){if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const t0=ac.currentTime+(at||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f0,t0);b.frequency.exponentialRampToValueAtTime(f1,t0+t);g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.0008,t0+t);s.connect(b);b.connect(g);g.connect(mast);s.start(t0,Math.random()*.5);s.stop(t0+t+.02)}
const SON={
  step:()=>hiss(260,140,.05,.12),slash:()=>hiss(1800,600,.1,.22),hit:()=>{tone('triangle',190,70,.1,.24);hiss(900,300,.06,.2)},die:()=>{tone('square',220,60,.18,.07);hiss(700,160,.18,.18)},
  hurt:()=>{tone('sawtooth',150,60,.2,.15);hiss(1500,400,.12,.2)},heal:()=>{tone('sine',440,660,.18,.12);tone('sine',660,990,.22,.1,.1)},bloc:()=>tone('square',900,500,.07,.06),miss:()=>hiss(900,2400,.12,.16),
  boom:()=>{tone('sine',110,30,.5,.45);hiss(900,90,.5,.5)},jet:()=>hiss(1200,2600,.12,.18),foudre:()=>{hiss(4000,600,.25,.3);tone('sawtooth',900,90,.2,.09)},gel:()=>{tone('sine',1500,2300,.25,.07);tone('sine',1900,2900,.25,.05,.05)},
  tele:()=>{tone('sine',300,1200,.25,.1);tone('sine',450,1800,.25,.06,.05)},voit:()=>tone('square',500,720,.08,.05),vise:()=>tone('triangle',330,480,.14,.12),choc:()=>{tone('sine',130,45,.22,.35);hiss(600,160,.16,.28)},pic:()=>hiss(3000,1200,.08,.25),
  feu:()=>hiss(500,1100,.18,.12),or:()=>{tone('sine',1250,1250,.08,.09);tone('sine',1660,1660,.16,.09,.06)},prise:()=>tone('triangle',520,780,.1,.13),huile:()=>{tone('sine',300,520,.2,.12);hiss(500,1500,.25,.1)},coffre:()=>{hiss(400,900,.14,.2);tone('triangle',440,880,.22,.1,.1)},
  niveau:()=>[523,659,784,1047].forEach((f,i)=>tone('triangle',f,f,.22,.11,i*.07)),talent:()=>tone('triangle',784,1175,.25,.12),etage:()=>{tone('sine',220,82,.6,.25);hiss(300,90,.5,.15)},souffle:()=>[330,440,554,880].forEach((f,i)=>tone('sine',f,f,.4,.12,i*.09)),
  mort:()=>[330,262,196,131].forEach((f,i)=>tone('triangle',f,f*.97,.4,.16,i*.17)),gagne:()=>[523,659,784,1047,1319].forEach((f,i)=>tone('triangle',f,f,.5,.13,i*.12)),door:()=>{tone('triangle',95,130,.12,.16);hiss(300,500,.1,.14)},meche:()=>hiss(3500,5000,.35,.1),
  poison:()=>tone('sine',260,180,.25,.1),rage:()=>tone('sawtooth',90,240,.3,.12),carte:()=>hiss(1200,2600,.2,.14),pierre:()=>hiss(300,120,.3,.3),charge:()=>{hiss(300,900,.18,.3);tone('sine',90,60,.2,.3)},att:()=>hiss(1000,400,.07,.14)
};
const sound=n=>{if(pref.son&&ac&&ac.state==='running'&&SON[n])try{SON[n]()}catch(e){}};

/* ---------- affichage ---------- */
let box=null,cv=null,cx=null,VW=0,VH=0,ts=40,dpr=1,LT=new Float32Array(N),fogC=null,fogX=null,fogD=null;
let ent=new Map(),fx=[],cam={x:0,y:0,s:0},shake=0,red=0,fade=0,last=0,raf=0,own=null,seq=0,logT=0,logN=-1,sel=-1,aim=-1,panel='',auto=null,hold=null,hoverC=-1;
const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const SP=new Map(); /* dessins mis en image, à la taille voulue */
function sprite(k,px,white){const key=k+px+(white?'w':'');let c=SP.get(key);if(c)return c;c=document.createElement('canvas');const n=Math.ceil(px*dpr);c.width=c.height=n;const x=c.getContext('2d');x.scale(n/48,n/48);x.lineJoin='round';x.lineWidth=3.4;const L=D[k];x.strokeStyle=x.fillStyle=white?'#fff':INK;for(const[,p,o]of L)if(!o){const q=new Path2D(p);x.stroke(q);x.fill(q)}if(!white)for(const[f,p]of L){x.fillStyle=f;x.fill(new Path2D(p))}SP.set(key,c);return c}
let TL=null,TK='';
const hsh=i=>{let h=(i*374761393+668265263)|0;h=(h^h>>>13)*1274126177|0;return(h^h>>>16)>>>0};
function tiles(P){ /* les tuiles d'une contrée, dessinées une fois */
  const key=P+'/'+ts+'/'+dpr;if(TK===key)return TL;TK=key;TL={};const[fl,jo,li,top,face,fj,ar]=PAL[P],n=Math.ceil(ts*dpr);
  const mk=(k,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.scale(n/40,n/40);f(x);TL[k]=c};
  const r=(x,c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
  for(let v=0;v<4;v++)mk('f'+v,x=>{r(x,jo,0,0,40,40);const s=v===1?[[1,1,18,18],[20.500,1,18.500,18],[1,20.500,38,18.500]]:v===2?[[1,1,38,24],[1,26.500,24,12.500],[26.500,26.500,12.500,12.500]]:[[1,1,38,38]];for(const[a,b,w,h]of s){r(x,fl,a,b,w,h);x.globalAlpha=.55;r(x,li,a,b,w,1.500);r(x,li,a,b,1.500,h);x.globalAlpha=1}if(v===3){x.strokeStyle=jo;x.lineWidth=1.300;x.beginPath();x.moveTo(8,3);x.lineTo(14,14);x.lineTo(11,22);x.moveTo(14,14);x.lineTo(24,18);x.stroke()}});
  mk('t',x=>{r(x,top,0,0,40,40)});
  for(let v=0;v<2;v++)mk('w'+v,x=>{r(x,fj,0,0,40,40);x.fillStyle=face;if(P===2){for(const q of['M0 8L14 6L20 38H0Z','M16 6L30 8L40 30V38H22Z','M32 6H40V26Z'])x.fill(new Path2D(q));x.globalAlpha=.8;x.fillStyle=ar;x.fill(new Path2D(v?'M10 38l4-16l5 16ZM18 38l3-10l3 10Z':'M26 38l3-9l4 9Z'));x.globalAlpha=1}else for(const[a,b,w]of v?[[0,7,18],[20,7,20],[0,18,8],[10,18,20],[32,18,8],[0,29,22],[24,29,16]]:[[0,7,12],[14,7,26],[0,18,22],[24,18,16],[0,29,10],[12,29,18],[32,29,8]])x.fillRect(a,b,w,9.500);r(x,top,0,0,40,5);r(x,ar,0,4,40,2.200);const g=x.createLinearGradient(0,6,0,40);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.42)');x.fillStyle=g;x.fillRect(0,6,40,34)});
  const base=x=>x.drawImage(TL.f0,0,0,40,40);
  mk('+',x=>{r(x,face,0,0,40,40);r(x,top,0,0,40,5);r(x,'#3a2415',4,6,32,34);r(x,'#8a5326',6,8,28,32);r(x,'#a8672f',8,8,7,32);r(x,'#6d3f1b',18.500,8,1.500,32);r(x,'#6d3f1b',27,8,1.500,32);r(x,'#4a4550',5,14,30,3.500);r(x,'#4a4550',5,30,30,3.500);x.fillStyle='#e8b04a';x.beginPath();x.arc(29,24,2.400,0,7);x.fill()});
  mk('/',x=>{base(x);r(x,'#6d3f1b',0,0,4.500,40);r(x,'#a8672f',1,0,1.500,40);r(x,'#6d3f1b',35.500,0,4.500,40)});
  mk('^',x=>{base(x);r(x,'rgba(0,0,0,.35)',5,5,30,30);for(const a of[8,18,28])for(const b of[17,31]){x.fillStyle='#8792a8';x.fill(new Path2D(`M${a} ${b}l4-12l4 12Z`));x.fillStyle='#dfe5ee';x.fill(new Path2D(`M${a} ${b}l4-12v12Z`))}});
  mk('>',x=>{base(x);r(x,'#0b0912',3,3,34,34);[[3,8,34,'#b3a6c0'],[6,14,28,'#8c809c'],[9,20,22,'#645a74'],[12,26,16,'#40384e']].forEach(([a,b,w,c])=>{r(x,c,a,b,w,4.500);r(x,'rgba(0,0,0,.35)',a,b+3.300,w,1.200)})});
  mk('O',x=>{base(x);x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(20,34,15,5,0,0,7);x.fill();r(x,fj,8,8,24,25);r(x,face,10,8,8,25);r(x,fj,5,29,30,6);r(x,ar,5,28,30,2);r(x,ar,5,3,30,7);r(x,face,5,8,30,3)});
  mk('L',x=>{r(x,'#c23a12',0,0,40,40);x.fillStyle='#ff8a2a';for(const[a,b,s]of[[10,10,7],[28,16,9],[14,30,8],[33,34,5]]){x.beginPath();x.ellipse(a,b,s,s*.6,0,0,7);x.fill()}x.fillStyle='#ffe07a';for(const[a,b,s]of[[10,9.500,3.500],[28,15,5],[14,29,4]]){x.beginPath();x.ellipse(a,b,s,s*.5,0,0,7);x.fill()}});
  return TL;
}
const EN=(id,i)=>{let e=ent.get(id);if(!e){e={x:X(i),y:Y(i),ox:0,oy:0,vx:0,fl:0,dir:1,p:Math.random()*6};ent.set(id,e)}return e};
const float=(i,t,c,big)=>{const n=fx.filter(f=>f.k==='t'&&f.i===i&&f.a<.3).length;fx.push({k:'t',i,t,c,a:0,d:.9,o:n*.34,big})};
const burst=(i,c,n,s)=>{if(reduce())n=n>>1;for(let k=0;k<n;k++){const a=Math.random()*6.283,v=(1+Math.random()*2.500)*(s||1);fx.push({k:'p',x:X(i)+.5,y:Y(i)+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,c,a:0,d:.35+Math.random()*.35,r:.05+Math.random()*.06})}};
function effects(S){ /* rejoue les évènements du tour */
  const st=S.st,played=new Set();let late=0;
  for(const e of EV){
    const[k,i,b,c]=e;if(!played.has(k)){played.add(k);sound(k)}
    switch(k){
      case 'hit':if(b>0)float(i,'−'+b,'#fff');{const n=ent.get(c);if(n)n.fl=1}burst(i,'#ffdf9a',4);break;
      case 'die':{const m=[...ent].find(([id,o])=>id!=='h'&&!st.mons.some(q=>q.id===id)&&Math.hypot(o.x-X(i),o.y-Y(i))<2.5);fx.push({k:'c',i,s:b,a:0,d:.45,x:m?m[1].x:X(i),y:m?m[1].y:Y(i)});burst(i,'#cfc6da',9);if(MON[b].boss){shake=1;burst(i,'#ffd34a',40,2)}break}
      case 'hurt':float(i,'−'+b,'#ff6a5a',1);EN('h',i).fl=1;red=Math.min(1,red+.35+b/st.h.mx);shake=Math.max(shake,Math.min(1,.25+b/st.h.mx));break;
      case 'heal':if(b>1)float(i,'+'+b,'#8df08a');burst(i,'#8df08a',5);break;
      case 'bloc':float(i,'Paré','#b9d4ff');break;case 'miss':float(i,'Esquivé','#b9d4ff');break;
      case 'or':if(b>0){float(i,'+'+b,'#ffd34a');burst(i,'#ffd34a',5)}break;
      case 'slash':{const h=EN('h',i),l=Math.max(1,man(i,b));h.vx=(X(b)-X(i))/l;h.vy=(Y(b)-Y(i))/l;h.lu=1;if(b%W!==i%W)h.dir=X(b)>X(i)?1:-1;fx.push({k:'s',i:b,a:0,d:.2,w:c,r:Math.atan2(Y(b)-Y(i),X(b)-X(i))});break}
      case 'att':{const m=ent.get(c);if(m){m.vx=X(b)-X(i);m.vy=Y(b)-Y(i);m.lu=1}break}
      case 'boom':fx.push({k:'b',i,a:0,d:.45,r:b+.7});burst(i,'#ff9a3a',26,2);shake=1;break;
      case 'jet':fx.push({k:'j',i,to:b,s:c,a:0,d:.05+man(i,b)*.03});break;
      case 'foudre':fx.push({k:'z',i,a:0,d:.35});break;
      case 'gel':burst(i,'#aee9ff',14);break;case 'tele':fx.push({k:'r',i,a:0,d:.4,c:'#a9b4ff'});burst(i,'#a9b4ff',10);break;
      case 'voit':float(i,'!','#ffd34a',1);break;case 'choc':for(const q of i)fx.push({k:'q',i:q,a:0,d:.35,c:b==='marque'?'#e07aff':b==='souffle'?'#ff8a2a':'#fff'});if(b!=='marque')shake=Math.max(shake,.5);break;
      case 'niveau':float(i,'Niveau '+st.h.lv,'#ffe07a',1);fx.push({k:'r',i,a:0,d:.6,c:'#ffe07a'});burst(i,'#ffe07a',16);break;
      case 'souffle':fx.push({k:'r',i,a:0,d:.9,c:'#fff'});burst(i,'#fff',30,1.500);shake=1;break;
      case 'talent':case 'rage':fx.push({k:'r',i,a:0,d:.5,c:'#ffb14a'});break;case 'poison':float(i,'Poison','#b8e05a');break;
      case 'split':burst(b,'#8fd8bc',6);break;case 'coffre':burst(i,'#ffd34a',12);break;case 'pic':burst(i,'#fff',4);break;case 'pierre':burst(i,'#b3bcc4',14);break;case 'huile':burst(i,'#ffb14a',10);break;
      case 'etage':fade=1;ent.clear();fx=[];LT.fill(0);cam.s=0;break;case 'gagne':burst(st.h.i,'#ffd34a',40,2);break;case 'mort':burst(st.h.i,'#ff6a5a',24,1.300);break;
    }
  }
  EV.length=0;
}
const layerOf=(t,i)=>{const c=t[i];if(c!=='#')return c==='.'?'f'+(hsh(i)%9<5?0:hsh(i)%9<7?1:hsh(i)%9<8?2:3):c;const b=i+W<N?t[i+W]:'#';return b==='#'||b==='+'&&0?'t':'w'+(hsh(i)&1)};
function draw(S,now){
  const st=S.st,h=st.h,dt=Math.min(.05,(now-last)/1000||.016);last=now;const calm=reduce();
  const ez=k=>1-Math.exp(-dt*k),he=EN('h',h.i);
  /* positions affichées : elles rejoignent les positions réelles */
  const go=(e,i,k)=>{const tx=X(i),ty=Y(i);if(Math.abs(tx-e.x)>.02)e.dir=tx>e.x?1:-1;if(Math.hypot(tx-e.x,ty-e.y)>6){e.x=tx;e.y=ty}e.x+=(tx-e.x)*ez(k);e.y+=(ty-e.y)*ez(k);e.fl=Math.max(0,e.fl-dt*6);e.lu=Math.max(0,(e.lu||0)-dt*7);e.p+=dt};
  go(he,h.i,18);for(const m of st.mons)go(EN(m.id,m.i),m.i,16);for(const id of[...ent.keys()])if(id!=='h'&&!st.mons.some(m=>m.id===id))ent.delete(id);
  const top=ui.hud?ui.hud.offsetHeight+10:60,cy0=(VH+top)/2;
  if(!cam.s){cam.x=he.x;cam.y=he.y;cam.s=1}cam.x+=(he.x-cam.x)*ez(14);cam.y+=(he.y-cam.y)*ez(14);
  shake=Math.max(0,shake-dt*3.500);red=Math.max(0,red-dt*1.800);fade=Math.max(0,fade-dt*1.600);
  const sh=calm?0:shake*shake*ts*.16,ox=VW/2-(cam.x+.5)*ts+(Math.random()-.5)*sh,oy=cy0-(cam.y+.5)*ts+(Math.random()-.5)*sh;cam.ox=ox;cam.oy=oy;
  const P=pays(st.f),A=tiles(P),t=st.t;cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#07060b';cx.fillRect(0,0,VW,VH);
  const x0=Math.max(0,Math.floor(-ox/ts)),x1=Math.min(W-1,Math.floor((VW-ox)/ts)),y0=Math.max(0,Math.floor(-oy/ts)),y1=Math.min(H-1,Math.floor((VH-oy)/ts)),px=i=>ox+X(i)*ts,py=i=>oy+Y(i)*ts;
  const on=i=>X(i)>=x0-1&&X(i)<=x1+1&&Y(i)>=y0-1&&Y(i)<=y1+1,T1=ts+.6;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=I(x,y);if(st.sn[i]!=='1'&&LT[i]<.02)continue;cx.drawImage(A[layerOf(t,i)],ox+x*ts,oy+y*ts,T1,T1);if(t[i]!=='#'&&t[i]!=='+'&&y>0&&opaque(t[i-W])){cx.fillStyle='rgba(0,0,0,.24)';cx.fillRect(ox+x*ts,oy+y*ts,T1,ts*.2)}if(t[i]==='L'&&!calm){cx.fillStyle=`rgba(255,220,120,${.12+.12*Math.sin(now/300+i)})`;cx.fillRect(ox+x*ts,oy+y*ts,T1,T1)}}
  /* cases menacées, cible */
  const pulse=calm?.7:.6+.4*Math.sin(now/110);
  const mark=(i,c,a)=>{if(!on(i))return;cx.globalAlpha=a;cx.fillStyle=c;cx.fillRect(px(i)+1,py(i)+1,ts-2,ts-2);cx.globalAlpha=1};
  for(const m of st.mons)if(m.w&&!(m.fz>0)){const late=(m.w.t||1)>1;for(const i of m.w.c)if(st.sn[i]==='1'){mark(i,'#ff3b30',(late?.16:.3)*(.7+.3*pulse));if(on(i)){cx.strokeStyle=late?'rgba(255,150,130,.6)':'#ff7a6a';cx.lineWidth=2;cx.setLineDash(late?[4,4]:[]);cx.strokeRect(px(i)+2.500,py(i)+2.500,ts-5,ts-5);cx.setLineDash([])}}}
  for(const p of st.props)if(p.m>0&&!p.vide)for(const[a,b]of[[0,0],...D8]){const i=p.i+a+b*W;if(!solid(t[i])&&t[i]!=='+')mark(i,'#ff7a2c',.28*pulse)}
  if(aim>=0&&h.bag[aim]){const kn=h.bag[aim].k==='couteau';for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=I(x,y);if(vis(st,i)&&(kn?mAt(st,i):!solid(t[i])&&!opaque(t[i])&&cheb(i,h.i)<=5))mark(i,'#6ad0ff',kn?.5*pulse:.2)}}
  if(auto&&auto.goal>=0&&on(auto.goal)){cx.strokeStyle='rgba(255,255,255,.55)';cx.lineWidth=2;cx.beginPath();cx.arc(px(auto.goal)+ts/2,py(auto.goal)+ts/2,ts*.3,0,7);cx.stroke()}
  const spr=(k,x,y,z,dir,o)=>{const s=ts*z,c=sprite(k,Math.round(s));cx.save();cx.translate(x,y);cx.scale(dir<0?-1:1,1);if(o&&o.sq)cx.scale(1+o.sq,1-o.sq);if(o&&o.r)cx.rotate(o.r);cx.drawImage(c,-s/2,-s+ (o&&o.mid?s/2:0),s,s);if(o&&o.fl>0){cx.globalAlpha=Math.min(1,o.fl);cx.drawImage(sprite(k,Math.round(s),1),-s/2,-s+(o.mid?s/2:0),s,s)}cx.restore()};
  const shadow=(x,y,r)=>{cx.fillStyle='rgba(0,0,0,.32)';cx.beginPath();cx.ellipse(x,y,r,r*.36,0,0,7);cx.fill()};
  /* objets et mobilier, puis êtres, du fond vers l'avant */
  const L=[];
  for(const p of st.props)if(st.sn[p.i]==='1'&&on(p.i)&&!(p.vide&&(p.k==='tonneau'||p.mim))){const k=p.k==='coffre'?(p.vide?'vide':'coffre'):p.sec?(p.k==='source'?'sec':'autelvide'):p.k;L.push([Y(p.i)-.2,()=>{shadow(px(p.i)+ts/2,py(p.i)+ts*.9,ts*.38);if(p.vide&&!p.sec)cx.globalAlpha=.55;spr(k,px(p.i)+ts/2+(p.m>0&&!calm?Math.sin(now/25)*1.500:0),py(p.i)+ts*.96,.94,1);cx.globalAlpha=1}])}
  for(const o of st.items)if(st.sn[o.i]==='1'&&on(o.i))L.push([Y(o.i)-.1,()=>{const b=calm?0:Math.sin(now/420+o.i)*ts*.035,x=px(o.i)+ts/2;shadow(x,py(o.i)+ts*.82,ts*.22);if(o.k==='arme'||o.k==='armure'||o.k==='coeur'){cx.globalAlpha=.35;cx.fillStyle='#ffe07a';cx.beginPath();cx.arc(x,py(o.i)+ts*.48,ts*(.36+.04*Math.sin(now/300)),0,7);cx.fill();cx.globalAlpha=1}spr(icoOf(o),x,py(o.i)+ts*.82+b,o.k==='or'?.5:.62,1)}]);
  for(const x of st.fire)if(st.sn[x.i]==='1'&&on(x.i))L.push([Y(x.i)+.1,()=>{for(let k=0;k<3;k++){const q=now/90+k*2+x.i,a=px(x.i)+ts*(.25+.25*k),hh=ts*(.42+.16*Math.sin(q)),b=py(x.i)+ts*.92;for(const[c,z]of[['#ff5a1f',1],['#ffc23a',.55]]){cx.fillStyle=c;cx.beginPath();cx.moveTo(a-ts*.15*z,b);cx.quadraticCurveTo(a-ts*.17*z,b-hh*.5*z,a+Math.sin(q*.7)*2,b-hh*z);cx.quadraticCurveTo(a+ts*.17*z,b-hh*.5*z,a+ts*.15*z,b);cx.fill()}}}]);
  for(const m of st.mons){const e=ent.get(m.id),M=MON[m.k];if(!vis(st,m.i)||!on(m.i))continue;L.push([e.y,()=>{
    const z=M.boss?1.55:1,lu=Math.sin(Math.min(1,e.lu||0)*Math.PI)*.34,fly=m.k==='chauve'||m.k==='spectre',bob=calm||m.fz>0||m.s===3||!m.s?0:fly?Math.sin(e.p*7)*.07-.12:Math.abs(Math.sin(e.p*4.500))*-.04,x=ox+(e.x+.5+(e.vx||0)*lu)*ts,y=oy+(e.y+.96+(e.vy||0)*lu)*ts;
    shadow(x,y-ts*.04,ts*.34*z);if(m.s===3||m.k==='spectre')cx.globalAlpha=m.s===3?1:.86;if(m.s===3&&'filter'in cx)cx.filter='grayscale(1) brightness(.8)';
    const face=m.s===1&&m.w?(X(m.w.c[0])>=e.x?1:-1):m.s===1?(he.x>=e.x?1:-1):e.dir;
    spr(m.k,x,y+bob*ts,z,face,{fl:e.fl,sq:m.w&&!calm?-.05-.04*Math.sin(now/60):!m.s&&!calm?.05+.03*Math.sin(now/500+m.id):0});if(m.s===3&&'filter'in cx)cx.filter='none';cx.globalAlpha=1;
    const ty=y-ts*z;if(m.fz>0){cx.globalAlpha=.55;cx.fillStyle='#bfeeff';cx.fillRect(x-ts*.4*z,ty+ts*.06,ts*.8*z,ts*.92*z);cx.globalAlpha=1}
    if(m.hp<m.mh&&m.s!==3){const w=ts*.74*z;cx.fillStyle='rgba(0,0,0,.7)';cx.fillRect(x-w/2-1,ty-6,w+2,6);cx.fillStyle='#ff5a4a';cx.fillRect(x-w/2,ty-5,w*m.hp/m.mh,4)}
    if(!m.s&&!M.boss){cx.font=`700 ${ts*.26}px Outfit,system-ui,sans-serif`;cx.fillStyle='#cfe0ff';cx.textAlign='center';cx.fillText('z',x+ts*.3,ty+ts*(.12-.1*((now/900)%1)));cx.fillText('Z',x+ts*.42,ty-ts*(.02+.08*((now/900)%1)))}
    if(m.w){cx.font=`800 ${ts*.42}px Outfit,system-ui,sans-serif`;cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle=INK;cx.fillStyle='#ff6a5a';const q=(m.w.t||1)>1?'2':'!';cx.strokeText(q,x+ts*.34*z,ty+ts*.2);cx.fillText(q,x+ts*.34*z,ty+ts*.2)}
  }])}
  if(st.mode!=='mort')L.push([he.y+.05,()=>{const lu=Math.sin(Math.min(1,he.lu||0)*Math.PI)*.4,mv=Math.hypot(X(h.i)-he.x,Y(h.i)-he.y),x=ox+(he.x+.5+(he.vx||0)*lu)*ts,y=oy+(he.y+.96+(he.vy||0)*lu)*ts-(calm?0:Math.min(1,mv*2)*Math.abs(Math.sin(he.p*16))*ts*.09);
    shadow(x,oy+(he.y+.92)*ts,ts*.32);if(h.sh>0){cx.strokeStyle='rgba(150,220,120,.8)';cx.lineWidth=2.500;cx.beginPath();cx.arc(x,y-ts*.45,ts*.52,0,7);cx.stroke()}
    spr('hero',x,y,.98,he.dir,{fl:he.fl});const a=(he.lu||0)*1.300;cx.save();cx.translate(x+he.dir*ts*.3,y-ts*.26);cx.scale(he.dir,1);cx.rotate(.5+a);const s=ts*.56;cx.drawImage(sprite(h.w.k,Math.round(s)),-s/2,-s*.85,s,s);cx.restore();
    if(h.rage>0){cx.globalAlpha=.25+.1*pulse;cx.fillStyle='#ff5a1f';cx.beginPath();cx.arc(x,y-ts*.45,ts*.55,0,7);cx.fill();cx.globalAlpha=1}}]);
  L.sort((a,b)=>a[0]-b[0]);for(const o of L)o[1]();
  /* effets sous la brume de lumière : particules et projectiles */
  for(const f of fx){f.a+=dt;const k=Math.min(1,f.a/f.d);
    if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=6*dt;cx.globalAlpha=1-k;cx.fillStyle=f.c;cx.beginPath();cx.arc(ox+f.x*ts,oy+f.y*ts,f.r*ts,0,7);cx.fill()}
    else if(f.k==='c'){const z=MON[f.s].boss?1.55:1;cx.globalAlpha=1-k;spr(f.s,ox+(f.x+.5)*ts,oy+(f.y+.96)*ts,z*(1-.3*k),1,{sq:k*.6,fl:1-k})}
    else if(f.k==='s'){cx.globalAlpha=1-k;cx.strokeStyle='#fff';cx.lineCap='round';cx.lineWidth=ts*.1*(1-k*.6);const x=px(f.i)+ts/2,y=py(f.i)+ts/2;cx.beginPath();if(f.w==='hache'){cx.arc(ox+(he.x+.5)*ts,oy+(he.y+.5)*ts,ts*1.050,f.r-1.600+k*2,f.r+.4+k*2.800)}else if(f.w==='lance'){cx.moveTo(x-Math.cos(f.r)*ts*.6,y-Math.sin(f.r)*ts*.6);cx.lineTo(x+Math.cos(f.r)*ts*(.2+k),y+Math.sin(f.r)*ts*(.2+k))}else cx.arc(x-Math.cos(f.r)*ts*.5,y-Math.sin(f.r)*ts*.5,ts*.62,f.r-.9+k*.6,f.r+.3+k*.8);cx.stroke()}
    else if(f.k==='b'){cx.globalAlpha=(1-k)*.8;cx.fillStyle=k<.35?'#fff3c0':'#ff8a2a';cx.beginPath();cx.arc(px(f.i)+ts/2,py(f.i)+ts/2,ts*f.r*(.3+.7*Math.sqrt(k)),0,7);cx.fill()}
    else if(f.k==='j'){const a=px(f.i)+ts/2,b=py(f.i)+ts/2,c=px(f.to)+ts/2,d=py(f.to)+ts/2,x=lerp(a,c,k),y=lerp(b,d,k)-(f.s==='bombe'?Math.sin(k*Math.PI)*ts*.7:0),r=Math.atan2(d-b,c-a);if(f.s==='bombe'||f.s==='couteau')spr(f.s,x,y,.5,1,{mid:1,r:f.s==='bombe'?k*6:r+Math.PI*1.350});else{cx.strokeStyle=f.s==='os'?'#efe9d8':'#e8d9b0';cx.lineWidth=f.s==='os'?ts*.16:3;cx.beginPath();cx.moveTo(x-Math.cos(r)*ts*.35,y-Math.sin(r)*ts*.35);cx.lineTo(x+Math.cos(r)*ts*.2,y+Math.sin(r)*ts*.2);cx.stroke()}}
    else if(f.k==='z'){cx.globalAlpha=1-k;cx.strokeStyle='#fff2a8';cx.lineWidth=4;cx.beginPath();const x=px(f.i)+ts/2,y=py(f.i)+ts*.6;cx.moveTo(x+ts*.3,y-ts*3);for(let q=1;q<6;q++)cx.lineTo(x+Math.sin(q*2.500+f.i)*ts*.25*(1-q/6),y-ts*3*(1-q/6));cx.lineTo(x,y);cx.stroke()}
    else if(f.k==='r'){cx.globalAlpha=1-k;cx.strokeStyle=f.c;cx.lineWidth=ts*.12*(1-k)+1;cx.beginPath();cx.arc(px(f.i)+ts/2,py(f.i)+ts/2,ts*(.3+1.600*k),0,7);cx.stroke()}
    else if(f.k==='q'){cx.globalAlpha=(1-k)*.75;cx.fillStyle=f.c;cx.fillRect(px(f.i),py(f.i),ts,ts)}
    cx.globalAlpha=1}
  /* lumière : une petite image de l'étage, agrandie, donne des ombres douces */
  const R=h.oil>0?5.700+T(st,'lanterne'):2.200,fk=calm?1:1+.03*Math.sin(now/130)+.02*Math.sin(now/47),q=ez(9),d=fogD.data;
  for(let i=0;i<N;i++){let a=0;if(vis(st,i)){const r=Math.hypot(X(i)-he.x,Y(i)-he.y);a=clamp(1.120-(r/(R*fk))**2*.62,.42,1)}else if(st.sn[i]==='1')a=.32;if(st.fire.length&&a>.2&&st.fire.some(x=>cheb(x.i,i)<2))a=Math.min(1,a+.2);LT[i]+=(a-LT[i])*q;d[i*4+3]=255*(1-LT[i])}
  fogX.putImageData(fogD,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(fogC,0,0,W,H,ox,oy,W*ts,H*ts);
  if(h.oil>0){const x=ox+(he.x+.5)*ts,y=oy+(he.y+.5)*ts,g=cx.createRadialGradient(x,y,0,x,y,ts*4.500*fk);g.addColorStop(0,'rgba(255,190,110,.2)');g.addColorStop(1,'rgba(255,150,70,0)');cx.globalCompositeOperation='lighter';cx.fillStyle=g;cx.fillRect(0,0,VW,VH);cx.globalCompositeOperation='source-over'}
  for(const f of fx)if(f.k==='t'){const k=f.a/f.d;cx.globalAlpha=k<.6?1:Math.max(0,1-(k-.6)/.4);cx.font=`800 ${Math.round(ts*(f.big?.46:.4))}px Outfit,system-ui,sans-serif`;cx.textAlign='center';cx.lineWidth=4;cx.lineJoin='round';cx.strokeStyle='rgba(10,8,16,.85)';cx.fillStyle=f.c;const x=px(f.i)+ts/2,y=py(f.i)-ts*(.05+f.o+.55*Math.sqrt(Math.min(1,k)));cx.strokeText(f.t,x,y);cx.fillText(f.t,x,y);cx.globalAlpha=1}
  fx=fx.filter(f=>f.a<f.d);
  /* créature en vue mais hors de l'écran : une flèche au bord */
  for(const m of st.mons)if(m.s!==3&&vis(st,m.i)){const x=px(m.i)+ts/2,y=py(m.i)+ts/2;if(x>4&&x<VW-4&&y>top&&y<VH-4)continue;const a=clamp(x,16,VW-16),b=clamp(y,top+14,VH-16);cx.save();cx.translate(a,b);cx.rotate(Math.atan2(y-b,x-a));cx.fillStyle=m.s===1?'#ff5a4a':'#cfe0ff';cx.beginPath();cx.moveTo(11,0);cx.lineTo(-6,-9);cx.lineTo(-6,9);cx.fill();cx.restore()}
  if(red>0||h.hp<h.mx*.25){const a=Math.max(red*.5,h.hp<h.mx*.25?.16+.08*Math.sin(now/260):0),g=cx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.65);g.addColorStop(0,'rgba(200,20,20,0)');g.addColorStop(1,`rgba(200,20,20,${a})`);cx.fillStyle=g;cx.fillRect(0,0,VW,VH)}
  if(fade>0){cx.fillStyle=`rgba(5,4,8,${Math.min(1,fade*1.400)})`;cx.fillRect(0,0,VW,VH);cx.globalAlpha=Math.min(1,fade*2);cx.fillStyle='#ffe07a';cx.textAlign='center';cx.font='800 34px Outfit,system-ui,sans-serif';cx.fillText('Étage '+st.f,VW/2,VH*.45);cx.font='500 16px Outfit,system-ui,sans-serif';cx.fillStyle='#d8cfe6';cx.fillText(PAYS[pays(st.f)],VW/2,VH*.45+26);cx.globalAlpha=1}
}

/* ---------- habillage : barres, messages, panneaux ---------- */
let ui={};
const nb=t=>t.replace(/ ([:;!?»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const esc=t=>nb(String(t)).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function mount(S){
  if(box&&box.isConnected&&own===S)return;own=S;
  CT.board.innerHTML='<div class="prf"><canvas aria-label="Donjon"></canvas><div class="prf-h"></div><div class="prf-l" aria-live="polite"></div><div class="prf-p" hidden></div></div>';
  box=CT.board.firstChild;cv=box.querySelector('canvas');cx=cv.getContext('2d');ui={hud:box.querySelector('.prf-h'),log:box.querySelector('.prf-l'),pan:box.querySelector('.prf-p')};
  if(!fogC){fogC=document.createElement('canvas');fogC.width=W;fogC.height=H;fogX=fogC.getContext('2d');fogD=fogX.createImageData(W,H);for(let i=0;i<N;i++){fogD.data[i*4]=6;fogD.data[i*4+1]=5;fogD.data[i*4+2]=11}}
  ent.clear();fx=[];EV.length=0;LT.fill(0);cam.s=0;sel=aim=-1;panel='';auto=null;hold=null;logN=-1;red=shake=0;fade=S.st.turn?0:1;SP.clear();TK='';look(S.st);
}
const icon=(k,c)=>svg(k,` class="${c||'prf-i'}"`);
function hud(S){
  const st=S.st,h=st.h,p=100*h.hp/h.mx,o=100*Math.min(1,h.oil/OIL),fl=[h.rage>0?`<i class="r">Rage ${h.rage}</i>`:'',h.sh>0?`<i class="e">Écorce ${h.sh}</i>`:'',h.poi>0?`<i class="p">Poison ${h.poi}</i>`:''].join('');
  const b=st.mons.find(m=>MON[m.k].boss&&m.s===1);
  ui.hud.innerHTML=`<div class="a"><div class="b v${p<30?' lo':''}" role="img" aria-label="Vie ${h.hp} sur ${h.mx}"><u style="width:${p}%"></u><b>${h.hp} / ${h.mx}</b></div><div class="b o${o<15?' lo':''}" role="img" aria-label="Huile de la lanterne ${Math.round(o)} %"><u style="width:${o}%"></u>${icon('huile')}</div></div>
  <div class="c"><span>${icon(h.w.k)}<b>${power(st)}</b></span><span>${icon('armure')}<b>${armor(st)}</b></span><span>${icon('or')}<b>${h.or}</b></span>${h.rs>0?`<span aria-label="Second souffle">${icon('souffle')}<b>${h.rs}</b></span>`:''}<span class="x">Niv. ${h.lv}<em><u style="width:${100*h.xp/need(h.lv)}%"></u></em></span>${fl}</div>${b?`<div class="g"><b>${esc(Cap(MON[b.k].n))}</b><em><u style="width:${100*b.hp/b.mh}%"></u></em></div>`:''}`;
  if(logN!==st.ln){logN=st.ln;logT=performance.now();ui.log.innerHTML=st.log.slice(-2).map(t=>`<p>${esc(t)}</p>`).join('');ui.log.classList.remove('off')}
}
/* panneau du bas : choix à faire, objet du sac, carte */
function showPanel(S){
  const st=S.st,h=st.h;let html='';
  const btn=(x,a,b,ok,cls)=>`<button data-act="g" data-x="${x}" ${ok===0||ok===false?'disabled':''}${cls?` class="${cls}"`:''}><b>${esc(a)}</b>${b?`<small>${esc(b)}</small>`:''}</button>`;
  if(st.mode==='play'&&fade<.35||st.ask&&st.ask.k!=='talent'){
    const q=offer(st);if(q){const e=st.ask,o=st.items.find(x=>x.i===e.i),ic=e.k==='marchand'||e.k==='autel'||e.k==='coeur'?e.k:o?icoOf(o):'';html=`<div class="t">${ic?icon(ic,'prf-s'):''}<div><h4>${esc(q[0])}</h4><p>${esc(q[1])}</p></div></div><div class="k">${q[2].map(([a,b,k,ok])=>btn('a:'+k,a,b,!!ok,k==='non'?'n':'')).join('')}</div>`}
  }
  if(!html&&sel>=0&&h.bag[sel]&&st.mode==='play'){const b=h.bag[sel],O=OBJ[b.k];html=`<div class="t">${icon(b.k,'prf-s')}<div><h4>${O.n}${b.n>1?' × '+b.n:''}</h4><p>${O.d}</p></div></div><div class="k two">${btn('use',O.cible?'Viser':'Utiliser','',1,'m')}${btn('shut','Garder','',1,'n')}</div>`}
  if(!html&&aim>=0&&h.bag[aim])html=`<div class="t"><div><p>${h.bag[aim].k==='couteau'?'Touchez la créature à viser.':'Touchez la case à viser.'}</p></div></div><div class="k">${btn('shut','Annuler','',1,'n')}</div>`;
  if(!html&&panel==='carte'){const t=Object.keys(h.tal);html=`<div class="mp"><canvas></canvas></div><div class="t"><div><h4>Étage ${st.f} · ${PAYS[pays(st.f)]}</h4><p>${armN(h.w)} : ${esc(ARM[h.w.k].d.toLowerCase())}${t.length?' Talents : '+t.map(k=>TAL[k][0].toLowerCase()+(h.tal[k]>1?' × '+h.tal[k]:'')).join(', ')+'.':''}</p></div></div><div class="k two">${btn('son',pref.son?'Son : oui':'Son : non','',1,'')}${btn('shut','Fermer','',1,'m')}</div>`}
  if(ui.html!==html||ui.pan.hidden===!!html){ui.html=html;ui.pan.innerHTML=html;ui.pan.hidden=!html;ui.pan.classList.toggle('low',aim>=0);ui.log.style.visibility=html&&aim<0?'hidden':''}
  if(panel==='carte'&&html&&!st.ask)miniMap(S,ui.pan.querySelector('canvas'));
}
function miniMap(S,c){
  if(!c)return;const st=S.st,z=Math.max(4,Math.floor(Math.min((VH*.42)/H,(VW-60)/W)*2)/2),x=c.getContext('2d');c.width=W*z*dpr;c.height=H*z*dpr;c.style.width=W*z+'px';c.style.height=H*z+'px';x.scale(dpr,dpr);
  const P=PAL[pays(st.f)],r=(i,k,m)=>{x.fillStyle=k;x.fillRect(X(i)*z+(m||0),Y(i)*z+(m||0),z+.4-2*(m||0),z+.4-2*(m||0))};
  for(let i=0;i<N;i++)if(st.sn[i]==='1'){const k=st.t[i];r(i,k==='#'||k==='O'?P[3]:k==='L'?'#e8602a':k==='+'||k==='/'?'#a8672f':P[2]);if(k==='>')r(i,'#ffe07a')}
  for(const o of st.items)if(st.sn[o.i]==='1')r(o.i,o.k==='or'?'#f5c94f':'#8fdcf5',z*.22);for(const p of st.props)if(st.sn[p.i]==='1'&&!p.vide)r(p.i,'#d9a0ff',z*.12);for(const m of st.mons)if(vis(st,m.i)&&m.s!==3)r(m.i,'#ff5a4a',z*.12);
  x.fillStyle='#fff';x.beginPath();x.arc((X(st.h.i)+.5)*z,(Y(st.h.i)+.5)*z,z*.62,0,7);x.fill();
}
/* ---------- marche automatique ---------- */
const sig=st=>foes(st).map(m=>m.id+(m.s===1?'a':'')).sort().join();
function setAuto(S,goal){const st=S.st;auto={goal,seen:new Set(foes(st).map(m=>m.id)),hp:st.h.hp,t:0,n:0}}
function stepTo(st,c){return step(st,X(c)-X(st.h.i),Y(c)-Y(st.h.i))}
function runAuto(S,now){
  const st=S.st,h=st.h,a=auto;if(!a||now<a.t)return;a.t=now+(a.n++?92:0);
  if(st.mode!=='play'||st.ask||h.hp<a.hp||foes(st).some(m=>m.s===1&&(a.n>1||a.goal<0)||!a.seen.has(m.id))){auto=null;return}
  a.hp=h.hp;const bad=danger(st);if(a.n>1&&bad.has(h.i)){auto=null;return}
  let p=a.goal>=0?route(st,i=>i===a.goal):explore(st);
  if(!p||!p.length){auto=null;if(a.goal<0&&a.n<2){say(st,st.t[h.i]==='>'?'Tout est exploré. L’escalier vous attend.':'Plus rien à explorer par ici.');after(S)}return}
  const m=mAt(st,p[0]);if(m&&(a.goal<0||a.n>1)){auto=null;if(a.goal<0&&a.n<2){say(st,`${Cap(MON[m.k].n)} barre le passage. Touchez la créature pour frapper.`);after(S)}return}
  const q=pAt(st,p[0]);if(q&&a.goal<0&&q.k!=='coffre'){auto=null;return}
  const items=st.items.length,ln=st.ln;stepTo(st,p[0]);if(st.items.length!==items&&a.goal>=0&&0||q||a.goal>=0&&h.i===a.goal)auto=null;
  if(a.goal<0&&st.t[h.i]==='>'&&!explore(st))auto=null;after(S);if(a.goal>=0&&foes(st).some(m=>m.s===1))auto=null;
}
/* après chaque action : effets, barres, sauvegarde, fin */
let savT=0;
function after(S,force){
  const st=S.st;if(!S.hist.length&&st.turn)S.hist.push([]);
  effects(S);if(sel>=0||aim>=0){if(!st.h.bag[Math.max(sel,aim)])sel=aim=-1}
  if(st.ask||st.mode!=='play'){auto=null;hold&&(hold.d=null)}
  CT.sub(subT(S));hud(S);showPanel(S);CT.tools();
  const n=performance.now();if(force||st.ask||n-savT>1500){savT=n;CT.save()}
  if(st.mode!=='play'&&!S.done&&!S.fin){S.fin=1;const s=S;setTimeout(()=>{if(CT.S===s&&!s.done)CT.check()},900)}
}
const subT=S=>`Étage ${S.st.f} · ${CT.LL(spec,S.diff).toLowerCase()}${S.st.day?' · donjon du jour':''}`;
function act1(S,f){const st=S.st;auto=null;if(st.mode!=='play')return;const l=st.ln,r=f();if(r||st.ask||st.ln!==l||EV.length)after(S);return r}
function tapCell(S,c){
  const st=S.st,h=st.h;if(st.mode!=='play'||st.ask||c<0||c>=N)return;
  if(aim>=0){const j=aim;if(h.bag[j]&&h.bag[j].k==='couteau'&&!mAt(st,c)){const m=st.mons.filter(m=>vis(st,m.i)&&cheb(m.i,c)<=1).sort((a,b)=>man(a.i,c)-man(b.i,c))[0];if(m)c=m.i}aim=-1;act1(S,()=>use(st,j,c));showPanel(S);CT.tools();return}
  if(sel>=0||panel){sel=-1;panel='';showPanel(S);CT.tools();return}
  if(c===h.i){act1(S,()=>wait(st));return}
  if(man(c,h.i)===1){act1(S,()=>stepTo(st,c));return}
  /* deux cases à la lance : frapper sans avancer se fait en marchant vers la créature */
  if(!known(st,c)||solid(st.t[c])){const b=D8.map(([a,b])=>c+a+b*W).filter(i=>i>=0&&i<N&&known(st,i)&&!solid(st.t[i])).sort((a,b)=>man(a,h.i)-man(b,h.i))[0];if(b===undefined||b===h.i){const dx=X(c)-X(h.i),dy=Y(c)-Y(h.i);act1(S,()=>Math.abs(dx)>=Math.abs(dy)?step(st,Math.sign(dx),0):step(st,0,Math.sign(dy)));return}c=b}
  setAuto(S,c);
}
const cellOf=e=>{const r=cv.getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)*(VW/r.width)-cam.ox)/ts),y=Math.floor(((e.clientY-r.top)*(VH/r.height)-cam.oy)/ts);return x<0||y<0||x>=W||y>=H?-1:I(x,y)};
/* le doigt glissé marche ; gardé posé, il continue, jusqu'au premier danger */
function runHold(S,now){
  const st=S.st,q=hold;if(!q||!q.d||now<q.t)return;const first=q.n===0,f0=q.sig,hp=q.hp;
  if(!first&&(st.h.hp<hp||foes(st).some(m=>m.s===1)&&!q.f||sig(st)!==f0&&!q.f||danger(st).has(st.h.i))){q.d=null;return}
  const c=st.h.i+q.d[0]+q.d[1]*W;if(!first&&(mAt(st,c)||pAt(st,c)||st.t[c]==='^'||st.fire.some(x=>x.i===c)||danger(st).has(c))){q.d=null;return}
  q.n++;q.t=now+(first?270:120);q.hp=st.h.hp;const r=act1(S,()=>step(st,...q.d));if(!r)q.d=null;q.sig=sig(st);if(q.hp>st.h.hp)q.d=null;
}
function frame(now){
  raf=0;const S=CT.S;if(CT.view!=='game'||!S||S.g!=='profondeurs'||!box||!box.isConnected||own!==S)return;raf=requestAnimationFrame(frame);
  if(now-last<15)return;
  if(!S.done&&document.querySelector('.shw:not([hidden])')===null){runHold(S,now);runAuto(S,now)}
  draw(S,now);if(ui.wait!==(fade<.35)){ui.wait=fade<.35;showPanel(S)}
  if(logT&&now-logT>6500&&!ui.log.classList.contains('off'))ui.log.classList.add('off');
}
const spin=()=>{if(!raf)raf=requestAnimationFrame(frame)};

const RULES=`<p>Descendez le plus bas possible. <b>Rien ne bouge tant que vous ne bougez pas</b> : prenez votre temps.</p>
<p><b>Se déplacer.</b> Touchez une case, même lointaine, ou faites glisser le doigt : gardé posé, il fait marcher. Marcher vers une créature la frappe. Vous toucher vous-même, ou « Attendre », laisse passer un tour. « Explorer » avance tout seul et s’arrête au premier danger.</p>
<p><b>Lire le danger.</b> Une case rouge sera frappée au prochain tour : quittez-la. Pas de hasard dans les coups : le chiffre près de votre arme est ce que vous infligez, celui de l’armure est retiré de chaque coup reçu. Une créature endormie subit le double, le triple à la dague.</p>
<p><b>Tenir.</b> La lanterne brûle à chaque pas : trouvez de l’huile, car dans le noir le froid vous ronge. Vous guérissez lentement en marchant. Le petit cœur ailé compte vos seconds souffles : chacun vous relève une fois. À chaque niveau gagné, choisissez un talent. S’attarder à un étage finit par attirer du monde.</p>
<p><b>Les étages.</b> Coffres, marchand, source, autel : à vous de voir. Un gardien attend tous les cinq étages. Au vingtième, le Dragon garde le Cœur des Profondeurs : remontez avec lui pour gagner, ou continuez vers l’abîme.</p>
<p>Le <b>donjon du jour</b> est le même toute la journée : vous pouvez le retenter en sachant ce qui vous attend. Le record est l’étage atteint.</p>`;
const spec={
  name:'Les Profondeurs',alias:'Case par case',fam:'aventure',ord:2,pal:'plum',noun:'partie',still:true,retry:false,
  rule:'Descendez le plus bas possible, une case à la fois.',rules:nb(RULES),
  modes:[['hasard','Au hasard','Un donjon différent à chaque descente.'],['jour','Donjon du jour','Le même donjon toute la journée, à retenter.']],
  recKey:(d,o)=>`profondeurs-${d}${o&&o.mode==='jour'?'.j'+(o.day||day()):''}`,score:S=>S.st.f,
  winTitle:'Le Cœur est à vous ! Étage atteint',loseTitle:'La lanterne s’éteint à l’étage',
  gen:d=>({seed:1+(Math.random()*2147480000|0)}),
  init(p,d,opt){const j=opt&&opt.mode==='jour',dy=day();if(j)opt.day=dy;return{st:fresh(d,j?daySeed(dy,d):p.seed,j?dy:0),fin:0}},
  snapKeys:['st'],
  render(S){mount(S);CT.sub(subT(S));if(VW){hud(S);showPanel(S)}spin()},
  fit(S,w,h){
    mount(S);const st=CT.stage;VW=st.clientWidth;VH=st.clientHeight;dpr=Math.min(2.500,window.devicePixelRatio||1);
    const z=Math.round(clamp(Math.min(VW/10.700,VH/8.200),32,56));if(z!==ts){ts=z;SP.clear();TK=''}
    box.style.width=VW+'px';box.style.height=VH+'px';cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);cv.style.width=VW+'px';cv.style.height=VH+'px';ui.html=null;draw(S,performance.now());
  },
  tools(S){
    const st=S.st,h=st.h,on=st.t[h.i]==='>',seen=st.t.indexOf('>'),kn=seen>=0&&known(st,seen),n=h.sl;
    const slot=j=>{const b=h.bag[j];return b?`<button data-act="g" data-x="b${j}" aria-pressed="${sel===j||aim===j}" aria-label="${OBJ[b.k].n}, ${b.n}">${icon(b.k)}${b.n>1?`<b>${b.n}</b>`:''}</button>`:'<span></span>'};
    return`<div class="prf-b" style="--n:${n}">${CT.range(n).map(slot).join('')}</div><div class="trow">${CT.gb('wait',IC.wait,'Attendre')}${CT.gb('exp',IC.exp,'Explorer')}${CT.gb('carte',IC.carte,'Carte',panel==='carte')}${on?CT.gb('down',IC.down,'Descendre',true):`<button class="tbtn" data-act="g" data-x="esc" ${kn?'':'disabled'}>${IC.down}<span>Escalier</span></button>`}</div>`;
  },
  act(S,x){
    const st=S.st,h=st.h;audio();if(S.done)return;
    if(x.startsWith('a:')){const k=x.slice(2),r=answer(st,k);if(r)after(S,1);return}
    if(st.ask||st.mode!=='play')return;
    if(x[0]==='b'&&/^b\d$/.test(x)){auto=null;const j=+x[1];if(!h.bag[j])return;panel='';if(sel===j)x='use';else{sel=j;aim=-1;showPanel(S);CT.tools();return}}
    if(x==='use'){const j=sel;sel=-1;if(!h.bag[j])return;if(OBJ[h.bag[j].k].cible){if(h.bag[j].k==='couteau'){const l=foes(st).filter(m=>m.s!==3);if(l.length===1){act1(S,()=>use(st,j,l[0].i));showPanel(S);CT.tools();return}if(!l.length){say(st,'Aucune créature en vue.');after(S);return}}aim=j;showPanel(S);CT.tools();return}act1(S,()=>use(st,j));showPanel(S);CT.tools();return}
    if(x==='shut'){sel=aim=-1;panel='';showPanel(S);CT.tools();return}
    if(x==='son'){pref.son=pref.son?0:1;savePref();audio();showPanel(S);return}
    if(x==='carte'){auto=null;sel=aim=-1;panel=panel==='carte'?'':'carte';showPanel(S);CT.tools();return}
    sel=aim=-1;panel='';
    if(x==='wait')act1(S,()=>wait(st));
    else if(x==='exp'){const f=foes(st).find(m=>m.s===1);if(f){say(st,`Pas maintenant : ${MON[f.k].n} vous a vu.`);after(S)}else{setAuto(S,-1);showPanel(S);CT.tools()}}
    else if(x==='esc'){const e=st.t.indexOf('>');if(e>=0)setAuto(S,e);showPanel(S);CT.tools()}
    else if(x==='down'){auto=null;if(down(st)){sel=aim=-1;after(S,1)}}
  },
  down(S,e){audio();if(e.target.closest('.prf-p,button'))return;const st=S.st;if(st.ask)return;const wasAuto=!!auto;auto=null;CT.capture(e);hold={x:e.clientX,y:e.clientY,c:cellOf(e),id:e.pointerId,d:null,n:0,t:0,mv:0,stop:wasAuto}},
  move(S,e){const q=hold;if(!q||q.id!==e.pointerId||aim>=0||S.st.ask)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;if(Math.hypot(dx,dy)<20)return;const d=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];
    if(!q.mv||!q.l||q.l[0]!==d[0]||q.l[1]!==d[1]){if(sel>=0||panel){sel=-1;panel='';showPanel(S);CT.tools()}q.d=d;q.l=d;q.n=0;q.t=0;q.sig=sig(S.st);q.hp=S.st.h.hp;q.mv=1}
    const r=Math.hypot(dx,dy);if(r>44){q.x+=dx*(1-44/r);q.y+=dy*(1-44/r)}},
  up(S,e,cancel){const q=hold;hold=null;if(!q||q.id!==e.pointerId||cancel||q.mv)return;if(q.stop&&foes(S.st).length===0&&man(q.c,S.st.h.i)>1&&0)return;tapCell(S,q.c)},
  key(S,e){
    if(S.done||e.metaKey||e.ctrlKey||e.altKey)return;audio();const st=S.st,k=e.key,d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];
    if(st.ask){const q=offer(st),n=+k;if(n>0&&q[2][n-1])spec.act(S,'a:'+q[2][n-1][2]);return}
    if(d){e.preventDefault();sel=aim=-1;panel='';act1(S,()=>step(st,...d))}else if(k===' '){e.preventDefault();spec.act(S,'wait')}else if(k==='e')spec.act(S,'exp');else if(k==='m')spec.act(S,'carte');else if(k==='Enter'&&st.t[st.h.i]==='>'){e.preventDefault();spec.act(S,'down')}else if(k==='Escape')spec.act(S,'shut');else if(+k>0&&+k<8)spec.act(S,'b'+(+k-1));
  },
  result:S=>S.st.mode==='mort'?'lose':S.st.mode==='gagne'?'win':null,
  resumed(S){if(S.st.mode!=='play'&&!S.done)CT.check()},
  endText(S){const st=S.st,k=st.kills;return `${st.mode==='mort'?`Emporté par ${st.by}. `:''}${k} créature${k>1?'s':''} abattue${k>1?'s':''}, niveau ${st.h.lv}, ${st.h.or} pièce${st.h.or>1?'s':''} d’or.${st.day===day()&&st.mode==='mort'?' Le donjon du jour n’a pas changé : à vous d’y retourner.':''}`},
  glyph:'<path d="M9 40V17Q9 6 24 6T39 17V40" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M15 40V35H33V40M19 30H29M22 25H26" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  vignette:null,
  setup(ct){
    CT=ct;
    ct.css(`#app.gm-profondeurs{color-scheme:dark;--sl:0%;--sc1:#1a1426;--sc2:#07060b;--acc:#7d4bb5}
.gm-profondeurs .stage{padding:0}
.gm-profondeurs .gbar{padding-block:6px 4px}
.gm-profondeurs .tools{padding-block:8px 10px;gap:8px;max-width:560px}
.gm-profondeurs .tbtn{height:52px}
.gm-profondeurs .tbtn svg{width:24px;height:24px}
.prf{position:relative;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;color:#f3eefa;background:#07060b}
.prf canvas{display:block;touch-action:none}
.prf-i{width:20px;height:20px;flex:none}
.prf-s{width:46px;height:46px;flex:none}
.prf-h{position:absolute;inset:0 0 auto;padding:6px 12px 10px;display:grid;gap:5px;pointer-events:none;background:linear-gradient(#07060be8,#07060b9c 70%,#07060b00);font-size:14px}
.prf-h .a{display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:8px}
.prf-h .b{position:relative;height:20px;border-radius:10px;background:#ffffff1c;box-shadow:inset 0 0 0 1px #ffffff22;overflow:hidden}
.prf-h u{position:absolute;inset:0 auto 0 0;border-radius:inherit;transition:width .18s}
.prf-h .v u{background:linear-gradient(#ff7a6a,#c92f3c)}
.prf-h .o u{background:linear-gradient(#ffcf6a,#d8882a)}
.prf-h .lo{box-shadow:inset 0 0 0 1.5px #ff7a6a}
.prf-h .b b{position:absolute;inset:0;text-align:center;line-height:20px;font-size:13px;font-weight:700;text-shadow:0 1px 2px #000;font-variant-numeric:tabular-nums}
.prf-h .b svg{position:absolute;right:4px;top:1px;width:18px;height:18px}
.prf-h .c{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;min-height:22px}
.prf-h .c span{display:inline-flex;align-items:center;gap:4px;font-variant-numeric:tabular-nums}
.prf-h .c b{font-weight:700}
.prf-h .c i{font-style:normal;font-size:12px;font-weight:600;padding:2px 8px;border-radius:9px;background:#ffffff22}
.prf-h .c i.r{background:#b8481c}.prf-h .c i.e{background:#4d7d33}.prf-h .c i.p{background:#6d7d1c}
.prf-h em{position:relative;display:block;width:44px;height:6px;border-radius:3px;background:#ffffff26;overflow:hidden}
.prf-h .x em u{background:#ffe07a}
.prf-h .g{display:flex;align-items:center;gap:10px;font-size:13px}.prf-h .g em{flex:1;width:auto;height:8px;border-radius:4px}.prf-h .g u{background:#ff5a4a}
.prf-l{position:absolute;inset:auto 0 0;padding:26px 14px 10px;pointer-events:none;text-align:center;font-size:14.5px;line-height:1.35;background:linear-gradient(#07060b00,#07060bcc);transition:opacity .5s}
.prf-l.off{opacity:0}
.prf-l p{margin:2px auto 0;max-width:460px;text-shadow:0 1px 3px #000}
.prf-l p:first-child:not(:last-child){opacity:.62}
.prf-p{position:absolute;left:10px;right:10px;bottom:10px;margin:0 auto;max-width:460px;max-height:calc(100% - 20px);overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:14px;border-radius:18px;background:#221a30f5;box-shadow:0 0 0 1px #ffffff24,0 14px 40px #000c;display:grid;gap:10px}
.prf-p[hidden]{display:none}
.prf-p h4{margin:0;font-size:18px;font-weight:700;line-height:1.2}
.prf-p p{margin:3px 0 0;font-size:14px;line-height:1.4;color:#d3c9e2}
.prf-p .t{display:flex;gap:12px;align-items:center}
.prf-p .k{display:grid;gap:7px}
.prf-p .k.two{grid-template-columns:1fr 1fr}
.prf-p .k button{min-height:46px;padding:7px 14px;border-radius:13px;background:#ffffff17;color:inherit;text-align:left;display:grid;align-content:center;gap:1px}
.prf-p .k button b{font-size:15.5px;font-weight:600}
.prf-p .k button small{font-size:13px;line-height:1.3;color:#d3c9e2}
.prf-p .k button:active{background:#ffffff33}
.prf-p .k button:disabled{opacity:.42}
.prf-p .k .n{text-align:center;background:none;box-shadow:inset 0 0 0 1px #ffffff2e}
.prf-p .k .m{background:#7d4bb5;text-align:center}
.prf-p .k.two button{text-align:center}
.prf-p .mp{display:grid;place-items:center}.prf-p .mp canvas{border-radius:8px}
.prf-b{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:7px}
.prf-b>*{position:relative;height:48px;border-radius:13px;display:grid;place-items:center;background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.prf-b>span{opacity:.45}
.prf-b svg{width:34px;height:34px}
.prf-b b{position:absolute;right:5px;bottom:2px;font-size:13px;font-weight:800;color:#fff;text-shadow:0 0 3px #000,0 1px 2px #000}
.prf-b button[aria-pressed=true]{background:#7d4bb5}
.prf-b button:active{background:rgba(255,255,255,.24)}
@media(orientation:landscape) and (max-height:560px){
.gm-profondeurs .game:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) 208px;grid-template-rows:auto minmax(0,1fr);column-gap:10px}
.gm-profondeurs .stage{grid-area:1/1/3/2}
.gm-profondeurs .gbar{grid-area:1/2}
.gm-profondeurs .gbar{grid-template-columns:44px minmax(0,1fr) 44px;gap:2px;padding:4px 0}
.gm-profondeurs .gt{font-size:15px;text-align:center}.gm-profondeurs .gs{font-size:12px;text-align:center;white-space:nowrap}
.gm-profondeurs .game:not([hidden]){padding-right:max(10px,env(safe-area-inset-right,0px))}
.prf-h{padding-left:max(12px,env(safe-area-inset-left,0px))}
.gm-profondeurs .gbar .timer{display:none}
.gm-profondeurs .tools{grid-area:2/2;align-content:end;padding:4px 0 max(10px,env(safe-area-inset-bottom,0px))}
.gm-profondeurs .trow{grid-auto-flow:row;grid-template-columns:1fr 1fr}
.gm-profondeurs .prf-b{grid-template-columns:repeat(4,minmax(0,1fr))}
.prf-p{max-width:420px}
.prf-p .mp{display:none}
}`);
    ct.board.addEventListener('touchstart',e=>{if(CT.view==='game'&&CT.S&&CT.S.g==='profondeurs'&&e.cancelable&&!e.target.closest('.prf-p'))e.preventDefault()},{passive:false});
    ct.board.addEventListener('touchend',()=>{if(CT.S&&CT.S.g==='profondeurs')audio()});
  }
};
const ln=(p,x)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC={wait:ln('<path d="M7 3h10M7 21h10M8 3v3.500c0 2.500 4 3.500 4 5.500s-4 3-4 5.500V21M16 3v3.500c0 2.500-4 3.500-4 5.500s4 3 4 5.500V21"/>'),exp:ln('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'),carte:ln('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'),down:ln('<path d="M4 5h5v5h5v5h5v5"/><path d="M4 12v7M1.500 16.500L4 19l2.500-2.500"/>')};
/* vignette de l'accueil : un escalier, une lanterne, des yeux dans le noir */
const at=(k,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${D[k].map(([c,p,o])=>o?'':`<path d="${p}" fill="${INK}" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/>`).join('')}${D[k].map(([c,p])=>`<path d="${p}" fill="${c}"/>`).join('')}</g>`;
spec.vignette=`<defs><radialGradient id="v-profondeurs-l" cx=".5" cy=".5" r=".5"><stop stop-color="#ffcf7a" stop-opacity=".75"/><stop offset=".5" stop-color="#e08a3a" stop-opacity=".25"/><stop offset="1" stop-color="#e08a3a" stop-opacity="0"/></radialGradient></defs>
<rect width="96" height="96" fill="#1c1429"/><path d="M0 0H96V30H0Z" fill="#33264a"/><path d="M0 8H22V17H0ZM25 8H52V17H25ZM55 8H96V17H55ZM0 20H12V29H0ZM15 20H40V29H15ZM43 20H70V29H43ZM73 20H96V29H73Z" fill="#4d3a6b"/><path d="M56 0H90V40H56Z" fill="#0b0813"/><path d="M52 0H57V40H52ZM89 0H94V40H89Z" fill="#6b4d92"/>
<path d="M0 32H96V96H0Z" fill="#43345c"/><path d="M0 32H30V52H0ZM33 32H56V52H33ZM0 55H18V75H0ZM21 55H50V75H21ZM53 55H78V75H53ZM81 55H96V75H81ZM0 78H34V96H0ZM37 78H66V96H37ZM69 78H96V96H69Z" fill="#574673"/>
<path d="M57 34H89V54H57Z" fill="#0b0813"/><path d="M57 38H89V42H57Z" fill="#a08fbe"/><path d="M60 43.500H86V47H60Z" fill="#75648f"/><path d="M63 48.500H83V52H63Z" fill="#4a3d62"/>
<circle cx="66" cy="16" r="2.300" fill="#ff5b4a"/><circle cx="74" cy="16" r="2.300" fill="#ff5b4a"/><circle cx="80" cy="26" r="1.700" fill="#ffd34a"/><circle cx="86" cy="26" r="1.700" fill="#ffd34a"/>
<circle cx="38" cy="58" r="44" fill="url(#v-profondeurs-l)"/>${at('hero',12,38,1.080)}${at('epee',44,44,.62)}${at('rat',62,62,.62)}`;
(window.CTQ=window.CTQ||[]).push(['profondeurs',spec]);
})();
