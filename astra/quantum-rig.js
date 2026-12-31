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
// Pose skin built from convex, tapered sections. Each visible section participates in the same hit tests.
for(const [name,p] of Object.entries(palettes)){p.body=[.061,.151,.341];p.armor=[.29,.58,.92];p.glow=[.47,.97,1];if(name==="astraGenesis")p.gem=[.54,.88,1]}
const facets=lathe([[-1,.05],[-.4,1],[.32,.66],[1,.012]],5)
shapes.edge=facets
shapes.stem=lathe([[-1,1],[1,.72]],7)
shapes.needle=lathe([[-1,.7],[-.58,1],[1,.012]],5)
shapes.ray=lathe([[-1,.65],[0,1],[1,.7]],6)
function build(cfg,parts,pos,yaw,t,pose={}){
 const type=cfg.beast,P=palettes[type]||palettes.astraGenesis,out=[],rings=[],sockets=Object.create(null),s=cfg.scale||1,role=(...ids)=>ids.find(v=>parts.some(p=>p.id===v))||'CORE'
 const alive=id=>id==='CORE'||parts.some(p=>p.id===id&&p.hp>0)
 const {wind=0,roar=0,whip=0,look=0,hit=0,fold=0,flight=0}=pose
 const colossal=cfg.colossal===true,heavy=colossal?1:0;
 const C='CORE',G='glow',A='armor',B='body',J='gem',sides=[-1,1]
 const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
 // Hold the loaded pose, snap through, then dissipate momentum after the damage frame.
 const age=t-(pose.impactTime??-100),settle=1-ease((age-.035)/.39)
 const recoil=sin(PI*ease(age/.46)),carry=sin(PI*ease(age/.28))
 const pull=Math.max(ease(wind/.56),settle),strike=Math.max(ease((wind-.76)/.24),settle)
 const breath=sin(t*(colossal?(type==='anubis'?.59:type==='fenrir'?1.04:.84):1.45)),w=pull-strike,stepX=pose.stepX||0,stepZ=pose.stepZ||0
 const pace=pose.pace||0,weight=Math.hypot(stepX,stepZ),shift=.1*weight*sin(pace)
 const sweep=['sweep','backhand'].includes(pose.attack)||age<.45&&['sweep','backhand'].includes(pose.lastKind)
 const r=joint(U,pos,0,yaw),q={...r,x:mul(r.x,s),y:mul(r.y,s),z:mul(r.z,s)}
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
 const line=(b,id,a,z,d,k=A,h=d,shape='ray')=>bone(b,id,a,z,d,h,k,shape)
 const fin=(b,id,a,z,d,k=A,h=d*.53)=>line(b,id,a,z,d,k,h,'edge')
 const spike=(b,id,a,z,d,k=J)=>line(b,id,a,z,d,k,d*.72,'needle')
 const gem=(b,id,p,d=.14,k=G)=>mesh(b,id,'panel',p,[d,d*1.6,d*.78],[],k,.95)
 const oval=(b,id,p,d,k=B,rot=[])=>mesh(b,id,'orb',p,d,rot,k)
 function chain(b,id,pts,k=B){
  for(let i=1;i<pts.length;i++){
   let a=pts[i-1],z=pts[i],v=sub(z.slice(0,3),a.slice(0,3))
   line(b,id,add(a.slice(0,3),mul(v,-.14)),add(z.slice(0,3),mul(v,.14)),a[3],k,z[3]||a[3],'ray')
  }
 }
 const ribs=(b,id,h,z,d)=>{for(let e of sides)for(let i=0;i<4;i++){
  fin(b,id,[e*.05,h-i*.18,z],[e*(d-i*.065),h+.34-i*.19,z-.37],.145,i===0?J:A,.086)
 }}
 // Slit eyes under a swept brow, separate hinged lower jaw.
 function skull(b,id,p,size,open,kind,active=0){
  const h=joint(b,p,.07+active*.15,look*.69)
  for(let k of ['x','y','z'])h[k]=mul(h[k],size)
  if(colossal&&alive(id))sockets[id]=at(h,[0,-.086,1.10])
  line(h,id,[0,.12,-.37],[0,.005,.52],.405,B,.36,'pod')
  line(h,id,[0,.12,.19],[0,-.105,1.14],.273,A,.185,'stem')
  fin(h,id,[0,.39,-.32],[0,-.035,1.21],.215,J,.115)
  let jaw=joint(h,[0,-.13,.12],open)
  line(jaw,id,[0,.02,0],[0,-.12,.9],.186,B,.092,'stem')
  for(let e of sides){
   line(h,id,[e*.31,.13,.27],[e*.155,.053,.74],.044,G,.04)
   fin(h,id,[e*.19,.14,.55],[e*.53,.43,-.57],.117,A)
   spike(h,id,[e*.173,-.105,.86],[e*.147,-.4,.82],.054)
   for(let j=0;j<2;j++)fin(h,id,[e*.21,.06-j*.17,.42],[e*.5,.22-j*.21,-.68],.13,j?B:A)
   if(kind==='jackal'||kind==='wolf'){
    let L=kind==='jackal'?1.26:.72
    fin(h,id,[e*.27,.18,0],[e*.52,L,kind==='jackal'?-.27:-.54],.186,A,.115)
    spike(h,id,[e*.318,.32,.076],[e*.49,L*.87,kind==='jackal'?-.16:-.36],.082,J)
   }else{
    spike(h,id,[e*.25,.28,0],[e*.54,.77,-1.04],.129,A)
    spike(h,id,[e*.43,.62,-.69],[e*.65,1.14,-1.59],.081,J)
   }
  }
  return h
 }
 function plume(b,id,p,n,span,d,fan){
  let a=p
  for(let i=1;i<=n;i++){
   let u=i/n,z=[p[0]+(fan+sin(1.44*t-3*u)*.82+(sweep?(-1.65*w+2.3*strike+sin(age*10-u*3)*carry):.43*w-.74*strike)+.32*look)*u,p[1]-.64*sin(u*PI)+u*.66+.17*sin(t*2-u*4)*u,p[2]-span*u],k=d*(1-.79*u)
   line(b,id,add(a,mul(sub(a,z),.13)),add(z,mul(sub(z,a),.13)),k,B,k,'stem')
   fin(b,id,a,add(z,[.03,k*1.83,-.23]),k*.81,i%3?A:J)
   a=z
  }
  if(colossal&&alive(id))sockets[id]=at(b,a);
  for(let e of sides)spike(b,id,a,add(a,[.18*e,.33+e*.15,-.73]),.13,A)
 }
 const lift=(colossal?.014:.065)*breath-.19*w-.13*strike-.18*recoil+.07*weight*sin(2*pace)
 const chest=joint(q,[shift,lift-.24*heavy*w,.19*strike+heavy*(.53*strike-.38*w)],(.09+.17*heavy)*strike-(.08+.14*heavy)*w,sweep?(.34+.31*heavy)*w-(.47+.61*heavy)*strike:.10*heavy*w,hit*(.08+.1*heavy)-shift)
 function paws(b,id,dragon){
  const phase=pace,move=weight,tuck=Math.max(flight,pose.airborne||0)
  for(let e of sides)for(let front of sides){
   let tag=front>0?id:C,l=e* (dragon?.71:.51),z=front*(dragon?1.1:1.18)
   let a=[l,.18+lift,z],cycle=phase+(front*e>0?PI:0)
   let swing=-.49*cos(cycle),raise=.39*move*Math.max(0,sin(cycle))**2
   let foot=[l*(1.35+.14*w)+stepX*swing,-1.86+raise+.61*tuck,z+front*(.34+.19*w)+stepZ*swing+e*.18-.32*tuck+.28*strike*front]
   const planted=pose.planted?.[[e,front].join(':')];if(colossal&&planted){foot=[planted[0],planted[1]+.61*tuck,planted[2]-.32*tuck];}
   let knee=[l*1.29,-.79+.62*lift+.57*raise+.42*tuck,z-front*(.43+.22*w)+stepZ*swing*.52]
   if(colossal&&planted){knee[0]+=.46*(foot[0]-l*1.35);knee[2]+=.44*(foot[2]-z-front*.34);}
   let heel=[foot[0],foot[1]+.35,foot[2]-.24]
   line(b,tag,a,knee,.32,B,.39,'pod')
   fin(b,tag,knee,add(a,[l*.42,.42,-.43]),.34,A,.25)
   line(b,tag,knee,heel,.16,A,.17,'stem')
   fin(b,tag,heel,add(knee,[0,.25,-.28]),.17,J,.105)
   line(b,tag,heel,foot,.13,B)
   line(b,tag,add(foot,[0,.04,-.14]),add(foot,[0,-.04,.36]),.204,A,.132)
   for(let j=-1;j<=1;j++)spike(b,tag,add(foot,[j*.104,.015,.17]),add(foot,[j*.169,-.165,.55-.09*Math.abs(j)]),.073)
  }
 }
 if(type==='anubis'||type==='shiva'){
  const ice=type==='shiva',b=joint(q,[0,(colossal?(ice?.067:.008):(ice?.17:.05))*breath-.14*w-.09*recoil,.21*strike],strike*(.18+heavy*.21)-(.08+.23*heavy)*w,-(.38+heavy*.33)*w+(.28+heavy*.39)*strike,hit*.08)
  oval(b,C,[0,.3,0],[ice?.49:.62,.72,.41])
  line(b,C,[0,-.62,0],[0,.66,0],.345,A,.29,'pod')
  ribs(b,C,.67,.48,ice?.71:.94);gem(b,C,[0,.48,.54],.126)
  line(b,C,[0,.72,0],[0,1.39,.09],.197,B)
  if(!ice){
   let h=skull(b,'MASK',[0,1.52,.18],.85,.03+.29*strike,'jackal')
   for(let e of sides){
    for(let i=0;i<4;i++)fin(h,'MASK',[e*.33,.26,-.21],[e*(.56+i*.13),-.96+i*.17,-.04-i*.23],.133,i%2?A:J)
    const c=pace+(e<0?PI:0),raise=.34*weight*Math.max(0,sin(c))**2
    let knee=[e*.48,-1.12+raise*.63,.16+.24*w],foot=[e*.55-.44*cos(c)*stepX,-1.89+raise,e*.25-.44*cos(c)*stepZ]
    if(colossal&&pose.planted?.[[e,0].join(':')]){foot=pose.planted[[e,0].join(':')];knee=[e*.47+(foot[0]-e*.55)*.45,-1.1+Math.max(0,foot[1]+1.89)*.66,.16+foot[2]*.44+.19*w];}
    line(q,C,[e*.25,-.26,0],knee,.218,B,.26)
    line(q,C,knee,foot,.154,A,.16,'stem')
    fin(q,C,knee,add(foot,[0,-.1,.12]),.169,J)
    line(q,C,add(foot,[0,0,-.14]),add(foot,[0,-.04,.44]),.16,B,.13)
    for(let i=0;i<3;i++)fin(b,C,[e*.27,-.28,.05],[e*(.51+i*.23),-1.55+.15*i,.35-i*.52-.19*sin(t+i)],.232,i===0?A:B)
   }
   ring(b,'MASK',[0,1.6,-.52],.87,PI/2)
   plume(q,'TAIL',[0,-.41,-.25],8,2.67,.16,.88)
  }else{
   let h=joint(b,[0,1.36,.08],.07-.23*w,look*.67)
   mesh(h,C,'panel',[0,0,0],[.31,.52,.31],[PI,0,0],A)
   for(let e of sides){
    fin(h,C,[0,.02,.26],[e*.27,.13,.19],.036,G)
    for(let i=0;i<3;i++)fin(h,'HALO',[e*.14,.18,0],[e*(.13+i*.28),1.18-i*.24,-.21],.117,i%2?J:A)
    for(let i=0;i<3;i++)fin(h,C,[e*.24,.21,-.1],[e*(.74+i*.26),-.94+.31*i,-.98-.22*i],.115,A)
   }
   for(let i=0;i<12;i++){
    let a=i*T/12+.18*t,u=.7+.22*sin(t+i)
    fin(b,C,[.23*sin(a),-.25,.23*cos(a)],[u*sin(a),-1.98+.38*(i%2),u*cos(a)],.224,i%3?A:J)
    let angle=i*T/12-t*.32
    fin(b,'HALO',[1.56*cos(angle),1.05+1.56*sin(angle),-.8],[2*cos(angle),1.05+2*sin(angle),-.8],.103,J)
   }
   for(let i of [1.47,1.73])ring(b,'HALO',[0,1.05,-.8],i,PI/2)
  }
  for(let e of sides)for(let i=0;i<(ice?2:1);i++){
   const id=ice?(e<0?'LEFT':'RIGHT'):e<0?'ANKH':C
   let a=[e*.65,.77-i*.26,-.24*i],el=[e*(ice?1.22:1),ice?.31-i*.59:.04,-.3*i]
   let hand=ice?[e*(1.68+i*.34-.45*w),1.07-i*1.58+.25*sin(t*1.7+i*1.9+e)+.46*w,.38+.64*strike]:[e*(1.32-.25*strike),e<0?.24+.49*w:-.4+.68*pull,.52+.59*strike]
   if(ice){
    const cast=Math.max(ease((wind-.63-i*.13)/.23),settle)
    hand[0]+=e*(.38*cast-.29*w);hand[1]+=(i?1:-1)*(.63*cast-.36*w);hand[2]+=.63*cast
    el[2]+=.65*cast-.26*w;if(colossal){let delay=e<0?0:.08;let fan=ease((wind-.36-i*.14-delay)/.34);hand[0]+=e*(.6*fan-.82*strike);hand[1]+=(i?-1:1)*(.67*fan-.77*strike);hand[2]+=.81*strike;}
   }else if(e<0){el[2]+=.57*strike;hand[1]+=(.43+.78*heavy)*w-(.29+.84*heavy)*strike;hand[2]+=.92*heavy*strike}
   line(b,id,a,el,.136,B);fin(b,id,el,add(a,[e*.55,.38,-.22]),.23,A)
   line(b,id,el,hand,.14,A);fin(b,id,hand,add(el,[e*.25,.09,-.34]),.166,J)
   for(let j=-1;j<=1;j++)spike(b,id,add(hand,[.06*j,0,0]),add(hand,[.12*j,ice&&!i?.26:-.23,.14]),.045,A)
   if(ice){if(colossal&&alive(id)&&i===0)sockets[id]=at(b,add(hand,[0,0,.23]));gem(b,id,add(hand,[0,0,.23]),.15);ring(b,id,hand,.33,PI/2)}
   else if(e<0){
    const staff=joint(b,hand,.05-(.41+.59*heavy)*w+(.58+.66*heavy)*strike,0,.11)
    line(staff,id,[0,-2.05,0],[0,1.64,0],.059,J,.061,'stem')
    line(staff,id,[-.42,1.39,0],[.42,1.39,0],.067,A)
    ring(staff,id,[0,1.85,0],.41,PI/2);gem(staff,id,[0,1.85,0],.17)
    if(colossal&&alive(id))sockets[id]=at(staff,[0,1.85,0]);
    for(let d of sides)fin(staff,id,[d*.34,1.35,0],[d*.1,.89,0],.083)
   }
  }
 }else if(type==='orochi'){
  oval(chest,C,[0,-.22,-.41],[1.17,.8,1.26])
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
   const arc=a=>[1.81*cos(a),-1.57+j*.58+.19*sin(2*a+t),1.62*sin(a)-.34]
   line(q,C,arc(i*T/12-.058),arc((i+1)*T/12+.058),.42,j?A:B,.4,'stem')
  }
  for(let i=0;i<8;i++){
   const id='HEAD'+(i+1),a=(i-3.5)*.51,e=Math.sign(a),focus=(age<.35?pose.lastSource:pose.source)===id
   if(!alive(id))continue
   let last=[.64*sin(a),-.39,-.65],bend=.19*sin(1.6*t+i*2.1),height=1.26+.79*(i%2)-.19*Math.abs(a)
   for(let j=1;j<=7;j++){
    const u=j/7,m=u*u*(3-2*u),next=[sin(a)*2.65*m+e*(.55+.36*sin(t+i))*sin(u*PI)+bend*u+.16*sin(t*2.2-u*4+i)*u,height*u-.35+.45*sin(u*PI)+.19*sin(t*1.9+i)*u+(focus?.43*w-.46*strike:0)*u,.97*cos(a)*u-.45*cos(PI*u)+.75*cos(i*PI)*u-.54*sin(u*PI)+(focus?(1.86+1.23*heavy)*strike-(.78+.74*heavy)*w:0)*m]
    let v=sub(next,last),d=.317-.16*u
    line(q,id,sub(last,mul(v,.18)),add(next,mul(v,.18)),d,B,d,'stem')
    if(j%2)spike(q,id,last,add(next,[e*.19,.42,-.43]),d*.55,A)
    last=next
   }
   skull(q,id,last,.59,focus?.14+.58*pull:.105+.062*sin(t+i),'wyrm',focus?pull:0)
  }
 }else if(type==='fenrir'){
  const b=joint(q,[shift,lift-(.26+.36*heavy)*w,(.44+.62*heavy)*strike-(.29+.56*heavy)*w],.18*w-.11*strike,.18*look,.06*hit-shift)
  oval(b,C,[0,0,-.16],[.61,.59,1.63])
  oval(b,C,[0,.13,.88],[.72,.8,.82])
  paws(q,C,false)
  line(b,C,[0,.14,.77],[0,.56,1.69],.51,B,.48)
  skull(b,'FANG',[0,.49+.17*sin(t)-.34*w,1.67+.5*strike-.18*w],1.06,.1+.55*w+.28*strike,'wolf')
  for(let e of sides){
   for(let j=0;j<9;j++){
    let a=[e*(.28+.14*sin(j)),.47-.081*j,1.67-.16*j]
    fin(b,j<3?'FANG':C,a,add(a,[e*.57,.96-.2*j,-1.24]),.238,j%3?A:J)
   }
   for(let j=0;j<5;j++)fin(b,'MIRROR',[e*.51,.16,1-j*.48],[e*(.94+.16*w),.68+.19*sin(t*2+j)+.44*w,-.12-j*.48],.152,j===2?G:J)
   gem(b,'MIRROR',[e*.83,.44,.72],.16)
  }
  plume(b,'TAIL',[0,.14,-1.21],10,2.86,.34,.51)
  ring(b,'MIRROR',[0,.12,-.35],1.31,.31,.45*sin(t))
 }else{
  const phase=cfg.quantumForm??cfg.formIndex??pose.phase??0
  const b=chest,horn=role('HORN'),sway=.11*sin(t*.82)+.24*look
  oval(b,C,[0,.04,-.28],[.68,.62,1.69])
  oval(b,C,[0,.23,.86],[.75,.86,.82])
  ribs(b,C,.58,1.62,.87);gem(b,C,[0,.27,1.79],.193)
  if(colossal&&(w>.01||strike>.01)){for(let i=0;i<5;i++){let p=i/4,u=Math.max(0,1-Math.abs(wind-(.22+p*.58))*4);if(u>.01)gem(b,C,[0,.37+1.53*p,1.45+.54*p],.075+.105*u,G);}}
  paws(q,role('LEGS'),true)
  const crown=[sway,1.99+.34*w-.34*strike+.081*sin(t*1.47-.54),1.96-(.51+.68*heavy)*w+(.58+.81*heavy)*strike]
  const neck=[[0,.36,.94,.61],[0,.86,1.39,.46],[sway*.4,1.47+.21*w,1.16-.27*w+.42*strike,.38],[sway*.7,1.88+.32*w,1.35-.4*w+.53*strike,.31],[...crown,.29]]
  chain(b,C,neck)
  for(let i=1;i<5;i++)for(let e of sides){
    const a=neck[i].slice(0,3)
    fin(b,C,add(a,[.13*e,-.3,.2]),add(a,[e*.43,.48,-.74]),.19,i===4?J:A)
  }
  let h=skull(b,C,crown,.91,.11+.46*pull+.28*roar,'wyrm',strike)
  for(let e of sides){
    spike(h,horn,[e*.23,.22,.12],[e*.62,1.27,-1.65],.177,A)
    if(!phase)gem(h,horn,[e*.48,.85,-.84],.139)
  }
  for(let i=0;i<7;i++)fin(b,C,[0,.58,1.03-i*.39],[0,1.41-i*.079,.21-i*.39],.179,A)
  plume(b,role('TAIL'),[0,.12,-1.32],13,3.42,.36,1.62)
  for(let e of sides){
   const id=phase===1?(e<0?'LEFT':'RIGHT'):C
   let W=joint(b,[e*.44,.53,-.52],0,0,e*(.09*sin(1.47*t)+(.32+.49*heavy)*w-(.37+.47*heavy)*strike+.16*recoil+.47*flight*sin(2.48*t)))
   let wrist=[e*1.98,2.19+.24*w,.37+.42*strike],el=[e*1.23,.99,-.7],tip=[e*4.76,2.72+.38*sin(t*1.47-.62)-.62*carry,-.98-.86*w]
   line(W,id,[0,0,0],el,.18,A);line(W,id,el,wrist,.126,A)
   spike(W,id,wrist,[e*2.12,2.65,.63],.099)
   let ends=[tip,[e*4.29,1.4,-1.79],[e*3.6,.39,-2.37],[e*2.58,-.18,-2.28],[e*1.17,-.32,-1.82],el]
   // Thin convex triangular panels share ribs and participate in collision.
   function membrane(a,d,c){
    if(!alive(id))return
    const n=norm(cross(sub(d,a),sub(c,a))),k=mul(n,.018),color=[.081,.245,.49]
    let v=[],normals=[]
    for(const side of sides)for(const pt of [a,d,c]){
     v.push(mixFold(at(W,add(pt,mul(k,side)))))
     normals.push(norm(sub(at(W,mul(n,side)),W.p)))
    }
    function mixFold(x){return add(mul(x,1-fold*.9),mul(pos,fold*.9))}
    out.push({id,v,normals,f:[[0,1,2],[3,5,4],[0,3,4,1],[1,4,5,2],[2,5,3,0]],center:mul(v.reduce(add),1/6),smooth:true,base:color,tint:color,material:1,light:.31,shape:'sail'})
   }
   for(let i=0;i<5;i++){
    let z=ends[i],next=ends[i+1],mid=add(mul(add(z,next),.41),mul(wrist,.18))
    membrane(wrist,z,mid);membrane(wrist,mid,next)
    spike(W,id,wrist,z,i?.071:.122,i?J:A)
   }
   membrane([0,0,0],el,ends[4]);fin(W,id,wrist,add(tip,[e*.29,.06,0]),.091,G)
   if(phase===2){
    let tag=e<0?'FIRE':'ICE',p=[e*1.43,1.11+.18*sin(t+e),1.43+strike*.44]
    line(b,tag,[.39*e,.41,.56],p,.26,A)
    skull(b,tag,p,.68,.19+.39*pull,'wyrm')
   }
   if(phase===3){
    let tag=e<0?'ORB1':'ORB2',a=t*.72+(e<0?PI:0)
    let p=[2.35*cos(a),.47+1.94*sin(a),.63]
    gem(b,tag,p,.32);ring(b,tag,p,.48,PI/2)
   }
  }
  if(phase===3){
   for(let i=0;i<12;i++){
    let a=i*T/12+t*.24
    fin(b,'HALO',[2.16*sin(a),.46+2.16*cos(a),-.96],[2.98*sin(a),.46+2.98*cos(a),-.96],.24,J)
   }
   ring(b,'HALO',[0,.46,-.96],2.48,PI/2)
  }
 }
 out.rings=rings;out.sockets=sockets;return out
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
