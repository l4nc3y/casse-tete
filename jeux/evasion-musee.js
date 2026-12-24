/* Évasion, lieu « Musée la nuit » : cinq salles sous alarme. À charger après evasion.js et les trois evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.lasers)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,key,lose,ri,clues}=X;
X.grad({muH:['#c9bfae','#6a5f52'],muA:['#b89a78','#4e3c2a'],muP:['#7a3440','#2c1016'],muS:['#3a4660','#0f1522'],muT:['#1a2348','#4a5a88'],muF:['#8a7a66','#2e261e'],marbre:['#f8f4ec','#b8b0a0'],diam:['#e8fbff','#4fb8e8'],muN:['#3a4048','#14171c'],muR:['#e0483c','#8c1c1c']});

/* ---------- outils du lieu ---------- */
const PORTE={f:'#3a2a1c',leaf:(y,w,h)=>R(0,y,w,h,'#6a4a30',2)+R(5,y+8,w-10,h*.4,'none',1,'stroke="#d9a441" stroke-width="1.500"')+R(5,y+h*.52,w-10,h*.4,'none',1,'stroke="#d9a441" stroke-width="1.500"')};
const GRID={f:'#14171c',leaf:(y,w,h)=>R(0,y,w,h,'#0a0c10',1)+W([0,1,2,3,4].map(i=>`M${3+i*(w-6)/4} ${y}V${y+h}`).join('')+[0,1,2,3,4].map(i=>`M0 ${y+12+i*(h-24)/4}H${w}`).join(''),'#8b98a8',3)};
const hall=(k,c='#3a2a1c')=>R(0,0,360,320,U(k))+R(0,0,360,20,U('marbre'),0,'opacity=".8"')+R(0,20,360,5,c,0,'opacity=".5"')+W('M0 128H360','#000',1.500,'opacity=".12"')+R(0,292,360,26,c,0,'opacity=".55"')+floor('muF');
const spot=(x,w=60)=>P(`M${x-6} 18L${x-w} 250H${x+w}L${x+6} 18Z`,'#fff3c8','opacity=".12" pointer-events="none"')+R(x-8,12,16,9,'#2a3038',2);
const cadre=(x,y,w,h,c)=>R(x,y,w,h,U('laiton'),3,'stroke="#5a3508" stroke-width="1.500"')+R(x+6,y+6,w-12,h-12,c,1);
const FC=[['#e0483c','rouge'],['#4a90e0','bleu'],['#f0c040','jaune'],['#3fb56f','vert'],['#e8eef2','blanc']],CW=FC.map(x=>['Le '+x[1],'le '+x[1],'du '+x[1]]);
const PRISE={near:(a,b)=>`${a[0]} et ${b[1]} vont dans deux prises voisines.`,far:(a,b)=>`${a[0]} et ${b[1]} ne sont pas voisins.`,left:(a,b)=>`${a[0]} a un numéro plus petit que ${b[1]}.`,end:a=>`${a[0]} va dans la première ou la dernière prise.`,mid:a=>`${a[0]} n’est ni en première, ni en dernière prise.`,at:a=>`${a[0]} va dans la prise 1.`};
const MC=[['#e8dcc0','ivoire'],['#a8483c','rouge'],['#3f6a90','bleu'],['#c8983c','ocre']];
/* objets de la balance : petites statuettes */
const statue=i=>[()=>P('M-9 14L-7 -2Q-10 -14 0 -16Q10 -14 7 -2L9 14Z',U('marbre'),'stroke="#6a6050" stroke-width="1.500"')+C(0,-9,4,'#d8d0c0'),()=>P('M-11 14V4Q-12 -8 -4 -8L-2 -17Q6 -18 7 -10L4 -4Q12 2 11 14Z','#6a9a80','stroke="#24402f" stroke-width="1.500"'),()=>P('M-8 14Q-14 2 -5 -6V-14H5V-6Q14 2 8 14Z','#c8683c','stroke="#5a2410" stroke-width="1.500"')+W('M-10 4H10','#2a1408',2),()=>C(0,-1,13,U('laiton'),'stroke="#5a3508" stroke-width="1.500"')+W('M-6 -4H-3M3 -4H6M-4 5Q0 8 4 5','#5a3508',2),()=>P('M0 -17L11 14H-11Z','#4a5a80','stroke="#1c2438" stroke-width="1.500"')+W('M-5 0H5M-8 8H8','#c8d4f0',1.500),()=>P('M-12 14Q-12 -4 -4 -6L-10 -16L0 -11L10 -16L4 -6Q12 -4 12 14Z','#2c2a30','stroke="#d9a441" stroke-width="1.200"')+C(-3,-6,1.400,'#ffd36b')+C(3,-6,1.400,'#ffd36b')][i%6]()+R(-13,13,26,5,'#5a4a3a',1);
/* tête sculptée, pour les énigmes à code : saisons */
const QS=['le masque','le vase','la lyre','le casque','la clé','la chouette'];
const sym=(i,c='#3a2810')=>[P('M-7 -7H7V1Q7 8 0 8T-7 1Z',c)+C(-3,-2,1.500,'#f8efd8')+C(3,-2,1.500,'#f8efd8')+W('M-3 4Q0 1 3 4','#f8efd8',1.500),P('M-4 -8H4L3 -5Q8 0 4 8H-4Q-8 0 -3 -5Z',c),W('M-5 -8Q-8 4 0 7Q8 4 5 -8M-5 -4H5M-1.500 -4V6M1.500 -4V6',c,1.700),P('M-7 7V-1Q-7 -8 0 -8T7 -1V7H3V1H-3V7Z',c)+P('M-1 -9Q8 -12 9 -3Q4 -8 -1 -7Z',c),C(0,-5,3,'none',`stroke="${c}" stroke-width="2.200"`)+W('M0 -2V8M0 7.500H4M0 4H3',c,2.200),P('M-7 8V-3L-7 -8L-3 -5H3L7 -8V8Z',c)+C(-3,-1,2.200,'#f8efd8')+C(3,-1,2.200,'#f8efd8')+C(-3,-1,1,c)+C(3,-1,1,c)][i];
const torch=()=>`<g transform="rotate(-35)">${R(-15,-4,20,9,'#39424b',2)}${P('M5 -6L13 -9V10L5 7Z','#8b98a8')}${C(15,0.5,6,'#fff3c0')}${C(15,0.5,14,U('glow'))}</g>`;
const card=()=>R(-15,-10,30,20,'#f4f8fb',3,'stroke="#5b6b7e" stroke-width="1.200"')+R(-15,-6,30,5,'#2a3038')+R(-11,3,10,3,'#4a90e0')+C(9,4,3,'#e0483c');
const pince=()=>W('M-10 15Q-8 2 0 -4L6 -14M10 15Q8 2 0 -4L-6 -14','#c8452e',5)+W('M0 -4L6 -14M0 -4L-6 -14',U('steel'),5)+C(0,-4,3,'#2a3038');
const toile=()=>R(-16,-13,32,26,U('laiton'),2)+R(-12,-9,24,18,'#8fc8e0')+P('M-12 9V4Q-4 -4 2 3T12 1V9Z','#4f8a4a')+C(6,-4,2.500,'#ffe08a');

