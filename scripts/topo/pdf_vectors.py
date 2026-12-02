"""
가이드북 PDF(벡터)에서 바위 윤곽과 루트 선을 뽑아
  - public/topos/<name>.svg  : 가독성 위주로 옅게 정리한 바위 배경 (crop 영역만)
  - src/data/<module>.ts     : 루트별 폴리라인 (PDF 좌표)과 crop 정의
를 만든다.

  python3 scripts/topo/pdf_vectors.py <guide.pdf>
"""
import json, math, sys
import pymupdf as fitz

PDF = sys.argv[1]
OUT_PUBLIC = 'public/topos'
OUT_TS = 'src/data/yonghwasanVec.ts'
doc = fitz.open(PDF)
C = lambda c: tuple(round(x, 2) for x in c) if c else None
ORANGE, BLUE = (0.86, 0.34, 0.06), (0.2, 0.53, 0.78)
GRAY = (0.47, 0.46, 0.45)
ROCK = (0.98, 0.98, 0.96)


def poly(d, step=6):
    pts = []
    for it in d['items']:
        if it[0] == 'l':
            pts += [(it[1].x, it[1].y), (it[2].x, it[2].y)]
        elif it[0] == 'c':
            p0, c1, c2, p3 = it[1:5]
            for k in range(step + 1):
                t = k / step; mt = 1 - t
                pts.append((mt**3*p0.x + 3*mt*mt*t*c1.x + 3*mt*t*t*c2.x + t**3*p3.x,
                            mt**3*p0.y + 3*mt*mt*t*c1.y + 3*mt*t*t*c2.y + t**3*p3.y))
    out = []
    for p in pts:
        if not out or math.hypot(p[0]-out[-1][0], p[1]-out[-1][1]) > 0.05:
            out.append(p)
    return out


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    dx, dy = b[0]-a[0], b[1]-a[1]
    L = math.hypot(dx, dy) or 1e-9
    dmax, idx = 0, 0
    for i in range(1, len(pts)-1):
        d = abs(dy*pts[i][0] - dx*pts[i][1] + b[0]*a[1] - b[1]*a[0]) / L
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(pts[:idx+1], eps)[:-1] + rdp(pts[idx:], eps)
    return [a, b]


def svg_path(d):
    """이어진 경로로 변환 (채우기가 되도록). 끊긴 곳에서만 새로 M"""
    s, cur = [], None
    f = lambda v: f"{v:.1f}"
    for it in d['items']:
        if it[0] in ('l', 'c'):
            p0 = it[1]
            if cur is None or abs(cur.x - p0.x) + abs(cur.y - p0.y) > 0.05:
                s.append(f"M{f(p0.x)} {f(p0.y)}")
            if it[0] == 'l':
                s.append(f"L{f(it[2].x)} {f(it[2].y)}"); cur = it[2]
            else:
                c1, c2, p3 = it[2:5]
                s.append(f"C{f(c1.x)} {f(c1.y)} {f(c2.x)} {f(c2.y)} {f(p3.x)} {f(p3.y)}"); cur = p3
        elif it[0] == 're':
            r = it[1]
            s.append(f"M{f(r.x0)} {f(r.y0)}H{f(r.x1)}V{f(r.y1)}H{f(r.x0)}Z"); cur = None
    return ''.join(s)


