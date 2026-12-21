from PIL import Image,ImageDraw
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parents[1]
b=json.loads((root/'docs/exercise-loop-batch-20261221-extra50.json').read_text(encoding='utf-8'))
start=int(sys.argv[1]) if len(sys.argv)>1 else 0
items=b['items'][start:start+10]
out=Image.new('RGB',(1200,len(items)*310),'#e4ede8');d=ImageDraw.Draw(out)
for n,i in enumerate(items):
 p=root/f"assets/exercises/videos/pacefit-{i['clip']}-sprite.png"
 if p.exists():
  im=Image.open(p).convert('RGB');im.thumbnail((1100,285));out.paste(im,((1200-im.width)//2,n*310+24))
 d.text((12,n*310+4),f"{start+n+1}. {i['id']} {i['clip']}",fill='#153f38')
p=root/f'tmp-loop50-20261221-review-{start//10+1}.jpg';out.save(p,quality=92);print(p)
