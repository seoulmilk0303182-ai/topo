import { autoLines, conflict, mp } from '../lib/routeHelpers'
import type { Crag, Route } from '../types'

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

const tall = (routes: Route[], maxLen: number, x0 = 0.2, x1 = 0.8) => ({
  aspect: routes.length > 1 ? 0.8 : 0.6,
  lines: autoLines(routes, { x0, x1, bottom: 0.95, top: 0.05, maxLen, sway: 0.02 }),
})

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
    '북한산 백운대 옆 높이 약 200m의 화강암 봉우리(810.5m). 60여 개 루트가 슬랩·크랙·페이스로 이어지는 한국 멀티피치 등반의 중심지. 여기에는 대표 루트를 피치별 난이도와 함께 정리했다.',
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
      name: '동면 · 대슬랩 우측',
      description: '왼쪽부터 의대길, 취나드B, 취나드A. 개념도는 피치 길이에 맞춰 확보점 위치를 그린 도식',
      topo: tall(east, 180),
      routes: east,
    },
    {
      id: 'southeast',
      name: '남동면 · 대슬랩 좌측',
      topo: tall(southEast, 240, 0.3, 0.7),
      routes: southEast,
    },
    { id: 'south', name: '남면', topo: tall(south, 190, 0.5, 0.5), routes: south },
    { id: 'west', name: '서면', topo: tall(west, 190, 0.5, 0.5), routes: west },
  ],
}
