/* Évasion : quatrième partie de la bibliothèque d'énigmes (format décrit dans evasion-enigmes.js, à charger après les trois premières).
   coffre (à l'oreille), empreintes, serrures, aiguillage, meches, pont, cesar (roue à décalage), cardan (grille percée), livre (page, ligne, mot).
   ESC.D : décors communs aux lieux suivants. ESC.bfs : plus court chemin, qui sert aux tirages et aux pistes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.ecluses)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,hash,floor,setFx,snd,say,bad,ri,pick}=X,mix=a=>X.mix(a);
const seqTo=n=>Array.from({length:n},(_,i)=>i),bold='font-weight="600"',INK='#f3dfb4';
const list=(a,e='et')=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+` ${e} `+a[a.length-1];
const s_=n=>n>1?'s':'',num=v=>String(Math.round(v*10)/10).replace('.',',');
/* nx(état) → [[coup, état suivant],…] ; rend la suite de coups, ou null */
const bfs=(s,nx,goal,max=60000,key=JSON.stringify)=>{
  const l=[{s,p:null,m:null}],seen=new Set([key(s)]);
  for(const u of l){
    if(goal(u.s)){const w=[];for(let x=u;x.p;x=x.p)w.unshift(x.m);return w}
    if(l.length>max)return null;
    for(const [m,t] of nx(u.s)){const k=key(t);if(!seen.has(k)){seen.add(k);l.push({s:t,p:u,m})}}
  }
  return null;
};
const fz=(t,z,w=316)=>+Math.min(z,w/(t.length*.53)).toFixed(1); /* taille de texte qui tient dans la largeur w */
X.bfs=bfs;X.list=list;X.fz=fz;

/* ==================== décors communs ==================== */
/* buste de face, 60 × 70, centré : o.sk peau, o.h cheveux, o.hs coupe (0 courte, 1 longue, 2 chauve, 3 chignon), o.c habit, o.m moustache, o.b barbe, o.hat couvre-chef (dessin), o.g lunettes */
const tete=(o={})=>P('M-24 35Q-24 14 0 14T24 35Z',o.c||'#3d5a6b')+R(-5,8,10,10,o.sk||'#e2b48c')+(o.hs===1?P('M-17 14V-10Q-15 -26 0 -26T17 -10V14Z',o.h||'#4a2c1a'):'')+(o.hs===3?C(0,-26,7,o.h||'#4a2c1a'):'')
  +E(0,-4,13,16,o.sk||'#e2b48c')+(o.hs===2?'':P('M-14 -5Q-16 -24 0 -24T14 -5Q9 -15 0 -14T-14 -5Z',o.h||'#4a2c1a'))+C(-5,-4,1.700,'#22160e')+C(5,-4,1.700,'#22160e')
  +(o.b?P('M-13 0Q-12 16 0 17T13 0Q7 5 0 4T-13 0Z',o.h||'#4a2c1a'):'')+W(o.o?'M-4 6Q0 3 4 6':'M-4 5Q0 8 4 5',o.b?'#e8b8a0':'#8a3a2a',1.500)+(o.m?P('M-8 3Q-3 -1 0 2Q3 -1 8 3Q3 5 0 3.500Q-3 5 -8 3Z',o.h||'#4a2c1a'):'')
  +(o.g?C(-5,-4,4,'none','stroke="#1c1c22" stroke-width="1.400"')+C(5,-4,4,'none','stroke="#1c1c22" stroke-width="1.400"')+W('M-1 -4H1','#1c1c22',1.400):'')+(o.hat||'');
