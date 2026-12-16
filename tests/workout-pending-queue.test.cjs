const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../workout-focus.js'),'utf8');
const helpers=source.slice(source.indexOf('  function nextExerciseIndex()'),source.indexOf("  const controls ="));
test('pull-up followed by incline inserted before it continues and finishes only after both',()=>{
 const ctx={items:[{dataset:{name:'incline'}},{dataset:{name:'pull-up'}}],exerciseIndex:1,finishedExercises:new Set(),phase:'set',stopRest(){}};
 ctx.rows=()=>ctx.items;ctx.currentRow=()=>ctx.items[ctx.exerciseIndex];vm.createContext(ctx);vm.runInContext(helpers,ctx);
 ctx.finishCurrentExercise();assert.equal(ctx.phase,'next');assert.equal(ctx.nextExerciseIndex(),0);
 ctx.exerciseIndex=0;ctx.finishCurrentExercise();assert.equal(ctx.phase,'finish');assert.equal(ctx.nextExerciseIndex(),-1);
 ctx.items.unshift({dataset:{name:'row'}});ctx.exerciseIndex=1;assert.equal(ctx.nextExerciseIndex(),0);
});
test('reordering finished exercises never returns them as the next exercise',()=>{
 const ctx={items:[{dataset:{name:'B'}},{dataset:{name:'A'}},{dataset:{name:'C'}}],exerciseIndex:2,finishedExercises:new Set(['A']),phase:'set',stopRest(){}};
 ctx.rows=()=>ctx.items;ctx.currentRow=()=>ctx.items[ctx.exerciseIndex];vm.createContext(ctx);vm.runInContext(helpers,ctx);
 ctx.finishCurrentExercise();assert.equal(ctx.nextExerciseIndex(),0);
});
