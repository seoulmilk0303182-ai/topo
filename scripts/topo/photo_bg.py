"""
사진·그림 개념도 → 가독성 높은 옅은 바위 선화 배경.

  python3 photo_bg.py <입력> <출력.webp> [x0 y0 x1 y1 (0~1 crop)] [--keep-dark]

1) 원본에 그려진 루트 선·번호(채도 높은 빨강/노랑/초록/파랑 등)를 지우고 주변으로 메움(inpaint)
2) 연필 스케치(닷지) 방식으로 바위 윤곽·크랙만 남김
3) 옅은 베이지 팔레트로 낮춰, 위에 그리는 루트 선이 잘 보이게 함
"""
import sys
import cv2
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
args = [a for a in sys.argv[3:] if not a.startswith('--')]
keep_dark = '--keep-dark' in sys.argv or '--line' in sys.argv
rock_mode = '--rock' in sys.argv  # 안내판 그림: 밝은 회색 바위 면만 뽑아 깔끔한 실루엣으로
img = cv2.imread(src, cv2.IMREAD_COLOR)
h, w = img.shape[:2]
if len(args) == 4:
    x0, y0, x1, y1 = map(float, args)
    img = img[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)]
h, w = img.shape[:2]
scale = 1100 / max(w, h)
if scale > 1:
    img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_CUBIC)
h, w = img.shape[:2]

# 1) 그려진 선·글자 제거
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
sat = hsv[:, :, 1]
val = hsv[:, :, 2]
sat_th = 90 if ('--rock' in sys.argv or '--line' in sys.argv) else 165
mask = ((sat > sat_th) & (val > 80)).astype(np.uint8) * 255
if not keep_dark:
    # 아주 진한 가는 선(검정 펜 선)도 지움 — 넓은 그림자는 남김
    dark = (val < 60).astype(np.uint8) * 255
    opened = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
    mask |= cv2.subtract(dark, opened)
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=1)
clean = cv2.inpaint(img, mask, 5, cv2.INPAINT_TELEA)

if '--line' in sys.argv:
    # 선화(손그림) 개념도: 빨간 루트(인페인트로 제거)·작은 글자를 지우고 나머지 선을 옅게
    g = cv2.cvtColor(clean, cv2.COLOR_BGR2GRAY)
    ink_m = (g < 175).astype(np.uint8) * 255
    n, lab, stats, _ = cv2.connectedComponentsWithStats(ink_m, connectivity=8)
    small = np.zeros_like(ink_m)
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        if max(bw, bh) < 0.035 * max(w, h):
            small[lab == i] = 255
    g2 = g.copy(); g2[cv2.dilate(small, np.ones((3, 3), np.uint8)) > 0] = 255
    t = g2.astype(np.float32) / 255.0
    # 연필선이 옅은 쪽은 거의 하얗게 사라지므로, 가장 진한 선(상위 0.5%)이 충분히 보이도록 늘린다
    d = 1 - t
    p = max(float(np.percentile(d, 99.5)), 0.08)
    t = 1 - np.clip(d / p, 0, 1) ** 0.85
    light = np.array([246, 248, 249], np.float32); ink = np.array([118, 128, 136], np.float32)
    out = (ink[None, None, :] + (light - ink)[None, None, :] * t[:, :, None]).astype(np.uint8)
    cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 80])
    print(dst, w, h, round(w / h, 4))
    sys.exit(0)

if rock_mode:
    g = cv2.cvtColor(clean, cv2.COLOR_BGR2GRAY)
    s2 = cv2.cvtColor(clean, cv2.COLOR_BGR2HSV)[:, :, 1]
    k = max(5, int(min(w, h) / 120) | 1)
    m = ((g > 150) & (g < 226) & (s2 < 45)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k * 2 + 1, k * 2 + 1)))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k * 3, k * 3)))
    # 바위 면(밝은 회색) + 바위 그림자 면(중간 회색)을 합쳐 실루엣
    mid = ((g > 85) & (g <= 150) & (s2 < 50)).astype(np.uint8) * 255
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cs = [c for c in cs if cv2.contourArea(c) > 0.03 * w * h]
    out = np.full((h, w, 3), (248, 250, 251), np.uint8)
    rock = np.zeros((h, w), np.uint8)
    for c in cs:
        c = cv2.approxPolyDP(c, 2.5, True)
        cv2.drawContours(rock, [c], -1, 255, -1)
    # 바위 안쪽 어두운 면(그림자 면)
    shade = cv2.bitwise_and(cv2.morphologyEx(mid, cv2.MORPH_OPEN, np.ones((k, k), np.uint8)), cv2.erode(rock, np.ones((3, 3), np.uint8)))
    out[rock > 0] = (225, 231, 235)
    out[shade > 0] = (208, 216, 221)
    for c in cs:
        c = cv2.approxPolyDP(c, 2.5, True)
        cv2.polylines(out, [c], True, (150, 162, 170), 2, cv2.LINE_AA)
    sc, _ = cv2.findContours(shade, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    for c in sc:
        if cv2.contourArea(c) > 0.001 * w * h:
            cv2.polylines(out, [cv2.approxPolyDP(c, 2.5, True)], True, (185, 194, 200), 1, cv2.LINE_AA)
    cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 80])
    print(dst, w, h, round(w / h, 4))
    sys.exit(0)