/* ---------- salles ---------- */
function hal(S){
  const f=S.st.f,op=f.porte;let s=hall('muH');
  /* entrée blindée */
  s+=H(op?'go-dehors':'rideau',112,56,136,262,R(114,58,132,260,U('marbre'),3,'stroke="#5a5040" stroke-width="2.500"')+P('M108 60L180 30L252 60Z',U('marbre'),'stroke="#5a5040" stroke-width="2"')+R(126,80,108,238,op?'#9fc8ea':'#10141c')+(op?C(206,120,13,'#fff6d8')+P('M126 262Q160 246 234 258V318H126Z','#6a9a5a')+R(140,204,26,56,'#c9a888')+R(170,186,30,74,'#a8b4c0')+P('M160 318L172 262H190L206 318Z','#d8ccb8'):'')
    +at(126,80,`<g ${A('porte','esc-fill',`transform:scaleY(${op?.08:1});--f:1`)}>${R(0,0,108,238,U('steel'))}${W(Array.from({length:16},(_,i)=>`M0 ${14+i*14.5}H108`).join(''),'#5b6b7e',2.5)}</g>`));
  /* vigile endormi */
  s+=H('bureau',14,206,94,112,R(18,250,86,68,U('wood'),4,'stroke="#2a1508" stroke-width="2"')+R(14,244,94,8,U('laiton'),2)+P('M34 244Q34 220 56 220T80 244Z','#2f4a78')+C(57,212,12,'#e0b090')+P('M44 208Q46 197 57 197T70 208L74 211H44Z','#1c2f50')+W('M51 213H55M60 213H64','#3a2010',1.800)+T(82,204,'z',12,'#fff')+T(92,192,'z',16,'#fff'))+loot(S,'torche',96,236,.9);
  s+=H('plan',18,58,78,96,R(20,60,74,92,'#f4ecd8',2,'stroke="#8a7a5a" stroke-width="2"')+R(30,72,24,20,'none',0,'stroke="#4a5a80" stroke-width="2"')+R(58,72,26,20,'none',0,'stroke="#4a5a80" stroke-width="2"')+R(30,98,54,20,'none',0,'stroke="#4a5a80" stroke-width="2"')+C(71,82,4,'#e0483c')+W('M30 128H84M30 137H70','#8a7a5a',1.800));
  s+=H('statue',250,62,42,130,R(254,166,34,24,U('marbre'),2)+P('M260 166L262 128Q254 112 262 100L271 92L280 100Q288 112 280 128L282 166Z',U('marbre'),'stroke="#8a8070" stroke-width="1.500"')+C(271,82,11,U('marbre'),'stroke="#8a8070" stroke-width="1.500"'));
  if(!f.t_torche)s+=`<g pointer-events="none">${R(0,0,360,420,'#080a16',0,'opacity=".3"')}<g class="esc-twin">${C(180,40,60,'#ff3a3a','opacity=".12"')}</g></g>`;
  return s+door(S,'ant',300,146,48,172,f.ant,'Antiquités','#a08058',PORTE);
}
function ant(S){
  const f=S.st.f,d=S.p.z.mosaique,h=88/d.n;let s=hall('muA')+spot(180,90);
  s+=door(S,'hal',12,146,48,172,1,'Hall','#c9bfae',PORTE)+door(S,'pei',300,146,48,172,f.pei,'Peintures','#7a3440',PORTE);
  s+=H('mosaique',112,42,136,106,R(114,44,132,102,'#5a4632',3,'stroke="#d8c8a0" stroke-width="3"')+Array.from({length:d.n*6},(_,i)=>{const r=i/6|0,c=i%6,v=c<3?d.g[r*3+c]:f.mosaique?d.g[(d.L<2?r:d.n-1-r)*3+5-c]:-1;return R(121+c*20,(51+r*h).toFixed(1),18,(h-2).toFixed(1),v<0?'#8a7a60':MC[v][0],1,v<0?'opacity=".45"':'')}).join(''));
  /* vitrines */
  s+=H('balance',72,176,104,142,R(76,240,96,78,'#5a4632',3,'stroke="#2a1c10" stroke-width="2"')+R(80,180,88,60,'#dff2fb',2,'opacity=".25" stroke="#e8f6fb" stroke-width="2"')+W('M124 238V196M96 202H152M96 202L88 222H104ZM152 202L144 222H160Z',U('laiton'),3)+at(96,216,statue(0),.5)+at(152,216,statue(3),.5)+R(100,256,48,40,'#120c08',2)+at(100,0,`<g ${A('balance','esc-leaf',`transform:scaleX(${f.balance?.12:1})`)}>${R(0,256,48,40,'#7a5a3c',2)}${C(40,276,2.500,U('laiton'))}</g>`))+loot(S,'carte',124,276,.95);
  s+=H('momie',190,166,46,152,R(192,168,42,148,U('laiton'),18,'stroke="#5a3508" stroke-width="2"')+E(213,196,14,17,'#f0c878')+W('M205 194H210M216 194H221','#1c1208',2.500)+P('M197 186Q213 160 229 186L232 222H222L220 190H206L204 222H194Z','#2f5a9a')+W('M198 236L228 262M228 236L198 262M198 278H228M200 292H226','#2f5a9a',4));
  s+=H('amphore',244,232,46,86,P('M258 238H276L274 250Q292 268 278 312H256Q242 268 260 250Z','#c8683c','stroke="#3a1808" stroke-width="2"')+W('M254 268H280M253 288H281','#2a1408',5)+W('M259 246Q246 244 250 262M275 246Q288 244 284 262','#c8683c',4));
  return s;
}
function pei(S){
  const f=S.st.f;let s=hall('muP')+spot(130,70)+spot(236,50);
  s+=door(S,'ant',12,146,48,172,1,'Antiquités','#b89a78',PORTE)+door(S,'dia',300,146,48,172,f.dia,'Diamant','#3a4660',GRID);
  /* le tableau volé : un rectangle pâle */
  s+=H('vide',72,40,112,92,f.rendu?`<g ${A('rendu','esc-in')}>${cadre(76,44,104,84,'#8fc8e0')}${P('M82 122V104Q108 78 132 102T174 98V122Z','#4f8a4a')}${C(150,66,8,'#ffe08a')}</g>`:R(76,44,104,84,'#a86a74',2,'opacity=".5"')+W('M128 44V38','#d9a441',2)+C(128,37,2.500,'#d9a441')+T(128,92,'?',30,'#e8c8cc'));
  s+=H('portrait',204,40,74,96,cadre(206,42,70,92,'#2a3a34')+P('M216 128Q216 104 241 104T266 128Z','#5a2a3a')+C(241,86,14,'#e8c0a0')+P('M226 84Q228 66 241 66T256 84Q248 76 241 77T226 84Z','#2a1810')+C(236,86,1.500,'#111')+C(246,86,1.500,'#111')+W('M236 94Q241 97 246 94','#8a3a2a',1.500));
  /* cartels : les notices donnent le code */
  s+=H('notice',78,146,50,40,R(80,148,46,36,'#f4ecd8',2,'stroke="#8a7a5a" stroke-width="1.500"')+W('M86 157H120M86 164H116M86 171H120M86 178H108','#5a4a34',1.600));
  /* coffre du conservateur, derrière un rideau */
  s+=H('coffre',140,186,92,132,R(144,196,84,120,U('muN'),5,'stroke="#0a0c10" stroke-width="3"')+R(152,204,68,104,'#050608',3)+at(152,0,`<g ${A('coffre','esc-leaf',`transform:scaleX(${f.coffre?.16:1})`)}>${R(0,204,68,104,U('steel'),3,'stroke="#2a3038" stroke-width="2"')}${C(34,250,18,'#2a3038')}${C(34,250,12,U('laiton'))}${W('M34 234V266M18 250H50',U('laiton'),4)}${[0,1,2].map(i=>R(14+i*14,282,11,14,'#f4ecd8',1)).join('')}</g>`))+loot(S,'pince',186,262,1);
  s+=H('banc',74,262,58,56,R(76,276,54,10,'#a8485a',4)+W('M84 286V316M122 286V316',U('laiton'),4))+H('cordon',240,250,54,68,W('M250 260V314M286 260V314',U('laiton'),5)+C(250,257,5,U('laiton'))+C(286,257,5,U('laiton'))+W('M250 266Q268 290 286 266','#c8384a',5));
  return s;
}
function dia(S){
  const f=S.st.f;let s=hall('muS','#0a0e18')+spot(180,70);
  s+=door(S,'pei',12,146,48,172,1,'Peintures','#7a3440',PORTE)+door(S,'toi',300,146,48,172,f.toi,'Verrière','#1a2348',GRID);
  /* diamant sur son socle */
  s+=H('diamant',128,72,104,150,R(150,170,60,50,U('marbre'),2,'stroke="#5a5a68" stroke-width="2"')+R(142,162,76,9,U('marbre'),2)+R(146,86,68,76,'#dff2fb',3,'opacity=".18" stroke="#e8f6fb" stroke-width="2"')+C(180,126,50,U('glow'),'class="esc-flick"')+P('M156 118L166 106H194L204 118L180 150Z',U('diam'),'stroke="#fff" stroke-width="1.500"')+W('M156 118H204M166 106L172 118L180 150L188 118L194 106M172 118L180 106L188 118','#fff',1.300));
  /* sol sous rayons */
  s+=H('rayons',64,226,232,176,P('M92 232H268L322 396H38Z','#2a3248','stroke="#4a5674" stroke-width="2"')+W('M136 232L110 396M180 232V396M224 232L250 396M80 268H280M66 312H294M52 354H308','#4a5674',1.500)+(f.lasers?'':`<g class="esc-flick" pointer-events="none">${W('M30 250L330 268M20 300L340 288M34 340L326 330M120 226L90 390M244 226L276 390','#ff3a3a',7,'opacity=".25"')}${W('M30 250L330 268M20 300L340 288M34 340L326 330M120 226L90 390M244 226L276 390','#ff6a6a',2.200)}</g>`));
  s+=H('camera',66,30,56,42,W('M94 26V38','#8b98a8',5)+`<g transform="rotate(18 92 50)">${R(72,40,40,20,'#c9d4db',4)}${R(108,44,8,12,'#2a3038',1)}</g>`+C(80,46,2.500,f.lasers?'#39424b':'#ff3a3a','class="esc-twin"'));
  s+=H('boite',240,80,50,58,R(244,84,42,50,U('steel'),3,'stroke="#2a3038" stroke-width="2"')+R(250,92,30,24,'#10141c',2)+[0,1,2].map(i=>W(`M254 ${97+i*7}H276`,FC[i][0],2.500)).join('')+C(265,125,3,f.alarme?'#7dff9a':'#ff3a3a'));
  if(f.lasers&&!f.alarme)s+=C(265,109,28,U('glow'),'class="esc-flick"');
  return s;
}
function toi(S){
  const f=S.st.f;let s=R(0,0,360,320,U('muT'))+Array.from({length:34},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i*3+2)*190).toFixed(0),(.6+hash(i+7)).toFixed(1),'#fff',i%6?'':'class="esc-twin"')).join('')+C(286,56,17,'#f6f0d6')+W('M0 0L180 44L360 0M60 14V230M120 30V230M180 44V230M240 30V230M300 14V230M0 110H360M0 180H360','#8b98a8',4,'opacity=".8"')+R(0,226,360,92,U('muN'))+R(0,220,360,10,U('steel'))+floor('muF');
  s+=door(S,'dia',12,146,48,172,1,'Diamant','#3a4660',PORTE);
  /* poste central */
  s+=H('central',176,190,124,128,R(180,232,116,84,'#2a3038',4,'stroke="#0a0c10" stroke-width="2"')+R(186,196,104,42,'#10141c',4,'stroke="#8b98a8" stroke-width="2"')+[0,1,2,3].map(i=>f.cables?W(`M194 ${203+i*9}C230 ${203+i*9} 240 ${203+((i*3+1)%4)*9} 282 ${203+((i*3+1)%4)*9}`,FC[i][0],2.600):W(`M194 ${203+i*9}h${14+i*3}`,FC[i][0],2.600)).join('')+[0,1,2,3,4].map(i=>C(196+i*20,256,5,f.cables?'#7dff9a':'#ff5a4a',f.cables?'':'class="esc-twin"')).join('')+R(206,276,64,24,f.porte?'#3fb56f':f.cables?U('muR'):'#4a5058',5,'stroke="#0a0c10" stroke-width="2"')+T(238,292,f.porte?'OUVERT':'OUVRIR',11,'#fff','font-weight="600"'));
  /* cachette du voleur */
  s+=H('sac',76,238,82,80,P('M84 316Q74 268 104 262L98 246H138L130 262Q160 268 152 316Z','#6a5a44','stroke="#2a2014" stroke-width="2.500"')+W('M100 262Q117 270 134 262','#c8a878',4)+(f.sac?P('M100 246H138L134 262H104Z','#1a120a'):''))+loot(S,'toile',118,250,1);
  s+=H('schema',308,232,46,56,R(311,236,40,48,'#2a5a88',2)+W('M317 246H331V256H345M317 256H325V270H345M317 270H321','#dff0ff',1.600)+[246,256,270].map((y,i)=>C(317,y,2.500,FC[i][0])).join(''));
  s+=H('corde',250,40,40,150,W('M268 34V172q-10 12 0 14','#d8b878',4)+W('M264 60h8M264 90h8M264 120h8M264 150h8','#8a6a3c',3));
  return s;
}

