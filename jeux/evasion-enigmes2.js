/* Évasion : suite de la bibliothèque d'énigmes (même format que evasion-enigmes.js, à charger juste après).
   tuyaux, laby (labyrinthe), signal (morse), melodie, motif (figure à compléter), triage, master (formule secrète). */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.interr)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,setFx,snd,say,bad,ri,pick}=X,mix=a=>X.mix(a);
const seqTo=n=>Array.from({length:n},(_,i)=>i),bold='font-weight="600"',INK='#f3dfb4';
/* allume l'un après l'autre des éléments data-f du gros plan : pas [clé, départ ms, durée ms, son] ; s'arrête si on quitte l'énigme */
let run=0;
function show(steps){
  const CT=X.ct(),S=CT.S,z=S.v.z,id=++run;
  for(const [k,t,d,n] of steps)setTimeout(()=>{
    if(id!==run||CT.S!==S||S.done||CT.view!=='game'||S.v.z!==z)return;
    const e=CT.board.querySelector(`[data-f="${k}"]`);if(n)snd(...n);if(!e)return;
    e.style.opacity='1';setTimeout(()=>{e.style.opacity='0'},d);
  },t);
}

/* ---------- tuyaux : tourner les pièces pour relier l'arrivée (à gauche) à la sortie (à droite) ; e.liq couleur, e.say nom du fluide ---------- */
/* ouvertures d'une pièce : 1 haut, 2 droite, 4 bas, 8 gauche */
const rot=(v,k)=>{for(let i=0;i<k;i++)v=((v<<1)|(v>>3))&15;return v},bit=(n,c,e)=>e-c===-n?1:e-c===1?2:e-c===n?4:8;
const flow=(d,m)=>{
  const n=d.n,l=[],s=d.a*n;if(!(m[s]&8))return{l,ok:false};l.push(s);
  for(let i=0;i<l.length;i++){const c=l[i],x=c%n,y=c/n|0;for(const [b,o,e,k] of[[1,4,c-n,y>0],[2,8,c+1,x<n-1],[4,1,c+n,y<n-1],[8,2,c-1,x>0]])if(k&&m[c]&b&&m[e]&o&&!l.includes(e))l.push(e)}
  const z=d.b*n+n-1;return{l,ok:l.includes(z)&&!!(m[z]&2)};
};
const toTurn=(d,q)=>d.w.map(c=>[c,[0,1,2,3].find(k=>rot(q.m[c],k)===d.t[c])]).filter(x=>x[1]);
PZ.tuyaux={
  gen(L){
    const n=[4,4,5,5][L];
    for(;;){
      const a=ri(n),b=ri(n),w=[a*n],end=b*n+n-1;
      while(w[w.length-1]!==end){const c=w[w.length-1],x=c%n,y=c/n|0,o=[[c-n,y>0],[c+1,x<n-1],[c+n,y<n-1],[c-1,x>0]].filter(([e,k])=>k&&!w.includes(e));if(!o.length)break;w.push(pick(o)[0])}
      if(w[w.length-1]!==end||w.length<n+1+L||w.length>2*n+3)continue;
      const t=new Array(n*n).fill(0);w.forEach((c,i)=>{t[c]=(i?bit(n,c,w[i-1]):8)|(i<w.length-1?bit(n,c,w[i+1]):2)});
      const m=t.map(v=>rot(v||pick([3,5,3,7]),ri(4))),d={n,a,b,t,w,m};if(!flow(d,m).ok&&toTurn(d,{m}).length>=3)return d;
    }
  },
  init:d=>({m:d.m.slice()}),
  draw(S,d,q,e){
    const n=d.n,z=n>4?46:56,x0=180-n*z/2,y0=86,f=flow(d,q.m),liq=e.liq||'#4fb5d8',cy=r=>y0+(r+.5)*z;
    let s=R(x0-5,y0-5,n*z+10,n*z+10,'#161d26',8,'stroke="#8fa0ad" stroke-width="2"')+W(`M${x0-26} ${cy(d.a)}H${x0-4}`,liq,13)+W(`M${x0+n*z+4} ${cy(d.b)}H${x0+n*z+26}`,f.ok?liq:'#4a5763',13);
    s+=q.m.map((m,i)=>{
      const x=x0+i%n*z,y=y0+(i/n|0)*z,h=z/2-1,on=f.l.includes(i),p=[[1,`V${-h}`],[2,`H${h}`],[4,`V${h}`],[8,`H${-h}`]].filter(([b])=>m&b).map(([,g])=>'M0 0'+g).join('');
      return H('q-'+i,x+1,y+1,z-2,z-2,R(x+1,y+1,z-2,z-2,'#26323d',4)+at(x+z/2,y+z/2,`<g pointer-events="none" ${A('t-'+i,'esc-turn','transform:rotate(0deg);--f:-90deg')}>${W(p,'#0a0f14',17)}${W(p,on?liq:'#8b98a8',11)}${W(p,'#fff',2.500,'opacity=".35"')}</g>`),4);
    }).join('');
    return s+T(180,346,'Touchez une pièce pour la tourner',13,INK);
  },
  tap(c,d,q){const i=+c;q.m[i]=rot(q.m[i],1);setFx('t-'+i,350);snd('cran');const f=flow(d,q.m);if(!f.ok)say(f.l.length?`${f.l.length} pièce${f.l.length>1?'s':''} alimentée${f.l.length>1?'s':''}.`:'L’arrivée, à gauche, n’est reliée à rien.');return f.ok},
  hint(d,q){const l=toTurn(d,q),nm=([c,k])=>`rangée ${(c/d.n|0)+1}, colonne ${c%d.n+1}, ${k} fois`;return['Partez de l’arrivée, à gauche, et prolongez le trajet pièce après pièce. Certaines pièces ne servent à rien.',l.length?`Commencez par tourner : ${nm(l[0])}.`:'',`À tourner : ${l.map(nm).join(' ; ')}.`].filter(Boolean)}
};

