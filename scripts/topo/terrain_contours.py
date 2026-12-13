"""국토지리정보원 1:1000·1:5000 수치지형도(SHP) 등고선·표고점으로 바위 주변 고해상도 지형을 만든다.

  python3 -I scripts/topo/terrain_contours.py <도엽 폴더들의 상위 폴더> <정상 X> <정상 Y> <out.json> [반폭 m 1000] [격자 m 5] [빈 곳 채울 30m 지형 json]

- 도엽 폴더마다 N?L_F0010000(등고선, '등고수치'), N?P_F0020000(표고점, '수치'), N?L_A0020000(도로·산길) 을 읽는다
  (1:1000 은 N1…, 1:5000 은 다른 접두어 — 접두어는 가리지 않는다).
- 좌표는 기본 EPSG:5186(중부원점). 동쪽(설악 등, 128°E 넘는 곳)은 동부원점이라 환경변수 CRS=5187 로 준다. 정상 X·Y 도 같은 좌표로 준다.
- 환경변수 MAP 에 축척 표기(예: 1:5000)를 주면 source 글에 쓴다. 원점 = 정상, x 동쪽·z 남쪽 미터.
- 보간: 이웃한 두 등고선까지의 거리 비율로 높이를 정한다(등고선 사이를 고르게 잇는다).
  등고선 밖(봉우리 꼭대기 등)은 표고점까지 넣은 삼각망 선형 보간.
- 받은 도엽 밖(빈 곳)은 기존 30m 지형(terrain_crop.py 결과, 원점이 같은 정상)으로 채우고 경계를 부드럽게 섞는다.
- 높이는 0.1m 단위 Uint16 을 base64 로 담는다 (hb64, 값 = 높이×10).
"""
import base64, glob, json, math, os, sys
import numpy as np
import shapefile
from scipy.interpolate import griddata
from scipy.ndimage import distance_transform_edt, gaussian_filter
from pyproj import Transformer

root, SX, SY, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
HALF = float(sys.argv[5]) if len(sys.argv) > 5 else 1000.0
G = float(sys.argv[6]) if len(sys.argv) > 6 else 5.0
FALLBACK = sys.argv[7] if len(sys.argv) > 7 else None

lines, spots, trails, boxes = [], [], [], []
for d in sorted(glob.glob(os.path.join(root, '*'))):
    def layer(code):
        g = sorted(glob.glob(os.path.join(d, f'N?{code}.shp')) + glob.glob(os.path.join(d, f'N?{code}.SHP')))
        return g[0] if g else ''

    f = layer('L_F0010000')
    if f:
        r = shapefile.Reader(f, encoding='cp949')
        boxes.append(r.bbox)
        k = [x[0] for x in r.fields[1:]].index('등고수치')
        for s, rec in zip(r.shapes(), r.records()):
            for a, b in zip(s.parts, list(s.parts[1:]) + [len(s.points)]):
                lines.append((float(rec[k]), np.array(s.points[a:b])))
    f = layer('P_F0020000')
    if f:
        r = shapefile.Reader(f, encoding='cp949')
        for s, rec in zip(r.shapes(), r.records()):
            spots.append((s.points[0][0], s.points[0][1], float(rec[0])))
    f = layer('L_A0020000')
    if f:
        r = shapefile.Reader(f, encoding='cp949')
        names = [x[0] for x in r.fields[1:]]
        for s, rec in zip(r.shapes(), r.records()):
            kind = rec[names.index('도로구분')] if '도로구분' in names else ''
            for a, b in zip(s.parts, list(s.parts[1:]) + [len(s.points)]):
                trails.append((kind, np.array(s.points[a:b])))
print('등고선', len(lines), '표고점', len(spots), '도로·산길', len(trails))

n = int(round(2 * HALF / G)) + 1
xs = SX - HALF + np.arange(n) * G  # 동쪽으로
ys = SY + HALF - np.arange(n) * G  # 북→남 (행 = 남쪽으로)
X, Y = np.meshgrid(xs, ys)

# 1) 등고선을 촘촘히 점으로 (격자 1/4 간격)
pts, vals = [], []
for h, p in lines:
    for a, b in zip(p[:-1], p[1:]):
        L = math.hypot(*(b - a))
        k = max(1, int(L / (G / 4)))
        t = np.arange(k) / k
        seg = a + (b - a) * t[:, None]
        pts.append(seg)
        vals.append(np.full(k, h))
    pts.append(p[-1:])
    vals.append([h])
P = np.vstack(pts)
V = np.concatenate([np.asarray(v, float) for v in vals])
m = (abs(P[:, 0] - SX) < HALF + 150) & (abs(P[:, 1] - SY) < HALF + 150)
P, V = P[m], V[m]
S = np.array([s for s in spots if abs(s[0] - SX) < HALF + 150 and abs(s[1] - SY) < HALF + 150])

