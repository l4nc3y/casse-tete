/* Évasion, lieu « Galion » : cinq tableaux à bord d'un navire pirate. À charger après evasion.js, evasion-enigmes.js et evasion-enigmes2.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.triage)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,flame,key,give,lose,ri,sums,sumTxt,clues}=X;
X.grad({gaC:['#5a4632','#1a120b'],gaP:['#7a5a3a','#2c1c10'],gaK:['#8a6440','#33200f'],gaA:['#7a3038','#2a0e12'],gaN:['#1c3a5c','#6a86a0'],gaF:['#7a5836','#241608'],gaM:['#2a6a80','#0a2430'],fonte:['#5a6068','#14171b'],voile:['#f4ecd8','#c8b48c'],orG:['#fff0a0','#c88a1c'],sable:['#f4dca0','#c8a058']});

/* ---------- outils du lieu ---------- */
const DOOR={f:'#1c1008',leaf:(y,w,h)=>R(0,y,w,h,'#7a5230',2)+W([1,2,3].map(i=>`M${(w*i/4).toFixed(1)} ${y}V${y+h}`).join(''),'#3a2210',2)+R(0,y+18,w,9,U('fonte'))+R(0,y+h-32,w,9,U('fonte'))+[6,w-6].map(x=>C(x,y+22.500,2,'#aab2ba')+C(x,y+h-27.500,2,'#aab2ba')).join('')};
const GRILLE={f:'#1c1008',leaf:(y,w,h)=>R(0,y,w,h,'#0a0705',2)+W([0,1,2,3,4].map(i=>`M${(4+i*(w-8)/4).toFixed(1)} ${y}V${y+h}`).join('')+[0,1,2,3].map(i=>`M0 ${(y+14+i*(h-28)/3).toFixed(1)}H${w}`).join(''),'#7a828a',4)};
const planks=(k,o=.4)=>R(0,0,360,320,U(k))+[0,1,2,3,4,5,6,7,8,9,10].map(r=>W(`M0 ${r*30+6}H360`,'#140b05',2,`opacity="${o}"`)+[0,1,2].map(i=>W(`M${(hash(r*5+i)*340+10).toFixed(0)} ${r*30+6}v30`,'#140b05',1.500,`opacity="${o}"`)).join('')).join('')+[92,268].map(x=>R(x-7,0,14,320,'#2a190c',0,'opacity=".55"')).join('')+R(0,0,360,16,'#2a190c')+floor('gaF');
const fanal=(x,y)=>W(`M${x} 14V${y-18}`,'#2a190c',2.500)+at(x,y,`<g class="esc-pend">${C(0,2,38,U('glow'))}${R(-8,-12,16,22,'#ffd36b',3,'stroke="#8a5a14" stroke-width="2"')}${R(-10,-16,20,5,U('laiton'),2)}${R(-10,9,20,5,U('laiton'),2)}${P('M0 -8Q5 -1 3 4A3.300 3.300 0 0 1 -3 4Q-5 -1 0 -8Z','#fff6d8')}</g>`);
const barrel=i=>P('M-17 -20H17Q24 0 17 20H-17Q-24 0 -17 -20Z',['#a8683c','#8a5a34','#b8783c','#7a4a2c','#9a6a44'][i],'stroke="#2a1508" stroke-width="2"')+W('M-19 -11H19M-19 11H19','#5a6068',3.500)+C(0,0,9.500,'#f4e6c4','stroke="#2a1508" stroke-width="1.500"')+T(0,5,i+1,13.500,'#2a1508','font-weight="600"');
const VN=['les jambons','les poissons','les bouteilles'];
const food=[()=>W('M0 -16V-8','#c8b48c',2)+P('M0 -9Q12 -4 9 9Q0 18 -9 9Q-12 -4 0 -9Z','#b8543c','stroke="#5a1c10" stroke-width="1.500"')+E(0,9,5,3,'#f0c0a0'),()=>W('M0 -14V-9','#c8b48c',1.500)+P('M0 -9Q8 0 0 12Q-8 0 0 -9ZM-5 17L0 10L5 17Z','#8fb0c0','stroke="#2f4a58" stroke-width="1.200"')+C(-1,-4,1.200,'#111'),i=>P('M-5 0V-13Q-5 -17 -2 -19V-26H2V-19Q5 -17 5 -13V0Z',['#36704f','#8c2b34','#2f5a8a'][i%3],'stroke="#0a1410" stroke-width="1"')+R(-3,-11,6,6,'#f4e6c4')];
const CO=[['#d3423a','rouge'],['#3f78c8','bleue'],['#e8b838','jaune'],['#4a9a5a','verte'],['#f0ead8','blanche']],CW=CO.map(x=>['La corde '+x[1],'la corde '+x[1],'de la corde '+x[1]]);
const ORD={near:(a,b)=>`${a[0]} vient juste avant ou juste après ${b[1]}.`,far:(a,b)=>`${a[0]} et ${b[1]} ne se suivent pas.`,left:(a,b)=>`${a[0]} vient avant ${b[1]}.`,end:a=>`${a[0]} est la première ou la dernière.`,mid:a=>`${a[0]} n’est ni la première, ni la dernière.`,at:a=>`${a[0]} est la première.`};
const rope=i=>W('M0 -40V-18',CO[i][0],6)+C(0,-4,17,'none',`stroke="${CO[i][0]}" stroke-width="7"`)+W('M-13 6Q0 22 13 6M-8 -10L10 10',CO[i][0],6)+W('M0 14V34M0 34l-5 6M0 34l5 6',CO[i][0],5)+W('M-10 -16Q0 -24 10 -16','#fff',1.500,'opacity=".45"');
const LM=[['le crâne','du crâne',P('M-9 -2Q-9 -11 0 -11T9 -2Q9 3 5 4V9H-5V4Q-9 3 -9 -2Z','#fff')+C(-3.500,-2,2.300,'#2a1a10')+C(3.500,-2,2.300,'#2a1a10')],['le palmier','du palmier',W('M0 11Q2 0 -1 -5','#8a5a2c',3)+P('M-1 -5Q-12 -9 -11 1Q-7 -4 -1 -5Q7 -13 11 -1Q5 -5 -1 -5Q-3 -13 -9 -12Q-3 -10 -1 -5Z','#4f9a4a')],['le volcan','du volcan',P('M-11 10L-3 -6H3L11 10Z','#a8584a')+W('M-3 -6L0 -2L3 -6','#ffb347',2.400)]];
const hook=()=>R(-9,8,18,9,'#5a3a22',3)+W('M0 8V-4Q0 -14 -7 -13T-12 -3',U('steel'),5);
const ball=()=>C(0,1,14,U('fonte'),'stroke="#0a0c0e" stroke-width="1.500"')+C(-5,-4,3.500,'#fff','opacity=".35"');
const match=()=>W('M-12 15L6 -7','#8a5a34',5)+W('M6 -7Q14 -10 8 -15','#e0c98a',3.500)+C(9,-15,3.500,'#ff7a2c')+C(9,-15,9,U('glow'));
const sabre=()=>P('M-8 6Q8 -2 14 -17Q0 -10 -11 2Z',U('steel'),'stroke="#4a5763" stroke-width="1.200"')+W('M-13 -1Q-6 2 -4 10M-9 5L-15 14',U('orG'),4);
const parrot=(x,y,s=1)=>at(x,y,`<g class="esc-bob">${P('M-9 14Q-14 -8 0 -14Q12 -14 11 -2Q10 12 2 20L-4 34L-8 18Z','#d3423a')}${P('M-8 14Q-12 2 -4 -2Q2 6 -2 18Z','#3f78c8')}${P('M9 -8Q18 -6 12 2L8 -1Z','#e8b838')}${C(4,-7,2.500,'#fff')}${C(4.500,-7,1.200,'#111')}</g>`,s);

