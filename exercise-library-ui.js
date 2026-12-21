(() => {
  'use strict';
  const items = Array.isArray(window.PACEFIT_LIBRARY)
    ? window.PACEFIT_LIBRARY.map((item, index) => ({ id: String(index), ...item })) : [];
  const search = document.getElementById('librarySearch');
  const filters = document.getElementById('libraryFilters');
  const grid = document.getElementById('libraryGrid');
  const count = document.getElementById('libraryCount');
  const more = document.getElementById('libraryMore');
  if (!search || !filters || !grid) return;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const muscleText = (item) => window.PacefitMuscles?.[item.name] || null;
  const muscleMarkup = (item) => {
    const muscles = muscleText(item);
    return muscles ? `<span class="library-muscles"><b>${item.guideType==='mobility'?'가동범위':'주동근'}</b> ${esc(muscles.main)} <i>·</i> <b>${item.guideType==='mobility'?'스트레칭 부위':'협력근'}</b> ${esc(muscles.assist)}</span>` : '';
  };
  const categories = ['전체', ...new Set(items.map(item => item.category).filter(Boolean))];
  let category = '전체';
  let limit = 36;
  let favoritesOnly = false;
  const favoriteKey = () => `pacefit-exercise-favorites:${window.RefitAccountSession?.user?.id || 'guest'}`;
  const favorites = () => { try { return new Set(JSON.parse(localStorage.getItem(favoriteKey()) || '[]')); } catch { return new Set(); } };
  const toggleFavorite = name => { const saved=favorites(); if(saved.has(name))saved.delete(name);else saved.add(name);localStorage.setItem(favoriteKey(),JSON.stringify([...saved]));render(); };
  window.PacefitExerciseFavorites={list:()=>[...favorites()],toggle:toggleFavorite};

  const categoryIcon = (name) => {
    const marks = {
      '하체': '<path d="M21 37l-4 17m14-17 4 17" stroke="#ee6f62" stroke-width="5"/>',
      '가슴': '<path d="M17 19q7 6 14 0" stroke="#ee6f62" stroke-width="5"/>',
      '등': '<path d="M15 20l-3 16m22-16 3 16" stroke="#ee6f62" stroke-width="5"/>',
      '어깨': '<circle cx="14" cy="19" r="4" stroke="#ee6f62" stroke-width="3"/><circle cx="34" cy="19" r="4" stroke="#ee6f62" stroke-width="3"/>',
      '팔': '<path d="M11 24l-5 13m31-13 5 13" stroke="#ee6f62" stroke-width="5"/>',
      '복근': '<path d="M21 26h7m-7 7h7" stroke="#ee6f62" stroke-width="4"/>',
    };
    return `<svg viewBox="0 0 48 64" role="img" aria-label="${esc(name)} 부위 표시"><circle cx="24" cy="8" r="5"/><path d="M18 16l-6 4-4 17m22-21 6 4 4 17M18 16l-2 20 8 4 8-4-2-20M16 36l-2 20m18-20 2 20"/>${marks[name] || '<path d="M17 31h14" stroke="#ee6f62" stroke-width="4"/>'}</svg>`;
  };
  const imagePath = (item) => {
    if (typeof exerciseAtlasCell === 'undefined') return null;
    const file = exerciseAtlasCell[item.name]?.file;
    if (!file) return null;
    return file.startsWith('data:image/') ? file : `./assets/exercises/${file}`;
  };
  const isAreaArt = (item) => typeof exerciseAtlasCell !== 'undefined' && Boolean(exerciseAtlasCell[item.name]?.areaArt);
  const visual = (item, detail = false) => {
    const image = imagePath(item);
    if (image) return `<img src="${esc(image)}" alt="${esc(item.name)} ${isAreaArt(item) ? '부위 안내 그림' : '운동 자세 그림'}" loading="lazy" decoding="async" />`;
    const areaImage = window.PacefitAreaImages?.[item.category] || window.PacefitAreaImages?.['기타'];
    if (areaImage) return `<img src="${esc(areaImage)}" alt="${esc(item.category || '운동')} 부위 안내 그림" loading="lazy" decoding="async" />`;
    return categoryIcon(item.category || '운동');
  };
  const matching = () => {
    const query = search.value.trim().toLocaleLowerCase('ko-KR');
    return items.filter(item => {
      const muscles = muscleText(item);
      const searchable = `${item.name} ${item.equipment || ''} ${muscles?.main || ''} ${muscles?.assist || ''}`.toLocaleLowerCase('ko-KR');
      return (category === '전체' || item.category === category) && (!favoritesOnly || favorites().has(item.name)) && (!query || (window.PacefitExerciseSearch?window.PacefitExerciseSearch.matches(searchable,query):searchable.includes(query)));
    }).sort((a,b)=>query&&window.PacefitExerciseSearch?window.PacefitExerciseSearch.score(b.name,query)-window.PacefitExerciseSearch.score(a.name,query):0);
  };
  const render = () => {
    const list = matching();
    count.textContent = `검색 결과 ${list.length}개 · 전체 ${items.length}개`;
    const saved=favorites();
    grid.innerHTML = list.slice(0, limit).map((item) => `<div class="library-card-wrap"><button class="library-card" type="button" data-library-id="${esc(item.id)}"><span class="library-visual">${visual(item)}</span><span class="library-card-copy"><strong>${esc(item.name)}</strong><small>${esc(item.category)}${item.equipment ? ' · ' + esc(item.equipment) : ''}${imagePath(item) ? (isAreaArt(item) ? ' · 부위 안내 그림' : ' · 운동 그림') : ' · 부위 그림'}</small>${muscleMarkup(item)}</span></button><button class="library-favorite" type="button" data-favorite-name="${esc(item.name)}" aria-label="${esc(item.name)} 즐겨찾기 ${saved.has(item.name)?'해제':'추가'}" aria-pressed="${saved.has(item.name)}">${saved.has(item.name)?'★':'☆'}</button></div>`).join('') || '<p class="empty">검색 결과가 없어요. 다른 이름이나 부위를 선택해보세요.</p>';
    more.hidden = list.length <= limit;
  };
  const showDetail = (item) => {
    const backdrop = document.getElementById('exerciseBackdrop');
    const title = document.getElementById('exerciseDialogTitle');
    const body = document.getElementById('exerciseDialogBody');
    if (!backdrop || !title || !body) return;
    title.textContent = item.name;
    const source = /^https:\/\/(?:burnfit\.io|elitefts\.com|www\.youtube\.com|www\.locala\.org\.uk|www\.nhs\.uk|www\.nhsinform\.scot|www\.opalreturntowork\.nhs\.uk)\//.test(item.sourceUrl || '') ? item.sourceUrl : 'https://burnfit.io/라이브러리/';
    const review = item.catalogOrigin === 'pacefit-foundation' ? '동작 자료를 참고한 페이스핏 안내 · 개인별 처방은 아니에요' : item.reviewStatus === 'individual-draft' ? '개별 설명 초안 · 전문가 검증 전' : '운동군별 공통 안내 초안 · 종목별 자세 검증 전';
    const canAdd = ['가슴', '등', '어깨', '팔', '하체', '복근'].includes(item.category);
    const isRepresentative = isAreaArt(item);
    body.innerHTML = `<div class="library-detail-visual">${visual(item, true)}</div>${muscleMarkup(item)}<p class="library-detail-meta">${review}</p><div class="library-detail-grid"><section><h3>준비 자세</h3><p>${esc(item.setup || '장비와 위치를 확인하고 편안한 시작 자세를 잡으세요.')}</p></section><section><h3>운동 중</h3><p>${esc(item.movement || '동작을 천천히 수행하고 가능한 범위에서 돌아오세요.')}</p></section><section><h3>주의할 점</h3><p>${esc(item.caution || '통증이 있거나 움직임이 불안정하면 중단하고 전문가에게 확인하세요.')}</p></section></div><p class="library-detail-meta">${imagePath(item) ? (isRepresentative ? '부위 안내 그림 · 해당 운동 동작을 재현한 그림은 아닙니다' : '페이스핏 운동 그림') : '부위 안내 그림'} · ${esc(item.category)}${item.equipment ? ' · ' + esc(item.equipment) : ''}</p>${item.recordHint ? '<p class="library-detail-meta">'+esc(item.recordHint)+'</p>' : ''}${canAdd ? '<button class="library-add" id="libraryAddToRoutine" type="button">오늘 루틴에 추가</button>' : ''}<a class="source-link" href="${esc(source)}" target="_blank" rel="noopener noreferrer">${esc(item.sourceLabel || '운동명 참고: 번핏 공개 라이브러리')}</a>`;
    if (canAdd) document.getElementById('libraryAddToRoutine').addEventListener('click', () => {
      if (!window.PacefitAddExercise?.(item.name)) return;
      backdrop.classList.remove('open');
      document.querySelector('[data-view-target="workout"]')?.click();
    });
    backdrop.classList.add('open');
  };
  window.PacefitOpenLibraryDetail = name => {
    const item = items.find(row => row.name === name);
    if (item) showDetail(item);
  };

  filters.innerHTML = `<button type="button" data-favorites-only aria-pressed="false">★ 즐겨찾기</button>`+categories.map(name => `<button type="button" data-category="${esc(name)}" aria-pressed="${name === category}">${esc(name)}</button>`).join('');
  filters.addEventListener('click', event => {
    const favoriteButton=event.target.closest('[data-favorites-only]');
    if(favoriteButton){favoritesOnly=!favoritesOnly;favoriteButton.setAttribute('aria-pressed',String(favoritesOnly));limit=36;render();return;}
    const button = event.target.closest('[data-category]');
    if (!button) return;
    category = button.dataset.category;
    limit = 36;
    filters.querySelectorAll('[data-category]').forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
    render();
  });
  grid.addEventListener('click',event=>{const button=event.target.closest('[data-favorite-name]');if(button){event.stopPropagation();toggleFavorite(button.dataset.favoriteName);}});
  search.addEventListener('input', () => { limit = 36; render(); });
  more.addEventListener('click', () => { limit += 36; render(); });
  grid.addEventListener('click', event => {
    const button = event.target.closest('[data-library-id]');
    if (!button) return;
    const item = items.find(row => row.id === button.dataset.libraryId);
    if (item) showDetail(item);
  });
  const sourceNote=document.querySelector('.library-source');if(sourceNote&&window.PACEFIT_FOUNDATION?.length)sourceNote.innerHTML='기존 운동명 목록: <a href="https://burnfit.io/라이브러리/" target="_blank" rel="noopener noreferrer">번핏 공개 라이브러리</a>. 페이스핏 기초운동 '+window.PACEFIT_FOUNDATION.length+'종목은 각 상세 화면의 동작 자료를 참고했습니다. 안내와 그림은 페이스핏에서 제작했어요.';
  /* foundation detail routing */
  document.addEventListener('click',event=>{const button=event.target.closest('[data-exercise-detail]');if(!button)return;const item=items.find(i=>i.name===button.dataset.exerciseDetail&&i.catalogOrigin==='pacefit-foundation');if(item){event.preventDefault();event.stopImmediatePropagation();showDetail(item);}},true);
  render();
})();
