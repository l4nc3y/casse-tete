/* Casse-tête : Taquin (petits jeux). Mélange par marche aléatoire du trou depuis la position rangée
   (donc toujours soluble). Les pièces et le trou sont des éléments persistants positionnés en absolu :
   un coup ne fait que changer leur position, d'où un glissement par transition CSS.
   Aide graduée : méthode humaine (ligne du haut, puis colonne de gauche, on réduit, on finit le 3 × 3).
   Le prochain mouvement vient d'une recherche exacte : en largeur sur (pièces visées, trou) sans toucher
   aux pièces déjà rangées, puis IDA* (distance de Manhattan) sur le 3 × 3 final. */
(()=>{
let CT;
const range=n=>Array.from({length:n},(_,i)=>i);
const SZ={facile:3,moyen:4,difficile:5,expert:6};
const lvl=S=>CT.LL(spec,S.diff);
const gapOf=n=>n>4?4:5;
const solved=t=>t.every((v,i)=>v===(i+1)%t.length);

function render(S){
  const n=S.p.n,N=n*n,t=S.st.t,B=CT.board,cs=CT.cs,g=gapOf(n);
  const ok=B.classList.contains('taq')&&B.childElementCount===N&&B.firstElementChild&&B.firstElementChild.classList.contains('tq');
  if(!ok){
    B.className='taq';
    B.innerHTML=range(N-1).map(i=>`<div class="tq" data-v="${i+1}"><span>${i+1}</span></div>`).join('')+'<div class="tq tqh" data-v="0"></div>';
  }
  const byV=[];for(const el of B.children)byV[+el.dataset.v]=el;
  for(let i=0;i<N;i++){
    const v=t[i],el=byV[v];if(!el)continue;
    const r=i/n|0,k=i%n;
    el.style.left=`${g+k*(cs+g)}px`;el.style.top=`${g+r*(cs+g)}px`;
    el.style.setProperty('--d',r+k);
    el.dataset.i=i;
    el.classList.toggle('ok',v>0&&v===i+1);
    el.classList.toggle('flash',i===CT.flash);
  }
  CT.flash=-1;
  B.classList.toggle('won',S.done&&S.result==='win');
  const k=S.st.n;
  CT.sub(`${lvl(S)} · ${k} coup${k>1?'s':''}`);
}

/* ---------- aide graduée ---------- */
/* groupes à ranger dans l'ordre : pièces de la ligne o une à une, les deux dernières ensemble,
   puis la colonne o de même ; on recommence tant qu'il reste plus de 3 × 3 */
function plan(n){
  const P=[];
  for(let o=0;n-o>3;o++){
    for(let j=o;j<n-2;j++)P.push({kind:'row',o,tiles:[o*n+j+1]});
    P.push({kind:'rowpair',o,tiles:[o*n+n-1,o*n+n]});
    for(let r=o+1;r<n-2;r++)P.push({kind:'col',o,tiles:[r*n+o+1]});
    P.push({kind:'colpair',o,tiles:[(n-2)*n+o+1,(n-1)*n+o+1]});
  }
  return P;
}
/* plus court chemin pour amener 1 ou 2 pièces à leur place sans passer par les cases verrouillées ;
   les autres pièces sont indifférentes. Renvoie la case dont la pièce glisse d'abord dans le trou, ou -1. */
function bfsGroup(n,t,locked,tiles){
  const N=n*n,N2=N*N,O=CT.nb(n).o,k=tiles.length;
  const a0=t.indexOf(tiles[0]),b0=k>1?t.indexOf(tiles[1]):0,e0=t.indexOf(0);
  const ta=tiles[0]-1,tb=k>1?tiles[1]-1:0;
  const start=(a0*N+b0)*N+e0,size=N2*N,prev=new Int32Array(size).fill(-1),q=new Int32Array(size);
  prev[start]=start;
  let qh=0,qt=0,goal=-1;q[qt++]=start;
  while(qh<qt){
    const s=q[qh++],e=s%N,b=((s/N)|0)%N,a=(s/N2)|0;
    if(a===ta&&(k<2||b===tb)){goal=s;break}
    for(const x of O[e]){
      if(locked[x])continue;
      let na=a,nb=b;
      if(x===a)na=e;else if(k>1&&x===b)nb=e;
      const ns=(na*N+nb)*N+x;
      if(prev[ns]<0){prev[ns]=s;q[qt++]=ns}
    }
  }
  if(goal<0||goal===start)return -1;
  let s=goal;
  while(prev[s]!==start)s=prev[s];
  return s%N;
}
/* 3 × 3 final (en bas à droite) : IDA* ; renvoie la case dont la pièce glisse d'abord, ou -1 */
function ida3(n,t){
  const f=n-3,G=l=>(f+(l/3|0))*n+f+l%3,s=new Array(9),O=CT.nb(3).o;
  for(let l=0;l<9;l++){
    const v=t[G(l)];
    if(!v){s[l]=8;continue}
    const tr=(v-1)/n|0,tk=(v-1)%n;
    if(tr<f||tk<f)return -1;
    s[l]=(tr-f)*3+(tk-f);
  }
  const D=(a,b)=>Math.abs((a/3|0)-(b/3|0))+Math.abs(a%3-b%3);
  let h0=0,e0=-1;
  for(let l=0;l<9;l++){if(s[l]===8)e0=l;else h0+=D(l,s[l])}
  if(e0<0||h0===0)return -1;
  const path=[];let nodes=0,ab=false;
  const dfs=(e,g,prev,h,bound)=>{
    if(ab)return Infinity;
    if(g+h>bound)return g+h;
    if(h===0)return -1;
    if(++nodes>2000000){ab=true;return Infinity}
    let min=Infinity;
    for(const x of O[e]){
      if(x===prev)continue;
      const v=s[x],nh=h-D(x,v)+D(e,v);
      s[e]=v;s[x]=8;path.push(x);
      const r=dfs(x,g+1,e,nh,bound);
      if(r===-1)return -1;
      path.pop();s[x]=v;s[e]=8;
      if(r<min)min=r;
    }
    return min;
  };
  let bound=h0;
  for(let it=0;it<80;it++){
    const r=dfs(e0,0,-1,h0,bound);
    if(r===-1)return G(path[0]);
    if(ab||r===Infinity)return -1;
    bound=r;
  }
  return -1;
}
const DIRTXT=(n,d)=>d===-n?'vers le haut':d===n?'vers le bas':d===-1?'vers la gauche':'vers la droite';
function explain(S){
  const n=S.p.n,N=n*n,t=S.st.t,z=t.indexOf(0),P=plan(n);
  let gi=-1;
  for(let i=0;i<P.length;i++)if(P[i].tiles.some(v=>t[v-1]!==v)){gi=i;break}
  let x,s1;
  if(gi>=0){
    const g=P[gi],locked=new Uint8Array(N);
    for(let i=0;i<gi;i++)for(const v of P[i].tiles)locked[v-1]=1;
    x=bfsGroup(n,t,locked,g.tiles);
    const pos=g.tiles.map(v=>t.indexOf(v)),tg=g.tiles.map(v=>v-1),[a,b]=g.tiles,o=g.o+1;
    let txt;
    if(g.kind==='row')txt=`Méthode : on range la <b>ligne ${o}</b> de gauche à droite, puis la colonne ${o}, et on recommence sur le carré restant. Pièce à amener : la <b>${a}</b> (cerclée), à sa place en surbrillance.`;
    else if(g.kind==='col')txt=`La ligne ${o} est rangée : on range maintenant la <b>colonne ${o}</b> de haut en bas, sans défaire la ligne. Pièce à amener : la <b>${a}</b> (cerclée), à sa place en surbrillance.`;
    else if(g.kind==='rowpair')txt=`Les deux dernières pièces de la <b>ligne ${o}</b>, la <b>${a}</b> et la <b>${b}</b>, se rangent ensemble : on met souvent la ${a} dans le coin et la ${b} juste en dessous, puis on les fait entrer d’un tour.`;
    else txt=`Les deux dernières pièces de la <b>colonne ${o}</b>, la <b>${a}</b> et la <b>${b}</b>, se rangent ensemble : on met souvent la ${a} tout en bas et la ${b} juste à sa droite, puis on les fait entrer d’un tour.`;
    s1={text:txt,zone:tg,focus:pos};
  }else{
    x=ida3(n,t);
    const f=n-3,reg=[];
    for(let r=f;r<n;r++)for(let k=f;k<n;k++)reg.push(r*n+k);
    s1={text:n>3?'Il ne reste que le carré de 3 × 3 en bas à droite, le reste est rangé. On le termine en faisant tourner les pièces autour du trou, sans toucher au reste.'
      :'Rangez d’abord la ligne du haut (1, 2, 3), puis finissez les deux dernières lignes en faisant tourner les pièces autour du trou.',zone:reg};
  }
  if(x<0)return{steps:[s1]};
  return{steps:[
    s1,
    {text:`Prochain mouvement : faites glisser la pièce <b>${t[x]}</b> (cerclée) dans le trou, qui part ${DIRTXT(n,x-z)}, sans déranger les pièces déjà rangées.`,zone:[z],focus:[x]}
  ],apply:S=>{const tt=S.st.t;CT.snap();tt[z]=tt[x];tt[x]=0;S.st.n++;return z},label:'Jouer ce mouvement'};
}

const spec={
  name:'Taquin',alias:'Pièces à faire glisser',fam:'petits',ord:4,pal:'slate',noun:'partie',
  label:d=>`${SZ[d]} × ${SZ[d]}`,
  rule:'Faites glisser les pièces dans le trou pour les remettre dans l’ordre.',
  rules:`<ul><li>Les pièces numérotées sont mélangées sur le plateau, autour d’un seul trou.</li><li>Une pièce voisine du trou peut glisser dedans.</li><li>Le but est de ranger les pièces dans l’ordre, de gauche à droite et de haut en bas, le trou en bas à droite.</li></ul><p>Touchez une pièce sur la même ligne ou la même colonne que le trou : elle glisse, avec toutes celles qui la séparent du trou. Une pièce à sa place prend la couleur du jeu. L’indice enseigne la méthode : la ligne du haut, puis la colonne de gauche, et ainsi de suite jusqu’au dernier carré de 3 × 3.</p>`,
  vignette:`<defs><linearGradient id="v-taquin-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8aa6c6"/><stop offset="1" stop-color="#3b5270"/></linearGradient><linearGradient id="v-taquin-t" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fdebc9"/><stop offset="1" stop-color="#dcb277"/></linearGradient><linearGradient id="v-taquin-k" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7a5230"/><stop offset="1" stop-color="#452a13"/></linearGradient><linearGradient id="v-taquin-o" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7ea4cd"/><stop offset="1" stop-color="#41668f"/></linearGradient></defs><rect x="0" y="0" width="96" height="96" rx="0" fill="url(#v-taquin-b)"/><rect x="9" y="12" width="78" height="78" rx="9" fill="#0c1624" fill-opacity=".28"/><rect x="9" y="9" width="78" height="78" rx="9" fill="#a87646"/><rect x="13.5" y="13.5" width="69" height="69" rx="5" fill="url(#v-taquin-k)"/><rect x="15.5" y="16.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="15.5" y="15.5" width="21" height="21" rx="4" fill="url(#v-taquin-o)"/><rect x="17.18" y="16.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="26" y="31.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">1</text><rect x="37.5" y="16.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="37.5" y="15.5" width="21" height="21" rx="4" fill="url(#v-taquin-o)"/><rect x="39.18" y="16.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="48" y="31.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">2</text><rect x="59.5" y="16.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="59.5" y="15.5" width="21" height="21" rx="4" fill="url(#v-taquin-o)"/><rect x="61.18" y="16.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="70" y="31.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#fff">3</text><rect x="15.5" y="38.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="15.5" y="37.5" width="21" height="21" rx="4" fill="url(#v-taquin-t)"/><rect x="17.18" y="38.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="26" y="53.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a2b0d">4</text><rect x="37.5" y="38.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="37.5" y="37.5" width="21" height="21" rx="4" fill="url(#v-taquin-t)"/><rect x="39.18" y="38.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="48" y="53.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a2b0d">5</text><rect x="59.5" y="38.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="59.5" y="37.5" width="21" height="21" rx="4" fill="url(#v-taquin-t)"/><rect x="61.18" y="38.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="70" y="53.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a2b0d">6</text><rect x="15.5" y="60.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="15.5" y="59.5" width="21" height="21" rx="4" fill="url(#v-taquin-t)"/><rect x="17.18" y="60.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="26" y="75.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a2b0d">7</text><rect x="59.5" y="60.97" width="21" height="21" rx="4" fill="rgba(40,18,0,.6)"/><rect x="59.5" y="59.5" width="21" height="21" rx="4" fill="url(#v-taquin-t)"/><rect x="61.18" y="60.55" width="17.64" height="2.1" rx="1.05" fill="#fff" fill-opacity=".45"/><text x="70" y="75.5" font-size="14.5" font-family="Outfit,system-ui,sans-serif" font-weight="700" text-anchor="middle" fill="#4a2b0d">8</text>`,
  glyph:`<rect x="5" y="5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="18.5" y="5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="32" y="5" width="11" height="11" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="5" y="18.5" width="11" height="11" rx="2.5" fill="#fff" fill-opacity=".6"/><rect x="18.5" y="18.5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="32" y="18.5" width="11" height="11" rx="2.5" fill="#fff"/><rect x="5" y="32" width="11" height="11" rx="2.5" fill="#fff"/><rect x="18.5" y="32" width="11" height="11" rx="2.5" fill="#fff" fill-opacity=".6"/><path d="M33 37.5h6M36 34.5l3 3-3 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".7"/>`,
  setup(ct){
    CT=ct;
    ct.css(`.taq{border-radius:calc(var(--cs)*.2 + 4px);background:var(--tx-bois),linear-gradient(165deg,light-dark(#6d4a2c,#3b2715),light-dark(#4c3019,#22150a));box-shadow:inset 0 3px 8px rgba(0,0,0,.6),0 0 0 8px light-dark(#9a6b3f,#5b3d21),0 0 0 9.5px light-dark(#5a3a1b,#2b1a0b),0 24px 44px -4px var(--shd)}
.taq .tq{position:absolute;width:var(--cs);height:var(--cs);border-radius:calc(var(--cs)*.16);display:grid;place-items:center;background:var(--tx-bois),linear-gradient(160deg,light-dark(#fbe6c1,#c9a272),light-dark(#e2bb80,#a37a49));box-shadow:inset 0 1.5px 0 rgba(255,255,255,.65),inset 0 -3px 0 rgba(110,65,15,.35),0 3px 4px rgba(0,0,0,.4);font:700 calc(var(--cs)*.44)/1 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#4a2b0d;text-shadow:0 1px 0 rgba(255,255,255,.55);transition:left .13s ease,top .13s ease,background .2s}
.taq .tq span{pointer-events:none}
.taq .tq.ok{background:var(--tx-bois),linear-gradient(160deg,light-dark(#6f95bd,#4d739b),light-dark(#436890,#2f4c6b));color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.45)}
.taq .tqh{background:transparent;box-shadow:none;transition:none}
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
  explain,
  won:S=>solved(S.st.t)
};
(window.CTQ=window.CTQ||[]).push(['taquin',spec]);
})();
