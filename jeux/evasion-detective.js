/* Évasion, lieu « Agence de détective » : une affaire à boucler avant le matin. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.monteplat)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,lose,hash,ri,D}=X;
X.grad({deB:['#5a5040','#1f1a14'],deL:['#5a1c1c','#1c0808'],deA:['#4a5048','#191c18'],deS:['#4e5a66','#171c22'],deC:['#46503c','#191e14'],deF:['#6a5236','#21180e'],deG:['#5a5e62','#222528']});
const DO=D.porte('#5a3a24','#1c0e06',1),VN=['les chapeaux','les tasses','les dossiers rouges'];
const store=(x,y,w,h)=>R(x,y,w,h,'#14233c')+C(x+w*.75,y+h*.25,6,'#f6f0d6')+W(Array.from({length:Math.floor(h/9)},(_,i)=>`M${x} ${y+5+i*9}H${x+w}`).join(''),'#c9b890',4)+R(x-4,y-5,w+8,6,'#3a2414',1);
const chap=(x,y,c)=>at(x,y,E(0,4,15,4,c)+P('M-9 4Q-10 -10 0 -9T9 4Z',c)+R(-9,0,18,3,'#0006'));
const tasse=(x,y)=>at(x,y,P('M-6 -6H5V4Q5 7 -1 7T-6 4Z','#f4f1e8','stroke="#0004"')+W('M5 -4Q10 -4 9 0T5 3','#f4f1e8',1.800));
const doss=(x,y)=>P(`M${x} ${y}h9l2 -3h9v16h-20Z`,'#b3322e','stroke="#4a100e" stroke-width="1"');
const photo=(x,y,a=0,c='#cfd8de')=>`<g transform="translate(${x} ${y}) rotate(${a})">${R(-13,-15,26,30,'#f7f4ea',1,'stroke="#0003"')}${R(-10,-12,20,18,c)}</g>`;
const ph=()=>photo(-3,1,-8,'#7a8a9a')+photo(5,0,9,'#8a7a6a');
const fic=()=>R(-14,-16,28,32,'#f4ecd8',2,'stroke="#6a5436" stroke-width="1.500"')+at(0,-4,D.tete({hat:'',c:'#3a4a63'}),.36)+W('M-9 9H9M-9 13H4','#6a5436',1.500);
const carn=()=>R(-12,-16,24,32,'#2a3a30',2,'stroke="#0e1812" stroke-width="1.500"')+W('M-7 -16V16','#0e1812',1.500)+R(-3,-9,12,8,'#f4ecd8',1)+W('M12 -4H15V4H12','#d9a441',2);
const mand=()=>R(-13,-17,26,34,U('pap'),1,'stroke="#7a5a30" stroke-width="1.200"')+W('M-8 -11H8M-8 -6H8M-8 -1H4','#5a4020',1.500)+C(5,9,6,'#b3261e')+C(5,9,3,'#d8584c');
const loupe=()=>C(-4,-4,11,'#cfeaf2','opacity=".5"')+C(-4,-4,11,'none',`stroke="${'#d9a441'}" stroke-width="3.500"`)+W('M4 5L15 16','#5a3420',5.500);
const WHO=[['Mme Violet',D.tete({hs:3,h:'#d8d8d4',c:'#6a4a8a'})],['M. Leroux',D.tete({hs:0,h:'#c8582c',m:1,c:'#3a4a3a'})],['Dr Brun',D.tete({hs:2,g:1,c:'#7a5a3a'})],['Mlle Rose',D.tete({hs:1,h:'#e8c070',c:'#c85a7a'})],['Col. Gris',D.tete({hs:0,h:'#a8a8a8',m:1,b:0,c:'#4a5060'})],['Mme Azur',D.tete({hs:1,h:'#1c1c22',c:'#2f6a9a'})]];

function bur(S){
  const f=S.st.f,v=S.p.z.code.v,op=f.porte;let s=D.mur('deB','pan','#a88a5a','deF')+D.haut('#1c140c')+D.sus(180,60,'#2f6a4a');
  s+=D.g(S,'lab',f.lab,'Labo','#5a1c1c',DO)+D.d(S,'arc',f.arc,'Archives','#4a5048',DO);
  s+=H(op?'go-dehors':'porte',150,96,60,222,R(152,100,56,218,'#1c0e06',2)+R(157,106,46,212,op?U('aube'):'#6a4428')+(op?P('M157 250Q180 236 203 250V318H157Z','#6a7480'):R(162,114,36,86,'#cfd8c8',1,'opacity=".9"')+T(180,150,'AGENCE',8.500,'#1c2a22','font-weight="700"')+T(180,162,'Corvin & Cie',7,'#1c2a22')+C(196,222,3.500,U('laiton'))+R(162,236,36,70,'none',2,'stroke="#2a180c" stroke-width="2"')));
  s+=H('fenetre',76,50,62,82,store(80,56,54,70));
  s+=H('chapeaux',222,70,76,96,W('M260 72V164','#5a3420',5)+Array.from({length:v[0]},(_,i)=>chap(260+(i&1?17:-17),84+(i>>1)*24+(i&1)*8,['#3a3a42','#6a4a2a','#2a3a4a','#5a2a2a','#4a4a3a'][i])).join(''));
  s+=R(66,232,78,8,'#8a5a34',2)+R(70,240,70,78,'#4a2c18',2,'stroke="#1c0e06" stroke-width="1.500"')+R(76,248,58,28,'#0003',1)+R(76,280,58,30,'#0003',1);
  s+=H('bureau',66,204,78,46,D.note(92,216,26,18,-6)+Array.from({length:v[1]},(_,i)=>tasse(76+i*13.500,226)).join(''))+loot(S,'loupe',130,216,.8);
  s+=H('tapis',96,338,168,60,P('M112 340H248L268 396H92Z','#3a4a5a','stroke="#8fa0ad" stroke-width="2"')+(f.tapis?P('M112 340H150L118 362Z','#6a7a8a'):'')+W('M126 350H234M116 384H244','#8fa0ad',1.200,'opacity=".6"'))+loot(S,'clel',122,352,.9);
  s+=H('coffre',222,236,70,82,R(224,240,66,76,'#39424b',4,'stroke="#10161c" stroke-width="2.500"')+(f.code?R(231,248,52,60,'#0c1014',2)+at(231,0,`<g ${A('code','esc-leaf','transform:scaleX(.14)')}>${R(0,248,52,60,'#59656f',2)}</g>`):R(231,248,52,60,'#59656f',2,'stroke="#1a2026" stroke-width="1.500"')+R(240,256,34,13,'#f4ecd8',2)+T(257,266,'0 0 0',10,'#2a1a10','font-weight="600"')+C(257,288,10,U('steel'),'stroke="#1a2026" stroke-width="2"')+W('M257 280V296M249 288H265','#1a2026',2)))+loot(S,'cle',257,282,1);
  return s;
}
function lab(S){
  const f=S.st.f;let s=D.mur('deL','car','#ff6a5a','deG')+D.haut('#1c0808')+D.sus(110,56,'#b3261e')+C(110,66,130,'#ff3a28','opacity=".12"');
  s+=D.d(S,'bur',1,'Bureau','#5a5040',DO)+R(14,150,46,168,'#2a0e0e',2)+W('M22 160H52M22 190H52M22 220H52','#4a1c1c',3);
  s+=H('corde',70,86,222,72,W('M68 96Q180 112 294 94','#e8d8b0',2)+[88,122,156,192,228,264].map((x,i)=>photo(x,118+Math.sin(i)*3,(i%3-1)*4,['#8a6a5a','#6a5a5a','#9a7a6a','#7a5a4a','#8a7a6a','#6a4a4a'][i])+R(x-2,99,4,8,'#e8d8b0',1)).join(''));
  s+=H('table',72,216,140,102,D.table(72,236,140,'#4a2620')+[88,130,172].map((x,i)=>R(x-16,224,34,12,['#c8a89a','#a88a8a','#d8c0b0'][i],2,'stroke="#1c0808" stroke-width="1.500"')).join('')+(f.montage?'':[0,1,2,3].map(i=>photo(90+i*32,214,(i%3-1)*12,'#8a6a5a')).join('')))+loot(S,'photos',142,212,1.050);
  return s+H('agrandi',224,150,66,168,D.table(222,276,72,'#4a2620')+R(236,270,44,8,'#2a2a30')+W('M274 270V166','#8b98a8',5)+P('M238 192H272V214L262 232H248L238 214Z','#2a2a30','stroke="#8b98a8" stroke-width="1.500"')+P('M248 232L240 268H270L262 232Z','#ffb0a0','opacity=".25"'));
}
function arc(S){
  const f=S.st.f,v=S.p.z.code.v;let s=D.mur('deA','bri','#0a0c0a','deG')+D.haut('#141814')+D.sus(180,52);
  s+=D.g(S,'bur',1,'Bureau','#5a5040',DO)+D.d(S,'sal',f.sal,'Témoins','#4e5a66',DO);
  s+=H('armoires',68,150,108,168,[0,1,2].map(i=>R(70+i*36,170,33,148,['#6a7468','#5e685c','#6a7468'][i],2,'stroke="#141a14" stroke-width="1.500"')+[0,1,2,3].map(k=>R(74+i*36,176+k*35,25,28,'none',1,'stroke="#141a14" stroke-width="1.200"')+R(81+i*36,186+k*35,11,5,U('laiton'),1)).join('')).join(''));
  s+=H('dossiers',66,128,112,42,Array.from({length:v[2]},(_,i)=>doss(72+(i%4)*27,i<4?155:134)).join(''));
  s+=H('tableaup',186,86,104,120,R(186,90,104,112,'#8a6238',2,'stroke="#3a2412" stroke-width="3"')+at(238,146,f.portrait?`<g transform="scale(.5)">${X.PZ.portrait.visage(S.p.z.portrait.v)}</g>`:R(-26,-34,52,68,'#f4ecd8',1)+T(0,10,'?',34,'#6a5436','font-weight="700"'))+photo(204,112,-8)+photo(274,184,10,'#a8b0a0')+W('M204 112L238 146L274 184','#c8281e',1.300));
  return s+H('fauteuil',196,226,82,92,P('M204 318V256Q204 236 237 236T270 256V318Z','#6a3a24','stroke="#1c0e06" stroke-width="2"')+R(196,272,82,20,'#7a4a2e',6))+loot(S,'fiche',238,268,1);
}
function sal(S){
  const f=S.st.f;let s=D.mur('deS','met','#0e1216','deG')+D.haut('#14181c')+D.sus(180,66)+C(180,120,120,'#fff3c8','opacity=".07"');
  s+=D.g(S,'arc',1,'Archives','#4a5048',DO)+D.d(S,'car',f.car,'Cartes','#46503c',DO);
  s+=H('miroir',80,74,200,70,R(82,76,196,64,'#1a242c',2,'stroke="#8b98a8" stroke-width="4"')+W('M100 132L140 84M116 134L156 86M220 134L258 90','#fff',2.500,'opacity=".18"'));
  s+=H('temoins',96,172,170,82,[0,1,2].map(i=>at(128+i*54,212,WHO[[0,1,2][i]][1],1)).join(''));
  s+=R(84,246,194,10,'#8b98a8',2)+R(94,256,8,62,'#4a5663')+R(260,256,8,62,'#4a5663')+H('magneto',104,222,46,26,R(106,228,42,18,'#2a3038',2)+C(117,235,5,'#8b98a8')+C(136,235,5,'#8b98a8'))+loot(S,'carnet',214,238,.95);
  return s+H('chaise',150,270,60,50,R(154,274,52,8,'#5a3a24',2)+W('M160 282V318M200 282V318','#5a3a24',5));
}
function car(S){
  const f=S.st.f;let s=D.mur('deC','pan','#a8b078','deF')+D.haut('#14180e')+D.sus(180,54,'#2f6a4a');
  s+=D.g(S,'sal',1,'Témoins','#4e5a66',DO);
  s+=H('plan',74,76,212,128,R(76,78,208,124,'#26402f',2,'stroke="#8a6238" stroke-width="5"')+W('M100 108L180 96L262 116M100 108L118 176L190 160L180 96M190 160L262 116M190 160L254 182M118 176L254 182','#e4dcc4',2.500)+[[100,108],[180,96],[262,116],[118,176],[190,160],[254,182]].map(([x,y],i)=>C(x,y,6,['#ff5a4c','#ffd36b','#5fd4ff','#7dff9a','#ffb0d0','#fff'][i],'stroke="#0e1810" stroke-width="1.500"')).join(''));
  s+=H('bureau2',86,226,120,92,D.table(86,248,120)+R(100,234,40,14,'#f4ecd8',1)+R(150,228,34,20,'#3a4a3a',2)+C(167,238,6,'#8b98a8'))+loot(S,'mandat',118,232,1);
  return s+H('globe',222,216,62,102,C(252,248,26,'#4f8ab0','stroke="#d9a441" stroke-width="3"')+P('M238 236Q250 228 258 238T244 254ZM256 252Q268 246 272 256T258 266Z','#6a9a5a')+W('M252 276V304M234 312H270','#8a5a34',6))+H('plante',290,232,50,86,D.plante(318,318,'#4a7a3a'));
}
X.add('detective',{
  n:'Agence de détective',d:'Votre associé vous a enfermé avec l’affaire du collier : pas de solution, pas de sortie. Cinq pièces, six suspects.',
  start:'Un mot sur la porte : « Tu sortiras quand l’affaire sera bouclée. Bonne nuit ! » La clé est dans le coffre.',out:'Affaire classée !',win:'Affaire classée !',
  rooms:[['bur','Bureau','dans le bureau','Le bureau. La pluie tape derrière les stores.',bur],['lab','Labo photo','au labo photo','Le labo photo, baigné de lumière rouge.',lab],['arc','Archives','aux archives','Les archives de l’agence. Cent affaires, dont une de trop.',arc],['sal','Salle des témoins','dans la salle des témoins','La salle des témoins. Tout le monde parle en même temps.',sal],['car','Salle des cartes','dans la salle des cartes','La salle des cartes. Toute la ville tient sur un mur.',car]],
  floors:[['Étage',['sal','car']],['Rez-de-chaussée',['bur','lab','arc']]],
  items:{loupe:['Loupe',loupe()],clel:['Clé du labo',key('#aeb9c2')],photos:['Photos de la scène',ph()],fiche:['Fiche du suspect',fic()],carnet:['Carnet d’alibis',carn()],mandat:['Mandat signé',mand()],cle:['Clé de l’agence',key('#f0c550')]},
  enig:{
    montage:{t:'montage',title:'Les photos dans l’ordre',lab:'Pellicule',ok:'Vérifier'},
    portrait:{t:'portrait',title:'Le portrait-robot'},
    menteurs:{t:'menteurs',title:'Qui ment ?',who:WHO},
    alibis:{t:'alibis',title:'Vérifier les alibis',who:WHO},
    code:{t:'code',title:'Le coffre de l’agence',c:'#59656f',ink:'#fff',make:L=>X.sums([3+ri(3),2+ri(3),4+ri(5)],L)}
  },
  papers:{mot:S=>['Au dos du mandat',`<p>« Bravo ! Le code du coffre est sous ton nez, il suffit de compter : »</p><ol>${S.p.z.code.ex.map(e=>`<li>${X.sumTxt(e,VN)}</li>`).join('')}</ol><p class="sg">ton associé</p>`]},
  goals:[
    {k:'t_loupe',r:'bur'},
    {k:'tapis',r:'bur',h:'tapis',if:f=>f.t_loupe,run:S=>lose(S,'loupe'),m:'La loupe révèle une bosse : une clé était cachée sous le tapis.',n:'prise',s:['Un détective regarde les choses de près. Même par terre.','Touchez la loupe, puis le tapis.']},
    {k:'t_clel',r:'bur',if:f=>f.tapis},
    {k:'lab',r:'bur',h:'d-lab',if:f=>f.t_clel,run:S=>lose(S,'clel'),m:'Le labo photo est ouvert. Attention à la marche.',n:'porte',s:['La petite clé sent le produit photo.','Touchez la clé, puis la porte de gauche.']},
    {k:'montage',r:'lab',h:'table',if:f=>f.lab,m:'Dans le bon ordre, les photos racontent toute la soirée.',n:'carillon',s:['Les photos du labo sont mélangées. Remettez-les dans l’ordre du temps.']},
    {k:'t_photos',r:'lab',if:f=>f.montage},
    {k:'arc',r:'bur',h:'d-arc',if:f=>f.t_photos,m:'Les archives : un seul tiroir est resté ouvert.',n:'porte',s:['Avec les photos, il est temps de fouiller les archives.','Au bureau, touchez la porte de droite.']},
    {k:'punaise',r:'arc',h:'tableaup',if:f=>f.arc&&f.t_photos,run:S=>lose(S,'photos'),m:'Les photos sont au mur, avec les témoignages. Un visage commence à apparaître.',n:'bois',s:['Un tableau attend des photos aux archives.','Touchez les photos, puis le tableau.']},
    {k:'portrait',r:'arc',h:'tableaup',if:f=>f.punaise,m:'C’est lui ! Sa fiche glisse d’un dossier.',n:'carillon',s:['Les témoins ont décrit le même homme. Composez son portrait.']},
    {k:'t_fiche',r:'arc',if:f=>f.portrait},
    {k:'sal',r:'arc',h:'d-sal',if:f=>f.t_fiche,run:S=>lose(S,'fiche'),m:'Le portier regarde la fiche et s’écarte.',n:'porte',s:['Pour interroger les témoins, il faut montrer un suspect.','Touchez la fiche, puis la porte de droite des archives.']},
    {k:'menteurs',r:'sal',h:'temoins',if:f=>f.sal,m:'Le silence se fait. Un témoin pousse son carnet vers vous.',n:'clef',s:['Les témoins se contredisent. Le nombre de menteurs, lui, est sûr.']},
    {k:'t_carnet',r:'sal',if:f=>f.menteurs},
    {k:'car',r:'sal',h:'d-car',if:f=>f.t_carnet,m:'La ville entière, avec ses rues et ses minutes de marche.',n:'porte',s:['Un carnet d’alibis se vérifie sur un plan.','Touchez la porte de droite de la salle des témoins.']},
    {k:'carnet_',r:'car',h:'plan',if:f=>f.car,run:S=>lose(S,'carnet'),m:'Les alibis sont notés à côté du plan.',n:'bois',s:['Le plan de la ville permet de vérifier des trajets.','Touchez le carnet d’alibis, puis le plan.']},
    {k:'alibis',r:'car',h:'plan',if:f=>f.carnet_,m:'Cet alibi ne tient pas debout. Le mandat était déjà signé !',n:'carillon',s:['Certains trajets sont impossibles dans le temps annoncé.']},
    {k:'t_mandat',r:'car',if:f=>f.alibis},
    {k:'mandat_',r:'bur',h:'coffre',if:f=>f.t_mandat,run:S=>{lose(S,'mandat');X.look('mot')},m:'Au dos du mandat, votre associé a écrit la règle du code.',n:'prise',s:['Le mandat doit revenir au bureau.','Au bureau, touchez le mandat, puis le coffre.']},
    {k:'code',r:'bur',h:'coffre',if:f=>f.mandat_,m:'Le coffre s’ouvre. Dedans : la clé, et un sandwich.',n:'clef',s:S=>['Le mot de votre associé dit où compter : les chapeaux et les tasses au bureau, les dossiers rouges aux archives.',`Il y a ${S.p.z.code.v[0]} chapeaux, ${S.p.z.code.v[1]} tasses et ${S.p.z.code.v[2]} dossiers rouges.`]},
    {k:'t_cle',r:'bur',if:f=>f.code},
    {k:'porte',r:'bur',h:'porte',if:f=>f.t_cle,run:S=>lose(S,'cle'),m:'La clé tourne. La pluie s’est arrêtée.',n:'fin',d:1300,s:['Vous avez la clé de l’agence.','Touchez la clé, puis la porte vitrée.']},
    {k:'sortie',r:'bur',h:'go-dehors',if:f=>f.porte,m:'Dehors, votre associé applaudit, deux cafés à la main.',n:'carillon',d:1500,s:['La porte est ouverte : sortez !']}
  ],
  spots:{
    porte:{goal:'porte',use:'cle',no:'Fermée. Votre associé a pensé à tout.'},'go-dehors':{goal:'sortie'},fenetre:'Troisième étage. Vous êtes détective, pas acrobate.',chapeaux:S=>`Un portemanteau et des chapeaux : ${S.p.z.code.v[0]}. Un pour chaque enquête.`,bureau:S=>`Une nuit de travail : ${S.p.z.code.v[1]} tasses à café, toutes vides.`,
    tapis:{goal:'tapis',use:'loupe',no:'Un vieux tapis. Quelque chose cloche, mais quoi ? Il faudrait regarder de plus près.',done:'Un tapis tout ce qu’il y a de plus plat.'},coffre:(S,f,u)=>{if(f.code)return'Le coffre est vide. Le sandwich était bon.';if(f.mandat_){X.open('code','Le mot de votre associé dit ce qu’il faut compter.');return}if(u==='mandat'){X.go('mandat_');return}return u?'Le coffre ne se laisse pas acheter.':'Le coffre de l’agence. Une étiquette : « Pas avant d’avoir un mandat ! »'},
    'd-lab':{goal:'lab',use:'clel',no:'Le labo photo est fermé à clé.'},'d-arc':{goal:'arc',if:f=>f.t_photos,no:'Aux archives ? Pour chercher quoi ? Il vous faut d’abord des indices.'},
    corde:'Des photos qui sèchent. L’une d’elles est surtout une photo de pouce.',table:{z:'montage',say:'Touchez deux photos pour les échanger.',done:'Les photos sont dans l’ordre.'},agrandi:'Un agrandisseur. Il fait paraître les problèmes plus gros.',
    armoires:'Des affaires classées de A à Z. Le Z est vide.',dossiers:S=>`Des dossiers rouges, « à traiter d’urgence » depuis dix ans. Il y en a ${S.p.z.code.v[2]}.`,tableaup:(S,f,u)=>{if(f.portrait)return'Le visage du suspect vous fixe.';if(f.punaise){X.open('portrait','Recoupez les témoignages, puis comparez.');return}if(u==='photos'){X.go('punaise');return}return u?'Cela n’a rien à faire sur ce tableau.':'Un tableau d’enquête, avec un grand point d’interrogation.'},fauteuil:'Le fauteuil des longues réflexions. Un peu trop confortable.','d-sal':{goal:'sal',use:'fiche',no:'« Pas d’interrogatoire sans suspect », dit le portier derrière la porte.'},
    miroir:'Une glace sans tain. Vous vous faites une grimace, au cas où.',temoins:{z:'menteurs',say:'Lisez bien combien disent la vérité, puis désignez le coupable.',done:'Les témoins n’ont plus rien à dire.'},magneto:'Le magnétophone tourne. Il a tout enregistré, même les soupirs.',chaise:'La chaise des suspects. Un pied est plus court que les autres. C’est voulu.','d-car':{goal:'car',if:f=>f.t_carnet,no:'La salle des cartes ? Il faudrait d’abord des trajets à vérifier.'},
    plan:(S,f,u)=>{if(f.alibis)return'Le trajet impossible est entouré en rouge.';if(f.carnet_){X.open('alibis','Cherchez les trajets trop courts pour être vrais.');return}if(u==='carnet'){X.go('carnet_');return}return u?'Rien à voir avec un plan de ville.':'Un plan de la ville, avec les minutes de marche entre chaque lieu.'},bureau2:'Des punaises, de la ficelle rouge, un téléphone muet.',globe:'Un globe. L’affaire n’est pas internationale, mais il est joli.',plante:'Elle a vu passer tous les coupables et n’a jamais parlé.'
  }
});
})();
