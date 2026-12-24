/* Évasion, lieu « Studio de cinéma » : cinq plateaux, la nuit. À charger après evasion.js et les trois evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.montage)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,give,lose,ri,sums,sumTxt}=X;
X.grad({ciL:['#6a4a5a','#2a1a24'],ciW:['#f0b068','#c8703c'],ciN:['#04060f','#1c2444'],ciM:['#3a4250','#12161d'],ciP:['#5a1c28','#1c080e'],ciF:['#4a4148','#17131a'],ciS:['#d8a868','#8a5a30'],ciR:['#c8c4bc','#7a766e'],matC:['#ffd8b0','#8fb8e0'],faisc:['#fff6d8','#ffe0a0'],roug:['#d83a3a','#7a1418']});

/* ---------- outils du lieu ---------- */
const DOOR={f:'#1c1820',leaf:(y,w,h)=>R(0,y,w,h,'#4a5260',2)+R(5,y+8,w-10,h*.34,'none',2,'stroke="#8b98a8" stroke-width="1.500"')+R(0,y+h*.5,w,10,'#ffc23c')+W(`M4 ${y+h*.5+10}l8 -10M18 ${y+h*.5+10}l8 -10M32 ${y+h*.5+10}l8 -10`,'#1c1820',3)};
/* battants de saloon */
const SALOON={f:'#5a3418',leaf:(y,w,h)=>R(0,y,w,h,'#2a1810',1)+P(`M0 ${y+44}Q${w/2} ${y+26} ${w} ${y+44}V${y+h-40}Q${w/2} ${y+h-24} 0 ${y+h-40}Z`,'#a8683c','stroke="#4a2410" stroke-width="2"')+W([0,1,2,3,4].map(i=>`M6 ${y+58+i*14}H${w-6}`).join(''),'#5a3018',3)+W(`M${w/2} ${y+36}V${y+h-32}`,'#4a2410',2.500)};
const rampe=()=>R(0,8,360,7,'#0c0c12')+[60,180,300].map(x=>W(`M${x} 14V22`,'#0c0c12',4)+P(`M${x-13} 22H${x+13}L${x+9} 42H${x-9}Z`,'#2a3038','stroke="#0c0c12" stroke-width="1.500"')+E(x,42,9,3,'#fff3c8')).join('');
const bob=(c,s=1)=>at(0,0,C(0,0,16,U('steel'),'stroke="#2a3038" stroke-width="1.500"')+C(0,0,13.500,c)+[0,1,2,3,4].map(i=>C((8*Math.cos(i*1.257)).toFixed(1),(8*Math.sin(i*1.257)).toFixed(1),3.300,'#14161c')).join('')+C(0,0,2.500,'#14161c'),s);
const etoile=()=>P(X.star(17,5,.5),U('laiton'),'stroke="#6a4310" stroke-width="1.500"')+[0,1,2,3,4].map(i=>C((16*Math.sin(i*1.257)).toFixed(1),(-16*Math.cos(i*1.257)).toFixed(1),2.600,U('laiton'))).join('')+T(0,4,'SHÉRIF',6.500,'#4a2c08','font-weight="600"');
const tourne=()=>W('M-14 13L-2 2','#d8a02c',8)+W('M-1 1L13 -12',U('steel'),3.500)+W('M10 -14L15 -9',U('steel'),3);
const ampo=()=>P('M0 -16Q12 -15 11 -3Q10 4 5 8H-5Q-10 4 -11 -3Q-12 -15 0 -16Z','#fff6d0','stroke="#c9a03c" stroke-width="1.500"')+W('M-4 7L-3 -4L0 1L3 -4L4 7','#d9872e',1.600)+R(-6,8,12,8,U('steel'),2);
const film=()=>bob('#ffc23c',.95)+W('M14 8Q20 14 14 17','#2a1a10',4);
/* fusée de la caméra, décor lunaire */
const fusee=()=>P('M0 -26Q12 -12 10 12H-10Q-12 -12 0 -26Z','#f4f8fb','stroke="#5b6b7e" stroke-width="2"')+C(0,-6,4.500,'#4f9bd6','stroke="#5b6b7e" stroke-width="1.500"')+P('M-10 2L-19 16H-10ZM10 2L19 16H10Z','#e0483c')+P('M-6 12H6L0 24Z','#ffb347');
const VN=['les cactus','les tonneaux','les fers à cheval'];
const cactus=(x,y,s=1)=>at(x,y,W('M0 0V-34','#4a8a4a',10)+W('M0 -12H-11V-22M0 -17H11V-28','#4a8a4a',6)+W('M-1.500 -4V-30M2 -4V-30','#2f6a34',1.200),s);
const tonneau=(x,y)=>at(x,y,P('M-11 -26H11Q16 -13 11 0H-11Q-16 -13 -11 -26Z','#8a5a34','stroke="#3a2010" stroke-width="1.500"')+W('M-13 -19H13M-13 -7H13','#4a5058',2.500));
const fer=(x,y)=>at(x,y,W('M-6 7Q-10 -8 0 -8T6 7','#6a7280',4)+W('M-6 1h.1M6 1h.1M-4 -5h.1M4 -5h.1','#1c2026',1.600));

