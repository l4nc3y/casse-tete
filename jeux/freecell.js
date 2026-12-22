/* Casse-tête : FreeCell (huit colonnes, cellules libres). Famille « cartes » ; contrat en tête de app.js.
   Cartes : entier 0..51 = enseigne×13 + (rang−1) ; enseignes 0 pique, 1 cœur, 2 trèfle, 3 carreau (impaire = rouge).
   État S.st : c cellules (−1 = libre), f[enseigne] = nombre de cartes montées, t[8] colonnes (bas → haut), mv = coups joués.
   Plateau : chaque élément porte data-q (clé : c<carte>, C<cellule libre>, F<enseigne>, T<colonne vide>), data-z
   (C, F, T, E) et, dans les colonnes, data-col ; l'aide graduée s'en sert (selZone, selFocus). */
(()=>{
let CT,NO='',L={cw:38,ch:53,g:3,pad:4,bh:400};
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
.${P} .ix{position:absolute;left:calc(var(--cw)*.06);top:calc(var(--cw)*.05);display:flex;align-items:center;gap:calc(var(--cw)*.02);font:600 calc(var(--cw)*.34)/1 Outfit,system-ui,sans-serif;letter-spacing:-.04em;pointer-events:none}
.${P} .ix b{font-weight:600}
.${P} .ix .dx{font-size:.86em;letter-spacing:-.1em;margin-right:.08em}
.${P} .ix svg{width:calc(var(--cw)*.25);height:calc(var(--cw)*.25);fill:currentColor;flex:none}
.${P} .pp{position:absolute;left:calc(var(--cw)*.2);top:calc(var(--ch)*.4);width:calc(var(--cw)*.6);height:calc(var(--cw)*.6);fill:currentColor;pointer-events:none}
.${P} .fg .pp{left:calc(var(--cw)*.35);top:auto;bottom:calc(var(--cw)*.1);width:calc(var(--cw)*.3);height:calc(var(--cw)*.3)}
.${P} .fg .co{position:absolute;left:14%;width:72%;top:33%;height:calc(var(--cw)*.6);pointer-events:none}
.${P} .fg::after{content:"";position:absolute;left:9%;right:9%;top:31%;bottom:4%;border:1.2px solid #c69a3a;border-radius:calc(var(--cw)*.07);background:linear-gradient(160deg,rgba(255,214,110,.32),rgba(214,150,40,.12));pointer-events:none}
.${P} .sl{background:rgba(0,0,0,.16);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.24),inset 0 3px 8px rgba(0,0,0,.25);display:grid;place-items:center;color:rgba(255,255,255,.34)}
.${P} .sl.cell{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px rgba(255,226,150,.55),inset 0 3px 8px rgba(0,0,0,.25)}
.${P} .sl svg{width:44%;height:44%;fill:currentColor;pointer-events:none}
#board.${P} .cd.ct-hz{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 24%,transparent),0 0 0 1px rgba(0,0,0,.3)!important}
#board.${P} .cd.ct-hc{box-shadow:inset 0 0 0 999px color-mix(in srgb,var(--hint) 34%,transparent),0 0 0 2.5px var(--hint)!important}
.${P} .no{animation:${P}no .32s ease}
@keyframes ${P}no{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media(prefers-reduced-motion:reduce){.${P} .no{animation:none}}`;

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
/* joue le coup (sans dessin) */
function playCore(S,m){CT.snap();const st=S.st;put(st,m,take(st,m));st.mv++;autoPlay(st);return true}
function blockCheck(S){
  if(doneCount(S.st)<52&&!anyMove(S.st))CT.blocked('Les cellules sont pleines et aucune carte ne peut plus bouger. Annulez quelques coups ou recommencez la donne.');
}

/* ---------- aide graduée ---------- */
const cName=c=>`<b>${RN[c%13]} de ${SN[c/13|0]}</b>`;
const theC=c=>{const r=c%13;return(r===0?'l’':r===11?'la ':'le ')+cName(c)};
const q=k=>`[data-q="${k}"]`;
const colSel=k=>`[data-col="${k}"]`;
const runSel=(st,k,j)=>st.t[k].slice(j).map(c=>q('c'+c)).join(',');
function destKey(st,m,c){
  if(m.tz==='F'){const s=c/13|0;return st.f[s]?'c'+(s*13+st.f[s]-1):'F'+s}
  if(m.tz==='C')return 'C'+m.tk;
  const d=st.t[m.tk];return d.length?'c'+top(d):'T'+m.tk;
}
function destText(st,m,c){
  if(m.tz==='F')return 'sur sa fondation';
  if(m.tz==='C')return 'dans une cellule libre';
  const d=st.t[m.tk];
  return d.length?`sur ${theC(top(d))} (colonne ${m.tk+1})`:`dans la colonne vide (colonne ${m.tk+1})`;
}
const apply=m=>S=>{playCore(S,m);blockCheck(S);return true};
/* intérêt de dégager la carte b : 3 si elle peut monter, 2 si elle peut changer de colonne, 0 sinon */
function freeing(st,b,k){
  if(b===undefined)return 0;
  if(canF(st,b))return 3;
  for(let j=0;j<8;j++){const d=st.t[j];if(j!==k&&d.length&&onto(b,top(d)))return 2}
  return 0;
}
function explain(S){
  const st=S.st,T=st.t;
  /* 1. fondations */
  let fm=null;
  for(let i=0;i<st.c.length&&!fm;i++){const c=st.c[i];if(c>=0&&canF(st,c))fm={m:{fz:'C',fk:i,tz:'F'},c,where:'dans une cellule'}}
  for(let k=0;k<8&&!fm;k++)if(T[k].length&&canF(st,top(T[k])))fm={m:{fz:'T',fk:k,fj:T[k].length-1,tz:'F'},c:top(T[k]),where:`au bout de la colonne ${k+1}`};
  if(fm){
    const c=fm.c;
    return{steps:[
      {text:'Une carte peut monter sur les fondations : il faut l’as d’une enseigne, ou la carte qui suit celle déjà posée.',selZone:'[data-z="F"]'},
      {text:`C’est ${theC(c)}, ${fm.where}.`,selFocus:q('c'+c)},
      {text:'Posez-la sur sa fondation.',selZone:q('c'+c),selFocus:q(destKey(st,fm.m,c))}
    ],apply:apply(fm.m)};
  }
  /* 2. vider une colonne d'un seul coup */
  for(let k=0;k<8;k++){
    const col=T[k];if(!col.length||runStart(col)!==0)continue;
    const mv=colMoves(st,k,0).find(x=>x.s===0&&!x.empty);if(!mv)continue;
    const m={fz:'T',fk:k,fj:0,tz:'T',tk:mv.j},c=col[0],run=runSel(st,k,0);
    return{steps:[
      {text:`La <b>colonne ${k+1}</b> peut être entièrement vidée. Une colonne vide double la longueur des suites que l’on peut déplacer.`,selZone:colSel(k)},
      {text:`Elle ne forme qu’une suite, qui commence par ${theC(c)} : cherchez une carte d’un rang au-dessus et de l’autre couleur.`,selZone:colSel(k),selFocus:run},
      {text:`Posez-la ${destText(st,m,c)}.`,selZone:run,selFocus:q(destKey(st,m,c))}
    ],apply:apply(m)};
  }
  /* 3. suite vers une colonne non vide (base pas déjà bien posée), en préférant celle qui dégage une carte utile */
  const lateral=wantEmpty=>{
    let best=null;
    for(let k=0;k<8;k++){
      const col=T[k];
      for(const x of colMoves(st,k,0)){
        if(x.empty!==wantEmpty)continue;
        if(x.s>0&&onto(col[x.s],col[x.s-1]))continue;
        const sc=freeing(st,col[x.s-1],k)*100+x.len;
        if(!best||sc>best.sc)best={sc,k,s:x.s,j:x.j,len:x.len};
      }
    }
    return best;
  };
  let b=lateral(false);
  if(b){
    const col=T[b.k],c=col[b.s],m={fz:'T',fk:b.k,fj:b.s,tz:'T',tk:b.j},run=runSel(st,b.k,b.s),gain=b.sc>=300?' et libérer une carte pour les fondations':b.sc>=200?' et dégager une carte qui pourra bouger à son tour':'';
    return{steps:[
      {text:`Dans la <b>colonne ${b.k+1}</b>, ${b.len>1?'une suite':'une carte'} peut changer de colonne${gain}.`,selZone:colSel(b.k)},
      {text:`Déplacez ${b.len>1?'la suite qui commence par ':''}${theC(c)} : il lui faut une carte d’un rang au-dessus et de l’autre couleur${b.len>1?`, et assez de place libre pour ${b.len} cartes`:''}.`,selZone:colSel(b.k),selFocus:run},
      {text:`Posez-la ${destText(st,m,c)}.`,selZone:run,selFocus:q(destKey(st,m,c))}
    ],apply:apply(m)};
  }
  /* 4. carte d'une cellule vers une colonne non vide */
  for(let i=0;i<st.c.length;i++){
    const c=st.c[i];if(c<0)continue;
    for(let j=0;j<8;j++){
      const d=T[j];if(!d.length||!onto(c,top(d)))continue;
      const m={fz:'C',fk:i,tz:'T',tk:j};
      return{steps:[
        {text:'Une carte des cellules peut redescendre dans les colonnes.',selZone:'[data-z="C"]'},
        {text:`C’est ${theC(c)} : cherchez une carte d’un rang au-dessus et de l’autre couleur.`,selFocus:q('c'+c)},
        {text:`Posez-la ${destText(st,m,c)}.`,selZone:q('c'+c),selFocus:q(destKey(st,m,c))}
      ],apply:apply(m)};
    }
  }
  /* 5. suite vers une colonne vide */
  b=lateral(true);
  if(b){
    const c=T[b.k][b.s],m={fz:'T',fk:b.k,fj:b.s,tz:'T',tk:b.j},run=runSel(st,b.k,b.s);
    return{steps:[
      {text:`Une colonne vide peut servir à dégager la <b>colonne ${b.k+1}</b>.`,selZone:colSel(b.k)+','+q('T'+b.j)},
      {text:`Déplacez ${b.len>1?'la suite qui commence par ':''}${theC(c)}.`,selZone:colSel(b.k),selFocus:run},
      {text:`Posez-la ${destText(st,m,c)}.`,selZone:run,selFocus:q(destKey(st,m,c))}
    ],apply:apply(m)};
  }
  /* 6. mettre une carte de côté dans une cellule */
  const ci=st.c.indexOf(-1);
  if(ci>=0){
    let k=-1,sc=-1;
    for(let j=0;j<8;j++){
      const col=T[j];if(!col.length)continue;
      const v=freeing(st,col[col.length-2],j)*100-col.length;
      if(k<0||v>sc){k=j;sc=v}
    }
    if(k>=0){
      const c=top(T[k]),m={fz:'T',fk:k,fj:T[k].length-1,tz:'C',tk:ci};
      const why=sc>=300-30?' : la carte du dessous pourra monter sur les fondations':sc>=200-30?' : la carte du dessous pourra changer de colonne':'';
      return{steps:[
        {text:'Aucun déplacement direct n’aide : une cellule libre peut servir de relais.',selZone:'[data-z="C"]'},
        {text:`Mettez de côté ${theC(c)}, au bout de la colonne ${k+1}${why}.`,selZone:colSel(k),selFocus:q('c'+c)},
        {text:'Posez-la dans une cellule libre.',selZone:q('c'+c),selFocus:q('C'+ci)}
      ],apply:apply(m)};
    }
  }
  /* 7. carte d'une cellule vers une colonne vide */
  const ej=T.findIndex(c=>!c.length),cc=st.c.findIndex(c=>c>=0);
  if(ej>=0&&cc>=0){
    const c=st.c[cc],m={fz:'C',fk:cc,tz:'T',tk:ej};
    return{steps:[
      {text:'Une colonne vide peut accueillir une carte des cellules.',selZone:q('T'+ej)},
      {text:`Par exemple ${theC(c)}, pour libérer sa cellule.`,selZone:q('T'+ej),selFocus:q('c'+c)}
    ],apply:apply(m)};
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
    if(!col.length){h+=slot(X(k),y0,`data-z="E" data-col="${k}"`,'T'+k);return}
    const fu=col.length>1?Math.max(6,Math.min(fu0,avail/(col.length-1))):0;
    col.forEach((c,j)=>{h+=face(c,X(k),y0+j*fu,`data-z="T" data-k="${k}" data-j="${j}" data-col="${k}"`,'c'+c)});
  });
  CT.board.className='fc'+(S.done?' won':'');CT.board.innerHTML=h;NO='';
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
  playCore(S,m);
  CT.render();CT.save();CT.check();
  if(!S.done)blockCheck(S);
}

/* ---------- donnes gagnables ----------
   Recherche guidée : la position la plus avancée d'abord. Une donne est retenue si une solution se trouve vite (peu de positions examinées),
   signe qu'elle ne tient pas à un seul enchaînement caché. */
function quickWin(deck,nc,maxPos){
  const t=range(8).map(()=>[]);deck.forEach((c,i)=>t[i%8].push(c));
  const st0={c:new Array(nc).fill(-1),f:[0,0,0,0],t,mv:0};autoPlay(st0);
  const key=s=>s.c.slice().sort((a,b)=>a-b).join()+'/'+s.t.map(c=>c.join()).sort().join('|');
  const cost=s=>{
    let v=(52-doneCount(s))*4+(nc-freeC(s))*3-emptyT(s)*4;
    for(const col of s.t){for(let i=0;i<col.length;i++){if(col[i]%13===s.f[col[i]/13|0])v+=(col.length-1-i)*3;if(i&&!onto(col[i],col[i-1])&&col.slice(0,i).some(x=>x%13<col[i]%13))v+=2}}
    return v;
  };
  const Q=new Map(),seen=new Set([key(st0)]);let lo=cost(st0);
  const add=(s,v)=>{const b=Q.get(v);if(b)b.push(s);else Q.set(v,[s]);if(v<lo)lo=v};
  add(st0,lo);
  for(let k=0;k<maxPos;k++){
    let b;while(!(b=Q.get(lo))||!b.length){Q.delete(lo);if(!Q.size)return 0;lo=Math.min(...Q.keys())}
    const s=b.pop();if(doneCount(s)===52)return k+1;
    const M=[];
    s.t.forEach((col,k)=>{
      if(!col.length)return;const j=col.length-1;
      if(canF(s,col[j]))M.push({fz:'T',fk:k,fj:j,tz:'F'});
      let em=false;for(const m of colMoves(s,k,0)){if(m.empty){if(em)continue;em=true}M.push({fz:'T',fk:k,fj:m.s,tz:'T',tk:m.j})}
      const ci=s.c.indexOf(-1);if(ci>=0)M.push({fz:'T',fk:k,fj:j,tz:'C',tk:ci});
    });
    s.c.forEach((c,i)=>{
      if(c<0)return;if(canF(s,c))M.push({fz:'C',fk:i,tz:'F'});
      let em=false;s.t.forEach((d,j)=>{if(d.length?onto(c,top(d)):!em){if(!d.length)em=true;M.push({fz:'C',fk:i,tz:'T',tk:j})}});
    });
    for(const m of M){
      const w={c:s.c.slice(),f:s.f.slice(),t:s.t.map(c=>c.slice()),mv:0};put(w,m,take(w,m));autoPlay(w);
      const q=key(w);if(seen.has(q))continue;seen.add(q);add(w,cost(w));
    }
  }
  return 0;
}
function goodDeal(nc){
  const t0=Date.now();
  for(let at=0;at<400;at++){
    const deck=shuffle(range(52));
    if(quickWin(deck,nc,Date.now()-t0<3000?2500:8000))return deck;
    if(Date.now()-t0>9000)break;
  }
  return null;
}

const spec={
  name:'FreeCell',alias:'Quatre cellules',fam:'cartes',ord:2,pal:'sea',noun:'partie',
  levels:[['c4','4 cellules'],['c3','3 cellules']],
  rule:'Toutes les cartes sont visibles : montez-les sur les fondations en vous aidant des cellules libres.',
  rules:`<ul><li>Les 52 cartes sont réparties face visible en huit colonnes.</li><li>Dans les colonnes, une carte se pose sur une carte de rang immédiatement supérieur et de l’autre couleur (un 6 rouge sur un 7 noir). N’importe quelle carte peut occuper une colonne vide.</li><li>Chaque cellule libre accueille une carte, le temps de dégager le jeu : quatre cellules, ou trois au niveau le plus difficile.</li><li>Une suite rangée se déplace d’un bloc si la place le permet : autant de cartes que de cellules libres plus une, doublé pour chaque colonne vide.</li><li>Les fondations se montent par enseigne : as (A), 2 à 10, valet (V), dame (D), roi (R).</li><li>Une erreur peut tout bloquer : pensez au bouton Annuler.</li></ul><p>Touchez une carte pour la jouer : elle part sur sa fondation si elle le peut, sinon sur la colonne qui accueille la plus longue suite, sinon dans une cellule libre. Les cartes qui ne servent plus montent seules aux fondations.</p><p>Indice : une piste d’abord (où regarder), puis la carte, puis sa destination ; « Montrer le coup » le joue, mais la partie ne compte plus pour le record.</p><p>Chaque donne proposée a une solution, vérifiée avant de vous être servie.</p>`,
  vignette:`<defs><radialGradient id="v-freecell-b" cx=".5" cy=".35" r=".85"><stop stop-color="#2b91ab"/><stop offset="1" stop-color="#07303d"/></radialGradient><linearGradient id="v-freecell-c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffffb"/><stop offset="1" stop-color="#efe6d0"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-freecell-b)"/><rect x="8" y="9" width="18" height="21" rx="3" fill="#fff" fill-opacity="0.1" stroke="#ffe296" stroke-opacity=".75" stroke-width="1.5"/><rect x="28.7" y="9" width="18" height="21" rx="3" fill="#fff" fill-opacity="0.1" stroke="#ffe296" stroke-opacity=".75" stroke-width="1.5"/><rect x="49.4" y="9" width="18" height="21" rx="3" fill="#fff" fill-opacity="0" stroke="#ffe296" stroke-opacity=".75" stroke-width="1.5"/><rect x="70.1" y="9" width="18" height="21" rx="3" fill="#fff" fill-opacity="0.1" stroke="#ffe296" stroke-opacity=".75" stroke-width="1.5"/><g transform="translate(58.4 19.5) rotate(0)"><rect x="-8.5" y="-9.57" width="17" height="24.14" rx="4" fill="#000" fill-opacity=".35"/><rect x="-8.5" y="-12.07" width="17" height="24.14" rx="4" fill="url(#v-freecell-c)"/><text x="-4.5" y="0.43" font-size="7" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#1d2024">2</text><path transform="translate(-5.27 -2.21) scale(0.44)" d="M12 2.4a4.6 4.6 0 0 0-4 6.9 4.6 4.6 0 1 0 2.7 7.7L9.6 22h4.8l-1.1-5a4.6 4.6 0 1 0 2.7-7.7 4.6 4.6 0 0 0-4-6.9z" fill="#1d2024"/></g><g transform="translate(30 62) rotate(0)"><rect x="-16" y="-20.22" width="32" height="45.44" rx="4" fill="#000" fill-opacity=".35"/><rect x="-16" y="-22.72" width="32" height="45.44" rx="4" fill="url(#v-freecell-c)"/><text x="-8.5" y="-10.22" font-size="12" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#1d2024">9</text><path transform="translate(-9.92 -4.16) scale(0.83)" d="M12 2C9 6.5 3 9.5 3 14.2a4.6 4.6 0 0 0 7.8 3.2L9.3 22h5.4l-1.5-4.6A4.6 4.6 0 0 0 21 14.2C21 9.5 15 6.5 12 2z" fill="#1d2024"/></g><g transform="translate(65 60) rotate(0)"><rect x="-16" y="-20.22" width="32" height="45.44" rx="4" fill="#000" fill-opacity=".35"/><rect x="-16" y="-22.72" width="32" height="45.44" rx="4" fill="url(#v-freecell-c)"/><text x="-8.5" y="-10.22" font-size="12" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#cf2430">V</text><path transform="translate(-9.92 -4.16) scale(0.83)" d="M12 21.5C6 16.5 2.5 13 2.5 8.6A5 5 0 0 1 12 6a5 5 0 0 1 9.5 2.6c0 4.4-3.5 7.9-9.5 12.9z" fill="#cf2430"/></g>`,
  glyph:`<rect x="5" y="6" width="8" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="15" y="6" width="8" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="25" y="6" width="8" height="11" rx="2" fill="#fff" fill-opacity=".55"/><rect x="35" y="6" width="8" height="11" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="9" y="21" width="13" height="18" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="9" y="26" width="13" height="18" rx="2.5" fill="#fff"/><path d="M15.5 30l3.2 4-3.2 4-3.2-4z" fill="var(--field)"/><rect x="26" y="21" width="13" height="18" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="26" y="26" width="13" height="18" rx="2.5" fill="#fff"/>`,
  histMax:150,
  setup(ct){CT=ct;ct.css(cardCss('fc'));if(!document.getElementById('cs-0'))ct.sprite(SUITS)},
  gen:d=>{const nc=d==='c3'?3:4,deck=goodDeal(nc);return deck&&{deck,nc}},
  init:p=>{
    const t=range(8).map(()=>[]);
    p.deck.forEach((c,i)=>t[i%8].push(c));
    const st={c:new Array(p.nc).fill(-1),f:[0,0,0,0],t,mv:0};
    autoPlay(st);
    return{st};
  },
  render,fit,down,explain,
  won:S=>doneCount(S.st)===52
};
(window.CTQ=window.CTQ||[]).push(['freecell',spec]);
})();
