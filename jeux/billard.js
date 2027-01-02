/* Billard : physique en trois dimensions, huit modes, adversaire, rendu WebGL.

   Plan du fichier
     1. physique : PHY et TABLES (toutes les constantes), World (simulation à pas adaptatif)
     2. règles   : GAMES, un objet par discipline
     3. adversaire
     4. rendu 3D
     5. écrans, commandes, sons
   Rien n'est truqué : aucune bille n'est guidée vers une poche, l'aide à la visée et l'adversaire passent par la même simulation que le joueur.

   Sources des constantes
     [A] D. Alciatore, propriétés physiques usuelles : https://drdavepoolinfo.com/?p=2349 ; résistance au roulement et au pivotement : TP B.2
     [M] S. Mathavan, M. Jackson, R. Parkin, dynamique du choc bille-bande, 2010 : https://dspace.lboro.ac.uk/2134/15087
     [W] dimensions WPA : https://www.poolroom.com/tournament-table-equipment-specifications/
     [S] table et billes de snooker : https://snooker-rulebook.pages.dev/snooker-rulebook/1.0/section_1_equipment
     [C] table et billes de carambole : https://en.wikipedia.org/wiki/Carom_billiards
   Sans mention, la valeur est un réglage de jeu choisi ici. */
(()=>{
'use strict';
let CT;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot,PI=Math.PI;

/* ==================== 1. physique ====================
   Mètres, kilogrammes, secondes. Repère : x dans la longueur, y dans la largeur, z vers le haut, origine au centre du tapis.
   z d'une bille : hauteur de son point le plus bas au-dessus du tapis. */
const PHY={
  g:9.81,
  slide:.2,       /* frottement bille-tapis en glissade [A] */
  roll:.01,       /* résistance au roulement [A] */
  spin:10,        /* ralentissement du pivotement, rad/s² [A] */
  bb:.94,         /* restitution bille contre bille, entre 0,92 et 0,98 [A] */
  bbf:v=>.00995+.108*Math.exp(-1.088*v), /* frottement bille contre bille, plus faible à grande vitesse : c'est lui qui dévie et donne de l'effet à la bille visée */
  cush:.98,       /* restitution bille-bande mesurée au snooker [M] ; les tables de billard américain rendent moins, entre 0,6 et 0,9 [A] : voir cu */
  cushf:.14,      /* frottement bille-bande [M] */
  cushh:1.27,     /* hauteur du nez de bande, en rayons (63,5 % du diamètre) [W] */
  table:.5,       /* restitution bille-ardoise, pour les sauts [A] */
  tip:.73,        /* restitution du procédé en cuir [A] */
  cue:.54,        /* masse de la queue */
  end:30,         /* masse de la bille rapportée à celle du bout de la flèche : règle la déviation due à l'effet (environ 2° à mi-rayon) */
  vmax:7.2        /* vitesse de queue la plus forte */
};
/* m : ouverture des poches entre les nez (coin, milieu) ; ang : angle des mâchoires ; sh : distance de l'ouverture au vide ; rd : arrondi des nez */
const TABLES={
  us:{cu:.86,L:2.54,W:1.27,R:.028575,M:.17,m:[.1158,.1285],ang:[142,104],sh:[.036,.006],hr:[.06,.06],rd:[.004,.004],fl:[.075,.05],cloth:0,wood:0},         /* [W] */
  uk:{cu:.84,L:1.93,W:.965,R:.0254,M:.118,cR:.0238,cM:.097,m:[.088,.1],ang:[140,100],sh:[.03,.002],hr:[.05,.05],rd:[.03,.014],fl:[.05,.034],cloth:1,wood:1},
  sn:{cu:.93,L:3.569,W:1.778,R:.02625,M:.142,m:[.0905,.104],ang:[140,100],sh:[.034,.004],hr:[.052,.053],rd:[.045,.018],fl:[.045,.034],cloth:2,wood:1},      /* [S] pour L, W et R */
  ca:{cu:.93,L:2.84,W:1.42,R:.03075,M:.21,cloth:3,wood:0}                                                                                     /* [C] */
};
/* nez des bandes : lignes brisées, du haut à droite en tournant ; poches : centre, rayon du vide, direction de sortie */
function geo(T){
  if(T.geo)return T.geo;const X=T.L/2,Y=T.W/2,lines=[],pk=[];
  if(!T.m){lines.push([[-X,Y],[X,Y]],[[X,Y],[X,-Y]],[[X,-Y],[-X,-Y]],[[-X,-Y],[-X,Y]])}
  else{
    const q=T.m[0]/Math.SQRT2,s=T.m[1]/2,ac=(180-T.ang[0])*PI/180,as=(180-T.ang[1])*PI/180,[lc,ls]=T.fl;
    /* une bande : de A vers B, ouverte à chaque bout par une mâchoire tournée vers l'extérieur ; l'angle est arrondi par un petit arc */
    const rail=(A,B,a0,a1,r0,r1,l0,l1)=>{
      const d=[B[0]-A[0],B[1]-A[1]],n=hyp(d[0],d[1]),u=[d[0]/n,d[1]/n],k=-u[1]*A[0]+u[0]*A[1]>0?1:-1,o=[-u[1]*k,u[0]*k],out=[]; /* o : vers l'extérieur de la table */
      const end=(P,e,a,r,l)=>{ /* e : sens le long de la bande vers la poche */
        const t=r*Math.tan(a/2),pts=[],C=[P[0]-e*u[0]*t+o[0]*r,P[1]-e*u[1]*t+o[1]*r];
        for(let i=0;i<=8;i++){const b=a*i/8;pts.push([C[0]+e*u[0]*r*Math.sin(b)-o[0]*r*Math.cos(b),C[1]+e*u[1]*r*Math.sin(b)-o[1]*r*Math.cos(b)])}
        pts.push([P[0]+e*u[0]*Math.cos(a)*l+o[0]*Math.sin(a)*l,P[1]+e*u[1]*Math.cos(a)*l+o[1]*Math.sin(a)*l]);return pts};
      out.push(...end(A,-1,a0,r0,l0).reverse(),...end(B,1,a1,r1,l1));lines.push(out)};
    const [rc,rs]=T.rd;
    rail([X-q,Y],[s,Y],ac,as,rc,rs,lc,ls);rail([-s,Y],[-X+q,Y],as,ac,rs,rc,ls,lc);rail([-X,Y-q],[-X,-Y+q],ac,ac,rc,rc,lc,lc);
    rail([-X+q,-Y],[-s,-Y],ac,as,rc,rs,lc,ls);rail([s,-Y],[X-q,-Y],as,ac,rs,rc,ls,lc);rail([X,-Y+q],[X,Y-q],ac,ac,rc,rc,lc,lc);
    for(const sx of[-1,1])for(const sy of[-1,1]){const c=q/2,k=(T.sh[0]+T.hr[0])/Math.SQRT2;pk.push({x:sx*(X-c+k),y:sy*(Y-c+k),r:T.hr[0],ox:sx/Math.SQRT2,oy:sy/Math.SQRT2,mx:sx*(X-c),my:sy*(Y-c),w:T.m[0]})}
    for(const sy of[-1,1])pk.push({x:0,y:sy*(Y+T.sh[1]+T.hr[1]),r:T.hr[1],ox:0,oy:sy,mx:0,my:sy*Y,w:T.m[1]});
  }
  const seg=[];for(const l of lines)for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],dx=b[0]-a[0],dy=b[1]-a[1];seg.push({x:a[0],y:a[1],dx,dy,l2:dx*dx+dy*dy,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])})}
  return T.geo={lines,seg,pk,X,Y};
}
/* n : numéro ; on : en jeu ; qx…qw : orientation, suivie seulement à l'affichage */
const mkBall=(n,x,y,T)=>{const c=n===0&&T.cR;return{n,x,y,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0,R:c?T.cR:T.R,M:c?T.cM:T.M,on:1,mv:0,hole:-1,q:[0,0,0,1]}};
const still=b=>{b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0;b.mv=0};

class World{
  constructor(T,balls){this.T=T;this.G=geo(T);this.b=balls;this.t=0;this.ev=[];this.turn=false}
  clone(){const w=new World(this.T,this.b.map(b=>{const c=Object.assign({},b);c.q=null;return c}));return w}
  moving(){for(const b of this.b)if(b.on&&b.mv)return true;return false}
  /* coup de queue : direction (ux, uy), vitesse de queue v, point d'attaque a (droite) et h (haut) en rayons, élévation el.
     L'impulsion suit l'axe de la queue ; le point d'attaque donne la rotation ; l'effet latéral dévie un peu la bille à l'opposé. */
  strike(i,ux,uy,v,a,h,el){
    const b=this.b[i],R=b.R,m=b.M,s=Math.sqrt(Math.max(0,1-a*a)),al=Math.atan(2.5*a*s/(1+PHY.end+2.5*(1-a*a))),c=Math.cos(al),d=Math.sin(al);
    const fx=ux*c-uy*d,fy=uy*c+ux*d,ce=Math.cos(el),se=Math.sin(el),F=(1+PHY.tip)*m*v/(1+m/PHY.cue+2.5*(a*a+h*h)),k=F*R/(.4*m*R*R);
    const f=[fx*ce,fy*ce,-se],r=[fy,-fx,0],u=[fx*se,fy*se,ce]; /* axe de la queue, droite, haut de la queue */
    const X=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],w1=X(r,f),w2=X(u,f);
    b.vx=F/m*f[0];b.vy=F/m*f[1];b.vz=F/m*f[2];b.wx=k*(a*w1[0]+h*w2[0]);b.wy=k*(a*w1[1]+h*w2[1]);b.wz=k*(a*w1[2]+h*w2[2]);b.mv=1;
    if(b.vz<0&&b.z<=0)this.land(b);this.ev.push({t:this.t,k:'cue',i,v});
  }
  /* rebond sur l'ardoise : vitesse verticale renvoyée en partie, et frottement du choc, à l'origine des sauts et des massés */
  land(b){
    const p=-b.vz,J=p*(1+PHY.table),R=b.R,ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=hyp(ux,uy);
    b.z=0;b.vz=p*PHY.table;if(b.vz<.06)b.vz=0;
    if(u>1e-6){const j=Math.min(PHY.slide*J,u*2/7)/u;b.vx-=ux*j;b.vy-=uy*j;const k=2.5/R*j;b.wy+=ux*k;b.wx-=uy*k}
    if(p>.35)this.ev.push({t:this.t,k:'bump',i:b.n,v:p});
  }
  /* mouvement d'une bille pendant dt */
  free(b,dt){
    const g=PHY.g,R=b.R;
    if(b.hole>=0||b.z>0||b.vz>0){ /* en l'air ou au-dessus d'une poche */
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt-.5*g*dt*dt;b.vz-=g*dt;if(b.hole<0&&b.z<=0&&b.vz<=0)this.land(b);return;
    }
    b.z=0;if(b.wz){const k=PHY.spin*dt;b.wz=Math.abs(b.wz)<=k?0:b.wz-Math.sign(b.wz)*k}
    let t=dt;const ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=hyp(ux,uy);
    if(u>1e-5){ /* glissade : le frottement s'oppose au glissement du point de contact, pas au déplacement ; la trajectoire peut donc se courber */
      const mg=PHY.slide*g,ts=Math.min(t,2*u/(7*mg)),ax=-mg*ux/u,ay=-mg*uy/u,k=2.5/R*ts;
      b.x+=b.vx*ts+.5*ax*ts*ts;b.y+=b.vy*ts+.5*ay*ts*ts;b.vx+=ax*ts;b.vy+=ay*ts;b.wx+=ay*k;b.wy-=ax*k;t-=ts;
      if(t<=0)return;b.wx=-b.vy/R;b.wy=b.vx/R;
    }
    const v=hyp(b.vx,b.vy);
    if(v<1e-4){b.vx=b.vy=b.wx=b.wy=0;if(!b.wz)b.mv=0;return}
    const d=PHY.roll*g,tr=Math.min(t,v/d),f=(v-d*tr)/v,s=(v*tr-.5*d*tr*tr)/v;b.x+=b.vx*s;b.y+=b.vy*s;b.vx*=f;b.vy*=f;b.wx=-b.vy/R;b.wy=b.vx/R;
  }
  /* choc entre deux billes : impulsion normale avec restitution, puis frottement de Coulomb limité à l'arrêt du glissement */
  hit(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z+b.R-a.z-a.R,d=hyp(dx,dy,dz)||1e-9,nx=dx/d,ny=dy/d,nz=dz/d;
    const rx=a.vx-b.vx,ry=a.vy-b.vy,rz=a.vz-b.vz,vn=rx*nx+ry*ny+rz*nz;if(vn<=1e-7)return false;
    const im=1/a.M+1/b.M,Jn=(1+PHY.bb)*vn/im;
    /* vitesse de glissement au point de contact */
    const sx=a.R*a.wx+b.R*b.wx,sy=a.R*a.wy+b.R*b.wy,sz=a.R*a.wz+b.R*b.wz;
    let ux=rx-vn*nx+(sy*nz-sz*ny),uy=ry-vn*ny+(sz*nx-sx*nz),uz=rz-vn*nz+(sx*ny-sy*nx);const u=hyp(ux,uy,uz);
    let tx=0,ty=0,tz=0;if(u>1e-7){const J=Math.min(PHY.bbf(u)*Jn,u/(3.5*im))/u;tx=-ux*J;ty=-uy*J;tz=-uz*J}
    const jx=-Jn*nx+tx,jy=-Jn*ny+ty,jz=-Jn*nz+tz;
    a.vx+=jx/a.M;a.vy+=jy/a.M;a.vz+=jz/a.M;b.vx-=jx/b.M;b.vy-=jy/b.M;b.vz-=jz/b.M;
    const cx=ny*tz-nz*ty,cy=nz*tx-nx*tz,cz=nx*ty-ny*tx,ka=2.5/(a.M*a.R),kb=2.5/(b.M*b.R);
    a.wx+=cx*ka;a.wy+=cy*ka;a.wz+=cz*ka;b.wx+=cx*kb;b.wy+=cy*kb;b.wz+=cz*kb;
    for(const q of[a,b]){q.mv=1;if(q.z<=0&&q.vz<.05)q.vz=0}
    this.ev.push({t:this.t,k:'bb',i:a.n,j:b.n,v:vn});return true;
  }
  /* choc contre un nez de bande, d'après [M] : l'impulsion est appliquée par petits morceaux, avec frottement à la fois sur la bande et sur le tapis ;
     la compression s'arrête quand la vitesse normale s'annule, la détente quand le travail rendu atteint e² fois le travail reçu */
  rail(b,nx,ny,nz,soft){
    const R=b.R,vn=-(b.vx*nx+b.vy*ny+b.vz*nz);if(vn<=1e-6)return false;
    const e=soft||(this.T.cu||PHY.cush)-.05*clamp(vn-2.5,0,4)/2; /* au-delà de 2,5 m/s la bande se déforme [M] : perte supplémentaire */
    const N=vn>.5?60:30,dP=vn*(1+e)/N;let W=0,Wc=-1,vmax=vn;const ground=b.z<=0;
    for(let i=0;i<N*6;i++){
      /* glissement au point de contact avec la bande (en -R·n du centre) et avec le tapis */
      const v0=b.vx*nx+b.vy*ny+b.vz*nz;let ux=b.vx-v0*nx-R*(b.wy*nz-b.wz*ny),uy=b.vy-v0*ny-R*(b.wz*nx-b.wx*nz),uz=b.vz-v0*nz-R*(b.wx*ny-b.wy*nx);const u=hyp(ux,uy,uz);
      let fx=0,fy=0,fz=0;if(u>1e-6){const k=Math.min(PHY.cushf*dP,u/3.5)/u;fx=-ux*k;fy=-uy*k;fz=-uz*k}
      let px=dP*nx+fx,py=dP*ny+fy,pz=dP*nz+fz,gx=0,gy=0;
      if(ground&&pz<0){ /* la bande appuie la bille sur le tapis */
        const sx=b.vx-R*b.wy,sy=b.vy+R*b.wx,s=hyp(sx,sy);if(s>1e-6){const k=Math.min(-PHY.slide*pz,s/3.5)/s;gx=-sx*k;gy=-sy*k}
        pz=0;
      }
      b.vx+=px+gx;b.vy+=py+gy;b.vz+=pz;
      const k=2.5/R;b.wx+=k*(-(ny*fz-nz*fy)+gy);b.wy+=k*(-(nz*fx-nx*fz)-gx);b.wz+=k*(-(nx*fy-ny*fx));
      const v1=b.vx*nx+b.vy*ny+b.vz*nz,w=-(v0+v1)/2*dP;
      if(Wc<0){W+=w;if(v1>=0){Wc=W*e*e;W=0}}else{W-=w;if(W>=Wc)break}
    }
    b.mv=1;if(ground&&b.vz<.05)b.vz=0;this.ev.push({t:this.t,k:'rail',i:b.n,v:vn,soft:!!soft});return true;
  }
  /* bandes, poches et sortie de table */
  edges(b){
    const G=this.G,R=b.R,H=PHY.cushh*this.T.R;
    if(Math.abs(b.x)<G.X-R*1.2&&Math.abs(b.y)<G.Y-R*1.2&&b.hole<0)return;
    const zc=b.z+R;
    for(const s of G.seg){
      if(b.x<s.x0-R||b.x>s.x1+R||b.y<s.y0-R||b.y>s.y1+R)continue;
      const t=clamp(((b.x-s.x)*s.dx+(b.y-s.y)*s.dy)/s.l2,0,1),px=s.x+s.dx*t,py=s.y+s.dy*t,dx=b.x-px,dy=b.y-py,dz=zc-H,d2=dx*dx+dy*dy+dz*dz;
      if(d2>=R*R||d2<1e-12)continue;const d=Math.sqrt(d2);
      const h=hyp(dx,dy);if(h<1e-9)continue;
      /* dehors par-dessus le nez : la bille roule sur la bande et sort */
      if(b.z>0&&dz>0){const nx=dx/d,ny=dy/d,nz=dz/d;b.x+=nx*(R-d);b.y+=ny*(R-d);b.z+=nz*(R-d);this.rail(b,nx,ny,nz,.5);continue}
      const need=Math.sqrt(Math.max(0,R*R-dz*dz)),nx=dx/h,ny=dy/h;b.x+=nx*(need-h);b.y+=ny*(need-h);
      this.rail(b,nx*need/R,ny*need/R,dz/R);
    }
    for(let i=0;i<G.pk.length;i++){
      const p=G.pk[i],dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy);
      if(d<p.r){
        b.hole=i;b.mv=1;const zc=b.z+R,e=p.r-d; /* e : distance au bord du vide */
        if(zc>-R&&d>1e-6){ /* l'arête de l'ardoise soutient encore la bille, qui bascule */
          const q=hyp(e,zc);if(q<R&&zc>0){const nx=-dx/d*e/q,ny=-dy/d*e/q,nz=zc/q,vn=b.vx*nx+b.vy*ny+b.vz*nz;b.x+=nx*(R-q);b.y+=ny*(R-q);b.z+=nz*(R-q);if(vn<0){b.vx-=vn*nx;b.vy-=vn*ny;b.vz-=vn*nz}}
        }
        const out=dx*p.ox+dy*p.oy; /* fond de la poche : paroi garnie de cuir */
        if(d>1e-6&&(out>0||b.z<-R*.6)&&d+R*.9>p.r+.006){const nx=-dx/d,ny=-dy/d,vn=b.vx*nx+b.vy*ny,k=d+R*.9-p.r-.006;b.x+=nx*k;b.y+=ny*k;if(vn<0){if(vn<-.25)this.ev.push({t:this.t,k:'leather',i:b.n,v:-vn});b.vz+=.3*vn;b.vx-=1.1*vn*nx;b.vy-=1.1*vn*ny;b.vx*=.75;b.vy*=.75;b.wx*=.6;b.wy*=.6}}
        if(b.z<-R*2.2){b.on=0;still(b);b.pk=i;this.ev.push({t:this.t,k:'pot',i:b.n,p:i})}
        return;
      }
      if(b.hole===i){if(b.z>-R*.5){b.hole=-1;if(b.z<0){b.z=0;if(b.vz<0)b.vz=0}}else{const nx=-dx/d,ny=-dy/d,vn=b.vx*nx+b.vy*ny;b.x=p.x+dx/d*p.r*.99;b.y=p.y+dy/d*p.r*.99;if(vn<0){b.vx-=1.2*vn*nx;b.vy-=1.2*vn*ny}}}
    }
    if(Math.abs(b.x)>G.X+.13||Math.abs(b.y)>G.Y+.13||(b.z>0||b.vz>0)&&(Math.abs(b.x)>G.X+R*1.5||Math.abs(b.y)>G.Y+R*1.5)&&b.hole<0&&b.z>this.T.R*.3&&!this.near(b)){b.on=0;still(b);this.ev.push({t:this.t,k:'off',i:b.n})}
  }
  near(b){return this.G.pk.some(p=>hyp(b.x-p.x,b.y-p.y)<p.r+b.R)}
  /* un pas : aucune bille n'avance de plus d'un dixième de rayon environ */
  step(max){
    const B=this.b,n=B.length;let v=0;
    for(const b of B)if(b.on&&b.mv){const s=b.vx*b.vx+b.vy*b.vy+b.vz*b.vz;if(s>v)v=s}
    v=Math.sqrt(v);const dt=Math.min(max,.005,this.T.R*.11/Math.max(v,.05));
    for(const b of B)if(b.on&&b.mv){if(this.turn)spinQ(b,dt);this.free(b,dt)}
    this.t+=dt;
    for(let k=0;k<12;k++){
      let any=false;
      for(let i=0;i<n;i++){const a=B[i];if(!a.on)continue;
        for(let j=i+1;j<n;j++){const b=B[j];if(!b.on||!a.mv&&!b.mv)continue;const s=a.R+b.R,dx=b.x-a.x;if(dx>s||dx<-s)continue;const dy=b.y-a.y;if(dy>s||dy<-s)continue;const dz=b.z+b.R-a.z-a.R,d2=dx*dx+dy*dy+dz*dz;
          if(d2>=s*s||a.z<-a.R&&b.z<-b.R)continue;
          /* on revient à l'instant exact du contact, on applique le choc, puis on rend le temps repris */
          const rx=b.vx-a.vx,ry=b.vy-a.vy,rz=b.vz-a.vz,B2=dx*rx+dy*ry+dz*rz;if(B2>=-1e-9&&d2>s*s*.9999)continue;
          const A=rx*rx+ry*ry+rz*rz,C=d2-s*s;let t=0;if(B2<0&&A>1e-12){const D=B2*B2-A*C;t=Math.min(dt,(B2+Math.sqrt(Math.max(0,D)))/A*1)}
          if(t>0){a.x-=a.vx*t;a.y-=a.vy*t;b.x-=b.vx*t;b.y-=b.vy*t;if(a.z>0)a.z-=a.vz*t;if(b.z>0)b.z-=b.vz*t}
          const ok=this.hit(a,b);any=any||ok;
          if(t>0){a.x+=a.vx*t;a.y+=a.vy*t;b.x+=b.vx*t;b.y+=b.vy*t}
          const ex=b.x-a.x,ey=b.y-a.y,ez=b.z+b.R-a.z-a.R,d=hyp(ex,ey,ez)||1e-9;
          if(d<s){const q=(s-d)/2/d*(1+1e-9);if(a.hole<0||b.hole<0){a.x-=ex*q;a.y-=ey*q;b.x+=ex*q;b.y+=ey*q}}
        }}
      if(!any)break;
    }
    for(const b of B)if(b.on&&b.mv)this.edges(b);
    if(this.trk)this.trk.push([B[0].x,B[0].y,B[0].z]);
    return dt;
  }
  /* avance de dt secondes ; renvoie faux quand tout est arrêté */
  run(dt){let t=dt;while(t>1e-7){if(!this.moving())return false;t-=this.step(t)}return true}
  /* simulation entière, pour l'adversaire et l'aide à la visée */
  finish(lim,stop){let n=0;const T=this.t+(lim||40);while(this.moving()&&this.t<T&&n++<60000){this.step(.005);if(stop&&stop(this))break}return this}
}
/* orientation : quaternion tourné par la vitesse angulaire, pour voir les billes rouler et pivoter */
function spinQ(b,dt){
  const w=hyp(b.wx,b.wy,b.wz);if(w<1e-5)return;const a=w*dt/2,s=Math.sin(a)/w,x=b.wx*s,y=b.wy*s,z=b.wz*s,c=Math.cos(a),[X,Y,Z,W]=b.q;
  const q=[c*X+x*W+y*Z-z*Y,c*Y-x*Z+y*W+z*X,c*Z+x*Y-y*X+z*W,c*W-x*X-y*Y-z*Z],n=1/hyp(...q);b.q=q.map(v=>v*n);
}

