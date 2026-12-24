/* Évasion, lieu « Train de nuit » : cinq tableaux à bord d'un express sans conducteur. À charger après evasion.js, evasion-enigmes.js et evasion-enigmes2.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.triage)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,flame,key,give,lose,ri,sums,sumTxt}=X;
X.grad({trB:['#7a4a2c','#2c170c'],trC:['#6a3a34','#24100e'],trR:['#2f5a52','#10231f'],trG:['#6b6152','#231e17'],trL:['#3a3f48','#0f1216'],velours:['#a83a44','#5a1820'],trF:['#5a3a26','#1c100a'],quai:['#ffe2a0','#c8873c'],charbon:['#4a4f58','#0c0e11']});

/* ---------- outils du lieu ---------- */
const DOOR={f:'#2a160b',leaf:(y,w,h)=>R(0,y,w,h,U('wood'),3)+R(7,y+10,w-14,h*.42,U('nuit'),3,'stroke="#d9a441" stroke-width="2"')+W(`M12 ${y+h*.3}L${w-14} ${y+18}`,'#fff',2,'opacity=".35"')+R(7,y+h*.56,w-14,h*.36,'none',2,'stroke="#3c200c" stroke-width="2"')};
/* paysage de nuit ; à quai une fois le train arrêté */
const view=(x,y,w,h,stop)=>R(x-5,y-5,w+10,h+10,U('laiton'),6)+R(x,y,w,h,stop?U('quai'):U('nuit'),4)+(stop?R(x,y+h*.72,w,h*.28,'#6a5a4a')+R(x+w*.3,y+h*.2,w*.4,h*.2,'#22447a',2)+T(x+w/2,y+h*.34,'TERMINUS',Math.max(7,w*.075).toFixed(1),'#fff','font-weight="600"')
  :[0,1,2,3,4,5,6].map(i=>C((x+4+hash(i+x)*(w-8)).toFixed(1),(y+4+hash(i*3+y)*h*.45).toFixed(1),1,'#fff',i%2?'':'class="esc-twin"')).join('')+C(x+w*.78,y+h*.24,h*.09,'#f6f0d6')+P(`M${x} ${y+h}V${y+h*.7}Q${x+w*.25} ${y+h*.5} ${x+w*.5} ${y+h*.72}T${x+w} ${y+h*.62}V${y+h}Z`,'#0c1730')+P(`M${x} ${y+h}V${y+h*.86}Q${x+w*.4} ${y+h*.74} ${x+w} ${y+h*.88}V${y+h}Z`,'#060c1c'));
const wagon=k=>R(0,0,360,320,U(k))+P('M0 0H360V44Q180 14 0 44Z','#000','opacity=".3"')+R(0,226,360,92,'#000',0,'opacity=".18"')+R(0,222,360,6,U('laiton'))+[0,1,2,3,4,5,6,7].map(i=>R(5+i*45,234,36,78,'none',3,'stroke="#d9a441" stroke-opacity=".28" stroke-width="1.500"')).join('')+floor('trF')+P('M130 318H230L268 420H92Z','#7c2434','opacity=".85"')+W('M136 322H224L256 414H104Z','#e0b25a',1.600,'opacity=".6"');
const lampe=(x,y,on=1)=>at(x,y,(on?C(0,6,34,U('glow')):'')+W('M0 -14V-4','#d9a441',3)+P('M-11 10Q-9 -5 0 -5T11 10Z',on?'#ffe9a8':'#6a6a5a','stroke="#d9a441" stroke-width="1.500"'));
const VN=['les chapeaux','les valises','les parapluies'],OBJ=[
  ()=>E(0,0,14,4,'#2a2430')+P('M-8 -1V-11Q0 -15 8 -11V-1Z','#3a3444')+R(-8,-5,16,3,'#b3422e'),
  i=>R(-12,-15,24,17,['#8a5a34','#5a3a5a','#3f5a6b','#7a6a34'][i%4],2,'stroke="#1c0f08" stroke-width="1.300"')+W('M-4 -15V-18H4V-15M-7 -15V2M7 -15V2','#d9a441',1.600),
  i=>W('M0 2V-13','#d9a441',2)+P('M-3.500 0L0 -20L3.500 0Z',['#36704f','#8c2b34','#2f5a8a','#6a4a7a'][i%4])+W('M0 2q0 4 4 3','#d9a441',2)];
