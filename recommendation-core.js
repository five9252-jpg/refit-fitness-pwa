(function(root){'use strict';
const meta={
'덤벨 플라이':['가슴','가슴모으기','덤벨'],'체스트 프레스':['가슴','밀기','머신'],'덤벨 체스트 프레스':['가슴','밀기','덤벨'],'인클라인 덤벨 프레스':['가슴','밀기','덤벨'],
'랫 풀다운':['등','수직당기기','머신'],'시티드 로우':['등','수평당기기','머신'],'시티드 하이백 로우':['등','수평당기기','머신'],'벤치 지지 원암 덤벨 로우':['등','수평당기기','덤벨'],
'덤벨 숄더 프레스':['어깨','위로밀기','덤벨'],'머신 레터럴 레이즈':['어깨','옆으로들기','머신'],'덤벨 레터럴 레이즈':['어깨','옆으로들기','덤벨'],'벤트오버 레터럴 레이즈':['어깨','뒤로들기','덤벨'],
'덤벨 바이셉스 컬':['팔','팔굽히기','덤벨'],'해머 컬':['팔','팔굽히기','덤벨'],'케이블 트라이셉스 푸시다운':['팔','팔펴기','케이블'],'덤벨 트라이셉스 킥백':['팔','팔펴기','덤벨'],
'레그 프레스':['하체','무릎펴기','머신'],'스쿼트':['하체','무릎펴기','맨몸'],'레그 컬':['하체','무릎굽히기','머신'],'머신 카프 레이즈':['하체','종아리','머신'],
'데드버그':['복근','몸통안정','맨몸'],'버드독':['복근','몸통안정','맨몸'],'팔로프 프레스':['복근','몸통안정','케이블']};
const defaults={가슴:['체스트 프레스','덤벨 체스트 프레스','덤벨 플라이'],등:['랫 풀다운','시티드 로우','벤치 지지 원암 덤벨 로우'],어깨:['덤벨 숄더 프레스','머신 레터럴 레이즈','벤트오버 레터럴 레이즈'],팔:['덤벨 바이셉스 컬','케이블 트라이셉스 푸시다운','해머 컬'],하체:['레그 프레스','레그 컬','스쿼트','머신 카프 레이즈'],복근:['데드버그','버드독','팔로프 프레스']};
const beginner=p=>p.experience!=='지속적으로 운동을 하고 있어요';
function allowed(name,s){const m=meta[name];return !!m&&(!s.equipment?.length||s.equipment.includes(m[2]))&&!(s.avoid||[]).includes(m[0])&&!((s.avoid||[]).includes('어깨')&&['가슴','어깨'].includes(m[0]))&&!((s.avoid||[]).includes('팔')&&['가슴','등','어깨','팔'].includes(m[0]));}
function plan({parts,profile={},settings={},catalog,original=[],protectedPlan=false}){
 if(protectedPlan)return {items:original,reasons:['트레이너 계획·직접 수정 루틴은 자동으로 바꾸지 않아요.'],protected:true};
 const easy=settings.light||beginner(profile),habit=/습관|기초/.test(profile.goal||''),sets=easy||habit?2:3,reps=profile.goal==='근력과 체력 기르기'&&!easy?8:10;
 let names=[...new Set(parts.flatMap(p=>defaults[p]||[]))].filter(n=>catalog.some(x=>x.name===n)&&allowed(n,settings));
 // Cover each selected region before adding assistance; never randomly rotate the core.
 const first=parts.map(p=>names.find(n=>meta[n][0]===p)).filter(Boolean);names=[...new Set([...first,...names])];
 const cap=settings.minutes===20?3:settings.minutes===60?6:4;
 names=names.filter((n,i,a)=>a.findIndex(x=>meta[x][1]===meta[n][1])===i);
 const items=names.slice(0,cap).map(name=>({...catalog.find(x=>x.name===name),sets,reps}));
 return {items,reasons:[`${profile.goal||'기본 운동'} · ${profile.experience||'경험 미설정'}`,`주 ${profile.days||2}회 계획 참고 · ${settings.minutes||40}분에 맞춘 종목 수 상한 ${cap}개`,`사용 장비: ${(settings.equipment||['장비 미설정']).join('·')}`,`${sets}세트 · ${settings.light?'오늘은 가볍게':habit?'기초·습관 목표':easy?'입문·재시작 기준':'기본 수행 기준'}`,settings.avoid?.length?'불편한 부위 관련 후보를 제외했어요. 통증 원인을 판단하거나 재활 운동을 처방하지 않아요.':'같은 기본 종목을 유지해 기록 변화를 확인해요.']};
}
function swaps(name,catalog,s,used){const m=meta[name];return m?catalog.filter(x=>x.name!==name&&!used.includes(x.name)&&meta[x.name]?.[1]===m[1]&&allowed(x.name,s)):[];}
function next(name,equipment,logs,step=0,targetSets=0){
 const rows=logs.filter(l=>l.date&&(l.date<new Date().toLocaleDateString('sv-SE')||(l.date===new Date().toLocaleDateString('sv-SE')&&l.loggedAt&&Date.parse(l.loggedAt)<=Date.now()))).sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.loggedAt||'').localeCompare(String(a.loggedAt||'')));
 const history=rows.flatMap(l=>(l.items||[]).filter(i=>i.name===name&&(i.equipment||'')===(equipment||'')).map(i=>({i,l})));const same=history[0];
 if(!same)return '같은 운동·장비의 기록이 없어 시작 중량은 직접 확인해주세요.';
 if(same.l.effort==='통증이 있었어요')return '지난 기록에 통증이 있어 다음 수행 목표를 보류해요. 해당 동작을 멈추고 확인해주세요.';
 const i=same.i,sets=i.setDetails;
 if(!Array.isArray(sets)||!sets.length||sets.some(s=>s.weight==null||s.weight===''||s.reps==null||s.reps===''||!Number.isFinite(Number(s.weight))||Number(s.weight)<0||!Number.isInteger(Number(s.reps))||Number(s.reps)<1))return '세트별 기록이 부족해 자동 목표를 보류해요. 지난 기록을 확인해주세요.';
 if(targetSets&&sets.length!==targetSets)return `지난 ${sets.length}세트와 오늘 목표 ${targetSets}세트는 조건이 달라 증가를 보류해요. 기록을 참고해 오늘 수행을 먼저 확인하세요.`;
 const desc=sets.map(s=>`${s.weight}kg×${s.reps}회`).join(' / ');
 if(!equipment)return `지난 기록 ${desc}. 장비 미기록이므로 증가를 제안하지 않아요.`;
 if(same.l.effort==='힘들었어요'||!i.formOk||![2,3].includes(i.rir))return `지난 기록 ${desc}. 같은 무게에서 수행 확인을 우선해요. 힘들면 낮춰도 괜찮아요.`;
 if(/어시스트|보조|풀업|친업|캐리|균형/.test(name)||meta[name]?.[2]==='맨몸')return `지난 기록 ${desc}. 보조중량·맨몸·특수 기록은 자동 증가하지 않아요.`;
 const key=l=>l.id||l.loggedAt||l.date,previous=history.find(x=>key(x.l)!==key(same.l)),weights=sets.map(s=>Number(s.weight)),load=weights[0];
 const qualified=x=>x&&x.i.formOk&&[2,3].includes(x.i.rir)&&x.l.effort==='적당했어요'&&Array.isArray(x.i.setDetails)&&x.i.setDetails.length===sets.length&&x.i.setDetails.every(t=>t.weight!=null&&t.weight!==''&&Number(t.weight)===load&&Number.isInteger(Number(t.reps))&&Number(t.reps)>=10);
 if(load>0&&[.5,1,2.5,5].includes(step)&&step/load<=.10&&qualified(same)&&qualified(previous))return `지난 2회 같은 장비·동일 세트에서 10회 이상과 자세·여유 반복을 확인했어요. 실제 최소 단위 ${step}kg를 반영한 ${Math.round((load+step)*10)/10}kg는 검토 후보예요. 무게를 올릴 때 반복·세트를 함께 늘리지 마세요. 자동 적용하지 않아요.`;
 const min=Math.min(...sets.map(s=>Number(s.reps))),max=Math.max(...sets.map(s=>Number(s.reps)));
 if(min<max)return `지난 기록 ${desc}. 다음에는 같은 무게로 가장 적게 한 세트에서 1회 추가를 검토해요. 자세가 유지될 때만 시도하세요.`;
 return `지난 기록 ${desc}. 같은 무게·반복을 유지해 확인하세요. 증량은 기구의 실제 최소 단위와 수행 여유를 확인한 뒤 결정해요.`;
}
const api={meta,allowed,plan,swaps,next,beginner};if(typeof module!=='undefined')module.exports=api;root.PacefitRecommendation=api;
})(typeof window==='undefined'?globalThis:window);
