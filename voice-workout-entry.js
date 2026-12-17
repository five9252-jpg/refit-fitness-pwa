(() => {
  'use strict';
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const Recorder = window.PacefitVoiceTranscribe;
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
  let recognition = null, recording = null, recordingStarting = false;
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
    box.innerHTML = '<h5>운동 내용 말하기</h5><p>예: “바벨 스쿼트 4세트 50kg 10개” · 문장이 완성되면 운동 칸에 자동 입력돼요.</p><textarea aria-label="인식한 운동 내용" placeholder="운동명·세트·무게·횟수를 말하거나 입력하세요"></textarea><label><input type="checkbox" data-voice-consent> 녹음 음성을 OpenAI에 전송 동의</label><div class="voice-workout-actions"><button type="button" data-voice-start>🎙 말하기</button><button type="button" data-voice-apply disabled>운동 칸에 다시 넣기</button></div><span role="status">운동명·세트·무게·횟수가 완성되면 운동 칸에 자동 입력돼요.</span><small>입력 내용을 확인한 뒤 수업일지를 저장하세요.</small>';
    const fold=document.createElement('details');fold.className='class-voice-fold';const summary=document.createElement('summary');summary.textContent='문장으로 운동 입력';fold.append(summary,box);list.before(fold);
    const transcript = box.querySelector('textarea');
    const start = box.querySelector('[data-voice-start]');
    const apply = box.querySelector('[data-voice-apply]');
    const status = box.querySelector('[role=status]');
    const consentInput = box.querySelector('[data-voice-consent]');
    let autoTimer = null, lastApplied = '', autoEntry = null;
    const fillExercise = (parsed, scroll = false) => {
      let entry = autoEntry?.isConnected ? autoEntry : null;
      if (!entry) entry = [...list.querySelectorAll('[data-exercise-entry]')].find(item =>
        !item.querySelector('[name=exercise_name]')?.value.trim() &&
        ![...item.querySelectorAll('[name=set_weight],[name=set_reps]')].some(input => input.value));
      if (!entry) { form.querySelector('[data-add-exercise]')?.click(); entry = [...list.querySelectorAll('[data-exercise-entry]')].at(-1); }
      if (!entry) { status.textContent = '운동 칸을 만들지 못했어요. 다시 시도해주세요.'; return false; }
      for (let i = entry.querySelectorAll('.class-set-row').length; i < parsed.sets; i++) entry.querySelector('[data-add-set]')?.click();
      if (entry.querySelectorAll('.class-set-row').length < parsed.sets) { status.textContent = '세트 칸을 모두 만들지 못했어요. 다시 시도해주세요.'; return false; }
      entry.querySelector('[name=exercise_name]').value = parsed.name;
      [...entry.querySelectorAll('.class-set-row')].forEach((row, index) => {
        row.querySelector('[name=set_weight]').value = index < parsed.sets ? String(parsed.weight) : '';
        row.querySelector('[name=set_reps]').value = index < parsed.sets ? String(parsed.reps) : '';
      });
      entry.querySelectorAll('[data-set-completed]').forEach(input=>input.checked=false);
      entry.querySelector('[name=exercise_name]').dispatchEvent(new Event('input',{bubbles:true}));
      entry.querySelector('[data-card-toggle]')?.getAttribute('aria-expanded')==='false'&&entry.querySelector('[data-card-toggle]').click();
      autoEntry = entry;
      lastApplied = transcript.value.trim();
      status.textContent = `${parsed.name} ${parsed.sets}세트를 운동 칸에 넣었어요. 확인 후 수업일지를 저장해주세요.`;
      if (scroll) entry.scrollIntoView({block:'nearest'});
      return true;
    };
    const scheduleAutoFill = () => {
      clearTimeout(autoTimer);
      const text = transcript.value.trim();
      const parsed = parse(text);
      apply.disabled = !parsed;
      if (!parsed) { status.textContent = '운동명, 세트 수, 무게, 횟수를 모두 말해주세요. 예: 바벨 스쿼트 4세트 50kg 10개'; return; }
      if (text === lastApplied) return;
      status.textContent = `${parsed.name} · ${parsed.sets}세트 · ${parsed.weight}kg · ${parsed.reps}회 확인 중…`;
      autoTimer = setTimeout(() => {
        if (box.isConnected && transcript.value.trim() === text) fillExercise(parsed);
      }, 1800);
    };
    const refreshAvailability = () => {
      if (!box.isConnected) return;
      const needsServer = Boolean(window.RefitAccountSession?.user);
      const available = Boolean(needsServer && Recorder?.canRecord());
      start.disabled = false;
      start.textContent = available ? '🎙 말하기' : '키보드 마이크로 입력';
      consentInput.closest('label').hidden = !needsServer || !available;
      box.querySelector('small').textContent = available && needsServer
        ? '녹음한 음성은 동의 후 OpenAI에 전송됩니다. 인식된 글을 확인한 뒤 운동 칸에 넣어주세요.'
        : '입력칸을 열고 휴대폰 키보드의 마이크를 눌러 말하세요. 페이스핏 자체 녹음은 사용하지 않습니다.';
      if (!available) status.textContent = '입력칸을 연 뒤 키보드의 마이크를 누르세요. 문장이 완성되면 운동 칸에 자동 입력돼요.';
    };
    refreshAvailability();
    Recorder?.ready().then(refreshAvailability);
    transcript.addEventListener('input', event => { if (!event.isComposing) scheduleAutoFill(); });
    transcript.addEventListener('compositionend', scheduleAutoFill);
    start.addEventListener('click', () => {
      if (!window.RefitAccountSession?.user || !Recorder?.canRecord()) { transcript.focus(); status.textContent = '키보드가 열리면 키보드의 마이크를 눌러주세요.'; return; }
      if (recording) { recording.stop(); return; }
      if (recordingStarting) return;
      if (Recorder?.canRecord() && window.RefitAccountSession?.user) {
        if (!consentInput.checked) { status.textContent = '녹음 음성 전송에 동의한 뒤 마이크를 눌러주세요.'; return; }
        recordingStarting = true;
        start.disabled = true;
        status.textContent = '마이크를 연결하고 있어요…';
        Recorder.start({
          onListening() { start.textContent = '■ 녹음 끝내기'; status.textContent = '운동명, 세트, 무게, 횟수를 말한 뒤 녹음 끝내기를 누르세요.'; },
          onProcessing() { start.disabled = true; status.textContent = '음성을 글로 바꾸고 있어요…'; },
          onText(text) { if (box.isConnected) { transcript.value = text; transcript.dispatchEvent(new Event('input',{bubbles:true})); } },
          onError(message) { if (box.isConnected) status.textContent = message; },
          onEnd() { recording = null; recordingStarting = false; start.disabled = false; start.textContent = '🎙 말하기'; },
        }).then(controller => { if (!box.isConnected) controller.abort(); else { recording = controller; recordingStarting = false; start.disabled = false; } })
          .catch(error => { recordingStarting = false; start.disabled = false; start.textContent = '🎙 말하기'; status.textContent = error?.message || '녹음을 시작하지 못했어요.'; });
        return;
      }
      if (!Recognition) { status.textContent = '로그인 후 마이크를 사용할 수 있어요. 지금은 키보드로 입력해주세요.'; transcript.focus(); return; }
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
      clearTimeout(autoTimer);
      const parsed = parse(transcript.value);
      if (!parsed) return;
      fillExercise(parsed, true);
    });
  };
  new MutationObserver(() => {
    overlay.querySelectorAll('.class-journal-form').forEach(mount);
    if (recognition && !overlay.querySelector('.voice-workout')) { recognition.abort(); recognition=null; }
    if (recording && !overlay.querySelector('.voice-workout')) { recording.abort(); recording=null; }
  }).observe(overlay,{childList:true,subtree:true});
  overlay.querySelectorAll('.class-journal-form').forEach(mount);
  window.addEventListener('refit:session-ended', () => { recording?.abort(); recording=null; recognition?.abort(); recognition=null; });
})();