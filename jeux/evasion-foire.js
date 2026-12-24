/* Évasion, lieu « Fête foraine » : cinq tableaux dans une fête abandonnée. À charger après evasion.js et les trois evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.glaces)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,key,lose,ri,sums,sumTxt}=X;
X.grad({foN:['#1a1440','#5a3a6a'],foP:['#2c3a5a','#0e1424'],foF:['#5a4a44','#1c1614'],foR:['#e0483c','#8c1c1c'],foJ:['#ffe08a','#d9902c'],foB:['#4a90d8','#1c4a80'],foM:['#8a5a34','#3a2010'],miroir:['#dff2fb','#7fa8c0'],aubeF:['#ffc890','#8fb4e0']});

/* ---------- outils du lieu ---------- */
const LC=['#ff5a7a','#5fd4ff','#ffe08a','#7dff9a','#ff9a3c'];
const guirl=(y,on=1)=>W(`M0 ${y}Q90 ${y+34} 180 ${y}T360 ${y}`,'#1c1428',2)+Array.from({length:17},(_,i)=>{const x=10+i*21.2,u=x<180?x/180:(x-180)/180,yy=y+(x<180?1:-1)*34*2*u*(1-u);return C(x.toFixed(1),(yy+5).toFixed(1),4.200,on?LC[i%5]:'#3a3448',on&&i%4===0?'class="esc-twin"':'')}).join('');
const nuit=()=>R(0,0,360,320,U('foN'))+Array.from({length:26},(_,i)=>C((hash(i)*360).toFixed(0),(hash(i*3+1)*150).toFixed(0),(.6+hash(i+5)).toFixed(1),'#fff',i%6?'':'class="esc-twin"')).join('')+floor('foF');
/* chapiteau rayé, de base large w au niveau y */
const tente=(x,y,w,h,c)=>P(`M${x} ${y}L${x+w/2} ${y-h}L${x+w} ${y}Z`,'#f4ecd8')+[0,2,4].map(i=>P(`M${x+w*i/5} ${y}L${x+w/2} ${y-h}L${x+w*(i+1)/5} ${y}Z`,c)).join('')+[0,1,2,3,4].map(i=>C(x+w*(i+.5)/5,y,w/10,i&1?'#f4ecd8':c)).join('');
const RID={f:'#2a1420',leaf:(y,w,h)=>R(0,y,w,h,U('foR'))+[0,2,4].map(i=>R(w*i/6+2,y,w/6,h,'#f4ecd8',0,'opacity=".9"')).join('')+R(0,y,w,8,U('laiton'))};
const VN=['les ballons','les fanions','les lampions'];
const balloon=(x,y,c)=>W(`M${x} ${y+12}q-3 10 1 20`,'#f4ecd8',1)+E(x,y,9,11,c)+E(x-3,y-4,2,3,'#fff','opacity=".6"');
/* clown du palais des glaces : ballon, fleur, étoile, pied levé, chacun à droite (1) ou à gauche (−1) */
const clown=([b,f,o,p])=>W(`M${b*13} 4L${b*22} -8V-30`,'#f4ecd8',2)+E(b*22,-41,9,11,'#ff5a7a')+E(b*22-3,-45,2,3,'#fff','opacity=".6"')+W(`M${-b*12} 4L${-b*21} 14`,'#3f78c8',6)+W(`M${b*12} 4L${b*21} -8`,'#3f78c8',6)
  +W(`M${-p*6} 28V46H${-p*13}`,'#e0483c',6)+W(`M${p*6} 28L${p*17} 36L${p*25} 28`,'#e0483c',6)+P('M-13 -6H13L16 30H-16Z',U('foJ'),'stroke="#6a3a10" stroke-width="1.500"')+C(0,6,2.500,'#e0483c')+C(0,17,2.500,'#e0483c')+P('M-14 -8L-7 -2L0 -8L7 -2L14 -8L0 -13Z','#fff')
  +C(0,-22,12,'#ffe6d0','stroke="#6a3a10" stroke-width="1"')+C(-12,-22,4.500,'#ff8a3c')+C(12,-22,4.500,'#ff8a3c')+C(0,-20,3.200,'#e0342c')+C(-o*4.500,-25,1.800,'#1c1420')+at(o*5,-25,P(X.star(5),'#3f5fd0'))+W('M-5 -14Q0 -10 5 -14','#c02a2a',2)
  +P('M-10 -32H10L6 -46H-6Z','#4a3a8a')+W('M-14 -32H14','#4a3a8a',4)+W(`M${f*7} -38L${f*13} -47`,'#4fa84a',2)+C(f*13,-49,4.500,'#ffe08a')+C(f*13,-49,1.800,'#e0483c');
