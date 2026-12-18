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

/**
 * 위치로 묶는 곳: 산 이름이 달라도 한 동네(같은 주차·같은 접근)라 함께 찾는 암장.
 * 이름·주소보다 먼저 본다.
 */
const AREA_GROUP: [RegExp, string][] = [
  [/드름산|의암/, '드름산'],
  [/강촌|강선봉/, '강촌'],
  [/서대문/, '안산(서대문)'], // 강촌 유선대·강선봉 전망대릿지 // 춘클릿지·의암리지·인어바위·의암암장 — 의암호변 같은 들머리
  [/매월대|복계산/, '복계산'], // 매월대 암장·덕구바위
  [/거제/, '거제'], // 거제 계룡산·애바위·옥명 해벽
  [/마산/, '마산'], // 팔용산·애기봉
  [/경남 밀양/, '밀양'], // 얼음골 백운산·천황산, 부엉새 바위
  [/제천/, '제천'], // 작성산·저승봉 (청풍호)
  [/강원 원주/, '원주'], // 간현·부론·소초·흥업(백운산 상바위)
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
  const text0 = `${c.name} ${c.address}`
  for (const [re, g] of AREA_GROUP) if (re.test(text0)) return g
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

const km = (a: Crag, b: Crag) => {
  const dy = (a.location.lat - b.location.lat) * 111
  const dx = (a.location.lng - b.location.lng) * 111 * Math.cos((a.location.lat * Math.PI) / 180)
  return Math.hypot(dx, dy)
}

/**
 * 묶음을 정해 c.group 에 적는다. 산 이름도 지명 규칙도 없어 시·군이나 자기 이름으로 떨어진 암장은
 * 3km 안에 다른 묶음의 암장이 있으면 그 묶음에 넣는다 (같은 들머리를 쓰는 이웃 암장).
 */
export function assignGroups(crags: Crag[]): Crag[] {
  const named = crags.map((c) => {
    if (c.group) return { c, g: c.group, weak: false }
    const g = cragGroup(c)
    // 시·군 이름이나 자기 이름으로 떨어진 경우만 '약한' 묶음
    return { c, g, weak: g === c.name || g === cityOf(c) }
  })
  // 지역 기본 좌표처럼 여러 묶음이 같은 점을 쓰면 위치를 믿지 않는다
  const spot = new Map<string, Set<string>>()
  for (const { c, g } of named) {
    const k = `${c.location.lat},${c.location.lng}`
    spot.set(k, (spot.get(k) ?? new Set()).add(g))
  }
  const trusted = (c: Crag) => spot.get(`${c.location.lat},${c.location.lng}`)!.size === 1
  return named.map(({ c, g, weak }) => {
    if (weak && trusted(c)) {
      const near = named
        .filter((o) => o.c !== c && o.g !== g && !o.weak && o.c.region === c.region && trusted(o.c))
        .map((o) => ({ g: o.g, d: km(c, o.c) }))
        .sort((a, b) => a.d - b.d)[0]
      if (near && near.d <= 3) g = near.g
    }
    return { ...c, group: g }
  })
}

/** 같은 루트인지 볼 때 쓰는 이름 키 (괄호·공백 무시). 이름 모르는 루트는 null */
// 자료마다 표기가 다른 같은 루트 (인수봉)
const SAME_ROUTE: Record<string, string> = {
  임을향한행진곡: '임을위한행진곡', 소변금지: '변소금지', 동남면대침니: '동남대침니',
  // 예솔암: 책(「한국의 암벽」 '여주 예술암')과 현장 자료의 표기 차이 — 같은 자리·같은 난이도
  현길: '헌길', 쉬펠: '쉐펠', 연정: '언정', 돌꽃: '들꽃', 비오는날에: '비오는날', 봄내: '몽내', 곰탱이: '꽁꼉이',
  // 간현암: 책(「한국의 암벽」 1권 12·13쪽)의 표기 차이 — 현장 안내판과 같은 번호·같은 자리
  블루버트: '블루버드', 볼드락: '볼트락', 돌맹이하나: '돌멩이하나', 치약: '치악', 특: '혹', 형수2: '형수II',
  간현리지: '간현암리지', 돌림방: '돌림빵', 흐린시간속에: '흐르는시간속에',
  // 여심바위: 안내판 '일치월장'과 사진 개념도 '일취월장' — 같은 자리·같은 난이도·같은 길이
  일치월장: '일취월장',
}

/**
 * 이름을 모르는 루트인지: 빈 이름, '?'·'(?)', '미상'·'미상? (빨강)'·'미상2'·'이름 미상' 같은 것.
 * '청춘?케치'·'이유가 뭘까?' 처럼 이름 안에 물음표가 든 진짜 이름은 아니다
 */
export function isUnknownName(name: string) {
  const k = name.replace(/\(.*?\)|[\s·.\-]/g, '')
  return !k || k.startsWith('?') || k.startsWith('미상') || k.includes('이름미상')
}

export function routeKey(name: string) {
  // 이름 모르는 루트끼리는 같은 루트로 보지 않는다 (예전엔 '미상? (빨강)'·'미상? (주황)'이 한 루트로 세어졌음)
  if (isUnknownName(name)) return null
  // '의대길'·'의대', '고독의 길'·'고독길'·'고독' 처럼 끝의 '길'은 떼고 비교
  const k = name.replace(/\(.*?\)|[\s·.\-]/g, '').replace(/(?<=.)의?길$/, '')
  return !k ? null : (SAME_ROUTE[k] ?? k)
}

/** 루트 수. 여러 개념도에 같은 이름으로 나오는 루트는 한 번만 센다 */
export function routeCount(c: Crag) {
  const seen = new Set<string>()
  let n = 0
  for (const s of c.sectors)
    for (const r of s.routes) {
      const k = routeKey(r.name)
      if (k && seen.has(k)) continue
      if (k) seen.add(k)
      n++
    }
  return n
}

const PROVINCE = new Set(['서울', '경기', '인천', '강원', '충북', '충남', '충청', '전북', '전남', '경북', '경남', '부산', '대구', '광주', '대전', '울산', '제주', '세종'])
const METRO = new Set(['서울', '부산', '대구', '인천', '광주', '대전', '울산'])
const GUN = new Set(['청원', '기장', '달성', '강화', '옹진', '괴산', '고성', '인제', '철원', '양평', '가평', '고창', '부안', '신안', '영암', '진안', '완주', '임실', '산청', '의령', '칠곡', '울릉', '구례', '화천', '양구', '홍천', '횡성', '평창', '정선', '영월', '단양', '보은', '옥천', '영동', '함양', '거창', '합천', '하동', '남해', '청도', '군위', '청송', '영양', '봉화', '예천', '무주', '장수', '순창', '담양', '곡성', '화순', '장흥', '강진', '해남', '무안', '함평', '영광', '장성', '완도', '진도', '보성', '고흥', '연천', '태안', '홍성', '예산', '청양', '부여', '서천', '금산'])

/** 묶음의 대략 주소 (예: "강원 춘천시 신동면"). 주소에서 도·시군(·읍면동)이 겹치는 만큼만 */
export function groupPlace(crags: Crag[]): string {
  const parts = crags
    .map((c) => c.address.replace(/[,()]/g, ' ').split(/\s+/).filter(Boolean))
    .filter((t) => PROVINCE.has(t[0]?.slice(0, 2)) && t.length > 1)
  if (!parts.length) return ''
  const top = (xs: string[]) => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])
  const prov = top(parts.map((t) => t[0]))[0][0]
  const inProv = parts.filter((t) => t[0] === prov)
  const city = (w: string) => (/(시|군|구)$/.test(w) ? w : w + (GUN.has(w) ? '군' : METRO.has(prov) ? '구' : '시'))
  const cities = top(
    inProv
      .map((t) => t[1].split('/')[0])
      .filter((w) => /^[가-힣]{2,4}$/.test(w) && !/[읍면동리]$/.test(w) && !(/산$/.test(w) && !NOT_MOUNTAIN.has(w) && !GUN.has(w)))
      .map((w) => (w.length > 2 && /(시|군|구)$/.test(w) ? w.slice(0, -1) : w)),
  )
  if (!cities.length) return prov
  if (cities.length > 1) return `${prov} ${cities.slice(0, 2).map(([w]) => city(w)).join('·')}`
  const [w] = cities[0]
  const towns = top(inProv.flatMap((t) => t.slice(2).flatMap((x) => x.split('/'))).filter((x) => /^[가-힣]{1,4}(읍|면|동)$/.test(x)))
  const town = towns.length && towns[0][1] * 2 > inProv.length ? ` ${towns[0][0]}` : ''
  return `${prov} ${city(w)}${town}`
}

