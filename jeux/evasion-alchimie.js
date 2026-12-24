/* Évasion, lieu « Atelier de l'alchimiste » : cinq salles et un chat bavard. À charger après evasion.js et les trois evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.melange)return;
const {U,R,C,E,P,W,T,H,at,A,SY,hash,floor,door,loot,flame,key,lose,clues}=X;
X.grad({alB:['#6a4a5a','#2a1622'],alL:['#4a4a5e','#16141f'],alS:['#5a8a70','#1c3426'],alG:['#7a5a3a','#2e1c10'],alT:['#141a40','#3f3a78'],alF:['#6a4e38','#20140c'],chaud:['#4a4a54','#14141a'],elix:['#ffe9a0','#e0862c'],vitre:['#bfeadc','#5a9a86'],matA:['#ffd9a8','#8fc0e8'],cuirA:['#8a4a2c','#3c1a0c']});

/* ---------- outils du lieu ---------- */
const DOOR={f:'#1c1014',leaf:(y,w,h)=>P(`M0 ${y+h}V${y+20}Q0 ${y} ${w/2} ${y}T${w} ${y+20}V${y+h}Z`,'#6a3f28','stroke="#1c0e08" stroke-width="2"')+W([1,2,3].map(i=>`M${w*i/4} ${y+6}V${y+h}`).join(''),'#2c160c',1.800)+at(w/2,y+50,SY.astre('#d9a441'),1.200)+W(`M2 ${y+82}H${w-10}M2 ${y+h-30}H${w-10}`,'#1a1418',4)};
const mur=(k,o=.28)=>R(0,0,360,320,U(k))+[0,1,2,3,4,5,6].map(r=>[0,1,2,3,4].map(i=>P(`M${i*84+(r&1?-42:0)+4} ${r*46+6}h74q4 20 0 38h-74q-4 -20 0 -38Z`,'none',`stroke="#0a0608" stroke-width="1.500" opacity="${o}"`)).join('')).join('')+R(0,0,360,14,'#1c1014')+floor('alF');
const poutre=y=>R(0,y,360,12,'#3a2214')+W(`M0 ${y+12}H360`,'#120a06',2);
const LQ=['#e0483c','#ff9a3c','#f4d03c','#4ab86a','#4a86e0','#a060d8'];
const fio=(c,s=1)=>at(0,0,P('M-4 -18H4V-8Q12 -3 12 5Q12 16 0 16T-12 5Q-12 -3 -4 -8Z',c,'stroke="#f3dfb4" stroke-width="1.500"')+R(-6,-22,12,5,'#8a5a34',1.500)+W('M-7 2Q-6 -2 -3 -4','#fff',1.500,'opacity=".7"'),s);
const book=(x,y,w,h,c)=>R(x,y,w,h,c,1,'stroke="#0006" stroke-width="1"')+W(`M${x+1.500} ${y+h*.2}h${w-3}M${x+1.500} ${y+h*.8}h${w-3}`,'#d9a441',1.200);
/* le chat Belladone, couché ou assis */
const chat=(sit)=>sit?P('M-15 30Q-20 0 -8 -8L-12 -26L-4 -18H6L14 -26L12 -8Q22 6 16 30Z','#17141f')+W('M15 28Q32 26 28 10','#17141f',5)+C(-4,-11,2.600,'#c8ff6a')+C(6,-11,2.600,'#c8ff6a')+W('M-4 -13V-9M6 -13V-9','#17141f',1.200)+P('M-1 -6H3L1 -4Z','#e08a9a'):E(0,18,30,13,'#17141f')+C(-20,10,10,'#17141f')+P('M-28 4L-28 -7L-20 0ZM-13 3L-11 -8L-19 0Z','#17141f')+W('M-25 10Q-23 12 -21 10M-18 10Q-16 12 -14 10','#c8ff6a',1.500)+W('M27 20Q38 26 20 30','#17141f',5);
/* plantes de la serre */
const PL=['la mandragore','le tournesol','la fougère','le cactus','la rose'],PW=[['La mandragore','la mandragore','de la mandragore'],['Le tournesol','le tournesol','du tournesol'],['La fougère','la fougère','de la fougère'],['Le cactus','le cactus','du cactus'],['La rose','la rose','de la rose']];
const EVEIL={near:(a,b)=>`${a[0]} boit juste avant ou juste après ${b[1]}.`,far:(a,b)=>`${a[0]} et ${b[1]} ne se suivent pas.`,left:(a,b)=>`${a[0]} boit avant ${b[1]}.`,end:a=>`${a[0]} boit en premier ou en dernier.`,mid:a=>`${a[0]} ne boit ni en premier, ni en dernier.`,at:a=>`${a[0]} boit en premier.`};
const plante=i=>at(0,0,P('M-14 16H14L10 38H-10Z','#b8683c','stroke="#5a2a14" stroke-width="1.500"')+R(-16,12,32,7,'#c8784a',2)+[
  P('M-7 14Q-12 -4 0 -6Q12 -4 7 14Z','#c89a6a','stroke="#6a4424" stroke-width="1.500"')+W('M-4 3H-1M2 3H5M-3 9Q0 7 3 9','#4a2c14',1.600)+P('M0 -5Q-14 -10 -12 -24Q-2 -18 0 -5Q2 -20 12 -26Q14 -10 0 -5Z','#5aa84a'),
  W('M0 14V-12','#4f8a3a',3.500)+P('M0 6Q-12 4 -12 -4Q-2 -4 0 6Z','#5aa84a')+[0,1,2,3,4,5,6,7].map(k=>C((Math.cos(k*.785)*10).toFixed(1),(-18+Math.sin(k*.785)*10).toFixed(1),4.500,'#ffc83c')).join('')+C(0,-18,7,'#6a3c1c'),
  W('M0 14Q-4 -10 -16 -22M0 14Q0 -14 0 -30M0 14Q4 -10 16 -22M0 14Q-10 2 -20 -4M0 14Q10 2 20 -4','#4fa05a',3.500)+W('M-10 -10l-7 2M-6 -4l-8 3M10 -10l7 2M6 -4l8 3M0 -12l-6 -3M0 -12l6 -3M0 -20l-5 -3M0 -20l5 -3','#4fa05a',2.200),
  P('M-8 14V-16Q-8 -26 0 -26T8 -16V14Z','#3f9a68','stroke="#1c5a38" stroke-width="1.500"')+W('M-8 2H-16V-8M8 -4H15V-14','#3f9a68',6)+W('M-3 -18V10M3 -18V10','#1c5a38',1.200)+C(0,-27,4,'#ff7aa8'),
  W('M0 14Q3 0 0 -12','#4f8a3a',3.500)+P('M1 2Q13 2 14 -7Q4 -6 1 2Z','#5aa84a')+C(0,-19,10,'#c8285a')+W('M-5 -20Q0 -27 5 -20T-3 -15','#ff8ab0',2)][i],1);
