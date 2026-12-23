import type { Crag, Source } from '../types'

/**
 * 암장 위치 바로잡기 (2026-12-23).
 *
 * 책에서 옮긴 암장은 처음에 "산 이름" 정도의 어림 좌표만 있어, 지도 핀이 많게는 수십 km 벗어나 있었다.
 * 여기서는 이름이 같은 바위·봉우리·들머리를 OpenStreetMap(© OpenStreetMap contributors, ODbL)에서 찾아 좌표를 맞춘다.
 *
 *  - at:   좌표. OSM에 있는 지형지물의 좌표만 쓴다 (짐작으로 찍지 않는다)
 *  - near: 핀이 실제로 가리키는 것. 화면에 "지도 표시는 ○○ 기준"으로 나온다 — 바위 바로 그 자리가 아닐 수 있음을 알린다
 *  - exact: 그 바위 자체가 OSM에 있는 경우. '대략 위치' 표시를 뺀다
 *  - address: 틀리거나 너무 막연한 주소를 바로잡은 것 (근거는 src)
 *  - approach·parking·nav: 비어 있을 때만 채운다
 */
interface Place {
  at?: [number, number]
  near?: string
  exact?: boolean
  address?: string
  description?: string
  approach?: string
  parking?: string
  nav?: string
  src?: Source[]
}

const blog = (id: string, title: string, url: string, author: string, note: string): Source => ({
  id,
  kind: 'blog',
  title,
  url,
  author,
  date: '',
  permission: 'reference',
  accessedAt: '2026-12-23',
  note,
})

const LIST = blog('jaeil-c', '자연 암장 (강원·대전·충청권)', 'https://m.blog.naver.com/jaeilseo/140018358595', 'jaeilseo', '암장 소재지 표')

const YUHAK: Place = { at: [36.06892, 128.48498], near: '유학산 정상' }
const SAMSEONG: Place = { at: [37.43591, 126.93937], near: '삼성산 정상' }
const CHEONTAE: Place = { at: [35.41839, 128.90556], near: '천태산 정상' }
const AMNAM: Place = { at: [35.05815, 129.01604], near: '암남공원' }
const MIRYANG_BAEGUN: Place = { at: [35.59392, 128.98477], near: '백운산 정상' }
const PALYONG: Place = { at: [35.23038, 128.60245], near: '팔용산 상사바위' }
const MAI: Place = { at: [35.76054, 127.4115], near: '마이산 암마이봉' }
const UNAK: Place = { at: [37.87869, 127.32288], near: '운악산 정상' }
const HORYONG: Place = { at: [37.37798, 126.42177], near: '호룡곡산 정상' }
const WOLCHUL: Place = { at: [34.76662, 126.70404], near: '월출산 천황봉' }
const HAKAM: Place = { at: [35.61217, 127.20565], near: '학암리 마을', address: '전북 임실군 운암면 학암리' }

