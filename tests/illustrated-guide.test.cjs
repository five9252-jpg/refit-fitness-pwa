const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..');
const G=require(path.join(root,'sprout-guide.js'));
const storage=()=>{const m=new Map();return{getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),m};};
test('personal and trainer guide content preserve their distinct practical workflows',()=>{
 assert.equal(G.slides.personal.length,4);assert.equal(G.slides.trainer.length,5);
 assert.match(G.slides.personal[0].title,/운동·식단·데이터/);assert.match(G.slides.personal[2].title,/먹었/);assert.match(G.slides.personal[3].title,/기록/);
 const trainer=JSON.stringify(G.slides.trainer);for(const word of ['직접 등록','일정 복사','같은 무게','지난 세트 복사','완료 체크','필기','서명','PDF'])assert.ok(trainer.includes(word),word);
});
test('first-use completion is isolated by account and role and replay does not require clearing completion',()=>{
 const s=storage(),p=G.state(s);assert.equal(p.seen('a','personal'),false);p.mark('a','personal');assert.equal(p.seen('a','personal'),true);assert.equal(p.seen('a','trainer'),false);assert.equal(p.seen('b','personal'),false);
 const again=G.state(s);assert.equal(again.seen('a','personal'),true);assert.deepEqual([...s.m.values()],['seen']);
});
test('blocked localStorage does not break the guide or reopen a completed guide in this session',()=>{
 const p=G.state({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});assert.equal(p.seen('a','trainer'),false);p.mark('a','trainer');assert.equal(p.seen('a','trainer'),true);assert.equal(p.seen('b','trainer'),false);assert.equal(p.seen('','personal'),true);
});
test('each step has a real local illustration, sample-label and readable coach cue',()=>{
 for(const s of Object.values(G.slides).flat()){assert.ok(s.title&&s.lead&&s.coach);assert.equal(s.points.length,3);const svg=fs.readFileSync(path.join(root,'assets/onboarding',s.art+'.svg'),'utf8');assert.match(svg,/안내용 예시/);assert.doesNotMatch(svg,/https?:\/\/(?!www.w3.org)/);}
});
