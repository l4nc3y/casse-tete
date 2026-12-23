/* Casse-tête : La Cohue (arcade). Course en foule dans un monde différent chaque jour.
   Principe inspiré de « Run In Crowd » (Ursine Paw, 2012) : courir le plus loin possible au milieu d'autres coureurs, un monde par jour,
   un appui pour sauter, plus long pour sauter plus haut, un second pour le double saut. Code, dessins, sons et personnages originaux.
   Unités : le mètre et la seconde ; calcul au pas fixe de 1/60 s, entièrement déterminé par la graine du monde et les appuis :
   une course se rejoue donc à l'identique à partir de ses seuls appuis (c'est ainsi que court le fantôme du record du jour). */
(()=>{
let CT;
const TAU=Math.PI*2,DT=1/60,CD=1.5;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const rng=s=>{s=Math.floor(Math.abs(s))%2147483646+1;const f=()=>{s=(s*16807)%2147483647;return s/2147483647};f();f();return f};

/* v, vm : allure au départ et allure limite (m/s) ; ln : distance d'accélération ; rs : bulles de secours ; sk : niveau de la foule (plus petit = plus adroite) */
const LV={
  facile:{v:6,vm:9,ln:1500,rs:3,sk:1.35},
  moyen:{v:7,vm:11,ln:1300,rs:1,sk:1.2},
  difficile:{v:8,vm:12.5,ln:1100,rs:0,sk:1.15},
  expert:{v:9,vm:14,ln:900,rs:0,sk:1.1}
};
const lv=S=>LV[S.diff]||LV.moyen;
const MODES=[
  ['jour','Monde du jour','Le même parcours toute la journée, un nouveau à minuit. Votre meilleure course du jour revient courir à vos côtés.'],
  ['hasard','Au hasard','Un parcours inédit à chaque partie.'],
  ['debout','Dernier debout','Vingt-neuf rivaux au départ. Restez en course quand tous les autres sont tombés.'],
  ['nuit','Nuit noire','Un parcours inédit, éclairé par votre seule lanterne.']
];
const modeOf=S=>S.opt&&S.opt.mode||'jour';

/* ---------- parcours ----------
   segs : sols et caisses, de a à b, dessus à la hauteur y (un trou est une absence de sol) ; led : passerelles, traversables par-dessous
   haz : ronces ; drum : tambours ; stars : étoiles ; tips : sauts conseillés [x, durée d'appui], suivis par la foule avec plus ou moins d'adresse */
const J0=13.5,J2=12.6,G=52,GH=30,HOLD=.28,RW=.3,RH=.92; /* sauts, gravité, gravité pendant l'appui, demi-largeur et hauteur d'un coureur */
const PIT=-99;
function mkWorld(seed,diff){
  const L=LV[diff]||LV.moyen,r=rng(seed*7+13),W={seed,L,r,X:-14,y:0,segs:[],led:[],haz:[],drum:[],stars:[],tips:[],ns:0,last:-1,fav:[]};
  ground(W,30);
  for(let i=0;i<3;i++)W.fav.push(r()*PAT.length|0); /* chaque monde a ses obstacles favoris */
  return W;
}
const vAt=(L,x)=>L.v+(L.vm-L.v)*(1-Math.exp(-Math.max(0,x)/L.ln));
function ground(W,len,k){const s=W.segs,q=s[s.length-1];if(q&&!k&&!q.k&&q.b===W.X&&q.y===W.y)q.b+=len;else s.push({a:W.X,b:W.X+len,y:W.y,k:k||0});W.X+=len}
const tip=(W,x,h)=>W.tips.push([x,h||0]);
const star=(W,x,y)=>W.stars.push([x,y,W.ns++]);
/* étoiles en arc : la hauteur suit un vrai saut parti de x0 */
function arc(W,x0,y0,v,h,n){for(let i=0;i<n;i++){const t=.1+i*(h?.5:.34)/(n-1);star(W,x0+v*t,y0+leap(t,h)+.55)}}
function leap(t,h){const a=Math.min(t,h),v=J0-GH*a;let y=J0*a-GH*a*a/2;if(t>h){const q=t-h;y+=v*q-G*q*q/2}return y}
const bram=(W,x,w,h)=>W.haz.push({a:x,b:x+w,lo:W.y-.1,hi:W.y+(h||.62),k:0});
const crate=(W,w,h)=>{const y=W.y;W.y=y+h;ground(W,w,1);W.segs[W.segs.length-1].g=y;W.y=y}; /* g : sol sous la caisse */
/* chaque obstacle : [difficulté minimale, élan (s), pose(W, v, r, D)] */
const PAT=[
  [0,.12,(W,v,r,D)=>{const w=v*(.24+D*.1+r()*.08);tip(W,W.X-v*.09);if(r()<.5)arc(W,W.X-v*.09,W.y,v,0,3);W.X+=w}],                    /* petit trou */
  [0,.24,(W,v,r)=>{tip(W,W.X-RW-v*.2);if(r()<.4)arc(W,W.X-RW-v*.2,W.y,v,0,3);crate(W,1+r()*.6,1)}],                           /* caisse */
  [0,.16,(W,v,r)=>{const w=1+r()*v*.12;tip(W,W.X-v*.15);bram(W,W.X,w);ground(W,w)}],                                          /* ronces */
  [0,.24,(W,v,r)=>{const n=2+(r()*2|0);for(let i=0;i<n&&W.y<5;i++){tip(W,W.X-RW-v*.2);W.y++;ground(W,v*.44);if(r()<.4)star(W,W.X-v*.2,W.y+.6)}}], /* marches */
  [0,0,(W,v,r)=>{const d=1+(r()*3|0);if(W.y-d<-2){W.y+=0;ground(W,1);return}W.y-=d;for(let i=0;i<3;i++)star(W,W.X+v*(.12+i*.1),W.y+d+.5-i*i*.42);ground(W,v*.35)}], /* descente */
  [.12,.34,(W,v,r)=>{tip(W,W.X-RW-v*.29,HOLD);if(r()<.5)arc(W,W.X-RW-v*.29,W.y,v,HOLD,4);crate(W,1+r()*.5,2)}],                /* double caisse */
  [.12,.12,(W,v,r,D)=>{const w=v*(.45+D*.08+r()*.08);tip(W,W.X-v*.07,HOLD);if(r()<.6)arc(W,W.X-v*.07,W.y,v,HOLD,4);W.X+=w}],            /* trou large */
  [.2,.18,(W,v)=>{const w=1.1;tip(W,W.X-v*.17);bram(W,W.X,w);W.haz.push({a:W.X-.8,b:W.X+w+.8,lo:W.y+3.15,hi:W.y+9,k:1});ground(W,w)}], /* ronces sous une liane : saut court */
  [.25,.12,(W,v,r)=>{const n=2+(r()*2|0);let y=W.y;for(let i=0;i<n;i++){tip(W,W.X-v*.09);W.X+=v*.27;const w=v*.42;W.led.push({a:W.X,b:W.X+w,y});if(r()<.6)star(W,W.X+w*.5,y+.6);W.X+=w}tip(W,W.X-v*.09);W.X+=v*.27}], /* passerelles */
  [.3,.14,(W,v,r,D)=>{const w=v*(.76+D*.16+r()*.12);tip(W,W.X-v*.08,HOLD);tip(W,W.X+v*.4,HOLD);for(let i=0;i<5;i++)star(W,W.X+v*(.05+i*.17),W.y+2.6+(i&1)*.5);W.X+=w}], /* gouffre : double saut */
  [.3,0,(W,v,r)=>{ground(W,1.2);const x=W.X-.7;W.drum.push({x,y:W.y});tip(W,x+v*.5,HOLD);const w=v*(.86+r()*.12);for(let i=0;i<4;i++)star(W,x+v*(.14+i*.13),W.y+1.7+[.5,1.4,1.6,1.1][i]);W.X+=w}], /* tambour */
  [.35,.66,(W,v,r)=>{const h=3+(r()<.4?1:0);tip(W,W.X-RW-v*.6,HOLD);tip(W,W.X-RW-v*.27,HOLD);if(r()<.5&&W.y<3){W.y+=h;ground(W,v*.5)}else crate(W,1.2+r(),h)}], /* mur : double saut */
  [.4,.24,(W,v,r)=>{tip(W,W.X-RW-v*.2);crate(W,1.2+v*.16,1);tip(W,W.X-v*.09);W.X+=v*(.3+r()*.1)}],                          /* caisse au bord d'un trou */
  [.45,.16,(W,v,r)=>{const w=v*.27;tip(W,W.X-v*.1);bram(W,W.X,w);ground(W,w);ground(W,v*.42);tip(W,W.X-v*.09);W.X+=v*(.26+r()*.08)}], /* ronces puis trou */
  [.5,.34,(W,v)=>{tip(W,W.X-RW-v*.29,HOLD);crate(W,1.1,2);const x=W.X;ground(W,v*.56);bram(W,x+.3,Math.max(.8,v*.18));tip(W,x-.55);}] /* double caisse, ronces derrière */
];
/* prolonge le parcours jusqu'à x */
function extend(W,x){
  while(W.X<x){
    const r=W.r,v=vAt(W.L,W.X),D=1-Math.exp(-W.X/700),ok=[];
    PAT.forEach((p,i)=>{if(p[0]<=D&&i!==W.last&&!(i===3&&W.y>3))for(let n=W.fav.includes(i)?3:p[0]>D-.25?2:1;n--;)ok.push(i)});
    let i=ok[r()*ok.length|0];if(W.y>5)i=4;
    const p=PAT[W.last=i],rest=v*(.62-.34*D+r()*(.5-.22*D)+p[1]);
    if(i!==10&&r()<.22){const n=3+(r()*3|0);for(let k=0;k<n;k++)star(W,W.X+1+k*.8,W.y+.6)}
    /* un étage facultatif, garni d'étoiles, sur les longs plats */
    if(r()<.1){const a=W.X+v*.35,w=v*.9;ground(W,v*1.5);W.led.push({a,b:a+w,y:W.y+2.3});for(let k=0;k<5;k++)star(W,a+w*(.1+k*.2),W.y+2.9)}
    ground(W,rest);p[2](W,v,r,D);ground(W,v*.12+.4);
  }
}
/* oublie ce qui est loin derrière */
function prune(W,x){for(const k of['segs','led','haz'])if(W[k].length&&W[k][0].b<x-60)W[k]=W[k].filter(o=>o.b>x-30);if(W.stars.length&&W.stars[0][0]<x-60)W.stars=W.stars.filter(o=>o[0]>x-30);if(W.drum.length&&W.drum[0].x<x-60)W.drum=W.drum.filter(o=>o.x>x-30)}
/* hauteur du sol entre a et b (le plus haut) */
function top(W,a,b){
  const s=W.segs;let l=0,h=s.length;while(l<h){const m=l+h>>1;if(s[m].b<=a)l=m+1;else h=m}
  let y=PIT;for(;l<s.length&&s[l].a<b;l++)if(s[l].y>y)y=s[l].y;
  return y;
}

/* ---------- coureurs ---------- */
const EV=[];
const ev=(...a)=>{if(EV.length<80)EV.push(a)};
const NAMES='Mirabelle Tartine Zéphyr Biscotte Pépin Caramel Noisette Gaston Olive Pistache Filou Cassis Moka Ficelle Praline Basile Cannelle Bouchon Plume Domino Réglisse Berlingot Fripon Myrtille Pompon Cachou Galette Grelot Bambou Rustine Clémentine Brioche'.split(' ');
/* o : place dans le peloton ; j : sauts restants ; h : durée d'appui restante ; su : trébuchement ; iv : répit ; bu : bulle ; fl : durée depuis le sol ; bf : appui mémorisé */
const runner=(o,x)=>({o,x:x+o,y:0,px:x+o,py:0,gy:0,by:0,vy:0,on:1,j:2,h:0,su:0,iv:0,bu:0,fl:0,bf:0,rs:0,out:0,d:0,hit:0,was:0});
function press(r){r.bf=.12}
function hop(r,me){
  const g=r.on||r.fl<.08&&r.j===2;
  if(!g&&!r.j)return;
  if(!g&&r.j===2)r.j=1;
  r.vy=g?J0:J2;r.j=g?1:0;r.on=0;r.fl=1;r.h=HOLD;r.bf=0;
  if(me)ev(g?'jump':'jump2',r.x,r.y);
}
/* un pas de calcul ; hold : le doigt est posé ; me : évènements pour le joueur */
function stepR(st,W,r,v,hold,me){
  const home=st.cam+r.o;r.px=r.x;r.py=r.y;
  if(r.iv>0)r.iv-=DT;
  if(r.bu>0){ /* bulle de secours : portée au-dessus du parcours, relâchée au-dessus d'un sol sûr */
    r.bu-=DT;r.x+=clamp(home-.4-r.x,-.02,v*DT*1.6);
    const t=Math.max(top(W,r.x-1,r.x+1),top(W,r.x+1,r.x+3)),y=(t===PIT?r.by:r.by=t)+3;r.y+=(y-r.y)*.09;r.vy=0;
    if(r.bu<=0){
      const a=r.x-.4,b=r.x+v*.75,led=W.segs.some(s=>s.a<=a&&s.b>=b)&&!W.haz.some(h=>h.a<b&&h.b>a);
      if(led){r.bu=0;r.iv=1;r.j=1;r.on=0;r.fl=1;r.h=0;r.bf=0;if(me)ev('pop',r.x,r.y)}else r.bu=.001;
    }
    return;
  }
  if(r.su>0)r.su-=DT;
  if(r.bf>0){hop(r,me);r.bf-=DT}
  /* avance */
  const px=r.x;let nx=r.x+(r.su>0?v*.35:r.x<home-.01?v*1.15:v)*DT;if(nx>home&&r.su<=0)nx=Math.max(r.x,home);
  const w=top(W,nx-RW,nx+RW);r.hit=0;
  if(w>r.y+.02){
    if(w-r.y<.34&&r.vy<=6){r.y=w;r.vy=0;r.on=1} /* arête rattrapée de justesse */
    else{const s=W.segs.find(s=>s.y===w&&s.b>nx-RW&&s.a<nx+RW);nx=Math.max(Math.min(nx,(s?s.a:nx)-RW),r.x-.3);r.hit=1;if(top(W,nx-RW,nx+RW)>r.y+.02)nx=px;if(me&&!r.was)ev('bump',nx+RW,r.y+.5)}
  }
  r.was=r.hit;r.x=nx;
  /* chute, saut */
  if(!r.on){
    const up=hold&&r.h>0&&r.vy>0;if(up)r.h-=DT;else r.h=0;
    r.vy-=(up?GH:G)*DT;if(r.vy<-24)r.vy=-24;r.fl+=DT;
  }
  const y0=r.y;let y1=r.on?r.y:r.y+r.vy*DT,g=top(W,r.x-RW,r.x+RW);
  for(const l of W.led)if(l.a<r.x+RW&&l.b>r.x-RW&&l.y<=y0+.02&&l.y>g)g=l.y;
  if(r.on){
    if(g<r.y-.02||g===PIT){r.on=0;r.vy=0;r.fl=0}
  }else if(r.vy<=0&&g!==PIT&&y1<=g){
    y1=g;if(me&&r.vy<-6)ev('land',r.x,g,-r.vy);r.vy=0;r.on=1;r.j=2;r.fl=0;r.h=0;
  }
  if(r.on)r.fl=0;
  r.y=y1;
  /* tambour */
  for(const d of W.drum)if(r.x>d.x-.75&&r.x<d.x+.75&&r.y<=d.y+.38&&r.vy<=0&&r.y>=d.y-.1){r.y=d.y+.38;r.vy=19;r.on=0;r.j=1;r.fl=1;r.h=0;d.t=clock;if(me)ev('drum',d.x,d.y);break}
  /* ronces */
  if(r.iv<=0)for(const h of W.haz)if(h.a<r.x+RW*.7&&h.b>r.x-RW*.7&&r.y<h.hi-.12&&r.y+RH>h.lo+.12){r.su=.42;r.iv=1.1;if(h.k)r.vy=Math.min(r.vy,-2);if(me)ev('ouch',r.x,r.y+.5);break}
  /* hors course : tombé ou distancé */
  const pit=r.y<r.gy-9;if(r.on)r.gy=r.y;
  if(pit||r.x<st.cam-4.4){
    if(r.rs>0){r.rs--;r.bu=1.3;r.by=r.gy||0;r.y=Math.max(r.y,r.by-2);r.x=Math.max(r.x,st.cam-2.8);r.su=0;if(me)ev('bubble',r.x,r.y)}
    else{r.out=st.n;r.d=r.x;if(me)ev('out',r.x,r.y,pit?1:0)}
  }
}
/* ---------- foule ----------
   q : adresse (écart type sur l'instant d'appui, en secondes) ; e : étourderies ; k : saut conseillé suivant ; s : graine */
function rnd(r){r.s=(r.s*16807)%2147483647;return r.s/2147483647}
const gau=r=>rnd(r)+rnd(r)+rnd(r)-1.5; /* écart type 0,5 */
function aim(W,r,v){const t=W.tips[r.k-W.t0];if(!t)return;r.ax=t[0]+gau(r)*2*r.q*v;r.ah=t[1]?clamp(t[1]+gau(r)*r.q*1.5,.03,HOLD):0;r.no=rnd(r)<r.e*(1+r.x/900)?1:0}
function rival(st,W,r,v){
  while(r.k-W.t0<W.tips.length&&r.ax===null)aim(W,r,v);
  if(r.ax!==null&&r.x>=r.ax&&r.bu<=0){if(!r.no){press(r);r.hd=r.ah}r.k++;r.ax=null;aim(W,r,v)}
  /* bloqué contre un mur : saute dès qu'il réagit, et encore en l'air s'il le faut */
  if(r.hit){r.wt+=DT;if(r.on&&r.wt>.12+r.q||!r.on&&r.j&&r.vy<1){press(r);r.hd=HOLD;r.wt=0}}else r.wt=0;
  const hold=r.hd>0;if(hold)r.hd-=DT;
  return hold;
}

/* ---------- partie ---------- */
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const DORD=['facile','moyen','difficile','expert'];
const daySeed=(dy,d)=>(dy*31+DORD.indexOf(d)*977+4211)%2147480000;
function fresh(d,mode,g,sd){
  const L=LV[d]||LV.moyen,dy=day(),seed=mode==='jour'?daySeed(dy,d):sd||1+(Math.random()*2147480000|0);
  const st={mode:'play',seed,day:mode==='jour'?dy:0,cam:0,n:0,wait:1,rest:0,stars:0,rec:[],me:runner(0,0),riv:[],gh:null,dn:0};
  st.me.rs=L.rs;
  const n=mode==='debout'?29:9,r=rng(seed+((mode==='jour'?0:1)*7919)),nm=NAMES.slice(),q=mode==='debout'?2.1:1;
  for(let i=0;i<n;i++){
    const R=runner(n>10?-3.2+i*.26:[-2.6,-1.9,-1.2,-.6,.7,1.4,2.1,2.9,3.6][i],0),a=r();
    R.s=1+(r()*2147480000|0);Object.assign(R,{k:0,ax:null,ah:0,no:0,hd:0,wt:0});R.q=(.02+.07*a)*L.sk*q;R.e=(.004+.05*r()*(.15+a))*L.sk*q;R.a=((i*3+(seed%8))%8)+8*(r()*24|0);R.nm=nm.splice(r()*nm.length|0,1)[0]||'Coureur';st.riv.push(R);
  }
  if(g&&g.rec){st.gh=Object.assign(runner(0,0),{rs:L.rs,i:0,p:0,rec:g.rec})}
  return st;
}
/* parcours de la partie : reconstruit au besoin, il n'est jamais enregistré */
let WL=null;
function world(S){
  const st=S.st;
  if(!WL||WL.seed!==st.seed||WL.L!==lv(S)||WL.lo>st.cam){
    WL=mkWorld(st.seed,S.diff);WL.t0=0;WL.lo=0;
  }
  extend(WL,st.cam+45);
  if(st.cam-WL.lo>120){prune(WL,st.cam);WL.lo=st.cam-29;const k=Math.min(...st.riv.filter(r=>!r.out).map(r=>r.k),1e9);if(k<1e9&&k>WL.t0+40){WL.tips.splice(0,k-WL.t0);WL.t0=k}}
  return WL;
}
const dist=r=>Math.max(0,Math.floor((r.out?r.d:r.x)-r.o));
/* un pas pour tout le monde ; hold : doigt posé */
function tick(S,hold){
  const st=S.st,W=world(S),v=vAt(W.L,st.cam),me=st.me;
  st.n++;st.cam+=v*DT;
  for(const r of st.riv)if(!r.out){stepR(st,W,r,v,rival(st,W,r,v));if(r.out){st.dn++;ev('fall',r.x,r.y,r.nm)}}
  const g=st.gh;
  if(g&&!g.out){while(g.i<g.rec.length&&Math.abs(g.rec[g.i])<=st.n){if(g.rec[g.i]>0){press(g);g.p=1}else g.p=0;g.i++}stepR(st,W,g,v,g.p)}
  if(me.out)return;
  stepR(st,W,me,v,hold,1);
  if(me.bu<=0)for(let i=W.stars.length-1;i>=0;i--){const s=W.stars[i];if(Math.abs(s[0]-me.x)<.62&&Math.abs(s[1]-me.y-.5)<.8){W.stars.splice(i,1);st.stars++;ev('star',s[0],s[1])}}
  if(me.out){st.mode='dead';st.rest=0}
  else if(modeOf(S)==='debout'&&st.dn>=st.riv.length){st.mode='won';st.rest=0;ev('won',me.x,me.y)}
}
const rank=st=>1+st.riv.filter(r=>!r.out||dist(r)>dist(st.me)).length;

/* ==================== affichage ==================== */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,cx=null,VW=390,VH=600,K=80,k=26; /* K : pixels réels par mètre des images préparées ; k : échelle de l'image en cours */
const HX=4; /* place du joueur, en mètres depuis le bord gauche */
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
const ell=(g,x,y,a,b,t)=>{g.beginPath();g.ellipse(x,y,a,b,t||0,0,TAU)};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const vgrad=(g,a,b,...c)=>{const q=g.createLinearGradient(0,a,0,b);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const rgrad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const hash=n=>{let x=Math.imul(n^(n>>>15),2246822519);x=Math.imul(x^(x>>>13),3266489917);return((x^(x>>>16))>>>0)/4294967296};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};

/* ---------- pays traversés ----------
   sky : haut, milieu, horizon ; hill : lointain → proche ; gr : herbe, terre, fond ; cr : caisses ; pr : décor ; sun : astre [couleur, hauteur, taille] */
const LANDS=[
  {n:'La pinède',sky:['#43539b','#e58fa0','#ffdcae'],hill:['#9a83b8','#6b689f','#42527f'],gr:['#83d391','#2f6664','#17323f'],cr:'#c98a52',pr:'pin',pc:['#2f6b63','#27575a'],sun:['#fff0c9',.5,1.5]},
  {n:'Le canyon',sky:['#2f93c2','#9fd8dc','#ffe6b8'],hill:['#eab087','#d47d57','#a54f3e'],gr:['#ffc869','#a94d37','#5a2833'],cr:'#b9764a',pr:'cactus',pc:['#4f8f5a','#3b7350'],sun:['#fffbe0',.2,1.1]},
  {n:'Le grand blanc',sky:['#5487cb','#a9cff0','#f3faff'],hill:['#b9d3ee','#8db0d9','#5f86b8'],gr:['#ffffff','#8fb1d3','#48699a'],cr:'#a8785a',pr:'sapin',pc:['#3f7285','#335f74'],sun:['#ffffff',.3,1]},
  {n:'La lagune',sky:['#0e86ad','#64cfd0','#fdf3c6'],hill:['#7fcfc4','#3f9fa1','#1f7282'],gr:['#ffe7a3','#cf9558','#7c4a3c'],cr:'#d59a55',pr:'palmier',pc:['#3f9e63','#2f7f58'],sun:['#fffbe0',.26,1.2]},
  {n:'Les vergers',sky:['#4a4f94','#ee8661','#ffd484'],hill:['#c2707a','#94465f','#5b2c4d'],gr:['#f3b04a','#7d3d40','#3f2039'],cr:'#b5673c',pr:'arbre',pc:['#d9552f','#b63d33'],sun:['#ffe9a6',.56,1.8]},
  {n:'La nuit claire',sky:['#0b1240','#2d2f7d','#8a5aa8'],hill:['#3b3a86','#28296a','#191b4b'],gr:['#6fd9c8','#263f70','#101a3d'],cr:'#6d6fae',pr:'lampion',pc:['#2c3b78','#22305f'],sun:['#f1f4ff',.2,1]}
];
const LEN=420,FADE=55; /* longueur d'un pays, fondu */
const landAt=(S,x)=>modeOf(S)==='nuit'?5:(((S.st.seed%6)+Math.floor(Math.max(0,x)/LEN))%6+6)%6;
let lk='',lc=null;
function land(S){
  const x=Math.max(0,S.st.cam),a=landAt(S,x),b=landAt(S,x+FADE),t=a===b?0:Math.round((x+FADE)%LEN/FADE*40)/40,key=a+'/'+b+'/'+t;
  if(key===lk)return lc;lk=key;
  const A=LANDS[a],B=LANDS[b],m=(p,q)=>p.map((c,i)=>t?mix(c,q[i],t):c);
  return lc={sky:m(A.sky,B.sky),hill:m(A.hill,B.hill),gr:m(A.gr,B.gr),cr:t?mix(A.cr,B.cr,t):A.cr,sun:[t?mix(A.sun[0],B.sun[0],t):A.sun[0],lerp(A.sun[1],B.sun[1],t),lerp(A.sun[2],B.sun[2],t)],night:a===5?1-t:b===5?t:0};
}

/* ---------- coureurs ---------- */
const PETS=[
  ['Renard','#f2843f','#fff0db','#7c3518'],['Lapin','#cfc3e6','#ffffff','#f3a3ba'],['Ours','#ad754c','#efd2aa','#6d4227'],['Grenouille','#74c552','#ecf8c4','#3f7f31'],
  ['Canard','#ffd342','#fff3bd','#f5872b'],['Chat','#707b99','#e4e9f4','#454d68'],['Cochon','#f8a9b8','#ffdbe1','#d9718a'],['Mouton','#fbf4e8','#ffffff','#5c4b58']
];
/* [nom, prix en étoiles] ; la couronne se gagne */
const WEAR=[['Sans rien',0],['Écharpe',0],['Bonnet',40],['Lunettes',80],['Nœud papillon',120],['Casquette',180],['Chapeau de paille',250],['Cape',350],['Couronne de laurier',-1]];
const SCARF=['#e8434f','#3f7fe0','#8a4fd0','#1fa38a'];
/* dessin d'un coureur tourné vers la droite, pieds en (0,0), haut d'un mètre environ ; f : 0 à 7 course, 8 montée, 9 chute, 10 choc, 11 repos */
function pet(g,a,w,f,sc){
  const [,c,b,d]=PETS[a],run=f<8,p=f/8*TAU,air=f===8?1:f===9?-1:0,hit=f===10,idle=f===11,sh=mix(c,'#1c1030',.28),lt=mix(c,'#ffffff',.35),scarf=SCARF[sc%4];
  const bob=run?Math.abs(Math.sin(p))*.045:0;
  g.lineCap=g.lineJoin='round';g.save();
  const foot=(q,back)=>{ /* jambe et pied */
    let x,y;if(run){x=Math.sin(q)*.27;y=-Math.max(0,Math.cos(q))*.17}else if(air>0){x=back?-.24:.14;y=back?-.05:-.15}else if(air<0){x=back?-.12:.2;y=back?-.1:-.02}else if(hit){x=back?-.2:.24;y=-.06}else{x=back?-.1:.1;y=0}
    g.strokeStyle=back?sh:mix(c,'#1c1030',.12);g.lineWidth=.12;g.beginPath();g.moveTo(back?-.05:.05,-.24-bob);g.quadraticCurveTo(x*.5+.07,-.16+y*.4,x,-.05+y);g.stroke();
    g.fillStyle=a===4?d:back?mix(d,'#1c1030',.2):d;ell(g,x+.055,-.045+y,.115,.055,run?-Math.max(0,-Math.sin(q))*.5:0);g.fill();
  };
  const arm=(q,back)=>{const x=run?Math.sin(q)*.2:air?(back?-.2:.24):idle?.04:.2,y=run?-.3:air>0?-.62:air<0?-.5:hit?-.55:-.26;g.strokeStyle=back?sh:mix(c,'#1c1030',.1);g.lineWidth=.1;g.beginPath();g.moveTo(back?-.03:.02,-.42-bob);g.quadraticCurveTo(x*.4-.03,(y-.42)/2+.04,x,y-bob);g.stroke()};
  foot(p+Math.PI,true);arm(p,true);
  g.translate(0,-bob);if(air)g.rotate(air*-.1);if(hit)g.rotate(-.3);
  const wag=run?Math.sin(p*2)*.05:0;
  /* cape, derrière */
  if(w===7){g.fillStyle='#d5323f';g.beginPath();g.moveTo(.02,-.52);g.quadraticCurveTo(-.3,-.5,-.62,-.3+wag*2-air*.12);g.quadraticCurveTo(-.5,-.16+wag,-.36,-.14);g.quadraticCurveTo(-.14,-.2,-.02,-.3);g.closePath();g.fill()}
  /* queue */
  g.fillStyle=c;g.strokeStyle=c;
  if(a===0){g.beginPath();g.moveTo(-.16,-.3);g.bezierCurveTo(-.4,-.16,-.68,-.3+wag,-.72,-.56+wag*2);g.bezierCurveTo(-.5,-.6,-.34,-.5,-.14,-.44);g.closePath();g.fill();g.fillStyle=b;g.beginPath();g.moveTo(-.72,-.56+wag*2);g.quadraticCurveTo(-.7,-.42+wag,-.6,-.35+wag);g.quadraticCurveTo(-.56,-.48,-.53,-.56+wag);g.closePath();g.fill()}
  else if(a===1){g.fillStyle=b;disc(g,-.27,-.28+wag,.1);g.fill()}
  else if(a===2){disc(g,-.25,-.32,.07);g.fill()}
  else if(a===4){g.beginPath();g.moveTo(-.16,-.42);g.lineTo(-.42,-.5+wag);g.lineTo(-.18,-.24);g.closePath();g.fill()}
  else if(a===5){g.lineWidth=.085;g.beginPath();g.moveTo(-.2,-.28);g.bezierCurveTo(-.46,-.24,-.4,-.6+wag,-.58,-.66+wag*2);g.stroke()}
  else if(a===6){g.lineWidth=.05;g.strokeStyle=d;g.beginPath();g.arc(-.29,-.36+wag,.055,.6,5.6);g.stroke()}
  /* corps */
  if(a===7){g.fillStyle=mix(c,'#8a7aa8',.18);for(const [x,y,r] of[[-.17,-.28,.13],[-.2,-.44,.13],[.02,-.22,.13],[.16,-.3,.12]]){disc(g,x,y,r);g.fill()}}
  g.fillStyle=vgrad(g,-.62,-.12,c,mix(c,'#1c1030',.14));ell(g,0,-.37,.255,.235);g.fill();
  g.fillStyle=b;ell(g,.09,-.34,.15,.165);g.fill();
  /* oreilles arrière et tête */
  const ear=(x,y,back)=>{
    const C=back?sh:c;g.fillStyle=C;
    if(a===0||a===5){g.beginPath();g.moveTo(x-.12,y+.12);g.lineTo(x-.05,y-.2);g.lineTo(x+.13,y+.05);g.closePath();g.fill();if(!back){g.fillStyle=a===0?d:'#f0a7b8';g.beginPath();g.moveTo(x-.06,y+.07);g.lineTo(x-.03,y-.1);g.lineTo(x+.07,y+.04);g.closePath();g.fill()}}
    else if(a===1){g.save();g.translate(x,y+.08);g.rotate(-.35-(run?.25+Math.sin(p*2)*.12:0)+air*-.35);ell(g,0,-.22,.075,.24);g.fill();if(!back){g.fillStyle=d;ell(g,.01,-.21,.036,.17);g.fill()}g.restore()}
    else if(a===2){disc(g,x,y,.105);g.fill();if(!back){g.fillStyle=d;disc(g,x,y,.055);g.fill()}}
    else if(a===6){g.beginPath();g.moveTo(x-.1,y+.08);g.quadraticCurveTo(x-.12,y-.12,x+.04,y-.1);g.quadraticCurveTo(x+.12,y,x+.08,y+.1);g.closePath();g.fill();if(!back){g.strokeStyle=d;g.lineWidth=.03;g.stroke()}}
    else if(a===7){g.fillStyle=back?mix(d,'#1c1030',.3):d;g.save();g.translate(x-.12,y+.14);g.rotate(.5+wag*3);ell(g,-.07,0,.13,.06);g.fill();g.restore()}
  };
  const hx=.06,hy=-.72;
  if(a!==3&&a!==4)ear(hx+.12,hy-.25,true);
  if(a===3){g.fillStyle=sh;disc(g,hx+.2,hy-.22,.12);g.fill()}
  if(a===7){g.fillStyle=c;for(const [x,y,r] of[[-.2,-.08,.14],[-.2,-.22,.14],[-.06,-.32,.15],[.1,-.31,.13],[-.08,.12,.15]]){disc(g,hx+x,hy+y,r);g.fill()}}
  g.fillStyle=vgrad(g,hy-.32,hy+.3,a===7?mix(d,'#ffffff',.12):lt,a===7?d:c,a===7?d:mix(c,'#1c1030',.08));ell(g,hx,hy,.33,.29);g.fill();
  if(a===7){g.fillStyle=c;ell(g,hx-.04,hy-.22,.25,.13);g.fill()}
  /* museau */
  if(a===0){g.fillStyle=b;g.beginPath();g.moveTo(hx+.02,hy+.24);g.quadraticCurveTo(hx+.1,hy+.02,hx+.33,hy+.02);g.lineTo(hx+.43,hy+.1);g.quadraticCurveTo(hx+.28,hy+.28,hx+.02,hy+.27);g.closePath();g.fill();g.fillStyle='#33202a';disc(g,hx+.42,hy+.09,.045);g.fill()}
  else if(a===4){g.fillStyle=d;g.beginPath();g.moveTo(hx+.24,hy-.02);g.quadraticCurveTo(hx+.42,hy-.02,hx+.52,hy+.09);g.quadraticCurveTo(hx+.4,hy+.17,hx+.24,hy+.15);g.closePath();g.fill();g.strokeStyle=c;g.lineWidth=.07;g.beginPath();g.moveTo(hx-.04,hy-.27);g.quadraticCurveTo(hx-.1,hy-.42,hx-.2,hy-.4+wag);g.stroke()}
  else if(a===6){g.fillStyle=mix(c,'#ffffff',.25);ell(g,hx+.28,hy+.08,.11,.1);g.fill();g.fillStyle=d;ell(g,hx+.29,hy+.08,.02,.032);g.fill();ell(g,hx+.345,hy+.08,.016,.03);g.fill()}
  else if(a===3){g.strokeStyle=d;g.lineWidth=.035;g.beginPath();g.moveTo(hx+.04,hy+.12);g.quadraticCurveTo(hx+.2,hy+.2,hx+.31,hy+.06);g.stroke()}
  else{g.fillStyle=a===7?mix(d,'#ffffff',.2):b;ell(g,hx+.21,hy+.11,.13,.1);g.fill();g.fillStyle=a===1?d:'#33202a';ell(g,hx+.29,hy+.05,.04,.03);g.fill()}
  if(a!==3&&a!==4)ear(hx-.12,hy-.25,false);
  /* yeux et joue */
  const eye=(x,y,s)=>{
    if(hit){g.strokeStyle='#2a1a2c';g.lineWidth=.035;g.beginPath();g.moveTo(x-.045,y-.045);g.lineTo(x+.045,y+.045);g.moveTo(x+.045,y-.045);g.lineTo(x-.045,y+.045);g.stroke();return}
    g.fillStyle='#fff';ell(g,x,y,.075*s,.09*s);g.fill();g.fillStyle='#2a1a2c';ell(g,x+.022,y+(air<0?.02:0),.043*s,.058*s);g.fill();g.fillStyle='#fff';disc(g,x+.036,y-.026,.016);g.fill();
  };
  if(a===3){g.fillStyle=c;disc(g,hx+.02,hy-.24,.13);g.fill();eye(hx+.22,hy-.23,1);eye(hx+.05,hy-.25,1.1)}else{eye(hx+.24,hy-.07,.88);eye(hx+.08,hy-.07,1)}
  g.fillStyle='rgba(240,90,110,.32)';ell(g,hx-.02,hy+.09,.06,.04);g.fill();
  /* accessoires */
  if(w===1){g.fillStyle=scarf;g.beginPath();g.moveTo(-.1,-.5);g.quadraticCurveTo(-.36,-.54+wag,-.6,-.42+wag*2.4-air*.12);g.lineTo(-.56,-.3+wag*2-air*.1);g.quadraticCurveTo(-.34,-.4+wag,-.1,-.4);g.closePath();g.fill();rr(g,-.2,-.52,.44,.12,.06);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-.47,-.49+wag*1.8-air*.07,.05,.13)}
  else if(w===2){g.fillStyle=scarf;g.beginPath();g.ellipse(hx-.03,hy-.17,.31,.27,-.08,Math.PI,TAU);g.closePath();g.fill();g.fillStyle='#fff';rr(g,hx-.36,hy-.22,.64,.11,.05);g.fill();disc(g,hx-.08,hy-.45,.09);g.fill()}
  else if(w===3){g.fillStyle='#1b1d2c';rr(g,hx+.0,hy-.15,.18,.15,.05);g.fill();rr(g,hx+.19,hy-.15,.15,.15,.05);g.fill();g.strokeStyle='#1b1d2c';g.lineWidth=.035;g.beginPath();g.moveTo(hx-.28,hy-.12);g.lineTo(hx+.3,hy-.11);g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.fillRect(hx+.03,hy-.12,.05,.03);g.fillRect(hx+.215,hy-.12,.04,.03)}
  else if(w===4){g.fillStyle='#d5323f';g.beginPath();g.moveTo(.12,-.45);g.lineTo(-.02,-.53);g.lineTo(-.02,-.37);g.closePath();g.fill();g.beginPath();g.moveTo(.12,-.45);g.lineTo(.26,-.53);g.lineTo(.26,-.37);g.closePath();g.fill();g.fillStyle='#8e1626';disc(g,.12,-.45,.04);g.fill()}
  else if(w===5){g.fillStyle='#2f6fd6';g.beginPath();g.ellipse(hx-.03,hy-.16,.31,.22,-.06,Math.PI,TAU);g.closePath();g.fill();g.fillStyle='#1f4fa6';rr(g,hx+.1,hy-.2,.38,.07,.035);g.fill();g.fillStyle='#fff';disc(g,hx+.08,hy-.27,.045);g.fill()}
  else if(w===6){g.fillStyle='#e9c36a';ell(g,hx,hy-.18,.47,.085,-.06);g.fill();g.beginPath();g.ellipse(hx-.02,hy-.19,.25,.24,-.06,Math.PI,TAU);g.closePath();g.fill();g.fillStyle='#b8433d';g.save();g.translate(hx-.02,hy-.22);g.rotate(-.06);g.fillRect(-.25,-.05,.5,.065);g.restore()}
  else if(w===7){g.fillStyle='#d5323f';rr(g,-.18,-.52,.4,.08,.04);g.fill();g.fillStyle='#ffd24a';disc(g,.16,-.48,.045);g.fill()}
  else if(w===8){for(let i=0;i<9;i++){const t=Math.PI*(1.06+i*.11),x=hx+Math.cos(t)*.32,y=hy-.08+Math.sin(t)*.26;g.fillStyle=i&1?'#e9b62c':'#ffdf6b';g.save();g.translate(x,y);g.rotate(t+.6+(i&1)*.9);ell(g,0,-.03,.04,.09);g.fill();g.restore()}}
  foot(p,false);arm(p+Math.PI,false);
  g.restore();
}
const pics={};
function sprite(a,w,f,sc){
  const id=a*10000+w*1000+sc*100+f;if(pics[id])return pics[id];
  const c=mkc(K*1.9,K*1.8),g=c.getContext('2d');g.setTransform(K,0,0,K,K*1.05,K*1.55);
  pet(g,a,w,f,sc);return pics[id]=c;
}
function pose(r,st){
  if(r.su>0)return 10;if(st.wait)return 11;
  if(!r.on)return r.vy>0?8:9;
  return((r.x*1.25+r.o*3)%1+1)%1*8|0;
}
const rivLook=r=>[r.a%8,[0,1,1,2,5,0][(r.a>>3)%6],(r.a>>6)%4];

/* ---------- décor ---------- */
const X=x=>(x-camX+HX)*k,Y=y=>gy0-(y-camY)*k;
let camX=0,camY=0,gy0=400;
function hills(L,S){
  const H=VH*DPR,W=cv.width,par=[.08,.18,.36],amp=[1.9,1.6,1.15],bas=[6.6,4.4,2.3],q=S.st.seed%997;
  for(let i=0;i<3;i++){
    const s=k*(.8+i*.1),off=camX*par[i]+q*3.7+i*51,y0=gy0+camY*k*par[i]*.8-bas[i]*k,hy=x=>{const u=x*[.21,.33,.5][i];return(Math.sin(u)+Math.sin(u*2.3+1.7+i)*.45+Math.sin(u*.41+q)*.8)*amp[i]*.6};
    cx.beginPath();cx.moveTo(0,H);const st=Math.max(6,W/56);
    for(let px=0;px<=W+st;px+=st)cx.lineTo(px,y0-hy(off+px/s)*s);
    cx.lineTo(W,H);cx.closePath();
    cx.fillStyle=vgrad(cx,y0-amp[i]*s*1.4,y0+k*5,L.hill[i],mix(L.hill[i],L.sky[2],.38-.1*i));cx.fill();
    /* silhouettes sur la crête proche */
    if(i===2)for(let c=Math.floor(off/1.9)-1;c<(off+W/s)/1.9+1;c++){const h=hash(c*31+q);if(h<.45)continue;const x=(c+h*.6)*1.9,px=(x-off)*s;cx.save();cx.translate(px,y0-hy(x)*s+.1*k);cx.scale(k*(.55+h*.5),k*(.55+h*.5));prop(cx,LANDS[landAt(S,camX)].pr,[mix(L.hill[2],'#0a1030',.16),mix(L.hill[2],'#0a1030',.08)],h,true);cx.restore()}
  }
}
/* éléments plantés : pied en (0,0), environ 2 à 3 mètres */
function prop(g,t,c,h,far){
  if(t==='pin'||t==='sapin'){
    g.fillStyle=far?c[0]:'#5b4038';g.fillRect(-.07,-.5,.14,.55);
    for(let i=0;i<3;i++){const y=-.4-i*.55,w=.72-i*.17;g.fillStyle=c[i&1];g.beginPath();g.moveTo(-w,y);g.quadraticCurveTo(0,y+.16,w,y);g.lineTo(0,y-.95);g.closePath();g.fill();if(t==='sapin'&&!far){g.fillStyle='rgba(255,255,255,.92)';g.beginPath();g.moveTo(-w*.55,y-.42);g.quadraticCurveTo(-.12,y-.3,0,y-.42);g.quadraticCurveTo(.16,y-.26,w*.5,y-.46);g.lineTo(0,y-.95);g.closePath();g.fill()}}
  }else if(t==='cactus'){
    g.strokeStyle=c[0];g.lineCap='round';g.lineJoin='round';g.lineWidth=.32;g.beginPath();g.moveTo(0,0);g.lineTo(0,-1.7-h*.5);g.stroke();
    g.lineWidth=.22;g.beginPath();g.moveTo(0,-.75);g.lineTo(-.48,-.8);g.lineTo(-.48,-1.25);g.moveTo(0,-1);g.lineTo(.45,-1.02);g.lineTo(.45,-1.55);g.stroke();
    if(!far){g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=.04;g.beginPath();g.moveTo(-.06,-.1);g.lineTo(-.06,-1.7);g.stroke();g.fillStyle='#ff7d8a';disc(g,.45,-1.7,.1);g.fill()}
  }else if(t==='palmier'){
    g.strokeStyle=far?c[0]:'#9a6a44';g.lineCap='round';g.lineWidth=.17;g.beginPath();g.moveTo(0,.05);g.quadraticCurveTo(.28,-1.1,.08+h*.3,-2.2);g.stroke();
    const x=.08+h*.3;for(let i=0;i<6;i++){const a=-2.9+i*.55;g.fillStyle=c[i&1];g.save();g.translate(x,-2.2);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.55,-.32,1.1,.2);g.quadraticCurveTo(.5,.02,0,.08);g.closePath();g.fill();g.restore()}
    if(!far){g.fillStyle='#7c4a2c';disc(g,x-.07,-2.1,.09);g.fill();disc(g,x+.1,-2.07,.09);g.fill()}
  }else if(t==='arbre'){
    g.strokeStyle=far?c[0]:'#5c3430';g.lineCap='round';g.lineWidth=.18;g.beginPath();g.moveTo(0,.05);g.lineTo(0,-1.1);g.moveTo(0,-.8);g.lineTo(.3,-1.2);g.stroke();
    for(const [x,y,r,i] of[[-.42,-1.35,.45,1],[.44,-1.4,.42,1],[0,-1.75,.58,0]]){g.fillStyle=c[i];disc(g,x,y,r);g.fill()}
    if(!far){g.fillStyle='#ffd566';for(const [x,y] of[[-.3,-1.4],[.2,-1.75],[.5,-1.3],[-.12,-2]]){disc(g,x,y,.075);g.fill()}}
  }else{ /* lampion sur son mât */
    g.strokeStyle=c[0];g.lineWidth=.08;g.lineCap='round';g.beginPath();g.moveTo(0,.05);g.lineTo(0,-1.9);g.quadraticCurveTo(0,-2.2,.34,-2.18);g.stroke();
    if(!far){g.fillStyle=rgrad(g,.34,-1.9,1.1,'rgba(255,200,110,.5)','rgba(255,180,90,0)');disc(g,.34,-1.9,1.1);g.fill()}
    g.fillStyle=far?c[1]:'#ffbf63';ell(g,.34,-1.9,.2,.25);g.fill();if(!far){g.fillStyle='#d8703a';g.fillRect(.24,-2.18,.2,.06);g.fillRect(.24,-1.68,.2,.06)}
  }
}
function scenery(S,L,W){
  const w=cv.width/k,x0=camX-HX,x1=x0+w,H=cv.height;
  /* plantes et poteaux derrière les coureurs */
  for(let c=Math.floor(x0/4.3)-1;c<x1/4.3+1;c++){
    const h=hash(c*77+S.st.seed%9973),x=(c+h*.7)*4.3;if(h<.38||x<-13)continue;
    const y=top(W,x-.35,x+.35);if(y===PIT||top(W,x-.35,x-.3)!==y||top(W,x+.3,x+.35)!==y)continue;
    const q=W.segs.find(s=>s.a<=x&&s.b>x);if(q&&q.k)continue;
    const T=LANDS[landAt(S,x)];cx.save();cx.translate(X(x),Y(y)+.06*k);const z=k*(.85+h*.35);cx.scale(z,z);prop(cx,T.pr,T.pc,h);cx.restore();
  }
  /* panneaux de distance, tous les 250 m, et fanion du record */
  for(let m=Math.max(250,Math.ceil((x0-1)/250)*250);m<x1+1;m+=250)sign(W,m,String(m),'#8a5a38','#fff3d6');
  if(best>30&&best>x0-1&&best<x1+1)sign(W,best,'Record','#d5323f','#fff');
  /* sol */
  cx.lineJoin='round';
  for(let i=0;i<W.segs.length;i++){
    const s=W.segs[i];if(s.b<x0||s.a>x1)continue;
    const a=X(Math.max(s.a,x0-1)),b=X(Math.min(s.b,x1+1)),y=Y(s.k?s.g:s.y);
    const la=W.segs[i-1],ra=W.segs[i+1],pl=!la||la.b<s.a-.01,pr=!ra||ra.a>s.b+.01;
    cx.fillStyle=vgrad(cx,y,y+k*7,L.gr[1],L.gr[2]);
    if(pl||pr){cx.beginPath();cx.moveTo(a,y);cx.lineTo(b,y);cx.lineTo(b-(pr?.25*k:0),H);cx.lineTo(a+(pl?.25*k:0),H);cx.closePath();cx.fill()}else cx.fillRect(a-.6,y,b-a+1.2,H-y);
    cx.fillStyle='rgba(10,8,30,.09)';for(const q of[1.5,3.3,5.6]){const Yq=y+k*q,h=k*(.28+q*.12),d=.25*k*(Yq+h-y)/(H-y);if(Yq<H)cx.fillRect(a+(pl?d:-.6),Yq,b-a-(pl?d:-.6)-(pr?d:-.6),h)}
    /* cailloux enfouis */
    cx.fillStyle='rgba(255,255,255,.075)';for(let c=Math.ceil(Math.max(s.a,x0-1)/1.1);c<Math.min(s.b-.3,x1)/1.1;c++){const h=hash(c*13+7),q=hash(c*29+3);if(h<.35||c*1.1<s.a+.3)continue;ell(cx,X(c*1.1),y+k*(.65+q*3.4),k*(.09+h*.16),k*(.06+h*.09));cx.fill()}
    /* herbe */
    const t=.24*k,A=a-(pl?.08*k:0),B=b+(pr?.08*k:0);
    cx.fillStyle=mix(L.gr[0],L.gr[1],.42);rr(cx,A,y-.02*k,B-A,t*1.55,[pl?t*.6:0,pr?t*.6:0,pr?t*.6:0,pl?t*.6:0]);cx.fill();
    cx.fillStyle=L.gr[0];rr(cx,A,y-.05*k,B-A,t,[pl?t*.5:0,pr?t*.5:0,pr?t*.5:0,pl?t*.5:0]);cx.fill();
    cx.beginPath();for(let c=Math.ceil(Math.max(s.a+.15,x0-1)/.34);c<Math.min(s.b-.15,x1)/.34;c++){const h=hash(c*53+11),x=X(c*.34);if(h<.5){cx.moveTo(x-.07*k,y+t*.7);cx.lineTo(x,y+t*(1.25+h));cx.lineTo(x+.07*k,y+t*.7)}else if(h>.82){cx.moveTo(x-.05*k,y);cx.lineTo(x-.02*k,y-.2*k);cx.lineTo(x+.03*k,y);cx.lineTo(x+.1*k,y-.15*k);cx.lineTo(x+.09*k,y)}}cx.fill();
    cx.fillStyle='rgba(255,255,255,.38)';cx.fillRect(A+t*.3,y-.05*k,B-A-t*.6,Math.max(1,.035*k));
  }
  for(const s of W.segs)if(s.k&&s.b>x0&&s.a<x1)crates(s,L);
  /* passerelles de planches */
  for(const l of W.led)if(l.b>x0&&l.a<x1){
    const a=X(l.a),b=X(l.b),y=Y(l.y),n=Math.max(2,Math.round((l.b-l.a)/.5)),d=(b-a)/n;
    cx.strokeStyle='rgba(40,24,30,.55)';cx.lineWidth=.05*k;cx.beginPath();for(const x of[a+.15*k,b-.15*k]){cx.moveTo(x,y);cx.lineTo(x,y+.5*k)}cx.moveTo(a+.15*k,y+.45*k);cx.quadraticCurveTo((a+b)/2,y+.75*k,b-.15*k,y+.45*k);cx.stroke();
    for(let i=0;i<n;i++){cx.fillStyle=mix(L.cr,i&1?'#ffffff':'#2a1420',i&1?.12:.08);rr(cx,a+i*d+.6,y-.02*k,d-1.2,.2*k,.05*k);cx.fill()}
    cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(a+.05*k,y-.02*k,b-a-.1*k,Math.max(1,.035*k));
  }
  for(const h of W.haz)if(h.b>x0-1&&h.a<x1+1)(h.k?vine:bramble)(h,L);
  for(const d of W.drum)if(d.x>x0-1&&d.x<x1+1)drumPic(d);
}
function sign(W,x,t,c,f){
  const y=top(W,x-.1,x+.1);if(y===PIT)return;const px=X(x),py=Y(y);
  cx.fillStyle='#4a3030';cx.fillRect(px-.05*k,py-1.35*k,.1*k,1.4*k);cx.font=`600 ${(.42*k).toFixed(1)}px ${FONT}`;const w=cx.measureText(t).width+.34*k;
  cx.fillStyle=c;rr(cx,px-w/2,py-1.75*k,w,.62*k,.12*k);cx.fill();cx.fillStyle=f;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,px,py-1.43*k);
}
function crates(s,L){
  const g=s.g,n=Math.max(1,Math.round(s.y-g)),a=X(s.a),w=X(s.b)-a,h=(s.y-g)*k/n;
  for(let i=0;i<n;i++){
    const y=Y(s.y)+i*h,b=.11*k;cx.fillStyle=mix(L.cr,'#241020',.42);rr(cx,a,y,w,h,.07*k);cx.fill();
    cx.fillStyle=vgrad(cx,y,y+h,mix(L.cr,'#ffffff',.14),mix(L.cr,'#241020',.12));cx.fillRect(a+b,y+b,w-2*b,h-2*b);
    cx.strokeStyle=mix(L.cr,'#241020',.36);cx.lineWidth=.1*k;cx.beginPath();cx.moveTo(a+b*1.3,y+h-b*1.3);cx.lineTo(a+w-b*1.3,y+b*1.3);cx.stroke();
    cx.strokeStyle=mix(L.cr,'#ffffff',.3);cx.lineWidth=.1*k;rr(cx,a+.06*k,y+.06*k,w-.12*k,h-.12*k,.05*k);cx.stroke();
  }
}
function bramble(h,L){
  const y=Y(h.lo+.1),n=Math.max(2,Math.round((h.b-h.a)/.42)),d=(h.b-h.a)/n;
  cx.lineCap='round';
  for(let i=0;i<n;i++){
    const x=X(h.a+(i+.5)*d),q=hash(Math.round(h.a*7)+i*17),z=k*(.62+q*.14);
    cx.fillStyle='#5a1640';cx.beginPath();for(let j=0;j<=10;j++){const t=Math.PI*(1+j/10),r=j&1?z*.62:z*1.02;cx.lineTo(x+Math.cos(t)*r*.72,y+.04*k+Math.sin(t)*r)}cx.closePath();cx.fill();
    cx.fillStyle='#8c2458';cx.beginPath();for(let j=0;j<=8;j++){const t=Math.PI*(1+j/8),r=j&1?z*.4:z*.7;cx.lineTo(x+Math.cos(t)*r*.72,y+.04*k+Math.sin(t)*r)}cx.closePath();cx.fill();
    cx.fillStyle='#ff5c7a';disc(cx,x+(q-.5)*.3*k,y-.24*k,.065*k);cx.fill();
  }
}
function vine(h){
  const a=X(h.a),b=X(h.b),y=Y(h.lo);
  cx.strokeStyle='#5a1640';cx.lineWidth=.13*k;cx.lineCap='round';cx.beginPath();for(let i=0;i<3;i++){const x=lerp(a,b,.2+i*.3);cx.moveTo(x,-10);cx.lineTo(x+Math.sin(i*2+h.a)*.2*k,y-.4*k)}cx.stroke();
  const n=Math.max(3,Math.round((h.b-h.a)/.45));
  for(let i=0;i<n;i++){
    const x=lerp(a,b,(i+.5)/n),z=k*(.6+hash(i*7+Math.round(h.a*3))*.22);
    cx.fillStyle='#5a1640';cx.beginPath();for(let j=0;j<=16;j++){const t=TAU*j/16,r=j&1?z*.6:z;cx.lineTo(x+Math.cos(t)*r*.62,y-.5*k+Math.sin(t)*r*.8)}cx.closePath();cx.fill();
    cx.fillStyle='#8c2458';disc(cx,x,y-.52*k,z*.36);cx.fill();cx.fillStyle='#ff5c7a';disc(cx,x+.08*k,y-.36*k,.065*k);cx.fill();
  }
}
function drumPic(d){
  const x=X(d.x),y=Y(d.y),q=d.t!==undefined?clamp(1-(clock-d.t)*4,0,1):0,h=(.4+Math.sin(q*9)*.12*q)*k;
  cx.fillStyle='#b32636';cx.beginPath();cx.moveTo(x-.66*k,y-h);cx.lineTo(x-.54*k,y+.03*k);cx.lineTo(x+.54*k,y+.03*k);cx.lineTo(x+.66*k,y-h);cx.closePath();cx.fill();
  cx.strokeStyle='#ffd24a';cx.lineWidth=.06*k;cx.beginPath();for(let i=0;i<4;i++){cx.moveTo(x+(-.6+i*.3)*k,y-h);cx.lineTo(x+(-.42+i*.3)*k,y);cx.lineTo(x+(-.3+i*.3)*k,y-h)}cx.stroke();
  cx.fillStyle='#fff6dc';ell(cx,x,y-h,.68*k,.15*k);cx.fill();cx.strokeStyle='#e0a92e';cx.lineWidth=.05*k;cx.stroke();
}
function starPic(x,y,z,g){
  g=g||cx;g.beginPath();for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,r=i&1?z*.5:z;g.lineTo(x+Math.cos(t)*r,y+Math.sin(t)*r)}g.closePath();
  g.lineJoin='round';g.lineWidth=z*.3;g.strokeStyle='#e08a12';g.stroke();g.fillStyle='#ffd83d';g.fill();g.fillStyle='rgba(255,255,255,.6)';disc(g,x-z*.22,y-z*.2,z*.2);g.fill();
}