/* chevaux de bois */
const HW=[['Le cheval blanc','le cheval blanc','du cheval blanc'],['Le cheval noir','le cheval noir','du cheval noir'],['Le cheval roux','le cheval roux','du cheval roux'],['Le cheval bleu','le cheval bleu','du cheval bleu'],['Le cheval doré','le cheval doré','du cheval doré']],HC=[['#f8f4ec','#d8a0b0'],['#3a3640','#c8ccd8'],['#b8683c','#5a2a14'],['#5a90d0','#f4ecd8'],['#e8b840','#a85a1c']];
const horse=i=>W('M4 -36V34','#e2ae4a',3.500)+W('M-13 10L-21 22L-15 28M-8 12L-6 26M12 10L20 20L15 28M8 12L4 26',HC[i][0],4.500)+P('M-18 -2Q-22 10 -10 13H10Q19 12 18 2Q22 -8 26 -14L30 -13Q31 -20 24 -25L22 -30L19 -25Q10 -20 6 -6Z',HC[i][0],'stroke="#0007" stroke-width="1.500"')+P('M19 -25Q8 -20 6 -5L1 -7Q5 -22 17 -28Z',HC[i][1])+P('M-18 -2Q-28 0 -26 13Q-20 10 -17 5Z',HC[i][1])+P('M-7 -6H8L5 4H-6Z','#d3423a')+C(23,-20,1.600,i===1?'#fff':'#1c1420');
const jeton=()=>C(0,0,14,U('laiton'),'stroke="#5a3508" stroke-width="2"')+C(0,0,10,'none','stroke="#5a3508" stroke-width="1.200"')+P(X.star(7),'#7a4f12');
const crank=()=>W('M-14 10H-2V-8H12',U('steel'),5)+R(8,-15,9,14,'#b3422e',3)+C(-14,10,4,U('steel'));
const tick=()=>`<g transform="rotate(-14)">${R(-17,-10,34,20,'#ffe08a',2,'stroke="#8a5a1c" stroke-width="1.500"')}${W('M-8 -10V10','#8a5a1c',1.500,'stroke-dasharray="2 3"')}${P(X.star(6),'#e0483c','transform="translate(5 0)"')}</g>`;
const fus=()=>R(-14,-6,28,12,'#dff2fb',4,'stroke="#6f98ad" stroke-width="1.500"')+R(-17,-7,8,14,U('laiton'),2)+R(9,-7,8,14,U('laiton'),2)+W('M-9 0q4 -5 9 0t9 0','#c8552c',1.600);
const lever=()=>W('M-10 14L6 -8',U('steel'),5)+C(8,-11,6.500,U('foR'))+R(-17,10,14,8,'#39424b',2);

