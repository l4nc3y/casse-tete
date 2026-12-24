/* Évasion, lieu « Laboratoire secret » : cinq salles souterraines. À charger après evasion.js, evasion-enigmes.js et evasion-enigmes2.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.master)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,give,lose}=X;
X.grad({laD:['#dfe9ec','#8fa3aa'],laC:['#cfe0d6','#7d978c'],laS:['#26314a','#0b101c'],laG:['#d4eef8','#6fa4c0'],laP:['#3a2a5c','#120c22'],laF:['#8d9aa0','#333c41'],laN:['#3a455c','#10151f'],glace:['#eefaff','#8cc8e4'],vertL:['#b6ff9a','#2f9a4a'],portail:['#e8c8ff','#6a3ad0'],parc:['#a8dcff','#e8f6c8']});

/* ---------- outils du lieu ---------- */
const SAS=c=>({f:'#2b3546',leaf:(y,w,h)=>R(0,y,w,h,U('steel'),3)+R(0,y+h*.42,w,16,c||'#ffc23c')+W(`M4 ${y+h*.42+16}l10 -16M18 ${y+h*.42+16}l10 -16M32 ${y+h*.42+16}l10 -16`,'#1b2430',4)+R(9,y+16,w-18,40,'#1b2a3a',4)+W(`M13 ${y+48}l14 -26`,'#fff',2,'opacity=".4"')});
const salle=(k,fl,c='#4a5a64')=>R(0,0,360,320,U(k))+R(0,0,360,18,'#2b3546')+[0,1,2].map(i=>R(38+i*108,8,68,8,'#f4fbff',4)).join('')+W('M0 104H360M0 212H360M90 18V318M180 18V318M270 18V318',c,1.500,'opacity=".28"')+R(0,296,360,22,c,0,'opacity=".35"')+floor(fl);
const LIQ=[['#e0483c','rouge'],['#3f8fe0','bleu'],['#f0c030','jaune'],['#3fb56f','vert'],['#a868e0','violet'],['#ff8a3c','orange']];
const fiole=(c,s=1)=>at(0,0,P('M-6 -26H6V-8L18 18Q20 26 12 26H-12Q-20 26 -18 18L-6 -8Z','#e6f6fb','opacity=".4"')+P('M-10 2H10L17 18Q19 25 12 25H-12Q-19 25 -17 18Z',c)+C(-4,14,2.500,'#fff','opacity=".6"')+C(5,9,1.800,'#fff','opacity=".6"')+P('M-6 -26H6V-8L18 18Q20 26 12 26H-12Q-20 26 -18 18L-6 -8Z','none','stroke="#e6f6fb" stroke-width="2"')+R(-9,-30,18,5,'#e6f6fb',2),s);
const pass=c=>R(-12,-15,24,30,'#f4f8fb',4,'stroke="#5b6b7e" stroke-width="1.200"')+R(-12,-15,24,9,c,3)+C(0,1,4.500,'#8b98a8')+W('M-7 10H7','#8b98a8',2);
const disk=()=>R(-14,-14,28,28,'#2f4a8a',3,'stroke="#0f1a38" stroke-width="1.500"')+R(-8,-14,16,10,U('steel'),1)+R(2,-12,4,6,'#2f4a8a')+R(-9,1,18,13,'#f4f8fb',1)+W('M-6 5H6M-6 9H3','#8b98a8',1.600);
const core=()=>P('M0 -17L15 -8V8L0 17L-15 8V-8Z','#3a2a5c','stroke="#c9a0ff" stroke-width="2"')+C(0,0,8,U('portail'))+C(0,0,4,'#fff')+W('M0 -17V-8M0 17V8M-15 -8L-7 -4M15 8L7 4M-15 8L-7 4M15 -8L7 -4','#c9a0ff',1.500);

