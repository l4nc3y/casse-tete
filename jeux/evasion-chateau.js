/* Évasion, lieu « Château hanté » : cinq salles et un fantôme. À charger après evasion.js, evasion-enigmes.js et evasion-enigmes2.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.melodie)return;
const {U,R,C,E,P,W,T,H,at,A,SY,hash,floor,door,loot,flame,key,lose}=X;
X.grad({chV:['#4a4f6a','#14162a'],chG:['#5a3448','#1c0e18'],chC:['#3f4a5e','#10151f'],chY:['#3a4a4a','#0c1414'],chT:['#1a2348','#4a4f80'],chF:['#4a4654','#121018'],spectre:['#eafcff','#8fd0e0'],pierre:['#8a8f9a','#4a4e5a'],etain:['#d8dfe6','#6a7480'],lune:['#fffbe0','#d8cfa0'],matin:['#ffc8a0','#8fb8e0']});

/* ---------- outils du lieu ---------- */
const DOOR={f:'#23202e',leaf:(y,w,h)=>P(`M0 ${y+h}V${y+22}Q0 ${y} ${w/2} ${y}T${w} ${y+22}V${y+h}Z`,'#5a3a28','stroke="#1c100a" stroke-width="2"')+W([1,2,3].map(i=>`M${(w*i/4).toFixed(1)} ${y+5}V${y+h}`).join(''),'#2a1a10',1.800)+W(`M2 ${y+40}H${w-12}q-6 -6 0 -10M2 ${y+h-36}H${w-12}q-6 -6 0 -10`,'#1a1c22',4)};
const mur=(k,o=.32)=>R(0,0,360,320,U(k))+[0,1,2,3,4,5,6,7].map(r=>W(`M0 ${r*42+4}H360`,'#08080f',1.600,`opacity="${o}"`)+[0,1,2,3,4,5].map(i=>W(`M${i*72+(r&1?36:0)} ${r*42+4}v42`,'#08080f',1.600,`opacity="${o}"`)).join('')).join('')+floor('chF');
const toile=(x,y,s=1)=>`<g pointer-events="none" opacity=".5">${at(x,y,W('M0 0L34 6M0 0L26 22M0 0L6 34M12 2Q12 10 3 12M23 4Q22 18 5 24M32 6Q30 26 6 32','#dfe6f0',1),s)}</g>`;
const bougie=(x,y,s=1)=>at(x,y,R(-4,0,8,16,'#f0e6cc',1.500),s)+flame(x,y,s*.85);
const ghost=(x,y,s=1,o=.85)=>at(x,y,`<g class="esc-bob" opacity="${o}">${C(0,0,46,U('glow'))}${P('M-20 34V-6Q-20 -30 0 -30T20 -6V34L13 26L7 35L0 27L-7 35L-13 26Z',U('spectre'))}${E(-7,-8,3.500,5,'#1c2a3a')}${E(7,-8,3.500,5,'#1c2a3a')}${E(0,5,4,5.500,'#1c2a3a')}</g>`,s);
/* portraits de famille */
const WHO=[['Le baron','le baron','du baron'],['La baronne','la baronne','de la baronne'],['Le chevalier','le chevalier','du chevalier'],['L’enfant','l’enfant','de l’enfant'],['Le chat','le chat','du chat']];
const face=i=>[
  P('M-19 26Q-19 7 0 7T19 26Z','#3a2a5a')+E(0,-7,11,14,'#d8dcd0')+P('M-12 -10Q-12 -24 0 -24T12 -10Q0 -18 -12 -10Z','#1c1a24')+W('M-8 1Q-3 -3 0 0Q3 -3 8 1','#1c1a24',3)+P('M-12 8L-6 18L0 9L6 18L12 8Z','#f4f0e4'),
  P('M-19 26Q-17 8 0 8T19 26Z','#8a2a4a')+E(0,-6,10,12,'#e4dcd4')+P('M-13 0Q-20 -34 0 -34T13 0Q12 -18 0 -19T-13 0Z','#b8b8c4')+C(0,13,3.500,'#7dffb0')+W('M-8 10Q0 14 8 10','#f0d890',2)+W('M-3 0Q0 2 3 0','#a8304a',2),
  P('M-19 26Q-19 8 0 8T19 26Z',U('etain'))+P('M-13 6V-12Q-13 -27 0 -27T13 -12V6Q0 14 -13 6Z',U('etain'),'stroke="#3a424c" stroke-width="1.500"')+R(-10,-11,20,5,'#12161c',2)+W('M0 -6V8M-6 -1V4M6 -1V4','#3a424c',1.800)+P('M0 -27Q16 -38 14 -20Q8 -28 0 -27Z','#c8384a'),
  P('M-15 26Q-14 11 0 11T15 26Z','#3f6a8a')+E(0,-1,11,12,'#f0d8c4')+P('M-12 -2Q-14 -17 0 -17T12 -2Q8 -11 0 -10T-12 -2Z','#c88a3c')+R(-7,12,14,4,'#f4f0e4',2)+W('M-3 6Q0 8 3 6','#a85a4a',1.600),
  P('M-17 26Q-17 8 0 8T17 26Z','#22222c')+P('M-14 6L-15 -20L-6 -11H6L15 -20L14 6Q0 18 -14 6Z','#22222c')+W('M-8 7L-18 5M-8 9L-18 11M8 7L18 5M8 9L18 11','#c8ccd8',1)+P('M-2 5H2L0 8Z','#e08a9a')][i]+(i===2?'':C(-4,i===3?-2:-7,i===4?3:1.500,i===4?'#c8ff6a':'#14121c')+C(4,i===3?-2:-7,i===4?3:1.500,i===4?'#c8ff6a':'#14121c')+(i===4?W('M-4 -9V-5M4 -9V-5','#14121c',1.400):''));
