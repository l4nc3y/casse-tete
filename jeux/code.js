/* Casse-tête : Code couleurs (petits jeux). Retrouver une combinaison secrète de couleurs.
   Chaque couleur porte aussi son numéro, pour rester lisible sans distinguer les teintes. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const LV={facile:[4,6,false,10],moyen:[4,6,true,10],difficile:[5,8,true,12],expert:[5,8,true,8]}; /* positions, couleurs, répétitions, essais */
const lvl=S=>CT.LL(spec,S.diff);
const peg=(v,x='')=>`<span class="cdx-peg cdx-k${v}"${x?' '+x:''}>${v+1}</span>`;

function score(code,g){
  const k=code.length,cc=new Array(8).fill(0),cg=new Array(8).fill(0);
  let b=0,w=0;
  for(let i=0;i<k;i++){if(code[i]===g[i])b++;else{cc[code[i]]++;cg[g[i]]++}}
  for(let i=0;i<8;i++)w+=Math.min(cc[i],cg[i]);
  return[b,w];
}

/* ---------- aide graduée : raisonnement sur les essais passés ---------- */
const CC=new Int8Array(8),CG=new Int8Array(8);
function fits(code,g,f){
  CC.fill(0);CG.fill(0);
  let b=0,w=0;
  for(let i=0;i<code.length;i++){if(code[i]===g[i])b++;else{CC[code[i]]++;CG[g[i]]++}}
  if(b!==f[0])return false;
  for(let i=0;i<8;i++)w+=Math.min(CC[i],CG[i]);
  return w===f[1];
}
function allCodes(p){
  const out=[],k=p.k,c=p.c,tot=c**k;
  for(let x=0;x<tot;x++){
    const code=new Array(k);let y=x;
    for(let i=k-1;i>=0;i--){code[i]=y%c;y=(y/c)|0}
    if(!p.rep&&new Set(code).size<k)continue;
    out.push(code);
  }
  return out;
}
const pegs=a=>a.map(v=>peg(v)).join('');
function explain(S){
  const p=S.p,st=S.st,rows=st.g,L=rows.length,all=allCodes(p);
  const C=all.filter(code=>st.rev.every(i=>code[i]===p.code[i])&&rows.every((g,r)=>fits(code,g,st.f[r])));
  if(!C.length)return null;
  const prop=C[Math.random()*C.length|0];
  const opts=range(p.k).map(i=>[...new Set(C.map(code=>code[i]))].sort((a,b)=>a-b));
  const free=range(p.k).filter(i=>!st.rev.includes(i));
  const apply=free.length?S=>{
    const fr=range(S.p.k).filter(i=>!S.st.rev.includes(i));if(!fr.length)return -1;
    let bi=fr[0];for(const i of fr)if(opts[i].length>opts[bi].length)bi=i;
    CT.snap();S.st.rev.push(bi);return true;
  }:null;
  const label='Révéler une position';
  if(!L)return{steps:[
    {text:'Premier essai : rien n’est encore connu. Prenez des couleurs variées pour en apprendre le plus possible.'},
    {text:`Par exemple : ${pegs(prop)}`}
  ],apply,label};
  const rowSel=r=>`.cdx-row[data-r="${r}"]`,past='.cdx-row.past';
  let s1=null;
  const zero=rows.findIndex((g,r)=>st.f[r][0]+st.f[r][1]===0);
  if(zero>=0){
    const cols=[...new Set(rows[zero])];
    s1={text:`D’après l’essai ${zero+1}, aucune de ses couleurs n’est dans le code : écartez ${pegs(cols)}.`,selZone:rowSel(zero)};
  }else{
    const full=rows.findIndex((g,r)=>st.f[r][0]+st.f[r][1]===p.k);
    if(full>=0)s1={text:`D’après l’essai ${full+1}, ses couleurs sont toutes les bonnes : il ne reste qu’à trouver leur ordre.`,selZone:rowSel(full)};
  }
  if(!s1){
    const absent=range(p.c).filter(x=>!C.some(code=>code.includes(x)));
    if(absent.length){
      /* une couleur écartée par un seul essai : aucune combinaison compatible avec cet essai ne la contient */
      for(let r=0;r<L&&!s1;r++){
        let mask=0;
        for(const code of all)if(fits(code,rows[r],st.f[r]))for(const v of code)mask|=1<<v;
        const X=absent.filter(x=>!(mask>>x&1));
        if(X.length)s1={text:`D’après l’essai ${r+1}, ${X.length>1?`les couleurs ${pegs(X)} ne sont pas`:`la couleur ${pegs(X)} n’est pas`} dans le code.`,selZone:rowSel(r)};
      }
      if(!s1)s1={text:`En combinant les essais, ${absent.length>1?`les couleurs ${pegs(absent)} ne sont pas`:`la couleur ${pegs(absent)} n’est pas`} dans le code.`,selZone:past};
    }
  }
  if(!s1)s1={text:`Comparez les retours des essais : il reste ${C.length} combinaison${C.length>1?'s':''} compatible${C.length>1?'s':''} avec tous.`,selZone:past};
  const cand=free.length?free:range(p.k);
  let bi=cand[0];for(const i of cand)if(opts[i].length<opts[bi].length)bi=i;
  const o=opts[bi];
  const s2=o.length===1?{text:`La position ${bi+1} ne peut être que ${peg(o[0])}, d’après tous les retours.`,selZone:past,focus:[bi]}
    :o.length<p.c?{text:`La position ${bi+1} n’a plus que ${o.length} couleurs possibles : ${pegs(o)}.`,selZone:past,focus:[bi]}
    :{text:'Les essais ne fixent encore aucune position : chaque couleur reste possible partout. Cherchez d’abord quelles couleurs sont dans le code.',selZone:past};
  const s3={text:C.length===1?`Une seule combinaison est encore possible : ${pegs(prop)}`:`Une combinaison compatible avec tous les retours : ${pegs(prop)}`};
  return{steps:[s1,s2,s3],apply,label};
}

