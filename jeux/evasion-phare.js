/* Évasion, lieu « Phare » : cinq étages d'un phare en pleine tempête. À charger après evasion.js, evasion-enigmes.js et evasion-enigmes2.js. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.signal)return;
const {U,R,C,E,P,W,T,H,at,A,hash,floor,door,loot,flame,key,gear,give,lose,clues}=X;
X.grad({phB:['#c9cfc8','#5f6b6a'],phC:['#d8c39a','#7a5f3c'],phM:['#9fb0b4','#39474c'],phV:['#a9c0cc','#3f5666'],phL:['#2a3f58','#0c1626'],phF:['#7a6248','#2a1f14'],orage:['#1c2a3c','#4a6078'],calme:['#ffd9a0','#6fa8c8'],houle:['#2f5a70','#0c2230'],rougeP:['#e0604c','#8c2418']});

/* ---------- outils du lieu ---------- */
const DOOR={f:'#3a2a1a',leaf:(y,w,h)=>R(0,y,w,h,'#3f6a78',3)+W([1,2,3].map(i=>`M${(w*i/4).toFixed(1)} ${y}V${y+h}`).join(''),'#24424c',2)+R(0,y+16,w,7,'#2a333b')+R(0,y+h-26,w,7,'#2a333b')};
const tower=k=>R(0,0,360,320,U(k))+[0,1,2,3,4,5,6,7,8].map(r=>W(`M0 ${r*36+8}Q180 ${r*36+20} 360 ${r*36+8}`,'#1c2628',1.300,'opacity=".28"')+[0,1,2,3,4,5].map(i=>W(`M${i*66+(r&1?33:0)} ${r*36+12}v34`,'#1c2628',1.300,'opacity=".2"')).join('')).join('')+P('M0 0H60Q22 160 60 320H0ZM360 0H300Q338 160 300 320H360Z','#0a1214','opacity=".28"')+floor('phF');
/* mer démontée, puis calmée une fois le phare rallumé ; boat : 0 rien, 1 bateau au loin, 2 bateau proche */
const sea=(x,y,w,h,f,boat=0)=>R(x,y,w,h,U(f.lampe?'calme':'orage'),4)+(f.lampe?C(x+w*.3,y+h*.42,h*.09,'#fff3c8'):`<g class="esc-twin">${W(`M${x+w*.72} ${y+3}l-6 ${h*.18}l7 1l-8 ${h*.2}`,'#fff6c0',2)}</g>`+W([0,1,2,3,4,5,6,7].map(i=>`M${(x+w*(.06+i*.125)).toFixed(1)} ${(y+h*(.05+hash(i+x)*.35)).toFixed(1)}l-3 ${(h*.13).toFixed(1)}`).join(''),'#c9dbe6',1,'opacity=".6"'))
  +P(`M${x} ${y+h}V${y+h*.62}q${w*.125} ${f.lampe?-3:-h*.1} ${w*.25} 0t${w*.25} 0t${w*.25} 0t${w*.25} 0V${y+h}Z`,U('houle'))+(boat?at(x+w*(boat>1?.6:.7),y+h*.66,P('M-15 0H15L10 8H-10Z','#b3422e')+R(-6,-9,11,9,'#f4ecd8',1)+W('M-1 -9V-20','#2a333b',2)+C(-1,-21,3,'#ffe08a','class="esc-twin"'),boat>1?1.500:.8):'')+W(`M${x} ${y+h*.82}q${w*.125} -5 ${w*.25} 0t${w*.25} 0t${w*.25} 0t${w*.25} 0`,'#fff',1.800,'opacity=".45"');
