import concurrent.futures,json,urllib.request,pathlib
b=json.loads(pathlib.Path('docs/exercise-foundation-batch-20261221.json').read_text(encoding='utf-8'))
def check(i):
 url='https://myfacefit.co.kr/assets/exercises/videos/pacefit-'+i['clip']+'-loop.mp4?v=20261221-foundation8'
 req=urllib.request.Request(url,headers={'Range':'bytes=0-127','Cache-Control':'no-cache'})
 with urllib.request.urlopen(req,timeout=60) as r:
  data=r.read();row={'clip':i['clip'],'status':r.status,'contentType':r.headers.get('Content-Type'),'contentRange':r.headers.get('Content-Range'),'bytes':len(data)}
  row['ok']=r.status==206 and len(data)==128 and 'video/mp4' in (row['contentType'] or '')
  return row
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as p: rows=list(p.map(check,b['items']))
pathlib.Path('docs/exercise-foundation-range-check-20261221.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'tested':len(rows),'passed':sum(x['ok'] for x in rows),'failed':[x for x in rows if not x['ok']]}))
