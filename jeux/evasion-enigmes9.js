/* Évasion : neuvième partie de la bibliothèque d'énigmes (à charger après la huitième).
   mesure (musique), fuseaux (heures du monde), perforee (cartes), cordes (emmêlées), differences, poulies, levier, reseau, chargement, pigpen. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.equations)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,bfs,list,fz,setFx,snd,say,bad,ri,pick,hash}=X,mix=a=>X.mix(a),{seqTo,bold,INK,GO,s_,L_,DV,dots,txt,tile,next}=X.kit;
const sum=a=>a.reduce((x,y)=>x+y,0);

/* ---------- mesure : compléter chaque mesure pour que le compte des temps soit juste ---------- */
const NV=[1,2,3,4,6,8],NN=['la croche','la noire','la noire pointée','la blanche','la blanche pointée','la ronde'],NT=['½','1','1 ½','2','3','4'];
const note=(k,c='#1c1a20')=>E(0,0,6.500,4.800,k>2?'none':c,`stroke="${c}" stroke-width="2" transform="rotate(-20)"`)+(k<5?W('M6 -2V-27',c,2):'')+(k===0?W('M6 -27Q14 -20 11 -12',c,2.500):'')+(k===2||k===4?C(12,0,2,c):'');
PZ.mesure={
  gen(L){const nm=[2,3,4,4][L];return{m:seqTo(nm).map(()=>{const tot=L>1&&ri(2)?6:8;for(;;){const l=[];let s=0;while(s<tot){const v=pick(L<1?[1,3,3,1]:[0,1,2,3,1,3]);if(s+NV[v]>tot)break;l.push(v);s+=NV[v]}if(s!==tot||l.length<3||l.length>5)continue;const g=mix(seqTo(l.length)).slice(0,L>2?2:1);return{t:tot/2,l,g}}})}},
  init:d=>({v:d.m.map(m=>m.g.map(()=>-1))}),
  draw(S,d,q){
    const n=d.m.length,per=2,w=152;
    return d.m.map((m,i)=>{const x=24+i%per*160,y=n>2?102+(i>>1)*88:126+(i>>1)*92,k=m.l.length,g=(w-34)/k;return R(x,y-30,w,66,'#f8f1de',5)+W(seqTo(5).map(j=>`M${x+4} ${y-14+j*7}h${w-8}`).join(''),'#8a8272',1)+W(`M${x+w-3} ${y-14}v28`,'#1c1a20',2)+T(x+13,y-1,m.t,17,'#1c1a20',bold)+T(x+13,y+13,4,17,'#1c1a20',bold)+m.l.map((v,j)=>{const a=m.g.indexOf(j),cx=x+28+g*(j+.5);if(a<0)return at(cx,y+7,note(v),.92);const o=q.v[i][a];return H(`q-${i}${a}`,+(cx-Math.max(15,g/2)).toFixed(1),y-30,+Math.max(30,g).toFixed(1),66,R((cx-12).toFixed(1),y-26,24,58,'#ffd36b','4','opacity=".75" stroke="#b07a1c" stroke-width="1.500"')+(o<0?T(cx.toFixed(1),y+8,'?',18,'#5a3a10',bold):at(cx,y+7,note(o),.92)))}).join('')}).join('')
      +seqTo(6).map(k=>at(50+k*52,286,R(-24,-34,48,56,'#ffffff12',6)+note(k,'#f3dfb4')+T(0,18,NT[k],12,GO,bold))).join('')+txt(246-(n>2?0:20),'Durées, en temps :',12)+txt(326,'Le chiffre du haut dit combien de temps compte la mesure.',12)+B('q-ok',110,338,140,42,'Jouer',1);
  },
  tap(c,d,q){if(c==='ok'){const n=d.m.findIndex((m,i)=>q.v[i].some(v=>v<0)||sum(m.l.map((v,j)=>{const a=m.g.indexOf(j);return NV[a<0?v:q.v[i][a]]}))!==m.t*2);if(n<0)return true;bad(q.v[n].some(v=>v<0)?`Il manque une note à la mesure ${n+1}.`:`La mesure ${n+1} boite : le compte n’y est pas.`);return false}const i=+c[0],a=+c[1];q.v[i][a]=(q.v[i][a]+1)%6;snd('cran');return false},
  hint(d,q){const f=m=>{const r=m.t*2-sum(m.l.filter((_,j)=>!m.g.includes(j)).map(v=>NV[v]));return r/2};return['Additionnez les durées déjà écrites : ce qui manque pour arriver au chiffre du haut est la durée à ajouter.',`Il manque, dans l’ordre des mesures : ${d.m.map(m=>(''+f(m)).replace('.5',' ½').replace(/^0 /,'')).join(' ; ')} temps.`,`Par exemple : ${d.m.map((m,i)=>`mesure ${i+1}, ${m.g.map(j=>NN[m.l[j]]).join(' et ')}`).join(' ; ')}.`]}
};

