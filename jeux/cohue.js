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

/* v, vm : allure au départ et allure limite (m/s) ; ln : distance d'accélération ; rs : seconds souffles ; sk : niveau de la foule (plus petit = plus adroite) */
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
  ['nuit','Nuit noire','Un parcours inédit, éclairé par votre seule lueur.']
];
const modeOf=S=>S.opt&&S.opt.mode||'jour';

/* ---------- parcours ----------
   segs : sols et blocs, de a à b, dessus à la hauteur y (un trou est une absence de sol) ; led : passerelles, traversables par-dessous
   haz : pieux et crochets ; drum : bouches de vapeur ; stars : braises ; tips : sauts conseillés [x, durée d'appui], suivis par la foule avec plus ou moins d'adresse */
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
/* braises en arc : la hauteur suit un vrai saut parti de x0 */
function arc(W,x0,y0,v,h,n){for(let i=0;i<n;i++){const t=.1+i*(h?.5:.34)/(n-1);star(W,x0+v*t,y0+leap(t,h)+.55)}}
function leap(t,h){const a=Math.min(t,h),v=J0-GH*a;let y=J0*a-GH*a*a/2;if(t>h){const q=t-h;y+=v*q-G*q*q/2}return y}
const bram=(W,x,w,h)=>W.haz.push({a:x,b:x+w,lo:W.y-.1,hi:W.y+(h||.62),k:0});
const crate=(W,w,h)=>{const y=W.y;W.y=y+h;ground(W,w,1);W.segs[W.segs.length-1].g=y;W.y=y}; /* g : sol sous le bloc */
/* chaque obstacle : [difficulté minimale, élan (s), pose(W, v, r, D)] */
const PAT=[
  [0,.12,(W,v,r,D)=>{const w=v*(.24+D*.1+r()*.08);tip(W,W.X-v*.09);if(r()<.5)arc(W,W.X-v*.09,W.y,v,0,3);W.X+=w}],                    /* petit trou */
  [0,.24,(W,v,r)=>{tip(W,W.X-RW-v*.2);if(r()<.4)arc(W,W.X-RW-v*.2,W.y,v,0,3);crate(W,1+r()*.6,1)}],                           /* bloc */
  [0,.16,(W,v,r)=>{const w=1+r()*v*.12;tip(W,W.X-v*.15);bram(W,W.X,w);ground(W,w)}],                                          /* pieux et crochets */
  [0,.24,(W,v,r)=>{const n=2+(r()*2|0);for(let i=0;i<n&&W.y<5;i++){tip(W,W.X-RW-v*.2);W.y++;ground(W,v*.44);if(r()<.4)star(W,W.X-v*.2,W.y+.6)}}], /* marches */
  [0,0,(W,v,r)=>{const d=1+(r()*3|0);if(W.y-d<-2){W.y+=0;ground(W,1);return}W.y-=d;for(let i=0;i<3;i++)star(W,W.X+v*(.12+i*.1),W.y+d+.5-i*i*.42);ground(W,v*.35)}], /* descente */
  [.12,.34,(W,v,r)=>{tip(W,W.X-RW-v*.29,HOLD);if(r()<.5)arc(W,W.X-RW-v*.29,W.y,v,HOLD,4);crate(W,1+r()*.5,2)}],                /* double bloc */
  [.12,.12,(W,v,r,D)=>{const w=v*(.45+D*.08+r()*.08);tip(W,W.X-v*.07,HOLD);if(r()<.6)arc(W,W.X-v*.07,W.y,v,HOLD,4);W.X+=w}],            /* trou large */
  [.2,.18,(W,v)=>{const w=1.1;tip(W,W.X-v*.17);bram(W,W.X,w);W.haz.push({a:W.X-.8,b:W.X+w+.8,lo:W.y+3.15,hi:W.y+9,k:1});ground(W,w)}], /* pieux sous des crochets : saut court */
  [.25,.12,(W,v,r)=>{const n=2+(r()*2|0);let y=W.y;for(let i=0;i<n;i++){tip(W,W.X-v*.09);W.X+=v*.27;const w=v*.42;W.led.push({a:W.X,b:W.X+w,y});if(r()<.6)star(W,W.X+w*.5,y+.6);W.X+=w}tip(W,W.X-v*.09);W.X+=v*.27}], /* passerelles */
  [.3,.14,(W,v,r,D)=>{const w=v*(.76+D*.16+r()*.12);tip(W,W.X-v*.08,HOLD);tip(W,W.X+v*.4,HOLD);for(let i=0;i<5;i++)star(W,W.X+v*(.05+i*.17),W.y+2.6+(i&1)*.5);W.X+=w}], /* gouffre : double saut */
  [.3,0,(W,v,r)=>{ground(W,1.2);const x=W.X-.7;W.drum.push({x,y:W.y});tip(W,x+v*.5,HOLD);const w=v*(.86+r()*.12);for(let i=0;i<4;i++)star(W,x+v*(.14+i*.13),W.y+1.7+[.5,1.4,1.6,1.1][i]);W.X+=w}], /* bouche de vapeur */
  [.35,.66,(W,v,r)=>{const h=3+(r()<.4?1:0);tip(W,W.X-RW-v*.6,HOLD);tip(W,W.X-RW-v*.27,HOLD);if(r()<.5&&W.y<3){W.y+=h;ground(W,v*.5)}else crate(W,1.2+r(),h)}], /* mur : double saut */
  [.4,.24,(W,v,r)=>{tip(W,W.X-RW-v*.2);crate(W,1.2+v*.16,1);tip(W,W.X-v*.09);W.X+=v*(.3+r()*.1)}],                          /* bloc au bord d'un trou */
  [.45,.16,(W,v,r)=>{const w=v*.27;tip(W,W.X-v*.1);bram(W,W.X,w);ground(W,w);ground(W,v*.42);tip(W,W.X-v*.09);W.X+=v*(.26+r()*.08)}], /* pieux puis trou */
  [.5,.34,(W,v)=>{tip(W,W.X-RW-v*.29,HOLD);crate(W,1.1,2);const x=W.X;ground(W,v*.56);bram(W,x+.3,Math.max(.8,v*.18));tip(W,x-.55);}] /* double bloc, pieux derrière */
];
/* prolonge le parcours jusqu'à x */
function extend(W,x){
  while(W.X<x){
    const r=W.r,v=vAt(W.L,W.X),D=1-Math.exp(-W.X/700),ok=[];
    PAT.forEach((p,i)=>{if(p[0]<=D&&i!==W.last&&!(i===3&&W.y>3))for(let n=W.fav.includes(i)?3:p[0]>D-.25?2:1;n--;)ok.push(i)});
    let i=ok[r()*ok.length|0];if(W.y>5)i=4;
    const p=PAT[W.last=i],rest=v*(.62-.34*D+r()*(.5-.22*D)+p[1]);
    if(i!==10&&r()<.22){const n=3+(r()*3|0);for(let k=0;k<n;k++)star(W,W.X+1+k*.8,W.y+.6)}
    /* un étage facultatif, garni de braises, sur les longs plats */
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
const NAMES='Corvin Sable Ombeline Ronce Cendre Vesper Malo Brume Silex Isolde Grimaud Nyx Onyx Lazare Morgane Ambre Fauve Hermine Obsidienne Tancrède Suie Griffe Noctua Basalte Fusain Corneille Rouille Givre Aldric Zibeline Mornay Séverin'.split(' ');
/* o : place dans le peloton ; j : sauts restants ; h : durée d'appui restante ; su : trébuchement ; iv : répit ; bu : second souffle ; fl : durée depuis le sol ; bf : appui mémorisé */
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
  if(r.bu>0){ /* second souffle : porté au-dessus du parcours, relâché au-dessus d'un sol sûr */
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
  /* bouche de vapeur */
  for(const d of W.drum)if(r.x>d.x-.75&&r.x<d.x+.75&&r.y<=d.y+.38&&r.vy<=0&&r.y>=d.y-.1){r.y=d.y+.38;r.vy=19;r.on=0;r.j=1;r.fl=1;r.h=0;d.t=clock;if(me)ev('drum',d.x,d.y);break}
  /* pieux et crochets */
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

/* ==================== affichage ====================
   Univers sombre : silhouettes en contre-jour. Le fond reste plus clair que les coureurs et le sol, pour que tout se lise d'un coup d'œil ;
   la couleur est réservée à ce qui compte : braises à ramasser, pieux rougeoyants, lueur du joueur. */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,cx=null,VW=390,VH=600,K=80,k=26; /* K : pixels réels par mètre des images préparées ; k : échelle de l'image en cours */
const HX=4; /* place du joueur, en mètres depuis le bord gauche */
const INK='#050609';
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const disc=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
const ell=(g,x,y,a,b,t)=>{g.beginPath();g.ellipse(x,y,a,b,t||0,0,TAU)};
const rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const vgrad=(g,a,b,...c)=>{const q=g.createLinearGradient(0,a,0,b);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const rgrad=(g,x,y,r,...c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>q.addColorStop(i/(c.length-1),s));return q};
const hash=n=>{let x=Math.imul(n^(n>>>15),2246822519);x=Math.imul(x^(x>>>13),3266489917);return((x^(x>>>16))>>>0)/4294967296};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')};
const al=(c,a)=>c+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');

/* ---------- pays traversés ----------
   sky : haut, milieu, brume ; hill : lointain → proche ; sol : arête, haut de la terre, fond ; pr : silhouettes ; jag : crêtes aiguës
   air : ce qui flotte (cendre, neige, pluie, braise, luciole, brume) ; sun : astre [couleur, hauteur, rayon] */
const LANDS=[
  {n:'La forêt morte',sky:['#0a1115','#223237','#7f958f'],hill:['#566a68','#364747','#1f2c2e'],sol:['#a9c0b6','#10181a','#050809'],pr:'mort',jag:0,air:'brume',sun:['#d5e4dc',.3,1.5]},
  {n:'La ville en cendres',sky:['#110c10','#43282a','#b5714d'],hill:['#7d4c3e','#4b2d2b','#29191c'],sol:['#e39a6a','#1a1012','#080506'],pr:'ruine',jag:0,air:'cendre',sun:['#f3b98a',.42,1.9]},
  {n:'Les glaces noires',sky:['#060b15','#1b2d47','#86a4bf'],hill:['#58748f','#33495f','#1a2737'],sol:['#c9e2f5','#0d1520','#04070c'],pr:'pic',jag:1,air:'neige',sun:['#e2f1ff',.24,1.1]},
  {n:'Le marais',sky:['#0a100c','#27352a','#8b9a68'],hill:['#5f6e4c','#3c4935','#212a20'],sol:['#bccb8c','#11170f','#050805'],pr:'roseau',jag:0,air:'luciole',sun:['#e3e9b4',.36,1.4]},
  {n:'Les forges',sky:['#100607','#4a1710','#cf5b2c'],hill:['#86371f','#4d1e17','#28100f'],sol:['#ff9150','#190b0a','#070303'],pr:'forge',jag:0,air:'braise',sun:['#ff9a5a',.5,2.2]},
  {n:'Le pays des orages',sky:['#05060e','#171d37','#6472a0'],hill:['#434e78','#272f50','#141930'],sol:['#9db0e6','#0a0d1a','#030409'],pr:'arche',jag:0,air:'pluie',sun:['#c5d0f5',.22,1]}
];
const LEN=420,FADE=70; /* longueur d'un pays, fondu */
const landAt=(S,x)=>modeOf(S)==='nuit'?0:(((S.st.seed%6)+Math.floor(Math.max(0,x)/LEN))%6+6)%6;
let lk='',lc=null;
function land(S){
  const x=Math.max(0,S.st.cam),a=landAt(S,x),b=landAt(S,x+FADE),t=a===b?0:Math.round((x+FADE)%LEN/FADE*40)/40,key=a+'/'+b+'/'+t;
  if(key===lk)return lc;lk=key;
  const A=LANDS[a],B=LANDS[b],m=(p,q)=>p.map((c,i)=>t?mix(c,q[i],t):c);
  return lc={a,b,t,sky:m(A.sky,B.sky),hill:m(A.hill,B.hill),sol:m(A.sol,B.sol),sun:[t?mix(A.sun[0],B.sun[0],t):A.sun[0],lerp(A.sun[1],B.sun[1],t),lerp(A.sun[2],B.sun[2],t)],air:t>.5?B.air:A.air,jag:lerp(A.jag,B.jag,t),storm:a===5?1-t:b===5?t:0};
}

/* ---------- coureurs ---------- */
const FOLK=['Le rôdeur','La vagabonde','Le corbeau','Le veilleur','Le colosse','La messagère','Le moine','La sentinelle'];
/* [nom, prix en braises, couleur] ; la dernière se gagne */
const GLOW=[['Aucune',0,''],['Braise',0,'#ff8a3c'],['Givre',40,'#7fd4ff'],['Absinthe',80,'#a6ff5e'],['Sang',120,'#ff3b4e'],['Améthyste',180,'#b98aff'],['Spectre',250,'#e9f6ff'],['Aurore',350,'*'],['Feu sacré',-1,'#ffd34d']];
const RIV=['#8fa3b5','#b59a86','#8fb0a0','#a792b8','#b58a8a'];
const glowOf=w=>w<0?RIV[(-w-1)%RIV.length]:GLOW[w][2]==='*'?`hsl(${(clock*50)%360|0} 90% 70%)`:GLOW[w][2];
/* membre effilé */
function limb(g,x0,y0,a,x1,y1,b){const t=Math.atan2(y1-y0,x1-x0)+Math.PI/2,c=Math.cos(t),s=Math.sin(t);g.beginPath();g.moveTo(x0+c*a,y0+s*a);g.lineTo(x1+c*b,y1+s*b);g.arc(x1,y1,b,t,t+Math.PI,true);g.lineTo(x0-c*a,y0-s*a);g.arc(x0,y0,a,t+Math.PI,t,true);g.fill()}
/* squelette : f 0 à 11 course, 12 montée, 13 chute, 14 choc, 15 arrêt ; angles depuis la verticale, positifs vers l'avant */
const RUNF=12;
function bones(f){
  const run=f<RUNF,p=f/RUNF*TAU,leg=q=>run?[.12+.82*Math.sin(q),.22+1.45*Math.max(0,Math.cos(q+.4))]:null;
  const L=run?[leg(p),leg(p+Math.PI)]:f===12?[[1.15,1.5],[-.55,.55]]:f===13?[[.62,.75],[-.35,.95]]:f===14?[[.7,.4],[.1,.7]]:[[.1,.12],[-.12,.06]];
  const A=run?[[-.95*Math.sin(p)-.1,1.45],[.95*Math.sin(p)-.1,1.45]]:f===12?[[2.2,.5],[-1.2,.7]]:f===13?[[1.9,.4],[-1.7,.5]]:f===14?[[2.3,.3],[1.7,.4]]:[[.12,.25],[-.1,.3]];
  const lean=run?.27:f===12?.22:f===13?.08:f===14?-.42:.03,hy=-.5-(run?.045*Math.abs(Math.cos(p)):0);
  return{L,A,lean,hx:0,hy,sx:Math.sin(lean)*.31,sy:hy-Math.cos(lean)*.31,p,run};
}
function figure(g,a,f,w){
  const B=bones(f),big=a===4?1.28:1,flap=B.run?Math.sin(B.p*2)*.05:f===12?-.1:f===13?.16:0;
  const seg=(x,y,t,l)=>[x+Math.sin(t)*l,y+Math.cos(t)*l];
  const leg=([t,q])=>{const [kx,ky]=seg(B.hx,B.hy,t,.255),[ax,ay]=seg(kx,ky,t-q,.25);limb(g,B.hx,B.hy,.068*big,kx,ky,.05*big);limb(g,kx,ky,.05*big,ax,ay,.03);const u=t-q*.75;limb(g,ax,ay,.032,ax+Math.cos(u)*.1,ay-Math.sin(u)*.1+.012,.02)};
  const arm=([t,q])=>{const x=B.sx,y=B.sy+.04,[ex,ey]=seg(x,y,t,.17*big),[hx,hy]=seg(ex,ey,t+q,.17);limb(g,x,y,.045*big,ex,ey,.034*big);limb(g,ex,ey,.034*big,hx,hy,.022*big)};
  leg(B.L[1]);arm(B.A[1]);
  /* buste */
  g.save();g.translate(B.hx,B.hy);g.rotate(B.lean);
  g.beginPath();g.moveTo(-.075*big,.03);g.quadraticCurveTo(-.1*big,-.16,-.1*big*big,-.3);g.quadraticCurveTo(0,-.36,.095*big*big,-.29);g.quadraticCurveTo(.09*big,-.14,.07*big,.03);g.closePath();g.fill();
  /* vêtements */
  const tail=(l,n)=>{g.beginPath();g.moveTo(.07,-.2);g.lineTo(-.09,-.28);g.quadraticCurveTo(-.17,-.05,-.12-l*.62,l*.62+flap);g.lineTo(-.06-l*.42,l*.5+flap*.4);g.lineTo(-.03-l*.32,l*.86+flap);g.lineTo(.02-l*.1,l*.55);g.lineTo(.06,l*.62-flap*.6);g.quadraticCurveTo(.1,.05,.07,-.2);g.closePath();g.fill()};
  if(a===0)tail(.2);else if(a===1)tail(.15);else if(a===2)tail(.33);else if(a===3)tail(.42);else if(a===5)tail(.1);
  else if(a===6){g.beginPath();g.moveTo(-.1,-.28);g.quadraticCurveTo(-.17,.05,-.24+flap*.4,.27+flap*.5);g.lineTo(.17,.25-flap*.4);g.quadraticCurveTo(.13,0,.09,-.28);g.closePath();g.fill()}
  else if(a===4){for(const s of[-1,1]){g.beginPath();g.moveTo(s*.06,-.24);g.lineTo(s*.2,-.27);g.lineTo(s*.21,-.42);g.lineTo(s*.12,-.36);g.lineTo(s*.05,-.42);g.closePath();g.fill()}}
  else if(a===7){g.beginPath();g.moveTo(-.12,-.3);g.lineTo(.12,-.3);g.lineTo(.1,-.16);g.lineTo(.12,.12);g.lineTo(-.12,.12);g.lineTo(-.1,-.16);g.closePath();g.fill()}
  if(a===5){g.save();g.translate(-.11,-.06);g.rotate(.3+flap);rr(g,-.09,-.07,.16,.15,.03);g.fill();g.restore()}
  /* tête, redressée */
  g.translate(.01,-.315);g.rotate(-B.lean*.75);
  limb(g,0,.03,.04,.012,-.05,.036);
  if(a===4)g.scale(.92,.92);
  ell(g,.022,-.12,.078,.092,.08);g.fill();
  if(a===0||a===6){g.beginPath();g.moveTo(.1,-.17);g.quadraticCurveTo(.07,-.27,-.04,-.255);if(a===0)g.lineTo(-.2,-.23+flap*.5);g.quadraticCurveTo(-.13,-.1,-.12,.05);g.lineTo(.07,.04);g.quadraticCurveTo(.03,-.06,.1,-.17);g.closePath();g.fill()}
  else if(a===1){g.beginPath();g.moveTo(.08,-.2);g.quadraticCurveTo(-.03,-.27,-.09,-.17);g.bezierCurveTo(-.2,-.1,-.26,-.1+flap,-.4,-.02+flap*1.6);g.bezierCurveTo(-.28,-.02+flap,-.2,.05,-.08,.02);g.closePath();g.fill()}
  else if(a===2){g.beginPath();g.moveTo(.06,-.16);g.quadraticCurveTo(.18,-.15,.29,-.03);g.quadraticCurveTo(.15,-.06,.06,-.05);g.closePath();g.fill();ell(g,.01,-.19,.17,.026,-.06);g.fill();rr(g,-.075,-.3,.17,.12,.03);g.fill()}
  else if(a===3){ell(g,.01,-.175,.235,.03,-.05);g.fill();g.beginPath();g.moveTo(-.085,-.17);g.quadraticCurveTo(-.07,-.31,.0,-.29);g.quadraticCurveTo(.08,-.32,.105,-.18);g.closePath();g.fill()}
  else if(a===5){g.beginPath();g.moveTo(-.02,-.21);g.bezierCurveTo(-.16,-.28,-.24,-.2+flap,-.34,-.1+flap*2);g.bezierCurveTo(-.24,-.12+flap,-.14,-.12,-.05,-.12);g.closePath();g.fill()}
  else if(a===7){g.beginPath();g.moveTo(-.09,-.06);g.quadraticCurveTo(-.11,-.24,.02,-.24);g.quadraticCurveTo(.13,-.23,.12,-.06);g.closePath();g.fill();for(const s of[-1,1]){g.beginPath();g.moveTo(.015+s*.07,-.2);g.quadraticCurveTo(.015+s*.18,-.22,.015+s*.17,-.36);g.quadraticCurveTo(.015+s*.1,-.27,.015+s*.03,-.225);g.closePath();g.fill()}}
  g.restore();
  leg(B.L[0]);arm(B.A[0]);
}
/* centre du visage et nuque, pour l'œil et l'écharpe */
function face(f){const B=bones(f),t=B.lean*.25;return[B.sx+.01+Math.sin(t)*.12+.055,B.sy-.135,B.sx-.02,B.sy+.02]}
const SZ=1.3; /* taille du dessin par rapport au gabarit de calcul */
const pics={};
function sprite(a,f,rim){
  const id=a*100+f+rim;if(pics[id])return pics[id];
  if(Object.keys(pics).length>420)for(const i in pics)delete pics[i];
  const c=mkc(K*1.9,K*1.9),g=c.getContext('2d');g.setTransform(K*SZ,0,0,K*SZ,K*.95,K*1.6);
  g.save();g.translate(.02,-.016);g.fillStyle=rim;figure(g,a,f);g.restore();
  g.fillStyle=INK;figure(g,a,f);return pics[id]=c;
}
function pose(r,st){
  if(r.su>0)return 14;if(st.wait)return 15;
  if(!r.on)return r.vy>0?12:13;
  return((r.x/2.15+r.o*.37)%1+1)%1*RUNF|0;
}
const rivLook=r=>[r.a%8,-1-((r.a>>3)%5)];

/* ---------- silhouettes du décor : tracés préparés, pied en (0,0), en mètres ---------- */
const shapes={};
function shape(t,n){
  const id=t+n;if(shapes[id])return shapes[id];
  const p=new Path2D(),r=rng(n*977+t.length*131+t.charCodeAt(0)),poly=(...q)=>{p.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)p.lineTo(q[i],q[i+1]);p.closePath()};
  if(t==='mort'){
    const br=(x,y,a,l,w,d)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l,c=Math.cos(a)*w,s=Math.sin(a)*w;poly(x-c,y-s,X-c*.55,Y-s*.55,X+c*.55,Y+s*.55,x+c,y+s);
      if(d>0){const m=d>2?2:2+(r()*1.4|0);for(let i=0;i<m;i++)br(X,Y,a+(i/(m-1||1)-.5)*(1.1+r()*.5)+(r()-.5)*.35,l*(.6+r()*.2),w*.55,d-1);if(r()<.7)br(lerp(x,X,.55),lerp(y,Y,.55),a+(r()<.5?-1:1)*(.8+r()*.4),l*.45,w*.4,d-2)}};
    poly(-.34,.1,-.13,-.6,.13,-.6,.36,.1);br(0,-.4,(r()-.5)*.24,1.7+r()*.7,.14,4);
  }else if(t==='ruine'){
    const w=1.5+r()*1.2,h=3.4+r()*3.6,q=[-w/2,.1,-w/2,-h*(.75+r()*.25)];for(let i=1;i<7;i++){const x=-w/2+w*i/7;q.push(x,-h*(.7+r()*.3));if(r()<.5)q.push(x+.06,-h*(.6+r()*.3))}q.push(w/2,-h*(.55+r()*.3),w/2,.1);poly(...q);
    if(r()<.6)poly(-w*.2,-h*.7,-w*.17,-h*1.22,-w*.14,-h*.7);
    /* fenêtres en creux */
    for(let y=.8;y<h*.58;y+=.75)for(let x=-w/2+.28;x<w/2-.3;x+=.46)if(r()<.62){p.moveTo(x,-y);p.lineTo(x+.2,-y);p.lineTo(x+.2,-y-.36);p.lineTo(x,-y-.36);p.closePath()}
  }else if(t==='pic'){
    for(let i=0;i<4;i++){const x=(i-1.5)*.5+(r()-.5)*.3,h=1.2+r()*3.2,w=.2+r()*.28,l=(r()-.5)*1.1;poly(x-w,.1,x+l-.03,-h*.82,x+l,-h,x+l+w*.3,-h*.6,x+w,.1)}
  }else if(t==='roseau'){
    for(let i=0;i<11;i++){const x=(r()-.5)*1.7,h=1+r()*1.7,l=(r()-.5)*.7;poly(x-.03,.1,x+l*.5-.018,-h*.6,x+l,-h,x+l*.5+.018,-h*.6,x+.03,.1);if(r()<.5){p.moveTo(x+l*.86+.055,-h*.86);p.ellipse(x+l*.86,-h*.86,.055,.19,l*.25,0,TAU)}}
    if(n%3===0){poly(-.22,.1,-.13,-2.5,-.03,-3.1,.05,-2.6,.12,-2.9,.17,.1);poly(.05,-1.7,.85,-2.35,.8,-2.42,.02,-1.95)}
  }else if(t==='forge'){
    const h=3.6+r()*2.8;poly(-.42,.1,-.27,-h,.27,-h,.42,.1);poly(-.36,-h,-.36,-h-.2,.36,-h-.2,.36,-h);poly(.3,.1,.3,-1.5,1.1,-2,1.1,-1.5,1.9,-2,1.9,.1);if(r()<.6){poly(-.3,-h*.55,-1.5,-h*.55,-1.5,-h*.55-.11,-.3,-h*.55-.11);poly(-1.5,.1,-1.5,-h*.6,-1.36,-h*.6,-1.36,.1)}
  }else{ /* arche gothique brisée */
    const h=3.4+r()*1.6,w=1.15,b=r()<.5;poly(-w-.3,.1,-w-.3,-h*.8,-w-.12,-h*.95,-w,-h*.8,-w,.1);
    if(!b)poly(w,.1,w,-h*.8,w+.15,-h*.98,w+.32,-h*.75,w+.3,.1);else poly(w,.1,w,-h*.32,w+.12,-h*.4,w+.2,-h*.3,w+.3,.1);
    p.moveTo(-w,-h*.62);p.quadraticCurveTo(-w*.8,-h*1.02,b?-w*.2:0,-h*1.08);p.lineTo(b?-w*.12:0,-h*1.24);p.quadraticCurveTo(-w*1.05,-h*1.16,-w-.28,-h*.7);p.closePath();
    if(!b){p.moveTo(w,-h*.62);p.quadraticCurveTo(w*.8,-h*1.02,0,-h*1.08);p.lineTo(0,-h*1.24);p.quadraticCurveTo(w*1.05,-h*1.16,w+.28,-h*.7);p.closePath()}
  }
  return shapes[id]=p;
}
/* image d'une silhouette teintée, une par plan et par pays ; les plans lointains, moins définis, paraissent flous */
const RES=[.36,.5,.8,.8,.5],CW=7,CH=9.2;let masks={};
function mask(i,a,n,col){
  const id=i+'/'+a+'/'+n;let m=masks[id];if(m)return m;
  if(Object.keys(masks).length>70)masks={};
  const q=(i===3?K*.75:Math.min(K,cv.height*.068))*RES[i];m=mkc(CW*q,CH*q);const g=m.getContext('2d');g.setTransform(q,0,0,q,CW/2*q,(CH-.15)*q);g.fillStyle=col;g.fill(shape(i===4?'roseau':LANDS[a].pr,n),'evenodd');return masks[id]=m;
}
const plant=(m,x,y,z,f)=>{cx.save();cx.translate(x,y);cx.scale(f?-z:z,z);cx.drawImage(m,-CW/2,-CH+.15,CW,CH);cx.restore()};
const X=x=>(x-camX+HX)*k,Y=y=>gy0-(y-camY)*k;
let camX=0,camY=0,gy0=400,flash=0,KH=26; /* KH : échelle du décor lointain, limitée par la hauteur en paysage */
function hills(L,S){
  const k=KH;
  const H=cv.height,W=cv.width,q=S.st.seed%997,par=[.06,.15,.33],amp=[1.7,1.3,.8],bas=[6.4,3.9,1.7],gap=[1.7,2.1,3.1],siz=[.5,.72,1.05],keep=[.3,.38,.42];
  for(let i=0;i<3;i++){
    const s=k*(.8+i*.1),off=camX*par[i]+q*3.7+i*51,y0=gy0+camY*k*par[i]*.8-bas[i]*k;
    const saw=u=>{const t=u-Math.floor(u);return(t<.6?t/.6:(1-t)/.4)*2-1};
    const hy=x=>{const u=x*[.21,.33,.5][i],a=(Math.sin(u)+Math.sin(u*2.3+1.7+i)*.45+Math.sin(u*.41+q)*.8)*.6;return(L.jag>0?lerp(a,saw(u*.42)*1.15+saw(u*1.13+.3)*.45,L.jag):a)*amp[i]};
    const col=L.hill[i],bot=i<2?Math.min(H,gy0+camY*k*par[i+1]*.8-bas[i+1]*k+3*k):H; /* inutile de peindre ce que le plan suivant recouvre */
    /* silhouettes, derrière la crête ; en changeant de pays, les unes s'effacent quand les autres apparaissent */
    for(let c=Math.floor(off/gap[i])-2;c<(off+W/s)/gap[i]+2;c++){
      const h=hash(c*31+q+i*7001);if(h<keep[i])continue;
      const x=(c+hash(c*17+i)*.7)*gap[i],z=s*siz[i]*(.75+h*.6),n=c*7+i*3&3,f=h*1e3%2<1,px=(x-off)*s,py=y0-hy(x)*s+.25*z;
      if(L.t<1){cx.globalAlpha=1-L.t;plant(mask(i,L.a,n,LANDS[L.a].hill[i]),px,py,z,f)}
      if(L.t>0){cx.globalAlpha=L.t;plant(mask(i,L.b,n,LANDS[L.b].hill[i]),px,py,z,f)}
    }
    cx.globalAlpha=1;
    cx.beginPath();cx.moveTo(0,bot);const st=Math.max(6,W/64);for(let px=0;px<=W+st;px+=st)cx.lineTo(px,y0-hy(off+px/s)*s);cx.lineTo(W,bot);cx.closePath();
    cx.fillStyle=vgrad(cx,y0-amp[i]*s*1.6,y0+k*4.5,col,mix(col,L.sky[2],.34-.06*i));cx.fill();
    /* nappe de brume entre deux plans */
    const f0=y0+k*(i===2?-1.2:.2),f1=y0+k*(3.2-i*.3);cx.fillStyle=vgrad(cx,f0,f1,al(L.sky[2],0),al(L.sky[2],[.34,.3,.42][i]));cx.fillRect(0,f0,W,bot-f0);
  }
}
function scenery(S,L,W){
  const w=cv.width/k,x0=camX-HX,x1=x0+w,H=cv.height,edge=L.sol[0];
  /* silhouettes proches, tenues plus claires que les coureurs */
  for(let c=Math.floor(x0/6.1)-1;c<x1/6.1+1;c++){
    const h=hash(c*77+S.st.seed%9973),x=(c+h*.7)*6.1;if(h<.42||x<-13)continue;
    const y=top(W,x-.35,x+.35);if(y===PIT||top(W,x-.35,x-.3)!==y||top(W,x+.3,x+.35)!==y)continue;
    const q=W.segs.find(s=>s.a<=x&&s.b>x);if(q&&q.k)continue;
    const u=landAt(S,x),D=LANDS[u];plant(mask(3,u,c*5&3,mix(D.hill[2],D.sky[2],.13)),X(x),Y(y)+.1*k,k*(.72+h*.4),c&1);
  }
  for(let m=Math.max(250,Math.ceil((x0-1)/250)*250);m<x1+1;m+=250)sign(W,m,nf(m),mix(edge,'#ffffff',.2));
  if(best>30&&best>x0-1&&best<x1+1)sign(W,best,'Record','#ffb86b');
  /* sol */
  for(let i=0;i<W.segs.length;i++){
    const s=W.segs[i];if(s.b<x0||s.a>x1)continue;
    const a=X(Math.max(s.a,x0-1)),b=X(Math.min(s.b,x1+1)),y=Y(s.k?s.g:s.y),la=W.segs[i-1],ra=W.segs[i+1],pl=!la||la.b<s.a-.01,pr=!ra||ra.a>s.b+.01;
    const cy=q=>q.k?q.g:q.y,up=la&&!pl?cy(la)<(s.k?s.g:s.y)-.01:pl;
    cx.fillStyle=vgrad(cx,y,y+k*6,L.sol[1],L.sol[2]);
    if(pl||pr){ /* bords de gouffre déchiquetés */
      cx.beginPath();cx.moveTo(a,y);cx.lineTo(b,y);
      if(pr)for(let j=1;j<7;j++)cx.lineTo(b-k*(.05*j+.2*hash(Math.round(s.b*9)+j)),y+(H-y)*j/6);else cx.lineTo(b+.6,H);
      if(pl)for(let j=6;j>0;j--)cx.lineTo(a+k*(.05*j+.2*hash(Math.round(s.a*9)+j)),y+(H-y)*j/6);else cx.lineTo(a-.6,H);
      cx.closePath();cx.fill();
    }else cx.fillRect(a-.6,y,b-a+1.2,H-y);
    /* fissures et pierres prises dans la terre */
    cx.strokeStyle=al(edge,.09);cx.lineWidth=.035*k;cx.beginPath();
    for(let c=Math.ceil(Math.max(s.a+.5,x0-1)/1.3);c<Math.min(s.b-.7,x1)/1.3;c++){const h=hash(c*13+7),q=hash(c*29+3);if(h<.4)continue;const u=X(c*1.3),v=y+k*(.7+q*3.2);cx.moveTo(u,v);cx.lineTo(u+k*(.12+h*.2),v+k*.1);cx.lineTo(u+k*(.3+h*.3),v-k*(.05-q*.16))}
    cx.stroke();
    /* arête éclairée, herbes sèches */
    cx.fillStyle=vgrad(cx,y-.03*k,y+.4*k,al(edge,.42),al(edge,0));cx.fillRect(a,y,b-a,.4*k);
    cx.fillStyle=edge;cx.fillRect(a,y-.035*k,b-a,Math.max(1.5,.05*k));
    if(up){cx.fillStyle=al(edge,.5);cx.fillRect(a,y,Math.max(1,.03*k),Math.min(H-y,k*(pl?.9:cy(s)-cy(la))))}
    cx.fillStyle=mix(L.sol[1],edge,.3);cx.beginPath();for(let c=Math.ceil(Math.max(s.a+.15,x0-1)/.23);c<Math.min(s.b-.15,x1)/.23;c++){const h=hash(c*53+11);if(h<.42)continue;const u=X(c*.23),l=(.1+h*.26)*k,t=(hash(c*7)-.35)*.28*k+Math.sin(clock*1.6+c*.4)*.03*k;cx.moveTo(u-.02*k,y);cx.lineTo(u+t,y-l);cx.lineTo(u+.025*k,y)}cx.fill();
  }
  for(const s of W.segs)if(s.k&&s.b>x0&&s.a<x1)block(s,L);
  /* passerelles : poutrelles suspendues à des chaînes */
  for(const l of W.led)if(l.b>x0&&l.a<x1){
    const a=X(l.a),b=X(l.b),y=Y(l.y),h=.2*k;
    cx.strokeStyle=al(L.hill[2],.9);cx.lineWidth=.045*k;cx.setLineDash([.12*k,.07*k]);cx.beginPath();for(const x of[a+.3*k,b-.3*k]){cx.moveTo(x,y);cx.lineTo(x,-5)}cx.stroke();cx.setLineDash([]);
    cx.fillStyle=INK;cx.fillRect(a,y,b-a,h);cx.strokeStyle=al(edge,.22);cx.lineWidth=.03*k;cx.beginPath();for(let x=a;x<b-h;x+=.42*k){cx.moveTo(x,y+h);cx.lineTo(x+.21*k,y+.03*k);cx.lineTo(x+.42*k,y+h)}cx.stroke();
    cx.fillStyle=edge;cx.fillRect(a,y-.03*k,b-a,Math.max(1.5,.05*k));
  }
  for(const h of W.haz)if(h.b>x0-1&&h.a<x1+1)(h.k?hooks:stakes)(h,L);
  for(const d of W.drum)if(d.x>x0-1&&d.x<x1+1)vent(d);
}
/* borne gravée */
function sign(W,x,t,c){
  const y=top(W,x-.1,x+.1);if(y===PIT)return;const px=X(x),py=Y(y);
  cx.font=`500 ${(.42*k).toFixed(1)}px ${FONT}`;const w=cx.measureText(t).width+.4*k;
  cx.fillStyle=INK;cx.beginPath();cx.moveTo(px-w/2,py);cx.lineTo(px-w/2+.05*k,py-1.5*k);cx.lineTo(px,py-1.75*k);cx.lineTo(px+w/2-.05*k,py-1.5*k);cx.lineTo(px+w/2,py);cx.closePath();cx.fill();cx.strokeStyle=al(c,.55);cx.lineWidth=.035*k;cx.stroke();
  cx.fillStyle=c;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,px,py-1.05*k);
}
/* bloc de pierre */
function block(s,L){
  const n=Math.max(1,Math.round(s.y-s.g)),a=X(s.a),w=X(s.b)-a,h=(s.y-s.g)*k/n,e=L.sol[0];
  for(let i=0;i<n;i++){
    const y=Y(s.y)+i*h,j=i&&(hash(Math.round(s.a*5)+i)-.5)*.1*k;
    cx.fillStyle=vgrad(cx,y,y+h,mix(L.sol[1],e,.1),INK);rr(cx,a+j,y,w,h+.5,.05*k);cx.fill();
    cx.strokeStyle=al(e,.2);cx.lineWidth=.03*k;cx.beginPath();const u=hash(Math.round(s.a*11)+i);cx.moveTo(a+j+w*(.2+u*.4),y+.06*k);cx.lineTo(a+j+w*(.3+u*.3),y+h*.45);cx.lineTo(a+j+w*(.2+u*.5),y+h*.75);cx.stroke();
    cx.fillStyle=al(e,i?.32:1);cx.fillRect(a+j,y-(i?0:.03*k),w,Math.max(1,(i?.025:.05)*k));cx.fillStyle=al(e,.55);cx.fillRect(a+j,y,Math.max(1,.03*k),h);
  }
}
/* pieux et crochets : la pointe rougeoie, c'est la seule couleur du danger */
function spike(x,y,dx,dy,w){const q=Math.hypot(dx,dy),nx=-dy/q*w,ny=dx/q*w;cx.moveTo(x-nx,y-ny);cx.lineTo(x+dx,y+dy);cx.lineTo(x+nx,y+ny);cx.closePath()}
function stakes(h){
  const y=Y(h.lo+.1),a=X(h.a),b=X(h.b),n=Math.max(3,Math.round((h.b-h.a)/.24)),c=(a+b)/2,pu=.75+.25*Math.sin(clock*3+h.a);
  cx.save();cx.translate(c,y);cx.scale(1,.55);cx.fillStyle=rgrad(cx,0,0,(b-a)*.75+k*.5,al('#ff2f3a',.34*pu),al('#ff2f3a',0));disc(cx,0,0,(b-a)*.75+k*.5);cx.fill();cx.restore();
  const P=()=>{cx.beginPath();for(let i=0;i<n;i++){const q=hash(Math.round(h.a*7)+i*17),x=a+(b-a)*(i+.5)/n;spike(x,y+.08*k,(q-.5)*.42*k,-(.62+q*.32)*k,.075*k)}};
  cx.fillStyle='#ff4a4a';cx.save();cx.translate(.035*k,-.02*k);P();cx.fill();cx.restore();cx.fillStyle=INK;P();cx.fill();
}
function hooks(h,L){
  const a=X(h.a),b=X(h.b),y=Y(h.lo),n=Math.max(3,Math.round((h.b-h.a)/.42)),c=(a+b)/2;
  cx.strokeStyle=INK;cx.lineWidth=.07*k;cx.setLineDash([.14*k,.07*k]);cx.beginPath();for(let i=0;i<n;i+=2){const x=a+(b-a)*(i+.5)/n;cx.moveTo(x,-5);cx.lineTo(x,y-.85*k)}cx.stroke();cx.setLineDash([]);
  cx.fillStyle=rgrad(cx,c,y-.3*k,(b-a)*.7,al('#ff2f3a',.26),al('#ff2f3a',0));disc(cx,c,y-.3*k,(b-a)*.7);cx.fill();
  const P=()=>{cx.beginPath();cx.rect(a,y-.95*k,b-a,.16*k);for(let i=0;i<n;i++){const q=hash(i*7+Math.round(h.a*3));spike(a+(b-a)*(i+.5)/n,y-.85*k,(q-.5)*.2*k,(.6+q*.25)*k,.085*k)}};
  cx.fillStyle='#ff4a4a';cx.save();cx.translate(.035*k,.02*k);P();cx.fill();cx.restore();cx.fillStyle=INK;P();cx.fill();
}
/* bouche de vapeur : propulse vers le haut */
function vent(d){
  const x=X(d.x),y=Y(d.y),q=d.t!==undefined?clamp(1-(clock-d.t)*2.5,0,1):0,c='#9fe8ff',h=(2.2+q*2.4)*k;
  cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=vgrad(cx,y-h,y,al(c,0),al(c,.3+q*.35));cx.beginPath();cx.moveTo(x-.5*k,y);cx.lineTo(x-.78*k,y-h);cx.lineTo(x+.78*k,y-h);cx.lineTo(x+.5*k,y);cx.closePath();cx.fill();
  cx.fillStyle=al(c,.75);for(let i=0;i<7;i++){const t=(clock*(.7+hash(i)*.5)+hash(i*3))%1;cx.globalAlpha=(1-t)*.9;disc(cx,x+(hash(i*5)-.5)*k*(.8+t*.5),y-t*h*.9,.04*k);cx.fill()}cx.restore();
  cx.fillStyle=INK;cx.beginPath();cx.moveTo(x-.72*k,y+.04*k);cx.lineTo(x-.6*k,y-.3*k);cx.lineTo(x+.6*k,y-.3*k);cx.lineTo(x+.72*k,y+.04*k);cx.closePath();cx.fill();
  cx.fillStyle=c;for(let i=0;i<5;i++)cx.fillRect(x+(-.48+i*.215)*k,y-.3*k,.12*k,.055*k);
}
/* braise à ramasser */
let emb=null;
function ember(x,y,z){
  if(!emb||emb.k!==K){emb=mkc(K*1.3,K*1.3);emb.k=K;const g=emb.getContext('2d'),c=emb.width/2;g.fillStyle=rgrad(g,c,c,c,'rgba(255,190,90,.75)','rgba(255,130,40,.24)','rgba(255,110,30,0)');g.fillRect(0,0,c*2,c*2);g.fillStyle='#ffb34d';g.translate(c,c);g.beginPath();g.moveTo(0,-K*.19);g.lineTo(K*.115,0);g.lineTo(0,K*.19);g.lineTo(-K*.115,0);g.closePath();g.fill();g.fillStyle='#fff3cf';g.beginPath();g.moveTo(0,-K*.1);g.lineTo(K*.055,0);g.lineTo(0,K*.1);g.lineTo(-K*.055,0);g.closePath();g.fill()}
  const s=emb.width*z/K;cx.drawImage(emb,x-s/2,y-s/2,s,s);
}
/* ce qui flotte dans l'air */
function weather(L){
  const w=cv.width,H=cv.height,t=clock,n={cendre:34,neige:60,pluie:70,braise:40,luciole:22,brume:0}[L.air]*(RM?.4:1)|0;if(!n)return;
  if(L.air==='pluie'){cx.strokeStyle='rgba(190,205,245,.28)';cx.lineWidth=.035*k;cx.beginPath();for(let i=0;i<n;i++){const a=hash(i),b=hash(i*7+1),y=((b*H*1.3+t*H*(1.5+a*.5))%(H*1.2))-H*.1,x=((a*w*1.4-camX*k*.9-t*w*.25)%(w*1.2)+w*1.2)%(w*1.2)-w*.1;cx.moveTo(x,y);cx.lineTo(x-.16*k,y+.75*k)}cx.stroke();return}
  const up=L.air==='braise',fly=L.air==='luciole',sn=L.air==='neige';
  cx.fillStyle=up?'#ff9a4a':fly?'#d9ff8a':sn?'#e6f3ff':'#cbb0a2';
  for(let i=0;i<n;i++){
    const a=hash(i*3+5),b=hash(i*11+2),v=(sn?.13:fly?.015:.05)*(.5+a),y=(((b+(up?-1:1)*t*v)%1)+1)%1*H*(fly?.6:1)+(fly?H*.2:0),x=((a*w*1.3-camX*k*(.35+b*.5)+Math.sin(t*(.6+a)+i)*k*.5)%(w*1.1)+w*1.1)%(w*1.1)-w*.05;
    cx.globalAlpha=fly?Math.max(0,Math.sin(t*(1.2+a)+i*2))*.9:(up?.8*(.4+.6*Math.abs(Math.sin(t*4+i))):.5);disc(cx,x,y,k*(sn?.03+b*.05:.02+b*.035));cx.fill();
  }
  cx.globalAlpha=1;
}
/* assombrissement des bords, préparé une fois */
let vig=null;
function vignette(){
  if(!vig||vig.w!==cv.width||vig.h!==cv.height){vig=mkc(cv.width/6,cv.height/6);vig.w=cv.width;vig.h=cv.height;const g=vig.getContext('2d'),w=vig.width,h=vig.height;g.save();g.translate(w*.5,h*.56);g.scale(1,h/w*.92);g.fillStyle=rgrad(g,0,0,w*.86,'rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(2,3,8,.3)','rgba(2,3,8,.8)');g.fillRect(-w,-h*2,w*2,h*4);g.restore()}
  cx.drawImage(vig,0,0,cv.width,cv.height);
}

