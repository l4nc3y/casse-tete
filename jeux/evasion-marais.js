/* Évasion, lieu « Marais de la sorcière » : la brume efface les chemins. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.nim)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,flame,lose,hash,floor,D}=X;
X.grad({maP:['#3a4a4a','#6a8a6a'],maB:['#5a6a72','#a8b8b0'],maC:['#4a3424','#1a100a'],maI:['#2a4a44','#5a8a5a'],maG:['#2a2a4a','#0c0c1c'],maF:['#4a4a34','#1e1e14'],maE:['#4a7a6a','#1c3a34']});
const DO={f:'#2a1c10',leaf:(y,w,h)=>R(0,y,w,h,'#5a4630',3)+W([1,2,3].map(i=>`M${w*i/4+1} ${y}V${y+h}`).join(''),'#1e140a',1.800)+W(`M2 ${y+38}H${w-4}M2 ${y+h-32}H${w-4}`,'#8a7048',4)+at(w/2,y+70,C(0,0,6,'none','stroke="#8a7048" stroke-width="2.500"'))};
const arbre=(x,h,k=1,c='#1c1a14')=>P(`M${x-10*k} 318Q${x-4*k} ${318-h*.5} ${x-7*k} ${318-h}L${x+6*k} ${318-h}Q${x+3*k} ${318-h*.5} ${x+13*k} 318Z`,c)+W(`M${x} ${318-h*.7}Q${x-24*k} ${318-h*.85} ${x-32*k} ${318-h*1.050}M${x} ${318-h*.8}Q${x+22*k} ${318-h*.95} ${x+36*k} ${318-h}M${x-1} ${318-h}Q${x-4} ${308-h*1.080} ${x+8*k} ${306-h*1.150}`,c,5*k);
const roseau=(x,y=318,h=50)=>W(`M${x} ${y}Q${x+3} ${y-h/2} ${x+1} ${y-h}M${x+7} ${y}Q${x+10} ${y-h/2} ${x+14} ${y-h*.8}`,'#5a7a3a',2.500)+E(x+1,y-h-6,3,9,'#6a4424')+E(x+14,y-h*.8-6,3,8,'#6a4424');
const brume=(l,o=.16)=>l.map(([x,y,a,b])=>E(x,y,a,b,'#e8f0ec',`opacity="${o}"`)).join('');
const lum=(x,y)=>C(x,y,11,U('glow'))+C(x,y,2,'#e8ffb0','class="esc-twin"');
const lant=(on)=>X.item(on?'lampe':'lant');
const champ=()=>P('M-5 0H5L7 15H-7Z','#f4ead8','stroke="#8a7a5a" stroke-width="1.200"')+P('M-16 1Q-14 -16 0 -16T16 1Z','#c8303c','stroke="#5a0c14" stroke-width="1.300"')+[[-7,-6],[3,-10],[8,-3]].map(([x,y])=>C(x,y,2.500,'#fff')).join('');
const crist=()=>P('M-5 -16L5 -12L8 10L0 16L-8 9Z','#9ad0ff','stroke="#2a5a8a" stroke-width="1.500"')+P('M-5 -16L0 -4L5 -12M0 -4V16','none','stroke="#e8f8ff" stroke-width="1.300"');
const phil=()=>X.PZ.intrus.potion([0,4,2,0]);
const rame=()=>W('M-14 14L8 -8','#8a5a34',4.500)+P('M5 -5L12 -17Q19 -17 17 -10L9 0Z','#a87a48','stroke="#3a200c" stroke-width="1.200"');
const SORC=(k)=>D.tete({hs:1,h:'#8a9a8a',sk:'#b8c898',c:'#3a2a4a',hat:P('M-26 -16Q0 -24 26 -16L12 -20L4 -52L-12 -20Z','#241a34','stroke="#0c0814" stroke-width="1.300"')+R(-12,-24,24,5,'#8a5ac0'),o:0});
const CREA=[
  ['le corbeau',P('M-20 6Q-10 -10 6 -10Q14 -16 20 -10L28 -8L20 -4Q18 12 0 14L-10 18Z','#1c1c26')+C(15,-8,1.800,'#ffd36b')+W('M2 14V22M8 13V21','#e0963c',2)],
  ['le crapaud',E(0,6,19,12,'#6a8a3a')+C(-9,-6,6,'#6a8a3a')+C(9,-6,6,'#6a8a3a')+C(-9,-7,2.500,'#14141a')+C(9,-7,2.500,'#14141a')+W('M-10 6Q0 12 10 6','#2a3a14',2)+C(-4,14,2,'#4a6a24')+C(8,13,2,'#4a6a24')],
  ['la citrouille',E(0,4,20,15,'#e0782c')+E(0,4,9,15,'none','stroke="#a84c14" stroke-width="1.500"')+P('M-10 0L-5 -5L-2 1ZM10 0L5 -5L2 1ZM-10 8Q0 16 10 8L6 9L3 7L0 10L-3 7L-6 9Z','#2a1006')+W('M0 -11Q0 -18 6 -18','#4a7a2a',3.500)],
  ['le chat noir',E(-2,8,18,10,'#17141f')+C(12,-2,9,'#17141f')+P('M5 -7L6 -16L12 -10ZM19 -7L19 -16L13 -10Z','#17141f')+C(9,-3,2,'#c8ff6a')+C(16,-3,2,'#c8ff6a')+W('M-18 6Q-28 0 -22 -10','#17141f',4.500)],
  ['le lutin',P('M-10 20L-12 2H12L10 20Z','#3f8a4a')+C(0,-5,9,'#e2b48c')+P('M-10 -8L4 -28L10 -8Z','#c8303c')+C(-3,-5,1.500,'#22160e')+C(4,-5,1.500,'#22160e')+W('M-3 0Q0 3 4 0','#8a3a2a',1.300)]
];

function pon(S){
  const f=S.st.f;let s=R(0,0,360,320,U('maP'))+C(276,56,20,'#f0f0d0')+C(276,56,46,U('glow'),'opacity=".6"')+P('M0 210Q50 176 100 204T210 190T300 206T360 192V320H0Z','#2a3a34')+R(0,236,360,84,U('maE'))+W(Array.from({length:6},(_,i)=>`M0 ${248+i*13}q18 -5 36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0`).join(''),'#8ab0a0',1.500,'opacity=".4"')+arbre(80,230,1.100)+arbre(290,200,.9)+floor('maF')+brume([[90,236,90,14],[260,222,110,12]]);
  s+=D.g(S,'bru',f.bru,'Brume','#5a6a72',DO)+D.d(S,'ile',f.ile,'Nénuphars','#2a4a44',DO);
  s+=H(f.passeur?'go-dehors':'barque',118,250,128,62,P('M122 276H240Q230 308 182 308T122 276Z','#6a4a2c','stroke="#1e1208" stroke-width="2.500"')+W('M134 290H230','#1e1208',1.500)+W('M150 276V268M208 276V268','#1e1208',4)+(f.sorciere?W('M214 262L250 300','#a87a48',4):'')+(f.passeur?C(182,262,30,U('glow'))+CREA.slice(0,3).map(([,d],i)=>at(156+i*26,266,d,.62)).join(''):''));
  s+=H('ponton',100,318,160,40,P('M108 322H252L266 356H94Z','#7a5a38','stroke="#1e1208" stroke-width="2"')+W('M104 333H256M99 344H261','#1e1208',1.500));
  s+=E(238,250,46,14,'#22302a')+R(196,250,84,10,'#22302a')+H('sorciere',208,140,60,104,at(238,206,`<g class="esc-sway">${SORC()}</g>`,1.050));
  s+=E(136,236,58,15,'#22302a')+H('betes',86,176,96,62,CREA.slice(0,3).map(([,d],i)=>f.passeur?'':at(108+i*30,214-(i&1)*8,d,.72)).join(''));
  return s+H('poteau',66,214,30,104,W('M80 318V226','#4a3420',6)+W('M80 230H94','#4a3420',4))+loot(S,'lanterne',90,250,1)+lum(130,120)+lum(210,96)+[70,286].map(x=>roseau(x)).join('');
}
function bru(S){
  const f=S.st.f;let s=R(0,0,360,320,U('maB'))+arbre(60,270,1.200,'#4a565a')+arbre(180,290,1.300,'#5a686c')+arbre(300,260,1.100,'#4a565a')+floor('maF');
  s+=D.d(S,'pon',1,'Ponton','#3a4a4a',DO)+D.g(S,'cab',f.cab,'Cabane','#4a3424',DO);
  s+=H('sentier',104,150,150,168,P('M150 318Q190 280 168 252T196 196L206 196Q196 236 206 256T214 318Z','#8a8a6a','opacity=".7"')+P('M120 318Q150 290 128 262','none','stroke="#8a8a6a" stroke-width="12" opacity=".5"')+brume([[180,210,80,20],[150,256,80,18],[210,292,80,16]],f.laby?.1:.4)+(f.laby?'':T(180,238,'?',34,'#3a4648','font-weight="600" opacity=".7"')));
  s+=H('hiboum',206,86,46,58,P('M212 140Q206 104 214 98L212 88L222 94H234L244 88L242 98Q250 104 244 140Z','#6a5a48','stroke="#2a2018" stroke-width="1.500"')+C(221,104,6,'#fff3c8')+C(235,104,6,'#fff3c8')+C(221,104,2.800,'#14101c')+C(235,104,2.800,'#14101c')+P('M226 109H230L228 115Z','#e0963c')+W('M196 142H262','#4a565a',6));
  s+=loot(S,'clec',150,286,1.100);
  return s+H('champis',64,280,44,38,[[74,312],[88,308],[100,314]].map(([x,y],i)=>R(x-2,y-8,5,10,'#d8d0b8')+P(`M${x-7} ${y-7}Q${x} ${y-18} ${x+8} ${y-7}Z`,['#8a6a4a','#a87a5a','#7a5a40'][i])).join(''))+brume([[60,150,100,16],[300,190,100,18]],.3);
}
function cab(S){
  const f=S.st.f;let s=D.mur('maC','bois','#0c0604','maF')+D.haut('#1a0e06',16);
  s+=D.d(S,'bru',1,'Brume','#5a6a72',DO);
  s+=H('fenetre',22,52,62,76,X.win(27,56,52,66))+W('M100 16V44M128 16V36M156 16V48','#c9b48a',1.500)+[[100,50],[128,44],[156,56]].map(([x,y],i)=>P(`M${x-7} ${y+18}Q${x-9} ${y-2} ${x} ${y-6}Q${x+9} ${y-2} ${x+7} ${y+18}Z`,['#6a8a4a','#8a5a7a','#a88a4a'][i])).join('');
  s+=H('etagere',184,40,110,106,[0,1].map(r=>D.etag(186,88+r*52,106)+[0,1,2,3].map(i=>at(200+i*26,73+r*52,X.PZ.intrus.potion([(i+r)%3,(i*2+r)%5,(i+r)%3,(i*3+r)%5]),.55)).join('')).join(''));
  const hot=f.verse;s+=H('chaudronm',112,196,110,122,(hot?at(166,308,`<g class="esc-flick">${P('M-30 6Q-24 -20 -12 -8Q0 -34 12 -10Q24 -22 30 6Z','#7aff8a','opacity=".8"')}</g>`):W('M136 312L166 302M196 312L166 302','#3a2214',7))+P('M118 232H214Q224 304 166 306Q108 304 118 232Z',U('steel'),'stroke="#0a0a0e" stroke-width="2.500" style="filter:brightness(.4)"')+E(166,232,49,11,f.melange?'#c07aff':hot?'#6ae08a':'#23303a','stroke="#0a0a0e" stroke-width="3"')+(hot?C(150,226,5,'#c8ffd0','opacity=".7"')+C(178,218,7,'#c8ffd0','opacity=".5"'):''))+loot(S,'philtre',166,224,1.150);
  s+=H('grimoire',232,214,60,104,D.table(230,262,64)+P('M236 262V248Q250 242 262 250Q274 242 288 248V262Q274 256 262 262Q250 256 236 262Z','#e4cd9a','stroke="#3a1c2a" stroke-width="2.500"'));
  s+=H('chatb',36,232,66,86,R(34,284,70,34,'#5a3a22',2,'stroke="#1a0e06" stroke-width="1.500"')+at(68,268,CREA[3][1],1.150));
  return s+loot(S,'potion',239,124,1);
}
function ile(S){
  const f=S.st.f;let s=R(0,0,360,320,U('maI'))+P('M0 180Q60 140 130 168T260 156T360 176V320H0Z','#1c3a30')+R(0,214,360,106,U('maE'))+W(Array.from({length:8},(_,i)=>`M0 ${226+i*12}q18 -5 36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0t36 0`).join(''),'#8ac0a0',1.500,'opacity=".4"')+arbre(96,220,1,'#142420')+floor('maF');
  s+=D.g(S,'pon',1,'Ponton','#3a4a4a',DO)+D.d(S,'gro',f.gro,'Grotte','#2a2a4a',DO);
  s+=H('grenouilles2',72,226,218,72,[0,1,2,3,4].map(i=>{const x=94+i*43,y=264+(i&1?12:-6),v=[1,1,0,2,2][i],w=f.grenouilles?[2,2,0,1,1][i]:v;return E(x,y+10,19,8,'#3f8a4a','stroke="#1d5228" stroke-width="1.300"')+(w?at(x,y-2,X.PZ.grenouilles.frog(w===1?'#6cc04a':'#c8803c',w===1?1:-1),.72):'')}).join(''));
  s+=H('roi',216,150,70,66,E(252,212,34,10,'#3f8a4a')+at(252,192,X.PZ.grenouilles.frog('#8ad05a',-1),1.350)+P('M242 172L240 158L248 166L253 155L258 166L266 158L264 172Z','#ffd36b','stroke="#8a5a14" stroke-width="1.200"'));
  return s+loot(S,'champi',140,204,1.100)+[72,196,284].map(x=>roseau(x,320,46)).join('')+lum(170,110)+lum(228,80)+lum(120,70);
}
function gro(S){
  const f=S.st.f;let s=R(0,0,360,320,U('maG'))+Array.from({length:16},(_,i)=>P(`M${i*24-6} 0H${i*24+22}L${i*24+8} ${24+hash(i)*44}Z`,'#1a1a34')).join('')+Array.from({length:14},(_,i)=>{const x=70+hash(i)*220,y=90+hash(i*3)*130,k=.5+hash(i+5)*.7;return at(x.toFixed(0),y.toFixed(0),`<g opacity=".55">${crist()}</g>`,k.toFixed(2))}).join('')+floor('maF');
  s+=D.g(S,'ile',1,'Nénuphars','#2a4a44',DO);
  s+=H('cristaux',120,150,130,168,C(184,240,80,U('glow'),'opacity=".4"')+[[150,318,.9,96,-10],[184,318,1.300,140,2],[220,318,1,88,12]].map(([x,y,k,h,a],i)=>`<g transform="rotate(${a} ${x} ${y})">${P(`M${x-16*k} ${y}L${x-14*k} ${y-h+22}L${x} ${y-h}L${x+15*k} ${y-h+18}L${x+17*k} ${y}Z`,['#6a9ae0','#9a8af0','#5ac0d8'][i],'stroke="#dff0ff" stroke-width="1.500"')}${W(`M${x} ${y-h}V${y}`,'#fff',1.500,'opacity=".5"')}</g>`).join(''))+loot(S,'cristal',184,206,1.200);
  s+=H('chauves',234,34,90,60,[[254,56],[286,46],[304,72]].map(([x,y])=>P(`M${x} ${y}Q${x-6} ${y-8} ${x-16} ${y-4}Q${x-10} ${y+2} ${x-7} ${y+7}L${x} ${y+4}L${x+7} ${y+7}Q${x+10} ${y+2} ${x+16} ${y-4}Q${x+6} ${y-8} ${x} ${y}Z`,'#0c0a18')+C(x-2,y,1,'#ff8a7a')+C(x+2,y,1,'#ff8a7a')).join(''));
  return s+H('crane',68,276,42,42,C(88,300,13,'#d8d0bc')+C(83,298,3.500,'#0c0c1c')+C(93,298,3.500,'#0c0c1c')+R(82,308,12,7,'#d8d0bc',1)+W('M86 309V315M90 309V315','#0c0c1c',1));
}
X.add('marais',{
  n:'Marais',d:'Perdu dans la brume, une sorcière bougonne et des grenouilles têtues : il faudra gagner sa barque. Cinq tableaux.',
  start:'La brume tombe d’un coup. « Encore un égaré », grogne une voix, sur le ponton.',out:'La terre ferme !',win:'Le marais vous laisse partir !',
  rooms:[['pon','Ponton','sur le ponton','Le ponton. L’eau est noire et fait des bulles.',pon],['bru','Forêt de brume','dans la forêt de brume','La forêt de brume. Les arbres ont l’air de bouger.',bru],['cab','Cabane','dans la cabane','La cabane de la sorcière. Tout y a une étiquette, rien n’y est rassurant.',cab],['ile','Mare aux nénuphars','à la mare aux nénuphars','La mare aux nénuphars. On vous regarde, à fleur d’eau.',ile],['gro','Grotte','dans la grotte','La grotte. Les murs brillent tout seuls.',gro]],
  floors:[['Forêt',['bru','cab']],['Au bord de l’eau',['pon','ile']],['Sous terre',['gro']]],
  items:{lanterne:['Lanterne à lucioles',lant(1)],clec:['Clé de la cabane',key('#8ad05a')],potion:['Potion de saut',X.PZ.intrus.potion([0,2,1,1])],champi:['Champignon rouge',champ()],cristal:['Éclat de cristal',crist()],philtre:['Philtre violet',phil()]},
  enig:{
    laby:{t:'laby',title:'Le sentier dans la brume',on:'#7a8a72',off:'#4a5650',wall:'#c8d8d0',me:()=>C(0,0,11,U('glow'))+at(0,0,lant(1),.7),key:()=>at(0,0,key('#8ad05a'),.75),out:()=>at(0,0,arbreP(),1)},
    intrus:{t:'intrus',title:'La potion sans jumelle'},
    grenouilles:{t:'grenouilles',title:'Le croisement des grenouilles'},
    melange:{t:'melange',title:'Le philtre de la sorcière'},
    passeur:{t:'passeur',title:'La dernière traversée',who:CREA}
  },
  papers:{grimoirem:()=>['Le grimoire, page tachée','<p>« Philtre contre les rhumatismes : un champignon rouge, un éclat de cristal, et mélanger jusqu’à n’avoir plus qu’une couleur. »</p><p>« Sur la roue, deux couleurs séparées par une seule donnent celle du milieu. Deux couleurs opposées s’effacent. »</p><p>« Les champignons rouges poussent chez les grenouilles. Leur roi n’aime que ma potion de saut : c’est <b>la seule qui n’a pas de jumelle</b> sur l’étagère. »</p>']},
  goals:[
    {k:'t_lanterne',r:'pon'},
    {k:'bru',r:'pon',h:'d-bru',if:f=>f.t_lanterne,m:'Les lucioles s’agitent : le sentier commence ici.',n:'porte',s:['On n’entre pas dans la brume sans lumière.','Touchez la porte de gauche du ponton.']},
    {k:'laby',r:'bru',h:'sentier',if:f=>f.bru,run:S=>lose(S,'lanterne'),m:'Vous avez trouvé le chemin, et une clé accrochée à une branche. Vos lucioles restent là pour baliser le sentier.',n:'carillon',s:['Le sentier est un vrai labyrinthe. Il faut trouver la clé, puis l’arbre creux.']},
    {k:'t_clec',r:'bru',if:f=>f.laby},
    {k:'cab',r:'bru',h:'d-cab',if:f=>f.t_clec,run:S=>lose(S,'clec'),m:'La cabane grince un « entrez » peu aimable.',n:'porte',s:['La clé verte ouvre la cabane.','Touchez la clé, puis la porte de gauche.']},
    {k:'intrus',r:'cab',h:'etagere',if:f=>f.cab,m:'La potion solitaire ! Une étiquette : « Pour le roi des grenouilles ».',n:'prise',s:['Le grimoire parle d’une potion qui n’a pas de jumelle, sur l’étagère de la cabane.']},
    {k:'t_potion',r:'cab',if:f=>f.intrus},
    {k:'ile',r:'pon',h:'d-ile',if:f=>f.t_potion,m:'Des nénuphars à perte de vue, et presque autant de grenouilles.',n:'porte',s:['Le roi des grenouilles attend sa potion.','Au ponton, touchez la porte de droite.']},
    {k:'roi',r:'ile',h:'roi',if:f=>f.ile,run:S=>lose(S,'potion'),m:'« Glou. Parfait ! Et maintenant, aide mes sujets à se croiser. »',n:'eau',s:['Le roi des grenouilles a une petite couronne et une grande soif.','Touchez la potion, puis le roi.']},
    {k:'grenouilles',r:'ile',h:'grenouilles2',if:f=>f.roi,m:'Les deux files se sont croisées ! Le roi vous offre un champignon et ouvre la grotte.',n:'carillon',s:['Les vertes veulent aller à droite, les brunes à gauche, et il n’y a qu’un nénuphar libre.']},
    {k:'t_champi',r:'ile',if:f=>f.grenouilles},
    {k:'gro',r:'ile',h:'d-gro',if:f=>f.grenouilles,m:'La grotte scintille de partout.',n:'porte',s:['Le roi a ouvert un passage.','Touchez la porte de droite de la mare.']},
    {k:'t_cristal',r:'gro',if:f=>f.gro},
    {k:'verse',r:'cab',h:'chaudronm',if:f=>f.t_champi&&f.t_cristal,run:S=>{lose(S,'champi');lose(S,'cristal')},m:'Le champignon et le cristal tombent dans le chaudron. Ça bout, sans feu.',n:'eau',s:['Vous avez les deux ingrédients du philtre.','Dans la cabane, touchez le champignon ou le cristal, puis le chaudron.']},
    {k:'melange',r:'cab',h:'chaudronm',if:f=>f.verse,m:'Une seule couleur, un beau violet : le philtre est prêt.',n:'carillon',s:['Le chaudron est plein de couleurs. Mélangez-les jusqu’à n’en garder qu’une.']},
    {k:'t_philtre',r:'cab',if:f=>f.melange},
    {k:'sorciere',r:'pon',h:'sorciere',if:f=>f.t_philtre,run:S=>lose(S,'philtre'),m:'« Ah, mes genoux ! » La sorcière pose une rame dans la barque. « Mais tu emmènes ces bêtes-là. »',n:'prise',s:['Le philtre soulage les vieux genoux.','Au ponton, touchez le philtre, puis la sorcière.']},
    {k:'passeur',r:'pon',h:'barque',if:f=>f.sorciere,m:'Tout le monde est passé, et personne n’a mangé personne !',n:'fin',d:1300,s:['Vous avez la barque, mais les passagers ne s’entendent pas tous.']},
    {k:'sortie',r:'pon',h:'go-dehors',if:f=>f.passeur,m:'La brume se lève. Derrière vous, la sorcière danse sur le ponton.',n:'carillon',d:1500,s:['La barque vous attend : montez !']}
  ],
  spots:{
    barque:{z:'passeur',if:f=>f.sorciere,no:'Une barque sans rame. Et quelqu’un la surveille.',say:'Faites passer tout le monde, sans laisser les ennemis seuls ensemble.'},'go-dehors':{goal:'sortie'},ponton:'Les planches bougent. Vous aussi.',sorciere:(S,f,u)=>{if(f.sorciere)return f.passeur?'« Allez, file ! Et ne reviens pas. Enfin, si. Un jour. »':'« Et pas de dispute dans ma barque ! »';if(u==='philtre'){X.go('sorciere');return}return u?'« Qu’est-ce que tu veux que j’en fasse ? »':'« Ma barque ? Quand mes genoux ne me feront plus mal ! La recette est dans ma cabane. »'},betes:(S,f)=>f.passeur?'Il n’y a plus personne.':'Un corbeau, un crapaud et une citrouille. Ils ont l’air de se disputer.',poteau:'Un poteau d’amarrage, un peu mordillé.','d-bru':{goal:'bru',if:f=>f.t_lanterne,no:'La brume avale tout au bout de deux pas. Il faudrait une lumière.'},'d-ile':{goal:'ile',if:f=>f.t_potion,no:'« Pas de potion, pas de visite », coasse une sentinelle.'},
    sentier:{z:'laby',say:'Trouvez la clé, puis l’arbre creux.',done:'Le sentier est balisé par les lucioles.'},hiboum:'« Hou », dit le hibou. Il n’a pas l’air de plaisanter.',champis:'Des champignons bruns. Sans intérêt, dit votre estomac.','d-cab':{goal:'cab',use:'clec',no:'La cabane est fermée. La serrure tire la langue.'},
    fenetre:'La lune a l’air de fuir.',etagere:{z:'intrus',say:'Toutes les potions vont par deux, sauf une. Laquelle ?',done:'L’étagère est bien rangée, à une place près.'},chaudronm:(S,f,u)=>{if(f.melange)return'Le chaudron ronronne.';if(f.verse){X.open('melange','Touchez deux fioles pour les mélanger.');return}if(u==='champi'||u==='cristal'){if(X.go('verse'))return;return'Il faut les deux ingrédients en même temps : le champignon rouge et l’éclat de cristal.'}return u?'Ce n’est pas dans la recette.':'Un chaudron vide. Le grimoire, à côté, doit savoir qu’en faire.'},grimoire:{paper:'grimoirem',say:'Une page du grimoire, recopiée dans votre carnet.'},chatb:'Le chat de la sorcière. Il vous juge.',
    grenouilles2:{z:'grenouilles',if:f=>f.roi,no:'Les grenouilles vous ignorent. Elles n’obéissent qu’à leur roi.',say:'Faites se croiser les deux files.',done:'Les grenouilles se reposent, chacune de son côté.'},roi:(S,f,u)=>{if(f.roi)return f.grenouilles?'« Beau travail, humain. »':'« Alors, ce croisement ? »';if(u==='potion'){X.go('roi');return}return u?'« Coâ ? Non. »':'« J’ai soif. Une potion de saut, et vite ! »'},'d-gro':{goal:'gro',if:f=>f.grenouilles,no:'Une file de grenouilles bloque la grotte.'},
    cristaux:'Des cristaux hauts comme vous. Ils chantent, tout bas.',chauves:'Des chauves-souris. Elles dorment. Chut.',crane:'Un crâne. « Il n’a pas trouvé la sortie », suppose votre petite voix.'
  }
});
function arbreP(){return P('M-9 14Q-5 -2 -8 -16H7Q4 -2 11 14Z','#5a4630')+E(0,2,4.500,7,'#0c0a08')}
})();
