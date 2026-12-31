const test=require('node:test');const assert=require('node:assert/strict');const vm=require('node:vm');const fs=require('node:fs');
function setup(){const saved=new Map(),events={},nodes=new Map();function node(id){if(!nodes.has(id))nodes.set(id,{value:'',checked:false,innerHTML:'',textContent:'',dataset:{},style:{},classList:{add(){},remove(){},contains(){return false;}},setAttribute(){},addEventListener(type,fn){events[id+':'+type]=fn;},focus(){},reset(){},append(){},querySelectorAll(){return [];},querySelector(){return null;}});return nodes.get(id);}
 const window={addEventListener(type,fn){events[type]=fn;},dispatchEvent(){},REFIT_CONFIG:{features:{}},RefitAccountBridge:{getState:()=>({profile:{}})}};
 const context={window,document:{getElementById:node,querySelectorAll:()=>[],addEventListener(type,fn){events['document:'+type]=fn;},createElement:()=>node('created'),body:{append(){}}},localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)},Date,JSON,Number,String,Event:class{},URL:{revokeObjectURL(){},createObjectURL(){return "blob:test";}},setTimeout(){},clearTimeout(){},crypto:{randomUUID:()=> 'test-id'}};
 vm.runInNewContext(fs.readFileSync('nutrition-targets.js','utf8'),context);
 vm.runInNewContext(fs.readFileSync('diet-journal.js','utf8'),context);return {saved,events,node,window,context};}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('planned meal recording preserves source volume and nutrition',async()=>{
 const h=setup();h.window.RefitAccountSession=session('A');await h.events['refit:session-ready']({});await tick();
 h.window.PacefitDietPlan={getMeal:()=> '시험 우유',getMealDetails:()=>({foods:[{amount:200,food:{name:'시험 우유',unit:'ml',kcal:60,protein:3,carbs:5,fat:3}}]})};
 const button={dataset:{planRecord:'아침'},disabled:false};
 await h.events['document:click']({target:{closest:s=>s==='[data-plan-record]'?button:null}});
 const record=JSON.parse(h.saved.get('pacefitDietJournalV2:A'))[0];
 assert.equal(record.nutrients.kcal,120);assert.equal(record.nutrients.items[0].unit,'ml');
 assert.equal(record.nutrients.items[0].amount,200);assert.equal(record.amount,null);
});
test('volume food selection records ml and its scaled nutrition, not grams',async()=>{
 const h=setup();h.window.RefitAccountSession=session('A');await h.events['refit:session-ready']({});await tick();
 h.node('dietSearchResults')._foods=[{code:'TEST',name:'시험 음료',unit:'ml',kcal:60,protein:3,carbs:5,fat:3}];
 const click=async(selector,data={})=>h.events['document:click']({target:{closest:s=>s===selector?{dataset:data}:null}});
 await click('[data-food-index]',{foodIndex:'0'});
 assert.match(h.node('dietAmountLabel').textContent,/ml/);
 h.node('dietAmount').value='250';await click('#dietAddFood');
 assert.match(h.node('dietDraftFoods').innerHTML,/250ml/);
 h.node('dietNote').value='';h.node('dietMeal').value='아침';
 await h.events['dietForm:submit']({preventDefault(){}});
 const rows=JSON.parse(h.saved.get('pacefitDietJournalV2:A'));
 assert.equal(rows[0].nutrients.items[0].unit,'ml');
 assert.equal(rows[0].nutrients.items[0].amount,250);
 assert.equal(rows[0].nutrients.kcal,150);
 assert.equal(rows[0].amount,null);
});
function session(id,promise=Promise.resolve({data:null})){return {user:{id},client:{from(){return {select(){return this;},eq(){return this;},maybeSingle(){return promise;}}}}};}
test('diet history isolates account and guest records; legacy unowned data stays unchanged',async()=>{const h=setup(),date='2026-11-21';h.saved.set('pacefitDietJournalV2',JSON.stringify([{date,food:'legacy'}]));h.saved.set('pacefitDietJournalV2:A',JSON.stringify([{date,food:'A only'}]));h.saved.set('pacefitDietJournalV2:B',JSON.stringify([{date,food:'B only'}]));h.window.RefitAccountSession=session('A');await h.events['refit:session-ready']({});await tick();assert.equal((await h.window.RefitDietJournal.history(date,date))[0].food,'A only');h.window.RefitAccountSession=session('B');await h.events['refit:session-ready']({});await tick();assert.equal((await h.window.RefitDietJournal.history(date,date))[0].food,'B only');h.events['refit:session-ended']();await tick();assert.equal((await h.window.RefitDietJournal.history(date,date)).length,0);assert.match(h.saved.get('pacefitDietJournalV2'),/legacy/);});
test('late consent response cannot enable storage on the next account and pending submission is blocked',async()=>{const h=setup();let resolve;const pending=new Promise(r=>resolve=r);h.window.RefitAccountSession=session('A',pending);h.events['refit:session-ready']({});await h.events['dietForm:submit']({preventDefault(){}});assert.equal(h.saved.has('pacefitDietJournalV2:A'),false);h.window.RefitAccountSession=session('B');await h.events['refit:session-ready']({});await tick();resolve({data:{server_storage:true,ai_photo_analysis:true}});await tick();assert.equal(JSON.parse(h.saved.get('pacefitDietConsentV1:B')).server,false);assert.equal(JSON.parse(h.saved.get('pacefitDietConsentV1:A')).server,false);});
test('explicit local deletion affects only current account and preserves legacy/other accounts',async()=>{const h=setup();h.saved.set('pacefitDietJournalV2','[1]');h.saved.set('pacefitDietJournalV1','[2]');h.saved.set('pacefitDietJournalV2:B','[3]');h.window.RefitAccountSession=session('A');await h.events['refit:session-ready']({});await tick();await h.window.RefitDietJournal.clearLocal();assert.equal(h.saved.get('pacefitDietJournalV2'),'[1]');assert.equal(h.saved.get('pacefitDietJournalV1'),'[2]');assert.equal(h.saved.get('pacefitDietJournalV2:B'),'[3]');});

