/* Évasion, lieu « Grand magasin ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,hash,D}=X;
X.grad({nxa:['#c8b48a','#5a4a34'],nxb:['#8a5aa0','#2c183a'],nxc:['#5a6a74','#1a2228'],nxd:['#2c3a6a','#0c1024'],nxf:['#d8d0c4','#7a7068']});
const G=X.portes({hal:['Hall','#c8b48a'],jou:['Jouets','#8a5aa0'],res:['Réserve','#5a6a74'],vit:['Vitrines','#2c3a6a']},D.porte('#8c2b3a','#e8d8b0',1));
const lampeT=()=>`<g transform="rotate(-24)">${R(-15,-5,20,10,'#d8402c',3,'stroke="#4a100a" stroke-width="1.500"')+P('M5 -5L13 -9V9L5 5Z','#39424b')+P('M13 -9L22 -14V14L13 9Z','#fff3a0','opacity=".7"')+R(-8,-7,6,3,'#ffd36b',1)}</g>`;
const jeton=()=>C(0,0,14,'#d9a441','stroke="#6a4408" stroke-width="2"')+at(0,0,SY.etoile('#6a4408'),1.100);
const carteF=()=>R(-17,-11,34,22,'#8c2b3a',3,'stroke="#3a0e16" stroke-width="1.500"')+R(-17,-6,34,5,'#1c1c22')+at(9,5,SY.etoile('#ffd36b'),.6)+R(-13,3,12,3,'#f4ead0',1);
const mannequin=(c)=>P('M-15 60L-9 20Q-20 10 -14 -2Q-6 -10 0 -10T14 -2Q20 10 9 20L15 60Z',c,'stroke="#0005" stroke-width="1.500"')+R(-3,-18,6,9,'#f0e0d0')+E(0,-28,9,12,'#f0e0d0')+W('M0 60V78M-12 78H12','#8b98a8',3);
const nounours=(c='#c88a4a')=>C(0,8,12,c)+C(0,-8,10,c)+C(-8,-15,4.500,c)+C(8,-15,4.500,c)+E(0,-5,4.500,3.500,'#f4e0c0')+C(-3.500,-10,1.500,'#1c1008')+C(3.500,-10,1.500,'#1c1008')+C(-12,4,4.500,c)+C(12,4,4.500,c)+C(-7,18,5,c)+C(7,18,5,c);
const chariot=(k=1)=>`<g transform="scale(${k})">${P('M-13 -10H12L8 5H-9Z','none','stroke="#c9d4db" stroke-width="2.500"')+W('M-7 -10L-5 5M0 -10V5M6 -10L4 5M-11 -3H10M-13 -10L-18 -15M-9 5L-11 10H9','#c9d4db',1.800)+C(-9,13,3,'#39424b')+C(7,13,3,'#39424b')}</g>`;
function hal(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nxa','pan','#fff0d0','nxf')+D.haut('#4a3a2a',14)+D.sus(110,38,'#d9a441')+D.sus(250,38,'#d9a441');
  s+=G.g(S,'jou')+G.d(S,'vit')+G.m(S,'res',240,74,44,92);
  s+=H(fin?'go-dehors':'tambour',122,96,108,222,P('M126 318V126Q176 88 226 126V318Z','#8a6a34','stroke="#3a2a10" stroke-width="2"')+R(134,130,84,188,fin?U('aube'):'#3a5a7a')+(fin?C(176,168,14,'#fff6d8'):'')+W('M176 130V318M134 220H218','#d9a441',4)+(fin?'':W('M150 206L202 236M202 206L150 236','#c9d4db',4)+R(168,212,16,18,'#d9a441',2))+at(176,114,SY.etoile('#ffd36b'),1.200));
  s+=H('plan',72,66,64,86,D.affiche(74,68,58,78,'#fdf6e4',T(103,84,'PLAN',10,'#8c2b3a','font-weight="700"')+Array.from({length:9},(_,i)=>C(86+i%3*17,96+(i/3|0)*16,5,f.peage&&[0,1,4,5,8].includes(i)?'#4aa060':'#d8c8a0','stroke="#8a7a5a" stroke-width="1"')).join('')));
  return s+loot(S,'jeton',92,246,1)+H('caddie',66,262,54,56,at(96,296,chariot(1.350)))+H('parfums',234,234,58,84,R(238,262,50,56,'#8c2b3a',3,'stroke="#3a0e16" stroke-width="1.500"')+R(234,256,58,8,'#f4ead0',2)+[0,1,2].map(i=>R(242+i*16,242-i%2*4,10,14+i%2*4,['#ffb0c8','#8fd0e0','#ffe08a'][i],2,'stroke="#0004" stroke-width="1"')+R(245+i*16,237-i%2*4,4,5,'#d9a441')).join(''));
}
function jou(S){
  const f=S.st.f;let s=D.mur('nxb','ray','#ffd0ff','nxf')+D.haut('#1c0e28',14)+Array.from({length:9},(_,i)=>C(20+i*40,26,5,['#ff8a6a','#ffd36b','#6fc0ff','#7dffa0'][i%4])).join('')+D.tapis('#5a3a8a','#ffd36b');
  s+=G.d(S,'hal',1);
  s+=H('boites',80,196,132,122,D.table(84,254,124,'#d8a0e0')+[0,1,2].map(i=>at(110+i*36,254,P('M-13 0V-26H13V0Z',['#e0486a','#3f9ad0','#f0b03c'][i],'stroke="#0005" stroke-width="1.500"')+R(-15,-33,30,9,['#ff7a94','#6fc0f0','#ffd070'][i],2,'stroke="#0005" stroke-width="1.500"')+R(-2.500,-33,5,33,'#fff8'))).join(''));
  s+=H('rayonJ',74,60,144,96,[0,1].map(r=>D.etag(76,102+r*48,140,'#5a3a7a')+[at(98,84+r*48,nounours(['#c88a4a','#f4ead0'][r]),.9),at(142,100+r*48,R(-14,-18,28,14,['#d8402c','#3f86b8'][r],3)+R(-8,-27,14,10,'#bfe4f0',2)+C(-8,-3,5,'#1c1c22')+C(8,-3,5,'#1c1c22')),at(188,86+r*48,C(0,2,13,['#ffd36b','#7dd0a0'][r],'stroke="#0004" stroke-width="1.200"')+W('M-13 2Q0 -8 13 2M-9 -6Q0 12 9 -6','#fff',2))].join('')).join(''));
  s+=H('geant',222,176,72,142,at(258,262,nounours('#a8703c'),2.700));
  return s+loot(S,'carteF',160,204,1);
}
function res(S){
  const f=S.st.f;let s=D.mur('nxc','met','#0e161c','fS')+D.haut('#10181e',16)+D.sus(120,36)+D.sus(240,36);
  s+=G.g(S,'hal',1);
  s+=H('rayonnages',74,60,130,112,W('M78 62V172M200 62V172','#d8842c',6)+[0,1].map(r=>R(76,108+r*52,126,6,'#59656f')+[0,1,2].map(i=>D.caisse(84+i*39,76+r*52,33,32,['#a8743c','#8a6238','#b8844a'][(i+r)%3])).join('')).join(''));
  s+=H('sol',84,232,136,86,P('M84 316L104 240H202L220 316Z','#8b98a8','stroke="#c9d4db" stroke-width="2"')+W('M98 262H208M92 288H214M136 240L126 316M170 240L178 316','#59656f',1.500)+at(118,304,chariot(.9))+[[150,252],[186,276],[142,280]].map(([x,y])=>D.caisse(x,y,18,15)).join('')+C(194,252,6,'none','stroke="#e0483c" stroke-width="3"'));
  s+=H('compteur',232,128,56,72,R(236,132,48,64,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+C(260,154,13,'#fbf4e2')+W(`M260 154L${f.courant?268:252} 147`,'#c8281e',2.200)+R(246,176,28,12,f.courant?'#7dff9a':'#5a2a24',2));
  return s+loot(S,'lampeT',206,212,1)+H('gardienD',234,216,66,102,at(268,262,D.tete({hs:0,m:1,h:'#4a3420',c:'#2a3a5a',hat:P('M-15 -16Q-14 -28 0 -28T15 -16Z','#2a3a5a')+R(-17,-18,34,5,'#1c2438',2)}),1.100)+R(238,298,62,20,'#59656f',4)+T(296,226,'z z',12,'#fff'));
}
function vit(S){
  const f=S.st.f;let s=D.mur('nxd','bri','#4a5a9a','nxf')+D.haut('#0a0e20',14);
  s+=G.g(S,'hal',1);
  s+=H('theatre',80,56,150,170,R(84,60,142,160,'#e8dcc0',3,'stroke="#d9a441" stroke-width="4"')+(f.eclairer?R(90,66,130,148,'#fff6d8'):R(90,66,130,148,'#3a3a5a'))+(f.eclairer?P('M96 208V170H112V150H128V186H146V160H162V208Z','#5a6a8a','opacity=".7"'):T(155,146,'?',34,'#8a8ab0','font-weight="700"'))+D.rideau(88,62,20,156,'#8c2b3a')+D.rideau(202,62,20,156,'#8c2b3a'));
  s+=H('cubesV',92,232,126,86,D.table(96,280,118,'#7a5a3a')+(f.ombres?[[116,262],[134,262],[152,262],[134,244],[152,244],[152,226]]:[[104,262],[126,262],[148,262],[170,262],[190,262],[137,244]]).map(([x,y],i)=>R(x,y,17,17,['#8fb0c4','#a8c4dc'][i&1],2,'stroke="#14202c" stroke-width="1.500"')).join(''));
  return s+H('mannequins',236,150,62,170,at(254,232,mannequin('#c84a6a'),1)+at(284,236,mannequin('#3f8a9a'),.95))+loot(S,'clefM',206,266,1);
}
X.plan('magasin',{
  n:'Grand magasin',d:'La fermeture a sonné pendant que vous essayiez un chapeau. Quatre rayons, un gardien endormi, et une porte à tambour bien verrouillée.',
  start:'« Le magasin ferme ses portes. » Vous l’avez entendu, mais le chapeau était si beau. Maintenant, il fait nuit.',out:'Nocturne terminée !',win:'La porte à tambour tourne enfin !',
  rooms:[['hal','Hall','dans le hall','Le grand hall. La porte à tambour est fermée par une chaîne.',hal],['jou','Jouets','au rayon des jouets','Le rayon des jouets. L’ours géant a bougé. Non ?',jou],['res','Réserve','à la réserve','La réserve. Le gardien ronfle, bien droit.',res],['vit','Vitrines','dans les vitrines','Les vitrines. Deux mannequins évitent votre regard.',vit]],
  floors:[['Sous-sol',['res']],['Rez-de-chaussée',['jou','hal','vit']]],
  items:{jeton:['Jeton de chariot',jeton()],carteF:['Carte de fidélité',carteF()],lampeT:['Lampe torche',lampeT()],clefM:['Clé de la chaîne',key('#d9a441')]},
  enig:{peage:{t:'peage',title:'Le plan des rayons',u:'',pa:'Points',en:'en marquant',sol:'#b8a47a',me:()=>chariot(.7)},bonneteau:{t:'bonneteau',title:'Les boîtes surprises',nm:'la boîte',bg:'#4a2a6a',obj:()=>at(0,-4,carteF(),.75),cup:()=>P('M-17 0V-36H17V0Z','#e0486a','stroke="#5a1024" stroke-width="1.500"')+R(-20,-46,40,12,'#ff7a94',2,'stroke="#5a1024" stroke-width="1.500"')+R(-3,-46,6,46,'#fff8')},glisse:{t:'glisse',title:'Le sol ciré',sol:'#b8c4cc',roc:()=>D.caisse(-16,-16,32,32),me:()=>chariot(1.050),but:()=>at(0,0,lampeT(),.8)},ombres:{t:'ombres',title:'Le théâtre d’ombres'}},
  steps:[
    ['E','peage','hal','plan','Vous avez trouvé le bon trajet ! Un jeton tombe du chariot.','Le plan du magasin, avec les points de chaque rayon. Il faut un total exact.','','Le plan du magasin propose un jeu.|Touchez le plan, au mur du hall.'],
    ['T','jeton','hal'],['P','hal','jou','jeton','Le jeton ouvre le tourniquet du rayon des jouets.','Un tourniquet à jeton.','L’entrée du rayon des jouets se paie d’un jeton.'],
    ['E','bonneteau','jou','boites','La carte de fidélité était bien là. L’ours géant a l’air déçu.','Des boîtes surprises. L’une d’elles cache une carte.','','L’ours vous propose un tour de passe-passe.|Touchez les boîtes, sur la table.'],
    ['T','carteF','jou'],['P','hal','res','carteF','« Client fidèle : accès à la réserve. » Vraiment ?','Un lecteur de cartes.','La réserve s’ouvre avec une carte.'],
    ['E','glisse','res','sol','Quel dérapage ! Le chariot s’arrête pile devant la lampe torche.','Le sol vient d’être ciré. Un chariot, ici, ne s’arrête pas facilement.','','Quelque chose brille de l’autre côté de la réserve.|Touchez le sol ciré.'],
    ['T','lampeT','res'],['~','glisse'],['O','courant','res','compteur','Clac. Les vitrines s’éclairent, et leur porte se déverrouille.','Un compteur, dans la pénombre. Mieux vaut d’abord traverser proprement.','Le compteur commande les vitrines.'],
    ['P','hal','vit',0,'Les vitrines sont ouvertes.','Porte électrique, courant coupé.','Le courant est revenu dans les vitrines.'],
    ['U','eclairer','vit','theatre','lampeT','La lampe torche éclaire la toile : on voit des ombres !','Un petit théâtre d’ombres. Il fait trop noir derrière la toile.','Le théâtre d’ombres manque de lumière.'],
    ['~','vit','eclairer'],['E','ombres','vit','cubesV','L’ombre est parfaite. Les mannequins applaudissent. Sous les cubes, une clé !','Des cubes à empiler pour faire la bonne ombre.','Des cubes, devant une toile noire. À quoi servent-ils ?','Les cubes doivent faire la bonne ombre.|Touchez les cubes, sous le théâtre.'],
    ['T','clefM','vit'],['U','liberer','hal','tambour','clefM','La chaîne tombe. La porte à tambour fait un premier tour, pour s’échauffer.','Une grosse chaîne bloque la porte à tambour.','La chaîne du hall a un cadenas doré.'],
    ['X','hal','Un tour, deux tours, trois tours… et vous sortez, un peu étourdi. Avec le chapeau.']],
  txt:{caddie:'Un chariot. Il tire à gauche.',parfums:'Vous en essayez trois. C’était deux de trop.',rayonJ:'Des ours, des voitures, des ballons.',geant:'L’ours géant. Il a des yeux très vivants.',rayonnages:'Des cartons jusqu’au plafond.',gardienD:'Le gardien. Il dort debout, c’est tout un art.',mannequins:'Deux mannequins. L’un d’eux porte votre taille.',plan:'Le trajet est tracé.',boites:'Les boîtes sont vides.',sol:'De belles traces de roues.',compteur:'Le courant est rétabli.',theatre:'Le théâtre d’ombres est éclairé.',cubesV:'Une belle construction.',tambour:'La porte tourne.'},
  vue:R(0,0,96,64,'#1c2450')+R(8,12,80,46,'#c8b48a')+R(8,8,80,7,'#8c2b3a')+[14,30,58,74].map(x=>R(x,20,10,10,'#ffe9a8',1)).join('')+R(12,36,26,18,'#fff6d8',1)+R(58,36,26,18,'#fff6d8',1)+at(25,46,nounours(),.45)+at(71,44,cad(),.5)+R(42,32,12,26,'#3a5a7a')+W('M48 32V58','#d9a441',2)+at(48,11.500,SY.etoile('#ffd36b'),.5)+C(86,6,3,'#fff3d0')
});
function cad(){return R(-13,-10,26,22,'#c84a6a',2)+R(-3,-10,6,22,'#ffd36b')+W('M0 -10Q-10 -20 -8 -11M0 -10Q10 -20 8 -11','#ffd36b',3)}
})();