/* ---------- fuseaux : quelle heure est-il là-bas ? e.v [[ville, « à … », décalage],…] (six), par rapport à la première ligne de repère ---------- */
const VI=[['Los Angeles','à Los Angeles',-9],['New York','à New York',-6],['Dakar','à Dakar',-1],['Paris','à Paris',0],['Nairobi','à Nairobi',2],['Tokyo','à Tokyo',8]];
const hh=h=>`${((h%24)+24)%24} h`,dl=o=>o?`${o>0?'+':'−'}${Math.abs(o)} h`:'repère';
PZ.fuseaux={
  gen(L,e){const v=e.v||VI,z=v.findIndex(x=>!x[2]);return{r:seqTo([2,2,3,3][L]).map((_,i)=>{const[a,b]=L<1?[z,pick(seqTo(6).filter(x=>x!==z))]:mix(seqTo(6)).slice(0,2),h=ri(24),t=L>1?3+ri(9):0,k=L>2&&i%2;const o=v[b][2]-v[a][2];return{a,b,h,t,k,s:(((k?h-t+o:h+t+o)%24)+24)%24}})}},
  init:()=>({i:0,h:12}),
  draw(S,d,q,e){
    const v=e.v||VI,r=d.r[q.i],a=(q.h%12)/12*2*Math.PI-Math.PI/2,Q=!r.t?[`Il est ${hh(r.h)} ${v[r.a][1]}.`,`Quelle heure est-il ${v[r.b][1]} ?`]:r.k?[`Arrivée ${v[r.a][1]} à ${hh(r.h)}, après ${r.t} h de vol.`,`Quelle heure était-il ${v[r.b][1]} au départ ?`]:[`Départ ${v[r.a][1]} à ${hh(r.h)}, pour ${r.t} h de vol.`,`Quelle heure sera-t-il ${v[r.b][1]} à l’arrivée ?`];
    return v.map((c,i)=>{const x=24+i*52;return R(x,78,50,58,i===r.a?'#ffd36b44':i===r.b?'#7dff9a33':['#1c2c4a','#24365a'][i&1],4,'stroke="#8fb0ff" stroke-opacity=".5"')+T(x+25,100,c[0],fz(c[0],11,46),'#fff',bold)+T(x+25,122,dl(c[2]),12.500,GO,bold)}).join('')
      +txt(164,Q[0],14.500,INK)+txt(184,Q[1],14.500,GO,bold)+at(180,248,C(0,0,50,'#f8f1de','stroke="#8a5a1c" stroke-width="5"')+seqTo(12).map(i=>{const b=i/6*Math.PI;return R(-1.500,-44,3,i%3?5:9,'#2a1a10',0,`transform="rotate(${i*30})"`)}).join('')+W(`M0 0L${(26*Math.cos(a)).toFixed(1)} ${(26*Math.sin(a)).toFixed(1)}`,'#2a1a10',5)+W('M0 0V-38','#2a1a10',3)+C(0,0,4,'#b3322e'))+R(250,228,82,40,'#0c1a14',8,'stroke="#4fb36a" stroke-width="2"')+T(291,256,hh(q.h),21,'#7dff9a',bold)+T(78,252,q.h<6||q.h>21?'nuit':q.h<12?'matin':q.h<18?'après-midi':'soir',14,INK)
      +[[-5,24],[-1,80],[1,136],[5,192]].map(([n,x])=>B(`q-${n<0?'m':'p'}${Math.abs(n)}`,x,316,52,44,`${n<0?'−':'+'}${Math.abs(n)}`)).join('')+B('q-ok',250,316,86,44,'Valider',1)+dots(d.r.length,q.i,378);
  },
  tap(c,d,q){if(c==='ok'){const r=d.r[q.i];if(q.h===r.s)return next(q,d.r.length,'heure','Exact. Autre question.');q.i=0;bad(`Il n’est pas ${hh(q.h)} là-bas. On reprend.`);return false}q.h=(q.h+(c[0]==='m'?-1:1)*+c.slice(1)+24)%24;snd('cran');return false},
  hint(d,q,e){const v=e.v||VI,r=d.r[q.i],o=v[r.b][2]-v[r.a][2];return['Plus on va vers l’est, plus il est tard. Le décalage entre deux lieux est la différence entre leurs deux nombres.',`${v[r.b][0]} a ${Math.abs(o)} h ${o<0?'de moins':'de plus'} que ${v[r.a][0]}${r.t?` ; ${r.k?'retirez':'ajoutez'} aussi les ${r.t} h de vol`:''}.`,`Il faut afficher ${hh(r.s)}.`]}
};

