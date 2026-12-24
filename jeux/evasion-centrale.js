/* Évasion, lieu « Centrale électrique ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,gear,hash,D}=X;
X.grad({nsa:['#6a8a94','#22323a'],nsb:['#4a6a7a','#14222a'],nsc:['#3a4a5a','#0e161e'],nsd:['#6a5a3a','#221c0e'],nsf:['#7a868c','#33393d']});
const G=X.portes({acc:['Accueil','#6a8a94'],tur:['Turbines','#4a7a9a'],com:['Commande','#3a4a6a'],tra:['Transfo','#8a7a3a']},D.porte('#e0a02c','#1c1a14',1));
const eclair=(k=1,c='#ffd36b')=>`<g transform="scale(${k})">${P('M3 -16L-9 3H-1L-4 16L9 -4H1L6 -16Z',c,'stroke="#5a3a08" stroke-width="1.200"')}</g>`;
const danger=(x,y,k=1)=>at(x,y,P('M0 -17L18 14H-18Z','#ffd36b','stroke="#1c1a14" stroke-width="3" stroke-linejoin="round"')+at(0,3,eclair(.6,'#1c1a14')),k);
const casqueC=()=>P('M-15 6Q-16 -14 0 -14T15 6Z','#fff','stroke="#4a5663" stroke-width="1.500"')+R(-19,5,38,5,'#e4e8ea',2,'stroke="#4a5663" stroke-width="1"')+R(-3,-16,6,18,'#e0a02c',2);
const gants=()=>P('M-14 14V-2Q-16 -12 -12 -14T-8 -6V-14Q-5 -18 -3 -14V-6V-13Q1 -16 2 -12V-2L6 -6Q10 -6 8 -1L2 8V14Z','#ff8a3c','stroke="#5a240a" stroke-width="1.500"')+R(-15,11,18,7,'#ffd36b',2);
const fusible=()=>R(-14,-6,28,12,'#dfeaf0',3,'stroke="#4a5663" stroke-width="1.500"')+R(-18,-7,7,14,'#c9a04a',2)+R(11,-7,7,14,'#c9a04a',2)+W('M-10 0Q-5 -5 0 0T10 0','#c8402c',1.800);
function acc(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nsa','car','#dfe8ec','nsf')+D.haut('#2a3a42',14)+D.sus(110,34)+D.sus(250,34);
  s+=G.g(S,'tur')+G.d(S,'com');
  s+=H(fin?'go-dehors':'sas',132,96,98,222,R(134,98,94,220,'#39424b',3)+(fin?R(141,106,80,212,U('aube'))+C(182,150,14,'#fff6d8')+W('M150 318L172 250H192L212 318','#8a9a7a',3):R(141,106,38,212,'#8b98a8')+R(183,106,38,212,'#8b98a8')+R(141,196,80,12,'#ffd36b')+P('M147 208L159 196H169L157 208ZM171 208L183 196H193L181 208ZM195 208L207 196H217L205 208Z','#1c1a14'))+C(181,90,5,fin?'#7dff9a':'#ff5a4c'));
  s+=H('pointeuse',72,150,54,76,R(76,154,46,68,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+C(99,172,12,'#fbf4e2')+W('M99 172V164M99 172L105 175','#1c1a14',1.800)+R(84,192,30,6,'#0e1216')+(f.perforee?R(88,184,22,12,'#f0dca8',1):'')+C(99,210,4,f.perforee?'#7dff9a':'#ff5a4c'));
  s+=H('panneauS',240,60,54,64,danger(267,92,1.300));
  return s+loot(S,'casque',96,246,1)+H('banc',236,264,60,54,R(238,280,58,8,'#e0a02c',2)+W('M246 288V316M288 288V316','#39424b',4)+at(266,281,D.plante(0,0,'#5a9a5a'),.6));
}
function tur(S){
  const f=S.st.f;let s=D.mur('nsb','met','#0a141a','nsf')+D.haut('#101c22',16)+W('M0 44H360','#8b98a8',8)+W('M0 44H360','#c9d4db',2);
  s+=G.d(S,'acc',1);
  s+=H('turbines',72,140,172,178,[0,1].map(i=>{const x=114+i*86;return P(`M${x-38} 318V214Q${x-38} 176 ${x} 176T${x+38} 214V318Z`,['#3f86b8','#4a94c4'][i],'stroke="#0e2230" stroke-width="2.500"')+C(x,226,26,'#10202a','stroke="#c9d4db" stroke-width="3"')+at(x,226,`<g ${f.compte?'class="esc-spin esc-rev"':''}>${[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a})">${P('M0 0Q-7 -12 0 -23Q7 -12 0 0Z','#c9d4db')}</g>`).join('')}${C(0,0,5,'#ffd36b')}</g>`)+R(x-20,268,40,20,'#10202a',2)+T(x,283,f.compte?'50 Hz':'– –',11.500,f.compte?'#7dff9a':'#ff8a7a','font-weight="700"')}).join(''));
  s+=H('cadrans',80,66,150,58,R(82,68,146,54,'#1c2a32',4,'stroke="#8b98a8" stroke-width="2"')+[0,1,2].map(i=>C(110+i*46,96,18,'#fbf4e2')+W(`M${110+i*46} 96L${110+i*46+(f.compte?0:-11)} ${96-(f.compte?13:-5)}`,'#c8281e',2.500)).join(''));
  s+=H('caisseO',246,96,48,48,D.etag(248,140,46,'#59656f'));
  return s+loot(S,'gants',268,122,1);
}
function com(S){
  const f=S.st.f;let s=D.mur('nsc','met','#0a0e14','nsf')+D.haut('#0a1016',16)+D.sus(180,30);
  s+=G.g(S,'acc',1)+G.d(S,'tra');
  s+=H('murE',74,50,212,102,D.ecran(80,56,200,90,'#081820',W('M96 130V96H140V74M140 96H188V120M188 96H240V80M240 96H262V128',f.signes?'#7dff9a':'#4a5a64',3)+[[96,130],[140,74],[188,120],[240,80],[262,128]].map(([x,y])=>C(x,y,6,f.signes?'#7dff9a':'#ff5a4c')).join('')));
  s+=H('pupitreC',80,196,200,122,P('M84 236L104 206H256L276 236V318H84Z','#59656f','stroke="#10161c" stroke-width="2"')+R(112,212,136,20,'#10161c',3)+T(180,227,f.signes?'RÉSEAU STABLE':'CALCUL EN ATTENTE',10,f.signes?'#7dff9a':'#ffd36b','font-weight="700"')+Array.from({length:12},(_,i)=>C(104+i%6*30,256+(i/6|0)*22,6,['#ff5a4c','#ffd36b','#7dff9a','#5fb0ff'][(i*3)%4],'stroke="#10161c" stroke-width="1.500"')).join(''));
  return s+loot(S,'fusible',180,186,1);
}
function tra(S){
  const f=S.st.f;let s=D.mur('nsd','bri','#120e04','nsf')+D.haut('#140f06',16)+W('M0 56H360M0 76H360','#1c1a14',4);
  s+=G.g(S,'com',1);
  s+=H('transfo',76,108,140,210,R(84,184,124,134,'#6a7a6a',4,'stroke="#141c14" stroke-width="2.500"')+Array.from({length:8},(_,i)=>R(92+i*14.500,198,8,104,'#4a5a4a',2)).join('')+[0,1,2].map(i=>W(`M${110+i*36} 184V120`,'#8a4a2a',8)+[0,1,2,3].map(k=>E(110+i*36,178-k*13,12,4,'#c87a4a')).join('')+C(110+i*36,118,6,'#c9d4db')).join('')+(f.desamorcer?W('M110 116L120 104L132 114L146 102M146 116L158 104L170 114L182 104','#9fe0ff',2.500):''));
  s+=H('coffretF',224,120,68,98,R(228,124,60,90,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+R(236,134,44,18,'#0e1216',2)+(f.fusible?at(258,143,fusible(),.95):'')+[0,1,2,3].map(i=>W(`M${240+i*12} 164q-6 16 0 34`,['#e0483c','#4a86e0','#f0c550','#4aa060'][i],3)).join('')+C(258,206,4,f.desamorcer?'#7dff9a':f.fusible?'#ffd36b':'#ff5a4c'));
  return s+H('levierT',232,232,60,86,R(238,266,46,52,'#59656f',4,'stroke="#0e1216" stroke-width="2"')+`<g ${A('relancer','esc-turn',`transform-origin:261px 280px;transform:rotate(${f.relancer?38:-38}deg);--f:rotate(-38deg)`)}>${W('M261 280V246','#c9d4db',6)+C(261,244,7,'#e0483c')}</g>`+C(261,280,6,'#c9d4db'));
}
X.plan('centrale',{
  n:'Centrale électrique',d:'Plus un watt en ville : les sas se sont verrouillés d’eux-mêmes. Rallumez tout, et vous pourrez sortir. Quatre pièces.',
  start:'Un claquement, puis le noir. La lumière de secours s’allume. Le sas de sortie, lui, reste fermé.',out:'Que la lumière soit !',win:'La ville se rallume, et le sas s’ouvre !',
  rooms:[['acc','Accueil','à l’accueil','L’accueil de la centrale. « 0 jour sans incident », dit le panneau.',acc],['tur','Turbines','dans la salle des turbines','La salle des turbines. Deux géantes endormies.',tur],['com','Commande','dans la salle de commande','La salle de commande. Des voyants rouges partout.',com],['tra','Transfo','au poste de transformation','Le poste de transformation. On garde les mains dans les poches.',tra]],
  floors:[['Niveau 1',['tur','acc','com']],['Extérieur',['tra']]],
  items:{casque:['Casque de chantier',casqueC()],gants:['Gants isolants',gants()],fusible:['Gros fusible',fusible()]},
  enig:{perforee:{t:'perforee',title:'La carte de pointage',w:['WATTS','TURBO','ATOME','VOLTS','ENERGIE','COURANT']},compte:{t:'compte',title:'La vitesse des turbines'},signes:{t:'signes',title:'L’équilibre du réseau'},desamorcer:{t:'desamorcer',title:'Le coffret de protection'}},
  steps:[
    ['E','perforee','acc','pointeuse','Bip ! La pointeuse vous embauche et vous donne un casque.','Une vieille pointeuse à cartes perforées.','','Pour entrer, il faut pointer.|Touchez la pointeuse, au mur.'],
    ['T','casque','acc'],['P','acc','tur','casque','Casque sur la tête, les turbines vous sont ouvertes.','« Casque obligatoire ». Un capteur vérifie.','Pas de casque, pas de turbines.'],
    ['E','compte','tur','turbines','Les turbines tournent à la bonne vitesse. Des gants étaient posés sur l’étagère.','Les turbines ont besoin d’une vitesse précise.','','Deux turbines à relancer.|Touchez les turbines.'],
    ['T','gants','tur'],['~','compte'],['P','acc','com',0,'Le courant de secours suffit : la salle de commande s’ouvre.','La porte électrique ne répond pas. Il faudrait un peu de courant.','Les turbines tournent : essayez la porte électrique.'],
    ['E','signes','com','pupitreC','Le réseau est stable. Un tiroir s’ouvre : un gros fusible.','Production, consommation : le compte doit tomber juste.','','Le pupitre attend un calcul.|Touchez le grand pupitre.'],
    ['T','fusible','com'],['P','com','tra','gants','Avec les gants, la poignée ne pique plus.','Aïe ! La poignée est pleine d’électricité.','La poignée du poste donne des secousses.'],
    ['U','fusible','tra','coffretF','fusible','Le fusible s’enclenche. Le coffret se réveille.','Il manque un fusible dans le coffret.','Le coffret de protection est vide.'],
    ['~','tra','fusible'],['E','desamorcer','tra','coffretF','Les protections sont levées. Le grand levier est libre.','Quatre fils, des règles, et une seule bonne réponse.','','Le coffret veut qu’on applique ses consignes.|Touchez encore le coffret.'],
    ['O','relancer','tra','levierT','CLAC ! Les lumières de la ville se rallument, rue après rue.','Le levier est bloqué par une sécurité.','Il ne reste qu’à relancer le courant.'],
    ['X','acc','Vous sortez sous les lampadaires. Quelqu’un, quelque part, retrouve la fin de son film.']],
  txt:{sas:'Le sas de sortie. Sans courant, il ne s’ouvrira pas.',panneauS:'Danger. C’est clair, au moins.',banc:'Un banc d’attente et une plante en plastique.',cadrans:(S,f)=>f.compte?'Les aiguilles sont dans le vert.':'Les aiguilles sont tout en bas.',caisseO:'L’étagère des équipements.',murE:(S,f)=>f.signes?'La carte du réseau est verte.':'La carte du réseau. Tout est rouge.',transfo:(S,f)=>f.desamorcer?'Le transformateur bourdonne.':'Le transformateur. Silencieux, ce qui n’est pas normal.',pointeuse:'Vous avez pointé.',turbines:'Elles ronronnent.',pupitreC:'Tout est stable.',coffretF:'Le voyant est vert.',levierT:'Le courant est rétabli.'},
  vue:R(0,0,96,64,'#1c2c44')+P('M8 56L14 22Q22 26 30 22L36 56Z','#c9d4db')+P('M34 56L39 30Q46 33 53 30L58 56Z','#aab6c0')+C(20,14,6,'#e8eef2')+C(28,9,7,'#e8eef2')+C(46,22,5,'#e8eef2')+C(53,18,5,'#e8eef2')+W('M68 56L76 14L84 56M70 44H82M72 32H80M64 22H88','#8b98a8',2)+R(0,54,96,10,'#39424b')+at(62,40,eclair(1.200))
});
})();
