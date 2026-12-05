import { gradeValue, hardestPitch } from '../lib/grades'
import { autoLines, conflict, mp, single, sp } from '../lib/routeHelpers'
import type { Crag, Route, RouteCheck, Sector, Topo } from '../types'
import { routeKey } from '../lib/groups'
import { bookSector } from './book/bookHelpers'
import { BOOK_ENTRIES } from './book/generated'

/**
 * 북한산 인수봉 — 대표 멀티피치 루트
 *
 * 피치마다 난이도가 다르므로 피치별로 출처를 비교했다.
 *  - sanbit : 산빛산악회 인수봉 등반 개념도 (피치 길이·최고 난이도·장비·인기도)
 *  - old    : 옛 인수봉 루트 개요표 (2014년 카페 재게시, 원 출처 미상)
 *  - 최근(2019~2026) 등반 기록 블로그
 * 주의: 피치 구분은 자료마다 다를 수 있다 (예: 취나드A '0피치').
 */

const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]

const east: Route[] = [
  mp(1, '의대길', [['5.8', 27], ['5.10a', 22], ['A0', 12], ['5.8', 28], ['5.6', 20], ['5.10a', 27]], '서울의대 산악부', {
    prefix: 'e',
    sources: ['sanbit', 'ob_uidae', 'dl2019', 'old'],
    notes: '오아시스 우측 상부에서 출발. 3피치는 인공(A0). 보통 5피치에서 종료 후 하강 (60m 로프 1동으로 여러 번). 퀵드로 10개, 소형 캠',
    check: conflict(
      '1·3·4피치는 일치',
      v('2피치', ['5.10a', ['ob_uidae', 'dl2019']], ['5.9', ['old']]),
      v('5피치', ['5.6', ['ob_uidae', 'old']], ['5.8', ['dl2019']]),
      v('6피치', ['5.10a', ['ob_uidae', 'sanbit']], ['5.10b', ['old']]),
    ),
  }),
  mp(2, '취나드 B', [['5.7', 35], ['5.8', 37], ['5.6', 25], ['5.8', 40], ['5.6', 40]], '이본 취나드 외 (1963)', {
    prefix: 'e',
    sources: ['sanbit', 'ob_chB', 'song2026', 'old'],
    notes: '대슬랩 우측 비석 앞 크랙에서 출발. 인수봉에서 가장 인기 있는 중급 크랙 루트. 퀵드로 10개, 캠 소형·중형',
    check: conflict(
      '1·2피치는 모든 자료 일치. 최고 난이도 5.8',
      v('3피치', ['5.6', ['ob_chB', 'song2026', 'sanbit', 'old']], ['5.7', ['olddesc']]),
      v('4피치', ['5.8', ['ob_chB', 'old', 'olddesc']], ['5.7', ['song2026', 'sanbit']]),
      v('5피치', ['5.6', ['ob_chB', 'song2026', 'sanbit', 'old']], ['5.7', ['olddesc']]),
      v('3·5피치 길이', ['25m · 40m', ['sanbit', 'old']], ['35m · 35m', ['ob_chB']]),
    ),
  }),
  mp(3, '취나드 A', [['5.6', 25], ['5.8', 35], ['5.10b', 40], ['5.6', 40]], '이본 취나드, 선우중옥, 이강오 (1963)', {
    prefix: 'e',
    sources: ['sanbit', 'sk2026', 'cs2026', 'old', 'cafe2014'],
    notes:
      "출발 전 '0피치'(약 21m, 5.6~5.7, 확보물 거의 없음)가 있음 — 옛 자료는 이를 1피치로 세어 크럭스가 4피치. 크럭스 피치는 오버행 크랙(40m), 캠 1세트 필요. 보통 크럭스 후 심우길 쪽으로 하강 (취나드A로 바로 하강하면 로프가 크랙에 끼기 쉬움)",
    check: conflict(
      '크럭스 난이도가 자료마다 다름',
      v('크럭스(3피치)', ['5.10b', ['sanbit', 'sk2026', 'olddesc']], ['5.10a', ['old', 'cafe2014']]),
      v('1피치', ['5.6', ['cs2026', 'sk2026']], ['5.7', ['old']]),
      v('0피치', ['5.6', ['sk2026', 'cafe2014']], ['5.7', ['old']]),
    ),
  }),
]

const southEast: Route[] = [
  mp(1, '크로니길', [['5.7', 26], ['5.7', 26], ['5.7', 29], ['5.8', 25], ['5.10a', 20], ['5.10a', 21], ['5.8', 26], ['5.7', 24], ['5.8', 40]], '크로니 산악회 (1970)', {
    prefix: 'k',
    sources: ['sanbit', 'r2024', 'lz2024', 'old', 'cafe2014'],
    notes: '인수봉에서 가장 긴 루트(9피치). 5피치 펜듈럼, 5~6피치 크랙이 핵심. 2~3피치를 한 번에 가기도 함',
    check: conflict(
      '1·4·9피치는 일치. 최고 난이도 5.10a',
      v('2피치', ['5.7', ['old', 'olddesc', 'lz2024']], ['5.8', ['r2024']]),
      v('3피치', ['5.7', ['old', 'olddesc']], ['5.8', ['r2024']]),
      v('5피치', ['5.10a', ['olddesc', 'r2024']], ['5.8 (펜듈럼)', ['old']]),
      v('6피치', ['5.10a', ['olddesc', 'r2024']], ['5.9', ['old', 'lz2024']]),
      v('7피치', ['5.8', ['olddesc', 'r2024', 'old']], ['5.7', ['lz2024']]),
      v('8피치', ['5.7', ['olddesc', 'r2024']], ['5.8', ['lz2024']]),
    ),
  }),
  mp(2, '인수 B', [['5.8', 37], ['5.8', 30], ['5.7', 30]], undefined, {
    prefix: 'k',
    sources: ['sanbit', 'cg2025', 'lh2025', 'old'],
    notes: '대슬랩 좌측 상부. 쉬운 크랙 루트로 입문 멀티피치에 많이 감. 1피치는 볼트 없이 오래된 하켄 하나 — 캠 중형·대형 필요',
    check: conflict(
      '1·3피치 일치',
      v('2피치', ['5.8 이하 (최고 5.8)', ['sanbit', 'cg2025']], ['5.9', ['old']]),
    ),
  }),
]

