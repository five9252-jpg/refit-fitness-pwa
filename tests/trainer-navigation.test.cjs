const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../trainer.js'),'utf8');
function harness(profileRead, queryReply) {
  class Element {
    constructor(){this.hidden=true;this.style={};this.children=new Map();this.events={};this.classList={toggle(){},remove(){}};this._html='';}
    set innerHTML(value){this._html=value;this.children.clear();}
    get innerHTML(){return this._html;}
    querySelector(key){if(!this.children.has(key))this.children.set(key,new Element());return this.children.get(key);}
    querySelectorAll(key){if(key==='[data-trainer-entry]')return ['members','schedule','notices'].map(name=>{const el=this.querySelector(`[data-trainer-entry="${name}"]`);el.dataset={trainerEntry:name};return el;});return [];}
    appendChild(){} insertBefore(){} before(){} after(){} focus(){} scrollIntoView(){} setAttribute(){}
    insertAdjacentHTML(position,html){this._html+=html;}
    addEventListener(type,fn){this.events[type]=fn;}
  }
  const top=new Element(), app=new Element(), body=new Element(), head=new Element();
  const ids=new Map(), docEvents={}, events={};
  const document={body,head,createElement(){const el=new Element();Object.defineProperty(el,'id',{set(value){ids.set(value,el);}});return el;},querySelector(key){return key==='.app'?app:key==='.top-right'?top:null;},getElementById(key){return ids.get(key)||null;},addEventListener(type,fn){docEvents[type]=fn;}};
  const queries=[],selections=[];
  const client={from(table){queries.push(table);let columns;const data=table==='trainer_profiles'?{invite_code:'SAMPLEONLY',display_name:'샘플'}:[];const response=mode=>queryReply?.(table,columns,mode)??{data};const q={select(value){columns=value;selections.push({table,columns});return q;},eq(){return q;},gte(){return q;},in(){return q;},order(){return q;},limit(){return q;},single(){return Promise.resolve(response('single'));},maybeSingle(){return table==='trainer_profiles'&&profileRead?profileRead:Promise.resolve(response('maybeSingle'));},then(resolve,reject){return Promise.resolve(response('many')).then(resolve,reject);}};return q;}};
  let openMember,directoryRecords;
  const window={PacefitNoticeMedia:require('../notice-media.js'),PacefitMemberInsights:require('../member-insights.js'),RefitAccountBridge:{getState:()=>({})},RefitAccountSession:{user:{id:'trainer'},client},PacefitTrainerWorkspace:{members:(links,records)=>{directoryRecords=records;return [];},loadGroups:()=>({}),saveGroup:()=>true,mount(host,rows,state,open){openMember=open;}},addEventListener(type,fn){events[type]=fn;}};
  vm.runInNewContext(source,{window,document,localStorage:{getItem:()=>null},console,Date,setTimeout,clearTimeout,alert(){}});
  const flush=async()=>{for(let i=0;i<40;i++)await Promise.resolve();};
  return {app,ids,docEvents,events,queries,selections,window,flush,get directoryRecords(){return directoryRecords;},openMember:(...args)=>openMember(...args),async enter(landingOnly=false){events['refit:local-ready']();ids.get('roleEntry').querySelector('#enterTrainer').onclick();await flush();if(!landingOnly){ids.get('trainerOverlay').querySelectorAll('[data-trainer-entry]')[0].onclick();await flush();}}};
}
test('trainer starts with three focused choices',async()=>{const h=harness();await h.enter(true);assert.match(h.ids.get('trainerOverlay').innerHTML,/회원 관리/);assert.match(h.ids.get('trainerOverlay').innerHTML,/수업 일정 · 일지/);assert.match(h.ids.get('trainerOverlay').innerHTML,/공지게시판/);assert.deepEqual(h.queries,[]);});
test('trainer workspace ignores Escape and backdrop; screen selection exits explicitly',async()=>{
  const h=harness();await h.enter();const overlay=h.ids.get('trainerOverlay');
  assert.equal(overlay.hidden,false);assert.equal(h.app.inert,true);assert.match(overlay.innerHTML,/회원 관리/);
  h.docEvents.keydown({key:'Escape'});overlay.events.click({target:overlay});
  assert.equal(overlay.hidden,false);assert.equal(h.app.inert,true);
  overlay.querySelector('[data-close]').onclick();
  assert.equal(overlay.hidden,true);assert.equal(h.app.inert,false);assert.equal(h.ids.get('roleEntry').hidden,false);
  assert.deepEqual(h.queries,['trainer_profiles','trainer_member_links','trainer_class_sessions']);
});
test('late trainer read cannot reopen workspace after screen selection',async()=>{
  let finish;const pending=new Promise(resolve=>{finish=resolve;});const h=harness(pending);
  await h.enter();h.ids.get('trainerOverlay').querySelector('[data-close]').onclick();
  finish({data:{invite_code:'SAMPLEONLY',display_name:'샘플'}});await h.flush();
  assert.equal(h.ids.get('trainerOverlay').hidden,true);assert.equal(h.app.inert,false);
  assert.deepEqual(h.queries,['trainer_profiles']);
});
test('logout clears mounted member markup and restores personal page access',async()=>{
  const h=harness();await h.enter();h.window.RefitAccountSession=null;h.events['refit:session-ended']();
  assert.equal(h.ids.get('trainerOverlay').innerHTML,'');assert.equal(h.ids.get('trainerOverlay').hidden,true);assert.equal(h.app.inert,false);
});
test('older schema still opens member directory and disables unsupported public sharing',async()=>{
  const h=harness(null,(table,columns)=>table==='trainer_profiles'&&columns.includes('share_workouts_with_members')?{error:{code:'42703',message:'column missing'}}:undefined);
  await h.enter();const overlay=h.ids.get('trainerOverlay');
  assert.match(overlay.innerHTML,/회원 관리/);assert.equal(overlay.querySelector('#trainerShareOwnChoice').disabled,true);
  assert.equal(overlay.querySelector('#publishOwnWorkouts').disabled,true);
  assert.deepEqual(h.queries,['trainer_profiles','trainer_profiles','trainer_member_links','trainer_class_sessions']);
});
test('permission error on profile is surfaced instead of schema fallback',async()=>{
  const h=harness(null,table=>table==='trainer_profiles'?{error:{code:'42501',message:'permission denied'}}:undefined);
  await h.enter();assert.match(h.ids.get('trainerOverlay').innerHTML,/permission denied/);
  assert.deepEqual(h.queries,['trainer_profiles']);
});
test('missing optional pose tables do not block profile, exercise or diet detail',async()=>{
  const h=harness(null,(table,columns,mode)=>{
    if(table==='trainer_profiles'&&columns.includes('share_workouts_with_members'))return {error:{code:'42703'}};
    if(['member_trainer_shares','pose_check_entries'].includes(table))return {error:{code:'PGRST205'}};
    if(table==='trainer_member_links'&&mode==='single')return {data:{trainer_id:'trainer',status:'active',can_write:false}};
    if(table==='user_app_data')return {data:{payload:{profile:{name:'샘플'},logs:[]}}};
  });
  await h.enter();await h.openMember('member','diet');
  assert.match(h.ids.get('trainerOverlay').innerHTML,/trainerDetail-diet/);
  assert.match(h.ids.get('trainerOverlay').innerHTML,/서버 미지원/);
  assert.equal(h.queries.includes('trainer_shared_workouts'),false);
});
test('directory projects only needed profile and workouts, excluding body report blobs',async()=>{
  const h=harness(null,(table,columns,mode)=>{
    if(table==='trainer_member_links'&&mode==='many')return {data:[{member_id:'a',status:'active',can_write:false}]};
    if(table==='user_app_data')return {data:[{user_id:'a',profile:{name:'샘플'},logs:[{date:'2026-11-14'}],sharedBodyReportsV1:'must-not-be-copied'}]};
  });
  await h.enter();assert.equal(h.directoryRecords.a.payload.profile.name,'샘플');
  assert.equal(JSON.stringify(h.directoryRecords).includes('must-not-be-copied'),false);
  assert.equal(h.selections.find(row=>row.table==='user_app_data').columns,'user_id,profile:payload->profile,logs:payload->logs,updated_at');
});

