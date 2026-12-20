/* Shared reference estimates, not a medical prescription. No automatic trend correction. */
((root)=>{
  'use strict';
  const number=(v,min,max)=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
  const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
  function targets(profile={},mode,history=[],options={}){
    profile=profile&&typeof profile==='object'?profile:{};
    const today=options.today||new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const rows=(Array.isArray(history)?history:[]).filter(r=>r&&validDate(r.date)&&r.date<=today).slice().sort((a,b)=>b.date.localeCompare(a.date)||String(b.recordedAt||'').localeCompare(String(a.recordedAt||'')));
    const selected={};for(const [key,min,max] of [['weight',20,300],['bmr',500,4000]]){const row=rows.find(r=>number(r[key],min,max)!==null);selected[key]={value:row?number(row[key],min,max):number(profile[key],min,max),date:row?.date||null};}
    const weight=selected.weight.value,bmr=selected.bmr.value;if(weight===null||bmr===null)return null;
    if(!['loss','maintain','gain'].includes(mode))mode=/감량|체중 줄|살 빼/.test(profile.goalOther||profile.goal||'')?'loss':/증량|근육 증가/.test(profile.goalOther||profile.goal||'')?'gain':'maintain';
    const days=number(profile.days,1,7)??2,factor=Math.min(1.6,1.4+days*.04),maintenance=Math.round(bmr*factor/50)*50;
    const kcal=mode==='loss'?Math.max(1000,maintenance-300):mode==='gain'?maintenance+250:maintenance;
    const protein=Math.round(weight*1.2),fat=Math.round(kcal*.30/9),carbs=Math.max(0,Math.round((kcal-protein*4-fat*9)/4));
    const unique=[...new Map(rows.filter(r=>number(r.weight,20,300)!==null).map(r=>[r.date,r]).reverse()).values()].sort((a,b)=>b.date.localeCompare(a.date));
    const latest=unique[0],older=latest&&unique.find(r=>(Date.parse(latest.date)-Date.parse(r.date))/86400000>=14);
    const trend=older&&unique.length>=3?{from:older.date,to:latest.date,measurements:unique.filter(r=>r.date>=older.date).length,changeKg:Math.round((Number(latest.weight)-Number(older.weight))*10)/10,message:`${older.date}~${latest.date} 입력 체중 ${Math.round((Number(latest.weight)-Number(older.weight))*10)/10}kg 변화. 측정 조건·식사 기록을 함께 확인하고 목표를 재검토하세요. 추세로 칼로리를 자동 변경하지 않습니다.`}:null;
    return {kcal,protein,fat,carbs,mode,goal:mode,label:{loss:'감량',maintain:'유지',gain:'증량'}[mode],weight,bmr,trend,factor,maintenance,adjustment:kcal-maintenance,sourceDates:{weight:selected.weight.date,bmr:selected.bmr.date},reason:`체중 ${weight}kg (${selected.weight.date||'프로필'}) · 기초대사량 ${bmr}kcal (${selected.bmr.date||'프로필'}) 반영. 활동량은 주간 운동 목표로 추정하며 체중 추세에 따른 자동 증감은 하지 않습니다.`,estimated:true};
  }
  function sumFoods(items=[]){const result={};for(const key of ['kcal','protein','carbs','fat']){const values=items.map(i=>{const grams=number(i.amount??i.grams,1,5000),value=number(i.food?.[key],0,10000);return grams===null||value===null?null:grams*value/100;});result[key]=values.length&&values.every(v=>v!==null)?values.reduce((a,b)=>a+b,0):null;}return result;}
  // Small, auditable prepared-food snapshot. Values remain per 100g as published by K-FIND.
  const planCatalog=[{"code":"D101-050000000-0001","name":"현미밥","unit":"g","kcal":172.0,"protein":3.1,"fat":0.47,"carbs":38.9,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D101-032000000-0001","name":"잡곡밥","unit":"g","kcal":146.0,"protein":5.3,"fat":0.87,"carbs":29.33,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D101-016000000-0001","name":"보리밥","unit":"g","kcal":161.0,"protein":2.9,"fat":0.24,"carbs":36.77,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D327-758010000-0001","name":"달걀_삶은것","unit":"g","kcal":150.0,"protein":12.8,"fat":10.65,"carbs":0.63,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"외식(분석함량)"},{"code":"D324-128012800-0001","name":"고구마_밤고구마_삶은것","unit":"g","kcal":132.0,"protein":2.45,"fat":0.12,"carbs":30.17,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"외식(분석함량)"},{"code":"D107-318000000-0001","name":"닭찜","unit":"g","kcal":107.0,"protein":12.37,"fat":6.09,"carbs":0.6,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D108-357110000-0001","name":"고등어구이_석쇠","unit":"g","kcal":340.0,"protein":23.38,"fat":25.69,"carbs":3.79,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D109-419000000-0001","name":"두부부침","unit":"g","kcal":140.0,"protein":10.92,"fat":9.77,"carbs":2.07,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D113-586000000-0001","name":"시금치나물","unit":"g","kcal":69.0,"protein":3.74,"fat":4.46,"carbs":3.36,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D113-597000000-0001","name":"콩나물무침","unit":"g","kcal":69.0,"protein":3.86,"fat":4.54,"carbs":3.2,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D110-477000000-0001","name":"브로콜리볶음","unit":"g","kcal":51.0,"protein":4.42,"fat":1.28,"carbs":5.53,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"가정식(분석 함량)"},{"code":"D302-100380000-0001","name":"식빵_통밀식빵","unit":"g","kcal":279.0,"protein":9.33,"fat":5.26,"carbs":48.64,"kind":"cooked","source":"식약처 K-FIND · 식품의약품안전처","source_url":"https://various.foodsafetykorea.go.kr/nutrient/general/down/historyList.do","source_date":"2026-11-24","source_version":"2026-11-30","origin":"외식(분석함량)"}];
  const planNames={'D327-758010000-0001':'삶은 달걀','D324-128012800-0001':'삶은 밤고구마','D108-357110000-0001':'석쇠 고등어구이','D302-100380000-0001':'통밀식빵'};
  for(const food of planCatalog)food.displayName=planNames[food.code]||food.name;
  const menus=[[[11,100],[3,100],[4,120]],[[0,200],[5,160],[8,70]],[[1,200],[7,150],[9,70]],[[4,200],[3,100],[10,100]],[[2,200],[6,100],[10,80]],[[1,200],[5,150],[9,80]],[[0,180],[7,150],[8,80]]];
  function recommendDay(day,target,index=0,isExcluded=()=>false){
    const next=JSON.parse(JSON.stringify(day));next.foods=next.foods||[[],[],[]];next.planned=next.planned||[false,false,false];
    const missing=[];let limited=false;
    const slots=[0,1,2].filter(j=>!next.planned[j]&&(!(next.foods[j]||[]).length||sumFoods(next.foods[j]).kcal>0||(next.foods[j]||[]).some(x=>isExcluded(x.food.name))));
    const fixed=[0,1,2].filter(j=>!slots.includes(j));
    const sums=fixed.map(j=>sumFoods(next.foods[j]||[]).kcal),unknown=sums.some(v=>v===null);
    const validTarget=number(target,1,20000),remaining=validTarget===null?null:unknown?validTarget/3*slots.length:validTarget-sums.reduce((a,b)=>a+b,0);
    for(const j of slots){
      if(remaining!==null&&remaining<=0){if(!next.foods[j]?.length)missing.push(j);limited=true;continue;}
      const choices=menus.map((_,k)=>menus[(index+j+k)%menus.length]);
      const recipe=choices.find(menu=>menu.every(([id])=>!isExcluded(planCatalog[id].name)));
      const reusable=next.foods[j]?.length&&!next.foods[j].some(x=>isExcluded(x.food.name))?next.foods[j]:null;
      if(!recipe&&!reusable){missing.push(j);continue;}
      const existing=reusable||recipe.map(([id,amount])=>({food:{...planCatalog[id]},grams:amount,unit:'g'}));
      const base=sumFoods(existing).kcal;
      const scale=remaining===null?1:remaining/slots.length/base,ratio=Math.max(.5,Math.min(1.8,scale));limited ||= ratio!==scale;
      next.foods[j]=existing.map(x=>{const amount=Math.min(5000,Math.max(5,Math.round(Number(x.amount??x.grams)*ratio/5)*5));return {...x,food:{...x.food,displayName:x.food.displayName||planNames[x.food.code]||x.food.name},...(x.food.unit==='ml'?{amount,unit:'ml'}:{grams:amount,unit:'g'})};});
      next.meals[j]=next.foods[j].map(x=>x.food.displayName||x.food.name).join(' · ');
    }
    const totals=next.foods.map(x=>sumFoods(x||[]).kcal),complete=totals.every(v=>v!==null);
    return {day:next,missing,limited,unknownFixed:unknown,total:complete?Math.round(totals.reduce((a,b)=>a+b,0)):null,target:validTarget};
  }
  function allocateDay(day,target){
    const kcal=number(target,1,20000),next=JSON.parse(JSON.stringify(day));if(kcal===null)return {day:next,changed:false,message:'목표 열량을 먼저 설정해 주세요.'};
    const sums=[0,1,2].map(j=>sumFoods(next.foods?.[j]||[]));
    const adjustable=[0,1,2].filter(j=>!next.planned?.[j]&&sums[j].kcal>0);
    if(!adjustable.length)return {day:next,changed:false,message:'DB 음식·분량을 먼저 추가하고 조정할 끼니의 직접 정한 식사 체크를 해제해 주세요.'};
    let assumed=0,reserved=0;
    for(let j=0;j<3;j++)if(!adjustable.includes(j)){if(sums[j].kcal!==null)reserved+=sums[j].kcal;else{reserved+=kcal/3;assumed++;}}
    const remaining=kcal-reserved;if(remaining<=0)return {day:next,changed:false,message:'고정·미확인 끼니 참고량이 목표 이상입니다. 고정 식사를 유지했으며 다른 끼니를 자동 축소하지 않았습니다.'};
    let limited=false;for(const j of adjustable){const factor=remaining/adjustable.length/sums[j].kcal,bounded=Math.max(.5,Math.min(2,factor));if(factor!==bounded)limited=true;next.foods[j]=next.foods[j].map(item=>{const value=Math.max(1,Math.min(5000,Math.round((item.amount??item.grams)*bounded))),updated={...item};if(item.food?.unit==='ml'){updated.amount=value;delete updated.grams;}else{updated.grams=value;delete updated.amount;}return updated;});}
    const actual=reserved+adjustable.reduce((n,j)=>n+sumFoods(next.foods[j]).kcal,0),difference=Math.round(kcal-actual);
    return {day:next,changed:true,message:`고정 식사는 유지하고 DB 분량을 조정했습니다. ${assumed?`미확인 ${assumed}끼는 일반식 1/3 가정. `:''}${limited?'변경 배율을 0.5~2배로 제한했습니다. ':''}목표와 ${Math.abs(difference)} kcal ${difference>=0?'부족':'초과'}(가정 포함). 영양소 누락·제외 음식과 분량을 확인한 뒤 완성·저장해 주세요.`,difference,assumed,limited};
  }
  const api={targets,sumFoods,allocateDay,recommendDay};root.PacefitNutrition=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