const LM=[['la lune','de la lune',C(0,0,10,'#f6f0d6')+C(5,-3,8.500,'#22305e')],['la comète','de la comète',W('M-10 8L4 -4M-11 2L2 -6M-5 11L6 -1','#8fd4ff',2)+C(6,-6,4.500,'#fff')],['la planète','de la planète',C(0,0,7,'#e8a85a')+E(0,0,13,3.500,'none','stroke="#ffe0a8" stroke-width="1.800"')]];
const croq=()=>P('M-13 -8H13L10 15H-10Z','#8a4a2c','stroke="#3c1a0c" stroke-width="1.500"')+P('M-14 -8Q0 -18 14 -8Z','#d9a86a')+[[-6,-10],[0,-12],[6,-10]].map(([x,y])=>C(x,y,3,'#b8783c')).join('')+P('M-6 4Q0 -2 5 4L9 0V8L5 4Q0 10 -6 4Z','#ffe6a6');
const arros=()=>P('M-8 -6H9V14H-8Z',U('cuivre'),'stroke="#5a2a10" stroke-width="1.500"')+W('M-8 8L-17 -6','#c98a52',4)+W('M-20 -5L-14 -9','#c98a52',3)+W('M9 -3Q19 0 9 10','#c98a52',3);
const goutte=()=>fio('#8fe0f0',.85)+P('M0 -4Q6 4 0 7Q-6 4 0 -4Z','#fff','opacity=".8"');
const self=()=>P('M-12 14Q-15 -2 -6 -6L-8 -12H8L6 -6Q15 -2 12 14Z','#d8c8a0','stroke="#6a5430" stroke-width="1.500"')+W('M-8 -6H8','#8a3a2a',2.500)+at(0,5,SY.feu('#e0483c'),1);
const poud=()=>fio('#2a3a80',.9)+at(0,3,P(X.star(6),'#ffe08a'),1)+C(-6,8,1,'#fff')+C(6,9,1,'#fff');
const elix=()=>C(0,2,18,U('glow'))+fio(U('elix'),1);