/* ==================== 2. règles ====================
   Partie P (objet JSON pur, sauvé entre deux coups) :
     g discipline, v variante, T clé de la table, b billes, turn joueur au trait (0 ou 1), np nombre de joueurs, ai niveau de l'adversaire ou '',
     ih bille en main : '' non, 'any' partout, 'kit' derrière la ligne, 'D' dans le D ; brk : coup de casse, over : null ou {w: vainqueur, t: raison}
   GAMES[g] : rack(P) place les billes, legal(P) billes que la blanche peut toucher d'abord, done(P,r) applique le coup.
   r, résumé d'un coup : first première bille touchée, pots [numéros], scr blanche perdue, off billes sorties, rails bandes après le premier contact,
     cush bandes de la bille jouée avant la dernière bille touchée, hits billes touchées par la bille jouée */
const rnd=(a,b)=>a+Math.random()*(b-a);
const SPOT={us:T=>({foot:T.L/4,head:-T.L/4}),uk:T=>({foot:T.L/4,head:-T.L*.3}),sn:T=>({foot:T.L/4,head:-T.L/2+.737,D:.292}),ca:T=>({foot:T.L/4,head:-T.L/4})};
const TT=P=>TABLES[P.T],spots=P=>SPOT[P.T](TT(P));
const cueOf=P=>P.g==='ca'?P.turn:0;
function free(P,x,y,skip){for(const b of P.b)if(b.on&&b.n!==skip&&hyp(b.x-x,b.y-y)<b.R+TT(P).R+.0006)return false;return true}
/* remise d'une bille sur sa mouche, ou au plus près sur l'axe */
function respot(P,n,x,y){const b=P.b.find(b=>b.n===n),T=TT(P);let k=0,d=0;for(;k<4000;k++){d=(k&1?-1:1)*(k>>1)*.002;const X=x+Math.abs(d)*(k&1?1:-1);if(Math.abs(X)<T.L/2-T.R&&free(P,X,y,n)){x=X;break}}Object.assign(b,{x,y,z:0,on:1,hole:-1});still(b)}
function zone(P,x,y){
  const T=TT(P),R=P.b[cueOf(P)].R,S=spots(P);if(Math.abs(x)>T.L/2-R||Math.abs(y)>T.W/2-R)return false;
  if(P.ih==='kit')return x<=S.head;if(P.ih==='D')return x<=S.head&&hyp(x-S.head,y)<=S.D;return true;
}
const okPlace=(P,x,y)=>zone(P,x,y)&&free(P,x,y,cueOf(P));
function putCue(P){ /* blanche posée au mieux dans sa zone */
  const S=spots(P),c=P.b[cueOf(P)];Object.assign(c,{z:0,on:1,hole:-1});still(c);
  const L=P.ih==='any'&&!P.brk?[c.lx!==undefined?[c.lx,c.ly]:[S.head,0]]:[[S.head-(P.ih==='D'?.05:.03),P.g==='sn'?.12:.0]];
  for(let i=0;i<900;i++){const [x,y]=i<L.length?L[i]:[rnd(-TT(P).L/2,P.ih==='any'?TT(P).L/2:S.head),rnd(-TT(P).W/2,TT(P).W/2)];if(okPlace(P,x,y)){c.x=x;c.y=y;return}}
}
/* triangle : espace de quelques centièmes de millimètre entre les billes, comme dans un vrai triangle ; aucune casse n'est identique */
function tri(P,ids,rows){const T=TT(P),R=T.R,S=spots(P);let q=0;for(let r=0;r<rows.length;r++)for(let i=0;i<rows[r];i++){const g=()=>rnd(-.00006,.00006);P.b.push(mkBall(ids[q++],S.foot+r*(R+.00009)*Math.sqrt(3)+g(),(i-(rows[r]-1)/2)*2*(R+.00009)+g(),T))}}
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const grp=n=>n===8?2:n<8?0:1;
const left=(P,k)=>P.b.filter(b=>b.on&&b.n>0&&b.n!==8&&grp(b.n)===k).length;
const other=P=>P.np>1?1-P.turn:P.turn;
const GN={b8:['pleines','rayées'],bb:['rouges','jaunes']};
/* issue commune : faute, main gardée ou rendue */
function pass(P,keep){if(!keep)P.turn=other(P)}
function foul(P,t,ih){P.say=['Faute',t];P.foul=1;if(ih)P.ih=ih}

const GAMES={
  b8:{name:'8-Ball',T:'us',np:2,
    rack(P){const s=shuf([1,2,3,4,5,6,7]),r=shuf([9,10,11,12,13,14,15]);const o=new Array(15);o[4]=8;const c=Math.random()<.5;o[10]=c?s.pop():r.pop();o[14]=c?r.pop():s.pop();const q=shuf(s.concat(r));for(let i=0;i<15;i++)if(!o[i])o[i]=q.pop();tri(P,o,[1,2,3,4,5]);P.grp=[-1,-1];P.ih='kit'},
    legal(P){const k=P.grp[P.turn],L=P.b.filter(b=>b.on&&b.n>0);if(P.brk)return L.map(b=>b.n);if(k<0)return L.filter(b=>b.n!==8).map(b=>b.n);return left(P,k)?L.filter(b=>grp(b.n)===k).map(b=>b.n):[8]},
    done(P,r){
      const me=P.turn,k=P.grp[me],ok=P.legalBefore,was=P.brk,half=k>=0&&!P.leftBefore;P.brk=0;
      const bad=r.scr?'La blanche est tombée':r.off.length?'Une bille est sortie de la table':r.first<0?'Aucune bille touchée':!ok.includes(r.first)?'Mauvaise bille touchée en premier':!r.pots.length&&!r.rails?'Aucune bande touchée après le contact':'';
      if(r.pots.includes(8)||r.off.includes(8)){
        if(was){respot(P,8,spots(P).foot,0);r.pots=r.pots.filter(n=>n!==8);r.off=r.off.filter(n=>n!==8)}
        else{const w=half&&!bad&&r.pots.includes(8)?me:other(P);P.over={w,t:w===me?'La 8 est empochée':bad?`Faute en jouant la 8 : ${bad.toLowerCase()}`:'La 8 est tombée trop tôt'};return}
      }
      if(bad){foul(P,bad,was?'kit':'any');pass(P);return}
      if(was){if(r.pots.length)P.say=['Belle casse','Table ouverte'];pass(P,r.pots.length);return}
      let keep;
      if(k<0){if(r.pots.length){P.grp[me]=grp(r.pots[0]);P.grp[1-me]=1-P.grp[me];P.say=[P.np>1?`${pname(P,me)} : ${GN[P.g][P.grp[me]]}`:'','Les groupes sont attribués'];keep=true}}
      else keep=r.pots.some(n=>grp(n)===k);
      pass(P,keep);if(!left(P,P.grp[P.turn]>=0?P.grp[P.turn]:0)&&P.grp[P.turn]>=0&&!P.say)P.say=['Sur la 8',''];
    }},
  b9:{name:'9-Ball',T:'us',np:2,
    rack(P){const o=[1],q=shuf([2,3,4,5,6,7,8]);for(let i=1;i<9;i++)o[i]=i===4?9:q.pop();tri(P,o,[1,2,3,2,1]);P.fl=[0,0];P.ih='kit'},
    legal(P){return[Math.min(...P.b.filter(b=>b.on&&b.n>0).map(b=>b.n))]},
    done(P,r){
      const me=P.turn,lo=P.legalBefore[0];P.brk=0;
      const bad=r.scr?'La blanche est tombée':r.off.length?'Une bille est sortie de la table':r.first<0?'Aucune bille touchée':r.first!==lo?`Il fallait toucher la ${lo} en premier`:!r.pots.length&&!r.rails?'Aucune bande touchée après le contact':'';
      if(bad){
        if(r.pots.includes(9)||r.off.includes(9))respot(P,9,spots(P).foot,0);
        P.fl[me]++;if(P.fl[me]>=3&&P.np>1){P.over={w:other(P),t:'Trois fautes de suite'};return}
        foul(P,bad+(P.fl[me]===2&&P.np>1?'. Deuxième faute de suite':''),'any');pass(P);return;
      }
      P.fl[me]=0;if(r.pots.includes(9)){P.over={w:me,t:'La 9 est empochée'};return}
      pass(P,r.pots.length);
    }},
  bb:{name:'Blackball',T:'uk',np:2,
    rack(P){const o=[1,9,2,3,8,10,11,4,12,5,6,13,7,14,15];tri(P,o,[1,2,3,4,5]);P.grp=[-1,-1];P.vis=1;P.ih='kit'},
    legal(P){const k=P.grp[P.turn],L=P.b.filter(b=>b.on&&b.n>0);if(P.brk||P.fs)return L.filter(b=>b.n!==8||P.brk||P.fs).map(b=>b.n);if(k<0)return L.filter(b=>b.n!==8).map(b=>b.n);return left(P,k)?L.filter(b=>grp(b.n)===k).map(b=>b.n):[8]},
    done(P,r){
      const me=P.turn,k=P.grp[me],ok=P.legalBefore,was=P.brk,half=k>=0&&!P.leftBefore,fs=P.fs;P.brk=0;P.fs=0;
      const bad=r.scr?'La blanche est tombée':r.off.length?'Une bille est sortie de la table':r.first<0?'Aucune bille touchée':!ok.includes(r.first)?'Mauvaise bille touchée en premier':!r.pots.length&&!r.rails?'Aucune bande touchée après le contact':!fs&&!was&&k>=0&&r.pots.length&&!r.pots.some(n=>grp(n)===k||n===8)?'Bille adverse empochée':'';
      if(r.pots.includes(8)||r.off.includes(8)){
        if(was){const b=P.b.slice();P.b=[b[0]];P.say=['Noire à la casse','On recommence la casse'];GAMES.bb.rack(P);P.brk=1;putCue(P);return}
        const w=half&&!bad&&r.pots.includes(8)?me:other(P);P.over={w,t:w===me?'La noire est empochée':bad?`Faute en jouant la noire : ${bad.toLowerCase()}`:'La noire est tombée trop tôt'};return;
      }
      if(bad){foul(P,bad+(P.np>1?' : coup franc, puis un second coup':''),r.scr?'kit':'');pass(P);P.vis=2;P.fs=1;return}
      let keep=was&&r.pots.length;
      if(!was){if(k<0){if(r.pots.length){P.grp[me]=grp(r.pots[0]);P.grp[1-me]=1-P.grp[me];P.say=[P.np>1?`${pname(P,me)} : ${GN.bb[P.grp[me]]}`:'','Les groupes sont attribués'];keep=true}}else keep=r.pots.some(n=>grp(n)===k)}
      if(keep)return;if(P.vis>1){P.vis--;P.say=['Second coup','Vous gardez la main'];if(P.ai&&me===1)P.say=['Second coup',''];return}
      pass(P);P.vis=1;
    }},
  sn:{name:'Snooker',T:'sn',np:2,
    rack(P){const n=P.v==='15'?15:6,T=TT(P),S=spots(P),R=T.R;P.b.length=1;const add=(i,x,y)=>P.b.push(mkBall(i,x,y,T)),rows=n===15?5:3;let q=1;for(let r=0;r<rows;r++)for(let i=0;i<=r;i++){const g=()=>rnd(-.00005,.00005);add(q++,S.foot+2*R+.002+r*(R+.00008)*Math.sqrt(3)+g(),(i-r/2)*2*(R+.00008)+g())}
      for(let c=16;c<=21;c++)add(c,...SNS(P,c));P.sc=[0,0];P.ph='red';P.br=0;P.hb=[0,0];P.ih='D'},
    legal(P){const L=P.b.filter(b=>b.on&&b.n>0).map(b=>b.n),reds=L.filter(n=>n<16);if(P.ph==='red'&&reds.length)return reds;if(P.ph==='col')return L.filter(n=>n>15);return[Math.min(...L.filter(n=>n>15))]},
    done(P,r){
      const me=P.turn,ok=P.legalBefore,val=n=>n<16?1:n-14,ph=P.ph;P.brk=0;
      const red=ph==='red'&&ok[0]<16,on=r.first>=0&&ok.includes(r.first)?(red?'r':r.first):null,wrong=r.pots.filter(n=>red?n>15:n!==r.first);
      const bad=r.scr?'La blanche est tombée':r.off.length?'Une bille est sortie de la table':r.first<0?'Aucune bille touchée':on===null?'Mauvaise bille touchée en premier':wrong.length?'Mauvaise bille empochée':'';
      const back=n=>{if(n>15)respot(P,n,...SNS(P,n))};
      if(bad){
        const v=Math.max(4,...[r.first>0?val(r.first):0,...r.pots.map(val),...r.off.map(val),ph==='clr'?val(ok[0]):0]);P.sc[other(P)]+=P.np>1?v:0;
        for(const n of[...r.pots,...r.off].sort((a,b)=>b-a))back(n);
        foul(P,`${bad}${P.np>1?`, ${v} points à l’adversaire`:''}`,r.scr?'D':'');P.br=0;pass(P);P.ph=snPh(P);return;
      }
      let pts=0;for(const n of r.pots)pts+=val(n);P.sc[me]+=pts;P.br+=pts;if(P.br>P.hb[me])P.hb[me]=P.br;
      if(!pts){P.br=0;pass(P);P.ph=snPh(P);return}
      if(red)P.ph='col';
      else if(ph==='col'){for(const n of r.pots)back(n);P.ph=snPh(P)}
      else if(r.pots.includes(21)){
        if(P.np>1&&P.sc[0]===P.sc[1]){back(21);P.say=['Égalité','La noire est remise en jeu'];P.ih='D';P.turn=Math.random()<.5?0:1;return}
        P.over={w:P.np>1?(P.sc[0]>P.sc[1]?0:1):0,t:`${P.sc[0]} à ${P.sc[1]}`};return}
      if(P.br>=10&&pts)P.say=[`Série de ${P.br}`,''];
    }},
  ca:{name:'Carambole',T:'ca',np:2,
    rack(P){const S=spots(P),T=TT(P);P.b=[mkBall(0,S.head,-.1825,T),mkBall(1,S.head,0,T),mkBall(2,S.foot,0,T)];P.b[0].x=S.head;P.sc=[0,0];P.in=[0,0];P.br=0;P.hb=[0,0];P.goal={l:30,1:15,3:8}[P.v];P.ih=''},
    legal(P){return P.b.filter(b=>b.n!==P.turn).map(b=>b.n)},
    done(P,r){
      const me=P.turn,need={l:0,1:1,3:3}[P.v],S=spots(P);P.brk=0;
      for(const b of P.b)if(!b.on)respot(P,b.n,b.n===2?S.foot:S.head,0);
      if(r.hits.length===2&&r.cush>=need&&!r.off.length){P.sc[me]++;P.br++;if(P.br>P.hb[me])P.hb[me]=P.br;P.say=[P.br>1?`Série de ${P.br}`:'Point',need?`${r.cush} bande${r.cush>1?'s':''}`:''];if(P.sc[me]>=P.goal){P.in[me]++;P.over={w:me,t:`${P.sc[0]} à ${P.sc[1]}`}}return}
      if(r.hits.length===2&&need)P.say=['Carambolage trop court',`${r.cush} bande${r.cush>1?'s':''} sur ${need}`];
      P.in[me]++;P.br=0;pass(P);
      if(P.np===1&&P.in[0]>=P.maxin)P.over={w:0,t:`${P.sc[0]} points en ${P.in[0]} reprises`};
    }},
  ch:{name:'Contre la montre',T:'us',np:1,
    rack(P){tri(P,shuf([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]),[1,2,3,4,5]);P.time=0;P.sh=0;P.ih='kit'},
    legal:P=>P.b.filter(b=>b.on&&b.n>0).map(b=>b.n),
    done(P,r){P.brk=0;P.sh++;if(r.scr||r.off.length){P.time+=10;foul(P,'10 secondes de pénalité','any')}for(const n of r.off)respot(P,n,spots(P).foot,0);if(!P.b.some(b=>b.on&&b.n>0))P.over={w:0,t:`Table vidée en ${P.sh} coups`}}},
  en:{name:'Entraînement',T:'us',np:1,
    rack(P){const T=TT(P);if(P.v==='ca'){P.T='ca';P.b=[];const q={T:'ca',g:'ca',v:'l',b:[]};GAMES.ca.rack(q);P.b=q.b;return}if(P.v==='sn'){const q={T:'sn',g:'sn',v:'6',b:P.b.slice(0,1)};GAMES.sn.rack(q);P.b=q.b}else if(P.v==='15')tri(P,shuf([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]),[1,2,3,4,5]);else{for(let n=1;n<=6;n++)for(let k=0;k<400;k++){const x=rnd(-T.L/2+.15,T.L/2-.15),y=rnd(-T.W/2+.12,T.W/2-.12);if(free(P,x,y,-1)){P.b.push(mkBall(n+(n>3?5:0),x,y,T));break}}}P.ih='any'},
    legal:P=>P.b.filter(b=>b.on&&b.n!==cueOf(P)).map(b=>b.n),
    done(P,r){P.brk=0;if(r.scr)P.ih='any';if(!P.b.some(b=>b.on&&b.n>0))P.say=['Table vide','Replacez les billes depuis le menu']}},
  de:{name:'Défis',T:'us',np:1,
    rack(P){const D=DEFIS[P.v];P.T=D.T||'us';const T=TT(P);P.b=D.b.map(b=>mkBall(b[0],b[1]*T.L/2,b[2]*T.W/2,T));P.b.sort((a,b)=>a.n-b.n);P.ih='';P.try=0},
    legal:P=>P.b.filter(b=>b.on&&b.n>0).map(b=>b.n),
    done(P,r,w){P.brk=0;P.try++;const D=DEFIS[P.v],e=D.ok(P,r,w);if(e===true)P.over={w:0,t:P.try>1?`Réussi en ${P.try} essais`:'Réussi du premier coup'};else{P.say=['Raté',e||''];P.redo=1}}}
};
/* mouches du snooker */
function SNS(P,c){const T=TABLES.sn,S=SPOT.sn(T);return{16:[S.head,-S.D],17:[S.head,S.D],18:[S.head,0],19:[0,0],20:[S.foot,0],21:[T.L/2-.324,0]}[c]}
const snPh=P=>P.b.some(b=>b.on&&b.n>0&&b.n<16)?'red':'clr';
const PN=['Joueur 1','Joueur 2'];
const pname=(P,i)=>P.np===1?'Vous':P.ai?(i?'Adversaire':'Vous'):PN[i];

/* ---------- résumé d'un coup à partir du journal de la simulation ---------- */
function digest(P,w){
  const c=cueOf(P),r={first:-1,pots:[],scr:false,off:[],rails:0,cush:0,hits:[],seq:[],own:0,banks:{}};let cu=0;
  for(const e of w.ev){
    if(e.k==='bb'&&(e.i===c||e.j===c)){const o=e.i===c?e.j:e.i;if(r.first<0)r.first=o;if(!r.hits.includes(o)){r.hits.push(o);r.cush=cu;r.seq.push(o)}}
    else if(e.k==='rail'&&!e.soft){if(e.i===c){if(e.t-(r.lc||-1)>.02){cu++;r.seq.push('b')}r.lc=e.t}else r.banks[e.i]=(r.banks[e.i]||0)+1;if(r.first>=0)r.rails++}
    else if(e.k==='pot'){if(e.i===c&&P.g!=='ca')r.scr=true;else{r.pots.push(e.i);(r.pk=r.pk||{})[e.i]=e.p}r.rails++}
    else if(e.k==='off'){if(e.i===c&&P.g!=='ca')r.scr=true;r.off.push(e.i)}
    else if(e.k==='bump'&&e.i===c&&e.t>.05)r.jump=1;
  }
  r.cuts=cu;return r;
}
function newGame(g,v,o){
  const P=Object.assign({g,v:v===undefined?'':v,T:GAMES[g].T,turn:0,np:GAMES[g].np,ai:'',ih:'',brk:1,over:null,say:null,foul:0},o||{});
  P.b=[mkBall(0,0,0,TT(P))];GAMES[g].rack(P);if(P.ih)putCue(P);P.ml=0;before(P);return P;
}
/* à relever avant chaque coup */
function before(P){P.legalBefore=GAMES[P.g].legal(P);const k=P.grp?P.grp[P.turn]:-1;P.leftBefore=k>=0?left(P,k):1;P.say=null;P.foul=0}
/* fin du coup : règles, remise de la blanche, coup suivant */
function settle(P,w){
  for(const b of w.b){const q=P.b.find(x=>x.n===b.n);if(q!==b)Object.assign(q,b,{q:q.q})}
  const r=digest(P,w);P.ih='';P.say=null;P.foul=0;GAMES[P.g].done(P,r,w);
  const c=P.b[cueOf(P)];if(!P.over&&!P.redo){if(!c.on&&!P.ih)P.ih=P.g==='sn'?'D':'any';if(P.ih){if(!c.on||!zone(P,c.x,c.y)||P.ih==='D')putCue(P)}}
  const s=P.say,f=P.foul;if(!P.over&&!P.redo)before(P);P.say=s;P.foul=f;return r;
}

/* ---------- défis : position, objectif, contrôle ; cotes en fractions de demi-table ---------- */
const only=(n,x)=>(P,r)=>r.scr?'La blanche est tombée':!r.pots.includes(n)?`La ${n} doit tomber`:x?x(P,r):true;
const DEFIS=[
  {n:'Plein centre',t:'Empochez la 1.',b:[[0,-.3,-.3],[1,.35,.35]],ok:only(1)},
  {n:'Coupe fine',t:'Empochez la 3 sur une coupe fine.',b:[[0,-.15,.1],[3,.55,.78]],ok:only(3)},
  {n:'Rétro',t:'Empochez la 2 et ramenez la blanche dans la moitié gauche.',b:[[0,.1,-.05],[2,.5,.42]],ok:only(2,P=>P.b[0].x<0||'La blanche doit revenir à gauche de la ligne médiane')},
  {n:'Coulé',t:'Empochez la 4, et la blanche doit toucher la bande du fond.',b:[[0,-.2,.0],[4,.25,.42]],ok:(P,r,w)=>r.scr?'La blanche est tombée':!r.pots.includes(4)?'La 4 doit tomber':w.ev.some(e=>e.k==='rail'&&e.i===0)&&P.b[0].x>.3?true:'La blanche doit finir à droite, après une bande'},
  {n:'Une bande',t:'Empochez la 5 après une bande.',b:[[0,-.55,-.1],[5,-.1,.55],[12,.2,.95],[13,-.35,.9]],ok:only(5,(P,r)=>r.banks[5]>=1||'La 5 doit toucher une bande')},
  {n:'Combinaison',t:'Jouez la 1 pour empocher la 9.',b:[[0,-.45,-.35],[1,.3,.3],[9,.72,.72]],ok:only(9,(P,r)=>r.first===1||'La 1 doit être touchée en premier')},
  {n:'Bande avant',t:'La 7 est masquée : touchez une bande d’abord, puis la 7.',b:[[0,-.6,0],[7,.5,0],[8,0,0],[10,0,.12],[11,0,-.12]],ok:(P,r)=>r.scr?'La blanche est tombée':r.first===7&&r.seq[0]==='b'?true:'Une bande, puis la 7 en premier'},
  {n:'Saut',t:'Passez par-dessus la 8 et touchez la 6. Relevez la queue.',b:[[0,-.3,0],[8,-.06,0],[12,-.06,.11],[13,-.06,-.11],[6,.5,0]],ok:(P,r)=>r.scr?'La blanche est tombée':r.first===6&&!r.cuts?true:r.first===6?'Sans toucher de bande':'Il faut sauter le barrage'},
  {n:'Deux d’un coup',t:'Empochez la 1 et la 2 dans le même coup.',b:[[0,-.1,-.25],[1,.55,.46],[2,.945,.905]],ok:(P,r)=>r.scr?'La blanche est tombée':r.pots.includes(1)&&r.pots.includes(2)||'Les deux billes doivent tomber'},
  {n:'Arrêt',t:'Empochez la 2 et laissez la blanche à moins de 15 cm du point de choc.',b:[[0,-.15,-.2],[2,.4,.4]],ok:(P,r,w)=>{if(r.scr)return'La blanche est tombée';if(!r.pots.includes(2))return'La 2 doit tomber';const d=hyp(P.b[0].x-.4*1.27,P.b[0].y-.4*.635)-.057;return d<.15||`La blanche finit à ${Math.round(d*100)} cm`}},
  {n:'Massé',t:'Contournez la 8 sans la toucher et touchez la 3, sans bande. Queue très relevée et effet latéral.',b:[[0,-.35,0],[8,-.12,0],[9,-.12,-.095],[10,-.12,.095],[3,.18,0]],ok:(P,r,w)=>{if(r.scr)return'La blanche est tombée';if(r.first!==3)return'Contournez le barrage';if(r.cuts)return'Sans toucher de bande';const q=w.trk&&w.trk.find(p=>p[0]>-.12*1.27);return!q||Math.abs(q[1])>.085||'Par le côté, sans sauter'}},
  {n:'Trois bandes',T:'ca',t:'Touchez la jaune et la rouge, avec au moins trois bandes avant la seconde.',b:[[0,-.5,-.45],[1,-.1,.55],[2,.72,-.5]],ok:(P,r)=>r.hits.length===2?r.cush>=3||`${r.cush} bande${r.cush>1?'s':''} seulement`:'Il faut toucher les deux billes'}
];