const PAT={
  pan:c=>seqTo(8).map(i=>R(4+i*45,232,37,82,'none',3,`stroke="${c}" stroke-opacity=".4" stroke-width="1.500"`)).join('')+R(0,222,360,6,c,0,'opacity=".6"'),
  bri:c=>seqTo(13).map(r=>W(`M0 ${r*25}H360`,c,1.300,'opacity=".35"')+seqTo(8).map(i=>W(`M${i*52+(r&1?26:0)} ${r*25}v25`,c,1.300,'opacity=".35"')).join('')).join(''),
  pie:c=>seqTo(7).map(r=>W(`M0 ${r*46+4}H360`,c,1.500,'opacity=".35"')+seqTo(5).map(i=>W(`M${i*84+(r&1?42:0)} ${r*46+4}v46`,c,1.500,'opacity=".35"')).join('')).join(''),
  bois:c=>seqTo(11).map(i=>W(`M${i*36} 0V318`,c,2,'opacity=".4"')).join('')+[70,200].map(y=>R(0,y,360,9,c,0,'opacity=".45"')).join(''),
  car:c=>seqTo(11).map(i=>W(`M${i*36} 150V318`,c,1.200,'opacity=".3"')).join('')+seqTo(5).map(i=>W(`M0 ${150+i*36}H360`,c,1.200,'opacity=".3"')).join('')+R(0,144,360,7,c,0,'opacity=".5"'),
  met:c=>seqTo(5).map(i=>W(`M${i*90} 0V318`,c,2,'opacity=".4"')).join('')+W('M0 106H360M0 212H360',c,2,'opacity=".4"')+seqTo(12).map(i=>C(i*30+15,106,1.700,c,'opacity=".6"')+C(i*30+15,212,1.700,c,'opacity=".6"')).join(''),
  ray:c=>seqTo(9).map(i=>R(6+i*41,0,18,318,c,0,'opacity=".07"')).join('')
};
const D={
  tete,
  /* mur k, motif, couleur du motif, sol fl */
  mur:(k,pat,c,fl)=>R(0,0,360,320,U(k))+(pat?PAT[pat](c):'')+floor(fl),
  haut:(c,h=14)=>R(0,0,360,h,c)+W(`M0 ${h}H360`,'#0006',2),
  table:(x,y,w,c='#6d4021')=>R(x,y,w,8,c,2)+R(x+5,y+8,6,310-y,'#3a2214')+R(x+w-11,y+8,6,310-y,'#3a2214'),
  etag:(x,y,w,c)=>R(x,y,w,5,c||U('wood'),1)+W(`M${x+8} ${y+5}v7M${x+w-8} ${y+5}v7`,'#2a160c',3),
  meuble:(x,y,w,h,c='#6d4021',n=2)=>R(x,y,w,h,c,3,'stroke="#0006" stroke-width="2"')+seqTo(n).map(i=>R(x+5,y+6+i*(h-6)/n,w-10,(h-6)/n-6,'#0002',2,'stroke="#0005" stroke-width="1.200"')+C(x+w/2,y+3+(i+.5)*(h-6)/n,2.200,U('laiton'))).join(''),
  note:(x,y,w,h,a=-3,c)=>`<g transform="rotate(${a} ${x+w/2} ${y+h/2})">${R(x,y,w,h,c||U('pap'),1.500)}${W(seqTo(Math.floor((h-16)/8)).map(i=>`M${x+6} ${y+14+i*8}h${(w-12)*(.6+.4*hash(i+x))}`).join(''),'#6a5436',1.500)}${C(x+w/2,y+4,2.600,'#cf4636')}</g>`,
  cadre:(x,y,w,h,c,f)=>R(x-5,y-5,w+10,h+10,f||U('laiton'),3)+R(x,y,w,h,c),
  ecran:(x,y,w,h,c='#0c1a24',t='')=>R(x-4,y-4,w+8,h+8,'#2a3038',4,'stroke="#0008" stroke-width="1.500"')+R(x,y,w,h,c,2)+t,
  caisse:(x,y,w,h,c='#8a6238')=>R(x,y,w,h,c,2,'stroke="#3a2412" stroke-width="2"')+W(`M${x+3} ${y+h*.3}H${x+w-3}M${x+3} ${y+h*.7}H${x+w-3}M${x+4} ${y+h-4}L${x+w-4} ${y+4}`,'#3a2412',1.600,'opacity=".7"'),
  sus:(x,y,c='#3a4048')=>W(`M${x} 0V${y-8}`,'#1a1c20',2)+P(`M${x-15} ${y}L${x-6} ${y-10}H${x+6}L${x+15} ${y}Z`,c)+C(x,y+2,5,'#fff3c8')+C(x,y+10,44,U('glow')),
  tapis:(c,b)=>P('M118 336H242L290 410H70Z',c)+W('M126 343H234L272 403H88Z',b,2,'opacity=".7"'),
  plante:(x,y,c='#4f9a4a')=>P(`M${x-13} ${y-24}H${x+13}L${x+9} ${y}H${x-9}Z`,'#b8683c','stroke="#5a2a14" stroke-width="1.500"')+[-60,-30,0,30,60].map(a=>`<g transform="translate(${x} ${y-22}) rotate(${a})">${P('M0 0Q-8 -22 0 -46Q8 -22 0 0Z',c,'stroke="#1d5228" stroke-width="1"')}</g>`).join(''),
  /* battant de porte pour door() : couleur, montants, hublot */
  porte:(c,b='#1c120a',v)=>({f:b,leaf:(y,w,h)=>R(0,y,w,h,c,2)+(v?R(8,y+14,w-16,40,'#bfe4f0',3,`stroke="${b}" stroke-width="2"`)+W(`M12 ${y+46}L${w-16} ${y+20}`,'#fff',2,'opacity=".6"'):R(7,y+10,w-14,h*.34,'none',2,`stroke="${b}" stroke-width="2"`))+R(7,y+h*.52,w-14,h*.4,'none',2,`stroke="${b}" stroke-width="2"`)}),
  /* portes de gauche et de droite : D.g(S, clé, ouverte, plaque, couleur de la pièce voisine, style) */
  g:(S,id,o,n,out,st)=>X.door(S,id,12,146,48,172,o,n,out,st),d:(S,id,o,n,out,st)=>X.door(S,id,300,146,48,172,o,n,out,st),
  /* petite porte qui dévoile un objet : fermée ou ouverte, dessin du battant, objet */
  niche:(S,k,x,y,w,h,open,leaf,it)=>R(x,y,w,h,'#0c0708',2,'stroke="#d9a441" stroke-width="1.500"')+at(x,0,`<g ${A(k,'esc-leaf',`transform:scaleX(${open?.12:1})`)}>${leaf}</g>`)+(it?X.loot(S,it,x+w/2,y+h/2,1):''),
  /* badge */
  badge:(c,t)=>R(-13,-16,26,34,'#f4f1e8',3,`stroke="${c}" stroke-width="3"`)+C(0,-4,5.500,c)+R(-8,5,16,3,'#8a8a8a',1)+R(-8,10,11,3,'#8a8a8a',1)+(t?T(0,-20,t,8,INK):'')
};
X.D=D;

