import { autoLines, conflict, mp, single } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/** 설악산 멀티피치 — 울산바위, 미륵장군봉 (2020~2026 등반 기록 교차 확인) */
const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]
const blog = (id: string, title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind: 'blog', title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})

const ulsan: Route[] = [
  mp(1, '비너스길', [['5.8', 40], ['5.9', 20], ['5.10c', 20], ['A0', 12], ['5.11-', 30], ['5.10b', 30], ['5.10a', 30]], undefined, {
    prefix: 'u',
    sources: ['wool2026', 'cs2023', 'dq2020', 'sj2026', 'ah2026'],
    notes: '3피치 대형 침니·크랙(5.10c). 4피치는 보통 인공(A0) — 자유등반은 5.12. 5피치 크랙(5.11-, 30m)이 하이라이트이자 가장 힘든 구간. 정상(곰바위)에서 하강',
    check: conflict('2~7피치는 모든 자료 일치', v('1피치', ['5.8', ['wool2026', 'dq2020']], ['5.9', ['cs2023']])),
  }),
  mp(2, '문리대길 (4번)', [['5.9', 40], ['5.8', 40], ['5.8', 30], ['5.8', 30], ['A0', 10], ['5.9', 30], ['5.8', 40], ['5.7', 35], ['?']], '서울대 문리대 산악회 (1955)', {
    prefix: 'u',
    sources: ['oz2025', 'r96info', 'r96log', 'hp2024', 'sh2026'],
    notes:
      '⚠️ 1피치 세 번째 볼트가 없어진 상태(2024년 기록, 약 2년 전부터) — 1피치 끝부분에서 추락하면 펜듈럼 위험. 2피치 앵커 옆에 추모 명판. 3피치 오프위드·반침니 크랙이 하이라이트, 4피치 가파른 슬랩 트래버스. 5·6피치는 이어서 오르기도 함. 9피치는 왼쪽·오른쪽 크랙 중 선택 (핸드 재밍)',
    check: conflict(
      '1~6피치는 일치. 요즘은 9피치로 나눠 오름 (옛 자료는 7피치 201m)',
      v('7피치', ['5.8', ['oz2025']], ['5.9 (15m)', ['r96info']]),
      v('1피치 볼트', ['2개', ['r96log', 'hp2024']], ['3개', ['r96info']]),
    ),
  }),
  mp(3, '안다미로', [['5.9', 37], ['5.10c', 32], ['5.10c', 30], ['5.10a', 40], ['5.11a', 25], ['5.6', 20]], undefined, {
    prefix: 'u',
    sources: ['cy2026'],
    notes: '2피치 오버행 구간. 5피치(5.11a)가 크럭스',
    check: single(),
  }),
  mp(4, '라온하제', [['5.10b', 50], ['5.9', 35], ['5.10a', 30], ['5.11b', 20], ['5.10c', 20]], undefined, {
    prefix: 'u',
    sources: ['sm2025'],
    notes: '1피치가 50m로 김. 4피치(5.11b) 크럭스',
    check: single(),
  }),
]

const mireuk: Route[] = [
  mp(1, '청원길', [['5.10d', 30], ['5.8', 20], ['A0', 15], ['5.10a', 35], ['?'], ['5.10a', 40], ['5.9', 15], ['5.11a', 30]], undefined, {
    prefix: 'm',
    sources: ['r96m', 'll2026'],
    notes: '1피치부터 5.10d. 3피치 인공(A0). 마지막 8피치(5.11a)가 가장 어렵고 힘든 구간. 2피치 뒤 소나무 숲길로 약 15m 이동',
    check: single('피치별 난이도는 등반기 1곳뿐 (8피치 구성은 다른 기록과 일치). 7피치는 원문에 "6.9"로 적혀 5.9로 봄'),
  }),
]

const tall = (rs: Route[], maxLen: number, x0 = 0.15, x1 = 0.85) => ({
  aspect: rs.length > 1 ? 0.95 : 0.6,
  lines: autoLines(rs, { x0, x1, bottom: 0.95, top: 0.05, maxLen, sway: 0.012 }),
})

