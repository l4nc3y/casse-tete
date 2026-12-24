/* Évasion, lieu « Cité engloutie » : cinq salles sous une bulle d'air. À charger après evasion.js et les trois evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.ecluses)return;
const {U,R,C,E,P,W,T,H,at,A,SY,hash,floor,door,loot,lose,row}=X;
X.grad({cvA:['#1f8a9a','#0a3a4c'],cvB:['#2a7a86','#0c2c3a'],cvC:['#3a6a7a','#101f2c'],cvD:['#4a5a86','#141a34'],cvE:['#2a9aa0','#0e3048'],cvF:['#8a8468','#2c2a20'],nacre:['#f4eee0','#b8ac90'],perl:['#ffffff','#b8a8d0'],corA:['#ff9a8a','#c83a5a'],bronze:['#c8a860','#5a4420'],plage:['#aee4ff','#ffe8b8']});

/* ---------- outils du lieu ---------- */
const NAC={f:'#3a3424',leaf:(y,w,h)=>R(0,y,w,h,U('nacre'),2)+R(5,y+8,w-10,h-16,'none',2,'stroke="#8a7c58" stroke-width="2"')+at(w/2,y+58,P('M0 -18Q20 -14 16 4L6 14H-6L-16 4Q-20 -14 0 -18Z',U('corA'),'stroke="#7a1c34" stroke-width="1.500"')+W('M0 12V-14M-3 12L-10 -9M3 12L10 -9','#7a1c34',1.400))+W(`M8 ${y+h*.62}q8 -8 16 0t16 0M8 ${y+h*.72}q8 -8 16 0t16 0`,'#4f9ab0',2.500)};
const algue=(x,y,h,c='#3f9a6a')=>W(`M${x} ${y}q-8 ${-h*.25} 0 ${-h*.5}t0 ${-h*.5}`,c,5)+W(`M${x+8} ${y}q8 ${-h*.2} 0 ${-h*.38}t0 ${-h*.34}`,c,4);
const bul=(n,k)=>Array.from({length:n},(_,i)=>C((hash(i*3+k)*340+10).toFixed(0),(hash(i*5+k)*200+20).toFixed(0),(1.500+hash(i+k)*3).toFixed(1),'none','stroke="#dffaff" stroke-width="1.200" opacity=".6"')).join('');
const poisson=(x,y,c,s=1)=>at(x,y,`<g class="esc-bob">${E(0,0,11,6,c)}${P('M-10 0L-18 -6V6Z',c)}${C(5,-1.500,1.400,'#0a1a24')}</g>`,s);
const fond=(k,n)=>R(0,0,360,320,U(k))+P('M40 0L0 200H70L90 0ZM190 0L160 220H240L240 0Z','#dffaff','opacity=".07"')+bul(18,n)+P('M0 150Q40 120 90 146T180 138T270 146T360 130V320H0Z','#0a2a38','opacity=".35"')+floor('cvF');
const colonne=(x,y,h,w=22)=>R(x-w/2,y,w,h,U('nacre'))+W(`M${x-w*.2} ${y+4}V${y+h}M${x+w*.2} ${y+4}V${y+h}`,'#a89c7c',2)+R(x-w*.75,y-7,w*1.500,9,U('nacre'),2,'stroke="#a89c7c" stroke-width="1"')+R(x-w*.75,y+h-5,w*1.500,8,U('nacre'),2,'stroke="#a89c7c" stroke-width="1"');
/* objets */
const conque=()=>P('M-16 4Q-14 -12 2 -14Q16 -14 16 -2Q14 10 -2 12Q-12 14 -16 4Z',U('corA'),'stroke="#7a1c34" stroke-width="1.500"')+P('M4 -2Q14 -4 15 2Q12 10 0 10Q-2 2 4 -2Z','#ffe0d4')+W('M-12 0Q-6 -10 4 -11M-13 6Q-6 -2 2 -3','#7a1c34',1.400);
const perle=()=>C(0,0,12,U('perl'),'stroke="#8a78a8" stroke-width="1.200"')+C(-4,-4,3.500,'#fff')+C(0,0,20,U('glow'));
const trident=()=>`<g transform="rotate(35)">${W('M0 18V-6M-8 -16V-8Q-8 -4 0 -4T8 -8V-16M0 -5V-18',U('bronze'),4)}${P('M-11 -13L-8 -19L-5 -13ZM-3 -15L0 -21L3 -15ZM5 -13L8 -19L11 -13Z','#e8c878')}</g>`;
const cristal=()=>P('M0 -17L10 -5L6 15H-6L-10 -5Z','#8ff0e0','stroke="#1f7a78" stroke-width="1.500"')+W('M-10 -5H10M0 -17L-3 -5L0 15L3 -5Z','#1f7a78',1.200)+P('M-8 -5L0 -14L-3 -5Z','#fff','opacity=".8"');
const PC=[['#f4f4fa','blanche'],['#ff9ab0','rose'],['#5a5a68','noire'],['#7ad0c0','verte'],['#ffd070','dorée'],['#a890e8','mauve']];
const pearl=c=>P('M-20 6Q-20 -4 0 -4T20 6Q14 20 0 20T-20 6Z','#c8b48c','stroke="#5a4a28" stroke-width="1.500"')+C(0,-4,13,c,'stroke="#0005" stroke-width="1.500"')+C(-4,-9,3.500,'#fff','opacity=".8"');
const TY=['soleil','lune','plante','etoile','oeil'],TN=['le soleil','la lune','l’algue','l’étoile de mer','l’œil'];