/* ---------- tableaux ---------- */
function cal(S){
  const f=S.st.f,t=f.tonneaux?[S.p.z.tonneaux.s.slice().sort(),[],[]]:S.v.q.tonneaux.t;let s=planks('gaC');
  s+=H('hamac',10,70,104,96,W('M8 82Q58 156 112 78','#c8b48c',4)+P('M14 88Q58 168 106 86Q58 134 14 88Z',U('voile'),'stroke="#8a744a" stroke-width="1.500"')+W('M30 104L40 128M50 114L56 138M72 114L70 138M90 102L84 126','#8a744a',1.300));
  s+=H('crane',128,60,60,66,P('M134 118H182V126H134Z','#2a190c')+at(158,96,P('M-20 -4Q-20 -26 0 -26T20 -4Q20 6 12 9V20H-12V9Q-20 6 -20 -4Z','#f0e6cc','stroke="#8a7a54" stroke-width="1.500"')+E(-8,-3,5,6,'#1c120a')+E(8,-3,5,6,'#1c120a')+P('M0 3L-3 9H3Z','#1c120a')+W('M-6 13V20M0 13V20M6 13V20','#1c120a',1.500)));
  s+=H('rat',206,284,66,34,P('M214 314Q210 294 232 294Q250 294 256 306L262 310L254 314Z','#6a625c','stroke="#2a2420" stroke-width="1.500"')+C(246,296,5,'#8a827a')+C(254,306,1.500,'#111')+W('M214 312Q198 312 202 298','#a88a80',3));
  /* tonneaux à ranger */
  s+=H('tonneaux',62,130,232,152,[0,1,2].map(r=>R(70,186+r*46,220,6,'#2a190c',2)+t[r].map((w,i)=>at(92+i*42,165+r*46,barrel(w),.86)).join('')).join(''));
  s+=fanal(230,70);
  if(f.tonneaux)s+=R(238,246,50,32,'#120a05',3,'stroke="#8a5a34" stroke-width="2"');
  return s+loot(S,'crochet',262,258,1)+door(S,'can',300,146,48,172,f.can,'Canons','#7a5a3a',GRILLE)+W('M0 318Q30 308 60 316T130 314T200 317','#3a6a78',3,'opacity=".5"');
}
function can(S){
  const f=S.st.f;let s=planks('gaP');
  /* sabord */
  s+=H('sabord',72,60,92,84,R(74,62,88,80,'#1c1008',4)+R(81,69,74,66,U('gaN'))+P('M81 135V112q10 -6 18 0t18 0t18 0t20 0V135Z',U('gaM'))+C(138,84,7,'#f6f0d6')+W('M74 62L60 46M162 62L176 46','#2a190c',4));
  /* canon */
  const boom=f.visee;
  s+=H('canon',64,176,160,142,`<g transform="translate(140 262)"><g ${A('visee','esc-shake')}>${P('M-62 -6L58 -26Q66 -18 58 -2L-56 26Q-74 22 -72 8Q-72 -4 -62 -6Z',U('fonte'),'stroke="#0a0c0e" stroke-width="2.500"')}${W('M-34 -11L-30 20M12 -19L16 8M44 -25L46 0','#7a828a',4)}${C(-74,10,7,U('fonte'))}${E(59,-14,5,12,'#050607')}${f.charge?C(-22,-2,4,'#ffb347'):''}</g></g>`+R(84,280,96,14,'#5a3a1c',4)+C(100,298,17,'#7a5230','stroke="#2a1508" stroke-width="3"')+C(164,298,17,'#7a5230','stroke="#2a1508" stroke-width="3"')+C(100,298,4,'#2a1508')+C(164,298,4,'#2a1508')+(boom?`<g class="esc-steam">${W('M206 244q14 -10 8 -26M214 252q18 -6 16 -22','#fff',7,'opacity=".4"')}</g>`:''));
  s+=H('boulets',182,176,46,52,P('M186 224H226L222 230H190Z','#5a3a1c')+[[194,217],[206,217],[218,217],[200,206],[212,206]].map(([x,y])=>C(x,y,6.500,U('fonte'))).join(''))+loot(S,'boulet',206,192,.8);
  s+=H('chanson',174,72,48,64,`<g transform="rotate(-3 198 104)">${R(177,75,42,58,U('pap'),1.500)}${W('M183 86H213M183 94H209M183 102H213M183 110H205M183 118H211','#5a4020',1.700)}${C(198,78,2.500,'#cf4636')}</g>`);
  /* porte de la cabine, bouclée par une chaîne */
  s+=door(S,'cap',232,146,48,172,f.cap,'Capitaine','#7a3038',DOOR);
  if(!f.cap)s+=`<g pointer-events="none">${boom?P('M242 212L256 200L268 214L278 208L270 230L276 246L258 240L244 250L246 232L236 224Z','#120a05'):W('M230 190L282 240M230 240L282 190',U('steel'),6,'stroke-dasharray="9 3"')+R(247,205,18,18,U('orG'),3)}</g>`;
  s+=fanal(258,72);
  return s+door(S,'cal',10,146,46,172,1,'Cale','#5a4632',DOOR)+door(S,'cui',304,146,46,172,f.cui,'Cambuse','#8a6440',DOOR);
}
function cui(S){
  const f=S.st.f,v=S.p.z.coffre.v;let s=planks('gaK');
  s+=door(S,'can',12,146,48,172,1,'Canons','#7a5a3a',DOOR);
  s+=H('jambons',72,16,130,64,R(74,30,126,5,'#2a190c',2)+Array.from({length:v[0]},(_,i)=>at(88+i*25,50,food[0]())).join(''));
  s+=H('poissons',208,16,132,64,R(210,30,128,5,'#2a190c',2)+Array.from({length:v[1]},(_,i)=>at(222+i*21,48,food[1]())).join(''));
  s+=H('bouteilles',208,92,134,50,R(210,134,130,6,'#2a190c',2)+Array.from({length:v[2]},(_,i)=>at(222+i*20,134,food[2](i))).join(''));
  /* fourneau et marmite */
  s+=H('marmite',72,150,114,168,R(78,262,102,56,'#8a4a34',4,'stroke="#3a1a10" stroke-width="2"')+W('M78 280H180M78 298H180M110 262V280M146 280V298M112 298V318','#3a1a10',1.500)+at(129,258,`<g class="esc-flick">${P('M-24 0Q-18 -20 -9 -8Q0 -30 9 -8Q18 -20 24 0Z','#ff8a3c')}${P('M-10 0Q0 -16 10 0Z','#ffe08a')}</g>`)+P('M92 200H166Q172 244 129 248Q86 244 92 200Z',U('fonte'),'stroke="#0a0c0e" stroke-width="2"')+E(129,200,39,8,'#c8783c','stroke="#0a0c0e" stroke-width="2"')+W('M95 200Q129 150 163 200','#4a5058',3)+`<g class="esc-steam">${W('M116 188q8 -10 0 -22M142 188q8 -10 0 -22','#fff',5,'opacity=".45"')}</g>`)+loot(S,'meche',166,282,.9);
  s+=H('cuisinier',198,176,92,142,R(204,284,80,34,U('wood'),3)+P('M206 286Q206 226 244 226T284 286Z','#e8e0d0','stroke="#8a7a5a" stroke-width="2"')+E(244,214,20,20,'#e0a884')+P('M224 206Q222 184 244 184T264 206Z','#d3423a')+W('M232 214H240M248 214H256','#3a2010',2.200)+P('M230 222Q244 216 258 222Q252 238 244 238T230 222Z','#5a3a22')+T(276,196,'z',14,'#fff')+T(286,182,'z',18,'#fff'));
  s+=parrot(318,186,1.100)+H('perroquet',300,164,44,154,W('M306 224H336M320 224V314M306 314H334','#5a3a1c',5));
  return s;
}
function cap(S){
  const f=S.st.f;let s=planks('gaA',.3);
  s+=door(S,'can',12,146,48,172,1,'Canons','#7a5a3a',DOOR)+door(S,'pon',300,146,48,172,f.pon,'Pont','#1c3a5c',DOOR);
  s+=H('verriere',72,28,216,88,R(74,30,212,84,'#2a190c',6)+[0,1,2,3].map(i=>R(81+i*51,37,46,70,U('gaN'),3)+W(`M${104+i*51} 37V107M${81+i*51} 72H${127+i*51}`,'#2a190c',2)).join('')+C(250,58,9,'#f6f0d6')+P('M81 107V94q12 -6 23 0t23 0V107ZM132 107V94q12 -6 23 0t23 0V107ZM183 107V94q12 -6 23 0t23 0V107ZM234 107V94q12 -6 23 0t23 0V107Z',U('gaM')));
  s+=H('parchemin',74,126,54,62,P('M78 132Q100 126 124 132L120 182Q98 188 80 182Z',U('sable'),'stroke="#8a5a2c" stroke-width="1.500"')+W('M86 144H114M86 152H110M86 160H115M86 168H104','#7a4a20',1.600));
  s+=H('carte',136,140,126,72,P('M144 160H252L262 206H134Z','#6d4021')+P('M150 156H246L252 196H144Z',U('sable'),'stroke="#8a5a2c" stroke-width="1.500"')+P('M166 172Q178 160 200 166T234 176Q226 190 200 188T166 172Z','#9cb878')+W('M172 184L184 176L198 184L212 172','#b3422e',2,'stroke-dasharray="4 3"')+(f.carte?at(222,176,W('M-5 -5L5 5M5 -5L-5 5','#d3261c',3.500)):''));
  s+=R(138,206,122,9,U('wood'),2)+H('tiroirc',164,214,70,34,f.carte?`<g ${A('carte','esc-tir')}>${P('M168 216H230L234 234H164Z','#1a0c06')}${R(164,234,70,11,U('wood'),2)}</g>`:R(168,216,62,18,'#6d4021',2,'stroke="#2a1508" stroke-width="1.500"')+C(199,225,3,U('orG')))+loot(S,'clepont',199,224,.8)+R(144,215,8,103,'#3a2210')+R(246,215,8,103,'#3a2210');
  /* coffre */
  s+=H('coffre',76,238,86,80,R(80,270,78,46,'#7a4a28',4,'stroke="#2a1508" stroke-width="2.500"')+(f.coffre?R(84,262,70,14,'#120a05',2)+W('M96 268l6 -5l6 5M120 268l6 -5l6 5','#ffd36b',3)+at(80,0,`<g ${A('coffre','esc-in')}>${P('M0 262Q0 236 39 236T78 262Z','#8a5a34','stroke="#2a1508" stroke-width="2.500"')}</g>`):P('M80 272Q80 246 119 246T158 272Z','#8a5a34','stroke="#2a1508" stroke-width="2.500"'))+W('M96 272V316M142 272V316',U('orG'),5)+R(110,278,18,16,U('orG'),3)+[114,119,124].map(x=>R(x-2,282,4,7,'#f4e6c4',.5)).join(''))+loot(S,'sabre',119,262,1);
  s+=H('fauteuil',264,230,32,88,R(268,232,24,44,U('gaA'),6,'stroke="#d9a441" stroke-width="2"')+R(266,276,28,9,U('gaA'),3)+W('M270 285V316M290 285V316','#3a2210',4));
  return s;
}
function pon(S){
  const f=S.st.f,n=S.p.z.noeuds.p.length;let s=R(0,0,360,320,U('gaN'))+C(286,50,20,'#f6f0d6')+C(286,50,60,U('glow'),'opacity=".5"')+Array.from({length:30},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i*3+2)*130).toFixed(0),(.6+hash(i+4)).toFixed(1),'#fff',i%5?'':'class="esc-twin"')).join('')+P('M206 176Q232 142 262 150T320 176Z','#1f3a34')+W('M250 152Q254 136 250 126M250 126q-10 -4 -14 4M250 126q10 -6 15 3','#1f3a34',3.500)+R(0,176,360,142,U('gaM'))+W('M0 196q20 -7 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0','#fff',2,'opacity=".3"');
  /* mât, voile et drapeau */
  s+=H('mat',72,0,112,250,R(122,0,13,320,'#5a3a1c')+W('M76 44H182','#5a3a1c',8)+P('M80 48H178Q188 100 176 150H82Q92 100 80 48Z',U('voile'),'stroke="#8a744a" stroke-width="1.500"')+at(129,98,P('M-15 -3Q-15 -20 0 -20T15 -3Q15 5 9 7V15H-9V7Q-15 5 -15 -3Z','#3a2a20','opacity=".75"')+C(-6,-3,3.500,'#e8dcc0')+C(6,-3,3.500,'#e8dcc0')+W('M-20 24L20 10M-20 10L20 24','#3a2a20',4,'opacity=".75"')));
  s+=floor('gaF')+R(0,266,360,54,'#5a3a1c')+W('M0 284H360M0 302H360','#2a1508',2)+R(0,258,360,9,'#7a5230')+[24,200,226,340].map(x=>R(x-5,232,10,30,'#7a5230',3)).join('')+R(0,226,360,8,'#7a5230',3);
  s+=door(S,'cap',12,146,48,172,1,'Cabine','#7a3038',DOOR);
  /* cordages de couleur */
  s+=H('noeuds',74,236,114,82,R(78,276,106,9,'#3a2210',3)+Array.from({length:n},(_,i)=>at(92+i*(n>4?20:26),268,rope(i),.44)).join('')+W(`M86 286V316M176 286V316`,'#3a2210',6));
  s+=H('barre',196,240,56,78,C(224,272,22,'none','stroke="#8a5a34" stroke-width="6"')+W('M196 272H252M224 244V300M205 253L243 291M243 253L205 291','#8a5a34',4)+C(224,272,6,U('orG'))+R(219,294,10,24,'#3a2210'));
  /* chaloupe : suspendue, puis à l'eau */
  const y=f.noeuds?206:176;
  s+=H(f.amarre?'go-dehors':'chaloupe',256,y-34,98,62,at(305,y,`<g ${A('noeuds','esc-tir')}>${P('M-44 -12H44L32 16H-32Z','#a8683c','stroke="#3a1c0c" stroke-width="2.500"')}${W('M-40 -4H40','#e8b838',2.500)}${W('M-26 -12L-34 -26M22 -12L34 -28','#c98a52',4)}${f.amarre?C(0,-2,42,U('glow')):''}</g>`)+(f.noeuds?'':W(`M270 ${y-12}V120M340 ${y-12}V120`,'#c8b48c',2.500))+(f.noeuds&&!f.amarre?W(`M262 ${y-10}L240 230`,'#c8b48c',3.500):''));
  if(!f.noeuds)s+=W('M262 122H348','#5a3a1c',7,'pointer-events="none"');
  return s;
}

