/* Évasion, lieu « Pyramide » : cinq salles d'un tombeau égyptien. À charger après evasion.js, evasion-enigmes.js et evasion-enigmes2.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.laby)return;
const {U,R,C,E,P,W,T,H,at,A,SY,hash,floor,door,loot,flame,give,lose,mix,ri,clues,row}=X;
X.grad({pyA:['#d9b06a','#6a4a24'],pyL:['#a07a48','#3a2612'],pyP:['#c98f5a','#54301a'],pyB:['#3f5f7a','#14202e'],pyT:['#e0b84a','#7a5216'],pyF:['#b08a54','#3a2814'],pyS:['#ecd29a','#a07c48'],lapis:['#4a7fd0','#1c3a78'],or:['#fff0a8','#c8871c'],nil:['#3fa0b0','#164a5c'],cieP:['#8fd0ff','#ffe6b0']});

/* ---------- outils du lieu ---------- */
/* petits hiéroglyphes de décor */
const GLY=[x=>C(0,0,4,x),x=>W('M-5 0Q-2.500 -5 0 0T5 0',x,2),x=>P('M-5 4H5L3 -4H-3Z',x),x=>W('M0 5V-2M-4 -2H4M0 -2Q-4 -8 0 -8T0 -2',x,1.800),x=>E(0,0,6,3,'none',`stroke="${x}" stroke-width="1.600"`)+C(0,0,1.800,x),x=>P('M-5 5Q-4 -5 3 -6L6 -3L2 -2L3 5Z',x),x=>W('M-4 -5V5M0 -5V5M4 -5V5',x,1.800)];
const frise=(y,c)=>R(0,y,360,20,U('pyS'),0,'opacity=".75"')+W(`M0 ${y}H360M0 ${y+20}H360`,c,2)+Array.from({length:20},(_,i)=>at(10+i*18,y+10,GLY[hash(i*7+y)*7|0](c),.95)).join('');
const wall=(k,c='#5a3a18')=>R(0,0,360,320,U(k))+[0,1,2,3,4,5].map(r=>W(`M0 ${40+r*46}H360`,c,1.400,'opacity=".35"')+[0,1,2,3,4].map(i=>W(`M${i*82+(r&1?41:0)} ${40+r*46}v46`,c,1.400,'opacity=".35"')).join('')).join('')+frise(10,c)+R(0,300,360,18,'#000',0,'opacity=".15"')+floor('pyF');
const STONE=g=>({f:'#5a3a18',leaf:(y,w,h)=>R(0,y,w,h,U('pyS'),1)+R(5,y+7,w-10,h-14,'none',1,'stroke="#8a6434" stroke-width="2"')+P(`M${w/2} ${y+16}l14 10q-14 -4 -28 0Z`,'#c8452e')+C(w/2,y+18,5,U('or'))+at(w/2,y+h*.45,g||GLY[4]('#5a3a18'),g?1:1.900)});
const torche=(x,y)=>at(x,y,W('M0 26L0 4','#5a3414',6)+P('M-8 6H8L5 14H-5Z',U('or')))+flame(x,y+4,1.300);
const ankh=(c=U('or'))=>`<path d="M0 -2Q-10 -10 -6 -15T6 -15T0 -2Z" fill="none" stroke="${c}" stroke-width="5"/>`+R(-12,-3,24,6,c,2)+R(-3,-3,6,20,c,2);
const scarab=()=>E(0,2,12,14,U('lapis'),'stroke="#0f2450" stroke-width="1.500"')+P('M-8 -9Q0 -18 8 -9Z','#1c3a78')+W('M0 -8V16M-12 -2H12','#0f2450',1.600)+W('M-12 -4L-18 -10M-13 3H-19M-11 9L-17 14M12 -4L18 -10M13 3H19M11 9L17 14',U('or'),2.400);
const horus=()=>P('M-16 -2Q0 -16 16 -2Q0 9 -16 -2Z','#fff','stroke="#1c3a78" stroke-width="2.500"')+C(0,-3,5.500,U('lapis'))+C(0,-3,2.200,'#0a0f1a')+W('M-16 -9Q0 -20 16 -9M-2 5V15M4 4Q8 14 15 11','#1c3a78',3);
const brush=()=>W('M-12 -14L2 4','#8a5a34',5)+R(-3,1,12,6,U('steel'),1.500,'transform="rotate(52 3 4)"')+P('M4 9L10 4Q17 10 15 17Q8 17 4 9Z','#e0c98a','stroke="#8a6434" stroke-width="1"');
/* vases canopes : têtes des quatre gardiens */
const VN=['le faucon','le chacal','le babouin','l’homme'],VW=[['Le faucon','le faucon','du faucon'],['Le chacal','le chacal','du chacal'],['Le babouin','le babouin','du babouin'],['L’homme','l’homme','de l’homme']],VC=['#4a7fd0','#3a3a44','#a8683c','#d99a5c'];
const vase=i=>P('M-17 -2Q-22 26 -12 38H12Q22 26 17 -2Z','#f0e2c0','stroke="#5a3a18" stroke-width="2"')+R(-8,8,16,20,'none',2,'stroke="#8a6434" stroke-width="1.500"')+at(0,18,GLY[i+1]('#8a6434'),1)+[
  P('M-13 -2Q-15 -26 0 -28T13 -2Z',VC[0],'stroke="#1c2f50" stroke-width="1.800"')+P('M-3 -12H3L0 -3Z','#ffc23c')+C(-6,-15,3,'#fff')+C(6,-15,3,'#fff')+C(-6,-15,1.300,'#111')+C(6,-15,1.300,'#111'),
  P('M-12 -2Q-13 -18 -8 -20L-9 -36L-3 -22H3L9 -36L8 -20Q13 -18 12 -2Z',VC[1],'stroke="#111" stroke-width="1.800"')+P('M-4 -8H4L0 -1Z','#1a1a20')+C(-5,-14,2.200,'#ffd36b')+C(5,-14,2.200,'#ffd36b'),
  P('M-15 -2Q-18 -28 0 -28T15 -2Z',VC[2],'stroke="#4a2810" stroke-width="1.800"')+E(0,-9,8,8,'#e8b89a')+C(-5,-18,2.200,'#111')+C(5,-18,2.200,'#111')+C(-2,-10,1.200,'#4a2810')+C(2,-10,1.200,'#4a2810')+W('M-4 -5Q0 -3 4 -5','#4a2810',1.600),
  P('M-16 -2L-13 -24Q0 -34 13 -24L16 -2Z',U('lapis'),'stroke="#0f2450" stroke-width="1.800"')+E(0,-13,9,11,VC[3])+C(-4,-15,1.600,'#111')+C(4,-15,1.600,'#111')+W('M-3 -7Q0 -5 3 -7','#7a3a1c',1.600)+W('M-13 -20L-9 -6M13 -20L9 -6',U('or'),2)][i];
