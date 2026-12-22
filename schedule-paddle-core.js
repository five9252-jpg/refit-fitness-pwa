(function(root){'use strict';
function clean(text){return String(text||'').normalize('NFKC').replace(/([가-힣])(PT|OT)(?=\s|\d|$)/ig,'$1 $2 ').replace(/\b(PT|OT)(?=\d)/ig,'$1 ').replace(/\s+/g,' ').trim();}
function convert(items){
 const words=(items||[]).filter(i=>i.text&&i.poly?.length===4).map(i=>({text:clean(i.text),confidence:Math.round((i.score||0)*100),bbox:{x0:Math.min(...i.poly.map(p=>p[0])),y0:Math.min(...i.poly.map(p=>p[1])),x1:Math.max(...i.poly.map(p=>p[0])),y1:Math.max(...i.poly.map(p=>p[1]))}}));
 if(words.length>5000)throw Error('사진의 일정 부분만 잘라서 다시 선택하세요.');
 words.sort((a,b)=>a.bbox.y0-b.bbox.y0||a.bbox.x0-b.bbox.x0);
 const lines=[];for(const word of words){const y=(word.bbox.y0+word.bbox.y1)/2,h=word.bbox.y1-word.bbox.y0;const line=lines.find(l=>Math.abs(l.y-y)<Math.max(4,Math.min(l.h,h)*.45));if(line){line.words.push(word);}else lines.push({y,h,words:[word]});}
 const result=lines.sort((a,b)=>a.y-b.y).map(l=>{l.words.sort((a,b)=>a.bbox.x0-b.bbox.x0);return {text:l.words.map(w=>w.text).join(' '),words:l.words};});
 return {text:result.map(l=>l.text).join('\n'),blocks:[{paragraphs:[{lines:result}]}],fieldLines:result.map(l=>({text:l.text,ocrEngine:'paddle'})),ocrEngine:'paddle'};
}
const api={clean,convert};root.PacefitSchedulePaddleCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
