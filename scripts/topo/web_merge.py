"""
인터넷 조사 결과(JSON) → 배경 그림 + src/data/web/<id>.json
  python3 -I scripts/topo/web_merge.py <조사 JSON> <id> <지역>

조사 JSON 형식은 scratchpad/research 의 ineo.json 참고:
  name, area, lat, lng, approach, descent, gear, notes, sources[], topo{image,crop,mode} 또는 topos[{sector,image,crop,mode}], routes[]
배경은 원본 이미지를 그대로 쓰지 않고 photo_bg.py 로 선화/스케치로 다시 그린다.
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src, cid, region = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(src))
topos = d.get('topos') or ([dict(d['topo'], sector=d.get('sector') or '')] if d.get('topo') else [])
out_topos = []
for k, t in enumerate(topos):
    name = f'web-{cid}{"-" + str(k + 1) if len(topos) > 1 else ""}.webp'
    x0, y0, x1, y1 = t['crop']
    args = ['python3', '-I', f'{ROOT}/scripts/topo/photo_bg.py', t['image'], f'{ROOT}/public/topos/{name}', str(x0 / 100), str(y0 / 100), str(x1 / 100), str(y1 / 100)]
    args.append('--line' if t.get('mode', 'line') == 'line' else '--sketch')
    r = subprocess.run(args, capture_output=True, text=True)
    aspect = float(r.stdout.strip().split()[-1])
    out_topos.append({'sector': t.get('sector') or '', 'img': f'topos/{name}', 'aspect': aspect, 'crop': [x0, y0, x1, y1], 'src': os.path.abspath(t['image'])})
    print(name, aspect)
res = {k: v for k, v in d.items() if k not in ('topo', 'topos')}
res.update({'id': cid, 'region': region, 'topos': out_topos})
os.makedirs(f'{ROOT}/src/data/web', exist_ok=True)
json.dump(res, open(f'{ROOT}/src/data/web/{cid}.json', 'w'), ensure_ascii=False, indent=1)
print('wrote', f'src/data/web/{cid}.json', len(res['routes']), 'routes')

# 손으로 다시 그린 배경(data/redraw/web-<id>-<k>.svg)이 있으면 다시 얹는다
for k in range(len(out_topos)):
    svg = f'{ROOT}/data/redraw/web-{cid}-{k}.svg'
    if os.path.exists(svg):
        subprocess.run(['python3', '-I', f'{ROOT}/scripts/topo/redraw.py', 'install', 'web', f'{cid}:{k}', svg], check=False)