/* ---------- labyrinthe : prendre la clé, puis atteindre la sortie ; e.me(), e.key(), e.out() dessins ---------- */
const DN=['haut','droite','bas','gauche'],stp=n=>[-n,1,n,-1],ways=v=>[1,2,4,8].filter(b=>v&b).length;
/* avance jusqu'au prochain croisement, tournant, clé ou sortie */
const slide=(d,p,k,has)=>{const s=stp(d.n)[k],b=1<<k;if(!(d.o[p]&b))return p;do p+=s;while(d.o[p]&b&&ways(d.o[p])===2&&p!==d.e&&(has||p!==d.k));return p};
const goTo=(d,a,z,has)=>{const l=[{p:a,w:[]}],seen=new Set([a]);for(let i=0;i<l.length;i++){const u=l[i];if(u.p===z)return u.w;for(let k=0;k<4;k++){const e=slide(d,u.p,k,has);if(!seen.has(e)){seen.add(e);l.push({p:e,w:[...u.w,k]})}}}return []};
PZ.laby={
  gen(L){
    const n=[5,6,7,7][L],D=stp(n),o=new Array(n*n).fill(0),st=[ri(n*n)],seen=new Set(st);
    while(st.length){const c=st[st.length-1],x=c%n,y=c/n|0,l=[y>0,x<n-1,y<n-1,x>0].map((ok,k)=>ok&&!seen.has(c+D[k])?k:-1).filter(k=>k>=0);if(!l.length){st.pop();continue}const k=pick(l),e=c+D[k];o[c]|=1<<k;o[e]|=1<<((k+2)%4);seen.add(e);st.push(e)}
    const dist=a=>{const r=new Array(n*n).fill(-1),l=[a];r[a]=0;for(const c of l)for(let k=0;k<4;k++)if(o[c]>>k&1&&r[c+D[k]]<0){r[c+D[k]]=r[c]+1;l.push(c+D[k])}return r};
    const s=(n-1)*n,ds=dist(s),e=ds.indexOf(Math.max(...ds)),de=dist(e);let k=-1;for(let c=0;c<n*n;c++)if(c!==s&&c!==e&&(k<0||ds[c]+de[c]>ds[k]+de[k]))k=c;
    return{n,o,s,e,k};
  },
  init:d=>({p:d.s,k:0,v:[d.s]}),
  draw(S,d,q,e){
    const n=d.n,z=Math.floor(240/n),x0=180-n*z/2,y0=74,mid=c=>[x0+(c%n+.5)*z,y0+((c/n|0)+.5)*z],D=stp(n),f=X.fx(),k=z/40;
    const see=c=>d.L<2||q.v.includes(c)||q.v.some(v=>[0,1,2,3].some(i=>d.o[v]>>i&1&&v+D[i]===c));
    let s=R(x0-4,y0-4,n*z+8,n*z+8,'#07090d',5,'stroke="#8fa0ad" stroke-width="2"'),w='';
    for(let c=0;c<n*n;c++){if(!see(c))continue;const x=x0+c%n*z,y=y0+(c/n|0)*z;s+=R(x,y,z,z,q.v.includes(c)?e.on||'#6a5636':e.off||'#3a3024');
      if(!(d.o[c]&1))w+=`M${x} ${y}h${z}`;if(!(d.o[c]&2))w+=`M${x+z} ${y}v${z}`;if(!(d.o[c]&4))w+=`M${x} ${y+z}h${z}`;if(!(d.o[c]&8))w+=`M${x} ${y}v${z}`}
    s+=W(w,e.wall||'#d9b878',3);if(see(d.e))s+=at(...mid(d.e),e.out(),k);if(!q.k&&see(d.k))s+=at(...mid(d.k),e.key(),k);
    const p=mid(q.p),o=mid(f&&f.k==='pas'&&f.from?f.from[0]:q.p);
    s+=`<g ${A('pas','esc-glis',`transform:translate(${p[0]}px,${p[1]}px);--f:translate(${o[0]}px,${o[1]}px)`)}>${at(0,0,e.me(),k)}</g>`;
    return s+[['3','←'],['0','↑'],['2','↓'],['1','→']].map(([i,t],j)=>B('q-'+i,28+j*78,330,70,52,t)).join('');
  },
  tap(c,d,q,e){
    const k=+c,p=slide(d,q.p,k,q.k);if(p===q.p){say('Un mur.');snd('faux');return false}
    const s=stp(d.n)[k];setFx('pas',350,[q.p]);for(let x=q.p;x!==p;){x+=s;if(!q.v.includes(x))q.v.push(x)}q.p=p;
    if(p===d.k&&!q.k){q.k=1;snd('prise');say(e.got||'Vous avez la clé. Trouvez maintenant la sortie.');return false}
    snd('bois');if(p===d.e){if(q.k)return true;say(e.shut||'La sortie est fermée : il faut d’abord trouver la clé.')}else say(q.k?'Cherchez la sortie.':'Cherchez la clé.');return false;
  },
  hint(d,q){const l=goTo(d,q.p,q.k?d.e:d.k,q.k);return[q.k?'Vous avez la clé : il reste à rejoindre la sortie.':'Il faut d’abord passer prendre la clé, puis aller à la sortie.',`Prochain pas : ${DN[l[0]]||'aucun'}.`,`${q.k?'Jusqu’à la sortie':'Jusqu’à la clé'} : ${l.map(k=>DN[k]).join(', ')}.`]}
};

