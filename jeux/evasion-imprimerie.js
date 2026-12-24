/* Évasion, lieu « Imprimerie ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,gear,hash,D}=X;
X.grad({n8a:['#6a5a4a','#241c14'],n8b:['#7a6a3a','#2c2410'],n8c:['#4a5a6a','#161e28'],n8d:['#3a2a3a','#120c14']});
const G=X.portes({ate:['Presses','#6a5a4a'],typ:['Lettres','#7a6a3a'],rel:['Reliure','#4a5a6a'],cav:['Encres','#5a3a5a']},D.porte('#5a4a3a','#1a120a'));
const plomb=(l='E')=>R(-9,-15,18,30,U('steel'),2,'stroke="#2a3038" stroke-width="1.500"')+R(-9,-15,18,7,'#c9d4db',2)+T(0,8,l,15,'#1c2226','font-weight="700"')+W('M-9 11H9','#2a3038',1.500);
const encre=()=>R(-12,-8,24,24,'#1c2c5a',4,'stroke="#0a1024" stroke-width="1.500"')+R(-7,-16,14,9,'#c9a04a',2)+R(-9,-1,18,10,'#f4ead0',1)+P('M0 0q4 5 0 7q-4 -2 0 -7Z','#1c2c5a');
const gravure=()=>R(-16,-13,32,26,'#b5673a',2,'stroke="#4a200c" stroke-width="1.500"')+C(0,-1,8,'none','stroke="#4a200c" stroke-width="2"')+W('M-11 9H11','#4a200c',2);
const feuille=(x,y,w,h,a,t)=>`<g transform="rotate(${a} ${x+w/2} ${y+h/2})">${R(x,y,w,h,'#f8f1de',1,'stroke="#8a7a5a" stroke-width="1"')+T(x+w/2,y+11,t||'GAZETTE',t?9:5.500,'#2a1a10','font-weight="700"')+W([0,1,2,3].map(i=>`M${x+4} ${y+17+i*5}H${x+w-4}`).join(''),'#8a7a5a',1.500)}</g>`;
function ate(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('n8a','bri','#120c06','fS')+D.haut('#1c140c',16)+W('M0 40H360','#3a2a1a',6)+[60,180,300].map(x=>W(`M${x} 40V70`,'#3a2a1a',2)).join('')+D.sus(130,58)+D.sus(236,58);
  s+=G.g(S,'typ')+G.d(S,'rel');
  s+=H('presse',98,120,166,198,R(108,296,146,22,'#24282c',3)+R(114,150,14,150,'#39424b',2,'stroke="#0e1216" stroke-width="1.500"')+R(232,150,14,150,'#39424b',2,'stroke="#0e1216" stroke-width="1.500"')+R(108,136,144,20,'#39424b',5,'stroke="#0e1216" stroke-width="2"')+R(174,154,12,40,'#8b98a8')+`<g ${A('imprimer','esc-glis',`--f:translate(0,-26px)`)}>${R(134,f.imprimer?222:196,92,16,'#59656f',2,'stroke="#0e1216" stroke-width="1.500"')}</g>`+R(126,248,108,12,'#8a5a34',2)+R(138,240,84,8,f.graver?'#b5673a':'#8b98a8',1)+at(256,176,`<g ${fin?'class="esc-spin"':''}>${gear(26)}</g>`)+(f.imprimer?feuille(150,262,60,40,-3,'LIBRE !'):''));
  s+=H('fil',70,76,72,44,W('M66 84Q106 96 146 84','#c9a04a',1.500)+feuille(74,88,26,32,-4)+feuille(106,90,26,30,5));
  return s+X.door(S,'dehors',72,170,34,148,fin,'Livraison',U('aube'),D.porte('#8c3a2a','#1a0c08'))+H('bobines',256,262,42,56,E(278,306,18,8,'#c8b890')+R(260,274,36,32,'#f4ead0')+E(278,274,18,8,'#fff')+E(278,274,6,3,'#8a7a5a'));
}
function typ(S){
  const f=S.st.f;let s=D.mur('n8b','bois','#181206')+D.haut('#1a1408',14)+D.sus(180,34,'#3f7a5a');
  s+=G.d(S,'ate',1);
  s+=H('casse',78,196,144,122,P('M82 240L94 200H208L220 240Z','#8a5a34','stroke="#2a160a" stroke-width="2"')+W('M88 220H214M112 200L104 240M134 200L130 240M156 200V240M176 200L182 240M194 200L206 240','#2a160a',1.500)+['A','E','I','O','R','S'].map((l,i)=>T(100+i*21,216,l,9,'#f4ead0')).join('')+D.meuble(82,242,138,74,'#6a4a28',3));
  s+=H('gazette',74,48,98,112,D.affiche(78,52,90,104,'#f8f1de',T(123,72,'LA GAZETTE',12,'#1c1008','font-weight="700"')+W('M84 78H162','#1c1008',2)+[0,1,2,3,4].map(i=>at(94+i*15,98,W(['M-4 -5V5H5','M-4 -5H5V5H-4Z','M-4 -5H5M5 -5V5','M-5 -4L0 4L5 -4','M5 -5H-4V5H5'][i],'#8c2430',2))).join('')+W('M84 116H162M84 126H150M84 136H158M84 146H140','#8a7a5a',1.500)));
  s+=H('horlogeT',196,54,58,58,C(225,83,25,'#f4ead0','stroke="#5a3418" stroke-width="5"')+W('M225 83V66M225 83L237 90','#1c1008',2.500));
  s+=H('composteur',232,244,62,74,D.table(234,268,58)+R(240,256,44,10,'#8b98a8',1,'stroke="#39424b" stroke-width="1.500"')+(f.anagramme?[0,1,2,3].map(i=>R(243+i*10,252,8,12,'#c9d4db')).join(''):''));
  return s+loot(S,'plomb',262,244,1)+H('tablier',18,170,46,96,W('M30 176H52','#8b98a8',3)+P('M30 180H52V200Q62 204 60 262H22Q20 204 30 200Z','#3f5a7a','stroke="#14202c" stroke-width="1.500"')+C(36,232,5,'#1c1c22')+C(48,246,7,'#1c1c22'));
}
function rel(S){
  const f=S.st.f;let s=D.mur('n8c','met','#0c121a','fS')+D.haut('#10161e',16)+D.sus(180,36);
  s+=G.g(S,'ate',1)+G.d(S,'cav');
  s+=H('lino',78,150,126,168,R(84,212,112,106,'#39424b',4,'stroke="#0e1216" stroke-width="2"')+R(96,156,88,56,'#2a3038',3,'stroke="#0e1216" stroke-width="2"')+R(104,164,72,30,'#f0dca8',1)+Array.from({length:20},(_,i)=>R(108+i%5*13,167+(i/5|0)*6.500,7,4,hash(i+3)>.5?'#1b1620':'#d8c08a')).join('')+[0,1,2].map(r=>[0,1,2,3,4,5,6].map(c=>C(98+c*14,228+r*13,4.500,'#c9d4db')).join('')).join('')+C(176,204,4,f.perforee?'#7dff9a':'#ff5a4c'));
  s+=H('livresR',82,62,130,70,[0,1].map(r=>D.etag(84,96+r*34,126,'#59656f')+Array.from({length:9},(_,i)=>R(90+i*13,68+r*34+hash(i+r)*5,11,28-hash(i+r)*5,['#8c2b34','#3f7a5a','#c9a04a','#5a4a8a'][(i+r)%4],1)).join('')).join(''));
  s+=H('coudre',214,232,80,86,D.table(216,262,76)+P('M226 262V240H264V252H282V262Z','#24282c')+W('M232 240V226H276V252','#24282c',8)+W('M276 252V262','#c9d4db',2)+C(228,236,6,'#d9a441'));
  return s+loot(S,'gravure',250,226,1)+H('presseR',232,70,56,92,R(234,152,52,10,'#8a5a34',2)+W('M242 152V84M278 152V84M236 84H284','#8a5a34',6)+W('M260 74V120','#c9d4db',5)+W('M246 74H274','#c9d4db',4)+R(244,120,32,8,'#8a5a34')+R(246,128,28,24,'#8c2b34',2));
}
function cav(S){
  const f=S.st.f;let s=D.mur('n8d','pie','#8a6a8a','fS')+D.haut('#0c080e',16)+D.sus(180,36);
  s+=G.g(S,'rel',1);
  s+=H('futs',78,60,130,112,[0,1,2].map(i=>at(102+i*40,166,D.tonneau(0,0,1.300,['#2f5fa8','#b3322e','#d8a92c'][i]))).join('')+D.etag(80,166,126)+[0,1,2].map(i=>R(94+i*40,106,16,8,'#f4ead0',1)).join(''));
  s+=H('tableL',84,206,140,112,D.table(86,250,136,'#5a4a5a')+R(100,230,108,20,f.calques?'#eaf8ff':'#8a94a8',2,'stroke="#c9a04a" stroke-width="1.500"')+['#5fb0ff','#ff8a8a','#ffe08a'].map((c,i)=>R(106+i*30,222-i*3,40,22,c,1,'opacity=".6" stroke="#2a2a3a" stroke-width="1"')).join(''));
  s+=loot(S,'encre',240,300,1);
  return s+H('chatI',246,250,60,66,E(276,298,22,14,'#4a4658')+C(262,284,11,'#4a4658')+P('M253 278L254 266L262 274ZM263 274L270 266L272 278Z','#4a4658')+C(258,284,2.200,'#ffd36b')+C(266,284,2.200,'#ffd36b')+W('M298 298Q312 286 302 272','#4a4658',5)+[[250,314],[262,316],[286,315]].map(([x,y])=>C(x,y,2.500,'#5fb0ff')).join(''))+H('rats',232,90,60,70,D.note(236,94,52,60,3));
}
X.plan('imprimerie',{
  n:'Imprimerie',d:'La une de demain annonce votre évasion. Reste à imprimer le journal… et à la réussir. Quatre pièces.',
  start:'Minuit. Les presses se sont arrêtées net. Sur le marbre, un titre à moitié composé : « ÉVASION DE… ».',out:'Édition spéciale !',win:'« Libre ! », titre la une du matin !',
  rooms:[['ate','Presses','dans la salle des presses','La salle des presses. La grande machine sent l’encre et la graisse.',ate],['typ','Lettres','à l’atelier des lettres','L’atelier de composition. Des milliers de lettres en plomb.',typ],['rel','Reliure','à l’atelier de reliure','L’atelier de reliure. Une drôle de machine perfore des cartes.',rel],['cav','Encres','à la cave des encres','La cave des encres. Un chat noir y laisse des empreintes bleues.',cav]],
  floors:[['Rez-de-chaussée',['typ','ate','rel']],['Cave',['cav']]],
  items:{plomb:['Lettre de plomb',plomb()],gravure:['Plaque gravée',gravure()],encre:['Encre bleue',encre()]},
  enig:{pigpen:{t:'pigpen',title:'Le message de la Gazette',w:['PLOMB','ENCRE','TITRE','PRESSE','LETTRE','JOURNAL','GRAVURE','IMPRIMEUR']},anagramme:{t:'anagramme',title:'Le composteur',m:[['PAGE','Un livre en a beaucoup.'],['ENCRE','Elle tache les doigts.'],['TITRE','Il est écrit en gros, tout en haut.'],['PAPIER','On l’achète en rames.'],['LECTEUR','Il tourne les pages.'],['MAJUSCULE','Elle commence toutes les phrases.'],['REDACTION','L’endroit où travaillent les journalistes.'],['ORTHOGRAPHE','Le correcteur la surveille de près.']]},perforee:{t:'perforee',title:'La carte perforée',w:['LIVRE','ROMAN','CARTE','RELIER','CAHIER','NUMERO']},calques:{t:'calques',title:'Les films de couleur',enc:'#8c2b34'}},
  steps:[
    ['P','ate','typ',0,'L’atelier des lettres est ouvert.','','Il faut finir de composer la une : commencez par les lettres.'],
    ['E','pigpen','typ','gazette','C’était un message du chef d’atelier : « Le reste est dans le composteur. »','Un encart bizarre, dans la Gazette d’hier. Des équerres et des points.','','Un message codé est affiché.|Touchez la Gazette, au mur.'],
    ['E','anagramme','typ','composteur','Le mot est composé. Il reste une lettre de plomb.','Des lettres en vrac, à remettre dans l’ordre.','Des lettres en vrac. Vous ne savez pas encore quoi en faire.','Le composteur attend ses mots.|Touchez le composteur, sur la petite table.'],
    ['T','plomb','typ'],['P','ate','rel','plomb','La lettre s’emboîte dans la serrure. Astucieux !','La serrure a la forme d’une lettre.','La serrure de la reliure a une forme de lettre.'],
    ['E','perforee','rel','lino','La machine avale la carte et recrache une plaque gravée.','Une carte pleine de trous. Chaque colonne est une lettre.','','Une machine lit des cartes perforées.|Touchez la grosse machine, à la reliure.'],
    ['T','gravure','rel'],['~','perforee'],['P','rel','cav',0,'La trappe de la cave se soulève.','La trappe de la cave est bloquée par la machine.','La machine a libéré la trappe.'],
    ['E','calques','cav','tableL','Les couleurs se superposent parfaitement. Le chat vous apporte un flacon.','Des films transparents à superposer.','','Les films de couleur sont à caler.|Touchez la table lumineuse, à la cave.'],
    ['T','encre','cav'],['U','graver','ate','presse','gravure','La plaque est calée sur le marbre.','La presse est prête, mais il manque quelque chose.','La presse a besoin d’une plaque gravée.'],
    ['U','imprimer','ate','presse','encre','La presse s’ébranle, crache une page : « LIBRE ! ». La porte s’ouvre au livreur.','Il manque encore de l’encre.','Une presse sans encre n’imprime rien.'],
    ['X','ate','Vous sortez avec le premier exemplaire sous le bras.']],
  txt:{fil:'Des pages qui sèchent. Elles racontent la pluie et le beau temps.',bobines:'Une bobine de papier. Au moins trois kilomètres.',casse:'Majuscules en haut, minuscules en bas.',horlogeT:'Bientôt l’heure du bouclage.',tablier:'Un tablier taché d’encre.',livresR:'Des livres fraîchement reliés.',coudre:'Une machine à coudre les cahiers.',presseR:'Une presse à livres.',futs:'Cyan, magenta, jaune. Les trois font toutes les autres.',chatI:'Le chat ronronne. Ses pattes sont bleues.',rats:'« Prière de ne pas laisser le chat marcher sur les épreuves. »',gazette:'La Gazette d’hier.',composteur:'La ligne est composée.',lino:'La machine se repose.',tableL:'Les films sont bien calés.',presse:'La presse tourne rond.'},
  vue:R(0,0,96,64,'#4a3c2c')+R(0,52,96,12,'#2a2018')+R(20,12,56,10,'#39424b',2)+R(24,20,7,34,'#39424b')+R(65,20,7,34,'#39424b')+R(45,20,6,12,'#8b98a8')+R(32,30,32,7,'#8b98a8',1)+R(28,46,40,6,'#8a5a34')+R(34,38,28,8,'#f8f1de')+T(48,45,'LIBRE',7,'#1c1008','font-weight="700"')+R(4,8,14,18,'#f8f1de',1)+W('M6 13H16M6 17H16M6 21H13','#8a7a5a',1.200)+C(82,22,8,'#d9a441')+C(82,22,3,'#4a3c2c')
});
})();
