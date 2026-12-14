/* Casse-tête : Klondike (patience à sept colonnes). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..51 = enseigne×13 + (rang−1) ; enseignes 0 pique, 1 cœur, 2 trèfle, 3 carreau (impaire = rouge).
   État S.st : s talon (dessus = fin), w défausse (dessus = fin), f[enseigne] = nombre de cartes montées,
   t[7] colonnes (bas → haut), d[7] = nombre de cartes cachées au bas de chaque colonne, mv = coups joués. */
(()=>{
let CT,FL=null,NO='',L={cw:40,ch:56,g:4,pad:4,bh:400};
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const SUITS=`<symbol id="cs-0" viewBox="0 0 24 24"><path d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z"/></symbol>
<symbol id="cs-1" viewBox="0 0 24 24"><path d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z"/></symbol>
<symbol id="cs-2" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.6"/><circle cx="6.9" cy="14.2" r="4.6"/><circle cx="17.1" cy="14.2" r="4.6"/><circle cx="12" cy="12.4" r="2.8"/><path d="M12 12l-2.4 10h4.8z"/></symbol>
<symbol id="cs-3" viewBox="0 0 24 24"><path d="M12 1.8 20 12l-8 10.2L4 12z"/></symbol>`;
const cardCss=P=>`.${P}{position:relative;border-radius:14px;background:color-mix(in srgb,var(--acc) 15%,var(--bg));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--acc) 22%,transparent)}
.${P} .cd,.${P} .sl{position:absolute;width:var(--cw);height:var(--ch);border-radius:calc(var(--cw)*.12)}
.${P} .cd{background:light-dark(#fffefa,#e9e5dc);color:#1d2024;overflow:hidden;box-shadow:0 0 0 1px light-dark(rgba(25,35,30,.22),rgba(0,0,0,.6)),0 1px 3px rgba(0,0,0,.18)}
.${P} .rd{color:#c4232d}
.${P} .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.05);display:flex;align-items:center;gap:calc(var(--cw)*.02);font:600 calc(var(--cw)*.32)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.${P} .ix b{font-weight:600}
.${P} .ix .dx{font-size:.86em;letter-spacing:-.1em;margin-right:.08em}
.${P} .ix svg{width:calc(var(--cw)*.24);height:calc(var(--cw)*.24);fill:currentColor;flex:none}
.${P} .pp{position:absolute;left:calc(var(--cw)*.2);top:calc(var(--ch)*.4);width:calc(var(--cw)*.6);height:calc(var(--cw)*.6);fill:currentColor;pointer-events:none}
.${P} .fg .pp{left:calc(var(--cw)*.3);top:calc(var(--ch)*.5);width:calc(var(--cw)*.4);height:calc(var(--cw)*.4)}
.${P} .fg::after{content:"";position:absolute;left:14%;right:14%;top:38%;bottom:7%;border:1.5px solid currentColor;border-radius:calc(var(--cw)*.08);opacity:.4;pointer-events:none}
.${P} .dn{background:repeating-linear-gradient(45deg,rgba(255,255,255,.14) 0 3px,transparent 3px 7px),var(--acc);box-shadow:inset 0 0 0 calc(var(--cw)*.06) var(--acc),inset 0 0 0 calc(var(--cw)*.06 + 1.5px) rgba(255,255,255,.5),0 0 0 1px rgba(0,0,0,.3),0 1px 3px rgba(0,0,0,.18)}
.${P} .nb{position:absolute;right:calc(var(--cw)*.1);bottom:calc(var(--cw)*.08);font:600 calc(var(--cw)*.26)/1 Outfit,system-ui,sans-serif;font-style:normal;color:#fff;opacity:.9;pointer-events:none}
.${P} .sl{border:1.5px dashed color-mix(in srgb,var(--ink) 26%,transparent);display:grid;place-items:center;color:color-mix(in srgb,var(--ink) 24%,transparent)}
.${P} .sl svg{width:44%;height:44%;fill:currentColor;pointer-events:none}
.${P} .sl svg.ic{fill:none;stroke:currentColor}
.${P} .hl{animation:${P}hl .8s ease 3}
@keyframes ${P}hl{50%{box-shadow:0 0 0 3px var(--tent),0 0 14px var(--tent)}}
.${P} .no{animation:${P}no .32s ease}
@keyframes ${P}no{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media(prefers-reduced-motion:reduce){.${P} .hl{animation:none;box-shadow:0 0 0 3px var(--tent)}.${P} .no{animation:none}}`;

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

/* ---------- indice ---------- */
function hintMove(st){
  const T=st.t,D=st.d;
  if(st.w.length&&canF(st,top(st.w)))return{fz:'W',tz:'F'};
  for(let k=0;k<7;k++)if(T[k].length&&canF(st,top(T[k])))return{fz:'T',fk:k,fj:T[k].length-1,tz:'F'};
  for(let k=0;k<7;k++)if(D[k]>0&&T[k].length>D[k]){const d=tabDest(st,T[k][D[k]],k,false);if(d>=0)return{fz:'T',fk:k,fj:D[k],tz:'T',tk:d}}
  if(st.w.length){const d=tabDest(st,top(st.w),-1,false);if(d>=0)return{fz:'W',tz:'T',tk:d}}
  for(let k=0;k<7;k++)for(let j=D[k]+1;j<T[k].length;j++)if(canF(st,T[k][j-1])){const d=tabDest(st,T[k][j],k,false);if(d>=0)return{fz:'T',fk:k,fj:j,tz:'T',tk:d}}
  if(st.s.length||st.w.length){
    const pool=st.s.concat(st.w);
    if(pool.some(c=>canF(st,c)||tabDest(st,c,-1,false)>=0))return{draw:true};
  }
  return null;
}
function hintKeys(st,m){
  if(m.draw)return['S'];
  const c=m.fz==='W'?top(st.w):st.t[m.fk][m.fj],o=['c'+c];
  if(m.tz==='F'){const s=c/13|0;o.push(st.f[s]?'c'+(s*13+st.f[s]-1):'F'+s)}
  else{const d=st.t[m.tk];o.push(d.length?'c'+top(d):'T'+m.tk)}
  return o;
}

/* ---------- actions ---------- */
function after(S){CT.render();CT.save();CT.check()}
function draw(S){
  const st=S.st;
  if(!st.s.length&&!st.w.length){NO='S';CT.render();return}
  CT.snap();
  if(st.s.length){for(let q=Math.min(S.p.draw,st.s.length);q>0;q--)st.w.push(st.s.pop())}
  else{st.s=st.w.reverse();st.w=[]}
  st.mv++;after(S);
}
function finishAll(S){
  const st=S.st;if(!canFinish(st))return;
  CT.snap();
  for(let moved=true;moved;){
    moved=false;
    for(const col of st.t)if(col.length&&canF(st,top(col))){st.f[top(col)/13|0]++;col.pop();st.mv++;moved=true}
  }
  after(S);
}

/* ---------- dessin ---------- */
const cls=key=>(FL&&FL.includes(key)?' hl':'')+(NO&&NO===key?' no':'');
const pos=(x,y)=>`left:${Math.round(x)}px;top:${Math.round(y)}px`;
function face(c,x,y,attr,key){
  const s=c/13|0,r=c%13;
  return `<div class="cd ${s&1?'rd':'nr'}${r>9?' fg':''}${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}"><span class="ix">${r===9?'<b class="dx">10</b>':`<b>${RK[r]}</b>`}<svg aria-hidden="true"><use href="#cs-${s}"/></svg></span><svg class="pp" aria-hidden="true"><use href="#cs-${s}"/></svg></div>`;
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
  if(!nW)h+=`<div class="sl" style="${pos(X(1),pad)}"></div>`;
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
    if(!col.length){h+=slot(X(k),y0,'data-z="E"','T'+k);continue}
    let fd=fd0,fu=fu0;
    if(nd*fd+(nu-1)*fu>avail){
      fd=Math.min(fd0,Math.max(3,Math.round(ch*.06)));
      if(nu>1)fu=Math.max(8,Math.min(fu0,(avail-nd*fd)/(nu-1)));
      if(nd&&nd*fd+(nu-1)*fu>avail)fd=Math.max(2,(avail-(nu-1)*fu)/nd);
    }
    let y=y0;
    for(let j=0;j<col.length;j++){
      const c=col[j];
      if(j<nd){h+=back(X(k),y,'data-z="D"','d'+c);y+=fd}
      else{h+=face(c,X(k),y,`data-z="T" data-k="${k}" data-j="${j}"`,'c'+c);y+=fu}
    }
  }
  CT.board.className='kl'+(S.done?' won':'');CT.board.innerHTML=h;FL=null;NO='';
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
  if(z==='S'){draw(S);return}
  let m=null;
  if(z==='W')m=tapWaste(st);
  else if(z==='F')m=tapFound(st,k);
  else if(z==='T')m=tapTab(st,k,j);
  if(!m){NO=el.dataset.q||'';CT.render();return}
  CT.snap();put(st,m,take(st,m));st.mv++;after(S);
}

const spec={
  name:'Klondike',alias:'Patience',fam:'cartes',ord:1,pal:'forest',noun:'partie',
  levels:[['t1','Tirage 1'],['t3','Tirage 3']],
  rule:'Montez les quatre enseignes de l’as au roi sur les fondations, en rangeant les colonnes en suites alternées rouge et noir.',
  rules:`<ul><li>Sept colonnes : au départ, seule la dernière carte de chacune est visible.</li><li>Dans les colonnes, une carte se pose sur une carte de rang immédiatement supérieur et de l’autre couleur (un 6 rouge sur un 7 noir). Une suite rangée se déplace d’un bloc.</li><li>Seul un roi, ou une suite qui commence par un roi, peut occuper une colonne vide.</li><li>Les fondations se montent par enseigne : as (A), 2 à 10, valet (V), dame (D), roi (R).</li><li>Le talon donne une carte (tirage 1) ou trois (tirage 3) ; seule la carte du dessus de la défausse se joue. Talon vide : la défausse y retourne, autant de fois qu’il le faut.</li><li>La donne est aléatoire : certaines parties ne peuvent pas être gagnées.</li></ul><p>Touchez une carte pour la jouer : elle part sur sa fondation si elle le peut, sinon sur une colonne qui l’accepte, de préférence non vide. Touchez le talon pour tirer, ou pour remettre la défausse quand il est vide. Une carte cachée se retourne d’elle-même. Quand le talon et la défausse sont vides et toutes les cartes visibles, le bouton Terminer range le reste. Indice fait clignoter un coup utile.</p>`,
  glyph:`<rect x="7" y="9" width="21" height="29" rx="3.5" fill="#fff" fill-opacity=".5" transform="rotate(-14 17.5 23.5)"/><rect x="19" y="10" width="21" height="29" rx="3.5" fill="#fff"/><path transform="translate(22.5 17) scale(.58)" d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z" fill="var(--field)"/>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(cardCss('kl'));if(!document.getElementById('cs-0'))ct.sprite(SUITS)},
  gen:d=>({deck:shuffle(range(52)),draw:d==='t3'?3:1}),
  init:p=>{
    const t=[],dk=p.deck;let i=0;
    for(let k=0;k<7;k++){t.push(dk.slice(i,i+k+1));i+=k+1}
    return{st:{s:dk.slice(i),w:[],f:[0,0,0,0],t,d:range(7),mv:0}};
  },
  render,fit,down,
  hint(S){
    const m=hintMove(S.st);
    if(!m){CT.sub('Aucun coup utile trouvé.');return false}
    FL=hintKeys(S.st,m);return true;
  },
  toolsLive:true,
  tools:(S,{undo,hint})=>`<div class="trow">${undo}${hint}${canFinish(S.st)?CT.gb('finish','u-check','Terminer'):''}</div>`,
  act(S,nom){if(nom==='finish')finishAll(S)},
  won:S=>doneCount(S.st)===52
};
(window.CTQ=window.CTQ||[]).push(['klondike',spec]);
})();
