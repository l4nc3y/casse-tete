/* Le Dernier Phare : défense de tours en 3D.
   Jeu original ; les principes (chemin fixe, tours à deux spécialisations, gardes qui bloquent, héroïne, pouvoirs,
   vague appelée en avance, étoiles) sont ceux que les références du genre ont installés.
   Parties : 1. données  2. îles et chemins  3. vagues  4. calcul de la bataille  5. géométrie et modèles  6. rendu WebGL 2
             7. sons et musique  8. écrans  9. commandes et boucle  10. fiche du jeu
   Le calcul (1 à 4) ne touche ni à l'écran ni au son : il remplit W.ev, que l'affichage lit. Distances en cases, temps en secondes. */
(()=>{
'use strict';
/* ==================== 1. données ==================== */
const GW=9,GH=15,DT=1/60;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,PI=Math.PI,TAU=PI*2;
const rng=s=>{let a=(s>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

/* tours : c prix, d dégâts, r cadence par seconde, g portée, t type ('p' physique, 'm' magique), air : touche les volants
   lv : trois niveaux ; ab : deux spécialisations au choix. s souffle, n cibles, ch rebonds, sl ralentissement */
const TOWERS={
  baliste:{n:'Baliste',d:'Tir rapide. Touche aussi les volants.',lv:[
    {c:70,d:10,r:1.5,g:2.9,t:'p',air:1},{c:65,d:18,r:1.6,g:3.1,t:'p',air:1},{c:110,d:31,r:1.7,g:3.3,t:'p',air:1}],
    ab:[{n:'Œil de faucon',x:'Tir à très longue portée qui perce les armures. Vise le plus fort.',c:180,d:190,r:.55,g:5.6,t:'p',air:1,pierce:1,pri:'fort'},
        {n:'Tempête',x:'Cinq traits à la fois sur des cibles différentes.',c:180,d:30,r:1.5,g:3.6,t:'p',air:1,n2:5}]},
  mortier:{n:'Mortier',d:'Obus à large souffle. Au sol seulement.',lv:[
    {c:120,d:24,r:.5,g:3.2,t:'p',s:1},{c:100,d:44,r:.52,g:3.4,t:'p',s:1.05},{c:160,d:76,r:.55,g:3.6,t:'p',s:1.1}],
    ab:[{n:'Grande bombarde',x:'Souffle immense qui étourdit tout ce qu’il touche.',c:225,d:175,r:.42,g:4,t:'p',s:1.55,stun:.7},
        {n:'Feu grégeois',x:'Chaque obus laisse une nappe de flammes.',c:220,d:80,r:.5,g:3.8,t:'p',s:1.15,fire:58}]},
  garde:{n:'Caserne',d:'Des gardes barrent le chemin aux créatures au sol.',lv:[
    {c:80,d:5,g:2.2,t:'p',hp:65,q:2},{c:70,d:8,g:2.3,t:'p',hp:115,q:3},{c:120,d:14,g:2.4,t:'p',hp:200,q:3}],
    ab:[{n:'Paladins',x:'Lourdes armures et soins continus : un mur.',c:180,d:26,g:2.5,t:'p',hp:520,q:3,ar:.5,heal:.06},
        {n:'Lames jumelles',x:'Duellistes vifs : gros dégâts, une esquive sur deux.',c:180,d:62,g:2.6,t:'p',hp:240,q:3,dodge:.5}]},
  givre:{n:'Givre',d:'Une onde de froid ralentit tout autour.',lv:[
    {c:90,d:5,r:.8,g:2.1,t:'m',air:1,sl:.32},{c:75,d:10,r:.85,g:2.3,t:'m',air:1,sl:.4},{c:120,d:19,r:.9,g:2.5,t:'m',air:1,sl:.47}],
    ab:[{n:'Blizzard',x:'Gèle sur place toutes les quatre secondes.',c:195,d:34,r:.9,g:3,t:'m',air:1,sl:.55,fz:1.1},
        {n:'Froid mordant',x:'Les créatures ralenties subissent 35 % de dégâts en plus.',c:195,d:42,r:.9,g:2.8,t:'m',air:1,sl:.55,vul:.35}]},
  prisme:{n:'Prisme',d:'Éclat magique qui ignore les armures.',lv:[
    {c:110,d:26,r:.8,g:2.7,t:'m',air:1},{c:95,d:48,r:.82,g:2.9,t:'m',air:1},{c:160,d:84,r:.85,g:3.1,t:'m',air:1}],
    ab:[{n:'Rayon solaire',x:'Rayon continu, de plus en plus brûlant sur la même cible.',c:240,d:85,r:0,g:3.4,t:'m',air:1,beam:1,pri:'fort'},
        {n:'Kaléidoscope',x:'Quatre éclats à la fois, qui brisent les boucliers.',c:225,d:80,r:.9,g:3.4,t:'m',air:1,n2:4,brk:1}]},
  foudre:{n:'Foudre',d:'L’éclair saute d’une créature à l’autre.',lv:[
    {c:130,d:17,r:.9,g:2.5,t:'m',air:1,ch:3},{c:110,d:31,r:.95,g:2.7,t:'m',air:1,ch:3},{c:180,d:52,r:1,g:2.9,t:'m',air:1,ch:4}],
    ab:[{n:'Orage',x:'Dix rebonds sans perdre en force.',c:255,d:84,r:1,g:3.2,t:'m',air:1,ch:10},
        {n:'Dynamo',x:'Les tours voisines tirent 30 % plus vite.',c:210,d:62,r:1,g:3,t:'m',air:1,ch:5,dyn:1}]}
};
const TK=Object.keys(TOWERS),statOf=t=>t.lv<3?TOWERS[t.k].lv[t.lv]:TOWERS[t.k].ab[t.lv-3];
const PRI=[['avant','Le plus avancé'],['fort','Le plus fort'],['pres','Le plus proche'],['faible','Le plus faible']];

/* créatures : h vie, v vitesse, or, ar armure, mr résistance magique, w poids dans le budget d'une vague, a dégâts par seconde au corps à corps, l vies perdues, r rayon */
const FOES={
  limon:{n:'Limon',x:'Lent et sans défense, mais nombreux.',h:42,v:.95,or:5,w:42,a:5,l:1,r:.24},
  vif:{n:'Vif',x:'File à toute allure. Le froid l’arrête net.',h:30,v:1.85,or:5,w:48,a:4,l:1,r:.2},
  nuee:{n:'Nuée',x:'Minuscules et par dizaines : il faut du souffle.',h:15,v:1.25,or:2,w:15,a:2,l:1,r:.14},
  carapace:{n:'Carapace',x:'Armure épaisse : flèches et obus ricochent, la magie passe.',h:120,v:.72,or:11,ar:.65,w:165,a:10,l:1,r:.3},
  phalene:{n:'Phalène',x:'Vole : ni les mortiers ni les gardes ne l’atteignent.',h:52,v:1.15,or:8,air:1,w:78,a:0,l:1,r:.24},
  lueur:{n:'Guérisseuse',x:'Soigne les créatures autour d’elle. À abattre en premier.',h:105,v:.85,or:14,w:145,a:4,l:1,r:.24,heal:1},
  spectre:{n:'Spectre',x:'La magie le traverse et aucun garde ne le retient.',h:125,v:.95,or:13,mr:.7,w:175,a:0,l:1,r:.26,ghost:1},
  couveuse:{n:'Couveuse',x:'En mourant, elle libère une nuée.',h:270,v:.62,or:16,w:340,a:12,l:2,r:.36,split:5},
  egide:{n:'Égide',x:'Son bouclier se reforme si on la laisse souffler.',h:110,v:.8,or:16,sh:140,w:240,a:9,l:1,r:.28},
  colosse:{n:'Colosse',x:'Une montagne. Il coûte trois vies s’il passe.',h:1000,v:.46,or:45,ar:.3,w:1050,a:38,l:3,r:.46},
  b1:{n:'Mère Limon',x:'Elle sème des Limons derrière elle.',h:900,v:.36,or:150,w:0,a:0,l:10,r:.62,boss:1,spawn:['limon',3,5.5]},
  b2:{n:'Grand Phalène',x:'Il vole, et ses ailes dispersent des Phalènes.',h:1600,v:.42,or:160,air:1,w:0,a:0,l:10,r:.6,boss:1,spawn:['phalene',2,7]},
  b3:{n:'Scarabée royal',x:'Une armure presque parfaite. Misez sur la magie.',h:2050,v:.38,or:180,ar:.8,w:0,a:0,l:10,r:.64,boss:1},
  b4:{n:'Mammouth de givre',x:'Son souffle gèle les tours proches.',h:4700,v:.33,or:190,ar:.25,w:0,a:0,l:10,r:.66,boss:1,stun:[7.5,2.3,2.6]},
  b5:{n:'Reine des spectres',x:'Presque insensible à la magie, elle appelle ses spectres.',h:1800,v:.38,or:200,mr:.75,w:0,a:0,l:10,r:.56,boss:1,spawn:['spectre',2,7.5]},
  b6:{n:'Cœur de brume',x:'Bouclier, souffle et renforts : tout à la fois.',h:3000,v:.3,or:300,ar:.25,mr:.25,sh:700,w:0,a:0,l:20,r:.7,boss:1,spawn:['vif',4,8],stun:[9,2.4,2.2]}
};
const FK=Object.keys(FOES);
const POW=[{k:'rai',n:'Rayon du phare',x:'Brûle une zone pendant trois secondes.',cd:42},{k:'mil',n:'Renforts',x:'Deux miliciens, où vous voulez, pour vingt secondes.',cd:26},{k:'tps',n:'Temps suspendu',x:'Ralentit toute la brume pendant six secondes.',cd:75}];
const SHOP=[['dmg','Forge','Dégâts des tours',n=>`+${n*5} %`],['rng','Longue-vue','Portée des tours',n=>`+${n*4} %`],['or','Coffre','Or au départ',n=>`+${n*40}`],
  ['vie','Remparts','Vies au départ',n=>`+${n*3}`],['mag','Lanterne','Recharge des pouvoirs',n=>`−${n*10} %`],['gar','Serment','Vie des gardes et de Naïa',n=>`+${n*15} %`]];
const DIFF={facile:{n:'Facile',h:.68,or:1.1},normal:{n:'Normal',h:1,or:1},difficile:{n:'Difficile',h:1.33,or:1}};

/* ==================== 2. îles et chemins ==================== */
/* p : un chemin par liste de points (colonne, rangée) ; boss ; tw : tours disponibles ; mx : niveau maximal des tours (4 : tout) */
const MAPS=[
  {n:'La Crique',b:'pre',p:[[[1,0],[1,3],[7,3],[7,7],[1,7],[1,11],[5,11],[5,13]]],nw:8,tw:3,mx:2},
  {n:'Les Moulins',b:'pre',p:[[[7,0],[7,2],[2,2],[2,5],[6,5],[6,9],[1,9],[1,12],[4,12]]],nw:10,boss:'b1',tw:4,mx:3},
  {n:'Bois-Roux',b:'aut',p:[[[4,0],[4,10],[1,10],[1,5],[7,5],[7,12],[5,12]]],nw:11,tw:5,mx:4},
  {n:'La Fourche',b:'aut',p:[[[1,0],[1,4],[4,4],[4,8],[7,8],[7,11],[4,11],[4,13]],[[7,0],[7,4],[4,4],[4,8],[7,8],[7,11],[4,11],[4,13]]],nw:12,boss:'b2',tw:6},
  {n:'La Spirale',b:'sab',p:[[[0,1],[7,1],[7,12],[1,12],[1,4],[4,4],[4,8]]],nw:12},
  {n:'L’Oasis',b:'sab',p:[[[4,0],[4,2],[1,2],[1,11],[4,11],[4,13]],[[4,0],[4,2],[7,2],[7,11],[4,11],[4,13]]],nw:13,boss:'b3',pond:[4,6.5,1.35]},
  {n:'La Banquise',b:'nei',p:[[[1,0],[1,6],[4,6],[4,2],[7,2],[7,10],[2,10],[2,13]]],nw:13},
  {n:'Le Glacier',b:'nei',p:[[[1,0],[1,3],[4,3],[4,6],[1,6],[1,10],[4,10],[4,13]],[[6,0],[6,4],[8,4],[8,7],[6,7],[6,10],[4,10],[4,13]]],nw:14,boss:'b4'},
  {n:'Bois-Lanterne',b:'nui',p:[[[0,3],[3,3],[3,1],[6,1],[6,6],[2,6],[2,10],[6,10],[6,13]]],nw:14},
  {n:'Les Ruines',b:'nui',p:[[[1,0],[1,5],[7,5],[7,9],[4,9],[4,13]],[[7,0],[7,3],[4,3],[4,7],[1,7],[1,11],[4,11],[4,13]]],nw:15,boss:'b5'},
  {n:'La Caldeira',b:'vol',p:[[[4,0],[4,3],[1,3],[1,8],[7,8],[7,5],[4,5],[4,12]]],nw:15},
  {n:'Le Cœur de brume',b:'vol',p:[[[0,1],[4,1],[4,4],[1,4],[1,9],[4,9],[4,13]],[[8,2],[6,2],[6,5],[8,5],[8,8],[6,8],[6,11],[4,11],[4,13]]],nw:16,boss:'b6'}
];
const WEEK={};
/* chemin lissé : angles arrondis, un point tous les PS */
const PS=.05;
function smooth(w){
  const P=w.map(p=>[p[0]+.5,p[1]+.5]),a=P[0],b=P[1],L=hyp(b[0]-a[0],b[1]-a[1]);P[0]=[a[0]-(b[0]-a[0])/L*.95,a[1]-(b[1]-a[1])/L*.95];
  const raw=[],R=.42;
  for(let i=0;i<P.length;i++){
    if(!i||i===P.length-1){raw.push(P[i]);continue}
    const p=P[i],q=P[i-1],r=P[i+1],u=[q[0]-p[0],q[1]-p[1]],v=[r[0]-p[0],r[1]-p[1]],lu=hyp(...u),lv=hyp(...v);
    const A=[p[0]+u[0]/lu*R,p[1]+u[1]/lu*R],B=[p[0]+v[0]/lv*R,p[1]+v[1]/lv*R];for(let k=0;k<=8;k++){const t=k/8;raw.push([(1-t)*(1-t)*A[0]+2*t*(1-t)*p[0]+t*t*B[0],(1-t)*(1-t)*A[1]+2*t*(1-t)*p[1]+t*t*B[1]])}
  }
  const x=[raw[0][0]],z=[raw[0][1]];let c=0;
  for(let i=1;i<raw.length;i++){let [x0,z0]=raw[i-1],[x1,z1]=raw[i];const l=hyp(x1-x0,z1-z0);let t=PS-c;while(t<=l){x.push(lerp(x0,x1,t/l));z.push(lerp(z0,z1,t/l));t+=PS}c=l-(t-PS)}
  return{x:Float32Array.from(x),z:Float32Array.from(z),n:x.length,L:(x.length-1)*PS};
}
function at(P,d,o){ /* position à la distance d, décalée de o sur le côté */
  const f=clamp(d/PS,0,P.n-1.001),i=f|0,t=f-i,x=lerp(P.x[i],P.x[i+1],t),z=lerp(P.z[i],P.z[i+1],t);const a=Math.max(0,i-2),b=Math.min(P.n-1,i+3);let dx=P.x[b]-P.x[a],dz=P.z[b]-P.z[a];const l=hyp(dx,dz)||1;dx/=l;dz/=l;
  return{x:x-dz*(o||0),z:z+dx*(o||0),dx,dz};
}
const CACHE=[];
/* île : cell 0 constructible, 1 chemin, 2 décor, 3 hauteur constructible, 4 phare, 5 eau */
function island(m){
  if(CACHE[m])return CACHE[m];const M=MAPS[m],R=rng(4177+m*97),c=new Uint8Array(GW*GH),I=(x,y)=>y*GW+x,inn=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH;
  const paths=M.p.map(smooth);
  for(const w of M.p)for(let i=1;i<w.length;i++){let [x,y]=w[i-1];const [X,Y]=w[i],dx=Math.sign(X-x),dy=Math.sign(Y-y);c[I(x,y)]=1;while(x!==X||y!==Y){x+=dx;y+=dy;c[I(x,y)]=1}}
  const E=M.p[0][M.p[0].length-1];c[I(E[0],E[1])]=4;
  for(const [dx,dy] of [[-1,0],[1,0],[0,1],[-1,1],[1,1]])if(inn(E[0]+dx,E[1]+dy)&&!c[I(E[0]+dx,E[1]+dy)])c[I(E[0]+dx,E[1]+dy)]=2;
  if(M.pond)for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(hyp((x-M.pond[0])*1.15,(y-M.pond[1])*.72)<M.pond[2])c[I(x,y)]=5;
  const near=(x,y)=>{let b=99;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(c[I(i,j)]===1)b=Math.min(b,Math.max(Math.abs(i-x),Math.abs(j-y)));return b};
  const edge=(x,y)=>x===0||y===0||x===GW-1||y===GH-1;
  const nr=[];for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)nr.push(near(x,y));
  /* décor : surtout loin du chemin et sur les bords */
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const k=I(x,y);if(c[k])continue;const q=nr[k],p=q>=3?.9:q===2?.42:edge(x,y)?.34:.1;if(R()<p)c[k]=2}
  /* hauteurs : quelques cases de choix, au bord du chemin */
  let L=[];for(let y=1;y<GH-1;y++)for(let x=0;x<GW;x++){const k=I(x,y);if(!c[k]&&nr[k]===1){let n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(inn(x+i,y+j)&&c[I(x+i,y+j)]===1)n++;L.push([x,y,n+R()*3])}}
  L.sort((a,b)=>a[2]-b[2]);const hi=[];for(const q of L){if(hi.length>=6)break;if(hi.every(h=>hyp(h[0]-q[0],h[1]-q[1])>2.3))hi.push(q)}for(const q of hi)c[I(q[0],q[1])]=3;
  return CACHE[m]={m,M,c,paths,end:E,I,inn};
}
const canBuild=(isl,x,y)=>isl.inn(x,y)&&(isl.c[isl.I(x,y)]===0||isl.c[isl.I(x,y)]===3);

/* ==================== 3. vagues ==================== */
/* apparition des créatures : île à partir de laquelle on les rencontre */
const SINCE={limon:0,vif:0,nuee:1,carapace:1,phalene:2,lueur:3,spectre:4,couveuse:5,egide:6,colosse:3};
const HPM=[1.3,1.18,1.08,1.35,1.04,.82,1.15,.68,1.42,1.14,1.85,.84]; /* réglé par simulation : environ 70 % de ce qu'un bon joueur peut contenir */
function wave(w,m,seed){ /* w à partir de 0 ; rend une liste de groupes {k,n,gap,at,p} */
  const M=MAPS[m],R=rng(seed*131+w*7919+m*37+5),np=M.p.length,last=w===M.nw-1,cyc=Math.floor(w/M.nw);
  let B=(250+125*w+16.5*w*w)*(1+m*.045);if(w>=M.nw)B*=Math.pow(1.05,w-M.nw+1);
  const G=[];let t=0;const add=(k,n,gap,dt,p)=>{n=Math.max(1,Math.round(n));G.push({k,n,gap,at:t,p:p===undefined?(R()*np|0):p});t+=dt===undefined?n*gap*.75+1:dt};
  const ok=k=>SINCE[k]<=m,ease=(k)=>ok(k)&&(w>=(k==='colosse'?6:k==='couveuse'||k==='egide'||k==='spectre'?4:k==='lueur'||k==='carapace'?3:k==='phalene'?2:k==='nuee'||k==='vif'?1:0));
  const gaps={limon:.62,vif:.45,nuee:.18,carapace:1.05,phalene:.65,lueur:2,spectre:.9,couveuse:2.1,egide:1.3,colosse:4};
  const boss=(M.boss&&last)||(w>=M.nw&&(w+1)%10===0);
  if(boss){const b=last&&M.boss?M.boss:'b'+(1+((w*7+m)%6));B*=.62;add('limon',B*.25/42,.6,4);add(b,1,1,6);add(ease('carapace')?'carapace':'vif',B*.3/(ease('carapace')?165:48),1.4,8);add(ease('phalene')&&m>2?'phalene':'nuee',B*.25/(m>2?78:15),.5,6);return G}
  /* un thème par vague : la créature principale, puis un ou deux accompagnements */
  const pool=['limon','vif','nuee','carapace','phalene','lueur','spectre','couveuse','egide','colosse'].filter(ease);
  let main;if(w===0)main='limon';else if(w===1)main='limon';else{const fresh=pool.filter(k=>SINCE[k]===m&&!WAVESEEN(w,m,k));main=fresh.length&&R()<.75?fresh[0]:pool[1+(R()*(pool.length-1)|0)]||'limon';if(main==='lueur')main='carapace';if(!ease(main))main='limon'}
  if(last&&m>=3)main='colosse';
  const sh=w<2?1:.52+R()*.16,mb=B*sh;let n=mb/FOES[main].w;const cap={limon:34,vif:30,nuee:70,carapace:16,phalene:24,spectre:16,couveuse:9,egide:12,colosse:6}[main]||12,eli=Math.max(1,n/cap);
  if(np>1&&n>=4){add(main,Math.min(n,cap)/2,gaps[main],.8,0);add(main,Math.min(n,cap)/2,gaps[main],undefined,1)}else add(main,Math.min(n,cap),gaps[main]);
  if(w>=2){let r=B-mb;const oth=pool.filter(k=>k!==main&&k!=='colosse'&&k!=='lueur');const s=oth[R()*oth.length|0]||'limon',q=r*(w>5?.6:1);add(s,Math.min(q/FOES[s].w,cap*1.4),gaps[s]);
    if(w>5){const o2=oth.filter(k=>k!==s),u=o2[R()*o2.length|0]||'limon';add(u,Math.min((r-q)/FOES[u].w,24),gaps[u])}
    if(ease('lueur')&&R()<.5){const g=G[R()*G.length|0];G.push({k:'lueur',n:1+(w>8?1:0),gap:2.5,at:g.at+1.2,p:g.p})}}
  for(const g of G)g.e=eli;
  return G;
}
const WAVESEEN=(w,m,k)=>{const s=WEEK[m]||(WEEK[m]={});return s[k]!==undefined&&s[k]<w?true:(s[k]=w,false)};
/* vie des créatures selon l'île et la vague */
const hpMul=(w,m)=>HPM[m]*(1+.055*w)*(w>=MAPS[m].nw?Math.pow(1.072,w-MAPS[m].nw+1):1);

/* ==================== 4. calcul de la bataille ==================== */
/* modificateurs du défi du jour */
const MODS={vite:['Vent arrière','La brume avance 15 % plus vite',{v:1.15}],riche:['Marée d’or','Moitié plus d’or au départ',{or0:1.5}],pauvre:['Disette','Créatures 15 % moins lucratives',{or:.85}],
  court:['Purée de pois','Portée des tours réduite de 10 %',{g:.9}],long:['Ciel clair','Portée des tours augmentée de 12 %',{g:1.12}],fort:['Brume épaisse','Créatures 15 % plus résistantes',{h:1.15}],magie:['Pleine lune','Pouvoirs deux fois plus rapides',{cd:.5}],frag:['Lampe fragile','Dix vies seulement',{vie:10}]};
function newBattle(o){ /* o : {m,diff,mode:'camp'|'fin'|'jour',seed,up,mods} */
  const isl=island(o.m),M=MAPS[o.m],up=o.up||{},D=DIFF[o.diff]||DIFF.normal,x={v:1,or0:1,or:1,g:1,h:1,cd:1,vie:20};for(const k of o.mods||[])Object.assign(x,MODS[k][2]);
  if(o.mode!=='camp')x.h*=.8;const W={o,m:o.m,isl,M,x,D,t:0,id:1,wave:0,nw:o.mode==='camp'?M.nw:1e9,timer:-1,q:[],en:[],tw:[],so:[],pr:[],zo:[],ev:[],kills:0,over:0,quiet:true,
    gold:Math.round(([230,260,280,300,320,340,360,380,400,420,440,460][o.m]+(up.or||0)*40)*x.or0),lives:x.vie+(up.vie||0)*3,cd:[0,0,0],slowT:0,seed:o.seed||o.m+1,lvT:o.mode==='camp'?M.tw||6:6,mx:o.mode==='camp'?M.mx||4:4,earned:0};
  W.max=W.lives;W.dm=1+(up.dmg||0)*.05;W.gm=(1+(up.rng||0)*.04)*x.g;W.cm=(1-(up.mag||0)*.1)*x.cd;W.hm=1+(up.gar||0)*.15;
  const P=isl.paths[0],h=at(P,Math.max(2,P.L-4.5),0);W.hero={hero:1,id:W.id++,x:h.x,z:h.z,hx:h.x,hz:h.z,hp:1,max:1,lv:1,xp:0,cd:0,wv:8,dead:0,a:0,f:0};heroStat(W);W.hero.hp=W.hero.max;
  return W;
}
function heroStat(W){const h=W.hero,r=h.max?h.hp/h.max:1;h.max=Math.round((230+55*h.lv)*W.hm);h.hp=Math.min(h.max,h.max*r);h.d=(13+5.5*h.lv)*W.dm;h.ar=.2}
const ev=(W,k,o)=>{if(W.ev.length<400)W.ev.push(Object.assign({k},o))};
const preview=(W,w)=>{const c={};for(const g of wave(w===undefined?W.wave:w,W.m,W.seed))c[g.k]=(c[g.k]||0)+g.n;return c};
const early=W=>W.timer>0&&W.wave>0?Math.ceil(W.timer*(1.6+W.m*.12)):0;
function callWave(W){
  if(W.over||W.wave>=W.nw)return 0;const b=early(W);if(b){W.gold+=b;W.earned+=b;for(let i=0;i<3;i++)W.cd[i]=Math.max(0,W.cd[i]-W.timer)}
  const mul=hpMul(W.wave,W.m)*W.D.h*W.x.h;for(const g of wave(W.wave,W.m,W.seed))for(let i=0;i<g.n;i++)W.q.push({t:W.t+g.at+i*g.gap,k:g.k,p:g.p,h:mul*(g.e>1?Math.min(g.e,4):1),e:g.e||1});
  W.q.sort((a,b)=>a.t-b.t);W.wave++;W.timer=-1;W.quiet=false;ev(W,'wave',{w:W.wave,b});return b;
}
function spawn(W,k,p,d,h,e){
  const F=FOES[k],o=(W.id*.618%1-.5)*(F.boss?.05:.5);
  const q={id:W.id++,k,F,p,d:d||0,o,hp:F.h*h,max:F.h*h,sh:(F.sh||0)*h,shm:(F.sh||0)*h,sht:0,sl:0,slT:0,fz:0,vul:0,vT:0,bl:0,cd:F.stun?F.stun[0]*.6:F.spawn?F.spawn[2]*.6:0,hl:1.5,x:0,z:0,dx:0,dz:1,a:0,hit:0,t:0,m:h,e:e||1,y:F.air?1.15:0,born:W.t};
  const P=at(W.isl.paths[p],q.d,o);q.x=P.x;q.z=P.z;q.dx=P.dx;q.dz=P.dz;W.en.push(q);ev(W,'spawn',{e:q});return q;
}
function kill(W,e){
  e.dead=1;W.kills++;const gr=(e.F.or*.48*W.D.or*W.x.or*(e.e>1?Math.min(e.e,4)*.8:1)*(W.wave>W.M.nw?.9:1))+(W.fr||0);const g=Math.floor(gr+1e-6);W.fr=gr-g;W.gold+=g;W.earned+=g;ev(W,'die',{e,g,x:e.x,z:e.z,y:e.y});
  const h=W.hero;if(h.lv<10){h.xp+=e.F.w||1500;const need=900*h.lv*h.lv+600;if(h.xp>=need){h.xp-=need;h.lv++;heroStat(W);h.hp=h.max;ev(W,'lvl',{x:h.x,z:h.z})}}
  if(e.F.split)for(let i=0;i<e.F.split;i++)spawn(W,'nuee',e.p,Math.max(0,e.d-.5+i*.22),e.m,1);
}
function hurt(W,e,d,t,o){
  if(e.dead)return 0;o=o||0;if(t==='p'&&e.F.ar&&!o.pierce)d*=1-e.F.ar;if(t==='m'&&e.F.mr)d*=1-e.F.mr;if(e.vT>0)d*=1+e.vul;
  e.sht=3.2;if(e.sh>0){const k=o.brk?4:1,a=Math.min(e.sh,d*k);e.sh-=a;d-=a/k;if(e.sh<=0)ev(W,'shb',{x:e.x,z:e.z,y:e.y});if(d<=0){e.hit=1;return 0}}
  e.hp-=d;e.hit=1;if(e.hp<=0)kill(W,e);return d;
}
const slow=(e,s,t)=>{if(e.F.boss)s*=.55;if(s>=e.sl||e.slT<=0)e.sl=s;e.slT=Math.max(e.slT,t)};
const freeze=(e,t)=>{e.fz=Math.max(e.fz,e.F.boss?t*.3:t)};
const inR=(e,x,z,r)=>{const a=e.x-x,b=e.z-z;return a*a+b*b<=(r+e.F.r*.5)*(r+e.F.r*.5)};
const rangeOf=(W,t)=>statOf(t).g*W.gm*(t.hi?1.18:1);
function pick(W,t,s,n,not){
  const r=rangeOf(W,t),L=[];for(const e of W.en)if(!e.dead&&e.d>.3&&(s.air||!e.F.air)&&(!not||e.id!==not)&&inR(e,t.x,t.z,r))L.push(e);if(!L.length)return L;
  const P=W.isl.paths,pr=t.pri||s.pri||'avant',f=pr==='fort'?e=>-(e.hp+e.sh):pr==='faible'?e=>e.hp+e.sh:pr==='pres'?e=>hyp(e.x-t.x,e.z-t.z):e=>P[e.p].L-e.d;
  if(n===1){let b=L[0],v=f(b);for(const e of L){const q=f(e);if(q<v){v=q;b=e}}return[b]}return L.sort((a,b)=>f(a)-f(b)).slice(0,n);
}
/* ---------- construire ---------- */
const costOf=(W,k,lv)=>lv<3?TOWERS[k].lv[lv].c:TOWERS[k].ab[lv-3].c;
const free=(W,x,y)=>canBuild(W.isl,x,y)&&!W.tw.some(t=>t.i===x&&t.j===y);
function build(W,k,i,j){
  const c=costOf(W,k,0);if(W.gold<c||!free(W,i,j)||TK.indexOf(k)>=6)return null;W.gold-=c;
  const t={id:W.id++,k,lv:0,i,j,x:i+.5,z:j+.5,hi:W.isl.c[W.isl.I(i,j)]===3?1:0,cd:.2,inv:c,a:PI,tg:0,bf:1,st:0,rc:0,kills:0,b:W.t,ramp:0,fzc:2};W.tw.push(t);if(k==='garde')muster(W,t,1);buffs(W);ev(W,'build',{t});return t;
}
/* le niveau suivant : 1, 2, puis 3 (première spécialisation) ou 4 (seconde) */
const nexts=(W,t)=>t.lv<2?(t.lv+1<W.mx?[t.lv+1]:[]):t.lv===2?(W.mx>3?[3,4]:[]):[];
function upgrade(W,t,lv){const c=costOf(W,t.k,lv);if(W.gold<c||!nexts(W,t).includes(lv))return false;W.gold-=c;t.inv+=c;t.lv=lv;t.b=W.t;t.ramp=0;if(t.k==='garde')muster(W,t,0);buffs(W);ev(W,'up',{t});return true}
const refund=(W,t)=>Math.round(t.inv*(W.quiet&&W.wave===0||t.lv===0&&W.t-t.b<5?1:.7)); /* tout est rendu avant la première vague, ou dans les cinq secondes */
function sell(W,t){const g=refund(W,t);W.gold+=g;W.tw=W.tw.filter(q=>q!==t);W.so=W.so.filter(s=>s.t!==t.id);buffs(W);ev(W,'sell',{t,g})}
function buffs(W){for(const t of W.tw)t.bf=1;for(const d of W.tw)if(statOf(d).dyn)for(const t of W.tw)if(t!==d&&hyp(t.x-d.x,t.z-d.z)<2.3)t.bf=Math.min(1.6,t.bf+.3)}
/* gardes : point de ralliement sur le chemin */
function nearPath(W,x,z,r){let b=null,v=r||1e9;W.isl.paths.forEach((P,p)=>{for(let i=8;i<P.n-10;i+=2){const d=hyp(P.x[i]-x,P.z[i]-z);if(d<v){v=d;b={p,d:i*PS,x:P.x[i],z:P.z[i]}}}});return b}
function rally(W,t,x,z){const r=rangeOf(W,t),q=nearPath(W,x,z);if(!q||hyp(q.x-t.x,q.z-t.z)>r+.25)return false;t.rx=q.x;t.rz=q.z;place(W,t);ev(W,'rally',{x:q.x,z:q.z});return true}
function place(W,t){const L=W.so.filter(s=>s.t===t.id);L.forEach((s,i)=>{const a=i/Math.max(1,L.length)*TAU+.6;s.hx=t.rx+Math.cos(a)*.27;s.hz=t.rz+Math.sin(a)*.27})}
function muster(W,t,first){
  const s=statOf(t);if(first){const q=nearPath(W,t.x,t.z);t.rx=q?q.x:t.x;t.rz=q?q.z:t.z}
  const L=W.so.filter(q=>q.t===t.id);while(L.length<s.q){const q={id:W.id++,t:t.id,x:t.x,z:t.z,hx:t.x,hz:t.z,hp:1,max:1,cd:0,dead:0,a:0,f:0};W.so.push(q);L.push(q)}
  for(const q of L){const r=q.hp/q.max;q.max=s.hp*W.hm;q.hp=q.max*(first?1:Math.max(r,.6));q.d=s.d;q.ar=s.ar||0;q.dodge=s.dodge||0;q.heal=s.heal||.03;q.lv=t.lv;if(q.dead>0){q.dead=0;q.x=t.x;q.z=t.z;q.hp=q.max}}place(W,t);
}
/* ---------- pouvoirs et héroïne ---------- */
function power(W,i,x,z){
  if(W.cd[i]>0||W.over)return false;const s=W.D.h*W.x.h*hpMul(Math.max(0,W.wave-1),W.m);
  if(i===0){W.zo.push({k:'rai',x,z,r:1.25,t:3,d:95*s,a:0});ev(W,'rai',{x,z})}
  else if(i===1){const q=nearPath(W,x,z,1.1);if(!q)return false;for(let n=0;n<2;n++)W.so.push({id:W.id++,t:0,mil:20,x:q.x+(n-.5)*.4,z:q.z,hx:q.x+(n-.5)*.42,hz:q.z+(n-.5)*.15,hp:75*s*W.hm,max:75*s*W.hm,d:7*s,ar:.1,dodge:0,heal:.03,cd:0,dead:0,a:0,f:0,lv:0});ev(W,'mil',{x:q.x,z:q.z})}
  else{W.slowT=6;ev(W,'tps',{})}
  W.cd[i]=POW[i].cd*W.cm;return true;
}
function heroGo(W,x,z){const h=W.hero;if(h.dead>0)return false;h.hx=clamp(x,.1,GW-.1);h.hz=clamp(z,.1,GH-.1);h.f=0;h.go=1;ev(W,'go',{x:h.hx,z:h.hz});return true}

/* ---------- un pas de calcul ---------- */
function step(W){
  if(W.over)return;const dt=DT;W.t+=dt;for(let i=0;i<3;i++)if(W.cd[i]>0){W.cd[i]-=dt;if(W.cd[i]<=0){W.cd[i]=0;ev(W,'pow',{i})}}if(W.slowT>0)W.slowT-=dt;
  while(W.q.length&&W.q[0].t<=W.t){const s=W.q.shift();spawn(W,s.k,s.p,0,s.h,s.e)}
  /* compte à rebours de la vague suivante */
  if(W.wave>0&&W.wave<W.nw&&!W.q.length){if(W.timer<0)W.timer=22;W.timer-=dt;if(!W.en.length)W.timer=Math.min(W.timer,8);if(W.timer<=0){W.timer=0;callWave(W)}}
  if(!W.quiet&&!W.q.length&&!W.en.length){W.quiet=true;const b=Math.round((16+3*W.wave)*W.x.or);W.gold+=b;W.earned+=b;ev(W,'clear',{w:W.wave,b});if(W.wave>=W.nw){W.over=1;ev(W,'win',{});return}}
  foes(W,dt);towers(W,dt);shots(W,dt);zones(W,dt);troops(W,dt);
  if(W.en.some(e=>e.dead))W.en=W.en.filter(e=>!e.dead);
}
function foes(W,dt){
  for(const e of W.en){
    if(e.dead)continue;e.t+=dt;if(e.hit>0)e.hit=Math.max(0,e.hit-dt*7);if(e.slT>0){e.slT-=dt;if(e.slT<=0)e.sl=0}if(e.vT>0)e.vT-=dt;if(e.sht>0)e.sht-=dt;else if(e.shm&&e.sh<e.shm)e.sh=Math.min(e.shm,e.sh+e.shm*.22*dt);
    if(e.fz>0){e.fz-=dt;continue}
    const F=e.F;
    if(F.heal){e.hl-=dt;if(e.hl<=0){e.hl=2.2;let n=0;for(const q of W.en)if(!q.dead&&q!==e&&q.hp<q.max&&hyp(q.x-e.x,q.z-e.z)<1.7){q.hp=Math.min(q.max,q.hp+q.max*(q.F.boss?.015:.13));n++}if(n)ev(W,'heal',{x:e.x,z:e.z})}}
    if(F.spawn||F.stun){e.cd-=dt;if(e.cd<=0&&e.d>1){if(F.stun&&(!F.spawn||(e.alt=!e.alt))){e.cd=F.stun[0]*(F.spawn?.55:1);for(const t of W.tw)if(hyp(t.x-e.x,t.z-e.z)<F.stun[1])t.st=Math.max(t.st,F.stun[2]);ev(W,'roar',{x:e.x,z:e.z,r:F.stun[1]})}else{e.cd=F.spawn[2];for(let i=0;i<F.spawn[1];i++)spawn(W,F.spawn[0],e.p,Math.max(.2,e.d-.7+i*.3),e.m*.8,1);ev(W,'call',{x:e.x,z:e.z})}}}
    let v=F.v*W.x.v*(1-e.sl);if(W.slowT>0)v*=F.boss?.6:.35;if(e.bl>0){e.bl-=dt;v=0}
    e.d+=v*dt;e.a+=v*dt;const P=W.isl.paths[e.p];
    if(e.d>=P.L-.35){e.dead=1;W.lives=Math.max(0,W.lives-F.l);ev(W,'leak',{x:e.x,z:e.z,l:F.l});if(W.lives<=0){W.over=-1;ev(W,'lose',{});return}continue}
    const q=at(P,e.d,e.o);e.x=q.x;e.z=q.z;e.dx+=(q.dx-e.dx)*Math.min(1,dt*9);e.dz+=(q.dz-e.dz)*Math.min(1,dt*9);
  }
}
const lead=(W,e,t)=>{if(e.fz>0||e.bl>0)return e;const v=e.F.v*W.x.v*(1-e.sl)*(W.slowT>0?.35:1),q=at(W.isl.paths[e.p],e.d+v*t,e.o);return q};
function towers(W,dt){
  for(const t of W.tw){
    if(t.rc>0)t.rc=Math.max(0,t.rc-dt*5);if(t.st>0){t.st-=dt;t.bm=0;continue}const s=statOf(t);if(t.k==='garde')continue;
    const f=(s.r||1)*t.bf;t.cd-=dt*f;
    if(s.beam){const g=pick(W,t,s,1)[0];if(!g){t.ramp=0;t.bm=0;t.tg=0;continue}let e=g;if(t.bm){const c=W.en.find(q=>q.id===t.bm&&!q.dead);if(c&&inR(c,t.x,t.z,rangeOf(W,t)))e=c}if(t.bm!==e.id){t.bm=e.id;t.ramp=0}t.ramp=Math.min(1,t.ramp+dt/3.2);t.tg=e.id;t.a=Math.atan2(e.x-t.x,e.z-t.z);hurt(W,e,s.d*W.dm*t.bf*(1+3*t.ramp)*dt,'m');e.hit=Math.min(e.hit,.25);continue}
    if(t.k==='givre'){if(s.fz){t.fzc-=dt*t.bf}if(t.cd<=0){const r=rangeOf(W,t);let n=0;for(const e of W.en)if(!e.dead&&e.d>.2&&inR(e,t.x,t.z,r))n++;if(!n){t.cd=.12;continue}t.cd=1;t.rc=1;const z=s.fz&&t.fzc<=0;if(z)t.fzc=4;
      for(const e of W.en)if(!e.dead&&inR(e,t.x,t.z,r)){slow(e,s.sl,1.9);if(s.vul){e.vul=s.vul;e.vT=1.9}if(z)freeze(e,s.fz);hurt(W,e,s.d*W.dm,'m',s)}ev(W,'nova',{x:t.x,z:t.z,r,z:0,zz:t.z,fz:z,hi:t.hi})}continue}
    if(t.cd>0){const g=t.tg&&W.en.find(q=>q.id===t.tg&&!q.dead);if(g)t.a=turn(t.a,Math.atan2(g.x-t.x,g.z-t.z),dt*9);continue}
    const L=pick(W,t,s,s.n2||1);if(!L.length){t.cd=Math.max(t.cd,-.0001);t.cd=.04;t.tg=0;continue}
    const e=L[0];t.tg=e.id;t.a=turn(t.a,Math.atan2(e.x-t.x,e.z-t.z),2.2);t.cd=1;t.rc=1;const y=(t.hi?.45:0);
    if(t.k==='foudre'){ /* chaîne */
      const ids=new Set([e.id]),pts=[[t.x,1.35+y,t.z],[e.x,e.y+.25,e.z]];let c=e,d=s.d*W.dm;hurt(W,e,d,'m',s);for(let i=1;i<s.ch;i++){let b=null,v=1.75;for(const q of W.en)if(!q.dead&&!ids.has(q.id)){const l=hyp(q.x-c.x,q.z-c.z);if(l<v){v=l;b=q}}if(!b)break;if(s.ch<10)d*=.85;ids.add(b.id);pts.push([b.x,b.y+.25,b.z]);hurt(W,b,d,'m',s);c=b}
      ev(W,'zap',{pts});continue}
    if(t.k==='mortier'){const T=.75+hyp(e.x-t.x,e.z-t.z)*.09,q=lead(W,e,T);W.pr.push({k:'obus',x0:t.x,z0:t.z,y0:.95+y,x1:q.x,z1:q.z,t:0,T,s,d:s.d*W.dm,x:t.x,z:t.z,y:1});ev(W,'boom0',{t});continue}
    for(const q of L)W.pr.push({k:t.k==='prisme'?'orbe':s.pierce?'trait':'fleche',x:t.x,z:t.z,y:1.05+y,id:q.id,tx:q.x,tz:q.z,ty:q.y+.22,s,d:s.d*W.dm,v:t.k==='prisme'?7:s.pierce?20:12,t:0});
    ev(W,t.k==='prisme'?'orb0':s.pierce?'snipe':'bow',{t});
  }
}
const turn=(a,b,m)=>{let d=((b-a)%TAU+TAU*1.5)%TAU-PI;return a+clamp(d,-m,m)};
function shots(W,dt){
  for(const p of W.pr){
    p.t+=dt;
    if(p.k==='obus'){const u=Math.min(1,p.t/p.T);p.x=lerp(p.x0,p.x1,u);p.z=lerp(p.z0,p.z1,u);p.y=p.y0*(1-u)+4*u*(1-u)*1.5;if(u>=1){p.off=1;const s=p.s;for(const e of W.en)if(!e.dead&&!e.F.air&&inR(e,p.x,p.z,s.s)){const l=hyp(e.x-p.x,e.z-p.z)/s.s;hurt(W,e,p.d*(1-.35*clamp(l,0,1)),'p',s);if(s.stun)freeze(e,s.stun)}if(s.fire)W.zo.push({k:'feu',x:p.x,z:p.z,r:1.05,t:3.6,d:s.fire*W.dm,a:0});ev(W,'boom',{x:p.x,z:p.z,r:s.s})}continue}
    const e=W.en.find(q=>q.id===p.id&&!q.dead);if(e){p.tx=e.x;p.tz=e.z;p.ty=e.y+.22}
    const dx=p.tx-p.x,dy=p.ty-p.y,dz=p.tz-p.z,l=hyp(dx,dy,dz),m=p.v*dt;p.dx=dx/(l||1);p.dy=dy/(l||1);p.dz=dz/(l||1);
    if(l<=m+.05||p.t>3){p.off=1;if(e)hurt(W,e,p.d,p.s.t,p.s);ev(W,'hit',{x:p.tx,y:p.ty,z:p.tz,o:p.k})}else{p.x+=p.dx*m;p.y+=p.dy*m;p.z+=p.dz*m}
  }
  if(W.pr.length)W.pr=W.pr.filter(p=>!p.off);
}
function zones(W,dt){for(const z of W.zo){z.t-=dt;z.a-=dt;if(z.a<=0){z.a=.25;for(const e of W.en)if(!e.dead&&(z.k==='rai'||!e.F.air)&&inR(e,z.x,z.z,z.r)){hurt(W,e,z.d*.25,z.k==='rai'?'v':'m');if(z.k==='rai')slow(e,.35,.5)}}}if(W.zo.length)W.zo=W.zo.filter(z=>z.t>0)}
function troops(W,dt){
  const h=W.hero,all=W.so.concat(h),taken=new Map();
  for(const s of all)if(s.dead<=0&&s.f)taken.set(s.f,(taken.get(s.f)||0)+1);
  for(const s of all){
    if(s.hit>0)s.hit-=dt*6;if(s.sw>0)s.sw-=dt*3.2;
    if(s.dead>0){s.dead-=dt;if(s.dead<=0){if(s.hero){const P=W.isl.paths[0],q=at(P,P.L-1,0);s.x=q.x;s.z=q.z;s.hx=q.x;s.hz=q.z}else{const t=W.tw.find(q=>q.id===s.t);if(t){s.x=t.x;s.z=t.z}}s.hp=s.max;s.f=0;ev(W,'rise',{x:s.x,z:s.z,hero:s.hero})}continue}
    if(s.mil){s.mil-=dt;if(s.mil<=0){s.off=1;continue}}
    const reach=s.hero?1.5:1.15;let e=s.f&&W.en.find(q=>q.id===s.f&&!q.dead);
    if(e&&(hyp(e.x-s.hx,e.z-s.hz)>reach+.5)){e=null}if(!e&&s.f){s.f=0}
    if(s.go){if(hyp(s.hx-s.x,s.hz-s.z)<.08)s.go=0;else e=null}
    if(!e&&!s.go){let b=null,v=1e9;for(const q of W.en){if(q.dead||q.F.air||q.F.ghost||q.d<.5)continue;const l=hyp(q.x-s.hx,q.z-s.hz);if(l>reach)continue;const c=l+(taken.get(q.id)||0)*3+(q.F.boss?6:0);if(c<v){v=c;b=q}}if(b){e=b;s.f=b.id;taken.set(b.id,(taken.get(b.id)||0)+1)}}
    let tx=s.hx,tz=s.hz;
    if(e){const a=s.id*2.4,k=e.F.r+.2,l=hyp(e.x-s.x,e.z-s.z);tx=e.x+e.dx*.1+Math.cos(a)*.08;tz=e.z+e.dz*.1+Math.sin(a)*.08;if(l<k+.12){tx=s.x;tz=s.z;s.a=turn(s.a,Math.atan2(e.x-s.x,e.z-s.z),dt*12);if(!e.F.boss)e.bl=.12;s.cd-=dt;if(s.cd<=0){s.cd=s.hero?.75:.9;s.sw=1;hurt(W,e,s.d*s.cd*(s.hero?1.15:1),'p');ev(W,'clash',{x:(e.x+s.x)/2,z:(e.z+s.z)/2})}
        if(e.fz<=0&&e.F.a){const q=taken.get(e.id)||1;if(!(s.dodge&&(s.id+Math.floor(W.t*2))%2===0)){s.hp-=e.F.a*Math.sqrt(e.m)*(1-(s.ar||0))*dt/q*(1+.25*(q-1));s.hit=Math.max(s.hit||0,.3)}}
        if(e.F.boss){s.hp-=70*dt*(1-(s.ar||0))}
        if(s.hp<=0){s.dead=s.hero?16:9;s.f=0;if(s.mil)s.off=1;ev(W,'fall',{x:s.x,z:s.z,hero:s.hero});continue}}}
    else if(s.hp<s.max)s.hp=Math.min(s.max,s.hp+s.max*(s.hero?.07:s.heal)*dt*1.6);
    const dx=tx-s.x,dz=tz-s.z,l=hyp(dx,dz),v=(s.hero?2.3:1.5)*dt;s.mv=l>.04;if(l>.04){const m=Math.min(l,v);s.x+=dx/l*m;s.z+=dz/l*m;s.a=turn(s.a,Math.atan2(dx,dz),dt*12);s.wk=(s.wk||0)+m}
    if(s.hero){s.wv-=dt;if(s.wv<=0&&!s.go){let n=0;for(const q of W.en)if(!q.dead&&!q.F.air&&q.d>.5&&hyp(q.x-s.x,q.z-s.z)<1.5)n++;if(n>1||(n&&e)){s.wv=11;for(const q of W.en)if(!q.dead&&hyp(q.x-s.x,q.z-s.z)<1.6){hurt(W,q,s.d*3.2,'m');freeze(q,.5)}ev(W,'wave0',{x:s.x,z:s.z})}}}
  }
  if(W.so.some(s=>s.off))W.so=W.so.filter(s=>!s.off);
}
/* ---------- sauvegarde, au calme seulement ---------- */
const snap=W=>({o:W.o,w:W.wave,g:W.gold,l:W.lives,k:W.kills,cd:W.cd.map(c=>Math.round(c)),h:[W.hero.lv,W.hero.xp,W.hero.hx,W.hero.hz],tw:W.tw.map(t=>[t.k,t.lv,t.i,t.j,t.inv,t.pri||'',t.rx||0,t.rz||0])});
function unsnap(s){
  const W=newBattle(s.o);W.wave=s.w;W.lives=s.l;W.kills=s.k;W.cd=s.cd.slice();const h=W.hero;h.lv=s.h[0];h.xp=s.h[1];h.x=h.hx=s.h[2];h.z=h.hz=s.h[3];heroStat(W);h.hp=h.max;
  W.gold=1e9;for(const [k,lv,i,j,inv,pri,rx,rz] of s.tw){const t=build(W,k,i,j);if(!t)continue;t.lv=lv;t.inv=inv;t.pri=pri||'';if(k==='garde'){muster(W,t,0);if(rx){t.rx=rx;t.rz=rz;place(W,t)}for(const q of W.so)if(q.t===t.id){q.x=q.hx;q.z=q.hz;q.hp=q.max}}}
  buffs(W);W.gold=s.g;W.ev.length=0;if(s.w>0)W.timer=-1;return W;
}
const starsOf=W=>W.lives>=W.max*.85?3:W.lives>=W.max*.5?2:1;

/* ==================== 5. géométrie et modèles ==================== */
const hex=h=>{const n=parseInt(h.slice(1),16),f=v=>Math.pow(v/255,2.2);return[f(n>>16),f(n>>8&255),f(n&255)]};
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],mulc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
/* constructeur de maillages : 12 nombres par sommet (place, normale, couleur, éclat, mouvement, phase) */
class Mesh{
  constructor(seed){this.v=[];this.S=[];this.M=[1,0,0,0,0,1,0,0,0,0,1,0];this.R=rng(seed||9);this.e=0;this.an=0;this.ph=0;this.j=.06}
  push(x,y,z,ry,s,rx,rz){ /* déplacement, puis rotations Y, X, Z, puis échelle */
    this.S.push(this.M);const M=this.M,c=Math.cos(ry||0),n=Math.sin(ry||0),cx=Math.cos(rx||0),sx=Math.sin(rx||0),cz=Math.cos(rz||0),sz=Math.sin(rz||0);const k=s===undefined?[1,1,1]:Array.isArray(s)?s:[s,s,s];
    const A=[c*cz+n*sx*sz,-c*sz+n*sx*cz,n*cx,cx*sz,cx*cz,-sx,-n*cz+c*sx*sz,n*sz+c*sx*cz,c*cx];for(let i=0;i<3;i++)for(let q=0;q<3;q++)A[i*3+q]*=k[q];
    const o=[];for(let r=0;r<3;r++){for(let q=0;q<3;q++)o.push(M[r*4]*A[q]+M[r*4+1]*A[3+q]+M[r*4+2]*A[6+q]);o.push(M[r*4]*x+M[r*4+1]*y+M[r*4+2]*z+M[r*4+3])}this.M=o;return this;
  }
  pop(){this.M=this.S.pop();return this}
  pt(p){const M=this.M;return[M[0]*p[0]+M[1]*p[1]+M[2]*p[2]+M[3],M[4]*p[0]+M[5]*p[1]+M[6]*p[2]+M[7],M[8]*p[0]+M[9]*p[1]+M[10]*p[2]+M[11]]}
  put(p,n,c){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],this.e,this.an,this.ph)}
  tri(a,b,c,col,ca,cb,cc){ /* facette, normale calculée */
    a=this.pt(a);b=this.pt(b);c=this.pt(c);const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=hyp(...n);if(l<1e-9)return;n=n.map(q=>q/l);
    this.put(a,n,ca||col);this.put(b,n,cb||col);this.put(c,n,cc||col);
  }
  quad(a,b,c,d,col,lo,hi){const k=1+(this.R()-.5)*this.j*2,q=mulc(col,k);if(lo!==undefined){const A=mulc(q,lo),B=mulc(q,hi);this.tri(a,b,c,q,A,A,B);this.tri(a,c,d,q,A,B,B)}else{this.tri(a,b,c,q);this.tri(a,c,d,q)}}
  box(x,y,z,sx,sy,sz,col,t){ /* posée en y, t : rétrécissement du haut */
    t=t===undefined?1:t;const a=sx/2,b=sz/2,c=a*t,d=b*t,Y=y+sy,P=[[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b],[x-c,Y,z-d],[x+c,Y,z-d],[x+c,Y,z+d],[x-c,Y,z+d]],f=(i,j,k,l,lo,hi)=>this.quad(P[i],P[j],P[k],P[l],col,lo,hi);
    f(3,2,6,7,.74,1);f(1,0,4,5,.74,1);f(2,1,5,6,.74,1);f(0,3,7,4,.74,1);f(7,6,5,4,1.06,1.06);f(0,1,2,3,.6,.6);return this;
  }
  /* révolution : profil [[rayon,hauteur,couleur?],…] du bas vers le haut ; lisse ou à facettes */
  turn(x,y,z,prof,n,col,smooth,tw){
    const P=(i,k)=>{const a=(i+(tw||0))/n*TAU;return[x+Math.cos(a)*prof[k][0],y+prof[k][1],z-Math.sin(a)*prof[k][0]]};
    for(let k=0;k<prof.length-1;k++){const c=prof[k][2]||col,r0=prof[k][0],r1=prof[k+1][0],h=prof[k+1][1]-prof[k][1],up=h>0;
      for(let i=0;i<n;i++){const a=P(i,k),b=P(i+1,k),d=P(i+1,k+1),e=P(i,k+1);
        if(smooth){const l=hyp(h,r1-r0)||1,ny=(r0-r1)/l,nr=h/l,N=q=>{const an=(q+(tw||0))/n*TAU;return this.nrm([Math.cos(an)*nr,ny,-Math.sin(an)*nr])},na=N(i),nb=N(i+1);const c2=prof[k+1][2]&&0||c;if(r0>1e-5){this.put(this.pt(a),na,c);this.put(this.pt(b),nb,c);this.put(this.pt(d),nb,c2)}if(r1>1e-5){this.put(this.pt(a),na,c);this.put(this.pt(d),nb,c2);this.put(this.pt(e),na,c2)}}
        else{const k2=1+(this.R()-.5)*this.j*2,q=mulc(c,k2);if(r0>1e-5)this.tri(a,b,d,q,up?mulc(q,.88):q,up?mulc(q,.88):q);if(r1>1e-5)this.tri(a,d,e,q,up?mulc(q,.88):q)}}}
    return this;
  }
  nrm(n){const M=this.M,o=[M[0]*n[0]+M[1]*n[1]+M[2]*n[2],M[4]*n[0]+M[5]*n[1]+M[6]*n[2],M[8]*n[0]+M[9]*n[1]+M[10]*n[2]],l=hyp(...o)||1;return[o[0]/l,o[1]/l,o[2]/l]}
  cyl(x,y,z,r0,r1,h,n,col,smooth){return this.turn(x,y,z,[[0,0],[r0,0],[r1,h],[0,h]].map(p=>p),n,col,smooth===true?false:false).fixCyl(smooth)}
  fixCyl(){return this}
  cone(x,y,z,r,h,n,col){return this.turn(x,y,z,[[0,0],[r,0],[0,h]],n,col)}
  ball(x,y,z,r,col,o){ /* centre ; o : {sy,n,k,flat,lo} dégradé du bas vers le haut */
    o=o||{};const n=o.n||10,K=o.k||Math.max(4,n*.6|0),sy=o.sy||1,lo=o.lo||.72,Q=(i,k)=>{const a=i/n*TAU,b=-PI/2+k/K*PI,cb=Math.cos(b);return[Math.cos(a)*cb,Math.sin(b),-Math.sin(a)*cb]};
    for(let k=0;k<K;k++)for(let i=0;i<n;i++){const q=[Q(i,k),Q(i+1,k),Q(i+1,k+1),Q(i,k+1)],w=p=>[x+p[0]*r,y+p[1]*r*sy,z+p[2]*r],c=p=>mulc(col,lo+(1.04-lo)*(p[1]*.5+.5));
      if(o.flat){const g=mulc(c([0,(q[0][1]+q[2][1])/2,0]),1+(this.R()-.5)*.1);if(k>0)this.tri(w(q[0]),w(q[1]),w(q[2]),g);if(k<K-1)this.tri(w(q[0]),w(q[2]),w(q[3]),g)}
      else{const N=p=>this.nrm([p[0],p[1]/sy,p[2]]),s=(a)=>this.put(this.pt(w(a)),N(a),c(a));if(k>0){s(q[0]);s(q[1]);s(q[2])}if(k<K-1){s(q[0]);s(q[2]);s(q[3])}}}
    return this;
  }
  gem(x,y,z,r,h,n,col,lo){return this.turn(x,y,z,[[0,0],[r,h*(lo||.45)],[0,h]],n,col)}
  glow(e,f){const o=this.e;this.e=e;f(this);this.e=o;return this}
  move(a,p,f){const A=this.an,P=this.ph;this.an=a;this.ph=p;f(this);this.an=A;this.ph=P;return this}
  done(){return new Float32Array(this.v)}
}
const C={};for(const [k,v] of Object.entries({stone:'#b8b2a4',stoneD:'#8b8578',stoneL:'#d6d1c4',wood:'#9a653a',woodD:'#6c4427',woodL:'#c08a54',iron:'#5d6470',steel:'#a9b4c2',gold:'#f0b93a',brass:'#c98a34',red:'#d6453a',blue:'#3f74d8',navy:'#28407c',ice:'#9fe4fa',iceD:'#4fb2e0',vio:'#a764ea',vioD:'#5e37a0',yel:'#ffd447',cop:'#c9703c',white:'#f3efe6',skin:'#efc19a',hair:'#b5472a',teal:'#2fa79b',dark:'#2b2450',darkL:'#4a3d86',darkD:'#1c1738',shell:'#6f6a78',shellL:'#a39bb0',gr:'#58c26e',pink:'#e36ab0',ora:'#ff8a33',bone:'#ece2c8',black:'#1b1a20',cream:'#f6e7c4'}))C[k]=hex(v);

