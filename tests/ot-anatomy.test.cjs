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
test('trainer summary uses images with values and a separate learning section',()=>{
 const html=a.summary({goal:'체력 기르기',experience:'처음',frequency:'주 1회',health_consent:false,preparation:{session_minutes:'40분',learn_exercises:['크런치','<script>']}});
 assert.ok(html.includes('experience-sprouts.png'));assert.ok(html.includes('schedule-icons.png'));
 assert.ok(html.includes('ot-goal-hero'));assert.ok(html.includes('ot-learning-card'));assert.ok(html.includes('40분'));
 assert.ok(html.includes('크런치'));assert.ok(!html.includes('<script>'));
 const entry=fs.readFileSync('ot-intake.js','utf8');
 assert.ok(entry.includes('<details class="ot-contact-fold">'));assert.ok(entry.includes('<details class="ot-management-fold">'));
 const inbox=fs.readFileSync('questionnaire-send.js','utf8');
 assert.ok(entry.includes('trainerRows(')&&inbox.includes("card.querySelector('[data-ot-edit]')")&&inbox.includes('form.before(box)'));
});

test('saved trainer answers show only selected areas with consent, retaining original notes',()=>{
 const source=fs.readFileSync('ot-intake.js','utf8');
 const start=source.indexOf('// Render saved answers'),end=source.indexOf('})();',start);
 vm.runInNewContext(source.slice(start,end+5),ctx);
 const row={goal:'강화 희망 부위: 등',health_consent:true,health_note:'불편한 부위: 무릎 · 불편한 부위: 무릎 · 메모 <script>',frequency:'주 2회'};
 const html=a.trainerSummary(row);
 assert.equal((html.match(/is-selected/g)||[]).length,2);
 assert.ok(html.includes('메모 &lt;script&gt;')&&html.includes('문진표 전체 답변 보기'));
 assert.ok(!a.trainerSummary({...row,health_consent:false}).includes('무릎'));
 assert.ok(!a.trainerSummary({health_consent:true,health_note:'무릎이 불편해요'}).includes('ot-anatomy'));
 assert.ok(source.includes('trainerSummary(r,false)')&&source.includes('trainerDetails(r)'));
 assert.ok(fs.readFileSync('questionnaire-send.js','utf8').includes('trainerSummary(a,showAuthor)'));
});
