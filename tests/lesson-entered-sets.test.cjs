const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('trainer.js','utf8'),window={};vm.runInNewContext(s.slice(s.indexOf('window.PacefitCollectLessonWorkout='),s.indexOf('window.PacefitKeepLessonCardVisible=')),{window});
function form(items){return{querySelectorAll:()=>items.map(item=>({querySelector:selector=>selector==='[name=exercise_name]'?{value:item.name||''}:selector==='[name=exercise_note]'?{value:item.note||''}:{checked:!!item.same},querySelectorAll:()=>item.sets.map(([weight,reps])=>({querySelector:selector=>({value:selector==='[name=set_weight]'?weight:reps})}))}))};}
test('all entered sets are collected with no completion controls; blank rows excluded',()=>{
 const result=window.PacefitCollectLessonWorkout(form([{name:'벤치프레스',sets:[['100','12'],['120','12'],['120','12'],['','']]}]));assert.equal(result[0].sets.length,3);assert.equal(result[0].sets[2].weight,120);
});
test('four performed sets save despite carried 22.5kg in next row and blank extra exercise',()=>{
 const r=window.PacefitCollectLessonWorkout(form([{name:'하이로우',sets:[['22.5','12'],['22.5','12'],['22.5','12'],['22.5','12'],['22.5','']]},{name:'',sets:[['','']]}]));
 assert.equal(r.length,1);assert.equal(r[0].sets.length,4);assert.equal(r[0].sets[3].weight,22.5);
});
test('different or solitary incomplete weights still require correction',()=>{
 assert.throws(()=>window.PacefitCollectLessonWorkout(form([{name:'스쿼트',sets:[['40','12'],['50','']]}])),/모두 채워/);
 assert.throws(()=>window.PacefitCollectLessonWorkout(form([{name:'스쿼트',sets:[['40','']]}])),/모두 채워/);
});
test('partial fields and unnamed entered exercises cannot silently disappear',()=>{
 assert.throws(()=>window.PacefitCollectLessonWorkout(form([{name:'스쿼트',sets:[['','12']]}])),/모두 채워/);
 assert.throws(()=>window.PacefitCollectLessonWorkout(form([{name:'',sets:[['40','12']]}])),/운동 이름/);
});
test('explicit zero bodyweight accepted; bad reps rejected; same-weight trailing prefill excluded',()=>{
 assert.equal(window.PacefitCollectLessonWorkout(form([{name:'풀업',sets:[['0','8']]}]))[0].sets[0].weight,0);
 assert.throws(()=>window.PacefitCollectLessonWorkout(form([{name:'풀업',sets:[['0','0']]}])),/모두 채워/);
 const r=window.PacefitCollectLessonWorkout(form([{name:'벤치프레스',same:true,sets:[['40','12'],['40','']]}]));assert.equal(r[0].sets.length,1);
});