const RANG={near:(a,b)=>`${a[0]} passe juste avant ou juste après ${b[1]}.`,far:(a,b)=>`${a[0]} et ${b[1]} ne se suivent pas.`,left:(a,b)=>`${a[0]} passe avant ${b[1]}.`,end:a=>`${a[0]} ouvre ou ferme la marche.`,mid:a=>`${a[0]} n’ouvre ni ne ferme la marche.`,at:a=>`${a[0]} ouvre la marche.`};
const TY=['oeil','soleil','plante','lune','clef'],TN=['l’œil','le soleil','la feuille','la lune','la clé'];
const CS=['soleil','lune','oeil','plante','clef','etoile'],CN=['le soleil','la lune','l’œil','la feuille','la clé','l’étoile'],CR=['Il traverse le ciel chaque jour, et le royaume des morts chaque nuit.','Elle grossit, puis maigrit, et recommence toujours.','Il voit tout et ne dit jamais rien.','Elle verdit au bord du Nil et craint l’automne.','Elle tourne sans danser et ouvre sans frapper.','Elle guide la nuit ceux qui traversent le désert.'],RK=['premier','deuxième','troisième','quatrième','cinquième'];
const MCOL=[['#ecd6a4','sable'],['#2f74b8','bleu'],['#c8452e','rouge'],['#3a9a68','vert']];

