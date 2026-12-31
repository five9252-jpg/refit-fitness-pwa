const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
test('direct journal persistence does not depend on PDF/canvas rendering',async()=>{
 const s=fs.readFileSync('direct-clients.js','utf8'),start=s.indexOf('let saving=false;async function save()'),end=s.indexOf('footer.querySelector(\'[data-save]\').onclick',start);
 let writes=0;const msg={textContent:'',scrollIntoView(){}},d={dataset:{dirty:'true'}},f={inert:false},record={updated_at:'v2',ink_pages:[]};
 const context={root:{},f,d,footer:{querySelectorAll:()=>[]},pendingStroke:null,collect:()=>({}),ink:[],version:'v1',store:()=>({saveLesson:async()=>{writes++;return record;}}),o:{},c:{id:'sample'},id:'lesson',active:()=>true,status:(n,t)=>n.textContent=t,msg,onSaved(){},R:{pages:async()=>{throw Error('canvas unavailable');}}};
 vm.runInNewContext(s.slice(start,end)+';this.runSave=save;',context);assert.equal(await context.runSave(),record);assert.equal(writes,1);assert.equal(d.dataset.dirty,undefined);assert.match(msg.textContent,/저장했/);assert.equal(f.inert,false);
});
test('failed direct journal write retains draft and does not return a saved record',async()=>{
 const s=fs.readFileSync('direct-clients.js','utf8'),start=s.indexOf('let saving=false;async function save()'),end=s.indexOf('footer.querySelector(\'[data-save]\').onclick',start),d={dataset:{dirty:'true'}},msg={scrollIntoView(){}};
 const context={f:{querySelector:()=>null},d,footer:{querySelectorAll:()=>[]},pendingStroke:null,collect:()=>({}),ink:[],version:'v1',store:()=>({saveLesson:async()=>{throw Error('offline');}}),o:{},c:{id:'sample'},id:'lesson',active:()=>true,status:(n,t)=>n.textContent=t,msg};
 vm.runInNewContext(s.slice(start,end)+';this.runSave=save;',context);assert.equal(await context.runSave(),null);assert.equal(d.dataset.dirty,'true');assert.match(msg.textContent,/offline/);
});
function workout(rows){
 const source=fs.readFileSync('routine-by-part.js','utf8'),start=source.indexOf('let savingWorkout=false;'),end=source.indexOf("document.getElementById('homeFree').addEventListener",start);let saved=[],messages=[],release;
 const fields=rows.map(([w,r],i)=>({dataset:{setNumber:String(i+1)},querySelector:s=>s==='[data-set-reps]'?{value:r,focus(){}}:{checked:false,focus(){}},w}));
 const ex={name:'샘플 운동',equipment:'덤벨'},exercise={dataset:{name:ex.name},querySelectorAll:()=>fields,querySelector:()=>null};
 const state={logs:[],profile:{name:'샘플'},onboardingSkipped:true},button={},window={getPlan:()=>({split:'팔'}),getCurrentRoutine:()=>[ex],toast:t=>messages.push(t),commitState:n=>{saved.push(n.logs.at(-1));return true;},savePendingPhotos:()=>new Promise(r=>release=()=>r({ids:[]})),clearPendingPhotos(){},renderPlan(){},dispatchEvent(){}};
 const document={getElementById:id=>id==='saveWorkout'?button:{value:''},querySelectorAll:()=>[exercise],querySelector:()=>null};
 vm.runInNewContext(source.slice(start,end),{window,document,state:()=>state,setValue:s=>s.w,today:()=> '2026-12-21',draft:{clear(){}},CustomEvent:class{},Date,Math,Number});
 return {run:()=>button.onclick(),release:()=>release(),saved,messages};
}
test('personal workout skips trailing carry-forward weight and prevents concurrent duplicate save',async()=>{
 const x=workout([['22.5','12'],['22.5','']]),first=x.run();await x.run();x.release();await first;
 assert.equal(x.saved.length,1);assert.equal(x.saved[0].items[0].setDetails.length,1);assert.equal(x.saved[0].items[0].setDetails[0].weight,22.5);
});
test('personal workout keeps validation for different partial weights and invalid reps',async()=>{
 for(const rows of [[['22.5','12'],['30','']],[['0','0']],[['','10']]]){const x=workout(rows);await x.run();assert.equal(x.saved.length,0);assert.ok(x.messages.length);}
});
test('manual workout opens the new saved record only after success; failed saves keep the editor',async()=>{
 const s=fs.readFileSync('workout-enhancements.js','utf8'),source=s.slice(s.indexOf('/* Manual workout saves'));
 let logs=[],opened=[],persist=true,isOpen=true;
 const button={dataset:{},onclick:async()=>{if(persist){logs.push({id:'new'});isOpen=false;}}};
 const window={addEventListener(){},RefitAccountBridge:{getState:()=>({logs})},PacefitShowWorkoutSummary:id=>{opened.push(id);return true;}};
 const document={readyState:'complete',getElementById:id=>id==='saveManual'?button:{classList:{contains:()=>isOpen}}};
 vm.runInNewContext(source,{window,document,Set});await button.onclick();assert.deepEqual(opened,['new']);
 persist=false;isOpen=true;opened=[];await button.onclick();assert.deepEqual(opened,[]);assert.equal(isOpen,true);assert.equal(button.disabled,false);
});
