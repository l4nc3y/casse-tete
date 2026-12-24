/* Évasion : dixième partie de la bibliothèque d'énigmes (à charger après la neuvième).
   desamorcer (consignes), bonneteau, minotaure, crepes (pile à retourner), calendrier, famille, matrice, peage, calques, constellation. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.pigpen)return;
X.css('.esc-bga{animation:esc-bga .55s ease-in-out}.esc-bgb{animation:esc-bgb .55s ease-in-out}@keyframes esc-bga{from{transform:translateX(var(--f))}50%{transform:translate(calc(var(--f)*.5),-26px)}}@keyframes esc-bgb{from{transform:translateX(var(--f))}50%{transform:translate(calc(var(--f)*.5),10px)}}');
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,D,bfs,list,fz,setFx,snd,say,bad,ri,pick,hash}=X,mix=a=>X.mix(a),{seqTo,bold,INK,GO,s_,L_,DV,dots,txt,tile,next}=X.kit;
const sum=a=>a.reduce((x,y)=>x+y,0),Cap=t=>t[0].toUpperCase()+t.slice(1);

/* ---------- consignes : lire des règles dans l'ordre, couper le bon fil ---------- */
const FC=[['#e0483c','rouge'],['#4a86e0','bleu'],['#f0c550','jaune'],['#4aa060','vert'],['#f4f4f4','blanc']];
const CO=[
  [(p,a,b)=>p.f.filter(x=>x===a).length>b,(a,b)=>`Plus de ${b} fil${s_(b)} ${FC[a][1]}${s_(b)}`,()=>[ri(5),1+ri(2)]],
  [(p,a)=>!p.f.includes(a),a=>`Aucun fil ${FC[a][1]}`,()=>[ri(5),0]],
  [(p,a)=>p.f[p.f.length-1]===a,a=>`Dernier fil ${FC[a][1]}`,()=>[ri(5),0]],
  [(p,a)=>p.f[0]===a,a=>`Premier fil ${FC[a][1]}`,()=>[ri(5),0]],
  [(p,a)=>p.s%2===a,a=>`Numéro ${a?'impair':'pair'}`,()=>[ri(2),0]],
  [(p,a)=>p.v===a,a=>`Voyant ${a?'allumé':'éteint'}`,()=>[ri(2),0]],
  [(p,a)=>p.j>=a,a=>`Aiguille à ${a} ou plus`,()=>[3+ri(5),0]]
];
const AC=[[()=>1,()=>0,()=>'coupez le premier'],[()=>1,p=>p.f.length-1,()=>'coupez le dernier'],[()=>1,()=>1,()=>'coupez le deuxième'],[()=>1,()=>2,()=>'coupez le troisième'],[(p,a)=>p.f.includes(a),(p,a)=>p.f.lastIndexOf(a),a=>`coupez le dernier ${FC[a][1]}`],[(p,a)=>p.f.includes(a),(p,a)=>p.f.indexOf(a),a=>`coupez le premier ${FC[a][1]}`]];
PZ.desamorcer={
  gen(L){const nr=[2,3,4,5][L],nf=[4,5,5,6][L];return{r:seqTo([2,2,3,3][L]).map(()=>{for(;;){
    const p={f:seqTo(nf).map(()=>ri(5)),s:100+ri(900),v:ri(2),j:1+ri(9)},c=mix(seqTo(7)).slice(0,nr),R0=c.map(k=>[k,...CO[k][2](),ri(6),ri(5)]),k=R0.findIndex(([k,a,b])=>CO[k][0](p,a,b)),fin=[ri(4),0],use=k<0?fin:[R0[k][3],R0[k][4]];
    if(R0.some(r=>r[3]>3&&!p.f.includes(r[4]))||k<Math.min(1,nr-2)&&k>=0||k<0&&ri(3))continue;const g=AC[use[0]][1](p,use[1]);const alt=new Set(R0.map(r=>AC[r[3]][1](p,r[4])));if(alt.size<2)continue;return{...p,R:R0,fin,g,k}}})}},
  init:()=>({i:0}),
  draw(S,d,q,e){
    const p=d.r[q.i],n=p.f.length,g=236/n;
    return R(24,72,312,136,'#28323a',10,'stroke="#8fa0ad" stroke-width="2"')+R(32,78,228,18,'#12181e',3)+R(32,186,228,14,'#12181e',3)+`<g ${A('fil','esc-in')}>`+p.f.map((c,i)=>{const x=28+(i+.5)*g;return H('q-'+i,+(x-g/2).toFixed(1),74,+g.toFixed(1),132,W(`M${x.toFixed(1)} 99C${(x-9).toFixed(1)} 122 ${(x+9).toFixed(1)} 158 ${x.toFixed(1)} 190`,'#0008',9)+W(`M${x.toFixed(1)} 99C${(x-9).toFixed(1)} 122 ${(x+9).toFixed(1)} 158 ${x.toFixed(1)} 190`,FC[c][0],6)+T(x.toFixed(1),91,i+1,12,'#fff',bold),4)}).join('')+'</g>'
      +R(268,80,60,24,'#f4ead0',3)+T(298,97,`N° ${p.s}`,13,'#2a1a10',bold)+C(298,126,10,p.v?'#ff5a4a':'#4a2420','stroke="#c9d2d8" stroke-width="2"')+(p.v?C(298,126,18,'#ff5a4a','opacity=".25"'):'')+T(298,152,p.v?'allumé':'éteint',10,INK)+at(298,190,P('M-24 0A24 24 0 0 1 24 0Z','#f4ead0','stroke="#8fa0ad" stroke-width="1.500"')+W(`M0 0L${(-19*Math.cos(p.j/10*Math.PI)).toFixed(1)} ${(-19*Math.sin(p.j/10*Math.PI)).toFixed(1)}`,'#c8372f',2.500)+T(0,14,p.j,12,GO,bold))
      +txt(228,'Appliquez la première règle qui convient :',12.500)+p.R.map((r,i)=>L_(30,248+i*19,`${i+1}. ${CO[r[0]][1](r[1],r[2])} : ${AC[r[3]][2](r[4])}.`,12.500,'#fff')).join('')+L_(30,248+p.R.length*19,`${p.R.length+1}. Sinon : ${AC[p.fin[0]][2](0)}.`,12.500,'#fff')+dots(d.r.length,q.i,376);
  },
  tap(c,d,q){const p=d.r[q.i];if(+c===p.g)return next(q,d.r.length,'fil','Bon fil. Panneau suivant.');q.i=0;bad('Mauvais fil ! Tout se remet en place : on reprend.');return false},
  hint(d,q){const p=d.r[q.i],k=p.k;return['Vérifiez les règles une à une, dans l’ordre : dès que l’une est vraie, oubliez les suivantes.',k<0?'Aucune des premières règles ne convient : c’est « Sinon ».':`C’est la règle ${k+1} qui s’applique.`,`Coupez le fil ${p.g+1}.`]}
};

