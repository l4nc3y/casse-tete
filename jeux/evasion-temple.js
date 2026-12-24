/* Évasion, lieu « Temple » : cinq tableaux dans un temple du Soleil. À charger après evasion.js et evasion-enigmes.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.dalles)return;
const {U,R,C,E,P,W,T,H,at,A,SY,hash,floor,door,loot,flame,bricks,give,lose,mix,ri,clues,row}=X;
X.grad({tpW:['#b3925f','#4a361e'],tpD:['#5f5a4a','#1a1812'],tpG:['#6f8a5c','#22301c'],tpM:['#7a5a86','#221a34'],tpS:['#d9b878','#7a5a30'],tpF:['#94784c','#2a1e10'],tpP:['#c9b48a','#7d6844'],jade:['#8ff0c0','#1f7a58'],ciel:['#8fd4ff','#ffe9b0'],argent:['#ffffff','#8b98a8']});

/* ---------- outils du lieu ---------- */
const wall=(k,o=.28)=>R(0,0,360,320,U(k))+bricks('#1c1206',o)+[0,1,2,3,4,5,6,7,8,9].map(i=>R((hash(i)*330).toFixed(0),(hash(i+40)*280).toFixed(0),(16+hash(i+9)*30).toFixed(0),20,'#fff',2,'opacity=".045"')).join('')+R(0,0,360,20,U('tpP'))+W('M0 20H360','#2a1c0c',3)+[0,1,2,3,4,5,6,7,8].map(i=>W(`M${8+i*42} 14V6H${26+i*42}V12H${16+i*42}`,'#5a4020',2.200)).join('')+floor('tpF');
const vine=(x,h)=>`<g pointer-events="none">${W(`M${x} 0Q${x+9} ${h*.35} ${x-3} ${h*.6}T${x+2} ${h}`,'#3f7a3a',3)}${[.2,.4,.6,.8,1].map((k,i)=>P(`M${x} ${(h*k).toFixed(0)}q${i&1?-13:13} -7 ${i&1?-17:17} 4q${i&1?6:-6} 7 ${i&1?17:-17} -4Z`,'#5fa04c')).join('')}</g>`;
const slab=o=>({f:'#4a361e',leaf:(y,w,h)=>R(0,y,w,h,U('tpP'),2)+R(5,y+7,w-10,h-14,'none',2,'stroke="#6a5230" stroke-width="2"')+at(w/2,y+h*.4,o||(C(0,0,13,'none','stroke="#6a5230" stroke-width="2.500"')+SY.soleil('#6a5230')))});
const brazier=(x,y)=>at(x,y,P('M-20 -34H20L13 -14H-13Z',U('cuivre'),'stroke="#3a1c0c" stroke-width="2"')+W('M-10 -14L-17 0M10 -14L17 0M0 -14V-2','#5a2e16',4))+flame(x,y-34,1.900)+flame(x-10,y-33,1.200)+flame(x+10,y-33,1.200);
/* visages des cinq gardiens */
const EYE='#ffe9a8',face=i=>[
  P('M-20 -16L-14 -26L-6 -20H6L14 -26L20 -16V10Q14 24 0 24T-20 10Z','#d9983c','stroke="#5a3410" stroke-width="2"')+C(-8,-5,3.400,EYE)+C(8,-5,3.400,EYE)+C(-8,-5,1.500,'#111')+C(8,-5,1.500,'#111')+[[-14,-14],[0,-15],[14,-14],[-15,4],[15,4]].map(([x,y])=>C(x,y,2.200,'#5a3410')).join('')+P('M-5 4H5L0 9Z','#5a3410')+W('M0 9V14M-8 15Q0 20 8 15','#5a3410',2),
  P('M0 -26Q20 -20 16 2Q14 20 0 24Q-14 20 -16 2Q-20 -20 0 -26Z','#5fae62','stroke="#1e4a24" stroke-width="2"')+E(-7,-8,3,4.500,EYE)+E(7,-8,3,4.500,EYE)+W('M-7 -11V-5M7 -11V-5','#111',1.600)+W('M-10 8Q0 14 10 8','#1e4a24',2.200)+W('M0 11V20M0 20L-4 25M0 20L4 25','#d3423a',2.200)+W('M-6 -20L0 -16L6 -20','#1e4a24',2),
  P('M-18 -14Q0 -34 18 -14L16 12Q0 26 -16 12Z','#5a7fb5','stroke="#1c2f50" stroke-width="2"')+C(-8,-7,5,'#fff')+C(8,-7,5,'#fff')+C(-8,-7,2,'#111')+C(8,-7,2,'#111')+P('M-7 1H7L0 17Z','#ffc23c','stroke="#7a4f12" stroke-width="1.500"')+W('M-10 -22L-14 -29M0 -25V-32M10 -22L14 -29','#8fb0e0',4),
  C(-19,-3,7,'#8a5a3a','stroke="#3a2010" stroke-width="2"')+C(19,-3,7,'#8a5a3a','stroke="#3a2010" stroke-width="2"')+P('M-17 -10Q-14 -26 0 -26T17 -10V8Q12 24 0 24T-17 8Z','#8a5a3a','stroke="#3a2010" stroke-width="2"')+E(0,8,12,11,'#e2b890')+C(-6,-7,3,EYE)+C(6,-7,3,EYE)+C(-6,-7,1.400,'#111')+C(6,-7,1.400,'#111')+W('M-6 11Q0 16 6 11','#3a2010',2)+C(-2.500,4,1.200,'#3a2010')+C(2.500,4,1.200,'#3a2010'),
  P('M-20 -4L-12 -22H12L20 -4L14 16H-14Z','#3f9a94','stroke="#12403c" stroke-width="2"')+W('M-8 -22L-10 -4L-14 16M8 -22L10 -4L14 16M-20 -4H20','#12403c',1.800)+E(0,16,9,8,'#a8d08a','stroke="#12403c" stroke-width="1.800"')+C(-3.500,14,1.600,'#111')+C(3.500,14,1.600,'#111')
][i];
const WHO=[['Le jaguar','le jaguar','du jaguar'],['Le serpent','le serpent','du serpent'],['L’aigle','l’aigle','de l’aigle'],['Le singe','le singe','du singe'],['La tortue','la tortue','de la tortue']];
const DR=['soleil','lune','feu','plante','oeil'],DW=[['Le soleil','le soleil','du soleil'],['La lune','la lune','de la lune'],['La flamme','la flamme','de la flamme'],['La feuille','la feuille','de la feuille'],['L’œil','l’œil','de l’œil']],DC=['#c8872e','#5a6fa8','#b8452e','#4a8a44','#8a5aa8'];
const TOUR={near:(a,b)=>`${a[0]} résonne juste avant ou juste après ${b[1]}.`,far:(a,b)=>`Entre ${a[1]} et ${b[1]}, il y a d’autres coups.`,left:(a,b)=>`${a[0]} résonne avant ${b[1]}.`,end:a=>`${a[0]} résonne en premier ou en dernier.`,mid:a=>`${a[0]} ne résonne ni en premier, ni en dernier.`,at:(a,k)=>`${a[0]} résonne en premier.`};
const drum=(i,s=1)=>at(0,0,P('M-24 -16H24L18 26H-18Z',U('wood'),'stroke="#2a1508" stroke-width="2"')+W('M-24 -14L-12 24L0 -14L12 24L24 -14','#e9cf9a',1.800)+E(0,-17,25,10,'#f0dfbc','stroke="#7a4a28" stroke-width="2.500"')+C(0,5,12,DC[i])+at(0,5,SY[DR[i]]('#fff6dc'),.95),s);
const SEAL=['soleil','lune','etoile','oeil','feu','plante'],SN=['le soleil','la lune','l’étoile','l’œil','la flamme','la feuille'],SR=['Je me lève sans jambes et me couche sans lit.','Je change de forme chaque nuit sans jamais changer de visage.','Je suis minuscule, mais on me voit depuis toute la terre, la nuit seulement.','Je m’ouvre le matin sans clé et je pleure sans être triste.','Je dévore tout, et un verre d’eau me tue.','Je nais verte, je meurs rousse, et je tombe sans me faire mal.'];
const TY=['soleil','lune','oeil','plante','feu'],TN=['le soleil','la lune','l’œil','la feuille','la flamme'];
const stat=(i,s=1)=>at(0,0,[P('M-11 18V-6Q-11 -20 0 -20T11 -6V18Z','#c9a45c','stroke="#5a3a14" stroke-width="2"'),P('M-13 18L0 -20L13 18Z','#a8b4a0','stroke="#3f4a38" stroke-width="2"'),R(-12,-16,24,34,'#b8705a',3,'stroke="#4a2016" stroke-width="2"'),P('M-13 18V2Q0 -30 13 2V18Z','#7a94b0','stroke="#28384a" stroke-width="2"'),P('M-10 18L-14 -8L0 -18L14 -8L10 18Z','#9a80b0','stroke="#3a2a4a" stroke-width="2"'),E(0,2,13,17,'#8aa85c','stroke="#34461c" stroke-width="2"')][i]+C(-4,-3,2,'#1c1206')+C(4,-3,2,'#1c1206')+W('M-4 6H4','#1c1206',2),s);
const disc=(k,s)=>C(0,0,16,U(k),'stroke="#5a3a14" stroke-width="1.500"')+C(0,0,11.500,'none','stroke="#0004" stroke-width="1.500"')+at(0,0,SY[s]('#5a3a14'),1.050);
const mask=()=>P('M-14 -14Q0 -22 14 -14V2Q12 17 0 19Q-12 17 -14 2Z',U('jade'),'stroke="#0d4430" stroke-width="1.800"')+P('M-9 -5Q-5 -9 -2 -5Q-5 -2 -9 -5ZM9 -5Q5 -9 2 -5Q5 -2 9 -5Z','#0d2b20')+W('M0 -4V4M-5 10H5','#0d4430',2);
const torch=lit=>W('M-7 16L3 -4','#7a4a28',6)+P('M-3 -2L6 2L9 -8L0 -11Z','#d8c39a')+(lit?at(5,-9,flame(0,0,.9)):'');
const glass=()=>C(0,-4,13,U('laiton'))+C(0,-4,10,'#dff4ff')+W('M-5 -8L2 -12','#fff',2)+R(-2.500,8,5,11,U('laiton'),2);