const PLACES: Record<string, Place> = {
  // ── 강원
  ulsanbawi: { at: [38.19772, 128.46802], near: '울산바위 봉우리' },
  'seorak-janggun-jeokbyeok': { at: [38.16363, 128.46691], near: '비선대' },
  'seorak-ridges': { at: [38.16102, 128.49539], near: '토왕골 노적봉' },
  mireukjanggun: {
    at: [38.11938, 128.34179],
    near: '장수대분소(들머리)',
    address: '강원 인제군 북면 한계리, 설악산국립공원 장수대 (석황사골)',
    description: '내설악 장수대 건너 석황사골에 있는 멀티피치 대상지. 청원길·비바스카이·코락길·미륵2009 등 8피치 안팎의 루트가 있다.',
    approach:
      '장수대에서 옥녀탕 쪽으로 도로를 따라 약 7분 → 하늘벽 건너편, 옛 석황사 진입로로 들어감 → 약 5분 뒤 작은 대밭 갈림길에서 오른쪽 → 옛 석황사 터 → 계곡 왼쪽을 따라 암장. 도로에서 약 20분',
    parking: '장수대 주차장',
    nav: '장수대분소',
    src: [
      blog('mireuk-a', '거벽 등반 대상지 설악산 미륵장군봉', 'https://m.blog.naver.com/marter40/110000518670', 'marter40', '접근로·소요 시간·허가'),
      blog('mireuk-b', '미륵장군봉', 'https://m.blog.naver.com/skhong0130/140013338103', 'skhong0130', '접근로'),
    ],
  },
  'bk-3': { at: [38.12005, 128.31889], near: '옛 옥녀탕휴게소' },
  'bk-5': { at: [37.44309, 127.84793], near: '옥계리 마을', address: '강원 횡성군 서원면 옥계리 (원주 근교)', src: [LIST] },
  'bk-7': { at: [37.46203, 129.01294], near: '무릉계곡' },
  'bk-8': { at: [38.19876, 127.4772], near: '매월대' },
  'bk-9': { at: [38.19876, 127.4772], near: '매월대' },
  'bk-10': { at: [37.83606, 127.67596], near: '의암댐' },
  yonghwasan: { at: [38.03819, 127.74799], near: '용화산 정상' },
  ganhyeon: { at: [37.36837, 127.82473], near: '소금산 출렁다리' },

  // ── 서울·경기·인천
  'bk-59': { at: [37.65626, 126.97975], near: '만경대', address: '서울·경기 경계, 북한산 만경대 쪽' },
  'bk-60': { address: '경기 고양시 덕양구 효자동, 북한산 숨은벽능선' },
  'bk-61': { at: [37.65791, 126.97515], near: '약수암쉼터', address: '경기 고양시 덕양구, 북한산 약수암' },
  'bk-62': { at: [37.61796, 126.94296], near: '족두리봉(수리봉)', address: '서울 은평구 불광동, 북한산 족두리봉(수리봉)' },
  'bk-64': { at: [37.65902, 126.9725], near: '염초봉', address: '경기 고양시 덕양구, 북한산 염초봉' },
  'bk-63': { address: '서울·경기 경계, 북한산' },
  'bk-65': SAMSEONG,
  'bk-66': SAMSEONG,
  'bk-67': SAMSEONG,
  'bk-68': SAMSEONG,
  'bk-69': SAMSEONG,
  'bk-70': HORYONG,
  'bk-71': HORYONG,
  'bk-72': HORYONG,
  'bk-73': { at: [37.61216, 126.45226], near: '함허동천 야영장' },
  'bk-74': { at: [37.61554, 126.42968], near: '마니산 정상' },
  'bk-75': { at: [37.69784, 127.01312], near: '도봉산 주봉' },
  seoninbong: { at: [37.69771, 127.01686], near: '선인봉' },
  'bk-78': { at: [37.6378, 127.6135], near: '소리산 정상' },
  'bk-79': { at: [37.37051, 126.97865], near: '모락산 정상' },
  'bk-80': { at: [37.34356, 126.96675], near: '병풍바위', exact: true },
  'bk-84': { at: [37.36691, 126.89237], near: '수암봉' },
  'bk-87': { at: [37.70037, 127.08753], near: '내원암' },
  'bk-88': { at: [37.94116, 126.97008], near: '감악산 정상' },
  'bk-89': { at: [37.26794, 127.39219], near: '도드람산 정상' },
  'bk-92': UNAK,
  'bk-93': UNAK,
  'bk-94': { at: [37.18237, 127.02061], near: '독산성' },
  jobisan: { at: [37.1185, 127.36821], near: '조비산 정상' },
  'muuido-hanagae': { at: [37.38584, 126.40889], near: '하나개해수욕장' },
  'yangju-dokribbong': { at: [37.80594, 127.02633], near: '부흥사(들머리)' },

  // ── 충청
  'bk-95': { at: [36.78459, 128.04456], near: '조령산 신선암봉', address: '충북 괴산군 연풍면 조령산', src: [LIST] },
  'bk-96': { address: '충남 공주시 반포면 계룡산', src: [LIST] },
  'bk-97': { address: '충남 공주시 반포면 계룡산', src: [LIST] },
  'bk-99': { address: '충북 청주시 상당구 미원면' },
  'bk-100': { address: '충북 청주시 상당구 미원면' },
  'jecheon-jeoseungbong': { at: [37.00428, 128.21294], near: '미인봉(저승봉)' },
  'jecheon-jakseongsan': { at: [37.0372, 128.21682], near: '작성산 정상' },

  // ── 전라
  'bk-104': WOLCHUL,
  'bk-105': { at: [34.76717, 126.71263], near: '월출산 매봉' },
  'bk-106': { at: [34.76769, 126.71387], near: '월출산 연실봉' },
  'bk-107': WOLCHUL,
  'bk-108': { at: [35.12065, 126.96907], near: '새인봉', address: '광주 동구 무등산 새인봉' },
  'bk-109': { at: [35.12225, 126.9722], near: '약사암', address: '광주 동구 무등산 약사암' },
  'bk-113': { at: [36.0855, 127.309], near: '천등산 정상' },
  'bk-114': MAI,
  'bk-115': MAI,
  'bk-116': HAKAM,
  'bk-117': HAKAM,
  'bk-119': {
    at: [35.98055, 127.30006],
    near: '대아리 마을',
    address: '전북 완주군 동상면 대아리 (대아저수지 상류)',
    approach: '대아저수지 상류 지방도로변 — 길가에서 약 2분',
    parking: '암장 앞 도로변의 작은 주차 공간',
    nav: '전북 완주군 동상면 대아수목로 94-34',
    src: [
      blog('samcheon-a', '삼천바위 루트 개념도, 가는 길', 'https://m.blog.naver.com/somang5014/222706172833', 'handhope', '주소·주차·접근'),
      blog('samcheon-b', '[Walls & Climbers] 완주 대아리 삼천바위', 'https://m.blog.naver.com/sudony/100068365231', '동성', '위치'),
    ],
  },
  'bk-120': { at: [35.69413, 126.63401], near: '장군바위', exact: true },
  'bk-121': { at: [34.78991, 126.37264], near: '유달산 정상' },
  'bk-122': { at: [34.78991, 126.37264], near: '유달산 정상' },
  'bk-123': { at: [34.78991, 126.37264], near: '유달산 정상' },
  'bk-125': { at: [35.1703, 127.48521], near: '자래봉' },
  'bk-126': { at: [34.96398, 127.69842], near: '광양 가야산 정상' },
  'seonun-tugubawi': { at: [35.48665, 126.57117], near: '투구바위', exact: true },
  'seonun-sokbawi': { at: [35.48665, 126.57117], near: '바로 위쪽 투구바위' },
  'gwangju-seokmun': { at: [35.13569, 126.68469], near: '석문산 정상' },

  // ── 경상
  'bk-14': {
    at: [35.25596, 127.78769],
    near: '신천리 마을',
    address: '경남 산청군 시천면 신천리 (지리산)',
    approach: '단성IC → 시천면 → 중산리 방향, 신천리에서 왼쪽 암벽장 안내판을 보고 다리를 건너 안내 표지를 따라감 → 차를 세우고 약 1km 걸음',
    src: [blog('swinjil', '지리 암장 (쉰질바위)', 'https://m.blog.naver.com/gulkuna/20006378883', '설해 심나영', '소재지·찾아가는 길')],
  },
  'bk-15': AMNAM,
  'bk-16': AMNAM,
  'bk-17': AMNAM,
  'bk-18': { at: [35.25765, 129.06668], near: '부채바위', exact: true, address: '부산 금정구 금정산' },
  'bk-20': { at: [35.24026, 129.06343], near: '대륙바위(암벽장)', exact: true, address: '부산 금정구 금정산' },
  'bk-19': { at: [35.2645, 129.06254], near: '금정산 의상봉', address: '부산 금정구 금정산 의상봉 쪽' },
  'bk-21': { at: [35.01966, 128.81369], near: '가덕도 해벽', exact: true },
  'bk-22': { at: [36.26001, 129.30182], near: '관음폭포' },
  'bk-23': YUHAK,
  'bk-24': YUHAK,
  'bk-25': { at: [36.01016, 128.70496], near: '병풍바위', exact: true },
  'bk-27': { at: [35.76378, 128.52482], near: '용문산 정상' },
  'bk-28': { at: [35.34084, 128.87025], near: '무척산 정상' },
  'bk-29': { at: [35.34084, 128.87025], near: '무척산 정상' },
  'bk-30': { at: [35.54462, 128.95065], near: '매바위', exact: true },
  'bk-31': { at: [35.6757, 129.03704], near: '드린바위', exact: true },
  'bk-34': { ...PALYONG, exact: true },
  'bk-35': PALYONG,
  'bk-36': { at: [35.3855, 128.87648], near: '시루봉' },
  'bk-37': CHEONTAE,
  'bk-38': CHEONTAE,
  'bk-43': MIRYANG_BAEGUN,
  'bk-44': MIRYANG_BAEGUN,
  'bk-45': MIRYANG_BAEGUN,
  'bk-46': { at: [35.51427, 128.8753], near: '태룡리', address: '경남 밀양시 단장면 태룡리 (표충로 290 건너편)', nav: '밀양시 단장면 표충로 290' },
  'bk-47': { at: [34.98085, 128.09904], near: '와룡산' },
  'bk-48': { at: [37.48086, 130.90931], near: '도동항' },
  'bk-49': { at: [37.48086, 130.90931], near: '도동항' },
  'bk-50': { at: [37.54499, 130.90856], near: '선창' },
  'bk-51': { at: [37.54942, 130.90856], near: '삼선암' },
  'bk-54': { at: [34.87109, 128.60759], near: '계룡산 정상' },
  'bk-55': {
    at: [34.92651, 128.4267],
    near: '적덕마을',
    address: '경남 통영시 광도면 덕포리 적덕마을',
    approach: '적덕마을 뒷산 — 쌍사바위는 암장 가운데 가장 왼쪽',
    nav: '통영시 광도면 적덕마을',
    src: [
      blog('ssangsa-a', '남도암장기행#3 통영쌍사바위·부산가덕도', 'https://m.blog.naver.com/ejmean/221017622283', '목각', '위치·바위 배치'),
      blog('ssangsa-b', '통영 상사바위·부채바위·무명암', 'https://m.blog.naver.com/gulkuna/20006378958', '설해 심나영', '소재지'),
    ],
  },
  'bk-56': { at: [34.62663, 128.55035], near: '소매물도' },
  'bk-128': { at: [33.23907, 126.54484], near: '외돌개' },
  'bk-129': { at: [33.26844, 126.49998], near: '엉또폭포' },
  'gumi-cheonghwa': { at: [36.2892, 128.40239], near: '청화산 정상' },
}

/** 빌드 검사용 (scripts/build-data.mjs) */
export const placeIds = Object.keys(PLACES)

export const withPlaces = (list: Crag[]): Crag[] =>
  list.map((c) => {
    const p = PLACES[c.id]
    if (!p) return c
    const urls = new Set(c.sources.map((s) => s.url).filter(Boolean))
    return {
      ...c,
      address: p.address ?? c.address,
      description: p.description ?? c.description,
      location: p.at ? { lat: p.at[0], lng: p.at[1], ...(p.exact ? {} : { approximate: true }), ...(p.near ? { near: p.near } : {}) } : c.location,
      approach: c.approach ?? p.approach,
      parking: c.parking ?? p.parking,
      nav: c.nav ?? (p.nav ? { q: p.nav } : undefined),
      sources: [...c.sources, ...(p.src ?? []).filter((s) => !urls.has(s.url))],
    }
  })
