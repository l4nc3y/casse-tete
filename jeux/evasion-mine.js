/* Évasion, lieu « Mine d'or » : un éboulement bouche la sortie. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.coffre)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,flame,lose,hash,floor,D}=X;
X.grad({miG:['#6a4c34','#2a1a10'],miR:['#7a5638','#2e1c10'],miQ:['#5a4a42','#1e1714'],miO:['#2a3a4c','#0c121c'],miF:['#7a5a2c','#2c1c0a'],miS:['#6a5038','#20150c'],roc:['#8a7360','#4a3a2e']});
const roches=(k,o=.3)=>R(0,0,360,320,U(k))+Array.from({length:26},(_,i)=>{const x=hash(i)*360,y=hash(i*3+2)*300,r=16+hash(i+7)*26;return P(`M${(x-r).toFixed(0)} ${y.toFixed(0)}L${(x-r*.4).toFixed(0)} ${(y-r*.6).toFixed(0)}L${(x+r*.6).toFixed(0)} ${(y-r*.45).toFixed(0)}L${(x+r).toFixed(0)} ${(y+r*.2).toFixed(0)}L${(x+r*.2).toFixed(0)} ${(y+r*.6).toFixed(0)}Z`,'none',`stroke="#120a06" stroke-width="1.500" opacity="${o}"`)}).join('')+floor('miS');
const etais=()=>[78,282].map(x=>R(x-8,26,16,292,'#5a3a20')+W(`M${x-4} 30V316M${x+3} 30V316`,'#2a180c',1.200,'opacity=".6"')).join('')+R(0,14,360,18,'#6a4626')+W('M0 32H360M0 22H360','#2a180c',1.500,'opacity=".7"');
const DO={f:'#2a180c',leaf:(y,w,h)=>R(0,y,w,h,'#7a5230',2)+W([1,2,3].map(i=>`M${w*i/4} ${y}V${y+h}`).join(''),'#2a180c',1.800)+W(`M3 ${y+24}H${w-6}M3 ${y+h-28}H${w-6}M4 ${y+h-30}L${w-8} ${y+26}`,'#2a180c',5)};
const lant=(x,y,on=1)=>W(`M${x} ${y-24}V${y-12}`,'#1c1008',2)+at(x,y,(on?C(0,2,42,U('glow')):'')+R(-7,-12,14,4,'#3a3a3e',1)+R(-7,-8,14,17,on?'#ffd36b':'#3a4650',2,'stroke="#1c1c20" stroke-width="1.500"')+R(-9,9,18,4,'#3a3a3e',1));
const wag=(x,y,c='#6a7480',ore='#8a6a44')=>at(x,y,P('M-28 -20H28L22 8H-22Z',c,'stroke="#1c2026" stroke-width="2"')+C(-13,12,7,'#2a2e34','stroke="#8b98a8" stroke-width="1.500"')+C(13,12,7,'#2a2e34','stroke="#8b98a8" stroke-width="1.500"')+(ore?P('M-26 -20Q-18 -32 -8 -26Q0 -36 10 -27Q20 -32 26 -20Z',ore):''));
const pep=(r=9)=>P(`M${-r} 2L${-r*.5} ${-r*.8}L${r*.5} ${-r*.7}L${r} 0L${r*.4} ${r*.7}L${-r*.6} ${r*.6}Z`,U('laiton'),'stroke="#7a4f12" stroke-width="1.200"')+W(`M${-r*.4} ${-r*.3}L${r*.2} ${-r*.4}`,'#fff',1.500,'opacity=".7"');
const huile=()=>P('M-10 -4H8L12 14H-12Z','#c8452f','stroke="#4a1408" stroke-width="1.500"')+W('M8 -2L18 -12','#8b98a8',3)+W('M-9 0Q-20 4 -10 12','#8b98a8',2.500)+R(-5,-10,9,6,'#8b98a8',1);
const dyna=(n=3)=>[0,1,2].slice(0,n).map(i=>R(-13+i*9,-8,8,24,'#c8302a',2,'stroke="#4a0c08" stroke-width="1.200"')).join('')+R(-15,2,30,5,'#e8d8b0')+W('M0 -8Q2 -18 10 -16','#d8c090',2);
const meche=()=>dyna()+C(11,-17,4,'#ffd36b')+at(-8,-14,C(0,0,6,'none','stroke="#c89a5a" stroke-width="3"'));
const allu=()=>X.item('allum');
const JOE=(k=1)=>D.tete({hs:2,b:1,h:'#c9c4b8',c:'#8a3a2a',hat:P('M-24 -14Q0 -22 24 -14Q16 -18 14 -28Q0 -34 -14 -28Q-16 -18 -24 -14Z','#6a4626','stroke="#2a180c" stroke-width="1.200"')});
const WHO=[['Lili',D.tete({hs:1,h:'#c8783c',c:'#3f6a8a'})],['Marius',D.tete({hs:0,m:1,c:'#5a4a8a'})],['Oscar',D.tete({hs:2,b:1,h:'#3a2414',c:'#3f7a4a'})],['Tante Zoé',D.tete({hs:3,h:'#d8d8d4',g:1,c:'#8c2b34'})],['Bruno',D.tete({hs:0,h:'#1c1c22',b:1,c:'#a8743c'})]];
const cais=i=>R(-17,-17,34,34,'#8a6238',2,'stroke="#2a180c" stroke-width="2"')+W('M-15 -9H15M-15 9H15','#2a180c',1.500)+T(0,7,i+1,18,'#fff','font-weight="600"');

function gal(S){
  const f=S.st.f,op=f.boum;let s=roches('miG')+etais();
  s+=H(op?'go-dehors':'eboulis',104,54,152,264,P('M106 318V130Q106 56 180 56T254 130V318Z','#120a06')+(op?P('M116 318V134Q116 68 180 68T244 134V318Z',U('aube'))+C(212,112,13,'#fff6d8')+P('M116 260Q150 236 184 252T244 244V318H116Z','#c89a5a')+P('M160 318L176 256H188L206 318Z','#e8c88a'):Array.from({length:20},(_,i)=>{const x=122+(i%5)*29+(hash(i)*10-5),y=302-(i/5|0)*44-hash(i+4)*12,r=20+hash(i+9)*8;return P(`M${(x-r).toFixed(0)} ${(y+12).toFixed(0)}L${(x-r*.6).toFixed(0)} ${(y-r*.7).toFixed(0)}L${(x+r*.4).toFixed(0)} ${(y-r*.8).toFixed(0)}L${(x+r).toFixed(0)} ${(y+4).toFixed(0)}L${(x+r*.5).toFixed(0)} ${(y+r*.7).toFixed(0)}L${(x-r*.6).toFixed(0)} ${(y+r*.7).toFixed(0)}Z`,U('roc'),'stroke="#2a1c12" stroke-width="1.800"')}).join('')+(f.pose?at(180,272,meche(),1.500):'')));
  s+=D.g(S,'que',f.que,'Quai','#5a4a42',DO)+D.d(S,'rem',f.rem,'Remise','#7a5638',DO);
  s+=H('lanterne',64,80,40,58,lant(84,108,f.lampe));
  s+=H('caissev',62,264,50,54,f.caissev?R(66,278,42,38,'#5a3c20',2,'stroke="#2a180c" stroke-width="2"')+R(69,281,36,10,'#120a06')+W('M64 276L98 262','#8a6238',6):D.caisse(66,274,42,42))+loot(S,'huile',88,276,.85);
  s+=H('joe',246,216,56,102,D.caisse(254,284,40,34)+at(274,258,`<g class="esc-sway">${JOE()}</g>`,.95));
  if(!f.lampe)s+=`<g pointer-events="none">${R(0,0,360,420,'#060302',0,'opacity=".38"')}</g>`;
  return s;
}
function que(S){
  const f=S.st.f;let s=roches('miQ')+etais();
  s+=D.g(S,'gal',1,'Entrée','#6a4c34',DO)+D.d(S,'gou',f.gou,'Gouffre','#2a3a4c',DO)+lant(126,80)+lant(234,80);
  s+=`<g pointer-events="none">${W('M60 372H300M60 392H300','#8b98a8',4)}${W(Array.from({length:9},(_,i)=>`M${72+i*27} 366V398`).join(''),'#4a3018',7)}</g>`;
  s+=H('aiguilles',94,122,172,122,R(98,126,164,86,'#2a1a10',5,'stroke="#d9a441" stroke-width="2"')+W('M180 132V146L144 164M180 146L216 164M144 164L126 184M144 164L162 184M216 164L198 184M216 164L234 184','#d9b878',4)+[[180,146],[144,164],[216,164]].map(([x,y])=>C(x,y,6,U('laiton'),'stroke="#3a2208" stroke-width="1.500"')).join('')+['#e0604c','#4f9bd6','#e8a93c','#5fb36a'].map((c,i)=>R(118+i*36,186,16,16,c,2)).join('')+[132,162,198,228].map(x=>W(`M${x} 242L${x+6} 218`,'#8b98a8',4)+C(x+6,217,4.500,'#c8302a')).join(''));
  s+=H('wagon',90,264,72,110,f.aiguillage?at(0,0,`<g ${A('aiguillage','esc-in')}>${wag(126,354,'#c8553a',null)}</g>`):wag(126,354,'#6a7480'))+(f.aiguillage?R(104,322,44,10,'#8a6238',2):'')+loot(S,'planche',126,322,1);
  s+=H('panneau',196,262,82,56,R(232,290,7,28,'#5a3a20')+R(200,264,74,30,'#8a6238',3,'stroke="#2a180c" stroke-width="2"')+T(237,283,'QUAI 3',14,'#fff','font-weight="600"'));
  return s;
}
function gou(S){
  const f=S.st.f;let s=roches('miO',.4)+P('M66 318L84 250H276L294 318L300 420H60Z','#05080e')+W('M66 318L84 250M276 250L294 318','#4a5a6c',3);
  s+=D.g(S,'que',1,'Quai','#5a4a42',DO)+D.d(S,'fil',f.fil,'Filon','#7a5a2c',DO);
  s+=H('stalac',90,14,180,60,[100,132,170,204,246].map((x,i)=>P(`M${x-13} 14H${x+13}L${x} ${44+hash(i)*30}Z`,'#4a5a6c')).join(''));
  s+=H('pont',72,214,216,60,W('M66 224Q180 262 294 224M66 250Q180 292 294 250','#c89a5a',2.500)+Array.from({length:14},(_,i)=>{const x=74+i*16.500,y=250+Math.sin(i/13*Math.PI)*20;return R(x-6,y-3,13,7,f.planche||i<5||i>8?'#8a6238':'none',1,f.planche||i<5||i>8?'stroke="#2a180c" stroke-width="1"':'')+W(`M${x} ${y}V${y-24}`,'#c89a5a',1.200)}).join(''));
  if(!f.pont)s+=H('mineurs',64,120,100,100,WHO.slice(0,4).map(([,d],i)=>at(84+i*22,178+(i&1)*10,d,.62)).join(''));else s+=H('mineurs',196,120,100,100,WHO.slice(0,4).map(([,d],i)=>at(214+i*22,178+(i&1)*10,d,.62)).join(''));
  s+=H('gouffre',96,286,168,120,C(150,350,2,'#5fd4ff','class="esc-twin"')+C(214,376,1.600,'#5fd4ff','class="esc-twin"')+C(184,396,2,'#5fd4ff','class="esc-twin"'));
  return s+loot(S,'cle',250,200,1);
}
function fil(S){
  const f=S.st.f;let s=roches('miF')+etais()+Array.from({length:22},(_,i)=>at((90+hash(i)*180).toFixed(0),(50+hash(i*5+1)*150).toFixed(0),`<g ${i%4?'':'class="esc-twin"'}>${pep(4+hash(i+3)*4)}</g>`)).join('')+W('M96 190Q130 120 170 140T260 60','#ffd36b',5,'opacity=".35"');
  s+=D.g(S,'gou',1,'Gouffre','#2a3a4c',DO)+lant(270,86);
  s+=H('balancef',96,150,130,168,D.table(100,262,122)+R(158,186,6,76,U('laiton'))+R(140,256,42,7,U('laiton'),2)+`<g transform="rotate(${f.balance?0:-9} 161 188)">${R(114,185,94,5,U('laiton'),2)}${W('M118 190L106 222M118 190L130 222M204 190L192 222M204 190L216 222','#d9a441',1.500)}${P('M102 222H134Q130 232 118 232T102 222ZM188 222H220Q216 232 204 232T188 222Z',U('laiton'))}</g>`+(f.balance?'':[112,190,208].map(x=>at(x,254,pep(8))).join('')))+loot(S,'or',204,248,1.050);
  s+=H('pioche',232,214,44,104,W('M250 316L262 226','#8a5a34',5)+P('M236 230Q262 212 286 234Q262 224 240 238Z','#8b98a8','stroke="#20272d" stroke-width="1.200"'))+H('wagonv',250,270,84,50,wag(292,300,'#6a7480','#d9a441'));
  return s+H('squelette',64,268,38,50,C(82,290,9,'#e8e0cc')+C(79,289,2.300,'#1c1008')+C(85,289,2.300,'#1c1008')+W('M78 296H86','#1c1008',1.300)+W('M72 306H94M74 312H92','#e8e0cc',3)+P('M68 284Q82 272 96 284L92 278Q82 268 72 278Z','#d9a441'));
}
function rem(S){
  const f=S.st.f;let s=R(0,0,360,320,U('miR'))+Array.from({length:12},(_,i)=>W(`M${i*33} 0V318`,'#1c1008',2,'opacity=".4"')).join('')+R(0,0,360,16,'#2a180c')+floor('miS');
  s+=D.g(S,'gal',1,'Entrée','#6a4c34',DO)+lant(180,62);
  s+=H('outils',70,40,86,84,R(72,42,82,78,'#5a3a20',3)+W('M84 52V104M100 52V104','#8a5a34',4)+P('M76 56Q84 46 94 56L84 60ZM94 52H108V62H94Z','#8b98a8')+C(130,70,13,'none','stroke="#c89a5a" stroke-width="5"')+W('M118 100H146','#8b98a8',4));
  s+=H('rayon',206,56,140,92,[0,1].map(r=>D.etag(208,98+r*44,136)).join('')+[0,1,2,3].map(i=>R(216+i*32,76,22,22,['#8a6238','#6a4626','#7a5230','#5a3a20'][i],2,'stroke="#1c1008" stroke-width="1.300"')).join('')+[0,1,2].map(i=>at(232+i*40,130,C(0,0,9,'none','stroke="#c89a5a" stroke-width="5"'))).join(''));
  const t=f.triage?S.p.z.triage.s.slice().sort():S.v.q.triage.t[0];
  s+=H('caisses',206,240,140,78,R(210,300,132,6,'#8b98a8')+t.slice(0,5).map((w,i)=>at(224+i*27,282,cais(w),.72)).join('')+W('M210 312H342','#4a3018',5));
  s+=R(152,180,46,54,'#5a3a20',2,'stroke="#1c1008" stroke-width="2"')+D.niche(S,'triage',155,183,40,48,f.triage,R(0,183,40,48,'#c8302a',2)+T(20,202,'TNT',11,'#fff','font-weight="700"')+C(33,212,2.500,U('laiton')),'dyn');
  s+=H('etabli',68,232,92,86,R(68,250,92,9,'#8a6238',2)+R(74,259,7,58,'#3a2214')+R(147,259,7,58,'#3a2214')+at(92,240,C(0,0,9,'none','stroke="#c89a5a" stroke-width="5"'))+W('M108 246Q124 236 148 246','#c89a5a',3)+R(120,238,16,12,'#c8452f',1)+(f.etabli&&!f.meches?at(134,232,dyna(),.8):''))+loot(S,'charge',122,234,1);
  return s;
}
X.add('mine',{
  n:'Mine d’or',d:'Un éboulement a bouché la sortie de la vieille mine. Il faudra de l’or, de la dynamite et un bon minutage. Cinq galeries.',
  start:'La montagne gronde, puis tout s’arrête. Derrière vous, la sortie n’est plus qu’un tas de rochers.',out:'Le grand jour !',win:'La montagne vous rend la liberté !',
  rooms:[['gal','Galerie d’entrée','dans la galerie d’entrée','La galerie d’entrée. Un vieux mineur siffle sur sa caisse.',gal],['que','Quai des wagonnets','sur le quai des wagonnets','Le quai des wagonnets. Des rails partent dans tous les sens.',que],['gou','Gouffre','au bord du gouffre','Le gouffre. On entend de l’eau, très loin en bas.',gou],['fil','Filon','au filon','Le filon. Les murs scintillent.',fil],['rem','Remise','dans la remise','La remise. Ne fumez pas.',rem]],
  floors:[['Niveau 0',['gal','rem']],['Niveau −1',['que','gou']],['Niveau −2',['fil']]],
  items:{huile:['Burette d’huile',huile()],planche:['Planches solides',[0,1,2].map(i=>R(-17,-11+i*8,34,6,'#a87a48',1,'stroke="#3a2412" stroke-width="1.200"')).join('')],cle:['Clé de la remise',key('#aeb9c2')],or:['Belle pépite',pep(13)],dyn:['Dynamite',dyna()],charge:['Charge minutée',meche()],allumettes:['Allumettes de Joe',allu()]},
  enig:{
    aiguillage:{t:'aiguillage',title:'Le poste d’aiguillage'},
    pont:{t:'pont',title:'Le pont de corde',who:WHO},
    balance:{t:'balance',title:'Peser les pépites',nm:'pépite',tok:i=>pep(11+i%3*2)},
    triage:{t:'triage',title:'Ranger les caisses',nm:'voie',tok:cais},
    meches:{t:'meches',title:'Préparer la mèche'}
  },
  papers:{notice:()=>['Notice de l’artificier','<p>« Une mèche allumée par un bout brûle à son rythme. Par les deux bouts, elle dure deux fois moins longtemps. »</p><p>« On ne commence rien avant qu’une mèche s’éteigne : c’est là, et seulement là, qu’on allume la suite. »</p><p class="sg">Ne pas improviser.</p>']},
  goals:[
    {k:'caissev',r:'gal',h:'caissev',m:'Sous le couvercle : une burette d’huile.',n:'bois',s:['Une caisse de la galerie n’est pas clouée.','Ouvrez la caisse, à gauche des éboulis.']},
    {k:'t_huile',r:'gal',if:f=>f.caissev},
    {k:'lampe',r:'gal',h:'lanterne',if:f=>f.t_huile,run:S=>lose(S,'huile'),m:'La lanterne se rallume : on y voit enfin.',n:'feu',s:['La lanterne de l’entrée est à sec.','Touchez l’huile, puis la lanterne.']},
    {k:'que',r:'gal',h:'d-que',if:f=>f.lampe,m:'Avec de la lumière, le tunnel est moins effrayant.',n:'porte',s:['Un tunnel s’ouvre à gauche de la galerie.','Touchez la porte de gauche.']},
    {k:'aiguillage',r:'que',h:'aiguilles',if:f=>f.que,m:'Chaque wagonnet arrive à son quai. L’un d’eux est plein de planches.',n:'carillon',s:['Les wagonnets doivent rejoindre le quai de leur couleur. Réglez les aiguilles avant de les envoyer.']},
    {k:'t_planche',r:'que',if:f=>f.aiguillage},
    {k:'gou',r:'que',h:'d-gou',if:f=>f.aiguillage,m:'Un courant d’air glacé monte du gouffre.',n:'porte',s:['La voie est dégagée vers la droite.','Touchez la porte de droite du quai.']},
    {k:'planche',r:'gou',h:'pont',if:f=>f.gou&&f.t_planche,run:S=>lose(S,'planche'),m:'Le pont est réparé. Il tient. À peu près.',n:'bois',s:['Il manque des planches au pont de corde.','Touchez les planches, puis le pont.']},
    {k:'pont',r:'gou',h:'pont',if:f=>f.planche,m:'Tout le monde est passé ! En remerciement, les mineurs vous laissent une clé.',n:'carillon',s:['Quatre mineurs attendent pour traverser, avec une seule lampe.']},
    {k:'t_cle',r:'gou',if:f=>f.pont},
    {k:'fil',r:'gou',h:'d-fil',if:f=>f.pont,m:'Ça brille. Ça brille beaucoup.',n:'porte',s:['De l’autre côté du pont, une porte mène au filon.','Touchez la porte de droite du gouffre.']},
    {k:'balance',r:'fil',h:'balancef',if:f=>f.fil,m:'La balance est juste. La plus belle pépite est pour vous.',n:'clef',s:['La vieille balance ne lâchera une pépite que si ses plateaux sont égaux.']},
    {k:'t_or',r:'fil',if:f=>f.balance},
    {k:'rem',r:'gal',h:'d-rem',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'La remise sent la poudre et la corde.',n:'porte',s:['La clé des mineurs ouvre la remise.','Dans la galerie d’entrée, touchez la clé, puis la porte de droite.']},
    {k:'triage',r:'rem',h:'caisses',if:f=>f.rem,m:'Les caisses en ordre libèrent l’armoire rouge.',n:'bois',s:['Des caisses numérotées bloquent l’armoire de la remise.']},
    {k:'t_dyn',r:'rem',if:f=>f.triage},
    {k:'etabli',r:'rem',h:'etabli',if:f=>f.t_dyn,run:S=>{lose(S,'dyn');X.look('notice')},m:'La dynamite est sur l’établi. Reste à couper la bonne mèche.',n:'bois',s:['L’établi de la remise sert à préparer les mèches.','Touchez la dynamite, puis l’établi.']},
    {k:'meches',r:'rem',h:'etabli',if:f=>f.etabli,m:'La mèche est réglée à la minute près.',n:'clef',s:['Il faut une mèche d’une durée précise, et vous n’en avez que des toutes faites.']},
    {k:'t_charge',r:'rem',if:f=>f.meches},
    {k:'joe',r:'gal',h:'joe',if:f=>f.t_or,run:S=>{lose(S,'or');X.give(S,'allumettes')},m:'« Ça, c’est de l’or ! » Le vieux Joe vous donne ses allumettes.',n:'prise',s:['Le vieux Joe a des allumettes, mais il ne les donne pas pour rien.','Touchez la pépite, puis le vieux mineur.']},
    {k:'pose',r:'gal',h:'eboulis',if:f=>f.t_charge,run:S=>lose(S,'charge'),m:'La charge est calée entre deux rochers. Il ne manque qu’une flamme.',n:'bois',s:['La charge est prête : où la placer ?','Touchez la charge, puis les éboulis.']},
    {k:'boum',r:'gal',h:'eboulis',if:f=>f.pose&&f.joe,run:S=>lose(S,'allumettes'),m:'Tout le monde à l’abri… BOUM ! La lumière du jour entre à flots.',n:'fin',d:1300,s:['La charge est posée, et vous avez des allumettes.','Touchez les allumettes, puis les éboulis.']},
    {k:'sortie',r:'gal',h:'go-dehors',if:f=>f.boum,m:'Dehors, le désert n’a jamais été aussi beau.',n:'carillon',d:1500,s:['La sortie est dégagée : partez !']}
  ],
  spots:{
    eboulis:(S,f,u)=>{if(!f.pose){if(u==='charge'){X.go('pose');return}return u?'Il en faudrait plus pour bouger ces rochers.':'Des tonnes de rochers. À la main, ce serait l’affaire de dix ans.'}if(u==='allumettes'){X.go('boum');return}return u?'Mauvaise idée, si près de la dynamite.':'La charge est posée. Il manque une flamme.'},'go-dehors':{goal:'sortie'},
    lanterne:{goal:'lampe',use:'huile',no:'La lanterne n’a plus une goutte d’huile.',done:'La lanterne éclaire toute la galerie.'},caissev:{goal:'caissev',done:'La caisse est vide.'},
    joe:(S,f,u)=>{if(f.joe)return f.boum?'« Après vous ! »':'« Une fois la mèche allumée, on compte et on se bouche les oreilles. »';if(u==='or'){X.go('joe');return}return u?'« Garde ça, petit. Moi, je n’aime que ce qui brille. »':'« Des allumettes ? J’en ai. Mais j’échange, je ne donne pas. Ramène-moi une belle pépite. »'},
    'd-que':{goal:'que',if:f=>f.lampe,no:'Un tunnel noir comme un four. Pas sans lumière.'},'d-rem':{goal:'rem',use:'cle',no:'La remise est fermée par une chaîne et un cadenas.'},
    aiguilles:{z:'aiguillage',say:'Chaque aiguille bascule après un passage. Réglez-les, puis envoyez les wagonnets.',done:'Les wagonnets sont tous à quai.'},wagon:(S,f)=>f.aiguillage?'Le wagonnet rouge, bien arrivé.':'Un wagonnet plein de cailloux.',panneau:'« Quai 3. » Personne n’a jamais trouvé les deux autres.','d-gou':{goal:'gou',if:f=>f.aiguillage,no:'Des wagonnets mal garés bloquent le passage.'},
    stalac:'Des stalactites. Ne parlez pas trop fort.',pont:(S,f,u)=>{if(f.pont)return'Le pont se balance doucement.';if(f.planche){X.open('pont','Deux personnes au plus sur le pont, et toujours avec la lampe.');return}if(u==='planche'){X.go('planche');return}return u?'Ça ne remplacera pas une planche.':'Il manque des planches au milieu du pont. Et le milieu, c’est important.'},mineurs:(S,f)=>f.pont?'« Merci ! On remonte par l’autre côté. »':f.planche?'« On ne peut passer que deux par deux, et il n’y a qu’une lampe. »':'« Le pont est cassé. On attend. Depuis mardi. »',gouffre:'Vous lâchez un caillou. Vous attendez. Vous attendez encore.','d-fil':{goal:'fil',if:f=>f.pont,no:'La porte est de l’autre côté du pont.'},
    balancef:{z:'balance',say:'Posez toutes les pépites : les deux plateaux doivent être égaux.',done:'La balance est en équilibre.'},pioche:'Une pioche fendue. Elle a bien mérité sa retraite.',wagonv:'Un wagonnet de minerai. Il pèse le poids d’un éléphant.',squelette:'Un chercheur d’or, très patient.',
    outils:'Des outils bien rangés, sauf celui qu’il faudrait.',rayon:'Des bobines de mèche et des boîtes de clous.',caisses:{z:'triage',say:'Touchez une voie pour prendre sa dernière caisse, puis celle où la poser.',done:'Les caisses sont dans l’ordre.'},etabli:(S,f,u)=>{if(f.meches)return'Des bouts de mèche brûlés.';if(f.etabli){X.open('meches','Touchez les bouts à allumer, puis attendez qu’une mèche s’éteigne.');return}if(u==='dyn'){X.go('etabli');return}return u?'Rien à en faire sur cet établi.':'L’établi de l’artificier, avec ses mèches de toutes les longueurs.'}
  }
});
})();