/* ---------- salles ---------- */
function ant(S){
  const f=S.st.f,d=S.p.z.mosaique;let s=wall('pyA');
  /* entrée effondrée */
  s+=H('eboulis',6,132,100,186,P('M8 318V160Q56 130 104 160V318Z','#1a1008')+[[24,300,24],[62,302,26],[92,304,18],[36,268,22],[72,264,24],[20,238,18],[56,232,22],[88,236,17],[40,204,17],[70,202,18],[54,178,14]].map(([x,y,r],i)=>P(`M${x-r} ${y+r*.6}L${x-r*.7} ${y-r*.5}L${x+r*.1} ${y-r*.8}L${x+r*.9} ${y-r*.3}L${x+r} ${y+r*.6}Z`,['#b8925a','#a07c48','#c9a468'][i%3],'stroke="#4a3014" stroke-width="1.500"')).join(''));
  /* mosaïque murale */
  s+=H('mosaique',118,58,166,126,R(120,60,162,122,U('pyS'),3,'stroke="#5a3a18" stroke-width="4"')+d.g.map((v,i)=>R(133+(i%3)*22,68+(i/3|0)*(104/d.n),20,(104/d.n-2).toFixed(1),MCOL[v][0],1)).join('')+[0,1,2].map(c=>Array.from({length:d.n},(_,r)=>R(203+c*22,68+r*(104/d.n),20,(104/d.n-2).toFixed(1),f.mosaique?MCOL[d.g[(d.L<2?r:d.n-1-r)*3+2-c]][0]:'#c9b07c',1)).join('')).join('')+(f.brosse?'':`<g opacity=".92">${P('M124 64H278V130Q250 150 226 136T176 152T124 140Z','#b8935c')}${P('M124 178V150Q160 130 200 152T278 146V178Z','#a8834c')}</g>`));
  s+=H('frise',118,192,168,40,R(120,194,164,36,U('pyS'),2,'stroke="#5a3a18" stroke-width="2.500"')+(S.p.L<2?S.p.z.dalles.s:S.p.z.dalles.s.slice().reverse()).map((t,i)=>at(166+i*30,212,SY[TY[t]]('#7a2f1c'),1.150)).join('')+P('M136 224V208Q132 200 140 198Q148 200 144 208V224Z','#7a2f1c')+C(144,202,1.300,'#fff'));
  s+=H('malle',122,248,96,70,R(126,264,88,50,'#8a5a34',4,'stroke="#2a1508" stroke-width="2"')+R(124,256,92,14,'#a06c3c',4,'stroke="#2a1508" stroke-width="2"')+R(160,262,18,14,U('laiton'),2)+W('M140 270V314M200 270V314','#5a3414',4))+R(228,298,62,20,'#8a6434',2);
  return s+loot(S,'pinceau',258,286,1)+torche(110,86)+door(S,'gal',300,146,48,172,f.gal,'Galerie','#8a683c',STONE());
}
function gal(S){
  const f=S.st.f;let s=wall('pyL');
  s+=door(S,'ant',12,146,48,172,1,'Entrée','#d9b06a',STONE())+door(S,'pes',300,146,48,172,f.pes,'Pesée','#c98f5a',STONE(ankh('#5a3a18')));
  /* entrée du dédale */
  s+=H('dedale',116,96,128,222,P('M118 318V150Q118 98 180 98T242 150V318Z',U('pyS'),'stroke="#3a2612" stroke-width="3"')+P('M134 318V156Q134 114 180 114T226 156V318Z','#0c0804')+P('M156 318V196Q156 172 180 172T204 196V318Z','#24180c')+P('M170 318V232Q170 220 180 220T190 232V318Z','#3a2612')+(f.dedale?C(180,250,40,U('glow')):'')+at(180,134,SY.oeil('#d9b06a'),1.300));
  s+=H('momie',66,150,46,168,R(68,152,42,166,'#1c1208',5,'stroke="#3a2612" stroke-width="3"')+P('M75 312Q70 220 76 192Q74 162 89 160Q104 162 102 192Q108 220 103 312Z','#e8dcc0','stroke="#8a7a54" stroke-width="1.500"')+W('M76 200L102 192M74 218L104 208M73 236L105 226M73 254L105 244M74 272L104 262M75 290L103 280M78 182L100 176','#a89468',2)+C(84,176,2.500,'#2a1a0c')+C(95,175,2.500,'#ffd36b','class="esc-twin"'));
  s+=H('papyrus',250,88,44,86,R(252,92,40,78,'#ecdcae',2,'stroke="#a88a4c" stroke-width="1.500"')+R(249,88,46,7,'#8a5a34',3)+R(249,167,46,7,'#8a5a34',3)+[0,1,2,3].map(i=>at(272,106+i*17,GLY[i+1]('#7a2f1c'),1.100)).join(''));
  s+=H('jarres',250,240,46,78,[[262,292,14],[284,296,12]].map(([x,y,r])=>P(`M${x-r*.5} ${y-r*1.900}H${x+r*.5}V${y-r*1.300}Q${x+r*1.300} ${y-r*.6} ${x+r*.7} ${y+r*1.700}H${x-r*.7}Q${x-r*1.300} ${y-r*.6} ${x-r*.5} ${y-r*1.300}Z`,'#b8683c','stroke="#4a2410" stroke-width="2"')+W(`M${x-r*.9} ${y-4}H${x+r*.9}`,'#2f5a7a',3)).join(''));
  return s+torche(82,92);
}
function pes(S){
  const f=S.st.f,n=4;let s=wall('pyP');
  s+=door(S,'gal',12,146,48,172,1,'Galerie','#a07a48',STONE())+door(S,'bar',300,146,48,172,f.bar,'Barque','#3f5f7a',STONE());
  /* scène de la pesée */
  s+=H('pesee',76,44,208,86,R(78,46,204,82,U('pyS'),2,'stroke="#54301a" stroke-width="3"')+W('M180 60V118M130 70H230M130 70L120 94M130 70L140 94M230 70L220 94M230 70L240 94','#7a2f1c',3)+P('M116 94H144L138 102H122ZM216 94H244L238 102H222Z','#7a2f1c')+P('M230 92Q224 82 230 80Q236 82 230 92Z','#3a9a68')+P('M130 92L123 84Q124 78 130 82Q136 78 137 84Z','#c8452e')+R(166,116,28,5,'#7a2f1c')+P('M96 118V88L90 74L98 82L104 74L102 88L106 118Z','#2a2430')+P('M262 118V90Q252 88 252 82L262 78Q270 82 266 92L268 118Z','#2f74b8'));
  /* vases */
  s+=H('vases',74,142,150,82,R(76,214,146,9,U('pyS'),2,'stroke="#54301a" stroke-width="1.500"')+[0,1,2,3].map(i=>at(96+i*36,184,`<g ${A('vases','esc-salut')}>${vase(i)}</g>`,.78)).join(''));
  s+=R(236,152,48,56,'#1c0f06',3,'stroke="#8a6434" stroke-width="3"')+at(236,0,`<g ${A('vases','esc-leaf',`transform:scaleX(${f.vases?.12:1})`)}>${R(0,152,48,56,U('pyS'),2)}${at(24,180,SY.soleil('#8a6434'),1.300)}</g>`)+loot(S,'scarabee',260,182,1);
  /* dalles en perspective */
  let g=P('M96 244H264L330 414H30Z','#3a2412');for(let r=0;r<4;r++)for(let c=0;c<5;c++){const y=q=>244+[0,28,64,110,170][q],px=(q,k)=>{const t=(y(q)-244)/170;return(96-66*t)+k*(168+132*t)/5},p=[[r,c],[r,c+1],[r+1,c+1],[r+1,c]].map(([q,k])=>`${(px(q,k)+(k===c?1.500:-1.500)).toFixed(1)} ${(y(q)+(q===r?1.500:-1.500)).toFixed(1)}`).join('L');
    g+=P(`M${p}Z`,f.dalles?'#e0b84a':['#c9a468','#b8925a','#d4b078'][hash(r*5+c+3)*3|0])+at(((px(r,c)+px(r+1,c)+px(r,c+1)+px(r+1,c+1))/4).toFixed(1),((y(r)+y(r+1))/2).toFixed(1),SY[TY[hash(r*7+c*3)*5|0]]('#6a4420'),(.68+r*.2).toFixed(2))}
  return s+H('dalles',64,244,228,170,g)+torche(292,70);
}
function bar(S){
  const f=S.st.f;let s=wall('pyB','#0c1624')+Array.from({length:46},(_,i)=>at((8+hash(i)*344).toFixed(0),(38+hash(i*3+1)*120).toFixed(0),P(X.star(4.500),'#ffe08a',i%7?'opacity=".75"':'class="esc-twin"'))).join('');
  s+=door(S,'pes',12,146,48,172,1,'Pesée','#c98f5a',STONE())+door(S,'tom',300,146,48,172,f.tom,'Pharaon','#e0b84a',STONE(`<g opacity=".6">${E(0,2,12,14,'#2a1a0c')}${P('M-8 -9Q0 -18 8 -9Z','#2a1a0c')}</g>`));
  /* barque solaire */
  s+=H('barque',62,186,236,130,P('M66 192Q74 268 118 274H240Q286 268 294 192Q276 238 236 242H122Q84 238 66 192Z',U('or'),'stroke="#5a3a10" stroke-width="2.500"')+W('M84 244H276','#5a3a10',2)+R(140,198,80,46,'#8a4a2c',2,'stroke="#3a1c0c" stroke-width="2"')+R(134,190,92,9,U('or'),2)+[150,166,182,198,212].map(x=>R(x-3,199,6,44,U('pyS'),1)).join('')+C(180,184,13,'#ff8a3c','stroke="#ffe08a" stroke-width="3"')+[110,130,232,252].map(x=>W(`M${x} 236L${x-14} 306`,'#a06c3c',4)+E(x-15,308,5,9,'#a06c3c')).join('')+C(74,206,3,'#fff')+C(74,206,1.500,'#111')+R(120,274,14,40,'#54391c')+R(226,274,14,40,'#54391c'));
  s+=H('stele',74,64,56,96,P('M76 158V86Q76 66 102 66T128 86V158Z',U('pyS'),'stroke="#0c1624" stroke-width="2.500"')+C(102,82,7,'#c8452e')+W('M86 82Q92 74 95 82M118 82Q112 74 109 82','#c8452e',3)+[0,1,2,3].map(r=>[0,1,2].map(c=>at(88+c*14,102+r*14,GLY[(r*3+c*2)%7]('#54391c'),.8)).join('')).join(''));
  /* cartouche à molettes */
  s+=H('cartouche',146,70,142,62,R(148,72,132,58,U('or'),28,'stroke="#5a3a10" stroke-width="3"')+R(158,80,112,42,'#2a4a78',20)+R(282,70,6,62,U('or'),2)+(f.cartouche?S.p.z.cartouche.a:S.v.q.cartouche.w).map((v,i,l)=>at((214+(i-(l.length-1)/2)*(l.length>4?21:25)).toFixed(1),101,SY[CS[v]]('#ffe6a0'),1.100)).join(''));
  s+=R(240,142,46,42,'#0a121c',3,'stroke="#8fa8c0" stroke-width="2.500"')+at(240,0,`<g ${A('cartouche','esc-leaf',`transform:scaleX(${f.cartouche?.12:1})`)}>${R(0,142,46,42,U('pyS'),2)}${at(23,163,SY.oeil('#8a6434'),1.200)}</g>`)+loot(S,'oeil',263,164,.95);
  return s;
}
function tom(S){
  const f=S.st.f,op=f.regard;let s=wall('pyT','#6a4410')+C(180,170,170,U('glow'),'opacity=".55"');
  s+=door(S,'bar',12,146,48,172,1,'Barque','#3f5f7a',STONE());
  /* sarcophage */
  s+=H('sarcophage',70,86,92,232,P('M80 316Q70 220 74 172Q72 92 116 90T158 172Q162 220 152 316Z',U('or'),'stroke="#5a3a10" stroke-width="3"')+P('M86 176Q82 104 116 102T146 176L140 190H92Z',U('lapis'))+W('M88 122H144M85 138H147M84 154H148M86 170H146',U('or'),4)+E(116,146,21,27,'#f0c878')+W('M103 140H111M121 140H129','#1c1208',3)+W('M110 160Q116 163 122 160','#7a3a1c',2)+R(112,170,8,20,'#1c3a78',3)+W('M92 214L140 256M140 214L92 256',U('lapis'),7)+W('M88 274H144M90 288H142M92 302H140','#c8452e',4));
  s+=H('tresor',170,262,64,56,P('M172 316Q176 286 202 284T232 316Z',U('or'),'stroke="#8a5a14" stroke-width="1.500"')+[[182,300],[196,290],[212,296],[222,308],[190,310],[206,308]].map(([x,y],i)=>i%3?C(x,y,5,U('or'),'stroke="#8a5a14" stroke-width="1"'):P(`M${x-5} ${y}L${x} ${y-6}L${x+5} ${y}L${x} ${y+6}Z`,['#c8452e','#3a9a68'][i/3|0])).join(''));
  /* statue à l'œil manquant */
  s+=H('statue',166,70,68,186,R(174,226,52,30,U('pyS'),2,'stroke="#6a4410" stroke-width="2"')+P('M180 226V160Q172 140 184 128H216Q228 140 220 160V226Z','#4a4450','stroke="#1c1820" stroke-width="2"')+P('M176 128Q172 82 200 78T224 128L216 134H184Z','#4a4450','stroke="#1c1820" stroke-width="2"')+P('M196 108H206L201 122Z','#ffc23c')+at(189,102,horus(),.5)+(op?at(212,102,`<g ${A('regard','esc-pose')}>${horus()}</g>`,.5)+C(200,104,34,U('glow')):C(212,102,6,'#0c0a10','stroke="#ffd36b" stroke-width="1.500" stroke-dasharray="2 2"'))+C(200,74,9,'#c8452e','stroke="#ffd36b" stroke-width="2"'));
  /* passage vers le jour */
  s+=H(op?'go-dehors':'paroi',240,92,110,226,P('M244 318V124L262 98H330L348 124V318Z',U('pyS'),'stroke="#5a3a10" stroke-width="3"')+(op?P('M256 318V134L270 112H322L336 134V318Z',U('cieP'))+C(310,140,12,'#fffbe0')+P('M256 230L284 186L304 214L318 196L336 226V318H256Z','#e0b060')+P('M270 318L284 262H308L322 318Z','#f4dca0'):'')
    +at(256,0,`<g ${A('regard','esc-leaf2',`transform:scaleX(${op?.1:1})`)}>${P('M0 318V134L14 112H66L80 134V318Z',U('pyS'),'stroke="#8a6434" stroke-width="2"')}${at(40,196,SY.soleil('#c8452e'),3)}${W('M8 240H72M8 268H72M8 296H72M40 240V268M22 268V296M58 268V296','#8a6434',2)}</g>`));
  return s;
}

