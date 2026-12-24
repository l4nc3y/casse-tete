/* Évasion : sixième partie de la bibliothèque d'énigmes (format décrit dans evasion-enigmes.js, à charger après la cinquième).
   tangram, coulisse (blocs coulissants), pierres (une seule fois chacune), passeur, grenouilles, intrus, atterrissage, cap (cap et distance),
   bagages (rayons X), de (faire rouler un dé), cartes (suite à compléter), nim (contre le croupier). */
(()=>{
'use strict';
const X=window.ESC;if(!X||!X.PZ.monteplat)return;
const {PZ,U,R,C,E,P,W,T,H,B,at,A,SY,bfs,list,fz,setFx,snd,say,bad,ri,pick}=X,mix=a=>X.mix(a);
const seqTo=n=>Array.from({length:n},(_,i)=>i),bold='font-weight="600"',INK='#f3dfb4';
const s_=n=>n>1?'s':'',L_=(x,y,t,z,f,o='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" ${o}>${t}</text>`;

/* ---------- tangram : silhouette à couvrir ; chaque case est coupée en quatre quarts (1 haut, 2 droite, 4 bas, 8 gauche) ---------- */
const CH={'.':0,'#':15,a:9,b:3,c:6,d:12};
const FORM=[['le poisson','c##dc|b##ab'],['la maison','.cd.|c##d|####|####'],['le voilier','.c.d.|c#.#d|b###a'],['l’oiseau','cd...|.#...|.##d.|..##d'],['le pont','c####d|##..##'],['le chat','d.c..|###..|b#a..|.##d.'],['la montagne','..cd..|.c##d.|c####d'],['la lanterne','.cd.|c##d|b##a|.##.']].map(([n,s])=>[n,s.split('|').map(r=>[...r].map(c=>CH[c]))]);
const PCS=[[[0,0,9]],[[0,0,15]],[[0,0,6],[1,0,12]],[[0,0,6],[1,0,9]],[[0,0,3],[1,0,12]],[[0,0,15],[1,0,9],[0,1,9]],[[0,0,6],[1,0,15]],[[0,0,15],[1,0,12]],[[0,0,15],[1,0,15]]];
const norm=p=>{const x=Math.min(...p.map(c=>c[0])),y=Math.min(...p.map(c=>c[1]));return p.map(c=>[c[0]-x,c[1]-y,c[2]]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])};
const turn=(p,k)=>{for(let i=0;i<k;i++)p=p.map(([x,y,b])=>[-y,x,((b<<1)|(b>>3))&15]);return norm(p)};
const tri=(b,x,y,z)=>({9:`M${x} ${y}h${z}L${x} ${y+z}Z`,3:`M${x} ${y}h${z}v${z}Z`,6:`M${x+z} ${y}v${z}h${-z}Z`,12:`M${x} ${y}L${x+z} ${y+z}H${x}Z`,15:`M${x} ${y}h${z}v${z}h${-z}Z`})[b]||'';
const shape=(p,x,y,z)=>p.map(([a,b,c])=>tri(c,+(x+a*z).toFixed(1),+(y+b*z).toFixed(1),z)).join('');
const fits=(g,p,x,y)=>p.every(([a,b,c])=>g[y+b]&&(g[y+b][x+a]||0)&&(g[y+b][x+a]&c)===c);
const put=(g,p,x,y,s)=>{for(const [a,b,c] of p)g[y+b][x+a]^=c;return g};
const TC=['#e0604c','#4f9bd6','#e8a93c','#5fb36a','#a878d8','#e88ab0','#4fc0b8'];
PZ.tangram={
  gen(L){
    const n=[4,5,6,7][L];
    for(;;){
      const f=ri(FORM.length),g=FORM[f][1].map(r=>r.slice()),area=g.flat().reduce((s,b)=>s+(b===15?2:b?1:0),0);if(area/n>4||area/n<2)continue;
      const out=[];let t=0;
      const go=()=>{
        if(++t>400||out.length>n)return false;let x=-1,y=-1;for(let r=0;r<g.length&&x<0;r++)for(let c=0;c<g[r].length;c++)if(g[r][c]){x=c;y=r;break}
        if(x<0)return out.length===n;if(out.length===n)return false;
        const small=out.filter(o=>o.p.length===1&&o.p[0][2]!==15).length;
        for(const [k,r] of mix(PCS.flatMap((_,k)=>[0,1,2,3].map(r=>[k,r])))){if(!k&&small>1)continue;const p=turn(PCS[k],r);for(const [a,b] of p){const X0=x-a,Y0=y-b;if(!fits(g,p,X0,Y0))continue;put(g,p,X0,Y0);out.push({p,x:X0,y:Y0});if(go())return true;out.pop();put(g,p,X0,Y0)}}
        return false;
      };
      if(go())return{f,p:mix(out).map(o=>({...o,r:L<2?0:ri(4)})),L};
    }
  },
  init:d=>({k:-1,s:d.p.map(o=>({p:turn(o.p,o.r),o:null}))}),
  draw(S,d,q){
    const F=FORM[d.f],g=F[1],w=Math.max(...g.map(r=>r.length)),z=Math.min(46,Math.floor(300/w),Math.floor(172/g.length)),x0=180-w*z/2,y0=84+(172-g.length*z)/2;
    let s=T(180,80,`La silhouette : ${F[0]}`,13.500,INK)+g.map((r,y)=>r.map((b,x)=>b?H(`q-c${y}${x}`,x0+x*z,y0+y*z,z,z,P(tri(b,x0+x*z,y0+y*z,z),'#f3dfb4','stroke="#f3dfb4" stroke-width=".6"'),0):'').join('')).join('')+W(g.map((r,y)=>r.map((b,x)=>b===15?`M${x0+x*z} ${y0+y*z}h${z}v${z}h${-z}Z`:'').join('')).join(''),'#b89a68',.7,'opacity=".6" pointer-events="none"');
    s+=q.s.map((o,i)=>o.o?`<g data-h="q-p${i}"><g ${A('t-'+i,'esc-in')}>${P(shape(o.p,x0+o.o[0]*z,y0+o.o[1]*z,z),TC[i],`stroke="${TC[i]}" stroke-width="1"`)}</g></g>`:'').join('');
    const n=d.p.length,G=316/n;
    s+=q.s.map((o,i)=>{const x=22+G*i,pw=Math.max(...o.p.map(c=>c[0]))+1,ph=Math.max(...o.p.map(c=>c[1]))+1,u=17;return H('q-s'+i,(x+2).toFixed(1),266,(G-4).toFixed(1),72,R((x+2).toFixed(1),266,(G-4).toFixed(1),72,q.k===i?'#ffd36b3a':'#ffffff10',8,`stroke="${q.k===i?'#ffd36b':'#f3dfb4'}" stroke-opacity="${q.k===i?1:.25}" stroke-width="2"`)+(o.o?'':P(shape(o.p,x+G/2-pw*u/2,296-ph*u/2,u),TC[i],`stroke="${TC[i]}" stroke-width="1"`))+T((x+G/2).toFixed(1),333,i+1,11,INK))}).join('');
    return s+(d.L>1?B('q-t',40,346,134,42,'Tourner',1)+B('q-r',186,346,134,42,'Tout retirer'):B('q-r',110,346,140,42,'Tout retirer'));
  },
  left(d,q){const g=FORM[d.f][1].map(r=>r.slice());for(const o of q.s)if(o.o)put(g,o.p,o.o[0],o.o[1]);return g},
  tap(c,d,q){
    if(c==='r'){q.s.forEach(o=>{o.o=null});q.k=-1;snd('bois');return false}
    if(c==='t'){if(q.k<0){say('Choisissez d’abord une pièce, en bas.');return false}q.s[q.k].p=turn(q.s[q.k].p,1);snd('cran');return false}
    const i=+c[1];
    if(c[0]==='p'){q.s[i].o=null;q.k=i;snd('bois');say('La pièce est reprise.');return false}
    if(c[0]==='s'){if(q.s[i].o){q.s[i].o=null;q.k=i}else q.k=q.k===i?-1:i;snd('tap');if(q.k>=0)say('Touchez la case de la silhouette où la poser.');return false}
    if(q.k<0){say('Choisissez d’abord une pièce, en bas.');return false}
    const y=+c[1],x=+c[2],o=q.s[q.k],g=PZ.tangram.left(d,q),z=o.p.map(([a,b])=>[x-a,y-b]).find(([a,b])=>fits(g,o.p,a,b));
    if(!z){say('Elle ne tient pas ici'+(d.L>1?' dans ce sens.':'.'));snd('faux');return false}
    o.o=z;setFx('t-'+q.k,250);q.k=-1;snd('clef');return PZ.tangram.left(d,q).flat().every(b=>!b);
  },
  hint(d,q){const nm=(o,i)=>{const [a,b]=o.p[0];return`pièce ${i+1} : rangée ${o.y+b+1}, colonne ${o.x+a+1}`},bad_=d.p.map((o,i)=>i).filter(i=>{const s=q.s[i];return!s.o||s.o.join()!==[d.p[i].x,d.p[i].y].join()||JSON.stringify(s.p)!==JSON.stringify(d.p[i].p)});
    return['Commencez par les plus grandes pièces et par les pointes de la silhouette : peu de pièces y vont.',bad_.length?`Une place sûre, en touchant la case du haut de la pièce : ${nm(d.p[bad_[0]],bad_[0])}.`:'Tout est en place.',`Toutes les places (case la plus haute, puis la plus à gauche, de chaque pièce) : ${d.p.map(nm).join(' ; ')}.`]}
};

/* ---------- blocs coulissants : dégager la pièce dorée vers la droite ---------- */
const board=(d,p)=>{const g=new Array(d.n*d.n).fill(-1);d.b.forEach((b,i)=>{for(let k=0;k<b.l;k++)g[b.h?b.c*d.n+p[i]+k:(p[i]+k)*d.n+b.c]=i});return g};
const slides=(d,p)=>{const g=board(d,p),o=[];d.b.forEach((b,i)=>{const at_=k=>g[b.h?b.c*d.n+k:k*d.n+b.c];if(p[i]>0&&at_(p[i]-1)<0){const q=p.slice();q[i]--;o.push([[i,-1],q])}if(p[i]+b.l<d.n&&at_(p[i]+b.l)<0){const q=p.slice();q[i]++;o.push([[i,1],q])}});return o};
const out=(d,p)=>p[0]===d.n-d.b[0].l,merge=w=>{const o=[];for(const [i,s] of w){const l=o[o.length-1];if(l&&l[0]===i&&l[1]===s)l[2]++;else o.push([i,s,1])}return o};
PZ.coulisse={
  gen(L){
    const n=[5,5,6,6][L],nb=[5,6,8,9][L],lo=[4,6,8,11][L],hi=[6,9,12,99][L];
    for(let t=0;;t++){
      const d={n,b:[{h:1,c:n>>1,l:2}]},p=[ri(2)];
      for(let k=0;k<60&&d.b.length<nb;k++){const h=ri(5)<2?1:0,l=ri(3)?2:3,c=ri(n),s=ri(n-l+1);if(h&&c===n>>1)continue;const g=board(d,p);if(seqTo(l).some(j=>g[h?c*n+s+j:(s+j)*n+c]>=0))continue;d.b.push({h,c,l});p.push(s)}
      const key=x=>x.join(''),seen=new Map([[key(p),0]]),all=[p];for(const u of all){if(all.length>2500)break;for(const [,v] of slides(d,u)){const k=key(v);if(!seen.has(k)){seen.set(k,1);all.push(v)}}}
      const D=new Map(),l=all.filter(x=>out(d,x));if(!l.length)continue;l.forEach(x=>D.set(key(x),[]));
      for(const u of l){for(const [m,v] of slides(d,u)){const k=key(v);if(seen.has(k)&&!D.has(k)){D.set(k,[[m[0],-m[1]],...D.get(key(u))]);l.push(v)}}}
      const w=l.filter(x=>{const m=merge(D.get(key(x))).length;return m>=lo-(t/90|0)&&m<=hi});if(!w.length)continue;d.s=pick(w);return d;
    }
  },
  init:d=>({p:d.s.slice()}),
  draw(S,d,q,e){
    const z=Math.floor(240/d.n),x0=180-d.n*z/2-8,y0=80,f=X.fx(),o=f&&f.k==='bloc'?f.from:null,CO=['#b5653a','#8a6238','#a87a48','#74583c','#96683a','#7d5230','#b08050','#6a4a30','#9a7448'];
    let s=R(x0-8,y0-8,d.n*z+16,d.n*z+16,'#2a1a10',8,'stroke="#8a6238" stroke-width="4"')+R(x0+d.n*z,y0+d.b[0].c*z+2,16,z-4,'#ffd36b')+W(`M${x0+d.n*z+18} ${y0+(d.b[0].c+.5)*z}h16m-7 -7l7 7l-7 7`,'#ffd36b',3)+seqTo(d.n*d.n).map(i=>R(x0+i%d.n*z+1,y0+(i/d.n|0)*z+1,z-2,z-2,'#3c281a',3)).join('');
    s+=d.b.map((b,i)=>{const x=x0+(b.h?q.p[i]:b.c)*z,y=y0+(b.h?b.c:q.p[i])*z,w=(b.h?b.l:1)*z,h=(b.h?1:b.l)*z,dx=o&&o[0]===i?-o[1]*z:0;
      return `<g ${o&&o[0]===i?A('bloc','esc-glis',`transform:translate(0px,0px);--f:translate(${b.h?dx:0}px,${b.h?0:dx}px)`):''}>${R(x+2,y+2,w-4,h-4,i?CO[i%9]:U('laiton'),6,'stroke="#1c1008" stroke-width="2"')}${i?W(b.h?`M${x+10} ${y+z*.35}H${x+w-10}M${x+10} ${y+z*.65}H${x+w-10}`:`M${x+z*.35} ${y+10}V${y+h-10}M${x+z*.65} ${y+10}V${y+h-10}`,'#0003',2):at(x+w/2,y+h/2,SY.clef('#5a3508'),1.700)}${i?T(x+w/2,y+h/2+5,String.fromCharCode(64+i),14,'#fff',bold+' opacity=".75"'):''}</g>`
        +H(`q-${i}m`,x,y,b.h?w/2:w,b.h?h:h/2,'',0)+H(`q-${i}p`,b.h?x+w/2:x,b.h?y:y+h/2,b.h?w/2:w,b.h?h:h/2,'',0)}).join('');
    return s+T(180,345,'Touchez un bloc du côté où il doit glisser',12,INK)+B('q-r',110,352,140,36,'Remettre');
  },
  tap(c,d,q){
    if(c==='r'){q.p=d.s.slice();snd('bois');return false}
    const i=parseInt(c),s=c.endsWith('p')?1:-1,l=slides(d,q.p).filter(([m])=>m[0]===i),m=l.find(([m])=>m[1]===s);if(!m){say(l.length?'Il ne glisse pas de ce côté. Essayez l’autre bout.':'Ce bloc est coincé.');snd('faux');return false}
    q.p=m[1];setFx('bloc',200,m[0]);snd('bois');return out(d,q.p);
  },
  hint(d,q){const w=merge(bfs(q.p,p=>slides(d,p),p=>out(d,p),30000,p=>p.join(''))||[]),nm=([i,s,n])=>`${i?`bloc ${String.fromCharCode(64+i)}`:'pièce dorée'}, ${n} cran${s_(n)} vers ${d.b[i].h?(s>0?'la droite':'la gauche'):(s>0?'le bas':'le haut')}`;return['Regardez quel bloc barre la route de la pièce dorée, puis ce qui empêche ce bloc-là de bouger.',w.length?`Prochain déplacement : ${nm(w[0])}.`:'Glissez la pièce dorée vers la droite.',`Tous les déplacements (${w.length}) : ${w.map(nm).join(' ; ')}.`]}
};

/* ---------- pierres : aller tout droit jusqu'à la prochaine pierre, sans demi-tour, en les prenant toutes ---------- */
const DV=[[0,-1],[1,0],[0,1],[-1,0]],DN=['le haut','la droite','le bas','la gauche'];
const nextIn=(d,left,p,k)=>{let x=p%d.n,y=p/d.n|0;for(;;){x+=DV[k][0];y+=DV[k][1];if(x<0||y<0||x>=d.n||y>=d.n)return-1;const c=y*d.n+x;if(left.includes(c))return c}};
const tour=(d,p,k,left,b={n:0})=>{if(!left.length)return[];if(++b.n>40000)return null;for(let j=0;j<4;j++){if(k>=0&&j===(k+2)%4)continue;const c=nextIn(d,left,p,j);if(c<0)continue;const r=tour(d,c,j,left.filter(x=>x!==c),b);if(r)return[c,...r]}return null};
PZ.pierres={
  gen(L){
    const n=L<1?4:5,m=[6,9,11,13][L];
    for(;;){
      const d={n,w:[ri(n*n)]};let k=-1;
      for(let t=0;t<80&&d.w.length<m;t++){const j=ri(4),r=1+ri(3);if(k>=0&&j===(k+2)%4)continue;const p=d.w[d.w.length-1],x=p%n+DV[j][0]*r,y=(p/n|0)+DV[j][1]*r;if(x<0||y<0||x>=n||y>=n||d.w.includes(y*n+x))continue;d.w.push(y*n+x);k=j}
      if(d.w.length<m)continue;let ok=true,z=-1;for(let i=1;i<m&&ok;i++){const a=d.w[i-1],left=d.w.slice(i),j=[0,1,2,3].find(j=>nextIn(d,left,a,j)===d.w[i]);if(j===undefined||z>=0&&j===(z+2)%4)ok=false;z=j}
      if(!ok)continue;d.f=L<3?d.w[0]:-1;d.p=d.w.slice().sort((a,b)=>a-b);return d;
    }
  },
  init:d=>({l:d.f<0?[]:[d.f]}),
  dir(d,l){const n=l.length;if(n<2)return-1;const a=l[n-2],b=l[n-1],x=b%d.n-a%d.n,y=(b/d.n|0)-(a/d.n|0);return y<0?0:x>0?1:y>0?2:3},
  draw(S,d,q){
    const z=252/d.n,x0=54,y0=76,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],l=q.l;
    return R(x0-6,y0-4,264,260,'#cfc4a4',12,'stroke="#8a7a54" stroke-width="3"')+W(seqTo(9).map(i=>`M${x0} ${y0+14+i*28}q66 -12 126 0t126 0`).join(''),'#b8ab88',2)+(l.length>1?W('M'+l.map(c=>m(c).map(v=>v.toFixed(1)).join(' ')).join('L'),'#b3422e',4,'stroke-dasharray="7 6"'):'')
      +d.p.map(c=>{const [x,y]=m(c),k=l.indexOf(c),me=k===l.length-1&&k>=0;return H('q-'+c,(x-z/2+1).toFixed(1),(y-z/2+1).toFixed(1),(z-2).toFixed(1),(z-2).toFixed(1),`<g ${me?A('pas','esc-pop2'):''}>${E(x.toFixed(1),(y+3).toFixed(1),19,15,'#0002')}${E(x.toFixed(1),y.toFixed(1),19,15,k<0?'#6a7478':me?'#e0604c':'#a8a48c','stroke="#3a4448" stroke-width="1.500"')}</g>`+(k<0?W(`M${(x-9).toFixed(1)} ${(y-5).toFixed(1)}q8 -5 15 -1`,'#9aa6aa',2):T(x.toFixed(1),(y+5).toFixed(1),k+1,14,'#fff',bold)))}).join('')+B('q-r',110,350,140,38,'Reprendre');
  },
  tap(c,d,q){
    if(c==='r'){q.l=PZ.pierres.init(d).l;snd('bois');return false}
    const x=+c;if(q.l.includes(x)){say('Vous êtes déjà passé sur cette pierre.');return false}if(!q.l.length){q.l=[x];snd('bois');return false}
    const left=d.p.filter(p=>!q.l.includes(p)),p=q.l[q.l.length-1],k=[0,1,2,3].find(j=>nextIn(d,left,p,j)===x),o=PZ.pierres.dir(d,q.l);
    if(k===undefined){say('Avancez tout droit, jusqu’à la première pierre libre.');snd('faux');return false}if(o>=0&&k===(o+2)%4){say('Pas de demi-tour : tournez ou continuez.');snd('faux');return false}
    q.l.push(x);setFx('pas',250);snd('bois');if(left.length===1)return true;
    const r=left.filter(y=>y!==x);if(![0,1,2,3].some(j=>j!==(k+2)%4&&nextIn(d,r,x,j)>=0))say('Plus aucune pierre à portée : touchez « Reprendre ».');else say(`Encore ${r.length} pierre${s_(r.length)}.`);return false;
  },
  hint(d,q){
    const left=d.p.filter(p=>!q.l.includes(p)),p=q.l[q.l.length-1],r=q.l.length?tour(d,p,PZ.pierres.dir(d,q.l),left):null,nm=c=>`rangée ${(c/d.n|0)+1}, colonne ${c%d.n+1}`,ways=(a,l)=>{const o=[];l.reduce((x,y)=>{o.push(DN[PZ.pierres.dir(d,[x,y])]);return y},a);return o};
    return['On va toujours tout droit jusqu’à la première pierre qui reste, et l’on ne revient jamais sur ses pas. Gardez pour la fin les pierres isolées.',r?`Prochaine pierre : vers ${ways(p,r)[0]}.`:q.l.length>1?'D’ici, ce n’est plus possible : touchez « Reprendre ».':`Commencez par la pierre de la ${nm(d.w[0])}.`,r?`Allez vers ${ways(p,r).join(', ')}.`:`En partant de la ${nm(d.w[0])} : vers ${ways(d.w[0],d.w.slice(1)).join(', ')}.`];
  }
};

/* ---------- passeur : certains voyageurs ne doivent pas rester seuls ensemble ; e.who [[nom, dessin],…] ---------- */
const calm=(d,s,l)=>!d.x.some(([a,b])=>s[a]===s[b]&&s[a]!==l);
const rows=(d,{s,l})=>{const m=seqTo(d.n).filter(i=>s[i]===l),o=[[]];m.forEach((a,i)=>{o.push([a]);if(d.c>1)m.slice(i+1).forEach(b=>o.push([a,b]))});return o.map(k=>{const v=s.slice();k.forEach(i=>{v[i]=1-l});return[k,{s:v,l:1-l}]}).filter(([,t])=>calm(d,t.s,t.l))};
const ferry=(d,s)=>bfs(s,u=>rows(d,u),u=>u.s.every(x=>x)&&u.l===1);
PZ.passeur={
  gen(L,e){
    const [n,c,m,lo]=[[3,1,2,7],[4,2,3,5],[5,2,5,7],[5,2,6,7]][L];
    for(;;){const prs=mix(seqTo(n).flatMap(a=>seqTo(a).map(b=>[b,a]))).slice(0,m),d={n,c,x:prs,w:mix(seqTo(e.who.length)).slice(0,n)};if(new Set(prs.flat()).size<n)continue;const w=ferry(d,{s:seqTo(n).map(()=>0),l:0});if(w&&w.length>=lo)return d}
  },
  init:d=>({s:seqTo(d.n).map(()=>0),l:0,k:[]}),
  draw(S,d,q,e){
    const g=196/d.n,y=i=>74+g*(i+.5),nm=i=>e.who[d.w[i]][0];
    let s=R(18,72,96,200,'#4a5a34',8)+R(246,72,96,200,'#4a5a34',8)+R(114,72,132,200,'#1c4a4a')+W(seqTo(5).map(i=>`M118 ${96+i*38}q16 -9 31 0t31 0t31 0t31 0`).join(''),'#4f8a84',2,'opacity=".6"');
    const bx=q.l?214:146;s+=`<g ${A('barque','esc-glis',`transform:translate(${bx}px,172px);--f:translate(${q.l?146:214}px,172px)`)}>${P('M-32 -8H32Q26 16 0 16T-32 -8Z','#7a5230','stroke="#2a180c" stroke-width="2"')}${W('M-6 -8V-44M-6 -44Q4 -48 8 -40','#c9b48a',3)}${C(9,-36,5,'#ffe08a')}</g>`;
    s+=seqTo(d.n).map(i=>{const x=q.s[i]?294:66,o=q.k.includes(i);return H('q-'+i,x-44,(y(i)-g/2+1).toFixed(1),88,(g-2).toFixed(1),(o?R(x-44,(y(i)-g/2+1).toFixed(1),88,(g-2).toFixed(1),'#ffd36b55',8,'stroke="#ffd36b" stroke-width="2"'):'')+at(x,y(i).toFixed(1),`<g ${A('v-'+i,'esc-in')}>${e.who[d.w[i]][1]}</g>`,Math.min(1,g/46).toFixed(2)))}).join('');
    const l=d.x.map(([a,b])=>`${nm(a)} et ${nm(b)}`),r=l.length>4?[l.slice(0,2),l.slice(2,4),l.slice(4)]:l.length>2?[l.slice(0,2),l.slice(2)]:[l];
    return s+T(180,288,`Jamais seuls ensemble${d.c>1?' · deux passagers au plus':' · un passager à la fois'} :`,12,'#ffd36b',bold)+r.map((x,i)=>T(180,304+i*15,x.join(' ; '),11.300,'#f7ead0')).join('')+B('q-go',70,350,130,40,'Traverser',1)+B('q-r',210,350,94,40,'Refaire');
  },
  tap(c,d,q,e){
    const nm=i=>e.who[d.w[i]][0];
    if(c==='r'){Object.assign(q,PZ.passeur.init(d));snd('bois');return false}
    if(c==='go'){
      const v=q.s.slice();q.k.forEach(i=>{v[i]=1-q.l});const l=1-q.l,x=d.x.find(([a,b])=>v[a]===v[b]&&v[a]!==l);if(x){Object.assign(q,PZ.passeur.init(d));bad(`Catastrophe : ${nm(x[0])} et ${nm(x[1])} sont restés seuls ensemble !`);return false}
      if(q.k.length)setFx('barque',500);else setFx('barque',500);q.s=v;q.l=l;q.k=[];snd('eau');if(v.every(x=>x))return true;say(l?'Vous voilà sur l’autre rive.':'De retour sur la première rive.');return false;
    }
    const i=+c;if(q.s[i]!==q.l){say('La barque est sur l’autre rive.');snd('faux');return false}
    if(q.k.includes(i))q.k=q.k.filter(x=>x!==i);else if(q.k.length>=d.c){if(d.c===1)q.k=[i];else{say('La barque est pleine.');snd('faux');return false}}else q.k.push(i);snd('tap');return false;
  },
  hint(d,q,e){
    const w0=ferry(d,{s:q.s,l:q.l}),w=w0||ferry(d,{s:q.s.map(()=>0),l:0}),nm=(k,i)=>`${(i+(w0?q.l:0))&1?'revenir':'aller'} ${k.length?'avec '+list(k.map(j=>e.who[d.w[j]][0])):'à vide'}`;
    return['On a le droit de ramener quelqu’un qui a déjà traversé : c’est même indispensable.',`Maintenant : ${nm(w[0],0)}.`,`${w0?'':'Depuis le début : '}${w.map(nm).join(' ; ')}.`];
  }
};

/* ---------- grenouilles : deux files à croiser ; on avance d'une case ou l'on saute par-dessus une seule ---------- */
const leaps=a=>{const o=[],z=a.indexOf(0);for(const [i,v] of[[z-1,1],[z-2,1],[z+1,2],[z+2,2]])if(a[i]===v){const b=a.slice();b[z]=v;b[i]=0;o.push([i,b])}return o};
const goalG=d=>[...new Array(d.b).fill(2),0,...new Array(d.a).fill(1)].join('');
PZ.grenouilles={
  gen:L=>{const [a,b]=mix([[2,2],[3,2],[3,3],[4,3]][L]);return{a,b}},
  init:d=>({a:[...new Array(d.a).fill(1),0,...new Array(d.b).fill(2)]}),
  frog:(c,k)=>`<g transform="scale(${k} 1)">${E(0,6,17,12,c)}${W('M-12 14Q-20 18 -14 22M8 16Q12 22 18 20',c,5)}${C(8,-6,6,c)}${C(-1,-7,6,c)}${C(9,-7,2.500,'#14141a')}${C(0,-8,2.500,'#14141a')}${W('M2 4Q10 7 15 1','#0006',2)}</g>`,
  draw(S,d,q){
    const n=q.a.length,g=312/n,z=q.a.indexOf(0);
    return R(18,96,324,196,'#1c4a4a',12)+W(seqTo(5).map(i=>`M26 ${116+i*40}q20 -9 38 0t38 0t38 0t38 0t38 0t38 0t38 0t38 0`).join(''),'#4f8a84',2,'opacity=".5"')+T(100,86,'vertes : vers la droite',12,'#9be07a')+T(262,86,'brunes : vers la gauche',12,'#f0b878')
      +q.a.map((v,i)=>{const x=24+g*(i+.5),y=194+(i&1?18:-18);return H('q-'+i,(x-g/2+1).toFixed(1),y-46,(g-2).toFixed(1),92,E(x.toFixed(1),y+18,(g/2-3).toFixed(1),13,'#3f8a4a','stroke="#1d5228" stroke-width="1.500"')+(v?`<g ${A('g-'+i,'esc-pop2')}>${at(x.toFixed(1),y-4,PZ.grenouilles.frog(v===1?'#6cc04a':'#c8803c',v===1?1:-1),Math.min(1,g/40).toFixed(2))}</g>`:''))}).join('')
      +T(180,314,'Une grenouille avance d’un nénuphar,',12.500,INK)+T(180,331,'ou saute par-dessus une seule autre.',12.500,INK)+B('q-r',110,346,140,42,'Reprendre');
  },
  tap(c,d,q){
    if(c==='r'){q.a=PZ.grenouilles.init(d).a;snd('bois');return false}
    const i=+c,z=q.a.indexOf(0),m=leaps(q.a).find(x=>x[0]===i);if(!m){say(q.a[i]?'Elle ne peut pas atteindre le nénuphar libre.':'Ce nénuphar est libre.');snd('faux');return false}
    q.a=m[1];setFx('g-'+z,300);snd('eau');if(q.a.join('')===goalG(d))return true;if(!leaps(q.a).length)say('Tout le monde est bloqué : touchez « Reprendre ».');else say('Plouf.');return false;
  },
  hint(d,q){const w0=bfs(q.a,leaps,a=>a.join('')===goalG(d)),w=w0||bfs(PZ.grenouilles.init(d).a,leaps,a=>a.join('')===goalG(d));return['Évitez de mettre côte à côte deux grenouilles de la même file avant la fin : alternez les couleurs.',w0?`Touchez la grenouille du nénuphar ${w[0]+1}, en comptant depuis la gauche.`:'Plus moyen de finir : touchez « Reprendre ».',`${w0?'':'Depuis le début, '}nénuphars à toucher : ${w.map(i=>i+1).join(', ')}.`]}
};

/* ---------- intrus : toutes les potions ont leur jumelle, sauf une ; v = [forme, couleur, niveau, étiquette] ---------- */
const PC=['#e0483c','#f4d03c','#4ab86a','#4a86e0','#a060d8'],PS=['lune','soleil','etoile','oeil','feu'],FL=['M-6 -22H6V-9Q17 -4 17 8Q17 22 0 22T-17 8Q-17 -4 -6 -9Z','M-6 -22H6V-10L18 20Q18 22 16 22H-16Q-18 22 -18 20L-6 -10Z','M-6 -22H6V-12H14V22H-14V-12H-6Z'];
const potion=v=>P(FL[v[0]],'#e6f6fb','opacity=".25"')+`<g clip-path="url(#esc-fl${v[0]})">${R(-20,[10,0,-10][v[2]],40,34,PC[v[1]])}</g>`+P(FL[v[0]],'none','stroke="#f3dfb4" stroke-width="2"')+R(-8,-28,16,7,'#8a5a34',2)+C(0,9,8,'#f6efdc')+at(0,9,SY[PS[v[3]]]('#3a2412'),.72);
X.sprite(FL.map((p,i)=>`<clipPath id="esc-fl${i}"><path d="${p}"/></clipPath>`).join(''));
PZ.intrus={
  potion,
  gen(L){
    const n=[4,5,6,7][L],R0=[2,2,3,3][L];
    return{r:seqTo(R0).map(()=>{
      const o=[],has=x=>o.some(y=>y.join()===x.join()),c0=ri(5),v=()=>L<2?[ri(3),ri(5),ri(3),ri(5)]:[ri(3),(c0+ri(2))%5,ri(3),ri(L>2?3:4)];o.push(v());
      while(o.length<n+1){let x=v();if(L&&ri(3)){x=pick(o).slice();const k=ri(4);x[k]=v()[k]}if(!has(x))o.push(x)}
      const l=mix([...o.slice(1),...o.slice(1),o[0]].map(x=>x.slice()));return{l,a:l.findIndex(x=>x.join()===o[0].join())};
    })};
  },
  init:()=>({i:0}),
  draw(S,d,q){
    const l=d.r[q.i].l,per=l.length>12?5:l.length>9?4:3,nr=Math.ceil(l.length/per),g=308/per,h=262/nr,k=Math.min(1.300,(h-6)/56,(g-6)/42);
    return T(180,82,'Chaque potion a sa jumelle… sauf une',13.500,INK)+`<g ${A('serie','esc-in')}>`+l.map((v,i)=>{const r=i/per|0,m=Math.min(per,l.length-r*per),x=180+(i%per-(m-1)/2)*g,y=92+h*(r+.5);return H('q-'+i,(x-g/2+2).toFixed(1),(y-h/2+2).toFixed(1),(g-4).toFixed(1),(h-4).toFixed(1),R((x-g/2+2).toFixed(1),(y-h/2+2).toFixed(1),(g-4).toFixed(1),(h-4).toFixed(1),'#ffffff0e',8)+at(x.toFixed(1),(y+3).toFixed(1),potion(v),k.toFixed(2)))}).join('')+'</g>'+d.r.map((_,i)=>C(180+(i-(d.r.length-1)/2)*24,374,7,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('');
  },
  tap(c,d,q){const r=d.r[q.i];if(+c===r.a){q.i++;setFx('serie',400);snd('prise');if(q.i===d.r.length){q.i--;return true}say('C’est bien elle. Étagère suivante.');return false}q.i=0;const j=r.l.findIndex((v,i)=>i!==+c&&v.join()===r.l[+c].join());bad(`Celle-ci a une jumelle${j>=0?', un peu plus loin':''}. On reprend à la première étagère.`);return false},
  hint(d,q){const r=d.r[q.i],v=r.l[r.a];return['Quatre détails comptent : la forme de la fiole, sa couleur, le niveau du liquide et le signe de l’étiquette. Regroupez d’abord par couleur et par forme.',`L’étiquette de l’intruse porte ${['une lune','un soleil','une étoile','un œil','une flamme'][v[3]]}, et la potion est ${['rouge','jaune','verte','bleue','violette'][v[1]]}.`,`C’est la potion numéro ${r.a+1}, en comptant ligne par ligne.`]}
};

/* ---------- atterrissages : chaque avion occupe la piste, les autres attendent avec leur carburant ---------- */
const PLA=['AF 214','KL 87','IB 503','LH 91','BA 442','SR 16','TP 730'],permsA=a=>a.length<2?[a]:a.flatMap((x,i)=>permsA([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const times=(d,o)=>{let t=0;const r=[];for(const i of o){r.push(t);if(t>d.a[i].f)return{r,ko:i};t+=d.a[i].r+(d.a[i].h?2:0)}return{r}};
PZ.atterrissage={
  gen(L){
    const n=[4,4,5,5][L];
    for(;;){
      const w=mix(seqTo(7)).slice(0,n),d={a:w.map(k=>({k,f:0,r:2+ri(5),h:L>1&&!ri(3)?1:0}))};if(L>1&&!d.a.some(x=>x.h))continue;const o=mix(seqTo(n));let t=0;for(const i of o){d.a[i].f=t+ri(L<1?5:4);t+=d.a[i].r+(d.a[i].h?2:0)}
      const ok=permsA(seqTo(n)).filter(p=>times(d,p).ko===undefined),fu=seqTo(n).sort((a,b)=>d.a[a].f-d.a[b].f||d.a[a].r-d.a[b].r);if(ok.length>[3,2,2,1][L]||new Set(d.a.map(x=>x.f)).size<n)continue;if(L&&times(d,fu).ko===undefined)continue;d.w=ok[0];return d;
    }
  },
  init:()=>({l:[]}),
  draw(S,d,q){
    const n=d.a.length,g=250/n,{r}=times(d,q.l),e=q.l.length?r[r.length-1]+d.a[q.l[q.l.length-1]].r+(d.a[q.l[q.l.length-1]].h?2:0):0;
    return T(180,82,`Piste libre à ${e} min`,14.500,'#ffd36b',bold)+d.a.map((a,i)=>{const y=92+g*i,k=q.l.indexOf(i),x0=112,u=200/34;return H('q-'+i,20,y,320,g-5,R(20,y,320,g-5,k<0?'#ffffff12':'#4fb36a33',8,'stroke="#f3dfb4" stroke-opacity=".3" stroke-width="1.500"')+`<g ${A('a-'+i,'esc-in')}>${at(42,y+g/2-3,P('M-16 2L14 -3Q18 -3 16 1L-14 7ZM-4 0L-10 -13H-5L5 -1ZM-15 2L-19 -6H-15L-9 1Z',a.h?'#ffb347':'#e4edf2'),a.h?1.150:.9)}</g>`+L_(66,y+g/2-6,PLA[a.k],13,'#fff',bold)+L_(66,y+g/2+10,a.h?'gros porteur':'',10.500,'#ffb347')+L_(136,y+g/2-6,`carburant : ${a.f} min`,12.500,a.f<6?'#ff9a8a':INK)+L_(136,y+g/2+11,`occupe la piste ${a.r} min${a.h?' + 2':''}`,12,'#cdbb92')+(k<0?'':C(318,y+g/2-3,13,'#4fb36a')+T(318,y+g/2+2,k+1,14,'#fff',bold)),8)}).join('')+B('q-r',110,350,140,38,'Recommencer');
  },
  tap(c,d,q){
    if(c==='r'){q.l=[];snd('tap');return false}
    const i=+c;if(q.l.includes(i))return false;q.l.push(i);const t=times(d,q.l);if(t.ko!==undefined){q.l=[];bad(`${PLA[d.a[i].k]} n’a plus de carburant à ce moment-là : il se déroute. On reprend tout.`);return false}
    setFx('a-'+i,300);snd('vapeur');if(q.l.length===d.a.length)return true;say(`${PLA[d.a[i].k]} se pose.`);return false;
  },
  hint:(d,q)=>['Le moins de carburant ne passe pas toujours en premier : un avion qui occupe peu la piste peut se glisser avant.'+(d.a.some(a=>a.h)?' Après un gros porteur, il faut deux minutes de plus.':''),`Le premier à poser : ${PLA[d.a[d.w[0]].k]}.`,`Dans l’ordre : ${d.w.map(i=>PLA[d.a[i].k]).join(', ')}.`]
};

/* ---------- cap et distance : guider un avion entre les orages, en peu d'ordres ; le vent pousse après chaque ordre ---------- */
const GR=9,CP=[['N',0,-1],['NE',1,-1],['E',1,0],['SE',1,1],['S',0,1],['SO',-1,1],['O',-1,0],['NO',-1,-1]],CPN=['nord','nord-est','est','sud-est','sud','sud-ouest','ouest','nord-ouest'];
const fly=(d,p,h,n)=>{let x=p%GR,y=p/GR|0;const tr=[p];const go=(a,b)=>{x+=a;y+=b;if(x<0||y<0||x>=GR||y>=GR)return false;tr.push(y*GR+x);return!d.o.includes(y*GR+x)};for(let i=0;i<n;i++)if(!go(CP[h][1],CP[h][2]))return{tr,ko:true};if(d.v&&y*GR+x!==d.e&&!go(CP[d.v-1][1],CP[d.v-1][2]))return{tr,ko:true};return{tr,p:y*GR+x}};
const course=(d,p)=>bfs(p,u=>CP.flatMap((_,h)=>[1,2,3,4].map(n=>[[h,n],fly(d,u,h,n)])).filter(x=>!x[1].ko).map(([m,f])=>[m,f.p]),u=>u===d.e);
PZ.cap={
  gen(L){for(;;){const c=mix(seqTo(GR*GR)),d={s:c[0],e:c[1],o:c.slice(2,2+[12,18,20,26][L]),v:L<2?0:1+2*ri(4)};const w=course(d,d.s);if(!w||w.length<[2,3,3,4][L]||w.length>[3,3,4,5][L])continue;d.m=w.length+(L<2?1:0);return d}},
  init:d=>({p:d.s,h:-1,n:1,k:0,t:[d.s]}),
  draw(S,d,q){
    const z=25,x0=18,y0=80,m=c=>[x0+(c%GR+.5)*z,y0+((c/GR|0)+.5)*z],[ex,ey]=m(d.e),[px,py]=m(q.p),fl=q.h<0?2:q.h;
    let s=R(x0-4,y0-4,GR*z+8,GR*z+8,'#07201a',6,'stroke="#5f7d70" stroke-width="2.500"')+W(seqTo(GR+1).map(i=>`M${x0+i*z} ${y0}V${y0+GR*z}M${x0} ${y0+i*z}H${x0+GR*z}`).join(''),'#2f6a50',.8,'opacity=".7"')+d.o.map(c=>{const [x,y]=m(c);return C(x-4,y,6.500,'#6a7a88')+C(x+4,y-1,7.500,'#7d8d9b')+W(`M${x+1} ${y+3}l-3 5h4l-3 5`,'#ffd36b',1.600)}).join('');
    s+=R(ex-4,ey-11,8,22,'#e4edf2',1)+W(`M${ex} ${ey-8}V${ey+8}`,'#07201a',1.500,'stroke-dasharray="3 3"')+C(ex,ey,12,'none','stroke="#7dff9a" stroke-width="2"');
    if(q.t.length>1)s+=W('M'+q.t.map(c=>m(c).join(' ')).join('L'),'#7dffb0',1.800,'stroke-dasharray="3 4"');
    s+=at(px,py,`<g ${A('avion','esc-pop2')}><g transform="rotate(${fl*45})">${P('M0 -12Q3 -8 3 -3L12 4V7L3 4L2 9L5 12H-5L-2 9L-3 4L-12 7V4L-3 -3Q-3 -8 0 -12Z','#ffb347','stroke="#3a2208" stroke-width="1"')}</g></g>`);
    const bt=(id,x,y,t,o)=>H('q-'+id,x,y,31,31,R(x,y,30,31,o?U('laiton'):'#ffffff1c',7,'stroke="#f3dfb4" stroke-opacity=".35"')+T(x+15,y+20.5,t,12,o?'#3a2208':INK,bold),7);
    s+=T(296,86,'Cap',12,INK)+[[7,0,0],[0,1,0],[1,2,0],[6,0,1],[2,2,1],[5,0,2],[4,1,2],[3,2,2]].map(([h,a,b])=>bt('h'+h,249+a*32,92+b*33,CP[h][0],q.h===h)).join('')+T(296,206,'Distance',12,INK)+[1,2,3,4].map(n=>bt('n'+n,265+((n-1)&1)*33,212+(n>2?33:0),n,q.n===n)).join('');
    if(d.v)s+=T(296,292,`Vent : ${CPN[d.v-1]}`,12,'#8fd4ff',bold);
    return s+T(180,328,`Ordre ${Math.min(q.k+1,d.m)} sur ${d.m}${d.v?' · le vent pousse d’une case après chaque ordre':''}`,d.v?11.300:12.500,INK)+B('q-go',40,342,170,44,'Transmettre',1)+B('q-r',222,342,100,44,'Refaire');
  },
  tap(c,d,q){
    if(c==='r'){Object.assign(q,PZ.cap.init(d));snd('tap');return false}
    if(c[0]==='h'){q.h=+c[1];snd('cran');return false}if(c[0]==='n'){q.n=+c[1];snd('cran');return false}
    if(q.h<0){say('Choisissez un cap et une distance.');return false}
    const f=fly(d,q.p,q.h,q.n);if(f.ko){Object.assign(q,PZ.cap.init(d));bad('L’avion entre dans un orage ou sort du radar ! On reprend l’approche.');return false}
    q.p=f.p;q.t=[...q.t,...f.tr.slice(1)];q.k++;setFx('avion',350);snd('tap');if(q.p===d.e)return true;if(q.k>=d.m){Object.assign(q,PZ.cap.init(d));bad('Trop d’ordres : le pilote remet les gaz. On reprend l’approche.');return false}say(`Cap au ${CPN[q.h]}, ${q.n} case${s_(q.n)}. Reçu.`);return false;
  },
  hint(d,q){const w0=course(d,q.p),ok=w0&&w0.length+q.k<=d.m,w=ok?w0:course(d,d.s),nm=([h,n])=>`cap ${CPN[h]}, ${n}`;return['Les diagonales comptent aussi, et vont plus loin.'+(d.v?' Ajoutez au bout de chaque ordre la case de vent, et vérifiez qu’elle n’est pas dans un orage. Arrivé sur la piste, l’avion ne dérive plus.':''),ok?`Prochain ordre : ${nm(w[0])}.`:'D’ici, il ne reste plus assez d’ordres : touchez « Refaire ».',`${ok?'':'Depuis le départ : '}${w.map(nm).join(' ; ')}.`]}
};

/* ---------- bagages aux rayons X : retrouver ce que contient une valise ---------- */
const OBJ=[
  ['une clé',P('M-26 0A9 9 0 1 1 -9 4H22V13H15V8H10V15H4V8H-9A9 9 0 0 1 -26 0ZM-21 0A4 4 0 1 0 -13 0A4 4 0 1 0 -21 0Z','C','fill-rule="evenodd"')],
  ['des ciseaux',P('M-6 2L16 -26L20 -22L2 6ZM6 2L-16 -26L-20 -22L-2 6Z','C')+C(-9,14,9,'none','stroke="C" stroke-width="5"')+C(9,14,9,'none','stroke="C" stroke-width="5"')],
  ['un parapluie',P('M-28 0Q-24 -26 0 -26T28 0Q21 -6 14 0Q7 -6 0 0Q-7 -6 -14 0Q-21 -6 -28 0Z','C')+W('M0 -2V20Q0 27 -6 27T-12 21','C',4)],
  ['des lunettes',C(-14,0,11,'none','stroke="C" stroke-width="5"')+C(14,0,11,'none','stroke="C" stroke-width="5"')+W('M-4 -2Q0 -6 4 -2','C',4)],
  ['une bouteille',P('M-5 -28H5V-14Q12 -10 12 0V26H-12V0Q-12 -10 -5 -14Z','C')],
  ['un marteau',P('M-22 -24H16L22 -16V-10H-22Z','C')+R(-4,-12,8,40,'C',2)],
  ['un appareil photo',P('M-26 -14H-12L-7 -21H7L12 -14H26V18H-26ZM-10 2A10 10 0 1 0 10 2A10 10 0 1 0 -10 2Z','C','fill-rule="evenodd"')],
  ['une tasse',P('M-18 -16H12V8Q12 18 -3 18T-18 8Z','C')+W('M12 -10Q24 -10 24 -2T12 6','C',4.500)],
  ['une chaussure',P('M-24 -16H-8Q-4 -2 10 0Q26 2 26 14H-24ZM-24 16H26V21H-24Z','C')],
  ['un réveil',C(0,2,18,'none','stroke="C" stroke-width="6"')+W('M0 -8V2L8 7M-13 -20L-20 -13M13 -20L20 -13M-11 18L-16 26M11 18L16 26','C',4.500)],
  ['une étoile de mer',P(X.star(27,5,.42),'C')],['un livre',P('M-20 -26H20V26H-20ZM-14 -20V20H-10V-20Z','C','fill-rule="evenodd"')]
];
const obj=(i,c)=>OBJ[i][1].replace(/"C"/g,`"${c}"`);
PZ.bagages={
  gen(L){
    const R0=[2,3,3,4][L],m=[3,3,4,4][L];
    return{r:seqTo(R0).map(()=>{
      const a=mix(seqTo(12)).slice(0,m),o=[a];while(o.length<4){const x=pick(o).slice();x[ri(m)]=ri(12);if(L<1)x[ri(m)]=ri(12);const k=x.slice().sort((p,q)=>p-q).join();if(new Set(x).size===m&&!o.some(y=>y.slice().sort((p,q)=>p-q).join()===k))o.push(x)}
      const l=mix(o);return{l,a:l.indexOf(a),t:a.map((_,i)=>{const an=i/m*6.283+ri(10)/10,rr=L<1?34:24;return[Math.round(Math.cos(an)*rr*1.500),Math.round(Math.sin(an)*rr*.8),ri(12)*30,1.100+ri(4)/10]})};
    })};
  },
  init:()=>({i:0}),
  draw(S,d,q){
    const r=d.r[q.i],a=r.l[r.a];
    return R(150,68,60,16,'none',6,'stroke="#8fd4ff" stroke-width="5"')+R(78,80,204,128,'#041018',16,'stroke="#8fd4ff" stroke-width="4"')+`<g ${A('valise','esc-in')}>`+a.map((o,i)=>{const [x,y,g,k]=r.t[i];return `<g opacity=".62" transform="translate(${180+x} ${144+y}) rotate(${g}) scale(${k})">${obj(o,['#ff9a3c','#5fd48a','#5ab4ff','#ff9a3c','#5fd48a'][i])}</g>`}).join('')+'</g>'
      +r.l.map((l,i)=>H('q-'+i,20,216+i*35,320,33,R(20,216+i*35,320,33,'#ffffff14',7,'stroke="#f3dfb4" stroke-opacity=".3" stroke-width="1.500"')+(t=>T(180,216+i*35+21,t,fz(t,13.500,306),'#f7ead0'))(l.slice().sort((p,q)=>p-q).map(o=>OBJ[o][0].replace(/^(une?|des) /,'')).join(' · ')),7)).join('')+d.r.map((_,i)=>C(180+(i-(d.r.length-1)/2)*24,372,7,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('');
  },
  tap(c,d,q){if(+c===d.r[q.i].a){q.i++;setFx('valise',400);snd('clef');if(q.i===d.r.length){q.i--;return true}say('Bagage identifié. Au suivant.');return false}q.i=0;bad('Ce n’est pas ce que montre l’écran. On reprend au premier bagage.');return false},
  hint(d,q){const r=d.r[q.i],a=r.l[r.a],k=a.filter(o=>r.l.some((l,i)=>i!==r.a&&!l.includes(o)));return['Les listes se ressemblent : repérez l’objet qui change de l’une à l’autre, puis cherchez-le à l’écran. Les objets sont tournés dans tous les sens.',`Il y a bien ${OBJ[k[0]===undefined?a[0]:k[0]][0]}.`,`C’est la liste numéro ${r.a+1} : ${list(a.map(o=>OBJ[o][0]))}.`]}
};

/* ---------- dé : le faire rouler jusqu'à la case marquée, avec la bonne face dessus ; état [case, dessus, haut, droite] ---------- */
const PIP=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]];
const face=(v,z,c='#fbf6ea')=>R(-z/2,-z/2,z,z,c,z*.18,'stroke="#0006" stroke-width="1.500"')+PIP[v].map(([x,y])=>C((x*z*.26).toFixed(1),(y*z*.26).toFixed(1),(z*.095).toFixed(1),v===1?'#c8281e':'#1c1c22')).join('');
const rollD=(d,[p,t,n,e],k)=>{const x=p%d.n+DV[k][0],y=(p/d.n|0)+DV[k][1],c=y*d.n+x;if(x<0||y<0||x>=d.n||y>=d.n||d.x.includes(c))return null;return[c,...(k===0?[7-n,t,e]:k===1?[7-e,n,t]:k===2?[n,7-t,e]:[e,n,7-t])]};
const rollTo=(d,s)=>bfs(s,u=>[0,1,2,3].map(k=>[k,rollD(d,u,k)]).filter(x=>x[1]),u=>u[0]===d.e&&u[1]===d.f,60000,u=>u.join());
PZ.de={
  gen(L){const n=[3,4,4,5][L];for(;;){const c=mix(seqTo(n*n)),t=1+ri(6);let a;do a=1+ri(6);while(a===t||a===7-t);const o=[1,2,3,4,5,6].filter(v=>v!==t&&v!==7-t&&v!==a&&v!==7-a),d={n,s:[c[0],t,a,pick(o)],e:c[1],f:1+ri(6),x:c.slice(2,2+[0,2,3,6][L])},w=rollTo(d,d.s);if(w&&w.length>=[3,5,7,9][L]&&w.length<=[5,7,10,14][L])return d}},
  init:d=>({s:d.s.slice()}),
  draw(S,d,q){
    const z=Math.floor(216/d.n),x0=22,y0=78,m=c=>[x0+(c%d.n+.5)*z,y0+((c/d.n|0)+.5)*z],[p,t,n,e]=q.s,f=X.fx(),o=f&&f.k==='de'?m(f.from):m(p),a=m(p),[ex,ey]=m(d.e);
    let s=R(x0-5,y0-5,d.n*z+10,d.n*z+10,'#0f4a34',8,'stroke="#d9a441" stroke-width="2.500"')+seqTo(d.n*d.n).map(c=>{const [x,y]=m(c);return R(x-z/2+1.5,y-z/2+1.5,z-3,z-3,d.x.includes(c)?'#0a1a14':'#1f7a58',4)}).join('')+at(ex,ey,R(-z/2+3,-z/2+3,z-6,z-6,'none',5,'stroke="#ffd36b" stroke-width="3" stroke-dasharray="6 4"')+`<g opacity=".55">${face(d.f,z*.6,'#ffd36b')}</g>`);
    s+=`<g ${A('de','esc-glis',`transform:translate(${a[0]}px,${a[1]}px);--f:translate(${o[0]}px,${o[1]}px)`)}>${face(t,z*.72)}</g>`;
    const cx=296;s+=T(cx,86,'À obtenir',12,INK)+at(cx,112,face(d.f,38,'#ffd36b'));
    if(S.p.L<2)s+=T(cx,150,'Le dé, à plat',12,INK)+at(cx,206,face(t,32)+at(0,-31,face(n,26,'#d8d0bc'))+at(0,31,face(7-n,26,'#d8d0bc'))+at(31,0,face(e,26,'#d8d0bc'))+at(-31,0,face(7-e,26,'#d8d0bc')))+T(cx,268,`dessous : ${7-t}`,12.500,INK);
    else s+=T(cx,150,'Le dé, de biais',12,INK)+`<g transform="translate(${cx} 206)"><g transform="matrix(.9 -.45 .9 .45 0 -26)">${face(t,34)}</g><g transform="matrix(.9 .45 0 1 -15.300 6)">${face(7-n,34,'#e4dcc8')}</g><g transform="matrix(.9 -.45 0 1 15.300 6)">${face(e,34,'#c9c0a8')}</g></g>`+T(cx,262,'faces visibles :',10,INK)+T(cx,275,'dessus, avant',10,INK)+T(cx,288,'et droite',10,INK);
    return s+[[3,'←'],[0,'↑'],[2,'↓'],[1,'→']].map(([k,l],i)=>B('q-'+k,24+i*60,312,54,44,l)).join('')+B('q-r',268,312,72,44,'Refaire')+T(180,378,'Deux faces opposées font toujours 7',12,INK);
  },
  tap(c,d,q){if(c==='r'){q.s=d.s.slice();snd('bois');return false}const v=rollD(d,q.s,+c);if(!v){say('Le dé ne peut pas rouler par là.');snd('faux');return false}setFx('de',260,q.s[0]);q.s=v;snd('bois');if(v[0]===d.e&&v[1]===d.f)return true;if(v[0]===d.e)say(`Bonne case, mais le dé montre ${v[1]} au lieu de ${d.f}.`);return false},
  hint(d,q){const w=rollTo(d,q.s)||[],N=['en haut','à droite','en bas','à gauche'];return['Avant la dernière poussée, la face voulue doit être du côté opposé au mouvement. Préparez-la en tournant autour de la case.',`Prochaine poussée : ${N[w[0]]}.`,`Toutes les poussées (${w.length}) : ${w.map(k=>N[k]).join(', ')}.`]}
};

/* ---------- cartes : trouver celle qui manque dans la suite ; carte = [valeur 1 à 13, couleur 0 à 3] ---------- */
const SU=['cœur','trèfle','carreau','pique'],VA=v=>v===1?'A':v>10?['V','D','R'][v-11]:String(v),VN=v=>v===1?'as':v>10?['valet','dame','roi'][v-11]:String(v);
const suit=(s,c)=>s===0?P('M0 9L-9 0Q-12 -8 -5 -9Q-1 -9 0 -4Q1 -9 5 -9Q12 -8 9 0Z',c):s===2?P('M0 -11L8 0L0 11L-8 0Z',c):s===1?C(0,-5,4.600,c)+C(-5.500,2,4.600,c)+C(5.500,2,4.600,c)+P('M-1.500 0H1.500L4 10H-4Z',c):P('M0 -11L9 1Q11 8 4 7L1.500 5L4 11H-4L-1.500 5L-4 7Q-11 8 -9 1Z',c);
const SC_=s=>s%2?'#1c1c22':'#c8281e';
PZ.cartes={
  gen(L){
    const R0=[2,2,3,3][L];
    return{r:seqTo(R0).map(()=>{for(;;){
      const m=L>2?7:6,v=[],a=(1+ri(3))*(ri(2)?1:-1),b=(1+ri(3))*(ri(2)?1:-1),v0=1+ri(13),v1=1+ri(13),so=mix([0,1,2,3]).slice(0,L<1?2:L<2?3:pick([3,4]));
      for(let i=0;i<m;i++)v.push(L<2?v0+i*a:L<3?v0+Math.ceil(i/2)*a+(i>>1)*b:i&1?v1+(i>>1)*b:v0+(i>>1)*a);
      if(v.some(x=>x<1||x>13)||L===2&&(a===b||a===-b)||L>2&&(a===b||v1===v0))continue;const c=v.map((x,i)=>[x,so[i%so.length]]),k=L<1?m-1:m-1-ri(3);
      const gr=x=>x>0?`plus ${x}`:`moins ${-x}`,t=(L<2?`Les valeurs font toujours ${gr(a)}`:L<3?`Les valeurs font ${gr(a)}, puis ${gr(b)}, et ainsi de suite`:`Deux suites sont mêlées : une carte sur deux fait ${gr(a)}, les autres ${gr(b)}`)+` ; les couleurs se répètent : ${so.map(s=>SU[s]).join(', ')}.`;
      return{c,k,t};
    }})};
  },
  init:()=>({i:0,v:1,s:0}),
  draw(S,d,q){
    const r=d.r[q.i],n=r.c.length,g=316/n,w=g-5;
    return R(18,84,324,96,'#0f4a34',10,'stroke="#d9a441" stroke-width="2"')+`<g ${A('donne','esc-in')}>`+r.c.map(([v,s],i)=>{const x=22+g*(i+.5);return i===r.k?R((x-w/2).toFixed(1),100,w.toFixed(1),64,'none',5,'stroke="#ffd36b" stroke-width="2.500" stroke-dasharray="6 4"')+T(x.toFixed(1),141,'?',26,'#ffd36b',bold):R((x-w/2).toFixed(1),100,w.toFixed(1),64,'#fdfaf0',5,'stroke="#0006"')+T(x.toFixed(1),124,VA(v),20,SC_(s),bold)+at(x.toFixed(1),146,suit(s,SC_(s)),.95)}).join('')+'</g>'
      +R(146,196,68,94,'#fdfaf0',8,'stroke="#d9a441" stroke-width="3"')+`<g ${A('val','esc-chiffre')}>${T(180,232,VA(q.v),30,SC_(q.s),bold)}${at(180,262,suit(q.s,SC_(q.s)),1.500)}</g>`+B('q-m',70,218,62,48,'−')+B('q-p',228,218,62,48,'+')
      +[0,1,2,3].map(s=>H('q-s'+s,60+s*61,300,56,40,R(60+s*61,300,56,40,q.s===s?'#fdfaf0':'#fdfaf0aa',8,q.s===s?'stroke="#ffd36b" stroke-width="3"':'')+at(88+s*61,320,suit(s,SC_(s)),1.150))).join('')+B('q-ok',110,348,140,40,'Poser la carte',1)+d.r.map((_,i)=>C(284+i*20,370,6,i<q.i?'#ffd36b':'#ffffff22','stroke="#f3dfb4" stroke-width="1.500"')).join('');
  },
  tap(c,d,q){
    if(c==='m'||c==='p'){q.v=(q.v+(c==='p'?0:11))%13+1;setFx('val',180);snd('cran');return false}if(c[0]==='s'){q.s=+c[1];snd('cran');return false}
    const r=d.r[q.i],[v,s]=r.c[r.k];if(q.v===v&&q.s===s){q.i++;setFx('donne',400);snd('prise');if(q.i===d.r.length){q.i--;return true}say('Bien vu. Donne suivante.');return false}
    q.i=0;bad(q.v===v?'La valeur est bonne, pas la couleur. On reprend à la première donne.':q.s===s?'La couleur est bonne, pas la valeur. On reprend à la première donne.':'Ce n’est pas cette carte. On reprend à la première donne.');return false;
  },
  hint(d,q){const r=d.r[q.i],[v,s]=r.c[r.k];return['Séparez les valeurs et les couleurs : elles suivent chacune leur règle. L’as vaut 1, le valet 11, la dame 12 et le roi 13.',r.t,`La carte : ${VN(v)} de ${SU[s]}.`]}
};

/* ---------- nim : prendre des jetons à tour de rôle, le dernier pris gagne ; e.foe nom de l'adversaire ---------- */
const safe=(d,h)=>d.h.length<2?h[0]%(d.m+1)===0:h.reduce((a,b)=>a^b,0)===0; /* vrai : celui qui doit jouer va perdre */
const plays=(d,h)=>h.flatMap((x,i)=>seqTo(Math.min(x,d.m)).map(k=>{const v=h.slice();v[i]-=k+1;return[i,k+1,v]})),good=(d,h)=>plays(d,h).find(p=>safe(d,p[2]));
PZ.nim={
  gen(L){for(;;){const d=L<1?{h:[9+ri(5)],m:3}:L<2?{h:[14+ri(6)],m:3+ri(2)}:L<3?{h:[2+ri(5),2+ri(5)],m:9}:{h:[2+ri(3),3+ri(3),4+ri(4)],m:9};if(!safe(d,d.h)&&(d.h.length<3||new Set(d.h).size>2))return d}},
  init:d=>({h:d.h.slice(),i:0}),
  draw(S,d,q,e){
    const n=d.h.length,one=n<2,jet=(x,y,c)=>E(x,y+3,15,6,'#0005')+E(x,y,15,6,c,'stroke="#fff" stroke-width="1.500" stroke-dasharray="5 3"')+E(x,y,9,3.200,'#0002');
    let s=R(18,76,324,190,'#0f4a34',12,'stroke="#d9a441" stroke-width="2.500"');
    if(one)s+=seqTo(q.h[0]).map(i=>at(48+(i%7)*44,126+(i/7|0)*50,C(0,0,17,['#c8281e','#2f5fa8','#e8a93c'][i%3],'stroke="#fff" stroke-width="2.500" stroke-dasharray="7 4"')+C(0,0,9,'#0002'))).join('')+T(180,96,`${q.h[0]} jeton${s_(q.h[0])}`,14,INK,bold);
    else s+=q.h.map((h,j)=>{const x=180+(j-(n-1)/2)*96;return H('q-h'+j,x-44,84,88,174,(q.i===j?R(x-44,84,88,174,'#ffd36b26',8,'stroke="#ffd36b" stroke-width="2"'):'')+seqTo(h).map(k=>jet(x,232-k*15,['#c8281e','#2f5fa8','#e8a93c'][j])).join('')+T(x,104,h,18,INK,bold))}).join('');
    const mx=one?d.m:Math.min(7,Math.max(...d.h)),g=312/mx;
    return s+T(180,286,one?`De 1 à ${d.m} jetons à la fois. Le dernier pris gagne.`:'Une seule pile à la fois. Le dernier jeton pris gagne.',12,INK)+seqTo(mx).map(k=>k<q.h[q.i]?B('q-t'+(k+1),+(26+g*k).toFixed(1),296,+(g-5).toFixed(1),44,`${one&&mx<5?'Prendre ':''}${k+1}`,1):'').join('')+B('q-r',110,350,140,38,'Recommencer');
  },
  tap(c,d,q,e){
    if(c==='r'){Object.assign(q,PZ.nim.init(d));snd('bois');return false}
    if(c[0]==='h'){q.i=+c[1];snd('tap');return false}
    const k=+c.slice(1);if(k>q.h[q.i]||k>d.m)return false;q.h[q.i]-=k;snd('prise');if(q.h.every(x=>!x))return true;
    const m=good(d,q.h)||pick(plays(d,q.h).filter(p=>p[1]<=2));q.h=m[2];const foe=e.foe||'Le croupier';
    if(q.h.every(x=>!x)){Object.assign(q,PZ.nim.init(d));bad(`${foe} prend le dernier jeton et sourit. Nouvelle manche.`);return false}
    if(!q.h[q.i])q.i=q.h.findIndex(x=>x);say(`${foe} prend ${m[1]} jeton${s_(m[1])}${d.h.length>1?`, pile ${m[0]+1}`:''}.`);return false;
  },
  hint(d,q){const g=good(d,q.h);return[d.h.length<2?`Laissez toujours à l’adversaire un multiple de ${d.m+1} : quoi qu’il prenne, vous complétez à ${d.m+1}.`:d.h.length<3?'Avec deux piles, laissez-les toujours égales, puis imitez l’adversaire dans l’autre pile.':'Quand il reste deux piles égales, la troisième est à prendre en entier. Sinon, cherchez à laisser 1, 2 et 3, ou 1, 4 et 5, ou 2, 4 et 6.',g?`Prenez ${g[1]} jeton${s_(g[1])}${d.h.length>1?` dans la pile ${g[0]+1}`:''}.`:'Cette position est perdue si l’adversaire joue bien : touchez « Recommencer ».']}
};
})();