const south: Route[] = [
  mp(1, '하늘길', [['5.10a', 23], ['5.9', 17], ['5.10a', 26], ['5.8', 30], ['5.10c', 31], ['5.8', 40], ['5.10d', 20]], '우정 산악회', {
    prefix: 's',
    sources: ['sanbit', 'cs2025', 'old'],
    notes: '인수봉 남면. 마지막 7피치(5.10d)가 크럭스 — 두 번째 퀵 이후 트래버스 동작. 캠 0.5호 등 소형 필요',
    check: conflict(
      '1~6피치는 옛 개요표만 피치별 난이도가 있음 (출처 1곳)',
      v('7피치(크럭스)', ['5.10d', ['sanbit', 'cs2025']], ['5.10c', ['old']]),
    ),
  }),
]

const west: Route[] = [
  mp(1, '비둘기길', [['5.6', 35], ['5.7', 17], ['A0', 17], ['5.7', 20]], '비둘기 산악회 (1967)', {
    prefix: 'w',
    sources: ['im2023', 'old'],
    notes: '서면. 초급 멀티피치. 3피치는 퀵드로를 잡고 오르는 인공 구간',
    check: conflict(
      '4피치 일치',
      v('1피치', ['5.6', ['im2023']], ['5.7', ['old']]),
      v('2피치', ['5.7', ['im2023']], ['5.6', ['old']]),
      v('3피치', ['A0', ['im2023']], ['A1', ['old']]),
    ),
  }),
]


// ── 옛 개요표(old) ↔ 산빛 개념도(sanbit) 자동 비교 ─────────────
/** 반 등급 이내거나, 글자 없는 표기(5.10)가 같은 숫자대면 같은 난이도로 본다 */
function sameGrade(a: string, b: string) {
  const va = gradeValue(a)
  const vb = gradeValue(b)
  if (va === null || vb === null) return true
  const bare = (g: string) => /^5\.\d+$/.test(g)
  if ((bare(a) || bare(b)) && Math.floor(va) === Math.floor(vb)) return true
  return Math.abs(va - vb) <= 0.13
}
type Row = [string, number?]
interface SB { max: string; lens?: number[]; stars?: number }
const starText = (n?: number) => (n ? `인기 ${'★'.repeat(n)} (산빛)` : undefined)
const join = (...xs: (string | undefined)[]) => xs.filter(Boolean).join(' · ') || undefined

function compare(rows: Row[], sb?: SB): RouteCheck {
  if (!sb) return single('옛 개요표만 있음')
  const otMax = hardestPitch(rows.map((r) => r[0]))
  const variants: RouteCheck['variants'] = []
  const sbv = gradeValue(sb.max.split(' ')[0])
  const otv = gradeValue(otMax)
  const gradeDiff = sbv !== null && otv !== null && !sameGrade(sb.max.split(' ')[0], otMax)
  if (gradeDiff) variants.push({ label: '최고 난이도', values: [{ value: sb.max, sources: ['sanbit'] }, { value: otMax, sources: ['old'] }] })
  const otLens = rows.map((r) => r[1] ?? 0)
  if (sb.lens && (sb.lens.length !== otLens.length || sb.lens.some((l, i) => Math.abs(l - otLens[i]) > 3)))
    variants.push({ label: '피치 구성', values: [{ value: sb.lens.join('·') + 'm', sources: ['sanbit'] }, { value: otLens.join('·') + 'm', sources: ['old'] }] })
  return gradeDiff
    ? { status: 'conflict', note: '피치별 난이도는 옛 개요표 기준', variants }
    : { status: 'confirmed', note: '최고 난이도 일치 — 피치별 난이도는 옛 개요표 기준', variants: variants.length ? variants : undefined }
}
/** 자료끼리 최고 난이도가 다르면 안전하게 더 높은 값을 대표 난이도로 */
function higher(a: string, b: string) {
  const va = gradeValue(a.split(' ')[0])
  const vb = gradeValue(b.split(' ')[0])
  if (va === null) return b.split(' ')[0]
  if (vb === null) return a.split(' ')[0]
  return (vb > va ? b : a).split(' ')[0]
}
/** 루트별 카페 글(2014, 인수봉 총 루트정보)의 피치별 난이도 — 피치 번호 → 난이도 */
type HY = Record<number, string>
function addHy(check: RouteCheck, rows: Row[], hy?: HY): RouteCheck {
  if (!hy) return check
  const diffs: NonNullable<RouteCheck['variants']> = []
  let agree = 0
  for (const [k, g] of Object.entries(hy)) {
    const i = Number(k) - 1
    const og = rows[i]?.[0]
    if (!og || og === '?') continue
    if (sameGrade(og, g) || og.replace(/\/.*/, '') === g.replace(/\/.*/, '')) agree++
    else diffs.push({ label: `${k}피치`, values: [{ value: og, sources: ['old'] }, { value: g, sources: ['hy2014'] }] })
  }
  const variants = [...(check.variants ?? []), ...diffs]
  if (diffs.length) return { status: 'conflict', note: check.note, variants }
  if (agree >= 2 && check.status === 'single') return { status: 'confirmed', note: '옛 개요표와 루트별 카페 글의 피치별 난이도 일치', variants: variants.length ? variants : undefined }
  return { ...check, variants: variants.length ? variants : undefined }
}
const ot = (prefix: string, n: number, name: string, rows: Row[], fa: string | undefined, sb?: SB, notes?: string, hy?: HY) => {
  const check = addHy(compare(rows, sb), rows, hy)
  const otMax = hardestPitch(rows.map((r) => r[0]))
  const grade = sb && check.status === 'conflict' ? higher(otMax, sb.max) : otMax
  return mp(n, name, rows, fa, {
    prefix, grade, sources: [...(sb ? ['old', 'sanbit'] : ['old']), ...(hy ? ['hy2014'] : [])],
    notes: join(notes, starText(sb?.stars), check.status === 'conflict' ? '대표 난이도는 두 자료 중 높은 값' : undefined),
    check,
  })
}
const sbOnly = (prefix: string, n: number, name: string, lens: number[], max: string, stars?: number, notes?: string) =>
  mp(n, name, lens.map((l) => ['?', l] as Row), undefined, {
    prefix, grade: max.split(' ')[0], sources: ['sanbit'], notes: join(`최고 ${max}`, notes, starText(stars)),
    check: single('산빛 개념도만 — 피치별 난이도 없음'),
  })
