/* Évasion, lieu « Ferme ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,win,hash,D}=X;
X.grad({n6a:['#8ac4e8','#dff0e0'],n6b:['#8a4a2a','#341a0c'],n6c:['#d8b07a','#7a5230'],n6d:['#c8b48a','#6a5230'],n6f:['#8aa84a','#3f5a24'],n6g:['#a88a5a','#4a3820']});
const G=X.portes({cou:['Cour','#8ac4e8'],mai:['Maison','#d8b07a'],gra:['Grange','#8a4a2a'],pot:['Potager','#7ab04a']},D.porte('#b3402c','#f4ead0'));
const poule=(c='#fff')=>P('M-14 0Q-18 -14 -10 -10Q-2 -2 4 -8Q6 -18 12 -16Q18 -12 14 -2Q12 12 -2 12T-14 0Z',c,'stroke="#5a4030" stroke-width="1.200"')+C(11,-11,1.500,'#1c1008')+P('M16 -11L22 -9L16 -7Z','#ffa03c')+P('M8 -17Q9 -23 12 -18Q15 -22 15 -15Z','#e0382c')+W('M-2 12V18M3 12V18','#ffa03c',2);
const vache=()=>R(-26,-14,46,26,'#fff',9,'stroke="#2a2a30" stroke-width="1.500"')+P('M-16 -14Q-6 -14 -8 -4Q-18 0 -20 -8ZM4 0Q14 -4 14 8Q4 12 2 6Z','#2a2a30')+W('M-20 12V24M-10 12V24M6 12V24M15 12V24','#fff',5)+R(16,-22,20,18,'#fff',7,'stroke="#2a2a30" stroke-width="1.500"')+E(28,-8,9,6,'#f0b0a8')+C(23,-16,1.700,'#1c1008')+C(31,-16,1.700,'#1c1008')+W('M17 -21L12 -26M35 -21L40 -26','#e8d8a8',3);
const courge=(k=1)=>`<g transform="scale(${k})">${E(-6,0,9,12,'#e8802c')+E(6,0,9,12,'#e8802c')+E(0,0,8,13,'#f0983c')+W('M0 -12Q1 -17 5 -18','#4a7a2c',3)}</g>`;
const sacG=()=>P('M-11 -8Q-17 14 0 16T11 -8Q0 -12 -11 -8Z','#d8b888','stroke="#6a4a28" stroke-width="1.500"')+W('M-9 -8H9','#6a4a28',3)+W('M0 10V-1M0 3L-4 -1M0 3L4 -1','#8a6a3a',1.800);
const botte=()=>P('M-7 -16H5V4L15 8V15H-7Z','#3f7a4a','stroke="#16301c" stroke-width="1.500"')+R(-8,-17,14,5,'#6fae5a',1);
const PR=[['la botte de foin',()=>R(-15,-9,30,20,'#e8c04a',3,'stroke="#8a6a1c" stroke-width="1.500"')+W('M-6 -9V11M6 -9V11','#8a5a1c',2)],['le tonneau',()=>at(0,14,D.tonneau(0,0,.66))],['le sac de grain',()=>at(0,0,sacG(),.85)],['les courges',()=>at(-7,3,courge(.7))+at(8,1,courge(.8))],['le bidon de lait',()=>P('M-9 -5L-6 -12H6L9 -5V14H-9Z','#c9d4db','stroke="#4a5663" stroke-width="1.500"')+R(-6,-16,12,4,'#8b98a8',1)],['la caisse de pommes',()=>D.caisse(-14,-3,28,16)+[-8,0,8].map(x=>C(x,-5,5,'#d8402c')).join('')],['le panier d’œufs',()=>P('M-14 0H14L10 14H-10Z','#a8743c','stroke="#4a2c12" stroke-width="1.500"')+[-7,0,7].map(x=>E(x,-2,4.500,6,'#fdf6e4')).join('')+W('M-12 0Q0 -24 12 0','#a8743c',2.500)],['la poule',()=>at(-2,-1,poule(),.85)]].map(([n,g])=>[n,g()]);
function cou(S){
  const f=S.st.f,fin=X.fini(S);let s=R(0,0,360,320,U('n6a'))+C(70,56,20,'#fff3b0')+D.nuage(150,50,1)+D.nuage(290,76,.8)+P('M0 230Q90 190 180 226T360 214V320H0Z','#8ab85a')+R(0,290,360,130,U('n6f'));
  s+=G.g(S,'mai')+G.d(S,'gra')+G.m(S,'pot',70,222,42,96);
  s+=H(fin?'go-dehors':'tracteur',142,176,146,142,(fin?`<g class="esc-steam">${C(232,176,7,'#fff','opacity=".7"')+C(240,164,9,'#fff','opacity=".5"')}</g>`:'')+P('M168 250V206H214V236H262V276H168Z','#d8402c','stroke="#4a100a" stroke-width="2.500"')+R(176,212,30,22,'#cfeaf6',2)+W('M236 236V204','#39424b',5)+C(184,284,30,'#24242a')+C(184,284,14,'#f0c550')+C(250,294,19,'#24242a')+C(250,294,8,'#f0c550')+R(252,244,12,12,f.famille?'#fff3a0':'#8a7a5a',2));
  s+=H('poules',110,300,74,50,at(134,326,poule())+at(168,336,poule('#c87a3c'),.8));
  return s+at(-58,12,H('puits',286,320,60,60,E(316,360,26,9,'#8b98a8')+R(290,340,52,22,'#8b98a8')+E(316,340,26,9,'#5a6673')+E(316,340,19,6,'#0e1a24')+W('M294 340V322M338 340V322','#6a4a28',4)+P('M286 326L316 308L346 326Z','#8a3a22')))+loot(S,'botte',126,290,.95);
}
function mai(S){
  const f=S.st.f;let s=D.mur('n6c','car','#f8ecd0','n6g')+D.haut('#5a3418',16)+W('M60 0V40M300 0V40','#5a3418',12);
  s+=G.d(S,'cou',1);
  s+=H('portraits',72,46,140,112,R(76,50,132,104,'#6a4a28',4,'stroke="#d9a441" stroke-width="2.500"')+R(84,58,116,88,'#e8dcb8')+[[120,82],[164,82],[104,122],[142,122],[180,122]].map(([x,y],i)=>C(x,y,13,'#fbf4e2','stroke="#8a6a3a" stroke-width="1.500"')+at(x,y+4,D.tete({hs:i%4,m:i===0,c:['#5a4a3a','#8c2b34','#3f5fa8','#3f7a4a','#a8743c'][i]}),.32)).join('')+W('M133 82H151M142 82V102M104 109V102H180V109M142 102V109','#8a6a3a',1.800));
  s+=H('cheminee',84,190,112,128,R(86,196,108,122,'#a89a88',2,'stroke="#4a4038" stroke-width="2"')+R(80,190,120,12,'#6a4a28',2)+P('M104 318V246Q140 218 176 246V318Z','#1c1210')+X.flame(140,304,1.700)+W('M118 312H162','#4a2c12',7));
  s+=H('vaisselier',222,150,66,168,R(224,152,62,164,'#8a5a34',3,'stroke="#3a2010" stroke-width="2"')+[0,1].map(r=>D.etag(228,198+r*34,54)+[0,1,2].map(i=>C(237+i*18,188+r*34,7.500,'#fbf4e2','stroke="#4a86c0" stroke-width="2"')).join('')).join('')+R(230,240,50,70,f.famille?'#1c1008':'#6a4020',2,'stroke="#3a2010" stroke-width="1.500"')+(f.famille?'':C(274,276,3,'#d9a441')));
  return s+loot(S,'clef',255,280,1)+H('chien',14,264,64,54,E(46,306,28,12,'#a8743c')+C(22,294,11,'#a8743c')+E(13,298,5,3.500,'#3a2010')+E(28,298,5,10,'#6a4020')+W('M19 292h4','#1c1008',2));
}
function gra(S){
  const f=S.st.f;let s=D.mur('n6b','bois','#1c0c04','n6g')+W('M0 60L90 0M360 60L270 0M0 64H360','#5a2c14',11);
  s+=G.g(S,'cou',1);
  s+=H('charrette',84,190,176,128,(f.chargement?[0,1,2].map(i=>at(126+i*44,224,PR[[0,2,5][i]][1],1.350)).join(''):'')+R(90,240,164,30,'#8a5a34',2,'stroke="#2a160a" stroke-width="2.500"')+W('M90 255H254M254 262L294 282','#2a160a',2)+[126,216].map(x=>C(x,286,28,'none','stroke="#5a3418" stroke-width="6"')+W([0,1,2,3].map(i=>`M${x-27*Math.cos(i*Math.PI/4)} ${286-27*Math.sin(i*Math.PI/4)}L${x+27*Math.cos(i*Math.PI/4)} ${286+27*Math.sin(i*Math.PI/4)}`).join(''),'#5a3418',3.500)+C(x,286,6,'#2a160a')).join(''));
  s+=H('foin',82,70,120,84,R(84,142,116,10,'#5a2c14')+[[88,108],[126,108],[164,108],[106,74],[146,74]].map(([x,y])=>R(x,y,36,33,'#e8c04a',4,'stroke="#8a6a1c" stroke-width="1.500"')+W(`M${x+12} ${y}v33M${x+24} ${y}v33`,'#a8801c',2)).join(''));
  s+=H('outils',214,80,70,110,W('M224 92V184M250 92V184M274 92V184','#a8743c',4)+W('M216 104V92H232V104M224 92V108','#8b98a8',3.500)+P('M242 88H258V106H242Z','#8b98a8')+W('M274 94Q258 88 260 106','#8b98a8',5));
  return s+H('vache',268,226,86,92,at(312,282,vache(),1.250))+loot(S,'sac',152,178,1.050);
}
function pot(S){
  const f=S.st.f;let s=R(0,0,360,320,U('n6a'))+D.nuage(90,60,1.100)+D.nuage(250,42,.9)+P('M0 220Q90 196 180 214T360 206V320H0Z','#6f9a4a')+W('M0 214H360M0 236H360','#c89a5a',5)+Array.from({length:10},(_,i)=>R(i*38+4,202,9,52,'#c89a5a',2)).join('')+R(0,284,360,136,'#7a5a34')+W('M0 316H360M0 350H360M0 386H360','#5a4024',5);
  s+=G.g(S,'cou',1);
  s+=H('epouvantail',74,120,86,198,W('M117 318V176M80 200H154','#8a5a34',7)+P('M88 190H146L140 256H94Z','#4a6aa8','stroke="#1c2c4a" stroke-width="2"')+C(117,164,18,'#e8c888')+P('M92 154H142L128 148V132H106V148Z','#a8743c')+C(111,162,2.500,'#1c1008')+C(123,162,2.500,'#1c1008')+W('M109 172Q117 177 125 172','#1c1008',2));
  s+=H('semis',166,212,124,104,P('M170 314L184 222H276L290 314Z','#5a4024','stroke="#3a2814" stroke-width="2"')+[0,1,2].map(r=>[0,1,2,3].map(c=>C(194+c*24,238+r*28,5,f.peage?'#6fae3a':'#f0d890')+(f.peage?W(`M${194+c*24} ${238+r*28}v-11m0 4l-5 -5m5 5l5 -5`,'#6fae3a',2):'')).join('')).join(''));
  s+=H('courges',284,238,68,80,[[300,300],[328,304],[316,278]].map(([x,y])=>at(x,y,courge(1.150))).join(''));
  return s+H('balanceP',296,150,54,84,W('M322 236V172M306 238H340M304 178H342','#d9a441',4)+P('M296 196H314Q305 206 296 196ZM332 196H350Q341 206 332 196Z','#d9a441')+W('M305 178V196M341 178V196','#d9a441',1.500))+loot(S,'manivelle',232,206,.95);
}
const mani=()=>W('M-13 12H0V-10H13','#8b98a8',6)+C(14,-10,5,'#8a5a34')+C(-14,12,4,'#39424b');
X.plan('ferme',{
  n:'Ferme',d:'Le dernier bus est passé, et le tracteur refuse de démarrer sans qu’on ait fini le travail. Quatre lieux.',
  start:'Le coq vous regarde de travers. Le fermier a laissé un mot : « Le tracteur est à vous, si le travail est fait. »',out:'En route !',win:'Le tracteur démarre du premier coup !',
  rooms:[['cou','Cour','dans la cour','La cour de la ferme. Le tracteur attend, silencieux.',cou],['mai','Maison','dans la maison','La maison. Le chien lève une oreille, puis la repose.',mai],['gra','Grange','dans la grange','La grange. Ça sent le foin et la vache.',gra],['pot','Potager','au potager','Le potager. L’épouvantail a l’air de mauvaise humeur.',pot]],
  floors:[['Bâtiments',['mai','gra']],['Dehors',['pot','cou']]],
  items:{botte:['Bottes en caoutchouc',botte()],sac:['Sac de graines',sacG()],clef:['Clé de la grange',key('#e8c04a')],manivelle:['Manivelle',mani()]},
  enig:{famille:{t:'famille',title:'La famille du fermier'},chargement:{t:'chargement',title:'La charrette du marché',it:PR,b:'Place',ub:'pl.'},peage:{t:'peage',title:'Les sillons',u:' graines',pa:'Semé',en:'en semant',sol:'#6a4a28',me:()=>at(0,0,poule(),.8)},pesees:{t:'pesees',title:'La courge truquée',nm:'courge',tok:()=>at(0,2,courge(1.050))}},
  steps:[
    ['P','cou','mai',0,'La maison n’est pas fermée. À la campagne, c’est la coutume.','','Commencez par la maison.'],
    ['E','famille','mai','portraits','Tout le monde a retrouvé sa place. Le vaisselier s’entrouvre : la clé de la grange !','L’arbre de la famille. Les photos sont tombées, il faut les remettre.','','Les portraits de famille sont en désordre.|Touchez le grand cadre.'],
    ['T','clef','mai'],['P','cou','gra','clef','La grande porte de la grange grince et s’ouvre.','Un gros cadenas.','La grange est fermée à clé.'],
    ['E','chargement','gra','charrette','La charrette est pleine, ni trop, ni trop peu. Il reste un sac de graines pour le potager.','Il faut charger la charrette, ni trop, ni trop peu.','','La charrette du marché est vide.|Touchez la charrette.'],
    ['T','sac','gra'],['~','chargement'],['T','botte','cou'],['P','cou','pot','botte','Bottes aux pieds, vous traversez la boue.','Un lac de boue. Pas sans bottes !','Le chemin du potager est plein de boue.'],
    ['U','semer','pot','epouvantail','sac','L’épouvantail se penche : « Suivez les sillons, et comptez bien vos graines. »','L’épouvantail tend la main. Il veut des graines.','L’épouvantail garde le potager. Il attend quelque chose.'],
    ['E','peage','pot','semis','Semé, sans une graine de trop. Les oiseaux sont déçus.','Des sillons, et un nombre exact de graines à semer.','L’épouvantail vous barre le chemin.','Il faut semer les sillons.|Touchez le carré de terre.'],
    ['E','pesees','pot','balanceP','C’était bien celle-là ! À l’intérieur, le fermier avait caché la manivelle.','Une balance et des courges. L’une d’elles est plus lourde : elle cache quelque chose.','Finissez d’abord les semis.','Une courge est plus lourde que les autres.|Touchez la balance, au potager.'],
    ['T','manivelle','pot'],['U','demarrer','cou','tracteur','manivelle','Un tour de manivelle, une pétarade : ça marche !','Le tracteur a besoin de sa manivelle.','Le tracteur se démarre à la manivelle.'],
    ['X','cou','Vous partez en pétaradant. Le coq, enfin, vous salue.']],
  txt:{poules:'Des poules. L’une d’elles vous juge.',puits:'Un puits. Vous criez « Oh ! », il répond « Oh ! ».',cheminee:'Un bon feu. Une soupe a mijoté là.',vaisselier:(S,f)=>f.famille?'Le vaisselier est ouvert.':'Le vaisselier est fermé. Une plaque : « Réservé à ceux qui connaissent la famille ».',chien:'Le chien dort d’un œil.',foin:'Du foin, bien au sec.',outils:'Une fourche, une pelle, une faux.',vache:'Meuh.',courges:'Des courges, toutes pareilles. Enfin, presque.',portraits:'Une belle et grande famille.',charrette:'La charrette est prête pour le marché.',semis:'Ça pousse déjà !',balanceP:'La balance a rendu son verdict.',epouvantail:'L’épouvantail a presque l’air content.'},
  vue:R(0,0,96,64,'#8ac4e8')+C(78,13,8,'#fff3b0')+P('M0 44Q30 34 60 42T96 40V64H0Z','#7ab04a')+P('M10 50V26L26 14L42 26V50Z','#b3402c')+P('M6 28L26 12L46 28L42 28L26 16L10 28Z','#f4ead0')+R(19,32,14,18,'#f4ead0')+W('M19 32L33 50M33 32L19 50','#b3402c',2)+P('M56 46V34H68V40H80V48H56Z','#d8402c')+C(61,50,7,'#24242a')+C(61,50,3,'#f0c550')+C(77,52,5,'#24242a')+C(77,52,2,'#f0c550')
});
})();
