// QUANTUM DIVINITY: original articulated geometry. +Z is forward.
// The same convex pieces are used by render, combat ray and nearest-surface query.
// Curved profiles are tessellated as small convex hulls; no image or model dependencies.
const QuantumRig=(()=>{
const {sin,cos,PI,sqrt}=Math,T=2*PI,U={p:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const add=(a,b)=>a.map((n,i)=>n+b[i]),sub=(a,b)=>a.map((n,i)=>n-b[i]),mul=(a,k)=>a.map(n=>n*k),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));
const at=(q,a)=>add(q.p,add(mul(q.x,a[0]),add(mul(q.y,a[1]),mul(q.z,a[2]))));
// Preserve the artist's authored cells exactly; compute a posed vertex in one allocation.
function posed(m,q,sc){
 const A=q.x,B=q.y,C=q.z,P=q.p,n=m.v.length,v=new Array(n),normals=new Array(n);
 const sx=sc[0],sy=sc[1],sz=sc[2];
 for(let i=0;i<n;i++){
  const a=m.v[i],x=a[0]*sx,y=a[1]*sy,z=a[2]*sz;
  v[i]=[P[0]+(A[0]*x+(B[0]*y+C[0]*z)),P[1]+(A[1]*x+(B[1]*y+C[1]*z)),P[2]+(A[2]*x+(B[2]*y+C[2]*z))];
  const b=m.normals[i],u=b[0]/sx,w=b[1]/sy,t=b[2]/sz;
  const nx=A[0]*u+(B[0]*w+C[0]*t),ny=A[1]*u+(B[1]*w+C[1]*t),nz=A[2]*u+(B[2]*w+C[2]*t),inv=1/(Math.hypot(nx,ny,nz)||1);
  normals[i]=[nx*inv,ny*inv,nz*inv];
 }
 return {v,normals};
}
function joint(q,p=[0,0,0],rx=0,ry=0,rz=0){let {x,y,z}=q;const r=(a,b,t)=>add(mul(a,cos(t)),mul(b,sin(t)));
if(ry)[x,z]=[r(x,z,-ry),r(z,x,ry)];if(rx)[y,z]=[r(y,z,rx),r(z,y,-rx)];if(rz)[x,y]=[r(x,y,rz),r(y,x,-rz)];return {p:at(q,p),x,y,z}}
function lathe(rows,n=10){const v=[],f=[],normals=[];for(let i=0;i<rows.length;i++){const [y,r]=rows[i],a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)],sl=(b[1]-a[1])/(b[0]-a[0]||1);for(let j=0;j<n;j++){const x=cos(j*T/n),z=sin(j*T/n);v.push([x*r,y,z*r]);normals.push(norm([x,-sl,z]));}}for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){const k=i*n+j,l=i*n+(j+1)%n;f.push([k,l,l+n,k+n])}f.push(Array.from({length:n},(_,j)=>j).reverse(),Array.from({length:n},(_,j)=>(rows.length-1)*n+j));return {v,f,normals}}
const shapes={
 orb:lathe([[-1,.015],[-.76,.65],[0,1],[.76,.65],[1,.015]],10),
 pod:lathe([[-1,.38],[-.7,.8],[.22,1],[.72,.66],[1,.08]],9),
 collar:lathe([[-1,.55],[-.75,1],[.75,1],[1,.55]],10),
 fang:lathe([[-1,.66],[-.45,1],[.45,.48],[1,.025]],7),
 panel:lathe([[-1,.16],[-.53,.75],[.12,1],[.63,.55],[1,.035]],6)};
