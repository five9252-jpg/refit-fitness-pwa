const {chromium}=require(process.env.PACEFIT_PLAYWRIGHT||'playwright-core')
const fs=require("fs"),path=require('path')
const dir=path.join(__dirname,'runs')
fs.mkdirSync(dir,{recursive:true})
const base='https://myfacefit.co.kr/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
 const report={at:new Date().toISOString(),pages:[]}
 const stamp=report.at.replace(/[:.]/g,'-')
 const take=async(page,label)=>page.screenshot({path:path.join(dir,stamp+'-'+label+'.png')})
 try{
 for(const width of [390,768]){
 const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const issues=[],loads=[]
 report.pages.push({width,loads,issues})
 page.on('pageerror',e=>issues.push(e.message.slice(0,100)))
 page.on('response',r=>{const u=new URL(r.url());if(u.origin===base.slice(0,-1)&&r.status()>=400)issues.push([u.pathname,r.status()])})
 await page.addInitScript(()=>{window.paintTimes=[];new PerformanceObserver(l=>window.paintTimes.push(...l.getEntries().map(e=>e.startTime))).observe({type:'largest-contentful-paint',buffered:true})})
 for(const run of ['cold','warm']){
 const res=await page.goto(base,{waitUntil:'domcontentloaded',timeout:50000})
 await page.locator('#paceBoot').waitFor({state:'detached',timeout:25000})
 await page.waitForTimeout(3000)
 if(run==='cold')await take(page,'home-'+width)
 loads.push(await page.evaluate(()=>{const rs=performance.getEntriesByType('resource'),nav=performance.getEntriesByType('navigation')[0],local=rs.filter(r=>r.name.startsWith(location.origin+'/'));return{title:document.title,paint:Math.round(window.paintTimes.at(-1)||0),dom:Math.round(nav.domContentLoadedEventEnd),overflow:document.documentElement.scrollWidth-innerWidth,login:document.body.innerText.includes('로그인'),kb:Math.round((nav.transferSize+local.reduce((s,v)=>s+v.transferSize,0))/1024),files:local.length,top:local.sort((a,b)=>b.transferSize-a.transferSize).slice(0,4).map(e=>[new URL(e.name).pathname,Math.round(e.transferSize/1024)])}}))
 if(!res.ok())issues.push(res.status())
 }
 if(width===390){
 report.home=await page.evaluate(()=>({socialImage:!!document.querySelector('meta[property="og:image"]'),canonical:!!document.querySelector('link[rel=canonical]'),scripts:[...document.scripts].filter(x=>x.src).length}))
 await page.goto(base+'exercise-guide.html#e=bf-160',{waitUntil:'domcontentloaded'})
 await page.locator('#guideList summary').first().click()
 const vid=page.locator('#guideList video').first()
 await vid.waitFor({timeout:9000})
 report.guide=await page.locator('#guideList summary').first().innerText()
 await vid.evaluate(v=>{v.muted=true;return v.play()})
 await page.waitForFunction(()=>document.querySelector('#guideList video').currentTime>0.2,null,{timeout:12000})
 report.played=true
 const pick=page.locator('#guideList a[href="./?pick=bf-160"]')
 if(!await pick.isVisible())issues.push('missing carry action')
 if(!report.home.socialImage||!report.home.canonical)issues.push('missing metadata')
 await vid.evaluate(v=>v.pause())
 await take(page,'guide')
 const source=await vid.evaluate(v=>v.currentSrc||v.src)
 if(new URL(source).origin!==base.slice(0,-1))throw Error('video origin')
 const resp=await page.request.get(source,{headers:{Range:'bytes=0-1023'},maxRedirects:0})
 report.range=[resp.status(),resp.headers()['content-range'],(await resp.body()).length]
 if(resp.status()!==206||report.range[2]!==1024)issues.push('range')
 }
 await page.close()
 }
 }catch(e){report.error=String(e.message).split('\n')[0].slice(0,140);process.exitCode=1}
 finally{await browser.close();fs.writeFileSync(path.join(dir,stamp+'.json'),JSON.stringify(report,null,2));const ok=report.pages.length===2&&report.played&&report.range?.[0]===206&&report.pages.every(p=>!p.issues.length&&p.loads.length===2&&p.loads.every(v=>v.login&&v.overflow<=0))
 const prev=fs.readdirSync(dir).filter(n=>n.endsWith('.json')&&n<stamp+'.json').sort().at(-1)
 const before=prev?JSON.parse(fs.readFileSync(path.join(dir,prev),'utf8')):null
 const lines=['# 페이스핏 야간 공개화면 검사',new Date(report.at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' KST','',ok?'기본 점검 통과':'확인 필요 · '+(report.error||'세부 결과 참조'),'','|화면 폭|첫 전송 KiB|직전 대비 KiB|재방문 KiB|첫 주요 콘텐츠 표시 ms|오류|','|---|---|---|---|---|---|']
 for(const p of report.pages){
 const old=before?.pages.find(v=>v.width===p.width)?.loads[0],a=p.loads[0]
 lines.push([p.width,a?.kb,old&&a?a.kb-old.kb:'-',p.loads[1]?.kb,a?.paint||'미수집',p.issues.length].join('|'))
 if(old&&a?.kb>old.kb*1.10)lines.push('','전송량 10% 이상 증가 · 재측정 권장')
 }
 lines.push('','운동 안내 '+(report.guide||'미확인').replaceAll('\n',' ')+' · 재생 '+(report.played?'확인':'미확인')+' · Range '+(report.range||[]).join(' / '),'','Chrome 공개 화면만 측정. 서비스 워커 차단, 브라우저 캐시 허용, 로그인 및 서버 저장 미검사. 전송량은 같은 출처 파일 기준.','', '[원본 결과](./'+stamp+'.json)')
 fs.writeFileSync(path.join(dir,stamp+'.md'),lines.join('\n'))
 console.log(lines.join('\n'));if(!ok)process.exitCode=1;if(report.pages.length!==2||report.pages.some(p=>p.issues.length||p.loads.some(l=>l.overflow>0||!l.login)))process.exitCode=1}
})()