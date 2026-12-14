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

function render(S){
  const p=S.p,st=S.st,done=S.done,cur=done?-1:st.g.length;
  let o='<div class="cdx-code" aria-label="Code secret">';
  for(let i=0;i<p.k;i++)o+=done||st.rev.includes(i)?peg(p.code[i]):'<span class="cdx-peg cdx-q">?</span>';
  o+='</div><div class="cdx-rows">';
  for(let r=0;r<p.max;r++){
    let cl='cdx-row';
    if(r===cur)cl+=' cur';else if(r>=st.g.length)cl+=' fut';
    o+=`<div class="${cl}"><span class="cdx-n">${r+1}</span><div class="cdx-g">`;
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
  rules:`<ul><li>Un code secret de 4 ou 5 couleurs est caché en haut du plateau. En facile, ses couleurs sont toutes différentes ; ensuite, une couleur peut revenir.</li><li>Après chaque essai, une pastille pleine signale une couleur bien placée, une pastille creuse une couleur présente mais mal placée. L’ordre de ces pastilles ne dit pas de quelle position il s’agit.</li><li>Trouvez le code avant d’avoir épuisé vos essais.</li></ul><p>Touchez les couleurs de la palette pour remplir la ligne en cours, puis Valider. Touchez une pastille de la ligne en cours pour la vider ; Effacer retire la dernière posée. L’indice révèle une position du code.</p>`,
  glyph:`<circle cx="11" cy="12" r="5" fill="#fff"/><circle cx="24" cy="12" r="5" fill="#fff" fill-opacity=".55"/><circle cx="37" cy="12" r="5" fill="#fff"/><circle cx="11" cy="25" r="5" fill="#fff" fill-opacity=".55"/><circle cx="24" cy="25" r="5" fill="#fff"/><circle cx="37" cy="25" r="5" fill="#fff" fill-opacity=".55"/><circle cx="11" cy="38" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="24" cy="38" r="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="37" cy="38" r="4" fill="none" stroke="#fff" stroke-width="2"/>`,
  setup(ct){
    CT=ct;
    ct.css(`.cdx-peg{width:var(--cs,28px);height:var(--cs,28px);flex:none;border-radius:50%;display:inline-grid;place-items:center;font:700 calc(var(--cs,28px)*.44)/1 Outfit,system-ui,sans-serif;color:#fff;background:var(--pc,transparent);box-shadow:inset 0 -2px 0 rgba(0,0,0,.2)}
.cdx-k0{--pc:light-dark(#d63a3a,#ff6b6b);color:light-dark(#fff,#3a0606)}
.cdx-k1{--pc:light-dark(#ea7a10,#ffa94d);color:#2a1600}
.cdx-k2{--pc:light-dark(#ecc417,#ffe066);color:#2e2600}
.cdx-k3{--pc:light-dark(#2f9e44,#69db7c);color:light-dark(#fff,#0b2a12)}
.cdx-k4{--pc:light-dark(#0c8599,#3bc9db);color:light-dark(#fff,#062a30)}
.cdx-k5{--pc:light-dark(#3b5bdb,#8ea2ff);color:light-dark(#fff,#0d1640)}
.cdx-k6{--pc:light-dark(#9c36b5,#da77f2);color:light-dark(#fff,#2b0a33)}
.cdx-k7{--pc:light-dark(#7a4a2a,#c9a07a);color:light-dark(#fff,#2a1a0c)}
.cdx-e{box-shadow:inset 0 0 0 2px var(--line)}
.cdx-q{background:var(--surf2);color:var(--muted);box-shadow:none}
.cdx{display:flex;flex-direction:column;align-items:center;gap:6px}
.cdx-code{display:flex;gap:calc(var(--cs)*.2);padding:4px 12px 8px;border-bottom:2px solid var(--line)}
.cdx-rows{display:grid;gap:calc(var(--cs)*.08)}
.cdx-row{display:grid;grid-template-columns:1.3em auto auto;align-items:center;gap:calc(var(--cs)*.35);padding:2px 8px;border-radius:12px}
.cdx-row.cur{background:var(--surf)}
.cdx-row.fut{opacity:.45}
.cdx-row.cur .cdx-e{box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--acc-ink) 60%,transparent)}
.cdx-n{font:500 13px/1 Inter,system-ui,sans-serif;color:var(--muted);text-align:right;font-variant-numeric:tabular-nums}
.cdx-g{display:flex;gap:calc(var(--cs)*.18)}
.cdx-f{display:grid;grid-template-columns:repeat(var(--fk),calc(var(--cs)*.3));gap:3px}
.cdx-f i{width:calc(var(--cs)*.3);height:calc(var(--cs)*.3);border-radius:50%;box-shadow:inset 0 0 0 1px var(--line)}
.cdx-f i.b{background:var(--ink);box-shadow:none}
.cdx-f i.w{box-shadow:inset 0 0 0 2px var(--ink)}
.cdx.won .cdx-code .cdx-peg{animation:pop .6s cubic-bezier(.3,1.6,.5,1) both}
.cdx-pal{display:grid;grid-template-columns:repeat(var(--k),minmax(0,1fr));gap:6px}
.cdx-pb{height:46px;border-radius:12px;background:var(--surf);display:grid;place-items:center}
.cdx-pb .cdx-peg{--cs:30px;pointer-events:none}
.cdx-pb:active{background:var(--surf2)}
.cdx-pb:disabled{opacity:.3}
.sheet .cdx-peg{--cs:26px;vertical-align:middle;margin:0 2px}`);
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
  hint(S){
    const st=S.st,free=range(S.p.k).filter(i=>!st.rev.includes(i));
    if(!free.length)return -1;
    CT.snap();st.rev.push(free[Math.random()*free.length|0]);
    return true;
  },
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
