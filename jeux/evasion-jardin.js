/* Évasion, lieu « Jardin japonais » : le portail ne s'ouvre qu'à la lumière. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.nim)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,flame,lose,hash,floor,D}=X;
X.grad({jaC:['#f0b8a0','#f8e4c0'],jaS:['#b8d4d8','#e8e8d0'],jaE:['#8fb8d0','#f0d8c0'],jaT:['#c8a878','#6a4a2c'],jaP:['#5a2a24','#1e0e0c'],jaF:['#b8a888','#6a5a42'],jaG:['#7a9a5a','#3a5a34'],verm:['#e0583c','#a02c1c']});
const DO={f:'#8a2c1c',leaf:(y,w,h)=>R(0,y,w,h,'#f4ead0',1)+W([1,2].map(i=>`M${w*i/3} ${y}V${y+h}`).join('')+[1,2,3,4,5].map(i=>`M0 ${y+h*i/6}H${w}`).join(''),'#5a3420',1.800)+R(0,y,w,h,'none',1,'stroke="#5a3420" stroke-width="3"')};
const mont=()=>P('M0 236L70 150L108 190L176 96L246 186L290 150L360 226V320H0Z','#8aa0b4','opacity=".75"')+P('M176 96L150 134L168 128L178 140L190 126L206 134Z','#fff');
const pin=(x,y,k=1)=>at(x,y,W('M0 0Q-8 -30 6 -56Q14 -74 4 -92','#5a3420',7)+[[4,-94,30],[22,-66,24],[-18,-50,24]].map(([a,b,r])=>E(a,b,r,r*.42,'#3a6a3a')+E(a-3,b-4,r*.7,r*.24,'#5a8a4a')).join(''),k);
const ceri=(x,y,k=1)=>at(x,y,W('M0 0Q-4 -40 -14 -70M-4 -34Q14 -54 24 -74','#5a3428',7)+Array.from({length:22},(_,i)=>C((Math.cos(i*2.400)*(10+i*1.500)).toFixed(1),(-82+Math.sin(i*2.400)*(6+i)).toFixed(1),8+hash(i)*5,i%3?'#f4a8c0':'#ffd0dc','opacity=".95"')).join(''),k);
const lanP=(x,y,on,k=1)=>at(x,y,R(-16,-8,32,8,'#7a8286',1)+R(-6,-34,12,26,'#8a9296')+R(-14,-42,28,8,'#7a8286',1)+R(-11,-62,22,20,'#8a9296')+R(-6,-58,12,13,on?'#ffe08a':'#2a3034')+(on?C(0,-52,30,U('glow')):'')+P('M-22 -62L0 -80L22 -62Z','#6a7276')+C(0,-82,4,'#7a8286'),k);
const perle=()=>C(0,0,13,'#e8f4f0','stroke="#8ab0a8" stroke-width="1.500"')+C(-4,-5,4,'#fff')+C(3,4,6,'#c8e0e8','opacity=".6"');
const tabl=()=>P('M-14 -12H2L14 0V14H-14Z','#8a5a34','stroke="#2a160a" stroke-width="1.500"')+P('M-9 -7H0L-9 2Z','#e0604c')+P('M2 2H10V10H2Z','#4f9bd6')+P('M-9 4L-2 11H-9Z','#e8a93c');

function ent(S){
  const f=S.st.f,op=f.miroirs;let s=R(0,0,360,320,U('jaC'))+C(74,60,24,'#fff3d8')+mont()+R(0,226,360,94,U('jaG'))+floor('jaF');
  s+=ceri(70,250,1.150)+pin(306,250,1);
  s+=D.g(S,'eta',f.eta,'Étang','#8fb8d0',DO)+D.d(S,'kar',f.kar,'Jardin sec','#b8d4d8',DO);
  s+=H(op?'go-dehors':'portail',100,78,160,240,P('M92 96Q180 112 268 96L272 82Q180 100 88 82Z',U('verm'),'stroke="#4a1208" stroke-width="2"')+R(104,122,152,11,U('verm'),1,'stroke="#4a1208" stroke-width="1.500"')+R(116,96,13,222,U('verm'),1,'stroke="#4a1208" stroke-width="1.500"')+R(231,96,13,222,U('verm'),1,'stroke="#4a1208" stroke-width="1.500"')+R(168,104,24,20,'#2a1a14',1)+at(180,114,SY.soleil('#ffd36b'),.9)
    +(op?P('M129 318V240Q180 220 231 240V318Z','#f8e4c0')+P('M160 318L174 240H186L206 318Z','#c9b48a'):R(129,196,51,122,'#8a5a34',0,'stroke="#2a160a" stroke-width="2"')+R(180,196,51,122,'#8a5a34',0,'stroke="#2a160a" stroke-width="2"')+W('M142 200V318M155 200V318M168 200V318M192 200V318M205 200V318M218 200V318','#2a160a',1.300)+C(172,262,4,U('laiton'))+C(188,262,4,U('laiton'))));
  s+=H('lant',62,232,48,86,lanP(86,318,op))+H('lant2',250,232,48,86,lanP(274,318,op));
  return s;
}
function eta(S){
  const f=S.st.f;let s=R(0,0,360,320,U('jaE'))+mont()+R(0,214,360,20,U('jaG'))+R(0,230,360,90,'#5a9ab0')+W(Array.from({length:7},(_,i)=>`M0 ${240+i*12}q18 -5 36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0`).join(''),'#9fd0dc',1.500,'opacity=".6"')+floor('jaF');
  s+=pin(92,232,1.050);
  s+=D.d(S,'ent',1,'Entrée','#f0b8a0',DO)+D.g(S,'the',f.the,'Thé','#c8a878',DO);
  s+=H('pontj',130,196,150,64,P('M132 256Q204 186 278 256L270 260Q204 204 140 260Z',U('verm'),'stroke="#4a1208" stroke-width="2"')+W('M138 236Q204 168 272 236','#c8442c',4)+[150,177,204,231,258].map(x=>W(`M${x} ${254-Math.sin((x-138)/134*Math.PI)*44}V${236-Math.sin((x-138)/134*Math.PI)*34}`,'#c8442c',4)).join(''));
  s+=H('dragon',66,236,62,82,R(72,290,50,28,'#7a8286',2,'stroke="#3a4246" stroke-width="1.500"')+P('M78 290Q70 262 90 254Q86 244 96 240L100 247L108 240L110 250Q124 256 116 268L106 270Q112 284 116 290Z','#6a9a8a','stroke="#2a4a40" stroke-width="1.500"')+C(104,254,2.500,'#ffd36b')+(f.dragon?at(114,276,perle(),.5):C(114,276,7,'#2a4a40','opacity=".5"')));
  s+=H('bassins',140,266,150,52,[0,1,2].map(i=>E(166+i*49,298,22,13,'#8a9296','stroke="#4a5256" stroke-width="2"')+E(166+i*49,297,17,9,f.dragon?U('eau'):'#4a5256')).join('')+W('M186 294H194M235 294H243','#8a5a34',5));
  if(f.ecluses)s+=`<g pointer-events="none" class="esc-bob">${P('M204 252Q220 236 236 250L246 242L244 258L234 254Q220 264 204 252Z','#ff8a3c','stroke="#8a3a10" stroke-width="1.300"')}${C(211,250,1.800,'#1c1c22')}</g>`;
  return s+loot(S,'clet',216,292,1);
}
function kar(S){
  const f=S.st.f;let s=R(0,0,360,320,U('jaS'))+R(0,120,360,120,'#e8dcc0')+W('M0 120H360','#6a4a34',9)+W(Array.from({length:12},(_,i)=>`M${i*33} 124V238`).join(''),'#c9b894',1.500)+R(0,232,360,88,'#d8ccaa')+floor('jaF');
  s+=ceri(290,150,.8)+pin(96,140,.75);
  s+=D.g(S,'ent',1,'Entrée','#f0b8a0',DO);
  s+=H('sable',72,244,220,74,W(Array.from({length:6},(_,i)=>`M74 ${254+i*11}q28 -8 56 0t56 0t56 0t48 0`).join(''),'#b0a27c',1.800)+[[110,276,20,12],[186,292,26,15],[250,270,17,11]].map(([x,y,a,b])=>[1.600,1.300].map(k=>E(x,y,a*k,b*k,'none','stroke="#b0a27c" stroke-width="1.500"')).join('')+E(x,y,a,b,'#6a7478','stroke="#3a4246" stroke-width="1.500"')+E(x-4,y-4,a*.5,b*.3,'#8a969a')).join(''));
  s+=H('jardinier',150,136,56,104,W('M202 150L188 238','#8a5a34',4)+W('M178 238H200M180 238V246M187 238V246M194 238V246','#8a5a34',3)+at(172,204,D.tete({hs:2,h:'#d8d8d4',b:1,c:'#4a6a7a',hat:P('M-28 -12L0 -34L28 -12Q0 -6 -28 -12Z','#d8b060','stroke="#6a4a1c" stroke-width="1.300"')}),.95));
  s+=loot(S,'perle',176,250,1);
  return s+H('fontaine',232,186,58,52,W('M240 192L276 204','#8aa05a',7)+E(272,230,18,9,'#7a8286','stroke="#3a4246" stroke-width="1.500"')+E(272,228,13,5,'#7ac0d8')+W('M276 206V226','#bfe8f4',2.500));
}
function the(S){
  const f=S.st.f;let s=R(0,0,360,320,U('jaT'))+[0,1,2,3].map(i=>R(4+i*90,24,82,150,'#f4ead0',1,'stroke="#5a3420" stroke-width="3"')+W(`M${31+i*90} 24V174M${59+i*90} 24V174M${4+i*90} 61H${86+i*90}M${4+i*90} 99H${86+i*90}M${4+i*90} 137H${86+i*90}`,'#5a3420',1.500)).join('')+R(0,0,360,18,'#4a2a18')+R(0,176,360,8,'#5a3420')+floor('jaF')+W('M0 350H360M120 318V420M240 318V420','#6a5a3a',3,'opacity=".6"');
  s+=D.d(S,'eta',1,'Étang','#8fb8d0',DO)+D.g(S,'pag',f.pag,'Pagode','#5a2a24',DO);
  s+=H('rouleau',160,40,46,110,R(160,42,46,6,'#5a3420',2)+R(164,48,38,92,'#fdf6e4')+R(160,138,46,6,'#5a3420',2)+W('M183 60Q170 76 184 84T180 112','#1c1c22',5)+C(192,122,4,'#c8281e'));
  s+=H('tablebas',96,232,170,86,R(98,256,166,9,'#7a3a24',3,'stroke="#2a0e06" stroke-width="1.500"')+R(110,265,10,34,'#5a2818')+R(242,265,10,34,'#5a2818')+P('M116 256Q112 236 132 236T148 256Z','#3a5a4a')+W('M148 244L158 238','#3a5a4a',4)+[170,186].map(x=>P(`M${x-6} 248H${x+6}L${x+4} 256H${x-4}Z`,'#c8d8c0')).join(''));
  s+=H('boite',204,224,52,34,R(206,228,48,28,'#a8743c',3,'stroke="#3a200c" stroke-width="2"')+[0,1,2,3,4,5].map(i=>P(`M${210+i*7.500} 232l4 5l-4 5l-4 -5Z`,i&1?'#5a2818':'#e0c080')).join('')+R(206,246,48,3,'#3a200c'))+loot(S,'tablette',230,216,1);
  s+=H('panneauj',70,190,76,40,R(72,192,72,36,'#4a2a18',2,'stroke="#d9a441" stroke-width="2"')+(f.tangram?P('M92 222L108 198L124 222Z','#ffd36b'):P('M92 222L108 198L124 222Z','#2a160c','stroke="#8a5a34" stroke-width="1.500" stroke-dasharray="3 3"')));
  return s+H('coussin',150,326,70,40,E(185,348,34,14,'#8c2b34','stroke="#3a0c14" stroke-width="1.500"')+E(185,344,28,9,'#b04050'));
}
function pag(S){
  const f=S.st.f,on=f.miroirs;let s=R(0,0,360,320,U('jaP'))+[30,330].map(x=>R(x-10,0,20,318,U('verm'))+R(x-14,0,28,12,'#d9a441')).join('')+R(0,0,360,20,'#8a2c1c')+W('M0 20H360M0 26H360','#d9a441',2)+floor('fW');
  s+=D.d(S,'the',1,'Thé','#c8a878',DO);
  s+=H('fenrond',134,36,92,92,C(180,82,44,'#4a1c14','stroke="#d9a441" stroke-width="5"')+C(180,82,38,U('jaC'))+P('M144 94L166 70L178 82L192 62L216 92A38 38 0 0 1 144 94Z','#8aa0b4')+C(200,62,7,'#fff6d8'));
  if(!on)s+=P('M170 118L70 300H150Z','#ffe9a8','opacity=".18" pointer-events="none"');else s+=P('M170 118L196 230L166 230Z','#ffe9a8','opacity=".4" pointer-events="none"');
  s+=H('bouddha',138,180,84,138,R(136,280,88,38,'#8a2c1c',2,'stroke="#d9a441" stroke-width="2"')+P('M146 280Q140 254 164 250Q158 236 160 224Q162 206 180 206T200 224Q202 236 196 250Q220 254 214 280Z',U('laiton'),'stroke="#6a4210" stroke-width="1.500"')+W('M171 226Q174 229 177 226M183 226Q186 229 189 226M176 236Q180 239 184 236','#6a4210',1.500)+C(180,202,5,'#d9a441')+(on?C(180,226,46,U('glow')):''));
  s+=H('mirs',60,206,70,112,[[84,250,-20],[108,284,25]].map(([x,y,a])=>W(`M${x} ${y}V318`,'#5a3420',4)+`<g transform="rotate(${a} ${x} ${y})">${E(x,y,17,21,U('laiton'),'stroke="#6a4210" stroke-width="1.500"')}${E(x,y,13,17,'#dff0f4')}${W(`M${x-6} ${y+6}L${x+5} ${y-9}`,'#fff',2.500)}</g>`).join(''));
  return s+H('gong',232,150,64,100,W('M238 250V160H290V250','#5a3420',6)+C(264,198,21,U('laiton'),'stroke="#6a4210" stroke-width="2.500"')+C(264,198,8,'#8a5a1c')+W('M264 160V178','#c9b48a',2));
}
X.add('jardin',{
  n:'Jardin japonais',d:'Le portail se ferme au coucher du soleil et ne s’ouvre que si la pagode s’illumine. Marchez doucement. Cinq tableaux.',
  start:'Le portail rouge se referme sans un bruit. Un vieux jardinier vous salue de loin.',out:'Le chemin du retour',win:'La lumière a ouvert le portail !',
  rooms:[['ent','Portail','devant le portail','Le portail rouge. Les pétales tombent sans se presser.',ent],['kar','Jardin sec','dans le jardin sec','Le jardin sec. Du sable, des pierres, et beaucoup de silence.',kar],['eta','Étang','au bord de l’étang','L’étang. Un dragon de pierre garde les bassins.',eta],['the','Maison de thé','dans la maison de thé','La maison de thé. L’eau vient de frémir.',the],['pag','Pagode','dans la pagode','La pagode. Un rayon de soleil cherche son chemin.',pag]],
  floors:[['Colline',['pag']],['Bord de l’eau',['eta','the']],['Jardin',['ent','kar']]],
  items:{perle:['Perle du dragon',perle()],clet:['Clé de la maison de thé',key('#6fc08a')],tablette:['Boîte de formes',tabl()]},
  enig:{
    pierres:{t:'pierres',title:'Le pas des pierres'},
    ecluses:{t:'ecluses',title:'Les bassins du dragon'},
    coulisse:{t:'coulisse',title:'La boîte à secret'},
    tangram:{t:'tangram',title:'L’ombre et les formes'},
    miroirs:{t:'miroirs',title:'Guider le soleil',but:'la statue',sy:'soleil'}
  },
  papers:{rouleauj:()=>['Le rouleau peint','<p>« Celui qui marche sur les pierres ne revient jamais sur ses pas. »</p><p>« Celui qui garde l’eau attend sa perle. »</p><p>« Celui qui ouvre la pagode donne une forme à l’ombre. »</p><p>« Quand la statue brille, le portail s’ouvre. »</p>']},
  goals:[
    {k:'kar',r:'ent',h:'d-kar',m:'Vous entrez dans le jardin sec sur la pointe des pieds.',n:'porte',s:['Le jardinier vous a fait signe, à droite.','Touchez la porte de droite du portail.']},
    {k:'pierres',r:'kar',h:'sable',if:f=>f.kar,m:'Vous avez touché chaque pierre une seule fois. Le jardinier s’incline et vous offre une perle.',n:'carillon',s:['Le jardinier veut vous voir marcher sur les pierres, sans revenir en arrière.']},
    {k:'t_perle',r:'kar',if:f=>f.pierres},
    {k:'eta',r:'ent',h:'d-eta',if:f=>f.t_perle,m:'L’étang est lisse comme un miroir.',n:'porte',s:['La perle appartient à quelqu’un, près de l’eau.','Au portail, touchez la porte de gauche.']},
    {k:'dragon',r:'eta',h:'dragon',if:f=>f.eta,run:S=>lose(S,'perle'),m:'Le dragon referme sa patte sur la perle. L’eau arrive dans les bassins.',n:'eau',s:['Le dragon de pierre tend une patte vide.','Touchez la perle, puis le dragon.']},
    {k:'ecluses',r:'eta',h:'bassins',if:f=>f.dragon,m:'L’eau est au bon niveau. Une carpe dorée saute et laisse tomber une clé.',n:'eau',s:['Les bassins doivent être remplis juste comme il faut.']},
    {k:'t_clet',r:'eta',if:f=>f.ecluses},
    {k:'the',r:'eta',h:'d-the',if:f=>f.t_clet,run:S=>lose(S,'clet'),m:'La porte de papier coulisse. Ça sent le thé vert.',n:'porte',s:['La clé de la carpe est verte comme le thé.','Touchez la clé, puis la porte de gauche de l’étang.']},
    {k:'coulisse',r:'the',h:'boite',if:f=>f.the,m:'Un dernier bloc glisse : la boîte s’ouvre sur des formes de bois.',n:'bois',s:['Sur la table, une boîte en marqueterie sans couvercle apparent. Il faut faire glisser ses pièces.']},
    {k:'t_tablette',r:'the',if:f=>f.coulisse},
    {k:'formes',r:'the',h:'panneauj',if:f=>f.t_tablette,run:S=>lose(S,'tablette'),m:'Les formes de bois sont devant le panneau creux.',n:'bois',s:['Un panneau creux, au mur, attend des formes.','Touchez la boîte de formes, puis le panneau, à gauche.']},
    {k:'tangram',r:'the',h:'panneauj',if:f=>f.formes,m:'La silhouette est complète. La porte de la pagode s’ouvre.',n:'carillon',s:['Couvrez toute la silhouette avec les pièces, sans qu’elles se chevauchent.']},
    {k:'pag',r:'the',h:'d-pag',if:f=>f.tangram,m:'La pagode est sombre, sauf un rayon de soleil.',n:'porte',s:['Le panneau a débloqué une porte.','Touchez la porte de gauche de la maison de thé.']},
    {k:'miroirs',r:'pag',h:'mirs',if:f=>f.pag,m:'La statue s’illumine, puis les lanternes, une à une, jusqu’au portail !',n:'fin',d:1300,s:['Un rayon de soleil entre dans la pagode. Les miroirs de bronze peuvent le guider.']},
    {k:'sortie',r:'ent',h:'go-dehors',if:f=>f.miroirs,m:'Le jardinier balaie déjà vos traces.',n:'carillon',d:1500,s:['Le portail est ouvert : sortez !']}
  ],
  spots:{
    portail:'Le portail est fermé. Au-dessus, un petit soleil doré. « Il s’ouvre à la lumière », dit une inscription.','go-dehors':{goal:'sortie'},lant:(S,f)=>f.miroirs?'La lanterne brille doucement.':'Une lanterne de pierre, éteinte.',lant2:(S,f)=>f.miroirs?'La lanterne brille doucement.':'Une lanterne de pierre. Elle attend le soir.','d-kar':{goal:'kar'},'d-eta':{goal:'eta',if:f=>f.t_perle,no:'Un écriteau : « On ne va pas voir le dragon les mains vides. »'},
    sable:{z:'pierres',say:'Allez de pierre en pierre, tout droit, sans jamais faire demi-tour.',done:'Le sable a gardé la trace de vos pas.'},jardinier:(S,f)=>f.pierres?'« Vous marchez bien. Le dragon sera content. »':'« Marchez sur chaque pierre, une seule fois. Je vous regarde. »',fontaine:'Toc. L’eau remplit le bambou. Toc.',
    pontj:'Un pont rouge, si courbé qu’il fait le gros dos.',dragon:{goal:'dragon',use:'perle',no:'Un dragon de pierre. Sa patte est vide et il a l’air vexé.',done:'Le dragon ronronne. Oui, ronronne.'},bassins:{z:'ecluses',if:f=>f.dragon,no:'Des bassins à sec. Le dragon a l’air de garder l’eau pour lui.',say:'Amenez l’eau jusqu’au trait rouge.',done:'Les bassins sont pleins comme il faut.'},'d-the':{goal:'the',use:'clet',no:'La maison de thé est fermée. Une petite serrure verte.'},
    rouleau:{paper:'rouleauj',say:'Un rouleau peint, recopié dans votre carnet.'},tablebas:'Le thé est servi. Il est encore trop chaud.',boite:{z:'coulisse',say:'Faites glisser les blocs pour dégager la pièce dorée.',done:'La boîte est ouverte.'},panneauj:(S,f,u)=>{if(f.tangram)return'La silhouette est complète.';if(f.formes){X.open('tangram','Choisissez une pièce, puis la case où la poser.');return}if(u==='tablette'){X.go('formes');return}return u?'Cela n’entre pas dans le creux.':'Un panneau de bois avec une forme creuse. Il manque les pièces.'},coussin:'Un coussin rouge. Vous vous asseyez deux minutes. Bon, cinq.','d-pag':{goal:'pag',if:f=>f.tangram,no:'La porte de la pagode n’a pas de poignée. Un fil de soie la relie au panneau.'},
    fenrond:'Une fenêtre ronde, comme une lune. Le soleil y passe tout juste.',bouddha:(S,f)=>f.miroirs?'La statue sourit dans la lumière.':'Une statue dorée, dans l’ombre. Il lui faudrait un peu de soleil.',mirs:{z:'miroirs',say:'Retournez les miroirs pour guider le rayon vers la statue.',done:'Les miroirs sont parfaitement réglés.'},gong:'Vous effleurez le gong. Tout le jardin vous regarde.'
  }
});
})();
