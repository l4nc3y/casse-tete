/* Casse-tête : Mots mêlés (jeux de lettres). Une grille par thème, sélection au doigt en ligne droite.
   p = {w, h, diag, th, g:[lettres], words:[{t: mot affiché, n: sans accent, c: case de départ, dr, dk}], sur:{t, cells}|null} ;
   S.st = {f:[numéros des mots trouvés, dans l'ordre]}. Listes composées pour ce jeu à partir de mots courants. */
(()=>{
let CT,sel=null,anc=null,fresh=null,lastT=-1; /* sélection en cours, première lettre touchée, mot qui vient d'être trouvé, dernier thème */
const range=n=>Array.from({length:n},(_,i)=>i);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const rev=t=>t.split('').reverse().join('');
const MINL=4,MAXL=11,U=100;

/* ---------- thèmes ---------- */
const RAW=[
['Au jardin','râteau arrosoir bêche brouette semis terreau haie pelouse tulipe rosier compost allée sécateur graine potager massif bordure treille serre pivoine muguet tondeuse'],
['En cuisine','casserole poêle fouet louche passoire couteau four marmite spatule râpe saladier tablier assiette bouilloire évier torchon recette épluchoir cocotte balance moule entonnoir'],
['Au bord de la mer','vague plage coquillage marée phare sable crabe mouette écume falaise bouée crevette algue rocher port voilier épuisette horizon digue galet filet baignade'],
['En montagne','sommet glacier vallée refuge sentier chamois marmotte neige alpage avalanche télésiège crête torrent piolet corde randonnée sapin chalet cascade edelweiss pente gentiane ravin altitude'],
['En musique','piano violon guitare flûte trompette tambour harpe clarinette accordéon orgue mélodie rythme chorale partition concert refrain soliste gamme solfège archet orchestre hautbois'],
['Les métiers','boulanger médecin plombier facteur pompier avocat jardinier coiffeur menuisier cuisinier infirmier pilote libraire maçon peintre architecte dentiste boucher vétérinaire juge fleuriste électricien'],
['À l’école','cahier crayon gomme tableau règle cartable dictée lecture calcul récréation craie trousse leçon compas écolier poésie stylo ardoise cantine devoirs bureau livre'],
['À la ferme','vache cochon poule mouton chèvre canard lapin cheval dindon agneau veau poussin jument poulain taureau brebis étable clapier bergerie fermier pintade grange'],
['Animaux sauvages','lion tigre éléphant girafe zèbre panthère gorille crocodile hyène gazelle rhinocéros hippopotame antilope buffle guépard singe autruche chacal léopard serpent varan suricate'],
['Les oiseaux','moineau mésange merle hirondelle corbeau pigeon aigle hibou chouette perroquet cigogne héron rossignol pinson faucon pélican flamant cygne alouette bécasse coucou vautour'],
['Les fruits','pomme poire cerise fraise abricot pêche prune raisin banane orange citron ananas mangue melon figue framboise groseille myrtille clémentine pastèque litchi goyave grenade mirabelle'],
['Les légumes','carotte tomate courgette aubergine poireau navet radis épinard haricot chou laitue endive fenouil céleri betterave artichaut asperge brocoli potiron concombre oignon panais lentille salsifis'],
['En forêt','chêne hêtre bouleau champignon fougère écureuil renard sanglier cerf biche mousse clairière gland lichen blaireau feuillage écorce tronc racine buisson ronce châtaigne terrier bûcheron'],
['Le temps qu’il fait','nuage pluie soleil orage brouillard neige vent grêle éclair tonnerre averse givre canicule tempête rosée brume verglas éclaircie bruine rafale sécheresse redoux dégel embellie'],
['Dans l’espace','étoile planète comète galaxie fusée satellite astronaute orbite lune soleil cratère météorite télescope nébuleuse éclipse navette gravité cosmos astéroïde capsule sonde lumière'],
['Les vêtements','chemise pantalon veste manteau jupe robe écharpe gant bonnet chaussette cravate ceinture chapeau gilet pull blouson short tunique pyjama foulard chaussure maillot casquette sandale'],
['Les sports','football rugby tennis natation cyclisme escrime judo boxe voile aviron athlétisme handball escalade golf équitation gymnastique lutte surf patinage plongée marathon karaté badminton'],
['À la maison','salon chambre grenier escalier fenêtre porte toiture cheminée balcon couloir armoire canapé fauteuil lampe tapis rideau étagère commode miroir table chaise terrasse plafond garage'],
['Le bricolage','marteau tournevis perceuse clou pince scie rabot boulon écrou échelle pinceau mètre niveau ponceuse établi burin lime équerre cheville planche enclume meule truelle rouleau'],
['En voyage','valise passeport billet avion hôtel carte boussole guide touriste bagage escale frontière itinéraire croisière souvenir musée plage camping auberge départ douane excursion monument'],
['Les transports','voiture train avion bateau vélo camion métro tramway autobus moto fusée hélicoptère trottinette péniche taxi scooter planeur paquebot tracteur ambulance caravane barque fourgon'],
['Au cinéma','film acteur caméra scénario écran projecteur comédie affiche cascade décor costume réalisateur montage studio scène dialogue tournage générique figurant doublage salle séance vedette'],
['Au cirque','clown acrobate jongleur trapèze chapiteau dompteur piste magicien équilibre funambule caravane fanfare parade spectacle cerceau roulotte échasses trampoline écuyère numéro tambour pirouette'],
['À la pâtisserie','croissant brioche éclair tarte gâteau macaron chocolat crème farine sucre beurre vanille meringue nougat biscuit gaufre crêpe madeleine caramel praline galette amande beignet levure'],
['Le corps humain','épaule genou coude cheville oreille bouche cheveux menton poignet jambe bras doigt ventre poitrine talon mollet front joue paupière sourcil nuque orteil langue hanche'],
['Les fleurs','rose tulipe marguerite pivoine violette orchidée lilas jonquille pensée coquelicot bleuet glaïeul dahlia iris jacinthe muguet lavande géranium tournesol jasmin primevère hortensia pétunia anémone'],
['Les couleurs','rouge bleu vert jaune orange violet rose marron beige gris blanc noir turquoise indigo pourpre écarlate ocre mauve bordeaux ivoire kaki fuchsia émeraude saumon'],
['Les petites bêtes','abeille fourmi papillon libellule coccinelle mouche moustique sauterelle grillon cigale scarabée araignée guêpe bourdon criquet escargot limace chenille punaise termite scorpion puceron luciole cloporte'],
['Au château fort','donjon chevalier rempart armure épée bouclier tournoi créneau seigneur écuyer blason tour lance fossé cachot troubadour princesse royaume couronne étendard herse arbalète banquet meurtrière'],
['En ville','trottoir avenue immeuble boutique mairie marché fontaine statue place quartier kiosque carrefour passant boulevard parking lampadaire théâtre square hôpital banc vitrine piscine gare stade']
];
/* filtre : lettres seulement, longueur admise, ni doublon ni palindrome (il se lirait dans les deux sens) */
const TH=RAW.map(([name,list])=>{
  const seen=new Set();
  return{name,w:list.split(/\s+/).map(t=>({t,n:norm(t)})).filter(o=>/^[A-Z]+$/.test(o.n)&&o.n.length>=MINL&&o.n.length<=MAXL&&o.n!==rev(o.n)&&!seen.has(o.n)&&seen.add(o.n))};
});

/* ---------- niveaux ---------- */
const E=[0,1],SO=[1,0],SE=[1,1],NE=[-1,1],O=[0,-1],N=[-1,0],SW=[1,-1],NW=[-1,-1];
const isDiag=o=>o.dr&&o.dk,isBack=o=>o.dk<0||(!o.dk&&o.dr<0);
/* n : mots ; max : longueur ; dirs : sens de lecture ; x : goût des croisements ; lure : part de lettres prises dans les mots ; min : [critère, nombre] */
const LV={
  facile:{w:8,h:9,n:7,max:8,dirs:[E,SO],x:.5,lure:.1},
  moyen:{w:9,h:10,n:9,max:9,dirs:[E,SO,SE,NE],x:3,lure:.3,min:[isDiag,3]},
  difficile:{w:10,h:11,n:11,max:10,dirs:[E,SO,SE,NE,O,N],x:10,lure:.5,min:[isBack,3]},
  expert:{w:11,h:13,n:14,max:11,dirs:[E,SO,SE,NE,O,N,SW,NW],x:40,lure:.8,min:[isBack,5]}
};
const lvl=S=>CT.LL(spec,S.diff);
const cellsOf=(p,o)=>range(o.n.length).map(i=>o.c+i*(o.dr*p.w+o.dk));
const axis=(dr,dk)=>!dr?1:!dk?2:dr===dk?4:8;
const FREQ='EEEEEEEEEAAAAAASSSSSIIIIINNNNNTTTTTRRRRRLLLLUUUUOOOODDDCCCMMMPPPVVBBFFGGHHQJYXZ';

/* ---------- génération ---------- */
function fits(w,h,c,dr,dk,len){
  const r=(c/w|0)+dr*(len-1),k=c%w+dk*(len-1);
  return r>=0&&r<h&&k>=0&&k<w;
}
/* toutes les lectures du mot n dans la grille, dans les huit sens */
function occ(g,w,h,n){
  const out=[];
  for(let c=0;c<g.length;c++){
    if(g[c]!==n[0])continue;
    for(const [dr,dk] of [E,SO,SE,NE,O,N,SW,NW]){
      if(!fits(w,h,c,dr,dk,n.length))continue;
      let i=1;while(i<n.length&&g[c+i*(dr*w+dk)]===n[i])i++;
      if(i===n.length)out.push({c,dr,dk});
    }
  }
  return out;
}
function choose(pool,need){
  const pick=[];
  for(const o of pool){
    if(pick.length===need)break;
    const r=rev(o.n);
    if(pick.some(q=>q.n.includes(o.n)||o.n.includes(q.n)||q.n.includes(r)||r.includes(q.n)))continue;
    pick.push(o);
  }
  return pick;
}
function build(L,th,need){
  const {w,h}=L,pool=shuffle(th.w.filter(o=>o.n.length<=L.max)),pick=choose(pool,need);
  if(pick.length<need)return null;
  const g=new Array(w*h).fill(''),ax=new Array(w*h).fill(0),words=[];
  for(const o of pick.slice().sort((a,b)=>b.n.length-a.n.length)){
    const n=o.n,opts=[],cnt=L.dirs.map(()=>0);
    L.dirs.forEach(([dr,dk],di)=>{
      const a=axis(dr,dk),st=dr*w+dk;
      for(let c=0;c<w*h;c++){
        if(!fits(w,h,c,dr,dk,n.length))continue;
        let cr=0,ok=true;
        for(let i=0;i<n.length&&ok;i++){
          const x=c+i*st;if(!g[x])continue;
          if(g[x]!==n[i]||ax[x]&a)ok=false;else cr++;
        }
        if(!ok||cr===n.length)continue;
        opts.push([c,di,cr]);cnt[di]++;
      }
    });
    if(!opts.length)return null;
    /* même chance pour chaque sens de lecture, les croisements en plus */
    let tot=0;const ws=opts.map(([,di,cr])=>{const v=(1+L.x*cr)/cnt[di];tot+=v;return v});
    let t=Math.random()*tot,q=0;while(q<opts.length-1&&(t-=ws[q])>0)q++;
    const [c,di]=opts[q],[dr,dk]=L.dirs[di];
    for(let i=0;i<n.length;i++){const x=c+i*(dr*w+dk);g[x]=n[i];ax[x]|=axis(dr,dk)}
    words.push({t:o.t,n,c,dr,dk});
  }
  if(L.min&&words.filter(L.min[0]).length<Math.min(L.min[1],need-2))return null;
  /* mot-surprise : quelques lettres libres, dans l'ordre de lecture */
  const free=range(w*h).filter(c=>!g[c]),fill=new Set(free);let sur=null;
  const s=pool.find(o=>!pick.includes(o)&&o.n.length<=9&&o.n.length<=free.length);
  if(s){
    const cells=shuffle(free.slice()).slice(0,s.n.length).sort((a,b)=>a-b);
    cells.forEach((c,i)=>{g[c]=s.n[i];fill.delete(c)});
    sur={t:s.t,cells};
  }
  /* remplissage, puis reprise des lettres qui forment un second exemplaire d'un mot */
  const all=words.map(o=>o.n).join('');
  const draw=()=>{const z=Math.random()<L.lure?all:FREQ;return z[Math.random()*z.length|0]};
  for(const c of fill)g[c]=draw();
  for(let pass=0;pass<60;pass++){
    let clean=true;
    for(const o of words)for(const q of occ(g,w,h,o.n)){
      if(q.c===o.c&&q.dr===o.dr&&q.dk===o.dk)continue;
      const f=cellsOf({w},{n:o.n,c:q.c,dr:q.dr,dk:q.dk}).filter(c=>fill.has(c));
      if(!f.length)return null;
      g[f[Math.random()*f.length|0]]=draw();clean=false;
    }
    if(clean)return{w,h,diag:L.dirs.length>2,th:th.name,g,words:words.sort((a,b)=>a.n<b.n?-1:1),sur};
  }
  return null;
}
function gen(d){
  const L=LV[d],t0=Date.now();let need=L.n;
  for(let at=1;at<6000;at++){
    if(at%150===0||Date.now()-t0>1500)need=Math.max(4,need-1);
    let ti=Math.random()*TH.length|0;if(ti===lastT)ti=(ti+1)%TH.length;
    const p=build(L,TH[ti],need);
    if(p){lastT=ti;return p}
  }
  return null;
}

/* ---------- affichage ---------- */
const hue=i=>`hsl(${(i*67+12)%360} 78% 46%)`;
function capsule(p,a,b,cl,sty){
  const x1=(a%p.w+.5)*U,y1=((a/p.w|0)+.5)*U,x2=(b%p.w+.5)*U,y2=((b/p.w|0)+.5)*U,R=U*.39;
  const L=Math.hypot(x2-x1,y2-y1),an=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
  return `<rect class="${cl}" x="${-R}" y="${-R}" width="${(L+2*R).toFixed(1)}" height="${2*R}" rx="${R}" transform="translate(${x1} ${y1}) rotate(${an.toFixed(2)})"${sty?` style="${sty}"`:''}/>`;
}
const live=S=>{if(sel&&sel.S!==S)sel=null;if(anc&&anc.S!==S)anc=null;if(fresh&&fresh.S!==S)fresh=null};
/* sélection en cours, ou première lettre touchée en attente de la dernière */
function selCells(S){
  if(sel){
    if(sel.cells.length===1&&sel.from>=0&&sel.from!==sel.a){const q=between(S.p,sel.from,sel.a);if(q)return q}
    return sel.cells;
  }
  return anc?[anc.c]:[];
}
function selSvg(S){const q=selCells(S);return q.length?capsule(S.p,q[0],q[q.length-1],'msm-cur'):''}
function setSub(S){
  const p=S.p,q=S.done?[]:selCells(S);
  if(q.length)CT.sub(`${p.th} · ${q.map(c=>p.g[c]).join('')}`);
  else CT.sub(S.done&&p.sur?`${lvl(S)} · mot-surprise : ${p.sur.t}`:`${lvl(S)} · ${p.th} · ${S.st.f.length}/${p.words.length} mots`);
}
function paint(S){const e=CT.board.querySelector('.msm-sel');if(e)e.innerHTML=selSvg(S);setSub(S)}
function render(S){
  live(S);
  const p=S.p,f=S.st.f,gold=S.done&&p.sur?new Set(p.sur.cells):null;
  let caps='',h='';
  for(const i of f){
    const o=p.words[i],q=cellsOf(p,o);
    caps+=capsule(p,q[0],q[q.length-1],'msm-cap'+(fresh&&fresh.i===i?' msm-new':''),`--c:${hue(i)}`);
  }
  for(let c=0;c<p.g.length;c++){
    const r=c/p.w|0,k=c%p.w;
    h+=`<div class="cell${gold&&gold.has(c)?' msm-gold':''}${c===CT.flash?' flash':''}" data-i="${c}" style="--d:${r+k}"><b>${p.g[c]}</b></div>`;
  }
  CT.board.className='msm'+(S.done?' won':'');
  CT.board.innerHTML=`<svg class="ov msm-ov" viewBox="0 0 ${p.w*U} ${p.h*U}" aria-hidden="true">${caps}<g class="msm-sel">${S.done?'':selSvg(S)}</g></svg>${h}`;
  CT.flash=-1;
  setSub(S);
}

/* ---------- gestes ---------- */
/* cases de a vers le point (x,y), en cases, dans la direction permise la plus proche */
function ray(p,a,x,y){
  const r=a/p.w|0,k=a%p.w,dx=x-k,dy=y-r,ux=Math.abs(dx),uy=Math.abs(dy);
  if(Math.max(ux,uy)<.5)return[a];
  const st=p.diag?Math.PI/4:Math.PI/2,an=Math.round(Math.atan2(dy,dx)/st)*st;
  const dk=Math.round(Math.cos(an)),dr=Math.round(Math.sin(an));
  const n=Math.round(dr&&dk?(ux+uy)/2:dk?ux:uy),o=[a];
  for(let i=1;i<=n;i++){
    const rr=r+dr*i,kk=k+dk*i;
    if(rr<0||rr>=p.h||kk<0||kk>=p.w)break;
    o.push(rr*p.w+kk);
  }
  return o;
}
/* cases de a à b si elles sont alignées, sinon null */
function between(p,a,b){
  const dr=(b/p.w|0)-(a/p.w|0),dk=b%p.w-a%p.w;
  if(dr&&dk&&(!p.diag||Math.abs(dr)!==Math.abs(dk)))return null;
  const n=Math.max(Math.abs(dr),Math.abs(dk)),st=Math.sign(dr)*p.w+Math.sign(dk);
  return range(n+1).map(i=>a+i*st);
}
function match(S,q){
  const s=q.map(c=>S.p.g[c]).join(''),r=rev(s);
  return S.p.words.findIndex((o,i)=>!S.st.f.includes(i)&&(o.n===s||o.n===r));
}
function down(S,e){
  live(S);
  const t=CT.cellAt(e);if(!t)return;
  const c=+t.dataset.i;
  sel={S,a:c,cells:[c],from:anc?anc.c:-1};anc=null;
  CT.capture(e);paint(S);
}
function move(S,e){
  if(!sel||sel.S!==S)return;
  const b=CT.board.getBoundingClientRect(),cs=b.width/S.p.w;if(!cs)return;
  const q=ray(S.p,sel.a,(e.clientX-b.left)/cs-.5,(e.clientY-b.top)/cs-.5);
  if(q.length>1)sel.from=-1; /* un vrai tracé oublie la lettre touchée avant */
  if(q.length===sel.cells.length&&q[q.length-1]===sel.cells[sel.cells.length-1])return;
  sel.cells=q;paint(S);
}
function up(S,e,cancel){
  if(!sel)return;
  const s=sel;sel=null;
  if(s.S!==S||cancel){paint(S);return}
  let q=s.cells;
  if(q.length===1){
    const z=s.from>=0&&s.from!==s.a?between(S.p,s.from,s.a):null;
    if(!z){anc=s.from===s.a?null:{S,c:s.a};paint(S);return}
    q=z;
  }
  const i=match(S,q);
  if(i<0){paint(S);return}
  found(S,i);
  CT.render();CT.save();CT.check();
}
function found(S,i){
  CT.snap();S.st.f.push(i);
  const me=fresh={S,i};setTimeout(()=>{if(fresh===me)fresh=null},450);
}

/* ---------- aide graduée ---------- */
const DIR={'0,1':'vers la droite','0,-1':'de droite à gauche, donc à l’envers','1,0':'vers le bas','-1,0':'de bas en haut','1,1':'en diagonale, vers le bas et la droite','-1,1':'en diagonale, vers le haut et la droite','1,-1':'en diagonale, vers le bas et la gauche','-1,-1':'en diagonale, vers le haut et la gauche'};
function explain(S){
  const p=S.p,i=p.words.findIndex((o,j)=>!S.st.f.includes(j));if(i<0)return null;
  const o=p.words[i],q=cellsOf(p,o),rs=q.map(c=>c/p.w|0),ks=q.map(c=>c%p.w);
  /* région : le rectangle du mot, élargi à une bonne moitié de la grille */
  const span=(lo,hi,min,n)=>{while(hi-lo+1<min){if(lo>0)lo--;if(hi-lo+1<min&&hi<n-1)hi++}return[lo,hi]};
  const [r1,r2]=span(Math.min(...rs),Math.max(...rs),Math.ceil(p.h/2),p.h),[k1,k2]=span(Math.min(...ks),Math.max(...ks),Math.ceil(p.w/2)+1,p.w);
  const zone=range(p.w*p.h).filter(c=>{const r=c/p.w|0,k=c%p.w;return r>=r1&&r<=r2&&k>=k1&&k<=k2});
  return{steps:[
    {text:`Cherchez le mot <b>${o.t}</b> (${o.n.length} lettres) : il est tout entier dans la zone teintée.`,zone},
    {text:`<b>${o.t}</b> commence par le <b>${o.n[0]}</b> cerclé.`,zone,focus:[q[0]]},
    {text:`À partir de cette lettre, il se lit ${DIR[o.dr+','+o.dk]} : la deuxième lettre est cerclée aussi.`,zone,focus:[q[0],q[1]]}
  ],apply:S=>{if(S.st.f.includes(i))return -1;found(S,i);return q[0]},label:'Montrer le mot'};
}

const spec={
  name:'Mots mêlés',alias:'Mots cachés à thème',fam:'lettres',ord:1,pal:'sea',noun:'grille',
  label:d=>{const L=LV[d];return`${L.w} × ${L.h} · ${L.n} mots`},
  rule:'Retrouvez dans la grille tous les mots de la liste, cachés en ligne droite.',
  rules:`<ul><li>Tous les mots de la liste, sur un même thème, sont cachés dans la grille. Chacun s’y trouve une seule fois.</li><li>Un mot se lit en ligne droite, sans sauter de lettre. Deux mots peuvent se croiser et partager une lettre.</li><li>La grille est écrite sans accent ni cédille : « épée » s’y lit EPEE.</li><li>Une fois tous les mots trouvés, des lettres dorées apparaissent : lues ligne par ligne, elles forment un mot-surprise du même thème.</li></ul><p>Posez le doigt sur la première ou la dernière lettre du mot et glissez jusqu’à l’autre bout : le tracé s’aligne tout seul. Vous pouvez aussi toucher la première lettre, puis la dernière. Le mot trouvé est entouré dans la grille et barré dans la liste.</p><p>Facile : mots vers la droite ou vers le bas. Moyen : diagonales en plus. Difficile : certains mots se lisent à l’envers. Expert : grande grille, huit directions et nombreux croisements.</p>`,
  vignette:`<defs><linearGradient id="v-motsmeles-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#5fc3d3"/><stop offset="1" stop-color="#0c4a56"/></linearGradient><linearGradient id="v-motsmeles-p" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffdf4"/><stop offset="1" stop-color="#eee3c6"/></linearGradient></defs><rect width="96" height="96" fill="url(#v-motsmeles-b)"/><rect x="9" y="12" width="78" height="78" rx="8" fill="#032128" fill-opacity=".4"/><rect x="9" y="9" width="78" height="78" rx="8" fill="url(#v-motsmeles-p)"/><path d="M30 12v72M48 12v72M66 12v72M12 30h72M12 48h72M12 66h72" stroke="#0c4a56" stroke-opacity=".12" stroke-width="1"/><rect x="-8" y="-8" width="52" height="16" rx="8" transform="translate(21 21)" fill="#ff8a3c" fill-opacity=".35" stroke="#e2631a" stroke-width="2"/><rect x="-8" y="-8" width="92.4" height="16" rx="8" transform="translate(21 21) rotate(45)" fill="#22a7bd" fill-opacity=".32" stroke="#0f7f93" stroke-width="2"/><g font-family="Outfit,system-ui,sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#143038"><text x="21" y="25.6">M</text><text x="39" y="25.6">E</text><text x="57" y="25.6">R</text><text x="75" y="25.6">L</text><text x="21" y="43.6">A</text><text x="39" y="43.6">O</text><text x="57" y="43.6">U</text><text x="75" y="43.6">E</text><text x="21" y="61.6">N</text><text x="39" y="61.6">I</text><text x="57" y="61.6">T</text><text x="75" y="61.6">V</text><text x="21" y="79.6">G</text><text x="39" y="79.6">L</text><text x="57" y="79.6">A</text><text x="75" y="79.6">S</text></g>`,
  glyph:`<g font-family="Outfit,system-ui,sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#fff"><text x="11" y="15.2">M</text><text x="24" y="15.2" fill-opacity=".55">E</text><text x="37" y="15.2" fill-opacity=".55">R</text><text x="11" y="28.2" fill-opacity=".55">A</text><text x="24" y="28.2">O</text><text x="37" y="28.2" fill-opacity=".55">U</text><text x="11" y="41.2" fill-opacity=".55">N</text><text x="24" y="41.2" fill-opacity=".55">I</text><text x="37" y="41.2">T</text></g><rect x="-7.5" y="-7.5" width="51.8" height="15" rx="7.5" transform="translate(11 11) rotate(45)" fill="none" stroke="#fff" stroke-width="2.2"/>`,
  setup(ct){
    CT=ct;
    ct.css(`#app.gm-motsmeles{--sc1:light-dark(#d9f0f3,#0c2c35);--sc2:light-dark(#62adbb,#04161c);--mk:light-dark(rgba(10,80,95,.1),rgba(130,215,235,.05));
--mo:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='130'%3E%3Cg fill='none' stroke='%23000' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 48L27 14l13 34M19 36h16M112 16H92v32h20M92 32h16M26 80v34h18M88 82h26M101 82v32'/%3E%3C/g%3E%3C/svg%3E") center/150px 130px}
.msm{display:grid;grid-template-columns:repeat(var(--w),var(--cs));grid-auto-rows:var(--cs);isolation:isolate;border-radius:9px;background:var(--tx-papier,none),linear-gradient(165deg,light-dark(#fffdf5,#20343a),light-dark(#f1e8cf,#172a30));box-shadow:inset 0 0 0 1px light-dark(rgba(90,70,20,.22),rgba(255,255,255,.1)),0 0 0 6px light-dark(#2f8a9c,#1c5563),0 0 0 7.5px light-dark(#125663,#0a2830),0 20px 38px -4px var(--shd)}
.msm .cell{position:relative;z-index:1;display:grid;place-items:center;font:600 calc(var(--cs)*.56)/1 Outfit,system-ui,sans-serif;color:light-dark(#17333b,#e6f3f5);box-shadow:inset 0 0 0 .5px light-dark(rgba(15,90,105,.13),rgba(150,220,235,.09))}
.msm .cell b{font-weight:inherit;pointer-events:none}
.msm .msm-ov{z-index:0;overflow:visible}
.msm-cap{fill:var(--c);fill-opacity:.26;stroke:var(--c);stroke-width:6}
.msm-cur{fill:light-dark(#0f7f93,#72d5e6);fill-opacity:.3;stroke:light-dark(#0f6474,#8be3f2);stroke-width:7}
.msm-new{animation:motsmeles-in .4s ease-out}
@keyframes motsmeles-in{from{fill-opacity:.85;stroke-width:22}}
.msm .msm-gold{color:#3d2700;background:radial-gradient(circle at 36% 28%,#fff0bd 0,#f4c343 38%,#c98a14 64%,transparent 66%)}
.msm-list{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 11px;font-size:14.5px;line-height:1.5}
.msm-list b{font:600 15px/1.45 Outfit,system-ui,sans-serif;color:var(--acc-ink)}
.msm-list span{white-space:nowrap;font-weight:500}
.msm-list .ok{color:color-mix(in srgb,var(--ink) 62%,transparent);text-decoration:line-through;text-decoration-thickness:2px;text-decoration-color:var(--c)}
@media(prefers-reduced-motion:reduce){.msm-new{animation:none}}`);
  },
  gen,
  init:()=>({st:{f:[]}}),
  render,
  fit(S,W,H){
    const p=S.p;CT.cs=Math.max(20,Math.min(46,Math.floor(Math.min(W/p.w,(H-6)/p.h))));
    CT.board.style.cssText=`--w:${p.w};--cs:${CT.cs}px`;
  },
  toolsLive:true,
  tools(S,{undo,hint}){
    const p=S.p;
    return `<div class="msm-list"><b>${p.th}</b>${p.words.map((o,i)=>S.st.f.includes(i)?`<span class="ok" style="--c:${hue(i)}">${o.t}</span>`:`<span>${o.t}</span>`).join('')}</div><div class="trow">${undo}${hint}</div>`;
  },
  down,move,up,explain,
  won:S=>S.st.f.length===S.p.words.length,
  endText:S=>S.p.sur?`Mot-surprise, à lire dans les lettres dorées : <b>${S.p.sur.t}</b>.`:''
};
(window.CTQ=window.CTQ||[]).push(['motsmeles',spec]);
})();
