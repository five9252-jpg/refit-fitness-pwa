/* Adapter: direct OT/PT schedules share the trainer calendar without fake auth users. */

(function(root){'use strict';const D=root.PacefitDirectStore,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const memberKey=id=>'direct:'+id,sessionKey=id=>'direct-session:'+id;

function project(rows){return{sessions:rows.map(r=>({...r,id:sessionKey(r.id),direct_lesson_id:r.id,direct_client_id:r.client_id,member_id:memberKey(r.client_id),session_at:r.scheduled_at,status:r.schedule_status==='cancelled'?'cancelled':r.journal_saved_at?'completed':'scheduled'})),journals:rows.filter(r=>r.journal_saved_at).map(r=>({session_id:sessionKey(r.id),member_id:memberKey(r.client_id),lesson_summary:r.summary,next_steps:r.next_steps,workout_items:r.workout_items,lesson_completed:true,updated_at:r.updated_at}))};}

async function read(s,from,to,guard=()=>true){const store=new D.Store(s,guard),[clients,rows]=await Promise.all([store.list(),store.scheduleRows(from,to)]);const known=new Set(clients.map(c=>c.id)),missing=[...new Set(rows.map(r=>r.client_id).filter(id=>!known.has(id)))];const historical=missing.length?await store.read(s.client.from('trainer_clients').select('id,name,kind,member_state').eq('trainer_id',s.user.id).in('id',missing).limit(500)):[];return{members:[...clients,...(historical||[])].map(c=>({id:memberKey(c.id),name:c.name+' · 직접 등록',kind:c.kind,direct_client_id:c.id,archived:!!c.member_state&&c.member_state!=='active'})),...project(rows)};}

async function openLesson(o,row){const store=new D.Store(o.session,o.guard),[c,lesson]=await Promise.all([store.client(row.direct_client_id),store.lesson(row.direct_client_id,row.direct_lesson_id)]);if(!o.guard())return;return root.PacefitDirectClients.editLesson(o,c,lesson,o.onSaved);}

function copyDefaults(row){

 const at=new Date(row.session_at);if(!Number.isFinite(at.getTime()))throw Error('원본 수업 날짜를 확인해주세요.');

 const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(at),next=new Date(date+'T12:00:00Z');next.setUTCDate(next.getUTCDate()+7);

 return {lesson_date:next.toISOString().slice(0,10),time:new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(at),session_type:row.session_type==='OT'?'OT':'PT',duration_minutes:Number(row.duration_minutes),title:String(row.title||'')};

}

function chooseLesson(row,{memberName='',guard=()=>true,onJournal,onCopy,onRemove,onNotice,onEdit}){

 if(!guard())return;const d=document.createElement('dialog');d.className='dc-dialog dc-schedule-choice';d.setAttribute('aria-label','수업 작업 선택');

 d.innerHTML=`<header><strong>${esc(memberName)} · 수업 선택</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="dc-body"><p>${esc(new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(row.session_at)))} · ${esc(row.session_type||'PT')} · ${esc(row.duration_minutes)}분</p><div class="dc-schedule-choices"><button type="button" data-choice-journal><strong>수업일지 작성·보기</strong><small>이번 수업의 운동과 기록을 열어요</small></button>${onEdit?'<button type="button" data-choice-edit><strong>일정 수정</strong><small>날짜·시간·수업 길이 변경</small></button>':''}<button type="button" data-choice-copy><strong>일정 복사</strong><small>시간표의 빈칸을 눌러 등록하세요</small></button>${onNotice?'<button type="button" data-choice-notice><strong>일정 안내 문구</strong><small>말투 수정 · 복사 · 공유</small></button>':''}${onRemove?'<button type="button" class="dc-choice-remove" data-choice-remove><strong>수업 취소</strong><small>일정만 빼고 수업일지는 보관해요</small></button>':''}</div></div>`;

 const close=()=>d.close();d.querySelector('[data-close]').onclick=close;d.onclose=()=>{d.remove();root.removeEventListener('refit:session-ended',close);};root.addEventListener('refit:session-ended',close,{once:true});

 d.querySelector('[data-choice-journal]').onclick=()=>{close();if(guard())onJournal();};d.querySelector('[data-choice-copy]').onclick=()=>{close();if(guard())onCopy();};const edit=d.querySelector('[data-choice-edit]');if(edit)edit.onclick=()=>{close();if(guard())onEdit();};const notice=d.querySelector('[data-choice-notice]');if(notice)notice.onclick=()=>{close();if(guard())onNotice();};const remove=d.querySelector('[data-choice-remove]');if(remove)remove.onclick=()=>{close();if(guard())onRemove();};document.body.append(d);d.showModal();

}

// One copy selection lives in memory only. Server import owns overlap checks and idempotency.

class SlotCopy {

 constructor({owner,row,memberName='',guard=()=>true,uuid=()=>root.crypto.randomUUID()}){

  const values=copyDefaults(row);this.owner=owner;this.memberName=memberName;this.guard=guard;this.uuid=uuid;this.busy=false;this.uncertain=null;this.requests=new Map();

  this.source={id:row.id,member_id:row.member_id,direct_client_id:row.direct_client_id||null};

  this.values={session_type:values.session_type,duration_minutes:values.duration_minutes,title:values.title};

 }

 payload(date,time){

  const values=D.scheduleData({...this.values,lesson_date:date,time});

  const kind=this.source.direct_client_id?'direct':'linked',member=this.source.direct_client_id||this.source.member_id;

  if(!member)throw Error('복사할 회원을 확인해주세요.');

  const key=date+'T'+time;if(this.uncertain&&this.uncertain.key!==key)throw Error('이전에 누른 칸의 응답이 확인되지 않았어요. 같은 칸을 다시 눌러 확인하세요.');

  if(!this.requests.has(key))this.requests.set(key,this.uuid());

  return {id:this.requests.get(key),member_kind:kind,member_id:member,date:values.lesson_date,time,duration:values.duration_minutes,type:values.session_type,title:values.title};

 }

 async place(session,date,time){

  if(this.busy)return null;

  if(!this.guard()||session?.user?.id!==this.owner)throw Error('계정이나 화면이 변경됐어요. 복사를 다시 선택하세요.');

  const payload=this.payload(date,time);this.busy=true;

  try{

   const reply=await session.client.rpc('import_trainer_schedules',{p_owner:this.owner,p_rows:[payload]});

   if(!this.guard())throw Error('계정이나 화면이 변경됐어요. 시간표에서 결과를 확인하세요.');

   if(reply.error){const error=Error(reply.error.message||'일정을 등록하지 못했어요.');error.code=reply.error.code;throw error;}

   if(!Array.isArray(reply.data)||reply.data.length!==1||reply.data[0].row_id!==payload.id||!['created','already'].includes(reply.data[0].status))throw Error('등록 결과를 확인하지 못했어요.');

   this.uncertain=null;return reply.data[0];

  }catch(error){

   if(!/^(P0001|42501|22|23|PGRST202)/.test(error.code||'')){this.uncertain={key:date+'T'+time,date,time};throw Error('응답이 확인되지 않았어요. '+date+' '+time+' 칸을 다시 누르면 중복 없이 확인해요.');}

   if(error.code==='PGRST202')throw Error('일정 등록 기능을 불러오지 못했어요. 시간표를 다시 열어주세요.');

   throw error;

  }finally{this.busy=false;}

 }

}

function removeDialog(row,{memberName='',guard=()=>true,onRemove}){

 if(!guard())return;const d=document.createElement('dialog');d.className='dc-dialog dc-schedule-choice dc-remove-dialog';d.setAttribute('aria-label','수업 취소 확인');

 d.innerHTML=`<header><strong>수업 취소</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="dc-body"><p><strong>${esc(memberName)}</strong><br>${esc(new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(row.session_at)))} · ${esc(row.session_type||'PT')} · ${esc(row.duration_minutes)}분</p><p>이 일정 한 건을 시간표에서 제외해요. 기존 수업일지·필기·서명은 삭제하지 않아요.</p><p role="status" data-remove-status></p><div class="dc-remove-actions"><button type="button" data-close-remove>돌아가기</button><button type="button" class="dc-choice-remove" data-remove-confirm>수업 취소</button></div></div>`;

 let busy=false;const close=()=>{if(!busy)d.close();},ended=()=>d.close();d.querySelector('[data-close]').onclick=close;d.querySelector('[data-close-remove]').onclick=close;d.oncancel=e=>{e.preventDefault();close();};d.onclose=()=>{root.removeEventListener('refit:session-ended',ended);d.remove();};root.addEventListener('refit:session-ended',ended,{once:true});

 d.querySelector('[data-remove-confirm]').onclick=async()=>{if(busy)return;const msg=d.querySelector('[data-remove-status]');if(!guard()){msg.textContent='화면이나 계정이 변경됐어요. 시간표를 다시 열어주세요.';return;}busy=true;const buttons=[...d.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);msg.textContent='수업을 취소하는 중…';try{await onRemove();d.close();}catch(error){msg.textContent='취소하지 못했어요. '+error.message;}finally{busy=false;buttons.forEach(b=>b.disabled=false);}};document.body.append(d);d.showModal();

}

function editDialog(row,onSave,{copy=false,memberName='',guard=()=>true}={}){

 if(!guard())return;const d=document.createElement('dialog');d.className='dc-dialog dc-schedule-dialog';const title=copy?'일정 복사':'수업 일정 수정';d.setAttribute('aria-label',title);

 const values=copyDefaults(row);if(!copy)values.lesson_date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(row.session_at));

 d.innerHTML=`<header><strong>${title}</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="dc-body"><form class="dc-form"><p>${copy?esc(memberName)+' · 날짜·시간을 확인해 새 수업으로 저장하세요. 운동 기록·필기·서명은 복사하지 않아요.':'이 수업 한 건을 변경해요. 저장된 운동·필기는 유지됩니다.'}</p><div class="dc-lesson-meta"><label>수업 날짜<input type="date" name="lesson_date" value="${values.lesson_date}" required></label><label>시작 시간<input type="time" name="time" value="${values.time}" required></label><label>수업 유형<select name="session_type"><option ${row.session_type==='PT'?'selected':''}>PT</option><option ${row.session_type==='OT'?'selected':''}>OT</option></select></label><label>수업 시간 · 분<input type="number" name="duration_minutes" value="${Number(row.duration_minutes)}" min="5" max="240" required></label></div><label>수업 제목<input name="title" value="${esc(row.title)}" maxlength="80" required></label><p role="status" data-status></p><button type="submit" class="dc-primary">${copy?'새 일정 저장':'변경 저장'}</button></form></div>`;

 document.body.append(d);let busy=false;const close=()=>{if(!busy)d.close();},end=()=>d.close();d.querySelector('[data-close]').onclick=close;d.oncancel=e=>{e.preventDefault();close();};d.onclose=()=>{d.remove();root.removeEventListener('refit:session-ended',end);};root.addEventListener('refit:session-ended',end,{once:true});

 d.querySelector('form').onsubmit=async e=>{e.preventDefault();if(busy)return;const f=e.currentTarget,msg=f.querySelector('[data-status]');try{if(!guard())throw Error('계정이나 화면이 변경됐어요. 다시 열어주세요.');const data=D.scheduleData(Object.fromEntries(new FormData(f)));busy=true;f.inert=true;await onSave({...data,time:f.elements.time.value});d.close();}catch(error){msg.textContent=(copy?'저장하지 못했어요. ':'변경하지 못했어요. ')+error.message;}finally{busy=false;f.inert=false;}};d.showModal();

}

function repeatDates(date,fixed,weeks){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return [];
 const start=new Date(date+'T12:00:00Z');if(!Number.isFinite(start.getTime())||start.toISOString().slice(0,10)!==date)return [];
 const count=fixed?Number(weeks):1;if(!Number.isInteger(count)||count<1||count>4)return [];
 return Array.from({length:count},(_,i)=>{const day=new Date(start);day.setUTCDate(day.getUTCDate()+i*7);return day.toISOString().slice(0,10);});
}
function mountRepeatPreview(host){
 const output=document.createElement('p');output.className='trainer-note class-repeat-preview';output.setAttribute('role','status');output.setAttribute('aria-live','polite');
 const place=host.querySelector('[data-repeat-until]')||host.querySelector('[name=repeat_weeks]')?.closest('label');if(place)place.after(output);else host.append(output);
 const field=name=>host.querySelector('[name="'+name+'"]');
 const update=()=>{const fixed=field('is_fixed')?.checked===true,dates=repeatDates(field('date')?.value||'',fixed,field('repeat_weeks')?.value||1),time=field('time')?.value||'';const wrap=host.querySelector('[data-repeat-until]');if(wrap)wrap.hidden=!fixed;
 output.textContent=dates.length?(fixed?'매주 반복 · ':'이번 한 번 · ')+dates.length+'회 · '+time+'\n'+dates.join(' / '):'날짜와 반복 기간을 확인해주세요.';};
 host.addEventListener('change',event=>{if(['date','time','is_fixed','repeat_weeks'].includes(event.target.name))update();});update();return update;
}

root.PacefitDirectSchedule={repeatDates,mountRepeatPreview,memberKey,sessionKey,project,read,openLesson,editDialog,chooseLesson,copyDefaults,SlotCopy,removeDialog};

})(typeof window==='undefined'?globalThis:window);


