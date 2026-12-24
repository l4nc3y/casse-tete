/* Évasion, lieu « Club d'échecs ». À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.constellation)return;
const {U,R,C,E,P,W,T,H,at,A,SY,loot,key,flame,hash,D}=X;
X.grad({nua:['#3f5a4a','#121e18'],nub:['#6a3a2a','#22100a'],nuc:['#4a4a6a','#16162a'],nud:['#7a6a4a','#2a2212'],nuf:['#6a4a2c','#24160a']});
const G=X.portes({sal:['Tournoi','#3f5a4a'],bar:['Bar','#6a3a2a'],ves:['Vestiaire','#4a4a6a'],bur:['Bureau','#7a6a4a']},D.porte('#5a3418','#d8c49a'));
/* pièces du jeu, base en 0, hauteur 40 environ */
const PC={roi:'M-9 0L-6 -20H6L9 0ZM-7 -21L-9 -30H9L7 -21ZM-1.500 -30V-34H-4V-37H-1.500V-40H1.500V-37H4V-34H1.500V-30Z',dame:'M-9 0L-5 -20H5L9 0ZM-6 -21L-10 -34L-4 -28L0 -37L4 -28L10 -34L6 -21Z',tour:'M-9 0L-6 -20H6L9 0ZM-8 -21V-31H-4V-27H-2V-31H2V-27H4V-31H8V-21Z',cav:'M-9 0L-5 -14Q-10 -18 -9 -24L-4 -34L-1 -30Q9 -28 7 -14L9 0Z',pion:'M-8 0L-4 -14H4L8 0ZM-6 -20A6 6 0 1 0 6 -20A6 6 0 1 0 -6 -20Z'};
const pc=(k,c='#f4ead0',b='#3a2412')=>P(PC[k],c,`stroke="${b}" stroke-width="1.500" stroke-linejoin="round"`)+R(-11,-1,22,5,c,2,`stroke="${b}" stroke-width="1.500"`);
const obj=(k,c,b)=>at(0,16,pc(k,c,b),.85);
const jeton=()=>C(0,0,14,'#c8302c','stroke="#fff" stroke-width="3" stroke-dasharray="6 5"')+C(0,0,8,'#f4ead0')+T(0,5,'V',12,'#8c1e1c','font-weight="700"');
const damier=(x,y,z,n,a='#e8d2a4',b='#7a4a28')=>Array.from({length:n*n},(_,i)=>R(x+i%n*z,y+(i/n|0)*z,z+.2,z+.2,(i%n+(i/n|0))&1?b:a)).join('');
function sal(S){
  const f=S.st.f,fin=X.fini(S);let s=D.mur('nua','pan','#d8c49a','nuf')+D.haut('#0e1a14',14)+D.sus(110,40,'#d9a441')+D.sus(250,40,'#d9a441');
  s+=G.g(S,'bar')+G.d(S,'ves');
  s+=H(fin?'go-dehors':'entreeC',126,82,108,176,R(128,84,104,174,'#3a2010',3)+(fin?R(136,92,88,166,U('aube'))+C(182,130,14,'#fff6d8'):R(136,92,43,166,'#6a3a1c')+R(181,92,43,166,'#6a3a1c')+[136,181].map(x=>damier(x+7,102,7.200,4)).join('')+C(175,186,3,'#d9a441')+C(185,186,3,'#d9a441')));
  s+=H('tableT',88,226,184,92,D.table(94,276,172,'#5a3418')+P('M130 276L142 246H218L230 276Z','#3a2010','stroke="#d9a441" stroke-width="1.500"')+[0,1,2].map(r=>[0,1,2,3,4,5].map(c=>(r+c)&1?'':P(`M${142-r*4+c*(12.700+r*1.300)} ${247+r*9.500}h${12.700+r*1.300}l-1 9.500h-${13.700+r*1.300}Z`,'#e8d2a4')).join('')).join('')+at(152,262,pc('cav'),.8)+at(180,256,pc('roi','#2a2a34','#8a8a9a'),.75)+at(206,264,pc('tour'),.7)+at(108,276,pc('pion','#2a2a34','#8a8a9a'),.7)+at(250,276,pc('pion'),.7));
  return s+loot(S,'pion',234,268,1);
}
function bar(S){
  const f=S.st.f;let s=D.mur('nub','bois','#1a0a04','nuf')+D.haut('#1c0c06',14)+D.sus(180,34,'#3f8a5a');
  s+=G.d(S,'sal',1);
  s+=H('bouteilles',74,56,160,84,[0,1].map(r=>D.etag(76,92+r*42,156)+Array.from({length:9},(_,i)=>P(`M${84+i*16.500} ${92+r*42}v-18q0 -4 3 -6v-8h5v8q3 2 3 6v18Z`,['#3f8a5a','#c8702c','#8c2b4a','#4a7aa8','#d9a441'][(i*2+r)%5],'stroke="#0005" stroke-width="1"')).join('')).join(''));
  s+=H('comptoir',72,196,170,122,R(76,228,162,90,'#5a2c18',2,'stroke="#1c0a04" stroke-width="2"')+R(70,218,174,12,'#a8642c',3,'stroke="#1c0a04" stroke-width="1.500"')+[0,1,2,3].map(i=>R(84+i*38,240,32,68,'none',2,'stroke="#8a5a34" stroke-width="1.500"')).join('')+[0,1,2,3].map(i=>`<g transform="rotate(${i*5-8} ${110+i*28} 210)">${R(98+i*28,204,25,13,'#fbf6ea',2,'stroke="#0007" stroke-width="1"')+W(`M${110.500+i*28} 206V215`,'#8a8272',1)+C(104+i*28,210.500,1.500,'#1c1c22')+C(117+i*28,210.500,1.500,'#1c1c22')}</g>`).join(''));
  s+=H('barman',240,150,54,168,at(268,228,D.tete({hs:0,m:1,c:'#1c1c22',h:'#2a1a10'}),1.150)+W('M268 246V268','#fff',10)+P('M262 247H274L270 252L274 257H262L266 252Z','#8c2430')+R(242,264,52,54,'#1c1c22',6));
  return s+loot(S,'jeton',216,206,.95)+H('flipper',14,214,54,104,P('M20 318V256L30 220H58L62 256V318Z','#2f5fa8','stroke="#0e1c3a" stroke-width="2"')+R(28,226,28,24,'#ffd36b',2)+T(42,243,'JEU',10,'#8c2430','font-weight="700"')+R(24,262,34,20,'#1c1c2a',2)+C(34,270,3,'#ff5a4c')+C(46,274,3,'#7dff9a'));
}
function ves(S){
  const f=S.st.f;let s=D.mur('nuc','ray','#c8c8ff','nuf')+D.haut('#0e0e1c',14)+D.sus(180,34);
  s+=G.g(S,'sal',1)+G.d(S,'bur');
  s+=H('manteauxV',76,88,110,150,W('M80 96H182','#d9a441',5)+[['#3a4a6a',92],['#8c2b34',118],['#c8a060',144],['#2a2a34',168]].map(([c,x])=>P(`M${x} 100Q${x-13} 106 ${x-13} 130V214H${x+13}V130Q${x+13} 106 ${x} 100Z`,c,'stroke="#0006" stroke-width="1.500"')+W(`M${x} 108V212`,'#0004',1.500)).join(''));
  s+=H('registre',192,216,100,102,D.table(196,262,92,'#5a4030')+P('M206 260L212 240H272L278 260Z','#f8f1de','stroke="#6a5030" stroke-width="1.500"')+W('M242 240V260M216 246H238M214 252H238M246 246H268M246 252H270',f.calendrier?'#2a7a3a':'#8a7a5a',1.500));
  s+=H('chapeauxV',206,76,84,72,D.etag(208,140,80)+E(228,136,18,4,'#2a2a34')+R(217,116,22,20,'#2a2a34',3)+E(268,136,17,4,'#8a6a3a')+P('M257 136Q258 118 268 118T279 136Z','#8a6a3a'));
  return s+loot(S,'plaque',242,226,1);
}
function bur(S){
  const f=S.st.f;let s=D.mur('nud','pan','#f0d8a0','nuf')+D.haut('#1c160a',14)+D.tapis('#3a5a4a','#d9a441')+D.sus(180,34,'#d9a441');
  s+=G.g(S,'ves',1);
  s+=H('tropheesE',84,52,126,102,[0,1].map(r=>D.etag(86,98+r*48,122)+[0,1,2].map(i=>at(106+i*41,98+r*48,R(-9,-7,18,7,'#3a2010',1)+R(-2.500,-15,5,9,U('laiton'))+P('M-11 -34H11Q11 -16 0 -15T-11 -34Z',U('laiton'),'stroke="#5a3508" stroke-width="1"')+W('M-11 -31Q-18 -30 -10 -21M11 -31Q18 -30 10 -21','#d9a441',2))).join('')).join(''));
  s+=H('boiteC',96,212,140,106,D.bureau(100,254,132)+(f.cube?at(166,240,`<g>${P('M0 -22L22 -11V13L0 24L-22 13V-11Z','#e8d2a4','stroke="#3a2010" stroke-width="2"')+W('M-22 -11L0 0L22 -11M0 0V24','#3a2010',2)+at(-11,6,SY.etoile('#8c2430'),.7)+at(11,6,SY.lune('#3a4a8a'),.7)}</g>`,.95):R(132,238,66,16,'#e8d2a4',1,'stroke="#3a2010" stroke-width="1.500"')+W('M148 238V254M165 238V254M182 238V254','#3a2010',1.500)));
  s+=H('portraitP',224,58,66,86,D.cadre(230,64,54,72,'#3a4a5a')+at(257,108,D.tete({hs:2,b:1,h:'#e0e0e0',g:1,c:'#1c1c22'}),.9));
  return s+loot(S,'roi',206,238,1)+H('armure',250,170,44,148,at(272,318,pc('cav','#8b98a8','#2a3038'),2.600));
}
X.plan('echecs',{
  n:'Club d’échecs',d:'La finale est interrompue : quelqu’un a caché le roi blanc. Tant qu’on ne l’a pas retrouvé, personne ne sort. Quatre pièces.',
  start:'La pendule s’est arrêtée. Sur l’échiquier, il manque le roi blanc, et le règlement est formel : portes closes.',out:'Échec et mat !',win:'Le roi blanc est de retour : la partie est à vous !',
  rooms:[['sal','Tournoi','dans la salle du tournoi','La salle du tournoi. Une partie est restée en plan.',sal],['bar','Bar','au bar','Le bar du club. Le barman astique toujours le même verre.',bar],['ves','Vestiaire','au vestiaire','Le vestiaire. Quatre manteaux, tous très sérieux.',ves],['bur','Bureau','au bureau du président','Le bureau du président. Il a gagné beaucoup de coupes, surtout en 1974.',bur]],
  floors:[['Club',['bar','sal','ves','bur']]],
  items:{pion:['Pion noir',obj('pion','#2a2a34','#8a8a9a')],jeton:['Jeton du vestiaire',jeton()],plaque:['Clé du bureau',key('#d8c49a')],roi:['Roi blanc',obj('roi')]},
  enig:{cavalier:{t:'cavalier',title:'La partie en plan',me:()=>at(0,17,pc('cav'),.85),but:()=>at(0,16,pc('pion','#2a2a34','#8a8a9a'),.85)},domino:{t:'domino',title:'La revanche du barman'},calendrier:{t:'calendrier',title:'Le registre du vestiaire'},cube:{t:'cube',title:'La boîte du président'}},
  steps:[
    ['E','cavalier','sal','tableT','Tous les pions sont pris ! L’un d’eux roule jusqu’à vous.','À vous de jouer, avec le cavalier seulement.','','Une partie n’est pas terminée.|Touchez l’échiquier, au centre de la salle.'],
    ['T','pion','sal'],['P','sal','bar','pion','Le pion entre pile dans la petite niche de la porte.','Une petite niche ronde, à la place de la poignée.','La porte du bar a une niche à la forme d’une petite pièce.'],
    ['E','domino','bar','comptoir','« Bien joué, monsieur. » Le barman vous tend un jeton.','Le barman préfère les dominos. Il vous propose une partie.','','Le barman s’ennuie.|Touchez les dominos, sur le comptoir.'],
    ['T','jeton','bar'],['P','sal','ves','jeton','Le jeton tombe dans la fente. Le vestiaire s’ouvre.','Une fente, de la taille d’un jeton.','Le vestiaire marche au jeton.'],
    ['E','calendrier','ves','registre','Le registre est à jour. Dessous, il y avait une clé.','Qui est venu quel jour ? Le registre parle par énigmes.','','Le registre du vestiaire sait qui est passé.|Touchez le registre, sur la table.'],
    ['T','plaque','ves'],['P','ves','bur','plaque','Le bureau du président est ouvert.','Fermé à clé, évidemment.','Le bureau est fermé à clé.'],
    ['E','cube','bur','boiteC','La boîte se referme en cube, puis s’ouvre d’un coup : le roi blanc !','Une boîte dépliée, avec un signe sur chaque face.','','Le président cache quelque chose dans une boîte.|Touchez la boîte, sur le bureau.'],
    ['T','roi','bur'],['U','poser','sal','tableT','roi','Vous reposez le roi blanc. La pendule repart, et les portes s’ouvrent.','L’échiquier est prêt, mais il manque le roi blanc.','Le roi blanc doit retrouver sa place.'],
    ['X','sal','Vous serrez la main du vide, par politesse, et vous sortez.']],
  txt:{entreeC:'Les portes du club. « Fermées pendant les parties. »',bouteilles:'Du sirop de menthe, surtout.',barman:'« Monsieur désire ? »',flipper:'Un flipper. C’est interdit pendant les tournois.',manteauxV:'Dans une poche : un ticket de bus de 1982.',chapeauxV:'Un chapeau noir, un chapeau brun.',tropheesE:'Des coupes. Il y a de la poussière dedans.',portraitP:'Le président. Il réfléchit à son prochain coup depuis 1974.',armure:'Un cavalier géant, en bois peint.',tableT:'La partie est terminée.',comptoir:'La partie de dominos est finie.',registre:'Le registre est à jour.',boiteC:'La boîte est vide.'},
  vue:R(0,0,96,64,'#3f5a4a')+[0,1,2,3,4,5,6,7].map(i=>R(i*12,42,12,11,i&1?'#7a4a28':'#e8d2a4')+R(i*12,53,12,11,i&1?'#e8d2a4':'#7a4a28')).join('')+at(28,52,pc('cav'),1)+at(52,54,pc('roi','#2a2a34','#c8c8d0'),1.150)+at(76,52,pc('tour'),.95)
});
})();
