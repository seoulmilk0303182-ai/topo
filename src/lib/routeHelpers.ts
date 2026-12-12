import { hardestPitch } from './grades'
import type { Pitch, Point, Route, RouteCheck, RouteType, TopoLine } from '../types'

/**
 * 데이터 작성용 헬퍼. 안내판 표처럼 한 줄에 한 루트를 적을 수 있게 한다.
 *   sp(1, '비몽사몽', '5.8', 15, 2, '이용대', { sources: ['board'] })
 *   mp(4, '블루버드', [['5.9', 20, 7], ['5.10a', 15, 4]], '김순봉 / 서강호')
 */
type Extra = Partial<Omit<Route, 'number' | 'name'>> & { prefix?: string }

export function sp(number: number, name: string, grade: string, lengthM?: number, bolts?: number, firstAscent?: string, extra: Extra = {}): Route {
  const { prefix = 'r', ...rest } = extra
  return { id: `${prefix}${number}`, number, name, grade, type: 'sport', lengthM, bolts, firstAscent, ...rest }
}

export type PitchRow = [grade: string, lengthM?: number, bolts?: number, gear?: string]

export function mp(number: number, name: string, rows: PitchRow[], firstAscent?: string, extra: Extra = {}): Route {
  const { prefix = 'r', ...rest } = extra
  const pitches: Pitch[] = rows.map(([grade, lengthM, bolts, gear]) => ({ grade, lengthM, bolts, gear }))
  const total = pitches.reduce((n, p) => n + (p.lengthM ?? 0), 0)
  const bolts = pitches.reduce((n, p) => n + (p.bolts ?? 0), 0)
  const type: RouteType = rest.type ?? 'multipitch'
  return {
    id: `${prefix}${number}`,
    number,
    name,
    grade: hardestPitch(pitches.map((p) => p.grade)),
    type,
    lengthM: total || undefined,
    bolts: bolts || undefined,
    firstAscent,
    pitches,
    ...rest,
  }
}

export const confirmed = (note?: string): RouteCheck => ({ status: 'confirmed', note })
export const single = (note?: string): RouteCheck => ({ status: 'single', note })
export function conflict(note: string | undefined, ...variants: [label: string, ...values: [value: string, sources: string[]][]][]): RouteCheck {
  return {
    status: 'conflict',
    note,
    variants: variants.map(([label, ...values]) => ({ label, values: values.map(([value, sources]) => ({ value, sources })) })),
  }
}

/** 결정적 흔들림 (같은 입력이면 같은 모양) */
function wobble(i: number, k: number) {
  return Math.sin(i * 12.9898 + k * 78.233) * 0.5
}

export interface AutoLayout {
  /** 왼쪽·오른쪽 출발점 x (0~1) */
  x0: number
  x1: number
  /** 출발점 y, 가장 긴 루트의 꼭대기 y */
  bottom: number
  top: number
  /** top에 해당하는 길이(m). 생략하면 가장 긴 루트 */
  maxLen?: number
  /** 좌우 흔들림 폭 */
  sway?: number
  /** 꼭대기에서 x가 기울어지는 정도 (부채꼴) */
  fan?: number
  /** 길이 정보가 없을 때 선 길이로 쓸 값 (예: 볼트 수 × 2) */
  lengthOf?: (r: Route) => number
}

/**
 * 루트 순서와 피치 길이만으로 개념도 선을 자동 배치.
 * 안내판 사진의 정확한 선을 따라 그린 것이 아니라 "왼쪽→오른쪽 순서, 길이 비율,
 * 피치별 확보점 위치"를 보여주는 도식이다.
 */
