(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const logs = () => { const items=window.RefitAccountBridge?.getState()?.logs; return Array.isArray(items)?items:[]; };
  const localISO = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const parseISO = value => new Date(`${value}T12:00:00`);
  const today = localISO(new Date());
  const categories = ['전체','가슴','등','어깨','팔','하체','복근'];
  let chosenCategory = '전체';
  let selectedDate = today;
  let shownMonth = new Date().getMonth();
  let shownYear = new Date().getFullYear();
  let chosenExercise = '';
  let performancePeriod = 'week';
  let dietCalendarDates = new Set();
  let dietCalendarRequest = 0;
  async function refreshDietCalendar(){
    const request=++dietCalendarRequest;
    const first=localISO(new Date(shownYear,shownMonth,1));
    const last=localISO(new Date(shownYear,shownMonth+1,0));
    try{
      const entries=await (window.RefitDietJournal?.history?.(first,last)||[]);
      if(request!==dietCalendarRequest)return;
      dietCalendarDates=new Set(entries.map(entry=>entry.date).filter(date=>date>=first&&date<=last));
    }catch{if(request!==dietCalendarRequest)return;dietCalendarDates=new Set();}
    renderCalendar();
  }

  const style = document.createElement('style');
  style.textContent = `
    .routine-editor{display:block}.routine-editor>.routine-add-select,.routine-editor>#addRoutineExercise,.routine-editor>small{display:none}
    .add-search-ui label{display:block;font-size:12px;font-weight:800;color:#164449}.add-search-ui input{width:100%;margin-top:7px;padding:11px 12px;border:1px solid #d9e4d8;border-radius:11px;background:white;color:#173A3E;font:inherit}
    .add-part-chips{display:flex;gap:6px;overflow-x:auto;padding:11px 0}.add-part-chips button{flex:none;border:1px solid #d9e4d8;border-radius:999px;background:#fff;padding:7px 12px;color:#07535A;font-size:11px;font-weight:800}.add-part-chips button[aria-pressed=true]{background:#07535A;color:#fff}
    .add-search-results{display:grid;gap:5px;max-height:270px;overflow:auto}.add-search-results button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 11px;border:1px solid #e2e9df;border-radius:10px;background:white;text-align:left;color:#173F43;font-size:12px}.add-search-results button:hover{background:#eef5ec}.add-search-results small{color:#66776b;white-space:nowrap}.add-search-empty{margin:5px 2px;color:#66776b;font-size:11px}
    .cardio-add{margin:14px 0;padding:17px;border:1px solid #dce8da;border-radius:16px;background:#f6faf5}.cardio-add>label{display:flex;gap:10px;align-items:center;font-size:14px;font-weight:800}.cardio-fields{display:grid;grid-template-columns:1.3fr .7fr .8fr;gap:8px;margin-top:12px}.cardio-fields label{font-size:10px;color:#5d6d60}.cardio-fields input,.cardio-fields select{display:block;width:100%;min-width:0;margin-top:5px;padding:10px;border:1px solid #dbe4d9;border-radius:9px;background:white;color:#193A3E;font:inherit}.cardio-fields[hidden]{display:none}.cardio-hint{display:block;margin-top:9px;color:#647467;font-size:11px}
    .journal-calendar,.journal-performance{margin:16px 0;padding:18px;border:1px solid #e2e9e0;border-radius:17px;background:#fbfcfa}
    .journal-overview{display:grid;grid-template-columns:minmax(260px,.9fr) minmax(340px,1.1fr);gap:14px;align-items:start;margin:12px 0}.journal-overview>.journal-calendar,.journal-overview>.journal-performance{min-width:0;margin:0;height:100%}.journal-performance>summary{list-style:none}.journal-performance>summary::-webkit-details-marker{display:none}.journal-performance[open]>summary{margin-bottom:10px}.performance-charts{grid-template-columns:1fr}.journal-calendar h3,.journal-performance h3{margin:0;color:#123B3F;font-size:16px}.calendar-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.calendar-head button{border:1px solid #dce5d9;border-radius:10px;background:white;padding:7px 10px;color:#07535A}.calendar-head strong{font-size:14px}.calendar-weekdays,.calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}.calendar-weekdays{margin-top:16px;color:#7b897e;font-size:10px}.calendar-grid{margin-top:7px}.calendar-day{min-height:55px;border:1px solid transparent;border-radius:10px;background:transparent;color:#173F43;font-size:12px}.calendar-day[aria-pressed=true]{background:#E5F3EE;border-color:#80AAA4}.calendar-day[data-today=true]{font-weight:900}.calendar-day:focus-visible{outline:2px solid #07535A}.calendar-day .day-face{display:block;margin-top:3px;font-size:15px}.calendar-day .day-count{display:block;color:#38676A;font-size:9px}.calendar-empty{min-height:55px}.calendar-day-panel{margin-top:14px;padding-top:12px;border-top:1px solid #e0e8df}.calendar-day-panel h4{margin:0 0 8px;font-size:13px}.calendar-session{padding:12px;margin-top:7px;border-radius:11px;background:white;border:1px solid #e3e9e1}.calendar-session-heading{font-size:12px;font-weight:800}.calendar-session-exercises{margin:8px 0 0;padding:0;list-style:none;display:grid;gap:5px}.calendar-session-exercises li{padding:7px 9px;border-radius:8px;background:#f4f8f3;color:#245357;font-size:11px;line-height:1.4}.calendar-session details{margin-top:8px}.calendar-session details summary{cursor:pointer;font-size:11px;color:#38676A}.calendar-session .log-details{display:grid;gap:10px;margin-top:10px}.calendar-session .log-exercise-block{min-width:0;padding:9px;border:1px solid #e5ebe3;border-radius:9px;background:#fff}.calendar-session .log-exercise-title{margin-bottom:6px;color:#245357;font-size:11px;font-weight:800;overflow-wrap:anywhere}.calendar-session .log-set-row{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;padding:4px 0;border-top:1px solid #edf1eb;font-size:10px;line-height:1.4}.calendar-session .log-set-row span:last-child{text-align:right;color:#4D6F70;font-variant-numeric:tabular-nums}.calendar-session .log-detail-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:start;padding:5px 0;border-top:1px solid #edf1eb;font-size:10px}.calendar-session .log-detail-row>span:last-child{text-align:right;color:#4D6F70}.calendar-session .log-note{white-space:pre-wrap;overflow-wrap:anywhere}
    body[data-view="workout"] #journalCard,body[data-view="journal"] #journalCard{display:block!important;min-width:0}#journalCard>.card-head{align-items:center}#journalCard>.journal-calendar,#journalCard>.journal-disclosure,#journalCard>.journal-performance{width:100%;min-width:0}#journalDisclosure:not([open])>:not(summary){display:none!important}#journalDisclosure>.history-ranges{display:none!important}#journalDisclosure .range-caption{display:none!important}#journalDisclosure>summary{display:list-item!important;list-style:revert!important;pointer-events:auto!important}.journal-performance>summary{cursor:pointer;font-size:15px;font-weight:800;color:#123B3F}.journal-disclosure>summary{font-size:14px}.journal-performance select{max-width:100%;margin:13px 0;padding:9px;border:1px solid #dce5d9;border-radius:9px;background:white;font:inherit}.performance-charts{display:grid;gap:13px}.performance-chart{padding:12px;border-radius:12px;background:#fff;border:1px solid #e4ebe2}.performance-chart strong{display:block;font-size:12px}.performance-chart svg{display:block;width:100%;height:auto;max-height:150px}.performance-chart .chart-axis{display:flex;justify-content:space-between;color:#748477;font-size:10px}.performance-note{margin:10px 0 0;color:#607364;font-size:11px;line-height:1.5}.performance-note a{color:#07535A;font-weight:800}
    @media(max-width:900px){.journal-overview{grid-template-columns:minmax(0,1fr);gap:10px;width:100%;max-width:100%}.journal-overview>.journal-calendar,.journal-overview>.journal-performance{width:100%;min-width:0;height:auto;box-sizing:border-box}.journal-calendar{order:0}.journal-performance{order:1}.journal-performance>*{max-width:100%;min-width:0}.performance-charts,.performance-chart{min-width:0;max-width:100%}}
    @media(max-width:520px){.cardio-fields{grid-template-columns:1fr 1fr}.cardio-fields label:first-child{grid-column:1/-1}.journal-calendar,.journal-performance{padding:13px}.calendar-day{min-height:48px}.calendar-empty{min-height:48px}#journalCard>.card-head p{display:none}}
  `;
  style.textContent += `.performance-period{display:flex;gap:7px;margin:10px 0 14px}.performance-period button{padding:8px 14px;border:1px solid #cadbd6;border-radius:999px;background:#fff;color:#15534d;font:inherit;font-size:12px;font-weight:800;cursor:pointer}.performance-period button[aria-pressed="true"]{background:#15534d;color:#fff}.journal-performance label[for="performanceExercise"]{display:block;margin-top:16px;font-size:12px;font-weight:800}.journal-performance #performanceExercise{width:100%;margin-top:6px}`;
  style.textContent += `.overall-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.overall-stats>div,.overall-chart,.overall-diet{min-width:0;padding:11px;border:1px solid #e1e9e5;border-radius:12px;background:#fff}.overall-stats small{display:block;color:#607a76;font-size:10px}.overall-stats strong{display:block;margin:4px 0;color:#123b3f;font-size:13px;overflow-wrap:anywhere}.overall-chart>strong,.overall-diet>strong{display:block;color:#123b3f;font-size:12px}.overall-chart>small,.overall-diet p{font-size:10px;color:#607a76}.overall-bars{display:flex;align-items:end;gap:4px;min-height:112px;margin:9px 0 3px}.overall-bar{display:grid;align-items:end;justify-items:center;flex:1;min-width:0}.overall-bar i{display:block;width:min(80%,28px);min-height:3px;border-radius:5px 5px 0 0}.overall-bar small{white-space:nowrap;font-size:9px;color:#68817b}.overall-bar-value{font-size:9px;color:#315d53}.performance-exercise-detail{border-top:1px solid #e0e9e4;padding-top:10px}.performance-exercise-detail>summary{cursor:pointer;color:#15534d;font-size:12px;font-weight:800}`;
  style.textContent += `.journal-overview{grid-template-columns:minmax(0,1fr);width:100%;max-width:100%;box-sizing:border-box}.journal-overview>.journal-calendar,.journal-overview>.journal-performance{width:100%;min-width:0;height:auto;box-sizing:border-box}.journal-performance>*{max-width:100%;min-width:0}.performance-charts,.performance-chart{min-width:0;max-width:100%}.journal-performance>summary{display:flex;align-items:center;gap:14px;min-height:48px;padding:8px 4px;line-height:1.45}`;
  style.textContent += `.overall-chart-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:5px;border-radius:14px;background:#e7efec}.overall-chart-tabs button{min-width:0;min-height:40px;padding:7px 3px;border:0;border-radius:10px;background:transparent;color:#315d53;font:inherit;font-size:11px;font-weight:800;cursor:pointer}.overall-chart-tabs button[aria-selected="true"]{background:#15534d;color:#fff;box-shadow:0 2px 7px #123b3f25}.overall-chart-panel[hidden]{display:none!important}.overall-chart-panel>.overall-chart,.overall-chart-panel>.overall-diet{margin:0}`;
  document.head.append(style);
  const compactStyle=document.createElement('style');
  compactStyle.textContent=`.calendar-session-exercises{list-style:none;padding:0;margin:10px 0;display:grid;gap:6px}.calendar-session-exercises li{padding:8px 10px;border-radius:9px;background:#edf4f3}.log-exercise-block{margin:9px 0;padding:11px;border-radius:12px;background:#f0f5f6;border:1px solid #e2ebeb}.log-exercise-block summary{cursor:pointer;list-style:none}.log-exercise-block summary::-webkit-details-marker{display:none}.log-exercise-title{font-weight:850;color:#173c42}.log-exercise-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:9px 0}.log-exercise-stats span{padding:7px;border-radius:8px;background:#fff;text-align:center;font-size:11px}.log-exercise-stats b{display:block;font-size:13px;color:#173c42}.log-exercise-more{font-size:11px;color:#315d53}.log-exercise-block .log-set-row{padding:6px 8px;margin-top:4px;border-radius:7px;background:#fff}@media(max-width:520px){.log-exercise-stats span{font-size:10px}.log-exercise-stats b{font-size:12px}}`;
  document.head.append(compactStyle);

  const editor = $('.routine-editor');
  editor.insertAdjacentHTML('afterbegin', `<details class="add-search-fold"><summary>＋ 운동 추가</summary><div class="add-search-ui"><label for="addExerciseSearch">운동 이름 검색</label><input id="addExerciseSearch" type="search" autocomplete="off" placeholder="운동 이름 검색" aria-describedby="addExerciseHint"><div class="add-part-chips" role="group" aria-label="운동 부위 선택"></div><div class="add-search-results" id="addExerciseResults" aria-live="polite"></div><small class="add-search-empty" id="addExerciseHint">이름을 모르겠다면 운동할 부위를 눌러보세요.</small></div></details>`);
  const workoutOverview=$('#workoutCard .workout-overview');
  const exerciseList=$('#exerciseList');
  if(workoutOverview&&exerciseList){workoutOverview.insertAdjacentElement('afterend',editor);editor.insertAdjacentElement('afterend',exerciseList);}
  style.textContent += `.add-search-fold{margin:12px 0;border-radius:17px;background:#e6eee9;color:#173d35}.add-search-fold>summary{min-height:44px;display:flex;align-items:center;padding:10px 15px;cursor:pointer;font-size:13px;font-weight:800;list-style:none}.add-search-fold>summary::-webkit-details-marker{display:none}.add-search-fold .add-search-ui{padding:0 14px 13px}.add-search-fold:not([open]){background:#e3ece6}`;
  const search = $('#addExerciseSearch');
  const chips = $('.add-part-chips');
  const results = $('#addExerciseResults');
  const fold = editor.querySelector('.add-search-fold');
  const hint=$('#addExerciseHint');
  hint.setAttribute('role','status');
  results.before(hint);
  const done = document.createElement('button');
  done.type='button';
  done.className='pf-add-done';
  fold.querySelector('.add-search-ui').append(done);
  done.onclick=()=>{fold.open=false;fold.querySelector('summary').focus({preventScroll:true});document.querySelector('.pf-focus-controls').scrollIntoView({block:'start'});};
  fold.ontoggle=()=>{if(fold.open)searchOptions();};
  let searchLimit=8,lastSearchKey='';
  function searchOptions() {
    const source = $('#addRoutineSelect');
    const query = search.value.trim().toLocaleLowerCase('ko-KR');
    const searchKey=query+'|'+chosenCategory;if(searchKey!==lastSearchKey){lastSearchKey=searchKey;searchLimit=8;}
    if (!fold.open) return;
    shortcuts?.refresh();
    const current = window.getCurrentRoutine(window.getPlan().split);
    const included=new Set(current.map(row=>row.name));
    done.textContent=current.length ? '목록 보기 · '+current.length+'개' : '닫기';
    if (!query && chosenCategory === '전체') {

      const recent = [...logs()]
        .sort((a,b)=>String(b.date).localeCompare(String(a.date)))
        .slice(0,20).flatMap(log=>(log.items||[]).map(item=>item.name));
      const names = new Set([...recent,'스쿼트','체스트 프레스','랫 풀다운','레그 프레스','시티드 로우','덤벨 숄더 프레스']);
      const available = new Set([...source.options].filter(o=>!o.disabled && o.value).map(o=>o.value));
      const quick = [...names].filter(name=>available.has(name) && !included.has(name)).slice(0,6);
      results.innerHTML=quick.map(name=>`<div class="pf-choice"><button type="button" data-add-name="${esc(name)}"><span>${esc(name)}</span><small>＋ 추가</small></button></div>`).join('');
      results.querySelectorAll('[data-add-name]').forEach(b=>b.after(window.PacefitPicks.star(b.dataset.addName)));
      $('#addExerciseHint').textContent=quick.length?'최근 운동과 기본 운동':'';
      return;
    }
    const options = [...source.querySelectorAll('optgroup')].flatMap(group => [...group.querySelectorAll('option')].map(option => ({name:option.value,category:group.label,disabled:option.disabled})));
    const matches = options.filter(item => !item.disabled && !included.has(item.name) && (chosenCategory === '전체' || item.category === chosenCategory) && (!query || (window.PacefitExerciseSearch?window.PacefitExerciseSearch.matches(item.name,query):item.name.toLocaleLowerCase('ko-KR').includes(query))));
    if(query&&window.PacefitExerciseSearch)matches.sort((a,b)=>window.PacefitExerciseSearch.score(b.name,query)-window.PacefitExerciseSearch.score(a.name,query));
    results.innerHTML = matches.slice(0,searchLimit).map(item => `<div class="pf-choice"><button type="button" data-add-name="${esc(item.name)}"><span>${esc(item.name)}</span><small>${esc(item.category)} · 추가</small></button></div>`).join('') || `<p class="add-search-empty">맞는 운동이 없어요. 다른 부위나 이름으로 찾아보세요.</p>`;
    results.querySelectorAll('[data-add-name]').forEach(b=>b.after(window.PacefitPicks.star(b.dataset.addName)));
    if(matches.length>searchLimit)results.insertAdjacentHTML('beforeend','<button type="button" data-search-more>검색 결과 더 보기</button>');
    $('#addExerciseHint').textContent = matches.length>searchLimit?`${matches.length}개 중 ${searchLimit}개 표시 · 정확한 이름 순으로 보여요.`:`${matches.length}개 운동`;
  }
  function renderChips() {
    chips.innerHTML = categories.map(category => `<button type="button" data-category="${category}" aria-pressed="${chosenCategory===category}">${category}</button>`).join('');
  }
  chips.onclick = event => { const button=event.target.closest('[data-category]'); if(!button)return; chosenCategory=button.dataset.category; renderChips(); searchOptions(); };
  search.oninput = searchOptions;
  const shortcuts=window.PacefitPicks?.strip(search.previousElementSibling,addByName,name=>[...$('#addRoutineSelect').options].some(o=>!o.disabled&&o.value===name)&&!window.getCurrentRoutine(window.getPlan().split).some(item=>item.name===name));
    results.onclick = event => { if(event.target.closest('[data-search-more]')){searchLimit+=16;searchOptions();return;}const button=event.target.closest('[data-add-name]'); if(!button)return; const name=button.dataset.addName;addByName(name);};
  function addByName(name){
    const active=document.body.classList.contains('pf-workout-focus');
    if(window.getCurrentRoutine(window.getPlan().split).some(item=>item.name===name))return;
    if(!window.PacefitAddExercise(name))return;
    search.value='';
    search.blur();
    results.scrollTop=0;
    searchOptions();
    if(active||document.body.classList.contains('pf-workout-focus')){
      fold.open=false;
      requestAnimationFrame(()=>document.querySelector('.pf-focus-toolbar').scrollIntoView({block:'start'}));
    }
    else $('#addExerciseHint').textContent=name+' 추가 완료';
  };
  const oldPlan = window.renderPlan;
  window.renderPlan = function () { oldPlan(); renderChips(); searchOptions(); };

  $('#exerciseList').insertAdjacentHTML('afterend', `<section class="cardio-add" aria-label="유산소 운동 추가"><label><input type="checkbox" id="cardioEnabled"> 오늘 운동 끝에 유산소 추가</label><div class="cardio-fields" id="cardioFields" hidden><label>운동 종류<select id="cardioType"><option>걷기</option><option>러닝</option><option>실내 자전거</option><option>일립티컬</option><option>계단 오르기</option><option>로잉 머신</option><option>줄넘기</option><option>기타</option></select></label><label>시간 (분)<input id="cardioMinutes" type="number" min="1" max="240" step="1" placeholder="예: 20"></label><label>거리 (km, 선택)<input id="cardioDistance" type="number" min="0" max="100" step="0.1" placeholder="선택"></label></div><small class="cardio-hint">유산소만 기록해도 저장할 수 있어요.</small></section>`);
  $('#cardioEnabled').onchange = () => { $('#cardioFields').hidden = !$('#cardioEnabled').checked; if ($('#cardioEnabled').checked) $('#cardioMinutes').focus(); };
  $('#cardioFields').insertAdjacentHTML('beforeend','<label data-cardio-motion>속도 (km/h, 선택)<input id="cardioSpeed" type="number" min="0.1" max="30" step="0.1" placeholder="예: 5"></label><label data-cardio-motion>경사 (%, 선택)<input id="cardioGrade" type="number" min="0" max="15" step="0.5" placeholder="미입력 시 평지 0%"></label><small class="cardio-hint" data-cardio-motion style="grid-column:1/-1">걷기 3.1~6km/h · 러닝 8.1~20km/h, 경사 0~15%에서 속도·경사식으로 추정해요. 범위 밖은 기록만 저장해요. 같은 속도·경사로 이어간 구간의 참고값이며 손잡이 지지·인터벌은 반영하지 못해요.</small>');
  const syncMotion=()=>document.querySelectorAll('[data-cardio-motion]').forEach(n=>n.hidden=!['걷기','러닝'].includes($('#cardioType').value));
  $('#cardioType').addEventListener('change',syncMotion);syncMotion();
  window.PacefitCardio = {
    read() {
      if (!$('#cardioEnabled').checked) return {data:null,error:null};
      const minutes=Number($('#cardioMinutes').value), rawDistance=$('#cardioDistance').value.trim(), distance=rawDistance===''?null:Number(rawDistance);
      if (!Number.isInteger(minutes) || minutes<1 || minutes>240) { $('#cardioMinutes').focus(); return {data:null,error:'유산소 시간을 1~240분으로 입력해주세요.'}; }
      if (distance!==null && (!Number.isFinite(distance) || distance<0 || distance>100)) { $('#cardioDistance').focus(); return {data:null,error:'유산소 거리를 0~100km로 입력해주세요.'}; }
      const motion=['걷기','러닝'].includes($('#cardioType').value),speedRaw=$('#cardioSpeed').value.trim(),gradeRaw=$('#cardioGrade').value.trim(),speedKmh=motion&&speedRaw!==''?Number(speedRaw):null,gradePercent=motion&&gradeRaw!==''?Number(gradeRaw):null;
      if(speedKmh!==null&&(!Number.isFinite(speedKmh)||speedKmh<.1||speedKmh>30))return {data:null,error:'속도는 0.1~30km/h로 입력해주세요.'};
      if(gradePercent!==null&&(!Number.isFinite(gradePercent)||gradePercent<0||gradePercent>15))return {data:null,error:'경사는 0~15%로 입력해주세요.'};
      if(gradePercent!==null&&speedKmh===null)return {data:null,error:'경사를 반영하려면 속도도 입력해주세요.'};
      return {data:{type:$('#cardioType').value,minutes,distance,speedKmh,gradePercent},error:null};
    },
    clear() { $('#cardioEnabled').checked=false; $('#cardioFields').hidden=true; $('#cardioMinutes').value=''; $('#cardioDistance').value=''; $('#cardioSpeed').value=''; $('#cardioGrade').value=''; }
  };

  const card = $('#journalCard');
  card.querySelector('.card-head p').textContent = '달력에서 날짜를 눌러 기록을 보고, 최근 7일과 운동 변화를 확인해요.';
  const journalHead=card.querySelector('.card-head');if(journalHead&&!$('#exportWorkoutImage'))journalHead.insertAdjacentHTML('beforeend','<button type="button" class="view-all" id="exportWorkoutImage" style="width:auto;margin:0;padding:8px 11px">이미지로 저장</button>');
  $('#exportWorkoutImage')?.addEventListener('click',()=>{const data=logs().slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);if(!data.length){alert('저장할 운동 기록이 아직 없어요.');return;}const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=900;const ctx=canvas.getContext('2d');ctx.fillStyle='#f5f8f4';ctx.fillRect(0,0,1200,900);ctx.fillStyle='#174b3b';ctx.fillRect(0,0,1200,155);ctx.fillStyle='#fff';ctx.font='bold 42px sans-serif';ctx.fillText('페이스핏 · 운동 기록',64,76);ctx.font='24px sans-serif';ctx.fillText(`${data.length}회 기록 · 최근 운동 요약`,66,120);const counts=data.slice(0,7).reverse(),max=Math.max(1,...counts.map(row=>(row.items||[]).reduce((sum,item)=>sum+(Number(item.weight)||0)*(Number(item.sets)||0)*(Number(item.reps)||0),0)));counts.forEach((row,index)=>{const x=80+index*150,h=210*((row.items||[]).reduce((sum,item)=>sum+(Number(item.weight)||0)*(Number(item.sets)||0)*(Number(item.reps)||0),0)/max);ctx.fillStyle='#c4e64c';ctx.fillRect(x,385-h,72,h);ctx.fillStyle='#31584b';ctx.font='18px sans-serif';ctx.fillText(row.date.slice(5),x,415);});ctx.fillStyle='#173b32';ctx.font='bold 22px sans-serif';ctx.fillText('최근 기록',70,485);data.forEach((row,index)=>{const y=535+index*31;if(y>850)return;ctx.fillStyle=index%2?'#fff':'#eaf1eb';ctx.fillRect(65,y-22,1070,29);ctx.fillStyle='#173b32';ctx.font='17px sans-serif';const names=(row.items||[]).slice(0,3).map(item=>`${item.name} ${item.weight||0}kg`).join(' · ');ctx.fillText(`${row.date}   ${row.title||'운동 기록'}   ${names||`유산소 ${row.cardio?.minutes||0}분`}`,80,y);});const link=document.createElement('a');link.download=`페이스핏-운동기록-${today}.png`;link.href=canvas.toDataURL('image/png');link.click();});
  const clipboard = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="7" y="2" width="6" height="4" rx="1.5"/><path d="M7 10h6M7 14h4"/></svg>';
  const lessonIcon = '<span class="day-lesson" aria-hidden="true">'+clipboard+'</span>';
  const personalDot = '<span class="day-personal" aria-hidden="true"></span>';
  const mealDot = '<span class="day-meal" aria-hidden="true"></span>';
  const authorTag = trainer => '<span class="calendar-author">'+(trainer?'트레이너 수업일지':'개인운동')+'</span>';
  card.querySelector('#journalDisclosure').insertAdjacentHTML('beforebegin', `<section class="journal-calendar" aria-label="운동일지 달력"><div class="calendar-head"><h3>운동 달력</h3><button type="button" id="calendarPrev" aria-label="이전 달">‹</button><strong id="calendarMonth"></strong><button type="button" id="calendarNext" aria-label="다음 달">›</button></div><div class="calendar-key"><span>${personalDot}개인운동</span><span>${lessonIcon}트레이너 수업일지</span><span>${mealDot}식단</span></div><div id="calendarReportStatus" role="status"></div><div class="calendar-weekdays" aria-hidden="true"><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span><span>일</span></div><div class="calendar-grid" id="calendarGrid"></div><div class="calendar-day-panel" id="calendarDayLogs"></div></section>`);
  $('#journalDisclosure').insertAdjacentHTML('afterend', `<details class="journal-performance" aria-label="운동·식단 기록 흐름"><summary>운동·식단 기록 흐름</summary><div class="performance-period" role="group" aria-label="기록 기간"><button type="button" data-performance-period="week" aria-pressed="true">주별</button><button type="button" data-performance-period="month" aria-pressed="false">월별</button></div><div class="performance-charts" id="performanceCharts" aria-live="polite"></div><details class="performance-exercise-detail"><summary>종목별 중량·횟수 자세히 보기</summary><label for="performanceExercise">비교할 운동</label><select id="performanceExercise"></select><div id="performanceExerciseCharts"></div><p class="performance-note">같은 운동·기구의 최고 무게와 횟수를 비교합니다. 자세·휴식·노력 정도가 다르면 근력 향상으로 단정하기 어려워요. <a href="./docs/운동기록-변화-근거.md" target="_blank" rel="noopener">자료와 해석 기준 보기</a></p></details></details>`);
  $('#journalDisclosure').open=false;
  const journalOverview=document.createElement("div");journalOverview.className="journal-overview";const calendarSection=card.querySelector(".journal-calendar"),performanceSection=card.querySelector(".journal-performance");card.insertBefore(journalOverview,card.querySelector("#journalDisclosure"));journalOverview.append(calendarSection,performanceSection);performanceSection.open=false;
  function effortFace(log) {
    const effort=String(log.effort||'');
    if (/통증/.test(effort)) return '😣';
    if (/힘들|어려|매우/.test(effort)) return '🥵';
    if (/쉬웠|가벼|편했/.test(effort)) return '😊';
    return '🙂';
  }
  function detailRows(log) {
    if(window.PacefitWorkoutSummaryHTML)return window.PacefitWorkoutSummaryHTML(log);
    const items=(log.items||[]).map(item => {
      const sets=Array.isArray(item.setDetails)&&item.setDetails.length ? item.setDetails : Array.from({length:Number(item.sets)||1},()=>({weight:item.weight,reps:item.reps}));
      const highest=Math.max(0,...sets.map(set=>Number(set.weight)||0));
      const totalReps=sets.reduce((sum,set)=>sum+(Number(set.reps)||0),0);
      return `<details class="log-exercise-block"><summary><span class="log-exercise-title">${esc(item.name)}${item.equipment?` · ${esc(item.equipment)}`:''}</span><span class="log-exercise-compact">${sets.length}세트 · ${totalReps}회</span></summary><div class="log-exercise-stats"><span>최고 중량<b>${esc(highest)}kg</b></span><span>세트<b>${sets.length}세트</b></span><span>총 횟수<b>${totalReps}회</b></span></div>${sets.map((set,n)=>`<div class="log-set-row"><span>${n+1}세트</span><span>${esc(set.weight)}kg × ${esc(set.reps)}회${Number.isFinite(Number(set.rpe))&&set.rpe!=null?` · RPE ${esc(set.rpe)}`:''}</span></div>`).join('')}</details>`;
    }).join('');
    return items;
  }
  let calendarReports = new Map(), reportRequest = 0, lastReportLoad = 0;
  const memberSession = () => {
    const s=window.RefitAccountSession;
    return s?.exerciseConsent && s.user?.id && s.client?.rpc ? s : null;
  };
  function clearReports(){
    reportRequest++;
    calendarReports.clear();
    lastReportLoad=0;
    $('#calendarReportStatus').replaceChildren();
  }
  async function refreshReports(){
    if(document.body.dataset.view!=='journal')return;
    const s=memberSession();
    if(!s || !window.PacefitPTSheet?.readMember)return;
    const request=++reportRequest;
    const valid=()=>request===reportRequest && memberSession()===s;
    const status=$('#calendarReportStatus');
    lastReportLoad=Date.now();
    try {
      const query=s.client.rpc('member_pt_reports',{});
      const {data,error}=await query.select('session_id,member_id,session_at,title');
      if(!valid())return;
      if(error||!Array.isArray(data))throw Error();
      const next=new Map();
      const lessonTime=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'});
      for(const row of data){
        if(row.member_id!==s.user.id||!row.session_id||!Number.isFinite(Date.parse(row.session_at)))continue;
        const date=window.PacefitWorkoutReport.day(row.session_at);
        if(!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
        if(!next.has(date))next.set(date,[]);
        next.get(date).push({id:row.session_id,title:row.title||'PT 수업',time:lessonTime.format(new Date(row.session_at))});
      }
      calendarReports=next;
      status.replaceChildren();
    } catch {
      if(!valid())return;
      calendarReports.clear();
      status.innerHTML='PT 수업일지를 불러오지 못했어요. <button type="button">다시 시도</button>';
      status.querySelector('button').onclick=refreshReports;
    }
    const focused=$('#calendarGrid :focus')?.dataset.date;
    renderCalendar();
    if(focused)$('#calendarGrid [data-date="'+focused+'"]')?.focus({preventScroll:true});
  }
  function openJournal(){
    clearReports();
    renderCalendar();
    refreshReports();
  }
  window.addEventListener('pacefit:view-changed',e=>{
    if(e.detail?.view==='journal')openJournal();
    else if(lastReportLoad||calendarReports.size){clearReports();renderCalendar();}
  });
  window.addEventListener('refit:session-ready',openJournal);
  window.addEventListener('pacefit:reports-changed',openJournal);
  window.addEventListener('refit:session-ended',()=>{clearReports();renderCalendar();});
  window.addEventListener('focus',()=>{
    if(document.body.dataset.view==='journal' && Date.now()-lastReportLoad>60000)refreshReports();
  });
  $('#calendarDayLogs').addEventListener('click',event=>{
    const button=event.target.closest('button[data-lesson-report]');
    if(!button)return;
    const s=memberSession(),id=button.dataset.lessonReport;
    if(!s||!calendarReports.get(selectedDate)?.some(row=>row.id===id))return;
    window.PacefitPTSheet.readMember({client:s.client,memberId:s.user.id,guard:()=>memberSession()===s},id);
  });

  function dayCell(day,iso,entries){
    const personal=entries.filter(log=>log.source!=='trainer').length;
    const shared=entries.length-personal+(calendarReports.get(iso)?.length||0);
    const food=dietCalendarDates.has(iso);
    const labels=[`${shownMonth+1}월 ${day}일`];
    if(personal)labels.push(`개인운동 ${personal}회`);
    if(shared)labels.push(`트레이너 수업일지 ${shared}건`);
    if(food)labels.push('식단 기록 있음');
    return `<button type="button" class="calendar-day" data-date="${iso}" data-today="${iso===today}" aria-pressed="${iso===selectedDate}" aria-label="${labels.join(', ')}">
      <span>${day}</span><span class="day-marks" aria-hidden="true">${personal?personalDot:''}${shared?lessonIcon:''}${food?mealDot:''}</span>
      ${entries.length>1?`<span class="day-count">${entries.length}회</span>`:''}</button>`;
  }
  function reportRow(row){
    return `<article class="calendar-shared">
      <button type="button" data-lesson-report="${esc(row.id)}">
        <span>${authorTag(true)}<time>${esc(row.time)}</time><strong>${esc(row.title)}</strong></span>
        <span>일지 보기 ›</span>
      </button></article>`;
  }


  function renderCalendar() {
    const first=new Date(shownYear,shownMonth,1), offset=(first.getDay()+6)%7, count=new Date(shownYear,shownMonth+1,0).getDate();
    $('#calendarMonth').textContent=`${shownYear}년 ${shownMonth+1}월`;
    const byDate=new Map();
    logs().forEach(log=>{if(!byDate.has(log.date))byDate.set(log.date,[]);byDate.get(log.date).push(log)});
    $('#calendarGrid').innerHTML=Array.from({length:offset},()=>'<span class="calendar-empty"></span>').join('')+Array.from({length:count},(_,i)=>{
      const day=i+1, iso=localISO(new Date(shownYear,shownMonth,day)), dayLogs=byDate.get(iso)||[];
      return dayCell(day,iso,dayLogs);
    }).join('');
    const dayLogs=byDate.get(selectedDate)||[];
    const lessons=calendarReports.get(selectedDate)||[];
    const personal=dayLogs.filter(log=>log.source!=='trainer').length;
    const shared=dayLogs.length-personal+lessons.length;
    const counts=[personal&&`개인운동 ${personal}회`,shared&&`수업일지 ${shared}건`].filter(Boolean);
    const dateText=parseISO(selectedDate).toLocaleDateString('ko-KR',{year:'numeric',month:'long',day:'numeric'});

    $('#calendarDayLogs').innerHTML=`<h4>${dateText}${counts.length?' · '+counts.join(' · '):''}</h4>`+
      lessons.map(reportRow).join('')+(dayLogs.map(log=>`<article class="calendar-session log-item" data-log-id="${esc(log.id||'')}"><div class="calendar-session-heading">${authorTag(log.source==='trainer')}${effortFace(log)} ${esc(log.title||'운동 기록')} · ${esc(log.effort||'난이도 미기록')}</div><div class="log-details">${detailRows(log)}</div>${log.cardio?`<p class="log-note">유산소 · ${esc(log.cardio.type||'기록')} ${esc(log.cardio.minutes||0)}분</p>`:''}${log.note?`<p class="log-note">${esc(log.note)}</p>`:''}${(log.photoIds||[]).length?`<details><summary>사진 보기</summary><div class="log-photo-grid">${log.photoIds.map((id,n)=>`<img data-photo-id="${esc(id)}" alt="운동 사진 ${n+1}">`).join('')}</div></details>`:''}</article>`).join('')||(!lessons.length?'<p class="add-search-empty">이날의 운동 기록이 없어요.</p>':''));
    if (window.hydrateLogPhotos) window.hydrateLogPhotos();
  }
  $('#calendarPrev').onclick=()=>{shownMonth--;if(shownMonth<0){shownMonth=11;shownYear--;}dietCalendarDates=new Set();renderCalendar();refreshDietCalendar()};
  $('#calendarNext').onclick=()=>{shownMonth++;if(shownMonth>11){shownMonth=0;shownYear++;}dietCalendarDates=new Set();renderCalendar();refreshDietCalendar()};
  window.addEventListener('pacefit:diet-updated',refreshDietCalendar);
  $('#calendarGrid').onclick=event=>{const day=event.target.closest('[data-date]');if(!day)return;selectedDate=day.dataset.date;renderCalendar()};
  window.PacefitJournalSelectDate=date=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;selectedDate=date;shownYear=Number(date.slice(0,4));shownMonth=Number(date.slice(5,7))-1;dietCalendarDates=new Set();renderCalendar();refreshDietCalendar();document.getElementById('journalCard')?.scrollIntoView({block:'start'});};
  function pointsFor(key) {
    return logs().flatMap(log => (log.items||[]).filter(item=>JSON.stringify([item.name,item.equipment||''])===key).map(item=>{
      const sets=Array.isArray(item.setDetails)&&item.setDetails.length?item.setDetails:[{weight:item.weight,reps:item.reps}];
      const valid=sets.filter(set=>Number.isFinite(Number(set.weight))&&Number.isInteger(Number(set.reps))&&Number(set.reps)>0).sort((a,b)=>Number(b.weight)-Number(a.weight)||Number(b.reps)-Number(a.reps));
      return valid.length?{date:log.date,weight:Number(valid[0].weight),reps:Number(valid[0].reps),loggedAt:log.loggedAt||''}:null;
    }).filter(Boolean)).sort((a,b)=>a.date.localeCompare(b.date)||a.loggedAt.localeCompare(b.loggedAt)).slice(-300);
  }
  function groupedPoints(points) {
    const grouped=new Map();
    for(const point of points){
      const d=parseISO(point.date),start=performancePeriod==='month'?new Date(d.getFullYear(),d.getMonth(),1):new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);
      const date=localISO(start),old=grouped.get(date);
      if(!old||point.weight>old.weight||(point.weight===old.weight&&point.reps>old.reps))grouped.set(date,{...point,date});
    }
    return [...grouped.values()].sort((a,b)=>a.date.localeCompare(b.date)).slice(-12);
  }
  function chart(title,points,field,unit) {
    const values=points.map(point=>point[field]), min=Math.min(...values), max=Math.max(...values), floor=Math.max(0,min-(max-min||1)*.2), ceiling=max+(max-min||1)*.2;
    const coords=values.map((value,i)=>({x:34+i*(532/Math.max(1,values.length-1)),y:140-(value-floor)/(ceiling-floor)*110}));
    const path=coords.map((point,i)=>`${i?'L':'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    const change=values.at(-1)-values[0], changeText=`${change>0?'+':''}${Number(change.toFixed(1))}${unit}`;
    return `<div class="performance-chart"><strong>${title} · 최근 ${values.at(-1)}${unit} (${changeText})</strong><svg viewBox="0 0 600 165" role="img" aria-label="${title}: ${values.map((value,i)=>`${points[i].date} ${value}${unit}`).join(', ')}"><path d="M34 140H566" stroke="#dbe7d9" fill="none"/><path d="${path}" stroke="#07535A" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${coords.map((point,i)=>`<circle cx="${point.x}" cy="${point.y}" r="4" fill="#07535A"><title>${esc(points[i].date)} · ${values[i]}${unit}</title></circle>`).join('')}<text x="0" y="25" font-size="11" fill="#4D6F70">${Number(ceiling.toFixed(1))}</text><text x="0" y="143" font-size="11" fill="#4D6F70">${Number(floor.toFixed(1))}</text></svg><div class="chart-axis"><span>${esc(points[0].date)}</span><span>${esc(points.at(-1).date)}</span></div></div>`;
  }
  function renderPerformance() {
    const keys=[...new Set(logs().flatMap(log=>(log.items||[]).map(item=>JSON.stringify([item.name,item.equipment||'']))))];
    const select=$('#performanceExercise');
    if(!keys.includes(chosenExercise))chosenExercise=keys.at(-1)||'';
    select.innerHTML=keys.map(key=>{const [name,equipment]=JSON.parse(key);return `<option value="${esc(key)}">${esc(name)}${equipment?` · ${esc(equipment)}`:''}</option>`}).join('');
    select.value=chosenExercise;
    const points=chosenExercise?groupedPoints(pointsFor(chosenExercise)):[];
    $('#performanceExerciseCharts').innerHTML=points.length<2?`<p class="add-search-empty">${points.length?'같은 운동을 한 번 더 기록하면 종목별 변화가 나타나요.':'운동을 기록하면 종목별 변화가 나타나요.'}</p>`:chart('세트 최고 무게',points,'weight','kg')+chart('그 무게에서의 반복',points,'reps','회');
    renderOverallPerformance();
  }
  let overallRenderId=0,overallChart='sessions';
  const periodStart=date=>performancePeriod==='month'?new Date(date.getFullYear(),date.getMonth(),1):new Date(date.getFullYear(),date.getMonth(),date.getDate()-(date.getDay()+6)%7);
  const periodLabel=date=>performancePeriod==='month'?`${date.getMonth()+1}월`:`${date.getMonth()+1}/${date.getDate()}`;
  function bars(title,rows,key,unit,color){
    const max=Math.max(1,...rows.map(row=>row[key]||0));
    return `<section class="overall-chart"><strong>${title}</strong><div class="overall-bars" role="img" aria-label="${esc(rows.map(row=>`${periodLabel(parseISO(row.date))} ${Math.round(row[key]||0)}${unit}`).join(', '))}">${rows.map(row=>`<div class="overall-bar"><span class="overall-bar-value">${Math.round(row[key]||0)}</span><i style="height:${Math.max(3,Math.round((row[key]||0)/max*78))}px;background:${color}"></i><small>${periodLabel(parseISO(row.date))}</small></div>`).join('')}</div><small>${unit} · ${performancePeriod==='month'?'월별':'주별'} 합계${key==='dietKcal'?'(기록한 식단 기준)':''}</small></section>`;
  }
  function showOverallChart(){
    const root=$('#performanceCharts');
    root.querySelectorAll('[data-overall-chart]').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.overallChart===overallChart)));
    root.querySelectorAll('[data-overall-panel]').forEach(panel=>{panel.hidden=panel.dataset.overallPanel!==overallChart;});
  }
  function compactOverallCharts(){
    const root=$('#performanceCharts');
    const charts=[...root.querySelectorAll(':scope > .overall-chart')];
    const diet=root.querySelector(':scope > .overall-diet');
    if(charts.length!==2||!diet)return;
    const tabs=document.createElement('div');tabs.className='overall-chart-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','기록 그래프 선택');
    tabs.innerHTML='<button type="button" role="tab" data-overall-chart="sessions">운동 횟수</button><button type="button" role="tab" data-overall-chart="kcal">운동 소모 열량</button><button type="button" role="tab" data-overall-chart="diet">식단 열량</button>';
    charts[0].before(tabs);
    [charts[0],charts[1],diet].forEach((chart,i)=>{const panel=document.createElement('div');panel.className='overall-chart-panel';panel.dataset.overallPanel=['sessions','kcal','diet'][i];chart.before(panel);panel.append(chart);});
    showOverallChart();
  }
  async function renderOverallPerformance(){
    const run=++overallRenderId,now=new Date(),periods=performancePeriod==='month'?6:8,rows=[];
    for(let i=periods-1;i>=0;i--){const d=periodStart(now);if(performancePeriod==='month')d.setMonth(d.getMonth()-i);else d.setDate(d.getDate()-i*7);rows.push({date:localISO(d),sessions:0,kcal:0,sets:0,dietKcal:0,dietDays:new Set(),exercises:new Set()});}
    const bucket=new Map(rows.map(row=>[row.date,row]));
    const validLogs=logs().filter(log=>/^\d{4}-\d{2}-\d{2}$/.test(log.date||'')&&log.date>=rows[0].date&&log.date<=today);
    for(const log of validLogs){const row=bucket.get(localISO(periodStart(parseISO(log.date))));if(!row)continue;row.sessions++;row.kcal+=Math.max(0,Number(window.PacefitCalories?.savedEstimate(log)?.kcal)||0);for(const item of log.items||[]){if(item.name)row.exercises.add(item.name);row.sets+=Array.isArray(item.setDetails)&&item.setDetails.length?item.setDetails.length:Number(item.sets)||0;}}
    const target=window.RefitDietJournal?.goalTargets?.()||null;
    let dietRows=[],dietError='';
    try{dietRows=await (window.RefitDietJournal?.history?.(rows[0].date,today)||[]);}catch{dietError='식단 기록을 불러오지 못했어요.';}
    if(run!==overallRenderId)return;
    for(const entry of dietRows){if(!/^\d{4}-\d{2}-\d{2}$/.test(entry.date||''))continue;const row=bucket.get(localISO(periodStart(parseISO(entry.date))));if(!row)continue;const kcal=Number(entry.nutrients?.kcal);if(Number.isFinite(kcal)&&kcal>0){row.dietKcal+=kcal;row.dietDays.add(entry.date);}}
    const current=rows.at(-1),prior=rows.at(-2),estimated=validLogs.filter(log=>localISO(periodStart(parseISO(log.date)))===current.date&&Number(window.PacefitCalories?.savedEstimate(log)?.kcal)>0),workoutTarget=Number(window.RefitAccountBridge?.getState?.()?.profile?.days)||0;
    const currentKeys=[...new Set(validLogs.filter(log=>log.date>=current.date).flatMap(log=>(log.items||[]).map(item=>JSON.stringify([item.name,item.equipment||'']))))];
    const compared=currentKeys.map(key=>{const points=pointsFor(key).filter(point=>point.date<=today);return {latest:points.filter(point=>point.date>=current.date).at(-1),previous:points.filter(point=>point.date<current.date).at(-1)};}).filter(pair=>pair.latest&&pair.previous);
    const improved=compared.filter(({latest,previous})=>latest.weight>previous.weight||latest.weight===previous.weight&&latest.reps>previous.reps).length;
    const goalSessions=workoutTarget*(performancePeriod==='month'?4:1),attainment=goalSessions?Math.round(current.sessions/goalSessions*100):null;
    const dietAverage=current.dietDays.size?Math.round(current.dietKcal/current.dietDays.size):null;
    const names=[...current.exercises].slice(0,5).map(esc).join(' · ');
    $('#performanceCharts').innerHTML=`<div class="overall-stats"><div><small>이번 ${performancePeriod==='month'?'달':'주'} 운동</small><strong>${current.sessions}회${attainment!==null?` · 목표 ${attainment}%`:''}</strong></div><div><small>기록된 운동</small><strong>${current.exercises.size}종목 · ${current.sets}세트</strong></div><div><small>추정 소모 열량</small><strong>${Math.round(current.kcal).toLocaleString()}kcal</strong><small>${estimated.length?`열량 추정 기록 ${estimated.length}회만 합산`:'열량 추정 기록 없음'}</small></div><div><small>수행 기록 변화</small><strong>${compared.length?`${improved}/${compared.length}종목 기록 증가`:current.sessions?'비교할 이전 기록 없음':'이번 기간 기록 없음'}</strong></div></div><p class="performance-note">${names||'이 기간의 운동 기록이 없어요.'}${current.exercises.size>5?` 외 ${current.exercises.size-5}종목`:''}${prior?` · 이전 기간 ${prior.sessions}회 운동`:''}</p>${bars('운동 횟수',rows,'sessions','회','#15534d')}${bars('추정 운동 소모 열량',rows,'kcal','kcal','#69a89b')}<section class="overall-diet"><strong>식단 목표 달성 흐름</strong>${dietError?`<p>${esc(dietError)}</p>`:dietRows.length?`<p>이번 기간 열량 기록 ${current.dietDays.size}일 · 기록일 평균 ${dietAverage===null?'—':dietAverage.toLocaleString()+'kcal'}${target?` / 목표 ${target.kcal.toLocaleString()}kcal · ${dietAverage===null?'—':Math.round(dietAverage/target.kcal*100)+'%'}`:''}</p>${bars('식단 열량 기록',rows,'dietKcal','kcal','#a8b987')}`:'<p>이 기간에 확인할 수 있는 식단 기록이 없어요. 서버 저장을 사용하지 않는 계정은 다른 기기의 식단이 표시되지 않습니다.</p>'}</section><p class="performance-note">목표 달성률은 기록 횟수와 선택한 목표를 비교한 값입니다. 소모 열량은 저장된 추정값만 합산하며, 중량·반복 증가도 자세와 운동 조건에 따라 해석이 달라집니다.</p>`;
    compactOverallCharts();
  }
  $('#performanceCharts').addEventListener('click',event=>{
    const button=event.target.closest('[data-overall-chart]');
    if(!button)return;
    overallChart=button.dataset.overallChart;
    showOverallChart();
  });
  $('#performanceExercise').onchange=event=>{chosenExercise=event.target.value;renderPerformance()};
  window.addEventListener('refit:session-ready',()=>setTimeout(renderPerformance,0));
  window.addEventListener('pacefit:diet-updated',renderPerformance);
  window.addEventListener('refit:state-updated',()=>setTimeout(renderPerformance,0));
  document.querySelector('.performance-period').onclick=event=>{const button=event.target.closest('[data-performance-period]');if(!button)return;performancePeriod=button.dataset.performancePeriod;document.querySelectorAll('[data-performance-period]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));renderPerformance()};
  const oldLogs=window.renderLogs;
  window.renderLogs=function(){
    oldLogs();
    if(!window.PacefitRecordPeriod) {
      const cutoff=new Date();cutoff.setDate(cutoff.getDate()-6);
      const recent=logs().filter(log=>log.date>=localISO(cutoff)&&log.date<=today);
      $('#journalSummary').textContent=`최근 7일 · ${recent.length}회`;
      $('#logCount').textContent=`전체 ${logs().length}회`;
      $('#rangeCaption').textContent='최근 7일';
    }
    document.querySelectorAll('#logList .log-item[data-log-id]').forEach(root=>{
      const log=logs().find(item=>item.id===root.dataset.logId);if(!log)return;
      const summaryDetail=root.querySelector('.log-details');
      if(summaryDetail&&window.PacefitWorkoutSummaryHTML)summaryDetail.innerHTML=window.PacefitWorkoutSummaryHTML(log);
      const detail=root.querySelector('.log-details');if(log.cardio&&detail)detail.insertAdjacentHTML('beforeend',`<div class="log-detail-row"><span>유산소 · ${esc(log.cardio.type)}</span><span>${esc(log.cardio.minutes)}분${log.cardio.distance!=null?` · ${esc(log.cardio.distance)}km`:''}</span></div>`);
      if(log.cardio){
        const sub=root.querySelector('.log-sub');
        if(sub)sub.textContent=log.items.length?`${sub.textContent} · 유산소 ${log.cardio.minutes}분`:`유산소 ${log.cardio.type} ${log.cardio.minutes}분 · ${log.effort||'난이도 미기록'}`;
        if(!log.items.length){const volume=root.querySelector('.log-volume');if(volume){volume.firstChild.textContent=String(log.cardio.minutes);volume.querySelector('small').textContent='유산소 시간(분)';}}
      }
    });
    renderCalendar();refreshDietCalendar();renderPerformance();
  };
  window.renderPlan();window.renderLogs();
  if(document.body.dataset.view==='journal')refreshReports();
})();



/* A saved session opens as a compact result, without searching below the calendar. */
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const setsOf = item => Array.isArray(item.setDetails) && item.setDetails.length ? item.setDetails : Array.from({length:Number(item.sets)||0},()=>({weight:item.weight,reps:item.reps}));
  const time = seconds => Number.isFinite(seconds) ? `${Math.floor(seconds/60)}분 ${Math.floor(seconds%60)}초` : '미기록';
  function summary(log) {
    const items = log.items || [], all = items.flatMap(setsOf);
    const reps = all.reduce((sum,s)=>sum+(Number(s.reps)||0),0);
    const volume = all.reduce((sum,s)=>sum+(Number(s.weight)||0)*(Number(s.reps)||0),0);
    const timing = log.sessionTiming;
    const metrics = [ ['총 운동시간',time(timing?.elapsedSeconds ?? (log.strengthMinutes ? log.strengthMinutes*60 : undefined))], ['총 휴식시간',time(timing?.restSeconds)], ['예상 칼로리',(window.PacefitCalories?.savedEstimate(log) || (log.sessionTiming?.elapsedSeconds>0&&log.calorieEstimate)) ? `약 ${log.calorieEstimate.kcal} kcal` : '시간·체중 정보 필요'], ['총 든 무게',`${Number(volume.toFixed(1)).toLocaleString()} kg`], ['총 움직인 횟수',`${reps}회`], ['운동 종목 · 세트',`${items.length}종목 · ${all.length}세트`] ];
    return `<div class="pf-result-metrics">${metrics.map(([label,value])=>`<div><span>${label}</span><strong>${esc(value)}</strong></div>`).join('')}</div><p class="pf-result-note">운동시간은 시작부터 완료까지 휴식 포함 경과시간이에요. 휴식은 휴식 화면에서 보낸 시간이며, 총 중량은 입력 중량 × 반복 횟수의 합계예요. 칼로리는 체중·시간 기준 추정치입니다.</p><div class="pf-result-exercises">${items.map(item=>`<details><summary><strong>${esc(item.name)}</strong><span>${setsOf(item).length}세트</span></summary>${setsOf(item).map((set,i)=>`<div class="pf-result-set"><span>${i+1}세트</span><span>${esc(set.weight)}kg × ${esc(set.reps)}회${set.rpe!=null?` · RPE ${esc(set.rpe)}`:''}</span></div>`).join('')}</details>`).join('')}</div>`;
  }
  window.PacefitWorkoutSummaryHTML = summary;
  // The calendar's initial render runs before this shared formatter is defined.
  window.renderLogs?.();
  window.PacefitShowWorkoutSummary = logId => {
    const log = window.RefitAccountBridge?.getState()?.logs?.find(row=>row.id===logId);
    if (!log) return false;
    document.getElementById('pfWorkoutResult')?.remove();
    const dialog = document.createElement('dialog'); dialog.id='pfWorkoutResult';
    dialog.innerHTML=`<header><div><small>${esc(log.date)}</small><h2>오늘 운동 완료</h2></div><button type="button" data-result-close aria-label="요약 닫기">×</button></header>${summary(log)}<button type="button" class="pf-result-record">운동일지 보기</button>`;
    document.body.append(dialog);
    dialog.querySelector('[data-result-close]').onclick=()=>dialog.close();
    dialog.querySelector('.pf-result-record').onclick=()=>{dialog.close();window.PacefitOpenWorkoutLog?.(logId);};
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.showModal(); dialog.scrollTop=0;
    dialog.querySelector('[data-result-close]').focus({preventScroll:true});
    return true;
  };
})();
/* Manual workout saves use the same saved-record screen as the active workout. */
(() => {
 function install(){
  const button=document.getElementById('saveManual');if(!button||button.dataset.savedFeedback||typeof button.onclick!=='function')return;button.dataset.savedFeedback='true';
  const original=button.onclick;let busy=false;
  button.onclick=async function(event){
    if(busy)return;busy=true;button.disabled=true;
    const before=new Set((window.RefitAccountBridge?.getState()?.logs||[]).map(log=>log.id));
    const owner=window.RefitAccountSession?.user?.id||'local';
    try{
      await original.call(this,event);
      if(owner!==(window.RefitAccountSession?.user?.id||'local'))return;
      const saved=(window.RefitAccountBridge?.getState()?.logs||[]).find(log=>!before.has(log.id));
      if(saved&&!document.getElementById('dialogBackdrop')?.classList.contains('open')){
        if(!window.PacefitShowWorkoutSummary?.(saved.id))window.PacefitOpenWorkoutLog?.(saved.id);
      }
    }catch{window.toast?.('저장 처리에 실패했어요. 입력한 내용을 확인하고 다시 시도해주세요.');}
    finally{busy=false;button.disabled=false;}
  };
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.addEventListener('load',install,{once:true});
})();