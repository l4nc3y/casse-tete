/* Casse-tête : socle des jeux d'arcade courts (Fusion, La Tour, Survivant, Rebonds, Blocs à poser, Bulles, Ascension, Hélice, Orbite, Flipper).
   Il fournit une fois pour toutes : la toile plein cadre, la boucle à pas fixe, la pause, le compte à rebours, les sons de synthèse,
   les effets (éclats, anneaux, textes), le bandeau du score et le défi du jour. À charger après app.js et avant ces jeux.

   ARC('clé', def) enregistre le jeu. Repère : monde de 100 × H unités (150 par défaut), y vers le bas, centré dans la place disponible ;
   A.x0, A.y0, A.x1, A.y1 donnent la partie réellement visible, à peindre en entier. Le haut (y de 0 à 16) est réservé au score.

   def : name, alias, ord, pal, rule, rules, vignette, glyph, unit, levels, label, modes, opts, recKey, endText : voir le contrat d'app.js
     lv      : réglages par niveau, lus par A.lv(S)
     hz      : pas de calcul par seconde (120 par défaut)
     daily   : true pour ajouter le mode « Défi du jour » (même tirage pour tous toute la journée)
     calm    : true pour un jeu sans chrono : ni pause ni compte à rebours ; idle(S) → true quand rien ne bouge (l'image n'est pas redessinée)
     how     : lignes d'explication affichées avant de commencer ; hy : hauteur de ces lignes
     sc      : [haut, bas] couleurs du décor autour de la toile ; acc : couleur d'accent
     init(st,d,o)       complète l'état (JSON pur) ; st.s est la graine de A.rnd(st)
     enter(S)           remet à zéro ce qui n'est pas enregistré ; release(S) : doigt perdu (pause)
     step(S,dt)         un pas de calcul ; A.over(S) termine la partie ; after(S,dt) : pendant la courte fin
     draw(S,g)          dessine une image ; hud(S) → {big,small,score} à droite du score
     down/move/up(S,x,y,id)   gestes, en unités du monde ; key(S,touche,appui)
     tools(S), act(S,nom)     boutons en plus du son et de la pause
     setup(ct,A)              une fois, à l'enregistrement : utiliser l'argument A, la constante du fichier de jeu n'existe pas encore */
