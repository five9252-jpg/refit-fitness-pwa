(function(root){'use strict';
const F=root.PacefitSchedulePhotoFields;
async function cropBytes(canvas,box,variant='original'){
 const tile=document.createElement('canvas');const scale=Math.min(5,Math.sqrt(4000000/(box.width*box.height)),8000/box.width,8000/box.height),pad=20;tile.width=Math.max(1,Math.ceil(box.width*scale))+pad*2;tile.height=Math.max(1,Math.ceil(box.height*scale))+pad*2;
 try{const c=tile.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,tile.width,tile.height);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(canvas,box.x,box.y,box.width,box.height,pad,pad,box.width*scale,box.height*scale);const p=c.getImageData(0,0,tile.width,tile.height);for(let i=0;i<p.data.length;i+=4){const v=Math.max(p.data[i],p.data[i+1],p.data[i+2]);p.data[i]=p.data[i+1]=p.data[i+2]=v;p.data[i+3]=255;}if(variant==='contrast')F.enhance(p);c.putImageData(p,0,0);const b=await new Promise(ok=>tile.toBlob(ok,'image/png'));if(!b)throw Error('수업 칸을 읽지 못했어요.');return new Uint8Array(await b.arrayBuffer());}finally{tile.width=tile.height=0;}
}
function bounds(canvas,cell){const image=canvas.getContext('2d').getImageData(cell.x,cell.y,cell.width,cell.height),b=F.ink(image);return b?{x:cell.x+b.x,y:cell.y+b.y,width:b.width,height:b.height}:null;}
async function readTypes(tasks,ctx){
 const {w,T,canvas,check,onProgress}=ctx;await ctx.reinitialize('eng');check();
 // Unrestricted letters prevent a whitelist from forcing arbitrary ink into PT/OT.
 await w.setParameters({tessedit_pageseg_mode:T.PSM.SINGLE_WORD,tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
 for(let i=0;i<tasks.length;i++){
  check();const task=tasks[i];task.entry.typeReadings=[];task.entry.typeVerified='';if(!task.typeBox)continue;
  onProgress('PT·OT를 원본과 보정본으로 확인하는 중… '+(i+1)+'/'+tasks.length);check();
  const right=task.typeBox.x+task.typeBox.width,boxes=task.exactTypeBox?[task.typeBox]:[.9,1.25,1.6].map(r=>{const width=Math.min(task.typeBox.width,Math.max(4,Math.round(task.typeBox.height*r)));return {...task.typeBox,x:right-width,width};});
  const results=[];let bestBox=boxes[0],best=-1;
  for(const box of boxes){check();const image=await cropBytes(canvas,box);check();const r=await w.recognize(image,{},{text:true});check();results.push({...r.data,variant:'original'});if(F.type(r.data.text,r.data.confidence)&&r.data.confidence>best){best=r.data.confidence;bestBox=box;}}
  const contrast=await cropBytes(canvas,bestBox,'contrast');check();const r=await w.recognize(contrast,{},{text:true});check();results.push({...r.data,variant:'contrast'});
  task.entry.typeReadings=[...new Set(results.map(r=>F.type(r.text,r.confidence)).filter(Boolean))];task.entry.typeVerified=F.typeConsensus(results);task.entry.typeReadText=results.map(r=>String(r.text||'').trim()).join(' | ').slice(0,120);
  if(task.entry.typeVerified&&!task.exactTypeBox&&bestBox.x-task.nameBox.x>=task.nameBox.height*1.4)task.splitBox={...task.nameBox,width:bestBox.x-task.nameBox.x};
 }
}
async function readNames(tasks,ctx){
 const {w,T,canvas,check,onProgress}=ctx;await ctx.reinitialize('kor');check();
 const mode=async psm=>{check();await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:'',preserve_interword_spaces:'1'});check();};
 for(let i=0;i<tasks.length;i++){
  check();const task=tasks[i],box=task.entry.typeVerified&&task.splitBox?task.splitBox:task.nameBox;
  onProgress('회원 이름을 읽는 중… '+(i+1)+'/'+tasks.length);check();await mode(T.PSM.SINGLE_LINE);
  const original=await cropBytes(canvas,box);check();const first=await w.recognize(original,{},{text:true});check();const results=[first.data];
  const retry=F.needsNameRetry(first.data,task.entry.text);task.entry.nameRetried=retry;
  if(retry){
   onProgress('불확실한 이름만 보정해 다시 읽는 중… '+(i+1)+'/'+tasks.length);check();
   const contrast=await cropBytes(canvas,box,'contrast');check();const second=await w.recognize(contrast,{},{text:true});check();results.push(second.data);
   if(F.nameText(first.data.text)!==F.nameText(second.data.text)||F.needsNameRetry(second.data)){
    await mode(T.PSM.RAW_LINE??13);const third=await w.recognize(original,{},{text:true});check();results.push(third.data);
   }
  }
  task.entry.nameReadings=F.rankNames(results);task.entry.nameNeedsReview=retry&&(task.entry.nameReadings.length!==1||results.every(r=>F.needsNameRetry(r)));
 }
}
async function grid(ctx){const {data,w,T,bytes,geometry,atlasInfo,canvas,check,onProgress}=ctx;
 const entries=root.PacefitSchedulePhotoGrid.unpack(data,atlasInfo);onProgress('날짜·시간의 숫자를 따로 읽는 중…');check();await ctx.reinitialize('eng');check();await w.setParameters({tessedit_pageseg_mode:T.PSM.SPARSE_TEXT,tessedit_char_whitelist:'0123456789:/.-',preserve_interword_spaces:'1'});const numbers=await w.recognize(bytes,{},{text:true,blocks:true});check();const nums=root.PacefitSchedulePhotoGrid.unpack(numbers.data,atlasInfo);const timeRows=new Set(entries.filter(e=>e.col===-1&&F.numeric(e.text,'time')?.kind==='time').map(e=>e.row));for(const e of nums)if(e.col===-1&&F.numeric(e.text,'time')?.kind==='time')timeRows.add(e.row);const first=Math.min(...timeRows);
 data.cellGrid=entries.map((entry,i)=>entry.col===-1||entry.row<first?F.mergeNumber(entry,nums[i]?.text):entry);
 // Dates are tiny in phone screenshots; reread the visible header cells from the source.
 await w.setParameters({tessedit_pageseg_mode:T.PSM.SINGLE_LINE,tessedit_char_whitelist:'0123456789/.-',preserve_interword_spaces:'1'});
 for(const entry of data.cellGrid.filter(e=>e.col>=0&&e.row<first).slice(0,14)){check();const cell=geometry.cells.find(c=>c.row===entry.row&&c.col===entry.col),box=cell&&bounds(canvas,cell);if(!box)continue;const crop=await cropBytes(canvas,box);check();const r=await w.recognize(crop,{},{text:true});check();const n=F.numeric(r.data.text);if(n?.kind==='date'){const a=F.numeric(entry.text);entry.numberConflict=!!(a&&a.kind==='date'&&a.value!==n.value);entry.text=String(r.data.text).trim();entry.numberText=entry.text;}}
 const targets=data.cellGrid.filter(e=>e.col>=0&&timeRows.has(e.row));if(targets.length>30)throw Error('수업이 많아요. 사진을 나눠서 30개 수업 이하로 선택하세요.');const tasks=[];
 for(const entry of targets){const cell=geometry.cells.find(c=>c.row===entry.row&&c.col===entry.col),box=bounds(canvas,cell);if(!box)continue;const typeBox=F.suffix(box),splitBox=typeBox&&typeBox.x-box.x>=box.height*1.4?{...box,width:typeBox.x-box.x}:null;tasks.push({entry,nameBox:box,typeBox,splitBox});}
 if(tasks.length){await readTypes(tasks,ctx);await readNames(tasks,ctx);}data.text=data.cellGrid.map(e=>e.text).join('\n');return data;
}
function boxOf(words){if(!words.length)return null;const x=Math.min(...words.map(w=>w.bbox.x0)),y=Math.min(...words.map(w=>w.bbox.y0));return {x,y,width:Math.max(...words.map(w=>w.bbox.x1))-x,height:Math.max(...words.map(w=>w.bbox.y1))-y};}
async function list(ctx){const {data,w,T,canvas,check,onProgress}=ctx,lines=[];
 for(const b of data.blocks||[])for(const p of b.paragraphs||[])for(const line of p.lines||[]){const ws=(line.words||[]).filter(w=>w.bbox&&w.text?.trim()),text=String(line.text||ws.map(w=>w.text).join(' ')).trim();if(!root.PacefitSchedulePhotoCore.getTime(text).token||!/[가-힣A-Za-z]/.test(text))continue;const box=boxOf(ws);if(!box||box.width<=0||box.height<=0)continue;const names=ws.filter(w=>{const s=w.text.trim();return !F.numeric(s)&&!/^(?:년|월|일|분|회|세트|시간|요일)$/.test(s)&&!/^\d+[년월일분]?$/.test(s)&&!/^([AP]M|오전|오후|PT|OT)$/i.test(s)&&/[가-힣A-Za-z]/.test(s);});const nameBox=boxOf(names)||box;const knownType=ws.find(w=>/^(PT|OT)$/i.test(w.text.trim()));const right=nameBox.x+nameBox.width;const nearbyType=knownType||ws.find(w=>!names.includes(w)&&w.bbox.x0>=right-2&&w.bbox.x0-right<=nameBox.height*2&&w.bbox.x1-w.bbox.x0<=nameBox.height*2&&/^[A-Za-z0-9]{1,3}$/.test(w.text.trim())&&!F.numeric(w.text));const typeBox=nearbyType?boxOf([nearbyType]):F.suffix(nameBox);const splitBox=!nearbyType&&typeBox&&typeBox.x-nameBox.x>=nameBox.height*1.4?{...nameBox,width:typeBox.x-nameBox.x}:null;lines.push({entry:{text},box,nameBox,typeBox,splitBox,exactTypeBox:!!nearbyType});}
 if(lines.length>30)throw Error('사진은 한 번에 30개 수업까지 나눠 인식하세요.');if(!lines.length)return data;
 await ctx.reinitialize('eng');check();await w.setParameters({tessedit_pageseg_mode:T.PSM.SINGLE_LINE,tessedit_char_whitelist:'0123456789:/.-',preserve_interword_spaces:'1'});for(let i=0;i<lines.length;i++){check();onProgress('날짜·시간의 숫자를 따로 읽는 중… '+(i+1)+'/'+lines.length);const image=await cropBytes(canvas,lines[i].box);check();const r=await w.recognize(image,{},{text:true});check();lines[i].entry.numberText=String(r.data.text||'').trim().slice(0,200);}
 await readTypes(lines,ctx);await readNames(lines,ctx);data.fieldLines=lines.map(l=>l.entry);return data;
}
root.PacefitSchedulePhotoReader={grid,list};
})(window);