/* ---------- coffre à l'oreille : les barres montent quand le cadran approche du bon cran ; à partir de difficile, un faux cran sonne plus faiblement ---------- */
const ring=(a,b,n)=>{const x=Math.abs(a-b)%n;return Math.min(x,n-x)};
const heard=(d,i,p)=>Math.max(0,6-ring(p,d.a[i],d.N),d.f?3-ring(p,d.f[i],d.N):0);
PZ.coffre={
  gen(L){
    const N=[20,30,40,40][L],n=[2,3,3,4][L];
    for(;;){const a=seqTo(n).map(()=>ri(N)),o=[0,...a];if(o.some((x,i)=>i&&ring(x,o[i-1],N)<6))continue;if(L<2)return{N,a};const f=a.map(x=>(x+9+ri(N-18))%N);return{N,a,f}}
  },
  init:()=>({p:0,i:0}),
  draw(S,d,q,e){
    const v=heard(d,q.i,q.p),k=360/d.N,f=X.fx(),o=f&&f.k==='cadran'?f.from:q.p;let dd=(q.p-o+d.N)%d.N;if(dd>d.N/2)dd-=d.N;
    return C(140,176,94,'#59656f','stroke="#20272d" stroke-width="3"')+P('M132 72H148L140 86Z','#ff5a4c')+`<g transform="translate(140 176)"><g ${A('cadran','esc-turn',`transform:rotate(${(-q.p*k).toFixed(2)}deg);--f:${((-q.p+dd)*k).toFixed(2)}deg`)}>${C(0,0,84,'#1b2026')}${seqTo(d.N).map(i=>`<g transform="rotate(${(i*k).toFixed(2)})">${W(`M0 -82V${i%5?-76:-70}`,i%5?'#9aa6b0':'#fff',i%5?1.500:2.500)}${i%5?'':T(0,-55,i,13,'#fff',bold)}</g>`).join('')}${C(0,0,36,U('steel'),'stroke="#20272d" stroke-width="2"')}${W('M0 -30V30M-30 0H30','#4a5560',6)}</g></g>`
      +T(290,90,'On entend',12,INK)+seqTo(6).map(i=>R(262,232-i*24,56,18,i<v?['#4fb36a','#7ac04a','#c8c83c','#f0b03c','#f0803c','#ff5a3c'][i]:'#ffffff14',4)).join('')+T(290,268,q.p,20,INK,bold)
      +d.a.map((x,i)=>C(262+i*20,284,6.500,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.200"')).join('')
      +[['m5','−5'],['m1','−1'],['p1','+1'],['p5','+5']].map(([c,t],i)=>B('q-'+c,26+i*56,296,50,42,t)).join('')+B('q-ok',100,348,160,42,'Bloquer ce cran',1);
  },
  tap(c,d,q){
    if(c==='ok'){if(q.p===d.a[q.i]){q.i++;snd('clef');if(q.i===d.a.length){q.i--;return true}say(`Un déclic net ! Cran ${q.i+1} sur ${d.a.length}.`);return false}q.i=0;bad('Le mécanisme se relâche : tout est à refaire.');return false}
    const o=q.p;q.p=(q.p+(c[0]==='p'?1:-1)*+c[1]+d.N)%d.N;setFx('cadran',260,o);snd('cran');const v=heard(d,q.i,q.p);say(v>5?'Clac ! Un déclic bien net.':v>3?'Un frottement, tout près.':v?'Un léger cliquetis.':'Rien, le silence.');return false;
  },
  hint:(d,q)=>['Tournez de 5 en 5 jusqu’à entendre quelque chose, puis cran par cran. Bloquez seulement quand les six barres sont allumées.'+(d.f?' Attention : un faux cran sonne plus faiblement.':''),`Le prochain cran est entre ${Math.floor(d.a[q.i]/5)*5} et ${Math.floor(d.a[q.i]/5)*5+4}.`,`Les crans, dans l’ordre : ${d.a.join(', ')}.${q.i?` Il reste ${d.a.slice(q.i).join(', ')}.`:''}`]
};

/* ---------- empreintes : retrouver celle du modèle ; v = [forme, sens de la cicatrice, deux points] ---------- */
X.sprite('<clipPath id="esc-empr"><ellipse cx="0" cy="0" rx="32" ry="42"/></clipPath>');
const SPOT=[[-14,-20],[14,-20],[-18,4],[18,4],[-10,24],[11,25]],SHAPE=['une arche','une boucle à gauche','une boucle à droite','un tourbillon'],SCAR=['couchée','qui descend vers la droite','debout','qui monte vers la droite'];
const empr=(v,a=0,c='#f4e6c4')=>`<g transform="rotate(${a})">${E(0,0,32,42,c)}<g clip-path="url(#esc-empr)">${v[0]===0?W(seqTo(9).map(i=>`M-34 ${-26+i*9}Q0 ${-50+i*9+i} 34 ${-26+i*9}`).join(''),'#6a4030',2.300):v[0]===3?seqTo(5).map(i=>E(0,0,4+i*7,6+i*8.500,'none','stroke="#6a4030" stroke-width="2.300"')).join(''):`<g transform="scale(${v[0]===1?-1:1} 1)">${W(seqTo(6).map(i=>`M${-3-i*6} 44V0A${3+i*6} ${3+i*6.500} 0 0 1 ${3+i*6} 0L${20+i*7} 44`).join(''),'#6a4030',2.300)}</g>`}<g transform="rotate(${v[1]*45})">${R(-26,-3,44,6,c)}</g>${v[2].map(i=>C(SPOT[i][0],SPOT[i][1],4.500,'#b3261e')).join('')}</g>${E(0,0,32,42,'none','stroke="#8a5a3c" stroke-width="1.500"')}</g>`;
const two=()=>mix(seqTo(6)).slice(0,2).sort();
PZ.empreintes={
  empr,
  gen(L){
    const n=[2,2,3,3][L],k=[4,4,5,5][L];
    return{s:seqTo(n).map(()=>{
      const v=()=>[ri(4),ri(4),two()],m=v(),o=[m],has=x=>o.some(y=>JSON.stringify(y)===JSON.stringify(x));
      while(o.length<k){const x=L?JSON.parse(JSON.stringify(m)):v();if(L){const j=ri(3);x[j]=j<2?ri(4):two()}if(!has(x))o.push(x)}
      const l=mix(o.slice());return{o:l,a:l.indexOf(m),r:L<2?0:pick([90,180,-90])};
    })};
  },
  init:()=>({i:0}),
  draw(S,d,q,e){
    const s=d.s[q.i],n=s.o.length,g=316/n;
    return R(118,74,124,112,'#26323d',8,'stroke="#8fa0ad" stroke-width="2"')+at(180,130,empr(s.o[s.a],s.r,'#cfe4ee'))+T(180,204,s.r?'Le relevé, pris de travers : il faut le tourner':'Le relevé',12.500,INK)
      +`<g ${A('faux','esc-shake')}>`+s.o.map((v,i)=>{const x=22+g*(i+.5);return H('q-'+i,(x-g/2+2).toFixed(1),214,(g-4).toFixed(1),118,R((x-g/2+2).toFixed(1),214,(g-4).toFixed(1),118,'#ffffff12',8,'stroke="#f3dfb4" stroke-opacity=".3" stroke-width="1.500"')+`<g ${A('fiche','esc-in')}>${at(x.toFixed(1),262,empr(v),n>4?.86:1)}</g>`+T(x.toFixed(1),322,'ABCDE'[i],14,INK,bold))}).join('')+'</g>'+d.s.map((_,i)=>C(180+(i-(d.s.length-1)/2)*24,358,7,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('');
  },
  tap(c,d,q,e){if(+c===d.s[q.i].a){q.i++;setFx('fiche',400);snd('clef');if(q.i>=d.s.length){q.i--;return true}say('Elles correspondent. Au relevé suivant.');return false}q.i=0;bad('Les empreintes ne correspondent pas : on recommence.');return false},
  hint(d,q){const s=d.s[q.i],v=s.o[s.a];return[`Trois détails à comparer : la forme des lignes, le sens de la cicatrice claire et la place des deux points rouges.${s.r?' Tournez le relevé dans votre tête.':''}`,`C’est ${SHAPE[v[0]]}, avec une cicatrice ${SCAR[v[1]]}.`,`C’est la fiche ${'ABCDE'[s.a]}.`]}
};

/* ---------- serrures : à chaque clé son ombre ; à partir de difficile, on ne voit plus que les goupilles ---------- */
const KC=['#f0c550','#e0854a','#aeb9c2','#6fc08a','#a88ae0'],blade=(p,x)=>`M${x} 0V-4H${x+8}${p.map((h,i)=>`L${x+8+h*4} ${3+i*11}V${10+i*11}`).join('')}L${x+8} 60L${x+4} 64L${x} 60Z`;
PZ.serrures={
  gen(L){
    const n=[3,4,4,5][L],p=[seqTo(5).map(()=>1+ri(4))];
    while(p.length<n){const x=L<1?seqTo(5).map(()=>1+ri(4)):pick(p).slice();if(L)for(let i=0;i<(L>1?1:2);i++)x[ri(5)]=1+ri(4);if(!p.some(y=>y.join()===x.join()))p.push(x)}
    return{p:mix(p),m:mix(seqTo(n))}; /* m[serrure] = clé */
  },
  init:d=>({l:d.m.map(()=>-1),k:-1}),
  draw(S,d,q){
    const n=d.p.length,g=316/n,x=i=>22+g*(i+.5);
    return d.p.map((p,i)=>{const u=q.l.includes(i);return H('q-a'+i,(x(i)-g/2+2).toFixed(1),74,(g-4).toFixed(1),124,R((x(i)-g/2+2).toFixed(1),74,(g-4).toFixed(1),124,q.k===i?'#ffd36b3a':'#ffffff0e',8,`stroke="${q.k===i?'#ffd36b':'#f3dfb4'}" stroke-opacity="${q.k===i?1:.25}" stroke-width="2"`)+at(x(i).toFixed(1),122,`<g opacity="${u?.35:1}">${C(0,-22,15,KC[i])}${C(0,-22,6,'#1b1620')}${P(blade(p,-10),KC[i])}</g>`)+C((x(i)+g/2-13).toFixed(1),86,8,'#0006')+T((x(i)+g/2-13).toFixed(1),90,i+1,11,INK,bold))}).join('')
      +d.m.map((k,j)=>{const p=d.p[k];return H('q-b'+j,(x(j)-g/2+2).toFixed(1),208,(g-4).toFixed(1),126,R((x(j)-g/2+2).toFixed(1),208,(g-4).toFixed(1),126,U('laiton'),8,'stroke="#5a3508" stroke-width="2"')+at(x(j).toFixed(1),234,d.p.length&&S.p.L>1?R(-10,-4,30,68,'#1b1208',2)+p.map((h,i)=>R(-2+h*4+2,3.5+i*11,24-h*4-2,6,'#e4edf2',2)).join(''):P(blade(p,-10),'#1b1208'))+(q.l[j]>=0?`<g ${A('s-'+j,'esc-pop2')}>${C(x(j).toFixed(1),319,12,KC[q.l[j]],'stroke="#3a2208" stroke-width="2"')}${T(x(j).toFixed(1),323.5,q.l[j]+1,13,'#1b1208',bold)}</g>`:C(x(j).toFixed(1),319,11,'#0003','stroke="#5a3508" stroke-width="1.500"')))}).join('')+B('q-ok',110,346,140,42,'Tourner',1);
  },
  tap(c,d,q){
    if(c==='ok'){if(q.l.includes(-1)){say('Il reste une serrure sans clé.');snd('faux');return false}if(q.l.join()===d.m.join())return true;const n=q.l.filter((x,i)=>x===d.m[i]).length;bad(`${n} clé${s_(n)} seulement tourne${n>1?'nt':''}.`);return false}
    const i=+c.slice(1);if(c[0]==='a'){q.k=q.k===i?-1:i;snd('tap');if(q.k>=0)say(`Clé ${i+1} en main. Touchez une serrure.`);return false}
    if(q.k<0){if(q.l[i]>=0){q.l[i]=-1;snd('tap')}else say('Choisissez d’abord une clé, en haut.');return false}
    q.l=q.l.map(x=>x===q.k?-1:x);q.l[i]=q.k;q.k=-1;setFx('s-'+i,250);snd('clef');return false;
  },
  hint:(d,q)=>['Lisez les dents de haut en bas : longue, courte, moyenne… et cherchez la même suite dans une serrure.'+(d.p.length>3?' Commencez par la clé la plus reconnaissable.':''),`La clé 1 va dans la serrure ${d.m.indexOf(0)+1}.`,`De gauche à droite, les serrures prennent les clés ${d.m.map(k=>k+1).join(', ')}.`]
};

/* ---------- aiguillage : des wagonnets se suivent, et chaque aiguille bascule après un passage ---------- */
const WC=['#e0604c','#4f9bd6','#e8a93c','#5fb36a'],WN=['rouge','bleu','jaune','vert'];
const send=(d,b)=>{let c=b;return d.g.map(()=>{let n=0;for(let i=0;i<d.D;i++){const s=c>>n&1;c^=1<<n;n=2*n+1+s}return n-((1<<d.D)-1)})};
const setups=d=>seqTo(1<<(1<<d.D)-1).filter(b=>send(d,b).join()===d.g.join());
PZ.aiguillage={
  gen(L){const D=L<2?2:3,k=[2,3,3,4][L],n=(1<<D)-1;for(;;){const d={D,g:seqTo(k).map(()=>0)};d.g=send(d,ri(1<<n));if(new Set(d.g).size<k)continue;d.s=ri(1<<n);if(send(d,d.s).join()!==d.g.join())return d}},
  init:d=>({b:d.s,r:null}),
  draw(S,d,q){
    const n=(1<<d.D)-1,ex=1<<d.D,lv=i=>Math.floor(Math.log2(i+1)),px=i=>{const l=lv(i);return 24+312*((i-(1<<l)+1)+.5)/(1<<l)},g=d.D<3?66:50,py=i=>92+lv(i)*g;let s=W(`M180 72V${py(0)}`,'#8a7a6a',7);
    for(let i=0;i<n;i++)for(const k of[0,1]){const c=2*i+1+k,on=(q.b>>i&1)===k;s+=W(`M${px(i).toFixed(1)} ${py(i)}L${px(c).toFixed(1)} ${py(c)}`,on?'#d9b878':'#4a4038',on?7:4)}
    s+=seqTo(n).map(i=>{const k=q.b>>i&1;return H('q-'+i,(px(i)-21).toFixed(1),py(i)-21,42,42,at(px(i).toFixed(1),py(i),`<g ${A('a-'+i,'esc-pop2')}>${C(0,0,15,U('laiton'),'stroke="#3a2208" stroke-width="2"')}${W(k?'M-5 -6L5 6M5 6V-2M5 6H-3':'M5 -6L-5 6M-5 6V-2M-5 6H3','#3a2208',3)}</g>`),21)}).join('');
    const y=py(n)+4,z=312/ex;
    s+=seqTo(ex).map(i=>{const w=d.g.indexOf(i),x=px(n+i),r=q.r?q.r.map((e,j)=>e===i?j:-1).filter(j=>j>=0):[];return R((x-z/2+2).toFixed(1),y,(z-4).toFixed(1),30,w<0?'#2a241e':WC[w],5,'stroke="#d9b878" stroke-width="1.500"')+(w<0?'':T(x.toFixed(1),y+21,w+1,16,'#fff',bold))+r.map((j,a)=>C((x+(a-(r.length-1)/2)*15).toFixed(1),y+42,6.500,WC[j],'stroke="#fff" stroke-width="1.500"')).join('')}).join('');
    return s+T(180,y+66,q.r?'Ronds : où chaque wagonnet est arrivé':`${d.g.length} wagonnets, l’un après l’autre : 1, 2${d.g.length>2?', 3':''}${d.g.length>3?', 4':''}`,12.500,INK)+B('q-go',100,348,160,42,'Envoyer',1);
  },
  tap(c,d,q){
    if(c==='go'){q.r=send(d,q.b);snd('bois');if(q.r.join()===d.g.join())return true;const j=q.r.findIndex((x,i)=>x!==d.g[i]);bad(`Le wagonnet ${j+1} se trompe de quai. Les aiguilles sont revenues comme vous les aviez mises.`);return false}
    q.b^=1<<+c;q.r=null;setFx('a-'+c,250);snd('cran');return false;
  },
  hint(d,q){const l=setups(d),n=(1<<d.D)-1,cnt=b=>{let x=b^q.b,k=0;while(x){k+=x&1;x>>=1}return k},b=l.sort((a,c)=>cnt(a)-cnt(c))[0],nm=i=>{const v=Math.floor(Math.log2(i+1)),p=i-(1<<v)+1;return v?`rangée ${v+1}, n° ${p+1} : à ${b>>i&1?'droite':'gauche'}`:`en haut : à ${b&1?'droite':'gauche'}`},t=seqTo(n).filter(i=>(b^q.b)>>i&1);
    return['Chaque aiguille bascule juste après un passage : deux wagonnets qui se suivent n’y prennent jamais la même voie. Suivez le premier, puis le deuxième.',`L’aiguille ${nm(0)}.`,t.length?`À changer : ${t.map(nm).join(' ; ')}.`:'Les aiguilles sont bien réglées : envoyez les wagonnets.']}
};

/* ---------- mèches : allumer un bout ou les deux pour mesurer une durée ; e.nm ---------- */
/* état : t temps écoulé, r minutes restantes, e bouts allumés (0, 1, 2) */
const burn=({t,r,e})=>{const dt=Math.min(...r.map((x,i)=>x>0&&e[i]?x/e[i]:1e9));if(dt>1e8)return null;const r2=r.map((x,i)=>x>0&&e[i]?Math.max(0,x-dt*e[i]):x);return{t:t+dt,r:r2,e:e.map((k,i)=>r2[i]>0?k:0)}};
const lights=s=>{let l=[[]];s.r.forEach((x,i)=>{const o=x>0?[0,1,2].filter(k=>k>=s.e[i]):[0];l=l.flatMap(a=>o.map(k=>[...a,k]))});return l};
const fuse=(s,T)=>bfs(s,u=>u.t>=T?[]:lights(u).map(e=>[e,burn({t:u.t,r:u.r,e})]).filter(x=>x[1]&&x[1].t<=T),u=>u.t===T);
PZ.meches={
  gen(L){
    for(;;){
      const m=mix([4,6,8,10,12,14,16]).slice(0,L<2?2:3).sort((a,b)=>a-b),s={t:0,r:m,e:m.map(()=>0)},ok=[];
      for(let T=2;T<=30;T++){if(m.includes(T))continue;const w=fuse(s,T);if(!w)continue;const k=w.length,two=w.some(e=>e.includes(2));if(L===0?k===1&&two||k===2&&!two:L===1?k===2&&two:L===2?k===2&&two:k===3&&two)ok.push(T)}
      if(ok.length)return{m,T:pick(ok)};
    }
  },
  init:d=>({t:0,x:d.m.map(m=>[0,m]),e:d.m.map(()=>[0,0])}),
  st:q=>({t:q.t,r:q.x.map(([a,b])=>b-a),e:q.e.map(([a,b])=>a+b)}),
  draw(S,d,q){
    const mx=Math.max(...d.m),k=216/mx,n=d.m.length,g=n>2?62:78;
    return T(180,92,`Une mèche doit s’éteindre à ${d.T} minutes pile`,14,INK,bold)+T(180,114,`Temps écoulé : ${num(q.t)} min`,14,'#ffd36b')
      +d.m.map((m,i)=>{const y=152+i*g,x0=180-m*k/2,[a,b]=q.x[i],X1=x0+a*k,X2=x0+b*k,dead=b-a<=0,end=(x,on,id)=>H('q-'+id+i,(x-24).toFixed(1),y-26,48,52,on?X.flame(x.toFixed(1),y+4,1.250):C(x.toFixed(1),y,8,'#1b1620','stroke="#f3dfb4" stroke-width="2"'));
        return W(`M${x0} ${y}H${x0+m*k}`,'#4a4038',3,'stroke-dasharray="2 5"')+(dead?T(180,y+5,'éteinte',12.500,'#b9a98a'):W(`M${X1.toFixed(1)} ${y}H${X2.toFixed(1)}`,'#c89a5a',9)+W(`M${X1.toFixed(1)} ${y}H${X2.toFixed(1)}`,'#6a4424',2,'stroke-dasharray="3 5"')+end(X1,q.e[i][0],'a')+end(X2,q.e[i][1],'b'))+T(180,y+26,dead?`${m} min`:b-a<m?`${m} min, il en reste ${num(b-a)}`:`${m} min`,12.500,INK)}).join('')
      +B('q-w',26,348,196,42,'Attendre une extinction',1)+B('q-r',230,348,104,42,'Refaire');
  },
  tap(c,d,q){
    if(c==='r'){Object.assign(q,PZ.meches.init(d));snd('bois');return false}
    if(c==='w'){
      const s=burn(PZ.meches.st(q));if(!s){say('Allumez d’abord une mèche : touchez un de ses bouts.');return false}
      const dt=s.t-q.t;q.x=q.x.map(([a,b],i)=>[a+(q.e[i][0]?dt:0),b-(q.e[i][1]?dt:0)]).map(([a,b])=>b-a<1e-6?[0,0]:[a,b]);q.e=q.e.map((e,i)=>q.x[i][1]?e:[0,0]);q.t=s.t;snd('feu');
      if(q.t===d.T)return true;if(q.t>d.T||q.x.every(x=>!x[1])){const t=q.t;Object.assign(q,PZ.meches.init(d));bad(`Raté : ${num(t)} minutes au lieu de ${d.T}. On reprend des mèches neuves.`);return false}say(`Une mèche s’éteint : ${num(q.t)} minutes.`);return false;
    }
    const i=+c[1],j=c[0]==='a'?0:1;if(q.e[i][j]){say('Une mèche allumée ne s’éteint pas toute seule.');return false}q.e[i][j]=1;snd('feu');return false;
  },
  hint(d,q){
    const s=PZ.meches.st(q),w=fuse(s,d.T),z=w||fuse({t:0,r:d.m,e:d.m.map(()=>0)},d.T),nm=(e,o)=>{const l=e.map((k,i)=>k>(o?o[i]:0)?`la ${d.m[i]} min par ${k>1?'les deux bouts':'un bout'}`:'').filter(Boolean);return`${l.length?'allumer '+list(l)+', puis ':''}attendre`};
    const txt=[];let u=w?s:{t:0,r:d.m,e:d.m.map(()=>0)};for(const e of z){txt.push(nm(e,u.e));u=burn({t:u.t,r:u.r,e})}
    return['Allumée par les deux bouts, une mèche dure deux fois moins longtemps. On peut aussi allumer un second bout en cours de route.',w?`Maintenant : ${txt[0]}.`:'Ce n’est plus possible avec ce qui reste : touchez « Refaire ».',`${w?'':'Depuis le début : '}${txt.join(' ; ensuite, ')}.`];
  }
};

/* ---------- pont : deux à la fois au plus, une seule lampe, au pas du plus lent ; e.who [[nom, dessin],…] ---------- */
const hops=(d,s)=>{const o=[],m=seqTo(d.t.length).filter(i=>s.s[i]===s.l);m.forEach((a,x)=>m.slice(x).forEach(b=>{const v=s.s.slice();v[a]=v[b]=1-s.l;o.push([[a,b],{s:v,l:1-s.l},Math.max(d.t[a],d.t[b])])}));return o};
const best=(d,s)=>{const k=JSON.stringify,D=new Map([[k(s),[0,null,null]]]),q=[[0,s]];while(q.length){q.sort((a,b)=>a[0]-b[0]);const [t,u]=q.shift();if(D.get(k(u))[0]<t)continue;if(u.s.every(x=>x)){const w=[];let x=k(u);while(D.get(x)[1]){w.unshift(D.get(x)[2]);x=D.get(x)[1]}return{t,w}}for(const [m,v,c] of hops(d,u)){const z=k(v);if(!D.has(z)||D.get(z)[0]>t+c){D.set(z,[t+c,k(u),m]);q.push([t+c,v])}}}};
PZ.pont={
  gen(L){const n=[3,4,4,5][L];for(;;){const t=L===1?[1,2,5,10]:mix(seqTo(12).map(i=>i+1)).slice(0,n).sort((a,b)=>a-b),d={t:mix(t)},b=best(d,{s:t.map(()=>0),l:0}),g=t.slice(1).reduce((a,x)=>a+x,0)+t[0]*(n-2);if(L>1&&g<=b.t)continue;d.T=b.t+(L?0:2);return d}},
  init:d=>({s:d.t.map(()=>0),l:0,t:0,k:[]}),
  draw(S,d,q,e){
    const n=d.t.length,g=246/n,y=i=>96+g*(i+.5);
    let s=R(18,88,88,252,'#5a4634',6)+R(254,88,88,252,'#5a4634',6)+R(106,88,148,252,'#0c1a26')+W(seqTo(9).map(i=>`M${114+i*16.5} 92V336`).join(''),'#8a6238',9)+W('M106 92H254M106 336H254','#c89a5a',3);
    s+=at(q.l?270:90,76,X.flame(0,6,1.300));
    s+=d.t.map((t,i)=>{const x=q.s[i]?298:62,o=q.k.includes(i);return H('q-'+i,x-42,(y(i)-g/2+2).toFixed(1),84,(g-4).toFixed(1),R(x-42,(y(i)-g/2+2).toFixed(1),84,(g-4).toFixed(1),o?'#ffd36b55':'#0003',8,o?'stroke="#ffd36b" stroke-width="2.500"':'')+`<g ${A('p-'+i,'esc-in')}>${at(x-15,(y(i)+2).toFixed(1),e.who[i][1],n>4?.6:.72)}</g>`+T(x+20,(y(i)+5).toFixed(1),t+' min',11.500,INK,bold))}).join('');
    return T(180,78,`${q.t} min sur ${d.T}`,14,q.t>d.T*.7?'#ffb347':INK,bold)+s+B('q-go',70,348,130,42,q.l?'Revenir':'Traverser',1)+B('q-r',210,348,94,42,'Refaire');
  },
  tap(c,d,q,e){
    if(c==='r'){Object.assign(q,PZ.pont.init(d));snd('bois');return false}
    if(c==='go'){
      if(!q.k.length){say('Touchez une ou deux personnes du côté de la lampe.');return false}
      const t=Math.max(...q.k.map(i=>d.t[i]));q.k.forEach(i=>{q.s[i]=1-q.l});setFx('p-'+q.k[0],400);q.l=1-q.l;q.t+=t;q.k=[];snd('bois');
      if(q.t>d.T){Object.assign(q,PZ.pont.init(d));bad(`La lampe s’éteint au bout de ${d.T} minutes : tout le monde recommence.`);return false}
      if(q.s.every(x=>x))return true;say(`${t} minute${s_(t)} de marche. ${q.l?'Quelqu’un doit rapporter la lampe.':'La lampe est revenue.'}`);return false;
    }
    const i=+c;if(q.s[i]!==q.l){say('La lampe est de l’autre côté.');snd('faux');return false}
    if(q.k.includes(i))q.k=q.k.filter(x=>x!==i);else if(q.k.length>1){say('Deux personnes au plus sur le pont.');snd('faux');return false}else q.k.push(i);snd('tap');return false;
  },
  hint(d,q,e){
    const now=best(d,{s:q.s,l:q.l}),ok=now&&q.t+now.t<=d.T,z=ok?now:best(d,{s:d.t.map(()=>0),l:0}),nm=([a,b])=>a===b?e.who[a][0]:`${e.who[a][0]} et ${e.who[b][0]}`,l0=ok?q.l:0,tx=z.w.map((m,i)=>`${nm(m)} ${(i+l0)&1?'revien':'travers'}${(i+l0)&1?(m[0]===m[1]?'t':'nent'):(m[0]===m[1]?'e':'ent')}`);
    return['Pour rapporter la lampe, envoyez toujours quelqu’un de rapide. Et faites passer les deux plus lents ensemble, si c’est plus court.',ok?`Maintenant : ${tx[0]}.`:'Il ne reste plus assez de temps : touchez « Refaire ».',`${ok?'':'Depuis le début : '}${tx.join(' ; ')}.`];
  }
};

/* ---------- roue à décalage : le message chiffré donne des chiffres en toutes lettres ---------- */
const DG=['ZERO','UN','DEUX','TROIS','QUATRE','CINQ','SIX','SEPT','HUIT','NEUF'],enc=(t,k)=>[...t].map(c=>c===' '?c:String.fromCharCode(65+(c.charCodeAt(0)-65+k)%26)).join('');
PZ.cesar={
  gen(L){return{k:3+ri(20),a:seqTo([2,3,3,4][L]).map(()=>ri(10)),L}},
  init:d=>({k:0,w:d.a.map(()=>0)}),
  msg:d=>enc(d.a.map(x=>DG[x]).join(' ')+(d.L?' AMEN':''),d.k),
  rule:d=>d.L<1?`La petite roue se décale de ${d.k} lettres vers la gauche : sous le A, on doit lire ${enc('A',d.k)}.`:d.L<2?`Sous le A de la grande roue, placez le ${enc('A',d.k)} de la petite. Tout message finit par AMEN.`:'Nos messages finissent toujours par le mot AMEN.',
  draw(S,d,q,e){
    const g=360/26,f=X.fx(),o=f&&f.k==='roue'?f.from:0,m=PZ.cesar.msg(d).split(' '),l=[[],[]];let n=0;for(const w of m){n+=w.length+1;l[n>17?1:0].push(w)}
    return at(118,158,C(0,0,86,U('laiton'),'stroke="#5a3508" stroke-width="2"')+C(0,0,64,'#3a2a1a')+seqTo(26).map(i=>`<g transform="rotate(${(i*g).toFixed(2)})">${T(0,-70,String.fromCharCode(65+i),12,'#3a2208',bold)}</g>`).join('')+`<g ${A('roue','esc-turn',`transform:rotate(${(-q.k*g).toFixed(2)}deg);--f:${((-q.k+o)*g).toFixed(2)}deg`)}>${C(0,0,62,'#e4cd9a')}${seqTo(26).map(i=>`<g transform="rotate(${(i*g).toFixed(2)})">${T(0,-48,String.fromCharCode(65+i),12,'#7a2416',bold)}</g>`).join('')}</g>`+C(0,0,34,U('laiton'))+C(0,0,5,'#5a3508')+P('M-6 -86L0 -76L6 -86Z','#cf4636'))
      +T(276,92,'grande roue : en clair',11,INK)+T(276,107,'petite roue : chiffré',11,'#ff9a7a')+T(276,138,`A = ${enc('A',q.k)}`,22,INK,bold)+B('q-m',222,152,52,44,'↶')+B('q-p',280,152,52,44,'↷')
      +R(24,254,312,l[1].length?44:28,'#0005',8)+l.map((w,i)=>w.length?T(180,274+i*18,w.join('  '),16.500,'#ff9a7a',bold+' letter-spacing="1.500"'):'').join('')
      +q.w.map((w,i)=>{const x=180+(i-(q.w.length-1)/2)*62-(0);return H('q-'+i,x-27,304,54,40,R(x-27,304,54,40,'#f8efd8',7,'stroke="#0007" stroke-width="2"')+`<g ${A('w-'+i,'esc-chiffre')}>${T(x,333,w,27,'#2a1a10',bold)}</g>`)}).join('')+B('q-ok',110,350,140,40,'Valider',1);
  },
  tap(c,d,q,e){
    if(c==='ok'){if(q.w.join()===d.a.join())return true;bad('Rien ne s’ouvre : relisez le message.');return false}
    if(c==='m'||c==='p'){const s=c==='m'?1:25;q.k=(q.k+s)%26;setFx('roue',300,c==='m'?1:-1);snd('cran');return false}
    const i=+c;q.w[i]=(q.w[i]+1)%10;setFx('w-'+i,220);snd('cran');return false;
  },
  hint:(d,q)=>[d.L<2?'Réglez la petite roue, puis traduisez chaque lettre rouge par celle qui est au-dessus.':`Le message finit par AMEN : son dernier mot commence donc par un A chiffré, ${enc('A',d.k)}.`,`Placez le ${enc('A',d.k)} sous le A. Le message commence par « ${DG[d.a[0]]} ».`,`Le message : ${d.a.map(x=>DG[x]).join(' ')}, donc <b>${d.a.join(' ')}</b>.`]
};

/* ---------- grille percée : posée sur le texte, elle montre un mot ; on la tourne d'un quart de tour pour le suivant ---------- */
const CW=[['LUNE','lune'],['SOLEIL','soleil'],['ETOILE','etoile'],['OEIL','oeil'],['CLEF','clef'],['LIVRE','livre'],['FEU','feu'],['PLANTE','plante']],CN=6,turnC=(c,k)=>{for(let i=0;i<k;i++){const x=c%CN,y=c/CN|0;c=x*CN+(CN-1-y)}return c};
const holes=(d,r)=>d.h.map(c=>turnC(c,r)).sort((a,b)=>a-b);
PZ.cardan={
  gen(L){
    const orb=[];for(let y=0;y<3;y++)for(let x=0;x<3;x++)orb.push(y*CN+x);
    const h=mix(orb).slice(0,6).map(c=>turnC(c,ri(4))),w=mix(seqTo(8)).slice(0,4),d={h,w,L},g=new Array(36).fill('');
    w.forEach((k,i)=>{let t=[...CW[k][0]];while(t.length<6)t.push('+');const o=holes(d,L<3?i:(4-i)%4);if(L>1)t.reverse();o.forEach((c,j)=>{g[c]=t[j]})});
    d.g=g.map(x=>x||'ABCDEFGHILMNOPRSTU'[ri(18)]);return d;
  },
  init:()=>({r:0,l:[]}),
  rule:d=>`Posez la grille avec le clou en haut à gauche, puis tournez-la ${d.L<3?'toujours vers la droite':'à l’envers, vers la gauche'}. Chaque position donne un mot${d.L>1?', écrit de la fin vers le début':''} ; les croix ne comptent pas.`,
  draw(S,d,q){
    const z=35,x0=26,y0=80,o=holes(d,q.r),c=[[0,0],[1,0],[1,1],[0,1]][q.r];
    return R(x0-5,y0-5,CN*z+10,CN*z+10,U('pap'),4)+d.g.map((l,i)=>o.includes(i)?T(x0+(i%CN+.5)*z,y0+((i/CN|0)+.5)*z+7,l,21,l==='+'?'#c0a878':'#3a2412',bold):'').join('')
      +`<g ${A('grille','esc-in')}>${seqTo(36).map(i=>{const x=x0+i%CN*z,y=y0+(i/CN|0)*z;return o.includes(i)?R(x+1.5,y+1.5,z-3,z-3,'none',0,'stroke="#4a2a14" stroke-width="3"'):R(x-.3,y-.3,z+.6,z+.6,'#7a4a28')}).join('')}${W(`M${x0} ${y0+z*2}H${x0+CN*z}M${x0} ${y0+z*4}H${x0+CN*z}`,'#5a3418',1.200,'opacity=".6"')}${C(x0+(c[0]?CN*z-5:5),y0+(c[1]?CN*z-5:5),5,U('laiton'),'stroke="#3a2208" stroke-width="1.500"')}</g>`
      +CW.map(([,s],i)=>{const x=250+(i&1)*46,y=78+(i>>1)*53,k=q.l.indexOf(i);return H('q-'+i,x,y,43,49,R(x,y,43,49,k<0?'#ffffff16':'#ffd36b44',8,`stroke="${k<0?'#f3dfb4':'#ffd36b'}" stroke-opacity=".5" stroke-width="1.500"`)+at(x+21.5,y+25,SY[s](INK),1.500)+(k<0?'':C(x+36,y+9,8,'#ffd36b')+T(x+36,y+13,k+1,11,'#3a2208',bold)))}).join('')
      +B('q-t',26,304,214,40,'Tourner vers la droite')+T(180,370,'Lisez les quatre mots, puis touchez leurs signes dans l’ordre',11.500,INK);
  },
  tap(c,d,q){
    if(c==='t'){q.r=(q.r+1)%4;setFx('grille',350);snd('bois');return false}
    const i=+c;if(q.l.includes(i))return false;q.l.push(i);snd('tap');if(q.l.length<4)return false;if(q.l.join()===d.w.join())return true;q.l=[];bad('Ce n’est pas le bon ordre.');return false;
  },
  hint:(d,q)=>[PZ.cardan.rule(d),`Le premier mot est ${CW[d.w[0]][0]}.`,`Les mots, dans l’ordre : ${d.w.map(k=>CW[k][0]).join(', ')}.`]
};

/* ---------- livre codé : page, ligne, mot ; à partir de difficile, en chiffres romains et la ligne comptée depuis le bas ---------- */
const VO='pain vin sel miel blé eau feu bois pierre cloche moine abbé chant psaume livre plume encre cire lune soleil hiver été jardin rose herbe chêne âne mule route pont porte mur tour cave grange four puits jeûne silence aube nuit soir matin neige pluie vent mer rive pomme poire noix figue lait laine lin drap robe pas main œil cœur voix paix joie'.split(' '),RO=['I','II','III','IV','V','VI'];
PZ.livre={
  gen(L){
    const P=[3,4,4,5][L],w=[];while(w.length<P*20)w.push(...mix(VO.slice()));
    const pg=seqTo(P).map(p=>seqTo(5).map(l=>w.slice(p*20+l*4,p*20+l*4+4))),c=[];while(c.length<[3,3,4,4][L]){const x=[ri(P),ri(5),ri(4)];if(!c.some(y=>y.join()===x.join())&&(!c.length||c[c.length-1][0]!==x[0]))c.push(x)}
    return{pg,c,L};
  },
  init:()=>({p:0,i:0}),
  ref:(d,[p,l,m])=>d.L<2?`${p+1} · ${l+1} · ${m+1}`:`${RO[p]} · ${RO[4-l]} · ${RO[m]}`,
  rule:d=>`Trois nombres pour chaque mot : la page, la ligne${d.L>1?' (comptée depuis le bas)':''}, puis le mot.`,
  draw(S,d,q,e){
    const g=d.pg[q.p];
    return d.c.map((c,i)=>{const n=d.c.length,x=180+(i-(n-1)/2)*78;return R(x-37,74,74,26,i===q.i?'#ffd36b':'#ffffff14',7)+T(x,92,i<q.i?d.pg[c[0]][c[1]][c[2]]:PZ.livre.ref(d,c),i<q.i?12.500:13,i===q.i?'#3a2208':i<q.i?'#9be0a8':INK,bold)}).join('')
      +R(20,108,320,196,'#5a2a1c',6)+`<g ${A('page','esc-in')}>${R(26,112,308,188,U('pap'),4)}${W('M26 140H334','#c0a070',0)}${g.map((l,r)=>l.map((w,j)=>H(`q-${r}${j}`,29+j*76,116+r*36,74,34,T(66+j*76,139+r*36,w,16,'#3a2412','font-family="Georgia,serif"'),6)).join('')).join('')}</g>`
      +B('q-m',26,314,84,40,'◂ Page')+T(180,340,`Page ${d.L<2?q.p+1:RO[q.p]} sur ${d.L<2?d.pg.length:RO[d.pg.length-1]}`,14,INK)+B('q-p',250,314,84,40,'Page ▸')+T(180,374,d.L>1?'page · ligne, comptée depuis le bas · mot':'page · ligne · mot',12.500,INK);
  },
  tap(c,d,q){
    const n=d.pg.length;if(c==='m'||c==='p'){q.p=(q.p+(c==='p'?1:n-1))%n;setFx('page',300);snd('bois');return false}
    const x=[q.p,+c[0],+c[1]];if(x.join()===d.c[q.i].join()){q.i++;snd('prise');if(q.i===d.c.length){q.i--;return true}say(`« ${d.pg[x[0]][x[1]][x[2]]} » : c’est bien lui. Au suivant.`);return false}
    q.i=0;bad(`« ${d.pg[x[0]][x[1]][x[2]]} » n’est pas le bon mot. On reprend au premier.`);return false;
  },
  hint(d,q){const c=d.c[q.i];return[PZ.livre.rule(d),`Le mot surligné est à la page ${c[0]+1}, sur la ligne ${c[1]+1} en partant du haut.`,`C’est « ${d.pg[c[0]][c[1]][c[2]]} », le ${['premier','deuxième','troisième','quatrième'][c[2]]} mot de la ligne ${c[1]+1}, page ${c[0]+1}.`]}
};
})();
