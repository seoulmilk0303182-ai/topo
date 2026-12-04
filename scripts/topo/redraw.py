"""
책 사진 개념도의 배경을 손으로 다시 그린 벡터(SVG)로 바꾸는 도구.

  python3 -I scripts/topo/redraw.py prep <vol> <page> <outdir>
      → <outdir>/base.png      : 사이트에 쓰는 것과 같은 영역(돌린 쪽 + crop)을 잘라낸 원본
        <outdir>/base_grid.png : 같은 그림에 10% 눈금 (좌표 읽기용)
        <outdir>/info.json     : 그림 크기(W,H)와 루트 선(pts, 그림 좌표로 변환)
  python3 -I scripts/topo/redraw.py check <vol> <page> <outdir> <drawing.svg>
      → <outdir>/render.png    : SVG 를 그림 크기로 렌더링 + 루트 선을 얹은 것
        <outdir>/overlay.png   : 원본 위에 렌더링을 반투명으로 겹친 것 (윤곽이 맞는지 확인)
  python3 -I scripts/topo/redraw.py install <vol> <page> <drawing.svg>
      → public/topos/bk{v}-{ppp}.webp 를 렌더링한 그림으로 바꾼다 (crop·aspect 그대로라 루트 선 좌표는 바뀌지 않음)

SVG 는 viewBox="0 0 W H" (info.json 의 W, H) 로 그린다.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BOOK = '/tmp/claude-0/-home-user/825d15a1-9258-529a-8592-45da5ad0f0e0/scratchpad/book'
W = 1000


def entry(v, p):
    s = open(f'{ROOT}/src/data/book/generated.ts').read()
    k = 'BOOK_ENTRIES: BookEntry[] = '
    for e in json.loads(s[s.index(k) + len(k):].rstrip().rstrip(';')):
        if e['page']['vol'] == v and e['page']['page'] == p and e['page'].get('img', '').endswith(f'bk{v}-{p:03d}.webp'):
            return e
    raise SystemExit('no entry with image')


def base(v, p):
    e = entry(v, p)
    rot = int(json.load(open(f'{ROOT}/data/book-raw/v{v}_p{p:03d}.json')).get('rot', 180))
    im = Image.open(f'{BOOK}/v{v}/p{p:03d}.jpeg').convert('RGB').rotate(rot, expand=True)
    x0, y0, x1, y1 = e['page']['crop']
    iw, ih = im.size
    im = im.crop((int(x0 / 100 * iw), int(y0 / 100 * ih), int(x1 / 100 * iw), int(y1 / 100 * ih)))
    h = round(W * im.size[1] / im.size[0])
    im = im.resize((W, h), Image.LANCZOS)
    # 루트 선: 쪽 % → 그림 픽셀
    lines = []
    for r in e['page']['routes']:
        pts = [[round((q[0] - x0) / (x1 - x0) * W, 1), round((q[1] - y0) / (y1 - y0) * h, 1)] for q in r.get('pts', [])]
        if pts: lines.append({'n': r['n'], 'name': r['name'], 'pts': pts})
    return im, h, lines


def render(svg, w, h, out):
    js = f"""
const {{ chromium }} = require('playwright');
(async () => {{
  const b = await chromium.launch(); const p = await b.newPage({{ viewport: {{ width: {w}, height: {h} }} }});
  const svg = require('fs').readFileSync({json.dumps(os.path.abspath(svg))}, 'utf8');
  await p.setContent('<html><body style="margin:0">' + svg.replace(/<svg /, '<svg width="{w}" height="{h}" ') + '</body></html>');
  await p.screenshot({{ path: {json.dumps(out)}, clip: {{ x: 0, y: 0, width: {w}, height: {h} }} }});
  await b.close();
}})();
"""
    tmp = out + '.cjs'
    open(tmp, 'w').write(js)
    subprocess.run(['node', tmp], check=True)
    os.remove(tmp)


def main():
    cmd, v, p = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    if cmd == 'prep':
        out = sys.argv[4]; os.makedirs(out, exist_ok=True)
        im, h, lines = base(v, p)
        im.save(f'{out}/base.png')
        g = im.copy(); d = ImageDraw.Draw(g)
        for i in range(1, 10):
            d.line([(W * i / 10, 0), (W * i / 10, h)], fill=(255, 0, 0), width=1)
            d.line([(0, h * i / 10), (W, h * i / 10)], fill=(255, 0, 0), width=1)
            d.text((W * i / 10 + 2, 2), str(int(W * i / 10)), fill=(255, 0, 0))
            d.text((2, h * i / 10 + 2), str(int(h * i / 10)), fill=(255, 0, 0))
        g.save(f'{out}/base_grid.png')
        json.dump({'W': W, 'H': h, 'routes': lines}, open(f'{out}/info.json', 'w'), ensure_ascii=False)
        print(f'W={W} H={h} routes={len(lines)}')
    elif cmd == 'check':
        out, svg = sys.argv[4], sys.argv[5]
        im, h, lines = base(v, p)
        render(svg, W, h, f'{out}/render_raw.png')
        r = Image.open(f'{out}/render_raw.png').convert('RGB')
        d = ImageDraw.Draw(r)
        for ln in lines:
            d.line([tuple(q) for q in ln['pts']], fill=(234, 88, 12), width=3)
        r.save(f'{out}/render.png')
        Image.blend(im, Image.open(f'{out}/render_raw.png').convert('RGB'), 0.55).save(f'{out}/overlay.png')
        print('render.png overlay.png written')
    elif cmd == 'install':
        svg = sys.argv[4]
        im, h, _ = base(v, p)
        tmp = f'{BOOK}/redraw_{v}_{p}.png'
        render(svg, W, h, tmp)
        Image.open(tmp).convert('RGB').save(f'{ROOT}/public/topos/bk{v}-{p:03d}.webp', quality=88)
        print('installed', f'bk{v}-{p:03d}.webp')


main()
