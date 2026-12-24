/* Évasion : huitième partie de la bibliothèque d'énigmes (à charger après la septième).
   cavalier, vortex (blocs qui tournent), anagramme, memoire, astres (conjonction), sauts, coloriage (carte), trait (sans lever la main), cible, equations. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.glisse)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,bfs,list,fz,setFx,snd,say,bad,ri,pick,hash}=X,mix=a=>X.mix(a),{seqTo,bold,INK,GO,s_,L_,DV,dots,txt,tile,next}=X.kit;
const sum=a=>a.reduce((x,y)=>x+y,0),K=X.kit;
/* pavé numérique : q.n saisie ; pad(q,y) dessine, padTap(c,q) → true si la touche est prise */
K.pad=(q,y,u='')=>R(116,y,128,36,'#0c1a14',8,'stroke="#4fb36a" stroke-width="2"')+T(180,y+26,(q.n||'…')+(q.n?u:''),22,'#7dff9a',bold)+seqTo(10).map(i=>B('q-k'+(i+1)%10,24+i%5*63,y+44+(i/5|0)*42,58,38,''+(i+1)%10)).join('')+B('q-e',24,y,84,36,'Effacer')+B('q-ok',252,y,84,36,'Valider',1);
K.padTap=(c,q)=>{if(c==='e'){q.n='';snd('bois');return true}if(c[0]==='k'){if(q.n.length<3)q.n=(q.n==='0'?'':q.n)+c[1];snd('cran');return true}return false};

/* ---------- cavalier : prendre tous les pions en sautant comme aux échecs, en un nombre de coups compté ; e.me(), e.but() ---------- */
const KN=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
const kn=(d,p)=>KN.map(([a,b])=>[p%d.n+a,(p/d.n|0)+b]).filter(([x,y])=>x>=0&&y>=0&&x<d.n&&y<d.n).map(([x,y])=>y*d.n+x).filter(c=>!d.o.includes(c));
const kWay=(d,p,l)=>bfs(p*16+l,u=>kn(d,u>>4).map(c=>{const i=d.t.indexOf(c);return[c,c*16+(i<0?u&15:(u&15)|1<<i)]}),u=>(u&15)===(1<<d.t.length)-1);
PZ.cavalier={
  gen(L){const n=[4,5,5,6][L],nt=[1,2,2,3][L];for(;;){const c=mix(seqTo(n*n)),d={n,s:c[0],t:c.slice(1,1+nt),o:c.slice(5,5+[3,5,7,9][L])},w=kWay(d,d.s,0);if(w&&w.length>=[3,4,6,7][L]&&w.length<=[4,6,8,11][L]){d.m=w.length+[2,1,0,0][L];return d}}},
  init:d=>({p:d.s,l:0,n:0}),
  draw(S,d,q,e){
    const z=Math.floor(226/d.n),x0=180-d.n*z/2,y0=94,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],f=X.fx(),o=m(f&&f.k==='cav'?f.from:q.p),a=m(q.p),ok=S.p.L<2?kn(d,q.p):[],[c1,c2]=e.sol||['#e8d2a4','#a8743c'];
    return T(180,84,`Coups : ${q.n} sur ${d.m}`,14,q.n>=d.m?'#ff9a8a':INK,bold)+R(x0-6,y0-6,d.n*z+12,d.n*z+12,'#4a2a14',5)+seqTo(d.n*d.n).map(c=>{const[x,y]=m(c),h=d.o.includes(c),i=d.t.indexOf(c);return H('q-'+c,x-z/2,y-z/2,z,z,R(x-z/2,y-z/2,z,z,h?'#0c0a10':(c%d.n+(c/d.n|0))&1?c2:c1)+(ok.includes(c)?C(x,y,z*.13,'#2f8a4a','opacity=".75"'):'')+(i>=0&&!(q.l>>i&1)?at(x,y,e.but?e.but():C(0,-6,6,'#2a2a34')+P('M-9 13Q-4 2 -4 -3H4Q4 2 9 13Z','#2a2a34'),z/42):''),0)}).join('')
      +`<g pointer-events="none" ${A('cav','esc-glis',`transform:translate(${a[0]}px,${a[1]}px);--f:translate(${o[0]}px,${o[1]}px)`)}>${at(0,0,e.me?e.me():C(0,0,15,'#fff','stroke="#2a1a10" stroke-width="2"'),z/44)}</g>`+txt(337,'Un saut : deux cases tout droit, puis une de côté.',12)+B('q-r',110,346,140,38,'Recommencer');
  },
  tap(c,d,q){if(c==='r'){Object.assign(q,PZ.cavalier.init(d));snd('bois');return false}const k=+c;if(k===q.p)return false;if(!kn(d,q.p).includes(k)){say('Le cavalier ne peut pas sauter là.');snd('faux');return false}if(q.n>=d.m){bad('Trop de coups : recommencez.');Object.assign(q,PZ.cavalier.init(d));return false}setFx('cav',260,q.p);q.p=k;q.n++;const i=d.t.indexOf(k);if(i>=0)q.l|=1<<i;snd(i>=0?'clef':'bois');if(q.l===(1<<d.t.length)-1)return true;if(q.n>=d.m)say('Plus de saut possible : recommencez.');return false},
  hint(d,q){let w=kWay(d,q.p,q.l);const ok=w&&q.n+w.length<=d.m;if(!ok)w=kWay(d,d.s,0);const nm=c=>`rangée ${(c/d.n|0)+1}, colonne ${c%d.n+1}`;return['Partez de la cible : depuis quelles cases peut-on l’atteindre ? À chaque saut, la couleur de la case change.',ok?`Sautez en ${nm(w[0])}.`:'Il ne reste plus assez de sauts : recommencez.',`${ok?'':'Depuis le départ : '}${w.map(nm).join(' ; ')}.`]}
};

