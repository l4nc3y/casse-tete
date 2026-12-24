/* Évasion, lieu « Station spatiale » : cinq tableaux à bord d'Orbite 7. À charger après evasion.js et evasion-enigmes.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.couple)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,give,lose,ri,sums,sumTxt}=X;
X.grad({stW:['#d7e0ea','#7d8b9e'],stE:['#c9bfae','#6a6258'],stL:['#cfe6dc','#6c9084'],stC:['#4a5a78','#141c2e'],stP:['#5a5f70','#171a26'],stF:['#74818f','#232b36'],esp:['#050816','#141a3a'],terre:['#7fd0ff','#1f5fb0'],ecran:['#0c2a3a','#04101a'],orange:['#ffb05c','#c85a1c']});

/* ---------- outils du lieu ---------- */
const HATCH={f:'#39465a',leaf:(y,w,h)=>R(0,y,w,h,U('steel'),6)+R(5,y+8,w-10,h*.3,U('ecran'),5)+W(`M0 ${y+h*.5}H${w}`,'#ff9a3c',5)+W(`M8 ${y+h*.62}H${w-8}M8 ${y+h*.7}H${w-8}M8 ${y+h*.78}H${w-8}`,'#8b98a8',2)};
const mod=k=>R(0,0,360,320,U(k))+R(0,0,360,24,'#39465a')+[0,1,2,3,4,5].map(i=>R(10+i*60,7,40,9,'#f4fbff',4,'opacity=".9"')).join('')+W('M0 128H360M0 236H360M66 24V318M180 24V128M294 24V318','#2b3546',1.500,'opacity=".3"')+[0,1,2,3,4,5,6,7].map(i=>C(20+i*46,122,1.800,'#2b3546','opacity=".35"')).join('')+floor('stF');
const space=(x,y,w,h,r,e)=>R(x,y,w,h,U('esp'),r)+Array.from({length:Math.min(40,w*h/160|0)},(_,i)=>C((x+4+hash(i*3+x)*(w-8)).toFixed(1),(y+4+hash(i*7+y)*(h-8)).toFixed(1),(.5+hash(i+5)).toFixed(1),'#fff',i%6?'':'class="esc-twin"')).join('')+(e||'');
const earth=(x,y,r)=>C(x,y,r+4,'#8fd4ff','opacity=".25"')+C(x,y,r,U('terre'))+P(`M${x-r*.5} ${y-r*.5}q${r*.3} -${r*.25} ${r*.5} 0t${r*.2} ${r*.4}q-${r*.4} ${r*.2} -${r*.6} 0ZM${x+r*.1} ${y+r*.2}q${r*.35} -${r*.1} ${r*.4} ${r*.2}q-${r*.2} ${r*.3} -${r*.4} ${r*.1}Z`,'#6fbf6a')+W(`M${x-r*.7} ${y+r*.1}q${r*.4} -${r*.16} ${r*.8} 0`,'#fff',r*.08,'opacity=".7"');
const dark=f=>f.solaire?'':`<g pointer-events="none">${R(0,0,360,420,'#04081a',0,'opacity=".45"')}<g class="esc-flick">${C(180,30,110,'#ff8a3c','opacity=".12"')}</g></g>`;
/* équipage */
const CREW=[['Ada','Ada','d’Ada'],['Noor','Noor','de Noor'],['Ivan','Ivan','d’Ivan'],['Mei','Mei','de Mei'],['Luis','Luis','de Luis']],CC=['#e0604c','#4f9bd6','#5fb36a','#e8a93c','#a878d8'];
const crew=i=>C(0,-8,16,'#eef4f8','stroke="#5b6b7e" stroke-width="2"')+E(0,-8,11,9,'#1b2a44')+W('M-6 -12Q-2 -16 3 -15','#8fd4ff',2)+P('M-17 24Q-17 8 0 8T17 24Z',CC[i],'stroke="#0005" stroke-width="1.500"')+T(0,22,CREW[i][0],10,'#fff','font-weight="600"');
const VN=['les tomates','les laitues','les tournesols'];
const plant=i=>[W('M0 0V-18M0 -8L-5 -13M0 -10L5 -15','#4f9a4a',2)+C(-5,-12,3.600,'#e0483c')+C(5,-15,3.600,'#e0483c')+C(0,-20,3,'#e0483c'),P('M-9 0Q-10 -10 -4 -9Q-3 -16 0 -11Q3 -16 4 -9Q10 -10 9 0Z','#86d06a','stroke="#3f7a3a" stroke-width="1"'),W('M0 0V-16','#4f9a4a',2.200)+C(0,-19,6,'#ffc23c')+C(0,-19,2.800,'#6d4021')][i];

