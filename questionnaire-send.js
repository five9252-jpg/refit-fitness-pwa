/* Trainer-owned intake link: visible entry points and explicit sharing. */
(function(root){'use strict';
 const dialogs=new Set(),session=()=>root.RefitAccountSession;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function current(s,d){return d.isConnected&&session()?.user?.id===s.user.id&&session()?.client===s.client;}
 function dialog(title){const d=document.createElement('dialog');d.className='dc-dialog qs-dialog';d.setAttribute('aria-label',title);d.innerHTML=`<header><strong>${esc(title)}</strong><button type="button" aria-label="닫기">×</button></header><div class="dc-body"></div>`;d.querySelector('header button').onclick=()=>d.close();d.addEventListener('close',()=>{dialogs.delete(d);d.remove();},{once:true});document.body.append(d);dialogs.add(d);d.showModal();return d;}
 function checked(r){if(r.error)throw r.error;return r.data;}
 function url(token){const u=new URL('./ot.html',location.href);u.search='';u.hash=token;return u.href;}
 async function open(){const s=session();if(!s?.user||!s.client)return;const d=dialog('문진표 보내기'),b=d.querySelector('.dc-body');b.innerHTML='<p role="status">내 문진표 링크를 불러오는 중…</p>';let link;
  const live=()=>current(s,d);
  function render(){if(!live())return;b.innerHTML=`<p>회원가입 없이 작성할 수 있어요. 답변은 내 문진 접수함에서 확인해요.</p>${link?.enabled?`<label class="qs-link">문진표 링크<input readonly aria-label="문진표 링크" value="${esc(url(link.token))}"></label><div class="qs-actions"><button type="button" class="dc-primary" data-copy>링크 복사</button><button type="button" data-share>공유하기</button></div><p class="dc-muted">카카오톡·문자 등에서 받는 사람을 확인하고 보내주세요. 이 링크는 내 공통 문진표이며 특정 회원과 자동 연결되지 않아요.</p>`:`<p>${link?'문진표 접수가 중지되어 있어요. 다시 켠 뒤 보낼 수 있어요.':'처음 한 번 문진표 링크를 만들면 계속 사용할 수 있어요.'}</p><button type="button" class="dc-primary" data-enable>${link?'접수 다시 켜기':'문진표 링크 만들기'}</button>`}<p role="status" data-status></p>`;
   const out=b.querySelector('[data-status]');
   b.querySelector('[data-copy]')?.addEventListener('click',async()=>{if(!live())return;try{await navigator.clipboard.writeText(url(link.token));if(live())out.textContent='복사했어요. 원하는 채팅방에 붙여넣어 보내주세요.';}catch{if(live()){b.querySelector('input').select();out.textContent='링크를 길게 눌러 복사해주세요.';}}});
   const share=b.querySelector('[data-share]');if(share){share.hidden=!navigator.share;share.onclick=async()=>{if(!live())return;share.disabled=true;try{await navigator.share({title:'페이스핏 운동 전 문진표',text:'첫 운동 준비를 위해 문진표를 작성해주세요. 회원가입은 필요 없어요.',url:url(link.token)});if(live())out.textContent='공유창을 닫았어요. 전송 여부는 선택한 앱에서 확인해주세요.';}catch(e){if(live()&&e.name!=='AbortError')out.textContent='공유창을 열지 못했어요. 링크 복사를 이용해주세요.';}finally{share.disabled=false;}};}
   b.querySelector('[data-enable]')?.addEventListener('click',async e=>{if(!live())return;const btn=e.currentTarget;btn.disabled=true;try{const value={trainer_id:s.user.id,token:link?.token||crypto.randomUUID(),enabled:true,updated_at:new Date().toISOString()};const next=checked(await s.client.from('ot_intake_links').upsert(value).select('token,enabled').single());if(live()){link=next;render();}}catch(error){if(live()){out.textContent='설정하지 못했어요. '+error.message;btn.disabled=false;}}});
  }
  try{link=checked(await s.client.from('ot_intake_links').select('token,enabled').eq('trainer_id',s.user.id).maybeSingle());render();}catch(error){if(live()){b.innerHTML='<p role="status"></p><button type="button">다시 시도</button>';b.querySelector('p').textContent='문진표 링크를 불러오지 못했어요. '+error.message;b.querySelector('button').onclick=()=>{d.close();open();};}}
 }
 function mount(){const host=document.querySelector('#trainerContent');if(host&&!host.querySelector('[data-qs-entry]')){const section=document.createElement('section');section.className='trainer-card qs-entry';section.dataset.qsEntry='';section.innerHTML='<div><strong>운동 전 문진표</strong><p>가입 전 회원에게도 링크로 보내요.</p></div><div class="qs-entry-actions"><button type="button" class="trainer-primary" data-send>문진표 보내기</button><button type="button" class="trainer-subtle" data-inbox>문진 답변 보기</button></div>';section.querySelector('[data-send]').onclick=open;section.querySelector('[data-inbox]').onclick=()=>root.PacefitOTAdmin?.open();host.prepend(section);}
  for(const head of document.querySelectorAll('.dc-member-head')){if(head.parentElement.querySelector('[data-qs-member]'))continue;const button=document.createElement('button');button.type='button';button.dataset.qsMember='';button.className='dc-primary';button.textContent='문진표 보내기';button.onclick=open;head.after(button);}
 }
 new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});mount();
 function registered(){const d=dialog('회원 등록 완료'),b=d.querySelector('.dc-body');b.innerHTML='<p>회원을 등록했어요. 첫 운동 전에 문진표를 보내보세요.</p><div class="qs-actions"><button type="button" class="dc-primary" data-send>문진표 보내기</button><button type="button" data-later>나중에</button></div>';b.querySelector('[data-send]').onclick=()=>{d.close();open();};b.querySelector('[data-later]').onclick=()=>d.close();}
 root.addEventListener('refit:session-ended',()=>dialogs.forEach(d=>d.close()));
 root.PacefitQuestionnaireSend={open,registered};
})(window);