/* ---------- vortex : neuf carreaux ; chaque bouton fait tourner les quatre qui l'entourent ; e.col [[couleur, nom]×3], e.tok(k) ---------- */
const VB=[0,1,3,4].map(i=>[i,i+1,i+4,i+3]),vt=(s,k)=>{const a=[...s],b=VB[k];b.forEach((c,i)=>{a[b[(i+1)%4]]=s[c]});return a.join('')},VG=['000111222','012012012','010121010'.replace('010121010','001012122')];
const vWay=(s,g)=>bfs(s,u=>[0,1,2,3].map(k=>[k,vt(u,k)]),u=>u===g);
PZ.vortex={
  gen(L){const g=VG[L<2?0:ri(3)];for(;;){let s=g;const m=[2,3,5,7][L];for(let i=0;i<m;i++){const k=ri(4);s=vt(vt(vt(s,k),k),k)}if(s===g)continue;const w=vWay(s,g);if(w&&w.length===m)return{g,s}}},
  init:d=>({s:d.s,n:0}),
  draw(S,d,q,e){
    const col=e.col||[['#c8452f'],['#e8b53c'],['#2f7fb0']],z=66,x0=32,y0=92,tk=(k,x,y,z)=>R(x-z/2+1.500,y-z/2+1.500,z-3,z-3,col[k][0],z*.12,'stroke="#0005" stroke-width="1.500"')+(e.tok?at(x,y,e.tok(+k),z/62):P(['M0 -11L11 8H-11Z','M-9 -9H9V9H-9Z','M0 -12L12 0L0 12L-12 0Z'][k],'#fff8',`transform="translate(${x} ${y}) scale(${z/62})"`)),f=X.fx(),b=f&&f.k==='vor'?VB[f.from]:[],pre=c=>{const i=b.indexOf(c);return i<0?c:b[(i+3)%4]};
    return R(x0-7,y0-7,3*z+14,3*z+14,'#2a1a10',8,'stroke="#d9a441" stroke-width="2"')+[...q.s].map((k,c)=>{const x=(c%3+.5)*z+x0,y=((c/3|0)+.5)*z+y0,o=pre(c),X1=(o%3+.5)*z+x0,Y1=((o/3|0)+.5)*z+y0;return `<g ${o!==c?A('vor','esc-glis',`--f:translate(${X1-x}px,${Y1-y}px)`):''}>${tk(+k,x,y,z)}</g>`}).join('')
      +[0,1,2,3].map(k=>{const x=x0+(k%2+1)*z,y=y0+((k>>1)+1)*z;return H('q-'+k,x-25,y-25,50,50,C(x,y,17,'#1b1620','stroke="#ffd36b" stroke-width="2.500"')+W(`M${x-7} ${y+4}A8 8 0 1 1 ${x+4} ${y+7}`,GO,2.500)+P(`M${x+8} ${y+9}L${x-1} ${y+12}L${x+2} ${y+3}Z`,GO),25)}).join('')
      +T(290,112,'Modèle',13,GO,bold)+R(253,120,74,74,'#2a1a10',5)+[...d.g].map((k,c)=>tk(+k,255+(c%3+.5)*23.500,122+((c/3|0)+.5)*23.500,23)).join('')+T(290,232,`Tours : ${q.n}`,13,INK)+txt(322,'Chaque bouton fait tourner d’un quart de tour',12.500)+txt(338,'les quatre carreaux qui l’entourent.',12.500)+B('q-r',110,346,140,38,'Recommencer');
  },
  tap(c,d,q){if(c==='r'){q.s=d.s;q.n=0;snd('bois');return false}setFx('vor',300,+c);q.s=vt(q.s,+c);q.n++;snd('cran');return q.s===d.g},
  hint(d,q){const w=vWay(q.s,d.g),N=['en haut à gauche','en haut à droite','en bas à gauche','en bas à droite'];return['Rangez d’abord un bord entier, puis travaillez avec les boutons opposés.',`Prochain bouton : ${N[w[0]]}.`,`Dans l’ordre : ${w.map(k=>N[k]).join(', ')}.`]}
};