/* ==================== 3. adversaire ====================
   Il voit la table comme le joueur, simule ses coups avec le même moteur, puis tremble plus ou moins selon son niveau. */
const LEVELS={facile:{n:'Débutant',er:.022,ev:.14,pw:0,k:10},moyen:{n:'Amateur',er:.0085,ev:.09,pw:.4,k:16},difficile:{n:'Confirmé',er:.0034,ev:.05,pw:1,k:26},expert:{n:'Maître',er:.0011,ev:.025,pw:1,k:40}};
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*PI*Math.random());
/* le couloir de largeur r entre deux points est-il libre ? */
function clear(B,x0,y0,x1,y1,r,skip){const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy||1e-9;for(const b of B){if(!b.on||skip.includes(b.n))continue;const t=clamp(((b.x-x0)*dx+(b.y-y0)*dy)/l,0,1);if(hyp(b.x-x0-t*dx,b.y-y0-t*dy)<r+b.R-.0004)return false}return true}
/* coups directs : bille, poche, angle de visée et facilité de 0 à 1 */
function pots(P,B,cx,cy,ids,cR){
  const T=TT(P),G=geo(T),out=[];
  for(const n of ids){const o=B.find(b=>b.n===n&&b.on);if(!o)continue;
    G.pk.forEach((p,i)=>{
      const k=i>3?.012:.022,px=p.mx+p.ox*k,py=p.my+p.oy*k,d=hyp(px-o.x,py-o.y),ux=(px-o.x)/d,uy=(py-o.y)/d,ap=ux*p.ox+uy*p.oy;if(ap<(i>3?.5:.3))return;
      const gx=o.x-ux*(o.R+cR),gy=o.y-uy*(o.R+cR),e=hyp(gx-cx,gy-cy),vx=(gx-cx)/e,vy=(gy-cy)/e,cut=vx*ux+vy*uy;if(cut<.18)return;
      if(!clear(B,o.x,o.y,px,py,o.R,[n,0])||!clear(B,cx,cy,gx,gy,cR,[n,0]))return;
      const tol=Math.max(.0006,(p.w*(i>3?ap*ap:.6+.4*ap)/2-o.R*.72)/d)*cut*(2*o.R)/Math.max(.15,e);out.push({n,p:i,a:Math.atan2(vy,vx),cut,e,d,ease:clamp(tol/.02,0,1)});
    })}
  return out.sort((a,b)=>b.ease-a.ease);
}
const ease=(P,Q)=>{const c=Q.b[cueOf(Q)];if(!c.on)return 0;const L=pots(Q,Q.b,c.x,c.y,GAMES[Q.g].legal(Q),c.R);return L.length?L[0].ease*.8+(L[1]?L[1].ease*.2:0):0};
const copy=P=>{const Q=Object.assign({},P);Q.b=P.b.map(b=>Object.assign({},b));if(P.grp)Q.grp=P.grp.slice();if(P.sc)Q.sc=P.sc.slice();if(P.in)Q.in=P.in.slice();if(P.hb)Q.hb=P.hb.slice();if(P.fl)Q.fl=P.fl.slice();return Q};
/* essaie un coup sur une copie : renvoie sa valeur */
function trial(P,s){
  const Q=copy(P),w=new World(TT(P),Q.b),me=P.turn;w.strike(cueOf(P),Math.cos(s.a),Math.sin(s.a),s.v,s.x,s.y,s.el||.03);w.finish(25);const sc=Q.sc?Q.sc[me]-Q.sc[1-me]:0,r=settle(Q,w);
  let val;if(Q.over)val=Q.over.w===me?1e3:-1e3;else if(P.g==='ca'){val=Q.turn===me?100+caEase(Q):0}
  else{const d=Q.sc?(Q.sc[me]-Q.sc[1-me]-sc)*6:0;val=Q.turn===me?100+d+ease(P,Q)*60+(Q.grp&&P.grp[me]>=0?-8*(r.pots.filter(n=>grp(n)!==P.grp[me]).length):0):Q.foul?-70+d:(Q.ih?-60:0)-ease(P,Q)*70+d}
  return val;
}
/* carambole : préférer des billes proches l'une de l'autre */
const caEase=Q=>{const [a,b,c]=Q.b;return 20/(1+2*(hyp(a.x-b.x,a.y-b.y)+hyp(b.x-c.x,b.y-c.y)+hyp(a.x-c.x,a.y-c.y)))};
/* recherche par étapes : chaque yield rend la main à l'affichage */
function* think(P,lv){
  const L=LEVELS[lv]||LEVELS.moyen,c=P.b[cueOf(P)],T=TT(P);let cand=[],best=null;
  const add=(s,val)=>{cand.push(Object.assign({val},s))};
  if(P.ih&&!P.brk){ /* bille en main : la meilleure place parmi des essais */
    let bv=-1,bp=null;const S=spots(P);for(let i=0;i<220;i++){const x=rnd(-T.L/2+.06,P.ih==='any'?T.L/2-.06:S.head),y=rnd(-T.W/2+.06,T.W/2-.06);if(!okPlace(P,x,y))continue;const e=pots(P,P.b,x,y,GAMES[P.g].legal(P),c.R),v=e.length?e[0].ease*(e[0].e>.25?1:.6):0;if(v>bv){bv=v;bp=[x,y]}if(i%40===39)yield null}
    if(bp){c.x=bp[0];c.y=bp[1]}
  }
  if(P.brk&&P.g!=='ca'){
    if(P.ih){const S=spots(P);for(let k=0;k<60;k++){const y=P.g==='sn'?rnd(-.24,.24):rnd(-T.W*.3,T.W*.3),x=S.head-.01-rnd(0,.05);if(okPlace(P,x,y)){c.x=x;c.y=y;break}}}
    if(P.g==='sn'){for(let i=0;i<70;i++){const s=snBreak(P,c);add(s,trial(P,s));if(i%4===3)yield null}}
    else{const S=spots(P),a=Math.atan2(-c.y,S.foot-c.x);best={a,v:PHY.vmax*rnd(.86,.98),x:0,y:.08};return shake(best,L,.5)}
  }else if(P.g==='ca'){
    const need={l:0,1:1,3:3}[P.v];for(let i=0;i<L.k*(need>1?26:11);i++){
      let a;if(i%4===3||need>1&&i%3===2)a=rnd(-PI,PI);else{const o=P.b.filter(b=>b.n!==P.turn)[i&1],d=hyp(o.x-c.x,o.y-c.y);a=Math.atan2(o.y-c.y,o.x-c.x)+Math.asin(clamp(rnd(-.98,.98)*2*T.R/d,-1,1))}
      const s={a,v:need>1?rnd(1.6,4.4):rnd(.7,3),x:rnd(-.45,.45)*(need?1:.6),y:rnd(-.4,.4)};const v=trial(P,s);if(v>=100)add(s,v);if(i%3===2)yield null;if(cand.length>=7)break}
    if(!cand.length){const o=P.b.filter(b=>b.n!==P.turn)[0];add({a:Math.atan2(o.y-c.y,o.x-c.x)+rnd(-.05,.05),v:2,x:0,y:0},0)}
  }else{
    const D=pots(P,P.b,c.x,c.y,GAMES[P.g].legal(P),c.R).slice(0,Math.max(2,L.k>>2));
    for(const q of D){
      const dist=q.d+q.e*q.cut,base=clamp(.75+dist*.55+.5*(1-q.cut),.8,4);
      /* l'entraînement entre les billes dévie la visée géométrique : la correction est cherchée par essais, comme un joueur l'apprend */
      for(const [x,y,k] of[[0,0,1],[0,.35,1],[0,-.38,1.25],[0,0,1.7],[.3,0,1.2],[-.3,0,1.2],[0,.3,1.9],[0,-.4,1.9]].slice(0,L.pw?L.pw<1?4:8:1)){
        let ok=null;for(const da of[0,.35,-.35,.8,-.8,1.4,-1.4]){const s={a:q.a+da*.012*(1-q.cut*.5)/Math.max(.35,q.e),v:base*k,x,y},v=trial(P,s);yield null;if(v>=90){ok={s,v};break}}
        if(ok)add(ok.s,ok.v+q.ease*40);
      }
      if(cand.length>=L.k)break;
    }
    if(cand.length<3||Math.max(...cand.map(s=>s.val))<100){ /* rien de sûr : bande, combinaison ou défense */
      const ids=GAMES[P.g].legal(P);for(let i=0;i<L.k*5;i++){const id=ids[Math.random()*ids.length|0],o=P.b.find(b=>b.n===id),G=geo(T);let tx=o.x,ty=o.y;if(i%3===2){const m=Math.random()*4|0;if(m<2)ty=(m?1:-1)*(G.Y-c.R)*2-ty;else tx=(m===2?1:-1)*(G.X-c.R)*2-tx}
        const d=hyp(tx-c.x,ty-c.y),s={a:Math.atan2(ty-c.y,tx-c.x)+rnd(-1,1)*2*T.R/d,v:rnd(.7,3.2),x:rnd(-.3,.3),y:rnd(-.35,.35)};add(s,trial(P,s)-15);if(i%3===2)yield null}
    }
  }
  /* les meilleurs coups sont rejoués avec le tremblement du niveau : on garde celui qui pardonne le plus */
  cand.sort((a,b)=>b.val-a.val);const top=cand.slice(0,L.pw?6:2);let bv=-1e9;
  for(const s of top){let m=s.val;const n=L.pw?5:1;for(let i=0;i<n;i++){m+=trial(P,shake(s,L,1));yield null}m/=n+1;if(m>bv){bv=m;best=s}}
  return shake(best,L,1);
}
function snBreak(P,c){const R=TABLES.sn.R,rows=P.v==='15'?5:3,S=spots(P),x=S.foot+2*R+(rows-1)*R*Math.sqrt(3),y=(rows-1)*R*(c.y>0?1:-1);return{a:Math.atan2(y-c.y,x-c.x)+rnd(-.9,.9)*2*R/hyp(x-c.x,y-c.y),v:rnd(1.5,2.6),x:rnd(-.3,.3),y:rnd(0,.2)}}
const shake=(s,L,k)=>({a:s.a+gauss()*L.er*k,v:clamp(s.v*(1+gauss()*L.ev*k),.15,PHY.vmax),x:clamp(s.x+gauss()*L.er*2*k,-.5,.5),y:clamp(s.y+gauss()*L.er*2*k,-.5,.5),el:s.el||.03});
const thinkNow=(P,lv)=>{const g=think(P,lv);let r;do r=g.next();while(!r.done);return r.value};

