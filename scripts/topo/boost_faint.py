"""이미 만든 선화 배경(photo_bg.py --line) 중 너무 옅은 것을 진하게 고친다.

  python3 -I scripts/topo/boost_faint.py [--dry]

밝기 표준편차가 작은(거의 하얀) public/topos/*.webp 만 대상. --line 출력은
out = ink + (light - ink) * t 이므로 t 를 되살려 photo_bg.py 와 같은 방식으로 늘린다.
"""
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LIGHT = np.array([249, 248, 246], np.float32)  # RGB (photo_bg 는 BGR 로 246,248,249)
INK_OLD = np.array([160, 152, 140], np.float32)
INK_NEW = np.array([136, 128, 118], np.float32)
dry = '--dry' in sys.argv
redrawn = {os.path.basename(f)[:-4] for f in glob.glob(f'{ROOT}/data/redraw/*.svg')}
for f in sorted(glob.glob(f'{ROOT}/public/topos/*.webp')):
    name = os.path.basename(f)[:-5]
    if name in redrawn:
        continue
    im = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    lum = im.mean(axis=2)
    if lum.std() >= 9 or lum.mean() < 235:
        continue
    t = np.clip(((im - INK_OLD) / (LIGHT - INK_OLD)).mean(axis=2), 0, 1)
    # 압축 얼룩이 같이 진해지지 않게: 살짝 흐리고, 바탕 수준(하위 80%)은 0으로 깎는다
    d = 1 - np.asarray(Image.fromarray((t * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32) / 255
    n0 = float(np.percentile(d, 80))
    p = max(float(np.percentile(d, 99.5)), n0 + 0.08)
    t2 = 1 - np.clip((d - n0) / (p - n0), 0, 1) ** 0.85
    out = INK_NEW[None, None, :] + (LIGHT - INK_NEW)[None, None, :] * t2[:, :, None]
    print(f'{name}: std {lum.std():.1f} -> {out.mean(axis=2).std():.1f}')
    if not dry:
        Image.fromarray(out.astype(np.uint8)).save(f, quality=80)