const FL=[['#d3423a','le rouge'],['#2f5fa8','le bleu'],['#f0c040','le jaune'],['#f4ecd8','le blanc'],['#3f9a5a','le vert']];
const flag=(i,s=1)=>at(0,0,W('M-22 -30V32','#8a5a34',4)+P('M-20 -28Q-2 -36 10 -27T30 -27V2Q12 8 2 2T-20 1Z',FL[i][0],'stroke="#0006" stroke-width="1.500"')+[C(4,-13,8,'#fff'),R(-20,-17,49,8,'#fff'),P('M-19 -27L28 1M28 -26L-19 0','none','stroke="#1c2628" stroke-width="5"'),R(0,-28,10,31,'#2f5fa8'),P('M-19 -27L6 -13L-19 0Z','#f0c040')][i],s);
const FW=FL.map(x=>['Le pavillon '+x[1].slice(3),'le '+x[1].slice(3),'du '+x[1].slice(3)]);
const HISSE={near:(a,b)=>`${a[0]} se hisse juste avant ou juste après ${b[1]}.`,far:(a,b)=>`${a[0]} et ${b[1]} ne se suivent pas.`,left:(a,b)=>`${a[0]} se hisse avant ${b[1]}.`,end:a=>`${a[0]} se hisse en premier ou en dernier.`,mid:a=>`${a[0]} ne se hisse ni en premier, ni en dernier.`,at:a=>`${a[0]} se hisse en premier.`};
const FC=[['#e0483c','rouge'],['#4a90e0','bleu'],['#f0c040','jaune'],['#3fb56f','vert'],['#e8eef2','blanc']],CW=FC.map(x=>['Le '+x[1],'le '+x[1],'du '+x[1]]);
const PRISE={near:(a,b)=>`${a[0]} et ${b[1]} vont dans deux prises voisines.`,far:(a,b)=>`${a[0]} et ${b[1]} ne sont pas voisins.`,left:(a,b)=>`${a[0]} a un numéro plus petit que ${b[1]}.`,end:a=>`${a[0]} va dans la première ou la dernière prise.`,mid:a=>`${a[0]} n’est ni en première, ni en dernière prise.`,at:a=>`${a[0]} va dans la prise 1.`};
const LM=[['la balise','de la balise',P('M-4 9L-3 -4H3L4 9Z','#e0604c')+C(0,-8,4,'#ffd36b')],['le rocher','du rocher',P('M-11 9L-6 -4L0 -9L6 -2L11 9Z','#8a9498')+W('M-11 10H11','#fff',2)],['l’îlot','de l’îlot',E(0,6,12,4,'#e0c98a')+W('M0 5Q1 -3 -1 -8','#6d4a24',2.500)+P('M-1 -8Q-10 -11 -10 -3Q-6 -7 -1 -8Q6 -13 9 -4Q4 -7 -1 -8Z','#4f9a4a')]];
const mass=i=>R(-15-i*.8,-13,30+i*1.600,30,U('steel'),5,'stroke="#20282e" stroke-width="2"')+C(0,-18,6,'none','stroke="#8b98a8" stroke-width="4"')+R(-9,-4,18,12,['#b3422e','#2f5fa8','#d9a441','#3f8a5a','#7a5aa0','#4a5763'][i],2);
const bar=()=>W('M-11 15L8 -9Q12 -15 6 -17','#c23a2c',5)+W('M-11 15l-4 -2M-11 15l0 3','#c23a2c',3);
const oil=()=>P('M-11 16V0Q-11 -5 -6 -6H4Q9 -5 9 0V16Z',U('cuivre'),'stroke="#4a2210" stroke-width="1.500"')+W('M-1 -6L13 -17','#c98a52',3)+W('M-11 2Q-18 5 -11 12','#c98a52',2.500);
const bulb=()=>P('M0 -17Q13 -16 12 -3Q11 4 5 8H-5Q-11 4 -12 -3Q-13 -16 0 -17Z','#fff6d0','stroke="#c9a03c" stroke-width="1.500"')+W('M-4 7L-3 -4L0 1L3 -4L4 7','#d9872e',1.600)+R(-6,8,12,9,U('steel'),2);

