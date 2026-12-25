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
/* Vers l'inconnu : allure de v à vm, en accélération constante, atteinte à la distance X ; vue : ce qu'on voit devant soi en portrait, en secondes de course */
const INC={
  facile:{v:5.5,vm:11.4,X:1200,rs:3,vue:.8},
  moyen:{v:6,vm:13.8,X:1200,rs:1,vue:.68},
  difficile:{v:7,vm:15.6,X:1200,rs:0,vue:.58},
  expert:{v:8,vm:17.4,X:1200,rs:0,vue:.5}
};
/* sauts : élan au sol, élan en l'air, gravité, gravité pendant l'appui ; ceux de l'inconnu montent un peu plus haut et portent plus loin */
const PH={J0:13.5,J2:12.6,G:52,GH:30},PI={J0:13.9,J2:12.7,G:47,GH:27};
const lvOf=(d,m)=>{const t=m==='inconnu'?INC:LV;return t[d]||t.moyen};
const lv=S=>lvOf(S.diff,modeOf(S));
const MODES=[
  ['jour','Monde du jour','Le même parcours toute la journée, un nouveau à minuit. Votre meilleure course du jour revient courir à vos côtés.'],
  ['hasard','Au hasard','Un parcours inédit à chaque partie.'],
  ['duel','Duel','Seul contre le fantôme de votre meilleure course. Dépassez-le, et c’est votre nouvelle course qu’il faudra battre.'],
  ['inconnu','Vers l’inconnu','Seul avec votre fantôme, de plus près. La suite se découvre au dernier moment : pariez sur un saut simple ou double. L’allure monte lentement jusqu’à son maximum.'],
  ['debout','Dernier debout','Vingt-neuf rivaux au départ. Restez en course quand tous les autres sont tombés.'],
  ['nuit','Nuit noire','Un parcours inédit, éclairé par votre seule lueur.']
];
const modeOf=S=>S.opt&&S.opt.mode||'jour';
const solo=m=>m==='duel'||m==='inconnu'; /* seul contre son fantôme */
/* pieux et crochets : facultatifs ; une partie d'avant ce réglage les garde */
const spiky=o=>!(o&&o.pic==='sans');
const PICS=new Set([2,7,13,14]); /* obstacles de PAT qui en contiennent */

/* ---------- parcours ----------
   segs : sols et blocs, de a à b, dessus à la hauteur y (un trou est une absence de sol) ; led : passerelles, traversables par-dessous
   haz : pieux et crochets ; drum : bouches de vapeur ; stars : braises ; tips : sauts conseillés [x, durée d'appui], suivis par la foule avec plus ou moins d'adresse */
const J0=13.5,J2=12.6,G=52,GH=30,HOLD=.28,RW=.3,RH=.92; /* sauts, gravité, gravité pendant l'appui, demi-largeur et hauteur d'un coureur */
const PIT=-99,PV=5; /* PV : version des parcours. Une course commencée avant, sans st.pv, garde le sien ; un fantôme d'avant n'a plus d'appuis à rejouer */
function mkWorld(seed,L,sp,pv){
  const r=rng(seed*7+13),W={seed,L,r,X:-14,y:0,segs:[],led:[],haz:[],drum:[],stars:[],tips:[],ns:0,last:-1,fav:[],sp:sp!==false,pv:pv||0};
  ground(W,30);
  for(let i=0;i<3;i++)W.fav.push(r()*PAT.length|0); /* chaque monde a ses obstacles favoris */
  return W;
}
const vAt=(L,x)=>L.X?Math.sqrt(L.v*L.v+(L.vm*L.vm-L.v*L.v)*clamp(x/L.X,0,1)):L.v+(L.vm-L.v)*(1-Math.exp(-Math.max(0,x)/L.ln));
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
/* ---------- Vers l'inconnu : des plateaux séparés par des vides à estimer ----------
   air1, air2 : durée d'un saut simple ou double tenu, avant de retomber à la hauteur dy. Un vide se passe toujours d'une seule bonne façon au moins, avec de la marge ;
   un double saut de trop peut faire dépasser le plateau suivant. */
const down1=(y,v,dy)=>{let t=0;while(v>0||y>dy){v-=PI.G*.005;y+=v*.005;t+=.005;if(t>3)break}return t};
const rise=(y,j)=>[y+j*HOLD-PI.GH*HOLD*HOLD/2,j-PI.GH*HOLD]; /* hauteur et vitesse à la fin d'un appui tenu */
const air1=dy=>HOLD+down1(...rise(0,PI.J0),dy);
const air2=(dy,t2)=>{const [y,v]=rise(0,PI.J0),q=t2-HOLD;return t2+HOLD+down1(...rise(y+v*q-PI.G*q*q/2,PI.J2),dy)};
function plateau(W){
  const r=W.r,v=vAt(W.L,W.X),D=1-Math.exp(-W.X/800);
  let c=W.X<45?0:r()<.36?0:r()<.5?1:2;if(c===W.last&&r()<.5)c=(c+1)%3;if(W.X<45&&c===2)c=1;W.last=c; /* 0 petit vide, 1 grand vide au saut simple, 2 gouffre au saut double */
  let dy=r()<.4?0:Math.round((r()*2-1)*(.7+1.1*D)*2)/2;if(W.y+dy>4)dy=-1;if(W.y+dy<-3)dy=1;if(c<2&&dy>1)dy=1;
  const T=air1(dy),U=Math.min(air2(dy,.36),air2(dy,.52),air2(dy,.62)),w=v*(c===0?.3+r()*.17:c===1?T*(.68+r()*.16):lerp(T+.06,U*.88,r()));
  tip(W,W.X-v*.07,c||dy>.3?HOLD:0);if(c===2)tip(W,W.X+v*.45,HOLD);
  W.X+=w;W.y+=dy;
  /* plateau court après un vide qui ne demandait qu'un saut simple : un double saut lancé par prudence le survole */
  const a=W.X,cut=c<2&&W.X>60&&r()<.34+.24*D&&!(W.pv&&W.bref);W.bref=cut; /* jamais deux plateaux courts de suite */
  if(cut)ground(W,Math.max(.48*v,(air2(dy,.36)-.16)*v-w));
  else ground(W,v*(lerp(1.5,.82,D)+r()*lerp(.5,.42,D)));
  if(r()<.45){const n=3+(r()*2|0);for(let i=0;i<n;i++)star(W,a+v*.12+(i+.5)*(W.X-a-v*.12)/(n+.5),W.y+.6)}
  if(W.X>150&&!cut&&r()<.19){ /* parfois un bloc, ou des pieux, sur un plateau allongé */
    ground(W,v*.3);if(W.sp&&r()<.5){const q=1+r()*v*.08;tip(W,W.X-v*.13);bram(W,W.X,q);ground(W,q)}else{tip(W,W.X-RW-v*.2);crate(W,1+r()*.5,1)}ground(W,v*(.75+r()*.3));
  }
}
/* ---------- plateaux courts ----------
   Un seul à la fois, semé au hasard entre les autres obstacles : on se pose, on repart aussitôt vers un sol normal. PC : temps passé dessus si l'on ne saute pas, en secondes, au début puis
   loin dans la course. S'y ajoute la tolérance commune à tous les sauts : un appui un peu avant de toucher le sol (touche), ou jusqu'à 0,08 s après le bord.
   Il est posé là où retombe un vrai saut (vol) parti du bord précédent, et la suite de même : bref (0), tenu (1) ou double (2). */
