/* Évasion : cinquième partie de la bibliothèque d'énigmes (format décrit dans evasion-enigmes.js, à charger après la quatrième).
   robot (programme), engrenages, circuit (portes logiques), menteurs, alibis, portrait (portrait-robot), sabliers, recette, monteplat. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.cardan)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,D,bfs,list,fz,setFx,snd,say,bad,ri,pick}=X,mix=a=>X.mix(a);
const seqTo=n=>Array.from({length:n},(_,i)=>i),bold='font-weight="600"',INK='#f3dfb4';
const s_=n=>n>1?'s':'',num=v=>String(Math.round(v*10)/10).replace('.',',');
const L_=(x,y,t,z,f,o='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" ${o}>${t}</text>`;

/* ---------- robot : écrire un programme A (avancer), G, D (pivoter) ; à partir de difficile, il se répète tout seul ---------- */
const RN=5,DX=[0,1,0,-1],DY=[-1,0,1,0],CM={A:'avancer',G:'pivoter à gauche',D:'pivoter à droite'};
const walk=(d,w)=>{let p=d.s,k=d.k;const tr=[p];for(let r=0;r<d.r;r++)for(let i=0;i<w.length;i++){const c=w[i];if(c==='G')k=(k+3)%4;else if(c==='D')k=(k+1)%4;else{const x=p%RN+DX[k],y=(p/RN|0)+DY[k];if(x<0||y<0||x>=RN||y>=RN||d.b.includes(y*RN+x))return{tr,k,hit:r*w.length+i+1};p=y*RN+x;tr.push(p);if(p===d.e)return{tr,k,ok:true}}}return{tr,k}};
PZ.robot={
  gen(L){
    const r=[1,1,2,3][L];
    for(;;){
      const d={s:ri(25),k:ri(4),e:-1,b:[],r};
      if(r<2){
        d.b=mix(seqTo(25)).filter(c=>c!==d.s).slice(0,6+L);const free=seqTo(25).filter(c=>c!==d.s&&!d.b.includes(c));d.e=pick(free);
        const w=bfs([d.s,d.k],([p,k])=>['A','G','D'].map(c=>{if(c==='G')return[c,[p,(k+3)%4]];if(c==='D')return[c,[p,(k+1)%4]];const x=p%RN+DX[k],y=(p/RN|0)+DY[k];return[c,x<0||y<0||x>=RN||y>=RN||d.b.includes(y*RN+x)?null:[y*RN+x,k]]}).filter(x=>x[1]),([p])=>p===d.e);
        if(!w||w.length<5+L*3||w.length>8+L*4)continue;d.w=w.join('');d.m=w.length+(L?0:2);return d;
      }
      const n=4+ri(2),w=seqTo(n).map(()=>'AAAGD'[ri(5)]).join('');if(!/A/.test(w)||!/[GD]/.test(w)||/GD|DG|GGG|DDD/.test(w+w))continue;
      const t=walk(d,w);if(t.hit||new Set(t.tr).size<t.tr.length||t.tr.length<5)continue;d.e=t.tr[t.tr.length-1];const u=walk(d,w);if(u.tr.length!==t.tr.length)continue;
      d.b=mix(seqTo(25)).filter(c=>!t.tr.includes(c)).slice(0,8);if(walk({...d,r:1},w).ok)continue;d.w=w;d.m=n;return d;
    }
  },
  init:()=>({w:'',t:null}),
  draw(S,d,q,e){
    const z=38,x0=24,y0=78,m=c=>[x0+(c%RN+.5)*z,y0+((c/RN|0)+.5)*z],t=q.t||{tr:[d.s],k:d.k},p=m(t.tr[t.tr.length-1]);
    let s=R(x0-4,y0-4,RN*z+8,RN*z+8,'#1a222c',6,'stroke="#8fa0ad" stroke-width="2"')+seqTo(25).map(c=>{const [x,y]=m(c),b=d.b.includes(c);return R(x-z/2+1,y-z/2+1,z-2,z-2,b?'#59656f':'#2c3947',3)+(b?W(`M${x-10} ${y-10}L${x+10} ${y+10}M${x+10} ${y-10}L${x-10} ${y+10}`,'#39424b',3):'')}).join('');
    const [ex,ey]=m(d.e),[sx,sy]=m(d.s);s+=C(ex,ey,13,'#4fb36a','opacity=".35"')+W(`M${ex-5} ${ey+11}V${ey-11}L${ex+9} ${ey-6}L${ex-5} ${ey-1}`,'#7dff9a',2.500)+C(sx,sy,15,'none','stroke="#ffd36b" stroke-width="1.500" stroke-dasharray="3 3"');
    if(t.tr.length>1)s+=W('M'+t.tr.map(c=>m(c).join(' ')).join('L'),'#ffd36b',3,'stroke-dasharray="5 5" opacity=".8"');
    s+=at(p[0],p[1],`<g ${A('robot','esc-pop2')}><g transform="rotate(${t.k*90})">${R(-11,-9,22,20,U('steel'),5,'stroke="#20272d" stroke-width="1.500"')}${P('M-7 -9L0 -17L7 -9Z','#ff8a3c')}${C(-4.5,-2,2.500,'#1c2a3a')}${C(4.5,-2,2.500,'#1c2a3a')}</g></g>`);
    s+=T(280,86,d.r>1?`Joué ${d.r} fois de suite`:'Programme',11.500,INK,bold)+seqTo(Math.max(d.m,q.w.length)).map(i=>{const x=222+(i%4)*29,y=94+(i>>2)*33,c=q.w[i];return R(x,y,27,30,c?'#ffd36b':'#ffffff12',5,'stroke="#f3dfb4" stroke-opacity=".3"')+(c?T(x+13.5,y+21,c==='A'?'↑':c==='G'?'↶':'↷',18,'#3a2208',bold):'')}).join('');
    return s+B('q-A',24,284,100,46,'↑ Avancer')+B('q-G',130,284,100,46,'↶ Gauche')+B('q-D',236,284,100,46,'↷ Droite')+B('q-x',24,342,100,42,'Effacer')+B('q-r',130,342,64,42,'Vider')+B('q-go',200,342,136,42,'Lancer',1);
  },
  tap(c,d,q){
    if(c==='go'){if(!q.w){say('Le programme est vide.');return false}const t=walk(d,q.w);q.t={tr:t.tr,k:t.k};setFx('robot',400);snd('bois');if(t.ok)return true;bad(t.hit?`Boum : un obstacle à l’instruction ${(t.hit-1)%q.w.length+1}${d.r>1?`, au passage ${((t.hit-1)/q.w.length|0)+1}`:''}.`:'Le robot s’arrête avant le drapeau.');return false}
    q.t=null;if(c==='x')q.w=q.w.slice(0,-1);else if(c==='r')q.w='';else if(q.w.length>=d.m){say(`${d.m} instructions au plus.`);snd('faux');return false}else q.w+=c;snd('cran');return false;
  },
  hint:(d,q)=>['La flèche orange montre le devant du robot. Pivoter le fait tourner sur place, sans avancer.'+(d.r>1?` Le programme se répète ${d.r} fois : cherchez un petit motif qui revient dans le trajet.`:''),`Le programme commence par : ${[...d.w.slice(0,2)].map(c=>CM[c]).join(', ')}.`,`Le programme : ${[...d.w].map(c=>CM[c]).join(', ')}.`]
};

