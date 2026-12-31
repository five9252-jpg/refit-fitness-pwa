/* Account-scoped, device-only recovery. Never restore consent or file inputs. */
(()=>{
 const bindings=new WeakMap(), pending=new Set(), routes=new Map();
 const owner=()=>window.RefitAccountSession?.user?.id;
 const prefix=id=>'pacefit:editor-draft:v1:'+id+':';
 const fields=root=>Array.from(root.querySelectorAll('input,textarea,select')).filter(el=>
   !['file','password','hidden','button','submit'].includes(el.type)&&!(/consent/i.test(el.id))&&
   (el.id||el.name||Array.from(el.attributes).some(a=>a.name.startsWith('data-'))));
 function signature(el){return el.id||el.name||Array.from(el.attributes).find(a=>a.name.startsWith('data-'))?.name;}
 function remember(b,el){
   const key=signature(el);if(!key)return;
   if(b.lastField!==el){b.lastField=el;b.focus=[key,fields(b.root).filter(other=>signature(other)===key).indexOf(el),null];}
   if(b.focus)b.focus[2]=el.selectionStart;
 }
 function capture(root){const counts=new Map();return fields(root).map(el=>{
   const key=signature(el),index=counts.get(key)||0;counts.set(key,index+1);
   return [key,index,el.type==='checkbox'||el.type==='radio'?el.checked:el.value];
 });}
 function target(root,key,index){return fields(root).filter(el=>signature(el)===key)[index];}
 function flush(b){
   clearTimeout(b.timer);pending.delete(b);
   if(!b.dirty||!b.id||b.id!==owner()||!b.root.isConnected)return;
   try{
     const data={route:b.route,meta:b.meta,extra:b.extra?.(),fields:capture(b.root),focus:b.focus,at:Date.now()};
     localStorage.setItem(prefix(b.id)+b.key,JSON.stringify(data));b.dirty=false;
   }catch{window.toast?.('이 기기에 임시저장할 공간이 부족해요. 작성 화면에서 기록을 저장해 주세요.');}
 }
 function watch(root,route,key,meta={},extra){
   const prior=bindings.get(root);if(prior){clearTimeout(prior.timer);pending.delete(prior);}
   const b={root,route,key,meta,extra,id:owner(),dirty:false};bindings.set(root,b);return b;
 }
 function find(el){for(let node=el;node;node=node.parentElement){const b=bindings.get(node);if(b)return b;}}
 function mark(el){const b=find(el);if(!b||!owner()||b.id!==owner())return;
   b.dirty=true;pending.add(b);clearTimeout(b.timer);b.timer=setTimeout(()=>flush(b),240);
 }
 for(const event of ['input','change'])document.addEventListener(event,e=>mark(e.target));
 document.addEventListener('focusin',e=>{const b=find(e.target);if(b&&e.target.matches('input,textarea,select')){remember(b,e.target);if(b.dirty||b.hasInput)mark(e.target);}});
 document.addEventListener('input',e=>{const b=find(e.target);if(b){b.hasInput=true;remember(b,e.target);}},true);
 document.addEventListener('click',e=>{
   const b=find(e.target);if(!b||!e.target.closest('button'))return;
   if(e.target.closest('[data-add-set],[data-add-exercise],[data-remove-set],[data-remove-exercise],[data-copy-last-set],#dietAddFood,[data-draft-remove],.set-add,.pf-focus-start,[data-flow-action]'))mark(b.root);
 });
 const flushAll=()=>[...pending].forEach(flush);
 window.addEventListener('pagehide',flushAll);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flushAll();});
 function clear(root){const b=bindings.get(root);if(!b||b.id!==owner())return;clearTimeout(b.timer);pending.delete(b);b.dirty=false;b.hasInput=false;b.lastField=null;b.focus=null;localStorage.removeItem(prefix(b.id)+b.key);}
 function restore(root,data){
   const groups=new Map();for(const el of fields(root)){const key=signature(el);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(el);}
   for(const [key,i,v] of data.fields){const el=groups.get(key)?.[i];if(!el)continue;if(typeof v==='boolean')el.checked=v;else el.value=v;}
   const b=bindings.get(root);if(b){b.focus=data.focus;b.hasInput=true;}
   const el=data.focus&&target(root,...data.focus);if(!el)return;
   const entry=el.closest('[data-exercise-entry]');const toggle=entry?.querySelector('[data-card-toggle]');
   if(toggle?.getAttribute('aria-expanded')==='false')toggle.click();
   if(el.closest('.class-extras-dialog:not([open])'))root.querySelector('.class-extras-launch')?.click();
   for(let n=el.parentElement;n&&n!==root;n=n.parentElement){if(n.tagName==='DETAILS')n.open=true;}
   requestAnimationFrame(()=>{
     if(!el.getClientRects().length && el.matches('[data-set-reps],[data-set-weight]')){
       const button=root.querySelector(el.matches('[data-set-reps]')?'[data-focus-pick="reps"]':'[data-focus-pick="weight"]');
       if(button?.getClientRects().length){button.focus();return;}
     }
     el.focus({preventScroll:true});el.scrollIntoView({block:'center'});if(typeof data.focus[2]==='number'&&el.setSelectionRange)try{el.setSelectionRange(data.focus[2],data.focus[2]);}catch{}});
 }
 function offer(){
   document.getElementById('pfDraftOffer')?.remove();const id=owner();if(!id)return;
   const rows=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith(prefix(id)))continue;
     try{const data=JSON.parse(localStorage.getItem(key));if(routes.has(data.route))rows.push({key,data});}catch{}}
   if(!rows.length)return;
   const panel=document.createElement('aside');panel.id='pfDraftOffer';panel.style.cssText='position:fixed;bottom:max(18px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(92vw,440px);max-height:45vh;overflow:auto;background:#f3f9f4;color:#163e35;border:1px solid #91b1a4;border-radius:16px;padding:14px;box-shadow:0 6px 24px #17372c45;z-index:2147483000';
   const close=document.createElement('button');close.textContent='나중에';close.onclick=()=>panel.remove();panel.append('이 기기에 작성 중인 기록이 있어요. ',close);
   for(const {key,data} of rows.sort((a,b)=>b.data.at-a.data.at)){
     const line=document.createElement('div'),resume=document.createElement('button'),discard=document.createElement('button');
     resume.textContent=routes.get(data.route).label+' 이어쓰기 · '+new Date(data.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});discard.textContent='삭제';
     discard.onclick=()=>{if(id===owner()&&confirm('이 임시저장본을 삭제할까요?')){localStorage.removeItem(key);offer();}};
     resume.onclick=async()=>{if(id!==owner())return;resume.disabled=true;try{await routes.get(data.route).open(data);panel.remove();}catch{resume.disabled=false;window.toast?.('초안을 열 수 없어요. 계정 연결과 원본 기록을 확인해 주세요.');}};
     line.append(resume,discard);panel.append(line);
   }
   document.body.append(panel);
 }
 function lessonRows(form){return Array.from(form.querySelectorAll('[data-exercise-entry]'),entry=>({
   name:entry.querySelector('[name=exercise_name]').value,note:entry.querySelector('[name=exercise_note]').value,
   sameWeight:entry.querySelector('[data-same-weight]').checked,
   sets:Array.from(entry.querySelectorAll('.class-set-row'),row=>({weight:row.querySelector('[name=set_weight]').value,reps:row.querySelector('[name=set_reps]').value}))
 }));}
 function personal(view){window.PacefitTrainerNavigation?.resumePersonal();document.querySelector('[data-view-target="'+view+'"]')?.click();}
 const manual=document.getElementById('dialogBackdrop');
 if(manual){
   const bind=()=>watch(manual,'manual','manual');
   document.getElementById('addLog')?.addEventListener('click',bind);
   routes.set('manual',{label:'개인 운동 기록',open:data=>{personal('journal');document.getElementById('addLog').click();restore(manual,data);}});
 }
 window.PacefitDrafts={lessonRows,personal,watch,mark,clear,restore,offer,register:(name,label,open)=>routes.set(name,{label,open})};
 window.addEventListener('refit:session-ready',()=>setTimeout(offer,0));
 window.addEventListener('refit:session-ended',()=>{document.getElementById('pfDraftOffer')?.remove();for(const b of pending){clearTimeout(b.timer);b.dirty=false;}pending.clear();});
})();
