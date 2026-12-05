import { gradeValue } from './grades'
import { routeKey } from './groups'
import type { Crag } from '../types'

/** 목록 필터용으로 설명 글에서 뽑은 특징 (scripts/build-data.mjs 가 색인에 넣는다) */
export interface CragTags {
  /** 벽 방향: '남향' '동향' … (글에 적혀 있을 때만) */
  aspect?: string
  /** 겨울에 따뜻함 (남향·양지·"겨울에도 좋다" 등) */
  winter?: boolean
  /** 여름에 시원함 (북향·그늘·"여름에도 좋다" 등) */
  summer?: boolean
  /** 주차 → 바위 걷는 시간(분). 글에 적혀 있을 때만 */
  approachMin?: number
  /** 5.10a 이하 루트 수 (같은 이름은 한 번) */
  easy: number
}

const ASPECT = /(남동|남서|북동|북서|동|서|남|북)(?:향|쪽을\s*향)/
const SUNNY = /하루\s*종일\s*해|해가\s*(?:잘|오래)\s*(?:들|드)|양지\s*바른|볕이?\s*잘/
const WINTER = /겨울(?:철)?(?:에도|에|철에)?\s*(?:등반하기\s*)?(?:좋|따뜻|할\s*만|가능|추천)|겨울\s*암장|동계\s*(?:등반|훈련)지/
const SHADY = /하루\s*(?:종일|대부분)\s*그늘|대부분\s*그늘|그늘이\s*(?:많|지는|져)|숲\s*그늘|해가\s*(?:늦게|잘\s*안)\s*(?:들|드)/
const SUMMER = /여름(?:철)?(?:에도|에)?\s*(?:등반하기\s*)?(?:좋|시원|할\s*만|추천)|여름\s*암장/
const NOT_SUMMER = /여름(?:엔|에는)?\s*(?:상당히\s*|매우\s*|너무\s*)?(?:덥|더움|더울)/

/** 걷는 시간: '차로 20분' 같은 이동은 빼고, '없음'·'도로 바로 위' 는 0분 */
export function approachMinutes(text: string): number | undefined {
  if (!text) return undefined
  const t = text.replace(/\s+/g, ' ')
  if (/어프로치\s*(?:가\s*)?(?:없|0\s*분)|(?:도로|주차장?)\s*(?:바로\s*)?(?:위|옆|앞)(?:\s|,|\(|$)|주차\s*후\s*(?:바로|내려서\s*바로)/.test(t)) return 0
  let best: number | undefined
  for (const m of t.matchAll(/(?:(\d+)\s*시간\s*)?(?:(?:약|대략)\s*)?(\d+)?\s*(?:~\s*(\d+)\s*)?(분|시간)/g)) {
    const before = t.slice(Math.max(0, m.index! - 8), m.index!)
    if (/차로|차량|운전|버스|택시|IC|나들목|역에서|터미널/.test(before)) continue
    let min: number
    if (m[4] === '시간') {
      if (!m[2] && !m[3]) continue
      min = Number(m[3] ?? m[2]) * 60
    } else {
      if (!m[2]) continue
      min = Number(m[1] ?? 0) * 60 + Number(m[3] ?? m[2])
    }
    if (min > 300) continue
    // 처음 나온 걷는 시간이 보통 주차→바위 전체. 이어 나오는 '1분 더' 같은 건 더하지 않는다
    if (best === undefined) best = min
  }
  return best
}

export function cragTags(c: Crag): CragTags {
  const txt = [c.description, c.approach, c.parking, ...(c.cautions ?? []), c.field?.approach, c.field?.rules, ...c.sectors.map((s) => s.description)].filter(Boolean).join(' ')
  const a = ASPECT.exec(txt)
  const aspect = a ? `${a[1]}향` : undefined
  const southish = !!aspect && aspect.startsWith('남')
  const northish = !!aspect && aspect.startsWith('북')
  const winter = southish || SUNNY.test(txt) || WINTER.test(txt)
  const summer = !NOT_SUMMER.test(txt) && (northish || SHADY.test(txt) || SUMMER.test(txt))
  const seen = new Set<string>()
  let easy = 0
  for (const s of c.sectors)
    for (const r of s.routes) {
      const v = gradeValue(r.grade)
      if (v === null || v > 10.001) continue
      const k = routeKey(r.name) ?? r.id
      if (seen.has(k)) continue
      seen.add(k)
      easy++
    }
  const approachMin = approachMinutes([c.approach, c.field?.approach].filter(Boolean).join(' '))
  return { aspect, winter: winter || undefined, summer: summer || undefined, approachMin, easy }
}
