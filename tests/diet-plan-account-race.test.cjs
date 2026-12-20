const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('pending consent does not submit prior-account meal plan after account switch',async()=>{
  const listeners = {};const events={};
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
    window:{PacefitNutrition:require('../nutrition-targets.js'),RefitAccountSession:{user:{id:'member-one'}},RefitDietJournal:{goalTargets:()=>null},addEventListener(name,fn){(events[name]??=[]).push(fn)}},
    setTimeout(){},Date,Number,String,JSON
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','diet-plan.js'),'utf8'),context);

  let resolveConsent;const writes=[];const client={from(table){const q={select(){return q},eq(){return q},maybeSingle(){return table==='diet_consents'?new Promise(r=>resolveConsent=r):Promise.resolve({data:null,error:null})},insert(p){writes.push(p);return q},update(p){writes.push(p);return q}};return q}};
 context.window.RefitAccountSession={user:{id:'member-one'},client};for(const fn of events['refit:session-ready'])fn();await new Promise(r=>setImmediate(r));
 const pending=listeners['saveButton:click']();assert.ok(resolveConsent);
 context.window.RefitAccountSession={user:{id:'member-two'},client};for(const fn of events['refit:session-ready'])fn();await new Promise(r=>setImmediate(r));
 resolveConsent({data:{server_storage:true},error:null});await pending;assert.equal(writes.length,0);assert.equal([...saved.keys()].filter(k=>k.includes('member-two')).length,0);
});