/* ---------- signal : un mot en morse, à lire sur une lampe et à composer ; la table (X.morse()) est à donner dans un texte du lieu ---------- */
const ML='AEIMNORSTU',MC={A:'.-',E:'.',I:'..',M:'--',N:'-.',O:'---',R:'.-.',S:'...',T:'-',U:'..-'},dots=c=>MC[c].replace(/\./g,'•').replace(/-/g,'—');
const WORDS=[['MER','MAT','ROI','AMI','ETE','SUR'],['TIR','NET','UNE','ANE','MOT','RAT'],['ROSE','NUIT','MARS','ANSE','TOUR','RAME'],['SOIR','TERRE','MARIN','TRAIN','ROUTE','MONTRE']];
X.morse=()=>`<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2px 18px;margin-bottom:9px">${[...ML].map(c=>`<span><b>${c}</b> &nbsp;${dots(c)}</span>`).join('')}</div><p>• éclat court, — éclat long</p>`;
PZ.signal={
  gen:L=>({a:[...pick(WORDS[L])].map(c=>ML.indexOf(c))}),
  init:d=>({w:d.a.map(()=>0),j:0}),
  draw(S,d,q,e){
    const n=d.a.length,g=Math.min(62,306/n),x=i=>180+(i-(n-1)/2)*g,bw=Math.min(46,g-5);
    return R(110,66,140,92,'#10161c',12,'stroke="#8fa0ad" stroke-width="2"')+C(180,112,34,'#2a333b','stroke="#cfd8de" stroke-width="3"')+`<g data-f="l" style="opacity:0">${C(180,112,62,U('glow'))}${C(180,112,31,e.lamp||'#fff3c0')}</g>`+B('q-v',100,166,160,38,q.j?'Revoir le signal':'Voir le signal',1)
      +T(180,224,d.L<2&&q.j?d.a.map(i=>dots(ML[i])).join('   /   '):'un éclat court ou long, une pause entre les lettres',d.L<2&&q.j?14:11.500,INK)
      +`<g ${A('faux','esc-shake')}>`+q.w.map((w,i)=>R((x(i)-bw/2).toFixed(1),264,bw.toFixed(1),46,'#f8efd8',7,'stroke="#0007" stroke-width="2"')+`<g ${A('w-'+i,'esc-chiffre')}>${T(x(i).toFixed(1),298,ML[w],28,'#2a1a10',bold)}</g>`+H('q-u'+i,(x(i)-g/2+1).toFixed(1),232,(g-2).toFixed(1),32,W(`M${x(i)-8} 256L${x(i)} 247L${x(i)+8} 256`,INK,4))+H('q-d'+i,(x(i)-g/2+1).toFixed(1),310,(g-2).toFixed(1),32,W(`M${x(i)-8} 318L${x(i)} 327L${x(i)+8} 318`,INK,4))).join('')+'</g>'+B('q-ok',110,350,140,40,'Valider',1);
  },
  tap(c,d,q,e){
    if(c==='ok'){if(q.w.join()===d.a.join())return true;bad(e.no||'Ce n’est pas le mot du signal.');return false}
    if(c==='v'){let t=350;const l=[];for(const i of d.a){for(const m of MC[ML[i]]){const u=m==='.'?240:760;l.push(['l',t,u,['cran']]);t+=u+260}t+=900}q.j=1;show(l);say('Regardez la lampe…');return false}
    const i=+c.slice(1),k=ML.length;q.w[i]=(q.w[i]+(c[0]==='u'?1:k-1))%k;setFx('w-'+i,220);snd('cran');return false;
  },
  hint:d=>['Notez les éclats lettre par lettre, puis cherchez-les dans la table des signaux.',`Le signal : ${d.a.map(i=>dots(ML[i])).join(' / ')}.`,`Le mot est <b>${d.a.map(i=>ML[i]).join('')}</b>.`]
};