/* ---------- tableaux ---------- */
function ent(S){
  const f=S.st.f,v=S.p.z.caisse.v,op=f.grille;let s=nuit()+guirl(24,f.lampes?1:0);
  /* grande grille */
  s+=H(op?'go-dehors':'porte',114,62,132,256,P('M118 318V130Q180 58 242 130V318Z',U('foM'),'stroke="#1c0f08" stroke-width="3"')+P('M130 318V138Q180 80 230 138V318Z',op?U('aubeF'):'#0a0814')+(op?C(200,170,12,'#fff6d8')+P('M130 262Q160 244 190 256T230 250V318H130Z','#4a6a4a')+P('M160 318L176 262H186L204 318Z','#c8a878'):W('M142 128V318M156 116V318M170 110V318M190 110V318M204 116V318M218 128V318M130 180H230M130 256H230',U('steel'),4)+R(168,206,24,22,U('laiton'),4)+C(180,216,3.500,'#3a2208')+W('M180 217V223','#3a2208',2.500))
    +R(120,86,120,22,U('foR'),5,'stroke="#ffe08a" stroke-width="2"')+T(180,102,'FÊTE FORAINE',12.500,'#ffe08a','font-weight="600"'));
  /* ce qui se compte */
  s+=H('ballons',10,54,100,66,Array.from({length:v[0]},(_,i)=>balloon(24+i*19,80+(i&1)*8,LC[i%5])).join(''));
  s+=H('fanions',250,54,104,34,W('M252 58H352','#f4ecd8',1.500)+Array.from({length:v[1]},(_,i)=>P(`M${256+i*19} 58H${270+i*19}L${263+i*19} 76Z`,LC[(i+2)%5])).join(''));
  s+=H('lampions',250,90,104,34,W('M252 92H352','#1c1428',1.500)+Array.from({length:v[2]},(_,i)=>W(`M${264+i*20} 92V97`,'#1c1428',1.500)+E(264+i*20,106,7,9,U('foJ'))+W(`M${258+i*20} 106H${270+i*20}`,'#b8602c',1.500)).join(''));
  /* guichet */
  s+=H('caisse',14,140,96,178,R(18,166,88,152,U('foB'),4,'stroke="#0c1c30" stroke-width="2"')+tente(12,168,100,30,'#e0483c')+R(28,186,68,50,'#120c1c',3)+R(24,236,76,8,U('laiton'),2)+R(36,206,52,30,'#8a929a',3,'stroke="#2a3038" stroke-width="2"')+R(42,211,40,10,'#0c1a14',1)+(f.caisse?R(38,234,48,8,'#2a3038',1):'')+T(62,276,'CAISSE',14,'#ffe08a','font-weight="600"')+W('M30 288H94M30 300H94','#1c3a60',2));
  s+=loot(S,'jeton',62,238,.95);
  s+=H('mot',250,246,42,46,`<g transform="rotate(-4 270 268)">${R(253,249,34,40,U('pap'),1.500)}${W('M258 257H282M258 264H278M258 271H282M258 278H274','#5a4020',1.600)}${C(270,251,2.300,'#cf4636')}</g>`);
  return s+door(S,'all',300,146,48,172,f.all,'Stands','#5a3a6a',RID);
}
function all(S){
  const f=S.st.f;let s=nuit()+guirl(20,1);
  s+=door(S,'ent',12,146,48,172,1,'Entrée','#3a2a5a',RID)+door(S,'man',300,146,48,172,f.man,'Manège','#a8485a',RID);
  /* chamboule-tout et peluches */
  s+=H('ours',74,56,100,92,R(76,84,96,60,'#2a1a34',3)+tente(72,86,104,28,'#4a90d8')+R(80,136,88,8,U('wood'),2)+at(102,122,`<g ${A('ours','esc-shake')}>${C(-8,-19,4,'#a8683c')}${C(8,-19,4,'#a8683c')}${C(0,-12,10,'#b8783c')}${E(0,5,10,11,'#b8783c')}${E(0,-9,4.500,3.500,'#f0d0a0')}${C(-4,-14,1.500,'#1c1014')}${C(4,-14,1.500,'#1c1014')}${C(0,-10,1.500,'#1c1014')}</g>`)+[[138,132],[150,132],[144,120]].map(([x,y])=>R(x-5,y-9,10,12,'#c9d4db',1,'stroke="#5a6070" stroke-width="1"')).join(''))+loot(S,'ticket',102,108,.9);
  s+=H('barbe',190,54,96,92,R(196,96,84,48,U('foR'),4)+R(196,92,84,8,'#f4ecd8',2)+[0,1,2].map(i=>W(`M${214+i*24} 92V74`,'#f4ecd8',2.500)+C(214+i*24,68,11,['#ffb0d0','#b0e0ff','#ffb0d0'][i])+C(208+i*24,72,7,['#ffb0d0','#b0e0ff','#ffb0d0'][i])).join('')+T(238,124,'BARBE À PAPA',10.500,'#ffe08a','font-weight="600"'));
  /* pêche aux canards */
  s+=H('canards',70,214,112,104,E(126,270,54,20,'#3a6a80','stroke="#8a5a34" stroke-width="7"')+E(126,268,46,13,U('eau'))+[[98,264],[126,270],[152,263]].map(([x,y],i)=>`<g class="esc-bob">${E(x,y,10,6,'#ffd23c')}${C(x+7,y-8,5.500,'#ffd23c')}${P(`M${x+12} ${y-9}l6 2l-6 2Z`,'#ff8a3c')}${C(x+8,y-9,1.200,'#111')}${i===1&&!f.canards?W(`M${x-4} ${y-5}V${y-14}h5v4`,'#d9a441',2.500):''}</g>`).join('')+W('M86 290V316M166 290V316','#5a3a1c',6))+loot(S,'manivelle',126,252,.95);
  /* limonaire */
  s+=H('limonaire',188,158,108,160,R(192,188,100,112,U('foB'),6,'stroke="#ffe08a" stroke-width="3"')+P('M188 190Q242 146 296 190Z',U('foR'),'stroke="#ffe08a" stroke-width="2.500"')+[0,1,2,3,4,5,6].map(i=>{const k=Math.abs(i-3)*6;return R(202+i*12,204+k,8,46-k,U('laiton'),3)+R(204+i*12,240,4,5,'#2a1808')}).join('')+R(200,256,84,26,'#f4ecd8',3)+[0,1,2,3,4].map(i=>C(212+i*15,269,4,LC[i])).join('')+C(212,310,9,'#5a3a1c')+C(272,310,9,'#5a3a1c')+(f.pose?at(290,240,`<g ${A('pose','esc-pose')}>${crank()}</g>`,.8):C(288,240,5,'#0c1420','stroke="#ffe08a" stroke-width="1.500"')));
  return s;
}
function man(S){
  const f=S.st.f,o=f.chevaux?S.p.z.chevaux.p:S.v.q.chevaux.o,n=o.length;let s=nuit();
  s+=door(S,'all',12,146,48,172,1,'Stands','#5a3a6a',RID)+door(S,'pal',300,146,48,172,f.pal,'Glaces','#7fa8c0',RID);
  /* grand manège */
  s+=tente(62,112,236,86,'#e0483c')+C(180,24,7,U('laiton'))+P('M180 20V4L202 11L180 17Z','#ffe08a')+R(76,118,208,120,'#3a1c34')+[0,1,2,3,4,5].map(i=>R(82+i*34,124,24,50,U('miroir'),12,'opacity=".25"')).join('')+R(66,236,228,18,U('laiton'),4)+R(74,254,212,14,U('foR'),3);
  s+=H('manege',70,120,220,134,o.map((k,i)=>at((180+(i-(n-1)/2)*(208/n)).toFixed(1),194,`<g ${A('chevaux','esc-in')}><g class="esc-bob"${f.chevaux?'':' style="animation:none"'}>${horse(k)}</g></g>`,n>4?.78:.92)).join(''));
  s+=H('socle',150,254,60,40,R(152,256,56,36,U('foM'),3,'stroke="#1c0f08" stroke-width="2"')+R(158,262,44,24,'#120a08',2)+at(158,0,`<g ${A('chevaux','esc-leaf',`transform:scaleX(${f.chevaux?.12:1})`)}>${R(0,262,44,24,'#8a5a34',2)}${C(37,274,2.500,U('laiton'))}</g>`))+loot(S,'levier',180,274,.9);
  s+=H('banc',72,276,66,42,R(74,290,62,6,U('wood'),2)+R(74,280,62,5,U('wood'),2)+W('M82 296V316M128 296V316','#2a3038',4))+H('affiche',228,274,56,44,R(230,276,52,40,'#f4e6c4',2,'stroke="#8a5a2c" stroke-width="2"')+T(256,294,'PALAIS',10,'#4a3a8a','font-weight="600"')+T(256,307,'1 ticket',10,'#4a3a8a'));
  return s;
}
function pal(S){
  const f=S.st.f;let s=R(0,0,360,320,U('foP'))+[0,1,2,3,4,5,6].map(i=>P(`M${i*60-30} 0L${i*60} 40L${i*60+30} 0Z`,i&1?'#4a3a8a':'#7a4a9a')).join('')+floor('foP');
  s+=door(S,'man',12,146,48,172,1,'Manège','#a8485a',RID)+door(S,'rou',300,146,48,172,f.rou,'Roue','#4a3a6a',RID);
  /* grandes glaces */
  s+=H('glaces',72,54,216,216,[0,1,2].map(i=>P(`M${76+i*72} 268V96Q${108+i*72} 48 ${140+i*72} 96V268Z`,U('miroir'),'stroke="#d9a441" stroke-width="4"')+at(108+i*72,190,clown([i&1?-1:1,1,i?-1:1,1]),1.050)+W(`M${86+i*72} 130L${104+i*72} 96M${90+i*72} 150L${116+i*72} 100`,'#fff',2.500,'opacity=".55"')).join('')+(f.glaces?C(180,180,70,U('glow')):''));
  s+=H('ombre',70,274,72,44,E(106,306,34,9,'#05070c','opacity=".6"')+W('M84 302q8 -14 18 -2','#c9d4db',2,'opacity=".4"'));
  s+=H('coffret',196,274,70,44,R(200,280,62,36,U('steel'),3,'stroke="#2a3038" stroke-width="2"')+R(207,287,48,22,'#10141c',2)+at(207,0,`<g ${A('glaces','esc-leaf',`transform:scaleX(${f.glaces?.12:1})`)}>${R(0,287,48,22,'#8a929a',2)}${P('M26 289L18 299H24L21 307L31 296H25Z','#ffc23c')}</g>`))+loot(S,'fusible',231,297,.95);
  return s;
}
function rou(S){
  const f=S.st.f,on=f.lampes,t=f.tourne;let s=nuit();
  s+=door(S,'pal',12,146,48,172,1,'Glaces','#7fa8c0',RID);
  /* grande roue */
  s+=H('roue',88,10,216,246,W('M196 130L150 300M196 130L242 300','#8a929a',9)+at(196,130,`<g ${A('tourne','esc-turn',`transform:rotate(${t?180:0}deg);--f:0deg`)}>${C(0,0,96,'none',`stroke="${on?'#ffb347':'#5a5468'}" stroke-width="5"`)+C(0,0,78,'none',`stroke="${on?'#ffb347':'#5a5468'}" stroke-width="2"`)+W([0,1,2,3].map(i=>{const a=i*Math.PI/4,x=(96*Math.cos(a)).toFixed(1),y=(96*Math.sin(a)).toFixed(1);return`M${x} ${y}L${-x} ${-y}`}).join(''),on?'#ffb347':'#5a5468',2)+(on?Array.from({length:16},(_,i)=>C((87*Math.cos(i*.3927)).toFixed(1),(87*Math.sin(i*.3927)).toFixed(1),3,LC[i%5],i%3?'':'class="esc-twin"')).join(''):'')}</g>`)+[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,x=196+96*Math.cos(a),y=130+96*Math.sin(a);return P(`M${(x-12).toFixed(1)} ${(y+3).toFixed(1)}H${(x+12).toFixed(1)}L${(x+9).toFixed(1)} ${(y+17).toFixed(1)}H${(x-9).toFixed(1)}Z`,LC[i%5])+W(`M${(x-12).toFixed(1)} ${(y+3).toFixed(1)}Q${x.toFixed(1)} ${(y-14).toFixed(1)} ${(x+12).toFixed(1)} ${(y+3).toFixed(1)}`,LC[i%5],2.500)}).join('')+C(196,130,10,U('laiton'))+(t?'':C(196,30,3,'#ffe08a','class="esc-twin"')))+loot(S,'cle',196,238,.95);
  /* tableau électrique */
  s+=H('tableau',284,176,68,142,R(288,180,60,96,U('steel'),4,'stroke="#2a3038" stroke-width="2.500"')+R(294,188,48,34,'#10141c',3)+[0,1,2].map(i=>C(304+i*14,205,5,on?'#ffe08a':f.plomb&&i<1?'#ffe08a':'#39424b')).join('')+R(298,232,40,16,'#10141c',2)+(f.plomb?at(318,240,`<g ${A('plomb','esc-pose')}>${fus()}</g>`,.9):R(302,235,32,10,'none',2,'stroke="#ffb347" stroke-width="1.500" stroke-dasharray="3 2"'))+R(312,276,12,42,'#39424b'));
  /* moteur */
  s+=H('moteur',66,264,96,54,R(70,276,88,42,U('foR'),5,'stroke="#3a0c0c" stroke-width="2"')+R(104,268,20,12,'#2a3038',2)+(t?at(114,258,`<g ${A('tourne','esc-pose')}>${W('M0 14L12 -6',U('steel'),5)}${C(13,-8,6,U('foJ'))}</g>`):C(114,274,4,'#0c0808'))+C(88,298,8,'#2a3038')+C(140,298,8,'#2a3038')+T(114,302,'MOTEUR',8.500,'#ffe08a'));
  s+=H('tabouret',222,276,54,42,E(249,284,20,5,'#8a5a34')+W('M236 288L230 316M262 288L268 316M249 289V316','#5a3a1c',4));
  return s;
}

