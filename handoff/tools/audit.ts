// 표시되는 루트 기준(dedupe 적용) 선 없음·등급 없음 집계. 실행: npm run data && npx -y tsx handoff/tools/audit.ts [N] [grade]
//  N: 출력할 암장 수(기본 40). 두번째 인자 'grade' 면 등급 없는 수로 정렬.
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { dedupeSectors } from '../../src/lib/dedupe'
const D = join(process.cwd(), 'src/data/gen/c/')
const rows: [number, number, number, string, string, string][] = []
const T = [0, 0, 0]
for (const f of readdirSync(D)) {
  const c = JSON.parse(readFileSync(D + f, 'utf8'))
  const { sectors } = dedupeSectors(c.sectors)
  let n = 0, nl = 0, ng = 0; const miss: string[] = []
  for (const s of sectors) for (const r of s.routes) {
    n++
    const drawn = s.topo?.lines.some((l: any) => l.routeId === r.id && l.points.length > 1)
    const nog = !r.grade || r.grade === '?'
    if (!drawn) nl++
    if (nog) ng++
    if (!drawn || nog) miss.push(`${r.id}:${r.name}${drawn ? '' : '[선X]'}${nog ? '[등급X]' : ''}`)
  }
  T[0] += n; T[1] += nl; T[2] += ng
  if (nl || ng) rows.push([nl, n, ng, c.id, c.name, miss.slice(0, 12).join(', ')])
}
const byGrade = process.argv[3] === 'grade'
rows.sort((a, b) => byGrade ? b[2] - a[2] : b[0] - a[0])
console.log('선없음 | 전체 | 등급없음 | id | 이름')
for (const r of rows.slice(0, Number(process.argv[2] ?? 40))) console.log(r.slice(0, 5).join(' | '), '\n    ', r[5])
console.log('합계 [전체, 선없음, 등급없음]', T)
