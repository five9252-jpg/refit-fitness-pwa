const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('pt-session-sheet.js','utf8'),window={PacefitMuscles:{'풀업':{main:'광배근',assist:'이두'},'오버헤드 프레스':{main:'어깨 앞·옆',assist:'삼두'}}};vm.runInNewContext(source,{window});const R=window.PacefitWorkoutReport;
const i=(name,w,r,n=1,equipment='')=>({name,equipment,sets:Array.from({length:n},()=>({weight:w,reps:r}))}),current={id:'now',at:'2026-12-20T05:00:00Z'};
test('most recent same exercise/equipment, strictly earlier, excludes current and future',()=>{const item=i('풀업',40,10);const h=[{id:'old',at:'2026-12-18T05:00:00Z',items:[item]},{id:'now',at:'2026-12-20T04:00:00Z',items:[item]},{id:'future',at:'2026-12-21T05:00:00Z',items:[item]},{id:'wrong',at:'2026-12-19T05:00:00Z',items:[i('풀업',80,1,1,'다른 머신')]}];assert.equal(R.previous(item,current,h).at,'2026-12-18T05:00:00Z');});
test('same-day chronological offsets compare by actual timestamp',()=>{const a=i('풀업',40,10);assert.ok(R.previous(a,current,[{id:'before',at:'2026-12-20T13:30:00+09:00',items:[a]}]));assert.equal(R.previous(a,current,[{id:'after',at:'2026-12-20T15:00:00+09:00',items:[a]}]),null);});
test('comparison describes reps and reduced sets without failure labels',()=>{const html=R.comparison(i('풀업',40,10,2),current,[{id:'old',at:'2026-12-19',items:[i('풀업',40,8,3)]}]);assert.match(html,/반복 2회 증가/);assert.match(html,/세트 수 1세트 감소/);assert.match(html,/첫 기록 세트 기준/);assert.doesNotMatch(html,/실패/);});
test('assisted load is explicitly assistance; mixed metrics never ranked',()=>{const html=R.comparison(i('어시스트 풀업 머신',60,8),current,[{id:'old',at:'2026-12-19',items:[i('어시스트 풀업 머신',80,10)]}]);assert.match(html,/보조중량 20kg 감소/);assert.match(html,/보조를 덜/);assert.match(html,/판정하지 않아요/);});
test('legacy setDetails preserved; blanks/invalid reps are not fabricated as zero sets',()=>{assert.equal(R.sets({setDetails:[{weight:10,reps:3},{weight:'',reps:4},{weight:4,reps:0}]}).length,1);assert.equal(R.sets({sets:3,weight:20,reps:8}).length,3);});
test('unknown muscle names stay unclassified and user strings escaped',()=>{const html=R.markup({...current,items:[i('<script>',40,10)],summary:'<img>'});assert.match(html,/부위 미분류/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);assert.doesNotMatch(html,/자극량 [0-9]/);});
test('known report highlights shoulder/back and clarifies assistance',()=>{const html=R.markup({...current,items:[i('스미스머신 오버헤드 프레스',40,20),i('어시스트 풀업 머신',80,1)]});assert.match(html,/주요 부위 어깨, 등/);assert.match(html,/보조중량 80kg/);assert.match(html,/실제 자극량/);});
test('history failure is not shown as first workout',()=>{assert.match(R.comparison(i('풀업',0,10),{...current,historyError:true},[]),/불러오지 못했어요/);});
test('member API projects no private notes and underlying journal RLS stays private',()=>{const sql=fs.readFileSync('supabase/member-workout-reports.sql','utf8');assert.doesNotMatch(sql,/j\.private_notes/);assert.match(sql,/s\.member_id=\(select auth\.uid\(\)\)/);assert.doesNotMatch(sql,/create policy.*on public\.trainer_lesson_journals/);assert.match(sql,/security invoker/);assert.match(sql,/starts_with\(file_name,'PACEFIT-PT-세션지-'/);});
test('PT completion still follows confirmed upload; personal reports only read archived copies',()=>{
 assert.ok(source.indexOf("update({status:'completed'})")>source.indexOf('await upload(o,blob,id,signedAt)'));
 assert.match(source,/if\(!savedCopy\)/);
 const personal=source.slice(source.indexOf('/* Personal reports'));
 assert.match(personal,/transaction\('copies','readonly'\)/);
 assert.match(personal,/r.owner===user&&r.logId===logId/);
 assert.doesNotMatch(personal,/data-sign-save|<canvas|readwrite|확인 서명/);
});
test('solo squat compares heaviest sets including warmups and preserves the corresponding reps',()=>{
 const now={...current,personal:true,items:[{name:'스쿼트',setDetails:[{weight:40,reps:10},{weight:100,reps:3},{weight:100,reps:5}]}],
 history:[{id:'before',at:'2026-12-18',items:[i('스쿼트',60,20)]}]};
 const html=R.markup(now);
 assert.match(html,/100kg × 5회/);
 assert.match(html,/60kg × 20회/);
 assert.match(html,/최고 중량 \+40kg/);
 assert.doesNotMatch(html,/반복 감소|첫 기록 세트 기준|하락/);
});
test('solo report separates elapsed and rest, keeps missing timing unknown',()=>{
 const show=values=>R.markup({...current,personal:true,items:[i('스쿼트',60,20)],...values});
 const timed=show({sessionTiming:{elapsedSeconds:2880,restSeconds:1110}});
 for(const duration of ['48분 0초','29분 30초','18분 30초'])assert.ok(timed.includes(duration));
 assert.match(show({strengthMinutes:15}),/15분 0초/);
 assert.match(show({sessionTiming:{elapsedSeconds:20,restSeconds:55}}),/휴식 시간 미기록/);
 assert.doesNotMatch(show({}),/0분 0초/);
 assert.match(show({sessionTiming:{elapsedSeconds:45,restSeconds:0}}),/0분 45초/);
});