/* ---------- anagramme : des lettres mélangées, un indice ; e.m [[MOT, indice],…] du plus court au plus long ---------- */
PZ.anagramme={
  gen(L,e){const l=e.m.slice().sort((a,b)=>a[0].length-b[0].length),n=l.length,k=[2,2,3,3][L],h=Math.ceil(n/2),p=L<1?l.slice(0,h):L<2?l:l.slice(n-h),r=mix(p.slice()).slice(0,k).map(([m,i])=>{const x=L>2?[...m,pick([...'AEIRSTLN'].filter(c=>!m.includes(c)))]:[...m];let s;do{s=mix(x.slice())}while(s.join('').startsWith(m.slice(0,3)));return{m,i,s}});return{r}},
  init:()=>({i:0,l:[]}),
  draw(S,d,q){
    const r=d.r[q.i],n=r.m.length,g=Math.min(46,312/n),k=r.s.length,per=k>7?Math.ceil(k/2):k,z=Math.min(54,312/per);
    const w=X.wrap(r.i,46);
    return w.map((t,i)=>txt(100+i*18-(w.length>1?8:0),t,14,INK)).join('')+`<g ${A('faux','esc-shake')}>`+seqTo(n).map(i=>{const x=180+(i-(n-1)/2)*g;return R(x-g/2+2,140,g-4,48,'#0d0f16',6,'stroke="#d9a441" stroke-width="1.500"')+(q.l[i]!==undefined?T(x,173,r.s[q.l[i]],25,GO,bold):'')}).join('')+'</g>'
      +r.s.map((c,i)=>{const o=i/per|0,m=Math.min(per,k-o*per),x=180+(i%per-(m-1)/2)*z,y=214+o*56,u=q.l.includes(i);return H('q-'+i,+(x-z/2+2).toFixed(1),y,+(z-4).toFixed(1),50,`<g opacity="${u?.2:1}">${R(x-z/2+2,y,z-4,50,'#f4ead0',7,'stroke="#8a6a3a" stroke-width="2"')+T(x,y+34,c,25,'#3a2412',bold)}</g>`)}).join('')
      +B('q-u',60,332,116,38,'Effacer une')+B('q-r',186,332,114,38,'Tout effacer')+dots(d.r.length,q.i,384);
  },
  tap(c,d,q){const r=d.r[q.i];if(c==='u'){q.l.pop();snd('bois');return false}if(c==='r'){q.l=[];snd('bois');return false}const i=+c;if(q.l.includes(i))return false;q.l.push(i);snd('cran');if(q.l.length<r.m.length)return false;if(q.l.map(j=>r.s[j]).join('')===r.m){q.l=[];return next(q,d.r.length,'ligne','Exact. Un autre mot.')}bad('Ce n’est pas le mot attendu.');q.l=[];return false},
  hint(d,q){const r=d.r[q.i];return['Relisez l’indice, puis cherchez les débuts et les fins de mots courants.'+(d.L>2?' Une lettre est en trop.':''),`Le mot commence par ${r.m.slice(0,2)}.`,`Le mot est ${r.m}.`]}
};
X.wrap=(t,n)=>{const o=[''];for(const w of t.split(' ')){const l=o.length-1;if((o[l]+' '+w).length>n&&o[l])o.push(w);else o[l]=o[l]?o[l]+' '+w:w}return o};

/* ---------- mémoire : regarder une grille, la cacher, la reconstituer ; e.sy(i) dessins (six ou plus) ---------- */
const MS=['lune','soleil','etoile','oeil','clef','feu','livre','plante'];
PZ.memoire={
  gen:L=>{const w=L<2?3:4,h=3,k=[4,5,6,8][L];return{w,h,c:mix(seqTo(w*h)).slice(0,k),s:mix(seqTo(8)).slice(0,k)}},
  init:d=>({m:0,g:seqTo(d.w*d.h).map(()=>-1),k:-1,n:0}),
  draw(S,d,q,e){
    const sy=e.sy||(i=>SY[MS[i]](['#8fb0ff','#ffd36b','#ff9a5a','#6fe0c0','#f0c550','#ff6a4a','#c8a0ff','#7dff9a'][i])),z=d.w>3?56:60,x0=180-d.w*z/2,y0=78,k=d.c.length,p=300/k;
    return seqTo(d.w*d.h).map(c=>{const x=x0+c%d.w*z,y=y0+(c/d.w|0)*z,j=d.c.indexOf(c),v=q.m===1?(j<0?-1:d.s[j]):q.g[c];return H('q-g'+c,x,y,z,z,R(x+2,y+2,z-4,z-4,q.m===1?'#3a4a5a':'#ffffff10',7,'stroke="#f3dfb4" stroke-opacity=".4"')+(v<0?'':at(x+z/2,y+z/2,sy(v),1.700)),7)}).join('')
      +(q.m===0?txt(280,'Une grille va s’afficher, aussi longtemps que vous voudrez.',12.500)+txt(308,'Ensuite, il faudra la refaire de mémoire.',12.500)+B('q-v',110,322,140,44,'Regarder',1):q.m===1?txt(290,`${k} dessins à retenir. Prenez votre temps.`,13)+B('q-h',110,322,140,44,'C’est retenu',1)
      :d.s.slice().sort((a,b)=>a-b).map((s,i)=>{const x=30+(i+.5)*p,u=q.g.includes(s);return tile('q-s'+s,x-p/2+2,266,p-4,46,q.k===s,`<g opacity="${u?.25:1}">${at(x,289,sy(s),1.300)}</g>`)}).join('')+B('q-v',40,326,130,42,'Revoir')+B('q-ok',190,326,130,42,'Vérifier',1));
  },
  tap(c,d,q){
    if(c==='v'){q.m=1;q.k=-1;if(d.L>1)q.g=q.g.map(()=>-1);snd('bois');return false}if(c==='h'){q.m=2;snd('bois');return false}if(q.m!==2)return false;
    if(c==='ok'){const n=d.c.filter((x,i)=>q.g[x]===d.s[i]).length;if(n===d.c.length)return true;bad(`${n} dessin${s_(n)} sur ${d.c.length} bien placé${s_(n)}.`);return false}
    const i=+c.slice(1);if(c[0]==='s'){q.k=q.k===i?-1:i;snd('tap');return false}if(q.k<0){if(q.g[i]>=0){q.k=q.g[i];q.g[i]=-1;snd('tap')}else say('Choisissez d’abord un dessin en bas.');return false}q.g=q.g.map(v=>v===q.k?-1:v);q.g[i]=q.k;q.k=-1;snd('bois');return false;
  },
  hint(d){const nm=c=>`rangée ${(c/d.w|0)+1}, colonne ${c%d.w+1}`;return['Racontez-vous une petite histoire en passant d’un dessin à l’autre, de gauche à droite.',`Cases occupées : ${d.c.slice().sort((a,b)=>a-b).map(c=>`${(c/d.w|0)+1}-${c%d.w+1}`).join(', ')} (rangée-colonne).`,`Dans l’ordre des dessins du bas : ${d.s.slice().sort((a,b)=>a-b).map(s=>nm(d.c[d.s.indexOf(s)])).join(' ; ')}.`]}
};