/* ---------- carte perforée : chaque colonne est une lettre ; e.w liste de mots (cinq ou six lettres) ---------- */
const BW=[16,8,4,2,1],lt=n=>String.fromCharCode(64+n),ln=c=>c.charCodeAt(0)-64;
PZ.perforee={
  gen(L,e){const w=pick(e.w.filter(m=>L<1?m.length<6:m.length>4)),o=mix(BW.slice());return{w,o:L<2?BW:o,x:L<2?'':mix([...'ABDHP']).join('')}},
  init:d=>({v:[...d.w].map(()=>0),k:0}),
  draw(S,d,q){
    const n=d.w.length,g=Math.min(44,230/n),x0=84,y0=84,ex=d.x?[...d.x]:[];
    const col=(c,x,z)=>d.o.map((b,j)=>R((x-6).toFixed(1),y0+10+j*24,12,17,ln(c)&b?'#1b1620':'#d8c08a',2,ln(c)&b?'':'stroke="#b89a5a"')).join('');
    return P(`M${x0-54} ${y0}H${x0+n*g+12}V${y0+136}H${x0-42}L${x0-54} ${y0+124}Z`,'#f0dca8','stroke="#8a6a2c" stroke-width="2"')+(ex.length?'':d.o.map((b,j)=>T(x0-32,y0+24+j*24,b,14,'#6a4a1c',bold)).join(''))+(ex.length?T(x0-30,y0+66,'?',26,'#a8844a',bold):'')+[...d.w].map((c,i)=>col(c,x0+(i+.5)*g)).join('')
      +`<g ${A('faux','esc-shake')}>`+[...d.w].map((c,i)=>{const x=x0+(i+.5)*g;return H('q-c'+i,+(x-g/2).toFixed(1),y0+142,+g.toFixed(1),44,R((x-g/2+2).toFixed(1),y0+144,(g-4).toFixed(1),38,q.k===i?'#ffd36b44':'#0d0f16',5,`stroke="${q.k===i?GO:'#d9a441'}" stroke-width="${q.k===i?2.500:1.200}"`)+T(x.toFixed(1),y0+171,q.v[i]?lt(q.v[i]):'·',22,GO,bold))}).join('')+'</g>'
      +(ex.length?txt(292,'Fiches témoins :',12)+ex.map((c,i)=>at(44+i*62,0,R(-12,298,24,38,'#f0dca8',3,'stroke="#8a6a2c"')+d.o.map((b,j)=>R(-7,301+j*6.700,14,5,ln(c)&b?'#1b1620':'#d8c08a',1)).join('')+T(23,323,c,18,GO,bold))).join(''):T(180,296,'A = 1, B = 2, C = 3… Z = 26',14,INK,bold)+txt(318,'Additionnez les rangées percées de chaque colonne.',12.500))
      +[['m5','−5'],['m1','−1'],['p1','+1'],['p5','+5']].map(([k,t],i)=>B('q-'+k,24+i*54,342,50,42,t)).join('')+B('q-ok',246,342,90,42,'Lire',1);
  },
  tap(c,d,q){if(c==='ok'){const n=q.v.filter((v,i)=>v===ln(d.w[i])).length;if(n===d.w.length)return true;bad(`${n} lettre${s_(n)} juste${s_(n)} sur ${d.w.length}.`);return false}if(c[0]==='c'){q.k=+c[1];snd('tap');return false}q.v[q.k]=((q.v[q.k]+(c[0]==='m'?-1:1)*+c[1]+26)%27+27)%27+1;if(q.v[q.k]>26)q.v[q.k]-=26;snd('cran');return false},
  hint:d=>[d.x?`Chaque fiche témoin n’a qu’un trou : A vaut 1, B 2, D 4, H 8 et P 16. Elles donnent donc la valeur de chaque rangée.`:'Chaque rangée a sa valeur. Pour une colonne, additionnez les rangées percées, puis comptez dans l’alphabet.',`De haut en bas, les rangées valent ${d.o.join(', ')}. La première lettre est ${d.w[0]}.`,`Le mot est ${d.w}.`]
};

/* ---------- cordes : suivre une corde dans un enchevêtrement ; e.bas(i) dessin accroché en bas, e.haut nom d'une attache (« cheville ») ---------- */
PZ.cordes={
  gen(L){const n=[4,5,6,6][L],k=[4,6,8,10][L];for(;;){const w=[];for(let i=0;i<k;i++){const l=[];for(let j=i&1;j<n-1;j++)if(ri(5)<3){l.push(j);j++}w.push(l)}const p=seqTo(n).map(i=>w.reduce((x,l)=>l.includes(x)?x+1:l.includes(x-1)?x-1:x,i));if(p.filter((x,i)=>x===i).length>1||w.some(l=>!l.length))continue;return{n,w,o:w.map(l=>l.map(()=>ri(2))),p,r:mix(seqTo(n)).slice(0,[2,3,3,4][L])}}},
  init:()=>({i:0}),
  draw(S,d,q,e){
    const n=d.n,g=290/n,X1=i=>35+(i+.5)*g,k=d.w.length,h=172/k,y0=104,co=e.co||['#d8b070','#c89a58','#e0bc84','#b88a4c','#d0a868','#c09050'];let s='';const id=seqTo(n);
    d.w.forEach((l,r)=>{const y=y0+r*h,m=x=>l.includes(x)?x+1:l.includes(x-1)?x-1:x,sg=(x,over)=>{const a=X1(x),b=X1(m(x)),p=`M${a.toFixed(1)} ${y.toFixed(1)}C${a.toFixed(1)} ${(y+h*.55).toFixed(1)} ${b.toFixed(1)} ${(y+h*.45).toFixed(1)} ${b.toFixed(1)} ${(y+h).toFixed(1)}`,c=S.p.L<1?['#d9543c','#e8b53c','#4aa060','#4a86c0'][id[x]]:co[0];return W(p,'#1b1008',9)+W(p,c,6)};
      const up=new Set(l.map((x,i)=>d.o[r][i]?x:x+1));seqTo(n).filter(x=>!up.has(x)).forEach(x=>s+=sg(x));seqTo(n).filter(x=>up.has(x)).forEach(x=>s+=sg(x));const o=id.slice();seqTo(n).forEach(x=>{id[m(x)]=o[x]})});
    const t=d.r[q.i];
    return s+seqTo(n).map(i=>H('q-'+i,+(X1(i)-g/2).toFixed(1),72,+g.toFixed(1),44,C(X1(i).toFixed(1),92,14,U('laiton'),'stroke="#4a2c08" stroke-width="2"')+T(X1(i).toFixed(1),97.500,i+1,15,'#3a2208',bold))).join('')+seqTo(n).map(i=>at(X1(i).toFixed(1),296,(i===t?C(0,0,22,'#ffd36b44','stroke="#ffd36b" stroke-width="2"'):'')+`<g opacity="${i===t?1:.45}">${e.bas?e.bas(i):P('M-9 -10H9L13 12H-13Z','#8a92a0','stroke="#2a3038" stroke-width="1.500"')}</g>`)).join('')
      +txt(338,`Quel${e.f===0?'':'le'} ${e.haut||'cheville'} tient l’objet entouré ?`,14,GO,bold)+dots(d.r.length,q.i,364);
  },
  tap(c,d,q){const t=d.r[q.i];if(d.p[+c]===t)return next(q,d.r.length,'c','C’est la bonne. Une autre.');q.i=0;bad('Non, celle-là tient autre chose. On reprend.');return false},
  hint(d,q,e){const t=d.r[q.i],a=d.p.indexOf(t);return['Partez de l’objet et remontez, croisement après croisement : une corde ne fait jamais demi-tour.',`C’est ${a<d.n/2?'dans la moitié gauche':'dans la moitié droite'}.`,`C’est la numéro ${a+1}.`.replace('la numéro',e.f===0?'le numéro':'la numéro')]}
};