/* voyageurs du wagon-restaurant */
const WHO=[['La comtesse','la comtesse','de la comtesse'],['Le docteur','le docteur','du docteur'],['Le colonel','le colonel','du colonel'],['La chanteuse','la chanteuse','de la chanteuse'],['L’inspecteur','l’inspecteur','de l’inspecteur']];
const HAIR=['#e8e0d0','#4a3424','#9aa0a4','#a83a24','#2a2430'],COAT=['#7a4a8a','#e8eef2','#4a6a3a','#c8384a','#6a5a44'];
const guest=i=>P('M-19 26Q-19 6 0 6T19 26Z',COAT[i],'stroke="#0005" stroke-width="1.500"')+E(0,-8,11,13,'#eec5a0')+[
  P('M-13 -8Q-14 -26 0 -26T13 -8Q8 -18 0 -18T-13 -8Z',HAIR[0])+P('M-8 -24L-5 -32L0 -26L5 -32L8 -24Z','#ffd36b')+W('M-8 9Q0 15 8 9','#fff',2.500),
  P('M-11 -12Q-10 -23 0 -23T11 -12Q0 -18 -11 -12Z',HAIR[1])+W('M-8 -8A3.500 3.500 0 1 0 -1 -8A3.500 3.500 0 1 0 -8 -8M1 -8A3.500 3.500 0 1 0 8 -8A3.500 3.500 0 1 0 1 -8','#2a2430',1.500)+W('M-6 10Q0 22 6 10','#4a5763',2),
  P('M-14 -14H14L10 -24H-10Z','#3a5230')+R(-15,-15,30,4,'#22301c',2)+P('M-8 -2Q0 -7 8 -2Q4 2 0 -1Q-4 2 -8 -2Z',HAIR[2])+C(-9,15,2.500,'#ffd36b')+C(-3,15,2.500,'#ffd36b'),
  P('M-15 4Q-18 -26 0 -25T15 4Q11 -4 9 -14Q0 -20 -9 -14Q-11 -4 -15 4Z',HAIR[3])+W('M-3 -1Q0 1 3 -1','#c22c3c',2.500)+W('M-7 10Q0 16 7 10','#ffe9a8',2),
  P('M-17 -13Q0 -18 17 -13L11 -17Q10 -28 0 -27T-11 -17Z','#4a3a2c')+W('M-9 -17Q0 -20 9 -17','#1c120c',3)+P('M-5 -3Q0 -5 5 -3Q0 0 -5 -3Z','#2a2430')+P('M-4 7L0 16L4 7Z','#8c2b34')][i]+(i===1?'':C(-4,-9,1.400,'#2a1a10')+C(4,-9,1.400,'#2a1a10'));
/* malles numérotées */
const MC=['#b3422e','#d9962e','#4a8a4f','#3f78b0','#8a5aa8'],trunk=i=>R(-22,-19,44,37,MC[i],4,'stroke="#1c0f08" stroke-width="2"')+R(-22,-8,44,5,'#0003')+W('M-13 -19V18M13 -19V18',U('laiton'),4)+C(0,1,10,'#f8efd8','stroke="#1c0f08" stroke-width="1.500"')+T(0,6,i+1,14,'#2a1a10','font-weight="600"');
const lever=()=>W('M-9 14L7 -10',U('steel'),6)+C(9,-13,6,'#b3422e','stroke="#4a140c" stroke-width="1.500"')+R(-15,11,12,6,'#4a5763',2);
const square=()=>R(-4,-16,8,14,U('steel'),1.500)+R(-13,-3,26,8,U('laiton'),4)+R(-3,4,6,12,U('steel'),1.500)+C(0,1,2.500,'#5a3508');

