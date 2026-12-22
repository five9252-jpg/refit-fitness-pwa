require('./build-exercise-audit.cjs');
const fs=require('node:fs');
const path='data/burnfit-library.js',marker='/* PACEFIT DETAILED COACHING 20 */';
const first=JSON.parse(fs.readFileSync('data/exercise-coaching-20.json','utf8'));
const guides=[...first,...JSON.parse(fs.readFileSync('data/exercise-coaching-batch2.json','utf8'))];
const voice=JSON.parse(fs.readFileSync('data/exercise-coaching-voice.json','utf8'));
for(const v of voice){const g=guides.find(g=>g.id===v.id);if(!g)throw Error('Unknown voice guide '+v.id);g.quick=v.quick;g.highlights=[...v.highlights,...(g.highlights||[]).filter(p=>g.breathing.includes(p))];g.voiceVersion='action-coach-v1';}
if(new Set(guides.map(g=>g.id)).size!==guides.length)throw Error('Duplicate coaching IDs');
for(const g of guides){const text=JSON.stringify({...g,highlights:[]});for(const phrase of g.highlights||[])if(!text.includes(phrase))throw Error('Unmatched highlight '+g.id+' '+phrase);}
const base=fs.readFileSync(path,'utf8').split(marker)[0].trimEnd();
const code=`\n\n${marker}\n(()=>{const entries=${JSON.stringify(guides)};window.PACEFIT_COACHING=entries;window.PACEFIT_COACHING_20=entries.slice(0,20);for(const guide of entries){const item=(window.PACEFIT_LIBRARY||[]).find(x=>x.id===guide.id);if(!item)throw Error('Missing coaching exercise '+guide.id);item.coaching=guide;item.setup=guide.setup.join(' ');item.movement=guide.steps.join(' ');item.caution=guide.warning;item.reviewStatus='source-informed-coaching';}})();\n`;
fs.writeFileSync(path,base+code);console.log('Detailed coaching applied:',guides.length);
