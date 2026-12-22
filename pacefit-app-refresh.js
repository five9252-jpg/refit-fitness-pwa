/* Exercise matching is shared by trainer autocomplete and personal exercise search. */
((root)=>{
  const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[^\p{L}\p{N}]/gu,'');
  function rawScore(name,query){const a=normalize(name),b=normalize(query);if(!b)return 1;if(b.length<2)return 0;if(a===b)return 1000;if(a.includes(b))return 800+(a.startsWith(b)?50:0)-Math.min(30,a.length-b.length);const grams=new Set(Array.from({length:Math.max(0,b.length-1)},(_,i)=>b.slice(i,i+2)));const pairs=[...grams].filter(g=>a.includes(g)).length;const overlap=[...new Set(b)].filter(c=>a.includes(c)).length;return overlap>=2&&overlap===new Set(b).size?650+pairs*2:pairs?400+pairs*10:overlap>=2?100+overlap:0;}
  function score(name,query){let value=rawScore(name,query);const n=normalize(name);for(const item of root.PACEFIT_FOUNDATION||[]){if(!n.startsWith(normalize(item.name)))continue;for(const alias of item.aliases||[])value=Math.max(value,Math.min(950,rawScore(alias,query)));}return value;}
  root.PacefitExerciseSearch={normalize,score,matches:(name,query)=>score(name,query)>0};
})(typeof window==='undefined'?globalThis:window);
/* Shared navigation, contextual tools and dismissible product guidance. */
(() => {
  'use strict';
  if(typeof document==='undefined')return;
  const imageMap={'journal.png':'schedule.png','profile.png':'member.png','workout-start.png':'settings.png','workout-log.png':'workout.png','nutrition.png':'nutrition.png','body-area.png':'body-area.png'};
  // Only fixed product copy at named locations. Never traverse saved notes or member content.
  const staticCopy=[
    ['#welcomeTitle + p','오늘도 내 페이스로 시작해볼까요?','오늘 할 운동부터 골라요.'],
    ['#homeTitle','무엇을 할까요?','오늘 할 일을 골라요'],
    ['.home-intro > p','원하는 항목을 선택해 시작하세요.','운동을 시작하거나, 지난 기록을 확인해요.'],
    ['#libraryTitle + p','운동을 찾고, 주동근·협력근을 확인해요. 자세와 주의점은 상세 화면에서 볼 수 있어요.','배울 운동부터 찾아요. 운동을 누르면 자세와 주의점을 확인해요.'],
    ['#demoNoteText','아직 운동 기록이 없어요. 직접 기록을 시작하거나 샘플 화면을 살펴보세요.','첫 기록은 한 종목부터. 직접 남기거나 샘플 화면을 먼저 살펴봐요.'],
    ['#demoNoteText','아직 운동 기록이 없어요. 오늘 첫 운동을 기록해보세요.','첫 기록은 한 종목부터 남겨요.'],
    ['#dialogBackdrop .dialog > p','운동한 내용을 간단히 남겨두면 다음 추천에 참고할 수 있어요.','오늘 한 운동부터 골라요. 무게와 횟수를 남겨요.']
  ];
  function applyStaticCopy(scope=document){for(const [selector,before,after] of staticCopy)for(const node of [...(scope.matches?.(selector)?[scope]:[]),...scope.querySelectorAll(selector)]){if(!node.children.length&&node.textContent.trim()===before)node.textContent=after;}}
  function prepare(root=document){
    applyStaticCopy(root);
    const candidate=document.getElementById('manualExercise');
    const manual=root===document||root===candidate||root.contains(candidate)||root.closest?.('#manualExercise')?candidate:null;
    if(manual?.tagName==='SELECT'){
      for(const i of window.PACEFIT_FOUNDATION||[])if(![...manual.options].some(o=>o.value===i.name)){const option=document.createElement('option');option.value=i.name;option.textContent=i.name;manual.append(option);}
      if(!manual.dataset.foundationReady){manual.dataset.foundationReady='true';const hint=document.createElement('p');hint.className='photo-help pf-foundation-hint';hint.hidden=true;(manual.closest('label')||manual).after(hint);const update=()=>{const i=(window.PACEFIT_FOUNDATION||[]).find(x=>x.name===manual.value);hint.hidden=!i;hint.textContent=i?i.recordHint+' 외부 중량이 없으면 0kg으로 기록하세요.':'';const weight=document.getElementById('manualWeight');if(i&&weight&&!weight.value)weight.value='0';};manual.addEventListener('change',update);update();}
    }

    root.querySelectorAll('img[src*="assets/ui-3d-web/"]').forEach(img=>{
      if(img.closest('[data-bottom-trainer=notices]')){img.src='./assets/ui-refresh/notice.png';return;}
      const name=img.getAttribute('src').split('/').pop().split('?')[0];
      if(imageMap[name])img.src='./assets/ui-refresh/'+imageMap[name];
    });
    // Product tips only: permission, privacy, validation and camera notices stay visible.
    root.querySelectorAll('.pf-workout-guide,.class-editor-section>p:not([role])').forEach((tip)=>{
      if(tip.closest('.pf-product-tip')||!tip.textContent.trim())return;
      const context=tip.closest('[id]')?.id||tip.parentElement.className;
      const key='pacefit-tip-v1:'+context+':'+tip.className+':'+tip.textContent.trim().slice(0,36);
      let seen=false;try{seen=localStorage.getItem(key)==='seen';}catch{}
      const fold=document.createElement('details');fold.className='pf-product-tip';fold.open=!seen;
      const summary=document.createElement('summary');summary.textContent='사용 안내';
      tip.before(fold);fold.append(summary,tip);
      if(!seen){const done=document.createElement('button');done.type='button';done.textContent='확인했어요';done.className='pf-tip-dismiss';fold.append(done);done.onclick=()=>{try{localStorage.setItem(key,'seen');}catch{}fold.open=false;done.remove();};}
    });
  }
  function foldLongCopy(root=document){
    const items=[...(root.matches?.('p')?[root]:[]),...root.querySelectorAll('p')];
    for(const p of items){
      if(p.closest('.pf-copy-fold,.pf-product-tip,.pf-coaching,summary,label,[role=alert],[role=status],.trainer-error,.ps-error,.account-error,.pose-disclaimer,.diet-consent,.trainer-permission-choice,.dc-check,.ot-consent')||p.querySelector('button,input,a,textarea')||p.hidden)continue;
      const text=p.textContent.trim();if(text.length<60||/동의|개인정보|전송|권한|통증|의료|주의|삭제|저장하지 못|오류/.test(text))continue;
      const style=getComputedStyle(p),height=p.getBoundingClientRect().height,line=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.6;
      if(height<line*2.9)continue;
      const fold=document.createElement('details');fold.className='pf-copy-fold';
      const summary=document.createElement('summary'),preview=document.createElement('span');preview.className='pf-copy-preview';
      const first=text.match(/^.*?[.!?。](?:\s|$)/)?.[0];preview.textContent=first&&first.length<100?first:text.slice(0,85)+'…';summary.append(preview);
      p.before(fold);fold.append(summary,p);p.classList.add('pf-copy-original');
    }
  }
  let suggestId=0;
  function prepareExerciseInputs(root=document){
    [...(root.matches?.('input[name="exercise_name"],#trainerRecordForm input[name="exercise"]')?[root]:[]),...root.querySelectorAll('input[name="exercise_name"],#trainerRecordForm input[name="exercise"]')].forEach(input=>{
      if(input.dataset.exerciseSuggest)return;input.dataset.exerciseSuggest='true';input.removeAttribute('list');input.autocomplete='off';
      const panel=document.createElement('div');panel.className='pf-exercise-suggestions';panel.id='pfExerciseSuggest'+(++suggestId);panel.hidden=true;panel.setAttribute('aria-label','운동 검색 결과');
      const head=input.closest('.class-exercise-entry-head');(head||input).after(panel);input.setAttribute('aria-controls',panel.id);let shown=8;
      const foundationRecordHint=()=>{let hint=panel.parentElement.querySelector('[data-foundation-for="'+panel.id+'"]');const item=(window.PACEFIT_FOUNDATION||[]).find(i=>i.name===input.value.trim());if(!item){hint?.remove();return;}if(!hint){hint=document.createElement('p');hint.className='class-entry-note';hint.dataset.foundationFor=panel.id;panel.after(hint);}hint.textContent=item.recordHint+' 밴드 등 외부 중량이 없으면 0kg으로 기록하세요.';};
      input.addEventListener('input',foundationRecordHint);input.addEventListener('change',foundationRecordHint);foundationRecordHint();
      const hide=()=>{panel.hidden=true;};
      function choose(name){input.value=name;hide();input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));hide();input.focus({preventScroll:true});input.blur();}
      function render(){const query=input.value.trim(),api=window.PacefitExerciseSearch;panel.replaceChildren();if(api.normalize(query).length<2){hide();return;}
        const names=[...new Set((window.PACEFIT_LIBRARY||[]).map(x=>x.name).filter(Boolean))];const matches=names.map(name=>({name,score:api.score(name,query)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'ko'));
        const title=document.createElement('small');title.textContent=matches.length?'비슷한 운동 '+matches.length+'개':'등록된 운동이 없어도 직접 입력할 수 있어요.';panel.append(title);
        for(const {name} of matches.slice(0,shown)){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>choose(name);panel.append(b);}
        if(matches.length>shown){const more=document.createElement('button');more.type='button';more.textContent='검색 결과 더 보기';more.onclick=()=>{shown+=16;render();};panel.append(more);}
        if(!names.includes(query)){const own=document.createElement('button');own.type='button';own.className='pf-exercise-custom';own.textContent='“'+query+'” 직접 입력으로 사용';own.onclick=()=>choose(query);panel.append(own);}
        panel.hidden=false;
      }
      input.addEventListener('input',e=>{if(e.isComposing)return;shown=8;render();});input.addEventListener('compositionend',()=>{shown=8;render();});input.addEventListener('focus',render);
      input.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();e.stopPropagation();}else if(e.key==='ArrowDown'&&!panel.hidden){e.preventDefault();panel.querySelector('button')?.focus();}});
      panel.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();input.focus({preventScroll:true});hide();}});

    });
  }
  document.addEventListener('pointerdown',e=>{document.querySelectorAll('.pf-exercise-suggestions:not([hidden])').forEach(panel=>{const input=document.querySelector('[aria-controls="'+panel.id+'"]');if(e.target!==input&&!panel.contains(e.target))panel.hidden=true;});});
  function unifyDiet(){
    const page=document.getElementById('dietPage');if(!page||page.dataset.unifiedDiet)return;page.dataset.unifiedDiet='true';
    const header=page.querySelector('.diet-header'),nav=document.createElement('nav');nav.className='pf-section-tabs';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','식단 화면');
    const panels={};for(const [key,label] of [['today','오늘 기록'],['plan','식단 계획'],['nutrition','목표·영양']]){const panel=document.createElement('section');panel.id='pfDietPanel-'+key;panel.className='pf-diet-panel';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','pfDietTab-'+key);panels[key]=panel;const b=document.createElement('button');b.type='button';b.id='pfDietTab-'+key;b.dataset.dietPanel=key;b.setAttribute('role','tab');b.setAttribute('aria-controls',panel.id);b.textContent=label;nav.append(b);page.append(panel);}
    header.after(nav);
    const move=(selector,panel)=>{const el=page.querySelector(selector);if(el)panel.append(el);};
    move('.diet-advice',panels.today);move('.diet-summary',panels.today);move('#dietMeals',panels.today);move('#dietStorageNote',panels.today);move('#weeklyDietPlan',panels.plan);move('.nutrition-targets',panels.nutrition);
    const note=page.querySelector('#dietDbStatus');if(note){const info=document.createElement('details');info.className='pf-nutrition-source';info.innerHTML='<summary>영양정보 기준 확인</summary>';note.before(info);info.append(note);}
    function select(key){for(const [id,panel] of Object.entries(panels)){panel.hidden=id!==key;const b=nav.querySelector('[data-diet-panel="'+id+'"]');b.setAttribute('aria-selected',String(id===key));b.tabIndex=id===key?0:-1;}if(key!=='today')panels[key].querySelector('details.pf-fold')?.setAttribute('open','');}
    nav.addEventListener('click',e=>{const b=e.target.closest('[data-diet-panel]');if(b)select(b.dataset.dietPanel);});
    nav.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const list=[...nav.querySelectorAll('button')],i=list.indexOf(document.activeElement),next=e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowRight'?1:-1)+list.length)%list.length;select(list[next].dataset.dietPanel);list[next].focus();});select('today');
    page.querySelector('.diet-header .eyebrow')?.remove();
    const intro=page.querySelector('.diet-header p');if(intro)intro.textContent='먹은 끼니부터 골라요. 음식과 분량을 남겨요.';
    const icon=document.createElement('img');icon.src='./assets/ui-refresh/nutrition.png';icon.alt='';icon.className='pf-page-mark';header.prepend(icon);
  }
  // Keep one task in view; move existing forms so their validation and handlers remain intact.
  function taskSheet(form,title,label){
    if(!form||form.closest('.pf-task-sheet'))return;
    const host=form.closest('.trainer-card');if(!host)return;
    const dialog=document.createElement('dialog');dialog.className='pf-task-sheet';dialog.setAttribute('aria-label',title);
    const head=document.createElement('header'),back=document.createElement('button'),heading=document.createElement('h3');
    back.type='button';back.textContent='‹ 돌아가기';heading.textContent=title;head.append(back,heading);
    const body=document.createElement('div');body.className='pf-task-body';body.append(form);dialog.append(head,body);
    const open=document.createElement('button');open.type='button';open.className='trainer-primary pf-task-open';open.textContent=label;open.setAttribute('aria-haspopup','dialog');
    host.replaceChildren(open,dialog);open.onclick=()=>dialog.showModal();back.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{if(open.isConnected)open.focus();});
  }
  function focusDiet(){
    const meals=document.getElementById('dietMeals');if(!meals)return;
    let nav=document.getElementById('pfMealPicker');
    if(!nav){nav=document.createElement('div');nav.id='pfMealPicker';nav.className='pf-meal-picker';nav.setAttribute('role','group');nav.setAttribute('aria-label','기록할 끼니');meals.before(nav);
      const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',hourCycle:'h23'}).format(new Date()));nav.dataset.selected=hour<10?'아침':hour<15?'점심':hour<21?'저녁':'간식';
      for(const name of ['아침','점심','저녁','간식']){const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.meal=name;nav.append(b);}
      nav.onclick=e=>{const b=e.target.closest('[data-meal]');if(b){nav.dataset.selected=b.dataset.meal;focusDiet();}};
    }
    const record=document.querySelector('.diet-header button');
    if(record&&!record.dataset.mealLinked){record.dataset.mealLinked='true';record.addEventListener('click',e=>{const card=[...meals.children].find(el=>el.querySelector('h3')?.textContent.trim()===nav.dataset.selected),button=card?.querySelector('button');if(button){e.preventDefault();e.stopImmediatePropagation();button.click();}},true);}
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.meal===nav.dataset.selected));
    for(const card of meals.children){const name=card.querySelector('h3')?.textContent.trim();if(name)card.hidden=name!==nav.dataset.selected;}
    const summary=document.querySelector('#pfDietPanel-today>.diet-summary');
    if(summary){const fold=document.createElement('details');fold.className='pf-nutrition-fold';fold.innerHTML='<summary>오늘 영양 요약 보기</summary>';meals.after(fold);fold.append(summary);}
    const form=document.getElementById('dietForm');
    if(form&&!form.querySelector('.pf-meal-options')){const note=document.getElementById('dietNote')?.closest('label'),photo=form.querySelector('.diet-disclosure');
      if(note&&photo){const fold=document.createElement('details');fold.className='pf-meal-options';fold.innerHTML='<summary>메모 · 사진 추가 (선택)</summary>';note.before(fold);let node=note;while(node&&!node.classList.contains('diet-dialog-actions')){const next=node.nextElementSibling;fold.append(node);node=next;}}
    }
  }
  function unifyTrainer(){
    const content=document.getElementById('trainerContent');if(!content)return;
    taskSheet(content.querySelector('#trainerNoticeForm'),'공지 작성','＋ 새 공지 작성');
    taskSheet(content.querySelector('#lessonSettingsForm'),'수업일지 설정','수업일지 구성 변경');
    const today=content.querySelector('.trainer-today-list');if(today&&!content.querySelector('.pf-workspace-timetable')){
      const card=[...content.children].find(el=>el.classList.contains('trainer-card')&&el.querySelector('#scheduleJumpDate'));
      if(card){const fold=document.createElement('details');fold.className='pf-workspace-timetable';fold.innerHTML='<summary><span>시간표 · 일정 관리</span><small>날짜별 조회와 수업 추가</small></summary>';card.before(fold);fold.append(card);const form=content.querySelector('#classScheduleForm')?.closest('details');if(form)fold.append(form);
        const add=document.createElement('button');add.type='button';add.className='trainer-primary pf-today-add';add.textContent='+ 수업 추가';today.append(add);add.onclick=()=>{fold.open=true;if(form)form.open=true;form?.scrollIntoView({block:'start',behavior:'smooth'});};
        const empty=today.querySelector('.trainer-empty');if(empty)empty.textContent='오늘 수업이 없어요. 수업 추가부터 시작하세요.';
      }
    }
    content.querySelectorAll('.tw-member').forEach(card=>{if(card.querySelector('.pf-member-avatar'))return;const name=card.querySelector('.tw-member-name');if(name){const icon=document.createElement('img');icon.className='pf-member-avatar';icon.src='./assets/ui-refresh/member.png';icon.alt='';name.prepend(icon);}});
  }
  function init(){
    const actions=document.querySelector('.topbar .top-right'),menu=document.querySelector('.pf-header-menu-items');
    if(actions&&menu){
      const notice=document.getElementById('journalNoticeButton');if(notice)menu.append(notice);
      for(const [id,label,tab] of [['pfMyClasses','내 수업','schedule'],['pfInboxButton','알림함','inbox'],['pfPreferences','알림·공유 설정','settings'],['pfHelpButton','도움말·문의','help']]){
        const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.onclick=()=>window.PacefitServices?.open(tab);menu.append(b);
      }
      menu.querySelectorAll('a').forEach(a=>{if(a.textContent.includes('이용 가이드'))a.remove();});
    }
    const tool=document.querySelector('.pose-launch'),parking=document.createElement('div');parking.hidden=true;parking.id='pfPoseToolParking';document.body.append(parking);if(tool)parking.append(tool);
    const body=document.getElementById('exerciseDialogBody'),title=document.getElementById('exerciseDialogTitle');
    function detailTool(){
      if(!tool||!body||body.contains(tool))return;
      const name=title?.textContent||'';
      const type=/스쿼트/.test(name)?'squat':/데드리프트/.test(name)?'deadlift':/런지/.test(name)?'lunge':/벤치프레스|벤치 프레스/.test(name)?'bench':/오버헤드 프레스/.test(name)?'overhead':null;
      body.querySelector('.pf-detail-tools')?.remove();parking.append(tool);
      if(!type)return;
      const fold=document.createElement('details');fold.className='pf-detail-tools';fold.innerHTML='<summary>선택 도구 · 카메라 자세 분석</summary>';body.append(fold);fold.append(tool);
      const b=document.getElementById('openPoseCheck');b.dataset.poseExercise=type;
    }
    document.addEventListener('click',event=>{const b=event.target.closest('#openPoseCheck');if(!b)return;const select=document.getElementById('poseExercise');if(select&&b.dataset.poseExercise){select.value=b.dataset.poseExercise;select.dispatchEvent(new Event('change',{bubbles:true}));}},true);
    if(body)new MutationObserver(detailTool).observe(body,{childList:true});
    const overview=document.querySelector('.workout-overview');if(overview){const tip=document.createElement('p');tip.className='pf-workout-guide';tip.textContent='할 운동부터 확인해요. 시작한 뒤 숫자를 눌러 무게와 횟수를 남겨요. 운동 목록은 중간에도 바꿔요.';overview.after(tip);}
    prepare();foldLongCopy();prepareExerciseInputs();unifyDiet();focusDiet();unifyTrainer();
    const observer=new MutationObserver(records=>{let diet=false,trainer=false;for(const r of records){
      if(r.target.nodeType===1&&r.target.closest('#dietMeals,#pfDietPanel-today,#dietForm'))diet=true;
      for(const node of r.addedNodes)if(node.nodeType===1){if(node.matches('img[src*="assets/ui-3d-web/"]'))prepare(node.parentElement);else prepare(node);foldLongCopy(node);prepareExerciseInputs(node);
        if(node.matches('#dietMeals,#dietForm,.diet-summary')||node.querySelector('#dietMeals,#dietForm,.diet-summary'))diet=true;
        if(node.matches('#trainerContent,#trainerNoticeForm,#lessonSettingsForm,.trainer-today-list,.tw-member')||node.querySelector('#trainerNoticeForm,#lessonSettingsForm,.trainer-today-list,.tw-member'))trainer=true;
      }
    }if(diet)focusDiet();if(trainer)unifyTrainer();});
    observer.observe(document.body,{childList:true,subtree:true});
    const trainerContent=document.getElementById('trainerContent');if(trainerContent)new MutationObserver(unifyTrainer).observe(trainerContent,{childList:true});
    let copyTimer;window.addEventListener('resize',()=>{clearTimeout(copyTimer);copyTimer=setTimeout(()=>foldLongCopy(),150);});
    let foldQueued=false;document.addEventListener('click',event=>{if(event.target.closest('.class-journal-form,.dc-form,.class-number-dialog,.class-number-backdrop,.pf-number-backdrop,.pf-select-backdrop')&&!event.target.closest('summary'))return;if(foldQueued)return;foldQueued=true;requestAnimationFrame(()=>{foldQueued=false;foldLongCopy();});});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* Profile choices: preserve existing values, validation and save handlers. */
(() => {
 'use strict';
 if(typeof document==='undefined')return;
 function initProfileChoices(){
  const backdrop=document.getElementById('profileBackdrop'),name=document.getElementById('profileName');
  if(!backdrop||!name||document.getElementById('pfProfileChoices'))return;
  const core=document.createElement('section');core.id='pfProfileChoices';core.className='pf-profile-choices';
  const header=document.createElement('header');header.innerHTML='<h3>운동 목표·경험</h3><p>지금 내게 맞는 항목부터 골라요. 나중에 바꿔도 돼요.</p>';core.append(header);
  const nameLabel=name.closest('label');nameLabel.before(core);core.append(nameLabel);
  const syncs=[];
  for(const [id,title,otherId] of [['profileGoalInput','운동 목표','goalOtherWrap'],['profileExperience','운동 경험','experienceOtherWrap'],['profileDays','주간 운동 목표',null]]){
   const select=document.getElementById(id);if(!select)continue;
   const source=select.closest('label');source.classList.add('pf-profile-source');select.classList.add('pf-native-select');core.append(source);
   const group=document.createElement('fieldset');group.className='pf-profile-choice-group'+(id==='profileDays'?' pf-profile-frequency':'');
   const legend=document.createElement('legend');legend.textContent=title;group.append(legend);
   const choices=document.createElement('div');choices.className='pf-profile-choice-options';group.append(choices);
   const pairs=[...select.options].filter(o=>!o.hidden&&!o.disabled).map(option=>{
    const button=document.createElement('button');button.type='button';button.className='pf-profile-choice';button.textContent=option.textContent;
    button.dataset.value=option.value;button.setAttribute('aria-pressed','false');choices.append(button);
    button.addEventListener('click',()=>{select.value=option.value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));sync();});
    return {button,option};
   });
   function sync(){for(const {button,option} of pairs){const pressed=String(select.value===option.value);if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);}const other=otherId&&document.getElementById(otherId);if(other)other.hidden=select.value!=='기타';}
   select.addEventListener('change',sync);syncs.push(sync);core.append(group);
   const other=otherId&&document.getElementById(otherId);if(other)core.append(other);
   sync();
  }
  const syncAll=()=>syncs.forEach(fn=>fn());
  new MutationObserver(syncAll).observe(backdrop,{attributes:true,attributeFilter:['class']});
  // openProfile populates native controls synchronously; class mutation syncs
  // the visual choices after hydration without writing any profile data.
  window.addEventListener('refit:session-ended',syncAll);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initProfileChoices);else initProfileChoices();
})();
/* Consolidated detail layouts; preserve original controls, handlers and form ownership. */
(() => {
  'use strict';
  if(typeof document==='undefined')return;
  function foldNodes(parent,nodes,title,className){
    nodes=nodes.filter(Boolean);if(!nodes.length)return null;
    const d=document.createElement('details');d.className=className;const s=document.createElement('summary');s.textContent=title;d.append(s);nodes[0].before(d);nodes.forEach(n=>d.append(n));return d;
  }
  function manual(){
    const old=document.getElementById('manualReps');if(!old||old.dataset.pfUnified)return;
    old.dataset.pfUnified='true';const legacy=old.closest('label');legacy.hidden=true;legacy.style.setProperty('display','none','important');
    const group=document.createElement('div');group.className='pf-number-grid';
    group.innerHTML='<label class="field"><span>세트 수</span><input id="pfManualSets" type="number" min="1" max="30" data-pf-number="sets" placeholder="세트 선택"></label><label class="field"><span>세트당 횟수</span><input id="pfManualReps" type="number" min="1" max="100" data-pf-number="reps" placeholder="횟수 선택"></label>';
    legacy.before(group);const a=group.querySelector('#pfManualSets'),b=group.querySelector('#pfManualReps');
    const sync=()=>{old.value=a.value&&b.value?a.value+'세트 × '+b.value+'회':'';old.dispatchEvent(new Event('input',{bubbles:true}));};a.addEventListener('input',sync);b.addEventListener('input',sync);
    const weight=document.getElementById('manualWeight');if(weight)weight.dataset.pfNumber='weight';
    const dialog=document.getElementById('dialogBackdrop');dialog.classList.add('pf-unified-editor');
    const close=document.createElement('button');close.type='button';close.className='pf-editor-close';close.textContent='×';close.setAttribute('aria-label','운동 기록 작성 닫기');close.onclick=()=>document.getElementById('cancelDialog').click();dialog.querySelector('h2').after(close);
    const note=document.getElementById('manualNote')?.closest('label'),quality=dialog.querySelector('.manual-quality');const extras=foldNodes(dialog,[note,quality],'메모·운동 상태 (선택)','pf-editor-options');if(!document.getElementById('manualEquipment')){const label=document.createElement('label');label.className='field';label.innerHTML='<span>기구 이름 (선택)</span><input id="manualEquipment" type="text" maxlength="80" placeholder="예: 가슴 프레스 A기구">';extras.append(label);}dialog.querySelectorAll('.voice-journal,.voice-workout-entry,.voice-journal-help').forEach(el=>extras.append(el));
    new MutationObserver(()=>{if(!dialog.classList.contains('open'))return;const m=old.value.match(/^(\d+)\s*(?:세트\s*)?[×x*]\s*(\d+)/i);a.value=m?.[1]||'';b.value=m?.[2]||'';}).observe(dialog,{attributes:true,attributeFilter:['class']});
  }
  function prepare(){
    manual();
    const manualExtras=document.querySelector('#dialogBackdrop .pf-editor-options');if(manualExtras)document.querySelectorAll('#dialogBackdrop .voice-journal,#dialogBackdrop .voice-journal-help').forEach(el=>{if(!manualExtras.contains(el))manualExtras.append(el);});
    document.querySelectorAll('#trainerRecordForm').forEach(form=>{if(form.dataset.pfUnified)return;form.dataset.pfUnified='true';form.closest('.pf-record-drawer')?.classList.add('pf-unified-editor');for(const [name,kind]of [['weight','weight'],['sets','sets'],['reps','reps']]){const input=form.querySelector('[name='+name+']');if(input)input.dataset.pfNumber=kind;}const note=form.querySelector('[name=note]')?.closest('label'),effort=form.querySelector('[name=effort]')?.closest('label');foldNodes(form,[effort,note],'난이도·메모 (선택)','pf-editor-options');});
    document.querySelectorAll('.tw-detail-main').forEach(main=>{if(main.dataset.pfUnified)return;main.dataset.pfUnified='true';main.closest('.tw-split')?.classList.add('pf-member-focused');const nodes=['trainerNewPlan','trainerNewLog','openTrainerPeriodReport'].map(id=>main.querySelector('#'+id));foldNodes(main,nodes,'운동 제안·대리 기록·리포트','pf-member-tools');});
    const body=document.getElementById('bodyRecordsPanel');if(body&&!body.closest('.pf-body-records-fold')){const d=document.createElement('details');d.className='pf-body-records-fold';d.innerHTML='<summary>날짜별 신체 기록·검사표 관리</summary>';body.before(d);d.append(body);}
    document.querySelectorAll('.pf-review-item').forEach(card=>{if(card.querySelector('.pf-exercise-tools'))return;const nodes=[...card.querySelectorAll('[data-review-up],[data-review-down],[data-review-remove]')];foldNodes(card,nodes,'순서·목록 편집','pf-exercise-tools');});
  }
  let pending=false;
  function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;prepare();});}
  function init(){prepare();const selector='#dialogBackdrop,#trainerRecordForm,.tw-detail-main,#bodyRecordsPanel,.pf-review-item';new MutationObserver(records=>{if(records.some(r=>r.target.nodeType===1&&r.target.matches(selector)||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches(selector)||n.querySelector(selector)))))queue();}).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