/* ---------- tours : base fixe et tête qui pivote ; niv 0 à 4 ---------- */
function towerMesh(k,lv){
  const b=new Mesh(31+lv),h=new Mesh(77+lv),sp=lv>2,H=[.42,.52,.62,.7,.7][lv],trim=lv>1?C.gold:lv>0?C.steel:C.woodD;
  const plinth=(r,c)=>{b.turn(0,0,0,[[r+.07,0],[r+.07,.07],[r,.1],[r,.14]],8,C.stoneD,false,.5)};
  const studs=(r,y,n,c,s)=>{for(let i=0;i<n;i++){const a=i/n*TAU;b.push(Math.cos(a)*r,y,Math.sin(a)*r,-a);b.box(0,0,0,s||.09,s||.1,s||.1,c);b.pop()}};
  const flag=(x,y,z,c)=>{b.cyl(x,y,z,.012,.012,.34,5,C.woodD);b.move(.55,0,m=>{m.quad([x,y+.2,z],[x+.2,y+.22,z],[x+.2,y+.33,z],[x,y+.34,z],c);m.quad([x,y+.34,z],[x+.2,y+.33,z],[x+.2,y+.22,z],[x,y+.2,z],c)})};
  let hy=H+.12;
  if(k==='baliste'){
    plinth(.34);b.turn(0,.12,0,[[.33,0],[.27,H*.5],[.27,H-.06],[.35,H],[.35,H+.06],[0,H+.06]],8,C.stone,false,.5);studs(.32,H+.18,8,lv>1?C.stoneL:C.stone);
    b.box(0,.14,.27,.13,.2,.05,C.woodD);b.turn(0,.12+H*.5,0,[[.285,0],[.285,.05]],8,trim,false,.5);
    hy=H+.2;const bow=(x,y,s,c)=>{h.push(x,y,0,0,s);h.box(0,0,.04,.09,.07,.52,C.wood);h.box(0,.07,.02,.05,.03,.42,C.woodD);for(const q of [-1,1]){h.push(q*.03,.03,.24,q*.5);h.box(q*.14,0,0,.3,.05,.05,c,.8);h.pop();h.push(q*.142,.05,.03,q*-.5);h.box(0,0,0,.33,.014,.014,C.white);h.pop()}h.box(0,.09,.1,.024,.024,.5,C.woodL);h.glow(.15,m=>m.push(0,.102,.35,0,1,PI/2).cone(0,0,0,.035,.1,4,C.steel).pop());h.pop()};
    h.cyl(0,-.04,0,.1,.08,.1,8,C.iron);
    if(lv<2)bow(0,.06,1+lv*.12,lv?C.steel:C.woodL);else if(lv===2){bow(-.11,.06,.95,C.gold);bow(.11,.06,.95,C.gold)}
    else if(lv===3){bow(0,.1,1.5,C.gold);h.push(.0,.3,-.06,0,1,PI/2);h.cyl(0,-.12,0,.035,.045,.26,8,C.iron);h.glow(1,m=>m.cyl(0,.14,0,.036,.036,.01,8,C.yel));h.pop();flag(-.3,H+.2,-.1,C.red)}
    else{for(const x of [-.24,0,.24])bow(x,x?.06:.16,.86,C.red);h.box(0,.02,-.1,.62,.06,.1,C.gold);flag(.3,H+.2,-.1,C.red)}
  }else if(k==='mortier'){
    const r=.36+lv*.008;plinth(r);b.turn(0,.12,0,[[r,0],[r+.02,H*.35],[r-.03,H*.55],[r-.1,H*.55],[r-.1,H*.42],[0,H*.42]],10,C.stoneD,false);studs(r-.02,.12+H*.55,10,lv>1?C.stoneL:C.stone,.1);
    b.turn(0,.2,0,[[r+.025,0],[r+.03,.05]],10,trim);for(let i=0;i<3;i++)b.ball(.27-i*.1,.2,.38,.055,C.iron,{n:6});
    hy=.3+H*.42;const S=[.9,1,1.1,1.42,1.12][lv];h.push(0,0,0,0,S);for(const q of [-1,1])h.box(q*.15,-.04,0,.06,.2,.26,C.wood);h.push(0,.08,0,0,1,.72);h.turn(0,-.14,0,[[0,0],[.12,.02],[.15,.1],[.13,.24],[.13,.38],[.165,.4],[.165,.47],[.11,.47],[.11,.34],[0,.34]],10,C.iron);h.turn(0,-.14,0,[[.152,.14],[.15,.19]],10,lv>1?C.gold:C.brass);h.pop();h.pop();
    if(lv===4)h.glow(1,m=>{m.push(0,.08,0,0,S,.72);m.turn(0,0,0,[[.105,.3],[0,.42]],8,C.ora);m.pop()});if(lv===3)b.glow(0,m=>studs(r+.03,.2,8,C.gold,.07));if(lv===4)for(const q of [-1,1]){b.cyl(q*.37,.1,-.2,.05,.08,.3,6,C.iron);b.glow(1.2,m=>m.move(.25,1,n=>n.cone(q*.37,.4,-.2,.07,.2,5,C.ora)))}
  }else if(k==='garde'){
    plinth(.37);const w=.5+lv*.02;b.box(0,.1,0,w,H*.72,w*.86,C.stone,.94);b.box(0,.1,w*.43,.17,.26,.04,C.woodD);b.box(0,.1,w*.43+.012,.11,.22,.04,C.wood);
    const y=.1+H*.72,c=lv===4?C.vioD:lv===3?C.gold:C.blue,a=w*.58,d=w*.52,t=y+.26+lv*.03;b.box(0,y,0,w*1.06,.05,w*.94,lv>1?C.gold:C.wood);
    b.quad([-a,y+.05,d],[a,y+.05,d],[0,t,0],[0,t,0],c);b.quad([a,y+.05,d],[a,y+.05,-d],[0,t,0],[0,t,0],c);b.quad([a,y+.05,-d],[-a,y+.05,-d],[0,t,0],[0,t,0],c);b.quad([-a,y+.05,-d],[-a,y+.05,d],[0,t,0],[0,t,0],c);
    for(const q of lv>0?[-1,1]:[]){b.turn(q*.3,.1,.22,[[.1,0],[.09,H*.6],[.12,H*.64],[.12,H*.72],[0,H*.72]],8,C.stoneL);b.cone(q*.3,.1+H*.72,.22,.13,.2,8,c)}
    flag(0,t-.06,0,c);b.glow(.9,m=>{for(const q of [-1,1])m.box(q*.14,.1+H*.4,w*.42,.06,.09,.03,C.yel)});
    b.push(0,.1+H*.52,w*.45);b.cyl(0,0,0,.001,.001,.001,3,C.gold);b.box(0,0,0,.13,.13,.03,lv>1?C.gold:C.red,.8);b.pop();
  }else if(k==='givre'){
    plinth(.34);b.turn(0,.12,0,[[.3,0],[.2,H*.35],[.24,H*.6],[.34,H*.72],[.3,H*.76],[0,H*.66]],8,C.stoneL,false,.5);b.turn(0,.12,0,[[.345,H*.66],[.35,H*.74]],8,lv>1?C.gold:C.iceD,false,.5);
    hy=.12+H*.72;h.glow(.28,m=>{m.gem(0,0,0,.15+lv*.015,.52+lv*.06,6,C.ice,.35);const n=lv>2?6:3+lv;for(let i=0;i<n;i++){const a=i/n*TAU;m.push(Math.cos(a)*.16,-.02,Math.sin(a)*.16,0,1,Math.sin(a)*.5,-Math.cos(a)*.5);m.gem(0,0,0,.07,.28+(i%2)*.08,5,i%2?C.ice:C.iceD,.35);m.pop()}});
    if(lv===3)b.glow(.35,m=>{for(let i=0;i<8;i++){const a=i/8*TAU;m.push(Math.cos(a)*.4,.06,Math.sin(a)*.4,0,1,Math.sin(a)*.7,-Math.cos(a)*.7);m.gem(0,0,0,.045,.24,4,C.ice,.3);m.pop()}});
    if(lv===4)h.glow(.9,m=>{for(let i=0;i<4;i++){const a=i/4*TAU+.4;m.gem(Math.cos(a)*.33,.2,Math.sin(a)*.33,.045,.2,4,C.vio,.5)}});
  }else if(k==='prisme'){
    plinth(.33);b.turn(0,.12,0,[[.27,0],[.27,.08],[.17,.14],[.12,H*.9],[.18,H*1.02],[.18,H*1.08],[0,H*1.08]],6,C.white,false);b.turn(0,.2,0,[[.28,0],[.28,.04]],6,trim);
    for(let i=0;i<3;i++){const a=i/3*TAU+.5;b.push(Math.cos(a)*.17,.12+H*1.0,Math.sin(a)*.17,-a+PI/2,1,0,0);b.box(0,0,0,.05,.2,.05,lv>1?C.gold:C.vioD,.5);b.pop()}
    hy=.12+H*1.2;h.glow(.75,m=>{m.gem(0,0,0,.15+lv*.012,.42,4,C.vio,.5)});
    if(lv===3){h.glow(.8,m=>{m.push(0,.21,0,0,1,PI/2);m.turn(0,-.02,0,[[.26,0],[.3,0],[.3,.04],[.26,.04],[.26,0]],16,C.yel);for(let i=0;i<8;i++){const a=i/8*TAU;m.push(Math.cos(a)*.3,0,Math.sin(a)*.3,-a+PI/2,1,-PI/2);m.cone(0,0,0,.045,.13,4,C.yel);m.pop()}m.pop()})}
    if(lv===4)h.glow(.95,m=>{[C.red,C.gr,C.iceD,C.yel].forEach((c,i)=>{const a=i/4*TAU;m.gem(Math.cos(a)*.3,.08,Math.sin(a)*.3,.07,.24,4,c,.5)})});
  }else{
    plinth(.34);b.turn(0,.12,0,[[.29,0],[.25,.1],[.13,.14],[.1,H*1.05],[0,H*1.05]],8,C.iron);const n=3+Math.min(lv,2);for(let i=0;i<n;i++){const y=.24+i*(H*.82/n),r=.24-i*.028;b.turn(0,y,0,[[r-.08,0],[r,.01],[r+.01,.04],[r-.08,.055]],12,lv>1?C.gold:C.cop)}
    hy=.12+H*1.05;h.ball(0,.14,0,.13+lv*.008,C.steel,{n:12});h.glow(1,m=>m.turn(0,.12,0,[[.145+lv*.008,0],[.15+lv*.008,.02],[.145+lv*.008,.04]],14,C.yel));
    if(lv===3)for(let i=0;i<5;i++){const a=i/5*TAU;h.push(0,.14,0,a,1,-.9);h.cyl(0,.1,0,.02,.008,.28,5,C.gold);h.glow(1,m=>m.ball(0,.4,0,.035,C.yel,{n:6}));h.pop()}
    if(lv===4){h.turn(0,-.2,0,[[.3,0],[.36,0],[.36,.06],[.3,.06],[.3,0]],16,C.gold);for(let i=0;i<8;i++){const a=i/8*TAU;h.push(Math.cos(a)*.38,-.2,Math.sin(a)*.38,-a);h.box(0,0,0,.08,.06,.07,C.brass);h.pop()}for(let i=0;i<4;i++){h.push(0,-.19,0,i*PI/4);h.box(0,0,0,.64,.03,.04,C.brass);h.pop()}}
  }
  return{b:b.done(),h:h.v.length?h.done():null,hy,top:hy+.5};
}
/* ---------- créatures : avant vers +z, posées en y=0 ---------- */
function foeMesh(k){
  const m=new Mesh(k.charCodeAt(0)*7+k.length),eyes=(x,y,z,r,c,sl)=>m.glow(1.5,q=>{for(const s of [-1,1]){q.push(s*x,y,z,0,[1,.72,.6],0,s*(sl||.35));q.ball(0,0,0,r,c||C.yel,{n:7,lo:1});q.pop()}});
  const legs=(n,w,l,r,c,a)=>{for(let i=0;i<n;i++)for(const s of [-1,1]){const z=(i/(n-1||1)-.5)*l;m.move(-(a||.07),(i*2+(s>0?1:0))*PI*.5+i,q=>{q.push(s*w,0,z,0,1,0,s*.28);q.turn(0,0,0,[[0,0],[r*.7,.01],[r,.14],[0,.2]],5,c);q.pop()})}};
  const horn=(x,y,z,r,h,rx,rz,c)=>{m.push(x,y,z,0,1,rx||0,rz||0);m.cone(0,0,0,r,h,5,c||C.bone);m.pop()};
  const D=C.dark,L=C.darkL,K=C.darkD;
  if(k==='limon'||k==='b1'){
    m.turn(0,0,0,[[.25,0],[.27,.05],[.24,.16],[.17,.27],[.08,.34],[0,.36]],12,D,true);m.turn(0,0,0,[[.28,0],[.255,.06]],12,L,true);eyes(.085,.19,.19,.05);m.ball(.15,.1,.17,.04,L,{n:6});m.ball(-.17,.14,-.08,.05,L,{n:6});horn(0,.32,0,.05,.16,-.35,.2,C.gr);
    if(k==='b1'){for(let i=0;i<7;i++){const a=i/7*TAU;horn(Math.cos(a)*.13,.28,Math.sin(a)*.13,.035,.17,Math.sin(a)*.6,-Math.cos(a)*.6,C.gold)}m.glow(.9,q=>{for(let i=0;i<9;i++){const a=i*2.4;q.ball(Math.cos(a)*.22,.07+(i%3)*.055,Math.sin(a)*.2-.03,.03+(i%2)*.012,C.gr,{n:6})}});m.box(0,.09,.255,.16,.03,.02,C.black)}
  }else if(k==='vif'){
    m.push(0,.2,0,0,[.62,.62,1.25]);m.ball(0,0,0,.2,D,{n:10});m.pop();m.ball(0,.27,.2,.1,L,{n:8});eyes(.045,.29,.28,.032,C.ice,.5);for(const s of [-1,1])horn(s*.05,.34,.16,.028,.2,-.9,s*-.25,L);legs(2,.09,.24,.032,K,.09);m.move(.4,0,q=>{q.push(0,.24,-.22,0,1,-2.1);q.cone(0,0,0,.05,.26,5,C.iceD);q.pop()});
  }else if(k==='nuee'){
    m.ball(0,.14,0,.12,D,{n:8});eyes(.045,.16,.1,.028,C.ora);horn(0,.24,0,.03,.1,0,0,C.red);for(const s of [-1,1])m.move(-1.1,200,q=>{q.tri([s*.08,.18,0],[s*.28,.2,-.1],[s*.24,.2,.07],L);q.tri([s*.08,.18,0],[s*.24,.2,.07],[s*.28,.2,-.1],L)});
  }else if(k==='carapace'||k==='b3'){
    const big=k==='b3',c1=big?C.gold:C.shell,c2=big?C.brass:C.shellL;legs(3,.24,.36,.05,K);m.push(0,.1,0,0,[1,1,1.18]);m.turn(0,0,0,[[.3,0,K],[.32,.04,c1],[.3,.14,c1],[.22,.25,c2],[.1,.32,c2],[0,.34]],big?12:8,c1);m.pop();for(let i=0;i<3;i++)m.box(0,.33-i*.025-(i?.01:0),-.02-i*.12,.045,.07,.09,big?C.red:C.stoneL,.4);
    m.ball(0,.17,.36,.12,D,{n:8});eyes(.055,.2,.45,.032,C.ora);
    if(big){horn(0,.24,.42,.05,.34,.75,0,C.bone);for(const s of [-1,1])horn(s*.11,.12,.43,.03,.18,1.2,s*-.5,C.bone);m.glow(.8,q=>{for(const s of [-1,1])for(let i=0;i<3;i++)q.ball(s*.2,.28-i*.03,.1-i*.14,.03,C.red,{n:6})});m.box(0,.41,0,.02,.02,.5,C.red)}
  }else if(k==='phalene'||k==='b2'){
    const big=k==='b2';m.push(0,.2,0,0,[.6,.6,1.35]);m.ball(0,0,0,.17,D,{n:8});m.pop();m.ball(0,.23,.2,.09,L,{n:8});eyes(.05,.25,.27,.034,big?C.red:C.pink);for(const s of [-1,1])horn(s*.04,.3,.24,.012,.17,.7,s*-.4,C.bone);
    const c=big?hex('#7a2f8c'):hex('#7c4bb8'),c2=big?C.ora:C.pink;for(const s of [-1,1])m.move(-.75,200,q=>{const W=(a,b,d,cc)=>{q.tri(a,b,d,cc);q.tri(a,d,b,cc)};W([s*.06,.22,.1],[s*.5,.24,.2],[s*.46,.23,-.08],c);W([s*.06,.22,.1],[s*.46,.23,-.08],[s*.06,.22,-.08],c);W([s*.06,.22,-.06],[s*.38,.22,-.1],[s*.26,.21,-.34],mulc(c,.8));if(big){W([s*.06,.2,-.14],[s*.3,.2,-.3],[s*.16,.19,-.52],c2)}q.glow(.9,()=>{W([s*.3,.242,.1],[s*.42,.246,.13],[s*.37,.244,.01],c2);W([s*.22,.226,-.13],[s*.3,.226,-.14],[s*.25,.226,-.23],c2)})});if(big)for(let i=0;i<5;i++)horn(0,.27-i*.015,.1-i*.08,.03,.1,-.5,0,C.gold);
  }else if(k==='lueur'||k==='spectre'||k==='b5'){
    const sp=k!=='lueur',q5=k==='b5',c=sp?hex(q5?'#3b2a78':'#3a63a8'):hex('#2f6a5c'),c2=sp?hex(q5?'#8a5cf0':'#8fd6ff'):hex('#7fe0a8');m.move(.35,0,()=>m.turn(0,.06,0,[[.16,0,mulc(c,.7)],[.2,.06],[.15,.2],[.13,.3],[.16,.36],[0,.36]],9,c));m.glow(sp?.35:.1,()=>{for(let i=0;i<9;i++){const a=i/9*TAU;m.push(Math.cos(a)*.17,.1,Math.sin(a)*.17,-a+PI/2,1,PI);m.cone(0,0,0,.05,.14,3,mulc(c2,.7));m.pop()}});
    m.turn(0,.38,0,[[.13,0],[.15,.08],[.1,.18],[0,.27]],8,c);m.ball(0,.46,.05,.1,C.black,{n:8});eyes(.04,.47,.135,.028,sp?C.ice:C.gr);
    if(!sp){m.push(.2,.24,.12);m.cyl(0,0,0,.012,.012,.3,5,C.woodD);m.glow(1.4,()=>m.ball(0,.36,0,.065,C.gr,{n:8}));m.turn(0,.27,0,[[.05,0],[.07,.04]],6,C.gold);m.pop()}else for(const s of [-1,1]){m.glow(.3,()=>m.ball(s*.2,.28,.1,.045,c2,{n:6}))}
    if(q5){m.glow(.6,()=>{for(let i=0;i<7;i++){const a=i/7*TAU;horn(Math.cos(a)*.1,.56,Math.sin(a)*.1,.022,.17,Math.sin(a)*.35,-Math.cos(a)*.35,C.ice)}m.gem(0,.6,.1,.03,.09,4,C.pink)});for(const s of [-1,1]){m.push(s*.14,.38,-.06,0,1,0,s*-.7);m.cone(0,0,0,.05,.3,4,C.vio);m.pop()}}
  }else if(k==='couveuse'){
    legs(3,.24,.36,.05,K);m.push(0,.28,-.06,0,[1,.9,1.15]);m.ball(0,0,0,.28,D,{n:10});m.pop();m.glow(.85,q=>{for(let i=0;i<8;i++){const a=i*2.4,r=.1+.07*(i%3);q.ball(Math.cos(a)*r,.46-(r*r)*2.3,-.08+Math.sin(a)*r*1.2,.065,i%2?C.ora:C.red,{n:7})}});m.ball(0,.22,.32,.12,L,{n:8});eyes(.055,.26,.41,.034,C.ora);for(const s of [-1,1])horn(s*.06,.14,.42,.025,.1,2.2,0,C.bone);
  }else if(k==='egide'){
    legs(2,.13,.2,.05,K);m.ball(0,.26,0,.18,D,{n:10,sy:1.15});eyes(.06,.33,.15,.036,C.ice);for(const s of [-1,1])horn(s*.1,.42,0,.04,.14,0,s*-.5);m.push(0,.24,.25,0,1,PI/2-.12);m.turn(0,-.02,0,[[0,-.02,C.iceD],[.17,0,C.iceD],[.23,.03,C.steel],[.25,.03,C.gold],[.25,.06,C.gold],[.17,.07,C.iceD],[0,.1]],6,C.iceD);m.pop();m.glow(.9,q=>{q.push(0,.24,.33,0,1,PI/2);q.gem(0,0,0,.06,.07,4,C.ice);q.pop()});
  }else if(k==='colosse'){
    const S=hex('#5c5470'),S2=hex('#7b7292');for(const s of [-1,1])m.move(-.1,s>0?0:PI,q=>q.box(s*.16,0,0,.19,.24,.24,S,.85));m.box(0,.2,0,.5,.3,.36,S);m.box(0,.44,-.02,.64,.24,.42,S2,.8);m.box(0,.6,.1,.24,.2,.22,S);eyes(.06,.7,.22,.036,C.ora,.2);for(const s of [-1,1]){m.move(-.07,s>0?PI:0,q=>{q.box(s*.4,.3,.06,.18,.34,.2,S2,.9);q.box(s*.42,.08,.1,.24,.26,.26,S,1.05)})}m.glow(1,q=>{q.box(.1,.34,.18,.03,.14,.02,C.ora);q.box(-.08,.28,.18,.1,.03,.02,C.ora);q.box(-.13,.48,.19,.03,.12,.02,C.ora);q.box(.2,.5,.18,.1,.03,.02,C.ora)});for(let i=0;i<4;i++)horn(-.24+i*.16,.64,-.1,.05,.15+.05*(i%2),-.3,0,S2);
  }else if(k==='b4'){
    const F=hex('#7f93b8'),F2=hex('#cfe2f7'),F3=hex('#4f6390');for(let i=0;i<2;i++)for(const s of [-1,1])m.move(-.08,i*PI+(s>0?PI:0),q=>{q.cyl(s*.2,0,i?.2:-.22,.09,.1,.26,7,F3)});m.push(0,.42,-.06,0,[1,.92,1.3]);m.ball(0,0,0,.31,F,{n:10,flat:1});m.pop();m.push(0,.6,-.05,0,[1,.5,1.3]);m.ball(0,0,0,.27,F2,{n:9,flat:1});m.pop();m.ball(0,.5,.36,.2,F,{n:9,flat:1});m.ball(0,.64,.34,.14,F2,{n:8,flat:1});eyes(.1,.55,.51,.034,C.ice,.3);
    let y=.42,z=.55;for(let i=0;i<5;i++){m.push(0,y,z,0,1,.25-i*.22);m.cyl(0,-.1,0,.05-i*.005,.065-i*.005,.12,7,F3);m.pop();y-=.085;z+=i<2?.025:-.005}for(const s of [-1,1]){m.push(s*.13,.38,.48,s*.25,1,1.9);m.turn(0,0,0,[[.045,0],[.04,.16],[0,.36]],6,C.bone);m.pop();m.push(s*.2,.5,.3,s*.5);m.box(s*.06,-.1,0,.16,.2,.03,F3,.8);m.pop()}m.glow(.45,q=>{for(let i=0;i<5;i++)q.gem(((i%2)-.5)*.2,.66-.02*i,.1-i*.11,.05,.26-.02*i,5,C.ice,.3)});
  }else{ /* cœur de brume */
    m.ball(0,.5,0,.3,K,{n:12,flat:1});m.glow(1.3,q=>{q.ball(0,.5,.13,.2,hex('#ff3d6e'),{n:10,lo:.9});q.ball(0,.5,.3,.05,C.white,{n:6})});for(let i=0;i<10;i++){const a=i/10*TAU,b=(i%2?.5:-.3);m.push(Math.cos(a)*.24,.5+b*.25,Math.sin(a)*.24-.03,0,1,Math.sin(a)*1.4,-Math.cos(a)*1.4);m.cone(0,0,0,.07,.34,5,L);m.pop()}for(let i=0;i<7;i++){const a=i/7*TAU;m.move(-.09,i*1.3,q=>{q.push(Math.cos(a)*.2,.34,Math.sin(a)*.2,0,1,Math.sin(a)*.35+PI,-Math.cos(a)*.35);q.cone(0,0,0,.06,.38,5,D);q.pop()})}for(let i=0;i<6;i++){const a=i/6*TAU;horn(Math.cos(a)*.13,.74,Math.sin(a)*.13,.04,.24,Math.sin(a)*.4,-Math.cos(a)*.4,C.gold)}
  }
  return m.done();
}
/* ---------- gardes ---------- */
function manMesh(k){ /* 0 garde, 1 vétéran, 2 élite, 3 paladin, 4 lames, mil, naia */
  const m=new Mesh(5),h=k==='naia',t=k==='mil'?hex('#8c6a42'):h?C.teal:k===3?C.gold:k===4?C.vioD:C.blue,ar=k===3?C.white:k===2?C.gold:C.steel;
  for(const s of [-1,1])m.move(-.05,s>0?0:PI,q=>q.box(s*.045,0,0,.06,.12,.07,C.woodD));m.turn(0,.09,0,[[.1,0],[.105,.05],[.08,.18],[0,.2]],8,t);m.turn(0,.14,0,[[.106,0],[.104,.025]],8,k==='mil'?C.woodD:C.gold);m.ball(0,.36,0,.088,C.skin,{n:9,lo:.85});
  if(h){m.ball(0,.385,-.02,.1,C.hair,{n:9,lo:.7});m.ball(0,.36,.025,.075,C.skin,{n:8,lo:.9});m.move(.3,0,q=>{q.turn(0,.06,-.06,[[.12,0],[.06,.22],[0,.24]],7,C.white)});m.push(.15,.0,.04);m.cyl(0,0,0,.014,.014,.52,5,C.woodL);m.glow(1.5,()=>m.ball(0,.57,0,.055,C.yel,{n:8}));m.turn(0,.5,0,[[.03,0],[.055,.035]],6,C.gold);m.pop();m.move(.2,0,q=>{q.push(0,.33,-.1,0,1,-2.6);q.cone(0,0,0,.05,.2,5,C.hair);q.pop()})}
  else if(k==='mil'){m.turn(0,.39,0,[[.15,0],[.14,.015],[.07,.02],[.06,.08],[0,.09]],8,C.cream);m.push(.13,.1,.02,0,1,.25);m.cyl(0,0,0,.01,.01,.38,5,C.woodL);for(const s of [-1,0,1])m.box(s*.03,.36,0,.01,.09,.01,C.steel);m.pop()}
  else{m.turn(0,.35,0,[[.1,0],[.1,.04],[.07,.1],[0,.12]],8,k===4?C.vioD:ar);if(k!==4)m.cone(0,.46,0,.03,.08,4,C.red);const sw=x=>{m.push(x,.17,.08,0,1,1.0);m.box(0,0,0,.022,.06,.022,C.woodD);m.box(0,.055,0,.07,.016,.025,C.gold);m.box(0,.07,0,.026,.22,.012,C.steel,.5);m.pop()};sw(.13);if(k===4)sw(-.13);else{m.push(-.12,.12,.07,-.35);m.box(0,0,0,.14,.16,.025,k===3?C.gold:C.blue,.8);m.box(0,.04,.015,.05,.07,.02,k===3?C.red:C.white);m.pop()}}
  return m.done();
}
/* ---------- phare ---------- */
function lightMesh(){
  const m=new Mesh(3),R=m.R;for(let i=0;i<9;i++){const a=i/9*TAU;m.push(Math.cos(a)*.42,-.06,Math.sin(a)*.42,a,1+R()*.5);m.ball(0,.03,0,.15,C.stoneD,{n:6,flat:1,sy:.8});m.pop()}
  m.turn(0,0,0,[[.46,0,C.stone],[.44,.12,C.stoneL],[.34,.14,C.white],[.315,.42,C.red],[.29,.74,C.white],[.265,1.06,C.red],[.24,1.38,C.white],[.225,1.56,C.stoneD],[.34,1.6,C.stoneD],[.34,1.66,C.stoneD],[0,1.66]],16,C.white);
  for(let i=0;i<12;i++){const a=i/12*TAU;m.box(Math.cos(a)*.32,1.66,Math.sin(a)*.32,.018,.12,.018,C.iron)}m.turn(0,1.77,0,[[.325,0],[.335,.01],[.325,.02]],16,C.iron);
  m.glow(2.2,q=>q.turn(0,1.66,0,[[.15,0],[.16,.04],[.16,.26],[.13,.3]],10,C.cream));for(let i=0;i<5;i++){const a=i/5*TAU;m.box(Math.cos(a)*.185,1.66,Math.sin(a)*.185,.025,.31,.025,C.red)}
  m.turn(0,1.96,0,[[.26,0],[.25,.04],[.12,.2],[.04,.26],[0,.27]],12,C.red);m.ball(0,2.27,0,.045,C.gold,{n:8});
  m.box(0,.12,.38,.16,.28,.08,C.woodD);m.turn(0,.4,.38,[[.1,0],[.09,.05],[0,.09]],8,C.red);m.glow(1.3,q=>{q.box(0,.66,.3,.08,.11,.03,C.yel);q.box(0,1.18,.26,.07,.1,.03,C.yel)});return m.done();
}
/* ---------- décor ---------- */
const PROP={
  tree(m,c,R,big){const h=.3+R()*.14;m.cyl(0,0,0,.06,.04,h+.1,6,C.woodD);m.move(.5,0,()=>{const s=big?1.12:1;m.ball(0,h+.24*s,0,.27*s,c,{n:9,flat:1,lo:.5});m.ball(.14*s,h+.13,.1,.18*s,mulc(c,.92),{n:8,flat:1,lo:.5});m.ball(-.15*s,h+.16,-.05,.17*s,mulc(c,1.08),{n:8,flat:1,lo:.5})})},
  pine(m,c,R,sn){const h=.16,s=.9+R()*.4;m.cyl(0,0,0,.05,.045,h+.05,6,C.woodD);m.move(.25,0,()=>{for(let i=0;i<4;i++){const r=(.29-i*.062)*s,y=h+i*.17*s;m.turn(0,y,0,[[r*.55,.02],[r,0],[0,.3*s]],8,mulc(c,.8+i*.1));if(sn)m.turn(0,y+.045*s,0,[[r*.86,0],[0,.27*s]],8,hex('#eef6ff'))}})},
  bush(m,c,R){m.move(.2,0,()=>{m.ball(0,.1,0,.16,c,{n:8,flat:1,lo:.55});m.ball(.13,.07,.06,.11,mulc(c,1.1),{n:7,flat:1,lo:.55})})},
  rock(m,c,R){m.push(0,0,0,R()*6,[1,.8,1.1]);m.ball(0,.08,0,.2,c,{n:6,k:4,flat:1,lo:.6});m.pop();m.ball(.2,.04,.1,.09,mulc(c,1.08),{n:5,k:4,flat:1,lo:.6})},
  palm(m,c,R){const a=R()*6;m.push(0,0,0,a);let x=0,y=0;for(let i=0;i<6;i++){m.push(x,y,0,0,1,0,-.1-i*.035);m.cyl(0,0,0,.05-i*.004,.044-i*.004,.14,6,i%2?C.wood:C.woodL);m.pop();x+=.014+i*.006;y+=.13}m.move(.6,0,()=>{for(let i=0;i<7;i++){const b=i/7*TAU;m.push(x,y,0,b);m.quad([0,0,-.02],[.2,.08,-.075],[.2,.08,.075],[0,0,.02],c);m.quad([0,0,.02],[.2,.08,.075],[.2,.08,-.075],[0,0,-.02],mulc(c,.6));m.quad([.2,.08,-.075],[.42,-.06,0],[.42,-.06,0],[.2,.08,.075],mulc(c,1.1));m.quad([.2,.08,.075],[.42,-.06,0],[.42,-.06,0],[.2,.08,-.075],mulc(c,.6));m.pop()}});m.ball(x+.04,y-.05,.04,.045,C.woodD,{n:6});m.ball(x-.04,y-.05,-.03,.045,C.woodD,{n:6});m.pop()},
  cactus(m,c,R){m.turn(0,0,0,[[.085,0],[.1,.15],[.095,.42],[.05,.52],[0,.54]],8,c);for(const s of [-1,1]){const y=.2+R()*.1;m.push(s*.09,y,0,0,1,0,-s*1.3);m.cyl(0,0,0,.05,.05,.11,7,c);m.pop();m.turn(s*.19,y+.01,0,[[.05,0],[.055,.1],[.03,.2],[0,.21]],7,c)}m.ball(0,.55,0,.035,C.pink,{n:6})},
  column(m,c,R){const h=.25+R()*.55;m.box(0,0,0,.34,.08,.34,c);m.turn(0,.08,0,[[.13,0],[.115,h*.5],[.12,h],[0,h-.03]],9,c);if(R()<.5)m.box(0,.08+h,0,.3,.07,.3,mulc(c,1.05));else{m.push(.27,.1,.12,R()*6,1,PI/2);m.cyl(0,-.1,0,.1,.11,.22,8,mulc(c,.9));m.pop()}},
  crystal(m,c,R){m.glow(.3,()=>{for(let i=0;i<4;i++){const a=i*1.7+R();m.push(Math.cos(a)*.1,-.02,Math.sin(a)*.1,a,1,Math.sin(a)*.4,-Math.cos(a)*.4);m.gem(0,0,0,.075,.3+R()*.3,5,c,.3);m.pop()}})},
  shroom(m,c,R,e){for(let i=0;i<3;i++){const a=i*2.1+R(),r=i?.17:0,s=i?.6:1;m.push(Math.cos(a)*r,0,Math.sin(a)*r,0,s);m.cyl(0,0,0,.045,.035,.2,6,C.cream);m.glow(e||0,()=>m.turn(0,.17,0,[[.05,0],[.17,.02],[.13,.11],[0,.16]],9,c));m.pop()}},
  lamp(m,c,R){m.cyl(0,0,0,.05,.03,.08,6,C.iron);m.cyl(0,.06,0,.018,.016,.62,6,C.iron);m.box(.07,.64,0,.18,.02,.02,C.iron);m.box(.14,.44,0,.1,.02,.1,C.iron);m.glow(2,()=>m.box(.14,.46,0,.075,.11,.075,C.yel));m.cone(.14,.57,0,.085,.07,4,C.iron)},
  basalt(m,c,R){for(let i=0;i<5;i++){const a=i*1.3,r=i?.14:0,h=.18+R()*.5;m.turn(Math.cos(a)*r,0,Math.sin(a)*r,[[.085,0],[.085,h],[0,h]],6,mulc(c,.8+R()*.5))}},
  dead(m,c,R){m.cyl(0,0,0,.06,.035,.42,6,c);for(let i=0;i<4;i++){m.push(0,.2+i*.07,0,i*1.9,1,0,.8);m.cyl(0,0,0,.022,.006,.28,5,c);m.pop()}},
  lavar(m,c,R){m.glow(1.2,()=>m.ball(0,.02,0,.17,C.ora,{n:7,flat:1}));for(let i=0;i<5;i++){const a=i/5*TAU;m.push(Math.cos(a)*.13,0,Math.sin(a)*.13,a);m.ball(0,.06,0,.11,c,{n:6,k:4,flat:1});m.pop()}},
  mill(m,c,R){m.turn(0,0,0,[[.34,0,C.stone],[.32,.16,C.white],[.22,.9,C.woodD],[.26,.92,C.red],[.02,1.2],[0,1.2]],10,C.white);m.box(0,0,.32,.14,.26,.05,C.woodD);m.glow(.9,()=>m.box(0,.52,.27,.08,.1,.02,C.yel))},
  hut(m,c,R){m.box(0,0,0,.56,.3,.44,C.cream,.96);m.box(0,0,.22,.12,.2,.03,C.woodD);for(const s of [-1,1]){m.quad([-.33,.28,s*.28],[.33,.28,s*.28],[.33,.56,0],[-.33,.56,0],c);m.quad([.33,.28,s*.28],[-.33,.28,s*.28],[-.33,.56,0],[.33,.56,0],c)}for(const s of [-1,1]){m.tri([s*.28,.3,-.22],[s*.28,.3,.22],[s*.28,.54,0],C.cream);m.tri([s*.28,.3,.22],[s*.28,.3,-.22],[s*.28,.54,0],C.cream)}m.glow(1.1,()=>{for(const s of [-1,1])m.box(s*.17,.11,.215,.08,.09,.02,C.yel)});m.box(.18,.42,-.08,.08,.22,.08,C.stoneD)},
  tuft(m,c,R){m.move(.35,0,()=>{for(let i=0;i<4;i++){const a=i*1.6+R(),x=Math.cos(a)*.035,z=Math.sin(a)*.035;const p=[x*2.3,.07+R()*.06,z*2.3];m.tri([x-.014,0,z],[x+.014,0,z],p,c);m.tri([x+.014,0,z],[x-.014,0,z],p,c)}})},
  flower(m,c,R){m.move(.3,0,()=>{for(let i=0;i<3;i++){const a=i*2.1+R()*2,x=Math.cos(a)*.08,z=Math.sin(a)*.08;m.cyl(x,0,z,.006,.006,.07,3,C.gr);m.ball(x,.085,z,.026,c,{n:5,k:4,flat:1,lo:.9})}})},
  boat(m,c,R){m.quad([-.3,0,.13],[.3,0,.13],[.38,.16,.17],[-.36,.16,.17],C.wood);m.quad([.3,0,-.13],[-.3,0,-.13],[-.36,.16,-.17],[.38,.16,-.17],C.wood);m.tri([.3,0,.13],[.3,0,-.13],[.38,.16,-.17],C.wood);m.tri([.3,0,.13],[.38,.16,-.17],[.38,.16,.17],C.wood);m.quad([-.3,0,-.13],[-.3,0,.13],[-.36,.16,.17],[-.36,.16,-.17],C.woodD);m.quad([-.34,.1,.16],[.36,.1,.16],[.36,.1,-.16],[-.34,.1,-.16],C.woodL);m.cyl(0,.1,0,.018,.014,.75,5,C.woodD);m.move(.2,0,()=>{m.tri([.03,.2,0],[.34,.22,.05],[.03,.8,0],C.white);m.tri([.34,.22,.05],[.03,.2,0],[.03,.8,0],C.white);m.tri([-.03,.22,0],[-.03,.72,0],[-.26,.24,.04],c);m.tri([-.03,.72,0],[-.03,.22,0],[-.26,.24,.04],c)})}
};
/* ambiances : couleurs du sol, de la mer, lumières */
const BIO={
  pre:{g:['#6fae45','#4f9440'],p:['#cfa870','#b0854f'],ps:['#c9b996','#a08f72'],s:'#ecd6a0',k:'#9a8d78',sea:['#5fe0cf','#1a86b8','#0f5a92'],foam:'#ffffff',sun:['#ffedca',2.05],sky:['#9fd0ff',.7],gnd:['#7d9a52',.36],spot:.35,tree:['#58a83c','#7cc245','#3f9148'],amb:'pollen',ex:1},
  aut:{g:['#9c9a48','#7c7a38'],p:['#c99c66','#a67844'],ps:['#bfa985','#957f64'],s:'#ecd09a',k:'#8e7a68',sea:['#63c9c0','#2b7393','#1d4a70'],foam:'#fff6e6',sun:['#ffd59a',2.25],sky:['#a9bfe8',.66],gnd:['#a87a42',.42],spot:.4,tree:['#e07a26','#d2482c','#eab032'],amb:'feuille',ex:1},
  sab:{g:['#eccb86','#dcb26a'],p:['#c99258','#ac7443'],ps:['#e6d3aa','#c4a878'],s:'#f7e3b2',k:'#c08a5c',sea:['#58e6d8','#179cbc','#0c6894'],foam:'#ffffff',sun:['#fff0cc',2.05],sky:['#a8d4ff',.62],gnd:['#d8a868',.45],spot:.3,tree:['#4fa04a','#6bb352','#3f8d50'],amb:'sable',ex:.95},
  nei:{g:['#eaf2fb','#cfdff0'],p:['#8d9bb2','#73829c'],ps:['#adbbd0','#8494ae'],s:'#dfeaf5',k:'#8a9bb5',sea:['#8fdcf0','#3b86b8','#26598f'],foam:'#ffffff',sun:['#fff0dc',1.6],sky:['#a8c8ff',.72],gnd:['#a8bcd8',.45],spot:.45,tree:['#3f7d68','#4c8c70','#356b62'],amb:'neige',ex:.92},
  nui:{g:['#3f7a66','#2f6258'],p:['#8a86a8','#6a668c'],ps:['#9c98b8','#726e94'],s:'#8d8fb4',k:'#5d5f86',sea:['#3b8ca4','#1d4470','#121f42'],foam:'#bfe4ff',sun:['#b4c4f4',1.25],sky:['#6a7cb8',.62],gnd:['#3f4c70',.38],spot:1.5,tree:['#2f7a70','#3b8f7c','#28656c'],amb:'luciole',ex:1.12},
  vol:{g:['#5d4a52','#483a44'],p:['#a88a7a','#866a60'],ps:['#9a8a86','#73625f'],s:'#4a3c40',k:'#3c3038',sea:['#ffb13a','#e2451a','#7a1a10'],foam:'#ffe27a',sun:['#ffd0a8',1.9],sky:['#9a84b0',.66],gnd:['#c8542a',.62],spot:.7,tree:['#4b3a3c'],amb:'braise',ex:1.05,lava:1}
};