/* ---------- mélodie : rejouer une suite de cinq notes numérotées ; e.key(i) dessin (54 × 110, haut en 0), e.v libellé du bouton ---------- */
PZ.melodie={
  gen(L){const s=[];while(s.length<4+L){const x=ri(5),n=s.length;if(n>1&&s[n-1]===x&&s[n-2]===x)continue;s.push(x)}return{s}},
  init:()=>({n:0}),
  draw(S,d,q,e){
    return (e.top?e.top(S):'')+d.s.map((_,i)=>C(180+(i-(d.s.length-1)/2)*22,184,6.500,i<q.n?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.200"')).join('')
      +seqTo(5).map(i=>H('q-'+i,33+i*60,206,54,124,at(60+i*60,210,`<g ${A('n-'+i,'esc-ding')}>${e.key(i)}</g><g data-f="${i}" style="opacity:0" pointer-events="none">${R(-27,-4,54,122,'#ffe08a',8,'opacity=".55"')}</g>`+T(0,104,i+1,16,'#fff',bold+' stroke="#0008" stroke-width="3" paint-order="stroke"')))).join('')+B('q-v',100,344,160,42,e.v||'Écouter',1);
  },
  tap(c,d,q,e){
    if(c==='v'){q.n=0;show(d.s.map((k,i)=>[k,350+i*620,420,['cloche',k]]));say('Écoutez et regardez…');return false}
    const i=+c;run++;snd('cloche',i);setFx('n-'+i,380);
    if(i===d.s[q.n]){q.n++;if(q.n===d.s.length)return true;say('Oui, continuez…')}else{q.n=0;say(e.no||'Fausse note. Reprenez depuis le début.')}return false;
  },
  hint:(d,q,e)=>[`Touchez « ${e.v||'Écouter'} », puis rejouez l’air. Chaque note s’allume : le son n’est pas indispensable.`,`Les premières notes : ${d.s.slice(0,3).map(i=>i+1).join(' ')}.`,`L’air entier : ${d.s.map(i=>i+1).join(' ')}.`]
};

/* ---------- motif : compléter la moitié droite d'une figure ; e.col [[couleur, nom],…] (la première est « vide ») ---------- */
const goalOf=(d,i)=>{const r=i/3|0,c=i%3;return d.g[(d.L<2?r:d.n-1-r)*3+2-c]};
PZ.motif={
  gen(L){const n=[4,5,5,6][L],k=[2,3,3,4][L];for(;;){const g=seqTo(n*3).map(()=>ri(3)?ri(k):0),u=new Set(g);if(u.size===k&&g.filter(x=>x).length>=n)return{n,k,g}}},
  init:d=>({r:d.g.map(()=>0)}),
  draw(S,d,q,e){
    const z=40,x0=60,y0=88,c=(x,y,v)=>R(x0+x*z+1.5,y0+y*z+1.5,z-3,z-3,e.col[v][0],e.rx===undefined?5:e.rx,'stroke="#0006" stroke-width="1.500"');
    return T(180,76,d.L<2?'La moitié droite est le reflet de la gauche':'Un demi-tour, et la figure reste la même',12.500,INK)+R(x0-5,y0-5,250,d.n*z+10,e.lead||'#1b1410',6,'stroke="#d9a441" stroke-width="2"')
      +d.g.map((v,i)=>c(i%3,i/3|0,v)).join('')+q.r.map((v,i)=>H('q-'+i,x0+(3+i%3)*z+1,y0+(i/3|0)*z+1,z-2,z-2,`<g ${A('c-'+i,'esc-in')}>${c(3+i%3,i/3|0,v)}</g>`,4)).join('')+W(`M180 ${y0-5}V${y0+d.n*z+5}`,'#ffd36b',2.500,'stroke-dasharray="6 5"')+B('q-r',100,344,160,40,'Tout effacer');
  },
  tap(c,d,q){
    if(c==='r'){q.r=q.r.map(()=>0);snd('bois');return false}
    const i=+c;q.r[i]=(q.r[i]+1)%d.k;setFx('c-'+i,200);snd('cran');const n=q.r.filter((v,j)=>v!==goalOf(d,j)).length;if(!n)return true;if(d.L<2)say(`Encore ${n} case${n>1?'s':''} à corriger.`);return false;
  },
  hint(d,q,e){const n=q.r.filter((v,j)=>v!==goalOf(d,j)).length,row=r=>[0,1,2].map(c=>e.col[goalOf(d,r*3+c)][1]).join(', ');return[d.L<2?'La colonne qui touche la ligne du milieu copie sa voisine de gauche ; la plus à droite copie la plus à gauche.':'Tournez la figure d’un demi-tour dans votre tête : la rangée du haut, à droite, est celle du bas, à gauche, lue à l’envers.',`Il reste ${n} case${n>1?'s':''} fausse${n>1?'s':''}. Première rangée, à droite : ${row(0)}.`,`À droite, de haut en bas : ${seqTo(d.n).map(row).join(' ; ')}.`]}
};

/* ---------- triage : trois voies en cul-de-sac, seul le dernier élément de chacune bouge ; e.tok(i) dessin (46 de large), e.nm nom d'une voie ---------- */
const enc=t=>t.map(x=>x.join('')).join('|'),CAP=(n,i)=>i?3:n;
const moves=(n,t)=>{const o=[];for(let a=0;a<3;a++)if(t[a].length)for(let b=0;b<3;b++)if(a!==b&&t[b].length<CAP(n,b)){const u=t.map(x=>x.slice());u[b].push(u[a].pop());o.push([a,b,u])}return o};
/* distance de chaque disposition à l'arrivée (0, 1, 2… sur la première voie) */
const maps={},far=n=>{if(maps[n])return maps[n];const g=[seqTo(n),[],[]],m=new Map([[enc(g),0]]),l=[g];for(const t of l){const k=m.get(enc(t));for(const [,,u] of moves(n,t)){const c=enc(u);if(!m.has(c)){m.set(c,k+1);l.push(u)}}}return maps[n]=m};
const sorted=(n,t)=>{const m=far(n),o=[];t=t.map(x=>x.slice());for(let k=m.get(enc(t));k>0;k--){const x=moves(n,t).find(([,,u])=>m.get(enc(u))===k-1);o.push([x[0],x[1]]);t=x[2]}return o};
PZ.triage={
  gen(L){const n=L<2?4:5,l=[...far(n)].filter(([c,k])=>k&&c.endsWith('||')).sort((a,b)=>a[1]-b[1]),h=l.length,s=pick(L===0?l.slice(0,h/2|0):L===1?l.slice(h/2|0):L===2?l.slice(h/3|0,h*2/3|0):l.slice(h*2/3|0));return{n,s:[...s[0].split('|')[0]].map(Number)}},
  init:d=>({t:[d.s.slice(),[],[]],k:-1}),
  draw(S,d,q,e){
    return q.t.map((l,r)=>{const y=126+r*74,sel=q.k===r;return H('q-'+r,24,y-40,312,68,R(24,y-40,312,68,sel?'#ffd36b2a':'#ffffff0c',10,`stroke="${sel?'#ffd36b':'#f3dfb4'}" stroke-opacity="${sel?1:.25}" stroke-width="1.500"`)+W(`M34 ${y+20}H${58+CAP(d.n,r)*50}`,'#8fa0ad',3)+R(30,y-6,6,28,'#b3422e',2)+T(312,y+2,r+1,16,'#b9a98a',bold)+l.map((w,i)=>at(66+i*50,sel&&i===l.length-1?y-8:y,`<g ${A('m-'+w,'esc-pop2')}>${e.tok(w)}</g>`)).join(''))}).join('')
      +T(68,340,'À former',12.500,INK)+seqTo(d.n).map(i=>at(126+i*40,350,e.tok(i),.72)).join('')+B('q-r',28,352,80,34,'Reprendre');
  },
  tap(c,d,q,e){
    if(c==='r'){q.t=[d.s.slice(),[],[]];q.k=-1;snd('bois');return false}
    const i=+c,nm=e.nm||'voie';if(q.k<0){if(!q.t[i].length){say('Rien à déplacer ici.');return false}q.k=i;snd('tap');say('Où l’envoyer ?');return false}
    const k=q.k;q.k=-1;if(k===i){snd('tap');return false}
    if(q.t[i].length>=CAP(d.n,i)){say(`La ${nm} ${i+1} est pleine.`);snd('faux');return false}
    const w=q.t[k].pop();q.t[i].push(w);setFx('m-'+w,300);snd('bois');say('Déplacement fait. Au suivant.');return enc(q.t)===enc([seqTo(d.n),[],[]]);
  },
  hint(d,q,e){const l=sorted(d.n,q.t),nm=e.nm||'voie';return[q.t[0][0]===0?`Le fond de la première ${nm} est déjà bon : occupez-vous des suivants.`:`Le premier à remettre en place est celui du fond, contre le butoir. Dégagez-le en répartissant les autres sur les deux autres ${nm}s.`,`Prochain déplacement : de la ${nm} ${l[0][0]+1} vers la ${nm} ${l[0][1]+1}.`,`Tous les déplacements (${l.length}) : ${l.map(([a,b])=>`${a+1} vers ${b+1}`).join(', ')}.`]}
};

/* ---------- formule secrète : trouver une suite de couleurs par essais ; e.col [[couleur, nom],…] (six), e.tok(couleur) dessin ---------- */
const judge=(a,w)=>{let x=0,y=0;const u=[],v=[];a.forEach((c,i)=>{if(c===w[i])x++;else{u.push(c);v.push(w[i])}});for(const c of v){const i=u.indexOf(c);if(i>=0){u.splice(i,1);y++}}return[x,y]};
PZ.master={
  gen(L){const n=[3,3,4,4][L],k=[4,5,5,6][L];return{n,k,a:L<3?mix(seqTo(k)).slice(0,n):seqTo(n).map(()=>ri(k))}},
  init:d=>({w:seqTo(d.n),h:[]}),
  draw(S,d,q,e){
    const x=(i,g)=>180+(i-(d.n-1)/2)*g;
    return q.w.map((c,i)=>H('q-'+i,x(i,68)-32,66,64,78,R(x(i,68)-32,66,64,78,'#ffffff12',10,'stroke="#f3dfb4" stroke-opacity=".35" stroke-width="1.500"')+at(x(i,68),106,`<g ${A('c-'+i,'esc-pop2')}>${e.tok(e.col[c][0])}</g>`))).join('')+R(26,152,308,186,'#0a0f14',10,'opacity=".6"')
      +(q.h.length?q.h.slice(-6).map((w,r)=>{const [a,b]=judge(d.a,w),y=172+r*28;return w.map((c,i)=>C(52+i*28,y,10,e.col[c][0],'stroke="#fff" stroke-opacity=".5" stroke-width="1.200"')).join('')+T(254,y+4.5,`${a} bien placé${a>1?'s':''}, ${b} mal placé${b>1?'s':''}`,11.500,INK)}).join(''):T(180,232,'Touchez un élément pour changer sa couleur,',13,INK)+T(180,252,'puis essayez votre mélange.',13,INK))+B('q-ok',110,348,140,42,'Essayer',1);
  },
  tap(c,d,q){
    if(c==='ok'){if(q.w.join()===d.a.join())return true;q.h.push(q.w.slice());const [a,b]=judge(d.a,q.w);say(`${a} bien placé${a>1?'s':''}, ${b} de la bonne couleur mais mal placé${b>1?'s':''}.`);snd('faux');return false}
    const i=+c;q.w[i]=(q.w[i]+1)%d.k;setFx('c-'+i,250);snd('cran');return false;
  },
  hint(d,q,e){return[`${d.n} places, ${d.k} couleurs possibles${d.L<3?', toutes différentes dans la formule':', et une couleur peut servir plusieurs fois'}. Ne changez qu’une ou deux places entre deux essais.`,`La première couleur est : ${e.col[d.a[0]][1]}.`,`La formule : ${d.a.map(i=>e.col[i][1]).join(', ')}.`]}
};
})();