const VC=[['#262a36','noir'],['#c8384a','rouge'],['#3f78d0','bleu'],['#e8b838','or']];
const KC=['#b8c4d0','#a8b8d8','#c4b8d8','#d8c4b0','#b8d0c0'],pipe=i=>P(`M-15 110V${8+i*5}Q0 ${-4+i*5} 15 ${8+i*5}V110Z`,KC[i],'stroke="#2a3040" stroke-width="2"')+P('M-9 78H9L0 66Z','#20242e')+W(`M-9 ${20+i*5}V104`,'#fff',2.500,'opacity=".5"');
const medal=()=>W('M-9 -16Q0 -8 9 -16',U('laiton'),2.500)+C(0,3,13,U('laiton'),'stroke="#5a3a08" stroke-width="1.500"')+C(0,3,8.500,'#2a3a7a')+at(0,3,SY.etoile('#ffe9a8'),.85);
const ring=()=>C(0,5,10,'none',`stroke="${U('laiton')}" stroke-width="4.500"`)+P('M-6 -7L0 -16L6 -7L0 -1Z','#7dffb0','stroke="#1c6a48" stroke-width="1.500"');
const score=()=>R(-13,-16,26,32,U('pap'),2,'stroke="#a88a54" stroke-width="1"')+W('M-9 -9H9M-9 -5H9M-9 3H9M-9 7H9','#7a6a4a',1)+C(-4,-6,2,'#2a1a10')+C(4,-9,2,'#2a1a10')+C(0,6,2,'#2a1a10')+W('M-2 -6V-13M6 -9V-14M2 6V-1','#2a1a10',1.300);

