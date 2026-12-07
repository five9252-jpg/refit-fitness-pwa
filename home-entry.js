(() => {
  'use strict';
  const home = document.getElementById('paceHome');
  const intro = home?.querySelector('.home-intro');
  if (!home || !intro) return;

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

