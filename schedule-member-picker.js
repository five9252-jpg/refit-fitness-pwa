(function(root){'use strict';
const C=root.PacefitScheduleImportCore;
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
function mount(card,{row,members,onQuery,onPick,onRegister}){
 const host=el('div',null,'si-member-picker'),label=el('label',row.photo?'사진에서 읽힌 이름 · 회원 검색':'회원 이름 검색'),input=el('input'),results=el('div',null,'si-member-results'),note=el('p',null,'si-member-search-note');
 const initial=row.memberQuery??row.sourceName??'';input.type='search';input.value=initial;input.maxLength=100;input.autocomplete='off';input.placeholder='이름 일부를 입력하세요';input.setAttribute('aria-label',row.photo?'사진에서 읽힌 이름':'회원 이름 검색');label.append(input);
 const pickLabel=el('label','회원'),select=el('select');select.setAttribute('aria-label','회원');pickLabel.append(select);results.setAttribute('aria-label','회원 검색 결과');note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 const register=el('button','＋ 새 회원 직접 등록','si-register-member');register.type='button';register.dataset.locked=String(!!row.locked||!onRegister);register.disabled=!!row.locked||!onRegister;register.onpointerdown=e=>e.preventDefault();register.onclick=()=>onRegister?.(input.value);
 function refresh(){
  const found=C.searchMembers(input.value,members,root.PacefitSchedulePhotoCore?.suggestMembers),visible=input.value.trim()?found:members;
  select.replaceChildren();const blank=el('option','회원 선택');blank.value='';select.append(blank);
  for(const m of visible){const o=el('option',m.name);o.value=m.id;select.append(o);}
  if(row.member_id&&!visible.some(m=>m.id===row.member_id)){const chosen=members.find(m=>m.id===row.member_id);if(chosen){const o=el('option',chosen.name);o.value=chosen.id;select.append(o);}}
  select.value=row.member_id||'';results.replaceChildren();
  if(row.locked){note.textContent='등록된 일정의 회원이에요.';return;}
  if(!input.value.trim()){note.textContent='이름을 입력해 검색하거나 회원 목록에서 선택하세요.';return;}
  note.textContent=found.length?found.length+'명 검색됨 · 비슷한 이름은 직접 확인해 선택하세요.':'일치하거나 비슷한 회원이 없어요. 이름을 바꾸거나 새 회원을 등록하세요.';
  for(const m of found.slice(0,8)){const b=el('button',m.name+(m.match==='similar'?' · 비슷한 이름':'')+' 선택');b.type='button';b.setAttribute('aria-label',m.name+' 선택');b.onpointerdown=e=>e.preventDefault();b.onclick=()=>onPick(m.id);results.append(b);}
 }
 let composing=false;const update=()=>{row.memberQuery=input.value;row.member_id='';onQuery(input.value);refresh();};input.oncompositionstart=()=>{composing=true;};input.oncompositionend=()=>{composing=false;update();};input.oninput=e=>{if(!composing&&!e.isComposing)update();};input.onchange=()=>{if(!composing)update();};select.onchange=()=>onPick(select.value);
 input.disabled=select.disabled=!!row.locked;input.dataset.locked=select.dataset.locked=String(!!row.locked);
 host.append(label,note,results,pickLabel,register);card.append(host);refresh();return {input,select,results};
}
root.PacefitScheduleMemberPicker={mount};
})(window);
