(()=>{'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Normalized outlines follow the illustration, not measured anatomical boundaries.
 // Both sides are grouped: this intake does not claim left/right precision.
 const regions=[
  ['목','M23 14 L27 14 L27.8 19 L25 20 L22.2 19 Z M73.2 14 L76.8 14 L77.4 19 L72.6 19 Z'],
  ['어깨','M19 19 L22 19 L21.5 24 L17 26 L16.5 23 Z M28 19 L31 19 L33 23 L32 26 L28.5 24 Z M69 19 L72 19 L71.5 25 L67 26 L66.5 23 Z M78 19 L81 19 L83 23 L82 26 L78.5 25 Z'],
  ['가슴','M22 20 L25 21 L28 20 L29 23 L29 27 L25 28 L21 27 L21 23 Z'],
  ['팔','M17 26 L20.5 25 L19 30 L17 34 L14.8 33 Z M29.5 25 L32 26 L35 33 L33 34 L31 30 Z M67 26 L70.5 25 L69 30 L67 34 L64.8 33 Z M79.5 25 L82 26 L85 33 L83 34 L81 30 Z'],
  ['손목·팔꿈치','M14.8 33 L17 34 L16 39 L14.5 46 L12.2 45 L13.5 38 Z M33 34 L35 33 L36.5 38 L37.8 45 L35.5 46 L34 39 Z M64.8 33 L67 34 L66 39 L64.5 46 L62.2 45 L63.5 38 Z M83 34 L85 33 L86.5 38 L87.8 45 L85.5 46 L84 39 Z'],
  ['복부','M21.5 28 L25 29 L28.5 28 L28 35 L29 41 L25 43 L21 41 L22 35 Z'],
  ['허벅지 앞','M18.5 56 L24.5 57 L24 62 L23 65 L20.5 64 L19 60 Z M25.5 57 L31.5 56 L31 60 L29.5 64 L27 65 L26 62 Z'],
  ['무릎','M20 65 L23.2 65 L23 69 L20 70 Z M26.8 65 L30 65 L30 70 L27 69 Z'],
  ['발목·발','M18.6 85 L21.6 85 L21.4 90 L22 93 L20 95 L17.3 94 L18 91 Z M28.4 85 L31.4 85 L32 91 L32.7 94 L30 95 L28 93 L28.6 90 Z M68.6 85 L71.6 85 L71.4 90 L72 93 L70 95 L67.3 94 L68 91 Z M78.4 85 L81.4 85 L82 91 L82.7 94 L80 95 L78 93 L78.6 90 Z'],
  ['등','M72.3 20 L75 19 L77.7 20 L79.5 25 L78.7 31 L77.5 35 L72.5 35 L71.3 31 L70.5 25 Z'],
  ['허리','M72.5 35 L77.5 35 L78.5 41 L75 42 L71.5 41 Z'],
  ['엉덩이','M70.8 44 L75 45 L79.2 44 L80.1 49 L79.4 52 L75 53 L70.6 52 L69.9 49 Z'],
  ['허벅지 뒤','M68.5 56 L74.5 57 L74 62 L73 66 L70.5 65 L69 61 Z M75.5 57 L81.5 56 L81 61 L79.5 65 L77 66 L76 62 Z'],
  ['종아리','M70 70 L73 70 L73.2 76 L72 82 L71.5 85 L69 85 L68.5 79 L69 74 Z M77 70 L80 70 L81 74 L81.5 79 L81 85 L78.5 85 L78 82 L76.8 76 Z']
 ];
 const labels=regions.map(r=>r[0]),lower=['엉덩이','허벅지 앞','허벅지 뒤','무릎','종아리','발목·발'];
 function figure(values=[],kind='strength',interactive=false){return `<div class="ot-anatomy ${kind}" ${interactive?'':'role="img" aria-label="'+esc((kind==='pain'?'불편한':'강화 희망')+' 부위: '+(values.join(', ')||'선택 없음'))+'"'}><img src="./assets/ot/anatomy-front-back.png" alt="전신 앞면과 뒷면의 근육 참고 그림"><span class="ot-view-label front">앞면</span><span class="ot-view-label back">뒷면</span><svg class="ot-body-overlay" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${regions.filter(r=>interactive||values.includes(r[0])).map(([name,path])=>`<path class="ot-body-area${values.includes(name)?' is-selected':''}" ${interactive?'data-region="'+esc(name)+'"':''} d="${path}"></path>`).join('')}</svg></div>`;}
 function mount(host,name,kind){
  host.innerHTML=figure([],kind,true)+`<div class="ot-region-groups">${['상체','하체'].map((group,i)=>`<details class="ot-region-group"><summary>${group} 부위 선택 <small data-group-count="${i}">선택 없음</small></summary><div class="ot-region-choices">${labels.filter(l=>lower.includes(l)===!!i).map(label=>`<label><input type="checkbox" name="${name}" value="${esc(label)}"><span>${esc(label)}</span></label>`).join('')}</div></details>`).join('')}</div><p class="ot-small ot-region-selected" aria-live="polite">그림을 누르거나 상체·하체를 펼쳐 선택하세요.</p>`;
  function sync(){const values=[...host.querySelectorAll('input:checked')].map(i=>i.value);host.querySelectorAll('[data-region]').forEach(b=>b.classList.toggle('is-selected',values.includes(b.dataset.region)));host.querySelectorAll('[data-group-count]').forEach(el=>{const count=values.filter(v=>lower.includes(v)===!!Number(el.dataset.groupCount)).length;el.textContent=count?count+'곳 선택':'선택 없음';});host.querySelector('.ot-region-selected').textContent=values.length?'선택: '+values.join(' · '):'그림을 누르거나 상체·하체를 펼쳐 선택하세요.';}
  host.addEventListener('change',sync);host.addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(!b||b.disabled)return;const input=[...host.querySelectorAll('input')].find(i=>i.value===b.dataset.region);if(!input||input.disabled||input.closest('fieldset:disabled'))return;input.checked=!input.checked;input.dispatchEvent(new Event('change',{bubbles:true}));});return sync;
 }
 function parse(text,prefix){return String(text||'').split(' · ').filter(s=>s.startsWith(prefix+': ')).flatMap(s=>s.slice(prefix.length+2).split(', ')).filter(s=>labels.includes(s));}
 function summary(row){const strength=parse(row.goal,'강화 희망 부위'),pain=row.health_consent?parse(row.health_note,'불편한 부위'):[];const prep=row.preparation||{};
  const experienceIndex=['처음','6개월 미만','6개월 이상'].indexOf(row.experience),frequencyIndex=['주 1회','주 2회','주 3회 이상','아직 모름'].indexOf(row.frequency);
  const sprite=(file,count,index)=>`<span class="ot-summary-sprite" style="background-image:url('./assets/ot/${file}');background-size:${count*100}% 100%;background-position:${Math.max(0,index)/(count-1)*100}% center" aria-hidden="true"></span>`;
  const tile=(k,v,art)=>`<div class="ot-visual-tile">${art}<div><small>${esc(k)}</small><strong>${esc(v||'미작성')}</strong></div></div>`;
  const learn=[...(prep.learn_exercises||[]),prep.learn_other].filter(Boolean);
  const known={'벤치프레스':'pacefit-bench-press-v2.jpg','바벨 백스쿼트':'pacefit-barbell-back-squat-v2.jpg','오버헤드 프레스':'pacefit-overhead-press-v2.jpg','풀업':'pacefit-pull-up-v2.jpg','컨벤셔널(바벨) 데드리프트':'pacefit-deadlift-v2.jpg'};
  const learning=`<section class="ot-learning-card"><h4>배워보고 싶은 운동 <small>${learn.length?learn.length+'개':'함께 정하기'}</small></h4>${learn.length?'<div class="ot-learn-grid">'+learn.map(n=>`<div class="ot-learn-item"><img src="./assets/${known[n]?'exercises/'+known[n]:'ui-3d-web/exercise-search.png'}" alt="" loading="lazy"><strong>${esc(n)}</strong></div>`).join('')+'</div>':'<p class="ot-small">아직 고르지 않았어요. OT에서 함께 정해주세요.</p>'}</section>`;
  const map=(title,values,kind)=>`<section class="ot-map-summary ${kind}"><h4>${title}</h4>${values.length?figure(values,kind):'<p class="ot-small">선택한 부위 없음 · OT에서 함께 확인</p>'}<p class="ot-region-tags">${values.map(v=>`<span>${esc(v)}</span>`).join('')}</p></section>`;
  return `<section class="ot-goal-hero"><img src="./assets/mascot/sprout-wave.png" alt=""><div><small>원하는 변화</small><h4>${esc(String(row.goal||'함께 정하기').split(' · 강화 희망 부위:')[0])}</h4></div></section><div class="ot-intake-overview ot-visual-overview">${tile('운동 경험',row.experience,sprite('experience-sprouts.png',3,experienceIndex))}${tile('가능 횟수',row.frequency,sprite('schedule-icons.png',4,frequencyIndex))}${tile('한 번에 가능한 시간',prep.session_minutes,'<img src="./assets/ui-3d-web/workout-log.png" alt="">')}</div>${learning}<div class="ot-map-pair">${map('강화하고 싶은 곳',strength,'strength')}${row.health_consent?map('불편하다고 표시한 곳',pain,'pain'):'<section class="ot-map-summary"><h4>건강정보</h4><p>선택 동의 없음 · 수집하지 않음</p></section>'}</div><p class="ot-small">신체 표시는 제출자가 선택한 부위입니다. 좌우 구분·진단·운동 가능 여부를 뜻하지 않습니다.</p><details class="ot-answer-more"><summary>상담 전에 더 확인할 내용</summary>${[['트레이너에게 미리 할 말',prep.trainer_message],['운동할 때 어려운 점',row.difficulty],['건강·부상 참고사항',row.health_consent?(row.health_note||'미작성'):'선택 동의 없음']].map(([k,v])=>`<section class="ot-answer-card"><h4>${k}</h4><p class="ot-answer">${esc(v||'미작성')}</p></section>`).join('')}</details>`;
 }
 window.PacefitOTAnatomy={labels,figure,mount,parse,summary};
})();