function render(S){
  const p=S.p,st=S.st,done=S.done,cur=done?-1:st.g.length;
  let o='<div class="cdx-code" aria-label="Code secret">';
  for(let i=0;i<p.k;i++)o+=done||st.rev.includes(i)?peg(p.code[i]):'<span class="cdx-peg cdx-q">?</span>';
  o+='</div><div class="cdx-rows">';
  for(let r=0;r<p.max;r++){
    let cl='cdx-row';
    if(r<st.g.length)cl+=' past';else if(r===cur)cl+=' cur';else cl+=' fut';
    o+=`<div class="${cl}" data-r="${r}"><span class="cdx-n">${r+1}</span><div class="cdx-g">`;
    for(let i=0;i<p.k;i++){
      if(r<st.g.length)o+=peg(st.g[r][i]);
      else if(r===cur){const v=st.cur[i];o+=v>=0?peg(v,`data-i="${i}"`):`<span class="cdx-peg cdx-e" data-i="${i}"></span>`}
      else o+='<span class="cdx-peg cdx-e"></span>';
    }
    o+='</div><div class="cdx-f">';
    if(r<st.g.length){const [b,w]=st.f[r];for(let i=0;i<p.k;i++)o+=`<i class="${i<b?'b':i<b+w?'w':''}"></i>`}
    else for(let i=0;i<p.k;i++)o+='<i></i>';
    o+='</div></div>';
  }
  o+='</div>';
  CT.board.className='cdx'+(done&&S.result==='win'?' won':'');CT.board.innerHTML=o;CT.flash=-1;
  const L=st.g.length;
  CT.sub(done?`${lvl(S)} · ${L} essai${L>1?'s':''}`:`${lvl(S)} · essai ${Math.min(L+1,p.max)} sur ${p.max}`);
}