const PC={facile:[.38,.31],moyen:[.33,.27],difficile:[.29,.24],expert:[.26,.215]};
const vol=(P,h,t2,dy)=>{let y=0,q=P.J0,k=h,t=0,two=t2>0;while(t<3){if(two&&t>=t2){two=false;q=P.J2;k=HOLD}const up=k>0&&q>0;if(up)k-=DT;else k=0;q=Math.max(-24,q-(up?P.GH:P.G)*DT);y+=q*DT;t+=DT;if(q<=0&&y<=dy)break}return t};
const TAP=.07,DEUX=.45; /* appui bref ; délai du second saut */
function court(W,v,D,deux){
  const r=W.r,P=W.L.X?PI:PH,d=Object.keys(LV).find(k=>LV[k]===W.L||INC[k]===W.L)||'moyen',n=1;
  let x=W.X-v*.07,a=0; /* x : départ du prochain saut */
  for(let i=0;i<=n;i++){
    const fin=i===n,k=fin?(D>.15&&r()<.3?2:r()<.5?1:0):deux?2:r()<.5?1:0;
    let dy=r()<.5?0:r()<.5?1:-1;if(W.y+dy>4||!k&&dy>0)dy=-1;if(W.y+dy<-2)dy=0;
    const h=k?HOLD:TAP,T=vol(P,h,k===2?DEUX:0,dy),c=x+T*v;
    W.tips.push([x,h,1]);if(k===2)W.tips.push([x+DEUX*v,HOLD,2]);
    /* braises le long du bon saut : elles disent s'il est simple ou double */
    if(k===2)for(let q=0;q<4;q++)star(W,x+v*T*(.2+q*.2),W.y+2.5+(q%3?1:0));
    /* vers l'inconnu, le plateau n'est pas en vue au moment du départ : il est un peu plus long */
    const l=fin?0:Math.max(.9,lerp(...PC[d],D)*(k===2?1.15:1)*(W.L.X?k?1.15:1.05:1)*v-2*RW);
    W.X=Math.max(W.X+.12*v,fin?c-v*.25:c-l/2);W.y+=dy;ground(W,fin?v*.6:l);if(!fin&&k!==2&&r()<.6)star(W,c,W.y+.6);
    x=Math.min(c+v*.04,W.X-v*.03);
  }
}
/* prolonge le parcours jusqu'à x */
function extend(W,x){
  while(W.X<x){
    if(W.L.X){
      if(W.pv&&W.X>90&&!W.bref&&W.r()<.24+.08*Math.min(1,W.X/1200)){W.bref=true;court(W,vAt(W.L,W.X),Math.min(1,W.X/1200),W.r()<.5)}else plateau(W);
      continue;
    }
    const r=W.r,v=vAt(W.L,W.X),D=1-Math.exp(-W.X/700),ok=[];
    if(W.pv&&W.X>70&&W.last!==99&&r()<.24+.08*D){W.last=99;ground(W,v*(.8-.3*D+r()*.3));court(W,v,D,D>.15&&r()<.45);continue}
    PAT.forEach((p,i)=>{if((W.sp||!PICS.has(i))&&p[0]<=D&&i!==W.last&&!(i===3&&W.y>3))for(let n=W.fav.includes(i)?3:p[0]>D-.25?2:1;n--;)ok.push(i)});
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
/* vrai si le coureur va se poser dans moins de 0,09 s : son appui attend alors le sol au lieu de gâcher le second saut en l'air.
   Sans cela, repartir aussitôt d'un plateau court tournerait à la loterie. */
function touche(r,W,v){
  const P=W.L.X?PI:PH;let y=r.y,q=r.vy,x=r.x;if(q>=0)return false;
  for(let t=0;t<.09;t+=DT){q=Math.max(-24,q-P.G*DT);const y0=y;y+=q*DT;x+=v*DT;let g=top(W,x-RW,x+RW);for(const l of W.led)if(l.a<x+RW&&l.b>x-RW&&l.y<=y0+.02&&l.y>g)g=l.y;if(g!==PIT&&g<=y0+.02&&y<=g)return true}
  return false;
}
function hop(r,me,W,v){
  const p=W.L.X?PI:PH;
  const g=r.on||r.fl<.08&&r.j===2;
  if(!g&&!r.j)return;
  if(!g&&W.pv&&touche(r,W,v))return;
  if(!g&&r.j===2)r.j=1;
  r.vy=g?p.J0:p.J2;r.j=g?1:0;r.on=0;r.fl=1;r.h=HOLD;r.bf=0;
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
  if(r.bf>0){hop(r,me,W,v);r.bf-=DT}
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
    const p=W.L.X?PI:PH;r.vy-=(up?p.GH:p.G)*DT;if(r.vy<-24)r.vy=-24;r.fl+=DT;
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
/* t[2] : saut depuis un plateau court (1) ou second saut qui y mène (2) ; la foule s'y applique davantage */
function aim(W,r,v){const t=W.tips[r.k-W.t0];if(!t)return;const q=r.q*(t[2]?.5:1);r.ax=t[0]+gau(r)*2*q*v;r.ah=t[1]?clamp(t[1]+gau(r)*q*1.5,.03,HOLD):0;r.no=rnd(r)<r.e*(t[2]?.4:1)*(1+r.x/900)?1:0;r.gr=t[2]===1?1:0}
function rival(st,W,r,v){
  while(r.k-W.t0<W.tips.length&&r.ax===null)aim(W,r,v);
  if(r.ax!==null&&r.x>=r.ax&&r.bu<=0&&!(r.gr&&!r.on&&r.fl>.08&&r.x<r.ax+v*.3)){ /* gr : attendre d'avoir touché le plateau */
    if(!r.no){press(r);r.hd=r.ah}r.k++;r.ax=null;aim(W,r,v)}
  /* bloqué contre un mur : saute dès qu'il réagit, et encore en l'air s'il le faut */
  if(r.hit){r.wt+=DT;if(r.on&&r.wt>.12+r.q||!r.on&&r.j&&r.vy<1){press(r);r.hd=HOLD;r.wt=0}}else r.wt=0;
  const hold=r.hd>0;if(hold)r.hd-=DT;
  return hold;
}

/* ---------- partie ---------- */
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const DORD=['facile','moyen','difficile','expert'];
const daySeed=(dy,d)=>(dy*31+DORD.indexOf(d)*977+4211)%2147480000;
function fresh(d,mode,g,sd,today,fixe){ /* today : duel sur le monde du jour ; fixe : inconnu sur un parcours qui ne change pas */
  const L=lvOf(d,mode),dy=day(),daily=mode==='jour'||today,seed=daily?daySeed(dy,d):mode==='duel'||fixe?daySeed(mode==='duel'?0:3,d):sd||1+(Math.random()*2147480000|0);
  const st={mode:'play',seed,day:daily?dy:0,cam:0,n:0,wait:1,rest:0,stars:0,rec:[],me:runner(0,0),riv:[],gh:null,dn:0,gd:g&&g.d||0,gp:0}; /* gd : distance du fantôme ; gp : fantôme dépassé */
  st.me.rs=L.rs;st.pv=PV;if(mode==='inconnu')st.ph=3; /* version des sauts et des parcours */
  const n=mode==='debout'?29:solo(mode)?0:9,r=rng(seed+((mode==='jour'?0:1)*7919)),nm=NAMES.slice(),q=mode==='debout'?2.1:1;
  for(let i=0;i<n;i++){
    const R=runner(n>10?-3.2+i*.26:[-2.6,-1.9,-1.2,-.6,.7,1.4,2.1,2.9,3.6][i],0),a=r();
    R.s=1+(r()*2147480000|0);Object.assign(R,{k:0,ax:null,ah:0,no:0,hd:0,wt:0});R.q=(.02+.07*a)*L.sk*q;R.e=(.004+.05*r()*(.15+a))*L.sk*q;R.a=((i*3+(seed%8))%8)+8*(r()*24|0);R.nm=nm.splice(r()*nm.length|0,1)[0]||'Coureur';st.riv.push(R);
  }
  /* parcours inédit, ou refait depuis : le fantôme n'a pas d'appuis à rejouer, il court sans faute jusqu'à la distance de la meilleure course (to) */
  if(g&&(mode==='inconnu'&&!fixe||g.rec&&g.pv!==PV))st.gh=Object.assign(runner(0,0),{rs:99,to:g.d,k:0,ax:null,ah:0,no:0,hd:0,wt:0,q:0,e:0,s:7});
  else if(g&&g.rec){st.gh=Object.assign(runner(0,0),{rs:L.rs,i:0,p:0,rec:g.rec})}
  return st;
}
/* parcours de la partie : reconstruit au besoin, il n'est jamais enregistré */
let WL=null;
function world(S){
  const st=S.st;
  if(!WL||WL.seed!==st.seed||WL.L!==lv(S)||WL.pv!==(st.pv||0)||WL.sp!==spiky(S.opt)||WL.lo>st.cam){
    WL=mkWorld(st.seed,lv(S),spiky(S.opt),st.pv);WL.t0=0;WL.lo=0;
  }
  extend(WL,st.cam+45);
  if(st.cam-WL.lo>120){prune(WL,st.cam);WL.lo=st.cam-29;const k=Math.min(...st.riv.filter(r=>!r.out).map(r=>r.k),1e9);if(k<1e9&&k>WL.t0+40){WL.tips.splice(0,k-WL.t0);WL.t0=k}}
  return WL;
}
const dist=r=>Math.max(0,Math.floor((r.out?r.d:r.x)-r.o));
/* le fantôme rejoue ses appuis avec un peu d'avance (LEAD pas) : il court juste devant au lieu de se confondre avec le joueur */
const LEAD=15,LAG=-13; /* vers l'inconnu, il court juste derrière : devant, il montrerait la suite */
function ghost(st,W){
  const g=st.gh;if(!g)return;
  if(g.n===undefined){g.n=st.wait||st.n<2?0:st.n;g.cam=g.n?st.cam:0}
  while(!g.out&&g.n<st.n+(W.L.X?LAG:LEAD)){
    const v=vAt(W.L,g.cam);g.n++;g.cam+=v*DT;
    if(g.to){stepR(g,W,g,v,rival(g,W,g,v));if(dist(g)>=g.to){g.out=g.n;g.d=g.x;ev('gone',g.x,g.y)}continue}
    while(g.i<g.rec.length&&Math.abs(g.rec[g.i])<=g.n){if(g.rec[g.i]>0){press(g);g.p=1}else g.p=0;g.i++}
    stepR(g,W,g,v,g.p);if(g.out)ev('gone',g.x,g.y);
  }
}
/* un pas pour tout le monde ; hold : doigt posé */
function tick(S,hold){
  const st=S.st,W=world(S),v=vAt(W.L,st.cam),me=st.me;
  st.n++;st.cam+=v*DT;
  for(const r of st.riv)if(!r.out){stepR(st,W,r,v,rival(st,W,r,v));if(r.out){st.dn++;ev('fall',r.x,r.y,r.nm)}}
  ghost(st,W);
  if(me.out)return;
  stepR(st,W,me,v,hold,1);
  if(me.bu<=0)for(let i=W.stars.length-1;i>=0;i--){const s=W.stars[i];if(Math.abs(s[0]-me.x)<.62&&Math.abs(s[1]-me.y-.5)<.8){W.stars.splice(i,1);st.stars++;ev('star',s[0],s[1])}}
  if(solo(modeOf(S))&&st.gd&&!st.gp&&dist(me)>st.gd){st.gp=1;ev('beat',me.x,me.y)}
  if(me.out){st.mode='dead';st.rest=0}
  else if(modeOf(S)==='debout'&&st.dn>=st.riv.length){st.mode='won';st.rest=0;ev('won',me.x,me.y)}
}
const rank=st=>1+st.riv.filter(r=>!r.out||dist(r)>dist(st.me)).length;

/* ==================== affichage ====================
   Univers sombre : ombres en contre-jour. Le fond reste plus clair que les coureurs et le sol, pour que tout se lise d'un coup d'œil ;
   la couleur est réservée à ce qui compte : braises à ramasser, pieux rougeoyants, lueur du joueur. */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,cx=null,VW=390,VH=600,K=80,k=26; /* K : pixels réels par mètre des images préparées ; k : échelle de l'image en cours */
let HX=4; /* place du joueur, en mètres depuis le bord gauche */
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
const FOLK=['Flammèche','Cornu','Bourgeon','Noctule','Ronce','Chapeau','Falot','Voilé'];
/* [nom, prix en braises, couleur] ; la dernière se gagne */
const GLOW=[['Aucune',0,''],['Braise',0,'#ff8a3c'],['Givre',40,'#7fd4ff'],['Absinthe',80,'#a6ff5e'],['Sang',120,'#ff3b4e'],['Améthyste',180,'#b98aff'],['Spectre',250,'#e9f6ff'],['Aurore',350,'*'],['Feu sacré',-1,'#ffd34d']];
const RIV=['#8fa3b5','#b59a86','#8fb0a0','#a792b8','#b58a8a'];
const glowOf=w=>w<0?RIV[(-w-1)%RIV.length]:GLOW[w][2]==='*'?`hsl(${(clock*50)%360|0} 90% 70%)`:GLOW[w][2];
/* membre effilé */
function limb(g,x0,y0,a,x1,y1,b){const t=Math.atan2(y1-y0,x1-x0)+Math.PI/2,c=Math.cos(t),s=Math.sin(t);g.beginPath();g.moveTo(x0+c*a,y0+s*a);g.lineTo(x1+c*b,y1+s*b);g.arc(x1,y1,b,t,t+Math.PI,true);g.lineTo(x0-c*a,y0-s*a);g.arc(x0,y0,a,t+Math.PI,t,true);g.fill()}
/* ombres : petites créatures aux pattes fines et aux deux yeux de braise ; f 0 à 11 course, 12 montée, 13 chute, 14 choc, 15 arrêt.
   sx, sy : écrasement et étirement du corps ; lean : inclinaison ; by : bas du corps ; wag : balancement des appendices */
const RUNF=12;
function bones(f){
  const run=f<RUNF,p=f/RUNF*TAU,q=run?Math.cos(p*2):0;
  const [sx,sy,lean]=run?[1-.05*q,1+.06*q,.16]:f===12?[.9,1.17,.2]:f===13?[.95,1.08,-.06]:f===14?[1.17,.8,-.4]:[1,1,0];
  return{run,p,sx,sy,lean,by:-.24-(run?.05*Math.abs(Math.cos(p)):f===12?.04:0),wag:run?Math.sin(p*2)*.05:f===12?.12:f===13?-.13:f===14?-.08:0};
}
/* point du corps (repère du corps : bas en 0, sommet vers -.6) ramené au repère du sol */
const at=(B,x,y)=>{const u=x*B.sx,v=y*B.sy,c=Math.cos(B.lean),s=Math.sin(B.lean);return[u*c-v*s,B.by+u*s+v*c]};
function figure(g,a,f){
  const B=bones(f),w=B.wag,seg=(x,y,t,l)=>[x+Math.sin(t)*l,y+Math.cos(t)*l];
  /* pattes */
  const leg=(x0,q,back)=>{
    const [t,n]=B.run?[.1+.95*Math.sin(q),.2+1.5*Math.max(0,Math.cos(q+.4))]:f===12?(back?[-.8,.5]:[.9,1.5]):f===13?(back?[-.5,.7]:[.6,.5]):f===14?(back?[.2,.6]:[.9,.3]):[back?-.1:.1,.05];
    const [X0,Y0]=at(B,x0,-.04),[kx,ky]=seg(X0,Y0,t,.15),[ax,ay]=seg(kx,ky,t-n,.14),u=t-n*.7;
    limb(g,X0,Y0,.04,kx,ky,.028);limb(g,kx,ky,.028,ax,ay,.02);limb(g,ax,ay,.024,ax+Math.cos(u)*.085,ay-Math.sin(u)*.085+.008,.017);
  };
  leg(-.07,B.p+Math.PI,true);
  g.save();g.translate(0,B.by);g.rotate(B.lean);g.scale(B.sx,B.sy);
  const P=(...q)=>{g.beginPath();g.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=4)g.quadraticCurveTo(q[i],q[i+1],q[i+2],q[i+3]);g.closePath();g.fill()};
  const body=(x,h)=>{g.beginPath();g.moveTo(-.17*x,-.03);g.bezierCurveTo(-.32*x,-.2,-.25*x,-h,0,-h);g.bezierCurveTo(.25*x,-h,.31*x,-.2,.17*x,-.03);g.bezierCurveTo(.1*x,.045,-.1*x,.045,-.17*x,-.03);g.closePath();g.fill()};
  if(a===0){ /* flamme */
    P(-.19,-.03,-.36,-.26,-.2,-.46,-.16,-.6,-.34-w,-.78+w,-.1,-.76,-.04,-.63,-.02,-.76,-.14-w,-.93+w,.1,-.82,.13,-.6,.33,-.34,.18,-.03,0,.06,-.19,-.03);
  }else if(a===1){ /* cornes recourbées */
    body(1,.56);P(-.17,-.44,-.36,-.58,-.3-w*.4,-.85,-.22,-.66,-.03,-.55);P(.05,-.55,.24,-.63,.25-w*.4,-.88,.36,-.6,.18,-.42);
  }else if(a===2){ /* tige et feuilles */
    body(1.02,.54);limb(g,0,-.5,.022,-.05-w*.6,-.72,.015);const x=-.05-w*.6;P(x,-.71,x-.12,-.9,x-.33-w,-.8+w,x-.2,-.66,x,-.71);P(x,-.71,x+.06,-.95,x+.27-w,-.93-w,x+.24,-.72,x,-.71);
  }else if(a===3){ /* grandes oreilles, ailes au dos */
    body(.96,.54);P(-.2,-.36,-.3,-.66,-.27-w*.5,-.92,-.06,-.74,-.01,-.5);P(.02,-.5,.12,-.74,.26-w*.5,-.88,.26,-.6,.18,-.36);
    g.beginPath();g.moveTo(-.16,-.36);g.lineTo(-.5,-.5-w*2.4);g.quadraticCurveTo(-.45,-.36-w,-.53,-.24-w*1.5);g.quadraticCurveTo(-.4,-.3,-.38,-.14-w);g.quadraticCurveTo(-.28,-.22,-.17,-.12);g.closePath();g.fill();
  }else if(a===4){ /* épines sur le dos */
    body(1,.55);for(let i=0;i<6;i++){const t=-2.95+i*.33,c=Math.cos(t),s=Math.sin(t),x=c*.2,y=-.29+s*.25,l=.17+(i%2)*.05,k=t-.35-w;g.beginPath();g.moveTo(x-s*.06,y+c*.06);g.lineTo(x+Math.cos(k)*l,y+Math.sin(k)*l);g.lineTo(x+s*.06,y-c*.06);g.closePath();g.fill()}
  }else if(a===5){ /* chapeau de champignon */
    body(.86,.5);g.save();g.translate(0,-.42);g.rotate(-w*.5);P(-.4,.03,-.38,-.38,.0,-.4,.38,-.38,.4,.03,.2,.1,0,.05,-.2,.1,-.4,.03);g.restore();
  }else if(a===6){ /* fanal au bout d'une tige */
    body(1.06,.52);g.beginPath();g.moveTo(-.06,-.48);g.bezierCurveTo(-.08,-.8,.16-w,-.94,.36-w,-.78);g.lineTo(.35-w,-.755);g.bezierCurveTo(.16-w,-.88,-.01,-.76,.0,-.48);g.closePath();g.fill();disc(g,.36-w,-.72,.05);g.fill();
  }else{ /* voile en lambeaux */
    g.beginPath();g.moveTo(.02,-.6);g.bezierCurveTo(.26,-.6,.27,-.3,.23,.02);g.lineTo(.15,-.05);g.lineTo(.08,.1-w*.4);g.lineTo(-.01,-.02);g.lineTo(-.12-w,.12);g.lineTo(-.18,.0);g.lineTo(-.36-w*1.6,.08+w);g.bezierCurveTo(-.26,-.12,-.28,-.6,.02,-.6);g.closePath();g.fill();
  }
  g.restore();
  leg(.06,B.p,false);
}
/* yeux, attache de la traînée, sommet de la tête, fanal */
function face(f){const B=bones(f);return{l:at(B,.045,-.345),r:at(B,.165,-.34),n:at(B,-.17,-.27),t:at(B,0,-.6),b:at(B,.36-B.wag,-.72),a:B.lean,s:f===14?.35:1}}
/* deux yeux en amande, plus vifs au centre */
function eyes(g,F,x,y,s,c,wide){
  for(const [e,k] of[[F.l,1],[F.r,-1]]){const u=x+e[0]*s,v=y+e[1]*s;g.fillStyle=c;g.beginPath();g.ellipse(u,v,.036*s,.056*s*wide*F.s,F.a+k*.22,0,TAU);g.fill();g.fillStyle='#fffdf4';g.beginPath();g.ellipse(u+.004*s,v,.017*s,.031*s*wide*F.s,F.a+k*.22,0,TAU);g.fill()}
}
const SZ=1.3; /* taille du dessin par rapport au gabarit de calcul */
const pics={};
function sprite(a,f,rim,ink){
  const id=a*100+f+rim+(ink||'');if(pics[id])return pics[id];
  if(Object.keys(pics).length>420)for(const i in pics)delete pics[i];
  const c=mkc(K*1.9,K*1.9),g=c.getContext('2d');g.setTransform(K*SZ,0,0,K*SZ,K*.95,K*1.6);
  g.save();g.translate(.02,-.016);g.fillStyle=rim;figure(g,a,f);g.restore();
  g.fillStyle=ink||INK;figure(g,a,f);return pics[id]=c;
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
  for(let m=Math.max(250,Math.ceil((x0-1)/250)*250);m<x1+1;m+=250)sign(W,m,nf(m)+' m',mix(edge,'#ffffff',.2),.8);
  if(best>30&&best>x0-1&&best<x1+1)sign(W,best,solo(modeOf(S))?'Fantôme':'Record','#ffb86b',1);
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
/* repère de distance : un mât très fin et son fanion, sans masse sombre ; au-dessus d'un vide, le mât monte des profondeurs */
function sign(W,x,t,c,a){
  let y=top(W,x-.1,x+.1);const pit=y===PIT;if(pit){y=top(W,x-12,x);if(y===PIT)return}
  const px=X(x),py=Y(y),q=Math.max(.27*k,10.5*DPR),h=py-2.15*k;
  cx.font=`500 ${q.toFixed(1)}px ${FONT}`;const w=cx.measureText(t).width+q*1.15,e=q*1.5,wv=u=>Math.sin(clock*2.4-u*2.6+x)*q*.09*u; /* le fanion ondule vers sa pointe */
  cx.strokeStyle=al(c,a*.62);cx.lineWidth=Math.max(1,.022*k);cx.beginPath();cx.moveTo(px,pit?cv.height:py);cx.lineTo(px,h-q*.12);cx.stroke();
  cx.beginPath();cx.moveTo(px,h);for(let i=1;i<=8;i++)cx.lineTo(px+w*i/8,h+wv(i/8));cx.lineTo(px+w-q*.32,h+e/2+wv(.95));for(let i=8;i>=0;i--)cx.lineTo(px+w*i/8,h+e+wv(i/8));cx.closePath();
  cx.fillStyle=al(c,a*.2);cx.fill();cx.strokeStyle=al(c,a*.34);cx.lineWidth=Math.max(.8,.014*k);cx.stroke();
  cx.fillStyle=al(c,a*.95);cx.textAlign='left';cx.textBaseline='middle';cx.fillText(t,px+q*.38,h+e*.53+wv(.4));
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
    else if(n==='gone'){puff(x,y+.5,18,['#ffffff','#93a9bd'],3.5,1);news.push({l:0,t:'Votre fantôme s’arrête ici'})}
    else if(n==='beat'){news.push({l:0,t:'Fantôme dépassé !'});for(let i=0;i<3;i++)puff(x+i-1,y+1,12,['#ffffff',me,'#c8d6e2'],5,2)}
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
let pref={son:1,mus:1,ls:0,a:0,w:1,et:0,ok:[0,1],j:{}}; /* a : créature, g : fantômes du duel, w : lueur, et : braises, ok : lueurs acquises, lau : feu sacré gagné, j : records du jour, mo : versions de la musique écartées */
try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
const today=()=>{const d=day();if(pref.j.day!==d)pref.j={day:d};return pref.j};

/* meilleure course à battre, avec ses appuis : celle du jour, ou celle du parcours fixe du duel ; à part sans pieux */
const store=o=>o&&o.mode==='inconnu'?pref.q||(pref.q={}):o&&o.mode==='duel'&&o.par!=='jour'?pref.g||(pref.g={}):today(); /* pref.q : vers l'inconnu */
const slot=(d,o)=>d+(o&&o.mode==='inconnu'&&o.inc==='fixe'?'-h':'')+(spiky(o)?'':'-s');
const best1=(d,o)=>{const m=o&&o.mode||'jour';return m==='jour'||solo(m)?store(o)[slot(d,o)]||null:null};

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
const noiseB=()=>{if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nbuf};
/* souffle filtré : vent, poussière, vapeur */
function hiss(f0,f1,t,v,at,q){
  const T=ac.currentTime+(at||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseB();s.loop=true;b.type='bandpass';b.Q.value=q||1;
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
    case 'beat':[330,440,554].forEach((f,i)=>tone('triangle',f,f,.6,.12,i*.12));break;
    case 'won':[220,277,330,440,554].forEach((f,i)=>tone('triangle',f,f,.9,.12,i*.16));break;
    case 'count':tone('sine',e[1],e[1]*.98,.16,.2);break;
    case 'storm':hiss(180,50,1.8,.6,.25,.6);tone('sine',60,28,1.5,.3,.25);break;
  }}catch(_){}
}
/* musique enregistrée (sons/cohue.mp3), fournie par Thierry. De LB à LE, elle forme une boucle parfaite de 72 s.
   Le jeu l'analyse une fois (listen : tempo, mesures, notes de chaque mesure), puis MUS enchaîne au hasard des versions
   fabriquées en direct : morceaux de l'original transformés et instruments de synthèse accordés sur ses propres notes. */
const SONG='sons/cohue.mp3',LB=33,LE=105,VOL=.3;
/* découpage trouvé par l'analyse ; pour l'imposer : {n: temps dans la boucle de 72 s, m: temps par mesure, ph: décalage de la première mesure en s} */
const GRID=null;
const song={st:0,raw:null,b:null,an:null,g:null}; /* st : 0 à charger, 1 en cours, 2 prête, -1 absente ; an : analyse en cours ; g : son résultat */
function songLoad(){
  if(song.st||!pref.mus)return;song.st=1;
  try{fetch(SONG).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{song.raw=b}).catch(()=>{song.st=-1})}catch(e){song.st=-1}
}
/* décodage, puis analyse par tranches de 5 ms pour ne pas gêner l'image ; vrai quand tout est prêt */
function songReady(){
  if(song.raw){const b=song.raw;song.raw=null;try{ac.decodeAudioData(b,d=>{if(d.duration<LE+.1){song.st=-1;return}song.b=d;song.st=2},()=>{song.st=-1})}catch(e){song.st=-1}}
  if(!song.b)return false;if(song.g)return true;
  if(!song.an)song.an=listen(song.b);
  const t=performance.now();
  try{for(;;){const r=song.an.next();if(r.done){song.g=r.value;break}if(performance.now()-t>5)return false}}
  catch(e){console.error(e);song.g={raw:1,n:128,m:4,ph:0,nb:32,bar:2.25,tun:1}} /* analyse impossible : l'original seul */
  song.an=null;return true;
}
function* listen(B){
  const sr=B.sampleRate,L=LE-LB,F=L*100,tot=Math.floor(L*sr),o=Math.round(LB*sr),A=B.getChannelData(0),C=B.getChannelData(B.numberOfChannels>1?1:0);
  const q=Math.max(1,Math.round(sr/5500)),n=Math.floor(tot/q),x=new Float32Array(n),Hi=new Float64Array(F),Lo=new Float64Array(F),a=1-Math.exp(-942/sr);
  let p=0,l=0,s=0,k=0,j=0;
  /* énergie des aigus et des graves par centième de seconde ; copie allégée du son pour chercher les notes */
  for(let i=0;i<tot;i++){
    const v=(A[o+i]+C[o+i])*.5,f=i*F/tot|0;l+=a*(v-l);Hi[f]+=Math.abs(v-p);Lo[f]+=Math.abs(l);p=v;s+=v;
    if(++k===q){if(j<n)x[j++]=s/q;k=0;s=0}
    if((i&65535)===65535)yield;
  }
  /* attaques : hausses d'énergie */
  const flux=E=>{let m=0;for(const v of E)m+=v;m=m/F||1;const g=new Float32Array(F);for(let f=0;f<F;f++)g[f]=Math.max(0,Math.log(E[f]/m+.08)-Math.log(E[(f+F-1)%F]/m+.08));return g};
  const fh=flux(Hi),fl=flux(Lo),raw=f=>fh[(f+F)%F]+1.3*fl[(f+F)%F],O=new Float32Array(F);let av=0,en=0;
  for(let f=0;f<F;f++){O[f]=(raw(f-1)+2*raw(f)+raw(f+1))/4;av+=O[f]/F}
  for(let f=0;f<F;f++){O[f]-=av;en+=O[f]*O[f]}
  yield;
  /* tempo : la boucle contient un nombre entier de temps et de mesures, on garde celui où les attaques se répètent le mieux */
  const mem={},cor=r=>{r%=F;if(mem[r]===undefined){let s=0;for(let f=0;f<F;f++)s+=O[f]*O[(f+r)%F];mem[r]=s/(en||1)}return mem[r]},R=r=>Math.max(cor(Math.floor(r)),cor(Math.ceil(r)));
  let G=GRID;
  if(!G){
    let top=-1e9;
    for(let N=80;N<=198;N++){
      for(const m of[4,3]){
        if(N%m)continue;const w=F/N,z=Math.log2(N*60/L/105),v=(.6*R(w)+.8*R(2*w)+R(m*w)+.8*R(4*m*w)+.3*R(w/2))*(m===4?1:.85)-.18*z*z;
        if(v>top){top=v;G={n:N,m}}
      }
      yield;
    }
    /* premier temps, puis première mesure (là où les graves attaquent) */
    const w=F/G.n;let bp=0,bv=-1e9,bj=0;
    for(let f=0;f<w;f++){let v=0;for(let i=0;i<G.n;i++)v+=O[Math.round(f+i*w)%F];if(v>bv){bv=v;bp=f}}
    bv=-1;for(let i=0;i<G.m;i++){let v=0;for(let z=i;z<G.n;z+=G.m){const f=Math.round(bp+z*w);v+=Math.max(fl[(f+F-1)%F],fl[f%F],fl[(f+1)%F])}if(v>bv){bv=v;bj=i}}
    G.ph=Math.max(0,(bp+bj*w)/100-.012);
  }
  const nb=G.n/G.m,bar=L/nb,sx=sr/q,W=8,w=Math.floor(bar/W*sx);
  /* force d'une fréquence sur un huitième de mesure (Goertzel) */
  const pw=(f,b,i)=>{const c=2*Math.cos(TAU*f/sx);let z=Math.floor(((G.ph+b*bar)%L)*sx)+i*w,s1=0,s2=0;z%=n;for(let i=0;i<w;i++){const s=x[z]+c*s1-s2;s2=s1;s1=s;if(++z>=n)z=0}return Math.max(0,s1*s1+s2*s2-c*s1*s2)/(w*w)};
  /* accord de l'enregistrement, à 20 centièmes de ton près */
  let tun=1,tv=-1;
  for(const c of[0,-20,20,-40,40]){const t=Math.pow(2,c/1200);let v=0;for(let i=0;i<24;i++)for(let m=45;m<77;m++)v+=pw(440*Math.pow(2,(m-69)/12)*t,Math.floor(i*nb/24),i%W);if(v>tv*1.03){tv=v;tun=t}yield}
  /* notes de chaque mesure */
  const ch=[],lo=[],all=new Array(12).fill(0);for(let b=0;b<nb;b++){ch.push(new Array(12).fill(0));lo.push(new Array(12).fill(0))}
  for(let m=36;m<77;m++){
    const f=440*Math.pow(2,(m-69)/12)*tun;
    for(let b=0;b<nb;b++){let v=0;for(let i=0;i<W;i++)v+=pw(f,b,i);v=Math.sqrt(v/W);ch[b][m%12]+=v*(m<40?.6:1);all[m%12]+=v;if(m<53)lo[b][m%12]+=v;if((b&7)===7)yield}
    yield;
  }
  /* tonalité : profils de Krumhansl et Kessler */
  const PR=[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]],SC=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10]];
  let key=0,min=1,kv=-1e9;
  PR.forEach((P,i)=>{const a=P.reduce((s,v)=>s+v)/12,d=Math.sqrt(P.reduce((s,v)=>s+(v-a)*(v-a),0));for(let r=0;r<12;r++){let v=0;for(let c=0;c<12;c++)v+=all[(c+r)%12]*(P[c]-a)/d;if(v>kv){kv=v;key=r;min=i}}});
  const inS=c=>SC[min].includes((c-key+12)%12);
  /* trois notes par mesure, sans demi-ton entre elles, et une basse */
  const cd=ch.map((c,b)=>{
    const m=Math.max(...c)||1,ml=Math.max(...lo[b])||1,v=c.map((y,i)=>(y/m+.5*lo[b][i]/ml)*(inS(i)?1:.45)),o=[];
    for(const i of v.map((_,i)=>i).sort((a,b)=>v[b]-v[a]))if(o.length<3&&!o.some(y=>{const d=(i-y+12)%12;return d===1||d===11}))o.push(i);
    while(o.length<3)o.push(o[0]);return o;
  });
  const bs=lo.map(c=>{let k=0,v=-1;c.forEach((y,i)=>{y*=inS(i)?1:.5;if(y>v){v=y;k=i}});return k});
  return{n:G.n,m:G.m,ph:G.ph,nb,bar,tun,key,min,cd,bs};
}

