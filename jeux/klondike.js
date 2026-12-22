/* Casse-tête : Klondike (patience à sept colonnes). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..51 = enseigne×13 + (rang−1) ; enseignes 0 pique, 1 cœur, 2 trèfle, 3 carreau (impaire = rouge).
   État S.st : s talon (dessus = fin), w défausse (dessus = fin), f[enseigne] = nombre de cartes montées,
   t[7] colonnes (bas → haut), d[7] = nombre de cartes cachées au bas de chaque colonne, mv = coups joués.
   Plateau : chaque élément porte data-q (clé : c<carte>, d<carte> cachée, S talon, F<enseigne>, T<colonne vide>),
   data-z (zone : S, W, F, T, D, E) et, dans les colonnes, data-col ; l'aide graduée s'en sert (selZone, selFocus). */
(()=>{
let CT,NO='',L={cw:40,ch:56,g:4,pad:4,bh:400};
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const RN=['as','2','3','4','5','6','7','8','9','10','valet','dame','roi'];
const SN=['pique','cœur','trèfle','carreau'];
const SUITS=`<symbol id="cs-0" viewBox="0 0 24 24"><path d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z"/></symbol>
<symbol id="cs-1" viewBox="0 0 24 24"><path d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z"/></symbol>
<symbol id="cs-2" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.6"/><circle cx="6.9" cy="14.2" r="4.6"/><circle cx="17.1" cy="14.2" r="4.6"/><circle cx="12" cy="12.4" r="2.8"/><path d="M12 12l-2.4 10h4.8z"/></symbol>
<symbol id="cs-3" viewBox="0 0 24 24"><path d="M12 1.8 20 12l-8 10.2L4 12z"/></symbol>
<symbol id="cs-10" viewBox="0 0 48 40"><path d="M9 27c0-9 6-15 15-15s15 6 15 15z" fill="currentColor"/><path d="M12 25c1-6 5-10 11-10" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="6" y="26" width="36" height="6.5" rx="3.2" fill="#dca535"/><path d="M33 16C34 7 40 3 45 3c0 7-4 13-11 15z" fill="#dca535"/><path d="M34 17c2-6 5-10 9-12" stroke="#8a5a0c" stroke-width="1.2" fill="none"/></symbol>
<symbol id="cs-11" viewBox="0 0 48 40"><path d="M5 31C6 20 13 13 24 13s18 7 19 18l-6 1c-1-8-6-12-13-12s-12 4-13 12z" fill="#dca535"/><path d="M24 2l3.5 6.5L24 15l-3.5-6.5z" fill="currentColor"/><circle cx="12" cy="17" r="3.2" fill="currentColor"/><circle cx="36" cy="17" r="3.2" fill="currentColor"/><circle cx="6.5" cy="27" r="2.3" fill="currentColor"/><circle cx="41.5" cy="27" r="2.3" fill="currentColor"/><circle cx="24" cy="26" r="3" fill="currentColor"/></symbol>
<symbol id="cs-12" viewBox="0 0 48 40"><path d="M6 10l9 8 9-14 9 14 9-8-4 20H10z" fill="#dca535"/><path d="M6 10l9 8 9-14v26H10z" fill="#f4cd6c"/><rect x="10" y="30.5" width="28" height="5" rx="1.5" fill="currentColor"/><circle cx="6" cy="9" r="2.6" fill="currentColor"/><circle cx="42" cy="9" r="2.6" fill="currentColor"/><circle cx="24" cy="4" r="3" fill="currentColor"/><circle cx="24" cy="23" r="3" fill="currentColor"/></symbol>`;
const cardCss=P=>`.${P}{position:relative}
.${P} .cd,.${P} .sl{position:absolute;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw)*.12)}
.${P} .cd{background:linear-gradient(155deg,#fffffb,#f6f1e2 70%,#e9e1cc);color:#1d2024;overflow:hidden;box-shadow:0 0 0 .8px rgba(20,25,20,.5),0 2px 5px rgba(0,0,0,.38)}
.${P} .rd{color:#c8202b}
.${P} .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.05);display:flex;align-items:center;gap:calc(var(--cw)*.02);font:600 calc(var(--cw)*.32)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.${P} .ix b{font-weight:600}
.${P} .ix .dx{font-size:.86em;letter-spacing:-.1em;margin-right:.08em}
.${P} .ix svg{width:calc(var(--cw)*.24);height:calc(var(--cw)*.24);fill:currentColor;flex:none}
.${P} .pp{position:absolute;left:calc(var(--cw)*.2);top:calc(var(--ch)*.4);width:calc(var(--cw)*.6);height:calc(var(--cw)*.6);fill:currentColor;pointer-events:none}
.${P} .fg .pp{left:calc(var(--cw)*.35);top:auto;bottom:calc(var(--cw)*.1);width:calc(var(--cw)*.3);height:calc(var(--cw)*.3)}
.${P} .fg .co{position:absolute;left:14%;width:72%;top:33%;height:calc(var(--cw)*.6);pointer-events:none}
.${P} .fg::after{content:"";position:absolute;left:9%;right:9%;top:31%;bottom:4%;border:1.2px solid #c69a3a;border-radius:calc(var(--cw)*.07);background:linear-gradient(160deg,rgba(255,214,110,.32),rgba(214,150,40,.12));pointer-events:none}
.${P} .dn{background:radial-gradient(circle at 50% 50%,rgba(255,224,150,.95) 0 9%,transparent 10%),repeating-linear-gradient(45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),repeating-linear-gradient(-45deg,rgba(255,215,130,.34) 0 1.5px,transparent 1.5px 6px),linear-gradient(160deg,#a32a3c,#5e1020);box-shadow:inset 0 0 0 calc(var(--cw)*.055) #fbf6e6,inset 0 0 0 calc(var(--cw)*.055 + 1.5px) #c69a3a,0 0 0 .8px rgba(0,0,0,.5),0 2px 5px rgba(0,0,0,.38)}
.${P} .nb{position:absolute;right:calc(var(--cw)*.1);bottom:calc(var(--cw)*.1);padding:calc(var(--cw)*.05) calc(var(--cw)*.09);border-radius:99px;background:rgba(40,5,12,.82);font:700 calc(var(--cw)*.24)/1 Outfit,system-ui,sans-serif;font-style:normal;color:#ffe3a3;pointer-events:none}
.${P} .sl{background:rgba(0,0,0,.16);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.24),inset 0 3px 8px rgba(0,0,0,.25);display:grid;place-items:center;color:rgba(255,255,255,.34)}
.${P} .sl svg{width:44%;height:44%;fill:currentColor;pointer-events:none}
.${P} .sl svg.ic{fill:none;stroke:currentColor}
#board.${P} .cd.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 24%,transparent),0 0 0 1px rgba(0,0,0,.3)!important}
#board.${P} .cd.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),0 0 0 2.5px var(--hint)!important}
.${P} .no{animation:${P}no .32s ease}
@keyframes ${P}no{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media(prefers-reduced-motion:reduce){.${P} .no{animation:none}}`;

/* ---------- règles ---------- */
const top=a=>a[a.length-1];
const isRed=c=>((c/13|0)&1)===1;
const canF=(st,c)=>st.f[c/13|0]===c%13;
function fits(st,c,k){const col=st.t[k];if(!col.length)return c%13===12;const t=top(col);return t%13===c%13+1&&isRed(t)!==isRed(c)}
/* colonne d'arrivée : d'abord une colonne non vide, sinon une colonne vide (si noEmpty est faux) ; −1 si aucune */
function tabDest(st,c,from,noEmpty){let e=-1;for(let k=0;k<7;k++){if(k===from||!fits(st,c,k))continue;if(st.t[k].length)return k;if(e<0&&!noEmpty)e=k}return e}
/* coup : {fz:'W'|'F'|'T', fk, fj, tz:'F'|'T', tk} */
function tapWaste(st){
  if(!st.w.length)return null;
  const c=top(st.w);
  if(canF(st,c))return{fz:'W',tz:'F'};
  const d=tabDest(st,c,-1,false);
  return d<0?null:{fz:'W',tz:'T',tk:d};
}
function tapFound(st,s){
  if(!st.f[s])return null;
  const d=tabDest(st,s*13+st.f[s]-1,-1,false);
  return d<0?null:{fz:'F',fk:s,tz:'T',tk:d};
}
function tapTab(st,k,j){
  const col=st.t[k];if(j<st.d[k]||j>=col.length)return null;
  const c=col[j];
  if(j===col.length-1&&canF(st,c))return{fz:'T',fk:k,fj:j,tz:'F'};
  const d=tabDest(st,c,k,j===0);
  return d<0?null:{fz:'T',fk:k,fj:j,tz:'T',tk:d};
}
function take(st,m){
  if(m.fz==='W')return[st.w.pop()];
  if(m.fz==='F'){st.f[m.fk]--;return[m.fk*13+st.f[m.fk]]}
  const col=st.t[m.fk],cs=col.splice(m.fj);
  if(col.length&&col.length===st.d[m.fk])st.d[m.fk]--;
  return cs;
}
function put(st,m,cs){if(m.tz==='F')st.f[cs[0]/13|0]++;else st.t[m.tk].push(...cs)}
const doneCount=st=>st.f[0]+st.f[1]+st.f[2]+st.f[3];
const canFinish=st=>!st.s.length&&!st.w.length&&st.d.every(x=>!x)&&doneCount(st)<52;

/* ---------- actions (sans dessin : l'appelant dessine) ---------- */
function playCore(S,m){CT.snap();const st=S.st;put(st,m,take(st,m));st.mv++;return true}
function drawCore(S){
  const st=S.st;
  if(!st.s.length&&!st.w.length)return false;
  CT.snap();
  if(st.s.length){for(let q=Math.min(S.p.draw,st.s.length);q>0;q--)st.w.push(st.s.pop())}
  else{st.s=st.w.reverse();st.w=[]}
  st.mv++;return true;
}
function finishCore(S){
  const st=S.st;if(!canFinish(st))return false;
  CT.snap();
  for(let moved=true;moved;){
    moved=false;
    for(const col of st.t)if(col.length&&canF(st,top(col))){st.f[top(col)/13|0]++;col.pop();st.mv++;moved=true}
  }
  return true;
}
function after(S){CT.render();CT.save();CT.check()}

/* ---------- aide graduée ---------- */
const cName=c=>`<b>${RN[c%13]} de ${SN[c/13|0]}</b>`;
const theC=c=>{const r=c%13;return(r===0?'l’':r===11?'la ':'le ')+cName(c)};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const q=k=>`[data-q="${k}"]`;
const colSel=k=>`[data-col="${k}"]`;
const runSel=(st,k,j)=>st.t[k].slice(j).map(c=>q('c'+c)).join(',');
function destKey(st,m,c){
  if(m.tz==='F'){const s=c/13|0;return st.f[s]?'c'+(s*13+st.f[s]-1):'F'+s}
  const d=st.t[m.tk];return d.length?'c'+top(d):'T'+m.tk;
}
function destText(st,m,c){
  if(m.tz==='F')return 'sur sa fondation';
  const d=st.t[m.tk];
  return d.length?`sur ${theC(top(d))} (colonne ${m.tk+1})`:`dans la colonne vide (colonne ${m.tk+1})`;
}
const play=m=>S=>playCore(S,m);
function explain(S){
  const st=S.st,T=st.t,D=st.d;
  if(canFinish(st))return{steps:[
    {text:'Toutes les cartes sont visibles et le talon est épuisé : la partie est gagnée d’avance. Le bouton <b>Terminer</b> range le reste.'}
  ],apply:S=>finishCore(S),label:'Terminer'};
  /* 1. retourner une carte cachée */
  for(let k=0;k<7;k++){
    if(!D[k]||T[k].length<=D[k])continue;
    const j=D[k],c=T[k][j],last=j===T[k].length-1;
    let m=null;
    if(last&&canF(st,c))m={fz:'T',fk:k,fj:j,tz:'F'};
    else{const d=tabDest(st,c,k,false);if(d>=0)m={fz:'T',fk:k,fj:j,tz:'T',tk:d}}
    if(!m)continue;
    const run=runSel(st,k,j);
    return{steps:[
      {text:`Une carte cachée peut être retournée dans la <b>colonne ${k+1}</b>.`,selZone:colSel(k)},
      {text:last?`La seule carte visible de cette colonne, ${theC(c)}, peut partir ailleurs.`:`Il faut déplacer toute la suite qui commence par ${theC(c)} : cherchez une carte d’un rang au-dessus et de l’autre couleur.`,selZone:colSel(k),selFocus:run},
      {text:`${last?'Posez-la':'Posez cette suite'} ${destText(st,m,c)}.`,selZone:run,selFocus:q(destKey(st,m,c))}
    ],apply:play(m)};
  }
  /* 2. monter une carte sur les fondations */
  let fm=null;
  if(st.w.length&&canF(st,top(st.w)))fm={fz:'W',tz:'F',c:top(st.w),where:'sur la défausse'};
  else for(let k=0;k<7;k++)if(T[k].length&&canF(st,top(T[k]))){fm={fz:'T',fk:k,fj:T[k].length-1,tz:'F',c:top(T[k]),where:`au bout de la colonne ${k+1}`};break}
  if(fm){
    const c=fm.c;
    return{steps:[
      {text:'Une carte visible peut monter sur les fondations : il faut l’as d’une enseigne, ou la carte qui suit celle déjà posée.',selZone:'[data-z="F"]'},
      {text:`C’est ${theC(c)}, ${fm.where}.`,selFocus:q('c'+c)},
      {text:'Posez-la sur sa fondation.',selZone:q('c'+c),selFocus:q(destKey(st,fm,c))}
    ],apply:play(fm)};
  }
  /* 3. carte de la défausse vers une colonne */
  if(st.w.length){
    const c=top(st.w),d=tabDest(st,c,-1,false);
    if(d>=0){
      const m={fz:'W',tz:'T',tk:d};
      return{steps:[
        {text:'La carte du dessus de la défausse peut rejoindre les colonnes.',selZone:'[data-z="W"]'},
        {text:c%13===12?`${cap(theC(c))} peut occuper une colonne vide.`:`${cap(theC(c))} se pose sur une carte d’un rang au-dessus et de l’autre couleur.`,selFocus:q('c'+c)},
        {text:`Posez-la ${destText(st,m,c)}.`,selZone:q('c'+c),selFocus:q(destKey(st,m,c))}
      ],apply:play(m)};
    }
  }
  /* 4. vider une colonne pour un roi qui attend */
  let king='';
  if(st.w.length&&top(st.w)%13===12)king=q('c'+top(st.w));
  else for(let k=0;k<7;k++)if(D[k]>0&&T[k].length>D[k]&&T[k][D[k]]%13===12){king=q('c'+T[k][D[k]]);break}
  if(king&&!T.some(c=>!c.length))for(let k=0;k<7;k++){
    if(D[k]||!T[k].length||T[k][0]%13===12)continue;
    const c=T[k][0],d=tabDest(st,c,k,true);if(d<0)continue;
    const m={fz:'T',fk:k,fj:0,tz:'T',tk:d},run=runSel(st,k,0);
    return{steps:[
      {text:'Un roi attend une colonne vide, et l’une des colonnes peut être vidée.',selFocus:king},
      {text:`La <b>colonne ${k+1}</b> ne cache aucune carte : déplacez-la en entier, à partir de ${theC(c)}.`,selZone:colSel(k),selFocus:run},
      {text:`Posez-la ${destText(st,m,c)}.`,selZone:run,selFocus:q(destKey(st,m,c))}
    ],apply:play(m)};
  }
  /* 5. dégager une carte qui pourrait monter sur les fondations */
  for(let k=0;k<7;k++)for(let j=D[k]+1;j<T[k].length;j++){
    if(!canF(st,T[k][j-1]))continue;
    const c=T[k][j],d=tabDest(st,c,k,false);if(d<0)continue;
    const m={fz:'T',fk:k,fj:j,tz:'T',tk:d},b=T[k][j-1],run=runSel(st,k,j);
    return{steps:[
      {text:`Dans la <b>colonne ${k+1}</b>, une carte pourrait monter sur les fondations, mais d’autres cartes la recouvrent.`,selZone:colSel(k)},
      {text:`${cap(theC(b))} ne peut pas encore partir : la suite qui commence par ${theC(c)} la recouvre.`,selZone:run,selFocus:q('c'+b)},
      {text:`Déplacez cette suite ${destText(st,m,c)}.`,selZone:run,selFocus:q(destKey(st,m,c))}
    ],apply:play(m)};
  }
  /* 6. tirer du talon */
  if(st.s.length||st.w.length){
    const pool=st.s.concat(st.w);
    if(pool.some(c=>canF(st,c)||tabDest(st,c,-1,false)>=0))return{steps:[
      {text:'Aucun coup utile parmi les cartes visibles des colonnes.',selZone:'[data-col]'},
      {text:st.s.length?'Tirez du talon : une carte utile peut en sortir.':'Le talon est vide : touchez-le pour y remettre la défausse, puis tirez.',selFocus:q('S')}
    ],apply:S=>drawCore(S),label:st.s.length?'Tirer':'Remettre la défausse'};
  }
  return{steps:[{text:'Plus de coup utile : annulez quelques coups (bouton Annuler) ou recommencez la donne.'}]};
}

/* ---------- dessin ---------- */
const cls=key=>NO&&NO===key?' no':'';
const pos=(x,y)=>`left:${Math.round(x)}px;top:${Math.round(y)}px`;
function face(c,x,y,attr,key){
  const s=c/13|0,r=c%13;
  return `<div class="cd ${s&1?'rd':'nr'}${r>9?' fg':''}${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}"><span class="ix">${r===9?'<b class="dx">10</b>':`<b>${RK[r]}</b>`}<svg aria-hidden="true"><use href="#cs-${s}"/></svg></span>${r>9?`<svg class="co" aria-hidden="true"><use href="#cs-${r}"/></svg>`:''}<svg class="pp" aria-hidden="true"><use href="#cs-${s}"/></svg></div>`;
}
const back=(x,y,attr,key,inner='')=>`<div class="cd dn${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}">${inner}</div>`;
const slot=(x,y,attr,key,inner='')=>`<div class="sl${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}">${inner}</div>`;
function render(S){
  const st=S.st,{cw,ch,g,pad,bh}=L,X=k=>pad+k*(cw+g);let h='';
  /* talon */
  if(st.s.length)h+=back(X(0),pad,'data-z="S"','S',`<i class="nb">${st.s.length}</i>`);
  else h+=slot(X(0),pad,'data-z="S"','S',st.w.length?CT.ic('u-restart'):'');
  /* défausse : la dernière carte, ou les trois dernières en éventail (tirage 3) */
  const nW=st.w.length,show=Math.min(nW,S.p.draw===3?3:1),ox=Math.floor((cw+g)/2);
  if(!nW)h+=`<div class="sl" data-z="W" style="${pos(X(1),pad)}"></div>`;
  for(let q=0;q<show;q++){const c=st.w[nW-show+q];h+=face(c,X(1)+q*ox,pad,'data-z="W"','c'+c)}
  /* fondations */
  for(let s=0;s<4;s++){
    const n=st.f[s];
    h+=n?face(s*13+n-1,X(3+s),pad,`data-z="F" data-k="${s}"`,'c'+(s*13+n-1))
        :slot(X(3+s),pad,`data-z="F" data-k="${s}"`,'F'+s,`<svg aria-hidden="true"><use href="#cs-${s}"/></svg>`);
  }
  /* colonnes, resserrées si elles dépassent la place */
  const y0=pad+ch+Math.max(2*g,Math.round(ch*.16)),avail=bh-pad-y0-ch,fd0=Math.round(ch*.12),fu0=Math.round(ch*.3);
  for(let k=0;k<7;k++){
    const col=st.t[k],nd=st.d[k],nu=col.length-nd;
    if(!col.length){h+=slot(X(k),y0,`data-z="E" data-col="${k}"`,'T'+k);continue}
    let fd=fd0,fu=fu0;
    if(nd*fd+(nu-1)*fu>avail){
      fd=Math.min(fd0,Math.max(3,Math.round(ch*.06)));
      if(nu>1)fu=Math.max(8,Math.min(fu0,(avail-nd*fd)/(nu-1)));
      if(nd&&nd*fd+(nu-1)*fu>avail)fd=Math.max(2,(avail-(nu-1)*fu)/nd);
    }
    let y=y0;
    for(let j=0;j<col.length;j++){
      const c=col[j];
      if(j<nd){h+=back(X(k),y,`data-z="D" data-col="${k}"`,'d'+c);y+=fd}
      else{h+=face(c,X(k),y,`data-z="T" data-k="${k}" data-j="${j}" data-col="${k}"`,'c'+c);y+=fu}
    }
  }
  CT.board.className='kl'+(S.done?' won':'');CT.board.innerHTML=h;NO='';
  const m=st.mv;
  CT.sub(`${CT.LL(spec,S.diff)} · ${m} coup${m>1?'s':''} joué${m>1?'s':''}`);
}
function fit(S,W,H){
  const g=W<420?4:6,pad=g;
  let cw=Math.floor((W-2*pad-6*g)/7);
  cw=Math.max(28,Math.min(cw,88,Math.floor((H-2*pad)/(1.4*3.6))));
  const ch=Math.round(cw*1.4),bh=Math.max(Math.floor(H),ch*3);
  L={cw,ch,g,pad,bh};
  CT.board.style.cssText=`width:${7*cw+6*g+2*pad}px;height:${bh}px;--cw:${cw}px;--ch:${ch}px`;
}
function down(S,e){
  const el=e.target.closest('[data-z]');if(!el||!CT.board.contains(el))return;
  const z=el.dataset.z,k=+el.dataset.k,j=+el.dataset.j,st=S.st;
  if(z==='S'){if(drawCore(S))after(S);else{NO='S';CT.render()}return}
  let m=null;
  if(z==='W')m=tapWaste(st);
  else if(z==='F')m=tapFound(st,k);
  else if(z==='T')m=tapTab(st,k,j);
  if(!m){NO=el.dataset.q||'';CT.render();return}
  playCore(S,m);after(S);
}

/* ---------- donnes gagnables ----------
   Un joueur simulé, qui ne voit que les cartes visibles, joue la donne : il découvre les cartes cachées en priorité, monte les cartes
   sans risque, ne vide une colonne que pour un roi, tourne le talon sinon. Une donne est retenue s'il la gagne au moins deux fois. */
const start=dk=>{const t=[];let i=0;for(let k=0;k<7;k++){t.push(dk.slice(i,i+k+1));i+=k+1}return{s:dk.slice(i),w:[],f:[0,0,0,0],t,d:range(7),mv:0}};
function humanPlay(deck,draw){
  const st=start(deck);let idle=0,passes=0;
  const safeF=c=>{const r=c%13,o=isRed(c)?[0,2]:[1,3];return r<2||(st.f[o[0]]>=r&&st.f[o[1]]>=r)};
  for(let n=0;n<900;n++){
    const M=[],kings=st.w.concat(st.t.flatMap((c,k)=>st.d[k]?c.slice(st.d[k]):[])).some(c=>c%13===12);
    st.t.forEach((col,k)=>{
      if(!col.length)return;
      const c=top(col),d=st.d[k];
      if(canF(st,c))M.push([safeF(c)?100:col.length-1===d&&d?70:idle>1?24:4,{fz:'T',fk:k,fj:col.length-1,tz:'F'}]);
      const h=col[d];
      for(let q=0;q<7;q++){
        if(q===k||!fits(st,h,q))continue;
        if(!st.t[q].length&&!d)continue;
        M.push([d?60+d*3:kings?34:3,{fz:'T',fk:k,fj:d,tz:'T',tk:q}]);
        break;
      }
      /* déplacer une partie de suite pour libérer une carte qui peut monter */
      for(let j=d+1;j<col.length;j++)if(canF(st,col[j-1]))for(let q=0;q<7;q++)if(q!==k&&st.t[q].length&&fits(st,col[j],q)){M.push([safeF(col[j-1])?52:14,{fz:'T',fk:k,fj:j,tz:'T',tk:q}]);break}
    });
    if(st.w.length){
      const c=top(st.w);
      if(canF(st,c))M.push([safeF(c)?95:26,{fz:'W',tz:'F'}]);
      const q=tabDest(st,c,-1,false);if(q>=0)M.push([c%13===12?50:st.t.some((z,k)=>st.d[k]&&z.length&&fits({t:[[c]],f:st.f},z[st.d[k]],0))?46:28,{fz:'W',tz:'T',tk:q}]);
    }
    let best=null,bv=-1;for(const [v,m] of M){const x=v+Math.random()*9;if(x>bv){bv=x;best=m}}
    if(best&&bv>=12+(idle?-6:0)){
      put(st,best,take(st,best));if(bv>22){idle=0;passes=0}
      if(doneCount(st)===52)return true;continue;
    }
    if(!st.s.length&&!st.w.length){if(!best)return false;put(st,best,take(st,best));if(++idle>8)return false;continue}
    if(st.s.length)for(let q=Math.min(draw,st.s.length);q>0;q--)st.w.push(st.s.pop());
    else{st.s=st.w.reverse();st.w=[];idle++;if(++passes>4)return false}
  }
  return false;
}
function goodDeal(draw){
  const t0=Date.now();let best=null,bw=-1;
  for(let at=0;at<3000;at++){
    const deck=shuffle(range(52));let w=0;
    for(let k=0;k<24&&w<2;k++){if(k===12&&!w)break;if(humanPlay(deck,draw))w++}
    if(w>bw){bw=w;best=deck}
    if(bw>=2||(bw>0&&Date.now()-t0>1500)||Date.now()-t0>20000)break;
  }
  return best;
}

const spec={
  name:'Klondike',alias:'Patience',fam:'cartes',ord:1,pal:'forest',noun:'partie',
  levels:[['t1','Tirage 1'],['t3','Tirage 3']],
  rule:'Montez les quatre enseignes de l’as au roi sur les fondations, en rangeant les colonnes en suites alternées rouge et noir.',
  rules:`<ul><li>Sept colonnes : au départ, seule la dernière carte de chacune est visible.</li><li>Dans les colonnes, une carte se pose sur une carte de rang immédiatement supérieur et de l’autre couleur (un 6 rouge sur un 7 noir). Une suite rangée se déplace d’un bloc.</li><li>Seul un roi, ou une suite qui commence par un roi, peut occuper une colonne vide.</li><li>Les fondations se montent par enseigne : as (A), 2 à 10, valet (V), dame (D), roi (R).</li><li>Le talon donne une carte (tirage 1) ou trois (tirage 3) ; seule la carte du dessus de la défausse se joue. Talon vide : la défausse y retourne, autant de fois qu’il le faut.</li></ul><p>Touchez une carte pour la jouer : elle part sur sa fondation si elle le peut, sinon sur une colonne qui l’accepte, de préférence non vide. Touchez le talon pour tirer, ou pour remettre la défausse quand il est vide. Une carte cachée se retourne d’elle-même. Quand le talon et la défausse sont vides et toutes les cartes visibles, le bouton Terminer range le reste.</p><p>Indice : une piste d’abord (où regarder), puis la carte, puis sa destination ; « Montrer le coup » le joue, mais la partie ne compte plus pour le record.</p><p>Chaque donne proposée est gagnable : elle a été gagnée au moins une fois, sans regarder les cartes cachées. Elle peut quand même se perdre selon vos choix.</p>`,
  vignette:`<defs><radialGradient id="v-klondike-b" cx=".5" cy=".35" r=".85"><stop stop-color="#2f9a68"/><stop offset="1" stop-color="#0b3a26"/></radialGradient><linearGradient id="v-klondike-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffffb"/><stop offset="1" stop-color="#efe6d0"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-klondike-b)"/><g transform="translate(28 54) rotate(-20)"><rect x="-17" y="-21.64" width="34" height="48.28" rx="4" fill="#000" fill-opacity=".35"/><rect x="-17" y="-24.14" width="34" height="48.28" rx="4" fill="url(#v-klondike-c)"/><text x="-9.5" y="-11.64" font-size="12" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#1d2024">A</text><path transform="translate(-10.54 -4.42) scale(0.88)" d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z" fill="#1d2024"/></g><g transform="translate(46 48) rotate(-3)"><rect x="-17" y="-21.64" width="34" height="48.28" rx="4" fill="#000" fill-opacity=".35"/><rect x="-17" y="-24.14" width="34" height="48.28" rx="4" fill="url(#v-klondike-c)"/><text x="-9.5" y="-11.64" font-size="12" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#cf2430">R</text><path transform="translate(-10.54 -4.42) scale(0.88)" d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z" fill="#cf2430"/></g><g transform="translate(65 52) rotate(15)"><rect x="-17" y="-21.64" width="34" height="48.28" rx="4" fill="#000" fill-opacity=".35"/><rect x="-17" y="-24.14" width="34" height="48.28" rx="4" fill="url(#v-klondike-c)"/><text x="-9.5" y="-11.64" font-size="12" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#cf2430">7</text><path transform="translate(-10.54 -4.42) scale(0.88)" d="M12 1.8 20 12l-8 10.2L4 12z" fill="#cf2430"/></g>`,
  glyph:`<rect x="7" y="9" width="21" height="29" rx="3.5" fill="#fff" fill-opacity=".5" transform="rotate(-14 17.5 23.5)"/><rect x="19" y="10" width="21" height="29" rx="3.5" fill="#fff"/><path transform="translate(22.5 17) scale(.58)" d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z" fill="var(--field)"/>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(cardCss('kl'));if(!document.getElementById('cs-0'))ct.sprite(SUITS)},
  gen:d=>{const draw=d==='t3'?3:1;return{deck:goodDeal(draw),draw}},
  init:p=>{
    const t=[],dk=p.deck;let i=0;
    for(let k=0;k<7;k++){t.push(dk.slice(i,i+k+1));i+=k+1}
    return{st:{s:dk.slice(i),w:[],f:[0,0,0,0],t,d:range(7),mv:0}};
  },
  render,fit,down,explain,
  toolsLive:true,
  tools:(S,{undo,hint})=>`<div class="trow">${undo}${hint}${canFinish(S.st)?CT.gb('finish','u-check','Terminer'):''}</div>`,
  act(S,nom){if(nom==='finish'&&finishCore(S))after(S)},
  won:S=>doneCount(S.st)===52
};
(window.CTQ=window.CTQ||[]).push(['klondike',spec]);
})();
