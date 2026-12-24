/* Évasion, lieu « Atelier du Père Noël ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,gear,hash,D}=X;
X.grad({npa:['#8a3a30','#3a1210'],npb:['#3f6a4a','#14281c'],npc:['#7a5a3a','#2c1c10'],npd:['#2a3a6a','#0c1228'],npf:['#a87a4a','#4a2e18'],nps:['#e8f2fa','#a8c4d8']});
const G=X.portes({ate:['Atelier','#8a3a30'],pos:['Courrier','#3f6a4a'],eta:['Étable','#7a5a3a'],han:['Traîneau','#2a3a6a']},D.porte('#2f7a4a','#f4ead0'));
const cadeau=(c='#c8302c',r='#ffd36b',k=1)=>`<g transform="scale(${k})">${R(-14,-9,28,23,c,2,'stroke="#0005" stroke-width="1.500"')+R(-16,-13,32,8,c,2,'stroke="#0005" stroke-width="1.500"')+R(-3,-13,6,27,r)+W('M0 -13Q-11 -23 -9 -14Q-6 -12 0 -13Q11 -23 9 -14Q6 -12 0 -13',r,2.800)}</g>`;
const lettre=()=>R(-16,-11,32,22,'#fdf6e4',2,'stroke="#8a6a3a" stroke-width="1.500"')+W('M-16 -11L0 3L16 -11','#8a6a3a',1.500)+C(8,4,4,'#c8302c');
const carotte=()=>`<g transform="rotate(35)">${P('M-5 -9Q0 -13 5 -9L1 16Q0 18 -1 16Z','#f0803c','stroke="#8a3a10" stroke-width="1.200"')+W('M0 -11V-19M-1 -11L-6 -18M1 -11L6 -18','#4aa060',2.800)}</g>`;
const grelot=()=>C(0,2,12,U('laiton'),'stroke="#5a3508" stroke-width="1.500"')+W('M-9 4H9M0 4V12','#5a3508',2.500)+C(0,-12,4,'none','stroke="#5a3508" stroke-width="2.500"');
const lutin=(c='#3f8a4a')=>at(0,0,D.tete({c,hs:0,h:'#c8702c',hat:P('M-14 -16Q0 -26 14 -16L10 -40L20 -46Z',c)+C(20,-46,4,'#fff')+R(-15,-19,30,6,'#fff',3)}));
const renne=(n)=>E(0,0,30,17,'#a8743c','stroke="#4a2c12" stroke-width="1.500"')+W('M-20 12V38M-10 14V38M12 14V38M21 12V38','#8a5a2c',6)+P('M20 -6L28 -30L40 -26L34 0Z','#a8743c')+E(42,-32,13,9,'#b8844a','stroke="#4a2c12" stroke-width="1.200"')+C(54,-31,n?5:3,n?'#ff3a2c':'#2a160a')+(n?C(54,-31,12,'#ff3a2c','opacity=".3"'):'')+C(42,-35,1.800,'#1c1008')+W('M34 -39L28 -56M31 -48L22 -52M38 -40L42 -58M40 -50L50 -54','#e8d8b0',2.800)+P('M-29 -8L-36 -4L-28 2Z','#fff');
const guir=(y)=>W(`M0 ${y}`+[0,1,2,3].map(i=>`Q${i*90+45} ${y+26} ${i*90+90} ${y}`).join(''),'#2f7a4a',6)+Array.from({length:12},(_,i)=>C(i*30+15,y+13*Math.abs(Math.sin((i*30+15)*Math.PI/90))+2,4,['#ff5a4c','#ffd36b','#6fc0ff'][i%3])).join('');
const BO=[c=>cadeau(c),c=>C(0,2,12,c,'stroke="#0005" stroke-width="1.500"')+W('M-11 0H11','#fff8',2.500)+R(-3,-14,6,5,'#d9a441'),c=>P(star(15),c,'stroke="#0005" stroke-width="1.500"'),c=>W('M3 14V-4Q3 -14 -6 -14T-13 -5','#fff',7)+W('M3 14V-4Q3 -14 -6 -14T-13 -5',c,7,'stroke-dasharray="5 6"'),c=>P('M-10 -14H3V2L14 6V14H-10Z',c,'stroke="#0005" stroke-width="1.500"')+R(-12,-16,17,7,'#fff',3)];
function ate(S){
  const f=S.st.f;let s=D.mur('npa','bois','#1c0806','npf')+D.haut('#3a1410',12)+guir(12);
  s+=G.g(S,'pos')+G.d(S,'han');
  s+=H('tapisR',72,212,218,106,R(76,262,210,13,'#2a3038',6)+Array.from({length:9},(_,i)=>C(88+i*23.500,268.500,5,'#8b98a8')).join('')+R(92,275,8,43,'#4a2c12')+R(262,275,8,43,'#4a2c12')+at(114,248,cadeau('#3f86b8','#fff'))+at(166,248,cadeau('#c8302c','#ffd36b',1.150))+at(222,248,cadeau('#4aa060','#ffd36b'))+(f.poulies?at(262,250,cadeau('#a060c0','#fff',.8)):''));
  s+=H('roues',80,64,150,110,R(84,68,142,102,'#2a1410',5,'stroke="#d9a441" stroke-width="2.500"')+[[116,104,22],[160,132,25],[200,98,18]].map(([x,y,r],i)=>at(x,y,`<g ${f.poulies?`class="esc-spin${i&1?' esc-rev':''}"`:''}>${gear(r)}</g>`)).join('')+W('M116 82L160 107M116 126L145 150M160 107L200 80M178 148L212 112','#8a5a34',3));
  s+=H('oursons',240,96,50,94,D.etag(236,186,56)+at(264,164,C(0,6,14,'#a8743c')+C(0,-12,11,'#a8743c')+C(-9,-20,5,'#a8743c')+C(9,-20,5,'#a8743c')+E(0,-9,5,4,'#e8c898')+C(-4,-14,1.700,'#1c1008')+C(4,-14,1.700,'#1c1008')));
  return s+loot(S,'lettre',194,240,1);
}
function pos(S){
  const f=S.st.f;let s=D.mur('npb','pan','#c9e0b0','npf')+D.haut('#14281a',12)+D.sus(180,38,'#c8302c')+D.tapis('#a8302c','#f4ead0');
  s+=G.d(S,'ate',1)+G.g(S,'eta');
  s+=H('casiersP',72,54,150,104,R(74,56,146,100,'#7a4a28',3,'stroke="#2a160a" stroke-width="2"')+Array.from({length:15},(_,i)=>R(80+i%5*27.500,62+(i/5|0)*31,24,27,'#3a2010',1)+(hash(i)>.3?R(83+i%5*27.500,72+(i/5|0)*31,18,15,'#fdf6e4',1)+C(92+i%5*27.500,80+(i/5|0)*31,2.500,'#c8302c'):'')).join(''));
  s+=H('bureauP',84,200,140,118,D.bureau(88,242,132,'#8a5230')+[0,1,2,3].map(i=>R(100+i*3,236-i*5,46,6,'#fdf6e4',1,'stroke="#a88a5a" stroke-width="1"')).join('')+at(186,214,lutin(),.8));
  s+=H('sacP',226,232,64,86,P('M236 256Q222 316 258 316T282 256Q258 246 236 256Z','#c8302c','stroke="#5a100c" stroke-width="2"')+W('M238 258H280','#fff',7)+R(246,240,18,16,'#fdf6e4',1)+R(256,236,18,18,'#fdf6e4',1));
  return s+loot(S,'carotte',150,226,1)+H('carteP',232,62,60,84,D.affiche(236,66,52,74,'#8fd0f0',C(262,92,18,'#fff')+C(262,116,22,'#fff')+C(256,88,1.800,'#1c1c22')+C(268,88,1.800,'#1c1c22')+P('M261 92L272 95L261 96Z','#f0803c')+R(250,68,24,8,'#1c1c22')));
}
function eta(S){
  const f=S.st.f;let s=D.mur('npc','bois','#1a0e06','npf')+W('M0 56L90 0M360 56L270 0M0 60H360','#4a2c14',11)+D.sus(180,52);
  s+=G.d(S,'pos',1);
  s+=H('renneR',68,184,126,134,at(118,276,`<g ${A('nourrir','esc-salut')}>${renne(f.nourrir)}</g>`,1.080));
  s+=H('cadresE',74,74,140,72,D.cadre(82,82,54,54,'#dfeaf0')+D.cadre(154,82,54,54,'#dfeaf0')+[109,181].map((x,k)=>at(x,118,D.sapin(0,12,.5,'#2f6a4a',1))+C(x-14,96,4,k?'#ffd36b':'#fff')+C(x+15,124,4,'#c8302c')).join(''));
  s+=H('mangeoire',214,248,78,70,P('M218 268H288L278 300H228Z','#7a4a28','stroke="#2a160a" stroke-width="2"')+W('M234 300L228 318M272 300L278 318','#5a3418',5)+W('M224 268q8 -12 14 -2q8 -14 14 0q8 -12 14 0q6 -10 14 0','#e8c04a',5));
  return s+loot(S,'grelot',252,238,1)+H('foinE',14,254,58,64,R(18,282,48,34,'#e8c04a',4,'stroke="#8a6a1c" stroke-width="1.500"')+R(24,258,36,26,'#e8c04a',4,'stroke="#8a6a1c" stroke-width="1.500"')+W('M34 282V316M50 282V316M36 258V284','#a8801c',2));
}
function han(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('npd','met','#8fb0e8','nps')+D.haut('#0c1430',14)+guir(14);
  s+=G.g(S,'ate',1);
  s+=H(fin?'go-dehors':'porteH',100,52,170,170,R(104,56,162,162,'#4a2c18',4)+(fin?R(112,64,146,150,'#0c1440')+`<g class="esc-seul">${C(222,96,18,'#fff6d8')}</g>`+Array.from({length:16},(_,i)=>C((116+hash(i)*138).toFixed(0),(70+hash(i+9)*90).toFixed(0),1.400,'#fff')).join('')+P('M112 214V186L150 170L190 188L226 172L258 188V214Z','#e8f2fa'):R(112,64,72,150,'#2f7a4a')+R(186,64,72,150,'#2f7a4a')+W('M116 68L180 210M180 68L116 210M190 68L254 210M254 68L190 210','#f4ead0',4)));
  s+=H('traineau',96,206,164,112,(f.charger?at(214,232,P('M-26 30Q-34 -22 0 -26T26 30Z','#a8743c','stroke="#4a2c12" stroke-width="2"')+W('M-14 -20H14','#4a2c12',4))+at(168,236,cadeau('#4aa060','#ffd36b',.9)):'')+P('M112 246Q104 226 122 226Q136 228 138 246H236Q250 246 250 226L262 224Q266 286 234 286H142Q116 286 112 246Z','#c8302c','stroke="#5a100c" stroke-width="2.500"')+W('M122 252H246','#ffd36b',3)+W('M100 296Q92 312 112 312H256Q272 312 272 300M144 286V312M228 286V312','#d9a441',5)+[136,170,204].map(x=>at(x,266,grelot(),.5)).join(''));
  return s+H('emballage',284,196,66,122,D.table(284,254,62,'#8a5230')+at(314,238,cadeau('#fdf6e4',f.cube?'#c8302c':'#c8b48a'),1.050));
}
X.plan('noel',{
  n:'Atelier de Noël',d:'Le pôle Nord, à quelques heures du grand départ. Vous êtes entré pour regarder : la porte s’est refermée. Quatre pièces.',
  start:'Des grelots, une odeur de pain d’épices… et un verrou qui claque. Le seul moyen de sortir, c’est le traîneau.',out:'Joyeux Noël !',win:'Le traîneau s’envole au-dessus des sapins !',
  rooms:[['ate','Atelier','dans l’atelier','L’atelier des jouets. Le tapis roulant est à l’arrêt.',ate],['pos','Courrier','au bureau du courrier','Le bureau du courrier. Un lutin est enfoui sous les lettres.',pos],['eta','Étable','dans l’étable','L’étable. Un renne vous renifle les poches.',eta],['han','Traîneau','au hangar du traîneau','Le hangar. Le traîneau rouge brille dans la pénombre.',han]],
  floors:[['Pôle Nord',['eta','pos','ate','han']]],
  items:{lettre:['Lettre égarée',lettre()],carotte:['Carotte',carotte()],grelot:['Grelot d’or',grelot()]},
  enig:{poulies:{t:'poulies',title:'La machine à jouets'},anagramme:{t:'anagramme',title:'Les lettres mélangées',m:[['LUTIN','Il fabrique les jouets.'],['SAPIN','On le couvre de boules.'],['NEIGE','Elle tombe sans faire de bruit.'],['CADEAU','On déchire son papier.'],['RENNE','Il tire le traîneau.'],['CHEMINEE','Le chemin le plus court, mais le plus sale.'],['GUIRLANDE','Elle clignote, quand elle veut bien.'],['PANTOUFLES','On les laisse au pied de l’arbre.']]},differences:{t:'differences',title:'Les deux images du calendrier',it:BO,bg:'#dfeaf0'},cube:{t:'cube',title:'Les boîtes à plier'}},
  steps:[
    ['E','poulies','ate','roues','La machine repart ! Une lettre tombe du tapis roulant.','La machine à jouets. Dans quel sens tourne chaque roue ?','','La machine à jouets est à l’arrêt.|Touchez les roues, au mur.'],
    ['T','lettre','ate'],['P','ate','pos','lettre','« Une lettre ! Entrez, entrez ! »','« Entrée du courrier uniquement. »','Le courrier n’ouvre qu’aux lettres.'],
    ['E','anagramme','pos','bureauP','« Tout s’éclaire ! » Le lutin vous offre sa carotte de midi.','Le lutin a renversé ses lettres. Tous les mots sont mélangés.','','Le lutin du courrier est débordé.|Touchez le bureau du lutin.'],
    ['T','carotte','pos'],['P','pos','eta',0,'L’étable est ouverte. Quelqu’un a senti la carotte.','Quelqu’un gratte derrière la porte. Il doit avoir faim.','Une carotte, une étable…'],
    ['U','nourrir','eta','renneR','carotte','Le renne croque la carotte. Son nez s’allume !','Le renne boude, le nez éteint.','Le renne a faim.'],
    ['E','differences','eta','cadresE','Toutes les différences sont trouvées. Un grelot roule dans la mangeoire.','Deux images qui se ressemblent beaucoup.','Il fait trop sombre pour bien voir ces images.','Le nez du renne éclaire enfin les deux images.|Touchez les images, au mur de l’étable.'],
    ['T','grelot','eta'],['P','ate','han','grelot','Le grelot tinte : le hangar reconnaît la musique et s’ouvre.','Pas de serrure, mais une oreille dessinée sur la porte.','La porte du hangar a l’oreille musicale.'],
    ['E','cube','han','emballage','Les boîtes sont pliées dans le bon sens.','Des boîtes à plier. Que verra-t-on en face ?','','Il reste des cadeaux à emballer.|Touchez la table, à droite du hangar.'],
    ['O','charger','han','traineau','La hotte est pleine. Dehors, le renne s’impatiente.','Le traîneau est vide. Il manque les derniers cadeaux.','Les cadeaux sont prêts : au traîneau.'],
    ['X','han','Le renne au nez rouge s’élance. En bas, les lutins agitent leurs bonnets.']],
  txt:{tapisR:(S,f)=>f.poulies?'Les cadeaux défilent.':'Le tapis roulant est arrêté.',oursons:'Un ourson, à qui il manque un ami.',casiersP:'Des lettres du monde entier, triées par gentillesse.',sacP:'Des lettres, encore des lettres.',carteP:'Une carte postale signée « Frosti, votre bonhomme ».',mangeoire:'Du foin tout frais.',foinE:'Du foin pour toute la nuit.',porteH:'Les grandes portes du hangar.',roues:'La machine tourne rond.',bureauP:'Le lutin trie en sifflotant.',cadresE:'Vous connaissez ces images par cœur.',renneR:'Son nez brille comme un phare.',emballage:'Un paquet parfait.',traineau:'Le traîneau est prêt.'},
  vue:R(0,0,96,64,'#1c2c5a')+C(76,14,9,'#fff6d8')+[[10,10],[26,18],[48,8],[60,22],[14,30],[88,32]].map(([x,y])=>C(x,y,1.500,'#fff')).join('')+P('M0 48Q30 40 60 48T96 46V64H0Z','#e8f2fa')+at(18,56,D.sapin(0,0,.42,'#2f6a4a',1))+at(82,58,D.sapin(0,0,.36,'#2f6a4a',1))+at(50,44,cadeau('#c8302c','#ffd36b',1.250))
});
})();
