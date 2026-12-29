/* Member-facing report: descriptive comparisons, no strength/activation score. */
(function(root){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const key=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[\s·()（）_-]/g,'');
 const exerciseKey=i=>key(i.name)+'|'+key(i.equipment);
 function sets(i){const values=Array.isArray(i.sets)?i.sets:Array.isArray(i.setDetails)&&i.setDetails.length?i.setDetails:Array.from({length:Math.min(30,Math.max(0,Number(i.sets)||0))},()=>({weight:i.weight,reps:i.reps}));return values.filter(s=>s.weight!==''&&s.weight!=null&&s.reps!==''&&s.reps!=null&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0).map(s=>({weight:Number(s.weight),reps:Number(s.reps)}));}
 const assisted=i=>/어시스트|어시스티드|보조.*풀업/.test(i.name||'');
 function groups(items){const m=new Map();for(const i of items||[]){const k=JSON.stringify([exerciseKey(i),i.teaching||""]);if(!m.has(k))m.set(k,{...i,sets:[]});m.get(k).sets.push(...sets(i));}return [...m.values()];}
 function previous(item,current,history){
  return [...(history||[])].filter(h=>h.id!==current.id&&h.at&&current.at&&Number.isFinite(Date.parse(h.at))&&Date.parse(h.at)<Date.parse(current.at)).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).map(h=>({at:h.at,item:groups(h.items).find(i=>exerciseKey(i)===exerciseKey(item)&&i.sets.length)})).find(h=>h.item)||null;
 }
 const day=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v))?String(v):Number.isFinite(Date.parse(v))?new Date(v).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}):'날짜 미확인';
 const fmt=v=>Number(v.toFixed(2)).toLocaleString('ko-KR');
 function delta(a,b,unit,label){const d=Number((b-a).toFixed(2));return d===0?`${label} 동일`:`${d>0?'↑':'↓'} ${label} ${fmt(Math.abs(d))}${unit} ${d>0?'증가':'감소'}`;}
 function comparison(item,current,history){
  const old=previous(item,current,history),now=sets(item);if(!now.length)return '<p class="wr-note">유효한 세트 기록이 없어 비교하지 않았어요.</p>';
  if(!old)return `<p class="wr-first">${current.historyError?'이전 기록을 불러오지 못했어요. 다시 열어주세요.':'불러온 이전 기록에 같은 운동이 없어요. 이번 기록을 기준으로 이어가요.'}</p>`;
  if(current.personal){
    const a=topSet(old.item),b=topSet(item);
    const label=assisted(item)?'보조중량':a.weight||b.weight?'최고 중량':'최다 반복';
    return `<section class="wr-compare"><small>${esc(day(old.at))}와 비교 · ${label} 기준</small><div class="wr-before-after"><span>지난번<strong>${setText(a)}</strong></span><span aria-hidden="true">→</span><span>이번<strong>${setText(b)}</strong></span></div><p>지난번 ${old.item.sets.length}세트 · 이번 ${now.length}세트</p></section>`;
  }
  const a=old.item.sets[0],b=now[0],assist=assisted(item),label=assist?'보조중량':'중량';
  return `<section class="wr-compare"><small>${esc(day(old.at))}와 비교 · 첫 기록 세트 기준</small><div class="wr-before-after"><span>이전<strong>${fmt(a.weight)}kg × ${a.reps}회</strong></span><span aria-hidden="true">→</span><span>오늘<strong>${fmt(b.weight)}kg × ${b.reps}회</strong></span></div><p>${esc(delta(a.weight,b.weight,'kg',label))} · ${esc(delta(a.reps,b.reps,'회','반복'))}</p><small>${esc(delta(old.item.sets.length,now.length,'세트','세트 수'))}${assist&&a.weight!==b.weight?` · ${b.weight<a.weight?'보조를 덜 받았어요':'보조를 더 받았어요'}`:''}</small>${a.weight!==b.weight&&a.reps!==b.reps?'<p class="wr-note">무게와 횟수가 함께 달라져 향상·하락으로 판정하지 않아요.</p>':''}</section>`;
 }
 function muscle(i){const all=root.PacefitMuscles||{},match=Object.keys(all).find(n=>key(n)===key(i.name));if(match)return all[match];const aliases={'스미스머신오버헤드프레스':'오버헤드 프레스','어시스트풀업머신':'풀업','어시스트풀업':'풀업'};return all[aliases[key(i.name)]]||null;}
 // Curved surface regions are illustrative, not a clinical muscle segmentation.
 const areas=[
  ['어깨',/어깨|삼각근|회전근개|가시위근/,'M20.9 19.1 C18.3 18.6 16.7 20.7 16.4 23.5 C16.2 25 16.4 26 17.2 26.7 C18.9 25.7 20.4 23.6 20.9 21 Z M29.1 19.1 C31.7 18.6 33.3 20.7 33.6 23.5 C33.8 25 33.6 26 32.8 26.7 C31.1 25.7 29.6 23.6 29.1 21 Z M70.9 19.1 C68.4 18.6 66.8 20.7 66.4 23.5 C66.2 25 66.5 26.1 67.3 26.7 C69 25.8 70.4 23.8 70.9 21 Z M79.1 19.1 C81.6 18.6 83.2 20.7 83.6 23.5 C83.8 25 83.5 26.1 82.7 26.7 C81 25.8 79.6 23.8 79.1 21 Z'],
  ['가슴',/가슴|대흉근|소흉근/,'M24.8 20.3 C22.8 20 20.7 20.3 19.6 22.1 C19.2 23.1 19.4 24.8 20.1 25.8 C21.4 27.2 23.4 27.5 24.8 26.2 C25 24.4 25 22.3 24.8 20.3 Z M25.2 20.3 C27.2 20 29.3 20.3 30.4 22.1 C30.8 23.1 30.6 24.8 29.9 25.8 C28.6 27.2 26.6 27.5 25.2 26.2 C25 24.4 25 22.3 25.2 20.3 Z'],
  ['팔',/이두|삼두|상완/,'M17.3 26.6 C18.2 25.9 19.6 25.2 20.1 25.6 C20.1 28.4 18.7 32.3 17.1 33.9 C15.7 34.1 15.2 33.3 15.3 32.6 C15.7 30.2 16.7 27.9 17.3 26.6 Z M32.7 26.6 C31.8 25.9 30.4 25.2 29.9 25.6 C29.9 28.4 31.3 32.3 32.9 33.9 C34.3 34.1 34.8 33.3 34.7 32.6 C34.3 30.2 33.3 27.9 32.7 26.6 Z M67.3 26.6 C68.3 26 69.5 25.4 70.1 25.6 C70.1 28.6 68.7 32.4 67.1 33.9 C65.7 34.1 65.2 33.3 65.3 32.6 C65.7 30.2 66.7 27.9 67.3 26.6 Z M82.7 26.6 C81.7 26 80.5 25.4 79.9 25.6 C79.9 28.6 81.3 32.4 82.9 33.9 C84.3 34.1 84.8 33.3 84.7 32.6 C84.3 30.2 83.3 27.9 82.7 26.6 Z'],
  ['전완',/전완|악력/,'M15.2 33.6 C16.2 34 17.1 34.1 17 35.4 C16.8 38 15.5 40.9 14.5 45.5 Q13.4 46.3 12.4 45 C12.9 40.9 13.4 36.9 15.2 33.6 Z M34.8 33.6 C33.8 34 32.9 34.1 33 35.4 C33.2 38 34.5 40.9 35.5 45.5 Q36.6 46.3 37.6 45 C37.1 40.9 36.6 36.9 34.8 33.6 Z M65.2 33.6 C66.2 34 67.1 34.1 67 35.4 C66.8 38 65.5 40.9 64.5 45.5 Q63.4 46.3 62.4 45 C62.9 40.9 63.4 36.9 65.2 33.6 Z M84.8 33.6 C83.8 34 82.9 34.1 83 35.4 C83.2 38 84.5 40.9 85.5 45.5 Q86.6 46.3 87.6 45 C87.1 40.9 86.6 36.9 84.8 33.6 Z'],
  ['복부',/복부|코어|복직근|복사근/,'M22.5 27.5 C23.6 28.4 24.5 28.2 24.8 28.2 Q25.1 34.1 24.8 41.6 C23 41.3 22.1 39.6 22.1 36.6 Q21.6 30.9 22.5 27.5 Z M27.5 27.5 C26.4 28.4 25.5 28.2 25.2 28.2 Q24.9 34.1 25.2 41.6 C27 41.3 27.9 39.6 27.9 36.6 Q28.4 30.9 27.5 27.5 Z'],
  ['등',/광배|등 |등$|대원근|승모/,'M74.8 17.6 C73.6 19.2 72 20.6 70.8 22.5 C70.1 25.4 70.8 28.8 71.6 31 C72 34.4 73.3 36.7 74.8 38 Q75 28 74.8 17.6 Z M75.2 17.6 C76.4 19.2 78 20.6 79.2 22.5 C79.9 25.4 79.2 28.8 78.4 31 C78 34.4 76.7 36.7 75.2 38 Q75 28 75.2 17.6 Z'],
  ['허리',/척추기립/,'M74.2 31 C73.2 33.3 72.9 36.9 72.8 40.9 Q73.8 41.8 74.8 41.9 Q75 36.4 74.2 31 Z M75.8 31 C76.8 33.3 77.1 36.9 77.2 40.9 Q76.2 41.8 75.2 41.9 Q75 36.4 75.8 31 Z'],
  ['엉덩이',/둔근/,'M74.8 44.1 C72.7 42.9 70.7 44 70.1 47.4 C69.5 50.4 71 52.5 74.5 52.8 Q75.2 48.6 74.8 44.1 Z M75.2 44.1 C77.3 42.9 79.3 44 79.9 47.4 C80.5 50.4 79 52.5 75.5 52.8 Q74.8 48.6 75.2 44.1 Z'],
  ['허벅지 앞',/대퇴사두|내전근|대퇴근막/,'M18.9 56.3 C20.3 57.4 22 57.6 24.5 56.5 C24.8 60.4 24.1 64.5 23.2 66.4 C22.8 67.2 22.3 67.1 22.1 65.6 C20 65.7 18.9 61.1 18.9 56.3 Z M31.1 56.3 C29.7 57.4 28 57.6 25.5 56.5 C25.2 60.4 25.9 64.5 26.8 66.4 C27.2 67.2 27.7 67.1 27.9 65.6 C30 65.7 31.1 61.1 31.1 56.3 Z'],
  ['허벅지 뒤',/햄스트링/,'M68.9 56.2 C70.3 57.2 72 57.5 74.4 56.5 C74.7 60.1 74 64.4 73 67 C72.3 67.4 71.4 66.8 70.9 65 C69.4 62.8 68.9 59.5 68.9 56.2 Z M81.1 56.2 C79.7 57.2 78 57.5 75.6 56.5 C75.3 60.1 76 64.4 77 67 C77.7 67.4 78.6 66.8 79.1 65 C80.6 62.8 81.1 59.5 81.1 56.2 Z'],
  ['종아리',/종아리|가자미|비복/,'M70.7 70 C72.1 69.1 73.2 71.6 73.3 74.7 C73.7 78.2 72.7 80.7 71.6 84.5 Q70.9 85.6 70.6 83.7 C69.7 80.3 68.7 76.5 69.4 73 C69.7 71.5 70.1 70.4 70.7 70 Z M79.3 70 C77.9 69.1 76.8 71.6 76.7 74.7 C76.3 78.2 77.3 80.7 78.4 84.5 Q79.1 85.6 79.4 83.7 C80.3 80.3 81.3 76.5 80.6 73 C80.3 71.5 79.9 70.4 79.3 70 Z']
 ];
 const mapColors={main:'#d83c38',assist:'#edbd22'};
 const mapOpacity=count=>count?Math.min(.78,1-Math.pow(.7,count)):0;
 function bodyMapModel(items=[]){
  const unique=[...new Map(items.map(i=>[key(i.name),i])).values()],infos=unique.map(muscle).filter(Boolean);
  const regions=areas.map(([name,pattern,path])=>({name,path,main:infos.filter(i=>pattern.test(i.main||'')).length,assist:infos.filter(i=>pattern.test(i.assist||'')).length}));
  return {regions,known:infos.length,total:unique.length};
 }
 function mapLayers(model){return ['assist','main'].flatMap(type=>model.regions.filter(r=>r[type]).map(r=>({type,path:r.path,opacity:mapOpacity(r[type]),count:r[type],name:r.name})));}
 function paintBodyMap(ctx,image,items,x,y,w,h){
  const model=bodyMapModel(items);ctx.save();ctx.filter='grayscale(1)';ctx.globalAlpha=.82;ctx.drawImage(image,x,y,w,h);ctx.restore();
  ctx.save();ctx.translate(x,y);ctx.scale(w/100,h/100);for(const layer of mapLayers(model)){ctx.fillStyle=mapColors[layer.type];ctx.globalAlpha=layer.opacity;ctx.fill(new Path2D(layer.path));}ctx.restore();return model;
 }
 function bodyMap(items){const model=bodyMapModel(items),primary=model.regions.filter(r=>r.main),secondary=model.regions.filter(r=>r.assist);return `<section class="wr-body"><h3>오늘 사용한 부위</h3>${primary.length||secondary.length?`<div class="wr-anatomy" role="img" aria-label="주요 부위 ${esc(primary.map(a=>a.name).join(', '))}; 보조 부위 ${esc(secondary.map(a=>a.name).join(', '))}"><img src="./assets/ot/anatomy-front-back.png" alt="인체 앞면과 뒷면"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${mapLayers(model).map(l=>`<path class="wr-${l.type}" data-count="${l.count}" fill="${mapColors[l.type]}" fill-opacity="${l.opacity}" d="${l.path}"></path>`).join('')}</svg></div><p class="wr-legend"><span>● 주동근: ${esc(primary.map(a=>a.name).join(' · ')||'미분류')}</span><span>● 보조근: ${esc(secondary.map(a=>a.name).join(' · ')||'없음')}</span></p><p class="wr-note">빨강은 주동근, 노랑은 보조근이에요. 여러 운동에서 겹친 부위일수록 색이 진해져요.</p>`:'<p>이 운동의 부위 정보가 아직 없어요.</p>'}<p class="wr-note">운동 종류에 따른 참고 표시예요. 실제 자극량·좌우 차이·회복 상태를 측정한 값은 아니에요.${model.known<model.total?' 부위가 확인되지 않은 운동은 그림에서 제외했어요.':''}</p></section>`;}
 function clock(seconds){
  if(!Number.isFinite(seconds)||seconds<0)return '미기록';
  const s=Math.round(seconds),h=Math.floor(s/3600),m=Math.floor(s/60)%60;
  return (h?h+'시간 ':'')+m+'분 '+s%60+'초';
 }
 function timeSummary(data){
  const t=data.sessionTiming;
  const measured=Number.isFinite(t?.elapsedSeconds)&&t.elapsedSeconds>=0;
  const minutes=Number(data.strengthMinutes);
  const total=measured?t.elapsedSeconds:Number.isFinite(minutes)&&minutes>0?minutes*60:null;
  const rest=measured&&Number.isFinite(t.restSeconds)&&t.restSeconds>=0&&t.restSeconds<=total?t.restSeconds:null;
  if(!data.items?.length&&data.cardio)return '';
  if(total===null)return '<p class="wr-note">운동 시간 미기록</p>';
  if(rest===null)return `<section class="wr-times"><div style="grid-column:1/-1"><span>총 운동 시간</span><strong>${clock(total)}</strong></div></section><p class="wr-note">휴식 시간 미기록 · 휴식 제외 시간은 계산할 수 없어요.</p>`;
  const active=Math.round(total)-Math.round(rest);
  const note='휴식 화면에 머문 시간을 뺐어요. 준비·이동 시간은 포함돼요.';
  return `<section class="wr-times" aria-label="운동 시간 요약"><div><span>총 운동 시간</span><strong>${clock(total)}</strong></div><div><span>휴식 제외 시간</span><strong>${clock(active)}</strong></div><p>휴식 시간 <b>${clock(rest)}</b></p></section><p class="wr-note">${note}${data.cardio?' 유산소 시간은 아래에 따로 표시해요.':''}</p>`;
 }
 function topSet(item){
  return sets(item).reduce((best,s)=>!best||s.weight>best.weight||(s.weight===best.weight&&s.reps>best.reps)?s:best,null);
 }
 function setText(s){return (s.weight>0?fmt(s.weight)+'kg × ':'')+s.reps+'회';}
 function personalChange(i,prior){
  const a=topSet(prior),b=topSet(i);
  if(assisted(i))return '지난번 보조중량 '+setText(a);
  if(!a.weight||!b.weight)return '지난번 '+setText(a);
  if(a.weight!==b.weight)return '지난번 '+setText(a)+' · 최고 중량 '+(b.weight>a.weight?'+':'−')+fmt(Math.abs(b.weight-a.weight))+'kg';
  return '지난번 '+setText(a)+(a.reps===b.reps?' · 같은 기록':'');
 }
 function personalHero(data,items){
  const count=items.reduce((n,i)=>n+i.sets.length,0);
  const highlights=items.filter(i=>i.sets.length).map(i=>{
   const prior=previous(i,data,data.history);
   const note=prior?personalChange(i,prior.item):'';
   return `<div class="wr-highlight"><b>${esc(i.name)}</b><strong>${esc(assisted(i)?'보조 ':'')}${setText(topSet(i))}</strong><small>${esc(note)}</small></div>`;
  });
  return timeSummary(data)+(items.length?`<section class="wr-personal-highlights"><h3>오늘 운동 ${items.length}종 · ${count}세트</h3>${highlights.join('')}</section>`:'');
 }

 function performanceHero(data){
  if(data.personal)return personalHero(data,groups(data.items));
  const items=groups(data.items),changes=items.map(i=>{const p=previous(i,data,data.history),now=sets(i);if(!p||!now.length)return null;const a=p.item.sets[0],b=now[0];return `${i.name}: ${delta(a.weight,b.weight,'kg',assisted(i)?'보조중량':'중량')} · ${delta(a.reps,b.reps,'회','반복')}`;}).filter(Boolean);
  const cardio=data.cardio;
  return `<section class="wr-performance-hero"><small>오늘 해낸 운동</small><strong>${items.length?`운동 ${items.length}종 · ${items.reduce((n,i)=>n+i.sets.length,0)}세트 기록`:cardio?`${esc(cardio.type)} ${esc(cardio.minutes)}분 기록`:'운동 기록 확인'}</strong>${changes.slice(0,2).map(c=>`<p>${esc(c)}</p>`).join('')}${!changes.length&&items.length?'<p>이번 기록을 다음 운동과 비교할 기준으로 남겼어요.</p>':''}<small>비교는 같은 운동·장비의 첫 기록 세트 기준이에요.</small></section>`;
 }
 function cardioMarkup(data){const c=data.cardio;if(!c)return '';const prev=(data.history||[]).filter(h=>h.id!==data.id&&Date.parse(h.at)<Date.parse(data.at)&&h.cardio?.type===c.type).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))[0];
  return `<section class="wr-exercise"><h3>유산소 · ${esc(c.type)}</h3><p>${esc(c.minutes)}분${c.distance!=null?` · ${esc(c.distance)}km`:''}${c.speedKmh!=null?` · ${esc(c.speedKmh)}km/h`:''}${c.gradePercent!=null?` · 경사 ${esc(c.gradePercent)}%`:''}</p>${prev?`<div class="wr-compare"><small>${esc(day(prev.at))} 같은 종목과 비교</small><p>${esc(delta(Number(prev.cardio.minutes),Number(c.minutes),'분','시간'))}${prev.cardio.distance!=null&&c.distance!=null?' · '+esc(delta(Number(prev.cardio.distance),Number(c.distance),'km','거리')):''}</p><small>속도·경사·시간 조건이 다르면 운동 능력의 향상·하락으로 판정하지 않아요.</small></div>`:'<p class="wr-note">비교할 같은 유산소 종목의 이전 기록이 없어요.</p>'}</section>`;
 }
 function calorieMarkup(data){if(!data.personal)return '';const core=root.PacefitCalorieCore,cal=core?.savedEstimate(data);return `<details class="wr-calorie-note"><summary>추정 소모 칼로리 · 보조 정보</summary>${cal?`<p>약 ${esc(cal.kcal)}kcal${cal.partial?' · 계산 가능한 운동만 합산':''}</p><p>${esc(cal.strengthLabel||'기록 당시 운동시간 기준')} · ${esc(cal.cardioLabel||'')}</p>`:`<p>${core?.hasTime(data)?'체중·활동 유형 등 계산 정보가 부족해요.':'운동 시간이 없어 칼로리를 계산하지 않았어요.'}</p>`}<p>총 에너지 소모의 참고 추정이며 실제 측정값은 아니에요. 식단 목표에 자동으로 더하지 않아요.</p></details>`;}

 function guideMarkup(data){
  const items=groups(data.items);if(!items.length)return '';
  const api=root.PacefitDirectReport,selection=api?.guideSelection?.({items});
  if(!selection)return '<section class="wr-exercise wr-guide"><h3>오늘 운동 자세·주의점</h3><p>운동 안내를 불러오지 못했어요. 화면을 닫았다 다시 열어주세요.</p></section>';
  const guides=api.guideItems('#e='+selection.ids.join(','));
  return `<section class="wr-exercise wr-guide"><h3>오늘 운동 자세·주의점</h3>${guides.length?`<a class="wr-guide-link" href="${esc(api.guideUrl({items}))}" target="_blank" rel="noopener noreferrer">운동 자세·영상 보기 · ${guides.length}종 ↗</a><p class="wr-note">운동 이름을 누르면 핵심 안내, 링크를 누르면 자세·영상을 볼 수 있어요.</p>${guides.map(item=>{const quick=Array.isArray(item.coaching?.quick)?item.coaching.quick.filter(x=>typeof x==='string').slice(0,3).join(' '):item.movement;const warning=item.coaching?.warning||item.caution;return `<details><summary>${esc(item.name)} · 핵심 자세·주의점</summary>${quick?`<p><strong>핵심 자세</strong><br>${esc(quick)}</p>`:''}${warning?`<p><strong>주의할 점</strong><br>${esc(warning)}</p>`:''}<a class="wr-guide-link" href="${esc(api.guideUrl({items:[{name:item.name}]}))}" target="_blank" rel="noopener noreferrer">이 운동 자세·영상 보기 ↗</a></details>`;}).join('')}`:''}${selection.missing.length?`<p class="wr-note">${esc(selection.missing.join(' · '))}: 정확히 연결되는 운동 안내가 없어요. 트레이너에게 자세를 확인해주세요.</p>`:''}<p class="wr-note">안내 링크에는 운동 종류만 담아요. 회원 이름·중량·서명은 포함하지 않아요.</p></section>`;
 }
 function markup(data){const items=groups(data.items);return `<section class="wr-report"><header><small>${esc(day(data.at||data.sessionAt))} · ${data.personal?'개인운동':'PT 수업'}</small><h2>오늘의 운동 리포트</h2></header>${performanceHero(data)}${data.personal?(items.length?'<p class="wr-note">최고 중량이 같으면 횟수가 많은 세트를 보여줘요.</p>':''):`${guideMarkup(data)}${bodyMap(items)}<div class="wr-stats"><strong>운동 ${items.length}종</strong><strong>총 ${items.reduce((n,i)=>n+i.sets.length,0)}세트</strong></div>`}${items.length?`<h3 class="wr-performance-title">지난 기록과 비교</h3><p class="wr-note">${data.personal?'내 운동일지':'같은 트레이너의 최근 PT 일지'}에서 같은 운동·장비의 가장 최근 기록과 비교해요. 오늘 기록은 수정 시 달라질 수 있어요.</p>`:''}${items.map(i=>{const m=muscle(i);return `<article class="wr-exercise"><h3>${esc(i.name)}</h3>${i.equipment?`<small>${esc(i.equipment)}</small>`:''}${m?`<p class="wr-tags">주요 ${esc(m.main)} · 보조 ${esc(m.assist)}</p>`:'<p class="wr-note">부위 미분류</p>'}${comparison(i,data,data.history)}<details><summary>운동별 세트·횟수 보기 · ${i.sets.length}세트</summary>${i.sets.map((s,n)=>`<p>${n+1}세트 · ${assisted(i)?'보조중량 ':''}${fmt(s.weight)}kg × ${s.reps}회</p>`).join('')}</details>${assisted(i)?'<p class="wr-note">보조중량은 들어 올린 중량과 달라요. 숫자가 작을수록 도움을 덜 받아요.</p>':''}${i.teaching?`<p class="wr-teaching"><strong>내 티칭</strong><br>${esc(i.teaching)}</p>`:''}${i.note?`<p>${esc(i.note)}</p>`:''}</article>`;}).join('')}${cardioMarkup(data)}${calorieMarkup(data)}${data.personal&&items.length?guideMarkup(data)+bodyMap(items):''}${data.summary?`<section class="wr-comment"><h3>${data.personal?'운동 메모':'트레이너 한마디'}</h3><p>${esc(data.summary)}</p></section>`:''}${data.nextSteps?`<section class="wr-comment"><h3>다음 운동에서 확인할 점</h3><p>${esc(data.nextSteps)}</p></section>`:''}</section>`;}
 root.PacefitWorkoutReport={esc,key,sets,groups,previous,comparison,muscle,bodyMap,bodyMapModel,mapLayers,mapOpacity,mapColors,paintBodyMap,guideMarkup,markup,assisted,day};
})(typeof window==='undefined'?globalThis:window);