const one = (prefix: string, n: number, name: string, old?: [string, number?], sb?: [string, number?, number?], fa?: string, notes?: string): Route => {
  const grade = old && sb && !old[0].includes('?') && !sameGrade(old[0], sb[0]) ? higher(old[0], sb[0]) : (sb?.[0] ?? old![0])
  const sources = [old ? 'old' : null, sb ? 'sanbit' : null].filter(Boolean) as string[]
  let check: RouteCheck = single()
  if (old && sb) {
    const same = old[0].includes('?') || sameGrade(old[0], sb[0])
    check = same ? { status: 'confirmed', variants: old[0].includes('?') ? [{ label: '난이도', values: [{ value: sb[0], sources: ['sanbit'] }, { value: old[0], sources: ['old'] }] }] : undefined }
      : conflict(undefined, ['난이도', [sb[0], ['sanbit']], [old[0], ['old']]])
    if (old[1] && sb[1] && Math.abs(old[1] - sb[1]) > 4) check.variants = [...(check.variants ?? []), { label: '길이', values: [{ value: `${sb[1]}m`, sources: ['sanbit'] }, { value: `약 ${old[1]}m`, sources: ['old'] }] }]
  }
  return sp(n, name, grade, sb?.[1] ?? old?.[1], undefined, fa, { prefix, sources, notes: join(notes, starText(sb?.[2])), check })
}

