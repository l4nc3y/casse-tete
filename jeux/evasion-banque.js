/* Évasion, lieu « Banque » : enfermé après la fermeture. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.coffre)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,lose,ri,D}=X;
X.grad({bqH:['#5a7a6e','#1c3230'],bqB:['#6a4632','#2a180e'],bqA:['#5c5a52','#24231f'],bqC:['#46566a','#141c28'],bqV:['#6c7680','#20262c'],bqF:['#a89a84','#3a3228'],bqG:['#4a4a52','#15151a'],marb:['#f2ece0','#b8ab94']});
const DO=D.porte('#7a4a28','#2a160a'),DM=D.porte('#5a6672','#1a2026',1);
const VN=['les lampes vertes','les portraits','les sacs de pièces'];
const lampe=(x,y)=>R(x-1.500,y,3,16,U('laiton'))+R(x-9,y+15,18,4,U('laiton'),2)+P(`M${x-13} ${y+4}Q${x} ${y-14} ${x+13} ${y+4}Z`,'#2f9a5a','stroke="#134a2a" stroke-width="1"')+C(x,y+6,16,U('glow'));
const sac=(x,y,s=1)=>at(x,y,P('M-11 10Q-15 -4 -5 -9L-8 -15H8L5 -9Q15 -4 11 10Z','#d8c49a','stroke="#6a5430" stroke-width="1.300"')+T(0,6,'€',11,'#6a5430','font-weight="700"'),s);
const port=(x,y,i)=>R(x,y,30,38,U('laiton'),2)+R(x+3,y+3,24,32,['#3a2a22','#22303a','#2f3a26'][i%3])+at(x+15,y+23,D.tete({hs:i%4,h:['#d8d8d4','#4a2c1a','#8a5a2c','#1c1c22'][i%4],m:i%2,c:'#1c2230',g:i===2}),.44);
const billets=(x,y,n)=>Array.from({length:n},(_,i)=>R(x,y-i*5,26,5,'#7ab48a',1,'stroke="#2f5a3a" stroke-width=".8"')+R(x+10,y-i*5,6,5,'#e8f2e4')).join('');
const steth=()=>W('M-10 -16Q-12 2 0 4Q12 2 10 -16M0 4V10Q0 17 8 15','#2a3038',3)+C(10,13,6,U('steel'),'stroke="#2a3038" stroke-width="1.500"')+C(-10,-17,2.500,'#c9d4db')+C(10,-17,2.500,'#c9d4db');
const trouss=()=>C(0,-9,8,'none',`stroke="${'#c9d4db'}" stroke-width="2.500"`)+[-26,0,26].map((a,i)=>`<g transform="translate(0 -4) rotate(${a})">${C(0,6,4,'none',`stroke="${['#f0c550','#e0854a','#aeb9c2'][i]}" stroke-width="3"`)}${W('M0 10V20M0 18H4',['#f0c550','#e0854a','#aeb9c2'][i],3)}</g>`).join('');

function hal(S){
  const f=S.st.f,v=S.p.z.caisse.v,op=f.porte;let s=D.mur('bqH','ray','#fff','bqF')+D.haut('#2a3a36',16)+[92,268].map(x=>R(x-9,16,18,302,U('marb'))+R(x-13,16,26,10,'#d9a441')+R(x-13,306,26,12,'#8a7a5c')).join('');
  s+=D.g(S,'bur',f.bur,'Direction','#6a4632',DO)+D.d(S,'cou',f.cou,'Coffres','#46566a',DM);
  s+=H(op?'go-dehors':'porte',130,96,100,222,P('M132 318V136Q132 98 180 98T228 136V318Z','#241408')+P('M140 318V140Q140 108 180 108T220 140V318Z',op?U('aube'):U('laiton'))+(op?C(200,150,10,'#fff6d8')+P('M140 270H220V318H140Z','#6a7480'):W('M180 108V318M150 130V300M210 130V300','#6a4210',3)+C(172,214,4,'#3a2208')+C(188,214,4,'#3a2208')+R(166,228,28,20,'#3a2208',3)+C(180,236,3.500,U('laiton'))));
  s+=H('portraits',100,26,160,46,Array.from({length:v[1]},(_,i)=>port(180+(i-(v[1]-1)/2)*31-15,28,i)).join(''));
  s+=R(130,76,100,16,'#1c120a',3)+T(180,88,'BANQUE CORVIN',10,'#ffe08a','font-weight="600"');
  s+=H('tableau',236,182,58,62,R(238,184,54,58,U('wood'),3,'stroke="#1c0e06" stroke-width="2"')+(f.serrures?R(243,189,44,48,'#1c0e06')+W('M250 196V202M265 196V202M280 196V202','#d9a441',2.500):[0,1,2,3].map(i=>R(244+(i&1)*22,190+(i>>1)*23,18,19,U('laiton'),2)+C(253+(i&1)*22,198+(i>>1)*23,2.500,'#1c0e06')+R(252+(i&1)*22,199+(i>>1)*23,2,6,'#1c0e06')).join('')))+loot(S,'cleb',265,216,.9);
  s+=R(64,246,66,72,'#5a3a22',3,'stroke="#1c0e06" stroke-width="2"')+R(60,240,74,8,U('marb'),2);
  s+=H('guichet',68,252,58,34,f.guichet?R(74,258,46,14,'#120a06')+R(70,268,54,16,'#7a5232',2)+C(97,276,2.500,U('laiton')):R(74,258,46,22,'#7a5232',2,'stroke="#1c0e06" stroke-width="1.500"')+C(97,269,2.500,U('laiton')))+loot(S,'trousseau',97,262,.9);
  s+=H('lampes',60,206,72,36,Array.from({length:v[0]},(_,i)=>lampe(97+(i-(v[0]-1)/2)*17,221)).join(''));
  s+=H('cordon',232,256,62,62,[242,284].map(x=>R(x-2,262,4,52,U('laiton'))+C(x,260,5,U('laiton'))+E(x,315,10,3,'#8a5a1c')).join('')+W('M242 268Q263 296 284 268','#8c2b34',5));
  return s;
}
function bur(S){
  const f=S.st.f;let s=D.mur('bqB','pan','#c08a5a','fW')+D.haut('#2a160a')+E(180,374,130,27,'#7a2a34','opacity=".85"')+E(180,374,116,22,'none','stroke="#d9a441" stroke-width="1.500" opacity=".6"');
  s+=D.g(S,'hal',1,'Hall','#5a7a6e',DO)+D.d(S,'arc',f.arc,'Archives','#5c5a52',DO);
  s+=H('fenetre',72,40,64,84,X.win(74,42,60,80))+H('tableau2',232,46,58,46,R(232,46,58,46,U('laiton'),2)+R(236,50,50,38,'#7ab0c8')+P('M236 88L252 66L264 78L274 62L286 88Z','#4a6a4a')+C(276,58,4,'#fff3c0'));
  s+=H('directeur',160,34,44,60,R(160,34,44,60,U('laiton'),3)+R(165,39,34,50,'#22303a')+at(182,72,D.tete({hs:2,h:'#d8d8d4',m:1,g:1,c:'#14182a'}),.66));
  /* bureau */
  s+=R(96,232,168,12,'#8a5a34',3)+R(102,244,156,74,'#5a3420',3,'stroke="#1c0e06" stroke-width="2"')+R(112,254,40,54,'#0003',2,'stroke="#0005"')+R(208,254,40,54,'#0003',2,'stroke="#0005"')+C(132,280,2.500,U('laiton'))+C(228,280,2.500,U('laiton'));
  s+=H('ordi',150,176,70,58,D.ecran(156,182,56,38,f.empreintes?'#1f6a4a':'#0c1a24',(f.empreintes?T(184,205,'ACCÈS OK',9,'#9bffb0','font-weight="600"'):at(184,201,X.PZ.empreintes.empr([3,0,[]],0,'#8fd4ff'),.36)))+R(178,224,12,8,'#2a3038'))+(f.empreintes?R(224,222,34,11,'#2a3038',2):'')+loot(S,'badge',241,214,.9);
  s+=H('verre',112,200,32,34,P('M118 206H138L135 232H121Z','#cfeaf2','opacity=".55" stroke="#fff" stroke-width="1.300"')+P('M119.500 216H136.500L135 232H121Z','#d9a441','opacity=".8"')+at(130,219,X.PZ.empreintes.empr([3,1,[]],0,'#fff'),.12));
  s+=H('fauteuil',66,250,34,68,P('M68 318V262Q68 252 83 252T98 262V318Z','#7a2a34','stroke="#2a0c14" stroke-width="2"')+R(66,284,34,10,'#8c3a46',4));
  return s+H('plante',262,244,36,74,D.plante(280,318,'#3f8a4a'));
}
function arc(S){
  const f=S.st.f;let s=D.mur('bqA','bri','#0a0a08','bqG')+D.haut('#1c1b18');
  s+=D.g(S,'bur',1,'Direction','#6a4632',DO);
  s+=H('rayons',70,26,220,122,[0,1,2].map(r=>R(72,60+r*40,216,5,'#4a4034')+Array.from({length:15},(_,i)=>{const h=24+X.hash(i+r*17)*8;return R(76+i*14,60+r*40-h,12,h,['#7a5a34','#5a6a5a','#6a4a4a','#8a7a4a'][X.hash(i*3+r)*4|0],1,'stroke="#0005"')+R(78+i*14,60+r*40-h+7,8,5,'#e4dcc4')}).join('')).join(''));
  s+=H('fiche',74,164,44,56,D.note(76,166,40,52,-3));
  s+=H('caisse',134,196,92,122,R(136,198,88,120,'#3a4650',5,'stroke="#0a0e12" stroke-width="2.500"')+(f.caisse?R(144,206,72,104,'#0c0f12',3)+R(144,262,72,4,'#59656f')+at(144,0,`<g ${A('caisse','esc-leaf','transform:scaleX(.14)')}>${R(0,206,72,104,'#59656f',3)}</g>`):R(144,206,72,104,'#59656f',3,'stroke="#1a2026" stroke-width="1.500"')+R(156,226,48,18,'#f4ecd8',2)+[0,1,2].map(i=>T(168+i*12,240,'0',12,'#2a1a10','font-weight="600"')).join('')+C(180,272,11,U('steel'),'stroke="#1a2026" stroke-width="2"')+W('M180 263V281M171 272H189','#1a2026',2)))+loot(S,'stetho',180,240,1);
  s+=H('echelle',236,120,34,198,W('M242 318L250 122M266 318L262 122','#8a6238',5)+W([0,1,2,3,4,5].map(i=>`M${244+i*1.300} ${290-i*30}H${266-i*.700}`).join(''),'#8a6238',4));
  return s+H('cartons',276,232,70,86,D.caisse(280,276,62,42)+D.caisse(290,240,44,36))+H('souris',74,296,40,22,E(92,310,12,6,'#8a8a92')+C(82,307,4.500,'#8a8a92')+C(80,302,2.500,'#a8a0a8')+W('M103 311Q113 312 112 302','#a8a0a8',1.600));
}
function cou(S){
  const f=S.st.f;let s=D.mur('bqC','met','#0a1018','bqG')+D.haut('#141c28',18)+[90,180,270].map(x=>R(x-28,6,56,7,'#e8f4ff',3,'opacity=".8"')).join('');
  s+=D.g(S,'hal',1,'Hall','#5a7a6e',DM)+D.d(S,'cha',f.cha,'Chambre','#6c7680',DM);
  s+=H('casiers',70,40,220,96,[0,1,2].map(r=>[0,1,2,3,4,5,6].map(c=>R(72+c*31,42+r*31,28,28,'#6a7886',2,'stroke="#1a2430" stroke-width="1.500"')+C(90+c*31,56+r*31,2.500,U('laiton'))+R(76+c*31,47+r*31,10,4,'#e4edf2')).join('')).join(''));
  const on=!f.rayons;s+=H('rayons2',66,146,228,172,(on?[166,192,218,244,270,296].map((y,i)=>W(`M68 ${y}L292 ${y+(i&1?-16:16)}`,'#ff3a3a',5,'opacity=".25"')+W(`M68 ${y}L292 ${y+(i&1?-16:16)}`,'#ff6a5a',1.800)).join(''):'')+[166,192,218,244,270,296].map(y=>C(68,y,3.500,on?'#ff5a4c':'#4a5663')+C(292,y,3.500,on?'#ff5a4c':'#4a5663')).join(''));
  s+=H('camera',204,136,34,28,W('M220 136V146','#1a2430',3)+`<g transform="rotate(16 220 152)">${R(206,146,28,13,'#c9d4db',3)}${R(232,149,6,7,'#1a2430')}</g>`+C(211,152,2,on?'#ff3a3a':'#4a5663'));
  return s+H('extinct',72,262,22,56,R(76,272,14,44,'#c8302a',5)+R(80,264,6,9,'#1a2430')+W('M86 268Q96 270 92 290','#1a2430',2.500));
}
function cha(S){
  const f=S.st.f,v=S.p.z.caisse.v;let s=D.mur('bqV','met','#0c1014','bqG')+D.haut('#20262c',18)+C(180,40,150,U('glow'),'opacity=".35"');
  s+=D.g(S,'cou',1,'Couloir','#46566a',DM);
  s+=H('coffref',108,92,150,196,R(108,96,150,190,'#3a444e',6,'stroke="#0a0e12" stroke-width="3"')+(f.coffre?R(120,108,126,166,'#0c0f12',4)+[156,206].map(y=>R(120,y,126,5,'#59656f')).join('')+billets(128,151,6)+billets(160,151,4)+billets(128,201,5)+at(120,0,`<g ${A('coffre','esc-leaf2','transform:scaleX(.14)')}>${R(0,108,126,166,'#8b98a8',4)}</g>`):R(120,108,126,166,'#8b98a8',4,'stroke="#20272d" stroke-width="2"')+C(183,170,34,U('steel'),'stroke="#20272d" stroke-width="3"')+C(183,170,22,'#1b2026')+W('M183 150V160','#ff5a4c',3)+[0,45,90,135].map(a=>`<g transform="translate(183 236) rotate(${a})">${W('M-20 0H20','#4a5560',5)}</g>`).join('')+C(183,236,7,U('laiton'))))+loot(S,'cled',216,196,1.050);
  s+=H('sacs',262,216,82,102,Array.from({length:v[2]},(_,i)=>sac(278+(i%3)*24,302-(i/3|0)*25,.95)).join(''));
  s+=H('lingots',64,268,46,50,[[70,306],[90,306],[80,292]].map(([x,y])=>P(`M${x-4} ${y+11}L${x} ${y}H${x+14}L${x+18} ${y+11}Z`,U('laiton'),'stroke="#7a4f12" stroke-width="1.200"')).join(''));
  return s+H('horl',206,30,50,50,C(231,55,22,'#f6efdc','stroke="#20272d" stroke-width="3"')+W('M231 55V41M231 55L242 60','#20272d',2.500));
}
X.add('banque',{
  n:'Banque',d:'Vous vous êtes endormi au guichet, et tout s’est verrouillé. La clé de l’entrée dort dans la chambre forte. Cinq salles.',
  start:'La banque est vide, les lumières baissent. La grande porte est verrouillée jusqu’à lundi.',out:'La rue !',win:'Sorti de la banque, les mains vides !',
  rooms:[['hal','Hall','dans le hall de la banque','Le hall, avec ses guichets de marbre. Vos pas résonnent.',hal],['bur','Bureau du directeur','dans le bureau du directeur','Le bureau du directeur. Un verre traîne sur la table.',bur],['arc','Archives','aux archives','Les archives. Des kilomètres de papier.',arc],['cou','Couloir des coffres','dans le couloir des coffres','Le couloir des coffres. L’air est rayé de rouge.',cou],['cha','Chambre forte','dans la chambre forte','La chambre forte. Un silence de coton.',cha]],
  floors:[['Rez-de-chaussée',['hal','bur','arc']],['Sous-sol',['cou','cha']]],
  items:{trousseau:['Trousseau de clés',trouss()],cleb:['Clé de la direction',key('#e0854a')],badge:['Badge du directeur',D.badge('#2f5fa8')],stetho:['Stéthoscope',steth()],cled:['Clé de la grande porte',key('#f0c550')]},
  enig:{
    serrures:{t:'serrures',title:'Le tableau des clés'},
    empreintes:{t:'empreintes',title:'Identifier l’utilisateur'},
    caisse:{t:'code',title:'Le coffret des archives',c:'#59656f',ink:'#fff',make:L=>X.sums([2+ri(3),3+ri(3),2+ri(5)],L)},
    rayons:{t:'lasers',title:'Traverser les rayons',me:()=>C(0,0,13,'#ffd36b','stroke="#3a2208" stroke-width="2"')+W('M-5 3Q0 8 5 3','#3a2208',2)+C(-4,-3,1.800,'#3a2208')+C(4,-3,1.800,'#3a2208'),out:()=>R(-13,-15,26,30,'#4fb36a',3)+W('M-5 0H6M2 -5L7 0L2 5','#fff',2.500)},
    coffre:{t:'coffre',title:'Le coffre, à l’oreille'}
  },
  papers:{fiche:S=>['Pense-bête de l’archiviste',`<p>Pour ne jamais oublier le code du coffret, il suffit d’ouvrir l’œil dans la banque :</p><ol>${S.p.z.caisse.ex.map(e=>`<li>${X.sumTxt(e,VN)}</li>`).join('')}</ol><p class="sg">un chiffre par ligne</p>`]},
  goals:[
    {k:'guichet',r:'hal',h:'guichet',m:'Le tiroir du guichet s’ouvre : un gros trousseau.',n:'bois',s:['Un guichet n’a pas été rangé ce soir.','Ouvrez le tiroir du guichet, sous les lampes vertes.']},
    {k:'t_trousseau',r:'hal',if:f=>f.guichet},
    {k:'serrures',r:'hal',h:'tableau',if:f=>f.t_trousseau,run:S=>lose(S,'trousseau'),m:'Les quatre petites portes s’ouvrent : la clé de la direction était derrière.',n:'clef',s:['Le tableau à droite de la grande porte a plusieurs serrures, et vous avez plusieurs clés.']},
    {k:'t_cleb',r:'hal',if:f=>f.serrures},
    {k:'bur',r:'hal',h:'d-bur',if:f=>f.t_cleb,run:S=>lose(S,'cleb'),m:'Le bureau du directeur est ouvert.',n:'porte',s:['Une clé marquée « direction » : quelle porte ?','Touchez la clé, puis la porte de gauche du hall.']},
    {k:'empreintes',r:'bur',h:'ordi',if:f=>f.bur,m:'« Bonsoir, Monsieur le Directeur. » Un badge sort du lecteur, et les archives se déverrouillent.',n:'carillon',s:['L’ordinateur demande une empreinte. Le verre du directeur en est couvert.']},
    {k:'t_badge',r:'bur',if:f=>f.empreintes},
    {k:'arc',r:'bur',h:'d-arc',if:f=>f.empreintes,m:'Une odeur de vieux papier.',n:'porte',s:['L’ordinateur a déverrouillé une porte du bureau.','Touchez la porte de droite.']},
    {k:'cou',r:'hal',h:'d-cou',if:f=>f.t_badge,run:S=>lose(S,'badge'),m:'Le lecteur passe au vert : la porte des coffres coulisse.',n:'porte',s:['Le badge du directeur ouvre les zones réservées.','Dans le hall, touchez le badge, puis la porte de droite.']},
    {k:'rayons',r:'cou',h:'rayons2',if:f=>f.cou,m:'Vous coupez l’alarme de l’autre côté : les rayons s’éteignent.',n:'clef',s:['Des rayons barrent le couloir, mais pas tous en même temps.']},
    {k:'cha',r:'cou',h:'d-cha',if:f=>f.rayons,m:'La porte blindée pivote sans un bruit.',n:'porte',s:['Le passage est libre jusqu’à la chambre forte.','Touchez la porte de droite du couloir.']},
    {k:'caisse',r:'arc',h:'caisse',if:f=>f.arc&&f.cha,m:'Le coffret s’ouvre. Un stéthoscope ? Drôle d’archiviste.',n:'clef',s:S=>['Aux archives, un coffret attend un code. La fiche épinglée à côté explique où compter.','Les lampes vertes et les portraits sont dans le hall, les sacs de pièces dans la chambre forte.',`Il y a ${S.p.z.caisse.v[0]} lampes vertes, ${S.p.z.caisse.v[1]} portraits et ${S.p.z.caisse.v[2]} sacs de pièces.`]},
    {k:'t_stetho',r:'arc',if:f=>f.caisse},
    {k:'coffre',r:'cha',h:'coffref',if:f=>f.cha&&f.t_stetho,run:S=>lose(S,'stetho'),m:'Le dernier cran tombe. Le coffre s’ouvre, plein de billets… et d’une seule clé utile.',n:'fin',d:1300,s:['Le grand coffre s’ouvre à l’oreille : le stéthoscope des archives va servir.']},
    {k:'t_cled',r:'cha',if:f=>f.coffre},
    {k:'porte',r:'hal',h:'porte',if:f=>f.t_cled,run:S=>lose(S,'cled'),m:'La grande porte de bronze s’ouvre sur le petit matin.',n:'fin',d:1300,s:['Vous avez la clé de la grande porte.','Dans le hall, touchez la clé, puis la grande porte.']},
    {k:'sortie',r:'hal',h:'go-dehors',if:f=>f.porte,m:'Vous laissez même un mot d’excuse.',n:'carillon',d:1500,s:['La porte est ouverte : sortez !']}
  ],
  spots:{
    porte:{goal:'porte',use:'cled',no:'La grande porte de bronze. Il faut sa clé, et elle n’est sûrement pas sous le paillasson.'},'go-dehors':{goal:'sortie'},portraits:(S)=>`Les directeurs de la banque, de père en fils. Il y en a ${S.p.z.caisse.v[1]}.`,
    guichet:{goal:'guichet',done:'Le tiroir est vide.'},lampes:(S)=>`Des lampes de guichet, toutes vertes. Vous en comptez ${S.p.z.caisse.v[0]}.`,cordon:'Le cordon de la file d’attente. Pour une fois, personne devant vous.',
    tableau:{z:'serrures',if:f=>f.t_trousseau,no:'Un tableau à clés, fermé par plusieurs serrures. Il faudrait un trousseau.',say:'Choisissez une clé, puis sa serrure.',done:'Le tableau est ouvert.'},'d-bur':{goal:'bur',use:'cleb',no:'« Direction ». C’est fermé à clé.'},'d-cou':{goal:'cou',use:'badge',no:'Un lecteur de badge clignote en rouge.'},
    fenetre:'La fenêtre a des barreaux. C’est une banque.',tableau2:'Une peinture de montagne. Rien derrière : vous avez vérifié.',directeur:'Le directeur en personne. Il aime les verres bien propres… sauf un.',ordi:{z:'empreintes',say:'Le lecteur montre un relevé. À qui appartient cette empreinte ?',done:'La session est ouverte.'},verre:'Un verre couvert d’empreintes. Le lecteur de l’ordinateur les a déjà relevées.',fauteuil:'Un fauteuil de cuir qui soupire quand on s’assied.',plante:'Une plante en plastique, très bien imitée.','d-arc':{goal:'arc',if:f=>f.empreintes,no:'Cette porte est commandée par l’ordinateur du directeur.'},
    rayons:'Des registres depuis 1893. Aucun ne parle de sortie.',fiche:{paper:'fiche',say:'Un pense-bête, recopié dans votre carnet.'},caisse:{z:'caisse',if:f=>f.cha,no:'Un coffret à code. La fiche parle de choses que vous n’avez pas encore toutes vues.',say:'Le code du coffret : trois ou quatre chiffres.',done:'Le coffret est ouvert.'},echelle:'Une échelle de bibliothèque. Elle roule toute seule.',cartons:'Des cartons de reçus. Personne ne les lira jamais.',souris:'Une souris vous regarde, l’air de connaître la sortie.',
    casiers:'Des coffres de clients. Pas les vôtres.',rayons2:{z:'rayons',say:'Avancez case par case, entre deux passages de rayons.',done:'Les rayons sont éteints.'},camera:(S,f)=>f.rayons?'La caméra dort.':'La caméra vous suit. Vous lui faites un petit signe.',extinct:'Un extincteur. Rien ne brûle, pour l’instant.','d-cha':{goal:'cha',if:f=>f.rayons,no:'Impossible d’approcher de la porte avec tous ces rayons.'},
    coffref:{z:'coffre',if:f=>f.t_stetho,no:'Un énorme coffre à cadran. Il fait un bruit si faible qu’à l’oreille nue, on n’entend rien.',say:'Tournez le cadran et écoutez bien.',done:'Le coffre est ouvert.'},sacs:(S)=>`Des sacs de pièces : ${S.p.z.caisse.v[2]}. Vous n’y touchez pas.`,lingots:'Des lingots. Beaucoup trop lourds pour courir.',horl:'L’horloge de la chambre forte avance. Le temps, c’est de l’argent.'
  }
});
})();