/* ---------- effets ---------- */
let parts=[],floats=[],news=[],clock=0,shake=0,best=0,dark=null;
function resetFx(){parts=[];floats=[];news=[];shake=0;EV.length=0}
function puff(x,y,n,c,v,up){if(RM)n=Math.min(n,4);for(let i=0;i<n&&parts.length<160;i++){const a=Math.random()*TAU,q=v*(.3+Math.random()*.7);parts.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q+(up||0),l:0,m:.3+Math.random()*.35,r:.05+Math.random()*.09,c:c[i%c.length]})}}
function events(S){
  const L=land(S),dust=[al(L.sol[0],.55),al(L.sky[2],.6)],me=glowOf(pref.w)||'#ffffff';
  for(const e of EV){
    const [n,x,y]=e;
    if(n==='jump')puff(x-.1,y+.05,5,dust,2);
    else if(n==='jump2')puff(x,y+.3,10,[me,al(L.sky[2],.8)],3,-1.5);
    else if(n==='land')puff(x,y+.05,Math.min(9,e[3]*.5|0),dust,2.4,.6);
    else if(n==='star')puff(x,y,8,['#fff3cf','#ffb34d','#ff7a2c'],3.5);
    else if(n==='bump'){puff(x,y,6,dust,3);shake=.1}
    else if(n==='ouch'){puff(x,y,12,['#ff4a4a','#a01822','#ff9a8a'],4);shake=.2}
    else if(n==='drum')puff(x,y+.4,9,['#9fe8ff','#ffffff'],4,4);
    else if(n==='bubble'){puff(x,y,18,[me,'#ffffff'],4);floats.push({x,y:y+3,l:0,t:S.st.me.rs?`Encore ${S.st.me.rs} souffle${S.st.me.rs>1?'s':''}`:'Dernier souffle',c:'#e8eef8'})}
    else if(n==='pop')puff(x,y+.5,16,[me,'#ffffff'],4.5);
    else if(n==='out'){puff(x,y+.5,34,[INK,INK,me],4.5,1.5);shake=.3}
    else if(n==='fall'){news.push({l:0,t:`${e[3]} disparaît à ${nf(Math.max(0,x|0))} m`});if(news.length>2)news.shift()}
    else if(n==='won')for(let i=0;i<5;i++)puff(x+i-2,y+1+i%3,14,['#ffb34d','#ff7a2c','#fff3cf'],6,3);
    sound(n,e);
  }
  EV.length=0;
}
function stepFx(dt){
  for(const p of parts){p.l+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2*dt;p.vy-=7*dt}
  parts=parts.filter(p=>p.l<p.m);
  for(const p of floats)p.l+=dt;floats=floats.filter(p=>p.l<1.1);
  for(const p of news)p.l+=dt;news=news.filter(p=>p.l<2.2);
  shake=Math.max(0,shake-dt*.8);flash=Math.max(0,flash-dt*2.6);
}

