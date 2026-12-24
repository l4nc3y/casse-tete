/* Évasion, lieu « Sous-marin » : cinq tableaux à bord du Narval, posé au fond. À charger après evasion.js et evasion-enigmes.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.fils)return;
const {U,R,C,E,P,W,T,H,at,A,floor,door,loot,flame,key,give,lose,mix,ri,sums,sumTxt,clues,zoom}=X;
X.grad({smW:['#3f6468','#14262a'],smM:['#5e5040','#1c1610'],smC:['#7a5238','#2a1a12'],smS:['#23435e','#091420'],smT:['#4c5a66','#141a20'],smF:['#4a565e','#12181c'],mer:['#1f7a98','#04202e'],jour:['#bfe9ff','#5fb0d8']});

/* ---------- outils du lieu ---------- */
const HUB={f:'#26343a',leaf:(y,w,h)=>R(0,y,w,h,U('steel'),12)+R(5,y+6,w-10,h-12,'none',9,'stroke="#5b6b76" stroke-width="2"')+at(w/2,y+h*.45,C(0,0,12,'none','stroke="#b3422e" stroke-width="4"')+W('M-12 0H12M0 -12V12','#b3422e',3))};
const hull=(k,c)=>R(0,0,360,320,U(k))+P('M0 0H360V74Q180 -22 0 74Z','#000','opacity=".32"')+[60,120,240,300].map(x=>W(`M${x} 0V318`,c,5,'opacity=".3"')+[70,110,150,190,230,270].map(y=>C(x,y,1.7,'#dfe8ee','opacity=".45"')).join('')).join('')+W('M0 24H360M0 36H360',c,6,'opacity=".55"')+W('M0 22H360','#fff',1,'opacity=".18"')+floor('smF');
const fish=(x,y,s,c)=>at(x,y,`<g class="esc-bob">${P('M-8 0Q0 -7 8 0Q0 7 -8 0ZM-7 0L-13 -5V5Z',c)}${C(4,-1,1,'#111')}</g>`,s);
const porthole=(x,y,r,up)=>C(x,y,r+7,U('steel'),'stroke="#20282e" stroke-width="2"')+[0,1,2,3,4,5,6,7].map(i=>C((x+(r+3.5)*Math.cos(i*.785)).toFixed(1),(y+(r+3.5)*Math.sin(i*.785)).toFixed(1),1.5,'#46525a')).join('')+C(x,y,r,U(up?'jour':'mer'))
  +(up?W(`M${x-r+4} ${y+6}q${r/4} -6 ${r/2} 0t${r/2} 0t${r/2} 0`,'#fff',2.4,'opacity=".8"'):fish(x-r*.3,y-r*.2,.7*r/26,'#ffb35c')+fish(x+r*.35,y+r*.35,.5*r/26,'#8fe0d0'))+W(`M${x-r*.6} ${y-r*.5}Q${x-r*.3} ${y-r*.8} ${x} ${y-r*.82}`,'#fff',2,'opacity=".5"');
/* sans courant : pénombre rouge de secours */
const dark=f=>f.fils?'':`<g pointer-events="none">${R(0,0,360,420,'#1a0202',0,'opacity=".42"')}<g class="esc-flick">${C(180,44,120,'#ff3a28','opacity=".13"')}${C(180,40,6,'#ff5a44')}</g></g>`;
const RIM=['#d3423a','#3d7cc9','#36a06a'],RN=['le cadran rouge','le cadran bleu','le cadran vert'];
const dial=(i,v,r)=>C(0,0,r,RIM[i])+C(0,0,r*.84,'#f6efdc')+`<g transform="rotate(${-135+v*30})">${W(`M0 ${(r*.16).toFixed(1)}V${(-r*.62).toFixed(1)}`,'#8c1d16',Math.max(1.6,r*.09))}</g>`+C(0,0,r*.12,'#2a1a10');
const VC=[['#d3423a','la rouge'],['#3d7cc9','la bleue'],['#e8b93c','la jaune'],['#36a06a','la verte'],['#e6ecef','la blanche'],['#8f5cc0','la violette']];
const wheel=(c,r)=>C(0,0,r,'none',`stroke="${c}" stroke-width="${(r*.24).toFixed(1)}"`)+W(`M${-r} 0H${r}M0 ${-r}V${r}`,c,r*.17)+C(0,0,r*.2,'#20282e');
const FC=[['#e0483c','rouge'],['#4a90e0','bleu'],['#f0c040','jaune'],['#3fb56f','vert'],['#e8eef2','blanc']],FW=FC.map(x=>['Le '+x[1],'le '+x[1],'du '+x[1]]);
const PRISE={near:(a,b)=>`${a[0]} et ${b[1]} vont dans deux prises voisines.`,far:(a,b)=>`${a[0]} et ${b[1]} ne sont pas voisins.`,left:(a,b)=>`${a[0]} a un numéro plus petit que ${b[1]}.`,end:a=>`${a[0]} va dans la première ou la dernière prise.`,mid:a=>`${a[0]} n’est ni en première, ni en dernière prise.`,at:(a,k)=>`${a[0]} va dans la prise ${k}.`};
const LM=[['le phare','du phare',P('M-4 10L-2 -8H2L4 10Z','#fff')+C(0,-10,3.5,'#ffd36b')],['l’épave','de l’épave',P('M-11 2H11L7 10H-8Z','#c98a52')+W('M-2 2L3 -10M3 -10L8 0','#e9cf9a',2)],['le volcan','du volcan',P('M-11 10L-3 -6H3L11 10Z','#a8584a')+W('M-3 -6L0 -2L3 -6','#ffb347',2.4)]];

