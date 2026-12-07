(() => {
  'use strict';
  const home = document.getElementById('paceHome');
  const intro = home?.querySelector('.home-intro');
  if (!home || !intro) return;

  const label = document.createElement('label');
  label.className = 'home-feature-search';
  label.innerHTML = '기능 검색<input type="search" placeholder="운동, 식단, 기록을 검색하세요" autocomplete="off"><span class="home-search-status" role="status"></span>';
  intro.after(label);
  const search = label.querySelector('input');
  const routes = {homeChoose:'운동 부위 루틴 자유 근력 종목',homeDiet:'식단 음식 식사 영양 칼로리',homeJournal:'기록 일지 변화 지난 운동 체중'};
  search.addEventListener('input', () => {
    const term = search.value.trim().toLocaleLowerCase();
    let count = 0;
    for (const [id,words] of Object.entries(routes)) {
      const button = document.getElementById(id);
      button.hidden = !!term && !words.includes(term);
      if (!button.hidden) count++;
    }
    label.querySelector('.home-search-status').textContent = term ? count ? `${count}개 메뉴` : '찾는 메뉴가 없어요. 다른 단어로 검색해보세요.' : '';
  });

  let timer = null;
  const updateWelcomeTimer = () => {
    clearTimeout(timer);
    if (document.body.dataset.view !== 'welcome') return;
    const entry = document.getElementById('roleEntry');
    if (entry && !entry.hidden) return;
    timer = setTimeout(() => {
      if (document.body.dataset.view === 'welcome' && (!entry || entry.hidden)) document.getElementById('welcomeContinue')?.click();
    }, 4500);
  };
  document.getElementById('welcomeContinue')?.addEventListener('click', () => clearTimeout(timer));
  window.addEventListener('pacefit:view-changed', updateWelcomeTimer);
  const roleEntry = document.getElementById('roleEntry');
  if (roleEntry) new MutationObserver(updateWelcomeTimer).observe(roleEntry,{attributes:true,attributeFilter:['hidden']});
  updateWelcomeTimer();
})();