/* ---------- salles ---------- */
function ves(S){
  const f=S.st.f,op=f.pont;let s=mur('chV');
  s+=C(180,74,130,U('glow'),'opacity=".5"');
  /* grande porte et pont-levis */
  s+=H(op?'go-dehors':'herse',118,78,124,240,P('M118 318V146Q118 80 180 80T242 146V318Z',U('pierre'),'stroke="#14162a" stroke-width="3"')+P('M132 318V150Q132 94 180 94T228 150V318Z',op?U('matin'):'#0a0a14')+(op?C(206,150,13,'#fff6d8')+P('M132 262Q156 238 184 252T228 244V318H132Z','#4a6a5a')+P('M150 318L166 262H196L212 318Z','#7a5a3c')+W('M156 300H208M160 284H203M164 270H198','#4a3420',2):W('M146 104V318M163 96V318M180 94V318M197 96V318M214 104V318M132 150H228M132 190H228M132 230H228M132 270H228',U('etain'),5)+W('M146 318v-1M163 318v-1','#fff',1)));
  s+=H('lustre',128,18,104,56,W('M180 0V28M140 48Q180 22 220 48','#1a1c22',4)+W('M136 50H224','#1a1c22',5)+[142,161,180,199,218].map(x=>bougie(x,36,.6)).join(''));
  /* armure */
  s+=H('armure',244,122,50,196,`<g ${A('armure','esc-shake')}>${P('M256 318V240H282V318H272V258H266V318Z',U('etain'),'stroke="#2a3040" stroke-width="1.500"')}${P('M250 244V186Q250 172 269 172T288 186V244Q269 252 250 244Z',U('etain'),'stroke="#2a3040" stroke-width="2"')}${P('M256 170V146Q256 130 269 130T282 146V170Q269 178 256 170Z',U('etain'),'stroke="#2a3040" stroke-width="2"')}${R(259,146,20,5,f.armure?'#ffd36b':'#0a0c12',2)}${P('M269 130Q284 118 284 138Q277 128 269 130Z','#c8384a')}${W('M269 178V242M250 212H288','#2a3040',1.500)}</g>`+R(289,150,4,168,U('etain'))+P('M291 128L298 150H284Z',U('etain')));
  s+=loot(S,'cle',268,226,.9);
  s+=H('grimoire',66,214,52,104,R(70,262,44,8,U('wood'),2)+P('M86 270H98L102 318H82Z','#3a2414')+P('M70 258L74 238Q84 232 92 240Q100 232 110 238L114 258Q102 252 92 259Q82 252 70 258Z',U('pap'),'stroke="#7a5a30" stroke-width="1.500"')+W('M78 244H88M77 250H88M97 244H106M97 250H107','#7a6a4a',1.300)+bougie(76,225,.8));
  s+=H('tapisserie',66,60,46,124,R(66,62,46,6,U('laiton'),2)+P('M69 68H109V180L99 172L89 182L79 172L69 180Z','#6a2434')+at(89,116,SY.lune('#f0d890'),2.200)+W('M75 74V168M103 74V168','#f0d890',1.600));
  return s+toile(0,0,1.200)+door(S,'gal',300,146,48,172,f.gal,'Portraits','#5a3448',DOOR);
}
function gal(S){
  const f=S.st.f,o=f.portraits?S.p.z.portraits.p:S.v.q.portraits.o,n=o.length,w=n>4?43:54;let s=mur('chG',.2)+R(0,232,360,86,U('woodD'))+[0,1,2,3,4,5,6,7].map(i=>R(5+i*45,242,36,68,'none',3,'stroke="#8a5a4a" stroke-opacity=".35" stroke-width="1.500"')).join('')+R(0,228,360,6,U('laiton'));
  s+=door(S,'ves',12,146,48,172,1,'Vestibule','#4a4f6a',DOOR)+door(S,'cha',300,146,48,172,f.cha,'Chapelle','#3f4a5e',DOOR);
  s+=H('portraits',64,52,232,92,o.map((k,i)=>{const x=180+(i-(n-1)/2)*w;return at(x.toFixed(1),98,R(-w/2+2,-42,w-4,84,U('laiton'),4)+R(-w/2+7,-37,w-14,74,'#2a2230',2)+`<g ${A('portraits','esc-in')}>${at(0,4,face(k),n>4?.78:.95)}</g>`)}).join(''));
  s+=H('commode',70,216,104,102,R(74,250,96,64,U('wood'),4,'stroke="#1c100a" stroke-width="2"')+R(70,243,104,9,U('laiton'),2)+R(82,260,80,20,'#5a3420',2)+R(82,286,80,20,'#5a3420',2)+C(122,270,3,U('laiton'))+C(122,296,3,U('laiton'))+bougie(88,226)+bougie(156,226)+at(122,232,E(0,0,14,11,'#1c1a24','stroke="#8a8f9a" stroke-width="2"')+W('M-6 -4L-2 -8','#fff',2,'opacity=".6"')));
  s+=R(190,166,60,56,'#0a0810',3,'stroke="#8a6a3c" stroke-width="3"')+at(190,0,`<g ${A('portraits','esc-leaf',`transform:scaleX(${f.portraits?.12:1})`)}>${R(0,166,60,56,'#6a3a50',2)}${at(30,194,SY.musique('#c89ab0'),1.700)}</g>`)+loot(S,'partition',220,194,1);
  s+=H('chaise',190,240,60,78,P('M200 242H240V282H200Z',U('chR'),'stroke="#8a6a3c" stroke-width="3"')+R(196,280,48,9,U('chR'),3)+W('M200 289V316M240 289V316','#5a3a20',5));
  return s+(f.portraits?`<g pointer-events="none">${ghost(274,204,.62,.5)}</g>`:'')+toile(0,0);
}
X.grad({chR:['#7a3048','#34101c']});
function cha(S){
  const f=S.st.f,d=S.p.z.vitrail,h=120/d.n;let s=mur('chC');
  s+=door(S,'gal',12,146,48,172,1,'Portraits','#5a3448',DOOR)+door(S,'cry',300,146,48,172,f.cry,'Crypte','#3a4a4a',DOOR);
  /* vitrail */
  if(f.vitrail)s+=P('M134 190L60 318H220L226 190Z','#ffd8a0','opacity=".16"');
  s+=H('vitrail',122,20,116,176,P('M124 194V78Q124 22 180 22T236 78V194Z',U('pierre'),'stroke="#10151f" stroke-width="3"')+P('M132 188V80Q132 30 180 30T228 80V188Z','#10141e')+at(180,52,SY.etoile(f.vitrail?'#ffe08a':'#4a5268'),1.500)+Array.from({length:d.n*6},(_,i)=>{const r=i/6|0,c=i%6,v=c<3?d.g[r*3+c]:f.vitrail?d.g[(d.L<2?r:d.n-1-r)*3+5-c]:0;return R(135+c*15,(66+r*h).toFixed(1),13.500,(h-1.500).toFixed(1),VC[v][0],1,`opacity="${f.vitrail||c<3?1:.6}"`)}).join(''));
  /* orgue */
  s+=H('orgue',64,170,114,148,[0,1,2,3,4,5,6].map(i=>{const k=Math.abs(i-3)*9;return P(`M${70+i*15} 256V${184+k}Q${76+i*15} ${176+k} ${82+i*15} ${184+k}V256Z`,U('etain'),'stroke="#2a3040" stroke-width="1.200"')+P(`M${72+i*15} 244H${80+i*15}L${76+i*15} 236Z`,'#20242e')}).join('')+R(66,254,110,62,U('wood'),3,'stroke="#1c100a" stroke-width="2"')+R(74,264,94,12,'#f4f0e4',1)+W([0,1,2,3,4,5,6,7,8].map(i=>`M${83+i*9.400} 264V276`).join(''),'#2a2430',1.500)+R(74,280,94,8,'#e0dccc',1)+(f.pose?at(121,247,`<g ${A('pose','esc-pose')}>${score()}</g>`,.6):R(108,240,26,14,'none',1,'stroke="#ffd36b" stroke-width="1.500" stroke-dasharray="3 2"')));
  s+=H('bancs',190,262,104,56,[0,1].map(i=>R(194+i*6,276+i*20,96-i*4,7,U('wood'),2)+R(198+i*6,266+i*20,88-i*4,5,U('wood'),2)+W(`M${204+i*6} ${283+i*20}v14M${278} ${283+i*20}v14`,'#3a2414',4)).join(''));
  s+=H('benitier',244,190,48,66,P('M248 206H288Q286 226 268 228Q250 226 248 206Z',U('pierre'),'stroke="#10151f" stroke-width="1.500"')+R(263,228,10,24,U('pierre'))+E(268,206,20,5,'#6fb8d8'));
  return s+loot(S,'medaillon',268,200,1);
}
function cry(S){
  const f=S.st.f;let s=mur('chY',.45);
  s+=door(S,'cha',12,146,48,172,1,'Chapelle','#3f4a5e',DOOR)+door(S,'tou',300,146,48,172,f.tou,'Tour','#4a4f80',DOOR);
  s+=P('M96 0H130L176 156H92Z','#dfe8ff','opacity=".14"');
  /* miroirs de lune */
  s+=H('lunaire',74,58,122,122,R(76,60,118,118,'#0a1212',5,'stroke="#8fa0ad" stroke-width="3.500"')+[0,1,2,3].map(r=>[0,1,2,3].map(c=>R(82+c*27,66+r*27,25,25,(r+c)&1?'#1f2e30':'#26383a',2)).join('')).join('')+[[1,0,45],[1,2,45],[0,2,45],[3,1,-45]].map(([c,r,a])=>`<g transform="translate(${94.500+c*27} ${78.500+r*27}) rotate(${a})">${R(-11,-2.500,22,5,U('etain'),2)}</g>`).join('')+(f.lunaire?W('M78 78.500H121.500V132.500H190','#eaf4ff',3)+C(188,132,7,U('lune')):W('M78 78.500H112','#eaf4ff',3)));
  /* gisant */
  s+=H('gisant',72,214,132,104,R(76,258,124,58,U('pierre'),3,'stroke="#0c1414" stroke-width="2"')+[0,1,2].map(i=>P(`M${86+i*38} 308V282Q${86+i*38} 270 ${99+i*38} 270T${112+i*38} 282V308Z`,'#4a4e5a')).join('')+P('M82 258Q84 238 104 236Q112 224 124 234L186 240Q198 246 196 258Z','#a8adb8','stroke="#4a4e5a" stroke-width="1.500"')+C(100,236,10,'#a8adb8','stroke="#4a4e5a" stroke-width="1.500"')+W('M128 238L176 246','#4a4e5a',2.500));
  /* fantôme à la bougie */
  s+=H('fantome',206,120,88,150,ghost(248,190,1.250,f.esprit?.95:.75)+at(286,214,bougie(0,0,.9)));
  s+=H('cranes',212,276,80,42,[0,1,2].map(i=>at(228+i*24,300,P('M-10 -2Q-10 -14 0 -14T10 -2Q10 4 6 5V11H-6V5Q-10 4 -10 -2Z','#c8ccc0','stroke="#4a4e4a" stroke-width="1.200"')+C(-3.800,-2,2.500,'#0c1414')+C(3.800,-2,2.500,'#0c1414'))).join(''));
  return s+loot(S,'bague',222,250,.95)+toile(0,0,1.300);
}
function tou(S){
  const f=S.st.f,op=f.pont;let s=R(0,0,360,320,U('chT'))+C(76,62,26,U('lune'))+C(76,62,70,U('glow'),'opacity=".6"')+Array.from({length:40},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i*3+5)*170).toFixed(0),(.6+hash(i+2)).toFixed(1),'#fff',i%6?'':'class="esc-twin"')).join('')+P('M0 236L40 190L84 226L140 178L196 224L250 184L312 228L360 196V318H0Z','#141a34')+W('M250 96q8 -9 14 0q6 -9 14 0M214 122q6 -7 11 0q5 -7 11 0','#0a0c18',3.500);
  s+=[0,1,2,3,4,5].map(i=>R(i*66-8,218,42,36,U('pierre'),0,'stroke="#23202e" stroke-width="2"')).join('')+R(0,250,360,70,U('pierre'))+W('M0 274H360M0 298H360M50 250V274M130 250V274M210 250V274M290 250V274M90 274V298M170 274V298M250 274V298','#23202e',1.600,'opacity=".6"')+floor('chF');
  s+=door(S,'cry',12,146,48,172,1,'Crypte','#3a4a4a',DOOR);
  /* treuil du pont-levis */
  s+=H('treuil',92,122,176,196,R(100,300,160,18,U('wood'),3)+W('M116 300L128 176M244 300L232 176',U('wood'),12)+R(112,206,136,40,U('wood'),18,'stroke="#1c100a" stroke-width="2.500"')+W('M136 206V246M152 206V246M168 206V246M184 206V246M200 206V246M216 206V246',U('etain'),4)+at(250,226,`<g ${A('pont','esc-turn',`transform:rotate(${op?300:0}deg);--f:0deg`)}>${W('M0 -40V40M-40 0H40M-28 -28L28 28M-28 28L28 -28','#7a5030',5)}${C(0,0,30,'none','stroke="#7a5030" stroke-width="5"')}</g>`)
    +R(134,128,92,46,U('pierre'),6,'stroke="#23202e" stroke-width="2.500"')+C(158,151,16,'#1c1a28','stroke="#ffd36b" stroke-width="1.500"')+C(202,151,16,'#1c1a28','stroke="#7dffb0" stroke-width="1.500"')+(f.medail?at(158,149,`<g ${A('medail','esc-pose')}>${medal()}</g>`,.85):at(158,151,SY.etoile('#6a6a80')))+(f.bagu?at(202,151,`<g ${A('bagu','esc-pose')}>${ring()}</g>`,.8):C(202,151,7,'none','stroke="#6a6a80" stroke-width="2.500"')));
  s+=H('gargouille',286,150,66,102,P('M292 250V218Q286 196 300 188L296 172L308 180Q318 174 326 182L338 172L334 190Q348 204 342 226V250Z',U('pierre'),'stroke="#23202e" stroke-width="2"')+C(309,196,3,'#ffb347','class="esc-twin"')+C(325,196,3,'#ffb347','class="esc-twin"')+W('M308 210Q317 218 326 210','#23202e',2.500)+P('M292 214Q276 200 282 182Q288 196 298 198Z',U('pierre')));
  return s+(f.pont?`<g pointer-events="none">${ghost(300,110,.8,.8)}</g>`:'');
}

