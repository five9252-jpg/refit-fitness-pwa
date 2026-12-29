// Exercise shortcuts and trainer defaults are private to this browser profile and user.
(() => {
 'use strict';
 const owner=()=>window.RefitAccountSession?.user?.id || 'guest';
 const key=()=> 'pacefit-teaching-v1:'+owner();
 const favorites=()=>window.PacefitExerciseFavorites?.list()||[];
 const clean=name=>String(name||'').trim().normalize('NFC');
 const normalize=name=>clean(name).replace(/\s+/g,'').toLowerCase();
 function read(){
  try{
   const entries=JSON.parse(localStorage.getItem(key())||'[]');
   return new Map(entries.filter(v=>Array.isArray(v)&&typeof v[0]==='string'&&typeof v[1]==='string'));
  }catch{return new Map();}
 }
 function find(name){
  const normalized=normalize(name);
  if(!normalized)return null;
  const items=window.PACEFIT_LIBRARY||[];
  const exact=items.find(x=>x.name===name);
  if(exact)return exact;
  const matches=items.filter(x=>[x.name,...(x.aliases||[])].some(a=>normalize(a)===normalized));
  return matches.length===1?matches[0]:null;
 }
 function lookup(name,book=read()){
  const item=find(name),title=item?.name||clean(name);
  const custom=[...book.keys()].find(k=>normalize(k)===normalize(title));
  const quick=item?.coaching?.quick;
  const base=String((Array.isArray(quick)?quick.join(' '):'')||item?.movement||'').trim();
  return {title:custom||title,base,known:!!item,saved:custom!==undefined,teaching:book.get(custom)||''};
 }
 function button(label,onClick){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=onClick;return b;
 }
 function star(name){
  const saved=favorites().includes(name);
  const el=button(saved?'★':'☆',event=>{
   event.stopPropagation();
   try{window.PacefitExerciseFavorites.toggle(name);}
   catch{el.textContent='!';el.setAttribute('aria-label','저장 공간을 확인해주세요.');}
  });
  el.className='pf-star';el.dataset.starName=name;
  el.setAttribute('aria-label',name+' 즐겨찾기 '+(saved?'해제':'추가'));
  el.setAttribute('aria-pressed',String(saved));
  return el;
 }
 function strip(anchor,pick,available=()=>true,trainer=false){
  const bar=document.createElement('div');bar.className='pf-picks';anchor.before(bar);
  const account=owner();
  function refresh(){
   const starred=new Set(favorites().filter(n=>typeof n==='string'&&n.trim()));
   const names=[...starred].filter(n=>available(n));
   if(trainer&&account===owner())for(const n of read().keys())if(!names.includes(n))names.push(n);
   bar.replaceChildren();bar.hidden=!names.length;
   if(!names.length)return;
   const rail=document.createElement('div');rail.className='pf-pick-rail';
   for(const name of names){
    const chip=button((starred.has(name)?'★ ':'')+name,()=>pick(name));
    chip.dataset.pickExercise=name;rail.append(chip);
   }
   const title=document.createElement('strong');title.textContent=trainer?'즐겨찾기 · 내 운동':'즐겨찾기';
   bar.append(title,rail);
  }
  bar.refresh=refresh;refresh();
  return bar;
 }
 function refreshAll(){
  document.querySelectorAll('.pf-picks').forEach(el=>el.refresh?.());
  const saved=new Set(favorites());
  document.querySelectorAll('[data-star-name]').forEach(b=>{
   const name=b.dataset.starName,on=saved.has(name);
   b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',name+' 즐겨찾기 '+(on?'해제':'추가'));
  });
 }
 const snapshots=new WeakMap();
 function snapshot(entry,name){
  const old=snapshots.get(entry);
  if(old?.name===name&&old.account===owner())return old.text;
  return lookup(name).teaching;
 }
 function attach(entry){
  const input=entry.querySelector('[name=exercise_name]');
  if(!input)return;
  const head=input.closest('.class-exercise-entry-head');
  if(!head||entry.querySelector('.pf-teach'))return;
  const saved=entry.dataset.savedTeaching;
  if(saved!==undefined)snapshots.set(entry,{name:input.value.trim(),account:owner(),text:saved});
  const box=document.createElement('div');box.className='pf-teach';
  head.after(box);
  function paint(){
   const name=clean(input.value);
   box.replaceChildren();box.hidden=!name;
   if(!name)return;
   const account=owner(),info=lookup(name);
   const toggle=button(info.saved?'내 설명 편집':info.known?'내 설명으로 편집':'내 운동으로 저장',()=>{editor.hidden=!editor.hidden;toggle.setAttribute('aria-expanded',String(!editor.hidden));});
   toggle.setAttribute('aria-expanded','false');
   const preview=document.createElement('div');preview.className='pf-teach-text';
   const description=snapshot(entry,name);
   preview.textContent=description?'내 티칭 · '+description:'';
   preview.hidden=!description;
   const editor=document.createElement('div');editor.hidden=true;editor.className='pf-teach-editor';
   const field=document.createElement('textarea');field.maxLength=160;field.rows=4;field.spellcheck=false;field.placeholder='회원에게 전달할 자세 설명을 적어주세요.';field.value=info.teaching||info.base.slice(0,160);
   field.addEventListener('keydown',e=>{if(e.key==='Enter')e.stopPropagation();});
   field.setAttribute('aria-label',name+' 티칭 설명');
   const hint=document.createElement('small');hint.textContent='이 기기에서 내 계정으로 쓰는 모든 회원의 일지와 공유본에 표시돼요. 회원별 피드백은 운동 코멘트에 적어주세요.';
   const status=document.createElement('div');status.setAttribute('role','status');
   const save=reset=>{
    if(owner()!==account||clean(input.value)!==name){status.textContent='계정이나 운동이 바뀌었어요. 다시 열어주세요.';return;}
    const message=reset?'':field.value.trim();
    if(message.length>160){status.textContent='160자 이내로 적어주세요.';return;}
    if(!reset&&!message&&info.known){status.textContent='설명을 입력하거나 기본 설명으로 되돌려주세요.';return;}
    const book=read();
    if(reset&&info.known)book.delete(info.title);else book.set(info.title,message);
    try{localStorage.setItem(key(),JSON.stringify([...book]));}
    catch{status.textContent='저장하지 못했어요. 기기 저장 공간을 확인해주세요.';return;}
    entry.closest('form').querySelectorAll('[data-exercise-entry]').forEach(card=>{
     const value=card.querySelector('[name=exercise_name]').value;
     if(normalize(value)===normalize(name)){snapshots.delete(card);card.querySelector('.pf-teach')?.refresh();}
    });
    refreshAll();
    box.querySelector('[role=status]').textContent=reset?'기본 설명으로 되돌렸어요.':'저장했어요.';
   };
   const saveButton=button('저장',()=>save(false));
   editor.append(field,hint,saveButton);
   if(info.saved)editor.append(button(info.known?'기본 설명으로 되돌리기':'설명 지우기',()=>save(true)));
   box.append(star(name),toggle,preview,editor,status);
  }
  box.refresh=paint;
  input.addEventListener('input',e=>{if(!e.isComposing)paint();});
  input.addEventListener('compositionend',paint);
  input.addEventListener('change',paint);
  paint();
 }
 function mount(list,add){
  strip(list,name=>{
   const empty=[...list.querySelectorAll('[name=exercise_name]')].find(input=>!input.value.trim());
   if(!empty)add();
   const input=empty||[...list.querySelectorAll('[name=exercise_name]')].find(el=>!el.value.trim());
   if(!input)return;
   input.value=name;
   const entry=input.closest('[data-exercise-entry]');
   queueMicrotask(()=>{
    if(!entry.isConnected)return;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    if(entry.querySelector('.class-card-body')?.hidden)entry.querySelector('[data-card-toggle]')?.click();
    entry.querySelector('[name=set_weight]')?.focus();
   });
  },()=>true,true);
 }
 window.addEventListener('pacefit:favorites',refreshAll);
 window.addEventListener('refit:session-ready',refreshAll);
 window.addEventListener('storage',e=>{if(e.key?.startsWith('pacefit-exercise-favorites:'))refreshAll();});
 window.PacefitPicks={star,strip,attach,mount,snapshot,names:()=>[...read().keys()]};
})();