/* ---------- astres : chaque astre fait le tour en un nombre de jours différent ; quand seront-ils tous alignés en haut ? e.nm [[« Mars », couleur],…] ---------- */
PZ.astres={
  gen(L){const T0=[[3,4],[4,5],[3,4,5],[4,5,7]][L];for(;;){const a=mix(T0.slice()),m=a.reduce((x,y)=>x*y,1),n=ri(m),p=a.map(t=>((-n%t)+t)%t);if(n<m*.3||p.filter(x=>!x).length)continue;return{t:a,p,n,m}}},
  init:()=>({n:0,v:0}),
  draw(S,d,q,e){
    const nm=e.nm||[['Mars','#e0683c'],['Vénus','#f0d090'],['Terre','#5aa0e0']],k=d.t.length,cx=106,cy=176,live=S.p.L<1;
    return P(`M${cx-9} 74H${cx+9}L${cx+5} ${cy}H${cx-5}Z`,'#ffd36b','opacity=".22"')+at(cx,cy,C(0,0,13,'#ffcf4a')+C(0,0,19,'#ffcf4a','opacity=".25"'))+d.t.map((t,i)=>{const r=(k>2?35:40)+i*(k>2?24.500:36),p=(d.p[i]+(live?q.n:q.v))%t;return C(cx,cy,r,'none','stroke="#8fb0ff" stroke-opacity=".45" stroke-width="1.500"')+seqTo(t).map(j=>{const a=j/t*2*Math.PI-Math.PI/2;return C((cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1),3.500,'#8fb0ff','opacity=".6"')}).join('')+(a=>`<g ${A('ast','esc-pop2')}>${C((cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1),10,nm[i][1],'stroke="#fff" stroke-width="1.500"')}</g>`)(p/t*2*Math.PI-Math.PI/2)}).join('')
      +d.t.map((t,i)=>C(222,96+i*40,8,nm[i][1],'stroke="#fff"')+L_(236,93+i*40,nm[i][0],14,INK,bold)+L_(236,109+i*40,`un tour en ${t} jours`,12,INK)).join('')+L_(214,226,'Ils tournent dans le',11.500,INK)+L_(214,240,'sens des aiguilles,',11.500,INK)+L_(214,254,'d’un point par jour.',11.500,INK)
      +R(130,276,100,38,'#0c1a14',8,'stroke="#4fb36a" stroke-width="2"')+T(180,302,`${q.n} jour${s_(q.n)}`,18,'#7dff9a',bold)+[[-10,24],[-1,78]].map(([v,x])=>B('q-m'+-v,x,274,48,42,'−'+-v)).join('')+[[1,236],[10,290]].map(([v,x])=>B('q-p'+v,x,274,48,42,'+'+v)).join('')+txt(336,'Dans combien de jours seront-ils tous en haut ?',13,GO,bold)+B('q-ok',110,344,140,40,'Vérifier',1);
  },
  tap(c,d,q){if(c==='ok'){q.v=q.n;setFx('ast',300);if(q.n&&d.t.every((t,i)=>(d.p[i]+q.n)%t===0))return true;const m=d.t.filter((t,i)=>(d.p[i]+q.n)%t===0).length;bad(q.n?`Ce jour-là, ${m?m+' seulement':'aucun'} en haut. Voyez leurs places sur la carte.`:'Choisissez un nombre de jours.','ast');return false}const n=+c.slice(1)*(c[0]==='m'?-1:1);q.n=Math.max(0,Math.min(199,q.n+n));snd('cran');return false},
  hint(d,q){const w=d.t.map((t,i)=>(t-d.p[i])%t||t);return['Pour chaque astre, comptez dans combien de jours il sera en haut, puis ajoutez des tours complets.',`${d.t.map((t,i)=>`Tour de ${t} jours : en haut aux jours ${w[i]}, ${w[i]+t}, ${w[i]+2*t}…`).join(' ')}`,`Le premier jour commun est le ${d.n}.`]}
};

