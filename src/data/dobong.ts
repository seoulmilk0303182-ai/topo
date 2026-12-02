import { autoLines, conflict, mp } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/** 도봉산 자운봉·연기봉 일대 크랙·리지 멀티피치 (카페 개념도 + 2019~2026 등반 기록) */
const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]
const src = (id: string, kind: Source['kind'], title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind, title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})

const routes: Route[] = [
  mp(1, '배추흰나비의 추억', [['5.6', 40], ['5.6', 10], ['5.9/A0', 40], ['5.9', 40], ['5.7', 15], ['5.10', 45], ['5.7'], ['5.6']], '김기섭 (경원대 산악부 출신)', {
    prefix: 'd', type: 'trad',
    sources: ['cafe98', 'ml2024', 'r2025', 'td2026', 'ej2019'],
    notes: '자운봉 정상으로 이어지는 리지·크랙. 3피치 크랙·반침니 (일부 인공), 4피치 밴드 트래버스 — 볼트 간격이 멂. 6피치 슬랩·페이스(5.10)가 최고 난이도. 8피치 레이백으로 자운봉 정상',
    check: conflict(
      '1~4·6피치는 모든 자료 일치',
      v('5피치', ['5.7', ['cafe98', 'ml2024', 'r2025']], ['5.9', ['r2025']]),
      v('6피치', ['5.10', ['cafe98', 'ml2024', 'r2025']], ['5.10a', ['td2026']]),
    ),
  }),
  mp(2, '요세미티 가는 길', [['5.11a/A0', 20], ['5.10b', 28], ['5.8', 25], ['5.5', 10], ['5.10b', 28], ['5.10a', 13]], undefined, {
    prefix: 'd', type: 'trad',
    sources: ['cafe97', 'yb2022', 'zz2021', 'mt2022'],
    notes:
      '⚠️ 1피치 두 번째→세 번째 볼트 구간은 추락 위험 — 인공(A0)으로 세 번째 볼트에 로프를 건 뒤 시도 권장 (개척 측 안내). 4피치는 배추흰나비의 추억 5피치 왼쪽 테라스로 트래버스. 5피치 상단 크럭스는 왼손 언더. 비 온 다음 날은 피할 것. 장비: 캠 0.75~4호 + 2~4호 1세트 더, 퀵드로 9개+. 하강 60m 2회',
    check: conflict(
      '2~6피치는 모든 자료 일치',
      v('1피치', ['5.11a (A0)', ['cafe97', 'yb2022', 'zz2021']], ['5.11b', ['mt2022']]),
    ),
  }),
]

export const dobongJaun: Crag = {
  id: 'dobong-jaun',
  name: '도봉산 자운봉 일대',
  region: '서울·경기',
  address: '서울 도봉구 도봉동, 북한산국립공원 도봉산 지구 (자운봉·연기봉)',
  location: { lat: 37.6990, lng: 127.0153, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  description: '선인봉 위쪽 자운봉으로 이어지는 크랙·리지 멀티피치. 배추흰나비의 추억과 그 옆의 요세미티 가는 길은 이어서 오르는 훈련 코스로도 쓰인다.',
  approach: '도봉탐방지원센터 → 선인봉 방향 → 계곡 따라 자운봉 아래',
  cautions: ['국립공원 탐방 규정 확인', '크랙 위주 — 캠 필수, 비 온 뒤에는 미끄러움', '배추흰나비의 추억 3~4피치 후 요세미티 가는 길로 약 50m 하강해 이어 오르기도 함'],
  updatedAt: '2026-12-02',
  sources: [
    src('cafe98', 'cafe', "도봉산 '배추 흰나비의 추억' 루트 개념도", 'https://cafe.daum.net/chuncle/Fh5a/98', '춘천클라이머스 카페', '2016-09-23', '총 8피치, 피치별 난이도·형태, 개척자'),
    src('cafe97', 'cafe', '(스크랩) 도봉산 "요세미티 가는 길" 개념도', 'https://cafe.daum.net/chuncle/Fh5a/97', '춘천클라이머스 카페', '2016-09-23', '피치별 길이·난이도, 장비, 1피치 주의사항'),
    src('ml2024', 'blog', '도봉산 자운봉 배추흰나비의 추억 길', 'https://m.blog.naver.com/mylifeisforever/223672226465', 'mylifeisforever', '2024-11-25', '1~6피치 길이·난이도'),
    src('r2025', 'blog', '도봉산 등산, 배추흰나비의 추억 길 봄 맞이 등반 (3~6p)', 'https://m.blog.naver.com/r9600495/223842569345', 'r9600495', '2025-04-22', '피치별 난이도 (5피치는 요약 5.9, 기록 5.7)'),
    src('td2026', 'blog', '도봉산: 배추 흰나비의 추억 릿지', 'https://m.blog.naver.com/tandoo/224401777338', 'tandoo', '2026-09-05', '1·3·4·6피치'),
    src('ej2019', 'blog', '새봄이 오면 배추흰나비는 무엇을 추억할까', 'https://m.blog.naver.com/ejmean/221516695092', '목각', '2019-04-18', '4피치가 하이라이트, 볼트 간격'),
    src('yb2022', 'blog', '도봉산 요세미티 가는 길', 'https://m.blog.naver.com/yongby_/222837454969', 'yongby_', '2022-08-02', '6피치 길이·난이도'),
    src('zz2021', 'blog', '[요세미티가는길 도봉산] 선인봉, 자운봉 불맛 크랙 뜯기', 'https://m.blog.naver.com/55zz44/222490089164', '55zz44', '2021-08-31', '1~3피치'),
    src('mt2022', 'blog', '홍클라이머 (연기봉 요세미티가는길)', 'https://m.blog.naver.com/maritain/222791136128', 'maritain', '2022-06-27', '1피치 5.11b (길이는 느낌상이라고 밝힘)'),
  ],
  sectors: [{ id: 'main', name: '자운봉 리지·크랙', topo: { aspect: 0.85, lines: autoLines(routes, { x0: 0.32, x1: 0.68, bottom: 0.95, top: 0.05, maxLen: 230, sway: 0.015 }) }, routes }],
}