const palettes={
 anubis:{body:[.19,.22,.32],armor:[.78,.54,.17],glow:[.15,.92,.83],gem:[.92,.71,.24]},
 shiva:{body:[.24,.39,.61],armor:[.57,.82,1],glow:[.46,.96,1],gem:[.8,.63,1]},
 orochi:{body:[.15,.32,.29],armor:[.31,.58,.4],glow:[.55,.98,.33],gem:[.88,.53,.2]},
 fenrir:{body:[.14,.20,.34],armor:[.39,.55,.85],glow:[.65,.38,1],gem:[.47,.9,1]},
 astraGenesis:{body:[.26,.23,.36],armor:[.76,.60,.34],glow:[1,.73,.22],gem:[.32,.86,1]}
};
function build(cfg,parts,pos,yaw,t,pose={}){
 const type=cfg.beast,P=palettes[type]||palettes.astraGenesis,out=[],rings=[],s=cfg.scale||1,role=(id,...alt)=>[id,...alt].find(v=>parts.some(p=>p.id===v))||'CORE';
 const alive=id=>id==='CORE'||parts.some(p=>p.id===id&&p.hp>0);
 const {wind=0,roar=0,stride=0,whip=0,look=0,split=0,hit=0,fold=0,flight=0}=pose;
 let r=joint(U,pos,0,yaw),q={...r,x:mul(r.x,s),y:mul(r.y,s),z:mul(r.z,s)};
 q=joint(q,[0,0,0],-.13*wind-.11*roar,0,.08*hit);
 function mesh(b,id,shape,p,sc,rot=[],kind='body',light=0){
   let tr=joint(b,p,...rot);if(!alive(id))return tr;
   if(fold){const f=fold*.9;tr=joint({...tr,p:add(mul(tr.p,1-f),mul(pos,f))},[0,0,0],f*PI,f*T)}
   const m=shapes[shape],color=P[kind]||P.body;
   out.push({id,center:tr.p,...posed(m,tr,sc),f:m.f,material:kind==='glow'?4:kind==='gem'?2:kind==='armor'?1:0,light,tint:color,base:color,smooth:true,shape});
   return tr;
 }
 function bone(b,id,a,z,w,d,kind='body',shape='pod'){
   const y=norm(sub(z,a)),x=norm(cross(Math.abs(y[2])>.85?[0,1,0]:[0,0,1],y)),k=cross(x,y),m=mul(add(a,z),.5);
   const scale=Math.hypot(...sub(z,a))*.5,base={p:at(b,m),x:sub(at(b,x),b.p),y:sub(at(b,y),b.p),z:sub(at(b,k),b.p)};
   return mesh(base,id,shape,[0,0,0],[w,scale,d],[],kind,kind==='glow'?.76:0);
 }
 function ring(b,id,p,rad,rx=0,rz=0,kind='glow'){
   if(!alive(id))return;const j=joint(b,p,rx,0,rz);rings.push({id,p:j.p,axis:j.y,r:rad*s*(1-fold*.8),tint:P[kind]})
 }
 function eye(b,id,p){mesh(b,id,'orb',p,[.16,.082,.12],[],'glow',.82)}
 function jewel(b,id,p,sc=[.22,.27,.15]){mesh(b,id,'pod',p,sc,[],'gem',.55)}
 function claws(b,id,p,number=3){for(let j=0;j<number;j++)mesh(b,id,'fang',[p[0]+(j-(number-1)/2)*.16,p[1],p[2]],[.078,.27,.10],[2.4,0,0],'armor')}
 function tail(b,id,start,n,radius,span,amp=1){let a=start;for(let i=1;i<=n;i++){const u=i/n,z=[start[0]+amp*sin(u*2.5+t*2.8+whip)*u,start[1]+.55*sin(u*PI)-.42*u,start[2]-span*u],w=radius*(1-.78*u);bone(b,id,a,z,w,w,'armor');if(i%2===0)mesh(b,id,'panel',z,[w*.7,.32*(1-.55*u),w*.7],[-.6,0,0],'gem',.2);a=z;}return a}
 function quadruped(b,frontId,backId,wide=.72){for(const sign of [-1,1])for(const front of [-1,1]){
    const id=front>0?frontId:backId,phase=t*(pose.drive?9:4.3)+(sign*front>0?0:PI),swing=sin(phase)*(.05+.36*stride),hip=[sign*wide,-.27,front*.91],knee=[sign*(wide+.13),-.94,front*.9+swing+front*.29],ankle=[sign*(wide+.05),-1.58,front*.94-swing];
    bone(b,id,hip,knee,.31,.37,'armor');mesh(b,id,'orb',knee,[.25,.26,.25],[],'body');bone(b,id,knee,ankle,.20,.23,'body');
    mesh(b,id,'pod',[ankle[0],ankle[1]-.03,ankle[2]+.22],[.29,.19,.37],[0,0,0],'armor');claws(b,id,[ankle[0],ankle[1]-.07,ankle[2]+.46]);
 }}
 function wolfHead(b,id,p,f=1,dragon=false){const h=joint(b,p,-.06+wind*.22,-.1*look,.03*sin(2*t)),n=dragon?.87:1;
    mesh(h,id,'orb',[0,.1,0],[.58*f,.58*f,.70*f],[],'body');
    mesh(h,id,'pod',[0,-.08,.53*f],[.39*f,.64*f,.28*f],[PI/2,0,0],'armor');mesh(h,id,'orb',[0,-.06,1.03*f],[.23*f,.12*f,.14*f],[],'body');
    mesh(h,id,'pod',[0,-.30-.11*roar,.60*f],[.31*f,.46*f,.14*f],[PI/2,0,0],'body');
    for(const sign of [-1,1]){
      eye(h,id,[sign*.42*f,.18*f,.49*f]);mesh(h,id,'panel',[sign*.36*f,.30*f,.49*f],[.18*f,.19*f,.08*f],[.18,0,sign*.85],'armor');mesh(h,id,'panel',[sign*.43*f,.39*f,.04*f],[.25*f,.66*f,.30*f],[-.18,0,-sign*.34],'armor');
      mesh(h,id,'fang',[sign*.29*f,-.37,.80*f],[.10*f,.26*f,.12*f],[PI,0,0],'gem');
      if(dragon){mesh(h,id,'fang',[sign*.45*f,.48,-.2],[.18*f,.66*f,.17*f],[-.74,0,-sign*.49],'gem');}
    }jewel(h,id,[0,.40*f,.47*f],[.13,.20,.13]);return h;
 }
 function arm(b,id,sign,y,z,reach,gesture=0){const a=[sign*1.0,y,z],el=[sign*(1.64+reach*.25),y-.64+gesture*.55,z+.17],hand=[sign*(1.86+reach*.4),y-1.20+gesture,z+.48+gesture*.46];
   mesh(b,id,'orb',a,[.49,.48,.45],[0,0,sign*.55],'armor');bone(b,id,a,el,.31,.33,'body');
   mesh(b,id,'collar',el,[.30,.16,.30],[0,0,sign*.5],'gem',.21);bone(b,id,el,hand,.34,.27,'armor');mesh(b,id,'orb',hand,[.26,.32,.23],[],'body');
   for(let j=0;j<4;j++)bone(b,id,add(hand,[sign*.06*(j-1.5),-.12,j*.07-.1]),add(hand,[sign*.07*(j-1.5),-.41,j*.095-.15]),.055,.055,'armor');return hand;
 }
 function chest(b,id,wide=1){mesh(b,id,'orb',[0,.22,.04],[wide,1.06,.72],[],'body');mesh(b,id,'pod',[0,.45,.32],[wide*.92,.72,.53],[-.16,0,0],'armor');
    for(const sign of [-1,1])for(let j=0;j<3;j++)mesh(b,id,'panel',[sign*(wide*.55+j*.09),.60-j*.36,.68-j*.035],[.27,.43,.17],[.23,0,sign*(.55-j*.1)],'armor');
    jewel(b,'CORE',[0,.50,.85],[.25,.32,.16]);
 }
 function bipedLegs(b,id){for(const sign of [-1,1]){const a=[sign*.47,-.55,.0],k=[sign*.53,-1.12,.16],f=[sign*.54,-1.75,.02];bone(b,id,a,k,.34,.35,'armor');mesh(b,id,'orb',k,[.26,.24,.25],[],'gem');bone(b,id,k,f,.24,.27,'body');mesh(b,id,'orb',[sign*.54,-1.75,.26],[.31,.21,.45],[],'armor')}}
 if(type==='anubis'){
   const staff=role('ANKH','STAFF','HORN','MANE'),mask=role('MASK','HEAD','ARMOR'),legs=role('LEGS');
   chest(q,'CORE',.82);bipedLegs(q,legs);const h=wolfHead(q,mask,[0,1.48,.13],.82);for(const sign of [-1,1]){mesh(h,mask,'fang',[sign*.42,.73,-.12],[.16,.77,.13],[-.18,0,-sign*.22],'gem');for(let j=0;j<4;j++)mesh(q,mask,'panel',[sign*(.73+j*.09),.76-j*.25,-.36],[.17,.58,.28],[.15,0,sign*.37],'armor')}
   const p=arm(q,staff,-1,.64,.05,1,wind),right=arm(q,'CORE',1,.64,.05,0,.4*wind);bone(q,staff,add(p,[0,-.66,0]),add(p,[0,1.66,0]),.09,.09,'armor','collar');const top=add(p,[0,1.74,0]);ring(q,staff,top,.49,PI/2);jewel(q,staff,top,[.22,.42,.22]);tail(q,role('TAIL'),[0,-.48,-.49],6,.19,1.91,.65);ring(q,'CORE',[0,2.22,-.16],.85,PI/2);ring(q,'CORE',[0,-1.7,0],1.22);for(let j=0;j<6;j++){const a=j*T/6+t*.3;jewel(q,staff,[sin(a)*1.4,.11,cos(a)*1.4],[.065,.17,.065])}
 }else if(type==='shiva'){
   const halo=role('HALO','CROWN'),left=role('LEFT','ORB1'),right=role('RIGHT','ORB2');
   chest(q,'CORE',.72);mesh(q,'CORE','orb',[0,1.50,.12],[.45,.55,.42],[],'body');mesh(q,'CORE','pod',[0,1.32,.34],[.29,.28,.24],[],'armor');mesh(q,'CORE','pod',[0,1.46,.50],[.075,.16,.12],[],'gem');for(const side of [-1,1]){eye(q,'CORE',[side*.27,1.56,.50]);mesh(q,halo,'panel',[side*.37,1.84,.03],[.18,.36,.18],[-.25,0,-side*.89],'gem');mesh(q,'CORE','panel',[side*.29,1.70,.46],[.15,.14,.08],[0,0,side*.85],'armor');
   const id=side<0?left:right;for(let j=0;j<2;j++){const hand=arm(q,id,side,.67-j*.38,-j*.30,.8+j*.6,.24*sin(t*2+j+side)+.6*wind);jewel(q,id,add(hand,[0,-.16,.22]),[.22,.30,.18])}
   for(let j=0;j<5;j++){const angle=side*(.32+j*.26)+sin(t*1.7+j)*.05;mesh(q,id,'panel',[side*(.76+j*.28),.6+j*.13,-.68-j*.12],[.16,.88-j*.065,.16],[-.26,0,-angle],'armor',.28);}
   }mesh(q,'CORE','orb',[0,-.90,.03],[.71,.69,.52],[],'body');for(let j=0;j<8;j++){const a=j*T/8+t*.12;mesh(q,'CORE','panel',[.64*sin(a),-1.38,.63*cos(a)],[.24,.69,.19],[.15,a,.18],'armor')}
   for(let j=-2;j<=2;j++)mesh(q,halo,'panel',[j*.19,1.97+.13*(2-Math.abs(j)),.02],[.13,.30-.025*Math.abs(j),.14],[-.24,0,-j*.30],'gem');ring(q,halo,[0,1.61,-.73],1.35,PI/2);ring(q,halo,[0,1.61,-.70],1.61,PI/2);for(let j=0;j<7;j++){const a=j*T/7-t*.38;jewel(q,halo,[1.58*cos(a),1.61+1.58*sin(a),-.65],[.10,.23,.10])}
 }else if(type==='orochi'){
   const names=parts.filter(p=>!['TAIL','COIL','ARMOR','CORE'].includes(p.id)).map(p=>p.id),heads=names.length||8;
   mesh(q,'CORE','orb',[0,-.18,-.53],[1.28,.94,1.4],[],'body');for(let i=0;i<8;i++)mesh(q,'CORE','panel',[sin(i*T/8)*1.0,.05,cos(i*T/8)*1.03-.52],[.31,.8,.43],[0,i*T/8,.37],'armor');
   for(let i=0;i<heads;i++){const id=names[i]||'CORE',a=(i-(heads-1)/2)*.51,front=i%2===0?1:-1,reach=1.15+.13*(i%3),x=sin(a)*2.27,z=.42+cos(a)*1.19+front*.22,yy=.78+front*.59,move=.13*sin(t*2.1+i)+(.25*wind*(pose.source===id?1:0));let prev=[sin(a)*.63,.03,-.44];for(let j=1;j<=5;j++){const u=j/5,next=[x*u+sin(a+u*PI)*.4*sin(u*PI),yy*u+.36*sin(u*PI)+move*u,z*u-.44*(1-u)];bone(q,id,prev,next,.27-.06*u,.27-.06*u,'body');mesh(q,id,'panel',next,[.18,.36,.23],[-.5,a,0],'armor');prev=next}
       wolfHead(q,id,[x,yy+move,z+.13],.52,true);ring(q,id,[x,yy+move-.24,z],.41,0,a)}
   tail(q,role('TAIL'),[.24,-.20,-1.32],6,.40,2.65,.75);tail(q,role('COIL','TAIL'),[-.25,-.32,-1.3],6,.36,2.55,-.75)
 }else if(type==='fenrir'){
   const legs=role('LEGS','LEFT'),fang=role('FANG','HEAD'),shade=role('MIRROR','SHADE','CLONE','RIGHT');
   mesh(q,'CORE','orb',[0,.02,-.25],[.91,.86,1.53],[],'body');mesh(q,'CORE','pod',[0,.20,.75],[.91,.76,.79],[],'armor');for(const side of [-1,1])for(let j=0;j<4;j++)mesh(q,'CORE','panel',[side*(.63+j*.08),.35+j*.09,1.15-j*.32],[.18,.62,.26],[-.9,0,-side*.45],'armor',.09);quadruped(q,legs,'CORE',.66);wolfHead(q,fang,[0,.67,1.55],.94);for(const side of [-1,1])for(let j=0;j<3;j++)mesh(q,fang,'panel',[side*(.52+j*.095),.56-j*.16,1.39-j*.23],[.23,.43,.18],[-.9,0,-side*.62],'armor');
   for(let j=0;j<6;j++){const y=.73-.045*j,z=1.12-j*.43;mesh(q,'CORE','panel',[0,y,z],[.29,.61-.05*j,.34],[-.78,0,0],'armor');for(const side of [-1,1])mesh(q,shade,'panel',[side*.68,y-.12,z],[.25,.51,.31],[-.81,0,side*.48],'gem',.25)}
   tail(q,role('TAIL'),[0,.24,-1.5],8,.36,2.7,1.2);ring(q,shade,[0,.36,-.53],1.2,0,.24*sin(t));ring(q,shade,[0,.36,-.53],1.43,0,-.28*sin(t));for(let i=0;i<6;i++)jewel(q,shade,[1.22*cos(i*T/6+t),.4+.5*sin(t*2+i),1.22*sin(i*T/6+t)],[.08,.19,.08]);
 }else {
   const corePhase=cfg.quantumForm??cfg.formIndex??pose.phase??0;
   const l=role('LEFT','FIRE'),rr=role('RIGHT','ICE'),tailId=role('TAIL'),halo=role('HALO'),horn=role('HORN');
   const body=corePhase===3?joint(q,[0,.42,0],.1*sin(t)):q;
   mesh(q,'CORE','orb',[0,.02,-.14],[1.04,.95,1.57],[],'body');chest(q,'CORE',.83);if(corePhase!==3)quadruped(q,role('LEGS','ARMOR'),'CORE',.72);
   let neck=[0,.42,.66];for(let j=1;j<=5;j++){const u=j/5,p=[.1*sin(t*2+u*PI),.42+u*1.05, .66+u*.85];bone(q,'CORE',neck,p,.52-.2*u,.43-.16*u,'armor');neck=p}
   const skull=wolfHead(q,'CORE',neck,.92,true);
   if(corePhase===0)for(const sign of [-1,1]){mesh(skull,horn,'fang',[sign*.42,.48,-.17],[.23,.92,.21],[-.55,0,-sign*.49],'gem',.48);jewel(skull,horn,[sign*.39,.41,.13]);}
   if(corePhase===3){let a=[0,-.35,-1.1];for(let j=1;j<=11;j++){const u=j/11,p=[2.8*sin(u*PI*1.63),-.27-.61*u+sin(t*2+u*4)*.17,-1.1-2.06*(1-cos(u*PI*1.63))];bone(q,'CORE',a,p,.43-.29*u,.38-.26*u,'armor');if(j%2===1)jewel(q,'CORE',p,[.18,.24,.16]);a=p;}}else tail(q,tailId,[0,.2,-1.45],8,.38,3.1,1.1);
   for(const sign of [-1,1]){const id=sign<0?l:rr,wing=joint(q,[sign*.63,.62,-.50],-.22,sign*.24,sign*(.29+.19*sin(t*3.6)+.29*flight+.13*wind));
     if(corePhase===0){for(let j=0;j<3;j++)mesh(wing,'CORE','panel',[sign*(.2+j*.28),.12+j*.07,-.23-j*.28],[.29,.63,.23],[-.65,0,-sign*.45],'armor');continue;}
     if(corePhase===2){const n=joint(q,[sign*.9,.82,.5],-.15,sign*.43);bone(n,id,[0,0,0],[sign*.53,.83,.8],.35,.32,'armor');wolfHead(n,id,[sign*.53,.83,.8],.69,true);}
     if(corePhase===3){for(let j=0;j<4;j++){const a=sign*(.3+j*.42)+t*.12;mesh(q,'CORE','panel',[sin(a)*2.1,cos(a)*2.1+.6,-.65],[.25,1.05,.24],[-.3,0,-a],'armor',.37);mesh(q,'CORE','panel',[sin(a)*2.85,cos(a)*2.85+.6,-.55],[.13,.57,.14],[.2,0,-a],'gem',.42);}continue;}
     const shoulder=[0,0,0],el=[sign*1.4,.91,-.2],wrist=[sign*2.64,1.22,-.45];bone(wing,id,shoulder,el,.29,.32,'armor');bone(wing,id,el,wrist,.21,.25,'body');
     for(let j=0;j<5;j++){const f=j/4,p=[sign*(.58+1.95*f),.67+.55*f,-.15-.15*f],z=[sign*(1.78+1.43*f),.01-.42*f,-1.56-1.1*f];bone(wing,id,p,z,.30-.07*f,.13,'armor','panel');bone(wing,id,p,add(z,mul(sub(z,p),.15)),.075,.07,'gem','fang')}
     jewel(wing,id,wrist,[.24,.30,.25]);
   }
   if(corePhase===3){ring(q,halo,[0,.18,-.3],2.25,.48,.2*sin(t));ring(q,halo,[0,.18,-.3],2.75,PI/2,.5*sin(t*.8));}ring(q,halo,[0,1.63,-.5],1.25,PI/2,.18*sin(t));ring(q,halo,[0,1.63,-.5],1.53,PI/2,-.18*sin(t));for(let j=0;j<7;j++){const a=j*T/7+t*.38;jewel(q,halo,[1.52*cos(a),1.63+1.52*sin(a),-.46],[.105,.23,.11]);}
   if(corePhase===3)for(let j=0;j<2;j++){const id=role('ORB'+(j+1)),a=t*.98+j*PI;let p=[2.08*sin(a),.64+.51*sin(a*2),1.94*cos(a)];jewel(q,id,p,[.36,.48,.34]);ring(q,id,p,.56,PI/2,.4*sin(a))}
 }
 out.rings=rings;return out;
}
// Echoes are visual-only telegraphs, not part of build() or hit-testing.
// zones are the exact event.zones (p points), whose attack volume is authoritative.
function echoes(zones,yaw,t,energy=1){
 const out=[];const tint=[.68,.43,1],s=.72,alpha=.14+.24*Math.max(0,Math.min(1,energy));
 for(const zone of zones.slice(0,2)){const p=zone.p||zone;if(!Array.isArray(p))continue;
 let f=joint(U,[p[0],(p[1]||0)+1.36,p[2]],0,yaw||0);f={...f,x:mul(f.x,s),y:mul(f.y,s),z:mul(f.z,s)};
 function e(shape,offset,sc,rot=[]){const tr=joint(f,offset,...rot),m=shapes[shape];out.push({id:'ECHO',center:tr.p,...posed(m,tr,sc),f:m.f,base:tint,tint,material:2,light:.38,smooth:true,translucent:true,alpha});}
 e('orb',[0,.05,-.35],[.76,.69,1.32]);e('pod',[0,.22,.57],[.78,.64,.69]);e('orb',[0,.65,1.35],[.49,.48,.58]);e('pod',[0,.43,1.82],[.36,.22,.56],[PI/2,0,0]);
 for(const side of [-1,1]){e('fang',[side*.31,1.06,1.27],[.19,.48,.22],[-.24,0,-side*.25]);for(const front of [-1,1])e('pod',[side*.49,-.60,front*.78],[.24,.61,.27],[.12*sin(t*7+side+front),0,side*.14]);}
 e('pod',[0,.08,-1.60],[.23,.77,.25],[-1.22,0,.17*sin(t*5)]);
 }return out;
}
return {build,echoes};
})();
