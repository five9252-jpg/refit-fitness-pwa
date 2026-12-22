const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),F=require('../schedule-photo-fields.js'),P=require('../schedule-photo-core.js');
const source=fs.readFileSync(require.resolve('../schedule-photo-reader.js'),'utf8');let count=0;
async function test(name,fn){await fn();count++;console.log('OK '+name)}
function setup(entries=[]){const window={PacefitSchedulePhotoFields:F,PacefitSchedulePhotoCore:P,PacefitSchedulePhotoGrid:{unpack:()=>entries}};vm.runInNewContext(source,{window});let jobs=0,languages=[];const ctx={data:{},w:{setParameters:async()=>{},recognize:async()=>{jobs++;return {data:{}}}},T:{PSM:{SPARSE_TEXT:11,SINGLE_LINE:7,SINGLE_WORD:8}},bytes:new Uint8Array(),atlasInfo:{},geometry:{cells:[]},canvas:{},check(){},onProgress(){},reinitialize:async lang=>languages.push(lang)};return {reader:window.PacefitSchedulePhotoReader,ctx,get jobs(){return jobs},languages}}
(async()=>{
 await test('cancelling on numeric progress queues no worker job',async()=>{const s=setup();let cancelled=false;s.ctx.onProgress=()=>{cancelled=true};s.ctx.check=()=>{if(cancelled)throw Error('cancelled')};await assert.rejects(s.reader.grid(s.ctx),/cancelled/);assert.equal(s.jobs,0);assert.equal(s.languages.length,0)});
 await test('numeric stage uses guarded language switch',async()=>{const s=setup([{row:0,col:0,text:'12/21'}]);await s.reader.grid(s.ctx);assert.deepEqual(s.languages,['eng']);assert.equal(s.jobs,1)});
 await test('no list lesson means no new language load',async()=>{const s=setup();await s.reader.list(s.ctx);assert.equal(s.jobs,0);assert.equal(s.languages.length,0)});
 await test('oversized list stops before any OCR job',async()=>{const s=setup();s.ctx.data={blocks:[{paragraphs:[{lines:Array.from({length:31},()=>({text:'18:00 가상가람 OT',words:[{text:'18:00',bbox:{x0:0,y0:0,x1:50,y1:20}},{text:'가상가람',bbox:{x0:60,y0:0,x1:140,y1:20}},{text:'OT',bbox:{x0:150,y0:0,x1:175,y1:20}}]}))}]}]};await assert.rejects(s.reader.list(s.ctx),/30개/);assert.equal(s.jobs,0)});
 await test('oversized grid stops before per-cell work',async()=>{const s=setup([{row:1,col:-1,text:'18:00'},...Array.from({length:31},()=>({row:1,col:0,text:'가상가람'}))]);await assert.rejects(s.reader.grid(s.ctx),/30개/);assert.equal(s.jobs,1)});
 console.log(count+' reader tests passed');
})().catch(e=>{console.error(e);process.exitCode=1});