// 동면 · 대슬랩 우측 (추가)
const eastMore: Route[] = [
  ot('e', 4, '심우길', [['5.6', 25], ['5.9', 13], ['5.7', 30], ['A0', 31]], '시민 산악회', { max: '5.10a A0', lens: [25, 13, 30, 31], stars: 4 }, '취나드A 오른쪽 크랙. 취나드A 크럭스 뒤 하강로로도 씀', { 1: '5.6', 3: '5.7', 4: '5.6/A0' }),
  ot('e', 5, '벗길', [['5.10a', 25], ['5.10d', 20], ['5.10a', 28], ['5.9/A0', 40], ['5.7', 35]], '아기발 산악회', { max: '5.10d', lens: [25, 20, 28, 40, 35], stars: 4 }, '취나드A 1피치 테라스 왼쪽 슬랩', { 1: '5.10a', 2: '5.10b', 3: '5.10a', 4: '5.9/A0', 5: '5.7' }),
  sbOnly('e', 6, '은정길', [30, 25, 40], '5.10b A0', 2, '대슬랩 우측'),
  sbOnly('e', 7, '비원길', [35, 35, 35, 12, 35], '5.11b/c A0', 2, '대슬랩 우측. 4피치 부근 5.11b/c 페이스'),
  sbOnly('e', 8, '양지길', [35, 37, 30], '5.11a', 4, '취나드B 1피치에서 출발'),
]
// 동면 · 오아시스
const oasis: Route[] = [
  ot('o', 1, '궁형길', [['5.9', 30], ['5.7', 30], ['5.10a', 30], ['5.11b', 25]], '동양 산악회', { max: '5.11b', lens: [30, 30, 30, 25], stars: 5 }, '오아시스 우측 상부. 의대길 1피치 변형으로도 씀. 옛 개요표 1피치 표기가 "5.5~5.9"로 불분명', { 1: '5.8', 2: '5.7', 3: '5.10a', 4: '5.11b' }),
  ot('o', 2, '인덕길', [['5.7', 40], ['5.7', 19], ['5.11a', 40], ['5.10b', 20]], '인덕공고 OB', { max: '5.11a', lens: [40, 19, 40, 20], stars: 3 }, undefined, { 1: '5.8', 2: '5.7', 3: '5.11a', 4: '5.10b' }),
  ot('o', 3, '여명길', [['5.8', 23], ['5.11a/A0', 30], ['5.7', 36], ['5.7', 30]], '여명 산악회', { max: '5.11a A0', lens: [23, 36, 36, 30], stars: 3 }),
  ot('o', 4, '우정 B', [['5.6', 20], ['5.8', 20], ['5.6', 35], ['5.7', 30]], '우정 산악회', { max: '5.9', lens: [20, 20, 35, 30], stars: 3 }, undefined, { 1: '5.6', 2: '5.8', 3: '5.6', 4: '5.7' }),
  ot('o', 5, '인수 A', [['5.6', 40], ['5.7', 20], ['5.8', 25], ['5.7', 30]], undefined, { max: '5.8', lens: [40, 20, 25, 30], stars: 2 }, '크랙 위주 입문 루트'),
  ot('o', 6, '산천지길', [['5.8', 20], ['5.10d', 20], ['5.8', 40], ['5.11a', 13], ['5.9', 26]], '산천지 산악회', { max: '5.11a', lens: [20, 20, 40, 13, 26], stars: 3 }, '오아시스 좌측 상부', { 1: '5.8', 3: '5.11a', 4: '5.11a', 5: '5.9' }),
  ot('o', 7, '패시길', [['5.7', 20], ['5.9', 22], ['5.10c', 35], ['5.10c', 32], ['5.6', 30]], '곽효균 외', { max: '5.10c', lens: [20, 22, 20, 15, 30, 30], stars: 3 }, undefined, { 1: '5.9', 2: '5.10c', 3: '5.10c', 4: '5.10c', 5: '5.6' }),
  ot('o', 8, '봔트길', [['5.9', 40], ['5.10c', 40], ['5.10a', 40], ['5.10a', 42]], '봔트클럽', { max: '5.11a', lens: [40, 20, 35, 32, 30], stars: 3 }, '오아시스 좌측', { 2: '5.10c' }),
  ot('o', 9, '우정 A', [['5.7', 35], ['5.9', 26], ['5.8', 20], ['5.6', 20]], '우정 산악회', { max: '5.9', lens: [35, 26, 25, 20, 40], stars: 3 }, '대슬랩 좌측 상부. 캠 소·중·대형', { 1: '5.7', 2: '5.9', 3: '5.8', 4: '5.6' }),
]
// 남동면 (추가)
const seMore: Route[] = [
  ot('k', 3, '아미동길', [['5.6', 40], ['5.10a', 40], ['?', 10]], undefined, { max: '5.10a', lens: [40, 25, 40], stars: 4 }, '대슬랩 좌측 상부. 2026년 등반기에는 4피치(5.8·5.7·5.9·5.10a)로 기록 — 1피치 트래버스에 볼트 없음'),
  ot('k', 4, '검악 B', [['5.9', 37], ['5.9/A0', 40], ['5.7', 37]], '검악 산악회', { max: '5.9 A0', lens: [37, 40, 37], stars: 3 }),
  sbOnly('k', 5, '생공사길', [50, 40, 30], '5.11a', 3, '대슬랩 좌측 상부. 변형 40·50·50m'),
  sbOnly('k', 6, '건양길', [40, 40, 30, 20], '5.10b/c A0', 2, '크로니길 왼쪽'),
  sbOnly('k', 7, '거봉길', [15, 32, 27, 16], '5.10b/c A0', 2),
  ot('k', 8, '동남면 대침니', [['5.6', 30], ['5.6', 40]], undefined, { max: '5.9', lens: [30, 40], stars: 1 }, '침니', { 1: '5.9', 2: '5.8' }),
]
// 남면 (추가)
const southMore: Route[] = [
  ot('s', 2, '여정길', [['5.10c', 19], ['5.9', 45], ['5.8', 27], ['5.8', 30], ['5.8', 40], ['5.8', 30]], '여성 2인 개척', { max: '5.10c', lens: [19, 30, 40, 30, 40, 30], stars: 3 }, '1피치(5.10c)가 크럭스', { 1: '5.10c', 2: '5.9', 3: '5.8', 4: '5.8', 5: '5.8', 6: '5.8' }),
  ot('s', 3, '동양길', [['5.7', 15], ['5.10a', 20], ['5.10b', 20], ['5.8', 35], ['5.8', 30], ['A0', 32], ['5.10b', 26], ['5.9', 31]], '동양 산악회', { max: '5.10b A0', lens: [15, 20, 20, 35, 30, 32, 26, 31], stars: 3 },
    '옛 개요표의 본문 설명은 1~3피치를 5.10a·5.10b·5.10d로 적어 표(5.7·5.10a·5.10b)와 다름 — 산빛 최고 난이도 5.10b는 표와 일치'),
  sbOnly('s', 4, '청맥길', [40, 40, 40, 35, 35, 10], '5.11c A0', 1, '퀵드로 15개'),
  sbOnly('s', 5, '학교 A', [25, 20, 25], '5.12a A0', 3),
  sbOnly('s', 6, '학교 B', [25, 30, 28], '5.11d A0', 3),
]
// 남서면
const southWest: Route[] = [
  ot('n', 1, '빌라길', [['5.8', 40], ['5.12a', 28], ['5.10b', 17], ['5.11c', 20], ['5.9', 40], ['A2', 20]], '마운틴빌라 산악회', { max: '5.12a A2', lens: [40, 28, 17, 20, 40, 20], stars: 4 }, '2피치 고난도 페이스(5.12a). 퀵드로 15개, 소형 캠', { 1: '5.8', 2: '5.12a', 3: '5.10b', 4: '5.11c', 5: '5.9' }),
  ot('n', 2, '거룡길', [['5.10a', 35], ['5.6', 20], ['5.10b', 28], ['5.11a', 38], ['5.8', 38], ['5.10a', 40]], '거룡 산악회', { max: '5.12b', lens: [35, 20, 28, 38, 15, 40], stars: 5 }, '2피치 밴드 우측 횡단, 3피치 펜듈럼, 4피치 마지막 크랙'),
  ot('n', 3, '검악 A', [['5.11d', 26], ['5.8', 19], ['A0', 20], ['5.6', 21]], '검악 산악회', { max: '5.11d A0', lens: [26, 19, 20, 21], stars: 3 }, '옛 개요표 1피치: 5.9 크랙 + 5.11d 밴드 — 밴드 구간이 크럭스. 3·4피치 트래버스', { 1: '5.11d', 2: '5.8', 4: '5.6' }),
  sbOnly('n', 4, '청죽길', [45, 40, 20], '5.12a', 2, '인수 남면 + 자 크랙 하부'),
]
// 서면 (추가)
const westMore: Route[] = [
  ot('w', 2, '에코길', [['A0', 40], ['5.11d', 38], ['5.8', 28]], undefined, { max: '5.11d A0', lens: [40, 38, 28], stars: 2 }, '십자 크랙 왼쪽'),
  ot('w', 3, '알핀로제스', [['5.11c', 40], ['5.8', 40], ['5.5', 20]], undefined, undefined, '밴드·슬랩', { 1: '5.11c', 2: '5.8', 3: '5.5' }),
  ot('w', 4, '가로길', [['5.11c/A0', 35], ['5.10c', 30], ['5.8', 35], ['5.5', 20]], undefined, undefined, '슬랩', { 2: '5.10c', 3: '5.8', 4: '5.6' }),
  ot('w', 5, '남측슬랩', [['5.10b', 15], ['5.7', 20], ['5.10b', 40]], undefined, { max: '5.10b', lens: [15, 20, 40], stars: 3 }, '서면 하강 지점 오른쪽'),
  ot('w', 6, '서면슬랩', [['5.9', 35], ['5.10a', 37]], undefined, undefined, '서면 하강 지점 오른쪽 슬랩', { 1: '5.9', 2: '5.10a' }),
  sbOnly('w', 7, '늦바람길', [35, 35], '5.11b', 3),
  ot('w', 8, '서면벽 1', [['5.9', 15], ['5.10b', 25], ['5.10a', 38]], undefined, { max: '5.10b', lens: [15, 25, 38], stars: 1 }, '2피치 수직 크랙. 캠 소·중·대형'),
  ot('w', 9, '서면벽 2', [['5.10', 30], ['5.10', 20]], undefined, { max: 'A2', lens: [35, 20], stars: 1 }, '서면벽 3과 합류'),
  ot('w', 10, '서면벽 3', [['5.9', 35], ['5.9/A0', 19], ['5.9', 11], ['A0', 25]], undefined, { max: '5.10a A1', lens: [35, 19, 11, 25], stars: 2 }),
  ot('w', 11, '뱀길', [['5.10d', 35], ['5.7', 30], ['5.6', 20]], undefined, { max: '5.10d', lens: [35, 30, 20], stars: 1 }, '서면벽 가장 왼쪽. 캠 1조'),
]
// 1피치 루트 (남면 하단 · 인수동면)
const singles: Route[] = [
  one('x', 1, '잃어버린 시간을 찾아서', ['5.13??', 10], ['5.13b', 15, 2], '서울자유등반협회 (1991)', '오버행'),
  one('x', 2, '미련', ['5.12a-b', 25], undefined, undefined, '크랙·페이스. 퀵드로 + 프렌드'),
  one('x', 3, '대우길', ['5.12?', 28], undefined, '대우 산악회', '크랙·페이스'),
  one('x', 4, '우리들의 만남', ['5.11a', 13], undefined, '서울자유등반협회 (1991)', '페이스. 퀵드로 10개'),
  one('x', 5, '꾸러기들의 합창', ['5.10', 10], ['5.10b', 12, 4], undefined, '페이스'),
  one('x', 6, '칠갑산', ['5.11d', 10], ['5.11c/d', 30, 2], undefined, "페이스. 옛 표기 '찰갑산'"),
  one('x', 7, '짬뽕', ['5.10c', 10], ['5.10a', 10, 5], undefined, '페이스'),
  one('x', 8, '임을 향한 행진곡', ['5.12?', 12], undefined, undefined, '페이스'),
  one('x', 9, '아가씨', ['5.12?', 13], undefined, undefined, '페이스'),
  one('x', 10, '주영길', ['5.11c', 13], undefined, '주영', '크랙·페이스'),
  one('x', 11, '해우길', ['5.11b', 13], undefined, undefined, '페이스'),
  one('x', 12, '아직도 생각중', ['5.11a', 15], undefined, '서울자유등반협회 (1991)', '페이스'),
  one('x', 13, '거듭 태어나기', ['5.11a', 15], undefined, undefined, '페이스'),
  one('x', 14, '소변금지', ['5.10b', 18], ['5.9', 25, 1], undefined, "페이스. 산빛 개념도 표기 '변소금지'"),
  one('x', 15, '준슬랩', ['5.11b', 20], undefined, undefined, '페이스·크랙'),
  one('x', 16, '만인보', ['5.11b', 15], ['5.11b', 15, 2], '정재학', '가파른 슬랩'),
  one('x', 17, '써미트 크랙', undefined, ['5.10b', 20, 4], undefined, '인수동면'),
  one('x', 18, '나그네', undefined, ['5.10a', 40, 2], undefined, '인수동면'),
  one('x', 19, '써미트 슬랩', undefined, ['5.10a', 20, 4], undefined, '인수동면'),
  one('x', 20, '블루 마운틴', undefined, ['5.12c', 40, 1], undefined, '남서면 빌라길 옆'),
]

