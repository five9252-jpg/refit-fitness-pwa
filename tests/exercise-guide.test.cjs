const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function setup(){const calls=[],window={navigator:{canShare:()=>true,share:async p=>calls.push(p)}};vm.runInNewContext(fs.readFileSync('data/burnfit-library.js','utf8'),{window});vm.runInNewContext(fs.readFileSync('direct-client-report.js','utf8'),{window,TextEncoder,Uint8Array,Blob,File});return {R:window.PacefitDirectReport,window,calls};}
test('guide URL exposes canonical IDs only; exact normalized names resolve, custom notes never leave',()=>{
 const {R}=setup(),input={name:'PRIVATE_PERSON',contact:'010-secret',summary:'PRIVATE_NOTE',items:[{name:'랫풀다운',weight:100,note:'INJURY'},{name:'랫 풀 다운'},{name:'티바 로우 머신'},{name:'PRIVATE_CUSTOM'},{name:'프레스'}]};
 const before=JSON.stringify(input),selection=R.guideSelection(input),url=R.guideUrl(input);assert.deepEqual(Array.from(selection.ids),['bf-317','bf-321']);assert.equal(selection.missing.length,2);assert.equal(url,'https://myfacefit.co.kr/exercise-guide.html#e=bf-317,bf-321');assert.ok(!/PRIVATE|INJURY|100|secret/.test(url));assert.equal(JSON.stringify(input),before);
});
test('unknown, malformed, duplicate and excessive guide IDs are bounded and cannot select arbitrary data',()=>{
 const {R,window}=setup();const items=R.guideItems('#e=bf-317,bf-317,../secret,bf-999,pf-001,<script>');assert.deepEqual(Array.from(items,x=>x.id),['bf-317','pf-001']);assert.equal(R.guideItems('#e='+'x'.repeat(2000)).length,0);assert.equal(R.guideItems('#other=bf-317').length,0);
 const s=R.guideSelection({items:window.PACEFIT_LIBRARY.map(x=>({name:x.name}))});assert.equal(s.ids.length,50);assert.ok(s.overflow>300);assert.equal(R.guideItems(new URL(R.guideUrl({items:window.PACEFIT_LIBRARY})).hash).length,50);
});
test('file plus guide and link-only share use the same guide URL; link-only has no private file or metadata',async()=>{
 const {R,calls}=setup(),data={memberName:'SECRET',summary:'PRIVATE',items:[{name:'랫풀다운',sets:[{weight:55,reps:12}]}]},f=new File(['png'],'sample.png',{type:'image/png'});
 await R.share(f,data);assert.equal(calls[0].files[0],f);assert.ok(calls[0].text.includes('exercise-guide.html#e=bf-317'));await R.shareGuide(data);assert.equal('files' in calls[1],false);assert.equal(calls[1].text,calls[0].text);assert.ok(!JSON.stringify(calls[1]).includes('SECRET'));assert.ok(!JSON.stringify(calls[1]).includes('PRIVATE'));
});
test('public guide has no auth SDK or local storage and pauses media when collapsed',()=>{
 const html=fs.readFileSync('exercise-guide.html','utf8'),js=fs.readFileSync('exercise-guide.js','utf8');assert.ok(!/account\.js|supabase|backend-config|localStorage|sessionStorage/.test(html+js));assert.match(js,/\.pause\(\)/);assert.match(js,/video\.preload='none'/);assert.match(html,/no-referrer/);assert.ok(!/innerHTML/.test(js));
});

