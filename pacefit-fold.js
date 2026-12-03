(() => {
  'use strict';
  const descriptions = new Map();
  function fold(section, title, status) {
    if (!section || section.classList.contains('pf-fold-shell')) return;
    const details = document.createElement('details');
    details.className = 'pf-fold';
    const summary = document.createElement('summary');
    const titleEl = document.createElement('span');
    titleEl.className = 'pf-fold-title';
    titleEl.textContent = title;
    const statusEl = document.createElement('span');
    statusEl.className = 'pf-fold-status';
    statusEl.textContent = status;
    summary.append(titleEl, statusEl);
    const body = document.createElement('div');
    body.className = 'pf-fold-body';
    while (section.firstChild) body.append(section.firstChild);
    details.append(summary, body);
    section.append(details);
    section.classList.add('pf-fold-shell');
    descriptions.set(section, statusEl);
  }
  function updateStatus() {
    const goal = document.querySelector('#nutritionGoal');
    const goalNames = {maintain:'유지', gain:'증량', loss:'감량'};
    const kcal = document.querySelector('#nutritionTargetCards')?.textContent.match(/[\d,]+\s*kcal/);
    const target = descriptions.get(document.querySelector('.nutrition-targets'));
    if (target) target.textContent = [goalNames[goal?.value] || '목표', kcal?.[0]].filter(Boolean).join(' · ');
    const week = descriptions.get(document.querySelector('#weeklyDietPlan'));
    if (week) week.textContent = document.querySelector('#dietPlanWeek')?.value || '7일 계획';
  }
  function prepareMember() {
    const meals = document.querySelector('#dietMeals');
    const adviceSection = document.querySelector('.diet-advice');
    if (meals && adviceSection) meals.before(adviceSection);
    fold(document.querySelector('.nutrition-targets'), '내 목표 칼로리', '목표 설정');
    fold(document.querySelector('#weeklyDietPlan'), '이번 주 식단표', '7일 계획');
    fold(document.querySelector('.diet-advice'), '식사 팁', '필요할 때 보기');
    const advice = document.querySelector('.diet-advice-more');
    if (advice) advice.open = true;
    updateStatus();
    document.querySelector('#nutritionGoal')?.addEventListener('change', updateStatus);
    document.querySelector('#dietPlanWeek')?.addEventListener('change', updateStatus);
    const targetCards = document.querySelector('#nutritionTargetCards');
    if (targetCards) new MutationObserver(updateStatus).observe(targetCards,{childList:true,subtree:true,characterData:true});
    document.addEventListener('pacefit:view-changed', event => {
      if (event.detail?.view !== 'diet') document.querySelectorAll('#dietPage .pf-fold').forEach(item => item.open = false);
    });
  }
  function prepareTrainer() {
    const content = document.querySelector('#trainerContent');
    if (!content) return;
    fold(content.querySelector('.tw-recent'), '최근 회원 기록', '펼쳐 보기');
    fold(content.querySelector('.tw-tasks'), '오늘 확인할 일', '펼쳐 보기');
    const recent = content.querySelector('.tw-recent .pf-fold-status');
    if (recent) { const value = `${content.querySelectorAll('.tw-recent-row').length}건`; if (recent.textContent !== value) recent.textContent = value; }
    const tasks = content.querySelector('.tw-tasks .pf-fold-status');
    if (tasks) {
      const values = [...content.querySelectorAll('.tw-tasks p')].map(p => p.textContent.match(/\d+건/g) || []).flat();
      const value = values.length ? values.slice(0,2).join(' · ') : '상태 보기';
      if (tasks.textContent !== value) tasks.textContent = value;
    }
  }
  function init() {
    let focusedField = null;
    let focusTimer = 0;
    const keepFieldVisible = () => {
      const field = focusedField;
      if (!field?.isConnected || document.activeElement !== field) return;
      const viewport = window.visualViewport;
      const visibleTop = (viewport?.offsetTop || 0) + 12;
      let top = visibleTop;
      let bottom = (viewport?.offsetTop || 0) + (viewport?.height || window.innerHeight) - 16;
      document.querySelectorAll('.pf-bottom-nav, .trainer-bottom-nav').forEach(nav => {
        if (!nav.getClientRects().length) return;
        const rect = nav.getBoundingClientRect();
        if (rect.top > top && rect.top < bottom && rect.bottom > top) bottom = Math.min(bottom, rect.top - 12);
      });
      let scrollParent = null;
      for (let parent = field.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        if (!/(auto|scroll)/.test(style.overflowY) || parent.scrollHeight <= parent.clientHeight + 2) continue;
        const rect = parent.getBoundingClientRect();
        top = Math.max(top, rect.top + 12);
        bottom = Math.min(bottom, rect.bottom - 12);
        scrollParent = parent;
        break;
      }
      if (bottom <= top) return;
      const rect = field.getBoundingClientRect();
      const delta = rect.bottom > bottom ? rect.bottom - bottom : rect.top < top ? rect.top - top : 0;
      if (Math.abs(delta) < 2) return;
      (scrollParent || window).scrollBy({top: delta, behavior: 'auto'});
    };
    const queueFieldCheck = () => {
      clearTimeout(focusTimer);
      focusTimer = window.setTimeout(keepFieldVisible, 180);
    };
    document.addEventListener('focusin', event => {
      if (!event.target.matches?.('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [contenteditable="true"]')) return;
      focusedField = event.target;
      queueFieldCheck();
    });
    document.addEventListener('focusout', event => {
      if (event.target === focusedField) focusedField = null;
    });
    window.visualViewport?.addEventListener('resize', queueFieldCheck);
    window.visualViewport?.addEventListener('scroll', queueFieldCheck);
    const reveal = element => {
      if (!element?.isConnected || !element.getClientRects().length || element.closest('[hidden], [aria-hidden="true"]')) return;
      element.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start', inline: 'nearest'});
    };
    // Native and scripted disclosures share one rule, including content rendered later.
    document.addEventListener('toggle', event => {
      const details = event.target;
      if (details.tagName !== 'DETAILS' || !details.open) return;
      window.setTimeout(() => reveal(details), 90);
    }, true);
    document.addEventListener('click', event => {
      const control = event.target.closest('button[aria-controls], a[href^="#"]');
      if (!control || control.closest('summary')) return;
      const id = control.getAttribute('aria-controls') || control.hash?.slice(1);
      if (!id) return;
      window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target && !target.hidden && control.getAttribute('aria-expanded') !== 'false') reveal(target);
      }, 90);
    });
    prepareMember();
    const overlay = document.querySelector('#trainerOverlay');
    if (overlay) {
      overlay.addEventListener('click', event => {
        if (event.target.closest('[data-task="records"]')) {
          const recent = overlay.querySelector('.tw-recent .pf-fold');
          if (recent) recent.open = true;
        }
      }, true);
      new MutationObserver(() => prepareTrainer()).observe(overlay,{childList:true,subtree:true});
      prepareTrainer();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