export interface CragGroup {
  name: string
  /** 화면용 이름 (예: '춘천 드름산') */
  label: string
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
    const g = map.get(name) ?? { name, label: name, region, crags: [], routes: 0 }
    g.crags.push(c)
    g.routes += routeCount(c)
    map.set(name, g)
  }
  for (const g of map.values()) {
    g.crags.sort((a, b) => routeCount(b) - routeCount(a))
    g.label = groupLabel(g.name, g.crags)
  }
  return [...map.values()].sort((a, b) => b.routes - a.routes || a.name.localeCompare(b.name, 'ko'))
}

/** 묶음 안에서 보여 줄 짧은 이름 (예: 묶음 "삼성산"의 "삼성산 병풍암" → "병풍암") */
export function shortName(name: string, group: string) {
  // "춘천 드름산 춘클릿지"처럼 앞에 시·군 이름이 하나 더 붙은 것도 뗀다
  const i = name.indexOf(' ' + group + ' ')
  const at = name.startsWith(group) ? 0 : i > 0 && !name.slice(0, i).includes(' ') ? i + 1 : -1
  if (at < 0) return name
  const rest = name.slice(at + group.length).replace(/^[\s·,\-]+/, '').trim()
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

/** 이름 앞에 붙일 시·군 (예: 춘천). 서울의 산은 '서울', 광역시는 그 이름 */
function labelCity(c: Crag): string | undefined {
  const t = c.address
    .replace(/[,·()/]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter((x) => x !== '북한')
  const first = t[0]?.replace(/(특별시|광역시|특별자치시|특별자치도)$/, '')
  if (first && (METRO.has(first) || first === '세종')) return first
  for (const x of t.slice(PROVINCE.has(first ?? '') ? 1 : 0)) {
    if (!/^[가-힣]{2,4}$/.test(x) || /[읍면동리로길구]$/.test(x)) continue
    if (PROVINCE.has(x)) continue
    // '춘천시'·'괴산군'처럼 시·군이 붙어 있으면 확실한 시·군
    if (x.length > 2 && /(시|군)$/.test(x)) return x.slice(0, -1)
    // '…산'은 대개 산 이름 (예산·안산 같은 시·군은 예외)
    if (/산$/.test(x) && !NOT_MOUNTAIN.has(x) && !GUN.has(x)) continue
    return x
  }
}

/**
 * 화면에 보여 줄 묶음 이름: 시·군 + 산 (예: '춘천 드름산', '춘천 용화산', '서울 북한산').
 *
 * 묶음 이름 자체가 시·군이면 그대로 ('원주', '부산'). 묶음 키(cragGroup)는 주소(URL)에 쓰이므로 바꾸지 않고 화면에만 쓴다.
 */
export function groupLabel(group: string, crags: Crag[]): string {
  const count = new Map<string, number>()
  for (const c of crags) {
    const w = labelCity(c)
    if (w) count.set(w, (count.get(w) ?? 0) + 1)
  }
  const city = [...count].sort((a, b) => b[1] - a[1])[0]?.[0]
  const bare = group.replace(/\s*\([^)]*\)$/, '')
  if (!city || bare === city || bare.startsWith(city) || city.startsWith(bare) || count.has(bare)) return group
  return `${city} ${bare}`
}

/** 암장 이름 앞에 묶음의 시·군을 붙인다 (이미 있으면 그대로). 예: '용화산 새남·장수바위' → '춘천 용화산 새남·장수바위' */
export function withCity(name: string, group: string, label: string): string {
  if (label === group) return name
  const city = label.slice(0, label.indexOf(' '))
  return !city || name.startsWith(city) ? name : `${city} ${name}`
}
