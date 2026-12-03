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


# ── 이용자에게 필요 없는 판독 과정 메모 제거 ──
META = re.compile(r"rot\s*\d|회전|옆으로|누워|누움|판독|pts|notes|json|좌표|확대|스캔|쪽번호|페이지|캡션|제목은|붙임|붙였|기록|넣었|넣음|적었|적음|규칙|지침|배정|대응|판단|추정|불확실|불분명|흐림|흐려|겹쳐|가려|잘려|잘림|읽을 수|읽지|색이 다른|(파란|빨간|붉은|초록|녹색|주황|노란|보라|회색|검은|하늘색)\s*(선|점선|실선)|동그라미|○|빗금|화살표|그림의|그림별|그림 값|표 값|소속 그림|대조|\bp\.?\s?\d+|개념도\s*[①-⑩❶-❿]|작업자|쪽 파일|책에 없어|왼쪽\s*→\s*오른쪽|번호는 책|개념도 순서|자동 비교|표기\s*(가\s*)?없|난이도 없음|번호 없음|이름이\s*'\?'|미상\?|맞췄|맞춤|옮겨 적|옮김|가져옴|가져왔|사진 내용|사진에는|선 위치|선이 이어|선과 합류|위치로|순서로|칸\s*비어|근사|보임|\[\s*\d+(\.\d+)?\s*,|사진 개념도|\d+\s*쪽|=\s*(피치|볼트|확보)|'\?'|\b[xX×]\s*=|같은 루트$|점선이 있|표시됨|선\s*없|선화|원 안|정보 없음|표 없음|그림에|촘촘|×\s*하나|선 없는", re.I)
# 그림 자체를 설명하는 문장 (위치·표기·선 모양) — 현장에서 쓸 정보가 아니다
FIGURE = re.compile(r"표기|표시|범례|위치도|인쇄|그림|오른쪽\s*(위|아래|끝)|왼쪽\s*(위|아래|끝)|아래\s*(왼쪽|오른쪽)|위쪽|아래쪽|가운데|선이|선들|선은|확보점|\bx\s*\d|\by\s*\d|점선|실선|갈래|\d+번\s*(위|아래|옆|에)|루트 이름은|구역|표와|개요'|한 쪽에|선\b")
GRADE_DIFF = re.compile(r"표.{0,6}5\.\d.*그림.{0,6}5\.\d|그림.{0,6}5\.\d.*표.{0,6}5\.\d")

def clean_note(t):
    if not t: return ''
    t = re.sub(r"\(([^()]*)\)", lambda m: '' if META.search(m.group(1)) or re.search(r"표시|표기", m.group(1)) else m.group(0), t)
    keep = []
    for sent in re.split(r"(?<=[.。])\s+|\s*;\s*|\s+—\s+", t):
        sent = sent.strip(' .·,')
        if not sent: continue
        if GRADE_DIFF.search(sent):
            g = re.findall(r"(표|그림)[^0-9]{0,6}(5\.\d+[a-d+\-/]*)", sent)
            if len(g) >= 2: keep.append('책의 표와 그림 난이도가 다름 (' + ', '.join(f"{a} {b}" for a, b in g[:2]) + ')')
            continue
        if META.search(sent): continue
        sent = re.sub(r"^(책\s*)?(본문|사진 설명)\s*:\s*", '', sent)
        # 표에 실린 정보는 내용만 남긴다: "상단 '숨은벽 루트 개요' 표(16개 루트, …)" → "16개 루트, …"
        m = re.match(r"^[^']{0,10}'[^']*개요'\s*표\s*\((.*)\)$", sent)
        if m: sent = m.group(1)
        sent = re.sub(r"^표\s*:\s*", '', sent)
        # "2~3피치에 A0 표기" → "2~3피치 A0"
        sent = re.sub(r"(\S+?)\s*(구간에|부근에|에)\s*A0\s*표기", r"\1 A0", sent)
        if not sent.startswith('접근') and FIGURE.search(sent): continue
        if re.fullmatch(r"\[[^\]]*\]|\d+번\S*\s*(에서\s*)?(끝남|이 끝|끝)", sent): continue
        sent = re.sub(r"^[^:]{0,12}약도\s*:\s*", '접근: ', sent)
        keep.append(sent)
    return '. '.join(keep)

TITLE_META = re.compile(r"사진|캡션|대응|펼침면|전체 개념도|제목|no title", re.I)
def clean_title(t):
    t = re.sub(r"\s*\(([^()]*)\)", lambda m: '' if TITLE_META.search(m.group(1)) else m.group(0), t or '')
    return re.sub(r"\s+", ' ', t).strip()

def num(x):
    try: return float(x)
    except: return None

def names(d): return {re.sub(r"\W", '', (r.get('name') or '')) for r in d['routes']} - {''}
drop = set()
for i, d in enumerate(pages):
    if not re.search(r"사진|캡션", d.get('title') or ''): continue
    for j in (i - 1, i + 1):
        if 0 <= j < len(pages) and pages[j]['vol'] == d['vol'] and abs(pages[j]['page'] - d['page']) == 1:
            a, b = names(d), names(pages[j])
            if a and len(a & b) / len(a) >= 0.7 and not re.search(r"사진|캡션", pages[j].get('title') or ''):
                drop.add((d['vol'], d['page'])); break
print('photo duplicates dropped:', sorted(drop))
pages = [d for d in pages if (d['vol'], d['page']) not in drop]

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
        notes = '. '.join(x for x in [clean_note(r.get('notes') or ''), f"개척 {r['fa']}" if str(r.get('fa') or '').strip(' ?') not in ('', '미상') else '', f"볼트 {r['bolts']}개" if r.get('bolts') and not re.search(r"볼트\s*\d", r.get('notes') or '') else ''] if x)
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
    entry = {'page': {'vol': v, 'page': p, 'title': clean_title(d.get('title') or d.get('crag') or f'{v}권 {p}쪽'), 'routes': routes},
             'crag': (d.get('crag') or d.get('title') or '').strip(), 'sector': d.get('sector') or '',
             'region': d.get('region') or '', 'area': d.get('area') or '', 'lat': num(d.get('lat')), 'lng': num(d.get('lng')),
             'notes': clean_note(d.get('notes') or '')}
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
        else: args.append('--sketch')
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
