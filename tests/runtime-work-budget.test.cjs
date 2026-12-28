const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function harness(){
 let reads=0;const listeners={},observers=[];const make=()=>{const title={textContent:'샘플'},status={textContent:'30세트 입력'},toggle={setAttribute(){}},body={hidden:false},name={value:'샘플'},rows=Array.from({length:30},(_,i)=>{const weight={value:'40'},reps={value:'12'},small={textContent:String(i+1)};return{querySelector(s){if(s==='small')return small;reads++;return s==='[name=set_weight]'?weight:reps}}});
 return{isConnected:true,classList:{toggle(){}},querySelector(s){return s==='[name=exercise_name]'?name:s==='[data-card-toggle] strong'?title:s==='[data-card-toggle] span'?status:s==='[data-card-toggle]'?toggle:s==='.class-card-body'?body:null},querySelectorAll(){return rows}}};
 const cards=Array.from({length:30},make),list={querySelectorAll:()=>cards,contains:c=>cards.includes(c)},form={querySelector:()=>list,addEventListener:(k,v)=>listeners[k]=v},window={PacefitKeepLessonCardVisible:(e,f)=>f()};
 const src=fs.readFileSync('trainer.js','utf8');vm.runInNewContext(src.slice(src.indexOf('window.PacefitMountLessonCards=')),{window,queueMicrotask:f=>f(),MutationObserver:class{constructor(f){observers.push(f)}observe(){}disconnect(){}},document:{}});window.PacefitMountLessonCards(form,{loadHistory:async()=>null,appendSet(){}});reads=0;
 return{cards,list,listeners,observers,read:()=>reads,reset(){reads=0}};
}
test('30 edits in a 900-set journal inspect at most the changed 30-set card per edit',()=>{const h=harness(),target={name:'set_weight',closest:s=>s==='.class-set-row'?{classList:{add(){},remove(){}}}:h.cards[0]};for(let i=0;i<30;i++)h.listeners.input({target});assert.equal(h.read(),1800);h.reset();h.listeners.focusin({target});assert.equal(h.read(),60);});
test('own status text causes no recursive scans; row changes refresh one card only',()=>{const h=harness();h.observers[0]([{target:{nodeType:1,matches:()=>false},addedNodes:[]}]);assert.equal(h.read(),0);h.observers[0]([{target:{nodeType:1,matches:()=>true,closest:()=>h.cards[2]},addedNodes:[]}]);assert.equal(h.read(),60);});

test('personal wheel reads constant geometry for 601 options and picks the centered value',()=>{
 const src=fs.readFileSync('workout-focus.js','utf8'),a=src.indexOf('  function pickFromScroll()'),b=src.indexOf('  function applyPicker()',a);let geometry=0,selected;
 const first={get offsetTop(){geometry++;return 0},get offsetHeight(){geometry++;return 48},get clientHeight(){geometry++;return 48},nextElementSibling:{get offsetTop(){geometry++;return 48}}};
 const children=Array.from({length:601},(_,i)=>({dataset:{value:String(i*.5)},setAttribute(k,v){if(v==='true')selected=i}}));
 const wheel={scrollTop:48*100-105+24,clientHeight:210,firstElementChild:first,children,get offsetTop(){geometry++;return 0},querySelector(){return null}};
 const c={wheel,direct:{value:''},pickerValue:0,wheelOwnsValue:true,dialog:{hidden:false},pickerInput:{}};vm.runInNewContext(src.slice(a,b)+';pickFromScroll();',c);assert.equal(selected,100);assert.equal(c.direct.value,'50');assert.ok(geometry<=6,'must not read 601 row positions');
 wheel.scrollTop=1e7;vm.runInNewContext('pickFromScroll()',c);assert.equal(selected,600);
});


test('focus highlight changes only the previous and current set',()=>{
 const h=harness(),calls=[];
 const row=n=>({classList:{add:c=>calls.push(`add:${n}:${c}`),remove:c=>calls.push(`remove:${n}:${c}`)}}),a=row('a'),b=row('b');
 const focus=r=>h.listeners.focusin({target:{closest:s=>s==='.class-set-row'?r:h.cards[0]}});
 focus(a);focus(a);focus(b);assert.deepEqual(calls,['add:a:class-set-current','remove:a:class-set-current','add:b:class-set-current']);
});
test('readonly number fields retain their existing Enter picker behavior',()=>{
 const h=harness();let intercepted=false;
 h.listeners.keydown({key:'Enter',target:{readOnly:true,matches:()=>true},preventDefault(){intercepted=true},stopPropagation(){intercepted=true}});
 assert.equal(intercepted,false);
});
