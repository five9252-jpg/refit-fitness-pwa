document.addEventListener('DOMContentLoaded',()=>{
  const roster = document.querySelector('.pf-focus-roster');
  if (!roster) return;
  let drag;
  function scrollEdge() {
    if (!drag?.active) return;
    const { scroller, y } = drag;
    const bounds = scroller.getBoundingClientRect();
    const top = Math.max(0, bounds.top);
    const bottom = Math.min(innerHeight - 80, bounds.bottom);
    const speed = y < top + 55 ? -10 : y > bottom - 55 ? 10 : 0;
    if (speed) {
      scroller.scrollTop += speed;
      position(y);
    }
    if (drag) drag.frame = requestAnimationFrame(scrollEdge);
  }
  function position(y) {
    const { row, offset, cards } = drag;
    if (!row.isConnected) return finish(false);
    drag.y = y;
    const box = row.getBoundingClientRect();
    drag.shift+=y-offset-box.top;
    row.style.translate='0 '+drag.shift+'px';
    drag.to = cards.filter(card=>{
      if (card===row) return false;
      const rect=card.getBoundingClientRect();
      const originalTop=drag.tops.get(card)+drag.scrollStart-drag.scroller.scrollTop;
      return originalTop+rect.height/2<y-offset+box.height/2;
    }).length;
    cards.forEach((card,i)=>{
      const shift=i>drag.from && i<=drag.to ? -box.height : i<drag.from && i>=drag.to ? box.height : 0;

      if(card!==row) card.style.translate=shift?'0 '+shift+'px':'';
    });
  }
  function finish(save) {
    if (!drag) return;
    const {row,cards,from,to,timer,frame,active}=drag;
    drag=null;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    roster.classList.remove('pf-sorting');
    row.classList.remove('pf-lift');
    cards.forEach(card=>card.style.removeProperty('translate'));
    if (!save || !active || !row.isConnected || to===from) return;
    const current=roster.querySelectorAll('.pf-review-item');
    if(current.length===cards.length && cards.every((card,i)=>current[i]===card)){
      window.PacefitMoveExercise(row.dataset.exerciseName,to-from);
    }
  }
  roster.addEventListener('pointerdown',e=>{
    if (drag || !e.isPrimary || e.button!==0 || !e.target.closest('.order-grip,.pf-review-image')) return;
    const row=e.target.closest('.pf-review-item');
    const cards=Array.from(roster.querySelectorAll('.pf-review-item'));
    if(cards.length<2)return;
    let scroller=roster.parentElement;
    while(scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY))scroller=scroller.parentElement;
    drag={row,cards,from:cards.indexOf(row),x:e.clientX,y:e.clientY,id:e.pointerId,scroller:scroller||document.scrollingElement};
    drag.timer=setTimeout(()=>{
      if(!row.isConnected)return finish(false);
      drag.active=true;
      roster.setPointerCapture(drag.id);
      roster.classList.add('pf-sorting');
      row.classList.add('pf-lift');
      drag.offset=drag.y-row.getBoundingClientRect().top;
      drag.tops=new Map(cards.map(card=>[card,card.getBoundingClientRect().top]));
      drag.scrollStart=drag.scroller.scrollTop;
      drag.shift=0;
      position(drag.y);
      scrollEdge();
    },320);
  });
  roster.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    if(drag.active)position(e.clientY);
    else if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)finish(false);
  });
  roster.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)finish(true)});
  roster.addEventListener('pointercancel',()=>finish(false));
  roster.addEventListener('lostpointercapture',()=>finish(false));
  roster.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});
  window.addEventListener('blur',()=>finish(false));
  window.addEventListener('keydown',e=>{if(e.key==='Escape')finish(false)});
});
