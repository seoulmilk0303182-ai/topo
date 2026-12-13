import { autoLines, conflict, mp, single } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/** 북한산 백운대·노적봉 멀티피치 (암장 둘로 나눔) (등산학교 개념도 + 2016~2026 등반 기록) */
const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]
const src = (id: string, kind: Source['kind'], title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind, title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})

const baegun: Route[] = [
  mp(1, '김개남 장군길', [['5.11a', 30], ['5.10c', 30], ['5.10a', 35], ['5.10b', 35], ['5.6', 25]], undefined, {
    prefix: 'g',
    sources: ['kolon2026', 'rw2016', 'dl2020', 'sg2025'],
    notes: '동학농민혁명 지도자를 기리는 루트. 슬랩·페이스·크랙 혼합. 1피치 페이스·슬랩이 크럭스이고 1피치 끝 테라스가 좁음. 4피치 5.10대 크랙이 백미. 바로 옆 녹두장군길(시작 5.9)과 3피치에서 오갈 수 있음',
    check: conflict('2~5피치 일치', v('1피치', ['5.11a', ['kolon2026', 'rw2016']], ['5.11b', ['dl2020']]), v('2피치 길이', ['30m', ['kolon2026']], ['25m', ['dl2020']])),
  }),
]
const nojeok: Route[] = [
  mp(1, '님은 먼 곳에', [['5.10a', 30], ['5.10b', 35], ['5.10c', 40], ['5.11a', 45], ['5.10b', 25], ['5.10a', 35]], '스카이 락 알파인 클럽', {
    prefix: 'n',
    sources: ['tp2025', 'gs2024'],
    notes: "노적봉 남서면 슬랩·크랙. '아미고스'로도 부름. 1피치 80도 슬랩(발 체력). 4피치(5.11a, 45m) 크럭스 — 실패 시 하강이 어려우니 사전 점검",
    check: single('피치별 난이도는 1곳 (2024년 등반기로 루트 존재·구성만 확인)'),
  }),
]

const COMMON = {
  region: '서울·경기',
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  cautions: ['국립공원 탐방 규정(등반 신고·통제 구간) 확인', '주말에 앞 팀이 밀려 중간 하강하는 경우가 많음'],
  updatedAt: '2026-12-13',
} satisfies Partial<Crag>

export const bukhanBaegun: Crag = {
  ...COMMON,
  id: 'bukhan-baegun',
  name: '북한산 백운대',
  address: '서울 강북구 우이동 · 경기 고양시, 북한산국립공원',
  location: { lat: 37.65866, lng: 126.978, approximate: true },
  description: '북한산 최고봉(836m). 남서면의 김개남장군·녹두장군·시인 신동엽, 남벽의 써미트, 인수봉 쪽 동면의 백운대 슬랩 멀티피치.',
  sources: [
    src('kolon2026', 'guidebook', '북한산 백운대 김개남 장군길 암벽 등반 개념도', 'https://m.blog.naver.com/kolon_school/224414048544', '코오롱등산학교', '2026-09-17', '피치별 길이·난이도'),
    src('dl2020', 'blog', '백운대 (김개남 장군길)', 'https://m.blog.naver.com/dlthxhal1/222102667114', 'dlthxhal1', '2020-09-29', '피치별 길이·난이도·형태'),
    src('rw2016', 'blog', '20161015 백운대 김개남 장군길 등반', 'https://m.blog.naver.com/rawild/220843186070', 'rawild', '2016-10-23', '1피치 5.11a, 녹두장군길 시작 5.9'),
    src('sg2025', 'blog', '북한산 백운대, 김개남 장군길 만나러~', 'https://m.blog.naver.com/sang4323/223911383735', 'sang4323', '2025-06-25', '4피치 크랙이 백미'),
  ],
  sectors: [
    { id: 'baegun', name: '백운대', topo: { aspect: 0.6, lines: autoLines(baegun, { x0: 0.5, x1: 0.5, bottom: 0.95, top: 0.05, maxLen: 160, sway: 0.015 }) }, routes: baegun },
  ],
}

export const bukhanNojeok: Crag = {
  ...COMMON,
  id: 'bukhan-nojeok',
  name: '북한산 노적봉',
  address: '서울 강북구 · 경기 고양시 북한동, 북한산국립공원',
  location: { lat: 37.65352, lng: 126.97734, approximate: true },
  description: '백운대 남서쪽의 노적봉(716m, 높이 약 200m, 인수봉 다음으로 큰 암장). 서면·남서면·남면의 슬랩·크랙 멀티피치.',
  sources: [
    src('tp2025', 'blog', '북한산 노적봉 님은먼곳에 개요 및 개념도', 'https://m.blog.naver.com/top30001/223843790051', 'top30001', '2025-04-23', '6피치 길이·난이도, 피치별 주의사항'),
    src('gs2024', 'blog', "노적봉 '님은 먼 곳에' 또는 '아미고스'", 'https://m.blog.naver.com/gaussmt/223467318751', 'gaussmt', '2024-06-03', '등반기 (루트 구성)'),
  ],
  sectors: [
    { id: 'nojeok', name: '노적봉 남서면', topo: { aspect: 0.6, lines: autoLines(nojeok, { x0: 0.5, x1: 0.5, bottom: 0.95, top: 0.05, maxLen: 210, sway: 0.015 }) }, routes: nojeok },
  ],
}