def background(page, crop, name, texture=False):
    """옅은 바위 면 + 윤곽선만. 질감 선(0.5pt)은 더 옅게, 나무는 아주 옅게."""
    x0, y0, x1, y1 = crop
    W, H = x1 - x0, y1 - y0
    fills, outlines, tex, trees = [], [], [], []
    for d in page.get_drawings():
        r = d['rect']
        if r.x1 < x0 or r.x0 > x1 or r.y1 < y0 or r.y0 > y1:
            continue
        c, f, w = C(d.get('color')), C(d.get('fill')), round(d.get('width') or 0, 2)
        if f == ROCK:
            fills.append(svg_path(d) + 'Z')
        elif f == GRAY and not c:
            trees.append(svg_path(d) + 'Z')
        elif c == GRAY and w >= 0.7:
            outlines.append(svg_path(d))
        elif c == GRAY:
            tex.append(svg_path(d))
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {W:.1f} {H:.1f}" width="{W*4:.0f}" height="{H*4:.0f}">',
           f'<rect x="{x0}" y="{y0}" width="{W}" height="{H}" fill="#fbfaf8"/>',
           f'<path d="{"".join(fills)}" fill="#ebe7e0" stroke="#bdb5aa" stroke-width="0.6" stroke-linejoin="round"/>',
           f'<path d="{"".join(trees)}" fill="#cfd8c4" stroke="none"/>',
           f'<path d="{"".join(tex)}" fill="none" stroke="#d8d2c8" stroke-width="0.4" stroke-linecap="round"/>' if texture else '',
           f'<path d="{"".join(outlines)}" fill="none" stroke="#a9a196" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round"/>',
           '</svg>']
    open(f'{OUT_PUBLIC}/{name}.svg', 'w').write('\n'.join(svg))
    return W / H


def lines_of(page, color):
    return [poly(d) for d in page.get_drawings() if not d.get('fill') and C(d.get('color')) == color and d['rect'].width + d['rect'].height > 8]


# ── 앞면 (PDF 10쪽: 펼친 면 전체가 한 쪽 좌표에 들어 있음) ──
front = doc[9]
O = lines_of(front, ORANGE)
B = lines_of(front, BLUE)
allpaths = O + B


def find(a, b, pool):
    """끝점 a·b 근처를 지나는 경로"""
    for p in pool:
        e = [p[0], p[-1]]
        if any(math.hypot(e[i][0]-a[0], e[i][1]-a[1]) < 2 for i in (0, 1)) and any(math.hypot(e[i][0]-b[0], e[i][1]-b[1]) < 2 for i in (0, 1)):
            return p
    raise SystemExit(f'not found {a} {b}')


def chain(*segs, start):
    """조각을 이어 붙이고, start(아래 출발점) 쪽이 처음이 되게"""
    out = []
    for s in segs:
        if out:
            if math.hypot(s[0][0]-out[-1][0], s[0][1]-out[-1][1]) > math.hypot(s[-1][0]-out[-1][0], s[-1][1]-out[-1][1]):
                s = s[::-1]
        elif math.hypot(s[0][0]-start[0], s[0][1]-start[1]) > math.hypot(s[-1][0]-start[0], s[-1][1]-start[1]):
            s = s[::-1]
        out += s
    return out


