// Exercise production editor handlers with synthetic records and an in-memory store.
const fs=require('node:fs'), assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const read=file=>fs.readFileSync(file,'utf8');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const width of [390,768]){
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:true});
  p.setDefaultTimeout(5000);
  await p.route('https://fixture.test/',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
  await p.goto('https://fixture.test/');
  await p.addStyleTag({content:read('direct-clients.css')});
  await p.addScriptTag({content:read('direct-client-store.js')});
  await p.evaluate(()=>{
   window.PacefitDirectStore.Store=class{async saveLesson(c,id,data){window.saved=data;return {...data,id,updated_at:'sample'};}};
   window.PacefitDirectReport={W:300,H:400,visible:()=>({}),pages:async()=>[]};
  });
  const trainer=read('trainer.js');
  await p.addScriptTag({content:trainer.slice(trainer.indexOf('window.PacefitMountLessonFocus='))});
  await p.addScriptTag({content:read('direct-clients.js')});
  await p.evaluate(()=>PacefitDirectClients.editLesson({guard:()=>true,session:{user:{id:'fixture'}}},{id:'sample',name:'샘플',kind:'PT'},{lesson_date:'2026-12-31',title:'샘플',duration_minutes:50,session_type:'PT',workout_items:Array.from({length:4},(_,i)=>({name:'운동 '+(i+1),sets:[{weight:10,reps:12}]})),ink_pages:[]}));
  const card=p.locator('[data-exercise-entry]').nth(3);
  await card.locator('[data-card-toggle]').click();
  const reps=card.locator('[data-reps]').first(),button=card.locator('[data-add-set]');
  await reps.fill('');await button.scrollIntoViewIfNeeded();await reps.focus();
  const box=await button.boundingBox();const n=await card.locator('[data-reps]').count();
  await reps.pressSequentially('12');
  const xy=[box.x+box.width/2,box.y+box.height/2];
  const hit=await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('[data-add-set]'),xy);
  assert.equal(hit,true,'fourth card: set button moved during input');
  await p.touchscreen.tap(...xy);
  assert.equal(await card.locator('[data-reps]').count(),n+1);
  const account=read('account.js');
  const refresh=account.slice(account.indexOf('async function refreshCloudIfNewer'),account.indexOf('async function refreshAdminButton'));
  const guard=account.includes('function editingScreen()')?account.slice(account.indexOf('function editingScreen()'),account.indexOf('async function loadCloudState')):'';
  await p.addScriptTag({content:`{ let currentUser={id:'test'},refreshBusy=false,syncBusy=false,lastRefreshAt=0,cloudVersion='old',localDirty=false,cloudExerciseConsent=true,pill={};const client={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{updated_at:'new'}})})})})};const loadCloudState=async()=>{window.unexpectedRefresh=true};${guard}${refresh};window.resumeTest=refreshCloudIfNewer; }`});
  await p.evaluate(()=>window.resumeTest());
  assert.equal(await p.evaluate(()=>!!window.unexpectedRefresh),false,'resume replaced active form');
  assert.equal(await reps.inputValue(),'12');
  await p.locator('[data-save]').click();
  await p.waitForFunction(()=>window.saved?.workout_items?.length===4);
  assert.equal(await p.locator('dialog[open]').count(),1);
  assert.equal(await reps.inputValue(),'12');
  console.log(width+'px: 복귀 시 입력 유지, 4번째 운동 터치, 저장 후 편집 화면 유지 통과');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
