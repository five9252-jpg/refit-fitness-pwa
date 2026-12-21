const fs=require('node:fs');
const path='data/burnfit-library.js',marker='/* PACEFIT DETAILED COACHING 20 */';
const guides=JSON.parse(fs.readFileSync('data/exercise-coaching-20.json','utf8'));
const base=fs.readFileSync(path,'utf8').split(marker)[0].trimEnd();
const code=`\n\n${marker}\n(()=>{const entries=${JSON.stringify(guides)};window.PACEFIT_COACHING_20=entries;for(const guide of entries){const item=(window.PACEFIT_LIBRARY||[]).find(x=>x.id===guide.id);if(!item)throw Error('Missing coaching exercise '+guide.id);item.coaching=guide;item.setup=guide.setup.join(' ');item.movement=guide.steps.join(' ');item.caution=guide.warning;item.reviewStatus='source-informed-coaching';}})();\n`;
fs.writeFileSync(path,base+code);console.log('Detailed coaching applied:',guides.length);

