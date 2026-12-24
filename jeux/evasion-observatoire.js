/* Évasion, lieu « Observatoire ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,hash,D}=X;
X.grad({n5a:['#2f3f6a','#0e1428'],n5b:['#1a2450','#060a1c'],n5c:['#5a4a6a','#1e1628'],n5d:['#3f5a5a','#122022'],n5f:['#4a4a6a','#14142a']});
const G=X.portes({hal:['Hall','#2f3f6a'],arc:['Archives','#5a4a6a'],car:['Cartes','#3f5a5a'],cou:['Coupole','#2a3a7a']},D.porte('#3a4a7a','#0c1020'));
const ET=(n,k,w=360,h=150)=>Array.from({length:n},(_,i)=>C((hash(i+k)*w).toFixed(0),(hash(i*3+k)*h).toFixed(0),(.8+hash(i*7+k)).toFixed(1),'#e8eeff')).join('');
const oculaire=()=>R(-8,-15,16,14,'#39424b',2)+R(-11,-2,22,16,U('laiton'),2,'stroke="#5a3508" stroke-width="1.500"')+R(-6,-18,12,4,'#0e1216',1);
const rouleau=()=>`<g transform="rotate(-24)">${R(-17,-6,34,12,'#f4ead0',5,'stroke="#8a6a3a" stroke-width="1.500"')+R(-3,-7,6,14,'#8c2b34',1)}</g>`;
function hal(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('n5a','pie','#0a0e1c','n5f')+D.haut('#0c1020',14)+D.sus(110,36,'#d9a441')+D.sus(250,36,'#d9a441');
  s+=G.g(S,'arc')+G.d(S,'car')+G.m(S,'cou',240,62,46,92);
  s+=H('horloges',76,58,144,66,R(78,62,140,58,'#141a30',6,'stroke="#d9a441" stroke-width="2"')+[0,1,2].map(i=>C(102+i*46,86,18,'#f4f0e0')+W(`M102 86`.replace('102',102+i*46)+`V74M${102+i*46} 86L${102+i*46+[8,-7,3][i]} ${86+[4,6,-9][i]}`,'#1c1c22',2.200)+R(90+i*46,108,24,6,f.fuseaux?'#7dff9a':'#8a7a4a',1)).join(''));
  s+=H(fin?'go-dehors':'portail',138,150,84,168,P('M138 318V190Q138 150 180 150T222 190V318Z','#5a3a20')+P('M146 318V192Q146 158 180 158T214 192V318Z',fin?U('aube'):'#3a2414')+(fin?C(180,206,14,'#fff6d8'):W('M180 158V318M146 230H214','#1c0e06',3)+C(172,244,3.500,'#d9a441')+C(188,244,3.500,'#d9a441')+at(180,196,SY.astre('#d9a441'),1.200)));
  s+=H('planetaire',70,206,58,112,W('M99 316V262','#d9a441',5)+W('M82 316H116','#d9a441',5)+E(99,250,26,9,'none','stroke="#d9a441" stroke-width="2"')+C(99,244,9,'#ffcf4a')+C(76,250,5,'#e0683c')+C(122,248,6,'#5aa0e0'));
  return s+H('gardien',230,212,62,106,D.table(232,258,58)+R(240,246,30,12,'#f4ead0',1)+P('M276 258V240H286V258Z','#c8402c'))+loot(S,'clef',256,242,1);
}
function arc(S){
  const f=S.st.f;let s=D.mur('n5c','bois','#0e0a14')+D.haut('#140e1c',14)+D.sus(180,34);
  s+=G.d(S,'hal',1);
  s+=H('tiroirs',68,50,150,130,R(68,50,150,130,'#4a3018',3,'stroke="#1c0e06" stroke-width="2"')+Array.from({length:12},(_,i)=>R(74+i%4*36,56+(i/4|0)*41,32,36,'#6a4a28',2,'stroke="#2a180c" stroke-width="1.500"')+R(82+i%4*36,64+(i/4|0)*41,16,8,'#f4ead0',1)+C(90+i%4*36,82+(i/4|0)*41,2.500,'#d9a441')).join(''));
  s+=H('lumineuse',84,210,150,108,D.table(86,246,146,'#5a4a6a')+R(100,226,118,20,f.calques?'#eaf8ff':'#8a94a8',2,'stroke="#d9a441" stroke-width="1.500"')+[0,1,2].map(i=>R(108+i*34,222-i*2,28,18,'#a8c8f0',1,'opacity=".7" stroke="#3a5a8a" stroke-width="1"')).join(''));
  s+=loot(S,'rouleau',210,232,1);
  return s+H('astronome',232,58,58,86,D.cadre(236,64,50,72,'#2a2a44')+at(261,106,D.tete({hs:1,h:'#d8d8d8',b:1,c:'#4a3a6a',hat:P('M-13 -18L0 -44L13 -18Z','#3f3a7a')+at(0,-28,SY.etoile('#ffd36b'),.45)}),.85))+H('araignee',14,30,56,80,W('M40 14V72','#c9d4db',1)+C(40,78,6,'#1c1c22')+W('M34 76L26 70M34 80L26 86M46 76L54 70M46 80L54 86','#1c1c22',1.800));
}
function car(S){
  const f=S.st.f;let s=D.mur('n5d','pan','#c9d8a0','n5f')+D.haut('#0a1414',14);
  s+=G.g(S,'hal',1);
  s+=H('orrery',98,60,164,140,C(180,130,66,'#0c1430','stroke="#d9a441" stroke-width="4"')+[24,38,52].map(r=>C(180,130,r,'none','stroke="#8fb0ff" stroke-opacity=".5" stroke-width="1.500"')).join('')+C(180,130,9,'#ffcf4a')+(f.astres?[[24,'#e0683c'],[38,'#f0d090'],[52,'#5aa0e0']].map(([r,c])=>C(180,130-r,6,c)).join(''):C(204,130,6,'#e0683c')+C(156,160,6,'#f0d090')+C(146,92,6,'#5aa0e0')));
  s+=H('coffret',74,238,78,80,D.meuble(78,262,70,54,'#3a4a4a',1)+(f.astres?R(90,244,46,18,'#120a06')+P('M88 246L94 232H132L138 246Z','#8a5a34','stroke="#2a160a" stroke-width="1.500"'):R(88,240,50,22,'#8a5a34',2,'stroke="#2a160a" stroke-width="1.500"')+R(108,246,10,9,'#d9a441',1)));
  s+=loot(S,'oculaire',113,248,1);
  s+=H('mappemonde',214,220,74,98,W('M250 318V292M228 318H272','#5a3418',5)+C(250,258,32,'#c9b48a','stroke="#d9a441" stroke-width="3"')+P('M232 240Q246 230 254 242Q250 258 238 256ZM256 262Q270 256 274 268Q264 282 254 274Z','#8a6a3a'));
  return s+H('cartes',276,64,66,62,at(308,86,rouleau(),1)+at(310,104,rouleau(),1)+D.etag(280,116,60));
}
function cou(S){
  const f=S.st.f,nuit='#0a1030';let s=R(0,0,360,320,U('n5b'))+ET(50,3)+R(0,300,360,120,U('n5f'));
  s+=G.g(S,'hal',1);
  s+=H('voute',90,20,190,150,P('M92 168Q100 26 186 24T278 168Z','#4a5678','stroke="#8b98c0" stroke-width="3"')+P('M150 168Q152 40 186 26Q220 40 222 168Z',nuit)+`<g>${Array.from({length:22},(_,i)=>C(156+hash(i+9)*60,50+hash(i*5+2)*110,1+hash(i)*1.300,'#fff')).join('')}</g>`+(f.constellation?W('M166 140L178 104L200 92L208 62L188 56L178 104','#ffd36b',2)+[[166,140],[178,104],[200,92],[208,62],[188,56]].map(([x,y])=>C(x,y,3.500,'#ffe9a0')).join(''):''));
  s+=H('telescope',112,150,150,168,W('M188 316V262M188 282L156 318M188 282L220 318','#39424b',7)+`<g transform="rotate(-52 188 250)">${R(132,234,96,30,'#c9a04a',5,'stroke="#5a3508" stroke-width="2"')+R(222,230,14,38,'#bfe4f4',2,'stroke="#5a3508" stroke-width="2"')+R(110,241,24,16,'#8a6a2a',3)+(f.oeilleton?R(98,243,14,12,'#39424b',2):'')}</g>`);
  return s+H('hibou',276,196,60,76,W('M282 262H334','#5a3a20',6)+E(308,236,18,24,'#7a5a3a')+C(301,226,7,'#fff')+C(315,226,7,'#fff')+C(302,226,3.500,'#1c1008')+C(314,226,3.500,'#1c1008')+P('M305 232H311L308 238Z','#ffa03c')+P('M292 218L296 206L304 216ZM324 218L320 206L312 216Z','#7a5a3a'));
}
X.plan('observatoire',{
  n:'Observatoire',d:'Une éclipse a tout verrouillé. Le portail ne s’ouvrira que si l’on retrouve la bonne constellation. Quatre pièces.',
  start:'La coupole a tourné toute seule, puis tous les verrous ont claqué. Le gardien, lui, est parti dormir.',out:'La tête dans les étoiles !',win:'Le portail s’ouvre sur une aube toute neuve !',
  rooms:[['hal','Hall','dans le hall','Le hall de l’observatoire. Des horloges, partout des horloges.',hal],['arc','Archives','aux archives','Les archives. Mille nuits de ciel, rangées dans des tiroirs.',arc],['car','Cartes','dans la salle des cartes','La salle des cartes. Un grand planétaire occupe le mur.',car],['cou','Coupole','sous la coupole','Sous la coupole. Le ciel est là, à portée de main.',cou]],
  floors:[['Sommet',['cou']],['Rez-de-chaussée',['arc','hal','car']]],
  items:{clef:['Clé des archives',key('#b0a0e0')],rouleau:['Carte roulée',rouleau()],oculaire:['Oculaire',oculaire()]},
  enig:{fuseaux:{t:'fuseaux',title:'Les observatoires du monde',v:[['Hawaï','à Hawaï',-11],['Lima','à Lima',-6],['Canaries','aux Canaries',-1],['Paris','à Paris',0],['Le Caire','au Caire',1],['Perth','à Perth',7]]},calques:{t:'calques',title:'Les relevés transparents'},astres:{t:'astres',title:'Le grand planétaire'},constellation:{t:'constellation',title:'Le ciel de cette nuit'}},
  steps:[
    ['E','fuseaux','hal','horloges','Toutes les horloges carillonnent. Un tiroir du bureau s’ouvre : une clé !','Chaque horloge correspond à un observatoire lointain.','','Le gardien a relié son tiroir aux horloges.|Touchez les horloges.'],
    ['T','clef','hal'],['P','hal','arc','clef','Les archives s’ouvrent dans un nuage de poussière.','Fermé à clé.','Les archives sont fermées à clé.'],
    ['E','calques','arc','lumineuse','Le relevé complet apparaît. Il y avait une carte roulée dessous.','Des feuilles transparentes, sur une table lumineuse.','','Une table lumineuse attend ses feuilles.|Touchez la table, aux archives.'],
    ['T','rouleau','arc'],['P','hal','car','rouleau','Vous glissez la carte dans le tube de la porte : elle s’ouvre.','Il y a une fente ronde, de la taille d’une carte roulée.','La salle des cartes demande… une carte.'],
    ['E','astres','car','orrery','Les astres s’alignent. Le coffret s’ouvre : un oculaire !','Le grand planétaire. Il faut trouver le jour de l’alignement.','','Un coffret s’ouvre quand les astres s’alignent.|Touchez le grand planétaire.'],
    ['T','oculaire','car'],['P','hal','cou',0,'L’escalier de la coupole est ouvert.','Une voix enregistrée : « La coupole ouvrira à l’alignement des astres. »','L’alignement a libéré la coupole.'],
    ['U','oeilleton','cou','telescope','oculaire','L’oculaire s’emboîte. On voit enfin quelque chose !','Il manque l’oculaire : on ne voit rien.','Le télescope est aveugle : il lui manque une pièce.'],
    ['E','constellation','cou','voute','La constellation s’illumine. En bas, le portail se déverrouille.','Une figure est cachée parmi les étoiles.','Trop d’étoiles à l’œil nu. Il faudrait que le télescope fonctionne.','La bonne constellation est quelque part là-haut.|Touchez le ciel, dans la coupole.'],
    ['X','hal','Vous sortez au petit matin. Une dernière étoile vous fait un clin d’œil.']],
  txt:{portail:'Le portail du hall, orné d’une étoile. Il attend une constellation.',planetaire:'Un petit planétaire de table. Il est en retard de deux siècles.',gardien:'Le bureau du gardien. Son café est froid.',tiroirs:'Les nuits de 1850 à 1990, classées par humeur du ciel.',astronome:'Un astronome très sérieux, malgré le chapeau.',araignee:'Une araignée. Elle tisse une toile en forme d’étoile.',coffret:(S,f)=>f.astres?'Le coffret est ouvert.':'Un coffret, relié au planétaire par une chaînette.',mappemonde:'Une mappemonde très ancienne. « Ici, des dragons. »',cartes:'Des cartes du ciel roulées.',hibou:'Un hibou. Il connaît la réponse, mais ne dira rien.',horloges:'Les horloges sont à l’heure du monde.',lumineuse:'Le relevé est complet.',orrery:'Les astres sont alignés.',voute:'La constellation brille.',telescope:'Le télescope est pointé vers le ciel.'},
  vue:R(0,0,96,64,'#0e1640')+ET(24,5,96,40)+P('M22 56V40Q22 18 48 18T74 40V56Z','#8b98c0')+P('M42 56V20Q48 17 56 19V56Z','#0a1030')+`<g transform="rotate(-50 50 38)">${R(34,33,36,10,'#d9a441',2)}</g>`+R(14,50,68,14,'#4a5678')+R(43,54,10,10,'#ffe08a')+at(80,14,SY.lune('#fff3c8'),1.200)
});
})();
