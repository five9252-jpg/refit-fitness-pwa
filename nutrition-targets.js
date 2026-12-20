/* Shared reference estimates, not a medical prescription. No automatic trend correction. */
((root)=>{
  'use strict';
  const number=(v,min,max)=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
  const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
  const activityLevels={low:{factor:1.4,label:'대부분 앉아서 생활'},light:{factor:1.6,label:'걷기·서 있는 시간이 꽤 있음'},moderate:{factor:1.8,label:'하루 신체활동이 많음'},high:{factor:2.1,label:'강한 육체노동·훈련이 많음'}};
  function preferences(owner='local'){try{const v=JSON.parse(localStorage.getItem('pacefitNutritionSettingsV2:'+owner)||'{}');return v&&typeof v==='object'?{activity:activityLevels[v.activity]?v.activity:''}:{};}catch{return {};}}
  function savePreferences(owner,value){if(!activityLevels[value?.activity])return false;try{localStorage.setItem('pacefitNutritionSettingsV2:'+owner,JSON.stringify({activity:value.activity}));return true;}catch{return false;}}
  function targets(profile={},mode,history=[],options={}){
    profile=profile&&typeof profile==='object'?profile:{};
    const today=options.today||new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const rows=(Array.isArray(history)?history:[]).filter(r=>r&&validDate(r.date)&&r.date<=today).slice().sort((a,b)=>b.date.localeCompare(a.date)||String(b.recordedAt||'').localeCompare(String(a.recordedAt||'')));
    const selected={};for(const [key,min,max] of [['weight',20,300],['bmr',500,4000]]){const row=rows.find(r=>number(r[key],min,max)!==null);selected[key]={value:row?number(row[key],min,max):number(profile[key],min,max),date:row?.date||null};}
    const weight=selected.weight.value,bmr=selected.bmr.value;if(weight===null||bmr===null)return null;
    if(!['loss','maintain','gain'].includes(mode))mode=/감량|체중 줄|살 빼/.test(profile.goalOther||profile.goal||'')?'loss':/증량|근육 증가/.test(profile.goalOther||profile.goal||'')?'gain':'maintain';
    const activity=activityLevels[options.activity||profile.nutritionActivity];if(!activity)return null;
    const factor=activity.factor,maintenance=Math.round(bmr*factor/50)*50;
    const kcal=mode==='loss'?maintenance-300:mode==='gain'?maintenance+250:maintenance;
    // Out-of-range estimates need review, rather than silently clamping to a low intake.
    if(kcal<1200||kcal>4000)return null;
    const protein=Math.round(kcal*.20/4),fat=Math.round(kcal*.30/9),carbs=Math.round(kcal*.50/4);
    const unique=[...new Map(rows.filter(r=>number(r.weight,20,300)!==null).map(r=>[r.date,r]).reverse()).values()].sort((a,b)=>b.date.localeCompare(a.date));
    const latest=unique[0],older=latest&&unique.find(r=>(Date.parse(latest.date)-Date.parse(r.date))/86400000>=14);
    const trend=older&&unique.length>=3?{from:older.date,to:latest.date,measurements:unique.filter(r=>r.date>=older.date).length,changeKg:Math.round((Number(latest.weight)-Number(older.weight))*10)/10,message:`${older.date}~${latest.date} 입력 체중 ${Math.round((Number(latest.weight)-Number(older.weight))*10)/10}kg 변화. 측정 조건·식사 기록을 함께 확인하고 목표를 재검토하세요. 추세로 칼로리를 자동 변경하지 않습니다.`}:null;
    return {kcal,protein,fat,carbs,mode,goal:mode,label:{loss:'감량',maintain:'유지',gain:'증량'}[mode],weight,bmr,trend,factor,activity:options.activity||profile.nutritionActivity,activityLabel:activity.label,maintenance,adjustment:kcal-maintenance,sourceDates:{weight:selected.weight.date,bmr:selected.bmr.date},reason:`체중 ${weight}kg (${selected.weight.date||'프로필'}) · 기초대사량 ${bmr}kcal (${selected.bmr.date||'프로필'}) 반영. 선택한 하루 생활활동량으로 추정하며 체중 추세에 따른 자동 증감은 하지 않습니다.`,estimated:true};
  }
  function sumFoods(items=[]){const result={};for(const key of ['kcal','protein','carbs','fat']){const values=items.map(i=>{const grams=number(i.amount??i.grams,1,5000),value=number(i.food?.[key],0,10000);return grams===null||value===null?null:grams*value/100;});result[key]=values.length&&values.every(v=>v!==null)?values.reduce((a,b)=>a+b,0):null;}return result;}
  // Small, auditable prepared-food snapshot. Values remain per 100g as published by K-FIND.
  const planCatalog=[{"code":"D101-050000000-0001","name":"현미밥","unit":"g","kcal":172.0,"protein":3.1,"fat":0.47,"carbs":38.9,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D101-032000000-0001","name":"잡곡밥","unit":"g","kcal":146.0,"protein":5.3,"fat":0.87,"carbs":29.33,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D101-016000000-0001","name":"보리밥","unit":"g","kcal":161.0,"protein":2.9,"fat":0.24,"carbs":36.77,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D327-758010000-0001","name":"달걀_삶은것","unit":"g","kcal":150.0,"protein":12.8,"fat":10.65,"carbs":0.63,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"외식(분석함량)"},{"code":"D324-128012800-0001","name":"고구마_밤고구마_삶은것","unit":"g","kcal":132.0,"protein":2.45,"fat":0.12,"carbs":30.17,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"외식(분석함량)"},{"code":"D107-318000000-0001","name":"닭찜","unit":"g","kcal":107.0,"protein":12.37,"fat":6.09,"carbs":0.6,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D108-357110000-0001","name":"고등어구이_석쇠","unit":"g","kcal":340.0,"protein":23.38,"fat":25.69,"carbs":3.79,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D109-419000000-0001","name":"두부부침","unit":"g","kcal":140.0,"protein":10.92,"fat":9.77,"carbs":2.07,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D113-586000000-0001","name":"시금치나물","unit":"g","kcal":69.0,"protein":3.74,"fat":4.46,"carbs":3.36,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D113-597000000-0001","name":"콩나물무침","unit":"g","kcal":69.0,"protein":3.86,"fat":4.54,"carbs":3.2,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D110-477000000-0001","name":"브로콜리볶음","unit":"g","kcal":51.0,"protein":4.42,"fat":1.28,"carbs":5.53,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D302-100380000-0001","name":"식빵_통밀식빵","unit":"g","kcal":279.0,"protein":9.33,"fat":5.26,"carbs":48.64,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"외식(분석함량)"}];
  const planNames={'D327-758010000-0001':'삶은 달걀','D324-128012800-0001':'삶은 밤고구마','D108-357110000-0001':'석쇠 고등어구이','D302-100380000-0001':'통밀식빵'};
  for(const food of planCatalog)food.displayName=planNames[food.code]||food.name;
  // Food-group templates and serving bounds are product starting points, not clinical prescriptions.
  const menus=[[[11,70],[3,100],[10,150]],[[0,150],[5,140],[8,150]],[[1,150],[7,160],[9,150]],[[4,150],[3,100],[10,150]],[[2,150],[6,80],[10,150]],[[1,150],[5,140],[9,150]],[[0,150],[7,160],[8,150]]];
  const servingBounds=[[80,220],[80,220],[80,220],[50,100],[100,200],[80,160],[50,100],[80,180],[100,200],[100,200],[100,200],[40,100]];
  function sumDay(day){const sums=[0,1,2].map(j=>sumFoods(day.foods?.[j]||[]));return Object.fromEntries(['kcal','carbs','protein','fat'].map(key=>[key,sums.every(x=>x[key]!==null)?sums.reduce((n,x)=>n+x[key],0):null]));}
  function recommendDay(day,target,index=0,isExcluded=()=>false){
    const next=JSON.parse(JSON.stringify(day));next.meals=next.meals||['','',''];next.foods=next.foods||[[],[],[]];next.planned=next.planned||[false,false,false];
    const missing=[];let limited=false;
    const slots=[0,1,2].filter(j=>!next.planned[j]&&(!(next.foods[j]||[]).length||sumFoods(next.foods[j]).kcal>0||(next.foods[j]||[]).some(x=>isExcluded(x.food.name))));
    const fixed=[0,1,2].filter(j=>!slots.includes(j));
    const sums=fixed.map(j=>sumFoods(next.foods[j]||[]).kcal),unknown=sums.some(v=>v===null);
    const validTarget=number(target,1,20000),remaining=validTarget===null?null:unknown?validTarget*.9/3*slots.length:validTarget*.9-sums.reduce((a,b)=>a+b,0);
    for(const j of slots){
      if(remaining!==null&&remaining<=0){if(!next.foods[j]?.length)missing.push(j);limited=true;continue;}
      const choices=menus.map((_,k)=>menus[(index+j+k)%menus.length]);
      const recipe=choices.find(menu=>menu.every(([id])=>!isExcluded(planCatalog[id].name)));
      const reusable=next.foods[j]?.length&&!next.foods[j].some(x=>isExcluded(x.food.name))?next.foods[j]:null;
      if(!recipe&&!reusable){missing.push(j);continue;}
      const existing=reusable||recipe.map(([id,amount])=>({food:{...planCatalog[id]},grams:amount,unit:'g'}));
      const base=sumFoods(existing).kcal;
      const shares=[.25,.35,.30],shareTotal=slots.reduce((n,k)=>n+shares[k],0),budget=remaining===null?null:remaining*shares[j]/shareTotal;
      const scale=budget===null?1:budget/base,ratio=Math.max(.75,Math.min(1.3,scale));limited ||= ratio!==scale;
      next.foods[j]=existing.map(x=>{const id=planCatalog.findIndex(f=>f.code===x.food.code),old=Number(x.amount??x.grams),bounds=id<0?[1,old]:servingBounds[id],raw=Math.round(old*ratio/5)*5,amount=Math.max(bounds[0],Math.min(bounds[1],raw));limited ||= amount!==raw;return {...x,food:{...x.food,displayName:x.food.displayName||planNames[x.food.code]||x.food.name},...(x.food.unit==='ml'?{amount,unit:'ml'}:{grams:amount,unit:'g'})};});
      next.meals[j]=next.foods[j].map(x=>x.food.displayName||x.food.name).join(' · ');
    }
    const totals=next.foods.map(x=>sumFoods(x||[]).kcal),complete=totals.every(v=>v!==null);
    return {day:next,missing,limited,unknownFixed:unknown,total:complete?Math.round(totals.reduce((a,b)=>a+b,0)):null,target:validTarget,snackAllowance:validTarget===null?null:Math.round(validTarget*.1),nutrients:sumDay(next)};
  }
  function allocateDay(day,target){
    if(!number(target,1200,4000))return {day:JSON.parse(JSON.stringify(day)),changed:false,message:'활동량과 목표 열량을 먼저 확인해 주세요.'};
    if(!(day.foods||[]).some(x=>x?.length))return {day:JSON.parse(JSON.stringify(day)),changed:false,message:'분량까지 추천하거나 DB 음식·분량을 먼저 추가해 주세요.'};
    const r=recommendDay(day,target),changed=JSON.stringify(r.day)!==JSON.stringify(day);
    return {...r,changed,difference:r.total===null?null:Math.round(target-r.total),message:'고정 식사를 유지하고 식품별 기본 분량 범위에서 조절했습니다. 과일·유제품 등 간식 여유와 실제 미배정 열량은 별개이며 합계 차이를 확인해 주세요.'};
  }
  const api={targets,sumFoods,sumDay,allocateDay,recommendDay,activityLevels,preferences,savePreferences};root.PacefitNutrition=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
