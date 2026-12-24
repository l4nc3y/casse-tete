/* Évasion, lieu « Village viking ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,flame,hash,D}=X;
X.grad({noh:['#6a3f22','#22120a'],noi:['#5a3a34','#180c0a'],noj:['#8ab0c8','#e8d8c8'],nok:['#4a6a6a','#16282a'],nol:['#6a6a4a','#2a2c1c'],nom:['#4a7a94','#16323f']});
const G=X.portes({hal:['Halle','#a8642c'],for:['Forge','#c8501c'],boi:['Bois','#4a7a5a'],por:['Port','#8ab0c8']},D.porte('#7a4a24','#2a160a'));
const RU=['M-4 9V-9L5 -3M-4 0L5 6','M-4 9V-9M-4 -4L5 -9M-4 3L5 -2','M0 9V-9M0 -9L6 -2','M-5 9V-9L5 9V-9','M0 9V-9M-6 -2L6 -9','M-5 9V-3L0 -9L5 -3V9'],rune=(i,c='#c8e0e8',w=2.200)=>W(RU[i%6],c,w);
const bouc=(c1,c2,r=16)=>C(0,0,r,c1,'stroke="#8b98a8" stroke-width="2.500"')+P(`M0 0L0 ${-r}A${r} ${r} 0 0 1 ${r} 0ZM0 0L0 ${r}A${r} ${r} 0 0 1 ${-r} 0Z`,c2)+C(0,0,r*.28,'#8b98a8','stroke="#39424b" stroke-width="1.200"');
const casqueV=()=>P('M-14 6Q-15 -15 0 -16T14 6Z','#8b98a8','stroke="#2a3038" stroke-width="1.500"')+R(-16,3,32,6,'#c9a04a',1)+W('M0 -16V12','#c9a04a',3)+P('M-14 0Q-26 -4 -24 -18Q-20 -10 -13 -9ZM14 0Q26 -4 24 -18Q20 -10 13 -9Z','#f4ead0','stroke="#8a7a5a" stroke-width="1"');
const hacheV=()=>W('M-10 16L6 -12','#8a5a34',4.500)+P('M0 -14Q12 -22 18 -8Q12 -10 8 -2Z','#c9d4db','stroke="#39424b" stroke-width="1.500"');
const corne=()=>P('M-16 -8Q-8 14 16 8L15 2Q0 6 -6 -12Z','#e8d8b0','stroke="#5a4020" stroke-width="1.500"')+E(-11,-10,6,3,'#5a3a1c','transform="rotate(-20 -11 -10)"')+W('M4 4L6 9','#c9a04a',3);
const voile=()=>R(-15,-11,30,22,'#f4ead0',2,'stroke="#5a4020" stroke-width="1.500"')+R(-9,-11,6,22,'#c8302c')+R(4,-11,6,22,'#c8302c');
function hal(S){
  const f=S.st.f;let s=D.mur('noh','bois','#120804')+W('M-10 60L180 -30L370 60','#3a200e',16)+[60,300].map(x=>W(`M${x} 30V318`,'#3a200e',14)).join('');
  s+=G.g(S,'for')+G.d(S,'boi')+G.m(S,'por',236,94,46,92);
  s+=H('foyer',112,254,132,72,R(116,302,124,18,'#59605a',5)+W('M136 304L212 290M140 290L216 304','#3a200e',9)+flame(178,296,2.600)+flame(152,300,1.500)+flame(204,300,1.600));
  s+=H('saga',88,62,134,96,P('M92 70H218V150Q200 142 186 152T154 152T122 152T92 150Z','#c8a868','stroke="#6a4a24" stroke-width="2.500"')+[[124,90],[186,90],[108,126],[146,126],[186,126]].map(([x,y],i)=>C(x,y,11,'#f0e4c4','stroke="#6a4a24" stroke-width="1.500"')+at(x,y+3,D.tete({hs:i&1,b:!(i&1),h:['#c8702c','#e0b04a','#8a4a1c'][i%3],c:'#4a5a3a'}),.27)).join('')+W('M135 90H175M155 90V108M108 115V108H186V115M146 108V115','#6a4a24',1.500));
  s+=H('jeuRoi',78,196,76,122,D.table(82,234,68,'#7a4a24')+R(90,222,52,12,'#e8d2a4',1,'stroke="#3a200e" stroke-width="1.500"')+[0,1,2,3].map(i=>C(98+i*12,218,4,['#1c1c22','#f4ead0'][i&1],'stroke="#3a200e" stroke-width="1"')+R(94+i*12,220,8,4,['#1c1c22','#f4ead0'][i&1],1)).join(''));
  s+=loot(S,'casque',222,240,1)+loot(S,'voile',118,208,1);
  return s+H('boucliers',226,204,68,50,at(244,230,bouc('#c8302c','#f4ead0',15))+at(278,230,bouc('#3f6a9a','#e8b53c',15)));
}
function forg(S){
  const f=S.st.f;let s=D.mur('noi','pie','#8a5a4a')+D.haut('#1c0e0a',18);
  s+=G.d(S,'hal',1);
  s+=H('four',74,96,116,222,P('M80 318V160L104 110H160L184 160V318Z','#6a6460','stroke="#1c1614" stroke-width="2.500"')+R(118,56,28,56,'#5a5450')+P('M100 262V214Q132 184 164 214V262Z','#1c0c06')+flame(132,254,2.200)+P('M104 262H160L154 250H110Z','#ff8a3c'));
  s+=H('enclume',196,246,66,72,R(212,284,32,34,'#5a3418',2,'stroke="#24120a" stroke-width="1.500"')+P('M198 254H254L246 268H238V284H216V268Q200 266 198 254Z','#59656f','stroke="#1c2226" stroke-width="2"'));
  s+=H('cibleB',206,92,84,84,C(248,134,38,'#8a5a34','stroke="#3a200e" stroke-width="3"')+C(248,134,28,'none','stroke="#f4ead0" stroke-width="3"')+C(248,134,17,'none','stroke="#c8302c" stroke-width="4"')+C(248,134,6,'#c8302c')+(f.cible?[[240,126],[256,138]].map(([x,y])=>at(x+8,y-6,hacheV(),.75)).join(''):''));
  s+=loot(S,'hache',228,240,1);
  return s+H('soufflet',14,222,56,96,P('M20 260Q40 238 64 254L68 264L64 274Q40 290 20 268Z','#8a4a2a','stroke="#2a1008" stroke-width="2"')+W('M40 282V318','#5a3418',6));
}
function boi(S){
  const f=S.st.f;let s=R(0,0,360,320,U('nok'))+[20,90,180,270,340].map((x,i)=>at(x,250,D.sapin(0,0,1.700+hash(i)*.6,['#1c4a40','#235548'][i&1],1))).join('')+P('M0 246Q90 230 180 244T360 238V320H0Z','#dfeaf0')+R(0,300,360,120,'#c4d8e2')+Array.from({length:26},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i+40)*300).toFixed(0),1.600,'#fff','opacity=".8"')).join('');
  s+=G.g(S,'hal',1);
  s+=H('pierre',96,96,104,222,P('M104 318L100 160Q104 104 150 100T196 156L192 318Z','#7a8a92','stroke="#2a363c" stroke-width="2.500"')+C(148,176,30,'none',`stroke="${f.boussole?'#ffd36b':'#c8e0e8'}" stroke-width="2.500"`)+W('M148 150V202M122 176H174',f.boussole?'#ffd36b':'#c8e0e8',2)+[0,1,2,3,4].map(i=>at(116+i*16,238,rune(i,f.boussole?'#ffd36b':'#c8e0e8'))).join('')+[0,1,2,3].map(i=>at(122+i*17,268,rune(i+3,f.boussole?'#ffd36b':'#c8e0e8'))).join('')+P('M106 130Q148 92 190 128L176 112Q150 94 120 112Z','#fff'));
  s+=H('corbeau',214,140,62,60,W('M214 196H282','#4a3420',7)+P('M228 176Q226 156 246 154Q258 142 268 152L276 156L268 160Q268 184 248 188L226 194Z','#1c1c26')+C(262,153,1.800,'#ffd36b'));
  return s+loot(S,'corne',150,306,1)+H('loup',216,246,80,72,E(252,292,24,13,'#8b98a8')+C(280,276,11,'#8b98a8')+P('M272 268L272 254L280 266ZM282 266L288 254L290 270Z','#8b98a8')+P('M288 276L298 280L288 284Z','#8b98a8')+C(297,280,2,'#1c1c22')+C(283,274,1.800,'#ffd36b')+W('M236 300V318M246 302V318M262 302V318M270 298V318','#8b98a8',5)+W('M230 288Q218 286 218 298','#8b98a8',7));
}
function por(S){
  const f=S.st.f,fin=X.fini(S);let s=R(0,0,360,320,U('noj'))+C(286,80,18,'#fff3d8')+P('M0 200L46 118L90 176L132 96L190 190L240 130L300 196L360 140V240H0Z','#6a8494')+P('M132 96L112 132L128 126L138 136L152 130ZM46 118L32 142L46 138L58 146Z','#fff')+R(0,200,360,120,U('nom'))+R(0,300,360,120,'#7a5a3a')+W('M0 330H360M0 362H360M0 394H360','#4a341c',3);
  s+=G.g(S,'hal',1);
  s+=H(fin?'go-dehors':'drakkar',78,60,240,244,(f.voile?P('M160 84H250Q262 140 250 196H160Q172 140 160 84Z','#f4ead0','stroke="#5a4020" stroke-width="2"')+[0,1,2].map(i=>P(`M${174+i*28} 84H${188+i*28}Q${200+i*28} 140 ${188+i*28} 196H${174+i*28}Q${186+i*28} 140 ${174+i*28} 84Z`,'#c8302c')).join(''):W('M160 84H250','#5a3a20',5))+W('M204 236V70','#5a3a20',6)+P('M96 232Q90 178 112 164Q104 154 90 160Q92 144 112 146Q130 152 124 176Q116 206 126 232H290Q306 216 302 190Q320 206 312 240Q296 292 204 292T96 232Z','#8a5a34','stroke="#2a160a" stroke-width="2.500"')+C(108,154,2,'#ffd36b')+[0,1,2,3,4,5].map(i=>at(142+i*28,244,bouc(['#c8302c','#3f6a9a'][i&1],['#f4ead0','#e8b53c'][i&1],11))).join(''));
  return s+H('filetP',270,262,72,72,E(306,318,30,12,'#8a7a5a')+W('M282 314Q306 296 330 314M288 320Q306 306 324 320M294 308L300 326M312 306L314 326','#c8b48a',1.800)+E(300,314,9,4,'#8fb0c4')+E(316,320,9,4,'#8fb0c4'));
}
X.plan('viking',{
  n:'Village viking',d:'Un festin, un défi, et un drakkar qui part à l’aube. Encore faut-il en être digne. Quatre lieux.',
  start:'Vous vous réveillez sous la table du banquet. Le chef ronfle encore : c’est le moment de filer.',out:'Vers le large !',win:'Le drakkar prend le vent !',
  rooms:[['hal','Halle','dans la grande halle','La grande halle. Il reste du feu, du poisson, et beaucoup de ronflements.',hal],['for','Forge','à la forge','La forge. Le forgeron a laissé sa cible au mur.',forg],['boi','Bois','dans le bois sacré','Le bois sacré. La neige étouffe tous les bruits.',boi],['por','Port','au port','Le port. Le drakkar tire sur ses cordes.',por]],
  floors:[['Village',['for','hal','boi']],['Rivage',['por']]],
  items:{casque:['Casque à cornes',casqueV()],hache:['Hache de lancer',hacheV()],corne:['Corne de brume',corne()],voile:['Voile rayée',voile()]},
  enig:{famille:{t:'famille',title:'La saga du chef',f:['Astrid','Ingrid','Helga','Sigrid','Frida'],m:['Ragnar','Bjorn','Leif','Olaf','Erik']},cible:{t:'cible',title:'Le lancer de haches',fl:'hache',dart:()=>at(2,-6,hacheV(),.7)},boussole:{t:'boussole',title:'La pierre du soleil',sol:'#a8bcc8'},cavalier:{t:'cavalier',title:'Le jeu du roi',sol:['#d8c49a','#7a5a3a'],me:()=>at(0,1,casqueV(),.75),but:()=>bouc('#c8302c','#f4ead0',13)}},
  steps:[
    ['E','famille','hal','saga','Chacun est à sa place. Le chef grogne dans son sommeil et lâche son casque.','La tapisserie de la famille du chef, toute décousue.','','La tapisserie raconte la famille du chef.|Touchez la grande tapisserie.'],
    ['T','casque','hal'],['P','hal','for','casque','Avec un casque, on vous prend pour quelqu’un du village.','« Personne n’entre tête nue », dit une planche.','La forge est réservée aux guerriers casqués.'],
    ['E','cible','for','cibleB','Le total est exact ! Une hache est à vous.','La cible du forgeron. Il faut un total précis.','','Le forgeron aime les gens adroits.|Touchez la cible, à la forge.'],
    ['T','hache','for'],['P','hal','boi','hache','Trois coups de hache, et la neige gelée libère la porte.','La porte est bloquée par la glace et les branches.','La porte du bois est prise dans la glace.'],
    ['E','boussole','boi','pierre','Les runes s’illuminent. Une corne de brume attendait dans la neige.','Une pierre dressée. Les runes donnent un chemin.','','Une pierre indique le chemin.|Touchez la grande pierre gravée.'],
    ['T','corne','boi'],['~','boussole'],['E','cavalier','hal','jeuRoi','Vous avez pris tous les boucliers ! Le chef, réveillé, rit très fort et vous donne une voile.','Un plateau de jeu. Le roi se déplace d’une drôle de façon.','Une partie en cours. Le chef n’aime pas qu’on y touche… revenez avec un exploit à raconter.','Le chef est joueur.|Touchez le plateau de jeu, dans la halle.'],
    ['~','cavalier'],['T','voile','hal'],['P','hal','por','corne','Un long appel : on vous répond du port, et la barre se lève.','Une barre énorme. Il faut prévenir ceux du port.','Il faut appeler le port, et très fort.'],
    ['U','voile','por','drakkar','voile','La voile se gonfle, rayée de rouge.','Le mât est nu.','Un drakkar sans voile ne va pas loin.'],
    ['X','por','Vous sautez à bord. Sur la rive, le chef agite sa chope.']],
  txt:{foyer:'Le feu de la halle ne s’éteint jamais.',boucliers:'Deux boucliers. Ils ont beaucoup servi.',four:'Le four de la forge. Vos sourcils ont chaud.',enclume:'Une enclume. Impossible à emporter.',soufflet:'Pfouuuh.',corbeau:'Un corbeau. Il répète tout au dieu d’à côté.',loup:'Un loup. Il a déjà mangé, dit-il.',filetP:'Des harengs. Encore des harengs.',saga:'Une bien belle famille.',cibleB:'Deux haches bien plantées.',pierre:'Les runes brillent.',jeuRoi:'Vous avez gagné la partie.',drakkar:'Le drakkar est prêt.'},
  vue:R(0,0,96,64,'#8ab0c8')+C(80,14,7,'#fff3d8')+P('M0 40L20 18L38 36L58 14L80 36L96 24V44H0Z','#6a8494')+R(0,42,96,22,'#2f5a74')+P('M34 8H66Q72 20 66 32H34Q40 20 34 8Z','#f4ead0')+P('M40 8H46Q52 20 46 32H40Q46 20 40 8ZM54 8H60Q66 20 60 32H54Q60 20 54 8Z','#c8302c')+W('M50 44V4','#5a3a20',2.500)+P('M12 44Q8 26 18 24Q14 20 8 23Q10 15 19 18Q26 22 23 32Q22 40 26 44H80Q86 40 84 32Q92 40 86 48Q78 58 50 58T12 44Z','#8a5a34')+[32,46,60,74].map((x,i)=>C(x,47,4.500,['#c8302c','#e8b53c'][i&1],'stroke="#f4ead0" stroke-width="1"')).join('')
});
})();
