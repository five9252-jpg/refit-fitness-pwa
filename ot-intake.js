(()=>{
 'use strict';
 const VERSION='ot-20261216-v1';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const statuses={new:'새 접수',scheduled:'OT 예정',done:'OT 완료',followup:'후속 확인',pt:'PT 등록'};
 const unwrap=r=>{if(r.error)throw Error(r.error.message);return r.data;};
 const errorMessage=e=>/fetch|network/i.test(e.message)?'연결을 확인하고 다시 시도해주세요. 입력한 내용은 이 화면에 유지됩니다.':e.message||'처리하지 못했어요. 다시 시도해주세요.';
 const uuid=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v||'');
 function readAnswers(form){const d=new FormData(form);return {name:String(d.get('name')||'').trim(),phone:String(d.get('phone')||''),goal:String(d.get('goal')||'').trim(),experience:d.get('experience'),frequency:d.get('frequency'),difficulty:String(d.get('difficulty')||'').trim(),health_note:d.get('health_consent')?String(d.get('health_note')||'').trim():'',health_consent:d.get('health_consent')==='on',basic_consent:d.get('basic_consent')==='on',consent_version:VERSION,website:String(d.get('website')||'')};}
 window.PacefitOT={esc,uuid,readAnswers,statuses};
 async function guest(){
 const q=s=>document.querySelector(s),form=q('#otForm'),message=q('#otMessage'),cfg=window.REFIT_CONFIG,privacy=cfg?.privacy||{};
 let token=location.hash.slice(1);if(token.startsWith('token='))token=token.slice(6);
 const fail=e=>{message.textContent=errorMessage(e);message.classList.add('is-error');};
 if(!uuid(token)){q('#otTitle').textContent='문진 링크를 확인해주세요';fail(Error('담당 트레이너에게 받은 전체 링크로 다시 열어주세요.'));return;}
 if(!window.supabase||!cfg?.supabaseUrl){fail(Error('연결 설정을 불러오지 못했어요. 새로고침해주세요.'));return;}
 const db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabasePublishableKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
 try{
 const context=unwrap(await db.rpc('ot_intake_context',{link_token:token}));if(!context)throw Error('만료되었거나 중지된 링크입니다. 담당 트레이너에게 문의해주세요.');
 q('#otTitle').textContent=context.trainer_name+'님과 첫 운동 준비';
 q('#otPrivacy').innerHTML=`<p>운영자: ${esc(privacy.operatorName)} · 문의: ${esc(privacy.contactEmail)}<br>제공받는 사람: ${esc(context.trainer_name)}(이 링크의 담당 트레이너)<br>목적: OT 준비, 상담 및 후속 운동 관리. 제출한 답변과 트레이너 상담 메모는 제출일로부터 90일간 조회하며, 이후 일일 정리 시 삭제합니다(최대 91일). 탈퇴 여부와 별개로 적용되며 그전에 삭제를 요청할 수 있습니다.</p><p>주민등록번호·주소·사진은 받지 않습니다. 답변은 Supabase 서울 리전에 저장하며 별도 AI 분석에 보내지 않습니다. 담당 트레이너만 앱에서 열람합니다. <a href="./privacy.html#ot-intake" target="_blank" rel="noopener">개인정보 안내 자세히 보기</a></p>`;
 q('#otDoneContact').textContent='삭제·문의: '+privacy.contactEmail;
 form.hidden=false;message.textContent='';
 form.elements.health_consent.onchange=()=>{form.elements.health_note.disabled=!form.elements.health_consent.checked;if(!form.elements.health_consent.checked)form.elements.health_note.value='';};
 let requestId=crypto.randomUUID(),pending=null;
 form.onsubmit=async ev=>{ev.preventDefault();if(!form.reportValidity())return;const answers=readAnswers(form);if(!/^[0-9]{9,15}$/.test(answers.phone.replace(/\D/g,''))){fail(Error('연락처를 확인해주세요.'));return;}
 // Keep the same request on a network retry, even if the response was lost.
 if(!pending)pending={answers,id:requestId};q('#otSubmit').disabled=true;message.textContent='보내는 중…';message.classList.remove('is-error');
 try{const result=unwrap(await db.rpc('ot_intake_submit',{link_token:token,submission_id:pending.id,answers:pending.answers}));if(!result?.accepted)throw Error('접수 확인을 받지 못했어요. 다시 시도해주세요.');form.reset();form.hidden=true;message.textContent='';q('#otDone').hidden=false;q('#otDone').focus();}
 catch(e){if(!/fetch|network/i.test(e.message)){pending=null;requestId=crypto.randomUUID();}fail(e);}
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
 q('#otContent').innerHTML=`<section class="ot-card"><h3>1. 운동 전에 링크 보내기</h3><p>회원가입 없이 작성하며 답변은 내 접수함에만 들어옵니다.</p>${link?`<label class="ot-field">내 문진 링크<input id="otLink" readonly value="${esc(linkURL())}"></label><p>${link.enabled?'접수 중':'접수 중지됨 — 다시 켜기 전에는 제출할 수 없어요.'}</p><div class="ot-row"><button class="ot-action" id="otCopy" ${link.enabled?'':'disabled'}>링크 복사</button><button class="ot-secondary" id="otToggle">${link.enabled?'접수 중지':'접수 다시 켜기'}</button><button class="ot-secondary" id="otRotate">새 링크로 교체</button></div>`:'<button id="otCreate" class="ot-action">내 문진 링크 만들기</button>'}<p class="ot-small">실제 답변은 보관 기간 90일. 가입 계정과 자동 연결하지 않습니다. 링크를 교체해도 기존 접수는 유지됩니다.</p></section><details class="ot-card ot-guide"><summary>처음 사용하시나요? · 사용 방법</summary><ol><li>내 문진 링크를 만들고 복사하세요.</li><li>OT 전에 회원에게 직접 전달하세요. 예: “첫 운동 준비를 위해 약 2분만 작성해주세요. 가입은 필요 없어요.”</li><li>아래 접수함에서 새로고침하고 이름을 눌러 답변을 확인하세요.</li><li>OT 후 상태, 상담 메모, 첫 개인운동 계획을 저장하세요. 계획은 내 상담용이며 회원에게 자동 발송되지 않습니다.</li><li>다음 상담 때 운동을 해봤는지 확인하고 필요하면 PT를 안내하세요. PT 등록 표시는 수동 관리이며 결제와 연결되지 않습니다.</li></ol><a class="ot-secondary" href="./ot-guide.html" target="_blank" rel="noopener">안내문 크게 보기</a></details><section class="ot-card"><div class="ot-row"><h3>2. OT 접수함 · ${rows.length}${rows.length===200?'건 (최근 200건)':'명'}</h3><button id="otRefresh" class="ot-secondary">새로고침</button></div><label class="ot-field">이름 검색<input id="otSearch" type="search" placeholder="회원 이름"></label><label class="ot-field">진행 상태<select id="otFilter"><option value="">전체</option>${Object.entries(statuses).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><div id="otRows" class="ot-list"></div></section>`;
 q('#otSearch').oninput=renderRows;q('#otFilter').onchange=renderRows;q('#otRefresh').onclick=open;
 if(link){q('#otCopy').onclick=async()=>{try{await navigator.clipboard.writeText(linkURL());q('#otAdminStatus').textContent='링크를 복사했어요. 원하는 채팅방에 직접 붙여넣어 보내주세요.';}catch{q('#otLink').select();q('#otAdminStatus').textContent='위 링크를 길게 눌러 복사해주세요.';}};q('#otToggle').onclick=()=>saveLink({enabled:!link.enabled});q('#otRotate').onclick=()=>{if(confirm('기존 링크는 사용할 수 없게 됩니다. 새 링크로 교체할까요?'))saveLink({token:crypto.randomUUID(),enabled:true});};}
 else q('#otCreate').onclick=()=>saveLink({token:crypto.randomUUID(),enabled:true});renderRows();
 }
 async function saveLink(values){const n=epoch,s=session();if(!s||s.user.id!==actor)return;overlay.querySelectorAll('#otContent button').forEach(b=>b.disabled=true);try{const r=unwrap(await s.client.from('ot_intake_links').upsert({trainer_id:actor,...(link||{}),...values,updated_at:new Date().toISOString()}).select('token,enabled').single());if(!live(n))return;link=r;render();q('#otAdminStatus').textContent='문진 링크 설정을 저장했어요.';}catch(e){if(live(n)){render();q('#otAdminStatus').textContent=errorMessage(e);}}}
 function renderRows(){const term=q('#otSearch').value.trim(),filter=q('#otFilter').value;const filtered=rows.filter(r=>r.name.includes(term)&&(!filter||r.status===filter));
 q('#otRows').innerHTML=filtered.length?filtered.map(r=>`<details class="ot-person" data-id="${esc(r.id)}"><summary>${esc(r.name)} · ${statuses[r.status]}<span>${esc(new Date(r.created_at).toLocaleDateString('ko-KR'))} 접수 · ${esc(r.goal.slice(0,60))} ▾</span></summary><p class="ot-contact">연락처: ${esc(r.phone)}</p>${[['운동 목표',r.goal],['운동 경험',r.experience],['가능 횟수',r.frequency],['혼자 운동할 때 어려운 점',r.difficulty||'미작성'],['건강·부상 참고사항',r.health_consent?(r.health_note||'미작성'):'선택 동의 없음 · 수집하지 않음']].map(([k,v])=>`<p><strong>${k}</strong><br><span class="ot-answer">${esc(v)}</span></p>`).join('')}<p class="ot-small">제출자 자기 기재 정보 · ${esc(r.consent_version)} 동의 · ${esc(new Date(r.expires_at).toLocaleDateString('ko-KR'))} 조회 종료</p><form data-ot-edit><label class="ot-field">상태<select name="status">${Object.entries(statuses).map(([k,v])=>`<option value="${k}" ${r.status===k?'selected':''}>${v}</option>`).join('')}</select></label><label class="ot-field">상담 메모 · 트레이너만 확인<textarea name="note" maxlength="2000">${esc(r.trainer_note)}</textarea></label><label class="ot-field">첫 개인운동 계획 · 내 상담용<textarea name="plan" maxlength="2000" placeholder="예: 레그프레스 2세트, 걷기 10분. OT에서 확인한 수준에 맞게 작성하세요.">${esc(r.first_plan)}</textarea></label><div class="ot-row"><button class="ot-action" type="submit">관리 내용 저장</button><button class="ot-secondary ot-danger" type="button" data-ot-delete>문진 삭제</button></div><output role="status"></output></form></details>`).join(''):'<p>해당하는 접수가 없어요. 링크를 보낸 뒤 새로고침해주세요.</p>';
 q('#otRows').querySelectorAll('[data-id]').forEach(card=>{const row=rows.find(r=>r.id===card.dataset.id),form=card.querySelector('form'),out=form.querySelector('output');form.onsubmit=async ev=>{ev.preventDefault();const n=epoch,s=session();if(!s||s.user.id!==actor)return;const d=new FormData(form);form.querySelectorAll('button').forEach(b=>b.disabled=true);try{const version=unwrap(await s.client.rpc('ot_intake_update',{intake_id:row.id,expected_version:row.version,next_status:d.get('status'),note:d.get('note'),plan:d.get('plan')}));if(!live(n))return;Object.assign(row,{version,status:d.get('status'),trainer_note:d.get('note'),first_plan:d.get('plan')});card.querySelector('summary').firstChild.textContent=row.name+' · '+statuses[row.status];out.textContent='저장했어요.';}catch(e){if(live(n))out.textContent=errorMessage(e);}finally{form.querySelectorAll('button').forEach(b=>b.disabled=false);}};form.querySelector('[data-ot-delete]').onclick=async()=>{if(!confirm('이 문진과 상담 메모를 영구 삭제할까요?'))return;const n=epoch,s=session();if(!s||s.user.id!==actor)return;try{const deleted=unwrap(await s.client.from('ot_intakes').delete().eq('id',row.id).eq('trainer_id',actor).select('id'));if(!deleted?.length)throw Error('삭제를 확인하지 못했어요. 새로고침해주세요.');if(live(n)){rows=rows.filter(r=>r.id!==row.id);render();q('#otAdminStatus').textContent='문진을 삭제했어요.';}}catch(e){if(live(n))out.textContent=errorMessage(e);}};});
 }
 // Contain keyboard focus while the OT dialog is open.
 document.addEventListener('keydown',ev=>{if(ev.key!=='Tab'||!overlay||overlay.hidden)return;const els=[...overlay.querySelectorAll('button,input,select,textarea,a[href],summary')].filter(x=>!x.disabled&&x.getClientRects().length);if(!els.length)return;const first=els[0],last=els[els.length-1];if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus();}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus();}});
})();