/* ---------- différences : deux images presque pareilles ; e.it [dessin(couleur)] (cinq ou plus), e.bg fond, e.col couleurs ---------- */
PZ.differences={
  gen(L,e){const w=4,h=[3,4,4,5][L],n=w*h,k=[3,4,5,6][L],nt=e.it.length,nc=5,it=seqTo(n).map(()=>({t:ri(nt),c:ri(nc),f:ri(2),x:ri(9)-4,y:ri(7)-3})),c=mix(seqTo(n)).slice(0,k);return{w,h,it,c,df:c.map((i,j)=>{const a=it[i],m=j%4;return m===0?{...a,c:(a.c+1+ri(nc-1))%nc}:m===1?{...a,t:(a.t+1+ri(nt-1))%nt}:m===2?{...a,z:1}:{...a,g:1}})}},
  init:()=>({l:[],e:0}),
  draw(S,d,q,e){
    const co=e.col||['#d9543c','#e8b53c','#4aa060','#4a86c0','#a060c0'],w=154,h=248,cw=w/d.w,ch=h/d.h,pan=(x0,df)=>R(x0,74,w,h,e.bg||'#f4ead0',4,'stroke="#d9a441" stroke-width="2"')+d.it.map((a,i)=>{const j=d.c.indexOf(i),b=df&&j>=0?d.df[j]:a,x=x0+(i%d.w+.5)*cw+b.x*.7,y=74+((i/d.w|0)+.5)*ch+b.y*.7,g=b.g?'':`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(b.f?-1:1)*(b.z?.72:1.060)} ${b.z?.72:1.060})">${e.it[b.t](co[b.c])}</g>`,f=q.l.includes(i)?C(x.toFixed(1),y.toFixed(1),18,'none','stroke="#e0283c" stroke-width="3"'):'';return df?H('q-'+i,+(x0+i%d.w*cw).toFixed(1),+(74+(i/d.w|0)*ch).toFixed(1),+cw.toFixed(1),+ch.toFixed(1),g+f,0):g+f}).join('');
    return pan(22,0)+`<g ${A('faux','esc-shake')}>${pan(184,1)}</g>`+txt(342,`Trouvées : ${q.l.length} sur ${d.c.length}`,15,GO,bold)+txt(362,'Touchez les différences sur l’image de droite.',12.500)+(d.L>1?txt(380,`Erreurs : ${q.e} sur 3`,12.500):'');
  },
  tap(c,d,q){const i=+c;if(q.l.includes(i))return false;if(!d.c.includes(i)){q.e++;if(d.L>1&&q.e>=3){q.e=0;q.l=[];bad('Trois erreurs : on recommence.');return false}bad('Ici, les deux images sont pareilles.');return false}q.l.push(i);snd('clef');return q.l.length===d.c.length},
  hint(d,q){const l=d.c.filter(i=>!q.l.includes(i)),nm=i=>`${(i/d.w|0)+1}-${i%d.w+1}`;return['Comparez rangée par rangée : une couleur, une taille, un objet remplacé ou disparu.',`Regardez la rangée ${(l[0]/d.w|0)+1}, en partant du haut.`,`Il reste, rangée-colonne : ${l.map(nm).join(', ')}.`]}
};

