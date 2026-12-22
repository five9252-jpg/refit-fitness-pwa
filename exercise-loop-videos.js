(() => {
  'use strict';
  const clips = {
    '스탠딩 케이블 로우': 'standing-cable-row',
    '패러럴그립 풀업': 'neutral-grip-pull-up',
    '스미스머신 랙풀': 'smith-rack-pull',
    '랙풀': 'barbell-rack-pull',
    '언더그립 하이 로우 머신': 'underhand-high-row-machine',
    '로우 로우 머신': 'low-row-machine',
    '원암 레터럴 와이드 풀다운': 'single-arm-lateral-wide-pulldown',
    '라잉 바벨 로우': 'lying-barbell-row',
    '플로어 시티드 케이블 로우': 'floor-seated-cable-row',
    '정지 바벨 로우': 'paused-barbell-row',
    '맥그립 랫풀다운': 'mag-grip-lat-pulldown',
    '중량 하이퍼 익스텐션': 'weighted-back-extension',
    '바벨 풀오버': 'barbell-pullover',
    '바벨 인클라인 로우': 'incline-barbell-row',
    '중량 친업': 'weighted-chin-up',
    '중량 풀업': 'weighted-pull-up',
    '캣 카우 스트레치': 'cat-cow-stretch',
    '플랭크 트위스트': 'plank-hip-twist',
    '토르소 로테이션 머신': 'torso-rotation-machine',
    '중량 디클라인 싯업': 'weighted-decline-sit-up',
    '디클라인 싯업': 'decline-sit-up',
    '디클라인 리버스 크런치': 'decline-reverse-crunch',
    '중량 디클라인 크런치': 'weighted-decline-crunch',
    '디클라인 크런치': 'decline-crunch',
    'RKC 플랭크': 'rkc-plank',
    '사이드 플랭크': 'side-forearm-plank',
    '필라테스 잭나이프': 'pilates-jackknife',
    '토즈투 바': 'toes-to-bar',
    '플랭크': 'forearm-plank',
    '할로우 포지션': 'hollow-body-hold',
    '할로우 락': 'hollow-body-rock',
    '바벨 스파이더 컬': 'barbell-spider-curl',
    '덤벨 인클라인 킥백': 'incline-dumbbell-kickback',
    '덤벨 프리처 해머 컬': 'dumbbell-preacher-hammer-curl',
    '시티드 덤벨 컬': 'seated-dumbbell-curl',
    '시티드 덤벨 해머 컬': 'seated-dumbbell-hammer-curl',
    '케이블 이지바 푸시 다운': 'ezbar-cable-pushdown',
    '이지바 스파이더 컬': 'ezbar-spider-curl',
    '케이블 크로스 트라이셉 익스텐션': 'cross-body-cable-triceps-extension',
    '케이블 스트레치 컬': 'behind-body-cable-stretch-curl',
    '덤벨 리스트 수피네이션': 'dumbbell-forearm-supination',
    '리버스 이지바 리스트 컬': 'reverse-ezbar-wrist-curl',
    '원암 덤벨 해머 컬': 'single-arm-dumbbell-hammer-curl',
    '이지바 라잉 트라이셉 익스텐션': 'ezbar-lying-triceps-extension',
    '덤벨 라잉 트라이셉 익스텐션': 'dumbbell-lying-triceps-extension',
    '원암 덤벨 리스트 컬': 'single-arm-dumbbell-wrist-curl',
    '이지바 비하인드 백 리스트 컬': 'ezbar-behind-back-wrist-curl',
    '클로즈그립 스미스머신 벤치프레스': 'close-grip-smith-bench-press',
    '이지바 트라이셉 익스텐션': 'standing-ezbar-triceps-extension',
    '리버스 이지바 컬': 'reverse-ezbar-curl',
    '악력기': 'hand-gripper',
    '리스트 롤러': 'wrist-roller',
    '리버스 덤벨 리스트 컬': 'reverse-dumbbell-wrist-curl',
    '케이블 라잉 트라이셉 익스텐션': 'cable-lying-triceps-extension',
    '암 컬 머신': 'arm-curl-machine',
    '이지바 프리쳐 컬': 'ezbar-preacher-curl',
    '바벨 라잉 트라이셉 익스텐션': 'barbell-lying-triceps-extension',
    '이지바 리스트 컬': 'ezbar-wrist-curl',
    '인클라인 케이블 플라이': 'incline-cable-fly',
    '인클라인 덤벨 트위스트 프레스': 'incline-dumbbell-twist-press',
    '디클라인 체스트 프레스 머신': 'decline-chest-press-machine',
    '디클라인 덤벨 플라이': 'decline-dumbbell-fly',
    '클랩 푸시업': 'clap-push-up',
    '디클라인 벤치프레스': 'decline-barbell-bench-press',
    '스포토 벤치프레스': 'spoto-barbell-bench-press',
    '해머 벤치프레스': 'hammer-bench-press-machine',
    '아처 푸시업': 'archer-push-up',
    '힌두 푸시업': 'hindu-push-up',
    '중량 푸시업': 'weighted-push-up',
    '중량 딥스': 'weighted-parallel-bar-dip',
    '원암 케이블 레터럴 레이즈': 'single-arm-cable-lateral-raise',
    '케이블 슈러그': 'cable-shrug',
    '슈러그 머신': 'shrug-machine',
    '덤벨 Y 레이즈': 'dumbbell-y-raise',
    '시티드 바벨 숄더 프레스': 'seated-barbell-shoulder-press',
    '푸시 프레스': 'barbell-push-press',
    '이지바 업라이트 로우': 'ezbar-upright-row',
    '바벨 업라이트 로우': 'barbell-upright-row',
    '스미스머신 핵 스쿼트': 'smith-hack-squat',
    '바벨 오버헤드 스쿼트': 'barbell-overhead-squat',
    '트랩바 스쿼트': 'trap-bar-squat',
    '덩키 카프 레이즈': 'donkey-calf-raise',
    '스미스머신 힙 쓰러스트': 'smith-hip-thrust',
    '세이프티바 스쿼트': 'safety-bar-squat',
    '벨트 스쿼트 머신': 'belt-squat-machine',
    '글루트 햄 레이즈': 'glute-ham-raise',
    '스탠딩 햄스트링 컬 머신': 'standing-hamstring-curl-machine',
    '케틀벨 런지 트위스트': 'kettlebell-lunge-twist',
    '런지 트위스트': 'bodyweight-lunge-twist',
    '데피싯 데드리프트': 'deficit-barbell-deadlift',
    '스모 에어 스쿼트': 'bodyweight-sumo-squat',
    '케틀벨 스모 스쿼트': 'kettlebell-sumo-squat',
    '바벨 스모 스쿼트': 'barbell-sumo-squat',
    '수평 원레그 프레스': 'horizontal-single-leg-press',
    '덤벨 스티프 레그 데드리프트': 'dumbbell-stiff-leg-deadlift',
    '바벨 원레그 데드리프트': 'barbell-single-leg-deadlift',
    '덤벨 레그 컬': 'dumbbell-lying-leg-curl',
    '바벨 런지': 'barbell-forward-lunge',
    '정지 스모 데드리프트': 'paused-sumo-deadlift',
    '정지 데드리프트': 'paused-deadlift',
    '플레이트 숄더 프레스': 'plate-shoulder-press',
    '이지바 프론트 레이즈': 'ezbar-front-raise',
    '케틀벨 원레그 데드리프트': 'kettlebell-single-leg-deadlift',
    '바벨 백워드 런지': 'barbell-reverse-lunge',
    '피스톨 스쿼트': 'bodyweight-pistol-squat',
    '바벨 핵 스쿼트': 'barbell-hack-squat',
    '바벨 레터럴 런지': 'barbell-lateral-lunge',
    '스티프 레그 데드리프트': 'stiff-leg-barbell-deadlift',
    '바벨 스탠딩 카프 레이즈': 'barbell-standing-calf-raise',
    '정지 백 스쿼트': 'paused-back-squat',
    '팔로프 프레스': 'foundation-pallof-press',
    '밴드 사이드 워크': 'foundation-band-side-walk',
    '어깨 월 슬라이드': 'foundation-shoulder-wall-slide',
    '의자 앉았다 일어나기': 'foundation-chair-sit-to-stand',
    '막대 힙 힌지': 'foundation-dowel-hip-hinge',
    '앞꿈치 들기': 'foundation-toe-raise',
    '발목 무릎-벽 가동성': 'foundation-knee-to-wall',
    '한발 균형 서기': 'foundation-one-leg-stand',
    '풀업': 'pull-up',
    '친업': 'chin-up',
    '펜들레이 로우': 'pendlay-row',
    '인버티드 로우': 'inverted-row',
    '시티드 로우 머신': 'seated-row-machine',
    '시티드 케이블 로우': 'seated-cable-row',
    '랫풀다운': 'lat-pulldown',
    '하이퍼 익스텐션': 'roman-chair-back-extension',
    '티바 로우 머신': 't-bar-row-machine',
    '패러럴그립 랫풀다운': 'parallel-grip-lat-pulldown',
    '언더그립 랫풀다운': 'underhand-lat-pulldown',
    '스미스머신 로우': 'smith-bent-over-row',
    '케이블 암 풀다운': 'straight-arm-cable-pulldown',
    '어시스트 풀업 머신': 'assisted-pull-up',
    '언더그립 바벨 로우': 'underhand-barbell-row',
    '원암 케이블 풀다운': 'single-arm-cable-pulldown',
    '하이 로우 머신': 'high-row-machine',
    '원암 시티드 케이블 로우': 'single-arm-seated-cable-row',
    '체스트 서포티드 티바 로우': 'chest-supported-t-bar-row',
    '풀오버 머신': 'pullover-machine',
    '피스톨 박스 스쿼트': 'pistol-box-squat',
    '케틀벨 스모 데드리프트': 'kb-sumo-deadlift',
    '원레그 컬': 'single-leg-lying-curl',
    '원레그 프레스': 'single-leg-sled-press',
    '시티드 원레그 컬': 'single-leg-seated-curl',
    '케이블 킥백': 'cable-glute-kickback',
    '케이블 풀 스루': 'cable-pull-through',
    '스미스머신 카프 레이즈': 'smith-calf-raise',
    '덤벨 스탠딩 카프 레이즈': 'db-standing-calf-raise',
    '케틀벨 백워드 런지': 'kb-reverse-lunge',
    '스미스머신 불가리안 스플릿 스쿼트': 'smith-bulgarian-split-squat',
    '덤벨 프론트 스쿼트': 'db-front-squat',
    '덤벨 워킹 런지': 'db-walking-lunge',
    '케이블 프론트 레이즈': 'cable-front-raise',
    '숄더 탭': 'plank-shoulder-tap',
    'Y 레이즈': 'prone-y-raise',
    '케이블 인터널 로테이션': 'cable-internal-rotation',
    '케이블 익스터널 로테이션': 'cable-external-rotation',
    '랜드마인 프레스': 'landmine-press',
    '원암 랜드마인 프레스': 'single-arm-landmine-press',
    '딥스': 'parallel-bar-dip',
    '로우 풀리 케이블 플라이': 'low-cable-fly',
    '어시스트 딥스 머신': 'assisted-dip',
    '리버스 바벨 리스트 컬': 'reverse-barbell-wrist-curl',
    '트라이셉 익스텐션 머신': 'triceps-extension-machine',
    '덤벨 스파이더 컬': 'db-spider-curl',
    '45도 사이드 벤드': 'roman-chair-side-bend',
    '케이블 사이드 벤드': 'cable-side-bend',
    '사이드 크런치': 'side-crunch',
    '케이블 트위스트': 'standing-cable-twist',
    '레그 프레스': 'leg-press',
    '레그 컬': 'lying-leg-curl',
    '레그 익스텐션': 'leg-extension-machine',
    '힙 어덕션 머신': 'hip-adduction-machine',
    '힙 어브덕션 머신': 'hip-abduction-machine',
    '힙 쓰러스트': 'bodyweight-hip-thrust',
    '바벨 힙 쓰러스트': 'barbell-hip-thrust',
    '브이 스쿼트': 'v-squat-machine',
    '리버스 브이 스쿼트': 'reverse-v-squat-machine',
    '글루트 킥백 머신': 'glute-kickback-machine',
    '스미스머신 데드리프트': 'smith-deadlift',
    '스미스머신 스쿼트': 'smith-squat',
    '핵 스쿼트 머신': 'hack-squat-machine',
    '시티드 레그 컬': 'seated-leg-curl',
    '힙 쓰러스트 머신': 'hip-thrust-machine',
    '원레그 익스텐션': 'single-leg-extension',
    '수평 레그 프레스': 'horizontal-leg-press',
    '스미스머신 오버헤드 프레스': 'smith-overhead-press',
    '스미스머신 슈러그': 'smith-shrug',
    '숄더 프레스 머신': 'shoulder-press-machine',
    '페이스 풀': 'rope-face-pull',
    '케이블 리버스 플라이': 'cable-reverse-fly',
    '리어 델토이드 플라이 머신': 'rear-delt-fly-machine',
    '레터럴 레이즈 머신': 'lateral-raise-machine',
    '케이블 레터럴 레이즈': 'cable-lateral-raise',
    '스미스머신 벤치프레스': 'smith-bench-press',
    '스미스머신 인클라인 벤치프레스': 'smith-incline-bench-press',
    '스탠딩 케이블 플라이': 'standing-cable-fly',
    '인클라인 벤치프레스': 'barbell-incline-bench-press',
    '체스트 프레스 머신': 'chest-press-machine',
    '펙덱 플라이 머신': 'pec-deck-fly-machine',
    '인클라인 벤치프레스 머신': 'incline-chest-press-machine',
    '시티드 딥스 머신': 'seated-dip-machine',
    '클로즈 그립 벤치프레스': 'close-grip-bench-press',
    '시티드 덤벨 트라이셉 익스텐션': 'seated-db-overhead-triceps',
    '케이블 오버헤드 트라이셉 익스텐션': 'rope-overhead-triceps',
    '바벨 리스트 컬': 'barbell-wrist-curl',
    '스컬 크러셔': 'ez-bar-skull-crusher',
    '케이블 푸시 다운': 'straight-bar-pushdown',
    '바벨 프리쳐 컬': 'barbell-preacher-curl',
    '프리쳐 컬 머신': 'preacher-curl-machine',
    '케이블 해머컬': 'rope-hammer-curl',
    '케이블 로프 푸시 다운': 'rope-triceps-pushdown',
    '브이 업': 'v-up',
    '행잉 레그 레이즈': 'hanging-leg-raise',
    '복근 롤아웃': 'ab-wheel-rollout',
    '행잉 니 레이즈': 'hanging-knee-raise',
    '복근 크런치 머신': 'ab-crunch-machine',
    '케이블 크런치': 'kneeling-cable-crunch',
    '캡틴스 체어 니 레이즈': 'captains-chair-knee-raise',
    '체스트 프레스': 'chest-press-machine',

    '저처 스쿼트': 'zercher-squat',
    '점프 스쿼트': 'jump-squat',
    '런지': 'bodyweight-forward-lunge',
    '중량 스텝업': 'weighted-step-up',
    '스미스머신 스플릿 스쿼트': 'smith-split-squat',
    '케이블 힙 어브덕션': 'cable-standing-hip-abduction',
    '바벨 프론트 랙 런지': 'barbell-front-rack-lunge',
    '바벨 스플릿 스쿼트': 'barbell-split-squat',
    '맨몸 오버헤드 스쿼트': 'bodyweight-overhead-squat',
    '노르딕 햄스트링 컬': 'nordic-hamstring-curl',
    '프론트 스쿼트': 'front-squat',
    '바벨 불가리안 스플릿 스쿼트': 'barbell-bulgarian-split-squat',
    '스탠딩 카프 레이즈': 'standing-calf-raise',
    '시티드 카프 레이즈': 'seated-calf-raise',
    '트랩바 데드리프트': 'trap-bar-deadlift',
    '바벨 박스 스쿼트': 'barbell-box-squat',
    '덤벨 스모 스쿼트': 'db-sumo-squat',
    '덤벨 스쿼트': 'db-squat',
    '라잉 힙 어브덕션': 'lying-hip-abduction',
    '케틀벨 레터럴 런지': 'kb-lateral-lunge',
    '와이드 에어 스쿼트': 'wide-air-squat',
    '스탠딩 힙 어브덕션': 'standing-hip-abduction',
    '아놀드 덤벨 프레스': 'arnold-db-press',
    '덤벨 업라이트 로우': 'db-upright-row',
    '시티드 덤벨 리어 레터럴 레이즈': 'seated-db-rear-fly',
    '클로즈그립 푸시업': 'close-grip-push-up',
    '파이크 푸시업': 'pike-push-up',
    '벤치 딥스': 'bench-dips',
    '인클라인 덤벨 해머 컬': 'incline-db-hammer-curl',
    '덤벨 인클라인 로우': 'chest-supported-db-row',
    '사이드 라잉 클램': 'side-lying-clam',
    '맨몸 원레그 데드리프트': 'bodyweight-single-leg-rdl',
    '덤벨 원레그 데드리프트': 'db-single-leg-rdl',
    '케틀벨 데드리프트': 'kb-deadlift',
    '덤벨 스모 데드리프트': 'db-sumo-deadlift',
    '덤벨 레터럴 런지': 'db-lateral-lunge',
    '맨몸 레터럴 런지': 'bodyweight-lateral-lunge',
    '덩키 킥': 'donkey-kick',
    '맨몸 백워드 런지': 'bodyweight-reverse-lunge',
    '파이어 하이드런트': 'fire-hydrant',
    '벤트오버 덤벨 레터럴 레이즈': 'bent-over-db-rear-fly',
    '바벨 슈러그': 'barbell-shrug',
    '시티드 덤벨 숄더 프레스': 'seated-db-shoulder-press',
    '덤벨 벤치프레스': 'db-bench-press',
    '인클라인 덤벨 벤치프레스': 'incline-db-bench-press',
    '덤벨 풀오버': 'db-pullover',
    '바벨 플로어 프레스': 'barbell-floor-press',
    '디클라인 푸시업': 'decline-push-up',
    '인클라인 푸시업': 'incline-push-up',
    '덤벨 스퀴즈 프레스': 'db-squeeze-press',
    '바벨 컬': 'barbell-curl',
    '이지바 컬': 'ez-bar-curl',
    '덤벨 트라이셉 익스텐션': 'standing-db-triceps-extension',
    '덤벨 리스트 컬': 'db-wrist-curl',
    '덤벨 프리쳐 컬': 'db-preacher-curl',
    '인클라인 덤벨 컬': 'incline-db-curl',
    '리버스 바벨 컬': 'reverse-barbell-curl',
    '컨센트레이션 컬': 'concentration-curl',
    '원암 덤벨 컬': 'single-arm-db-curl',
    '리버스 덤벨 컬': 'reverse-db-curl',
    '싯업': 'sit-up',
    '힐 터치': 'heel-touch',
    '레그 레이즈': 'lying-leg-raise',
    '러시안 트위스트': 'russian-twist',
    '덤벨 사이드 벤드': 'db-side-bend',
    '복근 에어 바이크': 'bicycle-crunch',
    '시티드 니업': 'seated-knee-tuck',
    '데드버그': 'dead-bug',
    '버드독': 'bird-dog',
    '원암 덤벨 로우': 'single-arm-db-row',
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
  window.PacefitExerciseLoopClips=Object.freeze({...clips});
  if(document.getElementById('guideList')) return; // Public guide loads only the existing clip map.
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
    video.src = `./assets/exercises/videos/pacefit-${id}-loop.mp4?v=20261222-extra100`;
    video.poster = `./assets/exercises/videos/pacefit-${id}-poster.jpg?v=20261222-extra100`;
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
      if (tile && !tile.querySelector('[data-coaching-media-unavailable]') && clips[name] && !tile.querySelector('video') && tile.dataset.loopVideoFailed !== clips[name]) tile.replaceChildren(makeVideo(name));
    });
    const dialog = document.getElementById('exerciseBackdrop');
    if (!dialog?.classList.contains('open')) return;
    const name = document.getElementById('exerciseDialogTitle')?.textContent?.trim();
    if (!clips[name]) return;
    const target = dialog.querySelector('.library-detail-visual, #exerciseDialogBody figure');
    if (target && !target.querySelector('[data-coaching-media-unavailable]') && !target.querySelector('video') && target.dataset.loopVideoFailed !== clips[name]) {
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
