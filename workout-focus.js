(() => {
  const card = document.getElementById('workoutCard');
  const list = document.getElementById('exerciseList');
  if (!card || !list || typeof window.renderPlan !== 'function') return;

  let started = false;
  let exerciseIndex = 0;
  let setIndex = 0;
  let pickerInput = null;
  let pickerValue = 0;
  let scrollTimer = 0;
  let routineKey = '';

  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const rows = () => [...list.querySelectorAll('.exercise')];
  const currentRow = () => rows()[exerciseIndex];
  const sets = () => [...(currentRow()?.querySelectorAll('.set-entry') || [])];
  const currentSet = () => sets()[setIndex];

  const controls = document.createElement('div');
  controls.className = 'pf-focus-controls';
  controls.innerHTML = '<button type="button" class="pf-focus-start">운동 시작</button><div class="pf-focus-toolbar" hidden><div><small class="pf-focus-progress"></small><strong class="pf-focus-title"></strong></div><button type="button" class="pf-focus-list-toggle" aria-expanded="false">운동 목록</button><button type="button" class="pf-focus-end">전체 보기</button></div><div class="pf-focus-roster" hidden></div>';
  list.before(controls);
  const startButton = controls.querySelector('.pf-focus-start');
  const toolbar = controls.querySelector('.pf-focus-toolbar');
  const roster = controls.querySelector('.pf-focus-roster');

  const panel = document.createElement('div');
  panel.className = 'pf-focus-set-panel';
  panel.innerHTML = '<p class="pf-focus-set-title"></p><div class="pf-focus-pickers"><button type="button" data-focus-pick="weight"><small>무게</small><strong>선택</strong></button><button type="button" data-focus-pick="reps"><small>횟수</small><strong>선택</strong></button></div><button type="button" class="pf-focus-complete">세트 완료</button><p class="pf-focus-set-help">숫자를 직접 입력하거나 원하는 값을 눌러 선택하세요.</p>';

  const dialog = document.createElement('div');
  dialog.className = 'pf-number-backdrop';
  dialog.hidden = true;
  dialog.innerHTML = '<div class="pf-number-sheet" role="dialog" aria-modal="true" aria-labelledby="pfNumberTitle"><div class="pf-number-head"><h3 id="pfNumberTitle"></h3><button type="button" class="pf-number-close" aria-label="닫기">×</button></div><p>숫자를 입력하거나 아래 값을 눌러 선택하세요.</p><label class="pf-number-direct">직접 입력<input type="number" inputmode="decimal"></label><div class="pf-number-quick" aria-label="빠른 숫자 선택"></div><div class="pf-number-wheel" role="listbox" tabindex="0"></div><button type="button" class="pf-number-apply">적용</button></div>';
  document.body.append(dialog);
  const wheel = dialog.querySelector('.pf-number-wheel');
  const direct = dialog.querySelector('.pf-number-direct input');
  const quick = dialog.querySelector('.pf-number-quick');
  const pickerLabel = dialog.querySelector('#pfNumberTitle');

  function closePicker() { dialog.hidden = true; pickerInput = null; clearTimeout(scrollTimer); }
  function update() {
    const all = rows();
    const nextRoutineKey = `${window.getPlan?.().split || ''}:${all.map(row => row.dataset.name).join('|')}`;
    if (routineKey && routineKey !== nextRoutineKey) { exerciseIndex = 0; setIndex = 0; }
    routineKey = nextRoutineKey;
    if (!all.length) started = false;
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
      panel.querySelector('[data-focus-pick="weight"] strong').textContent = weight?.value !== '' ? `${weight?.value || '0'}kg` : '무게 선택';
      panel.querySelector('[data-focus-pick="reps"] strong').textContent = reps?.value ? `${reps.value}회` : '횟수 선택';
      panel.querySelector('[data-focus-pick="weight"]').disabled = !!weight?.disabled;
      panel.querySelector('.pf-focus-set-help').textContent = weight?.disabled ? '이전 세트와 같은 무게가 선택됐어요. 바꾸려면 아래 체크를 해제하세요.' : '숫자를 직접 입력하거나 원하는 값을 눌러 선택하세요.';
      all.forEach((row, index) => {
        const activeRow = index === exerciseIndex;
        row.classList.toggle('pf-focus-current', activeRow);
        row.classList.toggle('is-active-exercise', activeRow);
        const toggle = row.querySelector('.exercise-focus-toggle');
        if (toggle) { toggle.textContent = activeRow ? '닫기' : '열기'; toggle.setAttribute('aria-label', (row.dataset.name || '') + ' 기록 입력 ' + (activeRow ? '닫기' : '열기')); toggle.setAttribute('aria-expanded', String(activeRow)); }
        row.querySelectorAll('.set-entry').forEach((entry, position) => entry.classList.toggle('pf-focus-current-set', activeRow && position === setIndex));
      });
      roster.innerHTML = all.map((row, index) => `<button type="button" data-focus-exercise="${index}" ${index === exerciseIndex ? 'aria-current="step"' : ''}><span>${index + 1}. ${escape(row.dataset.name || '')}</span><small>${[...row.querySelectorAll('.set-entry')].filter(entry => entry.querySelector('[data-set-reps]')?.value.trim()).length}세트 입력</small></button>`).join('');
      if (useWeight && !useWeight.checked) useWeight.setAttribute('aria-label', '추천 무게 선택');
    }
    document.body.classList.toggle('pf-workout-focus', started);
    startButton.hidden = started || !all.length;
    toolbar.hidden = !started;
    if (!started) { roster.hidden = true; controls.querySelector('.pf-focus-list-toggle').setAttribute('aria-expanded', 'false'); }
  }

  function openPicker(kind) {
    const set = currentSet();
    pickerInput = set?.querySelector(kind === 'weight' ? '[data-set-weight]' : '[data-set-reps]');
    if (!pickerInput || pickerInput.disabled) return;
    const isWeight = kind === 'weight';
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
    const nearby = isWeight ? [pickerValue - 5, pickerValue - 2.5, pickerValue, pickerValue + 2.5, pickerValue + 5] : [pickerValue - 2, pickerValue - 1, pickerValue, pickerValue + 1, pickerValue + 2];
    quick.innerHTML = [...new Set(nearby.filter(value => value >= (isWeight ? 0 : 1) && value <= max))].map(value => `<button type="button" data-quick-value="${value}">${value}${isWeight ? 'kg' : '회'}</button>`).join('');
    wheel.innerHTML = Array.from({length: Math.round(max / step) + (isWeight ? 1 : 0)}, (_, index) => {
      const value = isWeight ? index * step : index + 1;
      return `<button type="button" class="pf-number-option" role="option" data-value="${value}" aria-selected="${value === pickerValue}">${value}</button>`;
    }).join('');
    dialog.hidden = false;
    const selected = [...wheel.children].find(node => Number(node.dataset.value) === pickerValue) || wheel.firstElementChild;
    if (selected) wheel.scrollTop = selected.offsetTop - wheel.offsetTop - wheel.clientHeight / 2 + selected.clientHeight / 2;
    if (!window.matchMedia('(pointer: coarse)').matches) wheel.focus();
  }

  function pickFromScroll() {
    const center = wheel.scrollTop + wheel.clientHeight / 2;
    const nearest = [...wheel.children].reduce((best, item) => !best || Math.abs(item.offsetTop - wheel.offsetTop + item.clientHeight / 2 - center) < Math.abs(best.offsetTop - wheel.offsetTop + best.clientHeight / 2 - center) ? item : best, null);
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
    requestAnimationFrame(update);
  }

  function completeSet() {
    const row = currentRow(), set = currentSet();
    if (!row || !set) return;
    const weight = set.querySelector('[data-set-weight]')?.value.trim();
    const reps = set.querySelector('[data-set-reps]')?.value.trim();
    if (weight === '' || reps === '') { window.toast?.('무게와 횟수를 선택해주세요.'); return; }
    const entries = sets();
    if (setIndex + 1 < entries.length) { setIndex++; update(); return; }
    const target = window.getCurrentRoutine?.(window.getPlan().split)?.find(item => item.name === row.dataset.name)?.sets || 1;
    if (entries.length < target) {
      row.querySelector('.set-add')?.click();
      if (document.activeElement?.matches?.('[data-set-reps]')) document.activeElement.blur();
      setIndex = Math.min(setIndex + 1, sets().length - 1);
      update();
      return;
    }
    if (exerciseIndex + 1 < rows().length) { exerciseIndex++; setIndex = 0; update(); card.scrollIntoView({block: 'start', behavior: 'smooth'}); }
    else window.toast?.('모든 종목을 마쳤어요. 아래에서 오늘 운동 기록을 저장해주세요.');
  }

  controls.addEventListener('click', event => {
    if (event.target.closest('.pf-focus-start')) { started = true; exerciseIndex = 0; setIndex = 0; update(); card.scrollIntoView({block: 'start', behavior: 'smooth'}); }
    else if (event.target.closest('.pf-focus-end')) { started = false; update(); }
    else if (event.target.closest('.pf-focus-list-toggle')) { roster.hidden = !roster.hidden; event.target.setAttribute('aria-expanded', String(!roster.hidden)); }
    else if (event.target.closest('[data-focus-exercise]')) { exerciseIndex = Number(event.target.closest('[data-focus-exercise]').dataset.focusExercise); setIndex = 0; roster.hidden = true; controls.querySelector('.pf-focus-list-toggle').setAttribute('aria-expanded', 'false'); update(); card.scrollIntoView({block: 'start', behavior: 'smooth'}); }
  });
  panel.addEventListener('click', event => {
    const pick = event.target.closest('[data-focus-pick]');
    if (pick) openPicker(pick.dataset.focusPick);
    else if (event.target.closest('.pf-focus-complete')) completeSet();
  });
  wheel.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer = setTimeout(pickFromScroll, 80); }, {passive: true});
  wheel.addEventListener('click', event => { const option = event.target.closest('[data-value]'); if (!option) return; option.scrollIntoView({block: 'center', behavior: 'smooth'}); pickerValue = Number(option.dataset.value); direct.value = option.dataset.value; });
  quick.addEventListener('click', event => { const option = event.target.closest('[data-quick-value]'); if (!option) return; pickerValue = Number(option.dataset.quickValue); direct.value = option.dataset.quickValue; quick.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === option))); });
  dialog.querySelector('.pf-number-apply').addEventListener('click', applyPicker);
  dialog.querySelector('.pf-number-close').addEventListener('click', closePicker);
  dialog.addEventListener('click', event => { if (event.target === dialog) closePicker(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !dialog.hidden) closePicker(); });
  list.addEventListener('input', event => { if (started && event.target.closest('.set-entry')) requestAnimationFrame(update); });
  list.addEventListener('click', event => { if (started && event.target.closest('.exercise-focus-toggle')) { started = false; update(); } });
  list.addEventListener('change', event => { if (started && event.target.closest('.set-entry')) requestAnimationFrame(update); });

  const previousRenderPlan = window.renderPlan;
  window.renderPlan = function (...args) { const result = previousRenderPlan.apply(this, args); requestAnimationFrame(update); return result; };
  update();
})();