/* PACEFIT PT session sheet. Signed copies are immutable private lesson-media images. */
(function(root){
 'use strict';
 const PREFIX='PACEFIT-PT-세션지-';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function snapshot(session,journal,memberName){
  return {memberName:String(memberName||'회원'),title:String(session.title||'PT 수업'),sessionId:session.id,memberId:session.member_id,sessionAt:session.session_at,duration:Number(session.duration_minutes)||0,version:journal.updated_at||'',summary:String(journal.lesson_summary||''),nextSteps:String(journal.next_steps||''),items:(journal.workout_items||[]).map(i=>({name:String(i.name||''),teaching:String(i.teaching||''),note:String(i.note||''),sets:(i.sets||[]).map(s=>({weight:Number(s.weight),reps:Number(s.reps)}))}))};
 }
 const date=v=>new Date(v).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
 function recordContent(data){return `<div class="pt-sheet-brand">PACEFIT <span>PERSONAL TRAINING</span></div><h2>오늘의 PT 세션지</h2><div class="pt-sheet-meta"><div><small>회원</small><strong>${esc(data.memberName)}</strong></div><div><small>수업 일시 · 예정 시간</small><strong>${esc(date(data.sessionAt))} · ${data.duration}분</strong></div></div><h3>${esc(data.title)}</h3><div class="pt-sheet-workouts">${data.items.length?data.items.map(i=>`<section><div class="pt-sheet-exercise"><strong>${esc(i.name)}</strong><span>${i.sets.length}세트</span></div><p>${i.sets.map((s,n)=>`${n+1}세트 · ${s.weight}kg × ${s.reps}회`).map(esc).join('<br>')||'세트 기록 없음'}</p>${i.teaching?`<p class="wr-teaching"><strong>내 티칭</strong><br>${esc(i.teaching)}</p>`:''}${i.note?`<p class="pt-sheet-muted">${esc(i.note)}</p>`:''}</section>`).join(''):'<p>기록한 운동이 없어요.</p>'}</div>${data.summary?`<section class="pt-sheet-note"><h3>수업 요약</h3><p>${esc(data.summary)}</p></section>`:''}${data.nextSteps?`<section class="pt-sheet-note"><h3>다음 수업 방향</h3><p>${esc(data.nextSteps)}</p></section>`:''}<p class="pt-sheet-muted">수업일지 기준 · 예정 시간은 실제 운동 시간과 다를 수 있어요.</p>`;}
 function content(data){return root.PacefitWorkoutReport.markup({...data,at:data.sessionAt,id:data.sessionId})+'<details class="wr-original"><summary>수업 내용·기록 상세</summary>'+recordContent(data)+'</details>';}
 // Canvas uses the same snapshot as the visible sheet; private_notes never enters it.
 function imageCanvas(data,signature,signedAt,documentId){
  const c=document.createElement('canvas');c.width=1000;const ctx=c.getContext('2d');
  function lines(text,size,width){ctx.font=`${size}px sans-serif`;const out=[];String(text).split('\n').forEach(p=>{let line='';for(const ch of p){if(ctx.measureText(line+ch).width>width&&line){out.push(line);line='';}line+=ch;}out.push(line);});return out;}
  const blocks=[];function add(text,size=24,color='#194c45',bold=false,gap=14){const a=lines(text,size,872);blocks.push({a,size,color,bold,gap});}
  add('PACEFIT  ·  PERSONAL TRAINING',24,'#286e60',true,25);add(data.personal?'오늘의 개인운동 기록':'오늘의 PT 세션지',42,'#123e38',true,20);add(data.memberName,30,'#123e38',true);add(`${date(data.sessionAt)}${data.personal?"":" · 예정 "+data.duration+"분"}`,23);add(data.title,28,'#123e38',true,25);
  data.items.forEach(i=>{add(`${i.name}  ·  ${i.sets.length}세트`,27,'#123e38',true);add(i.sets.map((s,n)=>`${n+1}세트   ${s.weight}kg × ${s.reps}회`).join('\n')||'세트 기록 없음');if(i.teaching)add('자세 포인트 · '+i.teaching,22,'#145444');if(i.note)add(i.note,22,'#52726a');});
  if(data.summary){add('수업 요약',26,'#123e38',true);add(data.summary);}if(data.nextSteps){add('다음 수업 방향',26,'#123e38',true);add(data.nextSteps);}
  add(data.personal?'운동 내용을 확인하고 직접 작성한 서명':'회원이 수업 내용을 확인하고 직접 작성한 서명',23,'#194c45',true,12);
  const height=100+blocks.reduce((n,b)=>n+b.a.length*(b.size+12)+b.gap,0)+300;c.height=height;
  ctx.fillStyle='#e5eeea';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#fff';ctx.fillRect(32,32,936,height-64);let y=75;
  blocks.forEach(b=>{ctx.font=`${b.bold?'700 ':''}${b.size}px sans-serif`;ctx.fillStyle=b.color;b.a.forEach(line=>{ctx.fillText(line,64,y);y+=b.size+12;});y+=b.gap;});
  ctx.fillStyle='#f1f6f3';ctx.fillRect(64,y,872,160);ctx.drawImage(signature,64,y,872,160);y+=195;ctx.font='18px sans-serif';ctx.fillStyle='#52726a';ctx.fillText(`서명 저장 시각: ${date(signedAt)}`,64,y);y+=30;
  ctx.fillText(`문서: ${documentId}`,64,y);y+=26;ctx.fillText(`원본 일지 버전: ${data.version}`,64,y);return c;
 }
 function checked(r){if(r.error)throw r.error;return r.data;}
 async function upload(options,blob,id,signedAt){
  const {client,trainerId,memberId,session:row,guard}=options;const active=()=>{if(!guard())throw Error('계정이나 화면이 변경됐어요. 다시 열어주세요.');};active();
  const rows=checked(await client.from('trainer_lesson_media').select('id').eq('session_id',row.id).eq('trainer_id',trainerId));active();if((rows||[]).length>=5)throw Error('이 수업의 첨부가 5개예요. 불필요한 첨부를 정리한 뒤 다시 시도해주세요.');
  const path=`${trainerId}/${row.id}/${id}.png`;
  checked(await client.from('trainer_lesson_media').insert({id,session_id:row.id,trainer_id:trainerId,member_id:memberId,kind:'handwriting',object_path:path,mime_type:'image/png',file_name:`${PREFIX}${signedAt.replace(/[:.]/g,'-')}.png`,status:'pending'}));active();
  try{checked(await client.storage.from('trainer-class-media').upload(path,blob,{contentType:'image/png',upsert:false,cacheControl:'0'}));active();checked(await client.from('trainer_lesson_media').update({status:'ready'}).eq('id',id).eq('trainer_id',trainerId).select('id').single());active();}
  catch(error){if(guard()){const probe=await client.from('trainer_lesson_media').select('status').eq('id',id).maybeSingle();if(!probe.error&&probe.data?.status==='ready')return id;if(!probe.error&&probe.data?.status==='pending'){try{const removed=await client.storage.from('trainer-class-media').remove([path]);if(!removed.error&&guard())await client.from('trainer_lesson_media').delete().eq('id',id).eq('trainer_id',trainerId);}catch(cleanupError){/* Do not hide the upload error or claim completion. */}}}throw error;}
  return id;
 }
 function completion(title,text){return '<section class="wr-complete" role="status"><span aria-hidden="true">✓</span><h2>'+esc(title)+'</h2><p>'+esc(text)+'</p><p class="wr-note">서명본은 저장 당시 내용을 보관해요.</p></section>';}
 async function trainerHistory(o){const sessions=checked(await o.client.from('trainer_class_sessions').select('id,session_at').eq('trainer_id',o.trainerId).eq('member_id',o.memberId).lt('session_at',o.session.session_at).neq('status','cancelled').order('session_at',{ascending:false}).limit(60))||[];if(!o.guard()||!sessions.length)return [];const journals=checked(await o.client.from('trainer_lesson_journals').select('session_id,workout_items').eq('trainer_id',o.trainerId).eq('member_id',o.memberId).in('session_id',sessions.map(s=>s.id)))||[];if(!o.guard())return [];return sessions.map(s=>({id:s.id,at:s.session_at,items:journals.find(j=>j.session_id===s.id)?.workout_items||[]}));}
 root.PacefitPTSheet={snapshot,content,imageCanvas,upload,PREFIX,completion};
 if(typeof document==='undefined')return;
 let dialogs=new Set();
 function dialog(title){const d=document.createElement('dialog');d.className='pt-sheet-dialog';d.setAttribute('aria-label',title);d.innerHTML=`<header><strong>${esc(title)}</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="pt-sheet-body"></div>`;document.body.append(d);dialogs.add(d);const dispose=()=>{dialogs.delete(d);d.remove();};d.addEventListener('close',dispose,{once:true});d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!d.dataset.saving)d.close();});d.showModal();return d;}
 root.addEventListener('refit:session-ended',()=>{dialogs.forEach(d=>d.close());});
 async function listMedia(o){return checked(await o.client.from('trainer_lesson_media').select('id,file_name,object_path,created_at').eq('session_id',o.session.id).eq('trainer_id',o.trainerId).eq('status','ready').order('created_at',{ascending:false}))||[];}
 async function viewCopy(o,item){if(!o.guard())return;const d=dialog('저장된 PT 세션지');const b=d.querySelector('.pt-sheet-body');b.textContent='서명본을 불러오는 중…';try{const data=checked(await o.client.storage.from('trainer-class-media').createSignedUrl(item.object_path,300));if(!o.guard()||!d.isConnected){d.close();return;}b.innerHTML=`<p>서명 당시의 내용입니다. 이후 수업일지 수정 내용은 반영되지 않습니다.</p><img class="pt-sheet-copy" alt="저장된 PT 세션지 서명본"><button type="button" data-download>이미지로 저장</button><p class="pt-sheet-muted">수업 자료의 기존 비공개 보관·삭제 정책을 따릅니다.</p>`;b.querySelector('img').src=data.signedUrl;b.querySelector('[data-download]').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;try{const blob=checked(await o.client.storage.from('trainer-class-media').download(item.object_path));if(!o.guard()||!d.isConnected)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=item.file_name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(error){btn.textContent='다운로드 실패 · 다시 시도';}finally{btn.disabled=false;}};}catch(e){b.textContent='서명본을 불러오지 못했어요. 다시 열어주세요.';}}
 root.PacefitPTSheet.open=async o=>{
  if(!o.guard())return;const d=dialog('PT 세션지'),b=d.querySelector('.pt-sheet-body');b.textContent='저장된 수업 내용을 불러오는 중…';
  try{
   const j=checked(await o.client.from('trainer_lesson_journals').select('workout_items,lesson_summary,next_steps,updated_at').eq('session_id',o.session.id).eq('trainer_id',o.trainerId).eq('member_id',o.memberId).maybeSingle());
   if(!o.guard()||!d.isConnected){d.close();return;}if(!j)throw Error('수업일지를 먼저 저장해주세요.');
   const data=snapshot(o.session,j,o.memberName);try{data.history=await trainerHistory(o);}catch{data.historyError=true;}if(!o.guard()||!d.isConnected)return;b.innerHTML=`<article class="pt-sheet-paper">${content(data)}</article><button type="button" data-lesson-pdf>회원에게 PDF 전달</button><details class="pt-sheet-history"><summary>저장된 서명본</summary><div data-history>불러오는 중…</div></details><section class="pt-sheet-sign"><h3>회원 서명</h3><p>회원이 위 수업 내용을 확인하고 아래에 직접 서명해주세요. 서명 이미지는 수업 기록과 함께 비공개로 저장됩니다.</p><canvas width="1200" height="280" aria-label="회원 손서명 영역"></canvas><button type="button" data-clear>서명 지우기</button></section><p data-status role="status"></p>`;
   b.querySelector('[data-lesson-pdf]').onclick=()=>root.PacefitDirectReport.openShare({data:{...data,kind:o.session.session_type||'PT'},guard:o.guard});
   const footer=document.createElement('footer');footer.innerHTML='<button type="button" data-later>나중에 작성</button><button type="button" data-save disabled>서명본 저장</button>';d.append(footer);
   const canvas=b.querySelector('canvas'),ctx=canvas.getContext('2d');ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#174f47';let down=false,ink=false,busy=false,locked=false,pointer=null,savedCopy=null;
   const save=footer.querySelector('[data-save]'),status=b.querySelector('[data-status]');
   const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];};
   canvas.onpointerdown=e=>{if(busy||locked||savedCopy||pointer!==null)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);down=true;const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();ink=true;save.disabled=false;};
   canvas.onpointermove=e=>{if(!down||e.pointerId!==pointer)return;e.preventDefault();ctx.lineTo(...point(e));ctx.stroke();};const stop=e=>{if(e.pointerId!==pointer)return;down=false;pointer=null;};canvas.onpointerup=stop;canvas.onpointercancel=stop;canvas.onlostpointercapture=stop;
   b.querySelector('[data-clear]').onclick=()=>{if(busy||locked||savedCopy)return;ctx.clearRect(0,0,canvas.width,canvas.height);ink=false;save.disabled=true;};
   const later=footer.querySelector('[data-later]');later.onclick=()=>d.close();
   const history=async()=>{const h=b.querySelector('[data-history]');try{const rows=(await listMedia(o)).filter(i=>i.file_name.startsWith(PREFIX));if(!d.isConnected||!o.guard())return;h.innerHTML=rows.length?rows.map((i,n)=>`<button type="button" data-copy="${n}">${esc(date(i.created_at))} 서명본 보기</button>`).join(''):'저장된 서명본이 없어요.';h.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=()=>viewCopy(o,rows[Number(btn.dataset.copy)]));}catch(e){h.textContent='서명본 목록을 불러오지 못했어요.';}};history();
   save.onclick=async()=>{if(!ink||busy||locked)return;busy=true;d.dataset.saving='true';save.disabled=true;later.disabled=true;d.querySelector('[data-close]').disabled=true;b.querySelector('[data-clear]').disabled=true;status.textContent='서명본을 비공개로 저장하는 중…';
    try{if(!o.guard())throw Error('계정이 변경됐어요.');const signedAt=new Date().toISOString(),id=crypto.randomUUID();await document.fonts?.ready;const c=imageCanvas(data,canvas,signedAt,id);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob||blob.size>12*1024*1024)throw Error('서명본 이미지 크기를 확인해주세요.');if(!savedCopy){await upload(o,blob,id,signedAt);savedCopy=id;}if(!o.guard()||!d.isConnected)return;checked(await o.client.from('trainer_class_sessions').update({status:'completed'}).eq('id',o.session.id).eq('trainer_id',o.trainerId).eq('member_id',o.memberId).neq('status','cancelled').select('id').single());if(!o.guard()||!d.isConnected)return;locked=true;d.addEventListener('close',()=>o.onComplete?.(),{once:true});b.innerHTML=completion('PT 수업 완료','수업일지와 서명본을 저장했어요.')+'<button type="button" data-view-report>운동 리포트 보기</button><button type="button" data-complete-pdf>요약 이미지·전체 기록</button><div data-saved-report hidden><article class="pt-sheet-paper">'+content(data)+'</article><details class="pt-sheet-history"><summary>저장된 서명본</summary><div data-history></div></details></div>';b.querySelector('[data-complete-pdf]').onclick=()=>root.PacefitDirectReport.openShare({data:{...data,kind:o.session.session_type||'PT'},guard:o.guard});b.querySelector('[data-view-report]').onclick=()=>{b.querySelector('[data-saved-report]').hidden=false;b.querySelector('[data-view-report]').hidden=true;};save.textContent='운동 완료';save.disabled=true;later.textContent='닫기';b.scrollTop=0;await history();}
    catch(e){if(d.isConnected){status.textContent=`${savedCopy?'서명본은 저장됐지만 완료 상태를 반영하지 못했어요.':'저장하지 못했어요.'} ${e.message||'권한과 네트워크를 확인해주세요.'}`;save.textContent=savedCopy?'완료 상태 다시 저장':'서명본 저장';save.disabled=false;}}
    finally{busy=false;delete d.dataset.saving;if(d.isConnected){later.disabled=false;d.querySelector('[data-close]').disabled=false;if(b.querySelector('[data-clear]'))b.querySelector('[data-clear]').disabled=locked||Boolean(savedCopy);}}
   };
   d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
  }catch(e){b.textContent=e.message||'세션지를 불러오지 못했어요.';}
 };
 root.PacefitPTSheet.pdf=async o=>{
  if(!o.guard())return;const d=dialog('회원용 요약 준비'),b=d.querySelector('.pt-sheet-body');b.textContent='저장된 수업일지를 불러오는 중…';
  try{const j=checked(await o.client.from('trainer_lesson_journals').select('workout_items,lesson_summary,next_steps,updated_at').eq('session_id',o.session.id).eq('trainer_id',o.trainerId).eq('member_id',o.memberId).maybeSingle());if(!o.guard()||!d.isConnected)return;if(!j)throw Error('수업일지를 먼저 저장해주세요.');const data=snapshot(o.session,j,o.memberName);data.kind=o.session.session_type||'PT';try{data.history=await trainerHistory(o);}catch{data.historyError=true;}if(!o.guard()||!d.isConnected)return;if(!root.PacefitDirectReport?.openShare)throw Error('파일 도구를 불러오지 못했어요. 새로고침 후 다시 시도해주세요.');d.close();root.PacefitDirectReport.openShare({data,guard:o.guard,onSign:o.session.session_type==='PT'?()=>root.PacefitPTSheet.open(o):null});}catch(e){if(d.isConnected)b.textContent=e.message||'PDF 내용을 불러오지 못했어요.';}
 };
 root.PacefitPTSheet.member=async o=>{
  const d=dialog(`${o.memberName} · PT 세션지`),b=d.querySelector('.pt-sheet-body');b.textContent='수업 목록을 불러오는 중…';
  try{const sessions=checked(await o.client.from('trainer_class_sessions').select('id,member_id,title,session_at,duration_minutes,session_type').eq('trainer_id',o.trainerId).eq('member_id',o.memberId).eq('session_type','PT').order('session_at',{ascending:false}).limit(50))||[];if(!o.guard()||!d.isConnected){d.close();return;}
   const journals=sessions.length?checked(await o.client.from('trainer_lesson_journals').select('session_id,updated_at').eq('trainer_id',o.trainerId).eq('member_id',o.memberId).in('session_id',sessions.map(s=>s.id))):[];if(!o.guard()||!d.isConnected)return;const saved=new Set((journals||[]).map(j=>j.session_id)),rows=sessions.filter(s=>saved.has(s.id));
   b.innerHTML='<p>최근 PT 수업 50개 중 저장된 일지를 보여드려요. 수업을 열면 자동 작성된 세션지와 이전 서명본을 볼 수 있어요.</p>'+ (rows.length?rows.map((s,n)=>`<button class="pt-sheet-session" type="button" data-session="${n}"><strong>${esc(s.title)}</strong><span>${esc(date(s.session_at))} · ${s.duration_minutes}분</span><small>세션지 · 서명본 열기 →</small></button>`).join(''):'<p>저장된 PT 수업일지가 없어요. 먼저 수업일지를 작성해주세요.</p>');b.querySelectorAll('[data-session]').forEach(btn=>btn.onclick=()=>root.PacefitPTSheet.open({...o,session:rows[Number(btn.dataset.session)]}));
  }catch(e){b.textContent='세션지 목록을 불러오지 못했어요. 권한과 연결 상태를 확인해주세요.';}
 };
})(typeof window==='undefined'?globalThis:window);