/* ---------- tableaux ---------- */
function poste(S){
  const f=S.st.f,v=S.p.z.coffre.v,up=f.ballast;let s=hull('smW','#0e1c20');
  s+=door(S,'mach',12,146,48,172,f.mach,'Machines','#c07a3a',HUB)+door(S,'cab',300,146,48,172,f.cab,'Cabine','#8a5a3a',HUB);
  /* échelle et panneau de sortie */
  s+=H(up?'go-dehors':'echelle',70,14,48,304,E(94,20,25,9,'#20282e')+E(94,19,20,6.5,up?'#dff5ff':U('steel'))+(up?P('M76 20H112L132 318H56Z','#dff5ff','opacity=".2"'):C(94,19,4,'#b3422e'))+W('M80 28V318M108 28V318','#8fa0ad',4.5)+W([54,82,110,138,166,194,222,250,278,304].map(y=>`M80 ${y}H108`).join(''),'#c9d4db',3.6));
  s+=H('jauges',128,56,108,50,R(128,58,108,46,'#20282e',10,'stroke="#8fa0ad" stroke-width="1.500"')+[0,1,2].map(i=>at(148+i*34,81,dial(i,v[i],14.500))).join(''));
  s+=H('hublot',240,60,54,62,porthole(266,90,20,up));
  /* bouteille d'air et contact */
  s+=H('prise-air',122,116,34,76,R(126,120,26,70,'#1a2227',6,'stroke="#8fa0ad" stroke-width="1.500"')+(f.air?`<g ${A('air','esc-pose')}></g>`+at(139,156,bottle(),1.5):W('M139 126V136M131 182H147','#8fa0ad',3)+T(139,162,'AIR',9,'#9fb0ba','font-weight="600"')));
  s+=H('serrure',198,140,34,44,R(200,142,30,38,'#1a2227',6,'stroke="#8fa0ad" stroke-width="1.500"')+(f.contact?`<g transform="translate(215 163) rotate(90) scale(.8)">${key('#f0c550')}</g>`:C(215,157,4.500,'#05080a','stroke="#d9a441" stroke-width="1.500"')+P('M213 158H217L218.500 170H211.500Z','#05080a')));
  /* pupitre des ballasts */
  s+=H('pupitre',122,194,114,124,P('M126 232H232L236 318H122Z',U('smT'),'stroke="#0c1216" stroke-width="2"')+P('M130 198H228L234 234H124Z','#26343a','stroke="#8fa0ad" stroke-width="1.500"')+(up?S.p.z.ballast.t:S.v.q.ballast.a).map((n,i)=>R(141+i*30,204,18,24,'#0a1418',3)+R(143+i*30,226-n*3.4,14,n*3.4+1,up?'#7dff9a':'#4fb5d8',2)).join('')+[146,179,212].map((x,i)=>W(`M${x} 262L${x+(i-1)*5} 246`,'#c9d4db',4)+C(x+(i-1)*5,244,5,RIM[i])).join('')+[140,160,180,200,220].map((x,i)=>C(x,284,4,f.contact?['#7dff9a','#ffd36b'][i&1]:'#3a464e')).join(''));
  /* casier */
  s+=H('casier',244,186,46,132,R(246,188,42,130,'#5d6f5a',3,'stroke="#1c261c" stroke-width="2"')+R(250,193,34,120,'#0c120e',2)+(f.casier?at(272,226,W('M-14 0Q0 10 12 -2','#7a8a78',3)):'')+at(250,0,`<g ${A('casier','esc-leaf',`transform:scaleX(${f.casier?.2:1})`)}>${R(0,193,34,120,'#71866c',2)}${W('M7 206H27M7 212H27M7 218H27','#3c4a3a',2)}${R(26,250,4,14,U('steel'),1.500)}</g>`))+loot(S,'maniv',270,276,.9);
  return s+dark(f);
}
const bottle=()=>R(-7,-9,14,25,'#e0a62e',6)+R(-3,-15,6,7,U('steel'),1.5)+W('M-6 -14H6','#c9d4db',2.4)+R(-7,0,14,5,'#fff',0,'opacity=".7"');
const crank=()=>W('M-13 10H-2V-10H12','#c9d4db',4.4)+R(9,-14,8,8,'#b3422e',2)+C(-13,10,4.500,U('laiton'));
const card=c=>R(-11,-15,22,30,'#e8eef2',4,'stroke="#5b6b76" stroke-width="1"')+R(-11,-15,22,8,c,3)+C(0,1,5,'#8fa0ad')+W('M-6 10H6','#8fa0ad',2);