/* ---------- bonneteau : suivre un objet caché sous des gobelets ; e.cup() dessin (40 × 50, base en 0), e.nm « le gobelet », e.obj() ---------- */
PZ.bonneteau={
  gen(L){const n=[3,4,5,6][L],k=[5,7,8,10][L],o=[];let l='';for(let i=0;i<k;i++){let a,b;do{a=ri(n);b=ri(n)}while(a>=b||a+','+b===l);l=a+','+b;o.push([a,b])}return{n,o,s:ri(n)}},
  init:d=>({k:-1,c:0}),
  draw(S,d,q,e){
    const g=300/d.n,X1=i=>30+(i+.5)*g,y=232,f=X.fx(),sw=f&&f.k==='bon'?f.from:null,cup=e.cup||(()=>P('M-15 0L-19 -46H19L15 0Z','#b3322e','stroke="#4a0f0c" stroke-width="1.500"')+R(-20,-50,40,8,'#d9a441',3)),b=(d.s+q.c)%d.n,z=Math.min(1.200,g/48),done=q.k>=d.o.length;
    return R(20,72,320,190,e.bg||'#1f4a3a',10,'stroke="#d9a441" stroke-width="2"')+R(20,232,320,30,'#0003')+(q.k<0?at(X1(b),y-8,e.obj?e.obj():C(0,-4,10,'#f0c550','stroke="#7a4f12" stroke-width="2"')):'')+seqTo(d.n).map(i=>{const o=sw?(i===sw[0]?sw[1]:i===sw[1]?sw[0]:i):i,m=o!==i;return `<g data-h="q-${i}"><g ${m?A('bon',i>o?'esc-bga':'esc-bgb',`--f:${(X1(o)-X1(i)).toFixed(1)}px`):''}>${at(X1(i).toFixed(1),q.k<0&&i===b?y-54:y,cup(),z)}</g><rect class="hit" x="${(X1(i)-g/2).toFixed(1)}" y="150" width="${g.toFixed(1)}" height="106"/></g>`+T(X1(i).toFixed(1),254,i+1,13,'#fff8',bold)}).join('')
      +txt(294,q.k<0?'L’objet est là. Suivez-le bien des yeux.':done?`Terminé. Où est l’objet ? Touchez ${e.nm||'le gobelet'}.`:`Échange ${q.k} sur ${d.o.length}`,14,done?GO:INK,bold)+(done?B('q-r',110,322,140,42,'Revoir'):B('q-s',90,322,180,42,q.k<0?'Cacher et mélanger':'Échange suivant',1));
  },
  tap(c,d,q){if(c==='r'){q.k=-1;snd('bois');return false}if(c==='s'){if(q.k<0){q.k=0;snd('bois');return false}const o=d.o[q.k];q.k++;setFx('bon',600,o);snd('bois');return false}if(q.k<d.o.length){say(q.k<0?'Lancez d’abord le mélange.':'Attendez la fin du mélange.');return false}let b=(d.s+q.c)%d.n;for(const[x,y]of d.o)b=b===x?y:b===y?x:b;if(+c===b)return true;q.c++;q.k=-1;bad('Vide ! L’objet est caché ailleurs pour le nouvel essai.');return false},
  hint(d,q){let b=(d.s+q.c)%d.n;const p=[b];d.o.forEach(([x,y],i)=>{b=b===x?y:b===y?x:b;p.push(b)});const k=Math.max(0,q.k);return['Ne regardez que l’objet : s’il ne bouge pas, l’échange ne vous concerne pas. Vous avez tout votre temps entre deux échanges.',`En ce moment, il est en place ${p[Math.min(k,d.o.length)]+1}.`,`À la fin du mélange, il sera en place ${b+1}.`]}
};