/* ---------- engrenages : combler exactement l'espace, avec le bon nombre de roues pour le sens de rotation ---------- */
const cogs=(r,n)=>{let p='';for(let i=0;i<n;i++)for(const [o,k] of[[-.6,.84],[-.34,1],[.34,1],[.6,.84]]){const a=(i*2+o)*Math.PI/n;p+=(p?'L':'M')+(r*k*Math.cos(a)).toFixed(1)+' '+(r*k*Math.sin(a)).toFixed(1)}return p+'Z'};
const cog=(r,f='#d9a441')=>P(cogs(r+2,Math.max(7,Math.round(r*.7))),f,'stroke="#3a2208" stroke-width="1.200"')+C(0,0,(r*.3).toFixed(1),'#2a1a0c');
const fills=d=>{const o=[];for(let k=1;k<1<<d.g.length;k++){const l=seqTo(d.g.length).filter(i=>k>>i&1);if(l.reduce((s,i)=>s+d.g[i],0)===d.D)o.push(l)}return o};
const rightWay=(d,l)=>(l.length%2===1)===(d.w===1); /* moteur vers la droite : la sortie tourne pareil après un nombre impair de roues */
PZ.engrenages={
  gen(L){const n=[5,6,6,7][L],T0=[7,9,11,13][L];for(;;){const d={D:T0,g:seqTo(n).map(()=>1+ri(5)),w:ri(2)},f=fills(d),a=f.filter(l=>rightWay(d,l)),k=new Set(a.map(l=>l.map(i=>d.g[i]).sort().join()));if(!a.length||L&&a.length===f.length||k.size>(L>1?1:3)||a.some(l=>l.length<2+(L>1)))continue;return d}},
  init:()=>({l:[]}),
  draw(S,d,q){
    const u=118/d.D,y=160;let x=62;const arrow=(x,y,r,cw,c)=>W(cw?`M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}M${x+r-5} ${y-6}L${x+r} ${y+1}L${x+r+5} ${y-6}`:`M${x+r} ${y}A${r} ${r} 0 0 0 ${x-r} ${y}M${x-r-5} ${y-6}L${x-r} ${y+1}L${x-r+5} ${y-6}`,c,3);
    let s=R(13,78,334,166,'#1a222c',10,'stroke="#8fa0ad" stroke-width="2"')+W(`M62 ${y}H298`,'#4a5763',3,'stroke-dasharray="3 6"')+at(40,y,cog(20,'#e0604c'))+T(40,y+44,'moteur',11.500,INK)+arrow(40,y-28,11,true,'#ff9a7a')+at(320,y,cog(20,'#4fb36a'))+T(320,y+44,'sortie',11.500,INK)+arrow(320,y-28,11,!!d.w,'#7dff9a');
    q.l.forEach((i,j)=>{const r=d.g[i]*u;x+=r;s+=`<g ${j===q.l.length-1?A('roue','esc-pop2'):''}>${at(x.toFixed(1),y,cog(r))}${T(x.toFixed(1),(y+4).toFixed(1),d.g[i],12,'#fff',bold)}</g>`+arrow(x,y-r-6,Math.min(9,r*.7),j%2===1,'#ffd36b');x+=r});
    const n=d.g.length,g=312/n;
    return s+T(180,262,`Espace à combler : ${d.D}   ·   posé : ${q.l.reduce((a,i)=>a+d.g[i],0)}`,13,INK,bold)+d.g.map((v,i)=>{const X0=24+g*(i+.5),on=q.l.includes(i);return H('q-'+i,(X0-g/2+2).toFixed(1),272,(g-4).toFixed(1),66,R((X0-g/2+2).toFixed(1),272,(g-4).toFixed(1),66,'#ffffff10',8)+`<g opacity="${on?.25:1}">${at(X0.toFixed(1),300,cog(5+v*3.200))}${T(X0.toFixed(1),331,v,13,INK,bold)}</g>`)}).join('')+B('q-r',110,348,140,40,'Tout retirer');
  },
  tap(c,d,q){
    if(c==='r'){q.l=[];snd('bois');return false}
    const i=+c;if(q.l.includes(i)){q.l=q.l.filter(x=>x!==i);snd('bois');return false}
    const t=q.l.reduce((a,x)=>a+d.g[x],0)+d.g[i];if(t>d.D){say('Cette roue ne tient pas dans l’espace qui reste.');snd('faux');return false}
    q.l.push(i);setFx('roue',300);snd('clef');if(t<d.D){say(`Il reste un espace de ${d.D-t}.`);return false}
    if(rightWay(d,q.l))return true;bad('Tout s’emboîte, mais la sortie tourne à l’envers.');return false;
  },
  hint(d,q){const l=fills(d).filter(l=>rightWay(d,l))[0];return['Deux roues qui se touchent tournent en sens contraire. Comptez donc aussi le nombre de roues, pas seulement leur taille.',`Pour que la sortie tourne du bon côté, il faut un nombre ${d.w?'impair':'pair'} de roues entre les deux.`,`${q.l.length?'Retirez tout, puis posez':'Posez'} les roues ${list(l.map(i=>d.g[i]))}.`]}
};

