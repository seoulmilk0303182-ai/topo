import { hardestPitch } from '../lib/grades'
import type { Crag, Point, Route, RouteCheck, Sector, Source, TopoLine } from '../types'

/**
 * 인터넷(블로그·카페) 조사로 모은 암장 — scripts/topo/web_merge.py 가 만든 src/data/web/*.json.
 * 배경은 원본 이미지를 다시 그린 것이고, 원문은 sources 에 링크로 남긴다.
 */
type P = [number, number] | [number, number, 1]
interface WebRoute {
  n: number
  name: string
  type?: Route['type']
  p: [string, number | null][]
  pts?: P[]
  notes?: string
  src?: string[]
  agree?: string
  /** topos 순번 또는 섹터 이름 */
  topo?: number | string
}
interface WebCrag {
  id: string
  region: string
  name: string
  area: string
  lat: number
  lng: number
  latlng_confident?: boolean
  approach?: string
  parking?: string
  descent?: string
  gear?: string
  notes?: string
  sources: { id: string; kind: Source['kind']; title: string; url: string; author: string; date: string; what: string }[]
  topos: { sector: string; img: string; aspect: number; crop: [number, number, number, number] }[]
  routes: WebRoute[]
  /** 이미 있는 암장의 한 섹터로 넣을 때 그 암장 id (예: 간현암 여심바위) */
  mergeInto?: string
}

const files = import.meta.glob<WebCrag>('./web/*.json', { eager: true, import: 'default' })

function check(r: WebRoute): RouteCheck {
  const n = r.src?.length ?? 0
  if (r.agree && /불일치|다름|다르/.test(r.agree)) return { status: 'conflict', note: r.agree }
  if (n >= 2) return { status: 'confirmed', note: r.agree }
  return { status: 'single', note: r.agree }
}

function toRoute(c: WebCrag, r: WebRoute): Route {
  const pitches = r.p.map(([grade, len]) => ({ grade, lengthM: len ?? undefined }))
  const multi = pitches.length > 1
  return {
    id: `${c.id}-${r.n}`,
    number: r.n,
    name: r.name,
    grade: multi ? hardestPitch(pitches.map((p) => p.grade)) : pitches[0]?.grade ?? '?',
    type: r.type ?? (multi ? 'multipitch' : 'sport'),
    lengthM: multi ? pitches.reduce((s, p) => s + (p.lengthM ?? 0), 0) || undefined : pitches[0]?.lengthM,
    pitches: multi ? pitches : undefined,
    notes: r.notes || undefined,
    sources: r.src?.map((x) => `${c.id}:${x}`),
    check: check(r),
  }
}

function toCrag(c: WebCrag): Crag {
  const routes = c.routes.map((r) => toRoute(c, r))
  const sectors: Sector[] = (c.topos.length ? c.topos : [{ sector: '', img: '', aspect: 1, crop: [0, 0, 100, 100] as [number, number, number, number] }]).map((t, k) => {
    const ti = (r: WebRoute) => (typeof r.topo === 'string' ? Math.max(0, c.topos.findIndex((x) => x.sector === r.topo)) : (r.topo ?? 0))
    const idx = c.routes.map((r, i) => (ti(r) === k ? i : -1)).filter((i) => i >= 0)
    const [x0, y0, x1, y1] = t.crop
    const lines: TopoLine[] = []
    for (const i of idx) {
      const pts = c.routes[i].pts
      if (!pts || pts.length < 2) continue
      const points: Point[] = pts.map((q) => [+((q[0] - x0) / (x1 - x0)).toFixed(4), +((q[1] - y0) / (y1 - y0)).toFixed(4)])
      const belays = pts.map((q, j) => (q.length === 3 && j < pts.length - 1 ? j : -1)).filter((j) => j > 0)
      lines.push({ routeId: routes[i].id, points, belays: belays.length ? belays : undefined })
    }
    return {
      id: `${c.id}-s${k}`,
      name: t.sector || c.name,
      topo: t.img ? { image: t.img, aspect: t.aspect, lines } : undefined,
      routes: idx.map((i) => routes[i]),
    }
  })
  const styles = [...new Set(routes.map((r) => r.type).filter((t) => t !== 'boulder'))] as Crag['styles']
  return {
    id: c.id,
    name: c.name,
    region: c.region,
    address: c.area,
    location: { lat: c.lat, lng: c.lng, approximate: !c.latlng_confident },
    styles,
    description: c.notes ?? '',
    approach: [c.approach, c.descent && `하강: ${c.descent}`, c.gear && `장비: ${c.gear}`].filter(Boolean).join('\n'),
    parking: c.parking,
    updatedAt: '2026-12-04',
    sources: c.sources.map((s) => ({ id: `${c.id}:${s.id}`, kind: s.kind, title: s.title, url: s.url, author: s.author, date: s.date, permission: 'reference', accessedAt: '2026-12-04', note: s.what })),
    sectors,
  }
}

const all = Object.values(files)
export const webCrags: Crag[] = all.filter((c) => !c.mergeInto).map(toCrag)

/** mergeInto 가 있는 조사 결과를 기존 암장의 섹터로 붙인다 */
export function mergeWebSectors(crags: Crag[]): Crag[] {
  const extra = all.filter((c) => c.mergeInto)
  return crags.map((t) => {
    const mine = extra.filter((c) => c.mergeInto === t.id)
    if (!mine.length) return t
    const parts = mine.map(toCrag)
    return {
      ...t,
      sectors: [...t.sectors, ...parts.flatMap((p) => p.sectors)],
      sources: [...t.sources, ...parts.flatMap((p) => p.sources)],
    }
  })
}