/* ---------- tableaux ---------- */
function salle(S){
  const f=S.st.f;let s=wall('tpW');
  s+=door(S,'dal',12,146,48,172,f.dal,'Couloir','#4a4636',slab())+door(S,'gar',300,146,48,172,f.gar,'Gardiens','#5f7a50',slab(`<g opacity=".55">${P('M-14 -14Q0 -22 14 -14V2Q12 17 0 19Q-12 17 -14 2Z','#2a1c0c')}</g>`));
  s+=H('fresque',112,30,136,56,R(114,32,132,52,'#d9c08e',2,'stroke="#5a4020" stroke-width="3"')+W('M124 66Q140 42 156 60T190 58T222 56Q234 50 230 42','#a8452e',6)+C(230,41,5.500,'#a8452e')+C(232,40,1.400,'#fff')+(S.p.L<2?S.p.z.dalles.s:S.p.z.dalles.s.slice().reverse()).map((t,i)=>at(136+i*27,72,SY[TY[t]]('#3f5a6b'),.6)).join(''));
  /* grande porte du sanctuaire */
  s+=P('M108 318V132H252V318Z',U('tpP'),'stroke="#2a1c0c" stroke-width="3"')+door(S,'som',138,150,84,168,f.som,'','#ffe9b0',slab());
  s+=[['enc-s',129,'soleil','jaune'],['enc-l',231,'lune','argent']].map(([h,x,k])=>{const on=k==='soleil'?f.sol:f.lun;return H(h,x-20,98,40,42,C(x,120,18,'#3a2814','stroke="#8a6a3c" stroke-width="2.500"')+(on?at(x,120,`<g ${A(k==='soleil'?'sol':'lun','esc-pose')}>${disc(k==='soleil'?'laiton':'argent',k)}</g>`):at(x,120,SY[k]('#8a6a3c'))),20)}).join('');
  s+=H('brasero',68,226,40,92,brazier(88,316))+(f.t_torche?W('M80 172H96','#5a4020',4):R(80,170,16,6,'#5a4020',2))+loot(S,'torche',88,160);
  /* niche et balance */
  s+=R(256,122,38,50,'#1c1206',4,'stroke="#8a6a3c" stroke-width="3"')+at(256,0,`<g ${A('balance','esc-leaf',`transform:scaleX(${f.balance?.12:1})`)}>${R(0,122,38,50,U('tpP'),3)}${at(19,147,SY.lune('#6a5230'))}</g>`)+loot(S,'lune',275,148,.9);
  s+=H('balance',252,196,44,122,R(254,262,40,56,U('tpP'),3,'stroke="#5a4020" stroke-width="2"')+W('M274 262V212M258 218L290 212','#d9a441',3.500)+C(274,211,4,U('laiton'))+W('M258 218L252 240M258 218L264 240M290 212L284 236M290 212L296 236','#d9a441',1.200)+P('M250 240H266L262 246H254ZM282 236H298L294 242H286Z',U('laiton')));
  return s+vine(30,92)+vine(330,110);
}
function dal(S){
  const f=S.st.f;let s=wall('tpD',.4)+P('M112 318V96Q180 50 248 96V318Z','#0c0b08')+C(180,190,86,U('glow'),`opacity="${f.dalles?1:.55}"`);
  s+=door(S,'salle',300,146,48,172,1,'Offrandes','#b3925f',slab());
  /* socle et masque, au fond */
  s+=R(160,226,40,40,U('tpP'),2,'stroke="#3a2814" stroke-width="2"')+R(154,220,52,8,U('tpP'),2);
  if(!f.dalles)s+=H('masque',154,176,52,50,at(180,200,`<g class="esc-twin">${mask()}</g>`));
  /* dalles en perspective */
  let g=P('M112 266H248L322 412H38Z','#2a1c10');for(let r=0;r<4;r++)for(let k=0;k<5;k++){const y=q=>266+[0,24,56,96,146][q],X0=(q,c)=>{const t=(y(q)-266)/146;return(112-74*t)+c*(136+148*t)/5};
    const p=[[r,k],[r,k+1],[r+1,k+1],[r+1,k]].map(([q,c])=>`${(X0(q,c)+(c===k?1.5:-1.5)).toFixed(1)} ${(y(q)+(q===r?1.5:-1.5)).toFixed(1)}`).join('L');g+=P(`M${p}Z`,f.dalles?'#d9b45c':['#a88a58','#957a4c','#b3966a'][hash(r*5+k)*3|0])+at(((X0(r,k)+X0(r,k+1)+X0(r+1,k)+X0(r+1,k+1))/4).toFixed(1),((y(r)+y(r+1))/2).toFixed(1),SY[TY[hash(r*9+k*2)*5|0]]('#4a3418'),(.62+r*.2).toFixed(2))}
  s+=H('dalles',60,262,240,150,g);
  s+=H('relief',14,92,84,128,R(16,94,80,124,U('tpP'),3,'stroke="#2a2214" stroke-width="3"')+W('M24 198H88','#5a4a2c',3)+[36,58,78].map((x,i)=>P(`M${x-9} 176H${x+9}L${x+6} 196H${x-6}Z`,'#8a744a')+E(x,176,10,4,'#e0cda0')).join('')+C(56,122,9,'#8a744a')+W('M56 132V156M56 138L38 164M56 138L74 164','#8a744a',7));
  s+=H('torchere',262,112,34,60,W('M280 168V136','#5a4020',6)+flame(280,134,1.300));
  return s+loot(S,'masque',180,200,1)+vine(118,80);
}
function gar(S){
  const f=S.st.f,o=f.idoles?S.p.z.idoles.p:S.v.q.idoles.o,n=o.length,k=S.p.z.tambours.p.length;let s=wall('tpG',.32);
  s+=door(S,'salle',12,146,48,172,1,'Offrandes','#b3925f',slab())+door(S,'mir',300,146,48,172,f.mir,'Miroirs','#7a5a86',slab(C(0,0,12,'none','stroke="#6a5230" stroke-width="2.500"')+W('M-6 5L5 -6','#6a5230',2.500)));
  s+=H('idoles',68,72,224,96,R(70,142,220,14,U('tpP'),2,'stroke="#2a3018" stroke-width="2"')+o.map((w,i)=>at((180+(i-(n-1)/2)*(n>4?43:52)).toFixed(0),114,`<g ${A('idoles','esc-salut')}>${face(w)}</g>`,.92)).join('')+(f.idoles?C(180,112,110,U('glow'),'opacity=".5"'):''));
  s+=R(238,178,50,48,'#0f140a',4,'stroke="#8a9a6c" stroke-width="3"')+at(238,0,`<g ${A('idoles','esc-leaf',`transform:scaleX(${f.idoles?.12:1})`)}>${R(0,178,50,48,U('tpP'),3)}${at(25,202,SY.oeil('#5a6a3c'),1.200)}</g>`)+loot(S,'miroir',263,204,.95);
  s+=H('tambours',66,232,166,86,S.p.z.tambours.p.map((_,i)=>at((149+(i-(k-1)/2)*(k>4?33:38)).toFixed(0),i&1?300:276,drum(i,.68))).join(''));
  s+=H('mousse',240,250,54,68,P('M242 318Q240 286 252 280Q256 262 270 268Q288 262 288 286Q296 296 292 318Z','#6a6a58','stroke="#2a2a20" stroke-width="2"')+P('M250 282Q262 272 270 270Q284 268 286 284Q270 280 262 288Q256 282 250 282Z','#5fa04c'));
  return s+vine(48,130)+vine(296,70);
}
function mir(S){
  const f=S.st.f,on=f.miroirs;let s=wall('tpM',.34);
  s+=door(S,'gar',12,146,48,172,1,'Gardiens','#5f7a50',slab());
  s+=P('M250 20H296L262 318H150Z','#ffe9a8',`opacity="${on?.24:.1}"`)+R(248,14,50,10,'#ffe9a8',3);
  s+=H('grille',84,92,170,170,R(86,94,166,166,'#241a30',6,'stroke="#d9a441" stroke-width="4"')+[0,1,2,3,4].map(r=>[0,1,2,3,4].map(c=>R(94+c*30.500,102+r*30.500,28,28,(r+c)&1?'#4a3a5a':'#3d304c',2)).join('')).join('')+[[1,0,45],[3,1,-45],[1,3,-45],[3,3,45],[2,2,45]].map(([c,r,a],i)=>i===4&&!f.pose?C(94+c*30.500+14,102+r*30.500+14,8,'none','stroke="#d9a441" stroke-width="2" stroke-dasharray="3 3"'):`<g transform="translate(${94+c*30.500+14} ${102+r*30.500+14}) rotate(${a})">${R(-13,-3,26,6,U('steel'),2)}</g>`).join('')+(on?W('M88 116H138.500V208H200V147H250','#fff3c0',3)+C(250,147,8,'#ffd36b'):W('M88 116H128','#fff3c0',3)));
  s+=H('statue',276,112,66,206,R(282,286,56,32,U('tpP'),2,'stroke="#2a1c30" stroke-width="2"')+P('M288 286Q284 214 296 196H324Q336 214 332 286Z','#8f7a9a','stroke="#3a2a44" stroke-width="2"')+at(310,166,C(0,0,30,on?U('laiton'):'#8f7a9a','stroke="#3a2a44" stroke-width="2"')+at(0,0,SY.soleil(on?'#7a4a10':'#5a4668'),2.600))+P('M294 236H326L320 252H300Z','#3a2a44')+W('M290 220Q296 236 304 238M330 220Q324 236 316 238','#8f7a9a',8)+(on?C(310,166,54,U('glow')):''));
  s+=H('coffrets',86,276,150,42,[0,1,2].map(i=>R(90+i*50,284,42,34,['#7a4a5a','#5a4a7a','#4a5a7a'][i],3,'stroke="#1c1426" stroke-width="2"')+R(88+i*50,278,46,9,U('laiton'),2)).join(''));
  return s+loot(S,'soleil',310,236,1.050);
}
function som(S){
  const f=S.st.f,op=f.sceau;let s=wall('tpS',.2)+R(0,60,360,8,U('laiton'))+C(180,150,180,U('glow'),'opacity=".6"');
  s+=door(S,'salle',12,146,48,172,1,'Offrandes','#b3925f',slab());
  s+=H('calendrier',72,84,100,104,C(122,136,48,U('tpP'),'stroke="#5a4020" stroke-width="3"')+C(122,136,35,'none','stroke="#7a5a30" stroke-width="2"')+C(122,136,17,U('laiton'),'stroke="#7a5a30" stroke-width="2"')+at(122,136,SY.soleil('#7a4a10'),1.200)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return at((122+26*Math.cos(a)).toFixed(1),(136+26*Math.sin(a)).toFixed(1),SY[SEAL[i%6]]('#6a4c24'),.55)+W(`M${(122+38*Math.cos(a)).toFixed(1)} ${(136+38*Math.sin(a)).toFixed(1)}L${(122+45*Math.cos(a)).toFixed(1)} ${(136+45*Math.sin(a)).toFixed(1)}`,'#7a5a30',2.500)}).join(''));
  /* dalle de sortie */
  s+=H(op?'go-dehors':'sceau',190,96,120,222,P('M192 318V148Q192 98 250 98T308 148V318Z',U('tpP'),'stroke="#4a361e" stroke-width="3"')+P('M206 318V152Q206 114 250 114T294 152V318Z',op?U('ciel'):'#1c1206')+(op?C(268,150,13,'#fffbe0')+P('M206 318V254Q228 232 250 250T294 240V318Z','#4f9a4a')+P('M206 318V280Q236 262 294 284V318Z','#2f7a3a'):'')
    +at(206,0,`<g ${A('sceau','esc-leaf2',`transform:scaleX(${op?.1:1})`)}>${P('M0 318V152Q0 114 44 114T88 152V318Z',U('tpS'),'stroke="#5a4020" stroke-width="2"')}${C(44,196,29,U('laiton'),'stroke="#5a3a14" stroke-width="2"')}${S.p.z.sceau.a.map((_,i,l)=>{const a=i*2*Math.PI/l.length-Math.PI/2;return C((44+17*Math.cos(a)).toFixed(1),(196+17*Math.sin(a)).toFixed(1),5,'#5a3a14')}).join('')}${W('M14 250H74M14 262H74M14 274H74','#8a6a3c',2.500)}</g>`));
  s+=H('autel',76,226,100,92,R(80,262,92,56,U('tpP'),2,'stroke="#5a4020" stroke-width="2"')+R(74,254,104,10,U('tpP'),2)+[96,126,156].map((x,i)=>R(x-6,236,12,18,['#d3423a','#e8b93c','#4a8a44'][i],2)+flame(x,236,.6)).join('')+at(126,290,SY.oeil('#7a5a30'),1.900));
  s+=H('gardien',314,190,40,128,R(318,286,32,32,U('tpP'),2)+at(334,250,face(0),.95));
  return s+vine(182,84)+vine(326,140);
}

