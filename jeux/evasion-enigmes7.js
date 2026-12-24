/* Évasion : septième partie de la bibliothèque d'énigmes (format décrit dans evasion-enigmes.js, à charger après la sixième).
   boussole, ombres (volumes), pliage (papier percé), cube (patron), pesees (fausse pièce), compte (est bon), carre (magique), domino, signes, glisse (patinoire).
   ESC.plan : décrit un lieu par la suite de ses étapes (voir plus bas). ESC.D reçoit d'autres décors. */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.nim)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,D,bfs,list,fz,setFx,snd,say,bad,ri,pick,hash,loot}=X,mix=a=>X.mix(a);
const seqTo=n=>Array.from({length:n},(_,i)=>i),bold='font-weight="600"',INK='#f3dfb4',GO='#ffd36b';
const s_=n=>n>1?'s':'',L_=(x,y,t,z,f,o='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" ${o}>${t}</text>`;
const DV=[[0,-1],[1,0],[0,1],[-1,0]];
/* outils communs aux bibliothèques 7 à 10 : pastilles des manches, ligne de texte ajustée, case à toucher */
const dots=(n,i,y=374,x=180)=>n<2?'':seqTo(n).map(k=>C(x+(k-(n-1)/2)*24,y,7,k<i?GO:'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('');
const txt=(y,t,z=13,c=INK,o='')=>{t=''+t;if(fz(t,z,312)>=Math.min(z,11.500)-.6)return T(180,y,t,fz(t,z,312),c,o);
  /* trop long : deux lignes équilibrées */
  const w=t.split(' ');let k=1,b=1e9;for(let i=1;i<w.length;i++){const d=Math.abs(w.slice(0,i).join(' ').length-w.slice(i).join(' ').length);if(d<b){b=d;k=i}}const l=[w.slice(0,k).join(' '),w.slice(k).join(' ')],s=Math.min(z,12.500,fz(l[0],z,312),fz(l[1],z,312));return T(180,y-6,l[0],s,c,o)+T(180,y+8,l[1],s,c,o)};
const tile=(id,x,y,w,h,on,c='')=>H(id,+x.toFixed(1),+y.toFixed(1),+w.toFixed(1),+h.toFixed(1),R(x.toFixed(1),y.toFixed(1),w.toFixed(1),h.toFixed(1),on?'#ffd36b44':'#ffffff12',8,`stroke="${on?GO:'#f3dfb4'}" stroke-opacity="${on?1:.3}" stroke-width="${on?2.500:1.500}"`)+c,8);
/* manche gagnée : true quand c'était la dernière */
const next=(q,n,fx,t)=>{q.i++;setFx(fx,400);snd('clef');if(q.i>=n){q.i=n-1;return true}say(t||'Exact. Au suivant.');return false};
X.css('.esc-pop2{transform-box:fill-box;transform-origin:50% 50%}');
X.kit={seqTo,bold,INK,GO,s_,L_,DV,dots,txt,tile,next};

/* ==================== un lieu décrit par ses étapes ====================
   ESC.plan(clé, {n, d, start, out, win, rooms, floors, items, enig, papers, vue vignette 96 × 64, steps, txt})
   steps, dans l'ordre du jeu ; h = élément dessiné, no = refus tant que ce n'est pas possible, s = piste (« première|seconde ») :
     ['T', objet, pièce]                         un objet à prendre, dès que l'étape d'avant est faite
     ['P', pièce, dest, objet ou 0, m, no, s]    une porte ; élément d-dest ; l'objet est consommé
     ['U', clé, pièce, h, objet, m, no, s]       utiliser un objet sur h ; f(S) facultatif en dernier
     ['O', clé, pièce, h, m, no, s]              toucher h
     ['E', clé, pièce, h, m, say, no, s]         une énigme de enig
     ['X', pièce, m]                             la sortie : go-dehors, quand tout le reste est fait (X.fini(S))
     ['~', clé, …]                               l'étape suivante attend celles-ci, et non la précédente
   Une étape attend la précédente ; avec un objet, elle attend l'objet. txt : textes des autres éléments, et de h une fois tout fait. */
const FIN={};X.fini=S=>!!(FIN[S.p.sc]&&FIN[S.p.sc](S.st.f));
/* portes d'un lieu : N {pièce:[plaque, couleur]}, st style ; g à gauche, d à droite, m n'importe où, out la sortie ; o vrai pour une porte déjà ouverte */
X.portes=(N,st)=>{const o=(S,k,a)=>a||S.st.f[k];return{g:(S,k,a)=>D.g(S,k,o(S,k,a),N[k][0],N[k][1],st),d:(S,k,a)=>D.d(S,k,o(S,k,a),N[k][0],N[k][1],st),m:(S,k,x,y,w,h,a)=>X.door(S,k,x,y,w,h,o(S,k,a),N[k][0],N[k][1],st),out:(S,x,y,w,h,vue,s2)=>X.door(S,'dehors',x,y,w,h,X.fini(S),'Sortie',vue||U('aube'),s2||st)}};
X.plan=(id,L)=>{
  const goals=[],by={},nm=k=>L.items[k][0],room=Object.fromEntries(L.rooms.map(r=>[r[0],r]));let prev=null;const all=f=>goals.every(g=>g.k==='sortie'||!!f[g.k]);
  const add=(g,meta)=>{goals.push(g);if(meta)(by[g.h]=by[g.h]||[]).push(Object.assign({k:g.k,if:g.if},meta));prev=g.k};
  for(const st of L.steps){
    if(st[0]==='~'){prev=st.slice(1);continue}
    const p=[].concat(prev||[]),after=f=>p.every(k=>!!f[k]),[t]=st;
    if(t==='T'){add({k:'t_'+st[1],r:st[2],if:after});continue}
    if(t==='X'){add({k:'sortie',r:st[1],h:'go-dehors',if:all,m:st[2],n:'carillon',d:1500,s:['La sortie est ouverte : partez !']},{t:'O'});continue}
    const it=t==='P'?st[3]:t==='U'?st[4]:0,need=it?f=>!!f['t_'+it]:after,h=t==='P'?'d-'+st[2]:st[3],r=st[t==='P'?1:2],k=t==='P'?st[2]:st[1],run=it?S=>X.lose(S,it):undefined;
    const [m,no,s]=t==='P'?[st[4],st[5],st[6]]:t==='U'?[st[5],st[6],st[7]]:t==='O'?[st[4],st[5],st[6]]:[st[4],st[6],st[7]],l=String(s||'').split('|');
    if(l.length<2&&t!=='E')l.push(t==='P'?`${room[r][2][0].toUpperCase()+room[r][2].slice(1)}, touchez ${it?`« ${nm(it)} », puis `:''}la porte marquée « ${L.doors&&L.doors[k]||room[k][1]} ».`:it?`Touchez « ${nm(it)} », puis cet endroit.`:'Touchez cet endroit.');
    const f8=t==='U'&&st[8];
    add({k,r,h,if:need,run:f8?S=>{run(S);f8(S)}:run,m,n:t==='P'?'porte':t==='E'?'carillon':it?'prise':'bois',s:l},{t,it,no,say:t==='E'?st[5]:0});
  }
  const spots=Object.assign({'d-dehors':'La sortie est encore fermée.'},L.txt);
  for(const h in by)spots[h]=(S,f,u)=>{
    const s=by[h].find(s=>!f[s.k]);if(!s){const d=(L.txt||{})[h];return typeof d==='function'?d(S,f,u):typeof d==='string'?d:'Il n’y a plus rien à faire ici.'}
    const ok=s.if(f,S);if(s.it){if(u===s.it&&ok){X.go(s.k);return}return u?'Cela ne sert à rien ici.':s.no}
    if(!ok)return s.no||'Pas encore.';if(s.t==='E')X.open(s.k,s.say);else X.go(s.k);
  };
  FIN[id]=all;
  if(L.vue)X.vues({[id]:L.vue});
  X.add(id,Object.assign({},L,{goals,spots}));
};
const mur0=D.mur;D.mur=(k,p,c,fl)=>mur0(k,p,c,fl||'fW');
Object.assign(D,{
  tonneau:(x,y,k=1,c='#8a5a34')=>at(x,y,P('M-15 -42H15Q21 -21 15 0H-15Q-21 -21 -15 -42Z',c,'stroke="#2a160a" stroke-width="1.500"')+W('M-17 -32H17M-18 -10H18','#5a6066',3)+W('M-6 -42Q-9 -21 -6 0M6 -42Q9 -21 6 0','#2a160a',1),k),
  malle:(x,y,w,h,c='#7a4a28',o)=>(o?R(x+3,y+4,w-6,h*.4,'#120a06')+P(`M${x-3} ${y+2}L${x+4} ${y-h*.55}H${x+w-4}L${x+w+3} ${y+2}Z`,c,'stroke="#24120a" stroke-width="2"'):P(`M${x} ${y+h*.4}V${y+8}Q${x} ${y} ${x+10} ${y}H${x+w-10}Q${x+w} ${y} ${x+w} ${y+8}V${y+h*.4}Z`,c,'stroke="#24120a" stroke-width="2"'))+R(x,y+h*.4,w,h*.6,c,2,'stroke="#24120a" stroke-width="2"')+R(x,y+h*.4,w,4,U('laiton'))+R(x+w/2-6,y+h*.34,12,14,U('laiton'),2,'stroke="#5a3508" stroke-width="1"'),
  arbre:(x,y,k=1,c='#4f8a3f',t='#5a3a22')=>at(x,y,P('M-7 0Q-3 -30 -5 -60H5Q3 -30 8 0Z',t)+[[0,-86,28],[-22,-68,20],[22,-68,20],[0,-62,24]].map(([a,b,r])=>C(a,b,r,c)).join('')+C(-8,-94,12,'#fff','opacity=".12"'),k),
  sapin:(x,y,k=1,c='#2f6a4a',n)=>at(x,y,R(-4,-12,8,12,'#5a3a22')+[0,1,2].map(i=>P(`M0 ${-94+i*20}L${16+i*8} ${-54+i*20}H${-16-i*8}Z`,c)+(n?P(`M0 ${-94+i*20}L${7+i*3} ${-77+i*21}Q0 ${-72+i*21} ${-7-i*3} ${-77+i*21}Z`,'#f4f8fa'):'')).join(''),k),
  nuage:(x,y,k=1,o=.9)=>at(x,y,`<g opacity="${o}">${E(0,0,26,10,'#fff')}${C(-9,-6,10,'#fff')}${C(8,-8,12,'#fff')}</g>`,k),
  monts:(y,c,o=1,s=0)=>P(`M0 ${y}`+seqTo(7).map(i=>`L${i*60+30} ${(y-50-hash(i+s)*60).toFixed(0)}L${i*60+60} ${(y-14-hash(i*3+s)*20).toFixed(0)}`).join('')+`V320H0Z`,c,`opacity="${o}"`),
  rideau:(x,y,w,h,c='#8c2b34')=>P(`M${x} ${y}H${x+w}V${y+h}${seqTo(4).map(i=>`q${-w/8} -7 ${-w/4} 0`).join('')}Z`,c)+W(seqTo(3).map(i=>`M${x+w*(i+1)/4} ${y+4}V${y+h-6}`).join(''),'#0004',2.500)+W(`M${x-3} ${y}H${x+w+3}`,'#d9a441',4),
  vitrine:(x,y,w,h,c='')=>R(x,y,w,h,'#bfe0ec',3,'opacity=".25"')+c+R(x,y,w,h,'none',3,'stroke="#d9a441" stroke-width="3"')+W(`M${x+6} ${y+h*.5}L${x+w*.35} ${y+6}`,'#fff',2,'opacity=".5"'),
  bureau:(x,y,w,c='#7a4a28')=>R(x,y,w,8,c,2,'stroke="#0005"')+R(x+4,y+8,w*.3,310-y,c,1,'stroke="#0006" stroke-width="1.300"')+R(x+w*.7-4,y+8,w*.3,310-y,c,1,'stroke="#0006" stroke-width="1.300"')+[0,1].map(i=>C(x+4+w*.15+i*w*.67,y+24,2,U('laiton'))).join(''),
  echelle:(x,y,h)=>W(`M${x} ${y}V${y-h}M${x+20} ${y}V${y-h}`+seqTo(Math.floor(h/18)).map(i=>`M${x} ${y-10-i*18}h20`).join(''),'#8a6238',4),
  affiche:(x,y,w,h,c,g)=>R(x,y,w,h,c,1,'stroke="#0006" stroke-width="1.500"')+(g||''),
  pan:(x,y,t,c='#8a6238',w=66)=>R(x-3,y,6,318-y,'#5a3a20')+R(x-w/2,y-8,w,24,c,3,'stroke="#2a180c" stroke-width="1.500"')+T(x,y+8,t,fz(t,11,w-8),'#fff',bold)
});

/* ---------- boussole : suivre des indications de marche ; en expert, le nord n'est plus en haut ; e.sol couleur ---------- */
const CN=['le nord','l’est','le sud','l’ouest'],BN=6;
PZ.boussole={
  gen(L){
    const R0=[1,2,2,3][L];
    return{r:seqTo(R0).map(()=>{for(;;){
      const s=ri(BN*BN),k0=ri(4),rot=L>2?1+ri(3):0,o=[];let p=s,k=k0,last=-1,ok=true;
      for(let i=0;i<[3,4,5,6][L]&&ok;i++){const rel=L&&i&&ri(2),t=rel?pick([1,3,2]):0;let j=rel?(k+t)%4:ri(4);if(!rel&&(j===last||j===(last+2)%4&&ri(3)))j=(j+1)%4;const n=1+ri(4);let x=p%BN,y=p/BN|0;const[a,b]=DV[(j+rot)%4];x+=a*n;y+=b*n;if(x<0||y<0||x>=BN||y>=BN){ok=false;break}p=y*BN+x;o.push(rel?`${t===1?'À droite':t===3?'À gauche':'Demi-tour'}, ${n} pas`:`${n} pas vers ${CN[j]}`);k=last=j}
      if(!ok||p===s)continue;return{s,e:p,o,rot,k:k0};
    }})};
  },
  init:()=>({i:0}),
  draw(S,d,q,e){
    const r=d.r[q.i],z=36,x0=28,y0=74,m=c=>[x0+(c%BN+.5)*z,y0+((c/BN|0)+.5)*z],[sx,sy]=m(r.s),n=r.o.length;
    return R(x0-5,y0-5,BN*z+10,BN*z+10,e.sol||'#c9ae78',6,'stroke="#5a4020" stroke-width="3"')+`<g ${A('faux','esc-shake')}>`+seqTo(BN*BN).map(c=>{const[x,y]=m(c);return H('q-'+c,x-z/2,y-z/2,z,z,R(x-z/2+1,y-z/2+1,z-2,z-2,'#ffffff22',3)+(hash(c+r.s)>.78&&c!==r.s?W(`M${x-6} ${y+5}l4 -9l4 9M${x+1} ${y+6}l3 -7l3 7`,'#5a4020',1.500,'opacity=".5"'):''),3)}).join('')+'</g>'
      +at(sx,sy,C(0,0,12,'#b3322e','stroke="#fff" stroke-width="2"')+T(0,4.500,'D',13,'#fff',bold))
      +at(296,122,C(0,0,34,'#f4ead0','stroke="#8a5a1c" stroke-width="3"')+`<g transform="rotate(${r.rot*90})">${P('M0 -25L6 0H-6Z','#b3322e')+P('M0 25L6 0H-6Z','#4a5560')}${T(0,-27,'N',0,'#000')}</g>`+['N','E','S','O'].map((c,i)=>{const a=DV[(i+r.rot)%4];return T(a[0]*25,a[1]*25+4,c,11,i?'#4a3a20':'#b3322e',bold)}).join(''))
      +T(296,176,'D : départ',11.500,INK)+r.o.map((t,i)=>L_(i%2?186:28,312+(i>>1)*18,`${i+1}. ${t}`,12.500,INK)).join('')+T(296,204,'Touchez',11.500,INK)+T(296,218,'l’arrivée',11.500,INK)+dots(d.r.length,q.i,262,296)+(n<5?'':'');
  },
  tap(c,d,q){const r=d.r[q.i];if(+c===r.e)return next(q,d.r.length,'faux','C’est bien là. Autre parcours.');q.i=0;bad('Rien ici. On reprend au premier parcours.');return false},
  hint(d,q){const r=d.r[q.i];return['Suivez les indications une à une, en gardant en tête la direction où vous regardez.'+(r.rot?' Attention : ici, le nord n’est pas en haut.':''),`L’arrivée est dans la rangée ${(r.e/BN|0)+1}, en partant du haut.`,`Rangée ${(r.e/BN|0)+1}, colonne ${r.e%BN+1}.`]}
};

/* ---------- ombres : empiler des cubes d'après leurs ombres, de face et de côté, avec un nombre de cubes imposé ---------- */
const maxc=(h,n)=>seqTo(n).map(c=>Math.max(...seqTo(n).map(r=>h[r*n+c]))),maxr=(h,n)=>seqTo(n).map(r=>Math.max(...h.slice(r*n,r*n+n))),sum=a=>a.reduce((x,y)=>x+y,0);
PZ.ombres={
  gen(L){const n=L<2?2+L:3;for(;;){const h=seqTo(n*n).map(()=>ri(4)),f=maxc(h,n),s=maxr(h,n);if(new Set([...f,...s]).size<2||sum(h)<n+2)continue;const lo=seqTo(n*n).map(i=>Math.min(f[i%n],s[i/n|0]));/* minimum : apparier les hauteurs égales */let mn=0;for(let v=1;v<4;v++)mn+=v*Math.max(f.filter(x=>x===v).length,s.filter(x=>x===v).length);const N=L<2?sum(h):sum(h);if(L>2&&N>mn+1)continue;if(sum(lo)===N)continue;return{n,h,f,s,N}}},
  init:d=>({h:d.h.map(()=>0)}),
  draw(S,d,q){
    const n=d.n,z=n<3?52:44,x0=40,y0=84,bar=(v,w,x,y)=>seqTo(v).map(i=>R(x,y-(i+1)*17,w-2,16,'#8fb0c4',2)).join('')+seqTo(3-v).map(i=>R(x,y-(v+i+1)*17,w-2,16,'none',2,'stroke="#ffffff22"')).join('');
    const f=maxc(q.h,n),s=maxr(q.h,n),g=17,ok=(a,b)=>a.join()===b.join();
    return T(x0+n*z/2,78,'vu du dessus',11.500,INK)+seqTo(n*n).map(i=>{const x=x0+i%n*z,y=y0+(i/n|0)*z,v=q.h[i];return H('q-'+i,x,y,z,z,R(x+1.500,y+1.500,z-3,z-3,['#ffffff12','#5a7a94','#7a9ab4','#a8c4dc'][v],5,'stroke="#f3dfb4" stroke-opacity=".4"')+`<g ${A('c-'+i,'esc-pop2')}>${T(x+z/2,y+z/2+7,v,20,v?'#14202c':'#ffffff55',bold)}</g>`,5)}).join('')+T(x0+n*z/2,y0+n*z+17,'▲ face',12,GO,bold)+T(x0-14,y0+n*z/2+4,'▶',13,'#7dffb0',bold)
      +T(268,86,'Ombre de face',12,GO,bold)+at(268-n*g/2-n*4,0,d.f.map((v,i)=>bar(v,g+8,i*(g+8),150)).join(''))+T(268,176,'Ombre de côté',12,'#7dffb0',bold)+at(268-n*g/2-n*4,0,d.s.map((v,i)=>bar(v,g+8,i*(g+8),240)).join(''))
      +T(268,166-3,ok(f,d.f)?'✓':'',14,GO)+T(268,256,ok(s,d.s)?'✓':'',14,'#7dffb0')+T(180,288,`Cubes posés : ${sum(q.h)} sur ${d.N}`,15,sum(q.h)===d.N?'#7dff9a':INK,bold)+txt(308,'Touchez une case pour y empiler un cube. La vue de côté se lit de haut en bas.',11.500)+B('q-r',40,326,120,42,'Vider')+B('q-ok',180,326,140,42,'Éclairer',1);
  },
  tap(c,d,q){
    if(c==='r'){q.h=q.h.map(()=>0);snd('bois');return false}
    if(c==='ok'){const n=d.n;if(maxc(q.h,n).join()!==d.f.join()){bad('L’ombre de face n’est pas la bonne.');return false}if(maxr(q.h,n).join()!==d.s.join()){bad('L’ombre de côté n’est pas la bonne.');return false}if(sum(q.h)!==d.N){bad(`Les ombres sont justes, mais il faut ${d.N} cubes.`);return false}return true}
    const i=+c;q.h[i]=(q.h[i]+1)%4;setFx('c-'+i,220);snd('bois');return false;
  },
  hint:(d,q)=>['Une ombre montre la plus haute pile de chaque rangée. Placez d’abord les piles les plus hautes, là où les deux ombres sont d’accord.',`Première rangée, du fond : ${d.h.slice(0,d.n).join(', ')}.`,`Les piles, rangée par rangée : ${seqTo(d.n).map(r=>d.h.slice(r*d.n,r*d.n+d.n).join(' ')).join(' ; ')}.`]
};

/* ---------- pliage : une feuille pliée puis percée ; où sont les trous une fois dépliée ? ---------- */
const FO=['le bas sur le haut','la gauche sur la droite','le haut sur le bas','la droite sur la gauche'];
PZ.pliage={
  gen(L){
    const nf=[1,2,2,3][L],nh=[1,1,2,1][L];
    for(;;){
      let m=seqTo(16).map(i=>[i]),b=[0,0,4,4];const st=[b],w=[];
      for(let i=0;i<nf;i++){const o=seqTo(4).filter(k=>k&1?b[2]-b[0]>1:b[3]-b[1]>1),k=pick(o),n=[...b];const mid=k&1?(b[0]+b[2])/2:(b[1]+b[3])/2;const M=seqTo(16).map(()=>[]);m.forEach((l,c)=>{if(!l.length)return;let x=c%4,y=c>>2;if(k===0&&y>=mid)y=2*mid-1-y;if(k===2&&y<mid)y=2*mid-1-y;if(k===3&&x>=mid)x=2*mid-1-x;if(k===1&&x<mid)x=2*mid-1-x;M[y*4+x].push(...l)});m=M;if(k===0)n[3]=mid;if(k===2)n[1]=mid;if(k===3)n[2]=mid;if(k===1)n[0]=mid;b=n;st.push(b);w.push(k)}
      const c=mix(seqTo(16).filter(i=>m[i].length));if(c.length<=nh)continue;const h=c.slice(0,nh);return{st,w,h,a:h.flatMap(i=>m[i]).sort((x,y)=>x-y)};
    }
  },
  init:()=>({l:[]}),
  draw(S,d,q){
    const n=d.st.length,g=312/n,z=13;
    return d.st.map((b,i)=>{const x=24+g*(i+.5)-26,y=84;return R(x,y,52,52,'none',2,'stroke="#ffffff44" stroke-dasharray="3 3"')+R(x+b[0]*z,y+b[1]*z,(b[2]-b[0])*z,(b[3]-b[1])*z,['#f4ead0','#e4d4ac','#d4be8a','#c4a86a'][i],1,'stroke="#6a5030" stroke-width="1.200"')+(i===n-1?d.h.map(c=>C(x+(c%4+.5)*z,y+((c>>2)+.5)*z,4,'#1b1620')).join(''):'')+T(x+26,152,i?`pli ${i}`:'la feuille',11,INK)+(i<n-1?T(24+g*(i+1),114,'→',15,GO,bold):'')}).join('')
      +T(180,174,'Dépliée, où sont les trous ?',14,GO,bold)+R(100,182,160,160,'#f4ead0',3)+seqTo(16).map(i=>{const x=100+i%4*40,y=182+(i>>2)*40,on=q.l.includes(i);return H('q-'+i,x,y,40,40,R(x,y,40,40,'none',0,'stroke="#c0a878" stroke-width="1"')+(on?`<g ${A('t-'+i,'esc-pop2')}>${C(x+20,y+20,10,'#1b1620')}</g>`:''),2)}).join('')+B('q-ok',110,350,140,38,'Déplier',1);
  },
  tap(c,d,q){if(c==='ok'){if(q.l.slice().sort((a,b)=>a-b).join()===d.a.join())return true;bad(q.l.length===d.a.length?'Le compte est bon, pas les places.':'Ce n’est pas le bon nombre de trous.');return false}const i=+c;q.l=q.l.includes(i)?q.l.filter(x=>x!==i):[...q.l,i];setFx('t-'+i,200);snd('tap');return false},
  hint:(d,q)=>[`Dépliez dans l’ordre inverse : chaque pli double les trous, en miroir. Plis : ${d.w.map(k=>FO[k]).join(', puis ')}.`,`Il y a ${d.a.length} trous en tout.`,`Rangée et colonne de chaque trou : ${d.a.map(i=>`${(i>>2)+1}-${i%4+1}`).join(', ')}.`]
};

/* ---------- cube : sur un patron déplié, quel signe se retrouve à l'opposé d'un autre ? ---------- */
const NETS=['010.111.010.010','100.111.010.010'.replace('100.111','010.111'),'1100.0111.0100','1000.1111.0010','1100.0110.0011','0010.1110.1000'.replace('0010.1110.1000','0110.1100.0100'),'11100.00111','1000.1110.0011','1000.1111.0001'].map(s=>{const o=[];s.split('.').forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='1')o.push([x,y])}));return o}).filter(o=>o.length===6);
const CS=['lune','soleil','etoile','oeil','clef','feu','livre','plante'],CSN={lune:'la lune',soleil:'le soleil',etoile:'l’étoile',oeil:'l’œil',clef:'la clé',feu:'la flamme',livre:'le livre',plante:'la feuille'};
const roll=([t,n,e],k)=>k===0?[7-n,t,e]:k===1?[7-e,n,t]:k===2?[n,7-t,e]:[e,n,7-t];
const faces=net=>{const v={},go=(x,y,s)=>{const k=x+','+y;if(v[k]!==undefined||!net.some(c=>c[0]===x&&c[1]===y))return;v[k]=7-s[0];DV.forEach(([a,b],i)=>go(x+a,y+b,roll(s,i)))};go(net[0][0],net[0][1],[1,2,3]);return net.map(c=>v[c[0]+','+c[1]])};
const VALID=NETS.filter(n=>new Set(faces(n)).size===6);
PZ.cube={
  gen(L){return{r:seqTo([2,3,3,4][L]).map(()=>{const n=L<1?VALID[0]:pick(VALID),f=faces(n),s=mix(CS.slice()).slice(0,6),i=ri(6),a=f.indexOf(7-f[i]);return{n,s,i,a,o:mix(seqTo(6).filter(x=>x!==i))}})}},
  init:()=>({i:0}),
  draw(S,d,q){
    const r=d.r[q.i],w=Math.max(...r.n.map(c=>c[0]))+1,h=Math.max(...r.n.map(c=>c[1]))+1,z=Math.min(46,176/h),x0=180-w*z/2,y0=80+(180-h*z)/2;
    return `<g ${A('patron','esc-in')}>`+r.n.map(([x,y],i)=>R(x0+x*z+1,y0+y*z+1,z-2,z-2,i===r.i?GO:'#f4ead0',3,'stroke="#6a5030" stroke-width="1.500"')+at(x0+(x+.5)*z,y0+(y+.5)*z,SY[r.s[i]]('#3a2412'),z/30)).join('')+'</g>'
      +txt(284,`Une fois le cube plié, que voit-on à l’opposé de ${CSN[r.s[r.i]]} ?`.replace('de le ','du '),14,GO,bold)+r.o.map((k,j)=>{const x=26+j*62;return tile('q-'+k,x,298,58,54,0,at(x+29,325,SY[r.s[k]](INK),1.600))}).join('')+dots(d.r.length,q.i,374);
  },
  tap(c,d,q){const r=d.r[q.i];if(+c===r.a)return next(q,d.r.length,'patron','Bien vu. Un autre patron.');q.i=0;bad('Non : ces deux faces se touchent, ou ne sont pas en face. On reprend.');return false},
  hint(d,q){const r=d.r[q.i],no=r.o.find(k=>k!==r.a&&r.n.some(()=>Math.abs(r.n[k][0]-r.n[r.i][0])+Math.abs(r.n[k][1]-r.n[r.i][1])===1));return['Dans une bande de trois faces qui se suivent, la première et la troisième sont opposées. Deux faces collées ne le sont jamais.',no===undefined?'Pliez dans votre tête, en gardant la face jaune au sol.':`Ce n’est pas ${CSN[r.s[no]]} : elle touche la face jaune.`,`C’est ${CSN[r.s[r.a]]}.`]}
};

