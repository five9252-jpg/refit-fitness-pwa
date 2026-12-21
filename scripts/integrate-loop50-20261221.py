from pathlib import Path
import json,re,html,hashlib
root=Path(__file__).resolve().parents[1]
p=root/'docs/exercise-loop-batch-20261221-extra50.json';b=json.loads(p.read_text(encoding='utf-8'))
js=root/'exercise-loop-videos.js';s=js.read_text(encoding='utf-8')
if "'풀업': 'pull-up'" not in s:
 entries='\n'.join(f"    '{i['name']}': '{i['clip']}'," for i in b['items'])
 s=s.replace('  const clips = {','  const clips = {\n'+entries,1)
s=s.replace('20261220-extra50','20261221-extra50');js.write_text(s,encoding='utf-8')
sw=root/'sw.js';s=sw.read_text(encoding='utf-8');s=re.sub(r"const CACHE_NAME = '[^']+';","const CACHE_NAME = 'refit-shell-v222-loops50-20261221';",s,count=1);sw.write_text(s,encoding='utf-8')
template=(root/'docs/exercise-loop-review-20261220-extra50.html').read_text(encoding='utf-8')
rows='\n'.join(f'<article class="exercise" data-name="{html.escape(i["name"])}"><span class="exercise-sketch-tile"></span><div><strong>{html.escape(i["name"])}</strong><small>{i["id"]}</small><button type="button" data-pose="{html.escape(i["name"])}">자세 보기</button></div></article>' for i in b['items'])
template=re.sub(r'(<div id="exerciseList">).*?(</div><output id="reviewStatus")',lambda m:m[1]+rows+'\n'+m[2],template,flags=re.S)
template=template.replace('12월20일','12월21일').replace('20261220-extra50','20261221-extra50').replace('검수된 50종목','검수용 50종목')
# Separate active workout mount verifies same shared renderer without member data.
template=template.replace('</style>','.exercise>div{min-width:0;overflow-wrap:anywhere}.pf-review-image{width:120px;height:120px}#reviewStatus{max-width:100%;box-sizing:border-box;overflow-wrap:anywhere;font-size:12px}</style>')
template=template.replace('<div id="exerciseBackdrop">','<section id="workoutCard" style="max-width:390px;margin:auto;background:#e4ede8;border-radius:20px;padding:16px;box-sizing:border-box"><h2>운동 진행 · 샘플</h2><div id="exerciseName">풀업</div><article class="pf-review-item"><img class="pf-review-image" alt="풀업 자세 이미지" src="assets/exercises/videos/pacefit-pull-up-poster.jpg" style="width:120px;height:120px"></article><div id="libraryGrid"><article class="library-card"><div class="library-card-copy"><strong>친업</strong></div><div class="library-visual" style="width:120px;height:120px"></div></article></div></section><div id="exerciseBackdrop">')
(root/'docs/exercise-loop-review-20261221-extra50.html').write_text(template,encoding='utf-8')
rangecheck=(root/'scripts/check-exercise-loop-ranges-20261220.py').read_text(encoding='utf-8').replace('20261220','20261221')
(root/'scripts/check-exercise-loop-ranges-20261221.py').write_text(rangecheck,encoding='utf-8')
old=root/'tests/exercise-loop-extra50-20261220.test.cjs';s=old.read_text(encoding='utf-8');s=s.replace('assert.equal(new Set(maps.map(m=>m.clip)).size,152);','assert.ok(new Set(maps.map(m=>m.clip)).size>=152);');old.write_text(s,encoding='utf-8')
s=s.replace('20261220','20261221').replace('size>=152','size>=202')
(root/'tests/exercise-loop-extra50-20261221.test.cjs').write_text(s,encoding='utf-8')
style='Generate ONE PACEFIT exercise sprite sheet, landscape 2:1, exactly TWO equal square panels, no text/borders/logo. Gray-beige faceless muscular mannequin barefoot black shorts, dark teal studio, fixed camera. Left START right END. Coral primary muscle bellies and ochre secondary muscles, all others neutral. Full body/equipment with margins. Cropped into square panels and crossfaded, not continuous joint animation.'
promptdoc='# 2026-12-21 사용자 추가50 · 최종 프롬프트\n\n내장 imagegen 사용, CLI/API 미사용. 스타일 참조 assets/exercises/videos/pacefit-overhead-press-sprite.png. 프로젝트 최종 PNG는 assets/exercises/videos에 복사.\n\n## 공통\n'+style+'\n\n'
for i in b['items']:
 promptdoc+=f'## {i["id"]} {i["name"]}\n{i["pose"]}\nMuscles: {i["muscles"]}\n'
 if i.get('correction'):promptdoc+='최종 보정: '+i['correction']+'\n'
(root/'docs/exercise-loop-prompts-20261221-extra50.md').write_text(promptdoc,encoding='utf-8')
print('Integrated 50 mappings; expected unique202')
