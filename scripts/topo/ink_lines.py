"""책 개념도 원본에서 바위 선을 '따서' 또렷한 펜 선화 배경으로 만든다.

  python3 -I scripts/topo/ink_lines.py <vol> <page> [out]   (out 생략 시 public/topos/bk{v}-{ppp}.webp 덮어씀)
  python3 -I scripts/topo/ink_lines.py all                    (흐린 선화 배경이던 그림 전부: 4654df9 에서 진하게 고쳤던 것)

photo_bg.py --line 은 원본 연필선의 '농도'를 옮겨서 원본이 연하면 결과도 흐리다.
여기서는 각 점이 주변 바탕(11px 안 가장 밝은 값)보다 얼마나 어두운지를 재서 크게 늘린다 → 연한 선도 펜 선처럼 진해진다.
루트 선·번호·등급(채도 높은 색)과 책에 그려진 루트 선 자리는 지운다(사이트가 그 위에 다시 그림).
초록 숲은 옅은 초록 면으로 남기고, 자잘한 점은 버린다. crop·비율은 사이트와 같아 루트 좌표는 그대로다.

글씨: data/bg-labels.json {"bk1-106": [{"t": "귀바위", "b": [x0, y0, x1, y1]}, ...]} (b 는 그림 대비 0~1).
그 칸의 손글씨·인쇄 글씨를 지우고 t 를 깔끔한 글꼴로 다시 쓴다. t 가 빈 문자열이면 지우기만 (책 제목 등).
"""
import json, os, subprocess, sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BOOK = '/tmp/claude-0/-home-user/825d15a1-9258-529a-8592-45da5ad0f0e0/scratchpad/book'
W = 1400
PAPER = np.array([248, 249, 250], np.float32)   # BGR
INK = np.array([70, 78, 86], np.float32)
FOREST = np.array([208, 228, 214], np.float32)
FONT = '/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf'
TEXT = (52, 47, 42)      # RGB
LABELS = os.path.join(ROOT, 'data', 'bg-labels.json')


def labels_for(name):
    if not os.path.exists(LABELS):
        return []
    return json.load(open(LABELS)).get(name, [])


def entries():
    s = open(f'{ROOT}/src/data/book/generated.ts').read()
    k = 'BOOK_ENTRIES: BookEntry[] = '
    return json.loads(s[s.index(k) + len(k):].rstrip().rstrip(';'))


def source(es, v, p):
    for e in es:
        if e['page']['vol'] == v and e['page']['page'] == p and e['page'].get('img', '').endswith(f'bk{v}-{p:03d}.webp'):
            rot = int(json.load(open(f'{ROOT}/data/book-raw/v{v}_p{p:03d}.json')).get('rot', 180)) % 360
            im = cv2.imread(f'{BOOK}/v{v}/p{p:03d}.jpeg', cv2.IMREAD_COLOR)
            # PIL rotate(rot) 은 반시계 방향
            im = {0: im, 90: cv2.rotate(im, cv2.ROTATE_90_COUNTERCLOCKWISE), 180: cv2.rotate(im, cv2.ROTATE_180),
                  270: cv2.rotate(im, cv2.ROTATE_90_CLOCKWISE)}[rot]
            x0, y0, x1, y1 = e['page']['crop']
            ih, iw = im.shape[:2]
            im = im[int(y0 / 100 * ih):int(y1 / 100 * ih), int(x0 / 100 * iw):int(x1 / 100 * iw)]
            h = round(W * im.shape[0] / im.shape[1])
            im = cv2.resize(im, (W, h), interpolation=cv2.INTER_CUBIC)
            routes = np.zeros((h, W), np.uint8)
            for r in e['page'].get('routes', []):
                pts = [(int((q[0] - x0) / (x1 - x0) * W), int((q[1] - y0) / (y1 - y0) * h)) for q in r.get('pts') or []]
                if len(pts) > 1:
                    cv2.polylines(routes, [np.array(pts, np.int32)], False, 255, 13)
            return im, routes
    return None


