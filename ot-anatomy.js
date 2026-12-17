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

