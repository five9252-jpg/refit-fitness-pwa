/* Exercise matching is shared by trainer autocomplete and personal exercise search. */
((root)=>{
  const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ko-KR').replace(/[^\p{L}\p{N}]/gu,'');
  function score(name,query){const a=normalize(name),b=normalize(query);if(!b)return 1;if(b.length<2)return 0;if(a===b)return 1000;if(a.includes(b))return 800+(a.startsWith(b)?50:0)-Math.min(30,a.length-b.length);const grams=new Set(Array.from({length:Math.max(0,b.length-1)},(_,i)=>b.slice(i,i+2)));const pairs=[...grams].filter(g=>a.includes(g)).length;const overlap=[...new Set(b)].filter(c=>a.includes(c)).length;return overlap>=2&&overlap===new Set(b).size?650+pairs*2:pairs?400+pairs*10:overlap>=2?100+overlap:0;}
  root.PacefitExerciseSearch={normalize,score,matches:(name,query)=>score(name,query)>0};
})(typeof window==='undefined'?globalThis:window);
/* Shared navigation, contextual tools and dismissible product guidance. */
(() => {
  'use strict';
  if(typeof document==='undefined')return;
  const imageMap={'journal.png':'schedule.png','profile.png':'member.png','workout-start.png':'settings.png','workout-log.png':'workout.png','nutrition.png':'nutrition.png','body-area.png':'body-area.png'};
  function prepare(root=document){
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
      if(p.closest('.pf-copy-fold,.pf-product-tip,summary,label,[role=alert],[role=status],.trainer-error,.ps-error,.account-error,.pose-disclaimer,.diet-consent,.trainer-permission-choice,.dc-check,.ot-consent')||p.querySelector('button,input,a,textarea')||p.hidden)continue;
      const text=p.textContent.trim(),style=getComputedStyle(p),height=p.getBoundingClientRect().height,line=parseFloat(style.lineHeight)||parseFloat(style.fontSize)*1.6;
      if(text.length<60||height<line*2.9||/동의|개인정보|전송|권한|통증|의료|주의|삭제|저장하지 못|오류/.test(text))continue;
      const fold=document.createElement('details');fold.className='pf-copy-fold';
      const summary=document.createElement('summary'),preview=document.createElement('span');preview.className='pf-copy-preview';
      const first=text.match(/^.*?[.!?。](?:\s|$)/)?.[0];preview.textContent=first&&first.length<100?first:text.slice(0,85)+'…';summary.append(preview);
      p.before(fold);fold.append(summary,p);p.classList.add('pf-copy-original');
    }
  }
  let suggestId=0;
  function prepareExerciseInputs(root=document){
    root.querySelectorAll('input[name="exercise_name"],#trainerRecordForm input[name="exercise"]').forEach(input=>{
      if(input.dataset.exerciseSuggest)return;input.dataset.exerciseSuggest='true';input.removeAttribute('list');input.autocomplete='off';
      const panel=document.createElement('div');panel.className='pf-exercise-suggestions';panel.id='pfExerciseSuggest'+(++suggestId);panel.hidden=true;panel.setAttribute('aria-label','운동 검색 결과');
      const head=input.closest('.class-exercise-entry-head');(head||input).after(panel);input.setAttribute('aria-controls',panel.id);let shown=8;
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
    const overview=document.querySelector('.workout-overview');if(overview){const tip=document.createElement('p');tip.className='pf-workout-guide';tip.textContent='운동 목록을 확인하고 시작하세요. 무게와 횟수는 숫자를 눌러 입력하며, 운동 중에도 목록을 수정할 수 있어요.';overview.after(tip);}
    prepare();foldLongCopy();prepareExerciseInputs();
    const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1){if(node.matches('img[src*="assets/ui-3d-web/"]'))prepare(node.parentElement);else prepare(node);foldLongCopy(node);prepareExerciseInputs(node);}});
    observer.observe(document.body,{childList:true,subtree:true});
    let copyTimer;window.addEventListener('resize',()=>{clearTimeout(copyTimer);copyTimer=setTimeout(()=>foldLongCopy(),150);});
    document.addEventListener('click',()=>requestAnimationFrame(()=>foldLongCopy()));
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