F = lambda a, b: find(a, b, allpaths)
routes = {
    1: chain(F((292, 474), (233, 208)), start=(292, 474)),           # 청룡
    2: chain(F((262, 379), (286, 456)), start=(286, 456)),           # 역린 (청룡 1피치 변형)
    3: chain(F((306, 479), (244, 88)), start=(306, 479)),            # 매
    4: chain(F((315, 373), (317, 481)), start=(317, 481)),           # 4x4 no.4
    5: chain(F((340, 483), (276, 167)), start=(340, 483)),           # 마담
    6: chain(F((330, 377), (341, 450)), start=(341, 450)),           # 분발B
    8: chain(F((345, 451), (262, 103)), start=(345, 451)),           # 춘클 2010 (1피치 = 옛 분발A)
    9: chain(F((342, 402), (352, 447)), start=(352, 447)),           # 코등
    10: chain(F((354, 448), (342, 350)), start=(354, 448)),          # 사잇길
    11: chain(F((355, 396), (357, 447)), start=(357, 447)),          # 4x4 no.3
    12: chain(F((301, 64), (366, 419)), start=(366, 419)),           # 새남A
    13: chain(F((391, 415), (352, 73)), start=(391, 415)),           # 거인길
    14: chain(F((383, 150), (407, 406)), F((380, 147), (377, 101)), start=(407, 406)),  # 황금궁전
    15: chain(F((376, 97), (355, 72)), start=(376, 97)),             # 용화산의 전설
    22: chain(F((394, 67), (377, 97)), start=(377, 97)),             # 거인길 천장길 (미보수)
    16: chain(F((459, 223), (447, 391)), start=(447, 391)),          # 곰
    17: chain(F((481, 252), (473, 377)), start=(473, 377)),          # 장수
    18: chain(F((474, 235), (486, 319)), start=(486, 319)),          # 찬란한 고독 (장수 1피치 뒤 나무에서)
    19: chain(F((540, 205), (551, 262)), start=(551, 262)),          # 어린왕자
    20: chain(F((179, 443), (195, 116)), start=(179, 443)),          # 정면벽(개벽)
    21: chain(F((281, 452), (288, 496)), start=(288, 496)),          # 토종닭
    23: chain(F((460, 315), (462, 386)), start=(462, 386)),          # 여우
    24: chain(F((507, 190), (509, 462)), start=(509, 462)),          # 두더지
    25: chain(F((514, 188), (528, 422)), start=(528, 422)),          # 맘모스
}
# 찬란한 고독은 장수길 1피치로 시작 → 장수길 아래 구간을 앞에 붙임
jang = routes[17]
j = min(range(len(jang)), key=lambda i: math.hypot(jang[i][0]-routes[18][0][0], jang[i][1]-routes[18][0][1]))
routes[18] = jang[:j+1] + routes[18]

# ── 뒷면 (PDF 12쪽) ──
back = doc[11]
BO, BB = lines_of(back, ORANGE), lines_of(back, BLUE)
FB = lambda a, b: find(a, b, BO + BB)
saenamB = chain(FB((186, 317), (264, 76)), start=(186, 317))
offw = chain(FB((178, 102), (203, 301)), start=(203, 301))
routes_back = {
    101: [saenamB[0]] + offw,                                      # 오프위드456 (새남B와 같은 곳에서 출발)
    102: saenamB,                                                  # 새남B
    103: chain(FB((237, 411), (287, 446)), start=(287, 446)),      # 노란잠수함 (미보수)
    104: chain(FB((332, 449), (270, 107)), start=(332, 449)),      # 정면벽(개벽) — 뒷면에서 본 모습
}

crops = {
    'yonghwa-front': (205, 52, 425, 500),
    'yonghwa-jangsu': (425, 170, 575, 472),
    'yonghwa-full': (30, 52, 640, 528),
    'yonghwa-back': (130, 60, 360, 470),
}
aspects = {}
aspects['yonghwa-front'] = background(front, crops['yonghwa-front'], 'yonghwa-front', texture=True)
aspects['yonghwa-jangsu'] = background(front, crops['yonghwa-jangsu'], 'yonghwa-jangsu', texture=True)
aspects["yonghwa-full"] = background(front, crops["yonghwa-full"], "yonghwa-full", texture=True)
aspects['yonghwa-back'] = background(back, crops['yonghwa-back'], 'yonghwa-back', texture=True)


def pack(d):
    return {str(k): [[round(x, 1), round(y, 1)] for x, y in rdp(v, 0.35)] for k, v in d.items()}


ts = f"""// 자동 생성: scripts/topo/pdf_vectors.py — 용화산 가이드북(2023) PDF의 벡터 선을 그대로 옮긴 좌표 (단위: PDF pt)
// 키는 가이드북의 루트 번호 (뒷면은 101~104)
export const CROPS: Record<string, [number, number, number, number]> = {json.dumps(crops)}
export const ASPECT: Record<string, number> = {json.dumps({k: round(v, 4) for k, v in aspects.items()})}
export const FRONT: Record<string, [number, number][]> = {json.dumps(pack(routes))}
export const BACK: Record<string, [number, number][]> = {json.dumps(pack(routes_back))}
"""
open(OUT_TS, 'w').write(ts)
print('ok', {k: len(v) for k, v in pack(routes).items()}, aspects)