test('photo preparation in flight cannot save its draft into a newly active account',async()=>{const h=setup();h.window.RefitAccountSession=session('A');await h.events['refit:session-ready']({});await tick();let resume;h.window.createImageBitmap=true;h.context.createImageBitmap=()=>new Promise(r=>resume=r);h.node('dietPhoto').files=[{type:'image/jpeg'}];h.events['dietPhoto:change']();h.node('dietNote').value='A private draft';const saving=h.events['dietForm:submit']({preventDefault(){}});await tick();h.window.RefitAccountSession=session('B');await h.events['refit:session-ready']({});await tick();resume({width:100,height:100});await saving;assert.equal(h.saved.has('pacefitDietJournalV2:B'),false);assert.equal(h.saved.has('pacefitDietJournalV2:A'),false);});

test('diet goal uses shared calculations and latest dated body metrics',()=>{const h=setup();h.window.RefitAccountBridge.getState=()=>({profile:{nutritionActivity:'low',weight:70,bmr:1400,days:3,goal:'감량'},bodyMetricsV1:[{date:'2020-01-01',weight:80,bmr:1600},{date:'2021-02-03',weight:78,bmr:1550}]});const target=h.window.RefitDietJournal.goalTargets();assert.equal(target.weight,78);assert.equal(target.bmr,1550);assert.equal(target.goal,'loss');assert.equal(target.sourceDates.weight,'2021-02-03');h.events['refit:state-updated']();assert.match(h.node('nutritionTargetCards').innerHTML,/계산 기준·자료 날짜 보기/);assert.match(h.node('nutritionTargetCards').innerHTML,/2021-02-03/);});