/* ==================== 6. rendu WebGL 2 ==================== */
let gl=null,cv=null,lost=false,VW=1,VH=1,DPR=1,cap=1;
const QUAL={haute:{px:2,sh:2048,pt:1},moyenne:{px:1.5,sh:1024,pt:.6},basse:{px:1,sh:1024,pt:.35}};
const PAD=2.5,TPX=14,MW=Math.round((GW+PAD*2)*TPX),MH=Math.round((GH+PAD*2)*TPX),SEA=-.24,UP=.42;
/* ---------- petites matrices ---------- */
const mul4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const nrm3=v=>{const l=hyp(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function look(e,f,u0){const r=nrm3(crs(f,u0)),u=crs(r,f);return{r,u,f,m:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,e),-dot(u,e),dot(f,e),1])}}
/* ---------- programmes ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;
`;
const LIGHT=`uniform mediump sampler2DShadow uSh;uniform mat4 uSM;uniform vec3 uSun,uSunC,uSky,uGnd,uEye;uniform vec4 uBm;uniform vec3 uBmC;uniform vec4 uPL[6];uniform vec3 uPC[6];uniform float uT,uExp;uniform sampler2D uNz;uniform float uShO;
float shad(vec3 p,vec3 n){vec4 q=uSM*vec4(p+n*.035,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;s.z-=.0012;float o=uShO,r=0.;r+=texture(uSh,s);r+=texture(uSh,s+vec3(o,o*.4,0.));r+=texture(uSh,s+vec3(-o,-o*.4,0.));r+=texture(uSh,s+vec3(-o*.4,o,0.));r+=texture(uSh,s+vec3(o*.4,-o,0.));return r*.2;}
vec3 lit(vec3 p,vec3 n,vec3 c,float sh){
  float d=max(dot(n,uSun),0.);float cl=smoothstep(.35,.75,texture(uNz,p.xz*.035+uT*.006).r);
  vec3 L=uSunC*d*sh*(1.-.28*cl)+mix(uGnd,uSky,n.y*.5+.5);
  vec2 b=p.xz-uBm.xy;float l=length(b);float a=dot(b/max(l,.01),vec2(sin(uBm.z),cos(uBm.z)));float k=smoothstep(.955,.992,a)*smoothstep(.5,1.2,l)*(1.-smoothstep(3.,15.,l)*.75);L+=uBmC*k*(.35+.65*max(n.y,0.));
  for(int i=0;i<6;i++){vec3 q=uPL[i].xyz-p;float e=dot(q,q);L+=uPC[i]*max(0.,dot(n,q)/sqrt(e+.01)*.6+.4)*max(0.,1.-e/uPL[i].w)/(1.+e*1.6);}
  return c*L;}
vec3 tone(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
const ANIM=`vec3 anim(vec3 p,vec3 w,float an,float ph,vec4 par){
  if(an>0.)p.xz+=an*.07*vec2(sin(uT*1.9+w.x*1.3+w.z*.9+p.y*2.),cos(uT*1.5+w.x*.8-w.z*1.1))*min(1.,p.y*2.5+.2);
  else if(an<0.){if(ph>100.)p.y+=abs(p.x)*sin(par.x)*-an*.75;else{p.y+=-an*max(0.,sin(par.x+ph));p.z+=-an*cos(par.x+ph);}}return p;}
`;
const OBJ_V=HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec3 aX;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 iT;layout(location=8)in vec4 iP;
uniform mat4 uVP;uniform float uT;out vec3 vW,vN,vC;out float vE;out vec4 vT,vP;
`+ANIM+`void main(){vec3 o=vec3(i0.w,i1.w,i2.w);vec3 q=anim(aP,o+aP*step(.5,1.-abs(iP.y)),aX.y,aX.z,iP);vec4 p=vec4(q,1.);vW=vec3(dot(i0,p),dot(i1,p),dot(i2,p));vN=vec3(dot(i0.xyz,aN),dot(i1.xyz,aN),dot(i2.xyz,aN));vC=aC;vE=aX.x;vT=iT;vP=iP;gl_Position=uVP*vec4(vW,1.);}`;
/* iT : teinte et éclair blanc ; iP : phase, type (1 : être vivant), force de l'éclat, givre */
const OBJ_F=HEAD+LIGHT+`in vec3 vW,vN,vC;in float vE;in vec4 vT,vP;uniform vec3 uRim;out vec4 o;
void main(){vec3 n=normalize(vN);vec3 c=vC*vT.rgb;float fz=vP.w;c=mix(c,vec3(.55,.82,1.)*(.35+dot(c,vec3(.6))),fz*.75);
float s=shad(vW,n);vec3 L=lit(vW,n,c,s);vec3 v=normalize(uEye-vW);float f=pow(1.-max(dot(n,v),0.),2.6);
L+=uRim*f*(vP.y>.5?1.5:.28)*(.35+.65*n.y*.5+.3);vec3 h=normalize(v+uSun);L+=uSunC*s*pow(max(dot(n,h),0.),38.)*(.1+fz*.7);
L=mix(L,c*(1.1+vE*1.25)*vP.z,clamp(vE,0.,1.)*clamp(vP.z,0.,1.));L=mix(L,vec3(1.9,1.7,1.5),vT.w);o=vec4(tone(L),1.);}`;
const SH_V=HEAD+`layout(location=0)in vec3 aP;layout(location=3)in vec3 aX;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=8)in vec4 iP;uniform mat4 uVP;uniform float uT;
`+ANIM+`void main(){vec3 o=vec3(i0.w,i1.w,i2.w);vec4 p=vec4(anim(aP,o+aP*step(.5,1.-abs(iP.y)),aX.y,aX.z,iP),1.);gl_Position=uVP*vec4(dot(i0,p),dot(i1,p),dot(i2,p),1.);}`;
const SH_F=HEAD+`void main(){}`;
const TER_V=HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP;out vec3 vW,vN;void main(){vW=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`;
const TER_F=HEAD+LIGHT+`in vec3 vW,vN;uniform sampler2D uMk;uniform vec4 uMR;uniform vec3 uG0,uG1,uP0,uP1,uQ0,uQ1,uSd,uRk;uniform float uLava,uGrid,uSnow;out vec4 o;
void main(){vec3 n=normalize(vN);vec2 u=vW.xz;vec4 m=texture(uMk,(u-uMR.xy)*uMR.zw);vec4 z1=texture(uNz,u*.11),z2=texture(uNz,u*.43),z3=texture(uNz,u*1.35);
float dp=m.r*2.,dc=m.g*4.-2.,w=(z2.r-.5)*.16+(z3.r-.5)*.07;
float e=smoothstep(.45,.38,dp+w*.55);float gt=smoothstep(.36,.64,z1.r*.55+z2.r*.45);
vec3 c=mix(uG0,uG1,gt);c*=.93+.16*z3.g;c*=1.+.05*(mod(floor(u.x)+floor(u.y),2.)-.5);
vec2 g=abs(fract(u)-.5);float ln=smoothstep(.478,.5,max(g.x,g.y));float ins=step(0.,u.x)*step(0.,u.y)*step(u.x,${GW}.)*step(u.y,${GH}.);c=mix(c,c*1.35+.03,ln*uGrid*ins*step(.5,1.-e)*.6);
/* rive : sable, puis roche dans la pente */
float sd=smoothstep(.34,.2,dc+w*1.2);c=mix(c,uSd*(.92+.14*z3.g),sd);c=mix(c,uSd*.62,smoothstep(.02,-.1,vW.y+.2));
/* chemin : terre battue et pavés ronds */
vec3 st=mix(uQ0,uQ1,z3.a);float cell=smoothstep(.06,.2,z3.b),inn=smoothstep(.36,.2,dp+w*.4);vec3 pc=mix(uP0,uP1,smoothstep(.3,.7,z2.r));pc*=.94+.1*z3.g;pc=mix(pc,mix(pc*.72,st,cell),inn*smoothstep(.42,.56,z2.r+.1)*.85);pc*=1.-.3*smoothstep(.2,.42,dp+w*.5);c=mix(c,pc,e);
c*=1.-.26*smoothstep(.56,.44,dp+w*.55)*(1.-e)*(1.-uSnow*.4);
float sl=smoothstep(.86,.62,n.y)*step(-.15,vW.y);vec3 rk=uRk*(.72+.5*z2.g)*(.85+.3*step(.5,fract(vW.y*5.+z2.r)));c=mix(c,rk,sl);
vec3 L=lit(vW,n,c,shad(vW,n));
if(uLava>.5){float k=texture(uNz,u*.32).b;float cr=smoothstep(.055,.0,k)*smoothstep(.35,.7,z1.r)*(1.-e)*smoothstep(.55,1.1,dp)*(1.-sd);L+=vec3(2.6,.55,.08)*cr*(.7+.4*sin(uT*1.4+u.x*2.+u.y));}
o=vec4(tone(L),1.);}`;
const SEA_V=HEAD+`layout(location=0)in vec3 aP;uniform mat4 uVP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
const SEA_F=HEAD+LIGHT+`in vec3 vW;uniform sampler2D uMk;uniform vec4 uMR;uniform vec3 uS0,uS1,uS2,uFo;uniform float uLava;out vec4 o;
void main(){vec2 u=vW.xz,t=(u-uMR.xy)*uMR.zw;vec2 q=clamp(t,0.,1.);float ex=length((t-q)/uMR.zw);float dc=texture(uMk,q).g*4.-2.;float d=max(0.,-dc)+ex;
vec2 fl=vec2(uT*.018,uT*.011);vec4 a=texture(uNz,u*.16+fl),b=texture(uNz,u*.23-fl.yx*1.3),h=texture(uNz,u*.05+fl*.3);float w=a.r+b.r-1.;
vec3 c=mix(uS0,uS1,smoothstep(.05,1.5,d+w*.5));c=mix(c,uS2,smoothstep(1.2,6.,d+h.r*2.));float al=mix(.62,1.,smoothstep(.0,.7,d));
if(uLava>.5){float k=texture(uNz,u*.13+fl*.4+w*.02).b,k2=texture(uNz,u*.31-fl*.3).b;float cr=smoothstep(.3,.02,k)*.8+smoothstep(.16,.0,k2)*.5;vec3 crust=vec3(.05,.022,.025)+uS2*.25*h.r;vec3 hot=mix(uS1,uS0,smoothstep(.5,1.3,cr));float near=smoothstep(.9,.05,d);vec3 L=mix(crust,hot*1.9,clamp(cr+near*.8,0.,1.));L*=.85+.2*sin(uT*.9+h.r*9.);o=vec4(tone(L*mix(1.,.35,smoothstep(5.,13.,d))),1.);return;}
float ca=smoothstep(.13,.0,abs(a.b-b.b)*.8+a.b*.25)*smoothstep(3.5,.3,d)*.5+smoothstep(.1,.0,b.b)*.1*smoothstep(7.,1.5,d);
vec3 n=normalize(vec3((a.r-.5)*.5,1.,(b.r-.5)*.5));float s=shad(vec3(u.x,${SEA},u.y),vec3(0.,1.,0.));vec3 L=lit(vW,n,c,mix(.45,1.,s));
float ph=d*1.55-uT*.22+w*.35;float band=smoothstep(.16,.06,abs(fract(ph)-.5))*smoothstep(1.55,.25,d)*step(.02,d)*smoothstep(.35,.6,a.r+.18);float sh=(1.-smoothstep(.02,max(.05,.14+.05*sin(uT*.9+u.x+u.y*.7)+w*.1),d))*step(ex,.001);
float f=clamp(sh*.95+band*.6+ca*.5,0.,1.);L=mix(L,uFo*(uSunC*.34*s+uSky*.85+.1),f);
vec3 v=normalize(uEye-vW),hh=normalize(v+uSun);L+=uSunC*pow(max(dot(normalize(vec3((a.r-.5)*1.3,1.,(b.r-.5)*1.3)),hh),0.),160.)*.5*s*smoothstep(.45,.75,texture(uNz,u*.9-fl*2.).r);
L=mix(L,uS2*(uSky*.9+uSunC*.22),smoothstep(7.,18.,d)*.6);o=vec4(tone(L),max(al,f));}`;
/* images plates face à l'écran (particules, jauges) ou posées au sol (portées, cases) */
const SPR_V=HEAD+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 i0;layout(location=2)in vec4 i1;layout(location=3)in vec4 i2;layout(location=4)in vec4 i3;uniform mat4 uVP;uniform vec3 uR,uU;uniform float uFlat;out vec2 vQ;out vec4 vC;flat out vec4 vS;out vec2 vW;
void main(){float c=cos(i1.y),s=sin(i1.y);vec2 q=aQ*vec2(i0.w,i1.x);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vec3 p=i0.xyz+(uFlat>.5?vec3(q.x,0.,-q.y):uR*q.x+uU*q.y);vQ=aQ;vC=i2;vS=vec4(i1.zw,i3.xy);vW=p.xz;gl_Position=uVP*vec4(p,1.);gl_Position.z-=i3.z*gl_Position.w;}`;
const SPR_F=HEAD+`in vec2 vQ,vW;in vec4 vC;flat in vec4 vS;uniform float uT;uniform sampler2D uNz;out vec4 o;
void main(){float r=length(vQ),a=0.;vec3 c=vC.rgb;int k=int(vS.x+.5);float p=vS.y;
if(k==0){a=max(0.,1.-r);a*=a;}
else if(k==1){a=smoothstep(.0,.08,1.-r)*smoothstep(.62,.95,r);}
else if(k==2){float q=max(0.,1.-abs(vQ.x)*6.)*max(0.,1.-abs(vQ.y));float w=max(0.,1.-abs(vQ.y)*6.)*max(0.,1.-abs(vQ.x));a=min(1.,q*q+w*w+max(0.,1.-r*3.));}
else if(k==3){float n=texture(uNz,vQ*.22+p).r;a=smoothstep(.0,.55,1.-r-(n-.5)*.9);c*=.75+.5*n;}
else if(k==4){a=smoothstep(.0,.15,1.-r);}
else if(k==5){a=max(0.,1.-abs(vQ.x))*smoothstep(1.,.3,abs(vQ.y));a*=a;}
else if(k==6){vec2 e=vec2(1.-abs(vQ.x),(1.-abs(vQ.y)));float f=vQ.x*.5+.5;a=.82;c=f<p?vC.rgb:vec3(.05,.03,.1);if(e.y<.28||e.x<.045){c=vec3(.03,.02,.07);}else if(vQ.y>.2&&f<p)c*=1.3;}
else if(k==10){float d=vS.z;float rg=smoothstep(.0,.012,1.-r)*smoothstep(.955,.975,r);float da=.5+.5*step(.0,sin(atan(vQ.y,vQ.x)*36.+uT*1.5));a=rg*(.45+.5*da)+.16*step(r,1.)*(.55+.45*r);}
else if(k==11){vec2 q=abs(vQ);float m=max(q.x,q.y),cr=length(max(q-.62,0.));float s=smoothstep(.34,.3,cr);a=s*(.34+.5*smoothstep(.2,.3,cr)+.45*smoothstep(.84,.9,m));a*=.8+.2*sin(uT*4.+p*6.);}
else if(k==12){float n=texture(uNz,vQ*.18+vec2(p,uT*.12)).r;a=smoothstep(.0,.5,1.-r-(n-.45)*.7)*.85;c=mix(c,vec3(1.,.85,.35),smoothstep(.55,.75,n));}
else if(k==13){float an=atan(vQ.y,vQ.x),sw=sin(an*3.+r*9.-uT*2.6);a=smoothstep(1.,.55,r)*(.72+.28*sw);c=mix(vec3(.02,.0,.06),c,smoothstep(.1,.9,r)*(.5+.5*sw));}
else if(k==14){a=smoothstep(.0,.06,1.-r)*smoothstep(.8,.9,r)+smoothstep(.1,.06,min(abs(vQ.x),abs(vQ.y)))*step(r,.9)*step(.55,r);}
else if(k==15){a=smoothstep(1.,.2,r);}
a*=vC.a;o=vec4(c*a,a*(1.-vS.w));}`;
const RIB_V=HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;layout(location=2)in vec2 aV;uniform mat4 uVP;out vec4 vC;out vec2 vV;void main(){vC=aC;vV=aV;gl_Position=uVP*vec4(aP,1.);}`;
const RIB_F=HEAD+`in vec4 vC;in vec2 vV;out vec4 o;void main(){float v=1.-abs(vV.x);float a=v*v*vC.a,k=smoothstep(.55,.95,v)*vV.y;o=vec4(mix(vC.rgb,vec3(1.),k)*(a+k*vC.a),a*.15);}`;
let PR={};
function prog(v,f){const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o)||'programme refusé');return o};const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return{p,u}}
let shF=null,shT=null,shN=0,nzT=null,mkT=null,terr=null,seaB=null,quadB=null,instB=null,sprB=null,ribB=null,ribV=null,icF=null;
const MESH={};
function vao(data){const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);[3,3,3,3].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,i*12)});for(let i=4;i<9;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{a,b,n:data.length/12}}
function mesh(k){if(MESH[k])return MESH[k];const [t,a,b]=k.split(':');let d,o={};
  if(t==='t'){const m=towerMesh(a,+b);o=m;MESH[`t:${a}:${b}`]=Object.assign(vao(m.b),{hy:m.hy,top:m.top});if(m.h)MESH[`h:${a}:${b}`]=vao(m.h);return MESH[k]}if(t==='h'){mesh(`t:${a}:${b}`);return MESH[k]}
  if(t==='f')d=foeMesh(a);else if(t==='m')d=manMesh(/^\d$/.test(a)?+a:a);else if(t==='L')d=lightMesh();
  else if(t==='p'){const m=new Mesh(2);if(a==='fleche'){m.push(0,0,0,0,1,PI/2);m.cyl(0,-.17,0,.013,.013,.3,4,C.woodL);m.cone(0,.13,0,.035,.1,4,C.steel);m.pop();m.box(0,-.02,-.16,.07,.04,.08,C.red,.6)}else if(a==='trait'){m.push(0,0,0,0,1,PI/2);m.glow(1.2,()=>m.cone(0,-.3,0,.045,.6,5,C.yel));m.pop()}else if(a==='obus'){m.ball(0,0,0,.085,C.iron,{n:8});m.glow(1,()=>m.ball(0,.08,0,.03,C.ora,{n:5}))}else if(a==='ailes'){for(let i=0;i<4;i++){m.push(0,0,0,0,1,0,i*PI/2);m.box(0,.02,0,.03,.56,.03,C.woodD);m.quad([.015,.12,.02],[.15,.12,.02],[.15,.56,.02],[.015,.56,.02],C.cream);m.quad([.15,.12,.02],[.015,.12,.02],[.015,.56,.02],[.15,.56,.02],C.cream);m.pop()}m.ball(0,0,.02,.05,C.woodD,{n:6})}else if(a==='mouette'){m.ball(0,0,0,.05,C.white,{n:6,sy:.7});for(const s of [-1,1])m.move(-1.3,200,q=>{q.tri([s*.02,0,.05],[s*.28,.02,-.03],[s*.02,0,-.06],C.white);q.tri([s*.02,0,-.06],[s*.28,.02,-.03],[s*.02,0,.05],C.white)})}d=m.done()}
  return MESH[k]=vao(d);
}
/* bruit répétable : nuages, grain, cellules */
function noiseTex(){
  const N=256,d=new Uint8Array(N*N*4),R=rng(77),lat=(n)=>{const a=[];for(let i=0;i<n*n;i++)a.push(R());return(x,y)=>{const X=x*n/N,Y=y*n/N,i=X|0,j=Y|0,f=X-i,g=Y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(a1,b1)=>a[(b1%n)*n+a1%n];return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}},L=[lat(4),lat(8),lat(16),lat(32)],K=9,P=[];for(let i=0;i<K*K;i++)P.push([(i%K+.15+R()*.7)/K*N,((i/K|0)+.15+R()*.7)/K*N,R()]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;let s=0,a=.5;for(const l of L){s+=l(x,y)*a;a*=.5}d[k]=clamp((s/.9375-.5)*1.5+.5,0,1)*255;d[k+1]=R()*255;
    let f1=1e9,f2=1e9,id=0;const cx=x/N*K|0,cy=y/N*K|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P[((cy+j+K)%K)*K+(cx+i+K)%K];let dx=Math.abs(q[0]-x),dy=Math.abs(q[1]-y);dx=Math.min(dx,N-dx);dy=Math.min(dy,N-dy);const l=hyp(dx,dy);if(l<f1){f2=f1;f1=l;id=q[2]}else if(l<f2)f2=l}d[k+2]=clamp((f2-f1)/(N/K),0,1)*255;d[k+3]=id*255}
  nzT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,nzT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
}
function initGL(){
  gl=cv.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});if(!gl)return false;
  for(const k in MESH)delete MESH[k];SCN.k='';icF=null;
  PR={obj:prog(OBJ_V,OBJ_F),sh:prog(SH_V,SH_F),ter:prog(TER_V,TER_F),tsh:prog(SEA_V,SH_F),sea:prog(SEA_V,SEA_F),spr:prog(SPR_V,SPR_F),rib:prog(RIB_V,RIB_F)};noiseTex();
  instB=gl.createBuffer();
  const q=gl.createVertexArray(),qb=gl.createBuffer();gl.bindVertexArray(q);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);sprB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sprB);for(let i=0;i<4;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(1+i,1)}quadB=q;
  ribV=gl.createVertexArray();gl.bindVertexArray(ribV);ribB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ribB);[[3,0],[4,12],[2,28]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o)});
  seaB=gl.createVertexArray();gl.bindVertexArray(seaB);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());{const a=[],S=46;a.push(-S,SEA,-S,S,SEA,-S,-S,SEA,S,S,SEA,S);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW)}gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);gl.bindVertexArray(null);shN=0;return true;
}
function shadowTarget(n){if(shN===n)return;if(shT)gl.deleteTexture(shT);if(shF)gl.deleteFramebuffer(shF);shN=n;shT=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

/* ---------- l'île : relief, texture de terrain, décor ---------- */
const SCN={k:'',b:null,isl:null,lamps:[],H:null};
function field(isl){ /* distances au chemin et à la côte, hauteurs */
  const m=isl.m,R=rng(m*31+8),A=[R()*9,R()*9,R()*9,R()*9],pond=isl.M.pond,hi=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(isl.c[isl.I(i,j)]===3)hi.push([i+.5,j+.5]);
  const P=[];for(const p of isl.paths)for(let i=0;i<p.n;i+=3)P.push(p.x[i],p.z[i]);
  const coast=(x,z)=>{const r=1.35,w=.56+.27*Math.sin(x*1.05+A[0])+.24*Math.sin(z*.85+A[1])+.1*Math.sin(x*2.3+z*1.7+A[2]),hx=GW/2+w,hz=GH/2+w,qx=Math.abs(x-GW/2)-hx+r,qz=Math.abs(z-GH/2)-hz+r;let d=-(hyp(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r);
    if(pond){const e=hyp((x-pond[0]-.5)*1.15,(z-pond[1]-.5)*.72)-pond[2]-.12+.07*Math.sin(x*3+z*2);d=Math.min(d,e)}return d};
  const path=(x,z)=>{let b=9;for(let i=0;i<P.length;i+=2){const a=x-P[i],c=z-P[i+1],q=a*a+c*c;if(q<b)b=q}return Math.sqrt(b)};
  const hill=(x,z)=>{let b=-1;for(const h of hi){const qx=Math.abs(x-h[0])-.3,qz=Math.abs(z-h[1])-.3;b=Math.max(b,.2-hyp(Math.max(qx,0),Math.max(qz,0))-Math.min(0,Math.max(qx,qz))*.5)}return b};
  return{coast,path,hill};
}
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function buildScene(m){
  const isl=island(m),M=isl.M,B=BIO[M.b];if(SCN.k===''+m)return;SCN.k=''+m;SCN.b=B;SCN.isl=isl;const F=field(isl),data=new Uint8Array(MW*MH*4),dpA=new Float32Array(MW*MH),dcA=new Float32Array(MW*MH),hA=new Float32Array(MW*MH);
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const x=(i+.5)/TPX-PAD,z=(j+.5)/TPX-PAD,k=j*MW+i,c=F.coast(x,z),p=F.path(x,z),h=F.hill(x,z);dcA[k]=c;dpA[k]=p;const e=sst(.44,.34,p);
    hA[k]=-.75+.75*sst(-1,.34,c)-.05*e+UP*sst(-.08,.06,h)*sst(.44,.52,p);data[k*4]=clamp(p/2,0,1)*255;data[k*4+1]=clamp((c+2)/4,0,1)*255;data[k*4+2]=clamp(h+.5,0,1)*255;data[k*4+3]=255}
  if(mkT)gl.deleteTexture(mkT);mkT=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mkT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,MW,MH,0,gl.RGBA,gl.UNSIGNED_BYTE,data);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  SCN.H=(x,z)=>{const u=clamp((x+PAD)*TPX-.5,0,MW-1.01),v=clamp((z+PAD)*TPX-.5,0,MH-1.01),i=u|0,j=v|0,f=u-i,g=v-j,k=j*MW+i;return lerp(lerp(hA[k],hA[k+1],f),lerp(hA[k+MW],hA[k+MW+1],f),g)};
  /* relief */
  const S=2,nx=Math.floor((MW-1)/S)+1,nz=Math.floor((MH-1)/S)+1,V=new Float32Array(nx*nz*6),I=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=i*S,b=j*S,k=b*MW+a,h=hA[k],l=hA[b*MW+Math.max(0,a-1)],r=hA[b*MW+Math.min(MW-1,a+1)],u=hA[Math.max(0,b-1)*MW+a],d=hA[Math.min(MH-1,b+1)*MW+a],n=nrm3([(l-r)*TPX/2,1,(u-d)*TPX/2]);V.set([(a+.5)/TPX-PAD,h,(b+.5)/TPX-PAD,n[0],n[1],n[2]],(j*nx+i)*6);if(i<nx-1&&j<nz-1&&dcA[k]>-1.25){const q=j*nx+i;I.push(q,q+nx,q+1,q+1,q+nx,q+nx+1)}}
  if(terr){gl.deleteBuffer(terr.b);gl.deleteBuffer(terr.i);gl.deleteVertexArray(terr.a)}terr={a:gl.createVertexArray(),b:gl.createBuffer(),i:gl.createBuffer(),n:I.length};gl.bindVertexArray(terr.a);gl.bindBuffer(gl.ARRAY_BUFFER,terr.b);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,terr.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.bindVertexArray(null);
  /* décor */
  const R=rng(m*53+21),o=new Mesh(m+40),H=SCN.H,b=M.b,tc=B.tree.map(hex),rk=mulc(hex(B.k),1.05),lamps=[];const put=(f,x,z,c,s,...a)=>{o.push(x,H(x,z)-.015,z,f===PROP.mill||f===PROP.hut||f===PROP.lamp?0:R()*TAU,s);f(o,c,R,...a);o.pop()};const pick1=L=>L[R()*L.length|0];
  const kinds={pre:['tree','tree','tree','bush','rock','pine'],aut:['tree','tree','pine','shroom','rock','tree'],sab:['palm','palm','cactus','rock','column','rock'],nei:['pine','pine','pine','crystal','rock','pine'],nui:['tree','pine','tree','column','shroom','lamp'],vol:['basalt','basalt','dead','lavar','rock','lavar']}[b];
  let spec=b==='pre'?['mill','hut','hut']:b==='aut'?['hut']:b==='nei'?['hut']:b==='nui'?['lamp','lamp']:b==='sab'?['hut']:[];
  const E=isl.end;const spots=[];for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(isl.c[isl.I(i,j)]===2)spots.push([i,j]);for(let i=spots.length-1;i>0;i--){const k=R()*(i+1)|0;[spots[i],spots[k]]=[spots[k],spots[i]]}
  for(const [i,j] of spots){const x=i+.5,z=j+.5,nearE=hyp(i-E[0],j-E[1])<1.6;let d=F.path(x,z);let k;if(nearE)k=pick1(['bush','rock','tuft']);else if(spec.length&&d>.9&&i>0&&i<GW-1)k=spec.shift();else k=pick1(kinds);
    const col=k==='rock'||k==='column'?rk:k==='basalt'?mulc(rk,1.1):k==='dead'?C.darkD:k==='lavar'?rk:k==='crystal'?C.ice:k==='shroom'?(b==='nui'?C.iceD:C.red):k==='mill'||k==='hut'?C.red:k==='bush'?mulc(pick1(tc),.95):pick1(tc),s=k==='mill'||k==='hut'?.95:k==='lamp'?1.1:.86+R()*.3,X=x+(R()-.5)*.24,Z=z+(R()-.5)*.24;
    if(k==='tuft')for(let q=0;q<4;q++)put(PROP.tuft,x+(R()-.5)*.8,z+(R()-.5)*.8,pick1(tc),1.2);else if(k==='shroom')put(PROP.shroom,X,Z,col,s,b==='nui'?.9:0);else if(k==='pine')put(PROP.pine,X,Z,b==='aut'?hex('#5e7a3c'):col,s,b==='nei');else put(PROP[k],X,Z,col,s);
    if(k==='lamp')lamps.push([X+.14,.55,Z,1]);if(k==='mill')SCN.mill=[X,Z];if(k==='lavar')lamps.push([X,.3,Z,2])}
  if(!spots.some(()=>0)&&b!=='pre')SCN.mill=null;
  const flo=b==='pre'?[C.white,C.yel,C.pink,C.red]:b==='aut'?[C.ora,C.yel]:b==='nui'?[C.iceD,C.vio]:null,tf=b==='nei'?hex('#b8cce2'):b==='vol'?hex('#3a2c33'):b==='sab'?hex('#b9a050'):null;
  for(let q=0;q<190;q++){const x=R()*(GW+.5)-.25,z=R()*(GH+.5)-.25;if(F.path(x,z)<.5||F.coast(x,z)<.35)continue;if(Math.abs(F.hill(x,z))<.09)continue;if(flo&&R()<.3)put(PROP.flower,x,z,pick1(flo),.8+R()*.5);else put(PROP.tuft,x,z,tf||mulc(pick1(tc),1.15),.8+R()*.7)}
  for(let q=0;q<26;q++){const a=R()*TAU,x=GW/2+Math.cos(a)*(GW/2+.5+R()*1),z=GH/2+Math.sin(a)*(GH/2+.5+R()*1),c=F.coast(x,z);if(c>.2||c<-1.1||F.path(x,z)<1)continue;o.push(x,Math.max(SEA-.06,H(x,z)),z,R()*6);PROP.rock(o,rk,R);o.pop()}
  /* îlots et barques au large */
  for(let q=0;q<9;q++){const s=q%2?1:-1,x=s>0?GW+2.2+R()*3.4:-2.2-R()*3.4,z=R()*(GH+4)-2;o.push(x,SEA-.05,z,R()*6,1.1+R()*1.3);if(q%4===1&&!B.lava)PROP.boat(o,pick1([C.red,C.blue,C.gold]),R);else{PROP.rock(o,rk,R);if(!B.lava&&R()<.6){o.push(0,.14,0,0,.55);(b==='sab'?PROP.palm:b==='nei'||b==='nui'?PROP.pine:PROP.tree)(o,pick1(tc),R,b==='nei');o.pop()}}o.pop()}
  for(let q=0;q<5;q++){const t=q%2,z=t?-2-R()*2.5:GH+2+R()*2.5,x=R()*GW;o.push(x,SEA-.05,z,R()*6,1.2+R());PROP.rock(o,rk,R);o.pop()}
  const d=o.done();if(SCN.props){gl.deleteBuffer(SCN.props.b);gl.deleteVertexArray(SCN.props.a)}SCN.props=vao(d);lamps.sort((a,c)=>a[3]-c[3]);SCN.lamps=lamps;
}

