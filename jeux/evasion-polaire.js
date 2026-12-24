/* Évasion, lieu « Base polaire ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,win,hash,D}=X;
X.grad({n2a:['#8a5a3a','#3a2014'],n2b:['#7a98a8','#2a3c48'],n2c:['#9fdcf0','#1c5a7a'],n2d:['#6a747c','#262c32'],n2f:['#c4e8f4','#5a9ab8']});
const G=X.portes({rad:['Radio','#8a5a3a'],lab:['Labo','#7a98a8'],gla:['Glacier','#9fdcf0'],gar:['Garage','#6a747c']},D.porte('#c8502a','#2a1008',1));
const pic=()=>W('M8 16L-6 -10','#8a5a34',5)+P('M-18 -4Q-8 -18 10 -14L8 -9Q-6 -11 -14 0Z','#c9d4db','stroke="#39424b" stroke-width="1.500"');
const bidon=()=>R(-11,-12,22,28,'#d9402c',3,'stroke="#4a0f0a" stroke-width="1.500"')+R(-6,-17,8,6,'#39424b',1)+W('M-7 -6L7 10M7 -6L-7 10','#ffffff88',2.500);
const pingouin=()=>E(0,4,11,17,'#1c2430')+E(0,8,7,12,'#fff')+C(0,-12,8,'#1c2430')+C(-3,-13,1.500,'#fff')+C(3,-13,1.500,'#fff')+P('M-3 -10H3L0 -5Z','#ffa03c')+W('M-6 20H-2M2 20H6','#ffa03c',3);
const stal=(y,k,d=1)=>[10,44,82,120,166,208,252,296,334].map((x,i)=>P(`M${x-13} ${y}L${x} ${y+d*(24+hash(i+k)*34)}L${x+13} ${y}Z`,'#e4f8ff','opacity=".75"')).join('');
function rad(S){
  const f=S.st.f;let s=D.mur('n2a','bois','#1c0e06')+D.haut('#2a160c')+D.sus(180,34);
  s+=G.d(S,'lab')+G.g(S,'gar');
  s+=H('horloges',74,54,144,62,R(76,56,140,58,'#3a2214',5,'stroke="#d9a441" stroke-width="1.500"')+[0,1,2].map(i=>C(102+i*44,80,18,'#fbf4e2','stroke="#1c1c22" stroke-width="2.500"')+W(`M${102+i*44} 80V68M${102+i*44} 80L${[110,146,196][i]} ${[84,72,86][i]}`,'#1c1c22',2)+R(88+i*44,102,28,8,'#d9a441',1)).join(''));
  s+=H('poste',76,206,150,112,D.bureau(78,240,146)+R(92,204,72,36,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+C(112,222,11,'#1c2226')+[0,1,2].map(i=>C(134+i*10,214,3,f.fuseaux?'#7dff9a':'#8a3a2a')).join('')+R(130,222,28,10,f.fuseaux?'#7dff9a':'#5a6673',1)+P('M176 240Q174 216 190 216T204 240Z','#1c2226')+C(190,216,7,'#8b98a8'));
  s+=loot(S,'badge',206,224,.95);
  s+=H('fenetre',230,58,60,64,R(232,60,56,60,'#c9d4db',3)+R(237,65,46,50,'#1c3a5a')+W('M237 88Q250 70 262 88T284 84','#7dffc0',4,'opacity=".7"')+P('M237 115V104Q250 98 262 104T283 102V115Z','#e8f4fa'));
  return s+H('parka',236,146,54,112,W('M240 152H288','#5a3a20',5)+P('M246 160Q262 150 280 160L286 226H240Z','#e0683c','stroke="#4a1c0a" stroke-width="2"')+W('M263 162V226','#4a1c0a',2)+P('M250 158Q263 146 277 158Q263 170 250 158Z','#f4ead8'))+H('poele',238,262,52,56,R(242,268,44,46,'#2a2a30',5,'stroke="#0e0e12" stroke-width="2"')+R(250,280,28,18,'#ff8a3c',2)+X.flame(264,296,.8));
}
function lab(S){
  const f=S.st.f;let s=D.mur('n2b','met','#14202a','fS')+D.haut('#1c2a34',16)+D.sus(120,30)+D.sus(240,30);
  s+=G.g(S,'rad',1)+G.d(S,'gla');
  s+=H('carottes',74,66,212,66,[0,1].map(r=>D.etag(76,94+r*34,208,'#59656f')+[0,1,2,3].map(i=>R(82+i*50,78+r*34,44,15,'#dff4fb',7,'stroke="#7ab0c8" stroke-width="1.500"')+R(92+i*50+r*6,78+r*34,5,15,'#8ab8cc')).join('')).join(''));
  s+=H('bascule',88,176,140,142,D.table(90,250,136,'#8b98a8')+P('M158 214L176 250H140Z','#59656f')+`<g ${A('levier','esc-turn',`transform-origin:158px 214px;transform:rotate(${f.levier?0:-9}deg);--f:rotate(-9deg)`)}>${R(102,210,112,7,'#d9a441',3)+R(108,192,24,18,'#5a7a94',2)+R(186,196,20,14,'#d9543c',2)}</g>`);
  s+=H('armoire',236,176,54,142,f.levier?R(238,180,50,136,'#101820',3,'stroke="#59656f" stroke-width="3"')+W('M240 226H286M240 270H286','#59656f',3):R(238,180,50,136,'#8b98a8',3,'stroke="#39424b" stroke-width="3"')+W('M263 182V314','#39424b',2)+C(257,248,3,'#ffd36b'))+loot(S,'pic',263,206,.95);
  return s;
}
function gla(S){
  const f=S.st.f;let s=R(0,0,360,320,U('n2c'))+R(0,300,360,120,U('n2f'))+stal(0,3)+D.monts(230,'#7ac4e0',.5,4)+W('M20 340Q120 326 200 344T350 336','#fff',3,'opacity=".6"');
  s+=G.g(S,'lab',1);
  s+=H('patin',82,204,136,112,P('M84 302L104 214Q150 196 200 214L216 302Q150 318 84 302Z','#eafaff','stroke="#7ac4e0" stroke-width="2.500"')+W('M112 236L150 226M128 268L186 250M104 290L140 282','#9fdcf0',3)+(f.glisse?'':at(190,238,bidon(),.62)));
  s+=H('luge',226,262,70,54,W('M230 308Q222 308 224 298M230 308H290M240 308V292M278 308V292','#8a2a1c',4)+R(230,284,58,8,'#c8502a',2));
  s+=loot(S,'bidon',250,268,1)+loot(S,'clef',280,270,.9);
  return s+H('pingouins',222,130,78,72,at(242,176,`<g class="esc-bob">${pingouin()}</g>`,1)+at(274,180,pingouin(),.85)+P('M224 200Q262 188 300 200L296 206H228Z','#eafaff'))+H('mammouth',96,58,110,92,P('M100 146Q96 66 152 62T204 146Z','#b8e8f8','opacity=".8"')+P('M118 134V112Q118 90 142 88Q164 80 178 98Q188 110 184 134H176V118H168V134H160V120H140V134H130V116L124 130Z','#5a4a44','opacity=".75"')+W('M124 116Q112 126 118 138','#f4ead0',4,'opacity=".8"'));
}
function gar(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('n2d','ray','#c9d4db','fS')+D.haut('#1c2226',18)+D.sus(180,34,'#d9a441');
  s+=G.g(S,'rad',1);
  s+=H(fin?'go-dehors':'volet',92,62,184,170,R(92,62,184,170,'#20282e',3)+(fin?R(98,68,172,160,'#bfe0f0')+D.monts(178,'#8ab0c8',1,2).replace('V320H0Z','V228H98Z').replace(/^<path d="M0/,'<path d="M98').replace(/L(\d+) /g,(m,x)=>`L${Math.max(98,Math.min(270,+x))} `)+R(98,196,172,32,'#fff'):R(98,68,172,160,'#8b98a8')+W([0,1,2,3,4,5,6,7,8].map(i=>`M98 ${84+i*17}H270`).join(''),'#4a5663',2)));
  s+=H('chenille',104,196,164,122,R(112,284,148,30,'#1c2024',15,'stroke="#59656f" stroke-width="3"')+[0,1,2,3].map(i=>C(130+i*37,299,10,'#59656f')).join('')+P('M112 282V254H150L166 216H236Q250 216 252 230L258 282Z','#e0a02c','stroke="#4a2c08" stroke-width="2.500"')+P('M172 224H200V250H160ZM206 224H234V250H206Z',fin?'#ffe9a8':'#22323c')+C(122,266,6,fin?'#fff3a0':'#c9d4db')+(f.plein?C(248,266,5,'#7dff9a'):C(248,266,5,'#ff5a4c')));
  s+=H('tableau',292,150,56,92,R(296,154,48,84,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+[0,1,2,3].map(i=>W(`M${304+i*11} 170q-6 14 0 28`,['#e0483c','#4a86e0','#f0c550','#4aa060'][i],3)).join('')+C(320,222,7,f.desamorcer?'#7dff9a':'#ff5a4c'));
  return s+H('outils',290,256,58,62,D.meuble(292,262,54,54,'#c8402c',3));
}
X.plan('polaire',{
  n:'Base polaire',d:'La tempête a coupé la base du monde. Il faut appeler, réchauffer l’engin à chenilles, et filer. Quatre pièces.',
  start:'La radio grésille, le vent hurle. Tout le monde a été évacué hier. Enfin, presque tout le monde.',out:'Cap au sud !',win:'L’engin à chenilles file vers la côte !',
  rooms:[['rad','Radio','dans la salle radio','La salle radio. Le poêle ronronne encore.',rad],['lab','Labo','au laboratoire','Le laboratoire. Des carottes de glace, vieilles de cent mille ans.',lab],['gla','Glacier','dans la grotte de glace','Une grotte de glace. Deux manchots vous dévisagent.',gla],['gar','Garage','au garage','Le garage. L’engin à chenilles est là, froid comme une pierre.',gar]],
  floors:[['Base',['gar','rad','lab']],['Sous la glace',['gla']]],
  items:{badge:['Badge du labo',D.badge('#4a86c0')],pic:['Piolet',pic()],bidon:['Bidon d’essence',bidon()],clef:['Clé du garage',key('#c9d4db')]},
  enig:{fuseaux:{t:'fuseaux',title:'Appeler le monde'},levier:{t:'levier',title:'La bascule à échantillons'},glisse:{t:'glisse',title:'La traversée en luge',roc:()=>P('M-15 12L-9 -8L2 -15L13 -5L15 12Z','#7ab8d4','stroke="#2a6a8a" stroke-width="2"')+W('M-4 -6L-6 8','#dff4fb',2),me:()=>R(-13,2,26,7,'#c8502a',3)+C(0,-4,7,'#2f5fa8')+C(0,-11,5,'#e2b48c'),but:()=>bidon()},desamorcer:{t:'desamorcer',title:'Le tableau de démarrage'}},
  steps:[
    ['E','fuseaux','rad','horloges','Message reçu ! Les secours vous indiquent où trouver le badge du labo : près de la radio.','Trois horloges, et des correspondants partout dans le monde.','','Pour appeler, il faut savoir l’heure qu’il est là-bas.|Touchez les horloges.'],
    ['T','badge','rad'],['P','rad','lab','badge','Bip. Le labo s’ouvre.','Un lecteur de badge clignote.','Le labo demande un badge.'],
    ['E','levier','lab','bascule','La bascule est à l’équilibre. L’armoire de sécurité se déverrouille.','Une bascule à équilibrer.','','L’armoire du labo est reliée à la bascule.|Touchez la bascule, sur la table.'],
    ['T','pic','lab'],['P','lab','gla','pic','Quelques coups de piolet, et la glace cède.','La porte est prise dans la glace.','La porte du glacier est gelée : il faudrait casser la glace.'],
    ['E','glisse','gla','patin','Vous voilà de l’autre côté. Le bidon est à vous, et une clé avec !','Sur cette glace, impossible de s’arrêter : on file jusqu’à un obstacle.','','Quelque chose de rouge brille au bout de la patinoire.|Touchez la glace, au centre.'],
    ['T','bidon','gla'],['~','glisse'],['T','clef','gla'],['P','rad','gar','clef','Le garage s’ouvre dans un nuage de givre.','Fermé à clé.','Le garage est fermé à clé.'],
    ['U','plein','gar','chenille','bidon','Le réservoir est plein.','Le réservoir est vide.','L’engin à chenilles n’a plus une goutte d’essence.'],
    ['~','gar'],['E','desamorcer','gar','tableau','Le moteur tousse, puis rugit. Le volet se lève tout seul !','Le démarreur est protégé : un seul fil est le bon, à chaque panneau.','','Le démarreur a une sécurité.|Touchez le tableau électrique, à droite du garage.'],
    ['X','gar','Vous foncez dans la neige. Les manchots font au revoir.']],
  txt:{poste:'La radio. Une voix lointaine demande : « Quelle heure est-il, chez vous ? »',fenetre:'Une aurore verte danse au-dessus de la banquise.',parka:'Un anorak orange, taille géant.',poele:'Bien chaud. On resterait volontiers.',carottes:'Des carottes de glace. À ne pas mettre dans la soupe.',armoire:(S,f)=>f.levier?'L’armoire de sécurité est ouverte.':'Une armoire de sécurité, reliée à la bascule.',luge:'Une vieille luge rouge.',pingouins:'Deux manchots. Ils n’ont rien vu, rien entendu.',mammouth:'Un mammouth pris dans la glace. Il a l’air de bien dormir.',volet:'Le volet du garage. Il s’ouvre quand le moteur tourne.',outils:'Des clés de toutes les tailles, sauf la bonne.',horloges:'Les horloges sont à l’heure.',bascule:'La bascule ne bouge plus.',patin:'La glace est rayée par votre luge.',chenille:'L’engin est prêt.',tableau:'Le voyant est vert.'},
  vue:R(0,0,96,64,'#1c3a5a')+W('M4 20Q24 4 46 18T92 10','#7dffc0',5,'opacity=".6"')+P('M0 46L18 30L34 44L54 26L76 44L96 34V64H0Z','#8ab8d0')+R(0,48,96,16,'#eaf6fb')+R(30,36,38,16,'#c8502a',3)+P('M28 37L49 26L70 37Z','#fff')+R(36,41,8,6,'#ffe08a')+R(54,41,8,11,'#5a2010')+W('M62 30V16','#c9d4db',2)+C(62,15,2.500,'#ff5a4c')+at(16,50,pingouin(),.55)+at(82,52,pingouin(),.45)
});
})();