/* ==================== 4. rendu 3D ====================
   WebGL 2. La table est un maillage ; les billes sont calculées par lancer de rayon au pixel (reflets des lampes, du tapis et des billes voisines) ;
   les ombres portées sont tracées dans une carte de lumière du tapis, refaite seulement quand quelque chose bouge. */
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const QUAL={basse:{px:1.2,lm:512},moyenne:{px:1.75,lm:900},haute:{px:2.5,lm:1400}};
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const CLOTHS={bleu:lin('#1f5f88'),vert:lin('#1f6b40'),anglais:lin('#2a7a3a'),marine:lin('#264d86'),rouge:lin('#862535'),gris:lin('#555c66')};
const CLOTH0=['bleu','rouge','anglais','marine']; /* tapis d'origine de chaque table */
const COL={1:'#f0b400',2:'#1a3fae',3:'#d3201f',4:'#5a2a8c',5:'#ef6a13',6:'#0f7a41',7:'#8a1a22',8:'#141416'};
const GMAX=22;
let cv=null,gl=null,PR={},MB=null,MT=null,TX={},LM=null,VW=390,VH=700,DPR=2,cap=1,lost=false,lmDirty=true;
const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform vec3 uE;uniform vec4 uLa;uniform float uX;
const float PI=3.14159265;
/* trois lampes rectangulaires au-dessus de la table : uLa = écart, demi-longueur, demi-largeur, hauteur */
vec3 lampC(int i){return vec3(float(i-1)*uLa.x,0.,uLa.w);}
float diffuse(vec3 p,vec3 n,float wrap){float e=0.;for(int i=0;i<3;i++){vec3 l=lampC(i)-p;float d2=dot(l,l),d=sqrt(d2);e+=max(0.,(dot(n,l)/d+wrap)/(1.+wrap))*max(0.,l.z/d)/(d2+.12);}return e;}
float lamps(vec3 p,vec3 r,float soft){if(r.z<.02)return 0.;float t=(uLa.w-p.z)/r.z,s=0.;vec2 q=p.xy+r.xy*t;for(int i=0;i<3;i++){vec2 k=abs(q-lampC(i).xy)-uLa.yz;s+=smoothstep(soft,-soft,max(k.x,k.y));}return s;}
vec3 room(vec3 d){ /* salle sombre, appliques chaudes et floues */
  vec3 c=mix(vec3(.010,.008,.008),vec3(.021,.014,.011),smoothstep(-.02,.10,d.z))*smoothstep(1.1,.15,d.z);
  float a=atan(d.y,d.x);for(int i=0;i<10;i++){float f=float(i),b=f*.6283+.22*sin(f*2.3),x=abs(mod(a-b+PI,2.*PI)-PI),y=d.z-.13-.035*sin(f*4.1);
    c+=vec3(1.,.50,.19)*(.085*exp(-(x*x*26.+y*y*60.))+.42*smoothstep(.034,.026,length(vec2(x,y))));}
  return c;
}
vec3 tone(vec3 c){c*=uX;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
const VS_MESH=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;layout(location=3) in float aM;
uniform mat4 uM,uO;out vec3 vP,vN;out vec2 vU;flat out float vM;
void main(){vec4 p=uO*vec4(aP,1.);vP=p.xyz;vN=mat3(uO)*aN;vU=aU;vM=aM;gl_Position=uM*p;}`;
const FS_MESH=COMMON+`in vec3 vP,vN;in vec2 vU;flat in float vM;out vec4 o;
uniform sampler2D uS,uW,uF;uniform vec4 uT;uniform vec3 uC,uWd;uniform vec3 uK[6];uniform float uNk;uniform vec4 uLi;uniform vec2 uQ;
/* uT : demi-longueur, demi-largeur, marge de la carte de lumière, largeur des bandes ; uLi : ligne, rayon du D, mouche, rayon des billes */
float pocket(vec2 p){float d=9.;for(int i=0;i<6;i++){if(float(i)>=uNk)break;d=min(d,length(p-uK[i].xy)-uK[i].z);}return d;}
vec2 lmuv(vec2 p){return (p/(uT.xy+uT.z))*.5+.5;}
float disc(vec2 p,vec2 c,float r,float w){return smoothstep(r+w,r-w,length(p-c));}
void main(){
  vec3 n=normalize(vN),v=normalize(uE-vP);if(dot(n,v)<0.)n=-n;float nv=max(dot(n,v),0.);int m=int(vM+.5);vec3 c=vec3(0.);
  vec2 q=vP.xy;float w=fwidth(q.x)+fwidth(q.y);
  if(m==0||m==1){
    float k=pocket(q);if(k<0.)discard;
    vec3 a=texture(uF,q*7.).rgb,b=texture(uF,q*.63+.3).rgb;float fib=mix(.5,a.r,clamp(1.35-w*200.,0.,1.));
    vec3 al=uC*(.62+.76*fib)*(.965+.07*b.g);float E,ao=1.;
    if(m==0){
      vec4 s=texture(uS,lmuv(q));E=s.r*6.;ao=s.g;
      if(uLi.w>0.){ /* ligne de départ, D, mouches : craie fine */
        float h=w*.6+.0009,li=uLi.x>-8.?smoothstep(h,h*.3,abs(q.x-uLi.x))*step(abs(q.y),uT.y):0.;
        if(uLi.y>0.&&q.x<uLi.x)li=max(li,smoothstep(h,h*.3,abs(length(q-vec2(uLi.x,0.))-uLi.y)));
        li=max(li,disc(q,vec2(uLi.z,0.),.0045,w*.5)*.9);if(uLi.y>0.||uNk<1.)li=max(li,max(disc(q,vec2(0.),.0045,w*.5),uNk<1.?disc(q,vec2(uLi.x,0.),.0045,w*.5):0.));
        al=mix(al,vec3(.75),li*.34);}
      al*=mix(.25,1.,smoothstep(0.,.012,k));
    }else{E=diffuse(vP,n,.08);vec2 i=clamp(q,-uT.xy+.012,uT.xy-.012);ao=mix(.6,1.,texture(uS,lmuv(i)).g)*mix(.5,1.,smoothstep(0.,.022,vP.z));}
    c=al*(E*1.02+.05)*ao;c+=al*pow(1.-nv,3.)*.35*E*ao;                         /* duvet du tapis en lumière rasante */
  }else if(m==2||m==6||m==7){
    if(m==2&&pocket(q)<.0125)discard;
    vec3 a=m==7?texture(uW,vec2(vU.x*1.7,vU.y*.5)).rgb:texture(uW,vU).rgb;vec3 al=uWd*(.35+1.25*a);float sp=1.;
    if(m==7){float x=vU.x; /* queue, du procédé au talon */
      al=x<.006?vec3(.04,.16,.35):x<.019?vec3(.80,.77,.68):x<.5?vec3(.62,.42,.22)*(.75+.5*a.r):x<.513?vec3(.75,.72,.62):x<.60?vec3(.10,.035,.02)*(.5+a):x<.80?vec3(.018)*(.8+.5*step(.5,fract(x*260.))):x<.805?vec3(.75,.72,.62):vec3(.10,.035,.02)*(.5+a);sp=x<.006||(x>.6&&x<.8)?.12:1.;}
    if(m==2){ /* mouches de nacre sur la bande, tous les huitièmes */
      vec2 h=uT.xy,f=abs(q);float s=h.x/4.,rr=uT.w*.0+h.y+uQ.x,rx=h.x+uQ.x;float gx=abs(q.x-s*floor(q.x/s+.5)),gy=abs(q.y-s*floor(q.y/s+.5));
      float d=9.;if(f.y>h.y&&f.x<h.x-s*.5&&(uNk<1.||f.x>s*.5))d=length(vec2(gx,f.y-rr));if(f.x>h.x&&f.y<h.y-s*.5)d=min(d,length(vec2(gy,f.x-rx)));
      float e=smoothstep(.0062+w*.5,.0062-w*.5,d);al=mix(al,vec3(.82,.79,.72),e);}
    float E=m==6?diffuse(vP,n,.3)*.35:diffuse(vP,n,.05);c=al*(E*1.05+.05);
    vec3 r=reflect(-v,n);float F=(.045+.6*pow(1.-nv,5.))*sp;c+=F*(room(r)*1.6+vec3(1.,.95,.86)*lamps(vP,r,m==7?.20:.11)*(m==7?7.:2.3));
  }else if(m==3){vec3 r=reflect(-v,n);c=vec3(.014)*(diffuse(vP,n,.1)+.25)+(.03+.4*pow(1.-nv,5.))*(room(r)+vec3(1.,.95,.86)*lamps(vP,r,.22)*3.2);}
  else if(m==4){c=vec3(.020,.017,.015)*smoothstep(-.11,.03,vP.z)*(diffuse(vP,n,.4)+.1);}
  else{ /* parquet, avec l'ombre de la table */
    vec2 p=vP.xy*1.0;float row=floor(p.y/.14),of=fract(sin(row*91.7)*437.5),pl=floor((p.x+of*1.8)/1.3);vec3 a=texture(uW,vec2(p.x*.55+of*3.+pl*.37,p.y*3.6+pl*.61)).rgb;
    float gap=min(fract(p.y/.14),1.-fract(p.y/.14))*.14;gap=min(gap,min(fract((p.x+of*1.8)/1.3),1.-fract((p.x+of*1.8)/1.3))*1.3);
    vec3 al=vec3(.20,.105,.055)*(.35+1.1*a)*(.8+.4*fract(sin(pl*13.1+row*7.7)*91.3))*mix(.35,1.,smoothstep(0.,.003+w,gap));
    vec2 k=abs(vP.xy)-uT.xy-.18;float sh=smoothstep(-.05,.95,length(max(k,0.))+min(max(k.x,k.y),0.));float E=0.;for(int i=0;i<3;i++){vec3 l=lampC(i)-vP;float d2=dot(l,l);E+=l.z*l.z/d2/(d2+.3);}
    c=al*(E*.85*sh+.012);vec3 r=reflect(-v,n);c+=(.02+.35*pow(1.-nv,5.))*room(r)*sh;float far=length(vP.xy);c=mix(c,vec3(.010,.008,.008),smoothstep(2.6,7.5,far));
  }
  o=vec4(tone(c),1.);
}`;
/* carte de lumière : pénombre de chaque bille pour chaque lampe, ombre de la queue, occultation de contact */
const VS_QUAD=`#version 300 es
layout(location=0) in vec2 aQ;out vec2 vQ;void main(){vQ=aQ;gl_Position=vec4(aQ,0.,1.);}`;
const FS_LM=COMMON+`in vec2 vQ;out vec4 o;uniform vec4 uT;uniform vec4 uB[${GMAX}];uniform int uN;uniform vec3 uA0,uA1;uniform float uAo;
void main(){
  vec3 p=vec3(vQ*(uT.xy+uT.z),0.);float E=0.,lr=.55*sqrt(uLa.y*uLa.z);
  for(int i=0;i<3;i++){
    vec3 l=lampC(i)-p;float d2=dot(l,l),d=sqrt(d2);vec3 u=l/d;float s=1.;
    for(int j=0;j<${GMAX};j++){if(j>=uN)break;vec3 b=uB[j].xyz-p;float t=dot(b,u);if(t<0.)continue;float h=length(b-u*t),w=lr*t/d+.0012;if(h<uB[j].w+w)s*=mix(smoothstep(uB[j].w-w,uB[j].w+w,h),1.,.03);}
    if(uAo>0.){vec3 a=uA0-p,g=uA1-uA0;float A=dot(g,g),B=dot(g,u),C=dot(g,a),D=dot(u,a),k=A-B*B,tc=clamp(k>1e-6?(B*D-C)/k:0.,0.,1.);vec3 z=a+g*tc;float t=dot(z,u),h=length(z-u*t),r=mix(.0065,.0145,tc),w=lr*t/d+.001;s*=mix(1.,smoothstep(r-w,r+w,h),clamp(r/w,0.,1.)*uAo);}
    E+=u.z*u.z/(d2+.12)*s;
  }
  float ao=1.;for(int j=0;j<${GMAX};j++){if(j>=uN)break;vec3 b=uB[j].xyz;float d=length(b-p),R=uB[j].w;ao*=1.-.92*clamp(R*R*max(b.z,0.)/(d*d*d),0.,1.);}
  vec2 e=uT.xy-abs(p.xy);ao*=1.-.42*exp(-max(min(e.x,e.y),0.)/.017);
  o=vec4(E/6.,ao,0.,1.);
}`;
const VS_BALL=`#version 300 es
layout(location=0) in vec2 aQ;uniform mat4 uM;uniform vec3 uE;uniform vec4 uP;out vec3 vP;
void main(){vec3 f=uE-uP.xyz;float D=length(f);f/=D;vec3 r=normalize(cross(abs(f.z)>.98?vec3(1.,0.,0.):vec3(0.,0.,1.),f)),u=cross(f,r);float s=uP.w*1.07/sqrt(max(.05,1.-uP.w*uP.w/(D*D)));vP=uP.xyz+(r*aQ.x+u*aQ.y)*s;gl_Position=uM*vec4(vP,1.);}`;
const FS_BALL=COMMON+`in vec3 vP;out vec4 o;uniform mat4 uM;uniform vec4 uP,uRo,uT;uniform vec3 uC,uC1;uniform int uKd,uSelf,uN;uniform float uPx,uNm;
uniform vec4 uB[${GMAX}];uniform vec3 uBc[${GMAX}];uniform sampler2D uS,uD;uniform vec3 uCl;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec2 lmuv(vec2 p){return (p/(uT.xy+uT.z))*.5+.5;}
vec3 skin(vec3 l,float aa){
  vec3 c=uC1;
  if(uKd==2)c=mix(vec3(.80,.77,.68),uC1,smoothstep(aa,-aa,abs(l.z)-.56));
  if(uKd==1||uKd==2){float s=sign(l.x),d=length(l.yz);if(l.x*s>0.&&d<.5){float e=smoothstep(.42+aa,.42-aa,d);vec2 u=vec2(l.y*s,l.z)/.42;vec2 k=vec2(mod(uNm,4.),floor(uNm/4.));vec3 t=texture(uD,(k+.5+clamp(u,-1.,1.)*vec2(.47,-.47))/4.).rgb;c=mix(c,t*vec3(.82,.79,.70),e);}}
  if(uKd==3){vec3 a=abs(l);float m=max(a.x,max(a.y,a.z));c=mix(c,uC,smoothstep(.979-aa*.35,.979+aa*.35,m));}
  return c;
}
void main(){
  vec3 d=normalize(vP-uE),e=uE-uP.xyz;float R=uP.w,b=dot(e,d),t0=-b;vec3 cl=e+d*t0;float h=length(cl),px=uPx*t0;float al=clamp((R-h)/px+.5,0.,1.);if(al<=0.)discard;
  float s=sqrt(max(0.,R*R-h*h)),t=t0-s;vec3 n=normalize(e+d*t),p=uP.xyz+n*R,v=-d;float nv=max(dot(n,v),0.);
  vec4 z=uM*vec4(p,1.);gl_FragDepth=z.z/z.w*.5+.5;
  vec3 a=skin(rot(vec4(-uRo.xyz,uRo.w),n),px/R/max(nv,.25));
  /* lumière directe, masquée par les billes voisines */
  float E=diffuse(p,n,.12),sh=1.,ao=1.;vec3 L=normalize(vec3(clamp(p.x,-uLa.x,uLa.x),0.,uLa.w)-p),tint=vec3(0.);
  for(int j=0;j<${GMAX};j++){if(j>=uN)break;if(j==uSelf)continue;vec3 q=uB[j].xyz-p;float dd=dot(q,q);if(dd>.09)continue;float tt=dot(q,L),k=length(q-L*tt);if(tt>0.)sh*=mix(smoothstep(uB[j].w*.55,uB[j].w*1.25,k),1.,.25);float oc=clamp(uB[j].w*uB[j].w/dd*max(0.,dot(n,q)/sqrt(dd)),0.,1.);ao*=1.-oc*.75;tint+=uBc[j]*oc*.35;}
  vec2 g=p.xy+n.xy*R*1.1;vec4 lm=texture(uS,lmuv(g));float in0=step(abs(g.x),uT.x+.03)*step(abs(g.y),uT.y+.03);
  vec3 col=a*(E*sh*1.0+.055*ao+tint*E);
  /* le tapis éclairé renvoie sa couleur sous la bille */
  col+=a*uCl*lm.r*6.*lm.g*in0*(.5-.5*n.z)*(.5-.5*n.z)*1.1*ao;
  /* reflet : bille voisine, tapis, bois, lampes ou salle */
  vec3 r=reflect(d,n),rf;float F=.045+.9*pow(1.-nv,5.);float best=1e9;int hit=-1;
  for(int j=0;j<${GMAX};j++){if(j>=uN)break;if(j==uSelf)continue;vec3 q=p-uB[j].xyz;float B=dot(q,r),C=dot(q,q)-uB[j].w*uB[j].w,D=B*B-C;if(D>0.&&B<0.){float tt=-B-sqrt(D);if(tt>0.&&tt<best){best=tt;hit=j;}}}
  if(hit>=0){vec3 q=p+r*best,m=normalize(q-uB[hit].xyz);rf=uBc[hit]*(diffuse(q,m,.1)+.05)+lamps(q,reflect(r,m),.02)*.5;}
  else if(r.z<-.001){vec2 q=p.xy+r.xy*(p.z/-r.z);vec2 k=abs(q)-uT.xy;if(max(k.x,k.y)<0.){vec4 w=texture(uS,lmuv(q));rf=uCl*(w.r*6.*1.02+.05)*w.g;}else rf=vec3(.05,.022,.012);}
  else rf=room(r)+vec3(1.,.96,.88)*lamps(p,r,.014)*13.;
  col+=F*rf+lamps(p,r,.16)*.05*a;
  if(p.z<0.)col*=smoothstep(-R*1.8,0.,p.z);
  o=vec4(tone(col),1.)*al;
}`;
const VS_FLAT=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec4 aC;uniform mat4 uM;out vec4 vC;void main(){vC=aC;gl_Position=uM*vec4(aP,1.);}`;
const FS_FLAT=`#version 300 es
precision highp float;in vec4 vC;out vec4 o;void main(){o=vec4(vC.rgb*vC.a,vC.a);}`;
const FS_BACK=COMMON+`in vec2 vQ;out vec4 o;uniform vec3 uA,uBx,uBy;void main(){o=vec4(tone(room(normalize(uA+uBx*vQ.x+uBy*vQ.y))),1.);}`;

function prog(v,f){
  const p=gl.createProgram();for(const [t,s] of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u};
}
/* ---------- textures dessinées ---------- */
function canvasTex(w,h,draw,mip){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an&&mip)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;
}
function textures(){
  TX.num=canvasTex(1024,1024,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,1024,1024);x.fillStyle='#111';x.textAlign='center';x.textBaseline='middle';for(let n=1;n<16;n++){const cx=(n%4+.5)*256,cy=((n/4|0)+.5)*256;x.font=`700 ${n>9?150:184}px Helvetica,Arial,sans-serif`;x.fillText(n,cx,cy+8);if(n===6||n===9)x.fillRect(cx-44,cy+86,88,13)}});
  /* bois : veines étirées, raccord sur les bords */
  TX.wood=canvasTex(1024,256,(x,w,h)=>{const d=x.createImageData(w,h),rn=[];for(let i=0;i<512;i++)rn[i]=Math.random();const vn=(u,v,pu,pv)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,F=f*f*(3-2*f),G=g*g*(3-2*g),r=(a,b)=>rn[(((a%pu+pu)%pu)*57+((b%pv+pv)%pv)*131)%512];return lerp(lerp(r(i,j),r(i+1,j),F),lerp(r(i,j+1),r(i+1,j+1),F),G)};
    for(let y=0;y<h;y++)for(let X=0;X<w;X++){const u=X/w,v=y/h,a=vn(u*4,v*8,4,8),b=vn(u*6,v*64,6,64),c=vn(u*24,v*128,24,128),ring=.5+.5*Math.sin((v*10+a*2.6)*2*PI),q=clamp(.25+.35*ring*a+.35*b+.22*c,0,1),i=(y*w+X)*4,e=Math.pow(q,1.3)*235;d.data[i]=d.data[i+1]=d.data[i+2]=e;d.data[i+3]=255}x.putImageData(d,0,0)},1);
  /* tapis : fibres courtes (rouge) et nuances larges (vert) */
  TX.fib=canvasTex(512,512,(x,w,h)=>{const d=x.createImageData(w,h);const A=new Float32Array(w*h);for(let k=0;k<52000;k++){const px=Math.random()*w|0,py=Math.random()*h|0,l=2+Math.random()*5|0,a=(Math.random()-.5)*.5,dy=Math.random()<.5?0:Math.random()<.5?1:-1;for(let i=0;i<l;i++)A[((py+(i>>1)*dy+h)%h)*w+(px+i)%w]+=a}
    const L=new Float32Array(64*64).map(()=>Math.random());const sm=(u,v)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,F=f*f*(3-2*f),G=g*g*(3-2*g),r=(a,b)=>L[(b&15)*64+(a&15)];return lerp(lerp(r(i,j),r(i+1,j),F),lerp(r(i,j+1),r(i+1,j+1),F),G)};
    for(let i=0;i<w*h;i++){const X=i%w,y=i/w|0;d.data[i*4]=clamp(128+A[i]*150,0,255);d.data[i*4+1]=sm(X/32,y/32)*255;d.data[i*4+2]=128;d.data[i*4+3]=255}x.putImageData(d,0,0)},1);
}
/* ---------- maillage de la table ---------- */
function buildTable(key){
  const T=TABLES[key],G=geo(T),V=[],X=G.X,Y=G.Y,hn=PHY.cushh*T.R,cw=.05,ht=hn+.007,rw=key==='sn'?.10:key==='ca'?.12:.115;
  const v=(p,n,u,m)=>V.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],m),tri3=(a,b,c,n,u,m)=>{v(a,n[0],u[0],m);v(b,n[1],u[1],m);v(c,n[2],u[2],m)},quad=(a,b,c,d,na,nb,nc,nd,ua,ub,uc,ud,m)=>{tri3(a,b,c,[na,nb,nc],[ua,ub,uc],m);tri3(a,c,d,[na,nc,nd],[ua,uc,ud],m)};
  const Z=[0,0,1],O=[0,0],q1=(a,b,c,d,n,m)=>quad(a,b,c,d,n,n,n,n,O,O,O,O,m);
  q1([-X-.06,-Y-.06,0],[X+.06,-Y-.06,0],[X+.06,Y+.06,0],[-X-.06,Y+.06,0],Z,0);
  const nz=(x,y,z)=>{const l=hyp(x,y,z)||1;return[x/l,y/l,z/l]};
  /* bandes : nez, dessus légèrement bombé, retour sous le nez */
  for(const L0 of G.lines){
    const L=L0,hz=Math.abs(L[L.length-1][0]-L[0][0])>Math.abs(L[L.length-1][1]-L[0][1]),sg=hz?Math.sign(L[L.length>>1][1]||L[0][1]):Math.sign(L[L.length>>1][0]||L[0][0]),N=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)];let x=-(b[1]-a[1]),y=b[0]-a[0];const mid=hz?[0,sg]:[sg,0];const l=hyp(x,y)||1;x/=l;y/=l;if(x*mid[0]+y*mid[1]<0){x=-x;y=-y}return[x,y]});
    const ex=key==='ca'?cw:0,out=i=>{const p=L[i];return hz?[p[0]+(ex&&(i?ex:-ex)*Math.sign(L[L.length-1][0]-L[0][0])),sg*(Y+cw),ht]:[sg*(X+cw),p[1]+(ex&&(i?ex:-ex)*Math.sign(L[L.length-1][1]-L[0][1])),ht]};
    for(let i=0;i+1<L.length;i++){
      const a=L[i],b=L[i+1],na=N[i],nb=N[i+1],A=[a[0],a[1],hn],B=[b[0],b[1],hn],ro=.007,lim=(p,n,o)=>{const r=[p[0]+n[0]*ro,p[1]+n[1]*ro,ht-.0015],k=hz?1:0;if(sg*(o[k]-r[k])<0)r[k]=o[k];return r},Ao=out(i),Bo=out(i+1),A1=lim(a,na,Ao),B1=lim(b,nb,Bo),ta=nz(-na[0]*.8,-na[1]*.8,.6),tb=nz(-nb[0]*.8,-nb[1]*.8,.6);
      quad(A,B,B1,A1,ta,tb,Z,Z,O,O,O,O,1);quad(A1,B1,Bo,Ao,Z,Z,Z,Z,O,O,O,O,1);
      const f=p=>n=>[p[0]+n[0]*.013,p[1]+n[1]*.013,0],ua=nz(-na[0],-na[1],-.35),ub=nz(-nb[0],-nb[1],-.35);quad(f(a)(na),f(b)(nb),B,A,ua,ub,ta,tb,O,O,O,O,1);
    }
  }
  /* cadre : profil tourné autour d'un rectangle aux coins arrondis */
  const loop=(d,z,r)=>{const o=[],hx=X+d,hy=Y+d;for(const [sx,sy,a0] of[[1,1,0],[-1,1,PI/2],[-1,-1,PI],[1,-1,3*PI/2]])for(let i=0;i<=8;i++){const a=a0+i/8*PI/2;o.push([sx*(hx-r)+r*Math.cos(a),sy*(hy-r)+r*Math.sin(a),z,Math.cos(a),Math.sin(a)])}return o};
  const prof=[[cw,ht-.002,.001,0,2],[cw,ht+.001,.001,1,2],[cw+rw-.014,ht+.002,.055,1,2],[cw+rw-.004,ht-.002,.065,.75,2],[cw+rw,ht-.012,.07,.1,2],[cw+rw,-.045,.07,0,6],[cw+rw-.02,-.055,.06,-.5,6],[cw+rw-.03,-.19,.05,0,6],[cw+rw-.09,-.20,.04,-1,6]];
  for(let k=0;k+1<prof.length;k++){const [d0,z0,r0,n0]=prof[k],[d1,z1,r1,n1,m]=prof[k+1],A=loop(d0,z0,r0),B=loop(d1,z1,r1),n=A.length;
    for(let i=0;i<n;i++){const j=(i+1)%n,nn=(p,c)=>nz(p[3]*Math.sqrt(Math.max(0,1-c*c)),p[4]*Math.sqrt(Math.max(0,1-c*c)),c);const long=Math.abs(A[j][0]-A[i][0])>=Math.abs(A[j][1]-A[i][1]),uv=p=>long?[p[0]*.8+(p[1]>0?.37:0),(Math.abs(p[1])+p[2])*3.1]:[p[1]*.8+(p[0]>0?.61:.13),(Math.abs(p[0])+p[2])*3.1];
      quad(A[i],A[j],B[j],B[i],nn(A[i],n0),nn(A[j],n0),nn(B[j],n1),nn(B[i],n1),uv(A[i]),uv(A[j]),uv(B[j]),uv(B[i]),m)}}
  /* poches : bague de cuir, paroi, fond */
  for(const p of G.pk){const r=p.r+.0125,M=40;
    for(let i=0;i<M;i++){const a=i/M*2*PI,b=(i+1)/M*2*PI,P=(a,r,z)=>[p.x+r*Math.cos(a),p.y+r*Math.sin(a),z],nr=(a,c,s)=>nz(Math.cos(a)*c,Math.sin(a)*c,s),back=Math.cos((a+b)/2)*p.ox+Math.sin((a+b)/2)*p.oy;
      quad(P(a,r+.001,-.002),P(b,r+.001,-.002),P(b,r-.004,-.17),P(a,r-.004,-.17),nr(a,-1,.1),nr(b,-1,.1),nr(b,-1,.1),nr(a,-1,.1),O,O,O,O,4);tri3(P(a,r-.004,-.165),P(b,r-.004,-.165),[p.x,p.y,-.172],[Z,Z,Z],[O,O,O],4);
      if(back>(p.ox&&p.oy?-.10:.12)){const top=ht+.0015,S=[[r+.0135,top-.004,1,.3],[r+.0095,top+.0015,.45,1],[r+.003,top+.0015,-.3,1],[r-.0015,top-.004,-1,.4],[r-.001,-.01,-1,0]];for(let k=0;k<4;k++){const s=S[k],t=S[k+1];quad(P(a,s[0],s[1]),P(b,s[0],s[1]),P(b,t[0],t[1]),P(a,t[0],t[1]),nr(a,s[2],s[3]),nr(b,s[2],s[3]),nr(b,t[2],t[3]),nr(a,t[2],t[3]),O,O,O,O,3)}}
    }}
  /* pieds et sol */
  const F=-.79,box=(cx,cy,s)=>{for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]]){const a=[cx+dx*s-dy*s,cy+dy*s+dx*s],b=[cx+dx*s+dy*s,cy+dy*s-dx*s];quad([a[0],a[1],F],[b[0],b[1],F],[b[0],b[1],-.19],[a[0],a[1],-.19],[dx,dy,0],[dx,dy,0],[dx,dy,0],[dx,dy,0],[0,0],[0,.3],[.6,.3],[.6,0],6)}};
  for(const sx of[-1,1])for(const sy of[-1,1])box(sx*(X-.12),sy*(Y-.05),.075);if(T.L>3)for(const sy of[-1,1])box(0,sy*(Y-.05),.075);
  q1([-16,-16,F],[16,-16,F],[16,16,F],[-16,16,F],Z,5);
  const d=new Float32Array(V),vao=gl.createVertexArray(),bf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);meshAttr();gl.bindVertexArray(null);
  if(MT){gl.deleteVertexArray(MT.vao);gl.deleteBuffer(MT.bf)}MT={vao,bf,n:d.length/9,key,rw,cw,ht};lmDirty=true;
}
function meshAttr(){for(const [l,n,o] of[[0,3,0],[1,3,12],[2,2,24],[3,1,32]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)}}
/* queue : 1,45 m, de 12,5 mm au procédé à 29 mm au talon ; axe x, procédé à l'origine */
const CUEL=1.45;
function buildCue(){
  const V=[],M=20,S=[[0,.0042,-1],[.0022,.0058,-.5],[.008,.0062,0],[.027,.0062,0],[.3,.0068,0],[.72,.0098,0],[.744,.0102,0],[1.1,.0128,0],[1.4,.0144,0],[1.445,.0142,.3],[1.45,.0118,1]];
  const P=(s,a)=>[-s[0],s[1]*Math.cos(a),s[1]*Math.sin(a)],N=(s,a)=>{const c=Math.sqrt(1-s[2]*s[2]);return[-s[2],c*Math.cos(a),c*Math.sin(a)]},v=(s,i)=>{const a=i/M*2*PI;V.push(...P(s,a),...N(s,a),s[0]/CUEL,i/M,7)};
  for(let k=0;k+1<S.length;k++)for(let i=0;i<M;i++){const a=S[k],b=S[k+1];v(a,i);v(a,i+1);v(b,i+1);v(a,i);v(b,i+1);v(b,i)}
  for(const [s,x] of[[S[0],0],[S[S.length-1],-CUEL]])for(let i=0;i<M;i++){v(s,i);v(s,i+1);V.push(x,0,0,x?-1:1,0,0,-x/CUEL,0,7)}
  const d=new Float32Array(V),vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);meshAttr();gl.bindVertexArray(null);MB={vao,n:d.length/9};
}
let QV=null,FV=null,FB=null,lmTex=null,lmFb=null,lmW=0,lmH=0,lmKey='';
function initGL(){
  gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return false;MT=null;lmW=0;
  PR={mesh:prog(VS_MESH,FS_MESH),lm:prog(VS_QUAD,FS_LM),ball:prog(VS_BALL,FS_BALL),flat:prog(VS_FLAT,FS_FLAT),back:prog(VS_QUAD,FS_BACK)};
  textures();buildCue();
  QV=gl.createVertexArray();gl.bindVertexArray(QV);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  FV=gl.createVertexArray();gl.bindVertexArray(FV);FB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,FB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
  return true;
}
/* ---------- matrices et caméra ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const persp=(f,as,n,z)=>{const t=1/Math.tan(f/2);return[t/as,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]};
const sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cro=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hyp(...a)||1;return a.map(v=>v/l)},mix3=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const cam={e:[-1,0,1],t:[0,0,0],u:[0,0,1],f:.8,M:null,R:[1,0,0],U:[0,0,1],F:[1,0,0]};
function camSet(){
  const F=nrm(sub3(cam.t,cam.e)),R=nrm(cro(F,cam.u)),U=cro(R,F),e=cam.e,V=[R[0],U[0],-F[0],0,R[1],U[1],-F[1],0,R[2],U[2],-F[2],0,-dot3(R,e),-dot3(U,e),dot3(F,e),1];
  cam.F=F;cam.R=R;cam.U=U;cam.M=mul(persp(cam.f,VW/VH,.05,24),V);
}
/* point de l'écran (pixels de l'image) ↔ tapis */
function ray2(x,y,z){const t=Math.tan(cam.f/2),a=(x/VW*2-1)*t*VW/VH,b=(1-y/VH*2)*t,d=[0,1,2].map(i=>cam.F[i]+cam.R[i]*a+cam.U[i]*b);if(d[2]>-1e-4)return null;const k=((z||0)-cam.e[2])/d[2];return[cam.e[0]+d[0]*k,cam.e[1]+d[1]*k]}
function toScreen(p){const m=cam.M;if(!m)return null;const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<=0)return null;return[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w+1)/2*VW,(1-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w)/2*VH,w]}