/* ---------- plateaux ---------- */
function log(S){
  const f=S.st.f,op=f.projette;let s=R(0,0,360,320,U('ciL'))+W('M0 96H360M0 230H360','#1c1018',2,'opacity=".4"')+floor('ciF')+rampe();
  /* grande porte du studio */
  s+=H(op?'go-dehors':'portail',18,66,122,252,R(20,70,118,248,'#14161c',3)+R(28,78,102,240,op?U('matC'):'#0a0a0e')+(op?C(100,130,12,'#fff6d8')+P('M28 262Q60 246 130 258V318H28Z','#7a8a6a')+W('M46 262V214M46 224q-12 -6 -14 4M46 220q10 -8 15 2','#5a7a4a',3.500)+P('M62 318L72 264H86L98 318Z','#d8c8a8'):'')
    +at(28,0,`<g ${A('projette','esc-leaf2',`transform:scaleX(${op?.12:1})`)}>${R(0,78,102,240,'#5a6470')}${W('M20 78V318M41 78V318M61 78V318M82 78V318','#3a424c',3)}${T(51,176,'STUDIO',17,'#f4ecd8','font-weight="600"')}${T(51,206,'7',30,'#ffc23c','font-weight="600"')}</g>`)+C(79,58,7,op?'#7dff9a':'#ff4a3a','class="esc-twin"'));
  /* miroir de maquillage */
  s+=H('miroir',152,70,86,92,R(156,74,78,72,'#cfe4ee',4,'stroke="#e8dcc8" stroke-width="6"')+W('M168 132L196 90M180 136L204 100','#fff',3,'opacity=".6"')+[0,1,2,3].map(i=>C(160+i*23,72,4.500,'#ffe9a8')).join('')+[0,1].map(i=>C(154,98+i*26,4.500,'#ffe9a8')+C(236,98+i*26,4.500,'#ffe9a8')).join(''));
  s+=H('coiffeuse',150,176,92,142,R(152,180,88,10,U('wood'),2)+R(158,190,8,126,'#3a2414')+R(226,190,8,126,'#3a2414')+R(170,192,52,20,'#6a4024',2)+C(196,202,2.500,U('laiton'))+R(162,166,8,14,'#e06a8a',2)+R(176,162,6,18,'#f4d0a0',2)+P('M204 180Q202 164 212 164T220 180Z','#8a4a2c')+E(196,262,22,7,'#a8485a')+W('M196 268V314M180 316H212','#2a3038',4));
  /* costumes */
  s+=H('costumes',248,72,48,190,W('M250 82H294','#8b98a8',4)+`<g ${A('costumes','esc-shake')}>${[[258,'#8a5a34'],[272,'#3a5a9a'],[286,'#e8e4dc']].map(([x,c],i)=>W(`M${x} 82V92`,'#8b98a8',2)+P(`M${x-10} 96Q${x} 88 ${x+10} 96L${x+11} ${180+i*12}H${x-11}Z`,c,'stroke="#0005" stroke-width="1.500"')).join('')}${P('M250 122L258 134L266 122','none','stroke="#d8b878" stroke-width="2.500"')}</g>`)+loot(S,'etoile',262,150,.9);
  s+=H('clap',250,274,46,42,R(254,288,38,26,'#1c1e24',2)+P('M254 288L288 274L291 281L256 291Z','#1c1e24')+W('M262 287L265 282M272 283L275 278M282 279L285 275','#fff',3)+W('M260 298H286M260 306H278','#fff',1.500));
  return s+door(S,'wes',300,146,48,172,f.wes,'Western','#d88a50',DOOR);
}
function wes(S){
  const f=S.st.f,v=S.p.z.banque.v;let s=R(0,0,360,320,U('ciW'))+C(214,92,26,'#ffe9b0')+P('M0 200L40 200L52 150H104L112 200H196L208 168H250L262 200H360V320H0Z','#b8603c')+R(0,236,360,84,U('ciS'))+floor('ciS')+rampe();
  s+=door(S,'log',12,146,48,172,1,'Loges','#6a4a5a',DOOR)+door(S,'lun',300,146,48,172,f.lun,'Lune','#1c2444',SALOON);
  /* façade de la banque */
  s+=H('banque',74,96,104,142,R(78,108,96,130,'#a8683c',2,'stroke="#4a2410" stroke-width="2"')+W('M78 126H174M78 144H174M78 162H174M78 180H174M78 198H174M78 216H174','#6a3a1c',1.300)+P('M72 110L126 84L180 110Z','#8a4a28','stroke="#4a2410" stroke-width="2"')+R(100,114,52,16,'#f4e2b8',2)+T(126,126,'BANQUE',10.500,'#5a2c14','font-weight="600"')+R(98,150,56,66,U('steel'),4,'stroke="#2a3038" stroke-width="2.500"')+(f.banque?R(104,156,44,54,'#0a0a0e',2):C(126,176,14,'#3a424c')+C(126,176,8,U('laiton'))+W('M126 164V188M114 176H138',U('laiton'),3)+[0,1,2].map(i=>R(110+i*12,196,9,11,'#f4ecd8',1)).join('')))+loot(S,'bobr',126,186,1);
  /* fers à cheval cloués */
  s+=H('fers',188,112,104,30,Array.from({length:v[2]},(_,i)=>fer(200+i*20,126)).join('')+W('M190 140H290','#5a3018',3));
  s+=H('avis',192,152,50,66,R(195,155,44,58,'#f0dca8',1,'stroke="#8a6430" stroke-width="1.500"')+T(217,168,'RECHERCHÉ',6.800,'#5a2c14','font-weight="600"')+C(217,186,9,'#c89868')+P('M203 182Q217 166 231 182Z','#4a2c14')+W('M210 188H224','#b8302c',3.500)+W('M202 204H232','#5a2c14',1.500));
  /* cactus et tonneaux du décor */
  s+=H('cactus',72,248,124,44,Array.from({length:v[0]},(_,i)=>cactus(86+i*23,290,.8)).join(''));
  s+=H('tonneaux',196,226,100,56,Array.from({length:v[1]},(_,i)=>i<3?tonneau(214+i*30,282):tonneau(229+(i-3)*30,256)).join(''));
  /* shérif automate */
  if(!f.lun)s+=`<g data-h="d-lun">${at(272,212,C(0,-26,9,'#e0b088')+P('M-16 -30H16L10 -34Q8 -44 0 -42T-10 -34Z','#5a3418')+P('M-13 22V-8Q0 -18 13 -8V22Z','#3a5a7a','stroke="#1c2c3c" stroke-width="1.500"')+C(5,-2,4,'none','stroke="#ffe08a" stroke-width="1.500" stroke-dasharray="2 2"'),.8)}</g>`;
  return s;
}
function lun(S){
  const f=S.st.f;let s=R(0,0,360,320,U('ciN'))+Array.from({length:34},(_,i)=>C((hash(i)*360).toFixed(0),(46+hash(i*3+1)*130).toFixed(0),(.7+hash(i+4)).toFixed(1),'#fff',i%6?'':'class="esc-twin"')).join('')+'<g class="esc-seul">'+C(96,86,22,'#4f9bd6')+P('M80 76q12 -8 20 2t14 8q-8 12 -20 6t-14 -16Z','#6fbf6a')+'</g>'+P('M0 236Q80 206 180 226T360 216V320H0Z',U('ciR'))+[[92,262,18],[226,250,14],[258,296,20]].map(([x,y,r])=>E(x,y,r,r*.32,'#5a564e','opacity=".6"')).join('')+floor('ciR')+rampe();
  s+=door(S,'wes',12,146,48,172,1,'Western','#d88a50',SALOON)+door(S,'mon',300,146,48,172,f.mon,'Montage','#3a4250',DOOR);
  /* fusée en carton */
  s+=H('fusee',172,60,70,182,W('M184 214L176 238M230 214L238 238M207 220V240','#8b98a8',4)+W('M203 82V15M211 82V15','#8b98a8',1)+at(207,150,`<g ${A('onde','esc-shake')}>${fusee()}</g>`,2.900));
  /* caméra sur pied */
  s+=H('camera',66,150,96,168,W('M112 218L86 316M112 218L140 316M112 218V312','#2a3038',6)+R(82,182,56,36,'#3a424c',4,'stroke="#0c0e12" stroke-width="2"')+P('M82 190L66 182V218L82 210Z','#14161c')+C(100,172,13,U('steel'),'stroke="#0c0e12" stroke-width="2"')+C(126,172,13,U('steel'),'stroke="#0c0e12" stroke-width="2"')+C(130,200,4,f.cadrage?'#7dff9a':'#ff4a3a','class="esc-twin"'))+loot(S,'bobb',112,172,1);
  /* pupitre du son */
  s+=H('son',178,244,110,74,P('M184 262H282L288 318H178Z','#3a424c','stroke="#0c0e12" stroke-width="2"')+R(190,248,86,28,'#04140f',4,'stroke="#8b98a8" stroke-width="1.500"')+W('M196 262q6 -14 12 0t12 0t12 0t12 0t12 0t12 0',f.onde?'#7dffb0':'#ffb347',2)+[0,1,2,3,4].map(i=>W(`M${196+i*19} 286V308`,'#14161c',3)+R(191+i*19,f.onde?290:288+(i*7)%16,10,6,'#e0483c',1)).join(''));
  s+=H('drapeau',248,170,42,72,W('M256 176V238','#c9d4db',2.500)+P('M256 178H286L280 188L286 198H256Z','#e8a83c')+C(268,188,4.500,'#7a4a10'));
  return s;
}
function mon(S){
  const f=S.st.f;let s=R(0,0,360,320,U('ciM'))+W('M0 60H360M0 236H360','#0a0c10',2,'opacity=".5"')+floor('ciF');
  s+=door(S,'lun',12,146,48,172,1,'Lune','#1c2444',DOOR)+door(S,'pro',300,146,48,172,f.pro,'Projection','#5a1c28',DOOR);
  s+=H('etagere',72,28,140,72,[0,1].map(r=>R(74,60+r*36,136,5,U('steel'))+[0,1,2,3,4].map(i=>at(88+i*27,46+r*36,bob(['#8a929a','#a8743c','#5a6a80'][(i+r)%3],.76))).join('')).join(''));
  /* table de montage */
  s+=H('table',72,130,146,120,R(76,214,138,10,U('steel'),2)+R(82,224,8,94,'#2a3038')+R(200,224,8,94,'#2a3038')+R(100,136,90,56,'#0a0c10',4,'stroke="#8b98a8" stroke-width="3"')+(f.pose1&&f.pose2?R(106,142,78,44,f.montage?'#fff3c8':'#5a6a80',2)+at(145,164,f.montage?P('M-8 -10L11 0L-8 10Z','#2a3038'):T(0,6,'?',20,'#fff')):T(145,168,'vide',12,'#5a6470'))+at(96,204,f.pose1?`<g ${A('pose1','esc-pose')}>${bob('#d83a3a')}</g>`:C(0,0,15,'none','stroke="#ffc23c" stroke-width="1.500" stroke-dasharray="4 3"'),1)+at(194,204,f.pose2?`<g ${A('pose2','esc-pose')}>${bob('#3f78d0')}</g>`:C(0,0,15,'none','stroke="#ffc23c" stroke-width="1.500" stroke-dasharray="4 3"'),1)+W('M112 204H178','#1c1012',4))+loot(S,'film',145,204,1.050);
  /* conduit d'aération */
  s+=H('grille',228,44,66,62,R(230,46,62,58,'#0a0c10',3,'stroke="#8b98a8" stroke-width="3"')+(f.conduit?C(261,75,24,U('glow')):'')+at(230,0,`<g ${A('devisse','esc-leaf',`transform:scaleX(${f.devisse?.12:1})`)}>${R(0,46,62,58,'#8b98a8',3)}${W('M8 56H54M8 66H54M8 76H54M8 86H54M8 96H54','#3a424c',3.500)}${[[5,50],[57,50],[5,100],[57,100]].map(([x,y])=>C(x,y,2.200,'#1c2026')).join('')}</g>`));
  s+=H('tiroirs',228,214,64,104,R(230,216,60,100,'#5a6470',3,'stroke="#14161c" stroke-width="2"')+[0,1,2].map(i=>i===1&&f.tiroir?`<g ${A('tiroir','esc-tir')}>${R(234,252,52,20,'#0a0c10',2)}${R(231,268,58,14,'#8b98a8',2)}</g>`:R(236,222+i*31,48,25,'#7a8490',2)+R(253,232+i*31,14,4,'#2a3038',2)).join(''))+loot(S,'tournevis',260,258,.95);
  s+=H('note',232,122,50,60,`<g transform="rotate(3 257 152)">${R(235,125,42,52,'#ffe08a',1)}${W('M241 136H271M241 145H267M241 154H271M241 163H259','#6a4a10',1.600)}</g>`);
  return s;
}
function pro(S){
  const f=S.st.f,on=f.projette;let s=R(0,0,360,320,U('ciP'))+[0,1,2,3,4,5,6,7,8].map(i=>R(i*42-6,0,22,318,'#0006',0,'opacity=".25"')).join('')+floor('ciF');
  s+=door(S,'mon',12,146,48,172,1,'Montage','#3a4250',DOOR);
  /* écran */
  s+=H('ecran',150,34,196,132,R(152,36,192,126,'#14080c',4)+R(160,44,176,110,on?'#fff6dc':'#c8c4bc',2)+(on?`<g ${A('projette','esc-in')}>${T(248,92,'FIN',36,'#2a1a10','font-weight="600"')}${T(248,122,'le studio rouvre ses portes',11,'#6a4a30')}</g>`:''));
  /* projecteur */
  if(on)s+=P('M150 206L160 48V152Z',U('faisc'),'opacity=".45" pointer-events="none"');
  s+=H('projecteur',70,150,96,168,W('M112 236L88 316M112 236L138 316M112 236V312','#2a3038',6)+R(80,196,62,42,U('steel'),5,'stroke="#14161c" stroke-width="2"')+R(142,206,16,18,'#2a3038',2)+(f.film2?at(94,178,`<g ${on?'class="esc-spin"':''}>${bob('#ffc23c')}</g>`,1.100)+at(130,178,bob('#8a929a'),1.100):C(94,178,17,'none','stroke="#ffc23c" stroke-width="1.500" stroke-dasharray="4 3"')+at(130,178,bob('#8a929a'),1.100))+C(111,217,9,f.lumiere?'#fff3c0':'#14161c','stroke="#2a3038" stroke-width="2"')+(f.lumiere?C(111,217,24,U('glow')):''));
  s+=H('sieges',172,232,174,86,[0,1].map(r=>[0,1,2,3].map(i=>{const x=180+i*41+r*4,y=242+r*36;return P(`M${x} ${y+34}V${y+8}Q${x} ${y} ${x+8} ${y}H${x+26}Q${x+34} ${y} ${x+34} ${y+8}V${y+34}Z`,U('roug'),'stroke="#2a080c" stroke-width="1.500"')}).join('')).join(''));
  s+=H('popcorn',300,196,40,42,P('M306 206H336L331 236H311Z','#f4ecd8')+W('M313 206L316 236M321 206V236M329 206L326 236','#d83a3a',3)+[[308,204],[315,200],[322,203],[329,199],[334,205],[319,196]].map(([x,y])=>C(x,y,4.500,'#fff3c8')).join(''));
  return s;
}

