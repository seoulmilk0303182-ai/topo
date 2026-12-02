import { autoLines, confirmed, conflict, mp, single } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/** 설악산 멀티피치 — 울산바위, 미륵장군봉 (2020~2026 등반 기록 교차 확인) */
const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]
const blog = (id: string, title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind: 'blog', title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})

const ulsan: Route[] = [
  mp(1, '비너스길', [['5.8', 40], ['5.9', 20], ['5.10c', 20], ['A0', 12], ['5.11-', 30], ['5.10b', 30], ['5.10a', 30]], undefined, {
    prefix: 'u',
    sources: ['wool2026', 'cs2023', 'dq2020', 'sj2026', 'ah2026', 'cc23', 'cc84'],
    notes: '개척 1974년 김동욱·박일환·유기수. 옛 자료는 6피치 약 200m로 나눠 4피치를 "인공+크랙 50m 5.10b"(레이백 크럭스)로 적음 — 지금의 4·5피치에 해당. 3피치 대형 침니·크랙(5.10c). 4피치는 보통 인공(A0) — 자유등반은 5.12. 5피치 크랙(5.11-, 30m)이 하이라이트이자 가장 힘든 구간. 정상(곰바위)에서 하강',
    check: conflict(
      '3·6·7피치는 모든 자료 일치. 옛 카페 자료는 피치 구분이 다름',
      v('1피치', ['5.8', ['wool2026', 'dq2020']], ['5.9', ['cs2023', 'cc23']]),
      v('2피치', ['5.9', ['wool2026', 'cs2023']], ['5.10a', ['cc23']]),
      v('피치 구성', ['7피치 (4P A0 12m + 5P 5.11- 30m)', ['wool2026', 'cs2023']], ['6피치 (4P 인공+크랙 50m 5.10b)', ['cc23']]),
    ),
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

ulsan.push(
  mp(5, '인클길', [['5.10a', 25, 2], ['5.11b', 25, 2], ['5.12a', 35, 5], ['5.11d', 30, 4, '캠 5·6호'], ['5.10c', 25, 3], ['5.10a', 25, 1]], '인천클라이머스', {
    prefix: 'u', type: 'trad',
    sources: ['cc84', 'ok2025', 'ss2024'],
    notes: '오프위드·침니 크랙 루트. 2피치는 왼쪽 크랙 5.11d / 오른쪽 크랙 5.11b(레이백) 중 선택. 3피치(5.12a, 35m)가 가장 길고 어려움. 4피치는 큰 침니식 크랙 — 대형 캠(와일드컨트리 5·6호) 필요. 1피치 원래 오른쪽 라인은 물이 흐르고 이끼가 많음(2025). 장비: 캠 1세트 + 대형, 퀵드로 20',
    check: confirmed('피치별 길이·난이도 일치'),
  }),
  mp(6, '인클주니어길', [['5.10a', 20, 2], ['5.11b', 25, 4], ['5.11a/b', 35, 4]], '인천클라이머스', {
    prefix: 'u',
    sources: ['cc84'],
    notes: '총 80m. 4~6피치는 인클길과 같음 (이어서 130m)',
    check: single(),
  }),
)

const mireuk: Route[] = [
  mp(1, '청원길', [['5.10d', 30], ['5.8', 20], ['A0', 15], ['5.10a', 35], ['?'], ['5.10a', 40], ['5.9', 15], ['5.11a', 30]], undefined, {
    prefix: 'm',
    sources: ['r96m', 'll2026'],
    notes: '1피치부터 5.10d. 3피치 인공(A0). 마지막 8피치(5.11a)가 가장 어렵고 힘든 구간. 2피치 뒤 소나무 숲길로 약 15m 이동',
    check: single('피치별 난이도는 등반기 1곳뿐 (8피치 구성은 다른 기록과 일치). 7피치는 원문에 "6.9"로 적혀 5.9로 봄'),
  }),
]

mireuk.push(
  mp(2, '비바스카이', [['5.9', 45, 7], ['5.10a', 25, 3], ['5.10a', 30, 6], ['5.9', 25, 5], ['5.10b/A0', 32, 13], ['5.10c', 35, 12], ['5.9', 30, 3], ['5.10a/A0', 30, 6]], undefined, {
    prefix: 'm',
    sources: ['cc65', 'll2024'],
    notes: '코락길 왼쪽 루트. ⚠️ 하강 5회 — 하강 중 낙석 주의(줄을 던지지 말 것). 6피치 하강은 펜듈럼이 생겨 하강자가 고정 확보 필요. 하강 길이: 1P 30m, 3P 40m, 6P 50m(전용), 7·8P 30m',
    check: single('피치 표는 2013년 등반 정보 1곳 (2024년 등반기로 루트 존재 확인)'),
  }),
)

const tall = (rs: Route[], maxLen: number, x0 = 0.15, x1 = 0.85) => ({
  aspect: rs.length > 1 ? 0.95 : 0.6,
  lines: autoLines(rs, { x0, x1, bottom: 0.95, top: 0.05, maxLen, sway: 0.012, lengthOf: (r) => (r.pitches?.length ?? 1) * 20 }),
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
    { id: 'cc23', kind: 'cafe', title: '울산바위 비너스 길 개념도', url: 'https://cafe.daum.net/chuncle/Fh5a/23', author: '춘천클라이머스 카페', date: '2010-06-09', permission: 'reference', accessedAt: '2026-12-02', note: '옛 6피치 구분의 피치별 길이·난이도' },
    { id: 'cc84', kind: 'cafe', title: '울산바위 암장 주요 루트 (문리대·인클·인클주니어·비너스)', url: 'https://cafe.daum.net/chuncle/Fh5a/84', author: '춘천클라이머스 카페', date: '2011-06', permission: 'reference', accessedAt: '2026-12-02', note: '인클길·인클주니어길 피치별 길이·난이도·볼트, 비너스길 개척 정보' },
    blog('ok2025', '[울산바위]... 인클길 등반', 'https://m.blog.naver.com/climbok/223924661328', '미선의 마운틴', '2025-07-07', '인클길 1~5피치 길이·난이도'),
    blog('ss2024', '울산바위 인클길 & 자일 회수기', 'https://m.blog.naver.com/sasinamu98/223511371214', 'sasinamu98', '2024-07-13', '1·2피치, 2피치 좌·우 크랙 갈림'),
    blog('cy2026', '[울산바위 안다미로] 첫 울산바위, 올해 쫑 바위', 'https://m.blog.naver.com/c_yooons/224482321963', 'c_yooons', '2026-11-18', '안다미로 6피치 길이·난이도'),
    blog('sm2025', '설악산 울산바위 라온하제 등반', 'https://m.blog.naver.com/somang5014/223919051592', 'somang5014', '2025-07-02', '라온하제 5피치 길이·난이도'),
  ],
  sectors: [
    { id: 'classic', name: '클래식 크랙 루트', description: '비너스길, 문리대길(4번)', topo: tall(ulsan.slice(0, 2), 260, 0.3, 0.7), routes: ulsan.slice(0, 2) },
    { id: 'modern', name: '페이스·혼합 루트', description: '안다미로, 라온하제 (각 1개 등반기 기준)', topo: tall(ulsan.slice(2, 4), 190, 0.3, 0.7), routes: ulsan.slice(2, 4) },
    { id: 'incl', name: '인클길 · 인클주니어길', description: '오프위드·침니 크랙 — 대형 캠 필요', topo: tall(ulsan.slice(4), 170, 0.35, 0.65), routes: ulsan.slice(4) },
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
  description: '설악산 장군봉 옆의 멀티피치 대상지. 청원길·비바스카이·코락길·미륵2009 등 8피치 안팎의 루트가 있다.',
  cautions: ['국립공원 등반 허가·통제 구간·기간 확인', '하강 횟수가 많음 — 로프 길이 확인 (코락길: 30m 2회 + 60m 3회 기록)'],
  updatedAt: '2026-12-02',
  sources: [
    blog('r96m', '설악산 등산, 미륵장군봉 청원길', 'https://m.blog.naver.com/r9600495/224291809034', 'r9600495', '2026-05-20', '청원길 피치별 길이·난이도'),
    { id: 'cc65', kind: 'cafe', title: '미륵장군봉 비바스카이 (루트 개념도·등반 정보 2013.06.15)', url: 'https://cafe.daum.net/chuncle/Fh5a/65', author: '춘천클라이머스 카페', date: '2013', permission: 'reference', accessedAt: '2026-12-02', note: '사진 개념도 + 피치별 거리·볼트·난이도·하강 표' },
    blog('ll2024', '20240727 미륵장군봉 비바스카이, 코락', 'https://m.blog.naver.com/lll2215/223529326462', 'lll2215', '2024-07-29', '등반기'),
    blog('ll2026', '20260717 미륵장군 청원길', 'https://m.blog.naver.com/lll2215/224352894634', 'lll2215', '2026-07-21', '8피치 구성'),
  ],
  sectors: [{ id: 'main', name: '청원길 · 비바스카이', topo: tall(mireuk, 260, 0.35, 0.65), routes: mireuk }],
}


// ── 장군봉 · 적벽 (비선대) ────────────────────────────────────
const janggun: Route[] = [
  mp(1, '기존길', [['5.8', 45], ['5.9', 37], ['5.10c', 35], ['5.10c', 35], ['5.9', 23], ['5.10d', 22], ['5.10a', 35], ['5.8', 35], ['5.9', 30]], undefined, {
    prefix: 'g', type: 'trad',
    sources: ['sm2023', 'ly2023', 'dl2023', 'wl2022', 'rb2024', 'cc87', 'cc34', 'cc41'],
    notes: '장군봉 맨 아래에서 정상까지 가장 긴 루트 (사람과 산 2011: 222m — 등반기 피치 길이를 더하면 약 300m). 1피치 중간 오버행 크랙(언더). 5.10d 피치가 크럭스 — 오른손 재밍. 6피치 초반은 침니. 피치를 나누는 위치가 자료마다 달라 7~9피치로 세어짐. 정상 하강 볼트로 하강',
    check: conflict(
      '1~3피치와 크럭스(5.10d 22m)는 모든 자료 일치. 피치 구분이 자료마다 다름',
      v('피치 구성', ['9피치', ['sm2023']], ['8피치', ['ly2023']], ['7피치', ['dl2023', 'cc87']]),
      v('4피치', ['5.10c 35m', ['sm2023', 'ly2023']], ['5.9 23m (그 위 피치를 이어감)', ['dl2023']]),
    ),
  }),
  mp(2, '장군97', [['5.8', 40], ['5.7', 20], ['5.10a', 30], ['5.11a', 35]], undefined, {
    prefix: 'g',
    sources: ['jj2019', 'dq2020', 'cc41'],
    notes: '기존길 오른쪽에서 출발. 4피치(5.11a)가 크럭스',
    check: conflict('3·4피치는 일치 (옛 기록은 5.10급·5.11급)', v('1피치', ['5.8', ['jj2019']], ['5.7', ['dq2020']]), v('2피치', ['5.7', ['jj2019']], ['5.9', ['dq2020']])),
  }),
  mp(3, '나의 소중한 사랑 10월 1일생', [['5.10a', 40], ['5.12a', 35], ['5.7', 25], ['5.11b', 35]], undefined, {
    prefix: 'g',
    sources: ['sh2025', 'cc41', 'cc34'],
    notes: '기존길 왼쪽에서 출발. 2피치 5.12a (캠 0.5·0.75·1·4호 사용). 4피치 5.11b (캠 0.5·1호)',
    check: single('피치별 난이도는 등반기 1곳 — 개념도로 출발 위치만 확인'),
  }),
]
const jeokbyeok: Route[] = [
  mp(5, '자유 2836', [['5.7'], ['5.10b'], ['5.11a'], ['5.10b']], undefined, {
    prefix: 'j', lengthM: 80,
    sources: ['ms2025', 'cc30', 'cc89'],
    notes: '적벽 오른쪽 끝. 총 4피치 80m (1피치 약 25m). 3피치(5.11a) 크럭스. 2피치 턱은 왼쪽으로 자세를 잡고 넘음. 전면 하강 가능 (4피치→1피치 60m, 1피치 25m). 퀵드로 7, 60m 로프 2동',
    check: confirmed('최고 5.11a·4피치 80m·전면 하강 정보 일치'),
  }),
  mp(2, '크로니길', [['5.12b/c', 30], ['5.13a/b', 20], ['5.12c', 10]], '크로니 산악회 (1978, 인공 초등)', {
    prefix: 'j',
    sources: ['ok2025j', 'cc89'],
    notes: '1978년 인공등반으로 초등된 루트 — 자유등반 기준 난이도. 2피치 오버행 크랙 5.13a/b. 개념도에는 인공(A0~A4) 구간으로 표시',
    check: single('자유등반 난이도는 등반기 1곳 ("느껴진" 값 포함)'),
  }),
  { ...mp(4, '에코', [['5.11c'], ['A0/A1'], ['A2'], ['A1']], undefined, {
    prefix: 'j', sources: ['cc89', 'pk2019'],
    notes: '1피치 5.11c — 볼트 5개 + 쌍볼트·썩은 하켄 포함 퀵드로 7개 (2019). 위쪽은 인공(A0~A2) 구간',
    check: single('개념도 판독 — 2피치 이후 인공 등급은 그림에서 읽은 값'),
  }), grade: '5.11c' },
  { ...mp(3, '독주', [['?'], ['?'], ['A1'], ['?']], undefined, {
    prefix: 'j', sources: ['cc89'],
    notes: '에코 왼쪽. 개념도에 피치별 등급이 거의 없음 — 인공 구간 포함',
    check: single('개념도 판독'),
  }), grade: 'A1' },
  { ...mp(1, '교대', [['5.12b'], ['A0'], ['?']], undefined, {
    prefix: 'j', sources: ['cc89'],
    notes: '적벽 왼쪽. 1피치 5.12b (개념도). 하강 볼트가 루트 옆에 있음',
    check: single('개념도 판독'),
  }), grade: '5.12b' },
]

export const janggunJeokbyeok: Crag = {
  id: 'seorak-janggun-jeokbyeok',
  name: '장군봉 · 적벽 (설악산 비선대)',
  region: '강원',
  address: '강원 속초시 설악동, 설악산국립공원 비선대 건너편',
  location: { lat: 38.1735, lng: 128.4735, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  description: '비선대 건너편에 나란히 선 장군봉과 적벽. 장군봉에는 전면벽·남서벽에 11개 루트가 있고 기존길(약 222m)이 가장 길다. 적벽은 붉은 오버행 벽으로 고난도 자유등반·인공등반 루트가 모여 있다.',
  approach: '소공원에서 비선대산장 직전 다리를 건너기 전 오른쪽 좁은 길 → 적벽 쪽으로 오르다 왼쪽 능선 → 10분 정도에 완만한 슬랩(기존길·장군97·나의 소중한 사랑 출발점). 남서벽은 비선대 철사다리 건너 마등령 방향, 금강굴 진입 전 왼쪽',
  cautions: [
    '국립공원 등반 허가 필수. 산불경방기간에는 허가가 나오지 않음 (설악산국립공원사무소 033-636-7702, 2011년 자료)',
    '장비(2인 1조): 퀵드로 10, 너트 1조, 캠 1조, 60m 로프 1동 (사람과 산 2011)',
    '적벽은 인공 구간이 많고 개념도에 "확보물 없음" 구간 표시가 있음',
  ],
  updatedAt: '2026-12-02',
  sources: [
    { id: 'cc41', kind: 'guidebook', title: '설악산 장군봉 루트도 — 사람과 산 2011.05', url: 'https://cafe.daum.net/chuncle/Fh5a/41', author: '춘천클라이머스 카페 (사람과 산 재게시)', date: '2011-05', permission: 'reference', accessedAt: '2026-12-02', note: '장군봉 전체 루트도(그림) — 출발 위치·피치 수·일부 난이도, 장비·가는 길·허가 안내' },
    { id: 'cc34', kind: 'cafe', title: '장군봉 기존길 개념도', url: 'https://cafe.daum.net/chuncle/Fh5a/34', author: '춘천클라이머스 카페', date: '2009-09-05', permission: 'reference', accessedAt: '2026-12-02', note: '그림 개념도 — 기존길·장군97·나의 소중한 사랑·구공·기정 위치' },
    { id: 'cc87', kind: 'cafe', title: '장군봉 기존길 (등반기)', url: 'https://cafe.daum.net/chuncle/Fh5a/87', author: '춘천클라이머스 카페', date: '2015-08-23', permission: 'reference', accessedAt: '2026-12-02', note: '7피치 기준 피치별 길이·크럭스 5.10d' },
    { id: 'cc89', kind: 'cafe', title: '설악산 적벽 루트 개념도', url: 'https://cafe.daum.net/chuncle/Fh5a/89', author: '춘천클라이머스 카페', date: '2016', permission: 'reference', accessedAt: '2026-12-02', note: '그림 개념도 — 교대·크로니·독주·에코·무과·자유2836 위치와 일부 등급, 하강 경로' },
    { id: 'cc30', kind: 'cafe', title: '적벽 루트개념도 (자유2836길)', url: 'https://cafe.daum.net/chuncle/Fh5a/30', author: '춘천클라이머스 카페', date: '2009-10-05', permission: 'reference', accessedAt: '2026-12-02', note: '자유2836: 4피치 80m, 최고 5.11a, 전면 하강' },
    blog('sm2023', '[설악산, 장군봉] 기존길 선등 (+ 장군봉 기존길 개념도)', 'https://m.blog.naver.com/somang5014/223230668286', 'somang5014', '2023-10-07', '9피치 길이·난이도'),
    blog('ly2023', '[설악산] 장군봉 기존길', 'https://m.blog.naver.com/life-yoojino/223165047369', 'life-yoojino', '2023-07-24', '8피치 길이·난이도'),
    blog('dl2023', '설악의 웅장함을 모두 담을 수 있는 장군봉 등반', 'https://m.blog.naver.com/dlthxhal1/223022959704', 'dlthxhal1', '2023-02-21', '7피치 길이·난이도'),
    blog('wl2022', '[암벽등반] 설악산 장군봉 기존길', 'https://m.blog.naver.com/wooltraveler/222921915691', '채울', '2022-11-07', '1피치 5.8 45m, 5.10c 피치'),
    blog('rb2024', '[월간등반] 2024년 10월', 'https://m.blog.naver.com/rndbr5/223639847104', 'rndbr5', '2024-10-30', '기존길 1·2피치'),
    blog('jj2019', '[설악산 장군봉] 장군97', 'https://m.blog.naver.com/jjunmh/221661934542', 'jjunmh', '2019-09-28', '장군97 4피치 난이도'),
    blog('dq2020', '설악산 장군봉 장군97', 'https://m.blog.naver.com/dlqudans3510/222015513417', 'dlqudans3510', '2020-06-29', '장군97 4피치 길이·난이도'),
    blog('sh2025', '[설악산 장군봉] 나의 소중한 사랑', 'https://m.blog.naver.com/shadows18/223905981959', 'shadows18', '2025-06-20', '4피치 길이·난이도·캠'),
    blog('ms2025', '2025년 5월 25일 적벽 - 자유 2836', 'https://m.blog.naver.com/0419ms/223879588810', '0419ms', '2025-05-27', '4피치 난이도, 하강'),
    blog('ok2025j', '[설악산].... 적벽 크로니길', 'https://m.blog.naver.com/climbok/223939527385', '미선의 마운틴', '2025-07-19', '크로니길 자유등반 난이도, 초등 정보'),
    blog('pk2019', '2019년 5월 19일 설악산 적벽 에코', 'https://m.blog.naver.com/pak2536/221544047801', 'pak2536', '2019-05-22', '에코 1피치 볼트 수'),
  ],
  sectors: [
    { id: 'janggun', name: '장군봉 전면벽', description: '기존길(가운데)과 양옆의 나의 소중한 사랑·장군97', topo: tall(janggun, 300, 0.25, 0.75), routes: janggun },
    { id: 'jeok', name: '적벽', description: '왼쪽부터 교대·크로니·독주·에코, 오른쪽 끝 자유2836. 그림 개념도 판독 — 인공 구간 많음', topo: tall([...jeokbyeok].sort((a, b) => a.number - b.number), 110, 0.1, 0.9), routes: jeokbyeok },
  ],
}

// ── 노적봉 · 유선대 릿지성 멀티피치 ─────────────────────────────
const ridge: Route[] = [
  mp(1, '4인의 우정길 (노적봉)', [['5.7', 20], ['5.8', 32], ['5.8', 32], ['5.6', 25], ['5.8', 32], ['5.10a', 30], ['5.7', 25], ['5.7', 25]], undefined, {
    prefix: 'r', type: 'trad',
    sources: ['r96f', 'ol2026', 'cc103'],
    notes: '토왕골 노적봉. 6피치(5.10a 페이스)가 크럭스',
    check: conflict('1·2·4~6피치 일치', v('3피치', ['5.8', ['r96f']], ['5.7', ['ol2026']]), v('7피치', ['5.7', ['r96f']], ['5.8', ['ol2026']])),
  }),
  { ...mp(2, '한편의 시를 위한 길 (노적봉)', Array.from({ length: 10 }, () => ['?'] as [string]), '경원대 산악부 김기섭·이종서·전훈 (1989)', {
    prefix: 'r', type: 'trad', sources: ['cc82', 'oz2026'],
    notes: '케이블카 종점 왼쪽 삼각형 봉우리. 총 10피치, 최고 5.8급 리지(대부분 5.6). 9피치 직벽 구간에 줄사다리 1개. 정상 뒤 3m 하강 + 클라이밍 다운. 장비: 60m 로프 1동, 퀵드로 5, 캠 반 세트, 긴 슬링 3',
    check: single('피치별 난이도 없음 — 최고 난이도만'),
  }), grade: '5.8' },
  { ...mp(3, '그리움 둘 (유선대)', Array.from({ length: 12 }, () => ['?'] as [string]), '산바라기 산악회 (2004.07)', {
    prefix: 'r', type: 'trad', sources: ['cc81', 'k1s2026', 'tm2026'],
    notes: '유선대 릿지. 12피치(장군봉 금강굴 입구부터 11피치로 세기도 함). 5피치 오버행 크랙 — 크랙 위쪽 볼트에 긴 슬링을 걸면 초심자도 통과. 6피치 날개바위 크랙. 장비: 로프 2동, 퀵드로 다수, 캠 1조, 너트 1조',
    check: single('피치별 난이도 없음'),
  }), grade: '?' },
]

export const seorakRidges: Crag = {
  id: 'seorak-ridges',
  name: '설악 노적봉 · 유선대 (릿지성 멀티피치)',
  region: '강원',
  address: '강원 속초시 설악동, 설악산국립공원 (토왕골 노적봉, 유선대)',
  location: { lat: 38.165, lng: 128.495, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad'],
  description: '리지와 크랙이 섞인 긴 멀티피치. 피치별 난이도가 정리된 자료는 4인의 우정길뿐이고, 나머지는 최고 난이도와 구간 설명만 있다.',
  cautions: ['국립공원 등반 허가 필수', '긴 루트 — 이른 출발, 하산 경로 사전 확인'],
  updatedAt: '2026-12-02',
  sources: [
    { id: 'cc103', kind: 'cafe', title: '4인의 우정길 개념도', url: 'https://cafe.daum.net/chuncle/Fh5a/103', author: '춘천클라이머스 카페', date: '2024', permission: 'reference', accessedAt: '2026-12-02', note: '그림 개념도' },
    { id: 'cc82', kind: 'cafe', title: '한편의 시를 위한 길 개념도', url: 'https://cafe.daum.net/chuncle/Fh5a/82', author: '춘천클라이머스 카페', date: '2014', permission: 'reference', accessedAt: '2026-12-02', note: '10피치, 최고 5.8, 개척·장비·하강' },
    { id: 'cc81', kind: 'cafe', title: '유선대 (그리움 둘)', url: 'https://cafe.daum.net/chuncle/Fh5a/81', author: '춘천클라이머스 카페', date: '2014', permission: 'reference', accessedAt: '2026-12-02', note: '12피치, 5·6피치 크럭스, 장비' },
    blog('r96f', '설악산 등산, 노적봉 4인의우정길 (1~8 피치) 릿지 산행', 'https://m.blog.naver.com/r9600495/223871615417', 'r9600495', '2025-05-20', '8피치 길이·난이도'),
    blog('ol2026', '설악산 토왕골, 4인의 우정길', 'https://m.blog.naver.com/ollaclimbing/224421872269', 'ollaclimbing', '2026-09-24', '7피치 난이도'),
    blog('oz2026', '한편의 시를 위한 길 260726', 'https://m.blog.naver.com/orzasan_238/224407233931', 'orzasan_238', '2026-09-10', '노적봉 마지막 3피치 길이'),
    blog('k1s2026', '설악산 암벽등반 - 유선대 그리움 둘', 'https://m.blog.naver.com/k1seoul/224450724958', 'k1seoul', '2026-10-23', '11피치 구성'),
    blog('tm2026', '그대 그리고 나 설악산 그리움 둘', 'https://m.blog.naver.com/toma1212/224445194211', 'toma1212', '2026-10-18', '등반기'),
  ],
  sectors: [
    { id: 'four', name: '4인의 우정길', topo: tall(ridge.slice(0, 1), 230, 0.5, 0.5), routes: ridge.slice(0, 1) },
    { id: 'more', name: '한편의 시 · 그리움 둘', description: '피치별 난이도 자료 없음 — 목록으로만', routes: ridge.slice(1) },
  ],
}