/* apparence d'une bille : [genre, couleur, numéro] ; genres : 0 unie, 1 pleine, 2 rayée, 3 à points */
const IV=lin('#f6f1e2'),RED=lin('#c8242b'),YEL=lin('#f2c200');
const SNC=['#f3c613','#12743d','#7a3b16','#1450b8','#e87f9c','#101012'].map(lin),PCOL={};for(const k in COL)PCOL[k]=lin(COL[k]);
function look(P,n){
  if(P.g==='ca'||P.T==='ca')return n===0?[3,IV,0]:n===1?[3,YEL,0]:[3,RED,0];
  if(n===0)return[3,IV,0];
  if(P.T==='sn')return n<16?[0,RED,0]:[0,SNC[n-16],0];
  if(P.T==='uk')return n===8?[0,PCOL[8],0]:n<8?[0,RED,0]:[0,YEL,0];
  return n<9?[1,PCOL[n],n]:[2,PCOL[n-8],n];
}
/* V : ce qu'il faut dessiner : {P, balls, cue:{on, tip, dir}, lines:[…]} */
const LAMP=T=>[T.L*.285,T.L*.105,T.W*.135,T.L>3?1.12:.95],EXPO=T=>T.L>3?1.28:T.L<2?.86:.98;
function draw(V){
  if(!gl||lost)return;const P=V.P,T=TT(P);if(!MT||MT.key!==P.T)buildTable(P.T);
  const G=geo(T),W=cv.width,H=cv.height,la=LAMP(T),cloth=CLOTHS[pref.cloth]||CLOTHS[CLOTH0[T.cloth]],wood=T.wood?lin('#8a4a2a'):lin('#6e4630'),B=V.balls.filter(b=>b.on),tt=[G.X,G.Y,.08,MT.cw];
  const bb=new Float32Array(GMAX*4),bc=new Float32Array(GMAX*3);B.forEach((b,i)=>{bb.set([b.x,b.y,b.z+b.R,b.R],i*4);bc.set(look(P,b.n)[1],i*3)});
  const U=(p,k,...v)=>{const l=p.u[k];if(l)gl['uniform'+v.length+'f'](l,...v)},base=p=>{gl.useProgram(p.p);U(p,'uE',...cam.e);U(p,'uLa',...la);U(p,'uX',EXPO(T));U(p,'uT',...tt);if(p.u.uM)gl.uniformMatrix4fv(p.u.uM,false,cam.M);if(p.u.uB)gl.uniform4fv(p.u.uB,bb);if(p.u.uN)gl.uniform1i(p.u.uN,B.length)};
  const tex=(p,k,t,i)=>{if(!p.u[k])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u[k],i)};
  const c=V.cue,key=P.T+B.map(b=>b.x.toFixed(4)+b.y.toFixed(4)+b.z.toFixed(3)).join()+(c?c.tip.concat(c.dir).map(v=>v.toFixed(3)).join():'');
  /* carte de lumière */
  const lw=Math.round(QUAL[pref.q].lm*Math.min(1,cap+.2)),lh=Math.round(lw*(G.Y+.08)/(G.X+.08));
  if(lmW!==lw||lmH!==lh){if(lmTex){gl.deleteTexture(lmTex);gl.deleteFramebuffer(lmFb)}lmTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,lmTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,lw,lh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [a,b] of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);lmFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,lmFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,lmTex,0);lmW=lw;lmH=lh;lmKey=''}
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  if(key!==lmKey){lmKey=key;gl.bindFramebuffer(gl.FRAMEBUFFER,lmFb);gl.viewport(0,0,lw,lh);const p=PR.lm;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);base(p);U(p,'uAo',c?c.al===undefined?1:c.al:0);if(c){const a=c.tip,e=c.tip.map((v,i)=>v-c.dir[i]*CUEL);U(p,'uA0',...a);U(p,'uA1',...e)}gl.bindVertexArray(QV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);
  /* salle */
  {const p=PR.back,t=Math.tan(cam.f/2);base(p);U(p,'uA',...cam.F);U(p,'uBx',...cam.R.map(v=>v*t*VW/VH));U(p,'uBy',...cam.U.map(v=>v*t));gl.bindVertexArray(QV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  /* table, puis queue */
  const S=spots(P),p=PR.mesh,I=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);base(p);gl.uniformMatrix4fv(p.u.uO,false,I);tex(p,'uS',lmTex,0);tex(p,'uW',TX.wood,1);tex(p,'uF',TX.fib,2);U(p,'uC',...cloth);U(p,'uWd',...wood);U(p,'uNk',G.pk.length);U(p,'uQ',MT.cw+MT.rw*.52,0);
  const pk=new Float32Array(18);G.pk.forEach((k,i)=>pk.set([k.x,k.y,k.r],i*3));gl.uniform3fv(p.u.uK,pk);U(p,'uLi',S.head,S.D||0,S.foot,T.R);
  gl.bindVertexArray(MT.vao);gl.drawArrays(gl.TRIANGLES,0,MT.n);
  const cueDraw=()=>{if(!c)return;const x=c.dir,y=nrm(cro([0,0,1],x)),z=cro(x,y),q=c.tip;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uO,false,new Float32Array([...x,0,...y,0,...z,0,...q,1]));tex(p,'uS',lmTex,0);tex(p,'uW',TX.wood,1);tex(p,'uF',TX.fib,2);gl.bindVertexArray(MB.vao);gl.drawArrays(gl.TRIANGLES,0,MB.n)};cueDraw();
  /* aides à la visée, posées sur le tapis */
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  if(V.lines&&V.lines.length){gl.useProgram(PR.flat.p);gl.uniformMatrix4fv(PR.flat.u.uM,false,cam.M);gl.bindVertexArray(FV);gl.bindBuffer(gl.ARRAY_BUFFER,FB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V.lines),gl.DYNAMIC_DRAW);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,V.lines.length/7);gl.depthMask(true)}
  /* billes, de la plus lointaine à la plus proche */
  {const q=PR.ball;base(q);gl.uniform3fv(q.u.uBc,bc);tex(q,'uS',lmTex,0);tex(q,'uD',TX.num,1);U(q,'uCl',...cloth);U(q,'uPx',2*Math.tan(cam.f/2)/H);gl.bindVertexArray(QV);
    const O=B.map((b,i)=>[i,hyp(b.x-cam.e[0],b.y-cam.e[1],b.z+b.R-cam.e[2])]).sort((a,b)=>b[1]-a[1]);
    for(const [i] of O){const b=B[i],[k,col,n]=look(P,b.n);U(q,'uP',b.x,b.y,b.z+b.R,b.R);U(q,'uRo',...b.q);gl.uniform1i(q.u.uKd,k);gl.uniform1i(q.u.uSelf,i);U(q,'uNm',n);U(q,'uC1',...col);const d=P.T==='ca'&&b.n?[.02,.02,.02]:b.n===0?RED:[.02,.02,.02];U(q,'uC',...d);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
  gl.disable(gl.BLEND);
}
/* rubans et anneaux plats pour les aides : 7 nombres par sommet */
function ribbon(o,pts,w,c,a0,a1,z){for(let i=0;i+1<pts.length;i++){const p=pts[i],q=pts[i+1],dx=q[0]-p[0],dy=q[1]-p[1],l=hyp(dx,dy);if(l<1e-6)continue;const x=-dy/l*w/2,y=dx/l*w/2,t=i/(pts.length-1),u=(i+1)/(pts.length-1),A=lerp(a0,a1,t),B=lerp(a0,a1,u),Z=z||.0012;o.push(p[0]+x,p[1]+y,Z,...c,A,p[0]-x,p[1]-y,Z,...c,A,q[0]-x,q[1]-y,Z,...c,B,p[0]+x,p[1]+y,Z,...c,A,q[0]-x,q[1]-y,Z,...c,B,q[0]+x,q[1]+y,Z,...c,B)}}
function ring(o,x,y,r,w,c,a,fill){const n=36;for(let i=0;i<n;i++){const s=i/n*2*PI,t=(i+1)/n*2*PI,P=(k,R)=>[x+R*Math.cos(k),y+R*Math.sin(k),.0014,...c];if(fill)o.push(...P(s,0),fill,...P(s,r),fill,...P(t,r),fill);o.push(...P(s,r-w),a,...P(s,r),a,...P(t,r),a,...P(s,r-w),a,...P(t,r),a,...P(t,r-w),a)}}

/* ==================== 5. préférences, sons ==================== */
/* Sons calculés d'après la physique des chocs, sans enregistrement.
   Deux billes qui se heurtent ne tintent pas : leurs vibrations propres sont inaudibles. Ce qu'on entend est l'air poussé par leur arrêt
   et leur départ brusques. La force suit la loi de Hertz pendant environ 0,28 ms, plus brève quand le choc est vif (mesures : 0,25 à 0,3 ms) ;
   chaque bille rayonne comme une sphère accélérée, de réponse e^-u (cos u - sin u), u = ct/R. Le tapis renvoie une partie du son, puis la salle.
   Queue : contact d'environ 1 ms, et fût en bois qui résonne. Bande : contact long et mou, étoffe et bois. */
const SR=48000,mkN=s=>{let a=s|0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const SND={ /* fonctions pures : rendent des tableaux d'échantillons */
  /* choc rayonné par une sphère accélérée : dur, durée du contact en s ; R rayon ; lst [[retard, gain],…] */
  puls(dur,R,lst,len){
    const O=4,sr=SR*O,N=Math.ceil(len*sr),f=Math.ceil(dur*sr),w=343/R/sr,L=Math.ceil(8/w),p=new Float32Array(N),h=new Float32Array(L);for(let i=0;i<L;i++){const u=i*w;h[i]=Math.exp(-u)*(Math.cos(u)-Math.sin(u))}
    const q=new Float32Array(f+L);for(let i=0;i<f;i++){const F=Math.pow(Math.sin(PI*(i+.5)/f),1.5);for(let j=0;j<L;j++)q[i+j]+=F*h[j]}
    for(const [d,g] of lst){const o=Math.round(d*sr);for(let i=0;i<q.length&&i+o<N;i++)p[i+o]+=q[i]*g}
    /* retour à la cadence normale, avec filtre */
    const M=Math.floor(N/O),o=new Float32Array(M),K=24,c=[];let s=0;for(let k=-K;k<=K;k++){const x=k/O*.94,v=(k?Math.sin(PI*x)/(PI*x):1)*(.54+.46*Math.cos(PI*k/K));c.push(v);s+=v}for(let i=0;i<M;i++){let a=0;for(let k=-K;k<=K;k++){const j=i*O+k;if(j>=0&&j<N)a+=p[j]*c[k+K]}o[i]=a/s}return o;
  },
  norm(a,g){let m=0;for(const v of a)m=Math.max(m,Math.abs(v));m=(g||1)/(m||1);for(let i=0;i<a.length;i++)a[i]*=m;return a},
  add(o,a,t,g){const k=Math.round((t||0)*SR);for(let i=0;i<a.length&&i+k<o.length;i++)o[i+k]+=a[i]*(g===undefined?1:g);return o},
  /* corps qui résonne : [[fréquence, force, amortissement en s],…], attaque douce at */
  body(o,t,L,g,R,at){const k=Math.round(t*SR);for(const [f,a,d] of L){const w=TAU2*f*(1+(R()-.5)*.05)/SR,ph=R()*.6,n=Math.min(o.length-k,Math.ceil(d*7*SR)),A=a*g*(.8+.4*R()),e=Math.exp(-1/(d*SR)),q=1/(at||.0004)/SR;let x=1;for(let i=0;i<n;i++){o[i+k]+=A*x*Math.sin(w*i+ph)*Math.min(1,i*q);x*=e}}return o},
  /* souffle filtré : deux passe-bas et un passe-haut, enveloppe en cloche puis décroissance */
  hiss(o,t,len,lo,hi,g,R,at){const k=Math.round(t*SR),n=Math.min(o.length-k,Math.ceil(len*6*SR)),a=1-Math.exp(-TAU2*hi/SR),b2=1-Math.exp(-TAU2*lo/SR),A=(at||.0006)*SR;const q=new Float32Array(Math.max(0,n));let x=0,y=0,z=0,m=1e-9;for(let i=0;i<n;i++){const r=R()*2-1;x+=a*(r-x);y+=a*(x-y);z+=b2*(y-z);m=Math.max(m,Math.abs(q[i]=(y-z)*Math.min(1,i/A)*Math.exp(-i/(len*SR))))}for(let i=0;i<n;i++)o[i+k]+=q[i]*g/m;return o},
  ball(v,R){ /* bille contre bille, v en m/s */
    const r=.0286,dur=clamp(.00028*Math.pow(Math.max(v,.05),-.2),.00019,.00046)*(1+(R()-.5)*.06),c=.45+.5*R(),d=2*r*c/343,e=2*r*(.35+.5*R())/343;
    const o=SND.puls(dur,r,[[.0003,1],[.0003+d,-.92],[.0003+e,.5],[.0003+d+e,-.45]],.09);SND.norm(o);
    SND.hiss(o,.0003,.00045,4500,12000,.14*Math.min(1,.4+v*.15),R,.0001);SND.body(o,.0004,[[178,.012,.022],[262,.015,.02],[415,.018,.014],[640,.022,.009],[1020,.025,.005]],1,R,.0008);return SND.norm(o,.95);
  },
  cue(v,R){ /* cuir sur la bille, puis fût en érable : modes de flexion et mode de longueur vers 1,4 kHz */
    const o=SND.puls(.0011*Math.pow(Math.max(v,.2),-.1),.0286,[[.0003,1],[.00042,.4]],.12);SND.norm(o,.55);SND.hiss(o,.0003,.0011,900,5200,.34,R,.0003);
    SND.body(o,.0005,[[235,.1,.013],[410,.18,.011],[690,.28,.008],[1010,.25,.007],[1395,.28,.008],[2050,.13,.005],[2790,.11,.004],[4180,.05,.0025]],1,R,.0005);return SND.norm(o,.95);
  },
  rail(v,R){const o=new Float32Array(SR*.3|0),h=Math.min(1,v/4);SND.hiss(o,0,.0055,260,1100+1700*h,.95,R,.0018);SND.body(o,.0008,[[88,.13,.03],[142,.24,.028],[214,.28,.022],[330,.28,.016],[505,.24,.011],[790,.14+.12*h,.007],[1250,.05+.1*h,.0045]],1,R,.0028);return SND.norm(o,.95)},
  jaw(v,R){const o=new Float32Array(SR*.25|0);SND.hiss(o,0,.0035,400,3400,.9,R,.0006);SND.body(o,.0004,[[118,.14,.03],[196,.26,.025],[310,.32,.018],[520,.32,.011],[880,.24,.007],[1480,.14,.004]],1,R,.0012);return SND.norm(o,.95)},
  slate(v,R){const o=SND.puls(.0006,.0286,[[.0003,1]],.25);SND.norm(o,.5);SND.hiss(o,.0002,.0016,500,3800,.5,R,.0003);SND.body(o,.0004,[[155,.14,.028],[248,.25,.026],[372,.32,.02],[575,.34,.014],[860,.3,.009],[1340,.2,.006]],1,R,.0006);return SND.norm(o,.95)},
  low(a,f){const o=new Float32Array(a.length),k=1-Math.exp(-TAU2*f/SR);let x=0,y=0;for(let i=0;i<a.length;i++){x+=k*(a[i]-x);y+=k*(x-y);o[i]=y}return o},
  /* poche : fond de cuir, rebond, puis filet (snooker) ou retour de bille par la gouttière */
  pot(net,R){
    const o=new Float32Array(SR*(net?.8:.5)|0);SND.hiss(o,0,.010,160,1900,.95,R,.001);SND.body(o,.0005,[[74,.24,.05],[112,.34,.045],[168,.4,.036],[255,.38,.026],[400,.32,.017],[640,.22,.01],[1020,.1,.006]],1,R,.0014);
    const t1=.085+R()*.03;SND.hiss(o,t1,.008,160,1500,.42,R,.001);SND.body(o,t1,[[96,.14,.04],[150,.18,.034],[240,.18,.022],[420,.13,.012]],1,R,.0015);
    if(net){SND.add(o,SND.low(SND.ball(.6,R),2600),.16+R()*.05,.22);SND.hiss(o,.2,.03,300,2200,.07,R,.01);return SND.norm(o,.9)}
    return SND.norm(o,.9);
  },
  /* retour de la bille empochée par la gouttière : son à part, réglé avec le roulement */
  gut(R){
    const o=new Float32Array(SR*1.55|0);
    const t0=0,t2=.92+R()*.16,n=(t2-t0)*SR|0,k=t0*SR|0;let x=0,y=0,z=0,ph=0;const ph0=R()*6;for(let i=0;i<n;i++){const u=i/n,f=420+380*u,a=1-Math.exp(-TAU2*f/SR);x+=a*(R()*2-1-x);y+=a*(x-y);z+=.012*(y-z);ph+=TAU2*(6+7*u)/SR;o[i+k]+=(y-z)*(.62+.38*Math.sin(ph+ph0))*.22*Math.min(1,u*9)*Math.min(1,(1-u)*14)}
    for(let t=t0+.05;t<t2-.04;t+=.05+R()*.13)SND.body(o,t,[[300,.03,.008],[520,.035,.006],[910,.025,.004]],.2+.3*R(),R,.0006);
    SND.add(o,SND.low(SND.ball(.9,R),2300),t2,.22);SND.body(o,t2,[[130,.14,.035],[230,.16,.028],[390,.12,.016]],.5,R,.001);SND.add(o,SND.low(SND.ball(.3,R),2000),t2+.06+R()*.03,.13);return o;
  },
  off(R){const o=new Float32Array(SR*1.9|0);let t=.0,d=.44,g=1;while(d>.035){const q=new Float32Array(SR*.2|0);SND.add(q,SND.norm(SND.puls(.0004,.0286,[[.0003,1]],.02)),0,.4);SND.body(q,.0003,[[92,.25,.04],[148,.38,.034],[232,.42,.026],[365,.4,.018],[590,.34,.012],[960,.22,.007]],1,R,.0006);SND.add(o,q,t,g);t+=d;d*=.7;g*=.66}SND.hiss(o,t,.14,120,700,.1,R,.05);return SND.norm(o,.95)},
  knock(R){const o=new Float32Array(SR*.5|0);for(const [t,g] of [[0,1],[.17,.8]]){SND.hiss(o,t,.002,250,2600,.6*g,R);SND.body(o,t,[[128,.2,.028],[205,.34,.024],[330,.42,.017],[520,.36,.011],[840,.24,.007]],g,R,.0007)}return SND.norm(o,.95)},
  tick(R){const o=new Float32Array(SR*.05|0);SND.hiss(o,0,.0008,900,4500,.4,R,.0002);SND.body(o,0,[[620,.3,.006],[1180,.35,.004],[2100,.16,.002]],1,R,.0003);return SND.norm(o,.9)},
  /* quelques spectateurs qui applaudissent, de part et d'autre */
  clap(R){const l=new Float32Array(SR*3.2|0),r=new Float32Array(SR*3.2|0);for(let p=0;p<15;p++){const per=.2+R()*.07,pan=R(),hi=1500+R()*2200,lo=350+R()*500,g=.35+.65*R(),end=1.5+R()*1.3;let t=R()*.35;while(t<end){const q=new Float32Array(SR*.05|0);SND.hiss(q,0,.0035+R()*.003,lo,hi,g*Math.min(1,(end-t)*1.6+.25),R,.0005);SND.body(q,0,[[lo*1.7,.05*g,.006]],1,R);SND.add(l,q,t,Math.cos(pan*PI/2));SND.add(r,q,t+.0006*(pan-.5)+.0005,Math.sin(pan*PI/2));t+=per*(1+(R()-.5)*.16)}}let m=0;for(let i=0;i<l.length;i++)m=Math.max(m,Math.abs(l[i]),Math.abs(r[i]));for(let i=0;i<l.length;i++){l[i]*=.9/m;r[i]*=.9/m}return[l,r]},
  /* roulement sur le drap : souffle sourd, irrégulier, en boucle */
  roll(R){const n=SR*3|0,X=SR*.4|0,a=new Float32Array(n+X);let x=0,y=0,z=0,m=0;for(let i=0;i<n+X;i++){x+=.11*(R()*2-1-x);y+=.11*(x-y);z+=.006*(y-z);if(i%64===0)m+=.02*(R()*2-1-m*.6);a[i]=(y-z)*(1+clamp(m*6,-.5,.5))}const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=i<X?a[i]*Math.sqrt(i/X)+a[n+i]*Math.sqrt(1-i/X):a[i];return SND.norm(o,.8)},
  /* salle de billard : bois, lampe, plafond, murs, puis fond diffus d'environ une demi-seconde, plus mat dans l'aigu */
  room(sr,R){const n=sr*.62|0,ch=[];for(let c=0;c<2;c++){const o=new Float32Array(n);for(const [t,g,k] of [[1.1,.22,.7],[2.3,.15,.6],[4.6,.22,.62],[7.9,.19,.5],[10.6,.17,.45],[13.7,.14,.4],[17.9,.13,.36],[23.5,.1,.32]]){let i=Math.round((t*(1+(R()-.5)*.14))*sr/1000),x=g*(c?.85+.3*R():1);const s=R()<.5?-1:1;for(let j=0;j<30&&i<n;j++,i++){o[i]+=s*x*k;x*=1-k}}
      let x=0,y=0;const i0=sr*.006|0;for(let i=i0;i<n;i++){const t=(i-i0)/sr,f=7200*Math.exp(-t*5.2)+900,a=1-Math.exp(-TAU2*f/sr);x+=a*((R()*2-1)-x);o[i]+=x*.036*Math.min(1,t*90)*Math.exp(-t*6.9/.46)*(1+.7*Math.exp(-t*9))}ch.push(o)}return ch}
};
const TAU2=PI*2;
/* banque de sons : plusieurs forces et plusieurs tirages, pour qu'aucun choc ne se répète à l'identique */
const LAY=[.15,.5,1.4,3.2,7];
function bank(){const R=mkN(20270102),B={bb:LAY.map(v=>[0,1,2,3].map(()=>SND.ball(v,R)))};for(const [k,f,V] of [['cue','cue',[.6,3]],['rail','rail',[.5,1.6,4]],['leather','jaw',[1]],['bump','slate',[1]]])B[k]=V.map(v=>[0,1,2].map(()=>SND[f](v,R)));B.pot=[[0,1,2].map(()=>SND.pot(0,R))];B.net=[[0,1].map(()=>SND.pot(1,R))];B.gut=[[0,1].map(()=>SND.gut(R))];B.off=[[SND.off(R)]];B.foul=[[SND.knock(R)]];B.click=[[0,1].map(()=>SND.tick(R))];B.win=[[SND.clap(R)]];B.roll=SND.roll(R);return B}
const PREF='casse-tete.billard';
let pref={vol:.7,sens:1,q:'haute',aim:'normale',cloth:'auto',ls:0,st:{},best:{},def:{},cam:'vis',lv:'moyen',seen:0,pitch:.3,dist:1,mx:{}},SAVE=null;
try{const o=JSON.parse(localStorage.getItem(PREF)||'{}');Object.assign(pref,o.pref||{});SAVE=o.save||null;const x=pref.mx;if(x.roll!==undefined&&x.gut===undefined)x.gut=Math.min(1,x.roll)}catch(e){}
const savePref=()=>{try{localStorage.setItem(PREF,JSON.stringify({pref,save:SAVE}))}catch(e){}};
/* volumes séparés, de 0 à 2 (5 pour le roulement) : 1 est le réglage d'origine */
const MIX=[['bb','Chocs des billes'],['cue','Coup de queue'],['rail','Bandes'],['pot','Chute dans la poche'],['gut','Bille qui tourne dans la poche'],['roll','Roulement sur le tapis'],['room','Écho de la salle'],['end','Fautes et applaudissements'],['ui','Boutons']];
const mix=k=>{const v=pref.mx&&pref.mx[k];return v===undefined?1:Math.pow(v,1.6)};
const FAM={bb:'bb',cue:'cue',bump:'bb',rail:'rail',leather:'gut',pot:'pot',off:'pot',click:'ui',foul:'end',win:'end'};
let ac=null,bus=null,outG=null,wetG=null,BK=null;const BUF=new Map(),lastV={};
const ready=()=>BK||(BK=bank());
function audio(){
  if(!pref.vol&&!ac)return;
  try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();ready();
      bus=ac.createGain();outG=ac.createGain();/* écrêtage doux : les chocs violents saturent un peu, sans étouffer la salle qui suit */const lim=ac.createWaveShaper(),cu=new Float32Array(2049),pre=ac.createGain();for(let i=0;i<2049;i++)cu[i]=Math.tanh((i/1024-1)*4*1.5);lim.curve=cu;pre.gain.value=.25;pre.connect(lim);
      const rm=SND.room(ac.sampleRate,mkN(77)),ir=ac.createBuffer(2,rm[0].length,ac.sampleRate);rm.forEach((d,i)=>ir.getChannelData(i).set(d));const cv2=ac.createConvolver();cv2.normalize=false;cv2.buffer=ir;
      wetG=ac.createGain();bus.connect(pre);bus.connect(cv2);cv2.connect(wetG);wetG.connect(pre);lim.connect(outG);outG.connect(ac.destination)}
    outG.gain.value=pref.vol*1.35;wetG.gain.value=mix('room');if(ac.state!=='running')ac.resume().catch(()=>{})}catch(e){}
}
function bufOf(a){let b=BUF.get(a);if(!b){const L=Array.isArray(a)?a:[a];b=ac.createBuffer(L.length,L[0].length,SR);L.forEach((d,i)=>b.getChannelData(i).set(d));BUF.set(a,b)}return b}
/* joue un son : gain, retard en s, hauteur, place à l'écran de -1 à 1 */
function play(a,g,dly,rate,pan){
  const s=ac.createBufferSource(),v=ac.createGain();s.buffer=bufOf(a);s.playbackRate.value=rate||1;v.gain.value=g;s.connect(v);let o=v;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1)*.65;v.connect(p);o=p}o.connect(bus);s.start(ac.currentTime+.004+(dly||0));
}
function pickS(L,k){let i=Math.random()*L.length|0;if(L.length>1&&lastV[k]===i)i=(i+1)%L.length;lastV[k]=i;return L[i]}
/* force d'un son selon la vitesse : [vitesse de référence, exposant, gain, seuil] */
const LOUD={bb:[5.5,.6,1,.012],rail:[4,.95,.5,.05],cue:[6,.6,.62,0],leather:[3,.8,.6,.2],bump:[2.2,.8,.6,.3]};
function snd(k,v,o){ /* o : {d retard, p place, n distance} */
  if(!ac||!pref.vol||ac.state!=='running')return;const B=ready(),M=mix(FAM[k]||'bb');if(M<=0&&k!=='pot')return;o=o||{};const R0=P?TT(P).R:.0286,near=1/(.72+.28*(o.n||1)),j=1+(Math.random()-.5)*.03;
  const l=LOUD[k];if(l){if(v<l[3])return;const g=Math.min(1.15,Math.pow(v/l[0],l[1]))*l[2]*near,L=B[k],ref=k==='bb'?LAY:k==='rail'?[.5,1.6,4]:k==='cue'?[.6,3]:[1];let i=0;while(i<ref.length-1&&v>Math.sqrt(ref[i]*ref[i+1]))i++;play(pickS(L[i],k+i),g*M,o.d,j*(k==='bb'||k==='cue'?.0286/R0:1),o.p);return}
  if(k==='pot'){const net=P&&P.g==='sn';if(M>0)play(pickS(B[net?'net':'pot'][0],k),.62*M*near,o.d,j,o.p);const q=mix('gut');if(!net&&q>0)play(pickS(B.gut[0],'gut'),.3*q,(o.d||0)+.2,j,o.p)}
  else if(k==='off')play(B.off[0][0],.8*M,o.d,1,o.p);else if(k==='click')play(pickS(B.click[0],k),.14*M);else if(k==='foul')play(B.foul[0][0],.4*M);else if(k==='win')play(B.win[0][0],.5*M,.25);
}
/* roulement : une voix par bille, avec son timbre, sa place et sa vitesse ; les dix plus rapides suffisent à l'oreille */
const RV=new Map();
function rollSnd(w){
  if(!ac)return;const T=ac.currentTime,M=pref.vol&&ac.state==='running'?mix('roll'):0,L=w&&M>0?w.b.filter(b=>b.on&&b.mv&&b.z<.004&&hyp(b.vx,b.vy)>.04).sort((a,b)=>hyp(b.vx,b.vy)-hyp(a.vx,a.vy)).slice(0,10):[],on=new Set();
  for(const b of L){const u=Math.min(7,hyp(b.vx,b.vy));on.add(b.n);let v=RV.get(b.n);
    if(!v){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;s.buffer=bufOf(ready().roll);s.loop=true;f.type='lowpass';f.Q.value=.3;f.frequency.value=260+u*170;g.gain.value=0;s.connect(f);f.connect(g);if(p){g.connect(p);p.connect(bus)}else g.connect(bus);s.start(T,Math.random()*2.9);v={s,f,g,p,k:.82+(b.n*.618%1)*.36};RV.set(b.n,v)}
    v.off=0;const q=toScreen([b.x,b.y,b.R]);v.g.gain.setTargetAtTime(.0015*M*Math.pow(u,.9)*(q?1/(.72+.28*q[2]):1),T,.05);v.f.frequency.setTargetAtTime((240+u*170)*v.k,T,.08);v.s.playbackRate.setTargetAtTime(v.k*(.72+.1*u),T,.08);if(v.p&&q)v.p.pan.setTargetAtTime(clamp(q[0]/VW*2-1,-1,1)*.8,T,.06)}
  for(const [n,v] of RV)if(!on.has(n)){if(!v.off){v.off=T+.3;v.g.gain.setTargetAtTime(0,T,.05)}else if(T>v.off){try{v.s.stop()}catch(e){}(v.p||v.g).disconnect();RV.delete(n)}}
}
/* essai d'un volume, depuis les réglages */
let tryT=0;
function trySnd(k){audio();if(!ac)return;if(k==='roll'){const t0=++tryT,w={b:[0,1,2].map(i=>({n:90+i,on:1,mv:1,x:0,y:0,z:0,R:.0286,vx:1.1+i*.7,vy:0}))};let n=0;const f=()=>{if(t0!==tryT)return;if(n++>24||!alive()){rollSnd(null);setTimeout(()=>rollSnd(null),400);return}for(const b of w.b)b.vx*=.965;rollSnd(w);setTimeout(f,60)};f();return}
  if(k==='gut'){const q=mix('gut');if(q>0){[2.6,1.5,.8].forEach((v,i)=>snd('leather',v,{d:i*.11}));play(ready().gut[0][0],.3*q,.4)}return}
  if(k==='pot'){const M=mix('pot');if(M>0)play(ready().pot[0][0],.62*M)}else snd({bb:'bb',cue:'cue',rail:'rail',room:'bb',end:'foul',ui:'click'}[k],{bb:2.5,cue:3,rail:2,room:4}[k])}

