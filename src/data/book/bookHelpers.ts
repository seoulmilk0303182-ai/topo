import { gradeValue, hardestPitch } from '../../lib/grades'
import type { Crag, Pitch, Point, Route, RouteCheck, Sector, Source, Topo, TopoLine } from '../../types'

/**
 * 「한국의 암벽」 개념도 모음(1·2권, 사용자 제공 PDF)에서 읽은 데이터.
 * 좌표는 페이지 이미지(바르게 돌린 상태) 기준 % — [x, y] 또는 [x, y, 1](1 = 피치 끝 확보점).
 */
export type BP = [number, number] | [number, number, 1]
export interface BookRoute {
  n: number
  name: string
  /** 피치별 난이도 (확보점 순서). 모르면 '?' */
  p: (string | [string, number])[]
  pts?: BP[]
  type?: Route['type']
  notes?: string
  /** 피치별은 모르고 전체 최고 난이도만 알 때 */
  g?: string
  /** 책 밖 자료로 채운 난이도의 확인 상태 (메모에 출처) */
  chk?: 'single' | 'confirmed' | 'conflict'
  /** 볼트(확보물) 수 — 책의 표·그림 */
  b?: number
}
export interface BookPage {
  vol: 1 | 2
  page: number
  orig?: number
  title: string
  img?: string
  aspect?: number
  crop?: [number, number, number, number]
  routes: BookRoute[]
}

export const BOOK_SRC = (vol: 1 | 2, page: number, orig: number | undefined, title: string): Source => ({
  id: `book${vol}-${page}`,
  kind: 'guidebook',
  title: `「한국의 암벽」 개념도 모음 ${vol}권 — ${title}`,
  author: '사용자 제공 PDF',
  date: orig ? `원본 ${orig}쪽` : undefined,
  permission: 'reference',
  accessedAt: '2026-12-02',
  note: `${vol}권 ${page}쪽`,
})

const norm = (s: string) => s.replace(/[\s·()（）'"\-~.,/]/g, '').replace(/길$/, '').toLowerCase()

function compare(br: Route, old: Route | undefined, srcId: string): RouteCheck {
  if (!old) return { status: 'single', note: '「한국의 암벽」 단독 자료' }
  const variants: NonNullable<RouteCheck['variants']> = []
  const op = old.pitches?.map((p) => p.grade) ?? [old.grade]
  const np = br.pitches?.map((p) => p.grade) ?? [br.grade]
  const same = (a: string, b: string) => {
    if (a === '?' || b === '?') return true
    const va = gradeValue(a), vb = gradeValue(b)
    if (va === null || vb === null) return a.replace(/\s/g, '').toUpperCase() === b.replace(/\s/g, '').toUpperCase()
    return Math.abs(va - vb) <= 0.13
  }
  if (op.length === np.length) {
    np.forEach((g, i) => { if (!same(g, op[i])) variants.push({ label: np.length > 1 ? `${i + 1}피치` : '난이도', values: [{ value: g, sources: [srcId] }, { value: op[i], sources: old.sources ?? [] }] }) })
  } else {
    variants.push({ label: '피치 구성', values: [{ value: np.join(' · '), sources: [srcId] }, { value: op.join(' · '), sources: old.sources ?? [] }] })
  }
  return variants.length
    ? { status: 'conflict', note: '「한국의 암벽」과 기존 자료 비교', variants }
    : { status: 'confirmed', note: '「한국의 암벽」과 기존 자료 일치' }
}

function toTopo(pg: BookPage, routes: Route[], data: BookRoute[]): Topo | undefined {
  if (!pg.img || !pg.aspect || !pg.crop) return undefined
  const [x0, y0, x1, y1] = pg.crop
  const lines: TopoLine[] = []
  data.forEach((d, i) => {
    if (!d.pts || d.pts.length < 2) return
    const points: Point[] = d.pts.map((p) => [+((p[0] - x0) / (x1 - x0)).toFixed(4), +((p[1] - y0) / (y1 - y0)).toFixed(4)])
    const belays = d.pts.map((p, k) => (p.length === 3 && k < d.pts!.length - 1 ? k : -1)).filter((k) => k > 0)
    lines.push({ routeId: routes[i].id, points, belays: belays.length ? belays : undefined })
  })
  return { image: pg.img, aspect: pg.aspect, lines }
}

export function bookSector(pg: BookPage, existing: Route[] = [], prefix = `b${pg.vol}p${pg.page}-`): { sector: Sector; source: Source } {
  const source = BOOK_SRC(pg.vol, pg.page, pg.orig, pg.title)
  const sid = source.id!
  const byName = new Map(existing.map((r) => [norm(r.name), r]))
  const routes: Route[] = pg.routes.map((d) => {
    const pitches: Pitch[] = d.p.map((x) => (typeof x === "string" ? { grade: x } : { grade: x[0], lengthM: x[1] }))
    const total = pitches.reduce((a, p) => a + (p.lengthM ?? 0), 0)
    const multi = pitches.length > 1
    const r: Route = {
      id: prefix + d.n,
      number: d.n,
      name: d.name,
      grade: d.g ?? hardestPitch(pitches.map((p) => p.grade)),
      type: d.type ?? (multi ? 'multipitch' : 'sport'),
      lengthM: total || undefined,
      bolts: d.b,
      pitches: multi ? pitches : undefined,
      // 볼트 수는 따로 보이므로 메모의 같은 말은 뺀다
      notes: d.b ? d.notes?.replace(/\s*bolts 는 [^.]*개수\.?/g, '').replace(/[.,]?\s*볼트 \d+개\s*$/, '').trim() || undefined : d.notes,
      sources: [sid],
    }
    const old = byName.get(norm(d.name))
    r.check = compare(r, old, sid)
    if (!old) {
      const cn = d.notes ?? ''
      const sent = (re: RegExp) => cn.split(/\.\s+/).find((s) => re.test(s)) ?? cn
      if (d.chk === 'conflict' || /불일치/.test(cn)) r.check = { status: 'conflict', note: sent(/불일치/) }
      else if (d.chk === 'confirmed') r.check = { status: 'confirmed', note: '책 밖의 자료 둘 이상이 같은 난이도 — 메모의 출처 참고' }
      else if (d.chk === 'single' || /책에 없어|블로그|안내문|루트표|난이도표|후기|Walls/.test(cn)) r.check = { status: 'single', note: '난이도는 책이 아닌 다른 자료 기준 — 메모의 출처 참고' }
    }
    if (old?.sources) r.sources = [sid, ...old.sources]
    return r
  })
  return {
    sector: {
      id: `book${pg.vol}-${pg.page}`,
      name: pg.title,
      topo: toTopo(pg, routes, pg.routes),
      routes,
    },
    source,
  }
}

/** 기존 암장에 책 섹터를 덧붙이거나, 없으면 새 암장 생성 */
export function withBook(crag: Crag, pages: BookPage[]): Crag {
  const allOld = crag.sectors.flatMap((s) => s.routes)
  const out = { ...crag, sectors: [...crag.sectors], sources: [...crag.sources] }
  for (const pg of pages) {
    const { sector, source } = bookSector(pg, allOld)
    out.sectors.push(sector)
    if (!out.sources.some((s) => s.id === source.id)) out.sources.push(source)
  }
  return out
}

export function newBookCrag(meta: Omit<Crag, 'sectors' | 'sources' | 'updatedAt' | 'styles'> & { styles?: Crag['styles'] }, pages: BookPage[]): Crag {
  return withBook({ styles: ['multipitch', 'trad'], ...meta, sectors: [], sources: [], updatedAt: '2026-12-02' } as Crag, pages)
}
