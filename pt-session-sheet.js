/* PACEFIT PT session sheet. Signed copies are immutable private lesson-media images. */
(function(root){
 'use strict';
 const PREFIX='PACEFIT-PT-세션지-';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function snapshot(session,journal,memberName){
  return {memberName:String(memberName||'회원'),title:String(session.title||'PT 수업'),sessionId:session.id,memberId:session.member_id,sessionAt:session.session_at,duration:Number(session.duration_minutes)||0,version:journal.updated_at||'',summary:String(journal.lesson_summary||''),nextSteps:String(journal.next_steps||''),items:(journal.workout_items||[]).map(i=>({name:String(i.name||''),note:String(i.note||''),sets:(i.sets||[]).map(s=>({weight:Number(s.weight),reps:Number(s.reps)}))}))};
 }
 const date=v=>new Date(v).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
 function content(data){return `<div class="pt-sheet-brand">PACEFIT <span>PERSONAL TRAINING</span></div><h2>오늘의 PT 세션지</h2><p class="pt-sheet-intro">함께 움직인 시간을 기록해요.</p><div class="pt-sheet-meta"><div><small>회원</small><strong>${esc(data.memberName)}</strong></div><div><small>수업 일시 · 예정 시간</small><strong>${esc(date(data.sessionAt))} · ${data.duration}분</strong></div></div><h3>${esc(data.title)}</h3><div class="pt-sheet-workouts">${data.items.length?data.items.map(i=>`<section><div class="pt-sheet-exercise"><strong>${esc(i.name)}</strong><span>${i.sets.length}세트</span></div><p>${i.sets.map((s,n)=>`${n+1}세트 · ${s.weight}kg × ${s.reps}회`).map(esc).join('<br>')||'세트 기록 없음'}</p>${i.note?`<p class="pt-sheet-muted">${esc(i.note)}</p>`:''}</section>`).join(''):'<p>기록한 운동이 없어요.</p>'}</div>${data.summary?`<section class="pt-sheet-note"><h3>수업 요약</h3><p>${esc(data.summary)}</p></section>`:''}${data.nextSteps?`<section class="pt-sheet-note"><h3>다음 수업 방향</h3><p>${esc(data.nextSteps)}</p></section>`:''}<p class="pt-sheet-muted">저장된 수업일지에서 자동으로 가져왔어요. 예정 수업 시간이며 실제 운동 시간과 다를 수 있어요.</p>`;}
 // Canvas uses the same snapshot as the visible sheet; private_notes never enters it.
 function imageCanvas(data,signature,signedAt,documentId){
  const c=document.createElement('canvas');c.width=1000;const ctx=c.getContext('2d');
  function lines(text,size,width){ctx.font=`${size}px sans-serif`;const out=[];String(text).split('\n').forEach(p=>{let line='';for(const ch of p){if(ctx.measureText(line+ch).width>width&&line){out.push(line);line='';}line+=ch;}out.push(line);});return out;}
  const blocks=[];function add(text,size=24,color='#194c45',bold=false,gap=14){const a=lines(text,size,872);blocks.push({a,size,color,bold,gap});}
  add('PACEFIT  ·  PERSONAL TRAINING',24,'#286e60',true,25);add('오늘의 PT 세션지',42,'#123e38',true,20);add(data.memberName,30,'#123e38',true);add(`${date(data.sessionAt)} · 예정 ${data.duration}분`,23);add(data.title,28,'#123e38',true,25);
  data.items.forEach(i=>{add(`${i.name}  ·  ${i.sets.length}세트`,27,'#123e38',true);add(i.sets.map((s,n)=>`${n+1}세트   ${s.weight}kg × ${s.reps}회`).join('\n')||'세트 기록 없음');if(i.note)add(i.note,22,'#52726a');});
  if(data.summary){add('수업 요약',26,'#123e38',true);add(data.summary);}if(data.nextSteps){add('다음 수업 방향',26,'#123e38',true);add(data.nextSteps);}
  add('회원이 수업 내용을 확인하고 직접 작성한 서명',23,'#194c45',true,12);
  const height=100+blocks.reduce((n,b)=>n+b.a.length*(b.size+12)+b.gap,0)+300;c.height=height;
  ctx.fillStyle='#e5eeea';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#fff';ctx.fillRect(32,32,936,height-64);let y=75;
  blocks.forEach(b=>{ctx.font=`${b.bold?'700 ':''}${b.size}px sans-serif`;ctx.fillStyle=b.color;b.a.forEach(line=>{ctx.fillText(line,64,y);y+=b.size+12;});y+=b.gap;});
  ctx.fillStyle='#f1f6f3';ctx.fillRect(64,y,872,160);ctx.drawImage(signature,64,y,872,160);y+=195;ctx.font='18px sans-serif';ctx.fillStyle='#52726a';ctx.fillText(`서명 저장 시각: ${date(signedAt)}`,64,y);y+=30;
  ctx.fillText(`문서: ${documentId}`,64,y);y+=26;ctx.fillText(`원본 일지 버전: ${data.version}`,64,y);return c;
 }
 function checked(r){if(r.error)throw r.error;return r.data;}
 async function upload(options,blob,id,signedAt){
  const {client,trainerId,memberId,session:row,guard}=options;const active=()=>{if(!guard())throw Error('계정이나 화면이 변경됐어요. 다시 열어주세요.');};active();
  const rows=checked(await client.from('trainer_lesson_media').select('id').eq('session_id',row.id).eq('trainer_id',trainerId));active();if((rows||[]).length>=5)throw Error('이 수업의 첨부가 5개예요. 불필요한 첨부를 정리한 뒤 다시 시도해주세요.');
  const path=`${trainerId}/${row.id}/${id}.png`;
  checked(await client.from('trainer_lesson_media').insert({id,session_id:row.id,trainer_id:trainerId,member_id:memberId,kind:'handwriting',object_path:path,mime_type:'image/png',file_name:`${PREFIX}${signedAt.replace(/[:.]/g,'-')}.png`,status:'pending'}));active();
  try{checked(await client.storage.from('trainer-class-media').upload(path,blob,{contentType:'image/png',upsert:false,cacheControl:'0'}));active();checked(await client.from('trainer_lesson_media').update({status:'ready'}).eq('id',id).eq('trainer_id',trainerId).select('id').single());active();}
  catch(error){if(guard()){const probe=await client.from('trainer_lesson_media').select('status').eq('id',id).maybeSingle();if(!probe.error&&probe.data?.status==='ready')return id;if(!probe.error&&probe.data?.status==='pending'){try{const removed=await client.storage.from('trainer-class-media').remove([path]);if(!removed.error&&guard())await client.from('trainer_lesson_media').delete().eq('id',id).eq('trainer_id',trainerId);}catch(cleanupError){/* Do not hide the upload error or claim completion. */}}}throw error;}
  return id;
 }
 root.PacefitPTSheet={snapshot,content,imageCanvas,upload,PREFIX};
 if(typeof document==='undefined')return;
 let dialogs=new Set();
 function dialog(title){const d=document.createElement('dialog');d.className='pt-sheet-dialog';d.setAttribute('aria-label',title);d.innerHTML=`<header><strong>${esc(title)}</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="pt-sheet-body"></div>`;document.body.append(d);dialogs.add(d);const dispose=()=>{dialogs.delete(d);d.remove();};d.addEventListener('close',dispose,{once:true});d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!d.dataset.saving)d.close();});d.showModal();return d;}
 root.addEventListener('refit:session-ended',()=>{dialogs.forEach(d=>d.close());});
 async function listMedia(o){return checked(await o.client.from('trainer_lesson_media').select('id,file_name,object_path,created_at').eq('session_id',o.session.id).eq('trainer_id',o.trainerId).eq('status','ready').order('created_at',{ascending:false}))||[];}
 async function viewCopy(o,item){if(!o.guard())return;const d=dialog('저장된 PT 세션지');const b=d.querySelector('.pt-sheet-body');b.textContent='서명본을 불러오는 중…';try{const data=checked(await o.client.storage.from('trainer-class-media').createSignedUrl(item.object_path,300));if(!o.guard()||!d.isConnected){d.close();return;}b.innerHTML=`<p>서명 당시의 내용입니다. 이후 수업일지 수정 내용은 반영되지 않습니다.</p><img class="pt-sheet-copy" alt="저장된 PT 세션지 서명본"><button type="button" data-download>이미지로 저장</button><p class="pt-sheet-muted">수업 자료의 기존 비공개 보관·삭제 정책을 따릅니다.</p>`;b.querySelector('img').src=data.signedUrl;b.querySelector('[data-download]').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;try{const blob=checked(await o.client.storage.from('trainer-class-media').download(item.object_path));if(!o.guard()||!d.isConnected)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=item.file_name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}catch(error){btn.textContent='다운로드 실패 · 다시 시도';}finally{btn.disabled=false;}};}catch(e){b.textContent='서명본을 불러오지 못했어요. 다시 열어주세요.';}}
 root.PacefitPTSheet.open=async o=>{
  if(!o.guard())return;const d=dialog('PT 세션지'),b=d.querySelector('.pt-sheet-body');b.textContent='저장된 수업 내용을 불러오는 중…';
  try{
   const j=checked(await o.client.from('trainer_lesson_journals').select('workout_items,lesson_summary,next_steps,updated_at').eq('session_id',o.session.id).eq('trainer_id',o.trainerId).eq('member_id',o.memberId).maybeSingle());
   if(!o.guard()||!d.isConnected){d.close();return;}if(!j)throw Error('수업일지를 먼저 저장해주세요.');
   const data=snapshot(o.session,j,o.memberName);b.innerHTML=`<article class="pt-sheet-paper">${content(data)}</article><details class="pt-sheet-history"><summary>이 수업의 저장된 서명본</summary><div data-history>불러오는 중…</div></details><section class="pt-sheet-sign"><h3>회원 서명</h3><p>회원이 위 수업 내용을 확인하고 아래에 직접 서명해주세요. 서명 이미지는 수업 기록과 함께 비공개로 저장됩니다.</p><canvas width="1200" height="280" aria-label="회원 손서명 영역"></canvas><button type="button" data-clear>서명 지우기</button></section><p data-status role="status"></p>`;
   const footer=document.createElement('footer');footer.innerHTML='<button type="button" data-later>나중에 작성</button><button type="button" data-save disabled>서명본 저장</button>';d.append(footer);
   const canvas=b.querySelector('canvas'),ctx=canvas.getContext('2d');ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#174f47';let down=false,ink=false,busy=false,locked=false,pointer=null;
   const save=footer.querySelector('[data-save]'),status=b.querySelector('[data-status]');
   const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];};
   canvas.onpointerdown=e=>{if(busy||locked||pointer!==null)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);down=true;const [x,y]=point(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();ink=true;save.disabled=false;};
   canvas.onpointermove=e=>{if(!down||e.pointerId!==pointer)return;e.preventDefault();ctx.lineTo(...point(e));ctx.stroke();};const stop=e=>{if(e.pointerId!==pointer)return;down=false;pointer=null;};canvas.onpointerup=stop;canvas.onpointercancel=stop;canvas.onlostpointercapture=stop;
   b.querySelector('[data-clear]').onclick=()=>{if(busy||locked)return;ctx.clearRect(0,0,canvas.width,canvas.height);ink=false;save.disabled=true;};
   const later=footer.querySelector('[data-later]');later.onclick=()=>d.close();
   const history=async()=>{const h=b.querySelector('[data-history]');try{const rows=(await listMedia(o)).filter(i=>i.file_name.startsWith(PREFIX));if(!d.isConnected||!o.guard())return;h.innerHTML=rows.length?rows.map((i,n)=>`<button type="button" data-copy="${n}">${esc(date(i.created_at))} 서명본 보기</button>`).join(''):'저장된 서명본이 없어요.';h.querySelectorAll('[data-copy]').forEach(btn=>btn.onclick=()=>viewCopy(o,rows[Number(btn.dataset.copy)]));}catch(e){h.textContent='서명본 목록을 불러오지 못했어요.';}};history();
   save.onclick=async()=>{if(!ink||busy||locked)return;busy=true;d.dataset.saving='true';save.disabled=true;later.disabled=true;d.querySelector('[data-close]').disabled=true;b.querySelector('[data-clear]').disabled=true;status.textContent='서명본을 비공개로 저장하는 중…';
    try{if(!o.guard())throw Error('계정이 변경됐어요.');const signedAt=new Date().toISOString(),id=crypto.randomUUID();await document.fonts?.ready;const c=imageCanvas(data,canvas,signedAt,id);const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob||blob.size>12*1024*1024)throw Error('서명본 이미지 크기를 확인해주세요.');await upload(o,blob,id,signedAt);if(!o.guard()||!d.isConnected)return;locked=true;status.textContent='서명본을 저장했어요. 회원 상세와 수업 일정에서 다시 볼 수 있어요.';save.textContent='저장 완료';later.textContent='닫기';await history();}
    catch(e){if(d.isConnected){status.textContent=`저장하지 못했어요. ${e.message||'권한과 네트워크를 확인해주세요.'}`;save.disabled=false;}}
    finally{busy=false;delete d.dataset.saving;if(d.isConnected){later.disabled=false;d.querySelector('[data-close]').disabled=false;b.querySelector('[data-clear]').disabled=locked;}}
   };
   d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
  }catch(e){b.textContent=e.message||'세션지를 불러오지 못했어요.';}
 };
 root.PacefitPTSheet.member=async o=>{
  const d=dialog(`${o.memberName} · PT 세션지`),b=d.querySelector('.pt-sheet-body');b.textContent='수업 목록을 불러오는 중…';
  try{const sessions=checked(await o.client.from('trainer_class_sessions').select('id,member_id,title,session_at,duration_minutes,session_type').eq('trainer_id',o.trainerId).eq('member_id',o.memberId).eq('session_type','PT').order('session_at',{ascending:false}).limit(50))||[];if(!o.guard()||!d.isConnected){d.close();return;}
   const journals=sessions.length?checked(await o.client.from('trainer_lesson_journals').select('session_id,updated_at').eq('trainer_id',o.trainerId).eq('member_id',o.memberId).in('session_id',sessions.map(s=>s.id))):[];if(!o.guard()||!d.isConnected)return;const saved=new Set((journals||[]).map(j=>j.session_id)),rows=sessions.filter(s=>saved.has(s.id));
   b.innerHTML='<p>최근 PT 수업 50개 중 저장된 일지를 보여드려요. 수업을 열면 자동 작성된 세션지와 이전 서명본을 볼 수 있어요.</p>'+ (rows.length?rows.map((s,n)=>`<button class="pt-sheet-session" type="button" data-session="${n}"><strong>${esc(s.title)}</strong><span>${esc(date(s.session_at))} · ${s.duration_minutes}분</span><small>세션지 · 서명본 열기 →</small></button>`).join(''):'<p>저장된 PT 수업일지가 없어요. 먼저 수업일지를 작성해주세요.</p>');b.querySelectorAll('[data-session]').forEach(btn=>btn.onclick=()=>root.PacefitPTSheet.open({...o,session:rows[Number(btn.dataset.session)]}));
  }catch(e){b.textContent='세션지 목록을 불러오지 못했어요. 권한과 연결 상태를 확인해주세요.';}
 };
})(typeof window==='undefined'?globalThis:window);

