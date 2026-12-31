const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8'),ref=Function(read('quantum-rig-reference.cjs.txt')+';return QuantumRig')(),fast=Function(read('../astra/quantum-rig.js')+';return QuantumRig')(),q=Function(read('../astra/quantum.js')+';return Quantum')();
let coords=0,frames=0,max=0;const rows=[];
function same(A,B){
 assert.equal(A.length,B.length);for(let k=0;k<A.length;k++){const a=A[k],b=B[k];for(const p of ['id','shape','material','base','tint','light','center','f','smooth','alpha'])assert.deepEqual(a[p],b[p]);for(const key of ['v','normals'])for(let j=0;j<a[key].length;j++)for(let i=0;i<3;i++){coords++;max=Math.max(max,Math.abs(a[key][j][i]-b[key][j][i]));}}assert.deepEqual(A.rings,B.rings);frames++;
}
for(let n=0;n<5;n++){const [, , first,...forms]=q.roster[n];for(const [i,cfg] of [first,...forms].entries()){for(let j=0;j<6;j++){
 let t=.43*j,r=[cfg,cfg.parts,[.6,2,-1],t,t,{phase:i,wind:j*.14,look:.2,flight:.48,whip:.35,roar:.3,split:.1,fold:j===1?.3:0,stride:.82}];same(ref.build(...r),fast.build(...r));} }}
for(let j=0;j<6;j++){let r=[[{p:[1,.1,3]},{p:[-1,.1,3]}],j*.25,j/3,.6];same(ref.echoes(...r),fast.echoes(...r));}
assert(max<=1e-12);console.log(JSON.stringify({frames,coords,maxAbsoluteDifference:max}));