/* ---------- pesées : trouver la fausse pièce, plus lourde, en peu de pesées. Le tirage s'adapte : deviner ne suffit jamais ; e.nm, e.tok(i) ---------- */
PZ.pesees={
  gen:L=>({n:[6,9,12,15][L],w:[2,2,3,3][L],k:ri(1000)}),
  init:d=>({c:seqTo(d.n),p:seqTo(d.n).map(()=>0),k:0,t:0,a:0}),
  draw(S,d,q,e){
    const tok=e.tok||(()=>C(0,0,15,U('laiton'),'stroke="#7a4f12" stroke-width="2"')+C(0,0,10,'none','stroke="#7a4f12" stroke-width="1"')),nm=e.nm||'pièce',per=d.n>9?d.n>12?8:6:d.n>6?5:6,g=316/per,f=X.fx(),an=q.t*9;
    const pan=s=>{const l=seqTo(d.n).filter(i=>q.p[i]===s);return l.map((i,j)=>at((s<0?86:274)+((j%4)-(Math.min(4,l.length)-1)/2)*20,(s<0?178-q.t*-14:178+q.t*-14)-(j>>2)*16-(s<0?q.t*28:-q.t*28)*0,tok(i)+T(0,4,i+1,10,'#3a2208',bold),.62)).join('')};
    return `<g ${A('pese','esc-in')}>`+R(176,96,8,124,U('laiton'))+R(146,216,68,9,U('laiton'),3)+`<g transform="rotate(${an} 180 102)">${R(80,99,200,7,U('laiton'),3)}</g>`+[-1,1].map(s=>{const x=180+s*94,y=102+s*Math.sin(an*Math.PI/180)*94;return W(`M${x} ${y}L${x-34} ${188+s*q.t*14}M${x} ${y}L${x+34} ${188+s*q.t*14}`,'#d9a441',1.500)+P(`M${x-40} ${188+s*q.t*14}H${x+40}Q${x+30} ${204+s*q.t*14} ${x} ${204+s*q.t*14}T${x-40} ${188+s*q.t*14}Z`,U('laiton'))+seqTo(d.n).filter(i=>q.p[i]===s).map((i,j,l)=>at(x+((j%4)-(Math.min(4,l.length)-1)/2)*19,178+s*q.t*14-(j>>2)*17,tok(i)+T(0,4,i+1,12,'#3a2208',bold),.6)).join('')}).join('')+'</g>'
      +T(180,84,`Pesées : ${q.k} sur ${d.w}`,13,INK,bold)+seqTo(d.n).map(i=>{const r=i/per|0,m=Math.min(per,d.n-r*per),x=180+(i%per-(m-1)/2)*g,y=240+r*42,out=S.p.L<2&&!q.c.includes(i);return tile('q-'+i,x-g/2+2,y,g-4,39,q.p[i],`<g opacity="${out?.25:q.p[i]?.5:1}">${at(x,y+19.500,tok(i)+T(0,4.500,i+1,12.500,'#3a2208',bold),1)}</g>`+(q.p[i]?T(x+g/2-10,y+12,q.p[i]<0?'G':'D',11,GO,bold):''))}).join('')
      +B('q-w',24,348,96,40,'Peser',1)+B('q-a',126,348,112,40,q.a?'Laquelle ?':'Désigner',q.a)+B('q-r',244,348,92,40,'Refaire');
  },
  tap(c,d,q,e){
    const nm=e.nm||'pièce',f=e.m?'':'e';
    if(c==='r'){Object.assign(q,PZ.pesees.init(d));snd('tap');return false}
    if(c==='a'){q.a=1-q.a;snd('tap');if(q.a)say(`Touchez la ${nm} la plus lourde.`);return false}
    if(c==='w'){
      const l=seqTo(d.n).filter(i=>q.p[i]<0),r=seqTo(d.n).filter(i=>q.p[i]>0);if(!l.length||l.length!==r.length){say('Mettez le même nombre de chaque côté.');snd('faux');return false}if(q.k>=d.w){say('Plus de pesée : désignez-en une, ou recommencez.');snd('faux');return false}
      const g=[l,r,seqTo(d.n).filter(i=>!q.p[i])].map(a=>a.filter(i=>q.c.includes(i))),m=Math.max(...g.map(a=>a.length)),j=g.findIndex((a,i)=>a.length===m&&i===2)>=0?2:g.findIndex(a=>a.length===m);q.c=g[j];q.t=j===0?-1:j===1?1:0;q.k++;setFx('pese',300);snd('bois');say(j===2?'Équilibre parfait.':`Le plateau de ${j?'droite':'gauche'} descend.`);return false;
    }
    const i=+c;if(q.a){if(q.c.length===1&&q.c[0]===i)return true;const n=q.c.length;Object.assign(q,PZ.pesees.init(d));bad(n>1?'Perdu : il restait plusieurs possibilités. On ne devine pas, on pèse !':'Ce n’est pas elle. On recommence.');return false}
    q.p[i]=q.p[i]===0?-1:q.p[i]<0?1:0;q.t=0;snd('tap');return false;
  },
  hint(d,q){const n=q.c.length,t=Math.ceil(n/3),c=q.c.map(i=>i+1);return['Partagez en trois groupes : deux sur la balance, un à côté. Quel que soit le résultat, il ne reste qu’un groupe suspect.',n===1?`Il n’en reste qu’une possible : la numéro ${c[0]}.`:3**(d.w-q.k)<n?'Il ne reste plus assez de pesées : touchez « Refaire ».':`Suspectes : ${list(c)}. Pesez ${t} contre ${t}.`,n===1?`Touchez « Désigner », puis la numéro ${c[0]}.`:3**(d.w-q.k)<n?'Touchez « Refaire », puis partagez en trois groupes.':`À gauche : ${c.slice(0,t).join(', ')}. À droite : ${c.slice(t,2*t).join(', ')}.`]}
};

