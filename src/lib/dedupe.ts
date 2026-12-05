import { gradeValue } from './grades'
import { routeKey } from './groups'
import type { Route, Sector } from '../types'

export interface AltView {
  sector: Sector
  route: Route
}

/**
 * 같은 암장 안에서 여러 개념도(책·블로그·안내판)에 겹쳐 나오는 루트를 한 번만 보여 준다.
 * - 선이 그려진 첫 등장을 대표로 두고(선이 없으면 첫 등장), 나머지 같은 루트는 목록에서 뺀다.
 * - 빠진 루트의 개념도는 대표 루트의 '다른 개념도'로 볼 수 있게 alts 에 모은다.
 * - 이름은 같아도 난이도가 크게 다르면(5.7 과 5.11 처럼 3단계 넘게) 다른 루트로 보고 그대로 둔다.
 * - 루트가 하나도 남지 않은 섹터는 숨긴다.
 */
export function dedupeSectors(sectors: Sector[]) {
  const drawn = (s: Sector, r: Route) => !!s.topo?.lines.some((l) => l.routeId === r.id && l.points.length > 1)
  // 1) 이름별로 모든 등장을 모으고, 대표는 '선이 그려진 첫 등장' (없으면 첫 등장)
  const occ = new Map<string, { route: Route; sector: Sector }[]>()
  for (const s of sectors)
    for (const r of s.routes) {
      const k = routeKey(r.name)
      if (!k || /^\d+$/.test(k) || (k.length < 2 && !/[가-힣]/.test(k))) continue
      occ.set(k, [...(occ.get(k) ?? []), { route: r, sector: s }])
    }
  const dupOf = new Map<string, string>()
  const alts = new Map<string, AltView[]>()
  for (const list of occ.values()) {
    if (list.length < 2) continue
    const rep = list.find((o) => drawn(o.sector, o.route)) ?? list[0]
    const a = gradeValue(rep.route.grade)
    for (const o of list) {
      if (o === rep || o.sector === rep.sector) continue
      const b = gradeValue(o.route.grade)
      if (a !== null && b !== null && Math.abs(a - b) > 3) continue
      dupOf.set(o.route.id, rep.route.id)
      // 같은 그림(같은 책 쪽)을 다시 보여 줄 필요는 없다
      if (o.sector.topo?.image && o.sector.topo.image === rep.sector.topo?.image) continue
      alts.set(rep.route.id, [...(alts.get(rep.route.id) ?? []), o])
    }
  }
  const view = sectors
    .map((s) => ({ ...s, routes: s.routes.filter((r) => !dupOf.has(r.id)) }))
    .filter((s) => s.routes.length > 0)
  return { sectors: view, dupOf, alts }
}