/* ---------- caméra ---------- */
const cam={yaw:0,pitch:1,f:.42,D:30,T:[GW/2,0,GH/2],Z:1,sx:0,sy:0,m:null,e:[0,0,0],r:[1,0,0],u:[0,1,0],d:[0,0,-1]};
function camBasis(c){const cp=Math.cos(c.pitch),f=[Math.sin(c.yaw)*cp,-Math.sin(c.pitch),-Math.cos(c.yaw)*cp],e=[c.T[0]-f[0]*c.D,c.T[1]-f[1]*c.D,c.T[2]-f[2]*c.D],L=look(e,f,[0,1,0]);c.e=e;c.d=f;c.r=L.r;c.u=L.u;const t=1/Math.tan(c.f/2),as=VW/VH,n=1,fr=120,P=new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]);return mul4(P,L.m)}
const ndc=(m,p)=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w]};
/* cadre l'île dans le rectangle de l'écran R=[gauche, haut, droite, bas] */
function fitCam(R,o){
  o=o||{};const g=o.g===undefined?.5:o.g,pts=[];for(const x of [-g,GW+g])for(const z of [-g,GH+g])pts.push([x,0,z]);const E=SCN.isl.end;pts.push([E[0]+.5,1.5,E[1]+.5]);const rw=(R[2]-R[0])/VW*2,rh=(R[3]-R[1])/VH*2;let bb;
  for(let k=0;k<7;k++){const m=camBasis(cam);bb=[9,9,-9,-9];for(const p of pts){const q=ndc(m,p);bb[0]=Math.min(bb[0],q[0]);bb[1]=Math.min(bb[1],q[1]);bb[2]=Math.max(bb[2],q[0]);bb[3]=Math.max(bb[3],q[1])}const s=Math.min(rw/(bb[2]-bb[0]),rh/(bb[3]-bb[1]))*(o.z||1);if(Math.abs(s-1)<.003)break;cam.D=clamp(cam.D/s,5,90)}
  cam.sx=(R[0]+R[2])/VW-1-(bb[0]+bb[2])/2;cam.sy=1-(R[1]+R[3])/VH-(bb[1]+bb[3])/2;
}
function camSet(){const m=camBasis(cam),Z=cam.Z,sx=cam.sx*Z+(cam.px||0),sy=cam.sy*Z+(cam.py||0),S=new Float32Array([Z,0,0,0,0,Z,0,0,0,0,1,0,0,0,0,1]);const q=mul4(S,m);for(let c=0;c<4;c++){q[c*4]+=sx*q[c*4+3];q[c*4+1]+=sy*q[c*4+3]}cam.m=q;cam.ox=sx;cam.oy=sy}
const toScr=p=>{const q=ndc(cam.m,p);return[(q[0]+1)/2*VW,(1-q[1])/2*VH]};
function toGround(x,y,h){const nx=((x/VW*2-1)-cam.ox)/cam.Z,ny=((1-y/VH*2)-cam.oy)/cam.Z,t=Math.tan(cam.f/2),as=VW/VH,d=[0,1,2].map(i=>cam.d[i]+cam.r[i]*nx*t*as+cam.u[i]*ny*t),k=((h||0)-cam.e[1])/d[1];return[cam.e[0]+d[0]*k,cam.e[2]+d[2]*k]}
const hAt=(x,z)=>SCN.H?SCN.H(x,z):0;

