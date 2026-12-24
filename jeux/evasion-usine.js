/* Évasion, lieu « Usine de robots » : panne générale. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.monteplat)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,lose,hash,D}=X;
X.grad({usQ:['#6a7a86','#262e36'],usA:['#50708a','#182632'],usM:['#7a6a54','#2a2218'],usE:['#5a4a4a','#1c1416'],usC:['#46587a','#141b2c'],usF:['#7a8288','#30363b'],orng:['#ffb04a','#d8641c']});
const DO=D.porte('#d8812c','#2a1c10',1),FC=[['#e0604c','rouge'],['#4f9bd6','bleu'],['#e8a93c','jaune'],['#5fb36a','vert'],['#d8dee2','blanc']];
const raies=(x,y,w,h=10)=>R(x,y,w,h,'#1a1c20')+P(Array.from({length:Math.ceil(w/16)},(_,i)=>{const a=x+i*16,b=Math.min(x+w,a+8);return`M${a} ${y+h}L${Math.min(x+w,a+6)} ${y}H${Math.min(x+w,b+6)}L${b} ${y+h}Z`}).join(''),'#ffc23c');
/* robot : couleur, yeux allumés, bras levé */
const robo=(c='#8fb0c4',on=1,up=0)=>W('M-9 26V38M9 26V38','#39465a',5)+R(-15,37,12,6,'#39465a',2)+R(3,37,12,6,'#39465a',2)+R(-17,-2,34,30,c,6,'stroke="#1c2630" stroke-width="1.500"')+R(-9,6,18,12,'#1c2630',2)+C(-4,12,2.200,on?'#7dff9a':'#5a6673')+C(4,12,2.200,on?'#ffd36b':'#5a6673')+W(`M-17 4L-26 ${up?-12:18}M17 4L26 18`,'#39465a',5)+C(-26,up?-13:19,4,'#e0813c')+C(26,19,4,'#e0813c')+R(-13,-26,26,22,c,6,'stroke="#1c2630" stroke-width="1.500"')+C(-5,-15,4,on?'#bff4ff':'#2a343c')+C(5,-15,4,on?'#bff4ff':'#2a343c')+W('M0 -26V-33','#39465a',2)+C(0,-35,3,on?'#ff5a4c':'#5a6673');
const pile=()=>R(-9,-13,18,28,'#2f9a5a',3,'stroke="#0e3a20" stroke-width="1.500"')+R(-4,-17,8,5,'#c9d4db',1)+P('M2 -8L-5 4H0L-2 11L6 -2H1Z','#ffe08a');
const boiteR=()=>R(-15,-7,30,20,'#8a6238',2,'stroke="#2a180c" stroke-width="1.500"')+at(-6,-8,X.gear(9))+at(8,-9,X.gear(7));
const disq=()=>R(-13,-13,26,26,'#2f5fa8',2,'stroke="#10243f" stroke-width="1.500"')+R(-6,-13,12,9,'#c9d4db',1)+R(-9,1,18,12,'#f4f1e8',1)+T(0,10,'V2',8,'#2a3038','font-weight="700"');

