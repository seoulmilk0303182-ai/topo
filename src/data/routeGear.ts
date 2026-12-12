import type { Crag } from '../types'
import { routeKey } from '../lib/groups'
import data from './routeGear.json'

/**
 * 루트별 필요 장비 (routeGear.json) — 블로그·등반기에 적힌 것을 모아 둔 것.
 *
 *   { "<암장 id>": { "<루트 이름>": { "gear": "…", "src": [[제목, 주소, 글쓴이, 날짜, 무엇을 참고했나]] } } }
 *
 * 이름이 여러 개면 '|' 로 잇는다 ('비너스길|비너스 Venus'). 루트 이름은 routeKey 로 비교해 같은 암장의 모든 개념도(책·웹)에 있는 같은 루트에 붙인다.
 * 출처는 암장 출처 목록 끝에 'gear-<n>' 으로 붙고 루트 출처에도 들어간다.
 * 원칙: 출처에 적힌 것만. 사람마다 다르게 챙기는 것은 범위로 ("캠 1~2조").
 */
type Entry = { gear: string; src: [string, string, (string | null)?, (string | null)?, (string | null)?][] }
const GEAR = data as unknown as Record<string, Record<string, Entry>>

export function withRouteGear(list: Crag[]): Crag[] {
  return list.map((c) => {
    const table = GEAR[c.id]
    if (!table) return c
    const sources = [...c.sources]
    const byKey = new Map<string, { gear: string; ids: string[] }>()
    for (const [name, e] of Object.entries(table)) {
      const ids = e.src.map(([title, url, author, date, note]) => {
        const hit = sources.find((s) => s.url === url)
        if (hit?.id) return hit.id
        const id = `gear-${sources.length + 1}`
        sources.push({ id, kind: 'blog', title, url, author: author ?? undefined, date: date ?? undefined, note: note ?? '장비', permission: 'reference' })
        return id
      })
      for (const n of name.split('|')) {
        const k = routeKey(n)
        if (k) byKey.set(k, { gear: e.gear, ids })
      }
    }
    return {
      ...c,
      sources,
      sectors: c.sectors.map((s) => ({
        ...s,
        routes: s.routes.map((r) => {
          const k = routeKey(r.name)
          const g = k ? byKey.get(k) : undefined
          if (!g) return r
          return { ...r, gear: g.gear, sources: [...new Set([...(r.sources ?? []), ...g.ids])] }
        }),
      })),
    }
  })
}
