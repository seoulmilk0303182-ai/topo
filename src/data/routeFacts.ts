import type { Crag, Pitch, Route, Source } from '../types'
import { routeKey } from '../lib/groups'
import data from './routeFacts.json'

/**
 * 조사로 찾은 루트 사실 (routeFacts.json): 길이·볼트 수·미상 난이도·하강·출발점, 암장의 길 안내·루트 찾는 법.
 *
 * {
 *   "<암장 id>": {
 *     "src": { "a": [제목, 주소, 글쓴이, 날짜, 무엇을 참고했나] },
 *     "descent"?: "…", "find"?: "…", "nav"?: { "q": "내비에 넣을 이름/주소", "lat"?, "lng"? }, "csrc"?: ["a"],
 *     "routes": { "루트 이름|다른 이름": { "type"?: "multipitch", "len"?: 25, "bolts"?: 8, "grade"?: "5.10a",
 *                 "pitches"?: [[난이도|null, 길이|null, 볼트|null], …], "descent"?: "…", "start"?: "…", "src": ["a"] } }
 *   }
 * }
 *
 * 원칙: 출처에 적힌 것만. 이미 값이 있으면 덮지 않고, 다르면 메모에 '자료마다 다름'으로 남긴다.
 * 난이도는 기존 값이 '?'일 때만 채운다. 루트 이름은 routeKey 로 같은 암장의 모든 개념도에 있는 같은 루트에 붙인다.
 */
type Src = [string, string, (string | null)?, (string | null)?, (string | null)?]
type PitchFact = [string | null, number | null, number | null]
type RouteFact = { type?: Route['type']; len?: number; bolts?: number; grade?: string; pitches?: PitchFact[]; descent?: string; start?: string; note?: string; src: string[] }
type CragFact = { src: Record<string, Src>; descent?: string; find?: string; nav?: Crag['nav']; csrc?: string[]; routes?: Record<string, RouteFact> }
const FACTS = data as unknown as Record<string, CragFact>

const noGrade = (g?: string) => !g || g.includes('?')
/** '5.10d' 와 '5.10c/d', '5.12a~b' 와 '5.12a/b' 처럼 한쪽이 다른 쪽을 포함하면 같은 난이도로 본다 */
function sameGrade(a: string, b: string): boolean {
  const parse = (g: string) => g.replace(/\s/g, '').replace('~', '/').match(/^5\.(\d+)([a-d](?:[/-][a-d])?)?$/)
  const x = parse(a), y = parse(b)
  if (!x || !y) return routeKey(a) === routeKey(b)
  if (x[1] !== y[1]) return false
  const ls = (m: RegExpMatchArray) => new Set((m[2] ?? '').replace(/[/-]/g, '').split('').filter(Boolean))
  const p = ls(x), q = ls(y)
  if (!p.size || !q.size) return p.size === q.size
  return [...p].every((c) => q.has(c)) || [...q].every((c) => p.has(c))
}

function apply(r: Route, f: RouteFact, ids: string[], label: string): Route {
  const out: Route = { ...r }
  const notes: string[] = []
  // 피치 정보가 없던 루트에 출처의 피치표(2피치 이상)가 있으면 그대로 피치를 만든다
  const pitches = r.pitches?.length
    ? r.pitches.map((p) => ({ ...p }))
    : f.pitches && f.pitches.length > 1
      ? f.pitches.map((): Pitch => ({ grade: '?' }))
      : undefined
  if (f.len) {
    if (!r.lengthM) out.lengthM = f.len
    else if (Math.abs(r.lengthM - f.len) > 2) notes.push(`길이 자료마다 다름: ${r.lengthM}m / ${f.len}m(${label})`)
  }
  if (f.bolts) {
    if (!r.bolts) out.bolts = f.bolts
    else if (r.bolts !== f.bolts) notes.push(`볼트 수 자료마다 다름: ${r.bolts}개 / ${f.bolts}개(${label})`)
  }
  if (f.grade) {
    if (noGrade(r.grade)) {
      out.grade = f.grade
      if (pitches?.length === 1) pitches[0].grade = f.grade
      out.check = { status: ids.length > 1 ? 'confirmed' : 'single', note: ids.length > 1 ? '난이도: 자료 둘 이상이 같은 값' : '난이도는 한 자료 기준 — 출처 참고' }
    } else if (!sameGrade(r.grade, f.grade) && !r.check?.note?.includes(f.grade)) notes.push(`난이도 자료마다 다름: ${r.grade} / ${f.grade}(${label})`)
  }
  if (f.pitches && pitches && pitches.length === f.pitches.length) {
    f.pitches.forEach(([g, len, b], i) => {
      const p = pitches[i]
      if (g && noGrade(p.grade)) p.grade = g
      if (len && !p.lengthM) p.lengthM = len
      if (b && !p.bolts) p.bolts = b
    })
    out.pitches = pitches
    if (!out.lengthM) {
      const t = pitches.reduce((a, p) => a + (p.lengthM ?? 0), 0)
      if (pitches.every((p) => p.lengthM)) out.lengthM = t
    }
    if (noGrade(out.grade) && pitches.every((p) => !noGrade(p.grade))) out.grade = f.grade ?? out.grade
  }
  if (f.type) out.type = f.type
  if (f.note) notes.push(f.note)
  if (f.descent && !r.descent) out.descent = f.descent
  if (f.start && !r.start) out.start = f.start
  if (notes.length) out.notes = [r.notes, ...notes].filter(Boolean).join('. ')
  out.sources = [...new Set([...(r.sources ?? []), ...ids])]
  return out
}