/* ---------- le lieu ---------- */
X.add('musee',{
  n:'Musée la nuit',d:'Un tableau a disparu, l’alarme a tout bouclé, et vous êtes à l’intérieur. Retrouvez la toile et rouvrez les portes. Cinq salles.',
  start:'L’alarme se tait, mais le rideau de fer est tombé. Dans la galerie, un tableau manque au mur.',out:'Dehors, la preuve en main !',win:'La toile est retrouvée !',
  rooms:[['hal','Grand hall','dans le grand hall','Le grand hall. Le gardien dort à poings fermés.',hal],['ant','Salle des antiquités','dans la salle des antiquités','Les antiquités. Tout ici est plus vieux que l’alarme.',ant],['pei','Galerie des peintures','dans la galerie des peintures','La galerie des peintures. Il manque quelque chose au mur.',pei],['dia','Salle du diamant','dans la salle du diamant','La salle du diamant.',dia],['toi','Verrière','sous la verrière','La verrière. Le voleur est passé par ici.',toi]],
  floors:[['Toits',['toi']],['Étage',['pei','dia']],['Rez-de-chaussée',['hal','ant']]],
  items:{torche:['Lampe torche',torch()],carte:['Carte du conservateur',card()],pince:['Pince coupante',pince()],toile:['Tableau volé',toile()]},
  enig:{
    mosaique:{t:'motif',title:'La mosaïque romaine',col:MC,rx:1,lead:'#3a2c1c'},
    balance:{t:'balance',title:'Peser les statuettes',tok:i=>statue(i),nm:'statuette'},
    coffre:{t:'code',title:'Le coffre du conservateur',k:6,c:'#6d7c89',ink:'#1c2430',sym:i=>sym(i),say:i=>QS[i],make:L=>({a:Array.from({length:[3,3,4,5][L]},()=>ri(6))}),no:'Un déclic, puis rien : mauvaise combinaison.'},
    lasers:{t:'lasers',title:'Traverser les rayons',me:()=>C(0,-9,6,'#e8c0a0')+P('M-9 14Q-9 -3 0 -3T9 14Z','#2a3a5a')+W('M-6 -12H6','#1c2430',4),out:()=>R(-15,-15,30,30,'#3a5a4a',4,'stroke="#7dff9a" stroke-width="2"')+W('M-7 0L-2 6L8 -6','#7dff9a',3.500),box:()=>R(-14,-14,28,28,'#dff2fb',2,'opacity=".3" stroke="#e8f6fb" stroke-width="2"')+at(0,1,statue(1),.7),no:'Un rayon vous frôle ! Vite, retour au départ.'},
    cables:{t:'fils',title:'Le central d’alarme',col:FC}
  },
  gen(L,z){const p=[];z.cables.m.forEach((b,i)=>{p[b]=i});return{cf:L<2?[]:clues(p,CW,L,PRISE),od:X.mix(z.coffre.a.map((_,i)=>i))}},
  papers:{
    notice:S=>{const a=S.p.z.coffre.a,RK=['premier','deuxième','troisième','quatrième','cinquième'],DEV=['On le met pour devenir un autre.','On y verse le vin, on y pose des fleurs.','Elle chante sous les doigts du poète.','Il protège la tête du guerrier.','Sans elle, la porte garde son secret.','Elle voit la nuit et passe pour sage.'];return['Notice du conservateur',`<p>« Coffre : ne pas oublier les signes. »</p><ul>${(S.p.L<1?a.map((_,i)=>i):S.p.od).map(i=>`<li>le ${RK[i]} signe : ${S.p.L<2?QS[a[i]]:`« ${DEV[a[i]]} »`}</li>`).join('')}</ul>`]},
    schema:S=>['Schéma du central',S.p.L<2?`<ul>${S.p.z.cables.m.map((b,i)=>`<li>Câble ${FC[i][1]} : prise ${b+1}</li>`).join('')}</ul>`:`<p>Notes de l’installateur :</p><ul>${S.p.cf.map(t=>`<li>${t}</li>`).join('')}</ul>`]
  },
  goals:[
    {k:'t_torche',r:'hal'},
    {k:'ant',r:'hal',h:'d-ant',m:'La porte des antiquités n’était pas verrouillée.',n:'porte',s:['Une des portes du hall n’a pas d’alarme.','Touchez la porte de droite.']},
    {k:'mosaique',r:'ant',h:'mosaique',if:f=>f.ant,m:'La mosaïque est entière, et une serrure se débloque dans le mur.',n:'carillon',s:['Il manque la moitié de la mosaïque. Sa symétrie permet de la compléter.']},
    {k:'balance',r:'ant',h:'balance',if:f=>f.ant,m:'Les plateaux s’équilibrent, et la vitrine livre une carte magnétique.',n:'clef',s:['Une vieille balance trône dans une vitrine, avec ses statuettes.']},
    {k:'t_carte',r:'ant',if:f=>f.balance},
    {k:'pei',r:'ant',h:'d-pei',if:f=>f.mosaique,m:'La galerie des peintures s’ouvre.',n:'porte',s:['La mosaïque a débloqué un passage.','Touchez la porte de droite des antiquités.']},
    {k:'lit',r:'pei',h:'portrait',if:f=>f.pei&&f.t_torche,run:()=>X.look('notice'),m:'À la lumière de la torche, une notice cachée apparaît. Elle est dans votre carnet.',n:'cran',s:['Un portrait semble regarder quelque chose. Il fait trop sombre pour bien voir.','Touchez la lampe torche, puis le portrait.']},
    {k:'coffre',r:'pei',h:'coffre',if:f=>f.lit,m:'Le coffre s’ouvre : une pince coupante, soigneusement rangée.',n:'clef',s:S=>['Le coffre du conservateur demande des signes. La notice trouvée derrière le portrait les donne.',...(S.p.L<2?[]:['Chaque phrase est une devinette, et les signes sont donnés dans le désordre.'])]},
    {k:'t_pince',r:'pei',if:f=>f.coffre},
    {k:'dia',r:'pei',h:'d-dia',if:f=>f.pei&&f.t_carte,run:S=>lose(S,'carte'),m:'Bip vert. La grille se lève.',n:'porte',s:['La grille de la salle du diamant a un lecteur de carte.','Touchez la carte, puis la grille de droite.']},
    {k:'lasers',r:'dia',h:'rayons',if:f=>f.dia,m:'Vous voilà de l’autre côté ! Les rayons s’éteignent.',n:'fin',s:['Des rayons barrent la salle, mais ils ne sont jamais tous allumés.']},
    {k:'alarme',r:'dia',h:'boite',if:f=>f.lasers&&f.t_pince,run:S=>lose(S,'pince'),m:'Clac ! La grille de la verrière se libère.',n:'clef',s:['Un petit boîtier commande la dernière grille. Ses fils dépassent.','Touchez la pince, puis le boîtier du mur.']},
    {k:'toi',r:'dia',h:'d-toi',if:f=>f.alarme,m:'L’air de la nuit. Une corde pend du toit.',n:'porte',s:['La dernière grille est libre.','Touchez la grille de droite de la salle du diamant.']},
    {k:'sac',r:'toi',h:'sac',if:f=>f.toi,m:'Dans le sac abandonné du voleur : le tableau !',n:'bois',s:['Le voleur est parti en laissant quelque chose.','Touchez le sac.']},
    {k:'t_toile',r:'toi',if:f=>f.sac},
    {k:'cables',r:'toi',h:'central',if:f=>f.toi,m:'Le central d’alarme repasse au vert.',n:'carillon',s:S=>['Le central d’alarme est débranché. Un schéma bleu est accroché à côté.',...(S.p.L<2?[]:['Partez de la note la plus précise, puis placez les autres câbles.'])]},
    {k:'rendu',r:'pei',h:'vide',if:f=>f.t_toile,run:S=>lose(S,'toile'),m:'Le tableau retrouve son clou. Le central enregistre son retour.',n:'carillon',s:['La place du tableau est toujours vide.','Touchez le tableau volé, puis sa place, dans la galerie des peintures.']},
    {k:'porte',r:'toi',h:'central',if:f=>f.cables&&f.rendu,m:'En bas, le rideau de fer remonte. Tout le musée se rallume !',n:'fin',d:1300,s:['Le tableau est à sa place, le central est réparé : il reste un bouton.','Touchez le central, sous la verrière.']},
    {k:'sortie',r:'hal',h:'go-dehors',if:f=>f.porte,m:'Le gardien se réveille : « Il s’est passé quelque chose ? »',n:'carillon',d:1500,s:['Le rideau de fer est levé : sortez par le grand hall !']}
  ],
  spots:{
    rideau:'Le rideau de fer est baissé. Il se commande depuis le central d’alarme.','go-dehors':{goal:'sortie'},bureau:'Le gardien ronfle. Rien ne le réveillera.',plan:'Le plan du musée. Le central d’alarme est tout en haut, sous la verrière.',statue:'Une déesse de marbre. Elle a vu le voleur, elle.','d-ant':{goal:'ant'},
    mosaique:{z:'mosaique',say:'Touchez une case pour changer sa couleur.',done:'La mosaïque est complète.'},balance:{z:'balance',say:'Répartissez toutes les statuettes sur les deux plateaux.',done:'La balance est en équilibre.'},momie:'Un sarcophage. L’étiquette dit : « Ne pas réveiller ».',amphore:'Une amphore grecque. Ne touchez à rien.','d-pei':{goal:'pei',if:f=>f.mosaique,no:'La porte est verrouillée. Une fente, dans le mur, vient de la mosaïque.'},
    vide:{goal:'rendu',use:'toile',no:'Un clou, et la marque claire d’un cadre : c’est ici que le tableau manque.',done:'Le tableau est de retour.'},portrait:{goal:'lit',use:'torche',no:'Un portrait sévère. Il y a une ombre derrière le cadre, mais il fait trop sombre.',done:'Le portrait a l’air satisfait.'},notice:(S,f)=>{if(f.lit){X.look('notice');X.open('notice');return}return'Une notice ordinaire. Celle du portrait a disparu.'},
    coffre:{z:'coffre',if:f=>f.lit,no:'Le coffre du conservateur. Il attend des signes, mais lesquels ?',say:'Composez les signes de la notice.',done:'Le coffre est vide.'},banc:'Un banc de velours, pour les longues contemplations.',cordon:'« Merci de ne pas franchir le cordon. »','d-dia':{goal:'dia',use:'carte',no:'Une grille, et un lecteur de carte au voyant rouge.'},
    diamant:'Le diamant brille de mille feux. Le voleur ne l’a pas touché.',rayons:{z:'lasers',say:'Avancez pas à pas. Les rayons changent à chaque pas.',done:'Les rayons sont éteints.'},camera:'La caméra vous suit. Faites un signe.',boite:{goal:'alarme',use:'pince',if:f=>f.lasers,no:(S)=>S.st.f.lasers?'Un boîtier et ses fils. À mains nues, mieux vaut éviter.':'Le boîtier est de l’autre côté des rayons.',done:'Les fils sont coupés.'},'d-toi':{goal:'toi',if:f=>f.alarme,no:'La grille est commandée par le petit boîtier du mur.'},
    central:(S,f)=>{if(f.porte)return'Tout est au vert.';if(!f.cables){X.open('cables','Touchez un câble, puis sa prise.');return}if(!f.rendu)return'Le central est réparé, mais il affiche : « Œuvre manquante, galerie des peintures ».';X.go('porte')},sac:{goal:'sac',done:'Il ne reste qu’un sandwich.'},schema:{paper:'schema',say:'Un schéma de branchement, recopié dans votre carnet.'},corde:'Une corde, par où le voleur s’est enfui. Trop usée pour vous porter.'
  }
});
})();
