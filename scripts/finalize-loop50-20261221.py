import json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
p=root/'docs/exercise-loop-batch-20261221-extra50.json';b=json.loads(p.read_text(encoding='utf-8'))
for i in b['items']:
 base=root/'assets/exercises/videos'/('pacefit-'+i['clip'])
 for ext in ['-sprite.png','-poster.jpg','-loop.mp4']:assert Path(str(base)+ext).stat().st_size>1000
 i['bytes']=Path(str(base)+'-loop.mp4').stat().st_size
 i['sha256']=hashlib.sha256(Path(str(base)+'-loop.mp4').read_bytes()).hexdigest()
 i['sourceLocal']='assets/exercises/videos/pacefit-'+i['clip']+'-sprite.png'
 i['sourceSha256']=hashlib.sha256(Path(str(base)+'-sprite.png').read_bytes()).hexdigest()
 assert i.get('visualReview')=='passed',i['clip']
 i['status']='local-reviewed'
b['status']='local-reviewed';b['mp4TotalBytes']=sum(i['bytes'] for i in b['items'])
p.write_text(json.dumps(b,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Local reviewed50, total MP4 bytes',b['mp4TotalBytes'],'not counted completed until publication')
