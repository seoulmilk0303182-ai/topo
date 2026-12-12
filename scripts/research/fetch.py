"""
개념도 조사 도구.

  python3 -I fetch.py search "간현암 개념도"           # 네이버 블로그 검색 → 글 목록
  python3 -I fetch.py cafe   "간현암 개념도"           # 다음 카페 검색 → 글 목록
  python3 -I fetch.py dc     "간현암"                  # 디시인사이드 통합검색 → 글 목록
  python3 -I fetch.py post   <URL> <저장폴더>          # 글 본문 텍스트 + 이미지 저장

수집한 원문/이미지는 조사용으로만 쓰고 사이트에는 올리지 않는다.
사이트에는 교차 확인한 사실 정보와 다시 그린 개념도만 올리고, 출처 링크를 남긴다.
"""
import json
import os
import re
import sys
import time
from urllib.parse import quote, urljoin

import requests
from bs4 import BeautifulSoup

UA = {
    "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    "Accept-Language": "ko-KR,ko;q=0.9",
}
S = requests.Session()
S.headers.update(UA)


def get(url, **kw):
    for i in range(3):
        try:
            r = S.get(url, timeout=20, **kw)
            return r
        except requests.RequestException:
            time.sleep(1 + i)
    raise SystemExit(f"fetch failed: {url}")


def naver_search(q, pages=2):
    seen, out = set(), []
    for p in range(pages):
        url = f"https://search.naver.com/search.naver?ssc=tab.blog.all&where=blog&query={quote(q)}&start={p*30+1}"
        html = get(url).text
        if not re.search(r'blog\.naver\.com/[A-Za-z0-9_\-]+/\d{9,}', html):
            # PC 검색이 빈 응답을 줄 때(일시 차단 등) 모바일 검색으로 대신
            html = get(f"https://m.search.naver.com/search.naver?where=m_blog&query={quote(q)}&start={p*15+1}").text
        for m in re.finditer(r'https?://(?:m\.)?blog\.naver\.com/([A-Za-z0-9_\-]+)/(\d{9,})', html):
            key = (m.group(1), m.group(2))
            if key in seen:
                continue
            seen.add(key)
            out.append(f"https://m.blog.naver.com/{key[0]}/{key[1]}")
    # 제목 붙이기
    soup = BeautifulSoup(html, "lxml")
    titles = {}
    for a in soup.find_all("a", href=True):
        m = re.search(r'blog\.naver\.com/([A-Za-z0-9_\-]+)/(\d{9,})', a["href"])
        t = a.get_text(" ", strip=True)
        if m and t and len(t) > 4:
            titles.setdefault(m.group(2), t[:80])
    for u in out:
        print(u, "|", titles.get(u.rsplit("/", 1)[1], ""))


def daum_cafe_search(q):
    url = f"https://search.daum.net/search?w=fusion&col=cafe&q={quote(q)}"
    html = get(url).text
    seen = set()
    soup = BeautifulSoup(html, "lxml")
    for a in soup.find_all("a", href=True):
        h = a["href"]
        if re.search(r'cafe\.daum\.net/[^/]+/[^/]+/\d+', h) and h not in seen:
            seen.add(h)
            print(h.replace("://cafe.", "://m.cafe."), "|", a.get_text(" ", strip=True)[:80])


def dc_search(q):
    url = f"https://search.dcinside.com/post/q/{quote(q)}"
    html = get(url).text
    soup = BeautifulSoup(html, "lxml")
    seen = set()
    for a in soup.find_all("a", href=True):
        h = a["href"]
        if "board/view" in h and h not in seen:
            seen.add(h)
            print(h, "|", a.get_text(" ", strip=True)[:80])


def fetch_post(url, outdir):
    os.makedirs(outdir, exist_ok=True)
    r = get(url)
    html = r.text
    soup = BeautifulSoup(html, "lxml")
    # 다음 카페 모바일은 본문이 iframe 없이 .article_view 에 있음
    body = (
        soup.select_one(".se-main-container")
        or soup.select_one("#viewTypeSelector")
        or soup.select_one("#postViewArea")
        or soup.select_one("#article")
        or soup.select_one(".article_view")
        or soup.select_one(".write_div")  # 디시
        or soup.body
    )
    title = (soup.select_one("meta[property='og:title']") or {}).get("content", "") if soup.select_one("meta[property='og:title']") else (soup.title.string if soup.title else "")
    author = ""
    for sel in ["meta[property='naverblog:nickname']", "meta[name='author']"]:
        el = soup.select_one(sel)
        if el:
            author = el.get("content", "")
    date = ""
    for sel in [".se_publishDate", ".blog_date", ".num_subject", ".txt_detail", ".gall_date", "time"]:
        el = soup.select_one(sel)
        if el:
            date = el.get_text(" ", strip=True)
            break
    text = body.get_text("\n", strip=True) if body else ""
    imgs = []
    for img in (body or soup).find_all("img"):
        src = img.get("data-lazy-src") or img.get("data-src") or img.get("src") or ""
        if not src or src.startswith("data:"):
            continue
        src = urljoin(url, src)
        if any(x in src for x in ["ssl.pstatic.net/static", "feblog.pstatic", "blogpfthumb", "/icon", "emoticon", "sticker", "storep-phinf", "dthumb-phinf"]):
            continue
        # 네이버 이미지는 원본 크기로
        src = re.sub(r"\?type=\w+", "?type=w966", src)
        imgs.append(src)
    saved = []
    with open(os.path.join(outdir, "text.txt"), "w") as f:  # 본문 먼저 저장
        f.write(text)
    if os.environ.get("NOIMG"):  # NOIMG=1 이면 이미지 내려받기 생략(글만 빨리 볼 때)
        imgs = []
    for i, src in enumerate(dict.fromkeys(imgs)):
        try:
            ir = S.get(src, timeout=20, headers={"Referer": url})
            if ir.status_code != 200 or len(ir.content) < 8000:
                continue
            ext = ".png" if b"PNG" in ir.content[:8] else ".gif" if ir.content[:3] == b"GIF" else ".jpg"
            p = os.path.join(outdir, f"img{i:02d}{ext}")
            with open(p, "wb") as f:
                f.write(ir.content)
            saved.append({"file": p, "src": src, "bytes": len(ir.content)})
        except requests.RequestException:
            pass
    meta = {"url": url, "title": title, "author": author, "date": date, "images": saved}
    with open(os.path.join(outdir, "meta.json"), "w") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)
    with open(os.path.join(outdir, "text.txt"), "w") as f:
        f.write(text)
    print(json.dumps({k: meta[k] for k in ["url", "title", "author", "date"]}, ensure_ascii=False))
    print(f"images saved: {len(saved)}  text chars: {len(text)}")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "search":
        naver_search(sys.argv[2])
    elif cmd == "cafe":
        daum_cafe_search(sys.argv[2])
    elif cmd == "dc":
        dc_search(sys.argv[2])
    elif cmd == "post":
        fetch_post(sys.argv[2], sys.argv[3])
