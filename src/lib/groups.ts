import type { Crag } from '../types'

/** 첫 화면에 보여 줄 지역 순서 */
export const REGION_ORDER = ['서울', '경기', '인천', '강원', '충청', '전라', '경상', '제주']

/** 이름이 '…산'으로 끝나지만 산이 아닌 도시·지명 */
const NOT_MOUNTAIN = new Set([
  '부산', '울산', '마산', '안산', '양산', '서산', '아산', '군산', '논산', '익산', '용산', '경산', '문산', '오산', '일산', '창산', '광산', '사산', '대산', '중산', '산',
])

/** 이름이나 주소에 들어 있으면 그 묶음으로 넣는 지명 (산 이름이 없을 때) */
const KEYWORD_GROUP: [RegExp, string][] = [
  [/울산바위|울산암|미륵장군봉|장군봉|적벽|소토왕골|토왕성|천화대|노적봉.*설악|설악/, '설악산'],
  [/선인봉|자운봉|우이암|도봉/, '도봉산'],
  [/인수봉|백운대|숨은벽|염초봉|수리봉|노적봉|약수암|북한산/, '북한산'],
  [/새남바위|장수바위|한빛벽|용화산/, '용화산'],
  [/간현/, '원주'],
  [/하나개|무의도/, '무의도'],
  [/진널/, '사천'],
  [/연경|도약대/, '대구'],
  [/속살바위|투구바위|할매바위|선운/, '선운산'],
  [/금강산|구룡대|세존봉/, '금강산'],
  [/엉또|외돌개|서귀포/, '서귀포'],
  [/광령|무수천|제주시/, '제주시'],
]

const MOUNTAIN_RE = /([가-힣]{1,4}산)(?![가-힣])/g

function mountainIn(text: string): string | undefined {
  for (const m of text.matchAll(MOUNTAIN_RE)) {
    const w = m[1]
    if (!NOT_MOUNTAIN.has(w)) return w
  }
}

/** 암장을 묶을 이름 (예: 설악산·북한산·삼성산). 묶을 곳이 없으면 암장 이름 자체 */
export function cragGroup(c: Crag): string {
  if (c.group) return c.group
  // 이름에 산 이름이 있으면 그것이 가장 확실하다 (예: "천태산 숨은벽" → 천태산)
  const own = mountainIn(c.name)
  if (own) return own
  const text = `${c.name} ${c.address}`
  for (const [re, g] of KEYWORD_GROUP) if (re.test(text)) return g
  return mountainIn(c.address) ?? cityOf(c) ?? c.name
}

/** 주소의 시·군 (예: "강원 원주 소초면" → 원주) */
function cityOf(c: Crag): string | undefined {
  const t = c.address.replace(/[,·()]/g, ' ').split(/\s+/).filter(Boolean)
  const metro = t[0]?.replace(/(특별시|광역시|시)$/, '')
  if (metro && ['부산', '대구', '인천', '광주', '대전', '울산'].includes(metro)) return metro
  const w = t.find((x, i) => i > 0 && /^[가-힣]{2,3}$/.test(x) && !/[읍면동리]$/.test(x))
  if (!w) return undefined
  const short = w.replace(/(시|군)$/, '')
  return short.length >= 2 ? short : w
}

export function routeCount(c: Crag) {
  return c.sectors.reduce((n, s) => n + s.routes.length, 0)
}

export interface CragGroup {
  name: string
  region: string
  crags: Crag[]
  routes: number
}

/** 한 지역의 암장을 묶음으로 나눈다 (루트 많은 순) */
export function groupsOf(crags: Crag[], region: string): CragGroup[] {
  const map = new Map<string, CragGroup>()
  for (const c of crags) {
    if (c.region !== region) continue
    const name = cragGroup(c)
    const g = map.get(name) ?? { name, region, crags: [], routes: 0 }
    g.crags.push(c)
    g.routes += routeCount(c)
    map.set(name, g)
  }
  for (const g of map.values()) g.crags.sort((a, b) => routeCount(b) - routeCount(a))
  return [...map.values()].sort((a, b) => b.routes - a.routes || a.name.localeCompare(b.name, 'ko'))
}

/** 묶음 안에서 보여 줄 짧은 이름 (예: 묶음 "삼성산"의 "삼성산 병풍암" → "병풍암") */
export function shortName(name: string, group: string) {
  if (!name.startsWith(group)) return name
  const rest = name.slice(group.length).replace(/^[\s·,\-]+/, '').trim()
  return rest && !rest.startsWith('(') ? rest : name
}

export const regionPath = (region: string) => `/r/${encodeURIComponent(region)}`
export const groupPath = (region: string, group: string) => `/r/${encodeURIComponent(region)}/${encodeURIComponent(group)}`

/** 주소가 경기에 걸쳐 있어도 보통 '서울의 산'으로 찾는 곳 */
const SEOUL_GROUPS = new Set(['북한산', '도봉산', '수락산', '불암산', '관악산', '인왕산'])

/**
 * '서울·경기'로 적힌 암장을 서울 / 경기 / 인천으로 나눈다.
 * 같은 산(묶음)이 둘로 갈리지 않도록 묶음 안 주소의 다수결로 정한다 (예: 마니산 → 인천).
 */
export function splitCapital(crags: Crag[]): Crag[] {
  const capOf = (c: Crag) => (/^\s*서울/.test(c.address) ? '서울' : /^\s*인천/.test(c.address) ? '인천' : '경기')
  const votes = new Map<string, Map<string, number>>()
  for (const c of crags) {
    if (c.region !== '서울·경기') continue
    const g = cragGroup(c)
    const m = votes.get(g) ?? new Map<string, number>()
    m.set(capOf(c), (m.get(capOf(c)) ?? 0) + 1)
    votes.set(g, m)
  }
  return crags.map((c) => {
    if (c.region !== '서울·경기') return c
    if (SEOUL_GROUPS.has(cragGroup(c))) return { ...c, region: '서울' }
    const m = votes.get(cragGroup(c))!
    const region = [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] === '경기' ? -1 : 1))[0][0]
    return { ...c, region }
  })
}