/* ---------- le lieu ---------- */
X.add('pyramide',{
  n:'Pyramide',d:'L’entrée s’est effondrée : seul le pharaon connaît l’autre sortie. Mosaïque, dédale et dalles piégées. Cinq salles.',
  start:'Un grondement, et l’entrée de la pyramide s’effondre. Il doit exister une autre sortie.',out:'Le désert, enfin !',win:'Le pharaon vous laisse partir !',
  rooms:[['ant','Antichambre','dans l’antichambre','L’antichambre. Une mosaïque disparaît sous le sable.',ant],['gal','Galerie','dans la galerie','La galerie. Une ouverture noire s’enfonce dans la pierre.',gal],['pes','Salle de la pesée','dans la salle de la pesée','La salle de la pesée. Le sol est fait de dalles gravées.',pes],['bar','Chambre de la barque','dans la chambre de la barque','La barque du Soleil, sous un ciel d’étoiles peintes.',bar],['tom','Chambre du pharaon','dans la chambre du pharaon','La chambre du pharaon. De l’or, partout.',tom]],
  floors:[['Cœur de la pyramide',['tom']],['Salles du voyage',['pes','bar']],['Entrée',['ant','gal']]],
  items:{pinceau:['Brosse d’archéologue',brush()],ankh:['Croix de vie',ankh()],scarabee:['Scarabée bleu',scarab()],oeil:['Œil d’Horus',horus()]},
  enig:{
    mosaique:{t:'motif',title:'La mosaïque effacée',col:MCOL,rx:2,lead:'#6a4a24'},
    dedale:{t:'laby',title:'Le dédale',me:()=>C(0,-9,5,'#f4dca0')+P('M-7 12Q-7 -3 0 -3T7 12Z','#c8452e')+C(9,-2,9,U('glow')),key:()=>at(0,1,ankh(),.75),out:()=>P('M-11 14V-6Q-11 -14 0 -14T11 -6V14Z','#8fd0ff','stroke="#ffe6a0" stroke-width="2"'),got:'Vous avez la croix de vie. Ressortez par l’ouverture bleue.',shut:'L’ouverture est là, mais il vous faut d’abord la croix de vie.'},
    vases:{t:'ordre',title:'Les quatre gardiens',n:()=>4,nm:i=>VN[i],btn:i=>at(0,-4,vase(i),1),no:'Les vases se referment : l’ordre est mauvais.'},
    dalles:{t:'dalles',title:'Traverser jusqu’en haut',sy:TY,nm:TN},
    cartouche:{t:'code',title:'Le cartouche royal',k:6,c:U('or'),sym:i=>SY[CS[i]]('#5a3410'),say:i=>CN[i],make:L=>({a:Array.from({length:[3,4,4,5][L]},()=>ri(6))}),no:'Ce n’est pas le nom du pharaon.'}
  },
  gen:(L,z)=>({cv:clues(z.vases.p,VW,L,RANG),oc:mix(z.cartouche.a.map((_,i)=>i))}),
  papers:{
    frise:S=>{const s=S.p.z.dalles.s.map(i=>TY[i]);return['Frise de l’antichambre',`<p>« Marche sur les signes dans l’ordre, et recommence jusqu’au bout. »</p>${row(S.p.L<2?s:s.slice().reverse(),'#7a2f1c')}${S.p.L<2?'<p>La frise se lit de gauche à droite.</p>':'<p>Un scribe a noté : <b>on lit toujours en allant vers le visage du personnage, depuis le dernier signe</b>. Il est assis tout à gauche.</p>'}`]},
    papyrus:S=>['Papyrus des gardiens',S.p.L<1?`<p>Les gardiens se présentent dans cet ordre :</p><ol>${S.p.z.vases.p.map(i=>`<li>${VN[i]}</li>`).join('')}</ol>`:`<p>Les quatre gardiens marchent l’un derrière l’autre :</p><ul>${S.p.cv.map(t=>`<li>${t}</li>`).join('')}</ul>`],
    stele:S=>{const a=S.p.z.cartouche.a;return['Stèle du nom royal',S.p.L<1?`<p>Voici le nom du pharaon :</p>${row(a.map(i=>CS[i]))}`:`<p>Pour écrire le nom du pharaon :</p><ul>${S.p.oc.map(i=>`<li>le ${RK[i]} signe : ${S.p.L<2?CN[a[i]]:`« ${CR[a[i]]} »`}</li>`).join('')}</ul>`]}
  },
  goals:[
    {k:'t_pinceau',r:'ant'},
    {k:'brosse',r:'ant',h:'mosaique',if:f=>f.t_pinceau,run:S=>lose(S,'pinceau'),m:'Le sable tombe : la moitié droite de la mosaïque est effacée.',n:'bois',s:['Du sable recouvre la grande mosaïque.','Touchez la brosse, puis la mosaïque.']},
    {k:'mosaique',r:'ant',h:'mosaique',if:f=>f.brosse,m:'La mosaïque est complète. Une dalle glisse : la galerie est ouverte.',n:'carillon',s:['La mosaïque suit une symétrie : la moitié gauche suffit pour retrouver l’autre.']},
    {k:'gal',r:'ant',h:'d-gal',if:f=>f.mosaique,m:'L’air est sec et immobile.',n:'porte',s:['La mosaïque a débloqué un passage.','Touchez la porte de droite de l’antichambre.']},
    {k:'dedale',r:'gal',h:'dedale',if:f=>f.gal,run:S=>give(S,'ankh'),m:'Vous ressortez du dédale, la croix de vie à la main.',n:'carillon',s:['Le passage noir de la galerie est un dédale. Quelque chose brille au fond.']},
    {k:'pes',r:'gal',h:'d-pes',if:f=>f.dedale,run:S=>lose(S,'ankh'),m:'La croix de vie s’encastre dans la porte, qui s’enfonce dans le sol.',n:'porte',s:['Une porte de la galerie porte l’empreinte d’une croix.','Touchez la croix de vie, puis la porte de droite de la galerie.']},
    {k:'vases',r:'pes',h:'vases',if:f=>f.pes,m:'Les gardiens s’inclinent, et une niche s’ouvre à côté d’eux.',n:'carillon',s:S=>['Les quatre vases se touchent dans un ordre précis. Un papyrus de la galerie en parle.',...(S.p.L<1?[]:['Cherchez d’abord qui ouvre et qui ferme la marche.'])]},
    {k:'t_scarabee',r:'pes',if:f=>f.vases},
    {k:'dalles',r:'pes',h:'dalles',if:f=>f.pes,m:'Vous avez traversé ! Les dalles se figent, et la porte du fond se débloque.',n:'fin',s:S=>['Certaines dalles s’enfoncent. La frise de l’antichambre dit sur quels signes marcher.',...(S.p.L<2?[]:['Le scribe commence par le signe le plus à droite et se dirige vers le personnage, à gauche.'])]},
    {k:'bar',r:'pes',h:'d-bar',if:f=>f.dalles,m:'Un souffle d’air frais, et des étoiles au plafond.',n:'porte',s:['Les dalles ont débloqué une porte.','Touchez la porte de droite de la salle de la pesée.']},
    {k:'cartouche',r:'bar',h:'cartouche',if:f=>f.bar,m:'Le nom du pharaon est complet. Une niche s’ouvre.',n:'carillon',s:S=>['Le cartouche doré attend le nom du pharaon. La stèle voisine aide à l’écrire.',...(S.p.L<2?[]:['Chaque phrase de la stèle est une devinette, et les signes sont donnés dans le désordre.'])]},
    {k:'t_oeil',r:'bar',if:f=>f.cartouche},
    {k:'tom',r:'bar',h:'d-tom',if:f=>f.t_scarabee&&f.bar,run:S=>lose(S,'scarabee'),m:'Le scarabée se met à luire, et la porte dorée s’ouvre.',n:'porte',s:['La porte du pharaon porte une empreinte d’insecte.','Touchez le scarabée, puis la porte de droite de la chambre de la barque.']},
    {k:'regard',r:'tom',h:'statue',if:f=>f.tom&&f.t_oeil,run:S=>lose(S,'oeil'),m:'La statue retrouve son regard, et la paroi du fond s’ouvre sur le désert !',n:'fin',d:1500,s:['Il manque un œil à la statue de la chambre du pharaon.','Touchez l’œil d’Horus, puis la statue.']},
    {k:'sortie',r:'tom',h:'go-dehors',if:f=>f.regard,m:'Le vent chaud, les dunes, et un chameau qui vous attend.',n:'carillon',d:1500,s:['La lumière du jour ! Sortez par le passage.']}
  ],
  spots:{
    eboulis:'Des tonnes de pierre. Pas par là.',mosaique:(S,f,u)=>{if(f.mosaique)return'La mosaïque a retrouvé ses couleurs.';if(!f.brosse){if(u==='pinceau'){X.go('brosse');return}return u?'Cela risquerait d’abîmer la mosaïque.':'Une mosaïque, presque cachée par le sable.'}X.open('mosaique','Touchez une case pour changer sa couleur.')},
    frise:{paper:'frise',say:'Une frise, recopiée dans votre carnet.'},malle:'La malle de l’expédition : des carnets et une gourde.','d-gal':{goal:'gal',if:f=>f.mosaique,no:'Une dalle bloque la porte. Elle semble reliée à la mosaïque.'},
    dedale:{z:'dedale',say:'Avancez avec les flèches. Trouvez la croix, puis la sortie.',done:'Le dédale n’a plus de secret.'},momie:'Vous avez cru la voir bouger. Sûrement la torche.',papyrus:{paper:'papyrus',say:'Un papyrus, recopié dans votre carnet.'},jarres:'Des jarres de miel, encore bonnes après des siècles.','d-pes':{goal:'pes',use:'ankh',no:'Une porte scellée, avec une empreinte en forme de croix.'},
    pesee:'Le cœur d’un côté, la plume de l’autre : la pesée des âmes.',vases:{z:'vases',say:'Touchez les quatre vases dans le bon ordre.',done:'Les gardiens veillent.'},dalles:{z:'dalles',say:'Partez du bas. Une mauvaise dalle, et vous revenez au bord.',done:'Les dalles ne bougent plus.'},'d-bar':{goal:'bar',if:f=>f.dalles,no:'La porte est de l’autre côté des dalles.'},
    barque:'La barque qui porte le Soleil pendant la nuit.',stele:{paper:'stele',say:'Une stèle, recopiée dans votre carnet.'},cartouche:{z:'cartouche',say:'Composez le nom du pharaon.',done:'Le nom du pharaon brille.'},'d-tom':{goal:'tom',use:'scarabee',no:'La porte du pharaon, avec une empreinte d’insecte.'},
    sarcophage:'Le pharaon sourit dans son sommeil. Mieux vaut ne pas insister.',tresor:'De l’or et des pierres. Tout cela reste ici.',statue:{goal:'regard',use:'oeil',no:'Une statue de faucon, à qui il manque un œil.',done:'Le faucon regarde vers la sortie.'},paroi:'Une grande paroi gravée d’un soleil. On sent un filet d’air sur les bords.','go-dehors':{goal:'sortie'}
  }
});
})();
