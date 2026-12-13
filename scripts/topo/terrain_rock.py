"""Sentinel-2 위성영상(10m)의 식생지수(NDVI)로 바위·숲을 나눠 지형 JSON 에 넣는다.

  python3 -I scripts/topo/terrain_rock.py <terrain.json> <정상 X> <정상 Y> <Sentinel-2 L2A COG 폴더 URL> <날짜 표기> [임상도 shp ...]

- 지형 JSON 은 terrain_contours.py 결과 (원점 = 정상, EPSG:5186 의 정상 X·Y 를 같이 준다. 동부원점이면 환경변수 CRS=5187).
- COG 폴더 예: https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/52/S/CG/2025/7/S2C_52SCG_20250710_0_L2A/
  (Earth Search STAC 에서 구름 적은 여름 장면을 고른다 — 잎이 무성해야 바위와 숲이 잘 갈림)
- 임상도(산림청 1:5000, SHP, EPSG:5179)를 주면 '제지'(숲이 아닌 땅) 면을 바위 지역 경계로 쓴다.
  제지 안: 위성영상이 맨바위면 바위, 식생이 보이면 '나무가 드문드문 선 바위'(0.55).
  제지 밖: 숲 (위성영상이 아주 강하게 맨땅인 곳만 조금 — 건물·주차장 등). 임상도 범위 밖은 위성영상만.
- 결과: 'rock' = {rows, cols, d(격자 m), b64(Uint8, 0 숲 ~ 255 맨바위)} — 지형과 같은 원점·범위.
  임상도가 있으면 지형과 같은 5m 격자, 없으면 10m.
"""
import base64, json, os, sys
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT

CRS = int(os.environ.get('CRS', '5186'))
path, SX, SY, base, date = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4].rstrip('/') + '/', sys.argv[5]
t = json.load(open(path))
shps = sys.argv[6:]
D = t['dx'] if shps else 10.0
half = -t['x0']
n = int(round(2 * half / D)) + 1
tr = from_origin(SX - half - D / 2, SY + half + D / 2, D, D)
band = {}
for b in ['B04', 'B08']:
    with rasterio.open(base + b + '.tif') as src, WarpedVRT(src, crs=f'EPSG:{CRS}', transform=tr, width=n, height=n, resampling=Resampling.bilinear) as v:
        band[b] = v.read(1).astype(np.float32)
ndvi = (band['B08'] - band['B04']) / np.maximum(band['B08'] + band['B04'], 1)
# 0.25 이하 맨바위, 0.6 이상 숲
sat = np.clip((0.6 - ndvi) / 0.35, 0, 1)
rock = sat
src_note = f'Copernicus Sentinel-2 ({date}) NDVI'
if shps:
    import shapefile
    from PIL import Image, ImageDraw
    from pyproj import Transformer
    to = Transformer.from_crs(5179, CRS, always_xy=True)
    SC = 4  # 4배로 그려 줄여서 경계를 부드럽게
    jeji = Image.new('L', (n * SC, n * SC), 0)
    cov = Image.new('L', (n * SC, n * SC), 0)
    dj, dc = ImageDraw.Draw(jeji), ImageDraw.Draw(cov)
    for f in shps:
        r = shapefile.Reader(f, encoding='cp949')
        for sh, rec in zip(r.shapes(), r.records()):
            parts = list(sh.parts) + [len(sh.points)]
            for k, (a, b) in enumerate(zip(parts[:-1], parts[1:])):
                xs, ys = to.transform(*np.array(sh.points[a:b]).T)
                poly = [((x - SX + half) / D * SC + SC / 2, (SY + half - y) / D * SC + SC / 2) for x, y in zip(xs, ys)]
                # 범위는 바깥 고리만 (구멍 자리는 다른 면이 채운다). 제지는 첫 고리 바깥, 나머지 구멍
                if k == 0:
                    dc.polygon(poly, fill=255)
                if rec['KOFTR_NM'] == '제지' or rec['FRTP_NM'] == '무립목지/비산림':
                    dj.polygon(poly, fill=255 if k == 0 else 0)
    J = np.asarray(jeji.resize((n, n), Image.BILINEAR), np.float32) / 255
    C = np.asarray(cov.resize((n, n), Image.BILINEAR), np.float32) / 255
    inside = J * (0.55 + 0.45 * np.clip((sat - 0.2) / 0.6, 0, 1)) + (1 - J) * 0.6 * np.clip((sat - 0.7) / 0.3, 0, 1)
    rock = C * inside + (1 - C) * sat
    src_note = f'산림청 1:5000 임상도(제지) + {src_note}'
    print('임상도 범위', round(float((C > 0.5).mean()) * 100, 1), '%', '제지', round(float((J > 0.5).mean()) * 100, 1), '%')
q = np.round(rock * 255).astype(np.uint8)
t['rock'] = {'rows': n, 'cols': n, 'd': D, 'b64': base64.b64encode(q.tobytes()).decode()}
t['rockSource'] = src_note
json.dump(t, open(path, 'w'), separators=(',', ':'))
print('바위 비율', round(float((rock > 0.5).mean()) * 100, 1), '%', '격자', n, D, 'm')
