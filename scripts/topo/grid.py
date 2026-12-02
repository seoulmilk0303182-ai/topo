"""루트 좌표를 읽기 위한 격자 겹친 이미지 (조사용). python3 grid.py <입력> <출력.png> [x0 y0 x1 y1]"""
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGB')
if len(sys.argv) >= 7:
    W, H = im.size
    x0, y0, x1, y1 = map(float, sys.argv[3:7])
    im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
s = 1400 / max(im.size)
im = im.resize((int(im.width * s), int(im.height * s)))
d = ImageDraw.Draw(im)
for i in range(1, 20):
    x = im.width * i / 20; y = im.height * i / 20
    c = (0, 160, 255) if i % 2 == 0 else (120, 200, 255)
    d.line([(x, 0), (x, im.height)], fill=c, width=1)
    d.line([(0, y), (im.width, y)], fill=c, width=1)
    if i % 2 == 0:
        d.text((x + 2, 2), f'{i*5}', fill=(0, 90, 200)); d.text((2, y + 2), f'{i*5}', fill=(0, 90, 200))
im.save(sys.argv[2])
