(function(root){
  'use strict';
  const types={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm','video/quicktime':'mov','application/pdf':'pdf','text/plain':'txt','application/vnd.openxmlformats-officedocument.wordprocessingml.document':'docx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'xlsx'};
  const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function mime(row){
    const declared=String(row.attachment_mime||'').toLowerCase().split(';')[0].trim();
    if(types[declared])return declared;
    // Older announcements may not have a MIME value. Only infer known media extensions.
    if(declared && declared!=='application/octet-stream')return '';
    const ext=String(row.attachment_path||row.attachment_name||'').split('.').pop().toLowerCase();
    return ({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime'})[ext]||'';
  }
  function markup(row){
    if(!row.attachment_path)return '';
    const type=mime(row),kind=type.startsWith('image/')?'image':type.startsWith('video/')?'video':'';
    const name=esc(row.attachment_name||'첨부 파일'),path=esc(row.attachment_path);
    const media=kind==='image'?`<img data-notice-preview loading="lazy" alt="${name}" hidden>`:kind==='video'?`<video data-notice-preview controls playsinline preload="none" aria-label="${name}" hidden></video>`:'';
    return `<figure class="notice-attachment" data-notice-attachment="${path}" data-notice-kind="${kind}">${media}<figcaption><span class="notice-attachment-name">${name}</span>${kind?'<span data-notice-status role="status">미리보기를 불러오는 중…</span><button type="button" class="trainer-subtle" data-notice-retry hidden>미리보기 다시 불러오기</button>':''}<button type="button" class="trainer-subtle" data-notice-file="${path}" data-notice-name="${name}">파일 다운로드</button></figcaption></figure>`;
  }
  function bind(host,storage,isCurrent){
    const alive=element=>element.isConnected && isCurrent();
    host.querySelectorAll('[data-notice-attachment]').forEach(box=>{
      const media=box.querySelector('[data-notice-preview]'),status=box.querySelector('[data-notice-status]'),retry=box.querySelector('[data-notice-retry]');
      if(media){
        const failed=()=>{if(!alive(box))return;status.textContent='미리보기를 표시하지 못했어요. 다시 불러오거나 파일을 다운로드해주세요. 동영상은 기기에서 지원하는 코덱이어야 재생됩니다.';status.hidden=false;retry.hidden=false;};
        const load=async()=>{
          retry.hidden=true;status.hidden=false;status.textContent='미리보기를 불러오는 중…';
          try{
            const {data,error}=await storage.createSignedUrl(box.dataset.noticeAttachment,600);
            if(!alive(box))return;
            if(error||!data?.signedUrl){failed();return;}
            media.onerror=failed;
            media.onload=media.onloadeddata=()=>{if(alive(box)){status.hidden=true;retry.hidden=true;}};
            media.src=data.signedUrl;media.hidden=false;status.hidden=true;
          }catch{failed();}
        };
        retry.onclick=load;load();
      }
      const download=box.querySelector('[data-notice-file]');
      download.onclick=async()=>{
        download.disabled=true;
        try{
          const {data,error}=await storage.download(download.dataset.noticeFile);
          if(!alive(box))return;
          if(error||!data)throw new Error('download');
          const url=URL.createObjectURL(data),link=document.createElement('a');
          link.href=url;link.download=download.dataset.noticeName;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
        }catch{if(alive(box))alert('첨부 파일을 열지 못했습니다. 접근 권한과 연결 상태를 확인해주세요.');}
        finally{if(alive(box))download.disabled=false;}
      };
    });
  }
  const api={types,mime,markup,bind};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.PacefitNoticeMedia=api;
})(typeof window==='undefined'?globalThis:window);

