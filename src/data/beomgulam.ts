import { confirmed, conflict, single, sp } from '../lib/routeHelpers'
import { photoTopo } from '../lib/vecTopo'
import { BEOM } from './photoRoutes'
import type { Crag, Route } from '../types'

/**
 * 남한산성 범굴암 (굴바위) — 현장 안내판 기준, 블로그로 교차 확인
 * 번호는 안내판과 같고 왼쪽→오른쪽 순서와 일치한다.
 */
const B = ['board']
const R = (n: number, name: string, grade: string, len: number, bolts: number, fa: string, notes: string | undefined, check = single(), sources = B): Route =>
  sp(n, name, grade, len || undefined, bolts, fa, { prefix: 'b', sources, notes, check })

const F1 = '산사랑산악회 (2002)'
const F2 = '석우산악회 (2002)'

const left: Route[] = [
  R(1, '연무관', '5.10a', 25, 6, F1, '페이스', confirmed('바위의 루트 표지판(5.10a)과 일치'), ['board', 'kt2026']),
  R(2, '개척2002', '5.8', 8, 4, F1, '페이스'),
  R(3, '현길', '5.8', 10, 4, F1, '페이스'),
  R(4, '산사랑', '5.9', 12, 4, F1, "페이스. 산사랑과 성공 사이에 퀵 4~5개짜리 루트가 하나 더 있다는 기록 있음", single(), ['board', 'sons2025']),
  R(5, '성공', '5.11a', 15, 6, F1, '페이스', confirmed(), ['board', 'dc2024']),
  R(6, '반석', '5.10b', 15, 9, F1, '페이스'),
  R(7, '자유인', '5.10c', 12, 7, F1, '페이스·오버행'),
  R(8, '하부님', '5.11a', 13, 7, F1, '페이스·오버행', confirmed(), ['board', 'dc2024']),
]
const right: Route[] = [
  R(9, '-5.10', '5.11b', 13, 6, F2, '페이스·오버행', conflict('안내판 안에서도 표와 그림이 다름', ['난이도', ['5.11b', ['board']], ['5.11d', ['boardtopo']]]), ['board', 'boardtopo']),
  R(10, '산적', '5.11c', 13, 5, F2, '페이스·오버행'),
  R(11, '침괘정', '5.11a', 14, 5, F2, '페이스·오버행', confirmed(), ['board', 'dc2024']),
  R(12, '북장대지', '5.10d', 14, 5, F2, '오버행'),
  R(13, '7545', '5.12b', 14, 7, F2, '오버행'),
  R(14, '수어장대', '5.11d', 13, 5, F2, '오버행'),
  { ...R(15, '석우1997', '?', 10, 5, F2, '오버행 볼더성 루트 (안내판 난이도 칸 "볼더")'), type: 'boulder' },
  R(16, '짬뽕', '5.11d', 12, 5, F2, '오버행'),
  R(17, '범굴', '5.13c', 10, 6, F2, '오버행. 범굴암 최고 난이도'),
  { ...R(18, '석우4.27', '?', 10, 4, F2, '오버행 볼더성 루트 (안내판 난이도 칸 "볼더")'), type: 'boulder' },
]
const variations: Route[] = [
  R(19, '-5.10 직상', '5.12a', 13, 6, F2, '변화길 — -5.10에서 곧장 위로'),
  R(20, '산적 직상', '5.12a/b', 13, 5, F2, '변화길 — 산적에서 곧장 위로'),
  R(21, '7545 직상', '5.12c', 14, 7, F2, '변화길 — 7545에서 곧장 위로'),
  R(22, 'KTX', '5.12a', 0, 8, F2, '변화길 — 7545 출발점에서 시작해 짬뽕 확보점에서 끝. 볼트 8개'),
  R(23, 'KTX 업버전', '5.12c', 0, 8, F2, '변화길 — 수어장대 왼쪽에서 시작해 짬뽕 확보점에서 끝. 볼트 8개'),
]

const all = (): Route[] => [...left, ...right]
const bt = (rs: Route[]) =>
  photoTopo('topos/beom.webp', 1.735, [0, 6, 100, 83], rs.map((r) => ({ route: r, pts: BEOM[r.number] })),
    all().filter((r) => !rs.includes(r)).map((r) => BEOM[r.number]))

export const beomgulam: Crag = {
  id: 'beomgulam',
  name: '범굴암 (남한산성)',
  region: '서울·경기',
  address: '경기 광주시 남한산성면 불당리, 검단산 자락',
  location: { lat: 37.47, lng: 127.2, approximate: true },
  styles: ['sport'],
  description: '서울 근교 어프로치 10분 남짓의 하드프리 암장. 왼쪽은 5.8~5.11a 페이스, 오른쪽은 5.10d~5.13c 오버행. 전반적으로 그늘져 여름에도 좋다.',
  approach: '불당리 주차장 → 마을 편의점 지나 산 방향 → 나무 간판 따라 약 10분',
  parking: '불당리 주차장 (화장실 있음)',
  cautions: ['로프 45m면 충분 (블로그 기준)', '15·18번은 안내판에 "볼더"로 표기된 짧은 오버행 루트'],
  updatedAt: '2026-12-02',
  sources: [
    {
      id: 'board',
      kind: 'board',
      title: '검단산 범굴암 개념도 현장 안내판 (루트표)',
      url: 'https://m.blog.naver.com/onulbawi/224371880907',
      author: '안내판 사진·루트표: 오늘바위',
      date: '2026',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '루트명·난이도·길이·볼트·바위 형태·개척자, 변화길 5개. 규탱 블로그(2026)의 안내판 사진과도 같음',
    },
    {
      id: 'boardtopo',
      kind: 'board',
      title: '같은 안내판의 개념도 그림 (난이도 표기)',
      url: 'https://m.blog.naver.com/onulbawi/224371880907',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '같은 안내판 — 표와 그림의 값이 다른 곳만 따로 표시 (독립 출처 아님)',
    },
    { id: 'kt2026', kind: 'blog', title: '남한산성 범굴암 어프로치 및 개념도', url: 'https://m.blog.naver.com/kyutang87/224244462237', author: '규탱', date: '2026', permission: 'reference', accessedAt: '2026-12-02', note: '안내판·루트 표지판 사진' },
    { id: 'sons2025', kind: 'blog', title: '남한산성 범굴암 | 어프로치, 개념도', url: 'https://m.blog.naver.com/sonsblog/224062194336', author: 'sonsblog', date: '2025', permission: 'reference', accessedAt: '2026-12-02', note: '난이도별 루트 수, 추가 루트 정보' },
    { id: 'dc2024', kind: 'community', title: '조비산과 범굴암의 난이도 비교 (디시인사이드 스포츠클라이밍 갤러리)', url: 'https://gall.dcinside.com/mgallery/board/view/?id=sports_climbing&no=2491', date: '2024-04-15', permission: 'reference', accessedAt: '2026-12-02', note: '침괘정·성공·하부님을 11대 루트로 언급' },
  ],
  sectors: [
    { id: 'left', name: '왼쪽 페이스 (1~8)', description: '5.8~5.11a 페이스. 입문·워밍업 루트', topo: bt(left), routes: left },
    { id: 'right', name: '오른쪽 오버행 (9~18)', description: '5.10d~5.13c 오버행', topo: bt(right), routes: right },
    { id: 'var', name: '변화길 (19~23)', description: '기존 루트를 곧장 오르거나 이어 오르는 변형 — 안내판 기재', routes: variations },
  ],
}
