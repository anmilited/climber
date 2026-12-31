// Run: node qa/colossal-fx-check.cjs
const fs=require('node:fs'),vm=require('node:vm');const files=['astra/colossal-fx.js','astra/hunt.js','astra/quantum.js'];
const source=files.map(x=>fs.readFileSync(x,'utf8')).join('\n');
vm.runInNewContext(source+`\nconst scenarios=[];
const moves=Object.assign({},Hunt.moves,{curse:['','band',1.9,'shot'],icebind:['','ice',1.95,'nova'],miasma:['','mines',1.83,'shot'],echo:['','mirror',1.8,'rush']});
Object.assign(Hunt.moves,moves);
for(let f=0;f<5;f++)for(const cfg of Quantum.roster[f].slice(2)){
 for(const volley of cfg.volleys)for(const m of volley){
   let [hint,shape,duration,damageType='nova']=moves[m.kind];let e={...m,shape,duration,damageType,sign:1,u:1,fired:true};
   Hunt.init(e,[0,2,0],[1,9,2],[7,2,5]);e.zones=Hunt.volumes(e,1,[7,2,5]);scenarios.push({floor:f+46,e})
 }
}
let checks=0,max=0,types=new Map();for(const {floor,e} of scenarios){
 for(let t of [-.5,0,.1,.24,.55,.9,1.1,1.11]){
  e.fired=t>=0;const before=JSON.stringify(e);let got=0, commands=[];
  const brush=Object.fromEntries(['line','beam','point','tri'].map(k=>[k,(...args)=>{got++;commands.push([k,args]);if(args.flat(Infinity).some(v=>!Number.isFinite(v)))throw Error('nonfinite '+k)}]));
  const c=ColossalFX.draw(e,t,brush,e.sourcePos,floor);
  if(JSON.stringify(e)!==before||c.total!==got||got>ColossalFX.budget)throw Error('bad count/mutation');
  if(t>1.1&&got||t<=1.1&&!got)throw Error('age');
  max=Math.max(max,got);checks++;
  if(t===.1)types.set(c.attribute,[c.beam,c.line,c.tri,c.point]);
  const replay=[];ColossalFX.draw(e,t,Object.fromEntries(Object.keys(brush).map(k=>[k,(...args)=>replay.push([k,args])])),e.sourcePos,floor);
  if(JSON.stringify(replay)!==JSON.stringify(commands))throw Error('not deterministic');checks++;
 }
 for(const z of e.zones)for(let i=0;i<40;i++){if(!Hunt.inside([z],ColossalFX.pos(z,(i+.5)/40,Math.sin(i))))throw Error('outside sample '+e.kind);checks++}
}
const result={scenarios:scenarios.length,checks,max,types:Object.fromEntries(types)};console.log(JSON.stringify(result));`,{console,URLSearchParams});