/* ---------- minotaure : à chaque pas, la bête en fait deux ; atteindre la sortie ; e.me(), e.mo(), e.out(), e.nm « le Minotaure » ---------- */
const mw=(d,c,k)=>{const x=c%d.n+DV[k][0],y=(c/d.n|0)+DV[k][1];if(x<0||y<0||x>=d.n||y>=d.n)return -1;const t=y*d.n+x;return d.w.includes(Math.min(c,t)+(k&1?'h':'v'))?-1:t};
const mo=(d,p,m)=>{for(let i=0;i<2;i++){const dx=p%d.n-m%d.n,dy=(p/d.n|0)-(m/d.n|0);let t=-1;if(dx)t=mw(d,m,dx>0?1:3);if(t<0&&dy)t=mw(d,m,dy>0?2:0);if(t>=0)m=t;if(m===p)break}return m};
const mWay=(d,p,m)=>bfs(p*64+m,u=>{const a=u>>6,b=u&63;return[0,1,2,3,4].map(k=>[k,k>3?a:mw(d,a,k)]).filter(x=>x[1]>=0&&x[1]!==b).map(([k,t])=>[k,t,t===d.e?b:mo(d,t,b)]).filter(([k,t,c])=>t!==c).map(([k,t,c])=>[k,t*64+c])},u=>(u>>6)===d.e);
PZ.minotaure={
  gen(L){const n=[4,5,5,6][L];let best=null;for(let i=0;i<900;i++){const w=[];for(let c=0;c<n*n;c++){if(c%n<n-1&&ri(10)<3)w.push(c+'h');if(c<n*n-n&&ri(10)<3)w.push(c+'v')}const c=mix(seqTo(n*n)),d={n,w,s:c[0],m:c[1],e:c[2]},r=mWay(d,d.s,d.m);if(!r)continue;const k=r.length+(r.includes(4)?2:0);if(!best||k>best.k)best={k,d};if(k>=[6,9,12,14][L])break}return best.d},
  init:d=>({p:d.s,m:d.m,n:0}),
  draw(S,d,q,e){
    const z=Math.floor(226/d.n),x0=180-d.n*z/2,y0=74,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],f=X.fx(),F=f&&f.k==='mino'?f.from:[q.p,q.m],pc=(c,o,g,s)=>{const[a,b]=m(c),[u,v]=m(o);return `<g ${A('mino','esc-glis',`transform:translate(${a}px,${b}px);--f:translate(${u}px,${v}px)`)}>${at(0,0,g,z/s)}</g>`},[ex,ey]=m(d.e),mk=e.sol||['#d8c8a0','#c8b68a'];
    let w='';for(const s of d.w){const c=parseInt(s),[x,y]=m(c),h=z/2;w+=s.endsWith('h')?`M${x+h} ${y-h}v${z}`:`M${x-h} ${y+h}h${z}`}
    return seqTo(d.n*d.n).map(c=>{const[x,y]=m(c);return R(x-z/2,y-z/2,z,z,mk[(c%d.n+(c/d.n|0))&1])}).join('')+at(ex,ey,e.out?e.out():R(-14,-16,28,32,'#fff3c8',3)+T(0,5,'↗',18,'#8a5a1c',bold),z/44)+W(w,e.mur||'#5a4020',6)+R(x0,y0,d.n*z,d.n*z,'none',2,`stroke="${e.mur||'#5a4020'}" stroke-width="6"`)+pc(q.p,F[0],e.me?e.me():C(0,0,13,'#3f86b8','stroke="#fff" stroke-width="2"'),42)+pc(q.m,F[1],e.mo?e.mo():C(0,2,15,'#7a2a1c','stroke="#1c0a06" stroke-width="1.500"')+W('M-11 -6Q-19 -10 -16 -19M11 -6Q19 -10 16 -19','#f0e4c8',4)+C(-5,0,2,'#ffd36b')+C(5,0,2,'#ffd36b')+E(0,8,6,4,'#4a1810'),42)
      +[[3,'←'],[0,'↑'],[2,'↓'],[1,'→']].map(([k,l],i)=>B('q-'+k,22+i*47,310,43,46,l)).join('')+B('q-4',212,310,68,46,'Attendre')+B('q-r',284,310,56,46,'Refaire')+txt(374,`À chaque tour, ${e.nm||'le Minotaure'} fait deux pas vers vous, d’abord de côté.`,11.500);
  },
  tap(c,d,q,e){if(c==='r'){Object.assign(q,PZ.minotaure.init(d));snd('bois');return false}const k=+c,t=k>3?q.p:mw(d,q.p,k);if(t<0){say('Un mur vous arrête.');snd('faux');return false}const o=[q.p,q.m];if(t!==q.m){q.m=t===d.e?q.m:mo(d,t,q.m)}q.p=t;q.n++;setFx('mino',320,o);snd('bois');if(q.p===q.m){Object.assign(q,PZ.minotaure.init(d));bad(`${Cap(e.nm||'le Minotaure')} vous a rattrapé ! On repart du début.`,'mino0');return false}return t===d.e},
  hint(d,q){const w0=mWay(d,q.p,q.m),w=w0||mWay(d,d.s,d.m),N=['en haut','à droite','en bas','à gauche','attendre'];return['Il va d’abord de côté, ensuite seulement en hauteur : servez-vous des murs pour le coincer.',w0?`Prochain tour : ${N[w[0]]}.`:'D’ici, vous êtes pris : touchez « Refaire ».',`${w0?'':'Depuis le départ : '}${w.map(k=>N[k]).join(', ')}.`]}
};

/* ---------- pile à retourner : on retourne le dessus de la pile jusqu'à la bonne taille ; e.tok(i,n) dessin d'une pièce de rang i (0 la plus petite) ---------- */
const fl=(s,k)=>[...s.slice(0,k)].reverse().join('')+s.slice(k),cw=(s,g)=>bfs(s,u=>seqTo(s.length-1).map(i=>[i+2,fl(u,i+2)]),u=>u===g);
PZ.crepes={
  gen(L){const n=[4,5,6,6][L],g=seqTo(n).join('');for(;;){const s=mix(seqTo(n)).join(''),w=s===g?null:cw(s,g);if(w&&w.length>=[3,4,5,6][L])return{n,s,g,m:w.length+[2,1,1,0][L]}}},
  init:d=>({s:d.s,n:0}),
  draw(S,d,q,e){
    const h=34,y0=98+(6-d.n)*17,f=X.fx(),k=f&&f.k==='crp'?f.from:0;
    return T(180,86,`Retournements : ${q.n} sur ${d.m}`,14.500,q.n>=d.m?'#ff9a8a':INK,bold)+R(70,y0+d.n*h-2,220,9,'#8a92a0',4)+R(280,y0+d.n*h-4,58,11,'#4a3020',4)+[...q.s].map((c,i)=>{const o=i<k?k-1-i:i,y=y0+i*h;return H('q-'+(i+1),40,y,280,h,`<g ${o!==i?A('crp','esc-glis',`--f:translate(0,${(o-i)*h}px)`):''}>${at(180,y+h/2,e.tok?e.tok(+c,d.n):R(-(30+c*13),-14,60+c*26,28,'#e0a850',14,'stroke="#8a5a1c" stroke-width="2"')+R(-(20+c*13),-10,40+c*26,7,'#f4cf86',4))}</g>`,4)}).join('')+W(`M326 ${y0+6}V${y0+d.n*h-14}`,INK,1.500,'stroke-dasharray="3 5"')
      +txt(332,`Touchez une ${e.nm||'pièce'} : elle se retourne avec tout ce qui est dessus.`,12)+B('q-r',110,348,140,38,'Recommencer');
  },
  tap(c,d,q){if(c==='r'){q.s=d.s;q.n=0;snd('bois');return false}const k=+c;if(k<2){say('Celle du dessus, seule, ne change rien.');return false}if(q.n>=d.m){q.s=d.s;q.n=0;bad('Trop de retournements : on repart du début.');return false}q.s=fl(q.s,k);q.n++;setFx('crp',300,k);snd('bois');if(q.s===d.g)return true;if(q.n>=d.m)say('Plus de retournement possible : recommencez.');return false},
  hint(d,q){let w=cw(q.s,d.g);const ok=q.n+w.length<=d.m;if(!ok)w=cw(d.s,d.g);const n=k=>k===d.n?'toute la pile':`les ${k} premières`;return['La plus grande doit finir tout en bas : amenez-la d’abord au sommet, puis retournez toute la pile.',ok?`Retournez ${n(w[0])}.`:'Il ne reste plus assez de retournements : recommencez.',`${ok?'R':'Depuis le début, r'}etournez : ${w.map(n).join(', puis ')}.`]}
};

