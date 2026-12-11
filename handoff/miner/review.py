# 채굴 결과(out/out_*.json) 중 서로 다른 블로그 2곳 이상이 같은 등급을 낸 후보만 출력. accepted.json/rejected 에 있는 것은 제외.
# 실행: python3 -I handoff/miner/review.py   → 사람이 아니라 AI가 각 URL 본문을 열어(scripts/research/fetch.py post) 진짜 그 루트인지 확인 후 적용할 것.
import json,glob,os,re
D=os.path.dirname(os.path.abspath(__file__))+'/'
acc={a[1] for a in json.load(open(D+'accepted.json'))}
rej=set(json.load(open(D+'rejected.json'))) if os.path.exists(D+'rejected.json') else set()
for f in sorted(glob.glob(D+'out/out_*.json')):
  r=json.load(open(f))
  for rid,(nm,votes) in r['routes'].items():
    if rid in acc or rid in rej or not votes: continue
    by={}
    for u,g,_ in votes:
      author=re.search(r'naver\.com/([^/]+)/',u).group(1)
      by.setdefault(g,set()).add(author)
    best=max(by,key=lambda g:len(by[g]))
    if len(by[best])>=2:
      print(r['cid'],rid,nm,best,dict((g,len(a)) for g,a in by.items()),[v[0] for v in votes if v[1]==best][:3])
