/* Local-only, member-visible report rendering and portable raster A4 PDF export. */
(function(root){'use strict';const W=1000,H=1414;
 function visible(client,lesson){return{name:String(client.name||'회원'),date:lesson.lesson_date,kind:lesson.session_type,title:lesson.title,duration:lesson.duration_minutes,items:lesson.workout_items||[],summary:lesson.summary||'',next:lesson.next_steps||''};}
 function pdfBytes(images){if(!images.length||images.length>8)throw Error('PDF는 1~8쪽으로 만들 수 있어요.');const enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;const push=v=>{const b=typeof v==='string'?enc.encode(v):v;chunks.push(b);length+=b.length;},obj=(id,parts)=>{offsets[id]=length;push(id+' 0 obj\n');parts.forEach(push);push('\nendobj\n');};push('%PDF-1.4\n%PACEFIT\n');obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);obj(2,['<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>']);images.forEach((im,i)=>{if(!(im.bytes instanceof Uint8Array)||im.width<=0||im.height<=0)throw Error('PDF 이미지가 올바르지 않아요.');const id=3+i*3;obj(id,['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>']);obj(id+1,['<< /Type /XObject /Subtype /Image /Width '+im.width+' /Height '+im.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+im.bytes.length+' >>\nstream\n',im.bytes,'\nendstream']);const content='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ';obj(id+2,['<< /Length '+enc.encode(content).length+' >>\nstream\n'+content+'\nendstream']);});const start=length,count=3+images.length*3;push('xref\n0 '+count+'\n0000000000 65535 f \n');for(let i=1;i<count;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');push('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');const out=new Uint8Array(length);let at=0;chunks.forEach(b=>{out.set(b,at);at+=b.length;});return out;}
 const canvas=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
 function paint(base,strokes=[]){const c=canvas(),ctx=c.getContext('2d');ctx.drawImage(base,0,0);for(const s of strokes){ctx.strokeStyle=s.color;ctx.lineWidth=s.width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();s.points.forEach((p,i)=>{if(i)ctx.lineTo(p[0]*W,p[1]*H);else ctx.moveTo(p[0]*W,p[1]*H);});if(s.points.length===1)ctx.lineTo(s.points[0][0]*W+.1,s.points[0][1]*H+.1);ctx.stroke();}return c;}
 async function anatomy(){try{const img=new Image();img.src='./assets/ot/anatomy-front-back.png';await img.decode();return img;}catch{return null;}}
 async function pages(data,inkPages=[]){await document.fonts?.ready;const img=await anatomy(),result=[];let c,ctx,y;
  function addPage(){if(result.length>=8)throw Error('결과지가 8쪽을 넘어요. 수업 기록을 나누어 작성해주세요.');c=canvas();ctx=c.getContext('2d');ctx.fillStyle='#f1f6f3';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(24,24,W-48,H-48);ctx.fillStyle='#174f47';ctx.font='bold 25px sans-serif';ctx.fillText('PACEFIT · 수업 기록',56,76);ctx.font='bold 32px sans-serif';ctx.fillText(data.name,56,124,872);ctx.font='22px sans-serif';ctx.fillStyle='#527369';ctx.fillText(`${data.date} · ${data.kind} · 예정 ${data.duration}분`,56,162);ctx.strokeStyle='#c9d9d1';ctx.strokeRect(48,1000,904,338);ctx.font='19px sans-serif';ctx.fillText('코치 필기 · 운동 부위 · 자세 메모',64,1036);if(img){const ratio=Math.min(260/img.width,260/img.height);ctx.drawImage(img,670,1060,img.width*ratio,img.height*ratio);}ctx.font='17px sans-serif';ctx.fillText('가입 없이 트레이너가 함께 관리하는 운동 기록',56,1372);result.push(c);y=210;}
  function line(text,bold=false,size=24){ctx.font=`${bold?'bold ':''}${size}px sans-serif`;const lines=[];String(text).split('\n').forEach(p=>{let a='';for(const ch of p){if(ctx.measureText(a+ch).width>872&&a){lines.push(a);a='';}a+=ch;}lines.push(a);});for(const l of lines){if(y+size>944)addPage();ctx.font=`${bold?'bold ':''}${size}px sans-serif`;ctx.fillStyle=bold?'#174f47':'#35594f';ctx.fillText(l,64,y);y+=size+13;}y+=8;}
  addPage();line(data.title,true,28);data.items.forEach((i,n)=>{line(`${n+1}. ${i.name} · ${i.sets.length}세트`,true);line(i.sets.map((s,j)=>`${j+1}세트 ${s.weight}kg × ${s.reps}회`).join('  /  ')||'세트 기록 없음',false,22);if(i.teaching)line('자세 포인트 · '+i.teaching,false,22);if(i.note)line(i.note,false,22);});if(data.summary){line('오늘의 피드백',true);line(data.summary);}if(data.next){line('다음 수업 방향',true);line(data.next);}while(result.length<inkPages.length)addPage();result.forEach((p,i)=>{const x=p.getContext('2d');x.font='17px sans-serif';x.fillStyle='#527369';x.fillText(`${i+1} / ${result.length}`,868,1372);});return result;
 }
 function jpeg(c){const raw=atob(c.toDataURL('image/jpeg',.92).split(',')[1]);return Uint8Array.from(raw,ch=>ch.charCodeAt(0));}
 async function file(client,lesson,format,pageIndex=0,onPreview){const data=visible(client,lesson),base=await pages(data,lesson.ink_pages),rendered=base.map((p,i)=>paint(p,lesson.ink_pages[i]||[]));const safeName=data.name.replace(/[\\/:*?"<>|]/g,'_');if(format==='pdf'){const ink=rendered.filter((p,i)=>(lesson.ink_pages[i]||[]).length),summaryPages=root.PacefitWorkoutReport?await reportPages({...data,id:lesson.id,at:lesson.scheduled_at||lesson.lesson_date,history:lesson.reportHistory||[],historyError:lesson.reportHistoryError,appendixCount:ink.length}):null,output=summaryPages?[...summaryPages,...ink]:rendered;if(onPreview)onPreview(output.map(c=>c.toDataURL('image/jpeg',.75)));const bytes=pdfBytes(output.map(c=>({bytes:jpeg(c),width:W,height:H})));return new File([bytes],`PACEFIT_${safeName}_${data.date}.pdf`,{type:'application/pdf'});}if(pageIndex>=rendered.length)pageIndex=0;if(onPreview)onPreview([rendered[pageIndex].toDataURL('image/jpeg',.75)]);const blob=await new Promise(r=>rendered[pageIndex].toBlob(r,'image/png'));if(!blob)throw Error('이미지를 만들지 못했어요.');return new File([blob],`PACEFIT_${safeName}_${data.date}_${pageIndex+1}쪽.png`,{type:'image/png'});}
 function download(f){const url=URL.createObjectURL(f),a=document.createElement('a');a.href=url;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 // Public guide links contain only canonical library IDs, never member or lesson fields.
 const normalizeGuideName=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\s·・._()\-]/g,'');
 function guideSelection(input={}){
  const library=Array.isArray(root.PACEFIT_LIBRARY)?root.PACEFIT_LIBRARY:[],ids=[],missing=[];
  const allowed=library.filter(x=>/^(bf|pf)-\d{3}$/.test(x.id||''));
  for(const item of (Array.isArray(input.items)?input.items:[])){
   const legacyNames={'체스트프레스':'체스트프레스머신'};
   const rawName=normalizeGuideName(item.name),name=legacyNames[rawName]||rawName,matches=allowed.filter(x=>[x.name,...(x.aliases||[])].some(n=>normalizeGuideName(n)===name));
   const unique=[...new Map(matches.map(x=>[x.id,x])).values()];
   if(name&&unique.length===1){if(!ids.includes(unique[0].id))ids.push(unique[0].id);}else if(item.name)missing.push(String(item.name));
  }
  return {ids:ids.slice(0,50),missing,overflow:Math.max(0,ids.length-50)};
 }
 function guideUrl(input={}){const ids=guideSelection(input).ids;return ids.length?siteUrl+'exercise-guide.html#e='+ids.join(','):siteUrl;}
 function guideItems(fragment){const raw=String(fragment||'').replace(/^#e=/,'');if(raw.length>1000)return [];const ids=[...new Set(raw.split(',').filter(x=>/^(bf|pf)-\d{3}$/.test(x)))].slice(0,50);const library=Array.isArray(root.PACEFIT_LIBRARY)?root.PACEFIT_LIBRARY:[];return ids.map(id=>library.find(x=>x.id===id)).filter(Boolean);}
 function sharePayload(f,input){
  const cues=(input?.items||[]).filter(i=>i.teaching).map(i=>String(i.name)+' · '+String(i.teaching)).join('\n');
  return {...(f?{files:[f]}:{}),title:'PACEFIT 운동 안내',text:(cues?'오늘의 자세 포인트\n'+cues+'\n\n':'')+(input&&guideSelection(input).ids.length?'운동 자세와 주의점을 확인해보세요.':'페이스핏에서 운동을 찾아보고 기록해보세요.')+'\n'+(input?guideUrl(input):siteUrl)};}
 function canShare(f,input){try{return Boolean(root.navigator?.share&&root.navigator?.canShare?.(sharePayload(f,input)));}catch{return false;}}
 async function share(f,input){if(!canShare(f,input))throw Error('이 브라우저는 이미지·링크 함께 공유를 지원하지 않아요. 파일 저장과 운동 안내 링크 복사 후 카톡에 함께 첨부해주세요.');return root.navigator.share(sharePayload(f,input));}
 async function shareGuide(input){const payload=sharePayload(null,input);if(!root.navigator?.share)throw Error('운동 안내 링크 복사로 보내주세요.');return root.navigator.share(payload);}
 // Linked-account sessions use a separate layout; direct-client pen-page coordinates stay unchanged.
 function reportProjection(input){
  const items=value=>(Array.isArray(value)?value:[]).map(i=>({name:String(i.name||'운동'),equipment:String(i.equipment||''),teaching:String(i.teaching||''),note:String(i.note||''),sets:(root.PacefitWorkoutReport?.sets(i)||(Array.isArray(i.sets)?i.sets:[])).map(s=>({weight:Number(s.weight),reps:Number(s.reps)}))}));
  return {name:String(input.memberName||input.name||'회원'),date:String(input.date||root.PacefitWorkoutReport?.day(input.sessionAt||input.at)||''),kind:String(input.kind||'PT'),title:String(input.title||'수업 기록'),duration:Number(input.duration)||0,id:input.sessionId||input.id,at:input.sessionAt||input.at,items:items(input.items),summary:String(input.summary||''),next:String(input.nextSteps||input.next||''),history:(input.history||[]).map(h=>({id:h.id,at:h.at,items:items(h.items)})),historyError:!!input.historyError,appendixCount:Math.min(8,Math.max(0,Number(input.appendixCount)||0))};
 }
 async function reportPages(input){
  const data=reportProjection(input);await document.fonts?.ready;const image=await anatomy(),result=[];let c,ctx,y;
  function page(){if(result.length>=8)throw Error('PDF가 8쪽을 넘어요. 수업 기록을 나누어 준비해주세요. 내용은 잘라내지 않았어요.');c=canvas();ctx=c.getContext('2d');ctx.fillStyle='#f7faf4';ctx.fillRect(0,0,W,H);ctx.fillStyle='#164c3d';ctx.fillRect(0,0,W,104);ctx.fillStyle='#fff';ctx.font='bold 27px sans-serif';ctx.fillText('PACEFIT · 회원용 운동 리포트',48,63);ctx.fillStyle='#244c3c';ctx.font='bold 28px sans-serif';ctx.fillText(data.name,48,156,904);ctx.font='20px sans-serif';ctx.fillText(data.date+' · '+data.kind+(data.duration?' · 예정 '+data.duration+'분':''),48,190);y=235;result.push(c);}
  function text(value,size=23,bold=false,color='#284d3e'){ctx.font=(bold?'bold ':'')+size+'px sans-serif';const rows=[];String(value||'').split('\n').forEach(p=>{let line='';for(const ch of p){if(ctx.measureText(line+ch).width>900&&line){rows.push(line);line='';}line+=ch;}rows.push(line);});for(const line of rows){if(y+size>1300)page();ctx.font=(bold?'bold ':'')+size+'px sans-serif';ctx.fillStyle=color;ctx.fillText(line,48,y);y+=size+12;}y+=8;}
  page();text(data.title,28,true);text('오늘 해낸 운동 · '+data.items.length+'종 · '+data.items.reduce((n,i)=>n+i.sets.length,0)+'세트',29,true);
  const report=root.PacefitWorkoutReport;
  if(image&&report?.paintBodyMap){
   if(y+420>1300)page();const host=document.createElement('div');host.innerHTML=report.bodyMap(data.items);const svg=host.querySelector('svg'),label=host.querySelector('[role="img"]')?.getAttribute('aria-label');
   if(svg){report.paintBodyMap(ctx,image,data.items,200,y,600,400);y+=420;text(label||'',20);text('빨강: 주동근 · 노랑: 보조근 · 여러 운동에서 겹칠수록 진해져요.',18,false,'#56715e');text('운동 종류에 따른 참고 표시예요. 실제 자극량 측정값은 아니에요.',18,false,'#56715e');}
  }
  text('운동별 기록과 지난 기록 비교',27,true);
  const format=v=>Number(v).toLocaleString('ko-KR'),signed=v=>(v>0?'+':'')+format(v);
  for(const [n,i] of data.items.entries()){
   if(y+160>1300)page();text((n+1)+'. '+i.name+' · '+i.sets.length+'세트',25,true);
   const muscles=report?.muscle(i);if(muscles)text('주요 '+muscles.main+' / 보조 '+muscles.assist,20,false,'#4b6c3e');
   const prior=report?.previous(i,data,data.history),a=prior?.item.sets[0],b=i.sets[0],assist=report?.assisted(i),weightLabel=assist?'보조중량':'중량';
   if(a&&b){text(report.day(prior.at)+'와 비교 · 첫 기록 세트 기준',19,false,'#56715e');text('이전 '+a.weight+'kg × '+a.reps+'회 → 오늘 '+b.weight+'kg × '+b.reps+'회',22,true);text(weightLabel+' '+signed(b.weight-a.weight)+'kg · 반복 '+signed(b.reps-a.reps)+'회 · 세트 수 '+signed(i.sets.length-prior.item.sets.length),20);}
   else text(data.historyError?'이전 기록을 불러오지 못해 비교하지 않았어요.':'비교할 같은 운동·장비의 이전 기록이 없어요.',19,false,'#56715e');
   text(i.sets.map((s,j)=>(j+1)+'세트 '+(assist?'보조 ':'')+s.weight+'kg × '+s.reps+'회').join(' / ')||'세트 기록 없음',21);
   if(assist)text('보조중량은 들어 올린 중량과 달라요. 숫자가 작을수록 도움을 덜 받아요.',18,false,'#56715e');if(i.teaching)text('자세 포인트 · '+i.teaching,21,true,'#155240');if(i.note)text(i.note,21);
  }
  if(data.summary){text('트레이너 한마디',26,true);text(data.summary);}if(data.next){text('다음 운동에서 확인할 점',26,true);text(data.next);}
  if(data.appendixCount)text('뒤에 펜 필기가 있는 원본 결과지 '+data.appendixCount+'쪽을 첨부했어요. 원본의 쪽 번호와 필기 위치를 유지했어요.',18,false,'#56715e');
  text('예정 시간은 실제 운동 시간이 아니에요. 비교 조건에 따라 향상·하락으로 단정하지 않아요.',18,false,'#56715e');
  result.forEach((p,i)=>{const x=p.getContext('2d');x.font='16px sans-serif';x.fillStyle='#56715e';x.fillText('현재 저장된 일지의 회원용 사본 · 서명 원본은 별도 보관',48,1365);x.fillText((i+1)+' / '+result.length,890,1365);});return result;
 }
 const safeFile=v=>String(v||'회원').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,70);
 async function reportFile(data,format='pdf'){
  const projected=reportProjection(data),rendered=await reportPages(projected);let f;
  if(format==='pdf')f=new File([pdfBytes(rendered.map(c=>({bytes:jpeg(c),width:W,height:H})))],`PACEFIT_${safeFile(projected.name)}_${safeFile(projected.date)}.pdf`,{type:'application/pdf'});
  else {const blob=await new Promise(r=>rendered[0].toBlob(r,'image/png'));if(!blob)throw Error('이미지를 만들지 못했어요.');f=new File([blob],`PACEFIT_${safeFile(projected.name)}_${safeFile(projected.date)}_1쪽.png`,{type:'image/png'});}
  return {file:f,preview:rendered[0].toDataURL('image/jpeg',.7),previews:rendered.map(c=>c.toDataURL('image/jpeg',.7)),pages:rendered.length};
 }
 // A compact share image is independent of the complete, unabridged report.
 const siteUrl='https://myfacefit.co.kr/';
 function summaryModel(input){
  const data=reportProjection(input),items=data.items.map(item=>{const groups=[];for(const set of item.sets){const last=groups.at(-1);if(last&&last.weight===set.weight&&last.reps===set.reps)last.count++;else groups.push({weight:set.weight,reps:set.reps,count:1});}return {name:item.name,teaching:item.teaching,groups,sets:item.sets.length,assisted:!!root.PacefitWorkoutReport?.assisted(item)};});
  return {name:data.name,date:data.date,kind:data.kind,title:data.title,items:items.slice(0,6),omitted:Math.max(0,items.length-6),exerciseCount:items.length,setCount:items.reduce((n,i)=>n+i.sets,0),summary:data.summary,next:data.next,siteUrl};
 }
 async function summaryCanvas(input){
  const model=summaryModel(input);
  await document.fonts?.ready;
  const c=canvas(),ctx=c.getContext('2d');
  ctx.font='bold 25px sans-serif';
  const tips=model.items.map(item=>{
   const lines=[];
   if(item.teaching){
    let row='자세 포인트 · ';
    for(const ch of item.teaching.replace(/\s+/g,' ')){
     if(ctx.measureText(row+ch).width>890){lines.push(row);row='';}
     row+=ch;
    }
    if(row)lines.push(row);
   }
   return lines;
  });
  const extra=tips.reduce((sum,rows)=>sum+(rows.length?rows.length*34+33:0),0);
  const height=extra+Math.min(H,Math.max(1000,600+model.items.length*123+(model.summary?75:0)+(model.next?40:0)));c.height=height;
  ctx.fillStyle='#f5f8f2';ctx.fillRect(0,0,W,height);ctx.fillStyle='#164c3d';ctx.fillRect(0,0,W,100);ctx.fillStyle='white';ctx.font='bold 30px sans-serif';ctx.fillText('PACEFIT · 오늘의 수업',48,62);
  function line(value,x,y,width=904,size=27,bold=false,color='#214d3d'){ctx.font=(bold?'bold ':'')+size+'px sans-serif';ctx.fillStyle=color;let text=String(value||'');if(ctx.measureText(text).width>width){while(text&&ctx.measureText(text+'…').width>width)text=text.slice(0,-1);text+='…';}ctx.fillText(text,x,y);}
  line(model.name,48,150,600,32,true);line(model.date+' · '+model.kind,48,192,904,25);line(model.exerciseCount+'종목 · '+model.setCount+'세트',690,150,260,27,true);
  const image=await anatomy(),report=root.PacefitWorkoutReport;
  if(image){if(report?.paintBodyMap)report.paintBodyMap(ctx,image,reportProjection(input).items,365,215,270,180);else ctx.drawImage(image,365,215,270,180);ctx.font='18px sans-serif';ctx.fillStyle='#9b302e';ctx.fillText('주동근',650,272);ctx.fillStyle='#8b6800';ctx.fillText('보조근',650,302);ctx.fillStyle='#56715e';ctx.fillText('겹칠수록 진하게',650,332);}
  let y=440;
  for(const [index,item] of model.items.entries()){line(item.name+' · '+item.sets+'세트',48,y,904,29,true);y+=35;const parts=item.groups.map(g=>(item.assisted?'보조 ':'')+g.weight+'kg × '+g.reps+'회'+(g.count>1?' · '+g.count+'세트':''));let row='';let rows=[];ctx.font='26px sans-serif';for(const part of parts){if(row&&ctx.measureText(row+'  /  '+part).width>904){rows.push(row);row=part;}else row+=(row?'  /  ':'')+part;}if(row)rows.push(row);rows.slice(0,2).forEach((text,i)=>line(text+(i===1&&rows.length>2?' …':''),48,y+i*31,904,26));y+=Math.max(1,Math.min(2,rows.length))*31+26;
   if(tips[index].length){
    y-=12;for(const tip of tips[index]){line(tip,48,y,904,25,true,'#145444');y+=34;}y+=24;
   }
   ctx.strokeStyle='#d5e3d8';ctx.beginPath();ctx.moveTo(48,y-12);ctx.lineTo(952,y-12);ctx.stroke();if(tips[index].length)y+=21;}
  if(model.omitted)line('외 '+model.omitted+'종목 · 전체 기록에서 확인',48,y,904,24);y=Math.max(y+25,height-314);
  if(model.summary){line('코치 한마디',48,y,904,25,true);line(model.summary.replace(/\s+/g,' '),48,y+34,904,25);y+=75;}
  if(model.next&&y<height-115){line('다음 수업 · '+model.next.replace(/\s+/g,' '),48,y,904,25);}
  line('핵심 요약 · 전체 세트·비교·필기는 전체 기록에서 확인',48,height-106,904,20,false,'#577465');
  ctx.fillStyle='#d8ee83';ctx.fillRect(0,height-84,W,84);line('내 페이스로 이어가는 운동 · PACEFIT',48,height-34,904,24,true);
  return c;
 }
 async function summaryFile(data){const c=await summaryCanvas(data),model=summaryModel(data),blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('요약 이미지를 만들지 못했어요.');return {file:new File([blob],`PACEFIT_${safeFile(model.name)}_${safeFile(model.date)}_요약.png`,{type:'image/png'}),preview:c.toDataURL('image/jpeg',.8),pages:1};}
 function directSummaryFile(client,lesson){return summaryFile({...visible(client,lesson),nextSteps:lesson.next_steps});}
 function openShare({data,guard=()=>true,build,onSign}){
  if(!guard())return;const d=document.createElement('dialog');d.className='pt-sheet-dialog pf-pdf-share';d.setAttribute('aria-label','회원에게 공유할 한 장 요약');
  d.innerHTML='<header><strong>저장된 수업일지 · 한 장 요약</strong><button type="button" data-close aria-label="닫기">×</button></header><div class="pt-sheet-body"><p role="status" data-summary-status>요약 이미지를 준비하고 있어요…</p><img data-summary-preview alt="회원에게 공유할 한 장 요약" style="width:100%;height:auto;border-radius:12px" hidden><div data-summary-actions hidden><button type="button" data-summary-download>요약 이미지 저장</button><button type="button" data-summary-share>이미지 + 링크 공유</button></div><a data-guide-preview target="_blank" rel="noopener noreferrer">회원이 보는 운동 안내 미리보기</a><button type="button" data-guide-only>링크만 공유</button><button type="button" data-copy-site>운동 안내 링크 복사</button><p data-link-status role="status"></p><details data-full-record><summary>전체 기록 보기 · 모든 세트·이전 기록 비교</summary><p data-pdf-status role="status"></p><div data-full-previews></div><div data-pdf-actions hidden><strong data-file-name></strong><button type="button" data-pdf-download>전체 PDF 저장</button><button type="button" data-pdf-share>전체 PDF 공유</button></div><button type="button" data-pdf-retry>전체 PDF 다시 준비</button></details><p class="wr-note">비공개 메모·연락처와 별도 서명본은 포함하지 않아요. 공유창에서 앱과 수신자를 선택해주세요. 앱이 링크를 생략하면 사이트 링크 복사로 함께 보내주세요.</p></div>';
  document.body.append(d);const ended=()=>d.close();d.querySelector('[data-close]').onclick=ended;root.addEventListener('refit:session-ended',ended);d.addEventListener('close',()=>{root.removeEventListener('refit:session-ended',ended);d.remove();},{once:true});d.showModal();
  let summary=null,prepared=null,busy=false;const valid=()=>d.isConnected&&guard(),msg=d.querySelector('[data-pdf-status]'),actions=d.querySelector('[data-pdf-actions]'),retry=d.querySelector('[data-pdf-retry]');
  const deliver=(f,host)=>{if(!f||!valid())return;Promise.resolve(share(f,data)).then(()=>{if(valid())host.textContent='공유창에 파일과 사이트 링크를 전달했어요. 선택한 앱에서 둘 다 첨부됐는지 확인해주세요.';}).catch(e=>{if(valid())host.textContent=e.name==='AbortError'?'공유를 취소했어요.':'공유하지 못했어요. 파일 저장 후 첨부해주세요.';});};
  async function prepare(){try{const output=await summaryFile(data);if(!valid())return;summary=output.file;const image=d.querySelector('[data-summary-preview]');image.src=output.preview;image.hidden=false;d.querySelector('[data-summary-actions]').hidden=false;d.querySelector('[data-summary-share]').disabled=!canShare(summary,data);d.querySelector('[data-summary-status]').textContent='한 장 이미지 준비 완료 · 공유 시 운동 안내 링크도 함께 전달해요.';}catch(e){if(valid()){d.querySelector('[data-summary-status]').textContent='요약 이미지를 만들지 못했어요. '+e.message;const b=document.createElement('button');b.type='button';b.textContent='요약 이미지 다시 준비';b.onclick=()=>{b.remove();prepare();};d.querySelector('[data-summary-status]').after(b);}}}
  async function full(){if(busy)return;busy=true;actions.hidden=true;msg.textContent='전체 PDF를 준비하고 있어요…';try{const output=build?await build():await reportFile(data,'pdf');if(!valid())return;prepared=output.file||output;const host=d.querySelector('[data-full-previews]');host.replaceChildren();(output.previews||[output.preview]).filter(Boolean).forEach((src,i)=>{const image=document.createElement('img');image.src=src;image.alt='전체 기록 '+(i+1)+'쪽 미리보기';image.style.cssText='width:100%;height:auto;margin:10px 0';host.append(image);});d.querySelector('[data-file-name]').textContent=prepared.name;actions.hidden=false;d.querySelector('[data-pdf-share]').disabled=!canShare(prepared,data);msg.textContent='PDF 준비 완료 · '+(output.pages||1)+'쪽';}catch(e){if(valid())msg.textContent='전체 PDF를 만들지 못했어요. '+e.message;}finally{busy=false;}}
  d.querySelector('[data-full-record]').addEventListener('toggle',e=>{if(e.currentTarget.open&&!prepared)full();});retry.onclick=full;
  d.querySelector('[data-summary-download]').onclick=()=>summary&&valid()&&download(summary);d.querySelector('[data-summary-share]').onclick=()=>deliver(summary,d.querySelector('[data-summary-status]'));
  d.querySelector('[data-pdf-download]').onclick=()=>prepared&&valid()&&download(prepared);d.querySelector('[data-pdf-share]').onclick=()=>deliver(prepared,msg);
  d.querySelector('[data-copy-site]').onclick=async()=>{const host=d.querySelector('[data-link-status]');try{await navigator.clipboard.writeText(guideUrl(data));if(valid())host.textContent='사이트 링크를 복사했어요. 이미지와 함께 카톡에 붙여넣으세요.';}catch{if(valid())host.textContent=guideUrl(data);}};
  const guide=guideSelection(data),link=d.querySelector('[data-guide-preview]');link.href=guideUrl(data);if(!guide.ids.length){link.textContent='연결된 운동 안내 없음 · 홈 미리보기';d.querySelector('[data-guide-only]').textContent='홈 링크만 공유';d.querySelector('[data-copy-site]').textContent='페이스핏 홈 링크 복사';}d.querySelector('[data-guide-only]').onclick=()=>shareGuide(data).then(()=>{if(valid())d.querySelector('[data-link-status]').textContent='공유창에 운동 안내 링크를 전달했어요.';}).catch(e=>{if(valid())d.querySelector('[data-link-status]').textContent=e.name==='AbortError'?'공유를 취소했어요.':e.message;});
  const note=document.createElement('p');note.className='wr-note';note.textContent=guide.ids.length+'개 기본 자세 링크 · 내 티칭은 일지와 공유 이미지·PDF에 표시돼요. 이름·세트·피드백은 링크에 포함하지 않아요.'+(guide.missing.length?' 직접 입력하거나 정확히 일치하지 않는 '+guide.missing.length+'개 운동은 기본 링크가 없어요.':'')+(guide.overflow?' 최대 50종목까지 연결해요.':'')+(!guide.ids.length?' 연결할 안내가 없어 홈 링크로 공유해요.':'');link.before(note);
  if(onSign){const button=document.createElement('button');button.type='button';button.textContent='PT 세션지 · 회원 서명';button.onclick=()=>{if(valid()){d.close();onSign();}};d.querySelector('[data-full-record]').after(button);}
  prepare();return d;
 }

 root.PacefitDirectReport={visible,pdfBytes,pages,paint,file,download,canShare,share,reportProjection,reportPages,reportFile,openShare,summaryModel,summaryCanvas,summaryFile,directSummaryFile,guideSelection,guideUrl,guideItems,shareGuide,siteUrl,W,H};
})(typeof window==='undefined'?globalThis:window);