/* ---------- tableaux ---------- */
function comp(S){
  const f=S.st.f,v=S.p.z.valise.v;let s=wagon('trB');
  s+=H('fenetre',92,104,120,96,view(98,110,108,84,f.frein)+P('M88 98H216V108H88Z',U('laiton'))+P('M90 106Q104 150 92 200H86V106ZM214 106Q200 150 212 200H218V106Z',U('velours')));
  /* filet à bagages : de quoi composer le code */
  s+=H('filet',66,28,226,72,R(66,90,226,5,U('laiton'),2)+W([0,1,2,3,4,5,6,7,8,9,10].map(i=>`M${72+i*21} 95l10 -8l10 8`).join(''),'#d9a441',1,'opacity=".6"')+Array.from({length:v[0]},(_,i)=>at(84+i*30,58,OBJ[0]())).join('')+Array.from({length:v[1]},(_,i)=>at(86+i*28,88,OBJ[1](i))).join('')+Array.from({length:v[2]},(_,i)=>at(216+i*19,85,OBJ[2](i),1.250)).join(''));
  s+=H('manteau',14,96,46,120,W('M20 104H54','#d9a441',4)+P('M37 106Q50 110 54 128L58 208Q46 216 36 212Q24 216 16 208L22 126Q26 110 37 106Z','#4a5a48')+W('M37 112V210M24 166H32M43 166H51','#2a3428',2));
  /* banquette */
  s+=H('banquette',62,206,170,112,R(66,208,162,58,U('velours'),10)+W('M106 212V260M147 212V260M188 212V260','#4a1018',2,'opacity=".7"')+[86,126,168,208].map(x=>C(x,236,2.500,'#ffd36b')).join('')+R(60,262,174,20,U('velours'),7)+R(66,282,162,34,'#1c0e07',2));
  s+=H('valise',118,268,92,50,R(122,276,84,40,'#8a5a34',5,'stroke="#1c0f08" stroke-width="2"')+(f.valise?R(128,278,72,8,'#1c0f08',2)+at(0,0,`<g ${A('valise','esc-in')}>${P('M122 278L130 258H198L206 278Z','#a87048','stroke="#1c0f08" stroke-width="2"')}</g>`):R(150,268,28,9,'none',4,'stroke="#d9a441" stroke-width="3"')+R(150,290,28,12,U('laiton'),2)+[156,164,172].map(x=>R(x-3,292,6,8,'#f8efd8',1)).join(''))+W('M136 278V316M192 278V316','#d9a441',3))+loot(S,'carre',164,284,.9);
  s+=H('carnet',240,196,42,42,R(238,232,48,6,U('wood'),2)+W('M244 238L240 262M280 238L284 262','#4a2a14',4)+P('M246 230L250 214H276L278 230Z',U('pap'))+W('M253 219H273M252 224H274','#7a6a4a',1.500));
  return s+lampe(256,140)+door(S,'cou',300,146,48,172,f.cou,'Couloir','#6a3a34',DOOR);
}
function cou(S){
  const f=S.st.f,on=f.eclair?1:0;let s=wagon('trC')+W('M66 190H292','#d9a441',4);
  s+=door(S,'comp',12,146,48,172,1,'Voiture 7','#7a4a2c',DOOR)+door(S,'res',300,146,48,172,f.res,'Restaurant','#2f5a52',DOOR);
  s+=H('fenetre2',72,72,98,96,view(78,78,86,84,f.frein))+lampe(121,56,on)+lampe(240,56,on);
  s+=H('coffret',190,86,86,96,R(194,90,78,88,U('laiton'),6)+R(200,96,66,76,'#2a160b',4)+[0,1,2].map(i=>C(214+i*19,110,6,on?'#ffe08a':'#4a3a2a','stroke="#d9a441" stroke-width="1.500"')+R(209+i*19,126,10,32,'#6a5a44',2)+R(210+i*19,on?127:143,8,14,U('steel'),2)).join(''));
  s+=H('sonnette',74,198,44,60,C(96,226,17,U('laiton'),'stroke="#5a3508" stroke-width="2"')+C(96,226,6,'#b3422e')+T(96,254,'Service',10,'#f3dfb4'));
  s+=H('chariot',164,212,112,106,R(170,226,100,8,U('steel'),3)+R(170,270,100,7,U('steel'),3)+W('M174 226V304M266 226V304M266 228L278 216','#8fa0ad',4)+C(180,308,8,'#20282e','stroke="#8fa0ad" stroke-width="2"')+C(260,308,8,'#20282e','stroke="#8fa0ad" stroke-width="2"')+[0,1,2].map(i=>P(`M${184+i*17} 226V214Q${184+i*17} 208 ${187+i*17} 206V200H${191+i*17}V206Q${194+i*17} 208 ${194+i*17} 214V226Z`,['#36704f','#8c2b34','#c8973c'][i])).join('')+E(250,224,14,4,'#f1f5f6')+P('M238 222Q250 206 262 222Z',U('steel'))+R(184,252,30,18,'#e9e2d0',2)+R(222,256,34,14,'#e9e2d0',2));
  if(!on)s+=R(0,0,360,420,'#050208',0,'opacity=".42" pointer-events="none"');
  return s;
}
function res(S){
  const f=S.st.f,o=f.tables?S.p.z.tables.p:S.v.q.tables.o,n=o.length;let s=wagon('trR');
  s+=door(S,'cou',12,146,48,172,1,'Couloir','#6a3a34',DOOR)+door(S,'bag',300,146,48,172,f.bag,'Bagages','#6b6152',DOOR);
  s+=H('fenetre3',70,40,220,72,view(76,46,94,60,f.frein)+view(190,46,94,60,f.frein));
  /* convives attablés */
  s+=H('tables',68,122,224,106,o.map((w,i)=>at((180+(i-(n-1)/2)*(n>4?44:54)).toFixed(0),164,`<g ${A('tables','esc-salut')}>${guest(w)}</g>`,n>4?.95:1.100)).join('')+P('M70 192H290L294 226H66Z','#f4ecd8','stroke="#c9b88f" stroke-width="1.500"')+o.map((w,i)=>{const x=180+(i-(n-1)/2)*(n>4?44:54);return E(x,202,12,4,'#fff','stroke="#8fa0ad" stroke-width="1"')+W(`M${x+17} 206V196M${x+13} 194Q${x+17} 200 ${x+21} 194Z`,'#c9d4db',1.500)}).join(''));
  s+=H('samovar',66,232,66,86,R(70,284,58,34,U('wood'),3)+E(99,282,20,5,U('laiton'))+P('M84 280Q76 246 99 246T114 280Z',U('laiton'),'stroke="#5a3508" stroke-width="1.500"')+R(92,236,14,11,U('laiton'),2)+W('M116 266h8v6','#d9a441',3)+`<g class="esc-steam">${W('M99 234q6 -8 0 -16','#fff',4,'opacity=".5"')}</g>`);
  /* bar */
  s+=H('bar',152,236,140,82,R(154,238,136,10,U('laiton'),3)+R(158,248,128,70,'#16302b',3,'stroke="#d9a441" stroke-width="1.500"')+R(166,256,48,54,'#0a1614',2)+at(166,0,`<g ${A('tables','esc-leaf',`transform:scaleX(${f.tables?.16:1})`)}>${R(0,256,48,54,U('wood'),2)}${C(41,283,3,U('laiton'))}</g>`)+[232,250,268].map((x,i)=>R(x-6,262,12,42,['#36704f','#8c2b34','#c8973c'][i],4)+R(x-2.5,254,5,9,'#d8c39a',1)).join(''))+loot(S,'passe',190,284,.95);
  return s+C(180,40,120,U('glow'),'opacity=".4"');
}
function bag(S){
  const f=S.st.f,m=f.malles?[S.p.z.malles.s.slice().sort(),[],[]]:S.v.q.malles.t;let s=R(0,0,360,320,U('trG'))+[0,1,2,3,4,5,6,7,8].map(i=>W(`M${i*45} 0V318`,'#1c160f',3,'opacity=".45"')).join('')+W('M0 60H360M0 226H360','#8a7a60',7,'opacity=".6"')+W('M0 226L180 60L360 226','#8a7a60',6,'opacity=".3"')+floor('trF');
  s+=door(S,'res',12,146,48,172,1,'Restaurant','#2f5a52',DOOR)+door(S,'loc',300,146,48,172,f.loc,'Machine','#3a3f48',DOOR);
  s+=H('cage',70,70,64,76,W('M102 40V76','#8fa0ad',2)+P('M76 142V104Q76 76 102 76T128 104V142Z','none','stroke="#d9a441" stroke-width="2.500"')+W('M86 84V142M95 78V142M109 78V142M118 84V142M74 142H130','#d9a441',1.600)+`<g class="esc-bob">${P('M94 126Q94 110 104 110T112 120L118 122L111 126Q108 134 100 132Z','#4fb56a')}${C(105,116,1.500,'#111')}${P('M96 128L90 138L100 132Z','#36704f')}</g>`);
  s+=H('velo',150,66,140,92,C(182,126,26,'none','stroke="#c9d4db" stroke-width="3"')+C(256,126,26,'none','stroke="#c9d4db" stroke-width="3"')+W('M182 126L204 92H240L256 126M204 92L220 126L240 92M182 126H220M204 92L200 82H192M240 92L238 80H252','#b3422e',4));
  /* malles à trier */
  s+=H('malles',66,164,228,154,[0,1,2].map(r=>W(`M74 ${208+r*50}H288`,'#8fa0ad',3)+m[r].map((w,i)=>at(94+i*42,190+r*50,trunk(w),.86)).join('')).join(''));
  if(f.malles)s+=R(236,266,50,36,'#1c160f',3,'stroke="#d9a441" stroke-width="2"');
  return s+loot(S,'levier',261,284,1);
}
function loc(S){
  const f=S.st.f,hot=f.vapeur;let s=R(0,0,360,320,U('trL'))+[40,110,250,320].map(x=>W(`M${x} 0V318`,'#05070a',3,'opacity=".6"')+[30,80,130,180,230,280].map(y=>C(x,y,2.200,'#8fa0ad','opacity=".6"')).join('')).join('')+floor('charbon');
  s+=door(S,'bag',12,146,48,172,1,'Bagages','#6b6152',DOOR);
  s+=H('avant',68,32,72,74,C(104,69,33,U('laiton'))+C(104,69,27,f.frein?U('quai'):U('nuit'))+(f.frein?R(90,60,28,12,'#22447a',2):P('M100 96L103 66H105L108 96Z','#8fa0ad')+C(116,56,4,'#f6f0d6')));
  /* foyer et tuyauterie */
  s+=H('foyer',70,186,112,132,P('M70 318V236Q70 190 126 190T182 236V318Z',U('charbon'),'stroke="#05070a" stroke-width="3"')+P('M92 304V252Q92 224 126 224T160 252V304Z','#1a0804','stroke="#8fa0ad" stroke-width="3"')+at(126,302,`<g class="esc-flick">${C(0,-26,56,U('glow'))}${P('M-28 0Q-24 -30 -12 -14Q0 -58 12 -14Q24 -30 28 0Z','#ff7a2c')}${P('M-14 0Q-6 -22 0 -10Q6 -26 14 0Z','#ffe08a')}</g>`));
  s+=H('tuyaux',146,44,96,132,R(150,48,88,124,'#161d26',6,'stroke="#8fa0ad" stroke-width="2"')+W('M150 70H178V100H206V72H238M178 100V146H238M206 100V130','#0a0f14',12)+W('M150 70H178V100H206V72H238M178 100V146H238M206 100V130',hot?'#ffb27a':'#8b98a8',7)+[[178,100],[206,100],[206,72],[178,146]].map(([x,y])=>C(x,y,7,U('cuivre'),'stroke="#4a2210" stroke-width="1.500"')).join(''));
  s+=H('manometre',246,44,50,58,C(271,71,23,U('laiton'))+C(271,71,18,'#f6efdc')+`<g transform="translate(271 71)"><g ${A('vapeur','esc-turn',`transform:rotate(${hot?70:-110}deg);--f:-110deg`)}>${W('M0 4V-13','#b3261e',2.500)}</g></g>`+C(271,71,3,'#2a1a10'));
  /* frein */
  s+=H('frein',192,190,98,128,R(196,270,90,46,U('trL'),5,'stroke="#8fa0ad" stroke-width="2"')+P('M204 272Q241 226 278 272Z','#20282e','stroke="#8fa0ad" stroke-width="2"')+(f.t_levier&&f.frein?`<g transform="translate(241 270)"><g ${A('frein','esc-turn','transform:rotate(38deg);--f:-38deg')}>${W('M0 0V-66',U('steel'),8)}${W('M0 0V-66','#c9d4db',6)}${C(0,-70,10,'#b3422e','stroke="#4a140c" stroke-width="2"')}</g></g>`:R(234,250,14,18,'#05070a',2,'stroke="#ff9a3c" stroke-width="1.500" stroke-dasharray="3 2"'))+T(241,300,'FREIN',13,hot?'#7dff9a':'#c9d4db','font-weight="600"'));
  /* portière */
  s+=H(f.frein?'go-dehors':'portiere',296,118,60,200,R(298,122,56,196,'#05070a',4)+R(303,128,46,190,f.frein?U('quai'):U('nuit'))+(f.frein?R(303,276,46,42,'#6a5a4a')+W('M326 276V200','#2a2430',4)+C(326,194,9,'#fff6d8')+C(326,194,24,U('glow')):'')+at(303,0,`<g ${A('frein','esc-leaf2',`transform:scaleX(${f.frein?.14:1})`)}>${R(0,128,46,190,U('trB'),2,'stroke="#d9a441" stroke-width="1.500"')}${R(8,140,30,56,U('nuit'),3)}${C(38,226,3.500,U('laiton'))}</g>`));
  return s+(hot?`<g class="esc-steam" pointer-events="none">${W('M170 44q8 -12 0 -24M220 44q8 -12 0 -24','#fff',7,'opacity=".35"')}</g>`:'');
}