function mach(S){
  const f=S.st.f,on=f.fils;let s=hull('smM','#120d08');
  s+=W('M66 70V130H210M210 70V104H296','#a06a3a',9)+W('M66 68V128','#e8b98a',2,'opacity=".5"');
  s+=door(S,'sas',12,146,48,172,f.sas,'Sas','#2f6d88',HUB)+door(S,'poste',300,146,48,172,1,'Poste','#3f6468',HUB);
  s+=H('schema',142,72,56,58,`<g transform="rotate(-3 170 101)">${R(146,76,48,50,U('pap'),2)}${W('M152 86H164V96H188M152 104H176V92M152 114H188','#3d5a6b',1.8)}${[86,104,114].map((y,i)=>C(152,y,2.600,FC[i][0])).join('')}</g>`);
  /* moteurs */
  s+=H('moteur',70,176,138,142,R(72,214,134,104,U('smT'),8,'stroke="#0c1014" stroke-width="2"')+[0,1,2,3].map(i=>R(80+i*31,190,24,40,U('cuivre'),5,'stroke="#4a2210" stroke-width="1.500"')+R(84+i*31,182,16,10,U('steel'),2)).join('')+at(112,272,`<g ${on?'class="esc-spin"':''}>${C(0,0,28,'#20282e','stroke="#8fa0ad" stroke-width="4"')}${W('M-26 0H26M0 -26V26M-18 -18L18 18M-18 18L18 -18','#8fa0ad',3)}</g>`)+at(170,272,`<g ${on?'class="esc-spin esc-rev"':''}>${C(0,0,19,'#20282e','stroke="#d9a441" stroke-width="4"')}${W('M-17 0H17M0 -17V17','#d9a441',3)}</g>`)+W('M112 244H170M112 300H170','#0c1014',3)+(on?`<g class="esc-steam">${W('M92 178q7 -9 0 -18M154 178q7 -9 0 -18','#fff',5,'opacity=".35"')}</g>`:''));
  /* tableau électrique */
  s+=H('tableau',214,112,78,96,R(218,116,70,88,'#3a4752',5,'stroke="#0c1014" stroke-width="2.500"')+R(224,122,58,58,'#11181e',3)+[0,1,2,3].map(i=>on?W(`M230 ${130+i*14}C250 ${130+i*14} 256 ${130+((i*2+1)%4)*14} 276 ${130+((i*2+1)%4)*14}`,FC[i][0],3):W(`M230 ${130+i*14}q9 2 11 9`,FC[i][0],3)).join('')+C(238,192,4.500,on?'#7dff9a':'#7a2a20')+P('M262 184L254 194H261L257 202L268 191H261L265 184Z','#ffd36b'));
  /* boîte à outils */
  s+=H('outils',216,264,74,54,R(222,284,62,32,'#b3422e',3,'stroke="#4a140c" stroke-width="2"')+(f.outils?R(226,278,54,10,'#1a0a08',2)+at(0,0,`<g ${A('outils','esc-in')}>${P('M222 284L230 266H288L284 284Z','#8c2f20')}</g>`):R(220,274,66,12,'#cf5540',3)+W('M242 274V266H264V274','#e6ecef',3.500)+R(249,280,8,8,U('laiton'),1.500)))+loot(S,'cle',253,276,.9);
  return s+dark(f);
}
function cab(S){
  const f=S.st.f;let s=R(0,0,360,320,U('smC'))+P('M0 0H360V60Q180 -14 0 60Z','#1a0f08','opacity=".6"')+[0,1,2,3,4,5,6,7].map(i=>R(4+i*45,196,37,118,'none',3,'stroke="#a8754c" stroke-opacity=".35" stroke-width="1.500"')).join('')+R(0,188,360,6,U('wood'))+floor('fW')+E(170,374,130,26,'#1f4a5c','opacity=".85"')+E(170,374,117,21,'none','stroke="#e0b25a" stroke-width="1.500" opacity=".6"');
  s+=door(S,'poste',12,146,48,172,1,'Poste','#3f6468',HUB)+door(S,'son',300,146,48,172,f.son,'Sonar','#2a5a80',HUB);
  s+=H('hublot',76,64,66,70,porthole(109,98,25,f.ballast));
  /* couchette */
  s+=H('lit',68,212,112,106,R(70,248,106,34,U('wood'),4)+R(70,282,8,36,'#4a2a14')+R(168,282,8,36,'#4a2a14')+R(72,232,102,20,'#e9e2d0',6)+P('M96 234H174V262Q134 268 96 260Z','#2f5a78')+W('M96 244H174','#e0b25a',2)+E(84,232,12,7,'#fff'));
  /* note et cadre */
  s+=H('note',152,96,38,46,`<g transform="rotate(4 171 119)">${R(155,99,32,40,U('pap'),1.500)}${[0,1,2].map(i=>C(163,109+i*10,3,RIM[i])+W(`M170 ${109+i*10}H182`,'#7a6a4a',1.600)).join('')}${C(171,100,2.600,'#cf4636')}</g>`);
  s+=H('cadre',204,70,82,58,R(204,72,78,54,U('laiton'),3)+R(209,77,68,44,U('mer'))+P('M216 102Q236 84 262 98L274 90Q270 100 274 110L262 104Q236 116 216 102Z','#dfe8ee')+W('M216 102L206 98','#f6efdc',2.500)+C(228,99,1.700,'#111'));
  /* bureau, journal, coffre */
  s+=R(186,226,104,8,U('wood'),2)+R(190,234,8,84,'#4a2a14')+R(280,234,8,84,'#4a2a14')+at(276,226,R(-3,-20,6,20,U('laiton'))+P('M-12 -20H12L7 -34H-7Z','#36915c')+C(0,-12,26,U('glow')));
  s+=H('journal',194,200,54,30,P('M200 226L206 208H238L244 226Z','#7a2f24')+P('M204 223L209 210H236L240 223Z',U('pap'))+W('M222 210V223M211 214H219M210 218H219M226 214H234M226 218H236','#7a6a4a',1.200));
  s+=H('coffre',204,240,72,76,R(206,242,68,72,'#39444c',4,'stroke="#10161a" stroke-width="2.500"')+R(212,248,56,60,'#0a0e11',2)+at(212,0,`<g ${A('coffre','esc-leaf',`transform:scaleX(${f.coffre?.2:1})`)}>${R(0,248,56,60,U('steel'),2)}${C(28,272,11,'#39444c','stroke="#dfe8ee" stroke-width="2"')}${W('M28 262V272L35 277','#dfe8ee',2.400)}${[0,1,2].map(i=>R(12+i*12,290,9,10,'#f6efdc',1)).join('')}</g>`))+loot(S,'cledem',242,280,.9);
  return s+dark(f);
}
function son(S){
  const f=S.st.f;let s=hull('smS','#050c14');
  s+=door(S,'cab',12,146,48,172,1,'Cabine','#8a5a3a',HUB);
  s+=H('radio',68,64,74,60,R(70,68,70,52,'#26343a',5,'stroke="#8fa0ad" stroke-width="1.500"')+R(77,75,32,20,'#ffcf70',2,'opacity=".8"')+W('M80 90L98 80','#7a2416',1.600)+C(122,85,8,'#0e161a','stroke="#c9d4db" stroke-width="2"')+[78,90,102,114,126].map(x=>C(x,108,3.200,'#c9d4db')).join(''));
  /* sonar */
  s+=H('sonar',66,138,112,180,P('M70 234H174L178 318H66Z',U('smT'),'stroke="#05090c" stroke-width="2"')+R(70,146,104,90,'#1a2830',10,'stroke="#8fa0ad" stroke-width="2"')+C(122,190,38,'#04140f','stroke="#5f7d70" stroke-width="3"')+[13,25].map(r=>C(122,190,r,'none','stroke="#3fae7c" stroke-width="1" opacity=".6"')).join('')+W('M84 190H160M122 152V228','#3fae7c',1,'opacity=".6"')+at(122,190,`<g class="esc-spin">${P('M0 0L36 -8A37 37 0 0 1 36 8Z','#7dffb0','opacity=".35"')}${W('M0 0H36','#7dffb0',2)}</g>`)+(f.sonar?[[108,174],[140,184],[126,210]].map(([x,y])=>C(x,y,3.400,'#7dffb0','class="esc-twin"')).join(''):'')+[86,104,122,140,158].map((x,i)=>C(x,254,4,RIM[i%3])).join('')+R(84,272,76,16,'#0e161a',3));
  /* table à cartes */
  s+=H('table',188,218,164,70,P('M196 228H344L352 268H188Z','#7a5a34')+P('M204 232H338L343 262H197Z','#dbe9e2')+P('M214 236Q240 246 232 260H200L206 236ZM300 234Q312 250 340 244L337 234Z','#9cc28a')+W('M240 233L236 262M270 233V262M300 233L304 262M200 247H341','#5c7f96',1,'opacity=".6"')+W('M262 258L276 240L286 258','#b3422e',2.200)+(f.carte?at(290,250,W('M-5 -5L5 5M5 -5L-5 5','#d3261c',3)):''));
  s+=R(194,268,152,12,U('wood'),2)+R(200,280,8,38,'#4a2a14')+R(332,280,8,38,'#4a2a14');
  s+=H('tiroir',232,268,76,48,f.carte?at(0,0,`<g ${A('carte','esc-tir')}>${P('M236 280H304L308 300H232Z','#1a0c06')}${R(232,300,76,12,U('wood'),2)}</g>`):R(238,280,64,18,'#6d4021',2,'stroke="#2a1508" stroke-width="1.500"')+C(270,289,3,U('laiton')))+loot(S,'badge',270,288,.85);
  s+=H('affiche',206,66,130,128,R(212,72,118,116,'#e8dcc2',3,'stroke="#7a5a34" stroke-width="4"')+P('M222 150Q256 116 300 134L318 122Q314 136 320 148L300 142Q262 166 222 150Z','#4a6a7a')+P('M250 128L256 112H270L272 126Z','#4a6a7a')+C(240,144,3,'#ffd36b')+C(252,142,3,'#ffd36b')+T(271,178,'LE NARVAL',13,'#4a3414','font-weight="600"')+T(271,92,'1957',12,'#8c2b34'));
  return s+dark(f);
}
function sas(S){
  const f=S.st.f,d=S.p.z.vannes;let s=hull('smT','#0a0f13');
  s+=door(S,'mach',300,146,48,172,1,'Machines','#c07a3a',HUB);
  s+=H('tubes',10,64,86,160,[0,1].map(i=>C(53,104+i*78,33,U('steel'),'stroke="#10161a" stroke-width="3"')+C(53,104+i*78,24,'#26343a')+C(53,104+i*78,17,U('laiton'),'stroke="#5a3508" stroke-width="2"')+T(53,110+i*78,i+1,16,'#3a2208','font-weight="600"')).join(''));
  /* scaphandre */
  s+=H('scaphandre',104,120,70,198,P('M116 196Q108 250 118 312H134L138 256L142 312H160Q168 250 160 196Z','#b08a4a','stroke="#4a3414" stroke-width="2"')+W('M116 202Q104 230 110 256M160 202Q172 230 166 256','#b08a4a',11)+C(138,160,29,U('laiton'),'stroke="#5a3508" stroke-width="2.500"')+C(138,160,17,'#0d2b38','stroke="#5a3508" stroke-width="3"')+W('M126 160H150M138 148V172','#d9a441',2)+R(112,186,52,12,U('laiton'),5)+C(132,152,4,'#fff','opacity=".5"'));
  /* vannes */
  s+=H('vannes',182,66,110,136,R(184,70,106,128,'#1c262c',8,'stroke="#8fa0ad" stroke-width="1.500"')+W('M200 74V194M237 74V194M274 74V194','#5a6b76',6)+d.p.map((_,i)=>at(200+(i%3)*37,106+(i/3|0)*52,wheel(VC[i][0],13))).join(''));
  /* râtelier d'air */
  s+=H('ratelier',186,222,104,96,R(188,226,100,90,'#0e1519',5,'stroke="#8fa0ad" stroke-width="2"')+[208,238,268].map((x,i)=>i===1&&f.t_bout?'':at(x,278,bottle(),1.700)).join('')+(f.vannes?'':W([198,214,230,246,262,278].map(x=>`M${x} 230V312`).join('')+'M192 250H284M192 292H284','#c9d4db',3))+(f.vannes?at(238,0,`<g ${A('vannes','esc-in')}></g>`):''))+loot(S,'bout',238,272,1.05);
  return s+dark(f);
}

