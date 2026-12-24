/* Évasion, lieu « Jungle ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,flame,hash,D}=X;
X.grad({nqa:['#4a8a5a','#123420'],nqb:['#6a8a6a','#1c3424'],nqc:['#6a7a5a','#22281a'],nqd:['#3a5a4a','#0e1c16'],nqf:['#5a6a34','#24300f'],nqe:['#8fd8e8','#2f7a94']});
const G=X.portes({cla:['Clairière','#4a8a5a'],cas:['Cascade','#8fd8e8'],tem:['Temple','#8a8a6a'],sal:['Idoles','#c9a04a']},D.porte('#6a7a4a','#24301a'));
const feuil=(y,c,s)=>Array.from({length:10},(_,i)=>`<g transform="translate(${i*40} ${y}) rotate(${(hash(i+s)*70-35+180).toFixed(0)})">${P('M0 0Q-14 -26 0 -56Q14 -26 0 0Z',c,'stroke="#0a2010" stroke-width="1"')+W('M0 0V-50','#0a2010',1)}</g>`).join('');
const tronc=x=>P(`M${x-14} 0Q${x-6} 160 ${x-22} 320H${x+22}Q${x+6} 160 ${x+14} 0Z`,'#4a3420')+W(`M${x-4} 20Q${x+4} 160 ${x-6} 310`,'#2a1c10',2);
const fleur=(c='#ff6a9a')=>[0,72,144,216,288].map(a=>`<g transform="rotate(${a})">${E(0,-9,5.500,9,c,'stroke="#0003" stroke-width="1"')}</g>`).join('')+C(0,0,5,'#ffd36b');
const machette=()=>`<g transform="rotate(40)">${P('M-4 6V-18Q4 -20 6 -12V6Z','#c9d4db','stroke="#39424b" stroke-width="1.500"')+R(-5,6,12,12,'#8a5a34',2)}</g>`;
const jade=()=>P('M0 -15L13 -5L8 13H-8L-13 -5Z','#3fd0a0','stroke="#0e5a40" stroke-width="1.500"')+W('M0 -15L-4 -2L-8 13M0 -15L4 -2L8 13M-13 -5L-4 -2H4L13 -5','#c8fff0',1.200);
const masq=(c,k=0)=>P('M-15 -14Q0 -22 15 -14Q18 8 0 19Q-18 8 -15 -14Z',c,'stroke="#1c1008" stroke-width="1.500"')+C(-6,-4,3.500,'#1c1008')+C(6,-4,3.500,'#1c1008')+(k?R(-7,6,14,5,'#1c1008',1)+W('M-3 6V11M2 6V11','#fff',1.500):E(0,9,4,3,'#1c1008'))+W('M-10 -12H-3M10 -12H3','#fff',2);
const ID=[['#d9a441',0],['#5ab0c0',1],['#c86a4a',2]].map(([c,k])=>P('M-9 9V-4Q-9 -11 0 -11T9 -4V9Z',c,'stroke="#1c1008" stroke-width="1.200"')+C(-3.500,-3,1.700,'#1c1008')+C(3.500,-3,1.700,'#1c1008')+[W('M-3 4H3','#1c1008',1.500),C(0,4,2,'#1c1008'),W('M-3 5Q0 2 3 5','#1c1008',1.500)][k]);
const singe=()=>C(0,10,11,'#7a4a2a')+C(0,-8,12,'#7a4a2a')+C(-12,-8,5,'#c89a6a')+C(12,-8,5,'#c89a6a')+E(0,-5,8,8,'#e8c898')+C(-3,-9,1.800,'#1c1008')+C(3,-9,1.800,'#1c1008')+W('M-3 -2Q0 1 3 -2','#1c1008',1.500)+W('M10 16Q24 18 20 0','#7a4a2a',4);
function cla(S){
  const f=S.st.f,fin=X.fini(S);let s=R(0,0,360,320,U('nqa'))+[40,320].map(tronc).join('')+feuil(-6,'#2f7a3f',1)+R(0,300,360,120,U('nqf'))+feuil(438,'#1c4a24',4).replace(/rotate\((\d+)\)/g,(m,a)=>`rotate(${a-180})`);
  s+=G.g(S,'cas')+G.d(S,'tem');
  s+=H('lianes',76,18,132,190,[0,1,2,3,4,5].map(i=>W(`M${90+i*21} 10Q${100+i*21-(i&1)*24} 90 ${92+i*21+(i%3)*6} ${180-(i%2)*30}`,'#6a8a3a',4.500)).join('')+[96,140,184].map((x,i)=>at(x,176-i*12,fleur(['#ff6a9a','#ffb04a','#c88aff'][i]),.8)).join('')+(f.cordes?'':at(150,196,machette(),.8)));
  s+=H(fin?'go-dehors':'pirogue',208,196,88,122,fin?P('M214 318L236 200H276L292 318Z',U('nqe'))+P('M222 296Q252 312 284 296L278 308H228Z','#8a5a34','stroke="#2a160a" stroke-width="2"'):P('M212 316Q214 230 252 214T294 316Z','#1c4a24')+[0,1,2,3,4].map(i=>`<g transform="translate(${222+i*15} 312) rotate(${i*14-28})">${P('M0 0Q-13 -40 0 -86Q13 -40 0 0Z',['#2f7a3f','#3f8a4a'][i&1],'stroke="#0a2010" stroke-width="1"')}</g>`).join(''));
  return s+loot(S,'machette',148,286,1)+H('perroquet',228,120,56,70,W('M224 184H288','#4a3420',7)+P('M250 180Q238 156 252 140Q270 132 272 152Q272 172 258 182Z','#e0402c','stroke="#5a100c" stroke-width="1.500"')+P('M246 176L238 204L252 184Z','#3f86b8')+P('M254 158Q264 158 262 176Q252 172 254 158Z','#ffd36b')+C(263,146,2,'#1c1008')+P('M271 146L279 150L270 154Z','#39424b'));
}
function cas(S){
  const f=S.st.f;let s=R(0,0,360,320,U('nqb'))+feuil(-6,'#2f7a3f',7)+P('M0 110Q50 90 96 120V320H0ZM264 116Q310 92 360 112V320H264Z','#5a6a5a')+R(94,60,172,240,U('nqe'))+W([0,1,2,3,4,5,6,7].map(i=>`M${106+i*21} ${70+i%3*18}V${270-i%2*20}`).join(''),'#fff',3,'opacity=".55"')+R(0,296,360,124,'#2f7a94')+W('M10 330H80M130 350H230M260 326H340M40 384H140M220 390H320','#8fd8e8',2.500);
  s+=G.d(S,'cla',1);
  s+=H('rochers',84,252,200,84,[[104,300,1],[148,312,2],[196,302,3],[244,314,1],[128,278,2],[218,280,4],[172,286,2]].map(([x,y,n])=>E(x,y,19,9,f.sauts?'#9aaa8a':'#7a8a7a','stroke="#2a3a2a" stroke-width="1.500"')+T(x,y+4.500,n,12,'#fff','font-weight="600"')).join(''));
  s+=H('grenouille',18,266,48,44,E(42,296,15,10,'#4aa04a','stroke="#12401a" stroke-width="1.500"')+C(34,286,6,'#4aa04a')+C(50,286,6,'#4aa04a')+C(34,285,2.500,'#1c1008')+C(50,285,2.500,'#1c1008')+W('M34 299Q42 304 50 299','#12401a',1.500));
  return s+loot(S,'jade',180,236,1.050)+H('arcC',110,70,140,60,W('M116 128Q180 50 244 128','#ff6a5a',4,'opacity=".6"')+W('M122 130Q180 60 238 130','#ffd36b',4,'opacity=".6"')+W('M128 132Q180 70 232 132','#6fe07a',4,'opacity=".6"'));
}
function tem(S){
  const f=S.st.f;let s=D.mur('nqc','pie','#1c2414','nqf')+feuil(-10,'#2f6a34',3)+W('M20 0Q30 120 12 240M344 0Q330 100 350 220','#4a7a3a',5);
  s+=G.g(S,'cla',1)+G.d(S,'sal');
  s+=H('masques',76,58,208,92,R(80,62,200,84,'#4a5038',4,'stroke="#1c2414" stroke-width="2.500"')+['#d9543c','#e8b53c','#4aa0a0','#a060c0'].map((c,i)=>at(110+i*47,104,masq(f.memoire?c:'#8a8a72',i&1),1.150)).join(''));
  s+=H('gardienT',112,170,136,148,R(116,292,128,26,'#7a7a5a',2,'stroke="#1c2414" stroke-width="2"')+P('M130 292V220Q130 184 180 184T230 220V292Z','#8a8a6a','stroke="#1c2414" stroke-width="2.500"')+C(160,226,11,'#1c2414')+C(200,226,11,'#1c2414')+C(160,226,5,f.sceller?'#3fd0a0':'#5a5a44')+C(200,226,5,f.sceller?'#3fd0a0':'#5a5a44')+R(154,254,52,20,'#1c2414',3)+W('M164 254V274M175 254V274M186 254V274M196 254V274','#c8c8a0',4)+P('M180 194L188 204L180 214L172 204Z',f.sceller?'#3fd0a0':'#1c2414'));
  return s+at(50,0,H('serpent',18,232,48,86,W('M42 316Q18 304 34 288T44 262T30 240','#c8a02c',8)+W('M42 316Q18 304 34 288T44 262T30 240','#5a3a0c',2,'stroke-dasharray="4 7"')+C(30,238,6,'#c8a02c')+C(28,236,1.500,'#1c1008')));
}
function sal(S){
  const f=S.st.f;let s=D.mur('nqd','pie','#c9d8a0','nqf')+D.haut('#0a140e',14)+[74,286].map(x=>W(`M${x} 150V128`,'#59656f',5)+flame(x,120,1.300)).join('');
  s+=G.g(S,'tem',1);
  s+=H('idoles',88,150,184,168,R(92,246,176,72,'#6a7a5a',2,'stroke="#0e1c10" stroke-width="2.500"')+ID.map((g,i)=>at(126+i*54,214,g,2.500)).join('')+[0,1,2].map(i=>T(126+i*54,290,f.equations?'✓':'?',26,'#ffd36b','font-weight="700"')).join(''));
  s+=H('soleilM',134,40,92,92,`<g class="esc-seul">${C(180,86,28,'#d9a441','stroke="#5a3508" stroke-width="3"')}</g>`+[0,1,2,3,4,5,6,7].map(i=>`<g transform="rotate(${i*45} 180 86)">${P('M174 54L180 40L186 54Z','#d9a441')}</g>`).join('')+C(171,82,3,'#5a3508')+C(189,82,3,'#5a3508')+W('M170 96Q180 102 190 96','#5a3508',2.500));
  return s+loot(S,'pagaie',280,268,1)+H('singe',282,196,62,62,at(312,226,singe(),1)+W('M286 252H342','#4a3420',6));
}
const pagaie=()=>`<g transform="rotate(38)">${W('M0 -18V4','#8a5a34',4)+P('M-6 4Q0 0 6 4L5 20Q0 23 -5 20Z','#a8743c','stroke="#3a2010" stroke-width="1.500"')+W('M-5 -18H5','#8a5a34',4)}</g>`;
X.plan('jungle',{
  n:'Jungle',d:'La carte était à l’envers, le guide aussi. Au milieu des lianes, un temple n’attend que vous. Quatre lieux.',
  start:'Votre guide a crié « Par ici ! », puis plus rien. La pirogue est derrière un mur de feuilles.',out:'Au fil de l’eau !',win:'La pirogue glisse sur la rivière !',
  rooms:[['cla','Clairière','dans la clairière','La clairière. Un perroquet commente chacun de vos gestes.',cla],['cas','Cascade','à la cascade','La cascade. L’air est plein de gouttes et de lumière.',cas],['tem','Temple','dans le temple','Le temple. Une énorme tête de pierre barre le passage.',tem],['sal','Idoles','dans la salle des idoles','La salle des idoles. Trois petites statues vous sourient.',sal]],
  floors:[['Forêt',['cas','cla']],['Ruines',['tem','sal']]],
  items:{machette:['Machette',machette()],jade:['Pierre de jade',jade()],pagaie:['Pagaie',pagaie()]},
  enig:{cordes:{t:'cordes',title:'Les lianes emmêlées',haut:'branche',bas:i=>at(0,2,fleur(['#ff6a9a','#ffb04a','#c88aff','#6fd0ff','#fff0a0','#ff8a6a'][i%6]),.95),co:['#7a9a44']},sauts:{t:'sauts',title:'Les rochers de la cascade',me:()=>at(0,0,singe(),.8)},memoire:{t:'memoire',title:'Le mur des masques'},equations:{t:'equations',title:'Les trois idoles',sy:[[ID[0],'l’idole dorée'],[ID[1],'l’idole bleue'],[ID[2],'l’idole rouge']]}},
  steps:[
    ['E','cordes','cla','lianes','Vous tirez sur la bonne liane : une machette tombe à vos pieds !','Des lianes, des fleurs, et quelque chose qui brille là-haut.','','Quelque chose est accroché dans les lianes.|Touchez les lianes.'],
    ['T','machette','cla'],['P','cla','cas','machette','Quelques coups de machette, et voilà la cascade.','Un mur de feuilles.','Le chemin de la cascade est envahi par les feuilles.'],
    ['E','sauts','cas','rochers','De rocher en rocher, vous voilà derrière la chute. Une pierre verte y brillait.','Des rochers numérotés. Un petit singe vous montre comment faire.','','Il y a quelque chose derrière la cascade.|Touchez les rochers.'],
    ['T','jade','cas'],['~','sauts'],['P','cla','tem',0,'Le perroquet crie « Sésame ! ». La porte du temple s’ouvre.','Le perroquet crie : « Pas encore ! Pas encore ! »','Le perroquet a changé d’avis sur le temple.'],
    ['E','memoire','tem','masques','Les masques reprennent leurs couleurs. Un creux apparaît au front de la statue.','Des masques gris. Ils vous montrent des images, puis les cachent.','','Les masques ont une histoire à raconter.|Touchez les masques, au mur du temple.'],
    ['U','sceller','tem','gardienT','jade','Les yeux de la statue s’allument : elle recule en grondant.','La tête de pierre a un creux au milieu du front.','Il manque une pierre à la statue.'],
    ['~','memoire','sceller'],['P','tem','sal',0,'La salle des idoles est ouverte.','La tête de pierre vous fixe. Pas question de passer sous son nez.','La statue a libéré le passage.'],
    ['E','equations','sal','idoles','Les idoles applaudissent. Le singe vous tend une pagaie !','Chaque idole vaut un nombre. Laquelle vaut quoi ?','','Les idoles aiment le calcul.|Touchez les trois statues.'],
    ['T','pagaie','sal'],['U','degager','cla','pirogue','pagaie','Vous écartez les feuilles avec la pagaie. La pirogue est là !','Derrière ces feuilles, on devine la rivière. Mais sans pagaie…','La pirogue vous attend, mais il faut de quoi ramer.'],
    ['X','cla','Le courant vous emporte. Le perroquet crie : « Bon débarras ! Revenez vite ! »']],
  txt:{perroquet:'« Bonjour ! Bonjour ! Pas par là ! »',grenouille:'Une grenouille. Croa.',arcC:'Un arc-en-ciel dans les gouttes.',serpent:'Un serpent. Il dort. Laissez-le dormir.',soleilM:'Un soleil d’or, qui sourit depuis mille ans.',singe:'Le petit singe imite tout ce que vous faites.',lianes:'Les lianes se balancent.',rochers:'Les rochers sont encore mouillés.',masques:'Les masques sourient.',gardienT:'La statue a l’air soulagée.',idoles:'Les trois idoles sont satisfaites.',pirogue:'La pirogue est prête.'},
  vue:R(0,0,96,64,'#2f7a4a')+P('M30 64V34L48 18L66 34V64Z','#8a8a6a')+R(40,40,16,24,'#1c2414')+C(48,30,5,'#d9a441')+[0,1,2,3,4,5,6].map(i=>`<g transform="translate(${i*16} -4) rotate(${180+(i%3-1)*24})">${P('M0 0Q-7 -14 0 -30Q7 -14 0 0Z',['#1c5a2c','#3f9a4a'][i&1])}</g>`).join('')+[4,20,76,92].map((x,i)=>`<g transform="translate(${x} 66) rotate(${(i-1.500)*16})">${P('M0 0Q-8 -16 0 -34Q8 -16 0 0Z',['#1c5a2c','#3f9a4a'][i&1])}</g>`).join('')+at(80,28,fleur(),.6)
});
})();