/* ---------- réglages, braises, vestiaire, record du jour ---------- */
const PREF='casse-tete.cohue';
let pref={son:1,mus:1,ls:0,a:0,w:1,et:0,ok:[0,1],j:{}}; /* a : silhouette, w : lueur, et : braises, ok : lueurs acquises, lau : feu sacré gagné, j : records du jour */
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
let nbuf=null;
/* souffle filtré : vent, poussière, vapeur */
function hiss(f0,f1,t,v,at,q){
  if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const T=ac.currentTime+(at||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;b.type='bandpass';b.Q.value=q||1;
  b.frequency.setValueAtTime(f0,T);b.frequency.exponentialRampToValueAtTime(f1,T+t);g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0008,T+t);
  s.connect(b);b.connect(g);g.connect(mast);s.start(T,Math.random()*.5);s.stop(T+t+.02);
}
let lastStar=0,combo=0;
function sound(n,e){
  if(!pref.son||!ac||ac.state!=='running')return;
  try{switch(n){
    case 'jump':hiss(500,1500,.16,.3);tone('sine',150,240,.12,.14);break;
    case 'jump2':hiss(900,2800,.2,.3);tone('sine',260,430,.16,.12);break;
    case 'land':if(e[3]>9){tone('sine',95,42,.12,.34);hiss(500,180,.09,.22)}break;
    case 'star':{combo=clock-lastStar<.6?Math.min(combo+1,7):0;lastStar=clock;const f=[440,523,587,659,784,880,1047,1175][combo];tone('sine',f,f,.35,.1);tone('sine',f*2.01,f*2.01,.22,.035);break}
    case 'bump':tone('triangle',110,50,.14,.3);hiss(700,250,.1,.25);break;
    case 'ouch':tone('sawtooth',160,60,.26,.12);hiss(2600,700,.18,.2);break;
    case 'drum':hiss(400,3200,.55,.42);tone('sine',90,260,.4,.2);break;
    case 'bubble':tone('sine',220,330,.7,.14);tone('sine',277,415,.7,.1);hiss(600,2400,.6,.16);break;
    case 'pop':hiss(1800,600,.22,.2);break;
    case 'out':tone('sine',130,32,1.1,.42);tone('sawtooth',98,49,.9,.07);hiss(900,120,.8,.24);break;
    case 'won':[220,277,330,440,554].forEach((f,i)=>tone('triangle',f,f,.9,.12,i*.16));break;
    case 'count':tone('sine',e[1],e[1]*.98,.16,.2);break;
    case 'storm':hiss(180,50,1.8,.6,.25,.6);tone('sine',60,28,1.5,.3,.25);break;
  }}catch(_){}
}
/* musique enregistrée (sons/cohue.mp3), fournie par Thierry : lue depuis le début à chaque course, puis en boucle de LB à LE,
   deux passages identiques à 72 s d'écart. Elle passe par Web Audio : volume réglable et boucle sans coupure, y compris sur iPhone. */