// Render saved answers on demand. Keep the original submission and access checks intact.
(() => {
 const anatomy=window.PacefitOTAnatomy;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function exercise(name){
  const guide=window.PacefitDirectReport;
  const id=guide?.guideSelection({items:[{name}]}).ids[0];
  const item=id&&guide.guideItems('#e='+id)[0];
  if(!item)return `<div class="qr-move"><span>${esc(name)}</span></div>`;
  const clip=!item.coaching?.hideLoop&&window.PacefitExerciseLoopClips?.[item.name];
  const photo=clip?`<img loading="lazy" src="./assets/exercises/videos/pacefit-${esc(clip)}-poster.jpg?v=20261222-final97" alt="">`:'';
  return `<a class="qr-move" href="./exercise-guide.html#e=${esc(id)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(name)} 자세와 주의점 새 창에서 보기">${photo}<span>${esc(name)}</span><span aria-hidden="true">›</span></a>`;
 }
 anatomy.trainerSummary=function(row,showAuthor=true){
  const prep=row.preparation||{};
  const moves=[...new Set([...(Array.isArray(prep.learn_exercises)?prep.learn_exercises:[]),prep.learn_other].filter(Boolean))];
  const note=row.health_consent===true?row.health_note:'';
  // Older forms stored free text. Only map complete, known labels.
  function splitRegions(value,label){
   const selected=new Set(), rest=[];
   for(const part of String(value||'').split(' · ')){
    const names=anatomy.parse(part,label);
    if(names.length&&names.join(', ')===part.slice(label.length+2))names.forEach(name=>selected.add(name));
    else if(part)rest.push(part);
   }
   return [[...selected],rest.join(' · ')];
  }
  const [pain,extra]=splitRegions(note,'불편한 부위');
  const [strength,goal]=splitRegions(row.goal,'강화 희망 부위');
  const stats=[['운동 경험',row.experience],['운동 빈도',row.frequency],['가능 시간',prep.session_minutes]];
  const raw=[['작성자',row.name],['운동 목표',row.goal],...stats,['운동할 때 어려움',row.difficulty],['배우고 싶은 운동',Array.isArray(prep.learn_exercises)?prep.learn_exercises.join(', '):''],['추가 운동',prep.learn_other],['미리 할 말',prep.trainer_message],['건강 관련 주의사항',row.health_consent===true?note:'건강정보 수집에 동의하지 않았어요.']];
  return `<div class="qr-sheet">
   ${showAuthor&&row.name?`<div class="qr-author">작성자 · ${esc(row.name)}</div>`:''}
   <div class="qr-goal"><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M2 12h20M4 8v8M7 6v12M17 6v12M20 8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><div><small>운동 목표</small><strong>${esc(goal||(strength.length?'부위별 강화':'함께 정하기'))}</strong></div></div>
   ${note?`<div class="qr-health"><div class="qr-warning"><span>⚠ ${pain.length?'불편한 부위':'건강 관련 주의사항'}</span><b>${esc(pain.join(' · '))}</b></div>
    ${pain.length?`${anatomy.figure(pain,'pain')}<div class="qr-hint">회원이 선택한 부위예요. 좌우는 구분하지 않아요.</div>`:''}
    ${extra?`<div class="qr-note">${esc(extra)}</div>`:''}</div>`:''}
   <h4>운동 경험과 일정</h4><div class="qr-stats">${stats.map(([label,v])=>`<div><small>${label}</small><strong>${esc(v||'미작성')}</strong></div>`).join('')}</div>
   <h4>배우고 싶은 운동 <small>${moves.length?moves.length+'종':'함께 정하기'}</small></h4>
   ${moves.map(exercise).join('')}
   ${prep.trainer_message?`<h4>미리 할 말</h4><div class="qr-note">${esc(prep.trainer_message)}</div>`:''}
   ${strength.length?`<h4>강화 희망 부위 · ${esc(strength.join(' · '))}</h4>${anatomy.figure(strength,'strength')}`:''}
   <details class="qr-all"><summary>문진표 전체 답변 보기</summary><dl class="qs-answers">${raw.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details>
  </div>`;
 };
})();