function qua(S){
  const f=S.st.f,op=f.rideau;let s=D.mur('usQ','met','#0e1418','usF')+D.haut('#20282e',18);
  s+=D.g(S,'ate',f.ate,'Montage','#50708a',DO);
  s+=H(op?'go-dehors':'rideau',104,64,152,254,R(108,70,144,248,'#20282e',3)+(op?R(114,96,132,222,U('aube'))+C(214,136,12,'#fff6d8')+P('M114 270Q150 250 190 264T246 258V318H114Z','#7a8a6a')+P('M158 318L172 270H188L208 318Z','#c9c0a8')+R(114,76,132,20,'#8b98a8')+W('M114 84H246M114 90H246','#4a5663',1.500):R(114,76,132,242,'#8b98a8')+W(Array.from({length:18},(_,i)=>`M114 ${88+i*13}H246`).join(''),'#4a5663',2)+W('M180 302V286M172 286H188','#ff8a3c',5))+raies(104,62,152,12));
  /* bras suspendu */
  s+=H('bras',214,18,84,140,R(232,18,40,10,'#d8641c',2)+W(op?'M252 28L230 64L196 92':'M252 28L270 74L244 112','#ff8a3c',11)+C(op?230:270,op?64:74,8,'#39465a')+C(252,28,7,'#39465a')+W(op?'M196 92L186 90M196 92L192 102':'M244 112L234 122M244 112L254 124','#39465a',5));
  s+=H('casier',268,206,62,112,[0,1].map(i=>R(270+i*29,210,28,108,['#4f7a9a','#5a8aaa'][i],2,'stroke="#14202c" stroke-width="1.500"')+W(`M${276+i*29} 220h16M${276+i*29} 226h16`,'#14202c',1.500)).join('')+(f.casier?R(272,212,24,104,'#0c1218'):C(293,264,2.500,'#d9e2e8')))+loot(S,'badge',284,262,.9);
  s+=H('caisses',64,262,44,56,D.caisse(66,284,38,34)+D.caisse(72,258,28,26));
  return s+H('robotq',116,212,60,106,f.robot?at(146,274,`<g class="esc-bob">${robo('#ffb04a',1,1)}</g>`):'')+(f.robot?'':'');
}
function ate(S){
  const f=S.st.f;let s=D.mur('usA','met','#0a141c','usF')+D.haut('#14202a',18)+W('M0 40H360','#39465a',6)+[90,200,300].map(x=>W(`M${x} 40V62`,'#39465a',3)).join('');
  s+=D.g(S,'qua',1,'Quai','#6a7a86',DO)+D.d(S,'mag',f.mag,'Magasin','#7a6a54',DO);
  s+=H('chaine',66,224,228,94,R(66,272,228,12,'#2a323a',5)+Array.from({length:9},(_,i)=>C(78+i*25.500,278,5,'#8b98a8')).join('')+R(82,284,8,34,'#39465a')+R(270,284,8,34,'#39465a')+[[104,'#8fb0c4'],[232,'#c4a08f']].map(([x,c])=>at(x,244,robo(c,f.engrenages?1:0),.62)).join(''));
  s+=H('robot',138,184,64,134,at(170,260,`<g ${A('pile','esc-pop2')}>${robo('#ffb04a',f.pile)}</g>`,1.250));
  s+=H('panneau',72,86,84,84,R(74,88,80,80,'#39465a',4,'stroke="#0e161e" stroke-width="2"')+R(81,95,66,66,'#10161c',2)+(f.fils?FC.slice(0,4).map(([c],i)=>W(`M86 ${104+i*15}C110 ${104+i*15} 118 ${149-i*15} 142 ${149-i*15}`,c,3)).join(''):FC.slice(0,4).map(([c],i)=>W(`M86 ${104+i*15}q10 2 12 9`,c,3)+C(140,104+i*15,3,'#8b98a8')).join('')));
  s+=H('ordre',176,88,56,50,D.ecran(180,92,48,38,'#0c1a24',f.circuit?T(204,115,'PRÊT',12,'#7dff9a','font-weight="600"'):T(204,115,'BLOQUÉ',9.500,'#ff8a7a','font-weight="600"')));
  return s+X.door(S,'ene',248,96,40,82,f.ene,'Machines','#5a4a4a',D.porte('#8c3a2a','#1c0e0a'));
}
function mag(S){
  const f=S.st.f;let s=D.mur('usM','bois','#1c140c','usF')+D.haut('#2a2016',16);
  s+=D.g(S,'ate',1,'Montage','#50708a',DO);
  s+=H('rayons',72,40,212,150,[0,1,2].map(r=>R(72,86+r*50,212,6,'#8b98a8')+Array.from({length:6},(_,i)=>{const h=22+hash(i+r*9)*14;return R(78+i*34,86+r*50-h,28,h,['#8a6238','#a87a48','#6a7480','#7a5230'][hash(i*3+r*5)*4|0],2,'stroke="#1c140c" stroke-width="1.200"')+R(86+i*34,86+r*50-h*.6,12,6,'#f4ecd8',1)}).join('')).join('')+W('M74 40V192M282 40V192','#8b98a8',5));
  s+=loot(S,'pile',112,178,1.050)+loot(S,'boite',216,178,1.100);
  s+=H('chariot',206,226,84,92,R(210,284,76,8,'#d8641c',2)+W('M284 288V236L294 230','#d8641c',5)+C(222,302,8,'#1c1c20')+C(272,302,8,'#1c1c20')+D.caisse(214,248,34,36)+D.caisse(250,258,26,26));
  s+=H('tetes',78,232,108,86,D.table(78,268,108)+['#8fb0c4','#c4a08f','#9ab08f'].map((c,i)=>at(98+i*34,258,R(-13,-18,26,26,c,6,'stroke="#1c2630" stroke-width="1.500"')+C(-5,-5,4,'#2a343c')+C(5,-5,4,'#2a343c')+W('M0 -18V-25','#39465a',2)+C(0,-27,3,'#5a6673'))).join(''));
  return s+H('affiche',298,150,48,64,R(300,152,44,60,'#f4ecd8',1,'stroke="#6a5a44" stroke-width="1.500"')+at(322,184,robo('#8fb0c4',1,1),.42)+T(322,207,'PAUSE = 0',6.500,'#8c2b34','font-weight="700"'));
}
function ene(S){
  const f=S.st.f;let s=D.mur('usE','bri','#0c0606','usF')+D.haut('#1c1214')+W('M0 40H120V120M360 52H262V110','#8a5a44',12)+W('M0 40H120V120M360 52H262V110','#b07a5c',5);
  s+=D.g(S,'ate',1,'Montage','#50708a',DO)+D.d(S,'con',f.con,'Contrôle','#46587a',DO);
  const on=f.engrenages;
  s+=H('machine',82,104,196,214,R(86,112,188,206,'#4a5a66',8,'stroke="#10181e" stroke-width="2.500"')+R(98,124,164,86,'#161d24',6)+(f.boite?at(126,168,`<g ${on?'class="esc-spin"':''}>${X.gear(24)}</g>`)+at(173,168,`<g ${on?'class="esc-spin esc-rev"':''}>${X.gear(20)}</g>`)+at(218,168,`<g ${on?'class="esc-spin"':''}>${X.gear(23)}</g>`):[126,173,218].map(x=>C(x,168,4,'#8b98a8')).join('')+T(180,150,'?',22,'#5a6673','font-weight="600"'))
    +R(104,226,58,40,'#10161c',4)+at(133,250,C(0,0,15,'#f6efdc')+`<g transform="rotate(${on?50:-60})">${W('M0 3V-11','#c8281e',2.500)}</g>`)+[0,1,2].map(i=>C(190+i*24,238,7,on?'#7dff9a':'#5a3a34','stroke="#10181e" stroke-width="1.500"')).join('')+R(180,254,72,8,'#10161c',2)+raies(98,282,164,12));
  if(on)s+=`<g class="esc-steam" pointer-events="none">${C(120,96,7,'#fff','opacity=".5"')}${C(134,84,9,'#fff','opacity=".4"')}</g>`;
  return s+H('vanne',64,140,22,60,W('M75 196V160','#8a5a44',7)+C(75,152,10,'none','stroke="#c8302a" stroke-width="4"')+W('M65 152H85M75 142V162','#c8302a',2.500));
}
function con(S){
  const f=S.st.f;let s=D.mur('usC','pan','#8fa8d8','usF')+D.haut('#10182a',18);
  s+=D.g(S,'ene',1,'Machines','#5a4a4a',DO);
  s+=H('ecrans',74,40,212,106,[0,1,2].map(i=>D.ecran(80+i*70,46,58,42,'#0c1a2c',[W('M84 78L96 62L108 70L120 54L132 64','#5fd4ff',2),at(179,74,robo('#5fd4ff',1),.42),[0,1,2,3].map(k=>R(226+k*12,80-k*7,8,6+k*7,'#7dff9a')).join('')][i])).join('')+[0,1].map(i=>D.ecran(114+i*72,100,58,36,'#0c1a2c',T(143+i*72,122,['USINE 4','ARRÊT'][i],10,i&&!f.circuit?'#ff8a7a':'#bfe0ff','font-weight="600"'))).join(''));
  s+=H('pupitre',84,196,192,122,P('M88 236L108 204H252L272 236V318H88Z','#39465a','stroke="#10161c" stroke-width="2"')+R(116,210,128,22,'#10161c',3)+[0,1,2,3].map(i=>C(130+i*18,221,5,f.circuit?'#7dff9a':['#ff5a4c','#5a6673','#5a6673','#ffd36b'][i])).join('')+T(222,225,f.circuit?'OK':'?',13,f.circuit?'#7dff9a':'#ffd36b','font-weight="600"')+W('M100 262H260M100 286H260','#10161c',1.500))+loot(S,'disque',240,250,1);
  s+=H('chaise',142,258,60,60,R(148,262,48,10,'#8c2b34',4)+W('M172 272V304M156 312L172 304L188 312','#10161c',4));
  return s+H('tasse',296,232,48,86,D.table(292,264,54)+P('M306 246H324V262H306Z','#fff')+W('M324 250Q332 250 330 256T324 259','#fff',2.500)+`<g class="esc-steam">${W('M311 240q4 -6 0 -12M319 240q4 -6 0 -12','#fff',1.800,'opacity=".6"')}</g>`);
}
X.add('usine',{
  n:'Usine de robots',d:'Panne générale : les robots dorment, le rideau est baissé, et vous êtes le seul humain du bâtiment. Relancez la chaîne. Cinq ateliers.',
  start:'Le courant saute. Le rideau du quai tombe d’un coup. Quelque part, un robot s’éteint en soupirant.',out:'Dehors, enfin !',win:'L’usine repart, et vous aussi !',
  rooms:[['qua','Quai de livraison','sur le quai de livraison','Le quai de livraison. Le rideau pèse une tonne.',qua],['ate','Atelier de montage','à l’atelier de montage','L’atelier de montage. Un robot orange attend, les yeux éteints.',ate],['mag','Magasin','au magasin','Le magasin. Des pièces de rechange, bien étiquetées.',mag],['ene','Salle des machines','dans la salle des machines','La salle des machines. Il y fait chaud, même à l’arrêt.',ene],['con','Salle de contrôle','dans la salle de contrôle','La salle de contrôle. Le café est encore chaud.',con]],
  floors:[['Étage',['con']],['Rez-de-chaussée',['qua','ate','mag']],['Sous-sol',['ene']]],
  items:{badge:['Badge de stagiaire',D.badge('#e0813c')],pile:['Pile de rechange',pile()],boite:['Boîte de roues dentées',boiteR()],disque:['Programme de levage',disq()]},
  enig:{
    fils:{t:'fils',title:'Le panneau électrique',col:FC},
    engrenages:{t:'engrenages',title:'Remonter la machine'},
    circuit:{t:'circuit',title:'Le pupitre de contrôle'},
    robot:{t:'robot',title:'Programmer le robot'},
    rideau:{t:'couple',title:'Accrocher le rideau',skin:'visee',cmd:['Pivoter le bras','Tendre le bras','Tourner la pince']}
  },
  papers:{ordre:S=>['Schéma de câblage',`<p>Panneau de l’atelier, de haut en bas :</p><ul>${S.p.z.fils.m.map((b,i)=>S.p.L>1&&i===S.p.z.fils.m.length-1?`<li>câble ${FC[i][1]} : la prise qui reste</li>`:S.p.L>0&&i===1?`<li>câble ${FC[i][1]} : ${b>S.p.z.fils.m[0]?`${b-S.p.z.fils.m[0]} prise${b-S.p.z.fils.m[0]>1?'s':''} plus bas`:`${S.p.z.fils.m[0]-b} prise${S.p.z.fils.m[0]-b>1?'s':''} plus haut`} que le ${FC[0][1]}</li>`:`<li>câble ${FC[i][1]} : prise ${b+1}</li>`).join('')}</ul><p class="sg">La maintenance</p>`]},
  goals:[
    {k:'casier',r:'qua',h:'casier',m:'Dans le casier : un badge de stagiaire. Pas de photo, ça tombe bien.',n:'clef',s:['Sur le quai, un casier n’est pas fermé.','Ouvrez le casier bleu.']},
    {k:'t_badge',r:'qua',if:f=>f.casier},
    {k:'ate',r:'qua',h:'d-ate',if:f=>f.t_badge,run:S=>lose(S,'badge'),m:'« Bienvenue, stagiaire. » L’atelier s’ouvre.',n:'porte',s:['L’atelier s’ouvre avec un badge.','Touchez le badge, puis la porte de gauche.']},
    {k:'fils',r:'ate',h:'panneau',if:f=>f.ate,m:'Le courant revient. Le magasin et la salle des machines se déverrouillent.',n:'carillon',s:['Le panneau électrique de l’atelier est débranché. Le schéma de câblage est affiché sur le quai.']},
    {k:'mag',r:'ate',h:'d-mag',if:f=>f.fils,m:'Le magasin s’allume, rayon après rayon.',n:'porte',s:['Le magasin est ouvert.','Touchez la porte de droite de l’atelier.']},
    {k:'t_pile',r:'mag',if:f=>f.mag},
    {k:'t_boite',r:'mag',if:f=>f.mag},
    {k:'ene',r:'ate',h:'d-ene',if:f=>f.fils,m:'Un escalier descend vers les machines.',n:'porte',s:['Avec le courant, une autre porte de l’atelier s’est déverrouillée.','Touchez la petite porte rouge, à droite de l’écran.']},
    {k:'boite',r:'ene',h:'machine',if:f=>f.ene&&f.t_boite,run:S=>lose(S,'boite'),m:'Les roues sont sorties de leur boîte. Reste à choisir les bonnes.',n:'bois',s:['La grande machine a perdu ses roues dentées.','Touchez la boîte de roues, puis la machine.']},
    {k:'engrenages',r:'ene',h:'machine',if:f=>f.boite,m:'La machine tourne dans le bon sens. La salle de contrôle a de nouveau de l’air.',n:'vapeur',d:1200,s:['Il faut combler l’espace entre le moteur et la sortie avec des roues dentées.']},
    {k:'con',r:'ene',h:'d-con',if:f=>f.engrenages,m:'La porte pneumatique s’ouvre dans un souffle.',n:'porte',s:['La porte de la salle de contrôle marche à l’air comprimé.','Touchez la porte de droite de la salle des machines.']},
    {k:'circuit',r:'con',h:'pupitre',if:f=>f.con,m:'Le pupitre s’allume en vert. Un tiroir sort : le programme de levage.',n:'carillon',s:['Le pupitre de la salle de contrôle n’accepte qu’une seule combinaison d’interrupteurs.']},
    {k:'t_disque',r:'con',if:f=>f.circuit},
    {k:'pile',r:'ate',h:'robot',if:f=>f.t_pile,run:S=>lose(S,'pile'),m:'Le robot ouvre les yeux. « Bonjour. J’ai dormi longtemps ? »',n:'prise',s:['Le robot orange n’a plus d’énergie.','Touchez la pile, puis le robot.']},
    {k:'robot',r:'ate',h:'robot',if:f=>f.pile&&f.circuit,m:'Le robot suit son chemin sans une erreur, jusqu’au quai.',n:'carillon',s:['Le robot attend un programme pour rejoindre le quai.']},
    {k:'disque',r:'qua',h:'bras',if:f=>f.t_disque&&f.robot,run:S=>lose(S,'disque'),m:'Le robot insère le programme : le grand bras se réveille.',n:'clef',s:['Sur le quai, le grand bras n’a pas de programme.','Touchez le programme de levage, puis le bras.']},
    {k:'rideau',r:'qua',h:'bras',if:f=>f.disque,m:'Le crochet attrape la poignée, et le rideau monte !',n:'fin',d:1300,s:['Le bras doit accrocher la poignée du rideau. Amenez le repère orange sur la cible verte.']},
    {k:'sortie',r:'qua',h:'go-dehors',if:f=>f.rideau,m:'Le robot orange agite le bras jusqu’à ce que vous ayez tourné le coin.',n:'carillon',d:1500,s:['Le rideau est levé : sortez !']}
  ],
  spots:{
    rideau:'Un rideau de métal, avec une poignée orange tout en bas. Impossible à soulever à la main.','go-dehors':{goal:'sortie'},casier:{goal:'casier',done:'Le casier est vide.'},caisses:{paper:'ordre',say:'Un schéma de câblage est agrafé sur la caisse. Vous le recopiez.'},'d-ate':{goal:'ate',use:'badge',no:'« Badge, s’il vous plaît. »'},robotq:(S,f)=>f.rideau?'« Au revoir. Je garde l’usine. »':'« Je suis prêt. Il me faut un programme pour le grand bras. »',
    bras:(S,f,u)=>{if(f.rideau)return'Le bras tient le rideau bien haut.';if(f.disque){X.open('rideau','Amenez le repère orange sur la cible verte.');return}if(u==='disque'&&f.robot){X.go('disque');return}return u==='disque'?'Le lecteur est tout en haut. Un robot y arriverait.':u?'Rien à en faire ici.':'Un grand bras de levage. Il n’a pas de programme, et son lecteur est hors de portée.'},
    chaine:(S,f)=>f.engrenages?'La chaîne tourne au ralenti. Les robots ouvrent un œil.':'La chaîne est à l’arrêt. Deux robots attendent leur tour.',panneau:{z:'fils',say:'Touchez un câble, puis sa prise.',done:'Le courant est rétabli.'},ordre:(S,f)=>f.circuit?'« Robots : prêts. »':'« Robots : bloqués par la salle de contrôle. »',
    robot:(S,f,u)=>{if(f.robot)return'Il ne reste que ses empreintes de pas.';if(!f.pile){if(u==='pile'){X.go('pile');return}return u?'Il ne réagit pas.':'Un robot orange, les yeux éteints. Sa trappe à pile est vide.'}if(!f.circuit)return'« Je veux bien aider, mais la salle de contrôle a bloqué mes jambes. »';X.open('robot','Écrivez un programme qui mène le robot jusqu’au drapeau.')},'d-mag':{goal:'mag',if:f=>f.fils,no:'Pas de courant, pas de porte.'},'d-ene':{goal:'ene',if:f=>f.fils,no:'La porte des machines est électrique. Et il n’y a pas de courant.'},
    rayons:'Vis, écrous, antennes, sourires de rechange.',chariot:'Un transpalette. Toute une aventure pour un stagiaire.',tetes:'Des têtes de robots. L’une d’elles vous a suivi du regard, vous en êtes sûr.',affiche:'« Pause = 0 ». Voilà qui explique la panne.',
    machine:(S,f,u)=>{if(f.engrenages)return'La machine ronronne.';if(f.boite){X.open('engrenages','Comblez l’espace, sans vous tromper de sens.');return}if(u==='boite'){X.go('boite');return}return u?'Cela ne remplacera pas une roue dentée.':'Il manque toutes les roues entre le moteur et la sortie.'},vanne:'Une vanne rouge, marquée « Surtout pas ».','d-con':{goal:'con',if:f=>f.engrenages,no:'Une porte à air comprimé, sans air comprimé.'},
    ecrans:'Cinq écrans, dont un affiche encore une partie de cartes.',pupitre:{z:'circuit',say:'Trouvez les interrupteurs qui allument la lampe.',done:'Le pupitre est au vert.'},chaise:'La chaise du chef. Elle tourne.',tasse:'Du café chaud. Mais alors… qui l’a fait ?'
  }
});
})();