/* ---------- calendrier : quel jour sommes-nous ? ---------- */
const JR=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'],RF=[['hier',-1],['avant-hier',-2],['demain',1],['après-demain',2]],LK=[['la veille',-1],['le lendemain',1],['l’avant-veille',-2],['le surlendemain',2]],de=t=>({'hier':'d’hier','avant-hier':'d’avant-hier','demain':'de demain','après-demain':'d’après-demain'})[t]||(t.startsWith('le ')?'du '+t.slice(3):'de '+t);
PZ.calendrier={
  gen(L){return{r:seqTo([2,3,3,4][L]).map((_,i)=>{for(;;){const a=ri(7),[rt,ro]=pick(RF),nl=L<1?0:L<2?1:2;let t=rt,o=ro;for(let k=0;k<nl;k++){const[x,y]=pick(LK);t=`${x} ${de(t)}`;o+=y}if(nl&&!o)continue;const far=L>0&&(i&1)?(L<2?5+ri(15):20+ri(80)):0,j=(((a-o)%7)+7)%7;return{a,t,o,far,s:(j+far)%7,p:o>0?'sera':'était'}}})}},
  init:()=>({i:0}),
  draw(S,d,q){
    const r=d.r[q.i],l=X.wrap(`${Cap(r.t)} ${r.p} un ${JR[r.a]}.`,38),Q=r.far?`Quel jour serons-nous dans ${r.far} jours ?`:'Quel jour sommes-nous aujourd’hui ?';
    return `<g ${A('jour','esc-in')}>`+R(56,78,248,112,'#fbf4e2',8,'stroke="#8a5a1c" stroke-width="2"')+R(56,78,248,24,'#b3322e',8)+R(56,92,248,10,'#b3322e')+[90,140,220,270].map(x=>R(x-3,72,6,16,'#8a92a0',2)).join('')+l.map((t,i)=>T(180,(l.length>2?124:132)+i*19,t,fz(t,15,236),'#2a1a10',bold)).join('')+T(180,l.length>2?183:180,Q,fz(Q,13.500,236),'#8a2a20',bold)+'</g>'+JR.map((j,i)=>B('q-'+i,i<4?24+i*79:63.5+(i-4)*79,i<4?214:268,74,46,Cap(j))).join('')+dots(d.r.length,q.i,344);
  },
  tap(c,d,q){const r=d.r[q.i];if(+c===r.s)return next(q,d.r.length,'jour','Exact. Autre énigme.');q.i=0;bad(`Non, pas ${JR[+c]}. On reprend.`);return false},
  hint(d,q){const r=d.r[q.i],j=(((r.a-r.o)%7)+7)%7,n=Math.abs(r.o);return['Remplacez chaque expression par un nombre : hier −1, demain +1, avant-veille −2, surlendemain +2. Puis ajoutez-les.',`${Cap(r.t)}, c’est ${n?`${n} jour${s_(n)} ${r.o<0?'avant':'après'}`:'le jour même d’'} aujourd’hui : nous sommes ${JR[j]}.`.replace('le jour même d’ aujourd’hui','aujourd’hui même'),`La réponse est ${JR[r.s]}.${r.far?` Dans ${r.far} jours, ${r.far%7?`cela décale de ${r.far%7}`:'c’est le même jour'}.`:''}`]}
};

/* ---------- arbre de famille : retrouver qui est qui ; e.f, e.m prénoms féminins et masculins (cinq de chaque) ---------- */
/* places : 0 grand-père, 1 grand-mère, 2 et 3 un couple, 4 et 5 un couple, puis enfants de 2-3 et de 4-5 */
const FX=[[108,92],[252,92],[62,162],[132,162],[228,162],[298,162],[52,232],[138,232],[228,232],[308,232]];
const REL=(pl)=>{const par=i=>pl[i].par,g=i=>pl[i].g,ch=i=>pl.map((p,j)=>p.par&&p.par.includes(i)?j:-1).filter(j=>j>=0),sib=i=>par(i)?pl.map((p,j)=>j!==i&&p.par&&p.par.join()===par(i).join()?j:-1).filter(j=>j>=0):[],gp=i=>par(i)?par(i).flatMap(p=>par(p)||[]):[],on=i=>par(i)?par(i).flatMap(sib):[],co=i=>on(i).flatMap(ch);return[
  ['le père','la mère',i=>par(i)||[]],['le grand-père','la grand-mère',gp],['le frère','la sœur',sib],['l’oncle','la tante',on],['le cousin','la cousine',co],['le mari','la femme',i=>pl[i].sp===undefined?[]:[pl[i].sp]],['le fils','la fille',ch],['le petit-fils','la petite-fille',i=>ch(i).flatMap(ch)]].map(([m,f,fn])=>[m,f,fn])};