/* Member-only report reader: whitelisted RPC, no journal table read permission. */
(function(root){'use strict';if(typeof document==='undefined')return;
 const api=root.PacefitPTSheet,R=root.PacefitWorkoutReport,esc=R.esc;
 const checked=r=>{if(r.error)throw r.error;return r.data;};
 function dialog(title){const d=document.createElement('dialog');d.className='pt-sheet-dialog';d.setAttribute('aria-label',title);d.innerHTML='<header><strong>'+esc(title)+'</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="pt-sheet-body"></div>';document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});root.addEventListener('refit:session-ended',()=>d.close(),{once:true});d.showModal();return d;}
 const dataOf=row=>({id:row.session_id,at:row.session_at,sessionAt:row.session_at,items:row.workout_items||[],summary:row.lesson_summary||'',nextSteps:row.next_steps||''});
 api.mountMember=(host,o)=>{if(!host||host.querySelector('[data-my-pt-reports]'))return;const section=document.createElement('section');section.className='trainer-card';section.innerHTML='<h3>내 PT 운동 리포트</h3><p>운동 부위, 지난 기록과 비교, 세션지·서명본을 확인해요.</p><button type="button" class="trainer-primary" data-my-pt-reports>내 운동 리포트 보기</button>';host.prepend(section);section.querySelector('button').onclick=()=>api.readMember(o);};
 api.readMember=async (o,sessionId)=>{if(!o.guard())return;const d=dialog('내 PT 운동 리포트'),b=d.querySelector('.pt-sheet-body');
 const checkOwner=()=>{if(!o.guard())d.close();};
 root.addEventListener('refit:session-ready',checkOwner);
 d.addEventListener('close',()=>root.removeEventListener('refit:session-ready',checkOwner),{once:true});
 b.textContent='리포트를 불러오는 중…';try{const rows=checked(await o.client.rpc('member_pt_reports',{}))||[];if(!o.guard()||!d.isConnected){d.close();return;}
 function list(){b.innerHTML='<p class="wr-note">최근 저장된 PT 리포트 최대 100건입니다.</p>'+(rows.length?rows.map((row,n)=>'<button class="pt-sheet-session" type="button" data-report="'+n+'"><strong>'+esc(row.title)+'</strong><span>'+esc(R.day(row.session_at))+' · 운동 '+(row.workout_items||[]).length+'종</span><small>부위·이전 기록·서명본 보기 →</small></button>').join(''):'<p>아직 공개된 PT 리포트가 없어요. 수업일지 저장과 트레이너 연결·운동 정보 동의를 확인해주세요.</p>');b.querySelectorAll('[data-report]').forEach(btn=>btn.onclick=()=>show(rows[Number(btn.dataset.report)]));b.scrollTop=0;}
 async function show(row){const data=dataOf(row);data.history=rows.filter(r=>r.trainer_id===row.trainer_id).map(dataOf);b.innerHTML='<button type="button" data-list>목록으로</button>'+R.markup(data)+'<details class="pt-sheet-history"><summary>확인한 서명본 보기</summary><div data-copies>불러오는 중…</div></details><p class="wr-note">리포트는 현재 일지 기준이며 서명본은 서명 당시 내용이에요.</p>';b.querySelector('[data-list]').onclick=list;b.scrollTop=0;const h=b.querySelector('[data-copies]');try{const copies=checked(await o.client.from('trainer_lesson_media').select('id,file_name,object_path,created_at').eq('session_id',row.session_id).eq('trainer_id',row.trainer_id).eq('member_id',o.memberId).eq('status','ready').order('created_at',{ascending:false}))||[];if(!o.guard()||!h.isConnected)return;h.innerHTML=copies.filter(x=>x.file_name.startsWith(api.PREFIX)).map((x,n)=>'<button type="button" data-copy="'+n+'">'+esc(R.day(x.created_at))+' 서명본 보기</button>').join('')||'저장된 서명본이 없어요.';const safe=copies.filter(x=>x.file_name.startsWith(api.PREFIX));h.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=async()=>{btn.disabled=true;try{const item=safe[Number(btn.dataset.copy)],signed=checked(await o.client.storage.from('trainer-class-media').createSignedUrl(item.object_path,300));if(!o.guard()||!h.isConnected)return;const copy=dialog('서명 당시 세션지');copy.querySelector('.pt-sheet-body').innerHTML='<p>서명 당시 내용입니다. 이후 변경된 일지는 반영되지 않아요.</p><img class="pt-sheet-copy" alt="내 PT 세션지 서명본">';copy.querySelector('img').src=signed.signedUrl;}catch{if(h.isConnected){const p=document.createElement('p');p.setAttribute('role','alert');p.textContent='서명본을 불러오지 못했어요. 다시 시도해주세요.';h.append(p);}}finally{btn.disabled=false;}});}catch{if(h.isConnected)h.textContent='서명본 목록을 불러오지 못했어요.';}}
 if(sessionId){
   const selected=rows.find(row=>row.session_id===sessionId&&row.member_id===o.memberId);
   if(selected)await show(selected);
   else{
     b.textContent='지금은 이 수업일지를 볼 수 없어요.';
     root.dispatchEvent(new Event('pacefit:reports-changed'));
   }
 }else list();}catch{if(d.isConnected)b.textContent='리포트를 불러오지 못했어요. 연결·동의 및 서버 설정을 확인하고 다시 열어주세요.';}};
})(typeof window==='undefined'?globalThis:window);