const SONG='sons/cohue.mp3',LB=33,LE=105,VOL=.3;
const song={st:0,raw:null,b:null,src:null,g:null,at:0,t0:0}; /* st : 0 à charger, 1 en cours, 2 prête, -1 absente */
function songLoad(){
  if(song.st||!pref.mus)return;song.st=1;
  try{fetch(SONG).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{song.raw=b}).catch(()=>{song.st=-1})}catch(e){song.st=-1}
}
const songPos=()=>{const p=song.at+(song.src?ac.currentTime-song.t0:0);return p<LE?p:LB+(p-LB)%(LE-LB)};
function songPlay(){
  if(song.raw){const b=song.raw;song.raw=null;try{ac.decodeAudioData(b,d=>{song.b=d;song.st=2},()=>{song.st=-1})}catch(e){song.st=-1}}
  if(!song.b||song.src)return;
  const T=ac.currentTime,n=ac.createBufferSource(),g=ac.createGain();n.buffer=song.b;n.loop=true;n.loopStart=LB;n.loopEnd=LE;
  g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(VOL,T+.25);n.connect(g);g.connect(ac.destination);n.start(T,song.at);song.src=n;song.g=g;song.t0=T;
}
/* arrêt en fondu ; back : la prochaine lecture repart du début */
function songStop(t,back){
  if(song.src){const T=ac.currentTime,g=song.g.gain;song.at=songPos();try{g.cancelScheduledValues(T);g.setValueAtTime(Math.max(.0001,g.value),T);g.linearRampToValueAtTime(.0001,T+t);song.src.stop(T+t+.03)}catch(e){}song.src=null}
  if(back)song.at=0;
}
/* musique de secours, si le fichier manque : bourdon, battement de cœur et cloches éparses, en mode phrygien, tirés de la graine du monde */
function music(S){
  if(!pref.mus||!ac||ac.state!=='running')return;
  if(S.st.mode!=='play'){songStop(1.2,true);return}
  if(song.st>=0){songLoad();songPlay();return}
  const st=S.st,T=ac.currentTime,beat=60/(92+Math.min(34,st.cam/45))/2,root=55*Math.pow(2,(st.seed%5)/12),P=[0,1,3,5,7,8,10,12],bass=[0,0,1,-2];
  if(mt<T-.3||mt>T+1)mt=T+.05;
  while(mt<T+.14){
    const s=mi%64,bar=s>>4,f=n=>root*Math.pow(2,n/12),h=hash(st.seed%9999*64+s),h2=hash(st.seed%9999*64+(s&31)+99),d=mt-T;
    try{
      if(s%16===0){tone('sawtooth',f(bass[bar]),f(bass[bar]),beat*17,.035,d);tone('sine',f(bass[bar]),f(bass[bar]),beat*17,.13,d);tone('triangle',f(bass[bar]+7),f(bass[bar]+7),beat*15,.03,d)}
      if(s%8===0)tone('sine',78,38,.2,.34,d);if(s%8===1)tone('sine',66,34,.16,.2,d);
      if(st.cam>120&&s%4===2)hiss(5200,3800,.05,.05,d,2);
      if(h>.78){const q=f(36+P[h2*8|0]);tone('sine',q,q,1.5,.045,d);tone('sine',q*2.76,q*2.76,.6,.01,d)}
    }catch(_){}
    mt+=beat;mi++;
  }
}