const dq=n=>/^[AEIOUYÉÈH]/.test(n)?'d’'+n:'de '+n;
const famN=(d,lim=2)=>{const n=d.pl.length,rel=REL(d.pl),sets=d.c.map(([k,a,b])=>[k,a,b]),v=Array(n).fill(-1),o=[],inv=Array(n).fill(-1);const go=j=>{if(o.length>=lim)return;if(j===n){o.push(inv.slice());return}for(let s=0;s<n;s++){if(v[s]>=0||d.pl[s].g!==d.nm[j][1])continue;v[s]=j;inv[j]=s;if(sets.every(([k,a,b])=>inv[a]<0||inv[b]<0||rel[k][2](inv[b]).includes(inv[a])))go(j+1);v[s]=-1;inv[j]=-1}};go(0);return o};
PZ.famille={
  gen(L,e){
    for(;;){
      const pl=[{g:'M',sp:1},{g:'F',sp:0}];const a=ri(2);pl.push({g:a?'M':'F',par:[0,1],sp:3},{g:a?'F':'M',sp:2});const pos=[0,1,2,3];
      if(L>1){const b=ri(2);pl.push({g:b?'M':'F',par:[0,1],sp:5},{g:b?'F':'M',sp:4});pos.push(4,5)}else if(L>0){pl.push({g:ri(2)?'M':'F',par:[0,1]});pos.push(4)}
      const k1=1+(L!==2||ri(2)),k2=L>1?1+(L>2):0;for(let i=0;i<k1;i++){pl.push({g:ri(2)?'M':'F',par:[2,3]});pos.push(k1<2?6:6+i)}for(let i=0;i<k2;i++){pl.push({g:ri(2)?'M':'F',par:[4,5]});pos.push(8+i)}
      const n=pl.length,F=mix((e.f||['Rose','Alice','Jeanne','Lucie','Emma']).slice()),M=mix((e.m||['Paul','Hugo','Louis','Jules','Marc']).slice()),nf=pl.filter(p=>p.g==='F').length;if(nf>5||n-nf>5||nf<2||n-nf<2)continue;
      /* s[i] : prénom (indice) à la place i */
      const nm=[];const at1=[];pl.forEach((p,i)=>{at1.push(p.g==='F'?F.pop():M.pop())});const o=mix(seqTo(n));o.forEach(i=>nm.push([at1[i],pl[i].g]));const inv=o.slice();/* inv[j] place du prénom j */
      const rel=REL(pl),all=[];for(let k=0;k<rel.length;k++)for(let j=0;j<n;j++)for(const p of rel[k][2](inv[j]))all.push([k,inv.indexOf(p),j]);
      const d={pl,pos,nm,c:[]};const cl=mix(all);for(const x of cl){if(d.c.some(y=>y[1]===x[2]&&y[2]===x[1]))continue;d.c.push(x);if(d.c.length>=n-2&&famN(d).length===1)break;if(d.c.length>9)break}
      if(famN(d).length!==1)continue;for(const x of d.c.slice()){const y={...d,c:d.c.filter(z=>z!==x)};if(famN(y).length===1)d.c=y.c}if(d.c.length>[5,6,7,8][L]||d.c.length<2)continue;d.s=inv;return d;
    }
  },
  init:d=>({v:d.pl.map(()=>-1),k:0}),
  draw(S,d,q,e){
    const n=d.pl.length,m=i=>FX[d.pos[i]],hasC=[2,4].map(a=>d.pl.some(p=>p.par&&p.par[0]===a)),bt=d.nm.length;let s=W('M108 92H252M180 92V128'+(d.pos[4]===4?`M62 128H${m(4)[0]}M${m(4)[0]} 128V146`:'M62 128H180')+'M62 128V146M62 162H132'+(d.pos.includes(5)?'M228 162H298':''),'#d9a441',2.500);
    [[2,97],[4,263]].forEach(([a,x])=>{const c=d.pl.map((p,i)=>p.par&&p.par[0]===a?m(i)[0]:-1).filter(x=>x>=0);if(c.length)s+=W(`M${x} 162V200M${Math.min(...c,x)} 200H${Math.max(...c,x)}`+c.map(u=>`M${u} 200V216`).join(''),'#d9a441',2.500)});
    s+=d.pl.map((p,i)=>{const[x,y]=m(i),v=q.v[i],on=q.k===i;return H('q-p'+i,x-33,y-20,66,40,R(x-31,y-17,62,34,on?'#5a4a1c':p.g==='F'?'#6a3a5a':'#2f4a6a',p.g==='F'?17:5,`stroke="${on?GO:'#f3dfb4'}" stroke-width="${on?3:1.500}"`)+T(x,y+5,v<0?'?':d.nm[v][0],v<0?18:fz(d.nm[v][0],13,56),'#fff',bold))}).join('');
    return s+d.nm.map(([t,g],j)=>{const per=Math.min(5,Math.ceil(n/2)),r=j/per|0,k=Math.min(per,n-r*per),x=180+(j%per-(k-1)/2)*63,u=q.v.includes(j);return H('q-n'+j,x-31,264+r*37,62,37,`<g opacity="${u?.3:1}">${R(x-29,267+r*37,58,32,'#ffffff14',g==='F'?15:5,'stroke="#f3dfb4" stroke-opacity=".5"')+T(x,288+r*37,t,fz(t,13,52),INK,bold)}</g>`)}).join('')+B('q-c',24,345,148,42,'Lire les indices')+B('q-ok',188,345,148,42,'Vérifier',1)
      +(q.c?`<g data-h="q-c">${R(20,70,320,270,'#fbf4e2',8,'stroke="#8a5a1c" stroke-width="2"')+T(180,96,'Ce que disent les papiers',15,'#8a2a20',bold)+d.c.map(([k,a,b],i)=>{const t=`${d.nm[a][0]} est ${REL(d.pl)[k][d.nm[a][1]==='F'?1:0]} ${dq(d.nm[b][0])}.`;return T(180,122+i*25,t,fz(t,15,300),'#2a1a10')}).join('')+T(180,315,'Ovale : femme. Rectangle : homme.',12,'#6a5030')+T(180,331,'Oncles et tantes : par le sang seulement.',12,'#6a5030')}</g>`:'');
  },
  tap(c,d,q){if(c==='c'){q.c=q.c?0:1;snd('tap');return false}if(c==='ok'){if(q.v.some(v=>v<0)){bad('L’arbre n’est pas complet.');return false}const n=d.s.filter((p,j)=>q.v[p]!==j).length;if(!n)return true;bad(d.L<2?`${n} personne${s_(n)} mal placée${s_(n)}.`:'Quelqu’un n’est pas à sa place.');return false}const i=+c.slice(1);if(c[0]==='p'){if(q.k===i&&q.v[i]>=0)q.v[i]=-1;q.k=i;snd('tap');return false}if(d.nm[i][1]!==d.pl[q.k].g){say(d.pl[q.k].g==='F'?'Cette place est celle d’une femme.':'Cette place est celle d’un homme.');snd('faux');return false}q.v=q.v.map(v=>v===i?-1:v);q.v[q.k]=i;snd('bois');const l=q.v.indexOf(-1);if(l>=0)q.k=l;return false},
  hint(d,q){const nl=['le grand-père','la grand-mère'],i=d.s.findIndex((p,j)=>q.v[p]!==j),pn=p=>p<2?`en haut, ${p?'à droite':'à gauche'}`:FX[d.pos[p]][1]===162?`au milieu, place ${d.pos[p]-1}`:`en bas, place ${d.pos[p]-5}`;return[`Commencez par la génération : qui a des petits-enfants, qui a des parents ? ${d.c.slice(0,2).map(([k,a,b])=>`${d.nm[a][0]} est ${REL(d.pl)[k][d.nm[a][1]==='F'?1:0]} ${dq(d.nm[b][0])}`).join(' ; ')}.`,i<0?'Tout est juste : vérifiez.':`${d.nm[i][0]} se place ${pn(d.s[i])}.`,`${Cap(['en haut','au milieu','en bas'][0])}, de gauche à droite : ${[0,1].map(p=>d.nm[d.s.indexOf(p)][0]).join(', ')} ; au milieu : ${d.pl.map((_,p)=>p).filter(p=>p>1&&d.pos[p]<6).map(p=>d.nm[d.s.indexOf(p)][0]).join(', ')} ; en bas : ${d.pl.map((_,p)=>p).filter(p=>d.pos[p]>5).map(p=>d.nm[d.s.indexOf(p)][0]).join(', ')}.`]}
};