/* ---------- le lieu ---------- */
X.add('train',{
  n:'Train de nuit',d:'L’express de minuit file sans conducteur : remontez les voitures jusqu’à la locomotive et arrêtez-le. Cinq voitures.',
  start:'Vous vous réveillez dans l’express de minuit. Il va beaucoup trop vite, et la porte est verrouillée.',out:'Terminus !',win:'Le train est arrêté à temps !',
  rooms:[['comp','Compartiment','dans votre compartiment','Votre compartiment. Quelqu’un a laissé tous ses bagages.',comp],['cou','Couloir','dans le couloir','Le couloir tangue au rythme des rails.',cou],['res','Wagon-restaurant','au wagon-restaurant','Le wagon-restaurant. Les verres tintent à chaque virage.',res],['bag','Fourgon à bagages','dans le fourgon à bagages','Le fourgon. Un perroquet commente votre arrivée.',bag],['loc','Locomotive','dans la locomotive','La locomotive. Le foyer rugit, et le poste est vide.',loc]],
  floors:[['Voiture 7',['comp','cou']],['Voiture 8',['res']],['Tête de train',['bag','loc']]],
  items:{carre:['Clé carrée',square()],passe:['Passe du chef de train',key('#f0c550')],levier:['Levier de frein',lever()]},
  enig:{
    valise:{t:'code',title:'Une valise à code',c:'#8a5a34',ink:'#ffe6a6',make:L=>sums([1+ri(3),1+ri(4),2+ri(3)],L),no:'Les loquets ne bougent pas.'},
    eclair:{t:'interr',title:'Éclairage de la voiture'},
    tables:{t:'logique',title:'Le plan de table',who:WHO,tok:i=>guest(i)},
    malles:{t:'triage',title:'Ranger les malles',tok:i=>trunk(i),nm:'rangée'},
    vapeur:{t:'tuyaux',title:'Amener la vapeur au frein',liq:'#ffb27a'}
  },
  papers:{carnet:S=>['Carnet de voyage',`<p>Pour me souvenir du code de ma valise, regarder dans le filet à bagages :</p><ol>${S.p.z.valise.ex.map(e=>`<li>${sumTxt(e,VN)}</li>`).join('')}</ol><p class="sg">un chiffre par ligne</p>`]},
  goals:[
    {k:'valise',r:'comp',h:'valise',m:'La valise s’ouvre : entre deux chemises, une clé carrée.',n:'clef',s:S=>['La valise sous la banquette a un code. Le carnet posé sur la tablette en parle.',`Dans le filet : ${S.p.z.valise.v[0]} chapeau${S.p.z.valise.v[0]>1?'x':''}, ${S.p.z.valise.v[1]} valise${S.p.z.valise.v[1]>1?'s':''} et ${S.p.z.valise.v[2]} parapluies.`]},
    {k:'t_carre',r:'comp',if:f=>f.valise},
    {k:'cou',r:'comp',h:'d-cou',if:f=>f.t_carre,run:S=>lose(S,'carre'),m:'La clé carrée tourne : vous voilà libre de circuler.',n:'porte',s:['Les portes des trains s’ouvrent avec une clé carrée.','Touchez la clé carrée, puis la porte.']},
    {k:'eclair',r:'cou',h:'coffret',if:f=>f.cou,m:'La lumière revient, et la porte du restaurant se débloque.',n:'clef',s:['Le couloir est dans le noir. Un coffret de laiton commande l’éclairage.']},
    {k:'res',r:'cou',h:'d-res',if:f=>f.eclair,m:'La porte coulisse sur une odeur de café.',n:'porte',s:['La porte du restaurant fonctionne de nouveau.','Touchez la porte de droite du couloir.']},
    {k:'tables',r:'res',h:'tables',if:f=>f.res,m:'Chacun est à sa place. Le serveur, soulagé, ouvre le placard du bar.',n:'carillon',s:['Les convives se sont mal assis. Suivez les phrases du plan de table.']},
    {k:'t_passe',r:'res',if:f=>f.tables},
    {k:'bag',r:'res',h:'d-bag',if:f=>f.t_passe,run:S=>lose(S,'passe'),m:'Le passe du chef de train ouvre le fourgon.',n:'porte',s:['Le passe du chef de train ouvre une porte interdite aux voyageurs.','Touchez le passe, puis la porte de droite du restaurant.']},
    {k:'malles',r:'bag',h:'malles',if:f=>f.bag,m:'Les malles sont rangées. Derrière, un levier de fer, et le passage est libre.',n:'bois',s:['Les malles bloquent le fourgon : rangez-les dans l’ordre des numéros, sur la première rangée.']},
    {k:'t_levier',r:'bag',if:f=>f.malles},
    {k:'loc',r:'bag',h:'d-loc',if:f=>f.malles,m:'Un souffle brûlant : la locomotive.',n:'porte',s:['Les malles rangées, le passage vers la locomotive est libre.','Touchez la porte de droite du fourgon.']},
    {k:'vapeur',r:'loc',h:'tuyaux',if:f=>f.loc,m:'La vapeur siffle jusqu’au frein.',n:'vapeur',d:1000,s:['Le frein marche à la vapeur, mais les tuyaux sont en désordre.']},
    {k:'frein',r:'loc',h:'frein',if:f=>f.vapeur&&f.t_levier,run:S=>lose(S,'levier'),m:'Le train hurle, ralentit… et s’arrête le long du quai !',n:'fin',d:1500,s:['La vapeur est là. Il manque une pièce au frein.','Touchez le levier, puis le frein.']},
    {k:'sortie',r:'loc',h:'go-dehors',if:f=>f.frein,m:'Vous posez le pied sur le quai. Il est minuit pile.',n:'carillon',d:1500,s:['Le train est à quai : descendez !']}
  ],
  spots:{
    fenetre:(S,f)=>f.frein?'Le quai du terminus.':'Les arbres défilent bien trop vite.',filet:'Des chapeaux, des valises et des parapluies, bien rangés.',manteau:'Un manteau de voyage. Poches vides.',banquette:'Le velours est encore tiède.',
    valise:{z:'valise',say:'Une valise à code.',done:'Il ne reste que des chemises.'},carnet:{paper:'carnet',say:'Un carnet de voyage. La page est recopiée dans le vôtre.'},'d-cou':{goal:'cou',use:'carre',no:'Verrouillée. La serrure est un simple carré.'},
    fenetre2:(S,f)=>f.frein?'Le quai du terminus.':'Une gare passe en un éclair. Le train ne s’y arrête pas.',coffret:{z:'eclair',say:'Allumez toutes les lampes.',done:'Tout est allumé.'},sonnette:'Vous sonnez. Personne ne vient.',chariot:'Le chariot du service, abandonné en pleine tournée.','d-res':{goal:'res',if:f=>f.eclair,no:'Une porte électrique. Il n’y a plus de courant.'},
    fenetre3:(S,f)=>f.frein?'Le quai du terminus.':'La lune court derrière les collines.',tables:{z:'tables',say:'Échangez les convives jusqu’à respecter toutes les phrases.',done:'Les convives trinquent à votre santé.'},samovar:'Le thé est prêt. Plus tard, peut-être.',bar:(S,f)=>f.tables?'Le placard du bar est ouvert.':'Le bar est fermé. Le serveur attend que chacun soit bien assis.','d-bag':{goal:'bag',use:'passe',no:'« Réservé au personnel ». Il faut le passe du chef de train.'},
    cage:'« Trop vite ! Trop vite ! » répète le perroquet.',velo:'Une bicyclette. Tentant, mais le train va plus vite.',malles:{z:'malles',say:'Touchez une rangée pour prendre sa dernière malle, puis la rangée où la poser.',done:'Les malles sont en ordre.'},'d-loc':{goal:'loc',if:f=>f.malles,no:'Les malles bloquent le passage.'},
    avant:(S,f)=>f.frein?'Le butoir est à un mètre. Il était temps.':'Les rails filent sous la lune, droit vers le terminus.',foyer:'Le foyer est chargé à bloc.',tuyaux:{z:'vapeur',say:'Reliez l’arrivée de vapeur, à gauche, au frein, à droite.',done:'La vapeur circule.'},manometre:(S,f)=>f.vapeur?'La pression est bonne.':'La pression est à zéro du côté du frein.',
    frein:(S,f,u)=>{if(f.frein)return'Le frein est serré.';if(u&&u!=='levier')return'Cela ne tient pas dans le frein.';if(!f.vapeur)return'Le frein à vapeur. Rien ne lui arrive : il faut d’abord réparer les tuyaux.';if(u==='levier'){X.go('frein');return}return'La vapeur est là, mais le levier manque.'},
    portiere:'Descendre à cette vitesse ? Sûrement pas.','go-dehors':{goal:'sortie'}
  }
});
})();