const tall = (routes: Route[], maxLen: number, x0 = 0.2, x1 = 0.8) => ({
  aspect: routes.length > 3 ? 1.0 : routes.length > 1 ? 0.8 : 0.6,
  lines: autoLines(routes, { x0, x1, bottom: 0.95, top: 0.05, maxLen, sway: 0.02 }),
})

// 동면 취나드 벽: 책 개념도 ③·④를 이어 붙인 한 장 (scratchpad 작업 → data/redraw/insu-east-wall.svg)
// 확보점: 사이트 피치 구분에 맞춤 (취나드A '0피치', 벗·은정의 접근 피치, 심우 1·2피치, 벗 A0+5.8 은 합침)
// 번호는 벽 아래에서 왼쪽부터. 기존 루트 id(e2…)는 링크·댓글 때문에 그대로 둔다
const bookOnly = (n: number, name: string, grades: string[], page: number, notes?: string) =>
  mp(n, name, grades.map((g) => [g] as Row), undefined, { prefix: 'ew', sources: [`book1-${page}`], notes, check: single('책 개념도만 — 피치 길이 없음') })
const ewMore = {
  moseol: bookOnly(1, '모설길', ['5.7', '?', 'A0', '5.9'], 112, '취나드B와 비원 사이. 2피치에서 왼쪽 크랙 쪽으로 붙는다'),
  gyodae: bookOnly(2, '교대길', ['?', '5.10b', '?', '5.10a', '?', '?', '5.6'], 112, '벗길 왼쪽에서 출발해 은정 테라스를 지나 귀바위 아래까지'),
  godok: bookOnly(3, '고독의 길', ['?'], 114, '취나드A 오른쪽 숲 쪽에서 출발해 귀바위 오른쪽으로 길게 오른다'),
  gwi: bookOnly(4, '귀바위천장', ['A0', '?'], 114, '취나드A 끝(귀바위 아래)에서 귀바위 천장을 인공으로 넘는다'),
}
const byId = (id: string) => [...east, ...eastMore].find((r) => r.id === id)!
const eastWallRoutes: Route[] = (
  [byId('e2'), byId('e8'), ewMore.moseol, byId('e7'), byId('e6'), ewMore.gyodae, byId('e4'), byId('e5'), byId('e3'), ewMore.godok, ewMore.gwi] as Route[]
).map((r, i) => ({ ...r, number: i + 1 }))
const eastWall: Topo = {
  image: 'topos/insu-east-wall.webp',
  aspect: 0.8133,
  lines: [
  { routeId: 'e2', points: [[0.0492,0.9541],[0.0419,0.9309],[0.0702,0.8786],[0.0984,0.8383],[0.1111,0.79],[0.1566,0.7608],[0.2158,0.7457],[0.2732,0.7025],[0.3115,0.6401],[0.3261,0.5978],[0.3461,0.5897],[0.3843,0.5817],[0.3934,0.5193],[0.428,0.479],[0.4554,0.4599],[0.4344,0.4257],[0.4572,0.3603],[0.4681,0.3049],[0.5018,0.2506],[0.5118,0.1993],[0.5437,0.1439],[0.5374,0.1268]], belays: [4, 9, 14, 18] },
  { routeId: 'ew1', points: [[0.1967,0.9239],[0.2067,0.8786],[0.2158,0.8605],[0.2413,0.8373],[0.2532,0.8021],[0.2796,0.7729],[0.3115,0.7276],[0.357,0.6873],[0.3934,0.6723],[0.4353,0.6632],[0.4408,0.6401],[0.4399,0.6069],[0.4335,0.5857],[0.4289,0.5726],[0.4408,0.5293],[0.4526,0.5012],[0.4681,0.4679]], belays: [4, 9, 13] },
  { routeId: 'e7', points: [[0.3115,0.949],[0.3069,0.9087],[0.2933,0.8585],[0.2814,0.8182],[0.2878,0.7598],[0.3088,0.7327],[0.3261,0.6723],[0.3325,0.627],[0.2987,0.6069],[0.3215,0.5666],[0.3434,0.5414],[0.3625,0.4881],[0.3861,0.4357],[0.3852,0.4136],[0.4052,0.3391],[0.4271,0.2949],[0.4253,0.2777],[0.4289,0.2385],[0.4481,0.1983],[0.4663,0.154],[0.5118,0.1318]], belays: [4, 8, 13, 16] },
  { routeId: 'e6', points: [[0.4827,0.944],[0.4781,0.8987],[0.4727,0.8635],[0.4626,0.8453],[0.4617,0.8081],[0.4599,0.7779],[0.4444,0.7306],[0.4499,0.6974],[0.4581,0.6753],[0.459,0.627],[0.459,0.5767],[0.459,0.5515],[0.4681,0.5253],[0.4772,0.4911],[0.4836,0.4599]], belays: [8, 11] },
  { routeId: 'ew2', points: [[0.5374,0.9591],[0.5374,0.8786],[0.5483,0.8534],[0.5893,0.8383],[0.5993,0.8263],[0.5975,0.784],[0.5847,0.7477],[0.5747,0.7175],[0.5519,0.6743],[0.5465,0.6371],[0.5437,0.5968],[0.5264,0.5435],[0.5164,0.5113],[0.4936,0.471],[0.4754,0.4468],[0.5009,0.4257],[0.5228,0.4076],[0.5528,0.3905],[0.5683,0.3653],[0.5528,0.3351],[0.5556,0.3049],[0.5692,0.2707],[0.5829,0.2103],[0.5866,0.1741],[0.5811,0.1439],[0.5528,0.1268]], belays: [4, 8, 11, 14, 20, 22] },
  { routeId: 'e5', points: [[0.5911,0.9289],[0.5984,0.8585],[0.6139,0.8252],[0.6175,0.793],[0.6257,0.7528],[0.6311,0.6974],[0.6211,0.6723],[0.5984,0.6501],[0.5793,0.632],[0.5692,0.5867],[0.5574,0.5425],[0.5829,0.5293],[0.5975,0.5012],[0.6011,0.4811],[0.5574,0.4659],[0.5027,0.4509],[0.4645,0.4519],[0.4836,0.4106],[0.4982,0.3905],[0.5137,0.3452],[0.5182,0.3069],[0.5319,0.2727],[0.5692,0.2103],[0.5738,0.1821],[0.5738,0.154],[0.5465,0.1369]], belays: [6, 10, 16, 22] },
  { routeId: 'e3', points: [[0.6465,0.9633],[0.6316,0.8988],[0.6427,0.8256],[0.6534,0.7983],[0.684,0.784],[0.6756,0.7195],[0.6538,0.6234],[0.6361,0.5473],[0.63,0.4814],[0.621,0.4039],[0.6202,0.368],[0.62,0.2676],[0.648,0.2634],[0.6672,0.1816],[0.631,0.1443]], belays: [6, 8, 11] },
  { routeId: 'e4', points: [[0.5647,0.9633],[0.5654,0.9202],[0.5737,0.8844],[0.6089,0.8558],[0.6193,0.8256],[0.6571,0.7768],[0.7028,0.7482],[0.7061,0.7051],[0.7095,0.6521],[0.6763,0.6262],[0.669,0.5803],[0.6621,0.5186],[0.6869,0.4799],[0.6575,0.424],[0.6563,0.3853],[0.6541,0.3393],[0.6691,0.325],[0.6759,0.2777]], belays: [8, 10, 13] },
  { routeId: 'ew3', points: [[0.7324,0.9245],[0.7635,0.7955],[0.8034,0.7525],[0.812,0.6893],[0.8367,0.6104],[0.8888,0.5617],[0.8833,0.5201],[0.8439,0.467],[0.7994,0.4255],[0.7794,0.3724],[0.7395,0.2662],[0.7082,0.1773],[0.6666,0.1084]] },
  { routeId: 'ew4', points: [[0.631,0.1443],[0.6619,0.1213],[0.7063,0.1142],[0.7194,0.0941],[0.7054,0.0769],[0.6749,0.0526],[0.642,0.0396]], belays: [4] },
  { routeId: 'e8', points: [[0.1107,0.79],[0.1516,0.7467],[0.1984,0.7],[0.2443,0.6567],[0.2951,0.5867],[0.3443,0.52],[0.3934,0.4533],[0.4139,0.3867],[0.4328,0.3333],[0.4475,0.2833]], belays: [3, 6] },
  ],
}
const oasisAll: Route[] = [...oasis, { ...byId('e1'), number: oasis.length + 1 }]

