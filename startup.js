/* Startup helpers: no account data, automatic navigation or authentication. */
(function(root){'use strict';
 function deadline(promise,ms=12000){let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>{const e=new Error('연결 확인 시간이 길어졌어요. 다시 시도해주세요.');e.name='TimeoutError';reject(e);},ms);})]).finally(()=>clearTimeout(timer));}
 function loading(){return '<section class="account-panel pf-loading-panel" aria-label="페이스핏 로딩"><img src="./assets/mascot/sprout-loading.png" width="112" height="112" alt="새싹이"><h1>조금만 기다려주세요</h1><p role="status">새싹이가 준비하고 있어요.</p><span class="pf-loading-dots" aria-hidden="true">● ● ●</span></section>';}
 const tasks=new Set();let observer,pending=false;
 const visible=el=>!!el&&el.isConnected!==false&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
 const covered=()=>document.hidden||visible(document.getElementById('paceBoot'))||visible(document.getElementById('accountGate'))||visible(document.getElementById('roleEntry'));
 const canRender=el=>visible(el)&&!covered();
 const stamp=key=>{const d=document.documentElement.dataset;if(!d[key])d[key]=String(Math.round(performance.now()));};
 function flush(){pending=false;const blocked=covered();for(const task of [...tasks]){const now=!blocked&&visible(task.el);if(now&&!task.last){task.last=true;if(task.once)tasks.delete(task);try{task.run();}catch(error){console.error('화면 준비 실패',error);}}else if(!now)task.last=false;}}
 function queue(){if(pending||!tasks.size)return;pending=true;requestAnimationFrame(flush);}
 function whenVisible(el,run,{once=true}={}){if(!el)return ()=>{};const task={el,run,once,last:false};tasks.add(task);if(!observer){observer=new MutationObserver(queue);observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','style','open','data-view','aria-hidden']});document.addEventListener('visibilitychange',queue);root.addEventListener('resize',queue);}queue();return ()=>tasks.delete(task);}
 root.PacefitStartup={deadline,loading,canRender,whenVisible,ready(){document.getElementById('paceBoot')?.remove();clearTimeout(root.paceBootTimer);stamp('pacefitShellReadyMs');queue();}};
 root.addEventListener?.('refit:session-ready',()=>{stamp('pacefitAccountReadyMs');queue();});
 root.addEventListener?.('refit:local-ready',queue);
})(window);