/* ---------- circuit : interrupteurs, portes ET et OU, inverseurs ; la lampe finale doit s'allumer ---------- */
const sig=(d,v)=>{const a=d.a.map(g=>{const x=v>>g.i&1^g.p,y=v>>g.j&1^g.r;return g.t?x|y:x&y}),b=d.b.map(g=>{const x=a[g.i]^g.p,y=a[g.j]^g.r;return g.t?x|y:x&y});return{a,b,o:b[0]&b[1]}};
const wins=d=>seqTo(1<<d.n).filter(v=>sig(d,v).o);
PZ.circuit={
  gen(L){
    const n=[3,3,4,5][L],m=L<2?3:4,inv=()=>ri(4)<(L?1+(L>2):1)?1:0;
    for(;;){
      const d={n,a:seqTo(m).map(k=>{const i=k%n;let j=ri(n);while(j===i)j=ri(n);return{t:ri(2),i:Math.min(i,j),j:Math.max(i,j),p:inv(),r:inv()}}),b:m<4?[{i:0,j:1},{i:1,j:2}]:[{i:0,j:1},{i:2,j:3}]};
      d.b=d.b.map(g=>({...g,t:ri(2),p:L>1?inv():0,r:0}));if(new Set(d.a.flatMap(g=>[g.i,g.j])).size<n)continue;
      const w=wins(d);if(w.length&&w.length<=[2,1,1,1][L]&&w[0])return d;
    }
  },
  init:()=>({v:0}),
  draw(S,d,q){
    const g=sig(d,q.v),show=S.p.L<2,y1=i=>96+(i+.5)*(222/d.n),m=d.a.length,y2=i=>96+(i+.5)*(222/m),y3=i=>m<4?[146,260][i]:[150,262][i],col=v=>show?(v?'#ffd36b':'#5a6673'):'#8fa0ad';
    const link=(x,y,X1,Y1,v)=>W(`M${x} ${y.toFixed(1)}C${x+26} ${y.toFixed(1)} ${X1-26} ${Y1.toFixed(1)} ${X1} ${Y1.toFixed(1)}`,col(v),show&&v?3.500:2.200),neg=(x,y,p)=>p?C(x,y.toFixed(1),6,'#e0483c','stroke="#fff" stroke-width="1.300"')+W(`M${x-3} ${y.toFixed(1)}h6`,'#fff',1.800):'';
    const box=(x,y,t,v)=>R(x-22,(y-17).toFixed(1),44,34,show&&v?'#5a4a1c':'#26323d',7,`stroke="${col(v)}" stroke-width="2"`)+T(x,(y+5).toFixed(1),t?'OU':'ET',14,'#fff',bold);
    let s=R(18,76,324,262,'#121a22',10,'stroke="#8fa0ad" stroke-width="2"');
    d.a.forEach((o,k)=>{s+=link(66,y1(o.i),128,y2(k)-9,q.v>>o.i&1)+link(66,y1(o.j),128,y2(k)+9,q.v>>o.j&1)});
    d.b.forEach((o,k)=>{s+=link(172,y2(o.i),214,y3(k)-9,g.a[o.i])+link(172,y2(o.j),214,y3(k)+9,g.a[o.j])+link(258,y3(k),290,205+(k?8:-8),g.b[k])});
    d.a.forEach((o,k)=>{s+=box(150,y2(k),o.t,g.a[k])+neg(127,y2(k)-9,o.p)+neg(127,y2(k)+9,o.r)});d.b.forEach((o,k)=>{s+=box(236,y3(k),o.t,g.b[k])+neg(213,y3(k)-9,o.p)});
    s+=(show&&g.o?C(312,205,36,U('glow')):'')+C(312,205,19,show&&g.o?'#ffe08a':'#39424b','stroke="#cfd8de" stroke-width="2.500"')+T(312,238,'les deux',10.500,INK);
    return s+seqTo(d.n).map(i=>{const y=y1(i),on=q.v>>i&1;return H('q-'+i,22,y-22,56,44,R(28,y-13,40,26,on?'#4fb36a':'#4a5763',13,'stroke="#cfd8de" stroke-width="1.500"')+`<g ${A('i-'+i,'esc-in')}>${C(on?56:40,y,10,'#fff')}</g>`)}).join('')+T(180,358,'ET : les deux · OU : au moins une · rond rouge : inverse',11,INK)+B('q-ok',100,364,160,34,'Mettre le courant',1);
  },
  tap(c,d,q){if(c==='ok'){if(sig(d,q.v).o)return true;bad('La lampe reste éteinte.');return false}q.v^=1<<+c;setFx('i-'+c,220);snd('cran');return false},
  hint(d){const w=wins(d)[0],l=seqTo(d.n).filter(i=>w>>i&1).map(i=>i+1);return['Remontez depuis la lampe : ses deux portes doivent être allumées. Demandez-vous ensuite ce qu’il faut à l’entrée de chacune.',`Interrupteur du haut : ${w&1?'allumé':'éteint'}.`,`Allumez ${l.length>1?'les interrupteurs':'seulement l’interrupteur'} ${list(l)}, en comptant depuis le haut ; éteignez les autres.`]}
};

