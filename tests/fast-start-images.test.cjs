const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync('exercise-image-loader.js','utf8');
function harness({shown=false,gated=false,intersection=true}={}){
 const jobs=[],events={},observers=[],ios=[],nodes={},img={nodeType:1,isConnected:true,shown,top:30,dataset:{paceImage:'original.jpg'},getClientRects(){return this.shown?[{}]:[]},getBoundingClientRect(){return{top:this.top,bottom:this.top+90}},removeAttribute(k){if(k==='data-pace-image')delete this.dataset.paceImage},matches(){return true},querySelectorAll(){return[]}};
 if(gated)nodes.roleEntry={getClientRects:()=>[{}]};
 const document={body:{},getElementById:k=>nodes[k]||null,querySelectorAll:()=>[img]};
 const ctx={document,window:{addEventListener:(k,f)=>events[k]=f},getComputedStyle:()=>({visibility:'visible'}),innerHeight:844,requestAnimationFrame:f=>{jobs.push(f);return jobs.length},MutationObserver:class{constructor(f){this.f=f;observers.push(this)}observe(){}},Set};
 if(intersection)ctx.IntersectionObserver=class{constructor(f){this.f=f;ios.push(this)}observe(){}unobserve(){}};
 vm.runInNewContext(code,ctx);const flush=()=>{let n=0;while(jobs.length){assert.ok(n++<5);jobs.shift()()}};return{img,jobs,events,observers,ios,nodes,flush};
}
test('hidden and role-covered originals transfer nothing until actual view entry',()=>{const h=harness({gated:true});h.flush();assert.equal(h.img.src,undefined);h.img.shown=true;h.events['pacefit:view-changed']();h.flush();assert.equal(h.img.src,undefined);delete h.nodes.roleEntry;h.events['refit:local-ready']();h.flush();assert.equal(h.img.src,'original.jpg');assert.equal(h.img.dataset.paceImage,undefined)});
test('offscreen fallback keeps original bytes until scrolling and coalesces repeated changes',()=>{const h=harness({shown:true});h.img.top=2000;h.flush();assert.equal(h.img.src,undefined);for(let i=0;i<100;i++)h.events.scroll();assert.equal(h.jobs.length,1);h.img.top=100;h.flush();assert.equal(h.img.src,'original.jpg');assert.equal(h.img.decoding,'async')});
test('no IntersectionObserver still loads on viewport entry; removed nodes never fetch',()=>{const h=harness({intersection:false});h.img.isConnected=false;h.flush();assert.equal(h.img.src,undefined);const other=harness({shown:true,intersection:false});other.flush();assert.equal(other.img.src,'original.jpg')});
