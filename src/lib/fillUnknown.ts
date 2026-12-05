import { hardestPitch } from './grades'
import { routeKey } from './groups'
import type { Crag, Route } from '../types'

const unknown = (g?: string) => !g || g.includes('?')

/**
 * 한 암장 안에서 같은 이름의 루트가 다른 개념도(섹터)에 난이도와 함께 나오면,
 * '?'로 남은 난이도·피치 난이도를 그 값으로 채운다. 값이 여럿으로 갈리면 채우지 않는다.
 */
export function fillFromSiblings(crags: Crag[]): Crag[] {
  return crags.map((c) => {
    const grades = new Map<string, Set<string>>()
    const pitches = new Map<string, string[][]>()
    for (const s of c.sectors)
      for (const r of s.routes) {
        const k = routeKey(r.name)
        if (!k) continue
        if (!unknown(r.grade)) grades.set(k, (grades.get(k) ?? new Set()).add(r.grade))
        if (r.pitches && r.pitches.length > 1) pitches.set(k, [...(pitches.get(k) ?? []), r.pitches.map((p) => p.grade)])
      }
    let changed = false
    const fix = (r: Route): Route => {
      const k = routeKey(r.name)
      if (!k) return r
      let out = r
      if (r.pitches && r.pitches.length > 1 && r.pitches.some((p) => unknown(p.grade))) {
        const others = (pitches.get(k) ?? []).filter((o) => o.length === r.pitches!.length)
        const ps = r.pitches.map((p, i) => {
          if (!unknown(p.grade)) return p
          const vals = new Set(others.map((o) => o[i]).filter((g) => !unknown(g)))
          return vals.size === 1 ? { ...p, grade: [...vals][0] } : p
        })
        if (ps.some((p, i) => p !== r.pitches![i])) out = { ...out, pitches: ps, grade: unknown(out.grade) ? hardestPitch(ps.map((p) => p.grade)) : out.grade }
      }
      const g = grades.get(k)
      if (unknown(out.grade) && g?.size === 1) out = { ...out, grade: [...g][0] }
      if (out !== r) {
        changed = true
        out = { ...out, notes: [r.notes, '일부 난이도는 같은 암장 다른 개념도 값'].filter(Boolean).join(' · ') }
      }
      return out
    }
    const sectors = c.sectors.map((s) => ({ ...s, routes: s.routes.map(fix) }))
    return changed ? { ...c, sectors } : c
  })
}

interface FillFile {
  sources: { id: string; kind: 'blog' | 'cafe' | 'web'; title: string; url: string; author: string; date: string; what: string }[]
  /**
   * 이름으로 맞추거나, 개념도에 번호만 있고 이름이 '?'인 루트는 sector(섹터 id) + n(개념도 번호)으로 맞춘다.
   * 번호로 맞출 때는 이름도 채운다. lengthM·bolts 는 비어 있을 때만.
   */
  routes: { crag: string; name: string; sector?: string; n?: number; grade?: string; pitches?: string[]; lengthM?: number; bolts?: number; src: string[]; agree?: string; note?: string }[]
}

const unknownName = (n: string) => !n.trim() || /\?|미상/.test(n)
const fillFiles = import.meta.glob<FillFile>('../data/fills/*.json', { eager: true, import: 'default' })

