// Existing platform's static layout, with an explicit public allow-list. No auth token, save or test data shipped.
import fs from 'node:fs';
import path from 'node:path';
const out='public/climber';
fs.mkdirSync(out,{recursive:true});
for(const x of ['index.html','comparison-motion03.html','astra','assets/audio','bgm','bgm_manifest.json','icon-192.png','icon-512.png','manifest.webmanifest']){const dest=path.join(out,x);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.cpSync(x,dest,{recursive:true});}
console.log('Staged protected QUANTUM DIVINITY trial only at '+out);