/* ---------- poulies : une courroie droite garde le sens, une courroie croisée l'inverse ---------- */
PZ.poulies={
  gen(L){const n=[5,6,8,9][L],w=4,h=3;for(;;){const s=ri(12),l=[s],p={};while(l.length<n){const c=[];l.forEach((u,i)=>[u%w?u-1:-1,u%w<w-1?u+1:-1,u-w,u+w].forEach(v=>{if(v>=0&&v<w*h&&!l.includes(v))c.push([i,v])}));const[i,v]=pick(c);p[l.length]=i;l.push(v)}const x=seqTo(n).map(i=>i?ri(2):0),r=[ri(2)];for(let i=1;i<n;i++)r[i]=r[p[i]]^x[i];if(sum(x)<n*.35||sum(x)>n*.75)continue;return{c:l,p:seqTo(n).map(i=>i?p[i]:-1),x,r}}},
  init:d=>({v:d.c.map((_,i)=>i?-1:d.r[0])}),
  draw(S,d,q){
    const m=c=>[60+c%4*80,112+(c/4|0)*80],r=20;
    const ar=(v,c)=>v<0?T(0,7,'?',19,c,bold):`<g transform="scale(${v?-1:1} 1)">${W('M-8 5A9.500 9.500 0 1 1 7 6.500',c,3.200)+P('M12 2L3 12L1 2Z',c)}</g>`;
    return d.c.map((c,i)=>{if(!i)return'';const[a,b]=m(d.c[d.p[i]]),[x,y]=m(c),v=x===a,o=r-1,k=d.x[i];return W(v?(k?`M${a-o} ${b}L${x+o} ${y}M${a+o} ${b}L${x-o} ${y}`:`M${a-o} ${b}V${y}M${a+o} ${b}V${y}`):(k?`M${a} ${b-o}L${x} ${y+o}M${a} ${b+o}L${x} ${y-o}`:`M${a} ${b-o}H${x}M${a} ${b+o}H${x}`),k?'#e08a5a':'#8fb0c4',3.500)}).join('')
      +`<g ${A('faux','esc-shake')}>`+d.c.map((c,i)=>{const[x,y]=m(c);return H('q-'+i,x-30,y-30,60,60,C(x,y,r,i?'#3a4450':'#d9a441','stroke="#f3dfb4" stroke-width="2"')+at(x,y,`<g ${A('w-'+i,'esc-chiffre')}>${ar(q.v[i],i?q.v[i]<0?'#8a92a0':'#7dff9a':'#3a2208')}</g>`),30)}).join('')+'</g>'
      +txt(324,'La roue dorée entraîne les autres. Une courroie croisée inverse le sens.',11.500)+B('q-ok',110,338,140,44,'Démarrer',1);
  },
  tap(c,d,q){if(c==='ok'){if(q.v.some(v=>v<0)){bad('Donnez un sens à chaque roue.');return false}const n=q.v.filter((v,i)=>v!==d.r[i]).length;if(!n)return true;bad(d.L<2?`${n} roue${s_(n)} dans le mauvais sens.`:'Tout se bloque : au moins une roue est dans le mauvais sens.');return false}const i=+c;if(!i){say('La roue dorée est celle du moteur : elle ne change pas.');return false}q.v[i]=q.v[i]?0:1;setFx('w-'+i,220);snd('cran');return false},
  hint(d,q){const N=['dans le sens des aiguilles','dans l’autre sens'],nm=i=>`${(d.c[i]/4|0)+1}-${d.c[i]%4+1}`,k=q.v.findIndex((v,i)=>v!==d.r[i]);return['Partez de la roue dorée et avancez de roue en roue : même sens si la courroie est droite, sens contraire si elle se croise.',k<0?'Tout est juste : démarrez.':`La roue ${nm(k)} (rangée-colonne) tourne ${N[d.r[k]]}.`,`Dans le sens des aiguilles : ${seqTo(d.c.length).filter(i=>i&&!d.r[i]).map(nm).join(', ')||'aucune'}. Les autres, dans l’autre sens.`]}
};