/* ---------- salles ---------- */
function dom(S){
  const f=S.st.f,op=f.coeur;let s=fond('cvA',1);
  /* dôme et capsule */
  s+=P('M56 318V170Q56 20 180 20T304 170V318Z','#bff4ff','opacity=".12" pointer-events="none"')+W('M56 318V170Q56 20 180 20T304 170V318','#e6fbff',3,'opacity=".6"')+poisson(40,70,'#ffb347')+poisson(326,104,'#ff7a9a',.8);
  s+=H(op?'go-dehors':'capsule',122,92,116,226,P('M126 318V162Q126 96 180 96T234 162V318Z',U('bronze'),'stroke="#2c200c" stroke-width="3"')+P('M138 318V166Q138 110 180 110T222 166V318Z',op?U('plage'):'#0a2430')+(op?C(202,146,11,'#fffbe0')+P('M138 236q14 -7 28 0t28 0t28 0V270H138Z','#4fb8d0')+P('M138 266H222V318H138Z','#f0d8a0')+W('M156 268V236M156 240q-11 -5 -13 4M156 238q9 -7 14 2','#5a8a4a',3):C(180,180,26,'#1c5a70','stroke="#c8a860" stroke-width="4"')+W('M162 188q9 -7 18 0t18 0','#8fe0f0',2)+W('M138 226H222M138 262H222','#c8a860',3)));
  if(op)s+=`<g ${A('coeur','esc-in')} pointer-events="none">${C(180,170,90,U('glow'))}</g>`;
  s+=H('tablette',68,140,46,72,R(70,142,42,68,U('nacre'),3,'stroke="#8a7c58" stroke-width="2"')+[0,1,2,3,4].map(i=>C(79,154+i*11,2,'#3a6a7a')+W(`M86 ${154+i*11}h${i&1?14:5}M97 ${154+i*11}h${i&2?9:3}`,'#3a6a7a',2.600)).join(''));
  /* arrivée d'air */
  s+=H('air',244,186,46,132,R(248,204,38,112,U('bronze'),5,'stroke="#2c200c" stroke-width="2"')+C(267,226,13,'#0a2430','stroke="#e8d8a0" stroke-width="2"')+W(f.air?'M267 226L274 218':'M267 226L259 232','#ff6a5a',2.500)+W('M256 252H278M256 264H278M256 276H278','#2c200c',3)+W('M267 204V186','#c8a860',7)+(f.air?`<g class="esc-steam">${C(262,178,4,'none','stroke="#dffaff" stroke-width="1.500"')}${C(272,168,3,'none','stroke="#dffaff" stroke-width="1.500"')}</g>`:''));
  s+=algue(26,318,90)+H('coquillage',72,272,46,46,P('M76 312Q74 286 95 284Q116 286 114 312Z',U('corA'),'stroke="#7a1c34" stroke-width="1.500"')+W('M95 310V288M88 310L82 292M102 310L108 292','#7a1c34',1.400));
  return s+loot(S,'conque',96,254,1)+door(S,'pla',300,146,48,172,f.pla,'Place','#2a7a86',NAC);
}
function pla(S){
  const f=S.st.f;let s=fond('cvB',4);
  s+=colonne(86,110,130)+colonne(276,96,140)+R(62,84,240,14,U('nacre'),2,'opacity=".85"')+P('M62 84L180 46L302 84Z',U('nacre'),'opacity=".85" stroke="#a89c7c" stroke-width="1.500"');
  s+=door(S,'dom',12,146,48,172,1,'Dôme','#1f8a9a',NAC)+door(S,'ecl',300,146,48,172,f.ecl,'Écluses','#3a6a7a',NAC);
  s+=algue(214,318,60,'#c84a6a');
  /* statue à la conque */
  s+=H('triton',142,104,76,214,R(150,276,60,40,U('nacre'),2,'stroke="#8a7c58" stroke-width="2"')+P('M168 276Q150 240 168 206V170H192V206Q212 238 190 276Z','#7ac0b0','stroke="#24584e" stroke-width="2"')+P('M164 168Q180 158 196 168L200 208H160Z','#8ad0c0','stroke="#24584e" stroke-width="2"')+C(180,146,13,'#8ad0c0','stroke="#24584e" stroke-width="2"')+P('M168 152Q180 176 192 152Q190 172 180 176T168 152Z','#d8f0e8')+W('M164 176L146 164L160 146','#8ad0c0',7)+(f.appel?at(154,140,`<g ${A('appel','esc-pose')}>${conque()}</g>`,.75):C(155,140,8,'none','stroke="#ffe08a" stroke-width="1.500" stroke-dasharray="3 2"')));
  /* méduses */
  s+=H('meduses',222,110,70,122,(f.appel?[[244,140,'#ff9ae0'],[272,172,'#8fd4ff'],[242,204,'#c8a0ff']]:[[262,150,'#4a6a8a']]).map(([x,y,c],i)=>at(x,y,`<g class="esc-bob"${f.appel?'':' opacity=".5"'}>${f.appel?C(0,0,24,U('glow'),i&1?'class="esc-twin"':''):''}${P('M-13 2Q-13 -13 0 -13T13 2Q6 -2 0 2Q-6 -2 -13 2Z',c,'opacity=".9"')}${W('M-8 3q-4 8 0 16M0 4q4 8 0 18M8 3q4 8 0 16',c,2)}</g>`)).join(''));
  /* mosaïque du sol, gravée au mur */
  s+=H('fresque',66,246,72,46,R(68,248,68,42,U('nacre'),2,'stroke="#8a7c58" stroke-width="2"')+(S.p.L<2?S.p.z.dalles.s:S.p.z.dalles.s.slice().reverse()).map((t,i,l)=>at(102+(i-(l.length-1)/2)*16,266,SY[TY[t]]('#1f6a7a'),.85)).join('')+W('M76 281q7 -6 14 0t14 0t14 0t10 0','#1f6a7a',1.800));
  s+=H('huitre',226,268,62,50,`<g ${A('huitre','esc-shake')}>${P('M230 304Q236 316 258 316T286 304Q258 296 230 304Z','#8a8478','stroke="#3a362c" stroke-width="2"')}${f.huitre?P('M230 302Q234 270 262 272Q284 276 286 298Q258 286 230 302Z','#a8a090','stroke="#3a362c" stroke-width="2"')+E(258,302,18,5,'#f4e8f0'):P('M230 304Q232 284 258 284T286 304Z','#a8a090','stroke="#3a362c" stroke-width="2"')}</g>`)+loot(S,'perle',258,298,.9);
  return s+poisson(120,40,'#ffe08a',.9);
}
function ecl(S){
  const f=S.st.f,v=f.ecluses?null:S.v.q.ecluses.v,n=S.p.z.ecluses.n;let s=fond('cvC',8);
  s+=door(S,'pla',12,146,48,172,1,'Place','#2a7a86',NAC)+door(S,'tre',300,146,48,172,f.tre,'Perles','#4a5a86',NAC);
  /* les bassins vus de face */
  s+=H('bassins',68,52,224,122,R(70,54,220,118,'#0a1a24',4,'stroke="#b8ac90" stroke-width="5"')+Array.from({length:n},(_,i)=>{const g=208/n,x=76+i*g,h=(f.ecluses?[52,30,52,30][i]:v[i])/64*98;return R(x,166-98,g-4,98,'#12303c')+R(x,166-h,g-4,h,U('eau'),0,h?'':'opacity="0"')+R(x+g-4,64,4,104,U('nacre'))}).join(''));
  s+=H('roues',74,182,140,62,[0,1,2].map(i=>at(98+i*46,214,`<g ${f.ecluses?'class="esc-spin"':''}>${C(0,0,19,'none',`stroke="${U('bronze')}" stroke-width="6"`)}${W('M-19 0H19M0 -19V19M-13 -13L13 13M-13 13L13 -13','#c8a860',3)}</g>${C(0,0,5,'#2c200c')}`)).join(''));
  /* fosse, vidée à la fin */
  s+=H('fosse',74,256,150,60,E(149,290,72,24,'#1c1a14','stroke="#b8ac90" stroke-width="5"')+(f.ecluses?E(149,294,54,14,'#4a4430')+E(170,298,16,4,U('eau')):E(149,288,66,19,U('eau'))+W('M100 286q10 -5 20 0t20 0M150 294q10 -5 20 0t20 0','#fff',2,'opacity=".5"')))+loot(S,'trident',146,286,1.100);
  s+=H('crabe',232,276,58,42,`<g class="esc-bob">${E(261,302,17,11,'#e0583c','stroke="#7a200e" stroke-width="1.500"')}${W('M246 296L236 286M276 296L286 286M248 310L240 316M274 310L282 316','#e0583c',4)}${C(235,284,5,'#e0583c')}${C(287,284,5,'#e0583c')}${C(255,292,2.500,'#fff')}${C(267,292,2.500,'#fff')}${C(255,292,1.200,'#111')}${C(267,292,1.200,'#111')}</g>`);
  return s+H('regle',228,180,60,84,colonne(258,196,66,24)+W('M248 210H268M248 222H262M248 234H268M248 246H262','#c83a5a',2.500));
}
function tre(S){
  const f=S.st.f;let s=fond('cvD',12);
  s+=door(S,'ecl',12,146,48,172,1,'Écluses','#3a6a7a',NAC)+door(S,'coe',300,146,48,172,f.coe,'Cœur','#2a9aa0',NAC);
  s+=H('rideau',72,34,90,104,[0,1,2,3,4,5].map(i=>W(`M${80+i*15} 36V${110+(i*17)%22}`,'#8fa0c8',1.200)+[0,1,2,3,4].map(k=>C(80+i*15,48+k*16+(i&1?6:0),4,PC[(i+k*2)%6][0])).join('')).join('')+R(70,32,94,6,U('nacre'),2));
  /* coffre à perles */
  s+=H('coffre',176,92,114,122,R(180,196,106,18,U('nacre'),2,'stroke="#8a7c58" stroke-width="1.500"')+R(188,144,90,54,U('bronze'),5,'stroke="#2c200c" stroke-width="2.500"')+(f.coffre?R(194,140,78,12,'#0a0c14',3)+at(188,0,`<g ${A('coffre','esc-in')}>${P('M0 142Q2 104 45 104T90 142Z',U('bronze'),'stroke="#2c200c" stroke-width="2.500"')}</g>`):P('M188 146Q188 116 233 116T278 146Z',U('bronze'),'stroke="#2c200c" stroke-width="2.500"'))+(f.coffre?S.p.z.coffre.a:S.v.q.coffre.w).map((c,i,l)=>C(233+(i-(l.length-1)/2)*19,172,7.500,PC[c][0],'stroke="#2c200c" stroke-width="1.500"')).join(''))+loot(S,'cristal',233,134,1.050);
  /* dalles */
  let g=P('M96 244H264L330 414H30Z','#1c2438');for(let r=0;r<4;r++)for(let c=0;c<5;c++){const y=q=>244+[0,28,64,110,170][q],px=(q,k)=>{const t=(y(q)-244)/170;return(96-66*t)+k*(168+132*t)/5},p=[[r,c],[r,c+1],[r+1,c+1],[r+1,c]].map(([q,k])=>`${(px(q,k)+(k===c?1.500:-1.500)).toFixed(1)} ${(y(q)+(q===r?1.500:-1.500)).toFixed(1)}`).join('L');
    g+=P(`M${p}Z`,f.dalles?'#8fd8c8':['#7a94a8','#6a8498','#8aa4b4'][hash(r*5+c+9)*3|0])+at(((px(r,c)+px(r+1,c)+px(r,c+1)+px(r+1,c+1))/4).toFixed(1),((y(r)+y(r+1))/2).toFixed(1),SY[TY[hash(r*9+c*4)*5|0]]('#24384a'),(.68+r*.2).toFixed(2))}
  return s+H('dalles',64,244,228,170,g)+poisson(196,60,'#7ad0c0',.9);
}
function coe(S){
  const f=S.st.f,on=f.coeur;let s=fond('cvE',16)+C(180,150,150,U('glow'),on?'':'opacity=".25"');
  s+=door(S,'tre',12,146,48,172,1,'Perles','#4a5a86',NAC)+colonne(82,70,170)+colonne(290,70,170);
  s+=H('sphere',116,46,136,178,C(184,130,64,'#0a2a38','stroke="#c8a860" stroke-width="6"')+`<g ${on?'class="esc-flick"':''}>${C(184,130,50,on?'#8ff0e0':'#1c4a58')}${C(184,130,on?32:14,on?'#e8fffa':'#2a6a78')}</g>`+`<g ${on?'class="esc-spin" style="transform-origin:184px 130px"':''}>${E(184,130,62,20,'none','stroke="#e8c878" stroke-width="4"')}${E(184,130,20,62,'none','stroke="#e8c878" stroke-width="4"')}</g>`+P('M160 196H208L220 224H148Z',U('bronze'),'stroke="#2c200c" stroke-width="2"'));
  /* autel aux trois empreintes */
  const slot=(k,x,g,it)=>f[k]?at(x,256,`<g ${A(k,'esc-pose')}>${it}</g>`,.95):C(x,256,16,'#0a1a24','stroke="#e8d8a0" stroke-width="1.500"')+at(x,256,g,1);
  s+=H('autel',94,232,180,86,P('M100 238H268L276 318H92Z',U('nacre'),'stroke="#8a7c58" stroke-width="2.500"')+slot('perle2',132,C(0,0,8,'none','stroke="#8fa8b4" stroke-width="2"'),perle())+slot('trident2',184,W('M0 9V-3M-6 -8V-4Q-6 -2 0 -2T6 -4V-8M0 -3V-10','#8fa8b4',2),trident())+slot('cristal2',236,P('M0 -10L6 -3L4 9H-4L-6 -3Z','none','stroke="#8fa8b4" stroke-width="2"'),cristal())+W('M108 292q12 -9 24 0t24 0t24 0t24 0t24 0t24 0t14 0','#4f9ab0',3));
  return s+H('hippo',286,256,60,62,`<g class="esc-bob">${W('M318 262Q330 268 322 280T318 300Q318 312 308 308','#ffb347',7)}${W('M318 262L306 266','#ffb347',4.500)}${C(318,261,1.600,'#111')}${W('M326 272L334 268M328 280L336 280','#e8803c',3)}</g>`)+poisson(66,40,'#ff7a9a')+poisson(312,36,'#ffe08a',.8);
}