const gloves=()=>P('M-13 14V0L-15 -9Q-12 -13 -9 -8L-8 -15Q-5 -18 -3 -14L-2 -4L0 2L-2 14Z',U('orange'),'stroke="#6a2a0c" stroke-width="1.500"')+P('M13 14V0L15 -9Q12 -13 9 -8L8 -15Q5 -18 3 -14L2 -4L0 2L2 14Z',U('orange'),'stroke="#6a2a0c" stroke-width="1.500"')+W('M-13 9H-2M2 9H13','#fff',2);
const badge=()=>R(-11,-14,22,29,'#f4f8fb',4,'stroke="#5b6b7e" stroke-width="1.200"')+R(-4,-18,8,6,U('steel'),2)+C(0,-3,5.500,'#4f9bd6')+W('M-6 6H6M-6 10H3','#8b98a8',2);
const cell=()=>R(-9,-13,18,28,'#39465a',4,'stroke="#c9d4db" stroke-width="1.500"')+R(-4,-17,8,5,U('steel'),1)+R(-6,-1,12,13,'#7dff9a',2)+P('M1 -10L-4 0H0L-1 8L5 -3H1L2 -10Z','#ffd36b');
const chip=()=>R(-11,-11,22,22,'#1f3a2e',3,'stroke="#7dffb0" stroke-width="1.500"')+R(-5,-5,10,10,U('laiton'),1.500)+W('M-11 -6H-15M-11 0H-15M-11 6H-15M11 -6H15M11 0H15M11 6H15M-6 -11V-15M0 -11V-15M6 -11V-15M-6 11V15M0 11V15M6 11V15','#c9d4db',1.800);
const gem=()=>P('M0 -17L11 -6L7 13H-7L-11 -6Z','#9fe8ff','stroke="#2f7fa8" stroke-width="1.500"')+W('M-11 -6H11M0 -17L-4 -6L0 13L4 -6Z','#2f7fa8',1.200)+P('M-9 -6L0 -15L-4 -6Z','#fff','opacity=".7"');