/* ---------- étages ---------- */
function bas(S){
  const f=S.st.f,o=S.p.z.pavillons.p.length;let s=tower('phB');
  /* porte de la mer */
  s+=H(f.lampe?'go-dehors':'porte',126,86,108,234,P('M128 318V146Q128 92 180 92T232 146V318Z','#4a3a28')+P('M137 318V148Q137 101 180 101T223 148V318Z',f.lampe?U('calme'):'#0a1218')+(f.lampe?P('M137 258H223V318H137Z',U('houle'))+at(182,262,P('M-24 0H24L16 12H-16Z','#b3422e')+R(-10,-14,18,14,'#f4ecd8',2)+W('M-1 -14V-32','#2a333b',2.500)+C(-1,-34,4,'#ffe08a'))+P('M150 318L164 282H196L210 318Z','#8a6a44'):'')
    +at(137,0,`<g ${A('*porte','esc-in',`transform:scaleX(${f.lampe?.14:1})`)}>${P('M0 318V148Q0 101 43 101T86 148V318Z','#3f6a78')}${W('M21 110V318M43 101V318M65 110V318','#24424c',2.500)}${R(0,150,86,8,'#2a333b')}${R(0,276,86,8,'#2a333b')}${C(70,216,5,U('laiton'))}</g>`)+(f.lampe?'':`<g class="esc-steam">${W('M140 312q10 -8 20 0t20 0t20 0t20 0','#cfe6ef',4,'opacity=".6"')}</g>`));
  s+=H('bouee',16,64,78,92,W('M55 58V76','#8a6a44',3)+C(55,108,27,'none','stroke="#f4ecd8" stroke-width="13"')+`<g>${[45,135,225,315].map(a=>`<g transform="rotate(${a} 55 108)">${R(76,101,13,14,'#d3423a',2)}</g>`).join('')}</g>`+W('M55 74A34 34 0 0 1 89 108M55 142A34 34 0 0 1 21 108','#8a6a44',2));
  /* coffre à pavillons */
  s+=H('pavillons',14,180,104,138,W('M24 190H108','#8a5a34',4)+Array.from({length:o},(_,i)=>at(34+i*(o>4?17:21),218,flag(i,.5))).join('')+R(18,254,94,62,U('wood'),4,'stroke="#2a1508" stroke-width="2"')+W('M18 274H112','#2a1508',2)+(f.pavillons?R(26,260,78,14,'#120a06',2):R(58,266,14,16,U('laiton'),2)))+loot(S,'pied',65,264,.95);
  s+=H('affiche',242,70,50,72,R(244,72,46,68,U('pap'),2)+R(248,77,38,22,'#dfe9ee')+at(262,92,flag(0,.32))+at(278,92,flag(1,.32))+W('M250 108H284M250 116H284M250 124H276M250 132H280','#7a6a4a',1.500));
  s+=H('cordages',242,250,52,68,[0,1,2].map(i=>E(268,304-i*13,23-i*2,10,'none','stroke="#b8935c" stroke-width="7"')).join('')+W('M286 288Q296 262 282 250','#b8935c',5));
  s+=door(S,'cui',300,146,48,172,f.cui,'Logis','#d8c39a',DOOR);
  if(!f.cui)s+=`<g pointer-events="none">${W('M298 178L350 204M298 262L350 232','#8a5a34',11)}${[[302,180],[346,202],[302,260],[346,234]].map(([x,y])=>C(x,y,2,'#2a333b')).join('')}</g>`;
  return s+at(118,70,W('M0 -16V-6','#2a333b',2)+flame(0,8,.9));
}
function cui(S){
  const f=S.st.f;let s=tower('phC');
  s+=door(S,'bas',12,146,48,172,1,'Entrée','#c9cfc8',DOOR)+door(S,'mac',300,146,48,172,f.mac,'Machines','#9fb0b4',DOOR);
  s+=H('hublot',146,34,70,66,C(181,67,31,U('laiton'))+`<g clip-path="${U('ph-hub')}">${sea(155,41,52,52,f)}</g>`);
  s+=H('morse',70,48,62,78,R(72,50,58,74,U('pap'),2)+[0,1,2,3,4,5].map(i=>C(80,62+i*10,2.200,'#5a3a18')+W(`M86 ${62+i*10}h${i&1?10:4}M104 ${62+i*10}h${i&2?12:5}`,'#5a3a18',3)).join('')+C(101,53,2.600,'#cf4636'));
  s+=H('schema',228,48,60,60,`<g transform="rotate(3 258 78)">${R(232,52,52,50,'#2a5a88',2)}${W('M240 62H256V74H276M240 74H248V88H276M240 88H244','#dff0ff',1.600)}${[62,74,88].map((y,i)=>C(240,y,2.600,FC[i][0])).join('')}</g>`);
  /* étagère, tableau */
  s+=R(70,176,86,6,U('wood'),2)+H('etagere',68,140,90,42,[80,98,140].map((x,i)=>R(x-7,154-i*3,14,22+i*3,['#4a8aa0','#c8973c','#8c2b34'][i],3)+R(x-7,150-i*3,14,5,'#f4ecd8',1.500)).join(''))+loot(S,'huile',120,160,.85);
  s+=R(240,132,40,44,'#1c140c',2,'stroke="#8a6a44" stroke-width="1.500"')+loot(S,'cle',260,154,.95)+H(f.cadre?'niche':'cadre',f.cadre?238:224,f.cadre?178:118,62,f.cadre?52:66,f.cadre?`<g transform="rotate(14 268 204)"><g ${A('cadre','esc-in')}>${R(240,184,54,40,U('laiton'),3)}${R(245,189,44,30,'#4a7a90')}${P('M250 212Q266 196 284 210V216H250Z','#e8eef2')}</g></g>`:R(226,120,66,60,U('laiton'),3)+R(232,126,54,48,'#4a7a90')+P('M236 162Q250 148 266 160T284 158V172H236Z','#24506a')+P('M250 158L262 134L264 158Z','#f4ecd8')+P('M246 160H270L264 167H252Z','#8a4a2c'));
  /* poêle et table */
  s+=H('poele',68,200,68,118,W('M101 204V186','#2a333b',9)+R(74,204,56,88,'#2a333b',8)+R(82,226,40,34,'#120a06',4)+at(102,258,`<g class="esc-flick">${P('M-13 0Q-10 -14 -5 -6Q0 -24 5 -6Q10 -14 13 0Z','#ff9a3c')}${P('M-6 0Q0 -12 6 0Z','#ffe08a')}</g>`)+R(80,292,8,26,'#2a333b')+R(116,292,8,26,'#2a333b')+E(102,202,16,4,'#4a5763')+P('M88 202Q90 186 102 186T116 202Z',U('cuivre')));
  s+=H('table',150,232,140,86,R(152,254,136,8,U('wood'),3)+R(160,262,8,56,'#4a2a14')+R(272,262,8,56,'#4a2a14')+E(196,250,22,5,'#f4ecd8')+P('M184 249Q198 240 212 249Z','#c98a52')+P('M236 254V240H250V254Z','#4a8aa0')+W('M250 243q6 3 0 8','#4a8aa0',2.500));
  return s;
}
function mac(S){
  const f=S.st.f,on=f.poids,sp=on?' class="esc-spin"':'',sr=on?' class="esc-spin esc-rev"':'';let s=tower('phM');
  s+=door(S,'cui',12,146,48,172,1,'Logis','#d8c39a',DOOR)+door(S,'vei',300,146,48,172,f.vei,'Veille','#a9c0cc',DOOR);
  s+=H('chaine',70,14,46,214,W('M84 0V'+(on?96:176)+'M102 0V'+(on?176:96),'#4a5763',3,'stroke-dasharray="7 4"')+at(84,on?116:196,mass(0),.8)+at(102,on?196:116,mass(2),.8));
  s+=H('meca',122,70,170,170,R(126,74,162,162,'#1c262b',10,'stroke="#8fa0ad" stroke-width="3"')+at(186,136,`<g${sp}>${gear(46,null,U('laiton'),18)}</g>`)+at(250,112,`<g${sr}>${gear(24,null,U('cuivre'),10)}</g>`)+at(240,184,`<g${sr}>${gear(34,null,U('steel'),14)}</g>`)+at(156,202,`<g${sp}>${gear(21,null,U('cuivre'),9)}</g>`)+(f.graisse?`<g ${A('graisse','esc-in')}>${E(186,160,14,5,'#ffd36b','opacity=".5"')}${E(240,206,12,4,'#ffd36b','opacity=".5"')}</g>`:W('M160 108l14 8M222 168l12 6M176 190l10 -6','#a8522c',5,'opacity=".8"')));
  s+=H('generateur',70,236,110,82,R(74,248,102,66,'#5a3a2c',8,'stroke="#1c120c" stroke-width="2"')+[0,1,2,3,4].map(i=>R(84+i*13,256,7,50,'#2a1a12',2)).join('')+C(160,280,12,'#d9a441','stroke="#1c120c" stroke-width="2"')+P('M162 271L154 282H160L157 290L166 278H160Z','#2a1a12')+R(80,240,20,10,'#2a333b',2));
  s+=H('etabli',188,254,104,64,R(190,258,100,9,U('wood'),2)+R(196,267,8,51,'#4a2a14')+R(276,267,8,51,'#4a2a14')+W('M206 256L228 246M240 256V244H256','#c9d4db',4)+R(264,248,16,10,'#b3422e',2));
  return s;
}
function vei(S){
  const f=S.st.f;let s=tower('phV');
  s+=door(S,'mac',12,146,48,172,1,'Machines','#9fb0b4',DOOR)+door(S,'lan',300,146,48,172,f.lan,'Lanterne','#2a3f58',DOOR);
  s+=H('mer',78,34,204,124,R(80,36,200,120,'#3a2a1a',8)+sea(88,44,184,104,f,1)+W('M180 44V148','#3a2a1a',5)+at(217,104,`<g class="esc-twin">${C(-1,-14,18,U('glow'))}</g>`));
  /* longue-vue */
  s+=H('lunette',66,170,64,148,W('M96 218L78 316M96 218L118 316M96 218V312','#8a5a34',6)+`<g transform="rotate(-22 96 212)">${R(66,202,62,18,U('laiton'),4)}${R(122,198,12,26,U('laiton'),3)}${W('M84 202V220M104 202V220','#7a4f12',2.500)}</g>`);
  /* table des cartes */
  s+=H('table',134,196,104,66,P('M140 206H232L238 250H134Z','#7a5a34')+P('M147 210H226L230 244H142Z','#dbe9e2')+P('M150 214Q168 224 160 242H144L148 214ZM204 212Q210 226 228 222L226 212Z','#9cc28a')+W('M166 212L163 243M186 212V243M206 212L209 243M145 227H228','#5c7f96',1,'opacity=".6"')+(f.carte?at(190,228,W('M-5 -5L5 5M5 -5L-5 5','#d3261c',3)):''));
  s+=R(136,250,100,10,U('wood'),2,'pointer-events="none"')+R(142,260,8,58,'#4a2a14')+R(222,260,8,58,'#4a2a14')+H('tiroir',152,260,68,44,f.carte?`<g ${A('carte','esc-tir')}>${P('M158 266H214L218 286H154Z','#1a0c06')}${R(154,286,64,11,U('wood'),2)}</g>`:R(158,264,56,18,'#6d4021',2,'stroke="#2a1508" stroke-width="1.500"')+C(186,273,3,U('laiton')))+loot(S,'clelan',186,275,.8);
  /* armoire */
  s+=H('armoire',242,176,52,142,R(244,178,48,140,U('wood'),3,'stroke="#2a1508" stroke-width="2"')+R(249,184,38,126,'#120a06',2)+W('M249 226H287M249 268H287','#6d4021',4)+(f.armoire?R(254,204,10,22,'#4a8aa0',2)+R(270,248,12,20,'#8c2b34',2):'')+at(249,0,`<g ${A('armoire','esc-leaf',`transform:scaleX(${f.armoire?.18:1})`)}>${R(0,184,38,126,'#8a5a34',2)}${R(5,192,28,50,'none',2,'stroke="#3c200c" stroke-width="1.500"')}${R(5,252,28,50,'none',2,'stroke="#3c200c" stroke-width="1.500"')}${C(33,247,2.500,U('laiton'))}</g>`))+loot(S,'ampoule',270,249,.8);
  return s;
}
function lan(S){
  const f=S.st.f,on=f.lampe;let s=R(0,0,360,320,U('phL'))+sea(0,40,360,216,f,on?2:1)+(on?P('M180 150L0 60V150L180 172L360 60V-10Z','#fff3c0','fill-opacity=".45" class="esc-flick"'):'')+P('M0 0H360V44Q180 6 0 44Z','#2a333b')+W('M40 26V262M110 14V262M250 14V262M320 26V262M0 150H360','#2a333b',6)+R(0,254,360,64,'#4a5763')+R(0,250,360,8,U('laiton'))+floor('phF');
  s+=door(S,'vei',12,146,48,172,1,'Veille','#a9c0cc',DOOR);
  s+=H('optique',110,58,140,260,P('M146 318L152 250H208L214 318Z',U('steel'),'stroke="#20282e" stroke-width="2"')+R(136,240,88,12,U('laiton'),4)+P('M130 238Q104 150 180 66Q256 150 230 238Z','#cfeaf2','opacity=".35" stroke="#e8f6fb" stroke-width="3"')+[0,1,2,3,4].map(i=>W(`M${134+i*3-(i<2?6:0)} ${222-i*30}Q180 ${234-i*30} ${226-i*3+(i<2?6:0)} ${222-i*30}`,'#e8f6fb',2.500,'opacity=".8"')).join('')
    +R(172,206,16,34,U('steel'),3)+(on?at(180,190,`<g ${A('lampe','esc-pose')}>${bulb()}</g>`,1.200)+C(180,184,92,U('glow')):f.fils?C(180,200,5,'#7dff9a'):C(180,200,5,'#7a2a20')));
  s+=H('boitier',262,176,78,86,R(264,178,74,82,'#3a4752',5,'stroke="#0c1014" stroke-width="2.500"')+R(271,186,60,54,'#11181e',3)+[0,1,2,3].map(i=>f.fils?W(`M276 ${194+i*13}C296 ${194+i*13} 304 ${194+((i*2+1)%4)*13} 326 ${194+((i*2+1)%4)*13}`,FC[i][0],3):W(`M276 ${194+i*13}q9 2 12 8`,FC[i][0],3)).join('')+C(301,250,4,f.fils?'#7dff9a':'#7a2a20'));
  s+=H('trousse',264,276,74,42,R(268,286,66,30,'#b3422e',4,'stroke="#4a140c" stroke-width="2"')+W('M288 286V278H314V286','#e6ecef',3)+R(292,294,18,14,'#f4ecd8',2)+W('M301 296V306M296 301H306','#b3422e',3));
  return s;
}
X.sprite('<clipPath id="esc-ph-hub"><circle cx="181" cy="67" r="25"/></clipPath>');