def ink(img, routes, labels=()):
    h, w = img.shape[:2]
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    hue, sat, val = (hsv[:, :, i].astype(np.int16) for i in range(3))
    green = ((hue > 28) & (hue < 85) & (sat > 35) & (val > 90)).astype(np.uint8) * 255
    green = cv2.morphologyEx(green, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    green = cv2.morphologyEx(green, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(green)
    big = np.zeros(n, bool); big[1:] = st[1:, 4] > 0.001 * w * h
    forest = cv2.GaussianBlur(big[lab].astype(np.float32), (0, 0), 2)
    colored = ((sat > 55) & (val > 60)).astype(np.uint8) * 255
    erase = cv2.dilate(colored, np.ones((5, 5), np.uint8)) | routes
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    k = 15
    bg = cv2.GaussianBlur(cv2.dilate(g, np.ones((k, k), np.uint8)), (0, 0), 7)
    d = np.clip(bg - g, 0, 255)
    d = cv2.GaussianBlur(d, (0, 0), 0.6)
    d[erase > 0] = 0
    d[big[lab]] *= 0.5
    # 자잘한 점(종이 결·압축 얼룩) 버리기
    m = (d > 6).astype(np.uint8)
    n, lab2, st2, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    ok = (np.maximum(st2[:, 2], st2[:, 3]) >= 9) & (st2[:, 4] >= 14)
    ok[0] = False
    d[~ok[lab2]] = 0
    a = np.clip((d - 3) / 13, 0, 1) ** 0.8
    # 짧은 획(빗금·결)은 옅게 → 윤곽·크랙이 먼저 보이고 위에 그리는 루트 선과 다투지 않게
    ext = np.maximum(st2[:, 2], st2[:, 3]) / max(w, h)
    wt = np.clip((ext - 0.012) / 0.03, 0, 1) * 0.55 + 0.45
    a *= wt[lab2]
    boxes = []
    for L in labels:
        x0, y0, x1, y1 = L['b']
        bx = [int(x0 * w) - 3, int(y0 * h) - 3, int(x1 * w) + 3, int(y1 * h) + 3]
        a[max(0, bx[1]):bx[3], max(0, bx[0]):bx[2]] = 0
        boxes.append((bx, L['t']))
    fa = (forest * 0.85)[:, :, None]
    out = PAPER[None, None, :] * (1 - fa) + FOREST[None, None, :] * fa
    out = out * (1 - a[:, :, None]) + INK[None, None, :] * a[:, :, None]
    out = out.astype(np.uint8)
    if any(t for _, t in boxes):
        im = Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))
        dr = ImageDraw.Draw(im)
        hs = sorted(y1 - y0 - 6 for (x0, y0, x1, y1), t in boxes if t)
        med = hs[len(hs) // 2]
        for (x0, y0, x1, y1), t in boxes:
            if not t:
                continue
            bh, bw = y1 - y0 - 6, x1 - x0 - 6
            # 한 그림 안에서는 글자 크기를 고르게 (OCR 칸 높이 들쭉날쭉)
            size = max(14, int(min(max(bh, med * 0.9), med * 1.25) * 0.8))
            f = ImageFont.truetype(FONT, size)
            tw = dr.textlength(t, font=f)
            if tw > bw * 1.2:
                size = max(11, int(size * bw * 1.2 / tw)); f = ImageFont.truetype(FONT, size)
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            dr.text((cx, cy), t, font=f, fill=TEXT, anchor='mm', stroke_width=max(2, size // 8), stroke_fill=(250, 249, 248))
        out = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)
    return out


def targets():
    fs = subprocess.run(['git', '-C', ROOT, 'show', '--name-only', '--format=', '4654df9', '--', 'public/topos'],
                        capture_output=True, text=True, check=True).stdout.split()
    out = []
    for f in fs:
        name = os.path.basename(f)[:-5]
        if name.startswith('bk') and len(name) == 7 and name[4:].isdigit():
            out.append((int(name[2]), int(name[4:]), f'{ROOT}/{f}'))
    return out


if __name__ == '__main__':
    es = entries()
    if sys.argv[1] == 'all':
        for v, p, f in targets():
            src = source(es, v, p)
            if src is None:
                print('skip', f); continue
            cv2.imwrite(f, ink(*src, labels_for(f'bk{v}-{p:03d}')), [cv2.IMWRITE_WEBP_QUALITY, 82])
            print('ok', os.path.basename(f))
    else:
        v, p = int(sys.argv[1]), int(sys.argv[2])
        dst = sys.argv[3] if len(sys.argv) > 3 else f'{ROOT}/public/topos/bk{v}-{p:03d}.webp'
        out = ink(*source(es, v, p), labels_for(f'bk{v}-{p:03d}'))
        cv2.imwrite(dst, out, [cv2.IMWRITE_WEBP_QUALITY, 82] if dst.endswith('.webp') else [])
        print(dst, out.shape)
