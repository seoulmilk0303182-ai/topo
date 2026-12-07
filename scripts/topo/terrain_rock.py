"""Sentinel-2 위성영상(10m)의 식생지수(NDVI)로 바위·숲을 나눠 지형 JSON 에 넣는다.

  python3 -I scripts/topo/terrain_rock.py <terrain.json> <정상 X> <정상 Y> <Sentinel-2 L2A COG 폴더 URL> <날짜 표기>

- 지형 JSON 은 terrain_contours.py 결과 (원점 = 정상, EPSG:5186 의 정상 X·Y 를 같이 준다).
- COG 폴더 예: https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/52/S/CG/2025/7/S2C_52SCG_20250710_0_L2A/
  (Earth Search STAC 에서 구름 적은 여름 장면을 고른다 — 잎이 무성해야 바위와 숲이 잘 갈림)
- 결과: 'rock' = {rows, cols, d(격자 m), b64(Uint8, 0 숲 ~ 255 맨바위)} — 10m 격자, 지형과 같은 원점·범위.
"""
import base64, json, sys
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT

path, SX, SY, base, date = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4].rstrip('/') + '/', sys.argv[5]
t = json.load(open(path))
D = 10.0
half = -t['x0']
n = int(round(2 * half / D)) + 1
tr = from_origin(SX - half - D / 2, SY + half + D / 2, D, D)
band = {}
for b in ['B04', 'B08']:
    with rasterio.open(base + b + '.tif') as src, WarpedVRT(src, crs='EPSG:5186', transform=tr, width=n, height=n, resampling=Resampling.bilinear) as v:
        band[b] = v.read(1).astype(np.float32)
ndvi = (band['B08'] - band['B04']) / np.maximum(band['B08'] + band['B04'], 1)
# 0.25 이하 맨바위, 0.6 이상 숲
rock = np.clip((0.6 - ndvi) / 0.35, 0, 1)
q = np.round(rock * 255).astype(np.uint8)
t['rock'] = {'rows': n, 'cols': n, 'd': D, 'b64': base64.b64encode(q.tobytes()).decode()}
t['rockSource'] = f'Copernicus Sentinel-2 ({date}) NDVI'
json.dump(t, open(path, 'w'), separators=(',', ':'))
print('바위 비율', round(float((rock > 0.5).mean()) * 100, 1), '%', '격자', n)
