/* Casse-tête : corrections propres à l'iPhone, communes à tous les jeux. Sans effet ailleurs.

   Le problème : ouvert depuis l'écran d'accueil, un site peut être décalé par iOS (26 et suivants) de la hauteur de la barre d'état.
   L'image est à sa place mais les appuis sont lus plus haut : il faut toucher au-dessus des boutons, et ceux du haut de l'écran sont
   hors d'atteinte. Voir https://bugs.webkit.org/show_bug.cgi?id=301994 et https://github.com/victronenergy/gui-v2/pull/3280

   1. recaler   : la page ne défile jamais ; dès que le décalage est visible par le code, on la ramène à zéro
   2. régler    : deux cibles à toucher mesurent le décalage restant, celui que le code ne peut pas voir
   3. corriger  : les appuis sont relus à la bonne hauteur avant d'arriver aux jeux
   4. marge     : le haut de la page descend sous l'heure si iOS n'annonce pas la barre d'état */
(()=>{
const D=document,R=D.documentElement,vv=window.visualViewport,KEY='casse-tete.iphone';
const installed=navigator.standalone===true;
let mem={};try{mem=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}};
const probe=D.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;padding-top:env(safe-area-inset-top,0px)';D.body.appendChild(probe);
const envTop=()=>Math.round(parseFloat(getComputedStyle(probe).paddingTop)||0);

/* ---------- 1. recaler ---------- */
const typing=()=>{const f=D.activeElement;return f&&(f.tagName==='TEXTAREA'||f.tagName==='INPUT'&&f.type!=='range')};
const shift=()=>Math.round(Math.max(vv?vv.offsetTop:0,-D.body.getBoundingClientRect().top,window.scrollY));
let busy=false,tries=0; /* essais limités : si iOS ne cède pas, le réglage par cibles prend le relais */
function settle(){
  if(busy||typing()||vv&&vv.scale>1.01)return;
  for(const e of[R,D.body,D.getElementById('app'),D.getElementById('game')])if(e&&(e.scrollTop||e.scrollLeft))e.scrollTop=e.scrollLeft=0;
  if(window.scrollX||window.scrollY)window.scrollTo(0,0);
  if(shift()<1||++tries>8)return;
  /* décalage fantôme : la page se croit déjà en haut. Un vrai défilement, étalé sur plusieurs images, oblige iOS à la replacer */
  busy=true;R.style.height='calc(100% + 4px)';
  requestAnimationFrame(()=>{window.scrollTo(0,2);requestAnimationFrame(()=>requestAnimationFrame(()=>{window.scrollTo(0,0);R.style.height='';requestAnimationFrame(()=>{busy=false})}))});
}
let turn=0;
function settleSoon(){const n=++turn;tries=0;for(const t of[0,90,300,700,1400,2600])setTimeout(()=>{if(n===turn){settle();apply()}},t)}
for(const n of['resize','orientationchange','pageshow'])window.addEventListener(n,settleSoon);
D.addEventListener('visibilitychange',()=>{if(!D.hidden)settleSoon()});
window.addEventListener('scroll',settle);
if(vv){vv.addEventListener('resize',settleSoon);vv.addEventListener('scroll',settle)}

/* ---------- 2 et 4. réglages retenus, un jeu par disposition de l'écran ---------- */
const place=()=>`${innerWidth}x${innerHeight}/${envTop()}/${shift()}`;
let off=0;
/* page dessinée sous la barre d'état sans qu'iOS l'annonce : hauteur usuelle de la barre selon l'écran */
function guess(){
  const h=Math.max(screen.width,screen.height);if(!installed||innerWidth>innerHeight||envTop()>0||h-innerHeight>14)return 0;
  return h>=932&&h!==926||h===874||h===852?(h===852||h===932?59:62):h>=812?47:20;
}
function apply(){const m=mem[place()];off=m?m.off||0:0;const t=m&&m.top!==undefined?m.top:guess();R.style.setProperty('--mt',t+'px');return t}

/* ---------- 3. corriger ---------- */
const held=new Map();let tap=null,mute=false,pane=null;
const at=(x,y)=>D.elementFromPoint(x,y)||D.body;
function slide(t,x,y,end){
  const r=t.getBoundingClientRect(),lie=r.height>r.width,k=Math.min(1,Math.max(0,lie?(y-r.top-12)/(r.height-24):(x-r.left-12)/(r.width-24))),a=+t.min||0,b=+t.max||100,s=+t.step||1;
  t.value=a+Math.round(k*(b-a)/s)*s;t.dispatchEvent(new Event(end?'change':'input',{bubbles:true}));
}
function pointer(e){
  if(!off||!e.isTrusted||pane||e.pointerType==='mouse')return;
  e.stopImmediatePropagation();const x=e.clientX,y=e.clientY-off,type=e.type;
  if(type==='pointerdown'){const t=at(x,y);held.set(e.pointerId,t);tap={t,x,y,go:true}}
  const t=held.get(e.pointerId)||at(x,y);
  if(type==='pointercancel')tap=null;else if(tap&&Math.hypot(x-tap.x,y-tap.y)>12)tap.go=false;
  if(t.type==='range')slide(t,x,y,type==='pointerup');
  else{
    const q=new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:e.isPrimary,clientX:x,clientY:y,button:e.button,buttons:e.buttons,pressure:e.pressure});
    if(!t.dispatchEvent(q)&&e.cancelable)e.preventDefault();
  }
  if(type==='pointerup'||type==='pointercancel')held.delete(e.pointerId);
}
for(const n of['pointerdown','pointermove','pointerup','pointercancel'])window.addEventListener(n,pointer,true);
/* les jeux ne se servent de touchstart que pour bloquer le geste de Safari ; l'appui simple naît ici, au lever du doigt */
window.addEventListener('touchstart',e=>{
  if(!off||!e.isTrusted||pane)return;e.stopImmediatePropagation();if(e.touches.length>1)tap=null;
  const c=e.changedTouches[0],t=at(c.clientX,c.clientY-off),q=new Event('touchstart',{bubbles:true,cancelable:true});if(!t.dispatchEvent(q)){mute=true;if(e.cancelable)e.preventDefault()}else mute=false;
},{capture:true,passive:false});
window.addEventListener('touchend',e=>{
  if(!off||!e.isTrusted||pane)return;e.stopImmediatePropagation();const k=tap;tap=null;
  if(k&&k.t.isConnected)k.t.dispatchEvent(new Event('touchend',{bubbles:true}));
  if(k&&k.go&&!mute&&k.t.isConnected&&k.t.type!=='range')k.t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:k.x,clientY:k.y}));
},true);
window.addEventListener('click',e=>{if(off&&e.isTrusted&&!pane&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true);

/* ---------- 2. régler : deux cibles, puis la marge du haut ---------- */
function tune(){
  if(pane)return;const got=[];let step=0,top=apply(),found=0;
  pane=D.createElement('div');pane.className='ipn';D.body.appendChild(pane);
  const dot=()=>{const y=[.36,.66][step];pane.innerHTML=`<p>${step?'Encore une fois, au centre.':'Pour que les boutons répondent juste, touchez le centre de la cible.'}</p><b style="top:${y*100}%"></b>`};
  const last=()=>{pane.innerHTML=`<p>${found?`Décalage de ${Math.abs(found)} points mesuré et corrigé.`:'Aucun décalage : les boutons répondent juste.'}</p><div class="ipn-l">Cette ligne doit être juste sous l’heure et la batterie.</div><div class="ipn-c"><button data-k="-">Monter</button><button data-k="+">Descendre</button></div><button data-k="ok" class="ok">Terminé</button>`};
  const store=()=>{mem[place()]={off:found,top};const k=Object.keys(mem);if(k.length>12)delete mem[k[0]];keep();apply()};
  pane.addEventListener('pointerdown',e=>{
    e.preventDefault();
    if(step<2){
      const r=pane.querySelector('b').getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
      if(Math.abs(dx)>45||Math.abs(dy)>140){pane.querySelector('p').textContent='Visez bien le centre de la cible.';return}
      got.push(dy);step++;
      if(step<2)return dot();
      if(Math.abs(got[0]-got[1])>18){got.length=0;step=0;dot();pane.querySelector('p').textContent='Les deux appuis diffèrent : recommencez, au centre de la cible.';return}
      const m=(got[0]+got[1])/2;found=Math.abs(m)<13?0:Math.round(m);store();setTimeout(last,350);step=2;return;
    }
    const t=at(e.clientX,e.clientY-found).closest('[data-k]');if(!t)return;const k=t.dataset.k;
    if(k==='ok'){store();const p=pane;setTimeout(()=>{p.remove();pane=null},380);p.style.opacity=0;return}
    top=Math.min(90,Math.max(0,top+(k==='+'?6:-6)));R.style.setProperty('--mt',top+'px');
  });
  dot();
}
const css=D.createElement('style');css.textContent=`.ipn{position:absolute;inset:0;z-index:99;background:#12161c;color:#fff;font:500 18px/1.4 Inter,system-ui,sans-serif;text-align:center;touch-action:none;-webkit-user-select:none;user-select:none;transition:opacity .2s}
.ipn p{position:absolute;left:28px;right:28px;top:17%;margin:0}
.ipn b{position:absolute;left:50%;width:84px;height:84px;margin:-42px;border-radius:50%;background:radial-gradient(circle,#fff 0 7px,transparent 8px 24px,#7fb2ff 25px 27px,transparent 28px 39px,#7fb2ff 40px 42px)}
.ipn-l{position:absolute;left:0;right:0;top:max(env(safe-area-inset-top,0px),var(--mt,0px));border-top:2px solid #ffb86b;color:#ffb86b;font-size:15px;padding-top:6px}
.ipn-c{position:absolute;left:28px;right:28px;top:44%;display:grid;grid-template-columns:1fr 1fr;gap:12px}.ipn button{min-height:54px;border-radius:16px;background:#2a323d;color:#fff;font-weight:600}.ipn .ok{position:absolute;left:28px;right:28px;top:58%;background:#2f6fe0}
.ipn-lien{display:block;margin-top:8px;min-height:44px;text-decoration:underline;color:inherit;font-size:14px}`;D.head.appendChild(css);

/* accès permanent en bas de l'accueil sur un écran tactile ; proposé une fois par disposition sur l'icône installée */
const foot=D.getElementById('foot');
if(foot&&(installed||matchMedia('(pointer:coarse)').matches&&/iPhone|iPad|iPod/.test(navigator.userAgent))){const b=D.createElement('button');b.className='ipn-lien';b.textContent='Boutons décalés ? Régler les appuis';b.addEventListener('click',tune);foot.after(b)}
settleSoon();apply();
if(installed)setTimeout(()=>{if(!pane&&!mem[place()]&&innerHeight>innerWidth&&D.getElementById('game').hidden)tune()},3000);
window.IPN={tune,settle,get off(){return off},place,shift};
})();
