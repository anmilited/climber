// CPU-only reproducible state machine, authored encounter and posed mesh allocation benchmark.
// CPU times are not GPU frame times or iPhone performance. Run: node --expose-gc tests/quantum-engine.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks'),path=require('node:path');
const src=x=>fs.readFileSync(path.join(__dirname,'..','astra',x+'.js'),'utf8'),load=(x,id)=>new Function(src(x)+';return '+id)();
const q=load('quantum','Quantum'),rig=load('quantum-rig','QuantumRig'),h=load('hunt','Hunt');
const floors=Array.from({length:50},(_,i)=>({hp:[0,194,198,232][i%4],tempo:1,tier:3,power:21}));q.install(floors,h.moves);
let count=0;const eq=(a,b)=>{count++;assert.deepEqual(a,b)},g=q.freshGuard(),arm=t=>{q.clearGuard(g);eq(q.prime(g,t),true)};
for(const start of [0,973.4,351420]){
 for(const first of [100,180,900])for(const interval of [240,490,620]){arm(start);eq(q.beat(g,start+first),1);eq(q.immune(g,start+first),true);eq(q.beat(g,start+first+interval),2);eq(q.beat(g,start+first+interval*2),3);eq(q.immune(g,g.until),true);eq(q.immune(g,g.until+.1),false);q.expire(g,g.until+1);eq(g.mode,'idle');}
 for(const gap of [99,901]){arm(start);eq(q.beat(g,start+gap),-1);eq(g.mode,'idle')}
 for(const gap of [239,621]){arm(start);eq(q.beat(g,start+130),1);eq(q.beat(g,start+130+gap),-1);eq(q.immune(g,start+130+gap),false)}
}
const result=[];global.gc?.();const memBefore=process.memoryUsage().heapUsed;
for(let n=46;n<=50;n++){const base=floors[n-1];for(const [i,form] of [base,...base.phases].entries()){const cfg={...base,...form,formIndex:i};for(let j=0;j<cfg.volleys.length;j++){const a=h.choose(cfg,()=>true,j,1);for(const e of a.events){h.init(e,[0,2,0],[0,2,0],[0,2,7]);const z=h.volumes(e,1,[0,2,7]);eq(z.length>0,true);if(e.shape==='mirror')eq(z.length,2);}}
  const samples=[];let nodes,faces=0,verts=0;
  for(let j=0;j<60;j++){const t=j*.083,begin=performance.now();nodes=rig.build(cfg,cfg.parts,[0,2,0],t*.45,t,{wind:.4,phase:i,stride:.5});samples.push(performance.now()-begin);if(!j){faces=nodes.reduce((s,x)=>s+x.f.length,0);verts=nodes.reduce((s,x)=>s+x.v.length,0);}for(const x of cfg.parts)eq(nodes.some(m=>m.id===x.id),true);}
  samples.sort((a,b)=>a-b);result.push({floor:n,form:i+1,meshes:nodes.length,vertices:verts,faces,p50BuildMs:+samples[30].toFixed(3),p95BuildMs:+samples[57].toFixed(3)});}
}
global.gc?.();console.log(JSON.stringify({checks:count,posedFrames:480,rigSamples:result,postGcHeapDeltaMiB:+((process.memoryUsage().heapUsed-memBefore)/1048576).toFixed(2),limits:"V8 CPU geometry only; not end-to-end frame rate, native iPhone, or whole-process heat."},null,2));
