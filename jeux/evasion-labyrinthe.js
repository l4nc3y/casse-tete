/* Évasion, lieu « Labyrinthe ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,flame,hash,D}=X;
X.grad({noa:['#7ab8e0','#e8dcc0'],nob:['#b89a6a','#4a3820'],noc:['#a85a3a','#3a1a0e'],nod:['#4a4038','#120e0a'],nof:['#d8c49a','#8a7448'],nog:['#6a5a44','#241c12'],mar:['#f8f4ea','#c8bca4']});
const G=X.portes({cou:['Cour','#9ac4d8'],tem:['Temple','#b89a6a'],cry:['Crypte','#a85a3a'],cen:['Centre','#3a3028']},D.porte('#8a5a34','#e0d4b8'));
const col=(x,y,h,k=1)=>at(x,y,R(-14,-6,28,6,U('mar'))+R(-10,-h,20,h-6,U('mar'))+W(`M-5 ${-h+2}V-7M0 ${-h+2}V-7M5 ${-h+2}V-7`,'#a89a7a',1.300)+P(`M-15 ${-h}H15L12 ${-h-8}H-12Z`,U('mar')),k);
const greque=(y,c)=>W(Array.from({length:13},(_,i)=>`M${i*30-4} ${y+12}V${y}H${i*30+18}V${y+12}H${i*30+6}V${y+6}H${i*30+12}`).join(''),c,2);
const fil=()=>C(0,2,13,'#c8302c','stroke="#5a0e0c" stroke-width="1.500"')+W('M-11 -3Q0 -12 11 -3M-13 4Q0 -4 13 4M-9 11Q0 5 10 10','#ff8a7a',1.800)+W('M10 10Q20 14 16 -10','#c8302c',2.500);
const amphore=()=>P('M-5 -17H5L4 -11Q14 -4 10 6Q7 15 3 18H-3Q-7 15 -10 6Q-14 -4 -4 -11Z','#c8683a','stroke="#3a1a0c" stroke-width="1.500"')+W('M-9 -1H9M-9 3H9','#1c0e08',1.500)+W('M-5 -14Q-14 -14 -11 -4M5 -14Q14 -14 11 -4','#c8683a',2.500);
const torche=()=>at(0,0,R(-3,-2,6,20,'#6a4a28',1)+flame(0,-4,1));
const bouclier=()=>C(0,0,15,'#c9a04a','stroke="#5a3508" stroke-width="2"')+C(0,0,9,'none','stroke="#5a3508" stroke-width="1.500"')+at(0,0,SY.oeil('#8c2430'),.8);
function cou(S){
  const f=S.st.f;let s=R(0,0,360,320,U('noa'))+C(282,52,18,'#fff6d0')+D.nuage(110,46,.9)+P('M0 210Q90 186 180 206T360 200V320H0Z','#5fa0b8')+P('M0 238H360V320H0Z','#c8b48a')+R(0,300,360,120,U('nof'))+[-10,370].map(x=>col(x,318,220)).join('');
  s+=G.g(S,'tem')+G.d(S,'cry');
  s+=H(f.cen?'go-cen':'d-cen',112,96,136,222,P('M116 318V126H244V318Z',U('nob'),'stroke="#3a2a14" stroke-width="2"')+P('M108 126L180 92L252 126Z',U('mar'),'stroke="#8a7a5a" stroke-width="2"')+at(180,112,SY.oeil('#8a6a3a'),1)+R(146,170,68,148,f.cen?'#120c08':'#5a4a34')+(f.cen?R(146,170,68,148,U('glow')):W('M146 206H214M146 244H214M146 282H214M180 170V206M164 206V244M198 206V244M180 244V282','#3a2a14',2)));
  s+=H('olivier',64,214,52,104,at(90,318,D.arbre(0,0,.95,'#7a9a5a','#6a5a3a')));
  return s+H('chevre',252,252,56,66,at(280,290,E(0,0,18,11,'#f4f0e4')+W('M-11 8V24M-5 9V24M7 9V24M13 8V24','#d8d0bc',4)+C(-19,-10,8,'#f4f0e4')+W('M-22 -17Q-20 -28 -10 -26M-17 -18Q-13 -26 -6 -22','#8a7a5a',3)+C(-22,-11,1.500,'#1c1008')+W('M-22 -3L-23 4','#d8d0bc',3)))+loot(S,'fil',208,302,.95);
}
function tem(S){
  const f=S.st.f;let s=D.mur('nob','pie','#3a2a14','nof')+greque(20,'#6a4a1c')+R(0,40,360,5,'#6a4a1c')+[-14,374].map(x=>col(x,318,260)).join('');
  s+=G.d(S,'cou',1);
  s+=H('sol',84,226,140,92,E(154,284,66,30,'#8a5a3a','stroke="#3a1c0c" stroke-width="2.500"')+E(154,284,52,22,'none','stroke="#f0e4c8" stroke-width="2"')+W('M114 284L154 266L194 284L154 302ZM154 266V302M114 284H194',f.trait?'#ffd36b':'#f0e4c8',2.500));
  s+=H('statue',84,66,72,152,R(94,196,52,20,U('mar'),1,'stroke="#8a7a5a" stroke-width="1.500"')+P('M102 196Q98 150 106 128H134Q142 150 138 196Z',U('mar'),'stroke="#8a7a5a" stroke-width="1.500"')+C(120,110,14,U('mar'),'stroke="#8a7a5a" stroke-width="1.500"')+P('M104 106Q104 84 120 82T136 106L130 100H110Z','#c9a04a','stroke="#5a3508" stroke-width="1.500"')+W('M136 132L156 108M156 78V196','#c9a04a',3));
  s+=H('autel',228,232,64,86,R(232,250,58,68,U('mar'),1,'stroke="#8a7a5a" stroke-width="2"')+R(226,242,70,10,U('mar'),1,'stroke="#8a7a5a" stroke-width="1.500"')+at(261,286,SY.feu('#a8743c'),1.800));
  return s+loot(S,'amphore',261,224,1)+H('vases',176,92,112,92,D.etag(180,178,106,'#6a4a1c')+[0,1,2].map(i=>at(200+i*34,156,amphore(),1.150)).join(''));
}
function cry(S){
  const f=S.st.f;let s=D.mur('noc','pie','#1c0a04','nog')+D.haut('#1c0c06',14)+greque(24,'#e8c890');
  s+=G.g(S,'cou',1);
  s+=H('stele',84,64,104,190,P('M90 250V96Q90 68 136 68T182 96V250Z','#c8b48a','stroke="#4a3418" stroke-width="2.500"')+[0,1,2,3].map(r=>[0,1,2].map(c=>at(112+c*24,108+r*32,W(['M-6 -6V6H6','M-6 -6H6V6','M-6 6L0 -6L6 6','M6 -6H-6V6H6'][(r*2+c)%4],f.pigpen?'#c8501c':'#5a4020',2.500)+((r+c)%2?C(0,0,1.800,'#5a4020'):''))).join('')).join(''));
  s+=H('jeu',196,222,96,96,R(200,262,88,56,'#8a6a44',2,'stroke="#2a1a0a" stroke-width="2"')+R(194,252,100,12,'#a8865a',2,'stroke="#2a1a0a" stroke-width="1.500"')+[0,1,2].map(i=>`<g transform="rotate(${i*14-12} ${220+i*24} 246)">${R(208+i*24,240,24,12,'#f8f1de',2,'stroke="#5a4020" stroke-width="1.200"')+C(214+i*24,246,1.800,'#1c1008')+C(225+i*24,246,1.800,'#1c1008')+W(`M${220+i*24} 241V251`,'#8a7a5a',1)}</g>`).join(''));
  return s+H('flambeau',206,90,40,90,W('M226 170V146','#59656f',5)+P('M214 146H238L232 158H220Z','#59656f')+(f.domino?flame(226,144,1.600):''))+loot(S,'bouclier',268,208,1)+H('masqueM',250,88,50,70,at(275,122,C(0,4,17,'#7a3a24','stroke="#2a0e06" stroke-width="2"')+W('M-13 -6Q-26 -10 -22 -26M13 -6Q26 -10 22 -26','#f0e4c8',5)+C(-6,2,3,'#ffd36b')+C(6,2,3,'#ffd36b')+E(0,13,7,4.500,'#3a1408')));
}
function cen(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nod','pie','#6a5a44','nog')+D.haut('#0a0806',14)+[40,320].map(x=>at(x,110,torche(),1)).join('');
  s+=G.g(S,'cou',1);
  s+=H('dedale',90,64,180,170,R(94,68,172,162,'#8a7448',3,'stroke="#c9b48a" stroke-width="3"')+W('M106 220V80H254V214H124V98H236V196H142V116H218V178H160V136H200V158','#3a2a14',6));
  s+=H('mino',128,232,66,86,f.minotaure?at(160,296,E(0,6,28,12,'#7a3a24','stroke="#2a0e06" stroke-width="2"')+C(-24,-2,14,'#7a3a24','stroke="#2a0e06" stroke-width="2"')+W('M-32 -12Q-42 -16 -38 -26M-16 -12Q-8 -18 -12 -26','#f0e4c8',4)+W('M-31 -2H-26M-22 -2H-17','#1c0a04',2)+T(8,-22,'z z z',12,'#f0e4c8')):at(160,276,P('M-20 40Q-24 0 0 -4T20 40Z','#7a3a24','stroke="#2a0e06" stroke-width="2"')+C(0,-14,17,'#8a4a2e','stroke="#2a0e06" stroke-width="2"')+W('M-12 -24Q-26 -28 -22 -42M12 -24Q26 -28 22 -42','#f0e4c8',5)+C(-6,-16,3,'#ffd36b')+C(6,-16,3,'#ffd36b')+E(0,-5,7,4.500,'#4a1c0e')));
  return s+H(fin?'go-dehors':'escalier',210,214,140,104,P('M216 318V298H244V278H272V258H300V238H348V318Z',fin?'#e8dcc0':'#6a5a44','stroke="#1c140a" stroke-width="2"')+(fin?P('M300 238L272 60H340L348 238Z','#fff6d0','opacity=".35"'):W('M302 234V180H346V234M302 206H346M316 180V234M330 180V234','#8b98a8',4)));
}
X.plan('labyrinthe',{
  n:'Labyrinthe',d:'La Crète, il y a très longtemps. Un fil, un monstre, et un architecte qui avait trop de temps libre. Quatre lieux.',
  start:'Le roi vous a envoyé « visiter » son labyrinthe. La grande porte s’est refermée. Une chèvre vous observe.',out:'Tel un héros !',win:'Vous sortez, le fil à la main !',
  rooms:[['cou','Cour','dans la cour','La cour, face à la mer. Au fond, l’entrée du labyrinthe.',cou],['tem','Temple','dans le temple','Le temple. La déesse regarde ailleurs.',tem],['cry','Crypte','dans la crypte','La crypte. Des signes partout, et personne pour les lire.',cry],['cen','Centre','au centre du labyrinthe','Le centre du labyrinthe. Quelqu’un respire. Fort.',cen]],
  floors:[['Dehors',['tem','cou','cry']],['Dedans',['cen']]],
  items:{amphore:['Amphore d’huile',amphore()],bouclier:['Bouclier poli',bouclier()],fil:['Fil d’Ariane',fil()]},
  enig:{trait:{t:'trait',title:'La mosaïque d’un seul trait'},pigpen:{t:'pigpen',title:'La stèle gravée',w:['ZEUS','ARIANE','THESEE','DEDALE','ICARE','MINOTAURE','LABYRINTHE','ATHENA']},domino:{t:'domino',title:'Les tablettes à points'},minotaure:{t:'minotaure',title:'Face au Minotaure',sol:['#c8b48a','#b8a478'],mur:'#3a2a14',me:()=>at(0,0,bouclier(),.9)}},
  steps:[
    ['P','cou','tem',0,'Le temple est ouvert à tous.','','Une prière d’abord. Le temple est à gauche.'],
    ['E','trait','tem','sol','La mosaïque s’illumine. La déesse vous offre une amphore d’huile.','Une mosaïque, à tracer sans lever le doigt.','','Le sol du temple porte un dessin.|Touchez la mosaïque, par terre.'],
    ['T','amphore','tem'],['P','cou','cry','amphore','Un peu d’huile dans les gonds : la crypte s’ouvre sans un bruit.','Les gonds sont rouillés depuis mille ans.','La porte de la crypte est grippée.'],
    ['E','pigpen','cry','stele','Le nom est juste. La stèle murmure : « Joue, étranger. »','Une stèle couverte d’équerres et de points.','','Une stèle porte un message.|Touchez la grande pierre gravée.'],
    ['E','domino','cry','jeu','La chaîne est complète. Le flambeau s’allume, et un bouclier apparaît dans la lumière.','Des tablettes à points, à mettre bout à bout.','Il fait trop sombre pour jouer. La stèle, peut-être ?','On vous invite à jouer.|Touchez les tablettes, sur le socle.'],
    ['T','bouclier','cry'],['~','domino'],['T','fil','cou'],['P','cou','cen','fil','Vous nouez le fil d’Ariane à la porte, et vous entrez.','Entrer là-dedans sans rien pour retrouver son chemin ? Jamais.','Il ne faut pas se perdre dans le labyrinthe.|Dans la cour, touchez « Fil d’Ariane », puis l’entrée du labyrinthe.'],
    ['U','aveugler','cen','mino','bouclier','Le Minotaure voit son reflet dans le bouclier. Il est vexé : il vous poursuit !','Le Minotaure vous bloque le passage. Il lui faudrait une distraction.','Le Minotaure n’a jamais vu son propre visage.'],
    ['E','minotaure','cen','dedale','Le Minotaure, épuisé, s’endort. La grille de l’escalier se lève.','Un pas pour vous, deux pour lui. Servez-vous des murs.','Le Minotaure garde le dédale. Il faut d’abord l’occuper.','Il faut traverser le dédale sans se faire prendre.|Touchez le plan du dédale, au mur.'],
    ['X','cen','Vous retrouvez la mer, le soleil, et la chèvre.']],
  txt:{olivier:'Un olivier, plus vieux que le roi.',chevre:'Bêêê.',statue:'La déesse, casquée. Elle a l’air de s’ennuyer.',autel:'Un autel de marbre.',vases:'Des vases. Toutes les histoires y finissent mal.',flambeau:(S,f)=>f.domino?'Une belle flamme.':'Un flambeau éteint.',masqueM:'Un masque de taureau. Assez ressemblant.',escalier:'Un escalier vers la lumière, derrière une grille.',sol:'La mosaïque brille.',stele:'La stèle se tait.',jeu:'Partie terminée.',mino:(S,f)=>f.minotaure?'Il dort comme un veau.':'Il vous cherche dans le dédale.',dedale:'Le dédale n’a plus de secret pour vous.'},
  vue:R(0,0,96,64,'#d8c49a')+W('M12 56V8H84V56H24V20H72V44H36V32H60','#7a5a30',6)+at(80,50,C(0,0,8,'#7a3a24')+W('M-6 -5Q-12 -7 -10 -14M6 -5Q12 -7 10 -14','#fff',3)+C(-3,-1,1.500,'#ffd36b')+C(3,-1,1.500,'#ffd36b'),1)+W('M4 62Q8 50 18 50T30 38Q40 38 46 38','#c8302c',2.500)
});
})();
