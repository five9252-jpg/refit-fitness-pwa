(() => {
  'use strict';
  const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>';
  function upgrade(input) {
    if (input.dataset.pfFileReady || input.closest('.trainer-file-picker')) return;
    input.dataset.pfFileReady = 'true';
    input.classList.add('pf-file-native');
    const picker = document.createElement('span');
    picker.className = 'pf-file-picker';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pf-file-button';
    button.innerHTML = icon + (input.multiple ? '사진 선택' : '파일 선택');
    const status = document.createElement('span');
    status.className = 'pf-file-status';
    status.textContent = '선택된 파일 없음';
    picker.append(button, status);
    input.after(picker);
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      input.click();
    });
    input.addEventListener('change', () => {
      const files = [...(input.files || [])];
      status.textContent = files.length > 1 ? `${files.length}개 파일 선택됨` : files[0]?.name || '선택된 파일 없음';
    });
  }
  const scan = root => {
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.matches?.('input[type="file"]')) upgrade(root);
    root.querySelectorAll?.('input[type="file"]').forEach(upgrade);
  };
  scan(document);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(scan)))
    .observe(document.body, {childList:true, subtree:true});
})();

