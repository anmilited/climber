// COLOSSAL FX / pure render-only, deterministic, no gameplay state mutation.
// Event.zones are the exact frozen damage volumes from Hunt.volumes; z.w is capsule radius.
// All effects are clipped in XZ to those volumes; outside-volume trails are only charge cues.
// Caller supplies additive beam/triangle & line/point render brushes. No texture/network assets.
const ColossalFX=(()=>{
 const TAU=Math.PI*2, PI=Math.PI, cap=(x,a,b)=>Math.max(a,Math.min(b,x));
 const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s), mix=(a,b,t)=>add(a,mul(sub(b,a),t));
 const seed=(i,j)=>{let x=Math.sin(i*127.1+j*311.7+19.27)*43758.5453;return x-Math.floor(x)};
 const palette={fire:[1,.31,.065],ice:[.36,.86,1],lightning:[.78,.63,1],poison:[.46,1,.18],dark:[.53,.15,.85],light:[1,.92,.52],physical:[.95,.82,.68],quantum:[.36,.86,1]};
 function attribute(kind,floor,phase=0){
  if(['curse','well','eclipse','cage','coil'].includes(kind))return'dark';
  if(['icebind','shards','frost'].includes(kind)||floor===47&&['hammer','fork'].includes(kind))return'ice';
  if(['venom','miasma'].includes(kind))return'poison';
  if(['breath','ember'].includes(kind))return'fire';
  if(['charge','stamp','leap','fang','flank','sweep','backhand','slither','dive','hammer','clap','stomp','gale','quake','roar'].includes(kind))return'physical';
  if(['bolt','dial','track'].includes(kind))return'lightning';
  if(['lance','sun','fork','halo','corona'].includes(kind))return'light';
  return'quantum';
 }
 // deterministic sample of the actual danger volume. For a safe-ring inverse mask,
 // only draw in the dangerous exterior. Draw radius is bounded independently of hit logic.
 function pos(z,u,v,h=0,fieldRadius=44.8){
  if(z.q){const dx=z.q[0]-z.p[0],dz=z.q[2]-z.p[2],d=Math.hypot(dx,dz)||1;
   // Cylinder body, cap samples omitted rather than expand outside collision volume.
   return [z.p[0]+dx*u-dz/d*z.w*v,h,z.p[2]+dz*u+dx/d*z.w*v];
  }
  const hi=Number.isFinite(z.hi)?z.hi:Math.max(z.lo+1,fieldRadius+Math.hypot(z.p[0],z.p[2]));
  const r=z.lo+(hi-z.lo)*u,a=(z.dir||0)+(z.angle??PI)*v;
  return [z.p[0]+Math.cos(a)*r,h,z.p[2]+Math.sin(a)*r];
 }
 const color=(c,a)=>[...c,cap(a,0,1)];
 function contains(z,p){
  if(z.q){const dx=z.q[0]-z.p[0],dz=z.q[2]-z.p[2],x=p[0]-z.p[0],y=p[2]-z.p[2],k=cap((x*dx+y*dz)/(dx*dx+dz*dz||1),0,1);return (x-k*dx)**2+(y-k*dz)**2<=z.w*z.w+1e-6}
  const x=p[0]-z.p[0],y=p[2]-z.p[2],r=Math.hypot(x,y);
  return r>=z.lo-1e-6&&r<=z.hi+1e-6&&((z.angle??PI)===PI||Math.cos(Math.atan2(y,x)-(z.dir||0))>=Math.cos(z.angle)-1e-6)
 }
 const nearby=(z,center,offset)=>{const p=add(center,offset);return contains(z,p)?p:[center[0],p[1],center[2]]};
 const budget=1024;
 function draw(e,t,brush,source,floor,phase=0,options={}){
  const attr=attribute(e.kind,floor,phase),c=palette[attr],counts={attribute:attr,beam:0,line:0,tri:0,point:0,total:0};
  if(!e.zones?.length||e.cancelled||!source||!Number.isFinite(t)||t>1.1)return counts;
  const limit=Math.max(0,Math.min(budget,Math.floor(options.budget??budget))),fieldRadius=options.fieldRadius??44.8;
  let zone=null,zoneLimit=limit;
  function emit(k,...args){if(counts.total>=limit||counts.total>=zoneLimit||!brush[k])return;
   if(zone){const vertices=args.slice(0,k==='point'?1:k==='tri'?3:2);if(vertices.some(p=>!contains(zone,p)))return;
    // Exact closest approach to annulus hole along each edge; plus interior test for triangle.
    const insideEdge=(a,b)=>{const x=a[0]-zone.p[0],y=a[2]-zone.p[2],dx=b[0]-a[0],dy=b[2]-a[2],f=cap(-(x*dx+y*dy)/(dx*dx+dy*dy||1),0,1);if(!zone.q&&Math.hypot(x+f*dx,y+f*dy)<zone.lo-1e-6)return false;for(let k=1;k<16;k++)if(!contains(zone,mix(a,b,k/16)))return false;return true;};
    for(let i=0;i<vertices.length;i++)for(let j=i+1;j<vertices.length;j++)if(!insideEdge(vertices[i],vertices[j]))return;
    if(k==='tri'&&!zone.q&&zone.lo>0){const q=zone.p,side=(a,b)=>(b[0]-a[0])*(q[2]-a[2])-(b[2]-a[2])*(q[0]-a[0]);let signs=vertices.map((a,i)=>side(a,vertices[(i+1)%3]));const area=(vertices[1][0]-vertices[0][0])*(vertices[2][2]-vertices[0][2])-(vertices[1][2]-vertices[0][2])*(vertices[2][0]-vertices[0][0]);if(Math.abs(area)>1e-8&&(signs.every(v=>v>=0)||signs.every(v=>v<=0)))return;}
   }counts.total++;counts[k]++;brush[k](...args)}
  const b=(a,d,w,k=c,alpha=1)=>emit('beam',a,d,w,color(k,alpha)), l=(a,d,k=c,alpha=1)=>emit('line',a,d,color(k,alpha)), p=(a,k=c,alpha=1,s=16)=>emit('point',a,color(k,alpha),s), tri=(a,d,f,k=c,alpha=1)=>emit('tri',a,d,f,color(k,alpha));
  const hot=[1,.96,.84];
  if(t<0||!e.fired){
   const u=cap(e.u??1+t/(e.duration||1),0,1);
   // Charge visibly contracts into the actual emitting joint. No early strike geometry.
   for(let i=0;i<12;i++){const a=i*TAU/12+t*1.8,r=.12+(1-u)*1.45,q=add(source,[Math.cos(a)*r,Math.sin(a*2)*r,Math.sin(a)*r]);
    p(q,c,.25+.55*u,10+18*u);if(i%3===0)b(q,source,.035+u*.09,c,.22+.45*u);
   }
   p(source,hot,.48*u,24+24*u);
   if(attr==='ice'&&t>-.55){const descent=cap(-t/.55,0,1);for(const z of e.zones)for(let i=0;i<Math.min(4,Math.floor(limit/Math.max(1,e.zones.length*4)));i++){const base=pos(z,(i+.5)/4,Math.sin(i*2.4)*.8,0,fieldRadius),q=add(base,[0,descent*descent*(7+2*i),0]);const top=add(q,[0,2.3+2*descent,0]);b(q,top,.4,c,.72);p(q,hot,.8,24);}}
   if(attr==='fire'&&t>-.65){const u2=cap(1+t/.65,0,1);for(const z of e.zones.slice(0,3)){const q=pos(z,.24*u2,0,1.8,fieldRadius);b(source,mix(source,q,u2),.6+u2*.45,c,.35+.4*u2);}}
   return counts;
  }
  const k=cap(t/1.1,0,1),a=(1-k)**1.45,impact=cap(t/.18,0,1);
  // Cap per-zone complexity for volleys with several ray/route capsules.
  const zones=e.zones, N=Math.max(1,Math.min(28,Math.floor(100/zones.length),Math.floor(limit/(zones.length*10))));
  for(let iz=0;iz<zones.length;iz++){
   const z=zones[iz];zone=z;zoneLimit=Math.floor(limit*(iz+1)/zones.length);const radius=z.q?z.w:Math.max(.5,Math.min(5,(Number.isFinite(z.hi)?z.hi-z.lo:4))),w=Math.min(radius,.75)*.9;
   for(let i=0;i<N;i++){
    const rnd=seed(i,iz+1),r2=seed(i+39,iz),r3=seed(i+13,iz+7);
    const u=(i+.5)/N,v=(r2*2-1)*.88;
    const center=pos(z,u,v,.14,fieldRadius),Y=(r3+.25);
    if(attr==='fire'){
     // Rolling cone of billowing plasma; ember ribbons flow away from emitter.
     const along=cap((u*.82+k*.32),0,1),q=pos(z,along,v*(.25+.7*along),.35+1.6*Y*Math.sin(PI*cap(k+.14,0,1)));
     const root=z.q?pos(z,Math.max(0,along-.12),v*.55,.7):pos(z,Math.max(0,along-.17),v*.55,.65);
     if(t<.44)b(root,q,.22+w*(.7+along),i%3?c:[1,.66,.12],.73*a);
     b(q,nearby(z,q,[.4*Math.cos(i),.7*Y+.4*k,.4*Math.sin(i)]),.18+w*.28,c,.6*a);
     p(q,i%3?c:hot,.9*a,18+20*r3);
    }else if(attr==='ice'){
     // Deep crystalline darts impact/downstroke at exactly t=0 then fly apart.
     const h=0,q=add(center,[0,h,0]),top=add(q,[0,(.8+2.3*Y)*(1-k*.7),0]),side=nearby(z,q,[w*.55,0,w*.42]);
     tri(top,side,nearby(z,q,[-w*.45,0,w*.44]),c,.76*a);tri(top,q,side,hot,.83*a);
     l(top,q,hot,.95*a);p(nearby(z,q,[Math.cos(i)*k*w,k*2*Y,Math.sin(i)*k*w]),c,a,14);
    }else if(attr==='lightning'){
     // Angular forks with both endpoints kept inside the capsule/sector footprint.
     let q=add(center,[0,1.1+2.4*Y,0]);for(let j=1;j<=4;j++){const d=nearby(z,center,[Math.cos(i+j*2.1+t*14)*w*.8,(4-j)*Y*.65,Math.sin(i+j*2.1)*w*.8]);b(q,d,.08+w*.1,j%2?hot:c,.9*a);q=d}
     p(center,c,.9*a,18);
    }else if(attr==='poison'){
     // Low vapor: creeping horizontal drift and expanding vertical mist.
     const q=nearby(z,center,[Math.sin(i+t)*w*k,.2+Y*(.4+k),Math.cos(i+t)*w*k]);
     p(q,i%3?c:[.7,.3,1],.62*a,26+28*r3);p(add(q,[0,.5*Y,0]),c,.32*a,36+18*rnd);
     if(i%3===0)b(center,q,.16+w*.28,[.31,.79,.15],.35*a);
    }else if(attr==='dark'){
     // Inward-slanting vortex strands with a dark centre and luminous rim.
     const q=nearby(z,center,[Math.sin(i*2.4-k*7)*w,.35+Y*(1.7-k),Math.cos(i*2.4-k*7)*w]);
     b(q,nearby(z,center,[0,.18+Y*.4,0]),.12+w*.36,[.12,.035,.29],.82*a);
     l(q,nearby(z,q,[w*.32*Math.cos(i),.58, w*.32*Math.sin(i)]),c,.92*a);
     p(q,c,.58*a,22);
    }else if(attr==='light'){
     // Column/ray cross section visible in depth as well as on the warning floor.
     const q=add(center,[0,2.4+Y*3.8,0]);
     b(center,q,.37+w*.6,c,.5*a);b(center,q,.1+w*.18,hot,.9*a);p(q,hot,.72*a,20);
     if(z.q&&i%4===0)b(add(center,[0,.12,0]),add(center,[0,.78,0]),.34+w*.4,c,.69*a);
    }else if(attr==='physical'){
     // Fast ground-hugging impact front, arc slashes and ballistic fragments.
     const q=pos(z,cap(u+(1-u)*k*.12,0,1),v,.16+Y*(.25+Math.sin(k*PI)*1.2));
     const next=pos(z,cap(u+.08,0,1),v*.96,.2+Y*.73);
     b(q,next,.09+w*.19,hot,.9*a);tri(q,next,nearby(z,q,[w*.6, .5*Y,w*.4]),c,.52*a);
     p(nearby(z,q,[Math.sin(i)*w*k,2.3*k*(1-k)*Y,Math.cos(i)*w*k]),c,.85*a,15);
    }else{
     // Quantum shards split at impact; emissive wire frames reconstruct while fading.
     const q=add(center,[0,.4+Y*(.8+2*k),0]),s=Math.min(.5,w*.66)*(.4+k);
     const verts=[[s,0,0],[-s,0,0],[0,s,0],[0,-s,0],[0,0,s],[0,0,-s]].map(x=>nearby(z,q,x));
     for(const j of [2,3])for(const h of [0,1,4,5])l(verts[j],verts[h],c,.85*a);
     tri(verts[0],verts[2],verts[4],hot,.35*a);p(q,c,.62*a,16);
    }
   }
  }
  return counts;
 }
 return Object.freeze({draw,attribute,contains,pos,budget});
})();
if(typeof module==='object'&&module.exports)module.exports=ColossalFX;