/* ---------- effets ---------- */
let parts=[],floats=[],news=[],clock=0,shake=0,best=0,dark=null;
function resetFx(){parts=[];floats=[];news=[];shake=0;EV.length=0}
function puff(x,y,n,c,v,up){if(RM)n=Math.min(n,4);for(let i=0;i<n&&parts.length<160;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.7);parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q+(up||0),l:0,m:.3+Math.random()*.35,r:.05+Math.random()*.09,c:c[i%c.length]})}}
function events(S){
  const dust=['rgba(255,255,255,.85)',land(S).gr[0]];
  for(const e of EV){
    const [n,x,y]=e;
    if(n==='jump')puff(x-.1,y+.05,5,dust,2);
    else if(n==='jump2')puff(x,y,9,['#fff','#cdeaff'],3,-1.5);
    else if(n==='land')puff(x,y+.05,Math.min(9,e[3]*.5|0),dust,2.4,.6);
    else if(n==='star')puff(x,y,8,['#fff3b0','#ffd83d'],3.5);
    else if(n==='bump'){puff(x,y,6,['#fff','#ffd9a0'],3);shake=.1}
    else if(n==='ouch'){puff(x,y,12,['#ff5c7a','#8c2458','#fff'],4);shake=.2}
    else if(n==='drum')puff(x,y+.4,9,['#fff6dc','#ffd24a'],3.5,2);
    else if(n==='bubble'){puff(x,y,14,['#bfe8ff','#fff'],4);floats.push({x,y:y+3,l:0,t:S.st.me.rs?`Encore ${S.st.me.rs} bulle${S.st.me.rs>1?'s':''}`:'Dernière bulle',c:'#dff4ff'})}
    else if(n==='pop')puff(x,y+.5,16,['#bfe8ff','#fff'],4.5);
    else if(n==='out'){puff(x,y+.5,18,['#fff','#ffd9a0'],5);shake=.3}
    else if(n==='fall'){news.push({l:0,t:`${e[3]} s’arrête à ${nf(Math.max(0,x|0))} m`});if(news.length>2)news.shift()}
    else if(n==='won')for(let i=0;i<5;i++)puff(x+i-2,y+1+i%3,14,['#ffd83d','#ff5c7a','#7fdcff','#fff'],6,2);
    sound(n,e);
  }
  EV.length=0;
}
function stepFx(dt){
  for(const p of parts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2*dt;p.vy-=7*dt}
  parts=parts.filter(p=>p.l<p.m);
  for(const p of floats)p.l+=dt;floats=floats.filter(p=>p.l<1.1);
  for(const p of news)p.l+=dt;news=news.filter(p=>p.l<2.2);
  shake=Math.max(0,shake-dt*.8);
}