/* ---------- versions de la musique ----------
   Une version V : rate (vitesse, la hauteur suit), len (mesures), trk(b) → morceaux de l'original [pas de départ, durée en pas, mesure source, pas source, volume, effet],
   lay(b,T,u) → instruments ajoutés à la mesure b (T : heure de départ, u : durée d'un pas, quatre pas par temps),
   hp (coupe les graves), sw (filtre qui s'ouvre, de … à …), wet / lw (réverbération de l'original / des instruments), ec (écho), out (sortie).
   Les réglages sont tirés au sort à chaque passage : une même version ne revient jamais tout à fait pareille. */
const MUS=(()=>{
  const DESC={origine:['Original','Le morceau tel quel'],abysses:['Abysses','Ralenti, étouffé, avec un battement de cœur'],tambours:['Tambours','Percussions de guerre, sans les graves'],
    galop:['Galop','Accéléré, porté par une basse au galop'],brume:['Brume','À rebours, avec un chœur et des cloches'],eclats:['Éclats','Haché, recomposé, en écho'],
    veillee:['Veillée','Cordes pincées et bourdon, le morceau au loin'],cortege:['Cortège','Chœur grave, glas et pas lourds'],
    meute:['La Meute','Poursuite : cordes frappées et cors'],steppe:['Steppe','Chevauchée à trois temps, vielle et tambour'],boreale:['Boréale','Lente et claire, kalimba et flûte'],
    forge:['Forge','Enclumes, basse lourde et chœur'],caravane:['Caravane','Flûte et darbouka, couleur d’Orient'],lieues:['Sept lieues','Danse boiteuse à sept temps'],
    neon:['Néon','Électronique, basse et arpèges en écho'],valse:['Valse des ombres','Boîte à musique inquiète']};
  let V=null,b=0,T=0,t0=0,bus=null,vol=null,ir=null,rv=null,ch=null,cur=null,bag=[],last='',pre=null;
  const ri=n=>Math.random()*n|0,pick=a=>a[ri(a.length)],luck=p=>Math.random()<p;
  const gain=v=>{const g=ac.createGain();g.gain.value=v;return g};

  /* --- instruments, tous reliés à ch.lay --- */
  const hz=m=>440*Math.pow(2,(m-69)/12)*(V.own||song.g).tun*V.rate,nt=(c,base)=>base+((c-base)%12+12)%12;
  /* note : a attaque, r relâchement (sinon son qui s'éteint), to / g glissement, dt désaccord, lp / l2 filtre, vib vibrato (centièmes de demi-ton) */
  function vo(y,f,t,d,v,o={}){
    const n=ac.createOscillator(),g=ac.createGain(),a=Math.min(o.a||.004,d*.6);let z=n;n.type=y;n.frequency.setValueAtTime(f,t);if(o.to)n.frequency.exponentialRampToValueAtTime(o.to,t+(o.g||d));if(o.dt)n.detune.value=o.dt;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(o.r)g.gain.setValueAtTime(v,t+Math.max(a,d-o.r));g.gain.exponentialRampToValueAtTime(.0006,t+d);
    if(o.lp){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(o.lp,t);if(o.l2)q.frequency.exponentialRampToValueAtTime(o.l2,t+d);n.connect(q);z=q}
    if(o.vib&&d>.3){const l=ac.createOscillator(),h=gain(0);l.frequency.value=5.2;h.gain.setValueAtTime(0,t+.15);h.gain.linearRampToValueAtTime(o.vib,t+.5);l.connect(h);h.connect(n.detune);l.start(t);l.stop(t+d+.03)}
    z.connect(g);g.connect(o.out||ch.lay);n.start(t);n.stop(t+d+.03);
  }
  function ns(y,f0,f1,t,d,v,q,a){
    const n=ac.createBufferSource(),z=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noiseB();n.loop=true;z.type=y;z.Q.value=q||.7;z.frequency.setValueAtTime(f0,t);z.frequency.exponentialRampToValueAtTime(f1,t+d);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(a||.003,d*.95));g.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(z);z.connect(g);g.connect(ch.lay);n.start(t,Math.random()*.5);n.stop(t+d+.03);
  }
  const drum=(t,v)=>{vo('sine',135,t,.34,v,{to:43,g:.11});ns('lowpass',1600,300,t,.04,v*.35)};
  const tom=(t,f,v)=>{vo('sine',f*1.7,t,.46,v,{to:f,g:.07});ns('bandpass',f*7,f*3,t,.07,v*.4,1)};
  const hat=(t,v)=>ns('highpass',7600,7000,t,.045,v),shake=(t,v)=>ns('bandpass',5400,4200,t,.08,v,1.2,.025);
  const heart=(t,v)=>{vo('sine',88,t,.2,v,{to:40});vo('sine',74,t+.24,.18,v*.6,{to:36});vo('triangle',150,t,.07,v*.25,{to:70})};
  const bell=(t,m,v)=>{const f=hz(m);vo('sine',f,t,2.6,v);vo('sine',f*2.76,t,1.1,v*.24);vo('sine',f*5.4,t,.35,v*.09)};
  const pluck=(t,m,v)=>{const f=hz(m);vo('triangle',f,t,.6,v,{lp:3200,l2:500});vo('sawtooth',f,t,.22,v*.22,{lp:2600,l2:400,dt:6})};
  const drone=(t,m,d,v)=>{const f=hz(m),o={a:d*.12,r:d*.2,lp:620};vo('sawtooth',f,t,d,v*.5,o);vo('sawtooth',f,t,d,v*.5,Object.assign({dt:11},o));vo('sine',f,t,d,v,{a:d*.12,r:d*.2})};
  /* chœur : dents de scie à travers deux résonances de voyelle */
  const choir=(t,ms,d,v)=>{for(const [f,q,g] of[[620,5,1],[1080,7,.55]]){const z=ac.createBiquadFilter(),e=gain(g);z.type='bandpass';z.frequency.value=f;z.Q.value=q;z.connect(e);e.connect(ch.lay);for(const m of ms)for(const dt of[-7,8])vo('sawtooth',hz(m),t,d,v,{a:d*.25,r:d*.3,dt,out:z})}};
  const boom=(t,v)=>{vo('sine',98,t,1.6,v,{to:29,g:.9});ns('lowpass',1100,80,t,1.2,v*.5)};
  const rise=(t,d,v)=>ns('bandpass',300,5200,t,d,v,1.2,d*.92);
  /* motif de cloches sur deux mesures : [mesure, pas, note de l'accord, octave] */
  const motif=(n,st)=>Array.from({length:n},()=>[ri(2),2*ri(st/2),ri(3),pick([0,0,12])]);
  const ding=(M,b,t,u,C,base,v)=>{for(const [k,s,n,o] of M)if(k===b%2)bell(t+s*u,nt(C[n],base)+o,v)};

  /* --- versions --- */
  const len=()=>pick([8,8,12])*(song.g.bar<1.7?2:1),start=()=>4*ri(Math.max(1,song.g.nb/4|0)),SB=s=>s<0?s:s%song.g.nb,OUT=()=>pick(['','vent','frein','vide','vent']);
  const PL={
    origine(first){
      const g=song.g;if(first){const m=Math.ceil((LB+g.ph)/g.bar);return{rate:1,len:m+g.nb,head:LB+g.ph-m*g.bar,trk:(b,st)=>[[0,st,SB(b-m),0,1]]}}
      const s=start();return{rate:1,len:len(),trk:(b,st)=>[[0,st,SB(s+b),0,1]]};
    },
    abysses(){
      const g=song.g,s=start(),M=motif(3,4*g.m),h=luck(.5);
      return{rate:pick([.8409,.7937]),len:len(),sw:[420,pick([1800,2800])],wet:.35,lw:.4,out:OUT(),trk:(b,st)=>b%8===7?[[0,st/2,SB(s+b),0,1.1]]:[[0,st,SB(s+b),0,1.1]],
        lay(b,t,u,st){const i=SB(s+b);drone(t,nt(g.bs[i],33),u*st*1.06,.15);heart(t,.6);if(h||b%2)heart(t+u*st/2,.45);if(b%4===0)boom(t,.45);if(b>1)ding(M,b,t,u,g.cd[i],69,.07)}};
    },
    tambours(){
      const g=song.g,s=start(),n=len(),lo=pick(['x..x..x.x..x..x.','x..x..x...x.x...','x.....x.x..x....']),hi=pick(['..o...o...o..oo.','....o..o....o.oo','..oo..o...oo..o.']),nu=n/2;
      return{rate:pick([1,1.0595]),len:n,hp:210,wet:.12,lw:.2,out:OUT(),trk:(b,st)=>b===nu||b===nu+1?[]:[[0,st,SB(s+b),0,.85]], /* au milieu, deux mesures de tambours seuls */
        lay(b,t,u,st){
          const i=SB(s+b),fill=b%4===3;if(b===0)boom(t,.4);
          for(let k=0;k<st;k++){const z=t+k*u;if(fill&&k>=st-4){tom(z,[165,138,110,82][k-st+4],.6);continue}if(lo[k]==='x')tom(z,62,k?.62:.85);if(hi[k]==='o')tom(z,[118,104,132][k%3],.4);if(k%2===0)shake(z,k%4?.05:.09)}
          drone(t,nt(g.bs[i],33),u*st,.09);
        }};
    },
    galop(){
      const g=song.g,s=start(),cut=luck(.7);
      return{rate:pick([1.1225,1.0905]),len:len(),hp:90,lw:.06,out:OUT(),
        trk(b,st){const i=SB(s+b);return cut&&b%4===3?[[0,st-4,i,0,1],[st-4,2,i,st-4,1],[st-2,1,i,st-4,1],[st-1,1,i,st-4,1]]:[[0,st,i,0,1]]},
        lay(b,t,u,st){
          const f=hz(nt(g.bs[SB(s+b)],33));
          for(let k=0;k<st;k++){const z=t+k*u,q=k%4;if(q===0)drum(z,b<2?.4:.7);if(q!==1&&b>1)vo('sawtooth',f*(q===3&&k%8===7?2:1),z,u*.95,q?.13:.19,{lp:950,l2:260});if(q===2)hat(z,.1);else if(b>3)hat(z,.035)}
          if(b%4===3)for(let k=st-4;k<st;k++)tom(t+k*u,96+12*(k%4),.35);
        }};
    },
    brume(){
      const g=song.g,s=start(),n=8,M=motif(5,4*g.m),rb=flip(s,n);
      return{rate:pick([1,.9439]),len:n,rb,rn:n,sw:[1500,4200],wet:.6,lw:.55,out:pick(['','vent']),trk:(b,st)=>[[0,st,b,0,.9,'rev']],
        lay(b,t,u,st){const i=SB(s+b),C=g.cd[i];choir(t,C.map(c=>nt(c,50)),u*st*1.08,.05);ding(M,b,t,u,C,72,.085);if(b>3)heart(t,.4)}};
    },
    eclats(){
      const g=song.g,s=start(),A=[0,1].map(()=>Array.from({length:g.m},(_,i)=>{const r=Math.random();return !i||r<.4?'=':r<.6?'0':r<.85?'x':'-'})),H=Array.from({length:4*g.m},()=>luck(.4)),k2=pick([6,10,7]);
      return{rate:pick([1,1.0595,.9439]),len:len(),ec:.3,wet:.1,lw:.12,out:OUT(),
        trk(b,st){
          const i=SB(s+b),P=[];if(b%4===3)return[[0,st,i,0,1]];
          A[b%2].forEach((c,j)=>{const a=j*4;if(c==='=')P.push([a,4,i,a,1]);else if(c==='0')P.push([a,4,i,0,1]);else if(c==='x')P.push([a,2,i,a,1],[a+2,2,i,a,.85])});return P;
        },
        lay(b,t,u,st){
          const i=SB(s+b);drum(t,.7);drum(t+k2*u,.5);ns('bandpass',1900,1100,t+u*st/2,.16,.3,.9);
          for(let k=0;k<st;k++)if(H[k])hat(t+k*u,k%4===2?.1:.05);
          if(b>1)[0,3,6].forEach((k,j)=>pluck(t+k*u,nt(g.cd[i][j],45),.14));
        }};
    },
    veillee(){
      const g=song.g,s=start(),R=pick([[0,1,2,1],[0,2,1,2],[2,1,0,1]]),oc=pick([57,60]),sil=ri(4)*2+1;
      return{rate:pick([1,.9439]),len:len(),sw:[380,3600],wet:.45,lw:.4,out:pick(['','vent','vide']),trk:(b,st)=>b<4?[]:[[0,st,SB(s+b),0,.7]],
        lay(b,t,u,st){
          const i=SB(s+b),C=g.cd[i].map(c=>nt(c,oc)).sort((x,y)=>x-y);drone(t,nt(g.bs[i],36),u*st*1.06,.12);
          for(let k=0;k<st;k+=2)if(b%2===0||k!==sil*2%st)pluck(t+k*u,C[R[(k/2)%4]]+(b%4===3&&k>=st/2?12:0),k?.13:.18);
          if(b>3)heart(t,.4);if(b%4===0)bell(t,nt(g.bs[i],69),.09);
        }};
    },
    cortege(){
      const g=song.g,s=start(),n=len();
      return{rate:.9439,len:n,hp:130,wet:.25,lw:.4,out:OUT(),trk:(b,st)=>b<2?[]:[[0,st,SB(s+b),0,.8]],
        lay(b,t,u,st){
          const i=SB(s+b),C=g.cd[i];if(b===0)boom(t,.5);tom(t,58,.8);tom(t+u*st/2,58,.6);tom(t+u*(st/2+3),76,.3);
          if(b%4===3)for(let k=st-4;k<st;k++)tom(t+k*u,76,.2+.1*(k-st+4));
          choir(t,[nt(g.bs[i],38),...C.map(c=>nt(c,50))],u*st*1.08,.05);if(b%2===0)bell(t,nt(g.bs[i],57),.13);
        }};
    }
  };

  /* --- compositions originales : rien ne vient du morceau, sinon une tonalité voisine pour que l'enchaînement coule ---
     piece() tire une suite d'accords, un tempo et une mélodie de huit mesures (a a' b a'') ; arc : intensité de chaque section de
     huit mesures (0 mise en place, 1 thème, 2 plein jeu). Champs propres à ces versions : own (mesure, durée, accord), lv (volume), le (écho). */
  const SCALE={eol:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],phr:[0,1,3,5,7,8,10],hij:[0,1,4,5,7,8,10],har:[0,2,3,5,7,8,11]};
  /* rythmes d'une mesure, selon son nombre de pas : [pas, durée] */
  const CELL={
    16:[[[0,6],[6,2],[8,8]],[[0,4],[4,4],[8,8]],[[0,8],[8,4],[12,4]],[[0,6],[6,6],[12,4]],[[0,3],[3,3],[6,10]],[[0,4],[4,2],[6,2],[8,8]]],
    12:[[[0,8],[8,4]],[[0,4],[4,4],[8,4]],[[0,6],[6,2],[8,4]],[[0,4],[4,8]]],
    14:[[[0,4],[4,4],[8,6]],[[0,8],[8,6]],[[0,4],[4,2],[6,2],[8,6]],[[0,6],[6,2],[8,4],[12,2]]]};
  function piece(o){
    const g=song.g&&!song.g.raw?song.g:null,S=SCALE[o.mode],m=o.m||4,st=4*m,p=pick(o.prog),arc=pick(o.arc||[[0,1,2],[0,1,2],[1,2,0,2],[0,1,1,2]]);
    const root=((g?g.key+(g.min?0:9):ri(12))+pick([0,0,5,7]))%12,bpm=o.bpm[0]+Math.random()*(o.bpm[1]-o.bpm[0]);
    const sem=d=>S[(d%7+7)%7]+12*Math.floor(d/7),q=b=>p[b%p.length];
    /* note de l'accord q la plus proche du degré d */
    const near=(d,q)=>{for(const i of[0,-1,1,-2,2])if([0,2,4].includes(((d+i-q)%7+7)%7))return d+i;return d};
    const R=CELL[st],A=[pick(R),pick(R)],B=[pick(R),pick(R)],mv=()=>Array.from({length:12},()=>pick([-2,-1,-1,1,1,2,0])),ca=mv(),cb=mv(),d0=pick([2,4,4,7]),N=[];
    for(let b=0,d=0,j=0;b<8;b++){
      const h=b>>1,odd=b&1,k=h===2?cb:ca;if(!odd){d=h===2?d0+2:d0;j=0}
      N.push((odd&&h&1?[[0,st*.75]]:(h===2?B:A)[odd]).map(([s,l],i)=>{if(i||odd)d+=k[j++%12];if(d<0)d=-d;if(d>9)d=18-d;if(!i||l>=4)d=near(d,q(b));return[s,l,d]}));
    }
    return{N,lv:b=>arc[b>>3],at:(d,base)=>nt(root,base)+sem(d),bs:b=>root+sem(q(b)),ch:b=>[0,2,4].map(i=>root+sem(q(b)+i)),
      v:x=>Object.assign({rate:1,len:8*arc.length,own:{m,bar:m*60/bpm,tun:g?g.tun:1},trk:()=>[],lv:1.5,lw:.2,out:pick(['','vent','vent'])},x)};
  }
  /* la mélodie de la mesure b, jouée par l'instrument f */
  const sing=(c,b,t,u,f,base,v)=>{for(const [s,l,d] of c.N[b%8])f(t+s*u,c.at(d,base),l*u*.96,v)};
  const hits=(s,t,u,f)=>{for(let k=0;k<s.length;k++)if(s[k]!=='.')f(t+k*u,s[k],k)};
  const roll=(t,u,st,v)=>{for(let k=0;k<4;k++)tom(t+(st-4+k)*u,[150,126,104,82][k],v*(.7+.1*k))};
  const flute=(t,m,d,v)=>{const f=hz(m);vo('sine',f,t,d,v,{a:.05,r:Math.min(.12,d*.35),vib:14});vo('triangle',f,t,d,v*.35,{a:.07,r:Math.min(.1,d*.35),lp:1900});ns('bandpass',f*2,f*2,t,Math.min(d,.25),v*.14,2,.03)};
  const vielle=(t,m,d,v)=>{const f=hz(m),r=Math.min(.1,d*.3);vo('sawtooth',f,t,d,v*.6,{a:.06,r,lp:1800,vib:16});vo('sawtooth',f,t,d,v*.4,{a:.08,r,lp:1200,dt:9})};
  const horn=(t,m,d,v)=>{const f=hz(m),r=Math.min(.12,d*.3);for(const dt of[-6,7])vo('sawtooth',f,t,d,v*.5,{a:.05,r,dt,lp:430,l2:1500});vo('sine',f,t,d,v*.6,{a:.05,r})};
  const lead=(t,m,d,v)=>{const f=hz(m),r=Math.min(.08,d*.3);vo('square',f,t,d,v*.4,{a:.015,r,lp:2300,l2:900,vib:12});vo('sawtooth',f,t,d,v*.5,{a:.015,r,lp:2600,l2:900,dt:10})};
  const strings=(t,ms,d,v)=>{for(const m of ms)for(const dt of[-9,8])vo('sawtooth',hz(m),t,d,v,{a:d*.2,r:d*.25,lp:1500,dt})};
  const stac=(t,m,v)=>{const f=hz(m);vo('sawtooth',f,t,.17,v,{lp:1900,l2:300});vo('triangle',f,t,.2,v*.6)};
  const kal=(t,m,v)=>{const f=hz(m);vo('sine',f,t,1.2,v);vo('sine',f*5.4,t,.1,v*.25);vo('triangle',f,t,.25,v*.3)};
  const sub=(t,m,d,v)=>{const f=hz(m);vo('sine',f,t,d,v,{r:d*.3});vo('sawtooth',f,t,d,v*.6,{lp:900,l2:220})};
  const snare=(t,v)=>{ns('bandpass',1900,1100,t,.17,v,.8);vo('triangle',210,t,.1,v*.5,{to:120})};
  const clap=(t,v)=>{for(let i=0;i<3;i++)ns('bandpass',1500,1250,t+i*.012,i<2?.02:.12,v,1.1)};
  const anvil=(t,v)=>{for(const r of[1,1.51,2.37,3.08])vo('triangle',640*r,t,.7/r,v*.4/r);ns('highpass',5000,4600,t,.03,v*.5)};
  const dum=(t,v)=>vo('sine',128,t,.32,v,{to:66,g:.06}),tek=(t,v)=>{ns('bandpass',3300,2600,t,.05,v,1.6);vo('triangle',430,t,.05,v*.5,{to:320})};
  const OWN={
    meute(){
      const c=piece({mode:'eol',bpm:[126,138],prog:[[0,0,5,6],[0,5,2,6],[0,6,5,6],[0,0,3,5]]}),O=pick(['0000200010002010','0002000100020012','0020010200200102']),D=pick(['X..x..X...x.X...','X.....x.X..x..x.','X..X..x.X.x...x.']);
      return c.v({lay(b,t,u,st){
        const I=c.lv(b),k8=b%8,C=[c.bs(b),...c.ch(b).slice(1)];
        hits(O,t,u,(z,x,k)=>{if(I||k8>1||k%4===0)stac(z,nt(C[+x],+x?52:40),k%4?.12:.2)});
        if(k8===0)boom(t,.35);if(I||k8>3)hits(D,t,u,(z,x)=>tom(z,x==='X'?58:84,x==='X'?.7:.4));
        if(I)sing(c,b,t,u,horn,43,.17);
        if(I>1){for(let k=0;k<st;k+=4){drum(t+k*u,.45);hat(t+(k+2)*u,.07)}snare(t+4*u,.2);snare(t+12*u,.24);strings(t,C.map(x=>nt(x,55)),u*st,.024);sing(c,b,t,u,vielle,55,.09)}
        if(k8===7)roll(t,u,st,.6);
      }});
    },
    steppe(){
      const c=piece({mode:'dor',m:3,bpm:[148,164],prog:[[0,0,6,6,3,3,0,0],[0,3,0,6],[0,6,3,0]],arc:[[0,1,1,2,2],[1,2,0,1,2],[0,1,2,1,2]]}),D=pick(['X.xxx.xxx.xx','X.xxX.xxx.x.','X..xx.xxX.xx']);
      return c.v({lw:.25,lay(b,t,u,st){
        const I=c.lv(b),k8=b%8;if(b%2===0){drone(t,c.at(0,45),u*st*2.08,.08);drone(t,c.at(4,45),u*st*2.08,.04)}
        if(I||k8>1)hits(D,t,u,(z,x,k)=>x==='X'?tom(z,72,.65):tom(z,k%4===2?118:104,.24));
        if(!I&&k8>3||I>1)[4,8].forEach(k=>clap(t+k*u,.13));
        if(I){sing(c,b,t,u,vielle,55,.17);pluck(t,nt(c.bs(b),45),.16);pluck(t+8*u,nt(c.ch(b)[2],45),.1)}
        if(I>1){sing(c,b,t,u,flute,67,.07);for(let k=0;k<st;k+=2)shake(t+k*u,k%4?.05:.09)}
        if(k8===7&&I)roll(t,u,st,.5);if(b===0)boom(t,.35);
      }});
    },
    boreale(){
      const c=piece({mode:'eol',bpm:[68,78],prog:[[0,5,2,6],[0,2,5,3],[5,6,0,0],[0,4,5,2]],arc:[[0,1],[1,2],[0,2]]}),Q=pick([[0,1,2,3,4,3,2,1],[0,2,3,4,5,4,3,2],[0,2,1,3,2,4,3,5]]),M=motif(3,16);
      return c.v({lw:.5,le:.3,lay(b,t,u,st){
        const I=c.lv(b),C=c.ch(b).map(x=>nt(x,57)).sort((x,y)=>x-y);
        strings(t,C.map(x=>x-12),u*st*1.1,.022);for(let k=0;k<8;k++)if(k===0||luck(.88))kal(t+2*k*u,C[Q[k]%3]+(Q[k]>2?12:0),k%4?.1:.14);
        if(I||b%8>3)sub(t,nt(c.bs(b),36),u*st*.95,.12);
        if(I)sing(c,b,t,u,flute,60,.15);if(I>1){heart(t,.35);tom(t+u*10,70,.3);ding(M,b,t,u,c.ch(b),72,.06)}
      }});
    },
    forge(){
      const c=piece({mode:'phr',bpm:[88,98],prog:[[0,0,1,0],[0,1,0,6],[0,0,1,6]]}),F=pick(['x..x..x...x.xx..','x.x...x.x..x..x.','x...x.xx..x.x...']),E=pick(['....x.......x..x','....x..x....x...','..x.x.......x.x.']);
      return c.v({lw:.22,lay(b,t,u,st){
        const I=c.lv(b),k8=b%8,n=nt(c.bs(b),36);if(k8===0)boom(t,.45);
        hits(E,t,u,z=>anvil(z,I?.2:.26));if(I||k8>1){drum(t,.8);drum(t+10*u,.55)}if(I||k8>3){snare(t+8*u,.32);tom(t+8*u,96,.4)}
        if(I||k8>3)hits(F,t,u,(z,_,k)=>sub(z,n+(k===12?12:0),u*1.7,.2));
        if(I)sing(c,b,t,u,horn,43,.19);
        if(I>1){choir(t,c.ch(b).map(x=>nt(x,52)),u*st*1.06,.04);for(let k=0;k<st;k+=2)hat(t+k*u,k%4?.08:.04)}
        if(k8===7)roll(t,u,st,.65);
      }});
    },
    caravane(){
      const c=piece({mode:'hij',bpm:[94,108],prog:[[0,0,1,0],[0,1,0,1],[0,3,1,0],[0,6,1,0]]}),D=pick(['D.T...T.D...T...','D..T..T.D.D.T...','D.TT..T.D..TT...']);
      /* les notes tenues sont attaquées par la note du dessus */
      const orn=(b,t,u,f,base,v)=>{for(const [s,l,d] of c.N[b%8]){const z=t+s*u;if(l>5){f(z,c.at(d+1,base),u*.9,v*.8);f(z+u,c.at(d,base),(l-1)*u*.96,v)}else f(z,c.at(d,base),l*u*.96,v)}};
      return c.v({lw:.28,le:.12,lay(b,t,u,st){
        const I=c.lv(b),k8=b%8;drone(t,c.at(0,45),u*st*1.06,.08);if(I>1)drone(t,c.at(4,45),u*st*1.06,.05);
        if(I||k8>1){hits(D,t,u,(z,x)=>x==='D'?dum(z,.75):tek(z,.3));for(let k=1;k<st;k+=2)if(luck(.3))tek(t+k*u,.1)}
        if(I||k8>3){const C=[c.bs(b),c.ch(b)[2]];[0,6,8,14].forEach((k,i)=>pluck(t+k*u,nt(C[i%2],45),i?.1:.15))}
        if(I)orn(b,t,u,flute,60,.17);if(I>1){orn(b,t,u,vielle,48,.09);for(let k=0;k<st;k+=2)shake(t+k*u,k%4?.09:.05);clap(t+4*u,.1);clap(t+12*u,.1)}
        if(b===0)boom(t,.3);if(k8===7&&I)[10,11,13,14,15].forEach(k=>tek(t+k*u,.22));
      }});
    },
    lieues(){
      const c=piece({mode:'dor',m:3.5,bpm:[132,146],prog:[[0,3,0,3],[0,6,3,0],[0,0,6,3],[0,2,3,0]],arc:[[0,1,2,2],[1,0,1,2],[0,1,1,2]]}),Q=pick([[0,1,2,1,0,1,2],[0,2,1,2,0,2,1],[2,1,0,1,2,0,1]]);
      return c.v({lw:.2,lay(b,t,u,st){
        const I=c.lv(b),k8=b%8,C=c.ch(b).map(x=>nt(x,52)).sort((x,y)=>x-y);
        for(let k=0;k<7;k++)pluck(t+2*k*u,C[Q[k]]+(k===4&&b%2?12:0),k%2?.1:.15);
        if(I||k8>3){tom(t,62,.7);tom(t+4*u,108,.3);tom(t+8*u,76,.5);tom(t+11*u,108,.35);sub(t,nt(c.bs(b),36),u*7,.15);sub(t+8*u,nt(c.bs(b),36),u*5,.13)}
        if(I)sing(c,b,t,u,I>1?vielle:flute,55,.17);
        if(I>1){sing(c,b,t,u,flute,67,.06);clap(t+4*u,.14);clap(t+11*u,.14);for(let k=0;k<st;k+=2)hat(t+k*u,k===8||!k?.09:.045)}
        if(k8===7&&I)roll(t,u,st,.5);if(b===0)boom(t,.3);
      }});
    },
    neon(){
      const c=piece({mode:'eol',bpm:[108,120],prog:[[0,5,2,6],[5,6,0,0],[0,2,6,3],[0,0,5,6]]}),Q=pick(['0123210121012321','0120120120120123','0321032103210321']);
      return c.v({lw:.22,le:.28,lay(b,t,u,st){
        const I=c.lv(b),k8=b%8,C=c.ch(b).map(x=>nt(x,57)).sort((x,y)=>x-y),n=nt(c.bs(b),33);C.push(C[0]+12);
        hits(Q,t,u,(z,x,k)=>vo('sawtooth',hz(C[+x]),z,u*1.5,k%4?.055:.08,{lp:600+(b+k/16)/8*(I>1?500:300),l2:400}));
        if(I||k8>1)for(let k=0;k<st;k+=2)sub(t+k*u,n+(k%4?12:0),u*1.7,k%4?.13:.18);
        if(I||k8>3)for(let k=0;k<st;k+=4){drum(t+k*u,.7);if(I)hat(t+(k+2)*u,.1)}
        if(I){snare(t+4*u,.24);snare(t+12*u,.26);sing(c,b,t,u,lead,55,.13)}
        if(I>1)strings(t,C.slice(0,3),u*st*1.05,.026);else if(!I)strings(t,C.slice(0,3),u*st*1.05,.018);
        if(k8===7){if(I)[13,14,15].forEach(k=>snare(t+k*u,.16));else rise(t,u*st,.14)}
      }});
    },
    valse(){
      const c=piece({mode:'har',m:3,bpm:[126,146],prog:[[0,3,4,0],[0,5,3,4],[0,0,3,3,4,4,0,0],[0,4,0,4]],arc:[[1,0,1,2],[0,1,2,2],[1,2,0,2]]}),box=(z,m,l,v)=>bell(z,m,v);
      return c.v({lw:.4,lay(b,t,u,st){
        const I=c.lv(b),C=c.ch(b).map(x=>nt(x,57));
        pluck(t,nt(c.bs(b),40),.2);for(const k of[4,8])for(const m of C)pluck(t+k*u,m,.06);
        shake(t,.07);shake(t+6*u,.035); /* tic-tac */
        if(I<2)sing(c,b,t,u,box,I?67:72,I?.12:.05);
        else{sing(c,b,t,u,vielle,55,.17);sing(c,b,t,u,box,67,.06);tom(t,60,.6);tom(t+8*u,92,.25);choir(t,C,u*st*1.08,.035)}
        if(I===1)strings(t,C,u*st*1.1,.016);if(b%8===0)boom(t,I>1?.4:.2);if(I<2&&b%4===2)heart(t,.3);
      }});
    }
  };
  Object.assign(PL,OWN);
  const own=k=>!!k&&k in OWN,has=k=>own(k)||!!song.g&&(!song.g.raw||k==='origine'); /* has : version jouable, le morceau étant chargé ou non */

  /* k mesures de l'original, lues à l'envers */
  function flip(s,k){
    const g=song.g,B=song.b,sr=B.sampleRate,n=Math.floor(k*g.bar*sr),l=Math.floor((LE-LB)*sr),o=Math.round((g.ph+s*g.bar)*sr),e=Math.round(LB*sr),r=ac.createBuffer(B.numberOfChannels,n,sr);
    for(let c=0;c<B.numberOfChannels;c++){const a=B.getChannelData(c),d=r.getChannelData(c);for(let i=0;i<n;i++)d[n-1-i]=a[e+(o+i)%l]}
    return r;
  }

  /* --- enchaînement --- */
  /* tirage sans remise parmi les versions gardées : toutes passent avant qu'une revienne */
  function draw(){
    const off=pref.mo||[],all=Object.keys(PL).filter(k=>!off.includes(k)&&has(k));if(!all.length)return has('origine')?'origine':'meute';
    bag=bag.filter(k=>all.includes(k));
    if(!bag.length){bag=all;for(let i=bag.length-1;i>0;i--){const j=ri(i+1);[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.length>1&&bag[0]===last)bag.push(bag.shift())}
    return bag.shift();
  }
  function next(){
    const first=!V,k=pre&&has(pre)?pre:draw();V=PL[k](first);V.n=DESC[k][0];V.hit=!first&&k!=='origine'&&luck(.6);last=k;b=0;
    if(cur)cur.nx=NaN;if(ch){const c=ch;ch=null;setTimeout(c.off,7000)} /* la queue de l'écho finit de sonner */
  }
  function open(){
    const N=ac.currentTime;
    if(!vol){
      vol=gain(VOL);vol.connect(ac.destination);
      const n=Math.floor(ac.sampleRate*2.4);ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<n;i++){y+=.35*(Math.random()*2-1-y);d[i]=y*Math.pow(1-i/n,2.6)}}
    }
    bus=ac.createGain();bus.gain.setValueAtTime(.0001,N);bus.gain.linearRampToValueAtTime(1,N+.25);bus.connect(vol);rv=ac.createConvolver();rv.buffer=ir;rv.connect(bus);
    T=N+.06;cur=null;ch=null;
  }
  /* filtres, réverbération et écho de la version en cours */
  function chain(){
    const g=V.own||song.g,d=g.bar/V.rate,inn=gain(1),lay=gain(V.lv||1),ends=[inn,lay];let z=inn;
    const fil=(y,f)=>{const q=ac.createBiquadFilter();q.type=y;q.frequency.value=f;z.connect(q);z=q;ends.push(q);return q},send=(from,v,to)=>{if(v){const q=gain(v);from.connect(q);q.connect(to);ends.push(q)}};
    if(V.hp)fil('highpass',V.hp);
    if(V.sw){const f=V.sw[0]*Math.pow(V.sw[1]/V.sw[0],b/V.len),q=fil('lowpass',f);q.frequency.setValueAtTime(f,T);q.frequency.exponentialRampToValueAtTime(V.sw[1],T+Math.max(.1,(V.len-b)*d))}
    z.connect(bus);lay.connect(bus);send(z,V.wet,rv);send(lay,V.lw,rv);
    if(V.ec||V.le){const dl=ac.createDelay(3),q=ac.createBiquadFilter(),fb=gain(.42);dl.delayTime.value=Math.min(2.9,3*d/(4*g.m));q.type='lowpass';q.frequency.value=2400;send(z,V.ec,dl);send(lay,V.le,dl);dl.connect(q);q.connect(fb);fb.connect(dl);q.connect(bus);ends.push(dl,q,fb)}
    ch={in:inn,lay,off(){for(const e of ends)try{e.disconnect()}catch(_){}}};
  }
  function cut(t){if(!cur)return;const c=cur;cur=null;try{c.e.gain.setValueAtTime(c.v,t);c.e.gain.linearRampToValueAtTime(0,t+.014);c.n.stop(t+.04)}catch(_){}}
  /* un morceau de l'original ; whole : mesure entière, laissée ouverte pour s'enchaîner sans raccord avec la suivante */
  function play(t,d,s,ss,v,x,whole){
    const g=song.g,L=LE-LB,su=g.bar/(4*g.m),n=ac.createBufferSource(),e=ac.createGain();let off;
    if(x==='rev'){n.buffer=V.rb;off=(V.rn-1-s)*g.bar+ss*su}
    else{const p=g.ph+s*g.bar+ss*su;n.buffer=song.b;n.loop=true;n.loopStart=LB;n.loopEnd=LE;off=LB+(s<0?p:p%L);if(off<0){t-=off/V.rate;off=0}}
    n.playbackRate.setValueAtTime(V.rate,t);if(x==='frein')n.playbackRate.linearRampToValueAtTime(V.rate*.12,t+d);
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.012);n.connect(e);e.connect(ch.in);n.start(t,off);
    if(whole)cur={n,e,v,nx:s<0?s+1:(s+1)%g.nb};
    else{const z=t+d;e.gain.setValueAtTime(v,z-.004);e.gain.linearRampToValueAtTime(0,z+.01);n.stop(z+.03)}
  }
  function bar(){
    const g=V.own||song.g,st=4*g.m,d=g.bar/V.rate,u=d/st,end=b===V.len-1;if(b===0&&V.head)T+=V.head/V.rate; /* l'original commence avant sa première mesure entière */
    let P=V.trk(b,st);
    if(end&&(V.out==='frein'||V.out==='vide')&&P.length===1&&P[0][1]===st){const [,,s,ss,v]=P[0],h=st/2;P=[[0,h,s,ss,v]];if(V.out==='frein')P.push([h,h,s,ss+h,v,'frein'])}
    if(!P.length||P[0][0]>0)cut(T);
    for(const [a,ln,s,ss,v,x] of P){
      const whole=ln===st&&!x;if(whole&&cur&&cur.nx===s&&cur.v===v){cur.nx=s<0?s+1:(s+1)%g.nb;continue}
      cut(T+a*u);play(T+a*u,ln*u,s,ss,v,x,whole);
    }
    if(V.lay)V.lay(b,T,u,st);if(b===0&&V.hit)boom(T,.4);if(end&&V.out==='vent')rise(T,d,.2);
    t0=T;T+=d;b++;
  }
  return{
    DESC,own,
    /* une version gardée est-elle jouable, même sans le morceau ? */
    can(){const off=pref.mo||[];return pre?has(pre):Object.keys(PL).some(k=>has(k)&&!off.includes(k))},
    /* à appeler à chaque image : prépare la musique un peu d'avance */
    run(){
      if(!bus)open();const N=ac.currentTime;if(T<N-.02){cut(N+.02);T=N+.06}
      for(let k=0;k<4&&T<N+.3;k++){if(!V||b>=V.len)next();if(!ch)chain();bar()}
    },
    /* arrêt en fondu, reprise au début de la mesure ; back : la prochaine lecture tire une autre version */
    shut(t,back){
      if(bus){
        const N=ac.currentTime,B=bus,R=rv,C=ch,g=B.gain;try{g.cancelScheduledValues(N);g.setValueAtTime(Math.max(.0001,g.value),N);g.linearRampToValueAtTime(.0001,N+t);if(cur)cur.n.stop(N+t+.05)}catch(_){}
        setTimeout(()=>{try{B.disconnect();R.disconnect()}catch(_){}if(C)C.off()},t*1000+150);
        b=Math.max(0,b-(N<t0?2:1));bus=rv=ch=cur=null;
      }
      if(back)V=null;
    },
    /* écoute d'une version précise, en boucle, depuis l'écran Musique ; null : fin de l'écoute */
    hear(k){this.shut(.12,true);pre=k||null},
    get pre(){return pre},get name(){return V?V.n:''}
  };
})();
const songStop=(t,back)=>MUS.shut(t,back);
/* prêt à jouer ? Sans le fichier du morceau, il reste les compositions ; à l'écoute, elles n'attendent pas l'analyse */
function songGo(){if(song.st<0)return MUS.can();songLoad();return songReady()||MUS.own(MUS.pre)}
/* musique de secours, si le fichier manque et que toutes les compositions sont écartées :bourdon, battement de cœur et cloches éparses, en mode phrygien, tirés de la graine du monde */
function music(S){
  if(!ac||ac.state!=='running')return;
  if(!pref.mus){songStop(.3);return}
  if(songGo()||MUS.can()){MUS.run();return}if(song.st>=0||!S||!S.st)return; /* les compositions jouent pendant que le morceau s'analyse */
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

/* La musique ne dépend pas de la course : elle dure tant que le jeu est à l'écran, menus compris.
   Le minuteur prend le relais quand plus aucune image n'est dessinée (écran de fin, préparation d'une partie). */
let amb=0;
function ambiance(){
  if(CT.view!=='game'||document.getElementById('app').dataset.g!=='cohue'){clearInterval(amb);amb=0;songStop(.4);return}
  if(document.hidden)return;if(!MUS.pre)music(CT.S);
}
const ambOn=()=>{if(!amb)amb=setInterval(ambiance,100)};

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
function drawRunner(r,st,f,look,rim,a,me,ink){
  const x=X(lerp(r.px,r.x,f)),y=Y(lerp(r.py,r.y,f)),p=pose(r,st),z=k/K,c=glowOf(look[1]),F=face(p),s=k*SZ,A=(a===undefined?1:a)*(r.iv>0&&r.su<=0&&(clock*14&1)?.55:1);
  if(me&&c){cx.save();cx.globalCompositeOperation='lighter';cx.globalAlpha=.5*A;cx.fillStyle=rgrad(cx,x,y-.7*k,1.7*k,/^#/.test(c)?al(c,.6):c.replace(')',' / .6)'),'rgba(0,0,0,0)');disc(cx,x,y-.7*k,1.7*k);cx.fill();cx.restore()}
  if(c)ribbon(x+F.n[0]*s,y+F.n[1]*s,r,c,me?1.35:.6,(me?.95:.5)*A);
  cx.globalAlpha=A;const q=sprite(look[0],p,rim,ink);cx.drawImage(q,x-.95*k,y-1.6*k+.04*k,q.width*z,q.height*z);
  const blink=(clock*.31+r.o*.7+(r.a||0)*.13)%1>.965?.12:1;eyes(cx,F,x,y,s,c||'#dfe6ee',blink);
  if(look[0]===6){const u=x+F.b[0]*s,v=y+F.b[1]*s;cx.save();cx.globalCompositeOperation='lighter';cx.fillStyle=rgrad(cx,u,v,.3*k,'rgba(255,240,205,.8)','rgba(255,200,120,.2)','rgba(255,190,110,0)');disc(cx,u,v,.3*k);cx.fill();cx.restore()}
  if(me&&look[1]===8){for(let i=0;i<5;i++){const t=(clock*1.6+i*.2)%1;cx.globalAlpha=(1-t)*.9*A;cx.fillStyle=i&1?'#ff8a3c':'#ffd34d';disc(cx,x+(F.t[0]+(i-2)*.05)*s-t*.35*k,y+F.t[1]*s-t*.4*k,.07*k*(1-t*.6));cx.fill()}}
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
/* Vers l'inconnu : plus près ; renvoie [échelle, place du joueur en mètres depuis la gauche] */
function near(L,w,H,v){const q=Math.min(w/Math.max(8.2,v*L.vue+3.1),H*(LS?.98/6.6:.72/6.3)),W=w/q;return[q,LS?W*.4:clamp(W*.36,2.9,4)]}
const sizeAt=(S,w,H)=>{const L=lv(S);return L.X?near(L,w,H,L.v)[0]:scale(w,H,6)};
function draw(S,f){
  if(!cx)return;
  const st=S.st,me=st.me,W=world(S),L=land(S),v=vAt(W.L,st.cam),w=cv.width,H=cv.height,t=clock;
  const nr=W.L.X&&near(W.L,w,H,v);k=nr?nr[0]:scale(w,H,v);HX=nr?nr[1]:4;KH=Math.min(k,H*(LS?.053:.068));camX=st.cam-v*DT*(1-f)*(st.wait||paused?0:1);gy0=H*(LS?nr?.785:.72:.73);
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
  if(st.gh&&!st.gh.out)drawRunner(st.gh,st,f,[pref.a,6],'#ffffff',solo(modeOf(S))?.8:.45,false,'#93a9bd');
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
  if(solo(modeOf(S))){ /* écart avec la marque du fantôme */
    const e=d-st.gd;label('m',VW-B,38,17,'#fff','right');label(!st.gd?'0':e>0?'+'+nf(e):'−'+nf(-e),VW-B-18,38,32,!st.gd||e<=0?'#fff':'#ffb86b','right');label(!st.gd?'pas de fantôme':e>0?'sur le fantôme':'pour le battre',VW-B,60,14,'#b9c2ce','right',500);
    const q=WL&&WL.L;if(q&&q.X){ /* allure : la jauge se remplit jusqu'au maximum */
      const t=clamp((vAt(q,st.cam)-q.v)/(q.vm-q.v),0,1),W=74,x=(VW-B-W)*DPR,y=70*DPR;label(t<1?'allure':'allure maximale',VW-B-W-8,75.5,13,t<1?'#b9c2ce':'#ffb86b','right',500);
      cx.fillStyle='rgba(255,255,255,.2)';rr(cx,x,y,W*DPR,5*DPR,2.5*DPR);cx.fill();if(t>.02){cx.fillStyle=t<1?'#e8eef8':'#ffb86b';rr(cx,x,y,W*t*DPR,5*DPR,2.5*DPR);cx.fill()}
    }
  }else{label(`sur ${n}`,VW-B,38,15,'#b9c2ce','right',500);const wn=cx.measureText(`sur ${n}`).width/DPR;label(`${alive}`,VW-B-6-wn,38,32,'#fff','right');label('en course',VW-B,60,14,'#b9c2ce','right',500)}
  news.forEach((q,i)=>{cx.globalAlpha=clamp(Math.min(q.l*6,(2.2-q.l)*3),0,1);label(q.t,VW/2,(LS?78:96)+i*20,14,'#fff','center',500)});cx.globalAlpha=1;
  if(S.done)return;
  const mid=VH*.33;
  if(paused){
    cx.fillStyle='rgba(3,4,8,.58)';cx.fillRect(0,0,cv.width,cv.height);
    label(st.wait?'Prêt ?':'Pause',VW/2,mid,42,'#fff','center');
    if(st.wait)['Touchez : sauter','Gardez le doigt posé : sauter plus haut','Touchez encore en l’air : double saut'].forEach((t,i)=>label(t,VW/2,mid+34+i*23,15.5,'#cfd6e0','center',500));
    label(st.wait?'Touchez l’écran pour partir':'Touchez pour reprendre',VW/2,mid+(st.wait?122:36),16,'#ffb86b','center');
    if(!st.wait&&pref.mus&&MUS.name)label('Musique : '+MUS.name,VW/2,mid+64,14,'#b9c2ce','center',500);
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
  const box=document.getElementById('app'),w=box.clientWidth,h=box.clientHeight,on=!!(inGame()&&(pref.ls||w>h&&h<520)),rot=on&&h>w;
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
  if(p){ptr=null;CT.save()}
  else{if(MUS.pre)MUS.hear(null);audio();if(pref.ls)fsEnter();last=performance.now();acc=0;S.st.wait=0;if(S.st.mode==='play'){cd=CD;cdn=0}}
  CT.tools();
}
function frame(now){
  raf=0;const S=CT.S;if(!alive(S)){cur=null;return}
  raf=requestAnimationFrame(frame);
  const dt=Math.min(.06,Math.max(0,(now-last)/1000)),st=S.st;last=now;
  if(!paused&&(sheetOpen()||document.hidden))setPause(S,true);
  if(paused){
    if(MUS.pre){if(!sheetOpen())MUS.hear(null);else if(song.st<0&&!MUS.own(MUS.pre)){MUS.hear(null);again(jukebox)}else if(ac&&ac.state==='running'&&songGo())MUS.run()} /* écoute depuis l'écran Musique */
    else music(S);
    if(dirty){dirty=false;draw(S,1)}return;
  }
  if(++seen>40){slow=slow?slow*.98+dt*.02:dt;if(seen>140&&slow>.0222&&qual>.5){qual*=.78;seen=0;slow=0;spec.fit(S)}}
  clock+=dt;music(S);
  if(cd>0){
    const n=Math.ceil(cd/(CD/3));if(n!==cdn){cdn=n;sound('count',['count',n===1?784:523])}
    cd-=dt;stepFx(dt);draw(S,1);return;
  }
  if(st.mode==='play'){acc+=dt;while(acc>=DT&&st.mode==='play'){acc-=DT;tick(S,hold)}}
  else st.rest+=dt;
  let to=st.me.bu>0?st.me.by:st.me.gy;
  const nr=WL&&WL.L.X?WL.L.vue*vAt(WL.L,st.cam):0;
  if(nr&&st.me.bu<=0){ /* de près : la caméra monte un peu avec le saut, et ne devine que ce qui est déjà visible */
    const a=top(WL,st.me.x+1,st.me.x+nr);if(a!==PIT&&a<to)to=lerp(to,a,.6);if(st.me.y<to&&!st.me.out)to=Math.max(st.me.y,st.me.gy-5);else to=Math.max(to,Math.min(to+1.8,st.me.y-2.3));
  }else if(LS&&st.me.bu<=0&&WL){ /* peu de place sous le sol en paysage : la caméra anticipe les descentes et suit les chutes */
    const a=top(WL,st.me.x+1.5,st.me.x+5);if(a!==PIT&&a<to)to=lerp(to,a,.6);if(st.me.y<to&&!st.me.out)to=Math.max(st.me.y,st.me.gy-5);
  }
  camY+=(to-camY)*Math.min(1,dt*(LS||nr?6.5:4));
  events(S);subtitle(S);stepFx(dt);draw(S,st.mode==='play'?clamp(acc/DT,0,1):1);
  if(st.cam>60&&!S.hist.length)CT.pushHist([]); /* course entamée : l'accueil demande confirmation avant de l'abandonner */
  if(st.mode==='dead'&&st.rest>.9)CT.end(solo(modeOf(S))&&st.gd&&dist(st.me)>st.gd?'win':'lose');
  else if(st.mode==='won'&&st.rest>1.3)CT.end('win');
}

/* ---------- vestiaire ---------- */
function shot(a,w){
  const c=mkc(144,144),g=c.getContext('2d');g.fillStyle=vgrad(g,0,144,'#1c242c','#6d7f86');g.fillRect(0,0,144,144);
  const q=GLOW[w][2]==='*'?'#ff8ad0':GLOW[w][2],F=face(3);
  g.setTransform(118,0,0,118,74,132);if(q){g.fillStyle=rgrad(g,0,-.5,.7,al(q,.5),al(q,0));g.fillRect(-1,-1.4,2,1.6);const [x,y]=F.n;g.fillStyle=q;g.beginPath();g.moveTo(x+.06,y-.05);g.quadraticCurveTo(-.36,y-.1,-.6,y+.03);g.quadraticCurveTo(-.36,y+.04,x+.06,y+.05);g.closePath();g.fill()}
  g.save();g.translate(.016,-.012);g.fillStyle='#e9eef4';figure(g,a,3);g.restore();g.fillStyle=INK;figure(g,a,3);
  eyes(g,F,0,0,1,q||'#dfe6ee',1);if(a===6){g.fillStyle=rgrad(g,F.b[0],F.b[1],.2,'#fff0cd','rgba(255,200,120,.25)','rgba(255,190,110,0)');disc(g,F.b[0],F.b[1],.2);g.fill()}
  if(w===8)for(let i=0;i<5;i++){g.fillStyle=i&1?'#ff8a3c':'#ffd34d';disc(g,F.t[0]-.09+i*.045,F.t[1]-(i%3)*.05,.034);g.fill()}
  return c.toDataURL();
}
function wardrobe(){
  const has=i=>i===8?pref.lau:pref.ok.includes(i);
  CT.sheet(`<h3>Vestiaire</h3><p>Vous avez <b>${nf(pref.et)}</b> braise${pref.et>1?'s':''}. Elles se ramassent en courant.</p>
    <p class="lab">Créature</p><div class="coh-g">${FOLK.map((n,i)=>`<button data-act="g" data-x="pet-${i}" aria-pressed="${pref.a===i}"><img alt="" src="${shot(i,0)}"><span>${n}</span></button>`).join('')}</div>
    <p class="lab">Lueur</p><div class="coh-g">${GLOW.map((w,i)=>`<button data-act="g" data-x="wear-${i}" aria-pressed="${pref.w===i}" ${has(i)||w[1]>0&&pref.et>=w[1]?'':'disabled'}><img alt="" src="${shot(pref.a,i)}"><span>${w[0]}</span>${has(i)?'':`<small>${i===8?'1re place au monde du jour':nf(w[1])+' braises'}</small>`}</button>`).join('')}</div>
    <div class="acts"><button class="btn pri" data-act="close">Fermer</button></div>`,'pal-slate');
}
/* écran Musique : écouter chaque version, écarter celles qu'on n'aime pas */
function jukebox(){
  const off=pref.mo||[],D=MUS.DESC,g=song.g,N=['do','do dièse','ré','mi bémol','mi','fa','fa dièse','sol','la bémol','la','si bémol','si'];
  const row=k=>{const p=MUS.pre===k,o=off.includes(k);return `<div${o?' class="off"':''}><button data-act="g" data-x="ec-${k}" aria-pressed="${p}" aria-label="${p?'Arrêter':'Écouter'} ${D[k][0]}">${CT.ic(p?'coh-pause':'u-play')}</button><span><b>${D[k][0]}</b><small>${D[k][1]}</small></span><button class="coh-k" data-act="g" data-x="mo-${k}" aria-pressed="${!o}" aria-label="${D[k][0]} : ${o?'écartée':'gardée'}">${o?'Écartée':'Gardée'}</button></div>`};
  const list=(t,f)=>`<p class="lab">${t}</p><div class="coh-m">${Object.keys(D).filter(f).map(row).join('')}</div>`;
  CT.sheet(`<h3>Musique</h3><p>${song.st<0?'Le fichier du morceau est introuvable ou illisible : seules les compositions sont jouées.':'Les musiques s’enchaînent au hasard, dans les menus comme en course. Écoutez-les, écartez celles qui ne vous plaisent pas.'}</p>
    <button class="btn sec" data-act="g" data-x="mus-on">${pref.mus?'Couper la musique':'Activer la musique'}</button>
    ${song.st<0?'':list('Autour du morceau',k=>!MUS.own(k)&&(!g||!g.raw||k==='origine'))}
    ${list('Compositions',MUS.own)}
    ${g&&!g.raw?`<p class="lab">Repéré dans le morceau : ${Math.round(g.n*60/(LE-LB))} temps par minute, mesure à ${g.m} temps, ${N[g.key]} ${g.min?'mineur':'majeur'}.</p>`:''}
    <div class="acts"><button class="btn pri" data-act="close">Fermer</button></div>`,'pal-slate');
}
function again(f){const n=document.querySelector('#sheet .sheet'),y=n?n.scrollTop:0;(f||wardrobe)();const m=document.querySelector('#sheet .sheet');if(m){m.style.animation='none';m.scrollTop=y}}

/* ---------- jeu ---------- */
const ord=n=>n===1?'1re':n+'e';
const spec={
  name:'La Cohue',still:true,alias:'Courir dans la foule',fam:'arcade',ord:4,pal:'slate',noun:'partie',unit:' m',
  modes:MODES,noWin:o=>!o||o.mode!=='debout'&&!solo(o.mode),
  opts:[
    {k:'par',n:'Parcours du duel',v:[['fixe','Toujours le même'],['jour','Monde du jour']],if:o=>o.mode==='duel',main:1},
    {k:'inc',n:'Parcours vers l’inconnu',v:[['neuf','Toujours nouveau'],['fixe','Toujours le même']],if:o=>o.mode==='inconnu',main:1},
    {k:'pic',n:'Pieux et crochets',v:[['sans','Sans'],['avec','Avec']],main:1}
  ],
  label(d,o){
    const L=LV[d]||LV.moyen,m=o&&o.mode||'jour',b=L.rs?`${L.rs} second${L.rs>1?'s':''} souffle${L.rs>1?'s':''}`:'sans second souffle';
    const t=best1(d,o);
    if(m==='jour')return t?`${nf(t.d)} m aujourd’hui`:'pas encore courue aujourd’hui';
    if(solo(m))return t?`fantôme à ${nf(t.d)} m`:'pas encore de fantôme';
    return `${m==='debout'?30:10} coureurs, ${b}`;
  },
  labelName:'Course',retry:true,
  /* les records d'avant, courus avec pieux, gardent leur clé */
  recKey:(d,o)=>`cohue-${d}${o&&o.mode!=='jour'?'.'+o.mode:''}${o&&o.mode==='duel'&&o.par==='jour'?'j':''}${o&&o.mode==='inconnu'&&o.inc==='fixe'?'h':''}${spiky(o)?'':'-s'}`,
  recNote:(d,o)=>spiky(o)?' avec pieux':'',
  winTitle:S=>solo(modeOf(S))?'Fantôme battu':'Dernier debout',loseTitle:S=>!solo(modeOf(S))?'Fin de course':S.st.gd?'Le fantôme l’emporte':'Fantôme enregistré',
  rule:'Courez le plus loin possible au milieu de la foule. Touchez pour sauter, encore une fois en l’air pour le double saut.',
  rules:`<ul><li>Plus vous gardez le doigt posé, plus le saut est haut et long. Un second appui en l’air donne un double saut.</li><li>Un bloc ou un mur vous arrête : la foule avance, et vous êtes éliminé si le bord gauche vous rattrape. Tant que vous êtes à l’écran, vous revenez peu à peu à votre place.</li><li>Les pieux et les crochets, rougeoyants, vous ralentissent ; ils sont facultatifs, et chaque réglage a ses records. Une chute dans un gouffre élimine, sauf s’il reste un second souffle : trois en Facile, un en Moyen.</li><li>Les bouches de vapeur, bleutées, vous propulsent. Les braises achètent des lueurs au vestiaire, sans effet sur la course.</li></ul>
    <p><b>Les modes</b></p><ul>${MODES.map(m=>`<li><b>${m[1]}</b> : ${m[2]}</li>`).join('')}</ul>
    <p>Les autres coureurs sont joués par l’appareil : le jeu marche sans réseau. Au Monde du jour, ils font la même course toute la journée. La silhouette pâle est votre meilleure course du jour. Finir premier du monde du jour donne le feu sacré.</p>
    <p>Au Duel, vous courez seul avec votre fantôme, sur un parcours qui ne change jamais ou sur celui du jour. Il court juste devant vous. Le fanion « Fantôme » marque la distance à dépasser.</p>
    <p>Vers l’inconnu, la vue est plus rapprochée, les sauts portent un peu plus loin et les plateaux sont plus espacés. Plus l’allure monte, moins vous avez de temps pour voir venir la suite. Un vide court se passe d’un saut simple, un gouffre demande le double saut, et un double saut de trop peut vous faire dépasser le plateau suivant. L’allure monte régulièrement et atteint son maximum à 1 200 m. Sur un parcours toujours nouveau, le fantôme court jusqu’à la distance de votre meilleure course ; sur le parcours fixe, il refait votre course appui par appui. Il court juste derrière vous, pour ne rien dévoiler.</p>
    <p>Dans tous les modes, des plateaux courts apparaissent au hasard, un seul à la fois : posez-vous et repartez aussitôt, d’un saut bref, tenu ou double. Un appui juste avant de toucher le sol compte. Des braises en hauteur, au-dessus du vide, annoncent un double saut.</p>
    <p>La musique change en cours de route : versions du morceau et compositions s’enchaînent au hasard. Le bouton Musique permet de les écouter et d’en écarter.</p>
    <p>Au clavier : espace ou flèche haut pour sauter, P pour la pause.</p>
    <p>Le bouton Paysage passe en plein écran, téléphone couché. Sur iPhone, l’image pivote d’elle-même : tournez le téléphone vers la gauche. Pour ne plus voir les barres de Safari, ajoutez le site à l’écran d’accueil.</p>
    <p>Principe inspiré de « Run In Crowd », jeu iPhone d’Ursine Paw (2012). Dessins, personnages, sons et code originaux.</p>`,
  vignette:`<defs><linearGradient id="v-cohue-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0b1318"/><stop offset=".5" stop-color="#2a3d42"/><stop offset="1" stop-color="#93a89f"/></linearGradient><radialGradient id="v-cohue-l"><stop stop-color="#eef6ef" stop-opacity=".85"/><stop offset=".35" stop-color="#cfe0d6" stop-opacity=".3"/><stop offset="1" stop-color="#cfe0d6" stop-opacity="0"/></radialGradient><radialGradient id="v-cohue-e"><stop stop-color="#ff9a4a" stop-opacity=".75"/><stop offset="1" stop-color="#ff7a2c" stop-opacity="0"/></radialGradient></defs>
<rect width="96" height="96" fill="url(#v-cohue-s)"/><circle cx="62" cy="28" r="38" fill="url(#v-cohue-l)"/><circle cx="62" cy="28" r="17" fill="#dfeae2"/>
<g fill="none" stroke="#3d4f50" stroke-linecap="round"><path d="M14 78V40M14 54 5 42M14 50l9-12M14 42l-4-10M14 42l5-9M23 38l1-7" stroke-width="2.600"/><path d="M85 74V38M85 52l-8-9M85 48l8-10M85 40l-3-9M85 40l5-7" stroke-width="2.200"/></g>
<path d="M0 66q20-8 44-3t52-5v38H0z" fill="#5f7573" opacity=".65"/>
<path d="M0 78h58l3 6-1 12H0zM78 70h18v26H79l-2-9z" fill="#06090b"/><path d="M0 77.500h58M78 69.500h18" stroke="#b9cfc5" stroke-width="1.400"/>
<path d="M11.3 68.8L8.3 71.9L8.3 71.9L8.0 72.3L8.1 72.8L8.4 73.2L8.9 73.3L9.3 73.1L12.8 70.5L12.8 70.5L13.2 69.9L13.1 69.2L12.7 68.6L12.0 68.5L11.3 68.8zM8.9 71.7L4.8 71.7L4.8 71.7L4.4 71.7L4.2 72.0L4.2 72.4L4.4 72.7L4.7 72.8L8.7 73.3L8.7 73.3L9.2 73.2L9.6 72.8L9.6 72.3L9.3 71.9L8.9 71.7zM4.1 72.3L4.7 75.0L4.7 75.0L4.8 75.2L5.1 75.4L5.4 75.3L5.6 75.1L5.7 74.8L5.4 72.1L5.4 72.1L5.2 71.7L4.9 71.6L4.4 71.6L4.1 71.9L4.1 72.3zM9.0 69.4C5.2 64.1 8.9 54.8 16.4 56.0C23.9 57.2 24.2 67.2 19.2 71.1C16.8 72.7 10.8 71.8 9.0 69.4zM10.8 58.4Q5.7 53.7 8.7 46.7Q10.3 52.2 15.5 56.1zM17.9 56.5Q24.0 55.2 25.3 48.6Q27.4 56.6 21.2 60.6zM15.4 71.3L19.3 73.1L19.3 73.1L19.8 73.2L20.3 73.0L20.5 72.6L20.5 72.1L20.2 71.7L16.6 69.2L16.6 69.2L15.9 69.1L15.2 69.4L14.8 70.0L14.9 70.7L15.4 71.3zM19.2 73.0L22.4 75.5L22.4 75.5L22.7 75.7L23.1 75.6L23.3 75.3L23.4 75.0L23.2 74.7L20.3 71.8L20.3 71.8L19.8 71.6L19.3 71.7L19.0 72.1L19.0 72.6L19.2 73.0zM23.3 75.6L24.7 73.7L24.7 73.7L24.8 73.4L24.7 73.1L24.5 72.9L24.2 72.9L23.9 73.1L22.3 74.6L22.3 74.6L22.1 75.0L22.2 75.5L22.5 75.7L23.0 75.8L23.3 75.6zM32.4 69.8L36.1 72.1L36.1 72.1L36.6 72.3L37.1 72.2L37.4 71.8L37.4 71.3L37.1 70.9L33.8 67.9L33.8 67.9L33.1 67.7L32.5 67.9L32.0 68.5L32.0 69.2L32.4 69.8zM35.9 71.9L38.2 75.3L38.2 75.3L38.4 75.5L38.8 75.6L39.1 75.4L39.3 75.0L39.2 74.7L37.3 71.1L37.3 71.1L36.9 70.8L36.4 70.7L36.0 71.0L35.8 71.4L35.9 71.9zM39.1 75.6L40.9 74.1L40.9 74.1L41.1 73.9L41.1 73.6L40.9 73.3L40.7 73.2L40.4 73.3L38.3 74.4L38.3 74.4L38.0 74.7L38.0 75.2L38.2 75.5L38.6 75.7L39.1 75.6zM30.8 68.8C27.8 63.5 30.9 55.4 37.2 56.4C43.6 57.4 43.7 66.0 39.4 70.2C37.3 72.0 32.3 71.2 30.8 68.8zM25.0 57.8Q27.2 46.5 38.4 47.5Q49.5 49.6 48.5 61.1Q42.4 62.3 36.7 60.0Q30.6 60.6 25.0 57.8zM36.1 68.7L33.5 72.2L33.5 72.2L33.3 72.7L33.4 73.2L33.7 73.5L34.2 73.5L34.7 73.3L37.8 70.3L37.8 70.3L38.1 69.6L37.9 68.9L37.4 68.4L36.7 68.4L36.1 68.7zM33.6 72.1L30.5 74.7L30.5 74.7L30.3 75.0L30.3 75.4L30.5 75.7L30.8 75.8L31.2 75.7L34.6 73.4L34.6 73.4L34.8 73.0L34.8 72.5L34.5 72.1L34.0 71.9L33.6 72.1zM30.3 75.6L32.0 77.6L32.0 77.6L32.3 77.8L32.6 77.8L32.8 77.6L32.9 77.3L32.8 77.0L31.4 74.8L31.4 74.8L31.0 74.5L30.6 74.5L30.3 74.8L30.1 75.2L30.3 75.6z" fill="#07090b"/><ellipse cx="16.9" cy="62.0" rx="1.1" ry="1.7" fill="#cfe0d6"/><ellipse cx="20.4" cy="62.7" rx="1.1" ry="1.7" fill="#cfe0d6"/><ellipse cx="37.9" cy="60.9" rx="1.1" ry="1.7" fill="#cfe0d6"/><ellipse cx="41.4" cy="61.7" rx="1.1" ry="1.7" fill="#cfe0d6"/>
<circle cx="57" cy="21" r="24" fill="url(#v-cohue-e)" opacity=".55"/><path d="M55.1 26.3Q39.1 23.3 29.1 33.3 20.1 35.3 12.1 32.3 20.1 41.3 30.1 39.3 41.1 32.3 55.1 33.3z" fill="#ff8a3c"/>
<path d="M51.5 43.4L45.9 49.8L45.9 49.8L45.5 50.6L45.6 51.6L46.3 52.3L47.3 52.5L48.1 52.0L54.6 46.7L54.6 46.7L55.3 45.4L55.1 44.1L54.1 43.1L52.7 42.8L51.5 43.4zM46.6 49.4L39.2 51.9L39.2 51.9L38.6 52.3L38.4 53.0L38.5 53.6L39.1 54.0L39.8 54.1L47.5 52.4L47.5 52.4L48.3 51.9L48.6 51.0L48.3 50.0L47.6 49.4L46.6 49.4zM38.2 53.5L40.5 58.2L40.5 58.2L40.9 58.6L41.5 58.7L42.0 58.5L42.4 58.0L42.3 57.4L40.7 52.5L40.7 52.5L40.2 51.9L39.4 51.7L38.6 52.0L38.2 52.7L38.2 53.5zM47.0 44.5Q41.6 28.0 52.1 16.8Q55.9 8.2 41.9 1.3Q61.0 -1.5 62.2 7.5Q64.9 -0.7 53.7 -6.3Q71.6 -3.3 70.2 11.1Q76.7 29.8 65.3 48.2Q55.2 52.2 47.0 44.5zM58.1 48.1L65.1 52.8L65.1 52.8L66.0 53.1L66.9 52.9L67.5 52.1L67.6 51.2L67.0 50.3L60.9 44.6L60.9 44.6L59.6 44.1L58.2 44.5L57.4 45.6L57.3 47.0L58.1 48.1zM64.8 50.7L60.7 57.4L60.7 57.4L60.5 58.1L60.8 58.7L61.3 59.1L62.0 59.1L62.6 58.7L67.4 52.5L67.4 52.5L67.6 51.5L67.3 50.6L66.5 50.1L65.5 50.1L64.8 50.7zM61.3 59.3L66.1 60.1L66.1 60.1L66.7 60.1L67.2 59.7L67.3 59.1L67.1 58.6L66.6 58.3L62.0 56.7L62.0 56.7L61.1 56.8L60.5 57.3L60.3 58.1L60.6 58.9L61.3 59.3z" fill="#050608"/><ellipse cx="62.7" cy="26.6" rx="2.3" ry="3.6" fill="#ff9a4a"/><ellipse cx="68.6" cy="28.1" rx="2.3" ry="3.6" fill="#ff9a4a"/><ellipse cx="62.7" cy="26.6" rx="1.1" ry="2" fill="#fff6e0"/><ellipse cx="68.6" cy="28.1" rx="1.1" ry="2" fill="#fff6e0"/>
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
.coh-m{display:grid;gap:6px}
.coh-m>div{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:10px;padding:6px 10px 6px 6px;border-radius:14px;background:var(--surf)}
.coh-m button{min-height:44px;border-radius:12px;display:grid;place-items:center;background:var(--surf2);color:var(--acc-ink)}
.coh-m button:first-child[aria-pressed=true]{background:var(--acc);color:#fff}
.coh-m .coh-k{padding:0 12px;font-size:13.5px;font-weight:600}
.coh-m b{display:block;font-weight:600;line-height:1.25}
.coh-m small{display:block;font-size:13px;line-height:1.3;color:var(--muted)}
.coh-m .off span{opacity:.5}
.coh-m .off .coh-k{color:var(--muted)}
#coh-safe{position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:max(env(safe-area-inset-top,0px),var(--mt,0px)) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
.coh-ls #app.gm-cohue .game,.coh-ls #app.gm-cohue .shw{position:absolute;inset:0!important}
.coh-rot #app.gm-cohue .game,.coh-rot #app.gm-cohue .shw{inset:0 auto auto 0!important;width:var(--cw);height:var(--ch);transform-origin:0 0;transform:translateX(var(--ch)) rotate(90deg)}
.coh-ls #app.gm-cohue .stage{position:absolute;inset:0;display:block}
.coh-ls #app.gm-cohue .gbar{position:absolute;z-index:2;inset:6px calc(var(--cr) + 10px) auto calc(var(--cl) + 10px);padding:0;display:flex;justify-content:space-between;pointer-events:none}
.coh-ls #app.gm-cohue .gbar>div{display:none}
.coh-ls #app.gm-cohue .gbar button{pointer-events:auto;background:rgba(3,4,8,.42);border-radius:14px}
.coh-ls #app.gm-cohue .tools{position:absolute;z-index:2;inset:6px 0 auto;padding:0;pointer-events:none}
.coh-ls #app.gm-cohue .trow{display:flex;gap:8px;justify-content:center}
.coh-ls #app.gm-cohue .tbtn{pointer-events:auto;width:48px;height:44px;min-height:0;padding:0;flex:none}
.coh-ls #app.gm-cohue .tbtn span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.coh-ls #app.gm-cohue .trow.run .tbtn:not([data-x=pause]){display:none}
.coh-ls #app.gm-cohue .trow.run .tbtn{background:rgba(3,4,8,.42);border-color:transparent}
.coh-ls #app.gm-cohue .shw{align-items:center}
.coh-ls #app.gm-cohue .sheet{border-radius:20px;max-width:min(620px,calc(100% - var(--cl) - var(--cr) - 24px));max-height:calc(100% - 20px);padding:18px 20px}
.coh-ls #app.gm-cohue .coh-g{grid-template-columns:repeat(6,minmax(0,1fr))}`);
    /* la taille est relue sur la page elle-même, à chaque changement réel : pendant une rotation, l'iPhone annonce d'abord l'ancienne */
    new ResizeObserver(()=>{if(inGame()||LS)layout()}).observe(document.getElementById('app'));
    for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,fsChange);
    new MutationObserver(()=>{if(!inGame()&&LS){fsLeave();layout()}}).observe(document.getElementById('app'),{attributes:true,attributeFilter:['class']});
    /* iPhone : un double appui ou un appui long ne doit ouvrir ni la loupe ni le menu Copier ; le son se débloque au relâchement */
    ct.board.addEventListener('touchstart',e=>{if(inGame()&&!sheetOpen()&&e.cancelable)e.preventDefault()},{passive:false});
    ct.board.addEventListener('touchend',()=>{if(inGame())audio()});
    document.addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp')release(CT.S)});
    /* l'iPhone n'autorise le son qu'au moment d'un appui : la vignette et les boutons de la fiche en font partie */
    for(const n of['click','touchend'])document.addEventListener(n,e=>{const b=e.target.closest&&e.target.closest('[data-g=cohue]');if(b)songLoad();if(b||inGame())audio()},true);
    document.addEventListener('visibilitychange',()=>{if(ac&&!document.hidden&&inGame())ac.resume().catch(()=>{});if(!document.hidden)return;if(ac&&ac.state==='running')ac.suspend().catch(()=>{});if(MUS.pre){MUS.hear(null);if(sheetOpen()&&inGame())again(jukebox)}if(alive(CT.S)&&!paused)setPause(CT.S,true)});
  },
  gen:()=>({seed:1+(Math.random()*2147480000|0)}), /* « Rejouer » reprend le même parcours */
  init(p,d,o){const m=o&&o.mode||'jour',t=best1(d,o);const fx=m==='inconnu'&&o.inc==='fixe';return{st:fresh(d,m,t,m==='inconnu'?0:p&&p.seed,m==='duel'&&o.par==='jour',fx)}}, /* vers l'inconnu, même « Rejouer » change de parcours */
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
    const q=sizeAt(S,cv.width,cv.height);if(Math.abs(q-K)>.5){K=q;for(const i in pics)delete pics[i];masks={}}
    dirty=true;
  },
  resumed(S){
    if((modeOf(S)==='inconnu'&&S.st.ph!==3||S.st.pv&&S.st.pv<PV)&&!S.done)S.st=spec.init(S.p||{},S.diff,S.opt).st; /* course commencée avec d'autres sauts : son parcours n'existe plus */
    if(cur!==S.st){resetFx();cur=S.st;acc=0;WL=null;camY=S.st.me.gy;hold=false;best=bestOf(S)}
    paused=true;cd=0;ptr=null;dirty=true;
    songLoad();ambOn();layout();CT.tools();subtitle(S,true);kick();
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
    else if(x==='son'){pref.son=pref.son?0:1;savePref();audio();CT.tools()}
    else if(x==='mus'){setPause(S,true);jukebox()}
    else if(x==='mus-on'){pref.mus=pref.mus?0:1;savePref();if(!pref.mus)MUS.hear(null);audio();CT.tools();dirty=true;again(jukebox)}
    else if(/^ec-/.test(x)){const k=x.slice(3);if(!pref.mus){pref.mus=1;savePref();CT.tools()}audio();MUS.hear(MUS.pre===k?null:k);again(jukebox)}
    else if(/^mo-/.test(x)){const k=x.slice(3),o=pref.mo||[];pref.mo=o.includes(k)?o.filter(z=>z!==k):[...o,k];savePref();if(!MUS.pre&&pref.mo.includes(k)&&MUS.name===MUS.DESC[k][0])songStop(.2,true);again(jukebox)}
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
    if((m==='jour'||solo(m))&&(!st.day||st.day===day())){
      const j=store(S.opt),k=slot(S.diff,S.opt);if(d>0&&(!j[k]||d>j[k].d))j[k]=m==='inconnu'&&S.opt.inc!=='fixe'?{d}:{d,rec:st.rec.slice(0,6000),pv:st.pv};
      if(m==='jour'&&rank(st)===1&&d>=200)pref.lau=1;
    }
    savePref();
  },
  endText(S){
    const st=S.st,me=dist(st.me),n=rank(st),t=st.stars,e=` ${t} braise${t>1?'s':''} ramassée${t>1?'s':''}.`;
    if(solo(modeOf(S)))return (!st.gd?'Cette course devient votre fantôme : à vous de la battre.':me>st.gd?`Vous le dépassez de ${nf(me-st.gd)} m. Votre fantôme court maintenant ${nf(me)} m.`:me===st.gd?`Égalité parfaite avec le fantôme, à ${nf(st.gd)} m.`:`Il vous a manqué ${nf(st.gd-me)} m : le fantôme va jusqu’à ${nf(st.gd)} m.`)+e;
    const next=st.riv.filter(r=>r.out&&dist(r)<=me).sort((a,b)=>dist(b)-dist(a))[0],on=st.riv.filter(r=>!r.out).length;
    return `${ord(n)} place sur ${st.riv.length+1}.${on&&st.me.out?` ${on} coureur${on>1?'s couraient':' courait'} encore.`:''}${next?` Juste derrière vous : ${next.nm}, ${nf(dist(next))} m.`:''}${e}`;
  }
};
/* distance du fanion : record du jour au Monde du jour, rien sur un parcours inédit */
function bestOf(S){const m=modeOf(S);if(solo(m))return S.st.gd||0;const t=m==='jour'&&S.st.day===day()&&best1(S.diff,S.opt);return t?t.d:0}
(window.CTQ=window.CTQ||[]).push(['cohue',spec]);
})();