/* ==================== 6. déroulement ==================== */
let root=null,scr=null,hud=null,phase='title',P=null,W=null,evi=0,tl=0;
/* els : élévation de la queue, lissée, pour que la caméra reste au-dessus d'elle */
const aim={a:0,x:0,y:0,el:0,f:0,pull:false},view={yaw:0,pitch:.3,dist:1,top:0,els:0};
let shotT=0,wait=0,gen=null,ai=null,last0=null,replay=null,track=null,trackKey='',fast=false,drag=null,cueA=1;
const human=()=>P&&!(P.ai&&P.turn===1),$=(q,e)=>(e||root).querySelector(q);
const fmtT=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
/* élévation imposée par ce qui se trouve derrière la blanche : la flèche doit passer au-dessus de la bande et des billes */
function minEl(b,a,h){
  const T=TT(P),dx=-Math.cos(a),dy=-Math.sin(a),G=geo(T),z0=b.R*(1+h);let t=.022;
  const tx=dx>1e-6?(G.X-b.x)/dx:dx<-1e-6?(-G.X-b.x)/dx:9,ty=dy>1e-6?(G.Y-b.y)/dy:dy<-1e-6?(-G.Y-b.y)/dy:9,d=Math.max(.012,Math.min(tx,ty)),hr=PHY.cushh*T.R+.007+.011;
  if(d<CUEL)t=Math.max(t,Math.atan((hr-z0)/d));
  for(const o of P.b){if(!o.on||o===b)continue;const ex=o.x-b.x,ey=o.y-b.y,u=ex*dx+ey*dy;if(u<=0||u>CUEL)continue;const w=Math.abs(ex*dy-ey*dx);if(w<o.R+.011)t=Math.max(t,Math.atan((2*o.R+.011-z0)/Math.max(.02,u-o.R*.3)))}
  return Math.min(t,1.2);
}
const cueEl=()=>Math.max(aim.el,minEl(P.b[cueOf(P)],aim.a,aim.y));
const speedOf=f=>.12+(PHY.vmax-.12)*Math.pow(f,1.75);
function aimFirst(){ /* visée de départ : la bille jouable la plus facile, sans corriger la visée */
  const c=P.b[cueOf(P)],ids=P.legalBefore,L=P.g==='ca'||P.brk?[]:pots(P,P.b,c.x,c.y,ids,c.R);let o=L.length?P.b.find(b=>b.n===L[0].n):null;
  if(!o)for(const b of P.b)if(b.on&&ids.includes(b.n)&&(!o||hyp(b.x-c.x,b.y-c.y)<hyp(o.x-c.x,o.y-c.y)))o=b;
  if(P.brk&&P.b.length>6&&P.g!=='en')o={x:spots(P).foot,y:0};if(P.g==='ca'&&P.brk)o=P.b[2];if(o)aim.a=Math.atan2(o.y-c.y,o.x-c.x);
}
function begin(g,v,o){
  P=newGame(g,v,o);if(P.ai){P.ai=o.ai;P.turn=g==='de'||g==='en'?0:(pref.first=1-(pref.first||0));if(g==='ca'||P.turn)before(P)}
  replay=null;last0=null;view.top=pref.cam==='haut'?1:0;root.dataset.g=g;next(true);if(!pref.seen){pref.seen=1;savePref();toast('À vous','Glissez pour viser, tirez la jauge de droite vers le bas, puis relâchez')}
}
function next(first){
  W=null;track=null;trackKey='';aim.x=aim.y=0;aim.el=0;aim.f=0;fast=false;cueA=0;
  if(P.over){SAVE=null;savePref();finishGame();return}
  if(P.g!=='de'){SAVE=JSON.parse(JSON.stringify(P));savePref()}
  hudUp();
  if(human()){setPhase('aim');aimFirst();note('');if(P.ih&&P.g!=='en'&&!P.say)note(P.ih==='any'?'Bille en main : déplacez la blanche avec le doigt':P.ih==='D'?'Placez la blanche dans le D':'Placez la blanche derrière la ligne')}
  else{setPhase('think');const Q=copy(P);ai={P:Q,gen:think(Q,P.ai),t:0,s:null,k:0};aimFirst();note('L’adversaire réfléchit')}
  show('');
}
const snapB=()=>P.b.map(b=>Object.assign({},b,{q:b.q.slice()}));
function shoot(v,s){
  const c=P.b[cueOf(P)],q=s||{a:aim.a,x:aim.x,y:aim.y,el:cueEl()};c.lx=c.x;c.ly=c.y;
  last0={P:JSON.stringify(P)};replay={b:snapB(),c:cueOf(P),s:{a:q.a,v,x:q.x,y:q.y,el:q.el}};P.lastEl=q.el;
  W=new World(TT(P),P.b);W.turn=true;if(P.g==='de')W.trk=[];W.strike(cueOf(P),Math.cos(q.a),Math.sin(q.a),v,q.x,q.y,q.el);evi=0;tl=0;setPhase('roll');aim.f=0;track=null;hudUp();note('');
}
function rolled(){ /* tout est arrêté : règles */
  const who=P.turn,w=W;W=null;rollSnd(null);const r=settle(P,w);if(P.g==='ch')P.time=Math.round(P.time*10)/10;
  if(P.redo){const t=P.try,say=P.say;toast(say[0],say[1]);snd('foul');const o=JSON.parse(last0.P);P=o;P.try=t;wait=1.5;setPhase('wait');hudUp();return}
  if(P.say&&(P.say[0]||P.say[1])){toast(P.say[0]&&P.foul?`Faute${P.np>1?' : '+pname(P,who):''}`:P.say[0],P.say[1]);if(P.foul)snd('foul')}
  wait=P.say?1.25:.45;setPhase('wait');hudUp();
}
const stat=g=>pref.st[g]||(pref.st[g]={w:0,l:0});
function total(){let n=0;for(const k in pref.st)n+=pref.st[k].w;return n+Object.keys(pref.def).length}
function finishGame(){
  setPhase('over');let rec='';const me=P.over.w===0;
  if(P.ai){const s=stat(P.g);if(me)s.w++;else s.l++}
  if(P.g==='ch'){const b=pref.best.ch;if(!b||P.time<b){pref.best.ch=P.time;rec='Nouveau record'}else rec=`Record ${fmtT(b)}`}
  if(P.g==='de'){const b=pref.def[P.v];if(!b||P.try<b)pref.def[P.v]=P.try}
  if(P.hb&&P.np>1||P.g==='ca'){const k=P.g+P.v,h=P.hb?P.hb[0]:0;if(h>(pref.best[k]||0)){pref.best[k]=h;rec=`Meilleure série : ${h}`}}
  P.rec=rec;savePref();if(CT.mark)CT.mark(total());if(me||P.np>1&&!P.ai)snd('win');else snd('foul');show('over');hudUp();
}
/* ---------- aide à la visée : la vraie simulation du coup, arrêtée tôt ---------- */
function predict(){
  if(pref.aim==='aucune'&&P.g!=='en')return null;const full=pref.aim==='complete',c=cueOf(P),b=P.b[c],el=cueEl(),v=speedOf(aim.f>.02?aim.f:.45);
  const k=[aim.a.toFixed(5),aim.x.toFixed(2),aim.y.toFixed(2),el.toFixed(2),v.toFixed(2),b.x.toFixed(4),b.y.toFixed(4),full].join();if(k===trackKey)return track;trackKey=k;
  const w=new World(TT(P),P.b.map(q=>Object.assign({},q,{q:null})));w.strike(c,Math.cos(aim.a),Math.sin(aim.a),v,aim.x,aim.y,el);
  const L={};for(const q of w.b)if(q.on)L[q.n]=[[q.x,q.y]];let hit=null,t1=0;const lim=full?14:3.2;
  while(w.moving()&&w.t<lim){const n0=w.ev.length;w.step(.008);
    if(!hit)for(let i=n0;i<w.ev.length;i++){const e=w.ev[i];if(e.k==='bb'&&(e.i===c||e.j===c)){hit={n:e.i===c?e.j:e.i,x:w.b[c].x,y:w.b[c].y};t1=w.t;break}}
    for(const q of w.b)if(q.on&&q.mv){const l=L[q.n],p=l[l.length-1];if(hyp(q.x-p[0],q.y-p[1])>.012&&l.length<700)l.push([q.x,q.y])}
    if(!full&&hit&&w.t>t1+.5)break;if(!full&&!hit&&w.ev.filter(e=>e.k==='rail').length>1)break}
  track={L,hit,c,full};return track;
}
function guide(){
  const o=[],t=predict();if(!t)return o;const P0=P,c=t.c,R=P.b[c].R,wh=[1,.97,.9];
  for(const n in t.L){let l=t.L[n];if(l.length<2)continue;const isC=+n===c,lk=look(P0,+n)[1],col=isC?wh:mix3(lk,[1,1,1],.35);
    if(t.full)ribbon(o,l,.0034,col,.75,.2);
    else if(isC){let k=l.length;if(t.hit){k=l.findIndex(p=>hyp(p[0]-t.hit.x,p[1]-t.hit.y)<.014);if(k<0)k=l.length-1;const a=l.slice(0,k+1);a.push([t.hit.x,t.hit.y]);ribbon(o,a,.0034,wh,.15,.8);const b=[[t.hit.x,t.hit.y]];let d=0;for(let i=k+1;i<l.length&&d<.2;i++){d+=hyp(l[i][0]-b[b.length-1][0],l[i][1]-b[b.length-1][1]);b.push(l[i])}ribbon(o,b,.0028,wh,.55,0)}else ribbon(o,l,.0034,wh,.15,.5)}
    else if(t.hit&&+n===t.hit.n){const b=[l[0]];let d=0;for(let i=1;i<l.length&&d<.34;i++){d+=hyp(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);b.push(l[i])}ribbon(o,b,.0034,col,.95,0)}}
  if(t.hit)ring(o,t.hit.x,t.hit.y,R,.0028,wh,.85,.10);
  return o;
}
/* ---------- caméra ---------- */
function camGoal(){
  const T=TT(P),as=VW/VH,c=P.b[cueOf(P)],port=as<1,G=geo(T);
  const ph=phase,title=ph==='title'||ph==='setup';
  if(title){const a=clock*.045;const d=T.L*.78;return{e:[Math.cos(a)*d,Math.sin(a)*d*.8,port?1.5:1.0],t:[0,0,port?-.28:-.1],u:[0,0,1],f:port?.95:.72}}
  if(view.top&&!replaying){ /* au-dessus : la table remplit l'image, longueur dans le grand sens */
    const mx=G.X+.2,my=G.Y+.2,f=.5,t=Math.tan(f/2),top=port?.115:.0,ins=port?.80:.83;const h=port?Math.max(mx/(t*ins),my/(t*as*.69)):Math.max(my/(t*ins),mx/(t*as*.80)),z=clamp(1/view.zoom||1,.35,1)*h;
    const px=view.zoom>1.02?clamp(c.x*.6,-mx*(1-1/view.zoom),mx*(1-1/view.zoom)):0,py=view.zoom>1.02?clamp(c.y*.6,-my*(1-1/view.zoom),my*(1-1/view.zoom)):0,s=port?z*t*.03:0,hb=port?0:z*t*.15,q=port?-z*t*as*.03:0;return{e:[px+s,py+q+hb,z],t:[px+s,py+q+hb,0],u:port?[1,0,0]:[0,1,0],f}}
  const moving=ph==='roll'||ph==='wait',d=view.dist*(port?1.18:.95),a=aim.a,p=clamp(Math.max(view.pitch,view.els+.16)+(moving?.16:0),.1,1.4);
  const cx=moving&&c.on?c.x:c.on?c.x:0,cy=c.on?c.y:0;
  if(replaying){ /* ralenti : plan large, de côté */
    let mx=0,my=0,n=0;for(const b of replaying.W.b)if(b.on&&b.mv){mx+=b.x;my+=b.y;n++}if(n){mx/=n;my/=n}else{mx=camH.x;my=camH.y}camH.x=lerp(camH.x,mx,.03);camH.y=lerp(camH.y,my,.03);
    const A=a+.75+clock*.02,D=port?2.1:1.6;return{e:[camH.x*.6-Math.cos(A)*D,camH.y*.6-Math.sin(A)*D,port?1.7:.95],t:[camH.x*.8,camH.y*.8,port?-.12:0],u:[0,0,1],f:port?.86:.66}}
  if(moving){ /* pendant le coup : recul, regard vers le jeu */
    let mx=0,my=0,n=0;for(const b of P.b)if(b.on&&b.mv){mx+=b.x;my+=b.y;n++}if(n){mx/=n;my/=n}else{mx=cx;my=cy}
    const A=a,D=d*1.55,tx=lerp(camH.x,mx,.5),ty=lerp(camH.y,my,.5);return{e:[tx-Math.cos(A)*D*Math.cos(p),ty-Math.sin(A)*D*Math.cos(p),D*Math.sin(p)+.12],t:[tx+Math.cos(A)*.25,ty+Math.sin(A)*.25,port?-.18:0],u:[0,0,1],f:port?.95:.74}}
  camH.x=cx;camH.y=cy;
  const k=port?.34:.30;return{e:[cx-Math.cos(a)*d*Math.cos(p),cy-Math.sin(a)*d*Math.cos(p),d*Math.sin(p)+.03],t:[cx+Math.cos(a)*k,cy+Math.sin(a)*k,port?-.17:.0],u:[0,0,1],f:port?.86:.66};
}
const camH={x:0,y:0};view.zoom=1;
let camS=0;
function camStep(dt,hard){
  const el=phase==='aim'&&P.b[cueOf(P)].on?cueEl():0;view.els+=(el-view.els)*(hard?1:Math.min(1,dt*6));
  const g=camGoal(),fastC=phase==='aim'&&camS>.55&&!view.top?1:0,k=hard?1:fastC?1:1-Math.exp(-dt*(phase==='roll'?2.6:phase==='title'?1.4:5.5));
  cam.e=mix3(cam.e,g.e,k);cam.t=mix3(cam.t,g.t,k);cam.u=nrm(mix3(cam.u,g.u,k));cam.f=lerp(cam.f,g.f,k);camS+=dt;camSet();
}
let clock=0,replaying=null;
function startReplay(){if(!replay)return;const w=new World(TT(P),replay.b.map(b=>Object.assign({},b,{q:b.q.slice()})));w.turn=true;const s=replay.s;replaying={W:w,back:phase,ev:0,t:-.5,hit:false};aim.a=s.a;setPhase('replay');show('');camH.x=w.b[replay.c].x;camH.y=w.b[replay.c].y}

/* ---------- affichage d'une image ---------- */
function cuePose(c,a,x,y,el,gap){ /* procédé au point d'attaque, reculé de gap */
  const R=c.R,ce=Math.cos(el),se=Math.sin(el),f=[Math.cos(a)*ce,Math.sin(a)*ce,-se],r=[Math.sin(a),-Math.cos(a),0],u=[Math.cos(a)*se,Math.sin(a)*se,ce],s=Math.sqrt(Math.max(0,1-x*x-y*y));
  return{dir:f,tip:[0,1,2].map(i=>[c.x,c.y,c.z+R][i]+(r[i]*x+u[i]*y-f[i]*s)*R-f[i]*gap)};
}
function scene(){
  let balls=P.b,cue=null,lines=[];
  if(replaying){balls=replaying.W.b;const s=replay.s,c=balls[replay.c];if(!replaying.hit)cue=cuePose(replay.b[replay.c],s.a,s.x,s.y,s.el,.004+Math.max(0,Math.min(1,-replaying.t*2))*.16)}
  else if(phase==='aim'){const c=P.b[cueOf(P)];if(c.on){cue=cuePose(c,aim.a,aim.x,aim.y,cueEl(),.012+aim.f*.24+(aim.pull?0:.006*Math.sin(clock*2)*(RM?0:1)));lines=guide()}}
  else if(phase==='fire'){cue=cuePose(P.b[cueOf(P)],aim.a,aim.x,aim.y,aim.el0,Math.max(0,aim.g))}
  else if(phase==='think'&&ai&&ai.s){const c=ai.P.b[cueOf(P)];cue=cuePose(c,aim.a,ai.s.x*Math.min(1,ai.k),ai.s.y*Math.min(1,ai.k),Math.max(.03,minEl(c,aim.a,ai.s.y)),.014+ai.pull*.2)}
  if(cue&&view.top&&phase!=='replay'&&phase==='aim')cue.al=1;
  /* zone permise quand la bille est en main */
  if(phase==='aim'&&P.ih&&human()){const c=P.b[cueOf(P)];ring(lines,c.x,c.y,c.R*1.7,.004,drag&&drag.k==='ball'&&!drag.ok?[1,.25,.2]:[1,.97,.9],.5+.25*Math.sin(clock*4),.07)}
  return{P,balls,cue,lines};
}
let raf=0,lastT=0,slow=0,seen=0;
const alive=()=>CT.view==='game'&&CT.S&&CT.S.g==='billard';
function kick(){if(!raf){lastT=performance.now();raf=requestAnimationFrame(frame)}}
/* chaque bruit part à l'instant exact du choc, et non au début de l'image : t0 début du pas, k vitesse du temps */
function sounds(w,i,t0,k){for(;i<w.ev.length;i++){const e=w.ev[i];if(e.k==='pot'&&!replaying){const c=e.i===cueOf(P)&&P.g!=='ca';if(!c)pulse=1}const b=e.k==='cue'?w.b[e.i]:w.b.find(q=>q.n===e.i),s=b&&toScreen([b.x,b.y,b.R]),o={d:clamp((e.t-t0)/(k||1),0,.06)};if(s){o.p=s[0]/VW*2-1;o.n=s[2]}snd(e.k,e.v,o)}return i}
let pulse=0;
function frame(now){
  raf=0;if(!alive()){wake(false);rollSnd(null);fsLeave();return}raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-lastT)/1000));lastT=now;if(document.hidden||!P)return;clock+=dt;
  if(++seen>50){slow=slow?slow*.98+dt*.02:dt;if(seen>170&&slow>.0225&&cap>.45){cap*=.8;seen=0;slow=0;size()}}
  if(phase==='roll'){
    let d=dt*(fast?3.5:1);tl+=dt;const tw=W.t,go=W.run(d);evi=sounds(W,evi,tw,fast?3.5:1);rollSnd(W);if(P.g==='ch')P.time+=dt;if(!go||W.t>90)rolled();else if(tl>2.2&&!fast)$('.bil-fast').hidden=false;if(P.g==='ch')timeUp();
  }else if(phase==='fire'){aim.g-=dt*aim.gv;if(aim.g<=0)shoot(aim.v,{a:aim.a,x:aim.x,y:aim.y,el:aim.el0})}
  else if(phase==='wait'){wait-=dt;if(wait<=0){if(P.g==='de'&&!P.over&&P.try)next();else next()}}
  else if(phase==='think')thinkStep(dt);
  else if(phase==='aim'&&P.g==='ch'){P.time+=dt;timeUp()}
  else if(phase==='replay'){const r=replaying;r.t+=dt;if(r.t>=0){if(!r.hit){r.hit=true;const s=replay.s;r.W.strike(replay.c,Math.cos(s.a),Math.sin(s.a),s.v,s.x,s.y,s.el)}const tw=r.W.t,go=r.W.run(dt*.6);r.ev=sounds(r.W,r.ev,tw,.6);rollSnd(r.W);if(!go||r.W.t>20){r.end=(r.end||0)+dt;if(r.end>.9)stopReplay()}}}
  camStep(dt);draw(scene());
}
function stopReplay(){if(!replaying)return;const b=replaying.back;replaying=null;rollSnd(null);setPhase(b);if(b==='over')show('over');else if(b==='aim')hudUp();camS=0}
function thinkStep(dt){
  ai.t+=dt;
  if(!ai.s){const t0=performance.now();let r;do r=ai.gen.next();while(!r.done&&performance.now()-t0<9);if(r.done){ai.s=r.value;ai.k=0;ai.a0=aim.a;ai.pull=0;const c=ai.P.b[cueOf(P)],q=P.b[cueOf(P)];q.x=c.x;q.y=c.y;q.on=1;q.z=0}return}
  if(ai.t<.7)return;ai.k+=dt/1.15;const k=smooth(0,1,Math.min(1,ai.k)),d=Math.atan2(Math.sin(ai.s.a-ai.a0),Math.cos(ai.s.a-ai.a0));aim.a=ai.a0+d*k;
  if(ai.k>1.15){ai.pull=Math.min(1,ai.k-1.15)*Math.min(1,.25+ai.s.v/5);if(ai.k>1.75){const s=ai.s;aim.a=s.a;aim.x=s.x;aim.y=s.y;aim.el0=Math.max(s.el,minEl(P.b[cueOf(P)],s.a,s.y));aim.g=ai.pull*.2+.014;aim.v=s.v;aim.gv=Math.max(1.2,s.v);ai=null;setPhase('fire')}}
}
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
function release(){ /* coup du joueur : la queue part du recul choisi */
  const f=aim.f;aim.pull=false;if(f<.035){aim.f=0;gaugeUp();return}
  aim.v=speedOf(f);aim.el0=cueEl();aim.g=.012+f*.24;aim.gv=Math.max(1,aim.v);setPhase('fire');note('');
}

