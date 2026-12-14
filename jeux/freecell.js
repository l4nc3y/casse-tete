/* Casse-tête : FreeCell (huit colonnes, cellules libres). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..51 = enseigne×13 + (rang−1) ; enseignes 0 pique, 1 cœur, 2 trèfle, 3 carreau (impaire = rouge).
   État S.st : c cellules (−1 = libre), f[enseigne] = nombre de cartes montées, t[8] colonnes (bas → haut), mv = coups joués. */
(()=>{
let CT,FL=null,NO='',L={cw:38,ch:53,g:3,pad:4,bh:400};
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
.${P} .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.05);display:flex;align-items:center;gap:calc(var(--cw)*.02);font:600 calc(var(--cw)*.34)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.${P} .ix b{font-weight:600}
.${P} .ix .dx{font-size:.86em;letter-spacing:-.1em;margin-right:.08em}
.${P} .ix svg{width:calc(var(--cw)*.25);height:calc(var(--cw)*.25);fill:currentColor;flex:none}
.${P} .pp{position:absolute;left:calc(var(--cw)*.2);top:calc(var(--ch)*.4);width:calc(var(--cw)*.6);height:calc(var(--cw)*.6);fill:currentColor;pointer-events:none}
.${P} .fg .pp{left:calc(var(--cw)*.3);top:calc(var(--ch)*.5);width:calc(var(--cw)*.4);height:calc(var(--cw)*.4)}
.${P} .fg::after{content:"";position:absolute;left:14%;right:14%;top:38%;bottom:7%;border:1.5px solid currentColor;border-radius:calc(var(--cw)*.08);opacity:.4;pointer-events:none}
.${P} .sl{border:1.5px dashed color-mix(in srgb,var(--ink) 26%,transparent);display:grid;place-items:center;color:color-mix(in srgb,var(--ink) 24%,transparent)}
.${P} .sl.cell{border-style:solid;background:color-mix(in srgb,var(--acc) 10%,transparent)}
.${P} .sl svg{width:44%;height:44%;fill:currentColor;pointer-events:none}
.${P} .hl{animation:${P}hl .8s ease 3}
@keyframes ${P}hl{50%{box-shadow:0 0 0 3px var(--tent),0 0 14px var(--tent)}}
.${P} .no{animation:${P}no .32s ease}
@keyframes ${P}no{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media(prefers-reduced-motion:reduce){.${P} .hl{animation:none;box-shadow:0 0 0 3px var(--tent)}.${P} .no{animation:none}}`;

/* ---------- règles ---------- */
const top=a=>a[a.length-1];
const isRed=c=>((c/13|0)&1)===1;
const canF=(st,c)=>st.f[c/13|0]===c%13;
const onto=(a,b)=>b%13===a%13+1&&isRed(a)!==isRed(b); /* la carte a peut se poser sur la carte b */
const freeC=st=>st.c.filter(x=>x<0).length;
const emptyT=st=>st.t.filter(c=>!c.length).length;
/* envoi automatique sans risque : rang ≤ 2, ou les deux fondations de l'autre couleur au rang − 1 au moins */
function safe(st,c){
  const r=c%13;if(r<=1)return true;
  const o=isRed(c)?[0,2]:[1,3];
  return st.f[o[0]]>=r&&st.f[o[1]]>=r;
}
function autoPlay(st){
  for(let moved=true;moved;){
    moved=false;
    for(let i=0;i<st.c.length;i++){const c=st.c[i];if(c>=0&&canF(st,c)&&safe(st,c)){st.f[c/13|0]++;st.c[i]=-1;moved=true}}
    for(const col of st.t)if(col.length&&canF(st,top(col))&&safe(st,top(col))){st.f[top(col)/13|0]++;col.pop();moved=true}
  }
}
/* début de la suite rangée qui termine la colonne */
function runStart(col){let s=col.length-1;while(s>0&&onto(col[s],col[s-1]))s--;return s}
/* déplacements de suites de la colonne k (départ ≥ i) vers les autres colonnes, capacité comprise */
function colMoves(st,k,i){
  const col=st.t[k],out=[];if(!col.length)return out;
  const fc=freeC(st),et=emptyT(st);
  for(let s=Math.max(i,runStart(col));s<col.length;s++){
    const len=col.length-s,c=col[s];
    for(let j=0;j<st.t.length;j++){
      if(j===k)continue;
      const d=st.t[j],empty=!d.length;
      if(empty){if(s===0)continue}else if(!onto(c,top(d)))continue;
      if(len>(fc+1)*Math.pow(2,et-(empty?1:0)))continue;
      out.push({s,j,len,empty});
    }
  }
  return out;
}
const byBest=(a,b)=>b.len-a.len||(a.empty?1:0)-(b.empty?1:0);
/* coup : {fz:'C'|'T', fk, fj, tz:'F'|'T'|'C', tk} */
function tapTab(st,k,i){
  const col=st.t[k];if(!(i>=0&&i<col.length))return null;
  const last=i===col.length-1;
  if(last&&canF(st,col[i]))return{fz:'T',fk:k,fj:i,tz:'F'};
  const ms=colMoves(st,k,i).sort(byBest);
  if(ms.length)return{fz:'T',fk:k,fj:ms[0].s,tz:'T',tk:ms[0].j};
  if(last){const ci=st.c.indexOf(-1);if(ci>=0)return{fz:'T',fk:k,fj:i,tz:'C',tk:ci}}
  return null;
}
function cellDest(st,c){
  let e=-1;
  for(let j=0;j<st.t.length;j++){const d=st.t[j];if(d.length){if(onto(c,top(d)))return j}else if(e<0)e=j}
  return e;
}
function tapCell(st,i){
  const c=st.c[i];if(!(c>=0))return null;
  if(canF(st,c))return{fz:'C',fk:i,tz:'F'};
  const j=cellDest(st,c);
  return j<0?null:{fz:'C',fk:i,tz:'T',tk:j};
}
function take(st,m){if(m.fz==='C'){const c=st.c[m.fk];st.c[m.fk]=-1;return[c]}return st.t[m.fk].splice(m.fj)}
function put(st,m,cs){if(m.tz==='F')st.f[cs[0]/13|0]++;else if(m.tz==='C')st.c[m.tk]=cs[0];else st.t[m.tk].push(...cs)}
const doneCount=st=>st.f[0]+st.f[1]+st.f[2]+st.f[3];
function anyMove(st){
  if(st.c.includes(-1)||st.t.some(c=>!c.length))return true;
  const tops=st.t.map(top),ok=c=>canF(st,c)||tops.some(t=>onto(c,t));
  return st.c.some(ok)||tops.some(ok);
}

/* ---------- indice ---------- */
function hintMove(st){
  for(let i=0;i<st.c.length;i++)if(st.c[i]>=0&&canF(st,st.c[i]))return{fz:'C',fk:i,tz:'F'};
  for(let k=0;k<8;k++)if(st.t[k].length&&canF(st,top(st.t[k])))return{fz:'T',fk:k,fj:st.t[k].length-1,tz:'F'};
  /* suite vers une colonne non vide, puis vers une colonne vide, si sa base n'est pas déjà bien posée */
  for(const wantEmpty of [false,true]){
    let best=null;
    for(let k=0;k<8;k++){
      const col=st.t[k];
      for(const m of colMoves(st,k,0)){
        if(m.empty!==wantEmpty)continue;
        if(m.s>0&&onto(col[m.s],col[m.s-1]))continue;
        if(!best||m.len>best.len)best={s:m.s,j:m.j,len:m.len,k};
      }
    }
    if(best)return{fz:'T',fk:best.k,fj:best.s,tz:'T',tk:best.j};
    if(!wantEmpty)for(let i=0;i<st.c.length;i++){
      const c=st.c[i];if(c<0)continue;
      for(let j=0;j<8;j++){const d=st.t[j];if(d.length&&onto(c,top(d)))return{fz:'C',fk:i,tz:'T',tk:j}}
    }
  }
  const ci=st.c.indexOf(-1);
  if(ci>=0){
    let k=-1;
    for(let j=0;j<8;j++){const n=st.t[j].length;if(n&&(k<0||n<st.t[k].length))k=j}
    if(k>=0)return{fz:'T',fk:k,fj:st.t[k].length-1,tz:'C',tk:ci};
  }
  const ej=st.t.findIndex(c=>!c.length),cc=st.c.findIndex(c=>c>=0);
  if(ej>=0&&cc>=0)return{fz:'C',fk:cc,tz:'T',tk:ej};
  return null;
}
function hintKeys(st,m){
  const c=m.fz==='C'?st.c[m.fk]:st.t[m.fk][m.fj],o=['c'+c];
  if(m.tz==='F'){const s=c/13|0;o.push(st.f[s]?'c'+(s*13+st.f[s]-1):'F'+s)}
  else if(m.tz==='C')o.push('C'+m.tk);
  else{const d=st.t[m.tk];o.push(d.length?'c'+top(d):'T'+m.tk)}
  return o;
}

/* ---------- dessin ---------- */
const cls=key=>(FL&&FL.includes(key)?' hl':'')+(NO&&NO===key?' no':'');
const pos=(x,y)=>`left:${Math.round(x)}px;top:${Math.round(y)}px`;
function face(c,x,y,attr,key){
  const s=c/13|0,r=c%13;
  return `<div class="cd ${s&1?'rd':'nr'}${r>9?' fg':''}${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}"><span class="ix">${r===9?'<b class="dx">10</b>':`<b>${RK[r]}</b>`}<svg aria-hidden="true"><use href="#cs-${s}"/></svg></span><svg class="pp" aria-hidden="true"><use href="#cs-${s}"/></svg></div>`;
}
const slot=(x,y,attr,key,inner='',extra='')=>`<div class="sl${extra}${cls(key)}" ${attr} data-q="${key}" style="${pos(x,y)}">${inner}</div>`;
function render(S){
  const st=S.st,{cw,ch,g,pad,bh}=L,X=k=>pad+k*(cw+g);let h='';
  st.c.forEach((c,i)=>{h+=c>=0?face(c,X(i),pad,`data-z="C" data-k="${i}"`,'c'+c):slot(X(i),pad,`data-z="C" data-k="${i}"`,'C'+i,'',' cell')});
  for(let s=0;s<4;s++){
    const n=st.f[s];
    h+=n?face(s*13+n-1,X(4+s),pad,`data-z="F" data-k="${s}"`,'c'+(s*13+n-1))
        :slot(X(4+s),pad,`data-z="F" data-k="${s}"`,'F'+s,`<svg aria-hidden="true"><use href="#cs-${s}"/></svg>`);
  }
  const y0=pad+ch+Math.max(2*g,Math.round(ch*.18)),avail=bh-pad-y0-ch,fu0=Math.round(ch*.3);
  st.t.forEach((col,k)=>{
    if(!col.length){h+=slot(X(k),y0,'data-z="E"','T'+k);return}
    const fu=col.length>1?Math.max(6,Math.min(fu0,avail/(col.length-1))):0;
    col.forEach((c,j)=>{h+=face(c,X(k),y0+j*fu,`data-z="T" data-k="${k}" data-j="${j}"`,'c'+c)});
  });
  CT.board.className='fc'+(S.done?' won':'');CT.board.innerHTML=h;FL=null;NO='';
  const m=st.mv,n=doneCount(st);
  CT.sub(`${CT.LL(spec,S.diff)} · ${m} coup${m>1?'s':''} · ${n}/52 rangée${n>1?'s':''}`);
}
function fit(S,W,H){
  const g=W<420?3:6,pad=4;
  let cw=Math.floor((W-2*pad-7*g)/8);
  cw=Math.max(26,Math.min(cw,84,Math.floor((H-2*pad)/(1.4*3.4))));
  const ch=Math.round(cw*1.4),bh=Math.max(Math.floor(H),ch*3);
  L={cw,ch,g,pad,bh};
  CT.board.style.cssText=`width:${8*cw+7*g+2*pad}px;height:${bh}px;--cw:${cw}px;--ch:${ch}px`;
}
function down(S,e){
  const el=e.target.closest('[data-q]');if(!el||!CT.board.contains(el))return;
  const z=el.dataset.z,k=+el.dataset.k,j=+el.dataset.j,st=S.st;
  let m=null;
  if(z==='C')m=tapCell(st,k);
  else if(z==='T')m=tapTab(st,k,j);
  if(!m){NO=el.dataset.q||'';CT.render();return}
  CT.snap();put(st,m,take(st,m));st.mv++;autoPlay(st);
  CT.render();CT.save();CT.check();
  if(!S.done&&!anyMove(st))CT.blocked('Les cellules sont pleines et aucune carte ne peut plus bouger. Annulez quelques coups ou recommencez la donne.');
}

const spec={
  name:'FreeCell',alias:'Quatre cellules',fam:'cartes',ord:2,pal:'sea',noun:'partie',
  levels:[['c4','4 cellules'],['c3','3 cellules']],
  rule:'Toutes les cartes sont visibles : montez-les sur les fondations en vous aidant des cellules libres.',
  rules:`<ul><li>Les 52 cartes sont réparties face visible en huit colonnes.</li><li>Dans les colonnes, une carte se pose sur une carte de rang immédiatement supérieur et de l’autre couleur (un 6 rouge sur un 7 noir). N’importe quelle carte peut occuper une colonne vide.</li><li>Chaque cellule libre accueille une carte, le temps de dégager le jeu : quatre cellules, ou trois au niveau le plus difficile.</li><li>Une suite rangée se déplace d’un bloc si la place le permet : autant de cartes que de cellules libres plus une, doublé pour chaque colonne vide.</li><li>Les fondations se montent par enseigne : as (A), 2 à 10, valet (V), dame (D), roi (R).</li><li>Presque toutes les donnes se gagnent, mais une erreur peut tout bloquer.</li></ul><p>Touchez une carte pour la jouer : elle part sur sa fondation si elle le peut, sinon sur la colonne qui accueille la plus longue suite, sinon dans une cellule libre. Les cartes qui ne servent plus montent seules aux fondations. Indice fait clignoter un coup utile.</p>`,
  glyph:`<rect x="5" y="6" width="8" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="15" y="6" width="8" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="25" y="6" width="8" height="11" rx="2" fill="#fff" fill-opacity=".55"/><rect x="35" y="6" width="8" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="9" y="21" width="13" height="18" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="9" y="26" width="13" height="18" rx="2.5" fill="#fff"/><path d="M15.5 30l3.2 4-3.2 4-3.2-4z" fill="var(--field)"/><rect x="26" y="21" width="13" height="18" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="26" y="26" width="13" height="18" rx="2.5" fill="#fff"/>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(cardCss('fc'));if(!document.getElementById('cs-0'))ct.sprite(SUITS)},
  gen:d=>({deck:shuffle(range(52)),nc:d==='c3'?3:4}),
  init:p=>{
    const t=range(8).map(()=>[]);
    p.deck.forEach((c,i)=>t[i%8].push(c));
    const st={c:new Array(p.nc).fill(-1),f:[0,0,0,0],t,mv:0};
    autoPlay(st);
    return{st};
  },
  render,fit,down,
  hint(S){
    const m=hintMove(S.st);
    if(!m){CT.sub('Aucun coup utile trouvé.');return false}
    FL=hintKeys(S.st,m);return true;
  },
  won:S=>doneCount(S.st)===52
};
(window.CTQ=window.CTQ||[]).push(['freecell',spec]);
})();