export function autoLines(routes: Route[], o: AutoLayout): TopoLine[] {
  const n = routes.length
  const lens = routes.map((r) => r.pitches?.reduce((a, p) => a + (p.lengthM ?? 0), 0) || r.lengthM || o.lengthOf?.(r) || 15)
  const maxLen = o.maxLen ?? Math.max(...lens)
  const scale = (o.bottom - o.top) / maxLen
  const sway = o.sway ?? 0.012
  const fan = o.fan ?? 0
  return routes.map((r, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1)
    const x = o.x0 + (o.x1 - o.x0) * t
    const segs = r.pitches?.length ? r.pitches.map((p) => p.lengthM ?? lens[i] / r.pitches!.length) : [lens[i]]
    const pts: Point[] = [[x, o.bottom]]
    const belays: number[] = []
    let cum = 0
    segs.forEach((len, k) => {
      const midCum = cum + len / 2
      cum += len
      const lean = (c: number) => fan * (t - 0.5) * (c / maxLen)
      const ym = o.bottom - midCum * scale
      const ye = o.bottom - cum * scale
      pts.push([+(x + lean(midCum) + wobble(i, k * 2 + 1) * sway).toFixed(4), +ym.toFixed(4)])
      pts.push([+(x + lean(cum) + wobble(i, k * 2 + 2) * sway * 0.6).toFixed(4), +ye.toFixed(4)])
      if (k < segs.length - 1) belays.push(pts.length - 1)
    })
    return { routeId: r.id, points: pts, belays: belays.length ? belays : undefined }
  })
}

/** 3.5 → '3-1' (안내판의 끼움 번호) */
export const numLabel = (n: number) => (Number.isInteger(n) ? String(n) : `${Math.floor(n)}-1`)

const PITCH_HEAD = /^(\d{1,2})\s*(?:P|피치)(?:\s*[~\-]\s*(\d{1,2})\s*(?:P|피치)?)?\s*(?:[:：]\s*|(?:는|은)\s+)?/

/**
 * 멀티피치 루트 설명을 피치별로 나눈다.
 *   "볼트 수 1P 5 / 2P 6 (안내판). 1P 크럭스 3번 볼트. 2P …" → bolts[0]=5, byPitch[0]='크럭스 3번 볼트', …
 * 'NP'로 시작하는 문장만 그 피치로 보내고, 나머지는 general 에 남긴다.
 */
