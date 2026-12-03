"""
책 판독 결과(JSON) → 배경 이미지 + src/data/book/generated.ts
  python3 -I scripts/topo/book_merge.py <BOOK 폴더>
"""
import glob, json, os, subprocess, sys, re
BOOK = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from PIL import Image

pages = []
for f in sorted(glob.glob(f'{BOOK}/out/v*_p*.json')):
    try:
        d = json.load(open(f))
    except Exception as e:
        print('BAD JSON', f, e); continue
    if not d.get('routes'):
        continue
    rs = d['routes']
    no_pts = sum(1 for r in rs if len(r.get('pts') or []) < 2)
    no_grade = sum(1 for r in rs if all(str((x[0] if isinstance(x, list) else x) or '?').strip() in ('?', '') for x in (r.get('p') or ['?'])))
    if len(rs) >= 8 and no_pts / len(rs) > 0.7 and no_grade / len(rs) > 0.5:
        print('skip overview', f.split('/')[-1], len(rs)); continue
    pages.append(d)

def num(x):
    try: return float(x)
    except: return None

out = []
for d in pages:
    v, p = d['vol'], d['page']
    rot = int(d.get('rot', 180))
    routes = []
    allpts = []
    for r in d['routes']:
        ps = []
        for q in r.get('p') or [['?', None]]:
            if isinstance(q, str): ps.append(q)
            else:
                g = str(q[0]) if q and q[0] is not None else '?'
                L = num(q[1]) if len(q) > 1 else None
                ps.append([g, L] if L else g)
        pts = []
        for q in r.get('pts') or []:
            if len(q) >= 2 and num(q[0]) is not None and num(q[1]) is not None:
                x, y = max(0, min(100, num(q[0]))), max(0, min(100, num(q[1])))
                pts.append([round(x, 1), round(y, 1), 1] if len(q) >= 3 and q[2] else [round(x, 1), round(y, 1)])
        # 확보점이 마지막 점이면 제거
        if pts and len(pts[-1]) == 3: pts[-1] = pts[-1][:2]
        allpts += pts
        notes = '. '.join(x for x in [r.get('notes') or '', f"개척 {r['fa']}" if r.get('fa') else '', f"볼트 {r['bolts']}개" if r.get('bolts') else ''] if x)
        typ = r.get('type') if r.get('type') in ('sport', 'trad', 'multipitch', 'boulder', 'mixed') else None
        try: n = int(r.get('n') or len(routes) + 1)
        except: n = len(routes) + 1
        rr = {'n': n, 'name': (r.get('name') or f'{n}번').strip(), 'p': ps}
        if len(pts) >= 2: rr['pts'] = pts
        if typ: rr['type'] = typ
        if notes: rr['notes'] = notes
        routes.append(rr)
    # 번호 중복 정리
    seen = set()
    for i, rr in enumerate(routes):
        while rr['n'] in seen: rr['n'] += 100
        seen.add(rr['n'])
    entry = {'page': {'vol': v, 'page': p, 'title': d.get('title') or d.get('crag') or f'{v}권 {p}쪽', 'routes': routes},
             'crag': (d.get('crag') or d.get('title') or '').strip(), 'sector': d.get('sector') or '',
             'region': d.get('region') or '', 'area': d.get('area') or '', 'lat': num(d.get('lat')), 'lng': num(d.get('lng')),
             'notes': d.get('notes') or ''}
    bg = d.get('bg') or {}
    if allpts and bg.get('crop'):
        c = [num(x) for x in bg['crop']]
        xs = [q[0] for q in allpts]; ys = [q[1] for q in allpts]
        c = [max(0, min(c[0], min(xs) - 3)), max(0, min(c[1], min(ys) - 3)), min(100, max(c[2], max(xs) + 3)), min(100, max(c[3], max(ys) + 3))]
        src = f'{BOOK}/v{v}/p{p:03d}.jpeg'
        tmp = f'{BOOK}/rot_v{v}_{p:03d}.png'
        Image.open(src).convert('RGB').rotate(rot, expand=True).save(tmp)
        name = f'bk{v}-{p:03d}.webp'
        mode = bg.get('mode', 'line')
        args = ['python3', '-I', f'{ROOT}/scripts/topo/photo_bg.py', tmp, f'{ROOT}/public/topos/{name}'] + [str(x / 100) for x in c]
        if mode == 'line': args.append('--line')
        elif mode == 'rock': args.append('--rock')
        r = subprocess.run(args, capture_output=True, text=True)
        try:
            aspect = float(r.stdout.strip().split()[-1])
            entry['page'].update({'img': f'topos/{name}', 'aspect': aspect, 'crop': [round(x, 1) for x in c]})
        except Exception:
            print('bg fail', name, r.stderr[-200:])
    out.append(entry)

ts = '// 자동 생성: scripts/topo/book_merge.py — 「한국의 암벽」 개념도 모음 판독 결과\nimport type { BookPage } from \'./bookHelpers\'\n\n'
ts += 'export interface BookEntry { page: BookPage; crag: string; sector: string; region: string; area: string; lat: number | null; lng: number | null; notes: string }\n'
ts += 'export const BOOK_ENTRIES: BookEntry[] = ' + json.dumps(out, ensure_ascii=False, indent=0) + '\n'
open(f'{ROOT}/src/data/book/generated.ts', 'w').write(ts)
print('pages with routes:', len(out), 'routes:', sum(len(e['page']['routes']) for e in out))