/* ---------- listes d'une image ---------- */
const IN={L:new Map(),buf:new Float32Array(20*1400),n:0};
/* ajoute un objet : place, cap, échelle, options {sx,sy,sz,rx,rz,t:[r,g,b],fl,ph,lv,em,fz} */
function inst(k,x,y,z,ry,s,o){
  o=o||{};let L=IN.L.get(k);if(!L){L=[];IN.L.set(k,L)}const c=Math.cos(ry),n=Math.sin(ry),X=s*(o.sx||1),Y=s*(o.sy||1),Z=s*(o.sz||1),cx=Math.cos(o.rx||0),sx=Math.sin(o.rx||0),cz=Math.cos(o.rz||0),sz=Math.sin(o.rz||0),t=o.t;
  L.push((c*cz+n*sx*sz)*X,(-c*sz+n*sx*cz)*Y,n*cx*Z,x,cx*sz*X,cx*cz*Y,-sx*Z,y,(-n*cz+c*sx*sz)*X,(n*sz+c*sx*cz)*Y,c*cx*Z,z,t?t[0]:1,t?t[1]:1,t?t[2]:1,o.fl||0,o.ph||0,o.lv?1:0,o.em===undefined?1:o.em,o.fz||0);
}
const SP={g:[],p:[],b:[]}; /* sol, particules, jauges */
/* forme k : voir SPR_F ; add 1 : lumière, 0 : matière */
const spr=(L,x,y,z,sx,sy,rot,k,p,c,a,add,q,near)=>L.push(x,y,z,sx,sy,rot,k,p,c[0],c[1],c[2],a,q||0,add,near||0,0);
const RB=[];
function rib(a,b,w,c,al,core,w2){ /* ruban lumineux entre deux points, face à l'écran */
  const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],s=nrm3(crs(d,cam.d)),W=w2===undefined?w:w2,p=(q,k,e)=>RB.push(q[0]+s[0]*k,q[1]+s[1]*k,q[2]+s[2]*k,c[0],c[1],c[2],al,e,core===undefined?1:core);
  p(a,-w,-1);p(a,w,1);p(b,-W,-1);p(b,-W,-1);p(a,w,1);p(b,W,1);
}
const PLs=[];const plight=(x,y,z,r,c,k)=>PLs.push([x,y,z,r*r,c[0]*k,c[1]*k,c[2]*k]);

/* ---------- dessin ---------- */
let sunV=[0,1,0];
function lightU(u,SM,b,T){
  gl.uniform1i(u.uSh,0);gl.uniform1i(u.uNz,2);if(u.uMk)gl.uniform1i(u.uMk,1);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform3fv(u.uSun,sunV);const c=hex(b.sun[0]);gl.uniform3f(u.uSunC,c[0]*b.sun[1],c[1]*b.sun[1],c[2]*b.sun[1]);const s=mulc(hex(b.sky[0]),b.sky[1]),g=mulc(hex(b.gnd[0]),b.gnd[1]);gl.uniform3fv(u.uSky,s);gl.uniform3fv(u.uGnd,g);gl.uniform3fv(u.uEye,cam.e);
  const E=SCN.isl.end;gl.uniform4f(u.uBm,E[0]+.5,E[1]+.5,VIS.beam,0);const k=b.spot*VIS.lamp;gl.uniform3f(u.uBmC,1*k,.86*k,.55*k);const P=new Float32Array(24),Q=new Float32Array(18);for(let i=0;i<6;i++){const l=PLs[i];if(l){P.set(l.slice(0,4),i*4);Q.set(l.slice(4),i*3)}else P[i*4+3]=1}gl.uniform4fv(u.uPL,P);gl.uniform3fv(u.uPC,Q);gl.uniform1f(u.uT,T);gl.uniform1f(u.uExp,b.ex);gl.uniform1f(u.uShO,1.15/shN);if(u.uRim){const r=mixc(s,[.7,.55,1],.35);gl.uniform3fv(u.uRim,r)}
}
const VIS={beam:0,lamp:1,grid:0,shake:0};
function drawInst(sh){
  for(const [k,r] of IN.R){const M=mesh(k);gl.bindVertexArray(M.a);gl.bindBuffer(gl.ARRAY_BUFFER,instB);for(let i=0;i<5;i++)gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,80,r[0]*80+i*16);gl.drawArraysInstanced(gl.TRIANGLES,0,M.n,r[1])}
  const p=SCN.props;gl.bindVertexArray(p.a);gl.bindBuffer(gl.ARRAY_BUFFER,instB);for(let i=0;i<5;i++)gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,80,i*16);gl.drawArraysInstanced(gl.TRIANGLES,0,p.n,1);
}
function packInst(){
  let n=1;for(const L of IN.L.values())n+=L.length/20;if(IN.buf.length<n*20)IN.buf=new Float32Array(n*30);const B=IN.buf;B.fill(0,0,20);B[0]=B[5]=B[10]=1;B[12]=B[13]=B[14]=1;B[18]=1;let o=1;IN.R=[];for(const [k,L] of IN.L){if(!L.length)continue;mesh(k);B.set(L,o*20);IN.R.push([k,[o,L.length/20]]);o+=L.length/20}
  gl.bindBuffer(gl.ARRAY_BUFFER,instB);gl.bufferData(gl.ARRAY_BUFFER,B.subarray(0,n*20),gl.DYNAMIC_DRAW);
}
function sprites(L,flat,depth,T){
  if(!L.length)return;const p=PR.spr;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,cam.m);gl.uniform3fv(p.u.uR,cam.r);gl.uniform3fv(p.u.uU,cam.u);gl.uniform1f(p.u.uFlat,flat?1:0);gl.uniform1f(p.u.uT,T);gl.uniform1i(p.u.uNz,2);if(depth)gl.enable(gl.DEPTH_TEST);else gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.disable(gl.CULL_FACE);
  gl.bindVertexArray(quadB);gl.bindBuffer(gl.ARRAY_BUFFER,sprB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length/16);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
}
function sunFor(yaw){const b=SCN.b.sun[2]||[-.55,1.05,.42],c=Math.cos(yaw),s=Math.sin(yaw);return nrm3([b[0]*c+(-b[2])*s*-1*-1,b[1],b[0]*s+b[2]*c])}
function draw(T,q){
  if(!gl||lost)return;const b=SCN.b,W=cv.width,Hh=cv.height;packInst();shadowTarget(QUAL[q].sh);sunV=sunFor(cam.yaw);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mkT);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,nzT);
  /* ombres */
  const c=[GW/2,0,GH/2],f=mulc(sunV,-1),V=look([c[0]+sunV[0]*20,sunV[1]*20,c[2]+sunV[2]*20],f,[0,0,-1]);let ax=0,ay=0;for(const x of [-1.2,GW+1.2])for(const z of [-1.2,GH+1.2])for(const y of [-.3,1.6]){const p=[x,y,z],m=V.m;ax=Math.max(ax,Math.abs(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12]));ay=Math.max(ay,Math.abs(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13]))}
  const SM=mul4(new Float32Array([1/ax,0,0,0,0,1/ay,0,0,0,0,-2/36,0,0,0,-(38+2)/36,1]),V.m);
  gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,shN,shN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
  gl.useProgram(PR.sh.p);gl.uniformMatrix4fv(PR.sh.u.uVP,false,SM);gl.uniform1f(PR.sh.u.uT,T);drawInst(true);gl.useProgram(PR.tsh.p);gl.uniformMatrix4fv(PR.tsh.u.uVP,false,SM);gl.bindVertexArray(terr.a);gl.drawElements(gl.TRIANGLES,terr.n,gl.UNSIGNED_SHORT,0);gl.disable(gl.POLYGON_OFFSET_FILL);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Hh);const s=mulc(hex(b.sea[2]),.5);gl.clearColor(s[0],s[1],s[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);
  /* terrain */
  let u=PR.ter.u;gl.useProgram(PR.ter.p);gl.uniformMatrix4fv(u.uVP,false,cam.m);lightU(u,SM,b,T);const MR=[-PAD,-PAD,1/(GW+PAD*2),1/(GH+PAD*2)];gl.uniform4fv(u.uMR,MR);const set=(k,h)=>gl.uniform3fv(u[k],hex(h));set('uG0',b.g[0]);set('uG1',b.g[1]);set('uP0',b.p[0]);set('uP1',b.p[1]);set('uQ0',b.ps[0]);set('uQ1',b.ps[1]);set('uSd',b.s);set('uRk',b.k);gl.uniform1f(u.uLava,b.lava?1:0);gl.uniform1f(u.uGrid,VIS.grid);gl.uniform1f(u.uSnow,b===BIO.nei?1:0);gl.bindVertexArray(terr.a);gl.drawElements(gl.TRIANGLES,terr.n,gl.UNSIGNED_SHORT,0);
  /* mer */
  u=PR.sea.u;gl.useProgram(PR.sea.p);gl.uniformMatrix4fv(u.uVP,false,cam.m);lightU(u,SM,b,T);gl.uniform4fv(u.uMR,MR);gl.uniform3fv(u.uS0,hex(b.sea[0]));gl.uniform3fv(u.uS1,hex(b.sea[1]));gl.uniform3fv(u.uS2,hex(b.sea[2]));gl.uniform3fv(u.uFo,hex(b.foam));gl.uniform1f(u.uLava,b.lava?1:0);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.bindVertexArray(seaB);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);
  sprites(SP.g,true,false,T);
  /* objets */
  gl.enable(gl.CULL_FACE);u=PR.obj.u;gl.useProgram(PR.obj.p);gl.uniformMatrix4fv(u.uVP,false,cam.m);lightU(u,SM,b,T);drawInst();gl.disable(gl.CULL_FACE);
  /* rubans, particules, jauges */
  if(RB.length){gl.useProgram(PR.rib.p);gl.uniformMatrix4fv(PR.rib.u.uVP,false,cam.m);gl.bindVertexArray(ribV);gl.bindBuffer(gl.ARRAY_BUFFER,ribB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(RB),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,RB.length/9);gl.depthMask(true);gl.disable(gl.BLEND)}
  sprites(SP.p,false,true,T);sprites(SP.b,false,false,T);gl.bindVertexArray(null);
}
function clearLists(){for(const L of IN.L.values())L.length=0;SP.g.length=SP.p.length=SP.b.length=RB.length=PLs.length=0}
/* ---------- icônes : les vrais modèles, dessinés une fois ---------- */
const ICON={};
function icon(key,parts,o){ /* parts : [maillage, y] */
  if(ICON[key])return ICON[key];if(!gl)return'';o=o||{};const N=256;
  if(!icF){icF={f:gl.createFramebuffer(),t:gl.createTexture(),d:gl.createRenderbuffer()};gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,icF.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindRenderbuffer(gl.RENDERBUFFER,icF.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,N,N);gl.bindFramebuffer(gl.FRAMEBUFFER,icF.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,icF.t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,icF.d)}
  const sb=SCN.b,sm=cam.m,sy=Object.assign({},cam),vw=VW,vh=VH,spl=PLs.splice(0);SCN.b=BIO.pre;shadowTarget(shN||1024);const keep=[...IN.L].map(([k,L])=>[k,L.slice()]);for(const L of IN.L.values())L.length=0;const ry=o.ry===undefined?.55:o.ry;for(const [k,y] of parts)inst(k,100,y||0,100,ry,1,{lv:o.lv});
  VW=VH=1;const h=o.h||1.3;Object.assign(cam,{yaw:0,pitch:o.p||.42,f:.3,D:h*3.9,T:[100,h*.44,100],Z:1,sx:0,sy:0,px:0,py:0});camSet();packInst();gl.bindFramebuffer(gl.FRAMEBUFFER,icF.f);gl.viewport(0,0,N,N);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.disable(gl.BLEND);
  sunV=nrm3([-.6,1,.7]);const u=PR.obj.u;gl.useProgram(PR.obj.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shT);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,nzT);gl.uniformMatrix4fv(u.uVP,false,cam.m);const bs=VIS.lamp;VIS.lamp=0;lightU(u,new Float32Array([0,0,0,0,0,0,0,0,0,0,0,0,9,9,9,1]),BIO.pre,0);VIS.lamp=bs;
  for(const [k,r] of IN.R){const M=mesh(k);gl.bindVertexArray(M.a);gl.bindBuffer(gl.ARRAY_BUFFER,instB);for(let i=0;i<5;i++)gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,80,r[0]*80+i*16);gl.drawArraysInstanced(gl.TRIANGLES,0,M.n,r[1])}
  const px=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.CULL_FACE);gl.bindVertexArray(null);
  const a=document.createElement('canvas');a.width=a.height=N;const g=a.getContext('2d'),im=g.createImageData(N,N);for(let y=0;y<N;y++)im.data.set(px.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4);g.putImageData(im,0,0);const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(a,0,0,128,128);
  SCN.b=sb;VW=vw;VH=vh;Object.assign(cam,sy);cam.m=sm;for(const L of IN.L.values())L.length=0;for(const [k,L] of keep)IN.L.set(k,L);PLs.push(...spl);return ICON[key]=c.toDataURL();
}
const towerIcon=(k,lv)=>{const M=mesh(`t:${k}:${lv||0}`),P=[[`t:${k}:${lv||0}`,0]];if(MESH[`h:${k}:${lv||0}`])P.push([`h:${k}:${lv||0}`,M.hy]);return icon(`t${k}${lv||0}`,P,{h:k==='garde'?1.3:M.hy+.72})};
const foeIcon=k=>icon('f'+k,[[`f:${k}`,0]],{h:{nuee:.5,colosse:1.05,b6:1.15,b4:1.15,b5:1,lueur:.85,spectre:.85,egide:.8,couveuse:.85,b2:.85,phalene:.62,carapace:.72,b3:.85,vif:.62}[k]||.7,lv:1,ry:.5});
const manIcon=k=>icon('m'+k,[[`m:${k}`,0]],{h:.66,ry:.45});

/* ==================== 7. préférences, sons et musique ==================== */
let CT=null;
const PREF='casse-tete.brume';
let pref={vol:.7,mus:.45,q:'haute',ls:0,st:{},up:{},seen:{},diff:'normal',fin:{},jour:null,tuto:0,last:0,shk:1},SAVE=null;
try{const o=JSON.parse(localStorage.getItem(PREF)||'{}');Object.assign(pref,o.pref||{});SAVE=o.save||null}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify({pref,save:SAVE}))}catch(e){}};
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
let ac=null,mast=null,musG=null,nbuf=null;const lastS={};
function audio(){
  if(!pref.vol&&!pref.mus)return;
  try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.connect(ac.destination);mast=ac.createGain();mast.connect(c);musG=ac.createGain();musG.connect(c);nbuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}mast.gain.value=pref.vol*.8;musG.gain.value=pref.mus*.5;if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}
}
function tone1(f,v,t,ty,f2,dly,out){const T=ac.currentTime+(dly||0),o=ac.createOscillator(),g=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(f2,T+t);g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(v,T+.006);g.gain.exponentialRampToValueAtTime(.0001,T+t);o.connect(g);g.connect(out||mast);o.start(T);o.stop(T+t+.02)}
function puff(f,q,v,t,ty,f2,dly,out){const T=ac.currentTime+(dly||0),s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;b.type=ty||'bandpass';b.frequency.setValueAtTime(f,T);if(f2)b.frequency.exponentialRampToValueAtTime(f2,T+t);b.Q.value=q;g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.0001,T+t);s.connect(b);b.connect(g);g.connect(out||mast);s.start(T,Math.random()*.5);s.stop(T+t+.02)}
function snd(k,gap){
  if(!ac||!pref.vol||ac.state!=='running')return;const n=ac.currentTime;if(lastS[k]&&n-lastS[k]<(gap||.06))return;lastS[k]=n;const r=.94+Math.random()*.12;
  switch(k){
    case'bow':puff(2600*r,1.2,.14,.07,'bandpass',900);tone1(330*r,.06,.06,'triangle',180);break;
    case'snipe':puff(1800,.8,.34,.2,'bandpass',300);tone1(190*r,.2,.18,'triangle',70);break;
    case'boom0':tone1(130*r,.3,.16,'sine',52);puff(700,.7,.24,.14,'lowpass',160);break;
    case'boom':tone1(92*r,.42,.3,'sine',34);puff(900,.6,.42,.34,'lowpass',90);break;
    case'orb0':tone1(880*r,.08,.2,'sine',1500);tone1(1320*r,.04,.16,'triangle',700);break;
    case'zap':puff(3600*r,.9,.2,.11,'highpass',1800);tone1(1500*r,.06,.09,'sawtooth',180);break;
    case'nova':puff(5200,1.4,.07,.3,'bandpass',1500);tone1(1760*r,.035,.3,'sine',900);break;
    case'clash':tone1(2200*r,.05,.06,'square',1500);puff(4200,2,.06,.05);break;
    case'die':tone1(300*r,.09,.13,'triangle',90);puff(900,1,.07,.1,'bandpass',300);break;
    case'coin':tone1(1560,.05,.07,'triangle');tone1(2080,.05,.12,'triangle',0,.05);break;
    case'build':tone1(140,.28,.12,'sine',80);puff(1200,.8,.2,.08);tone1(523,.09,.16,'triangle',0,.07);tone1(784,.09,.22,'triangle',0,.13);break;
    case'up':[523,659,784,1047].forEach((f,i)=>tone1(f,.09,.22,'triangle',0,i*.055));break;
    case'sell':tone1(700,.08,.1,'triangle',420);tone1(1400,.05,.1,'triangle',0,.08);break;
    case'no':tone1(190,.12,.14,'square',150);break;
    case'click':tone1(900,.04,.035,'triangle',600);break;
    case'wave':[196,262].forEach((f,i)=>{tone1(f,.2,.7,'sawtooth',0,i*.18);tone1(f*1.005,.12,.7,'square',0,i*.18)});break;
    case'clear':[659,784,988].forEach((f,i)=>tone1(f,.08,.3,'triangle',0,i*.08));break;
    case'leak':tone1(220,.3,.5,'sawtooth',90);tone1(110,.3,.5,'sine',60);break;
    case'rai':tone1(220,.2,2.6,'sawtooth',440);tone1(880,.07,2.6,'sine',1760);puff(2400,.7,.16,2.6,'bandpass',5200);break;
    case'mil':[392,523].forEach((f,i)=>tone1(f,.12,.2,'square',0,i*.1));break;
    case'tps':tone1(1400,.13,1.3,'sine',160);tone1(700,.12,1.3,'triangle',80);break;
    case'roar':tone1(95,.4,.9,'sawtooth',42);puff(420,.9,.4,.9,'lowpass',110);break;
    case'heal':tone1(990,.035,.3,'sine',1480);break;
    case'shb':puff(5200,1.5,.14,.22,'highpass');tone1(2600,.05,.2,'triangle',1100);break;
    case'lvl':[784,988,1175,1568].forEach((f,i)=>tone1(f,.07,.3,'triangle',0,i*.06));break;
    case'pow':tone1(1175,.06,.25,'sine');tone1(1760,.05,.35,'sine',0,.09);break;
    case'win':[523,659,784,1047,784,1047,1319].forEach((f,i)=>{tone1(f,.13,.5,'triangle',0,i*.13);tone1(f/2,.08,.5,'sine',0,i*.13)});break;
    case'lose':[392,349,311,262].forEach((f,i)=>tone1(f,.14,.7,'triangle',0,i*.24));break;
    case'star':tone1(1047,.12,.4,'triangle');tone1(1568,.09,.5,'triangle',0,.07);break;
  }
}
/* musique composée à la volée : basse, harpe et nappe ; tambours quand la brume avance */
const SONGS={pre:{r:48,s:[0,2,4,7,9],c:[0,5,-3,-5],b:96},aut:{r:45,s:[0,3,5,7,10],c:[0,-4,3,-2],b:88},sab:{r:50,s:[0,1,4,5,7,8],c:[0,1,0,-2],b:104},nei:{r:47,s:[0,2,3,7,8],c:[0,-4,-2,-5],b:80},nui:{r:45,s:[0,2,3,7,10],c:[0,-4,-7,-2],b:76},vol:{r:43,s:[0,1,3,7,8],c:[0,1,-4,-2],b:112}};
const mus={on:false,t:0,i:0,b:'pre',hot:0,R:Math.random};
const mf=n=>440*Math.pow(2,(n-69)/12);
function musTick(){
  if(!ac||ac.state!=='running'||!pref.mus||!mus.on)return;const S=SONGS[mus.b],q=60/S.b/4;if(mus.t<ac.currentTime)mus.t=ac.currentTime+.06;
  while(mus.t<ac.currentTime+.28){
    const i=mus.i,d=mus.t-ac.currentTime,bar=(i>>4)%S.c.length,st=i&15,root=S.r+S.c[bar],hot=mus.hot,o=musG;
    if(st===0){for(const k of [0,7,12,16-(S.s.includes(3)?1:0)])tone1(mf(root+12+k),.045,q*17,'triangle',0,d,o);tone1(mf(root-12),.2,q*7,'sine',0,d,o)}
    if(st===8||hot&&(st===6||st===14))tone1(mf(root-12+(st===8?7:0)),.15,q*3,'sine',0,d,o);
    const pat=[1,0,.5,0,.8,0,.5,.3,.9,0,.4,0,.8,0,.6,.3][st];if(mus.R()<pat*(hot?.95:.7)){const n=S.s[Math.floor(mus.R()*S.s.length)],oc=mus.R()<.35?36:24;tone1(mf(S.r+n+oc+(S.c[bar]%12===0?0:0)),.07,.7,'triangle',0,d,o);tone1(mf(S.r+n+oc+12),.016,.45,'sine',0,d,o)}
    if(hot){if(st%8===0||st===10)tone1(105,.34,.16,'sine',44,d,o);if(st%8===4)puff(1700,.7,.15,.11,'bandpass',900,d,o);if(st%2===0)puff(8200,1,.03,.03,'highpass',0,d,o)}
    mus.t+=q;mus.i++}
}

