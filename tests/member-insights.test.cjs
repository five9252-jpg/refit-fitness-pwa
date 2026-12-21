const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const I=require('../member-insights.js');
test('actual per-set weight/repetition changes determine all totals',()=>{
  const log={items:[{sets:3,weight:100,reps:100,setDetails:[{weight:30,reps:10},{weight:35,reps:8},{weight:30,reps:9}]},{sets:2,weight:20,reps:12}]};
  assert.deepEqual(I.totals(log),{sets:5,reps:51,weights:135,volume:1330});
});
test('invalid sets cannot inflate totals',()=>{
  assert.deepEqual(I.totals({items:[{sets:999,weight:-1,reps:12},{setDetails:[{weight:10,reps:NaN},{weight:20,reps:3.4}]}]}),{sets:0,reps:0,weights:0,volume:0});
});
test('saved timed calories take priority and missing time is never fabricated',()=>{
  const log={items:[{sets:3,weight:20,reps:10}],effort:'적당했어요'};
  assert.equal(I.calories({...log,strengthMinutes:30,calorieEstimate:{kcal:250}},{weight:70}).kcal,250);
  assert.equal(I.calories(log,{}).kcal,null);
  assert.equal(I.calories(log,{weight:70}).approximate,false);
  assert.match(I.calories(log,{weight:70}).label,/시간 미기록/);
  assert.equal(I.calories({...log,strengthMinutes:40},{weight:70}).kcal,170);
});
test('nutrition needs both shared weight and BMR; valid goals produce comparable values',()=>{
  assert.equal(I.nutrition({weight:70,bmr:null}),null);
  const loss=I.nutrition({weight:70,bmr:1550,days:3,nutritionActivity:'low'},'loss'),maintain=I.nutrition({weight:70,bmr:1550,days:3,nutritionActivity:'low'},'maintain');
  assert.equal(maintain.kcal-loss.kcal,300);assert.equal(loss.protein,93);
});
test('diet uses exercise-independent daily totals, icons, and latest date first',()=>{
  const html=I.dietMarkup([{entry_date:'2026-11-13',food_name:'연어',meal:'저녁',nutrients:{kcal:300,protein:20,carbs:10,fat:15}},{entry_date:'2026-11-14',food_name:'오트밀',meal:'아침',nutrients:{kcal:400,protein:20,carbs:60,fat:8}}],{weight:70,bmr:1500});
  assert.ok(html.indexOf('<h4>2026-11-14')<html.indexOf('<h4>2026-11-13'));
  assert.match(html,/섭취 400 kcal/);assert.match(html,/권장 참고/);assert.match(html,/assets\/diet\/seafood-clay.png/);
});
test('missing nutrients are labeled rather than silently treated as zero',()=>{
  const html=I.dietMarkup([{entry_date:'2026-11-14',food_name:'직접 입력',nutrients:{}}],{});
  assert.match(html,/일부 성분 정보 없음/);assert.match(html,/섭취 — kcal/);
});
test('nutrition shows explicit target percentages beside progress',()=>{
  const html=I.dietMarkup([{entry_date:'2026-11-14',food_name:'사과',meal:'간식',nutrients:{kcal:120,carbs:30,protein:1,fat:0}}],{weight:70,bmr:1500,days:3,nutritionActivity:'low'});
  assert.match(html,/목표 대비 \d+%/);
  assert.match(html,/<progress max="100"/);
});
test('monthly overview groups shared profile, workout, diet and pose records',()=>{
  const html=I.monthlyOverview([{date:'2026-11-14',items:[{sets:2,weight:20,reps:10}]}],[{entry_date:'2026-11-14',nutrients:{kcal:500}}],[{created_at:'2026-11-14T10:00:00Z'}],[{id:'a',date:'2026-11-01',weight:70},{id:'b',date:'2026-11-14',weight:69}],{name:'테스트'});
  assert.match(html,/2026년 11월/);
  assert.match(html,/월내 변화 -1 kg/);
  assert.match(html,/1회 · 400 kg·회/);
  assert.match(html,/1일 · 1건/);
  assert.match(html,/자세<\/small><strong>1건/);
});
test('date history retains separate dates and validates physical ranges',()=>{
  const rows=I.cleanMetrics([{id:'a',date:'2026-11-12',weight:70,bmr:1500},{id:'b',date:'2026-11-14',weight:69,bmr:1490},{id:'c',date:'2026-02-30',weight:90},{id:'d',date:'2026-11-14',weight:999}], '2026-11-16');
  assert.deepEqual(rows.map(row=>row.id),['b','a']);
  assert.match(I.historyMarkup(rows,'weight',{weight:69}),/이전 대비 -1 kg/);
  assert.match(I.historyMarkup(rows,'weight',null),/체중 변화 목록/);
});
const report={id:'r1',ownerId:'u1',date:'2026-11-14',image:'data:image/jpeg;base64,YWJj',name:'검사표',shareWithTrainer:true,acceptedAt:'2026-11-14T00:00:00Z'};
test('reports require matching owner, explicit per-image sharing and a JPEG data URL',()=>{
  assert.equal(I.cleanReports([report],'u1').length,1);
  assert.equal(I.cleanReports([report],'u2').length,0);
  assert.equal(I.cleanReports([{...report,shareWithTrainer:false}],'u1').length,0);
  assert.equal(I.cleanReports([{...report,image:'data:image/svg+xml,<svg onload=bad()>'}],'u1').length,0);
  assert.equal(I.cleanReports([{...report,image:'https://evil.invalid/x.jpg'}],'u1').length,0);
  assert.equal(I.cleanReports([{...report,image:'data:image/jpeg;base64,'+'A'.repeat(250000)}],'u1').length,0);
});
test('body cloud fields are removed without exercise consent and in sample mode',()=>{
  const state={bodyMetricsV1:[{id:'m1',date:'2026-11-14',weight:70}],sharedBodyReportsV1:[report]};
  assert.deepEqual(I.cloudBodyFields(state,false,'u1'),{bodyMetricsV1:[],sharedBodyReportsV1:[]});
  assert.deepEqual(I.cloudBodyFields({...state,demo:true},true,'u1'),{bodyMetricsV1:[],sharedBodyReportsV1:[]});
  assert.equal(I.cloudBodyFields(state,true,'u2').sharedBodyReportsV1.length,0);
  assert.equal(I.cloudBodyFields(state,true,'u1').sharedBodyReportsV1.length,1);
});
test('actual account serialization enforces body-data consent before upsert',()=>{
  const source=fs.readFileSync(require('node:path').join(__dirname,'../account.js'),'utf8');
  const fn=source.slice(source.indexOf('  function cloudPayload()'),source.indexOf('  function scheduleSync()'));
  const context={bridge:{getState:()=>({demo:false,profile:{name:'샘플',weight:70},logs:[],bodyMetricsV1:[{id:'x',date:'2026-11-14',weight:70}],sharedBodyReportsV1:[report]})},window:{PacefitMemberInsights:I},currentUser:{id:'u1'},cloudExerciseConsent:false};
  vm.runInNewContext(fn+'; result=cloudPayload();',context);
  assert.equal(context.result.bodyMetricsV1.length,0);assert.equal(context.result.sharedBodyReportsV1.length,0);
  context.cloudExerciseConsent=true;vm.runInNewContext('result=cloudPayload();',context);assert.equal(context.result.sharedBodyReportsV1.length,1);
});
test('malicious display strings stay escaped in workout, diet, and report markup',()=>{
  const html=I.workoutLogs([{id:'x"',date:'2026-11-14',title:'<script>bad()</script>',items:[{name:'<img onerror=bad()>',weight:20,sets:1,reps:10}]}],{weight:70});
  assert.equal(html.includes('<script>'),false);assert.equal(html.includes('<img onerror='),false);
  assert.match(I.reportsMarkup([{...report,name:'<svg onload=bad()>'}],'u1'),/&lt;svg/);
});
test('missing workout timestamp is shown as unknown, not made up',()=>{
  assert.match(I.workoutLogs([{id:'a',date:'2026-11-14',items:[]}]),/기록 시각 미입력/);
  assert.match(I.workoutLogs([{id:'a',date:'2026-11-14',loggedAt:'2026-11-14T00:30:00Z',items:[]}]),/09:30/);
});

