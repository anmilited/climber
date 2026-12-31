// Independent geometry contract checks: node tests/quantum-rig-check.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../astra/quantum-rig.js'),'utf8'),Q=Function(source+';return QuantumRig')();
const rows=[["anubis",["MASK","ANKH","TAIL"]],["shiva",["HALO","LEFT","RIGHT"]],["orochi",["HEAD1","HEAD2","HEAD3","HEAD4","HEAD5","HEAD6","HEAD7","HEAD8"]],["fenrir",["FANG","MIRROR","TAIL"]],["astraGenesis",["HORN","LEGS","TAIL"],0],["astraGenesis",["LEFT","RIGHT","TAIL"],1],["astraGenesis",["FIRE","ICE","TAIL"],2],["astraGenesis",["ORB1","ORB2","HALO"],3]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const report=[]; let total=0,breaks=0;
for(const [beast,ids,phase=0] of rows){let count=0,removed=0,poses=0,peakNodes=0,peakFaces=0,maxExtent=0;const cfg={beast,formIndex:phase,scale:1.15};
for(let k=0;k<6;k++){const t=k*.73,g=Q.build(cfg,ids.map(id=>({id,hp:1})),[0,2.346,0],k*.77,t,{wind:k*.1,fold:k===5?.7:0,roar:k*.05,stride:k*.13,whip:k*.12,flight:k*.11});poses++;peakNodes=Math.max(peakNodes,g.length);peakFaces=Math.max(peakFaces,g.reduce((s,m)=>s+m.f.length,0));
for(const id of ['CORE',...ids]) assert(g.some(m=>m.id===id),beast+' missing '+id);
for(const m of g){assert(m.v.every(v=>v.every(Number.isFinite)));assert(m.normals.length===m.v.length);assert(m.normals.every(n=>Math.abs(Math.hypot(...n)-1)<1e-7));for(const f of m.f){const a=m.v[f[0]],n=cross(sub(m.v[f[1]],a),sub(m.v[f[2]],a));count++;assert(Math.hypot(...n)>1e-9,'degenerate face');const sign=dot(n,sub(m.center,a))>0?-1:1;assert(!m.v.some(v=>dot(n,sub(v,a))*sign>1e-7),'nonconvex surface');}maxExtent=Math.max(maxExtent,...m.v.map(v=>Math.hypot(v[0],v[2])));}
}
for(const id of ids){const g=Q.build(cfg,ids.map(x=>({id:x,hp:x===id?0:1})),[0,2.346,0],.2,1,{});assert(!g.some(m=>m.id===id)&&!g.rings.some(r=>r.id===id)&&g.some(m=>m.id==='CORE'));removed++}
total+=count;breaks+=removed;report.push({beast,phase,faces:count,removed,poses,peakNodes,peakFaces,maxExtent:+maxExtent.toFixed(2)})}
console.log(JSON.stringify({report,total,breaks},null,2));
