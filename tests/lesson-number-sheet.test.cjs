const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('trainer-workspace.js','utf8');const window={};vm.runInNewContext(source.slice(source.indexOf('/* Trainer numeric sheet:')),{window});const {valid,add}=window.PacefitLessonNumbers;
test('weight and reps accumulate independently, reset, clamp and preserve decimal increments',()=>{
 assert.equal(add(add('40',20,true),20,true),80);assert.equal(add('2.5',2.5,true),5);assert.equal(add('99',5,false),100);assert.equal(add('999',20,true),1000);assert.equal(add('40',0,true),0);assert.equal(add('',1,false),1);
});
test('apply rejects empty, out-of-range and fractional reps',()=>{
 assert.equal(valid('',true),false);assert.equal(valid('0',true),true);assert.equal(valid('0',false),false);assert.equal(valid('2.5',false),false);assert.equal(valid('2.5',true),true);assert.equal(valid('1001',true),false);assert.equal(valid('NaN',true),false);
});
test('sheet updates only the existing field through normal form events and never saves',()=>{
 const code=source.slice(source.indexOf('/* Trainer numeric sheet:'));
 assert.ok(code.includes("target.dispatchEvent(new Event('input'"));assert.ok(code.includes("target.dispatchEvent(new Event('change'"));assert.ok(code.includes('prior.focus({preventScroll:true})'));assert.ok(code.includes('priorPanel.scrollTop=savedScroll'));assert.ok(code.includes("input.readOnly=true"));assert.ok(!code.includes('.rpc('));assert.ok(!code.includes('.submit('));assert.ok(!code.includes('.requestSubmit('));
});

test('shared numeric sheet enforces set limit independently of repetition and weight',()=>{
 const {validKind}=window.PacefitLessonNumbers;
 assert.equal(validKind('30','sets'),true);assert.equal(validKind('31','sets'),false);
 assert.equal(validKind('100','reps'),true);assert.equal(validKind('100','sets'),false);
 assert.equal(validKind('0','weight'),true);assert.equal(validKind('0','sets'),false);
 assert.equal(validKind('2.5','weight'),true);assert.equal(validKind('2.5','sets'),false);
});