/* ==================== 8. écrans et affichage ==================== */
let root=null,scr=null,hud=null,shown='title',phase='title',W=null,G=null,rot=false,raf=0,lastT=0,clock=0,acc=0,speed=1,hold=false,seen=0,slowF=0;
const $=(q,e)=>(e||root).querySelector(q),$$=(q,e)=>[...(e||root).querySelectorAll(q)];
const alive=()=>CT.view==='game'&&CT.S&&CT.S.g==='brume';
const nf=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f'),pl=(n,w)=>`${nf(n)} ${w}${n>1?'s':''}`;
const sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I={menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>',heart:'<path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20z" fill="#ff6b6b" stroke="none"/>',coin:'<circle cx="12" cy="12" r="8.500" fill="#ffc94d" stroke="#b97a12" stroke-width="2"/><path d="M12 8v8" stroke="#b97a12" stroke-width="2.400"/>',wave:'<path d="M3 9c3-4 6 4 9 0s6 4 9 0M3 16c3-4 6 4 9 0s6 4 9 0"/>',back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',star:'<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100 6.400 20.200l1.200-6.300L3 9.600l6.300-.8z" fill="currentColor" stroke="none"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',land:'<rect x="3" y="7" width="18" height="10" rx="2.500"/><path d="M17 12h.01"/>',aim:'<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',flag:'<path d="M6 21V4M6 5h11l-3 4 3 4H6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  rai:'<path d="M12 2v20M7 22h10M8 4l4-2 4 2"/><path d="M5 9l3 1M19 9l-3 1M4 15l3-1M20 15l-3-1"/>',mil:'<circle cx="8" cy="7" r="3"/><circle cx="16" cy="7" r="3"/><path d="M3 20c0-5 2-8 5-8s5 3 5 8M12.500 13.500c.9-1 2-1.500 3.500-1.500 3 0 5 3 5 8"/>',tps:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'};
const ico=k=>sv(I[k]);
/* étoiles et progression */
const DK=Object.keys(DIFF),starsAt=m=>{const s=pref.st[m]||[0,0,0];return Math.max(...s)},hardAt=m=>(pref.st[m]||[0,0,0])[2]>0;
const totalStars=()=>MAPS.reduce((a,_,m)=>a+starsAt(m)+(hardAt(m)?1:0),0),spent=()=>SHOP.reduce((a,[k])=>{const n=pref.up[k]||0;return a+n*(n+1)/2},0);
const openMap=m=>m===0||starsAt(m-1)>0;
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function daily(){const d=day(),r=rng(d*13+7);r();const m=r()*12|0,K=Object.keys(MODS),a=K[r()*K.length|0];let b=a;const clash={riche:'pauvre',pauvre:'riche',court:'long',long:'court'};while(b===a||clash[a]===b)b=K[r()*K.length|0];return{d,m,mods:[a,b],seed:d%100000}}
const cho={m:0,mode:'camp'};
const stars=(n,of)=>`<span class="phr-st" role="img" aria-label="${n} sur ${of||3}">${[0,1,2].slice(0,of||3).map(i=>`<i class="${i<n?'on':''}">${ico('star')}</i>`).join('')}</span>`;
const b=(x,t,c)=>`<button class="phr-b ${c||'lt'}" data-act="g" data-x="${x}">${t}</button>`;
const head=(t,x)=>`<div class="phr-hd"><button class="phr-i" data-act="g" data-x="${x||'title'}" aria-label="Retour">${ico('back')}</button><h3>${t}</h3></div>`;
const seg=(k,v,L)=>`<div class="phr-seg" role="group">${L.map(([a,n])=>`<button data-act="g" data-x="set-${k}-${a}" aria-pressed="${String(a)===String(v)}">${n}</button>`).join('')}</div>`;
const SCREENS={
  title(){const q=daily(),jb=pref.jour&&pref.jour.d===q.d?pref.jour.w:0,n=totalStars();return`<button class="phr-i phr-x" data-act="home" aria-label="Retour aux jeux">${ico('back')}</button><button class="phr-i phr-xl" data-act="g" data-x="ls" aria-pressed="${!!pref.ls}" aria-label="Paysage">${ico('land')}</button><div class="phr-home"><h2>Le Dernier Phare</h2><p class="phr-sub">La brume avance. Gardez la lumière.</p><div class="phr-gap"></div>
    ${SAVE?b('resume-save',`Reprendre<small>${MAPS[SAVE.o.m].n} · vague ${SAVE.w+1}</small>`,'pri'):''}${b('camp',`Campagne<small>${(n=>`${n} île${n>1?'s':''} sauvée${n>1?'s':''} sur 12`)(MAPS.filter((_,m)=>starsAt(m)).length)}</small>`,SAVE?'lt':'pri')}
    <div class="phr-two">${b('fin','Sans fin<small>Tenir le plus longtemps</small>')}${b('jour',`Défi du jour<small>${jb?`Record : vague ${jb}`:MAPS[q.m].n}</small>`)}</div>
    <div class="phr-two">${b('atelier',`Atelier<small>${pl(n-spent(),'étoile')} à dépenser</small>`)}${b('foes','Créatures<small>Forces et faiblesses</small>')}</div>
    <div class="phr-two">${b('settings','Réglages','txt')}${b('help','Comment jouer','txt')}</div></div>`},
  map(){const m=cho.m,M=MAPS[m],fin=cho.mode==='fin',jour=cho.mode==='jour',ok=fin?starsAt(m)>0:openMap(m)||jour,s=pref.st[m]||[0,0,0],q=daily();
    return`<div class="phr-map"><div class="phr-hd"><button class="phr-i" data-act="g" data-x="title" aria-label="Retour">${ico('back')}</button><h3>${jour?'Défi du jour':fin?'Sans fin':'Campagne'}</h3><span class="phr-tot">${ico('star')}${totalStars()}</span></div><div class="phr-gap"></div>
    <div class="phr-card phr-mc">${jour?'':`<div class="phr-nav"><button class="phr-i" data-act="g" data-x="prev" aria-label="Île précédente" ${m?'':'disabled'}>${ico('back')}</button><div><small>Île ${m+1} sur 12</small><b>${M.n}</b></div><button class="phr-i" data-act="g" data-x="nextm" aria-label="Île suivante" ${m<11?'':'disabled'}>${ico('next')}</button></div>`}
    ${jour?`<div class="phr-nav one"><div><small>Vagues sans fin, la même île pour tous aujourd’hui</small><b>${M.n}</b></div></div><ul class="phr-mods">${q.mods.map(k=>`<li><b>${MODS[k][0]}</b>${MODS[k][1]}</li>`).join('')}</ul>${b('play','Relever le défi','pri')}<p class="phr-k">${pref.jour&&pref.jour.d===q.d?`Votre record aujourd’hui : vague ${pref.jour.w}`:'Pas encore joué aujourd’hui'}</p>`
    :!ok?`<p class="phr-k">${ico('lock')} ${fin?'Sauvez d’abord cette île dans la campagne.':`Sauvez d’abord ${MAPS[m-1].n}.`}</p>`
    :fin?`<p class="phr-k">${pref.fin[m]?`Record : vague ${pref.fin[m]}`:'Pas encore de record'}</p>${b('play','Jouer','pri')}`
    :`<div class="phr-df" role="group" aria-label="Difficulté">${DK.map((d,i)=>`<button data-act="g" data-x="set-diff-${d}" aria-pressed="${pref.diff===d}"><span>${DIFF[d].n}</span>${stars(s[i])}</button>`).join('')}</div><p class="phr-k">${M.nw} vagues${M.boss?` · au bout : ${FOES[M.boss].n}`:''}</p>${b('play','Défendre l’île','pri')}`}</div></div>`},
  atelier(){const f=totalStars()-spent();return`<div class="phr-card">${head('Atelier')}<p>Chaque étoile gagnée renforce toutes vos défenses. <b class="phr-gold">${pl(f,'étoile')} à dépenser</b></p><div class="phr-shop">${SHOP.map(([k,n,d,v])=>{const l=pref.up[k]||0,c=l+1;return`<div><div><b>${n}</b><span>${d}${l?` <em>${v(l)}</em>`:''}</span></div><span class="phr-pip">${[0,1,2].map(i=>`<i class="${i<l?'on':''}"></i>`).join('')}</span><button class="phr-b ${l<3&&f>=c?'pri':'lt'}" data-act="g" data-x="buy-${k}" ${l>=3||f<c?'disabled':''} aria-label="${n}, niveau ${Math.min(3,l+1)}">${l>=3?'Max':`${c} ${ico('star')}`}</button></div>`}).join('')}</div>${spent()?b('respec','Tout reprendre et répartir autrement','txt'):''}</div>`},
  foes(){const c=cho.f&&FOES[cho.f];return`<div class="phr-card">${head('Créatures',W&&phase==='play'?'pause':'title')}${c?`<div class="phr-foe"><img src="${foeIcon(cho.f)}" alt=""><div><b>${c.n}</b><p>${c.x}</p><small>${c.air?'Vole · ':''}${c.v>1.5?'très rapide':c.v>1?'rapide':c.v>.7?'allure normale':'lente'}${c.ar?` · armure ${Math.round(c.ar*100)} %`:''}${c.mr?` · résiste à la magie à ${Math.round(c.mr*100)} %`:''}</small></div></div>`:'<p>Touchez une créature déjà rencontrée.</p>'}<div class="phr-fg">${FK.map(k=>{const s=pref.seen[k];return`<button data-act="g" data-x="${s?'foe-'+k:'foe0'}" aria-pressed="${cho.f===k}" class="${s?'':'no'}" aria-label="${s?FOES[k].n:'Inconnue'}"><img src="${foeIcon(k)}" alt=""></button>`}).join('')}</div></div>`},
  settings(){return`<div class="phr-card">${head('Réglages',W&&phase==='play'?'pause':'title')}<label class="phr-f">Effets<output>${Math.round(pref.vol*100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(pref.vol*100)}" data-ps="vol"></label><label class="phr-f">Musique<output>${Math.round(pref.mus*100)} %</output><input type="range" min="0" max="100" step="5" value="${Math.round(pref.mus*100)}" data-ps="mus"></label>
    <div class="phr-f">Image${seg('ls',pref.ls,[[0,'Portrait'],[1,'Paysage']])}</div><div class="phr-f">Finesse${seg('q',pref.q,[['haute','Haute'],['moyenne','Moyenne'],['basse','Économe']])}</div><div class="phr-f">Secousses${seg('shk',pref.shk,[[1,'Oui'],[0,'Non']])}</div></div>`},
  help(){return`<div class="phr-card">${head('Comment jouer',W&&phase==='play'?'pause':'title')}<ul><li><b>Construire.</b> Faites glisser une tour sur l’île, ou touchez-la puis touchez une case. Les buttes augmentent la portée.</li><li><b>Améliorer.</b> Touchez une tour. Après le niveau 3, choisissez une spécialisation.</li><li><b>Choisir la bonne arme.</b> Armure : Prisme et Foudre. Spectres : Baliste et Mortier. Volants : tout sauf Mortier et Caserne.</li><li><b>Naïa.</b> Touchez-la, puis l’endroit où l’envoyer. Elle gagne des niveaux pendant la bataille.</li><li><b>Pouvoirs.</b> Gratuits : ils se rechargent seuls.</li><li><b>Aller plus vite.</b> Appeler une vague en avance rapporte de l’or. La pause permet de construire tranquillement.</li><li><b>Zoom.</b> Écartez deux doigts.</li></ul></div>`},
  pause(){return`<div class="phr-card mid"><h3>Pause</h3><p class="phr-k">${MAPS[W.m].n} · vague ${W.wave}${W.nw<1e6?` sur ${W.nw}`:''}</p><div class="phr-col">${b('resume','Continuer','pri')}${b('foes','Créatures')}${b('settings','Réglages')}${b('help','Comment jouer')}${b('restart','Recommencer')}${b('quit','Quitter','txt')}</div><p class="phr-k">${W.o.mode==='jour'?'':'Votre défense est gardée : vous la reprendrez à la dernière accalmie.'}</p></div>`},
  over(){const w=W.over>0,o=W.o,s=w?starsOf(W):0,camp=o.mode==='camp';return`<div class="phr-card mid"><h3 class="${w?'ok':''}">${w?'Île sauvée':camp?'La lumière s’est éteinte':`Vague ${W.wave}`}</h3>${w?`<div class="phr-big">${stars(s)}</div>`:''}
    <p>${w?`${pl(W.lives,'vie')} sur ${W.max}, ${pl(W.kills,'créature')} dissipée${W.kills>1?'s':''}.`:camp?`Vague ${W.wave} sur ${W.nw}. ${tip()}`:W.rec?'Nouveau record !':`${pl(W.kills,'créature')} dissipée${W.kills>1?'s':''}. Record : vague ${o.mode==='jour'?pref.jour.w:pref.fin[o.m]}.`}</p>${W.newStars?`<p class="phr-gold">${pl(W.newStars,'étoile')} de plus pour l’atelier</p>`:''}
    <div class="phr-col">${w&&o.m<11?b('go-next',`Île suivante : ${MAPS[o.m+1].n}`,'pri'):''}${b('restart',w?'Rejouer':'Réessayer',w&&o.m<11?'lt':'pri')}${camp&&totalStars()>spent()?b('atelier','Atelier'):''}${b('title','Menu','txt')}</div></div>`},
  no3d:()=>`<div class="phr-card mid"><h3>3D indisponible</h3><p>Ce jeu a besoin de WebGL 2, que ce navigateur ne propose pas ou a coupé. Mettez l’appareil à jour, ou essayez un autre navigateur.</p></div>`
};
const tip=()=>{const k={carapace:'Contre les carapaces, misez sur le Prisme ou la Foudre.',phalene:'Les volants ignorent mortiers et gardes : ajoutez des balistes.',spectre:'Les spectres craignent les flèches et les obus.',vif:'Le Givre arrête net les créatures rapides.',colosse:'Ralentissez le Colosse et concentrez les tirs.',nuee:'Contre les nuées, un Mortier ou la Foudre.'}[W.killer];return k||'Renforcez les virages : une tour y tire plus longtemps.'};
function show(n){shown=n;scr.innerHTML=n?SCREENS[n]():'';scr.hidden=!n;scr.dataset.n=n;scr.scrollTop=0;hud.hidden=phase!=='play'||n==='over'||n==='no3d'?true:!!n}
let toastT=0;
function toast(a,t,img,ms){const e=$('#phr-toast');e.innerHTML=`${img?`<img src="${img}" alt="">`:''}<div>${a?`<b>${a}</b>`:''}${t?`<span>${t}</span>`:''}</div>`;e.classList.toggle('im',!!img);e.classList.remove('on');void e.offsetWidth;e.style.setProperty('--ms',(ms||2400)+'ms');e.classList.add('on')}
function note(t){const e=$('#phr-note');if(e.dataset.t===t)return;e.dataset.t=t;e.textContent=t;e.hidden=!t}
/* ---------- bandeau, tiroir des tours ---------- */
let sel=null,ghost=null,hudK='',trayK='',callK='';
function hudUp(force){
  if(!W)return;const k=[W.lives,W.gold,W.wave,speed,hold].join();if(force||k!==hudK){const old=hudK.split(',');hudK=k;$('#phr-l').textContent=W.lives;$('#phr-o').textContent=nf(W.gold);$('#phr-w').textContent=W.nw<1e6?`${W.wave}/${W.nw}`:W.wave;const s=$('#phr-sp');s.textContent='×'+speed;s.setAttribute('aria-pressed',speed>1);const h=$('#phr-ho');h.innerHTML=ico(hold?'play':'pause');h.setAttribute('aria-pressed',hold);h.setAttribute('aria-label',hold?'Reprendre le temps':'Arrêter le temps');if(old[0]&&+old[0]>W.lives){const e=$('.phr-lv');e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}}
  tray(force);calls(force);if(!sel)note(tutoNote());
  W.cd.forEach((c,i)=>{const e=$$('.phr-pw')[i],f=c/(POW[i].cd*W.cm);e.style.setProperty('--c',f.toFixed(3));e.classList.toggle('rdy',c<=0);e.setAttribute('aria-pressed',!!(sel&&sel.pow===i))});
  const h=W.hero,e=$('.phr-he');e.style.setProperty('--h',(h.dead>0?1-h.dead/16:h.hp/h.max).toFixed(3));e.classList.toggle('off',h.dead>0);e.setAttribute('aria-pressed',!!(sel&&sel.hero));const l=$('.phr-he i');if(l.textContent!==String(h.lv))l.textContent=h.lv;
}
function calls(force){
  const wait=W.timer>0||W.wave===0,n=Math.ceil(Math.max(0,W.timer)),e=early(W),k=[W.wave,wait,n,W.over].join();if(k===callK&&!force)return;const wv=callK.split(',')[0]!==String(W.wave)||force;callK=k;const c=$('#phr-call');const can=!W.over&&W.wave<W.nw&&(wait);
  c.hidden=!can;if(can)c.innerHTML=W.wave===0?`<b>Lancer la vague</b>`:`<b>Vague ${W.wave+1}</b><span>${n} s · +${e} or</span>`;
  const p=$('#phr-pre');p.hidden=!can;if(can&&(wv||!p.innerHTML)){const L=Object.entries(preview(W));p.innerHTML=L.slice(0,4).map(([q,m])=>`<button data-act="g" data-x="info-${q}" aria-label="${m} ${FOES[q].n}"><img src="${foeIcon(q)}" alt=""><i>${m}</i></button>`).join('')}
}
const effect=(k,lv)=>{const s=lv<3?TOWERS[k].lv[lv]:TOWERS[k].ab[lv-3];return s};
function tray(force){
  const t=sel&&sel.t,o=t?nexts(W,t).map(l=>W.gold>=costOf(W,t.k,l)).join(''):TK.map(k=>W.gold>=costOf(W,k,0)?1:0).join('');const k=t?['t',t.id,t.lv,o,t.pri,sel.rally,refund(W,t),W.gold<0].join():['c',sel&&sel.card,sel&&sel.tile,o].join();if(k===trayK&&!force)return;trayK=k;const e=$('#phr-tray');
  e.classList.toggle('sel',!!t);
  if(!t){e.innerHTML=`<div class="phr-cards">${TK.map((q,i)=>{const c=costOf(W,q,0);if(i>=W.lvT)return`<div class="phr-c lock" role="img" aria-label="${TOWERS[q].n}, plus tard"><img src="${towerIcon(q,0)}" alt=""><span>${ico('lock')}</span></div>`;return`<button class="phr-c ${W.gold>=c?'':'poor'}" data-c="${q}" aria-pressed="${!!(sel&&sel.card===q)}" aria-label="${TOWERS[q].n}, ${c} or"><img src="${towerIcon(q,0)}" alt="" draggable="false"><span>${c}</span></button>`}).join('')}</div>`;
    note(sel&&sel.card?`${TOWERS[sel.card].n} : ${TOWERS[sel.card].d}`:sel&&sel.tile?'Quelle tour ici ?':tutoNote());return}
  const s=statOf(t),T=TOWERS[t.k],N=nexts(W,t),nm=t.lv<3?`${T.n} ${t.lv+1}`:T.ab[t.lv-3].n;note(sel.rally?'Touchez le chemin, dans le cercle':'');
  const dd=(a,c,u)=>c&&Math.abs(c-a)>.001?`<em>${u(a)} → ${u(c)}</em>`:'';
  const line=l=>{const q=effect(t.k,l),L=[];if(t.k==='garde')L.push(`Vie ${s.hp} → ${q.hp}`,q.q>s.q?`${q.q} gardes`:`Dégâts ${s.d} → ${q.d}`);else{L.push(`Dégâts ${s.d} → ${q.d}`);if(q.sl)L[0]=`Froid ${Math.round(s.sl*100)} → ${Math.round(q.sl*100)} %`;L.push(`Portée ${String(s.g).replace('.',',')} → ${String(q.g).replace('.',',')}`)}return L.join('<br>')};
  e.innerHTML=`<div class="phr-tp"><div class="phr-tn"><img src="${towerIcon(t.k,t.lv)}" alt=""><div><b>${nm}</b><small>${t.k==='garde'?`${s.q} gardes · vie ${s.hp}`:`Dégâts ${s.d}${s.n2?` × ${s.n2}`:''} · portée ${String(s.g).replace('.',',')}`}${t.hi?' · butte':''}</small></div><button class="phr-i sm" data-act="g" data-x="desel" aria-label="Fermer">${ico('x')}</button></div>
  <div class="phr-up ${N.length>1?'two':''}">${N.length?N.map(l=>{const c=costOf(W,t.k,l),sp=l>2;return`<button data-act="g" data-x="up-${l}" class="${W.gold>=c?'':'poor'}">${sp?`<b>${T.ab[l-3].n}</b><span>${T.ab[l-3].x}</span>`:`<b>Niveau ${l+1}</b><span>${line(l)}</span>`}<i>${ico('coin')}${c}</i></button>`}).join(''):`<p>${t.lv>2?T.ab[t.lv-3].x:W.mx<4?'Niveau maximal sur cette île.':''}</p>`}</div>
  <div class="phr-ta">${t.k==='garde'?`<button class="phr-b lt" data-act="g" data-x="rally" aria-pressed="${!!sel.rally}">${ico('flag')}Ralliement</button>`:t.k==='givre'?'':`<button class="phr-b lt" data-act="g" data-x="pri" aria-label="Cible">${ico('aim')}${PRI.find(p=>p[0]===(t.pri||s.pri||'avant'))[1]}</button>`}<button class="phr-b lt" data-act="g" data-x="sell">Vendre +${refund(W,t)}</button></div></div>`;
}
function choose(s){sel=s;ghost=null;VIS.gridT=s&&(s.card||s.tile)?1:0;trayK='';hudUp();layout()}
/* premiers pas, sur la première île */
function tutoNote(){if(!W||W.m!==0||pref.tuto>=4||W.o.mode!=='camp')return'';const n=W.tw.length;
  if(n===0)return'Faites glisser la Baliste sur une case près du chemin';if(W.wave===0)return n<2?'Bien. Posez-en une autre, puis lancez la vague':'Lancez la vague quand vous êtes prêt';
  if(pref.tuto<2&&W.wave>=1&&W.tw.some(t=>nexts(W,t).some(l=>W.gold>=costOf(W,t.k,l)))&&!W.tw.some(t=>t.lv))return'Touchez une tour pour l’améliorer';if(W.wave>=3&&pref.tuto<3)return'Essayez un pouvoir : touchez le rayon, puis la brume';return''}

/* ==================== 9. effets, commandes et boucle ==================== */
/* ---------- particules ---------- */
let FX=[],CO=[],DC=[],shake=0,flash=0;const TV=new Map(); /* CO : créatures qui se dissipent ; DC : marques au sol ; TV : mémoire d'affichage des tours */
const fx=(x,y,z,vx,vy,vz,T,s0,s1,c,a,k,add,g,o)=>{if(FX.length<620*QUAL[pref.q].pt)FX.push(Object.assign({x,y,z,vx,vy,vz,t:0,T,s0,s1,c,a,k,add,g:g||0,r:Math.random()*TAU,w:(Math.random()-.5)*3,p:Math.random()},o))};
const rnd=(a,b2)=>a+Math.random()*(b2-a),cnt=n=>Math.max(1,Math.round(n*QUAL[pref.q].pt));
function burst(x,y,z,n,v,c,o){o=o||{};for(let i=0;i<cnt(n);i++){const a=Math.random()*TAU,u=rnd(.3,1)*v;fx(x,y,z,Math.cos(a)*u,rnd(.2,1)*(o.up||v),Math.sin(a)*u,rnd(.3,.7)*(o.T||1),(o.s||.09)*rnd(.6,1.2),o.s1||0,c,o.a||1,o.k===undefined?0:o.k,o.add===undefined?1:o.add,o.g===undefined?5:o.g)}}
const ring=(x,y,z,r,c,T,a)=>fx(x,y,z,0,0,0,T||.4,r*.25,r,c,a||.8,1,1,0,{flat:1,r:0,w:0});
const smoke=(x,y,z,n,c,s,a)=>{for(let i=0;i<cnt(n);i++)fx(x+rnd(-.1,.1),y,z+rnd(-.1,.1),rnd(-.5,.5),rnd(.3,1),rnd(-.5,.5),rnd(.5,1),s*.5,s*rnd(1,1.5),c,a||.7,3,0,-.3)};
const LT=[];const light=(x,y,z,r,c,k,T)=>{LT.push({x,y,z,r,c,k,t:0,T});if(LT.length>10)LT.shift()};
const KC={fire:[1,.5,.12],gold:[1,.8,.3],ice:[.5,.9,1],vio:[.75,.35,1],yel:[1,.9,.45],mist:[.22,.12,.38],gr:[.35,1,.5],wh:[1,1,1],dust:[.6,.5,.38]};
/* sommes flottantes */
let fl=[],fi=0;
function floatT(x,y,z,t,c){if(!fl.length)fl=$$('.phr-fl i');const e=fl[fi=(fi+1)%fl.length],s=toScr([x,y,z]);e.textContent=t;e.className='';e.style.left=s[0]+'px';e.style.top=s[1]+'px';void e.offsetWidth;e.className='on '+(c||'')}
function events(){
  for(const e of W.ev){switch(e.k){
    case'bow':case'snipe':{const t=e.t,y=topY(t);snd(e.k);light(t.x,y,t.z,1.2,KC.gold,e.k==='snipe'?2:.6,.1);if(e.k==='snipe')burst(t.x+Math.sin(t.a)*.4,y,t.z+Math.cos(t.a)*.4,4,1,KC.yel,{s:.12});break}
    case'boom0':{const t=e.t,x=t.x+Math.sin(t.a)*.3,z=t.z+Math.cos(t.a)*.3,y=topY(t)+.25;snd('boom0');light(x,y,z,2,KC.fire,2.4,.14);smoke(x,y,z,4,[.75,.72,.68],.34,.6);burst(x,y,z,4,1.4,KC.fire,{s:.13,T:.5});break}
    case'boom':{const y=hAt(e.x,e.z);snd('boom');light(e.x,y+.5,e.z,3.4,KC.fire,4,.28);ring(e.x,y+.08,e.z,e.r*1.25,KC.fire,.34,.9);fx(e.x,y+.25,e.z,0,0,0,.18,e.r*.5,e.r*1.3,KC.yel,.9,0,1);burst(e.x,y+.1,e.z,10,2.6,KC.fire,{s:.13,up:3.4,g:8});smoke(e.x,y+.15,e.z,6,[.32,.28,.26],e.r*.55,.65);DC.push({x:e.x,z:e.z,r:e.r*.8,t:0,T:3});shake=Math.max(shake,e.r>1.4?.5:.22);break}
    case'orb0':{const t=e.t,y=topY(t)+.2;snd('orb0');burst(t.x,y,t.z,3,.8,KC.vio,{s:.12,g:0});break}
    case'hit':if(e.o==='orbe'){burst(e.x,e.y,e.z,6,1.5,KC.vio,{s:.12,g:1});fx(e.x,e.y,e.z,0,0,0,.2,.1,.42,KC.vio,.9,2,1);light(e.x,e.y+.2,e.z,1.3,KC.vio,1.4,.16)}else{burst(e.x,e.y,e.z,e.o==='trait'?8:3,e.o==='trait'?2.2:1.2,KC.gold,{s:e.o==='trait'?.12:.07});if(e.o==='trait')fx(e.x,e.y,e.z,0,0,0,.18,.1,.6,KC.yel,1,2,1)}break;
    case'zap':snd('zap');ZP.push({p:e.pts,t:0,s:Math.random()*99});for(const p of e.pts.slice(1)){burst(p[0],p[1],p[2],3,1.4,KC.yel,{s:.1});}light(e.pts[1][0],1,e.pts[1][2],2.4,KC.yel,2.2,.14);break;
    case'nova':{const y=hAt(e.x,e.zz)+.1;snd('nova',.12);ring(e.x,y+.05,e.zz,e.r,e.fz?KC.wh:KC.ice,.5,e.fz?1:.5);for(let i=0;i<cnt(e.fz?16:7);i++){const a=Math.random()*TAU,r=Math.random()*e.r;fx(e.x+Math.cos(a)*r,y+rnd(.1,.5),e.zz+Math.sin(a)*r,0,-.15,0,rnd(.4,.9),.07,.02,KC.ice,.9,2,1)}if(e.fz)light(e.x,.8,e.zz,3,KC.ice,2,.3);break}
    case'die':{const q=e.e,B=q.F.boss,y=e.y+.25;snd('die',.04);if(e.g>=8)snd('coin',.05);smoke(e.x,y,e.z,B?22:q.F.w>300?9:4,KC.mist,q.F.r*(B?1.5:1.3),.8);burst(e.x,y,e.z,B?30:5,B?3.4:1.8,KC.vio,{s:B?.2:.1,T:B?1.6:1});CO.push({k:q.k,x:e.x,y:e.y,z:e.z,a:Math.atan2(q.dx,q.dz),s:sizeOf(q),t:0});if(CO.length>40)CO.shift();floatT(e.x,y+.35,e.z,e.g?'+'+e.g:'','g');if(B){shake=1;flash=.5;snd('boom');light(e.x,1,e.z,5,KC.vio,6,.8);ring(e.x,.1,e.z,3.4,KC.vio,.8,1)}break}
    case'spawn':{const q=e.e;if(!pref.seen[q.k]){pref.seen[q.k]=1;savePref();toast(q.F.n,q.F.x,foeIcon(q.k),4600)}else if(q.F.boss)toast(q.F.n,q.F.x,foeIcon(q.k),3600);if(q.F.boss){snd('roar');shake=.7}if(q.d<.1){const P=W.isl.paths[q.p];smoke(P.x[0],.3,P.z[0],q.F.boss?14:2,KC.mist,.5,.7)}break}
    case'leak':snd('leak');shake=.8;flash=-.55;floatT(e.x,1.4,e.z,'−'+e.l,'r');W.killer=W.en.length?W.en.reduce((a,q)=>{a[q.k]=(a[q.k]||0)+1;return a},{}):W.killer;if(W.killer&&typeof W.killer==='object')W.killer=Object.entries(W.killer).sort((a,c)=>c[1]-a[1])[0][0];burst(e.x,.5,e.z,14,2.4,[1,.3,.3],{s:.14});if(navigator.vibrate)try{navigator.vibrate(40)}catch(_){}break;
    case'build':{const t=e.t,y=hAt(t.x,t.z);snd('build');smoke(t.x,y+.1,t.z,7,KC.dust,.42,.6);ring(t.x,y+.06,t.z,.9,KC.gold,.45);TV.set(t.id,{b:clock});break}
    case'up':{const t=e.t,y=hAt(t.x,t.z);snd('up');ring(t.x,y+.06,t.z,1.1,KC.gold,.55,1);for(let i=0;i<cnt(18);i++){const a=Math.random()*TAU;fx(t.x+Math.cos(a)*.4,y+rnd(0,.3),t.z+Math.sin(a)*.4,0,rnd(.8,1.9),0,rnd(.5,1),.1,.02,KC.gold,1,2,1)}light(t.x,y+.8,t.z,2.4,KC.gold,3,.5);TV.set(t.id,{b:clock});if(pref.tuto<2){pref.tuto=2;savePref()}break}
    case'sell':snd('sell');smoke(e.t.x,hAt(e.t.x,e.t.z)+.2,e.t.z,8,KC.dust,.45,.7);floatT(e.t.x,1,e.t.z,'+'+e.g,'g');break;
    case'wave':snd('wave');mus.hot=1;if(e.b)floatT(W.isl.end[0]+.5,1.6,W.isl.end[1]+.5,`+${e.b} or`,'g');break;
    case'clear':snd('clear');mus.hot=0;if(W.wave<W.nw)toast('',`Vague ${e.w} repoussée · +${e.b} or`,'',1700);keep();break;
    case'clash':snd('clash',.09);burst(e.x,.3,e.z,2,1,KC.yel,{s:.07});break;
    case'rai':snd('rai');shake=.35;break;case'mil':snd('mil');smoke(e.x,.2,e.z,5,KC.dust,.35);ring(e.x,.08,e.z,.7,KC.gold,.4);break;case'tps':snd('tps');flash=.35;break;
    case'roar':snd('roar');shake=.6;ring(e.x,.15,e.z,e.r,KC.ice,.7,1);ring(e.x,.15,e.z,e.r*.7,KC.vio,.5,.8);break;
    case'call':snd('roar',.5);ring(e.x,.15,e.z,1.2,KC.vio,.5,.9);break;
    case'heal':snd('heal',.2);ring(e.x,.1,e.z,1.7,KC.gr,.6,.5);burst(e.x,.5,e.z,5,.8,KC.gr,{s:.1,g:-1});break;
    case'shb':snd('shb');burst(e.x,e.y+.3,e.z,10,2,KC.ice,{s:.11});break;
    case'lvl':snd('lvl');ring(e.x,.1,e.z,1,KC.gold,.6,1);floatT(e.x,.9,e.z,'Niveau '+W.hero.lv,'g');burst(e.x,.4,e.z,10,1.2,KC.gold,{s:.11,g:-1});break;
    case'wave0':snd('nova',.01);ring(e.x,.12,e.z,1.6,KC.gold,.5,1);light(e.x,.8,e.z,2.8,KC.gold,3,.35);break;
    case'fall':smoke(e.x,.15,e.z,4,KC.dust,.3,.6);if(e.hero)toast('','Naïa se relève dans seize secondes',manIcon('naia'),2200);break;
    case'rise':if(e.hero)snd('lvl');ring(e.x,.08,e.z,.6,KC.gold,.4);break;
    case'go':ring(e.x,.07,e.z,.45,KC.gold,.4);snd('click');break;case'rally':ring(e.x,.07,e.z,.6,KC.gold,.5);snd('mil');break;
    case'pow':snd('pow');break;
    case'win':finish();break;case'lose':finish();break;
  }}W.ev.length=0;
}
const topY=t=>hAt(t.x,t.z)+mesh(`t:${t.k}:${t.lv}`).hy,sizeOf=q=>(q.F.boss?1.5:1.24)*(q.e>1?Math.min(1.45,1+(q.e-1)*.16):1);
/* ---------- ce qui bouge ---------- */
let ZP=[];const P3={beam:0,day:0};
function scene(dt){
  clearLists();const isl=SCN.isl,E=isl.end,ex=E[0]+.5,ez=E[1]+.5,ey=hAt(ex,ez),play=W&&phase==='play',B=SCN.b,bk=isl.M.b;
  /* phare et faisceau */
  const life=play?W.lives/W.max:1,ray=play&&W.zo.find(z=>z.k==='rai');VIS.lamp=lerp(VIS.lamp,play&&W.over<0?0:.45+.55*life,Math.min(1,dt*3));
  if(ray){const a=Math.atan2(ray.x-ex,ray.z-ez);VIS.beam=turn(VIS.beam,a,dt*14)}else VIS.beam=(VIS.beam+dt*.55)%TAU;
  inst('L:0',ex,ey,ez,0,1.12,{em:.35+.65*VIS.lamp});const ly=ey+2.0,bk2=VIS.lamp*(bk==='nui'?.5:.26);
  for(const q of ray?[0]:[0,PI]){const a=VIS.beam+q,L=ray?hyp(ray.x-ex,ray.z-ez):7;rib([ex,ly,ez],[ex+Math.sin(a)*L,ray?.2:ly-.9,ez+Math.cos(a)*L],.1,[1,.86,.5],ray?.9:q?bk2*.5:bk2,0,ray?.5:1.7)}
  spr(SP.p,ex,ly,ez,.75,.75,0,0,0,[1,.85,.5],.8*VIS.lamp,1);plight(ex,ly-.4,ez,3.2,[1,.8,.45],(bk==='nui'?1.6:.5)*VIS.lamp);
  /* portails */
  isl.M.p.forEach((w,i)=>{if(i&&w[0][0]===isl.M.p[0][0][0]&&w[0][1]===isl.M.p[0][0][1])return;const P=isl.paths[i],x=P.x[6],z=P.z[6];spr(SP.g,x,.05,z,.62,.62,0,13,i,[.62,.25,1],.95,0);spr(SP.p,x,.35,z,.6,.45,0,0,0,[.5,.2,.9],.35+.1*Math.sin(clock*2),1);if(Math.random()<dt*5)fx(x+rnd(-.3,.3),.05,z+rnd(-.3,.3),0,rnd(.3,.8),0,rnd(.8,1.5),.14,.4,KC.mist,.6,3,0,-.1)});
  if(SCN.mill&&bk==='pre'){const [x,z]=SCN.mill;inst('p:ailes',x,hAt(x,z)+.88,z+.3,0,1,{rz:clock*.8})}
  if(bk==='pre'||bk==='aut'||bk==='sab')for(let i=0;i<3;i++){const a=clock*.16+i*2.1,r=6+i*1.3;inst('p:mouette',GW/2+Math.cos(a)*r,2.3+i*.3,GH/2+Math.sin(a)*r*1.3,-a,1,{lv:1,ph:clock*7+i*2})}
  for(const l of SCN.lamps){const c=l[3]===1?[1,.7,.3]:[1,.35,.1],w=.85+.15*Math.sin(clock*(l[3]===1?9:2.3)+l[0]*5);spr(SP.p,l[0],l[1],l[2],.5,.5,0,0,0,c,.5*w,1)}
  ambient(dt,B,bk);
  VIS.grid+=((VIS.gridT||0)-VIS.grid)*Math.min(1,dt*9);
  if(play)battle(dt);
  /* lumières : les plus vives d'abord, puis les lanternes */
  for(let i=LT.length-1;i>=0;i--){const l=LT[i];l.t+=dt;if(l.t>l.T){LT.splice(i,1);continue}if(PLs.length<6)plight(l.x,l.y,l.z,l.r,l.c,l.k*(1-l.t/l.T))}
  for(const l of SCN.lamps)if(PLs.length<6)plight(l[0],l[1]+.1,l[2],bk==='nui'?2.5:1.8,l[3]===1?[1,.7,.3]:[1,.35,.1],bk==='nui'?1.5:.9);
  for(const q of CO){q.t+=dt*2.6;const s=Math.max(.01,1-q.t);inst('f:'+q.k,q.x,hAt(q.x,q.z)+q.y*Math.max(0,1-q.t*1.3),q.z,q.a+q.t*2,q.s,{sx:s,sz:s,sy:1+q.t*.7,fl:.55*(1-q.t),lv:1,t:[1.4,1,1.9]})}CO=CO.filter(q=>q.t<1);
  for(const d of DC){d.t+=dt;spr(SP.g,d.x,hAt(d.x,d.z)+.02,d.z,d.r,d.r,d.x*9,15,0,[.05,.035,.03],.5*(1-d.t/d.T),0)}DC=DC.filter(d=>d.t<d.T);
  for(const p of FX){p.t+=dt;const u=p.t/p.T;if(u>=1)continue;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g>0&&p.y<.04){p.y=.04;p.vy*=-.35;p.vx*=.6;p.vz*=.6}p.r+=p.w*dt;const s=lerp(p.s0,p.s1,p.k===1?1-(1-u)*(1-u):u),a=p.a*(p.amb?Math.sin(u*PI):1-u*u);spr(p.flat?SP.g:SP.p,p.x,p.y,p.z,s,s,p.r,p.k,p.p,p.c,a,p.add)}FX=FX.filter(p=>p.t<p.T);
  for(const z of ZP){z.t+=dt;const a=1-z.t/.2;if(a<=0)continue;for(let i=1;i<z.p.length;i++){const A=z.p[i-1],C2=z.p[i],n=5;let l=A;for(let k=1;k<=n;k++){const u=k/n,j=k<n?.13:0,sd=Math.floor(z.t*30)*7+k*3+i*11+z.s,q=[lerp(A[0],C2[0],u)+Math.sin(sd*12.9)*j,lerp(A[1],C2[1],u)+Math.sin(sd*7.7)*j,lerp(A[2],C2[2],u)+Math.sin(sd*4.3)*j];rib(l,q,.085,[1,.85,.35],a,1);l=q}}}ZP=ZP.filter(z=>z.t<.2);
}
function ambient(dt,B,k){
  const n={pollen:2.5,feuille:3,sable:2.5,neige:16,luciole:4,braise:9}[B.amb]*QUAL[pref.q].pt*(RM?.4:1);if(Math.random()>dt*n)return;const x=rnd(-1,GW+1),z=rnd(-1,GH+1);
  if(B.amb==='neige')fx(x,rnd(1.5,3),z,rnd(-.3,.1),-.5,rnd(.1,.4),5,.035,.035,KC.wh,.85,4,0,0,{amb:1});
  else if(B.amb==='feuille')fx(x,rnd(1,2),z,rnd(.2,.6),-.25,rnd(-.2,.3),5,.055,.055,hex(B.tree[Math.random()*3|0]),.95,4,0,0,{amb:1});
  else if(B.amb==='luciole')fx(x,rnd(.2,.9),z,rnd(-.2,.2),rnd(-.05,.1),rnd(-.2,.2),4.5,.07,.07,[.75,1,.4],.9,0,1,0,{amb:1});
  else if(B.amb==='braise')fx(x,0,z,rnd(-.2,.3),rnd(.4,.9),rnd(-.2,.2),3.4,.05,.02,KC.fire,1,0,1,0,{amb:1});
  else fx(x,rnd(.3,1.4),z,rnd(.1,.4),rnd(0,.1),rnd(-.1,.1),5,.035,.035,B.amb==='sable'?[.95,.85,.6]:[1,1,.8],.6,0,1,0,{amb:1});
}
const bar=(x,y,z,w,f,c)=>spr(SP.b,x,y,z,w,.045,0,6,clamp(f,0,1),c,1,0);
function battle(dt){
  const T=W.t;
  for(const t of W.tw){const y=hAt(t.x,t.z),k=`t:${t.k}:${t.lv}`,M=mesh(k),v=TV.get(t.id),u=v?clock-v.b:9,s=u<.5?1+Math.sin(u*14)*Math.exp(-u*7)*.35-(u<.08?1-u/.08:0)*.6:1,st=t.st>0,o={sy:s,sx:2-s,sz:2-s,fz:st?1:0};inst(k,t.x,y,t.z,0,1,o);
    if(MESH[`h:${t.k}:${t.lv}`]){let a=t.a,hy=M.hy*s,rc=t.rc||0,dx=0,dz=0,em=1;if(t.k==='givre'||t.k==='prisme'||t.k==='foudre'){a=clock*(t.k==='foudre'?t.lv===4?2.4:0:.7)+t.id;if(st)a=t.id;hy+=t.k==='prisme'?Math.sin(clock*2+t.id)*.035:0;em=.85+rc*.9+Math.sin(clock*3+t.id)*.1}else{dx=-Math.sin(a)*rc*.1;dz=-Math.cos(a)*rc*.1}if(t.bm)em=1.3+.4*Math.sin(clock*20);inst(`h:${t.k}:${t.lv}`,t.x+dx,y+hy,t.z+dz,a,1+(t.k==='givre'?rc*.1:0),{em,fz:st?1:0})}
    if(t.bm){const e=W.en.find(q=>q.id===t.bm);if(e){const A=[t.x,y+M.hy+.22,t.z],C2=[e.x,hAt(e.x,e.z)+e.y+.25,e.z],w=.05+.09*t.ramp;rib(A,C2,w*(1+.15*Math.sin(clock*40)),[1,.75,.25],.95,1);rib(A,C2,w*3,[1,.5,.15],.35,0);spr(SP.p,C2[0],C2[1],C2[2],.3+.3*t.ramp,.3+.3*t.ramp,clock*3,2,0,KC.yel,1,1,0,.01);if(PLs.length<5)plight(C2[0],C2[1]+.2,C2[2],2,KC.fire,1+2*t.ramp);if(Math.random()<dt*22)burst(C2[0],C2[1],C2[2],1,1.6,KC.fire,{s:.09})}}
    if(t.k==='mortier'&&t.lv===4&&Math.random()<dt*6)fx(t.x+.37*(Math.random()<.5?-1:1),y+.5,t.z-.2,0,.6,0,.5,.1,.02,KC.fire,.8,0,1);
    if(t.bf>1&&Math.random()<dt*2.5)fx(t.x+rnd(-.3,.3),y+.1,t.z+rnd(-.3,.3),0,.9,0,.7,.08,.02,KC.yel,.9,2,1)}
  for(const e of W.en){
    const F=e.F,g=F.air?0:hAt(e.x,e.z),fz=e.fz>0?1:e.sl>.2?.45:0,bl=e.bl>0,sc=sizeOf(e)*Math.min(1,.25+(T-e.born)*2.4),a=Math.atan2(e.dx,e.dz);let y=g+(F.air?1.05+Math.sin(T*3+e.id)*.09:0),rz=0,rx=0,sy=1,ph=e.a*11;
    if(e.k==='limon'||e.k==='b1'){const q=Math.sin(e.a*7+e.id);sy=1+q*.13;rx=q*.06}else if(e.k==='nuee'){y+=Math.abs(Math.sin(e.a*8+e.id))*.1;ph=clock*30}else if(F.air)ph=clock*(F.boss?7:13)+e.id;else if(e.k==='lueur'||F.ghost){y+=.06+Math.sin(clock*2.6+e.id)*.05;rz=Math.sin(clock*2+e.id)*.06}else if(e.k==='b6'){y+=.12+Math.sin(clock*1.6)*.08;ph=clock*3}else rz=Math.sin(ph*.5)*.05*(F.boss?1.4:1);
    if(bl&&e.fz<=0)rx+=Math.max(0,Math.sin(clock*9+e.id))*.22;
    inst('f:'+e.k,e.x,y,e.z,a,sc,{lv:1,ph,fl:clamp(e.hit,0,1)*(F.boss?.1:.3),fz,rz,rx,sy,sx:2-sy,sz:2-sy,t:F.ghost?[1.1,1.15,1.25]:undefined,em:1+.15*Math.sin(clock*5+e.id)});
    const hb=sc*(F.boss?.62:.3+F.r*.25),top=y+sc*({colosse:.98,lueur:.85,spectre:.85,couveuse:.78,egide:.66,b4:.95,b5:.95,b6:1.15,b3:.62,b1:.6,b2:.6,nuee:.4}[e.k]||.56);
    if(F.boss||e.hp<e.max-.5||e.sh>0&&e.sh<e.shm)bar(e.x,top,e.z,F.boss?.62:.25+F.r*.2,e.hp/e.max,F.boss?[1,.3,.45]:e.hp/e.max>.5?[.35,.9,.35]:e.hp/e.max>.25?[1,.75,.2]:[1,.35,.25]);
    if(e.shm&&e.sh>0){bar(e.x,top+.085,e.z,F.boss?.62:.3,e.sh/e.shm,[.4,.8,1]);spr(SP.p,e.x,y+.32*sc,e.z,.44*sc,.44*sc,0,1,0,KC.ice,.28+.2*Math.sin(clock*4+e.id),1,0,.01)}
    if(e.k==='lueur')spr(SP.p,e.x+Math.cos(a)*.2,y+.62,e.z-Math.sin(a)*.2,.28,.28,0,0,0,KC.gr,.7,1);if(e.vT>0&&e.sl>0&&Math.random()<dt*3)fx(e.x,y+.3,e.z,0,.4,0,.5,.08,.02,KC.vio,.9,2,1)}
  for(const s of W.so){if(s.dead>0)continue;man(s,s.mil!==undefined?'mil':String(s.lv))}if(W.hero.dead<=0)man(W.hero,'naia');
  for(const p of W.pr){if(p.k==='obus'){inst('p:obus',p.x,p.y,p.z,clock*5,1.2);if(Math.random()<dt*30)fx(p.x,p.y,p.z,0,.1,0,.4,.06,.14,[.5,.47,.45],.5,3,0)}
    else if(p.dx!==undefined){const a=Math.atan2(p.dx,p.dz),q=-Math.asin(clamp(p.dy,-1,1));if(p.k==='orbe'){spr(SP.p,p.x,p.y,p.z,.24,.24,0,0,0,KC.vio,1,1);spr(SP.p,p.x,p.y,p.z,.16,.16,clock*6,2,0,[1,.8,1],1,1);rib([p.x-p.dx*.4,p.y-p.dy*.4,p.z-p.dz*.4],[p.x,p.y,p.z],0,KC.vio,.8,1,.07)}else{inst('p:'+p.k,p.x,p.y,p.z,a,1,{rx:q});if(p.k==='trait')rib([p.x-p.dx*1.3,p.y-p.dy*1.3,p.z-p.dz*1.3],[p.x,p.y,p.z],0,KC.yel,.9,1,.05)}}}
  for(const z of W.zo){const y=hAt(z.x,z.z)+.05,a=Math.min(1,z.t*2);if(z.k==='feu'){spr(SP.g,z.x,y,z.z,z.r,z.r,0,12,z.x,KC.fire,a,.6);if(Math.random()<dt*26)fx(z.x+rnd(-.7,.7)*z.r,y,z.z+rnd(-.7,.7)*z.r,0,rnd(.5,1.2),0,rnd(.3,.6),.16,.03,KC.fire,.9,0,1,-.5);if(PLs.length<5)plight(z.x,.5,z.z,2.4,KC.fire,1.6*a)}
    else{spr(SP.g,z.x,y,z.z,z.r,z.r,clock,12,clock*.2,[1,.7,.25],a,.6);spr(SP.p,z.x,1.6,z.z,z.r*.9,2.2,0,5,0,[1,.8,.4],.5*a,1);if(Math.random()<dt*50)fx(z.x+rnd(-.8,.8),y,z.z+rnd(-.8,.8),0,rnd(1,2.6),0,rnd(.4,.8),.1,.02,KC.yel,1,2,1,-1);if(PLs.length<6)plight(z.x,.9,z.z,3,KC.yel,1.9*a)}}
  overlay();
}
function man(s,k){const y=hAt(s.x,s.z)+(s.mv?Math.abs(Math.sin((s.wk||0)*13))*.05:0),sw=Math.max(0,s.sw||0);inst('m:'+k,s.x,y,s.z,s.a,k==='naia'?1.25:1.02,{lv:1,ph:(s.wk||0)*13,rx:sw>0?Math.sin(sw*PI)*.5:0,fl:clamp(s.hit||0,0,1)*.25});if(s.hp<s.max-.5)bar(s.x,y+(k==='naia'?.86:.62),s.z,.2,s.hp/s.max,[.4,.75,1]);if(k==='naia'){spr(SP.g,s.x,hAt(s.x,s.z)+.03,s.z,.3,.3,0,1,0,KC.gold,sel&&sel.hero?.95:.4,1);spr(SP.p,s.x+Math.cos(s.a)*.19,y+.72,s.z-Math.sin(s.a)*.19,.26,.26,0,0,0,KC.gold,.75,1)}}
/* repères de construction et de visée */
function overlay(){
  const t=sel&&sel.t;
  if(t){const y=hAt(t.x,t.z)+.05;spr(SP.g,t.x,y,t.z,rangeOf(W,t),rangeOf(W,t),0,10,0,[.55,.9,1],1,0);spr(SP.g,t.x,y,t.z,.52,.52,0,11,0,KC.gold,.9,0);if(t.k==='garde')spr(SP.g,t.rx,.06,t.rz,.34,.34,clock,14,0,KC.gold,.9,.5);if(statOf(t).dyn)for(const q of W.tw)if(q!==t&&hyp(q.x-t.x,q.z-t.z)<2.3)spr(SP.g,q.x,hAt(q.x,q.z)+.05,q.z,.5,.5,0,11,0,[1,.9,.4],.7,0)}
  const card=sel&&sel.card;
  if(card&&!ghost){for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(free(W,i,j)){const h=W.isl.c[W.isl.I(i,j)]===3;spr(SP.g,i+.5,hAt(i+.5,j+.5)+.04,j+.5,.43,.43,0,11,i*.3+j*.2,h?[1,.85,.3]:[.8,1,.55],.8,0)}}
  if(sel&&sel.tile){const [i,j]=sel.tile;spr(SP.g,i+.5,hAt(i+.5,j+.5)+.05,j+.5,.5,.5,0,11,0,[1,.9,.45],1,0)}
  if(card&&ghost){const [i,j]=ghost,x=i+.5,z=j+.5,y=hAt(x,z),ok=free(W,i,j)&&W.gold>=costOf(W,card,0),hi=W.isl.inn(i,j)&&W.isl.c[W.isl.I(i,j)]===3,r=TOWERS[card].lv[0].g*W.gm*(hi?1.18:1),c=ok?[.5,1,.55]:[1,.35,.3];spr(SP.g,x,y+.05,z,r,r,0,10,0,c,1,0);spr(SP.g,x,y+.05,z,.5,.5,0,11,0,c,1,0);const M=mesh(`t:${card}:0`),o={t:ok?[1,1.15,1]:[1.5,.5,.45]},b0=Math.sin(clock*5)*.03+.05;inst(`t:${card}:0`,x,y+b0,z,0,1,o);if(MESH[`h:${card}:0`])inst(`h:${card}:0`,x,y+b0+M.hy,z,PI,1,o)}
  if(sel&&sel.pow!==undefined&&ghost){const r=sel.pow===0?1.25:.5;let [x,z]=ghost;if(sel.pow===1){const q=nearPath(W,x,z,1.1);if(q){x=q.x;z=q.z}}spr(SP.g,x,hAt(x,z)+.06,z,r,r,clock,14,0,KC.gold,1,.5);spr(SP.g,x,hAt(x,z)+.05,z,r,r,0,15,0,KC.gold,.3,.6)}
  if(W.m===0&&W.o.mode==='camp'&&pref.tuto<1&&!W.tw.length&&!ghost){const q=[6,4];spr(SP.g,q[0]+.5,hAt(q[0]+.5,q[1]+.5)+.06,q[1]+.5,.62+.1*Math.sin(clock*4),.62+.1*Math.sin(clock*4),0,11,0,[1,.85,.3],1,0)}
}
/* ---------- déroulement ---------- */
function keep(){if(!W||W.o.mode==='jour'||!W.quiet||W.over)return;SAVE=snap(W);savePref()}
function begin(o){ /* nouvelle bataille */
  buildScene(o.m);W=newBattle(o);enter();if(o.mode==='jour')toast('Défi du jour',o.mods.map(k=>MODS[k][0]).join(' · '),'',2600)
}
function enter(){TV.clear();FX=[];CO=[];DC=[];ZP=[];LT.length=0;acc=0;speed=1;hold=false;sel=null;ghost=null;VIS.gridT=0;VIS.lamp=.6;cam.Z=1;cam.px=cam.py=0;setPhase('play');hudK=trayK=callK='';show('');hudUp(true);layout(true);mus.b=W.M.b;mus.hot=W.quiet?0:1;mus.on=true;pref.last=W.m;if(pref.ls)fsEnter()}
function setPhase(p){phase=p;root.dataset.p=p}
function finish(){
  const o=W.o;sel=null;ghost=null;VIS.gridT=0;mus.hot=0;SAVE=null;W.newStars=0;
  if(o.mode==='camp'){if(W.over>0){const a=totalStars(),s=pref.st[o.m]||(pref.st[o.m]=[0,0,0]),i=DK.indexOf(o.diff);s[i]=Math.max(s[i],starsOf(W));W.newStars=totalStars()-a}}
  else{const old=o.mode==='jour'?(pref.jour&&pref.jour.d===o.d?pref.jour.w:0):pref.fin[o.m]||0;W.rec=W.wave>old;if(W.rec){if(o.mode==='jour')pref.jour={d:o.d,w:W.wave};else pref.fin[o.m]=W.wave}}
  savePref();if(CT.mark)CT.mark(totalStars());snd(W.over>0?'win':'lose');endT=W.over>0?1.5:1.9;if(W.over>0){const E=W.isl.end;for(let i=0;i<5;i++)setTimeout(()=>{if(alive()&&W){const x=E[0]+.5+rnd(-2.5,2.5),z=E[1]-rnd(0,4),c=[KC.gold,KC.vio,KC.ice,KC.gr,KC.fire][i];burst(x,2,z,26,2.8,c,{s:.15,up:2.6,g:3,T:1.9});light(x,2,z,5,c,3,.5);snd('boom',.05)}},i*260)}
}
let endT=0;
function title(){W=null;sel=null;setPhase('title');SCN.k||buildScene(pref.last);show('title');mus.hot=0;layout(true)}
/* ---------- commandes de l'écran ---------- */
const from={s:'title'};
function press(x,el){
  audio();let m;const quietK={};if(!/^(up-|sell|call)/.test(x))snd('click');
  if(x==='title'){if(W&&phase==='play'&&!W.over){show('pause');return}title()}
  else if(x==='camp'||x==='fin'||x==='jour'){cho.mode=x;if(x==='jour')cho.m=daily().m;else if(x==='camp'){let k=MAPS.findIndex((_,i)=>openMap(i)&&!starsAt(i));cho.m=k<0?pref.last:k}else{const k=MAPS.map((_,i)=>i).filter(i=>starsAt(i));cho.m=k.includes(pref.last)?pref.last:k.length?k[k.length-1]:0}toMap()}
  else if(x==='prev'||x==='nextm'){cho.m=clamp(cho.m+(x==='prev'?-1:1),0,11);toMap()}
  else if(x==='play'){const q=daily();begin(cho.mode==='jour'?{m:q.m,diff:'normal',mode:'jour',seed:q.seed,mods:q.mods,d:q.d}:{m:cho.m,diff:cho.mode==='camp'?pref.diff:'normal',mode:cho.mode,seed:cho.mode==='fin'?1+(Math.random()*99999|0):cho.m+1,up:Object.assign({},pref.up)})}
  else if(x==='resume-save'){if(SAVE){buildScene(SAVE.o.m);W=unsnap(SAVE);enter()}}
  else if(x==='restart'){const o=Object.assign({},W.o);if(o.mode==='camp')o.up=Object.assign({},pref.up);begin(o)}
  else if(x==='go-next'){cho.mode='camp';cho.m=W.o.m+1;W=null;setPhase('title');toMap()}
  else if(x==='quit'){title()}
  else if(x==='pause')show('pause');
  else if(x==='resume'){show('');hudUp(true)}
  else if(x==='atelier'){if(W&&W.over){W=null;setPhase('title')}show('atelier')}
  else if(x==='settings'||x==='help'||x==='foes')show(x);
  else if((m=/^buy-(\w+)$/.exec(x))){const l=pref.up[m[1]]||0;if(l<3&&totalStars()-spent()>=l+1){pref.up[m[1]]=l+1;savePref();snd('up');show('atelier')}}
  else if(x==='respec'){pref.up={};savePref();show('atelier')}
  else if((m=/^foe-(\w+)$/.exec(x))){cho.f=m[1];show('foes')}
  else if((m=/^info-(\w+)$/.exec(x))){const f=FOES[m[1]];toast(f.n,f.x,foeIcon(m[1]),3600)}
  else if((m=/^set-(\w+)-(.+)$/.exec(x))){const k=m[1];pref[k]=k==='ls'||k==='shk'?+m[2]:m[2];savePref();if(k==='ls'){if(pref.ls)fsEnter();else fsLeave();size();layout(true)}if(k==='q'){cap=1;seen=0;slowF=0;size()}const y=scr.scrollTop;show(shown);scr.scrollTop=y}
  else if(x==='ls'){pref.ls=+!pref.ls;savePref();if(pref.ls)fsEnter();else fsLeave();size();layout(true);hudUp(true);if(shown)show(shown)}
  else if(!W||shown)return;
  else if(x==='hold'){hold=!hold;hudUp()}
  else if(x==='speed'){speed=speed%3+1;hudUp()}
  else if(x==='call'){const first=W.wave===0;if(W.timer>0||first){if(first&&!W.tw.length){toast('','Construisez d’abord une tour','',1800);snd('no');return}hold=false;callWave(W);if(pref.tuto<1){pref.tuto=1;savePref()}hudUp()}}
  else if((m=/^pow-(\d)$/.exec(x))){const i=+m[1];if(W.cd[i]>0){snd('no');toast('',`${POW[i].n} : prêt dans ${Math.ceil(W.cd[i])} s`,'',1300);return}if(i===2){power(W,2);tutoP();choose(null)}else{choose(sel&&sel.pow===i?null:{pow:i});if(sel)note(POW[i].n+' : touchez '+(i?'le chemin':'la cible'))}}
  else if(x==='hero'){if(W.hero.dead>0){toast('',`Naïa se relève dans ${Math.ceil(W.hero.dead)} s`,'',1300);return}choose(sel&&sel.hero?null:{hero:1});if(sel)note('Touchez l’endroit où envoyer Naïa')}
  else if(x==='desel')choose(null);
  else if((m=/^up-(\d)$/.exec(x))){const t=sel&&sel.t;if(t){if(!upgrade(W,t,+m[1])){snd('no');toast('',W.gold<costOf(W,t.k,+m[1])?`Il manque ${costOf(W,t.k,+m[1])-W.gold} or`:'Niveau maximal sur cette île','',1300)}else{keep();trayK='';hudUp();layout()}}}
  else if(x==='sell'){const t=sel&&sel.t;if(t){sell(W,t);choose(null);keep()}}
  else if(x==='pri'){const t=sel&&sel.t;if(t){const c=t.pri||statOf(t).pri||'avant',i=PRI.findIndex(p=>p[0]===c);t.pri=PRI[(i+1)%PRI.length][0];trayK='';hudUp()}}
  else if(x==='rally'){const t=sel&&sel.t;if(t){sel.rally=!sel.rally;trayK='';hudUp()}}
}
const tutoP=()=>{if(pref.tuto===2||pref.tuto===1){pref.tuto=3;savePref()}};
function toMap(){buildScene(cho.m);show('map');layout(true)}
/* ---------- plein écran, taille, cadrage ---------- */
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsEnter(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||fsEl()||innerWidth>innerHeight)return;try{Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function fsLeave(){if(fsEl())try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function size(){
  const w=Math.max(1,CT.stage.clientWidth),h=Math.max(1,CT.stage.clientHeight);rot=!!(pref.ls&&h>w);VW=rot?h:w;VH=rot?w:h;
  root.classList.toggle('phr-rot',rot);root.classList.toggle('phr-ls',VW>VH);root.style.width=rot?VW+'px':'';root.style.height=rot?VH+'px':'';root.style.setProperty('--ch',VH+'px');
  DPR=Math.min(QUAL[pref.q].px,window.devicePixelRatio||1)*cap;const a=Math.max(1,Math.round(VW*DPR)),c=Math.max(1,Math.round(VH*DPR));if(cv.width!==a||cv.height!==c){cv.width=a;cv.height=c}
}
let VR=[0,0,1,1],camK='';
/* place libre entre les éléments de l'interface, en coordonnées de l'image */
function boxOf(e){let x=0,y=0,n=e;while(n&&n!==root){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}return[x,y,x+e.offsetWidth,y+e.offsetHeight]}
function layout(hard){
  const ls=VW>VH;
  if(phase==='play'){const t=boxOf($('.phr-top')),y=boxOf($('#phr-tray')),s=boxOf($('.phr-act'));if(ls){VR=[s[2]-4,t[3]-16,(trayL||y[0])-2,VH-6]}else{if(!(sel&&sel.t))trayH=y[1];VR=[4,t[3]-2,VW-4,(trayH||y[1])-(s[3]-s[1])*.72]}}
  else VR=ls?[VW*.3,-20,VW*1.02,VH*1.02]:[-VW*.06,VH*.1,VW*1.06,VH*(shown==='map'?.66:.62)];
  if(hard){const p=phase==='play';cam.yaw=p?(ls?PI/2:0):cam.yaw;cam.pitch=p?1:.62;cam.f=p?.42:.5;cam.D=p?30:28;cam.T=[GW/2,0,GH/2];trayH=p?trayH:0;if(p&&!ls){trayH=boxOf($('#phr-tray'))[1]}camK=''}
}
let trayH=0,trayL=0,lift=0; /* lift : l'île remonte quand le tiroir couvre la tour choisie */
function camStep(dt){
  const play=phase==='play';if(!play){cam.yaw+=dt*(RM?.03:.1);cam.Z=1;cam.px=cam.py=0}
  const k=[VR.map(v=>v|0),VW,VH,play,SCN.k].join();if(!play||k!==camK){camK=k;if(!play){cam.pitch=.62;cam.D=26}fitCam(VR,{g:play?.42:.5})}
  let up=0;if(play&&VH>VW&&sel&&sel.t){const t=sel.t,q=ndc(cam.m||camBasis(cam),[t.x,0,t.z]),y=(1-(q[1]-lift))/2*VH,top=boxOf($('#phr-tray'))[1]-44;up=Math.max(0,y-top)/VH*2}lift+=(up-lift)*Math.min(1,dt*10);if(lift<.0005)lift=0;
  shake=Math.max(0,shake-dt*2.2);const s=pref.shk&&!RM?shake*shake*.02:0,ox=cam.px,oy=cam.py;cam.px+=Math.sin(clock*71)*s;cam.py+=Math.cos(clock*59)*s+lift;camSet();cam.px=ox;cam.py=oy;
}
/* ---------- gestes ---------- */
const loc=e=>{const r=cv.getBoundingClientRect();return rot?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]};
const T2=new Map();let drag=null;
function tileAt(x,y){const a=toGround(x,y,UP),i=Math.floor(a[0]),j=Math.floor(a[1]);if(W.isl.inn(i,j)&&W.isl.c[W.isl.I(i,j)]===3)return[i,j];const c=toGround(x,y,0);return[Math.floor(c[0]),Math.floor(c[1])]}
/* la case libre la plus proche du doigt */
function snapTile(x,y){const [i,j]=tileAt(x,y);if(free(W,i,j))return[i,j];let b2=null,v=42;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)if(free(W,i+p,j+q)){const X=i+p+.5,Z=j+q+.5,s=toScr([X,hAt(X,Z),Z]),d=hyp(s[0]-x,s[1]-y);if(d<v){v=d;b2=[i+p,j+q]}}return b2||[i,j]}
function near(x,y){ /* tour, héroïne ou créature sous le doigt */
  let r=null,v=34;const t=(p,o,k)=>{const s=toScr(p),d=hyp(s[0]-x,s[1]-y)*k;if(d<v){v=d;r=o}};
  for(const q of W.tw){const y0=hAt(q.x,q.z);t([q.x,y0+.35,q.z],{t:q},.95)}const h=W.hero;if(h.dead<=0)t([h.x,.35,h.z],{hero:1},1.1);for(const e of W.en)t([e.x,e.y+.25,e.z],{foe:e},1.5);return r;
}
function putTower(k,i,j){
  if(!free(W,i,j)){snd('no');return false}const c=costOf(W,k,0);if(W.gold<c){snd('no');toast('',`Il manque ${c-W.gold} or`,'',1300);return false}build(W,k,i,j);keep();choose(null);return true;
}
function tap(x,y){
  const g=toGround(x,y,.05);
  if(sel&&sel.pow!==undefined){const i=sel.pow;if(power(W,i,g[0],g[1])){tutoP();choose(null);if(hold)hold=false}else{snd('no');note('Plus près du chemin')}return}
  if(sel&&sel.rally){if(rally(W,sel.t,g[0],g[1])){sel.rally=false;trayK=''}else{snd('no');note('Trop loin : restez dans le cercle')}return}
  if(sel&&sel.hero){const q=near(x,y);if(q&&q.t&&!sel.hero)return;heroGo(W,g[0],g[1]);choose(null);return}
  const q=near(x,y);if(q){if(q.t){snd('click');choose(sel&&sel.t===q.t?null:{t:q.t});return}if(q.hero){choose({hero:1});note('Touchez l’endroit où envoyer Naïa');return}if(q.foe){toast(q.foe.F.n,q.foe.F.x,foeIcon(q.foe.k),3000);return}}
  const c=snapTile(x,y);if(free(W,c[0],c[1])&&!(sel&&sel.tile&&sel.tile[0]===c[0]&&sel.tile[1]===c[1])){snd('click');choose({tile:c})}else choose(null);
}
function aimAt(x,y){if(!sel)return;if(sel.card)ghost=snapTile(x,y);else if(sel.pow!==undefined)ghost=toGround(x,y,.05)}
function bindTouch(){
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();audio();if(phase!=='play'||shown||!W||W.over)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}const p=loc(e);T2.set(e.pointerId,p);
    if(T2.size===2){const [a,c]=[...T2.values()];drag={k:'zoom',d:hyp(a[0]-c[0],a[1]-c[1]),z:cam.Z,c:[(a[0]+c[0])/2,(a[1]+c[1])/2],px:cam.px,py:cam.py};ghost=null;return}
    drag={k:'tap',x:p[0],y:p[1],px:cam.px,py:cam.py,mv:false};if(sel&&(sel.card||sel.pow!==undefined))aimAt(p[0],p[1]-(sel.card&&e.pointerType==='touch'?0:0));
  });
  cv.addEventListener('pointermove',e=>{
    const p=loc(e);if(!T2.has(e.pointerId)){if(e.pointerType==='mouse'&&W&&phase==='play'&&!shown)aimAt(p[0],p[1]);return}T2.set(e.pointerId,p);if(!drag)return;
    if(drag.k==='zoom'&&T2.size===2){const [a,c]=[...T2.values()],d=hyp(a[0]-c[0],a[1]-c[1]),m=[(a[0]+c[0])/2,(a[1]+c[1])/2],Z=clamp(drag.z*d/drag.d,1,2.6),k=Z/drag.z,nx=drag.c[0]/VW*2-1,ny=1-drag.c[1]/VH*2;cam.Z=Z;cam.px=(m[0]/VW*2-1)-(nx-drag.px)*k;cam.py=(1-m[1]/VH*2)-(ny-drag.py)*k;panLim();return}
    if(drag.k!=='tap')return;if(hyp(p[0]-drag.x,p[1]-drag.y)>9)drag.mv=true;
    if(sel&&(sel.card||sel.pow!==undefined))aimAt(p[0],p[1]);else if(drag.mv&&cam.Z>1.01){cam.px=drag.px+(p[0]-drag.x)/VW*2;cam.py=drag.py-(p[1]-drag.y)/VH*2;panLim()}
  });
  const up=e=>{if(!T2.has(e.pointerId))return;const p=T2.get(e.pointerId);T2.delete(e.pointerId);const d=drag;if(!d||d.k!=='tap'){if(!T2.size)drag=null;return}drag=null;if(e.type==='pointercancel'||phase!=='play'||shown||!W||W.over)return;
    if(sel&&sel.card){const g=snapTile(p[0],p[1]);if(free(W,g[0],g[1]))putTower(sel.card,g[0],g[1]);else{const q=near(p[0],p[1]);if(q&&q.t)choose({t:q.t});else{snd('no');ghost=null;note('Choisissez une case verte')}}return}
    if(sel&&sel.pow!==undefined)return tap(p[0],p[1]);if(!d.mv)tap(p[0],p[1])};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{if(phase!=='play'||shown)return;e.preventDefault();const p=loc(e),z=cam.Z,Z=clamp(z*Math.exp(-e.deltaY*.0015),1,2.6),k=Z/z,nx=p[0]/VW*2-1,ny=1-p[1]/VH*2;cam.px=nx-(nx-cam.px)*k;cam.py=ny-(ny-cam.py)*k;cam.Z=Z;panLim()},{passive:false});
  /* cartes : toucher pour choisir, ou faire glisser jusqu'à la case */
  const tr=$('#phr-tray');let cd=null;
  tr.addEventListener('pointerdown',e=>{const c=e.target.closest('.phr-c[data-c]');if(!c||!W||shown||W.over)return;e.preventDefault();audio();try{tr.setPointerCapture(e.pointerId)}catch(_){}const p=loc(e);cd={k:c.dataset.c,x:p[0],y:p[1],out:false,was:sel&&sel.card===c.dataset.c,tile:sel&&sel.tile}});
  const off=e=>e.pointerType==='touch'?46:0;
  tr.addEventListener('pointermove',e=>{if(!cd)return;const p=loc(e);if(!cd.out&&hyp(p[0]-cd.x,p[1]-cd.y)>14){cd.out=true;choose({card:cd.k})}if(cd.out){const y=p[1]-off(e),r=boxOf(tr);const over=VW>VH?p[0]>r[0]:y>r[1];ghost=over?null:snapTile(p[0],y)}});
  const end=e=>{const c=cd;cd=null;if(!c||e.type==='pointercancel')return;if(c.out){const g=ghost;if(g&&free(W,g[0],g[1]))putTower(c.k,g[0],g[1]);else{choose(null);if(g)snd('no')}return}snd('click');if(c.tile){putTower(c.k,c.tile[0],c.tile[1]);return}choose(c.was?null:{card:c.k})};
  tr.addEventListener('pointerup',end);tr.addEventListener('pointercancel',end);
  tr.addEventListener('click',e=>{const c=e.target.closest('.phr-c[data-c]');if(c&&e.detail===0&&W&&!shown){if(sel&&sel.tile)putTower(c.dataset.c,...sel.tile);else choose(sel&&sel.card===c.dataset.c?null:{card:c.dataset.c})}});
  let sx=null;scr.addEventListener('pointerdown',e=>{sx=shown==='map'&&cho.mode!=='jour'&&!e.target.closest('button')?loc(e):null});scr.addEventListener('pointerup',e=>{if(!sx)return;const d=loc(e)[0]-sx[0];sx=null;if(Math.abs(d)>50)press(d>0?'prev':'nextm')});
}
const panLim=()=>{const m=cam.Z-1;cam.px=clamp(cam.px,-m,m);cam.py=clamp(cam.py,-m,m);if(cam.Z<=1.001)cam.px=cam.py=0};
/* ---------- boucle ---------- */
let wl=null;async function wake(on){try{if(on){if(!wl&&navigator.wakeLock){wl='…';wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}else if(wl&&wl.release){await wl.release();wl=null}}catch(e){wl=null}}
function kick(){if(!raf){lastT=performance.now();raf=requestAnimationFrame(frame)}}
let hudT=0;
function frame(now){
  raf=0;if(!alive()){wake(false);mus.on=false;fsLeave();T2.clear();return}raf=requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;if(document.hidden||!gl||lost||!SCN.k)return;clock+=dt;mus.on=true;musTick();
  if(++seen>50){slowF=slowF?slowF*.98+dt*.02:dt;if(seen>170&&slowF>.0235&&cap>.5){cap*=.82;seen=0;slowF=0;size()}}
  if(W&&phase==='play'){
    if(!shown&&!hold&&!W.over){acc=Math.min(acc+dt*speed,.2);let n=0;while(acc>=DT&&n++<14&&!W.over){step(W);acc-=DT}}
    if(W.over&&endT>0){endT-=dt;if(endT<=0){show('over');$$('.phr-big i.on').forEach((e,i)=>setTimeout(()=>{if(alive())snd('star')},200+i*330))}}
    if(sel&&sel.t&&!W.tw.includes(sel.t))choose(null);events();if(!shown&&(hudT-=dt)<0){hudT=.1;hudUp()}
  }
  camStep(dt);scene(shown&&phase==='play'?dt*.0001:dt);if(flash){const e=$('#phr-fx');e.style.background=flash>0?'#fff':'#ff2a3a';e.style.opacity=Math.abs(flash)*.6;flash*=Math.exp(-dt*6);if(Math.abs(flash)<.02){flash=0;e.style.opacity=0}}
  draw(clock,pref.q);
}
function buildDom(){
  root=document.createElement('div');root.className='phr';
  root.innerHTML=`<canvas class="phr-cv" role="img" aria-label="L’île à défendre, en 3D"></canvas><div id="phr-fx"></div><div class="phr-fl" aria-hidden="true">${'<i></i>'.repeat(16)}</div>
<div class="phr-hud" hidden>
  <div class="phr-top"><button class="phr-i" data-act="g" data-x="pause" aria-label="Menu">${ico('menu')}</button><div class="phr-s"><span class="phr-lv" aria-label="Vies">${ico('heart')}<b id="phr-l"></b></span><span aria-label="Or">${ico('coin')}<b id="phr-o"></b></span><span aria-label="Vague">${ico('wave')}<b id="phr-w"></b></span></div><button class="phr-i" data-act="g" data-x="hold" id="phr-ho"></button><button class="phr-i" data-act="g" data-x="speed" id="phr-sp" aria-label="Vitesse"></button></div>
  <p class="phr-note" id="phr-note" role="status" hidden></p>
  <div class="phr-act"><button class="phr-he" data-act="g" data-x="hero" aria-label="Naïa"><img alt=""><i></i></button>${POW.map((p,i)=>`<button class="phr-pw" data-act="g" data-x="pow-${i}" aria-label="${p.n}">${ico(p.k)}</button>`).join('')}</div>
  <div class="phr-go"><div id="phr-pre"></div><button id="phr-call" data-act="g" data-x="call"></button></div>
  <div id="phr-tray"></div>
</div><div class="phr-toast" id="phr-toast" aria-live="polite"></div><div class="phr-scr" id="phr-scr"></div>`;
  cv=$('.phr-cv');hud=$('.phr-hud');scr=$('#phr-scr');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{lost=false;const m=+SCN.k||0;try{initGL();buildScene(m)}catch(e){}});bindTouch();
}

