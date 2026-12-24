/* Évasion, lieu « Grand hôtel » : la brigade a disparu, et le banquet attend. À charger après evasion.js et les evasion-enigmes. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.monteplat)return;
const {U,R,C,E,P,W,T,H,at,A,loot,key,flame,lose,hash,D}=X;
X.grad({cuK:['#d8d0bc','#7a705c'],cuC:['#5a5248','#1e1a16'],cuO:['#a8b8b0','#4a5a54'],cuS:['#7a2a3a','#2a0c14'],cuL:['#b8c4d0','#5a6674'],cuF:['#c8c0ae','#5a5244'],inox:['#eef3f6','#8a969e']});
const DO=D.porte('#e8e4d8','#8a7a5c',1);
const TOK=['#8c2b34','#d9a441','#2f5fa8','#3f8a4a','#7a4a9a'];
const INV=[['La duchesse','la duchesse','de la duchesse'],['L’amiral','l’amiral','de l’amiral'],['La cantatrice','la cantatrice','de la cantatrice'],['Le poète','le poète','du poète'],['Le critique','le critique','du critique']];
const inv=i=>D.tete([{hs:3,h:'#e8e0d0',c:'#7a4a9a',hat:P('M-9 -26L-6 -34L0 -28L6 -34L9 -26Z','#ffd36b')},{hs:0,h:'#d8d8d4',m:1,c:'#22305e',hat:P('M-18 -18Q0 -32 18 -18L14 -15H-14Z','#1c2440')},{hs:1,h:'#5a1c1c',c:'#c83a5a',o:1},{hs:1,h:'#3a2414',c:'#3f6a5a',m:1},{hs:2,g:1,c:'#1c1c22'}][i]);
const CHEF=()=>D.tete({hs:0,h:'#3a2414',m:1,c:'#f4f4f0',hat:P('M-15 -16H15V-28Q26 -34 18 -44Q8 -52 0 -45Q-8 -52 -18 -44Q-26 -34 -15 -28Z','#fff','stroke="#b8b8b0" stroke-width="1.200"')});
const cass=(x,y,c=U('cuivre'))=>C(x,y,12,c,'stroke="#5a2a10" stroke-width="1.500"')+W(`M${x} ${y-12}V${y-26}`,'#5a2a10',3);
const farine=()=>P('M-12 -12H12L15 16H-15Z','#f4ecd8','stroke="#8a7a5c" stroke-width="1.500"')+P('M-12 -12Q0 -20 12 -12Z','#e0d4b8')+T(0,8,'FARINE',7,'#6a5430','font-weight="700"');
const souf=()=>P('M-15 0H15L11 15H-11Z','#f4f1e8','stroke="#8a7a5c" stroke-width="1.500"')+P('M-15 0Q-20 -16 -4 -15Q4 -22 12 -14Q21 -10 15 0Z','#e8a94a','stroke="#a86a1c" stroke-width="1.300"')+W('M-9 2V13M-3 2V14M3 2V14M9 2V13','#c9bfa8',1.300);
const veste=()=>P('M-14 -13L-5 -17L0 -10L5 -17L14 -13L18 8L11 10L10 17H-10L-11 10L-18 8Z','#fdfdfa','stroke="#8a8a84" stroke-width="1.500"')+P('M-5 -14L0 -11L5 -14V-9L0 -11L-5 -9Z','#1c1c22')+C(0,-3,1.200,'#1c1c22')+C(0,4,1.200,'#1c1c22');
const billet=()=>R(-14,-10,28,21,U('pap'),1,'stroke="#8a6a3a" stroke-width="1.200"')+W('M-9 -4H9M-9 1H9M-9 6H3','#6a5030',1.500)+P('M4 5l3 -3l3 3l-3 4Z','#c8281e');
const POIDS=i=>R(-8-i%3*2,-10-i%2*3,16+i%3*4,22+i%2*3,U('laiton'),2,'stroke="#7a4f12" stroke-width="1.300"')+C(0,-14-i%2*3,4,U('laiton'),'stroke="#7a4f12" stroke-width="1.300"');

function cui(S){
  const f=S.st.f,op=f.porte;let s=D.mur('cuK','car','#8a7a5c','cuF')+D.haut('#8a7a5c',12);
  s+=D.g(S,'cel',f.cel,'Cellier','#5a5248',DO)+D.d(S,'off',f.off,'Office','#a8b8b0',DO);
  s+=H('casseroles',70,20,130,46,R(70,22,130,5,'#5a4a34')+[84,112,140,168,192].map((x,i)=>cass(x,52-(i&1)*2)).join(''));
  s+=H(op?'go-dehors':'porte',224,58,62,122,R(226,62,58,116,'#5a4a34',3)+R(231,68,48,110,op?U('aube'):'#8a9a90')+(op?P('M231 146Q254 136 279 148V178H231Z','#7a8a96'):R(237,76,36,34,'#cfe4ee',2,'stroke="#5a4a34" stroke-width="1.500"')+R(237,140,36,5,U('laiton'))+T(255,128,'SERVICE',7.500,'#2a3a34','font-weight="700"')));
  s+=H('four',72,170,92,148,R(74,206,88,112,'#3a4048',4,'stroke="#14181c" stroke-width="2"')+R(74,200,88,8,U('inox'),2)+R(84,234,68,54,f.recette&&!f.t_souffle?'#ff9a3c':'#14181c',4,'stroke="#8b98a8" stroke-width="2"')+[0,1,2,3].map(i=>C(90+i*18,220,4.500,'#c9d4db')).join('')+W('M88 298H148','#c9d4db',3)+R(94,184,26,17,U('cuivre'),2)+W('M120 188H134','#5a2a10',3)+`<g class="esc-steam">${C(104,174,4,'#fff','opacity=".5"')}${C(112,166,5,'#fff','opacity=".4"')}</g>`);
  if(f.recette&&!f.t_souffle)s+=at(118,264,souf(),.8);s+=loot(S,'souffle',118,262,1.050);
  s+=H('plan',176,206,112,112,R(176,232,112,8,U('inox'),2)+R(180,240,104,78,'#9aa6ae',2,'stroke="#4a5660" stroke-width="1.500"')+W('M180 276H284M232 240V318','#4a5660',1.300)+(f.farine&&!f.recette?at(204,219,farine(),.75)+P('M224 232Q232 216 240 232Z','#fff'):P('M196 232L200 212H222L226 232Z','#cfeaf2','opacity=".8"'))+R(250,222,30,10,'#8a5a34',2));
  s+=H('chef',236,170,46,64,at(259,202,`<g class="esc-sway">${CHEF()}</g>`,.86));
  return s;
}
function cel(S){
  const f=S.st.f;let s=D.mur('cuC','bri','#0c0a08','cuC')+D.haut('#2a2018')+D.sus(180,50);
  s+=D.d(S,'cui',1,'Cuisine','#d8d0bc',DO);
  s+=H('vins',16,40,90,164,Array.from({length:4},(_,r)=>R(18,74+r*40,86,5,'#5a3a22')+[0,1,2,3].map(c=>C(30+c*21,64+r*40,8.500,'#2a3a24','stroke="#0c120a" stroke-width="1.500"')+C(30+c*21,64+r*40,3.500,'#8c2b34')).join('')).join('')+W('M18 44V204M104 44V204','#5a3a22',5));
  s+=H('balancec',116,150,128,168,D.table(118,250,124)+R(177,186,6,64,U('laiton'))+R(160,244,40,7,U('laiton'),2)+`<g transform="rotate(${f.balance?0:8} 180 188)">${R(134,185,92,5,U('laiton'),2)}${W('M138 190L128 214M138 190L148 214M222 190L212 214M222 190L232 214','#d9a441',1.500)}${P('M124 214H152Q149 223 138 223T124 214ZM208 214H236Q233 223 222 223T208 214Z',U('laiton'))}</g>`+(f.balance?'':[126,214,232].map((x,i)=>at(x,239,POIDS(i),.6)).join('')))+loot(S,'farine',150,236,1);
  s+=H('sacs',24,244,86,74,[[38,300],[72,300],[55,276]].map(([x,y])=>P(`M${x-16} ${y+18}Q${x-20} ${y-10} ${x-9} ${y-14}H${x+9}Q${x+20} ${y-10} ${x+16} ${y+18}Z`,'#c9b48a','stroke="#5a4a2c" stroke-width="1.500"')+W(`M${x-7} ${y-14}q7 5 14 0`,'#5a4a2c',2)).join(''));
  return s+H('jambons',246,16,50,92,[258,284].map((x,i)=>W(`M${x} 14V40`,'#c9b48a',2)+P(`M${x-5} 40H${x+5}Q${x+15} 70 ${x} ${88+i*6}Q${x-15} 70 ${x-5} 40Z`,'#a8503c','stroke="#4a1c10" stroke-width="1.500"')).join(''));
}
function off(S){
  const f=S.st.f;let s=D.mur('cuO','car','#5a6a62','cuF')+D.haut('#4a5a54',12);
  s+=D.g(S,'cui',1,'Cuisine','#d8d0bc',DO)+D.d(S,'sal',f.sal,'Restaurant','#7a2a3a',DO);
  s+=H('monteplats',104,100,72,128,R(106,102,68,124,'#5a4a34',3,'stroke="#2a2014" stroke-width="2"')+R(113,110,54,96,'#14120e')+W('M140 110V176','#8b98a8',2)+(f.monteplat?W('M126 128L154 128','#8b98a8',0):R(117,170,46,32,U('inox'),2))+(f.pose&&!f.monteplat?at(140,186,souf(),.8):'')+[0,1].map(i=>C(130+i*20,216,5,['#7dff9a','#ff8a7a'][i])).join(''));
  s+=H('vaissel',188,66,104,78,[0,1].map(r=>D.etag(190,100+r*40,100)+[0,1,2,3,4].map(i=>E(200+i*20,94+r*40,8.500,r?5:8.500,'#fff','stroke="#8a969e" stroke-width="1.200"')).join('')).join(''));
  s+=X.door(S,'lin',208,166,42,84,f.lin,'Lingerie','#b8c4d0',D.porte('#c9b48a','#6a5a3a'));
  s+=H('evier',66,240,82,78,R(68,250,78,68,'#8a969e',2,'stroke="#3a4650" stroke-width="1.500"')+R(64,244,86,8,U('inox'),2)+W('M106 244V226Q106 218 116 218V226','#8b98a8',4)+R(84,234,18,10,'#fff',1));
  return s+H('passe',166,262,124,56,R(168,268,120,8,U('inox'),2)+R(174,276,6,42,'#5a6a62')+R(276,276,6,42,'#5a6a62')+[190,220,250].map(x=>P(`M${x-13} 268Q${x} 246 ${x+13} 268Z`,U('steel'))+C(x,254,2.500,'#5a6a72')).join(''));
}
function lin(S){
  const f=S.st.f;let s=D.mur('cuL','car','#6a7684','cuF')+D.haut('#5a6674',12);
  s+=D.g(S,'off',1,'Office','#a8b8b0',DO);
  s+=H('machinel',78,190,86,128,R(80,196,82,122,'#f4f6f8',5,'stroke="#6a7684" stroke-width="2"')+C(121,256,28,'#c9d4db','stroke="#8b98a8" stroke-width="4"')+C(121,256,20,f.seche?'#3a4650':'#5fa8d0')+(f.seche?'':P('M106 258q8 -10 15 -2t15 0v8q-8 8 -15 8t-15 -8Z','#fff','opacity=".8"'))+[0,1,2].map(i=>C(92+i*12,208,3.500,['#ff8a7a','#ffd36b','#7dff9a'][i])).join(''));
  s+=H('fil',176,60,168,70,W('M176 70Q260 88 346 68','#fff',2)+[196,232,270,306].map((x,i)=>P(`M${x-13} ${76+Math.sin(i)*3}H${x+13}V${116+i%2*8}H${x-13}Z`,['#fff','#f4e0e4','#fff','#e0e8f4'][i],'stroke="#b8c0c8" stroke-width="1.200"')+R(x-9,70,3,9,'#c9a03c')+R(x+6,70,3,9,'#c9a03c')).join(''));
  s+=H('table',178,226,96,92,D.table(178,262,96)+(f.seche&&!f.t_veste?'':'')+[0,1,2].map(i=>R(220,250-i*8,46,8,['#fff','#e8eef4','#f4e4e8'][i],2,'stroke="#b8c0c8" stroke-width="1"')).join(''));
  s+=loot(S,'veste',200,240,1.250);
  return s+H('panier',284,254,62,64,P('M288 268H342L334 318H296Z','#c9a46a','stroke="#6a4a24" stroke-width="1.500"')+P('M290 268Q300 250 314 262Q328 248 340 268Z','#fff')+W('M292 284H338M294 300H336','#6a4a24',1.500));
}
function sal(S){
  const f=S.st.f;let s=D.mur('cuS','ray','#ffd0a0','fW')+D.haut('#d9a441',10)+W('M180 0V26M146 40Q180 8 214 40','#d9a441',3)+[146,180,214].map(x=>flame(x,36,.65)).join('')+C(180,60,150,U('glow'),'opacity=".5"');
  s+=D.g(S,'off',1,'Office','#a8b8b0',DO);
  s+=H('fenetres',70,56,40,130,X.win(74,62,32,118))+H('rideaux',250,56,94,150,P('M252 58H344V204H330Q336 120 298 60Q262 120 268 204H252Z','#8c2b34')+W('M250 58H346','#d9a441',5));
  s+=H('invites',78,176,204,94,(f.logique?S.p.z.logique.p:S.v.q.logique.o).map((w,i,l)=>at(180+(i-(l.length-1)/2)*(190/l.length),222,inv(w),.9)).join('')+P('M74 250H286V262H74Z','#fff')+P('M80 262H280L274 318H86Z','#f4ecec')+W(Array.from({length:9},(_,i)=>`M${94+i*22} 264V316`).join(''),'#d8c8cc',1.500)+[104,152,200,248].map(x=>E(x,252,13,4,'#e8eef2','stroke="#a8b0b8" stroke-width="1"')).join('')+at(180,246,flame(0,0,.8)));
  return s+loot(S,'billet',226,244,1.050)+H('piano',292,220,56,98,P('M294 318V252Q296 226 346 226V318Z','#16141c')+R(290,262,18,7,'#fff')+W('M294 262V269M299 262V269M304 262V269','#16141c',1.200));
}
X.add('cuisine',{
  n:'Grand hôtel',d:'La brigade a filé, le banquet commence dans une heure, et le chef garde la clé. À vous de servir le soufflé. Cinq pièces.',
  start:'« Personne ne sort avant le dessert ! » Le chef croise les bras devant la porte de service.',out:'Pause méritée !',win:'Le banquet est un triomphe !',
  rooms:[['cui','Cuisine','en cuisine','La cuisine. Le chef vous surveille du coin de la moustache.',cui],['cel','Cellier','au cellier','Le cellier. Ça sent le pain et le vieux bois.',cel],['off','Office','à l’office','L’office. Les assiettes attendent, au garde-à-vous.',off],['lin','Lingerie','à la lingerie','La lingerie. Une machine tourne depuis ce matin.',lin],['sal','Salle à manger','dans la salle à manger','La salle à manger. Tout le monde parle, personne n’est à sa place.',sal]],
  floors:[['Étage',['sal','lin']],['Rez-de-chaussée',['cui','off']],['Sous-sol',['cel']]],
  items:{farine:['Sac de farine',farine()],souffle:['Soufflé doré',souf()],veste:['Veste de serveur',veste()],billet:['Mot des invités',billet()],cle:['Clé de service',key('#e0854a')]},
  enig:{
    balance:{t:'balance',title:'Régler la balance du cellier',nm:'masse',tok:POIDS},
    recette:{t:'recette',title:'La pâte du soufflé'},
    sabliers:{t:'sabliers',title:'La cuisson, à la minute'},
    monteplat:{t:'monteplat',title:'Le monte-plats capricieux'},
    logique:{t:'logique',title:'Le plan de table',who:INV,tok:inv}
  },
  papers:{carte:()=>['La carte du chef','<p>« Un soufflé, c’est trois choses : une pâte juste, une cuisson exacte, et des jambes pour courir. »</p><p>« Respectez les <b>proportions</b> : si un ingrédient change, tous les autres suivent. »</p><p>« Deux sabliers suffisent, à condition de savoir les retourner. »</p>']},
  goals:[
    {k:'cel',r:'cui',h:'d-cel',m:'L’escalier du cellier descend dans la fraîcheur.',n:'porte',s:['Pour cuisiner, il faut des provisions.','Ouvrez la porte de gauche de la cuisine.']},
    {k:'balance',r:'cel',h:'balancec',if:f=>f.cel,m:'La balance est réglée : le chef vous laissera prendre la farine.',n:'clef',s:['Au cellier, rien ne sort tant que la balance n’est pas juste.']},
    {k:'t_farine',r:'cel',if:f=>f.balance},
    {k:'farine',r:'cui',h:'plan',if:f=>f.t_farine,run:S=>{lose(S,'farine');X.look('carte')},m:'La farine est sur le plan de travail. Le chef vous tend sa recette.',n:'bois',s:['Le plan de travail attend la farine.','Touchez la farine, puis le plan de travail, sous le chef.']},
    {k:'recette',r:'cui',h:'plan',if:f=>f.farine,m:'La pâte est parfaite. Au four !',n:'carillon',s:['La recette n’est pas prévue pour ce nombre de convives. Gardez les proportions.']},
    {k:'sabliers',r:'cui',h:'four',if:f=>f.recette,m:'Il est gonflé, il est doré, il est magnifique.',n:'carillon',s:['Le soufflé cuit un nombre exact de minutes, et vous n’avez que deux sabliers.']},
    {k:'t_souffle',r:'cui',if:f=>f.sabliers},
    {k:'off',r:'cui',h:'d-off',if:f=>f.t_souffle,m:'« Vite, à l’office, avant qu’il ne retombe ! »',n:'porte',s:['Un soufflé n’attend pas : il faut l’envoyer en salle.','Touchez la porte de droite de la cuisine.']},
    {k:'pose',r:'off',h:'monteplats',if:f=>f.off&&f.t_souffle,run:S=>lose(S,'souffle'),m:'Le soufflé est dans le monte-plats. Il ne reste qu’à appuyer… mais sur quoi ?',n:'bois',s:['L’office a un monte-plats.','Touchez le soufflé, puis le monte-plats.']},
    {k:'monteplat',r:'off',h:'monteplats',if:f=>f.pose,m:'Ding ! Le soufflé est arrivé à l’étage du banquet.',n:'carillon',s:['Le monte-plats n’a que deux boutons, et certains étages sont condamnés.']},
    {k:'lin',r:'off',h:'d-lin',if:f=>f.monteplat,m:'La lingerie est ouverte : on n’entre pas en salle en tablier.',n:'porte',s:['Il faut une tenue correcte pour servir.','À l’office, touchez la porte de la lingerie.']},
    {k:'seche',r:'lin',h:'machinel',if:f=>f.lin,m:'La machine s’arrête. Une veste blanche, propre et chaude.',n:'eau',s:['Quelque chose de blanc tourne dans la machine.','Arrêtez la machine à laver.']},
    {k:'t_veste',r:'lin',if:f=>f.seche},
    {k:'sal',r:'off',h:'d-sal',if:f=>f.t_veste,run:S=>lose(S,'veste'),m:'En veste blanche, personne ne vous remarque.',n:'porte',s:['Avec la veste, vous pouvez entrer en salle.','À l’office, touchez la veste, puis la porte de droite.']},
    {k:'logique',r:'sal',h:'invites',if:f=>f.sal,m:'Chacun est enfin à sa place. On goûte le soufflé… et on applaudit !',n:'carillon',s:['Les invités se disputent les chaises. Chacun a ses exigences.']},
    {k:'t_billet',r:'sal',if:f=>f.logique},
    {k:'chef',r:'cui',h:'chef',if:f=>f.t_billet,run:S=>{lose(S,'billet');X.give(S,'cle')},m:'Le chef lit le mot, essuie une larme et vous tend la clé.',n:'prise',s:['Le mot des invités s’adresse au chef.','En cuisine, touchez le mot, puis le chef.']},
    {k:'porte',r:'cui',h:'porte',if:f=>f.chef,run:S=>lose(S,'cle'),m:'La porte de service s’ouvre sur la fraîcheur du soir.',n:'fin',d:1300,s:['Vous avez la clé de la porte de service.','Touchez la clé, puis la porte, derrière le chef.']},
    {k:'sortie',r:'cui',h:'go-dehors',if:f=>f.porte,m:'« À demain, huit heures ! » crie le chef.',n:'carillon',d:1500,s:['La porte est ouverte : sortez !']}
  ],
  spots:{
    porte:{goal:'porte',use:'cle',no:'La porte de service. Le chef secoue la tête : pas avant le dessert.'},'go-dehors':{goal:'sortie'},casseroles:'Des casseroles de cuivre, astiquées tous les soirs.','d-cel':{goal:'cel'},
    chef:(S,f,u)=>{if(f.chef)return'« Vous avez de l’avenir, vous. »';if(u==='billet'){X.go('chef');return}if(!f.farine)return'« De la farine ! Au cellier ! Et réglez-moi cette balance ! »';if(!f.recette)return'« Les proportions, malheureux, les proportions ! »';if(!f.sabliers)return'« Surveillez la cuisson ! À la minute près ! »';return f.logique?'« Alors ? Qu’est-ce qu’ils ont dit ? »':'« Un soufflé, ça se sert. Tout de suite. »'},
    plan:(S,f,u)=>{if(f.recette)return'Le plan de travail est impeccable.';if(f.farine){X.open('recette','Gardez les proportions de la recette.');return}if(u==='farine'){X.go('farine');return}return u?'Pas dans la pâte !':'Le plan de travail. Il manque la farine.'},four:{z:'sabliers',if:f=>f.recette,no:'Le four chauffe à vide.',say:'Retournez les sabliers et attendez : l’un d’eux doit finir pile à l’heure.',done:'Le four refroidit.'},'d-off':{goal:'off',if:f=>f.t_souffle,no:'« On ne va pas à l’office les mains vides ! »'},
    vins:'Les meilleurs crus. Vous regardez seulement.',balancec:{z:'balance',say:'Posez toutes les masses : les plateaux doivent être égaux.',done:'La balance est juste.'},sacs:'Des sacs de pommes de terre. Une semaine d’épluchage.',jambons:'Des jambons qui méditent.',
    monteplats:(S,f,u)=>{if(f.monteplat)return'Le monte-plats est à l’étage.';if(f.pose){X.open('monteplat','Deux boutons, et des étages condamnés.');return}if(u==='souffle'){X.go('pose');return}return u?'Le monte-plats n’accepte que les plats.':'Un monte-plats à deux boutons. Ils ont été réparés par un plaisantin.'},vaissel:'De la porcelaine. Vous mettez les mains dans vos poches.',evier:'La plonge. Vous reculez doucement.',passe:'Des cloches d’argent. Dessous : rien.','d-lin':{goal:'lin',if:f=>f.monteplat,no:'La lingerie. Rien à y faire pour le moment.'},'d-sal':{goal:'sal',use:'veste',no:'En tablier, dans la grande salle ? Le maître d’hôtel s’évanouirait.'},
    machinel:{goal:'seche',done:'La machine est vide.'},fil:'Des nappes grandes comme des voiles.',table:'Des serviettes pliées en cygne. Enfin, en oie.',panier:'Des chaussettes seules. Le grand mystère.',
    fenetres:'La ville, tout en bas.',rideaux:'Des rideaux de velours, plus lourds que vous.',invites:{z:'logique',say:'Touchez deux places pour échanger les invités.',done:'« Délicieux ! Absolument délicieux ! »'},piano:'Le pianiste fait une pause. Le piano aussi.'
  }
});
})();
