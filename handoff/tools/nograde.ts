// 표시되는 루트 중 등급 없는 것 → miner targets 형식 JSON 출력: [cragId, cragName, sectorId, routeId, routeName, type, 0]
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { dedupeSectors } from '../../src/lib/dedupe'
const D = join(process.cwd(), 'src/data/gen/c/')
const out: any[] = []
for (const f of readdirSync(D)) {
  const c = JSON.parse(readFileSync(D + f, 'utf8'))
  for (const s of dedupeSectors(c.sectors).sectors) for (const r of s.routes)
    if (!r.grade || r.grade === '?') out.push([c.id, c.name, s.id, r.id, r.name, r.type, 0])
}
console.log(JSON.stringify(out))