/* ---------- le lieu ---------- */
X.add('cinema',{
  n:'Studio de cinéma',d:'La nuit, dans un studio désert : le portail ne s’ouvre qu’une fois le film terminé. À vous de le finir. Cinq plateaux.',
  start:'Clac. Le portail du studio s’est fermé tout seul. Une voix enregistrée dit : « On ne sort pas avant la fin du film. »',out:'Coupez, elle est bonne !',win:'Le film est dans la boîte !',
  rooms:[['log','Loges','dans les loges','Les loges. Des costumes, et un portail bien fermé.',log],['wes','Décor western','dans le décor western','Le Far West, en carton et en contreplaqué.',wes],['lun','Décor lunaire','dans le décor lunaire','La Lune, ou presque : on voit les projecteurs.',lun],['mon','Salle de montage','dans la salle de montage','La salle de montage. Des kilomètres de pellicule.',mon],['pro','Salle de projection','dans la salle de projection','La salle de projection. L’écran attend.',pro]],
  floors:[['Régie',['mon','pro']],['Plateaux',['wes','lun']],['Entrée',['log']]],
  items:{etoile:['Étoile de shérif',etoile()],bobr:['Bobine rouge',bob('#d83a3a')],bobb:['Bobine bleue',bob('#3f78d0')],tournevis:['Tournevis',tourne()],ampoule:['Ampoule de projecteur',ampo()],film:['Film monté',film()]},
  enig:{
    banque:{t:'code',title:'Le coffre de la banque',c:'#6d7c89',ink:'#1c2430',make:L=>sums([2+ri(4),2+ri(4),1+ri(4)],L),no:'Le coffre en carton tient bon.'},
    onde:{t:'onde',title:'Synchroniser le son'},
    cadrage:{t:'couple',title:'Cadrer la fusée',skin:'visee',cmd:['Travelling','Grue','Tête de caméra']},
    montage:{t:'montage',title:'Monter le film'},
    conduit:{t:'laby',title:'Le conduit d’aération',on:'#5a6470',off:'#2a3038',wall:'#c9d4db',me:()=>C(0,-9,5,'#f0c8a0')+P('M-7 12Q-7 -3 0 -3T7 12Z','#d83a3a')+C(9,-3,9,U('glow')),key:()=>at(0,1,ampo(),.72),out:()=>R(-12,-12,24,24,'#5a1c28',2,'stroke="#ffe08a" stroke-width="2"')+P('M-5 -6L7 0L-5 6Z','#ffe08a'),got:'Vous avez l’ampoule. Rejoignez maintenant la salle de projection.',shut:'La projection est là, mais sans ampoule, elle ne servira à rien.'}
  },
  papers:{avis:S=>['Avis de recherche',`<p>« Pour ouvrir la banque, il suffit de savoir compter dans cette ville : »</p><ol>${S.p.z.banque.ex.map(e=>`<li>${sumTxt(e,VN)}</li>`).join('')}</ol>`],
    note:()=>['Note du monteur','<p>« Il me faut les <b>deux</b> bobines, la rouge et la bleue. Une fois le film monté, le porter en projection. La porte est bloquée : passer par le conduit d’aération, et en profiter pour rapporter l’ampoule que j’y ai laissée tomber. »</p>']},
  goals:[
    {k:'costumes',r:'log',h:'costumes',m:'Au revers d’une veste : une étoile de shérif.',n:'bois',s:['Un bon acteur commence par son costume.','Fouillez les costumes, dans les loges.']},
    {k:'t_etoile',r:'log',if:f=>f.costumes},
    {k:'wes',r:'log',h:'d-wes',m:'Le soleil est peint, mais il éblouit quand même.',n:'porte',s:['Une porte des loges mène aux plateaux.','Touchez la porte de droite.']},
    {k:'banque',r:'wes',h:'banque',if:f=>f.wes,m:'Le coffre s’ouvre. Pas d’or, mais une bobine rouge.',n:'clef',s:S=>['La banque du décor a un vrai coffre. L’avis de recherche en parle.',`Dans le décor, on compte ${S.p.z.banque.v[0]} cactus, ${S.p.z.banque.v[1]} tonneaux et ${S.p.z.banque.v[2]} fer${S.p.z.banque.v[2]>1?'s':''} à cheval.`]},
    {k:'t_bobr',r:'wes',if:f=>f.banque},
    {k:'lun',r:'wes',h:'d-lun',if:f=>f.wes&&f.t_etoile,run:S=>lose(S,'etoile'),m:'« Bonsoir, shérif », grince l’automate. Il s’écarte.',n:'porte',s:['Un automate garde le saloon. Il ne respecte que la loi.','Touchez l’étoile de shérif, puis la porte de droite.']},
    {k:'onde',r:'lun',h:'son',if:f=>f.lun,m:'Trois, deux, un… La fusée tremble, et une porte se débloque.',n:'vapeur',s:['Le pupitre du son est mal réglé : le bruit de la fusée ne suit pas l’image.']},
    {k:'cadrage',r:'lun',h:'camera',if:f=>f.lun,m:'Plan parfait ! La caméra rend sa bobine bleue.',n:'clef',s:['La caméra du décor lunaire regarde à côté de la fusée.']},
    {k:'t_bobb',r:'lun',if:f=>f.cadrage},
    {k:'mon',r:'lun',h:'d-mon',if:f=>f.onde,m:'Une odeur de colle et de café froid.',n:'porte',s:['Le pupitre du son a débloqué une porte.','Touchez la porte de droite du décor lunaire.']},
    {k:'tiroir',r:'mon',h:'tiroirs',if:f=>f.mon,m:'Sous les factures, un tournevis.',n:'bois',s:['Un monteur a toujours des outils sous la main.','Ouvrez les tiroirs de la salle de montage.']},
    {k:'t_tournevis',r:'mon',if:f=>f.tiroir},
    {k:'pose1',r:'mon',h:'table',if:f=>f.mon&&f.t_bobr,run:S=>lose(S,'bobr'),m:'La bobine rouge est en place.',n:'clef',s:['La table de montage attend deux bobines.','Touchez la bobine rouge, puis la table.']},
    {k:'pose2',r:'mon',h:'table',if:f=>f.mon&&f.t_bobb,run:S=>lose(S,'bobb'),m:'La bobine bleue est en place.',n:'clef',s:['La table de montage attend deux bobines.','Touchez la bobine bleue, puis la table.']},
    {k:'montage',r:'mon',h:'table',if:f=>f.pose1&&f.pose2,m:'Coupé, collé : le film est monté !',n:'carillon',s:S=>['Les images sont dans le désordre. '+(S.p.L>2?'Attention : la seconde bobine se range à l’envers.':'Le temps, lui, ne va que dans un sens.')]},
    {k:'t_film',r:'mon',if:f=>f.montage},
    {k:'devisse',r:'mon',h:'grille',if:f=>f.t_tournevis,run:S=>lose(S,'tournevis'),m:'Quatre vis plus tard, la grille s’ouvre.',n:'clef',s:['La porte de la projection est bloquée. Le monteur a noté un autre chemin.','Touchez le tournevis, puis la grille d’aération.']},
    {k:'conduit',r:'mon',h:'grille',if:f=>f.devisse,run:S=>give(S,'ampoule'),m:'Vous sortez du conduit, l’ampoule à la main, et vous débloquez la porte de l’intérieur.',n:'fin',s:['Le conduit d’aération mène à la salle de projection. Quelque chose y est resté coincé.']},
    {k:'pro',r:'mon',h:'d-pro',if:f=>f.conduit,m:'Le velours rouge, et le silence.',n:'porte',s:['La porte de la projection est débloquée.','Touchez la porte de droite de la salle de montage.']},
    {k:'lumiere',r:'pro',h:'projecteur',if:f=>f.pro,run:S=>lose(S,'ampoule'),m:'L’ampoule s’allume : un grand rectangle blanc danse sur le mur.',n:'clef',s:['Le projecteur n’a plus d’ampoule.','Touchez l’ampoule, puis le projecteur.']},
    {k:'film2',r:'pro',h:'projecteur',if:f=>f.lumiere&&f.t_film,run:S=>lose(S,'film'),m:'Le film est chargé. Il ne reste qu’à lancer la projection.',n:'clef',s:['Un projecteur, une ampoule… et le film que vous avez monté.','Touchez le film, puis le projecteur.']},
    {k:'projette',r:'pro',h:'projecteur',if:f=>f.film2,m:'« FIN ». Au loin, le portail du studio s’ouvre. Applaudissements enregistrés.',n:'fin',d:1500,s:['Tout est prêt.','Touchez le projecteur.']},
    {k:'sortie',r:'log',h:'go-dehors',if:f=>f.projette,m:'Le jour se lève, et cette fois, ce n’est pas un décor.',n:'carillon',d:1500,s:['Le film est terminé : sortez par le portail des loges !']}
  ],
  spots:{
    portail:'Le portail du studio 7. Il ne s’ouvrira pas avant le mot « fin ».','go-dehors':{goal:'sortie'},miroir:'Votre meilleur profil. Les deux, en fait.',coiffeuse:'De la poudre, du rouge et une perruque un peu triste.',costumes:{goal:'costumes',done:'Il reste un costume de poule.'},clap:'« Studio 7, scène 1, prise 412. »','d-wes':{goal:'wes'},
    banque:{z:'banque',say:'Un coffre fermé par un code.',done:'La banque est ruinée.'},fers:'Des fers à cheval cloués au décor. Ça porte bonheur.',avis:{paper:'avis',say:'Un avis de recherche, recopié dans votre carnet.'},cactus:'Des cactus en mousse. Presque confortables.',tonneaux:'Des tonneaux vides, pour les cascades.','d-lun':{goal:'lun',use:'etoile',no:'« Halte ! Seul un shérif passe cette porte », grince un automate.'},
    fusee:'Une fusée en carton, tenue par deux fils.',camera:{z:'cadrage',say:'Amenez le cadre orange sur le vert.',done:'La caméra est bien cadrée.'},son:{z:'onde',say:'Superposez la courbe verte à la courbe orange.',done:'Le son suit l’image.'},drapeau:'Un drapeau qui flotte sans vent. Voilà un détail à corriger.','d-mon':{goal:'mon',if:f=>f.onde,no:'« Silence, on tourne ! » La porte s’ouvrira quand le son sera réglé.'},
    etagere:'Des bobines par dizaines : « Chute de cheval 1 » à « Chute de cheval 86 ».',table:(S,f,u)=>{if(f.montage)return'Le film est monté.';if(u==='bobr'&&!f.pose1){X.go('pose1');return}if(u==='bobb'&&!f.pose2){X.go('pose2');return}if(f.pose1&&f.pose2){X.open('montage','Touchez deux images pour les échanger.');return}return u?'Cela ne se monte pas.':f.pose1||f.pose2?'Il manque encore une bobine.':'La table de montage. Deux emplacements vides : un pour chaque bobine.'},
    grille:(S,f,u)=>{if(f.conduit)return'Le conduit d’aération. Une fois suffit.';if(f.devisse){X.open('conduit','Avancez avec les flèches. Trouvez l’ampoule, puis la sortie.');return}if(u==='tournevis'){X.go('devisse');return}return u?'Cela n’entre pas dans les vis.':'Une grille d’aération, tenue par quatre vis.'},tiroirs:{goal:'tiroir',done:'Des trombones et des factures.'},note:{paper:'note',say:'La note du monteur, recopiée dans votre carnet.'},'d-pro':{goal:'pro',if:f=>f.conduit,no:'La porte est bloquée de l’intérieur.'},
    ecran:(S,f)=>f.projette?'Une belle fin.':'Un grand écran blanc.',projecteur:(S,f,u)=>{if(f.projette)return'La bobine tourne à vide : flap, flap, flap.';if(!f.lumiere){if(u==='ampoule'){X.go('lumiere');return}return u==='film'?'Il faut d’abord remplacer l’ampoule.':u?'Cela ne va pas dans un projecteur.':'Un vieux projecteur. L’ampoule est grillée.'}if(!f.film2){if(u==='film'){X.go('film2');return}return u?'Cela ne se projette pas.':'Le projecteur éclaire l’écran. Il lui manque un film.'}X.go('projette')},sieges:'Des fauteuils rouges. Vous prenez le meilleur, une seconde.',popcorn:'Du pop-corn. De quelle année ?'
  }
});
})();
