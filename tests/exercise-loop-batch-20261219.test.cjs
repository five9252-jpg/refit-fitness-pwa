const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const b=require('../docs/exercise-loop-batch-20261219.json'),lib=require('../data/burnfit-library.json').exercises,s=fs.readFileSync('exercise-loop-videos.js','utf8');
const maps=[...s.matchAll(/^    '([^']+)': '([^']+)',/gm)].map(x=>({name:x[1],clip:x[2]}));
test('explicit new batch batch has ten unique catalog entries and clip IDs',()=>{assert.equal(b.items.length,10);assert.equal(new Set(b.items.map(i=>i.id)).size,10);assert.equal(new Set(b.items.map(i=>i.clip)).size,10);for(const i of b.items)assert.ok(lib.some(x=>x.id===i.id&&x.name===i.name));});
test('every mapped extra asset has a complete faststart MP4, poster and reviewed source',()=>{for(const i of b.items.filter(i=>maps.some(m=>m.name===i.name))){const base='assets/exercises/videos/pacefit-'+i.clip;for(const suffix of ['-sprite.png','-poster.jpg','-loop.mp4'])assert.ok(fs.statSync(base+suffix).size>1000);const v=fs.readFileSync(base+'-loop.mp4');let at=0,types=[];while(at+8<=v.length){const size=v.readUInt32BE(at);assert.ok(size>=8);types.push(v.toString('ascii',at+4,at+8));at+=size;}assert.equal(at,v.length);assert.ok(types.includes('ftyp'));assert.ok(types.indexOf('moov')<types.indexOf('mdat'));assert.ok(maps.some(m=>m.name===i.name&&m.clip===i.clip));}});
test('new distinct assets do not share an existing clip by mistake',()=>{for(const i of b.items){const others=maps.filter(m=>m.clip===i.clip&&m.name!==i.name);assert.equal(others.length,0);}});


