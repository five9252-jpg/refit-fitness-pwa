const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('trainer.js','utf8'),start=src.indexOf('      const viewport=window.visualViewport;'),end=src.indexOf("      popup.querySelector('[data-quick-save]')",start),code=src.slice(start,end);
function fixture(height=844,width=390){
 const listeners=new Map(),removed=[],frames=[],styles={};let focus=0,detached=false;
 const emitter=()=>({addEventListener(k,f){listeners.set(this.id+':'+k,f)},removeEventListener(k,f){if(listeners.get(this.id+':'+k)===f)listeners.delete(this.id+':'+k)}});
 const viewport={...emitter(),id:'v',height,width,offsetTop:0,offsetLeft:0},window={...emitter(),id:'w',visualViewport:viewport,innerHeight:height,innerWidth:width};
 const popup={open:false,style:{setProperty(k,v){styles[k]=v},set left(v){styles.left=v},set top(v){styles.top=v}},get offsetWidth(){return Math.min(420,parseFloat(styles['--quick-width'])-24)},get offsetHeight(){return Math.min(560,parseFloat(styles['--quick-height'])-24)},addEventListener(k,f){listeners.set('p:'+k,f)},querySelectorAll(){return[{},{}]},showModal(){this.open=true},close(){this.open=false;listeners.get('p:close')()},remove(){detached=true}};
 const c={window,popup,slot:{isConnected:true,focus(){focus++}},overlay:{hidden:false},requestAnimationFrame:f=>(frames.push(f),frames.length),cancelAnimationFrame:id=>removed.push(id)};vm.createContext(c);vm.runInContext(code+';globalThis.api={fit,scheduleFit,closePopup};',c);
 return {c,styles,viewport,listeners,frames,removed,focus:()=>focus,detached:()=>detached};
}
test('short keyboard-sized viewport keeps dialog in its visible bounds',()=>{const f=fixture(390,320);assert.equal(f.styles['--quick-height'],'390px');assert.equal(f.styles.top,'12px');assert.equal(f.styles.left,'12px');f.viewport.height=300;f.viewport.offsetTop=36;f.c.api.fit();assert.equal(f.styles.top,'48px');});
test('many viewport events schedule one layout pass, close releases listeners',()=>{const f=fixture();for(let i=0;i<20;i++)f.c.api.scheduleFit();assert.equal(f.frames.length,1);f.c.api.closePopup();assert.equal(f.detached(),true);assert.equal(f.focus(),1);assert.equal([...f.listeners.keys()].filter(k=>/^[vw]:/.test(k)).length,0);assert.deepEqual(f.removed,[1]);});
test('closing a detached schedule never focuses an obsolete slot',()=>{const f=fixture();f.c.slot.isConnected=false;f.c.api.closePopup();assert.equal(f.focus(),0);});
