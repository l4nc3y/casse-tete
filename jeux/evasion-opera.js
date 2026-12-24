/* Évasion, lieu « Opéra ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,D}=X;
X.grad({n1a:['#5a2430','#1c0a10'],n1b:['#4a3a2a','#1a120a'],n1c:['#7a4a5a','#2c1620'],n1d:['#3a4252','#12161e']});
const G=X.portes({sce:['Scène','#8a2a34'],fos:['Fosse','#4a3a2a'],log:['Loge','#7a4a5a'],cin:['Cintres','#3a4252']},D.porte('#7a4a28','#2a160a'));
const masque=(c='#fdf6e4')=>P('M-14 -10Q0 -17 14 -10Q16 8 0 18Q-16 8 -14 -10Z',c,'stroke="#5a4020" stroke-width="1.500"')+P('M-9 -3Q-5 -7 -2 -3Q-5 0 -9 -3ZM9 -3Q5 -7 2 -3Q5 0 9 -3Z','#1b1018')+W('M-6 7Q0 12 6 7','#1b1018',2);
const gel=()=>R(-14,-14,28,28,'#3f7fd8',2,'opacity=".85" stroke="#1c2c4a" stroke-width="3"')+W('M-9 6L6 -9','#fff',2,'opacity=".7"');
const sac=()=>P('M-10 -8Q-16 12 0 14T10 -8Q0 -14 -10 -8Z','#b89a68','stroke="#4a3418" stroke-width="1.500"')+W('M-8 -8H8','#4a3418',3);
const violon=()=>P('M0 -6Q-9 -8 -8 0Q-7 4 -5 5Q-11 7 -10 14Q-8 22 0 22T10 14Q11 7 5 5Q7 4 8 0Q9 -8 0 -6Z','#a8542a','stroke="#3a1808" stroke-width="1.500"')+W('M0 14V-24','#2a120a',3)+R(-3.500,-28,7,6,'#2a120a',1);
function sce(S){
  const f=S.st.f,fin=X.fini(S);let s=R(0,0,360,320,U('n1a'))+R(0,250,360,170,'#7a4a28')+W('M0 280H360M0 318H360M0 362H360M90 250L60 420M180 250V420M270 250L300 420','#3a200e',1.500)+D.rideau(-10,0,64,250,'#a02a38')+D.rideau(306,0,64,250,'#a02a38')+P('M0 0H360V26Q330 50 300 26Q270 50 240 26Q210 50 180 26Q150 50 120 26Q90 50 60 26Q30 50 0 26Z','#8c1e2c','stroke="#d9a441" stroke-width="3"');
  s+=G.g(S,'fos')+G.d(S,'log')+H('cordages',68,52,44,190,R(68,214,44,10,U('wood'),2)+[76,86,96,106].map((x,i)=>W(`M${x} 40V${f.cordes&&i===1?120:218}`,'#d8b070',3.500)+(f.cordes&&i===1?'':at(x,222+(i&1)*8,sac(),.5))).join(''));
  s+=H(fin?'go-dehors':'rideau',122,64,116,190,fin?R(126,68,108,184,U('aube'))+C(180,130,16,'#fff6d8')+R(150,190,60,62,'#8a7a6a')+R(170,214,20,38,'#4a3a2a')+R(122,60,116,12,'#59656f'):R(126,60,108,192,'#59656f')+W(Array.from({length:13},(_,i)=>`M126 ${74+i*14}H234`).join(''),'#2a3038',2)+T(180,162,'RIDEAU DE FER',11,'#c9d4db','font-weight="700"'));
  s+=G.m(S,'cin',254,60,34,78);
  s+=H('fauteuil',204,242,56,66,P('M210 262Q210 246 232 246T254 262V286H210Z','#b3322e','stroke="#4a0f0c" stroke-width="2"')+R(206,276,52,14,'#8c2b34',4)+W('M212 290V306M252 290V306','#d9a441',4));
  return s+H('coffreB',118,262,64,46,D.malle(120,264,60,42,'#6a3a22',f.cordes))+loot(S,'clef',150,258,.95);
}
function fos(S){
  const f=S.st.f;let s=D.mur('n1b','bois','#d9a441')+D.haut('#120a06',18)+W('M0 60H360','#7a4a1c',5);
  s+=G.g(S,'sce',1);
  s+=H('pupitre',76,176,92,142,W('M122 318V226M122 290L98 318M122 290L146 318','#2a2a30',5)+P('M82 184L122 194L162 184V230L122 240L82 230Z','#2a2a30')+P('M86 186L121 196V234L86 226ZM158 186L123 196V234L158 226Z','#f8f1de')+W('M91 196L116 202M91 204L116 210M91 212L116 218M153 196L128 202M153 204L128 210M153 212L128 218',f.mesure?'#2a7a3a':'#8a8272',1.500));
  s+=H('timbale',178,244,68,74,P('M184 258Q184 310 212 310T240 258Z','#b5673a','stroke="#3a1c0c" stroke-width="2"')+E(212,257,30,10,'#f4ead0','stroke="#8a5a1c" stroke-width="3"')+W('M190 306L184 318M234 306L240 318','#2a2a30',4));
  s+=H('violons',188,84,96,86,[0,1,2].map(i=>at(206+i*30,124,violon(),1.150)).join('')+D.etag(190,154,92));
  s+=H('etui',250,254,84,64,R(254,284,78,30,'#1c1a24',12,'stroke="#4a4458" stroke-width="2"')+(f.mesure?P('M256 286L264 256H324L332 286Z','#7a2a3a','stroke="#1c1a24" stroke-width="3"'):W('M254 296H332','#4a4458',2)+R(288,290,10,8,'#d9a441',1)));
  return s+loot(S,'masque',294,278,1)+H('photo',80,74,64,56,D.cadre(84,78,56,48,'#d8cba8')+at(100,112,D.tete({hs:2,b:1,h:'#8a8a8a',c:'#1c1c22'}),.42)+at(124,112,D.tete({hs:3,c:'#8c2b34'}),.42));
}
function log(S){
  const f=S.st.f;let s=D.mur('n1c','pan','#f0c8d0')+D.haut('#2a141c')+D.tapis('#8c2b4a','#e8b0c0');
  s+=G.g(S,'sce',1);
  s+=H('miroir',96,60,136,150,R(100,64,128,142,U('wood'),6)+R(110,74,108,122,f.memoire?'#ffe9c0':'#a8c4d0',3)+W('M118 120L150 82M128 132L176 82','#fff',4,'opacity=".5"')+[0,1,2,3,4].map(i=>C(105,80+i*27,5,f.memoire?'#fff0b0':'#8a7a5a')+C(223,80+i*27,5,f.memoire?'#fff0b0':'#8a7a5a')).join('')+[0,1,2].map(i=>C(136+i*28,69,5,f.memoire?'#fff0b0':'#8a7a5a')).join(''));
  s+=H('coiffeuse',88,216,152,102,D.meuble(92,222,144,92,'#a8684a',2)+R(86,214,156,10,'#c9885c',3)+[0,1,2].map(i=>R(112+i*16,200,8,15,['#d9543c','#e8b0c0','#4a86c0'][i],2)).join(''))+loot(S,'gel',204,200,1);
  s+=H('costumes',250,84,92,170,W('M252 92H340M256 92V318M336 92V318','#c9a04a',4)+[['#3f5fa8',262],['#d9a441',284],['#8c2b34',306]].map(([c,x])=>W(`M${x+8} 92v8`,'#c9d4db',2)+P(`M${x-2} 106L${x+8} 100L${x+18} 106L${x+22} 210H${x-6}Z`,c,'stroke="#0005" stroke-width="1.500"')).join(''));
  return s+H('bouquet',262,262,66,56,P('M284 290H306L302 316H288Z','#c9d4db')+[[282,282],[295,274],[308,282],[289,268],[303,267]].map(([x,y])=>C(x,y,8,'#e0486a')+C(x,y,3,'#ffd0dc')).join(''));
}
function cin(S){
  const f=S.st.f;let s=D.mur('n1d','bri','#0c0e14','fS')+W('M0 40H360M0 84H360','#59656f',7)+[50,130,210,290].map(x=>W(`M${x} 0V84`,'#d8b070',2)).join('');
  s+=G.g(S,'sce',1);
  s+=H('projecteur',76,196,92,122,W('M122 318V258M122 300L98 318M122 300L146 318','#2a2a30',5)+`<g transform="rotate(-18 122 238)">${R(92,220,56,38,'#39424b',5,'stroke="#0e1216" stroke-width="2"')+R(146,216,10,46,f.pose?'#3f7fd8':'#8b98a8',2)}</g>`+(f.pose?P('M160 216L226 120V226L158 250Z','#8fc0ff','opacity=".3"'):''));
  s+=H('vitrail',196,94,98,124,C(245,156,58,'#2a1a10')+C(245,156,52,f.coloriage?'#e8b53c':'#5a5a66')+[0,1,2,3,4,5].map(i=>`<g transform="rotate(${i*60} 245 156)">${P('M245 156L232 110A48 48 0 0 1 258 110Z',f.coloriage?['#d9543c','#3f86b8','#e8b53c'][i%3]:'#7a7a86','stroke="#2a1a10" stroke-width="3"')}</g>`).join('')+C(245,156,14,f.coloriage?'#fff0b0':'#8a8a96','stroke="#2a1a10" stroke-width="3"'));
  s+=H('levier',256,238,64,80,R(262,268,50,48,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+`<g ${A('levier','esc-turn',`transform-origin:287px 284px;transform:rotate(${f.levier?46:-30}deg);--f:rotate(-30deg)`)}>${W('M287 284V248','#c9d4db',6)+C(287,246,7,'#d9543c')}</g>`+C(287,284,7,'#8b98a8'));
  return s+H('nuages',176,252,70,62,at(210,282,D.nuage(0,0,1.100,1))+W('M196 252V268M224 252V266','#d8b070',2));
}
X.plan('opera',{
  n:'Opéra',d:'La représentation est finie, le rideau de fer est tombé, et tout le monde est parti sans vous. Quatre pièces.',
  start:'Les applaudissements se sont tus depuis longtemps. Vous étiez assoupi derrière le décor : le rideau de fer est baissé.',out:'Bravo !',win:'Le rideau se lève, et vous saluez !',
  rooms:[['sce','Scène','sur la scène','La scène, immense et vide. Les cordages pendent côté jardin.',sce],['fos','Fosse','dans la fosse d’orchestre','La fosse d’orchestre. Les violons dorment sur leur étagère.',fos],['log','Loge','dans la loge','La loge de la cantatrice. Ça sent la poudre et les roses.',log],['cin','Cintres','dans les cintres','Les cintres, tout là-haut. Ne regardez pas en bas.',cin]],
  floors:[['Sous le toit',['cin']],['Plateau',['sce','log']],['Dessous',['fos']]],
  items:{clef:['Clé de la fosse',key('#e0a04a')],masque:['Masque de comédie',masque()],gel:['Filtre bleu',gel()]},
  enig:{cordes:{t:'cordes',title:'Les cordages du décor',haut:'poulie',bas:()=>sac()},mesure:{t:'mesure',title:'La partition trouée'},memoire:{t:'memoire',title:'La grille de maquillage'},coloriage:{t:'coloriage',title:'La rosace de verre'}},
  steps:[
    ['E','cordes','sce','cordages','Un sac de sable descend tout doucement et soulève le couvercle de la malle.','Des cordes emmêlées, chacune tenue par une poulie.','','La malle s’ouvrira peut-être si le bon contrepoids descend.|Touchez les cordages, à gauche de la scène.'],
    ['T','clef','sce'],['P','sce','fos','clef','La petite porte de la fosse s’ouvre.','Fermée à clé.','La fosse d’orchestre est fermée à clé.'],
    ['E','mesure','fos','pupitre','La musique est juste ! L’étui du premier violon s’ouvre d’un déclic.','Une partition : quelqu’un a gommé des notes.','','Le chef a laissé sa partition sur le pupitre.|Touchez le pupitre, dans la fosse.'],
    ['T','masque','fos'],['P','sce','log','masque','Vous montrez le masque : la porte de la loge reconnaît un artiste.','Une plaque dit : « Artistes masqués seulement ».','La loge n’accepte que les artistes masqués.'],
    ['E','memoire','log','miroir','Les ampoules du miroir s’allument toutes. Un filtre bleu glisse sur la coiffeuse.','Le miroir garde une grille de dessins à retenir.','','Le miroir de la loge attend qu’on se souvienne.|Touchez le miroir.'],
    ['T','gel','log'],['P','sce','cin',0,'L’échelle des cintres est libre.','L’échelle est bloquée. On dirait qu’il manque quelque chose à faire là-haut.','Il est temps de monter dans les cintres.'],
    ['U','pose','cin','projecteur','gel','Un beau faisceau bleu éclaire la rosace.','Le projecteur éclaire trop fort : il lui faut un filtre.','La rosace est invisible sans un bon éclairage.'],
    ['E','coloriage','cin','vitrail','La rosace brille de toutes ses couleurs. Le verrou du levier saute.','Il faut recolorer la rosace, sans jamais mettre deux fois la même couleur côte à côte.','On ne distingue rien : il fait trop sombre.','La rosace a perdu ses couleurs.|Touchez la rosace, dans les cintres.'],
    ['O','levier','cin','levier','Le contrepoids plonge. En bas, le rideau de fer remonte en grondant !','Le levier est verrouillé.','Le levier commande le rideau de fer.'],
    ['X','sce','Vous passez sous le rideau de fer. La salle vide vous fait une ovation.']],
  txt:{rideau:'Le rideau de fer. Il pèse des tonnes et se commande depuis les cintres.',fauteuil:'Un trône de théâtre, en carton doré.',coffreB:(S,f)=>f.cordes?'La malle aux accessoires est ouverte.':'Une malle fermée. Une corde est attachée au couvercle.',timbale:'Boum. Trop fort. Vous sursautez.',violons:'Trois violons. Le quatrième est dans son étui.',etui:(S,f)=>f.mesure?'L’étui est ouvert.':'L’étui est fermé. Il s’ouvre, dit l’étiquette, « quand la musique est juste ».',photo:'Le chef d’orchestre et la cantatrice, fâchés depuis 1987.',coiffeuse:'Des rouges à lèvres et beaucoup de poudre.',costumes:'Un prince, un soleil, un cardinal.',bouquet:'Des roses. La carte dit : « À la seule vraie voix. »',nuages:'Un nuage de contreplaqué, suspendu à deux ficelles.',vitrail:'La rosace illumine les cintres.',pupitre:'La partition est complète.',miroir:'Vous êtes très bien.',projecteur:'Le faisceau bleu tremble un peu.',cordages:'Les cordages sont en ordre.',levier:'Le levier est baissé.'},
  vue:R(0,0,96,64,'#3a1018')+R(0,50,96,14,'#7a4a28')+P('M0 0H22Q18 30 6 52H0ZM96 0H74Q78 30 90 52H96Z','#b3262e')+P('M0 0H96V9Q84 17 72 9Q60 17 48 9Q36 17 24 9Q12 17 0 9Z','#8c1e2c')+P('M34 24Q48 18 62 24Q64 42 48 50Q32 42 34 24Z','#fdf6e4')+P('M39 32Q43 28 46 32Q43 35 39 32ZM57 32Q53 28 50 32Q53 35 57 32Z','#2a1018')+W('M42 40Q48 45 54 40','#2a1018',2.500)
});
})();
