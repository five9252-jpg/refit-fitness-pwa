const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const startup=fs.readFileSync('startup.js','utf8');
function startupHarness(){
 const jobs=[],events={},observers=[],nodes={},doc={hidden:false,documentElement:{dataset:{}},getElementById:id=>nodes[id]||null,addEventListener:(k,f)=>events[k]=f};
 const win={addEventListener:(k,f)=>events[k]=f};
 const make=shown=>({hidden:!shown,isConnected:true,getClientRects(){return this.hidden?[]:[{}];}});
 const context={window:win,document:doc,getComputedStyle:()=>({visibility:'visible'}),MutationObserver:class{constructor(f){this.f=f;observers.push(this);}observe(){}},requestAnimationFrame:f=>jobs.push(f),performance:{now:()=>123},setTimeout,clearTimeout,console};
 vm.runInNewContext(startup,context);const flush=()=>{let n=0;while(jobs.length){if(n++>20)throw Error('Scheduling loop');jobs.shift()();}};
 return {win,doc,nodes,events,observers,make,flush};
}
test('hidden menu runs once on actual entry and never through role or account gates',()=>{
 const h=startupHarness(),el=h.make(false);let runs=0;h.win.PacefitStartup.whenVisible(el,()=>runs++);h.flush();assert.equal(runs,0);
 el.hidden=false;h.nodes.roleEntry=h.make(true);h.observers[0].f();h.flush();assert.equal(runs,0);
 h.nodes.roleEntry.hidden=true;h.nodes.accountGate=h.make(true);h.observers[0].f();h.flush();assert.equal(runs,0);
 h.nodes.accountGate.hidden=true;h.observers[0].f();h.flush();assert.equal(runs,1);h.observers[0].f();h.flush();assert.equal(runs,1);
});
test('repeat menu rendering resumes on return, not for every child mutation',()=>{
 const h=startupHarness(),el=h.make(true);let runs=0;h.win.PacefitStartup.whenVisible(el,()=>runs++,{once:false});h.flush();assert.equal(runs,1);
 h.observers[0].f();h.flush();assert.equal(runs,1);el.hidden=true;h.observers[0].f();h.flush();el.hidden=false;h.observers[0].f();h.flush();assert.equal(runs,2);
});
function mediaHarness(){
 const jobs=[],ios=[],mos=[],all=[],state={covered:true},reduced={matches:false,addEventListener(k,f){this[k]=f;}};
 const names=[...fs.readFileSync('exercise-loop-videos.js','utf8').matchAll(/^    '([^']+)': '/gm)].map(m=>m[1]);
 class Video{
  constructor(){this.dataset={};this.attrs={};this.events={};this.isConnected=true;this.paused=true;all.push(this);}
  set src(v){this.attrs.src=v;}get src(){return this.attrs.src||'';}set poster(v){this.attrs.poster=v;}get poster(){return this.attrs.poster||'';}
  getAttribute(k){return this.attrs[k]||null;}setAttribute(k,v){this.attrs[k]=v;}addEventListener(k,f){this.events[k]=f;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}load(){}closest(){return null;}
 }
 const tile=()=>({child:null,dataset:{},querySelector(s){return s==='video'?this.child:null;},replaceChildren(v){this.child=v;}});
 const rows=names.slice(0,6).map(name=>({dataset:{name},tile:tile(),querySelector(){return this.tile;}}));
 const cards=names.slice(6,42).map(name=>({name,tile:tile(),querySelector(s){return s==='.library-card-copy strong'?{textContent:this.name}:this.tile;}}));
 const document={hidden:false,body:{},head:{append(){}},getElementById:()=>null,createElement:t=>t==='video'?new Video():{},addEventListener(){},querySelectorAll:s=>s==='#exerciseList .exercise'?rows:s==='#libraryGrid .library-card'?cards:[]};
 const window={matchMedia:()=>reduced,PacefitStartup:{canRender:()=>!state.covered}};
 vm.runInNewContext(fs.readFileSync('exercise-loop-videos.js','utf8'),{window,document,console,Set,WeakSet,requestAnimationFrame:f=>jobs.push(f),setTimeout,IntersectionObserver:class{constructor(f){this.f=f;ios.push(this);}observe(){}unobserve(){}},MutationObserver:class{constructor(f){this.f=f;mos.push(this);}observe(){}}});
 const flush=()=>{let n=0;while(jobs.length){if(n++>30)throw Error('Media scheduling loop');jobs.shift()();}};flush();
 return {all,state,reduced,document,ios,mos,flush};
}
test('42 hidden previews have zero src requests; only two truly visible clips are activated',()=>{
 const h=mediaHarness();assert.equal(h.all.length,42);assert.ok(h.all.every(v=>!v.src&&v.autoplay===false&&v.preload==='none'));
 h.ios[0].f(h.all.map(target=>({target,isIntersecting:true})));h.flush();assert.equal(h.all.filter(v=>v.src).length,0);
 h.state.covered=false;h.mos[0].f([{type:'attributes',target:{matches:s=>s.includes('#roleEntry'),contains:()=>false}}]);h.flush();assert.equal(h.all.filter(v=>v.src).length,2);assert.equal(h.all.filter(v=>!v.paused).length,2);
 h.document.hidden=true;h.mos[0].f([{type:'attributes',target:{matches:s=>s.includes('#roleEntry'),contains:()=>false}}]);h.flush();assert.ok(h.all.every(v=>v.paused));
});
test('unrelated journal text never rescans media while a new media host still mounts',()=>{
 const h=mediaHarness();let scans=0;const original=h.document.querySelectorAll;h.document.querySelectorAll=s=>{scans++;return original(s)};
 const record={type:'childList',target:{nodeType:1,closest:()=>null},addedNodes:[],removedNodes:[]};for(let i=0;i<100;i++)h.mos[0].f([record]);h.flush();assert.equal(scans,0);
 h.mos[0].f([{...record,target:{nodeType:1,closest:()=>({})}}]);h.flush();assert.ok(scans>0);
});
test('reduced motion gets posters without video transfer and explicit click still plays',()=>{
 const h=mediaHarness();h.state.covered=false;h.reduced.matches=true;h.ios[0].f(h.all.map(target=>({target,isIntersecting:true})));h.flush();
 assert.equal(h.all.filter(v=>v.src).length,0);assert.ok(h.all.every(v=>v.poster));h.all[0].events.click();assert.ok(h.all[0].src);assert.equal(h.all[0].paused,false);
});
function workerHarness(){
 const handlers={},stores=new Map(),fetches=[],waits=[],origin='https://myfacefit.co.kr/';
 const norm=r=>new URL(typeof r==='string'?r:r.url,origin).href;
 const cache=name=>{if(!stores.has(name))stores.set(name,new Map());const m=stores.get(name);return {match:async r=>m.has(norm(r))?new Response(m.get(norm(r))):undefined,put:async(r,v)=>m.set(norm(r),await v.text()),addAll:async a=>{for(const r of a){fetches.push(r.url);m.set(norm(r),'installed');}}};};
 stores.set('refit-shell-v252-old',new Map());stores.set('refit-shell-v253-previous',new Map([[origin+'a.js','old-js'],[origin+'image.png','old-image'],[origin+'index.html','old-page']]));stores.set('unrelated-cache',new Map());
 const h={handlers,stores,fetches,waits,mode:'fresh'};
 vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{URL,Request,Response,AbortController,setTimeout,clearTimeout,Set,self:{location:{origin:origin.slice(0,-1),href:origin+'sw.js'},addEventListener:(k,f)=>handlers[k]=f,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:{keys:async()=>[...stores.keys()],open:async n=>cache(n),delete:async n=>stores.delete(n)},fetch:async r=>{fetches.push(r.url);if(h.mode==='offline')throw Error('offline');return new Response('fresh');}});
 h.lifecycle=async name=>{let p;handlers[name]({waitUntil:x=>p=x});await p;};
 h.request=async(path,{range=false,method='GET',mode='cors'}={})=>{let p;handlers.fetch({request:{url:origin+path,method,mode,headers:{has:k=>k==='range'&&range}},respondWith:x=>p=x,waitUntil:x=>waits.push(x)});return p?await p:undefined;};
 return h;
}
test('installation fetches four essentials and activation preserves the nearest offline version',async()=>{
 const h=workerHarness();await h.lifecycle('install');assert.equal(h.fetches.length,4);assert.ok(!h.fetches.some(x=>/\.ttf|area-|lower-|\.sql|\.md/.test(x)));await h.lifecycle('activate');assert.ok(h.stores.has('refit-shell-v253-previous'));assert.ok(!h.stores.has('refit-shell-v252-old'));assert.ok(h.stores.has('unrelated-cache'));assert.equal(h.fetches.length,4);
});
test('saved images are immediate and previous code remains available offline without stale online UI',async()=>{
 const h=workerHarness();assert.equal(await (await h.request('image.png')).text(),'old-image');await Promise.all(h.waits);assert.equal(await (await h.request('a.js')).text(),'fresh');
 const old=workerHarness();old.mode='offline';assert.equal(await (await old.request('a.js')).text(),'old-js');assert.equal(await (await old.request('missing',{mode:'navigate'})).text(),'old-page');
});
test('media range, full MP4 and non-GET requests never enter worker caching',async()=>{
 const h=workerHarness();assert.equal(await h.request('a.mp4'),undefined);assert.equal(await h.request('file',{range:true}),undefined);assert.equal(await h.request('save',{method:'POST'}),undefined);assert.equal(h.fetches.length,0);
});

test('manually choosing a third preview still limits playback to two clips',()=>{
 const h=mediaHarness();h.state.covered=false;h.ios[0].f(h.all.slice(0,3).map(target=>({target,isIntersecting:true})));h.flush();
 assert.equal(h.all.filter(v=>!v.paused).length,2);h.all[2].events.click();
 assert.equal(h.all[2].paused,false);assert.equal(h.all.filter(v=>!v.paused).length,2);
});
