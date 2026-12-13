import type { Crag, RouteType } from '../../types'
import { bookSector } from './bookHelpers'
import { BOOK_ENTRIES, type BookEntry } from './generated'

const N = (s: string) => s.replace(/\(.*?\)|[\s·•\-_,.]/g, '').replace(/(자연)?암장$|암벽$/, '')

/** 책의 암장 이름 → 기존 암장 id (자동 매칭이 애매한 것만) */
const ALIAS: Record<string, string> = {
  인수봉: 'insubong',
  선인봉: 'seoninbong',
  조비산: 'jobisan',
  범굴암: 'beomgulam',
  간현암: 'ganhyeon',
  용화산: 'yonghwasan',
  새남바위: 'yonghwasan',
  장수바위: 'yonghwasan',
  강촌유선대: 'gangchon-yuseondae',
  유선대암장: 'gangchon-yuseondae',
  울산바위: 'ulsanbawi',
  울산암: 'ulsanbawi',
  미륵장군봉: 'mireukjanggun',
  장군봉: 'seorak-janggun-jeokbyeok',
  적벽: 'seorak-janggun-jeokbyeok',
  자운봉: 'dobong-jaun',
  백운대: 'bukhan-baegun',
  노적봉: 'bukhan-nojeok',
  연경: 'daegu-yeongyeong',
  도약대: 'daegu-yeongyeong',
  속살바위: 'seonun-sokbawi',
  투구바위: 'seonun-tugubawi',
  할매바위: 'seonun-halmae',
  저승봉: 'jecheon-jeoseungbong',
  미인봉: 'jecheon-jeoseungbong',
  배바위: 'jecheon-jakseongsan',
  작성산: 'jecheon-jakseongsan',
  하나개: 'muuido-hanagae',
  진널: 'sacheon-jinneol',
  상바위: 'wonju-sangbawi',
  예솔암: 'wonju-yesolam',
  예술암: 'wonju-yesolam', // 책 표기 '여주 예술암' — 여주·원주 경계의 같은 뚝바위
}
/** 도·시 경계에 있어 책과 지역 표기가 다른 별칭 */
const CROSS_REGION = new Set(['예술암'])

const REGIONS = ['서울·경기', '강원', '충청', '전라', '경상', '제주']
const CENTER: Record<string, [number, number]> = {
  '서울·경기': [37.5, 127.0], 강원: [37.8, 128.2], 충청: [36.6, 127.5], 전라: [35.3, 127.0], 경상: [35.8, 128.6], 제주: [33.4, 126.55],
}
// 책에 좌표가 없을 때 쓰는 지명별 대략 좌표
const PLACE: [string, [number, number]][] = [
  ['무척산', [35.336, 128.925]],
  ['설악산 일대', [38.16, 128.46]],
  ['대답바위', [37.34, 127.92]],
  ['애기봉', [35.17, 128.52]],
  ['선창', [37.53, 130.86]],
  ['삼선암', [37.54, 130.87]],
  ['거제도 애바위', [34.88, 128.62]],
  ['고래바위', [34.84, 128.42]],
  ['신선바위', [34.84, 128.42]],
  ['나이스봔트', [37.65, 126.98]],
]
const placeOf = (e: BookEntry) => PLACE.find(([k]) => [e.crag, e.area, e.page.title].some((x) => x?.includes(k)))?.[1]
const regionOf = (r: string) => REGIONS.find((x) => r.includes(x.slice(0, 2))) ?? (r.includes('서울') || r.includes('경기') ? '서울·경기' : '강원')

function matchExisting(e: BookEntry, base: Crag[]): Crag | undefined {
  const keys = [e.crag, e.page.title, e.area].filter(Boolean)
  const region = regionOf(e.region || e.area)
  for (const k of keys) {
    const n = N(k)
    for (const [a, id] of Object.entries(ALIAS)) {
      if (!n.includes(a)) continue
      // 다른 지역의 같은 이름(예: 서울 안산의 '투구바위' ↔ 선운산 투구바위)은 건너뛴다
      const hit = base.find((c) => c.id === id)
      if (hit && (hit.region === region || CROSS_REGION.has(a))) return hit
    }
  }
  const n = N(e.crag)
  if (n.length >= 2)
    return base.find(
      (c) => c.region === region && (N(c.name) === n || N(c.name).includes(n) || (n.includes(N(c.name)) && N(c.name).length >= 3)),
    )
}

/** 새 암장 이름: '병풍암'처럼 흔한 이름은 제목의 산 이름을 붙인다 (예: "북한산 병풍암 개념도" → "북한산 병풍암") */
function cragName(e: BookEntry) {
  if (e.crag === '안산' && /서대문/.test(e.area || '')) return '서대문 안산'
  const crag = e.crag || e.page.title
  const title = (e.page.title || '').replace(/\s*개념도.*$/, '')
  const i = title.indexOf(crag)
  return i > 0 && i + crag.length <= 16 ? title.slice(0, i + crag.length) : crag
}

export function applyBook(base: Crag[]): Crag[] {
  const out = base.map((c) => ({ ...c, sectors: [...c.sectors], sources: [...c.sources] }))
  const fresh = new Map<string, Crag>()
  // 나중에 갈라낸 암장은 고정 id — 기존 bk-N 번호(링크·댓글)가 밀리지 않게
  const PINNED: Record<string, string> = { 서대문안산: 'bk-seodaemun-ansan' }
  // 나중에 기존 암장에 합친 책 암장은 그 bk-N 번호를 비워 두어 뒤 번호가 밀리지 않게 (예술암 = 옛 bk-91)
  const RETIRED = ['예술암']
  const retiredSeen = new Set<string>()
  let seq = 0
  for (const raw of BOOK_ENTRIES) {
    const e = raw
    for (const r of RETIRED)
      if (!retiredSeen.has(r) && [e.crag, e.page.title, e.area].some((k) => k && N(k).includes(r))) {
        retiredSeen.add(r)
        seq++
      }
    let target = matchExisting(e, out)
    if (!target) {
      // '수리산 수암봉'처럼 책이 이미 산 이름까지 붙인 이름은 그대로 묶는다 (제목에 붙은 '안산' 같은 도시 이름 무시)
      const key = regionOf(e.region || e.area) + '|' + N(/\s/.test(e.crag || '') ? e.crag : cragName(e))
      target = fresh.get(key)
      if (!target) {
        const region = regionOf(e.region || e.area)
        const [lat, lng] = e.lat && e.lng ? [e.lat, e.lng] : placeOf(e) ?? CENTER[region]
        target = {
          id: PINNED[key.split('|')[1]] ?? 'bk-' + ++seq,
          name: cragName(e),
          region,
          address: e.area || region,
          location: { lat, lng, approximate: true },
          styles: [],
          description: '',
          sectors: [],
          sources: [],
          updatedAt: '2026-12-02',
        }
        fresh.set(key, target)
      }
    }
    const old = target.sectors.flatMap((s) => s.routes)
    const { sector, source } = bookSector({ ...e.page, title: (e.page.title || e.crag).replace(/\s*개념도\s*/g, ' ').trim() }, old)
    if (e.notes && !sector.description?.includes(e.notes)) sector.description = sector.description ? `${e.notes} · ${sector.description}` : e.notes
    target.sectors.push(sector)
    if (!target.sources.some((s) => s.id === source.id)) target.sources.push(source)
    const types = new Set<RouteType>(target.styles)
    for (const r of sector.routes) if (r.type !== 'boulder') types.add(r.type)
    target.styles = [...types]
  }
  // 섹터 순서: 책 페이지 순
  return [...out, ...[...fresh.values()].sort((a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region))]
}