# 표고점 검사: 등고선만으로 보간한 값과 2칸(10m) 넘게 다르면 오기로 보고 뺀다
# (봉우리 꼭대기 표고점은 맨 위 등고선보다 5m 안쪽으로만 높다)
if len(S):
    step0 = np.median(np.diff(np.unique(V)))
    chk = griddata(P, V, S[:, :2], method='linear')
    bad = ~np.isnan(chk) & (np.abs(S[:, 2] - chk) > 2 * step0)
    for (x, y, h), c in zip(S[bad], chk[bad]):
        print(f'표고점 제외: {h:.2f}m (등고선 보간 {c:.1f}m) at x{x - SX:+.0f} z{SY - y:+.0f}')
    S = S[~bad]

# 2) 대략값: 삼각망 선형 (표고점 포함)
allp = np.vstack([P, S[:, :2]]) if len(S) else P
allv = np.concatenate([V, S[:, 2]]) if len(S) else V
est = griddata(allp, allv, (X, Y), method='linear')
near = griddata(allp, allv, (X, Y), method='nearest')
est = np.where(np.isnan(est), near, est)

# 3) 이웃 등고선 거리 비율 보간
ci = np.clip(np.round((P[:, 0] - xs[0]) / G).astype(int), 0, n - 1)
ri = np.clip(np.round((ys[0] - P[:, 1]) / G).astype(int), 0, n - 1)
levels = np.unique(V)
step = np.median(np.diff(levels))
dist = {}
for L in levels:
    mask = np.ones((n, n), bool)
    sel = V == L
    mask[ri[sel], ci[sel]] = False
    dist[L] = distance_transform_edt(mask) * G
lo = np.floor(est / step) * step
hi = lo + step
H = est.copy()
INF = 1e9
for L in levels:
    a = (lo == L)
    if not a.any():
        continue
    dlo = dist[L][a]
    dhi = dist[L + step][a] if (L + step) in dist else np.full(a.sum(), INF)
    ok = (dlo < 80) & (dhi < 80)
    h = L + step * dlo / np.maximum(dlo + dhi, 1e-6)
    H[a] = np.where(ok, h, est[a])
# 표고점 둘레는 표고점 값에 맞춘다 (봉우리 꼭대기)
for x, y, h in S:
    d = np.hypot(X - x, Y - y)
    w = np.clip(1 - d / (3 * G), 0, 1)
    H = H * (1 - w) + h * w
H = gaussian_filter(H, 0.6)
# 받은 도엽 밖은 30m 지형으로
if FALLBACK:
    fb = json.load(open(FALLBACK))
    fh = np.array(fb['h'], float).reshape(fb['rows'], fb['cols'])
    lx, lz = X - SX, SY - Y
    c = np.clip((lx - fb['x0']) / fb['dx'], 0, fb['cols'] - 1.001)
    r = np.clip((lz - fb['z0']) / fb['dz'], 0, fb['rows'] - 1.001)
    i, j = r.astype(int), c.astype(int)
    fr, fc = r - i, c - j
    F = fh[i, j] * (1 - fr) * (1 - fc) + fh[i + 1, j] * fr * (1 - fc) + fh[i, j + 1] * (1 - fr) * fc + fh[i + 1, j + 1] * fr * fc
    inside = np.zeros((n, n), bool)
    for x0, y0, x1, y1 in boxes:
        inside |= (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
    d_out = distance_transform_edt(inside) * G  # 도엽 경계에서 안쪽으로의 거리
    w = np.clip(d_out / 60, 0, 1)
    w = w * w * (3 - 2 * w)
    H = H * w + F * (1 - w)
    print('빈 곳 채움', round(float((~inside).mean()) * 100, 1), '%')
print('격자', n, 'x', n, '최저', round(float(H.min()), 1), '최고', round(float(H.max()), 1))
q = np.clip(np.round(H * 10), 0, 65535).astype('<u2')

CRS = int(os.environ.get('CRS', '5186'))
to_ll = Transformer.from_crs(CRS, 4326, always_xy=True)
lng, lat = to_ll.transform(SX, SY)
tr = []
for kind, p in trails:
    if not ((abs(p[:, 0] - SX) < HALF) & (abs(p[:, 1] - SY) < HALF)).any():
        continue
    tr.append({'k': kind, 'p': [[round(x - SX, 1), round(SY - y, 1)] for x, y in p]})
json.dump({
    'source': f"국토지리정보원 {os.environ.get('MAP', '1:1000')} 수치지형도 등고선·표고점에서 생성",
    'summit': [round(lat, 6), round(lng, 6)],
    'rows': n, 'cols': n,
    'x0': -HALF, 'z0': -HALF, 'dx': G, 'dz': G,
    'hb64': base64.b64encode(q.tobytes()).decode(),
    'trails': tr,
}, open(out, 'w'), separators=(',', ':'))
np.save(out + '.npy', H)
print('저장', out, os.path.getsize(out) // 1024, 'KB', '산길', len(tr))
