/* Évasion, lieu « École ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,win,hash,D}=X;
X.grad({n4a:['#e8dcb0','#a08a5a'],n4b:['#a8c4a0','#4a6248'],n4c:['#8a5a3a','#3a2212'],n4d:['#7a4a5a','#2c1822'],n4f:['#b08a5a','#4a3420']});
const G=X.portes({cla:['Classe','#e8dcb0'],cou:['Couloir','#a8c4a0'],bib:['Lecture','#8a5a3a'],bur:['Direction','#7a4a5a']},D.porte('#3f7a8a','#14282e',1));
const craie=()=>`<g transform="rotate(-30)">${R(-16,-4,32,8,'#fdfdf8',3,'stroke="#a8a8a0" stroke-width="1.200"')+R(6,-4,10,8,'#ffb0c0',3)}</g>`;
const carnet=()=>R(-13,-16,26,32,'#c8402c',3,'stroke="#4a120a" stroke-width="1.500"')+R(-7,-10,14,9,'#f8f1de',1)+W('M-9 -16V16','#4a120a',2);
const livreI=()=>R(-14,-12,28,26,'#3f5fa8',2,'stroke="#14203a" stroke-width="1.500"')+X.SY.etoile('#ffd36b')+R(-14,10,28,4,'#f8f1de');
function cla(S){
  const f=S.st.f;let s=D.mur('n4a','pan','#7a5a34','n4f')+D.haut('#6a4a2a',12);
  s+=G.d(S,'cou');
  s+=H('tableau',74,42,150,104,R(76,44,146,94,'#7a4a28',4)+R(83,51,132,80,'#1f4a3a',2)+T(149,78,f.compte?'BRAVO !':'COMPTE',17,'#f4f8f0','font-weight="600"')+(f.compte?at(149,106,X.SY.etoile('#ffe08a'),1.600):T(149,108,'7 × 6 + 3 = ?',14,'#dfeade'))+R(92,138,114,5,'#5a3418'));
  s+=H('bureauM',76,214,120,104,D.bureau(80,240,112)+[0,1,2].map(i=>R(90+i*3,232-i*7,40,7,['#c8402c','#3f7a5a','#3f5fa8'][i],1)).join('')+C(160,231,8,'#d8402c')+P('M160 223q4 -8 9 -6q-2 6 -9 6Z','#4aa060'));
  s+=loot(S,'craie',176,134,1);
  s+=H('fenetreC',236,48,56,76,R(238,50,52,72,'#fbf4e2',2)+R(242,54,44,64,'#1c2c4a')+W('M264 54V118M242 86H286','#fbf4e2',3)+[[252,64],[276,72],[256,102]].map(([x,y])=>C(x,y,1.500,'#fff')).join(''));
  s+=H('squelette',14,150,50,168,W('M38 158V170M38 184V236M26 190H50M26 190L22 226M50 190L54 226M38 236L30 270L30 304M38 236L46 270L46 304','#f4f0e0',4)+C(38,172,12,'#f4f0e0')+C(34,171,3,'#1c1c22')+C(42,171,3,'#1c1c22')+W('M30 198H46M30 208H46M32 218H44','#f4f0e0',3)+W('M22 312H54','#5a3a20',5));
  return s+H('pupitres',204,252,92,66,[0,1].map(i=>R(208+i*46,266,40,7,'#c89a5a',1,'stroke="#4a3018" stroke-width="1.500"')+W(`M${214+i*46} 273V316M${242+i*46} 273V316M${212+i*46} 292H${244+i*46}`,'#3a4a54',3)).join('')+R(218,258,16,8,'#d9543c',1));
}
function cou(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('n4b','car','#2a4028','n4f')+D.haut('#2a3a2a',12)+D.sus(180,32,'#c9a04a');
  s+=G.g(S,'cla',1)+G.d(S,'bib')+G.m(S,'bur',236,74,46,96);
  s+=H(fin?'go-dehors':'grille',126,96,96,222,R(128,98,92,220,'#5a3a20',3)+(fin?R(134,104,80,214,U('aube'))+C(174,150,14,'#fff6d8','class="esc-x"')+P('M134 318L160 230H188L214 318Z','#c9b48a'):R(134,104,80,214,'#3a5a7a')+W([0,1,2,3,4].map(i=>`M${142+i*16} 104V318`).join('')+'M134 160H214M134 240H214','#1c2226',4)+R(166,196,16,22,'#d9a441',2)));
  s+=H('manteaux',66,196,56,96,R(68,200,52,7,'#5a3a20',2)+[['#d9543c',74],['#3f86b8',92],['#e8b53c',108]].map(([c,x])=>P(`M${x} 208q-5 4 -6 30l0 20h14l0 -20q-1 -26 -8 -30Z`,c,'stroke="#0005" stroke-width="1.200"')).join(''));
  s+=H('casiers',228,196,66,122,[0,1].map(i=>[0,1].map(j=>R(230+i*31,198+j*60,30,58,['#5a8aa0','#4a7a90'][i+j&1],2,'stroke="#14282e" stroke-width="1.500"')+W(`M${236+i*31} ${206+j*60}h18M${236+i*31} ${212+j*60}h18`,'#14282e',1.500)).join('')).join(''));
  return s+H('cloche',152,44,44,46,W('M174 34V48','#5a3a20',4)+P('M158 78Q162 48 174 48T190 78Z',U('laiton'),'stroke="#5a3508" stroke-width="1.500"')+C(174,82,4,'#5a3508'));
}
function bib(S){
  const f=S.st.f;let s=D.mur('n4c','bois','#1c0e06')+D.haut('#24140a',14)+D.tapis('#3f6a5a','#c9d8a0');
  s+=G.g(S,'cou',1);
  s+=H('rayon',74,44,160,146,R(74,44,160,146,'#4a2a14',3,'stroke="#1c0e06" stroke-width="2"')+[0,1,2].map(r=>Array.from({length:14},(_,i)=>{const h=30+hash(i+r*20)*8;return R(80+i*10.600,86+r*47-h,9,h,['#8c2b34','#3f5fa8','#3f7a5a','#c9a04a','#6a4a7a'][hash(i*3+r)*5|0],1)}).join('')+R(76,86+r*47,156,5,'#7a4a28')).join(''));
  s+=H('pupitreB',98,226,120,92,D.table(100,258,116)+(f.carre?at(158,246,livreI(),.01):'')+P('M120 256L128 234H190L198 256Z','#f8f1de','stroke="#6a5030" stroke-width="1.500"')+W('M144 236L140 256M174 236L178 256M125 243H193M122 250H196','#8a7a5a',1.200));
  s+=loot(S,'livre',210,244,1);
  s+=H('globe',242,214,52,104,C(268,240,20,'#4a86c0','stroke="#d9a441" stroke-width="3"')+P('M258 228Q266 222 272 230Q268 240 260 238ZM270 244Q280 240 282 248Q276 256 270 250Z','#6fae5a')+W('M268 260V310M250 314H286','#d9a441',5));
  return s+H('echelle',246,40,44,150,D.echelle(256,188,146))+H('chat',300,262,50,56,E(324,306,22,11,'#e0a04a')+C(306,296,9,'#e0a04a')+P('M299 290L300 280L306 287ZM307 287L313 281L314 291Z','#e0a04a')+W('M303 296H306M309 296H312','#3a2008',1.500)+W('M344 304Q354 296 346 286','#e0a04a',5));
}
function bur(S){
  const f=S.st.f;let s=D.mur('n4d','ray','#f0c8d8')+D.haut('#24101a',14)+D.tapis('#5a2a3a','#d9a441');
  s+=G.g(S,'cou',1);
  s+=H('calendrier',84,56,74,94,R(86,60,70,86,'#fbf4e2',3,'stroke="#8a7a5a" stroke-width="1.500"')+R(86,60,70,20,'#b3322e',3)+T(121,75,'AGENDA',11,'#fff','font-weight="700"')+Array.from({length:20},(_,i)=>R(92+i%5*12.500,86+(i/5|0)*14,9,9,f.calendrier&&i===12?'#4aa060':'#d8cba8',1)).join(''));
  s+=H('portraitD',178,54,62,82,D.cadre(182,58,54,74,'#4a5a4a')+at(209,102,D.tete({hs:3,h:'#c8c8c8',g:1,c:'#5a2a3a'}),.95));
  s+=H('bureauD',92,210,166,108,D.bureau(94,238,162,'#5a3018')+R(110,226,46,12,'#f8f1de',1)+W('M168 238V214Q180 204 190 214','#d9a441',3)+P('M182 214H200L204 226H178Z','#3f7a5a'));
  s+=H('boitier',252,64,82,70,R(256,68,74,62,'#39424b',5,'stroke="#0e1216" stroke-width="2"')+[0,1,2,3,4,5,6,7,8].map(i=>R(264+i%3*21,75+(i/3|0)*17,16,13,f.matrice?'#7dff9a':i===8?'#ffd36b':'#7a94a4',2)).join('')+C(323,122,0,'#fff'));
  s+=loot(S,'carnet',220,226,1);
  return s+H('fauteuilD',268,206,72,112,P('M276 214Q304 200 332 214V276H276Z','#2a1418','stroke="#0e0608" stroke-width="2"')+R(272,272,64,16,'#3a1c22',5)+W('M304 288V308M284 314L304 306L324 314','#59656f',4));
}
X.plan('ecole',{
  n:'École',d:'Endormi pendant la dictée, vous vous réveillez à la nuit tombée. La grille est fermée. Quatre pièces.',
  start:'Le silence vous réveille. Sur le tableau, quelqu’un a écrit : « Bonnes vacances ! »',out:'Vive les vacances !',win:'La cloche sonne : c’est la récréation !',
  rooms:[['cla','Classe','dans la classe','La classe. Les chaises sont rangées, le squelette monte la garde.',cla],['cou','Couloir','dans le couloir','Le couloir. Au bout, la grille de la cour.',cou],['bib','Lecture','dans la salle de lecture','La salle de lecture. Un chat dort dans un coin.',bib],['bur','Direction','dans le bureau de la directrice','Le bureau de la directrice. Vous n’avez rien fait, et pourtant vous vous sentez coupable.',bur]],
  floors:[['Étage',['bur']],['Rez-de-chaussée',['cla','cou','bib']]],
  items:{craie:['Craie magique',craie()],livre:['Livre en retard',livreI()],carnet:['Carnet rouge',carnet()]},
  enig:{compte:{t:'compte',title:'Le compte est bon'},carre:{t:'carre',title:'Le carré du professeur'},calendrier:{t:'calendrier',title:'L’agenda de la directrice'},matrice:{t:'matrice',title:'Le verrou à dessins'}},
  steps:[
    ['E','compte','cla','tableau','Le bon compte ! Une craie roule sur le rebord du tableau.','Le dernier exercice de l’année est resté au tableau.','','Le professeur ne laisse partir que les bons élèves.|Touchez le tableau.'],
    ['T','craie','cla'],['P','cla','cou','craie','Vous dessinez une poignée à la craie, et elle tourne !','Il n’y a pas de poignée.','La porte de la classe n’a pas de poignée. Et si on la dessinait ?'],
    ['P','cou','bib',0,'La salle de lecture est ouverte.','','La salle de lecture est au bout du couloir.'],
    ['E','carre','bib','pupitreB','Toutes les sommes tombent juste. Un livre se dégage de la pile.','Un cahier ouvert : neuf nombres, une seule somme.','','Un cahier est resté ouvert sur la table.|Touchez la table de lecture.'],
    ['T','livre','bib'],['P','cou','bur','livre','Vous rendez le livre en retard : la porte de la direction s’ouvre.','Une affichette : « Livres en retard : à rendre ici, tout de suite. »','La directrice attend un livre en retard.'],
    ['E','calendrier','bur','calendrier','C’est donc bien le premier jour des vacances ! Un carnet glisse du bureau.','L’agenda est plein de rendez-vous mal expliqués.','','Quel jour sommes-nous donc ?|Touchez l’agenda, au mur.'],
    ['T','carnet','bur'],['U','signer','bur','bureauD','carnet','Vous signez votre mot d’excuse vous-même. Un boîtier s’allume au mur.','Un encrier, un tampon, et une place pour un carnet.','Il vous faut un mot d’excuse, signé.'],
    ['E','matrice','bur','boitier','Le verrou se libère. En bas, la cloche sonne à toute volée !','Le verrou de la grille : un tableau de dessins, une case vide.','Le boîtier est éteint. Il faudrait d’abord un mot d’excuse en règle.','Le verrou de la grille se commande d’ici.|Touchez le boîtier, au mur.'],
    ['X','cou','Vous traversez la cour en courant. Deux mois de vacances !']],
  txt:{bureauM:'Le bureau du professeur, avec une pomme.',fenetreC:'La cour, sous les étoiles.',squelette:'Le squelette s’appelle Oscar. Il n’a que la peau sur les os, et encore.',pupitres:'Des prénoms gravés, sur plusieurs générations.',grille:'La grille de la cour. Son verrou se commande depuis la direction.',manteaux:'Trois manteaux oubliés.',casiers:'Des casiers. L’un d’eux sent le fromage.',cloche:'La cloche de la récréation.',rayon:'Des centaines de livres. Le règlement est au premier rang.',globe:'Un globe. Il y manque une île, la vôtre.',echelle:'L’échelle des grands lecteurs.',chat:'Le chat ouvre un œil, puis le referme.',portraitD:'Madame la directrice. Elle vous suit du regard.',fauteuilD:'Un fauteuil très confortable, interdit aux élèves.',tableau:'Bravo, dit le tableau.',pupitreB:'Le carré est complet.',calendrier:'Premier jour des vacances !',boitier:'Tout est au vert.',bureauD:'Votre mot d’excuse sèche.'},
  vue:R(0,0,96,64,'#e8dcb0')+R(12,8,72,38,'#7a4a28',2)+R(16,12,64,30,'#1f4a3a')+T(48,33,'7 × 6',15,'#fff','font-weight="700"')+R(0,52,96,12,'#b08a5a')+R(60,44,22,10,'#c89a5a')+C(18,48,6,'#d8402c')+P('M18 42q3 -6 7 -4q-2 4 -7 4Z','#4aa060')+R(34,46,14,4,'#3f5fa8')+R(35,50,14,4,'#c8402c')
});
})();
