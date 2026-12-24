/* Évasion, lieu « Dirigeable ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,gear,hash,D}=X;
X.grad({n9a:['#8a6a4a','#3a2616'],n9b:['#5a4a42','#1c1410'],n9c:['#6a5a3a','#241c10'],n9d:['#7a3a3a','#2c1014'],n9s:['#7ab8e8','#e8d8c0']});
const G=X.portes({pas:['Passerelle','#8a6a4a'],sal:['Salon','#8a3a3a'],mac:['Machines','#5a4a42'],sou:['Soute','#6a5a3a']},D.porte('#a8743c','#3a200e',1));
const courroie=()=>E(0,0,16,9,'none','stroke="#5a3a20" stroke-width="5"')+E(0,0,16,9,'none','stroke="#a8743c" stroke-width="1.500"');
const levierL=()=>W('M0 16V-8','#8b98a8',6)+C(0,-12,7,'#d8402c','stroke="#5a100c" stroke-width="1.500"')+R(-9,13,18,6,'#59656f',2);
const casquette=()=>P('M-15 2Q-17 -14 0 -14T15 2Z','#1c2c4a','stroke="#0a1220" stroke-width="1.500"')+R(-15,1,30,5,'#d9a441',1)+P('M-13 6Q0 14 13 6L15 10Q0 18 -15 10Z','#14182a')+at(0,-6,X.SY.etoile('#d9a441'),.6);
const BA=[['la valise',()=>D.malle(-15,-12,30,26,'#8a4a2a')],['le tonneau',()=>at(0,15,D.tonneau(0,0,.68))],['la caisse',()=>D.caisse(-14,-13,28,28)],['le piano',()=>P('M-15 14V-12H6Q8 0 15 2V14Z','#24202a','stroke="#0a080c" stroke-width="1.500"')+R(-13,2,24,4,'#fff')],['le sac de courrier',()=>P('M-10 -10Q-16 14 0 15T10 -10Z','#b8b0a0','stroke="#4a4438" stroke-width="1.500"')+R(-6,-2,12,8,'#f8f1de',1)],['l’ancre',()=>W('M0 -12V12M-12 4Q-10 14 0 14T12 4M-6 -6H6','#59656f',4)+C(0,-14,3.500,'none','stroke="#59656f" stroke-width="2.500"')],['la cage',()=>R(-11,-10,22,24,'none',10,'stroke="#d9a441" stroke-width="2"')+W('M-4 -10V14M4 -10V14','#d9a441',1.500)+C(0,6,4,'#6fc0ff')],['le tapis',()=>R(-16,-6,32,14,'#8c2b4a',7,'stroke="#3a0e1c" stroke-width="1.500"')+C(-11,1,4,'#d9a441')]].map(([n,g])=>[n,g()]);
function pas(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('n9a','pan','#d9a441')+D.haut('#5a3418',14)+W('M0 26H360','#d9a441',3);
  s+=G.g(S,'sal')+G.d(S,'mac');
  s+=H(fin?'go-dehors':'vitre',74,40,214,132,P('M78 164L92 46H270L284 164Z',U('n9s'),'stroke="#5a3508" stroke-width="5"')+D.nuage(130,86,1.200)+D.nuage(226,70,.9)+(fin?P('M94 160L128 124L170 140L212 112L250 136L278 160Z','#6a9a5a')+W('M196 112V62M184 112L196 62L208 112','#4a5663',2.500)+C(196,58,4,'#ff5a4c')+W('M196 74Q150 60 110 60','#f4ead0',2):D.nuage(170,136,1.900,.7))+W('M152 46L146 164M212 46L218 164','#5a3508',4));
  s+=H('barre',150,186,66,132,W('M183 318V238','#5a3418',9)+C(183,228,27,'none','stroke="#a8743c" stroke-width="7"')+W([0,1,2,3].map(i=>`M${183-34*Math.cos(i*Math.PI/4)} ${228-34*Math.sin(i*Math.PI/4)}L${183+34*Math.cos(i*Math.PI/4)} ${228+34*Math.sin(i*Math.PI/4)}`).join(''),'#a8743c',4)+C(183,228,7,U('laiton')));
  s+=H('table',66,222,78,96,D.table(70,262,72)+R(76,250,58,12,'#f0e2bc',1,'stroke="#8a6a3a" stroke-width="1"')+C(122,250,9,U('laiton'),'stroke="#5a3508" stroke-width="1.500"')+C(122,250,6,'#fbf4e2')+W('M122 254V245','#c8281e',2));
  s+=H('commande',226,220,66,98,R(230,250,58,68,'#5a3418',3,'stroke="#24140a" stroke-width="2"')+[0,1,2].map(i=>C(243+i*16,266,6,'#fbf4e2','stroke="#d9a441" stroke-width="1.500"')).join('')+(f.levierP?at(259,240,levierL(),1):R(252,246,14,5,'#1c1008',1)));
  return s;
}
function sal(S){
  const f=S.st.f;let s=D.mur('n9d','pan','#f0c890')+D.haut('#4a1c1c',14)+D.sus(180,40,'#d9a441')+D.tapis('#5a1a2a','#d9a441');
  s+=G.d(S,'pas',1);
  s+=H('hub',74,60,132,60,at(0,0,[105,175].map(x=>C(x,90,26,U('laiton'),'stroke="#5a3508" stroke-width="2"')+C(x,90,20,U('n9s'))+at(x-4,96,D.nuage(0,0,.5,.9))).join('')));
  s+=H('tsf',84,196,120,122,D.meuble(88,246,112,70,'#6a3a1c',1)+P('M104 246V214Q104 200 144 200T184 214V246Z','#8a5a34','stroke="#2a160a" stroke-width="2"')+C(144,220,13,'#2a160a')+W('M133 220H155M136 214H152M136 226H152','#d9a441',1.500)+C(118,236,4,f.reseau?'#7dff9a':'#d9a441')+C(170,236,4,f.reseau?'#7dff9a':'#d9a441'));
  s+=H('fauteuils',214,234,80,84,P('M220 254Q220 236 252 236T284 254V292H220Z','#3f7a6a','stroke="#12302a" stroke-width="2"')+R(214,268,76,22,'#4a8a78',6)+W('M226 290V314M278 290V314','#3a200e',5));
  s+=loot(S,'casquette',252,226,1);
  return s+H('portraitC',224,60,62,80,D.cadre(230,66,50,66,'#4a5a7a')+at(255,106,D.tete({hs:0,b:1,h:'#c8c8c8',c:'#1c2c4a',hat:at(0,-20,casquette(),.95)}),.78))+H('palmier',14,214,52,104,D.plante(40,316,'#5a9a4a'));
}
function mac(S){
  const f=S.st.f,on=f.poulies;let s=D.mur('n9b','met','#0a0604','fS')+D.haut('#140c08',16)+W('M0 40H360M0 54H360','#b07a4c',6);
  s+=G.g(S,'pas',1)+G.d(S,'sou');
  s+=H('machine',74,74,218,150,R(78,78,210,142,'#2a221c',5,'stroke="#0e0a06" stroke-width="2.500"')+[[116,122,26],[180,154,30],[244,118,24]].map(([x,y,r],i)=>at(x,y,`<g ${on?`class="esc-spin${i&1?' esc-rev':''}"`:''}>${gear(r)}</g>`)).join('')+W('M116 96L180 124M116 148L172 183M180 124L244 94M186 183L244 142',f.courroie?'#a8743c':'#5a4a3a',f.courroie?4:1.500,f.courroie?'':'stroke-dasharray="3 6"'));
  s+=H('chaudiere',86,228,108,90,R(90,234,100,80,'#7a4a34',12,'stroke="#24100a" stroke-width="2.500"')+C(140,276,20,'#1c0e08','stroke="#d9a441" stroke-width="3"')+X.flame(140,288,on?1.400:.7)+[104,176].map(x=>C(x,248,6,'#fbf4e2','stroke="#d9a441" stroke-width="1.500"')).join(''));
  return s+loot(S,'levierP',224,300,1)+H('bidons',246,264,48,54,R(250,276,20,40,'#4a6a8a',3,'stroke="#101c28" stroke-width="1.500"')+R(272,284,20,32,'#a8402c',3,'stroke="#2a0c08" stroke-width="1.500"'));
}
function sou(S){
  const f=S.st.f;let s=D.mur('n9c','bois','#120c04','fS')+D.haut('#181006',16)+D.sus(180,36);
  s+=G.g(S,'mac',1);
  s+=H('lest',80,146,204,172,R(84,236,196,10,'#59656f',2)+W('M96 246V318M268 246V318','#59656f',5)+[0,1,2,3].map(i=>at(110+i*48,212,BA[[0,2,4,6][i]][1],1.400)).join('')+[0,1,2].map(i=>at(130+i*50,288,BA[[1,3,5][i]][1],1.350)).join(''));
  s+=H('filetS',90,44,120,84,W([0,1,2,3,4,5,6].map(i=>`M${92+i*19} 46L${100+i*16} 124`).join('')+[0,1,2,3].map(i=>`M${92+i*3} ${56+i*20}H${206-i*2}`).join(''),'#c9a86a',2));
  return s+loot(S,'courroie',246,126,1)+H('parachute',226,56,62,62,P('M230 86Q230 60 257 60T284 86Q276 80 270 86Q264 80 257 86Q250 80 244 86Q238 80 230 86Z','#e8e0d0','stroke="#6a5a3a" stroke-width="1.500"')+W('M230 86L257 114L284 86M244 86L257 114L270 86','#6a5a3a',1.200));
}
X.plan('dirigeable',{
  n:'Dirigeable',d:'L’équipage a sauté en parachute, le pilote aussi. Il reste vous, le vent, et un mât d’amarrage à trouver. Quatre pièces.',
  start:'Vous vous étiez endormi au salon. Au réveil : plus de capitaine, plus d’équipage. Juste des nuages.',out:'Amarrage parfait !',win:'Le dirigeable s’arrime, tout en douceur !',
  rooms:[['pas','Passerelle','sur la passerelle','La passerelle. Dehors, rien que des nuages.',pas],['sal','Salon','au salon','Le salon des passagers. Les fauteuils sont encore tièdes.',sal],['mac','Machines','aux machines','La salle des machines. Tout est à l’arrêt.',mac],['sou','Soute','dans la soute','La soute. Le chargement a glissé d’un côté.',sou]],
  floors:[['Pont supérieur',['sal','pas']],['Pont inférieur',['mac','sou']]],
  items:{casquette:['Casquette du capitaine',casquette()],courroie:['Courroie neuve',courroie()],levierP:['Manette des gaz',levierL()]},
  enig:{reseau:{t:'reseau',title:'Rebrancher la radio'},chargement:{t:'chargement',title:'Rééquilibrer la soute',it:BA,b:'Place',ub:'pl.'},poulies:{t:'poulies',title:'Les arbres d’hélice'},boussole:{t:'boussole',title:'La route du capitaine',sol:'#d8c48a'}},
  steps:[
    ['P','pas','sal',0,'Le salon est ouvert.','','Commencez par le salon : la radio y est peut-être encore.'],
    ['E','reseau','sal','tsf','« Allô ? Ici la tour. Mettez la casquette, et écoutez-moi bien. »','La radio est débranchée. Et le fil est compté.','','Il y a une radio au salon.|Touchez la radio, sur le meuble.'],
    ['T','casquette','sal'],['P','pas','mac','casquette','« À vos ordres, capitaine », dit un haut-parleur. La porte s’ouvre.','« Réservé au capitaine. »','Les machines n’obéissent qu’au capitaine.'],
    ['P','mac','sou',0,'La soute est ouverte.','','Pour les machines, il faut d’abord de quoi réparer : voyez la soute.'],
    ['E','chargement','sou','lest','L’appareil se redresse. Une courroie se décroche du plafond.','L’appareil penche. Il faut garder exactement le bon chargement.','','Le dirigeable penche : la soute est mal chargée.|Touchez les bagages, dans la soute.'],
    ['T','courroie','sou'],['U','courroie','mac','machine','courroie','La courroie est en place.','Une courroie a sauté.','Il manque une courroie à la machine.'],
    ['E','poulies','mac','machine','Les hélices tournent, et dans le bon sens ! Une manette tombe du tableau.','Avant de démarrer, il faut savoir dans quel sens tournera chaque roue.','','La machine est réparée, reste à la régler.|Touchez encore la machine.'],
    ['T','levierP','mac'],['U','levierP','pas','commande','levierP','La manette des gaz est remise. Le nez se relève.','Un trou, là où devrait se trouver la manette.','La passerelle a perdu sa manette des gaz.'],
    ['E','boussole','pas','table','Cap trouvé ! Le mât d’amarrage apparaît entre deux nuages.','Les notes du capitaine : tant de pas par ici, tant par là.','Sans moteur, inutile de tracer une route.','La route est notée sur la table des cartes.|Touchez la table, sur la passerelle.'],
    ['X','pas','Vous descendez l’échelle, casquette sur la tête. La tour vous salue.']],
  txt:{vitre:'Des nuages, à perte de vue.',barre:'La barre. Elle répond, mais où aller ?',hub:'On voit la mer, tout en bas.',fauteuils:'Un fauteuil de velours, creusé par la sieste.',portraitC:'Le capitaine. Il a l’air pressé de partir.',palmier:'Un palmier nain. Il a le mal de l’air.',chaudiere:(S,f)=>f.poulies?'La chaudière ronfle joyeusement.':'La chaudière est en veilleuse.',bidons:'De l’huile et de la graisse.',filetS:'Un filet à bagages, vide.',parachute:'Le dernier parachute. Il a un trou. Voilà pourquoi il est resté.',tsf:'« Bien joué, capitaine », dit la radio.',lest:'Le chargement est équilibré.',machine:'Les hélices tournent.',commande:'La manette est en place.',table:'La route est tracée.'},
  vue:R(0,0,96,64,'#7ab8e8')+D.nuage(16,48,.7)+D.nuage(80,14,.6)+E(48,26,36,15,'#d8b070','stroke="#6a4a1c" stroke-width="1.500"')+W('M14 26Q48 14 82 26M14 26Q48 38 82 26','#6a4a1c',1)+P('M12 26L4 14H14L22 20ZM12 26L4 38H14L22 32Z','#b3402c')+R(36,42,26,9,'#8a5a34',3)+[41,49,57].map(x=>C(x,46,2,'#ffe9a8')).join('')+W('M40 40V43M58 40V43','#6a4a1c',2)
});
})();