/* ---------- le lieu ---------- */
X.add('galion',{
  n:'Galion',d:'À fond de cale sur un navire pirate, tout près d’une île au trésor : gagnez le pont et prenez la chaloupe. Cinq tableaux.',
  start:'Vous vous réveillez à fond de cale. Au-dessus, des pirates ronflent. C’est le moment de filer.',out:'Cap sur l’île !',win:'Vous avez faussé compagnie aux pirates !',
  rooms:[['cal','Cale','à fond de cale','La cale. L’eau clapote entre les tonneaux.',cal],['can','Pont des canons','sur le pont des canons','Le pont des canons. Ça sent la poudre.',can],['cui','Cambuse','dans la cambuse','La cambuse. Le cuisinier dort debout, ou presque.',cui],['cap','Cabine du capitaine','dans la cabine du capitaine','La cabine du capitaine. Pourvu qu’il ne revienne pas.',cap],['pon','Pont supérieur','sur le pont supérieur','Le pont, sous la lune. L’île est toute proche.',pon]],
  floors:[['Au grand air',['pon']],['Poupe',['cap']],['Entrepont',['can','cui']],['Fond de cale',['cal']]],
  items:{crochet:['Crochet de fer',hook()],boulet:['Boulet de canon',ball()],meche:['Mèche allumée',match()],sabre:['Sabre d’abordage',sabre()],clepont:['Clé du pont',key('#f0c550')]},
  enig:{
    tonneaux:{t:'triage',title:'Ranger les tonneaux',tok:i=>barrel(i),nm:'rangée'},
    visee:{t:'couple',title:'Pointer le canon',skin:'visee',cmd:['Pousser l’affût','Caler la culasse','Tirer le palan']},
    coffre:{t:'code',title:'Le coffre du capitaine',c:'#8a5a34',ink:'#ffe6a6',make:L=>sums([1+ri(4),2+ri(4),2+ri(4)],L),no:'Le coffre ricane. Enfin, il grince.'},
    carte:{t:'carte',title:'Où est le trésor ?',lm:LM,c:'#a8824c',ok:'Marquer',no:'Rien que du sable à cet endroit.'},
    noeuds:{t:'ordre',title:'Défaire les cordes',n:L=>[4,5,5,5][L],nm:i=>'la corde '+CO[i][1],btn:i=>rope(i),no:'Les cordes se resserrent : mauvais ordre.'}
  },
  gen:(L,z)=>({cc:L<2?[]:clues(z.noeuds.p,CW,L,ORD)}),
  papers:{
    chanson:S=>['Chanson de la chaloupe',S.p.L<2?`<p>« Pour descendre la chaloupe, mon ami, défais d’abord…</p><ol>${S.p.z.noeuds.p.map(i=>`<li>la ${CO[i][1]}</li>`).join('')}</ol><p>… et te voilà parti ! »</p>`:`<p>« Pour descendre la chaloupe, défais les cordes une à une, et souviens-toi bien :</p><ul>${S.p.cc.map(t=>`<li>${t}</li>`).join('')}</ul><p>… et te voilà parti ! »</p>`],
    parchemin:S=>['Notes du capitaine',`<p>Le trésor est ${X.PZ.carte.clue(S.p.z.carte,{lm:LM})}.</p><p>Quant au coffre, son code se trouve à la cambuse, si on sait compter :</p><ol>${S.p.z.coffre.ex.map(e=>`<li>${sumTxt(e,VN)}</li>`).join('')}</ol>`]
  },
  goals:[
    {k:'tonneaux',r:'cal',h:'tonneaux',m:'Les tonneaux bien rangés, une trappe apparaît : un crochet de fer !',n:'bois',s:['Les tonneaux sont en vrac. Rangez-les dans l’ordre des numéros, sur la première rangée.']},
    {k:'t_crochet',r:'cal',if:f=>f.tonneaux},
    {k:'can',r:'cal',h:'d-can',if:f=>f.t_crochet,run:S=>lose(S,'crochet'),m:'Le crochet fait sauter le loquet de la grille.',n:'porte',s:['La grille n’a qu’un loquet, mais il est hors de portée.','Touchez le crochet, puis la grille.']},
    {k:'t_boulet',r:'can',if:f=>f.can},
    {k:'cui',r:'can',h:'d-cui',if:f=>f.can,m:'La porte de la cambuse n’était que poussée.',n:'porte',s:['Une porte du pont des canons n’est pas verrouillée.','Touchez la porte de droite.']},
    {k:'t_meche',r:'cui',if:f=>f.cui},
    {k:'charge',r:'can',h:'canon',if:f=>f.t_boulet&&f.can,run:S=>lose(S,'boulet'),m:'Le boulet roule au fond du canon.',n:'bois',s:['La cabine du capitaine est fermée par une grosse chaîne. Ce canon est tourné du bon côté…','Touchez le boulet, puis le canon.']},
    {k:'feu',r:'can',h:'canon',if:f=>f.charge&&f.t_meche,run:S=>lose(S,'meche'),m:'La mèche est en place. Il reste à bien viser.',n:'feu',s:['Un canon chargé ne part pas tout seul.','Touchez la mèche, puis le canon.']},
    {k:'visee',r:'can',h:'canon',if:f=>f.feu,m:'BOUM ! La chaîne vole en éclats. Et personne ne se réveille…',n:'fin',d:1200,s:['Le canon est prêt : alignez le repère orange sur le vert.']},
    {k:'cap',r:'can',h:'d-cap',if:f=>f.visee,m:'La porte du capitaine ne tient plus que par habitude.',n:'porte',s:['La chaîne est brisée.','Touchez la porte du capitaine, au fond du pont des canons.']},
    {k:'coffre',r:'cap',h:'coffre',if:f=>f.cap,m:'Le coffre s’ouvre : de l’or, et surtout un sabre.',n:'clef',s:S=>['Les notes du capitaine disent comment retrouver le code du coffre.',`À la cambuse : ${S.p.z.coffre.v[0]} jambon${S.p.z.coffre.v[0]>1?'s':''}, ${S.p.z.coffre.v[1]} poissons et ${S.p.z.coffre.v[2]} bouteilles.`]},
    {k:'t_sabre',r:'cap',if:f=>f.coffre},
    {k:'carte',r:'cap',h:'carte',if:f=>f.cap,m:'Le trésor est marqué. Un tiroir secret s’ouvre sous la table.',n:'carillon',s:['La carte du trésor n’a pas de croix. Les notes du capitaine disent où la mettre.']},
    {k:'t_clepont',r:'cap',if:f=>f.carte},
    {k:'pon',r:'cap',h:'d-pon',if:f=>f.t_clepont,run:S=>lose(S,'clepont'),m:'L’air du large !',n:'porte',s:['La clé du tiroir secret mène à l’air libre.','Touchez la clé du pont, puis la porte de droite de la cabine.']},
    {k:'noeuds',r:'pon',h:'noeuds',if:f=>f.pon,m:'Les cordes filent, et la chaloupe descend doucement.',n:'eau',d:1000,s:S=>['La chaloupe est suspendue par des cordes de couleur. Une chanson affichée près des canons dit dans quel ordre les défaire.',...(S.p.L<2?[]:['Cherchez d’abord la première et la dernière corde.'])]},
    {k:'amarre',r:'pon',h:'chaloupe',if:f=>f.noeuds&&f.t_sabre,run:S=>lose(S,'sabre'),m:'D’un coup de sabre, la chaloupe est libre.',n:'cran',s:['Une dernière corde retient la chaloupe, et son nœud est impossible à défaire.','Touchez le sabre, puis la chaloupe.']},
    {k:'sortie',r:'pon',h:'go-dehors',if:f=>f.amarre,m:'Quelques coups de rame, et le galion n’est plus qu’une ombre.',n:'eau',d:1500,s:['La chaloupe vous attend : embarquez !']}
  ],
  spots:{
    hamac:'Un hamac. Vous avez assez dormi.',crane:'Un crâne. Il a l’air d’avoir attendu longtemps.',rat:'Un rat vous toise, puis retourne à ses affaires.',tonneaux:{z:'tonneaux',say:'Touchez une rangée pour prendre son dernier tonneau, puis la rangée où le poser.',done:'Les tonneaux sont bien rangés.'},'d-can':{goal:'can',use:'crochet',no:'Une grille. Le loquet est de l’autre côté, juste trop loin.'},
    sabord:'La mer, et une île sous la lune.',boulets:'Des boulets, bien empilés.',chanson:{paper:'chanson',say:'Une chanson de marin, recopiée dans votre carnet.'},'d-cap':{goal:'cap',if:f=>f.visee,no:'La cabine du capitaine, fermée par une énorme chaîne. Il faudrait au moins un canon.'},'d-cui':{goal:'cui'},
    canon:(S,f,u)=>{if(f.visee)return'Le canon fume encore.';if(f.feu){X.open('visee','Amenez le repère orange sur le vert.');return}if(!f.charge){if(u==='boulet'){X.go('charge');return}return u==='meche'?'Allumer un canon vide ? Il lui faut d’abord un boulet.':u?'Cela ne se tire pas au canon.':'Un canon, tourné par hasard vers la porte du capitaine. Il est vide.'}if(u==='meche'){X.go('feu');return}return u?'Cela n’allumera rien.':'Le canon est chargé. Il manque de quoi l’allumer.'},
    jambons:'Des jambons pendus à la poutre.',poissons:'Des poissons séchés.',bouteilles:'Des bouteilles, alignées sur l’étagère.',marmite:'Un ragoût mijote. Mieux vaut ne pas demander à quoi.',cuisinier:'Le cuisinier ronfle. Pas un geste brusque.',perroquet:'« Compte ! Compte ! » crie le perroquet.',
    verriere:'L’île grandit à l’horizon.',parchemin:{paper:'parchemin',say:'Les notes du capitaine, recopiées dans votre carnet.'},carte:{z:'carte',say:'Les notes du capitaine situent le trésor. Touchez une case.',done:'Une belle croix rouge.'},tiroirc:(S,f)=>f.carte?'Le tiroir secret est ouvert.':'Le bois sonne creux sous la table. Un tiroir ?',coffre:{z:'coffre',say:'Un coffre fermé par un code.',done:'Il reste un peu d’or. Trop lourd.'},fauteuil:'Le fauteuil du capitaine. Encore chaud.','d-pon':{goal:'pon',use:'clepont',no:'La porte du pont est fermée à clé.'},
    mat:'La voile claque doucement.',noeuds:{z:'noeuds',say:'Défaites les cordes dans le bon ordre.',done:'Les cordes sont défaites.'},barre:'La barre est attachée. Le navire dérive tranquillement.',chaloupe:(S,f,u)=>{if(!f.noeuds)return'Une chaloupe suspendue. Il faut d’abord la descendre à l’eau.';if(u==='sabre'){X.go('amarre');return}return u?'Cela ne coupera pas la corde.':'La chaloupe flotte, mais une dernière corde la retient. Il faudrait la couper.'},'go-dehors':{goal:'sortie'}
  }
});
})();
