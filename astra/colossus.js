// Phase 1.2 • world units; the player eye is 2.05 units high. No distance-driven model resizing.
const Colossus=(()=>{
 const profiles={anubis:[3.25,1.27,.42,1.6],shiva:[2.75,1.65,.78,0],orochi:[2.65,1.45,.61,0],fenrir:[2.95,2.03,1.35,1.7],astraGenesis:[3.22,1.53,.88,1.95]};
 const unit=n=>Math.max(0,Math.min(1,n)),smooth=n=>(n=unit(n),n*n*(3-2*n)),wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
 function scale(type){return profiles[type]?.[0]||1;}
 function form(cfg){return {...cfg,scale:cfg.scale*scale(cfg.beast),colossal:true};}
 function yawStep(s,delta,dt,cfg){const vmax=profiles[cfg.beast][1],goal=Math.sign(delta)*Math.min(vmax,Math.sqrt(Math.abs(delta)*vmax*6));s.spin=(s.spin||0)+Math.max(-dt*vmax*3,Math.min(dt*vmax*3,goal-(s.spin||0)));return Math.sign(s.spin)===Math.sign(delta)?Math.sign(delta)*Math.min(Math.abs(delta),Math.abs(s.spin)*dt):0;}
 // Feet store independent ground anchors in world XZ. Support is stationary,
 // not a sinusoid in moving object space. Diagonal pairs take turns replanting.
 function stepFeet(s,type,root,yaw,scale,t){
  if(type!=='fenrir'&&type!=='anubis'&&type!=='astraGenesis')return;
  const bip=type==='anubis',dragon=type==='astraGenesis',cs=Math.cos(yaw),sn=Math.sin(yaw);
  const plans=bip?[[-1,0],[1,0]]:[[-1,-1],[1,-1],[-1,1],[1,1]];
  const feet=s.contacts||(s.contacts={}),gait=s.footGait||(s.footGait={group:0,until:0});
  const targets=plans.map(([e,f])=>{let x=e*(bip?.55:dragon?.96:.72),z=bip?e*.25:f*(dragon?1.42:1.52)+e*.18;
   return [root[0]+scale*(cs*x+sn*z),root[2]+scale*(-sn*x+cs*z)];});
  const groups=plans.map(([e,f])=>(bip?e:f*e)>0?1:0);
  const dur=bip?.46:.37, threshold=bip?.27:.36;
  for(let i=0;i<plans.length;i++){let dst=targets[i],a=feet[i]||(feet[i]={x:dst[0],z:dst[1],h:0});if(a.path){let u=unit((t-a.path.t)/dur),k=smooth(u);a.x=a.path.x+(a.path.tx-a.path.x)*k;a.z=a.path.z+(a.path.tz-a.path.z)*k;a.h=Math.sin(Math.PI*u)**2*(bip?.23:.32);if(u===1){a.path=null;a.h=0;}}}
  if(t>=gait.until){let group=gait.group;const wants=g=>plans.some((_,i)=>groups[i]===g&&Math.hypot(feet[i].x-targets[i][0],feet[i].z-targets[i][1])>scale*threshold);if(!wants(group))group=1-group;if(wants(group)){for(let i=0;i<plans.length;i++)if(groups[i]===group){let a=feet[i],dst=targets[i];a.path={x:a.x,z:a.z,tx:dst[0]+.2*(dst[0]-a.x),tz:dst[1]+.2*(dst[1]-a.z),t};}gait.group=1-group;gait.until=t+dur;}}
  s.planted={};for(let i=0;i<plans.length;i++){let a=feet[i],dx=(a.x-root[0])/scale,dz=(a.z-root[2])/scale;s.planted[plans[i].join(':')]=[dx*cs-dz*sn,(bip?-1.89:-1.86)+a.h,dx*sn+dz*cs];}
 }
 // Lift the sight line at range. Near a foot keep most of the view on the
 // body instead of pitching straight up or automatically fitting the wings.
 function sight(height,range){return Math.min(Math.max(0,height-2.05)+.12,.4+range*.56);}
 return {profiles,scale,form,yawStep,stepFeet,sight,wrap};
})();