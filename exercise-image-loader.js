/* Preserve original artwork bytes; request fallback art only when it is visible. */
(()=>{
 'use strict';
 const selector='img[data-pace-image]',pending=new Set();let frame=0;
 const visible=img=>img.isConnected&&img.getClientRects().length>0&&getComputedStyle(img).visibility!=='hidden'&&!document.getElementById('paceBoot')&&!document.getElementById('accountGate')?.getClientRects().length&&!document.getElementById('roleEntry')?.getClientRects().length;
 function load(img){if(!visible(img))return;const r=img.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight+160)return;const url=img.dataset.paceImage;if(!url)return;img.loading='lazy';img.decoding='async';img.src=url;img.removeAttribute('data-pace-image');pending.delete(img);intersection?.unobserve(img);}
 const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting)load(e.target);},{rootMargin:'160px'}):null;
 function scan(root){if(root.matches?.(selector))watch(root);root.querySelectorAll?.(selector).forEach(watch);}
 function watch(img){if(pending.has(img))return;pending.add(img);intersection?.observe(img);}
 function flush(){frame=0;for(const img of pending){if(!img.isConnected){pending.delete(img);intersection?.unobserve(img);}else load(img);}}
 function queue(){if(!frame&&pending.size)frame=requestAnimationFrame(flush);}
 const observer=new MutationObserver(records=>{for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1)scan(node);queue();});
 observer.observe(document.body,{childList:true,subtree:true});scan(document);queue();
 for(const event of ['pacefit:view-changed','refit:session-ready','refit:local-ready','resize','scroll'])window.addEventListener(event,queue,{passive:true});
 // Gate/view visibility changes do not add image nodes. Observe only those attributes.
 new MutationObserver(queue).observe(document.body,{attributes:true,attributeFilter:['data-view','class']});
})();