/* ---------- réglages, étoiles, vestiaire, record du jour ---------- */
const PREF='casse-tete.cohue';
let pref={son:1,mus:1,a:0,w:1,et:0,ok:[0,1],j:{}};
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
const today=()=>{const d=day();if(pref.j.day!==d)pref.j={day:d};return pref.j};

/* ---------- sons de synthèse, musique ---------- */
let ac=null,mast=null,mt=0,mi=0;
function audio(){
  if(!pref.son&&!pref.mus)return;
  try{
    if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mast=ac.createGain();mast.gain.value=.5;mast.connect(ac.destination)}
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
function tone(type,f0,f1,t,v,at){
  const T=ac.currentTime+(at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
  g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);o.connect(g);g.connect(mast);o.start(T);o.stop(T+t+.02);
}
let lastStar=0,combo=0;
function sound(n,e){
  if(!pref.son||!ac||ac.state!=='running')return;
  try{switch(n){
    case 'jump':tone('sine',300,620,.13,.2);break;
    case 'jump2':tone('sine',480,980,.14,.18);tone('triangle',960,1400,.09,.06,.03);break;
    case 'land':if(e[3]>11)tone('sine',120,55,.09,.22);break;
    case 'star':combo=clock-lastStar<.6?Math.min(combo+1,9):0;lastStar=clock;tone('triangle',[784,880,988,1047,1175,1319,1397,1568,1760,1976][combo],[784,880,988,1047,1175,1319,1397,1568,1760,1976][combo],.16,.12);break;
    case 'bump':tone('square',170,80,.1,.12);break;
    case 'ouch':tone('sawtooth',420,110,.22,.13);break;
    case 'drum':tone('sine',190,70,.28,.4);tone('sine',420,900,.2,.12);break;
    case 'bubble':tone('sine',300,900,.35,.18);break;
    case 'pop':tone('sine',900,1500,.07,.18);break;
    case 'out':tone('triangle',520,90,.6,.24);break;
    case 'won':[523,659,784,1047,1319].forEach((f,i)=>tone('triangle',f,f,.3,.17,i*.11));break;
    case 'count':tone('sine',e[1],e[1],.1,.15);break;
  }}catch(_){}
}
/* petite ritournelle tirée de la graine du monde : basse, contretemps, mélodie pentatonique */
function music(S){
  if(!pref.mus||!ac||ac.state!=='running')return;
  const st=S.st,T=ac.currentTime,beat=60/(126+Math.min(30,st.cam/60))/2,root=110*Math.pow(2,(st.seed%7)/12),P=[0,3,5,7,10,12,15,17],bass=[0,0,5,3];
  if(mt<T-.3||mt>T+1)mt=T+.05;
  while(mt<T+.14){
    const s=mi%32,bar=s>>3,f=n=>root*Math.pow(2,n/12),h=hash(st.seed%9999*64+s),h2=hash(st.seed%9999*64+(s&15)+99);
    try{
      if(s%4===0)tone('triangle',f(bass[bar])/1,f(bass[bar]),beat*1.7,.13,mt-T);
      if(s%2===1)tone('square',f(bass[bar]+24+(s%4===1?0:7)),f(bass[bar]+24+(s%4===1?0:7)),beat*.35,.014,mt-T);
      if(h>.42)tone('sine',f(24+P[h2*8|0]),f(24+P[h2*8|0]),beat*1.4,.05,mt-T);
    }catch(_){}
    mt+=beat;mi++;
  }
}

/* ---------- dessin d'une image ---------- */
const FONT='Outfit,system-ui,sans-serif';let DPR=2;
function label(t,x,y,sz,col,al,w,edge){
  cx.font=`${w||600} ${(sz*DPR).toFixed(1)}px ${FONT}`;cx.textAlign=al||'left';cx.textBaseline='alphabetic';
  if(edge!==0){cx.lineWidth=sz*DPR*.14;cx.lineJoin='round';cx.strokeStyle='rgba(20,18,44,.55)';cx.strokeText(t,x*DPR,y*DPR)}
  cx.fillStyle=col;cx.fillText(t,x*DPR,y*DPR);
}
function drawRunner(r,st,f,look,al){
  const x=lerp(r.px,r.x,f),y=lerp(r.py,r.y,f),c=sprite(look[0],look[1],pose(r,st),look[2]),z=k/K;
  if(al!==undefined)cx.globalAlpha=al;
  if(r.iv>0&&r.su<=0&&(clock*14&1))cx.globalAlpha*=.55;
  cx.drawImage(c,X(x)-1.05*K*z,Y(y)-1.55*K*z+.03*k,c.width*z,c.height*z);cx.globalAlpha=1;
  if(r.bu>0){const px=X(x),py=Y(y)-.55*k,q=.95*k*(1+Math.sin(clock*7)*.03);cx.fillStyle=rgrad(cx,px-q*.3,py-q*.3,q*1.3,'rgba(255,255,255,.35)','rgba(170,225,255,.16)','rgba(150,215,255,.5)');disc(cx,px,py,q);cx.fill();cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=.05*k;cx.stroke()}
}
function draw(S,f){
  if(!cx)return;
  const st=S.st,me=st.me,W=world(S),L=land(S),v=vAt(W.L,st.cam),w=cv.width,H=cv.height;
  k=w/(12.8+(v-6)*.58);camX=st.cam-v*DT*(1-f)*(st.wait||paused?0:1);gy0=H*.73;
  cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;
  cx.fillStyle=vgrad(cx,0,gy0+camY*k*.1,...L.sky);cx.fillRect(0,0,w,H);
  if(L.night>0){cx.fillStyle='#fff';for(let i=0;i<46;i++){const a=hash(i*3+1),b=hash(i*5+2);cx.globalAlpha=L.night*(.35+.5*Math.abs(Math.sin(clock*(.5+a)+i)));disc(cx,((a*w*1.2-camX*.6*DPR)%w+w)%w,b*H*.5,DPR*(.5+b));cx.fill()}cx.globalAlpha=1}
  const sx=w*.72,sy=H*L.sun[1],sr=k*L.sun[2];cx.fillStyle=rgrad(cx,sx,sy,sr*4.5,L.sun[0]+'aa',L.sun[0]+'22',L.sun[0]+'00');disc(cx,sx,sy,sr*4.5);cx.fill();cx.fillStyle=L.sun[0];disc(cx,sx,sy,sr);cx.fill();
  /* nuages */
  cx.fillStyle=mix(L.sky[2],'#ffffff',.75*(1-L.night));cx.globalAlpha=.72-.55*L.night;
  for(let i=0;i<5;i++){const a=hash(i*11+4),b=hash(i*17+9),z=k*(.7+a*.8),x=(((i*w*.31+a*w*.3-camX*k*(.03+b*.03)-clock*k*.05)%(w*1.5))+w*1.5)%(w*1.5)-w*.25,y=H*(.12+b*.28);cx.beginPath();cx.ellipse(x,y,z*1.5,z*.42,0,0,TAU);cx.ellipse(x-z*.5,y-z*.3,z*.62,z*.5,0,0,TAU);cx.ellipse(x+z*.4,y-z*.42,z*.75,z*.62,0,0,TAU);cx.fill()}
  cx.globalAlpha=1;
  if(shake>0&&!RM)cx.translate((Math.random()-.5)*shake*k,(Math.random()-.5)*shake*k);
  hills(L,S);
  /* brume au fond des trous */
  cx.fillStyle=vgrad(cx,gy0+k*1.5,H,L.sky[2]+'00',L.sky[2]+'aa');cx.fillRect(0,gy0+k*1.5,w,H-gy0);
  scenery(S,L,W);
  const wob=clock*4;for(const s of W.stars){const x=X(s[0]);if(x<-k||x>w+k)continue;const y=Y(s[1])+Math.sin(wob+s[0])*.06*k;starPic(x,y,.27*k)}
  /* foule, fantôme, joueur */
  for(const r of st.riv)if(!r.out||(st.n-r.out)<40)drawRunner(r,st,r.out?1:f,rivLook(r));
  if(st.gh&&!st.gh.out)drawRunner(st.gh,st,f,[pref.a,pref.w,0],.42);
  if(!me.out||st.rest<.5)drawRunner(me,st,me.out?1:f,[pref.a,pref.w,0]);
  if(!me.out){const x=X(lerp(me.px,me.x,f))+.05*k,y=Y(lerp(me.py,me.y,f))-(1.62+(st.wait||cd>0?Math.abs(Math.sin(clock*5))*.18:0))*k;cx.fillStyle='#fff';cx.strokeStyle='rgba(20,18,44,.6)';cx.lineWidth=.07*k;cx.lineJoin='round';cx.beginPath();cx.moveTo(x-.2*k,y);cx.lineTo(x+.2*k,y);cx.lineTo(x,y+.24*k);cx.closePath();cx.stroke();cx.fill()}
  for(const q of parts){cx.globalAlpha=1-q.l/q.m;cx.fillStyle=q.c;disc(cx,X(q.x),Y(q.y),q.r*k);cx.fill()}
  cx.globalAlpha=1;
  cx.setTransform(1,0,0,1,0,0);
  if(modeOf(S)==='nuit')night(st,f,W);
  for(const q of floats){cx.globalAlpha=clamp((1.1-q.l)*3,0,1);label(q.t,clamp(X(q.x)/DPR,84,VW-84),Y(q.y)/DPR-q.l*22,15,q.c,'center')}
  cx.globalAlpha=1;hud(S);
}
/* Nuit noire : seule la lanterne du joueur éclaire, un peu en avant */
function night(st,f,W){
  const q=6,w=cv.width/q|0,h=cv.height/q|0;if(!dark||dark.width!==w||dark.height!==h)dark=mkc(w,h);
  const g=dark.getContext('2d'),me=st.me;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle='rgba(3,5,22,.955)';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';
  const x=X(lerp(me.px,me.x,f))/q,y=(Y(lerp(me.py,me.y,f))-.6*k)/q,u=k/q;
  g.save();g.translate(x+3.1*u,y);g.scale(1.25,1);g.fillStyle=rgrad(g,0,0,6.2*u,'rgba(0,0,0,1)','rgba(0,0,0,.97)','rgba(0,0,0,.55)','rgba(0,0,0,0)');disc(g,0,0,6.2*u);g.fill();g.restore();
  for(const s of W.stars){const a=X(s[0])/q,b=Y(s[1])/q;if(a<-9||a>w+9)continue;g.fillStyle=rgrad(g,a,b,.7*u,'rgba(0,0,0,.85)','rgba(0,0,0,0)');disc(g,a,b,.7*u);g.fill()}
  cx.imageSmoothingEnabled=true;cx.drawImage(dark,0,0,cv.width,cv.height);
}
function hud(S){
  const st=S.st,d=dist(st.me),n=st.riv.length+1,alive=st.riv.filter(r=>!r.out).length+(st.me.out?0:1);
  cx.fillStyle=vgrad(cx,0,86*DPR,'rgba(20,18,44,.42)','rgba(20,18,44,0)');cx.fillRect(0,0,cv.width,86*DPR);
  label(nf(d),14,38,32,'#fff');const w=cx.measureText(nf(d)).width/DPR;label('m',17+w,38,17,'#fff');
  starPic(22*DPR,57*DPR,7.5*DPR);label(String(st.stars),35,62.5,16,'#ffe27a');
  for(let i=0;i<st.me.rs;i++){const x=(76+i*19)*DPR,y=57*DPR;cx.fillStyle='rgba(190,232,255,.45)';disc(cx,x,y,7*DPR);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.5*DPR;cx.stroke();cx.fillStyle='#fff';disc(cx,x-2.4*DPR,y-2.6*DPR,1.6*DPR);cx.fill()}
  label(`sur ${n}`,VW-14,38,15,'#e8e6ff','right',500);const wn=cx.measureText(`sur ${n}`).width/DPR;label(`${alive}`,VW-20-wn,38,32,'#fff','right');label('en course',VW-14,60,14,'#e8e6ff','right',500);
  news.forEach((q,i)=>{cx.globalAlpha=clamp(Math.min(q.l*6,(2.2-q.l)*3),0,1);label(q.t,VW/2,96+i*20,14,'#fff','center',500)});cx.globalAlpha=1;
  if(S.done)return;
  const mid=VH*.33;
  if(paused){
    cx.fillStyle='rgba(20,18,44,.42)';cx.fillRect(0,0,cv.width,cv.height);
    label(st.wait?'Prêt ?':'Pause',VW/2,mid,42,'#fff','center');
    if(st.wait)['Touchez : sauter','Gardez le doigt posé : sauter plus haut','Touchez encore en l’air : double saut'].forEach((t,i)=>label(t,VW/2,mid+34+i*23,15.5,'#f1efff','center',500));
    label(st.wait?'Touchez l’écran pour partir':'Touchez pour reprendre',VW/2,mid+(st.wait?122:34),16,'#ffe27a','center');
  }else if(cd>0)label(String(Math.ceil(cd/(CD/3))),VW/2,mid+10,64,'#fff','center');
}

/* ==================== boucle, commandes ==================== */
let raf=0,last=0,acc=0,cd=0,cdn=0,paused=true,dirty=true,cur=null,hold=false,ptr=null;
const sheetOpen=()=>!document.getElementById('sheet').hidden;
const alive=S=>S&&S.g==='cohue'&&CT.view==='game'&&!S.done&&S.st;
function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
let subT='';
function subtitle(S,force){const m=modeOf(S),t=`${CT.LL(spec,S.diff)} · ${MODES.find(x=>x[0]===m)[1]} · ${LANDS[landAt(S,S.st.cam)].n}`;if(t!==subT||force){subT=t;CT.sub(t)}}
/* appui et relâchement, notés avec leur pas de calcul pour le fantôme */
function down(S){const st=S.st;if(paused||cd>0||st.mode!=='play'||hold)return;hold=true;st.rec.push(st.n+1);press(st.me)}
function release(S){if(!hold)return;hold=false;const st=S&&S.st;if(st&&st.rec&&st.mode==='play')st.rec.push(-st.n-1)}
function setPause(S,p){
  if(paused===p)return;
  release(S);paused=p;dirty=true;cd=0;
  if(p){ptr=null;CT.save()}
  else{audio();last=performance.now();acc=0;S.st.wait=0;if(S.st.mode==='play'){cd=CD;cdn=0}}
  CT.tools();
}
function frame(now){
  raf=0;const S=CT.S;if(!alive(S)){cur=null;return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.06,Math.max(0,(now-last)/1000)),st=S.st;last=now;
  if(!paused&&(sheetOpen()||document.hidden))setPause(S,true);
  if(paused){if(dirty){dirty=false;draw(S,1)}return}
  clock+=dt;music(S);
  if(cd>0){
    const n=Math.ceil(cd/(CD/3));if(n!==cdn){cdn=n;sound('count',['count',n===1?784:523])}
    cd-=dt;stepFx(dt);draw(S,1);return;
  }
  if(st.mode==='play'){acc+=dt;while(acc>=DT&&st.mode==='play'){acc-=DT;tick(S,hold)}}
  else st.rest+=dt;
  camY+=((st.me.bu>0?st.me.by:st.me.gy)-camY)*Math.min(1,dt*4);
  events(S);subtitle(S);stepFx(dt);draw(S,st.mode==='play'?clamp(acc/DT,0,1):1);
  if(st.cam>60&&!S.hist.length)CT.pushHist([]); /* course entamée : l'accueil demande confirmation avant de l'abandonner */
  if(st.mode==='dead'&&st.rest>.9)CT.end('lose');
  else if(st.mode==='won'&&st.rest>1.3)CT.end('win');
}

/* ---------- vestiaire ---------- */
function shot(a,w){const c=mkc(132,132),g=c.getContext('2d');g.setTransform(78,0,0,78,66,118);pet(g,a,w,11,0);return c.toDataURL()}
function wardrobe(){
  const has=i=>i===8?pref.lau:pref.ok.includes(i);
  CT.sheet(`<h3>Vestiaire</h3><p>Vous avez <b>${nf(pref.et)}</b> étoile${pref.et>1?'s':''}. Elles se ramassent en courant.</p>
    <p class="lab">Coureur</p><div class="coh-g">${PETS.map((p,i)=>`<button data-act="g" data-x="pet-${i}" aria-pressed="${pref.a===i}"><img alt="" src="${shot(i,0)}"><span>${p[0]}</span></button>`).join('')}</div>
    <p class="lab">Tenue</p><div class="coh-g">${WEAR.map((w,i)=>`<button data-act="g" data-x="wear-${i}" aria-pressed="${pref.w===i}" ${has(i)||w[1]>0&&pref.et>=w[1]?'':'disabled'}><img alt="" src="${shot(pref.a,i)}"><span>${w[0]}</span>${has(i)?'':`<small>${i===8?'1re place au monde du jour':nf(w[1])+' étoiles'}</small>`}</button>`).join('')}</div>
    <div class="acts"><button class="btn pri" data-act="close">Fermer</button></div>`,'pal-plum');
}
function again(){const n=document.querySelector('#sheet .sheet'),y=n?n.scrollTop:0;wardrobe();const m=document.querySelector('#sheet .sheet');if(m){m.style.animation='none';m.scrollTop=y}}

/* ---------- jeu ---------- */
const ord=n=>n===1?'1re':n+'e';
const spec={
  name:'La Cohue',alias:'Courir dans la foule',fam:'arcade',ord:4,pal:'plum',noun:'partie',unit:' m',
  modes:MODES,noWin:o=>!o||o.mode!=='debout',
  label(d,o){
    const L=LV[d]||LV.moyen,m=o&&o.mode||'jour',b=L.rs?`${L.rs} bulle${L.rs>1?'s':''} de secours`:'sans bulle de secours';
    if(m==='jour'){const t=today()[d];return t?`${nf(t.d)} m aujourd’hui`:'pas encore courue aujourd’hui'}
    return `${m==='debout'?30:10} coureurs, ${b}`;
  },
  labelName:'Course',retry:true,
  recKey:(d,o)=>`cohue-${d}${o&&o.mode!=='jour'?'.'+o.mode:''}`,
  winTitle:'Dernier debout',loseTitle:'Fin de course',
  rule:'Courez le plus loin possible au milieu de la foule. Touchez pour sauter, encore une fois en l’air pour le double saut.',
  rules:`<ul><li>Plus vous gardez le doigt posé, plus le saut est haut et long. Un second appui en l’air donne un double saut.</li><li>Une caisse ou un mur vous bloque : la foule avance, et vous êtes éliminé si le bord gauche vous rattrape. Tant que vous êtes à l’écran, vous revenez peu à peu à votre place.</li><li>Les ronces vous ralentissent. Une chute dans un trou élimine, sauf s’il reste une bulle de secours : trois en Facile, une en Moyen.</li><li>Les tambours font rebondir. Les étoiles achètent des tenues au vestiaire, sans effet sur la course.</li></ul>
    <p><b>Les modes</b></p><ul>${MODES.map(m=>`<li><b>${m[1]}</b> : ${m[2]}</li>`).join('')}</ul>
    <p>Les autres coureurs sont joués par l’appareil : le jeu marche sans réseau. Au Monde du jour, ils font la même course toute la journée. La silhouette transparente est votre meilleure course du jour. Finir premier du monde du jour donne la couronne de laurier.</p>
    <p>Au clavier : espace ou flèche haut pour sauter, P pour la pause.</p>
    <p>Principe inspiré de « Run In Crowd », jeu iPhone d’Ursine Paw (2012). Dessins, personnages, sons et code originaux.</p>`,
  vignette:`<defs><linearGradient id="v-cohue-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4a4f94"/><stop offset=".55" stop-color="#ee8661"/><stop offset="1" stop-color="#ffd484"/></linearGradient><linearGradient id="v-cohue-g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7d3d40"/><stop offset="1" stop-color="#3f2039"/></linearGradient></defs>
<rect width="96" height="96" fill="url(#v-cohue-s)"/><circle cx="70" cy="34" r="13" fill="#ffe9a6"/><path d="M0 58q14-14 30-4t30-6 36 4v44H0z" fill="#c2707a"/><path d="M0 66q18-10 36-2t60-4v36H0z" fill="#94465f"/>
<path d="M0 74h60v22H0zM76 64h20v32H76z" fill="url(#v-cohue-g)"/><path d="M0 72h61v5H0zM75 62h21v5H75z" fill="#f3b04a"/>
<g transform="translate(16 72)"><path d="M-3-4-8-1M2-4 7-3" stroke="#3f7f31" stroke-width="3" stroke-linecap="round"/><ellipse cy="-9" rx="6.500" ry="6" fill="#74c552"/><ellipse cx="2" cy="-17" rx="8" ry="6.500" fill="#74c552"/><circle cx="2" cy="-23" r="3.200" fill="#fff"/><circle cx="7.500" cy="-22.500" r="2.800" fill="#fff"/><circle cx="3" cy="-23" r="1.600" fill="#2a1a2c"/><circle cx="8.300" cy="-22.500" r="1.400" fill="#2a1a2c"/></g>
<g transform="translate(37 71)"><path d="M-3-4-7 1M2-4 8-4" stroke="#d9718a" stroke-width="3" stroke-linecap="round"/><ellipse cy="-9" rx="6.500" ry="6" fill="#f8a9b8"/><path d="M-4-22l1-6 5 4zM5-24l4-4 1 6z" fill="#d9718a"/><ellipse cx="2" cy="-18" rx="8.500" ry="7.500" fill="#f8a9b8"/><ellipse cx="9" cy="-16" rx="3" ry="2.600" fill="#ffdbe1"/><circle cx="3" cy="-20" r="1.700" fill="#2a1a2c"/><circle cx="8" cy="-20" r="1.500" fill="#2a1a2c"/></g>
<g transform="translate(63 50) rotate(-10)"><path d="M-6-6Q-20-4-21-15-13-15-6-11z" fill="#f2843f"/><path d="M-21-15q1 5 4 6 1-4 2-6z" fill="#fff0db"/><path d="M-3-4-9-2M3-5l6-1" stroke="#7c3518" stroke-width="3.600" stroke-linecap="round"/><ellipse cy="-10" rx="8" ry="7.500" fill="#f2843f"/><ellipse cx="3" cy="-9" rx="4.600" ry="5" fill="#fff0db"/><path d="M-5-25l1-10 7 6zM6-29l5-6 2 9z" fill="#f2843f"/><ellipse cx="3" cy="-22" rx="10.500" ry="9.500" fill="#f2843f"/><path d="M3-14q3-7 10-7l4 3q-5 6-14 6z" fill="#fff0db"/><circle cx="16.500" cy="-18.500" r="1.600" fill="#33202a"/><ellipse cx="5" cy="-24" rx="2.400" ry="2.900" fill="#fff"/><ellipse cx="10.500" cy="-24" rx="2.100" ry="2.600" fill="#fff"/><circle cx="5.800" cy="-24" r="1.600" fill="#2a1a2c"/><circle cx="11.100" cy="-24" r="1.400" fill="#2a1a2c"/><path d="M-6-14q-8-3-14 1l1 4q7-3 13-1z" fill="#e8434f"/><rect x="-7" y="-15.500" width="14" height="4" rx="2" fill="#e8434f"/></g>
<path d="M84 40l2 4.200 4.600.6-3.400 3.100.9 4.500-4.100-2.200-4.100 2.200.9-4.500-3.400-3.100 4.600-.6z" fill="#ffd83d" stroke="#e08a12" stroke-width="1.200" stroke-linejoin="round"/>`,
  glyph:'<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 42h40"/><path d="M27 17l-7 8 7 5-2 8M20 25l-7 7M27 18l6 6 6-2"/></g><circle cx="30" cy="9.500" r="4.500" fill="#fff"/><g fill="#fff" opacity=".55"><circle cx="13" cy="14" r="3.400"/><path d="M9 19h8l-1 9h-5z"/></g>',
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="coh-pause" viewBox="0 0 24 24"><path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/></symbol>
<symbol id="coh-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="coh-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>
<symbol id="coh-mus" viewBox="0 0 24 24"><path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500" fill="currentColor"/><circle cx="16.500" cy="15.500" r="2.500" fill="currentColor"/></symbol>
<symbol id="coh-tenue" viewBox="0 0 24 24"><path d="M8.500 4 3 7.500l2 4 2.500-1V20h9v-9.500l2.500 1 2-4L15.500 4a3.600 3.600 0 0 1-7 0z"/></symbol>`);
    ct.css(`#app.gm-cohue{color-scheme:dark;--sl:0%;--sc1:#3b2f66;--sc2:#1a1533;--sx:radial-gradient(80% 34% at 50% 0%,rgba(255,170,130,.16),transparent),radial-gradient(60% 26% at 90% 100%,rgba(120,120,255,.14),transparent)}
.gm-cohue .timer{display:none}
.gm-cohue .gbar{grid-template-columns:44px minmax(0,1fr) 44px;padding-block:6px 4px}
.gm-cohue .stage{padding:0}
.gm-cohue .tools{padding-block:8px 10px}
.coh{display:grid;place-items:center;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
.coh canvas{display:block;touch-action:none}
.coh-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.coh-g button{display:grid;justify-items:center;align-content:start;gap:2px;padding:6px 2px 8px;border-radius:14px;background:var(--bg2,rgba(127,127,160,.12));font-size:12.5px;line-height:1.2;font-weight:500;text-align:center;color:inherit}
.coh-g button[aria-pressed=true]{box-shadow:inset 0 0 0 2.5px var(--acc-ink,#7a4fd0)}
.coh-g button:disabled{opacity:.45}
.coh-g img{width:62px;height:62px}
.coh-g small{font-size:11px;font-weight:400}`);
    document.addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp')release(CT.S)});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive(CT.S)&&!paused)setPause(CT.S,true)});
  },
  gen:()=>({seed:1+(Math.random()*2147480000|0)}), /* « Rejouer » reprend le même parcours */
  init(p,d,o){const m=o&&o.mode||'jour',t=m==='jour'&&today()[d];return{st:fresh(d,m,t||null,p&&p.seed)}},
  snapKeys:['none'],
  score:S=>dist(S.st.me),
  render(S){
    if(!cv){cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label','Course');cx=cv.getContext('2d',{alpha:false})}
    if(cv.parentNode!==CT.board)CT.board.replaceChildren(cv);
    CT.board.className='coh';subtitle(S,true);dirty=true;
    if(alive(S))kick();else draw(S,1);
  },
  fit(S){
    if(!cv)this.render(S);
    const w=CT.stage.clientWidth,h=CT.stage.clientHeight;VW=Math.min(w,Math.round(h*1.05));VH=h;DPR=Math.min(2.5,window.devicePixelRatio||1);
    CT.board.style.cssText=`width:${w}px;height:${h}px`;cv.style.cssText=`width:${VW}px;height:${VH}px`;
    const a=Math.round(VW*DPR),b=Math.round(VH*DPR);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
    const q=cv.width/12.8;if(Math.abs(q-K)>.5){K=q;for(const i in pics)delete pics[i]}
    dirty=true;
  },
  resumed(S){
    if(cur!==S.st){resetFx();cur=S.st;acc=0;WL=null;camY=S.st.me.gy;hold=false;best=bestOf(S)}
    paused=true;cd=0;ptr=null;dirty=true;
    CT.tools();subtitle(S,true);kick();
  },
  tools:S=>`<div class="trow">${CT.gb('son',pref.son?'coh-son':'coh-muet',pref.son?'Son':'Muet',pref.son)}${CT.gb('mus','coh-mus','Musique',pref.mus)}${CT.gb('tenue','coh-tenue','Vestiaire')}${paused?CT.gb('play','u-play',S.st.wait?'Partir':'Reprendre'):CT.gb('pause','coh-pause','Pause')}</div>`,
  down(S,e){
    audio();
    if(paused){setPause(S,false);return}
    if(ptr!==null)release(S); /* un second doigt compte comme un nouvel appui */
    CT.capture(e);ptr=e.pointerId;down(S);
  },
  up(S,e){if(e.pointerId===ptr){ptr=null;release(S)}},
  act(S,x){
    audio();
    if(x==='pause')setPause(S,true);
    else if(x==='play')setPause(S,false);
    else if(x==='son'||x==='mus'){pref[x]=pref[x]?0:1;savePref();audio();CT.tools()}
    else if(x==='tenue'){setPause(S,true);wardrobe()}
    else if(/^pet-/.test(x)){pref.a=+x.slice(4);savePref();dirty=true;again()}
    else if(/^wear-/.test(x)){
      const i=+x.slice(5);
      if(i===8?!pref.lau:!pref.ok.includes(i)){if(i===8||pref.et<WEAR[i][1])return;pref.et-=WEAR[i][1];pref.ok.push(i)}
      pref.w=i;savePref();dirty=true;again();
    }
  },
  key(S,e){
    if(S.done||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();if(e.repeat)return;audio();if(paused)setPause(S,false);else down(S)}
    else if(e.key==='p'||e.key==='P'||e.key==='Escape')setPause(S,!paused);
  },
  finish(S){
    const st=S.st,d=dist(st.me),m=modeOf(S);pref.et+=st.stars;
    if(m==='jour'&&st.day===day()){const j=today();if(!j[S.diff]||d>j[S.diff].d)j[S.diff]={d,rec:st.rec.slice(0,6000)};if(rank(st)===1&&d>=200)pref.lau=1}
    savePref();
  },
  endText(S){
    const st=S.st,me=dist(st.me),n=rank(st),t=st.stars,e=` ${t} étoile${t>1?'s':''} ramassée${t>1?'s':''}.`;
    const next=st.riv.filter(r=>r.out&&dist(r)<=me).sort((a,b)=>dist(b)-dist(a))[0],on=st.riv.filter(r=>!r.out).length;
    return `${ord(n)} place sur ${st.riv.length+1}.${on&&st.me.out?` ${on} coureur${on>1?'s couraient':' courait'} encore.`:''}${next?` Juste derrière vous : ${next.nm}, ${nf(dist(next))} m.`:''}${e}`;
  }
};
/* distance du fanion : record du jour au Monde du jour, rien sur un parcours inédit */
function bestOf(S){const t=modeOf(S)==='jour'&&S.st.day===day()&&today()[S.diff];return t?t.d:0}
(window.CTQ=window.CTQ||[]).push(['cohue',spec]);
})();