/* ---------- levier : poids × distance ; accrocher les poids pour l'équilibre ; e.tok(poids) ---------- */
const lev=(d,l)=>{const r=seqTo(d.w.length).filter(i=>l[i]===null),o=l.slice();const go=k=>{if(k===r.length)return sum(d.w.map((w,i)=>w*o[i]))+d.m===0;for(const p of d.h){if(o.some((x,i)=>x===p)||d.f.some(f=>f[1]===p))continue;o[r[k]]=p;if(go(k+1))return true;o[r[k]]=null}return false};return go(0)?o:null};
PZ.levier={
  gen(L){const nw=[1,2,3,4][L],nf=[1,2,2,2][L],D=[4,5,5,6][L];for(;;){const h=mix(seqTo(D).flatMap(i=>[i+1,-i-1])),f=seqTo(nf).map(i=>[1+ri(L<1?5:8),L<2?-Math.abs(h[i]):h[i]]);if(new Set(f.map(x=>x[1])).size<nf)continue;const w=mix(seqTo(8)).slice(0,nw).map(x=>x+1),d={f,w,h:seqTo(D).flatMap(i=>[-i-1,i+1]).sort((a,b)=>a-b),m:sum(f.map(([a,b])=>a*b)),D};if(Math.abs(d.m)<3||!lev(d,w.map(()=>null)))continue;/* part des essais qui réussissent */let ok=0,n=40;for(let i=0;i<n;i++){const s=mix(d.h.filter(p=>!f.some(x=>x[1]===p)));if(sum(w.map((x,j)=>x*s[j]))+d.m===0)ok++}if(ok>[5,4,4,4][L])continue;return d}},
  init:d=>({p:d.w.map(()=>null),k:-1,t:0}),
  draw(S,d,q,e){
    const g=296/(2*d.D+1),X1=p=>180+p*g,y=150,f=X.fx(),o=f&&f.k==='lev'?f.from:q.t,tok=e.tok||(w=>P('M-12 -8H12L15 14H-15Z',U('steel'),'stroke="#2a3038" stroke-width="1.500"')+R(-4,-13,8,5,'none',2,'stroke="#8a92a0" stroke-width="2"'));
    const it=(p,w,c)=>W(`M${X1(p).toFixed(1)} ${y+5}V${y+22}`,'#c9ced3',2)+at(X1(p).toFixed(1),y+34,tok(w)+T(0,8,w,14,c,bold),g<26?.86:1);
    return P('M180 154L212 236H148Z',U('wood'),'stroke="#2a160a" stroke-width="2"')+`<g ${A('lev','esc-turn',`transform-origin:180px 150px;transform:rotate(${q.t}deg);--f:rotate(${o}deg)`)}>`+R(24,y-6,312,12,U('laiton'),5,'stroke="#5a3508" stroke-width="1.500"')+d.h.map(p=>H('q-h'+(p+9),+(X1(p)-g/2).toFixed(1),y-44,+g.toFixed(1),100,C(X1(p).toFixed(1),y,4,'#2a1804')+T(X1(p).toFixed(1),y-14,Math.abs(p),12,INK,bold),2)).join('')+'<g pointer-events="none">'+d.f.map(([w,p])=>it(p,w,'#1b1620')).join('')+d.w.map((w,i)=>q.p[i]===null?'':it(q.p[i],w,'#b3202e')).join('')+'</g></g>'+C(180,y,7,'#2a1804')
      +T(180,96,'distance au centre',11.500,INK)+d.w.map((w,i)=>{const x=180+(i-(d.w.length-1)/2)*62;return tile('q-w'+i,x-28,250,56,52,q.k===i,`<g opacity="${q.p[i]===null?1:.25}">${at(x,276,tok(w)+T(0,8,w,15,'#b3202e',bold),1.150)}</g>`)}).join('')+txt(320,'Un poids compte d’autant plus qu’il est loin du centre.',12)+B('q-r',60,336,110,42,'Retirer')+B('q-ok',184,336,116,42,'Lâcher',1);
  },
  tap(c,d,q){
    if(c==='r'){Object.assign(q,PZ.levier.init(d));snd('bois');return false}if(c==='ok'){if(q.p.some(x=>x===null)){bad('Il faut accrocher tous les poids.');return false}const m=sum(d.w.map((w,i)=>w*q.p[i]))+d.m,o=q.t;q.t=m?Math.sign(m)*Math.min(9,3+Math.abs(m)*.4):0;if(!m)return true;bad(`Il penche à ${m>0?'droite':'gauche'}.`,'lev');setFx('lev',500,o);return false}
    const i=+c.slice(1);if(c[0]==='w'){if(q.p[i]!==null){q.p[i]=null;q.t=0}q.k=q.k===i?-1:i;snd('tap');return false}const p=i-9;if(d.f.some(f=>f[1]===p)){say('Un poids fixe occupe déjà ce crochet.');return false}const j=q.p.indexOf(p);if(j>=0){q.p[j]=null;q.k=j;q.t=0;snd('tap');return false}const k=q.k>=0?q.k:q.p.filter(x=>x===null).length===1?q.p.indexOf(null):-1;if(k<0){say('Choisissez d’abord un poids en bas.');return false}q.p[k]=p;q.k=-1;q.t=0;snd('bois');return false;
  },
  hint(d,q){const l=lev(d,q.p)||lev(d,d.w.map(()=>null)),nm=p=>`${Math.abs(p)} à ${p<0?'gauche':'droite'}`;return['Multipliez chaque poids par sa distance : les deux côtés doivent donner le même total.',`Les poids fixes font pencher à ${d.m>0?'droite':'gauche'} de ${Math.abs(d.m)}.`,`${d.w.map((w,i)=>`le poids ${w} au crochet ${nm(l[i])}`).join(' ; ')}.`.replace(/^./,c=>c.toUpperCase())]}
};

