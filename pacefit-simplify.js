(() => {
  function init() {
    const header = document.querySelector('.topbar');
    const actions = header?.querySelector('.top-right');
    const status = header?.querySelector('.account-status');
    if (!header || !actions || !status || document.querySelector('.pf-header-menu')) return;

    const menu = document.createElement('details');
    menu.className = 'pf-header-menu';
    menu.innerHTML = '<summary aria-label="추가 메뉴 열기">메뉴</summary><div class="pf-header-menu-items"></div>';
    const items = menu.querySelector('.pf-header-menu-items');
    const keep = new Set(['appBackButton', 'journalNoticeButton']);
    const collect = () => {
      [...actions.children].forEach(child => {
        if (child === menu || keep.has(child.id)) return;
        items.appendChild(child);
      });
    };
    collect();
    actions.appendChild(menu);
    new MutationObserver(collect).observe(actions, { childList: true });
    items.addEventListener('click', event => {
      if (event.target.closest('a,button')) menu.open = false;
    });
    document.addEventListener('pointerdown', event => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    });

    const footer = document.createElement('footer');
    footer.className = 'pf-site-footer';
    footer.setAttribute('aria-label', '계정 및 저장 상태');
    footer.appendChild(status);
    document.body.appendChild(footer);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