/** 인터넷 조사로 찾은 값(src/data/fills/*.json)으로 '?'만 채운다. 이미 있는 값은 건드리지 않는다 */
export function fillFromResearch(crags: Crag[]): Crag[] {
  let out = crags
  for (const [file, f] of Object.entries(fillFiles)) {
    const tag = file.replace(/^.*\//, '').replace(/\.json$/, '')
    out = out.map((c) => {
      const mine = f.routes.filter((r) => r.crag === c.name || r.crag === c.id)
      if (!mine.length) return c
      const byKey = new Map(mine.filter((r) => r.n === undefined).map((r) => [routeKey(r.name), r]))
      const byNum = new Map(mine.filter((r) => r.n !== undefined).map((r) => [`${r.sector}#${r.n}`, r]))
      const used = new Set<string>()
      const sectors = c.sectors.map((s) => ({
        ...s,
        routes: s.routes.map((r) => {
          const k = routeKey(r.name)
          const fr = byNum.get(`${s.id}#${r.number}`) ?? (k ? byKey.get(k) : undefined)
          if (!fr) return r
          let next = r
          if (fr.n !== undefined && unknownName(r.name) && fr.name) next = { ...next, name: fr.name }
          if (fr.lengthM && !next.lengthM) next = { ...next, lengthM: fr.lengthM }
          if (fr.bolts && !next.bolts) next = { ...next, bolts: fr.bolts }
          if (fr.note && !next.notes?.includes(fr.note)) next = { ...next, notes: [next.notes, fr.note].filter(Boolean).join(' · ') }
          if (fr.pitches && next.pitches && next.pitches.length === fr.pitches.length && next.pitches.some((p) => unknown(p.grade))) {
            const ps = next.pitches.map((p, i) => (unknown(p.grade) && !unknown(fr.pitches![i]) ? { ...p, grade: fr.pitches![i] } : p))
            next = { ...next, pitches: ps, grade: unknown(next.grade) ? hardestPitch(ps.map((p) => p.grade)) : next.grade }
          }
          // 피치 수가 달라도, 우리 쪽 피치 난이도를 하나도 모르면 출처의 피치 구성을 그대로 쓴다
          const allUnknown = !r.pitches || r.pitches.every((p) => unknown(p.grade))
          if (fr.pitches && fr.pitches.length > 1 && fr.pitches.length !== (r.pitches?.length ?? 1) && allUnknown && unknown(r.grade)) {
            const ps = fr.pitches.map((g) => ({ grade: g }))
            next = { ...next, pitches: ps, type: next.type === 'sport' ? 'multipitch' : next.type, grade: hardestPitch(ps.map((p) => p.grade)), lengthM: next.lengthM, notes: [next.notes, `피치 구성은 출처 기준(${fr.pitches.length}피치)`].filter(Boolean).join(' · ') }
          }
          if (unknown(next.grade) && fr.grade && !unknown(fr.grade)) next = { ...next, grade: fr.grade }
          if (next === r) return r
          fr.src.forEach((x) => used.add(x))
          const ids = fr.src.map((x) => `${tag}-${x}`)
          const conflict = !!fr.agree && /불일치|다름|다르/.test(fr.agree)
          // 메모 속 출처 기호(f1 …)를 글쓴이 이름으로
          const note = fr.agree?.replace(/\b(f\d+)\b/g, (m) => f.sources.find((x) => x.id === m)?.author || '자료')
          return {
            ...next,
            sources: [...new Set([...(r.sources ?? []), ...ids])],
            check: conflict ? { ...r.check, status: 'conflict' as const, note } : r.check,
          }
        }),
      }))
      if (!used.size) return c
      const add = f.sources
        .filter((s) => used.has(s.id) && !c.sources.some((o) => o.url === s.url))
        .map((s) => ({ id: `${tag}-${s.id}`, kind: s.kind, title: s.title, url: s.url, author: s.author, date: s.date, permission: 'reference' as const, accessedAt: '2026-12-04', note: s.what }))
      // 이미 같은 URL 출처가 있으면 그 id 로 바꿔 단다
      const remap = new Map(f.sources.flatMap((s) => {
        const o = c.sources.find((x) => x.url === s.url)
        return o?.id ? [[`${tag}-${s.id}`, o.id] as [string, string]] : []
      }))
      const fixIds = (r: Route) => (r.sources ? { ...r, sources: [...new Set(r.sources.map((x) => remap.get(x) ?? x))] } : r)
      return { ...c, sources: [...c.sources, ...add], sectors: sectors.map((s) => ({ ...s, routes: s.routes.map(fixIds) })) }
    })
  }
  return out
}
