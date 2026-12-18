(() => {
  'use strict';
  const clips = {
    '덤벨 불가리안 스플릿 스쿼트': 'db-bulgarian-split-squat',
    '맨몸 스플릿 스쿼트': 'bodyweight-split-squat',
    '에어 스쿼트': 'air-squat',
    '덤벨 스플릿 스쿼트': 'db-split-squat',
    '케틀벨 고블릿 스쿼트': 'kb-goblet-squat',
    '루마니안 데드리프트': 'barbell-rdl',
    '스모 데드리프트': 'sumo-deadlift',
    '스텝업': 'bodyweight-step-up',
    '글루트 브릿지': 'glute-bridge',
    '싱글 레그 글루트 브릿지': 'single-leg-glute-bridge',
    '덤벨 숄더 프레스': 'dumbbell-shoulder-press',
    '덤벨 프론트 레이즈': 'dumbbell-front-raise',
    '덤벨 슈러그': 'dumbbell-shrug',
    '덤벨 플라이': 'dumbbell-fly',
    '인클라인 덤벨 플라이': 'incline-dumbbell-fly',
    '푸시업': 'push-up',
    '무릎 푸시업': 'knee-push-up',
    '덤벨 킥백': 'dumbbell-kickback',
    '크런치': 'crunch',
    '리버스 크런치': 'reverse-crunch',
    '바벨 백스쿼트': 'squat',
    '컨벤셔널(바벨) 데드리프트': 'deadlift',
    '벤치프레스': 'bench-press',
    '오버헤드 프레스': 'overhead-press',
    '바벨 로우': 'barbell-row',
    '해머 컬': 'hammer-curl',
    '덤벨 해머 컬': 'hammer-curl',
    '덤벨 레터럴 레이즈': 'lateral-raise',
    '덤벨 컬': 'dumbbell-curl',
    '덤벨 바이셉스 컬': 'dumbbell-curl',
    '덤벨 고블릿 스쿼트': 'goblet-squat',
    '덤벨 런지': 'dumbbell-lunge',
    '덤벨 루마니안 데드리프트': 'dumbbell-rdl',
    '맨몸 카프 레이즈': 'bodyweight-calf-raise',
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const css = document.createElement('style');
  css.textContent = '.exercise-sketch-tile video,.library-visual video{width:100%;height:100%;object-fit:contain;display:block}.library-detail-visual video,#exerciseDialogBody figure video{display:block;width:min(100%,360px);aspect-ratio:1;object-fit:contain;margin:auto;border-radius:12px;background:#003447}';
  document.head.append(css);

  const visible = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting && !reduced.matches) video.play().catch(() => {});
      else video.pause();
    }
  }, { rootMargin: '100px' });
  const makeVideo = (name, className = '') => {
    const id = clips[name];
    if (!id) return null;
    const video = document.createElement('video');
    video.className = className;
    video.src = `./assets/exercises/videos/pacefit-${id}-loop.mp4?v=20261218-extra10`;
    video.poster = `./assets/exercises/videos/pacefit-${id}-poster.jpg?v=20261218-extra10`;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.autoplay = !reduced.matches;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', `${name} 동작 반복 영상`);
    let retries = 0;
    video.addEventListener('error', () => {
      if (!video.isConnected) return;
      if (retries++ < 2) setTimeout(() => {
        if (!video.isConnected) return;
        video.load();
        if (!reduced.matches) video.play().catch(() => {});
      }, 800 * retries);
      else { video.controls = true; video.title = '영상을 눌러 다시 재생하세요'; }
    });
    video.addEventListener('click', () => {
      if (video.error) video.load();
      video.play().catch(() => { video.controls = true; });
    });
    visible.observe(video);
    return video;
  };
  const update = () => {
    document.querySelectorAll('.pf-review-item img.pf-review-image').forEach(img => {
      const name = (img.alt || '').replace(/ 자세 이미지$/, '');
      if (clips[name]) img.replaceWith(makeVideo(name, 'pf-review-image'));
    });
    document.querySelectorAll('#exerciseList .exercise').forEach(row => {
      const tile = row.querySelector('.exercise-sketch-tile');
      if (tile && clips[row.dataset.name] && !tile.querySelector('video') && tile.dataset.loopVideoFailed !== clips[row.dataset.name]) {
        tile.replaceChildren(makeVideo(row.dataset.name, 'exercise-sketch'));
      }
    });
    document.querySelectorAll('#libraryGrid .library-card').forEach(card => {
      const name = card.querySelector('.library-card-copy strong')?.textContent?.trim();
      const tile = card.querySelector('.library-visual');
      if (tile && clips[name] && !tile.querySelector('video') && tile.dataset.loopVideoFailed !== clips[name]) tile.replaceChildren(makeVideo(name));
    });
    const dialog = document.getElementById('exerciseBackdrop');
    if (!dialog?.classList.contains('open')) return;
    const name = document.getElementById('exerciseDialogTitle')?.textContent?.trim();
    if (!clips[name]) return;
    const target = dialog.querySelector('.library-detail-visual, #exerciseDialogBody figure');
    if (target && !target.querySelector('video') && target.dataset.loopVideoFailed !== clips[name]) {
      const old = target.querySelector('img');
      if (old) old.replaceWith(makeVideo(name));
      else target.prepend(makeVideo(name));
    }
  };
  let scheduled = false;
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; update(); });
  };
  for (const id of ['workoutCard', 'exerciseList', 'libraryGrid', 'exerciseDialogBody', 'exerciseBackdrop']) {
    const node = document.getElementById(id);
    if (node) new MutationObserver(schedule).observe(node, { childList: true, subtree: true, attributes: id === 'exerciseBackdrop', attributeFilter: id === 'exerciseBackdrop' ? ['class'] : undefined });
  }
  reduced.addEventListener('change', () => document.querySelectorAll('video[src*="pacefit-"][src*="-loop.mp4"]').forEach(video => reduced.matches ? video.pause() : video.play().catch(() => {})));
  // Entry screens can mount the workout card after this script has initialized.
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  schedule();
})();
