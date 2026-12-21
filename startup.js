/* Startup helpers: no account data, no automatic navigation or authentication. */
(function(root){'use strict';
 function deadline(promise,ms=12000){let timer;return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>{const e=new Error('연결 확인 시간이 길어졌어요. 다시 시도해주세요.');e.name='TimeoutError';reject(e);},ms);})]).finally(()=>clearTimeout(timer));}
 function loading(){return '<section class="account-panel pf-loading-panel" aria-label="페이스핏 로딩"><img src="./assets/mascot/sprout-loading.png" width="112" height="112" alt="새싹이"><h1>조금만 기다려주세요</h1><p role="status">새싹이가 준비하고 있어요.</p><span class="pf-loading-dots" aria-hidden="true">● ● ●</span></section>';}
 root.PacefitStartup={deadline,loading,ready(){document.getElementById('paceBoot')?.remove();clearTimeout(root.paceBootTimer);}};
})(window);