(()=>{
'use strict';
const TAU=Math.PI*2,FONT='Outfit,system-ui,sans-serif',CD=1.2;
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const DORD=['facile','moyen','difficile','expert'];
const sheetOpen=()=>!document.getElementById('sheet').hidden;

/* ---------- son, commun à tous ces jeux : un seul contexte audio ---------- */
const PREF='casse-tete.arcade';
let pref={son:1};try{Object.assign(pref,JSON.parse(localStorage.getItem(PREF)||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify(pref))}catch(e){}};
let ac=null,mast=null,nbuf=null,voices=0;
function audio(){
  if(!pref.son)return;
  try{
    if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mast=ac.createGain();mast.gain.value=.5;mast.connect(ac.destination)}
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }catch(e){ac=null}
}
const can=()=>pref.son&&ac&&ac.state==='running'&&voices<26;
function tone(type,f0,f1,t,v,at){
  if(!can())return;
  try{
    const T=ac.currentTime+(at||0),o=ac.createOscillator(),q=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,T);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),T+t);
    q.gain.setValueAtTime(v,T);q.gain.exponentialRampToValueAtTime(.0008,T+t);o.connect(q);q.connect(mast);voices++;o.onended=()=>{voices--};o.start(T);o.stop(T+t+.02);
  }catch(e){}
}
function hiss(f0,f1,t,v,at){
  if(!can())return;
  try{
    if(!nbuf){nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const T=ac.currentTime+(at||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),q=ac.createGain();s.buffer=nbuf;s.loop=true;b.type='bandpass';b.frequency.setValueAtTime(f0,T);b.frequency.exponentialRampToValueAtTime(Math.max(30,f1),T+t);
    q.gain.setValueAtTime(v,T);q.gain.exponentialRampToValueAtTime(.0008,T+t);s.connect(b);b.connect(q);q.connect(mast);voices++;s.onended=()=>{voices--};s.start(T,Math.random()*.5);s.stop(T+t+.02);
  }catch(e){}
}
const notes=(f,type,gap,t,v)=>f.forEach((x,i)=>tone(type,x,x,t,v,i*gap));

let common=false; /* styles et symboles posés une seule fois */
window.ARC=(key,def)=>{
  let CT,cv=null,g=null,K=4,OX=0,OY=0,raf=0,last=0,acc=0,cd=0,cdn=0,paused=true,dirty=true,quiet=false,cur=null,qual=1,slow=0,seen=0,shk=0,best=0;
  let parts=[],rings=[],floats=[],layers={},sprites={};
  const W=100,H=def.H||150,DT=1/(def.hz||120),LV=def.lv||{};
  const base=q=>q.setTransform(K,0,0,K,OX,OY);
  const A={W,H,TAU,RM,clamp,lerp,nf,tone,hiss,notes,x0:0,y0:0,x1:W,y1:H,clock:0,
    lv:S=>LV[S.diff]||LV.moyen,
    /* hasard reproductible, porté par l'état */
    rnd(st){st.s=(st.s*16807)%2147483647;return(st.s-1)/2147483646},
    int:(st,n)=>Math.min(n-1,A.rnd(st)*n|0),
    over(S){const st=S.st;if(!st.over){st.over='lose';st.rest=0}},
    save(){CT.save()},redraw(){dirty=true},tools(){CT.tools()},paused:()=>paused,best:()=>best,
    /* effets : éclats (o : g gravité, r taille, m durée), anneau, texte qui monte, secousse */
    burst(x,y,n,c,v,o){if(RM)n=Math.min(n,5);const q=o||{};for(let i=0;i<n&&parts.length<260;i++){const a=Math.random()*TAU,s=v*(.25+Math.random()*.75);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:q.g||0,l:0,m:(q.m||.5)*(.6+Math.random()*.6),r:(q.r||.7)*(.5+Math.random()*.7),c:c[i%c.length]})}},
    ring(x,y,r,c,m){if(rings.length<40)rings.push({x,y,r,c,l:0,m:m||.45})},
    float(x,y,t,c,z){if(floats.length<24)floats.push({x,y,t,c:c||'#fff',z:z||5,l:0})},
    shake(v){shk=Math.max(shk,v)},
    /* texte posé en pixels réels, dans le repère du monde ; edge : couleur du contour */
    text(t,x,y,z,c,al,w,edge){
      g.save();g.setTransform(1,0,0,1,0,0);g.font=`${w||600} ${(z*K).toFixed(1)}px ${FONT}`;g.textAlign=al||'left';g.textBaseline='alphabetic';const u=OX+x*K,v=OY+y*K;
      if(al==='center'&&z<8){const m=g.measureText(t).width,q=95*K;if(m>q){z*=q/m;g.font=`${w||600} ${(z*K).toFixed(1)}px ${FONT}`}} /* une ligne trop longue rétrécit */
      if(edge){g.lineWidth=z*K*.2;g.lineJoin='round';g.strokeStyle=edge;g.strokeText(t,u,v)}g.fillStyle=c;g.fillText(t,u,v);g.restore();
    },
    disc(x,y,r,q){q=q||g;q.beginPath();q.arc(x,y,Math.max(0,r),0,TAU)},
    rr(x,y,w,h,r,q){q=q||g;q.beginPath();q.roundRect(x,y,w,h,r)},
    lin(x0,y0,x1,y1,c,q){const d=(q||g).createLinearGradient(x0,y0,x1,y1);c.forEach((s,i)=>d.addColorStop(i/(c.length-1),s));return d},
    rad(x,y,r,c,q){const d=(q||g).createRadialGradient(x,y,0,x,y,r);c.forEach((s,i)=>d.addColorStop(i/(c.length-1),s));return d},
    /* fond fixe, dessiné une fois par taille d'écran */
    layer(id,fn){
      let c=layers[id];if(!c){if(Object.keys(layers).length>5)layers={};c=layers[id]=mkc(cv.width,cv.height);const q=c.getContext('2d');base(q);fn(q)}
      g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,0,0);g.restore();
    },
    /* image préparée de rayon r autour de (0,0), puis posée */
    spr(id,r,fn){let s=sprites[id];if(!s){const c=mkc(r*2*K,r*2*K),q=c.getContext('2d');q.setTransform(K,0,0,K,r*K,r*K);fn(q);s=sprites[id]={c,r}}return s},
    stamp(s,x,y,z,rot){z=z||1;if(rot){g.save();g.translate(x,y);g.rotate(rot);g.drawImage(s.c,-s.r*z,-s.r*z,s.c.width/K*z,s.c.height/K*z);g.restore()}else g.drawImage(s.c,x-s.r*z,y-s.r*z,s.c.width/K*z,s.c.height/K*z)}
  };
  const recKey=def.recKey||((d,o)=>`${key}-${d}${o&&o.mode==='jour'?'.j'+(o.day||today()):''}`);
  const alive=S=>S&&S.g===key&&CT.view==='game'&&!S.done&&S.st;
  function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  function reset(){parts=[];rings=[];floats=[];shk=0;acc=0;quiet=false}

  /* ---------- image ---------- */
  function draw(S){
    if(!g)return;const st=S.st;
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;base(g);
    if(shk>0&&!RM)g.translate((Math.random()-.5)*shk*2,(Math.random()-.5)*shk*2);
    try{def.draw(S,g)}catch(e){console.error(e)}
    base(g);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(const q of rings){const k=q.l/q.m;g.globalAlpha=(1-k)*.8;g.strokeStyle=q.c;g.lineWidth=1.6*(1-k)+.2;A.disc(q.x,q.y,q.r*(1-(1-k)*(1-k)));g.stroke()}
    for(const q of parts){g.globalAlpha=1-q.l/q.m;g.fillStyle=q.c;A.disc(q.x,q.y,q.r);g.fill()}
    for(const q of floats){g.globalAlpha=clamp((1-q.l)*2.5,0,1);A.text(q.t,clamp(q.x,8,W-8),q.y-q.l*9,q.z,q.c,'center',600,'rgba(0,0,0,.45)')}
    g.globalAlpha=1;
    /* score */
    const h=def.hud?def.hud(S):{},y=A.y0,ed='rgba(0,0,0,.35)',sc=h.score===undefined?nf(Math.floor(st.score))+(def.unit||''):h.score;
    A.text(sc,3.5,y+9.5,8.4,'#fff','left',600,ed);
    A.text(best?`Record ${nf(Math.max(best,Math.floor(st.score)))}${def.unit||''}`:'Premier essai',3.7,y+14.4,3.7,'rgba(255,255,255,.78)','left',500,ed);
    if(h.big!==undefined)A.text(h.big,96.5,y+9.5,7.2,h.col||'#fff','right',600,ed);
    if(h.small)A.text(h.small,96.3,y+14.4,3.7,'rgba(255,255,255,.78)','right',500,ed);
    if(S.done)return;
    const acc=def.acc||'#ffd27a';
    if(def.calm){if(st.wait&&def.how)def.how.forEach((t,i)=>A.text(t,50,(def.hy||78)+i*6.4,4.6,'#fff','center',500,'rgba(0,0,0,.5)'));return}
    if(paused){
      g.fillStyle='rgba(6,8,16,.6)';g.fillRect(A.x0,A.y0,A.x1-A.x0,A.y1-A.y0);
      A.text(st.wait?def.name:'Pause',50,54,10.5,'#fff','center');
      const l=st.wait?def.how||[]:[];l.forEach((t,i)=>A.text(t,50,65+i*6.4,4.4,'#dfe5f2','center',500));
      A.text(st.wait?'Touchez pour commencer':'Touchez pour reprendre',50,71+l.length*6.4,4.8,acc,'center');
    }else if(cd>0)A.text(String(Math.ceil(cd/(CD/3))),50,62,18,'#fff','center',600,ed);
  }
  function fx(dt){
    A.clock+=dt;
    for(const p of parts){p.l+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-1.8*dt;if(!p.g)p.vy*=1-1.8*dt}parts=parts.filter(p=>p.l<p.m);
    for(const p of rings)p.l+=dt;rings=rings.filter(p=>p.l<p.m);for(const p of floats)p.l+=dt;floats=floats.filter(p=>p.l<1);
    shk=Math.max(0,shk-dt*6);
  }

  /* ---------- boucle ---------- */
  function setPause(S,p){
    if(def.calm||paused===p)return;
    paused=p;dirty=true;cd=0;if(def.release)def.release(S);
    if(p)CT.save();else{audio();last=performance.now();acc=0;if(!S.st.wait&&!S.st.over&&def.cd!==0){cd=CD;cdn=0}S.st.wait=0}
    CT.tools();
  }
  function frame(now){
    raf=0;const S=CT.S;if(!alive(S)){cur=null;return}raf=requestAnimationFrame(frame);
    const dt=Math.min(.05,Math.max(0,(now-last)/1000)),st=S.st;last=now;
    if(sheetOpen()||document.hidden){if(!def.calm&&!paused)setPause(S,true);if(def.calm)return}
    if(paused){if(dirty){dirty=false;draw(S)}return}
    /* finesse réduite si l'appareil ne suit pas */
    if(++seen>40){slow=slow?slow*.98+dt*.02:dt;if(seen>150&&slow>.0225&&qual>.5){qual*=.8;seen=0;slow=0;spec.fit(S)}}
    if(cd>0){const n=Math.ceil(cd/(CD/3));if(n!==cdn){cdn=n;tone('sine',n===1?784:523,n===1?784:523,.1,.18)}cd-=dt;fx(dt);draw(S);return}
    if(def.idle&&!st.over&&!parts.length&&!rings.length&&!floats.length&&shk<=0&&def.idle(S)){
      if(quiet&&!dirty){acc=0;return}quiet=true;dirty=false;A.clock+=dt;draw(S);return;
    }
    quiet=false;dirty=false;
    if(!st.over){acc+=dt;for(let k=0;acc>=DT&&!st.over&&k<40;k++){acc-=DT;try{def.step(S,DT)}catch(e){console.error(e);A.over(S)}}}
    else{st.rest+=dt;if(def.after)def.after(S,dt)}
    fx(dt);draw(S);
    if(st.score>0&&!S.hist.length)CT.pushHist([]); /* partie entamée : confirmation demandée avant de l'abandonner */
    if(st.over&&st.rest>(def.rest||1.1))CT.end(st.over);
  }
  const pos=e=>{const r=cv.getBoundingClientRect();return[((e.clientX-r.left)/r.width*cv.width-OX)/K,((e.clientY-r.top)/r.height*cv.height-OY)/K]};
  function readBest(S){best=0;try{const d=JSON.parse(localStorage.getItem('casse-tete.v1')||'{}');best=d.hi&&d.hi[recKey(S.diff,S.opt)]||0}catch(e){}}

  const spec={
    name:def.name,alias:def.alias,fam:'arcade',ord:def.ord,pal:def.pal||'slate',noun:'partie',unit:def.unit,still:true,levels:def.levels,label:def.label,labelName:def.labelName,
    rule:def.rule,rules:def.rules,vignette:def.vignette,glyph:def.glyph,opts:def.opts,
    modes:def.modes||(def.daily?[['libre','Partie libre','Un tirage inédit à chaque partie.'],['jour','Défi du jour','Le même départ et la même graine de tirage toute la journée, d’autres à minuit. Le record est celui du jour.']]:undefined),
    noWin:()=>true,loseTitle:def.loseTitle||'Partie terminée',endText:def.endText,recKey,
    setup(ct){
      CT=ct;
      if(!common){
        common=true;
        ct.sprite(`<symbol id="arc-pause" viewBox="0 0 24 24"><path d="M8.500 5.500v13M15.500 5.500v13" stroke-width="3"/></symbol>
<symbol id="arc-son" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></symbol>
<symbol id="arc-muet" viewBox="0 0 24 24"><path d="M4 9.500v5h3.500l4.500 4v-13l-4.500 4z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/></symbol>`);
        ct.css('.arcade{display:block;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}.arcade canvas{display:block;touch-action:none}');
      }
      const G='.gm-'+key,sc=def.sc||['#20283a','#0a0d16'];
      ct.css(`#app${G}{color-scheme:dark;--sl:0%;--sc1:${sc[0]};--sc2:${sc[1]}}
${G} .timer{display:none}${G} .gbar{grid-template-columns:44px minmax(0,1fr) 44px;padding-block:6px 4px}${G} .stage{padding:0}${G} .tools{padding-block:8px 10px}`);
      ct.board.addEventListener('touchstart',e=>{if(CT.S&&CT.S.g===key&&!CT.S.done&&!sheetOpen()&&e.cancelable)e.preventDefault()},{passive:false});
      ct.board.addEventListener('touchend',()=>{if(CT.S&&CT.S.g===key)audio()});
      document.addEventListener('keyup',e=>{const S=CT.S;if(def.key&&alive(S)&&!paused)def.key(S,e.key,false)});
      document.addEventListener('visibilitychange',()=>{if(document.hidden&&alive(CT.S)&&!paused)setPause(CT.S,true)});
      if(def.setup)def.setup(ct,A);
    },
    gen:()=>({seed:1+(Math.random()*2147480000|0)}), /* « Rejouer » reprend le même tirage */
    init(p,d,o){
      const jour=o&&o.mode==='jour',dy=today();if(o)o.day=dy;
      const st={s:jour?1+(dy*37+DORD.indexOf(d)*7919+key.length*131+key.charCodeAt(0))%2147480000:p.seed,score:0,over:'',rest:0,wait:1};
      A.rnd(st);A.rnd(st);def.init(st,LV[d]||LV.moyen,o);return{st};
    },
    snapKeys:['none'],
    score:S=>Math.floor(S.st.score),
    render(S){
      if(!cv){cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',def.name);g=cv.getContext('2d',{alpha:false});A.g=g}
      if(cv.parentNode!==CT.board)CT.board.replaceChildren(cv);
      CT.board.className='arcade';CT.sub(CT.LL(spec,S.diff)+(S.opt&&S.opt.mode&&S.opt.mode!=='libre'&&spec.modes?' · '+(spec.modes.find(m=>m[0]===S.opt.mode)||['',''])[1]:''));
      dirty=true;if(alive(S))kick();else draw(S);
    },
    fit(S){
      const w=Math.max(40,CT.stage.clientWidth),h=Math.max(40,CT.stage.clientHeight),r=Math.max(1,Math.min(2.6,window.devicePixelRatio||1)*qual),a=Math.round(w*r),b=Math.round(h*r);
      if(!cv)this.render(S);
      CT.board.style.cssText=`width:${w}px;height:${h}px`;cv.style.cssText=`width:${w}px;height:${h}px`;
      if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;layers={};sprites={}}
      K=Math.min(a/W,b/H);OX=(a-W*K)/2;OY=(b-H*K)/2;A.x0=-OX/K;A.y0=-OY/K;A.x1=W+OX/K;A.y1=H+OY/K;dirty=true;
    },
    resumed(S){
      if(cur!==S.st){reset();cur=S.st;if(def.enter)def.enter(S);readBest(S)}
      paused=!def.calm;cd=0;dirty=true;quiet=false;CT.tools();kick();
    },
    tools(S){
      const x=def.tools?def.tools(S):'';
      return `<div class="trow">${CT.gb('son',pref.son?'arc-son':'arc-muet',pref.son?'Son activé':'Son coupé')}${x}${def.calm?'':paused?CT.gb('play','u-play',S.st.wait?'Jouer':'Reprendre'):CT.gb('pause','arc-pause','Pause')}</div>`;
    },
    down(S,e){
      audio();const st=S.st,[x,y]=pos(e);
      if(paused){setPause(S,false);return}
      if(cd>0||st.over)return;st.wait=0;CT.capture(e);dirty=true;if(def.down)def.down(S,x,y,e.pointerId);
    },
    move(S,e){if(paused||cd>0||S.st.over||!def.move)return;const [x,y]=pos(e);dirty=true;def.move(S,x,y,e.pointerId)},
    up(S,e,cancel){if(paused||S.st.over||!def.up)return;const [x,y]=pos(e);dirty=true;def.up(S,x,y,e.pointerId,!!cancel)},
    act(S,x){
      audio();
      if(x==='pause')setPause(S,true);else if(x==='play')setPause(S,false);
      else if(x==='son'){pref.son=pref.son?0:1;savePref();if(pref.son)audio();else if(ac)ac.suspend().catch(()=>{});CT.tools()}
      else if(def.act){dirty=true;def.act(S,x)}
    },
    key(S,e){
      if(S.done||e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;
      if(k===' '||k.startsWith('Arrow'))e.preventDefault();
      if(!def.calm&&(k==='p'||k==='P'||k==='Escape')){setPause(S,!paused);return}
      if(paused){if(!e.repeat&&(k===' '||k==='Enter'))setPause(S,false);return}
      if(cd>0||S.st.over||e.repeat)return;audio();S.st.wait=0;dirty=true;if(def.key)def.key(S,k,true);
    }
  };
  A.spec=spec;
  if(def.bind)def.bind(A);
  (window.CTQ=window.CTQ||[]).push([key,spec]);
  return A;
};
})();