/* ---------- tableaux ---------- */
function vie(S){
  const f=S.st.f,o=f.casiers?S.p.z.casiers.p:S.v.q.casiers.o,n=o.length,w=150/n;let s=mod('stW');
  s+=door(S,'ener',12,146,48,172,f.ener,'Énergie','#c9a45c',HATCH)+door(S,'lab',300,146,48,172,f.lab,'Labo','#6fbf9a',HATCH);
  s+=H('hublot',76,34,208,84,R(76,34,208,84,'#39465a',26)+space(84,42,192,68,20)+`<g clip-path="${U('st-baie')}">${earth(228,132,56)}</g>`+W('M180 42V110','#39465a',5));
  /* casiers de l'équipage */
  s+=H('casiers',101,132,158,86,R(103,134,154,82,'#39465a',5)+o.map((c,i)=>R((105+i*w).toFixed(1),138,(w-3).toFixed(1),74,'#eef4f8',3,'stroke="#8b98a8" stroke-width="1.500"')+at((105+i*w+(w-3)/2).toFixed(1),0,`<g ${A('casiers','esc-in')}>${C(0,160,8,CC[c])}${W('M-6 178H6M-6 184H6','#8b98a8',2)}${C(0,200,3,f.casiers?'#4fc27a':'#d3423a')}</g>`)).join(''));
  /* couchette */
  s+=H('duvet',72,232,112,86,R(74,270,108,42,'#39465a',8)+R(78,250,100,30,'#eef4f8',10)+`<g ${A('duvet','esc-shake')}>${P(f.duvet?'M132 250H176Q180 264 176 282H138Q126 266 132 250Z':'M98 250H176Q180 264 176 282H98Z',U('orange'),'stroke="#6a2a0c" stroke-width="1.500"')}${W(f.duvet?'M146 252V280M162 252V280':'M116 252V280M134 252V280M152 252V280','#8a3a10',1.500,'opacity=".6"')}</g>`+E(88,258,9,6,'#fff'))+loot(S,'gants',114,264,.95);
  s+=H('table',196,238,94,80,R(202,262,84,8,U('steel'),3)+R(240,270,8,48,'#5b6b7e')+R(226,312,36,6,'#5b6b7e',2)+at(224,238,`<g class="esc-bob">${R(-7,-4,14,16,'#eef4f8',3)}${W('M7 0q6 4 0 9','#eef4f8',2.500)}${C(0,-12,3.500,'#8a5a3a')}${C(5,-18,2.200,'#8a5a3a')}</g>`)+at(262,246,`<g class="esc-bob">${R(-12,-6,24,16,'#e8c23c',2)}${W('M-8 0H8M-8 5H4','#7a5a10',1.600)}</g>`));
  if(f.casiers)s+=R(248,190,40,40,'#eef4f8',5,'stroke="#8b98a8" stroke-width="2"');
  return s+loot(S,'badge',268,210,.95)+dark(f);
}
function ener(S){
  const f=S.st.f,on=f.solaire,q=S.v.q.solaire,n=S.p.z.solaire.m.length;let s=mod('stE');
  s+=door(S,'vie',300,146,48,172,1,'Vie','#d7e0ea',HATCH);
  s+=H('panneaux',14,34,158,86,R(14,34,158,86,'#39465a',12)+space(20,40,146,74,8)+[0,1].map(k=>at(56+k*74,78,`<g ${A('solaire','esc-turn',`transform:rotate(${on?-14:24}deg);--f:24deg`)}>${R(-28,-17,56,34,on?'#3f7fe0':'#2a3c66',2,'stroke="#c9d4db" stroke-width="2"')}${W('M-14 -17V17M0 -17V17M14 -17V17M-28 0H28','#c9d4db',1,'opacity=".7"')}</g>`)).join('')+(on?C(158,46,34,U('glow')):''));
  /* console */
  s+=H('console',184,40,106,96,R(186,42,102,92,'#2b3546',8,'stroke="#8b98a8" stroke-width="2"')+R(194,50,86,38,U('ecran'),4)+Array.from({length:n},(_,i)=>C((237+(i-(n-1)/2)*14).toFixed(0),69,5,on||q.b>>i&1?'#ffe08a':'#39465a')).join('')+Array.from({length:n},(_,i)=>R((233+(i-(n-1)/2)*14).toFixed(0),98,8,24,'#8b98a8',2)+R((233+(i-(n-1)/2)*14).toFixed(0),on?98:108,8,12,'#ff9a3c',2)).join(''));
  /* réacteur et batteries */
  s+=H('coeur',20,142,132,176,R(36,300,100,18,'#39465a',4)+R(44,150,84,152,'#2b3546',20,'stroke="#8b98a8" stroke-width="3"')+R(58,166,56,120,U('ecran'),14)+at(86,226,`<g ${on?'class="esc-flick"':''}>${C(0,0,on?52:18,U('glow'))}${E(0,0,on?17:7,on?44:14,on?'#8ff0ff':'#2f6a80')}${E(0,0,on?8:3,on?32:8,on?'#fff':'#4f9ab0')}</g>`)+W('M44 190H28V310M128 190H144V310','#ff9a3c',5));
  s+=H('batteries',164,206,128,112,R(166,212,124,104,'#39465a',6,'stroke="#1b2430" stroke-width="2"')+[0,1,2].map(i=>R(174+i*39,222,32,84,on?'#22483a':'#232b36',4)+(i===1&&on?'':R(179+i*39,262,22,36,on?'#7dff9a':'#4a5666',3))+R(182+i*39,228,16,8,'#c9d4db',2)).join(''))+loot(S,'cell',229,268,1.050);
  return s+dark(f);
}
function lab(S){
  const f=S.st.f,v=S.p.z.coffre.v,rb=f.robot;let s=mod('stL');
  s+=door(S,'vie',12,146,48,172,1,'Vie','#d7e0ea',HATCH)+door(S,'com',300,146,48,172,f.com,'Radio','#5a7ab0',HATCH);
  /* cultures */
  s+=H('cultures',72,32,146,178,R(74,34,142,174,'#eef4f8',8,'stroke="#8b98a8" stroke-width="2"')+[0,1,2].map(r=>R(80,42+r*55,130,49,'#2a1f3a',4)+R(84,44+r*55,122,4,'#ff9ae0',2)+R(82,82+r*55,126,8,'#6d4a34',2)+Array.from({length:v[r]},(_,i)=>at(92+i*18,83+r*55,plant(r),.95)).join('')).join(''));
  s+=H('releve',226,44,60,72,R(228,46,56,68,'#39465a',6)+R(233,52,46,50,U('ecran'),3)+W('M238 62H270M238 70H262M238 78H272M238 86H256','#7dffb0',2)+C(256,108,2.500,'#c9d4db'));
  /* robot */
  s+=H('robot',84,218,84,100,at(126,0,`<g ${A('robot','esc-salut')}>${R(-19,288,14,26,'#5b6b7e',4)}${R(5,288,14,26,'#5b6b7e',4)}${R(-24,254,48,38,'#f4f8fb',9,'stroke="#5b6b7e" stroke-width="2"')}${W(rb?'M-24 264Q-38 254 -34 238M24 264Q38 272 34 286':'M-24 264Q-36 276 -34 290M24 264Q36 276 34 290','#8b98a8',6)}${R(-20,224,40,29,'#f4f8fb',10,'stroke="#5b6b7e" stroke-width="2"')}${R(-14,231,28,15,U('ecran'),6)}${rb?C(-6,238,3,'#7dffb0')+C(6,238,3,'#7dffb0')+W('M-4 243Q0 246 4 243','#7dffb0',1.600):W('M-9 238H-3M3 238H9','#4a5666',2)}${W('M0 224V216','#5b6b7e',2.500)}${C(0,214,3.500,rb?'#ff9a3c':'#5b6b7e')}${rb?R(-8,264,16,18,'#7dff9a',3):R(-8,264,16,18,'#1b2430',3,'stroke="#ff9a3c" stroke-width="1.500" stroke-dasharray="3 2"')}</g>`));
  /* armoire à échantillons */
  s+=H('coffre',206,218,86,100,R(208,220,82,96,'#5b6b7e',6,'stroke="#1b2430" stroke-width="2"')+R(215,227,68,82,'#0a1220',4)+(f.coffre?C(249,268,40,U('glow')):'')+at(215,0,`<g ${A('coffre','esc-leaf',`transform:scaleX(${f.coffre?.18:1})`)}>${R(0,227,68,82,U('steel'),4)}${R(12,238,44,18,U('ecran'),3)}${[0,1,2].map(i=>R(17+i*12,242,8,10,'#7dffb0',1)).join('')}${[0,1,2,3,4,5].map(i=>C(20+(i%3)*14,272+(i/3|0)*14,4,'#39465a')).join('')}</g>`))+loot(S,'cristal',249,270,1.050);
  return s+dark(f);
}
function com(S){
  const f=S.st.f;let s=mod('stC');
  s+=door(S,'lab',12,146,48,172,1,'Labo','#6fbf9a',HATCH)+door(S,'cap',300,146,48,172,f.cap,'Capsule','#c85a1c',HATCH);
  s+=H('coupole',76,30,208,128,P('M76 158L104 34H256L284 158Z','#39465a')+`<g clip-path="${U('st-coup')}">${space(76,30,208,128,0)}${earth(180,186,92)}</g>`+W('M84 152L109 40H251L276 152ZM150 40L138 152M210 40L222 152M96 98H264','#5b6b7e',5));
  /* parabole au-dehors */
  s+=`<g pointer-events="none">${at(226,74,`<g ${A('antenne','esc-turn',`transform:rotate(${f.antenne?-34:22}deg);--f:22deg`)}>${P('M-17 -7Q0 14 17 -7Z','#eef4f8','stroke="#5b6b7e" stroke-width="1.500"')}${W('M0 -2V-15','#c9d4db',2)}${C(0,-16,2.500,'#ff9a3c')}</g>`)}${W('M226 80V98','#8b98a8',3)}${f.antenne?`<g class="esc-flick">${W('M208 60Q200 50 204 40M200 64Q188 50 194 34','#7dffb0',2.500)}</g>`:''}</g>`;
  s+=H('radio',76,172,122,146,P('M84 236H190L198 318H76Z',U('stP'),'stroke="#0a0f1a" stroke-width="2"')+R(80,176,114,62,'#1b2430',7,'stroke="#8b98a8" stroke-width="2"')+R(88,183,98,42,U('ecran'),4)+W(f.antenne?'M92 204q6 -22 12 0t12 0t12 0t12 0t12 0t12 0t12 0':'M92 204H182',f.antenne?'#7dffb0':'#3f6a5a',2.400)+[96,112,128,144,160,176].map((x,i)=>C(x,254,4.500,f.cristal?CC[i%5]:'#39465a')).join('')+R(92,272,90,20,'#0f1622',4));
  s+=H('logement',212,184,74,134,R(214,186,70,130,U('stP'),7,'stroke="#0a0f1a" stroke-width="2"')+C(249,226,25,'#0a1220','stroke="#8b98a8" stroke-width="3"')+(f.cristal?C(249,226,34,U('glow'))+at(249,226,`<g ${A('cristal','esc-pose')}>${gem()}</g>`):P('M249 209L260 220L256 239H242L238 220Z','none','stroke="#5b6b7e" stroke-width="2" stroke-dasharray="4 3"'))+T(249,274,'Émetteur',12,'#c9d4db')+[232,249,266].map(x=>R(x-5,288,10,14,f.cristal?'#7dff9a':'#39465a',2)).join(''));
  return s+dark(f);
}
function cap(S){
  const f=S.st.f,ok=f.visee;let s=R(0,0,360,320,U('stP'))+P('M0 0H360V320H330Q300 120 180 100Q60 120 30 320H0Z','#000','opacity=".25"')+floor('stF');
  s+=door(S,'com',12,146,48,172,1,'Radio','#5a7ab0',HATCH);
  s+=H('vitre',86,24,188,96,R(86,24,188,96,'#39465a',30)+`<g clip-path="${U('st-cap')}">${space(94,32,172,80,24)}${earth(180,148,ok?86:58)}</g>`);
  s+=H('visee',104,132,108,92,R(106,134,104,88,'#1b2430',8,'stroke="#8b98a8" stroke-width="2"')+R(113,141,90,66,f.ordi?U('ecran'):'#0a0d14',4)+(f.ordi?C(158,174,24,'none','stroke="#5fd4ff" stroke-width="2"')+W('M134 174H182M158 150V198','#5fd4ff',1.200)+(ok?C(158,174,10,'none','stroke="#7dff9a" stroke-width="4"'):C(146,184,8,'none','stroke="#ffb347" stroke-width="3"')):T(158,178,'hors ligne',11,'#5b6b7e'))+C(196,214,3,f.ordi?'#7dff9a':'#d3423a'));
  s+=H('fente',222,136,66,72,R(224,138,62,68,'#2b3546',7,'stroke="#8b98a8" stroke-width="2"')+R(238,150,34,34,'#0a0d14',4,'stroke="#ff9a3c" stroke-width="1.500"')+(f.ordi?at(255,167,`<g ${A('ordi','esc-pose')}>${chip()}</g>`):'')+T(255,199,'Guidage',10,'#c9d4db'));
  /* siège */
  s+=H('siege',104,230,112,88,P('M112 318Q106 262 124 242Q160 226 196 242Q214 262 208 318Z',U('orange'),'stroke="#5a240c" stroke-width="2"')+P('M126 316Q122 268 136 254Q160 244 184 254Q198 268 194 316Z','#e8eef4','opacity=".85"')+W('M140 252L156 290M180 252L164 290M160 290V316','#39465a',5)+R(152,284,16,14,U('steel'),3));
  /* levier de départ */
  s+=H(ok?'go-dehors':'levier',230,218,116,100,R(234,262,108,54,'#39465a',8,'stroke="#0a0f1a" stroke-width="2"')+R(242,270,92,14,'#ffc23c',2)+W('M250 284L260 270M270 284L280 270M290 284L300 270M310 284L320 270','#1b2430',5)+at(288,270,`<g ${A('visee','esc-turn',`transform:rotate(${ok?0:-34}deg);--f:-34deg`)}>${W('M0 0V-34','#c9d4db',7)}${C(0,-38,11,ok?'#7dff9a':'#d3423a','stroke="#0006" stroke-width="2"')}</g>`)+T(288,304,ok?'DÉPART':'VERROUILLÉ',12,ok?'#7dff9a':'#ff9a8a','font-weight="600"'));
  return s;
}
/* découpes des baies vitrées */
X.sprite(`<clipPath id="esc-st-baie"><rect x="84" y="42" width="192" height="68" rx="20"/></clipPath><clipPath id="esc-st-coup"><path d="M84 152L109 40H251L276 152Z"/></clipPath><clipPath id="esc-st-cap"><rect x="94" y="32" width="172" height="80" rx="24"/></clipPath>`);