export const ulsanbawi: Crag = {
  id: 'ulsanbawi',
  name: '울산바위',
  region: '강원',
  address: '강원 고성군 토성면·속초시, 설악산국립공원',
  location: { lat: 38.1873, lng: 128.487, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  description: '설악산의 거대한 화강암 암릉. 200m 안팎의 긴 크랙·침니 멀티피치가 모여 있다. 문리대길(1955)·비너스길 같은 클래식부터 최근 루트까지.',
  approach: '설악동 소공원에서 흔들바위 방향 탐방로 → 울산바위 아래 (1시간 이상)',
  cautions: [
    '국립공원 등반 허가·통제 구간·기간을 반드시 확인',
    '여름에는 햇볕이 강하고 그늘이 적음 — 이른 출발, 충분한 물',
    '캠 1세트 이상 필요 (크랙·침니 위주)',
    '⚠️ 문리대길 1피치 세 번째 볼트 없음 (2024년 기록)',
  ],
  updatedAt: '2026-12-02',
  sources: [
    blog('wool2026', '4년만에 찾은 설악산, 고통의 울산바위 비너스길 등반', 'https://m.blog.naver.com/wooltraveler/224295002042', '채울', '2026-05-24', '비너스길 7피치 길이·난이도'),
    blog('cs2023', '설악산 울산바위 비너스 정상 곰바위 하강 원점회귀', 'https://m.blog.naver.com/caramelsnow/223152422851', '바위타는 은설', '2023-07-10', '비너스길 피치별 난이도'),
    blog('dq2020', '설악산 울산바위 비너스길', 'https://m.blog.naver.com/dlqudans3510/222049213912', 'dlqudans3510', '2020-08-02', '비너스길 1~3피치'),
    blog('sj2026', '등반 정리 (5~8)', 'https://m.blog.naver.com/sanj8981/224409476811', 'sanj8981', '2026-09-12', '비너스길 5피치 5.11- 크랙 30m'),
    blog('ah2026', '가을 설악산 울산바위 비너스길 Multi Pitch Climbing Log', 'https://m.blog.naver.com/aimhigh777_/224447163958', 'aimhigh777_', '2026-10-20', '4피치 A0'),
    blog('oz2025', '250805 설악 울산바위 문리대길', 'https://m.blog.naver.com/orzasan_238/223967183864', 'orzasan_238', '2025-08-11', '문리대길 1~8피치 길이·난이도'),
    blog('r96info', '설악산 울산바위 문리대길 등반정보', 'https://m.blog.naver.com/r9600495/223968468679', 'r9600495 (옛 루트 소개글 인용)', '2025-08-12', '옛 자료: 201m 7피치, 피치별 볼트 수'),
    blog('r96log', '설악산 등반, 울산바위 문리대길 등반 (9피치)', 'https://m.blog.naver.com/r9600495/223992238909', 'r9600495', '2025-09-02', '9피치 등반 기록, 1피치 볼트 2개'),
    blog('hp2024', '문리대길 (4번)_설악산_2024년 7월', 'https://m.blog.naver.com/heparee/223520703616', 'heparee', '2024-07-21', '1피치 세 번째 볼트 없음, 9피치 좌·우 크랙'),
    blog('sh2026', '설악산 울산바위 문리대길', 'https://m.blog.naver.com/shjmix/224324246960', 'shjmix', '2026-06-23', '9피치 구성, 2피치 추모 명판'),
    blog('cy2026', '[울산바위 안다미로] 첫 울산바위, 올해 쫑 바위', 'https://m.blog.naver.com/c_yooons/224482321963', 'c_yooons', '2026-11-18', '안다미로 6피치 길이·난이도'),
    blog('sm2025', '설악산 울산바위 라온하제 등반', 'https://m.blog.naver.com/somang5014/223919051592', 'somang5014', '2025-07-02', '라온하제 5피치 길이·난이도'),
  ],
  sectors: [
    { id: 'classic', name: '클래식 크랙 루트', description: '비너스길, 문리대길(4번)', topo: tall(ulsan.slice(0, 2), 260, 0.3, 0.7), routes: ulsan.slice(0, 2) },
    { id: 'modern', name: '페이스·혼합 루트', description: '안다미로, 라온하제 (각 1개 등반기 기준)', topo: tall(ulsan.slice(2), 190, 0.3, 0.7), routes: ulsan.slice(2) },
  ],
}

export const mireukjanggun: Crag = {
  id: 'mireukjanggun',
  name: '미륵장군봉 (설악산)',
  region: '강원',
  address: '강원 속초시 설악동, 설악산국립공원',
  location: { lat: 38.165, lng: 128.47, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  description: '설악산 장군봉 옆의 멀티피치 대상지. 청원길·코락길·미륵2009 등 8피치 안팎의 루트가 있다.',
  cautions: ['국립공원 등반 허가·통제 구간·기간 확인', '하강 횟수가 많음 — 로프 길이 확인 (코락길: 30m 2회 + 60m 3회 기록)'],
  updatedAt: '2026-12-02',
  sources: [
    blog('r96m', '설악산 등산, 미륵장군봉 청원길', 'https://m.blog.naver.com/r9600495/224291809034', 'r9600495', '2026-05-20', '청원길 피치별 길이·난이도'),
    blog('ll2026', '20260717 미륵장군 청원길', 'https://m.blog.naver.com/lll2215/224352894634', 'lll2215', '2026-07-21', '8피치 구성'),
  ],
  sectors: [{ id: 'main', name: '청원길', topo: tall(mireuk, 200, 0.5, 0.5), routes: mireuk }],
}
