// Local +Z is the nose. Joint bases carry the complete parent rotation.
// Static convex templates share faces across all poses and encounters.
const BeastRig=(()=>{
  const {sin,cos,PI}=Math, tau=2*PI;
  const cube={v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
    f:[[0,1,2,3],[4,7,6,5],[0,3,7,4],[1,5,6,2],[3,2,6,7],[0,4,5,1]]};
  function solid(n,top,bottom,tip=0){
    const v=[],f=[];
    for(let i=0;i<n;i++){
      const a=tau*i/n;
      v.push([cos(a),bottom,sin(a)]);
      if(top) v.push([cos(a)*top,1,sin(a)*top]);
    }
    if(top){
      for(let i=0;i<n;i++){const j=i*2,k=(j+2)%(2*n);f.push([j,j+1,k+1,k]);}
      f.push(Array.from({length:n},(_,i)=>2*i),Array.from({length:n},(_,i)=>2*i+1));
    }else{
      v.push([0,1,tip],[0,-1,0]);
      for(let i=0;i<n;i++){const j=(i+1)%n;f.push([i,j,n],[j,i,n+1]);}
    }
    return {v,f};
  }
  const shapes={box:cube,gem:solid(5,0,0),plate:solid(4,.73,-1),blade:solid(4,0,-.75,-.42),
    prism:solid(3,1,-1),spike:solid(3,0,-.94),diamond:solid(4,0,0)};
  const unit={p:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
  function point(q,x,y,z){
    const a=q.p,b=q.x,c=q.y,d=q.z;
    return [a[0]+b[0]*x+c[0]*y+d[0]*z,a[1]+b[1]*x+c[1]*y+d[1]*z,a[2]+b[2]*x+c[2]*y+d[2]*z];
  }
  function turn(a,b,t){
    const c=cos(t),s=sin(t);
    return [a[0]*c+b[0]*s,a[1]*c+b[1]*s,a[2]*c+b[2]*s];
  }
  function joint(q,offset,rx=0,ry=0,rz=0){
    const p=point(q,...offset);
    let {x,y,z}=q;
    if(ry)[x,z]=[turn(x,z,-ry),turn(z,x,ry)];
    if(rx)[y,z]=[turn(y,z,rx),turn(z,y,-rx)];
    if(rz)[x,y]=[turn(x,y,rz),turn(y,x,-rz)];
    return {p,x,y,z};
  }
  const ids=['FIRE','ICE','VOID','LUX','ABYSS'];
  const paints={FIRE:[1,.24,.1],ICE:[.23,.8,1],VOID:[.65,.3,1],LUX:[1,.9,.32],ABYSS:[.17,.96,.63]};
  function build(cfg,parts,pos,yaw,t,pose){
    const type=cfg.beast,out=[],rings=[],alive=id=>parts.some(p=>p.id===id&&p.hp>0);
    const role=id=>parts.some(p=>p.id===id)?id:'CORE';
    const {flight,drive,wind,fold,stride,roar,hit,split}=pose;
    const s=cfg.scale,root=joint(unit,pos,0,yaw);
    const frame={...root,x:root.x.map(x=>x*s),y:root.y.map(x=>x*s),z:root.z.map(x=>x*s)};
    const body=joint(frame,[0,0,0],-.16*roar+.11*wind,.04*hit,.11*hit);
    function node(q,id,shape,offset,scale,rx=0,ry=0,rz=0,material=0,light=0){
      const b=joint(q,offset,rx,ry,rz);
      if(id!=='CORE'&&!alive(id))return b;
      const m=shapes[shape],k=fold*.92;
      let tr=b;
      if(k){
        const start=pose.fragments?.[out.length%pose.fragments.length];
        const p=b.p.map((x,j)=>x+(pos[j]-x)*k+(start?start[j]*k*k:0));
        tr=joint({...b,p},[0,0,0],k*PI,2*k*PI);
      }
      const v=m.v.map(a=>point(tr,a[0]*scale[0],a[1]*scale[1],a[2]*scale[2]));
      out.push({id,center:tr.p,v,f:m.f,material,light,tint:paints[id],shape});
      return b;
    }
    function halo(q,id,r,rx=0,rz=0){
      if(id!=='CORE'&&!alive(id))return;
      const b=joint(q,[0,0,0],rx,0,rz);
      rings.push({p:b.p,axis:b.y,r:r*s*(1-fold*.72),id});
      for(let j=0;j<6;j++){
        const a=t*1.45+j*tau/6;
        node(b,id,'diamond',[sin(a)*r,0,cos(a)*r],[.23,.27,.35],0,a+PI/2,0,2,.42);
      }
    }
    const bird=['hawk','owl','phoenix','raven'].includes(type);
    const snake=['serpent','leviathan'].includes(type);
    const dragon=['drake','wyvern','emperor','twin','primordial','hydra'].includes(type);
    const biped=['angel','titan','seraph'].includes(type);
    const mane=['lion','sovereign'].includes(type),gear=role('ARMOR');
    node(frame,'CORE','box',[0,0,0],[.84,.84,.84],0,0,0,3,.75);
    if(type!=='genesis'){
      node(body,gear,'gem',[0,.06,-.86],[.97,1.03,1.38],.1,0,0,1);
      node(body,gear,'plate',[0,.19,.62],[1.16,.76,.82],-.21,0,0,1);
      for(const sign of [-1,1]){
        node(body,gear,'plate',[sign*.8,.1,.12],[.28,.77,1.14],.23,0,sign*.22,1,.12);
        node(body,gear,'blade',[sign*.88,.42,-.25],[.18,.58,.58],-.9,0,-sign*.32,2,.2);
      }
    }
    function head(id,x,y,z,i){
      if(id!=='CORE'&&!alive(id))return;
      const scale=type==='chimera'&&i>0?.69:cfg.heads>3?.72:cfg.heads>1?.83:1,ear=type==='wolf'||type==='cerberus',owl=type==='owl';
      const snap=pose.source===id?wind:.17*wind;
      let neck=joint(body,[0,.28,.64]);
      const count=dragon||snake?4:2;
      // Curved chains with a fixed endpoint per face, each on a different beat.
      for(let j=1;j<=count;j++){
        const u=j/count,h=sin(u*PI),sway=.18*sin(2.6*t+i+u);
        neck=joint(body,[x*u+h*(x*.38+sway),.26+y*u+h*.24+u*sway,.64+(z-.64)*u-.2*snap],-.23*h,x*.15);
        node(neck,id,'gem',[0,0,0],[.45*scale,.53*scale,.57*scale],0,0,0,j%2,.1);
        if(dragon)node(neck,id,'blade',[0,.51,-.21],[.15,.36,.2],-.68,0,0,2);
      }
      const skull=joint(neck,[0,0,.22],.12*sin(t*2+i)-roar*.32-.18*snap,
        .24*sin(t*1.8+i*2)-x*.14+pose.look,.06*sin(t+i));
      const face={...skull,x:skull.x.map(a=>a*scale),y:skull.y.map(a=>a*scale),z:skull.z.map(a=>a*scale)};
      node(face,id,'gem',[0,.08,0],[owl?.96:.74,owl?.82:.68,.87],0,0,0,1);
      node(face,id,'plate',[0,.23,.27],[.74,.3,.68],.12,0,0,1,.18);
      node(face,id,'diamond',[0,.39,.69],[.13,.21,.085],.27,0,0,2,.83);
      if(type==='raven')for(let j=-1;j<=1;j++)node(face,id,'spike',[j*.24,.57,-.34],[.18,.59,.18],-1.03,0,-.28*j,2,.3);
      if(type==='hawk')node(face,id,'blade',[0,.52,-.27],[.18,.87,.36],-1.08,0,0,2,.42);
      for(const sign of [-1,1]){
        node(face,owl?'EYE':id,'diamond',[sign*(owl?.39:.42),.125,owl?.7:.62],[owl?.31:.28,owl?.29:.079,.17],0,sign*.42,sign*.24,4,1);
        if(owl){
          const disc=joint(face,[sign*.41,.1,.76]);
          if(alive('EYE'))rings.push({id:'EYE',p:disc.p,axis:disc.z,r:.38*s});
        }
        if(ear||mane||type==='unicorn'||dragon||type==='chimera')
          node(face,id,'spike',[sign*.41,.63,-.15],[.21,ear?.52:.38,.22],dragon?-.85:-.42,0,-sign*.33,2,.16);
        if(type==='bull'||type==='emperor'||type==='sovereign')
          node(face,role('HORN'),'blade',[sign*.91,.55,.13],[.25,.93,.28],.44,0,-sign*.91,2,.72);
        if(ear||dragon||mane)node(face,id,'spike',[sign*.29,-.31,.98],[.09,.22,.12],PI,0,0,2,.62);
      }
      if(bird)node(face,id,'spike',[0,-.08,.84],[.24,type==='raven'?.67:.44,.26],1.92,0,0,2,.56);
      else{
        node(face,id,'plate',[0,-.065,.74],[.49,.22,.64],.12,0,0,1);
        node(face,id,'box',[0,-.11,1.18],[.29,.13,.23],.13,0,0,0,.12);
        node(face,id,'prism',[0,-.34-.16*roar,.68],[.39,.54,.14],1.66+.52*roar,0,0,0,.18);
      }
      if(type==='unicorn'||type==='chimera'&&i===0)
        node(face,'HORN','spike',[0,1,.48],[.21,.99,.22],.63,t,0,2,.96);
      if(mane)for(let j=0;j<14;j++){
        const a=j*tau/14;
        node(face,'MANE','blade',[sin(a)*.86,cos(a)*.86,-.24],[.32,.65+.13*sin(j*8+t)+.28*roar,.32],-.48,0,-a,2,.36);
      }
    }
    if(type==='chimera'){
      head('CORE',-1.24,.52,1.25,1);
      head('CORE',1.24,.52,1.25,2);
    }
    if(type==='owl'){
      // Twin facial discs turn with the head. Both belong to the optical unit.
      for(const sign of [-1,1])node(body,'CORE','blade',[sign*.66,1.65,.9],[.28,.54,.28],-.28,0,-sign*.53,1,.32);
    }
    if(type==='emperor'||type==='primordial'||type==='drake'){
      for(let j=0;j<5;j++)node(body,gear,'blade',[0,1.03,.69-j*.52],[.26,.64-j*.055,.33],-.65,0,0,2,.54);
    }
    if(type==='wolf'||type==='unicorn'){
      for(let j=0;j<4;j++)node(body,'CORE','blade',[0,.86-j*.12,.88-j*.49],[.18,.64,.29],-.94,0,0,2,.34);
    }
    if(!biped&&type!=='genesis'){
      for(let i=0;i<cfg.heads;i++){
        const n=i-(cfg.heads-1)*.5;
        const id=cfg.heads>1?ids[i]:role(parts.some(p=>p.id==='FANG')?'FANG':'HEAD');
        const y=cfg.heads>1?2.08-.66*Math.abs(n):type==='unicorn'?1.28:type==='bull'?.18:dragon?.86:bird?.91:.58;
        head(id,n*(cfg.heads>3?1.33:1.71),y,bird?1.04:dragon?2.04:1.55,i);
      }
    }
    const gait=t*(drive?11:5.8)*cfg.gait;
    if(!snake&&!biped&&type!=='genesis'){
      for(const sign of [-1,1])for(const front of bird?[-1]:[-1,1]){
        const leg=front>0?role('LEGS'):'CORE',limp=leg!=='CORE'&&!alive(leg);
        const a=gait+(sign*front<0?PI:0),step=sin(a)*(.1+stride*.52);
        const hip=joint(body,[sign*.64,-.21,front*(bird?.42:.83)],step+flight*.64,0,sign*.1);
        node(hip,leg,'plate',[0,-.36,0],[.37,.55,.42],0,0,0,1);
        const knee=joint(hip,[0,-.8,0],-.18*front-Math.max(0,cos(a))*.62*stride);
        node(knee,leg,'diamond',[0,-.38,0],[.24,.55,.25],0,0,0,2,.14);
        node(knee,leg,'box',[0,-.81,.08],[.235,.19,.36],-step,0,0,0,.14);
        if(limp)node(hip,'CORE','gem',[0,-.3,0],[.23,.32,.25]);
      }
    }
    if(!biped&&type!=='genesis'){
      const count=snake?13:dragon?6:bird?3:5,plume=role('PLUME');
      let tail=joint(body,[0,0,-1.22]);
      for(let i=0;i<count;i++){
        const r=1-i/count,thick=snake?.41+.42*r:dragon?.18+.34*r:.12+.18*r;
        const id=snake&&i<7?'COIL':plume!=='CORE'?plume:role('TAIL');
        if(snake){
          // The spine curls around the chest, oscillating in both height and
          // depth. Distances follow the local tangent rather than a rigid rod.
          const u=(i+1)/count,levi=type==='leviathan';
          const angle=u*PI*1.28+.18*sin(2*t-i*.49);
          const width=(levi?3.0:2.78)*(.63+.37*u);
          tail=joint(body,[(levi?1:-1)*sin(angle)*width,
            .61*sin(3*t-i*.53)+(levi?1.48:1.22)*u, -1.13-width*cos(angle)+.86],
            .26*cos(3*t-i*.53),-angle*(levi?1:-1)-PI/2);
        }else tail=joint(tail,[0,0,-.43],.14*sin(2*t-i*.57),.29*sin(3*t-i*.72)+pose.whip*.39);
        node(tail,id,'gem',[0,0,0],[thick,thick,snake?1.08:.65],0,0,0,i%2,.14);
        if(type==='chimera'&&i===count-1)node(tail,id,'spike',[0,.72,-.19],[.28,.85,.28],.25,0,0,2,.86);
        if(type==='leviathan'&&i%3===0)for(const sign of [-1,1])
          node(tail,id,'blade',[sign*.92,0,-.4],[.24,1.09,.32],-.34,.35*sign,-1.96*sign,2,.36);
        if(snake||dragon)node(tail,id,'spike',[0,thick,0],[.17,.36,.23],-.56,0,0,2,.24);
        if(bird)for(const v of [-1,1])node(tail,id,'blade',[v*.38,0,-.74],[.28,1.27,.12],-1.51,v*.32,0,2,.4);
        if(i===count-1&&!bird)node(tail,id,'blade',[0,.11,-.35],[.34,.54,.32],-.95,0,0,2,.66);
      }
    }
    if(type==='phoenix')for(let i=-2;i<=2;i++){
      const id=role('PLUME');
      node(body,id,'blade',[i*.54,-.61,-1.77],[.23,1.62-.23*Math.abs(i),.2],-2.12+.23*sin(t*4+i),-.24*i,i*.34,2,.76);
      node(body,'CORE','spike',[i*.17,1.89,1.04],[.12,.65-Math.abs(i)*.15,.15],-.54,0,-i*.28,2,.68);
    }
    if(type==='wolf')for(const sign of [-1,1]){
      node(body,'CORE','blade',[sign*.66,.62,.32],[.27,.89,.33],-1.24,0,-sign*.49,1,.27);
      node(body,'CORE','blade',[sign*.43,.87,-1.72],[.34,1.07,.32],-.93,0,-sign*.12,2,.38);
    }
    if(biped){
      node(body,'CORE','gem',[0,1.29,0],[.59,.78,.54],0,0,0,1);
      for(const sign of [-1,1]){
        node(body,'CORE','blade',[sign*.42,1.77,-.08],[.19,.53,.2],-.23,0,-sign*.46,2,.5);
        node(body,'CORE','plate',[sign*.47,.37,.73],[.58,.29,.32],0,0,.42*sign,1,.34);
      }
      node(body,'CORE','box',[0,1.32,.44],[.38,.055,.1],0,0,0,4,1);
      for(const sign of [-1,1]){
        const titan=type==='titan',id=titan?(sign<0?'FIST1':'FIST2'):'CORE';
        const arm=joint(body,[sign*(1.15+split),.55+split*.75,.12],-.45+wind*.68,0,sign*(.47+split*.4));
        node(arm,id,'plate',[0,0,0],[.64,.63,.73],0,0,0,1);
        node(arm,id,'prism',[0,-.77,0],[.35,.75,.34]);
        node(arm,id,'box',[0,-1.57,wind*.7],titan?[.53,.62,.61]:[.26,.42,.33],0,t*.5,0,1,.36);
        if(titan)for(let j=-1;j<=1;j++)node(arm,id,'box',[j*.34,-1.74,wind*.7+.57],[.15,.35,.18],0,0,0,2,.36);
        node(body,'CORE','blade',[sign*.38,-1.27,0],[.49,1.15,.57],PI,0,sign*.15,1,.17);
      }
    }
    for(let j=0;j<cfg.wings;j++)for(const sign of [-1,1]){
      const id=role(sign<0?'LEFT':'RIGHT');
      const wing=joint(body,[sign*.69,.48-j*.23,-.27-j*.27],-.07,-sign*.24,
        sign*(.48+.47*sin(t*4.5+j*.53)+.25*wind-j*.55-.45*(1-flight)));
      const span=type==='leviathan'?1.9:type==='hawk'?1.76:1.52;
      if(type==='raven')for(let i=0;i<4;i++)
        node(wing,id,'blade',[sign*(.67+i*.56),.59+.28*sin(t*4+i),-.61],[.18,.58,.18],-.14,0,-sign*(.45+i*.18),2,.55);
      if(type==='wyvern'||type==='primordial')node(wing,id,'prism',[sign*1.12,-.23,-.42],[.84,1.42,.17],-.65,0,sign*1.38,1,.13);
      node(wing,id,'prism',[sign*span*.5,0,0],[.23,span*.6,.24],0,0,sign*PI/2,1,.4);
      const wrist=joint(wing,[sign*span,0,0],0,sign*.31,-sign*(.36+.34*sin(t*4.5-.6)));
      for(let i=0;i<6;i++){
        const f=i/5,spanFactor=type==='owl'?.7:type==='hawk'?1.26:1;
        node(wrist,id,'blade',[sign*(1.39-f*2.26),-.25-f*.47,-.15-f*.69],
          [type==='owl'?.42:.29,(1.45-.57*f)*spanFactor,.18],-.46,-sign*.22,sign*(-1.92-f*.9),i%2?2:1,.2+f*.25);
      }
    }
    if(type==='phoenix'&&alive('HEART'))node(body,'HEART','diamond',[0,.32,1.38],[.59,.78,.53],0,t,0,2,.96);
    for(let i=0;i<2;i++){
      const id='ORB'+(i+1),a=t*.86+i*PI;
      if(!alive(id))continue;
      const q=joint(frame,[3.23*sin(a),1+.96*sin(a*2),2.54*cos(a)],t,2*t);
      node(q,id,'diamond',[0,0,0],[.66,.85,.66],0,0,0,2,.88);
      rings.push({id,p:q.p,axis:q.y,r:.91});
    }
    if(biped||type==='genesis'){
      const core=type==='genesis';
      halo(joint(frame,[0,core?0:2.19,0]),role('HALO'),core?2.55:1.33,core?1.23:.23,.23*cos(t));
      if(core){
        for(let j=0;j<3;j++)halo(frame,'CORE',1.42+j*.31,t*.6+j,1.14*j);
        for(let j=0;j<8;j++){
          const a=j*PI/4+t*.44;
          node(frame,'CORE','blade',[3.2*sin(a),3.2*cos(a),0],[.29,.92,.25],0,0,-a,2,.53);
        }
      }
    }
    out.rings=rings;
    return out;
  }
  return {build};
})();
