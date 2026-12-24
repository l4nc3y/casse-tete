/* Évasion, lieu « Chocolaterie ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,gear,hash,D}=X;
X.grad({nwa:['#f0d0b0','#b07a5a'],nwb:['#7a4a34','#241008'],nwc:['#c87a8a','#5a2434'],nwd:['#8ab0a0','#2c4a40'],nwf:['#8a5a3a','#3a2010'],nwch:['#8a4a24','#3a1a0a']});
const G=X.portes({bou:['Boutique','#f0d0b0'],cuv:['Cuves','#8a4a24'],mou:['Moules','#c87a8a'],emb:['Emballage','#8ab0a0']},D.porte('#5a2a18','#f0d0b0'));
const carre=(x,y,n,m,z=11,c='#5a2a14')=>Array.from({length:n*m},(_,i)=>R(x+i%n*z,y+(i/n|0)*z,z-1,z-1,c,2)+R(x+2+i%n*z,y+2+(i/n|0)*z,z-5,z-5,'#8a4a24',1)).join('');
const toque=()=>P('M-11 14V2Q-20 -2 -15 -11Q-10 -18 -3 -13Q3 -20 10 -14Q19 -10 13 1L11 2V14Z','#fff','stroke="#a8a090" stroke-width="1.500"')+R(-12,10,24,6,'#e8e0d0',1);
const spatule=()=>`<g transform="rotate(35)">${R(-3,2,6,17,'#a8642c',2)+P('M-7 2V-14Q0 -20 7 -14V2Z','#f4ead0','stroke="#8a7a5a" stroke-width="1.500"')+P('M-7 -6Q0 -2 7 -6V-14Q0 -20 -7 -14Z','#5a2a14')}</g>`;
const ruban=()=>C(0,0,13,'none','stroke="#e0486a" stroke-width="7"')+C(0,0,13,'none','stroke="#ff9ab0" stroke-width="1.500"')+W('M9 9L18 16','#e0486a',6);
const truffe=()=>C(0,0,14,'#4a2412','stroke="#1c0c04" stroke-width="1.500"')+W('M-9 -4Q0 -11 9 -4M-11 3Q0 -4 11 3','#7a4424',2.200);
const BO=[[()=>carre(-11,-11,2,2),'le carré noir'],[()=>P('M0 11Q-15 -2 -8 -10Q-2 -13 0 -5Q2 -13 8 -10Q15 -2 0 11Z','#d8486a','stroke="#5a1024" stroke-width="1.200"'),'le cœur rouge'],[()=>C(0,0,10.500,'#f4e4c0','stroke="#a8844a" stroke-width="1.500"')+W('M-7 -3Q0 -8 7 -3M-8 3Q0 -2 8 3','#a8844a',1.500),'la boule blanche']].map(([g,n])=>[g(),n]);
const plaque=(i,n)=>{const w=62+i*27;return R(-w/2,-14,w,28,['#f4e4c0','#c88a4a','#8a4a24','#5a2a14','#3a1a0c','#d8a0a8'][i],4,'stroke="#1c0c04" stroke-width="1.800"')+W(Array.from({length:2+i},(_,k)=>`M${(-w/2+w/(3+i)*(k+1)).toFixed(1)} -13V13`).join(''),'#0004',1.800)+R(-w/2+3,-11,w-6,4,'#fff',2,'opacity=".25"')};
function bou(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nwa','pan','#8a4a34','nwf')+D.haut('#5a2a18',14)+D.sus(110,36,'#c87a4a')+D.sus(250,36,'#c87a4a')+D.tapis('#c84a5a','#f4e0c0');
  s+=G.g(S,'cuv')+G.d(S,'mou');
  s+=H('comptoirB',84,214,124,104,R(88,226,116,92,'#8a4a2a',4,'stroke="#3a1a0c" stroke-width="2"')+R(94,232,104,42,'#dff0f4',2,'opacity=".9"')+BO.map(([g],i)=>at(114+i*32,254,g,1)).join('')+R(84,220,124,9,'#c8845a',3,'stroke="#3a1a0c" stroke-width="1.500"')+T(146,298,f.equations?'MERCI !':'COMBIEN ?',14,'#ffe0b0','font-weight="700"'));
  s+=H(fin?'go-dehors':'porteB',216,86,66,232,R(218,88,62,230,'#5a2a18',3)+(fin?R(225,96,48,216,U('aube'))+C(250,136,12,'#fff6d8'):R(225,96,48,216,'#7a3a20')+R(231,104,36,90,'#8fb8d0',2)+W('M235 180L262 116','#fff',3,'opacity=".5"')+C(266,214,3.500,'#d9a441')+T(249,150,'FERMÉ',10,'#5a1c10','font-weight="700"')));
  s+=H('etagereB',74,58,132,92,[0,1].map(r=>D.etag(78,98+r*46,124,'#8a4a2a')+[0,1,2,3].map(i=>[R(84+i*30,76+r*46,20,22,['#c84a5a','#d9a441','#5a8a7a','#8a5a9a'][(i+r)%4],2,'stroke="#0004" stroke-width="1.200"')+R(92+i*30,76+r*46,4,22,'#fff8e0'),P(`M${84+i*30} ${98+r*46}v-16q0 -5 10 -5t10 5v16Z`,'#f4ead0','stroke="#8a6a4a" stroke-width="1.200"')+R(86+i*30,74+r*46,16,5,'#8a4a2a',1)][(i+r)&1]).join('')).join(''));
  return s+loot(S,'toque',184,206,1);
}
function cuv(S){
  const f=S.st.f;let s=D.mur('nwb','bri','#120602','nwf')+D.haut('#1c0c06',16)+W('M0 40H360','#c87a4c',10)+W('M0 38H360','#f0b080',2);
  s+=G.d(S,'bou',1);
  s+=H('cuve',70,120,138,198,W('M139 40V130','#c87a4c',10)+P('M78 176Q78 318 139 318T200 176Z','#b5673a','stroke="#3a1a0a" stroke-width="2.500"')+E(139,176,62,17,U('nwch'),'stroke="#e0a070" stroke-width="4"')+`<g ${f.melanger?'class="esc-sway"':''}>${W('M139 178V130','#c9d4db',5)}</g>`+(f.melanger?W('M110 176Q139 164 168 176M120 182Q139 174 158 182','#c88a5a',2.500):W('M112 176H166','#2a1006',3)));
  s+=H('orgue',216,96,74,150,R(220,176,66,66,'#6a3a20',3,'stroke="#1c0c04" stroke-width="2"')+[0,1,2,3,4].map(i=>R(224+i*12.500,[132,116,104,116,132][i],9,[60,76,88,76,60][i],U('laiton'),3,'stroke="#5a3508" stroke-width="1"')).join('')+R(224,198,58,12,'#f8f1de',1)+[0,1,2,3,4,5].map(i=>R(231+i*9,198,4,7,'#1c1008')).join('')+C(253,226,5,f.mesure?'#7dff9a':'#ff8a4a'));
  return s+loot(S,'plaqueR',236,268,1)+H('sacsC',244,276,50,42,[[258,304],[280,306]].map(([x,y])=>at(x,y,P('M-11 -14Q-16 10 0 11T11 -14Z','#c8a878','stroke="#5a3a1c" stroke-width="1.500"')+W('M-9 -14H9','#5a3a1c',3)+T(0,2,'CACAO',5.500,'#5a3a1c','font-weight="700"'))).join(''));
}
function mou(S){
  const f=S.st.f;let s=D.mur('nwc','car','#ffe0e8','nwf')+D.haut('#4a1c2a',14)+D.sus(180,34,'#f0d0b0');
  s+=G.g(S,'bou',1)+G.d(S,'emb');
  s+=H('pile',94,190,172,128,D.table(98,276,164,'#c88a8a')+(f.crepes?[4,3,2,1,0]:[1,4,0,3,2]).map((k,i)=>at(180,264-i*17,plaque(k),.58)).join(''));
  s+=H('moules',78,62,118,92,D.etag(80,152,114,'#8a4a4a')+[0,1,2].map(i=>at(98+i*38,132,[P('M-13 18Q-16 -4 0 -20Q16 -4 13 18Z','#c9d4db','stroke="#59656f" stroke-width="1.500"'),P('M-12 18V0Q-12 -8 -7 -8L-9 -24L-3 -10H3L9 -24L7 -8Q12 -8 12 0V18Z','#c9d4db','stroke="#59656f" stroke-width="1.500"'),P('M-14 18Q-18 0 -4 0Q-2 -14 8 -12L15 -9L9 -4Q14 10 8 18Z','#c9d4db','stroke="#59656f" stroke-width="1.500"')][i],1.050)).join(''));
  s+=loot(S,'ruban',240,254,1);
  return s+H('lapin',222,66,58,92,D.etag(222,156,58,'#8a4a4a')+at(251,152,P('M-16 0Q-20 -30 -8 -36L-14 -66Q-8 -76 -3 -64L0 -40L3 -64Q8 -76 14 -66L8 -36Q20 -30 16 0Z','#6a3418','stroke="#2a1006" stroke-width="2"')+C(-6,-28,2.200,'#fff')+C(6,-28,2.200,'#fff')+P('M-3 -21H3L0 -17Z','#ff9ab0')+P('M-12 -14H12V-8H-12Z','#e0486a')));
}
function emb(S){
  const f=S.st.f;let s=D.mur('nwd','met','#dff0e8','nwf')+D.haut('#1c342c',14)+D.sus(120,34)+D.sus(240,34);
  s+=G.g(S,'mou',1);
  s+=H('balanceT',90,150,138,168,D.table(94,268,130,'#5a8a7a')+W('M159 266V192M112 196H206','#d9a441',6)+W('M116 196L102 232M116 196L130 232M202 196L188 232M202 196L216 232','#d9a441',1.500)+P('M98 232H134Q116 248 98 232ZM184 232H220Q202 248 184 232Z','#d9a441','stroke="#5a3508" stroke-width="1.500"')+at(110,228,truffe(),.5)+at(122,228,truffe(),.5)+at(202,228,truffe(),.5));
  s+=H('boites',78,58,190,74,D.etag(80,126,186,'#5a8a7a')+[0,1,2,3,4].map(i=>R(88+i*36,94,30,32,['#c84a5a','#5a2a18','#d9a441','#8a5a9a','#3f7a9a'][i],2,'stroke="#0005" stroke-width="1.500"')+R(100+i*36,94,6,32,'#fff4d8')+R(88+i*36,107,30,6,'#fff4d8')).join(''));
  s+=H('ouvrierE',242,180,62,138,at(272,232,D.tete({hs:0,m:1,h:'#5a3418',c:'#fff',hat:at(0,-26,toque(),1)}),1.050)+R(246,266,52,52,'#fff',6,'stroke="#c8c0b0" stroke-width="1.500"')+at(272,288,BO[1][0],.9));
  return s+loot(S,'clefB',160,176,1);
}
X.plan('chocolat',{
  n:'Chocolaterie',d:'Porte close, odeur divine. Pour sortir, il faut finir la commande du matin, sans rien goûter. Enfin, presque rien. Quatre pièces.',
  start:'Vous étiez entré pour « juste regarder ». La boutique a fermé, et la porte est en vrai bois, hélas, pas en chocolat.',out:'Un délice !',win:'La commande est prête, la boutique vous ouvre !',
  rooms:[['bou','Boutique','dans la boutique','La boutique. Ne léchez pas la vitrine.',bou],['cuv','Cuves','dans la salle des cuves','La salle des cuves. Trois cents litres de chocolat chaud.',cuv],['mou','Moules','à l’atelier des moules','L’atelier des moules. Un lapin en chocolat vous surveille.',mou],['emb','Emballage','à l’atelier d’emballage','L’atelier d’emballage. Tout est en boîtes, avec un nœud.',emb]],
  floors:[['Chocolaterie',['cuv','bou','mou','emb']]],
  items:{toque:['Toque',toque()],plaqueR:['Grande spatule',spatule()],ruban:['Ruban rose',ruban()],clefB:['Clé de la boutique',key('#c8845a')]},
  enig:{equations:{t:'equations',title:'Le prix des chocolats',sy:BO},mesure:{t:'mesure',title:'L’orgue à chocolat'},crepes:{t:'crepes',title:'La pile de plaques',nm:'plaque',tok:plaque},pesees:{t:'pesees',title:'La truffe à la noisette',nm:'truffe',tok:()=>truffe()+C(0,0,8.500,'#f4e4c0')}},
  steps:[
    ['E','equations','bou','comptoirB','Le prix est exact. La caisse s’ouvre… et vous offre une toque !','Trois chocolats, trois prix à deviner.','','La caisse attend un prix.|Touchez le comptoir de la boutique.'],
    ['T','toque','bou'],['P','bou','cuv','toque','Avec une toque, on ne vous pose aucune question.','« Toque obligatoire en cuisine. »','Les cuves sont réservées aux gens en toque.'],
    ['E','mesure','cuv','orgue','L’orgue joue juste, la chaleur monte. Une grande spatule tombe du mur.','Un orgue à vapeur, relié à la cuve. La partition a des trous.','','La cuve se chauffe en musique.|Touchez l’orgue, à droite de la cuve.'],
    ['T','plaqueR','cuv'],['U','melanger','cuv','cuve','plaqueR','Vous remuez, longuement. Le chocolat brille comme un miroir.','Le chocolat est figé en surface. Il faudrait le remuer avec quelque chose de grand.','Le chocolat de la cuve est à remuer.'],
    ['P','bou','mou',0,'Le chocolat coule jusqu’aux moules : l’atelier s’ouvre.','« Pas de chocolat, pas de moulage », dit une pancarte.','Le chocolat est prêt pour les moules.'],
    ['E','crepes','mou','pile','La pile est parfaite. Le lapin vous cède son ruban.','Des plaques de chocolat, empilées n’importe comment.','','Une pile de plaques menace de tomber.|Touchez les plaques, sur la table.'],
    ['T','ruban','mou'],['P','mou','emb','ruban','Vous nouez le ruban à la poignée : voilà un beau paquet. La porte s’ouvre.','Une porte dessinée comme une boîte cadeau. Il manque le nœud.','La porte de l’emballage a l’air d’un paquet inachevé.'],
    ['E','pesees','emb','balanceT','C’était la truffe à la noisette ! La commande est complète, et la clé était dessous.','Une seule truffe est plus lourde : elle contient une noisette entière.','','Le client veut la truffe à la noisette, et pas une autre.|Touchez la balance.'],
    ['T','clefB','emb'],['U','deverrouiller','bou','porteB','clefB','La clé tourne. L’affichette passe de « Fermé » à « Ouvert ».','Fermé. Il faut la clé de la boutique.','La porte de la boutique se déverrouille.'],
    ['X','bou','Vous sortez avec une petite boîte et un gros sourire.']],
  txt:{etagereB:'Des boîtes, des bocaux, des tentations.',cuve:(S,f)=>f.melanger?'Le chocolat est parfait. Vous avez vérifié du bout du doigt.':'Une cuve de chocolat.',sacsC:'Des sacs de cacao, venus de loin.',moules:'Un œuf, un lapin, une poule.',lapin:'Un lapin en chocolat, presque grandeur nature. Il lui manque un bout d’oreille.',boites:'Des boîtes, bien alignées.',ouvrierE:'« La noisette, monsieur, c’est sérieux. »',comptoirB:'Le compte est bon.',orgue:'L’orgue fredonne encore.',pile:'La pile est bien rangée.',balanceT:'La balance s’est arrêtée.',porteB:'La porte est ouverte.'},
  vue:R(0,0,96,64,'#c87a8a')+R(0,50,96,14,'#5a2a18')+carre(10,14,4,3,13)+P('M62 58Q56 30 68 26L62 4Q68 -2 73 8L76 22L79 8Q84 -2 90 4L84 26Q96 30 90 58Z','#6a3418','stroke="#2a1006" stroke-width="1.500"')+C(71,34,2,'#fff')+C(81,34,2,'#fff')+P('M73 40H79L76 43Z','#ffb0c0')+R(64,46,24,5,'#e0486a')
});
})();
