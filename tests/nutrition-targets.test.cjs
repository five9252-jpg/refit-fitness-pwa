const test=require('node:test');
const assert=require('node:assert/strict');
const N=require('../nutrition-targets.js');
test('latest valid metrics independently override profile, future and missing values do not',()=>{
 const result=N.targets({weight:70,bmr:1500,days:3},'maintain',[
 {date:'2026-11-01',weight:72,bmr:1600},{date:'2026-11-03',weight:71,bmr:null},
 {date:'2026-11-30',weight:90,bmr:2200},{date:'2026-02-30',weight:100,bmr:3000}],{today:'2026-11-21'});
 assert.equal(result.weight,71);assert.equal(result.bmr,1600);assert.equal(result.sourceDates.weight,'2026-11-03');assert.equal(result.sourceDates.bmr,'2026-11-01');
 assert.equal(result.kcal,2450);assert.match(result.reason,/자동 증감은 하지 않습니다/);
});
test('absent profile data gives no fabricated goal',()=>{assert.equal(N.targets({weight:70}),null);});
test('trend requires at least three distinct dates spanning two weeks and never changes kcal',()=>{
 const history=[{date:'2026-11-01',weight:75},{date:'2026-11-08',weight:74},{date:'2026-11-15',weight:73}];
 const result=N.targets({weight:75,bmr:1500},'maintain',history,{today:'2026-11-21'});
 assert.equal(result.trend.changeKg,-2);assert.equal(result.trend.measurements,3);
 assert.equal(result.kcal,N.targets({weight:73,bmr:1500},'maintain').kcal);
 assert.equal(N.targets({weight:75,bmr:1500},'maintain',history.slice(1),{today:'2026-11-21'}).trend,null);
});
test('DB grams scale per-100g nutrients and missing values stay unknown',()=>{
 const actual=N.sumFoods([{grams:150,food:{kcal:100,protein:10,carbs:20,fat:0}},{grams:50,food:{kcal:200,protein:5,carbs:0,fat:5}}]);
 assert.equal(actual.kcal,250);assert.equal(actual.protein,17.5);assert.equal(actual.fat,2.5);
 assert.equal(N.sumFoods([{grams:100,food:{kcal:null}}]).kcal,null);assert.equal(N.sumFoods([]).kcal,null);
});
test('allocation preserves fixed meals and scales only verified unlocked meals without mutating input',()=>{
 const day={planned:[true,false,false],foods:[[{grams:100,food:{kcal:600}}],[{grams:100,food:{kcal:300}}],[{grams:100,food:{kcal:300}}]]};
 const result=N.allocateDay(day,1800);assert.equal(result.day.foods[0][0].grams,100);assert.equal(result.day.foods[1][0].grams,200);assert.equal(day.foods[1][0].grams,100);assert.equal(result.difference,0);
 assert.equal(N.allocateDay({planned:[false,false,false],foods:[[],[],[]]},1800).changed,false);
 assert.equal(N.allocateDay(day,500).changed,false);
 assert.equal(N.allocateDay(day,4000).limited,true);
});

test('guest or signed-out null profile has no fabricated target and does not throw',()=>{assert.equal(N.targets(null),null);assert.equal(N.targets(undefined),null);});
