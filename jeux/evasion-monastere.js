/* Évasion, lieu « Monastère » : messages chiffrés et cloches. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.coffre)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,flame,lose,hash,floor,D}=X;
X.grad({moC:['#9fc4d8','#e8dcb8'],moS:['#7a6248','#2e2216'],moB:['#5e4a38','#1f160e'],moK:['#4a4a62','#16151f'],moT:['#8fb0cc','#f0d8a8'],moF:['#a8987c','#4a4030'],moP:['#c4b494','#8a7a5c']});
const DO={f:'#5a4a34',leaf:(y,w,h)=>P(`M0 ${y+h}V${y+22}Q0 ${y} ${w/2} ${y}T${w} ${y+22}V${y+h}Z`,'#6a4428','stroke="#24140a" stroke-width="2"')+W([1,2,3].map(i=>`M${w*i/4} ${y+8}V${y+h}`).join(''),'#24140a',1.600)+W(`M2 ${y+48}H${w-14}M2 ${y+h-34}H${w-14}`,'#1c1a1e',4)};
const mur=k=>R(0,0,360,320,U(k))+Array.from({length:8},(_,r)=>W(`M0 ${r*42+6}H360`,'#1c140c',1.400,'opacity=".28"')+[0,1,2,3,4].map(i=>W(`M${i*84+(r&1?42:0)} ${r*42+6}v42`,'#1c140c',1.400,'opacity=".28"')).join('')).join('')+floor('moF');
const arche=(x,w,y=60)=>P(`M${x} 250V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V250Z`,U('moC'))+P(`M${x} 250V${y+60}Q${x+w/2} ${y+90} ${x+w} ${y+56}V250Z`,'#7aa05a','opacity=".7"')+W(`M${x} 250V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V250`,'#d8c8a4',7);
const cierge=(x,y,h=20)=>R(x-3.500,y-h,7,h,'#f4ead0',1)+flame(x,y-h-1,.7);
const MOINE=(o={})=>P('M-26 36Q-28 6 -16 -12Q0 -36 16 -12Q28 6 26 36Z','#6a4a30','stroke="#2a1a0e" stroke-width="1.500"')+E(0,-6,11,14,'#e2b48c')+C(-4,-7,1.600,'#22160e')+C(4,-7,1.600,'#22160e')+W('M-4 2Q0 5 4 2','#8a3a2a',1.500)+P('M-15 -6Q-16 -28 0 -28T15 -6Q10 -18 0 -18T-15 -6Z','#5a3c24')+(o.b?P('M-10 0Q-8 18 0 19T10 0Q5 6 0 5T-10 0Z','#d8d4c8'):'')+W('M0 20V36','#c9b48a',2);
const grille=()=>R(-14,-14,28,28,'#7a4a28',2,'stroke="#2a160a" stroke-width="1.500"')+[[-9,-9],[3,-5],[-3,3],[7,7]].map(([x,y])=>R(x-3,y-3,6,6,'#1c0e06')).join('');
const signet=()=>P('M-7 -17H7V17L0 10L-7 17Z','#8c2b34','stroke="#3a0c14" stroke-width="1.200"')+W('M-3 -10H3M-3 -5H3M-3 0H3','#ffe0a8',1.500);
const VC=[['#2a2c3a','vide'],['#d04a42','rouge'],['#3f78c8','bleu'],['#e8b83c','or']];
const BC=['#c9a03c','#b8862e','#a8743c','#c98a52','#8a6a34'];

function clo(S){
  const f=S.st.f,op=f.melodie;let s=mur('moP')+[-20,92,204,316].map(x=>arche(x,64)).join('')+R(0,250,360,68,'#a89878')+W('M0 250H360M0 284H360','#6a5c44',2);
  s+=D.g(S,'scr',f.scr,'Scriptorium','#7a6248',DO)+D.d(S,'cha',f.cha,'Chapelle','#4a4a62',DO);
  s+=H(op?'go-dehors':'portail',118,92,124,226,P('M118 318V152Q118 92 180 92T242 152V318Z','#8a7a5c','stroke="#4a3e2a" stroke-width="2"')+P('M130 318V156Q130 104 180 104T230 156V318Z',op?U('aube'):'#5a3a22')+(op?C(210,140,11,'#fff6d8')+P('M130 262Q156 244 184 256T230 250V318H130Z','#7aa05a')+P('M160 318L174 262H186L204 318Z','#e0d0a4'):W('M147 114V318M163 106V318M180 104V318M197 106V318M213 114V318','#2a180c',2)+R(130,160,100,8,'#24221e')+R(130,270,100,8,'#24221e')+C(196,218,7,'none','stroke="#24221e" stroke-width="3"')));
  s+=H('puits',66,238,66,80,P('M72 318V278H126V318Z','#9a8c70','stroke="#4a3e2a" stroke-width="2"')+W('M72 292H126M72 305H126M90 278V292M108 292V305','#4a3e2a',1.200)+W('M76 278V244M122 278V244M70 246H128','#6a4428',5)+W(`M99 246V${f.puits?270:264}`,'#c9b48a',2)+(f.puits?'':R(92,264,14,11,'#8a5a34',2,'stroke="#2a180c" stroke-width="1.200"')))+loot(S,'cles',99,274,.9);
  s+=H('statue',240,214,52,104,R(248,284,38,34,'#b0a284',2,'stroke="#5a4e38" stroke-width="1.500"')+at(267,252,`<g style="filter:grayscale(1)">${MOINE()}</g>`,.88));
  return s+H('chatm',176,290,56,30,W('M222 310Q236 306 228 294','#c8783c',4)+E(204,310,19,8,'#c8783c')+C(188,305,7,'#c8783c')+P('M183 301L182 293L188 299ZM193 301L195 293L188 299Z','#c8783c')+W('M185 306Q186 307 187 306M190 306Q191 307 192 306','#3a1c08',1.200));
}
function scr(S){
  const f=S.st.f;let s=mur('moS')+D.haut('#2a1a0e',18);
  s+=D.g(S,'clo',1,'Cloître','#c4b494',DO)+D.d(S,'bib',f.bib,'Bibliothèque','#5e4a38',DO);
  s+=H('fenetre',146,34,68,96,P('M150 128V68Q150 36 180 36T210 68V128Z',U('moT'),'stroke="#2a1a0e" stroke-width="4"')+W('M180 36V128M150 84H210M150 106H210','#2a1a0e',2));
  s+=H('avis',78,64,50,62,D.note(82,68,42,54,-3));
  s+=H('roue',104,176,86,142,P('M106 248L176 230L184 240L112 260Z','#8a5a34','stroke="#2a160a" stroke-width="1.500"')+R(114,256,8,62,'#5a3a22')+R(168,240,8,78,'#5a3a22')+at(144,218,C(0,0,26,U('laiton'),'stroke="#5a3508" stroke-width="2"')+C(0,0,18,'#e4cd9a')+C(0,0,9,U('laiton'))+W(Array.from({length:13},(_,i)=>{const a=i*.483;return`M${(Math.cos(a)*20).toFixed(1)} ${(Math.sin(a)*20).toFixed(1)}L${(Math.cos(a)*24).toFixed(1)} ${(Math.sin(a)*24).toFixed(1)}`}).join(''),'#5a3508',1.300)));
  s+=R(206,196,74,60,'#5a3a22',3,'stroke="#24140a" stroke-width="2"')+D.niche(S,'cesar',212,201,62,50,f.cesar,R(0,201,62,50,'#7a5232',2)+[0,1,2].map(i=>R(12+i*14,216,11,15,'#f4ead0',1.500)).join('')+C(31,240,3,U('laiton')),'grille');
  s+=H('encre',206,258,74,60,D.table(206,276,74)+P('M224 276L228 262H242L246 276Z','#1c1c2a')+W('M240 262Q256 240 266 238','#f4ecd8',3)+R(252,270,22,5,U('pap'),1));
  return s+H('moine',66,214,40,104,at(86,280,MOINE({b:1}),1.050));
}
function bib(S){
  const f=S.st.f;let s=mur('moB')+R(66,22,228,150,'#3a2414',3,'stroke="#160c06" stroke-width="3"');
  s+=D.g(S,'scr',1,'Scriptorium','#7a6248',DO);
  s+=H('rayons',70,26,220,142,[0,1,2].map(r=>R(70,66+r*48,220,5,'#5a3a22')+Array.from({length:16},(_,i)=>{const h=26+hash(i+r*23)*12;return R(74+i*13.300,66+r*48-h,11.500,h,['#7a2a2a','#4a5a3a','#6a4a2a','#3a4a6a','#8a6a34'][hash(i*5+r*3)*5|0],1,'stroke="#0006"')+W(`M${75+i*13.300} ${66+r*48-h*.75}h9.500`,'#d9a441',1.300)}).join('')).join(''));
  s+=H('lutrin',76,190,86,128,R(115,236,8,72,'#6a4428')+P('M96 318H142L130 306H108Z','#6a4428')+P('M80 206L158 196L162 228L84 240Z','#5a3a22')+P('M84 204Q100 196 119 204Q138 192 154 196V224Q138 220 120 232Q100 224 86 234Z',U('pap'),'stroke="#7a5a30" stroke-width="1.300"')+W('M120 204V232','#7a5a30',1.200)+(f.grillep?`<g opacity=".9">${R(127,202,22,20,'#7a4a28',1)}${R(131,206,4,4,U('pap'))}${R(140,212,4,4,U('pap'))}</g>`:W('M92 210H112M92 216H112M92 222H110M128 206H148M128 212H148M128 218H146','#7a6248',1.400)));
  s+=H('grosl',186,226,100,92,D.table(188,262,96)+P('M196 262V244Q216 234 236 246Q256 234 276 244V262Z',U('pap'),'stroke="#5a2a1c" stroke-width="3"')+W('M236 246V262M204 250H228M204 255H228M244 250H268M244 255H268','#7a6248',1.200))+(f.signet_?at(262,242,signet(),.6):'');
  s+=R(206,186,62,40,'#3a2414',2,'stroke="#160c06" stroke-width="2"')+D.niche(S,'livre',211,189,52,34,f.livre,R(0,189,52,34,'#7a2a2a',2)+at(26,206,SY.clef('#d9a441'),1.200),'clec');
  return s+H('echelle',306,120,42,198,W('M312 318L322 124M342 318L336 124','#8a6238',5)+W([0,1,2,3,4,5].map(i=>`M${314+i*1.600} ${290-i*30}H${340-i}`).join(''),'#8a6238',4));
}
function cha(S){
  const f=S.st.f;let s=mur('moK')+(f.motif?P('M180 90L92 420H268Z','#ffe9a8','opacity=".16"'):'');
  s+=D.g(S,'clo',1,'Cloître','#c4b494',DO)+D.d(S,'tou',f.tou,'Clocher','#8fb0cc',DO);
  s+=H('vitrail',126,24,108,140,P('M130 162V84Q130 26 180 26T230 84V162Z','#1c1a24','stroke="#0a0a10" stroke-width="5"')+Array.from({length:24},(_,i)=>{const c=i%4,r=i/4|0,v=(i*7+r*3)%4;return R(140+c*20,50+r*18,18,16,f.motif||c<2?VC[v][0]:'#2a2c3a',2)}).join('')+W('M180 26V162','#0a0a10',3));
  s+=H('autel',104,214,152,104,R(108,232,144,86,'#6a6a80',3,'stroke="#24243a" stroke-width="2"')+R(102,224,156,10,'#e8e0cc',2)+P('M150 234H210V272L180 284L150 272Z','#8c2b34')+at(180,254,SY.soleil('#ffe08a'),1.500))+cierge(118,224,24)+cierge(242,224,24)+loot(S,'signet',180,212,1);
  s+=H('bancs',64,262,40,56,[0,1].map(i=>R(66+i*5,276+i*20,34,6,'#7a5232',1)+R(68+i*5,282+i*20,4,16,'#4a3018')+R(94+i*5,282+i*20,4,16,'#4a3018')).join(''));
  return s+H('tronc',262,254,32,64,R(266,270,24,48,'#5a3a22',2,'stroke="#24140a" stroke-width="2"')+R(272,278,12,3,'#120a06')+R(264,264,28,7,'#7a5232',1));
}
function tou(S){
  const f=S.st.f;let s=R(0,0,360,320,U('moT'))+P('M0 250Q60 214 120 238T240 226T360 240V320H0Z','#7a9a6a')+P('M0 276Q80 248 170 270T360 262V320H0Z','#5a7a4a')+P('M0 0H360V40L180 4L0 40Z','#5a3a22')+[0,120,240,352].map(x=>R(x-6,0,16,318,'#b0a284')+W(`M${x-6} 60H${x+10}M${x-6} 130H${x+10}M${x-6} 200H${x+10}`,'#6a5c44',1.300)).join('')+R(0,262,360,56,'#b0a284')+W('M0 262H360M0 290H360','#6a5c44',2)+floor('moF');
  s+=D.g(S,'cha',1,'Chapelle','#4a4a62',DO);
  s+=H('cloches',72,46,224,166,R(70,54,228,10,'#5a3a22',2)+[0,1,2,3,4].map(i=>{const k=1.050-i*.120;return at(94+i*45,66,`<g ${A('melodie','esc-shake')}>${W('M0 0V14','#5a3a22',4)}<g transform="translate(0 14) scale(${k})">${P('M-19 46Q-12 36 -12 18Q-12 0 0 0T12 18Q12 36 19 46Z',BC[i],'stroke="#3a2208" stroke-width="1.500"')}${C(0,50,5,'#3a2208')}</g></g>`)+W(`M${94+i*45} 116V${190+(i&1)*10}`,'#c9b48a',2)+C(94+i*45,192+(i&1)*10,4,'#8c2b34')}).join(''));
  s+=H('sonneur',226,206,60,112,at(256,284,MOINE({b:1}),1)+R(238,314,36,4,'#3a2414'));
  return s+H('pigeon',118,232,50,32,E(142,252,14,8,'#8a94a8')+C(153,244,5.500,'#6a7488')+P('M158 244L164 246L158 247Z','#e0963c')+W('M138 259V263M145 259V263','#e0963c',1.600)+W('M130 252L120 256','#6a7488',4));
}
X.add('monastere',{
  n:'Monastère',d:'Les moines ont fait vœu de silence, et le portail ne s’ouvre qu’au son des cloches. Tout est écrit… en code. Cinq salles.',
  start:'Le portail du cloître se referme. Un moine pose un doigt sur ses lèvres et s’en va.',out:'Les cloches vous saluent !',win:'Le portail s’est ouvert !',
  rooms:[['clo','Cloître','dans le cloître','Le cloître. Un chat dort au soleil.',clo],['scr','Scriptorium','au scriptorium','Le scriptorium. On n’entend que les plumes.',scr],['bib','Bibliothèque','dans la bibliothèque','La bibliothèque. Des siècles de cuir et de poussière.',bib],['cha','Chapelle','dans la chapelle','La chapelle. Le grand vitrail est à moitié éteint.',cha],['tou','Clocher','dans le clocher','Le clocher. La vue est superbe, le vent aussi.',tou]],
  floors:[['Sommet',['tou']],['Étage',['scr','bib']],['Rez-de-chaussée',['clo','cha']]],
  items:{cles:['Clé du scriptorium',key('#aeb9c2')],grille:['Grille percée',grille()],signet:['Signet brodé',signet()],clec:['Clé du clocher',key('#f0c550')]},
  enig:{
    cesar:{t:'cesar',title:'La roue des lettres'},
    cardan:{t:'cardan',title:'Lire à travers la grille'},
    motif:{t:'motif',title:'Le vitrail',col:VC,lead:'#0a0a10',rx:2},
    livre:{t:'livre',title:'Trois nombres pour un mot'},
    melodie:{t:'melodie',title:'Sonner l’office',v:'Écouter le sonneur',key:i=>R(-25,0,50,86,'#ffffff10',8)+W('M0 4V16','#5a3a22',4)+at(0,16,P('M-19 46Q-12 36 -12 18Q-12 0 0 0T12 18Q12 36 19 46Z',BC[i],'stroke="#3a2208" stroke-width="1.500"')+C(0,50,5,'#3a2208'),1.050-i*.080)}
  },
  papers:{
    avis:S=>['Avis aux copistes',`<p>« ${X.PZ.cesar.rule(S.p.z.cesar)} »</p><p>« Les messages donnent des chiffres, écrits en toutes lettres. »</p>`],
    regleg:S=>['Au dos de la grille',`<p>« ${X.PZ.cardan.rule(S.p.z.cardan)} »</p>`],
    signetp:S=>['Le signet brodé',`<p>« ${X.PZ.livre.rule(S.p.z.livre)} »</p><p>${S.p.z.livre.c.map(c=>`<b>${X.PZ.livre.ref(S.p.z.livre,c)}</b>`).join('<br>')}</p>`]
  },
  goals:[
    {k:'puits',r:'clo',h:'puits',m:'Vous remontez le seau. Au fond : une clé.',n:'eau',s:['Dans le cloître, quelque chose pend au bout d’une corde.','Remontez le seau du puits.']},
    {k:'t_cles',r:'clo',if:f=>f.puits},
    {k:'scr',r:'clo',h:'d-scr',if:f=>f.t_cles,run:S=>lose(S,'cles'),m:'Le scriptorium vous est ouvert. Chut.',n:'porte',s:['La clé du puits porte une plume gravée.','Touchez la clé, puis la porte de gauche du cloître.']},
    {k:'cesar',r:'scr',h:'roue',if:f=>f.scr,m:'Les bons chiffres ! Un coffret s’ouvre, et la bibliothèque se déverrouille.',n:'clef',s:['La roue du scriptorium sert à lire les messages. L’avis au mur dit comment la régler.']},
    {k:'t_grille',r:'scr',if:f=>f.cesar},
    {k:'bib',r:'scr',h:'d-bib',if:f=>f.cesar,m:'La bibliothèque s’ouvre dans un nuage de poussière.',n:'porte',s:['Le coffret a déverrouillé la bibliothèque.','Touchez la porte de droite du scriptorium.']},
    {k:'grillep',r:'bib',h:'lutrin',if:f=>f.bib&&f.t_grille,run:S=>{lose(S,'grille');X.look('regleg')},m:'La grille percée s’ajuste exactement sur la page.',n:'bois',s:['Le livre du lutrin est couvert de lettres sans queue ni tête.','Touchez la grille percée, puis le lutrin.']},
    {k:'cardan',r:'bib',h:'lutrin',if:f=>f.grillep,m:'Les quatre signes sont justes. Au loin, la porte de la chapelle grince.',n:'carillon',s:['La grille montre un mot à la fois. Tournez-la quatre fois.']},
    {k:'cha',r:'clo',h:'d-cha',if:f=>f.cardan,m:'La chapelle est fraîche et sombre.',n:'porte',s:['Les signes du lutrin ont ouvert une porte du cloître.','Touchez la porte de droite du cloître.']},
    {k:'motif',r:'cha',h:'vitrail',if:f=>f.cha,m:'La lumière traverse le vitrail et se pose sur l’autel.',n:'carillon',s:['Le vitrail de la chapelle est à moitié éteint. Complétez-le.']},
    {k:'t_signet',r:'cha',if:f=>f.motif},
    {k:'signet_',r:'bib',h:'grosl',if:f=>f.t_signet,run:S=>{lose(S,'signet');X.look('signetp')},m:'Le signet se glisse dans le gros livre. Il porte des suites de trois nombres.',n:'bois',s:['Un signet brodé sert dans un livre.','À la bibliothèque, touchez le signet, puis le gros livre de la table.']},
    {k:'livre',r:'bib',h:'grosl',if:f=>f.signet_,m:'Au dernier mot, un panneau s’ouvre derrière le livre.',n:'clef',s:['Le signet donne la page, la ligne et le mot. Il suffit de les trouver dans le gros livre.']},
    {k:'t_clec',r:'bib',if:f=>f.livre},
    {k:'tou',r:'cha',h:'d-tou',if:f=>f.t_clec,run:S=>lose(S,'clec'),m:'Cent vingt marches plus haut…',n:'porte',s:['La clé dorée porte une cloche.','Dans la chapelle, touchez la clé, puis la porte de droite.']},
    {k:'melodie',r:'tou',h:'cloches',if:f=>f.tou,m:'L’air résonne dans toute la vallée. En bas, le portail s’ouvre !',n:'fin',d:1300,s:['Le portail obéit aux cloches. Le sonneur connaît l’air.']},
    {k:'sortie',r:'clo',h:'go-dehors',if:f=>f.melodie,m:'Le moine vous fait signe de la main. Il sourit.',n:'carillon',d:1500,s:['Le portail du cloître est ouvert : sortez !']}
  ],
  spots:{
    portail:'Le portail n’a ni poignée ni serrure. Au-dessus : « Il s’ouvre au chant du bronze. »','go-dehors':{goal:'sortie'},puits:{goal:'puits',done:'Le seau est vide, et l’eau très froide.'},statue:'Un saint de pierre, un doigt sur la bouche.',chatm:'Le chat du monastère. Lui seul a le droit de ronronner.','d-scr':{goal:'scr',use:'cles',no:'Une porte à la serrure ouvragée. Il faut une clé.'},'d-cha':{goal:'cha',if:f=>f.cardan,no:'Quatre signes effacés sur la porte de la chapelle. Le lutrin de la bibliothèque doit les connaître.'},
    fenetre:'La lumière du nord : la meilleure pour écrire.',avis:{paper:'avis',say:'Un avis aux copistes, recopié dans votre carnet.'},roue:{z:'cesar',say:'Réglez la petite roue, puis traduisez le message rouge.',done:'Le message est déchiffré.'},encre:'Une plume d’oie et de l’encre de noix.',moine:'Le copiste lève un sourcil. C’est sa façon de crier.','d-bib':{goal:'bib',if:f=>f.cesar,no:'La bibliothèque est fermée. Un fil relie sa serrure au coffret à chiffres.'},
    rayons:'Des livres enchaînés aux étagères. On ne prête pas.',lutrin:(S,f,u)=>{if(f.cardan)return'Les quatre mots sont lus.';if(f.grillep){X.open('cardan','Quatre positions, quatre mots, puis leurs signes dans l’ordre.');return}if(u==='grille'){X.go('grillep');return}return u?'Cela ne s’ajuste pas à la page.':'Une page de lettres en désordre. Il manque quelque chose pour la lire.'},
    grosl:(S,f,u)=>{if(f.livre)return'Le gros livre a livré son secret.';if(f.signet_){X.open('livre','Trouvez chaque mot : page, ligne, mot.');return}if(u==='signet'){X.go('signet_');return}return u?'Ce n’est pas un marque-page.':'Un gros livre de mots de tous les jours. La trace d’un signet manquant y est restée.'},echelle:'L’échelle grince. Vous renoncez, par respect.',
    vitrail:{z:'motif',say:'Complétez la moitié droite du vitrail.',done:'Le vitrail est magnifique.'},autel:'Un autel de pierre, orné d’un soleil.',bancs:'Des bancs polis par mille ans de patience.',tronc:'« Pour la réparation du toit. » Vous regardez le toit. Vous donnez une pièce.','d-tou':{goal:'tou',use:'clec',no:'L’escalier du clocher est fermé à clé.'},
    cloches:{z:'melodie',say:'Écoutez le sonneur, puis rejouez l’air.',done:'Les cloches vibrent encore.'},sonneur:'Le sonneur montre ses oreilles, puis les cloches. Il a l’air un peu sourd.',pigeon:'Un pigeon. Il en a entendu d’autres.'
  }
});
})();
