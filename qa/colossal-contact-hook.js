{
 const rows=[];const start=(n)=>{labTraining=false;floorNumber=n;selectCombatStyle("SNIPE");reset();playing=true;gatePage="battle";camera();};const frame=()=>{const t=advanceClock(50);dt=.05;prev=t;now+=dt;update();camera();};
 for(let n=46;n<=50;n++){start(n);let before=0,anchors=0,drift=0,maxHeight=0,minY=Infinity,sourceReach=0,casts=0,impacts=0,old={},lastT=-99,fr=0;
 for(let i=0;i<360;i++){hp=100;frame();const mesh=labGeometry();for(const g of mesh)for(const v of g.v){maxHeight=Math.max(maxHeight,v[1]);minY=Math.min(minY,v[1]);}
 const cs=beast.contacts||{},foot=beast.planted||{},csYaw=Math.cos(yaw),snYaw=Math.sin(yaw);
 for(const [k,p] of Object.entries(foot)){const j=Object.keys(foot).indexOf(k),x=bossPos[0]+labCfg.scale*(csYaw*p[0]+snYaw*p[2]),z=bossPos[2]+labCfg.scale*(-snYaw*p[0]+csYaw*p[2]);if(!cs[j].path&&old[k]?.stationary){drift=Math.max(drift,Math.hypot(x-old[k].x,z-old[k].z));anchors++;}old[k]={x,z,stationary:!cs[j].path};}
 if(beast.impactTime!==undefined&&lastT!==beast.impactTime){lastT=beast.impactTime;impacts++;}
 }rows.push({n,scale:labCfg.scale,anchors,drift,maxHeight,minY,impacts});if(!impacts||!Number.isFinite(maxHeight)||drift>.01)throw Error('contact/strike fail '+n+' '+drift);
 }console.log(JSON.stringify(rows));}