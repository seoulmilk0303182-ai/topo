"""Copernicus DEM GLO-30 타일에서 바위 주변 지형을 잘라 3D 보기용 JSON 으로 저장한다.

  python3 -I scripts/topo/terrain_crop.py <tile.tif> <lat> <lng> <out.json> [반폭 칸 수(동서) 50] [반높이 칸 수(남북) 40]

타일: https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N{lat}_00_E{lng}_00_DEM/...tif (1°×1°, 1초 격자)
원점 = 바위 정상, x 동쪽·z 남쪽 미터. 정상에서 60·120·180m 링의 고도를 방위별로 찍어 기슭 높이를 가늠할 수 있게 한다.
"""
import json, math, re, sys
import numpy as np
import tifffile

tif, lat, lng, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
C = int(sys.argv[5]) if len(sys.argv) > 5 else 50
R = int(sys.argv[6]) if len(sys.argv) > 6 else 40
m = re.search(r'N(\d+)_00_E(\d+)_00', tif)
lat0, lng0 = int(m.group(1)), int(m.group(2))
a = tifffile.imread(tif).astype(np.float32)
n = a.shape[0]
ri = (lat0 + 1 - lat) * n
ci = (lng - lng0) * a.shape[1]
r0 = int(round(ri)) - R
c0 = int(round(ci)) - C
sub = a[r0:r0 + 2 * R + 1, c0:c0 + 2 * C + 1]
assert sub.shape == (2 * R + 1, 2 * C + 1), '타일 가장자리 — 옆 타일이 필요'
dz = (1 / 3600) * 111320.0
dx = dz * math.cos(math.radians(lat))
x0 = (c0 - ci) * dx
z0 = (r0 - ri) * dz
json.dump({'source': 'Copernicus DEM GLO-30 (DSM)', 'summit': [lat, lng], 'rows': sub.shape[0], 'cols': sub.shape[1],
           'x0': round(x0, 1), 'z0': round(z0, 1), 'dx': round(dx, 2), 'dz': round(dz, 2), 'h': [int(round(v)) for v in sub.flatten()]},
          open(out, 'w'), separators=(',', ':'))
print(sub.shape, 'min', sub.min(), 'max', sub.max())


def samp(x, z):
    c = (x - x0) / dx
    r = (z - z0) / dz
    i, j = int(r), int(c)
    fr, fc = r - i, c - j
    return sub[i, j] * (1 - fr) * (1 - fc) + sub[i + 1, j] * fr * (1 - fc) + sub[i, j + 1] * (1 - fr) * fc + sub[i + 1, j + 1] * fr * fc


for az in range(0, 360, 30):
    print(az, [int(samp(d * math.sin(math.radians(az)), -d * math.cos(math.radians(az)))) for d in (0, 60, 120, 180, 240)])
