(() => {
  'use strict';
  // Native dialogs live in the top layer; a body div cannot cover a modal owner.
  const sheet = document.createElement('dialog');
  sheet.className = 'pf-select-backdrop';
  sheet.setAttribute('aria-labelledby', 'pfSelectTitle');
  sheet.hidden = true;
  sheet.innerHTML = '<section class="pf-select-sheet"><header><h2 id="pfSelectTitle">항목 선택</h2><button type="button" class="pf-select-close" aria-label="선택창 닫기">×</button></header><label class="pf-select-search" hidden>항목 검색<input type="search" autocomplete="off" placeholder="검색어를 입력하세요"></label><div class="pf-select-options" role="listbox"></div></section>';
  document.body.append(sheet);
  const title = sheet.querySelector('#pfSelectTitle');
  const search = sheet.querySelector('.pf-select-search');
  const searchInput = search.querySelector('input');
  const options = sheet.querySelector('.pf-select-options');
  let current = null;
  let trigger = null;

  function labelFor(select) {
    const label = select.labels?.[0];
    const direct = label ? [...label.childNodes].filter(node => node.nodeType === 3).map(node => node.textContent).join(' ').trim() : '';
    const text = select.getAttribute('aria-label') || label?.querySelector(':scope > span')?.textContent || direct || select.id || '항목 선택';
    return text.replace(/\s+/g, ' ').trim().slice(0, 55);
  }
  function sync(select) {
    const button = select.nextElementSibling;
    if (!button?.classList.contains('pf-select-trigger')) return;
    const selected = select.selectedOptions?.[0];
    const value = selected?.textContent?.trim() || '선택하세요';
    if (button.querySelector('.pf-select-value').textContent !== value) button.querySelector('.pf-select-value').textContent = value;
    if(button.disabled!==select.disabled)button.disabled = select.disabled;
    button.setAttribute('aria-label', `${labelFor(select)}: ${value}`);
  }
  function enhance(scope=document) {
    const selector='select:not(.pf-enhanced):not([multiple])';
    const candidates=scope.matches?.(selector)?[scope]:scope.querySelectorAll(selector);
    candidates.forEach(select => {
      if (select.size > 1 || select.classList.contains('pf-native-select')) return;
      select.classList.add('pf-enhanced');
      select.tabIndex = -1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pf-select-trigger';
      button.setAttribute('role', 'combobox');
      button.setAttribute('aria-haspopup', 'listbox');
      button.setAttribute('aria-expanded', 'false');
      button.innerHTML = '<span class="pf-select-value"></span><span class="pf-select-chevron" aria-hidden="true"></span>';
      select.after(button);
      button.addEventListener('click', () => open(select, button));
      select.addEventListener('change', () => sync(select));
      select.addEventListener('invalid', event => { event.preventDefault(); button.focus(); open(select, button); });
      sync(select);
    });
    if(scope.matches?.('select.pf-enhanced'))sync(scope);else scope.querySelectorAll('select.pf-enhanced').forEach(sync);
  }
  function renderOptions(filter = '') {
    if (!current) return;
    options.replaceChildren();
    const query = filter.trim().toLocaleLowerCase();
    let group = null;
    [...current.options].forEach((option, index) => {
      if (option.hidden || (query && !(window.PacefitExerciseSearch&&current.id==='addRoutineSelect'?window.PacefitExerciseSearch.matches(option.textContent,query):option.textContent.toLocaleLowerCase().includes(query)))) return;
      const parent = option.parentElement;
      const groupName = parent?.tagName === 'OPTGROUP' ? parent.label : '';
      if (groupName && groupName !== group) {
        const heading = document.createElement('div');
        heading.className = 'pf-select-group';
        heading.textContent = groupName;
        options.append(heading);
      }
      group = groupName;
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'pf-select-option';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(index === current.selectedIndex));
      item.disabled = option.disabled || (parent?.tagName === 'OPTGROUP' && parent.disabled);
      item.textContent = option.textContent;
      item.addEventListener('click', () => {
        current.selectedIndex = index;
        current.dispatchEvent(new Event('input', {bubbles: true}));
        current.dispatchEvent(new Event('change', {bubbles: true}));
        sync(current);
        close();
      });
      options.append(item);
    });
    if (!options.querySelector('.pf-select-option')) {
      const empty = document.createElement('p');
      empty.className = 'pf-select-empty';
      empty.textContent = '일치하는 항목이 없어요.';
      options.append(empty);
    }
  }
  function open(select, button) {
    if (sheet.hidden === false && current === select) { close(); return; }
    current = select;
    trigger = button;
    title.textContent = labelFor(select);
    search.hidden = select.options.length < 9;
    searchInput.value = '';
    renderOptions();
    sheet.hidden = false;
    if (!sheet.open) sheet.showModal();
    button.setAttribute('aria-expanded', 'true');
    if (!search.hidden) searchInput.focus();
    else options.querySelector('[aria-selected="true"]:not(:disabled),.pf-select-option:not(:disabled)')?.focus();
  }
  function close() {
    if (sheet.open) sheet.close();
    sheet.hidden = true;
    trigger?.setAttribute('aria-expanded', 'false');
    if (trigger?.isConnected) trigger.focus();
    current = null;
    trigger = null;
  }
  sheet.querySelector('.pf-select-close').addEventListener('click', close);
  sheet.addEventListener('cancel', event => { event.preventDefault(); close(); });
  sheet.addEventListener('click', event => { if (event.target === sheet) close(); });
  searchInput.addEventListener('input', () => renderOptions(searchInput.value));
  document.addEventListener('keydown', event => {
    if (sheet.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const items = [...options.querySelectorAll('.pf-select-option:not(:disabled)')];
      const index = items.indexOf(document.activeElement);
      if (index >= 0) { event.preventDefault(); items[(index + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus(); }
    }
  }, true);
  const observer = new MutationObserver(records => {
    if (!sheet.hidden && current && !current.isConnected) close();
    const scopes=new Set();
    for(const record of records){
      const select=record.target.nodeType===1?record.target.closest('select'):record.target.parentElement?.closest('select');if(select)scopes.add(select);
      for(const node of record.addedNodes)if(node.nodeType===1)scopes.add(node);
    }
    for(const scope of scopes)if(scope.isConnected)enhance(scope);
  });
  observer.observe(document.body, {childList: true, subtree: true,attributes:true,attributeFilter:['disabled','selected','label']});
  enhance();
})();
