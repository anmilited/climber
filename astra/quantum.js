// QUANTUM DIVINITY / original game-only encounter authoring. Times in seconds except guard clock (ms).
const Quantum=(()=>{
 const comparison=new URLSearchParams(typeof location!=='undefined'?location.search:'').get('roster')==='legacy';
 const palette=['e9bb72','8ae7ee','90e3b8','90b9fa','fff0ac'];
 const build=(beast,entries,gate,notes,o={})=>({beast,parts:Object.entries(entries).map(([id,hp])=>({id,hp,required:gate.includes(id)})),lock:!!gate.length,quota:gate.length,volleys:notes.split('|').map(x=>x.split(' ').map(v=>{const [kind,source='CORE']=v.split('.');if(source!=='CORE'&&!entries[source])throw Error(source);return {kind,source};})),regrow:false,heads:1,wings:0,flying:false,scale:1,gait:1,orbit:1,...o});
 const H=Object.fromEntries(Array.from({length:8},(_,i)=>['HEAD'+(i+1),i<4?15:13]));
 const roster=[
 ['ANUBIS / 夜衡','砂時計の残光に注意',build('anubis',{MASK:19,ANKH:19,TAIL:17},['ANKH'],'curse.ANKH|sweep.TAIL lance.MASK|charge|dial.MASK',{scale:1.08})],
 ['SHIVA / 氷輪','足もとの紋は予兆',build('shiva',{HALO:23,LEFT:16,RIGHT:16},['LEFT','RIGHT'],'icebind.HALO|shards.LEFT hammer.RIGHT|dial.HALO|gale.RIGHT fork.LEFT',{quota:1,orbit:-1,scale:1.09})],
 ['YAMATA / 八岐','八つの首は別々に沈黙する',build('orochi',H,Object.keys(H),'miasma.HEAD1 fork.HEAD2|venom.HEAD3 lance.HEAD4|miasma.HEAD5 slither.HEAD6|coil.HEAD7 sun.HEAD8',{quota:3,heads:8,gait:.8,scale:1.04})],
 ['FENRIR / 残響','残像の交差線を読む',build('fenrir',{FANG:22,MIRROR:22,TAIL:17},['MIRROR'],'echo.MIRROR|flank.FANG sweep.TAIL|echo.MIRROR fang.FANG|leap.FANG',{gait:1.6,orbit:-1,scale:1.13})],
 ['ASTRA GENESIS','輪郭がほどけるたび戦況が変わる',build('astraGenesis',{HORN:19,LEGS:19,TAIL:17},['HORN'],'lance.HORN charge|sweep.TAIL|stomp.LEGS',{scale:1.2}),
 build('astraGenesis',{LEFT:17,RIGHT:17,TAIL:16},['LEFT','RIGHT'],'dive.LEFT feathers.RIGHT|gale.RIGHT sweep.TAIL|track.LEFT',{quota:1,orbit:-1,flying:true,wings:1,scale:1.23}),
 build('astraGenesis',{FIRE:18,ICE:18,TAIL:16},['FIRE','ICE','TAIL'],'breath.FIRE frost.ICE|backhand.TAIL|shards.ICE slither.FIRE',{quota:2,scale:1.28}),
 build('astraGenesis',{ORB1:18,ORB2:18,HALO:20},['HALO'],'dial.HALO eclipse.ORB1 tide.ORB2|halo.HALO cage.ORB2 supernova|bolt.ORB1 spiral eclipse',{orbit:-1,flying:true,scale:1.32})]
 ];
 function install(floors,moves){
  if(comparison)return;
  Object.assign(moves,{curse:['砂時計 / 帯の外へ','band',1.9,'shot'],icebind:['氷輪 / 交差紋から離れる','ice',1.95,'nova'],miasma:['毒の三花 / 足もとを離れる','mines',1.83,'shot'],echo:['残響牙 / 双子の着点を離れる','mirror',1.8,'rush']});
  for(let i=0;i<5;i++){const [name,hint,first,...rest]=roster[i],f=floors[i+45];Object.assign(f,Colossus.form(first),{name,hint,quantum:true,tint:palette[i].match(/../g).map(x=>parseInt(x,16)/255),phases:rest.map((p,j)=>({...Colossus.form(p),at:(rest.length-j)/(rest.length+1)}))});}
 }
 // Smooth attack windup fixes a heading independent of the observer. Indexed poses intentionally
 // alternate shoulder, full tail turn, opposite shoulder and front, so a stationary scout can charge
 // during a real window. No weak-point normal or bullet is rotated towards the player.
 function heading(state,age,angle,sgn){
  const c=state?.qdTurn;if(!c)return angle;
  const elapsed=age-c.t;if(elapsed>c.total)return angle;
  const s=Math.max(0,Math.min(1,elapsed/.58)),e=s*s*(3-2*s);
  return c.front+c.offset*e;
 }
 function beginTurn(state,age,angle,turn,duration,orbit){
  const poses=[1.58,Math.PI,-1.58,0];state.qdTurn={t:age,front:angle,offset:poses[(turn-1+4)%4]*orbit,total:Math.max(3.45,duration+1.45)};
 }
 const guard=Object.freeze({press:180,firstMin:100,firstMax:900,beatMin:240,beatMax:620,finish:310,damage:[5,7,10],reach:3.45});
 function freshGuard(){return {mode:'idle',n:0,last:0,start:0,until:0};}
 function clearGuard(g){Object.assign(g,freshGuard());}
 function expire(g,t){if(g.mode!=='idle'&&t>g.until)clearGuard(g);}
 function prime(g,t){expire(g,t);if(g.mode!=='idle')return false;Object.assign(g,{mode:'ready',n:0,last:t,until:t+guard.firstMax});return true;}
 function beat(g,t){if(g.mode==='idle')return 0;const mode=g.mode;if(mode==='finish')return -1;let min=mode==='ready'?guard.firstMin:guard.beatMin;if(t<g.last+min||t>g.until){clearGuard(g);return -1;}if(!g.n)g.start=t;g.last=t;++g.n;g.mode=g.n===3?'finish':'combo';g.until=t+(g.mode==='finish'?guard.finish:guard.beatMax);return g.n;}
 function immune(g,t){return (g.mode==='combo'||g.mode==='finish')&&t>=g.start&&t<=g.until;}
 return {comparison,roster,install,heading,beginTurn,guard,freshGuard,clearGuard,expire,prime,beat,immune};
})();