/* ---------- réseau : tout relier avec une longueur de câble comptée ; e.nd(i) dessin d'un point, e.u unité ---------- */
const mst=(n,e)=>{const p=seqTo(n),f=x=>p[x]===x?x:f(p[x]),o=[];e.map((x,i)=>[...x,i]).sort((a,b)=>a[2]-b[2]).forEach(([a,b,w,i])=>{if(f(a)!==f(b)){p[f(a)]=f(b);o.push(i)}});return o};
PZ.reseau={
  gen(L){const n=[5,7,8,10][L],w=4,h=3;for(;;){const c=mix(seqTo(w*h)).slice(0,n).sort((a,b)=>a-b),p=c.map(i=>[62+i%w*79+ri(17)-8,100+(i/w|0)*84+ri(17)-8]),e=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const dx=Math.abs(c[i]%w-c[j]%w),dy=Math.abs((c[i]/w|0)-(c[j]/w|0));if(dx<2&&dy<2){if(dx&&dy&&e.some(([a,b])=>Math.abs(c[a]%w-c[b]%w)===1&&Math.abs((c[a]/w|0)-(c[b]/w|0))===1&&Math.min(c[a]%w,c[b]%w)===Math.min(c[i]%w,c[j]%w)&&Math.min(c[a]/w|0,c[b]/w|0)===Math.min(c[i]/w|0,c[j]/w|0)))continue;e.push([i,j,2+ri(L<2?9:13)])}}const m=mst(n,e);if(m.length<n-1||e.length<n+[1,2,3,4][L])continue;const b=sum(m.map(i=>e[i][2]));return{n,p,e,b}}},
  init:()=>({l:[]}),
  draw(S,d,q,e){
    const t=sum(q.l.map(i=>d.e[i][2]));
    return d.e.map(([a,b,w],i)=>{const[x,y]=d.p[a],[u,v]=d.p[b],on=q.l.includes(i);return W(`M${x} ${y}L${u} ${v}`,on?GO:'#8a92a0',on?6:2.500,on?'':'stroke-dasharray="3 6"')}).join('')+d.p.map(([x,y],i)=>at(x,y,e.nd?e.nd(i):C(0,0,13,'#3a4450','stroke="#f3dfb4" stroke-width="2.500"')+C(0,0,5,'#7dff9a'))).join('')
      +d.e.map(([a,b,w],i)=>{const x=(d.p[a][0]+d.p[b][0])/2,y=(d.p[a][1]+d.p[b][1])/2,on=q.l.includes(i);return H('q-'+i,x-21,y-21,42,42,C(x,y,13,on?GO:'#1b1f2a',`stroke="${on?'#7a4f12':'#8a92a0'}" stroke-width="1.500"`)+T(x,y+5,w,14,on?'#3a2208':'#fff',bold),21)}).join('')
      +txt(324,`Longueur utilisée : ${t} sur ${d.b}${e.u||' m'}`,15,t>d.b?'#ff9a8a':INK,bold)+B('q-r',60,340,110,42,'Tout ôter')+B('q-ok',184,340,116,42,'Brancher',1);
  },
  tap(c,d,q){if(c==='r'){q.l=[];snd('bois');return false}if(c==='ok'){const p=seqTo(d.n),f=x=>p[x]===x?x:f(p[x]);q.l.forEach(i=>{p[f(d.e[i][0])]=f(d.e[i][1])});const g=new Set(p.map(f)).size;if(g>1){bad(g>2?`Tout n’est pas relié : ${g} groupes séparés.`:'Tout n’est pas relié : il reste deux groupes séparés.');return false}if(sum(q.l.map(i=>d.e[i][2]))>d.b){bad('Tout est relié, mais il faut trop de longueur.');return false}return true}const i=+c;q.l=q.l.includes(i)?q.l.filter(x=>x!==i):[...q.l,i];snd('cran');return false},
  hint(d,q){const m=mst(d.n,d.e),w=m.map(i=>d.e[i][2]);return['Commencez toujours par le lien le plus court, puis le suivant, sans jamais fermer une boucle.',`Il faut ${d.n-1} liens. Les trois premiers mesurent ${w.slice(0,3).join(', ')}.`,`Longueurs à garder : ${w.join(', ')}.`]}
};

/* ---------- chargement : choisir des colis pour atteindre pile un poids et un volume ; e.it [[nom, dessin],…] (huit), e.a, e.b noms des mesures ---------- */
const chg=d=>{const o=[];for(let m=1;m<1<<d.n;m++){let a=0,b=0;for(let i=0;i<d.n;i++)if(m>>i&1){a+=d.w[i];b+=d.v[i]}if(a===d.a&&b===d.b)o.push(m)}return o};
PZ.chargement={
  gen(L){const n=[5,6,7,8][L];for(;;){const w=seqTo(n).map(()=>2+ri([8,10,14,18][L])),v=seqTo(n).map(()=>1+ri([5,7,9,9][L])),m=1+ri((1<<n)-1),l=seqTo(n).filter(i=>m>>i&1);if(l.length<2+(L>1)||l.length>n-2)continue;const d={n,w,v,a:sum(l.map(i=>w[i])),b:sum(l.map(i=>v[i])),k:mix(seqTo(8)).slice(0,n)};if(chg(d).length===1)return d}},
  init:()=>({l:[]}),
  draw(S,d,q,e){
    const a=sum(q.l.map(i=>d.w[i])),b=sum(q.l.map(i=>d.v[i])),nm=e.a||'Poids',nv=e.b||'Volume',g=78,jg=(y,t,v,m,c)=>L_(28,y,t,13.500,INK,bold)+R(96,y-12,170,14,'#0d0f16',7)+R(96,y-12,Math.min(170,170*v/m).toFixed(1),14,v>m?'#ff6a5a':v===m?'#7dff9a':c,7)+L_(276,y,`${v} / ${m}`,14,v===m?'#7dff9a':v>m?'#ff9a8a':INK,bold);
    return jg(92,nm,a,d.a,'#d9a441')+jg(116,nv,b,d.b,'#5aa0e0')+seqTo(d.n).map(i=>{const r=i>>2,m=Math.min(4,d.n-r*4),x=180+(i%4-(m-1)/2)*g,y=134+r*96,on=q.l.includes(i);return tile('q-'+i,x-g/2+2,y,g-4,90,on,at(x,y+30,e.it[d.k[i]][1],1.050)+T(x,y+68,`${d.w[i]} ${e.ua||'kg'}`,13,'#ffd36b',bold)+T(x,y+83,`${d.v[i]} ${e.ub||'m³'}`,12.500,'#9ccfff',bold))}).join('')+txt(d.n>4?336:250,'Les deux jauges doivent être pleines, sans déborder.',12)+B('q-r',60,344,110,40,'Vider')+B('q-ok',184,344,116,40,'Valider',1);
  },
  tap(c,d,q){if(c==='r'){q.l=[];snd('bois');return false}if(c==='ok'){const a=sum(q.l.map(i=>d.w[i])),b=sum(q.l.map(i=>d.v[i]));if(a===d.a&&b===d.b)return true;bad(a>d.a||b>d.b?'Trop chargé.':'Il reste de la place.');return false}const i=+c;q.l=q.l.includes(i)?q.l.filter(x=>x!==i):[...q.l,i];snd('bois');return false},
  hint(d,q,e){const m=chg(d)[0],l=seqTo(d.n).filter(i=>m>>i&1),nm=i=>e.it[d.k[i]][0],no=seqTo(d.n).filter(i=>!(m>>i&1));return['Cherchez d’abord les choix qui tombent juste pour une jauge, puis regardez l’autre.',`Il faut ${l.length} éléments ; pas ${nm(no[0])}.`,`Prenez ${list(l.map(nm))}.`]}
};