/* ---------- le lieu ---------- */
X.add('station',{
  n:'Station spatiale',d:'Orbite 7 perd de l’altitude : rendez-lui son énergie, joignez la Terre et préparez la capsule. Cinq modules.',
  start:'Orbite 7 est vide et presque sans énergie. L’équipage est parti avec la première capsule.',out:'Sur Terre !',win:'Vous êtes sur Terre !',
  rooms:[['vie','Module de vie','dans le module de vie','Le module de vie. Une tasse flotte près de la table.',vie],['ener','Module énergie','au module énergie','Le module énergie. Le cœur ne donne qu’une faible lueur.',ener],['lab','Laboratoire','au laboratoire','Le laboratoire. Les cultures poussent encore.',lab],['com','Poste radio','au poste radio','Le poste radio. La Terre remplit toute la coupole.',com],['cap','Capsule','dans la capsule','La capsule de secours. Un seul siège.',cap]],
  floors:[['Anneau',['ener','vie','lab']],['Moyeu',['com']],['Amarrage',['cap']]],
  items:{gants:['Gants isolants',gloves()],badge:['Badge du labo',badge()],cell:['Cellule d’énergie',cell()],puce:['Puce de guidage',chip()],cristal:['Cristal radio',gem()]},
  enig:{
    casiers:{t:'logique',title:'Les casiers de l’équipage',who:CREW,tok:i=>crew(i)},
    solaire:{t:'interr',title:'Panneaux solaires'},
    coffre:{t:'code',title:'Armoire à échantillons',c:'#5b6b7e',ink:'#f4f8fb',make:L=>sums([2+ri(4),1+ri(5),2+ri(5)],L),no:'L’armoire clignote en rouge.'},
    antenne:{t:'onde',title:'Se caler sur la Terre'},
    visee:{t:'couple',title:'Aligner la capsule',skin:'visee',cmd:['Propulseur A','Propulseur B','Propulseur C']}
  },
  papers:{releve:S=>['Relevé du laboratoire',`<p>Code de l’armoire à échantillons, à recompter dans les bacs :</p><ol>${S.p.z.coffre.ex.map(e=>`<li>${sumTxt(e,VN)}</li>`).join('')}</ol><p class="sg">un chiffre par ligne</p>`]},
  goals:[
    {k:'duvet',r:'vie',h:'duvet',m:'Sous le duvet, une paire de gants isolants.',n:'bois',s:['Quelqu’un a laissé quelque chose dans son lit.','Soulevez le duvet orange.']},
    {k:'t_gants',r:'vie',if:f=>f.duvet},
    {k:'ener',r:'vie',h:'d-ener',if:f=>f.t_gants,run:S=>lose(S,'gants'),m:'Avec les gants, vous tirez la poignée : la porte s’ouvre.',n:'porte',s:['La porte de l’énergie crache des étincelles : il faut se protéger les mains.','Touchez les gants isolants, puis la porte de gauche.']},
    {k:'solaire',r:'ener',h:'console',if:f=>f.ener,m:'Les panneaux pivotent vers le Soleil, et la station se rallume !',n:'vapeur',d:1200,s:['La console commande les panneaux solaires : toutes les lampes doivent être allumées.']},
    {k:'t_cell',r:'ener',if:f=>f.solaire},
    {k:'casiers',r:'vie',h:'casiers',m:'Les casiers se déverrouillent. Un badge flotte dans l’un d’eux.',n:'clef',s:['Les casiers du module de vie ont été mélangés. Les phrases disent à qui est chacun.']},
    {k:'t_badge',r:'vie',if:f=>f.casiers},
    {k:'lab',r:'vie',h:'d-lab',if:f=>f.t_badge,run:S=>lose(S,'badge'),m:'Le badge est accepté : le laboratoire est ouvert.',n:'porte',s:['Le badge correspond à une porte du module de vie.','Touchez le badge, puis la porte de droite.']},
    {k:'robot',r:'lab',h:'robot',if:f=>f.lab&&f.t_cell,run:S=>{lose(S,'cell');give(S,'puce')},m:'Pico se réveille, vous salue et vous tend une puce de guidage.',n:'carillon',d:1000,s:['Le petit robot du laboratoire a un logement vide sur le ventre.','Touchez la cellule d’énergie, puis le robot.']},
    {k:'coffre',r:'lab',h:'coffre',if:f=>f.lab,m:'L’armoire s’ouvre sur un cristal bleu.',n:'clef',s:S=>['L’écran mural du laboratoire dit comment retrouver le code de l’armoire.',`Dans les bacs, il y a ${S.p.z.coffre.v[0]} plants de tomates, ${S.p.z.coffre.v[1]} de laitues et ${S.p.z.coffre.v[2]} de tournesols.`]},
    {k:'t_cristal',r:'lab',if:f=>f.coffre},
    {k:'com',r:'lab',h:'d-com',if:f=>f.lab&&f.solaire,m:'La porte du poste radio coulisse.',n:'porte',s:['Avec l’énergie revenue, une porte du laboratoire fonctionne.','Touchez la porte de droite du laboratoire.']},
    {k:'cristal',r:'com',h:'logement',if:f=>f.com&&f.t_cristal,run:S=>lose(S,'cristal'),m:'Le cristal s’illumine : l’émetteur est prêt.',n:'clef',s:['L’émetteur du poste radio a perdu sa pièce maîtresse.','Touchez le cristal, puis l’émetteur.']},
    {k:'antenne',r:'com',h:'radio',if:f=>f.cristal,m:'« Orbite 7, ici la Terre. On déverrouille la capsule. Rentrez bien ! »',n:'carillon',d:1000,s:['La Terre émet le signal orange : calez le vôtre dessus.']},
    {k:'cap',r:'com',h:'d-cap',if:f=>f.antenne,m:'Le sas de la capsule s’ouvre dans un souffle.',n:'vapeur',s:['La Terre a déverrouillé une porte.','Touchez la porte de la capsule, à droite.']},
    {k:'ordi',r:'cap',h:'fente',if:f=>f.cap&&f.robot,run:S=>lose(S,'puce'),m:'Le guidage démarre : l’écran de visée s’allume.',n:'clef',s:['L’ordinateur de la capsule attend sa puce.','Touchez la puce de guidage, puis son logement, à droite de l’écran.']},
    {k:'visee',r:'cap',h:'visee',if:f=>f.ordi,m:'Capsule alignée. Le levier de départ est déverrouillé !',n:'fin',d:1200,s:['Amenez le repère orange exactement sur le repère vert, bien droit.']},
    {k:'sortie',r:'cap',h:'go-dehors',if:f=>f.visee,m:'La capsule se détache et plonge vers la Terre.',n:'vapeur',d:1500,s:['Tout est prêt : abaissez le levier de départ.']}
  ],
  spots:{
    hublot:'La Terre, très loin en dessous.',table:'Une tasse et un carnet flottent. Le café aussi.',duvet:{goal:'duvet',done:'Rien d’autre sous le duvet.'},
    casiers:{z:'casiers',say:'Remettez chaque nom à sa place, d’après les phrases.',done:'Les casiers sont ouverts.'},'d-ener':{goal:'ener',use:'gants',no:'La poignée crépite d’électricité. Pas à mains nues !'},'d-lab':{goal:'lab',use:'badge',no:'Le laboratoire demande un badge.'},
    panneaux:(S,f)=>f.solaire?'Les panneaux boivent la lumière.':'Les panneaux solaires tournent le dos au Soleil.',console:{z:'solaire',say:'Allumez toutes les lampes.',done:'Tout est au vert.'},coeur:(S,f)=>f.solaire?'Le cœur bat de nouveau.':'Le cœur de la station s’éteint doucement.',batteries:(S,f)=>f.solaire?'Les batteries se rechargent.':'Trois batteries à plat.',
    cultures:'Tomates en haut, laitues au milieu, tournesols en bas.',releve:{paper:'releve',say:'Un relevé, noté dans votre carnet.'},
    robot:{goal:'robot',use:'cell',no:'Le petit robot Pico, éteint. Il lui manque une cellule d’énergie sur le ventre.',done:'Pico arrose les laitues en sifflotant.'},coffre:{z:'coffre',say:'Une armoire à code.',done:'L’armoire est ouverte.'},'d-com':{goal:'com',if:f=>f.solaire,no:'La porte n’a plus d’énergie.'},
    coupole:'La nuit avance lentement sur l’océan.',logement:{goal:'cristal',use:'cristal',no:'L’émetteur. Un logement vide, en forme de cristal.',done:'Le cristal vibre doucement.'},radio:{z:'antenne',if:f=>f.cristal,no:'La radio reste muette : son émetteur est incomplet.',say:'Superposez la courbe verte à la courbe orange.',done:'La liaison avec la Terre est bonne.'},'d-cap':{goal:'cap',if:f=>f.antenne,no:'La capsule est verrouillée depuis la Terre. Il faudrait la joindre.'},
    vitre:'Droit devant, la maison.',siege:'Le siège est à votre taille. Ou presque.',fente:{goal:'ordi',use:'puce',no:'Le logement de la puce de guidage est vide.',done:'La puce est en place.'},visee:{z:'visee',if:f=>f.ordi,no:'L’écran de visée est hors ligne : il manque la puce de guidage.',say:'Superposez les deux repères.',done:'Alignement parfait.'},levier:'Le levier est verrouillé tant que la capsule n’est pas alignée.','go-dehors':{goal:'sortie'}
  }
});
})();
