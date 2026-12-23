/* Shared by the trainer workspace and its sample-only review page. No network or storage. */
((root) => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dayKey = date => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
  function dateValue(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const time = Date.parse(`${value}T00:00:00Z`);
    return Number.isFinite(time) && new Date(time).toISOString().slice(0,10) === value ? time : null;
  }
  function members(links, records, now = new Date()) {
    const today = dateValue(dayKey(now));
    return links.filter(link => link.status === 'active').map((link, index) => {
      const record = records[link.member_id], payload = record?.payload;
      const available = Boolean(payload && typeof payload === 'object');
      const logs = Array.isArray(payload?.logs) ? payload.logs : [];
      const dates = logs.map(log => log?.date).filter(date => dateValue(date) !== null && dateValue(date) <= today).sort().reverse();
      const recent = dates[0] || '';
      const status = !available ? 'unavailable' : !recent ? 'empty' : today - dateValue(recent) >= 7 * 86400000 ? 'attention' : 'recent';
      return {id:link.member_id,accountState:'linked',name:available ? String(payload.profile?.name || `이름 미입력 ${index + 1}`) : `연결 회원 ${index + 1}`,canWrite:link.can_write === true,available,recent,status,count:logs.length};
    });
  }
  const labels = {direct:'트레이너가 기록하는 회원',all:'전체',attention:'최근 7일 기록 공백',recent:'최근 7일 기록',empty:'공유 운동 기록 없음',unavailable:'공유 데이터 없음'};
  const groupLabels={all:'전체',pt:'PT 회원',ot:'OT 회원',management:'관리 회원'};
  const normalizeGroup=group=>group==='focus'?'pt':group==='regular'||!group?'management':group;
  function loadGroups(ownerId) {
    if(!ownerId)return {};
    try{const rows=JSON.parse(root.localStorage.getItem('pacefitTrainerGroupsV1:'+ownerId)||'{}');return Object.fromEntries(Object.entries(rows).filter(([id,group])=>/^[\w-]{1,100}$/.test(id)&&['focus','regular','pt','ot','management'].includes(group)).map(([id,group])=>[id,normalizeGroup(group)]));}catch{return {};}
  }
  function saveGroup(ownerId,memberId,group) {
    if(!ownerId||!/^[\w-]{1,100}$/.test(memberId)||!['pt','ot','management'].includes(group))return false;
    try{root.localStorage.setItem('pacefitTrainerGroupsV1:'+ownerId,JSON.stringify({...loadGroups(ownerId),[memberId]:group}));return true;}catch{return false;}
  }
  function loadAliases(ownerId) {
    if(!ownerId)return {};
    try {
      const rows=JSON.parse(root.localStorage.getItem('pacefitTrainerAliasesV1:'+ownerId)||'{}');
      return Object.fromEntries(Object.entries(rows).filter(([id,name])=>/^[\w-]{1,100}$/.test(id)&&typeof name==='string'&&name.trim()&&name.length<=40));
    } catch {return {};}
  }
  function saveAlias(ownerId,memberId,value) {
    if(!ownerId||!/^[\w-]{1,100}$/.test(memberId)||typeof value!=='string'||value.trim().length>40)return false;
    const rows=loadAliases(ownerId),name=value.trim();
    if(name)rows[memberId]=name;else delete rows[memberId];
    try{root.localStorage.setItem('pacefitTrainerAliasesV1:'+ownerId,JSON.stringify(rows));return true;}catch{return false;}
  }
  function aliasRows(rows,ownerId) {
    const aliases=loadAliases(ownerId);
    return rows.map(row=>({...row,originalName:row.originalName||row.name,name:aliases[row.id]||row.originalName||row.name}));
  }
  function memberBadges(row){
    const kind={pt:'PT',ot:'OT',management:'관리'}[normalizeGroup(row.group)]||'관리';
    const direct=row.accountState==='direct';
    return '<span class="tw-member-labels"><span class="tw-kind-badge">'+kind+'</span><span class="tw-account-badge '+(direct?'is-direct':'is-linked')+'">'+(direct?'직접 등록':'계정 연결')+'</span></span>';
  }
  function markup(rows, state) {
    const query = String(state.query || '').trim().normalize('NFKC').toLocaleLowerCase('ko');
    const scoped = rows.filter(row => !state.group || state.group==='all' || normalizeGroup(row.group)===state.group);
    const filtered = scoped.filter(row => (state.filter === 'all' || (state.filter === 'attention' ? ['attention','empty'].includes(row.status) : row.status === state.filter)) && [row.name,row.originalName||''].some(name=>name.normalize('NFKC').toLocaleLowerCase('ko').includes(query)));
    filtered.sort((a,b) => a.name.localeCompare(b.name,'ko',{numeric:true}) || a.id.localeCompare(b.id));
    const pageSize = 20, pages = Math.max(1,Math.ceil(filtered.length/pageSize));
    state.page = Math.min(Math.max(1,state.page || 1),pages);
    const counts = key => scoped.filter(row => key === 'attention' ? ['attention','empty'].includes(row.status) : row.status === key).length;
    const cards = [['all',scoped.length],['attention',counts('attention')],['empty',counts('empty')],['unavailable',counts('unavailable')]];
    return `<div class="tw-group-tabs" role="group" aria-label="트레이너가 지정한 회원 분류">${Object.entries(groupLabels).map(([key,label])=>`<button type="button" data-group="${key}" aria-pressed="${(state.group||'all')===key}">${label} ${key==='all'?rows.length:rows.filter(row=>normalizeGroup(row.group)===key).length}명</button>`).join('')}</div><details class="tw-extra-filters"><summary>기록 상태별로 보기</summary><p class="trainer-note">회원 분류와 상태로 목록을 좁힐 수 있어요.</p><div class="tw-stats">${cards.map(([key,count])=>`<button type="button" data-filter="${key}" aria-pressed="${state.filter===key}"><span>${labels[key]}</span><strong>${count}<small>명</small></strong></button>`).join('')}</div>
      <div class="tw-filters" role="group" aria-label="회원 기록 상태">${Object.entries(labels).map(([key,label])=>`<button type="button" data-filter="${key}" aria-pressed="${state.filter===key}">${label}</button>`).join('')}</div></details>
      <p class="tw-count" role="status">검색 결과 ${filtered.length}명 · ${state.page} / ${pages}페이지</p>
      <div class="tw-list">${filtered.slice((state.page-1)*pageSize,state.page*pageSize).map(row=>`<article class="tw-member">${row.accountState==='direct'?`<button type="button" class="tw-member-manage" data-manage-member="${esc(row.id)}" aria-label="${esc(row.name)} 회원 관리">⋯</button>`:''}<div><div class="tw-member-name"><strong>${esc(row.name)}</strong>${memberBadges(row)}</div><p>${row.accountState==='direct'?'미가입 · 직접 등록 회원':`최근 공유 운동 ${esc(row.recent || '—')} · ${row.available ? `${row.count}회` : '확인할 수 없음'}`}</p><label class="tw-group-select">회원 분류<select data-member-group="${esc(row.id)}" aria-label="${esc(row.name)} 회원 분류"><option value="pt" ${normalizeGroup(row.group)==='pt'?'selected':''}>PT 회원</option><option value="ot" ${normalizeGroup(row.group)==='ot'?'selected':''}>OT 회원</option>${row.accountState==='direct'?'':`<option value="management" ${normalizeGroup(row.group)==='management'?'selected':''}>관리 회원</option>`}</select></label></div><details class="tw-member-more"><summary>기록 보기</summary><span class="tw-badge ${row.status==='attention'?'tw-attention':''}">${labels[row.status]}</span><small class="tw-permission">${row.accountState==='direct'?'트레이너가 직접 작성':row.canWrite?'대리 작성 허용':'열람·코멘트 허용'}</small><div class="tw-actions">${(row.accountState==='direct'?[['profile','회원 정보·일지']]:[['profile','프로필'],['workout','운동'],['diet','식단'],['pose','자세']]).map(([section,label])=>`<button type="button" data-member="${esc(row.id)}" data-section="${section}" aria-label="${esc(row.name)} ${label} 보기">${label}</button>`).join('')}</div></details></article>`).join('') || '<p class="trainer-empty">검색어나 필터를 바꿔보세요.</p>'}</div>
      <div class="tw-pages"><button type="button" data-page="${state.page-1}" ${state.page===1?'disabled':''}>이전</button><span>${state.page} / ${pages}</span><button type="button" data-page="${state.page+1}" ${state.page===pages?'disabled':''}>다음 20명</button></div>`;
  }
  function mount(host, rows, state, openMember, options={}) {
    if(options.groups)rows.forEach(row=>{if(row.accountState==='direct')return;row.group=normalizeGroup(options.groups[row.id]||row.group);});
    host.innerHTML = '<label class="trainer-field tw-search">회원 이름·별명 검색<input type="search" maxlength="80" autocomplete="off" placeholder="이름 또는 내 별명을 입력하세요"></label><div class="tw-results"></div>';
    const input = host.querySelector('input'), results = host.querySelector('.tw-results');
    input.value = state.query;
    const render = () => { results.innerHTML = markup(rows,state); };
    input.oninput = () => { state.query=input.value; state.page=1; render(); };
    results.onclick = event => {
      const control = event.target.closest('button');
      if (!control || control.disabled) return;
      if (control.dataset.group) { state.group=control.dataset.group; state.page=1; render();results.querySelector(`[data-group="${state.group}"]`)?.focus(); }
      else if (control.dataset.filter) { state.filter=control.dataset.filter; state.page=1; render(); results.querySelector(`[data-filter="${state.filter}"]`)?.focus(); }
      else if (control.dataset.page) { state.page=Number(control.dataset.page); render(); results.querySelector('.tw-count')?.scrollIntoView({block:'nearest'}); results.querySelector('.tw-pages button:not(:disabled)')?.focus(); }
      else if (control.dataset.manageMember) options.onManageMember?.(control.dataset.manageMember);
      else if (control.dataset.member) openMember(control.dataset.member,control.dataset.section);
    };
    results.onchange=async event=>{
      const select=event.target.closest('[data-member-group]');if(!select)return;
      const row=rows.find(row=>row.id===select.dataset.memberGroup);if(!row)return;
      const group=select.value;if(!['pt','ot','management'].includes(group))return;
      try{select.disabled=true;if(options.onGroupChange&&await options.onGroupChange(row.id,group)===false){select.value=normalizeGroup(row.group);select.disabled=false;return;}}catch(error){select.value=normalizeGroup(row.group);select.disabled=false;root.alert?.('회원 분류를 저장하지 못했어요. '+(error.message||''));return;}
      row.group=group;render();results.querySelector(`[data-group="${state.group||'all'}"]`)?.focus();
    };
    render();
  }
  const api = {members,memberBadges,markup,mount,dateValue,loadGroups,saveGroup,loadAliases,saveAlias,aliasRows,normalizeGroup};
  root.PacefitTrainerWorkspace = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);