/* ==================== 10. fiche du jeu ==================== */
const spec={
  name:'Le Dernier Phare',alias:'Défense de tours en 3D',fam:'arcade',ord:17,pal:'sea',noun:'partie',levels:[['std','Classique']],tally:n=>`${n} étoile${n>1?'s':''}`,
  direct:true,still:true,
  rule:'Bâtissez des tours pour arrêter la brume avant qu’elle n’éteigne le phare.',
  rules:'<ul><li>Voir l’écran Comment jouer.</li></ul>',
  vignette:`<defs><linearGradient id="v-phr-s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1b2a66"/><stop offset=".6" stop-color="#5a4fa8"/><stop offset="1" stop-color="#e58a6c"/></linearGradient><linearGradient id="v-phr-b" x1="1" y1="0" x2="0" y2="0"><stop stop-color="#ffe9a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient><linearGradient id="v-phr-g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7ec65a"/><stop offset="1" stop-color="#3f8a48"/></linearGradient></defs>
<path fill="url(#v-phr-s)" d="M0 0h96v96H0z"/><path d="M66 25-6 6v36z" fill="url(#v-phr-b)"/><path d="M0 70h96v26H0z" fill="#1f7fae"/><path d="M0 76c16-5 30 3 48-1s32 3 48-1" stroke="#9fe6f2" stroke-width="1.600" fill="none" opacity=".7"/><path d="M8 82c0-14 20-19 44-19s40 5 40 17c0 10-18 13-42 13S8 92 8 82z" fill="#efd79c"/><path d="M13 78c1-11 19-16 39-16s35 5 35 14c0 9-16 11-37 11s-38-1-37-9z" fill="url(#v-phr-g)"/>
<path d="M58 73 61 32h12l3 41z" fill="#f6f1e6"/><path d="M59.700 50h14.700l.8 11H59zM60.800 34h12.400l.6 8H60.300z" fill="#d6453a"/><path d="M58 32h18v-3H58z" fill="#4a4f5e"/><path d="M61.500 29h11V19h-11z" fill="#fff3c0"/><path d="M59.500 19h15L67 10z" fill="#d6453a"/><circle cx="67" cy="24" r="9" fill="#fff0b0" opacity=".45"/>
<path d="M33 75V60l2-2v-4h3v3h3v-3h3v3h3v-3h3v4l2 2v15z" fill="#cfc8b8"/><path d="M33 75V60l2-2v-4h3v3h2v18z" fill="#a69f90"/><path d="M40 75v-7a3 3 0 0 1 6 0v7z" fill="#6c4427"/><path d="M34 52 54 46" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/><path d="M47 42c4 2 5 6 4 10" stroke="#f0b93a" stroke-width="2" fill="none"/>
<path d="M12 84c0-9 4-15 10-15s10 6 10 15c-3 2-17 2-20 0z" fill="#2b2450"/><path d="M21 70l2-7 2 7z" fill="#58c26e"/><circle cx="19" cy="78" r="2.300" fill="#ffd447"/><circle cx="26" cy="78" r="2.300" fill="#ffd447"/>`,
  glyph:'<path d="M19 42 21 18h8l2 24z" fill="#fff"/><path d="M20 15h10l-5-7z" fill="#fff"/><path d="M18 16 3 11v10zM32 16l13-5v10z" fill="#fff" opacity=".6"/>',
  setup(ct){
    CT=ct;ct.css(CSS);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&root){T2.clear();drag=null;if(W&&phase==='play'&&!shown&&!W.over&&alive())show('pause');if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}else if(ac&&root&&alive())ac.resume().catch(()=>{})});
    document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.ps;if(!k||!alive())return;pref[k]=+e.target.value/100;e.target.parentNode.querySelector('output').textContent=e.target.value+' %';savePref();audio();if(mast){mast.gain.value=pref.vol*.8;musG.gain.value=pref.mus*.5}});
    document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.ps==='vol'&&alive())snd('coin')});
  },
  gen:()=>({}),init:()=>({st:{}}),score:()=>totalStars(),
  render(S){if(!root)buildDom();if(root.parentNode!==CT.board){CT.board.className='';CT.board.replaceChildren(root)}if(alive())kick()},
  fit(S){this.render(S);CT.board.removeAttribute('style');size();if(gl&&SCN.k){layout(true);if(W&&phase==='play')hudUp(true)}},
  resumed(){
    CT.sub('Classique');let ok=!!gl;if(!gl){try{ok=initGL()}catch(e){console.error(e);ok=false}}if(!ok){gl=null;setPhase('no3d');show('no3d');return}
    seen=0;slowF=0;size();buildScene(clamp(pref.last|0,0,11));$('.phr-he img').src=manIcon('naia');title();kick();
  },
  tools:()=>'',
  act(S,x,el){press(x,el)},
  key(S,e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key.toLowerCase();if(!W||phase!=='play'||W.over)return;
    if(k==='escape'){if(sel)choose(null);else press(shown?'resume':'pause');return}if(shown)return;
    if(k>='1'&&k<='6'){const c=TK[+k-1];if(+k<=W.lvT)choose(sel&&sel.card===c?null:{card:c})}else if(k===' '||k==='p')press('hold');else if(k==='n'||k==='enter')press('call');else if(k==='v'||k==='f')press('speed');else if(k==='a')press('pow-0');else if(k==='z')press('pow-1');else if(k==='e')press('pow-2');else if(k==='h')press('hero');else if(k==='u'&&sel&&sel.t){const l=nexts(W,sel.t);if(l.length===1)press('up-'+l[0])}else return;e.preventDefault();
  }
};
const CSS=`#app.gm-brume{color-scheme:dark;--sl:0%;--sc1:#0f1c3a;--sc2:#0a1228;--ink:#f3f1e8}
#app.gm-brume .game{inset:0!important}
.gm-brume .gbar,.gm-brume .tools{display:none}.gm-brume .stage{padding:0;display:block}.gm-brume #board{position:absolute;inset:0;touch-action:auto}
.phr{position:absolute;inset:0;overflow:hidden;color:#f3f1e8;background:#0d1a38;font-family:Outfit,system-ui,sans-serif;--ac:#ffc94d;--pn:rgba(18,26,54,.86);--mu:#c3c9de;--pt:max(10px,env(safe-area-inset-top,0px),var(--mt,0px));--pl:max(10px,env(safe-area-inset-left,0px));--pr:max(10px,env(safe-area-inset-right,0px));--pb:max(10px,env(safe-area-inset-bottom,0px))}
.phr [hidden]{display:none!important}.phr img{-webkit-user-drag:none;user-select:none;pointer-events:none}
.phr-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}#phr-fx{position:absolute;inset:0;pointer-events:none;opacity:0}
.phr svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round;flex:none}
.phr-hud{position:absolute;inset:0;pointer-events:none}.phr-hud button,#phr-tray{pointer-events:auto}
.phr-i{width:44px;height:44px;border-radius:14px;background:var(--pn);color:#f3f1e8;display:grid;place-items:center;flex:none;font-size:17px;font-weight:600}.phr-i[aria-pressed=true]{background:var(--ac);color:#231703}.phr-i:disabled{opacity:.3}.phr-i.sm{width:40px;height:40px;background:rgba(255,255,255,.1)}
.phr-top{position:absolute;left:var(--pl);right:var(--pr);top:var(--pt);display:flex;gap:6px;height:44px}
.phr-s{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-evenly;background:var(--pn);border-radius:14px;padding:0 4px}.phr-s span{display:flex;align-items:center;gap:4px}.phr-s b{font-size:17px;font-weight:600;font-variant-numeric:tabular-nums}.phr-s svg{width:20px;height:20px}
.phr-lv.hit{animation:phrh .5s}@keyframes phrh{20%{transform:scale(1.35);color:#ff6b6b}}
.phr-note{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--pt) + 52px);margin:0;max-width:calc(100% - 24px);width:max-content;background:var(--pn);border-radius:12px;padding:7px 13px;font-size:15px;font-weight:500;line-height:1.25;text-align:center}
#phr-tray{position:absolute;left:var(--pl);right:var(--pr);bottom:var(--pb);background:var(--pn);border-radius:20px;padding:6px;touch-action:none;max-width:560px;margin:0 auto}
.phr-cards{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}
.phr-c{border-radius:14px;display:grid;justify-items:center;padding:1px 0 4px;background:rgba(255,255,255,.07);color:#f3f1e8;touch-action:none}.phr-c img{width:100%;max-width:56px;aspect-ratio:1}.phr-c span{font-size:15px;line-height:1.1;font-weight:600;color:var(--ac);font-variant-numeric:tabular-nums}.phr-c[aria-pressed=true]{background:#f3f1e8}.phr-c[aria-pressed=true] span{color:#7a4c00}.phr-c.poor img{filter:grayscale(.8) brightness(.7)}.phr-c.poor span{color:#ff9d8f}.phr-c.lock{background:none}.phr-c.lock img{filter:brightness(0);opacity:.35}.phr-c.lock span{color:var(--mu);line-height:0}.phr-c.lock svg{width:16px;height:16px}
.phr-act{position:absolute;left:var(--pl);bottom:calc(var(--pb) + 94px);display:flex;gap:6px}
.phr-pw,.phr-he{width:50px;height:50px;border-radius:50%;position:relative;background:var(--pn);color:#f3f1e8;display:grid;place-items:center}.phr-pw::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(rgba(6,10,26,.78) calc(var(--c,0)*360deg),transparent 0)}.phr-pw svg{width:26px;height:26px;position:relative;opacity:.55}.phr-pw.rdy{box-shadow:inset 0 0 0 2px var(--ac)}.phr-pw.rdy svg{opacity:1;color:var(--ac)}.phr-pw[aria-pressed=true]{background:var(--ac)}.phr-pw[aria-pressed=true] svg{color:#231703}
.phr-he{background:conic-gradient(#63d98a calc(var(--h,1)*360deg),rgba(255,255,255,.18) 0)}.phr-he::before{content:"";position:absolute;inset:3px;border-radius:50%;background:#1c2a58}.phr-he img{position:absolute;left:4px;top:1px;width:42px;height:42px;border-radius:0 0 21px 21px}.phr-he i{position:absolute;right:-3px;bottom:-3px;min-width:20px;height:20px;border-radius:10px;background:var(--ac);color:#231703;font:600 13px/20px Outfit,sans-serif;text-align:center}.phr-he.off img{filter:grayscale(1) brightness(.6)}.phr-he[aria-pressed=true]{box-shadow:0 0 0 3px var(--ac)}
.phr-go{position:absolute;right:var(--pr);bottom:calc(var(--pb) + 94px);display:grid;justify-items:end;gap:5px}
#phr-call{min-height:50px;border-radius:16px;background:linear-gradient(#ffd76e,#f5ab2c);color:#2a1a02;padding:4px 14px;display:grid;justify-items:center;align-content:center;line-height:1.15}#phr-call b{font-size:16px;font-weight:600}#phr-call span{font-size:13px;font-variant-numeric:tabular-nums}
#phr-pre{display:flex;gap:3px}#phr-pre button{position:relative;width:40px;height:40px;border-radius:12px;background:var(--pn)}#phr-pre img{width:40px;height:40px}#phr-pre i{position:absolute;right:2px;bottom:0;font:600 13px/1.1 Outfit,sans-serif;color:#fff;text-shadow:0 0 3px #000,0 1px 3px #000}
.phr-tp{display:grid;gap:7px}.phr-tn{display:flex;align-items:center;gap:8px}.phr-tn>img{width:46px;height:46px}.phr-tn>div{flex:1;min-width:0;display:grid}.phr-tn b{font-size:17px;font-weight:600;line-height:1.15}.phr-tn small{font-size:13.500px;color:var(--mu)}
.phr-up{display:grid;gap:6px}.phr-up.two{grid-template-columns:1fr 1fr}.phr-up button{border-radius:14px;background:linear-gradient(#36508f,#2a3f78);color:#f3f1e8;text-align:left;padding:8px 11px;display:grid;grid-template-columns:1fr auto;gap:1px 8px;align-items:center}.phr-up b{font-size:15.500px;font-weight:600;line-height:1.15}.phr-up span{font-size:13.500px;line-height:1.25;color:#d5dcf2;grid-row:2;grid-column:1/-1}.phr-up button>i{font-style:normal;font-size:16px;font-weight:600;color:var(--ac);display:flex;gap:3px;align-items:center}.phr-up i svg{width:17px;height:17px}.phr-up .poor{opacity:.62}.phr-up .poor>i{color:#ff9d8f}.phr-up p{margin:0;font-size:14.500px;color:var(--mu);line-height:1.3}.phr-up.two button{align-content:start;grid-template-columns:1fr}.phr-up.two button>i{grid-row:3}
.phr-ta{display:flex;gap:6px}.phr-ta .phr-b{flex:1;min-height:44px;font-size:14.500px;display:flex;align-items:center;justify-content:center;gap:6px;padding:4px 6px}.phr-ta svg{width:19px;height:19px}.phr-ta [aria-pressed=true]{background:var(--ac);color:#231703}
.phr-fl{position:absolute;inset:0;pointer-events:none;overflow:hidden}.phr-fl i{position:absolute;font:600 15px/1 Outfit,sans-serif;opacity:0;margin-left:-14px;text-shadow:0 1px 3px rgba(0,0,0,.8),0 0 2px #000;white-space:nowrap}.phr-fl .g{color:#ffd766}.phr-fl .r{color:#ff6b6b;font-size:24px}.phr-fl .on{animation:phrf .9s ease-out both}@keyframes phrf{0%{opacity:0;transform:translateY(4px) scale(.7)}15%{opacity:1;transform:translateY(-4px) scale(1.1)}100%{opacity:0;transform:translateY(-34px)}}
.phr-toast{position:absolute;left:50%;transform:translateX(-50%);top:calc(var(--pt) + 92px);width:max-content;max-width:calc(100% - 32px);background:var(--pn);border-radius:16px;padding:9px 15px;display:flex;gap:10px;align-items:center;opacity:0;pointer-events:none;font-size:15px;line-height:1.3}.phr-toast.im{padding-left:8px}.phr-toast img{width:52px;height:52px;flex:none}.phr-toast div{display:grid}.phr-toast b{font-size:17px;font-weight:600}.phr-toast.on{animation:phrt var(--ms,2.4s) ease both}@keyframes phrt{0%{opacity:0;margin-top:-10px}8%,88%{opacity:1;margin-top:0}100%{opacity:0}}
.phr-scr{position:absolute;inset:0;display:grid;place-items:center;overflow-y:auto;padding:var(--pt) var(--pr) var(--pb) var(--pl);background:rgba(8,13,32,.55);touch-action:pan-y}
.phr-scr[data-n=title],.phr-scr[data-n=map]{place-items:stretch;background:linear-gradient(rgba(8,13,32,.78),rgba(8,13,32,.42) 20%,transparent 34%,transparent 46%,rgba(8,13,32,.82) 82%)}
.phr-home,.phr-map{display:flex;flex-direction:column;gap:8px;max-width:440px;width:100%;margin:0 auto;min-height:100%}.phr-gap{flex:1;min-height:20px}
.phr-home h2{margin:54px 0 0;text-align:center;font-size:clamp(30px,11.4vw,46px);line-height:1;font-weight:600;letter-spacing:-.02em;text-shadow:0 3px 18px rgba(5,10,30,.7)}.phr-sub{margin:0;text-align:center;font-size:17px;text-shadow:0 1px 6px #0a1228}
.phr-x{position:absolute;left:var(--pl);top:var(--pt);z-index:2}.phr-xl{position:absolute;right:var(--pr);top:var(--pt);z-index:2}
.phr-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.phr-col{display:grid;gap:8px}
.phr-b{min-height:52px;border-radius:16px;font-size:17px;font-weight:600;line-height:1.15;padding:7px 12px;color:#f3f1e8}.phr-b small{display:block;font-size:13.500px;font-weight:400;opacity:.85;margin-top:2px}.phr-b.pri{background:linear-gradient(#ffd76e,#f5ab2c);color:#2a1a02}.phr-b.lt{background:rgba(56,76,138,.82)}.phr-b.txt{min-height:44px;font-weight:500;color:#dfe4f5}.phr-b:disabled{opacity:.5}.phr-b svg{width:17px;height:17px;vertical-align:-3px}.phr button:active{transform:scale(.97)}
.phr-hd{display:flex;align-items:center;gap:10px}.phr-hd h3{flex:1;margin:0;font-size:25px;font-weight:600;line-height:1.1;text-shadow:0 1px 8px rgba(5,10,30,.6)}.phr-hd .phr-i{background:rgba(56,76,138,.82)}.phr-tot{display:flex;gap:4px;align-items:center;font-size:18px;font-weight:600;color:var(--ac)}
.phr-card{width:min(440px,100%);background:rgba(18,26,54,.95);border-radius:24px;padding:16px;display:grid;gap:13px}.phr-card.mid{width:min(340px,100%);text-align:center;padding:20px}.phr-card.mid h3{margin:0;font-size:29px;font-weight:600;line-height:1.1}.phr-card h3.ok{color:var(--ac)}.phr-card p{margin:0;font-size:16px;line-height:1.4;color:#dfe4f5}.phr-k{font-size:15px!important;color:var(--mu)!important;text-align:center}.phr-k svg{width:17px;height:17px;vertical-align:-3px}.phr-gold{color:var(--ac)!important;font-weight:600}
.phr-mc{background:rgba(18,26,54,.9)}.phr-nav{display:flex;align-items:center;justify-content:space-between;text-align:center}.phr-nav.one{justify-content:center}.phr-nav div{display:grid}.phr-nav small{font-size:14px;color:var(--mu)}.phr-nav b{font-size:25px;font-weight:600;line-height:1.1}
.phr-mods{list-style:none;margin:0;padding:0;display:grid;gap:6px}.phr-mods li{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 12px;font-size:15px;color:#dfe4f5;display:grid}.phr-mods b{color:var(--ac);font-weight:600}
.phr-df{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.phr-df button{border-radius:14px;background:rgba(255,255,255,.08);min-height:58px;display:grid;justify-items:center;align-content:center;gap:4px;font-size:16px;font-weight:500;color:#f3f1e8}.phr-df [aria-pressed=true]{background:#f3f1e8;color:#16204a;font-weight:600}
.phr-st{display:inline-flex;gap:1px}.phr-st i{color:rgba(160,170,205,.45);line-height:0}.phr-st i.on{color:#f0a91f}.phr-st svg{width:17px;height:17px}.phr-big .phr-st svg{width:58px;height:58px}.phr-big i.on{animation:phrs .45s both cubic-bezier(.2,1.8,.4,1)}.phr-big i:nth-child(1){animation-delay:.2s}.phr-big i:nth-child(2){animation-delay:.53s;transform:translateY(-8px)}.phr-big i:nth-child(3){animation-delay:.86s}@keyframes phrs{0%{scale:0;opacity:0}100%{scale:1;opacity:1}}
.phr-shop{display:grid;gap:7px}.phr-shop>div{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.07);border-radius:15px;padding:7px 8px 7px 13px}.phr-shop>div>div{flex:1;min-width:0;display:grid}.phr-shop b{font-size:17px;font-weight:600}.phr-shop span{font-size:14px;color:var(--mu);line-height:1.25}.phr-shop em{font-style:normal;color:#8fe3ab}.phr-shop .phr-b{min-width:68px;min-height:44px}.phr-pip{display:flex;gap:4px}.phr-pip i{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.2)}.phr-pip .on{background:var(--ac)}
.phr-fg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.phr-fg button{border-radius:14px;background:rgba(255,255,255,.08)}.phr-fg img{width:100%;max-width:84px;display:block;margin:auto}.phr-fg .no img{filter:brightness(0);opacity:.4}.phr-fg [aria-pressed=true]{background:rgba(255,201,77,.35)}.phr-foe{display:flex;gap:12px;align-items:center}.phr-foe img{width:88px;height:88px;flex:none}.phr-foe b{font-size:20px;font-weight:600}.phr-foe small{font-size:14px;color:var(--mu)}
.phr-card ul:not(.phr-mods){margin:0;padding:0;list-style:none;display:grid;gap:10px;font-size:16px;line-height:1.38;color:#dfe4f5}.phr-card li b{color:var(--ac);font-weight:600}
.phr-f{display:grid;grid-template-columns:1fr auto;gap:7px;font-size:16px;font-weight:500}.phr-f output{color:var(--mu)}.phr-f input{grid-column:1/-1;width:100%;height:32px;margin:0;accent-color:var(--ac);touch-action:pan-y}
.phr-seg{grid-column:1/-1;display:flex;background:rgba(255,255,255,.1);border-radius:14px;padding:4px;gap:2px}.phr-seg button{flex:1;min-height:42px;border-radius:11px;font-size:15px;font-weight:500;color:#f3f1e8}.phr-seg [aria-pressed=true]{background:#f3f1e8;color:#16204a;font-weight:600}
@media(orientation:portrait){.phr:not(.phr-ls):has(#phr-tray.sel) :is(.phr-act,.phr-go){display:none}}
/* paysage : tours à droite, pouvoirs à gauche ; phr-rot couche l'image, dont la gauche est alors en haut de l'écran */
.phr-rot{inset:0 auto auto 0;transform-origin:0 0;transform:translateX(var(--ch)) rotate(90deg);--pl:max(12px,env(safe-area-inset-top,0px),var(--mt,0px));--pr:max(12px,env(safe-area-inset-bottom,0px));--pt:max(8px,env(safe-area-inset-right,0px));--pb:max(8px,env(safe-area-inset-left,0px))}.phr-rot .phr-scr{touch-action:manipulation}.phr-rot input{touch-action:none}
.phr-ls .phr-top{right:auto;width:min(430px,56%)}.phr-ls #phr-tray{left:auto;top:var(--pt);bottom:auto;width:178px;margin:0}.phr-ls #phr-tray.sel{width:232px;max-height:calc(100% - var(--pt) - var(--pb));overflow-y:auto;touch-action:pan-y}.phr-ls .phr-cards{grid-template-columns:repeat(3,1fr)}.phr-ls .phr-act{flex-direction:column;bottom:var(--pb)}.phr-ls .phr-go{bottom:var(--pb)}.phr-ls:has(#phr-tray.sel) .phr-go{right:calc(var(--pr) + 240px)}
.phr-ls .phr-up.two{grid-template-columns:1fr}.phr-ls .phr-up.two button{grid-template-columns:1fr auto}.phr-ls .phr-up.two button>i{grid-row:1;grid-column:2}.phr-ls .phr-ta{flex-wrap:wrap}.phr-ls .phr-ta .phr-b{min-height:40px;font-size:13.500px}
.phr-ls .phr-toast{top:calc(var(--pt) + 50px);left:38%}.phr-ls .phr-note{left:38%;top:calc(var(--pt) + 48px)}
.phr-ls .phr-scr[data-n=title],.phr-ls .phr-scr[data-n=map]{background:linear-gradient(90deg,rgba(8,13,32,.85),rgba(8,13,32,.5) 42%,transparent 60%)}.phr-ls .phr-home,.phr-ls .phr-map{width:min(390px,48%);margin:0;gap:6px}.phr-ls .phr-home h2{margin:0;font-size:32px;text-align:left}.phr-ls .phr-sub{text-align:left;font-size:15px}.phr-ls .phr-gap{min-height:0}.phr-ls .phr-home{padding-left:52px}.phr-ls .phr-home .phr-b{min-height:46px;font-size:16px}.phr-ls .phr-home .txt{min-height:40px}
.phr-ls .phr-card{width:min(600px,100%)}.phr-ls .phr-mc{width:100%;padding:12px;gap:9px}.phr-ls .phr-shop{grid-template-columns:1fr 1fr}.phr-ls .phr-shop>div{gap:6px}.phr-ls .phr-fg{grid-template-columns:repeat(8,1fr)}.phr-ls .phr-card.mid{width:min(500px,100%);padding:14px 18px;gap:9px}.phr-ls .phr-card.mid .phr-col{grid-template-columns:1fr 1fr}.phr-ls .phr-big .phr-st svg{width:44px;height:44px}
@media(max-width:350px){.phr-s b{font-size:15px}.phr-i{width:40px}}
@media(prefers-reduced-motion:reduce){.phr-fl .on,.phr-toast.on,.phr-big i.on{animation-timing-function:linear}}`;
(window.CTQ=window.CTQ||[]).push(['brume',spec]);
})();