// 나머지 면: 「한국의 암벽」 개념도 쪽을 벽 그림으로 쓰고, 사이트에 있는 루트는 사이트 자료(피치·출처)로 바꿔 끼운다.
// 책에만 있는 루트는 책 자료 그대로. 어느 쪽에도 안 그려진 사이트 루트는 면별 도식으로 남긴다
const siteFaces: Route[] = [...oasisAll, ...southEast, ...seMore, ...south, ...southMore, ...southWest, ...west, ...westMore, ...singles]
const usedIds = new Set<string>()
function bookWall(page: number, id: string, name: string, description?: string): Sector | null {
  const e = BOOK_ENTRIES.find((x) => x.page.vol === 1 && x.page.page === page && x.page.img?.endsWith(`bk1-${String(page).padStart(3, '0')}.webp`))
  if (!e) return null
  const { sector } = bookSector({ ...e.page, title: name }, siteFaces, `ib${page}-`)
  if (!sector.topo) return null
  const swap = new Map<string, string>()
  const routes = sector.routes.map((r) => {
    const k = routeKey(r.name)
    const site = k ? siteFaces.find((x) => !usedIds.has(x.id) && routeKey(x.name) === k) : undefined
    // 책에만 있는 루트: '마이러브린다 (My love Linda)' → 한글 이름만
    if (!site) return { ...r, name: r.name.replace(/\s*\([A-Za-z][^)]*\)\s*$/, '') }
    usedIds.add(site.id)
    swap.set(r.id, site.id)
    return { ...site, number: r.number }
  })
  const lines = sector.topo.lines.map((l) => ({ ...l, routeId: swap.get(l.routeId) ?? l.routeId }))
  return { id, name, description: join(description, `책 「한국의 암벽」 1권 ${page}쪽 개념도`), routes, topo: { ...sector.topo, lines } }
}
const bookWalls = [
  bookWall(106, 'oasis', '동면 · 오아시스 (영~인덕·의대)', '오아시스 위쪽에서 출발하는 루트. 양지·취나드B·비원은 취나드 벽에'),
  bookWall(104, 'east-left', '동면 · 오아시스 왼쪽 (생공사~여명)'),
  bookWall(102, 'southeast', '남동면 · 대슬랩 좌측 (크로니~검악B)'),
  bookWall(98, 'south', '남면 ① (알핀로제스~써미트)'),
  bookWall(100, 'south2', '남면 ② (거룡~청맥)'),
  bookWall(96, 'west', '서면 ① (비둘기·서면슬랩·늦바람)', '정상 하강 루트가 있는 면'),
  bookWall(94, 'west2', '서면 ② (인수C·서면벽·알프스)', '크랙 위주, 캠 소·중·대형'),
].filter((x): x is Sector => !!x)
const rest = (rs: Route[]) => rs.filter((r) => !usedIds.has(r.id))
const restSectors: Sector[] = (
  [
    ['rest-east', '동면 · 그 밖의 루트', rest(oasisAll)],
    ['rest-southeast', '남동면 · 그 밖의 루트', rest([...southEast, ...seMore])],
    ['rest-south', '남면 · 그 밖의 루트', rest([...south, ...southMore])],
    ['rest-southwest', '남서면', rest(southWest)],
    ['rest-west', '서면 · 그 밖의 루트', rest([...west, ...westMore])],
    ['singles', '1피치 루트 (남면 하단 · 인수동면)', rest(singles)],
  ] as [string, string, Route[]][]
)
  .filter(([, , rs]) => rs.length)
  .map(([id, name, rs]) =>
    id === 'singles'
      ? { id, name, description: '짧은 고난도 페이스·크랙 — 책 개념도에 없어 목록으로', routes: rs }
      : { id, name, description: '책 개념도에 그려지지 않은 루트 — 피치 길이에 맞춘 도식', topo: tall(rs, 240, 0.1, 0.9), routes: rs },
  )

