/* Évasion, lieu « Volcan ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,hash,D}=X;
X.grad({n3a:['#e8a05a','#7a3a3a'],n3b:['#5a2a20','#1a0a08'],n3c:['#4a5a64','#161e24'],n3d:['#8a2a18','#2a0a08'],n3f:['#5a4038','#1e1210'],lave:['#ffd04a','#e0401a']});
const G=X.portes({cam:['Camp','#e8a05a'],gal:['Galerie','#c8401c'],obs:['Station','#4a5a64'],cra:['Cratère','#e0602a']},D.porte('#59656f','#1c1410',1));
const rocs=(y,c,s)=>P(`M0 ${y}`+[0,1,2,3,4,5,6,7,8].map(i=>`L${i*45} ${(y-12-hash(i+s)*34).toFixed(0)}`).join('')+`V320H0Z`,c);
const corde=()=>[0,1,2].map(i=>E(0,-4+i*5,14,7,'none','stroke="#e8b04a" stroke-width="4"')).join('')+W('M12 6L16 16','#e8b04a',4);
const balise=()=>R(-11,-4,22,20,'#e0683c',4,'stroke="#4a1c0a" stroke-width="1.500"')+W('M0 -4V-18','#c9d4db',3)+C(0,-18,3.500,'#ff5a4c')+C(0,6,5,'#ffe08a');
const casque=()=>P('M-16 6Q-16 -14 0 -14T16 6Z','#ffd04a','stroke="#6a4a0a" stroke-width="1.500"')+R(-19,5,38,5,'#e0a02c',2)+R(-3,-16,6,20,'#ffe9a0',2);
const golem=()=>P('M-15 14L-17 -4L-8 -16L6 -17L16 -6L15 14Z','#3a1a14','stroke="#ff7a2c" stroke-width="2"')+W('M-10 10L-4 0L-8 -8M6 12L4 2L11 -4','#ffb04a',2)+C(-5,-6,2.500,'#ffe08a')+C(6,-6,2.500,'#ffe08a');
function cam(S){
  const f=S.st.f;let s=R(0,0,360,320,U('n3a'))+P('M20 250L128 74Q180 92 232 74L340 250Z','#5a342c')+P('M128 74Q180 92 232 74L222 92Q206 88 200 120Q190 96 178 104Q170 140 160 96Q146 88 138 92Z',U('lave'))+[[176,46,20],[200,30,24],[168,20,18]].map(([x,y,r])=>`<g class="esc-seul">${C(x,y,r,'#6a5a5a','opacity=".7"')}</g>`).join('')+rocs(260,'#4a2c26',1)+R(0,300,360,120,U('n3f'));
  s+=G.d(S,'gal')+G.g(S,'obs');
  s+=H('sismo',86,218,84,100,D.table(88,262,80,'#8a6a4a')+R(96,224,64,38,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+R(102,230,52,20,'#f4ead0',1)+W(f.signes?'M104 240H152':'M104 240l6 -8l6 16l6 -14l6 10l6 -12l6 14l6 -6h6','#c8281e',1.800)+C(108,256,2.500,'#7dff9a'));
  s+=H('tente',176,214,116,104,P('M180 316L232 220L288 316Z','#c8502a','stroke="#4a1c0a" stroke-width="2"')+P('M232 236L214 316H250Z','#3a140a')+W('M232 220V208','#4a1c0a',3))+loot(S,'corde',232,300,.95);
  return s+H('feu',134,286,48,46,W('M142 326L172 316M142 316L172 326','#3a200e',6)+X.flame(157,318,1))+H('chaussures',274,300,44,36,P('M280 330V308H290V320L302 324V330Z','#6a4a2a')+P('M296 332V310H306V322L318 326V332Z','#7a5a34'));
}
function gal(S){
  const f=S.st.f;let s=R(0,0,360,320,U('n3b'))+W('M30 0Q50 80 24 150T40 318M330 0Q310 90 336 170T320 318','#3a1610',10)+[60,130,210,290].map((x,i)=>P(`M${x-12} 0L${x} ${26+i%2*18}L${x+12} 0Z`,'#2a100c')).join('')+R(0,300,360,120,'#2a120e')+P('M0 352Q90 336 180 352T360 352V420H0Z',U('lave'))+W('M0 366Q90 350 180 366T360 366','#fff0a0',2,'opacity=".6"');
  s+=G.g(S,'cam',1)+G.m(S,'cra',300,146,48,172);
  s+=H('dalles',88,222,164,98,[0,1,2].map(r=>[0,1,2,3].map(c=>P(`M${96+c*37-r*3} ${234+r*28}h${32+r*2}l3 ${22}h-${38+r*2}Z`,f.sauts?'#8a6a58':'#5a443c','stroke="#1a0a08" stroke-width="1.500"')+T(112+c*37,250+r*28,1+(r*3+c*2)%4,13,'#ffd04a','font-weight="600"')).join('')).join(''));
  s+=H('fresque',96,66,152,110,P('M100 74L240 68L246 170L104 174Z','#6a4030')+P('M134 160L170 100L206 160Z','none','stroke="#ffb04a" stroke-width="4"')+C(170,92,7,'#ffb04a')+W('M118 158V136M110 144H126M118 158L112 168M118 158L124 168M226 158V136M218 144H234M226 158L220 168M226 158L232 168','#ffb04a',3)+C(118,130,5,'#ffb04a')+C(226,130,5,'#ffb04a'));
  return s+H('cristaux',252,250,46,66,P('M258 314L262 272L272 256L280 278L276 314ZM274 314L284 282L294 296L292 314Z','#ff8ac0','stroke="#7a1c4a" stroke-width="1.500"')+W('M268 306L272 266M284 308V292','#ffe0f0',2))+loot(S,'casque',196,206,1);
}
function obs(S){
  const f=S.st.f;let s=D.mur('n3c','met','#0a1014','fS')+D.haut('#12181c',18)+D.sus(180,34);
  s+=G.d(S,'cam',1);
  s+=H('capteurs',72,58,150,120,D.ecran(78,64,138,106,'#0c1a14',W('M96 150L120 84L150 112L186 80L200 146L150 112','#2f7a4a',2)+[[96,150],[120,84],[150,112],[186,80],[200,146]].map(([x,y])=>C(x,y,5,f.reseau?'#7dff9a':'#ff5a4c')).join('')));
  s+=H('console',76,206,142,112,D.bureau(78,232,138,'#59656f')+R(90,214,60,18,'#1c2226',3)+[0,1,2,3,4].map(i=>C(98+i*11,223,3,['#ff5a4c','#ffd36b','#7dff9a'][i%3])).join('')+R(162,206,40,26,'#39424b',3)+R(166,210,32,18,f.reseau?'#7dff9a':'#5a6673',1));
  s+=H('carte',232,66,60,88,D.affiche(234,70,56,80,'#f4ead0',P('M242 140L258 100L266 100L282 140Z','#c89a78')+P('M258 100H266L264 108H260Z','#e0401a')+W('M246 130H278M250 120H274','#8a5a44',1)));
  s+=H('caissier',228,236,68,82,f.reseau?D.caisse(232,276,60,40)+R(236,270,52,8,'#120a06'):D.caisse(232,270,60,46));
  return s+loot(S,'balise',262,258,1)+H('plantes',14,232,54,86,D.plante(40,316,'#6fa04a'));
}
function cra(S){
  const f=S.st.f,fin=X.fini(S);let s=R(0,0,360,320,U('n3a'))+P('M0 210L40 170L90 196L150 176L220 198L290 168L360 200V320H0Z','#6a3a30')+rocs(250,'#3a1c18',5)+R(0,290,360,130,'#2a1410')+P('M0 330Q90 316 180 330T360 330V420H0Z',U('lave'));
  s+=G.g(S,'gal',1);
  s+=H('passage',84,206,130,112,P('M84 316L104 226H196L214 316Z','#5a342c','stroke="#1c0c08" stroke-width="2"')+W('M118 230V268H150V250M176 230V262M100 290H134M160 292V276H196','#1c0c08',5)+at(178,284,golem(),f.minotaure?0:.8));
  s+=H('support',226,250,48,68,W('M250 316V276M250 296L234 318M250 296L266 318','#59656f',5)+(f.antenne?at(250,264,`<g class="esc-bob">${balise()}</g>`):R(240,268,20,8,'#8b98a8',2)));
  s+=H(fin?'go-dehors':'ciel',150,34,196,122,fin?at(250,92,`<g class="esc-bob">${W('M-64 -36H64M0 -36V-24','#2a3038',4)+P('M-44 -20H20Q46 -16 46 6Q44 20 20 20H-20Q-44 18 -44 -20Z','#e0683c','stroke="#4a1c0a" stroke-width="2.500"')+P('M10 -12H22Q38 -8 38 6H10Z','#cfeaf6')+W('M-44 -10L-86 -18M-86 -28V-6','#e0683c',7)+W('M-26 32H34M-16 20V32M22 20V32','#2a3038',3.500)}</g>`)+W('M250 112V196M264 112V196M250 128h14M250 144h14M250 160h14M250 176h14','#f4ead0',2.500):D.nuage(230,80,1.300,.6)+D.nuage(300,58,1,.5));
  return s+H('bombe',282,238,60,80,P('M286 316Q280 270 306 256Q336 262 338 316Z','#4a2a22','stroke="#1c0c08" stroke-width="2"')+W('M298 306L308 280L322 296','#ff8a3c',2.500));
}
X.plan('volcan',{
  n:'Volcan',d:'Le volcan se réveille et le sentier a disparu. Il reste le chemin du haut, celui du cratère. Quatre lieux.',
  start:'Un grondement vous tire du sac de couchage. Le sentier a disparu sous la lave. Il va falloir monter.',out:'Quelle éruption !',win:'L’hélicoptère vous emporte au-dessus de la lave !',
  rooms:[['cam','Camp','au camp','Le camp de base. La montagne fume de plus en plus.',cam],['gal','Galerie','dans la galerie de lave','Une galerie de lave. Il fait aussi chaud que dans un four à pain.',gal],['obs','Station','à la station','La station de mesure. Les aiguilles s’affolent.',obs],['cra','Cratère','au bord du cratère','Le bord du cratère. Quelque chose bouge dans les rochers.',cra]],
  floors:[['Sommet',['cra']],['Pente',['obs','cam','gal']]],
  items:{corde:['Corde',corde()],casque:['Casque',casque()],balise:['Balise de secours',balise()]},
  enig:{signes:{t:'signes',title:'Le sismographe'},sauts:{t:'sauts',title:'Les dalles sur la lave',sol:['#7a5a4c','#5a4038'],me:casque},reseau:{t:'reseau',title:'Les capteurs du volcan'},minotaure:{t:'minotaure',title:'Le golem de lave',nm:'le golem',mo:golem,me:()=>at(0,0,C(0,4,11,'#2f5fa8')+casque(),.8),sol:['#8a6250','#7a5444'],mur:'#1c0c08'}},
  steps:[
    ['E','signes','cam','sismo','L’appareil est réglé : dix minutes avant la prochaine secousse. De quoi fouiller la tente !','Le sismographe attend un calcul juste.','','Avant tout, il faut savoir combien de temps il reste.|Touchez le sismographe, sur la table.'],
    ['T','corde','cam'],['P','cam','gal','corde','Vous descendez en rappel dans la galerie.','Un puits à pic, sous la porte. Il faudrait une corde.','La galerie commence par un puits.'],
    ['E','sauts','gal','dalles','Vous avez traversé sans vous brûler les semelles ! Un casque traîne de l’autre côté.','Des dalles numérotées flottent sur la lave.','','Il faut traverser la lave.|Touchez les dalles numérotées.'],
    ['T','casque','gal'],['P','cam','obs','casque','Casque sur la tête, vous entrez dans la station.','« Casque obligatoire », et c’est verrouillé par une sangle.','La station exige un casque.'],
    ['E','reseau','obs','capteurs','Tous les capteurs répondent. La caisse de secours s’ouvre.','Il faut relier les capteurs, avec très peu de câble.','','L’écran de la station montre des capteurs éteints.|Touchez le grand écran.'],
    ['T','balise','obs'],['~','reseau'],['P','gal','cra',0,'La chaleur baisse un peu : la voie du cratère est praticable.','Un souffle brûlant sort de là. Mieux vaut attendre que la station donne le feu vert.','Les capteurs annoncent une accalmie au sommet.'],
    ['E','minotaure','cra','passage','Vous avez semé le golem ! Le voilà coincé derrière un rocher.','Un golem de lave garde le passage. Il est rapide, mais pas très malin.','','Un golem bloque le passage.|Touchez le passage entre les rochers.'],
    ['U','antenne','cra','support','balise','La balise clignote. On entend déjà un moteur !','Un trépied vide. Il manque la balise.','Il faut signaler votre présence.'],
    ['X','cra','Vous grimpez à l’échelle. Sous vos pieds, le volcan crache un dernier bravo.']],
  txt:{tente:'Votre tente. Elle a connu des jours plus frais.',feu:'Un feu de camp. Franchement inutile, vu la température.',chaussures:'Des chaussures de marche. Les semelles ont un peu fondu.',fresque:'Une fresque très ancienne : deux personnes regardent le volcan et lèvent les bras. Déjà.',cristaux:'Des cristaux roses, brûlants.',console:'Des voyants, des boutons, une tasse vide.',carte:'La carte du volcan. Quelqu’un a écrit « NON » sur le cratère.',caissier:(S,f)=>f.reseau?'La caisse de secours est ouverte.':'Une caisse de secours, verrouillée tant que les capteurs sont éteints.',plantes:'Une plante verte, la seule du volcan.',ciel:'De la fumée. Pas le moindre hélicoptère.',bombe:'Une bombe volcanique. Encore tiède.',sismo:'L’aiguille est calme.',dalles:'Les dalles tiennent bon.',capteurs:'Tous les capteurs sont au vert.',passage:'Le golem boude derrière son rocher.',support:'La balise envoie son signal.'},
  vue:R(0,0,96,64,'#e8a05a')+P('M6 60L36 20Q48 26 60 20L90 60Z','#5a342c')+P('M36 20Q48 26 60 20L56 30Q52 26 51 42Q47 28 44 34Q42 26 39 28Z','#ffb03a')+C(46,12,7,'#7a6a6a')+C(56,7,8,'#7a6a6a')+C(38,6,6,'#7a6a6a')+R(0,54,96,10,'#e0501c')+W('M0 57Q24 52 48 57T96 57','#ffd04a',2)+[[24,16],[70,18],[62,10]].map(([x,y])=>C(x,y,2,'#ffd04a')).join('')
});
})();