/* ---------- compte : atteindre un nombre avec ceux qu'on a ; + − × ---------- */
const OPS=[['+',(a,b)=>a+b],['−',(a,b)=>a-b],['×',(a,b)=>a*b]];
const reach=(l,t)=>{if(l.includes(t))return[];if(l.length<2)return null;for(let i=0;i<l.length;i++)for(let j=0;j<l.length;j++){if(i===j)continue;for(let o=0;o<3;o++){if(o!==1&&i>j)continue;const v=OPS[o][1](l[i],l[j]);if(v<=0||v>999)continue;const r=reach([...l.filter((_,k)=>k!==i&&k!==j),v],t);if(r)return[[l[i],o,l[j],v],...r]}}return null};
PZ.compte={
  gen(L){const k=[3,4,4,5][L];for(;;){const n=seqTo(k).map(()=>1+ri(L<1?9:10));if(L>1)n[0]=pick([10,25,15,20]);let l=n.slice();while(l.length>1){l=mix(l);const v=OPS[ri(3)][1](Math.max(l[0],l[1]),Math.min(l[0],l[1]));if(v<=0)break;l=[v,...l.slice(2)]}if(l.length>1)continue;const t=l[0];if(t<[10,20,40,80][L]||t>[40,99,250,500][L]||n.includes(t))continue;const w=reach(n,t);if(!w||w.length<k-1)continue;return{n,t}}},
  init:d=>({l:d.n.slice(),a:-1,o:-1}),
  draw(S,d,q){
    const n=q.l.length,g=Math.min(72,316/n);
    return R(120,76,120,56,'#0c1a14',10,'stroke="#4fb36a" stroke-width="2.500"')+T(180,116,d.t,34,'#7dff9a',bold)+T(180,152,'Le nombre à atteindre',12,INK)+q.l.map((v,i)=>{const x=180+(i-(n-1)/2)*g;return tile('q-n'+i,x-g/2+3,170,g-6,58,q.a===i,`<g ${A('n-'+i,'esc-pop2')}>${T(x,207,v,v>99?19:24,'#fff',bold)}</g>`)}).join('')
      +OPS.map(([t],i)=>B('q-o'+i,72+i*76,246,64,50,t,q.o===i)).join('')+txt(322,'Un nombre, un signe, un autre nombre : le résultat les remplace.',12)+B('q-r',110,340,140,42,'Recommencer');
  },
  tap(c,d,q){
    if(c==='r'){Object.assign(q,PZ.compte.init(d));snd('bois');return false}
    if(c[0]==='o'){if(q.a<0){say('Choisissez d’abord un nombre.');return false}q.o=+c[1];snd('cran');return false}
    const i=+c[1];if(q.a<0||q.o<0){q.a=q.a===i?-1:i;snd('tap');return false}if(i===q.a){q.a=q.o=-1;return false}
    const v=OPS[q.o][1](q.l[q.a],q.l[i]);if(v<=0){say('Le résultat doit rester plus grand que zéro.');snd('faux');return false}const tx=`${q.l[q.a]} ${OPS[q.o][0]} ${q.l[i]} = ${v}.`;q.l=q.l.filter((_,k)=>k!==q.a&&k!==i);q.l.push(v);q.a=q.o=-1;setFx('n-'+(q.l.length-1),250);snd('clef');say(tx);if(v===d.t)return true;if(q.l.length<2)say(tx+' Ce n’est pas le bon : recommencez.');return false;
  },
  hint(d,q){const w0=reach(q.l,d.t),w=w0||reach(d.n,d.t),f=([a,o,b,v])=>`${a} ${OPS[o][0]} ${b} = ${v}`;return['Partez du nombre à atteindre : de quel produit est-il proche ? Ajustez ensuite avec ce qui reste.',w0?`Commencez par ${f(w[0])}.`:'D’ici, ce n’est plus possible : touchez « Recommencer ».',`${w0?'':'Depuis le début : '}${w.map(f).join(' ; ')}.`]}
};

