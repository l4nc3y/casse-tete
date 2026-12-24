/* Évasion, lieu « Palais des mille et une nuits ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,flame,hash,D}=X;
X.grad({nta:['#2a3a7a','#e09a6a'],ntb:['#7a2a5a','#2a0c22'],ntc:['#2a7a8a','#0c2c3a'],ntd:['#8a5a1c','#2c1a06'],ntf:['#e0c090','#9a6a3a'],nor_:['#ffe08a','#c8861c']});
const G=X.portes({cou:['Jardin','#4a5a9a'],tro:['Trône','#7a2a5a'],bai:['Bains','#2a7a8a'],tre:['Trésor','#c8961c']},D.porte('#2a7a7a','#d9a441'));
const arc=(x,y,w,h,f,o='')=>P(`M${x} ${y+h}V${y+h*.42}Q${x-w*.04} ${y+h*.2} ${x+w*.3} ${y+h*.12}Q${x+w*.45} ${y+h*.07} ${x+w/2} ${y}Q${x+w*.55} ${y+h*.07} ${x+w*.7} ${y+h*.12}Q${x+w*1.040} ${y+h*.2} ${x+w} ${y+h*.42}V${y+h}Z`,f,o);
const lampeG=()=>P('M-17 -2Q-6 -8 4 -6L18 -12Q12 6 0 8H-6Q-14 6 -17 -2Z',U('nor_'),'stroke="#6a4408" stroke-width="1.500"')+W('M-16 0Q-24 -4 -20 4T-12 5','#d9a441',2.500)+R(-7,8,12,5,U('nor_'),1,'stroke="#6a4408" stroke-width="1.200"')+C(-2,-9,3,'#d9a441');
const parfum=()=>P('M-4 -10H4V-4Q14 0 12 10Q10 16 0 16T-12 10Q-14 0 -4 -4Z','#c86ad0','stroke="#4a1450" stroke-width="1.500"')+C(0,-14,4.500,U('nor_'),'stroke="#6a4408" stroke-width="1"')+E(-5,6,2.500,4,'#fff','opacity=".6"');
const plume=()=>`<g transform="rotate(28)">${P('M0 18Q-12 4 -8 -10Q0 -24 8 -10Q12 4 0 18Z','#2a9a8a','stroke="#0c3a34" stroke-width="1.200"')+C(0,-8,6,'#d9a441')+C(0,-8,3.500,'#2a3a8a')+W('M0 18V-2','#f0e0b0',1.800)}</g>`;
const susp=(x,y,c)=>W(`M${x} 0V${y-14}`,'#d9a441',1.500)+P(`M${x-10} ${y}L${x} ${y-15}L${x+10} ${y}L${x} ${y+13}Z`,c,'stroke="#d9a441" stroke-width="1.500"')+C(x,y,26,U('glow'));
const zel=(x,y,k,on)=>at(x,y,[0,45].map(a=>`<g transform="rotate(${a})">${R(-9,-9,18,18,on?'#2a8a9a':'#5a7a80',1,'stroke="#f4ead0" stroke-width="1.200"')}</g>`).join('')+C(0,0,4,'#d9a441'),k);
function cou(S){
  const f=S.st.f;let s=R(0,0,360,320,U('nta'))+`<g class="esc-seul">${C(272,50,16,'#fff3d0')}</g>`+Array.from({length:18},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i+30)*90).toFixed(0),1.300,'#fff')).join('')+P('M0 320V236H60V210Q80 176 100 210V236H150V196Q180 146 210 196V236H262V210Q282 176 302 210V236H360V320Z','#5a3a6a')+R(0,300,360,120,U('ntf'));
  s+=G.g(S,'tro')+G.d(S,'bai');
  s+=H('fontaine',112,206,136,112,E(180,300,64,18,'#2a8a9a','stroke="#f4ead0" stroke-width="3"')+E(180,296,54,12,'#6fd0e0')+R(172,244,16,52,'#f4ead0',2)+E(180,244,30,9,'#2a8a9a','stroke="#f4ead0" stroke-width="2.500"')+W('M180 242V214M180 214Q160 214 156 240M180 214Q200 214 204 240','#bff0ff',3));
  s+=H('zellige',104,72,152,104,R(108,76,144,96,'#1c4a5a',4,'stroke="#d9a441" stroke-width="3"')+Array.from({length:15},(_,i)=>zel(124+i%5*28,94+(i/5|0)*30,1,f.vortex||(i*7)%3===0)).join(''));
  s+=H('palmiers',66,170,50,148,W('M92 318Q86 256 96 206','#7a5a34',8)+[-80,-45,-10,25,60,95].map(a=>`<g transform="translate(96 206) rotate(${a})">${P('M0 0Q-9 -20 0 -44Q9 -20 0 0Z','#3f8a5a')}</g>`).join(''));
  return s+loot(S,'plume',242,284,1)+H('paon',250,240,46,78,`<g class="esc-sway">${[-40,-20,0,20,40].map(a=>`<g transform="translate(270 300) rotate(${a})">${P('M0 0Q-8 -26 0 -46Q8 -26 0 0Z','#2a9a8a')+C(0,-36,4,'#d9a441')}</g>`).join('')}</g>`+E(270,300,9,12,'#2a4a9a')+C(270,284,6,'#2a4a9a')+P('M270 282L262 285L270 287Z','#d9a441')+W('M267 312V318M274 312V318','#8a6a3a',2));
}
function tro(S){
  const f=S.st.f;let s=D.mur('ntb','ray','#ffc0e0','ntf')+D.haut('#d9a441',8)+susp(90,48,'#e0608a')+susp(270,48,'#6fb0e0');
  s+=G.d(S,'cou',1)+G.g(S,'tre');
  s+=H('trone',134,96,92,150,arc(138,100,84,146,U('nor_'),'stroke="#6a4408" stroke-width="2.500"')+P('M150 246V176Q152 146 180 138Q208 146 210 176V246Z','#8c2b4a')+R(146,206,68,18,'#a83a5a',6)+at(180,122,SY.soleil('#8c2b4a'),1.500));
  s+=H('tapisV',72,256,150,62,(y=>P(`M84 ${y}H206L220 ${y+44}H72Z`,'#8c2b34','stroke="#d9a441" stroke-width="3"')+W(`M112 ${y+22}L146 ${y+8}L180 ${y+22}L146 ${y+36}ZM146 ${y+8}V${y+36}M112 ${y+22}H180`,f.trait?'#ffe08a':'#c88a5a',2.500)+W([0,1,2,3,4,5,6].map(i=>`M${88+i*19} ${y}l-1 -6M${76+i*23} ${y+44}l-1 6`).join(''),'#d9a441',1.500))(f.trait?258:270));
  s+=H('narguile',232,216,60,102,D.table(236,276,50,'#8a4a1c')+P('M252 276V260Q246 248 260 244Q274 248 268 260V276Z','#2a8a9a','stroke="#d9a441" stroke-width="1.500"')+W('M260 244V226','#d9a441',4)+C(260,222,5,'#d9a441'));
  return s+loot(S,'lampe_',270,206,1);
}
function bai(S){
  const f=S.st.f;let s=D.mur('ntc','car','#bff0ff','ntf')+D.haut('#d9a441',8);
  s+=G.g(S,'cou',1);
  const V=['#d9543c','#e8b53c','#3f86b8'];
  s+=H('vitrailB',112,44,136,132,arc(116,48,128,126,f.coloriage?'#1c3a4a':'#2a3a44','stroke="#d9a441" stroke-width="3.500"')+[[130,96],[158,96],[186,96],[214,96],[130,126],[158,126],[186,126],[214,126],[158,150],[186,150]].map(([x,y],i)=>at(x+8,y+4,P('M0 -13L11 0L0 13L-11 0Z',f.coloriage?V[i%3]:'#5a6a74','stroke="#0c2430" stroke-width="2"'))).join('')+at(180,74,P(star(10,8,.6),f.coloriage?'#ffe08a':'#6a7a84')));
  s+=H('bassin',80,236,200,82,P('M88 318L104 250H256L272 318Z','#1c6a7a','stroke="#f4ead0" stroke-width="4"')+W('M112 274Q130 268 148 274T184 274M150 294Q170 288 190 294T230 294','#bff0ff',2.500)+[[130,262],[214,280],[168,306]].map(([x,y])=>at(x,y,[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">${E(0,-5,3,5,'#ff9ab8')}</g>`).join('')+C(0,0,2.500,'#ffd36b'),1)).join('')+(f.coloriage?P('M150 176L120 300H240L212 176Z','#ffd36b','opacity=".18"'):''));
  return s+loot(S,'parfum',306,276,1)+H('serviettes',282,284,60,34,R(286,298,40,8,'#f4ead0',4)+R(286,306,40,10,'#e0a0b8',4));
}
function tre(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('ntd','pie','#ffd36b','ntf')+D.haut('#d9a441',8)+susp(180,40,'#ffb04a');
  s+=G.d(S,'tro',1);
  s+=H('or',70,246,226,72,P('M72 318Q96 258 138 270Q170 246 206 268Q250 252 294 318Z',U('nor_'),'stroke="#6a4408" stroke-width="2"')+Array.from({length:26},(_,i)=>C((92+hash(i)*180).toFixed(0),(284+hash(i+7)*30).toFixed(0),5,'#ffe9a0','stroke="#a8741c" stroke-width="1.200"')).join('')+at(116,280,P('M0 -9L8 -2L0 9L-8 -2Z','#e0405a'))+at(238,286,P('M0 -9L8 -2L0 9L-8 -2Z','#3fd0a0')));
  s+=H('coffreG',134,190,96,82,D.malle(138,202,88,64,'#6a2a4a',f.carre)+[0,1,2].map(i=>C(160+i*22,250,4,['#3fd0a0','#ffd36b','#6fb0ff'][i])).join(''));
  s+=H(fin?'go-dehors':'fenetreT',96,48,82,118,arc(100,52,74,112,U('nta'),'stroke="#d9a441" stroke-width="3.500"')+Array.from({length:9},(_,i)=>C((108+hash(i)*58).toFixed(0),(96+hash(i+5)*50).toFixed(0),1.300,'#fff')).join('')+(fin?at(137,136,P('M-34 -6Q-17 -14 0 -6T34 -6L28 8Q14 0 0 8T-28 8Z','#c8302c','stroke="#ffd36b" stroke-width="2.500"')):W('M118 86V164M137 74V164M156 86V164','#d9a441',2.500)));
  s+=H('genie',212,58,84,128,f.genie?`<g class="esc-bob">${P('M254 184Q232 164 250 146Q226 140 230 118H278Q282 140 258 148Q272 164 254 184Z','#5fb0e0','opacity=".9"')+at(254,96,D.tete({sk:'#6fc0f0',hs:2,b:1,h:'#1c3a6a',c:'#5fb0e0',hat:P('M-14 -16Q0 -34 14 -16Z','#fff')+C(0,-20,3.500,'#e0405a')}),.95)}</g>`:P('M240 174H268L262 162H246Z','#8a5a1c','stroke="#3a2408" stroke-width="1.500"')+D.etag(232,174,44));
  return s;
}
X.plan('palais',{
  n:'Mille et une nuits',d:'Un tapis volant dort quelque part dans le palais. Il ne se réveille que pour les gens bien élevés. Quatre lieux.',
  start:'Le vizir vous a invité pour le thé. Le thé est froid, le vizir est parti, et les portes sont fermées.',out:'Sur un tapis volant !',win:'Le tapis s’envole au-dessus des toits !',
  rooms:[['cou','Jardin','dans le jardin','Le jardin du palais. L’eau chante, le paon fait la roue.',cou],['tro','Trône','dans la salle du trône','La salle du trône. Un grand tapis, bien sage.',tro],['bai','Bains','aux bains','Les bains. De la vapeur, des fleurs, et un vitrail tout gris.',bai],['tre','Trésor','dans la salle du trésor','La salle du trésor. On n’ose pas marcher.',tre]],
  floors:[['Palais',['tre','tro','cou','bai']]],
  items:{plume:['Plume de paon',plume()],parfum:['Flacon de parfum',parfum()],lampe_:['Vieille lampe',lampeG()]},
  enig:{vortex:{t:'vortex',title:'Les faïences du jardin',col:[['#2a8a9a'],['#e0a83c'],['#8c2b5a']],tok:k=>[0,45].map(a=>`<g transform="rotate(${a})">${R(-12,-12,24,24,'none',1,'stroke="#fff" stroke-opacity=".75" stroke-width="2"')}</g>`).join('')+C(0,0,k*3+3,'#fff','opacity=".8"')},coloriage:{t:'coloriage',title:'Le vitrail des bains'},trait:{t:'trait',title:'La broderie du tapis'},carre:{t:'carre',title:'Le sceau du coffre'}},
  steps:[
    ['E','vortex','cou','zellige','Les faïences sont en place. Le paon, impressionné, vous offre une plume.','Des carreaux de faïence, tous mélangés.','','Le mur du jardin est en désordre.|Touchez les faïences, au-dessus de la fontaine.'],
    ['T','plume','cou'],['P','cou','bai','plume','La plume chatouille la serrure : elle rit et s’ouvre.','La serrure a l’air sensible.','Une serrure sensible, une plume…'],
    ['E','coloriage','bai','vitrailB','La lumière entre en couleurs dans l’eau. Un flacon de parfum brille au bord du bassin.','Un vitrail sans couleurs. Deux voisines ne doivent jamais se ressembler.','','Le vitrail des bains a perdu ses couleurs.|Touchez la grande fenêtre.'],
    ['T','parfum','bai'],['P','cou','tro','parfum','Une goutte de parfum : le garde invisible éternue et vous laisse passer.','« On n’entre pas ici en sentant le voyage », dit une voix sortie de nulle part.','Il faut sentir bon pour voir le trône.'],
    ['E','trait','tro','tapisV','Le tapis frémit et se soulève un peu ! Une vieille lampe roule de la table.','La broderie du tapis. Il faut la suivre sans jamais lever le doigt.','','Le tapis attend qu’on refasse sa broderie.|Touchez le tapis rouge.'],
    ['T','lampe_','tro'],['~','trait'],['P','tro','tre',0,'Le tapis se glisse sous la porte du trésor et l’ouvre de l’intérieur.','Une porte couverte d’or. Pas de serrure.','Le tapis a l’air de vouloir aider.'],
    ['U','genie','tre','genie','lampe_','Une fumée bleue, et voilà un génie ! « Un vœu ? Sortir ? Ouvre d’abord le coffre, je suis à cheval sur le règlement. »','Un socle vide, avec la marque d’une lampe.','Ce socle a perdu sa lampe.'],
    ['~','tre','genie'],['E','carre','tre','coffreG','Le coffre s’ouvre : le vœu est accordé ! Les barreaux de la fenêtre s’envolent.','Un sceau de neuf nombres.','Un sceau étrange. Il faudrait quelqu’un pour l’expliquer.','Le coffre est scellé par des nombres.|Touchez le grand coffre.'],
    ['X','tre','Vous montez sur le tapis. En bas, le paon vous fait signe de la queue.']],
  txt:{fontaine:'La fontaine. L’eau est à la rose.',palmiers:'Un palmier, plein de dattes.',paon:'Le paon est très content de lui.',trone:'Le trône du sultan. Interdit de s’asseoir. Vous vous asseyez. Vous vous relevez.',narguile:'Une carafe, sur une petite table.',bassin:'L’eau est tiède, des fleurs y flottent.',serviettes:'Des serviettes pliées.',or:'De l’or, encore de l’or. Le génie vous a à l’œil.',fenetreT:'Une fenêtre avec des barreaux dorés. Dehors, la nuit.',zellige:'Les faïences scintillent.',vitrailB:'Le vitrail chante dans la lumière.',tapisV:'Le tapis ronronne.',genie:'« Je peux retourner dans ma lampe ? »',coffreG:'Le coffre est ouvert.'},
  vue:R(0,0,96,64,'#2a3a7a')+C(78,13,7,'#fff3d0')+C(81,11,6.500,'#2a3a7a')+[[10,10],[24,18],[52,8],[64,20],[90,28]].map(([x,y])=>C(x,y,1.400,'#fff')).join('')+P('M0 64V48H14V42Q22 28 30 42V48H62V40Q72 24 82 40V48H96V64Z','#5a3a6a')+P('M20 36Q34 28 48 36T76 36L70 46Q58 38 48 46T26 46Z','#c8302c','stroke="#ffd36b" stroke-width="2"')+C(48,28,4,'#f4d0b0')+P('M42 38Q48 28 54 38Z','#fff')
});
})();