/* ==================== 7. écrans et commandes ==================== */
const svg=(d,x)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I={back:'<path d="M15 5l-7 7 7 7"/>',menu:'<path d="M5 7h14M5 12h14M5 17h14"/>',top:'<rect x="6" y="3.500" width="12" height="17" rx="2"/><path d="M6 12h12"/>',vis:'<path d="M4 19 9 8h6l5 11z"/><path d="M12 19v-5"/>',ls:'<rect x="2.500" y="6.500" width="19" height="11" rx="2.500"/><path d="M18 10.500v3"/>',fast:'<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>',undo:'<path d="M8 6 4 10l4 4"/><path d="M4 10h10a5 5 0 0 1 0 10h-3"/>',eye:'<path d="M9 6.500v11l9-5.500z"/>'};
const btn=(x,t,c,d)=>`<button class="bil-b ${c||''}" data-act="g" data-x="${x}" ${d?'disabled':''}>${t}</button>`;
const seg=(k,l,cur)=>`<span class="bil-seg">${l.map(([v,t])=>`<button data-act="g" data-x="set-${k}-${v}" aria-pressed="${String(cur===undefined?pref[k]:cur)===String(v)}">${t}</button>`).join('')}</span>`;
function buildDom(){
  root=document.createElement('div');root.className='bil';
  root.innerHTML=`<canvas class="bil-cv" role="img" aria-label="Table de billard en 3D"></canvas>
<div class="bil-hud" hidden>
  <div class="bil-top"><button class="bil-i" data-act="g" data-x="pause" aria-label="Menu">${svg(I.menu)}</button><div class="bil-pl" id="bil-pl"></div><button class="bil-i" data-act="g" data-x="view" aria-label="Changer de vue" id="bil-vw"></button></div>
  <p class="bil-note" id="bil-note" role="status"></p>
  <div class="bil-wh" aria-hidden="true"><i></i></div>
  <div class="bil-pw" role="slider" aria-label="Force" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><i></i><b class="n"></b></div>
  <button class="bil-sp" data-act="g" data-x="spin" aria-label="Effet et élévation"><i></i></button>
  <div class="bil-tr"><button class="bil-i" data-act="g" data-x="undo" aria-label="Rejouer le coup">${svg(I.undo)}</button></div>
  <button class="bil-i bil-fast" data-act="g" data-x="fast" aria-label="Accélérer" hidden>${svg(I.fast)}</button>
</div>
<div class="bil-toast" id="bil-toast" aria-live="polite"></div><div class="bil-sheet" id="bil-spin" hidden></div><div class="bil-scr" id="bil-scr"></div>`;
  cv=$('.bil-cv');hud=$('.bil-hud');scr=$('#bil-scr');
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{lost=false;lmKey='';try{initGL()}catch(e){}});bindTouch();
}
let shown='',pick={g:'b8',v:'',opp:'ia'};
function show(n){shown=n;scr.innerHTML=n?SCREENS[n]():'';scr.hidden=!n;scr.dataset.n=n;scr.scrollTop=0;hud.hidden=!!n||phase==='replay';$('#bil-spin').hidden=true}
function toast(a,b){const t=$('#bil-toast');t.innerHTML=`${a?`<b>${a}</b>`:''}${b?`<span>${b}</span>`:''}`;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
const note=t=>{$('#bil-note').textContent=t||''};
function setPhase(p){phase=p;camS=0;wake(p!=='title'&&p!=='over');if(root){root.dataset.p=p;$('.bil-fast').hidden=true;if(p==='roll'||p==='fire')$('#bil-spin').hidden=true}}
let lock=null,want=false;
function wake(on){want=on;if(!navigator.wakeLock)return;if(on&&(!lock||lock.released))navigator.wakeLock.request('screen').then(l=>{lock=l;if(!want){l.release().catch(()=>{});lock=null}}).catch(()=>{});else if(!on&&lock){lock.release().catch(()=>{});lock=null}}
/* pastille d'une bille pour les bandeaux */
const CSSC=n=>COL[n>8?n-8:n],dotB=(P,n,c)=>{if(P.T==='uk')return`<i class="d ${c||''}" style="--c:${n===8?'#141416':n<8?'#d0222a':'#f0c400'}"></i>`;if(P.T==='sn')return`<i class="d ${c||''}" style="--c:${n<16?'#c8242b':['#f3c613','#12743d','#7a3b16','#1450b8','#e87f9c','#141414'][n-16]}"></i>`;return`<i class="d ${n>8?'s':''} ${c||''}" style="--c:${CSSC(n)}"><u>${n}</u></i>`};
function timeUp(){const e=$('#bil-tm');if(e){const t=fmtT(P.time);if(e.textContent!==t)e.textContent=t}}
function hudUp(){
  const e=$('#bil-pl');if(!e||!P)return;let h='';const on=P.b.filter(b=>b.on&&b.n>0).map(b=>b.n);
  const row=(i,mid)=>`<div class="bil-p ${P.turn===i&&P.np>1&&!P.over?'on':''}"><span>${pname(P,i)}</span>${mid}</div>`;
  if(P.g==='b8'||P.g==='bb'){for(const i of[0,1]){const k=P.grp[i],L=k<0?[]:on.filter(n=>grp(n)===k);h+=row(i,`<em>${k<0?'Table ouverte':L.length?L.map(n=>dotB(P,n)).join(''):dotB(P,8)}</em>`)}if(P.g==='bb'&&P.vis>1)h+=`<small>2 coups</small>`}
  else if(P.g==='b9'){for(const i of[0,1])h+=row(i,`<em>${P.turn===i?'Bille '+dotB(P,Math.min(...on)):P.fl[i]?`${P.fl[i]} faute${P.fl[i]>1?'s':''}`:''}</em>`)}
  else if(P.g==='sn'){const red=on.some(n=>n<16);for(const i of[0,1])h+=row(i,`<em><b>${P.sc[i]}</b>${P.turn===i?(P.ph==='col'?'<span class="bil-cc">Couleur</span>':P.ph==='red'&&red?dotB(P,1):dotB(P,Math.min(...on.filter(n=>n>15)))):''}${P.turn===i&&P.br?`<small>+${P.br}</small>`:''}</em>`)}
  else if(P.g==='ca')for(const i of P.np>1?[0,1]:[0])h+=row(i,`<em><i class="d" style="--c:${i?'#f2c200':'#f6f1e2'}"></i><b>${P.sc[i]}</b><small>sur ${P.goal}${P.br&&P.turn===i?` · série ${P.br}`:''}</small></em>`);
  else if(P.g==='ch')h=`<div class="bil-p on"><span>Chrono</span><em><b id="bil-tm">${fmtT(P.time)}</b><small>${on.length} bille${on.length>1?'s':''}</small></em></div>`;
  else if(P.g==='de')h=`<div class="bil-p on w"><span>Défi ${+P.v+1} : ${DEFIS[P.v].n}</span><em class="t">${DEFIS[P.v].t}</em></div>`;
  else h=`<div class="bil-p on"><span>Entraînement</span><em>${on.length} bille${on.length>1?'s':''}</em></div>`;
  e.innerHTML=h;$('#bil-vw').innerHTML=svg(view.top?I.vis:I.top);$('.bil-tr').hidden=!(P.g==='en'&&last0);spinUp();gaugeUp();
}
function spinUp(){const s=$('.bil-sp i');if(s){s.style.left=50+aim.x*72+'%';s.style.top=50-aim.y*72+'%'}const q=$('#bil-spin');if(!q.hidden){const p=$('.bil-pad i',q);p.style.left=50+aim.x*72+'%';p.style.top=50-aim.y*72+'%';const e=phase==='aim'?cueEl():aim.el;$('output',q).textContent=Math.round(e*180/PI)+'°';$('.bil-lbl',q).textContent=spinName()}}
function spinName(){const a=[];if(aim.y>.12)a.push('coulé');else if(aim.y<-.12)a.push('rétro');if(aim.x>.1)a.push('effet à droite');else if(aim.x<-.1)a.push('effet à gauche');if(cueEl()>.45)a.push(hyp(aim.x,aim.y)>.22?'massé':'saut');const s=a.join(', ');return s?s[0].toUpperCase()+s.slice(1):'Plein centre'}
function gaugeUp(){const g=$('.bil-pw');if(!g)return;g.style.setProperty('--f',aim.f);const v=Math.round(aim.f*100);g.setAttribute('aria-valuenow',v);$('b',g).textContent=v?v+' %':'';$('b',g).classList.toggle('n',!v);$('b',g).style.top=aim.f*100+'%'}
function openSpin(){const q=$('#bil-spin');if(!q.hidden){q.hidden=true;return}
  q.innerHTML=`<div class="bil-pad"><u></u><i></i></div><div class="bil-sr"><p class="bil-lbl"></p><label class="bil-f">Élévation de la queue <output></output><input type="range" min="0" max="70" value="${Math.round(aim.el*180/PI)}" data-bs="el"></label><div class="bil-two">${btn('spin0','Centrer','lt')}${btn('spin','Fermer','pri')}</div></div>`;q.hidden=false;
  const p=$('.bil-pad',q),mv=e=>{const r=p.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*2-1,Y=(e.clientY-r.top)/r.height*2-1;let x=rot?Y:X,y=rot?X:-Y;const k=1/.72/2*1;x*=k;y*=k;const l=hyp(x,y);if(l>.5){x*=.5/l;y*=.5/l}if(hyp(x,y)<.04)x=y=0;aim.x=x;aim.y=y;trackKey='';spinUp()};
  p.addEventListener('pointerdown',e=>{e.preventDefault();try{p.setPointerCapture(e.pointerId)}catch(_){}p.dataset.on=1;mv(e)});p.addEventListener('pointermove',e=>{if(p.dataset.on)mv(e)});const up=()=>{delete p.dataset.on};p.addEventListener('pointerup',up);p.addEventListener('pointercancel',up);spinUp()}

const MODES=[['b8','8-Ball','Pleines ou rayées, puis la 8'],['b9','9-Ball','Toujours la plus petite d’abord'],['bb','Blackball','Le billard anglais, rouges et jaunes'],['sn','Snooker','Une rouge, une couleur, grande table'],['ca','Carambole','Le billard français, sans poches'],['ch','Contre la montre','Videz la table au plus vite'],['de','Défis','Douze coups à réussir'],['en','Entraînement','Table libre, tout est permis']];
const back='<button class="bil-i bil-x" data-act="g" data-x="title" aria-label="Retour">'+svg(I.back)+'</button>';
const VARS={sn:[['6','6 rouges'],['15','15 rouges']],ca:[['l','Libre'],['1','Une bande'],['3','Trois bandes']],en:[['','6 billes'],['15','15 billes'],['sn','Snooker'],['ca','Carambole']]};
const RULES={
  b8:'Empochez toutes vos billes, pleines (1 à 7) ou rayées (9 à 15), puis la 8. La première bille rentrée après la casse attribue les groupes. Il faut toucher une de ses billes en premier, puis rentrer une bille ou faire toucher une bande. Faute : l’adversaire place la blanche où il veut. La 8 rentrée trop tôt fait perdre.',
  b9:'La blanche doit toucher d’abord la plus petite bille de la table. N’importe quelle bille rentrée fait garder la main. Qui rentre la 9 sur un coup régulier gagne, même par combinaison. Trois fautes de suite font perdre.',
  bb:'Comme au 8-Ball, avec sept rouges, sept jaunes et la noire, sur une table plus petite aux poches arrondies. Après une faute, l’adversaire a un coup franc, où il peut toucher n’importe quelle bille, puis un second coup.',
  sn:'Une rouge (1 point), puis une couleur (2 à 7), remise sur sa mouche, et ainsi de suite. Sans rouge, les couleurs se rentrent dans l’ordre : jaune, verte, marron, bleue, rose, noire. Une faute donne au moins 4 points à l’adversaire. La règle « miss » et la bille libre ne sont pas appliquées.',
  ca:'Votre bille doit toucher les deux autres. Libre : sans contrainte. Une ou trois bandes : autant de bandes touchées avant la seconde bille. Chaque point fait rejouer. Premier à 30, 15 ou 8 points.',
  ch:'Quinze billes, dans l’ordre que vous voulez. La blanche dans une poche coûte 10 secondes.',
  de:'Chaque défi demande un coup précis : rétro, bande, combinaison, saut, massé. Vous pouvez recommencer autant que vous voulez.',
  en:'Déplacez n’importe quelle bille en vue de dessus et rejouez un coup autant que nécessaire.'};
const SCREENS={
  title:()=>`<div class="bil-home"><h2>Billard</h2><p class="bil-sub">${total()?`${total()} réussite${total()>1?'s':''}, victoires et défis compris`:'Physique réelle, huit façons de jouer'}</p>
    ${SAVE?btn('resume-save',`Reprendre : ${GAMES[SAVE.g].name}`,'pri'):''}
    <div class="bil-grid">${MODES.map(([k,n,t])=>`<button class="bil-m" data-act="g" data-x="mode-${k}"><b>${n}</b><span>${t}</span></button>`).join('')}</div>
    <div class="bil-two">${btn('settings','Réglages','lt')}${btn('help','Aide','lt')}</div></div><button class="bil-i bil-x" data-act="home" aria-label="Retour aux jeux">${svg(I.back)}</button><button class="bil-i bil-l" data-act="g" data-x="tg-ls" aria-pressed="${!!pref.ls}" aria-label="Paysage">${svg(I.ls)}</button>`,
  setup:()=>{const g=pick.g,s=pref.st[g],duel=GAMES[g].np>1;return `${back}<div class="bil-card"><h3>${GAMES[g].name}</h3><p>${RULES[g]}</p>
    ${VARS[g]?`<div class="bil-f">${g==='en'?'Table':'Variante'}${seg('v',VARS[g],pick.v)}</div>`:''}
    ${duel?`<div class="bil-f">Adversaire${seg('opp',[['ia','Ordinateur'],['2','2 joueurs']].concat(g==='ca'?[['1','Seul']]:[]),pick.opp)}</div>${pick.opp==='ia'?`<div class="bil-f">Niveau${seg('lv',Object.entries(LEVELS).map(([k,l])=>[k,l.n]))}</div>`:''}`:''}
    ${s&&duel&&(s.w||s.l)?`<p class="bil-k">Contre l’ordinateur : ${s.w} gagnée${s.w>1?'s':''}, ${s.l} perdue${s.l>1?'s':''}</p>`:''}${g==='ch'&&pref.best.ch?`<p class="bil-k">Record : ${fmtT(pref.best.ch)}</p>`:''}
    ${btn('start','Jouer','pri')}</div>`},
  defis:()=>`${back}<div class="bil-card"><h3>Défis</h3><div class="bil-dl">${DEFIS.map((d,i)=>{const k=pref.def[i];return`<button data-act="g" data-x="defi-${i}"><em>${i+1}</em><b>${d.n}</b><small>${k?k===1?'Du premier coup':`En ${k} essais`:''}</small></button>`}).join('')}</div></div>`,
  sons:()=>`${back}<div class="bil-card bil-so"><h3>Sons</h3><label class="bil-f">Volume général <output>${Math.round(pref.vol*100)} %</output><input type="range" min="0" max="100" value="${Math.round(pref.vol*100)}" data-bs="vol"></label><p class="bil-k">Relâchez un curseur pour entendre le son.</p>
    ${MIX.map(([k,n])=>{const v=Math.round((pref.mx[k]===undefined?1:pref.mx[k])*100);return`<label class="bil-f">${n} <output>${v?v+' %':'Coupé'}</output><input type="range" min="0" max="${k==='roll'?500:200}" step="5" value="${v}" data-bs="mx-${k}"></label>`}).join('')}
    ${btn('sons0','Remettre les volumes d’origine','lt')}</div>`,
  settings:()=>`${back}<div class="bil-card"><h3>Réglages</h3>
    <div class="bil-f">Aide à la visée${seg('aim',[['aucune','Aucune'],['normale','Normale'],['complete','Complète']])}</div>
    <label class="bil-f">Volume <output>${Math.round(pref.vol*100)} %</output><input type="range" min="0" max="100" value="${Math.round(pref.vol*100)}" data-bs="vol"></label>
    ${btn('sons','Volume de chaque son','lt')}
    <label class="bil-f">Sensibilité de la visée <output>${Math.round(pref.sens*100)} %</output><input type="range" min="40" max="200" step="10" value="${Math.round(pref.sens*100)}" data-bs="sens"></label>
    <div class="bil-f">Tapis${seg('cloth',[['auto','Origine'],['bleu','Bleu'],['anglais','Vert'],['rouge','Rouge'],['gris','Gris']])}</div>
    <div class="bil-f">Qualité de l’image${seg('q',[['basse','Basse'],['moyenne','Moyenne'],['haute','Haute']])}</div>
    <div class="bil-f">Affichage${seg('ls',[['0','Automatique'],['1','Paysage']])}</div></div>`,
  help:()=>`${back}<div class="bil-card"><h3>Aide</h3><ul>
    <li><b>Viser :</b> glissez sur la table. Pour un réglage fin, glissez sur la molette de gauche. Vers le haut ou le bas, la caméra monte ou descend ; deux doigts pour zoomer.</li>
    <li><b>Jouer :</b> tirez la jauge de droite vers le bas, puis relâchez. Remontez jusqu’en haut pour annuler.</li>
    <li><b>Effets :</b> touchez la bille blanche en bas à gauche. En haut, la blanche continue après le choc ; en bas, elle revient ; sur les côtés, elle change d’angle sur les bandes.</li>
    <li><b>Saut et massé :</b> dans le même panneau, relevez la queue. Attaque au centre et coup sec pour sauter, attaque de côté pour courber.</li>
    <li><b>Bille en main :</b> faites glisser la blanche avec le doigt.</li>
    <li><b>Trait de visée :</b> il vient de la simulation réelle, à la force choisie. Il tient compte de la déviation due à l’effet et de l’entraînement entre les billes.</li>
    <li><b>Au clavier :</b> flèches gauche et droite pour viser (Maj : plus fin), haut et bas pour la force, espace pour jouer, V pour la vue.</li></ul></div>`,
  pause:()=>`<div class="bil-card mid"><h3>Pause</h3><div class="bil-col">${btn('resume','Reprendre','pri')}${replay&&P.g!=='ch'?btn('replay','Revoir le dernier coup','lt'):''}${btn('settings','Réglages','lt')}${btn('rules','Règles','lt')}${btn('restart','Recommencer','lt')}${btn('quit','Quitter la partie','txt')}</div></div>`,
  rules:()=>`<button class="bil-i bil-x" data-act="g" data-x="pause" aria-label="Retour">${svg(I.back)}</button><div class="bil-card"><h3>${GAMES[P.g].name}</h3><p>${RULES[P.g]}</p></div>`,
  over:()=>{const w=P.over.w,de=P.g==='de',t=de?'Réussi':P.np===1?P.g==='ch'?fmtT(P.time):'Terminé':P.ai?w===0?'Gagné':'Perdu':`${pname(P,w)} gagne`;return `<div class="bil-card mid"><h3 class="${w===0||!P.ai?'ok':''}">${t}</h3><p>${P.over.t}${P.rec?`<br><b>${P.rec}</b>`:''}</p><div class="bil-col">${de&&+P.v+1<DEFIS.length?btn('defi-'+(+P.v+1),'Défi suivant','pri'):btn('restart',de?'Recommencer':'Rejouer','pri')}${replay?btn('replay','Revoir le coup','lt'):''}${btn('title',de?'Tous les défis':'Accueil','txt')}</div></div>`},
  no3d:()=>`<div class="bil-card mid"><h3>3D indisponible</h3><p>Ce navigateur ne propose pas WebGL 2, nécessaire au billard. Mettez-le à jour, puis réessayez.</p>${btn('','Retour aux jeux','pri').replace('data-act="g"','data-act="home"')}</div>`
};
const from={s:''};
function title(){if(!P||P.over||phase!=='title'){const g=P?P.g:'b8';P=newGame('b8','',{});const w=new World(TT(P),P.b);w.strike(0,1,.02,6.6,0,.1,.03);w.finish(60);if(!P.b[0].on)Object.assign(P.b[0],{on:1,x:-.6,y:.1,z:0,hole:-1});for(const b of P.b){const s=k=>Math.sin(b.n*k+1),q=[s(1.7),s(2.9),s(4.1),s(.7)+.2],l=hyp(...q);b.q=q.map(v=>v/l)}}W=null;replay=null;replaying=null;setPhase('title');show('title')}
function launch(){const o={ai:'',np:GAMES[pick.g].np};if(o.np>1){if(pick.opp==='ia')o.ai=pref.lv;else if(pick.opp==='1'){o.np=1;o.maxin=20}}begin(pick.g,pick.v,o)}
function press(x,b){
  audio();if(x!=='spin0')snd('click');let m;
  if(x==='title'){if(shown==='sons'){show('settings');return}if(from.s&&(shown==='settings'||shown==='help')){const s=from.s;from.s='';if(s==='pause'){show('pause');return}title();return}if(shown==='over'&&P.g==='de'){title();show('defis');return}title()}
  else if((m=/^mode-(\w+)$/.exec(x))){const g=m[1];pick.g=g;pick.v=VARS[g]?VARS[g][0][0]:'';if(pick.opp==='1'&&g!=='ca')pick.opp='ia';show(g==='de'?'defis':'setup')}
  else if((m=/^defi-(\d+)$/.exec(x))){if(pref.ls)fsEnter();begin('de',+m[1],{})}
  else if(x==='start'){if(pref.ls)fsEnter();launch()}
  else if(x==='resume-save'){if(SAVE){if(pref.ls)fsEnter();P=SAVE;const s=P.say;for(const q of P.b)if(!q.q)q.q=[0,0,0,1];replay=null;last0=null;root.dataset.g=P.g;next();P.say=s}}
  else if(x==='settings'||x==='help'){from.s=shown;show(x)}
  else if(x==='sons')show('sons');else if(x==='sons0'){pref.mx={};savePref();audio();const y=scr.scrollTop;show('sons');scr.scrollTop=y}
  else if(x==='pause'){if(phase==='replay')return stopReplay();if(shown==='rules'||shown==='settings'||shown==='sons')return show('pause');show('pause')}
  else if(x==='resume'){show('');hudUp()}
  else if(x==='rules')show('rules');
  else if(x==='restart'){const q=P;begin(q.g,q.v,{ai:q.ai,np:q.np,maxin:q.maxin})}
  else if(x==='quit')title();
  else if(x==='replay'){if(phase==='aim'||phase==='over')startReplay();else show('')}
  else if(x==='view'){view.top=view.top?0:1;pref.cam=view.top?'haut':'vis';savePref();camS=0;hudUp()}
  else if(x==='spin')openSpin();
  else if(x==='spin0'){aim.x=aim.y=0;aim.el=0;const r=$('[data-bs=el]');if(r)r.value=0;spinUp()}
  else if(x==='fast'){fast=true;$('.bil-fast').hidden=true}
  else if(x==='undo'){if(last0&&phase==='aim'){P=JSON.parse(last0.P);const k={a:replay.s.a,x:replay.s.x,y:replay.s.y};next();Object.assign(aim,k);camS=0;hudUp()}}
  else if(x==='tg-ls'||/^set-ls-/.test(x)){pref.ls=x==='tg-ls'?+!pref.ls:+x.slice(7);savePref();if(pref.ls)fsEnter();else fsLeave();size();show(shown)}
  else if((m=/^set-(v|opp)-(.*)$/.exec(x))){pick[m[1]]=m[2];show('setup')}
  else if((m=/^set-(\w+)-(\w+)$/.exec(x))){pref[m[1]]=m[2];savePref();trackKey='';if(m[1]==='q'){cap=1;seen=0;slow=0;size()}const y=scr.scrollTop;show(shown);scr.scrollTop=y}
}
/* ---------- image couchée, plein écran, taille ---------- */
let rot=false;
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsEnter(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f||fsEl()||innerWidth>innerHeight)return;try{Promise.resolve(f.call(d,{navigationUI:'hide'})).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}catch(e){}}
function fsLeave(){if(fsEl())try{const p=(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function size(){
  const w=Math.max(1,CT.stage.clientWidth),h=Math.max(1,CT.stage.clientHeight);rot=!!(pref.ls&&h>w);VW=rot?h:w;VH=rot?w:h;
  root.classList.toggle('bil-rot',rot);root.classList.toggle('bil-ls',VW>VH&&VH<=560);root.style.width=rot?VW+'px':'';root.style.height=rot?VH+'px':'';root.style.setProperty('--ch',VH+'px');
  DPR=Math.min(QUAL[pref.q].px,window.devicePixelRatio||1)*cap;const a=Math.max(1,Math.round(VW*DPR)),b=Math.max(1,Math.round(VH*DPR));if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
}
/* ---------- gestes ---------- */
const loc=e=>{const r=cv.getBoundingClientRect();return rot?[e.clientY-r.top,r.right-e.clientX]:[e.clientX-r.left,e.clientY-r.top]};
const T2=new Map();
function movable(x,y){ /* bille sous le doigt que l'on a le droit de déplacer */
  if(phase!=='aim'||!human())return null;const free0=P.g==='en'&&view.top;let best=null,bd=46;
  for(const b of P.b){if(!b.on||!(free0||P.ih&&b===P.b[cueOf(P)]))continue;const s=toScreen([b.x,b.y,b.R]);if(!s)continue;const d=hyp(s[0]-x,s[1]-y);if(d<bd){bd=d;best=b}}return best;
}
function bindTouch(){
  cv.addEventListener('pointerdown',e=>{
    e.preventDefault();audio();try{cv.setPointerCapture(e.pointerId)}catch(_){}const [x,y]=loc(e);T2.set(e.pointerId,[x,y]);
    if(phase==='replay')return stopReplay();if(phase==='roll'&&tl>1){fast=true;return}
    if(T2.size===2){const [a,b]=[...T2.values()];drag={k:'zoom',d:hyp(a[0]-b[0],a[1]-b[1]),z:view.top?view.zoom:view.dist};return}
    const b=movable(x,y);if(b){drag={k:'ball',b,ok:true,x0:b.x,y0:b.y};return}
    drag={k:'aim',x,y,x0:x,y0:y,mv:false,id:e.pointerId};
  });
  cv.addEventListener('pointermove',e=>{
    if(!T2.has(e.pointerId)||!drag)return;const [x,y]=loc(e);T2.set(e.pointerId,[x,y]);
    if(drag.k==='zoom'){if(T2.size<2)return;const [a,b]=[...T2.values()],q=hyp(a[0]-b[0],a[1]-b[1])/drag.d;if(view.top)view.zoom=clamp(drag.z*q,1,2.6);else view.dist=clamp(drag.z/q,.45,2.2);return}
    if(drag.k==='ball'){const q=ray2(x,y,drag.b.R);if(!q)return;const T=TT(P),c=drag.b,cb=c===P.b[cueOf(P)];c.x=clamp(q[0],-T.L/2+c.R,T.L/2-c.R);c.y=clamp(q[1],-T.W/2+c.R,T.W/2-c.R);drag.ok=free(P,c.x,c.y,c.n)&&(!cb||!P.ih||zone(P,c.x,c.y));trackKey='';return}
    if(phase!=='aim'||!human())return;const dx=x-drag.x,dy=y-drag.y;drag.x=x;drag.y=y;if(!drag.mv&&hyp(x-drag.x0,y-drag.y0)<4)return;drag.mv=true;
    if(view.top){ /* de dessus : la visée tourne autour de la blanche comme si l'on tenait le trait */
      const c=P.b[cueOf(P)],s=toScreen([c.x,c.y,c.R]);if(!s)return;const a0=Math.atan2(y-dy-s[1],x-dx-s[0]),a1=Math.atan2(y-s[1],x-s[0]),l=hyp(x-s[0],y-s[1]);if(l>24)aim.a-=Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0))*Math.min(1,pref.sens)}
    else{aim.a-=dx*.0042*pref.sens*(Math.abs(dx)<2?.45:1);view.pitch=clamp(view.pitch+dy*.0035,.1,1.3)}
  });
  const up=e=>{T2.delete(e.pointerId);if(drag&&drag.k==='ball'){const c=drag.b;if(!drag.ok){let ok=false;for(let r=.004;r<.2&&!ok;r+=.006)for(let a=0;a<6.28&&!ok;a+=.5){const x=c.x+r*Math.cos(a),y=c.y+r*Math.sin(a);if(free(P,x,y,c.n)&&(c!==P.b[cueOf(P)]||(P.ih?zone(P,x,y):Math.abs(x)<TT(P).L/2-c.R&&Math.abs(y)<TT(P).W/2-c.R))){c.x=x;c.y=y;ok=true}}if(!ok){c.x=drag.x0;c.y=drag.y0}}
      if(c===P.b[cueOf(P)]&&P.ih)aimFirst();if(P.g==='en'){before(P)}trackKey='';note('')}
    if(!T2.size||drag&&drag.k!=='zoom'||T2.size<2)drag=null};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  /* jauge : tirer vers le bas arme le coup, relâcher le joue */
  const g=$('.bil-pw');let gy=null,g0=0;const pos=e=>rot?-e.clientX:e.clientY;
  g.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(phase!=='aim'||!human())return;try{g.setPointerCapture(e.pointerId)}catch(_){}gy=pos(e);g0=aim.f;aim.pull=true;g.classList.add('on')});
  g.addEventListener('pointermove',e=>{if(gy===null)return;const r=g.getBoundingClientRect(),h=(rot?r.width:r.height)*.92;aim.f=clamp(g0+(pos(e)-gy)/h,0,1);gaugeUp()});
  const gu=e=>{if(gy===null)return;gy=null;g.classList.remove('on');if(e.type==='pointercancel'){aim.f=0;aim.pull=false;gaugeUp()}else release()};g.addEventListener('pointerup',gu);g.addEventListener('pointercancel',gu);
  /* molette : réglage fin de la visée */
  const w=$('.bil-wh');let wy=null;w.addEventListener('pointerdown',e=>{e.preventDefault();try{w.setPointerCapture(e.pointerId)}catch(_){}wy=pos(e)});
  w.addEventListener('pointermove',e=>{if(wy===null||phase!=='aim'||!human())return;const d=pos(e)-wy;wy=pos(e);aim.a+=d*.00042*pref.sens;w.ph=(w.ph||0)+d;w.style.setProperty('--w',(w.ph%12)+'px')});const wu=()=>{wy=null};w.addEventListener('pointerup',wu);w.addEventListener('pointercancel',wu);
  for(const el of[cv,g,w])el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  cv.addEventListener('touchend',audio);
}