/* ---------- le lieu ---------- */
X.add('foire',{
  n:'Fête foraine',d:'La grille s’est refermée sur une fête abandonnée, et les manèges se rallument tout seuls. Cinq tableaux.',
  start:'La grille claque derrière vous. Un rire, quelque part, et une ampoule qui s’allume.',out:'La fête est finie !',win:'Vous avez quitté la fête !',
  rooms:[['ent','Entrée de la fête','à l’entrée de la fête','L’entrée. La caisse est vide, enfin presque.',ent],['all','Allée des stands','dans l’allée des stands','L’allée des stands. Ça sent encore le sucre.',all],['man','Grand manège','au grand manège','Le grand manège. Les chevaux ont l’air vexés.',man],['pal','Palais des glaces','au palais des glaces','Le palais des glaces. Vous êtes très nombreux ici.',pal],['rou','Grande roue','à la grande roue','La grande roue. Quelque chose brille, tout en haut.',rou]],
  floors:[['Au bout de la fête',['rou']],['Attractions',['man','pal']],['Entrée',['ent','all']]],
  items:{jeton:['Jeton de cuivre',jeton()],manivelle:['Manivelle',crank()],ticket:['Ticket doré',tick()],levier:['Levier rouge',lever()],fusible:['Gros fusible',fus()],cle:['Clé de la grille',key('#f0c550')]},
  enig:{
    caisse:{t:'code',title:'La caisse du guichet',c:'#6a7480',ink:'#ffe08a',make:L=>sums([2+ri(4),2+ri(4),1+ri(4)],L),no:'Ding ! Mais le tiroir reste fermé.'},
    limonaire:{t:'melodie',title:'L’air du limonaire',key:i=>R(-24,4+i*4,48,106-i*4,LC[i],8,'stroke="#0006" stroke-width="2"')+R(-17,12+i*4,34,30,'#fff',6,'opacity=".3"'),v:'Écouter',top:()=>P('M50 170Q180 70 310 170Z',U('foR'),'stroke="#ffe08a" stroke-width="3"')+T(180,146,'LIMONAIRE',20,'#ffe08a','font-weight="600"'),no:'Pouêt. Reprenez depuis le début.'},
    chevaux:{t:'logique',title:'Replacer les chevaux',who:HW,tok:i=>at(0,0,horse(i),1)},
    glaces:{t:'glaces',title:'Le vrai clown',fig:clown,nm:['le ballon','la fleur du chapeau','l’étoile de l’œil','le pied levé'],w:'le vrai clown',no:'Bong ! C’était un reflet. Retour à la première salle.'},
    lampes:{t:'interr',title:'Rallumer la grande roue'}
  },
  papers:{mot:S=>['Mot du caissier',`<p>« Pour ne pas oublier le code de la caisse, il suffit de compter à l’entrée : »</p><ol>${S.p.z.caisse.ex.map(e=>`<li>${sumTxt(e,VN)}</li>`).join('')}</ol>`]},
  goals:[
    {k:'caisse',r:'ent',h:'caisse',m:'Ding ! Le tiroir s’ouvre : il reste un jeton.',n:'carillon',s:S=>['La caisse est fermée par un code. Le caissier a laissé un mot près de l’allée.',`À l’entrée, on compte ${S.p.z.caisse.v[0]} ballons, ${S.p.z.caisse.v[1]} fanions et ${S.p.z.caisse.v[2]} lampion${S.p.z.caisse.v[2]>1?'s':''}.`]},
    {k:'t_jeton',r:'ent',if:f=>f.caisse},
    {k:'all',r:'ent',h:'d-all',if:f=>f.t_jeton,run:S=>lose(S,'jeton'),m:'Le jeton tombe, le rideau se lève.',n:'porte',s:['L’allée des stands n’est pas gratuite.','Touchez le jeton, puis le rideau de droite.']},
    {k:'canards',r:'all',h:'canards',if:f=>f.all,m:'Un canard sur trois avait un crochet : une manivelle remonte !',n:'eau',s:['Un des canards du bassin ne flotte pas comme les autres.','Touchez le bassin aux canards.']},
    {k:'t_manivelle',r:'all',if:f=>f.canards},
    {k:'ours',r:'all',h:'ours',if:f=>f.all,m:'L’ours en peluche tenait un ticket doré.',n:'bois',s:['Un lot attend encore son gagnant.','Touchez l’ours du stand.']},
    {k:'t_ticket',r:'all',if:f=>f.ours},
    {k:'pose',r:'all',h:'limonaire',if:f=>f.t_manivelle,run:S=>lose(S,'manivelle'),m:'La manivelle est en place, le limonaire prend son souffle.',n:'clef',s:['Il manque une pièce au limonaire, sur le côté.','Touchez la manivelle, puis le limonaire.']},
    {k:'limonaire',r:'all',h:'limonaire',if:f=>f.pose,m:'La musique emplit la fête, et le rideau du manège se lève.',n:'fin',s:['Le limonaire joue un air, à vous de le rejouer.']},
    {k:'man',r:'all',h:'d-man',if:f=>f.limonaire,m:'Le grand manège vous attend.',n:'porte',s:['La musique a ouvert un passage.','Touchez le rideau de droite de l’allée.']},
    {k:'chevaux',r:'man',h:'manege',if:f=>f.man,m:'Les chevaux sont contents. Une trappe s’ouvre sous le manège.',n:'carillon',s:['Les chevaux de bois ne sont pas à leur place. Suivez les phrases.']},
    {k:'t_levier',r:'man',if:f=>f.chevaux},
    {k:'pal',r:'man',h:'d-pal',if:f=>f.man&&f.t_ticket,run:S=>lose(S,'ticket'),m:'Le ticket est avalé, le rideau s’écarte.',n:'porte',s:['Le palais des glaces coûte un ticket.','Touchez le ticket doré, puis le rideau de droite du manège.']},
    {k:'glaces',r:'pal',h:'glaces',if:f=>f.pal,m:'Vous voilà au bout du palais. Un coffret électrique s’ouvre.',n:'carillon',s:['Un seul clown est vrai, les autres sont des reflets. L’affiche montre lequel chercher.']},
    {k:'t_fusible',r:'pal',if:f=>f.glaces},
    {k:'rou',r:'pal',h:'d-rou',if:f=>f.glaces,m:'L’air frais, et une roue immense, toute noire.',n:'porte',s:['Vous avez trouvé la sortie du palais.','Touchez le rideau de droite du palais.']},
    {k:'plomb',r:'rou',h:'tableau',if:f=>f.rou&&f.t_fusible,run:S=>lose(S,'fusible'),m:'Le fusible est en place : le tableau grésille.',n:'clef',s:['Il manque une pièce au tableau électrique de la grande roue.','Touchez le fusible, puis le tableau.']},
    {k:'lampes',r:'rou',h:'tableau',if:f=>f.plomb,m:'Toute la grande roue s’illumine !',n:'fin',s:['Le tableau a du courant, mais ses lampes sont éteintes.']},
    {k:'tourne',r:'rou',h:'moteur',if:f=>f.lampes&&f.t_levier,run:S=>lose(S,'levier'),m:'La roue fait un demi-tour : une clé descend, accrochée à une nacelle.',n:'vapeur',d:1300,s:['Ce qui brille en haut de la roue descendrait, si la roue tournait.','Touchez le levier rouge, puis le moteur.']},
    {k:'t_cle',r:'rou',if:f=>f.tourne},
    {k:'grille',r:'ent',h:'porte',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'La grille s’ouvre en grand. Il fait presque jour.',n:'porte',s:['La clé de la roue ouvre la grande grille.','Retournez à l’entrée, touchez la clé, puis la grille.']},
    {k:'sortie',r:'ent',h:'go-dehors',if:f=>f.grille,m:'Derrière vous, les lumières s’éteignent une à une.',n:'carillon',d:1500,s:['La grille est ouverte : sortez !']}
  ],
  spots:{
    porte:{goal:'grille',use:'cle',no:'La grille est fermée par un gros cadenas doré.'},'go-dehors':{goal:'sortie'},ballons:(S)=>`Des ballons qui ne se dégonflent jamais. Vous en comptez ${S.p.z.caisse.v[0]}.`,fanions:'Des fanions de toutes les couleurs.',lampions:'Des lampions allumés. Par qui ?',caisse:{z:'caisse',say:'Une caisse fermée par un code.',done:'La caisse est vide, cette fois.'},mot:{paper:'mot',say:'Le mot du caissier, recopié dans votre carnet.'},'d-all':{goal:'all',use:'jeton',no:'« Un jeton par personne », dit la pancarte.'},
    ours:{goal:'ours',done:'L’ours a l’air soulagé.'},barbe:'La machine à barbe à papa tourne à vide.',canards:{goal:'canards',done:'Les canards font des ronds dans l’eau.'},limonaire:(S,f,u)=>{if(f.limonaire)return'Le limonaire ronronne.';if(f.pose){X.open('limonaire','Écoutez l’air, puis rejouez-le.');return}if(u==='manivelle'){X.go('pose');return}return u?'Cela ne va pas dans le trou de la manivelle.':'Un limonaire, un orgue de foire. Il lui manque sa manivelle.'},'d-man':{goal:'man',if:f=>f.limonaire,no:'Le rideau du manège ne se lève qu’en musique.'},
    manege:{z:'chevaux',say:'Échangez les chevaux jusqu’à respecter toutes les phrases.',done:'Les chevaux montent et descendent.'},socle:(S,f)=>f.chevaux?'La trappe est ouverte.':'Une trappe sous le manège, bien fermée.',banc:'Un banc tout collant.',affiche:'« Palais des glaces : 1 ticket. Perdez-vous en famille ! »','d-pal':{goal:'pal',use:'ticket',no:'Un vieux tourniquet attend un ticket.'},
    glaces:{z:'glaces',say:'Comparez chaque clown avec l’affiche.',done:'Les clowns vous saluent, tous du même côté.'},ombre:'Une ombre qui ne ressemble à personne.',coffret:(S,f)=>f.glaces?'Le coffret est ouvert.':'Un coffret électrique, fermé.','d-rou':{goal:'rou',if:f=>f.glaces,no:'Encore un miroir. La sortie est au bout du palais.'},
    roue:(S,f)=>f.tourne?'La roue s’est arrêtée au bon endroit.':'Tout en haut, quelque chose brille dans une nacelle.',tableau:(S,f,u)=>{if(f.lampes)return'Toutes les lampes sont allumées.';if(f.plomb){X.open('lampes','Allumez toutes les lampes.');return}if(u==='fusible'){X.go('plomb');return}return u?'Cela ne laisse pas passer le courant.':'Le tableau électrique de la roue. Il lui manque un fusible.'},
    moteur:(S,f,u)=>{if(f.tourne)return'Le moteur refroidit.';if(u==='levier'){if(f.lampes)X.go('tourne');else return'Le levier entre, mais le moteur n’a pas de courant.';return}return u?'Cela ne fera pas tourner la roue.':'Le moteur de la grande roue. Son levier a disparu.'},tabouret:'Le tabouret du forain. Encore tiède.'
  }
});
})();
