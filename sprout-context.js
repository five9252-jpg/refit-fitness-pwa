/* Small, deterministic tips. Preferences contain topic flags only; no workout data. */

(function(root){'use strict';

 const topics=['conditions','completion','save-local','save-server','save-conflict'];

 function prefs(v){return {disabled:v?.disabled===true,seen:topics.filter(k=>Array.isArray(v?.seen)&&v.seen.includes(k)),muted:topics.filter(k=>Array.isArray(v?.muted)&&v.muted.includes(k))};}

 function completion(log,logs){

  const generic='오늘 기록을 남겼어요. 다음 운동 때 비교해요.';

  if(!log?.loggedAt||!Number.isFinite(Date.parse(log.loggedAt)))return generic;

  const valid=i=>Array.isArray(i.setDetails)&&i.setDetails.length&&i.setDetails.every(s=>s.weight!=null&&s.weight!==''&&Number.isFinite(Number(s.weight))&&Number(s.weight)>=0&&Number.isInteger(Number(s.reps))&&Number(s.reps)>0);

  const history=(logs||[]).filter(l=>l.id!==log.id&&l.loggedAt&&Date.parse(l.loggedAt)<Date.parse(log.loggedAt)).sort((a,b)=>Date.parse(b.loggedAt)-Date.parse(a.loggedAt));

  for(const item of log.items||[]){if(!item.equipment||!valid(item)||/어시스트|보조|캐리|균형/.test(item.name||''))continue;const prior=history.map(l=>(l.items||[]).find(i=>i.name===item.name&&i.equipment===item.equipment)).find(Boolean);if(!prior||!valid(prior)||prior.setDetails.length!==item.setDetails.length)continue;

   if(!item.setDetails.every((s,i)=>Number(s.weight)===Number(prior.setDetails[i].weight)))continue;

   const delta=item.setDetails.reduce((n,s)=>n+Number(s.reps),0)-prior.setDetails.reduce((n,s)=>n+Number(s.reps),0);

   if(delta>0)return `${item.name} · 같은 장비·무게·세트 수에서 지난 기록보다 총 ${delta}회 더 기록했어요.`;

  }return generic;

 }

 const rules={prefs,completion,topics};if(typeof module!=='undefined')module.exports=rules;root.PacefitSproutRules=rules;

})(typeof window==='undefined'?globalThis:window);