/* ---------- salles ---------- */
function bou(S){
  const f=S.st.f,op=f.porte;let s=mur('alB')+poutre(26);
  /* porte scellée */
  s+=H(op?'go-dehors':'porte',116,66,128,252,P('M118 318V144Q118 70 180 70T242 144V318Z','#1c1014')+P('M130 318V148Q130 82 180 82T230 148V318Z',op?U('matA'):'#6a3f28')+(op?C(206,138,12,'#fff6d8')+P('M130 256Q156 238 182 252T230 246V318H130Z','#6a9a5a')+P('M156 318L172 262H188L204 318Z','#d8c090'):W('M155 92V318M180 82V318M205 92V318','#2c160c',2)+R(130,150,100,8,'#1a1418')+R(130,276,100,8,'#1a1418')+`<g class="esc-flick">${C(180,212,30,'none','stroke="#c060ff" stroke-width="4"')}${P(X.star(26),'none','stroke="#e0a0ff" stroke-width="2.500" transform="translate(180 212)"')}</g>`+C(180,212,52,U('glow')))+(op?`<g ${A('porte','esc-in')} pointer-events="none">${C(180,212,60,U('glow'))}</g>`:''));
  /* comptoir et bocaux */
  s+=H('bocaux',70,44,216,24,LQ.map((c,i)=>i<2||i>3?R(74+i*36,46,18,20,c,4,'opacity=".85"')+R(76+i*36,42,14,5,'#8a5a34',1):'').join('')+R(70,66,64,4,U('wood'))+R(214,66,64,4,U('wood')));
  s+=H('comptoir',12,214,100,104,R(16,252,92,66,U('wood'),3,'stroke="#1c0e08" stroke-width="2"')+R(12,244,100,10,'#8a5a34',2)+W('M46 256V316M78 256V316','#2c160c',2)+R(24,220,16,24,'#d8c8a0',3)+W('M28 228H36M28 234H36','#6a5430',1.500))+loot(S,'croquettes',72,232,.95);
  /* le chat sur le tapis */
  s+=P('M128 340H244L262 392H110Z','#7a2a3a','stroke="#d9a441" stroke-width="2.500" pointer-events="none"')+H('chat',f.nourri?18:140,f.nourri?148:332,f.nourri?70:98,56,at(f.nourri?52:186,f.nourri?176:352,`<g ${A('nourri','esc-in')}>${chat(f.nourri)}</g>`))+(f.nourri?R(20,204,70,8,U('wood'),2):'');
  s+=loot(S,'cle',186,366,1);
  s+=H('balai',250,120,38,130,W('M282 122L264 212','#8a5a34',4.500)+P('M258 208L272 212L266 248L250 244Z','#d8b060')+W('M256 214L252 242M262 214L258 246','#8a6a2c',1.300));
  return s+door(S,'lab',300,146,48,172,f.lab,'Atelier','#4a4a5e',DOOR);
}
function lab(S){
  const f=S.st.f;let s=mur('alL')+poutre(22);
  s+=door(S,'bou',12,146,48,172,1,'Boutique','#6a4a5a',DOOR)+door(S,'ser',300,146,48,172,f.ser,'Serre','#5a8a70',DOOR);
  s+=H('fioles',72,42,108,62,R(74,96,104,6,U('wood'),2)+LQ.map((c,i)=>at(84+i*17,86,fio(c,.62))).join(''));
  s+=H('roue',192,40,72,72,C(228,76,33,'#1c1624','stroke="#d9a441" stroke-width="2.500"')+LQ.map((c,i)=>C((228+Math.cos((i*60-90)*Math.PI/180)*21).toFixed(1),(76+Math.sin((i*60-90)*Math.PI/180)*21).toFixed(1),7.500,c)).join('')+W('M228 70V82M222 76H234','#d9a441',1.500));
  s+=H('herbier',232,124,56,46,P('M236 128Q248 122 260 130Q272 122 284 128V164Q272 158 260 166Q248 158 236 164Z',U('pap'),'stroke="#7a5a30" stroke-width="1.500"')+W('M260 130V166','#7a5a30',1.200)+W('M248 156V142M248 148l-5 -4M248 146l5 -5M272 156V140M272 146l-6 -2M272 148l6 -4','#4f8a3a',1.800));
  /* chaudron */
  const hot=f.feu;
  s+=H('chaudron',104,160,132,158,(hot?at(170,306,`<g class="esc-flick">${P('M-34 6Q-28 -22 -14 -8Q0 -40 12 -10Q28 -24 34 6Z','#ff8a3c')}${P('M-18 6Q-8 -14 0 -6Q8 -16 18 6Z','#ffe08a')}</g>`):'')+W('M122 306L150 314M218 306L190 314','#3a2214',8)+W('M126 276L116 314M214 276L224 314','#14141a',7)+P('M112 206H228Q240 286 170 290Q100 286 112 206Z',U('chaud'),'stroke="#0a0a0e" stroke-width="2.500"')+E(170,206,60,13,f.melange?'#ffd36b':f.verse1&&f.verse2?'#b06ae0':f.verse1||f.verse2?'#5a86c0':hot?'#4a9a8a':'#23303a','stroke="#0a0a0e" stroke-width="3"')+(hot?`<g class="esc-steam">${C(150,190,5,'#fff','opacity=".5"')}${C(176,178,7,'#fff','opacity=".4"')}${C(194,192,4,'#fff','opacity=".5"')}</g>`:'')+W('M112 214Q104 226 112 238M228 214Q236 226 228 238','#0a0a0e',4));
  if(f.verse1&&f.verse2&&!f.melange)s+=C(170,206,56,U('glow'),'class="esc-flick"');
  s+=loot(S,'elixir',170,196,1.150);
  s+=H('etabli',238,236,54,82,R(240,250,50,8,U('wood'),2)+R(244,258,6,60,'#3a2214')+R(280,258,6,60,'#3a2214'))+loot(S,'arrosoir',264,234,.95);
  s+=H('alambic',68,200,40,118,R(72,286,32,30,'#5a3a24',2)+C(88,262,17,U('cuivre'),'stroke="#5a2a10" stroke-width="2"')+W('M88 246V228Q88 216 98 216Q106 216 104 236','#c98a52',5));
  return s;
}
function ser(S){
  const f=S.st.f,n=S.p.z.plantes.p.length;let s=R(0,0,360,320,U('alS'))+P('M0 0L180 -60L360 0V130H0Z',U('vitre'),'opacity=".6"')+W('M0 60L180 6L360 60M60 40V200M120 24V200M180 6V200M240 24V200M300 40V200M0 128H360M0 200H360','#e8f6ee',3,'opacity=".6"')+R(0,238,360,82,'#4a3a2a')+floor('alF');
  s+=door(S,'lab',12,146,48,172,1,'Atelier','#4a4a5e',DOOR)+door(S,'bib',300,146,48,172,f.bib,'Livres','#7a5a3a',DOOR);
  if(!f.plantes)s+=`<g pointer-events="none">${W('M292 170Q320 190 350 176M290 214Q322 240 354 220M292 268Q326 250 352 276M308 140Q300 220 316 316M340 142Q350 230 332 316','#3f8a4a',6)}${[[304,182],[334,184],[312,230],[342,228],[320,262],[308,292],[340,298]].map(([x,y],i)=>P(`M${x} ${y}q${i&1?8:-8} -8 ${i&1?14:-14} 2q${i&1?-6:6} 8 ${i&1?-14:14} -2Z`,'#5ab86a')).join('')}</g>`;
  s+=H('plantes',66,150,228,112,R(70,238,220,10,U('wood'),2)+Array.from({length:n},(_,i)=>at((180+(i-(n-1)/2)*(208/n)).toFixed(1),206,`<g ${A('arrose','esc-bob')}${f.arrose?'':' opacity=".75"'}>${plante(i)}</g>`,n>4?.8:.9)).join(''));
  s+=H('bassin',68,264,106,54,E(121,292,50,18,'#6a7a74','stroke="#2a3a34" stroke-width="2"')+E(121,289,42,13,U('eau'))+E(108,288,9,4,'#4fa05a')+C(110,284,3,'#ff9ac0'));
  s+=H('grenouille',196,270,70,46,`<g class="esc-bob">${E(230,300,18,12,'#5ab84a')}${C(220,288,6,'#5ab84a')}${C(240,288,6,'#5ab84a')}${C(220,287,2.500,'#14141a')}${C(240,287,2.500,'#14141a')}${W('M220 302Q230 308 240 302','#2a5a24',2)}</g>`);
  return s+loot(S,'rosee',250,250,.95);
}
function bib(S){
  const f=S.st.f,t=f.livres?[S.p.z.livres.s.slice().sort(),[],[]]:S.v.q.livres.t;let s=mur('alG',.15)+R(64,24,232,212,U('woodD'),3,'stroke="#120a06" stroke-width="3"');
  s+=door(S,'ser',12,146,48,172,1,'Serre','#5a8a70',DOOR)+door(S,'tou',300,146,48,172,f.tou,'Tour','#3f3a78',DOOR);
  s+=H('rayons',68,28,224,76,[0,1].map(r=>R(70,62+r*38,220,5,U('wood'))+Array.from({length:17},(_,i)=>{const h=22+hash(i+r*20)*9;return book(74+i*12.600,62+r*38-h,11,h,['#8c2b34','#2f5fa8','#4a7a4a','#7a5aa0','#a8743c'][hash(i*3+r*7)*5|0])}).join('')).join(''));
  s+=H('livres',74,110,150,122,[0,1,2].map(r=>R(78,146+r*40,142,5,U('wood'))+t[r].map((w,i)=>at(92+i*27,130+r*40,grim(w),.72)).join('')).join(''));
  s+=R(232,120,52,60,'#0c0708',2,'stroke="#d9a441" stroke-width="1.500"')+at(232,0,`<g ${A('livres','esc-leaf',`transform:scaleX(${f.livres?.12:1})`)}>${R(0,120,52,60,'#6a4024',2)}${at(26,150,SY.feu('#d9a441'),1.500)}</g>`)+loot(S,'sel',258,152,1);
  s+=H('carnetc',232,188,54,42,P('M236 192Q248 186 259 194Q270 186 282 192V226Q270 220 259 228Q248 220 236 226Z','#22305e','stroke="#d9a441" stroke-width="1.500"')+[[246,204],[252,212],[268,202],[274,214]].map(([x,y])=>C(x,y,1.800,'#ffe08a')).join('')+W('M246 204L252 212M268 202L274 214','#ffe08a',1));
  s+=H('fauteuil',76,240,74,78,P('M82 318V262Q82 244 112 244T144 262V318Z','#7a2a3a','stroke="#2a0c14" stroke-width="2"')+R(76,278,72,18,'#8c3446',6)+R(84,310,8,8,'#2a140c')+R(134,310,8,8,'#2a140c'));
  s+=H('bougies',176,244,64,74,R(204,276,8,42,'#d9a441')+W('M184 282H232M184 282V272M232 282V272M208 276V266','#d9a441',4)+[184,208,232].map((x,i)=>R(x-4,i===1?250:256,8,16,'#f4ead0',1)+flame(x,i===1?250:256,.7)).join(''));
  return s;
}
const GC=['#8c2b34','#2f5fa8','#4a7a4a','#7a5aa0','#a8743c'];
const grim=i=>R(-16,-21,32,42,GC[i],3,'stroke="#0a0608" stroke-width="1.500"')+R(-16,-21,7,42,'#0003')+W('M-6 -14H11M-6 14H11','#e8c070',2)+T(3,6,i+1,18,'#ffe6a6','font-weight="600"');
function tou(S){
  const f=S.st.f;let s=R(0,0,360,320,U('alT'))+Array.from({length:44},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i*3+4)*220).toFixed(0),(.6+hash(i+3)*1.100).toFixed(1),'#fff',i%5?'':'class="esc-twin"')).join('')+W('M70 40L104 62L140 48L162 80L206 70','#8fa8e8',1.200,'opacity=".7"')+[[70,40],[104,62],[140,48],[162,80],[206,70]].map(([x,y])=>P(X.star(5),'#ffe9a8',`transform="translate(${x} ${y})"`)).join('')+P('M0 0H360V26Q180 -14 0 26Z','#1c1430')+R(0,240,360,80,'#3a3450')+W('M0 262H360M0 290H360M60 240V262M150 240V262M240 240V262M320 240V262','#1c1430',1.500)+R(0,232,360,10,'#5a5278')+floor('alF');
  s+=door(S,'bib',12,146,48,172,1,'Livres','#7a5a3a',DOOR);
  s+=H('lunette',72,106,112,212,W('M126 214L98 316M126 214L158 316M126 214V312','#8a5a34',6)+`<g transform="rotate(-32 126 204)">${R(80,192,84,24,U('laiton'),5)}${R(158,186,16,36,U('laiton'),4)}${R(70,197,14,14,'#3a2214',2)}${W('M104 192V216M134 192V216','#7a4f12',2.500)}</g>`+(f.carte?C(172,132,20,U('glow')):''));
  /* panneau des miroirs, sous l'étoile */
  if(f.carte)s+=P('M250 0L246 92H268L262 0Z','#ffe9a8','opacity=".35" pointer-events="none"');
  s+=H('miroirs',196,88,114,120,R(198,92,110,112,'#1c1430',6,'stroke="#d9a441" stroke-width="3"')+[0,1,2,3].map(r=>[0,1,2,3].map(c=>R(205+c*25,99+r*25,23,23,(r+c)&1?'#34305a':'#3f3a6a',2)).join('')).join('')+[[1,0,45],[1,2,45],[3,1,-45],[0,3,-45]].map(([c,r,a])=>`<g transform="translate(${216.500+c*25} ${110.500+r*25}) rotate(${a})">${R(-10,-2.500,20,5,U('steel'),2)}</g>`).join('')+at(302,150,SY.etoile(f.miroirs?'#ffe08a':'#5a5278'),1.300)+(f.miroirs?C(302,150,28,U('glow')):''));
  s+=R(222,214,60,50,'#120c20',3,'stroke="#d9a441" stroke-width="2"')+at(222,0,`<g ${A('miroirs','esc-leaf',`transform:scaleX(${f.miroirs?.12:1})`)}>${R(0,214,60,50,'#5a5278',2)}${at(30,239,SY.etoile('#d9a441'),1.700)}</g>`)+loot(S,'poussiere',252,240,1);
  s+=H('hibou',312,176,42,76,W('M314 246H352','#8a5a34',5)+P('M318 244Q312 206 320 198L318 188L328 194H338L348 188L346 198Q354 208 346 244Z','#8a6a4a','stroke="#3a2a1a" stroke-width="1.500"')+C(326,204,6,'#fff3c8')+C(340,204,6,'#fff3c8')+C(326,204,2.800,'#14101c')+C(340,204,2.800,'#14101c')+P('M331 208H335L333 214Z','#e0963c'));
  return s;
}

