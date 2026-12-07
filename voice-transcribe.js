(() => {
  'use strict';
  let configured = false;
  const ready = fetch(`${window.REFIT_CONFIG?.supabaseUrl || ''}/functions/v1/voice-transcribe`)
    .then(response => response.ok ? response.json() : null)
    .then(data => { configured = data?.ready === true; return configured; })
    .catch(() => false);
  const canRecord = () => Boolean(configured && navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  const chooseType = () => ['audio/mp4', 'audio/webm', 'audio/ogg'].find(type => MediaRecorder.isTypeSupported?.(type)) || '';
  const message = error => {
    const code = error?.context?.status;
    if (code === 429) return '오늘 음성 입력 횟수 제한에 도달했어요. 키보드로 입력해주세요.';
    if (code === 401 || code === 403) return '로그인 상태를 확인한 뒤 다시 시도해주세요.';
    if (code === 503) return '서버 음성 인식이 아직 준비되지 않았어요. 키보드로 입력해주세요.';
    if (error?.name === 'NotAllowedError') return '마이크 사용이 허용되지 않았어요. 브라우저 설정을 확인해주세요.';
    return '음성을 글로 바꾸지 못했어요. 다시 시도하거나 키보드로 입력해주세요.';
  };
  async function start({onListening, onProcessing, onText, onError, onEnd}) {
    const session = window.RefitAccountSession;
    if (!canRecord() || !session?.client || !session.user) throw new Error('로그인 후 서버 음성 인식을 사용할 수 있어요.');
    const stream = await navigator.mediaDevices.getUserMedia({audio: true});
    let recorder;
    try { recorder = new MediaRecorder(stream, chooseType() ? {mimeType: chooseType(), audioBitsPerSecond: 64000} : {audioBitsPerSecond: 64000}); }
    catch (error) { stream.getTracks().forEach(track => track.stop()); throw error; }
    const chunks = [];
    let cancelled = false, finished = false;
    let timer;
    const finish = () => { if (finished) return; finished = true; clearTimeout(timer); stream.getTracks().forEach(track => track.stop()); onEnd?.(); };
    recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
    recorder.onerror = () => { cancelled = true; onError?.('녹음에 실패했어요. 다시 시도해주세요.'); finish(); };
    recorder.onstop = async () => {
      stream.getTracks().forEach(track => track.stop());
      if (cancelled) { finish(); return; }
      onProcessing?.();
      const type = (recorder.mimeType || chunks[0]?.type || '').split(';')[0];
      const ext = type === 'audio/mp4' ? 'm4a' : type === 'audio/ogg' ? 'ogg' : 'webm';
      const blob = new Blob(chunks, {type});
      if (blob.size < 1000 || blob.size > 4_000_000) { onError?.('녹음이 너무 짧거나 커요. 30초 안으로 다시 말해주세요.'); finish(); return; }
      const body = new FormData();
      body.set('file', blob, `pacefit-voice.${ext}`);
      try {
        const {data, error} = await session.client.functions.invoke('voice-transcribe', {body});
        if (error) throw error;
        if (window.RefitAccountSession?.user?.id !== session.user.id) throw new Error('Account changed');
        if (!data?.text) throw new Error('Empty transcript');
        onText?.(String(data.text));
      } catch (error) { onError?.(message(error)); }
      finally { finish(); }
    };
    try { recorder.start(); }
    catch (error) { stream.getTracks().forEach(track => track.stop()); throw error; }
    timer = setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 30000);
    onListening?.();
    return {
      stop: () => { if (recorder.state === 'recording') recorder.stop(); },
      abort: () => { cancelled = true; if (recorder.state === 'recording') recorder.stop(); else finish(); },
    };
  }
  window.PacefitVoiceTranscribe = {canRecord, ready: () => ready, start};
})();
