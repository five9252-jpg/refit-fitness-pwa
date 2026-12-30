/* Public, account-free view: canonical exercise IDs only. No session or storage access. */
(()=>{'use strict';
 const list=document.getElementById('guideList'),count=document.getElementById('guideCount'),empty=document.getElementById('guideEmpty'),R=window.PacefitDirectReport;
 const el=(tag,text,className)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(className)n.className=className;return n;};
 function render(){
  list.replaceChildren();const items=R.guideItems(location.hash);empty.hidden=items.length>0;count.textContent=items.length?items.length+'개 운동 · 자세와 주의점':'';
  for(const [i,item] of items.entries()){
   const card=el('details',null,'exercise-card'),summary=el('summary'),name=el('span',item.name),content=el('div',null,'exercise-content'),media=el('div',null,'media');
   summary.append(el('span',String(i+1).padStart(2,'0'),'num'),name);name.append(el('small',[item.category,item.equipment].filter(Boolean).join(' · ')));card.append(summary,content);content.append(media);
   const clip=item.coaching?.hideLoop?null:window.PacefitExerciseLoopClips?.[item.name];let started=false;
   if(!clip)media.append(el('p',item.coaching?.mediaNote||'영상은 준비 중이에요. 아래 동작부터 확인해요.'));
   card.addEventListener('toggle',()=>{if(!card.open){media.querySelector('video')?.pause();return;}if(started||!clip)return;started=true;const video=el('video');video.controls=true;video.loop=true;video.muted=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-label',item.name+' 두 자세 참고 영상');video.src='./assets/exercises/videos/pacefit-'+clip+'-loop.mp4';video.poster='./assets/exercises/videos/pacefit-'+clip+'-poster.jpg';video.addEventListener('error',()=>{media.replaceChildren(el('p','영상을 불러오지 못했어요. 아래 자세를 먼저 확인하세요.'));},{once:true});media.append(video,el('p',item.mediaNote||'재생을 눌러 두 자세를 비교해요. 두 자세가 번갈아 나오는 참고 영상이에요.'));});
   if(item.coaching&&window.PacefitCoachingUI){content.append(window.PacefitCoachingUI.render(item));}else{
   const step=(label,text,cls='')=>{const section=el('section',null,'step '+cls);section.append(el('h3',label),el('p',text));content.append(section);};
   step('01 · 준비 자세',item.setup||'장비와 시작 자세를 트레이너에게 확인해주세요.');step('02 · 움직임',item.movement||'트레이너에게 배운 범위에서 천천히 움직여요.');step('주의할 점',item.caution||'통증이 있거나 움직임이 불안정하면 멈추고 트레이너에게 확인하세요.','caution');
   if(item.recordHint){const more=el('details',null,'step');more.append(el('summary','기록 방법 더 보기'),el('p',item.recordHint));content.append(more);}
   const auditReferences=window.PacefitCoachingUI?.renderReferences(item);if(auditReferences)content.append(auditReferences);
   if(item.reviewStatus==='audited-basic')content.append(el('p','기본 동작 안내예요. 장비 설정과 개인별 범위는 트레이너와 확인해요.','review-note'));
   if(item.reviewStatus==='family-draft')content.append(el('p','동작 계열의 기본 안내예요. 개별 장비·자세는 트레이너에게 확인해주세요.','review-note'));
   const source=String(item.sourceUrl||'');if(/^https:\/\//.test(source)){const a=el('a',item.sourceLabel||'운동명 참고 자료','source');a.href=source;a.target='_blank';a.rel='noopener noreferrer';content.append(a);}
   }
   if(/^(bf|pf)-[0-9]{3}$/.test(item.id)&&['가슴','등','어깨','팔','하체'].includes(item.category)){
    const add=el('a','내 운동에 담기 →','primary');
    add.href='./?pick='+item.id;
    add.style.cssText='display:block;text-align:center;margin:12px 0;padding:14px;border-radius:16px;background:#dafa74;color:#103f33;font-weight:800;text-decoration:none';
    const info=el('small',item.name+' · 개인 화면에서 오늘 루틴에 추가해요.');
    media.after(add,info);
   }
   list.append(card);
  }
 }
 window.addEventListener('hashchange',render);render();
})();
