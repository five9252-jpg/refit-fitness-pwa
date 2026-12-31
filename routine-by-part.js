(() => {
  'use strict';
  const bridge = window.RefitAccountBridge;
  if (!bridge || typeof window.getPlan !== 'function' || typeof window.renderPlan !== 'function') return;

  const bodyParts = ['가슴', '등', '어깨', '팔', '하체', '복근'];
  const parts = [...bodyParts, '자유', '조합'];
  const defaults = {
    복근: ['팔로프 프레스', '데드버그', '버드독'],
    가슴: ['체스트 프레스', '인클라인 덤벨 프레스', '덤벨 체스트 프레스'],
    등: ['랫 풀다운', '시티드 로우', '시티드 하이백 로우'],
    어깨: ['덤벨 숄더 프레스', '머신 레터럴 레이즈', '벤트오버 레터럴 레이즈'],
    팔: ['덤벨 바이셉스 컬', '케이블 트라이셉스 푸시다운', '해머 컬'],
    하체: ['레그 프레스', '레그 컬', '스쿼트', '머신 카프 레이즈']
  };
  const oldCurrentRoutine = window.getCurrentRoutine;
  const oldRenderPlan = window.renderPlan;
  const oldRenderLogs = window.renderLogs;
  const catalog = new Map();
  ['상체 A', '하체 A', '상체 B', '하체 B', '상체 C', '하체 C'].forEach(name => {
    oldCurrentRoutine(name).forEach(ex => { if (!catalog.has(ex.name)) catalog.set(ex.name, ex); });
  });
  [
    {name:'체스트 프레스',group:'가슴 · 머신',sets:3,reps:10},
    {name:'인클라인 덤벨 프레스',group:'가슴 · 덤벨',sets:3,reps:10},
    {name:'덤벨 체스트 프레스',group:'가슴 · 덤벨',sets:3,reps:10},
    {name:'랫 풀다운',group:'등 · 머신',sets:3,reps:10},
    {name:'시티드 로우',group:'등 · 머신',sets:3,reps:10},
    {name:'시티드 하이백 로우',group:'등 · 머신',sets:3,reps:10},
    {name:'벤치 지지 원암 덤벨 로우',group:'등 · 덤벨',sets:3,reps:10},
    {name:'덤벨 숄더 프레스',group:'어깨 · 덤벨',sets:2,reps:10},
    {name:'머신 레터럴 레이즈',group:'어깨 · 머신',sets:2,reps:12},
    {name:'벤트오버 레터럴 레이즈',group:'어깨 · 덤벨',sets:2,reps:12},
    {name:'덤벨 스텝업',group:'하체 · 덤벨',sets:2,reps:8},
    {name:'덤벨 프런트 레이즈',group:'어깨 · 덤벨',sets:2,reps:10},
    {name:'덤벨 바이셉스 컬',group:'팔 · 덤벨',sets:2,reps:10},
    {name:'케이블 트라이셉스 푸시다운',group:'팔 · 케이블',sets:2,reps:10},
    {name:'해머 컬',group:'팔 · 덤벨',sets:2,reps:10},
    {name:'덤벨 트라이셉스 킥백',group:'팔 · 덤벨',sets:2,reps:10},
    {name:'덤벨 사이드 런지',group:'하체 · 덤벨',sets:2,reps:8},
    {name:'파머스 캐리',group:'하체 · 덤벨',sets:3,reps:20,repLabel:'걸음'},
    {name:'레그 프레스',group:'하체 · 머신',sets:3,reps:10},
    {name:'레그 컬',group:'하체 · 머신',sets:3,reps:10},
    {name:'머신 카프 레이즈',group:'하체 · 머신',sets:2,reps:12},
    {name:'스쿼트',group:'하체 · 맨몸',equipment:'맨몸',sets:2,reps:8}
  ].forEach(ex => { if (!catalog.has(ex.name)) catalog.set(ex.name, ex); });
  (window.PACEFIT_LIBRARY || []).forEach(ex => {
    if (parts.includes(ex.category) && !catalog.has(ex.name)) {
      catalog.set(ex.name, { name: ex.name, group: `${ex.category} · ${ex.equipment || '운동'}`, equipment: ex.unweighted || ex.equipment === '맨몸' ? '맨몸' : '', sets: ex.sets || 2, reps: ex.reps || 10 });
    }
  });
  /* foundation catalog bridge */
  const oldCategory = window.exerciseCategory;
  window.exerciseCategory = item => String(item?.group || '').includes('복근') ? '복근' : oldCategory(item);
  const oldAddExercise = window.PacefitAddExercise;
  window.PacefitAddExercise = name => {
    const ex = catalog.get(name);
    if (!ex) return oldAddExercise?.(name) || false;
    const {split} = window.getPlan(), current = bridge.getState(), rows = window.getCurrentRoutine(split);
    if (rows.some(x=>x.name===name)) { window.toast('이미 오늘 루틴에 들어 있는 운동이에요.'); return false; }
    if (rows.length>=12) { window.toast('루틴은 최대 12종목까지 추가할 수 있어요.'); return false; }
    captureDrafts();
    const key=split==='조합'?`조합:${bodyParts.filter(p=>(current.routineChoice?.parts||[]).includes(p)).join('|')}`:split;
    return window.commitState({...current,routineEdits:{...(current.routineEdits||{}),[key]:[...rows,ex].map(x=>({name:x.name,sets:x.sets,reps:x.reps}))}},'오늘 루틴에 운동을 추가했어요.');
  };
  const addExerciseButton=document.getElementById?.('addRoutineExercise');
  if(addExerciseButton)addExerciseButton.onclick=()=>window.PacefitAddExercise(document.getElementById('addRoutineSelect').value);
  const state = () => bridge.getState();
  const escapeText = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const byDate = (a, b) => String(b.date).localeCompare(String(a.date)) || String(b.loggedAt || '').localeCompare(String(a.loggedAt || ''));
  const exercisePart = item => {
    const found = catalog.get(item.name);
    if (found && typeof window.exerciseCategory === 'function') return window.exerciseCategory(found);
    const group = String(item.group || '');
    return parts.find(part => group.includes(part)) || null;
  };
  window.PacefitRoutineCatalog = Object.freeze({
    parts: [...parts],
    list: part => [...catalog.values()].filter(item => exercisePart(item) === part)
      .map(item => ({name:item.name,group:item.group,sets:item.sets,reps:item.reps})),
    has: (part, name) => Boolean(catalog.has(name) && exercisePart(catalog.get(name)) === part)
  });
  const logHasPart = (log, part) => log.bodyPart === part || (log.items || []).some(item => exercisePart(item) === part);
  const today = () => { const date = new Date(); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const dateLabel = value => new Date(`${value}T12:00:00`).toLocaleDateString('ko-KR', {month:'long',day:'numeric',weekday:'short'});
  const draft = new Map();
  const draftKey = (part, name) => `${part}\u0000${name}`;

  window.getPlan = function () {
    const saved = state().routineChoice;
    const split = saved && parts.includes(saved.part) ? saved.part : '가슴';
    const latest = (state().logs || []).filter(log => logHasPart(log, split)).sort(byDate)[0] || null;
    return { split, latest, autoSplit: split, manual: true };
  };

  window.getCurrentRoutine = function (part) {
    if (!parts.includes(part)) return oldCurrentRoutine(part);
    if (part === '조합') {
      const chosen = (state().routineChoice?.parts || []).filter(value => bodyParts.includes(value));
      const key = `조합:${bodyParts.filter(value => chosen.includes(value)).join('|')}`;
      const edits = state().routineEdits?.[key];
      if (Array.isArray(edits)) return edits.map(row => {
        const original = catalog.get(row?.name);
        return original ? {...original,
          sets:Number.isInteger(row.sets) && row.sets >= 1 && row.sets <= 30 ? row.sets : 3,
          reps:Number.isInteger(row.reps) && row.reps >= 1 && row.reps <= 100 ? row.reps : original.reps} : null;
      }).filter(Boolean).slice(0,12);
      return [...new Map(chosen.flatMap(value => window.getCurrentRoutine(value)).map(item => [item.name,item])).values()].slice(0,12);
    }
    if (part === '자유') {
      const edits = state().routineEdits?.자유;
      return Array.isArray(edits) ? edits.map(row => catalog.get(row?.name)).filter(Boolean).map(item => ({...item,sets:3})).slice(0, 12) : [];
    }
    const applied = state().trainerPlanApplied;
    const baseEdits = JSON.stringify(state().routineEdits?.[part] ?? null);
    if (applied?.date === today() && applied.bodyPart === part && applied.baseEdits === baseEdits &&
        Array.isArray(applied.exercises) && applied.exercises.length &&
        applied.exercises.every(item => catalog.has(item.name))) {
      return applied.exercises.map(item => ({...catalog.get(item.name),sets:item.sets,reps:item.reps}));
    }
    const edits = state().routineEdits && state().routineEdits[part];
    if (Array.isArray(edits)) return edits.map(row => {
      const original = catalog.get(row?.name);
      if (!original) return null;
      return {...original,
        sets:Number.isInteger(row.sets) && row.sets >= 1 && row.sets <= 30 ? row.sets : 3,
        reps:Number.isInteger(row.reps) && row.reps >= 1 && row.reps <= 100 ? row.reps : original.reps};
    }).filter(Boolean).slice(0, 12);
    const recentNames = (state().logs || []).filter(log => logHasPart(log, part)).sort(byDate)
      .flatMap(log => (log.items || []).map(item => item.name))
      .filter(name => catalog.has(name) && exercisePart(catalog.get(name)) === part);
    const names = [...new Set([...recentNames, ...defaults[part]])].slice(0, part === '하체' ? 4 : 3);
    return names.map(name => catalog.get(name)).filter(Boolean).map(item => ({...item,sets:3}));
  };

  const style = document.createElement('style');
  style.textContent = `.routine-choice-row,.routine-choice-hint{display:none!important}.part-choice-row{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 5px}.part-choice{border:1px solid #dbe5d9;border-radius:999px;background:#fff;color:#315b43;padding:9px 15px;font-size:12px;font-weight:800;cursor:pointer}.part-choice[aria-pressed="true"]{background:#315b43;border-color:#315b43;color:#fff}.part-choice:focus-visible,.set-add:focus-visible{outline:2px solid #315b43;outline-offset:2px}.part-select-screen{max-width:820px;margin:22px auto 80px}.part-select-screen .part-select-intro{margin-bottom:18px}.part-select-screen .part-select-intro h2{margin:7px 0;font-size:clamp(26px,5vw,34px);color:#f5f7ed}.part-select-screen .part-select-intro p{margin:0;color:#bfd8cd;font-size:14px}.part-select-screen .home-parts{padding:18px;border-radius:22px;background:#e5ece7;box-shadow:0 9px 28px rgba(0,31,25,.13)}.part-select-screen .home-parts-label{display:block;margin-bottom:12px;color:#234b41;font-size:13px;font-weight:800}.part-select-screen .part-choice-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}.part-select-screen .part-choice{min-height:74px;border:1px solid #aec7b9;border-radius:16px;background:#f5f8f3;color:#17483f;font-size:17px;text-align:left;padding:16px}.part-select-screen .part-choice[aria-pressed="true"]{background:#17483f;color:#fff}.part-select-screen .part-choice:hover{border-color:#315b43}.part-select-screen .part-select-note{margin:15px 2px 0;color:#bfd8cd;font-size:12px}body:not([data-view="part-select"]) .part-select-screen{display:none!important}body[data-view="part-select"] .profile-strip,body[data-view="part-select"] .demo-note,body[data-view="part-select"] .grid,body[data-view="part-select"] .exercise-library,body[data-view="part-select"] #dietPage{display:none!important}.set-entry{display:grid;grid-template-columns:62px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:end;padding:10px 0;border-top:1px solid #e7ece5}.set-entry:first-child{border-top:0}.set-number{align-self:center;font-size:12px;font-weight:850;color:#315b43}.set-entry label{display:block;font-size:10px;font-weight:750;color:#6a756c}.set-entry input[type=number]{display:block;width:100%;min-width:0;margin-top:4px;padding:9px 10px;border:1px solid #dce5da;border-radius:9px;background:#fff;color:#203022;font-size:12px}.set-entry input[type=number]:disabled{background:#f1f5ef;color:#55715c;opacity:1}.set-same{grid-column:2/-1;display:flex!important;align-items:center;gap:7px;margin-top:2px;font-size:11px!important;color:#395e46!important}.set-same input{accent-color:#315b43}.set-actions{display:flex;align-items:center;gap:9px;margin-top:8px}.set-add{border:1px solid #d7e4d4;border-radius:9px;background:#fff;color:#315b43;padding:8px 11px;font-size:11px;font-weight:800}.set-help{font-size:10px;color:#718074}.set-entry-list{margin-top:8px}.set-detail-line{display:block;margin-top:3px;font-size:11px;line-height:1.5}@media(max-width:560px){.part-choice{padding:9px 13px}.set-entry{grid-template-columns:50px minmax(0,1fr) minmax(0,1fr);gap:6px}}`;
  document.head.appendChild(style);

  const home = document.getElementById('paceHome');
  document.querySelector('#homeChoose strong').textContent = '운동';
  document.querySelector('#homeChoose small').textContent = '운동 부위 선택';
  document.getElementById('homeStart').firstChild.textContent = '선택한 부위 운동 시작 ';
  const partScreen = document.createElement('section');
  partScreen.className = 'part-select-screen';
  partScreen.id = 'partSelectScreen';
  partScreen.setAttribute('aria-labelledby', 'partSelectTitle');
  partScreen.innerHTML = '<div class="part-select-intro"><span class="eyebrow">TODAY · MY PACE</span><h2 id="partSelectTitle">오늘은 어디를 운동할까요?</h2><p>한 부위 또는 여러 부위를 조합해 기록하세요.</p></div><div class="home-parts"><span class="home-parts-label">운동 부위 선택</span><div class="part-choice-row" id="homePartChoices"></div><div class="part-select-actions"><button type="button" id="startSelectedParts">선택한 부위 운동 시작</button><button type="button" id="startFreeWorkout">자유 운동</button></div></div><p class="part-select-note">선택한 부위의 운동을 확인하고 기록할 수 있어요.</p>';
  home.after(partScreen);
  const homeParts = partScreen.querySelector('.home-parts');
  let selectedParts = [];
  const syncPartSelection = () => {
    homeParts.querySelectorAll('[data-part]').forEach(button => button.setAttribute('aria-pressed',String(selectedParts.includes(button.dataset.part))));
    partScreen.querySelector('#startSelectedParts').disabled = !selectedParts.length;
  };
  partScreen.querySelector('#startSelectedParts').onclick = () => {
    if (!selectedParts.length) return;
    const next = {...state(),routineChoice:{date:today(),part:selectedParts.length>1?'조합':selectedParts[0],parts:[...selectedParts]}};
    if (window.commitState(next,`${selectedParts.join('·')} 운동을 준비했어요.`)) document.getElementById('homeStart').click();
  };
  partScreen.querySelector('#startFreeWorkout').onclick = () => document.getElementById('homeFree').click();
  const workoutParts = document.createElement('div');
  workoutParts.className = 'part-choice-row';
  workoutParts.id = 'workoutPartChoices';
  workoutParts.setAttribute('aria-label', '오늘 운동할 부위');
  document.querySelector('.routine-choice-row').before(workoutParts);

  function choosePart(part, goToWorkout) {
    if (!parts.includes(part)) return;
    const next = { ...state(), routineChoice: { date: today(), part } };
    if (window.commitState(next, `${part} 운동을 준비했어요.`) && goToWorkout) document.getElementById('homeStart').click();
  }
  function partButtons(root, current, fromHome) {
    if (fromHome) {
      const saved=state().routineChoice;
      selectedParts=(saved?.part==='조합'?saved.parts:[saved?.part]).filter(value=>bodyParts.includes(value));
    }
    root.innerHTML = bodyParts.map(part => `<button class="part-choice" type="button" data-part="${part}" aria-pressed="${fromHome?selectedParts.includes(part):part === current}">${part}</button>`).join('');
    root.querySelectorAll('[data-part]').forEach(button => button.onclick = () => {
      if (!fromHome) return choosePart(button.dataset.part, false);
      selectedParts=selectedParts.includes(button.dataset.part)?selectedParts.filter(value=>value!==button.dataset.part):[...selectedParts,button.dataset.part];
      syncPartSelection();
    });
    if (fromHome) syncPartSelection();
  }
  function setMarkup(number, reps, weight = '', inherited = false) {
    return `<div class="set-entry" data-set-number="${number}"><strong class="set-number">${number}세트</strong><label>무게 kg<input ${number === 1 ? 'data-weight' : ''} data-set-weight type="number" inputmode="decimal" min="0" max="1000" step="0.5" value="${escapeText(weight)}" placeholder="무게" ${inherited ? 'disabled' : ''}></label><label>횟수<input data-set-reps type="number" inputmode="numeric" min="1" max="100" step="1" value="${escapeText(reps)}" placeholder="횟수"></label>${number > 1 ? `<label class="set-same"><input data-same-weight type="checkbox" ${inherited ? 'checked' : ''}>이전 세트와 같은 무게</label>` : ''}</div>`;
  }
  function setValue(row) {
    const input = row.querySelector('[data-set-weight]');
    return input ? input.value.trim() : '';
  }
  function syncInherited(section) {
    section.querySelectorAll('.set-entry').forEach((row, index, rows) => {
      if (!index) return;
      const same = row.querySelector('[data-same-weight]'), weight = row.querySelector('[data-set-weight]');
      if (same.checked) { weight.value = setValue(rows[index - 1]); weight.disabled = true; }
      else weight.disabled = false;
    });
  }
  function addSet(section, targetReps, automatic = false) {
    const list = section.querySelector('.set-entry-list'), rows = [...list.querySelectorAll('.set-entry')], last = rows.at(-1);
    if (rows.length >= 30) { if (!automatic) window.toast('한 운동은 최대 30세트까지 기록할 수 있어요.'); return; }
    const weight = setValue(last), reps = last.querySelector('[data-set-reps]').value.trim();
    if (weight === '' || reps === '') { if (!automatic) window.toast('현재 세트의 무게와 횟수를 먼저 적어주세요.'); return; }
    list.insertAdjacentHTML('beforeend', setMarkup(rows.length + 1, '', '', false));
    if (!automatic) list.lastElementChild.querySelector('[data-set-reps]').focus();
    section.querySelector('.set-add').textContent = `＋ ${rows.length + 2}세트 추가`;
  }
  function captureDrafts() {
    const part = window.getPlan().split;
    document.querySelectorAll('#exerciseList .exercise').forEach(row => {
      if (!row.querySelector('.set-entry-list')) return;
      const key = draftKey(part, row.dataset.name);
      draft.set(key, { rows: [...row.querySelectorAll('.set-entry')].map(set => ({weight:setValue(set),reps:set.querySelector('[data-set-reps]').value,same:!!set.querySelector('[data-same-weight]')?.checked})), equipment:row.querySelector('[data-equipment]')?.value || '',rir:row.querySelector('[data-rir]')?.value || '',form:!!row.querySelector('[data-form]')?.checked });
    });
  }
  function installSets(row, ex, part) {
    const section = row.querySelector('.exercise-actual');
    if (!section) return;
    const saved = draft.get(draftKey(part, ex.name));
    const sets = saved?.rows?.length ? saved.rows : [{weight: ex.equipment === '맨몸' ? '0' : '',reps:'',same:false}];
    section.innerHTML = `<div class="actual-heading">오늘 실제 운동 기록 · 세트별 입력</div><div class="set-entry-list">${sets.map((set, index) => setMarkup(index + 1, set.reps, set.weight, index > 0 && set.same)).join('')}</div><div class="set-actions"><button type="button" class="set-add">＋ ${sets.length + 1}세트 추가</button><span class="set-help">무게가 같으면 체크만 유지하세요.</span></div>`;
    const equipment = row.querySelector('[data-equipment]'), rir = row.querySelector('[data-rir]'), form = row.querySelector('[data-form]');
    if (saved) { if (equipment) equipment.value = saved.equipment; if (rir) rir.value = saved.rir; if (form) form.checked = saved.form; }
    const foundation=(window.PACEFIT_FOUNDATION||[]).find(i=>i.name===ex.name);
    if(foundation){const hint=document.createElement('p');hint.className='set-help pf-foundation-hint';hint.textContent=foundation.recordHint+' 외부 중량이 없으면 0kg으로 기록하세요. 밴드 저항은 kg으로 환산하지 않아요.';section.append(hint);}
    syncInherited(section);
    section.querySelector('.set-add').onclick = () => { addSet(section, ex.reps); captureDrafts(); };
  }

  function showTrainerWeight(row, suggested) {
    const recommendation = row.querySelector('[data-recommendation]');
    const recordedPain = recommendation?.querySelector('.recommendation-label')?.textContent.includes('통증을 기록');
    if (!recommendation || recordedPain || suggested?.weight == null || !Number.isFinite(Number(suggested.weight))) return;
    const weight = Number(suggested.weight);
    recommendation.innerHTML = `<div class="recommendation-label">트레이너 시작 참고 무게</div><strong class="recommendation-value">${escapeText(weight)}kg</strong><label class="use-recommendation"><input type="checkbox" data-use-recommendation="${escapeText(weight)}"><span>이 무게 사용</span></label><details><summary>무게 안내</summary><p>지난 기록과 오늘 몸 상태를 확인하고, 실제 운동 무게는 직접 조절하세요.</p></details>`;
  }

  window.renderPlan = function () {
    oldRenderPlan();
    const selector=document.getElementById('addRoutineSelect'), names=new Set(window.getCurrentRoutine(window.getPlan().split).map(x=>x.name));
    selector.innerHTML='<option value="">종목을 선택하세요</option>'+bodyParts.map(part=>'<optgroup label="'+part+'">'+[...catalog.values()].filter(x=>exercisePart(x)===part).map(x=>'<option value="'+escapeText(x.name)+'" '+(names.has(x.name)?'disabled':'')+'>'+escapeText(x.name)+(names.has(x.name)?' · 추가됨':'')+'</option>').join('')+'</optgroup>').join('');
    const { split, latest } = window.getPlan();
    const applied = state().trainerPlanApplied;
    const activeRoutine = window.getCurrentRoutine(split);
    const trainerPlan = applied?.date === today() && applied?.bodyPart === split &&
      applied.exercises?.length === activeRoutine.length &&
      applied.exercises?.every((item, index) => activeRoutine[index]?.name === item.name) ? applied : null;
    document.getElementById('planTitle').textContent = trainerPlan ? `${split} · 트레이너 제안` : `${split} 운동`;
    document.getElementById('planDesc').textContent = trainerPlan ? `${trainerPlan.trainerName || '트레이너'}님의 제안을 오늘 운동에 적용했어요. 무게는 참고값이며 실제 운동은 직접 기록해 주세요.` : latest ? `${dateLabel(latest.date)} ${split} 운동 기록에서 종목을 골랐어요. 종목별 무게는 같은 운동·기구의 지난 기록을 참고해요.` : `${split} 운동을 처음 기록해요. 가벼운 무게로 시작하고 종목은 자유롭게 바꿀 수 있어요.`;
    document.getElementById('basisText').textContent = `선택한 ${split} 부위에서 최근에 한 종목을 먼저 보여줍니다. 중량은 같은 종목·기구의 기록을 따로 확인해요.`;
    if (split === '조합') {
      const names=(state().routineChoice?.parts||[]).filter(value=>bodyParts.includes(value)).join('·');
      document.getElementById('planTitle').textContent = `${names} 운동`;
      document.getElementById('planDesc').textContent = '선택한 부위의 종목을 함께 보여줘요. 실제 세트는 직접 기록하세요.';
      document.getElementById('basisText').textContent = `${names} 부위의 운동을 조합했습니다. 같은 종목은 한 번만 표시해요.`;
    }
    if (split === '자유') {
      document.getElementById('planTitle').textContent = '자유 운동 기록';
      document.getElementById('planDesc').textContent = '빈 목록에서 원하는 종목을 검색하거나 부위별로 찾아 추가하세요.';
      document.getElementById('basisText').textContent = '운동을 여러 개 추가하고 각 세트의 무게와 횟수를 기록할 수 있어요.';
    }
    document.getElementById('homePlanTitle').textContent = `${split} 운동`;
    document.getElementById('homePlanDesc').textContent = latest ? `최근 ${split} 운동을 참고했어요.` : '하고 싶은 부위를 고르면 운동을 추천해요.';
    partButtons(homeParts.querySelector('#homePartChoices'), split, true);
    partButtons(workoutParts, split, false);
    const routine = window.getCurrentRoutine(split);
    document.querySelectorAll('#exerciseList .exercise').forEach(row => {
      const ex = routine.find(item => item.name === row.dataset.name);
      if (ex) installSets(row, ex, split);
      const suggested = trainerPlan?.exercises?.find(item => item.name === row.dataset.name);
      if (suggested) {
        showTrainerWeight(row, suggested);
        const note = document.createElement('div');
        note.className = 'set-help';
        note.textContent = `트레이너 제안 · ${suggested.sets}세트 × ${suggested.reps}회${suggested.weight == null ? '' : ` · 참고 ${suggested.weight}kg`}`;
        row.querySelector('.exercise-info')?.appendChild(note);
      }
    });
  };

  window.PacefitMoveExercise = (name, direction) => {
    const part = window.getPlan().split, items = [...window.getCurrentRoutine(part)];
    const index = items.findIndex(item => item.name === name), next = index + direction;
    if (index < 0 || next < 0 || next >= items.length) return false;
    captureDrafts();
    items.splice(next, 0, ...items.splice(index, 1));
    const current = state();
    const key = part === '조합' ? `조합:${(current.routineChoice?.parts || []).filter(value => bodyParts.includes(value)).join('|')}` : part;
    return window.commitState({...current, routineEdits:{...(current.routineEdits || {}), [key]:items.map(item => ({name:item.name,sets:item.sets,reps:item.reps}))}}, '운동 순서를 바꿨어요.');
  };

  window.renderLogs = function () {
    oldRenderLogs();
    const logs = state().logs || [];
    document.querySelectorAll('#logList .log-item[data-log-id]').forEach(root => {
      const log = logs.find(item => item.id === root.dataset.logId);
      if (!log) return;
      let totalReps = 0;
      root.querySelectorAll('.log-detail-row').forEach((line, index) => {
        const item = log.items[index];
        if (!item) return;
        const validSets = Array.isArray(item.setDetails) ? item.setDetails.filter(set => set && Number.isFinite(Number(set.weight)) && Number.isInteger(Number(set.reps)) && Number(set.reps) >= 1) : null;
        if (validSets?.length) {
          totalReps += validSets.reduce((sum, set) => sum + Number(set.reps), 0);
          line.lastElementChild.innerHTML = validSets.map((set, setIndex) => `<span class="set-detail-line">${setIndex + 1}세트 · ${escapeText(set.weight)}kg × ${escapeText(set.reps)}회</span>`).join('');
        } else totalReps += Number(item.sets || 0) * Number(item.reps || 0);
      });
      const volume = root.querySelector('.log-volume');
      if (volume) volume.firstChild.textContent = String(totalReps);
    });
  };

  const draftCard=document.getElementById('workoutCard');
  const bindRecovery=()=>window.PacefitDrafts?.watch(draftCard,'routine','routine',{},()=>{
    captureDrafts();return {split:window.getPlan().split,exercises:[...document.querySelectorAll('#exerciseList .exercise')].map(el=>el.dataset.name),rows:[...document.querySelectorAll('#exerciseList .exercise')].map(el=>draftKey(window.getPlan().split,el.dataset.name)).filter(key=>draft.has(key)).map(key=>[key,draft.get(key)]),focus:window.PacefitFocusDraft?.read()};
  });
  window.addEventListener('refit:session-ready',bindRecovery);
  window.addEventListener('pacefit:workout-saved',()=>window.PacefitDrafts?.clear(draftCard));
  window.PacefitDrafts?.register('routine','진행 중인 개인운동',data=>{
    window.PacefitDrafts.personal('workout');
    if(window.getPlan().split!==data.extra.split||JSON.stringify([...document.querySelectorAll('#exerciseList .exercise')].map(el=>el.dataset.name))!==JSON.stringify(data.extra.exercises))throw Error('루틴이 변경됐어요.');
    draft.clear();for(const [key,value] of data.extra.rows)draft.set(key,value);
    window.renderPlan();bindRecovery();window.PacefitFocusDraft?.restore(data.extra.focus);window.PacefitDrafts.restore(draftCard,data);
  });
  const exerciseList = document.getElementById('exerciseList');
  exerciseList.addEventListener('click', event => {
    if (event.target.closest('[data-use-recommendation]')) {
      const section = event.target.closest('.exercise')?.querySelector('.exercise-actual');
      if (section) syncInherited(section);
      captureDrafts();
    }
  });
  exerciseList.addEventListener('input', event => {
    const section = event.target.closest('.exercise-actual');
    if (section && event.target.matches('[data-set-weight]')) syncInherited(section);
    if (event.target.closest('.exercise')) captureDrafts();
  });
  exerciseList.addEventListener('change', event => {
    if (event.target.matches('[data-equipment]')) {
      const applied = state().trainerPlanApplied;
      const part = window.getPlan().split;
      if (applied?.date === today() && applied.bodyPart === part) {
        const row = event.target.closest('.exercise');
        showTrainerWeight(row, applied.exercises?.find(item => item.name === row?.dataset.name));
      }
    }
    const section = event.target.closest('.exercise-actual');
    if (section) {
      syncInherited(section);
      const rows = [...section.querySelectorAll('.set-entry')], last = rows.at(-1), exercise = section.closest('.exercise');
      const target = window.getCurrentRoutine(window.getPlan().split).find(ex => ex.name === exercise.dataset.name)?.sets || 2;
      if (last === event.target.closest('.set-entry') && rows.length < target && setValue(last) !== '' && last.querySelector('[data-set-reps]').value.trim()) addSet(section, null, true);
    }
    if (event.target.closest('.exercise')) captureDrafts();
  });

  let savingWorkout=false;
  document.getElementById('saveWorkout').onclick = async () => {
    if(savingWorkout)return;savingWorkout=true;
    try {
    const part = window.getPlan().split, items = [];
    for (const row of document.querySelectorAll('#exerciseList .exercise')) {
      const ex = window.getCurrentRoutine(part).find(item => item.name === row.dataset.name);
      if (!ex) continue;
      const sets = [];
      const setRows=[...row.querySelectorAll('.set-entry')];
      for (const set of setRows) {
        const weightText = setValue(set), repsText = set.querySelector('[data-set-reps]').value.trim();
        if (!repsText) {
          const same = !!set.querySelector('[data-same-weight]')?.checked;
          const previous=setRows[setRows.indexOf(set)-1];
          const carryForward=set===setRows.at(-1)&&previous&&previous.querySelector('[data-set-reps]').value.trim()!==''&&weightText===setValue(previous);
          const untouched = !weightText || same || carryForward || (set.dataset.setNumber === '1' && ex.equipment === '맨몸' && weightText === '0');
          if (untouched) continue;
          window.toast(`${ex.name}: ${set.dataset.setNumber}세트의 횟수를 입력해주세요.`);
          set.querySelector('[data-set-reps]').focus();
          return;
        }
        const weight = Number(weightText), reps = Number(repsText);
        if (weightText === '' || !Number.isFinite(weight) || weight < 0 || weight > 1000 || !Number.isInteger(reps) || reps < 1 || reps > 100) {
          window.toast(`${ex.name}: 세트별 무게 0~1000kg와 횟수 1~100을 확인해주세요.`);
          (weightText === '' ? set.querySelector('[data-set-weight]') : set.querySelector('[data-set-reps]')).focus();
          return;
        }
        sets.push({weight,reps});
      }
      if (sets.length) {
        const representative = [...sets].sort((a,b) => b.weight - a.weight)[0];
        const rirValue = Number(row.querySelector('[data-rir]')?.value);
        items.push({name:ex.name,equipment:row.querySelector('[data-equipment]')?.value.trim() || '',weight:representative.weight,sets:sets.length,reps:representative.reps,setDetails:sets,rir:[1,2,3].includes(rirValue)?rirValue:null,formOk:!!row.querySelector('[data-form]')?.checked});
      }
    }
    const cardioResult = window.PacefitCardio?.read() || {data:null,error:null};
    if (cardioResult.error) { window.toast(cardioResult.error); return; }
    const cardio = cardioResult.data;
    const durationResult = window.PacefitCalories?.readDuration() || {minutes:null,error:null};
    if (durationResult.error) { window.toast(durationResult.error); return; }
    const sessionTiming = window.PacefitSessionTiming?.() || null;
    const strengthMinutes = items.length ? (sessionTiming ? Math.max(1, Math.round(sessionTiming.elapsedSeconds / 60)) : durationResult.minutes) : null;
    const note = document.getElementById('workoutNote').value.trim();
    const hasPhoto = !!document.querySelector('#workoutPhotoPreviews img');
    if (!items.length && !cardio && !note && !hasPhoto) { window.toast('세트, 유산소, 메모 또는 사진을 입력해주세요.'); return; }
    const photos = await window.savePendingPhotos('workout');
    const effort = document.querySelector('input[name="sessionEffort"]:checked')?.value || '적당했어요';
    const current = state(), profile = current.sampleProfile ? null : current.profile;
    const strengthMode=window.PacefitCalories?.readStrengthMode?.()||'unknown';
    const calorieEstimate = window.PacefitCalories?.estimate({weightKg:profile?.weight,strengthMinutes,cardio,strengthMode,strengthTimeSource:sessionTiming?'session-clock':'manual'}) || null;
    const log = {id:`log-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,loggedAt:new Date().toISOString(),date:today(),bodyPart:part,title:`${part} · 헬스장 운동`,effort,note,photoIds:photos.ids,items,cardio,strengthMinutes,strengthMode,calorieEstimate,sessionTiming};
    const saved = window.commitState({...current,demo:false,sampleProfile:false,profile,onboardingSkipped:current.sampleProfile?false:current.onboardingSkipped,logs:[...(current.demo?[]:current.logs),log]},'오늘 운동 기록을 저장했어요.');
    if (!saved) { await window.deleteMedia(photos.ids); return; }
    draft.clear();
    document.getElementById('workoutNote').value = '';
    window.clearPendingPhotos('workout');
    window.PacefitCardio?.clear();
    window.PacefitCalories?.afterSave(log);
    window.renderPlan();
    if (photos.error) window.toast('운동 기록은 저장했지만 사진은 저장되지 않았어요.');
    window.dispatchEvent(new CustomEvent('pacefit:workout-saved', {detail:{logId:log.id}}));
    } finally { savingWorkout=false; }
  };

  document.getElementById('homeFree').addEventListener('click', event => {
    event.stopImmediatePropagation();
    const current = state();
    const routineEdits = {...(current.routineEdits || {}), 자유: []};
    if (window.commitState({...current, routineEdits, routineChoice:{date:today(),part:'자유'}}, '자유 운동 기록을 시작해요.')) {
      document.getElementById('homeStart').click();
      document.querySelector('.add-search-fold').open=true;
    }
  }, true);

  // Explainable recommendation v1. Daily conditions stay in memory, outside synced health data.
  const engine=window.PacefitRecommendation;
  if(engine){
    let conditions={minutes:40,light:false,equipment:['머신','덤벨','케이블','맨몸'],avoid:[]},lastPlan=null;
    const baseRoutine=window.getCurrentRoutine,baseRender=window.renderPlan;
    const keyFor=part=>part==='조합'?`조합:${bodyParts.filter(p=>(state().routineChoice?.parts||[]).includes(p)).join('|')}`:part;
    const protectedFor=part=>part==='자유'||Array.isArray(state().routineEdits?.[keyFor(part)])||(state().trainerPlanApplied?.date===today()&&state().trainerPlanApplied?.bodyPart===part);
    window.getCurrentRoutine=function(part){
      const original=baseRoutine(part);if(!parts.includes(part)||part==='자유')return original;
      const selected=part==='조합'?bodyParts.filter(p=>(state().routineChoice?.parts||[]).includes(p)):[part];
      lastPlan=engine.plan({parts:selected,profile:state().profile||{},settings:conditions,catalog:[...catalog.values()],original,protectedPlan:protectedFor(part)});return lastPlan.items;
    };
    const panel=document.createElement('details');panel.className='pf-recommend-settings';panel.innerHTML='<summary>오늘 운동 조건 · 시간·장비·컨디션</summary><p>오늘 조건은 이 화면에서만 적용돼요. 계정 전환·새로고침 시 초기화돼요.</p><label>가능한 시간 <select data-rec-time aria-label="오늘 가능한 시간"><option value="20">20분</option><option value="40" selected>40분</option><option value="60">60분</option></select></label><label><input type="checkbox" data-rec-light>오늘은 가볍게</label><fieldset><legend>사용 가능한 장비 · 하나 이상</legend>'+['머신','덤벨','케이블','맨몸'].map(x=>`<label><input type="checkbox" data-rec-equipment="${x}" checked>${x}</label>`).join('')+'</fieldset><fieldset><legend>불편한 부위 · 관련 동작 추천 보류</legend>'+bodyParts.map(x=>`<label><input type="checkbox" data-rec-avoid="${x}">${x}</label>`).join('')+'</fieldset><button type="button" data-rec-apply>오늘 조건 적용</button><button type="button" data-rec-full>주간 횟수에 맞는 기본 구성 선택</button><p role="status" data-rec-status></p><p>시간은 종목 수 조절 기준이며 완료 시간 보장이 아니에요. 통증이 있으면 운동을 멈추고 확인해주세요.</p>';
    partScreen.querySelector('.home-parts').append(panel);
    panel.querySelector('[data-rec-apply]').onclick=()=>{const equipment=[...panel.querySelectorAll('[data-rec-equipment]:checked')].map(x=>x.dataset.recEquipment);if(!equipment.length){panel.querySelector('[data-rec-status]').textContent='장비를 하나 이상 선택해주세요.';return;}conditions={minutes:Number(panel.querySelector('[data-rec-time]').value),light:panel.querySelector('[data-rec-light]').checked,equipment,avoid:[...panel.querySelectorAll('[data-rec-avoid]:checked')].map(x=>x.dataset.recAvoid)};window.renderPlan();panel.querySelector('[data-rec-status]').textContent=window.PacefitRecommendationStatus().blocked?'불편한 부위가 있어 저장된 계획의 시작을 보류했어요. 트레이너에게 계획을 확인해주세요.':!window.getCurrentRoutine(window.getPlan().split).length?'현재 부위·장비·불편 조건에 맞는 검토된 후보가 없어요. 다른 부위를 선택하거나 트레이너에게 확인해주세요.':'오늘 추천에 조건을 적용했어요. 트레이너·직접 수정 계획은 자동 변경하지 않아요.';};
    partScreen.querySelector('#startSelectedParts').addEventListener('click',()=>{if(document.getElementById('homeStart').disabled){panel.open=true;panel.querySelector('[data-rec-status]').textContent='이 조건에서는 운동 시작을 보류했어요. 불편한 부위·사용 장비와 저장된 계획을 확인해주세요.';window.toast('추천 조건을 확인해주세요.');}});
    const reset=document.createElement('button');reset.type='button';reset.textContent='이 부위의 직접 수정 대신 기본 추천 사용';panel.append(reset);reset.onclick=()=>{const current=state(),part=window.getPlan().split;if(part==='자유'||(current.trainerPlanApplied?.date===today()&&current.trainerPlanApplied?.bodyPart===part)){panel.querySelector('[data-rec-status]').textContent='자유 운동·오늘 트레이너 계획은 유지해요.';return;}if([...document.querySelectorAll('#exerciseList [data-set-reps]')].some(x=>x.value.trim())){panel.querySelector('[data-rec-status]').textContent='작성한 세트가 있어 기본 추천으로 바꾸지 않았어요.';return;}const edits={...(current.routineEdits||{})};delete edits[keyFor(part)];window.commitState({...current,routineEdits:edits},'이 부위의 기본 추천을 적용했어요. 운동일지 기록은 유지돼요.');};
    panel.querySelector('[data-rec-full]').onclick=()=>{const p=state().profile||{},chosen=(p.days||2)<=3?['가슴','등','하체','복근']:['가슴','등','어깨'];if(window.commitState({...state(),routineChoice:{date:today(),part:'조합',parts:chosen}},'기본 구성을 선택했어요.'))panel.querySelector('[data-rec-status]').textContent=(p.days||2)<=3?'주 1~3회: 전신 기본 구성을 선택했어요.':'주 4~5회: 상체 기본 구성을 선택했어요. 다른 날은 하체·복근을 선택하세요. 자동 주간 배정은 아니에요.';};
    window.PacefitRecommendationStatus=()=>({reason:document.getElementById('basisText').textContent,reasons:window.getPlan().split==='자유'?['직접 구성한 자유 운동을 유지해요.']:(lastPlan?.reasons||[]),blocked:protectedFor(window.getPlan().split)&&conditions.avoid.length>0});
    window.PacefitSwapExercise=name=>{const list=window.getCurrentRoutine(window.getPlan().split),ex=list.find(x=>x.name===name);if(ex&&!(state().trainerPlanApplied?.date===today()&&state().trainerPlanApplied?.bodyPart===window.getPlan().split))openSwap(ex,list);else window.toast('트레이너 지정 계획은 트레이너에게 교체를 요청해주세요.');};
    function showNext(row){const box=row.querySelector('[data-recommendation]');if(!box)return;const equipment=row.querySelector('[data-equipment]')?.value.trim()||'';box.replaceChildren();const label=document.createElement('strong');label.textContent='지난 기록으로 보는 다음 목표';const note=document.createElement('p');note.textContent=engine.next(row.dataset.name,equipment,state().logs||[],Number(row.querySelector('[data-rec-step]')?.value)||0,window.getCurrentRoutine(window.getPlan().split).find(x=>x.name===row.dataset.name)?.sets);box.append(label,note);if(equipment){const wrap=document.createElement('label');wrap.textContent='이 장비의 실제 최소 증량 ';const step=document.createElement('select');step.setAttribute('aria-label',row.dataset.name+' 최소 증량');step.dataset.recStep='';for(const [v,t] of [[0,'미확인'],[.5,'0.5kg'],[1,'1kg'],[2.5,'2.5kg'],[5,'5kg']]){const o=document.createElement('option');o.value=v;o.textContent=t;step.append(o);}step.onchange=()=>{note.textContent=engine.next(row.dataset.name,equipment,state().logs||[],Number(step.value),window.getCurrentRoutine(window.getPlan().split).find(x=>x.name===row.dataset.name)?.sets);};wrap.append(step);box.append(wrap);}}
    window.renderPlan=function(){baseRender();const {split}=window.getPlan(),routine=window.getCurrentRoutine(split),protectedPlan=protectedFor(split),basis=document.getElementById('basisText');if(split!=='자유'){basis.textContent=(lastPlan?.reasons||[]).join(' · ')+' 추천 수치와 후보 목록은 페이스핏의 보수적 시작 기준이며 AI 진단이 아니에요.';document.getElementById('planDesc').textContent=protectedPlan?'저장된 계획을 유지했어요. 오늘 조건과 맞는지 직접 확인해주세요.':`목표·경험과 오늘 조건으로 구성했어요. ${conditions.minutes}분은 종목 수 조절 기준이에요.`;if(!routine.length)document.getElementById('exerciseList').innerHTML='<p role="status">현재 장비·불편한 부위 조건에 맞는 검토된 후보가 없어요. 조건을 확인하거나 트레이너에게 문의해주세요.</p>';}
      const blocked=protectedPlan&&conditions.avoid.length>0;document.getElementById('homeStart').disabled=blocked||(!routine.length&&split!=='자유');if(blocked)basis.textContent+=' 불편한 부위가 선택되어 저장 계획의 시작을 보류했어요. 트레이너에게 계획을 확인해주세요.';
      document.querySelectorAll('#exerciseList .exercise').forEach(row=>{const ex=routine.find(x=>x.name===row.dataset.name);if(!ex)return;if(protectedPlan&&state().trainerPlanApplied?.date===today())return;showNext(row);const swap=document.createElement('button');swap.type='button';swap.textContent='비슷한 운동으로 교체';swap.onclick=()=>openSwap(ex,routine);row.querySelector('.exercise-info')?.append(swap);});
    };
    function openSwap(ex,routine){
      if([...document.querySelectorAll('#exerciseList [data-set-reps]')].some(x=>x.value.trim())){window.toast('작성한 세트가 있어 교체를 보류했어요. 기록을 마친 뒤 다음 운동에서 교체해주세요.');return;}
      const choices=engine.swaps(ex.name,[...catalog.values()],conditions,routine.map(x=>x.name)),d=document.createElement('dialog');d.className='pt-sheet-dialog';d.setAttribute('aria-label','운동 교체');const h=document.createElement('h3');h.textContent=ex.name+' 교체';const body=document.createElement('div');body.className='pt-sheet-body';body.innerHTML='<label>교체 이유 <select aria-label="교체 이유"><option>기구 사용 중</option><option>동작이 어려움</option><option>취향에 안 맞음</option></select></label><p>같은 동작 역할의 검토된 후보예요. 중량은 이전 종목에서 옮기지 않아요. 통증 때문이라면 동작을 중단하고 오늘 조건에서 불편한 부위를 선택해주세요.</p>';if(!choices.length){const p=document.createElement('p');p.textContent='현재 조건에서 같은 역할의 대체 후보가 없어요. 무리해서 다른 운동으로 바꾸지 말고 트레이너에게 확인해주세요.';body.append(p);}choices.forEach(choice=>{const b=document.createElement('button');b.type='button';b.textContent=choice.name;b.onclick=()=>{captureDrafts();const rows=routine.map(x=>x.name===ex.name?{...choice,sets:ex.sets,reps:ex.reps}:x),current=state();if(window.commitState({...current,routineEdits:{...(current.routineEdits||{}),[keyFor(window.getPlan().split)]:rows.map(x=>({name:x.name,sets:x.sets,reps:x.reps}))}},body.querySelector('select').value+' · 운동을 교체했어요. 새 운동 무게는 직접 확인해주세요.'))d.close();};body.append(b);});const close=document.createElement('button');close.textContent='닫기';close.onclick=()=>d.close();body.append(close);d.append(h,body);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
    }
    document.getElementById('exerciseList').addEventListener('change',e=>{if(e.target.matches('[data-equipment]'))queueMicrotask(()=>showNext(e.target.closest('.exercise')));});
    window.addEventListener('refit:session-ended',()=>{draft.clear();conditions={minutes:40,light:false,equipment:['머신','덤벨','케이블','맨몸'],avoid:[]};panel.querySelectorAll('input').forEach(x=>x.checked=x.hasAttribute('data-rec-equipment'));panel.querySelector('[data-rec-time]').value='40';panel.querySelector('[data-rec-status]').textContent='';document.querySelectorAll('dialog[aria-label="운동 교체"]').forEach(x=>x.close());});
    window.addEventListener('refit:session-ready',()=>{draft.clear();conditions={minutes:40,light:false,equipment:['머신','덤벨','케이블','맨몸'],avoid:[]};panel.querySelectorAll('input').forEach(x=>x.checked=x.hasAttribute('data-rec-equipment'));panel.querySelector('[data-rec-time]').value='40';panel.querySelector('[data-rec-status]').textContent='';window.renderPlan();});
    const css=document.createElement('style');css.textContent='.pf-recommend-settings{margin-top:16px;color:#214d40}.pf-recommend-settings label{display:inline-flex;align-items:center;gap:7px;margin:8px;font-size:14px}.pf-recommend-settings fieldset{border:1px solid #b6c8bd;border-radius:12px;margin:12px 0}.pf-recommend-settings select{max-width:100%}.pf-recommend-settings p{font-size:13px;line-height:1.6}.pf-recommend-settings button{margin:5px;padding:12px}.exercise-recommendation p{font-size:13px;line-height:1.7;overflow-wrap:anywhere}';document.head.append(css);
  }

  window.persist();
})();
