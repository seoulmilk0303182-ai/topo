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
      if (!k || /^\d{1,3}$/.test(k) || (k.length < 2 && !/[가-힣]/.test(k))) continue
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

export interface HiddenDup {
  /** 개념도(그림)에 찍힌 번호 */
  number: number
  name: string
  /** 목록에 대신 나오는 같은 루트 */
  repId: string
}

/**
 * 한 암장 페이지 안에서 번호가 겹치지 않게 한다.
 * 사진 개념도의 번호는 그림·출처와 맞아야 하니 그대로 두고, 그림 없이 늘어놓은 섹터(배치도·표)의
 * 번호가 사진 개념도 번호와 겹치면 그 섹터만 다시 매긴다:
 * 같은 루트가 사진 개념도에 있으면 그 번호를, 없으면 이미 쓴 번호 다음부터.
 * 또 사진 개념도에서 '다른 섹터에 같은 루트가 있어' 목록에서 빠진 번호를 섹터별로 돌려준다.
 */
export function numberSectors(all: Sector[], view: Sector[], dupOf: Map<string, string>) {
  const hasImage = (s: Sector) => !!s.topo?.image
  const imgNums = new Set(view.filter(hasImage).flatMap((s) => s.routes.map((r) => r.number)))
  const clash = view.some((s) => !hasImage(s) && s.routes.some((r) => imgNums.has(r.number)))
  // 사진 개념도에서 빠진 중복 루트: 대표 루트 id → 그 사진의 번호
  const hidden = new Map<string, HiddenDup[]>()
  const imgNumOf = new Map<string, number>()
  for (const s of all.filter(hasImage)) {
    const shownIds = new Set(view.find((v) => v.id === s.id)?.routes.map((r) => r.id) ?? [])
    for (const r of s.routes) {
      const rep = dupOf.get(r.id)
      if (!rep || shownIds.has(r.id)) continue
      hidden.set(s.id, [...(hidden.get(s.id) ?? []), { number: r.number, name: r.name, repId: rep }])
      if (!imgNumOf.has(rep)) imgNumOf.set(rep, r.number)
    }
  }
  if (!clash) return { sectors: view, hidden }
  const take = new Map<string, number>()
  // 먼저 사진 개념도 번호를 그대로 받을 수 있는 루트
  for (const s of view.filter((x) => !hasImage(x)))
    for (const r of s.routes) {
      const n = imgNumOf.get(r.id)
      if (n !== undefined && ![...take.values()].includes(n)) take.set(r.id, n)
    }
  let next = Math.max(0, ...imgNums, ...take.values()) + 1
  const sectors = view.map((s) => {
    if (hasImage(s)) return s
    const routes = [...s.routes]
      .sort((a, b) => a.number - b.number)
      .map((r) => ({ ...r, number: take.get(r.id) ?? next++ }))
    return { ...s, routes }
  })
  return { sectors, hidden }
}
