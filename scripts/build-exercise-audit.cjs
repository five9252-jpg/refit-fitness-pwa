// Authored corrections are applied by stable canonical ID, before the detailed 40-guide layer.
const fs=require('node:fs'),marker='/* PACEFIT AUDIT 20261222 */',detailed='/* PACEFIT DETAILED COACHING 20 */';
const path='data/burnfit-library.js',text=fs.readFileSync(path,'utf8'),parts=text.split(detailed),base=parts[0].split(marker)[0].trimEnd();
const entries=JSON.parse(fs.readFileSync('data/exercise-audit-20261222.json','utf8'));
if(entries.length!==417||new Set(entries.map(x=>x.id)).size!==417)throw Error('Incomplete or duplicate audit inventory');
const code='\n\n'+marker+'\n(()=>{const entries='+JSON.stringify(entries)+';for(const patch of entries){const item=(window.PACEFIT_LIBRARY||[]).find(x=>x.id===patch.id);if(!item||item.name!==patch.name)throw Error(\'Audit catalog mismatch \'+patch.id);Object.assign(item,patch);}})();\n';
fs.writeFileSync(path,base+code+(parts.length>1?'\n'+detailed+parts.slice(1).join(detailed):''));
console.log('Catalog audit applied:',entries.length);
