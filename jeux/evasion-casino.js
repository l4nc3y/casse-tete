/* Évasion, lieu « Casino » : on ne sort pas sans avoir gagné. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.nim)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,lose,hash,ri,D}=X;
X.grad({csS:['#7a1c34','#26081a'],csB:['#1c4a5a','#081a24'],csV:['#4a2a6a','#180a28'],csC:['#5a4a34','#1e160c'],csK:['#4a5a4a','#161e16'],csF:['#a83a3a','#3a0e14'],csG:['#5a5a60','#22222a'],or:['#ffe9a8','#b87a1c']});
const DO={f:'#2a0c10',leaf:(y,w,h)=>R(0,y,w,h,'#5a1c28',2)+R(6,y+8,w-12,h-16,'none',3,'stroke="#d9a441" stroke-width="2"')+[0,1,2,3,4].map(i=>C(w/2,y+26+i*(h-52)/4,3,'#d9a441')).join('')},VN=['les bouteilles vertes','les lustres','les plantes'];
const neon=(x,y,t,c,z=16)=>T(x,y,t,z,c,`font-weight="700" class="esc-twin" style="filter:drop-shadow(0 0 4px ${c})"`);
const jet=(c='#c8281e',k=1)=>at(0,0,C(0,0,14,c,'stroke="#fff" stroke-width="3" stroke-dasharray="6 5"')+C(0,0,8,'#fff','opacity=".25"')+at(0,0,P(X.star(6),'#fff')),k);
const pil=(x,y,n,c)=>Array.from({length:n},(_,i)=>E(x,y-i*4,9,3.500,c,'stroke="#fff" stroke-width="1" stroke-dasharray="4 2"')).join('');
const seau=()=>P('M-13 -6H13L9 15H-9Z',U('steel'),'stroke="#20272d" stroke-width="1.500"')+[[-6,-8,'#c8281e'],[4,-10,'#2f5fa8'],[0,-5,'#e8a93c'],[9,-6,'#3f8a4a']].map(([x,y,c])=>E(x,y,7,3,c,'stroke="#fff" stroke-width="1"')).join('');
const carte=()=>R(-11,-16,22,32,'#1c1428',3,'stroke="#d9a441" stroke-width="2"')+T(0,5,'VIP',10,'#ffd36b','font-weight="700"');
const as=()=>`<g transform="rotate(-8)">${R(-11,-16,22,32,'#fdfaf0',3,'stroke="#0006"')}${T(-5,-5,'A',10,'#1c1c22','font-weight="700"')}${at(1,4,P('M0 -9L7 1Q9 6 3 6L1 4L3 9H-3L-1 4L-3 6Q-9 6 -7 1Z','#1c1c22'))}</g>`;
const nœud=()=>P('M0 0L-17 -10V10ZM0 0L17 -10V10Z','#16141c','stroke="#d9a441" stroke-width="1.300"')+C(0,0,4,'#d9a441');
const CROU=(k)=>D.tete({hs:0,h:'#1c1c22',m:1,c:'#16141c'}),lustre=(x,y)=>W(`M${x} 0V${y-8}`,'#d9a441',2)+P(`M${x-24} ${y}Q${x} ${y+22} ${x+24} ${y}Z`,U('or'))+[-20,-10,0,10,20].map(a=>C(x+a,y-3,3,'#fff6d8')+P(`M${x+a-2} ${y+6}l2 9l2 -9Z`,'#dff4ff')).join('')+C(x,y+4,46,U('glow'),'opacity=".7"');

function sal(S){
  const f=S.st.f,v=S.p.z.code.v,op=f.portier;let s=D.mur('csS','ray','#ffd36b','csF')+D.haut('#d9a441',9);
  s+=D.g(S,'bar',f.bar,'Bar','#1c4a5a',DO)+D.d(S,'vip',f.vip,'Salon privé','#4a2a6a',DO);
  s+=H('lustres',72,14,216,46,Array.from({length:v[1]},(_,i)=>lustre(180+(i-(v[1]-1)/2)*(210/v[1]),34)).join(''));
  s+=H(op?'go-dehors':'porte',140,84,80,234,neon(180,82,'SORTIE','#7dff9a',12)+P('M142 318V122Q142 90 180 90T218 122V318Z','#d9a441')+P('M148 318V124Q148 97 180 97T212 124V318Z',op?U('aube'):'#2a1018')+(op?P('M148 318V250Q180 236 212 250V318Z','#7a8a9a'):W('M180 97V318M162 104V318M198 104V318','#d9a441',2)+R(148,190,64,6,'#d9a441')));
  if(!op)s+=H('portier',146,196,68,122,P('M150 274H210V318H150Z','#5a1c28','stroke="#d9a441" stroke-width="2.500"')+at(180,294,X.P(X.star(9),'#d9a441'))+at(180,244,D.tete({hs:2,b:1,h:'#3a2414',c:'#22305e',hat:P('M-15 -17H15V-28H-15Z','#22305e')+R(-15,-20,30,4,'#d9a441')}),.95));
  s+=H('machines',66,196,72,122,[0,1].map(i=>R(68+i*36,214,32,104,['#c8303c','#2f5fa8'][i],5,'stroke="#1a0a10" stroke-width="2"')+R(72+i*36,206,24,10,'#ffd36b',3)+R(72+i*36,226,24,22,'#fdfaf0',2)+[0,1,2].map(k=>T(76+k*8+i*36,241,f.interr?'7':['7','♣','★'][(k+i)%3],9,'#c8281e','font-weight="700"')).join('')+C(84+i*36,264,4,'#ffd36b')+R(74+i*36,290,20,10,'#1a0a10',2)+W(`M${101+i*36} 250V230`,'#c9d4db',2.500)+C(101+i*36,228,3.500,'#ff5a4c')).join(''))+loot(S,'seau',102,286,1);
  s+=H('craps',214,252,82,66,P('M210 268H300L290 288H220Z','#1f7a58','stroke="#7a4a1c" stroke-width="4"')+W('M224 288V318M286 288V318','#7a4a1c',6)+at(240,276,`<g transform="rotate(14) scale(.55)">${R(-9,-9,18,18,'#fff',3)}${C(-4,-4,2,'#1c1c22')}${C(4,4,2,'#1c1c22')}</g>`)+at(262,277,`<g transform="rotate(-18) scale(.55)">${R(-9,-9,18,18,'#fff',3)}${C(0,0,2.500,'#c8281e')}</g>`))+loot(S,'cartev',256,262,.95);
  s+=loot(S,'jeton',176,366,1);
  return s;
}
function bar(S){
  const f=S.st.f,v=S.p.z.code.v;let s=D.mur('csB','pan','#5ab0c8','csF')+D.haut('#081a24',12);
  s+=D.d(S,'sal',1,'Grande salle','#7a1c34',DO);
  s+=neon(120,44,'Le Tapis Vert','#ff8ac0',19);
  s+=H('bouteilles',26,60,200,102,[0,1].map(r=>D.etag(28,108+r*50,196,'#8a5a34')).join('')+Array.from({length:12},(_,i)=>{const g=i<v[0],k=(i*5+3)%12,x=40+(k%6)*31,y=k<6?108:158;return P(`M${x-3} ${y-38}h6v11q6 3 6 10v17h-18v-17q0 -7 6 -10Z`,g?'#3f9a5a':['#8c2b34','#d9a441','#7ab0c8'][k%3],'stroke="#0006" stroke-width="1"')+R(x-6,y-14,12,7,'#f4ead0')}).join(''));
  s+=H('barman',98,170,60,66,at(128,212,D.tete({hs:0,h:'#8a4a1c',c:'#fdfdfa',m:0}),1)+at(128,226,nœud(),.5));
  s+=H('comptoirb',16,232,226,86,R(16,240,226,78,'#6a3a20',3,'stroke="#1c0c06" stroke-width="2"')+R(12,232,234,10,'#a8602c',3)+[0,1,2,3].map(i=>R(28+i*54,252,42,54,'none',2,'stroke="#d9a441" stroke-width="1.500"')).join('')+P('M60 220H76L69 230V232H67V230Z','#cfeaf2','opacity=".8"')+P('M190 214H204V232H190Z','#ffd36b','opacity=".8"'))+loot(S,'noeud',220,224,.9);
  return s+H('tabourets',252,246,42,72,E(272,256,17,6,'#c8303c','stroke="#1c0c10" stroke-width="1.500"')+W('M272 262V306M258 316L272 304L286 316','#c9d4db',4));
}
function vip(S){
  const f=S.st.f;let s=D.mur('csV','pan','#b08ae0','csF')+D.haut('#180a28',12)+E(180,374,136,28,'#2a1440','opacity=".8"');
  s+=D.g(S,'sal',1,'Grande salle','#7a1c34',DO)+D.d(S,'cou',f.cou,'Coulisses','#5a5a60',DO);
  s+=H('tableauc',138,30,84,62,R(138,30,84,62,U('or'),3)+R(144,36,72,50,'#1f5a4a')+[0,1,2].map(i=>`<g transform="translate(${162+i*18} 62) rotate(${-14+i*14})">${R(-9,-14,18,28,'#fdfaf0',2)}${T(0,5,['R','D','V'][i],12,i&1?'#c8281e':'#1c1c22','font-weight="700"')}</g>`).join(''));
  s+=H('tablec',70,206,112,112,E(126,262,54,20,'#1f7a58','stroke="#7a4a1c" stroke-width="6"')+R(118,280,16,34,'#7a4a1c')+R(102,312,48,6,'#7a4a1c',2)+[0,1,2,3].map(i=>`<g transform="translate(${98+i*18} ${258+(i&1)*3}) scale(1 .6)">${R(-7,-11,14,22,i<3?'#fdfaf0':'#8c2b34',2,'stroke="#0005"')}</g>`).join(''))+loot(S,'as',126,244,1);
  s+=H('croupier',204,146,70,88,at(238,206,`<g class="esc-sway">${CROU()}</g>`,1.200))+H('tablej',190,226,104,92,P('M188 244H296L286 268H198Z','#1f7a58','stroke="#7a4a1c" stroke-width="5"')+W('M204 268V318M280 268V318','#7a4a1c',7)+pil(218,254,4,'#c8281e')+pil(240,254,5,'#2f5fa8')+pil(262,254,3,'#e8a93c'));
  return s+H('rideauv',68,30,54,150,P('M68 30H122V180Q112 176 104 180T86 180T68 178Z','#7a1c5a')+W('M80 34V176M94 34V178M108 34V176','#4a0c34',3)+W('M66 32H124','#d9a441',5));
}
function cou(S){
  const f=S.st.f,v=S.p.z.code.v;let s=D.mur('csG','bri','#0c0c12','csG')+D.haut('#14141a')+D.sus(180,52);
  s+=D.g(S,'vip',1,'Salon privé','#4a2a6a',DO)+D.d(S,'cai',f.cai,'Caisse','#4a5a4a',D.porte('#5a6a5a','#141c14'));
  s+=H('plantes',72,236,216,82,Array.from({length:v[2]},(_,i)=>D.plante(96+i*(168/Math.max(1,v[2]-1)),318,i&1?'#4a8a4a':'#3f7a5a')).join(''));
  s+=H('costumes',74,96,118,120,W('M76 102H190','#c9d4db',4)+[0,1,2,3].map(i=>W(`M${92+i*28} 102V110`,'#c9d4db',2)+P(`M${92+i*28} 110L${80+i*28} 122L${82+i*28} 200H${102+i*28}L${104+i*28} 122Z`,['#c8303c','#d9a441','#2f5fa8','#1c1c22'][i],'stroke="#0006" stroke-width="1.300"')).join(''));
  s+=H('regle',206,96,56,72,D.note(210,100,48,62,3));
  return s+H('miroirc',268,92,28,120,R(266,92,30,118,U('or'),3)+R(271,97,20,108,'#bfe0ec')+W('M274 190L288 120','#fff',2.500,'opacity=".7"'));
}
function cai(S){
  const f=S.st.f;let s=D.mur('csK','met','#080c08','csG')+D.haut('#0e140e',18);
  s+=D.g(S,'cou',1,'Coulisses','#5a5a60',D.porte('#5a6a5a','#141c14'));
  s+=H('coffrec',118,96,156,184,R(118,100,156,180,'#39463a',6,'stroke="#0a0e0a" stroke-width="3"')+(f.code?R(130,112,132,156,'#0c120c',4)+[164,216].map(y=>R(130,y,132,5,'#5a6a5a')).join('')+[0,1,2,3].map(i=>pil(146+i*20,212,6+i%3*2,['#c8281e','#2f5fa8','#e8a93c','#3f8a4a'][i])).join('')+at(130,0,`<g ${A('code','esc-leaf2','transform:scaleX(.14)')}>${R(0,112,132,156,'#7a8a7a',4)}</g>`):R(130,112,132,156,'#7a8a7a',4,'stroke="#1a241a" stroke-width="2"')+R(162,138,68,24,'#f8efd8',3)+T(196,156,'* * * *',15,'#2a1a10','font-weight="700"')+C(196,208,27,U('steel'),'stroke="#1a241a" stroke-width="3"')+[0,60,120].map(a=>`<g transform="translate(196 208) rotate(${a})">${W('M-21 0H21','#4a5a4a',5)}</g>`).join('')))+loot(S,'lingot',196,150,1.150);
  s+=H('compteuse',66,236,54,82,D.table(66,276,54,'#5a6a5a')+R(72,250,42,26,'#c9d4db',3,'stroke="#1a241a" stroke-width="1.500"')+R(80,240,26,12,'#7ab48a',1)+C(106,264,3,'#7dff9a'));
  return s+H('sacsc',282,250,60,68,[[298,304],[324,304],[311,282]].map(([x,y])=>P(`M${x-11} ${y+12}Q${x-15} ${y-4} ${x-5} ${y-9}L${x-8} ${y-15}H${x+8}L${x+5} ${y-9}Q${x+15} ${y-4} ${x+11} ${y+12}Z`,'#d8c49a','stroke="#6a5430" stroke-width="1.300"')).join(''));
}
X.add('casino',{
  n:'Casino',d:'Le portier est formel : on ne quitte pas le Tapis Vert les poches vides. Il vous reste un jeton, trouvé par terre. Cinq salles.',
  start:'« Désolé, la maison a une règle : on sort gagnant, ou on ne sort pas. » Vos poches sont vides.',out:'Jackpot !',win:'Vous avez fait sauter la banque !',
  rooms:[['sal','Grande salle','dans la grande salle','La grande salle. Ça clignote, ça tinte, ça brille.',sal],['bar','Bar','au bar','Le bar du Tapis Vert. Un verre d’eau : hors de prix.',bar],['vip','Salon privé','dans le salon privé','Le salon privé. On y parle bas et on y joue gros.',vip],['cou','Coulisses','en coulisses','Les coulisses. Moins de paillettes, plus de poussière.',cou],['cai','Salle du coffre','dans la salle du coffre','La salle du coffre. Le vrai trésor de la maison.',cai]],
  floors:[['Étage',['vip','cou']],['Rez-de-chaussée',['sal','bar']],['Sous-sol',['cai']]],
  items:{jeton:['Jeton oublié',jet()],seau:['Seau de jetons',seau()],cartev:['Carte VIP',carte()],noeud:['Nœud papillon',nœud()],as:['As de pique',as()],lingot:['Lingot du jackpot',P('M-16 9L-10 -9H10L16 9Z',U('or'),'stroke="#7a4f12" stroke-width="1.500"')+T(0,5,'999',8,'#7a4f12','font-weight="700"')]},
  enig:{
    interr:{t:'interr',title:'La machine à sous'},
    de:{t:'de',title:'Le dé qui roule'},
    cartes:{t:'cartes',title:'La carte qui manque'},
    nim:{t:'nim',title:'Le duel des jetons',foe:'Le croupier'},
    code:{t:'code',title:'Le coffre du jackpot',c:'#7a8a7a',ink:'#10180f',make:L=>X.sums([3+ri(5),2+ri(3),2+ri(4)],L)}
  },
  papers:{reglec:S=>['Note de service',`<p>Rappel du code du coffre, pour les étourdis :</p><ol>${S.p.z.code.ex.map(e=>`<li>${X.sumTxt(e,VN)}</li>`).join('')}</ol><p>Et prière d’arroser les plantes des coulisses.</p><p class="sg">La direction</p>`]},
  goals:[
    {k:'t_jeton',r:'sal'},
    {k:'jeton',r:'sal',h:'machines',if:f=>f.t_jeton,run:S=>lose(S,'jeton'),m:'Le jeton tombe dans la fente. La machine s’éclaire… à moitié.',n:'prise',s:['Un jeton, ça se joue.','Touchez le jeton, puis les machines à sous.']},
    {k:'interr',r:'sal',h:'machines',if:f=>f.jeton,m:'7 – 7 – 7 ! Un seau entier de jetons dégringole.',n:'carillon',s:['Toutes les lampes de la machine doivent s’allumer ensemble.']},
    {k:'t_seau',r:'sal',if:f=>f.interr},
    {k:'mise',r:'sal',h:'craps',if:f=>f.t_seau,run:S=>lose(S,'seau'),m:'Vous misez tout. La table retient son souffle.',n:'prise',s:['Avec un seau de jetons, on peut s’asseoir à la table de dés.','Touchez le seau, puis la table verte.']},
    {k:'de',r:'sal',h:'craps',if:f=>f.mise,m:'La bonne face, sur la bonne case ! On vous glisse une carte VIP.',n:'carillon',s:['Faites rouler le dé de case en case : il doit finir sur la case marquée, avec la bonne face dessus.']},
    {k:'t_cartev',r:'sal',if:f=>f.de},
    {k:'bar',r:'sal',h:'d-bar',if:f=>f.t_cartev,m:'Le barman vous salue par votre nom. Curieux.',n:'porte',s:['Pour le salon privé, il faut aussi une tenue. Le bar est juste à côté.','Touchez la porte de gauche de la grande salle.']},
    {k:'t_noeud',r:'bar',if:f=>f.bar},
    {k:'vip',r:'sal',h:'d-vip',if:f=>f.t_cartev&&f.t_noeud,run:S=>{lose(S,'cartev');lose(S,'noeud')},m:'Carte VIP, nœud papillon : le salon privé s’ouvre.',n:'porte',s:['Vous avez la carte et la tenue.','Dans la grande salle, touchez la carte VIP, puis la porte de droite.']},
    {k:'cartes',r:'vip',h:'tablec',if:f=>f.vip,m:'Trois donnes, trois fois juste. L’as de pique est à vous.',n:'carillon',s:['À la table ronde, il manque chaque fois une carte dans la suite.']},
    {k:'t_as',r:'vip',if:f=>f.cartes},
    {k:'defi',r:'vip',h:'croupier',if:f=>f.t_as,run:S=>lose(S,'as'),m:'Le croupier retourne l’as. « Un vrai joueur. Un duel ? »',n:'prise',s:['Le croupier ne joue qu’avec ceux qui ont un as dans la manche.','Touchez l’as de pique, puis le croupier.']},
    {k:'nim',r:'vip',h:'croupier',if:f=>f.defi,m:'Le dernier jeton est pour vous ! Beau joueur, le croupier ouvre les coulisses.',n:'carillon',s:['À ce jeu, il y a une façon de toujours gagner.']},
    {k:'cou',r:'vip',h:'d-cou',if:f=>f.nim,m:'Derrière le rideau, les coulisses.',n:'porte',s:['Le croupier a débloqué une porte.','Touchez la porte de droite du salon privé.']},
    {k:'cai',r:'cou',h:'d-cai',if:f=>f.cou,m:'La salle du coffre n’est même pas fermée. Quelle confiance.',n:'porte',s:['Une porte grise, au fond des coulisses.','Touchez la porte de droite des coulisses.']},
    {k:'code',r:'cai',h:'coffrec',if:f=>f.cai,m:'Le coffre du jackpot s’ouvre !',n:'fin',d:1300,s:S=>['Une note de service, en coulisses, dit comment retrouver le code.','Les bouteilles vertes sont au bar, les lustres dans la grande salle, les plantes en coulisses.',`Il y a ${S.p.z.code.v[0]} bouteilles vertes, ${S.p.z.code.v[1]} lustres et ${S.p.z.code.v[2]} plantes.`]},
    {k:'t_lingot',r:'cai',if:f=>f.code},
    {k:'portier',r:'sal',h:'portier',if:f=>f.t_lingot,run:S=>lose(S,'lingot'),m:'« Un gagnant ! » Le portier s’incline et pousse la porte.',n:'fin',d:1300,s:['Le portier ne laisse sortir que les gagnants. Montrez-lui de quoi vous êtes capable.','Dans la grande salle, touchez le lingot, puis le portier.']},
    {k:'sortie',r:'sal',h:'go-dehors',if:f=>f.portier,m:'L’air de la nuit. Vous avez même de quoi prendre un taxi.',n:'carillon',d:1500,s:['La porte est ouverte : sortez !']}
  ],
  spots:{
    porte:'La porte dorée. Le portier fait un petit non de la tête.','go-dehors':{goal:'sortie'},portier:(S,f,u)=>{if(u==='lingot'){X.go('portier');return}return u?'« Gardez ça pour la table de jeu. »':'« On ne sort pas les poches vides. Règle de la maison. »'},lustres:S=>`Des lustres de cristal : ${S.p.z.code.v[1]}. La facture d’électricité doit être salée.`,
    machines:(S,f,u)=>{if(f.interr)return'7 – 7 – 7. La machine en fume encore.';if(f.jeton){X.open('interr','Allumez toutes les lampes.');return}if(u==='jeton'){X.go('jeton');return}return u?'La fente n’accepte que les jetons.':'Des machines à sous. Sans jeton, elles ne font que cligner de l’œil.'},craps:(S,f,u)=>{if(f.de)return'La table parle encore de votre coup.';if(f.mise){X.open('de','Faites rouler le dé jusqu’à la case marquée.');return}if(u==='seau'){X.go('mise');return}return u?'« Des jetons, s’il vous plaît. »':'Une table de dés. Mise minimale : un seau de jetons.'},
    'd-bar':{goal:'bar',if:f=>f.t_cartev,no:'« Le bar est réservé aux membres. »'},'d-vip':(S,f,u)=>{if(u==='cartev'&&f.t_noeud){X.go('vip');return}return u==='cartev'?'« La carte, oui. Mais votre tenue… Il manque un nœud papillon. »':u?'« Une carte VIP, s’il vous plaît. »':'« Salon privé : carte VIP et tenue correcte exigées. »'},
    bouteilles:S=>`Des bouteilles de toutes les couleurs, dont ${S.p.z.code.v[0]} vertes.`,barman:'« On vous prête un nœud papillon. La maison pense à tout. »',comptoirb:'Le comptoir colle un peu.',tabourets:'Un tabouret qui tourne. Vous résistez. Non, vous ne résistez pas.',
    tableauc:'Le roi, la dame et le valet. Une affaire de famille.',tablec:{z:'cartes',say:'Trouvez la valeur, puis la couleur de la carte qui manque.',done:'Les cartes sont rangées.'},croupier:(S,f,u)=>{if(f.nim)return'« Vous reviendrez. Ils reviennent toujours. »';if(f.defi){X.open('nim','Prenez des jetons. Celui qui prend le dernier gagne.');return}if(u==='as'){X.go('defi');return}return u?'Le croupier hausse un sourcil.':'« Je ne joue pas avec n’importe qui. Montrez-moi un as. »'},tablej:'Trois piles de jetons, bien alignées. Le croupier les surveille.',rideauv:'Un rideau de velours. Derrière : un mur. Déception.','d-cou':{goal:'cou',if:f=>f.nim,no:'Une porte marquée « Personnel ». Le croupier vous regarde.'},
    plantes:S=>`Les plantes des coulisses : ${S.p.z.code.v[2]}. Elles ont soif.`,costumes:'Des costumes à paillettes. Aucun à votre taille.',regle:{paper:'reglec',say:'Une note de service, recopiée dans votre carnet.'},miroirc:'Vous ajustez votre col. Pas mal.','d-cai':{goal:'cai'},
    coffrec:{z:'code',say:'Le code du coffre : trois ou quatre chiffres.',done:'Le coffre est grand ouvert.'},compteuse:'Une compteuse de billets. Elle s’ennuie, ce soir.',sacsc:'Des sacs de pièces. Trop lourds, et trop voyants.'
  }
});
})();