/* ---------- le lieu ---------- */
X.add('phare',{
  n:'Phare',d:'La tempête bat son plein et le phare est éteint : rallumez-le pour qu’un bateau vienne vous chercher. Cinq étages.',
  start:'La mer bloque la porte du phare, et la lampe s’est éteinte. Là-bas, un bateau cherche sa route.',out:'À bon port !',win:'Le bateau est arrivé !',
  rooms:[['bas','Entrée du phare','à l’entrée du phare','L’entrée. Les vagues cognent contre la porte.',bas],['cui','Logis du gardien','dans le logis du gardien','Le logis du gardien. Le poêle est encore allumé.',cui],['mac','Salle des machines','dans la salle des machines','Le mécanisme qui fait tourner la lampe est arrêté.',mac],['vei','Salle de veille','dans la salle de veille','La salle de veille. Au large, une lumière clignote.',vei],['lan','Lanterne','à la lanterne, tout en haut','La lanterne. Autour de vous, rien que la nuit et la mer.',lan]],
  floors:[['Sommet',['lan']],['Troisième étage',['vei']],['Deuxième étage',['mac']],['Premier étage',['cui']],['Rez-de-chaussée',['bas']]],
  items:{pied:['Pied-de-biche',bar()],huile:['Burette d’huile',oil()],cle:['Clé des machines',key('#e0854a')],clelan:['Clé de la lanterne',key('#f0c550')],ampoule:['Grosse ampoule',bulb()]},
  enig:{
    pavillons:{t:'ordre',title:'Hisser les pavillons',n:L=>[4,5,5,5][L],nm:i=>FL[i][1],btn:i=>flag(i),no:'Mauvais message : tous les pavillons redescendent.'},
    poids:{t:'balance',title:'Équilibrer les contrepoids',tok:i=>mass(i),nm:'masse'},
    signal:{t:'signal',title:'Le signal du bateau',lamp:'#fff6c8',no:'Le bateau répète son signal : ce n’est pas ce mot.'},
    carte:{t:'carte',title:'Où est le bateau ?',lm:LM,ok:'Pointer',no:'Rien à cet endroit : relisez son message.'},
    fils:{t:'fils',title:'Alimentation de la lampe',col:FC}
  },
  gen(L,z){const p=[];z.fils.m.forEach((b,i)=>{p[b]=i});return{cf:L<2?[]:clues(p,CW,L,PRISE),cp:L<2?[]:clues(z.pavillons.p,FW,L,HISSE)}},
  papers:{
    affiche:S=>['Appel de détresse',S.p.L<2?`<p>Hisser les pavillons dans cet ordre :</p><ol>${S.p.z.pavillons.p.map(i=>`<li>${FL[i][1]}</li>`).join('')}</ol>`:`<p>L’affiche est déchirée. On lit encore :</p><ul>${S.p.cp.map(t=>`<li>${t}</li>`).join('')}</ul>`],
    morse:()=>['Table des signaux',X.morse()],
    schema:S=>['Branchement de la lampe',S.p.L<2?`<ul>${S.p.z.fils.m.map((b,i)=>`<li>Câble ${FC[i][1]} : prise ${b+1}</li>`).join('')}</ul>`:`<p>Notes du gardien :</p><ul>${S.p.cf.map(t=>`<li>${t}</li>`).join('')}</ul>`],
    message:S=>['Message du bateau',`<p>« Avons perdu le phare de vue. Sommes ${X.PZ.carte.clue(S.p.z.carte,{lm:LM})}. Rallumez, et nous venons ! »</p>`]
  },
  goals:[
    {k:'pavillons',r:'bas',h:'pavillons',m:'Le coffre se débloque : un pied-de-biche était dessous.',n:'bois',s:S=>['Des pavillons attendent d’être hissés. Une affiche, près de l’escalier, donne l’ordre.',...(S.p.L<2?[]:['Cherchez d’abord qui est hissé en premier et en dernier.'])]},
    {k:'t_pied',r:'bas',if:f=>f.pavillons},
    {k:'cui',r:'bas',h:'d-cui',if:f=>f.t_pied,run:S=>lose(S,'pied'),m:'Les planches cèdent : l’escalier est libre.',n:'bois',s:['Des planches barrent une porte.','Touchez le pied-de-biche, puis la porte de droite.']},
    {k:'t_huile',r:'cui',if:f=>f.cui},
    {k:'cadre',r:'cui',h:'cadre',if:f=>f.cui,m:'Le tableau glisse : une clé pendait derrière.',n:'bois',s:['Un tableau du logis est accroché bien bas.','Touchez le tableau du voilier.']},
    {k:'t_cle',r:'cui',if:f=>f.cadre},
    {k:'mac',r:'cui',h:'d-mac',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'La salle des machines est ouverte.',n:'porte',s:['La clé cachée derrière le tableau ouvre l’étage du dessus.','Touchez la clé, puis la porte de droite du logis.']},
    {k:'graisse',r:'mac',h:'meca',if:f=>f.mac&&f.t_huile,run:S=>lose(S,'huile'),m:'L’huile pénètre les rouages : ils bougent de nouveau.',n:'eau',s:['Les rouages du mécanisme sont rouillés.','Touchez la burette d’huile, puis les rouages.']},
    {k:'poids',r:'mac',h:'meca',if:f=>f.graisse,m:'Les contrepoids s’équilibrent, tout le mécanisme se met à tourner.',n:'fin',d:1200,s:['Le mécanisme est graissé, mais ses contrepoids sont mal répartis.']},
    {k:'vei',r:'mac',h:'d-vei',if:f=>f.poids,m:'La trappe de l’étage s’est relevée avec le mécanisme.',n:'porte',s:['Le mécanisme a libéré un passage.','Touchez la porte de droite de la salle des machines.']},
    {k:'signal',r:'vei',h:'mer',if:f=>f.vei,run:()=>X.look('message'),m:'Vous avez compris ! Le bateau envoie sa position, notée dans votre carnet.',n:'carillon',s:['Par la fenêtre de la salle de veille, une lumière clignote : c’est un message. La table des signaux est au logis.']},
    {k:'carte',r:'vei',h:'table',if:f=>f.signal,m:'Le bateau est repéré. Le tiroir de la table s’ouvre.',n:'bois',s:['Le message du bateau, dans votre carnet, dit où il se trouve par rapport aux repères de la carte.']},
    {k:'t_clelan',r:'vei',if:f=>f.carte},
    {k:'armoire',r:'vei',h:'armoire',if:f=>f.vei,m:'Une ampoule de rechange, grosse comme un melon.',n:'bois',s:['Un gardien prévoyant garde des pièces de rechange.','Ouvrez l’armoire de la salle de veille.']},
    {k:'t_ampoule',r:'vei',if:f=>f.armoire},
    {k:'lan',r:'vei',h:'d-lan',if:f=>f.t_clelan,run:S=>lose(S,'clelan'),m:'Dernier étage : le vent hurle autour des vitres.',n:'porte',s:['La clé trouvée dans le tiroir mène tout en haut.','Touchez la clé de la lanterne, puis la porte de droite de la salle de veille.']},
    {k:'fils',r:'lan',h:'boitier',if:f=>f.lan,m:'Le courant arrive jusqu’au socle de la lampe.',n:'clef',s:S=>['Le boîtier de la lampe est débranché. Le plan bleu du logis dit où va chaque câble.',...(S.p.L<2?[]:['Partez de la note la plus précise, puis placez les autres câbles autour.'])]},
    {k:'lampe',r:'lan',h:'optique',if:f=>f.fils&&f.t_ampoule,run:S=>lose(S,'ampoule'),m:'La lumière balaie la mer ! Le bateau met le cap sur vous. Descendez !',n:'fin',d:1300,s:['Le courant est là, mais l’optique n’a plus d’ampoule.','Touchez l’ampoule, puis la grande optique.']},
    {k:'sortie',r:'bas',h:'go-dehors',if:f=>f.lampe,m:'La mer s’est calmée. Une main se tend vers vous.',n:'carillon',d:1500,s:['Le bateau accoste au pied du phare : sortez par la porte d’entrée !']}
  ],
  spots:{
    porte:'Une vague frappe la porte. Personne ne viendra tant que le phare est éteint.','go-dehors':{goal:'sortie'},bouee:'Une bouée de sauvetage. Vous préférez le bateau.',pavillons:{z:'pavillons',say:'Hissez les pavillons dans le bon ordre.',done:'Les pavillons sont hissés.'},
    affiche:{paper:'affiche',say:'Une affiche, recopiée dans votre carnet.'},cordages:'De bons cordages, un peu humides.','d-cui':{goal:'cui',use:'pied',no:'Des planches sont clouées en travers. À mains nues, impossible.'},
    hublot:(S,f)=>f.lampe?'La mer s’apaise.':'Des vagues hautes comme des maisons.',morse:{paper:'morse',say:'Une table des signaux, recopiée dans votre carnet.'},schema:{paper:'schema',say:'Un plan de branchement, recopié dans votre carnet.'},etagere:'Des bocaux bien rangés : thé, sucre et confiture.',
    cadre:{goal:'cadre',done:'Le tableau est par terre.'},niche:'Le tableau est posé contre le mur.',poele:'Le poêle ronronne. Le gardien n’est pas parti depuis longtemps.',table:(S,f)=>{if(S.v.r==='cui')return'Du pain, du fromage et un bol de café froid.';if(f.carte)return'Le bateau est marqué d’une croix.';if(f.signal){X.open('carte','Le message du bateau est dans votre carnet. Touchez une case.');return}return'Une carte marine. Où peut bien être le bateau ?'},
    'd-mac':{goal:'mac',use:'cle',no:'Fermée à clé.'},chaine:'Les chaînes des contrepoids montent jusqu’à la lampe.',generateur:'Le générateur tourne. C’est déjà ça.',etabli:'Un étau, une clé anglaise, une boîte de vis.',
    meca:(S,f,u)=>{if(f.poids)return'Les rouages tournent sans bruit.';if(!f.graisse){if(u==='huile'){X.go('graisse');return}return u?'Cela ne fera pas bouger la rouille.':'Les rouages sont grippés par la rouille.'}X.open('poids','Répartissez toutes les masses entre les deux côtés.')},
    'd-vei':{goal:'vei',if:f=>f.poids,no:'La trappe de l’étage est retenue par le mécanisme arrêté.'},
    mer:{z:'signal',say:'Une lumière clignote au large : éclats courts, éclats longs.',done:(S)=>S.st.f.lampe?'Le bateau approche !':'Le bateau attend que le phare se rallume.'},lunette:'Dans la longue-vue, un bateau rouge, secoué par les vagues.',tiroir:(S,f)=>f.carte?'Le tiroir est ouvert.':'Le tiroir de la table à cartes est bloqué.',armoire:{goal:'armoire',done:'Il reste des bougies et de la ficelle.'},'d-lan':{goal:'lan',use:'clelan',no:'La porte de la lanterne est fermée à clé.'},
    optique:(S,f,u)=>{if(f.lampe)return'La lampe tourne et balaie la mer.';if(u==='ampoule'){if(f.fils)X.go('lampe');else return'L’ampoule entre, mais ne s’allume pas : il n’y a pas de courant.';return}return u?'Cela n’éclairera pas grand-chose.':'Une optique grande comme un homme. L’ampoule est grillée.'},
    boitier:{z:'fils',say:'Touchez un câble, puis sa prise.',done:'Tout est branché.'},trousse:'Une trousse de secours. Vous allez bien.'
  }
});
})();