/* ---------- sauts : depuis une case, on saute d'exactement autant de cases que le nombre écrit ; e.me(), e.but() ---------- */
const jp=(d,p)=>[0,1,2,3].map(k=>{const x=p%d.n+DV[k][0]*d.g[p],y=(p/d.n|0)+DV[k][1]*d.g[p];return x<0||y<0||x>=d.n||y>=d.n?null:[k,y*d.n+x]}).filter(Boolean),jw=(d,p)=>bfs(p,u=>jp(d,u),u=>u===d.g.length-1);
PZ.sauts={
  gen(L){const n=[4,5,5,6][L];for(;;){const g=seqTo(n*n).map(()=>1+ri(n-1));g[n*n-1]=0;const d={n,g},w=jw(d,0);if(w&&w.length>=[4,6,8,10][L])return d}},
  init:()=>({p:0,n:0}),
  draw(S,d,q,e){
    const z=Math.floor(232/d.n),x0=180-d.n*z/2,y0=76,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],f=X.fx(),o=m(f&&f.k==='sau'?f.from:q.p),a=m(q.p),ok=S.p.L<2?jp(d,q.p).map(x=>x[1]):[],[c1,c2]=e.sol||['#6a8a5a','#4a6a44'];
    return R(x0-5,y0-5,d.n*z+10,d.n*z+10,'#1c2418',6)+d.g.map((v,c)=>{const[x,y]=m(c);return H('q-'+c,x-z/2,y-z/2,z,z,R(x-z/2+1.500,y-z/2+1.500,z-3,z-3,c===d.g.length-1?'#d9a441':(c%d.n+(c/d.n|0))&1?c1:c2,6,ok.includes(c)?'stroke="#ffd36b" stroke-width="2.500"':'stroke="#0005"')+(v?T(x,y+z*.17,v,z*.5,'#fff',bold):at(x,y,e.but?e.but():P('M0 -14L4 -4L14 -4L6 3L9 13L0 7L-9 13L-6 3L-14 -4L-4 -4Z','#fff6d0'),z/44)),5)}).join('')
      +`<g pointer-events="none" ${A('sau','esc-glis',`transform:translate(${a[0]}px,${a[1]}px);--f:translate(${o[0]}px,${o[1]}px)`)} style="pointer-events:none">`.replace(' style="pointer-events:none"','')+C(0,0,z*.42,'none','stroke="#fff" stroke-width="3.500"')+at(z*.27,-z*.27,e.me?e.me():C(0,0,9,'#e0483c','stroke="#fff" stroke-width="2"'),z/60)+'</g>'
      +txt(330,'Sautez, tout droit, d’autant de cases que le nombre sous vos pieds.',12)+B('q-r',110,342,140,40,'Recommencer');
  },
  tap(c,d,q){if(c==='r'){q.p=0;q.n=0;snd('bois');return false}const k=+c;if(k===q.p)return false;if(!jp(d,q.p).some(x=>x[1]===k)){say(`Il faut avancer d’exactement ${d.g[q.p]} case${s_(d.g[q.p])}, tout droit.`);snd('faux');return false}setFx('sau',280,q.p);q.p=k;q.n++;snd('bois');if(k===d.g.length-1)return true;if(!jp(d,k).length)say('Aucun saut possible d’ici : recommencez.');return false},
  hint(d,q){const w0=jw(d,q.p),w=w0||jw(d,0),N=['en haut','à droite','en bas','à gauche'];return['Cherchez d’abord à l’envers : quelles cases mènent à l’arrivée ?',w0?`Sautez ${N[w[0]]}.`:'D’ici, l’arrivée est hors d’atteinte : recommencez.',`${w0?'':'Depuis le départ : '}${w.map(k=>N[k]).join(', ')}.`]}
};