(()=>{
 'use strict';
 const VERSION='ot-20261217-v2';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const statuses={new:'새 접수',scheduled:'OT 예정',done:'OT 완료',followup:'후속 확인',pt:'PT 등록'};
 const unwrap=r=>{if(r.error)throw Error(r.error.message);return r.data;};
 const errorMessage=e=>/fetch|network/i.test(e.message)?'연결을 확인하고 다시 시도해주세요. 입력한 내용은 이 화면에 유지됩니다.':e.message||'처리하지 못했어요. 다시 시도해주세요.';
 const uuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v||'');
 function readAnswers(form){const d=new FormData(form);return {name:String(d.get('name')||'').trim(),phone:String(d.get('phone')||''),goal:String(d.get('goal')||'').trim(),experience:d.get('experience'),frequency:d.get('frequency'),difficulty:String(d.get('difficulty')||'').trim(),preparation:window.PacefitOTWizard?.extras()||{},health_note:window.PacefitOTWizard?.health()||(d.get('health_consent')?String(d.get('health_note')||'').trim():''),health_consent:d.get('health_consent')==='on',basic_consent:d.get('basic_consent')==='on',consent_version:VERSION,website:String(d.get('website')||'')};}
 window.PacefitOT={esc,uuid,readAnswers,statuses};
 async function guest(){
 const q=s=>document.querySelector(s),form=q('#otForm'),message=q('#otMessage'),cfg=window.REFIT_CONFIG,privacy=cfg?.privacy||{};
 let token=location.hash.slice(1);const memberSpecific=token.startsWith('member=');if(memberSpecific)token=token.slice(7);else if(token.startsWith('token='))token=token.slice(6);
 const fail=e=>{message.textContent=errorMessage(e);message.classList.add('is-error');if(form.hidden){const title=q('#otRecipient')||q('#otTitle');title.textContent='문진 링크를 확인해주세요';if(!q('#otRecovery')){const link=document.createElement('a');link.id='otRecovery';link.className='ot-secondary';link.href='./index.html';link.textContent='페이스핏 홈으로';message.after(link);}}};
 if(!uuid(token)){q('#otTitle').textContent='문진 링크를 확인해주세요';fail(Error('담당 트레이너에게 받은 전체 링크로 다시 열어주세요.'));return;}
 if(!window.supabase||!cfg?.supabaseUrl){fail(Error('연결 설정을 불러오지 못했어요. 새로고침해주세요.'));return;}
 const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 try{
 const context=unwrap(await db.rpc(memberSpecific?'ot_member_intake_context':'ot_intake_context',{link_token:token}));if(!context)throw Error('만료되었거나 중지된 링크입니다. 담당 트레이너에게 문의해주세요.');
 (q('#otRecipient')||q('#otTitle')).textContent=context.trainer_name+'님과 첫 운동 준비';
 q('#otPrivacy').innerHTML=`<p>운영자: ${esc(privacy.operatorName)} · 문의: ${esc(privacy.contactEmail)}<br>제공받는 사람: ${esc(context.trainer_name)}(이 링크의 담당 트레이너)<br>목적: OT 준비, 상담 및 후속 운동 관리. 제출한 답변과 트레이너 상담 메모는 제출일로부터 90일간 조회하며, 이후 일일 정리 시 삭제합니다(최대 91일). 탈퇴 여부와 별개로 적용되며 그전에 삭제를 요청할 수 있습니다.</p><p>주민등록번호·주소·사진은 받지 않습니다. 답변은 Supabase 서울 리전에 저장하며 별도 AI 분석에 보내지 않습니다. 담당 트레이너가 열람하며, 가입 후 별도 연결 승인을 하면 본인 계정에서도 문진 답변과 첫 운동 계획을 볼 수 있습니다. <a href="./privacy.html#ot-intake" target="_blank" rel="noopener">개인정보 안내 자세히 보기</a></p>`;
 if(memberSpecific){const notice=document.createElement('p');notice.textContent='이 회원 전용 문진표예요. 담당 트레이너가 작성자를 확인한 뒤 회원 정보에 연결합니다. 기존 프로필은 자동으로 바뀌지 않아요.';q('#otPrivacy').append(notice);}
 q('#otDoneContact').textContent='삭제·문의: '+privacy.contactEmail;
 form.hidden=false;message.textContent='';
 form.elements.health_consent.onchange=()=>{form.elements.health_note.disabled=!form.elements.health_consent.checked;if(!form.elements.health_consent.checked)form.elements.health_note.value='';};
 let requestId=crypto.randomUUID(),pending=null;
 form.onsubmit=async ev=>{ev.preventDefault();if(!form.reportValidity())return;const answers=pending?.answers||readAnswers(form);if(!/^[0-9]{9,15}$/.test(answers.phone.replace(/\D/g,''))){fail(Error('연락처를 확인해주세요.'));return;}
 // Keep the same request on a network retry, even if the response was lost.
 if(!pending)pending={answers,id:requestId};q('#otSubmit').disabled=true;window.PacefitOTWizard?.freeze(true);message.textContent='보내는 중…';message.classList.remove('is-error');
 try{const result=unwrap(await db.rpc(memberSpecific?'ot_member_intake_submit':'ot_intake_submit',{link_token:token,submission_id:pending.id,answers:pending.answers}));if(!result?.accepted)throw Error('접수 확인을 받지 못했어요. 다시 시도해주세요.');pending=null;form.reset();form.hidden=true;message.textContent='';q('#otDone').hidden=false;q('#otDone').focus();}
 catch(e){if(!/fetch|network/i.test(e.message)){pending=null;requestId=crypto.randomUUID();window.PacefitOTWizard?.freeze(false);}else{e.message='접수 확인을 다시 시도해주세요. 처음 보낸 답변을 그대로 재전송하며 중복 접수하지 않습니다.';}fail(e);}
 finally{q('#otSubmit').disabled=false;}};
 }catch(e){q('#otTitle').textContent='문진을 열지 못했어요';fail(e);}
 }
 if(document.querySelector('#otForm')){guest();return;}
 let overlay=null,epoch=0,actor=null,link=null,rows=[];
 const session=()=>window.RefitAccountSession;
 const q=s=>overlay.querySelector(s);
 const live=n=>overlay&&!overlay.hidden&&epoch===n&&session()?.user?.id===actor;
 function close(){epoch++;if(overlay){overlay.hidden=true;overlay.innerHTML='';}rows=[];link=null;actor=null;}
 function mount(){document.querySelectorAll('#trainerOverlay .trainer-nav').forEach(nav=>{if(nav.querySelector('[data-ot-open]'))return;const b=document.createElement('button');b.type='button';b.dataset.otOpen='';b.textContent='OT 사전 문진';b.onclick=open;nav.append(b);});}
 new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount();
 window.addEventListener('refit:session-ended',close);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay&&!overlay.hidden){e.stopImmediatePropagation();close();}},true);
 async function open(){
 const s=session();if(!s)return;actor=s.user.id;const n=++epoch;
 if(!overlay){overlay=document.createElement('div');overlay.className='ot-overlay';document.body.append(overlay);}
 overlay.hidden=false;overlay.innerHTML=`<section class="ot-panel" role="dialog" aria-modal="true" aria-label="OT 사전 문진"><header class="ot-head"><h2>OT 사전 문진</h2><button type="button" class="ot-secondary" id="otClose">닫기</button></header><p class="ot-count">가입 전 첫 상담부터 차근차근</p><div id="otContent"></div><p class="ot-status ot-card" id="otAdminStatus" role="status">불러오는 중…</p></section>`;
 q('#otClose').onclick=close;q('#otClose').focus();
 try{const [a,b]=await Promise.all([s.client.from('ot_intake_links').select('token,enabled').eq('trainer_id',actor).maybeSingle(),s.client.from('ot_intakes').select('*').eq('trainer_id',actor).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(200)]);if(!live(n))return;link=unwrap(a);rows=unwrap(b)||[];render();q('#otAdminStatus').textContent='';}catch(e){if(live(n))q('#otAdminStatus').textContent='OT 기능을 불러오지 못했어요. '+errorMessage(e);}
 }
 function linkURL(){const u=new URL('./ot.html',location.href);u.search='';u.hash=link.token;return u.href;}
 function render(){
 q('#otContent').innerHTML=`<section class="ot-card"><h3>1. 운동 전에 링크 보내기</h3><p>회원가입 없이 작성하며 답변은 내 접수함에만 들어옵니다.</p>${link?`<label class="ot-field">내 문진 링크<input id="otLink" readonly value="${esc(linkURL())}"></label><p>${link.enabled?'접수 중':'접수 중지됨 — 다시 켜기 전에는 제출할 수 없어요.'}</p><div class="ot-row"><button class="ot-action" id="otCopy" ${link.enabled?'':'disabled'}>링크 복사</button><button class="ot-secondary" id="otToggle">${link.enabled?'접수 중지':'접수 다시 켜기'}</button><button class="ot-secondary" id="otRotate">새 링크로 교체</button></div>`:'<button id="otCreate" class="ot-action">내 문진 링크 만들기</button>'}<p class="ot-small">실제 답변은 보관 기간 90일. 내 회원을 선택해 문진표를 연결하세요. 계정에서 확인이 필요한 경우 회원에게 본인 확인을 요청해요. 링크를 교체해도 기존 접수는 유지됩니다.</p></section><details class="ot-card ot-guide"><summary>처음 사용하시나요? · 사용 방법</summary><ol><li>내 문진 링크를 만들고 복사하세요.</li><li>OT 전에 회원에게 직접 전달하세요. 예: “첫 운동 준비를 위해 약 2분만 작성해주세요. 가입은 필요 없어요.”</li><li>아래 접수함에서 새로고침하고 이름을 눌러 답변을 확인하세요.</li><li>OT 후 상태, 상담 메모, 첫 개인운동 계획을 저장하세요. 계획은 내 상담용이며 회원에게 자동 발송되지 않습니다.</li><li>다음 상담 때 운동을 해봤는지 확인하고 필요하면 PT를 안내하세요. PT 등록 표시는 수동 관리이며 결제와 연결되지 않습니다.</li></ol><a class="ot-secondary" href="./ot-guide.html" target="_blank" rel="noopener">안내문 크게 보기</a></details><section class="ot-card"><div class="ot-row"><h3>2. OT 접수함 · ${rows.length}${rows.length===200?'건 (최근 200건)':'명'}</h3><button id="otRefresh" class="ot-secondary">새로고침</button></div><label class="ot-field">이름 검색<input id="otSearch" type="search" placeholder="회원 이름"></label><label class="ot-field">진행 상태<select id="otFilter"><option value="">전체</option>${Object.entries(statuses).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><div id="otRows" class="ot-list"></div></section>`;
 q('#otSearch').oninput=renderRows;q('#otFilter').onchange=renderRows;q('#otRefresh').onclick=open;
 if(link){q('#otCopy').onclick=async()=>{try{await navigator.clipboard.writeText(linkURL());q('#otAdminStatus').textContent='링크를 복사했어요. 원하는 채팅방에 직접 붙여넣어 보내주세요.';}catch{q('#otLink').select();q('#otAdminStatus').textContent='위 링크를 길게 눌러 복사해주세요.';}};q('#otToggle').onclick=()=>saveLink({enabled:!link.enabled});q('#otRotate').onclick=()=>{if(confirm('기존 링크는 사용할 수 없게 됩니다. 새 링크로 교체할까요?'))saveLink({token:crypto.randomUUID(),enabled:true});};}
 else q('#otCreate').onclick=()=>saveLink({token:crypto.randomUUID(),enabled:true});renderRows();
 }
 async function saveLink(values){const n=epoch,s=session();if(!s||s.user.id!==actor)return;overlay.querySelectorAll('#otContent button').forEach(b=>b.disabled=true);try{const r=unwrap(await s.client.from('ot_intake_links').upsert({trainer_id:actor,...(link||{}),...values,updated_at:new Date().toISOString()}).select('token,enabled').single());if(!live(n))return;link=r;render();q('#otAdminStatus').textContent='문진 링크 설정을 저장했어요.';}catch(e){if(live(n)){render();q('#otAdminStatus').textContent=errorMessage(e);}}}
 function renderRows(){const term=q('#otSearch').value.trim(),filter=q('#otFilter').value;const filtered=rows.filter(r=>r.name.includes(term)&&(!filter||r.status===filter));
 q('#otRows').innerHTML=filtered.length?filtered.map(r=>`<details class="ot-person" data-id="${esc(r.id)}"><summary>${esc(r.name)} · ${statuses[r.status]}<span>${esc(new Date(r.created_at).toLocaleDateString('ko-KR'))} 접수 · ${esc(r.goal.slice(0,60))} ▾</span></summary><div class="ot-intake-actions"><button class="ot-secondary ot-danger" type="button" data-ot-delete>문진표 삭제</button></div><details class="ot-contact-fold"><summary>연락처 확인</summary><p class="ot-contact">${esc(r.phone)}</p></details>${window.PacefitOTAnatomy.trainerSummary(r,false)}<details class="ot-management-fold"><summary>회원 연결 · 상담 메모 · 첫 계획 관리</summary><p class="ot-small">제출자 자기 기재 정보 · ${esc(r.consent_version)} 동의 · ${esc(new Date(r.expires_at).toLocaleDateString('ko-KR'))} 조회 종료</p><form data-ot-edit><label class="ot-field">상태<select name="status">${Object.entries(statuses).map(([k,v])=>`<option value="${k}" ${r.status===k?'selected':''}>${v}</option>`).join('')}</select></label><label class="ot-field">상담 메모 · 트레이너만 확인<textarea name="note" maxlength="2000">${esc(r.trainer_note)}</textarea></label><label class="ot-field">첫 개인운동 계획 · 내 상담용<textarea name="plan" maxlength="2000" placeholder="예: 레그프레스 2세트, 걷기 10분. OT에서 확인한 수준에 맞게 작성하세요.">${esc(r.first_plan)}</textarea></label><div class="ot-row"><button class="ot-action" type="submit">관리 내용 저장</button></div><output role="status"></output></form></details></details>`).join(''):'<p>해당하는 접수가 없어요. 링크를 보낸 뒤 새로고침해주세요.</p>';
 window.PacefitOTConnections?.trainerRows(q('#otRows'),rows);
 q('#otRows').querySelectorAll('[data-id]').forEach(card=>{const row=rows.find(r=>r.id===card.dataset.id),form=card.querySelector('form'),out=form.querySelector('output');form.onsubmit=async ev=>{ev.preventDefault();const n=epoch,s=session();if(!s||s.user.id!==actor)return;const d=new FormData(form);form.querySelectorAll('button').forEach(b=>b.disabled=true);try{const version=unwrap(await s.client.rpc('ot_intake_update',{intake_id:row.id,expected_version:row.version,next_status:d.get('status'),note:d.get('note'),plan:d.get('plan')}));if(!live(n))return;Object.assign(row,{version,status:d.get('status'),trainer_note:d.get('note'),first_plan:d.get('plan')});card.querySelector('summary').firstChild.textContent=row.name+' · '+statuses[row.status];out.textContent='저장했어요.';}catch(e){if(live(n))out.textContent=errorMessage(e);}finally{form.querySelectorAll('button').forEach(b=>b.disabled=false);}};card.querySelector('[data-ot-delete]').onclick=async()=>{if(!confirm(row.name+'님의 이 문진표와 문진 상담 메모를 삭제할까요? 회원 정보와 수업일지는 유지되며 문진표는 복구할 수 없어요.'))return;const n=epoch,s=session();if(!s||s.user.id!==actor)return;try{const deleted=unwrap(await s.client.from('ot_intakes').delete().eq('id',row.id).eq('trainer_id',actor).select('id'));if(!deleted?.length)throw Error('삭제를 확인하지 못했어요. 새로고침해주세요.');if(live(n)){rows=rows.filter(r=>r.id!==row.id);render();q('#otAdminStatus').textContent='선택한 문진표만 삭제했어요. 회원과 수업일지는 유지돼요.';}}catch(e){if(live(n))out.textContent=errorMessage(e);}};});
 }
 window.PacefitOTAdmin={open};
 // Contain keyboard focus while the OT dialog is open.
 document.addEventListener('keydown',ev=>{if(ev.key!=='Tab'||!overlay||overlay.hidden)return;const els=[...overlay.querySelectorAll('button,input,select,textarea,a[href],summary')].filter(x=>!x.disabled&&x.getClientRects().length);if(!els.length)return;const first=els[0],last=els[els.length-1];if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus();}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus();}});
})();