(function(root){'use strict';if(!root.document)return;

 const R=root.PacefitSproutRules,memory=new Map();let owner='',pending=null,queued=false,sequence=0;

 const who=()=>root.RefitAccountSession?.user?.id||'local-device';

 const storageKey=id=>'pacefit-sprout-context-v1:'+encodeURIComponent(id);

 function read(){const id=who();if(memory.has(id))return memory.get(id);let value;try{value=JSON.parse(localStorage.getItem(storageKey(id))||'null');}catch{}value=R.prefs(value);memory.set(id,value);return value;}

 function write(value){memory.set(who(),R.prefs(value));try{localStorage.setItem(storageKey(who()),JSON.stringify(R.prefs(value)));}catch{/* Advice still works without preference storage. */}}

 const visible=node=>!!node?.isConnected&&!!node.getClientRects().length&&!node.closest('[hidden]');

 function clear(){document.querySelectorAll('.pf-sprout-context').forEach(x=>x.remove());}

 function settings(){

  document.getElementById('pfSproutSettings')?.close();const d=document.createElement('dialog');d.id='pfSproutSettings';d.className='pt-sheet-dialog';d.setAttribute('aria-label','새싹이 안내 설정');const body=document.createElement('div');body.className='pt-sheet-body';

  body.innerHTML='<h2>새싹이 안내</h2><p>필요할 때 다음 할 일을 짚어줘요. 운동하는 동안에는 일반 안내를 띄우지 않아요.</p><label><input type="checkbox" data-enabled>새싹이 상황별 안내 사용</label><p>로딩 표시와 필수 오류 안내는 이 설정과 별개예요.</p><button type="button" data-reset>상황별 안내 다시 보기</button><button type="button" data-close>닫기</button><p role="status" data-setting-status></p>';

  const id=who();body.querySelector('[data-enabled]').checked=!read().disabled;body.querySelector('[data-enabled]').onchange=e=>{if(id!==who())return;write({...read(),disabled:!e.target.checked});if(!e.target.checked)clear();body.querySelector('[data-setting-status]').textContent=e.target.checked?'안내를 켰어요.':'안내를 껐어요.';};body.querySelector('[data-reset]').onclick=()=>{if(id!==who())return;write({disabled:false,seen:[],muted:[]});body.querySelector('[data-enabled]').checked=true;clear();body.querySelector('[data-setting-status]').textContent='다음에 해당 화면을 열면 첫 안내를 다시 보여드려요.';};body.querySelector('[data-close]').onclick=()=>d.close();d.append(body);document.body.append(d);d.addEventListener('close',()=>{d.remove();schedule();},{once:true});d.showModal();

 }

 function card({key,target,message,detail='',once=true,action}){

  const p=read();if(p.disabled||p.muted.includes(key)||!visible(target)||document.getElementById('pfSproutSettings'))return;

  if(document.querySelector('.pf-sprout-context[data-topic="'+key+'"]'))return;

  if(once&&p.seen.includes(key))return;clear();const node=document.createElement('aside');node.className='pf-sprout-context';node.dataset.topic=key;node.setAttribute('aria-label','새싹이 안내');node.innerHTML='<img src="./assets/mascot/sprout-loading.png" width="52" height="52" alt="새싹이"><div class="pf-sprout-copy"><strong>새싹이 코치</strong><p role="status" data-message></p><details hidden><summary>자세히 보기</summary><p data-detail></p></details><button type="button" data-action hidden></button><div class="pf-sprout-options"><button type="button" data-mute>이 안내 그만 보기</button><button type="button" data-settings>안내 설정</button></div></div><button type="button" class="pf-sprout-close" data-dismiss aria-label="새싹이 안내 닫기">×</button>';

  if(key.startsWith('save-')){node.setAttribute('aria-label','저장 상태 안내');node.querySelector('strong').textContent='저장 상태';}

  node.querySelector('[data-message]').textContent=message;if(detail){node.querySelector('details').hidden=false;node.querySelector('[data-detail]').textContent=detail;}

  function dismiss(){node.remove();if(key.startsWith('save-')&&pending?.scope===key.slice(5))pending=null;}

  node.querySelector('[data-dismiss]').onclick=dismiss;node.querySelector('[data-mute]').onclick=()=>{write({...read(),muted:[...read().muted,key]});dismiss();};node.querySelector('[data-settings]').onclick=settings;

  if(action){const b=node.querySelector('[data-action]');b.hidden=false;b.textContent=action.label;b.onclick=action.run;}

  if(key==='completion'){node.classList.add('pf-sprout-compact');const options=node.querySelector('.pf-sprout-options'),fold=document.createElement('details'),label=document.createElement('summary');label.textContent='이 안내 설정';fold.append(label,options);node.querySelector('.pf-sprout-copy').append(fold);target.append(node);}else if(target.id==='pfWorkoutResult')target.querySelector('header').after(node);else target.prepend(node);

  if(once)write({...read(),seen:[...read().seen,key]});

 }

 function render(){queued=false;const id=who();if(owner!==id){clear();pending=null;document.getElementById('pfSproutSettings')?.close();owner=id;}

  document.querySelectorAll('.pf-sprout-context').forEach(n=>{if(!visible(n.parentElement))n.remove();});

  const active=[...document.querySelectorAll('dialog[open]')].at(-1),account=document.getElementById('accountGate');if((account&&!account.hidden)||document.querySelector('.role-entry:not([hidden])')?.getClientRects().length)return;

  if(pending){const target=active?.querySelector('.pt-sheet-body')||active||([...document.querySelectorAll('.pf-focus-flow')].find(visible))||([...document.querySelectorAll('.pf-focus-controls')].find(visible))||document.getElementById('workoutCard');

   const descriptions={local:'기기에 저장하지 못했어요. 저장 공간을 확인한 뒤 다시 저장하세요.',server:'기기에는 저장됐어요. 서버 저장은 실패했으니 연결과 계정의 저장 상태를 확인하세요.',conflict:'다른 기기에서 기록이 바뀌었어요. 계정의 서버 기록과 입력 내용을 먼저 비교하세요.'};

   card({key:'save-'+pending.scope,target,message:descriptions[pending.scope]||descriptions.local,once:false,detail:'자동으로 다시 저장하거나 기존 기록을 덮어쓰지 않아요. 화면에 표시된 저장·오류 안내를 함께 확인해주세요.'});return;

  }

  if(active||document.body.classList.contains('pf-workout-session'))return;

  const panel=document.querySelector('.pf-recommend-settings'),target=panel?.closest('.home-parts');

  if(visible(target)&&document.body.dataset.view==='part-select')card({key:'conditions',target,message:'오늘 쓸 시간과 장비부터 골라요.',detail:'오늘 쓸 조건만 골라요. 가볍게 할 날인지, 불편한 부위가 있는지도 표시해요.',action:{label:'시간·장비 고르기',run:()=>{panel.open=true;panel.scrollIntoView({block:'nearest',behavior:'smooth'});}}});

 }

 function schedule(){if(queued)return;queued=true;requestAnimationFrame(render);}

 function failure(scope='local'){if(!['local','server','conflict'].includes(scope))scope='local';pending={scope,id:++sequence};schedule();}

 function completed(logId){const state=root.RefitAccountBridge?.getState(),log=state?.logs?.find(x=>x.id===logId),target=document.querySelector('#pfPersonalReport .pt-sheet-body')||document.getElementById('pfWorkoutResult');if(log&&target)card({key:'completion',target,message:R.completion(log,state.logs),detail:'변화는 저장된 기록끼리 비교한 내용이에요. 운동 조건과 컨디션에 따라 달라질 수 있어요.'});}

 const original=root.PacefitShowWorkoutSummary;if(original)root.PacefitShowWorkoutSummary=function(logId){const result=original.apply(this,arguments);if(result)completed(logId);return result;};

 if(root.PacefitPTSheet?.personal){const originalPersonal=root.PacefitPTSheet.personal;root.PacefitPTSheet.personal=function(logId){const id=who(),result=originalPersonal.apply(this,arguments);Promise.resolve(result).then(ok=>{if(ok&&id===who())completed(logId);}).catch(()=>{});return result;};}

 root.addEventListener('pacefit:save-failed',e=>failure(e.detail?.scope));

 root.addEventListener('pacefit:cloud-saved',()=>{if(pending?.scope==='server'){pending=null;document.querySelector('.pf-sprout-context[data-topic="save-server"]')?.remove();}});

 function reset(){clear();pending=null;owner=who();document.getElementById('pfSproutSettings')?.close();schedule();}

 root.addEventListener('refit:session-ended',reset);root.addEventListener('refit:session-ready',reset);

 const button=document.createElement('button');button.type='button';button.className='pf-sprout-settings-link';button.textContent='새싹이 안내 설정';button.onclick=settings;document.querySelector('.pf-recommend-settings')?.append(button);

 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-view','class','hidden','open']});

 root.PacefitSproutContext={settings,failure};owner=who();schedule();

})(typeof window==='undefined'?globalThis:window);


