/* Évasion, lieu « Maison de poupée ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,hash,D}=X;
X.grad({nra:['#f0b8c8','#a86a84'],nrb:['#b8e0d8','#5a948a'],nrc:['#c8c0f0','#7a70b0'],nrd:['#c89a6a','#5a3a20'],nrf:['#e8c898','#a07a4a']});
const G=X.portes({sal:['Salon','#f0b8c8'],cui:['Cuisine','#b8e0d8'],cha:['Chambre','#c8c0f0'],gre:['Grenier','#c89a6a']},D.porte('#fff4f8','#d87a9a'));
const pois=(c,o=.35)=>Array.from({length:40},(_,i)=>C(i%10*38+(i/10&1?19:0)+4,18+(i/10|0)*52,4.500,c,`opacity="${o}"`)).join('');
const bouton=(c='#4a86e0')=>C(0,0,14,c,'stroke="#1c2c5a" stroke-width="2"')+C(0,0,10,'none','stroke="#fff" stroke-opacity=".4" stroke-width="1.500"')+[[-4,-4],[4,-4],[-4,4],[4,4]].map(([x,y])=>C(x,y,2.200,'#1c2c5a')).join('');
const bobine=()=>R(-11,-15,22,5,'#c89a5a',1,'stroke="#5a3a1c" stroke-width="1.200"')+R(-11,10,22,5,'#c89a5a',1,'stroke="#5a3a1c" stroke-width="1.200"')+R(-8,-10,16,20,'#e0486a')+W('M-8 -5H8M-8 0H8M-8 5H8','#8a1c3a',1.200)+W('M8 6Q18 10 16 18','#e0486a',1.800);
const epingle=()=>W('M-13 13L8 -8','#c9d4db',3.500)+C(10,-10,6,'#ff5a7a','stroke="#8a1c3a" stroke-width="1.200"');
const poupee=(c='#e0486a')=>P('M-20 40L-10 6H10L20 40Z',c,'stroke="#5a1030" stroke-width="1.500"')+W('M-9 12L-22 22M9 12L22 22','#f4d0b0',5)+R(-4,2,8,8,'#f4d0b0')+C(0,-8,14,'#f4d0b0','stroke="#c89a7a" stroke-width="1"')+P('M-15 -6Q-16 -25 0 -25T15 -6Q10 -15 0 -15T-15 -6Z','#c8702c')+C(-17,-4,6,'#c8702c')+C(17,-4,6,'#c8702c')+C(-5,-7,2.200,'#22303f')+C(5,-7,2.200,'#22303f')+C(-8,-2,2.800,'#ff9ab0','opacity=".7"')+C(8,-2,2.800,'#ff9ab0','opacity=".7"')+W('M-3 0Q0 3 3 0','#a03a3a',1.800);
const OB=[c=>P('M-12 14V-4L0 -15L12 -4V14Z',c,'stroke="#0005" stroke-width="1.200"')+R(-4,2,8,12,'#fff'),c=>P(star(15),c,'stroke="#0005" stroke-width="1.200"'),c=>P('M0 13Q-18 -2 -9 -11Q-2 -15 0 -6Q2 -15 9 -11Q18 -2 0 13Z',c,'stroke="#0005" stroke-width="1.200"'),c=>C(0,-6,7,c)+C(-7,3,7,c)+C(7,3,7,c)+C(0,-1,4,'#fff')+W('M0 6V15','#4aa060',3),c=>bouton(c)];
function sal(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nra',0,'','nrf')+pois('#fff')+R(0,300,360,18,'#fff4f8')+D.haut('#fff4f8',10)+D.tapis('#e0708a','#fff');
  s+=G.g(S,'cui')+G.d(S,'cha');
  s+=H('tableaux',74,52,138,80,D.cadre(82,60,52,62,'#fdf6e8','#d9a441')+D.cadre(152,60,52,62,'#fdf6e8','#d9a441')+[108,178].map((x,k)=>at(x-12,82,OB[0]('#e0708a'),.7)+at(x+12,80,OB[1]('#e8b53c'),.6)+at(x-10,108,OB[3]('#8a70d0'),.7)+(k&&!f.differences?'':at(x+13,107,OB[2]('#d9543c'),.65))).join(''));
  s+=H('canape',116,226,128,92,P('M126 262Q126 232 180 232T234 262V290H126Z','#8a70d0','stroke="#3a2c6a" stroke-width="2"')+R(116,264,128,26,'#9a82e0',9,'stroke="#3a2c6a" stroke-width="2"')+W('M130 292V312M230 292V312','#5a3a1c',6)+at(152,254,bouton('#ff9ab0'),1.100)+at(206,254,bouton('#ffd36b'),1.100));
  s+=H(fin?'go-dehors':'facade',222,46,68,172,R(224,48,64,168,fin?U('aube'):'#d87a9a',3,'stroke="#fff4f8" stroke-width="5"')+(fin?C(256,96,14,'#fff6d8')+P('M224 216L242 160H272L288 216Z','#8ab86a'):W('M256 50V214M226 104H286M226 160H286','#fff4f8',3)+C(250,132,3,'#d9a441')+C(262,132,3,'#d9a441')));
  return s+loot(S,'bouton',180,210,1)+H('plantesP',66,236,50,82,D.plante(91,316,'#6fb06a'));
}
function cui(S){
  const f=S.st.f;let s=D.mur('nrb',0,'','nrf')+pois('#fff',.25)+W('M0 220H360','#fff4f8',7)+D.haut('#fff4f8',10);
  s+=G.d(S,'sal',1);
  const V=f.vortex?'000111222':'021102210';
  s+=H('carrelage',86,70,130,130,R(90,74,122,122,'#5a948a',5,'stroke="#fff4f8" stroke-width="4"')+[...V].map((k,i)=>R(97+i%3*37,81+(i/3|0)*37,34,34,['#e0708a','#ffd36b','#6fb0e0'][k],4)).join(''));
  s+=H('fourP',88,222,92,96,R(92,226,84,90,'#fff4f8',6,'stroke="#c8a0b0" stroke-width="2"')+R(102,254,64,42,'#3a2c3a',5)+R(110,262,48,26,'#ff9a4a',3)+[0,1,2,3].map(i=>C(108+i*17,240,5,'#d87a9a')).join(''));
  s+=H('gateau',188,232,88,86,D.table(192,272,80,'#d87a9a')+R(210,250,44,22,'#fbe0c0',3,'stroke="#c89a6a" stroke-width="1.500"')+R(210,246,44,9,'#ff9ab0',4)+W('M232 246V236','#fff',3)+X.flame(232,236,.5)+R(204,270,56,4,'#fff',2));
  return s+loot(S,'bobine',222,264,.95)+H('etagC',226,92,62,86,[0,1].map(r=>D.etag(228,128+r*42,58,'#fff4f8')+[0,1,2].map(i=>P(`M${234+i*18} ${112+r*42}h13v10q0 6 -6.500 6t-6.500 -6Z`,['#8fd0e0','#ffb0c8','#ffe08a'][(i+r)%3],'stroke="#0003" stroke-width="1"')).join('')).join(''));
}
function cha(S){
  const f=S.st.f;let s=D.mur('nrc','ray','#fff','nrf')+R(0,300,360,18,'#fff4f8')+D.haut('#fff4f8',10)+D.tapis('#8a9ae0','#fff');
  s+=G.g(S,'sal',1)+G.d(S,'gre');
  s+=H('lit',82,206,146,112,R(84,212,12,104,'#fff4f8',4)+R(214,236,12,80,'#fff4f8',4)+R(92,262,126,32,'#ffb0c8',6,'stroke="#c86a8a" stroke-width="1.500"')+E(118,256,20,10,'#fff')+W('M96 296H214','#fff4f8',6)+at(170,246,poupee(),.72));
  s+=H('napperon',106,76,92,92,(()=>{let o='';for(let i=0;i<12;i++)o+=C(152+36*Math.cos(i*Math.PI/6),122+36*Math.sin(i*Math.PI/6),9,'#fff');return o})()+C(152,122,37,'#fff')+(f.pliage?[0,1,2,3,4,5,6,7].map(i=>C((152+22*Math.cos(i*Math.PI/4)).toFixed(1),(122+22*Math.sin(i*Math.PI/4)).toFixed(1),4,'#8a80c0')).join('')+at(152,122,SY.etoile('#8a80c0'),1.200):W('M152 86V158M116 122H188','#c8c0e8',1.500)));
  s+=H('fenetreP',222,66,62,72,R(224,68,58,68,'#fff4f8',4)+R(230,74,46,56,'#8fd0f0')+at(248,96,D.nuage(0,0,.6,1))+W('M253 74V130M230 102H276','#fff4f8',3));
  return s+loot(S,'epingle',208,196,1);
}
function gre(S){
  const f=S.st.f;let s=D.mur('nrd','bois','#3a2010','nrf')+P('M0 0H120L0 150ZM360 0H240L360 150Z','#6a4424')+W('M120 0L0 150M240 0L360 150','#3a2010',7);
  s+=G.g(S,'cha',1);
  s+=H('cubes',88,196,130,122,(f.ombres?[[108,292],[134,292],[160,292],[108,266],[134,266],[108,240]]:[[100,294],[148,290],[186,296],[122,266],[166,262],[196,270]]).map(([x,y],i)=>`<g transform="rotate(${f.ombres?0:[4,-8,12,-14,10,-20][i]} ${x+12} ${y+12})">${R(x,y,25,25,['#e0708a','#6fb0e0','#ffd36b','#8a70d0','#6fc08a','#f0a04a'][i],3,'stroke="#0005" stroke-width="1.500"')+T(x+12.500,y+18,'ABCDEF'[i],15,'#fff','font-weight="700"')}</g>`).join(''));
  s+=H('lampeG',130,60,100,100,W('M180 0V56','#3a2010',2)+P('M162 76L172 56H188L198 76Z','#e0708a')+C(180,80,8,'#fff3c0')+C(180,88,40,U('glow')));
  s+=H('cheval',232,220,78,98,P('M240 270Q238 246 262 246L276 226L290 236L282 250Q292 262 288 280H278L272 268H256L250 282H240Z','#f4ead0','stroke="#8a6a44" stroke-width="2"')+C(281,237,1.800,'#1c1008')+W('M274 226Q264 236 262 248','#c8702c',5)+W('M232 300Q262 322 298 300M246 282V306M284 280V306','#c8302c',5));
  return s+loot(S,'clefP',152,226,1)+H('toile',300,60,56,66,W('M360 64L306 76M360 90L312 92M338 60L330 120M318 66Q326 84 316 104M334 62Q342 88 330 114','#fff8',1.200));
}
X.plan('poupee',{
  n:'Maison de poupée',d:'Vous avez touché au vieux bouton doré, et vous voilà haut comme trois pommes. La façade s’ouvre de l’intérieur. Quatre pièces.',
  start:'Le canapé est en feutrine, les coussins sont des boutons. Vous avez rétréci. Il n’y a pas d’autre explication.',out:'Grandeur nature !',win:'La façade s’ouvre en grand… et vous grandissez aussi !',
  rooms:[['sal','Salon','au salon','Le salon. Tout est rose, et beaucoup trop grand.',sal],['cui','Cuisine','à la cuisine','La cuisine. Le gâteau est en plâtre, vous avez vérifié.',cui],['cha','Chambre','dans la chambre','La chambre. La poupée est couchée. Elle ne cligne jamais des yeux.',cha],['gre','Grenier','au grenier','Le grenier. Des cubes, un cheval à bascule, une araignée.',gre]],
  floors:[['Sous le toit',['gre']],['Étage',['cha']],['Rez-de-chaussée',['cui','sal']]],
  items:{bouton:['Bouton bleu',bouton()],bobine:['Bobine de fil',bobine()],epingle:['Épingle',epingle()],clefP:['Petite clé dorée',key('#f0c550')]},
  enig:{differences:{t:'differences',title:'Les deux tableaux',it:OB,bg:'#fdf6e8'},vortex:{t:'vortex',title:'Le carrelage qui tourne',col:[['#e0708a'],['#e0a83c'],['#4a94c8']]},pliage:{t:'pliage',title:'Le napperon découpé'},ombres:{t:'ombres',title:'Les cubes et leurs ombres'}},
  steps:[
    ['E','differences','sal','tableaux','Les deux tableaux sont enfin pareils. Un bouton bleu saute du canapé !','Deux tableaux presque identiques. La poupée ne supporte pas ça.','','Deux tableaux se ressemblent trop.|Touchez les tableaux, au mur du salon.'],
    ['T','bouton','sal'],['P','sal','cui','bouton','Le bouton remplace la poignée. Il suffit de tourner !','La poignée a disparu. Il reste deux petits trous.','La porte de la cuisine a perdu sa poignée ronde.'],
    ['E','vortex','cui','carrelage','Le carrelage est remis en ordre. Un tiroir s’ouvre : une bobine de fil !','Le carrelage est tout mélangé, et il tourne par quatre.','','Le mur de la cuisine n’est pas en ordre.|Touchez le carrelage.'],
    ['T','bobine','cui'],['P','sal','cha','bobine','Vous attachez le fil à la poignée, tout là-haut, et vous tirez.','La poignée est bien trop haute pour vous.','La poignée de la chambre est très haute.'],
    ['E','pliage','cha','napperon','Le napperon est parfait. La poupée vous offre son épingle. Enfin, il vous semble.','Un napperon, plié puis percé. Où seront les trous ?','','Un napperon attend d’être déplié.|Touchez le napperon blanc, au mur.'],
    ['T','epingle','cha'],['P','cha','gre','epingle','L’épingle fait un excellent crochet. Clic !','Une serrure minuscule. Même pour vous.','La serrure du grenier se crochète.'],
    ['E','ombres','gre','cubes','Les ombres sont exactes. Quelque chose brille au sommet de la pile.','Des cubes à empiler, d’après leurs ombres.','','La lampe du grenier projette des ombres.|Touchez les cubes.'],
    ['T','clefP','gre'],['U','facade','sal','facade','clefP','La petite clé tourne dans la grande façade.','La façade de la maison. Elle a une toute petite serrure dorée.','La façade de la maison s’ouvre avec une petite clé.'],
    ['X','sal','Un courant d’air, un bruit de charnière… et le plafond de votre chambre.']],
  txt:{canape:'Un canapé en feutrine. Les coussins ont quatre trous.',plantesP:'Une plante en papier crépon.',fourP:'Un four en carton. Il est quand même chaud.',gateau:'Un gâteau en plâtre. Aïe, vos dents.',etagC:'Un service à thé pour souris.',lit:'La poupée vous regarde. Elle vous regarde toujours.',fenetreP:'Dehors, un ciel peint à la gouache.',lampeG:'Une ampoule de guirlande.',cheval:'Un cheval à bascule. Il grince des dents.',toile:'Une araignée. À cette taille, elle a l’air d’un poney.',tableaux:'Deux tableaux jumeaux.',carrelage:'Un carrelage impeccable.',napperon:'Un joli napperon.',cubes:'Une belle construction.',facade:'La façade est ouverte.'},
  vue:R(0,0,96,64,'#f0b8c8')+P('M14 28L48 6L82 28Z','#d87a9a')+R(18,28,60,32,'#fff4f8')+R(21,31,26,12,'#c8c0f0')+R(49,31,26,12,'#b8e0d8')+R(21,45,26,13,'#ffe0b0')+R(49,45,26,13,'#f0b8c8')+at(34,54,poupee(),.2)+R(54,51,14,5,'#8a70d0',2)+R(26,37,14,5,'#ff9ab0',1)+R(56,35,8,8,'#fff')+C(48,18,4,'#8fd0f0','stroke="#fff" stroke-width="1.500"')
});
})();
