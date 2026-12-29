(() => {
  'use strict';
  // Shared, DOM-safe coaching view for the library and anonymous exercise guide.
  const coachingNode=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  const coachingText=(tag,text,phrases=[],cls='')=>{
    const node=coachingNode(tag,null,cls),value=String(text??'');
    const candidates=Array.isArray(phrases)?phrases.filter(p=>typeof p==='string'&&p.length>=2&&p.length<=48):[];
    let position=0,count=0;
    while(position<value.length&&count<2){
      let next=null;for(const phrase of candidates){const start=value.indexOf(phrase,position);if(start>=0&&(!next||start<next.start||(start===next.start&&phrase.length>next.phrase.length)))next={start,phrase};}
      if(!next)break;
      if(next.start>position)node.append(coachingNode('span',value.slice(position,next.start)));
      node.append(coachingNode('strong',next.phrase,'pf-coaching-key'));
      position=next.start+next.phrase.length;count++;
    }
    if(position<value.length)node.append(coachingNode('span',value.slice(position)));
    return node;
  };
  const coachingSource=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&['acefitness.org','nasm.org','mayoclinic.org','youtube.com','roguefitness.com','puregym.com','technogym.com','lifefitness.co.nz','sacredheart.elsevierpure.com','ases-assn.org','pilatesanytime.com','catalystathletics.com','concept2.com','instructions.activtrax.com','whitecoattrainer.com'].some(d=>u.hostname===d||u.hostname==='www.'+d)?u.href:null;}catch{return null;}};
  window.PacefitCoachingUI={render(item){
    const g=item?.coaching;if(!g)return null;if(!document.getElementById('pfCoachingStyle')){const style=document.createElement('link');style.id='pfCoachingStyle';style.rel='stylesheet';style.href='./exercise-coaching.css?v=20261221-highlight-1';document.head.append(style);}const host=coachingNode('div',null,'pf-coaching');
    const rich=(tag,text,cls)=>coachingText(tag,text,g.highlights,cls);
    const quick=coachingNode('section',null,'pf-coaching-quick');quick.dataset.coachingSummary='';quick.append(coachingNode('h3','이렇게 움직여요'));const cues=coachingNode('ol');for(const text of g.quick)cues.append(rich('li',text));quick.append(cues);host.append(quick);
    const warning=coachingNode('section',null,'pf-coaching-warning');warning.append(coachingNode('h3','이것만은 주의하세요'),coachingNode('p',g.warning));host.append(warning);
    const more=coachingNode('details',null,'pf-coaching-more');more.dataset.coachingDetail='';more.append(coachingNode('summary','설정·호흡·실수 교정 펼치기'));host.append(more);
    const section=(title,texts,ordered=false)=>{const box=coachingNode('section',null,'pf-coaching-section');if(title==='멈추고 확인할 때')box.className+=' pf-coaching-stop';box.append(coachingNode('h3',title));if(Array.isArray(texts)){const list=coachingNode(ordered?'ol':'ul');for(const t of texts)list.append(rich('li',t));box.append(list);}else box.append(rich('p',texts));more.append(box);};
    section('운동 목적 · 주요 근육',g.main);section('이 안내의 기준',g.scope);section('기구 설정',g.setup,true);section('시작 자세',g.start);section('동작 순서',g.steps,true);section('호흡',g.breathing);section('속도와 조절',g.tempo);
    const errors=coachingNode('section',null,'pf-coaching-section');errors.append(coachingNode('h3','이럴 땐 이렇게 바꿔요'));for(const mistake of g.mistakes){const entry=coachingNode('div',null,'pf-coaching-mistake');entry.append(coachingNode('strong',mistake.issue),coachingNode('p',mistake.fix));errors.append(entry);}more.append(errors);
    section('어렵다면 이렇게 낮춰요',g.adjust);section('멈추고 확인할 때',g.stop);
    const sources=coachingNode('section',null,'pf-coaching-section pf-coaching-sources');sources.append(coachingNode('h3','참고 자료'));for(const source of g.sources){const url=coachingSource(source.url);if(!url)continue;const a=coachingNode('a',source.title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';sources.append(a,coachingNode('small',source.scope));}sources.append(coachingNode('p','공개 기술 자료를 참고해 작성한 일반 안내 · '+g.checkedAt+' 확인. 개인의 통증·부상 상태를 평가하거나 처방한 내용은 아니에요.'));more.append(sources);
    return host;
  }};
  window.PacefitCoachingUI.renderReferences=item=>{
    if(!Array.isArray(item?.auditSources)||!item.auditSources.length)return null;
    const more=coachingNode('details',null,'library-detail-meta');more.append(coachingNode('summary','동작 참고 자료'));
    for(const source of item.auditSources){const url=coachingSource(source.url);if(!url)continue;const a=coachingNode('a',source.title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';more.append(a);}
    return more;
  };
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
  const toggleFavorite = name => { const saved=favorites(); if(saved.has(name))saved.delete(name);else saved.add(name);localStorage.setItem(favoriteKey(),JSON.stringify([...saved]));window.dispatchEvent(new Event('pacefit:favorites'));render(); };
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
    if(item.coaching?.hideLoop)return `<p data-coaching-media-unavailable class="library-detail-meta">${esc(item.coaching.mediaNote)}</p>`;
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
    if(window.PacefitStartup?.canRender&&!window.PacefitStartup.canRender(grid))return;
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
    const review = item.coaching ? '공개 기술 자료를 참고한 상세 안내 · 개인별 처방은 아니에요' : item.reviewStatus === 'audited-basic' ? '기본 동작 안내 · 장비별 설정은 트레이너와 확인해요' : item.catalogOrigin === 'pacefit-foundation' ? '동작 자료를 참고한 페이스핏 안내 · 개인별 처방은 아니에요' : item.reviewStatus === 'individual-draft' ? '개별 설명 초안 · 전문가 검증 전' : '운동군별 공통 안내 초안 · 종목별 자세 검증 전';
    const canAdd = ['가슴', '등', '어깨', '팔', '하체', '복근'].includes(item.category);
    const isRepresentative = isAreaArt(item);
    body.innerHTML = `<div class="library-detail-visual">${visual(item, true)}</div>${muscleMarkup(item)}<p class="library-detail-meta">${review}</p>${item.coaching ? '<div data-coaching-host></div>' : `<div class="library-detail-grid"><section><h3>준비 자세</h3><p>${esc(item.setup || '장비와 위치를 확인하고 편안한 시작 자세를 잡으세요.')}</p></section><section><h3>운동 중</h3><p>${esc(item.movement || '동작을 천천히 수행하고 가능한 범위에서 돌아오세요.')}</p></section><section><h3>주의할 점</h3><p>${esc(item.caution || '통증이 있거나 움직임이 불안정하면 중단하고 전문가에게 확인하세요.')}</p></section></div>`}<p class="library-detail-meta">${imagePath(item) ? (isRepresentative ? '부위 안내 그림 · 해당 운동 동작을 재현한 그림은 아닙니다' : '페이스핏 운동 그림') : '부위 안내 그림'} · ${esc(item.category)}${item.equipment ? ' · ' + esc(item.equipment) : ''}</p>${item.recordHint ? '<p class="library-detail-meta">'+esc(item.recordHint)+'</p>' : ''}${canAdd ? '<button class="library-add" id="libraryAddToRoutine" type="button">오늘 루틴에 추가</button>' : ''}${item.coaching ? '' : `<a class="source-link" href="${esc(source)}" target="_blank" rel="noopener noreferrer">${esc(item.sourceLabel || '운동명 참고: 번핏 공개 라이브러리')}</a>`}`;
    if(item.mediaNote){const note=coachingNode('p',item.mediaNote,'library-detail-meta');body.querySelector('.library-detail-visual').after(note);}
    const auditReferences=window.PacefitCoachingUI.renderReferences(item);if(auditReferences)body.append(auditReferences);
    if(item.coaching)body.querySelector('[data-coaching-host]').append(window.PacefitCoachingUI.render(item));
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
  /* Shared detailed routing for coached exercises and foundation movements. */
  document.addEventListener('click',event=>{const button=event.target.closest('[data-exercise-detail]');if(!button)return;const name=String(button.dataset.exerciseDetail||'').replace(/\s+/g,'');const item=items.find(i=>(i.coaching||i.auditReview||i.catalogOrigin==='pacefit-foundation')&&i.name.replace(/\s+/g,'')===name);if(item){event.preventDefault();event.stopImmediatePropagation();showDetail(item);}},true);
  window.PacefitPicks?.strip(search.parentElement,name=>{
    const item=items.find(i=>i.name===name);
    if(item)showDetail(item);
  },name=>items.some(i=>i.name===name));
  window.addEventListener('refit:session-ready',render);
  const startLibrary=()=>{if(window.PacefitStartup?.whenVisible)window.PacefitStartup.whenVisible(grid,render,{once:false});else render();};
  if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',startLibrary,{once:true});else startLibrary();
})();


