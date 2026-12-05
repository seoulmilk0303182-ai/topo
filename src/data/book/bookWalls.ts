import { routeKey } from '../../lib/groups'
import type { Route, Sector } from '../../types'
import { bookSector } from './bookHelpers'
import { BOOK_ENTRIES } from './generated'

const join = (...xs: (string | undefined)[]) => xs.filter(Boolean).join(' · ') || undefined

/**
 * 「한국의 암벽」 개념도 쪽을 벽 그림(섹터)으로 쓰고, 사이트에 이미 있는 루트는 사이트 자료로 바꿔 끼운다.
 * 책에만 있는 루트는 책 자료 그대로 (이름 뒤 영어 병기는 뗀다). 한 루트는 처음 나오는 쪽 하나에만 들어간다.
 * 어느 쪽에도 없는 사이트 루트는 rest 로 돌려준다.
 */
export function bookWalls(vol: 1 | 2, specs: [page: number, id: string, name: string, description?: string][], site: Route[]) {
  const used = new Set<string>()
  const walls: Sector[] = []
  for (const [page, id, name, description] of specs) {
    const e = BOOK_ENTRIES.find((x) => x.page.vol === vol && x.page.page === page && x.page.img?.endsWith(`bk${vol}-${String(page).padStart(3, '0')}.webp`))
    if (!e) continue
    const { sector } = bookSector({ ...e.page, title: name }, site, `bw${vol}-${page}-`)
    if (!sector.topo) continue
    const swap = new Map<string, string>()
    const routes = sector.routes.map((r) => {
      const k = routeKey(r.name)
      const hit = k ? site.find((x) => !used.has(x.id) && routeKey(x.name) === k) : undefined
      if (!hit) return { ...r, name: r.name.replace(/\s*\([A-Za-z][^)]*\)\s*$/, '') }
      used.add(hit.id)
      swap.set(r.id, hit.id)
      return { ...hit, number: r.number }
    })
    const lines = sector.topo.lines.map((l) => ({ ...l, routeId: swap.get(l.routeId) ?? l.routeId }))
    walls.push({ id, name, description: join(description, `책 「한국의 암벽」 ${vol}권 ${page}쪽 개념도`), routes, topo: { ...sector.topo, lines } })
  }
  return { walls, rest: site.filter((r) => !used.has(r.id)) }
}