/* ---------- carré magique : échanger des nombres pour que lignes, colonnes et diagonales aient la même somme ---------- */
const LIN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],MAG=[2,7,6,9,5,1,4,3,8],magic=(l,t)=>LIN.every(a=>a.reduce((s,i)=>s+l[i],0)===t);
PZ.carre={
  gen(L){const a=L<1?0:ri(6),b=L<2?1:1+ri(3);let m=MAG.map(v=>a+b*v);const rot=l=>[6,3,0,7,4,1,8,5,2].map(i=>l[i]),flip=l=>[2,1,0,5,4,3,8,7,6].map(i=>l[i]);for(let i=ri(4);i>0;i--)m=rot(m);if(ri(2))m=flip(m);const f=mix(seqTo(9)).slice(0,[4,3,2,2][L]),r=seqTo(9).filter(i=>!f.includes(i));for(;;){const s=m.slice(),v=mix(r.map(i=>m[i]));r.forEach((i,k)=>{s[i]=v[k]});if(!magic(s,m[0]+m[1]+m[2])&&r.filter(i=>s[i]===m[i]).length<2)return{m,f,s,t:m[0]+m[1]+m[2]}}},
  init:d=>({l:d.s.slice(),k:-1}),
  draw(S,d,q){
    const z=58,x0=70,y0=112,c=S.p.L<2,sm=a=>a.reduce((s,i)=>s+q.l[i],0),lab=(x,y,v)=>T(x,y,v,14,v===d.t?'#7dff9a':'#ff9a8a',bold);
    return txt(92,`Chaque ligne, chaque colonne, chaque diagonale : ${d.t}`,14.500,GO,bold)+q.l.map((v,i)=>{const x=x0+i%3*z,y=y0+(i/3|0)*z,fx=d.f.includes(i);return H('q-'+i,x,y,z,z,R(x+2,y+2,z-4,z-4,fx?'#5a4a2c':q.k===i?GO:'#f8efd8',7,'stroke="#0006" stroke-width="2"')+`<g ${A('v-'+i,'esc-in')}>${T(x+z/2,y+z/2+9,v,25,fx?'#ffe9b0':'#2a1a10',bold)}</g>`,7)}).join('')
      +(c?[0,1,2].map(r=>lab(x0+3*z+24,y0+r*z+z/2+5,sm(LIN[r]))+lab(x0+r*z+z/2,y0+3*z+20,sm(LIN[3+r]))).join('')+lab(x0+3*z+24,y0+3*z+20,sm(LIN[6]))+lab(x0-22,y0+3*z+20,sm(LIN[7])):'')+txt(326,'Touchez deux nombres clairs pour les échanger. Les foncés sont fixes.',12)+(c?B('q-r',110,342,140,42,'Remettre'):B('q-r',60,342,110,42,'Remettre')+B('q-ok',184,342,116,42,'Vérifier',1));
  },
  tap(c,d,q){
    if(c==='r'){q.l=d.s.slice();q.k=-1;snd('bois');return false}if(c==='ok'){if(magic(q.l,d.t))return true;const n=LIN.filter(a=>a.reduce((s,i)=>s+q.l[i],0)===d.t).length;bad(`${n} alignement${s_(n)} sur 8 ${n>1?'sont justes':'est juste'}.`);return false}
    const i=+c;if(d.f.includes(i)){say('Ce nombre est gravé : il ne bouge pas.');return false}if(q.k<0){q.k=i;snd('tap');return false}if(q.k!==i){[q.l[i],q.l[q.k]]=[q.l[q.k],q.l[i]];setFx('v-'+i,220);snd('bois')}q.k=-1;return magic(q.l,d.t);
  },
  hint:(d,q)=>[`Le nombre du centre vaut toujours le tiers de la somme : ici, ${d.m[4]}. Deux nombres face à face, de part et d’autre du centre, font ensemble ${2*d.m[4]}.`,`Ligne du haut : ${d.m.slice(0,3).join(', ')}.`,`Le carré : ${[0,3,6].map(r=>d.m.slice(r,r+3).join(' ')).join(' ; ')}.`]
};

