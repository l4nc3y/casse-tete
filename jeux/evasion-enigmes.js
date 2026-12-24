/* Évasion : bibliothèque d'énigmes, commune aux lieux de evasion-<lieu>.js. À charger après evasion.js.
   Un type d'énigme : PZ[type] = {
     gen(L,e) → tirage (JSON pur) pour le niveau L (0 à 3) et les réglages e du lieu,
     init(d,e) → réglages de départ du joueur,
     draw(S,d,q,e) → SVG du gros plan (cadre de x 12 à 348, y 70 à 392 ; éléments à toucher : H('q-…') ou B('q-…')),
     tap(c,d,q,e,S) → c : élément touché sans « q- » ; vrai si l'énigme est résolue,
     hint(d,q,e,S) → pistes ajoutées à celles du lieu, de la plus vague à la solution }.
   Règle commune : une énigme tirée a toujours une solution, et la dernière piste la donne depuis l'état du joueur. */
(()=>{
'use strict';
const X=window.ESC;if(!X)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,setFx,snd,say,bad,ri,pick}=X,mix=a=>X.mix(a);
const list=(a,e='et')=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+` ${e} `+a[a.length-1];
const seqTo=n=>Array.from({length:n},(_,i)=>i);
const bold='font-weight="600"',INK='#f3dfb4';

/* ---------- interrupteurs : chacun bascule plusieurs lampes, toutes doivent s'allumer ---------- */
const offTo=(d,b)=>{ /* plus petit jeu d'interrupteurs qui allume tout depuis b */
  const n=d.m.length,all=(1<<n)-1;let best=null;
  for(let k=0;k<1<<n;k++){let s=b,c=0;for(let i=0;i<n;i++)if(k>>i&1){s^=d.m[i];c++}if(s===all&&(!best||c<best.length))best=seqTo(n).filter(i=>k>>i&1)}
  return best||[];
};
PZ.interr={
  gen(L){
    const n=[3,4,5,6][L],all=(1<<n)-1;
    for(;;){
      const m=seqTo(n).map(i=>{let x=1<<i;for(let k=0;k<1+(L>1?1:0);k++)x|=1<<ri(n);return x});
      let s=all;for(const i of mix(seqTo(n)).slice(0,2+(L>1?1:0)))s^=m[i];
      if(offTo({m},s).length>=2)return{m,s};
    }
  },
  init:d=>({b:d.s}),
  draw(S,d,q){
    const n=d.m.length,g=300/n,x=i=>30+g*(i+.5);
    return R(26,82,308,92,'#10161c',12,'stroke="#8fa0ad" stroke-width="2"')+d.m.map((_,i)=>{const l=q.b>>i&1;return at(x(i).toFixed(1),122,(l?C(0,0,36,U('glow')):'')+C(0,0,Math.min(20,g*.36).toFixed(1),l?'#ffe08a':'#39424b','stroke="#cfd8de" stroke-width="2"')+T(0,40,i+1,13,INK))}).join('')
      +d.m.map((m,i)=>H('q-'+i,(x(i)-g/2+2).toFixed(1),196,(g-4).toFixed(1),150,at(x(i).toFixed(1),250,R(-17,-42,34,84,'#59656f',8,'stroke="#20272d" stroke-width="2"')+`<g ${A('i-'+i,'esc-chiffre')}>${R(-11,q.n&&q.n[i]?-36:2,22,34,U('steel'),5)}</g>`+T(0,62,String.fromCharCode(65+i),15,INK,bold)+(d.L<2?T(0,80,'lampes',9.500,'#b9a98a')+T(0,92,seqTo(n).filter(k=>m>>k&1).map(k=>k+1).join(' '),12,'#b9a98a'):'')))).join('')+B('q-r',100,352,160,36,'Tout remettre');
  },
  tap(c,d,q){
    if(c==='r'){q.b=d.s;q.n=null;snd('cran');return false}
    const i=+c;q.b^=d.m[i];q.n=q.n||d.m.map(()=>0);q.n[i]^=1;setFx('i-'+i,220);snd('cran');
    const n=d.m.length,on=seqTo(n).filter(k=>q.b>>k&1).length;say(`${on} lampe${on>1?'s':''} sur ${n}.`);return on===n;
  },
  hint(d,q){const l=offTo(d,q.b).map(i=>String.fromCharCode(65+i));return['Chaque interrupteur agit toujours sur les mêmes lampes, et l’appuyer deux fois ne change rien : l’ordre ne compte pas.',`Basculez ${l.length>1?'les interrupteurs':'l’interrupteur'} ${list(l)}.`]}
};

/* ---------- code à molettes : e.k nombre de signes, e.sym(i) dessin d'un signe (chiffre par défaut), e.make(L) → {a réponse, …} ---------- */
PZ.code={
  gen(L,e){let d;do d=e.make(L);while(d.a.every(x=>!x));return d}, /* jamais tout à zéro : ce serait la position de départ */
  init:d=>({w:d.a.map(()=>0)}),
  draw(S,d,q,e){
    const n=d.a.length,g=Math.min(66,300/n),x=i=>180+(i-(n-1)/2)*g;
    return `<g ${A('faux','esc-shake')}>`+R(24,110,312,204,e.c||U('laiton'),20,'stroke="#0006" stroke-width="3"')+(e.top?e.top(S,d):'')+q.w.map((w,i)=>{
      const X0=x(i);return R(X0-24,176,48,72,'#f8efd8',8,'stroke="#0007" stroke-width="2.500"')+`<g ${A('w-'+i,'esc-chiffre')}>${e.sym?at(X0,212,e.sym(w),1.8):T(X0,226,w,38,'#2a1a10',bold)}</g>`+H('q-u'+i,X0-28,134,56,42,W(`M${X0-9} 163L${X0} 154L${X0+9} 163`,e.ink||'#3a2208',4))+H('q-d'+i,X0-28,248,56,42,W(`M${X0-9} 261L${X0} 270L${X0+9} 261`,e.ink||'#3a2208',4));
    }).join('')+'</g>'+B('q-ok',110,336,140,46,'Valider',1);
  },
  tap(c,d,q,e){
    if(c==='ok'){if(q.w.join()===d.a.join())return true;bad(e.no||'Rien ne bouge : ce n’est pas le bon code.');return false}
    const i=+c.slice(1),k=e.k||10;q.w[i]=(q.w[i]+(c[0]==='u'?1:k-1))%k;setFx('w-'+i,220);snd('cran');return false;
  },
  hint:(d,q,e)=>[`La réponse : ${d.a.map(x=>e.say?e.say(x):x).join(e.say?', ':' ')}.`]
};

/* ---------- carte quadrillée : une case à trouver d'après trois repères ; e.lm [[nom, « de nom », dessin]×3] ---------- */
const GC=6,cell=(x,y)=>'ABCDEF'[x]+(y+1),man=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
PZ.carte={
  gen(L){
    for(;;){
      const c=mix(seqTo(GC*GC)).slice(0,4).map(i=>[i%GC,i/GC|0]),[t,...m]=c;
      if(L===0){t[0]=m[0][0];t[1]=m[1][1];if(m.some(a=>man(a,t)===0))continue;return{t,m}}
      if(L===1){const dx=t[0]-m[0][0],dy=t[1]-m[1][1];if(!dx||!dy||Math.abs(dx)>3||Math.abs(dy)>3)continue;return{t,m}}
      let n=0;for(let i=0;i<GC*GC;i++)if(m.every(a=>man(a,[i%GC,i/GC|0])===man(a,t)))n++;
      if(n===1)return{t,m};
    }
  },
  init:()=>({s:-1}),
  clue(d,e){
    const l=e.lm,[t,m]=[d.t,d.m],c=(n,s)=>`${n} ${s}${n>1?'s':''}`;
    if(d.L===0)return `dans la même colonne que ${l[0][0]} et sur la même ligne que ${l[1][0]}`;
    if(d.L===1){const dx=t[0]-m[0][0],dy=t[1]-m[1][1];return `${c(Math.abs(dx),'colonne')} à ${dx>0?'droite':'gauche'} ${l[0][1]}, et ${c(Math.abs(dy),'ligne')} plus ${dy>0?'bas':'haut'} que ${l[1][0]}`}
    return list(l.map((x,i)=>`à ${c(man(m[i],t),'case')} ${x[1]}`))+' (on compte de case en case, sans diagonale)';
  },
  draw(S,d,q,e){
    const z=40,x0=70,y0=88;let s=R(x0-4,y0-4,248,248,e.c||'#0f4a66',6,'stroke="#d9a441" stroke-width="2"');
    for(let i=0;i<GC;i++)s+=T(x0+i*z+20,y0-9,'ABCDEF'[i],12,INK,bold)+T(x0-16,y0+i*z+25,i+1,12,INK,bold);
    for(let i=0;i<GC*GC;i++){const x=i%GC,y=i/GC|0,m=d.m.findIndex(a=>a[0]===x&&a[1]===y),o=q.s===i;
      s+=H('q-'+i,x0+x*z+1,y0+y*z+1,38,38,R(x0+x*z+1,y0+y*z+1,38,38,o?'#ffd36b':'#ffffff14',4)+(m<0?'':at(x0+x*z+20,y0+y*z+20,e.lm[m][2]))+(o?C(x0+x*z+20,y0+y*z+20,8,'none','stroke="#7a2416" stroke-width="3"'):''),4)}
    return s+B('q-ok',100,346,160,42,e.ok||'Valider',1);
  },
  tap(c,d,q,e){
    if(c==='ok'){if(q.s<0){say('Touchez d’abord une case de la carte.');return false}if(q.s===d.t[1]*GC+d.t[0])return true;bad(e.no||'Rien à cet endroit.');return false}
    q.s=+c;snd('tap');say(`Case ${cell(q.s%GC,q.s/GC|0)}.`);return false;
  },
  hint(d,q,e){return[`Reprenez l’indication : la case est ${PZ.carte.clue(d,e)}.`,d.L>1?`Partez du repère le plus proche et comptez ; la case cherchée est dans la colonne ${'ABCDEF'[d.t[0]]}.`:d.L?'Partez de la colonne du premier repère et de la ligne du second, puis décalez-vous du nombre de cases indiqué.':'Suivez la colonne du premier repère, puis la ligne du second.',`C’est la case <b>${cell(...d.t)}</b>.`]}
};

/* ---------- réglages liés : trois niveaux de 0 à 6, chaque commande en change un ou deux ; e.skin 'cuves' ou 'visee', e.cmd noms des commandes ---------- */
const MATS=[[[1,0,0],[0,1,0],[0,1,1]],[[1,0,0],[1,1,0],[0,1,1]],[[1,1,0],[0,1,1],[1,0,1]],[[1,-1,0],[0,1,-1],[1,1,0]]],MX=6;
const step=(a,m,s)=>{const b=a.map((x,i)=>x+m[i]*s);return b.every(x=>x>=0&&x<=MX)?b:null};
const route=(d,a)=>{ /* plus court chemin de a jusqu'à la cible : [commande, sens] */
  const M=MATS[d.L],goal=d.t.join(),q=[{a,w:[]}],seen=new Set([a.join()]);
  for(let i=0;i<q.length;i++){const u=q[i];if(u.a.join()===goal)return u.w;M.forEach((m,k)=>{for(const s of[1,-1]){const b=step(u.a,m,s);if(b&&!seen.has(b.join())){seen.add(b.join());q.push({a:b,w:[...u.w,[k,s]]})}}})}
  return [];
};
PZ.couple={
  gen(L,e){
    for(;;){
      const t=e.skin==='visee'?[3,3,3]:[1+ri(5),1+ri(5),1+ri(5)];let a=t.slice();
      for(let i=0;i<14+L*4;i++)a=step(a,pick(MATS[L]),pick([1,-1]))||a;
      if(route({L,t},a).length>=3+L)return{t,a};
    }
  },
  init:d=>({a:d.a.slice()}),
  draw(S,d,q,e){
    const f=X.fx(),o=f&&f.k==='cpl'&&f.from?f.from:q.a;let s='';
    if(e.skin==='visee'){
      const u=a=>`translate(${(a[0]-3)*22}px,${(a[1]-3)*-22}px) rotate(${(a[2]-3)*20}deg)`;
      s+=C(180,164,92,'#050b18','stroke="#5fd4ff" stroke-width="3"')+[30,60].map(r=>C(180,164,r,'none','stroke="#5fd4ff" stroke-width="1" opacity=".45"')).join('')+W('M88 164H272M180 72V256','#5fd4ff',1,'opacity=".45"')+at(180,164,W('M-22 -22H-10M-22 -22V-10M22 -22H10M22 -22V-10M-22 22H-10M-22 22V10M22 22H10M22 22V10M0 -30V-38','#7dff9a',3)
        +`<g ${A('cpl','esc-glis',`transform:${u(q.a)};--f:${u(o)}`)}>${C(0,0,19,'none','stroke="#ffb347" stroke-width="4"')}${W('M-28 0H-19M28 0H19M0 28V19M0 -19V-32M-5 -27L0 -33L5 -27','#ffb347',4)}${C(0,0,3,'#ffb347')}</g>`);
    }else s+=R(26,78,308,172,'#10181e',12,'stroke="#8fa0ad" stroke-width="2"')+q.a.map((v,i)=>{const x=80+i*100;return at(x,232,R(-30,-138,60,138,'#cfeaf2',8,'opacity=".18"')+`<g ${A('cpl','esc-fill',`transform:scaleY(${(v/MX).toFixed(3)});--f:${(o[i]/MX).toFixed(3)}`)}>${R(-28,-136,56,136,U('eau'),6)}</g>`+R(-30,-138,60,138,'none',8,'stroke="#e6f6fb" stroke-width="2.500"')+W(`M-36 ${-d.t[i]*138/MX}H36`,'#ff5a4c',4))}).join('');
    return s+e.cmd.map((t,i)=>{const y=262+i*42;return T(180,y+24,t,13.500,INK)+B('q-'+i+'m',30,y,72,38,'−')+B('q-'+i+'p',258,y,72,38,'+')}).join('');
  },
  tap(c,d,q){
    const i=+c[0],o=q.a.slice(),b=step(q.a,MATS[d.L][i],c[1]==='p'?1:-1);if(!b){bad('La commande est en butée : un des réglages est déjà au bout.');return false}
    q.a=b;setFx('cpl',420,o);snd('cran');const n=b.filter((x,k)=>x===d.t[k]).length;say(`${n} réglage${n>1?'s':''} sur 3 au bon endroit.`);return n===3;
  },
  hint(d,q,e){
    const o=[];for(const [k,s] of route(d,q.a)){const l=o[o.length-1];if(l&&l[0]===k&&l[1]===s)l[2]++;else o.push([k,s,1])}
    return['Une commande peut agir sur deux réglages à la fois. Essayez-les une par une pour voir ce que chacune déplace.',`Depuis vos réglages actuels : ${o.map(([k,s,n])=>`« ${e.cmd[k]} » ${s>0?'+':'−'} ${n} fois`).join(' ; ')}.`];
  }
};

/* ---------- déductions : qui est où. e.who [[sujet, complément, « de … »],…] ; mots par défaut : places de gauche à droite ---------- */
const perms=n=>n<2?[[0]]:perms(n-1).flatMap(p=>seqTo(n).map(i=>[...p.slice(0,i),n-1,...p.slice(i)]));
const PLACE={near:(a,b)=>`${a[0]} est à côté ${b[2]}.`,far:(a,b)=>`${a[0]} n’est pas à côté ${b[2]}.`,left:(a,b)=>`${a[0]} est plus à gauche que ${b[1]}.`,end:a=>`${a[0]} est à une extrémité.`,mid:a=>`${a[0]} n’est pas à une extrémité.`,at:(a,k)=>`${a[0]} est à la place ${k}.`};
/* phrases vraies pour l'ordre p, juste assez pour qu'il soit le seul possible */
function clues(p,who,L,w=PLACE){
  const n=p.length,pool=[],pos=(q,x)=>q.indexOf(x);
  for(let a=0;a<n;a++){
    for(let b=0;b<n;b++)if(a!==b){
      if(a<b)pool.push(Math.abs(pos(p,p[a])-pos(p,p[b]))===1?[w.near(who[p[a]],who[p[b]]),q=>Math.abs(pos(q,p[a])-pos(q,p[b]))===1]:[w.far(who[p[a]],who[p[b]]),q=>Math.abs(pos(q,p[a])-pos(q,p[b]))!==1]);
      if(a<b)pool.push([w.left(who[p[a]],who[p[b]]),q=>pos(q,p[a])<pos(q,p[b])]);
    }
    const e=a===0||a===n-1;pool.push([e?w.end(who[p[a]]):w.mid(who[p[a]]),q=>[0,n-1].includes(pos(q,p[a]))===e]);
  }
  let left=perms(n),out=[];const direct=[w.at(who[p[0]],1),q=>q[0]===p[0]];
  for(const c of L<2?[direct,...mix(pool)]:mix(pool)){if(left.length<2)break;const l=left.filter(c[1]);if(l.length<left.length){left=l;out.push(c)}}
  for(const c of out.slice()){const r=out.filter(x=>x!==c);if(perms(n).filter(q=>r.every(x=>x[1](q))).length===1)out=r} /* retire les phrases inutiles */
  return mix(out.map(c=>c[0]));
}
PZ.logique={
  clues,
  gen(L,e){const n=L<3?4:5,p=mix(seqTo(n));let s=mix(seqTo(n));while(s.join()===p.join())s=mix(s);return{p,s,c:clues(p,e.who,L)}},
  init:d=>({o:d.s.slice(),k:-1}),
  draw(S,d,q,e){
    const n=d.p.length,g=304/n;
    return q.o.map((w,i)=>{const x=28+g*i;return H('q-'+i,(x+2).toFixed(1),80,(g-4).toFixed(1),112,R((x+2).toFixed(1),80,(g-4).toFixed(1),112,q.k===i?'#ffd36b44':'#ffffff14',10,`stroke="${q.k===i?'#ffd36b':'#d9a441'}" stroke-opacity="${q.k===i?1:.4}" stroke-width="2"`)+at((x+g/2).toFixed(1),128,`<g ${A('swap','esc-pop2')}>${e.tok(w)}</g>`,n>4?.86:1)+T((x+g/2).toFixed(1),182,i+1,13,INK,bold))}).join('')
      +d.c.map((t,i)=>T(180,218+i*(d.c.length>6?16:19),t,d.c.length>6?11.500:12.500,'#f7ead0')).join('')+B('q-ok',110,348,140,40,'Valider',1);
  },
  tap(c,d,q){
    if(c==='ok'){if(q.o.join()===d.p.join())return true;bad('Au moins une phrase n’est pas respectée.');return false}
    const i=+c;if(q.k<0){q.k=i;snd('tap');say('Touchez la place avec laquelle échanger.');return false}
    if(q.k!==i){[q.o[i],q.o[q.k]]=[q.o[q.k],q.o[i]];setFx('swap',300);snd('bois')}q.k=-1;return false;
  },
  hint(d,q,e){const n=d.p.length;return[d.c.some(t=>/est à la place/.test(t))?'Partez de la phrase qui donne une place exacte, puis placez les voisins.':'Notez d’abord qui peut occuper les extrémités, puis éliminez.',`À la place ${n} : ${e.who[d.p[n-1]][1]}.`,`De gauche à droite : ${d.p.map(i=>e.who[i][1]).join(', ')}.`]}
};

/* ---------- ordre : toucher des éléments dans le bon ordre ; e.n(L) nombre, e.btn(i,rang) dessin, e.nm(i) nom, e.make(L,p) champs ajoutés ---------- */
PZ.ordre={
  gen(L,e){const p=mix(seqTo(e.n(L)));return Object.assign({p},e.make?e.make(L,p):{})},
  init:()=>({l:[]}),
  draw(S,d,q,e){
    const n=d.p.length,per=n>4?3:2;
    return `<g ${A('faux','esc-shake')}>`+seqTo(n).map(i=>{const r=i/per|0,m=Math.min(per,n-r*per),x=180+(i%per-(m-1)/2)*(per>2?104:134),y=136+r*124,o=q.l.indexOf(i);return H('q-'+i,x-50,y-54,100,116,at(x,y,`<g ${A('o-'+i,'esc-ding')}>${e.btn(i,o)}</g>`+(o<0?'':C(34,-38,12,U('laiton'))+T(34,-33.5,o+1,13,'#3a2208',bold))))}).join('')+'</g>'+B('q-r',100,346,160,40,'Recommencer');
  },
  tap(c,d,q,e){
    if(c==='r'){q.l=[];snd('tap');return false}
    const i=+c;if(q.l.includes(i))return false;q.l.push(i);setFx('o-'+i,350);snd('bois');
    if(q.l.length<d.p.length)return false;if(q.l.join()===d.p.join())return true;q.l=[];bad(e.no||'Ce n’est pas le bon ordre : tout se remet en place.');return false;
  },
  hint:(d,q,e)=>[`Le premier : ${e.nm(d.p[0])}.`,`Dans l’ordre : ${d.p.map(e.nm).join(', ')}.`]
};

/* ---------- câbles : relier chaque fil à sa prise ; e.col [[couleur, nom],…], prises numérotées ---------- */
PZ.fils={
  gen:L=>({m:mix(seqTo([3,4,5,5][L]))}),
  init:d=>({l:d.m.map(()=>-1),k:-1}),
  draw(S,d,q,e){
    const n=d.m.length,g=Math.min(56,236/n),y=i=>104+g*(i+.2);
    return R(26,76,308,258,'#161d26',12,'stroke="#8fa0ad" stroke-width="2"')+q.l.map((b,i)=>b<0?W(`M82 ${y(i)}Q118 ${y(i)+4} 126 ${y(i)+22}`,e.col[i][0],7):`<g ${A('f-'+i,'esc-in')}>${W(`M82 ${y(i)}C170 ${y(i)} 190 ${y(b)} 276 ${y(b)}`,'#0008',10)}${W(`M82 ${y(i)}C170 ${y(i)} 190 ${y(b)} 276 ${y(b)}`,e.col[i][0],7)}</g>`).join('')
      +seqTo(n).map(i=>H('q-a'+i,34,y(i)-g/2+2,86,g-4,R(44,y(i)-13,42,26,q.k===i?'#ffd36b':'#4a5763',6,'stroke="#cfd8de" stroke-width="1.500"')+C(65,y(i),7,e.col[i][0]))+H('q-b'+i,240,y(i)-g/2+2,86,g-4,R(272,y(i)-14,46,28,'#4a5763',6,'stroke="#cfd8de" stroke-width="1.500"')+T(299,y(i)+5,i+1,15,'#fff',bold))).join('')+B('q-ok',100,344,160,42,'Mettre le courant',1);
  },
  tap(c,d,q,e){
    if(c==='ok'){if(q.l.includes(-1)){say('Il reste un câble à brancher.');snd('faux');return false}if(q.l.join()===d.m.join())return true;bad('Une étincelle, et tout s’éteint : au moins deux câbles sont inversés.');return false}
    const i=+c.slice(1);if(c[0]==='a'){q.k=q.k===i?-1:i;q.l[i]=-1;snd('tap');say(q.k<0?`Câble ${e.col[i][1]} reposé.`:`Câble ${e.col[i][1]} en main. Touchez une prise.`);return false}
    if(q.k<0){say('Touchez d’abord un câble, à gauche.');return false}
    const o=q.l.indexOf(i);if(o>=0)q.l[o]=-1;q.l[q.k]=i;setFx('f-'+q.k,250);q.k=-1;snd('clef');return false;
  },
  hint:(d,q,e)=>[`Le câble ${e.col[0][1]} va dans la prise ${d.m[0]+1}.`,`Branchements : ${d.m.map((b,i)=>`${e.col[i][1]} en ${b+1}`).join(', ')}.`]
};

/* ---------- dalles : traverser en suivant une suite de symboles ; e.sy symboles, e.nm noms ---------- */
const DC=5,DR=6,nbs=c=>{const x=c%DC,y=c/DC|0,o=[];if(y)o.push(c-DC);if(x)o.push(c-1);if(x<DC-1)o.push(c+1);if(y<DR-1)o.push(c+DC);return o};
PZ.dalles={
  gen(L){
    const k=[2,3,3,4][L];
    for(;;){
      const s=mix([0,1,2,3,4]).slice(0,k),w=[(DR-1)*DC+ri(DC)];
      for(;;){const c=w[w.length-1];if(c<DC)break;const o=nbs(c).filter(x=>!w.includes(x)&&nbs(x).every(y=>y===c||!w.includes(y)));if(!o.length)break;w.push(pick(o))}
      if(w[w.length-1]>=DC||w.length<7+L)continue;
      if(w.some((c,i)=>i&&i%k===0&&c>=(DR-1)*DC))continue; /* une seule dalle de départ possible */
      const g=new Array(DC*DR).fill(-1),ban=g.map(()=>new Set());w.forEach((c,i)=>{g[c]=s[i%k]});
      w.forEach((c,i)=>{for(const x of nbs(c))if(g[x]<0)ban[x].add(s[(i+1)%k])});for(let x=(DR-1)*DC;x<DR*DC;x++)if(g[x]<0)ban[x].add(s[0]);
      if(g.some((v,x)=>v<0&&ban[x].size>4))continue;
      g.forEach((v,x)=>{if(v<0)g[x]=pick([0,1,2,3,4].filter(y=>!ban[x].has(y)))});
      return{s,g,w};
    }
  },
  init:()=>({i:-1}),
  draw(S,d,q,e){
    const z=43,x0=72,y0=74;let s=R(x0-6,y0-6,DC*z+12,DR*z+12,'#2a1c10',6);
    for(let c=0;c<DC*DR;c++){const x=x0+c%DC*z,y=y0+(c/DC|0)*z,o=d.w.indexOf(c),on=o>=0&&o<=q.i,me=o>=0&&o===q.i;
      s+=H('q-'+c,x+1,y+1,z-2,z-2,`<g ${o>=0&&o===q.i?A('pas','esc-in'):''}>${R(x+1.5,y+1.5,z-3,z-3,on?'#ffd36b':'#b79a6c',5,'stroke="#0005" stroke-width="1.500"')}</g>`+at(x+z/2,y+z/2,SY[e.sy[d.g[c]]](on?'#7a4a10':'#4a3418'),1.35)+(me?C(x+z/2,y+z/2,17,'none','stroke="#fff" stroke-width="3"'):''),5)}
    return `<g ${A('faux','esc-shake')}>${s}</g>`+B('q-r',90,346,180,40,'Revenir au bord');
  },
  tap(c,d,q,e){
    if(c==='r'){q.i=-1;snd('tap');say('Vous êtes au bord, en bas. Choisissez une dalle de la première rangée.');return false}
    const x=+c;if(d.w.indexOf(x)===q.i&&q.i>=0)return false;
    if(q.i<0?x<(DR-1)*DC:!nbs(d.w[q.i]).includes(x)){say(q.i<0?'Partez d’une dalle de la rangée du bas.':'Trop loin : avancez d’une dalle à la fois, sans diagonale.');return false}
    if(d.w[q.i+1]===x){q.i++;setFx('pas',300);snd('cran');if(q.i===d.w.length-1)return true;say('La dalle tient.');return false}
    q.i=-1;bad('La dalle s’enfonce ! Vous sautez en arrière, au bord.');return false;
  },
  hint(d,q,e){
    const NM=['haut','gauche','droite','bas'],dir=(a,b)=>NM[[-DC,-1,1,DC].indexOf(b-a)],a=q.i<0?null:d.w[q.i],r=d.w.slice(q.i+1);
    const m=[];if(a===null)m.push(`colonne ${r[0]%DC+1} de la rangée du bas`);(a===null?r:[a,...r]).forEach((c,i,l)=>{if(i)m.push(dir(l[i-1],c))});
    return[`La suite se répète : ${d.s.map(i=>e.nm[i]).join(', ')}, puis on recommence.`,`Votre prochaine dalle porte ${e.nm[d.s[(q.i+1)%d.s.length]]}.`,`Tout le chemin : ${m.join(', ')}.`];
  }
};

/* ---------- miroirs : guider un rayon jusqu'à la cible ; un appui retourne un miroir ---------- */
const MN=5,TURN=[[3,2,1,0],[1,0,3,2]],DX=[1,0,-1,0],DY=[0,1,0,-1];
const ray=(d,o)=>{let x=0,y=d.r,k=0,h=[];const p=[[-1,d.r]];for(let n=0;n<80&&x>=0&&y>=0&&x<MN&&y<MN;n++){const i=d.c.indexOf(y*MN+x);if(i>=0){p.push([x,y]);k=TURN[o[i]][k];if(!h.includes(i))h.push(i)}x+=DX[k];y+=DY[k]}p.push([x,y]);return{p,h,e:x+','+y}};
const flips=(d,o)=>{let b=null;const n=o.length;for(let k=0;k<1<<n;k++){const l=seqTo(n).filter(i=>k>>i&1);if(b&&l.length>=b.length)continue;if(ray(d,o.map((v,i)=>k>>i&1?1-v:v)).e===d.e)b=l}return b||[]};
PZ.miroirs={
  gen(L){
    const n=5+L,base=[2,3,4,4][L];
    for(let k=0;;k++){
      const need=Math.max(1,base-(k/300|0)),d={r:ri(MN),c:mix(seqTo(MN*MN)).slice(0,n)},t=ray(d,d.c.map(()=>ri(2)));
      if(t.h.length<need||t.e===`-1,${d.r}`)continue;d.e=t.e;
      for(let j=0;j<40;j++){const o=d.c.map(()=>ri(2));if(ray(d,o).e!==d.e&&flips(d,o).length>=(k<900?2:1)){d.o=o;return d}}
    }
  },
  init:d=>({o:d.o.slice()}),
  draw(S,d,q,e){
    const z=46,x0=65,y0=92,px=a=>x0+(a+.5)*z,py=a=>y0+(a+.5)*z,t=ray(d,q.o),[ex,ey]=d.e.split(',').map(Number),ok=t.e===d.e;let s=R(x0-3,y0-3,MN*z+6,MN*z+6,'#2a2018',6,'stroke="#d9a441" stroke-width="2"');
    for(let c=0;c<MN*MN;c++)s+=R(x0+c%MN*z+1,y0+(c/MN|0)*z+1,z-2,z-2,(c%MN+(c/MN|0))&1?'#54422c':'#4a3a26',4);
    const cl=v=>Math.max(-.72,Math.min(MN-.28,v)),line='M'+t.p.map(([a,b])=>`${px(cl(a)).toFixed(1)} ${py(cl(b)).toFixed(1)}`).join('L');
    s+=at(px(cl(ex)).toFixed(1),py(cl(ey)).toFixed(1),C(0,0,13,ok?'#ffd36b':'#7a5a30','stroke="#ffe6a6" stroke-width="2"')+SY[e.sy||'soleil'](ok?'#7a4a10':'#ffe6a6'),1);
    s+=W(line,'#ffd36b',9,'opacity=".3"')+W(line,'#fff3c0',3.200)+C(px(-.72),py(d.r),9,'#fff3c0');
    return s+d.c.map((c,i)=>H('q-'+i,x0+c%MN*z+1,y0+(c/MN|0)*z+1,z-2,z-2,at(px(c%MN),py(c/MN|0),`<g ${A('m-'+i,'esc-turn',`transform:rotate(${q.o[i]?45:-45}deg);--f:${q.o[i]?-45:45}deg`)}>${R(-20,-4,40,8,U('steel'),3,'stroke="#20272d" stroke-width="1.500"')}</g>`+C(0,0,4,U('laiton'))),4)).join('')+T(180,362,'Touchez un miroir pour le retourner',13,INK);
  },
  tap(c,d,q,e){const i=+c;q.o[i]=1-q.o[i];setFx('m-'+i,350);snd('cran');const t=ray(d,q.o);say(t.e===d.e?`Le rayon touche ${e.but||'le soleil'} !`:`Le rayon rencontre ${t.h.length} miroir${t.h.length>1?'s':''}, puis se perd.`);return t.e===d.e},
  hint(d,q){const l=flips(d,q.o);return['Suivez le rayon depuis son entrée, à gauche, mais partez aussi du but et remontez le chemin à l’envers.',l.length?`Un miroir à retourner : rangée ${(d.c[l[0]]/MN|0)+1}, colonne ${d.c[l[0]]%MN+1}.`:'',`À retourner : ${list(l.map(i=>`rangée ${(d.c[i]/MN|0)+1}, colonne ${d.c[i]%MN+1}`))}.`].filter(Boolean)}
};

/* ---------- balance : répartir tous les poids en deux plateaux égaux ; e.tok(i) dessin ---------- */
const halves=w=>{const t=w.reduce((a,b)=>a+b,0);if(t&1)return null;for(let k=1;k<1<<w.length-1;k++)if(w.reduce((s,x,i)=>s+(k>>i&1?x:0),0)===t/2)return seqTo(w.length).filter(i=>k>>i&1);return null};
PZ.balance={
  gen(L){for(;;){const w=mix([1,2,3,4,5,6,7,8,9]).slice(0,[4,5,6,6][L]);if(halves(w))return{w}}},
  init:d=>({a:d.w.map(()=>0)}),
  draw(S,d,q,e){
    const sum=k=>d.w.reduce((s,x,i)=>s+(q.a[i]===k?x:0),0),g=sum(2)-sum(1),an=Math.max(-13,Math.min(13,g*1.6)),f=X.fx(),old=f&&f.k==='bal'?f.from:an,n=d.w.length,z=300/n,rad=an*Math.PI/180,Y=k=>110+(k===1?-1:1)*Math.sin(rad)*100;
    let s=R(174,104,12,150,U('laiton'),4)+P('M130 262H230L214 250H146Z',U('laiton'))+at(180,110,`<g ${A('bal','esc-turn',`transform:rotate(${an.toFixed(1)}deg);--f:${old.toFixed(1)}deg`)}>${R(-104,-5,208,10,U('laiton'),5)}${C(0,0,10,'#7a4f12')}</g>`);
    for(const k of[1,2]){const x=k===1?80:280,y=Y(k),l=seqTo(n).filter(i=>q.a[i]===k);s+=W(`M${x} ${y.toFixed(1)}L${x-42} ${(y+96).toFixed(1)}M${x} ${y.toFixed(1)}L${x+42} ${(y+96).toFixed(1)}`,'#d9a441',1.6)+P(`M${x-48} ${(y+96).toFixed(1)}H${x+48}Q${x+40} ${(y+112).toFixed(1)} ${x} ${(y+112).toFixed(1)}T${x-48} ${(y+96).toFixed(1)}Z`,U('laiton'))+l.map((i,j)=>at((x+(j-(l.length-1)/2)*Math.min(26,84/l.length)).toFixed(1),(y+82).toFixed(1),e.tok(i),.62)).join('')}
    return s+d.w.map((w,i)=>{const x=30+z*(i+.5);return H('q-'+i,(x-z/2+2).toFixed(1),278,(z-4).toFixed(1),86,R((x-z/2+2).toFixed(1),278,(z-4).toFixed(1),86,q.a[i]?'#ffffff0a':'#ffffff20',10)+at(x.toFixed(1),308,`<g opacity="${q.a[i]?.4:1}">${e.tok(i)}</g>`,n>5?.85:1)+T(x.toFixed(1),343,d.L<3?w:'?',14,INK,bold)+T(x.toFixed(1),358,['au sol','gauche','droite'][q.a[i]],10,'#c9b88f'))}).join('');
  },
  tap(c,d,q,e){
    const s=k=>d.w.reduce((a,x,i)=>a+(q.a[i]===k?x:0),0),o=Math.max(-13,Math.min(13,(s(2)-s(1))*1.6)),i=+c;q.a[i]=(q.a[i]+1)%3;setFx('bal',500,o);snd('bois');
    const g=s(2)-s(1),r=q.a.filter(x=>!x).length;if(!g&&!r)return true;
    say(g?`La balance penche à ${g>0?'droite':'gauche'}, avec un écart de ${Math.abs(g)}.`:`Équilibre, mais il reste ${r} ${e.nm||'statue'}${r>1?'s':''} au sol.`);return false;
  },
  hint(d,q,e){const h=halves(d.w),t=d.w.reduce((a,b)=>a+b,0),w=e.nm||'statue',nm=i=>d.L<3?`${d.w[i]}`:`la ${w} ${i+1}`;return[`Toutes les ${w}s doivent être posées, et les deux plateaux peser autant. Chaque appui déplace une ${w} : gauche, droite, sol.`,d.L<3?`Le total est ${t} : il faut ${t/2} de chaque côté.`:`Posez une ${w} seule : l’écart affiché est son poids. Le total est ${t}, soit ${t/2} de chaque côté.`,`D’un côté : ${list(h.map(nm))}. De l’autre : tout le reste.`]}
};

/* ---------- onde : reproduire un signal ; amplitude, fréquence, décalage ---------- */
const WN=[['Amplitude',1,6],['Fréquence',1,6],['Décalage',0,7]];
PZ.onde={
  gen(L){const n=L<1?2:3,r=()=>WN.map(([,a,b],i)=>i<n?a+ri(b-a+1):0),t=r();let s=r();while(s.filter((x,i)=>x!==t[i]).length<n)s=r();return{t,s,n}},
  init:d=>({s:d.s.slice()}),
  draw(S,d,q){
    const y0=146,wave=([a,f,p])=>{let s='';for(let x=0;x<=296;x+=4)s+=(x?'L':'M')+(32+x)+' '+(y0-a*9*Math.sin(x/296*Math.PI*2*(f*.5+.5)+p*Math.PI/4)).toFixed(1);return s},b=d.n>2?46:58;
    return R(28,80,304,132,'#04140f',10,'stroke="#5f7d70" stroke-width="3"')+W([0,1,2,3,4,5,6].map(i=>`M${32+i*49.3} 82V210`).join('')+'M30 114H330M30 146H330M30 178H330','#2f6a50',1,'opacity=".6"')+W(wave(d.t),'#ffb347',5,'opacity=".55"')+W(wave(q.s),'#7dffb0',2.600)+T(84,230,'orange : à reproduire',11.500,'#ffb347')+T(280,230,'vert : le vôtre',11.500,'#7dffb0')
      +WN.slice(0,d.n).map(([t],i)=>{const y=240+i*b*.8;return T(180,y+22,`${t} : ${q.s[i]}`,14,INK)+B('q-'+i+'m',30,y,72,34,'−')+B('q-'+i+'p',258,y,72,34,'+')}).join('')+B('q-ok',100,354,160,36,'Verrouiller',1);
  },
  tap(c,d,q){
    if(c==='ok'){if(q.s.join()===d.t.join())return true;bad('Un grésillement : les deux courbes ne se recouvrent pas.');return false}
    const i=+c[0],[,a,b]=WN[i],n=q.s[i]+(c[1]==='p'?1:-1);q.s[i]=i===2?(n+8)%8:Math.max(a,Math.min(b,n));snd('cran');return false;
  },
  hint(d,q){return['Réglez d’abord la fréquence (le nombre de vagues), puis l’amplitude (leur hauteur), et le décalage en dernier.',`Déjà justes : ${list(WN.slice(0,d.n).filter((_,i)=>q.s[i]===d.t[i]).map(x=>x[0].toLowerCase()))||'rien encore'}.`,`Réglages : ${WN.slice(0,d.n).map(([t],i)=>`${t.toLowerCase()} ${d.t[i]}`).join(', ')}.`]}
};
/* ---------- pour les codes : chiffres tirés de quantités visibles v ; sums → {v, ex calculs, a réponse}, sumTxt → un calcul en toutes lettres ---------- */
const sumVal=(v,[k,i,j])=>k==='='?v[i]:k==='+'?v[i]+v[j]:k==='-'?v[i]-v[j]:v[i]*2;
X.sums=(v,L)=>{
  const I=seqTo(v.length),ad=[],su=[],db=I.filter(i=>v[i]*2<=9);for(const i of I)for(const j of I){if(i<j&&v[i]+v[j]<=9)ad.push([i,j]);if(v[i]>v[j])su.push([i,j])}
  let ex=mix(I).slice(0,3).map(i=>['=',i,i]);if(L>0&&ad.length)ex[0]=['+',...pick(ad)];if(L>1&&su.length)ex[1]=['-',...pick(su)];if(L>2&&db.length){const i=pick(db);ex.push(['*',i,i])}
  ex=mix(ex);return{v,ex,a:ex.map(e=>sumVal(v,e))};
};
X.sumTxt=([k,i,j],n)=>k==='='?n[i]:k==='+'?`${n[i]} plus ${n[j]}`:k==='-'?`${n[i]} moins ${n[j]}`:`deux fois ${n[i]}`;
X.clues=clues;
/* rangée de symboles, pour les textes à lire */
X.row=(l,c='#5a3a18')=>`<svg viewBox="0 0 ${l.length*44} 44" style="display:block;margin:0 auto 9px;width:${l.length*44}px;max-width:100%">${l.map((s,i)=>at(i*44+22,22,SY[s](c),1.7)).join('')}</svg>`;

X.css('.esc-glis{animation:esc-glis .4s ease-out}@keyframes esc-glis{from{transform:var(--f)}}.esc-pop2{animation:esc-pop2 .3s ease-out}@keyframes esc-pop2{from{transform:scale(.6);opacity:.3}}');
})();
