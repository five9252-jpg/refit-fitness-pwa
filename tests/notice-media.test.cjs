const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('../notice-media.js');
test('legacy JPEG is inline and file names cannot inject markup',()=>{
 const h=M.markup({attachment_path:'owner/post/photo.jpeg',attachment_name:'<img onerror="bad">'});
 assert.match(h,/<img data-notice-preview/);assert.match(h,/loading="lazy"/);assert.doesNotMatch(h,/<img onerror/);assert.match(h,/&lt;img/);
});
test('video uses controls and playsinline without autoplay',()=>{
 for(const mime of ['video/mp4','video/webm','video/quicktime']){
  const h=M.markup({attachment_path:'owner/post/file',attachment_mime:mime});
  assert.match(h,/<video.*controls playsinline preload="none"/);assert.doesNotMatch(h,/autoplay/);assert.match(h,/파일 다운로드/);
 }
});
test('documents and unsupported active content never become media',()=>{
 for(const mime of ['application/pdf','image/svg+xml','text/html']){
  const h=M.markup({attachment_path:'owner/post/file.jpg',attachment_mime:mime});
  assert.doesNotMatch(h,/<img|<video|<iframe/);assert.match(h,/파일 다운로드/);
 }
 assert.equal(M.markup({}),'');
});
function fixture(){
 const media={},status={},retry={},download={dataset:{noticeFile:'private/file.mp4',noticeName:'clip.mp4'}};
 const box={isConnected:true,dataset:{noticeAttachment:'private/file.mp4'},querySelector:s=>({'[data-notice-preview]':media,'[data-notice-status]':status,'[data-notice-retry]':retry,'[data-notice-file]':download})[s]};
 return {box,media,status,retry,host:{querySelectorAll:()=>[box]}};
}
test('preview gets a short-lived authorised URL, not a public or download URL',async()=>{
 const f=fixture();let args;
 M.bind(f.host,{createSignedUrl:async(...a)=>{args=a;return {data:{signedUrl:'https://example.test/signed'}};}},()=>true);
 await new Promise(setImmediate);
 assert.deepEqual(args,['private/file.mp4',600]);assert.equal(f.media.src,'https://example.test/signed');assert.equal(f.media.hidden,false);
 f.media.onerror();assert.equal(f.retry.hidden,false);assert.match(f.status.textContent,/코덱/);
});
test('late response after account or view change cannot attach a private URL',async()=>{
 const f=fixture();let resolve,current=true;
 M.bind(f.host,{createSignedUrl:()=>new Promise(r=>resolve=r)},()=>current);
 current=false;resolve({data:{signedUrl:'https://example.test/private'}});await new Promise(setImmediate);
 assert.equal(f.media.src,undefined);
});
test('denied access leaves a retry message and no media URL',async()=>{
 const f=fixture();M.bind(f.host,{createSignedUrl:async()=>({error:{message:'denied'}})},()=>true);
 await new Promise(setImmediate);assert.equal(f.media.src,undefined);assert.equal(f.retry.hidden,false);
});

