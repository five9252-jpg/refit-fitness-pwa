const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('weekly plan keeps chosen meals and recommends only allowed foods', () => {
  const listeners = {};
  const node = id => ({ value:'', innerHTML:'', textContent:'', dataset:{}, hidden:false,
    after() {}, append() {}, prepend() {},
    addEventListener(name,fn){ listeners[`${id}:${name}`]=fn; }
  });
  const nodes = Object.fromEntries(['dietPlanWeek','dietPlanDays','dietPlanGenerate','dietPlanStatus'].map(id=>[id,node(id)]));
  const foodOptions=node('foodOptions'), foodSelected=node('foodSelected'), custom=node('custom'), foodStatus=node('foodStatus');
  const foodPanel=node('foodPanel');
  foodPanel.querySelector=selector=>({'.diet-avoid-options':foodOptions,'.diet-avoid-selected':foodSelected,'.diet-avoid-custom input':custom,'.diet-avoid-save-status':foodStatus})[selector];
  const root=node('weeklyDietPlan');
  root.querySelector=selector=>({ '#dietPlanWeek':nodes.dietPlanWeek,'#dietPlanDays':nodes.dietPlanDays,'#dietPlanGenerate':nodes.dietPlanGenerate,'#dietPlanStatus':nodes.dietPlanStatus,'.diet-card-heading':node('heading') })[selector];
  let created=0;
  const saved=new Map();
  const context={
    document:{body:{dataset:{view:'home'}},getElementById:id=>id==='weeklyDietPlan'?root:nodes[id],createElement:()=>{created++;return created===1?node('quickMetrics'):created===2?node('saveButton'):foodPanel;}},
    localStorage:{getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)},
    window:{PacefitNutrition:require('../nutrition-targets.js'),RefitAccountSession:{user:{id:'member-one'}},RefitDietJournal:{goalTargets:()=>null},addEventListener(){}},
    setTimeout(){},Date,Number,String,JSON
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','diet-plan.js'),'utf8'),context);
  const week=nodes.dietPlanWeek.value;
  const mealInput={dataset:{planMeal:'2:1'},value:'내가 정한 메뉴',closest:()=>({querySelector:()=>({checked:false})})};
  listeners['dietPlanDays:input']({target:{closest:()=>mealInput}});
  const foodInput={dataset:{avoidFood:'우유'},checked:true};
  listeners['foodPanel:change']({target:{closest:()=>foodInput}});
  listeners['dietPlanGenerate:click']();
  const plan=JSON.parse(saved.get(`pacefitWeeklyDietPlanV1:member-one:${week}`));
  assert.equal(plan.days[2].meals[1],'내가 정한 메뉴');
  assert.equal(plan.days[2].planned[1],true);
  assert.ok(plan.days.flatMap(day=>day.meals).every(meal=>!meal.includes('우유')));
  assert.ok(plan.days.flatMap(day=>day.meals).every(Boolean));
  assert.doesNotMatch(nodes.dietPlanDays.innerHTML,/유연한 식사/);
});
