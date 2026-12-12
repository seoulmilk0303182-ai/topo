# 책 루트(generated.ts) 수정 도구. 사용: python3 -I handoff/tools/bookpatch.py patch.json
# patch.json: [{"id":"b2p105-14","grade":"5.8"|null,"g":"5.11"(다피치 최고 난이도만 알 때)|null,"note":"덧붙일 메모","pitches":["5.9","5.10a",...](피치별, 선택),"chk":"single|confirmed|conflict"(선택)}]
import json,sys,re
f='src/data/book/generated.ts'
s=open(f).read()
k='export const BOOK_ENTRIES: BookEntry[] = '
i=s.index(k)+len(k)
arr=json.loads(s[i:].rstrip().rstrip(';'))
idx={}
for x in arr:
  pg=x['page']
  for r in pg['routes']: idx.setdefault(f"b{pg['vol']}p{pg['page']}-{r['n']}",[]).append(r)
ok=0
for p in json.load(open(sys.argv[1])):
  rs=idx.get(p['id'])
  if not rs: print('NOT FOUND',p['id']); continue
  for r in rs:
    if p.get('grade'):
      if len(r['p'])==1: r['p']=[p['grade']] if isinstance(r['p'][0],str) else [[p['grade'],r['p'][0][1]]]
      else: r['g']=p['grade']
    if p.get('g'): r['g']=p['g']
    if p.get('chk'): r['chk']=p['chk']
    if p.get('pitches'):  # 피치별 난이도 목록 — 책의 피치 수와 같을 때만
      if len(p['pitches'])==len(r['p']): r['p']=[g if isinstance(r['p'][j],str) else [g,r['p'][j][1]] for j,g in enumerate(p['pitches'])]
      else: print('PITCH COUNT MISMATCH',p['id'],len(p['pitches']),len(r['p']))
    if p.get('note') and p['note'] not in (r.get('notes') or ''):
      r['notes']=(r['notes']+'. ' if r.get('notes') else '')+p['note']
  ok+=1
open(f,'w').write(s[:i]+json.dumps(arr,ensure_ascii=False,indent=0)+'\n')
print('patched',ok)
