/* Casse-tête : Taquin (petits jeux). Mélange par marche aléatoire du trou depuis la position rangée
   (donc toujours soluble). Les pièces sont des éléments persistants positionnés en absolu : un coup
   ne fait que changer leur position, d'où un glissement par transition CSS. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const SZ={facile:3,moyen:4,difficile:5,expert:6};
const lvl=S=>CT.LL(spec,S.diff);
const gapOf=n=>n>4?4:5;
const solved=t=>t.every((v,i)=>v===(i+1)%t.length);

function render(S){
  const n=S.p.n,N=n*n,t=S.st.t,B=CT.board,cs=CT.cs,g=gapOf(n);
  const ok=B.classList.contains('taq')&&B.childElementCount===N-1&&B.firstElementChild&&B.firstElementChild.classList.contains('tq');
  if(!ok){
    B.className='taq';
    B.innerHTML=range(N-1).map(i=>`<div class="tq" data-v="${i+1}"><span>${i+1}</span></div>`).join('');
  }
  const byV=[];for(const el of B.children)byV[+el.dataset.v]=el;
  for(let i=0;i<N;i++){
    const v=t[i];if(!v)continue;
    const el=byV[v];if(!el)continue;
    const r=i/n|0,k=i%n;
    el.style.left=`${g+k*(cs+g)}px`;el.style.top=`${g+r*(cs+g)}px`;
    el.style.setProperty('--d',r+k);
    el.dataset.i=i;
    el.classList.toggle('ok',v===i+1);
  }
  B.classList.toggle('won',S.done&&S.result==='win');
  const k=S.st.n;
  CT.sub(`${lvl(S)} · ${k} coup${k>1?'s':''}`);
}

const spec={
  name:'Taquin',alias:'Pièces à faire glisser',fam:'petits',ord:4,pal:'slate',noun:'partie',
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  rule:'Faites glisser les pièces dans le trou pour les remettre dans l’ordre.',
  rules:`<ul><li>Les pièces numérotées sont mélangées sur le plateau, autour d’un seul trou.</li><li>Une pièce voisine du trou peut glisser dedans.</li><li>Le but est de ranger les pièces dans l’ordre, de gauche à droite et de haut en bas, le trou en bas à droite.</li></ul><p>Touchez une pièce sur la même ligne ou la même colonne que le trou : elle glisse, avec toutes celles qui la séparent du trou. Une pièce à sa place prend la couleur du jeu.</p>`,
  glyph:`<rect x="5" y="5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="18.5" y="5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="32" y="5" width="11" height="11" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="5" y="18.5" width="11" height="11" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="18.5" y="18.5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="32" y="18.5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="5" y="32" width="11" height="11" rx="2.5" fill="#fff"/><rect x="18.5" y="32" width="11" height="11" rx="2.5" fill="#fff" fill-opacity=".6"/><path d="M33 37.5h6M36 34.5l3 3-3 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".7"/>`,
  setup(ct){
    CT=ct;
    ct.css(`.taq{border-radius:calc(var(--cs)*.22 + 4px);background:var(--surf2)}
.taq .tq{position:absolute;width:var(--cs);height:var(--cs);border-radius:calc(var(--cs)*.2);display:grid;place-items:center;background:var(--bg);box-shadow:inset 0 -3px 0 var(--line),0 1px 2px rgba(0,0,0,.12);font:600 calc(var(--cs)*.42)/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--ink);transition:left .13s ease,top .13s ease,background .2s}
.taq .tq span{pointer-events:none}
.taq .tq.ok{background:color-mix(in srgb,var(--acc) 16%,var(--bg));color:var(--acc-ink)}
.taq.won .tq{animation:pop .6s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--d,0)*35ms)}
@media(prefers-reduced-motion:reduce){.taq .tq{transition:none}.taq.won .tq{animation:none}}`);
  },
  gen(d){
    const n=SZ[d],N=n*n,O=CT.nb(n).o,steps=Math.max(300,60*N);
    for(let at=0;at<20;at++){
      const t=range(N).map(i=>(i+1)%N);
      let e=N-1,prev=-1;
      for(let s=0;s<steps;s++){
        const opts=O[e].filter(x=>x!==prev);
        const x=opts[Math.random()*opts.length|0];
        t[e]=t[x];t[x]=0;prev=e;e=x;
      }
      if(!solved(t))return{n,t};
    }
    return null;
  },
  init:p=>({st:{t:p.t.slice(),n:0}}),
  render,
  fit(S,W,H){
    const n=S.p.n,g=gapOf(n);
    const cs=Math.max(30,Math.min(84,Math.floor((Math.min(W,H)-g*(n+1))/n)));
    const side=n*cs+(n+1)*g;
    CT.cs=cs;CT.board.style.cssText=`--cs:${cs}px;width:${side}px;height:${side}px`;
  },
  down(S,e){
    const el=CT.cellAt(e);if(!el)return;
    const n=S.p.n,t=S.st.t,c=+el.dataset.i,z=t.indexOf(0);
    if(c===z||t[c]===0)return;
    let step=0;
    if((c/n|0)===(z/n|0))step=c<z?-1:1;
    else if(c%n===z%n)step=c<z?-n:n;
    else return;
    CT.snap();
    for(let i=z;i!==c;i+=step)t[i]=t[i+step];
    t[c]=0;S.st.n++;
    CT.render();CT.save();CT.check();
  },
  won:S=>solved(S.st.t)
};
(window.CTQ=window.CTQ||[]).push(['taquin',spec]);
})();