/* ---------- matrice : trouver la case qui manque ; formes, nombres, couleurs et tailles suivent chacun leur règle ---------- */
const MF=[()=>C(0,0,9,'F'),()=>R(-8.500,-8.500,17,17,'F',1),()=>P('M0 -10L10 8H-10Z','F'),()=>P('M0 -11L11 0L0 11L-11 0Z','F')],MC=['#ffd36b','#6fc0ff','#ff8a6a'];
const mcell=([f,n,c,r],z=1)=>(n<2?[[0,0]]:n<3?[[-11,0],[11,0]]:[[-11,9],[11,9],[0,-10]]).map(([x,y])=>`<g transform="translate(${x*z} ${y*z}) scale(${z*(n<2?1.300:.86)})">${MF[f]().replace('"F"',r===1?'"none"':`"${MC[c]}"`).replace('/>',` stroke="${MC[c]}" stroke-width="2.800"/>`)+(r===2?C(0,1,3,'#1b1620'):'')}</g>`).join('');
const mval=(d,i)=>{const r=i/3|0,c=i%3;return d.r.map(([t,b,p])=>t===0?p[b]:t===1?p[(c+b)%3]:t===2?p[(r+b)%3]:p[(r+c*t-3*c+c*0+b)%3])};
PZ.matrice={
  gen(L){const nr=[2,3,3,3][L];return{r:seqTo(nr).map(()=>{for(;;){const act=mix([0,1,2,3]).slice(0,[2,2,3,4][L]),d={r:[0,1,2,3].map(a=>{const p=a===0?mix([0,1,2,3]).slice(0,3):a===1?mix([1,2,3]):mix([0,1,2]);return[act.includes(a)?(L<1?1+ri(2):pick([1,2,4,5])):0,ri(3),p]})};
      if(L>0&&!d.r.some(x=>x[0]>3))continue;const a=mval(d,8),o=[a.join()];let g=0;while(o.length<6&&g++<200){const b=a.slice(),k=pick(L<1?act:[0,1,2,3]);b[k]=pick(d.r[k][2]);if(ri(3)<1){const m=pick(act);b[m]=pick(d.r[m][2])}if(!o.includes(b.join()))o.push(b.join())}if(o.length<6)continue;const x=mix(o.slice());return{r:d.r,o:x.map(s=>s.split(',').map(Number)),a:x.indexOf(a.join())}}})}},
  init:()=>({i:0}),
  draw(S,d,q){
    const r=d.r[q.i],z=62,x0=87,y0=74;
    return R(x0-5,y0-5,3*z+10,3*z+10,'#0d0f16',6,'stroke="#d9a441" stroke-width="2"')+`<g ${A('mat','esc-in')}>`+seqTo(9).map(i=>{const x=x0+i%3*z,y=y0+(i/3|0)*z;return R(x+1.500,y+1.500,z-3,z-3,i>7?'#ffd36b2a':'#1c2230',4)+at(x+z/2,y+z/2,i>7?T(0,11,'?',32,GO,bold):mcell(mval(r,i)))}).join('')+'</g>'+txt(282,'Quelle case complète le tableau ?',13,GO,bold)+r.o.map((o,j)=>tile('q-'+j,24+j*52.4,292,50,60,0,at(49+j*52.4,322,mcell(o,.8)))).join('')+dots(d.r.length,q.i,372);
  },
  tap(c,d,q){const r=d.r[q.i];if(+c===r.a)return next(q,d.r.length,'mat','C’est elle. Tableau suivant.');q.i=0;bad('Cette case romprait la règle. On reprend.');return false},
  hint(d,q){const r=d.r[q.i],a=r.o[r.a],F=['rond','carré','triangle','losange'];return['Examinez une seule chose à la fois : la forme, puis le nombre, puis la couleur, puis le remplissage.',`Il faut ${['un seul dessin','deux dessins','trois dessins'][a[1]-1]} ; la forme : ${F[a[0]]}.`,`C’est la proposition ${r.a+1}, en partant de la gauche.`]}
};

