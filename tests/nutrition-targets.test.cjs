const test=require('node:test');
const assert=require('node:assert/strict');
const N=require('../nutrition-targets.js');
test('latest valid metrics independently override profile, future and missing values do not',()=>{
 const result=N.targets({weight:70,nutritionActivity:'low',bmr:1500,days:3},'maintain',[
 {date:'2026-11-01',weight:72,bmr:1600},{date:'2026-11-03',weight:71,bmr:null},
 {date:'2026-11-30',weight:90,bmr:2200},{date:'2026-02-30',weight:100,bmr:3000}],{today:'2026-11-21'});
 assert.equal(result.weight,71);assert.equal(result.bmr,1600);assert.equal(result.sourceDates.weight,'2026-11-03');assert.equal(result.sourceDates.bmr,'2026-11-01');
 assert.equal(result.kcal,2250);assert.match(result.reason,/자동 증감은 하지 않습니다/);
});
test('absent profile data gives no fabricated goal',()=>{assert.equal(N.targets({weight:70}),null);});
test('trend requires at least three distinct dates spanning two weeks and never changes kcal',()=>{
 const history=[{date:'2026-11-01',weight:75},{date:'2026-11-08',weight:74},{date:'2026-11-15',weight:73}];
 const result=N.targets({weight:75,nutritionActivity:'low',bmr:1500},'maintain',history,{today:'2026-11-21'});
 assert.equal(result.trend.changeKg,-2);assert.equal(result.trend.measurements,3);
 assert.equal(result.kcal,N.targets({weight:73,nutritionActivity:'low',bmr:1500},'maintain').kcal);
 assert.equal(N.targets({weight:75,nutritionActivity:'low',bmr:1500},'maintain',history.slice(1),{today:'2026-11-21'}).trend,null);
});
test('DB grams scale per-100g nutrients and missing values stay unknown',()=>{
 const actual=N.sumFoods([{grams:150,food:{kcal:100,protein:10,carbs:20,fat:0}},{grams:50,food:{kcal:200,protein:5,carbs:0,fat:5}}]);
 assert.equal(actual.kcal,250);assert.equal(actual.protein,17.5);assert.equal(actual.fat,2.5);
 assert.equal(N.sumFoods([{grams:100,food:{kcal:null}}]).kcal,null);assert.equal(N.sumFoods([]).kcal,null);
});
test('allocation preserves fixed meals and scales only verified unlocked meals without mutating input',()=>{
 const day={planned:[true,false,false],foods:[[{grams:100,food:{kcal:600}}],[{grams:100,food:{kcal:300}}],[{grams:100,food:{kcal:300}}]]};
 const result=N.allocateDay(day,1800);assert.equal(result.day.foods[0][0].grams,100);assert.equal(result.day.foods[1][0].grams,100);assert.equal(day.foods[1][0].grams,100);assert.equal(result.difference,600);
 assert.equal(N.allocateDay({planned:[false,false,false],foods:[[],[],[]]},1800).changed,false);
 assert.equal(N.allocateDay(day,500).changed,false);
 assert.equal(N.allocateDay(day,4000).limited,true);
});

test('guest or signed-out null profile has no fabricated target and does not throw',()=>{assert.equal(N.targets(null),null);assert.equal(N.targets(undefined),null);});

const blankDay=()=>({meals:['','',''],planned:[false,false,false],foods:[[],[],[]]});
test('portion recommendations use sourced prepared foods, scale toward kcal and preserve inputs',()=>{
 const day=blankDay(),r=N.recommendDay(day,2100);
 assert.equal(r.missing.length,0);assert.ok(r.total<2100*.95);assert.ok(r.day.foods.flat().every(x=>x.grams<=220));
 assert.deepEqual(day,blankDay());
 for(const meal of r.day.foods)for(const x of meal){assert.ok(x.grams>0);assert.equal(x.food.unit,'g');assert.ok(x.food.source_url.startsWith('https://'));assert.equal(x.food.source_version,'2026-11-30');}
});
test('fixed food and volume snapshots stay unchanged and remaining meals use remaining budget',()=>{
 const day=blankDay();day.meals[0]='고정 식사';day.planned[0]=true;day.foods[0]=[{amount:200,unit:'ml',food:{name:'테스트 음료',unit:'ml',kcal:300,protein:2,fat:1,carbs:3}}];
 const r=N.recommendDay(day,1800);assert.deepEqual(r.day.foods[0],day.foods[0]);assert.equal(r.day.meals[0],'고정 식사');assert.ok(r.total<=1800);assert.ok(r.total>=1000);
});
test('unknown fixed meals stay unknown; exclusions and bounds cannot fabricate target completion',()=>{
 const day=blankDay();day.meals[0]='직접 정한 식사';day.planned[0]=true;
 const r=N.recommendDay(day,2100);assert.equal(r.total,null);assert.equal(r.unknownFixed,true);assert.equal(r.day.meals[0],day.meals[0]);
 assert.equal(N.recommendDay(blankDay(),10000).limited,true);
 assert.equal(N.recommendDay(blankDay(),2000,0,()=>true).missing.length,3);
 const noEgg=N.recommendDay(blankDay(),2000,0,name=>name.includes('달걀'));assert.ok(noEgg.day.foods.flat().every(x=>!x.food.name.includes('달걀')));
 assert.equal(N.recommendDay(blankDay(),null).target,null);
});

test('explicit daily activity replaces workout frequency and no activity means no target',()=>{const p={weight:70,bmr:1500,days:3};assert.equal(N.targets(p,'loss'),null);const t=N.targets(p,'loss',[],{activity:'low'});assert.equal(t.factor,1.4);assert.equal(t.maintenance,2100);assert.equal(t.kcal,1800);assert.equal(N.targets({...p,days:7},'loss',[],{activity:'low'}).kcal,t.kcal);assert.equal(N.targets(p,'maintain',[],{activity:'moderate'}).kcal,2700);assert.equal(N.targets({weight:70,bmr:500},'loss',[],{activity:'low'}),null);});
test('daily macro totals retain missing values independently',()=>{const d=blankDay();d.foods=[0,1,2].map(()=>[{grams:100,food:{kcal:100,carbs:10,protein:5,fat:null}}]);assert.deepEqual(N.sumDay(d),{kcal:300,carbs:30,protein:15,fat:null});});

test('nutrition activity preferences stay account scoped and invalid choice is rejected',()=>{const vm=require('node:vm'),fs=require('node:fs'),saved=new Map(),window={};vm.runInNewContext(fs.readFileSync(require.resolve('../nutrition-targets.js'),'utf8'),{window,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}});const n=window.PacefitNutrition;assert.equal(n.savePreferences('A',{activity:'low'}),true);assert.equal(n.preferences('A').activity,'low');assert.equal(n.preferences('B').activity,'');assert.equal(n.savePreferences('B',{activity:'invalid'}),false);});
