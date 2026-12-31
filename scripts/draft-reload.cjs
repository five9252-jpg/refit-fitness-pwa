// Actual browser reloads, real application forms, synthetic sign-in and database.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright-core');
(async()=>{const browser=await chromium.launch({channel:'chrome'});try{
 const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});page.setDefaultTimeout(6000);
 const base='https://fixture.test';
 await page.route('**/*',r=>{const url=new URL(r.request().url()),p=path.resolve('.','.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(url.origin!==base||!p.startsWith(process.cwd()+path.sep)||!fs.existsSync(p))return r.abort();if(['/backend-config.js','/account.js'].includes(url.pathname))return r.fulfill({contentType:'application/javascript',body:'window.REFIT_CONFIG={}'});return r.fulfill({path:p});});
 async function login(id='sample-owner'){
  await page.evaluate(id=>{
    const db={from(table){let single=false;const rows=table==='trainer_class_sessions'?[{id:'fixture-session',trainer_id:id,member_id:'member1',session_at:new Date().toISOString(),session_type:'PT',title:'샘플 수업',status:'scheduled',duration_minutes:50}]:table==='trainer_clients'?[{id:'client1',name:'샘플',kind:'OT',trainer_id:id}]:[];
      const q=new Proxy({}, {get(_,key){if(key==='then')return fn=>fn({data:single?(rows[0]||null):rows,error:null});return ()=>{if(key==='single'||key==='maybeSingle')single=true;return q;};}});return q;},rpc:async()=>({data:[],error:null})};
    window.RefitAccountSession={user:{id},client:db};
    window.dispatchEvent(new Event('refit:session-ready'));
   },id);
 }
 async function load(id){await page.goto(base);await login(id);}
 async function resume(label){await page.reload();await login('another-account');assert.equal(await page.locator('#pfDraftOffer button').count(),0);await login();await page.locator('#pfDraftOffer button').filter({hasText:label+' 이어쓰기'}).first().click();}
 async function verify(sel,val){await page.waitForFunction(([sel,val])=>document.activeElement?.matches(sel)&&document.activeElement.value===val,[sel,val]);}
 async function set(sel,val){await page.evaluate(([s,v])=>{const e=document.querySelector(s);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},[sel,val]);}
 await load();
 await page.evaluate(()=>{document.querySelector('#enterPersonal')?.click();document.querySelector('#addLog').click();});
 await set('#manualNote','샘플 개인 메모');await resume('개인 운동 기록');await verify('#manualNote','샘플 개인 메모');console.log('manual workout reload + account isolation OK');
 await set('#manualWeight','40');await set('#manualReps','3 × 10');await page.evaluate(()=>document.querySelector('#saveManual').onclick());
 assert.equal(await page.evaluate(()=>localStorage.getItem('pacefit:editor-draft:v1:sample-owner:manual')),null);
 console.log('successful manual save removes the draft');
 await page.evaluate(()=>{document.querySelector('#cancelDialog').click();window.PacefitDrafts.personal('diet');document.querySelector('[data-diet-open]').click();});
 await set('#dietNote','샘플 식사 메모');await resume('식단');await verify('#dietNote','샘플 식사 메모');console.log('diet reload OK');
 await page.evaluate(()=>{document.querySelector('#dietClose').click();return PacefitDirectClients.editLesson({session:RefitAccountSession,guard:()=>true},{id:'client1',name:'샘플',kind:'OT'},null);});
 await page.evaluate(async()=>{for(let i=1;i<4;i++){document.querySelector('[data-add-exercise]').click();await new Promise(requestAnimationFrame);}const f=document.querySelector('.dc-form'),cards=f.querySelectorAll('[data-exercise-entry]');for(const c of cards)c.querySelector('[name=exercise_name]').value='테스트';const card=cards[3],weight=card.querySelector('[name=set_weight]');weight.focus();weight.value='42.5';weight.dispatchEvent(new Event('input',{bubbles:true}));});
 await resume('직접 등록 회원 수업일지');await verify('[name=set_weight]','42.5');assert.equal(await page.locator('.dc-form [data-exercise-entry]').count(),4);console.log('fourth direct lesson card reload OK');
 await page.evaluate(()=>document.querySelector('.dc-dialog').close());
 await page.evaluate(async()=>{await PacefitTrainerNavigation.schedule();const btn=Array.from(document.querySelectorAll('[data-open-lesson]')).find(b=>!b.matches('.class-grid-event,.class-day-event,.trainer-today-lesson'));if(!btn)throw Error('missing linked lesson');btn.click();});
 await page.waitForSelector('form[data-journal-session]');await set('form[data-journal-session] [name=set_reps]','17');await resume('수업일지');await verify('[name=set_reps]','17');console.log('linked lesson reload OK');
 await load();
 await page.evaluate(()=>{window.PacefitDrafts.personal('workout');document.getElementById('homeStart').click();document.querySelector('.pf-focus-start').click();});
 await set('#exerciseList [data-set-reps]','19');await resume('진행 중인 개인운동');await page.waitForFunction(()=>document.querySelector('[data-set-reps]').value==='19' && (document.activeElement.matches('[data-focus-pick=reps],[data-set-reps]')));console.log('routine reload OK');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
