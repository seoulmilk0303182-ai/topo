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
  백운대: 'bukhan-baegun-nojeok',
  연경: 'daegu-yeongyeong',
  도약대: 'daegu-yeongyeong',
  속살바위: 'seonun-sokbawi',
  투구바위: 'seonun-tugubawi',
  할매바위: 'seonun-halmae',
  저승봉: 'jecheon-jeoseungbong',
  미인봉: 'jecheon-jeoseungbong',
  배바위: 'jecheon-jakseongsan',
  하나개: 'muuido-hanagae',
  진널: 'sacheon-jinneol',
  상바위: 'wonju-sangbawi',
  예솔암: 'wonju-yesolam',
}

const REGIONS = ['서울·경기', '강원', '충청', '전라', '경상', '제주']
const CENTER: Record<string, [number, number]> = {
  '서울·경기': [37.5, 127.0], 강원: [37.8, 128.2], 충청: [36.6, 127.5], 전라: [35.3, 127.0], 경상: [35.8, 128.6], 제주: [33.4, 126.55],
}
// 책에 좌표가 없을 때 쓰는 지명별 대략 좌표
const PLACE: [string, [number, number]][] = [['무척산', [35.336, 128.925]]]
const placeOf = (e: BookEntry) => PLACE.find(([k]) => [e.crag, e.area, e.page.title].some((x) => x?.includes(k)))?.[1]
const regionOf = (r: string) => REGIONS.find((x) => r.includes(x.slice(0, 2))) ?? (r.includes('서울') || r.includes('경기') ? '서울·경기' : '강원')

function matchExisting(e: BookEntry, base: Crag[]): Crag | undefined {
  const keys = [e.crag, e.page.title, e.area].filter(Boolean)
  for (const k of keys) {
    const n = N(k)
    for (const [a, id] of Object.entries(ALIAS)) if (n.includes(a)) return base.find((c) => c.id === id)
  }
  const n = N(e.crag)
  if (n.length >= 2) return base.find((c) => N(c.name) === n || N(c.name).includes(n) || (n.includes(N(c.name)) && N(c.name).length >= 3))
}

export function applyBook(base: Crag[]): Crag[] {
  const out = base.map((c) => ({ ...c, sectors: [...c.sectors], sources: [...c.sources] }))
  const fresh = new Map<string, Crag>()
  for (const raw of BOOK_ENTRIES) {
    const e = raw
    let target = matchExisting(e, out)
    if (!target) {
      const key = N(e.crag || e.page.title)
      target = fresh.get(key)
      if (!target) {
        const region = regionOf(e.region || e.area)
        const [lat, lng] = e.lat && e.lng ? [e.lat, e.lng] : placeOf(e) ?? CENTER[region]
        target = {
          id: 'bk-' + (fresh.size + 1),
          name: e.crag || e.page.title,
          region,
          address: e.area || region,
          location: { lat, lng, approximate: true },
          styles: [],
          description: `「한국의 암벽」 개념도 모음에서 옮긴 암장.${e.notes ? ' ' + e.notes : ''}`,
          sectors: [],
          sources: [],
          updatedAt: '2026-12-02',
        }
        fresh.set(key, target)
      }
    }
    const old = target.sectors.flatMap((s) => s.routes)
    const { sector, source } = bookSector({ ...e.page, title: (e.page.title || e.crag).replace(/\s*개념도\s*/g, ' ').trim() }, old)
    if (e.notes && !sector.description?.includes(e.notes)) sector.description = `${e.notes} · ${sector.description}`
    target.sectors.push(sector)
    if (!target.sources.some((s) => s.id === source.id)) target.sources.push(source)
    const types = new Set<RouteType>(target.styles)
    for (const r of sector.routes) if (r.type !== 'boulder') types.add(r.type)
    target.styles = [...types]
  }
  // 섹터 순서: 책 페이지 순
  return [...out, ...[...fresh.values()].sort((a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region))]
}
