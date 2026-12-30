"""Inventory the checkout and sample both poses. This script reads only public assets."""
from pathlib import Path
from datetime import datetime, timedelta, timezone
from collections import defaultdict
import json, re, subprocess, sys

directory=Path('assets/exercises/videos')
out=Path('scripts/runs')
out.mkdir(exist_ok=True,parents=True)
src=Path('exercise-loop-videos.js').read_text(encoding='utf-8-sig')
reference=defaultdict(list)
for name,slug in re.findall(r"""^\s*['"]([^'"]+)['"]\s*:\s*['"]([a-z0-9-]+)['"]""",src,re.M):
    reference[slug].append(name)
if len(reference)<300:
    raise SystemExit('Check library mapping format')
issues=[]
for slug in reference:
    for suffix in ['-loop.mp4','-poster.jpg']:
        f=directory/('pacefit-'+slug+suffix)
        if not f.is_file() or f.stat().st_size<128:
            issues.append(f.name)
print('## 운동 안내 파일 검사')
print('서로 다른 영상 경로',len(reference),' / 누락·비정상 파일',len(issues))
print('동일 경로의 여러 이름은 별칭을 포함합니다. 동작 적합성은 아래 두 자세를 확인하세요.')
day=datetime.now(timezone(timedelta(hours=9))).date()
keys=sorted(reference)
sample=[keys[(day.toordinal()*15+i)%len(keys)] for i in range(15)]
reviews=[]
for slug in sample:
    video=directory/('pacefit-'+slug+'-loop.mp4')
    if not video.exists(): continue
    try:
        h=subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(video),'-vf','fps=4,scale=224:224:force_original_aspect_ratio=decrease,pad=224:224:(ow-iw)/2:(oh-ih)/2,format=gray','-f','rawvideo','-'],timeout=22)
        n=224*224
        if len(h)<n*2: raise ValueError('frames')
        a=h[:n]
        def distance(i):
            return sum(abs(j-k) for j,k in zip(a[::8],h[n*i:n*(i+1):8]))/(n/8)
        index=max(range(1,len(h)//n),key=distance)
        diff=round(distance(index),2)
        target=out/(slug+'.jpg')
        cmd=['ffmpeg','-nostdin','-v','error','-y','-i',str(video),'-vf',f'fps=4,select=eq(n\\,0)+eq(n\\,{index}),scale=320:-2,tile=2x1','-frames:v','1',str(target)]
        subprocess.run(cmd,check=True,timeout=22)
        if not target.exists(): raise ValueError('image')
        reviews.append([diff,reference[slug],target.name])
        if diff<1: issues.append('low motion '+slug)
    except (subprocess.SubprocessError,ValueError) as e:
        issues.append(slug+' '+type(e).__name__)
for v,names,f in sorted(reviews)[:5]:print('-',', '.join(names),'· 프레임 차이',v,'·',f)
print('영상 비교 완료',len(reviews),'/ 15 · 차이가 작은 순서이며 잘못된 자세를 자동 확정하지 않습니다.')
print('검토 대상',issues[:10])
(out/'videos.json').write_text(json.dumps(dict(issues=issues,reviews=sorted(reviews),references=reference),ensure_ascii=False),encoding='utf8')
if issues or len(reviews)<15:sys.exit(1)