/* ---------- le lieu ---------- */
X.add('alchimie',{
  n:'Alchimiste',d:'La porte de la boutique est scellée par un sort. Seul un élixir peut la rouvrir, et le chat a sa petite idée. Cinq salles.',
  start:'La porte se scelle derrière vous dans une lueur violette. « Encore quelqu’un », soupire le chat.',out:'Le sort est rompu !',win:'L’élixir a fonctionné !',
  rooms:[['bou','Boutique','dans la boutique','La boutique de l’alchimiste. Le chat fait semblant de dormir.',bou],['lab','Atelier','dans l’atelier','L’atelier. Un grand chaudron attend.',lab],['ser','Serre','dans la serre','La serre. Les plantes se tournent vers vous.',ser],['bib','Bibliothèque','dans la bibliothèque','La bibliothèque. Certains livres murmurent.',bib],['tou','Tour des étoiles','dans la tour des étoiles','La tour des étoiles. Un hibou vous dévisage.',tou]],
  floors:[['Sommet',['tou']],['Étage',['bib']],['Jardin',['ser']],['Rez-de-chaussée',['bou','lab']]],
  items:{croquettes:['Friandises au poisson',croq()],cle:['Clé de l’atelier',key('#c98a5a')],arrosoir:['Arrosoir de cuivre',arros()],rosee:['Fiole de rosée',goutte()],sel:['Sel de feu',self()],poussiere:['Poussière d’étoile',poud()],elixir:['Élixir d’ouverture',elix()]},
  enig:{
    plantes:{t:'ordre',title:'Arroser les plantes',n:L=>[4,4,5,5][L],nm:i=>PL[i],btn:i=>at(0,-4,plante(i),1.050),no:'Les plantes boudent : ce n’est pas l’ordre du repas.'},
    livres:{t:'triage',title:'Ranger les grimoires',tok:i=>grim(i),nm:'planche'},
    carte:{t:'carte',title:'Trouver l’étoile perdue',lm:LM,c:'#22305e',ok:'Observer',no:'Rien que du noir à cet endroit du ciel.'},
    miroirs:{t:'miroirs',title:'Le rayon de l’étoile',but:'le cristal',sy:'etoile'},
    melange:{t:'melange',title:'Préparer l’élixir'}
  },
  gen:(L,z)=>({cp:clues(z.plantes.p,PW,L,EVEIL)}),
  papers:{
    herbier:S=>['Herbier de l’alchimiste',S.p.L<1?`<p>« Mes plantes boivent toujours dans cet ordre : »</p><ol>${S.p.z.plantes.p.map(i=>`<li>${PL[i]}</li>`).join('')}</ol>`:`<p>« Mes plantes sont susceptibles. Chacune boit à son tour : »</p><ul>${S.p.cp.map(t=>`<li>${t}</li>`).join('')}</ul>`],
    carnetc:S=>['Carnet du ciel',`<p>« L’étoile perdue se trouve ${X.PZ.carte.clue(S.p.z.carte,{lm:LM})}. »</p>`],
    recette:()=>['L’élixir d’ouverture','<p>« Dans un chaudron bien chaud, verser de la rosée et de la poussière d’étoile. Puis mélanger les couleurs jusqu’à n’en garder qu’une : celle de l’élixir. »</p><p>« Sur la roue, deux couleurs séparées par une seule donnent celle du milieu. Deux couleurs opposées s’effacent. »</p>']
  },
  goals:[
    {k:'t_croquettes',r:'bou'},
    {k:'nourri',r:'bou',h:'chat',if:f=>f.t_croquettes,run:S=>lose(S,'croquettes'),m:'« Tout de même ! » Le chat saute au mur et découvre une clé.',n:'bois',s:['Le chat est couché sur quelque chose, et il a faim.','Touchez les friandises, puis le chat.']},
    {k:'t_cle',r:'bou',if:f=>f.nourri},
    {k:'lab',r:'bou',h:'d-lab',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'L’atelier s’ouvre. Ça sent le soufre et la cannelle.',n:'porte',s:['La clé du chat ouvre l’atelier.','Touchez la clé, puis la porte de droite.']},
    {k:'t_arrosoir',r:'lab',if:f=>f.lab},
    {k:'ser',r:'lab',h:'d-ser',if:f=>f.lab,m:'Une bouffée d’air tiède et humide.',n:'porte',s:['Une porte de l’atelier n’est pas fermée.','Touchez la porte de droite.']},
    {k:'arrose',r:'ser',h:'plantes',if:f=>f.ser&&f.t_arrosoir,run:S=>lose(S,'arrosoir'),m:'Les plantes frémissent : elles veulent boire, mais chacune à son tour.',n:'eau',s:['Les plantes de la serre ont soif.','Touchez l’arrosoir, puis les plantes.']},
    {k:'plantes',r:'ser',h:'plantes',if:f=>f.arrose,m:'Les lianes s’écartent, et une fiole se remplit de rosée.',n:'carillon',s:S=>['Les plantes ont un ordre pour boire. L’herbier de l’atelier en parle.',...(S.p.L<1?[]:['Cherchez d’abord qui boit en premier et en dernier.'])]},
    {k:'t_rosee',r:'ser',if:f=>f.plantes},
    {k:'bib',r:'ser',h:'d-bib',if:f=>f.plantes,m:'Des livres, du sol au plafond.',n:'porte',s:['Les lianes ont libéré une porte.','Touchez la porte de droite de la serre.']},
    {k:'livres',r:'bib',h:'livres',if:f=>f.bib,m:'Les grimoires sont dans l’ordre. Un panneau pivote, et la porte de la tour claque.',n:'bois',s:['Des grimoires numérotés sont en désordre. Rangez-les sur la première planche.']},
    {k:'t_sel',r:'bib',if:f=>f.livres},
    {k:'tou',r:'bib',h:'d-tou',if:f=>f.livres,m:'Un escalier en colimaçon, puis le ciel.',n:'porte',s:['Le rangement a débloqué une porte.','Touchez la porte de droite de la bibliothèque.']},
    {k:'carte',r:'tou',h:'lunette',if:f=>f.tou,m:'L’étoile perdue est là ! Son rayon tombe sur les miroirs.',n:'carillon',s:['La lunette cherche une étoile perdue. Un carnet bleu, dans la bibliothèque, dit où elle est.']},
    {k:'miroirs',r:'tou',h:'miroirs',if:f=>f.carte,m:'Le cristal s’illumine, et un peu de poussière d’étoile se dépose.',n:'carillon',s:['Le rayon de l’étoile entre dans le panneau de miroirs. Il doit atteindre le cristal.']},
    {k:'t_poussiere',r:'tou',if:f=>f.miroirs},
    {k:'feu',r:'lab',h:'chaudron',if:f=>f.t_sel,run:S=>{lose(S,'sel');X.look('recette')},m:'Le feu ronfle sous le chaudron. La recette apparaît en lettres de fumée.',n:'feu',s:['Le chaudron de l’atelier est froid.','Touchez le sel de feu, puis le chaudron.']},
    {k:'verse1',r:'lab',h:'chaudron',if:f=>f.feu&&f.t_rosee,run:S=>lose(S,'rosee'),m:'La rosée tinte en tombant dans le chaudron.',n:'eau',s:['Le chaudron est chaud : il manque les ingrédients de la recette.','Touchez la rosée, puis le chaudron.']},
    {k:'verse2',r:'lab',h:'chaudron',if:f=>f.feu&&f.t_poussiere,run:S=>lose(S,'poussiere'),m:'La poussière d’étoile fait pétiller le chaudron.',n:'eau',s:['Le chaudron est chaud : il manque les ingrédients de la recette.','Touchez la poussière d’étoile, puis le chaudron.']},
    {k:'melange',r:'lab',h:'chaudron',if:f=>f.verse1&&f.verse2,m:'Le mélange se met à briller : l’élixir est prêt !',n:'fin',d:1200,s:['Tout est dans le chaudron. Il reste à mélanger les couleurs dans le bon ordre.']},
    {k:'t_elixir',r:'lab',if:f=>f.melange},
    {k:'porte',r:'bou',h:'porte',if:f=>f.t_elixir,run:S=>lose(S,'elixir'),m:'Le sceau violet s’efface. « Bon débarras », dit le chat, avec tendresse.',n:'fin',d:1400,s:['L’élixir ouvre ce qui est scellé.','Retournez à la boutique, touchez l’élixir, puis la grande porte.']},
    {k:'sortie',r:'bou',h:'go-dehors',if:f=>f.porte,m:'Dehors, la rue a l’air tout à fait normale.',n:'carillon',d:1500,s:['La porte est ouverte : sortez !']}
  ],
  spots:{
    porte:{goal:'porte',use:'elixir',no:'Un sceau magique brille sur la porte. Elle ne s’ouvrira pas de force.'},'go-dehors':{goal:'sortie'},bocaux:'Des bocaux étiquetés « Ne pas ouvrir », « Surtout pas » et « Vraiment pas ».',comptoir:'Le comptoir. La caisse accepte l’or, l’argent et les souvenirs.',balai:'Un balai. Il a ronflé, ou c’est le chat ?',
    chat:(S,f,u)=>{if(f.nourri)return f.t_elixir?'« Alors, cet élixir, on l’essaie ? »':!f.lab?'« La clé, c’est pour l’atelier. »':!f.feu?'« Un chaudron froid ne sert à rien. »':'« Rosée, étoile, et un peu de méthode. »';if(u==='croquettes'){X.go('nourri');return}return u?'« Ça ne se mange pas. »':'« Je ne bouge pas de ce tapis. Pas l’estomac vide. »'},'d-lab':{goal:'lab',use:'cle',no:'L’atelier est fermé à clé.'},
    fioles:'Six fioles, de toutes les couleurs de la roue.',roue:{paper:'recette',say:'La recette et la roue des couleurs, notées dans votre carnet.'},herbier:{paper:'herbier',say:'Un herbier, recopié dans votre carnet.'},etabli:'L’établi est couvert de brûlures.',alambic:'L’alambic fait « blop ».','d-ser':{goal:'ser'},
    chaudron:(S,f,u)=>{if(f.melange)return'Le chaudron est vide et brillant.';if(!f.feu){if(u==='sel'){X.go('feu');return}return u?'Dans un chaudron froid ? Rien ne se passerait.':'Un grand chaudron, tout froid. Il lui faut du feu.'}if(u==='rosee'&&!f.verse1){X.go('verse1');return}if(u==='poussiere'&&!f.verse2){X.go('verse2');return}if(f.verse1&&f.verse2){X.open('melange','Touchez deux fioles pour les mélanger.');return}return u?'Ce n’est pas dans la recette.':'Il manque encore : '+[f.verse1?'':'la rosée',f.verse2?'':'la poussière d’étoile'].filter(Boolean).join(' et ')+'.'},
    plantes:(S,f,u)=>{if(f.plantes)return'Les plantes digèrent.';if(f.arrose){X.open('plantes','Arrosez les plantes, une par une, dans le bon ordre.');return}if(u==='arrosoir'){X.go('arrose');return}return u?'Les plantes font la grimace.':'Des plantes assoiffées. La mandragore vous tire la langue.'},bassin:'Un bassin d’eau claire et un nénuphar.',grenouille:'« Je suis un prince », dit la grenouille. Personne ne la croit.','d-bib':{goal:'bib',if:f=>f.plantes,no:'Des lianes retiennent la porte. Elles ont l’air de mauvaise humeur.'},
    rayons:'« Mille et une façons de rater une potion ». Très usé.',livres:{z:'livres',say:'Touchez une planche pour prendre son dernier livre, puis celle où le poser.',done:'Les grimoires sont rangés.'},carnetc:{paper:'carnetc',say:'Un carnet du ciel, recopié dans le vôtre.'},fauteuil:'Un fauteuil couvert de poils de chat.',bougies:'Des bougies qui ne fondent pas.','d-tou':{goal:'tou',if:f=>f.livres,no:'La porte de la tour est tenue par un mécanisme, relié aux étagères.'},
    lunette:{z:'carte',say:'Le carnet du ciel situe l’étoile perdue. Touchez une case.',done:'L’étoile perdue brille dans la lunette.'},miroirs:{z:'miroirs',if:f=>f.carte,no:'Un panneau de miroirs, dans le noir. Il lui faut un rayon de lumière.',say:'Retournez les miroirs pour guider le rayon.',done:'Le cristal brille.'},hibou:'Le hibou cligne d’un œil, puis de l’autre.'
  }
});
})();