if '--sketch' in sys.argv:
    # 사진 → 일러스트풍: 평평한 명암 면 몇 단계 + 또렷한 윤곽선만 (뿌연 사진 질감 제거)
    sm = cv2.pyrMeanShiftFiltering(clean, 12, 28)
    g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
    g = cv2.medianBlur(g, max(5, int(max(w, h) / 160) | 1))
    g = cv2.bilateralFilter(g, 9, 30, 9)
    # 명암 4단계 (분위수 기준)
    gb = cv2.GaussianBlur(g, (0, 0), max(w, h) / 300)
    qs = np.percentile(gb, [28, 62, 88])
    lv = np.digitize(gb, qs).astype(np.uint8)     # 0(어두움)~3(밝음: 하늘·밝은 면)
    k = max(7, int(max(w, h) / 80) | 1)
    lv = cv2.medianBlur(lv, k)
    pal = np.array([[200, 208, 214], [217, 224, 229], [231, 236, 239], [246, 248, 249]], np.uint8)  # BGR
    out = pal[lv]
    # 윤곽선: 면 경계 + 강한 에지
    med = float(np.median(g))
    e = cv2.Canny(g, int(max(10, 0.5 * med)), int(min(255, 1.1 * med)))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(e, connectivity=8)
    keep = np.zeros_like(e)
    minlen = 0.045 * max(w, h)
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        if max(bw, bh) >= minlen:
            keep[lab == i] = 255
    # 면 경계(명암 단계가 바뀌는 곳)도 옅은 선으로
    bd = cv2.morphologyEx(lv, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
    keep = np.maximum(keep, (bd > 0).astype(np.uint8) * 80)
    line = cv2.GaussianBlur(keep, (0, 0), 0.7).astype(np.float32) / 255.0
    ink = np.array([128, 140, 150], np.float32)
    o = out.astype(np.float32)
    o = o * (1 - 0.85 * line[:, :, None]) + ink[None, None, :] * (0.85 * line[:, :, None])
    cv2.imwrite(dst, o.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 80])
    print(dst, w, h, round(w / h, 4))
    sys.exit(0)

# 2) 사진: 그려진 선을 지운 실제 사진을 흑백으로 옅게 (위에 그릴 루트 선이 잘 보이도록 명암 폭을 크게 줄임)
gray = cv2.cvtColor(clean, cv2.COLOR_BGR2GRAY)
mk = max(5, int(max(w, h) / 55) | 1)
gray = cv2.medianBlur(gray, mk)          # 그려진 선·점선·인페인트 자국을 지우고 큰 바위 덩어리만 남김
gray = cv2.bilateralFilter(gray, 9, 40, 9)
clahe = cv2.createCLAHE(clipLimit=1.6, tileGridSize=(6, 6))
gray = clahe.apply(gray).astype(np.float32) / 255.0
lum = 0.66 + 0.30 * gray          # 0.66 ~ 0.96 사이로만
light = np.array([243, 246, 248], np.float32); ink = np.array([150, 160, 168], np.float32)
t = (lum - 0.66) / 0.30
out = (ink[None, None, :] + (light - ink)[None, None, :] * t[:, :, None]).astype(np.uint8)
cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 74])
print(dst, w, h, round(w / h, 4))
sys.exit(0)
# 2) 스케치
gray = cv2.cvtColor(clean, cv2.COLOR_BGR2GRAY)
gray = cv2.bilateralFilter(gray, 9, 40, 9)
inv = 255 - gray
blur = cv2.GaussianBlur(inv, (0, 0), sigmaX=max(w, h) / 90)
sketch = cv2.divide(gray, 255 - blur, scale=256)
sketch = np.clip(sketch, 0, 255).astype(np.float32) / 255.0
# 대비를 줄이고 선만 남김
sketch = np.clip((sketch - 0.55) / 0.45, 0, 1) ** 1.4
# 음영도 아주 옅게 섞음 (바위 덩어리감)
tone = cv2.GaussianBlur(gray, (0, 0), sigmaX=max(w, h) / 60).astype(np.float32) / 255.0
lum = 0.82 * sketch + 0.18 * tone

# 3) 팔레트: 밝은 곳 #f7f5f1, 선 #9b9286
light = np.array([241, 245, 247], np.float32)  # BGR
ink = np.array([134, 146, 155], np.float32)
out = ink[None, None, :] + (light - ink)[None, None, :] * lum[:, :, None]
out = cv2.GaussianBlur(out.astype(np.uint8), (0, 0), 0.6)
cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 72])
print(dst, out.shape[1], out.shape[0], round(out.shape[1] / out.shape[0], 4))
