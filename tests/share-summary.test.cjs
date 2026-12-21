const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function setup(){const texts=[],canvases=[];const window={},document={fonts:{ready:Promise.resolve()},createElement:()=>{const c={width:0,height:0,toBlob:fn=>fn(new Blob(['png'],{type:'image/png'})),toDataURL:()=> 'data:image/jpeg;base64,eA==',getContext:()=>({fillRect(){},fillText(text,x,y){texts.push({text,x,y});},measureText:t=>({width:t.length*26}),beginPath(){},moveTo(){},lineTo(){},stroke(){}})};canvases.push(c);return c;}};vm.runInNewContext(fs.readFileSync('direct-client-report.js','utf8'),{window,document,TextEncoder,Uint8Array,Blob,File});return{R:window.PacefitDirectReport,texts,canvases};}
test('summary groups adjacent identical sets, preserves weight changes and contains no private fields',()=>{
 const {R}=setup(),input={name:'샘플',date:'2026-12-21',private_notes:'SECRET',contact:'SECRET',items:[{name:'로우',note:'SECRET_ITEM',sets:[{weight:15,reps:15},{weight:15,reps:15},{weight:15,reps:12}]}]},before=JSON.stringify(input),m=R.summaryModel(input);
 assert.equal(m.items[0].groups.length,2);assert.equal(m.items[0].groups[0].count,2);assert.equal(m.items[0].groups[1].reps,12);assert.equal(m.setCount,3);assert.ok(!JSON.stringify(m).includes('SECRET'));assert.equal(JSON.stringify(input),before);assert.equal(m.siteUrl,'https://myfacefit.co.kr/');
});
test('dense records produce one PNG at fixed readable size, with explicit full-record overflow count',async()=>{
 const {R,texts,canvases}=setup(),input={name:'샘플',date:'2026-12-21',summary:'긴 피드백 '.repeat(100),next:'다음 수업 '.repeat(100),items:Array.from({length:30},(_,i)=>({name:'긴 운동 이름 '+i,sets:Array.from({length:30},(_,j)=>({weight:j*2.5,reps:12}))}))};
 const m=R.summaryModel(input);assert.equal(m.items.length,6);assert.equal(m.omitted,24);assert.equal(m.setCount,900);
 const result=await R.summaryFile(input);assert.equal(result.pages,1);assert.equal(result.file.type,'image/png');assert.match(result.file.name,/_요약.png$/);assert.equal(canvases.length,1);assert.equal(canvases[0].width,1000);assert.equal(canvases[0].height,1414);assert.ok(texts.every(x=>x.y<=1395&&x.y>=0));assert.ok(texts.some(x=>x.text.includes('외 24종목')));assert.ok(!texts.some(x=>/myfacefit|https:/.test(x.text))); 
 const full=R.reportProjection(input);assert.equal(full.items.length,30);assert.equal(full.items[29].sets.length,30);assert.equal(full.summary,input.summary);
});


test('native sharing includes the file and clickable site text in the same payload',async()=>{
 const calls=[],checks=[],window={navigator:{canShare:p=>{checks.push(p);return true;},share:async p=>calls.push(p)}};
 vm.runInNewContext(fs.readFileSync('direct-client-report.js','utf8'),{window,TextEncoder,Uint8Array,Blob,File});
 const file=new File(['sample'],'summary.png',{type:'image/png'}),R=window.PacefitDirectReport;
 assert.equal(R.canShare(file),true);await R.share(file);assert.equal(calls.length,1);assert.equal(calls[0].files[0],file);assert.match(calls[0].text,/https:\/\/myfacefit\.co\.kr\//);assert.equal(checks[0].text,calls[0].text);
 window.navigator.canShare=()=>false;await assert.rejects(R.share(file),/운동 안내 링크 복사/);assert.equal(calls.length,1);
 window.navigator.canShare=()=>true;window.navigator.share=async()=>{const e=new Error('cancel');e.name='AbortError';throw e;};await assert.rejects(R.share(file),{name:'AbortError'});
});


