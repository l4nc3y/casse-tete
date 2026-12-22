/* Casse-tête : Morpion géant (famille duel). Neuf petites grilles g de neuf cases c ; case i = g*9 + c, g et c lus de gauche à droite
   et de haut en bas. Jouer la case c envoie l'adversaire dans la grille c. Le joueur a les croix (1) et commence, l'ordinateur les ronds (2).
   État : S.st = {b:[81], g:[9] (0 en cours, 1 ou 2 gagnée, 3 pleine), next (grille imposée, -1 : choix libre), turn, last, who, n, line, res}.
   Recherche : chaque petite grille est un nombre en base 3 (cd), dont l'état (TS) et la valeur (TE) sont lus dans une table. */
(()=>{
let CT;
const HUM=1,CPU=2,WIN=100000,STOP={};
const LV={facile:'Facile',moyen:'Moyen',difficile:'Difficile',expert:'Expert'};
const L3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const LG=[];for(let g=0;g<9;g++)LG.push(L3.filter(l=>l.includes(g)));
const P3=[1,3,9,27,81,243,729,2187,6561],ORD=[4,0,2,6,8,1,3,5,7],GW=[45,35,45,35,60,35,45,35,45];
const NOM=['en haut à gauche','en haut au milieu','en haut à droite','au milieu à gauche','au centre','au milieu à droite','en bas à gauche','en bas au milieu','en bas à droite'];
let TS=null,TE=null,cd=new Int32Array(9),gs=new Uint8Array(9);
let nodes=0,deadline=0,timer=0,shownS=null,shownN=-1;

function tables(){
  if(TS)return;
  TS=new Uint8Array(19683);TE=new Int16Array(19683);
  const v=new Uint8Array(9);
  for(let k=0;k<19683;k++){
    let x=k,full=true,w=0,s=0;
    for(let c=0;c<9;c++){v[c]=x%3;x=(x/3)|0;if(!v[c])full=false}
    for(const l of L3){
      let a=0,z=0;for(const c of l){if(v[c]===1)a++;else if(v[c]===2)z++}
      if(a===3)w=1;else if(z===3)w=2;
      if(a&&!z)s+=a===2?8:2;else if(z&&!a)s-=z===2?8:2;
    }
    if(v[4]===1)s+=2;else if(v[4]===2)s-=2;
    TS[k]=w||(full?3:0);TE[k]=s;
  }
}
/* le camp p, qui vient de gagner la grille g, a-t-il trois grilles alignées ? */
function bigWin(g,p){for(const l of LG[g])if(gs[l[0]]===p&&gs[l[1]]===p&&gs[l[2]]===p)return true;return false}

/* ---------- évaluation et recherche ---------- */
function ev(p,nx){
  let s=0;
  for(let g=0;g<9;g++){const v=gs[g];if(!v)s+=TE[cd[g]];else if(v===1)s+=GW[g];else if(v===2)s-=GW[g]}
  for(const l of L3){
    let a=0,z=0,d=0;for(const g of l){const v=gs[g];if(v===1)a++;else if(v===2)z++;else if(v===3)d++}
    if(d||(a&&z))continue;
    s+=a===2?120:a?25:z===2?-120:z?-25:0;
  }
  return(p===HUM?s:-s)+(nx<0?16:3);
}
function nm(p,nx,depth,al,be,ply){
  if((++nodes&1023)===0&&Date.now()>deadline)throw STOP;
  if(depth<=0)return ev(p,nx);
  const g0=nx<0?0:nx,g1=nx<0?8:nx;let best=-Infinity;
  /* premier passage : les coups qui gagnent une petite grille */
  for(let pass=0;pass<2;pass++)for(let g=g0;g<=g1;g++){
    if(gs[g])continue;
    const code=cd[g];
    for(const c of ORD){
      if(((code/P3[c])|0)%3)continue;
      const nc=code+p*P3[c],s=TS[nc];
      if((s===p)!==(pass===0))continue;
      cd[g]=nc;gs[g]=s;
      const v=s===p&&bigWin(g,p)?WIN-ply:-nm(3-p,gs[c]?-1:c,depth-1,-be,-al,ply+1);
      cd[g]=code;gs[g]=0;
      if(v>best)best=v;
      if(v>al)al=v;
      if(al>=be)return best;
    }
  }
  return best===-Infinity?0:best; /* plus une case : nul */
}
function load(st){
  tables();
  for(let g=0;g<9;g++){let k=0;for(let c=0;c<9;c++)k+=st.b[g*9+c]*P3[c];cd[g]=k;gs[g]=st.g[g]}
}
function legal(st){
  const o=[];
  for(let g=0;g<9;g++){
    if(st.g[g]||(st.next>=0&&st.next!==g))continue;
    for(const c of ORD)if(!st.b[g*9+c])o.push(g*9+c);
  }
  return o;
}
/* noise > 0 : fenêtre pleine et bruit (niveaux faibles) */
function think(st,p,maxD,budget,noise){
  const ms=legal(st);if(ms.length<2)return ms.length?ms[0]:-1;
  load(st);
  let order=noise?ms:CT.shuffle(ms),best=order[0];
  nodes=0;deadline=Date.now()+budget;
  for(let d=1;d<=maxD;d++){
    let a=-Infinity,bm=order[0];
    try{
      for(const i of order){
        const g=(i/9)|0,c=i%9,code=cd[g],s=TS[code+p*P3[c]];
        cd[g]=code+p*P3[c];gs[g]=s;
        let v=s===p&&bigWin(g,p)?WIN:-nm(3-p,gs[c]?-1:c,d-1,-Infinity,noise?Infinity:-a,1);
        cd[g]=code;gs[g]=0;
        if(noise)v+=Math.random()*noise;
        if(v>a){a=v;bm=i}
      }
    }catch(e){if(e!==STOP)throw e;break}
    best=bm;order=[bm,...order.filter(x=>x!==bm)];
    if(Math.abs(a)>=WIN-100)break;
  }
  return best;
}
function cpuPick(st,diff){
  if(diff==='facile')return think(st,CPU,1,200,55);
  if(diff==='moyen')return think(st,CPU,3,350,18);
  if(diff==='difficile')return think(st,CPU,5,550,0);
  return think(st,CPU,40,620,0);
}

/* ---------- partie ---------- */
const initSt=()=>({b:new Array(81).fill(0),g:new Array(9).fill(0),next:-1,turn:HUM,last:-1,who:0,n:0,line:[],res:null});
function play(st,i,p){
  const g=(i/9)|0,c=i%9;
  st.b[i]=p;st.last=i;st.who=p;st.n++;st.turn=3-p;
  const at=x=>st.b[g*9+x];
  if(LG[c].some(l=>l.every(x=>at(x)===p)))st.g[g]=p;
  else if([0,1,2,3,4,5,6,7,8].every(at))st.g[g]=3;
  const w=st.g[g]===p?LG[g].filter(l=>l.every(x=>st.g[x]===p)):[];
  if(w.length){st.line=[...new Set(w.flat())];st.res=p===HUM?'win':'lose'}
  else if(st.g.every(Boolean))st.res='draw';
  st.next=st.g[c]?-1:c;
}
function after(S){
  CT.render();CT.save();
  if(S.st.res){CT.check();return}
  if(S.st.turn===CPU)cpuLater(S,450);
}
function cpuLater(S,ms){
  clearTimeout(timer);CT.busy=true;
  timer=setTimeout(()=>{
    timer=0;
    if(CT.S!==S)return;
    if(S.done||S.st.res||S.st.turn!==CPU||CT.view!=='game'){CT.busy=false;return}
    const i=cpuPick(S.st,S.diff);
    if(i>=0)play(S.st,i,CPU);else S.st.res='draw';
    CT.busy=false;
    after(S);
  },ms);
}

/* ---------- affichage ---------- */
const SX='<svg class="x" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15"/></svg>',SO='<svg class="r" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="5.6"/></svg>';
function render(S){
  const st=S.st,live=!S.done&&!st.res,my=live&&st.turn===HUM;
  const anim=shownS===S&&st.n>shownN;shownS=S;shownN=st.n;
  let h='';
  for(let g=0;g<9;g++){
    const w=st.g[g],on=live&&!w&&(st.next<0||st.next===g);let cl='gr';
    if(live)cl+=on?my?' on':' on2':' off';
    if(w)cl+=' w'+w;
    if(st.line.includes(g))cl+=' wl';
    let cs='';
    for(let c=0;c<9;c++){
      const i=g*9+c,v=st.b[i];let k='cell';
      if(my&&on&&!v)k+=' mv';
      if(i===st.last&&anim)k+=' nw';
      if(i===st.last&&v===CPU&&live)k+=' last';
      if(i===CT.flash)k+=' flash';
      cs+=`<div class="${k}" data-i="${i}" style="--d:${((g/3)|0)*3+((c/3)|0)+(g%3)*3+c%3}">${v===1?SX:v===2?SO:''}</div>`;
    }
    const won=w===1||w===2?`<div class="cv${anim&&((st.last/9)|0)===g?' in':''}">${w===1?SX:SO}</div>`:'';
    h+=`<div class="${cl}" data-g="${g}">${cs}${won}</div>`;
  }
  CT.board.className='mor'+(S.done&&S.result==='win'?' won':'');CT.board.innerHTML=h;CT.flash=-1;
  const a=st.g.filter(x=>x===1).length,z=st.g.filter(x=>x===2).length;let t;
  if(st.res==='win')t='trois grilles alignées, gagné';
  else if(st.res==='lose')t='l’ordinateur aligne trois grilles';
  else if(st.res)t='match nul';
  else if(st.turn===CPU)t='l’ordinateur joue';
  else t=st.next<0?'choix libre':`jouez ${NOM[st.next]}`;
  CT.sub(`${a} – ${z} · ${t} · ${LV[S.diff]||S.diff}`);
}

/* ---------- aide graduée ---------- */
const clone=st=>Object.assign({},st,{b:st.b.slice(),g:st.g.slice(),line:[]});
const gz=L=>L.map(g=>`.gr[data-g="${g}"]`).join(',');
function explain(S){
  const st=S.st;if(S.done||st.res||st.turn!==HUM)return null;
  const ms=legal(st);if(!ms.length)return null;
  const best=think(st,HUM,40,300,0),label='Jouer ce coup';
  const apply=S=>{
    const s=S.st;if(S.done||s.res||s.turn!==HUM||!legal(s).includes(best))return false;
    CT.snap();play(s,best,HUM);after(S);return best;
  };
  /* pour chaque coup : grille gagnée, partie gagnée, destination, et ce que l'ordinateur pourrait y gagner aussitôt */
  const info=new Map();
  for(const i of ms){
    const q=clone(st);play(q,i,HUM);
    const o={g:(i/9)|0,win:q.res==='win',grid:q.g[(i/9)|0]===HUM,to:q.next,end:!!q.res,lost:false,gives:[]};
    if(!q.res)for(const r of legal(q)){
      const u=clone(q);play(u,r,CPU);
      if(u.res==='lose')o.lost=true;
      const g=(r/9)|0;if(u.g[g]===CPU&&!o.gives.includes(g))o.gives.push(g);
    }
    /* il occupe la case qui aurait donné cette petite grille à l'ordinateur */
    const t=clone(st);play(t,i,CPU);o.block=t.g[o.g]===CPU;
    info.set(i,o);
  }
  const I=info.get(best),zone=st.next>=0?gz([st.next]):gz([0,1,2,3,4,5,6,7,8].filter(g=>!st.g[g]));
  /* la vraie raison du coup choisi */
  const parts=[];
  if(I.win)parts.push('vous alignez trois petites grilles et <b>gagnez la partie</b>');
  else{
    if(I.grid)parts.push(`vous gagnez la petite grille ${NOM[I.g]}`);
    if(I.block)parts.push('vous empêchez l’ordinateur de gagner cette petite grille');
    if(!I.end){
      if(I.to<0)parts.push(I.gives.length?'l’ordinateur aura le choix libre, ce que l’analyse juge acceptable ici':'l’ordinateur aura le choix libre, mais ne pourra gagner aucune grille aussitôt');
      else if(I.gives.length)parts.push(`l’ordinateur ira ${NOM[I.to]} et pourra y gagner la grille, mais l’analyse sur plusieurs coups juge ce coup le meilleur`);
      else parts.push(`l’ordinateur devra jouer dans la grille ${NOM[I.to]}, où il ne peut rien gagner aussitôt`);
    }
  }
  const last={text:`Jouez cette case : ${parts.join(', et ')}.`,selZone:I.to>=0&&!I.end?gz([I.to]):'',focus:[best]};
  if(ms.length===1)return{steps:[{text:'Il ne reste qu’<b>une case</b> possible.',focus:[best]}],apply,label};
  /* 1. gagner la partie */
  if(I.win)return{steps:[
    {text:'Vous pouvez <b>gagner la partie</b> maintenant : regardez vos grilles déjà gagnées.',selZone:gz([0,1,2,3,4,5,6,7,8].filter(g=>st.g[g]===HUM))},
    {text:`La troisième grille de l’alignement est ${NOM[I.g]} : complétez-y vos croix.`,selZone:gz([I.g])},
    last],apply,label};
  const cost=i=>{const o=info.get(i);return(o.lost?1000:0)+o.gives.length*20+(o.to<0?15:0)-(o.grid?40:0)-(o.block?15:0)};
  const pick=L=>[best,...L.filter(i=>i!==best).sort((x,y)=>cost(x)-cost(y))].slice(0,3);
  /* 2. des coups qui donneraient la partie */
  const lost=ms.filter(i=>info.get(i).lost),safe=ms.filter(i=>!info.get(i).lost);
  if(lost.length)return{steps:[
    {text:I.lost?'<b>Danger</b> : où que vous jouiez, l’ordinateur pourra conclure s’il voit le coup.':`<b>Danger</b> : ${lost.length>1?`${lost.length} de vos coups enverraient`:'un de vos coups enverrait'} l’ordinateur là où il peut <b>gagner la partie</b>.`,zone:lost},
    I.lost?{text:'Jouez au moins un coup utile, et espérez qu’il passe à côté.',selZone:zone,focus:pick(ms)}
      :{text:safe.length>1?'Ces cases l’envoient ailleurs. Comparez ce qu’il pourra faire dans chaque grille.':'Une seule case l’envoie ailleurs.',zone:lost,focus:pick(safe)},
    last],apply,label};
  /* 3. gagner une petite grille */
  if(I.grid){
    const W=ms.filter(i=>info.get(i).grid);
    return{steps:[
      {text:'Une petite grille est <b>à prendre</b> : cherchez deux croix alignées avec la troisième case libre.',selZone:gz([...new Set(W.map(i=>(i/9)|0))])},
      {text:W.length>1?'Plusieurs cases gagnent une petite grille. Regardez aussi où chacune envoie l’ordinateur.':'La case qui complète l’alignement est cerclée. Vérifiez où elle envoie l’ordinateur.',focus:pick(W)},
      last],apply,label};
  }
  /* 4. des coups qui lui offriraient une petite grille */
  const gives=[...new Set(ms.flatMap(i=>info.get(i).to>=0?info.get(i).gives:[]))],risky=ms.filter(i=>info.get(i).gives.length);
  if(gives.length&&!I.gives.length)return{steps:[
    {text:`Attention : l’ordinateur a deux ronds alignés dans ${gives.length>1?'les grilles teintées':'la grille teintée'}. Évitez de l’y <b>envoyer</b>.`,selZone:gz(gives)},
    {text:'Votre case choisit sa grille. Celles-ci l’envoient là où il ne peut rien conclure.',zone:risky,focus:pick(ms.filter(i=>!info.get(i).gives.length))},
    last],apply,label};
  /* 5. défense, puis cas général */
  if(I.block)return{steps:[
    {text:'L’ordinateur est près de gagner une petite grille : <b>bloquez</b> son alignement.',selZone:gz([I.g])},
    {text:'Comparez ces cases : bloquer ici, ou l’envoyer là où il est inoffensif.',selZone:gz([I.g]),focus:pick(ms)},
    last],apply,label};
  return{steps:[
    {text:st.next<0?'Vous avez le <b>choix libre</b> : visez une grille qui s’aligne avec les vôtres, le centre et les coins d’abord.':'Pensez en deux temps : ce que votre croix prépare ici, et <b>où elle envoie</b> l’ordinateur.',selZone:zone},
    {text:'Ces cases sont les plus sûres. Regardez pour chacune la grille où l’ordinateur devra jouer.',selZone:zone,focus:pick(ms)},
    last],apply,label};
}

const CSS=`
#app.gm-morpion{--sc1:light-dark(#dcebdc,#173026);--sc2:light-dark(#86b096,#08140e);--sx:var(--tx-grain);--mk:light-dark(rgba(20,80,50,.09),rgba(150,230,180,.045));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='130' height='130'%3E%3Cg fill='none' stroke='%23000' stroke-width='8' stroke-linecap='round'%3E%3Cpath d='M18 18l28 28M46 18L18 46M83 83l28 28M111 83l-28 28'/%3E%3Ccircle cx='97' cy='32' r='15'/%3E%3Ccircle cx='32' cy='97' r='15'/%3E%3C/g%3E%3C/svg%3E") center/130px}
.mor{--px:light-dark(#17704a,#6fdca4);--po:light-dark(#c4481c,#ff9a62);display:grid;grid-template-columns:repeat(3,auto);gap:7px;padding:8px;border-radius:17px;background:var(--tx-bois),linear-gradient(160deg,light-dark(#3f8562,#265540),light-dark(#1f5a3d,#12301f));box-shadow:inset 0 2px 0 rgba(220,255,230,.35),inset 0 -4px 0 rgba(0,25,10,.3),0 8px 0 -2px light-dark(#143d29,#081a10),0 26px 36px -8px var(--shd)}
.mor .gr{position:relative;display:grid;grid-template-columns:repeat(3,var(--cs));grid-auto-rows:var(--cs);gap:1px;padding:3px;border-radius:8px;background:light-dark(#b9b28f,#3d4a40);box-shadow:0 2px 4px rgba(0,20,8,.5)}
.mor .cell{position:relative;display:grid;place-items:center;border-radius:3px;background:light-dark(#fbf7ea,#232d27)}
.mor .cell svg{width:84%;height:84%}
.mor svg{fill:none;stroke-width:3.1;stroke-linecap:round;pointer-events:none}
.mor .x{stroke:var(--px)}
.mor .r{stroke:var(--po)}
.mor .off{background:light-dark(#8f9c86,#26302a)}
.mor .off .cell{background:light-dark(#cdd3bf,#1a221d)}
.mor .off .cell svg{opacity:.75}
.mor .on{background:#f0a81c;box-shadow:0 0 0 2.5px #ffcf4d,0 0 15px 2px rgba(255,205,70,.8)}
.mor .on .mv{background:light-dark(#fff3c9,#3f3a1e)}
.mor .on2{box-shadow:0 0 0 2.5px var(--po)}
.mor .last{box-shadow:inset 0 0 0 2.5px var(--po)}
.mor .w1 .cell svg,.mor .w2 .cell svg,.mor .w3 .cell svg{opacity:.28}
.mor .cv{position:absolute;inset:0;display:grid;place-items:center;border-radius:8px;pointer-events:none}
.mor .w1 .cv{background:color-mix(in srgb,var(--px) 24%,transparent)}
.mor .w2 .cv{background:color-mix(in srgb,var(--po) 24%,transparent)}
.mor .cv svg{width:96%;height:96%;stroke-width:3;filter:drop-shadow(0 2px 2px rgba(0,20,8,.4))}
.mor .w3::after{content:"";position:absolute;inset:0;border-radius:8px;background:repeating-linear-gradient(45deg,rgba(90,100,90,.3) 0 5px,transparent 5px 11px);pointer-events:none}
.mor .wl{box-shadow:0 0 0 3px #ffcf4d,0 0 18px 4px rgba(255,205,70,.9)}
.mor .gr.ct-hz .cell{box-shadow:inset 0 0 0 99px color-mix(in srgb,var(--hint) 20%,transparent)}
.mor .nw svg{animation:morin .22s ease-out both}
.mor .in svg{animation:morin .4s cubic-bezier(.3,1.5,.5,1) both}
@keyframes morin{from{transform:scale(1.7);opacity:0}}
@media(prefers-reduced-motion:reduce){.mor .nw svg,.mor .in svg{animation:none}}`;

const vg=(x,y,c)=>`<rect x="${x}" y="${y}" width="25" height="25" rx="3.5" fill="${c||'#f6f1de'}"/><path d="M${x+8.8} ${y+2.5}v20M${x+16.2} ${y+2.5}v20M${x+2.5} ${y+8.8}h20M${x+2.5} ${y+16.2}h20" stroke="#9aa386" stroke-width="1" stroke-linecap="round"/>`;
const vx=(x,y,r,w)=>`<path d="M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}" stroke="#17704a" stroke-width="${w}" stroke-linecap="round"/>`;
const vo=(x,y,r,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d1521f" stroke-width="${w}"/>`;
const spec={
  name:'Morpion géant',alias:'Neuf grilles en une',fam:'duel',ord:7,pal:'forest',versus:true,noun:'partie',
  rule:'Gagnez trois petites grilles alignées ; chaque case jouée décide où l’adversaire doit répondre.',
  rules:`<ul><li>Le plateau réunit neuf petits morpions. Vous avez les croix et vous commencez, où vous voulez.</li><li>La case que vous jouez désigne la petite grille où l’adversaire doit jouer : une croix en haut à droite de n’importe quelle grille l’envoie dans la grille en haut à droite. Il en va de même pour vous.</li><li>Trois symboles alignés gagnent la petite grille, qui est alors fermée et couverte d’un grand symbole.</li><li>Si la grille désignée est déjà gagnée ou pleine, le choix est libre parmi les grilles encore ouvertes.</li><li>Le premier qui gagne trois petites grilles alignées remporte la partie. Une grille pleine sans gagnant ne compte pour personne.</li><li>Si toutes les grilles sont fermées sans alignement, la partie est nulle.</li></ul><p>Jouez dans une grille au cadre doré : ce sont celles qui vous sont permises. Le dernier rond de l’ordinateur est encadré.</p><p>En facile, l’ordinateur ne regarde pas où il vous envoie ; en moyen, il prévoit quelques coups ; en difficile et en expert, il calcule de plus en plus loin.</p>`,
  vignette:`<defs><linearGradient id="v-morpion-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4b9a72"/><stop offset="1" stop-color="#174a31"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-morpion-b)"/>${vg(7,7,'#cfe6d2')}${vg(35.5,7)}${vg(64,7,'#f5d3bf')}${vg(7,35.5)}<rect x="32.5" y="32.5" width="31" height="31" rx="6" fill="#ffc93f"/>${vg(35.5,35.5,'#fff3c9')}${vg(64,35.5)}${vg(7,64)}${vg(35.5,64)}${vg(64,64,'#cfe6d2')}${vx(19.5,19.5,7.5,4.6)}${vx(76.5,76.5,7.5,4.6)}${vo(76.5,19.5,8,4.4)}${vo(48,48,2.4,1.7)}${vx(40.6,40.6,2.2,1.8)}${vx(55.4,40.6,2.2,1.8)}${vo(48,11.6,2.4,1.7)}${vx(40.6,26.4,2.2,1.8)}${vx(12,55.4,2.2,1.8)}${vo(19.5,40.6,2.4,1.7)}${vo(83.8,48,2.4,1.7)}${vx(69,55.4,2.2,1.8)}${vo(48,76.5,2.4,1.7)}${vx(26.8,69,2.2,1.8)}`,
  glyph:`<path d="M17.5 5v38M30.5 5v38M5 17.5h38M5 30.5h38" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"><path d="M7.5 7.5l6 6M13.5 7.5l-6 6M21 21l6 6M27 21l-6 6"/><circle cx="37" cy="10.8" r="3.6"/></g><path d="M35 33v8M39 33v8M33 35h8M33 39h8" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>`,
  setup(ct){CT=ct;ct.css(CSS)},
  gen:()=>({v:1}),
  init:()=>({st:initSt()}),
  render,
  /* 9 cases, plus par grille 6 px de marge et 2 px de traits, 2 intervalles de 7 px et 16 px de cadre */
  fit(S,W,H){const cs=Math.max(18,Math.min(60,Math.floor((Math.min(W,H-8)-54)/9)));CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px`},
  down(S,e){
    const st=S.st;if(S.done||st.res||st.turn!==HUM)return;
    const t=e.target.closest('[data-i]');if(!t)return;
    const i=+t.dataset.i,g=(i/9)|0;if(st.b[i])return;
    if(st.g[g]){CT.sub('Cette grille est déjà fermée');return}
    if(st.next>=0&&st.next!==g){CT.sub(`Jouez dans la grille ${NOM[st.next]}`);return}
    CT.snap();play(st,i,HUM);after(S);
  },
  explain,
  result:S=>S.st.res||null,
  endText(S){
    const g=S.st.g,a=g.filter(x=>x===1).length,z=g.filter(x=>x===2).length;
    return `${S.st.res==='draw'?'Toutes les grilles sont fermées, sans alignement. ':''}Petites grilles gagnées : ${a} pour vous, ${z} pour l’ordinateur.`;
  },
  afterUndo(S){shownS=S;shownN=S.st.n},
  resumed(S){
    clearTimeout(timer);timer=0;CT.busy=false;
    if(!S.done&&!S.st.res&&S.st.turn===CPU)cpuLater(S,500);
  }
};
(window.CTQ=window.CTQ||[]).push(['morpion',spec]);
})();