/* ==================== 8. fiche du jeu ==================== */
const spec={
  name:'Billard',alias:'Américain, anglais, snooker, français',fam:'arcade',ord:16,pal:'forest',noun:'partie',levels:[['std','Classique']],tally:n=>`${n} réussite${n>1?'s':''}`,
  direct:true,still:true,
  rule:'Huit façons de jouer, avec la physique d’une vraie table.',
  rules:'<ul><li>Voir l’écran Aide du jeu.</li></ul>',
  vignette:`<defs><radialGradient id="v-bil-t" cx=".5" cy=".35" r=".9"><stop stop-color="#2f8fc4"/><stop offset="1" stop-color="#10405f"/></radialGradient><radialGradient id="v-bil-w" cx=".38" cy=".3" r=".8"><stop stop-color="#fff"/><stop offset=".6" stop-color="#ece6d6"/><stop offset="1" stop-color="#a59f90"/></radialGradient><radialGradient id="v-bil-y" cx=".38" cy=".3" r=".8"><stop stop-color="#ffe27a"/><stop offset=".55" stop-color="#f0b400"/><stop offset="1" stop-color="#9a6d00"/></radialGradient><radialGradient id="v-bil-k" cx=".38" cy=".3" r=".8"><stop stop-color="#5a5a60"/><stop offset=".5" stop-color="#17171a"/><stop offset="1" stop-color="#000"/></radialGradient></defs>
<rect width="96" height="96" fill="url(#v-bil-t)"/><path d="M0 0h96v13H0z" fill="#6b3f26"/><path d="M0 13h96v5H0z" fill="#1b6d9c"/><path d="M78 0h18v24a17 17 0 0 1-18-24z" fill="#0b0b0c"/><circle cx="24" cy="6.500" r="1.400" fill="#efe6d2"/><circle cx="52" cy="6.500" r="1.400" fill="#efe6d2"/>
<ellipse cx="31" cy="79" rx="17" ry="5" fill="#000" opacity=".35"/><ellipse cx="57" cy="47" rx="13" ry="4" fill="#000" opacity=".35"/><ellipse cx="74" cy="64" rx="14" ry="4.500" fill="#000" opacity=".35"/>
<circle cx="55" cy="36" r="12" fill="url(#v-bil-y)"/><circle cx="54" cy="36" r="5" fill="#fff"/><text x="54" y="39" font-size="8" font-weight="700" text-anchor="middle" font-family="Arial">1</text>
<circle cx="72" cy="52" r="13" fill="url(#v-bil-k)"/><circle cx="71" cy="52" r="5.500" fill="#fff"/><text x="71" y="55.200" font-size="9" font-weight="700" text-anchor="middle" font-family="Arial">8</text>
<circle cx="29" cy="64" r="16" fill="url(#v-bil-w)"/><circle cx="36" cy="60" r="2" fill="#c8242b"/><path d="M-4 99 17 74" stroke="#e3c28b" stroke-width="5" stroke-linecap="round"/><path d="M14.500 77 17.500 73.500" stroke="#2c6fa8" stroke-width="5.200"/>`,
  glyph:'<circle cx="17" cy="30" r="11" fill="#fff"/><circle cx="35" cy="17" r="8" fill="#fff" opacity=".75"/><circle cx="35" cy="17" r="3" fill="#000" opacity=".4"/>',
  setup(ct){
    CT=ct;
    ct.css(`#app.gm-billard{color-scheme:dark;--sl:0%;--sc1:#15110f;--sc2:#0d0b0a;--ink:#f4efe6}
#app.gm-billard .game{inset:0!important}
.gm-billard .gbar,.gm-billard .tools{display:none}.gm-billard .stage{padding:0;display:block}.gm-billard #board{position:absolute;inset:0;touch-action:auto}
.bil{position:absolute;inset:0;overflow:hidden;color:#f4efe6;background:#0d0b0a;font-family:Outfit,system-ui,sans-serif;--ac:#f0b73a;--pt:max(12px,env(safe-area-inset-top,0px),var(--mt,0px));--pl:max(12px,env(safe-area-inset-left,0px));--pr:max(12px,env(safe-area-inset-right,0px));--pb:max(14px,env(safe-area-inset-bottom,0px))}
.bil [hidden]{display:none!important}
.bil-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.bil-hud{position:absolute;inset:0;pointer-events:none}.bil-hud>*,.bil-top>button{pointer-events:auto}
.bil-i{width:46px;height:46px;border-radius:14px;background:rgba(20,16,14,.66);color:#f4efe6;display:grid;place-items:center;flex:none}
.bil-i svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.200;stroke-linecap:round;stroke-linejoin:round}.bil-i[aria-pressed=true]{background:var(--ac);color:#1c1408}
.bil-top{position:absolute;left:var(--pl);right:var(--pr);top:var(--pt);display:flex;gap:8px;align-items:flex-start;pointer-events:none!important}
.bil-pl{flex:1;display:flex;gap:6px;min-width:0;position:relative}
.bil-p{flex:1;min-width:0;min-height:46px;border-radius:14px;background:rgba(20,16,14,.58);padding:6px 10px;display:grid;align-content:center;gap:2px;font-size:13px;line-height:1.15;color:#cfc6b8}
.bil-p>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bil-p.on{background:rgba(20,16,14,.84);color:#fff;box-shadow:inset 0 0 0 2px var(--ac)}
.bil-p em{font-style:normal;display:flex;align-items:center;flex-wrap:wrap;gap:3px;min-height:16px;font-size:13px;color:#e9e1d3}.bil-p em.t{font-size:15px;line-height:1.25}.bil-p em b{font-size:20px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums}.bil-p small{font-size:13px;color:#cfc6b8;margin-left:3px}
.bil-pl>small{position:absolute;right:4px;bottom:-22px;background:var(--ac);color:#1c1408;border-radius:8px;padding:2px 7px;font-size:13px;font-weight:600}
.bil .d{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 28%,rgba(255,255,255,.75),transparent 34%),var(--c);display:inline-grid;place-items:center;box-shadow:0 0 0 .5px rgba(255,255,255,.35)}.bil .d u{text-decoration:none;font:700 8px/10px Arial,sans-serif;width:10px;height:10px;border-radius:50%;background:#fff;color:#111;text-align:center}.bil .d.s{background:linear-gradient(#f5f0e2 24%,var(--c) 24% 76%,#f5f0e2 76%)}
.bil-note{position:absolute;left:70px;right:84px;top:calc(var(--pt) + 62px);margin:0;text-align:center;font-size:15px;font-weight:500;line-height:1.3;text-shadow:0 1px 4px #000,0 0 12px #000;pointer-events:none!important}
.bil-pw{position:absolute;right:var(--pr);top:calc(var(--pt) + 118px);bottom:calc(var(--pb) + 92px);width:58px;max-height:420px;margin:auto 0;border-radius:20px;background:rgba(20,16,14,.6);box-shadow:inset 0 0 0 1.500px rgba(255,255,255,.18);touch-action:none;overflow:hidden;opacity:0;transition:opacity .25s;pointer-events:none!important}
.bil-pw i{position:absolute;inset:0;background:linear-gradient(#f6d57c,#f0a02a 45%,#d8372a);clip-path:inset(0 0 calc(100% - var(--f,0)*100%) 0)}
.bil-pw::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 calc(10% - 1.500px),rgba(255,255,255,.22) calc(10% - 1.500px) 10%)}
.bil-pw b{position:absolute;left:5px;right:5px;height:30px;display:grid;place-items:center;color:#1c1408;font-size:14px;font-weight:600;margin-top:-15px;border-radius:10px;background:#f4efe6;box-shadow:0 2px 8px rgba(0,0,0,.5);transform:translateY(20px)}.bil-pw.on b{transform:none}
.bil-pw b.n::after{content:"";position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-7px 0 0 -6px;border:solid #1c1408;border-width:0 2.500px 2.500px 0;transform:rotate(45deg)}
.bil-wh{position:absolute;left:var(--pl);top:calc(var(--pt) + 118px);bottom:calc(var(--pb) + 92px);width:40px;max-height:420px;margin:auto 0;border-radius:16px;touch-action:none;overflow:hidden;background:linear-gradient(rgba(10,8,7,.9),rgba(70,60,52,.62) 50%,rgba(10,8,7,.9));box-shadow:inset 0 0 0 1.500px rgba(255,255,255,.16);opacity:0;transition:opacity .25s;pointer-events:none!important}
.bil-wh i{position:absolute;inset:-12px 7px;background:repeating-linear-gradient(transparent 0 10px,rgba(255,255,255,.42) 10px 12px);transform:translateY(var(--w,0))}
.bil-sp{position:absolute;left:var(--pl);bottom:var(--pb);width:70px;height:70px;border-radius:50%;background:radial-gradient(circle at 36% 28%,#fff,#efe9da 55%,#a49d8d);box-shadow:0 4px 14px rgba(0,0,0,.5);opacity:0;transition:opacity .25s;pointer-events:none!important}
.bil-sp i,.bil-pad i{position:absolute;width:14px;height:14px;margin:-7px;border-radius:50%;background:#d8372a;left:50%;top:50%}
.bil-tr{position:absolute;left:calc(var(--pl) + 82px);bottom:calc(var(--pb) + 12px)}
.bil-fast{position:absolute;right:var(--pr);bottom:var(--pb);width:58px;height:58px}
.bil[data-p=aim] .bil-pw,.bil[data-p=aim] .bil-wh,.bil[data-p=aim] .bil-sp{opacity:1;pointer-events:auto!important}
.bil:not([data-p=aim]) .bil-tr{display:none}
.bil-sheet{position:absolute;left:var(--pl);right:var(--pr);bottom:var(--pb);max-width:440px;margin:0 auto;background:rgba(24,19,16,.95);border-radius:24px;padding:16px;display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:center}
.bil-pad{width:150px;height:150px;border-radius:50%;position:relative;touch-action:none;background:radial-gradient(circle at 36% 28%,#fff,#efe9da 55%,#a49d8d)}.bil-pad u{position:absolute;inset:14%;border:1.500px dashed rgba(60,40,20,.45);border-radius:50%}.bil-pad i{width:24px;height:24px;margin:-12px;background:#2c6fa8;box-shadow:0 0 0 3px rgba(255,255,255,.8)}
.bil-sr{display:grid;gap:10px;min-width:0}.bil-sr p{margin:0;font-size:16px;font-weight:600;line-height:1.25}
.bil-toast{position:absolute;left:20px;right:20px;top:25%;display:grid;justify-items:center;gap:4px;text-align:center;pointer-events:none;opacity:0;text-shadow:0 2px 14px rgba(0,0,0,.85)}
.bil-toast b{font-size:34px;font-weight:600;line-height:1.05;letter-spacing:-.01em}.bil-toast span{font-size:17px;font-weight:500;max-width:22em}
.bil-toast.on{animation:bilt 2.600s ease both}@keyframes bilt{0%{opacity:0;transform:translateY(10px)}10%,78%{opacity:1;transform:none}100%{opacity:0}}
.bil-scr{position:absolute;inset:0;display:grid;place-items:center;overflow-y:auto;padding:calc(var(--pt) + 56px) var(--pr) var(--pb) var(--pl);background:rgba(10,8,7,.5);touch-action:pan-y}
.bil-scr[data-n=title]{padding-top:calc(var(--pt) + 8px);background:linear-gradient(rgba(10,8,7,.72),rgba(10,8,7,.3) 45%,rgba(10,8,7,.78))}
.bil-scr[data-n=pause],.bil-scr[data-n=over]{padding-top:var(--pt)}.bil-scr[data-n=over]{place-items:end center}
.bil-x{position:absolute;left:var(--pl);top:var(--pt);z-index:2}.bil-l{position:absolute;right:var(--pr);top:var(--pt);z-index:2}
.bil-home{width:min(420px,100%);display:grid;gap:12px}.bil-home h2{margin:0;text-align:center;font-size:50px;line-height:1;font-weight:600;letter-spacing:-.02em}.bil-sub{margin:-4px 0 4px;text-align:center;font-size:16px;color:#e0d7c8}
.bil-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bil-m{min-height:78px;border-radius:18px;background:rgba(28,22,19,.82);padding:10px 13px;text-align:left;display:grid;align-content:center;gap:3px;color:#f4efe6}.bil-m b{font-size:18px;font-weight:600}.bil-m span{font-size:13.500px;line-height:1.25;color:#cfc6b8}
.bil-m:active,.bil-b:active{transform:scale(.98)}
.bil-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bil-col{display:grid;gap:8px}
.bil-b{min-height:50px;border-radius:15px;font-size:17px;font-weight:500;padding:6px 12px;color:#f4efe6}.bil-b.pri{background:var(--ac);color:#1c1408;font-weight:600}.bil-b.lt{background:rgba(255,255,255,.13)}.bil-b.txt{color:#cfc6b8;min-height:44px}
.bil-card{width:min(440px,100%);background:rgba(24,19,16,.95);border-radius:24px;padding:20px;display:grid;gap:15px}.bil-card.mid{width:min(340px,100%);text-align:center}
.bil-card h3{margin:0;font-size:29px;font-weight:600;line-height:1.1}.bil-card h3.ok{color:var(--ac)}.bil-card p{margin:0;font-size:16px;line-height:1.42;color:#e0d7c8}.bil-k{font-size:15px!important}
.bil-card ul{margin:0;padding:0;list-style:none;display:grid;gap:11px;font-size:16px;line-height:1.4;color:#e0d7c8}.bil-card ul b{color:#fff}
.bil-f{display:grid;grid-template-columns:1fr auto;gap:7px;font-size:16px;font-weight:500}.bil-f output{color:#cfc6b8;font-variant-numeric:tabular-nums}.bil-f input{grid-column:1/-1;width:100%;height:32px;margin:0;accent-color:var(--ac);touch-action:pan-y}
.bil-seg{grid-column:1/-1;display:flex;background:rgba(255,255,255,.1);border-radius:14px;padding:4px;gap:2px}.bil-seg button{flex:1 1 auto;min-height:42px;border-radius:11px;font-size:14.500px;font-weight:500;padding:0 5px;color:#f4efe6}.bil-seg button[aria-pressed=true]{background:#f4efe6;color:#1c1408;font-weight:600}
.bil-dl{display:grid;gap:6px}.bil-dl button{min-height:48px;border-radius:13px;background:rgba(255,255,255,.08);display:grid;grid-template-columns:28px 1fr auto;align-items:center;gap:6px;padding:0 13px;text-align:left;color:#f4efe6}.bil-dl em{font-style:normal;color:#cfc6b8}.bil-dl b{font-weight:600;font-size:16px}.bil-dl small{font-size:14px;color:var(--ac)}
/* image couchée : la gauche de l'image est en haut de l'écran */
.bil-rot{inset:0 auto auto 0;transform-origin:0 0;transform:translateX(var(--ch)) rotate(90deg);--pl:max(14px,env(safe-area-inset-top,0px),var(--mt,0px));--pr:max(14px,env(safe-area-inset-bottom,0px));--pt:max(10px,env(safe-area-inset-right,0px));--pb:max(12px,env(safe-area-inset-left,0px))}
.bil-rot .bil-scr{touch-action:manipulation}.bil-rot input{touch-action:none}
.bil-ls .bil-pw{top:calc(var(--pt) + 56px);bottom:var(--pb)}.bil-ls .bil-wh{top:calc(var(--pt) + 56px);bottom:calc(var(--pb) + 78px)}
.bil-ls .bil-pl{justify-content:center}.bil-ls .bil-p{flex:0 1 230px}.bil-ls .bil-p.w{flex:0 1 460px}.bil-ls .bil-note{top:calc(var(--pt) + 56px)}
.bil-ls .bil-home{width:min(720px,calc(100% - 110px));gap:8px}.bil-ls .bil-home h2{font-size:34px}.bil-ls .bil-sub{margin:0;font-size:14px}.bil-ls .bil-grid{grid-template-columns:repeat(4,1fr)}.bil-ls .bil-m{min-height:74px;padding:8px 11px}.bil-ls .bil-b{min-height:44px}
.bil-ls .bil-scr{padding-top:var(--pt)}.bil-ls .bil-card{width:min(560px,calc(100% - 120px))}.bil-ls .bil-card.mid{width:min(480px,100%);padding:14px 18px;gap:8px}.bil-ls .bil-card.mid .bil-col{grid-template-columns:1fr 1fr}.bil-ls .bil-dl{grid-template-columns:1fr 1fr}
.bil-ls .bil-toast{top:20%}.bil-ls .bil-sheet{margin:0}
@media(prefers-reduced-motion:reduce){.bil-toast.on{animation-name:bilr}@keyframes bilr{0%,80%{opacity:1}100%{opacity:0}}}`);
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&root){rollSnd(null);drag=null;T2.clear()}});
    document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.bs;if(!k||!alive())return;const v=+e.target.value;if(k==='el'){aim.el=v*PI/180;trackKey='';spinUp();return}if(k.startsWith('mx-')){pref.mx[k.slice(3)]=v/100;e.target.parentNode.querySelector('output').textContent=v?v+' %':'Coupé';savePref();if(wetG)wetG.gain.value=mix('room');return}pref[k]=v/100;e.target.parentNode.querySelector('output').textContent=v+' %';savePref();if(k==='vol')audio()});
    document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.bs==='vol'&&alive()){audio();snd('bb',2)}else if(e.target.dataset&&/^mx-/.test(e.target.dataset.bs||'')&&alive())trySnd(e.target.dataset.bs.slice(3))});
  },
  gen:()=>({}),init:()=>({st:{}}),score:()=>total(),
  render(S){if(!root)buildDom();if(root.parentNode!==CT.board){CT.board.className='';CT.board.replaceChildren(root)}if(alive())kick()},
  fit(S){this.render(S);CT.board.removeAttribute('style');size()},
  resumed(){
    CT.sub('Classique');let ok=!!gl;if(!gl){try{ok=initGL()}catch(e){console.error(e);ok=false}}
    if(!ok){gl=null;P=null;setPhase('no3d');show('no3d');return}
    seen=0;slow=0;title();camStep(0,true);kick();setTimeout(ready,350);
  },
  tools:()=>'',
  act(S,x,b){press(x,b)},
  key(S,e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key;
    if(k==='Escape'||k==='p'||k==='P'){if(shown==='pause')press('resume');else if(!shown)press('pause');return}
    if(shown||phase!=='aim'||!human())return;const f=e.shiftKey?.0006:.006;
    if(k==='ArrowLeft')aim.a+=f;else if(k==='ArrowRight')aim.a-=f;else if(k==='ArrowDown'){aim.f=clamp(aim.f+.02,0,1);gaugeUp()}else if(k==='ArrowUp'){aim.f=clamp(aim.f-.02,0,1);gaugeUp()}else if(k===' '){if(aim.f<.035)aim.f=.4;audio();release()}else if(k==='v'||k==='V')press('view');else return;e.preventDefault();
  }
};
(window.CTQ=window.CTQ||[]).push(['billard',spec]);
})();
