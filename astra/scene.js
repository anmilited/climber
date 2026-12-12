// Transient geometry only. Scene time, camera, poses and events are read-only
// snapshots from CLIMBER. All decoration uses deterministic phases.
function createAstraScene({V,add,sub,mul,dot,cross,norm,len,mix,rot,col,clamp,vertex,tri,face,line,beam,point,ring,
                           corners,edges,blue,gold,white,red}){
  const TAU=Math.PI*2, Y=V(0,1,0), cyan=[.19,.86,1], amber=[1,.67,.28];
  const {sin,cos,abs,pow}=Math;
  const frac=x=>x-Math.floor(x);
  const seed=n=>frac(sin(n*83.414+31.3)*14253.821);
  const unit=x=>clamp(x,0,1);
  let v,A,O,T,time;
  function polar(p,u,w,r,a){
    const x=cos(a)*r,y=sin(a)*r;
    return [p[0]+u[0]*x+w[0]*y,p[1]+u[1]*x+w[1]*y,p[2]+u[2]*x+w[2]*y];
  }
  function arc(p,u,w,r,a,sweep,width,c,n=36){
    let b=polar(p,u,w,r,a),d=polar(p,u,w,r+width,a);
    for(let i=1;i<=n;i++){
      const q=a+sweep*i/n,j=polar(p,u,w,r,q),k=polar(p,u,w,r+width,q);
      face(A,b,d,k,j,c);b=j;d=k;
    }
  }
  // Tapered streak with a luminous spine and translucent skirts, depth tested.
  function ray(a,b,width,c,alpha){
    const l=mul(norm(cross(sub(b,a),sub(v.eye,a))),width);
    const z=col(c,0),t=col(c,alpha);
    for(const s of [-1,1]){
      vertex(A,a,t);vertex(A,add(a,mul(l,s)),z);vertex(A,b,z);
    }
  }
  function flare(p,r,c,alpha){
    const e=col(c,alpha),z=col(c,0);
    let a=add(p,mul(v.right,r));
    for(let i=1;i<=12;i++){
      const b=polar(p,v.right,v.up,r,i*TAU/12);
      vertex(A,p,e);vertex(A,a,z);vertex(A,b,z);a=b;
    }
    for(const s of [-1,1]){
      ray(p,add(p,mul(v.right,r*2.9*s)),r*.046,c,alpha);
      ray(p,add(p,mul(v.up,r*.86*s)),r*.033,c,alpha);
    }
    point(p,col(white,alpha),17);
  }
  function shard(p,axis,r,h,a,c,k){
    const u=norm(cross(axis,abs(axis[1])>.92?v.right:Y)),w=cross(u,axis);
    const top=add(p,mul(axis,h)),base=sub(p,mul(axis,h*.77));
    let l=polar(p,u,w,r,a);
    for(let i=1;i<=4;i++){
      const d=polar(p,u,w,r,a+i*TAU/4);
      const light=.15+.28*(1+cos(a+i*TAU/4));
      tri(T,top,d,l,col(mix([.016,.043,.13],c,light),k));
      tri(T,base,l,d,col(mul(c,.28*light),k));
      line(top,d,col(c,k*.55));l=d;
    }
  }
  function towers(){
    // Obelisks are beyond the playable rim. Cull the half behind the viewer.
    for(let i=0;i<40;i++){
      const a=.203+i*TAU/40,r=30+seed(i)*13;
      const axis=V(sin(a),0,cos(a)),side=V(axis[2],0,-axis[0]),p=mul(axis,r);
      if(dot(sub(p,v.eye),v.forward)<-3)continue;
      const h=(i%4?3.4:9)+5.2*seed(i*9.1),w=(.24+.43*seed(i*2.7))*(i%4?1:1.46);
      const at=(x,y,z=0)=>[p[0]+w*(side[0]*x+axis[0]*z),y,p[2]+w*(side[2]*x+axis[2]*z)];
      const bottom=.38+.41*sin(i+time*.54),b=at(0,bottom),t=at(0,h);
      const l=at(-1,h*.82),m=at(0,h*.73,-.97),d=at(1,h*.82);
      const a1=at(-1,bottom+.38),a2=at(0,bottom+1,-.97),a3=at(1,bottom+.38);
      const tint=.038+seed(i*1.3)*.07;
      face(O,l,m,a2,a1,[tint,.13,.253,1]);face(O,m,d,a3,a2,[.024,.053,.134,1]);
      tri(O,l,m,t,[.13,.29,.47,1]);tri(O,m,d,t,[.033,.115,.24,1]);
      tri(O,a1,a2,b,[.11,.27,.42,1]);tri(O,a2,a3,b,[.03,.13,.27,1]);
      const c=i%4===0?amber:blue;
      for(const [j,k] of [[l,t],[m,t],[m,a2],[l,a1],[d,a3]])line(j,k,col(c,.46));
      beam(mix(m,a2,.1),mix(m,a2,.42),.05,col(c,.9),A);
      for(let j=0;j<5;j++){
        const u=.65-j*.047;
        line(mix(l,a1,u),mix(m,a2,u),col(c,.27));
      }
      if(i%4===0){
        const o=at(0,h+.5);
        flare(o,.45,c,.9);
        ray(o,at(0,h+25),.4,c,.35);line(t,at(0,h+10),col(c,.33));
        for(const j of [-1,1]){
          const f=at(2*j,h*.55);
          shard(f,Y,.25,2.3,time*.36,blue,.86);
        }
      }
      ray(b,at(0,0),.51,c,.55);
    }
    // Two suspended rails and passing signals give a lateral motion reference.
    for(const h of [1.15,1.33,7.4,7.52]){
      ring(V(0,h,0),27.8,col(blue,h<2?.53:.24),112);
    }
    for(let j=0;j<10;j++){
      const a=j*TAU/10+time*.085,p=V(sin(a)*27.8,1.24,cos(a)*27.8);
      flare(p,.23,cyan,.74);
      ring(V(0,1.24,0),27.8,col(white,.5),6,a*-1+Math.PI/2,.065);
    }
  }
  function orrery(p){
    // Two inclined rings, independently precessing in 3D around the actual cube.
    const {right,up,forward}=v;
    for(let j=0;j<2;j++){
      const angle=(j?1.22:-.41)+.1*sin(time*.32);
      const u=add(mul(right,cos(angle)),mul(up,sin(angle)));
      const w=norm(add(forward,mul(cross(forward,u),j?.52:.38)));
      const r=j?2.7:3.16,c=j?amber:cyan,spin=time*(j?-.24:.28);
      arc(p,u,w,r,0,TAU,.009,col(c,.8),128);
      arc(p,u,w,r-.1,spin,TAU*.78,.006,col(c,.39),96);
      for(let k=0;k<4;k++){
        const a=spin+TAU*k/4,q=polar(p,u,w,r,a);
        arc(p,u,w,r-.04,a,.52,.024,col(c,.78),16);
        flare(q,k===0?.36:.16,c,.88);
        shard(q,norm(sub(q,p)),.048,.14,spin,c,.92);
        for(let i=0;i<18;i++){
          const t=a+i*.019;
          line(polar(p,u,w,r+.034,t),polar(p,u,w,r+(i%3?.071:.122),t),col(c,.77));
        }
      }
    }
    for(let j=0;j<36;j++){
      const a=j*2.4+time*.12,r=2.36+seed(j)*1.86;
      const q=polar(p,right,forward,r,a);q[1]+=(seed(j+2)-.5)*4.82+.24*sin(time+j);
      if(dot(sub(q,p),forward)<0&&abs(dot(sub(q,p),right))<1.65)continue;
      const size=.027+.108*seed(j*7);
      shard(q,norm(V(.7*cos(a*2),1,.35*sin(a))),size,size*2.8,time*.68+j,j%5?cyan:amber,.95);
    }
  }
  function setCore(display,cue,yaw,tilt,tiltAxis){
    const intro=v.lobby,angle=intro?time*.18+.06:yaw;
    const p=intro?V(0,2.34+.12*sin(time*1.16),0):display;
    v.center=p;v.cue=cue;
    const axis=intro?norm(add(v.right,mul(v.forward,.79))):tiltAxis;
    const a=intro?-.42+.14*sin(time*.57):tilt;
    const q=v.vertices=corners.map(c=>{
      const s=rot(mul(c,1.3),angle);
      const t=a?add(add(mul(s,cos(a)),mul(cross(axis,s),sin(a))),mul(axis,dot(s,axis)*(1-cos(a)))):s;
      return add(p,t);
    });
    const c=mix(v.light,red,cue.energy);
    for(const [i,j] of edges){
      const b=q[i],d=q[j];
      line(b,d,col(white,.69));
      beam(b,d,.025,col(c,.74),A);
      for(const s of [b,d]){
        const end=mix(s,s===b?d:b,.075);
        beam(s,end,.058,col(c,.68),A);
      }
    }
    for(let i=0;i<8;i++){
      const m=q[i],n=norm(sub(m,p)),f=1+.32*sin(time*2+i);
      flare(m,(intro?.21:.092)*f,c,.71);
      if(intro){
        const pos=add(m,mul(n,.24*f));
        shard(pos,n,.12,.24,time*.82,c,.93);
      }
    }
    if(intro)orrery(p);
    // Vertical energy well and spooling calibration marks under the floating core.
    const base=V(p[0],.032,p[2]),x=V(1,0,0),z=V(0,0,1);
    for(let i=0;i<3;i++){
      const a=time*(i%2?.56:-.35)+i*TAU/3;
      arc(base,x,z,1.6+.17*i,a,TAU*.65,.025,col(c,.66),64);
      for(let j=0;j<9;j++){
        const q=polar(base,x,z,1.93,a+j*.025);
        line(q,polar(base,x,z,2.08,a+j*.025),col(c,.58));
      }
    }
    for(let j=0;j<40;j++){
      const a=j*TAU/40-time*.23,s=polar(base,x,z,1.24,a);
      const f=frac(time*.62+j*.618);
      ray(s,add(s,V(0,.4+f,0)),.09,c,.23);
    }
  }
  function mark(p,u,w){
    const r=.208+.008*sin(time*4);
    const front=add(p,mul(norm(sub(v.eye,p)),.006));
    arc(front,u,w,.055,0,TAU,.046,col([1,.29,.01],.49),24);
    for(let j=0;j<4;j++){
      const a=time*.7+j*TAU/4;
      arc(front,u,w,r,a,1.05,.02,col([1,.43,.025],1),9);
      const t=TAU*j/4;
      tri(A,polar(front,u,w,r-.041,t),polar(front,u,w,r+.044,t-.134),polar(front,u,w,r+.044,t+.134),col(gold,.94));
    }
    const hot=[1,.31,.025];
    for(let i=0;i<4;i++){
      tri(T,front,polar(front,u,w,.105,i*TAU/4),polar(front,u,w,.105,(i+1)*TAU/4),col(hot,1));
    }
    arc(front,u,w,.102,0,TAU,.054,col(hot,1),28);
    point(front,col(white,.99),13);
  }
  function begin(view,opaque,alpha,additive){
    v=view;O=opaque;T=alpha;A=additive;time=v.time;
    towers();
  }
  const X=V(1,0,0),Z=V(0,0,1);
  // The reticle is at the existing ray intersection. Finishing a charge
  // closes the vanes around it, with no screen-space lag or aim correction.
  function focus(start,end,charge,style,weak){
    const {right,up,eye}=v;
    const c=weak?amber:style.color;
    const d=len(sub(end,eye)),q=mix(eye,end,.975);
    const r=d*(.038-.013*charge);
    for(let i=0;i<4;i++){
      const a=i*TAU/4+.1+charge*1.45;
      arc(q,right,up,r,a,.84,.048*r,col(c,.86),9);
      const from=polar(q,right,up,r*1.04,a);
      line(from,polar(q,right,up,r*1.38,a),col(white,.76));
    }
    if(charge===1){
      arc(q,right,up,r*.76,0,TAU,r*.022,col(white,.68),36);
      flare(q,r*.61,c,.74);
    }
    const axis=norm(sub(end,start)),side=norm(cross(axis,up)),height=cross(axis,side);
    // Three vanes travel down the coil towards the focusing point.
    for(let i=0;i<3;i++){
      const t=frac(time*(.5+charge*.72)+i/3),p=mix(start,end,.1+t*.8);
      const width=(.1+charge*.13)*(1-t*.5);
      for(let j=0;j<3;j++){
        const a=time*4+TAU*j/3+t;
        arc(p,side,height,width,a,1.23,.009,col(c,sin(t*Math.PI)*.75),8);
        const spark=polar(p,side,height,width,a);
        point(spark,col(white,.86),11);
      }
    }
  }
  function shot(s){
    const t=unit(1-s.life/s.max),axis=norm(sub(s.b,s.a)),u=norm(cross(axis,v.up)),w=cross(axis,u);
    for(let j=0;j<4;j++){
      const d=unit(t*1.6-j*.21);
      if(d===0||d===1)continue;
      const p=mix(s.a,s.b,.18+.19*j);
      arc(p,u,w,.08+d*.63,0,TAU,.052*(1-d),col(s.style.color,(1-d)*.84),32);
    }
    ray(s.b,s.a,.32,s.style.color,(1-t)*.37);
  }
  // Ground engraving and levitating keystones share the existing magic circle.
  function zodiac(p,r,c,opacity,level){
    const f=time*.44;
    arc(p,X,Z,r*.87,0,TAU,.046,col(c,.84*opacity),72);
    for(let j=0;j<12;j++){
      const a=f+j*TAU/12;
      const q=polar(p,X,Z,r*.91,a),top=add(q,V(0,.23+.085*cos(j+time*3),0));
      const l=polar(p,X,Z,r*.91,a-.06),d=polar(p,X,Z,r*.91,a+.06);
      tri(A,top,l,d,col(c,.38*opacity));
      line(l,top,col(white,opacity));line(top,d,col(c,opacity));
      if(j%2===0){
        const h=.3+.23*level;
        shard(add(q,V(0,h+.12*sin(j+time*4),0)),Y,.074,.14,time+j,c,opacity);
        ray(q,add(top,V(0,h,0)),.11,c,.65*opacity);
      }
      arc(p,X,Z,r*.65,-f+j*TAU/12,.32,.026,col(c,.82*opacity),8);
    }
  }
  function spell(e,c){
    if(e.start>time||!c)return;
    const t=unit((time-e.start)/e.duration),k=sin(t*Math.PI);
    const p=e.hit?V(v.center[0],.1,v.center[2]):e.pos;
    if(e.kind==='orbs'){
      const q=mix(e.from,e.hit?v.center:add(p,V(0,1.8,0)),t);
      q[1]+=k*(.25+e.index*.22);
      flare(q,.35,c,.9*k);return;
    }
    const rayCast=e.kind==='ray',gravity=e.kind==='gravity';
    // Counter-rotating, tapering sheets of light rise out of the cast.
    for(let j=0;j<8;j++){
      const a=j*TAU/8+time*(gravity?-1.5:1);
      const radius=gravity?3.3*(1-t)+.3:1.36+1.6*t;
      const b=polar(p,X,Z,radius,a);
      const top=add(polar(p,X,Z,radius*(rayCast?.66:1.36),a+.14),V(0,(rayCast?7:3.3)*k,0));
      ray(b,top,rayCast?.16:.45,c,k*.8);
      line(b,top,col(c,k*.54));
      flare(b,.25,c,k);
      if(gravity)shard(top,Y,.11,.41,a,c,k);
    }
  }
  function sword(at,offset,front,width,alpha,contact){
    // A curved ribbon swept by the actual slash. Stitch segments edge to edge
    // so that a changing view cannot leave cracks between them.
    const c=v.accent,begin=Math.max(0,front-.85),back=col(c,0);
    // Contact strokes originate at the core's centre. Bring their light
    // forward along the same rays to keep it visible across the opaque hull.
    const depth=contact?.42:1;
    const trail=width*depth;
    let a,b,ac;
    for(let j=0;j<=22;j++){
      const f=j/22,t=begin+f*(front-begin);
      const peak=sin(f*Math.PI),w=trail*(.26+peak*.92);
      const p=mix(v.eye,at(t),depth),q=sub(p,mul(offset,w));
      const pc=col(mix(c,white,pow(f,3)),alpha*f*.92);
      if(a){
        vertex(A,a,ac);vertex(A,b,back);vertex(A,p,pc);
        vertex(A,p,pc);vertex(A,b,back);vertex(A,q,back);
        line(b,q,col(c,.62*f*alpha));
        if(contact){
          beam(a,p,trail*(.07+.12*peak),col(mix(c,white,.66),alpha),A);
          beam(a,p,trail*.5,col(c,alpha*.56),A);
          const shift=mul(offset,trail*(.48+.44*peak));
          line(add(a,shift),add(p,shift),col(c,alpha*.65));
          const length=trail*seed(j)*1.42;
          ray(q,sub(q,mul(offset,length)),.014,c,peak*alpha);
        }
      }
      a=p;b=q;ac=pc;
    }
    if(front<1)flare(a,trail*.8,c,alpha*.86);
  }
  function edgeCharge(k){
    const p=add(v.eye,mul(v.forward,1.5));
    for(let j=0;j<18;j++){
      const t=frac(time*1.36+seed(j));
      const a=j*2.4+time;
      const end=polar(p,v.right,v.up,.34+.4*(1-t),a);
      ray(end,add(end,mul(v.forward,.92)),.023,v.accent,k*sin(Math.PI*t));
      if(j%3===0)shard(end,v.up,.018,.068,j+time,v.accent,k);
    }
  }
  // Guard plates wrap around the viewer. The centre remains open to see
  // approaching attacks, even on narrow screens.
  function guard(age){
    const c=v.accent,k=unit(age*7),radius=.141;
    for(let x=-6;x<=6;x++)for(let y=-4;y<=4;y++){
      const u=1.5*radius*x,w=(y+.5*(x&1))*radius*1.732,d=Math.hypot(u,w);
      if(d<.49||d>1.1||abs(u)>1.25/v.sx+.14)continue;
      const p=add(add(v.eye,mul(v.forward,1.43-.31*d*d)),add(mul(v.right,u),mul(v.up,w)));
      const glow=k*(.43+.57*pow(.5+.5*cos(12*d-time*6),4));
      const rad=radius*(.69+.26*k);
      let prev=add(p,mul(v.right,rad));
      for(let j=1;j<=6;j++){
        const next=polar(p,v.right,v.up,rad,j*TAU/6);
        line(prev,next,col(c,glow*.55));
        tri(A,p,prev,next,col(c,.086*glow));prev=next;
      }
    }
  }
  function hazard(a,b,d,e,wide){
    // Ground contact and luminous moving notches stay inside the wall edges.
    const c=[1,.046,.135];
    for(const [p,q] of [[a,b],[b,e],[d,e],[a,d]]){
      const t=frac(time*1.65);
      const s=mix(p,q,t);
      beam(p,mix(p,q,.13),.104,col(c,.84),A);
      beam(q,mix(p,q,.87),.104,col(c,.84),A);
      ray(s,mix(p,q,Math.max(0,t-.35)),.16,c,.68);
      flare(p,.26,c,.74);
    }
    for(let j=0;j<2;j++){
      const base=j?b:a,top=j?e:d,out=j?a:b;
      const inside=mul(norm(sub(out,base)),.17);
      for(let i=0;i<10;i++){
        const u=frac(i*.1+time*.24);
        const p=mix(base,top,u),q=add(mix(base,top,u-.037),inside);
        beam(p,q,.033,col(c,.65*sin(Math.PI*u)),A);
      }
    }
    for(let j=0;j<(wide?32:12);j++){
      const p=mix(a,b,(j+.5)/(wide?32:12));
      ray(p,add(p,V(0,.31+.25*sin(time*5+j),0)),wide?.29:.17,c,.59);
    }
  }
  function drone(d){
    const u=rot(X,d.angle),z=cross(Y,u),p=d.pos;
    const k=unit(Math.min(d.age/.25,(d.life-d.age)/.45)),c=mix(cyan,red,unit(1-d.next*2));
    const a=time*3;
    for(let j=0;j<3;j++){
      arc(p,u,z,.44,a+j*TAU/3,1.45,.056,col(c,k),12);
      const q=polar(p,u,z,.47,a+j*TAU/3);
      shard(q,Y,.066,.14,a,c,k);
      ray(q,sub(q,V(0,.75,0)),.075,c,k*.73);
    }
    flare(p,.22,c,k);
  }
  function impact(event){
    const t=unit((time-event.start)/.41);
    if(t===1||t<=0)return;
    const c=event.color,k=(1-t)**2,dir=event.axis;
    const side=norm(cross(dir,abs(dir[1])>.91?X:Y)),vertical=cross(dir,side);
    const p=add(event.pos,mul(dir,.09));
    const amplitude=event.sharp?1:1.62;
    flare(p,.77*amplitude,c,k);
    // Fan-shaped spray. Every shard follows a ballistic path fixed at contact.
    for(let j=0;j<20;j++){
      const a=TAU*seed(j),speed=amplitude*(.46+seed(j*4)*1.9);
      const vel=add(mul(dir,.28+seed(j*1.7)*1.63),polar(V(),side,vertical,speed,a));
      const pos=add(p,mul(vel,t*(2-t)));
      pos[1]-=1.36*t*t;
      if(pos[1]<0)continue;
      ray(pos,sub(pos,mul(vel,.29*(1-t))),.042,c,1-t);
      if(j%3===0)shard(pos,norm(vel),k*.057,k*.17,a+time*13,c,1-t);
    }
    const ground=V(p[0],.075,p[2]);
    arc(ground,X,Z,.35+4.7*t,0,TAU,.13*k,col(c,.82*k),68);
  }
  function ascent(age,collapse){
    const {breakdown,ascension}=collapse,turn=breakdown+collapse.collapse;
    const p=v.center;
    if(age>turn+ascension)return;
    const s=unit(age/breakdown),u=unit((age-breakdown)/collapse.collapse),t=unit((age-turn)/ascension);
    const q=1-u*u*(3-2*u),spread=(1-(1-s)**3)*q;
    const k=sin(Math.PI*t)**.6;
    for(let j=0;j<48;j++){
      const a=j*2.4+age*.78;
      const dest=V(cos(a),seed(j+8)*2-1,sin(a));
      const pos=add(p,mul(dest,spread*(1.9+seed(j)*1.29)+t*1.48));
      pos[1]+=t*t*(6+seed(j+1)*16);
      const size=(.18+.68*seed(j))*(spread+k*.38);
      if(pos[1]>.08){
        shard(pos,norm(mix(dest,Y,t)),size*.24,size*.65,j+time*4,j%4?cyan:gold,.95);
        if(t>0)ray(pos,sub(pos,mul(Y,2.4*t)),.078,white,k);
      }
    }
    if(age>=turn){
      const light=pow(1-t,4);
      flare(p,3,white,light);
      ray(p,add(p,mul(Y,16)),1.4,cyan,light);
      arc(V(p[0],.05,p[2]),X,Z,1+16*(1-(1-t)**3),0,TAU,.31*light,col(white,light),96);
    }
  }
  function surge(events){
    for(const e of events){
      if(!['evade','just','freeze','unlock'].includes(e.kind))continue;
      const t=unit((time-e.start)/e.duration),k=sin(Math.PI*t);
      if(e.kind==='evade'||e.kind==='just'){
        const p=add(v.eye,mul(v.forward,1.58));
        for(let j=0;j<32;j++){
          const f=seed(j),s=j%2?1:-1;
          const q=add(p,add(mul(v.right,s*(1.05+f*.52)/v.sx),mul(v.up,(seed(j*4)-.5)*3/v.sy)));
          const tail=add(q,add(mul(v.forward,1+f*1.6),mul(e.axis,-.49)));
          ray(q,tail,.012+.018*f,e.kind==='just'?white:v.accent,.51*k);
        }
      }else{
        for(let i=0;i<12;i++){
          const r=2.46+1.92*(e.kind==='freeze'?1-t:t);
          const q=polar(e.pos,X,Z,r,i*TAU/12);
          shard(q,Y,.23*k,1.89*k,time+i,[.61,.43,1],.72);
        }
      }
    }
  }
  function restore(age){
    const t=age/.74;
    if(t<0||t>1)return;
    const p=add(v.eye,mul(v.forward,1.8)),k=sin(Math.PI*t);
    for(let i=0;i<24;i++){
      const f=seed(i),q=add(p,add(mul(v.right,(i%2?1:-1)*(.69+.82*f)/v.sx),mul(v.up,-1.76+2.9*t+f)));
      const c=col([.21,1,.67],k*.84);
      beam(sub(q,mul(Y,.068)),add(q,mul(Y,.068)),.025,c,A);
      beam(sub(q,mul(v.right,.068)),add(q,mul(v.right,.068)),.025,c,A);
    }
  }
  return {begin,setCore,mark,focus,shot,zodiac,spell,sword,edgeCharge,guard,hazard,drone,impact,ascent,surge,restore};
}
