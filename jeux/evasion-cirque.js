/* Évasion, lieu « Cirque ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,star,loot,key,hash,D}=X;
X.grad({n7a:['#8c2430','#3a0e18'],n7b:['#3f6a7a','#16282e'],n7c:['#5a3a6a','#1e1228'],n7d:['#6a5a3a','#2a2214'],n7f:['#d8b070','#7a5a30']});
const G=X.portes({pis:['Piste','#b3303c'],rou:['Roulotte','#3f6a7a'],foi:['Foire','#5a3a6a'],men:['Ménagerie','#6a5a3a']},D.porte('#d9a02c','#5a1420'));
const raies=(a,b,h=320)=>[0,1,2,3,4,5,6,7,8,9].map(i=>P(`M180 -20L${i*40-20} ${h}H${i*40}Z`,i&1?a:b)).join('');
const nez=()=>C(0,0,13,'#e0302c','stroke="#6a0e0c" stroke-width="1.500"')+C(-4,-5,4,'#fff','opacity=".6"');
const cacah=()=>P('M-12 -10H12L9 16H-9Z','#fff','stroke="#a8301c" stroke-width="1.500"')+P('M-8 -10L-6 16H-2L-3 -10ZM3 -10L2 16H6L8 -10Z','#e0402c')+[[-7,-12],[0,-14],[7,-12]].map(([x,y])=>E(x,y,5,3.500,'#c8944a')).join('');
const hache=()=>W('M0 0L10 -10','#fff',2.500)+C(0,0,2.500,'#ffd36b');
const tabouret=(i,n)=>R(-(30+i*13),-14,60+i*26,28,['#d8402c','#3f86b8','#e8b53c','#4aa060','#a060c0','#e0683c'][i],3,'stroke="#2a1018" stroke-width="2"')+R(-(30+i*13),-14,60+i*26,6,'#fff4d8',2)+P(star(6),'#fff4d8','transform="translate(0 5)"');
const elephant=()=>E(0,0,40,30,'#8b98a8','stroke="#39424b" stroke-width="2"')+R(-32,18,14,34,'#8b98a8',4,'stroke="#39424b" stroke-width="1.500"')+R(14,18,14,34,'#8b98a8',4,'stroke="#39424b" stroke-width="1.500"')+C(-40,-14,22,'#8b98a8','stroke="#39424b" stroke-width="2"')+E(-26,-14,12,18,'#a8b4c0','stroke="#39424b" stroke-width="1.500"')+C(-48,-18,2.500,'#1c1c22')+W('M-58 -6Q-72 14 -62 34Q-56 44 -50 36','#8b98a8',9)+P('M-54 -34L-26 -32L-38 -46Z','#d8402c');
function pis(S){
  const f=S.st.f,fin=X.fini(S);let s=R(0,0,360,320,U('n7a'))+raies('#b3303c','#f0e0c0',250)+R(0,240,360,180,U('n7f'))+E(180,356,210,54,'none','stroke="#b3303c" stroke-width="12"')+E(180,356,210,54,'none','stroke="#ffd36b" stroke-width="3" stroke-dasharray="4 14"');
  s+=G.g(S,'rou')+G.d(S,'foi');
  s+=H(fin?'go-dehors':'entree',120,82,120,150,P('M126 232V130Q126 88 180 88T234 130V232Z',fin?U('aube'):'#1c0a10','stroke="#d9a441" stroke-width="4"')+(fin?C(180,140,14,'#fff6d8')+P('M126 232V130Q126 100 146 94Q150 170 130 232ZM234 232V130Q234 100 214 94Q210 170 230 232Z','#8c1e2c'):P('M126 232V130Q126 88 180 88V232Z','#a02a38')+P('M234 232V130Q234 88 180 88V232Z','#8c1e2c')+W('M150 100V228M205 100V228M180 92V232','#5a0e18',2))+R(150,68,60,17,'#1c0a10',3,'stroke="#d9a441" stroke-width="1.500"')+T(180,81,'SORTIE',12,'#ffd36b','font-weight="700"'));
  s+=H('bascule',104,232,152,86,P('M180 262L198 306H162Z','#d9a441','stroke="#5a3508" stroke-width="2"')+`<g ${A('levier','esc-turn',`transform-origin:180px 262px;transform:rotate(${f.levier?0:13}deg);--f:rotate(13deg)`)}>${R(112,257,136,9,'#3f86b8',4,'stroke="#14283a" stroke-width="1.500"')+C(122,250,7,'#d8402c')+C(238,250,7,'#e8b53c')}</g>`);
  return s+H('trapeze',246,30,60,90,W('M260 0V88M292 0V88','#f0e0c0',2)+R(254,86,44,6,'#d9a441',3))+H('canon',66,250,48,66,`<g transform="rotate(-34 88 290)">${R(68,278,46,22,'#39424b',8,'stroke="#0e1216" stroke-width="2"')}</g>`+C(86,304,12,'#5a3a20','stroke="#1c0e06" stroke-width="3"'));
}
function rou(S){
  const f=S.st.f;let s=D.mur('n7b','bois','#ffd36b')+D.haut('#8c2430',16)+D.sus(180,38,'#d9a441')+D.tapis('#8c2b4a','#ffd36b');
  s+=G.d(S,'pis',1);
  s+=H('gobelets',86,206,140,112,D.table(90,250,132,'#8c2b4a')+P('M90 256H222V276Q212 268 200 276T178 276T156 276T134 276T112 276T90 276Z','#5a1a30')+[118,156,194].map(x=>at(x,250,P('M-11 0L-14 -30H14L11 0Z','#d9a441','stroke="#5a3508" stroke-width="1.500"')+R(-15,-33,30,6,'#fff0b0',2))).join(''));
  s+=H('affiches',72,56,120,108,D.affiche(76,60,52,74,'#ffd36b',at(102,96,D.tete({hs:0,m:1,c:'#1c1c22',hat:R(-12,-42,24,20,'#1c1c22',2)+R(-18,-24,36,5,'#1c1c22',2)}),.7)+T(102,130,'ZÉPHIR',9.500,'#8c2430','font-weight="700"'))+D.affiche(136,68,52,66,'#8fd0e0',at(162,104,elephant(),.42)+T(162,130,'ROSALIE',9,'#14283a','font-weight="700"')));
  s+=H('miroirR',210,58,64,92,E(242,102,26,38,'#cfeaf2','stroke="#d9a441" stroke-width="5"')+W('M228 116L250 80','#fff',4,'opacity=".7"'));
  s+=H('coffreR',236,262,58,56,D.malle(240,272,52,44,'#3f5fa8',f.bonneteau))+loot(S,'nez',266,266,.95);
  return s+H('chapeaux',14,170,52,60,D.etag(16,226,48)+R(28,190,24,34,'#1c1c22',2)+R(18,220,44,6,'#1c1c22',2)+R(28,212,24,6,'#d8402c'))+H('malle',14,258,56,60,D.caisse(18,270,48,46,'#a8743c'));
}
function foi(S){
  const f=S.st.f;let s=D.mur('n7c','ray','#ffd0f0','n7f')+W('M0 30Q90 60 180 30T360 30','#1c0e28',2)+Array.from({length:13},(_,i)=>C(i*30,30+Math.abs(Math.sin(i*Math.PI/6))*13,5,['#ffd36b','#ff8a6a','#8fe0ff'][i%3])).join('');
  s+=G.g(S,'pis',1)+G.d(S,'men');
  s+=H('stand',84,76,132,242,R(88,110,124,120,'#2a1838',2)+P('M80 84H220L228 112H72Z','#f0e0c0')+[0,1,2,3].map(i=>P(`M${80+i*36} 84H${98+i*36}L${96+i*40} 112H${74+i*40}Z`,'#d8402c')).join('')+C(150,170,40,'#f4ead0','stroke="#2a1008" stroke-width="2"')+C(150,170,30,'#24242a')+C(150,170,21,'#3f86b8')+C(150,170,12,'#d8402c')+C(150,170,5,'#ffd36b')+(f.cible?[[143,162],[156,176],[166,158]].map(([x,y])=>at(x,y,hache(),.9)).join(''):'')+R(82,232,136,14,'#a8743c',2)+R(88,246,124,72,'#8c2430')+W('M108 246V318M130 246V318M152 246V318M174 246V318M196 246V318','#5a1018',2));
  s+=H('barbe',228,236,62,82,W('M258 318V262','#f4ead0',4)+C(258,256,18,'#ff9ac8')+C(246,264,12,'#ffb0d8')+C(270,264,12,'#ffb0d8')+C(258,244,12,'#ffc4e4'));
  return s+loot(S,'cacah',200,222,1)+H('ballons',228,84,60,130,W('M244 122Q250 170 258 212M262 112Q262 160 258 212M280 126Q270 170 258 212','#f4ead0',1.500)+E(244,106,13,17,'#ff5a4c')+E(262,96,13,17,'#ffd36b')+E(280,110,13,17,'#5fc0f0'));
}
function men(S){
  const f=S.st.f;let s=D.mur('n7d','bois','#1a140a','n7f')+D.haut('#1c160c',16)+D.sus(110,36)+D.sus(250,36);
  s+=G.g(S,'foi',1);
  s+=H('rosalie',84,140,140,178,at(162,258,`<g ${A('nourrir','esc-salut')}>${elephant()}</g>`,1.150)+(f.nourrir?at(200,196,SY.musique('#ffd36b'),1.400):''));
  s+=H('tabourets',228,206,78,112,(f.crepes?[4,3,2,1,0]:[1,3,0,4,2]).map((k,i)=>at(267,304-i*20,tabouret(k),.32*1.45)).join(''));
  s+=H('cage',222,60,86,104,R(226,64,78,96,'#120e08',3,'stroke="#d9a441" stroke-width="3"')+at(265,120,C(0,0,20,'#e0a04a')+C(0,0,27,'none','stroke="#a8641c" stroke-width="10"')+C(-7,-4,2.500,'#1c1008')+C(7,-4,2.500,'#1c1008')+P('M-4 4H4L0 8Z','#3a1c08'))+W([0,1,2,3,4,5].map(i=>`M${234+i*13} 64V160`).join(''),'#d9a441',2.500));
  return s+loot(S,'poids',290,196,.95);
}
const poids=()=>C(-10,0,9,'#39424b')+C(10,0,9,'#39424b')+R(-10,-3,20,6,'#8b98a8')+C(-12,-3,2.500,'#8b98a8');
X.plan('cirque',{
  n:'Cirque',d:'Le chapiteau est monté, le public est parti, et vous êtes resté sous les gradins. Pour sortir, il faut entrer en scène. Quatre lieux.',
  start:'Une trompette, un roulement de tambour, puis plus rien. Le chapiteau est vide. Enfin, vide… Rosalie l’éléphante est là.',out:'Sous les bravos !',win:'Le grand rideau s’ouvre, vous saluez !',
  rooms:[['pis','Piste','sur la piste','La piste aux étoiles. La sortie est cachée par un grand rideau rouge.',pis],['rou','Roulotte','dans la roulotte','La roulotte de Zéphir le magicien. Rien n’y est ce qu’il paraît.',rou],['foi','Foire','à la foire','La foire. Les ampoules grésillent encore.',foi],['men','Ménagerie','à la ménagerie','La ménagerie. Rosalie agite les oreilles.',men]],
  floors:[['Sous le chapiteau',['pis']],['Autour',['rou','foi','men']]],
  items:{nez:['Nez rouge',nez()],cacah:['Cacahuètes',cacah()],poids:['Haltère',poids()]},
  enig:{bonneteau:{t:'bonneteau',title:'Les gobelets de Zéphir',obj:()=>at(0,-6,nez(),.8),bg:'#5a1a30',cup:()=>P('M-15 0L-19 -46H19L15 0Z','#d9a441','stroke="#5a3508" stroke-width="1.500"')+R(-20,-50,40,8,'#fff0b0',3)+at(0,-24,SY.etoile('#8c2430'),1.200)},cible:{t:'cible',title:'Le stand de tir',fl:'fléchette'},crepes:{t:'crepes',title:'La pyramide de tabourets',nm:'caisse',tok:tabouret},levier:{t:'levier',title:'La grande bascule'}},
  steps:[
    ['P','pis','rou',0,'La roulotte du magicien n’est jamais fermée. C’est peut-être un piège.','','Quelqu’un doit bien savoir comment sortir.'],
    ['E','bonneteau','rou','gobelets','Le nez rouge était bien là ! La malle s’ouvre dans un nuage de paillettes.','Trois gobelets, un nez rouge, et un magicien malhonnête.','','Zéphir vous a laissé un jeu.|Touchez les gobelets, dans la roulotte.'],
    ['T','nez','rou'],['P','pis','foi','nez','Avec un nez rouge, vous faites partie de la troupe.','« Artistes seulement », dit une affiche.','La foire est réservée aux artistes. À quoi reconnaît-on un artiste, ici ?'],
    ['E','cible','foi','stand','Le compte exact ! Vous gagnez un cornet de cacahuètes.','Un stand de tir. Il faut un total précis, pas un point de plus.','','Un stand est encore ouvert.|Touchez le stand de tir.'],
    ['T','cacah','foi'],['P','foi','men',0,'La ménagerie s’ouvre : une trompe a tiré le verrou.','Un barrissement, derrière la porte. On ne vient pas les mains vides.','Avec des cacahuètes, on peut aller voir Rosalie.'],
    ['U','nourrir','men','rosalie','cacah','Rosalie barrit de joie. Elle vous laisse approcher de ses tabourets.','Rosalie regarde vos mains, puis vos poches.','Rosalie est gourmande.'],
    ['E','crepes','men','tabourets','La pyramide est parfaite ! Un haltère roule de tout en haut.','Des tabourets d’éléphant, empilés n’importe comment.','Rosalie protège ses tabourets. Il faudrait l’amadouer.','La pyramide de tabourets est à refaire.|Touchez la pile, à la ménagerie.'],
    ['T','poids','men'],['U','charger','pis','bascule','poids','L’haltère est posé près de la bascule. À vous de jouer.','La bascule penche. Il manque un poids pour travailler sérieusement.','La grande bascule de la piste manque de poids.'],
    ['E','levier','pis','bascule','Équilibre parfait. Le contrepoids du rideau se met en marche !','Des poids, des crochets, et un numéro d’équilibriste.','','La bascule commande le rideau.|Touchez encore la bascule.'],
    ['X','pis','Vous saluez la salle vide. Rosalie, elle, applaudit des oreilles.']],
  txt:{entree:'Le grand rideau rouge. Il est relié à la bascule par un jeu de cordes.',trapeze:'Le trapèze. Très haut. Trop haut.',canon:'Le canon de l’homme-obus. Non merci.',affiches:'Zéphir le magnifique, et Rosalie la reine de la piste.',miroirR:'Un miroir déformant. Vous avez trois mentons.',coffreR:(S,f)=>f.bonneteau?'La malle est ouverte.':'La malle du magicien. Elle s’ouvre quand elle en a envie.',chapeaux:'Un haut-de-forme. Un lapin y dort.',malle:'Une caisse de colombes en papier.',barbe:'De la barbe à papa. Vos doigts collent.',ballons:'Trois ballons.',cage:'Un lion, très vieux. Il ronfle.',gobelets:'Les gobelets sont vides.',stand:'Vous êtes déjà champion.',rosalie:'Rosalie vous adore.',tabourets:'Une belle pyramide.',bascule:'La bascule est en équilibre.'},
  vue:R(0,0,96,64,'#2a4a7a')+P('M48 6L88 30V56H8V30Z','#f0e0c0')+[0,1,2,3].map(i=>P(`M48 6L${8+i*22} 30V56H${19+i*22}V30Z`,'#d8402c')).join('')+P('M40 56Q40 36 48 34T56 56Z','#2a0e18')+W('M48 6V1','#ffd36b',2)+P('M48 0L58 3L48 6Z','#ffd36b')+R(0,54,96,10,'#d8b070')+C(16,54,5,'#ffd36b')+C(82,55,4,'#5fc0f0')
});
})();