export function splitPitchNotes(notes: string | undefined, np: number) {
  const byPitch: string[] = Array(np).fill('')
  const bolts: (number | undefined)[] = Array(np).fill(undefined)
  if (!notes || np < 2) return { general: notes ?? '', byPitch, bolts }
  let text = notes.replace(/볼트\s*수?\s*[:：]?\s*((?:\d{1,2}\s*P\s*\d{1,2}\s*\/?\s*)+)(?:\([^)]*\))?\s*\.?/, (_, list: string) => {
    for (const m of list.matchAll(/(\d{1,2})\s*P\s*(\d{1,2})/g)) {
      const i = +m[1] - 1
      if (i >= 0 && i < np) bolts[i] = +m[2]
    }
    return ' '
  })
  // "볼트(쌍볼트 제외) 4/4/2/6/2/4/4/2" 처럼 피치 순서대로 적은 것
  text = text.replace(/볼트(?:\s*수)?\s*(?:\([^)]*\))?\s*[:：]?\s*(\d{1,2}(?:\s*\/\s*\d{1,2})+)\s*\.?/, (all, list: string) => {
    const ns = list.split('/').map((x) => +x.trim())
    if (ns.length !== np) return all
    ns.forEach((n, i) => (bolts[i] ??= n))
    return ' '
  })
  text = text.trim()
  const general: string[] = []
  /** "2P …" 로 시작하는 조각을 그 피치 칸에 넣는다. 피치 칸에 못 넣으면 false */
  const put = (seg: string) => {
    const s0 = seg.replace(/^첫\s*피치/, '1피치').replace(/^마지막\s*피치/, `${np}피치`)
    const m = s0.match(PITCH_HEAD)
    const i = m ? +m[1] - 1 : -1
    if (!m || i < 0 || i >= np) return false
    const rest = s0.slice(m[0].length)
    // "3피치까지만 하고 …" 는 그 피치 이야기가 아니다
    if (/^(까지|부터|만\s|이후|이상|이하)/.test(rest)) return false
    // "5P→6P 사이 …" 처럼 피치 번호가 문장의 일부면 문장 그대로 둔다
    let body = /^[→~\-]/.test(rest) ? s0.replace(/\.$/, '') : (m[2] ? `(~${m[2]}P) ` : '') + rest.replace(/\.$/, '')
    // "선물(볼트4, 슬랩)" 의 볼트 수는 볼트 칸으로
    if (bolts[i] === undefined && !m[2])
      body = body.replace(/볼트\s*(\d{1,2})(?![.\d])\s*개?(?!\s*번)\s*(?:,\s*)?/, (_, n: string) => {
        bolts[i] = +n
        return ''
      })
    body = body.replace(/\(\s*\)/g, '').replace(/\(\s*,\s*/g, '(').replace(/\s*,\s*\)/g, ')').trim()
    byPitch[i] = byPitch[i] ? `${byPitch[i]}. ${body}` : body
    return true
  }
  for (const s of text.split(/(?<=[.。])\s+(?=\S)/)) {
    // "피치 이름: 1P 선물(…) / 2P 김밥두줄(…) / …" 처럼 한 문장에 피치를 나열한 것
    const at = s.search(/\d{1,2}\s*(?:P|피치)(?![A-Za-z])/)
    if (at >= 0) {
      const head = s.slice(0, at).trim()
      // 마지막 조각 뒤 " · 인기 …" 같은 일반 메모는 떼어 둔다
      const [list, ...tail] = s.slice(at).split(/\s+·\s+/)
      const segs = list.split(/\s*[/,;]\s*(?=\d{1,2}\s*(?:P|피치)(?![A-Za-z]))/)
      if (segs.length >= 2 && segs.every((g) => PITCH_HEAD.test(g)) && segs.every(put)) {
        // "피치 이름:" 같은 머리말만 있으면 버리고, 내용이 있으면 남긴다
        if (head && !/^[^.]{0,12}[:：]$/.test(head)) general.push(head)
        if (tail.length) general.push(tail.join(' · '))
        continue
      }
    }
    if (put(s)) continue
    if (s.trim()) general.push(s.trim())
  }
  return { general: general.join(' '), byPitch, bolts }
}

/** 교차 확인 메모에서 '일치' 이야기는 빼고 다른 점만 짧게 남긴다 */
export function conflictNote(note: string | undefined) {
  if (!note) return ''
  return note
    .split(/(?<=[.;])\s+|\s+—\s+/)
    .map((s) => s.trim().replace(/;$/, '').replace(/\.$/, '').replace(/^불일치\s*[:：]\s*/, ''))
    .filter((s) => s && (!/일치|동일|같음/.test(s) || /불일치/.test(s)) && !/^최고 난이도/.test(s))
    .join('. ')
}

/**
 * 메모에서 장비 문장을 떼어 낸다. "퀵드로 10개, 캠 소형·중형" 처럼 장비 이름으로 시작하는 문장만
 * (문장 중간의 "…캠 1세트 필요" 는 어느 피치 얘기인지가 앞에 있으므로 메모에 그대로 둔다)
 * gear 가 따로 있으면 그것을 앞에 둔다.
 */
const GEAR_HEAD = /^(?:필요\s*)?(?:장비|준비물|퀵\s*드로|퀵|캠|프렌드|너트|스토퍼|슬링|하켄|볼트\s*\d)/
export function splitGear(notes: string | undefined, gear?: string): { gear: string; rest: string } {
  const found: string[] = gear ? [gear] : []
  const keep: string[] = []
  for (const sent of (notes ?? '').split(/(?<=[.。])\s+/)) {
    const t = sent.trim()
    if (!t) continue
    if (GEAR_HEAD.test(t) && t.length <= 80) found.push(t.replace(/^(?:필요\s*)?(?:장비|준비물)\s*[:：]?\s*/, '').replace(/\.$/, ''))
    else keep.push(t)
  }
  return { gear: [...new Set(found)].join(' · '), rest: keep.join(' ') }
}