/* ---------- salles ---------- */
function dec(S){
  const f=S.st.f;let s=salle('laD','laF');
  s+=H('ascenseur',10,110,84,208,R(12,112,80,206,'#2b3546',4)+R(18,120,68,198,U('steel'))+W('M52 120V318','#4a5a64',3)+R(28,96,48,14,'#1b1014',3)+T(52,107,'ARRÊT',9.500,'#ff5a4a','font-weight="600"')+W('M24 210L80 150M24 270L80 210','#ffc23c',7,'opacity=".8"'));
  s+=H('alarme',160,30,42,40,R(168,36,26,8,'#4a5a64',2)+P('M170 44H192L188 62Q181 68 174 62Z','#d3261c')+C(181,52,34,U('glow'),'class="esc-flick"'));
  /* vestiaire */
  s+=H('blouse',104,104,84,142,W('M106 112H186','#8b98a8',5)+`<g ${A('blouse','esc-shake')}>${P('M126 118Q144 110 162 118L176 146L166 152L162 238H126L122 152L112 146Z','#fdfefe','stroke="#a8b8c0" stroke-width="2"')}${W('M144 118V236M144 118L136 134M144 118L152 134','#a8b8c0',2)}${R(150,150,12,14,'#eef4f6',1,'stroke="#a8b8c0" stroke-width="1.500"')}</g>`+W('M144 104V116','#8b98a8',3));
  if(f.blouse)s+=R(152,132,8,6,'#5b6b7e',1);
  s+=loot(S,'badge',156,146,.9);
  s+=H('douche',206,72,82,246,W('M248 72V92','#8b98a8',6)+P('M228 92H268L274 102H222Z',U('steel'))+R(210,104,74,212,'#bfe6f2',6,'opacity=".35" stroke="#8b98a8" stroke-width="2.500"')+W('M232 108V130M248 108V134M264 108V130','#6fb8d8',2,'stroke-dasharray="4 6"')+R(216,304,62,12,'#5b6b7e',2));
  s+=H('affiche',206,30,84,36,R(208,32,80,32,'#ffc23c',4)+T(248,46,'NIVEAU −7',10,'#1b2430','font-weight="600"')+T(248,58,'accès interdit',9.500,'#1b2430'));
  return s+door(S,'chi',300,146,48,172,f.chi,'Chimie','#a8c8b8',SAS('#4fc27a'));
}
function chi(S){
  const f=S.st.f;let s=salle('laC','laF');
  s+=door(S,'dec',12,146,48,172,1,'Sas','#dfe9ec',SAS())+door(S,'ser',300,146,48,172,f.ser,'Serveurs','#26314a',SAS('#4f9bd6'));
  if(!f.ser)s+=`<g pointer-events="none">${P('M296 218Q310 208 322 216T350 212L352 246Q336 254 322 246T296 250Z','#8a4a24','opacity=".92"')}${C(312,230,3,'#5a2a10')}${C(334,226,4,'#5a2a10')}${C(326,240,2.500,'#5a2a10')}</g>`;
  /* étagères */
  s+=H('flacons',72,36,130,82,R(74,72,126,5,'#5b6b7e',1)+R(74,112,126,5,'#5b6b7e',1)+LIQ.map(([c],i)=>at(88+i*20,56,fiole(c,.5))).join('')+[0,1,2,3,4].map(i=>R(82+i*24,88,14,24,LIQ[(i*2)%6][0],3,'opacity=".75"')+R(85+i*24,83,8,6,'#f4f8fb',1)).join(''));
  s+=H('tableau',212,36,82,66,R(214,38,78,62,'#1f4a3a',3,'stroke="#c9b48a" stroke-width="3"')+W('M224 54q8 -8 14 0t14 0M224 70H258M224 84L240 76L256 86','#e8f4ec',1.800)+C(274,60,8,'none','stroke="#e8f4ec" stroke-width="1.600"')+C(274,82,5,'none','stroke="#e8f4ec" stroke-width="1.600"')+W('M274 68V77','#e8f4ec',1.600));
  /* paillasse et synthétiseur */
  s+=R(70,232,224,10,'#f4f8fb',2,'stroke="#8b98a8" stroke-width="1.500"')+R(74,242,216,76,'#5b6b7e')+[0,1,2].map(i=>R(82+i*70,252,60,58,'#6d7d8c',3)+R(104+i*70,260,16,4,'#c9d4db',2)).join('');
  s+=H('synthese',116,128,116,104,R(120,206,108,26,U('laN'),5)+R(126,136,96,72,'#dff0f5',10,'opacity=".45" stroke="#8b98a8" stroke-width="2"')+W('M174 128V146M146 150H202','#8b98a8',4)+S.v.q.formule.w.map((_,i,l)=>at(174+(i-(l.length-1)/2)*24,184,fiole(f.formule?LIQ[S.p.z.formule.a[i]][0]:'#9fb0b8',.62))).join('')+C(134,219,4,f.formule?'#7dff9a':'#ffb347')+R(146,213,56,12,'#0c1a14',2)+T(174,222.500,f.formule?'PRÊT':'FORMULE ?',8.500,'#7dffb0'));
  s+=H('microscope',76,176,38,56,W('M88 228H110M94 226Q80 208 94 194','#39465a',5)+`<g transform="rotate(24 98 196)">${R(93,178,10,32,'#39465a',3)}${R(94,172,8,7,U('steel'),1)}</g>`+R(92,214,18,4,U('steel')));
  s+=H('balance',240,196,48,36,R(244,216,42,16,U('steel'),3)+R(250,206,30,5,'#39465a',2)+W('M265 211V216','#39465a',4)+R(254,221,22,7,'#0c1a14',1));
  return s+loot(S,'acide',264,192,.95);
}
function ser(S){
  const f=S.st.f,on=f.fusibles;let s=salle('laS','laN','#0a0f1a');
  s+=door(S,'chi',12,146,48,172,1,'Chimie','#a8c8b8',SAS('#4fc27a'))+door(S,'cry',300,146,48,172,f.cry,'Froid','#bfe6f5',SAS('#9fe0ff'));
  /* baies */
  s+=H('baies',70,60,112,258,[0,1].map(b=>R(74+b*54,64,48,254,'#0c111c',4,'stroke="#4a5a78" stroke-width="2"')+Array.from({length:11},(_,r)=>R(79+b*54,72+r*22,38,16,'#1b2538',2)+C(84+b*54,80+r*22,2,f.froid?'#7dff9a':'#ff5a44',r%3?'':'class="esc-twin"')+C(91+b*54,80+r*22,2,on?'#5fd4ff':'#39465a')+W(`M${98+b*54} ${80+r*22}h14`,'#39465a',2)).join('')).join('')+(f.froid?'':`<g class="esc-steam">${W('M96 66q8 -12 0 -26M150 66q8 -12 0 -26','#ff9a7a',7,'opacity=".5"')}</g>`));
  s+=H('refroid',192,44,100,96,R(194,46,96,92,'#121a28',6,'stroke="#8b98a8" stroke-width="2"')+W('M194 66H220V92H252V66H290M220 92V120H290','#050810',11)+W('M194 66H220V92H252V66H290M220 92V120H290',f.froid?'#6fdcff':'#5b6b7e',6.500)+[[220,66],[220,92],[252,92],[252,66],[220,120]].map(([x,y])=>C(x,y,6.500,U('steel'),'stroke="#1b2430" stroke-width="1.500"')).join(''));
  s+=H('fusibles',192,152,46,74,R(194,154,42,70,'#39465a',4,'stroke="#8b98a8" stroke-width="1.500"')+[0,1,2].map(r=>[0,1].map(c=>R(200+c*17,162+r*20,12,14,on?'#7dff9a':(r+c)%2?'#ffb347':'#5a2a20',2)).join('')).join(''));
  /* poste informatique */
  s+=H('poste',190,232,104,86,R(192,284,100,7,'#5b6b7e',2)+R(198,291,7,27,'#39465a')+R(280,291,7,27,'#39465a')+R(206,236,62,42,'#0c111c',4,'stroke="#8b98a8" stroke-width="2"')+(on?W('M212 246H240M212 253H254M212 260H232M212 267H246','#7dffb0',2):T(237,261,'hors ligne',9,'#5b6b7e'))+R(230,278,14,6,'#39465a')+R(270,266,18,18,'#1b2538',2))+loot(S,'disque',276,270,.85);
  return s+(on?'':R(0,0,360,420,'#04060c',0,'opacity=".3" pointer-events="none"'));
}
function cry(S){
  const f=S.st.f,m=f.cuves;let s=R(0,0,360,320,U('laG'))+P('M0 0H360V30L344 58L332 30L312 74L296 30L270 52L252 26L226 66L206 26L184 48L160 26L138 72L118 28L92 54L72 26L50 70L32 28L14 56L0 30Z','#f4fcff','opacity=".92"')+W('M0 130H360M0 220H360M90 60V318M270 60V318','#4f8aa8',1.500,'opacity=".3"')+floor('glace');
  s+=door(S,'ser',12,146,48,172,1,'Serveurs','#26314a',SAS('#4f9bd6'));
  /* cuves thermiques */
  s+=H('cuves',68,110,104,208,(m?S.p.z.cuves.t:S.v.q.cuves.a).map((v,i)=>{const x=74+i*33;return R(x,150,28,140,'#f4fcff',10,'opacity=".6"')+R(x+3,284-v*21,22,v*21+3,['#ff8a6a','#ffc25a','#6fc8f0'][i],7)+R(x,150,28,140,'none',10,'stroke="#4f7a92" stroke-width="2.500"')+R(x+4,140,20,12,U('steel'),2)}).join('')+R(70,290,100,26,'#4f7a92',4)+R(96,296,48,13,'#0c1a24',2)+T(120,306,m?'+ 4 °C':'− 40 °C',10,m?'#7dff9a':'#8fdcff')+W('M88 140V122H152V140M120 122V112','#4f7a92',4));
  /* bloc de glace */
  s+=H('bloc',184,150,106,168,R(186,300,100,18,'#4f7a92',3)+(m?E(236,300,46,7,'#8cd0ee')+C(236,268,38,U('glow')):P('M194 300L188 216L206 168L240 154L272 172L284 224L278 300Z',U('glace'),'stroke="#6fb0d0" stroke-width="2.500" opacity=".95"')+P('M206 168L226 214L240 154M226 214L278 230M226 214L212 300','none','stroke="#fff" stroke-width="2" opacity=".8"')+`<g opacity=".45">${at(238,250,core(),1.300)}</g>`));
  s+=H('congel',286,196,66,122,R(290,200,58,118,'#f4fcff',6,'stroke="#4f7a92" stroke-width="2.500"')+at(290,0,`<g ${A('congel','esc-leaf',`transform:scaleX(${f.congel?.16:1})`)}>${R(0,200,58,118,'#dfeff6',6,'stroke="#4f7a92" stroke-width="2"')}${R(8,214,42,26,'#8cc8e4',3)}${R(46,254,5,26,'#4f7a92',2)}</g>`)+(f.congel?W('M296 262H344','#8cb0c4',3):''))+loot(S,'passe',322,244,.95);
  s+=H('mammouth',178,66,116,78,R(180,68,112,74,'#bfe2f0',5,'stroke="#4f7a92" stroke-width="2.500"')+P('M196 134V108Q196 86 222 86H248Q268 86 268 104L276 122Q280 130 272 132Q264 128 262 116V134H252V120H214V134Z','#7a5238')+P('M258 108Q270 116 280 106','none','stroke="#fff8e0" stroke-width="3.500"')+C(256,98,1.800,'#111')+W('M206 92L202 100M218 88L216 96M234 87V95','#5a3a24',2.500));
  return s+loot(S,'noyau',236,266,1.200);
}
function por(S){
  const f=S.st.f,op=f.portail;let s=salle('laP','laN','#1a1030');
  s+=door(S,'chi',12,146,48,172,1,'Chimie','#a8c8b8',SAS('#4fc27a'));
  /* anneau */
  s+=H(op?'go-dehors':'anneau',112,52,176,266,P('M150 300H250L268 318H132Z',U('steel'))+C(200,184,86,'none',`stroke="${U('steel')}" stroke-width="20"`)+C(200,184,86,'none','stroke="#2b3546" stroke-width="2"')+C(200,184,75,op?U('parc'):'#07050e')
    +(op?`<g ${A('portail','esc-pose','transform-origin:200px 184px')}>${P('M132 214Q166 196 200 208T268 206Q258 258 200 259T132 214Z','#6fbf5a')+C(228,150,12,'#fffbe0')+R(160,186,7,30,'#7a5230')+C(163,176,19,'#4f9a4a')+P('M190 258Q196 226 206 210L214 210Q212 234 222 256Z','#e8cf9a')}</g>`+C(200,184,72,'none','stroke="#c9a0ff" stroke-width="5" class="esc-flick"'):`<g class="esc-spin" style="transform-origin:200px 184px">${W('M200 124A60 60 0 0 1 260 184M200 244A60 60 0 0 1 140 184','#6a3ad0',4,'opacity=".8"')}</g>`+C(200,184,8,'#6a3ad0','class="esc-twin"'))
    +[0,1,2,3,4,5,6,7].map(i=>C((200+86*Math.cos(i*Math.PI/4+.39)).toFixed(1),(184+86*Math.sin(i*Math.PI/4+.39)).toFixed(1),5,f.noyauP?'#c9a0ff':'#39465a')).join(''));
  /* socle du cœur */
  s+=H('socle',66,196,56,122,R(70,252,48,66,U('laN'),4,'stroke="#8b98a8" stroke-width="2"')+R(76,240,36,14,U('steel'),3)+(f.noyauP?C(94,222,30,U('glow'))+at(94,224,`<g ${A('noyauP','esc-pose')}>${core()}</g>`):P('M94 207L109 216V232L94 241L79 232V216Z','none','stroke="#8b98a8" stroke-width="2" stroke-dasharray="4 3"'))+T(94,290,'cœur',10.500,'#c9d4db'));
  /* console */
  s+=H('console',284,176,68,142,P('M290 234H346L350 318H286Z',U('laN'),'stroke="#8b98a8" stroke-width="2"')+R(288,180,60,48,'#0c0818',5,'stroke="#8b98a8" stroke-width="2"')+(f.charge?W('M294 204q5 -16 10 0t10 0t10 0t10 0t8 0',op?'#7dffb0':'#ffb347',2.200):T(318,208,'vide',9.500,'#5b6b7e'))+R(298,244,40,8,f.charge?'#7dff9a':'#07050e',2,'stroke="#8b98a8" stroke-width="1.500"')+[300,318,336].map((x,i)=>C(x,272,5,f.charge?['#7dff9a','#ffb347','#5fd4ff'][i]:'#39465a')).join(''));
  return s+`<g pointer-events="none">${W('M122 300Q130 312 142 308M286 306Q276 314 262 308','#c9a0ff',4,'opacity=".7"')}</g>`;
}