/* ---------- coloriage : trois couleurs, jamais deux voisines pareilles ; e.col [[couleur, nom]×3] ---------- */
const colS=(d,lim=2,fix=d.f)=>{const n=d.k,v=Array(n).fill(-1);for(const i in fix)v[i]=fix[i];const o=[];const go=()=>{let b=-1,bc=9;for(let i=0;i<n;i++)if(v[i]<0){const c=[0,1,2].filter(x=>!d.a[i].some(j=>v[j]===x)).length;if(c<bc){bc=c;b=i}}if(b<0){o.push(v.slice());return}for(let x=0;x<3&&o.length<lim;x++)if(!d.a[b].some(j=>v[j]===x)){v[b]=x;go();v[b]=-1}};if(!Object.keys(fix).some(i=>d.a[i].some(j=>v[j]===v[i])))go();return o};
PZ.coloriage={
  gen(L){
    const w=[5,6,6,7][L],h=[4,4,5,5][L],k=[7,9,11,14][L];
    for(;;){
      const g=Array(w*h).fill(-1),nb=c=>[c%w?c-1:-1,c%w<w-1?c+1:-1,c-w,c+w].filter(x=>x>=0&&x<w*h);mix(seqTo(w*h)).slice(0,k).forEach((c,i)=>{g[c]=i});
      let left=w*h-k;while(left){const c=pick(seqTo(w*h).filter(c=>g[c]<0&&nb(c).some(x=>g[x]>=0)));g[c]=pick(nb(c).filter(x=>g[x]>=0).map(x=>g[x]));left--}
      const a=seqTo(k).map(()=>new Set());g.forEach((v,c)=>nb(c).forEach(x=>{if(g[x]!==v)a[v].add(g[x])}));const d={w,h,g,k,a:a.map(s=>[...s]),f:{}},s=colS(d,1);if(!s.length)continue;
      const o=mix(seqTo(k));let i=0;while(colS(d,2).length>1&&i<k){d.f[o[i]]=s[0][o[i]];i++}for(const x of Object.keys(d.f)){const y={...d.f};delete y[x];if(colS(d,2,y).length===1)d.f=y}if(Object.keys(d.f).length>k*.45)continue;d.s=colS(d,1)[0];return d;
    }
  },
  init:d=>({v:seqTo(d.k).map(i=>d.f[i]===undefined?-1:d.f[i])}),
  draw(S,d,q,e){
    const col=e.col||[['#d9543c','rouge'],['#e8b53c','jaune'],['#3f86b8','bleu']],z=Math.min(320/d.w,46),x0=180-d.w*z/2,y0=82,X1=c=>+(x0+c%d.w*z).toFixed(1),Y1=c=>+(y0+(c/d.w|0)*z).toFixed(1);let ln='';
    d.g.forEach((v,c)=>{const x=X1(c),y=Y1(c);if(c%d.w<d.w-1&&d.g[c+1]!==v)ln+=`M${(x+z).toFixed(1)} ${y}v${z.toFixed(1)}`;if(c+d.w<d.g.length&&d.g[c+d.w]!==v)ln+=`M${x} ${(y+z).toFixed(1)}h${z.toFixed(1)}`});
    return `<g ${A('faux','esc-shake')}>`+seqTo(d.k).map(i=>{const cs=d.g.map((v,c)=>v===i?c:-1).filter(c=>c>=0),bb=cs[0];return `<g data-h="q-${i}">${cs.map(c=>R(X1(c)-.3,Y1(c)-.3,(z+.6).toFixed(1),(z+.6).toFixed(1),q.v[i]<0?'#efe4c8':col[q.v[i]][0])).join('')}${d.f[i]!==undefined?at(X1(bb)+z/2,Y1(bb)+z/2,C(0,0,6,'#fff','stroke="#2a1a10" stroke-width="2"')):''}</g>`}).join('')+W(ln,'#2a1a10',3,'pointer-events="none"')+R(x0,y0,+(d.w*z).toFixed(1),d.h*z,'none',3,'stroke="#2a1a10" stroke-width="4"')+'</g>'
      +col.map((c,i)=>R(30+i*36,321,30,16,c[0],4,'stroke="#fff6" stroke-width="1"')).join('')+T(240,333,'Touchez un morceau',12.500,INK)+B('q-r',60,346,110,38,'Effacer')+B('q-ok',184,346,116,38,'Vérifier',1);
  },
  tap(c,d,q){if(c==='r'){q.v=PZ.coloriage.init(d).v;snd('bois');return false}if(c==='ok'){if(q.v.some(v=>v<0)){bad('Il reste des morceaux sans couleur.');return false}const n=q.v.reduce((s,v,i)=>s+d.a[i].filter(j=>j>i&&q.v[j]===v).length,0);if(!n)return true;bad(n>1?`${n} frontières séparent deux morceaux de même couleur.`:'Une frontière sépare deux morceaux de même couleur.');return false}const i=+c;if(d.f[i]!==undefined){say('Cette couleur-là est imposée.');return false}q.v[i]=q.v[i]>=2?-1:q.v[i]+1;snd('tap');return false},
  hint(d,q,e){const col=e.col||[['','rouge'],['','jaune'],['','bleu']],i=d.s.findIndex((v,i)=>q.v[i]!==v),c=i<0?0:d.g.indexOf(i),nm=(i,c=d.g.indexOf(i))=>`rangée ${(c/d.w|0)+1}, colonne ${c%d.w+1}`,L=seqTo(d.k).filter(i=>d.f[i]===undefined);return['Cherchez un morceau qui touche déjà deux couleurs différentes : la sienne est alors forcée. Les morceaux marqués d’un rond sont imposés.',i<0?'Tout est juste : vérifiez.':`Le morceau en ${nm(i)}, est ${col[d.s[i]][1]}.`,`Case de chaque morceau (rangée-colonne) : ${L.map(i=>{const c=d.g.indexOf(i);return`${(c/d.w|0)+1}-${c%d.w+1} ${col[d.s[i]][1]}`}).join(', ')}.`]}
};

