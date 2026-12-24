/* Évasion, lieu « Tour de contrôle » : une nuit d'orage à l'aéroport. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.nim)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,lose,hash,D}=X;
X.grad({aeH:['#5a6e82','#1e2834'],aeB:['#5e6248','#20220f'],aeT:['#4e4a5a','#1a1822'],aeR:['#1e3a3a','#081414'],aeV:['#141c38','#3a4a6a'],aeF:['#8a929a','#363c44']});
const DO=D.porte('#5a7a9a','#14202c',1),AV=(c='#e4edf2')=>P('M-22 3L18 -4Q24 -4 21 2L-18 10ZM-5 0L-14 -18H-7L8 -2ZM-20 3L-26 -8H-20L-12 1Z',c,'stroke="#0006" stroke-width="1"');
const pluie=(x,y,w,h,n=18)=>W(Array.from({length:n},(_,i)=>`M${(x+hash(i)*w).toFixed(0)} ${(y+hash(i*3+1)*(h-12)).toFixed(0)}l-3 10`).join(''),'#9fc0e0',1.200,'opacity=".6"');
const eclair=(x,y,k=1)=>`<g class="esc-twin">${W(`M${x} ${y}l${-8*k} ${22*k}h${9*k}l${-7*k} ${24*k}`,'#fff3c0',2.500)}</g>`;
const casq=()=>W('M-13 4V-2Q-13 -16 0 -16T13 -2V4','#c9d4db',4)+R(-17,1,8,14,'#2a3038',3)+R(9,1,8,14,'#2a3038',3)+W('M-13 14Q-10 20 0 18','#2a3038',2.500)+C(1,18,2.500,'#ff5a4c');
const fus=()=>R(-15,-6,30,12,'#e8f0f4',4,'stroke="#5a6673" stroke-width="1.500"')+R(-18,-7,8,14,U('laiton'),2)+R(10,-7,8,14,U('laiton'),2)+W('M-9 0Q-4 -5 0 0T9 0','#e0813c',2);
const fiche=()=>R(-15,-11,30,22,'#ffe9a8',2,'stroke="#8a6a1c" stroke-width="1.500"')+at(-5,0,AV('#4a5663'),.4)+W('M4 -4H11M4 1H11M4 6H9','#8a6a1c',1.500);
const vali=(x,y,c,w=34,h=26)=>R(x+w/2-6,y-5,12,7,'none',3,`stroke="#1c1c22" stroke-width="2.500"`)+R(x,y,w,h,c,4,'stroke="#1c1c22" stroke-width="1.500"')+W(`M${x+7} ${y}V${y+h}M${x+w-7} ${y}V${y+h}`,'#0004',2);

function hal(S){
  const f=S.st.f,op=f.porte;let s=D.mur('aeH','met','#0c141c','aeF')+D.haut('#14202c',16)+R(66,26,228,74,'#101a30')+pluie(66,26,228,74,30)+W('M142 26V100M218 26V100','#5a7a9a',4)+at(110,76,AV('#8a9aaa'),.8)+R(62,22,236,6,'#5a7a9a')+R(62,98,236,6,'#5a7a9a');
  s+=D.g(S,'bag',f.bag,'Bagages','#5e6248',DO)+D.d(S,'tec',f.tec,'Technique','#4e4a5a',DO);
  s+=H(op?'go-dehors':'porte',122,150,116,168,R(124,152,112,166,'#14202c',3)+R(130,158,100,160,op?U('aube'):'#6a8aa8')+(op?at(180,212,W('M-42 -22H42','#39465a',4)+P('M-26 -8Q-24 -20 0 -20T24 -4L40 -8V-2L22 8H-14Q-26 6 -26 -8Z','#d8643c','stroke="#3a1408" stroke-width="1.500"')+P('M-22 -6Q-20 -15 -8 -15V-3H-22Z','#cfeaf2')+W('M-18 16H16M-10 8V16M8 8V16','#39465a',3))+R(130,268,100,50,'#5a6673'):W('M180 158V318','#14202c',3)+R(134,164,42,146,'#bfe0f4',1,'opacity=".25"')+R(184,164,42,146,'#bfe0f4',1,'opacity=".25"')+R(150,132,60,16,'#8c2b34',3)+T(180,144,'FERMÉ',11,'#fff','font-weight="700"')));
  s+=H('tableauv',82,108,60,36,R(82,110,58,32,'#0c1218',2)+[0,1,2].map(i=>T(111,120+i*9,['AF 214  ??','LH 91  ??','SR 16  ??'][i],6.500,'#ffc23c')).join(''));
  s+=H('comptoir',66,246,56,72,R(68,254,52,64,'#3a5a7a',3,'stroke="#14202c" stroke-width="1.500"')+R(64,248,60,7,'#c9d4db',2)+at(94,284,AV('#fff'),.6))+loot(S,'badge',94,238,.95);
  return s+H('sieges',240,254,56,64,[0,1].map(i=>R(244+i*26,266,22,20,'#2f5fa8',4)+R(244+i*26,286,22,7,'#3f7fc8',2)).join('')+W('M242 296H294M250 296V316M286 296V316','#14202c',3));
}
function bag(S){
  const f=S.st.f;let s=D.mur('aeB','bri','#101208','aeF')+D.haut('#14160c')+[110,250].map(x=>D.sus(x,46)).join('');
  s+=D.d(S,'hal',1,'Hall','#5a6e82',DO);
  s+=H('tapisr',16,236,190,82,R(16,270,190,10,'#22262a',4)+Array.from({length:8},(_,i)=>C(28+i*24,275,4,'#6a7480')).join('')+R(30,282,8,36,'#3a4248')+R(180,282,8,36,'#3a4248')+vali(28,244,'#8c3a2a')+vali(72,248,'#2f6a5a',28,22)+vali(108,240,'#4a4a8a',38,30)+vali(156,246,'#a8782c',32,24));
  s+=H('scanner',212,166,78,152,R(210,196,80,122,'#59656f',5,'stroke="#14181c" stroke-width="2"')+R(222,250,56,48,'#0c1014',3)+W('M228 250V298M238 250V298M248 250V298M258 250V298M268 250V298','#22262a',4)+D.ecran(224,204,52,34,'#041018',`<g opacity=".7" transform="translate(250 221) scale(.5)">${P('M-20 -14H20V14H-20Z','#5ab4ff')}${C(-4,0,9,'#ff9a3c')}</g>`)+W('M240 194V182','#8b98a8',3)+C(240,179,5,f.bagages?'#7dff9a':'#ff8a3c'));
  s+=H('etageres',70,70,136,92,[0,1].map(r=>R(72,112+r*46,132,5,'#6a7480')+[0,1,2].map(i=>vali(78+i*42,112+r*46-26,['#6a3a4a','#3a5a6a','#7a6a3a','#4a6a3a','#8a4a2a','#3a3a5a'][i+r*3],34,25)).join('')).join('')+W('M74 74V162M202 74V162','#6a7480',4));
  return s+loot(S,'casque',170,262,1)+H('chien',22,192,54,54,'<g transform="translate(0 21)">'+E(50,212,19,10,'#a8743c')+C(33,200,9.500,'#a8743c')+P('M26 196L22 208L30 206ZM38 194L42 206L36 204Z','#7a4a1c')+C(30,199,1.600,'#14101c')+C(36,199,1.600,'#14101c')+E(33,204,3,2,'#14101c')+W('M68 208Q78 200 74 190','#a8743c',4)+'</g>');
}
function tec(S){
  const f=S.st.f;let s=D.mur('aeT','met','#08080e','aeF')+D.haut('#121018',18)+W('M0 34H360M0 42H360','#6a6478',5);
  s+=D.g(S,'hal',1,'Hall','#5a6e82',DO)+D.d(S,'rad',f.rad,'Radar','#1e3a3a',DO);
  s+=H('armoiret',70,64,86,254,R(72,68,82,250,'#4a4a5a',3,'stroke="#101018" stroke-width="2"')+[0,1,2,3,4].map(r=>R(80,80+r*44,66,34,'#14141e',2)+[0,1,2,3,4].map(i=>C(88+i*12,97+r*44,3,hash(i+r*7)>.5&&f.fusible?'#7dff9a':['#5a5a6a','#ff8a7a'][i&1])).join('')).join(''));
  s+=H('radio',166,170,126,148,D.table(166,252,126,'#5a5a6a')+R(174,190,110,62,'#6a7480',4,'stroke="#101018" stroke-width="2"')+R(182,198,58,30,f.fusible?'#04140f':'#14141e',2)+(f.fusible?W('M184 213q6 -14 12 0t12 0t12 0t12 0t6 -6','#7dffb0',2):'')+C(258,212,11,'#22262e','stroke="#c9d4db" stroke-width="2"')+W('M258 212L264 205','#ff8a3c',2.500)+[0,1,2,3].map(i=>R(184+i*14,234,9,9,'#22262e',1)).join('')+(f.fusible?'':R(252,232,22,10,'#0c0c12',2,'stroke="#ff8a7a" stroke-width="1.300"'))+W('M280 190L290 128','#c9d4db',2.500)+C(290,126,3,'#ff5a4c'));
  s+=H('plan',176,66,108,76,R(178,68,104,72,'#1a3a5a',1,'stroke="#8fb0d0" stroke-width="2"')+W('M190 126L268 82M190 82L268 126','#dff0ff',5,'opacity=".7"')+R(222,94,16,16,'#dff0ff',1)+T(230,136,'PISTES',7,'#dff0ff'));
  return s+loot(S,'fusible',118,238,1.100);
}
function rad(S){
  const f=S.st.f;let s=D.mur('aeR','pan','#3a7a6a','aeF')+D.haut('#061010',18);
  s+=D.g(S,'tec',1,'Technique','#4e4a5a',DO)+D.d(S,'vig',f.vig,'Vigie','#141c38',DO);
  s+=H('radar',104,56,152,152,C(180,132,74,'#0a1614','stroke="#5f7d70" stroke-width="5"')+[24,46,68].map(r=>C(180,132,r,'none','stroke="#2f8a6a" stroke-width="1.300" opacity=".8"')).join('')+W('M180 60V204M108 132H252','#2f8a6a',1.200,'opacity=".7"')+`<g transform="translate(180 132)"><g class="esc-spin">${P('M0 0L0 -68A68 68 0 0 1 44 -52Z','#7dffb0','opacity=".28"')}${W('M0 0V-68','#7dffb0',2)}</g></g>`+[[150,104],[214,122],[190,172],[142,158]].map(([x,y],i)=>C(x,y,3.500,i||f.cap?'#7dffb0':'#ffb347','class="esc-twin"')).join(''));
  s+=H('consoles',66,226,228,92,P('M70 262L86 232H274L290 262V318H70Z','#2a3a3a','stroke="#081414" stroke-width="2"')+[0,1,2,3,4,5,6].map(i=>R(96+i*25,240,16,10,['#7dff9a','#ffd36b','#5a6a6a','#ff8a7a','#5a6a6a','#7dff9a','#5fd4ff'][i],2)).join('')+W('M80 270H280M150 270V318M210 270V318','#081414',1.500));
  return s+loot(S,'fiches',116,262,1)+H('tassea',226,206,30,28,P('M230 212H246V228H230Z','#fff')+W('M246 216Q253 216 252 221T246 225','#fff',2.200));
}
function vig(S){
  const f=S.st.f;let s=R(0,0,360,320,U('aeV'))+P('M0 214Q120 200 180 206T360 212V320H0Z','#0c1220')+W('M40 226L180 210L330 230','#ffd36b',2,'stroke-dasharray="2 9"')+W('M70 246L186 216L300 252','#ffd36b',2,'stroke-dasharray="2 10"')+pluie(0,20,360,190,46)+eclair(96,40,1.300)+eclair(262,64,1)+P('M0 0H360V20H0Z','#14202c')+[0,88,180,272,360].map(x=>W(`M${x} 14L${180+(x-180)*.92} 236`,'#14202c',7)).join('')+R(0,234,360,86,'#22303e')+R(0,232,360,8,'#8b98a8')+X.floor('aeF');
  s+=D.g(S,'rad',1,'Radar','#1e3a3a',DO);
  s+=H('ciel',108,40,150,120,[[140,84,.9,0],[196,62,.7,1],[230,112,.8,2]].map(([x,y,k,i])=>f.atterrissage?'':`<g class="esc-bob">${at(x,y,AV(),k)}${C(x+18*k,y-1,2.500,'#ff5a4c','class="esc-twin"')}</g>`).join('')+(f.atterrissage?at(190,96,W('M-34 -18H34','#8b98a8',3)+P('M-20 -6Q-18 -16 0 -16T19 -3L32 -7V-2L17 6H-11Q-20 5 -20 -6Z','#d8643c')+C(24,0,3,'#fff3c0'),1):''));
  s+=H('pupitrev',70,220,150,98,P('M74 262L90 240H204L218 262V318H74Z','#3a4c60','stroke="#10181e" stroke-width="2"')+D.ecran(102,204,42,30,'#0c1a24',at(123,220,AV('#7dffb0'),.55))+D.ecran(154,204,42,30,'#0c1a24',W('M158 226L170 214L180 222L192 210','#ffd36b',2))+[0,1,2,3,4].map(i=>C(104+i*20,252,4,['#7dff9a','#ffd36b','#ff8a7a','#5fd4ff','#7dff9a'][i])).join(''));
  s+=H('projo',230,176,62,142,W('M260 318V232','#59656f',7)+W('M244 318H276','#59656f',6)+`<g transform="rotate(-18 260 212)">${R(236,196,46,34,'#c9d4db',7,'stroke="#20272d" stroke-width="2"')}${E(282,213,7,16,f.signal?'#fff3c0':'#5a6673','stroke="#20272d" stroke-width="2"')}</g>`+(f.signal?C(284,206,40,U('glow')):''));
  return s+H('jumelles',304,196,46,122,W('M328 318V236M314 318L328 270L342 318','#59656f',4)+R(312,214,14,24,'#22262e',4)+R(330,214,14,24,'#22262e',4)+R(322,220,12,8,'#22262e'));
}
X.add('aeroport',{
  n:'Tour de contrôle',d:'L’orage a fait fuir tout le monde, et trois avions tournent au-dessus de vous. Posez-les, et l’hélicoptère viendra. Cinq salles.',
  start:'« Aéroport fermé. » Les portes se bloquent. Au-dessus des nuages, des moteurs tournent en rond.',out:'Décollage !',win:'Tout le monde est posé, et vous décollez !',
  rooms:[['hal','Hall','dans le hall','Le hall de l’aéroport. Pas un voyageur, pas une annonce.',hal],['bag','Tri des bagages','au tri des bagages','Le tri des bagages. Un chien somnole près du tapis.',bag],['tec','Local technique','dans le local technique','Le local technique. Ça bourdonne, mais pas partout.',tec],['rad','Salle radar','dans la salle radar','La salle radar. Une lumière verte tourne sans fin.',rad],['vig','Vigie','à la vigie','La vigie. L’orage est à hauteur des yeux.',vig]],
  floors:[['Sommet de la tour',['vig']],['Étage',['tec','rad']],['Rez-de-chaussée',['hal','bag']]],
  items:{badge:['Badge d’accès',D.badge('#e0483c')],casque:['Casque radio',casq()],fusible:['Fusible',fus()],fiches:['Fiches de vol',fiche()]},
  enig:{
    bagages:{t:'bagages',title:'Les bagages aux rayons X'},
    onde:{t:'onde',title:'Accorder la radio'},
    cap:{t:'cap',title:'Guider l’avion perdu'},
    atterrissage:{t:'atterrissage',title:'L’ordre des atterrissages'},
    signal:{t:'signal',title:'Le message de l’hélicoptère'}
  },
  papers:{
    morse:()=>['Affichette du local technique',`<p>« En cas de panne radio, on se parle avec la lumière. »</p>${X.morse()}`],
    consigne:()=>['Consignes du contrôleur','<p>« Un seul avion à la fois sur la piste. Les autres attendent en l’air, et brûlent leur carburant. »</p><p>« Après un gros porteur, laisser l’air se calmer deux minutes. »</p><p>« Le premier à poser n’est pas toujours celui qui a le moins de carburant. »</p>']
  },
  goals:[
    {k:'t_badge',r:'hal'},
    {k:'bag',r:'hal',h:'d-bag',if:f=>f.t_badge,run:S=>lose(S,'badge'),m:'Le badge fonctionne encore. Direction les bagages.',n:'porte',s:['Un badge ouvre les zones réservées.','Touchez le badge, puis la porte de gauche.']},
    {k:'bagages',r:'bag',h:'scanner',if:f=>f.bag,m:'Tous les bagages sont identifiés. L’un d’eux contenait un casque radio.',n:'carillon',s:['Le casque radio est dans un bagage. Le scanner montre ce qu’il y a dedans.']},
    {k:'t_casque',r:'bag',if:f=>f.bagages},
    {k:'tec',r:'hal',h:'d-tec',if:f=>f.t_casque,m:'La porte technique n’était que poussée.',n:'porte',s:['Un casque radio se branche quelque part.','Dans le hall, touchez la porte de droite.']},
    {k:'t_fusible',r:'tec',if:f=>f.tec},
    {k:'fusible',r:'tec',h:'radio',if:f=>f.t_fusible,run:S=>lose(S,'fusible'),m:'Le fusible est en place : la radio s’allume et crachote.',n:'clef',s:['La radio n’a plus de fusible, mais l’armoire d’à côté en a un.','Touchez le fusible, puis la radio.']},
    {k:'onde',r:'tec',h:'radio',if:f=>f.fusible&&f.t_casque,run:S=>lose(S,'casque'),m:'« … Tour, vous nous recevez ? Enfin ! » La salle radar se déverrouille.',n:'carillon',s:['Il faut accorder la radio sur la fréquence des pilotes.']},
    {k:'rad',r:'tec',h:'d-rad',if:f=>f.onde,m:'La salle radar. Quatre points clignotent, dont un tout seul.',n:'porte',s:['Les pilotes ont besoin du radar.','Touchez la porte de droite du local technique.']},
    {k:'cap',r:'rad',h:'radar',if:f=>f.rad,m:'L’avion perdu a rejoint les autres. Les fiches de vol s’impriment.',n:'carillon',s:['Un petit avion est perdu entre les orages. Donnez-lui un cap et une distance.']},
    {k:'t_fiches',r:'rad',if:f=>f.cap},
    {k:'vig',r:'rad',h:'d-vig',if:f=>f.cap,m:'Un escalier en colimaçon, puis le ciel tout entier.',n:'porte',s:['De là-haut, on voit les pistes.','Touchez la porte de droite de la salle radar.']},
    {k:'fiches',r:'vig',h:'pupitrev',if:f=>f.vig&&f.t_fiches,run:S=>{lose(S,'fiches');X.look('consigne')},m:'Les fiches sont sur le pupitre. À vous de décider qui se pose en premier.',n:'bois',s:['Le pupitre de la vigie attend les fiches de vol.','Touchez les fiches de vol, puis le pupitre.']},
    {k:'atterrissage',r:'vig',h:'pupitrev',if:f=>f.fiches,m:'Tous au sol, sans une égratignure ! Un hélicoptère approche et fait clignoter son phare.',n:'carillon',s:['Les avions n’ont pas le même carburant, ni la même durée d’atterrissage.']},
    {k:'signal',r:'vig',h:'projo',if:f=>f.atterrissage,m:'Vous répondez avec le projecteur : l’hélicoptère se pose devant le hall !',n:'fin',d:1300,s:['L’hélicoptère envoie un message en lumière. L’affichette du local technique donne le code.']},
    {k:'porte',r:'hal',h:'porte',if:f=>f.signal,m:'Le pilote débloque les portes de l’extérieur.',n:'porte',s:['L’hélicoptère est devant l’entrée.','Dans le hall, touchez la grande porte vitrée.']},
    {k:'sortie',r:'hal',h:'go-dehors',if:f=>f.porte,m:'Le pilote vous tend un casque. « Place au premier rang ? »',n:'carillon',d:1500,s:['La porte est ouverte : montez dans l’hélicoptère !']}
  ],
  spots:{
    porte:{goal:'porte',if:f=>f.signal,no:'Les portes vitrées sont bloquées. Personne dehors pour les ouvrir.'},'go-dehors':{goal:'sortie'},tableauv:(S,f)=>f.atterrissage?'Le tableau affiche « Arrivé », trois fois.':'Trois vols, trois points d’interrogation.',comptoir:'Le comptoir des objets trouvés. Trois parapluies et un dentier.',sieges:'Des sièges conçus pour qu’on ne dorme pas.','d-bag':{goal:'bag',use:'badge',no:'« Personnel seulement. » Il faut un badge.'},'d-tec':{goal:'tec',if:f=>f.t_casque,no:'Le local technique. Sans matériel, vous ne sauriez pas quoi y faire.'},
    tapisr:'Le tapis tourne à vide, avec les mêmes quatre valises.',scanner:{z:'bagages',say:'Regardez l’écran, puis choisissez la bonne liste.',done:'Le scanner est au vert.'},etageres:'Des valises oubliées depuis 1987.',chien:'Un chien de la douane. Il ouvre un œil et décide que vous êtes sympathique.',
    armoiret:'Une armoire de voyants. La plupart sont rouges.',radio:(S,f,u)=>{if(f.onde)return'« Tour, on vous reçoit cinq sur cinq ! »';if(f.fusible){X.open('onde','Reproduisez la courbe orange.');return}if(u==='fusible'){X.go('fusible');return}return u?'Cela ne se branche pas ici.':'La radio est muette. Il lui manque un fusible.'},plan:{paper:'morse',say:'Derrière le plan des pistes, une affichette. Vous la recopiez.'},'d-rad':{goal:'rad',if:f=>f.onde,no:'« Accès radar : liaison radio requise. »'},
    radar:{z:'cap',say:'Donnez un cap et une distance, puis transmettez.',done:'Le ciel est dégagé sur l’écran.'},consoles:'Des boutons de toutes les couleurs. Vous n’en touchez aucun.',tassea:'Un café froid. Le contrôleur est parti vite.','d-vig':{goal:'vig',if:f=>f.cap,no:'On ne quitte pas le radar tant qu’un avion est perdu.'},
    ciel:(S,f)=>f.atterrissage?'Un hélicoptère fait clignoter son phare, longtemps, court, long…':'Trois avions tournent en rond dans l’orage.',pupitrev:(S,f,u)=>{if(f.atterrissage)return'Le pupitre est calme. La piste aussi.';if(f.fiches){X.open('atterrissage','Touchez les avions dans l’ordre où ils doivent se poser.');return}if(u==='fiches'){X.go('fiches');return}return u?'Rien à en faire sur ce pupitre.':'Le pupitre de la vigie. Sans les fiches de vol, impossible de décider.'},projo:{z:'signal',if:f=>f.atterrissage,no:'Un projecteur de signalisation. Personne à qui parler, pour l’instant.',say:'Regardez le signal, puis composez le mot.',done:'Le projecteur éclaire l’hélicoptère.'},jumelles:'Des jumelles. Vous voyez la pluie, mais en plus gros.'
  }
});
})();
