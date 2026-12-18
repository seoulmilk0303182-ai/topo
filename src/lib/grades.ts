/**
 * YDS(5.x) 난이도를 숫자로 변환해 정렬·필터·색상 구분에 사용.
 * 5.9 = 9, 5.10a = 10.0, 5.10b = 10.25, 5.10c = 10.5, 5.10d = 10.75
 * 슬래시 표기(5.11c/d)는 중간값.
 */
const LETTER: Record<string, number> = { a: 0, b: 0.25, c: 0.5, d: 0.75 }

export function gradeValue(grade: string): number | null {
  const g = grade.trim().toLowerCase()
  const v = /^v(\d+)/.exec(g)
  if (v) return 100 + Number(v[1]) // 볼더는 별도 영역
  const m = /^5\.(\d+)([abcd])?(?:\/([abcd])(?![0-9]))?([+-])?/.exec(g)
  if (!m) return null
  const base = Number(m[1])
  let val = base
  if (m[2]) {
    val += LETTER[m[2]]
    if (m[3]) val = (val + base + LETTER[m[3]]) / 2
  } else if (base >= 10) {
    val += 0.375 // 문자 없는 5.10, 5.11 → 중간값
  }
  if (m[4] === '+') val += 0.2
  if (m[4] === '-') val -= 0.2
  return val
}

export interface GradeBand {
  key: string
  label: string
  color: string
  min: number
  max: number
}

/** 난이도 구간과 색상. 지도/개념도/목록이 모두 같은 색을 쓴다. */
export const GRADE_BANDS: GradeBand[] = [
  { key: 'easy', label: '~5.9', color: '#16a34a', min: -Infinity, max: 9.99 },
  { key: '10', label: '5.10', color: '#2563eb', min: 10, max: 10.99 },
  { key: '11', label: '5.11', color: '#d97706', min: 11, max: 11.99 },
  { key: '12', label: '5.12', color: '#dc2626', min: 12, max: 12.99 },
  { key: '13', label: '5.13+', color: '#7c3aed', min: 13, max: 99 },
]

const UNKNOWN_BAND: GradeBand = { key: 'unknown', label: '미정', color: '#6b7280', min: NaN, max: NaN }

export function gradeBand(grade: string): GradeBand {
  const v = gradeValue(grade)
  if (v === null || v >= 100) return UNKNOWN_BAND
  return GRADE_BANDS.find((b) => v >= b.min && v <= b.max) ?? UNKNOWN_BAND
}

export function gradeColor(grade: string): string {
  return gradeBand(grade).color
}

export const ROUTE_TYPE_LABEL: Record<string, string> = {
  sport: '스포츠',
  trad: '트래드',
  multipitch: '멀티피치',
  boulder: '볼더',
  mixed: '혼합',
}

/** 루트 종류 표기. 여러 피치인데 종류가 트래드·스포츠 등이면 '멀티피치(트래드)', 한 피치면 '단피치(스포츠)'처럼 적는다 */
export function routeTypeLabel(r: { type: string; pitches?: unknown[] }) {
  const t = ROUTE_TYPE_LABEL[r.type]
  if ((r.pitches?.length ?? 0) > 1 && r.type !== 'multipitch' && r.type !== 'ridge') return t ? `멀티피치(${t})` : '멀티피치'
  // 필터의 '단피치'와 같은 말로: '단피치(스포츠)'·'단피치(트래드)'
  if (r.type === 'sport' || r.type === 'trad') return `단피치(${t})`
  return t
}

/** 난이도 범위에 쓰는 자유등반 부분: '5.8/A4' → '5.8', '5.11+/A0' → '5.11+' ('5.11a/b'는 그대로) */
export function freeGrade(g: string) {
  return g.replace(/\s*\/\s*a\d.*$/i, '').trim()
}

/** 인공등반 피치 표기인지 */
export function isAid(grade: string) {
  return /인공|^a\d/i.test(grade.trim())
}

/** 피치 목록에서 가장 어려운 자유등반 난이도 */
export function hardestPitch(grades: string[]): string {
  let best: string | null = null
  for (const g of grades) {
    const v = gradeValue(g)
    if (v === null) continue
    if (best === null || v > gradeValue(best)!) best = g
  }
  return best ?? grades[0] ?? '?'
}