/* ---------- dessin d'une image ---------- */
const FONT='Outfit,system-ui,sans-serif';let DPR=2;
function label(t,x,y,sz,col,al,w,edge){
  cx.font=`${w||600} ${(sz*DPR).toFixed(1)}px ${FONT}`;cx.textAlign=al||'left';cx.textBaseline='alphabetic';
  if(edge!==0){cx.lineWidth=sz*DPR*.14;cx.lineJoin='round';cx.strokeStyle='rgba(3,4,8,.6)';cx.strokeText(t,x*DPR,y*DPR)}
  cx.fillStyle=col;cx.fillText(t,x*DPR,y*DPR);
}
/* écharpe lumineuse : elle suit la vitesse et le saut */
function ribbon(x,y,r,c,len,a){
  const n=9,lift=clamp(r.vy*.035,-.5,.5)*(r.on?0:1);let px=x,py=y;
  cx.globalAlpha=a;cx.fillStyle=c;cx.beginPath();const up=[],dn=[];
  for(let i=0;i<=n;i++){const t=i/n,X0=x-t*len*k,Y0=y+(t*lift+Math.sin(clock*9-t*4.5+r.o*2)*.085*t+t*t*.07)*k,w=.052*k*(1-t*.75);up.push(X0,Y0-w);dn.push(X0,Y0+w)}
  cx.moveTo(up[0],up[1]);for(let i=2;i<up.length;i+=2)cx.lineTo(up[i],up[i+1]);for(let i=dn.length-2;i>=0;i-=2)cx.lineTo(dn[i],dn[i+1]);cx.closePath();cx.fill();cx.globalAlpha=1;
}
/* a : opacité ; me : lueur entière */
function drawRunner(r,st,f,look,rim,a,me){
  const x=X(lerp(r.px,r.x,f)),y=Y(lerp(r.py,r.y,f)),p=pose(r,st),z=k/K,c=glowOf(look[1]),F=face(p),s=k*SZ,A=(a===undefined?1:a)*(r.iv>0&&r.su<=0&&(clock*14&1)?.55:1);
  if(me&&c){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.5*A;cx.fillStyle=rgrad(cx,x,y-.7*k,1.7*k,/^#/.test(c)?al(c,.6):c.replace(')',' / .6)'),'rgba(0,0,0,0)');disc(cx,x,y-.7*k,1.7*k);cx.fill();cx.restore()}
  if(c)ribbon(x+F[2]*s,y+F[3]*s,r,c,me?1.5:.75,(me?1:.55)*A);
  cx.globalAlpha=A;const q=sprite(look[0],p,rim);cx.drawImage(q,x-.95*k,y-1.6*k+.04*k,q.width*z,q.height*z);
  cx.fillStyle=c||'#dfe6ee';ell(cx,x+F[0]*s,y+F[1]*s,.034*k,.024*k);cx.fill();
  if(me&&look[1]===8){for(let i=0;i<5;i++){const t=(clock*1.6+i*.2)%1;cx.globalAlpha=(1-t)*.9*A;cx.fillStyle=i&1?'#ff8a3c':'#ffd34d';disc(cx,x+(F[0]-.12+(i-2)*.05)*s-t*.35*k,y+(F[1]-.1)*s-t*.4*k,.07*k*(1-t*.6));cx.fill()}}
  cx.globalAlpha=1;
  if(r.bu>0){const w=y-.65*k,q=1.05*k*(1+Math.sin(clock*7)*.04),g=me&&/^#/.test(c)&&c||'#dfe9f5';cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=rgrad(cx,x,w,q,al(g,0),al(g,.1),al(g,.42),al(g,0));disc(cx,x,w,q);cx.fill();cx.restore()}
}
/* ciel, halo de l'astre et rayons : préparés au quart de la taille, refaits quand le pays change */
let hv=null;
function heaven(L,w,H){
  if(hv&&hv.L===L&&hv.w===w&&hv.H===H)return hv.c;
  const c=hv&&hv.w===w&&hv.H===H?hv.c:mkc(w/4,H/4),g=c.getContext('2d');hv={L,w,H,c};g.setTransform(.25,0,0,.25,0,0);g.globalCompositeOperation='source-over';
  g.fillStyle=vgrad(g,0,H*.73,...L.sky);g.fillRect(0,0,w,H);
  const sx=w*.7,sy=H*L.sun[1],sr=Math.min(K*.95,H*.06)*L.sun[2],sc=L.sun[0];g.globalCompositeOperation='lighter';
  g.fillStyle=rgrad(g,sx,sy,sr*6,al(sc,.4),al(sc,.11),al(sc,0));disc(g,sx,sy,sr*6);g.fill();
  for(let i=0;i<5;i++){const a=1.75+i*.27,q=H*.9,d=.045+hash(i*5)*.05;g.fillStyle=rgrad(g,sx,sy,q,al(sc,.09),al(sc,0));g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a-d)*q,sy+Math.sin(a-d)*q);g.lineTo(sx+Math.cos(a+d)*q,sy+Math.sin(a+d)*q);g.closePath();g.fill()}
  return c;
}
/* pixels par mètre : la largeur commande en portrait, la hauteur en paysage (un double saut doit tenir à l'écran) */
const scale=(w,H,v)=>Math.min(w/(12.8+(v-6)*.58),H*.72/(6.3+(v-6)*.1));
function draw(S,f){
  if(!cx)return;
  const st=S.st,me=st.me,W=world(S),L=land(S),v=vAt(W.L,st.cam),w=cv.width,H=cv.height,t=clock;
  k=scale(w,H,v);KH=Math.min(k,H*(LS?.053:.068));camX=st.cam-v*DT*(1-f)*(st.wait||paused?0:1);gy0=H*(LS?.72:.73);
  cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;
  cx.drawImage(heaven(L,w,H),0,0,w,H);
  /* éclairs */
  if(L.storm>.5&&!paused&&!RM&&Math.random()<.0022){flash=1;sound('storm')}
  cx.fillStyle=al(L.sun[0],.82);disc(cx,w*.7,H*L.sun[1],KH*L.sun[2]);cx.fill();
  /* bancs de nuages */
  for(let i=0;i<7;i++){const a=hash(i*11+4),b=hash(i*17+9),z=KH*(2.2+a*2.6),x=(((i*w*.27+a*w*.3-camX*k*(.02+b*.03)-t*k*.06)%(w*1.8))+w*1.8)%(w*1.8)-w*.4,y=H*(.05+b*.34);cx.fillStyle=al(mix(L.sky[0],L.sky[1],b),.5);for(let j=0;j<3;j++){ell(cx,x+(j-1)*z*.55,y+(j&1)*z*.05,z*(.9-j*.15),z*(.11+.03*j));cx.fill()}}
  if(flash>0){cx.fillStyle=`rgba(200,214,255,${(flash*.55).toFixed(3)})`;cx.fillRect(0,0,w,H)}
  if(shake>0&&!RM)cx.translate((Math.random()-.5)*shake*k,(Math.random()-.5)*shake*k);
  hills(L,S);
  cx.fillStyle=vgrad(cx,gy0+k,H,al(L.sky[2],0),al(L.sky[2],.42));cx.fillRect(0,gy0+k,w,H-gy0);
  scenery(S,L,W);
  for(const s of W.stars){const x=X(s[0]);if(x<-k||x>w+k)continue;ember(x,Y(s[1])+Math.sin(t*3+s[0])*.07*k,k*(1+.1*Math.sin(t*6+s[0]*2)))}
  /* foule, fantôme, joueur */
  const rim=L.sol[0];
  for(const r of st.riv)if(!r.out||st.n-r.out<40)drawRunner(r,st,r.out?1:f,rivLook(r),rim);
  if(st.gh&&!st.gh.out)drawRunner(st.gh,st,f,[pref.a,6],rim,.4);
  if(!me.out||st.rest<.12)drawRunner(me,st,me.out?1:f,[pref.a,pref.w],'#ffffff',1,true);
  if(!me.out){const x=X(lerp(me.px,me.x,f))+.05*k,y=Y(lerp(me.py,me.y,f))-(1.78+(st.wait||cd>0?Math.abs(Math.sin(t*4))*.16:0))*k;cx.fillStyle=glowOf(pref.w)||'#fff';cx.beginPath();cx.moveTo(x-.15*k,y);cx.lineTo(x+.15*k,y);cx.lineTo(x,y+.18*k);cx.closePath();cx.fill()}
  for(const q of parts){cx.globalAlpha=1-q.l/q.m;cx.fillStyle=q.c;disc(cx,X(q.x),Y(q.y),q.r*k);cx.fill()}
  cx.globalAlpha=1;weather(L);
  /* herbes et branches au premier plan, hors de la zone de jeu */
  for(let c=Math.floor(camX*1.5/2.6)-2;c<(camX*1.5+w/k)/2.6+2;c++){const h=hash(c*41+3);if(h<.45)continue;const x=(c*2.6-camX*1.5)*k,z=Math.min(k,(H-gy0)*.2)*(1.1+h*.7);plant(mask(4,0,1+(c&1)*3,'#020305'),x,H+k*.5,z,0)}
  cx.setTransform(1,0,0,1,0,0);vignette();
  if(modeOf(S)==='nuit')night(st,f,W);
  for(const q of floats){cx.globalAlpha=clamp((1.1-q.l)*3,0,1);label(q.t,clamp(X(q.x)/DPR,84,VW-84),Y(q.y)/DPR-q.l*22,15,q.c,'center')}
  cx.globalAlpha=1;hud(S);
}
/* Nuit noire : seule la lanterne du joueur éclaire, un peu en avant */
function night(st,f,W){
  const q=6,w=cv.width/q|0,h=cv.height/q|0;if(!dark||dark.width!==w||dark.height!==h)dark=mkc(w,h);
  const g=dark.getContext('2d'),me=st.me;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.fillStyle='rgba(1,2,5,.965)';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';
  const x=X(lerp(me.px,me.x,f))/q,y=(Y(lerp(me.py,me.y,f))-.6*k)/q,u=k/q;
  g.save();g.translate(x+3.1*u,y);g.scale(1.25,1);g.fillStyle=rgrad(g,0,0,6.2*u,'rgba(0,0,0,1)','rgba(0,0,0,.97)','rgba(0,0,0,.55)','rgba(0,0,0,0)');disc(g,0,0,6.2*u);g.fill();g.restore();
  for(const s of W.stars){const a=X(s[0])/q,b=Y(s[1])/q;if(a<-9||a>w+9)continue;g.fillStyle=rgrad(g,a,b,.7*u,'rgba(0,0,0,.85)','rgba(0,0,0,0)');disc(g,a,b,.7*u);g.fill()}
  cx.imageSmoothingEnabled=true;cx.drawImage(dark,0,0,cv.width,cv.height);
}
function hud(S){
  const st=S.st,d=dist(st.me),n=st.riv.length+1,alive=st.riv.filter(r=>!r.out).length+(st.me.out?0:1);
  cx.fillStyle=vgrad(cx,0,86*DPR,'rgba(3,4,8,.6)','rgba(3,4,8,0)');cx.fillRect(0,0,cv.width,86*DPR);
  const A=LS?safe[0]+66:14,B=LS?safe[1]+66:14; /* place des boutons d'angle et de l'encoche */
  label(nf(d),A,38,32,'#fff');const w=cx.measureText(nf(d)).width/DPR;label('m',A+3+w,38,17,'#fff');
  ember((A+7)*DPR,57*DPR,30*DPR);label(String(st.stars),A+19,62.5,16,'#ffc987',undefined,500);
  for(let i=0;i<st.me.rs;i++){const x=(A+62+i*19)*DPR,y=57*DPR;cx.fillStyle=rgrad(cx,x,y,8.5*DPR,'#ffffff','rgba(215,230,250,.55)','rgba(215,230,250,0)');disc(cx,x,y,8.5*DPR);cx.fill()}
  label(`sur ${n}`,VW-B,38,15,'#b9c2ce','right',500);const wn=cx.measureText(`sur ${n}`).width/DPR;label(`${alive}`,VW-B-6-wn,38,32,'#fff','right');label('en course',VW-B,60,14,'#b9c2ce','right',500);
  news.forEach((q,i)=>{cx.globalAlpha=clamp(Math.min(q.l*6,(2.2-q.l)*3),0,1);label(q.t,VW/2,(LS?78:96)+i*20,14,'#fff','center',500)});cx.globalAlpha=1;
  if(S.done)return;
  const mid=VH*.33;
  if(paused){
    cx.fillStyle='rgba(3,4,8,.58)';cx.fillRect(0,0,cv.width,cv.height);
    label(st.wait?'Prêt ?':'Pause',VW/2,mid,42,'#fff','center');
    if(st.wait)['Touchez : sauter','Gardez le doigt posé : sauter plus haut','Touchez encore en l’air : double saut'].forEach((t,i)=>label(t,VW/2,mid+34+i*23,15.5,'#cfd6e0','center',500));
    label(st.wait?'Touchez l’écran pour partir':'Touchez pour reprendre',VW/2,mid+(st.wait?122:36),16,'#ffb86b','center');
  }else if(cd>0)label(String(Math.ceil(cd/(CD/3))),VW/2,mid+10,64,'#fff','center');
}

/* ==================== paysage plein écran ====================
   Android et ordinateur : vrai plein écran, orientation verrouillée. L'iPhone n'offre ni l'un ni l'autre aux pages web : l'image est
   tournée d'un quart de tour, pour jouer téléphone couché même si sa rotation est verrouillée. Si le téléphone pivote de lui-même,
   la page est déjà couchée et l'image reste droite. La mise en page tient à deux classes de <html>, sans effet sur les autres jeux. */
let LS=false,safe=[0,0]; /* marges de l'encoche, à gauche et à droite de l'image */
const root=document.documentElement,inGame=()=>CT.view==='game'&&CT.S&&CT.S.g==='cohue';
const fsOn=()=>document.fullscreenElement||document.webkitFullscreenElement;
function layout(){
  const w=innerWidth,h=innerHeight,on=!!(inGame()&&(pref.ls||w>h&&h<520)),rot=on&&h>w;
  root.classList.toggle('coh-ls',on);root.classList.toggle('coh-rot',rot);root.style.setProperty('--cw',(rot?h:w)+'px');root.style.setProperty('--ch',(rot?w:h)+'px');
  if(on){let p=document.getElementById('coh-safe');if(!p){p=document.createElement('i');p.id='coh-safe';document.body.appendChild(p)}const c=getComputedStyle(p),n=k=>parseFloat(c[k])||0;safe=rot?[n('paddingTop'),n('paddingBottom')]:[n('paddingLeft'),n('paddingRight')]}
  root.style.setProperty('--cl',safe[0]+'px');root.style.setProperty('--cr',safe[1]+'px');
  if(on!==LS){LS=on;if(inGame()){CT.tools();spec.fit(CT.S)}}
}
function fsEnter(){
  if(fsOn())return;const f=root.requestFullscreen||root.webkitRequestFullscreen;if(!f)return;
  try{Promise.resolve(f.call(root,{navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{}).then(layout)}catch(e){}
}
function fsLeave(){if(fsOn())try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function fsChange(){if(!fsOn()&&pref.ls&&inGame()&&(root.requestFullscreen||root.webkitRequestFullscreen)){pref.ls=0;savePref();if(alive(CT.S))setPause(CT.S,true);CT.tools()}layout()}

/* ==================== boucle, commandes ==================== */
/* finesse de l'image : baisse d'un cran si l'appareil ne suit pas (moins de 45 images par seconde pendant deux secondes) */
let qual=1,slow=0,seen=0;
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
  if(p){ptr=null;songStop(.15);CT.save()}
  else{audio();if(pref.ls)fsEnter();last=performance.now();acc=0;S.st.wait=0;if(S.st.mode==='play'){cd=CD;cdn=0}}
  CT.tools();
}
function frame(now){
  raf=0;const S=CT.S;if(!alive(S)){cur=null;songStop(.4);return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.06,Math.max(0,(now-last)/1000)),st=S.st;last=now;
  if(!paused&&(sheetOpen()||document.hidden))setPause(S,true);
  if(paused){if(dirty){dirty=false;draw(S,1)}return}
  if(++seen>40){slow=slow?slow*.98+dt*.02:dt;if(seen>140&&slow>.0222&&qual>.5){qual*=.78;seen=0;slow=0;spec.fit(S)}}
  clock+=dt;music(S);
  if(cd>0){
    const n=Math.ceil(cd/(CD/3));if(n!==cdn){cdn=n;sound('count',['count',n===1?784:523])}
    cd-=dt;stepFx(dt);draw(S,1);return;
  }
  if(st.mode==='play'){acc+=dt;while(acc>=DT&&st.mode==='play'){acc-=DT;tick(S,hold)}}
  else st.rest+=dt;
  let to=st.me.bu>0?st.me.by:st.me.gy;
  if(LS&&st.me.bu<=0&&WL){ /* peu de place sous le sol en paysage : la caméra anticipe les descentes et suit les chutes */
    const a=top(WL,st.me.x+1.5,st.me.x+5);if(a!==PIT&&a<to)to=lerp(to,a,.6);if(st.me.y<to&&!st.me.out)to=Math.max(st.me.y,st.me.gy-5);
  }
  camY+=(to-camY)*Math.min(1,dt*(LS?6.5:4));
  events(S);subtitle(S);stepFx(dt);draw(S,st.mode==='play'?clamp(acc/DT,0,1):1);
  if(st.cam>60&&!S.hist.length)CT.pushHist([]); /* course entamée : l'accueil demande confirmation avant de l'abandonner */
  if(st.mode==='dead'&&st.rest>.9)CT.end('lose');
  else if(st.mode==='won'&&st.rest>1.3)CT.end('win');
}

/* ---------- vestiaire ---------- */
function shot(a,w){
  const c=mkc(144,144),g=c.getContext('2d');g.fillStyle=vgrad(g,0,144,'#1c242c','#6d7f86');g.fillRect(0,0,144,144);
  const q=GLOW[w][2]==='*'?'#ff8ad0':GLOW[w][2];
  g.setTransform(104,0,0,104,72,130);if(q){g.fillStyle=rgrad(g,0,-.55,.75,al(q,.5),al(q,0));g.fillRect(-1,-1.4,2,1.6);const F=face(3);g.fillStyle=q;g.beginPath();g.moveTo(F[2],F[3]-.045);g.quadraticCurveTo(-.35,F[3]-.1,-.66,F[3]+.03);g.quadraticCurveTo(-.35,F[3]+.03,F[2],F[3]+.045);g.closePath();g.fill()}
  g.save();g.translate(.016,-.012);g.fillStyle='#e9eef4';figure(g,a,3);g.restore();g.fillStyle=INK;figure(g,a,3);
  const F=face(3);g.fillStyle=q||'#dfe6ee';ell(g,F[0],F[1],.026,.019);g.fill();
  if(w===8)for(let i=0;i<5;i++){g.fillStyle=i&1?'#ff8a3c':'#ffd34d';disc(g,F[0]-.14+i*.035,F[1]-.13-(i%3)*.05,.034);g.fill()}
  return c.toDataURL();
}
function wardrobe(){
  const has=i=>i===8?pref.lau:pref.ok.includes(i);
  CT.sheet(`<h3>Vestiaire</h3><p>Vous avez <b>${nf(pref.et)}</b> braise${pref.et>1?'s':''}. Elles se ramassent en courant.</p>
    <p class="lab">Silhouette</p><div class="coh-g">${FOLK.map((n,i)=>`<button data-act="g" data-x="pet-${i}" aria-pressed="${pref.a===i}"><img alt="" src="${shot(i,0)}"><span>${n}</span></button>`).join('')}</div>
    <p class="lab">Lueur</p><div class="coh-g">${GLOW.map((w,i)=>`<button data-act="g" data-x="wear-${i}" aria-pressed="${pref.w===i}" ${has(i)||w[1]>0&&pref.et>=w[1]?'':'disabled'}><img alt="" src="${shot(pref.a,i)}"><span>${w[0]}</span>${has(i)?'':`<small>${i===8?'1re place au monde du jour':nf(w[1])+' braises'}</small>`}</button>`).join('')}</div>
    <div class="acts"><button class="btn pri" data-act="close">Fermer</button></div>`,'pal-slate');
}
function again(){const n=document.querySelector('#sheet .sheet'),y=n?n.scrollTop:0;wardrobe();const m=document.querySelector('#sheet .sheet');if(m){m.style.animation='none';m.scrollTop=y}}

/* ---------- jeu ---------- */
const ord=n=>n===1?'1re':n+'e';
const spec={
  name:'La Cohue',alias:'Courir dans la foule',fam:'arcade',ord:4,pal:'slate',noun:'partie',unit:' m',
  modes:MODES,noWin:o=>!o||o.mode!=='debout',
  label(d,o){
    const L=LV[d]||LV.moyen,m=o&&o.mode||'jour',b=L.rs?`${L.rs} second${L.rs>1?'s':''} souffle${L.rs>1?'s':''}`:'sans second souffle';
    if(m==='jour'){const t=today()[d];return t?`${nf(t.d)} m aujourd’hui`:'pas encore courue aujourd’hui'}
    return `${m==='debout'?30:10} coureurs, ${b}`;
  },
  labelName:'Course',retry:true,
  recKey:(d,o)=>`cohue-${d}${o&&o.mode!=='jour'?'.'+o.mode:''}`,
  winTitle:'Dernier debout',loseTitle:'Fin de course',
  rule:'Courez le plus loin possible au milieu de la foule. Touchez pour sauter, encore une fois en l’air pour le double saut.',
  rules:`<ul><li>Plus vous gardez le doigt posé, plus le saut est haut et long. Un second appui en l’air donne un double saut.</li><li>Un bloc ou un mur vous arrête : la foule avance, et vous êtes éliminé si le bord gauche vous rattrape. Tant que vous êtes à l’écran, vous revenez peu à peu à votre place.</li><li>Ce qui rougeoie blesse : les pieux et les crochets vous ralentissent. Une chute dans un gouffre élimine, sauf s’il reste un second souffle : trois en Facile, un en Moyen.</li><li>Les bouches de vapeur, bleutées, vous propulsent. Les braises achètent des lueurs au vestiaire, sans effet sur la course.</li></ul>
    <p><b>Les modes</b></p><ul>${MODES.map(m=>`<li><b>${m[1]}</b> : ${m[2]}</li>`).join('')}</ul>
    <p>Les autres coureurs sont joués par l’appareil : le jeu marche sans réseau. Au Monde du jour, ils font la même course toute la journée. La silhouette pâle est votre meilleure course du jour. Finir premier du monde du jour donne le feu sacré.</p>
    <p>Au clavier : espace ou flèche haut pour sauter, P pour la pause.</p>
    <p>Le bouton Paysage passe en plein écran, téléphone couché. Sur iPhone, l’image pivote d’elle-même : tournez le téléphone vers la gauche. Pour ne plus voir les barres de Safari, ajoutez le site à l’écran d’accueil.</p>
    <p>Principe inspiré de « Run In Crowd », jeu iPhone d’Ursine Paw (2012). Dessins, personnages, sons et code originaux.</p>`,
  vignette:`<defs><linearGradient id="v-cohue-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0b1318"/><stop offset=".5" stop-color="#2a3d42"/><stop offset="1" stop-color="#93a89f"/></linearGradient><radialGradient id="v-cohue-l"><stop stop-color="#eef6ef" stop-opacity=".85"/><stop offset=".35" stop-color="#cfe0d6" stop-opacity=".3"/><stop offset="1" stop-color="#cfe0d6" stop-opacity="0"/></radialGradient><radialGradient id="v-cohue-e"><stop stop-color="#ff9a4a" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a2c" stop-opacity="0"/></radialGradient></defs>
<rect width="96" height="96" fill="url(#v-cohue-s)"/><circle cx="62" cy="28" r="38" fill="url(#v-cohue-l)"/><circle cx="62" cy="28" r="17" fill="#dfeae2"/>
<g fill="none" stroke="#3d4f50" stroke-linecap="round"><path d="M14 78V40M14 54 5 42M14 50l9-12M14 42l-4-10M14 42l5-9M23 38l1-7" stroke-width="2.600"/><path d="M85 74V38M85 52l-8-9M85 48l8-10M85 40l-3-9M85 40l5-7" stroke-width="2.200"/></g>
<path d="M0 66q20-8 44-3t52-5v38H0z" fill="#5f7573" opacity=".65"/>
<path d="M0 78h58l3 6-1 12H0zM78 70h18v26H79l-2-9z" fill="#06090b"/><path d="M0 77.500h58M78 69.500h18" stroke="#b9cfc5" stroke-width="1.400"/>
<path d="M11.7 64.4L7.9 69.6L7.9 69.6L7.6 70.3L7.8 71.0L8.4 71.5L9.2 71.6L9.8 71.2L14.3 66.6L14.3 66.6L14.7 65.6L14.4 64.6L13.6 63.9L12.6 63.8L11.7 64.4zM8.8 69.1L2.6 70.2L2.6 70.2L2.2 70.3L1.9 70.7L2.0 71.2L2.3 71.6L2.7 71.7L9.0 71.6L9.0 71.6L9.7 71.3L10.1 70.7L10.0 69.9L9.5 69.3L8.8 69.1zM1.9 71.1L2.9 73.7L2.9 73.7L3.0 74.0L3.3 74.1L3.6 74.0L3.8 73.8L3.8 73.5L3.4 70.7L3.4 70.7L3.2 70.3L2.7 70.1L2.2 70.2L1.9 70.6L1.9 71.1zM14.3 59.9L17.7 62.5L17.7 62.5L18.2 62.7L18.7 62.6L19.0 62.2L19.1 61.6L18.8 61.2L15.8 58.2L15.8 58.2L15.2 57.9L14.5 58.1L14.0 58.6L14.0 59.3L14.3 59.9zM18.8 62.5L21.8 59.4L21.8 59.4L22.0 59.1L21.9 58.8L21.7 58.5L21.4 58.5L21.1 58.6L17.7 61.2L17.7 61.2L17.4 61.7L17.5 62.2L17.8 62.6L18.3 62.7L18.8 62.5zM11.0 65.7Q11.7 61.0 12.6 57.6Q15.4 56.8 17.2 59.1Q16.1 62.7 14.5 66.7zM16.0 61.1L12.7 58.2Q9.2 63.2 2.1 69.2L5.9 69.0L6.6 73.1L10.9 70.9L12.7 72.2Q15.1 67.4 16.0 61.1zM16.3 58.9L16.6 56.9L16.6 56.9L16.5 56.4L16.2 56.0L15.6 55.9L15.1 56.1L14.8 56.6L14.3 58.5L14.3 58.5L14.4 59.1L14.8 59.6L15.4 59.7L16.0 59.5L16.3 58.9zM18.0 55.3L17.4 56.7L16.1 57.3L14.8 56.8L14.2 55.5L14.4 54.0L15.4 52.9L16.8 52.8L17.8 53.8L18.0 55.3zM21.8 53.7L20.4 54.2L16.9 54.4L12.9 54.2L10.4 53.8L10.4 53.3L13.0 52.9L16.9 52.9L20.4 53.2L21.8 53.7zM13.5 53.6Q14.1 50.1 15.8 50.7Q17.9 50.1 18.3 53.7zM12.0 66.9L17.4 70.3L17.4 70.3L18.1 70.5L18.9 70.3L19.3 69.6L19.3 68.9L18.9 68.3L14.0 64.1L14.0 64.1L13.0 63.8L12.0 64.1L11.4 65.0L11.4 66.0L12.0 66.9zM17.2 70.1L21.7 74.5L21.7 74.5L22.1 74.7L22.6 74.6L22.9 74.3L23.0 73.9L22.8 73.5L19.1 68.4L19.1 68.4L18.4 68.0L17.7 68.1L17.1 68.6L16.9 69.4L17.2 70.1zM22.8 74.6L24.4 72.9L24.4 72.9L24.5 72.6L24.5 72.3L24.3 72.1L24.0 72.0L23.7 72.1L21.8 73.3L21.8 73.3L21.5 73.8L21.5 74.2L21.8 74.6L22.3 74.8L22.8 74.6zM14.5 58.1L11.0 60.4L11.0 60.4L10.6 60.8L10.5 61.3L10.8 61.8L11.3 62.0L11.8 61.9L15.6 60.0L15.6 60.0L16.1 59.5L16.2 58.8L15.8 58.2L15.2 57.9L14.5 58.1zM10.6 61.5L12.5 65.3L12.5 65.3L12.8 65.5L13.1 65.6L13.4 65.5L13.6 65.2L13.5 64.8L12.2 60.8L12.2 60.8L11.8 60.4L11.3 60.3L10.8 60.5L10.6 61.0L10.6 61.5zM29.9 66.2L34.9 70.2L34.9 70.2L35.6 70.5L36.3 70.3L36.8 69.8L36.9 69.0L36.5 68.3L32.1 63.7L32.1 63.7L31.2 63.2L30.2 63.5L29.5 64.2L29.3 65.3L29.9 66.2zM34.6 69.8L37.6 75.2L37.6 75.2L38.0 75.6L38.4 75.7L38.8 75.5L39.1 75.1L39.0 74.6L36.8 68.7L36.8 68.7L36.3 68.1L35.6 68.0L34.9 68.3L34.5 69.0L34.6 69.8zM38.6 75.6L40.7 74.4L40.7 74.4L40.9 74.2L41.0 73.9L40.8 73.6L40.6 73.5L40.3 73.5L38.0 74.2L38.0 74.2L37.6 74.5L37.5 75.0L37.7 75.5L38.2 75.7L38.6 75.6zM32.4 57.6L29.2 60.4L29.2 60.4L28.9 60.8L28.9 61.3L29.2 61.7L29.7 61.9L30.2 61.7L33.7 59.4L33.7 59.4L34.1 58.8L34.1 58.1L33.7 57.5L33.0 57.3L32.4 57.6zM28.9 61.5L31.3 65.0L31.3 65.0L31.6 65.2L31.9 65.2L32.2 65.1L32.4 64.8L32.3 64.4L30.4 60.6L30.4 60.6L30.0 60.3L29.5 60.2L29.0 60.5L28.8 60.9L28.9 61.5zM29.0 65.2Q29.7 60.4 30.6 57.0Q33.4 56.3 35.2 58.6Q34.1 62.2 32.5 66.1zM30.1 56.9L35.9 58.5L34.5 61.7L33.1 68.6L27.3 67.0L29.7 60.4zM34.3 58.4L34.6 56.4L34.6 56.4L34.5 55.8L34.2 55.4L33.6 55.3L33.1 55.5L32.8 56.0L32.3 57.9L32.3 57.9L32.4 58.6L32.8 59.0L33.4 59.2L34.0 58.9L34.3 58.4zM36.0 54.7L35.4 56.1L34.1 56.7L32.8 56.3L32.2 55.0L32.4 53.4L33.4 52.3L34.8 52.3L35.8 53.2L36.0 54.7zM31.2 55.8Q31.0 51.2 34.2 51.5Q37.0 51.9 36.4 56.1zM32.3 52.3Q29.6 51.6 30.1 48.2Q31.7 50.5 33.3 51.8zM35.8 52.6Q38.6 52.3 38.6 48.7Q36.7 50.9 34.8 51.9zM29.6 64.0L26.4 69.5L26.4 69.5L26.2 70.3L26.5 71.0L27.1 71.4L27.9 71.4L28.5 70.9L32.4 65.9L32.4 65.9L32.7 64.9L32.3 63.9L31.5 63.3L30.4 63.3L29.6 64.0zM26.6 69.3L22.4 74.0L22.4 74.0L22.2 74.4L22.2 74.9L22.6 75.2L23.0 75.3L23.4 75.1L28.3 71.1L28.3 71.1L28.7 70.5L28.6 69.7L28.0 69.1L27.3 69.0L26.6 69.3zM22.3 75.1L24.4 76.9L24.4 76.9L24.6 77.0L24.9 77.0L25.2 76.8L25.2 76.5L25.1 76.2L23.5 74.0L23.5 74.0L23.1 73.8L22.6 73.8L22.2 74.1L22.1 74.6L22.3 75.1zM32.2 59.2L35.2 62.2L35.2 62.2L35.7 62.5L36.2 62.4L36.6 62.1L36.7 61.6L36.5 61.1L33.9 57.7L33.9 57.7L33.3 57.4L32.6 57.4L32.1 57.9L31.9 58.6L32.2 59.2zM36.4 62.4L39.7 59.7L39.7 59.7L39.9 59.4L39.9 59.1L39.7 58.8L39.4 58.7L39.1 58.8L35.4 61.0L35.4 61.0L35.1 61.4L35.1 61.9L35.4 62.3L35.9 62.5L36.4 62.4z" fill="#07090b"/>
<circle cx="56" cy="25" r="22" fill="url(#v-cohue-e)" opacity=".6"/><path d="M58.5 22.7Q40.5 18.3 29.5 28.3 19.5 29.3 12.5 26.3 20.5 35.3 30.5 33.3 42.5 26.3 58.5 28.3z" fill="#ff8a3c"/>
<path d="M51.0 38.2L44.9 49.9L44.9 49.9L44.5 51.5L45.1 53.0L46.5 53.8L48.1 53.7L49.3 52.7L57.0 41.8L57.0 41.8L57.5 39.7L56.7 37.7L54.8 36.6L52.6 36.7L51.0 38.2zM45.9 49.0L34.8 55.8L34.8 55.8L34.1 56.5L33.9 57.4L34.4 58.3L35.2 58.7L36.2 58.6L48.2 53.6L48.2 53.6L49.4 52.5L49.6 50.9L48.9 49.5L47.5 48.7L45.9 49.0zM34.1 58.1L37.6 62.6L37.6 62.6L38.1 63.1L38.7 63.1L39.2 62.8L39.5 62.2L39.3 61.6L36.9 56.3L36.9 56.3L36.1 55.7L35.1 55.6L34.2 56.1L33.8 57.1L34.1 58.1zM56.7 24.2L48.6 27.9L48.6 27.9L47.8 28.6L47.5 29.7L47.9 30.7L48.8 31.3L49.9 31.2L58.4 28.5L58.4 28.5L59.5 27.6L59.9 26.2L59.3 24.9L58.1 24.1L56.7 24.2zM47.7 28.7L44.0 36.8L44.0 36.8L43.9 37.5L44.2 38.1L44.8 38.4L45.5 38.3L46.0 37.9L50.8 30.4L50.8 30.4L51.0 29.3L50.6 28.3L49.6 27.8L48.5 28.0L47.7 28.7zM49.9 40.7Q50.7 30.7 52.3 23.6Q58.1 21.7 62.1 26.4Q60.2 33.9 57.2 42.3zM59.8 30.6L52.6 24.8Q45.9 35.5 41.3 38.4L46.0 41.4L48.4 42.6L52.8 45.6L55.0 50.0Q58.5 43.7 59.8 30.6zM60.0 26.1L60.7 21.9L60.7 21.9L60.6 20.8L59.8 19.9L58.6 19.7L57.6 20.2L57.0 21.2L56.0 25.3L56.0 25.3L56.1 26.5L57.0 27.5L58.2 27.8L59.4 27.2L60.0 26.1zM63.6 18.5L62.2 21.4L59.6 22.7L57.0 21.8L55.6 19.1L56.0 15.8L58.1 13.6L60.9 13.4L63.1 15.3L63.6 18.5zM63.8 15.6Q62.5 10.3 56.7 10.8L48.5 9.0Q51.6 18.6 51.7 26.4L61.6 26.4Q59.8 21.1 63.8 15.6zM52.6 43.2L65.0 47.8L65.0 47.8L66.6 48.0L68.0 47.2L68.7 45.7L68.4 44.1L67.2 43.0L55.4 36.8L55.4 36.8L53.3 36.5L51.4 37.6L50.5 39.6L50.9 41.8L52.6 43.2zM63.7 44.5L60.2 57.1L60.2 57.1L60.1 58.1L60.7 58.9L61.6 59.2L62.5 58.9L63.1 58.2L68.5 46.3L68.5 46.3L68.6 44.7L67.7 43.4L66.2 42.8L64.7 43.3L63.7 44.5zM61.5 59.3L66.7 59.2L66.7 59.2L67.4 59.0L67.8 58.5L67.9 57.9L67.5 57.3L66.9 57.1L61.8 56.0L61.8 56.0L60.8 56.2L60.1 57.0L60.0 58.0L60.5 58.9L61.5 59.3zM58.9 28.2L65.7 22.6L65.7 22.6L66.3 21.7L66.3 20.6L65.7 19.7L64.7 19.4L63.6 19.7L56.1 24.5L56.1 24.5L55.3 25.6L55.3 27.1L56.1 28.2L57.5 28.7L58.9 28.2zM66.3 21.9L69.5 13.6L69.5 13.6L69.6 12.9L69.2 12.3L68.6 12.0L67.9 12.2L67.4 12.7L63.1 20.4L63.1 20.4L62.9 21.5L63.5 22.4L64.4 22.9L65.5 22.7L66.3 21.9z" fill="#050608"/><ellipse cx="61.2" cy="17.2" rx="1.700" ry="1.200" fill="#ffb26b"/>
<path d="M85 53l3.500 6-3.500 6-3.500-6z" fill="#ffb34d"/><circle cx="85" cy="59" r="10" fill="url(#v-cohue-e)"/><path d="M85 56l1.600 3-1.600 3-1.600-3z" fill="#fff3cf"/>`,
  glyph:'<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 42h40"/><path d="M27 17l-7 8 7 5-2 8M20 25l-7 7M27 18l6 6 6-2"/></g><circle cx="30" cy="9.500" r="4.500" fill="#fff"/><g fill="#fff" opacity=".55"><circle cx="13" cy="14" r="3.400"/><path d="M9 19h8l-1 9h-5z"/></g>',
  setup(ct){
    CT=ct;
    ct.sprite(`<symbol id="coh-pause" viewBox="0 0 24 24"><path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/></symbol>
<symbol id="coh-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="coh-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>
<symbol id="coh-mus" viewBox="0 0 24 24"><path d="M9 17.500V6l10-2v11.500"/><circle cx="6.500" cy="17.500" r="2.500" fill="currentColor"/><circle cx="16.500" cy="15.500" r="2.500" fill="currentColor"/></symbol>
<symbol id="coh-land" viewBox="0 0 24 24"><rect x="2.500" y="6.500" width="19" height="11" rx="2.500"/><path d="M10 9.500H6v3M14 14.500h4v-3"/></symbol>
<symbol id="coh-port" viewBox="0 0 24 24"><rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M10.500 18.500h3"/></symbol>
<symbol id="coh-tenue" viewBox="0 0 24 24"><path d="M8.500 4 3 7.500l2 4 2.500-1V20h9v-9.500l2.500 1 2-4L15.500 4a3.600 3.600 0 0 1-7 0z"/></symbol>`);
    ct.css(`#app.gm-cohue{color-scheme:dark;--sl:0%;--sc1:#141a20;--sc2:#07090c;--sx:radial-gradient(80% 34% at 50% 0%,rgba(150,175,185,.12),transparent),radial-gradient(60% 26% at 90% 100%,rgba(255,130,60,.08),transparent)}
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
.coh-g img{width:62px;height:62px;border-radius:10px}
.coh-g small{font-size:11px;font-weight:400}
#coh-safe{position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
.coh-ls #app.gm-cohue .game,.coh-ls #app.gm-cohue .shw{position:fixed;inset:0 auto auto 0!important;width:var(--cw);height:var(--ch)}
.coh-rot #app.gm-cohue .game,.coh-rot #app.gm-cohue .shw{transform-origin:0 0;transform:translateX(var(--ch)) rotate(90deg)}
.coh-ls #app.gm-cohue .stage{position:absolute;inset:0;display:block}
.coh-ls #app.gm-cohue .gbar{position:absolute;z-index:2;inset:6px calc(var(--cr) + 10px) auto calc(var(--cl) + 10px);padding:0;display:flex;justify-content:space-between;pointer-events:none}
.coh-ls #app.gm-cohue .gbar>div{display:none}
.coh-ls #app.gm-cohue .gbar button{pointer-events:auto;background:rgba(3,4,8,.42);border-radius:14px}
.coh-ls #app.gm-cohue .tools{position:absolute;z-index:2;top:6px;left:50%;transform:translateX(-50%);width:auto;padding:0;pointer-events:none}
.coh-ls #app.gm-cohue .trow{display:flex;gap:8px;justify-content:center}
.coh-ls #app.gm-cohue .tbtn{pointer-events:auto;width:48px;height:44px;min-height:0;padding:0;flex:none}
.coh-ls #app.gm-cohue .tbtn span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.coh-ls #app.gm-cohue .trow.run .tbtn:not([data-x=pause]){display:none}
.coh-ls #app.gm-cohue .trow.run .tbtn{background:rgba(3,4,8,.42);border-color:transparent}
.coh-ls #app.gm-cohue .shw{align-items:center}
.coh-ls #app.gm-cohue .sheet{border-radius:20px;max-width:min(620px,calc(100% - var(--cl) - var(--cr) - 24px));max-height:calc(100% - 20px);padding:18px 20px}
.coh-ls #app.gm-cohue .coh-g{grid-template-columns:repeat(6,minmax(0,1fr))}`);
    for(const n of['resize','orientationchange'])window.addEventListener(n,()=>{if(inGame()||LS)layout()});
    for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,fsChange);
    new MutationObserver(()=>{if(!inGame()&&LS){fsLeave();layout()}}).observe(document.getElementById('app'),{attributes:true,attributeFilter:['class']});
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
    const w=CT.stage.clientWidth,h=CT.stage.clientHeight;VW=LS?w:Math.min(w,Math.round(h*1.05));VH=h;DPR=Math.max(1,Math.min(2.5,window.devicePixelRatio||1)*qual);
    CT.board.style.cssText=`width:${w}px;height:${h}px`;cv.style.cssText=`width:${VW}px;height:${VH}px`;
    const a=Math.round(VW*DPR),b=Math.round(VH*DPR);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
    const q=scale(cv.width,cv.height,6);if(Math.abs(q-K)>.5){K=q;for(const i in pics)delete pics[i];masks={}}
    dirty=true;
  },
  resumed(S){
    if(cur!==S.st){resetFx();cur=S.st;songStop(.2,true);acc=0;WL=null;camY=S.st.me.gy;hold=false;best=bestOf(S)}
    paused=true;cd=0;ptr=null;dirty=true;
    songLoad();layout();CT.tools();subtitle(S,true);kick();
  },
  tools:S=>`<div class="trow t5${paused?'':' run'}">${CT.gb('son',pref.son?'coh-son':'coh-muet',pref.son?'Son':'Muet',pref.son)}${CT.gb('mus','coh-mus','Musique',pref.mus)}${CT.gb('tenue','coh-tenue','Vestiaire')}${CT.gb('ls',pref.ls?'coh-port':'coh-land',pref.ls?'Portrait':'Paysage')}${paused?CT.gb('play','u-play',S.st.wait?'Partir':'Reprendre'):CT.gb('pause','coh-pause','Pause')}</div>`,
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
    else if(x==='son'||x==='mus'){pref[x]=pref[x]?0:1;savePref();if(!pref.mus)songStop(.15);audio();CT.tools()}
    else if(x==='ls'){
      setPause(S,true);pref.ls=pref.ls?0:1;savePref();if(pref.ls)fsEnter();else fsLeave();layout();CT.tools();dirty=true;
    }
    else if(x==='tenue'){setPause(S,true);wardrobe()}
    else if(/^pet-/.test(x)){pref.a=+x.slice(4);savePref();dirty=true;again()}
    else if(/^wear-/.test(x)){
      const i=+x.slice(5);
      if(i===8?!pref.lau:!pref.ok.includes(i)){if(i===8||pref.et<GLOW[i][1])return;pref.et-=GLOW[i][1];pref.ok.push(i)}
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
    const st=S.st,me=dist(st.me),n=rank(st),t=st.stars,e=` ${t} braise${t>1?'s':''} ramassée${t>1?'s':''}.`;
    const next=st.riv.filter(r=>r.out&&dist(r)<=me).sort((a,b)=>dist(b)-dist(a))[0],on=st.riv.filter(r=>!r.out).length;
    return `${ord(n)} place sur ${st.riv.length+1}.${on&&st.me.out?` ${on} coureur${on>1?'s couraient':' courait'} encore.`:''}${next?` Juste derrière vous : ${next.nm}, ${nf(dist(next))} m.`:''}${e}`;
  }
};
/* distance du fanion : record du jour au Monde du jour, rien sur un parcours inédit */
function bestOf(S){const t=modeOf(S)==='jour'&&S.st.day===day()&&today()[S.diff];return t?t.d:0}
(window.CTQ=window.CTQ||[]).push(['cohue',spec]);
})();
