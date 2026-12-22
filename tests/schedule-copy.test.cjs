const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const window={};for(const f of ['direct-client-store.js','direct-client-schedule.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),{window,Intl,Date});
const S=window.PacefitDirectSchedule;
test('copy starts one week later in Seoul, including year boundary, with schedule fields only',()=>{
 const row={session_at:'2026-12-28T15:30:00Z',session_type:'OT',duration_minutes:25,title:'첫 수업',id:'old',member_id:'member',workout_items:[{name:'secret'}],ink_pages:['ink'],signature:'signed',status:'completed'};
 const v=S.copyDefaults(row);assert.equal(v.lesson_date,'2027-01-05');assert.equal(v.time,'00:30');assert.equal(v.session_type,'OT');assert.equal(v.duration_minutes,25);assert.equal(v.title,row.title);assert.deepEqual(Object.keys(v).sort(),['duration_minutes','lesson_date','session_type','time','title']);assert.equal(row.status,'completed');assert.equal(row.id,'old');
});
test('invalid source date is rejected and PT defaults are explicit',()=>{assert.throws(()=>S.copyDefaults({session_at:'invalid'}));assert.equal(S.copyDefaults({session_at:'2026-12-22T09:00Z',duration_minutes:50}).session_type,'PT');});
test('new direct schedule preserves member ownership and excludes journal payload',async()=>{
 let inserted;const client={from(table){const q={select(){return q},insert(rows){inserted={table,rows};return q},then(resolve){return Promise.resolve({data:inserted.rows,error:null}).then(resolve)}};return q}};
 const store=new window.PacefitDirectStore.Store({user:{id:'owner'},client},()=>true);await store.createSchedules('client',[{...S.copyDefaults({session_at:'2026-12-22T09:00Z',session_type:'OT',duration_minutes:25,title:'OT'}),id:'new-id',is_fixed:false}]);
 assert.equal(inserted.table,'trainer_client_lessons');assert.equal(inserted.rows.length,1);const row=inserted.rows[0];assert.equal(row.id,'new-id');assert.equal(row.client_id,'client');assert.equal(row.trainer_id,'owner');assert.equal(row.schedule_status,'scheduled');assert.equal(row.scheduled_at,'2026-12-29T18:00:00+09:00');assert.equal(row.workout_items,undefined);assert.equal(row.journal_saved_at,undefined);
});