const spec={
  name:'Code couleurs',alias:'Combinaison secrète',fam:'petits',ord:5,pal:'moss',noun:'partie',
  label:d=>{const [k,c,rep,max]=LV[d];return`${k} positions · ${c} couleurs${rep?'':' distinctes'} · ${max} essais`},
  labelName:'Code',
  rule:'Retrouvez la combinaison secrète de couleurs en un nombre limité d’essais.',
  rules:`<ul><li>Un code secret de 4 ou 5 couleurs est caché en haut du plateau. En facile, ses couleurs sont toutes différentes ; ensuite, une couleur peut revenir.</li><li>Après chaque essai, une pastille pleine signale une couleur bien placée, une pastille creuse une couleur présente mais mal placée. L’ordre de ces pastilles ne dit pas de quelle position il s’agit.</li><li>Trouvez le code avant d’avoir épuisé vos essais.</li></ul><p>Touchez les couleurs de la palette pour remplir la ligne en cours, puis Valider. Touchez une pastille de la ligne en cours pour la vider ; Effacer retire la dernière posée. L’indice raisonne sur vos essais : couleurs écartées, puis couleurs possibles pour une position, puis une combinaison compatible ; en dernier recours, il révèle une position du code.</p>`,
  vignette:`<defs><linearGradient id="v-code-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a9c46a"/><stop offset="1" stop-color="#4d6a1c"/></linearGradient><linearGradient id="v-code-w" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ecc48b"/><stop offset="1" stop-color="#b07a3e"/></linearGradient><radialGradient id="v-code-g" cx=".36" cy=".3" r=".8"><stop stop-color="#fff" stop-opacity=".4"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-code-b)"/><rect x="10" y="13" width="76" height="76" rx="9" fill="#141d05" fill-opacity=".28"/><rect x="10" y="10" width="76" height="76" rx="9" fill="url(#v-code-w)"/><circle cx="21" cy="23.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="21" cy="22" r="6" fill="#e84545"/><circle cx="21" cy="22" r="6" fill="url(#v-code-g)"/><circle cx="19.02" cy="19.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="34.5" cy="23.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="34.5" cy="22" r="6" fill="#f7c92c"/><circle cx="34.5" cy="22" r="6" fill="url(#v-code-g)"/><circle cx="32.52" cy="19.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="23.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="48" cy="22" r="6" fill="#3fb357"/><circle cx="48" cy="22" r="6" fill="url(#v-code-g)"/><circle cx="46.02" cy="19.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="61.5" cy="23.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="61.5" cy="22" r="6" fill="#4767e8"/><circle cx="61.5" cy="22" r="6" fill="url(#v-code-g)"/><circle cx="59.52" cy="19.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="73.5" cy="19" r="2.2" fill="#17171a"/><circle cx="79.5" cy="19" r="2.2" fill="#17171a"/><circle cx="73.5" cy="25" r="2.2" fill="#17171a"/><circle cx="79.5" cy="25" r="2.2" fill="#17171a"/><circle cx="21" cy="41.3" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="21" cy="39.5" r="6" fill="#f7c92c"/><circle cx="21" cy="39.5" r="6" fill="url(#v-code-g)"/><circle cx="19.02" cy="37.22" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="34.5" cy="41.3" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="34.5" cy="39.5" r="6" fill="#f7c92c"/><circle cx="34.5" cy="39.5" r="6" fill="url(#v-code-g)"/><circle cx="32.52" cy="37.22" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="41.3" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="48" cy="39.5" r="6" fill="#4767e8"/><circle cx="48" cy="39.5" r="6" fill="url(#v-code-g)"/><circle cx="46.02" cy="37.22" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="61.5" cy="41.3" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="61.5" cy="39.5" r="6" fill="#e84545"/><circle cx="61.5" cy="39.5" r="6" fill="url(#v-code-g)"/><circle cx="59.52" cy="37.22" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="73.5" cy="36.5" r="2.2" fill="#17171a"/><circle cx="79.5" cy="36.5" r="2.2" fill="#fff"/><circle cx="73.5" cy="42.5" r="2.2" fill="#8a5b2f"/><circle cx="79.5" cy="42.5" r="2.2" fill="#8a5b2f"/><circle cx="21" cy="58.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="21" cy="57" r="6" fill="#3fb357"/><circle cx="21" cy="57" r="6" fill="url(#v-code-g)"/><circle cx="19.02" cy="54.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="34.5" cy="58.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="34.5" cy="57" r="6" fill="#4767e8"/><circle cx="34.5" cy="57" r="6" fill="url(#v-code-g)"/><circle cx="32.52" cy="54.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="48" cy="58.8" r="6" fill="#3a1a02" fill-opacity=".5"/><circle cx="48" cy="57" r="6" fill="#f7c92c"/><circle cx="48" cy="57" r="6" fill="url(#v-code-g)"/><circle cx="46.02" cy="54.72" r="1.5" fill="#fff" fill-opacity=".9"/><circle cx="61.5" cy="57" r="5" fill="#5f3711"/><path d="M56.5 57a5 5 0 0 1 10 0c-2-2.5-6-2.5-10 0z" fill="#2a1200" fill-opacity=".5"/><circle cx="73.5" cy="54" r="2.2" fill="#17171a"/><circle cx="79.5" cy="54" r="2.2" fill="#fff"/><circle cx="73.5" cy="60" r="2.2" fill="#fff"/><circle cx="79.5" cy="60" r="2.2" fill="#8a5b2f"/><circle cx="21" cy="74.5" r="5" fill="#5f3711"/><path d="M16 74.5a5 5 0 0 1 10 0c-2-2.5-6-2.5-10 0z" fill="#2a1200" fill-opacity=".5"/><circle cx="34.5" cy="74.5" r="5" fill="#5f3711"/><path d="M29.5 74.5a5 5 0 0 1 10 0c-2-2.5-6-2.5-10 0z" fill="#2a1200" fill-opacity=".5"/><circle cx="48" cy="74.5" r="5" fill="#5f3711"/><path d="M43 74.5a5 5 0 0 1 10 0c-2-2.5-6-2.5-10 0z" fill="#2a1200" fill-opacity=".5"/><circle cx="61.5" cy="74.5" r="5" fill="#5f3711"/><path d="M56.5 74.5a5 5 0 0 1 10 0c-2-2.5-6-2.5-10 0z" fill="#2a1200" fill-opacity=".5"/><circle cx="73.5" cy="71.5" r="2.2" fill="#8a5b2f"/><circle cx="79.5" cy="71.5" r="2.2" fill="#8a5b2f"/><circle cx="73.5" cy="77.5" r="2.2" fill="#8a5b2f"/><circle cx="79.5" cy="77.5" r="2.2" fill="#8a5b2f"/>`,
  glyph:`<circle cx="11" cy="12" r="5" fill="#fff"/><circle cx="24" cy="12" r="5" fill="#fff" fill-opacity=".55"/><circle cx="37" cy="12" r="5" fill="#fff"/><circle cx="11" cy="25" r="5" fill="#fff" fill-opacity=".55"/><circle cx="24" cy="25" r="5" fill="#fff"/><circle cx="37" cy="25" r="5" fill="#fff" fill-opacity=".55"/><circle cx="11" cy="38" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="24" cy="38" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="37" cy="38" r="4" fill="none" stroke="#fff" stroke-width="2"/>`,
  setup(ct){
    CT=ct;
    ct.css(`.cdx-peg{width:var(--cs,28px);height:var(--cs,28px);flex:none;border-radius:50%;display:inline-grid;place-items:center;font:700 calc(var(--cs,28px)*.44)/1 Outfit,system-ui,sans-serif;color:#fff;background:radial-gradient(circle at 33% 24%,rgba(255,255,255,.75) 0,rgba(255,255,255,.12) 24%,transparent 36%),radial-gradient(circle at 50% 40%,var(--pc,transparent) 45%,color-mix(in srgb,var(--pc,transparent) 66%,#000));box-shadow:0 2px 3px rgba(30,15,0,.4)}
.cdx-k0{--pc:#e23f3f}
.cdx-k1{--pc:#f58a1f;color:#2a1600}
.cdx-k2{--pc:#f7d02c;color:#2e2600}
.cdx-k3{--pc:#38ab50}
.cdx-k4{--pc:#1598ad}
.cdx-k5{--pc:#4767e8}
.cdx-k6{--pc:#a845c4}
.cdx-k7{--pc:#8a5733}
.cdx-e{background:light-dark(#8a5b2f,#2d1b0b);box-shadow:inset 0 3px 4px rgba(30,12,0,.6),0 1px 0 rgba(255,235,200,.35);transform:scale(.72)}
.cdx-q{background:linear-gradient(165deg,light-dark(#fff,#6e7a58),light-dark(#dfe5cf,#4d573a));color:light-dark(#55613a,#e9f2d0);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 2px 3px rgba(30,15,0,.35)}
.cdx{display:flex;flex-direction:column;align-items:center;gap:6px;isolation:isolate;padding:0 6px}
.cdx::before{content:"";position:absolute;inset:-8px -6px -6px;z-index:-1;border-radius:20px;background:var(--tx-bois),linear-gradient(165deg,light-dark(#e0b47a,#7a5430),light-dark(#b98247,#4c3018));box-shadow:inset 0 2px 1px rgba(255,255,255,.45),inset 0 -3px 0 rgba(60,25,0,.3),0 24px 44px -6px var(--shd)}
.cdx-code{display:flex;gap:calc(var(--cs)*.2);padding:4px 14px 7px;border-radius:14px;background:light-dark(rgba(70,35,5,.3),rgba(0,0,0,.35));box-shadow:inset 0 2px 5px rgba(30,12,0,.5)}
.cdx-rows{display:grid;gap:calc(var(--cs)*.08)}
.cdx-row{display:grid;grid-template-columns:1.3em auto auto;align-items:center;gap:calc(var(--cs)*.35);padding:2px 8px;border-radius:12px}
.cdx-row.cur{background:light-dark(rgba(255,250,235,.62),rgba(255,235,200,.2));box-shadow:inset 0 0 0 1.5px light-dark(rgba(255,255,255,.8),rgba(255,235,200,.3))}
.cdx-row.fut{opacity:.72}
.cdx-row.cur .cdx-e{transform:scale(.86)}
.cdx-n{font:600 13px/1 Inter,system-ui,sans-serif;color:light-dark(#53300d,#f0d8b2);text-align:right;font-variant-numeric:tabular-nums}
.cdx-g{display:flex;gap:calc(var(--cs)*.18)}
.cdx-f{display:grid;grid-template-columns:repeat(var(--fk),calc(var(--cs)*.32));gap:3px}
.cdx-f i{width:calc(var(--cs)*.32);height:calc(var(--cs)*.32);border-radius:50%;background:light-dark(#8a5b2f,#2d1b0b);box-shadow:inset 0 1.5px 2px rgba(30,12,0,.55)}
.cdx-f i.b{background:radial-gradient(circle at 35% 28%,#8d8d92,#17171a 60%);box-shadow:0 1px 2px rgba(0,0,0,.5)}
.cdx-f i.w{background:radial-gradient(circle at 35% 28%,#fff,#d9d5c9 70%);box-shadow:0 1px 2px rgba(0,0,0,.45),inset 0 0 0 1px rgba(90,70,40,.3)}
.cdx.won .cdx-code .cdx-peg{animation:pop .6s cubic-bezier(.3,1.6,.5,1) both}
.cdx-pal{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:6px}
.cdx-pb{height:46px;border-radius:12px;background:var(--surf);display:grid;place-items:center}
.cdx-pb .cdx-peg{--cs:min(32px,7.6vw);pointer-events:none}
.cdx-pb:disabled{opacity:.3}
.sheet .cdx-peg{--cs:26px;vertical-align:middle;margin:0 2px}
.hb-txt .cdx-peg{--cs:20px;vertical-align:-5px;margin:0 1px}`);
  },
  gen(d){
    const [k,c,rep,max]=LV[d];
    const code=rep?range(k).map(()=>Math.random()*c|0):shuffle(range(c)).slice(0,k);
    return{k,c,rep,max,code};
  },
  init:p=>({st:{g:[],f:[],cur:new Array(p.k).fill(-1),rev:[]}}),
  render,
  fit(S,W,H){
    const {k,max}=S.p;
    const byH=(H-24-4*max)/(1.08*max+1),byW=(W-60)/(k*1.18+1.6);
    const cs=Math.max(22,Math.min(44,Math.floor(Math.min(byH,byW))));
    CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px;--fk:${Math.ceil(k/2)}`;
  },
  toolsLive:true,
  tools(S,{undo,hint}){
    const p=S.p,st=S.st,full=!st.cur.includes(-1),empty=st.cur.every(v=>v<0);
    const pal=range(p.c).map(i=>`<button class="cdx-pb" data-act="g" data-x="k${i}" aria-label="Couleur ${i+1}"${full||(!p.rep&&st.cur.includes(i))?' disabled':''}>${peg(i)}</button>`).join('');
    return `<div class="cdx-pal" style="--k:${p.c}">${pal}</div><div class="trow">${CT.tb('g','u-erase','Effacer',`data-x="erase"${empty?' disabled':''}`)}${CT.tb('g','u-check','Valider',`data-x="ok"${full?'':' disabled'}`)}${undo}${hint}</div>`;
  },
  act(S,x){
    if(S.done)return;
    const p=S.p,st=S.st;
    if(x[0]==='k'){
      const col=+x.slice(1),i=st.cur.indexOf(-1);
      if(i<0||!(col>=0&&col<p.c))return;
      if(!p.rep&&st.cur.includes(col))return;
      CT.snap();st.cur[i]=col;
    }else if(x==='erase'){
      let i=-1;for(let j=p.k-1;j>=0;j--)if(st.cur[j]>=0){i=j;break}
      if(i<0)return;
      CT.snap();st.cur[i]=-1;
    }else if(x==='ok'){
      if(st.cur.includes(-1))return;
      if(!p.rep&&new Set(st.cur).size<p.k)return;
      CT.snap();
      st.g.push(st.cur.slice());st.f.push(score(p.code,st.cur));
      st.cur=new Array(p.k).fill(-1);
    }else return;
    CT.render();CT.save();CT.check();
  },
  down(S,e){
    const t=e.target.closest('[data-i]');if(!t||!CT.board.contains(t))return;
    const i=+t.dataset.i;if(!(S.st.cur[i]>=0))return;
    CT.snap();S.st.cur[i]=-1;
    CT.render();CT.save();
  },
  explain,
  result(S){
    const st=S.st,L=st.f.length;
    if(L&&st.f[L-1][0]===S.p.k)return 'win';
    return L>=S.p.max?'lose':null;
  },
  winTitle:'Code trouvé',
  loseText:S=>`Le code était ${S.p.code.map(v=>peg(v)).join('')}`
};
(window.CTQ=window.CTQ||[]).push(['code',spec]);
})();
