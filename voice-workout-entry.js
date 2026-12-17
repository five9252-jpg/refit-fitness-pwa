(() => {
  'use strict';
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
  window.PacefitVoiceWorkout = {parse, enabled:false};
  // Sentence-to-exercise UI is retired. Keep the pure parser for future review only.
  // No observer, microphone request, transcript field or automatic form mutation.
})();