/* Load illustrated onboarding only after a role choice or explicit help action. */
(function(root){'use strict';if(!root.document)return;let loading=null,serial=0;const doc=root.document;
 function load(){if(root.PacefitSproutGuide&&doc.getElementById('pfIllustratedGuideCSS')?.sheet)return Promise.resolve(root.PacefitSproutGuide);if(loading)return loading;
  let css=doc.getElementById('pfIllustratedGuideCSS');
  const cssReady=new Promise((resolve,reject)=>{if(css?.sheet)return resolve();if(!css){css=doc.createElement('link');css.id='pfIllustratedGuideCSS';css.rel='stylesheet';css.href='./sprout-guide.css?v=20261223-role-v2';}css.onload=resolve;css.onerror=()=>{css.remove();reject(new Error('안내 화면을 불러오지 못했어요. 다시 눌러주세요.'));};if(!css.isConnected)doc.head.append(css);});
  const scriptReady=root.PacefitSproutGuide?Promise.resolve(root.PacefitSproutGuide):new Promise((resolve,reject)=>{doc.getElementById('pfIllustratedGuideScript')?.remove();const script=doc.createElement('script');script.id='pfIllustratedGuideScript';script.src='./sprout-guide.js?v=20261223-role-v2';script.onload=()=>root.PacefitSproutGuide?resolve(root.PacefitSproutGuide):reject(new Error('안내 준비 실패'));script.onerror=()=>reject(new Error('안내를 불러오지 못했어요. 연결을 확인하고 다시 눌러주세요.'));doc.head.append(script);});
  loading=Promise.all([cssReady,scriptReady]).then(([,api])=>api).catch(e=>{loading=null;throw e;});return loading;
 }
 root.PacefitOpenSproutGuide=(role,options={})=>{const id=root.RefitAccountSession?.user?.id,ticket=++serial;return load().then(api=>{if(ticket!==serial||!id||root.RefitAccountSession?.user?.id!==id)return false;return options.automatic?api.request(role):api.open(role);});};
 doc.addEventListener('click',e=>{const button=e.target.closest?.('#enterPersonal,#enterTrainer');if(!button)return;const role=button.id==='enterTrainer'?'trainer':'personal';queueMicrotask(()=>root.PacefitOpenSproutGuide(role,{automatic:true}).catch(()=>{}));});
 root.addEventListener('refit:session-ended',()=>{serial++;root.PacefitSproutGuide?.cancelPending();});
})(typeof window==='undefined'?globalThis:window);
