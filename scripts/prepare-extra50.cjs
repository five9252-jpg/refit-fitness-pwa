const fs=require('node:fs');
const batch=require('../docs/exercise-loop-batch-20261218-extra50.json');
const library=require('../data/burnfit-library.json').exercises;
const offset=Number(process.argv[2]||0),count=Number(process.argv[3]||10),items=batch.items.slice(offset,offset+count);
let source=fs.readFileSync('exercise-loop-videos.js','utf8');
const known=[...source.matchAll(/^    '([^']+)': '([^']+)',/gm)].map(m=>({name:m[1],clip:m[2]}));
for(const i of items){if(!library.some(x=>x.id===i.id&&x.name===i.name))throw Error('Library mismatch');if(known.some(x=>x.name===i.name&&x.clip!==i.clip))throw Error('Conflicting map');for(const suffix of ['-loop.mp4','-poster.jpg'])if(!fs.existsSync('assets/exercises/videos/pacefit-'+i.clip+suffix))throw Error('Missing '+i.clip+suffix);}
const missing=items.filter(i=>!known.some(x=>x.name===i.name));
source=source.replace('  const clips = {','  const clips = {\n'+missing.map(i=>`    '${i.name}': '${i.clip}',`).join('\n')).replace(/20261218-(?:1|extra\d+)/g,'20261218-extra'+(offset+count));fs.writeFileSync('exercise-loop-videos.js',source);
let index=fs.readFileSync('index.html','utf8');index=index.replace(/exercise-loop-videos\.js\?v=[^"']+/g,'exercise-loop-videos.js?v=20261218-extra'+(offset+count));fs.writeFileSync('index.html',index);
let sw=fs.readFileSync('sw.js','utf8');sw=sw.replace(/const CACHE_NAME = '[^']+';/,`const CACHE_NAME = 'refit-shell-v${203+Math.floor(offset/10)}-extra${offset+count}-loops-20261218';`).replace(/exercise-loop-videos\.js\?v=[^']+/g,'exercise-loop-videos.js?v=20261218-extra'+(offset+count));fs.writeFileSync('sw.js',sw);
const mapped=new Set([...source.matchAll(/^    '([^']+)': '([^']+)',/gm)].map(m=>m[1]));
const all=batch.items.filter(i=>mapped.has(i.name));
const cards=all.map(i=>`<article class="exercise" data-name="${i.name}"><span class="exercise-sketch-tile"></span><div><strong>${i.name}</strong><small>${i.id}</small><button type="button" data-pose="${i.name}">자세 보기</button></div></article>`).join('\n');
let html=fs.readFileSync('docs/exercise-loop-review-20261218.html','utf8');
html=html.replace(/<div id="exerciseList">[\s\S]*?<\/div><\/main>/,'<div id="exerciseList">'+cards+'</div></main>').replace('오늘 추가한 운동 10종목',`추가50종목 · 검수된 ${all.length}종목`).replace(/exercise-loop-videos\.js\?v=[^"']+/g,'exercise-loop-videos.js?v=20261218-extra'+(offset+count));
fs.writeFileSync('docs/exercise-loop-review-20261218-extra50.html',html);
console.log({mapped:all.length,uniqueClips:new Set([...source.matchAll(/^    '([^']+)': '([^']+)',/gm)].map(m=>m[2])).size});