/* ---------- le lieu ---------- */
X.add('temple',{
  n:'Temple',d:'Un temple du Soleil oublié dans la jungle : dalles piégées, gardiens de pierre et jeux de lumière. Cinq salles.',
  start:'La dalle d’entrée vient de retomber derrière vous. Seul un brasero éclaire la salle.',out:'Enfin le jour !',win:'Vous êtes au grand jour !',
  rooms:[['salle','Salle des offrandes','dans la salle des offrandes','La salle des offrandes. Au centre, une porte à deux empreintes rondes.',salle],['dal','Couloir des dalles','dans le couloir des dalles','Le couloir. Au bout, un masque de jade luit.',dal],['gar','Salle des gardiens','dans la salle des gardiens','Les gardiens de pierre vous suivent des yeux.',gar],['mir','Chambre des miroirs','dans la chambre des miroirs','Un rayon de soleil tombe du plafond.',mir],['som','Sanctuaire','au sanctuaire','Le sanctuaire. On sent l’air du dehors.',som]],
  floors:[['Sommet',['som']],['Salles hautes',['gar','mir']],['Salles basses',['salle','dal']]],
  items:{torche:['Torche éteinte',torch(0)],feu:['Torche allumée',torch(1)],masque:['Masque de jade',mask()],miroir:['Miroir poli',glass()],soleil:['Disque du soleil',disc('laiton','soleil')],lune:['Disque de la lune',disc('argent','lune')]},
  enig:{
    balance:{t:'balance',title:'La balance des offrandes',tok:i=>stat(i)},
    dalles:{t:'dalles',title:'Traverser jusqu’en haut',sy:TY,nm:TN},
    idoles:{t:'logique',title:'La place des gardiens',who:WHO,tok:i=>face(i)},
    tambours:{t:'ordre',title:'Les tambours sacrés',n:L=>[4,5,4,5][L],nm:i=>DW[i][1],btn:i=>drum(i),no:'Un silence gêné : ce n’est pas le bon rythme.'},
    miroirs:{t:'miroirs',title:'Le chemin du soleil'},
    sceau:{t:'code',title:'Le sceau du sanctuaire',k:6,sym:i=>SY[SEAL[i]]('#5a3410'),say:i=>SN[i],make:L=>({a:Array.from({length:[3,4,4,5][L]},()=>ri(6))}),no:'Le sceau reste de pierre.'}
  },
  gen:(L,z)=>({ct:L<2?[]:clues(z.tambours.p,DW,L,TOUR)}),
  papers:{
    fresque:S=>{const s=S.p.z.dalles.s.map(i=>TY[i]);return['Fresque du serpent',`<p>« Pose le pied où le serpent a posé son ventre, et recommence jusqu’au bout. »</p>${row(S.p.L<2?s:s.slice().reverse())}${S.p.L<2?'<p>On lit la fresque de gauche à droite.</p>':'<p>La tête du serpent est à droite, et <b>un serpent avance la tête la première</b>.</p>'}`]},
    relief:S=>['Relief des musiciens',S.p.L<2?`<p>Les musiciens frappent les tambours de gauche à droite :</p>${row(S.p.z.tambours.p.map(i=>DR[i]))}`:`<p>Le relief est usé. Une inscription aide encore, chaque tambour ne servant qu’une fois :</p><ul>${S.p.ct.map(t=>`<li>${t}</li>`).join('')}</ul>`],
    calendrier:S=>{const a=S.p.z.sceau.a,l=S.p.L>1?a.slice().reverse():a;return['Pierre du calendrier',S.p.L<1?`<p>Le sceau s’ouvre à qui sait regarder :</p>${row(a.map(i=>SEAL[i]))}`:`<p>Le sceau s’ouvre à qui sait répondre :</p><ol>${l.map(i=>`<li>${SR[i]}</li>`).join('')}</ol>${S.p.L>1?'<p>« Le scribe a commencé <b>par la fin</b>. »</p>':''}`]}
  },
  goals:[
    {k:'t_torche',r:'salle'},
    {k:'allume',r:'salle',h:'brasero',if:f=>f.t_torche,run:S=>{lose(S,'torche');give(S,'feu')},m:'La torche prend feu d’un coup.',n:'feu',s:['Une torche éteinte et un brasero : cela devrait se parler.','Touchez la torche, puis le brasero.']},
    {k:'dal',r:'salle',h:'d-dal',if:f=>f.allume,run:S=>lose(S,'feu'),m:'Vous accrochez la torche à l’entrée du couloir : le passage est éclairé.',n:'feu',s:['Un passage est trop sombre pour y entrer les mains vides.','Touchez la torche allumée, puis l’entrée de gauche.']},
    {k:'balance',r:'salle',h:'balance',m:'Les plateaux s’équilibrent, et une niche s’ouvre au-dessus.',n:'bois',s:['La balance de la salle des offrandes réclame l’équilibre.']},
    {k:'t_lune',r:'salle',if:f=>f.balance},
    {k:'dalles',r:'dal',h:'dalles',if:f=>f.dal,m:'Vous voilà de l’autre côté, et les dalles se bloquent. Le masque est à vous.',n:'carillon',s:S=>['Seules certaines dalles portent votre poids. La fresque de la salle des offrandes montre une suite de symboles.',...(S.p.L<2?[]:['Le serpent avance la tête la première : lisez la fresque en partant de sa tête, à droite.'])]},
    {k:'t_masque',r:'dal',if:f=>f.dalles},
    {k:'gar',r:'salle',h:'d-gar',if:f=>f.t_masque,run:S=>lose(S,'masque'),m:'Le masque s’encastre dans la porte, qui s’efface.',n:'porte',s:['Une porte porte l’empreinte d’un visage.','Touchez le masque de jade, puis la porte de droite de la salle des offrandes.']},
    {k:'idoles',r:'gar',h:'idoles',if:f=>f.gar,m:'Les yeux des gardiens s’allument, et une niche s’ouvre.',n:'carillon',s:['Les gardiens ne sont pas à leur place. Les phrases gravées disent où va chacun.']},
    {k:'t_miroir',r:'gar',if:f=>f.idoles},
    {k:'tambours',r:'gar',h:'tambours',if:f=>f.gar,m:'Le rythme résonne dans toute la montagne : quelque chose se débloque à droite.',n:'fin',s:S=>['Les tambours se frappent dans un ordre précis. Des musiciens sont sculptés dans le couloir des dalles.',...(S.p.L<2?[]:['Notez les phrases du relief et cherchez d’abord qui commence et qui finit.'])]},
    {k:'mir',r:'gar',h:'d-mir',if:f=>f.tambours,m:'La porte bascule sans un bruit.',n:'porte',s:['Les tambours ont débloqué une porte.','Poussez la porte de droite de la salle des gardiens.']},
    {k:'pose',r:'mir',h:'grille',if:f=>f.mir&&f.t_miroir,run:S=>lose(S,'miroir'),m:'Le miroir se fixe au centre : le jeu de lumière est complet.',n:'clef',s:['Il manque un miroir dans la chambre des miroirs.','Touchez le miroir poli, puis le grand panneau.']},
    {k:'miroirs',r:'mir',h:'grille',if:f=>f.pose,m:'La statue s’illumine et ouvre les mains.',n:'carillon',d:1200,s:['Le rayon doit atteindre le soleil, au bord du panneau.']},
    {k:'t_soleil',r:'mir',if:f=>f.miroirs},
    {k:'sol',r:'salle',h:'enc-s',if:f=>f.t_soleil,run:S=>lose(S,'soleil'),m:'Le disque du soleil est en place.',n:'clef',s:['La grande porte de la salle des offrandes a deux empreintes rondes.','Touchez le disque du soleil, puis l’empreinte de gauche.']},
    {k:'lun',r:'salle',h:'enc-l',if:f=>f.t_lune,run:S=>lose(S,'lune'),m:'Le disque de la lune est en place.',n:'clef',s:['La grande porte de la salle des offrandes a deux empreintes rondes.','Touchez le disque de la lune, puis l’empreinte de droite.']},
    {k:'som',r:'salle',h:'d-som',if:f=>f.sol&&f.lun,m:'Soleil et lune réunis : la grande porte s’ouvre.',n:'fin',d:1300,s:['Les deux disques sont en place.','Poussez la grande porte, au centre.']},
    {k:'sceau',r:'som',h:'sceau',if:f=>f.som,m:'Le sceau tourne, la dalle pivote : la jungle, le ciel !',n:'fin',d:1500,s:S=>['Le sceau attend des symboles. La pierre du calendrier, à côté, en parle.',...(S.p.L<1?[]:S.p.L<2?['Chaque phrase est une devinette dont la réponse est un symbole.']:['Chaque phrase est une devinette, et la liste se lit de bas en haut.'])]},
    {k:'sortie',r:'som',h:'go-dehors',if:f=>f.sceau,m:'L’air chaud, les oiseaux, la lumière.',n:'carillon',d:1500,s:['Le passage est ouvert : sortez !']}
  ],
  spots:{
    fresque:{paper:'fresque',say:'Une fresque, recopiée dans votre carnet.'},
    brasero:(S,f,u)=>{if(u==='torche'){X.go('allume');return}return u?'Mieux vaut ne pas brûler cela.':'Le brasero brûle encore. Quelqu’un l’entretient ?'},
    'd-dal':{goal:'dal',use:'feu',no:'Un couloir complètement noir. Il faudrait de la lumière.'},'d-gar':{goal:'gar',use:'masque',no:'Une porte de pierre, avec une empreinte en forme de visage.'},
    'd-som':{goal:'som',if:f=>f.sol&&f.lun,no:'La grande porte. Deux empreintes rondes, un soleil et une lune, l’encadrent.'},'enc-s':{goal:'sol',use:'soleil',no:'Une empreinte ronde, gravée d’un soleil.',done:'Le soleil brille.'},'enc-l':{goal:'lun',use:'lune',no:'Une empreinte ronde, gravée d’une lune.',done:'La lune luit.'},
    balance:{z:'balance',say:'Répartissez toutes les statuettes sur les deux plateaux.',done:'La balance est en équilibre.'},
    masque:'Trop loin. Il faut traverser les dalles.',dalles:{z:'dalles',say:'Partez du bas. Une mauvaise dalle, et vous revenez au bord.',done:'Les dalles ne bougent plus.'},relief:{paper:'relief',say:'Un relief, recopié dans votre carnet.'},torchere:'Votre torche éclaire le couloir.',
    idoles:{z:'idoles',say:'Échangez les gardiens jusqu’à respecter toutes les phrases.',done:'Les gardiens sont à leur place.'},tambours:{z:'tambours',say:'Frappez chaque tambour une fois, dans le bon ordre.',done:'Les tambours vibrent encore.'},mousse:'Un rocher moussu. Il ne cache qu’un lézard.','d-mir':{goal:'mir',if:f=>f.tambours,no:'Une porte sans poignée, qui tremble un peu quand on frappe dessus.'},
    grille:(S,f,u)=>{if(f.miroirs)return'Le rayon atteint le soleil.';if(f.pose){X.open('miroirs','Retournez les miroirs pour guider le rayon jusqu’au soleil.');return}if(u==='miroir'){X.go('pose');return}return u?'Cela ne reflète rien.':'Un panneau de miroirs. Celui du centre manque.'},
    statue:(S,f)=>f.miroirs?'La statue du soleil sourit presque.':'La statue du soleil garde les mains fermées.',coffrets:'Trois coffrets vides. D’autres sont passés avant vous.',
    calendrier:{paper:'calendrier',say:'Des signes gravés, recopiés dans votre carnet.'},sceau:{z:'sceau',say:'Des anneaux de symboles à aligner.'},autel:'Des bougies fraîches. Quelqu’un vient encore ici.',gardien:'Le jaguar veille sur la sortie.','go-dehors':{goal:'sortie'}
  }
});
})();