/* Explicit, member-approved association; no automatic identity matching. */
(()=>{
 const esc=window.PacefitOT.esc,session=()=>window.RefitAccountSession;
 const unwrap=r=>{if(r.error)throw Error(r.error.message);return r.data;};
 const labels={pending:'회원 확인 대기',approved:'연결 완료',declined:'회원 거절',revoked:'연결 해제'};
 const date=v=>new Date(v).toLocaleDateString('ko-KR');
 const valid=(s,host)=>host.isConnected&&session()?.user?.id===s.user.id;
 const list=async s=>unwrap(await s.client.rpc('ot_connection_list'))||[];
 function trainerDetails(row){
  return `<p class="ot-small">${esc(date(row.created_at))} 작성 · ${esc(date(row.expires_at))} 조회 종료</p>${window.PacefitOTAnatomy.trainerSummary(row)}<h4>첫 운동 계획 · 상담 참고</h4><div class="ot-answer">${esc(row.first_plan||'미작성')}</div>`;
 }
 function details(row){return `<p class="ot-small">${esc(date(row.created_at))} 작성 · ${esc(date(row.expires_at))} 조회 종료</p>${[['배우고 싶은 운동',[...(row.preparation?.learn_exercises||[]),row.preparation?.learn_other].filter(Boolean).join(' · ')||'미선택 · OT에서 함께 정하기'],['한 번에 가능한 시간',row.preparation?.session_minutes||'미작성'],['트레이너에게 미리 할 말',row.preparation?.trainer_message||'미작성'],['운동 목표',row.goal],['운동 경험',row.experience],['가능 횟수',row.frequency],['운동의 어려움',row.difficulty],['건강 참고사항',row.health_consent?row.health_note:'별도 동의 없음'],['첫 운동 계획 · 상담 참고',row.first_plan]].map(([k,v])=>`<p><strong>${k}</strong><br><span class="ot-answer">${esc(v||'미작성')}</span></p>`).join('')}<p class="ot-small">현재 상태가 바뀌었다면 담당 트레이너에게 알려주세요. 기존 프로필·운동 기록은 덮어쓰지 않습니다.</p>`;}
 async function trainerRows(host,intakes){
  const s=session();if(!s)return;
  try{
   const [connections,links]=await Promise.all([list(s),s.client.from('trainer_member_links').select('member_id').eq('trainer_id',s.user.id).eq('status','active').then(unwrap)]);
   const ids=(links||[]).map(l=>l.member_id);
   const profiles=ids.length?unwrap(await s.client.from('user_app_data').select('user_id,profile:payload->profile').in('user_id',ids)):[];
   if(!valid(s,host))return;
   host.querySelectorAll('.ot-connect-box').forEach(section=>section.remove());
   window.PacefitQuestionnaireSend?.mountInbox(host,intakes,{connections,profiles,ids,onChanged:()=>trainerRows(host,intakes)});
  }catch(e){if(valid(s,host)){const p=document.createElement('p');p.className='ot-status is-error';p.textContent='회원 연결 기능: '+e.message;host.prepend(p);}}
 }
 function mountMember(host){if(!host)return;let b=host.querySelector('[data-ot-member-open]');if(!b){b=document.createElement('button');b.type='button';b.className='ot-secondary';b.dataset.otMemberOpen='';b.textContent='OT 문진 연결 · 확인 요청';b.onclick=openMember;host.append(b);}const s=session();b.hidden=!s?.user;if(!s?.user||b.dataset.actor===s.user.id)return;b.dataset.actor=s.user.id;list(s).then(rows=>{if(!valid(s,b))return;const count=rows.filter(c=>c.member_id===s.user.id&&c.status==='pending').length;b.textContent='OT 문진 연결'+(count?` · 확인 요청 ${count}건`:' · 확인 요청');}).catch(()=>{});}
 async function openMember(){
  const s=session();if(!s){alert('로그인 후 확인할 수 있어요.');return;}
  document.getElementById('otMemberDialog')?.remove();const d=document.createElement('dialog');d.id='otMemberDialog';d.className='ot-member-dialog';d.innerHTML='<header class="ot-row"><h2>내 OT 문진</h2><button type="button" class="ot-secondary" data-close>닫기</button></header><p>불러오는 중…</p>';document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove());d.showModal();
  async function render(){
   try{const rows=(await list(s)).filter(c=>c.member_id===s.user.id);if(!valid(s,d))return;
    d.innerHTML=`<header class="ot-row"><h2>내 OT 문진</h2><button type="button" class="ot-secondary" data-close>닫기</button></header><p class="ot-small">본인 문진인지 담당 트레이너와 확인한 뒤 연결해주세요. 자동으로 동의나 프로필이 바뀌지 않습니다.</p>${rows.length?rows.map(c=>`<section class="ot-card" data-connection="${esc(c.id)}"><h3>${esc(c.trainer_name)} · ${labels[c.status]}</h3><p>${esc(date(c.submitted_at))} 작성한 OT 문진</p>${c.status==='pending'?`<label class="ot-check"><input type="checkbox" data-self-confirm>제가 작성한 문진임을 확인했고, 문진 답변과 첫 운동 계획을 내 계정에서 조회하는 데 동의합니다.</label><p class="ot-small">이 화면에는 본인 확인 전 답변을 표시하지 않습니다. 모르는 문진이면 거절해주세요.</p><button class="ot-action" type="button" data-decision="approve" disabled>본인 문진 연결 승인</button><button class="ot-secondary" type="button" data-decision="decline">내 문진 아님 · 거절</button>`:c.status==='approved'?'<details><summary>문진·첫 운동 계획 보기</summary><div data-answers></div></details><button class="ot-secondary" type="button" data-decision="revoke">문진 연결 해제</button>':''}<output role="status"></output></section>`).join(''):'<p>대기 중이거나 연결된 문진이 없어요. 트레이너에게 기존 문진 연결을 요청해주세요.</p>'}`;
    d.querySelector('[data-close]').onclick=()=>d.close();
    d.querySelectorAll('[data-connection]').forEach(card=>{const c=rows.find(c=>c.id===card.dataset.connection),out=card.querySelector('output');card.querySelector('[data-self-confirm]')?.addEventListener('change',e=>card.querySelector('[data-decision=approve]').disabled=!e.target.checked);
     card.querySelectorAll('[data-decision]').forEach(b=>b.onclick=async()=>{if(b.dataset.decision==='revoke'&&!confirm('계정에서 문진 연결을 해제할까요? 원래 상담 기록의 보관 기간은 유지됩니다.'))return;b.disabled=true;try{unwrap(await s.client.rpc('ot_connection_respond',{connection_id:c.id,expected_version:c.version,decision:b.dataset.decision}));if(valid(s,d))await render();}catch(e){out.textContent=e.message;b.disabled=false;}});
     const fold=card.querySelector('details');if(fold)fold.ontoggle=async()=>{const target=card.querySelector('[data-answers]');if(!fold.open||target.dataset.loaded)return;target.textContent='불러오는 중…';try{const row=unwrap(await s.client.rpc('ot_connection_detail',{target_intake:c.intake_id}));if(!valid(s,d))return;target.innerHTML=row?details(row):'만료되었거나 연결이 해제됐어요.';target.dataset.loaded='true';}catch(e){target.textContent=e.message;}};
    });
   }catch(e){if(valid(s,d))d.querySelector('p').textContent=e.message;}
  }await render();
 }
 async function memberDetail(host,memberId){const s=session();if(!s||!host)return;try{const rows=(await list(s)).filter(c=>c.member_id===memberId&&c.trainer_id===s.user.id&&c.status==='approved');if(!valid(s,host)||!rows.length)return;const section=document.createElement('section');section.className='ot-connect-box';section.innerHTML='<h3>연결된 OT 문진</h3>';host.append(section);for(const c of rows){const fold=document.createElement('details');fold.innerHTML=`<summary>${esc(date(c.submitted_at))} OT 문진 · 첫 운동 계획</summary><div></div>`;section.append(fold);fold.ontoggle=async()=>{if(!fold.open)return;try{const r=unwrap(await s.client.rpc('ot_connection_detail',{target_intake:c.intake_id}));if(valid(s,host))fold.querySelector('div').innerHTML=r?trainerDetails(r):'연결 상태를 다시 확인해주세요.';}catch(e){if(valid(s,host))fold.querySelector('div').textContent=e.message;}};}}catch(e){if(valid(s,host)){const p=document.createElement('p');p.textContent='OT 연결 조회 실패: '+e.message;host.append(p);}}}
 function mount(){mountMember(document.querySelector('.pf-header-menu-items'));}
 new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount();window.addEventListener('refit:session-ready',mount);window.addEventListener('refit:session-ended',()=>{document.getElementById('otMemberDialog')?.remove();document.querySelectorAll('[data-ot-member-open]').forEach(b=>{b.hidden=true;delete b.dataset.actor;});});
 window.PacefitOTConnections={trainerRows,mountMember,memberDetail,openMember};
})();

// Situation-specific sprout tips are mounted by sprout-context.js; no automatic intro modal.