/* Trainer numeric sheet: edit one existing set field without replacing the form. */
((root)=>{
  'use strict';
  const valid=(raw,weight)=>raw!==''&&Number.isFinite(Number(raw))&&Number(raw)>= (weight?0:1)&&Number(raw)<=(weight?1000:100)&&(weight?Number.isInteger(Number(raw)*10):Number.isInteger(Number(raw)));
  const add=(raw,amount,weight)=>amount===0?0:Math.min(weight?1000:100,Math.round(((Number.isFinite(Number(raw))?Number(raw):0)+amount)*10)/10);
  const validKind=(raw,kind)=>valid(raw,kind==='weight')&&(kind!=='sets'||Number(raw)<=30);
  root.PacefitLessonNumbers={valid,add,validKind};
  if(typeof document==='undefined')return;
  let dialog=null,target=null,panel=null,scrollTop=0;
  const selector='.class-journal-form input[name="set_weight"],.class-journal-form input[name="set_reps"],input[data-pf-number]';
  const kind=input=>input.dataset.pfNumber||(input.name==='set_weight'?'weight':'reps');
  function fit(){if(dialog?.open){const v=root.visualViewport;dialog.style.setProperty('--lesson-picker-height',(v?.height||root.innerHeight)+'px');dialog.style.setProperty('--lesson-picker-bottom',Math.max(0,root.innerHeight-((v?.offsetTop||0)+(v?.height||root.innerHeight)))+'px');}}
  function close(){if(!dialog?.open)return;const prior=target,priorPanel=panel,savedScroll=scrollTop;dialog.close();target=null;panel=null;if(prior?.isConnected){prior.focus({preventScroll:true});if(priorPanel?.isConnected)priorPanel.scrollTop=savedScroll;}}
  function mount(){
    if(dialog)return;
    dialog=document.createElement('dialog');dialog.className='class-number-dialog';dialog.setAttribute('aria-labelledby','classNumberTitle');
    dialog.innerHTML='<header><h3 id="classNumberTitle"></h3><button type="button" data-number-close aria-label="숫자 선택 닫기">×</button></header><div class="class-number-body"><p data-number-context></p><p>버튼을 누를 때마다 더해져요. 직접 입력해도 좋아요.</p><label>직접 입력<input type="number" data-number-direct aria-label="선택 숫자 직접 입력"></label><div class="class-number-quick" aria-label="숫자 더하기"></div><p class="class-number-error" role="status" aria-live="polite"></p></div><footer><button type="button" data-number-apply>적용</button></footer>';
    document.body.append(dialog);
    dialog.querySelector('[data-number-close]').onclick=close;
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
    dialog.querySelector('.class-number-quick').onclick=e=>{const b=e.target.closest('[data-number-add]');if(!b||!target)return;const direct=dialog.querySelector('[data-number-direct]');direct.value=String(add(direct.value,Number(b.dataset.numberAdd),kind(target)==='weight'));dialog.querySelector('.class-number-error').textContent='';};
    dialog.querySelector('[data-number-apply]').onclick=()=>{
      if(!target?.isConnected||target.disabled){close();return;}
      const input=dialog.querySelector('[data-number-direct]'),weight=kind(target)==='weight';
      if(!validKind(input.value,kind(target))){dialog.querySelector('.class-number-error').textContent=weight?'무게는 0~1,000kg, 소수 첫째 자리까지 입력해주세요.':kind(target)==='sets'?'세트는 1~30 사이 정수로 입력해주세요.':'횟수는 1~100회 사이 정수로 입력해주세요.';return;}
      target.value=String(Number(input.value));target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));close();
    };
    dialog.querySelector('[data-number-direct]').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();dialog.querySelector('[data-number-apply]').click();}});
  }
  function open(input){
    if(input.disabled||input.closest('[inert]')||input.closest('fieldset:disabled'))return;
    mount();target=input;panel=input.closest('.dc-body,.trainer-panel');scrollTop=panel?.scrollTop||0;
    const weight=kind(input)==='weight',isSets=kind(input)==='sets',direct=dialog.querySelector('[data-number-direct]');
    const entry=input.closest('[data-exercise-entry]'),row=input.closest('.class-set-row'),rows=entry?[...entry.querySelectorAll('.class-set-row')]:[];
    const name=entry?.querySelector('[name="exercise_name"]')?.value||input.closest('form,.dialog')?.querySelector('[name=exercise],#manualExercise')?.value||'운동';
    dialog.querySelector('h3').textContent=weight?'무게 선택 · kg':isSets?'세트 수 선택':'횟수 선택 · 회';dialog.querySelector('[data-number-context]').textContent=name+(entry?' · '+(rows.indexOf(row)+1)+'세트':'');
    direct.value=input.value;direct.min=weight?'0':'1';direct.max=weight?'1000':isSets?'30':'100';direct.step=weight?'0.1':'1';direct.inputMode=weight?'decimal':'numeric';
    dialog.querySelector('.class-number-quick').innerHTML=(weight?[0,2.5,5,10,20]:[0,1,2,5,10]).map(n=>'<button type="button" data-number-add="'+n+'">'+(n===0?'초기화':'+'+n+(weight?'kg':isSets?'세트':'회'))+'</button>').join('');dialog.querySelector('.class-number-error').textContent='';
    if(!dialog.open)dialog.showModal();fit();dialog.querySelector('[data-number-close]').focus({preventScroll:true});
  }
  // Readonly on the original table avoids opening the phone keyboard before the sheet.
  function prepare(scope=document){
    const inputs=scope.matches?.(selector)?[scope]:scope.querySelectorAll(selector);
    inputs.forEach(input=>{if(input.dataset.numberSheet)return;input.dataset.numberSheet='true';input.readOnly=true;input.setAttribute('aria-haspopup','dialog');input.setAttribute('title','눌러서 숫자 선택');});
  }
  document.addEventListener('click',e=>{if(e.target.matches(selector)){e.preventDefault();open(e.target);}});
  document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches(selector)){e.preventDefault();open(e.target);}});
  root.visualViewport?.addEventListener('resize',fit);root.visualViewport?.addEventListener('scroll',fit);root.addEventListener('resize',fit);root.addEventListener('refit:session-ended',close);
  new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.nodeType===1)prepare(node);if(target&&!target.isConnected)close();}).observe(document.body,{childList:true,subtree:true});prepare();
})(typeof window==='undefined'?globalThis:window);