/* ---------- trait : passer une fois sur chaque ligne sans lever la main ---------- */
const TP=seqTo(12).map(i=>[66+i%4*76,108+(i/4|0)*92]),eul=(d,l)=>{const at0=l.length?l[l.length-1]:-1,us=new Set(l.slice(1).map((x,i)=>[l[i],x].sort((a,b)=>a-b).join()));const go=(p,u,o)=>{if(u.size===d.e.length)return o;for(const[a,b]of d.e){const k=a+','+b;if(u.has(k)||a!==p&&b!==p)continue;const n=a===p?b:a;u.add(k);const r=go(n,u,[...o,n]);u.delete(k);if(r)return r}return null};if(at0<0){for(const s of d.o){const r=go(s,us,[s]);if(r)return r}return null}return go(at0,us,[])};
PZ.trait={
  gen(L){const ne=[6,8,11,14][L],cand=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++){const dx=Math.abs(i%4-j%4),dy=(j>>2)-(i>>2);if(dx<2&&dy<2)cand.push([i,j])}
    for(;;){const p=[ri(12)],us=new Set();while(us.size<ne){const c=cand.filter(([a,b])=>(a===p[p.length-1]||b===p[p.length-1])&&!us.has(a+','+b));if(!c.length)break;const[a,b]=pick(c);us.add(a+','+b);p.push(a===p[p.length-1]?b:a)}if(us.size<ne)continue;const e=[...us].map(s=>s.split(',').map(Number)),dg=seqTo(12).map(i=>e.filter(x=>x.includes(i)).length),od=seqTo(12).filter(i=>dg[i]&1);if(L&&!od.length||dg.filter(x=>x>2).length<[1,2,3,4][L])continue;const n=seqTo(12).filter(i=>dg[i]);return{e,n,o:od.length?od:n}}},
  init:()=>({l:[]}),
  draw(S,d,q){
    const us=new Set(q.l.slice(1).map((x,i)=>[q.l[i],x].sort((a,b)=>a-b).join())),l=q.l[q.l.length-1],ln=(a,b)=>`M${TP[a][0]} ${TP[a][1]}L${TP[b][0]} ${TP[b][1]}`;
    return txt(84,`Lignes tracées : ${us.size} sur ${d.e.length}`,13.500,INK,bold)+W(d.e.map(([a,b])=>ln(a,b)).join(''),'#8a92a0',5)+W(d.e.filter(([a,b])=>us.has(a+','+b)).map(([a,b])=>ln(a,b)).join(''),GO,6)+d.n.map(i=>H('q-'+i,TP[i][0]-26,TP[i][1]-26,52,52,C(TP[i][0],TP[i][1],i===l?14:10,i===l?'#e0483c':'#f4ead0','stroke="#2a1a10" stroke-width="2"'),26)).join('')
      +txt(334,q.l.length?'Touchez le point suivant.':'Touchez un point de départ.',12.500)+B('q-u',60,344,116,40,'Reculer')+B('q-r',186,344,114,40,'Tout refaire');
  },
  tap(c,d,q){if(c==='u'){q.l.pop();snd('bois');return false}if(c==='r'){q.l=[];snd('bois');return false}const i=+c;if(!q.l.length){q.l=[i];snd('tap');return false}const l=q.l[q.l.length-1];if(i===l)return false;const k=[l,i].sort((a,b)=>a-b).join();if(!d.e.some(x=>x.join()===k)){say('Aucune ligne ne relie ces deux points.');snd('faux');return false}if(q.l.slice(1).some((x,j)=>[q.l[j],x].sort((a,b)=>a-b).join()===k)){say('Cette ligne est déjà tracée.');snd('faux');return false}q.l.push(i);snd('cran');return q.l.length===d.e.length+1},
  hint(d,q){const nm=i=>`rangée ${(i>>2)+1}, colonne ${i%4+1}`,w0=eul(d,q.l),w=w0||eul(d,[]);return['Comptez les lignes qui partent de chaque point : s’il y a des points à nombre impair, il faut partir de l’un d’eux et finir à l’autre.',w0?`${q.l.length?'Prochain point':'Partez du point'} : ${nm(w0[0])}.`:'Ce tracé ne peut plus aboutir : reculez ou recommencez.',`${w0?'':'Depuis le début : '}${w.map(i=>`${(i>>2)+1}-${i%4+1}`).join(', ')} (rangée-colonne).`]}
};