/* ---------- péages : traverser en dépensant exactement la somme ; e.u monnaie, e.pa « Payé », e.en « en payant », e.me() ---------- */
const pNb=(d,c)=>[0,1,2,3].filter(k=>d.fr||k===1||k===2).map(k=>{const x=c%d.n+DV[k][0],y=(c/d.n|0)+DV[k][1];return x<0||y<0||x>=d.n||y>=d.n?-1:y*d.n+x}).filter(x=>x>=0);
const pAll=(d,l,t,lim)=>{const o=[];const go=(c,p,s)=>{if(o.length>=lim||s>t)return;if(c===d.g.length-1){if(s===t)o.push(p);return}for(const x of pNb(d,c))if(!p.includes(x))go(x,[...p,x],s+d.g[x])};go(l[l.length-1],l,sum(l.map(c=>d.g[c])));return o};
PZ.peage={
  gen(L){const n=[4,5,4,5][L],fr=L>1?1:0;for(;;){const g=seqTo(n*n).map(()=>1+ri(9));g[0]=g[n*n-1]=0;const d={n,g,fr};let c=0,p=[0];while(c!==n*n-1){const o=pNb(d,c).filter(x=>!p.includes(x));if(!o.length)break;c=pick(o);p.push(c)}if(c!==n*n-1||fr&&p.length<[0,0,9,12][L])continue;d.t=sum(p.map(c=>g[c]));if(!fr){if(pAll(d,[0],d.t,4).length>[3,2][L])continue}else if(pAll(d,[0],d.t,40).length>[0,0,8,30][L])continue;return d}},
  init:()=>({l:[0]}),
  draw(S,d,q,e){
    const z=Math.floor(222/d.n),x0=180-d.n*z/2,y0=94,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],l=q.l[q.l.length-1],t=sum(q.l.map(c=>d.g[c])),[lx,ly]=m(l);
    return T(180,83,`${e.pa||'Payé'} : ${t} sur ${d.t}${e.u===undefined?' pièces':e.u}`,15,t>d.t?'#ff9a8a':INK,bold)+R(x0-5,y0-5,d.n*z+10,d.n*z+10,e.sol||'#8a7448',6)+W('M'+q.l.map(c=>m(c).join(' ')).join('L'),GO,9)+d.g.map((v,c)=>{const[x,y]=m(c),on=q.l.includes(c),ex=c===d.g.length-1;return H('q-'+c,x-z/2,y-z/2,z,z,C(x,y,z*.36,ex?'#4aa060':on?GO:'#f4ead0','stroke="#3a2412" stroke-width="2"')+T(x,y+6,c?ex?'A':v:'D',z*.36,on&&!ex||!c?'#3a2208':ex?'#fff':'#3a2412',bold),4)}).join('')+(e.me?`<g pointer-events="none">${at(lx+z*.3,ly-z*.3,e.me(),.8)}</g>`:'')
      +txt(339,`De D à A, ${e.en||'en payant'} exactement ${d.t}. ${d.fr?'Jamais deux fois au même endroit.':'On ne va qu’à droite ou en bas.'}`,11.500)+B('q-u',60,353,116,35,'Reculer')+B('q-r',186,353,114,35,'Tout refaire');
  },
  tap(c,d,q){if(c==='u'){if(q.l.length>1)q.l.pop();snd('bois');return false}if(c==='r'){q.l=[0];snd('bois');return false}const i=+c,l=q.l[q.l.length-1];if(i===q.l[q.l.length-2]){q.l.pop();snd('bois');return false}if(q.l.includes(i)||l===d.g.length-1)return false;if(!pNb(d,l).includes(i)){say(d.fr?'Avancez d’une case à la fois.':'On n’avance que d’une case, à droite ou en bas.');snd('faux');return false}q.l.push(i);snd('cran');if(i===d.g.length-1){const t=sum(q.l.map(c=>d.g[c]));if(t===d.t)return true;bad(`Arrivé, mais avec ${t} au lieu de ${d.t}.`)}return false},
  hint(d,q){const w0=pAll(d,q.l,d.t,1)[0],w=w0||pAll(d,[0],d.t,1)[0],nx=w0?w0[q.l.length]:0,nm=c=>`${(c/d.n|0)+1}-${c%d.n+1}`;return[`Le chemin compte ${w.length-2} cases : la moyenne est d’environ ${Math.round(d.t/(w.length-2))} par case.`,w0?`Allez ensuite sur la case ${nm(nx)} (rangée-colonne).`:'De là, ce n’est plus possible : reculez ou recommencez.',`Rangée-colonne : ${w.map(nm).join(', ')}.`]}
};

/* ---------- calques : superposer les bonnes feuilles pour refaire le modèle ; e.enc couleur ---------- */
const bitN=x=>{let n=0;for(;x;x&=x-1)n++;return n},calS=(d)=>{const o=[];const go=(i,m,l)=>{if(l.length===d.k){if(m===d.t)o.push(l);return}for(let j=i;j<d.f.length;j++)if((d.f[j]&~d.t)===0)go(j+1,m|d.f[j],[...l,j])};go(0,0,[]);return o};
PZ.calques={
  gen(L){const k=[2,3,3,4][L],nf=[5,6,8,8][L],w=4,rnd=c=>{let m=0;while(bitN(m)<c)m|=1<<ri(16);return m};for(;;){const s=seqTo(k).map(()=>rnd([4,4,4,4][L])),t=s.reduce((a,b)=>a|b,0);if(bitN(t)>13||bitN(t)<6)continue;const f=s.slice();while(f.length<nf){let m=0;const c=4,ins=ri(2);while(bitN(m)<c){const b=ri(16);if(ins&&!(t>>b&1)&&bitN(m)<c-1)continue;m|=1<<b}if(!f.includes(m))f.push(m)}if(new Set(f).size<nf)continue;const d={k,f:mix(f),t};if(f.slice(k).filter(m=>!(m&~t)).length>=[0,1,2,2][L]&&calS(d).length===1)return d}},
  init:()=>({l:[]}),
  draw(S,d,q,e){
    const en=e.enc||'#2a4a8a',gd=(m,x,y,z,c,o=1)=>seqTo(16).map(i=>m>>i&1?R((x+i%4*z+.6).toFixed(1),(y+(i>>2)*z+.6).toFixed(1),(z-1.200).toFixed(1),(z-1.200).toFixed(1),c,1.500,`opacity="${o}"`):'').join(''),n=d.f.length,g=312/4,u=q.l.reduce((a,i)=>a|d.f[i],0),show=S.p.L<2;
    return T(98,86,'Modèle',13,GO,bold)+R(46,92,104,104,'#fbf4e2',3)+gd(d.t,50,96,24,en)+T(262,86,show?'Vos feuilles':`Feuilles : ${q.l.length} sur ${d.k}`,13,GO,bold)+R(210,92,104,104,'#fbf4e2',3)+(show?gd(u,214,96,24,en,.85):q.l.map(i=>'').join('')+T(262,150,'cachées',13,'#8a7a5a'))+txt(214,`Superposez ${d.k} feuilles pour refaire le modèle.`,12.500)+d.f.map((m,i)=>{const r=i/4|0,k=Math.min(4,n-r*4),x=180+(i%4-(k-1)/2)*g,y=222+r*60;return tile('q-'+i,x-36,y,72,57,q.l.includes(i),R(x-25,y+3.500,50,50,'#fbf4e2',2)+gd(m,x-24,y+4.500,12,en))}).join('')+B('q-ok',110,346,140,40,'Superposer',1);
  },
  tap(c,d,q){if(c==='ok'){if(q.l.length!==d.k){bad(`Il faut exactement ${d.k} feuilles.`);return false}const u=q.l.reduce((a,i)=>a|d.f[i],0);if(u===d.t)return true;const a=bitN(u&~d.t),b=bitN(d.t&~u);bad([a?`${a} case${s_(a)} en trop`:'',b?`${b} case${s_(b)} manquante${s_(b)}`:''].filter(Boolean).join(', ')+'.');return false}const i=+c;if(q.l.includes(i))q.l=q.l.filter(x=>x!==i);else if(q.l.length>=d.k){say(`${d.k} feuilles au plus : retirez-en une.`);snd('faux');return false}else q.l.push(i);snd('tap');return false},
  hint(d){const s=calS(d)[0],no=d.f.map((m,i)=>m&~d.t?i+1:0).filter(Boolean);return['Écartez d’abord les feuilles qui noircissent une case claire du modèle.',no.length?`À écarter : ${list(no.map(x=>'la '+x))}.`:`La feuille ${s[0]+1} est nécessaire.`,`Prenez les feuilles ${list(s.map(i=>i+1))} (de gauche à droite, puis en dessous).`]}
};