/* ---------- dominos : une chaîne complète, du premier nombre au dernier ---------- */
const DP=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
const half=(v,x,y,z)=>DP[v].map(([a,b])=>C((x+a*z*.27).toFixed(1),(y+b*z*.27).toFixed(1),(z*.09).toFixed(1),'#1c1c22')).join('');
const dom=(a,b,z,o=1)=>`<g opacity="${o}">${R(-z,-z/2,2*z,z,'#fbf6ea',z*.16,'stroke="#0007" stroke-width="1.500"')}${W(`M0 ${-z*.38}V${z*.38}`,'#8a8272',1.300)}${half(a,-z/2,0,z)}${half(b,z/2,0,z)}</g>`;
const chain=(d,l,v)=>{const r=seqTo(d.t.length).filter(i=>!l.includes(i));if(!r.length)return v===d.b?[]:null;for(const i of r){const[a,b]=d.t[i];for(const w of a===v?b===v?[b]:[b]:b===v?[a]:[]){const c=chain(d,[...l,i],w);if(c)return[i,...c]}}return null};
const endOf=(d,l)=>l.reduce((v,i)=>d.t[i][0]===v?d.t[i][1]:d.t[i][0],d.a);
PZ.domino={
  gen(L){const n=[4,5,7,8][L];for(;;){const v=[ri(7)];while(v.length<=n)v.push(ri(7));const t=seqTo(n).map(i=>[v[i],v[i+1]]);if(new Set(t.map(x=>x.slice().sort().join())).size<n||t.some(([a,b])=>a===b))continue;const d={a:v[0],b:v[n],t:mix(t).map(x=>ri(2)?[x[1],x[0]]:x)};/* il faut au moins une impasse possible */if(L){let trap=false;const go=(l,x)=>{const o=seqTo(n).filter(i=>!l.includes(i)&&d.t[i].includes(x));if(!o.length&&l.length<n)trap=true;for(const i of o)if(!trap)go([...l,i],d.t[i][0]===x?d.t[i][1]:d.t[i][0])};go([],d.a);if(!trap)continue}return d}},
  init:()=>({l:[]}),
  draw(S,d,q){
    const n=d.t.length,per=4,z=30;let v=d.a;const pos=i=>{const r=i/per|0,c=i%per;return[62+(r&1?per-1-c:c)*78.500,120+r*46,r&1]};
    let s=R(16,76,328,n>4?128:88,'#1f5a44',10,'stroke="#7a4a1c" stroke-width="4"')+T(180,94,`Commencez par ${d.a}, finissez par ${d.b}`,13,GO,bold);
    s+=seqTo(n).map(i=>{const[x,y]=pos(i);return at(x,y+6,R(-34,-17,68,34,'none',5,'stroke="#ffffff44" stroke-dasharray="4 4"'))}).join('');
    q.l.forEach((i,j)=>{const[a,b]=d.t[i],w=a===v?b:a,[x,y,rv]=pos(j);s+=`<g ${j===q.l.length-1?A('pose','esc-pop2'):''}>${at(x,y+6,rv?dom(w,v,32):dom(v,w,32))}</g>`;v=w});
    s+=d.t.map(([a,b],i)=>{const r=i/4|0,m=Math.min(4,n-r*4),x=180+(i%4-(m-1)/2)*79,y=236+r*48,on=q.l.includes(i);return H('q-'+i,x-37,y-21,74,42,at(x,y,dom(a,b,z,on?.2:1)))}).join('');
    return s+B('q-u',60,348,116,40,'Reprendre un')+B('q-r',186,348,114,40,'Tout refaire');
  },
  tap(c,d,q){
    if(c==='u'){q.l.pop();snd('bois');return false}if(c==='r'){q.l=[];snd('bois');return false}const i=+c;if(q.l.includes(i))return false;const v=endOf(d,q.l);if(!d.t[i].includes(v)){say(`Il faut un domino avec un ${v||'blanc'}.`);snd('faux');return false}
    q.l.push(i);setFx('pose',250);snd('bois');if(q.l.length===d.t.length){if(endOf(d,q.l)===d.b)return true;bad(`La chaîne finit par ${endOf(d,q.l)}, et non par ${d.b}.`);q.l=[];return false}const w=endOf(d,q.l);if(!seqTo(d.t.length).some(j=>!q.l.includes(j)&&d.t[j].includes(w)))say('Impasse : reprenez un ou plusieurs dominos.');return false;
  },
  hint(d,q){const w0=chain(d,q.l,endOf(d,q.l)),w=w0||chain(d,[],d.a),nm=i=>d.t[i].join('-');return['Comptez combien de fois chaque nombre apparaît : un nombre rare ne laisse pas le choix.',w0?`Posez maintenant le ${nm(w[0])}.`:'Cette chaîne mène à une impasse : reprenez depuis le début.',`${w0?'':'Depuis le début : '}${w.map(nm).join(', ')}.`]}
};

