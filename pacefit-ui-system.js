/* PACEFIT action semantics, scoped mount work and optional device feedback. */
(function(root,factory){'use strict';const kit=factory();if(typeof module==='object'&&module.exports)module.exports=kit;if(root.document)kit.mount(root);})(typeof window==='undefined'?globalThis:window,function(){'use strict';
 const RULES={
  danger:'[data-diet-remove],[data-remove-exercise],[data-remove-set],[data-review-remove],[data-delete-media],[data-cancel-session],#dietDeleteServer,.diet-entry-remove',
  primary:'#saveProfile,#saveManual,#saveWorkout,#dietSave,#dietPlanSave,.diet-plan-server-save,.pf-flow-primary,.pf-focus-start,.pf-focus-complete,.pf-number-apply,[data-flow-save],.si-confirm,.dbo-apply,[data-apply],[data-save],.pf-result-record,button[type=submit]',
  quiet:'#appBackButton,#closeProfileDialog,#cancelDialog,#skipProfile,.pf-editor-close,.pose-close,.trainer-close,[data-close],[data-result-close],.lj-close,.dc-close,.pf-help-button',
  secondary:'.trainer-primary,.dc-primary,.diet-primary,#editProfile,#addLog,#exportWorkoutImage,#openScheduleImport,#trainerDirectRegister,#trainerInviteShortcut,#trainerIntakeInbox,.pf-today-add,.diet-add-meal,[data-diet-open],[data-review-detail],[data-review-swap],[data-review-goal],[data-plan-search-button],[data-ink-open]',
  choice:'.pf-profile-choice,.part-pill,.area-pick,[data-focus-effort],[data-diet-panel],.add-part-chips button,.tw-group-tabs button,.pf-section-tabs button,.pf-meal-picker button'
 };
 const ICONS={back:'#appBackButton',close:'.schedule-import>header>button,.dbo-dialog>header>[data-close],#closeProfileDialog,#cancelDialog,.pf-editor-close,.pose-close,.lj-close,.dc-close,[data-result-close]',search:'[data-plan-search-button]',edit:'[data-plan-edit]',remove:'[data-diet-remove],[data-remove-exercise],[data-remove-set],[data-review-remove],[data-delete-media]'};
 const CONTROL='button,summary,a[role=button]';
 const role=node=>{for(const k of ['danger','choice','primary','quiet','secondary'])if(node.matches(RULES[k]))return k;return null;};
 function createHaptics({storage,nav,isVisible=()=>true,clock=()=>Date.now()}){
  const key='pacefit-ui-haptics-v1';let last=-Infinity;
  const supported=()=>typeof nav?.vibrate==='function';
  const enabled=()=>{try{return supported()&&storage.getItem(key)==='on';}catch{return false;}};
  const set=value=>{if(value&&!supported())return false;try{storage.setItem(key,value?'on':'off');return true;}catch{return false;}};
  const pulse=()=>{if(!enabled()||!isVisible()||nav.userActivation?.hasBeenActive===false)return false;const now=clock();if(now-last<600)return false;last=now;try{return nav.vibrate(12)!==false;}catch{return false;}};
  return{supported,enabled,set,pulse};
 }
 function mount(w){if(w.PacefitUI)return w.PacefitUI;const d=w.document,tokens=new WeakMap(),trackedForms=new WeakMap(),activeTokens=new Set();let epoch=0;
  const haptics=createHaptics({storage:{getItem:k=>w.localStorage.getItem(k),setItem:(k,v)=>w.localStorage.setItem(k,v)},nav:w.navigator,isVisible:()=>!d.hidden});
  function busy(button,{label='저장 중…',ownDisabled=true}={}){
   if(!button)return()=>{};if(tokens.has(button))return tokens.get(button).release;
   const old={disabled:button.disabled,label:button.getAttribute('aria-label'),busy:button.getAttribute('aria-busy'),minWidth:button.style.minWidth};
   const width=button.getBoundingClientRect().width;
   const token={button,ownDisabled,epoch,release:null};
   token.release=()=>{if(tokens.get(button)!==token)return;tokens.delete(button);activeTokens.delete(token);button.classList.remove('pf-action-busy');delete button.dataset.pfBusyLabel;if(old.label==null)button.removeAttribute('aria-label');else button.setAttribute('aria-label',old.label);if(old.busy==null)button.removeAttribute('aria-busy');else button.setAttribute('aria-busy',old.busy);button.style.minWidth=old.minWidth;if(ownDisabled)button.disabled=old.disabled;};
   tokens.set(button,token);activeTokens.add(token);if(width>0)button.style.minWidth='min('+width+'px, 100%)';button.dataset.pfBusyLabel=label;button.setAttribute('aria-label',label);button.setAttribute('aria-busy','true');button.classList.add('pf-action-busy');if(ownDisabled)button.disabled=true;return token.release;
  }
  function feedback(host,message,kind='success'){
   if(!host?.isConnected)return;let box=host.querySelector(':scope > .pf-ui-feedback');if(!box){box=d.createElement('p');box.className='pf-ui-feedback';host.append(box);}box.dataset.kind=kind;box.setAttribute('role',kind==='error'?'alert':'status');box.textContent=message;box.hidden=false;
   if(kind==='success')haptics.pulse();return box;
  }
  let successBox=null,successTimer=null;
  function success(message='저장했어요'){
   if(d.hidden)return;w.clearTimeout(successTimer);if(successBox)successBox.remove();
   const box=d.createElement('div');successBox=box;box.className='pf-success-impact';box.setAttribute('role','status');box.setAttribute('aria-live','polite');
   const check=d.createElement('span');check.className='pf-success-check';check.setAttribute('aria-hidden','true');check.textContent='✓';const text=d.createElement('strong');text.textContent=message;box.append(check,text);
   if(typeof box.showPopover==='function'){box.setAttribute('popover','manual');d.body.append(box);try{box.showPopover();}catch{box.removeAttribute('popover');(d.querySelector('dialog[open]')||d.body).append(box);}}
   else (d.querySelector('dialog[open]')||d.body).append(box);
   haptics.pulse();successTimer=w.setTimeout(()=>{box.remove();if(successBox===box)successBox=null;},1900);return box;
  }
  function stamp(node){if(!node.matches)return;const k=role(node);if(k&&node.dataset.pfAction!==k)node.dataset.pfAction=k;
   for(const [icon,selector]of Object.entries(ICONS))if(node.matches(selector)){if(node.dataset.pfIcon!==icon)node.dataset.pfIcon=icon;break;}
   // Only fixed product control labels; saved member text is never rewritten.
   if(node.id==="appBackButton" && node.textContent.trim()==="← 뒤로")node.textContent="뒤로";
   if(node.matches('button[aria-label$="닫기"]')&&!node.dataset.pfIcon){node.dataset.pfIcon='close';node.dataset.pfAction='quiet';}
   if(node.dataset.pfIcon==='close'&&node.textContent.trim()==='×'&&!node.children.length){if(!node.getAttribute('aria-label'))node.setAttribute('aria-label','닫기');node.textContent='';}
  }
  function controls(scope){if(scope.matches?.(CONTROL))stamp(scope);scope.querySelectorAll?.(CONTROL).forEach(stamp);}
  function settings(){let panel=d.getElementById('pfUISettings');if(panel){panel.showModal();return;}panel=d.createElement('dialog');panel.id='pfUISettings';panel.setAttribute('aria-label','화면·진동 설정');panel.innerHTML='<header><h2>화면·진동 설정</h2><button type="button" aria-label="화면·진동 설정 닫기" data-close>닫기</button></header><label class="pf-haptic-option"><input type="checkbox" data-haptic-choice> 지원 기기에서 완료 진동 사용</label><p data-haptic-help></p><button type="button" data-haptic-test>진동 시험</button><p class="pf-ui-feedback" role="status" data-kind="info">진동은 세트 완료·저장 성공 때만 짧게 한 번 울려요. 강도는 기기 설정에 따라 달라요.</p>';
   const input=panel.querySelector('[data-haptic-choice]'),test=panel.querySelector('[data-haptic-test]'),help=panel.querySelector('[data-haptic-help]');input.checked=haptics.enabled();input.disabled=!haptics.supported();test.disabled=!input.checked||!haptics.supported();help.textContent=haptics.supported()?'처음에는 꺼져 있어요. 켜도 기기·운영체제 설정에 따라 진동하지 않을 수 있어요.':'이 브라우저에서는 진동을 사용할 수 없어요. 화면의 완료 표시로 알려드려요.';
   input.onchange=()=>{if(!haptics.set(input.checked)){input.checked=haptics.enabled();feedback(panel,'기기에 설정을 저장하지 못했어요.','error');}test.disabled=!input.checked||!haptics.supported();};test.onclick=()=>{if(!haptics.pulse())feedback(panel,'기기 설정에 따라 진동하지 않을 수 있어요.','info');};panel.querySelector('[data-close]').onclick=()=>panel.close();panel.addEventListener('close',()=>panel.remove(),{once:true});d.body.append(panel);controls(panel);panel.showModal();panel.querySelector('[data-close]').focus();
  }
  function settingsEntry(scope){const selectors='.pf-header-menu-items,.trainer-settings-links';const hosts=[...(scope.matches?.(selectors)?[scope]:[]),...scope.querySelectorAll?.(selectors)||[]];for(const host of hosts){if(host.querySelector('[data-pf-ui-settings]'))continue;const b=d.createElement('button');b.type='button';b.dataset.pfUiSettings='';b.dataset.pfAction='quiet';b.textContent='화면·진동 설정';b.onclick=settings;host.append(b);}}
  const queue=new Set();let queued=false;
  function flush(){queued=false;for(const n of queue){if(n.isConnected){controls(n);settingsEntry(n);}}queue.clear();for(const t of [...activeTokens])if(!t.button.isConnected)t.release();}
  function added(node){if(node.nodeType!==1)return;const s=CONTROL+',.pf-header-menu-items,.trainer-settings-links';if(!node.matches(s)&&!node.querySelector(s))return;queue.add(node);if(!queued){queued=true;w.queueMicrotask(flush);}}
  let lastView=d.body?.dataset.view,trainerPage=null;
  function navStart(next,from){if(next===from)return;d.body.dataset.pfDirection='forward';}
  function init(){controls(d);settingsEntry(d);
   new w.MutationObserver(records=>{for(const r of records){if(r.type==='attributes'){
      const b=r.target;if(r.attributeName==='disabled'&&b.matches?.('button')){const t=tokens.get(b);if(!b.disabled&&t&&!t.ownDisabled)t.release();else if(b.disabled&&!t&&b.form&&trackedForms.get(b.form)===b)busy(b,{ownDisabled:false});}
      continue;
     }r.addedNodes.forEach(added);}for(const t of [...activeTokens])if(!t.button.isConnected)t.release();}).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']});
   d.addEventListener('submit',event=>{const form=event.target;if(!form.matches?.('form'))return;const previous=trackedForms.get(form);if(previous&&tokens.has(previous)&&previous.disabled){event.preventDefault();event.stopImmediatePropagation();return;}const b=event.submitter||form.querySelector('button[type=submit]');if(!b)return;trackedForms.set(form,b);const owner=epoch;w.queueMicrotask(()=>{if(owner!==epoch||!b.isConnected||!b.disabled||tokens.has(b))return;busy(b,{ownDisabled:false});});},true);
   d.addEventListener('click',event=>{const b=event.target.closest?.('.pf-bottom-nav button,.trainer-bottom-nav button');if(!b)return;if(b.closest('.trainer-bottom-nav')){const next=b.dataset.bottomTrainer;if(next&&next!==trainerPage){trainerPage=next;w.requestAnimationFrame(()=>{const p=d.querySelector('.trainer-panel');if(p)p.scrollTop=0;});}}},true);
   w.addEventListener('pacefit:view-changed',event=>{const next=event.detail?.view;navStart(next,lastView);lastView=next;});
   w.addEventListener('refit:session-ended',()=>{epoch++;w.clearTimeout(successTimer);successBox?.remove();successBox=null;for(const t of [...activeTokens])t.release();d.getElementById('pfUISettings')?.close();queue.clear();});
   w.addEventListener('pacefit:workout-saved',()=>success('운동 기록을 저장했어요'));
  }
  const api={busy,feedback,success,haptic:()=>haptics.pulse(),openSettings:settings};w.PacefitUI=api;if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();return api;
 }
 return{RULES,role,createHaptics,mount};
});