/* ---------- le lieu ---------- */
X.add('chateau',{
  n:'Château hanté',d:'La herse est tombée derrière vous, et un fantôme voudrait bien vous aider. Portraits, orgue et rayons de lune. Cinq salles.',
  start:'La herse s’abat derrière vous. Dans le noir, quelqu’un soupire.',out:'Le jour se lève !',win:'Le château vous laisse partir !',
  rooms:[['ves','Grand vestibule','dans le grand vestibule','Le grand vestibule. Les bougies s’allument toutes seules.',ves],['gal','Galerie des portraits','dans la galerie des portraits','La galerie. Les portraits vous suivent des yeux.',gal],['cha','Chapelle','dans la chapelle','La chapelle. Un vieil orgue dort sous le vitrail.',cha],['cry','Crypte','dans la crypte','La crypte. Un fantôme vous salue avec sa bougie.',cry],['tou','Sommet de la tour','au sommet de la tour','Le sommet de la tour. Le treuil du pont-levis est là.',tou]],
  floors:[['Sommet',['tou']],['Étage noble',['gal','cha']],['Rez-de-chaussée',['ves']],['Sous-sol',['cry']]],
  items:{cle:['Clé rouillée',key('#c98a5a')],partition:['Partition jaunie',score()],medaillon:['Médaillon à l’étoile',medal()],bague:['Bague d’émeraude',ring()]},
  enig:{
    portraits:{t:'logique',title:'Raccrocher les portraits',who:WHO,tok:i=>face(i)},
    vitrail:{t:'motif',title:'Le vitrail brisé',col:VC,rx:2,lead:'#0c0f18'},
    orgue:{t:'melodie',title:'L’orgue de la chapelle',key:i=>pipe(i),v:'Écouter',top:()=>P('M60 170Q180 76 300 170Z','#5a3a28','stroke="#d9a441" stroke-width="2"')+at(180,142,SY.musique('#f0d890'),2.200),no:'Un couac lugubre. Reprenez depuis le début.'},
    esprit:{t:'signal',title:'Le message du fantôme',lamp:'#ffd89a',no:'Le fantôme secoue la tête et recommence.'},
    lunaire:{t:'miroirs',title:'Le rayon de lune',but:'la lune',sy:'lune'}
  },
  papers:{grimoire:()=>['Grimoire ouvert',`<p>« Les esprits ne parlent pas : ils font danser la flamme de leur bougie. »</p>${X.morse()}`]},
  goals:[
    {k:'armure',r:'ves',h:'armure',m:'L’armure sursaute, s’excuse, et vous tend une clé.',n:'clef',s:['Quelqu’un, dans le vestibule, ne reste pas tout à fait immobile.','Touchez l’armure.']},
    {k:'t_cle',r:'ves',if:f=>f.armure},
    {k:'gal',r:'ves',h:'d-gal',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'La serrure grince comme dans les films.',n:'porte',s:['La clé rouillée va avec une porte du vestibule.','Touchez la clé, puis la porte de droite.']},
    {k:'portraits',r:'gal',h:'portraits',if:f=>f.gal,m:'La famille est réunie. Une cachette s’ouvre, et la chapelle se déverrouille.',n:'carillon',s:['Les portraits ne sont pas à leur place, et cela les contrarie. Suivez les phrases.']},
    {k:'t_partition',r:'gal',if:f=>f.portraits},
    {k:'cha',r:'gal',h:'d-cha',if:f=>f.portraits,m:'Un courant d’air froid, et une note d’orgue.',n:'porte',s:['Les portraits ont libéré une porte.','Touchez la porte de droite de la galerie.']},
    {k:'vitrail',r:'cha',h:'vitrail',if:f=>f.cha,m:'La lumière traverse le vitrail et tombe sur le bénitier : un médaillon !',n:'carillon',s:['La moitié du vitrail a perdu ses couleurs. L’autre moitié suffit pour la retrouver.']},
    {k:'t_medaillon',r:'cha',if:f=>f.vitrail},
    {k:'pose',r:'cha',h:'orgue',if:f=>f.cha&&f.t_partition,run:S=>lose(S,'partition'),m:'La partition est posée. Les touches frémissent.',n:'bois',s:['L’orgue attend une partition.','Touchez la partition, puis l’orgue.']},
    {k:'orgue',r:'cha',h:'orgue',if:f=>f.pose,m:'L’air résonne jusque dans la pierre : la crypte s’ouvre.',n:'fin',s:['L’orgue vous montre un air, à vous de le rejouer.']},
    {k:'cry',r:'cha',h:'d-cry',if:f=>f.orgue,m:'Un escalier s’enfonce sous la chapelle.',n:'porte',s:['L’orgue a ouvert un passage.','Touchez la porte de droite de la chapelle.']},
    {k:'esprit',r:'cry',h:'fantome',if:f=>f.cry,m:'« C’est bien ce mot ! » Le fantôme, ravi, vous offre sa bague.',n:'carillon',s:['Le fantôme fait clignoter sa bougie : c’est un message. Le grimoire du vestibule aide à le lire.']},
    {k:'t_bague',r:'cry',if:f=>f.esprit},
    {k:'lunaire',r:'cry',h:'lunaire',if:f=>f.cry,m:'Le rayon touche la lune d’argent, et la porte de la tour se déverrouille.',n:'carillon',s:['Un rayon de lune entre dans la crypte. Il doit atteindre la lune, au bord du panneau.']},
    {k:'tou',r:'cry',h:'d-tou',if:f=>f.lunaire,m:'Cent marches plus haut, le vent et les étoiles.',n:'porte',s:['Le rayon de lune a débloqué une porte.','Touchez la porte de droite de la crypte.']},
    {k:'medail',r:'tou',h:'treuil',if:f=>f.tou&&f.t_medaillon,run:S=>lose(S,'medaillon'),m:'Le médaillon entre dans l’empreinte à l’étoile.',n:'clef',s:['Le treuil du pont-levis est verrouillé par deux empreintes.','Touchez le médaillon, puis le treuil.']},
    {k:'bagu',r:'tou',h:'treuil',if:f=>f.tou&&f.t_bague,run:S=>lose(S,'bague'),m:'La bague entre dans l’empreinte ronde.',n:'clef',s:['Le treuil du pont-levis est verrouillé par deux empreintes.','Touchez la bague, puis le treuil.']},
    {k:'pont',r:'tou',h:'treuil',if:f=>f.medail&&f.bagu,m:'Le treuil tourne, la herse se lève et le pont-levis s’abaisse. Redescendez vite !',n:'fin',d:1500,s:['Les deux empreintes sont remplies.','Touchez le treuil.']},
    {k:'sortie',r:'ves',h:'go-dehors',if:f=>f.pont,m:'Le jour se lève. Derrière vous, un fantôme agite son mouchoir.',n:'carillon',d:1500,s:['La herse est levée : sortez par la grande porte du vestibule !']}
  ],
  spots:{
    herse:'La herse est bien fermée. Elle se commande d’en haut, sans doute.','go-dehors':{goal:'sortie'},lustre:'Le lustre se balance. Il n’y a pourtant pas de vent.',armure:{goal:'armure',done:'L’armure fait semblant d’être vide.'},grimoire:{paper:'grimoire',say:'Un grimoire, recopié dans votre carnet.'},tapisserie:'Une lune brodée. Elle semble briller un peu.','d-gal':{goal:'gal',use:'cle',no:'Fermée à clé. La serrure est couverte de rouille.'},
    portraits:{z:'portraits',say:'Échangez les portraits jusqu’à respecter toutes les phrases.',done:'Les portraits ont l’air plus détendus.'},commode:'Un miroir noir. Votre reflet cligne des yeux avant vous.',chaise:'La chaise recule quand vous approchez.','d-cha':{goal:'cha',if:f=>f.portraits,no:'La porte ne bouge pas. Les portraits ricanent.'},
    vitrail:{z:'vitrail',say:'Touchez une case pour changer sa couleur.',done:'Le vitrail a retrouvé ses couleurs.'},bancs:'Des bancs vides. Enfin, à première vue.',benitier:'L’eau du bénitier est gelée.',
    orgue:(S,f,u)=>{if(f.orgue)return'L’orgue vibre encore.';if(f.pose){X.open('orgue','Écoutez l’air, puis rejouez-le.');return}if(u==='partition'){X.go('pose');return}return u?'Cela ne se joue pas à l’orgue.':'Un orgue sans partition. Le pupitre est vide.'},'d-cry':{goal:'cry',if:f=>f.orgue,no:'La porte de la crypte n’a ni poignée ni serrure. On dirait qu’elle écoute.'},
    lunaire:{z:'lunaire',say:'Retournez les miroirs pour guider le rayon jusqu’à la lune.',done:'La lune d’argent brille.'},gisant:'Ci-gît un chevalier. Il ronfle.',fantome:{z:'esprit',say:'La flamme de sa bougie clignote : éclats courts, éclats longs.',done:'Le fantôme vous fait un signe d’encouragement.'},cranes:'Trois crânes, rangés par taille. Le troisième sourit.','d-tou':{goal:'tou',if:f=>f.lunaire,no:'Une porte d’argent, froide comme la lune.'},
    treuil:(S,f,u)=>{if(f.pont)return'Le pont-levis est baissé.';if(f.medail&&f.bagu){X.go('pont');return}if(u==='medaillon'){X.go('medail');return}if(u==='bague'){X.go('bagu');return}return u?'Cela n’entre dans aucune empreinte.':'Le treuil du pont-levis. Deux empreintes le verrouillent : une étoile et un anneau.'},gargouille:'La gargouille regarde ailleurs, l’air de rien.'
  }
});
})();
