import json,re,os,sys,time,hashlib
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor
import requests
from bs4 import BeautifulSoup
D=os.path.dirname(os.path.abspath(__file__))+'/'
H={"User-Agent":"Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1","Accept-Language":"ko-KR,ko;q=0.9"}
ses=requests.Session(); ses.headers.update(H)
os.makedirs(D+'cache',exist_ok=True)
def get(u):
  for i in range(3):
    try: return ses.get(u,timeout=20).text
    except Exception: time.sleep(1+i)
  return ''
def search(q):
  for i in range(4):
    r=_search(q)
    if r: return r
    time.sleep(4+4*i)
  return []
def _search(q):
  time.sleep(0.8)
  html=get(f"https://search.naver.com/search.naver?ssc=tab.blog.all&where=blog&query={quote(q)}")
  us=[]
  for m in re.finditer(r'blog\.naver\.com/([A-Za-z0-9_\-]+)/(\d{9,})',html):
    u=f"https://m.blog.naver.com/{m.group(1)}/{m.group(2)}"
    if u not in us: us.append(u)
  return us[:8]
def text(u):
  p=D+'cache/'+hashlib.md5(u.encode()).hexdigest()+'.txt'
  if os.path.exists(p): return open(p).read()
  soup=BeautifulSoup(get(u),'lxml')
  b=soup.select_one('.se-main-container') or soup.select_one('#viewTypeSelector') or soup.select_one('#postViewArea')
  t=b.get_text('\n',strip=True) if b else ''
  open(p,'w').write(t); return t
T=json.load(open(D+'targets.json'))
crags={}
for x in T: crags.setdefault(x[0],[x[1],[]])[1].append(x)
def base(name): return re.sub(r'\(.*?\)','',name).strip()
def job(cid):
  cname,rs=crags[cid]; b=base(cname)
  urls=[]
  for q in [f'{b} 루트 난이도', f'{b} 개념도']:
    for u in search(q):
      if u not in urls: urls.append(u)
  per={}
  for x in rs:
    us=list(urls)
    for u in search(f'{b} {x[4]}'):
      if u not in us: us.append(u)
    per[x[3]]=us
  allu=set(u for v in per.values() for u in v)
  txt={u:text(u) for u in allu}
  res={'cid':cid,'routes':{}}
  toks=[w for w in re.split(r'[\s·]+',b) if len(w)>=2]
  for x in rs:
    nm=x[4]; votes=[]
    pat=re.compile(re.escape(nm).replace(r'\ ',r'\s?')+r'(?:길)?[^\n]{0,30}?(5\.\d{1,2}[a-dA-D]?(?:/[a-d])?[+-]?)')
    for u in per[x[3]]:
      t=txt[u]
      if not t or not any(k in t for k in toks): continue
      g=[m.group(1).lower() for m in pat.finditer(t)]
      if g:
        top=max(set(g),key=g.count); votes.append([u,top,g[:6]])
    res['routes'][x[3]]=[nm,votes]
  json.dump(res,open(D+f'out/out_{cid}.json','w'),ensure_ascii=False)
  print(cid,len(rs),sum(1 for v in res['routes'].values() if v[1]),flush=True)
with ThreadPoolExecutor(2) as ex: list(ex.map(job,[c for c in crags if not os.path.exists(D+f'out/out_{c}.json')]))
print('DONE')
