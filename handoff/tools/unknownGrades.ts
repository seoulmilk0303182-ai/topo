// 이름이 있는데 난이도가 '?'인 루트 목록 (dedupe 적용). 실행: npm run data && npx -y tsx handoff/tools/unknownGrades.ts
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { dedupeSectors } from '../../src/lib/dedupe'
const D = join(process.cwd(), 'src/data/gen/c/')
const unnamed = /^\(?\s*(\?|미상|이름 ?없음|project|프로젝트)|^…|^\s*$/i
let total = 0
for (const f of readdirSync(D)) {
  const c = JSON.parse(readFileSync(D + f, 'utf8'))
  if (c.demo) continue
  const names: string[] = []
  for (const s of dedupeSectors(c.sectors).sectors) for (const r of s.routes) {
    if ((!r.grade || r.grade.includes('?')) && !unnamed.test(r.name)) names.push(`${r.name}${r.grade && r.grade !== '?' ? `(${r.grade})` : ''}`)
  }
  if (names.length) { total += names.length; console.log(`${c.id} ${c.name} [${names.length}]: ${names.join(', ')}`) }
}
console.log('합계', total)
