// Compare the submitted source vertices/colors for the optimized smooth surface vs general path.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const index=read('index.html'),rig=Function(read('astra/quantum-rig.js')+';return QuantumRig')(),q=Function(read('astra/quantum.js')+';return Quantum')();
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>a.map(x=>x/Math.hypot(...a)),sun=norm([.38,.87,.29]),white=[.8,.98,1,1];let vals=0,meshes=0,err=0;
const raw=index.slice(index.indexOf('function qdSmoothHull('),index.indexOf('function beastDraw()'));
for(const row of q.roster)for(const [ph,cfg] of row.slice(2).entries()){
 const rawMesh=rig.build(cfg,cfg.parts,[0,2,0],.48,.36,{phase:ph,stride:.5});
 for(const [eye,near,hot] of [[[.5,2,9],false,0],[[1.2,2.5,-7],false,.65],[[-.5,2,1],true,.2]]){
 const O=[],T=[],vertex=(out,p,c,s=1)=>out.push(...p,...c,s),draw=Function('eye','O','T','white',raw+';return qdSmoothHull')(eye,O,T,white);let expected=[];
 for(const g of rawMesh){g.shaded=null;const base=g.base;
 for(const f of g.f){const a=g.v[f[0]],b=g.v[f[1]],c=g.v[f[2]];let n=cross(sub(b,a),sub(c,a));if(dot(n,sub(a,g.center))<0)n=n.map(x=>-x);if(dot(n,sub(eye,a))<=0&&!near)continue;
 for(let j=2;j<f.length;j++)for(const i of [f[0],f[j-1],f[j]]){const light=.24+.68*Math.max(0,dot(g.normals[i],sun))+.55*g.light;const col=base.map((x,j)=>{const t=x*light;return t+(white[j]-t)*hot*.57});vertex(expected,g.v[i],[...col,near?.19:1]);}}
 draw(g,base,sun,hot,near);meshes++;}
 const actual=near?T:O;assert.equal(actual.length,expected.length);vals+=actual.length;for(let i=0;i<actual.length;i++)err=Math.max(err,Math.abs(actual[i]-expected[i]));
 }}
assert(err<=1e-12);console.log(JSON.stringify({meshes,submittedComponents:vals,maxAbsoluteDifference:err,scope:'All 8 forms, 3 camera/hit conditions; draw buffer geometry, colors/alpha only.'}));