/* ---------- constellation : retrouver dans le ciel une figure tournée et agrandie ; e.nm nom de la figure ---------- */
PZ.constellation={
  gen(L){const k=[5,5,6,7][L],ex=[4,7,9,12][L];for(;;){
    const p=[];let g=0;while(p.length<k&&g++<400){const a=[ri(100),ri(100)];if(p.every(b=>Math.hypot(a[0]-b[0],a[1]-b[1])>30))p.push(a)}if(p.length<k)continue;const e=mst0(p);if(L>0)e.push(...[pick(seqTo(k).flatMap(i=>seqTo(i).map(j=>[j,i])).filter(x=>!e.some(y=>y.join()===x.join())))]);
    const cx=sum(p.map(a=>a[0]))/k,cy=sum(p.map(a=>a[1]))/k,an=[pick([90,-90]),pick([90,180,270]),45+ri(270),45+ri(270)][L]*Math.PI/180,z=1.450+ri(3)/10,s=p.map(([x,y])=>[(x-cx)*z,(y-cy)*z]).map(([x,y])=>[x*Math.cos(an)-y*Math.sin(an),x*Math.sin(an)+y*Math.cos(an)]),x0=Math.min(...s.map(a=>a[0])),x1=Math.max(...s.map(a=>a[0])),y0=Math.min(...s.map(a=>a[1])),y1=Math.max(...s.map(a=>a[1]));if(x1-x0>172||y1-y0>214)continue;
    const ox=158+ri(173-(x1-x0))-x0,oy=88+ri(215-(y1-y0))-y0,sk=s.map(([x,y])=>[Math.round(x+ox),Math.round(y+oy)]);g=0;const all=sk.slice();while(all.length<k+ex&&g++<900){const a=[158+ri(172),88+ri(214)];if(all.every(b=>Math.hypot(a[0]-b[0],a[1]-b[1])>24))all.push(a)}if(all.length<k+ex)continue;const o=mix(seqTo(all.length));return{p,e,k,s:o.map(i=>all[i]),a:o.map((i,j)=>i<k?j:-1).filter(j=>j>=0),i:o,an:Math.round(an*180/Math.PI)}}},
  init:()=>({l:[]}),
  draw(S,d,q,e){
    const z=.92,ok=q.w,m=i=>[36+d.p[i][0]*z,120+d.p[i][1]*z];
    return R(24,78,124,176,'#f0e2bc',4,'stroke="#8a5a1c" stroke-width="2"')+T(86,100,'Modèle',13,'#5a3a10',bold)+W(d.e.map(([a,b])=>`M${m(a).map(v=>v.toFixed(1)).join(' ')}L${m(b).map(v=>v.toFixed(1)).join(' ')}`).join(''),'#8a5a1c',2)+seqTo(d.k).map(i=>C(m(i)[0].toFixed(1),m(i)[1].toFixed(1),4.500,'#5a2a10')).join('')+T(86,244,`${d.k} étoiles`,12,'#5a3a10')+R(152,78,186,232,'#070b1c',6,'stroke="#8fb0ff" stroke-width="1.500"')+`<g ${A('faux','esc-shake')}>`+(q.l.length===d.k&&ok?'':'')+d.s.map(([x,y],i)=>H('q-'+i,x-15,y-15,30,30,(q.l.includes(i)?C(x,y,11,'none','stroke="#ffd36b" stroke-width="2.500"'):'')+at(x,y,P(X.star(6.500,4,.4),q.l.includes(i)?GO:'#e8eeff')),15)).join('')+'</g>'
      +L_(26,276,'Dans le ciel, la figure',12,INK)+L_(26,292,'est tournée et',12,INK)+L_(26,308,'plus grande.',12,INK)+txt(330,`Étoiles choisies : ${q.l.length} sur ${d.k}`,13)+B('q-r',60,342,110,42,'Effacer')+B('q-ok',184,342,116,42,'Vérifier',1);
  },
  tap(c,d,q){if(c==='r'){q.l=[];snd('bois');return false}if(c==='ok'){if(q.l.length!==d.k){bad(`Il faut ${d.k} étoiles.`);return false}const n=q.l.filter(i=>d.a.includes(i)).length;if(n===d.k)return true;bad(d.L>2?'Ce n’est pas la bonne figure.':`${n} étoile${s_(n)} sur ${d.k} font bien partie de la figure.`);return false}const i=+c;if(q.l.includes(i))q.l=q.l.filter(x=>x!==i);else if(q.l.length>=d.k){say('Assez d’étoiles : retirez-en une avant d’en choisir une autre.');return false}else q.l.push(i);snd('tap');return false},
  hint(d,q){const a=((d.an%360)+360)%360,r=a<=180?[a,'des aiguilles d’une montre']:[360-a,'inverse des aiguilles d’une montre'],l=d.a.slice().sort((i,j)=>d.s[i][1]-d.s[j][1]),pos=i=>`${d.s[i][1]<160?'en haut':d.s[i][1]<232?'au milieu':'en bas'} ${d.s[i][0]<214?'à gauche':d.s[i][0]<276?'au centre':'à droite'}`,bad1=q.l.find(i=>!d.a.includes(i));return[`La figure est tournée de ${r[0]}° dans le sens ${r[1]}.`.replace('sens des','sens des').replace('sens inverse des','sens inverse des'),bad1===undefined?`Une de ses étoiles est ${pos(l.find(i=>!q.l.includes(i))??l[0])}.`:`L’étoile choisie ${pos(bad1)} n’en fait pas partie.`,`De haut en bas, ses étoiles sont : ${l.map(i=>`la ${d.s.map((s,j)=>[s[1],j]).sort((x,y)=>x[0]-y[0]).findIndex(x=>x[1]===i)+1}ᵉ`).join(', ')} (en comptant toutes les étoiles du ciel depuis le haut).`]}
};
function mst0(p){const n=p.length,inn=[0],e=[];while(inn.length<n){let b=[1e9];for(const i of inn)for(let j=0;j<n;j++)if(!inn.includes(j)){const w=Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);if(w<b[0])b=[w,i,j]}inn.push(b[2]);e.push([b[1],b[2]].sort((x,y)=>x-y))}return e}
})();
