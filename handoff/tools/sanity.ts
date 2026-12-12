// 데이터 재검토용 자동 점검: 좌표-지역 불일치, 가까운 좌표의 다른 암장(중복 의심), 이상한 등급 문자열, 같은 섹터 번호 중복, 출처 id 누락.
// 실행: npm run data && npx -y tsx handoff/tools/sanity.ts
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { dedupeSectors } from '../../src/lib/dedupe'
import { gradeValue } from '../../src/lib/grades'
const D = join(process.cwd(), 'src/data/gen/c/')
const BOX: Record<string, [number, number, number, number]> = { // lat0,lat1,lng0,lng1 (느슨하게)
  서울: [37.4, 37.75, 126.75, 127.2], 경기: [36.9, 38.3, 126.3, 127.9], 강원: [37.0, 38.65, 127.0, 129.4], 충청: [35.95, 37.25, 125.9, 128.65],
  인천: [37.0, 37.85, 124.5, 126.8], 전라: [33.9, 36.2, 125.0, 127.9], 경상: [34.5, 37.6, 127.5, 131.0], 제주: [33.1, 33.6, 126.1, 127.0],
}
const all = readdirSync(D).map((f) => JSON.parse(readFileSync(D + f, 'utf8')))
const out: string[] = []
for (const c of all) {
  const { lat, lng } = c.location ?? {}
  const reg = Object.keys(BOX).find((k) => c.region?.startsWith(k))
  if (lat == null || lng == null) out.push(`좌표없음 ${c.id} ${c.name}`)
  else if (reg) { const [a, b, x, y] = BOX[reg]; if (lat < a || lat > b || lng < x || lng > y) out.push(`지역불일치 ${c.id} ${c.name} ${c.region} ${lat},${lng}`) }
  else out.push(`지역이름? ${c.id} ${c.region}`)
  const srcIds = new Set((c.sources ?? []).map((s: any) => s.id))
  const { sectors } = dedupeSectors(c.sectors)
  for (const s of sectors) {
    const nums = new Map<number, number>()
    for (const r of s.routes) {
      nums.set(r.number, (nums.get(r.number) ?? 0) + 1)
      if (r.grade && r.grade !== '?' && gradeValue(r.grade) == null && !/초급|중급|상급|릿지|A\d|볼더|V\d/.test(r.grade)) out.push(`등급형식 ${c.id} ${r.id} ${r.name} '${r.grade}'`)
      for (const sid of r.sources ?? []) if (!srcIds.has(sid) && !String(sid).startsWith('book')) out.push(`출처없음 ${c.id} ${r.id} ${sid}`)
    }
    for (const [n, k] of nums) if (k > 1 && n) out.push(`번호중복 ${c.id} [${s.name}] #${n} ×${k}`)
  }
}
const pts = all.filter((c) => c.location?.lat)
for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
  const a = pts[i], b = pts[j]
  const dy = (a.location.lat - b.location.lat) * 111, dx = (a.location.lng - b.location.lng) * 89
  const km = Math.hypot(dx, dy)
  if (km < 0.3) out.push(`가까움 ${km.toFixed(2)}km ${a.id} ${a.name} ↔ ${b.id} ${b.name}`)
}
console.log(out.join('\n'))