/* ---------- cible : un total exact, avec un nombre exact de flèches ; e.fl « flèche » (féminin), e.dart() ---------- */
const comb=(v,n,t,i=0)=>{if(!n)return t?[]:[[]];const o=[];for(let k=i;k<v.length;k++)if(v[k]<=t)for(const r of comb(v,n-1,t-v[k],k))o.push([v[k],...r]);return o};
PZ.cible={
  gen(L){const n=[3,4,5,6][L],k=[4,5,5,5][L];for(;;){const v=mix(seqTo([9,14,19,24][L]).map(i=>i+2)).slice(0,k).sort((a,b)=>a-b),s=seqTo(n).map(()=>pick(v)),t=sum(s),c=comb(v,n,t);if(new Set(s).size<Math.min(3,n-1)||c.length>[3,2,2,1][L])continue;return{n,v,t}}},
  init:()=>({l:[]}),
  draw(S,d,q,e){
    const k=d.v.length,cx=122,cy=192,co=['#e8e2d0','#2a2a34','#3f86b8','#c8372f','#f0c550'],r=i=>20+(k-1-i)*18,fl=e.fl||'flèche',f=X.fx();
    return `<g ${A('faux','esc-shake')}>`+d.v.map((v,i)=>{const a=r(i);return `<g data-h="q-${i}">${C(cx,cy,a,co[i+5-k],'stroke="#0006" stroke-width="1.500"')}</g>`+T(cx,cy-a+(i===k-1?a+6:13),v,i===k-1?17:13,i+5-k===1||i+5-k===3||i+5-k===2?'#fff':'#1b1620',bold)}).join('')+q.l.map((i,j)=>{const a=(j*2.4+.5),b=i===k-1?9:r(i)-9;return `<g pointer-events="none" ${j===q.l.length-1?A('tir','esc-pop2'):''}>${at((cx+Math.cos(a)*b).toFixed(1),(cy+Math.abs(Math.sin(a))*b*.9).toFixed(1),e.dart?e.dart():W('M0 0L9 -9',"#fff",2.500)+P('M7 -7L15 -9L17 -17L9 -15Z','#3f8a4a')+C(0,0,2.500,'#fff'))}</g>`}).join('')+'</g>'
      +T(280,98,'Total voulu',12.500,INK)+T(280,138,d.t,38,'#7dff9a',bold)+T(280,172,`en ${d.n} ${fl}s`,14,INK,bold)+T(280,206,`Lancées : ${q.l.length}`,13,INK)+(S.p.L<2?T(280,228,`Points : ${sum(q.l.map(i=>d.v[i]))}`,13,INK):'')+txt(316,`Touchez un anneau pour y planter une ${fl}.`,12.500)+B('q-u',60,336,116,42,'Reprendre une')+B('q-r',186,336,114,42,'Tout retirer');
  },
  tap(c,d,q){if(c==='u'){q.l.pop();snd('bois');return false}if(c==='r'){q.l=[];snd('bois');return false}q.l.push(+c);setFx('tir',220);snd('bois');if(q.l.length<d.n)return false;const t=sum(q.l.map(i=>d.v[i]));if(t===d.t)return true;bad(`${t} points : ${t>d.t?'trop':'pas assez'}. On retire tout.`);q.l=[];return false},
  hint(d){const c=comb(d.v,d.n,d.t)[0];return[`En moyenne, il faut ${(d.t/d.n).toFixed(1).replace('.',',').replace(',0','')} points par lancer : partez des anneaux proches, puis compensez.`,`Visez au moins une fois le ${c[c.length-1]}.`,`${c.join(' + ')} = ${d.t}.`]}
};

/* ---------- équations : des dessins valent des nombres ; e.sy [[dessin, « la lune »]×3] ---------- */
PZ.equations={
  gen(L){for(;;){const[a,b,c]=mix(seqTo([9,12,15,18][L])).slice(0,3).map(x=>x+2);let l,q;
    if(L<1){l=[[[0,0,0],'+',3*a],[[0,1],'+',a+b],[[1,1,2],'+',2*b+c]];q=[[0,1,2],'+',a+b+c]}
    else if(L<2){if(a<b+1)continue;l=[[[0,0,1],'+',2*a+b],[[0,1],'−',a-b],[[1,2,2],'+',b+2*c]];q=[[0,1,2],'+',a+b+c]}
    else if(L<3){l=[[[0,1],'+',a+b],[[1,2],'+',b+c],[[0,2],'+',a+c]];q=[[0,1,2],'×+',a*b+c]}
    else{l=[[[0,0,1],'+',2*a+b],[[1,1,2],'+',2*b+c],[[2,2,0],'+',2*c+a]];q=[[0,2,1],'×+',a*c+b]}if(q[2]>400)continue;return{v:[a,b,c],l,q}}},
  init:()=>({n:''}),
  draw(S,d,q,e){
    const sy=e.sy||[[SY.lune('#8fb0ff')],[SY.soleil('#ffd36b')],[SY.etoile('#ff9a5a')]],row=(l,y,ask)=>{const n=l[0].length,g=50,x0=180-(n*g+34)/2;return l[0].map((k,i)=>at(x0+i*g+14,y,sy[k][0],1.250)+(i<n-1?T(x0+i*g+39,y+7,l[1]==='×+'?(i?'+':'×'):l[1],20,INK,bold):'')).join('')+T(x0+n*g+(n<3?6:0),y+7,'=',20,INK,bold)+T(x0+n*g+34,y+8,ask?'?':l[2],22,ask?GO:'#fff',bold)};
    return d.l.map((l,i)=>row(l,90+i*38)).join('')+W('M70 184H290','#d9a441',1.500)+row(d.q,208,1)+(d.q[1]==='×+'?txt(236,'La multiplication se fait d’abord.',11.500):'')+K.pad(q,244).replace(/x/g,'x');
  },
  tap(c,d,q){if(K.padTap(c,q))return false;if(+q.n===d.q[2]&&q.n)return true;bad(q.n?`Ce n’est pas ${q.n}.`:'Tapez votre réponse.');q.n='';return false},
  hint(d,q,e){const nm=e.sy?e.sy.map(x=>x[1]):['la lune','le soleil','l’étoile'];return[d.L<1?'La première ligne ne contient qu’un seul dessin : commencez par elle.':d.L<2?'Ajoutez les deux premières lignes : un des dessins disparaît.':d.L<3?'Ajoutez les trois lignes, puis divisez par deux : vous avez la somme des trois dessins.':'Ajoutez les trois lignes, puis divisez par trois : vous avez la somme des trois dessins.',`${nm[0][0].toUpperCase()+nm[0].slice(1)} vaut ${d.v[0]}.`,`${nm.map((x,i)=>`${x} vaut ${d.v[i]}`).join(', ')} : la réponse est ${d.q[2]}.`.replace(/^./,c=>c.toUpperCase())]}
};
})();