const blog = (id: string, title: string, url: string, author: string, date: string, note: string) => ({
  id,
  kind: 'blog' as const,
  title,
  url,
  author,
  date,
  permission: 'reference' as const,
  accessedAt: '2026-12-02',
  note,
})

export const insubong: Crag = {
  id: 'insubong',
  name: '인수봉',
  region: '서울·경기',
  address: '서울 강북구 우이동, 북한산국립공원',
  location: { lat: 37.6611, lng: 126.9868, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  description:
    '북한산 백운대 옆 높이 약 200m의 화강암 봉우리(810.5m). 60여 개 루트가 슬랩·크랙·페이스로 이어지는 한국 멀티피치 등반의 중심지. 주요 멀티피치와 1피치 루트를 면별로 정리했다.',
  approach: '도선사 주차장에서 하루재를 넘어 약 1시간',
  parking: '도선사 주차장 (주말 조기 만차 — 일찍 도착)',
  cautions: [
    '국립공원 탐방 규정(등반 신고·통제 구간·안전장비)을 반드시 확인',
    '주말에는 인기 루트 대기가 길고 위아래 팀이 겹침 — 낙석과 하강 줄 간섭 주의',
    '피치 구분은 자료마다 다를 수 있음 (확보점 위치를 현장에서 확인)',
    '정상에서는 서면 하강 루트의 하강 볼트 이용. 로프 길이에 따라 하강 횟수가 달라짐',
  ],
  updatedAt: '2026-12-02',
  sources: [
    {
      id: 'sanbit',
      kind: 'guidebook',
      title: '인수봉 등반 루트 개념도 (산빛산악회)',
      url: 'https://m.blog.naver.com/onulbawi/224430027692',
      author: '오늘바위가 모아 올린 자료',
      date: '2026-10-03',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '루트별 피치 길이, 최고 난이도, 확보 장비, 인기도. 일부 피치 난이도는 개념도 그림에서 판독',
    },
    {
      id: 'old',
      kind: 'cafe',
      title: '인수봉(등반루트) — 루트 개요표',
      url: 'https://m.cafe.daum.net/withclimbing5.14/PNtD/70',
      author: '대구 위드 클라이밍센터 카페',
      date: '2014-03-06',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '전 루트의 피치별 길이·난이도 표. 옛 가이드 자료를 다시 올린 것으로 보임 — 이후 재평가된 피치가 있을 수 있음',
    },
    {
      id: 'olddesc',
      kind: 'cafe',
      title: '인수봉(등반루트) — 같은 글의 루트별 본문 설명',
      url: 'https://m.cafe.daum.net/withclimbing5.14/PNtD/70',
      author: '대구 위드 클라이밍센터 카페',
      date: '2014-03-06',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: "같은 글 안에서도 표와 본문 난이도가 다른 곳이 있어 따로 표시 (독립 출처 아님)",
    },
    {
      id: 'cafe2014',
      kind: 'cafe',
      title: '인수봉 취나드A / 크로니길 — 인수봉 총 루트정보',
      url: 'https://m.cafe.daum.net/hyedoji71/GqbR/102',
      date: '2014-07-02',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '루트 설명 (옛 개요표 본문과 문장이 상당 부분 같음 — 같은 원자료로 보임)',
    },
    {
      id: 'hy2014',
      kind: 'cafe',
      title: '인수봉 총 루트정보 (루트별 게시글 약 50개)',
      url: 'https://cafe.daum.net/hyedoji71/GqbR',
      date: '2014-07',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '루트마다 피치별 길이·난이도·형태 설명. 옛 개요표와 같은 원자료를 다듬은 것으로 보이나 피치별 값이 다른 곳이 있어 따로 비교',
    },
    blog('ob_chB', '북한산 인수봉 취나드B 개념도, 어프로치와 하강', 'https://m.blog.naver.com/onulbawi/224446774764', '오늘바위', '2026-10-19', '피치별 길이·난이도'),
    blog('ob_uidae', '북한산 인수봉 의대길 개념도 어프로치와 하강', 'https://m.blog.naver.com/onulbawi/224426186285', '오늘바위', '2026-09-29', '피치별 길이·난이도, 하강 정보'),
    blog('song2026', '[26.05.30] (등반일지) 북한산 인수봉 취나드B', 'https://m.blog.naver.com/song_joe/224302831911', 'song_joe', '2026-06-01', '피치별 난이도'),
    blog('sk2026', '인수봉 취나드A, 벗길, 심우길', 'https://m.blog.naver.com/sunkook0309/224232851583', 'sunkook0309', '2026-03-29', '0~3피치 난이도'),
    blog('cs2026', '여름에는 그 크랙을 가지마 오, 취나드A', 'https://m.blog.naver.com/caramelsnow/224454117285', '바위타는 은설', '2026-10-26', '1~3피치 길이·난이도'),
    blog('dl2019', '191015 인수봉 의대길', 'https://m.blog.naver.com/dlthxhal1/221681782641', 'dlthxhal1', '2019-10-18', '피치별 난이도·길이'),
    blog('r2024', '북한산 등산, 인수봉 크로니길 등반 (9p)', 'https://m.blog.naver.com/r9600495/223603628624', 'r9600495', '2024-10-02', '9피치 난이도'),
    blog('lz2024', '24.11.11 인수봉 크로니길', 'https://m.blog.naver.com/likezombie/223659453303', 'likezombie', '2024-11-13', '피치별 난이도'),
    blog('cg2025', '북한산 인수봉 인수B - 쉬운 크랙을 원한다면', 'https://m.blog.naver.com/changgon02/223807178386', 'changgon02', '2025-03-23', '총 3피치 97m, 최고 5.8'),
    blog('lh2025', '인수b 등반기', 'https://m.blog.naver.com/leehyu_n/223879890816', 'leehyu_n', '2025-05-27', '1피치 5.8'),
    blog('cs2025', '인수봉 하늘길 후등 -> 6,7 피치 선등', 'https://m.blog.naver.com/caramelsnow/223912745445', '바위타는 은설', '2025-06-26', '7피치 5.10d 크럭스'),
    blog('im2023', '북한산 인수봉 비둘기길 4피치 암벽등반', 'https://m.blog.naver.com/imemei/223012879837', 'imemei', '2023-02-11', '피치별 길이·난이도'),
  ],
  sectors: [
    {
      id: 'east',
      name: '동면 · 취나드 벽 (대슬랩 우측)',
      description:
        '취나드B부터 취나드A·귀바위까지 한 벽에 모은 그림. 「한국의 암벽」 인수봉 동면 개념도 ③·④를 귀바위와 취나드A 1피치 테라스에 맞춰 이어 붙였고, 양지길은 산빛산악회 개념도 배치대로 그렸다. 길을 누르면 그 길 쪽으로 확대된다',
      topo: eastWall,
      routes: eastWallRoutes,
    },
    ...bookWalls,
    ...restSectors,
  ],
}