/* ---------- menteurs : on sait combien disent vrai ; e.who [[nom, buste, « il » ou « elle »],…] ---------- */
/* phrases : c « c'est j », n « ce n'est pas j », l « j ment », o « c'est j ou k » */
const truth=(p,g,t)=>p[0]==='c'?g===p[1]:p[0]==='n'?g!==p[1]:p[0]==='l'?!t[p[1]]:g===p[1]||g===p[2];
const worlds=(ph,v)=>{const n=ph.length,o=[];for(let g=0;g<n;g++)for(let k=0;k<1<<n;k++){const t=seqTo(n).map(i=>!!(k>>i&1));if(t.filter(x=>x).length===v&&ph.every((p,i)=>truth(p,g,t)===t[i]))o.push(g)}return[...new Set(o)]};
const quote=(p,i,w)=>p[0]==='c'?`C’est ${w[p[1]][0]}.`:p[0]==='n'?(p[1]===i?'Ce n’est pas moi.':`Ce n’est pas ${w[p[1]][0]}.`):p[0]==='l'?`${w[p[1]][0]} ment.`:`C’est ${w[p[1]][0]} ou ${w[p[2]][0]}.`;
PZ.menteurs={
  gen(L,e){
    const n=L<2?3:4,R0=[2,2,3,3][L];
    return{r:seqTo(R0).map(()=>{for(;;){
      const v=pick(L?[1,n-1]:[n-1,1]),w=mix(seqTo(e.who.length)).slice(0,n),ph=seqTo(n).map(i=>{const k=pick(L<1?['c','n','n']:L<2?['c','n','l']:['c','n','l','l','o']),o=mix(seqTo(n).filter(x=>x!==i));return k==='n'?[k,ri(3)?o[0]:i]:k==='o'?[k,...o.slice(0,2).sort()]:[k,o[0]]});
      if(new Set(ph.map(p=>p.join())).size<n||L&&!ph.some(p=>p[0]==='l'))continue;const g=worlds(ph,v);if(g.length===1)return{v,w,ph,g:g[0]};
    }})};
  },
  init:()=>({i:0}),
  draw(S,d,q,e){
    const r=d.r[q.i],n=r.w.length,g=n>3?62:78,w=r.w.map(i=>e.who[i]);
    return T(180,84,r.v===1?'Un seul dit la vérité. Qui est coupable ?':r.v===n-1?'Un seul ment. Qui est coupable ?':'',15,'#ffd36b',bold)+`<g ${A('temoins','esc-in')}>`+w.map((o,i)=>{const y=96+i*g;return H('q-'+i,22,y,316,g-6,R(22,y,316,g-6,'#ffffff12',10,'stroke="#f3dfb4" stroke-opacity=".3" stroke-width="1.500"')+at(54,y+g/2-3,o[1],n>3?.7:.86)+L_(90,y+g/2-10,o[0],13,'#ffd36b',bold)+L_(90,y+g/2+12,`« ${quote(r.ph[i],i,w)} »`,15,'#f7ead0'),10)}).join('')+'</g>'+d.r.map((_,i)=>C(180+(i-(d.r.length-1)/2)*24,364,7,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('')+T(180,388,'Touchez le coupable',12,INK);
  },
  tap(c,d,q,e){const r=d.r[q.i];if(+c===r.g){q.i++;setFx('temoins',400);snd('clef');if(q.i===d.r.length){q.i--;return true}say('Exact. Affaire suivante.');return false}q.i=0;bad('Impossible : relisez les témoignages. On reprend au premier dossier.');return false},
  hint(d,q,e){const r=d.r[q.i],n=r.ph.length,w=r.w.map(i=>e.who[i]);const wrong=seqTo(n).find(g=>g!==r.g);return['Supposez chaque suspect coupable, l’un après l’autre, et comptez combien de phrases deviennent vraies.',`${w[wrong][0]} n’est pas coupable : le compte des phrases vraies n’y serait pas.`,`Le coupable est ${w[r.g][0]}.`]}
};

/* ---------- alibis : un trajet impossible sur le plan ; temps de marche sur chaque rue ---------- */
const LIEU=[['la gare','de la gare','à la gare'],['le café','du café','au café'],['le musée','du musée','au musée'],['le port','du port','au port'],['le parc','du parc','au parc'],['la banque','de la banque','à la banque']];
const PLN=[['Gare',52,104],['Café',180,92],['Musée',306,112],['Port',74,196],['Parc',196,170],['Banque',304,212]],RUE=[[0,1],[1,2],[0,3],[1,4],[3,4],[4,2],[4,5],[2,5],[3,5]];
const dist=(d,a)=>{const o=PLN.map(()=>1e9);o[a]=0;for(let k=0;k<6;k++)RUE.forEach(([x,y],i)=>{o[x]=Math.min(o[x],o[y]+d.t[i]);o[y]=Math.min(o[y],o[x]+d.t[i])});return o};
const hr=m=>`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`;
PZ.alibis={
  gen(L,e){
    const n=[3,4,4,5][L],k=L<2?1:2;
    for(;;){
      const d={t:RUE.map(()=>3+ri(10)),n},w=mix(seqTo(e.who.length)).slice(0,n);
      d.a=w.map((p,i)=>{for(let j=0;j<60;j++){const a=ri(6),b=ri(6),m=dist(d,a)[b],h=1170+ri(100);if(a===b||L&&RUE.some(([x,y])=>x===a&&y===b||x===b&&y===a)&&m===d.t[RUE.findIndex(([x,y])=>x===a&&y===b||x===b&&y===a)]&&ri(3))continue;const g=i<k?m-1-ri(L<1?4:3):m+ri(L<1?6:4);if(g>2)return{p,a,b,h,g,x:i<k?1:0}}return null});
      if(d.a.includes(null))continue;d.a=mix(d.a);return d;
    }
  },
  init:d=>({s:d.a.map(()=>0)}),
  draw(S,d,q,e){
    const n=d.a.length,g=Math.min(30,118/n);
    return R(18,72,324,158,'#26402f',8,'stroke="#d9a441" stroke-width="1.500"')+RUE.map(([a,b],i)=>{const [,x,y]=PLN[a],[,u,v]=PLN[b],mx=(x+u)/2,my=(y+v)/2;return W(`M${x} ${y}L${u} ${v}`,'#e4dcc4',5)+C(mx,my,10.500,'#1c2a22','stroke="#e4dcc4" stroke-width="1.500"')+T(mx,my+4.5,d.t[i],12.500,'#ffd36b',bold)}).join('')+PLN.map(([t,x,y])=>R(x-27,y-11,54,22,'#f4ecd8',5,'stroke="#6a5436" stroke-width="1.500"')+T(x,y+4.500,t,12.500,'#2a1a10',bold)).join('')
      +d.a.map((o,i)=>{const y=236+i*g;return H('q-'+i,20,y,320,g-2,R(20,y,320,g-2,q.s[i]?'#e0483c66':'#ffffff12',6,`stroke="${q.s[i]?'#ff8a7a':'#f3dfb4'}" stroke-opacity="${q.s[i]?1:.25}" stroke-width="1.300"`)+L_(28,y+g/2+3.5,e.who[o.p][0],12.500,'#ffd36b',bold)+L_(128,y+g/2+3.5,`${PLN[o.a][0]} ${hr(o.h)}  →  ${PLN[o.b][0]} ${hr(o.h+o.g)}`,12.500,'#f7ead0'),6)}).join('')+B('q-ok',100,360,160,36,'Accuser',1);
  },
  tap(c,d,q){
    const k=d.a.filter(o=>o.x).length;
    if(c==='ok'){const n=q.s.filter(x=>x).length;if(n!==k){say(k>1?'Il y a deux menteurs à désigner.':'Désignez une seule personne.');snd('faux');return false}if(d.a.every((o,i)=>!!o.x===!!q.s[i]))return true;bad('Ce trajet-là était possible : l’alibi tient.');return false}
    q.s[+c]^=1;snd('tap');return false;
  },
  hint(d,q,e){const l=d.a.filter(o=>o.x),nm=o=>e.who[o.p][0];return[`Les nombres sont des minutes de marche. Pour chaque alibi, cherchez le chemin le plus court : il doit tenir entre les deux heures.${l.length>1?' Deux personnes mentent.':''}`,`Voyez ${nm(l[0])} : ${LIEU[l[0].a][1]} ${LIEU[l[0].b][2]}, il faut au moins ${dist(d,l[0].a)[l[0].b]} minutes.`,`Alibi${s_(l.length)} impossible${s_(l.length)} : ${list(l.map(nm))}.`]}
};

/* ---------- portrait-robot : recouper les témoignages ---------- */
/* trait : [nom, options [libellé, « il avait … », « il n'avait pas … »]] */
const FT=[
  ['Cheveux',[['courts','des cheveux courts','les cheveux courts'],['longs','des cheveux longs','les cheveux longs'],['aucun','le crâne chauve','le crâne chauve']]],
  ['Lunettes',[['aucune','les yeux nus','les yeux nus'],['rondes','des lunettes rondes','de lunettes rondes'],['noires','des lunettes noires','de lunettes noires']]],
  ['Menton',[['rasé','le menton rasé','le menton rasé'],['moustache','une moustache','de moustache'],['barbe','une barbe','de barbe']]],
  ['Tête',[['nue','la tête nue','la tête nue'],['casquette','une casquette','de casquette'],['chapeau','un chapeau','de chapeau']]],
  ['Cou',[['écharpe','une écharpe','d’écharpe'],['cravate','une cravate','de cravate'],['nœud','un nœud papillon','de nœud papillon']]]
];
const visage=v=>{const h='#5a3420';return P('M-60 88Q-58 44 0 44T60 88Z','#3a4a63')+R(-13,28,26,24,'#d8a47c')+(v[0]===1?P('M-42 40V-22Q-38 -58 0 -58T42 -22V40Z',h):'')+E(0,-8,32,40,'#e2b48c')+(v[0]===2?'':P('M-34 -10Q-40 -56 0 -56T34 -10Q24 -34 0 -32T-34 -10Z',h))+C(-12,-8,3.500,'#22160e')+C(12,-8,3.500,'#22160e')+W('M0 -4L-4 8H3','#a8704c',2)+W('M-9 19Q0 24 9 19','#8a3a2a',2.500)
  +(v[2]===2?P('M-32 -4Q-32 36 0 38T32 -4Q22 12 10 11H-10Q-22 12 -32 -4Z',h)+W('M-8 20Q0 24 8 20','#e8a090',2.500):v[2]===1?P('M-19 15Q-8 5 0 11Q8 5 19 15Q8 19 0 15Q-8 19 -19 15Z',h):'')
  +(v[1]?[-12,12].map(x=>v[1]===1?C(x,-8,10,'#ffffff22','stroke="#1c1c22" stroke-width="2.500"'):R(x-11,-16,22,15,'#14141a',5)).join('')+W('M-2 -9H2M-23 -10L-32 -12M23 -10L32 -12','#1c1c22',2.500):'')
  +(v[3]===1?P('M-36 -26Q-34 -64 0 -64T36 -26Z','#b3422e')+P('M20 -30H58Q50 -20 20 -24Z','#8a2c20'):v[3]===2?E(0,-34,54,9,'#2a2430')+P('M-30 -34Q-30 -72 0 -68T30 -34Z','#2a2430')+R(-31,-44,62,8,'#7a2a34'):'')
  +(v[4]===undefined?'':v[4]===0?P('M-28 38Q0 58 28 38L32 52Q0 70 -32 52Z','#c8583c')+R(10,52,14,34,'#c8583c',3):v[4]===1?P('M-14 46L0 54L14 46L8 40H-8Z','#e8eef2')+P('M-5 52H5L9 82L0 90L-9 82Z','#8c2b34'):P('M0 54L-20 44V64ZM0 54L20 44V64Z','#8c2b34')+C(0,54,4,'#6a1c24'))};
PZ.portrait={
  visage,
  gen(L){
    const n=[4,4,5,5][L],all=[];for(let k=0;k<3**n;k++){const v=[];let x=k;for(let i=0;i<n;i++){v.push(x%3);x=x/3|0}all.push(v)}
    for(;;){
      const v=seqTo(n).map(()=>ri(3)),pool=[];
      seqTo(n).forEach(i=>{const [f,o]=FT[i];pool.push(['e',`Il avait ${o[v[i]][1]}.`,u=>u[i]===v[i]]);[1,2].forEach(s=>{const j=(v[i]+s)%3;pool.push(['n',`Il n’avait pas ${o[j][2]}.`,u=>u[i]!==j])});
        seqTo(n).forEach(j=>{if(j===i)return;const a=ri(3),b=ri(3),p=v[i]===a,r=v[j]===b;if(p!==r&&i<j)pool.push(['x',`Il avait ${o[a][1]} ou ${FT[j][1][b][1]}, pas les deux.`,u=>(u[i]===a)!==(u[j]===b)]);if(p)pool.push(['i',`Avec ${o[a][1]}, il portait forcément ${FT[j][1][v[j]][1]}.`.replace('portait forcément','avait forcément'),u=>u[i]!==a||u[j]===v[j]])})});
      const okK=[['e'],['e','n','n'],['n','x','i'],['n','x','i']][L],src=mix(pool.filter(c=>okK.includes(c[0])));if(L===1){let e=0;for(let i=src.length-1;i>=0;i--)if(src[i][0]==='e'&&++e>2)src.splice(i,1)}if(L===2){const e=pool.find(c=>c[0]==='e');src.unshift(e)}
      let left=all,out=[];for(const c of src){if(left.length<2)break;const l=left.filter(c[2]);if(l.length<left.length){left=l;out.push(c)}}
      if(left.length>1)continue;for(const c of out.slice()){const r=out.filter(x=>x!==c);if(all.filter(u=>r.every(x=>x[2](u))).length===1)out=r}
      if(out.length>8)continue;return{v,c:mix(out.map(c=>c[1]))};
    }
  },
  init:d=>({v:d.v.map(()=>0)}),
  draw(S,d,q){
    return R(24,72,132,164,'#cfd8de',6,'stroke="#6a5436" stroke-width="3"')+`<g ${A('trait','esc-in')}>${at(90,146,visage(q.v),.98)}</g>`
      +q.v.map((x,i)=>{const y=72+i*33.5;return H('q-'+i,164,y,172,30,R(164,y,172,30,'#ffffff16',8,'stroke="#f3dfb4" stroke-opacity=".35" stroke-width="1.500"')+L_(174,y+20,FT[i][0],12,'#cdbb92')+T(276,y+20.5,FT[i][1][x][0],14,INK,bold)+W(`M322 ${y+11}l5 4.500l-5 4.500`,INK,2),8)}).join('')
      +R(20,244,320,100,'#fdf3da',6)+d.c.map((t,i)=>T(180,(294+(i-(d.c.length-1)/2)*Math.min(17,92/d.c.length)+4).toFixed(1),t,Math.min(...d.c.map(x=>fz(x,d.c.length>6?11:12,312))),'#3a2a18')).join('')+B('q-ok',110,352,140,40,'Comparer',1);
  },
  tap(c,d,q){if(c==='ok'){if(q.v.join()===d.v.join())return true;bad('Un témoin secoue la tête : ce n’est pas lui.');return false}q.v[+c]=(q.v[+c]+1)%3;setFx('trait',220);snd('cran');return false},
  hint:(d,q)=>['Commencez par les phrases les plus simples, puis relisez celles qui disent « ou » ou « avec ».',`${FT[0][0]} : ${FT[0][1][d.v[0]][0]}. ${FT[1][0]} : ${FT[1][1][d.v[1]][0]}.`,`Le portrait : ${d.v.map((x,i)=>`${FT[i][0].toLowerCase()} : ${FT[i][1][x][0]}`).join(', ')}.`]
};

/* ---------- sabliers : retourner, attendre que l'un se vide ; un sablier doit finir pile à l'heure voulue ---------- */
const sand=(d,s)=>{const m=Math.min(...s.x.map(v=>v>0?v:1e9));return m>1e8?null:{x:s.x.map(v=>Math.max(0,v-m)),t:s.t+m}};
const turnS=(d,s,k)=>({x:s.x.map((v,i)=>k>>i&1?d.m[i]-v:v),t:s.t});
const timeTo=(d,s)=>bfs(s,u=>u.t>=d.T?[]:[0,1,2,3].map(k=>[k,sand(d,turnS(d,u,k))]).filter(x=>x[1]&&x[1].t<=d.T),u=>u.t===d.T);
PZ.sabliers={
  gen(L){for(;;){const a=2+ri(7),b=a+1+ri(6);if(b>12)continue;const d={m:[a,b]},ok=[];for(let T=2;T<=24;T++){if(T%a===0||T%b===0||T===a+b&&L)continue;d.T=T;const w=timeTo(d,{x:[0,0],t:0});if(w&&w.length>=[2,3,4,5][L]&&w.length<=[3,4,5,7][L])ok.push(T)}if(ok.length){d.T=pick(ok);return d}}},
  init:()=>({x:[0,0],t:0}),
  draw(S,d,q){
    const g=(i,x)=>{const m=d.m[i],h=q.x[i]/m,b=1-h;return H('q-'+i,x-52,104,104,210,at(x,200,`<g ${A('sab-'+i,'esc-turn','transform:rotate(0deg);--f:-180deg')}>${R(-38,-88,76,10,U('wood'),3)}${R(-38,78,76,10,U('wood'),3)}${W('M-32 -78V78M32 -78V78','#8a5a34',4)}${P('M-26 -76H26V-44Q26 -18 4 -4V4Q26 18 26 44V76H-26V44Q-26 18 -4 4V-4Q-26 -18 -26 -44Z','#dff4fa','opacity=".3" stroke="#e6f6fb" stroke-width="2"')}${h>0?P(`M${-24*Math.min(1,.25+h)} ${-6-66*h}H${24*Math.min(1,.25+h)}L3 -4H-3Z`,'#f0c46a')+W('M0 -4V70','#f0c46a',1.800):''}${b>0?P(`M-24 75H24Q24 ${75-54*b} 0 ${75-62*b}T-24 75Z`,'#f0c46a'):''}</g>`)+T(x,308,`${m} minutes`,14,INK,bold)+T(x,324,q.x[i]?`encore ${q.x[i]}`:'vide en haut',12,'#cdbb92'))};
    return T(180,82,`Il faut ${d.T} minutes pile`,16,'#ffd36b',bold)+T(180,100,`écoulé : ${q.t} min`,13,INK)+g(0,100)+g(1,260)+W('M180 180V230','#ffffff22',1)+B('q-w',26,346,208,42,'Attendre qu’un se vide',1)+B('q-r',242,346,92,42,'Refaire');
  },
  tap(c,d,q){
    if(c==='r'){q.x=[0,0];q.t=0;snd('bois');return false}
    if(c==='w'){const s=sand(d,q);if(!s){say('Tout le sable est en bas : retournez un sablier.');return false}q.x=s.x;q.t=s.t;snd('eau');if(q.t===d.T)return true;if(q.t>d.T){q.x=[0,0];const t=q.t;q.t=0;bad(`${t} minutes : trop tard, c’est brûlé. On recommence.`);return false}say(`${q.t} minute${s_(q.t)} écoulée${s_(q.t)}.`);return false}
    const i=+c;q.x[i]=d.m[i]-q.x[i];setFx('sab-'+i,450);snd('bois');return false;
  },
  hint(d,q){
    const now=timeTo(d,{x:q.x,t:q.t}),w=now||timeTo(d,{x:[0,0],t:0}),nm=k=>(k?`retourner ${k===3?'les deux':`celui de ${d.m[k-1]}`}, puis `:'')+'attendre';
    return['On peut retourner un sablier avant qu’il soit vide : le sable déjà tombé repasse dans l’autre sens.',now?`Maintenant : ${nm(w[0])}.`:'Avec le sable qui reste, ce n’est plus possible : touchez « Refaire ».',`${now?'':'Depuis le début : '}${w.map(nm).join(' ; ')}.`];
  }
};

/* ---------- recette : garder les proportions ---------- */
const ING=[['Farine','g',20,'#f0e4cc'],['Sucre','g',10,'#fff'],['Beurre','g',10,'#ffe08a'],['Lait','cl',5,'#e8f2fa'],['Œufs','',1,'#f0c898'],['Chocolat','g',25,'#6a3a22']];
PZ.recette={
  gen(L){
    const n=[3,3,4,4][L],f=pick([[2,.5],[1.5,2.5],[1.5,2.5,.75],[1.75,.75,1.25,2.25]][L]);const i=[0,...mix([1,2,3,4,5]).slice(0,n-1).sort()];
    return{i,b:i.map(()=>pick([4,8])),f,L};
  },
  init:d=>({v:d.b.map((b,k)=>d.L>1&&!k?b*d.f:b)}),
  draw(S,d,q){
    const amt=(k,v)=>`${v*ING[d.i[k]][2]}${ING[d.i[k]][1]?' '+ING[d.i[k]][1]:''}`,n=d.i.length;
    return R(24,72,312,58,'#fdf3da',6)+T(180,90,`Recette pour ${4*(d.f%.5?2:1)} personnes`,14,'#3a2a18',bold)+T(180,108,d.i.slice(0,2).map((x,k)=>`${ING[x][0]} ${amt(k,d.b[k])}`).join('   ·   '),13,'#3a2a18')+T(180,124,d.i.slice(2).map((x,k)=>`${ING[x][0]} ${amt(k+2,d.b[k+2])}`).join('   ·   '),13,'#3a2a18')
      +T(180,152,d.L<2?`Ce soir, vous êtes ${4*(d.f%.5?2:1)*d.f}`:`Le commis a déjà versé ${amt(0,d.b[0]*d.f)} de farine`,15,'#ffd36b',bold)
      +d.i.map((x,k)=>{const y=164+k*44,lock=d.L>1&&!k;return R(24,y,312,40,'#ffffff10',8)+C(46,y+20,11,ING[x][3],'stroke="#0006" stroke-width="1.500"')+L_(66,y+25,ING[x][0],14,INK)+T(236,y+26,`<tspan ${A('i-'+k,'esc-in')}>${amt(k,q.v[k])}</tspan>`,16,'#fff',bold)+(lock?T(306,y+25,'versé',12,'#cdbb92'):B(`q-${k}m`,148,y+3,40,34,'−')+B(`q-${k}p`,290,y+3,40,34,'+'))}).join('')+B('q-ok',110,346,140,42,'Mélanger',1);
  },
  tap(c,d,q){
    if(c==='ok'){const n=q.v.filter((v,k)=>v!==d.b[k]*d.f).length;if(!n)return true;bad(d.L<3?`La pâte est ratée : ${n} quantité${s_(n)} à revoir.`:'La pâte est ratée : ce ne sont pas les proportions.');return false}
    const k=+c[0];q.v[k]=Math.max(0,Math.min(24,q.v[k]+(c[1]==='p'?1:-1)));setFx('i-'+k,180);snd('cran');return false;
  },
  hint:(d,q)=>[d.L<2?'Divisez le nombre de convives par celui de la recette, puis multipliez chaque quantité par ce résultat.':'Comparez la farine versée à celle de la recette : tout le reste doit suivre la même proportion.',`Il faut tout multiplier par ${String(d.f).replace('.',',')}.`,`Quantités : ${d.i.map((x,k)=>`${ING[x][0].toLowerCase()} ${d.b[k]*d.f*ING[x][2]}${ING[x][1]?' '+ING[x][1]:''}`).join(', ')}.`]
};

/* ---------- monte-plats : deux boutons, des étages condamnés ---------- */
const lifts=(d,p)=>[['u',p+d.a],['d',p-d.b]].filter(([,x])=>x>=0&&x<=d.N&&!d.x.includes(x));
PZ.monteplat={
  gen(L){const N=[9,11,14,17][L];for(;;){const a=3+ri(3+L),b=2+ri(3+L),s=ri(3),g=1+ri(N),x=mix(seqTo(N+1)).filter(c=>c!==s&&c!==g).slice(0,[1,2,3,4][L]),d={N,a,b,s,g,x};if(a===b||g===s)continue;const w=bfs(s,p=>lifts(d,p),p=>p===g);if(w&&w.length>=[3,5,6,8][L]&&w.length<=[5,7,9,13][L]){d.m=w.length+(L<2?0:0);d.c=L>1?w.length+2:0;return d}}},
  init:d=>({p:d.s,n:0}),
  draw(S,d,q){
    const h=280/(d.N+1),y=i=>360-(i+1)*h,f=X.fx(),o=f&&f.k==='lift'?f.from:q.p;
    let s=R(66,76,84,288,'#1a1410',4,'stroke="#8a6238" stroke-width="4"')+seqTo(d.N+1).map(i=>W(`M68 ${(y(i)+h).toFixed(1)}H148`,'#5a4630',1.200)+T(48,(y(i)+h/2+4.5).toFixed(1),i,Math.min(14,h*.75),i===d.g?'#7dff9a':INK,bold)+(d.x.includes(i)?R(70,(y(i)+1).toFixed(1),76,(h-2).toFixed(1),'#8c2b34',1,'opacity=".75"')+W(`M100 ${(y(i)+4).toFixed(1)}L116 ${(y(i)+h-4).toFixed(1)}M116 ${(y(i)+4).toFixed(1)}L100 ${(y(i)+h-4).toFixed(1)}`,'#ffb0a6',2):'')+(i===d.g?R(70,(y(i)+1).toFixed(1),76,(h-2).toFixed(1),'#4fb36a',1,'opacity=".5"'):'')).join('');
    s+=`<g ${A('lift','esc-glis',`transform:translate(0px,${y(q.p).toFixed(1)}px);--f:translate(0px,${y(o).toFixed(1)}px)`)}>${W(`M108 ${(-y(q.p)+78).toFixed(1)}V0`,'#8b98a8',1.500)}${R(74,1,68,(h-2).toFixed(1),U('steel'),2,'stroke="#20272d" stroke-width="1.500"')}${E(108,(h*.62).toFixed(1),14,(h*.16).toFixed(1),'#fff')}${P(`M97 ${(h*.6).toFixed(1)}Q97 ${(h*.2).toFixed(1)} 108 ${(h*.2).toFixed(1)}T119 ${(h*.6).toFixed(1)}Z`,'#c9a03c')}</g>`;
    return s+T(256,98,`Étage ${q.p}`,22,'#fff',bold)+T(256,120,`à atteindre : ${d.g}`,14,'#7dff9a')+T(256,138,d.c?`${q.n} coup${s_(q.n)} sur ${d.c}`:`${q.n} coup${s_(q.n)}`,12.500,INK)+B('q-u',186,152,140,58,`Monter de ${d.a}`,1)+B('q-d',186,220,140,58,`Descendre de ${d.b}`,1)+B('q-r',186,300,140,40,'Recommencer')+T(256,362,'rouge : condamné',11.500,'#ffb0a6');
  },
  tap(c,d,q){
    if(c==='r'){q.p=d.s;q.n=0;snd('bois');return false}
    const x=q.p+(c==='u'?d.a:-d.b);if(x<0||x>d.N){say(x<0?'Il n’y a plus d’étage en dessous.':'Il n’y a pas d’étage aussi haut.');snd('faux');return false}if(d.x.includes(x)){say(`L’étage ${x} est condamné : le monte-plats refuse.`);snd('faux');return false}
    const o=q.p;q.p=x;q.n++;setFx('lift',450,o);snd('cran');if(x===d.g)return true;if(d.c&&q.n>=d.c){q.p=d.s;q.n=0;bad('Trop d’allers-retours : la corde chauffe. Retour au départ.');return false}say(`Étage ${x}.`);return false;
  },
  hint(d,q){const w=bfs(q.p,p=>lifts(d,p),p=>p===d.g),ok=w&&(!d.c||q.n+w.length<=d.c),z=ok?w:bfs(d.s,p=>lifts(d,p),p=>p===d.g),nm=c=>c==='u'?`monter de ${d.a}`:`descendre de ${d.b}`;return['Partez de l’arrivée : de quels étages peut-on l’atteindre d’un seul coup ?',ok?`Maintenant : ${nm(z[0])}.`:'Touchez « Recommencer » : d’ici, il ne reste plus assez de coups.',`${ok?'':'Depuis le départ : '}${z.map(nm).join(', ')}.`]}
};
})();
