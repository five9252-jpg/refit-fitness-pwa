const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('ot-anatomy.js','utf8'),ctx);const a=ctx.window.PacefitOTAnatomy;
test('explicit self-reported regions only; legacy generated health text remains visible',()=>{
 assert.deepEqual(Array.from(a.parse('불편한 부위: 어깨 · 불편한 부위: 무릎','불편한 부위')),['어깨','무릎']);
 assert.deepEqual(Array.from(a.parse('어깨가 아픔','불편한 부위')),[]);
 assert.deepEqual(Array.from(a.parse('근력 · 강화 희망 부위: 가슴, 등, 엉덩이','강화 희망 부위')),['가슴','등','엉덩이']);
});
test('unconsented health is excluded even when supplied in a stale row',()=>{
 const html=a.summary({goal:'체력',health_consent:false,health_note:'불편한 부위: 무릎 · PRIVATE_HEALTH'});
 assert.ok(!html.includes('PRIVATE_HEALTH'));assert.ok(!html.includes('불편 부위: 무릎'));assert.ok(html.includes('수집하지 않음'));
});
test('summary escapes content and separates strength from pain',()=>{
 const html=a.summary({goal:'강화 희망 부위: 등',health_consent:true,health_note:'불편한 부위: 무릎',preparation:{trainer_message:'<img src=x onerror=alert(1)>'}});
 assert.ok(html.includes('ot-anatomy strength'));assert.ok(html.includes('ot-anatomy pain'));
 assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img src=x'));
 assert.ok(html.includes('<details class="ot-answer-more">'));assert.ok(!html.includes('ot-answer-more" open'));
});
test('shared anatomy helper is identical in trainer entry point',()=>{
 assert.ok(fs.readFileSync('ot-intake.js','utf8').startsWith(fs.readFileSync('ot-anatomy.js','utf8')));
});
test('diagram has no marker circles or labels and paints selected areas only',()=>{
 const empty=a.figure([],'pain',true),selected=a.figure(['가슴','무릎'],'pain',true);
 assert.ok(empty.includes('<svg'));assert.ok(!empty.includes('ot-body-dot'));
 assert.equal((empty.match(/is-selected/g)||[]).length,0);
 assert.equal((selected.match(/is-selected/g)||[]).length,2);
 assert.equal((selected.match(/data-region=/g)||[]).length,14);
 assert.ok(!selected.includes('<circle'));assert.ok(!selected.includes('<text'));
});

