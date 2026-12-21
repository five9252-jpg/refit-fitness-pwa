(()=>{'use strict';
 const asset='./assets/mascot/sprout-wave.png';let active=false,timer;
 const css=document.createElement('style');css.textContent='.sprout-guide{box-sizing:border-box;border:1px solid #adc6b6;border-radius:24px;background:#e5eee8;color:#193f33;width:min(440px,calc(100vw - 24px));max-height:88dvh;overflow:auto;padding:24px;font:16px/1.6 SUIT,system-ui,sans-serif}.sprout-guide::backdrop{background:#0a302bd0}.sprout-guide img{display:block;width:160px;height:185px;object-fit:contain;margin:auto}.sprout-guide h2{margin:8px 0;font-size:25px;line-height:1.4}.sprout-guide p{color:#4b6c59}.sprout-guide small{color:#557761}.sprout-guide footer{display:flex;gap:10px;margin-top:20px}.sprout-guide button{min-height:46px;padding:10px 16px;border:1px solid #aac3b1;border-radius:12px;background:#f4f8f4;color:#214b37;font:inherit;cursor:pointer}.sprout-guide [data-next]{background:#d5ec83;flex:1}.sprout-guide .guide-top{display:flex;justify-content:space-between;gap:10px;align-items:center}';document.head.append(css);
 const role=()=>document.querySelector('.trainer-entry')?.getClientRects().length?'trainer':'personal';
 const key=r=>'pacefit-sprout-guide-v1:'+r+':'+(window.RefitAccountSession?.user?.id||'guest');
 const seen=r=>{try{return localStorage.getItem(key(r))==='seen';}catch{return true;}};
 function open(r=role()){if(active||document.body.classList.contains('pf-workout-focus'))return;active=true;let page=0;
 const steps=r==='trainer'?[['관리할 회원부터 골라요','가입 전 회원은 직접 등록하세요. 가입 회원은 초대 코드로 연결하고, 회원이 허용한 기록만 확인해요.'],['시간표에 수업을 추가해요','날짜와 시간을 고르고 회원을 선택하세요. 등록한 수업을 누르면 일지를 작성해요.'],['오늘 한 운동부터 적어요','한 운동씩 펼쳐 무게와 횟수를 입력하세요. 코멘트·첨부는 필요한 때 열고 돌아오세요.']]:[['할 일 하나부터 골라요','운동·식단·기록 중 오늘 쓸 화면부터 골라요. 필요한 정보는 쓰면서 채워요.'],['한 세트씩 남겨요','숫자를 눌러 무게와 횟수를 골라요. 한 세트를 마치면 완료를 누르고 다음 세트로 넘어가요.'],['오늘 기록을 확인해요','운동을 마치면 요약부터 확인해요. 지난 기록은 기록 화면에서 날짜를 골라 펼쳐요.']];
 const d=document.createElement('dialog');d.className='sprout-guide';d.setAttribute('aria-label','새싹이 첫 사용 안내');document.body.append(d);
 const finish=()=>{try{localStorage.setItem(key(r),'seen');}catch{}d.close();};d.addEventListener('close',()=>{active=false;d.remove();});d.addEventListener('cancel',()=>{try{localStorage.setItem(key(r),'seen');}catch{}});
 function draw(){d.innerHTML=`<div class="guide-top"><small>근육 새싹이 · ${page+1} / ${steps.length}</small><button type="button" data-skip>건너뛰기</button></div><img src="${asset}" alt="반갑게 인사하는 근육 새싹이"><h2>${steps[page][0]}</h2><p>${steps[page][1]}</p><footer>${page?'<button type="button" data-back>이전</button>':''}<button type="button" data-next>${page===steps.length-1?'시작할게요':'다음'}</button></footer><small>도움말·문의의 ‘새싹이 이용안내’에서 다시 볼 수 있어요.</small>`;d.querySelector('[data-skip]').onclick=finish;d.querySelector('[data-next]').onclick=()=>{if(page===steps.length-1)finish();else{page++;draw();}};d.querySelector('[data-back]')?.addEventListener('click',()=>{page--;draw();});}draw();d.showModal();
 }
 function mount(){const entry=document.querySelector('.trainer-entry');
 if(!window.RefitAccountSession?.user||active||document.body.classList.contains('pf-workout-focus')||document.querySelector('dialog[open]'))return;
 const personal=document.getElementById('paceHome'),r=entry?.getClientRects().length?'trainer':personal?.getClientRects().length?'personal':null;if(r&&!seen(r))open(r);
 }
 new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(mount,120);}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});mount();
 window.addEventListener('refit:session-ended',()=>document.querySelector('.sprout-guide')?.close());window.PacefitSproutGuide={open};
})();
