/* Role-specific illustrated first-use guide. No member records or network queries. */
(function(root){'use strict';
 const slides={
 personal:[
 {art:'personal-overview',title:'운동·식단·데이터를 한곳에서',lead:'오늘의 기록이 쌓이면 지난 운동을 다시 확인할 수 있어요.',points:['운동: 무게·횟수·세트를 간편하게 기록해요.','식단: 먹은 음식과 분량을 남겨요.','기록: 날짜별 운동과 기록 데이터를 확인해요.'],coach:'운동도 식단도, 내 페이스로 하나씩 해봐요!'},
 {art:'personal-workout',title:'한 세트씩 편하게 남겨요',lead:'운동을 찾고 숫자를 눌러 무게와 횟수를 입력해요.',points:['운동 이름은 일부만 검색해도 돼요. 목록에 없으면 직접 입력해요.','입력한 세트 다음에 이어 적고, 같은 내용은 복사해요.','운동을 마친 뒤 저장해야 기록이 남아요. 맨몸은 0kg으로 입력해요.'],coach:'숫자만 톡톡! 오늘 한 만큼만 기록해요.'},
 {art:'personal-diet',title:'무엇을 얼마나 먹었는지',lead:'추천 식단의 분량과 영양을 확인하고 실제 먹은 양을 기록해요.',points:['목표에 쓰는 기초대사량·활동량과 최근 신체 수치를 확인해요.','음식별 g·ml와 탄수화물·단백질·지방을 함께 살펴요.','추천은 참고값이에요. 실제 먹은 음식과 분량으로 바꿔 저장해요.'],coach:'이름만 말고 양도 함께! 먹은 만큼 맞춰요.'},
 {art:'personal-data',title:'쌓인 기록으로 변화를 봐요',lead:'기록 화면에서 날짜를 고르면 저장한 운동을 다시 볼 수 있어요.',points:['운동한 날과 횟수, 날짜별 운동 내용을 확인해요.','같은 운동의 지난 무게·횟수와 지금 기록을 비교해요.','아직 기록이 없다면 첫 운동부터 남겨요. 변화는 실제 저장 기록 기준이에요.'],coach:'작은 기록도 모이면 나만의 운동 데이터가 돼요!'}],
 trainer:[
 {art:'trainer-member',title:'가입 전 회원도 관리하세요',lead:'미가입 회원은 직접 등록하고, 가입 회원은 초대 코드로 연결하세요.',points:['직접 등록할 때 OT·PT 회원을 구분하세요.','회원이 가입하지 않아도 일정과 수업일지를 작성할 수 있어요.','가입 회원의 기록 열람·대리 작성은 해당 회원의 동의가 필요해요.'],coach:'가입을 기다리지 말고, 오늘 수업부터 남겨요!'},
 {art:'trainer-schedule',title:'시간표에서 일지를 여세요',lead:'빈칸으로 일정을 추가하고, 등록한 수업에서 작업을 선택하세요.',points:['수업을 누르면 수업일지·일정 복사·일정 제거가 나와요.','일정 복사 후 빈 시간칸을 누르면 그 위치에 새 수업이 등록돼요.','일정 제거는 확인 후 처리해요. 기존 일지·필기·서명은 보존돼요.'],coach:'다음 수업도 같은 회원이라면, 복사하고 빈칸을 톡!'},
 {art:'trainer-input',title:'수업 중에는 숫자만 톡톡',lead:'운동 검색과 숫자 선택으로 입력하는 시간을 줄이세요.',points:['띄어쓰기 없이 이름 일부로 검색하고, 없는 운동은 직접 적으세요.','무게·횟수 칸을 눌러 숫자를 고르거나 직접 입력하세요.','세트를 입력하면 다음 세트가 이어져 한 운동씩 기록할 수 있어요.'],coach:'설명은 회원에게, 입력은 짧고 빠르게 해봐요!'},
 {art:'trainer-speed',title:'반복 입력과 체크를 줄이세요',lead:'복사 기능으로 이어 적고, 완료 체크 없이 입력한 세트를 저장하세요.',points:['같은 무게는 ‘모든 세트 같은 무게’로 한 번에 맞추세요.','‘지난 세트 복사’와 ‘세트 추가’를 활용하세요. 지난 수업 비교는 아래에서 펼쳐요.','완료 체크는 저장 필수가 아니에요. 무게·횟수가 빠진 입력은 확인하세요.'],coach:'같은 숫자는 한 번만! 수업 흐름을 이어가요.'},
 {art:'trainer-share',title:'작성한 일지를 그대로 전달하세요',lead:'저장한 결과를 확인한 뒤 필요한 형식으로 직접 공유하세요.',points:['일지 내용을 반영한 결과지에서 오늘 운동을 다시 확인하세요.','펜 필기·회원 서명은 필요할 때 추가하세요.','기본 한 장 이미지와 링크, 또는 PDF로 공유해요. 운동 자세·주의점도 링크에서 볼 수 있어요.'],coach:'다시 정리할 필요 없이, 기록한 수업을 전해요!'}]
 };
 const roles=['personal','trainer'];
 const normal=r=>roles.includes(r)?r:'personal';
 const key=(owner,role)=>'pacefit-illustrated-guide-v2:'+encodeURIComponent(owner)+':'+normal(role);
 function state(storage){const memory=new Set();return {seen(owner,role){if(!owner)return true;const k=key(owner,role);if(memory.has(k))return true;try{return storage.getItem(k)==='seen';}catch{return false;}},mark(owner,role){if(!owner)return;const k=key(owner,role);memory.add(k);try{storage.setItem(k,'seen');}catch{};}};}
 const core={slides,normal,key,state};if(typeof module!=='undefined')module.exports=core;root.PacefitGuideCore=core;
 if(!root.document)return;
 const doc=root.document,preferences=state({getItem:k=>root.localStorage.getItem(k),setItem:(k,v)=>root.localStorage.setItem(k,v)});
 let active=null,pending=null,observer=null,queued=false,roleIntent=null;
 const owner=()=>root.RefitAccountSession?.user?.id||'';
 const visible=el=>!!el?.isConnected&&!el.hidden&&el.getClientRects().length>0;
 const currentRole=()=>roleIntent||(root.PacefitTrainerNavigation?.isActive()?'trainer':'personal');
 const blocked=()=>visible(doc.getElementById('roleEntry'))||visible(doc.getElementById('accountGate'))||!!doc.querySelector('dialog[open],.dialog-backdrop.open,.diet-backdrop.open,.ps-overlay:not([hidden])')||doc.body.classList.contains('pf-workout-session');
 function stop(){observer?.disconnect();observer=null;pending=null;}
 function close(mark=true){if(!active)return;const a=active;active=null;if(mark&&owner()===a.owner)preferences.mark(a.owner,a.role);a.dialog.close();a.dialog.remove();if(a.focus?.isConnected&&visible(a.focus))a.focus.focus();}
 function open(role=currentRole(),{automatic=false}={}){
  role=normal(role);const id=owner();if(!id||active||blocked()||(automatic&&(currentRole()!==role||preferences.seen(id,role))))return false;
  stop();const d=doc.createElement('dialog');d.id='pfIllustratedGuide';d.className='pf-illustrated-guide';d.setAttribute('aria-labelledby','pfGuideTitle');d.setAttribute('aria-describedby','pfGuideLead');
  const a={dialog:d,role,owner:id,focus:doc.activeElement,page:0};active=a;doc.body.append(d);
  function draw(){const s=slides[role][a.page];d.innerHTML='<header class="pf-guide-header"><span>'+ (role==='trainer'?'트레이너':'개인')+' 이용 안내</span><button type="button" data-guide-close aria-label="이용 안내 건너뛰고 닫기">건너뛰기 ×</button></header><div class="pf-guide-progress" aria-label="'+(a.page+1)+' / '+slides[role].length+'">'+slides[role].map((_,i)=>'<span class="'+(i<=a.page?'is-current':'')+'"></span>').join('')+'</div><main class="pf-guide-body"><p class="pf-guide-count">'+(a.page+1)+' / '+slides[role].length+' · '+(role==='trainer'?'수업일지 편하게 쓰기':'내 운동·식단·데이터')+'</p><h2 id="pfGuideTitle" tabindex="-1">'+s.title+'</h2><p id="pfGuideLead">'+s.lead+'</p><figure><img src="./assets/onboarding/'+s.art+'.svg?v=20261223" width="600" height="360" alt="'+s.title+' 화면 예시" decoding="async"><figcaption>사용 방법을 설명하는 예시 화면이에요.</figcaption></figure><ul>'+s.points.map(t=>'<li>'+t+'</li>').join('')+'</ul><aside class="pf-guide-coach"><img src="./assets/mascot/sprout-loading.png" width="52" height="56" alt="새싹이 코치"><p>'+s.coach+'</p></aside></main><footer class="pf-guide-footer"><button type="button" data-guide-back '+(a.page===0?'disabled':'')+'>이전</button><button type="button" data-guide-next>'+ (a.page===slides[role].length-1?'이제 시작할게요':'다음')+'</button><small>도움말·문의에서 언제든 다시 볼 수 있어요.</small></footer>';
   d.querySelector('[data-guide-close]').onclick=()=>close();d.querySelector('[data-guide-back]').onclick=()=>{if(a.page){a.page--;draw();}};d.querySelector('[data-guide-next]').onclick=()=>{if(a.page===slides[role].length-1)close();else{a.page++;draw();}};
   d.querySelector('.pf-guide-body').scrollTop=0;if(d.open)d.querySelector('#pfGuideTitle').focus({preventScroll:true});
  }
  d.addEventListener('cancel',e=>{e.preventDefault();close();});d.addEventListener('close',()=>{if(active===a){active=null;d.remove();}});draw();d.showModal();d.querySelector('#pfGuideTitle').focus({preventScroll:true});return true;
 }
 function flush(){queued=false;if(!pending)return;const p=pending;if(owner()!==p.owner||currentRole()!==p.role){stop();return;}if(!blocked())open(p.role,{automatic:true});}
 function queue(){if(!pending||queued)return;queued=true;root.requestAnimationFrame(flush);}
 function relevant(records){return records.some(r=>r.type==='attributes'?r.target.matches?.('body,#roleEntry,#accountGate,#profileBackdrop,dialog,.dialog-backdrop,.diet-backdrop,.ps-overlay'):Array.from(r.addedNodes||[]).concat(Array.from(r.removedNodes||[])).some(n=>n.nodeType===1&&(n.matches?.('dialog,.dialog-backdrop,.diet-backdrop,.ps-overlay')||n.querySelector?.('dialog[open]'))));}
 function request(role){role=normal(role);roleIntent=role;stop();const id=owner();if(!id||preferences.seen(id,role))return false;if(!blocked())return open(role,{automatic:true});pending={owner:id,role};observer=new MutationObserver(rs=>{if(relevant(rs))queue();});observer.observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open']});queue();return true;}
 root.addEventListener('refit:session-ended',()=>{roleIntent=null;stop();close(false);});root.addEventListener('refit:session-ready',()=>{if(active&&active.owner!==owner())close(false);if(pending&&pending.owner!==owner())stop();});
 doc.addEventListener('click',e=>{const choice=e.target.closest?.('#enterPersonal,#enterTrainer,.role-switch');if(choice){roleIntent=choice.id==='enterTrainer'?'trainer':choice.id==='enterPersonal'?'personal':null;stop();if(active)close(false);}},true);
 root.PacefitSproutGuide={open,request,close:()=>close(),cancelPending:stop};
})(typeof window==='undefined'?globalThis:window);