/* Personal reports can reopen legacy copies on this device. */
(function(root){'use strict';if(typeof document==='undefined')return;
 const api=root.PacefitPTSheet,R=root.PacefitWorkoutReport,esc=R.esc;
 const owner=()=>root.RefitAccountSession?.user?.id||'local';
 const db=()=>new Promise((resolve,reject)=>{const q=indexedDB.open('pacefit-workout-signatures-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('copies',{keyPath:'id'});q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
 async function savedCopies(){
  if(typeof indexedDB.databases==='function' && !(await indexedDB.databases()).some(info=>info.name==='pacefit-workout-signatures-v1'))return [];
  const database=await db();
  try{
   return await new Promise((resolve,reject)=>{
    const tx=database.transaction('copies','readonly'),request=tx.objectStore('copies').getAll();
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
   });
  }finally{database.close();}
 }
 function personalData(log){return {id:log.id,at:log.loggedAt||log.date,personal:true,sessionId:log.id,sessionAt:log.loggedAt||log.date,memberName:root.RefitAccountBridge?.getState()?.profile?.name||'내 운동',title:log.title||'개인운동',duration:log.strengthMinutes||0,version:log.loggedAt||log.date,summary:log.note||'',cardio:log.cardio||null,strengthMinutes:log.strengthMinutes,sessionTiming:log.sessionTiming,calorieEstimate:log.calorieEstimate,items:(log.items||[]).map(i=>({...i,sets:R.sets(i)}))};}

 api.personal=async (logId,justSaved=false)=>{
  const user=owner(),state=root.RefitAccountBridge?.getState(),log=state?.logs?.find(l=>l.id===logId);if(!log)return false;
  document.querySelector('#pfPersonalReport')?.close();const d=document.createElement('dialog');d.id='pfPersonalReport';d.className='pt-sheet-dialog';d.setAttribute('aria-label','개인운동 리포트');d.innerHTML='<header><strong>개인운동 리포트</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="pt-sheet-body"></div>';document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});const ended=()=>d.close();root.addEventListener('refit:session-ended',ended);d.addEventListener('close',()=>root.removeEventListener('refit:session-ended',ended),{once:true});d.showModal();const b=d.querySelector('.pt-sheet-body'),data=personalData(log);data.history=(state.logs||[]).map(personalData);const guard=()=>d.isConnected&&owner()===user;
  b.innerHTML=(justSaved?'<p class="wr-record-saved">✓ 운동 기록 저장 완료</p>':'')+R.markup(data);
  // Keep older device-only copies accessible to their original owner.
  try{
   const rows=(await savedCopies()).filter(r=>r.owner===user&&r.logId===logId)
     .sort((a,b)=>b.signedAt.localeCompare(a.signedAt));
   if(!guard()||!rows.length)return true;
   const h=document.createElement('details');
   h.className='pt-sheet-history';
   h.innerHTML='<summary>이전에 저장한 서명본</summary>'+rows.map((r,n)=>'<button type="button" data-personal-copy="'+n+'">'+esc(R.day(r.signedAt))+' 서명본 보기</button>').join('');
   b.append(h);
   h.querySelectorAll('[data-personal-copy]').forEach(btn=>btn.onclick=()=>{const r=rows[Number(btn.dataset.personalCopy)],url=URL.createObjectURL(r.blob),view=document.createElement('dialog');view.className='pt-sheet-dialog';view.innerHTML='<header><strong>개인운동 서명 당시 기록</strong><button type="button">닫기</button></header><div class="pt-sheet-body"><p>이 기기에 보관된 서명 당시 내용이에요.</p><img class="pt-sheet-copy" alt="개인운동 서명본"></div>';view.querySelector('img').src=url;document.body.append(view);view.querySelector('button').onclick=()=>view.close();view.addEventListener('close',()=>{URL.revokeObjectURL(url);view.remove();},{once:true});d.addEventListener('close',()=>view.close(),{once:true});view.showModal();});  }catch{ /* Some browsers block access to device storage. */ }
  return true;
 };
 root.PacefitShowWorkoutSummary=logId=>{if(!root.RefitAccountBridge?.getState()?.logs?.some(l=>l.id===logId))return false;api.personal(logId,true);return true;};
 function buttons(){document.querySelectorAll('#logList .log-item[data-log-id]').forEach(card=>{if(!card.dataset.logId||card.querySelector('[data-personal-report]'))return;const button=document.createElement('button');button.type='button';button.className='wr-open-report';button.dataset.personalReport=card.dataset.logId;button.textContent='운동 리포트 보기';button.onclick=e=>{e.stopPropagation();api.personal(button.dataset.personalReport);};card.append(button);});}
 const list=document.getElementById('logList');if(list){new MutationObserver(buttons).observe(list,{childList:true,subtree:true});buttons();}
})(typeof window==='undefined'?globalThis:window);