/* ---------- le lieu ---------- */
const orderTxt=l=>`<ol>${l.map(i=>`<li>${VC[i][1]}</li>`).join('')}</ol>`;
X.add('sousmarin',{
  n:'Sous-marin',d:'À bord du Narval, posé au fond de l’eau : rétablissez le courant, trouvez votre position et remontez. Cinq pièces.',
  start:'Le Narval est posé au fond, sans courant. L’équipage a évacué. Pas vous.',out:'À l’air libre !',win:'Vous avez refait surface !',
  rooms:[['poste','Poste de pilotage','au poste de pilotage','Le poste de pilotage. L’échelle mène au panneau de sortie.',poste],['mach','Salle des machines','dans la salle des machines','La salle des machines sent l’huile chaude.',mach],['cab','Cabine du capitaine','dans la cabine du capitaine','La cabine du capitaine, rangée au millimètre.',cab],['son','Local sonar','au local sonar','Le local sonar. Une carte est étalée sur la table.',son],['sas','Sas des torpilles','dans le sas','Le sas. Un vieux scaphandre monte la garde.',sas]],
  floors:[['Avant',['son','cab']],['Centre',['poste']],['Arrière',['mach','sas']]],
  items:{maniv:['Manivelle',crank()],cle:['Clé de la cabine',key('#e0854a')],cledem:['Clé de contact',key('#f0c550')],badge:['Carte du sas',card('#2f7fb5')],bout:['Bouteille d’air',bottle()]},
  enig:{
    fils:{t:'fils',title:'Tableau électrique',col:FC},
    coffre:{t:'code',title:'Coffre du capitaine',c:'#46535c',ink:'#dfe8ee',make:L=>sums([1+ri(7),1+ri(7),2+ri(7)],L),no:'Le coffre reste fermé.'},
    sonar:{t:'onde',title:'Accorder le sonar'},
    carte:{t:'carte',title:'Où est le Narval ?',lm:LM,ok:'Pointer',no:'La position ne correspond pas aux échos.'},
    vannes:{t:'ordre',title:'Purge du sas',n:L=>[4,5,5,6][L],nm:i=>VC[i][1],btn:i=>wheel(VC[i][0],30),no:'La vapeur siffle : toutes les vannes se referment.'},
    ballast:{t:'couple',title:'Ballasts : viser le trait rouge',skin:'cuves',cmd:['Vanne avant','Vanne centrale','Vanne arrière']}
  },
  gen(L,z){const p=[];z.fils.m.forEach((b,i)=>{p[b]=i});return{cf:L<2?[]:clues(p,FW,L,PRISE)}},
  papers:{
    schema:S=>['Schéma du tableau',S.p.L<2?`<ul>${S.p.z.fils.m.map((b,i)=>`<li>Câble ${FC[i][1]} : prise ${b+1}</li>`).join('')}</ul>`:`<p>L’huile a effacé le dessin. Il reste les remarques du mécanicien :</p><ul>${S.p.cf.map(t=>`<li>${t}</li>`).join('')}</ul>`],
    note:S=>['Pense-bête du capitaine',`<p>Coffre, un chiffre par ligne, à lire sur les cadrans du poste :</p><ol>${S.p.z.coffre.ex.map(e=>`<li>${sumTxt(e,RN)}</li>`).join('')}</ol>`],
    journal:S=>['Journal de bord',S.p.L<2?`<p>Pour libérer les bouteilles d’air du sas, ouvrir les vannes dans cet ordre :</p>${orderTxt(S.p.z.vannes.p)}`:`<p>Hier, en plongée, j’ai fermé les vannes du sas dans cet ordre :</p>${orderTxt(S.p.z.vannes.p.slice().reverse())}<p>Pour libérer les bouteilles d’air, il faudra les rouvrir <b>de la dernière à la première</b>.</p>`],
    echos:S=>['Relevé du sonar',`<p>Le Narval se trouve ${X.PZ.carte.clue(S.p.z.carte,{lm:LM})}.</p>`]
  },
  zooms:{jauges:S=>zoom('Cadrans du poste',[0,1,2].map(i=>{const v=S.p.z.coffre.v[i],x=70+i*110;return at(x,190,dial(i,v,48)+[0,1,2,3,4,5,6,7,8,9].map(k=>{const a=(-135+k*30)*Math.PI/180;return T((31*Math.sin(a)).toFixed(1),(4-31*Math.cos(a)).toFixed(1),k,10,'#4a3414','font-weight="600"')}).join(''))+T(x,266,['Rouge','Bleu','Vert'][i],14,'#f3dfb4')}).join('')+T(180,320,'Profondeur, pression, cap',13,'#b9a98a'))},
  goals:[
    {k:'casier',r:'poste',h:'casier',m:'Le casier s’ouvre en grinçant.',n:'porte',s:['Un meuble du poste n’est pas fermé à clé.','Ouvrez le casier vert, à droite.']},
    {k:'t_maniv',r:'poste',if:f=>f.casier},
    {k:'mach',r:'poste',h:'d-mach',if:f=>f.t_maniv,run:S=>lose(S,'maniv'),m:'La manivelle mord, et la porte étanche s’ouvre.',n:'porte',s:['Sans courant, les portes étanches s’ouvrent à la main.','Touchez la manivelle, puis la porte des machines, à gauche.']},
    {k:'outils',r:'mach',h:'outils',if:f=>f.mach,m:'Sous les clés plates, une clé de cabine.',n:'bois',s:['Une boîte traîne sur le sol des machines.','Ouvrez la boîte à outils rouge.']},
    {k:'t_cle',r:'mach',if:f=>f.outils},
    {k:'fils',r:'mach',h:'tableau',if:f=>f.mach,m:'Les moteurs démarrent, la lumière revient !',n:'vapeur',d:1200,s:S=>['Des câbles pendent du tableau électrique. Le schéma affiché à côté dit où va chacun.',...(S.p.L<2?[]:['Partez de la remarque la plus précise, puis placez les autres câbles autour.'])]},
    {k:'cab',r:'poste',h:'d-cab',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'La serrure de la cabine cède.',n:'porte',s:['La clé trouvée dans la boîte à outils ouvre une cabine.','Touchez la clé, puis la porte de droite du poste.']},
    {k:'coffre',r:'cab',h:'coffre',if:f=>f.cab,m:'Le coffre s’ouvre sur une clé dorée.',n:'clef',s:S=>['La note épinglée au mur dit où lire les chiffres du coffre.',`Au poste, le cadran rouge marque ${S.p.z.coffre.v[0]}, le bleu ${S.p.z.coffre.v[1]} et le vert ${S.p.z.coffre.v[2]}.`]},
    {k:'t_cledem',r:'cab',if:f=>f.coffre},
    {k:'son',r:'cab',h:'d-son',if:f=>f.fils&&f.cab,m:'La porte électrique glisse sur le côté.',n:'porte',s:['Une porte électrique attendait le courant.','Touchez la porte du sonar, au fond de la cabine.']},
    {k:'sonar',r:'son',h:'sonar',if:f=>f.son,run:S=>X.look('echos'),m:'Trois échos nets ! Le relevé est noté dans votre carnet.',n:'carillon',s:['Le sonar grésille : il faut l’accorder sur le signal orange.']},
    {k:'carte',r:'son',h:'table',if:f=>f.sonar,m:'Position trouvée : un tiroir s’ouvre sous la table.',n:'bois',s:['Le relevé du sonar, dans votre carnet, situe le Narval par rapport aux repères de la carte.']},
    {k:'t_badge',r:'son',if:f=>f.carte},
    {k:'sas',r:'mach',h:'d-sas',if:f=>f.t_badge,run:S=>lose(S,'badge'),m:'Le lecteur bipe : le sas est ouvert.',n:'porte',s:['La carte trouvée ouvre une porte de la salle des machines.','Touchez la carte du sas, puis la porte de gauche des machines.']},
    {k:'vannes',r:'sas',h:'vannes',if:f=>f.sas,m:'La grille du râtelier se lève.',n:'vapeur',s:S=>['Les vannes du sas s’ouvrent dans un ordre précis. Le capitaine l’a écrit dans son journal.',...(S.p.L<2?[]:['Le journal donne l’ordre de fermeture : il faut le lire de bas en haut.'])]},
    {k:'t_bout',r:'sas',if:f=>f.vannes},
    {k:'air',r:'poste',h:'prise-air',if:f=>f.t_bout,run:S=>lose(S,'bout'),m:'La bouteille s’enclenche : l’air arrive aux ballasts.',n:'vapeur',s:['Pour remonter, il faut chasser l’eau des ballasts avec de l’air.','Au poste, touchez la bouteille, puis l’emplacement marqué AIR.']},
    {k:'contact',r:'poste',h:'serrure',if:f=>f.t_cledem&&f.fils,run:S=>lose(S,'cledem'),m:'Contact ! Le pupitre s’allume.',n:'clef',s:['Le pupitre du poste a besoin de sa clé.','Touchez la clé de contact, puis la serrure au-dessus du pupitre.']},
    {k:'ballast',r:'poste',h:'pupitre',if:f=>f.air&&f.contact,m:'Le Narval s’arrache au fond et remonte ! La lumière du jour entre.',n:'vapeur',d:1600,s:['L’air et le contact sont là : réglez les trois ballasts sur les traits rouges.']},
    {k:'sortie',r:'poste',h:'go-dehors',if:f=>f.ballast,m:'Vous ouvrez le panneau : du ciel, du vent, une mouette.',n:'carillon',d:1500,s:['Le Narval est à la surface. Grimpez à l’échelle !']}
  ],
  spots:{
    casier:{goal:'casier',done:'Le casier est ouvert.'},echelle:'Le panneau de sortie est bloqué par la pression de l’eau. Il faut d’abord remonter.','go-dehors':{goal:'sortie'},
    jauges:{z:'jauges',say:'Trois cadrans : rouge, bleu et vert.'},hublot:(S,f)=>f.ballast?'La surface ! Des vagues, et du soleil.':'Un poisson vous regarde avec pitié.',
    'd-mach':{goal:'mach',use:'maniv',no:'La porte étanche est bloquée. Il y a un carré pour y engager une manivelle.'},'d-cab':{goal:'cab',use:'cle',no:'La cabine du capitaine, fermée à clé.'},
    'd-son':{goal:'son',if:f=>f.fils,no:'Une porte électrique. Sans courant, elle ne bougera pas.'},'d-sas':{goal:'sas',use:'badge',no:'Un lecteur de carte garde le sas.'},
    'prise-air':{goal:'air',use:'bout',no:'Un emplacement vide, marqué AIR.',done:'La bouteille est en place.'},
    serrure:(S,f,u)=>{if(f.contact)return'Le contact est mis.';if(u==='cledem'){if(f.fils)X.go('contact');else return'La clé tourne, mais rien ne s’allume : il n’y a pas de courant.'}else return u?'Cela n’entre pas dans la serrure.':'Une serrure de contact, sans sa clé.'},
    pupitre:{z:'ballast',if:f=>f.air&&f.contact,no:'Le pupitre des ballasts est éteint : il lui faut de l’air comprimé et sa clé de contact.',say:'Amenez les trois niveaux sur les traits rouges.',done:'Le pupitre indique : surface.'},
    schema:{paper:'schema',say:'Un schéma électrique, noté dans votre carnet.'},moteur:(S,f)=>f.fils?'Les moteurs tournent rond.':'Des moteurs électriques, à l’arrêt.',
    tableau:{z:'fils',say:'Touchez un câble, puis sa prise.',done:'Tout est branché.'},outils:{goal:'outils',done:'Il ne reste que des clés plates.'},
    lit:'Le lit est fait au carré. Rien sous le matelas.',cadre:'« Le Narval », peint par le capitaine. Il aurait dû s’en tenir à la navigation.',note:{paper:'note',say:'Un pense-bête, noté dans votre carnet.'},journal:{paper:'journal',say:'La dernière page du journal, notée dans votre carnet.'},
    coffre:{z:'coffre',say:'Un coffre à molettes.',done:'Le coffre est ouvert.'},radio:'La radio ne capte que le chant d’une baleine.',affiche:'Le plan du Narval, lancé en 1957.',
    sonar:{z:'sonar',if:f=>f.fils,no:'L’écran est noir.',say:'Superposez la courbe verte à la courbe orange.',done:'Trois échos clignotent : le phare, l’épave et le volcan.'},
    table:{z:'carte',if:f=>f.sonar,no:'Une carte des fonds. Sans relevé du sonar, impossible d’y trouver votre position.',say:S=>'Le relevé du sonar est dans votre carnet. Touchez une case.',done:'Le Narval est marqué d’une croix rouge.'},tiroir:(S,f)=>f.carte?'Le tiroir est ouvert.':'Un tiroir relié à la table à cartes par un mécanisme.',
    tubes:'Deux tubes lance-torpilles, vides depuis longtemps.',scaphandre:'Un scaphandre de cuivre. Il y a un petit crabe dedans.',vannes:{z:'vannes',say:'Ouvrez les vannes dans le bon ordre.',done:'Les vannes sont ouvertes.'},ratelier:(S,f)=>f.vannes?'Des bouteilles d’air. Une seule est pleine.':'Une grille retient les bouteilles d’air. Elle est commandée par les vannes.'
  }
});
})();