/* ---------- le lieu ---------- */
X.add('cite',{
  n:'Cité engloutie',d:'Une bulle d’air, des ruines de nacre, et la mer tout autour. Réveillez le cœur de la cité pour la faire remonter. Cinq salles.',
  start:'La capsule s’est posée sous un dôme, au fond de la mer. Elle n’a plus de quoi remonter, et l’air se fait rare.',out:'La surface !',win:'La cité a refait surface !',
  rooms:[['dom','Dôme d’arrivée','sous le dôme d’arrivée','Le dôme. Des poissons vous regardent comme au spectacle.',dom],['pla','Place du Triton','sur la place du Triton','La place. Une statue semble attendre un signal.',pla],['ecl','Salle des écluses','dans la salle des écluses','La salle des écluses. L’eau gronde derrière les murs.',ecl],['tre','Salle des perles','dans la salle des perles','La salle des perles. Le sol est gravé de signes.',tre],['coe','Cœur de la cité','au cœur de la cité','Le cœur de la cité, une sphère immense.',coe]],
  floors:[['Palais',['tre','coe']],['Ville basse',['pla','ecl']],['Dôme',['dom']]],
  items:{conque:['Grande conque',conque()],perle:['Perle de lune',perle()],trident:['Petit trident',trident()],cristal:['Cristal de mer',cristal()]},
  enig:{
    air:{t:'tuyaux',title:'L’arrivée d’air',liq:'#bff4ff'},
    signal:{t:'signal',title:'Le message des méduses',lamp:'#ffb0ec',no:'Les méduses frémissent et recommencent.'},
    ecluses:{t:'ecluses',title:'Les vannes de la cité'},
    coffre:{t:'master',title:'Le coffre aux perles',col:PC,tok:c=>pearl(c)},
    dalles:{t:'dalles',title:'Traverser jusqu’en haut',sy:TY,nm:TN}
  },
  papers:{
    tablette:()=>['Tablette des lumières',`<p>« Quand le Triton souffle, les méduses parlent en éclats de lumière. »</p>${X.morse()}`],
    fresque:S=>{const s=S.p.z.dalles.s,a=S.p.L<2?s:s.slice().reverse();return['Fresque de la place',`<p>« Vers le cœur, marche sur les signes dans l’ordre, et recommence jusqu’au bout. »</p>${row(a.map(i=>TY[i]),'#1f6a7a')}<p>${S.p.L<2?'La fresque se lit de gauche à droite.':'Une note, gravée dessous : <b>« Ici, on lit dans le sens du courant : de droite à gauche. »</b>'}</p>`]}
  },
  goals:[
    {k:'air',r:'dom',h:'air',m:'L’air siffle dans le dôme, et la porte de nacre se déverrouille.',n:'vapeur',s:['L’air arrive mal. Une grosse conduite de bronze, à droite du dôme, est déréglée.']},
    {k:'t_conque',r:'dom'},
    {k:'pla',r:'dom',h:'d-pla',if:f=>f.air,m:'Des colonnes, du corail, et une statue verte.',n:'porte',s:['L’air a débloqué une porte.','Touchez la porte de droite du dôme.']},
    {k:'huitre',r:'pla',h:'huitre',if:f=>f.pla,m:'L’huître bâille, et découvre une perle.',n:'bois',s:['Une huître géante somnole sur la place.','Touchez l’huître.']},
    {k:'t_perle',r:'pla',if:f=>f.huitre},
    {k:'appel',r:'pla',h:'triton',if:f=>f.pla&&f.t_conque,run:S=>lose(S,'conque'),m:'Un son grave emplit la place. Des méduses arrivent et s’illuminent.',n:'vapeur',d:1100,s:['La statue tient sa main près de sa bouche, mais elle est vide.','Touchez la conque, puis la statue du Triton.']},
    {k:'signal',r:'pla',h:'meduses',if:f=>f.appel,m:'Les méduses dansent de joie, et la porte des écluses s’ouvre.',n:'carillon',s:['Les méduses envoient un message lumineux. La tablette du dôme aide à le lire.']},
    {k:'ecl',r:'pla',h:'d-ecl',if:f=>f.signal,m:'De grandes roues de bronze, et l’eau derrière les murs.',n:'porte',s:['Les méduses ont ouvert un passage.','Touchez la porte de droite de la place.']},
    {k:'ecluses',r:'ecl',h:'roues',if:f=>f.ecl,m:'L’eau baisse d’un coup. Au fond de la fosse, quelque chose brille.',n:'eau',d:1200,s:['Les roues commandent les bassins. Seuls ceux qui portent un trait rouge doivent l’atteindre.']},
    {k:'t_trident',r:'ecl',if:f=>f.ecluses},
    {k:'tre',r:'ecl',h:'d-tre',if:f=>f.ecluses,m:'L’eau s’est retirée du passage.',n:'porte',s:['La salle suivante n’est plus inondée.','Touchez la porte de droite de la salle des écluses.']},
    {k:'coffre',r:'tre',h:'coffre',if:f=>f.tre,m:'Le coffre s’ouvre sur un cristal vert.',n:'carillon',s:['Un coffre porte une suite de perles. À chaque essai, il dit ce qui est juste.']},
    {k:'t_cristal',r:'tre',if:f=>f.coffre},
    {k:'dalles',r:'tre',h:'dalles',if:f=>f.tre,m:'Vous avez traversé ! La porte du cœur s’illumine.',n:'fin',s:S=>['Certaines dalles s’enfoncent. La fresque de la place dit sur quels signes marcher.',...(S.p.L<2?[]:['La fresque se lit de droite à gauche.'])]},
    {k:'coe',r:'tre',h:'d-coe',if:f=>f.dalles,m:'Une sphère immense, endormie depuis des siècles.',n:'porte',s:['Les dalles ont débloqué la dernière porte.','Touchez la porte de droite de la salle des perles.']},
    {k:'perle2',r:'coe',h:'autel',if:f=>f.coe&&f.t_perle,run:S=>lose(S,'perle'),m:'La perle roule dans son empreinte.',n:'clef',s:['L’autel a trois empreintes : une ronde, une fourche et une pointue.','Touchez la perle, puis l’autel.']},
    {k:'trident2',r:'coe',h:'autel',if:f=>f.coe&&f.t_trident,run:S=>lose(S,'trident'),m:'Le trident se couche dans la pierre.',n:'clef',s:['L’autel a trois empreintes : une ronde, une fourche et une pointue.','Touchez le trident, puis l’autel.']},
    {k:'cristal2',r:'coe',h:'autel',if:f=>f.coe&&f.t_cristal,run:S=>lose(S,'cristal'),m:'Le cristal s’emboîte avec un tintement.',n:'clef',s:['L’autel a trois empreintes : une ronde, une fourche et une pointue.','Touchez le cristal, puis l’autel.']},
    {k:'coeur',r:'coe',h:'sphere',if:f=>f.perle2&&f.trident2&&f.cristal2,m:'Le cœur bat ! Toute la cité remonte vers la lumière. Retournez au dôme !',n:'fin',d:1500,s:['Les trois empreintes sont remplies.','Touchez la grande sphère.']},
    {k:'sortie',r:'dom',h:'go-dehors',if:f=>f.coeur,m:'Du sable, du soleil, et une mouette très étonnée.',n:'carillon',d:1500,s:['La cité est à la surface : sortez par la capsule, sous le dôme !']}
  ],
  spots:{
    capsule:'La capsule n’a plus d’énergie. Il faudrait que ce soit la cité qui remonte.','go-dehors':{goal:'sortie'},tablette:{paper:'tablette',say:'Une tablette de nacre, recopiée dans votre carnet.'},air:{z:'air',say:'Reliez l’arrivée d’air, à gauche, à la sortie, à droite.',done:'L’air circule bien.'},coquillage:'Un coquillage vide. On y entend la mer, ce qui n’étonne personne.','d-pla':{goal:'pla',if:f=>f.air,no:'La porte est tenue par la pression. Il faut d’abord rétablir l’air.'},
    triton:{goal:'appel',use:'conque',no:'Une statue de Triton. Sa main est levée, comme pour souffler dans quelque chose.',done:'Le Triton a retrouvé sa conque.'},meduses:{z:'signal',if:f=>f.appel,no:'Une méduse endormie, toute grise.',say:'Les méduses clignotent : éclats courts, éclats longs.',done:'Les méduses dansent.'},fresque:{paper:'fresque',say:'Une fresque, recopiée dans votre carnet.'},huitre:{goal:'huitre',done:'L’huître s’est rendormie, la bouche ouverte.'},'d-ecl':{goal:'ecl',if:f=>f.signal,no:'La porte ne s’ouvre qu’à la demande des méduses.'},
    bassins:(S,f)=>f.ecluses?'L’eau a trouvé son niveau.':'Des bassins, reliés par des vannes. Les roues les commandent.',roues:{z:'ecluses',say:'Ouvrez les vannes pour amener l’eau sur les traits rouges.',done:'Les roues tournent toutes seules.'},fosse:(S,f)=>f.ecluses?'La fosse est presque à sec.':'Une fosse pleine d’eau. On devine un objet, tout au fond.',crabe:'Le crabe marche de côté, l’air très occupé.',regle:'Une colonne graduée. L’eau est montée très haut, autrefois.','d-tre':{goal:'tre',if:f=>f.ecluses,no:'De l’eau suinte sous la porte : la salle d’à côté est inondée.'},
    rideau:'Un rideau de perles. Il tinte quand vous passez.',coffre:{z:'coffre',say:'Composez une suite de perles, puis touchez « Essayer ».',done:'Le coffre est ouvert.'},dalles:{z:'dalles',say:'Partez du bas. Une mauvaise dalle, et vous revenez au bord.',done:'Les dalles ne bougent plus.'},'d-coe':{goal:'coe',if:f=>f.dalles,no:'La porte est de l’autre côté des dalles.'},
    sphere:(S,f)=>{if(f.coeur)return'Le cœur bat, lent et régulier.';if(f.perle2&&f.trident2&&f.cristal2){X.go('coeur');return}return'Une sphère éteinte. L’autel, devant elle, porte trois empreintes.'},autel:(S,f,u)=>{const k={perle:'perle2',trident:'trident2',cristal:'cristal2'}[u];if(k){X.go(k);return}return u?'Cela n’entre dans aucune empreinte.':f.perle2&&f.trident2&&f.cristal2?'Les trois empreintes sont remplies. La sphère frémit.':'Un autel à trois empreintes : une ronde, une fourche et une pointue.'},hippo:'Un hippocampe. Il vous salue, très droit.'
  }
});
})();
