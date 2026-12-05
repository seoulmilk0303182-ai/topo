"""
점 목록으로 쓴 간단한 설계(JSON)를 사이트 공통 그림체의 SVG 배경으로 만든다.
(data/redraw/bk2-052.svg 처럼 손으로 다시 그린 개념도 배경과 같은 색·선 굵기)

  python3 -I scripts/topo/sketch.py data/redraw/spec/<이름>.json   → data/redraw/<이름>.svg

설계 파일:
  {"W": 1000, "H": 696,
   "layers": [
     ["sky"],                              # (생략 가능) 바탕은 늘 #fbfaf8
     ["tree",   [[x,y], ...]],             # 숲 (옅은 초록 면, 닫힌 곡선)
     ["tree2",  [[x,y], ...]],             # 진한 숲
     ["rock",   [[x,y], ...]],             # 바위 면 (윤곽선 포함, 닫힌 곡선)
     ["rock2",  [[x,y], ...]],             # 한 단계 진한 바위 면 (그늘진 면)
     ["shade",  [[x,y], ...]],             # 그늘 (동굴·오버행 밑)
     ["light",  [[x,y], ...]],             # 밝은 박리면
     ["ground", [[x,y], ...]],             # 바닥 (닫힌 곡선)
     ["edge",   [[x,y], ...]],             # 바위 윤곽 같은 굵은 선 (열린 곡선)
     ["line",   [[x,y], ...]],             # 큰 크랙·턱 (열린 곡선)
     ["minor",  [[x,y], ...]],             # 작은 결 (열린 곡선)
     ["branch", [[x,y], ...]],             # 마른 나뭇가지
     ["trail",  [[x,y], ...]],             # 접근로·하산로 (점선)
     ["arrow",  [[x,y], ...]],             # 화살표 (끝점에 화살촉)
     ["text",   [x, y], "글씨", 크기]       # 깔끔한 글꼴로 다시 쓴 배경 글씨
   ]}
점은 Catmull-Rom 으로 부드럽게 잇는다. 좌표는 그림 픽셀(redraw.py prep 의 W·H 기준).
"""
import json, os, sys

STYLE = {
    'tree': 'fill="#cfd8c4"',
    'tree2': 'fill="#b8c4ad"',
    'rock': 'fill="#ebe7e0" stroke="#a9a196" stroke-width="3" stroke-linejoin="round"',
    'rock2': 'fill="#e1dcd3" stroke="#bdb5aa" stroke-width="2" stroke-linejoin="round"',
    'shade': 'fill="#cfc8bd" stroke="#bdb5aa" stroke-width="2" stroke-linejoin="round"',
    'shade2': 'fill="#d9d3c9"',
    'light': 'fill="#f3f0eb" stroke="#d8d2c8" stroke-width="1.5"',
    'ground': 'fill="#f1eee9"',
    'grass': 'fill="#efe9de"',
    'snow': 'fill="#f7f6f3" stroke="#d8d2c8" stroke-width="1.5"',
    'water': 'fill="#dfe6ea"',
    'edge': 'fill="none" stroke="#a9a196" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"',
    'line': 'fill="none" stroke="#bdb5aa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"',
    'minor': 'fill="none" stroke="#d8d2c8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"',
    'branch': 'fill="none" stroke="#c9c2b6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"',
    'trail': 'fill="none" stroke="#b9a37c" stroke-width="2.4" stroke-dasharray="9 7" stroke-linecap="round"',
    'arrow': 'fill="none" stroke="#8f877c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"',
}
CLOSED = {'tree', 'tree2', 'rock', 'rock2', 'shade', 'shade2', 'light', 'ground', 'grass', 'snow', 'water'}


def f(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def path(pts, closed):
    n = len(pts)
    if n < 2:
        return ''
    P = pts + pts[:3] if closed else [pts[0]] + pts + [pts[-1]]
    segs = n if closed else n - 1
    d = [f'M{f(pts[0][0])} {f(pts[0][1])}']
    for i in range(segs):
        p0, p1, p2, p3 = (P[i - 1] if closed and i == 0 else P[i]), P[i + 1], P[i + 2], P[i + 3]
        if closed:
            p0, p1, p2, p3 = P[(i - 1) % n], P[i % n], P[(i + 1) % n], P[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d.append(f'C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}')
    if closed:
        d.append('Z')
    return ' '.join(d)


def build(spec):
    W, H = spec['W'], spec['H']
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
           f'  <rect x="0" y="0" width="{W}" height="{H}" fill="#fbfaf8"/>']
    for L in spec['layers']:
        kind = L[0]
        if kind == 'sky':
            continue
        if kind == 'text':
            (x, y), t = L[1], L[2]
            size = L[3] if len(L) > 3 else 24
            out.append(f'  <text x="{f(x)}" y="{f(y)}" font-family="Pretendard, \'Noto Sans KR\', \'Nanum Gothic\', sans-serif" '
                       f'font-weight="700" font-size="{size}" fill="#5a524a" text-anchor="middle" dominant-baseline="middle" '
                       f'paint-order="stroke" stroke="#fbfaf8" stroke-width="5">{t}</text>')
            continue
        out.append(f'  <path d="{path([list(p) for p in L[1]], kind in CLOSED)}" {STYLE[kind]}/>')
        if kind == 'arrow':
            import math
            (x1, y1), (x2, y2) = L[1][-2], L[1][-1]
            a = math.atan2(y2 - y1, x2 - x1)
            pts = [(x2 - 16 * math.cos(a - 0.45), y2 - 16 * math.sin(a - 0.45)), (x2, y2), (x2 - 16 * math.cos(a + 0.45), y2 - 16 * math.sin(a + 0.45))]
            out.append('  <path d="M' + ' L'.join(f'{f(px)} {f(py)}' for px, py in pts) + f'" {STYLE[kind]}/>')
    out.append('</svg>')
    return '\n'.join(out) + '\n'


def main():
    src = sys.argv[1]
    spec = json.load(open(src))
    name = os.path.splitext(os.path.basename(src))[0]
    dst = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(src))), f'{name}.svg')
    open(dst, 'w').write(build(spec))
    print('wrote', os.path.relpath(dst))


main()