/* ---------- signes : placer +, − ou × entre des nombres ; on calcule de gauche à droite ---------- */
const evalS=(n,o)=>o.reduce((v,k,i)=>OPS[k][1](v,n[i+1]),n[0]),sols=d=>seqTo(3**(d.n.length-1)).map(k=>seqTo(d.n.length-1).map(i=>Math.floor(k/3**i)%3)).filter(o=>evalS(d.n,o)===d.t);
PZ.signes={
  gen(L){const k=[3,4,5,5][L],r=[1,2,2,2][L];return{r:seqTo(r).map(()=>{for(;;){const n=seqTo(k).map(()=>2+ri(8)),o=seqTo(k-1).map(()=>ri(3)),d={n,t:evalS(n,o)};if(d.t<1||d.t>200||new Set(o).size<Math.min(2,k-1))continue;const m=sols(d).length;if(m<=[2,2,2,1][L])return d}})}},
  init:d=>({i:0,o:d.r[0].n.slice(1).map(()=>0)}),
  draw(S,d,q){
    const r=d.r[q.i],n=r.n.length,g=316/(2*n-1),z=Math.min(30,g*.8),live=S.p.L<2;
    return `<g ${A('ligne','esc-in')}>`+r.n.map((v,i)=>T((22+g*(2*i+.5)).toFixed(1),186,v,z,'#fff',bold)).join('')+'</g>'+q.o.map((k,i)=>{const x=22+g*(2*i+1.500);return H('q-'+i,+(x-Math.max(g,38)/2).toFixed(1),144,Math.max(g,38),64,R((x-17).toFixed(1),156,34,40,'#ffd36b2a',8,'stroke="#ffd36b" stroke-width="2"')+`<g ${A('o-'+i,'esc-chiffre')}>${T(x.toFixed(1),185,OPS[k][0],24,GO,bold)}</g>`)}).join('')
      +T(180,116,`= ${r.t}`,34,'#7dff9a',bold)+T(180,84,'Le résultat à trouver',12,INK)+(live?T(180,246,`Pour l’instant : ${evalS(r.n,q.o)}`,16,INK,bold):'')+txt(276,'On calcule toujours de gauche à droite, sans priorité.',12.500)+txt(296,'Touchez un signe pour le changer.',12.500)+B('q-ok',110,320,140,42,'Vérifier',1)+dots(d.r.length,q.i,380);
  },
  tap(c,d,q){const r=d.r[q.i];if(c==='ok'){if(evalS(r.n,q.o)===r.t){if(next(q,d.r.length,'ligne','Juste ! Un autre calcul.'))return true;q.o=d.r[q.i].n.slice(1).map(()=>0);return false}bad(`Ce calcul donne ${evalS(r.n,q.o)}.`);return false}const i=+c;q.o[i]=(q.o[i]+1)%3;setFx('o-'+i,200);snd('cran');return false},
  hint(d,q){const r=d.r[q.i],o=sols(r)[0];return['Le signe × fait grandir vite : placez-le d’abord, là où il approche du résultat.',`Le premier signe est ${OPS[o[0]][0]}.`,`Le calcul : ${r.n.map((v,i)=>v+(i<o.length?' '+OPS[o[i]][0]:'')).join(' ')} = ${r.t}.`]}
};

