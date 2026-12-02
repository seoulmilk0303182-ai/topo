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