/* ---------- chiffre des enclos : chaque lettre est dessinée par les murs de sa case ; e.w mots ---------- */
const pg=(n,x,y,z,c,w=2.500)=>{const k=n%9;if(n<18){const cx=k%3,cy=k/3|0,h=z/2;let p='';if(cx>0)p+=`M${x-h} ${y-h}V${y+h}`;if(cx<2)p+=`M${x+h} ${y-h}V${y+h}`;if(cy>0)p+=`M${x-h} ${y-h}H${x+h}`;if(cy<2)p+=`M${x-h} ${y+h}H${x+h}`;return W(p,c,w)+(n>8?C(x,y,z*.12,c):'')}const j=(n-18)%4,h=z/2,p=[`M${x-h} ${y-h*.5}L${x} ${y+h*.5}L${x+h} ${y-h*.5}`,`M${x+h*.5} ${y-h}L${x-h*.5} ${y}L${x+h*.5} ${y+h}`,`M${x-h*.5} ${y-h}L${x+h*.5} ${y}L${x-h*.5} ${y+h}`,`M${x-h} ${y+h*.5}L${x} ${y-h*.5}L${x+h} ${y+h*.5}`][j];return W(p,c,w)+(n>21?C(x+[0,h*.35,-h*.35,0][j],y+[-h*.4,0,0,h*.4][j],z*.12,c):'')};
PZ.pigpen={
  gen(L,e){const l=e.w.slice().sort((a,b)=>a.length-b.length),n=l.length;return{r:mix(L<1?l.slice(0,n>>1):L<2?l:l.slice(n>>1)).slice(0,[1,2,2,3][L])}},
  init:()=>({i:0,t:''}),
  draw(S,d,q){
    const w=d.r[q.i],n=w.length,g=Math.min(44,312/n),z=44;let s='';
    s+=[...w].map((c,i)=>{const x=180+(i-(n-1)/2)*g;return pg(c.charCodeAt(0)-65,x,96,Math.min(24,g*.6),'#fff',3)+W(`M${x-g*.36} 146h${g*.72}`,'#d9a441',2)+(q.t[i]?T(x,140,q.t[i],22,GO,bold):'')}).join('');
    const key=(n,x,y,a,b)=>H('q-'+n,x-a/2,y-b/2,a,b,T(x,y+6,String.fromCharCode(65+n),18,INK,bold)+(n>8&&n<18?C(x,y+13,2.500,GO):''),4);
    [0,1].forEach(k=>{const x0=26+k*158,y0=166;s+=W(`M${x0+50} ${y0}v108M${x0+100} ${y0}v108M${x0} ${y0+36}h150M${x0} ${y0+72}h150`,'#d9a441',2)+seqTo(9).map(i=>key(k*9+i,x0+25+i%3*50,y0+18+(i/3|0)*36,50,36)).join('')});
    [0,1].forEach(k=>{const cx=70+k*108,cy=334;s+=W(`M${cx-44} ${cy-44}l88 88M${cx+44} ${cy-44}l-88 88`,'#d9a441',2)+[[0,-26],[-28,0],[28,0],[0,26]].map(([a,b],j)=>{const n=18+k*4+j;return H('q-'+n,cx+a-19,cy+b-17,38,34,T(cx+a,cy+b+6,String.fromCharCode(65+n),17,INK,bold)+(k?C(cx+a+[0,-10,10,0][j]*1,cy+b+[12,0,0,-11][j]*1,2.500,GO):''),6)}).join('')});
    return s+B('q-e',240,300,94,38,'Effacer')+(d.r.length>1?dots(d.r.length,q.i,362,287):'');
  },
  tap(c,d,q){const w=d.r[q.i];if(c==='e'){q.t=q.t.slice(0,-1);snd('bois');return false}q.t+=String.fromCharCode(65+ +c);snd('cran');if(q.t.length<w.length)return false;const ok=q.t===w;q.t='';if(ok)return next(q,d.r.length,'mot','Lisible ! Un autre mot.');bad('Ce mot ne veut rien dire. On efface.');return false},
  hint(d,q){const w=d.r[q.i];return['Chaque signe reprend les murs qui entourent une lettre dans les grilles du bas. Un point signale la deuxième grille.',`Le mot commence par ${w.slice(0,2)}.`,`Le mot est ${w}.`]}
};
})();