/* ---------- le lieu ---------- */
X.add('labo',{
  n:'Labo secret',d:'Niveau −7, confinement déclenché : préparez un solvant, sauvez les serveurs et ouvrez le portail. Cinq salles.',
  start:'Confinement ! L’ascenseur est bloqué au niveau −7. Il paraît qu’un prototype de portail existe ici.',out:'Portail franchi !',win:'Vous avez franchi le portail !',
  rooms:[['dec','Sas d’entrée','dans le sas d’entrée','Le sas d’entrée. L’alarme tourne sans bruit.',dec],['chi','Salle de chimie','dans la salle de chimie','La salle de chimie. Ça sent le citron et l’orage.',chi],['ser','Salle des serveurs','dans la salle des serveurs','La salle des serveurs, pleine de voyants.',ser],['cry','Chambre froide','dans la chambre froide','La chambre froide. Votre souffle fait un nuage.',cry],['por','Salle du portail','dans la salle du portail','Un immense anneau de métal touche presque le plafond.',por]],
  floors:[['Zone A',['dec','chi']],['Zone B',['ser','cry']],['Zone interdite',['por']]],
  items:{badge:['Badge vert',pass('#4fc27a')],acide:['Solvant',fiole('#b6ff6a',.62)],disque:['Disquette du portail',disk()],passe:['Badge rouge',pass('#e0483c')],noyau:['Cœur d’énergie',core()]},
  enig:{
    formule:{t:'master',title:'La formule du solvant',col:LIQ,tok:c=>fiole(c)},
    froid:{t:'tuyaux',title:'Circuit de refroidissement',liq:'#6fdcff'},
    fusibles:{t:'interr',title:'Relancer les serveurs'},
    cuves:{t:'couple',title:'Régler la température',skin:'cuves',cmd:['Pompe chaude','Échangeur','Pompe froide']},
    portail:{t:'onde',title:'Stabiliser le portail'}
  },
  papers:{},
  goals:[
    {k:'blouse',r:'dec',h:'blouse',m:'Un badge vert est accroché à la poche.',n:'bois',s:['Une blouse est restée au vestiaire.','Fouillez la blouse blanche.']},
    {k:'t_badge',r:'dec',if:f=>f.blouse},
    {k:'chi',r:'dec',h:'d-chi',if:f=>f.t_badge,run:S=>lose(S,'badge'),m:'Voyant vert : la salle de chimie est ouverte.',n:'porte',s:['Un badge vert, une porte à bande verte.','Touchez le badge, puis la porte de droite.']},
    {k:'formule',r:'chi',h:'synthese',if:f=>f.chi,m:'Le mélange vire au vert vif : un solvant très efficace.',n:'eau',s:['La machine de la paillasse attend une formule. Elle dit à chaque essai ce qui est juste.']},
    {k:'t_acide',r:'chi',if:f=>f.formule},
    {k:'ser',r:'chi',h:'d-ser',if:f=>f.t_acide,run:S=>lose(S,'acide'),m:'La rouille se dissout en moussant. La porte cède !',n:'vapeur',s:['Une porte est soudée par la rouille. Il faudrait la dissoudre.','Touchez le solvant, puis la porte de droite de la salle de chimie.']},
    {k:'froid',r:'ser',h:'refroid',if:f=>f.ser,m:'Le liquide bleu circule, les serveurs refroidissent.',n:'eau',s:['Les serveurs surchauffent : leur circuit de refroidissement est coupé.']},
    {k:'fusibles',r:'ser',h:'fusibles',if:f=>f.froid,m:'Les serveurs redémarrent, et l’ordinateur éjecte une disquette.',n:'clef',s:['Les serveurs sont froids, mais ils n’ont plus de courant. Regardez le petit panneau à voyants.']},
    {k:'t_disque',r:'ser',if:f=>f.fusibles},
    {k:'cry',r:'ser',h:'d-cry',if:f=>f.fusibles,m:'La porte s’ouvre dans un nuage blanc.',n:'vapeur',s:['Les serveurs commandent aussi une porte.','Touchez la porte de droite de la salle des serveurs.']},
    {k:'cuves',r:'cry',h:'cuves',if:f=>f.cry,m:'La température remonte, et le bloc de glace fond d’un coup.',n:'eau',d:1200,s:['Quelque chose brille dans le bloc de glace. Les trois cuves règlent la température.']},
    {k:'t_noyau',r:'cry',if:f=>f.cuves},
    {k:'congel',r:'cry',h:'congel',if:f=>f.cry,m:'Entre deux boîtes de petits pois, un badge rouge.',n:'bois',s:['Un congélateur, dans une chambre froide ? Étrange.','Ouvrez le congélateur, à droite.']},
    {k:'t_passe',r:'cry',if:f=>f.congel},
    {k:'por',r:'chi',h:'tableau',if:f=>f.t_passe,run:S=>lose(S,'passe'),m:'Le tableau noir glisse : un lecteur rouge, puis un passage secret !',n:'porte',d:1000,s:['Le badge rouge ouvre une zone interdite, bien cachée dans la salle de chimie.','Touchez le badge rouge, puis le tableau noir.']},
    {k:'charge',r:'por',h:'console',if:f=>f.por&&f.t_disque,run:S=>lose(S,'disque'),m:'La console lit la disquette et trace deux courbes.',n:'clef',s:['La console du portail attend son programme.','Touchez la disquette, puis la console, à droite.']},
    {k:'noyauP',r:'por',h:'socle',if:f=>f.por&&f.t_noyau,run:S=>lose(S,'noyau'),m:'Le cœur se met à léviter, et l’anneau s’illumine.',n:'vapeur',s:['Le socle du portail est vide.','Touchez le cœur d’énergie, puis le socle, à gauche.']},
    {k:'portail',r:'por',h:'console',if:f=>f.charge&&f.noyauP,m:'Le portail s’ouvre : de l’herbe, un arbre, du soleil !',n:'fin',d:1400,s:['Le portail a son cœur et son programme. Il reste à le stabiliser depuis la console.']},
    {k:'sortie',r:'por',h:'go-dehors',if:f=>f.portail,m:'Un pas, et vous sentez l’herbe sous vos pieds.',n:'carillon',d:1500,s:['Le portail est stable : traversez !']}
  ],
  spots:{
    ascenseur:'L’ascenseur est bloqué par le confinement.',alarme:'Confinement niveau 7. Rien de rassurant.',blouse:{goal:'blouse',done:'Il ne reste qu’un stylo qui fuit.'},douche:'Une douche de décontamination. Vous vous sentez propre.',affiche:'« Niveau −7, accès interdit ». Trop tard.','d-chi':{goal:'chi',use:'badge',no:'Un lecteur de badge, bande verte.'},
    flacons:'Des flacons de toutes les couleurs, sans la moindre étiquette.',tableau:(S,f,u)=>{if(f.por){X.enter('por');return}if(u==='passe'){X.go('por');return}return u?'Cela n’a aucun effet sur le tableau.':'Des formules à la craie. Le tableau sonne creux, et un petit voyant rouge clignote dans son coin.'},
    synthese:{z:'formule',say:'Composez une formule, puis touchez « Essayer ».',done:'Le mélange est prêt.'},microscope:'Une amibe vous fait signe. Ou bien c’est un cil.',balance:'Une balance de précision. Elle affiche zéro.','d-ser':{goal:'ser',use:'acide',no:'La porte est complètement rouillée. Impossible de l’ouvrir ainsi.'},
    baies:(S,f)=>f.froid?'Les serveurs ronronnent à bonne température.':'Les serveurs sont brûlants.',refroid:{z:'froid',say:'Reliez l’arrivée, à gauche, à la sortie, à droite.',done:'Le liquide circule.'},fusibles:{z:'fusibles',if:f=>f.froid,no:'Relancer des serveurs brûlants ? Il faut d’abord les refroidir.',say:'Allumez toutes les lampes.',done:'Tous les fusibles sont bons.'},poste:(S,f)=>f.fusibles?'« Projet Portail : programme copié sur disquette. »':'L’ordinateur est hors ligne.','d-cry':{goal:'cry',if:f=>f.fusibles,no:'La porte est commandée par les serveurs, qui sont arrêtés.'},
    cuves:{z:'cuves',say:'Amenez les trois niveaux sur les traits rouges.',done:'La température est stable.'},bloc:(S,f)=>f.cuves?'Il ne reste qu’une flaque.':'Un bloc de glace. Quelque chose de violet luit à l’intérieur.',congel:{goal:'congel',done:'Des petits pois à perte de vue.'},mammouth:'Un petit mammouth, bien au frais derrière sa vitre. Il a l’air de sourire.',
    anneau:'Un grand anneau de métal. Il lui manque un cœur, un programme et un bon réglage.',socle:{goal:'noyauP',use:'noyau',no:'Un socle vide, de la forme d’un cristal à six côtés.',done:'Le cœur d’énergie tourne sur lui-même.'},
    console:(S,f,u)=>{if(f.portail)return'Le signal est stable.';if(!f.charge){if(u==='disque'){X.go('charge');return}return u?'Cela n’entre pas dans la fente.':'La console du portail. Une fente attend une disquette.'}if(!f.noyauP)return'Le programme est chargé, mais le portail n’a pas de cœur.';X.open('portail','Superposez la courbe verte à la courbe orange.')},'go-dehors':{goal:'sortie'}
  }
});
})();
