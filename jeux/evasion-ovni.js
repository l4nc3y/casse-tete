/* Évasion, lieu « Soucoupe volante ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,hash,D}=X;
X.grad({nva:['#3a2a6a','#0e0824'],nvb:['#1c5a5a','#06201e'],nvc:['#5a2a6a','#180822'],nvd:['#1c2a5a','#04081c'],nvf:['#4a4a7a','#14142c']});
const G=X.portes({sas:['Sas','#3a2a6a'],lab:['Labo','#1c5a5a'],ser:['Serre','#5a2a6a'],pil:['Pilotage','#1c2a5a']},{f:'#1a1034',leaf:(y,w,h)=>R(0,y,w,h,'#8a7ad0',2)+P(`M0 ${y+h*.5}L${w} ${y+h*.4}V${y+h*.46}L0 ${y+h*.56}Z`,'#1a1034')+C(w/2,y+h*.2,7,'#7dffd0')+C(w/2,y+h*.78,4,'#ff8ad0')});
const alien=(c='#7ad87a',o=0)=>E(0,-6,15,18,c)+P('M-9 10Q-14 34 -9 40H9Q14 34 9 10Z',c)+E(-6,-6,5,7.500,'#10101c','transform="rotate(-18 -6 -6)"')+E(6,-6,5,7.500,'#10101c','transform="rotate(18 6 -6)"')+C(-7,-9,1.500,'#fff')+C(5,-9,1.500,'#fff')+W(o?'M-4 5Q0 9 4 5':'M-3 6H3','#2a5a2a',1.800)+W('M-7 -21L-11 -31M7 -21L11 -31',c,2.500)+C(-11,-32,3,'#ffd36b')+C(11,-32,3,'#ffd36b')+W('M-10 16L-20 26M10 16L20 26',c,4);
const cristal=(c='#7dffd0')=>P('M0 -17L9 -5L5 16H-5L-9 -5Z',c,'stroke="#0e4a3a" stroke-width="1.500"')+W('M0 -17V16M-9 -5H9','#fff',1.200,'opacity=".7"');
const disque=()=>E(0,2,17,8,'#c0b0ff','stroke="#3a2a7a" stroke-width="1.500"')+E(0,-1,9,6,'#7dffd0','stroke="#0e4a3a" stroke-width="1.200"')+[-10,0,10].map(x=>C(x,6,1.800,'#ffd36b')).join('');
const graine=()=>E(0,2,9,13,'#ff8ad0','stroke="#5a1444" stroke-width="1.500"')+W('M0 -11Q2 -18 10 -17','#7ad87a',3)+C(-3,-2,2,'#fff','opacity=".7"')+C(3,6,1.800,'#ffd0f0');
const lueurs=(y,c)=>Array.from({length:9},(_,i)=>R(8+i*42,y,22,5,c,2)).join('');
function sas(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nva','ray','#c0b0ff','nvf')+D.haut('#120a2a',16)+lueurs(24,'#7dffd0');
  s+=G.g(S,'lab')+G.d(S,'ser');
  s+=H('panneauM',74,60,96,96,D.ecran(82,68,80,80,'#0a1024',Array.from({length:9},(_,i)=>at(97+i%3*25,83+(i/3|0)*25,i>7&&!f.matrice?T(0,6,'?',17,'#ffd36b','font-weight="700"'):[P('M0 -7L7 6H-7Z',['#ffd36b','#6fc0ff','#ff8a6a'][i%3]),C(0,0,7,['#6fc0ff','#ff8a6a','#ffd36b'][i%3]),R(-6,-6,12,12,['#ff8a6a','#ffd36b','#6fc0ff'][i%3])][i/3|0])).join('')));
  s+=H(fin?'go-dehors':'rayon',104,206,152,112,E(180,306,66,12,fin?'#dfffe8':'#2a2a4a','stroke="#7dffd0" stroke-width="3"')+(fin?P('M126 302L160 206H200L234 302Z','#7dffd0','opacity=".45"')+at(180,288,P('M-34 6Q-16 -10 0 -2T34 6Z','#4a8a4a')+P('M-16 -2V-14L-8 -20L0 -14V-2Z','#c8502a'),1):E(180,306,44,7,'none','stroke="#5a5a8a" stroke-width="2"')));
  return s+loot(S,'cristal',120,236,1)+H('bocal',188,72,92,92,R(196,84,76,76,'#9fe0ff',14,'opacity=".25" stroke="#c0b0ff" stroke-width="2.500"')+R(192,154,84,9,'#6a5ab0',3)+at(234,130,E(0,0,20,12,'#fff','stroke="#2a2a34" stroke-width="1.200"')+P('M-12 -8Q-2 -10 -4 0Q-12 4 -14 -4Z','#2a2a30')+W('M-12 10V20M-4 11V20M6 11V20M13 10V20','#fff',4)+R(14,-14,14,14,'#fff',4,'stroke="#2a2a34" stroke-width="1.200"')+E(23,-4,6,4,'#f0b0a8')+C(20,-10,1.200,'#1c1008')+C(25,-10,1.200,'#1c1008'),.95));
}
function lab(S){
  const f=S.st.f;let s=D.mur('nvb','met','#7dffd0','nvf')+D.haut('#041816',16)+lueurs(24,'#ff8ad0');
  s+=G.d(S,'sas',1);
  s+=H('holo',88,70,152,248,P('M124 318L136 270H192L204 318Z','#3a4a6a','stroke="#7dffd0" stroke-width="2"')+E(164,270,30,8,'#7dffd0')+P('M138 268L98 90H230L190 268Z','#7dffd0','opacity=".14"')+[24,40,56].map(r=>E(164,150,r,r*.42,'none','stroke="#7dffd0" stroke-opacity=".7" stroke-width="1.500"')).join('')+C(164,150,9,'#ffd36b')+(f.astres?[[24,'#ff8a6a'],[40,'#6fc0ff'],[56,'#c0a0ff']].map(([r,c])=>C(164,150-r*.42,6,c)).join(''):C(188,150,6,'#ff8a6a')+C(130,160,6,'#6fc0ff')+C(146,128,6,'#c0a0ff')));
  s+=H('alienL',236,206,58,112,at(264,272,alien('#7ad87a',f.astres),1.100));
  return s+loot(S,'graine',216,252,.95)+H('tubes',14,120,52,150,[0,1,2].map(i=>R(18+i*15,130,11,120,['#ff8ad0','#7dffd0','#ffd36b'][i],5,'opacity=".6" stroke="#fff" stroke-width="1.200"')+C(23.500+i*15,160+i*24,3,'#fff','opacity=".8"')).join('')+R(14,248,50,10,'#3a4a6a',3));
}
function ser(S){
  const f=S.st.f;let s=D.mur('nvc','ray','#ff8ad0','nvf')+D.haut('#12041a',16)+lueurs(24,'#ffd36b');
  s+=G.g(S,'sas',1)+G.d(S,'pil');
  const pl=(x,k,c)=>at(x,318,W('M0 0Q-10 -40 4 -84','#4ad0a0',6)+C(4,-94,18,c)+C(4,-94,9,'#fff0a0')+[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a} 4 -94)">${E(4,-114,6,10,c)}</g>`).join('')+E(-14,-30,13,6,'#4ad0a0')+E(14,-48,12,5,'#4ad0a0'),k);
  s+=H('fleurs',68,196,118,122,pl(96,.95,'#c06aff')+pl(134,1.080,'#ff6ab0')+pl(168,.8,'#6ab0ff'));
  s+=H('pot',190,238,104,80,P('M208 280H276L268 318H216Z','#6a5ab0','stroke="#1a1034" stroke-width="2"')+E(242,280,34,7,'#2a1a3a')+(f.planter?at(242,280,W('M0 0V-26','#4ad0a0',5)+P('M0 -14Q-30 -34 -38 -8Q-18 4 0 -14ZM0 -18Q30 -38 38 -12Q18 0 0 -18Z','#7dffd0','stroke="#0e4a3a" stroke-width="1.500"')+(f.pliage?[-24,-14,14,24].map(x=>C(x,-14,2.500,'#0e4a3a')).join(''):''),1):''));
  return s+loot(S,'disque',242,222,1)+H('insecte',210,90,70,60,`<g class="esc-bob">${E(244,120,9,14,'#ffd36b','stroke="#3a2a08" stroke-width="1.500"')+W('M236 114H252M235 122H253','#3a2a08',2)+E(228,108,13,8,'#fff','opacity=".6"')+E(260,108,13,8,'#fff','opacity=".6"')+C(240,104,2.500,'#1c1c22')+C(248,104,2.500,'#1c1c22')}</g>`);
}
function pil(S){
  const f=S.st.f;let s=R(0,0,360,320,'#060a1e')+Array.from({length:60},(_,i)=>C((hash(i+2)*360).toFixed(0),(hash(i*3+1)*230).toFixed(0),(.8+hash(i)*1.200).toFixed(1),'#fff')).join('')+P('M0 0H360V30Q180 -14 0 30ZM0 240Q180 190 360 240V320H0Z',U('nvd'))+R(0,300,360,120,U('nvf'));
  s+=G.g(S,'ser',1);
  s+=H('cielP',96,44,200,140,C(200,112,30,'#4a90d0')+P('M182 96Q198 84 206 98Q202 114 188 110ZM206 116Q222 110 226 122Q214 138 204 130Z','#5aaa5a')+(f.constellation?W('M116 160L140 116L168 132L186 72L244 60L276 96','#ffd36b',2)+[[116,160],[140,116],[168,132],[186,72],[244,60],[276,96]].map(([x,y])=>C(x,y,3.500,'#ffe9a0')).join(''):''));
  s+=H('console',88,224,184,94,P('M92 264Q180 226 268 264V318H92Z','#5a4ab0','stroke="#1a1034" stroke-width="2"')+E(180,264,30,10,f.disque?'#7dffd0':'#1a1034','stroke="#c0b0ff" stroke-width="2"')+(f.disque?at(180,258,disque(),1.100):'')+[0,1,2,3].map(i=>C([116,136,224,244][i],[272,264,264,272][i],7,['#ff8ad0','#ffd36b','#7dffd0','#6fc0ff'][i],'stroke="#1a1034" stroke-width="1.500"')).join(''));
  return s+H('alienP',272,206,52,112,at(298,272,alien('#a0e05a',f.constellation),1.050));
}
X.plan('ovni',{
  n:'Soucoupe volante',d:'Un rayon vert, un grand silence, et vous voilà à bord. Ils sont gentils, mais ils ne savent plus où ils vous ont pris. Quatre pièces.',
  start:'« Bzzz bip », dit quelqu’un. Vous êtes debout sur un disque lumineux. À côté de vous, une vache, dans un bocal, n’a pas l’air étonnée.',out:'Retour sur Terre !',win:'Le rayon vert vous repose dans votre jardin !',
  rooms:[['sas','Sas','dans le sas','Le sas d’arrivée. La vache mâche.',sas],['lab','Labo','dans la salle de l’hologramme','La salle de l’hologramme. Un petit être vert se gratte la tête.',lab],['ser','Serre','dans la serre','La serre. Des fleurs plus grandes que vous.',ser],['pil','Pilotage','au poste de pilotage','Le poste de pilotage. Dehors, la Terre, toute petite.',pil]],
  floors:[['Pont supérieur',['pil']],['Pont principal',['lab','sas','ser']]],
  items:{cristal:['Cristal vert',cristal()],graine:['Graine étrange',graine()],disque:['Disque de navigation',disque()]},
  enig:{matrice:{t:'matrice',title:'Le test d’intelligence'},astres:{t:'astres',title:'L’hologramme des trois lunes',nm:[['Zib','#ff8a6a'],['Zab','#6fc0ff'],['Zoub','#c0a0ff']]},pliage:{t:'pliage',title:'La feuille qui se replie'},constellation:{t:'constellation',title:'Retrouver le chemin'}},
  steps:[
    ['E','matrice','sas','panneauM','« Espèce intelligente ! » Un cristal sort du sol en guise de récompense.','Un écran de formes. On vous teste, c’est sûr.','','Ils veulent savoir si vous êtes intelligent. Soyez gentil avec eux.|Touchez l’écran, au mur du sas.'],
    ['T','cristal','sas'],['P','sas','lab','cristal','Le cristal s’insère, la porte se dissout.','Un creux en forme de cristal.','La porte de gauche a un creux à la forme d’un cristal.'],
    ['E','astres','lab','holo','Les trois lunes s’alignent. Le petit être vert applaudit et vous donne une graine.','Trois lunes et un soleil, en lumière. Quand seront-elles alignées ?','','L’hologramme est bloqué, son gardien aussi.|Touchez l’hologramme.'],
    ['T','graine','lab'],['P','sas','ser',0,'« Bip ! » Le petit être vert vous ouvre la serre.','« Bzz. » La porte dit non. Très poliment.','Votre nouvel ami vert peut ouvrir la serre.'],
    ['U','planter','ser','pot','graine','La graine pousse d’un coup : deux grandes feuilles se déploient !','Un pot vide, avec de la terre violette.','Le pot de la serre est vide.'],
    ['~','ser','planter'],['E','pliage','ser','pot','La feuille s’ouvre : un disque de navigation y était caché.','Une feuille se plie, se perce, et attend votre réponse.','','La plante joue avec ses feuilles.|Touchez encore la plante, dans le pot.'],
    ['T','disque','ser'],['~','pliage'],['P','ser','pil',0,'Les fleurs s’écartent, la porte du pilotage s’ouvre.','Les fleurs font barrage. Elles protègent quelque chose.','Les fleurs vous laissent passer, maintenant.'],
    ['U','disque','pil','console','disque','Le disque se met à tourner. Les étoiles s’affichent.','La console a une place ronde, vide.','La console de pilotage a perdu son disque.'],
    ['~','pil','disque'],['E','constellation','pil','cielP','« Bzzz ! Terre ! » C’est bien là. Le rayon vert se rallume dans le sas.','Il faut reconnaître une constellation vue de la Terre.','Des étoiles partout. Impossible de s’y retrouver sans carte.','Ils cherchent une constellation que vous connaissez.|Touchez le ciel, au poste de pilotage.'],
    ['X','sas','Un dernier « bip », et l’herbe sous vos pieds. La vache est arrivée avant vous.']],
  txt:{rayon:'Le disque du rayon vert. Éteint, pour l’instant.',bocal:'Une vache, dans un bocal. Elle a l’air d’avoir l’habitude.',alienL:(S,f)=>f.astres?'« Bip ! » Il vous adore.':'« Bzz ? » Il ne comprend rien à son hologramme.',tubes:'Ça fait des bulles.',fleurs:'Les fleurs se tournent vers vous.',insecte:'Une sorte d’abeille. Elle dit « bzz », comme tout le monde ici.',alienP:'Le pilote. Il fait semblant de savoir où il est.',panneauM:'« Espèce intelligente », clignote l’écran.',holo:'Les trois lunes sont alignées.',pot:'La plante se repose.',console:'La console ronronne.',cielP:'La route de la Terre est tracée.'},
  vue:R(0,0,96,64,'#0e0a2a')+[[8,8],[20,30],[34,6],[70,8],[88,20],[82,40],[12,48]].map(([x,y])=>C(x,y,1.400,'#fff')).join('')+P('M36 30L22 64H74L60 30Z','#7dffd0','opacity=".5"')+P('M34 22Q34 6 48 6T62 22Z','#9fe0ff')+at(48,18,alien('#7ad87a',1),.32)+E(48,24,32,9,'#8a7ad0')+E(48,21,24,4,'#b0a0f0')+[26,37,48,59,70].map(x=>C(x,27,2.500,'#ffd36b')).join('')
});
})();
