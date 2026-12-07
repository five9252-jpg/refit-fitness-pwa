(() => {
  'use strict';
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const parse = spoken => {
    const text = String(spoken || '').trim().replace(/,/g, '').replace(/킬로그램|키로그램|킬로|키로/gi, 'kg');
    const sets = /(\d{1,2})\s*세트/.exec(text);
    const weight = /(\d+(?:\.\d+)?)\s*(?:kg|㎏)/i.exec(text);
    const reps = /(\d{1,3})\s*(?:개|회|번)/.exec(text);
    const first = Math.min(...[sets, weight, reps].filter(Boolean).map(match => match.index));
    const name = Number.isFinite(first) ? text.slice(0, first).replace(/^(?:오늘|운동|기록|은|는|을|를)\s*/g, '').trim() : '';
    const count = Number(sets?.[1]), kg = Number(weight?.[1]), repeats = Number(reps?.[1]);
    if (!name || name.length > 80 || !Number.isInteger(count) || count < 1 || count > 20 ||
        !Number.isFinite(kg) || kg < 0 || kg > 1000 || !Number.isInteger(repeats) || repeats < 1 || repeats > 100) return null;
    return {name, sets:count, weight:kg, reps:repeats};
  };
  window.PacefitVoiceWorkout = {parse};
  const overlay = document.getElementById('trainerOverlay');
  if (!overlay) return;
  let recognition = null;
  const css = document.createElement('style');
  css.textContent = '.voice-workout{margin:12px 0;padding:14px;border:1px solid #b7d2c8;border-radius:14px;background:#edf5f1}.voice-workout h5{margin:0 0 8px;color:#12463f;font-size:14px}.voice-workout p{margin:6px 0 10px;color:#486960;font-size:12px}.voice-workout textarea{display:block;width:100%;min-height:60px;padding:10px;border:1px solid #a9c7bc;border-radius:10px;background:#fff;color:#123b36;font:inherit}.voice-workout-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.voice-workout-actions button{min-height:42px;padding:9px 12px;border:1px solid #7da99a;border-radius:10px;background:#e2efe8;color:#123e37;font:inherit;font-weight:750;cursor:pointer}.voice-workout-actions button:disabled{opacity:.5;cursor:not-allowed}.voice-workout-actions button[aria-pressed=true]{background:#17544a;color:white}.voice-workout [role=status]{display:block;min-height:18px;margin-top:9px;color:#275d51;font-size:12px}';
  document.head.appendChild(css);
  const mount = form => {
    if (form.dataset.voiceWorkoutMounted) return;
    form.dataset.voiceWorkoutMounted = 'true';
    const list = form.querySelector('.class-exercises');
    if (!list) return;
    const box = document.createElement('section');
    box.className = 'voice-workout';
    box.innerHTML = '<h5>운동 내용 말하기</h5><p>예: “바벨 스쿼트 4세트 50kg 10개”</p><textarea aria-label="인식한 운동 내용" placeholder="말한 내용을 확인하거나 직접 고쳐주세요"></textarea><div class="voice-workout-actions"><button type="button" data-voice-start>🎙 말하기</button><button type="button" data-voice-apply disabled>운동 칸에 넣기</button></div><span role="status">인식 결과를 확인한 뒤 운동 칸에 넣을 수 있어요.</span><small>브라우저 음성 인식 서비스로 음성이 전송될 수 있습니다. 음성 파일은 페이스핏에 저장하지 않아요.</small>';
    list.before(box);
    const transcript = box.querySelector('textarea');
    const start = box.querySelector('[data-voice-start]');
    const apply = box.querySelector('[data-voice-apply]');
    const status = box.querySelector('[role=status]');
    start.disabled = !Recognition;
    if (!Recognition) status.textContent = '이 브라우저는 음성 인식을 지원하지 않아요. 입력칸에서 휴대폰 키보드의 마이크를 사용하거나 직접 입력해주세요.';
    transcript.addEventListener('input', () => {
      const parsed = parse(transcript.value);
      apply.disabled = !parsed;
      status.textContent = parsed
        ? `${parsed.name} · ${parsed.sets}세트 · ${parsed.weight}kg · ${parsed.reps}회로 입력할게요. 내용을 확인해주세요.`
        : '운동명, 세트 수, 무게, 횟수를 모두 적어주세요. 예: 바벨 스쿼트 4세트 50kg 10개';
    });
    start.addEventListener('click', () => {
      if (!Recognition) return;
      if (recognition) { recognition.stop(); return; }
      const current = new Recognition();
      recognition = current;
      current.lang = 'ko-KR';
      current.interimResults = false;
      current.continuous = false;
      start.setAttribute('aria-pressed','true');
      start.textContent = '■ 듣기 중지';
      status.textContent = '운동명, 세트, 무게, 횟수를 말해주세요.';
      current.onresult = event => {
        if (!box.isConnected) return;
        const text = Array.from(event.results).filter(result => result.isFinal).map(result => result[0]?.transcript?.trim()).filter(Boolean).join(' ');
        if (text) { transcript.value = text; transcript.dispatchEvent(new Event('input',{bubbles:true})); }
      };
      current.onerror = event => {
        status.textContent = event.error === 'not-allowed' ? '마이크 권한을 확인해주세요.' :
          event.error === 'network' ? '브라우저 음성 인식 서비스에 연결하지 못했어요. 입력칸에서 휴대폰 키보드의 마이크를 사용하거나 직접 입력해주세요.' :
          '음성을 인식하지 못했어요. 다시 시도하거나 문장을 직접 입력해주세요.';
        if (event.error === 'network') transcript.focus();
      };
      current.onend = () => { if (recognition === current) recognition = null;start.setAttribute('aria-pressed','false');start.textContent='🎙 말하기'; };
      try { current.start(); } catch { current.onend();status.textContent='음성 인식을 시작하지 못했어요. 문장을 직접 입력할 수 있습니다.'; }
    });
    apply.addEventListener('click', () => {
      const parsed = parse(transcript.value);
      if (!parsed) return;
      let entry = [...list.querySelectorAll('[data-exercise-entry]')].find(item =>
        !item.querySelector('[name=exercise_name]')?.value.trim() &&
        ![...item.querySelectorAll('[name=set_weight],[name=set_reps]')].some(input => input.value));
      if (!entry) { form.querySelector('[data-add-exercise]')?.click(); entry = [...list.querySelectorAll('[data-exercise-entry]')].at(-1); }
      if (!entry) { status.textContent='운동 칸을 만들지 못했어요. 다시 시도해주세요.';return; }
      entry.querySelector('[name=exercise_name]').value = parsed.name;
      for (let i=entry.querySelectorAll('.class-set-row').length;i<parsed.sets;i++) entry.querySelector('[data-add-set]')?.click();
      if (entry.querySelectorAll('.class-set-row').length < parsed.sets) { status.textContent='세트 칸을 모두 만들지 못했어요. 다시 시도해주세요.';return; }
      [...entry.querySelectorAll('.class-set-row')].slice(0,parsed.sets).forEach(row => {
        row.querySelector('[name=set_weight]').value=String(parsed.weight);
        row.querySelector('[name=set_reps]').value=String(parsed.reps);
      });
      status.textContent = `${parsed.name} ${parsed.sets}세트를 운동 칸에 넣었어요. 확인 후 수업일지를 저장해주세요.`;
      entry.scrollIntoView({block:'nearest'});
    });
  };
  new MutationObserver(() => {
    overlay.querySelectorAll('.class-journal-form').forEach(mount);
    if (recognition && !overlay.querySelector('.voice-workout')) { recognition.abort(); recognition=null; }
  }).observe(overlay,{childList:true,subtree:true});
  overlay.querySelectorAll('.class-journal-form').forEach(mount);
})();

