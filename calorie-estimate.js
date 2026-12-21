/* Reference energy estimates. Gross expenditure, never an automatic food allowance. */
((root)=>{'use strict';
 const n=(v,min,max)=>v!==''&&v!=null&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
 const modes={general:{met:3.5,label:'일반 근력운동'},circuit:{met:5,label:'서킷·연속 운동 · 보통 강도'},unknown:{met:3.5,label:'운동 형태 미선택 · 일반 근력 기본값'}};
 const types={'걷기':3.8,'러닝':7.5,'실내 자전거':5.8,'일립티컬':5,'계단 오르기':6.8,'로잉 머신':5,'줄넘기':11};
 function cardioModel(cardio){
  if(!cardio)return {met:null,label:'유산소 기록 없음'};
  const motion=['걷기','러닝'].includes(cardio.type),speed=n(cardio.speedKmh,.1,30),grade=cardio.gradePercent==null||cardio.gradePercent===''?0:n(cardio.gradePercent,0,15);
  if(motion&&(cardio.speedKmh!=null&&cardio.speedKmh!==''||cardio.gradePercent!=null&&cardio.gradePercent!=='')){
   if(speed===null)return {met:null,label:'속도가 없어 경사를 반영한 유산소 계산 제외'};
   const min=cardio.type==='걷기'?3.1:8.1,max=cardio.type==='걷기'?6:20;
   if(speed<min||speed>max||grade===null)return {met:null,label:`유산소 계산 제외 · ${cardio.type} 계산 범위 ${min}~${max}km/h, 경사 0~15%`};
   const v=speed*1000/60,g=grade/100,vo2=3.5+(cardio.type==='걷기'?.1*v+1.8*v*g:.2*v+.9*v*g);
   return {met:vo2/3.5,label:`${cardio.type} ${speed}km/h · 경사 ${grade}% · 속도·경사식 참고 추정`,speedKmh:speed,gradePercent:grade,method:'acsm-speed-grade'};
  }
  return {met:types[cardio.type]||null,label:types[cardio.type]?`${cardio.type} 종목 대표 강도 · 속도·경사 미반영`:'활동 유형이 없어 유산소 계산 제외',method:'compendium-representative'};
 }
 function estimate({weightKg,strengthMinutes,cardio,strengthMode='unknown',strengthTimeSource='recorded'}){
  const weight=n(weightKg,20,300);if(weight===null)return null;
  const minutes=n(strengthMinutes,1,300),mode=modes[strengthMode]||modes.unknown,cm=cardioModel(cardio),cardioMinutes=n(cardio?.minutes,1,240);
  const strength=minutes===null?null:minutes*mode.met*3.5*weight/200,aerobic=cardioMinutes!==null&&cm.met?cardioMinutes*cm.met*3.5*weight/200:null;
  if(strength===null&&aerobic===null)return null;
  const round=v=>v===null?null:Math.round(v/5)*5;
  return {kcal:round((strength||0)+(aerobic||0)),strengthKcal:round(strength),cardioKcal:round(aerobic),weightKg:weight,strengthMinutes:minutes,cardioMinutes:cardioMinutes,strengthMode:strengthMode in modes?strengthMode:'unknown',strengthMet:strength===null?null:mode.met,cardioMet:aerobic===null?null:cm.met,strengthTimeSource,strengthLabel:minutes===null?'근력 시간 미기록 · 계산 제외':mode.label+' · 휴식 포함',cardioLabel:cm.label,cardioMethod:cm.method||null,partial:!!cardio&&aerobic===null,method:'pacefit-time-activity-v2',gross:true};
 }
 function hasTime(log){return [n(log?.sessionTiming?.elapsedSeconds,1,18000),n(log?.strengthMinutes,1,300),n(log?.durationMinutes,1,300),n(log?.calorieEstimate?.strengthMinutes,1,300),n(log?.cardio?.minutes,1,240),n(log?.calorieEstimate?.cardioMinutes,1,240)].some(v=>v!==null);}
 function savedEstimate(log){return hasTime(log)&&n(log?.calorieEstimate?.kcal,0,10000)!==null?log.calorieEstimate:null;}
 const api={estimate,cardioModel,modes,hasTime,savedEstimate};root.PacefitCalorieCore=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);

(() => {
  'use strict';
  if(typeof document==='undefined')return;
  const $ = selector => document.querySelector(selector);
  const state = () => window.RefitAccountBridge?.getState();
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const metByCardio = Object.freeze({
    '걷기':3.8, '러닝':7.5, '실내 자전거':5.8, '일립티컬':5.0,
    '계단 오르기':6.8, '로잉 머신':5.0, '줄넘기':11.0
  });
  const style = document.createElement('style');
  style.textContent = `
    .strength-duration{margin:14px 0;padding:15px 17px;border:1px solid #dce8da;border-radius:16px;background:#f8faf6}.strength-duration label{display:block;color:#164449;font-size:12px;font-weight:800}.strength-duration input{display:block;width:130px;max-width:100%;margin-top:7px;padding:10px;border:1px solid #dbe4d9;border-radius:9px;background:white;color:#193A3E;font:inherit}.strength-duration small{display:block;margin-top:7px;color:#657768;font-size:11px;line-height:1.4}
    .calorie-result{margin:15px 0 0;padding:15px 17px;border:1px solid #dce9d8;border-radius:14px;background:#eff7ed}.calorie-result strong{display:block;color:#48634e;font-size:13px}.calorie-result p{margin:6px 0 0;color:#617465;font-size:11px;line-height:1.5}.calorie-result[hidden]{display:none}
    .calorie-log-row{margin-top:9px;padding-top:9px;border-top:1px solid #e1e9de;color:#07535A;font-size:12px;font-weight:800}.calorie-log-row small{display:block;margin-top:3px;color:#748477;font-size:10px;font-weight:500}
  `;
  style.textContent += '.strength-duration select{display:block;width:100%;min-height:44px;margin:7px 0 14px;padding:10px;font:inherit;color:#193a3e;background:#fff;border:1px solid #bcd0bc;border-radius:10px}#cardioFields{grid-template-columns:repeat(2,minmax(0,1fr))}#cardioFields>label:first-child{grid-column:1/-1}#cardioFields [hidden]{display:none!important}.pf-result-metrics>div:nth-child(3){order:10;background:transparent}.pf-result-metrics>div:nth-child(3) strong{font-size:14px;color:#526957}.wr-calorie-note{margin:20px 0 0;padding:12px;font-size:13px;color:#526957;border-top:1px solid #cad8ca}.wr-compare>p{font-size:17px!important}.wr-performance-title{font-size:21px!important}';
  style.textContent += '.strength-kind{margin:12px 0;padding:14px;border:1px solid #bcd0bc;border-radius:14px;background:#f3f8ed}.strength-kind label{display:block;font-size:14px;font-weight:750;color:#234c37}.strength-kind select{display:block;min-height:44px;margin-top:8px;padding:10px;width:100%;font:inherit;color:#234c37;border:1px solid #bcd0bc;border-radius:10px;background:#fff}.pf-workout-focus .strength-kind{display:none!important}';
  style.textContent += '.pf-calorie-options{width:min(560px,calc(100% - 24px));max-height:calc(100dvh - 24px);overflow:auto;border:1px solid #a7bca9;border-radius:20px;padding:18px;background:#eef4e9;color:#204632}.pf-calorie-options::backdrop{background:#08352b99}.pf-calorie-options header{display:flex;align-items:center;justify-content:space-between;gap:10px}.pf-calorie-options h2{font-size:21px}.pf-calorie-options p{font-size:13px;line-height:1.7}.pf-calorie-options button,.pf-calorie-options-open{min-height:44px;padding:10px 14px;border:1px solid #a7bca9;border-radius:12px;background:#f8fbf4;color:#204632;font:inherit;font-size:14px;font-weight:750;cursor:pointer}.pf-calorie-options .strength-kind{display:block!important}.pf-calorie-options input,.pf-calorie-options select{font-size:16px}.pf-calorie-options footer button{width:100%;background:#d6ed9b}.pf-calorie-options-open{display:block;margin:12px 0;width:100%}.pf-calorie-options [data-option-error]{color:#92392c}';
  style.textContent += '.pf-focus-paused .pf-focus-controls > .pf-calorie-options-open{display:none!important}';
  document.head.append(style);
  $('.cardio-add').insertAdjacentHTML('beforebegin', `<div class="strength-duration"><label for="strengthMode">웨이트 운동 형태<select id="strengthMode"><option value="general">일반 근력운동 · 세트 사이 휴식</option><option value="circuit">서킷·연속 운동 · 보통 강도</option><option value="unknown">잘 모르겠어요 · 일반 근력 기본값</option></select></label><label for="strengthMinutes">근력 운동 시간 (선택, 분)<input id="strengthMinutes" type="number" min="1" max="300" step="1" inputmode="numeric" placeholder="예: 40"></label><small>진행 모드에서는 자동 측정 시간을 사용해요. 직접 기록할 때만 휴식 포함 시간을 입력하세요. 운동 후 힘든 느낌은 칼로리 강도로 사용하지 않아요.</small></div>`);
  const modeLabel=$('#strengthMode').closest('label'),modeHost=document.createElement('section');modeHost.className='strength-kind';modeHost.append(modeLabel);const controls=$('.pf-focus-controls');if(controls)controls.prepend(modeHost);else $('.strength-duration').before(modeHost);
  // Use the existing inputs in a small dialog so focused exercise screens keep them reachable.
  const options=document.createElement('dialog');options.className='pf-calorie-options';options.setAttribute('aria-label','운동 형태·유산소 기록');options.innerHTML='<header><h2>운동 형태·유산소 기록</h2><button type="button" data-options-close aria-label="닫기">×</button></header><p>입력한 값은 운동 기록을 저장할 때 함께 보관해요. 자동 측정 시간이 있으면 근력 시간은 자동값을 사용해요.</p><div data-option-fields></div><p data-option-error role="alert"></p><footer><button type="button" data-options-done>입력 확인 · 운동으로</button></footer>';document.body.append(options);
  const moved=[];
  function openOptions(){if(options.open)return;const host=options.querySelector('[data-option-fields]');for(const node of [modeHost,$('.strength-duration'),$('.cardio-add')]){if(!node)continue;const marker=document.createComment('calorie option position');node.before(marker);moved.push([node,marker]);host.append(node);}options.querySelector('[data-option-error]').textContent='';options.showModal();}
  options.addEventListener('close',()=>{for(const [node,marker] of moved){marker.replaceWith(node);}moved.length=0;});
  options.querySelector('[data-options-close]').onclick=()=>options.close();options.querySelector('[data-options-done]').onclick=()=>{const c=window.PacefitCardio?.read(),t=window.PacefitCalories?.readDuration();const error=c?.error||t?.error;if(error){options.querySelector('[data-option-error]').textContent=error;return;}options.close();};
  window.addEventListener('refit:session-ended',()=>options.close());
  const optionButton=()=>{const b=document.createElement('button');b.type='button';b.className='pf-calorie-options-open';b.textContent='유산소 기록·계산 설정';b.onclick=openOptions;return b;};
  (controls||modeHost.parentElement).append(optionButton());
  const flow=document.querySelector('.pf-focus-flow');if(flow)new MutationObserver(()=>{const save=flow.querySelector('[data-flow-save]');if(save&&!flow.querySelector('.pf-calorie-options-open'))save.before(optionButton());}).observe(flow,{childList:true,subtree:true});

  $('#workoutCard .save-row').insertAdjacentHTML('afterend', `<div class="calorie-result" id="calorieResult" role="status" hidden></div>`);

  const estimate=window.PacefitCalorieCore.estimate;
  window.PacefitCalories = {
    estimate,
    savedEstimate:window.PacefitCalorieCore.savedEstimate,
    readStrengthMode:()=>$('#strengthMode').value,
    readDuration() {
      if(window.PacefitSessionTiming?.())return {minutes:null,error:null};
      const input=$('#strengthMinutes'), raw=input.value.trim();
      if (!raw) return {minutes:null,error:null};
      const minutes=Number(raw);
      if (!Number.isInteger(minutes)||minutes<1||minutes>300) {input.focus();return {minutes:null,error:'근력 운동 시간은 1~300분으로 입력해주세요.'};}
      return {minutes,error:null};
    },
    afterSave(log) {
      const result=$('#calorieResult');
      const unknownCardio=log.cardio?.type==='기타';
      if (log.calorieEstimate) result.innerHTML=`<strong>이번 운동 약 ${escape(log.calorieEstimate.kcal)} kcal</strong><p>${escape(log.calorieEstimate.strengthLabel||'기록 당시 운동시간 기준')} · ${escape(log.calorieEstimate.cardioLabel||'')} · 체중 ${escape(log.calorieEstimate.weightKg)}kg 기준의 총 소모 참고값이에요.${unknownCardio?' 종류가 정해지지 않은 유산소는 제외했어요.':''} 실제 소모량은 다를 수 있습니다. <a href="./docs/운동-칼로리-추정-근거.md" target="_blank" rel="noopener">계산 기준 보기</a></p>`;
      else result.innerHTML=`<strong>칼로리 추정에 필요한 정보가 부족해요</strong><p>${unknownCardio?'유산소 종류가 “기타”라면 활동 유형을 선택해야 계산할 수 있어요. ':(log.cardio?escape(window.PacefitCalorieCore.cardioModel(log.cardio).label)+' · ':'')+'프로필 체중과 계산 가능한 운동 시간이 필요해요.'}</p>`;
      result.hidden=false;
      $('#strengthMinutes').value='';
    }
  };

  const oldRenderProfile=window.renderProfile;
  window.renderProfile=function(){
    oldRenderProfile();
    const profile=state()?.profile;
    if (!profile) return;
    const details=$('#profileDisclosureMeta');
    details.insertAdjacentHTML('beforeend', `${profile.sex?`<div>성별: ${escape(profile.sex)}</div>`:''}${profile.bmr?`<div>기초대사량: ${escape(profile.bmr)} kcal/일</div>`:''}`);
  };
  const oldRenderLogs=window.renderLogs;
  window.renderLogs=function(){
    oldRenderLogs();
    const rows=state()?.logs||[];
    document.querySelectorAll('#logList .log-item[data-log-id], #calendarDayLogs .log-item[data-log-id]').forEach(root=>{
      const log=rows.find(row=>row.id&&row.id===root.dataset.logId);
      if (!window.PacefitCalorieCore.savedEstimate(log)) return;
      const content=`<div class="calorie-log-row">예상 운동 소모량 약 ${escape(log.calorieEstimate.kcal)} kcal<small>기록 당시 체중·시간과 활동 유형으로 추정</small></div>`;
      const detail=root.querySelector('.log-details');
      if(detail&&!detail.querySelector('.pf-result-metrics'))detail.insertAdjacentHTML('beforeend',content);
      if(root.closest('#logList')){const sub=root.querySelector('.log-sub');if(sub)sub.textContent+=` · 약 ${log.calorieEstimate.kcal}kcal`;}
    });
  };
  window.renderProfile();
  window.renderLogs();
})();

