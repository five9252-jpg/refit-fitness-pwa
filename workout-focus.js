(() => {
  const card = document.getElementById('workoutCard');
  const list = document.getElementById('exerciseList');
  if (!card || !list || typeof window.renderPlan !== 'function') return;

  let started = false;
  let begun = false;
  let sessionStartedAt = 0;
  let sessionEndedAt = 0;
  let restStartedAt = 0;
  let accumulatedRestMs = 0;
  window.PacefitSessionTiming = () => {
    if (!sessionStartedAt) return null;
    const end = sessionEndedAt || Date.now();
    const elapsedSeconds = Math.max(0, Math.round((end - sessionStartedAt) / 1000));
    const restSeconds = Math.min(elapsedSeconds, Math.max(0, Math.round((accumulatedRestMs + (restStartedAt ? end - restStartedAt : 0)) / 1000)));
    return {elapsedSeconds,restSeconds,activeSeconds:elapsedSeconds-restSeconds,method:'session-clock-v1'};
  };
  let saving = false;
  let selectedEffort = '적당했어요';
  let exerciseIndex = 0;
  let setIndex = 0;
  let pickerInput = null;
  let pickerValue = 0;
  let scrollTimer = 0;
  let routineKey = '';
  let phase = 'set';
  let restEndsAt = 0;
  let restTicker = 0;
  let restFinished = false;
  let lastRestCue = 0;
  let restAudio = null;
  let soundEnabled = true;
  try { soundEnabled = localStorage.getItem('pacefit-rest-sound') !== 'off'; } catch {}
  function unlockRestAudio() {
    if (!soundEnabled) return;
    try { const Audio = window.AudioContext || window.webkitAudioContext; if (Audio) { restAudio ||= new Audio(); restAudio.resume()?.catch(() => {}); } } catch {}
  }
  function restCue(done = false) {
    if (!soundEnabled || !restAudio || restAudio.state !== 'running' || document.hidden) return;
    try {
      const tone = restAudio.createOscillator(), gain = restAudio.createGain();
      const now = restAudio.currentTime, duration = done ? .48 : .12;
      tone.frequency.value = done ? 1050 : 780;
      gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(.22, now + .012);
      gain.gain.setValueAtTime(.22, now + duration - .06); gain.gain.linearRampToValueAtTime(0, now + duration);
      tone.connect(gain); gain.connect(restAudio.destination); tone.start(now); tone.stop(now + duration);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    } catch {}
  }
  function restartRest(seconds) {
    restFinished = false; lastRestCue = 0;
    restEndsAt = Date.now() + seconds * 1000;
    clearInterval(restTicker); restTicker = setInterval(tickRest, 250);
    renderPhase(); tickRest();
  }
  let completedSets = new WeakSet();
  let finishedExercises = new Set();
  const restChoices = [30, 45, 60, 90, 120, 180, 240];
  const restStorageKey = name => `pacefit-rest-seconds:${name}`;
  const restSeconds = name => {
    try { const value = Number(localStorage.getItem(restStorageKey(name))); return value >= 5 && value <= 600 ? value : 60; }
    catch { return 60; }
  };
  const saveRestSeconds = (name, value) => {
    if (!name || !Number.isInteger(value) || value < 5 || value > 600) return false;
    try { localStorage.setItem(restStorageKey(name), String(value)); } catch {}
    return true;
  };

  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const rows = () => [...list.querySelectorAll('.exercise')];
  const currentRow = () => rows()[exerciseIndex];
  const sets = () => [...(currentRow()?.querySelectorAll('.set-entry') || [])];
  const currentSet = () => sets()[setIndex];


  // Find unfinished exercises across the entire list, including items moved before the current one.
  function nextExerciseIndex() {
    const all = rows();
    for (let offset = 1; offset < all.length; offset++) {
      const index = (exerciseIndex + offset) % all.length;
      if (!finishedExercises.has(all[index].dataset.name)) return index;
    }
    return -1;
  }
  function finishCurrentExercise() {
    if (currentRow()) finishedExercises.add(currentRow().dataset.name);
    stopRest();
    phase = nextExerciseIndex() >= 0 ? 'next' : 'finish';
    if(phase==='finish') sessionEndedAt=Date.now();
  }

  const controls = document.createElement('div');
  controls.className = 'pf-focus-controls';
  controls.innerHTML = '<div class="pf-focus-roster" hidden></div><button type="button" class="pf-focus-start">목록 확정 · 운동 시작</button><div class="pf-focus-toolbar" hidden><div><small class="pf-focus-progress"></small><strong class="pf-focus-title"></strong></div><button type="button" class="pf-fast-add">＋ 운동 추가</button><button type="button" class="pf-focus-end">목록 수정</button></div>';
  list.before(controls);
  const reason=document.createElement('details');reason.className='pf-recommend-reason';reason.innerHTML='<summary>왜 이 운동 구성인가요?</summary><ul></ul>';controls.prepend(reason);
  const startButton = controls.querySelector('.pf-focus-start');
  const toolbar = controls.querySelector('.pf-focus-toolbar');
  const roster = controls.querySelector('.pf-focus-roster');
  const flow = document.createElement('section');
  flow.className = 'pf-focus-flow';
  flow.hidden = true;
  flow.setAttribute('aria-live', 'off');
  controls.append(flow);

  function stopRest() { if (restStartedAt) { accumulatedRestMs += Math.max(0, Date.now() - restStartedAt); restStartedAt = 0; } clearInterval(restTicker); restTicker = 0; restEndsAt = 0; }
  function restTimeText() {
    const remaining = Math.max(0, Math.ceil((restEndsAt - Date.now()) / 1000));
    return `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  }
  function tickRest() {
    const clock = flow.querySelector('.pf-rest-clock');
    const text=restTimeText();if (clock&&clock.textContent!==text) clock.textContent = text;
    const remaining = Math.max(0, Math.ceil((restEndsAt - Date.now()) / 1000));
    if (remaining > 0 && remaining <= 3 && remaining !== lastRestCue) { lastRestCue = remaining; restCue(); }
    if (restEndsAt <= Date.now() && !restFinished) {
      restFinished = true; restCue(true);
      clearInterval(restTicker); restTicker = 0;
      const status = flow.querySelector('.pf-rest-status');
      if (status) status.textContent = '휴식 완료 · 준비되면 다음 세트를 시작하세요.';
      flow.querySelector('[data-flow-next]')?.classList.add('pf-rest-ready');
      const extend = flow.querySelector('[data-rest-extend]'); if (extend) extend.hidden = false;
    }
  }
  function startRest() {
    phase = 'rest';
    stopRest();
    restFinished = false; lastRestCue = 0;
    restEndsAt = Date.now() + restSeconds(currentRow()?.dataset.name || '') * 1000;
    restStartedAt = Date.now();
    update();
    restTicker = setInterval(tickRest, 250);
  }
  function renderPhase() {
    flow.hidden = !started || phase === 'set';
    document.body.classList.toggle('pf-focus-paused', started && phase !== 'set');
    if (flow.hidden) return;
    if (phase === 'rest') {
      const selected = restSeconds(currentRow()?.dataset.name || '');
      flow.innerHTML = `<h3>세트 사이 휴식</h3><p class="pf-rest-status" role="status">${restFinished ? '휴식 완료 · 준비되면 다음 세트를 시작하세요.' : '다음 세트를 준비하세요.'}</p><button type="button" class="pf-flow-quiet" data-rest-sound aria-pressed="${soundEnabled}">소리 ${soundEnabled ? '켜짐' : '꺼짐'}</button><button type="button" class="pf-flow-quiet" data-rest-preview>소리 미리 듣기</button><output class="pf-rest-clock" aria-label="남은 휴식 시간">${restTimeText()}</output><div class="pf-rest-choices" aria-label="휴식 시간 선택">${restChoices.map(value => `<button type="button" data-rest-seconds="${value}" aria-pressed="${value === selected}">${value}초</button>`).join('')}</div><label class="pf-rest-custom">직접 입력 · 초<input type="number" inputmode="numeric" min="5" max="600" step="1" value="${selected}"></label><div class="pf-rest-adjust"><button type="button" data-rest-adjust="-15">−15초</button><button type="button" data-rest-adjust="15">+15초</button></div><button type="button" class="pf-flow-primary ${restFinished ? 'pf-rest-ready' : ''}" data-flow-next>다음 세트 시작</button><button type="button" class="pf-flow-quiet" data-rest-extend ${restFinished ? '' : 'hidden'}>30초 더 쉬기</button><button type="button" class="pf-flow-quiet" data-flow-next>휴식 건너뛰기</button><button type="button" class="pf-flow-quiet" data-flow-skip-exercise>${nextExerciseIndex() >= 0 ? '다음 운동으로' : '운동 마치기'}</button>`;
      return;
    }
    if (phase === 'next') {
      const next = rows()[nextExerciseIndex()];
      if (!next) return;
      const name = escape(next.dataset.name || '다음 운동');
      const media = next.querySelector('.exercise-sketch');
      const image = media?.tagName === 'IMG' ? media.getAttribute('src') : '';
      const video = media?.tagName === 'VIDEO' ? media.getAttribute('src') : '';
      const poster = media?.tagName === 'VIDEO' ? media.getAttribute('poster') : '';
      const meta = escape(next.querySelector('.exercise-meta')?.textContent || '');
      const preview = video ? `<video class="pf-next-image" src="${escape(video)}" poster="${escape(poster)}" aria-label="${name} 동작 미리보기" muted loop playsinline ${window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : 'autoplay'}></video>` : image ? `<img class="pf-next-image" src="${escape(image)}" alt="${name} 자세 미리보기">` : '';
      flow.innerHTML = `<p class="pf-flow-kicker">다음 운동 · ${nextExerciseIndex() + 1}/${rows().length}</p><h3>${name}</h3>${preview}<p>${meta}</p><div class="pf-flow-actions"><button type="button" class="pf-flow-quiet" data-flow-detail>자세 보기</button><button type="button" class="pf-flow-primary" data-flow-next>이 운동 시작</button></div>`;
      return;
    }
    if (phase === 'decision') {
      const more = sets().length < 30;
      flow.innerHTML = `<p class="pf-flow-kicker">${escape(currentRow()?.dataset.name || '')} · ${completedSetsCount()}세트 완료</p><h3>이 운동을 더 할까요?</h3><div class="pf-flow-actions">${more ? '<button type="button" class="pf-flow-quiet" data-flow-extra>세트 추가</button>' : ''}<button type="button" class="pf-flow-primary" data-flow-done>${nextExerciseIndex() >= 0 ? '다음 운동' : '운동 강도 선택'}</button></div>`;
      return;
    }
    if (phase === 'saved') {
      flow.innerHTML = '<p class="pf-flow-kicker">저장 완료</p><h3>오늘 기록을 저장했어요. 아래에서 확인해요.</h3><button type="button" class="pf-flow-primary" data-flow-record>운동 기록 보기</button>';
      return;
    }
    flow.innerHTML = `<p class="pf-flow-kicker">오늘 운동 마무리</p><h3>운동 강도는 어땠나요?</h3><div class="pf-effort-choices">${[['쉬웠어요','쉬움'],['적당했어요','적당함'],['힘들었어요','어려움'],['통증이 있었어요','통증']].map(([value,label]) => `<button type="button" data-focus-effort="${value}" aria-pressed="${value === selectedEffort}">${label}</button>`).join('')}</div><p>선택한 강도는 다음 운동 추천에 참고해요.</p><button type="button" class="pf-flow-primary" data-flow-save ${saving ? 'disabled' : ''}>${saving ? '저장 중…' : '저장하고 리포트 보기'}</button>`;
  }

  const panel = document.createElement('div');
  panel.className = 'pf-focus-set-panel';
  panel.innerHTML = '<p class="pf-focus-set-title"></p><div class="pf-focus-pickers"><button type="button" data-focus-pick="weight"><small>무게</small><strong>선택</strong></button><button type="button" data-focus-pick="reps"><small>횟수</small><strong>선택</strong></button></div><button type="button" class="pf-focus-complete">세트 완료</button><button type="button" class="pf-focus-skip">이 운동 마치기</button><p class="pf-focus-set-help">숫자를 눌러 무게·횟수를 입력해요.</p>';

  panel.querySelector('.pf-focus-pickers').before(panel.querySelector('.pf-focus-set-help'));

  const dialog = document.createElement('div');
  dialog.className = 'pf-number-backdrop';
  dialog.hidden = true;
  dialog.innerHTML = '<div class="pf-number-sheet" role="dialog" aria-modal="true" aria-labelledby="pfNumberTitle"><div class="pf-number-head"><h3 id="pfNumberTitle"></h3><button type="button" class="pf-number-close" aria-label="닫기">×</button></div><p>직접 입력하거나 아래에서 골라요.</p><label class="pf-number-direct">직접 입력<input type="number" inputmode="decimal"></label><div class="pf-number-quick" aria-label="빠른 숫자 선택"></div><div class="pf-number-wheel" role="listbox" tabindex="0"></div><button type="button" class="pf-number-apply">적용</button></div>';
  document.body.append(dialog);
  const pickerBody = document.createElement('div');
  pickerBody.className = 'pf-number-body';
  const pickerSheet = dialog.querySelector('.pf-number-sheet');
  [...pickerSheet.children].filter(node => !node.matches('.pf-number-head, .pf-number-apply')).forEach(node => pickerBody.append(node));
  pickerSheet.insertBefore(pickerBody, pickerSheet.querySelector('.pf-number-apply'));
  function fitPickerViewport() {
    if (dialog.hidden) return;
    const viewport = window.visualViewport;
    dialog.style.top = `${viewport?.offsetTop || 0}px`;
    dialog.style.height = `${viewport?.height || window.innerHeight}px`;
  }
  window.visualViewport?.addEventListener('resize', fitPickerViewport);
  window.visualViewport?.addEventListener('scroll', fitPickerViewport);
  window.addEventListener('resize', fitPickerViewport);
  const wheel = dialog.querySelector('.pf-number-wheel');
  const direct = dialog.querySelector('.pf-number-direct input');
  const quick = dialog.querySelector('.pf-number-quick');
  const pickerLabel = dialog.querySelector('#pfNumberTitle');

  function closePicker() { takeDirectControl(); direct.blur(); dialog.hidden = true; pickerInput = null; clearTimeout(scrollTimer); }
  function completedSetsCount() { return sets().filter(set => completedSets.has(set)).length; }
  window.PacefitFocusDraft={
    read:()=>({started,begun,exerciseIndex,setIndex,sessionStartedAt,accumulatedRestMs,checkpoint:Date.now(),completed:rows().map(row=>Array.from(row.querySelectorAll('.set-entry'),set=>completedSets.has(set))),finished:[...finishedExercises]}),
    restore:saved=>{if(!saved)return;started=saved.started;begun=saved.begun;exerciseIndex=saved.exerciseIndex;setIndex=saved.setIndex;sessionStartedAt=saved.sessionStartedAt?saved.sessionStartedAt+Math.max(0,Date.now()-saved.checkpoint):0;accumulatedRestMs=saved.accumulatedRestMs;phase='set';completedSets=new WeakSet();rows().forEach((row,i)=>row.querySelectorAll('.set-entry').forEach((set,j)=>{if(saved.completed[i]?.[j])completedSets.add(set);}));finishedExercises.clear();for(const key of saved.finished)finishedExercises.add(key);update();}
  };
  function update() {
    const all = rows();
    if (begun && phase === 'finish' && nextExerciseIndex() >= 0) phase = 'next';
    const nextRoutineKey = `${window.getPlan?.().split || ''}:${all.map(row => row.dataset.name).join('|')}`;
    if (!begun && routineKey && routineKey !== nextRoutineKey) { exerciseIndex = 0; setIndex = 0; if (phase !== 'saved') { phase = 'set'; begun = false; } completedSets = new WeakSet(); stopRest(); }
    routineKey = nextRoutineKey;
    if (!all.length && phase !== 'saved') started = false;
    exerciseIndex = Math.max(0, Math.min(exerciseIndex, all.length - 1));
    if (started && all[exerciseIndex]) {
      const active = all[exerciseIndex];
      const allSets = [...active.querySelectorAll('.set-entry')];
      setIndex = Math.max(0, Math.min(setIndex, allSets.length - 1));
      const set = allSets[setIndex];
      const weight = set?.querySelector('[data-set-weight]');
      const reps = set?.querySelector('[data-set-reps]');
      const useWeight = active.querySelector('[data-use-recommendation]');
      if (panel.parentElement !== active.querySelector('.exercise-actual')) active.querySelector('.exercise-actual')?.prepend(panel);
      controls.querySelector('.pf-focus-progress').textContent = `${exerciseIndex + 1}/${all.length}종목`;
      controls.querySelector('.pf-focus-title').textContent = active.dataset.name || '';
      panel.querySelector('.pf-focus-set-title').textContent = `${setIndex + 1}세트`;
      panel.querySelector('.pf-focus-skip').style.display = completedSetsCount() < 1 ? 'none' : 'block';
      panel.querySelector('.pf-focus-skip').textContent = nextExerciseIndex() >= 0 ? '다음 운동으로' : '운동 마치기';
      panel.querySelector('[data-focus-pick="weight"] strong').textContent = weight?.value !== '' ? `${weight?.value || '0'}kg` : '무게 선택';
      panel.querySelector('[data-focus-pick="reps"] strong').textContent = reps?.value ? `${reps.value}회` : '횟수 선택';
      panel.querySelector('[data-focus-pick="weight"]').disabled = !!weight?.disabled;
      panel.querySelector('.pf-focus-set-help').textContent = weight?.disabled ? '이전 세트와 같은 무게가 선택됐어요. 바꾸려면 아래 체크를 해제하세요.' : '숫자를 눌러 무게·횟수를 입력해요.';
      all.forEach((row, index) => {
        const activeRow = index === exerciseIndex;
        row.classList.toggle('pf-focus-current', activeRow);
        row.classList.toggle('is-active-exercise', activeRow);
        const toggle = row.querySelector('.exercise-focus-toggle');
        if (toggle) { toggle.textContent = activeRow ? '닫기' : '열기'; toggle.setAttribute('aria-label', (row.dataset.name || '') + ' 기록 입력 ' + (activeRow ? '닫기' : '열기')); toggle.setAttribute('aria-expanded', String(activeRow)); }
        row.querySelectorAll('.set-entry').forEach((entry, position) => entry.classList.toggle('pf-focus-current-set', activeRow && position === setIndex));
      });
      if (useWeight && !useWeight.checked) useWeight.setAttribute('aria-label', '추천 무게 선택');
    }
    if (begun && phase !== 'finish' && phase !== 'saved' && !saving) sessionEndedAt=0;
    document.body.classList.toggle('pf-workout-focus', started);
    document.body.classList.toggle('pf-workout-session', begun && phase !== 'saved');
    const rec=window.PacefitRecommendationStatus?.();reason.hidden=!rec;reason.querySelector('ul').replaceChildren(...(rec?.reasons||[]).map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));startButton.disabled=!!rec?.blocked;
    startButton.textContent = begun ? '목록 확정 · 운동 이어하기' : '목록 확정 · 운동 시작';
    document.body.classList.toggle('pf-workout-review', !started && all.length > 0);
    startButton.hidden = started || !all.length;
    toolbar.hidden = !started;
    roster.hidden = started || !all.length;
    if (!started && all.length) roster.innerHTML = `<p class="pf-review-title">오늘 운동 목록 <small>${all.length}개</small></p>${all.length>1?'<p class="order-tip">운동 이름을 꾹 눌러 순서를 바꿔요.</p>':''}${all.map((row, index) => { const media = row.querySelector('.exercise-sketch'); const src = media?.tagName==='IMG'?media.getAttribute('src'):media?.dataset?.loopPoster; return `<article class="pf-review-item" data-exercise-name="${escape(row.dataset.name || '')}">${src ? `<img class="pf-review-image" loading="lazy" src="${escape(src)}" alt="${escape(row.dataset.name || '')} 자세 이미지">` : ''}<div class="pf-review-copy"><strong class="order-grip"><span aria-hidden="true"></span>${index + 1}. ${escape(row.dataset.name || '')}</strong><small>${escape(row.querySelector('.exercise-meta')?.textContent || '')}</small><div class="pf-review-actions"><button type="button" data-review-detail="${index}">자세 보기</button><button type="button" data-review-swap="${index}">비슷한 운동</button><button type="button" data-review-goal="${index}">지난 기록·다음 목표</button><button type="button" data-review-up="${index}" ${index === 0 ? 'disabled' : ''}>위로</button><button type="button" data-review-down="${index}" ${index === all.length - 1 ? 'disabled' : ''}>아래로</button><button type="button" data-review-remove="${index}">빼기</button></div></div></article>`; }).join('')}`;
    renderPhase();
  }

  function openGoal(row){
    const engine=window.PacefitRecommendation;if(!engine||!row)return;const d=document.createElement('dialog');d.className='pt-sheet-dialog';d.setAttribute('aria-label','지난 기록과 다음 목표');const body=document.createElement('div');body.className='pt-sheet-body';const h=document.createElement('h3');h.textContent=row.dataset.name;const label=document.createElement('label');label.textContent='같은 기구 기록을 구분할 이름 ';const input=document.createElement('input');input.setAttribute('aria-label','기구 이름');input.maxLength=80;input.value=row.querySelector('[data-equipment]')?.value||'';label.append(input);const unitLabel=document.createElement('label');unitLabel.textContent='이 장비의 실제 최소 증량 ';const unit=document.createElement('select');unit.setAttribute('aria-label','장비 최소 증량');[[0,'미확인'],[.5,'0.5kg'],[1,'1kg'],[2.5,'2.5kg'],[5,'5kg']].forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;unit.append(o);});unitLabel.append(unit);const note=document.createElement('p');note.setAttribute('role','status');const updateGoal=()=>{note.textContent=engine.next(row.dataset.name,input.value.trim(),window.RefitAccountBridge.getState().logs||[],Number(unit.value),window.getCurrentRoutine(window.getPlan().split).find(x=>x.name===row.dataset.name)?.sets);};input.oninput=()=>{unit.value='0';updateGoal();};unit.onchange=updateGoal;const apply=document.createElement('button');apply.textContent='기구 이름 적용·닫기';apply.onclick=()=>{const field=row.querySelector('[data-equipment]');if(field){field.value=input.value.trim();field.dispatchEvent(new Event('change',{bubbles:true}));}d.close();};const cancel=document.createElement('button');cancel.textContent='닫기';cancel.onclick=()=>d.close();body.append(h,label,unitLabel,note,apply,cancel);d.append(body);document.body.append(d);const ended=()=>d.close();window.addEventListener('refit:session-ended',ended);d.addEventListener('close',()=>{window.removeEventListener('refit:session-ended',ended);d.remove();},{once:true});d.showModal();updateGoal();
  }
  let updatePending=false;
  function scheduleUpdate(){if(updatePending)return;updatePending=true;requestAnimationFrame(()=>{updatePending=false;update();});}

  let wheelOwnsValue = false;
  function takeDirectControl(){ wheelOwnsValue=false; clearTimeout(scrollTimer); }
  function openPicker(kind) {
    takeDirectControl();
    const set = currentSet();
    pickerInput = set?.querySelector(kind === 'weight' ? '[data-set-weight]' : '[data-set-reps]');
    if (!pickerInput || pickerInput.disabled) return;
    const isWeight = kind === 'weight';
    pickerBody.querySelector('p').textContent = isWeight ? '누를 때마다 무게가 더해져요.' : '누를 때마다 횟수가 더해져요.';
    const max = isWeight ? 300 : 100;
    const step = isWeight ? 0.5 : 1;
    pickerLabel.textContent = isWeight ? '무게 선택 · kg' : '횟수 선택 · 회';
    direct.min = isWeight ? '0' : '1';
    direct.max = isWeight ? '1000' : '100';
    direct.step = String(step);
    direct.inputMode = isWeight ? 'decimal' : 'numeric';
    const suggested = isWeight ? Number(currentRow()?.querySelector('[data-use-recommendation]')?.dataset.useRecommendation) : Number(window.getCurrentRoutine?.(window.getPlan().split)?.find(item => item.name === currentRow()?.dataset.name)?.reps);
    pickerValue = Number(pickerInput.value || (Number.isFinite(suggested) && suggested > 0 ? suggested : (isWeight ? 0 : 10)));
    direct.value = pickerInput.value;
    const nearby = isWeight ? [0, 2.5, 5, 10, 20] : [0, 1, 2, 5, 10];
    quick.innerHTML = [...new Set(nearby.filter(value => value >= 0 && value <= max))].map(value => `<button type="button" data-quick-value="${value}">${value === 0 ? '초기화' : '+' + value + (isWeight ? 'kg' : '회')}</button>`).join('');
    const rangeKey=[isWeight,max,step].join(':');
    if(wheel.dataset.rangeKey!==rangeKey){
    wheel.innerHTML = Array.from({length: Math.round(max / step) + (isWeight ? 1 : 0)}, (_, index) => {
      const value = isWeight ? index * step : index + 1;
      return `<button type="button" class="pf-number-option" role="option" data-value="${value}" aria-selected="${value === pickerValue}">${value}</button>`;
    }).join('');
      wheel.dataset.rangeKey=rangeKey;
    }else{
      wheel.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected','false');
      wheel.querySelector('[data-value="'+pickerValue+'"]')?.setAttribute('aria-selected','true');
    }
    dialog.hidden = false;
    fitPickerViewport();
    const selected = [...wheel.children].find(node => Number(node.dataset.value) === pickerValue) || wheel.firstElementChild;
    if (selected) wheel.scrollTop = selected.offsetTop - wheel.offsetTop - wheel.clientHeight / 2 + selected.clientHeight / 2;
    if (!window.matchMedia('(pointer: coarse)').matches) wheel.focus();
  }

  function pickFromScroll() {
    if(!wheelOwnsValue || dialog.hidden || !pickerInput)return;
    const center = wheel.scrollTop + wheel.clientHeight / 2;
    // Rows share a fixed height. Read the first two positions, not all 601 options.
    const first=wheel.firstElementChild;if(!first)return;
    const pitch=first.nextElementSibling?first.nextElementSibling.offsetTop-first.offsetTop:first.offsetHeight;
    if(!(pitch>0))return;
    const origin=first.offsetTop-wheel.offsetTop+first.clientHeight/2;
    const nearest=wheel.children[Math.max(0,Math.min(wheel.children.length-1,Math.round((center-origin)/pitch)))];
    if (!nearest) return;
    pickerValue = Number(nearest.dataset.value);
    wheel.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected', 'false');
    nearest.setAttribute('aria-selected', 'true');
    direct.value = String(pickerValue);
  }

  function applyPicker() {
    if (!pickerInput) return;
    const value = direct.value === '' ? pickerValue : Number(direct.value);
    const min = Number(pickerInput.min), max = Number(pickerInput.max), step = Number(pickerInput.step);
    if (!Number.isFinite(value) || value < min || value > max || Math.abs(value / step - Math.round(value / step)) > 0.00001) {
      window.toast?.(`${min}~${max} 사이에서 ${step} 단위로 입력해주세요.`);
      direct.focus();
      return;
    }
    pickerInput.value = String(value);
    pickerInput.dispatchEvent(new Event('input', {bubbles: true}));
    pickerInput.dispatchEvent(new Event('change', {bubbles: true}));
    closePicker();
    scheduleUpdate();
  }

  function completeSet() {
    const row = currentRow(), set = currentSet();
    if (!row || !set) return;
    const weight = set.querySelector('[data-set-weight]')?.value.trim();
    const reps = set.querySelector('[data-set-reps]')?.value.trim();
    if (weight === '' || reps === '') { window.toast?.('먼저 무게와 횟수를 골라요.'); return; }
    if (completedSets.has(set)) { window.toast?.('이미 완료한 세트예요. 다음 세트로 넘어가요.'); return; }
    completedSets.add(set);
    window.PacefitUI?.success('세트 완료');
    const entries = sets();
    if (setIndex + 1 < entries.length) { setIndex++; startRest(); return; }
    const target = window.getCurrentRoutine?.(window.getPlan().split)?.find(item => item.name === row.dataset.name)?.sets || 1;
    if (entries.length < target) {
      row.querySelector('.set-add')?.click();
      if (document.activeElement?.matches?.('[data-set-reps]')) document.activeElement.blur();
      setIndex = Math.min(setIndex + 1, sets().length - 1);
      startRest();
      return;
    }
    phase = 'decision';
    update();
    card.scrollIntoView({block: 'start', behavior: 'smooth'});
  }

  controls.addEventListener('click', event => {
    unlockRestAudio();
    const swap=event.target.closest('[data-review-swap]'),goal=event.target.closest('[data-review-goal]');
    if(swap){window.PacefitSwapExercise?.(rows()[Number(swap.dataset.reviewSwap)]?.dataset.name);return;}
    if(goal){openGoal(rows()[Number(goal.dataset.reviewGoal)]);return;}
    const detail = event.target.closest('[data-review-detail]');
    const remove = event.target.closest('[data-review-remove]');
    const moveUp = event.target.closest('[data-review-up]');
    const moveDown = event.target.closest('[data-review-down]');
    if (detail) { rows()[Number(detail.dataset.reviewDetail)]?.querySelector('[data-exercise-detail], .exercise-detail-link')?.click(); return; }
    if (remove) { rows()[Number(remove.dataset.reviewRemove)]?.querySelector('.remove-routine-exercise')?.click(); scheduleUpdate(); return; }
    if (moveUp || moveDown) { const button = moveUp || moveDown; window.PacefitMoveExercise?.(rows()[Number(button.dataset.reviewUp ?? button.dataset.reviewDown)]?.dataset.name, moveUp ? -1 : 1); return; }
    if (event.target.closest('.pf-focus-start')&&window.PacefitRecommendationStatus?.().blocked) return;
    if (event.target.closest('.pf-focus-start')) { started = true; if (!begun) { sessionStartedAt = Date.now(); sessionEndedAt = 0; accumulatedRestMs = 0; restStartedAt = 0; phase = 'set'; exerciseIndex = 0; setIndex = 0; completedSets = new WeakSet(); finishedExercises.clear(); } begun = true; update(); card.scrollIntoView({block: 'start', behavior: 'smooth'}); }
    else if (event.target.closest('.pf-fast-add')) {
      started=false;
      closePicker();
      update();
      const picker=card.querySelector('.add-search-fold');
      picker.open=true;
      picker.scrollIntoView({block:'start'});
    }
    else if (event.target.closest('.pf-focus-end')) { started = false; closePicker(); update(); card.scrollIntoView({block: 'start', behavior: 'smooth'}); }
  });
  flow.addEventListener('click', event => {
    if (event.target.closest('[data-rest-sound]')) {
      soundEnabled = !soundEnabled;
      try { localStorage.setItem('pacefit-rest-sound', soundEnabled ? 'on' : 'off'); } catch {}
      unlockRestAudio(); renderPhase(); return;
    }
    unlockRestAudio();
    if (event.target.closest('[data-rest-preview]')) { restAudio?.resume()?.then(() => restCue(true)).catch(() => {}); return; }
    if (event.target.closest('[data-rest-extend]')) { restartRest(30); return; }
    const preset = event.target.closest('[data-rest-seconds]');
    if (preset) {
      const seconds = Number(preset.dataset.restSeconds);
      saveRestSeconds(currentRow()?.dataset.name || '', seconds);
      restartRest(seconds);
      return;
    }
    const adjust = event.target.closest('[data-rest-adjust]');
    if (adjust) { restartRest(Math.max(0, (restEndsAt - Date.now()) / 1000) + Number(adjust.dataset.restAdjust)); return; }
    if (event.target.closest('[data-flow-detail]')) { rows()[nextExerciseIndex()]?.querySelector('[data-exercise-detail]')?.click(); return; }
    if (event.target.closest('[data-flow-skip-exercise]')) { if (completedSetsCount() < 1) return; stopRest(); finishCurrentExercise(); update(); return; }
    if (event.target.closest('[data-flow-next]')) {
      stopRest();
      if (phase === 'next') { const nextIndex = nextExerciseIndex(); if (nextIndex < 0) { phase = 'finish'; update(); return; } exerciseIndex = nextIndex; setIndex = [...sets()].findIndex(set => !completedSets.has(set)); if (setIndex < 0) setIndex = Math.max(0, sets().length - 1); }
      phase = 'set'; update(); card.scrollIntoView({block: 'start', behavior: 'smooth'});
      return;
    }
    if (event.target.closest('[data-flow-extra]')) {
      const section = currentRow()?.querySelector('.exercise-actual');
      section?.querySelector('.set-add')?.click();
      setIndex = sets().length - 1;
      startRest();
      return;
    }
    if (event.target.closest('[data-flow-done]')) { finishCurrentExercise(); update(); return; }
    if (event.target.closest('[data-flow-record]')) { document.querySelector('.pf-bottom-nav [data-view-target="journal"], .pace-nav [data-view-target="journal"]')?.click(); return; }
    const effort = event.target.closest('[data-focus-effort]');
    if (effort) {
      selectedEffort = effort.dataset.focusEffort;
      const radio = [...document.querySelectorAll('input[name="sessionEffort"]')].find(input => input.value === effort.dataset.focusEffort);
      if (radio) { radio.checked = true; radio.dispatchEvent(new Event('change', {bubbles: true})); }
      renderPhase();
      return;
    }
    if (event.target.closest('[data-flow-save]') && !saving) { sessionEndedAt ||= Date.now(); stopRest(); saving = true; renderPhase(); const radio = [...document.querySelectorAll('input[name="sessionEffort"]')].find(input => input.value === selectedEffort); if (radio) radio.checked = true; awaitSave(); }
  });
  async function awaitSave() { try { await document.getElementById('saveWorkout')?.onclick?.(); } catch { window.toast?.('저장하지 못했어요. 다시 시도해주세요.'); } finally { saving = false; if (phase !== 'saved') renderPhase(); } }
  window.addEventListener('pacefit:workout-saved', event => {
    begun = false;
    saving = false;
    if (window.PacefitShowWorkoutSummary?.(event.detail?.logId) || window.PacefitOpenWorkoutLog?.(event.detail?.logId)) {
      started = false;
      phase = 'set';
      update();
      return;
    }
    phase = 'saved';
    update();
    card.scrollIntoView({block:'start',behavior:'smooth'});
  });
  flow.addEventListener('change', event => {
    if (!event.target.matches('.pf-rest-custom input')) return;
    const value = Number(event.target.value);
    if (!saveRestSeconds(currentRow()?.dataset.name || '', value)) { window.toast?.('휴식은 5~600초 사이로 입력해주세요.'); event.target.value = restSeconds(currentRow()?.dataset.name || ''); return; }
    restartRest(value);
  });
  panel.addEventListener('click', event => {
    unlockRestAudio();
    const pick = event.target.closest('[data-focus-pick]');
    if (pick) openPicker(pick.dataset.focusPick);
    else if (event.target.closest('.pf-focus-complete')) completeSet();
    else if (event.target.closest('.pf-focus-skip')) { if (completedSetsCount() < 1) return; stopRest(); finishCurrentExercise(); update(); card.scrollIntoView({block:'start',behavior:'smooth'}); }
  });
  direct.addEventListener('input', takeDirectControl);
  direct.addEventListener('focus', takeDirectControl);
  for(const type of ['pointerdown','touchstart','wheel','keydown'])wheel.addEventListener(type,()=>{clearTimeout(scrollTimer);wheelOwnsValue=true;},{passive:true});
  wheel.addEventListener('scroll', () => { clearTimeout(scrollTimer); if(wheelOwnsValue)scrollTimer = setTimeout(pickFromScroll, 80); }, {passive: true});
  wheel.addEventListener('click', event => { const option = event.target.closest('[data-value]'); if (!option) return; takeDirectControl(); option.scrollIntoView({block: 'center', behavior: 'smooth'}); pickerValue = Number(option.dataset.value); direct.value = option.dataset.value; });
  quick.addEventListener('click', event => {
    const option = event.target.closest('[data-quick-value]');
    if (!option) return;
    takeDirectControl();
    const amount = Number(option.dataset.quickValue);
    const isWeight = pickerInput?.hasAttribute('data-set-weight');
    const current = Number(direct.value || 0);
    pickerValue = amount === 0 ? 0 : Math.min(Number(direct.max), Math.round(((Number.isFinite(current) ? current : 0) + amount) * 10) / 10);
    direct.value = String(pickerValue);
    quick.querySelectorAll('button').forEach(button => { button.removeAttribute('aria-pressed'); });
  });
  dialog.querySelector('.pf-number-apply').addEventListener('click', applyPicker);
  dialog.querySelector('.pf-number-close').addEventListener('click', closePicker);
  dialog.addEventListener('click', event => { if (event.target === dialog) closePicker(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !dialog.hidden) closePicker(); });
  list.addEventListener('input', event => { if (started && event.target.closest('.set-entry')) scheduleUpdate(); });
  list.addEventListener('click', event => { if (started && event.target.closest('.exercise-focus-toggle')) { event.preventDefault(); event.stopPropagation(); } }, true);
  list.addEventListener('change', event => { if (started && event.target.closest('.set-entry')) scheduleUpdate(); });

  const previousRenderPlan = window.renderPlan;
  window.renderPlan = function (...args) {
    const activeName = currentRow()?.dataset.name;
    const progress = new Map(rows().map(row => [row.dataset.name, [...row.querySelectorAll('.set-entry')].map(set => completedSets.has(set))]));
    const result = previousRenderPlan.apply(this, args);
    if (begun) {
      const all = rows(), index = all.findIndex(row => row.dataset.name === activeName);
      if (index >= 0) exerciseIndex = index;
      else { exerciseIndex = Math.min(exerciseIndex, Math.max(0, all.length - 1)); setIndex = 0; phase = 'set'; stopRest(); }
      completedSets = new WeakSet();
      all.forEach(row => row.querySelectorAll('.set-entry').forEach((set, i) => { if (progress.get(row.dataset.name)?.[i]) completedSets.add(set); }));
      const addedIndex = all.findIndex(row => !progress.has(row.dataset.name));
      if (addedIndex >= 0 && phase !== 'saved') {
        sessionEndedAt = 0;
        // Adding to a session reopens its recording flow, including from the finish screen.
        if (phase === 'finish') { exerciseIndex = addedIndex; setIndex = 0; phase = 'set'; stopRest(); }
        started = true;
      }
      if ((phase === 'next' || phase === 'finish') && nextExerciseIndex() >= 0) phase = 'next';
      else if (phase === 'next') phase = 'finish';
    }
    scheduleUpdate(); return result;
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && phase === 'rest' && restEndsAt) tickRest(); });
  window.addEventListener('pagehide', () => { restAudio?.suspend()?.catch(() => {}); });
  update();
})();

