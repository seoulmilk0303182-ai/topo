// 표시되는 루트 기준(dedupe 적용) 길이·볼트·등급·하강 빈칸 집계. 실행: npm run data && npx -y tsx handoff/tools/gaps.ts [N] [cragId]
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { dedupeSectors } from '../../src/lib/dedupe'
const D = join(process.cwd(), 'src/data/gen/c/')
const only = process.argv[3]
const rows: any[] = []
const T = { n: 0, len: 0, bolts: 0, grade: 0, sport: 0, sportLen: 0, sportBolts: 0, cragNoDescent: 0 }
for (const f of readdirSync(D)) {
  const c = JSON.parse(readFileSync(D + f, 'utf8'))
  if (c.demo || (only && c.id !== only)) continue
  const { sectors } = dedupeSectors(c.sectors)
  let n = 0, nl = 0, nb = 0, ng = 0
  const list: string[] = []
  for (const s of sectors) for (const r of s.routes) {
    n++
    const len = r.lengthM || r.pitches?.some((p: any) => p.lengthM)
    const bolts = r.bolts || r.pitches?.some((p: any) => p.bolts)
    const nog = !r.grade || r.grade.includes('?')
    if (!len) nl++
    if (!bolts && r.type === 'sport') nb++
    if (nog) ng++
    if (r.type === 'sport') { T.sport++; if (len) T.sportLen++; if (bolts) T.sportBolts++ }
    if (only) list.push(`${s.id}/${r.id} ${r.number} ${r.name} ${r.grade} ${r.lengthM ?? '-'}m b${r.bolts ?? '-'} ${r.type}`)
  }
  const desc = !!(c.field?.descent || /하강|로워|하산/.test(c.approach ?? ''))
  if (!desc) T.cragNoDescent++
  T.n += n; T.len += n - nl; T.bolts += n - nb; T.grade += ng
  rows.push([n, nl, nb, ng, desc ? '' : '하강X', c.id, c.name])
  if (only) console.log(list.join('\n'))
}
rows.sort((a, b) => b[1] + b[2] - (a[1] + a[2]))
if (!only) for (const r of rows.slice(0, Number(process.argv[2] ?? 40))) console.log(r.join(' | '))
console.log('[전체 루트, 길이 있음, 등급?]', T.n, T.len, T.grade, '| 스포츠', T.sport, '길이', T.sportLen, '볼트', T.sportBolts, '| 하강 없는 암장', T.cragNoDescent)
