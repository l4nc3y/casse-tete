/* Évasion : troisième partie de la bibliothèque d'énigmes (format décrit dans evasion-enigmes.js, à charger après les deux premières).
   glaces (le vrai parmi les reflets), lasers (traverser entre deux passages), melange (mélanges sur une roue de couleurs),
   montage (images d'une scène à remettre dans l'ordre), ecluses (bassins et vannes). */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.master)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,setFx,snd,say,bad,ri,pick}=X,mix=a=>X.mix(a);
const seqTo=n=>Array.from({length:n},(_,i)=>i),bold='font-weight="600"',INK='#f3dfb4';

/* ---------- glaces : à chaque salle, trouver la figure identique à l'affiche ; parfois l'affiche est elle-même un reflet.
   e.fig(v) dessin (60 × 110, centré), v = quatre côtés (1 droite, −1 gauche) ; e.nm nom des quatre détails ---------- */
const sides=b=>[0,1,2,3].map(i=>b>>i&1?1:-1),cnt=b=>sides(b).filter(x=>x>0).length;
PZ.glaces={
  gen(L){
    const n=[3,4,4,5][L],k=[3,3,4,4][L];
    return{s:seqTo(n).map(i=>{
      const m=ri(16),o=[m,15^m];while(o.length<k){const x=L?m^(1<<ri(4)):ri(16);if(!o.includes(x)&&(L||cnt(x^m)>1))o.push(x)}
      const l=mix(o);return{o:l,a:l.indexOf(m),f:L<2?0:L<3?1:ri(2)};
    })};
  },
  init:()=>({i:0}),
  draw(S,d,q,e){
    const s=d.s[Math.min(q.i,d.s.length-1)],m=s.o[s.a],n=s.o.length,g=316/n;
    return R(122,68,116,116,s.f?'#cfe4ee':'#f4e6c4',6,`stroke="${s.f?'#6f98ad':'#8a5a2c'}" stroke-width="4"`)+at(180,122,e.fig(sides(s.f?15^m:m)),.9)+T(180,200,s.f?'L’affiche, vue dans un miroir : tout y est inversé':'L’affiche',s.f?12:13,s.f?'#bfe4f4':INK)
      +`<g ${A('faux','esc-shake')}>`+s.o.map((v,i)=>{const x=22+g*(i+.5),w=g-8;return H('q-'+i,(x-w/2).toFixed(1),212,w.toFixed(1),134,P(`M${(x-w/2).toFixed(1)} 346V232Q${x.toFixed(1)} 200 ${(x+w/2).toFixed(1)} 232V346Z`,'#26364a','stroke="#d9a441" stroke-width="3"')+`<g ${A('glace','esc-in')}>${at(x.toFixed(1),288,e.fig(sides(v)),n>3?.92:1)}</g>`+W(`M${(x-w/2+8).toFixed(1)} 262L${(x-w/2+22).toFixed(1)} 238`,'#fff',2,'opacity=".5"'))}).join('')+'</g>'
      +d.s.map((_,i)=>C(180+(i-(d.s.length-1)/2)*24,368,7,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('');
  },
  tap(c,d,q,e){
    const s=d.s[q.i];if(+c===s.a){q.i++;setFx('glace',400);snd('porte');if(q.i>=d.s.length){q.i=d.s.length-1;return true}say(`C’était bien ${e.w||'le vrai passage'}. Au suivant.`);return false}
    q.i=0;bad(e.no||'Vous vous cognez au miroir ! Retour au début.');return false;
  },
  hint(d,q,e){const s=d.s[q.i],m=sides(s.o[s.a]);return[s.f?'L’affiche est un reflet : ce qui y est à gauche se trouve en réalité à droite. Vérifiez les détails un par un.':'Comparez les détails un par un avec l’affiche, en commençant par le plus gros.',`À chercher : ${e.nm.map((t,i)=>`${t} à ${m[i]>0?'droite':'gauche'}`).join(', ')}.`,`Touchez la figure numéro ${s.a+1} en partant de la gauche.`]}
};

/* ---------- lasers : avancer case par case ; les rayons s'allument et s'éteignent à chaque pas. e.me(), e.out() dessins, e.box() obstacle ---------- */
const on=(l,t)=>(t+l.f)%l.p<l.w,lit=(d,c,t)=>d.l.some(l=>on(l,t)&&(l.h?c/d.n|0:c%d.n)===l.i),CY=6,MV=['haut','droite','bas','gauche','attendre'];
const stepTo=(d,p,k)=>{const n=d.n,x=p%n,y=p/n|0;if(k===4)return p;if(!(k===0?y>0:k===1?x<n-1:k===2?y<n-1:x>0))return -1;const c=p+[-n,1,n,-1][k];return d.b.includes(c)?-1:c};
const cross=(d,p,t)=>{const l=[{p,t:t%CY,w:[]}],seen=new Set([p*CY+t%CY]);for(const u of l){if(u.p===d.e)return u.w;for(let k=0;k<5;k++){const c=stepTo(d,u.p,k),v=(u.t+1)%CY;if(c<0||lit(d,c,v)||seen.has(c*CY+v))continue;seen.add(c*CY+v);l.push({p:c,t:v,w:[...u.w,k]})}}return null};
PZ.lasers={
  gen(L){
    const n=[5,5,6,6][L],nl=[2,3,4,5][L],nb=[2,3,4,5][L];
    for(let j=0;;j++){
      const s=(n-1)*n+ri(n),e=ri(n),all=mix([...seqTo(n-2).map(i=>[1,i+1]),...seqTo(n).map(i=>[0,i])]).slice(0,nl);if(all.filter(x=>x[0]).length<Math.min(2,nl-1))continue;
      const l=all.map(([h,i])=>{const p=2+ri(2);return{h,i,p,f:ri(p),w:p===3?1+ri(2):1}}),b=mix(seqTo(n*n)).filter(c=>c!==s&&c!==e).slice(0,nb),d={n,s,e,l,b},r=cross(d,s,0);
      if(!r||lit(d,s,0))continue;const far=n-1+Math.abs(s%n-e%n),k=Math.max(0,1+L-(j/250|0));if(r.length>=far+k)return d;
    }
  },
  init:d=>({p:d.s,t:0}),
  draw(S,d,q,e){
    const n=d.n,z=240/n,x0=60,y0=72,m=c=>[x0+(c%n+.5)*z,y0+((c/n|0)+.5)*z],f=X.fx(),k=z/44;
    const line=l=>l.h?`M${x0-6} ${y0+(l.i+.5)*z}H${x0+246}`:`M${x0+(l.i+.5)*z} ${y0-4}V${y0+244}`;
    let s=R(x0-6,y0-4,252,248,'#1a1c26',6,'stroke="#8fa0ad" stroke-width="2"')+seqTo(n*n).map(c=>R(x0+c%n*z+1,y0+(c/n|0)*z+1,z-2,z-2,(c%n+(c/n|0))&1?'#3a3f52':'#444a60',3)).join('');
    s+=at(...m(d.e),e.out(),k)+d.b.map(c=>at(...m(c),e.box?e.box():R(-15,-15,30,30,'#6a7080',4)+R(-10,-10,20,20,'#8a92a4',2),k)).join('');
    s+=d.l.map(l=>{const a=on(l,q.t),b=on(l,q.t+1),g=l.h?C(x0-6,y0+(l.i+.5)*z,5,a?'#ff4a4a':'#5a6070'):C(x0+(l.i+.5)*z,y0-4,5,a?'#ff4a4a':'#5a6070');return (a?W(line(l),'#ff3a3a',8,'opacity=".3"')+W(line(l),'#ff5a5a',3):'')+(b?W(line(l),'#ffd36b',1.800,'stroke-dasharray="3 6"'):'')+g}).join('');
    const p=m(q.p),o=m(f&&f.k==='pas'&&f.from?f.from[0]:q.p);
    s+=`<g ${A('faux','esc-shake')}><g ${A('pas','esc-glis',`transform:translate(${p[0]}px,${p[1]}px);--f:translate(${o[0]}px,${o[1]}px)`)}>${at(0,0,e.me(),k)}</g></g>`;
    return s+T(180,331,'trait rouge : allumé  ·  pointillé jaune : allumé au prochain pas',10.500,INK)+[['3','←',56],['0','↑',56],['2','↓',56],['1','→',56],['4','Pause',70]].map(([i,t,w],j)=>B('q-'+i,20+j*62,340,w,48,t)).join('');
  },
  tap(c,d,q,e){
    const k=+c,p=stepTo(d,q.p,k),o=q.p;if(p<0){say('Le passage est bloqué de ce côté.');snd('faux');return false}
    q.t=(q.t+1)%CY;if(lit(d,p,q.t)){q.p=d.s;q.t=0;bad(e.no||'Un rayon vous touche ! Vous revenez au départ.');return false}
    q.p=p;setFx('pas',350,[o]);snd('cran');if(p===d.e)return true;say(k===4?'Vous attendez un instant.':'Vous avancez sans bruit.');return false;
  },
  hint(d,q){const l=cross(d,q.p,q.t);return['À chaque pas, ou à chaque pause, tous les rayons changent. Ne vous arrêtez jamais sur une ligne en pointillé.',...(l&&l.length?[`Prochain pas : ${MV[l[0]]}.`,`Tout le trajet : ${l.map(k=>MV[k]).join(', ')}.`]:['D’ici, il n’y a plus de passage : laissez-vous toucher par un rayon pour revenir au départ.'])]}
};

/* ---------- mélanges : roue de six couleurs. Deux couleurs séparées par une seule donnent celle du milieu, deux opposées s'annulent ;
   il doit rester une fiole, de la couleur voulue ---------- */
const COL=[['#e0483c','rouge','feu'],['#ff9a3c','orange','etoile'],['#f4d03c','jaune','soleil'],['#4ab86a','vert','plante'],['#4a86e0','bleu','lune'],['#a060d8','violet','oeil']];
const blend=(a,b)=>{const k=(b-a+6)%6;return k===2?(a+1)%6:k===4?(a+5)%6:k===3?-1:-2};
const brew=(v,g)=>{const dead=new Set(),go=l=>{if(l.length===1)return l[0]===g?[]:null;if(!l.length)return null;const k=l.join('');if(dead.has(k))return null;
  for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){if((i&&l[i]===l[i-1])||(j>i+1&&l[j]===l[j-1]))continue;const m=blend(l[i],l[j]);if(m===-2)continue;const r=l.filter((_,x)=>x!==i&&x!==j);if(m>=0)r.push(m);r.sort();const w=go(r);if(w)return[[l[i],l[j]],...w]}
  dead.add(k);return null};return go(v.slice().sort())};
const vial=(c,s=1)=>at(0,0,P('M-5 -22H5V-9Q15 -3 15 7Q15 20 0 20T-15 7Q-15 -3 -5 -9Z',COL[c][0],'stroke="#f3dfb4" stroke-width="2"')+R(-7,-27,14,6,'#8a5a34',2)+at(0,6,SY[COL[c][2]]('#fff'),.95)+W('M-9 2Q-8 -3 -4 -5','#fff',1.800,'opacity=".7"'),s);
PZ.melange={
  gen(L){
    for(;;){
      const g=ri(6),v=[g];let pair=0;
      for(let i=0;i<[3,4,5,6][L];i++){if(L&&!pair&&v.length<7&&!ri(4)){const x=ri(6);v.push(x,(x+3)%6);pair=1}else{const j=ri(v.length),c=v[j];v.splice(j,1,(c+5)%6,(c+1)%6)}}
      if(v.length<=8&&new Set(v).size>2)return{g,v:mix(v)};
    }
  },
  init:d=>({v:d.v.slice(),k:-1}),
  draw(S,d,q){
    const w=COL.map((c,i)=>{const a=(i*60-90)*Math.PI/180;return[180+Math.cos(a)*60,146+Math.sin(a)*60]}),n=q.v.length,r1=Math.min(4,n);
    return C(180,146,60,'none','stroke="#f3dfb4" stroke-opacity=".4" stroke-width="2"')+w.map(([x,y],i)=>C(x.toFixed(1),y.toFixed(1),15,COL[i][0],'stroke="#0007" stroke-width="2"')+at(x.toFixed(1),y.toFixed(1),SY[COL[i][2]]('#fff'),1)).join('')+at(180,146,vial(d.g),1.050)+T(60,130,'À obtenir :',12.500,INK)+T(60,148,COL[d.g][1],15,INK,bold)+T(300,122,'une seule entre',11,INK)+T(300,136,'elles : le milieu',11,INK)+T(300,158,'opposées :',11,INK)+T(300,172,'plus rien',11,INK)
      +q.v.map((c,i)=>{const r=i/4|0,m=r?n-4:r1,x=180+(i%4-(m-1)/2)*76,y=256+r*62,o=q.k===i;return H('q-'+i,x-35,y-30,70,60,R(x-35,y-30,70,60,o?'#ffd36b3a':'#ffffff10',10,`stroke="${o?'#ffd36b':'#f3dfb4'}" stroke-opacity="${o?1:.25}" stroke-width="2"`)+at(x,y+3,`<g ${A('v-'+i,'esc-pop2')}>${vial(c)}</g>`))}).join('')+B('q-r',110,354,140,36,'Reprendre');
  },
  tap(c,d,q){
    if(c==='r'){q.v=d.v.slice();q.k=-1;snd('bois');say('Toutes les fioles sont revenues.');return false}
    const i=+c;if(q.k<0){q.k=i;snd('tap');say(`Fiole ${COL[q.v[i]][1]} en main. Avec laquelle la mélanger ?`);return false}
    const k=q.k;q.k=-1;if(k===i){snd('tap');return false}
    const m=blend(q.v[k],q.v[i]);if(m===-2){say('Aucune réaction : ces couleurs sont identiques ou voisines.');snd('faux');return false}
    const a=Math.min(k,i),b=Math.max(k,i);q.v.splice(b,1);if(m<0)q.v.splice(a,1);else{q.v[a]=m;setFx('v-'+a,300)}snd('eau');
    if(q.v.length===1&&q.v[0]===d.g)return true;
    const dead=!q.v.some((x,y)=>q.v.some((z,t)=>t>y&&blend(x,z)!==-2));say(dead?'Plus aucun mélange possible : touchez « Reprendre ».':m<0?'Les deux couleurs s’annulent.':`Vous obtenez : ${COL[m][1]}.`);return false;
  },
  hint(d,q){
    const l=brew(q.v,d.g),s=l||brew(d.v,d.g),nm=([a,b])=>{const m=blend(a,b);return`${COL[a][1]} et ${COL[b][1]}${m<0?' (rien)':` (${COL[m][1]})`}`};
    return[l?'Partez de la fin : quelles sont les deux couleurs qui donnent celle du centre ?':'Avec ces fioles, ce n’est plus possible : touchez « Reprendre ».',...(s.length?[`${l?'Prochain mélange':'Premier mélange, après « Reprendre »'} : ${nm(s[0])}.`,`Tous les mélanges : ${s.map(nm).join(' ; ')}.`]:[])];
  }
};

/* ---------- montage : images d'une ou deux scènes à remettre dans l'ordre du temps ; e.lab nom d'une bande, e.ok bouton ---------- */
/* une scène : dessin (60 × 46, centré) à l'instant t, de 0 à 1 */
const SCN=[
  ['la bougie se consume',t=>{const h=28*(1-t*.85);return R(-30,-23,60,46,'#2a2440')+R(-30,16,60,7,'#5a3a24')+E(0,16,8+9*t,2.600,'#e8dcc0')+R(-6,16-h,12,h,'#f4ead0',2)+C(0,10-h,9,'#ffb347','opacity=".35"')+P(`M0 ${4-h}Q4 ${11-h} 0 ${15-h}Q-4 ${11-h} 0 ${4-h}Z`,'#ffd36b')}],
  ['la fleur pousse',t=>{const h=5+24*t,b=Math.max(0,(t-.3)/.7);return R(-30,-23,60,46,'#a8dcf0')+R(-30,16,60,7,'#6a4a2c')+W(`M0 17V${16-h}`,'#3f8a3a',3)+(t>.15?P(`M0 12Q-12 10 ${-6-8*t} 2Q-3 3 0 12ZM0 9Q12 8 ${6+8*t} -1Q3 0 0 9Z`,'#4fa84a'):'')+(b?[0,1,2,3,4].map(i=>C((Math.cos(i*1.257-1.571)*6*b).toFixed(1),(16-h+Math.sin(i*1.257-1.571)*6*b).toFixed(1),(4.500*b).toFixed(1),'#e8508a')).join('')+C(0,16-h,(3.500*b).toFixed(1),'#ffd36b'):C(0,16-h,2.500,'#3f8a3a'))}],
  ['le bonhomme de neige fond',t=>{const k=1-.78*t,r=12*k,q=8*k,y=17-r;return R(-30,-23,60,46,'#7fb4e0')+R(-30,16,60,7,'#e8f2fa')+E(0,18,9+18*t,3.500,'#4f8fc8')+C(0,y,r.toFixed(1),'#fff')+C(0,(y-r-q*.6).toFixed(1),q.toFixed(1),'#fff')+R((-q*.8).toFixed(1),(y-r-q*2.1).toFixed(1),(q*1.6).toFixed(1),(q*.8).toFixed(1),'#2a2430')+W(`M0 ${(y-r-q*.6).toFixed(1)}h${(q*.9).toFixed(1)}`,'#ff8a3c',(3*k).toFixed(1))}],
  ['le gâteau disparaît',t=>{const a=(1-t)*359.9*Math.PI/180;return R(-30,-23,60,46,'#e0c4a0')+C(0,0,21,'#fff')+(t<.98?P(`M0 0L0 -17A17 17 0 ${a>Math.PI?1:0} 1 ${(17*Math.sin(a)).toFixed(2)} ${(-17*Math.cos(a)).toFixed(2)}Z`,'#b8583c','stroke="#6a2a18" stroke-width="1.500"')+C((9*Math.sin(a/2)).toFixed(1),(-9*Math.cos(a/2)).toFixed(1),2.600,'#ffe6f0'):C(-6,4,1.600,'#b8583c')+C(5,-3,1.300,'#b8583c')+C(2,7,1.200,'#b8583c'))}],
  ['le mur s’élève',t=>R(-30,-23,60,46,'#b8d8e8')+R(-30,17,60,6,'#7a6a4a')+seqTo(3+Math.round(t*15)).map(i=>{const r=i/3|0;return R(-21+(i%3)*14+(r&1?2:-2),11-r*6.200,13,5.400,'#c8583c',1,'stroke="#7a2c18" stroke-width=".8"')}).join('')]
];
const inOrder=d=>seqTo(d.r).flatMap(r=>{const l=seqTo(d.n).map(i=>r*d.n+i);return r&&d.v?l.reverse():l});
const swaps=(o,g)=>{const w=o.slice(),l=[];g.forEach((x,i)=>{if(w[i]!==x){const j=w.indexOf(x);l.push([i,j]);[w[i],w[j]]=[w[j],w[i]]}});return l};
PZ.montage={
  gen(L){const n=[5,6,4,5][L],r=L<2?1:2,d={n,r,v:L>2?1:0,c:mix(seqTo(SCN.length)).slice(0,r)},g=inOrder(d);do d.s=mix(g.slice());while(swaps(d.s,g).length<Math.min(4,g.length-2));return d},
  init:d=>({o:d.s.slice(),k:-1}),
  draw(S,d,q,e){
    const N=d.n*d.r,per=[5,3,4,5][d.L],rows=N/per,g=316/per,s=Math.min(1.4,(g-8)/60),h=46*s+18,y=r=>rows<2?190:128+r*122;
    let o='';for(let r=0;r<rows;r++){const Y=y(r);o+=R(20,(Y-h/2-3).toFixed(1),320,(h+6).toFixed(1),'#0c0a10',4,'stroke="#8b98a8" stroke-opacity=".5" stroke-width="1.500"')+(d.r>1||!r?T(180,(Y-h/2-11).toFixed(1),d.r>1?`${e.lab||'Bobine'} ${r+1}${r&&d.v?', à l’envers':''} : ${SCN[d.c[r]][0]}`:`Scène : ${SCN[d.c[0]][0]}`,12.500,INK):'')}
    o+=q.o.map((w,i)=>{const Y=y(i/per|0),x=22+g*(i%per+.5),a=q.k===i;return H('q-'+i,(x-g/2+1).toFixed(1),(Y-h/2-1).toFixed(1),(g-2).toFixed(1),(h+2).toFixed(1),(a?R((x-g/2+1).toFixed(1),(Y-h/2-1).toFixed(1),(g-2).toFixed(1),(h+2).toFixed(1),'#ffd36b',4):'')+at(x.toFixed(1),(Y-7).toFixed(1),`<g ${A('swap','esc-pop2')}>${SCN[d.c[w/d.n|0]][1](w%d.n/(d.n-1))}</g>`,s.toFixed(3))+T(x.toFixed(1),(Y+h/2-2).toFixed(1),i+1,11,a?'#2a1a10':INK,bold),4)}).join('');
    return o+B('q-ok',110,340,140,44,e.ok||'Projeter',1);
  },
  tap(c,d,q){
    const g=inOrder(d);
    if(c==='ok'){const n=q.o.filter((x,i)=>x===g[i]).length;if(n===g.length)return true;bad(d.L<3?`La scène saute : ${n} image${n>1?'s':''} sur ${g.length} à la bonne place.`:'La scène saute : le montage n’est pas bon.');return false}
    const i=+c;if(q.k<0){q.k=i;snd('tap');say('Touchez l’image avec laquelle échanger.');return false}
    if(q.k!==i){[q.o[i],q.o[q.k]]=[q.o[q.k],q.o[i]];setFx('swap',300);snd('cran')}q.k=-1;return false;
  },
  hint(d,q,e){const l=swaps(q.o,inOrder(d)),nm=([a,b])=>`${a+1} et ${b+1}`;return[`Cherchez d’abord la première et la dernière image de chaque scène.${d.v?' La seconde bande commence par la fin.':d.r>1?' Séparez les deux scènes avant de les ranger.':''}`,l.length?`Échangez les places ${nm(l[0])}.`:`Tout est en ordre : touchez « ${e.ok||'Projeter'} ».`,...(l.length>1?[`Échanges à faire, l’un après l’autre : ${l.map(nm).join(', puis ')}.`]:[])]}
};

/* ---------- écluses : bassins côte à côte. Première vanne : remplit le premier bassin ; dernière : vide le dernier ;
   les autres mettent deux voisins au même niveau. Niveaux de 0 à 64 ---------- */
const FULL=64,flood=(v,o)=>{const n=v.length,w=v.slice();if(!o)w[0]=FULL;else if(o===n)w[n-1]=0;else w[o-1]=w[o]=(v[o-1]+v[o])/2;return w},met=(d,v)=>d.g.every(([i,x])=>v[i]===x);
/* plus courte suite de vannes de v jusqu'au but */
const drainTo=(d,v,max=9)=>{const l=[{v,w:[]}],seen=new Set([v.join()]);for(const u of l){if(met(d,u.v))return u.w;if(u.w.length>=max||l.length>15000)continue;for(let o=0;o<=v.length;o++){const x=flood(u.v,o),k=x.join();if(!seen.has(k)){seen.add(k);l.push({v:x,w:[...u.w,o]})}}}return null};
const num=v=>String(Math.round(v*10)/10).replace('.',',');
PZ.ecluses={
  gen(L){
    const n=[3,3,4,4][L],ng=[1,1,2,2][L];
    for(let j=0;;j++){
      const k=Math.max(2,[3,4,4,5][L]-(j/40|0)),s=seqTo(n).map(()=>pick([0,16,32,48,64])),l=[{v:s,k:0}],seen=new Set([s.join()]);
      for(const u of l){if(u.k>=k)continue;for(let o=0;o<=n;o++){const x=flood(u.v,o),c=x.join();if(!seen.has(c)){seen.add(c);l.push({v:x,k:u.k+1})}}}
      const last=l.filter(u=>u.k===k);if(!last.length)continue;
      for(let i=0;i<25;i++){const u=pick(last),g=mix(seqTo(n)).slice(0,ng).sort().map(b=>[b,u.v[b]]),d={n,s,g};if(g.some(([b,x])=>x%4||x===0||x===FULL||x===s[b]))continue;if(l.find(z=>met(d,z.v)).k===k)return d}
    }
  },
  init:d=>({v:d.s.slice(),c:0}),
  draw(S,d,q){
    const n=d.n,g=280/n,f=X.fx(),old=f&&f.k==='eau'&&f.from?f.from:q.v,y0=252,X0=i=>40+g*i;
    let s=R(12,92,26,160,U('eau'),3,'opacity=".9"')+T(25,86,'mer',11,INK)+R(322,92,26,160,'#0a141a',3)+W('M335 200V236M328 228L335 238L342 228','#6f98ad',3);
    s+=q.v.map((v,i)=>{const x=X0(i)+5,w=g-10,t=d.g.find(a=>a[0]===i);return R(x,112,w,y0-112,'#122a34',3,'stroke="#cbb98f" stroke-width="3"')+at(x+1.5,y0-1.5,`<g ${A('eau','esc-fill',`transform:scaleY(${(v/FULL).toFixed(4)});--f:${(old[i]/FULL).toFixed(4)}`)}>${R(0,-134,w-3,134,U('eau'))}</g>`)+[16,32,48].map(m=>W(`M${x+2} ${y0-1.5-m*134/FULL}h7`,'#fff',1.500,'opacity=".6"')).join('')+T(x+w/2,106,num(v),14,INK,bold)+(t?W(`M${x-3} ${(y0-1.5-t[1]*134/FULL).toFixed(1)}H${x+w+3}`,'#ff5a4c',3.500)+T(x+w/2,(y0-6-t[1]*134/FULL).toFixed(1),num(t[1]),13,'#ffb0a6',bold+' stroke="#0a141a" stroke-width="3" paint-order="stroke"'):'')}).join('');
    return s+seqTo(n+1).map(o=>H('q-'+o,X0(o)-27,256,54,64,at(X0(o),280,`<g ${A('r-'+o,'esc-ding')}>${C(0,0,15,U('laiton'),'stroke="#3a2208" stroke-width="2"')}${W('M-9 0H9M0 -9V9','#3a2208',3)}</g>`)+T(X0(o),313,!o?'remplir':o===n?'vider':`${o} = ${o+1}`,11,INK))).join('')+T(180,340,`Bassin${d.g.length>1?'s':''} à amener sur le trait rouge : ${d.g.map(a=>a[0]+1).join(' et ')}`,12,INK)+B('q-r',110,350,140,38,'Reprendre');
  },
  tap(c,d,q){
    if(c==='r'){setFx('eau',500,q.v.slice());q.v=d.s.slice();q.c=0;snd('eau');say('Les bassins reviennent à leur niveau de départ.');return false}
    const o=+c,v=flood(q.v,o);if(v.join()===q.v.join()){say('Rien ne bouge : l’eau est déjà à ce niveau.');snd('cran');return false}
    setFx('eau',600,q.v.slice());q.v=v;q.c++;snd('eau');if(met(d,v))return true;say(`Niveaux : ${v.map(num).join(', ')}.`);return false;
  },
  hint(d,q){const a=drainTo(d,q.v),l=a||drainTo(d,d.s)||[],nm=o=>`« ${!o?'remplir':o===d.n?'vider':`${o} = ${o+1}`} »`;return['Une vanne entre deux bassins les met au même niveau : la moitié de leur total. Cherchez quels niveaux, réunis, donnent celui qu’il faut.',...(l.length?[`${a?'Prochaine vanne':'Touchez « Reprendre », puis la vanne'} : ${nm(l[0])}.`,`${a?'':'Depuis le départ : '}${l.map(nm).join(', puis ')}.`]:[])]}
};
})();