/* ---------- glisse : on glisse jusqu'au prochain obstacle ; il faut s'arrêter pile sur l'arrivée ; e.me(), e.roc(), e.sol, e.but() ---------- */
const slide=(d,p,k)=>{let x=p%d.n,y=p/d.n|0;for(;;){const a=x+DV[k][0],b=y+DV[k][1];if(a<0||b<0||a>=d.n||b>=d.n||d.o.includes(b*d.n+a))return y*d.n+x;x=a;y=b}};
const slid=(d,p)=>bfs(p,u=>[0,1,2,3].map(k=>[k,slide(d,u,k)]).filter(x=>x[1]!==u),u=>u===d.e);
PZ.glisse={
  gen(L){const n=[6,7,8,8][L];for(;;){const c=mix(seqTo(n*n)),d={n,s:c[0],e:c[1],o:c.slice(2,2+[6,8,11,12][L])},w=slid(d,d.s);if(w&&w.length>=[3,5,7,8][L]&&w.length<=[5,7,10,16][L])return d}},
  init:d=>({p:d.s,n:0}),
  draw(S,d,q,e){
    const z=Math.floor(228/d.n),x0=180-d.n*z/2,y0=74,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],f=X.fx(),o=f&&f.k==='moi'?m(f.from):m(q.p),a=m(q.p),[ex,ey]=m(d.e);
    return R(x0-5,y0-5,d.n*z+10,d.n*z+10,e.sol||'#bfe4f4',6,'stroke="#5a8aa4" stroke-width="3"')+W(seqTo(d.n-1).map(i=>`M${x0+(i+1)*z} ${y0}v${d.n*z}M${x0} ${y0+(i+1)*z}h${d.n*z}`).join(''),'#0002',1)+at(ex,ey,C(0,0,z*.42,'none','stroke="#e0483c" stroke-width="3"')+(e.but?at(0,0,e.but(),z/40):C(0,0,z*.18,'#e0483c')))
      +d.o.map(c=>{const[x,y]=m(c);return at(x,y,e.roc?e.roc():P('M-15 12L-10 -8L2 -15L13 -6L15 12Z','#6a7a88','stroke="#2a3640" stroke-width="2"'),z/36)}).join('')+`<g ${A('moi','esc-glis',`transform:translate(${a[0]}px,${a[1]}px);--f:translate(${o[0]}px,${o[1]}px)`)}>${at(0,0,e.me?e.me():C(0,0,13,'#e8813c','stroke="#3a1808" stroke-width="2"'),z/34)}</g>`
      +[[3,'←'],[0,'↑'],[2,'↓'],[1,'→']].map(([k,l],i)=>B('q-'+k,22+i*60,316,54,46,l)).join('')+B('q-r',264,316,74,46,'Refaire')+T(180,382,`${q.n} glissade${s_(q.n)}`,12.500,INK);
  },
  tap(c,d,q){if(c==='r'){q.p=d.s;q.n=0;snd('bois');return false}const x=slide(d,q.p,+c);if(x===q.p){say('Bloqué de ce côté.');snd('faux');return false}setFx('moi',300,q.p);q.p=x;q.n++;snd('vapeur');if(x===d.e)return true;return false},
  hint(d,q){const w0=slid(d,q.p),w=w0||slid(d,d.s),N=['en haut','à droite','en bas','à gauche'];return['Partez de l’arrivée : contre quel obstacle peut-on s’y arrêter, et d’où faut-il venir ?',w0?`Prochaine glissade : ${N[w[0]]}.`:'D’ici, l’arrivée n’est plus accessible : touchez « Refaire ».',`${w0?'':'Depuis le départ : '}${w.map(k=>N[k]).join(', ')}.`]}
};
})();
