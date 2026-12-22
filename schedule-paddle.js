(function(root){'use strict';
const core=root.PacefitSchedulePaddleCore;
async function recognize(file,{signal,layout='auto',onProgress=()=>{}}={}){
 let worker,url,canvas,atlas,timer,abortListener,sequence=0,pending,finished=false;
 const check=()=>{if(finished||signal?.aborted)throw Error('사진 인식을 취소했어요.');};
 const run=payload=>new Promise((resolve,reject)=>{check();const id=++sequence;pending={id,resolve,reject};worker.postMessage({id,...payload});});
 const stopped=new Promise((_,reject)=>{abortListener=()=>reject(Error('사진 인식을 취소했어요.'));signal?.addEventListener('abort',abortListener,{once:true});timer=setTimeout(()=>reject(Error('인식 시간이 길어졌어요. 사진을 작게 나누거나 기존 방식으로 다시 시도하세요.')),120000);});
 const work=(async()=>{
  check();if(!file||!file.type.startsWith('image/')||file.size>12*1024*1024)throw Error('12MB 이하 사진·캡처 한 장을 선택하세요.');
  onProgress('사진을 준비하는 중…');url=URL.createObjectURL(file);const image=new Image();await new Promise((ok,no)=>{image.onload=ok;image.onerror=()=>no(Error('사진을 열지 못했어요. JPEG·PNG로 다시 선택하세요.'));image.src=url;});check();
  if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>32000000)throw Error('사진이 너무 커요. 일정 부분만 잘라서 선택하세요.');
  canvas=document.createElement('canvas');const scale=Math.min(1,2200/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.round(image.naturalWidth*scale);canvas.height=Math.round(image.naturalHeight*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const geometry=layout!=='list'&&root.PacefitSchedulePhotoGrid?.detect(ctx.getImageData(0,0,canvas.width,canvas.height));
  worker=new Worker(new URL('./schedule-paddle-worker.js?v=20261222-1',document.baseURI),{type:'module'});
  worker.onmessage=({data})=>{if(data.id!==pending?.id)return;const p=pending;pending=null;data.error?p.reject(Error(data.error)):p.resolve(data);};worker.onerror=()=>{pending?.reject(Error('이 기기에서 PaddleOCR를 실행하지 못했어요. 기존 방식으로 다시 시도하세요.'));pending=null;};
  onProgress('PaddleOCR를 준비하는 중… 처음에는 모델·실행 도구 다운로드가 필요해요.');await run({op:'init'});check();
  const read=async c=>{const blob=await new Promise(ok=>c.toBlob(ok,'image/png'));check();if(!blob)throw Error('사진을 읽지 못했어요.');const r=await run({op:'read',blob});check();const data=core.convert(r.items);for(const line of data.fieldLines)line.nameReadings=[root.PacefitSchedulePhotoFields.nameText(line.text)].filter(Boolean);if(data.fieldLines.filter(l=>root.PacefitSchedulePhotoCore.getTime(l.text).value&&/[가-힣A-Za-z]/.test(l.text)).length>30)throw Error('사진은 한 번에 30개 수업 이하로 나눠 선택하세요.');return data;};
  if(geometry){
   atlas=root.PacefitSchedulePhotoGrid.atlas(canvas,geometry);const entries=[];
   // Small atlas batches keep Korean glyphs large after detector resizing.
   for(let start=0;start<atlas.cells.length;start+=4){check();onProgress('표의 칸을 확대해 읽는 중… '+Math.min(start+4,atlas.cells.length)+'/'+atlas.cells.length);const cells=atlas.cells.slice(start,start+4),tile=document.createElement('canvas');tile.width=atlas.canvas.width;tile.height=atlas.tileHeight*cells.length;try{tile.getContext('2d').drawImage(atlas.canvas,0,start*atlas.tileHeight,tile.width,tile.height,0,0,tile.width,tile.height);const data=await read(tile);entries.push(...root.PacefitSchedulePhotoGrid.unpack(data,{cells,tileHeight:atlas.tileHeight}));}finally{tile.width=tile.height=0;}}
   const timeRows=new Set(entries.filter(e=>e.col===-1&&root.PacefitSchedulePhotoCore.getTime(e.text).value).map(e=>e.row));
   if(entries.filter(e=>e.col>=0&&timeRows.has(e.row)&&/[가-힣A-Za-z]/.test(e.text)).length>30)throw Error('사진은 한 번에 30개 수업 이하로 나눠 선택하세요.');
   for(const e of entries)if(e.col>=0&&timeRows.has(e.row)){e.nameReadings=[root.PacefitSchedulePhotoFields.nameText(e.text)].filter(Boolean);e.ocrEngine='paddle';}return {text:entries.map(e=>e.text).join('\n'),cellGrid:entries,ocrEngine:'paddle'};
  }
  onProgress('PaddleOCR로 한글·PT/OT·시간을 읽는 중…');
  const ink=root.PacefitSchedulePhotoFields?.ink(ctx.getImageData(0,0,canvas.width,canvas.height));
  if(ink&&ink.width*ink.height<canvas.width*canvas.height*.7){const tile=document.createElement('canvas'),pad=20,scale=Math.min(2,1800/Math.max(ink.width,ink.height));tile.width=Math.ceil(ink.width*scale)+pad*2;tile.height=Math.ceil(ink.height*scale)+pad*2;try{const t=tile.getContext('2d');t.fillStyle='#fff';t.fillRect(0,0,tile.width,tile.height);t.drawImage(canvas,ink.x,ink.y,ink.width,ink.height,pad,pad,ink.width*scale,ink.height*scale);return await read(tile);}finally{tile.width=tile.height=0;}}
  return await read(canvas);
 })();
 try{return await Promise.race([work,stopped]);}finally{finished=true;clearTimeout(timer);signal?.removeEventListener('abort',abortListener);worker?.terminate();if(url)URL.revokeObjectURL(url);if(canvas)canvas.width=canvas.height=0;if(atlas)atlas.canvas.width=atlas.canvas.height=0;}
}
root.PacefitSchedulePaddle={recognize};
})(window);