export function withRouteFacts(list: Crag[]): Crag[] {
  return list.map((c) => {
    const t = FACTS[c.id]
    if (!t) return c
    const sources: Source[] = [...c.sources]
    const idOf = new Map<string, string>()
    for (const [k, [title, url, author, date, note]] of Object.entries(t.src ?? {})) {
      const hit = sources.find((s) => s.url && s.url === url)
      if (hit?.id) idOf.set(k, hit.id)
      else {
        const id = `fact-${sources.length + 1}`
        sources.push({ id, kind: /cafe\./.test(url) ? 'cafe' : 'blog', title, url, author: author ?? undefined, date: date ?? undefined, note: note ?? '길이·볼트·하강', permission: 'reference' })
        idOf.set(k, id)
      }
    }
    const ids = (ks: string[] = []) => ks.map((k) => idOf.get(k) ?? k)
    const byKey = new Map<string, RouteFact>()
    for (const [name, f] of Object.entries(t.routes ?? {})) for (const n of name.split('|')) {
      const k = routeKey(n)
      if (k) byKey.set(k, f)
    }
    const srcLabel = (ks: string[]) => ks.map((k) => sources.find((s) => s.id === idOf.get(k))?.author ?? '').filter(Boolean).join('·') || '다른 자료'
    const field = t.descent && !c.field?.descent ? { ...(c.field ?? { src: [] }), descent: t.descent, src: [...(c.field?.src ?? []), ...ids(t.csrc).map((i) => sources.find((s) => s.id === i)?.title ?? i)] } : c.field
    return {
      ...c,
      sources,
      field,
      nav: c.nav ?? t.nav,
      find: c.find ?? t.find,
      sectors: c.sectors.map((s) => ({
        ...s,
        routes: s.routes.map((r) => {
          // 책 이름에 붙은 영문 병기('요반 Yoban')는 떼고도 찾아본다
          const f = [r.name, r.name.replace(/\s+[A-Za-z][A-Za-z0-9\s'.&-]*$/, '')].map(routeKey).map((k) => (k ? byKey.get(k) : undefined)).find(Boolean)
          return f ? apply(r, f, ids(f.src), srcLabel(f.src)) : r
        }),
      })),
    }
  })
}

/**
 * 메모에만 적혀 있던 숫자를 칸으로: '볼트 8개(a).' → bolts 8, '길이 10m(a)·12m(b)' → lengthM 10 (다르다는 문장은 메모에 남김).
 * 싱글피치만 (멀티피치 메모의 볼트 수는 피치별로 splitPitchNotes 가 나눔).
 */
export function withNoteNumbers(list: Crag[]): Crag[] {
  const BOLT = /(^|[.\s])볼트\s?(?:수\s?)?(\d{1,2})\s?개(\([a-z,·]+\))?\.?(?=\s|$)/
  const LEN = /(^|[.\s])(?:루트표\s)?(?:길이|높이)(?:는)?\s?(?:약\s?)?(\d{1,2})\s?m(\([a-z,·]+\))?\.?(?=\s|$)/
  return list.map((c) => ({
    ...c,
    sectors: c.sectors.map((s) => ({
      ...s,
      routes: s.routes.map((r) => {
        if (!r.notes || (r.pitches?.length ?? 1) > 1) return r
        let notes = r.notes
        const out: Route = { ...r }
        const b = !r.bolts && notes.match(BOLT)
        if (b) {
          out.bolts = +b[2]
          // '볼트 수 6개(a)·8개(b)' 처럼 다른 값이 함께 있으면 그 문장은 남긴다
          if (!/개\([a-z]\)\s?·\s?\d+개/.test(notes.slice(b.index! + b[0].length - 6, b.index! + b[0].length + 12))) notes = notes.replace(b[0], b[1]).trim()
        }
        const l = !r.lengthM && notes.match(LEN)
        if (l) {
          out.lengthM = +l[2]
          if (!/m\([a-z]\)\s?·\s?\d+m/.test(notes.slice(l.index!, l.index! + l[0].length + 12))) notes = notes.replace(l[0], l[1]).trim()
        }
        if (out.bolts === r.bolts && out.lengthM === r.lengthM) return r
        out.notes = notes.replace(/^[.\s]+/, '').replace(/\s{2,}/g, ' ') || undefined
        return out
      }),
    })),
  }))
}
