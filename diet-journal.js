(() => {
  'use strict';
  const STORE_KEY = 'pacefitDietJournalV2';
  const DB_NAME = 'pacefitDietMediaV1';
  const DB_STORE = 'photos';
  const CONSENT_KEY = 'pacefitDietConsentV1';
  const NUTRITION_GOAL_KEY = 'pacefitNutritionGoalV1';
  const nutritionGoalKey = () => `${NUTRITION_GOAL_KEY}:${window.RefitAccountSession?.user?.id||'local'}`;
  const meals = ['아침', '점심', '저녁', '간식'];
  const root = document.getElementById('dietMeals');
  const backdrop = document.getElementById('dietBackdrop');
  const form = document.getElementById('dietForm');
  if (!root || !backdrop || !form) return;
  const $ = id => document.getElementById(id);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const showNutrient = (value, digits=1) => value === null || value === undefined || !Number.isFinite(Number(value)) ? '정보 없음' : Number(value).toFixed(digits);
  const foodKind = f => f.kind==='cooked'?'조리 음식':f.kind==='raw'?'원재료 · 조리 상태 확인':f.kind==='processed'?'가공식품':'식품';
  const foodMeta = f => [foodKind(f),f.manufacturer,f.origin,f.method?`자료: ${f.method}`:'',f.source_date?`기준일 ${f.source_date}`:'기준일 미확인'].filter(Boolean).join(' · ');
  function foodIconKey(name='', group='') {
    const text = `${name} ${group}`.toLowerCase();
    if (/과일|사과|배$|바나나|귤|오렌지|포도|딸기|수박|복숭아/.test(text)) return 'fruit';
    if (/채소|나물|샐러드|김치|배추|상추|시금치|브로콜리|버섯|뿌리채소/.test(text)) return 'vegetable';
    if (/수산|해산|생선|어류|고등어|연어|참치|새우|오징어|조개|멸치/.test(text)) return 'seafood';
    if (/유제품|우유|요구르트|요거트|치즈|분유/.test(text)) return 'dairy';
    if (/곡류|쌀|밥$|현미|잡곡|오트|귀리|빵|면류|국수|떡$|시리얼/.test(text)) return 'grain';
    if (/단백질|육류|축산|닭고기|닭가슴살|쇠고기|소고기|돼지고기|달걀|계란|두부|콩류|두유|견과/.test(text)) return 'protein';
    return 'grain';
  }
  const foodIcon = (name, group='', extra='') => `<img class="diet-food-icon ${extra}" src="./assets/diet/${foodIconKey(name,group)}-clay.png?v=20261207-detail-1" alt="" loading="lazy" width="54" height="54">`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const owner = () => session?.user?.id || 'guest';
  const scopedKey = (key,id=owner()) => `${key}:${id}`;
  const snapshot = () => ({id:owner(),epoch:sessionEpoch,client:session?.client});
  const current = context => context.id===owner() && context.epoch===sessionEpoch;
  const assertCurrent = context => {if(!current(context))throw new Error('계정이 변경되어 작업을 중단했습니다.');};
  // Legacy unowned records are preserved, never silently assigned to a signed-in account.
  const read = (id=owner()) => {try{const rows=JSON.parse(localStorage.getItem(scopedKey(STORE_KEY,id))||'[]');return Array.isArray(rows)?rows:[];}catch{return [];}};
  const write = (rows,id=owner()) => localStorage.setItem(scopedKey(STORE_KEY,id), JSON.stringify(rows));
  const openDb = () => new Promise((resolve,reject) => { const request=indexedDB.open(DB_NAME,1); request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(DB_STORE))request.result.createObjectStore(DB_STORE,{keyPath:'id'});}; request.onsuccess=()=>resolve(request.result); request.onerror=()=>reject(request.error); });
  const media = async (mode, fn) => { const db=await openDb(); return new Promise((resolve,reject)=>{ const tx=db.transaction(DB_STORE,mode), req=fn(tx.objectStore(DB_STORE)); let result;req.onsuccess=()=>{result=req.result;};req.onerror=()=>reject(req.error);tx.oncomplete=()=>{db.close();resolve(result);};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||new Error('사진 저장 실패'));}; }); };
  const photoPut = (id,blob,account=owner()) => media('readwrite',s=>s.put({id:scopedKey(id,account),blob}));
  const photoGet = (id,account=owner()) => media('readonly',s=>s.get(scopedKey(id,account)));
  const photoDel = (id,account=owner()) => media('readwrite',s=>s.delete(scopedKey(id,account)));
  const consent = () => {if(consentPending)return {server:false,ai:false};try{return JSON.parse(localStorage.getItem(scopedKey(CONSENT_KEY))||'{"server":false,"ai":false}');}catch{return {server:false,ai:false};}};
  let session = null, sessionEpoch=0, consentPending=false, submitting=false, renderSeq=0, selectedPhoto = null, selectedFood = null, draftFoods = [], searchTimer, searchSeq = 0, previewUrl = '', urls = [],lastLoadError='';
  const foodUnit = food => food?.unit === 'ml' ? 'ml' : 'g';
  function refreshAmountUnit(){const label=$('dietAmountLabel');if(label)label.textContent='먹은 양 ('+foodUnit(selectedFood)+')';}
  function renderDraftFoods(){refreshAmountUnit();
    $('dietDraftFoods').innerHTML=draftFoods.length?`<strong>한 끼 음식 ${draftFoods.length}개</strong>${draftFoods.map((item,i)=>`<div class="diet-draft-item"><span>${escape(item.name)} · ${item.amount}${foodUnit(item)}${item.nutrients.kcal!=null?` · ${Math.round(item.nutrients.kcal)}kcal`:' · 영양정보 없음'}</span><button type="button" data-draft-remove="${i}" aria-label="${escape(item.name)} 제거">삭제</button></div>`).join('')}`:'<p class="diet-empty">음식을 추가하면 여기에 모입니다.</p>';
  }

  function entrySummary(row) {
    const items=row.nutrients?.items;
    const values=[];
    if(items?.length===1 && items[0].name===row.food && !row.amount) values.push(escape(items[0].amount)+foodUnit(items[0]));
    if(row.nutrients?.kcal!=null) values.push(showNutrient(row.nutrients.kcal,0)+' kcal');
    if(row.nutrients?.protein!=null) values.push('단백질 '+showNutrient(row.nutrients.protein)+'g');
    if(!values.length || (row.nutrients?.kcal==null && row.nutrients?.protein==null)) values.push('영양정보 없음');
    const breakdown=items?.length===1 && items[0].name===row.food ? '' : entryItems(row);
    return '<span>'+values.join(' · ')+'</span>'+breakdown;
  }
  function entryItems(row){
    const items=Array.isArray(row.nutrients?.items)?row.nutrients.items:[];
    if(!items.length)return '';
    return `<ul class="diet-entry-items">${items.map(item=>`<li>${escape(item.name)} · ${escape(item.amount)}${foodUnit(item)}${item.nutrients?.kcal!=null?` · ${Math.round(item.nutrients.kcal)}kcal`:' · 영양정보 없음'}</li>`).join('')}</ul>`;
  }
  function addDraftFood(){
    if(draftFoods.length>=12){toast('한 끼에 최대 12개 음식까지 추가할 수 있어요.');return false;}
    const name=$('dietFood').value.trim(),raw=$('dietAmount').value,amount=Number(raw);
    if(!name){toast('음식 이름을 입력하거나 검색 결과를 선택해 주세요.');return false;}
    if(!raw||!Number.isFinite(amount)||amount<=0||amount>10000){toast('먹은 양을 1~10000'+foodUnit(selectedFood)+' 사이로 입력해 주세요.');return false;}
    const nutrients=selectedFood?Object.fromEntries(['kcal','protein','carbs','fat'].map(k=>[k,selectedFood[k]==null?null:Number(selectedFood[k])*amount/100])):{};
    draftFoods.push({name,amount,unit:foodUnit(selectedFood),code:selectedFood?.code||null,source:selectedFood?.source||null,sourceDate:selectedFood?.source_date||null,sourceVersion:selectedFood?.source_version||null,kind:selectedFood?.kind||null,nutrients});
    selectedFood=null;refreshAmountUnit();$('dietFood').value='';$('dietAmount').value='';$('dietFoodSearch').value='';$('dietSearchResults').innerHTML='';$('dietSelectedFoods').innerHTML='';renderDraftFoods();$('dietFoodSearch').focus();return true;
  }
  const aiConfigured = () => window.REFIT_CONFIG?.features?.dietPhotoAnalysisEnabled === true;
  const foodSearchConfigured = () => window.REFIT_CONFIG?.features?.dietFoodSearchEnabled === true;
  const refreshAnalyze = () => {
    const button=$('dietAnalyze'),status=$('dietAnalyzeStatus');
    button.disabled=!(aiConfigured()&&consent().ai&&selectedPhoto&&session);
    button.textContent=aiConfigured()?'사진에서 음식 추정':'사진 자동 분석 사용 불가';
    if(status) status.textContent=aiConfigured()?'사진·전송 동의를 확인한 뒤 음식 종류와 분량을 추정합니다. 결과를 수정하고 공식 영양 DB 항목을 선택한 뒤 저장하세요.':'사진 자동 분석은 준비 중입니다. 사진 첨부와 음식 검색·직접 입력은 사용할 수 있어요. 사진만으로 칼로리는 입력되지 않습니다.';
  };
  const toast = message => { let el=$('dietToast'); if(!el){el=document.createElement('div');el.id='dietToast';el.className='diet-toast';el.setAttribute('role','status');document.body.append(el);} el.textContent=message;if(backdrop.classList.contains('open')){let status=form.querySelector('[data-diet-form-status]');if(!status){status=document.createElement('p');status.dataset.dietFormStatus='';status.setAttribute('role','alert');form.append(status);}status.textContent=message;status.scrollIntoView({block:'nearest'});}el.classList.add('on');setTimeout(()=>el.classList.remove('on'),2600); };
  // Show the persisted snapshot even if refreshing the list or preparing media fails.
  function showSavedMeal(row,server,photo){
    const d=document.createElement('dialog');d.className='diet-saved-dialog';d.setAttribute('aria-label','저장된 식단');
    d.innerHTML=`<header><strong>식단 저장 완료</strong><button type="button" aria-label="저장된 식단 닫기">×</button></header><section><p role="status">✓ ${server?'계정 서버':'이 기기'}에 저장했어요.</p><h2>${escape(row.meal)} · ${escape(row.date)}</h2><h3>${escape(row.food||'식사 메모')}</h3>${entryItems(row)}<p>열량 ${showNutrient(row.nutrients?.kcal,0)} kcal</p><p>탄수화물 ${showNutrient(row.nutrients?.carbs)}g · 단백질 ${showNutrient(row.nutrients?.protein)}g · 지방 ${showNutrient(row.nutrients?.fat)}g</p>${row.note?`<p class="diet-saved-note">${escape(row.note)}</p>`:''}<p class="diet-saved-refresh" role="status"></p></section><footer><button type="button">오늘 식단 기록 보기</button></footer>`;
    let photoUrl='';if(photo){photoUrl=URL.createObjectURL(photo);const img=document.createElement('img');img.src=photoUrl;img.alt='저장한 식단 사진';d.querySelector('section').append(img);}
    const close=()=>{d.close();document.getElementById('pfDietTab-today')?.click();document.querySelector('#pfMealPicker [data-meal="'+CSS.escape(row.meal)+'"]')?.click();const card=root.querySelector('[data-saved-diet="'+CSS.escape(row.id)+'"]');if(card){card.closest('details').open=true;card.setAttribute('tabindex','-1');card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'});}};
    d.querySelector('header button').onclick=close;d.querySelector('footer button').onclick=close;
    d.addEventListener('close',()=>{if(photoUrl)URL.revokeObjectURL(photoUrl);d.remove();},{once:true});document.body.append(d);d.showModal();return d;
  }
  const cloudReady = () => !!(session?.client && session?.user && consent().server);
  async function searchFoods(query) {
    const requestId = ++searchSeq, context=snapshot();
    const results=$('dietSearchResults'); if(!query.trim()) { results.innerHTML=''; return; }
    if(!foodSearchConfigured()){results.innerHTML='<p class="diet-empty">공식 K-FIND DB와 검색 함수를 서버에 설정한 뒤 이용할 수 있어요. 음식명을 직접 입력할 수 있습니다.</p>';return;}
    if(!session?.client) { results.innerHTML='<p class="diet-empty">공식 영양 DB 검색은 로그인 후 서버 설정이 완료되면 사용할 수 있어요. 음식명을 직접 입력해 기록할 수 있습니다.</p>'; return; }
    results.innerHTML='<p class="diet-empty">공식 식품 DB 검색 중…</p>';
    try {
      const {data,error}=await session.client.functions.invoke('diet-food-search',{body:{query:query.trim(),supportsVolume:true}});
      if (requestId !== searchSeq || !current(context)) return;
      if(error) throw error;
      const foods=Array.isArray(data?.foods)?data.foods:[];
      results.innerHTML=foods.length?foods.map((f,i)=>`<button type="button" class="diet-search-result" data-food-index="${i}">${foodIcon(f.name,f.group)}<span class="diet-search-result-copy"><strong>${escape(f.name)}</strong><small>${escape(foodMeta(f))}</small><small>${escape(f.source || 'K-FIND')} · 100${foodUnit(f)} ${showNutrient(f.kcal,0)}kcal · P ${showNutrient(f.protein)}g · C ${showNutrient(f.carbs)}g · F ${showNutrient(f.fat)}g</small></span></button>`).join(''):'<p class="diet-empty">맞는 음식이 없어요. 음식 이름을 직접 적어 남겨요.</p>';
      results._foods=foods;
    } catch { if (requestId === searchSeq && current(context)) results.innerHTML='<p class="diet-empty">음식 검색을 불러오지 못했어요. 음식 이름은 직접 적어 기록하세요.</p>'; }
  }
  function drawTotals(rows) {
    const incomplete=rows.some(row=>['kcal','protein','carbs','fat'].some(key=>row.nutrients?.[key]==null));
    const totals=rows.reduce((sum,row)=>{const n=row.nutrients||{};for(const k of ['kcal','protein','carbs','fat'])sum[k]+=Number(n[k]||0);return sum;},{kcal:0,protein:0,carbs:0,fat:0});
    $('dietKcal').textContent=incomplete?'—':Math.round(totals.kcal);$('dietProtein').textContent=incomplete?'—':totals.protein.toFixed(1);$('dietCarbs').textContent=incomplete?'—':totals.carbs.toFixed(1);$('dietFat').textContent=incomplete?'—':totals.fat.toFixed(1);
    document.querySelectorAll('[data-nutrient-progress]').forEach(node=>{
      const key=node.dataset.nutrientProgress,target=Number(node.dataset.target)||0,value=totals[key]||0;
      const percent=target>0?Math.round(value/target*100):0;
      node.querySelector('span').textContent=incomplete?'영양정보 없는 음식 포함 · 합계 미표시':target>0?`목표 ${Math.round(target)}${key==='kcal'?'kcal':'g'} · ${percent}%`:'목표 미설정';
      node.querySelector('i').style.width=incomplete?'0%':`${Math.min(100,Math.max(0,percent))}%`;
    });
  }
  function activitySettings(root){
    if(!root?.parentElement||!window.PacefitNutrition?.activityLevels)return;
    const owner=()=>window.RefitAccountSession?.user?.id||'local';
    let box=document.getElementById('nutritionActivitySettings');
    if(!box){box=document.createElement('div');box.id='nutritionActivitySettings';box.className='nutrition-activity-settings';
      box.innerHTML='<label class="diet-field"><span>하루 생활 활동량</span><select id="nutritionActivity"><option value="">생활 활동량을 선택해 주세요</option>'+Object.entries(window.PacefitNutrition.activityLevels).map(([id,a])=>'<option value="'+id+'">'+escape(a.label)+'</option>').join('')+'</select></label><p>운동 횟수 대신 평소 하루 전체의 움직임을 골라주세요. 이 기기에 계정별로 저장됩니다.</p><button type="button" id="nutritionApplyActivity">활동량 적용</button><p id="nutritionActivityStatus" role="status"></p>';
      box.insertAdjacentHTML('beforeend','<details id="nutritionQuickMetrics"><summary>측정 수치 입력 · 체중 변화 보기</summary><form id="nutritionMetricForm"><label class="diet-field"><span>측정일</span><input name="date" type="date" required></label><div class="nutrition-metric-grid"><label class="diet-field"><span>키 (cm)</span><input name="height" type="number" min="80" max="250" step="0.1"></label><label class="diet-field"><span>체중 (kg)</span><input name="weight" type="number" min="20" max="300" step="0.1"></label><label class="diet-field"><span>측정 BMR (kcal/일)</span><input name="bmr" type="number" min="500" max="4000" step="1"></label></div><p>기존 날짜별 신체 기록에 추가합니다. 키는 현재 프로필에 반영하며, 체중·BMR은 가장 최근 측정값을 계산에 사용합니다. 키를 BMR에 다시 곱하지 않습니다.</p><button type="submit">신체 수치 저장·반영</button></form><p id="nutritionMetricStatus" role="status"></p><button type="button" id="nutritionCreateProfile" hidden>프로필 만들고 돌아오기</button><p id="nutritionProfileHint" hidden>입력한 수치는 이 화면에 유지돼요. 프로필을 저장한 뒤 수치를 저장하세요.</p><div id="nutritionMetricHistory"></div></details>');
      const mf=box.querySelector('#nutritionMetricForm');mf.oninput=()=>{box._metricDirty=true;};mf.onsubmit=event=>{event.preventDefault();const fields=new FormData(mf),api=window.PacefitBodyRecords;if(!api?.addMetric){box.querySelector('#nutritionMetricStatus').textContent='신체 기록 기능을 불러오지 못했습니다. 새로고침해 주세요.';return;}const result=api.addMetric(Object.fromEntries(['date','height','weight','bmr'].map(k=>[k,fields.get(k)])),box._metricContext);box.querySelector('#nutritionMetricStatus').textContent=result.message;if(result.ok){box._metricDirty=false;renderTargets();render();window.dispatchEvent(new Event('pacefit:nutrition-target-updated'));}};
      box.querySelector('#nutritionCreateProfile').onclick=()=>window.openProfile?.();
      root.before(box);box.querySelector('#nutritionApplyActivity').onclick=()=>{const value=box.querySelector('#nutritionActivity').value;if(!window.PacefitNutrition.savePreferences(owner(),{activity:value})){box.querySelector('#nutritionActivityStatus').textContent='활동량 선택과 기기 저장 상태를 확인해 주세요.';return;}renderTargets();render();window.dispatchEvent(new Event('pacefit:nutrition-target-updated'));box.querySelector('#nutritionActivityStatus').textContent='활동량을 적용했습니다. 기존 식단표는 분량까지 추천을 눌러 다시 계산하세요.';};
    }
    box.querySelector('#nutritionActivity').value=window.PacefitNutrition.preferences(owner()).activity||'';
    const id=owner(),session=window.RefitAccountSession,current=window.RefitAccountBridge?.getState?.()||{},mf=box.querySelector('#nutritionMetricForm');
    if(box._metricContext?.id!==id||box._metricContext?.session!==session){box._metricDirty=false;box.querySelector('#nutritionMetricStatus').textContent='';}
    box._metricContext={id,session};
    box.querySelector('#nutritionCreateProfile').hidden=!!current.profile;box.querySelector('#nutritionProfileHint').hidden=!!current.profile;
    if(!box._metricDirty){mf.elements.date.value=today();mf.elements.date.max=today();mf.elements.height.value=current.profile?.height??'';for(const key of ['weight','bmr']){mf.elements[key].value='';mf.elements[key].placeholder=current.profile?.[key]!=null?'현재 기록 '+current.profile[key]:'';}}
    const I=window.PacefitMemberInsights;box.querySelector('#nutritionMetricHistory').innerHTML=I?I.historyMarkup(current.bodyMetricsV1,'weight',current.profile)+I.historyMarkup(current.bodyMetricsV1,'bmr',current.profile):'';
  }
  function renderTargets() {
    if(window.PacefitStartup?.canRender&&!window.PacefitStartup.canRender($('nutritionTargetCards')))return;
    const goal=$('nutritionGoal'),target=goalTargets();
    const root=$('nutritionTargetCards'),intro=$('nutritionTargetIntro');activitySettings(root);const saved=localStorage.getItem(nutritionGoalKey());if(['loss','maintain','gain'].includes(saved))goal.value=saved;
    if(!target){intro.textContent='체중·기초대사량·생활 활동량을 확인하면 참고 목표가 나옵니다.';root.innerHTML='<p class="diet-empty">생활 활동량을 선택하고 체중·기초대사량을 확인해 주세요. 자동 추정이 1200~4000 kcal 검토 범위를 벗어나면 목표를 만들지 않습니다. 이 범위가 개인에게 적절한 섭취량을 뜻하지는 않습니다.</p>';document.querySelectorAll('[data-nutrient-progress]').forEach(node=>{node.dataset.target=0;node.querySelector('span').textContent='목표 미설정';node.querySelector('i').style.width='0%';});return;}
    goal.value=target.mode;
    intro.textContent='선택한 식단 목표의 참고 열량입니다.';
    const sourceDate=date=>date||'프로필 입력';
    root.innerHTML='<article class="nutrition-target-card selected"><strong>'+escape(target.label)+' 목표</strong><b>'+target.kcal.toLocaleString()+'<small>kcal/일</small></b></article><details class="nutrition-target-reason"><summary>계산 기준·자료 날짜 보기</summary><dl class="nutrition-reason-list"><div><dt>체중</dt><dd><strong>'+escape(target.weight)+'kg</strong><small>'+escape(sourceDate(target.sourceDates?.weight))+'</small></dd></div><div><dt>기초대사량</dt><dd><strong>'+escape(target.bmr)+'kcal</strong><small>'+escape(sourceDate(target.sourceDates?.bmr))+'</small></dd></div><div><dt>활동계수</dt><dd>'+escape(Math.round(target.factor*100)/100)+'배 · '+escape(target.activityLabel)+'</dd></div><div><dt>유지 추정</dt><dd>'+escape(target.bmr)+' × '+escape(Math.round(target.factor*100)/100)+' → '+escape(target.maintenance)+' kcal (50 단위 반올림)</dd></div><div><dt>목표 조정</dt><dd>'+escape(target.adjustment>0?'+'+target.adjustment:target.adjustment)+' kcal</dd></div></dl><p class="nutrition-reason-note">선택한 생활 활동량에 따라 1.4/1.6/1.8/2.1배를 사용합니다. FAO/WHO/UNU 활동범위 안에서 정한 앱 참고값이며 개인의 총소모량을 측정한 값은 아닙니다. 감량 −300·증량 +250 kcal는 초기 조정값입니다. 탄수화물50%·단백질20%·지방30%는 일반 성인 참고 배분이며 치료식·운동선수 맞춤 기준이 아닙니다. 체중 추세로 자동 증감하지 않습니다. <a href="https://www.fao.org/4/y5686e/y5686e07.htm" target="_blank" rel="noopener noreferrer">활동량 근거</a></p>'+(target.trend?.message?'<p class="nutrition-reason-note">'+escape(target.trend.message)+'</p>':'')+'</details>';
    document.querySelectorAll('[data-nutrient-progress]').forEach(node=>{const key=node.dataset.nutrientProgress,amount=target[key],value=Number($('diet'+({kcal:'Kcal',protein:'Protein',carbs:'Carbs',fat:'Fat'}[key])).textContent)||0,percent=Math.round(value/amount*100);node.dataset.target=amount;node.querySelector('span').textContent='목표 '+amount+(key==='kcal'?'kcal':'g')+' · '+percent+'%';node.querySelector('i').style.width=Math.min(100,Math.max(0,percent))+'%';});
  }
  async function getRows() {
    const context=snapshot();lastLoadError='';
    const local=read().filter(row=>row.date===today());
    if(!cloudReady()) return local;
    try {
      const {data,error}=await context.client.from('diet_entries').select('*').eq('user_id',context.id).eq('entry_date',today()).order('created_at');
      assertCurrent(context);if(error) throw error;
        return await Promise.all((data||[]).map(async row=>{
        let photoUrl=''; if(row.photo_path){const {data:signed}=await context.client.storage.from('diet-photos').createSignedUrl(row.photo_path,600);assertCurrent(context);photoUrl=signed?.signedUrl||'';}
        return {id:row.id,date:row.entry_date,meal:row.meal,food:row.food_name,amount:row.amount_g,note:row.note,nutrients:row.nutrients||{},photoUrl,server:true,createdAt:new Date(row.created_at).getTime()};
      }));
    } catch(error) { if(!current(context))return [];lastLoadError=String(error?.message||'서버 연결 오류'); return local; }
  }
  async function render() {
    if(window.PacefitStartup?.canRender&&!window.PacefitStartup.canRender(root))return;
    const context=snapshot(),ticket=++renderSeq;
    urls.forEach(url=>URL.revokeObjectURL(url));urls=[];
    const rows=await getRows();if(!current(context)||ticket!==renderSeq)return;renderTargets(); drawTotals(rows);
    root.innerHTML=meals.map(meal=>{const list=rows.filter(r=>r.meal===meal);const planned=window.PacefitDietPlan?.getMeal?.(today(),meal)||"";const planDetails=window.PacefitDietPlan?.getMealDetails?.(today(),meal);const planAmounts=planDetails?.foods?.length?planDetails.foods.map(item=>`${escape(item.food?.name||'음식')} ${Number(item.amount??item.grams)||0}${foodUnit(item.food)}`).join(' · '):'분량 미입력';const recorded=planned&&list.some(row=>row.food===planned&&row.note?.includes("식단표대로"));return `<section class="diet-meal"><div class="diet-meal-heading"><h3>${meal}</h3><button class="diet-add-meal" data-diet-open="${meal}" type="button">＋ 기록</button></div>${planned?`<div class="diet-planned-meal"><strong>오늘 식단표</strong><details class="diet-planned-details"><summary><span>${escape(planned)}<em class="diet-plan-amounts">${planAmounts}</em></span><small>영양 보기</small></summary>${planDetails?.foods?.length?`<ul>${planDetails.foods.map(item=>`<li><span>${escape(item.food?.name||'음식')}</span><strong>${Number(item.amount??item.grams)||0}${foodUnit(item.food)}</strong></li>`).join('')}</ul><p>합계 · ${planDetails.nutrients?.kcal==null?'열량 미확인':Math.round(planDetails.nutrients.kcal)+' kcal'} · 탄 ${planDetails.nutrients?.carbs==null?'—':planDetails.nutrients.carbs.toFixed(1)+'g'} · 단 ${planDetails.nutrients?.protein==null?'—':planDetails.nutrients.protein.toFixed(1)+'g'} · 지 ${planDetails.nutrients?.fat==null?'—':planDetails.nutrients.fat.toFixed(1)+'g'}</p>`:'<p>식단표에 DB 음식·분량을 입력하면 영양성분을 볼 수 있어요.</p>'}</details><div><button type="button" data-plan-record="${meal}" ${recorded?"disabled":""}>${recorded?"기록됨":"계획대로 기록"}</button><button type="button" data-plan-edit="${meal}">수정 후 기록</button>${!planDetails?.foods?.length?`<button type="button" data-plan-amount-edit="${meal}">분량 입력</button>`:""}</div></div>`:""}<details class="diet-meal-entries"><summary>기록 ${list.length}건 보기</summary><div class="diet-entry-list">${list.length?list.map(row=>`<article class="diet-entry" data-saved-diet="${escape(row.id)}"><div class="diet-entry-main" data-photo-host="${escape(row.id)}">${row.photoUrl?`<img class="diet-entry-photo" src="${escape(row.photoUrl)}" alt="${escape(row.food)} 사진">`:foodIcon(row.food,'','diet-entry-icon')}<div class="diet-entry-copy"><strong>${escape(row.food||'식사 메모')}</strong>${row.amount?`<span>${Number.isFinite(Number(row.amount))?`${escape(row.amount)}g`:escape(row.amount)}</span>`:''}${entrySummary(row)}${row.note?`<p>${escape(row.note)}</p>`:''}${row.photoId&&!row.photoUrl?'<span>사진 포함</span>':''}</div></div><button class="diet-entry-remove" type="button" data-diet-remove="${escape(row.id)}" data-server="${row.server?'true':'false'}">삭제</button></article>`).join(''):'<p class="diet-empty">먹은 음식 하나부터 남겨요.</p>'}</div></details></section>`;}).join('');
    for(const row of rows.filter(item=>item.photoId&&!item.server)){try{const saved=await photoGet(row.photoId,context.id);if(!current(context)||ticket!==renderSeq)return;const host=root.querySelector(`[data-photo-host="${CSS.escape(row.id)}"]`);if(saved?.blob&&host){const img=document.createElement('img');img.className='diet-entry-photo';img.alt=`${row.food||'식단'} 사진`;img.src=URL.createObjectURL(saved.blob);urls.push(img.src);host.prepend(img);}}catch{}}
    if(!current(context)||ticket!==renderSeq)return;
    $('dietStorageNote').textContent=lastLoadError?`서버 식단 기록을 불러오지 못했습니다: ${lastLoadError}`:cloudReady()?'식단 기록과 사진은 계정 서버에 저장됩니다. 오늘 기록을 보여줍니다. 연결된 트레이너에게는 별도 공유 설정을 켠 경우에만 표시됩니다.':session?'서버 저장 동의가 꺼져 있어 식단 기록과 사진은 이 브라우저에 저장됩니다.':'로그인 전에는 식단 기록과 사진이 이 브라우저에 저장됩니다.';
    $('dietDbStatus').textContent=foodSearchConfigured()?'공식 K-FIND 자료입니다. 생재료·조리 음식·제품과 기준 단위(g/ml)를 확인하세요. g과 ml는 자동 환산하지 않습니다. 직접 입력 음식은 영양 합계에 포함되지 않습니다.':'공식 K-FIND 데이터 동기화와 검색 함수 배포 후 영양 합계가 활성화됩니다.';
    $('dietServerConsent').checked=consent().server;
  }
  window.addEventListener('pacefit:weekly-plan-updated',()=>{if(!backdrop.classList.contains('open'))render();});
  function reset() {
    form.querySelectorAll('[data-meal-saved-lock]').forEach(control=>{control.disabled=false;delete control.dataset.mealSavedLock;});
    form.querySelector('[data-meal-receipt]')?.remove();
    delete form.dataset.mealSaved; form.querySelector('[data-diet-form-status]')?.remove();clearTimeout(searchTimer);searchSeq++;form.reset(); selectedPhoto=null;selectedFood=null;refreshAmountUnit();draftFoods=[];$('dietSearchResults').innerHTML='';$('dietSelectedFoods').innerHTML='';renderDraftFoods();$('dietAiConsent').checked=consent().ai; if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl='';$('dietPhotoPreview').innerHTML='';$('dietPhotoPreview').hidden=true;refreshAnalyze(); }
  window.PacefitDrafts?.register('meal','식단',data=>{
    window.PacefitDrafts.personal('diet');openForm('간식');draftFoods=data.extra.foods;selectedFood=data.extra.selected;
    renderDraftFoods();window.PacefitDrafts.restore(form,data);
  });
  function openForm(meal) { reset();window.PacefitDrafts?.watch(form,'meal','meal',{},()=>({foods:draftFoods,selected:selectedFood}));$('dietMeal').value=meals.includes(meal)?meal:'간식';backdrop.classList.add('open');backdrop.setAttribute('aria-hidden','false');$('dietFoodSearch').focus(); }
  function closeForm(){backdrop.classList.remove('open');backdrop.setAttribute('aria-hidden','true');reset();}
  const preparePhoto = async file => { if(!window.createImageBitmap)return file; try{const bmp=await createImageBitmap(file),scale=Math.min(1,1600/Math.max(bmp.width,bmp.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close?.();return await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82))||file;}catch{return file;} };
  function plannedNutrition(meal){
    const details=window.PacefitDietPlan?.getMealDetails?.(today(),meal);
    const items=(details?.foods||[]).filter(x=>x.food&&Number(x.amount??x.grams)>0).map(x=>{
      const food=x.food,amount=Number(x.amount??x.grams);
      return {name:food.name,amount,unit:foodUnit(food),code:food.code||null,source:food.source||null,
        sourceDate:food.source_date||null,sourceVersion:food.source_version||null,
        nutrients:Object.fromEntries(['kcal','protein','carbs','fat'].map(k=>[k,food[k]==null?null:Number(food[k])*amount/100]))};
    });
    const nutrients={items};
    for(const key of ['kcal','protein','carbs','fat'])if(items.length&&items.every(x=>x.nutrients[key]!=null))nutrients[key]=items.reduce((sum,x)=>sum+x.nutrients[key],0);
    return nutrients;
  }
  document.addEventListener('click',async event=>{
    const context=snapshot();if(consentPending&&event.target.closest('#dietConsentSave,#dietDeleteServer,[data-diet-remove]')){toast('계정 설정 확인 중입니다. 잠시 기다려 주세요.');return;}
    const amountEdit=event.target.closest('[data-plan-amount-edit]');if(amountEdit){const week=document.querySelector('#weeklyDietPlan .pf-fold');if(week)week.open=true;const day=(new Date(today()+'T12:00:00').getDay()+6)%7;const mealIndex=meals.indexOf(amountEdit.dataset.planAmountEdit);const field=document.querySelector('#dietPlanDays .diet-plan-day:nth-child('+(day+1)+') .diet-plan-meal:nth-child('+(mealIndex+1)+') .plan-food-details');if(field){field.open=true;field.scrollIntoView({behavior:'smooth',block:'center'});field.querySelector('[data-plan-search]')?.focus({preventScroll:true});}return;}
    const planEdit=event.target.closest('[data-plan-edit]');if(planEdit){const meal=planEdit.dataset.planEdit;openForm(meal);$('dietFood').value=window.PacefitDietPlan?.getMeal?.(today(),meal)||'';return;}
    const planRecord=event.target.closest('[data-plan-record]');if(planRecord){const meal=planRecord.dataset.planRecord,food=window.PacefitDietPlan?.getMeal?.(today(),meal);if(!food||planRecord.disabled)return;const context=snapshot(),nutrition=plannedNutrition(meal),row={id:'meal-'+(crypto.randomUUID?.()||Date.now()),date:today(),meal,food,amount:null,note:nutrition.items.length?'식단표대로 먹음 · 저장된 DB 분량 기준':'식단표대로 먹음 · 분량과 영양값 미확인',nutrients:nutrition,foodCode:null,source:null,photoId:null,createdAt:Date.now()};planRecord.disabled=true;try{if(cloudReady()){const {error}=await context.client.from('diet_entries').insert({id:row.id,user_id:context.id,entry_date:row.date,meal:row.meal,food_name:row.food,amount_g:null,note:row.note,food_code:null,source_name:null,nutrients:row.nutrients,photo_path:null});if(error)throw error;}else write([...read(context.id),row],context.id);assertCurrent(context);let result;try{result=showSavedMeal(row,cloudReady(),null);}catch{toast('저장했어요. 오늘 식단에서 확인해요.');}try{await render();window.dispatchEvent(new Event('pacefit:diet-updated'));}catch{if(current(context)&&result?.isConnected)result.querySelector('.diet-saved-refresh').textContent='저장은 완료됐어요. 목록 갱신을 다시 시도해주세요.';}}catch(error){planRecord.disabled=false;toast('식단 기록 저장 실패: '+String(error?.message||error).slice(0,100));}return;}
    const open=event.target.closest('[data-diet-open]');if(open){openForm(open.dataset.dietOpen);return;}
    if(event.target.closest('#dietClose')||event.target.closest('#dietCancel')||event.target===backdrop){closeForm();return;}
      if(event.target.closest('#dietConsentOpen')){openConsentSettings();return;}
    if(event.target.closest('#dietConsentClose')||event.target.closest('#dietConsentClose2')||event.target===$('dietConsentBackdrop')){$('dietConsentBackdrop').classList.remove('open');$('dietConsentBackdrop').setAttribute('aria-hidden','true');return;}
    if(event.target.closest('#dietConsentSave')){
      const next={...consent(),server:$('dietServerConsent').checked,trainerShare:$('dietTrainerShare').checked};
      if(next.trainerShare&&!next.server){toast('트레이너 공유에는 식단 서버 저장 동의가 필요합니다.');$('dietTrainerShare').checked=false;return;}
      if(next.server&&!session){toast('서버 저장을 사용하려면 계정에 로그인해야 합니다.');return;}
      try{if(session){const consentRow={user_id:context.id,server_storage:next.server,ai_photo_analysis:next.ai,share_with_trainer:next.trainerShare,notice_version:'2026-11-13-v1',accepted_at:new Date().toISOString()};const {error}=await context.client.from('diet_consents').upsert(consentRow,{onConflict:'user_id'});assertCurrent(context);if(error)throw error;const {error:eventError}=await context.client.from('diet_consent_events').insert(consentRow);assertCurrent(context);if(eventError)throw eventError;}}
      catch{toast('동의 설정을 서버에 저장하지 못했습니다. 데이터베이스 설정을 확인해주세요.');return;}
      assertCurrent(context);localStorage.setItem(scopedKey(CONSENT_KEY,context.id),JSON.stringify(next));$('dietConsentBackdrop').classList.remove('open');assertCurrent(context);await render();if(current(context))toast(next.server?'서버 저장 동의를 적용했습니다.':'기기 저장으로 전환했습니다.');return;
    }
    if(event.target.closest('#dietDeleteServer')){if(!session||!window.confirm('서버에 저장된 식단 기록과 사진을 모두 삭제할까요? 삭제 후 복구할 수 없습니다.'))return;const button=$('dietDeleteServer');button.disabled=true;try{const {data,error}=await context.client.from('diet_entries').select('id,photo_path').eq('user_id',context.id);assertCurrent(context);if(error)throw error;const paths=(data||[]).map(row=>row.photo_path).filter(Boolean);if(paths.length){const {error:photoError}=await context.client.storage.from('diet-photos').remove(paths);assertCurrent(context);if(photoError)throw photoError;}if(data?.length){const {error:deleteError}=await context.client.from('diet_entries').delete().eq('user_id',context.id);assertCurrent(context);if(deleteError)throw deleteError;}$('dietConsentBackdrop').classList.remove('open');assertCurrent(context);await render();if(current(context))toast('서버 식단 기록과 사진을 삭제했습니다.');}catch{toast('서버 기록 삭제에 실패했습니다. 데이터베이스 설정을 확인해주세요.');}finally{button.disabled=false;}return;}
    const foodButton=event.target.closest('[data-food-index]');if(foodButton){const results=$('dietSearchResults'),foods=results._foods||[];selectedFood=foods[Number(foodButton.dataset.foodIndex)]||null;if(selectedFood){clearTimeout(searchTimer);searchSeq++;$('dietFoodSearch').value=selectedFood.name;$('dietFood').value=selectedFood.name;results.innerHTML='';results._foods=[];$('dietSelectedFoods').innerHTML=`<div class="diet-selected-chip">선택: ${escape(selectedFood.name)} · ${escape(foodKind(selectedFood))} · 100${foodUnit(selectedFood)} 기준 영양정보 <button type="button" id="clearSelectedFood">변경</button></div>`;refreshAmountUnit();$('dietAmount').focus();}return;}
    if(event.target.closest('#clearSelectedFood')){selectedFood=null;refreshAmountUnit();$('dietFoodSearch').value='';$('dietFood').value='';$('dietSelectedFoods').innerHTML='';$('dietFoodSearch').focus();return;}
    if(event.target.closest('#dietAddFood')){addDraftFood();return;}
    const draftRemove=event.target.closest('[data-draft-remove]');if(draftRemove){draftFoods.splice(Number(draftRemove.dataset.draftRemove),1);renderDraftFoods();return;}
    const remove=event.target.closest('[data-diet-remove]');if(remove){try{if(remove.dataset.server==='true'&&cloudReady()){const {data:record}=await context.client.from('diet_entries').select('photo_path').eq('id',remove.dataset.dietRemove).eq('user_id',context.id).maybeSingle();assertCurrent(context);if(record?.photo_path)await context.client.storage.from('diet-photos').remove([record.photo_path]);assertCurrent(context);const {error}=await context.client.from('diet_entries').delete().eq('id',remove.dataset.dietRemove).eq('user_id',context.id);assertCurrent(context);if(error)throw error;}else{const rows=read(),found=rows.find(r=>r.id===remove.dataset.dietRemove);write(rows.filter(r=>r.id!==remove.dataset.dietRemove));if(found?.photoId)await photoDel(found.photoId);}assertCurrent(context);await render();if(current(context))toast('식단 기록을 삭제했습니다.');}catch{toast('기록을 삭제하지 못했습니다.');}}
  });
  $('dietFoodSearch').addEventListener('input',()=>{searchSeq++;if(selectedFood){selectedFood=null;refreshAmountUnit();$('dietFood').value='';$('dietSelectedFoods').innerHTML='';}clearTimeout(searchTimer);searchTimer=setTimeout(()=>searchFoods($('dietFoodSearch').value),300);});
  $('dietFood').addEventListener('input',()=>{if(selectedFood&&$('dietFood').value.trim()!==selectedFood.name){selectedFood=null;refreshAmountUnit();$('dietSelectedFoods').innerHTML='';}});
  $('dietPhoto').addEventListener('change',()=>{selectedPhoto=$('dietPhoto').files?.[0]||null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl='';$('dietPhotoPreview').innerHTML='';$('dietPhotoPreview').hidden=!selectedPhoto;if(!selectedPhoto){refreshAnalyze();return;}if(!selectedPhoto.type.startsWith('image/')){selectedPhoto=null;$('dietPhoto').value='';toast('이미지 파일만 선택할 수 있습니다.');refreshAnalyze();return;}previewUrl=URL.createObjectURL(selectedPhoto);const img=document.createElement('img');img.src=previewUrl;img.alt='선택한 식단 사진 미리보기';$('dietPhotoPreview').append(img);refreshAnalyze();});
  $('dietAiConsent').addEventListener('change',async()=>{const context=snapshot();if(consentPending){toast('계정 설정 확인 중입니다. 잠시 기다려 주세요.');return;}const next={...consent(),ai:$('dietAiConsent').checked};try{if(session){const consentRow={user_id:context.id,server_storage:next.server,ai_photo_analysis:next.ai,share_with_trainer:next.trainerShare===true,notice_version:'2026-11-13-v1',accepted_at:new Date().toISOString()};const {error}=await context.client.from('diet_consents').upsert(consentRow,{onConflict:'user_id'});assertCurrent(context);if(error)throw error;const {error:eventError}=await context.client.from('diet_consent_events').insert(consentRow);assertCurrent(context);if(eventError)throw eventError;}assertCurrent(context);localStorage.setItem(scopedKey(CONSENT_KEY,context.id),JSON.stringify(next));refreshAnalyze();if(next.ai)toast('AI 사진 전송 동의를 저장했습니다.');}catch{if(!current(context))return;$('dietAiConsent').checked=false;toast('동의 상태를 서버에 저장하지 못했습니다. 로그인 및 DB 설정을 확인해주세요.');refreshAnalyze();}});
  $('dietAnalyze').addEventListener('click',async()=>{const context=snapshot();if(consentPending){toast('계정 설정 확인 중입니다. 잠시 기다려 주세요.');return;}if(!aiConfigured()){toast('사진 분석은 현재 준비 중입니다. 음식 검색이나 직접 입력을 이용해 주세요.');return;}if(!selectedPhoto||!consent().ai||!session){toast('사진·AI 전송 동의·로그인이 필요합니다.');return;}const button=$('dietAnalyze');button.disabled=true;button.textContent='음식 추정 중…';try{const photo=await preparePhoto(selectedPhoto),dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(photo);});assertCurrent(context);const {data,error}=await context.client.functions.invoke('diet-photo-analyze',{body:{image:dataUrl}});assertCurrent(context);if(error)throw error;const foods=Array.isArray(data?.foods)?data.foods:[];if(foods.length){if(foods.length===1){$('dietFood').value=foods[0].name;if(!$('dietAmount').value&&foods[0].amount_g)$('dietAmount').value=foods[0].amount_g;}$('dietSelectedFoods').innerHTML=`<p class="diet-ai-result">사진 추정 후보: ${foods.map(f=>`${escape(f.name)} 약 ${Math.round(f.amount_g||0)}g`).join(' · ')}. 실제 먹은 음식과 양을 확인·수정하고, 공식 영양 DB에서 항목을 선택해 주세요. 사진만으로 칼로리는 확정되지 않습니다.</p>`;}else toast('사진에서 음식 후보를 찾지 못했습니다. 직접 입력해주세요.');}catch{if(!current(context))return;toast('사진 분석을 사용할 수 없습니다. 서버 설정을 확인해주세요.');}finally{refreshAnalyze();}});
  form.addEventListener('submit',async event=>{event.preventDefault();if(form.dataset.mealSaved)return;if(submitting||consentPending){toast('저장 또는 계정 설정 확인 중입니다. 잠시 기다려 주세요.');return;}const context=snapshot(),photo=selectedPhoto,saveToCloud=cloudReady();if($('dietFood').value.trim()&&!addDraftFood())return;const note=$('dietNote').value.trim();if(!draftFoods.length&&!note&&!selectedPhoto){toast('음식을 추가하거나 메모·사진을 입력해 주세요.');return;}const id=`meal-${crypto.randomUUID?.()||Date.now()}`,food=draftFoods.map(item=>item.name).join(' · '),nutrients={items:draftFoods.map(item=>({...item}))};for(const key of ['kcal','protein','carbs','fat']){const known=draftFoods.filter(item=>item.nutrients[key]!=null);if(known.length===draftFoods.length&&known.length)nutrients[key]=known.reduce((sum,item)=>sum+Number(item.nutrients[key]),0);}const row={id,date:today(),meal:$('dietMeal').value,food,amount:null,note,nutrients,foodCode:null,source:null,photoId:null,createdAt:Date.now()};
    submitting=true;try{
      if(saveToCloud){
        let photoPath=null;if(photo){const blob=await preparePhoto(photo);assertCurrent(context);photoPath=`${context.id}/${today()}/${id}.jpg`;const {error:uploadError}=await context.client.storage.from('diet-photos').upload(photoPath,blob,{contentType:blob.type||'image/jpeg',upsert:false});assertCurrent(context);if(uploadError)throw uploadError;}
        assertCurrent(context);const {error}=await context.client.from('diet_entries').insert({id,user_id:context.id,entry_date:row.date,meal:row.meal,food_name:row.food,amount_g:row.amount||null,note:row.note||null,food_code:row.foodCode,source_name:row.source,nutrients:row.nutrients,photo_path:photoPath});assertCurrent(context);if(error){if(photoPath)await context.client.storage.from('diet-photos').remove([photoPath]);throw error;}
      }else{if(photo){row.photoId=`photo-${id}`;const blob=await preparePhoto(photo);assertCurrent(context);await photoPut(row.photoId,blob,context.id);assertCurrent(context);}assertCurrent(context);write([...read(context.id),row],context.id);}
      assertCurrent(context);window.PacefitUI?.success(saveToCloud?'식단을 계정에 저장했어요':'식단을 이 기기에 저장했어요');window.PacefitDrafts?.clear(form);form.dataset.mealSaved='true';
      for(const control of form.querySelectorAll('input,select,textarea,button')){
        if(control.disabled||control.id==='dietClose')continue;
        control.disabled=true;control.dataset.mealSavedLock='';
      }
      const receipt=document.createElement('button');
      receipt.type='button';receipt.dataset.mealReceipt='';receipt.textContent='저장한 식단 보기';
      receipt.onclick=()=>showSavedMeal(row,saveToCloud,photo);form.append(receipt);
      try{await render();window.dispatchEvent(new Event('pacefit:diet-updated'));}catch{toast('저장은 완료됐어요. 목록은 다시 열어 확인해 주세요.');}
    }catch(error){if(current(context))toast(`식단 저장에 실패했습니다: ${String(error?.message||'연결 또는 서버 설정 오류').slice(0,180)}`);}finally{submitting=false;}
  });
  $('nutritionGoal').addEventListener('change',()=>{localStorage.setItem(nutritionGoalKey(),$('nutritionGoal').value);renderTargets();});
  window.addEventListener('refit:state-updated',renderTargets);
  async function changeSession(next){
    document.querySelectorAll('dialog.diet-saved-dialog').forEach(dialog=>dialog.close());
    session=next;sessionEpoch++;renderSeq++;searchSeq++;consentPending=!!session?.client;
    closeForm();$('dietConsentBackdrop').classList.remove('open');$('dietConsentBackdrop').setAttribute('aria-hidden','true');$('dietServerConsent').checked=false;$('dietTrainerShare').checked=false;root.innerHTML='';drawTotals([]);const context=snapshot();
    if(context.client){
      localStorage.setItem(scopedKey(CONSENT_KEY,context.id),JSON.stringify({server:false,ai:false,trainerShare:false}));
      try{const {data,error}=await context.client.from('diet_consents').select('*').eq('user_id',context.id).maybeSingle();if(!current(context))return;if(error)throw error;
        localStorage.setItem(scopedKey(CONSENT_KEY,context.id),JSON.stringify({server:data?.server_storage===true,ai:data?.ai_photo_analysis===true,trainerShare:data?.share_with_trainer===true}));
      }catch{if(current(context))toast('식단 저장 동의를 확인하지 못했습니다. 설정을 다시 확인해 주세요.');}
    }
    if(!current(context))return;consentPending=false;refreshAnalyze();await render();if(current(context))window.dispatchEvent(new Event('pacefit:diet-updated'));
  }
  window.addEventListener('refit:session-ready',event=>changeSession(window.RefitAccountSession||event.detail||null));
  window.addEventListener('refit:session-ended',()=>changeSession(null));
  if(window.RefitAccountSession)changeSession(window.RefitAccountSession);
  async function history(from,to){
    const context=snapshot();if(consentPending)return [];
    if(cloudReady()){
      const {data,error}=await context.client.from('diet_entries').select('entry_date,meal,food_name,nutrients').eq('user_id',context.id).gte('entry_date',from).lte('entry_date',to).order('entry_date');
      assertCurrent(context);if(error)throw error;
      return (data||[]).map(row=>({date:row.entry_date,meal:row.meal,food:row.food_name,nutrients:row.nutrients||{}}));
    }
    return read().filter(row=>row.date>=from&&row.date<=to);
  }
  function goalTargets(){
    const state=window.RefitAccountBridge?.getState?.()||{};
    const saved=localStorage.getItem(nutritionGoalKey());
    const mode=['loss','maintain','gain'].includes(saved)?saved:undefined;
    return window.PacefitNutrition?.targets(state.profile||{},mode,state.bodyMetricsV1||[],{today:today(),activity:window.PacefitNutrition?.preferences(window.RefitAccountSession?.user?.id||'local').activity})||null;
  }
  function openConsentSettings(){
    const dialog=$('dietConsentBackdrop');
    if(dialog.parentElement!==document.body)document.body.appendChild(dialog);
    dialog.classList.add('open');dialog.setAttribute('aria-hidden','false');
    $('dietServerConsent').checked=consent().server;
    $('dietTrainerShare').checked=consent().trainerShare===true;
    $('dietDeleteServer').hidden=!session;
    $('dietConsentClose').focus({preventScroll:true});
  }
  window.RefitDietJournal={history,goalTargets,openConsentSettings,clearLocal:async()=>{const context=snapshot(),rows=read(context.id);write([],context.id);for(const row of rows)if(row.photoId)await photoDel(row.photoId,context.id);}};
  window.dispatchEvent(new Event('pacefit:diet-updated'));
  if(window.PacefitStartup?.whenVisible){window.PacefitStartup.whenVisible(root,()=>{void render();},{once:false});window.PacefitStartup.whenVisible($('nutritionTargetCards'),renderTargets,{once:false});}else {render();renderTargets();}
})();

