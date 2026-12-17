(()=>{'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Coordinates refer to the generated front/back illustration. Areas are self-reported,
 // not an anatomical diagnosis or a measurement of left/right asymmetry.
 const regions=[
  ['목',25,17],['어깨',18,23],['가슴',25,25],['팔',16,32],
  ['손목·팔꿈치',14,43],['복부',25,36],['허벅지 앞',22,60],['무릎',22,68],['발목·발',21,90],
  ['등',75,29],['허리',75,40],['엉덩이',75,49],['허벅지 뒤',72,60],['종아리',72,77]
 ];
 const labels=regions.map(r=>r[0]);
 function figure(values=[],kind='strength',interactive=false){return `<div class="ot-anatomy ${kind}" ${interactive?'':'role="img" aria-label="'+esc((kind==='pain'?'불편한':'강화 희망')+' 부위: '+(values.join(', ')||'선택 없음'))+'"'}><img src="./assets/ot/anatomy-front-back.png" alt="전신 앞면과 뒷면의 근육 참고 그림"><span class="ot-view-label front">앞면</span><span class="ot-view-label back">뒷면</span>${regions.filter(r=>interactive||values.includes(r[0])).map(([name,x,y])=>interactive?`<button type="button" class="ot-body-dot" data-region="${esc(name)}" style="left:${x}%;top:${y}%" aria-label="${esc(name)} ${kind==='pain'?'불편 부위':'강화 희망 부위'}" aria-pressed="${values.includes(name)}"><span>${esc(name)}</span></button>`:`<span class="ot-body-dot is-marked" style="left:${x}%;top:${y}%" aria-hidden="true"><span>${esc(name)}</span></span>`).join('')}</div>`;}
 function mount(host,name,kind){
  host.innerHTML=figure([],kind,true)+`<div class="ot-region-choices">${labels.map(label=>`<label><input type="checkbox" name="${name}" value="${esc(label)}"><span>${esc(label)}</span></label>`).join('')}</div><p class="ot-small ot-region-selected" aria-live="polite">선택하지 않아도 괜찮아요.</p>`;
  function sync(){const values=[...host.querySelectorAll('input:checked')].map(i=>i.value);host.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',String(values.includes(b.dataset.region))));host.querySelector('.ot-region-selected').textContent=values.length?'선택: '+values.join(' · '):'선택하지 않아도 괜찮아요.';}
  host.addEventListener('change',sync);host.addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(!b||b.disabled)return;const input=[...host.querySelectorAll('input')].find(i=>i.value===b.dataset.region);if(!input||input.disabled||input.closest('fieldset:disabled'))return;input.checked=!input.checked;input.dispatchEvent(new Event('change',{bubbles:true}));});return sync;
 }
 function parse(text,prefix){return String(text||'').split(' · ').filter(s=>s.startsWith(prefix+': ')).flatMap(s=>s.slice(prefix.length+2).split(', ')).filter(s=>labels.includes(s));}
 function summary(row){const strength=parse(row.goal,'강화 희망 부위'),pain=row.health_consent?parse(row.health_note,'불편한 부위'):[];const prep=row.preparation||{};
  const tile=(k,v)=>`<div><small>${esc(k)}</small><strong>${esc(v||'미작성')}</strong></div>`;
  const map=(title,values,kind)=>`<section class="ot-map-summary ${kind}"><h4>${title}</h4>${values.length?figure(values,kind):'<p class="ot-small">선택한 부위 없음 · OT에서 함께 확인</p>'}<p class="ot-region-tags">${values.map(v=>`<span>${esc(v)}</span>`).join('')}</p></section>`;
  return `<div class="ot-intake-overview">${tile('운동 경험',row.experience)}${tile('가능 횟수',row.frequency)}${tile('한 번에',prep.session_minutes)}${tile('배우고 싶은 운동',[...(prep.learn_exercises||[]),prep.learn_other].filter(Boolean).join(' · ')||'함께 정하기')}</div><section class="ot-answer-card"><h4>원하는 변화</h4><p>${esc(row.goal||'미작성')}</p></section><div class="ot-map-pair">${map('강화하고 싶은 곳',strength,'strength')}${row.health_consent?map('불편하다고 표시한 곳',pain,'pain'):'<section class="ot-map-summary"><h4>건강정보</h4><p>선택 동의 없음 · 수집하지 않음</p></section>'}</div><p class="ot-small">신체 표시는 제출자가 선택한 부위입니다. 좌우 구분·진단·운동 가능 여부를 뜻하지 않습니다.</p><details class="ot-answer-more"><summary>상담 전에 더 확인할 내용</summary>${[['트레이너에게 미리 할 말',prep.trainer_message],['운동할 때 어려운 점',row.difficulty],['건강·부상 참고사항',row.health_consent?(row.health_note||'미작성'):'선택 동의 없음']].map(([k,v])=>`<section class="ot-answer-card"><h4>${k}</h4><p class="ot-answer">${esc(v||'미작성')}</p></section>`).join('')}</details>`;
 }
 window.PacefitOTAnatomy={labels,figure,mount,parse,summary};
})();

