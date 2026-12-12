import { autoLines, confirmed, conflict, mp, single, sp } from '../lib/routeHelpers'
import type { Crag, Route, Source } from '../types'

/**
 * 고창 선운산 — 속살바위 · 투구바위 · 할매바위
 *
 * 속살바위·투구바위: Man & Mountain 루트표·개념도(2020년 블로그 재게시) + 2019~2026 등반기.
 * 할매바위: 루트 안내 인쇄물(2021·2026 블로그) + 별도 개념도(2024 블로그) + 등반기.
 * 개념도는 루트 순서와 볼트 수(길이 대용)로 그린 도식이다.
 */

const MM = 'mm'
const byBolts = { lengthOf: (r: Route) => (r.bolts ?? 6) * 2.2 }

const blog = (id: string, title: string, url: string, author: string, date: string, note: string): Source => ({
  id,
  kind: 'blog',
  title,
  url,
  author,
  date,
  permission: 'reference',
  accessedAt: '2026-12-02',
  note,
})

const mmSource: Source = {
  id: MM,
  kind: 'guidebook',
  title: 'Man & Mountain 선운산 루트표·개념도 (속살바위 23~25구역, 투구바위 17~22구역)',
  url: 'https://m.blog.naver.com/genie102517/221849651587',
  author: '지니 (재게시)',
  date: '2020-03',
  permission: 'reference',
  accessedAt: '2026-12-02',
  note: '루트명·난이도·퀵드로 수와 번호가 붙은 개념도. 원 자료는 그보다 오래됐을 수 있음 — 난이도 빈칸이 있음',
}
const geo = blog('geo2022', '[전북 고창군] 선운산 속살바위, 투구바위 암장 안내', 'https://m.blog.naver.com/geo7319/222949983563', '화강암', '2022-12-08', '대표 루트 난이도, 암장 규모, 장비(60m 로프, 퀵드로 15개)')

// ── 속살바위 ────────────────────────────────────────────────
const S = (n: number, name: string, grade: string, bolts: number, sources: string[] = [MM], check = single(), notes?: string) =>
  sp(n, name, grade, undefined, bolts, undefined, { prefix: 'k', sources, check, notes })
const C = (...extra: string[]) => [MM, ...extra]

const sok: Route[] = [
  S(1, '솔로에서 듀엣으로', '5.9', 4),
  S(2, '백암 1', '5.10c', 5),
  S(3, '백암 2', '5.10d', 6, C('gosan'), conflict(undefined, ['난이도', ['5.10d', [MM]], ['5.10b', ['gosan']]])),
  S(4, '백암 3', '5.10b', 7),
  S(5, '돌담에 비친 햇살같이', '5.11d', 9),
  S(6, '변태', '5.11c', 10, C('geo2022', 'bawi2023'), confirmed()),
  S(7, '내가 사랑한 여자를 위한 길', '5.12b', 9),
  S(8, '96 여자예선', '5.12a', 8, C('geo2022'), confirmed()),
  S(9, '슬픈 독백', '5.12b', 10),
  S(10, '수많은 밤을 지새웠지만 너의 기억은 그대로', '5.13a', 11),
  S(11, '언제나 너의 곁에서', '5.13a/b', 7),
  S(12, '마지막 여인', '5.12d', 7),
  S(13, '소유하지 않는 사랑', '5.11c', 9),
  S(14, '준비 없는 이별', '5.12c', 7),
  S(15, '그대 떠나가도', '5.12a', 7),
  S(16, '백암 4', '5.11b', 6),
  S(17, '백암 5', '5.11a', 8, C('ysh2022'), conflict(undefined, ['난이도', ['5.11a', [MM]], ['5.10c', ['ysh2022']]])),
  S(18, '96 남자예선', '5.12b', 7, C('geo2022'), confirmed()),
  S(19, '노력하는 사람들', '5.12b', 8, C('ok2022', 'kz2026a'), confirmed()),
  S(20, '늦깎이', '5.11d', 8, C('geo2022', 'ok2022', 'kz2021'), confirmed()),
  S(21, '새내기', '5.11b', 8, C('geo2022', 'ok2022', 'bawi2023', 'sk2026'), confirmed('입문 리드 인기 루트')),
  S(22, 'jjc', '5.11a', 6),
  S(23, 'Zoo', '5.12a', 11, C('geo2022', 'ok2022', 'kz2026b'), confirmed()),
  S(24, '퍼즐', '5.12b', 12),
  S(25, '어딘가 너머 무지개가', '5.12d', 11, C('geo2022'), confirmed("'무지개'로 부름")),
  S(26, '안녕', '?', 13, [MM], single('루트표에 난이도 없음')),
  S(27, '베스트 오브 베스트', '5.13b', 12, C('geo2022'), single('루트표에 난이도 없음 — 2022년 블로그 값')),
  S(28, '안녕', '?', 11, [MM], single('루트표에 같은 이름이 두 번 있고 난이도 없음')),
  S(29, '잊지 않을게 소중한 너의 기억', '5.11c', 9),
  S(30, '때로는 힘들지만', '5.13b', 7),
  S(31, '꼽살이', '5.13a', 8),
  S(32, '선운산 람보', '5.12c', 7),
  S(33, '버디', '5.13b', 7, [MM], single('루트표에 난이도 없음 — 블로그 3곳(jjunmh 2024, id21v 2026) 모두 5.13b')),
  S(34, '그 여자의 이야기', '?', 7, [MM], single('루트표에 난이도 없음')),
  S(35, '팡피스', '?', 8, [MM], single('루트표에 난이도 없음 (이름 불확실)')),
  S(36, '티파니에서 아침을', '?', 9, [MM], single('루트표에 난이도 없음')),
  S(37, '(이름 미상)', '?', 5),
  S(38, '또 결혼', '5.10a', 5),
  S(39, '결혼', '5.10a', 4),
  S(40, '스피드', '5.13a', 0, C('geo2022'), confirmed('개념도에 없음 — 위치 확인 필요')),
].map((r) => (r.bolts === 0 ? { ...r, bolts: undefined } : r))

const sokSources: Source[] = [
  mmSource,
  geo,
  blog('ok2022', '선운산 등반....시즌 시작', 'https://m.blog.naver.com/climbok/222926169500', '미선의 마운틴', '2022-11-11', '노력하는 사람들, 늦깎이, 새내기, Zoo'),
  blog('bawi2023', '[2023년 4월] 선운산 속살바위', 'https://m.blog.naver.com/bawiclimbing/223079598045', 'BAWI', '2023-04-19', '변태, 새내기'),
  blog('kz2021', '속살바위! 늦깍기', 'https://m.blog.naver.com/id21v/222365514636', '카이저 최충근', '2021-05-25', '늦깎이 5.11d'),
  blog('kz2026a', "[선운산 암벽등반] 속살바위 '노력하는 사람들' 5.12b 완등", 'https://m.blog.naver.com/id21v/224433280007', '카이저 최충근', '2026-10-06', '노력하는 사람들 5.12b'),
  blog('kz2026b', '선운산 암벽등반｜속살바위 Zoo(5.12a) 완등', 'https://m.blog.naver.com/id21v/224440517668', '카이저 최충근', '2026-10-13', 'Zoo 5.12a'),
  blog('sk2026', '선운산 속살바위 새내기 5.11b', 'https://m.blog.naver.com/sunkook0309/224319632954', 'sunkook0309', '2026', '새내기 5.11b'),
  blog('ysh2022', 'ep 2. [선운산 2박 3일]', 'https://m.blog.naver.com/7813ysh/222893430670', '유씨표류기', '2022-10-06', '백암5 5.10c'),
  blog('gosan', '선운산 속살바위 등반', 'https://m.blog.naver.com/gosan59/20002237976', '고산', '2000년대', '백암2 5.10b, 새내기 5.11b'),
]

// ── 투구바위 ────────────────────────────────────────────────
const T = (prefix: string, n: number, name: string, grade: string, bolts: number, sources: string[] = [MM], check = single(), notes?: string) =>
  sp(n, name, grade, undefined, bolts, undefined, { prefix, sources, check, notes })

const tugu17: Route[] = [
  T('a', 1, '영산길', '5.10a', 9, [MM], single(), '길이 7~15m 구간'),
  T('a', 2, '석산길', '5.12b', 11, [MM], single("같은 글의 다른 표에는 '석난길'")),
  T('a', 3, '새봄나라', '5.11a', 10),
  T('a', 4, '자유를 찾아서', '5.10d', 16),
]
const tugu18: Route[] = [
  T('b', 1, '아름다운 여인의 비밀', '5.11c', 10),
  T('b', 2, '꽃바람 속에 피어난 꽃', '5.12b/c', 12),
  T('b', 3, '시나브로', '5.12b', 10),
  T('b', 4, '언더개구리', '5.12b', 10),
  T('b', 5, '호의 기다림', '5.12d', 9),
  T('b', 6, '헝그리강', '5.14a', 9, [MM], single('루트표에 난이도 없음 — 블로그 1곳(marter40 2018 등반 사진 기록) 5.14a')),
  T('b', 7, '(이름 미상)', '?', 9),
  T('b', 8, '소사현 2', '5.12a/b', 8),
  T('b', 9, '소사현 1', '5.12a', 6),
  T('b', 10, '워밍업', '5.11c', 7),
  T('b', 11, '아트클라이밍', '5.12a', 6),
]
const tugu18b: Route[] = [
  T('b', 12, '비경의 침니', '5.10a', 6),
  T('b', 13, '쉬운길', '5.10c', 7),
  T('b', 14, '더 쉬운길', '5.13a', 8, [MM], single('이름과 달리 5.13a (루트표 기준)')),
  T('b', 15, '상바위골의 슬픔', '5.11a', 7),
  T('b', 16, '샌드월', '5.13a/b', 7),
  T('b', 17, '진달래 탈춤', '5.13a', 6, [MM, 'geo2022'], confirmed("루트표 표기 '진다래탈춤'")),
  T('b', 18, '(이름 미상)', '?', 5),
  T('b', 19, '오토메틱', '5.14a', 6, [MM, 'geo2022'], single('루트표에 난이도 없음 — 2022년 블로그 값')),
  T('b', 20, '겨울람보', '5.13d', 7, [MM, 'geo2022'], confirmed()),
  T('b', 21, '아침햇살', '?', 5, [MM], single('루트표에 난이도 없음')),
  T('b', 22, '길유', '5.12b', 4),
]
const tugu20: Route[] = [
  T('c', 1, '밴디트', '5.13a', 5, [MM, 'kz2025'], conflict('최근 등반기는 5.12d', ['난이도', ['5.13a', [MM]], ['5.12d', ['kz2025']]])),
  T('c', 2, '설난', '?', 5, [MM], single('루트표에 난이도 없음')),
  T('c', 3, '한여름밤', '5.13b', 4, [MM], single("루트표에 난이도 없음 — 블로그 1곳(andgigs 2014)에 '한여름밤의 꿈(5.13b)'로 나옴")),
  T('c', 4, '파워파워', '?', 5, [MM], single('루트표에 난이도 없음')),
  T('c', 5, '언더월', '5.13', 5),
  T('c', 6, '월세방', '5.10d', 5),
  T('c', 7, '힘돌이', '5.11a', 5, [MM], single('이름 불확실')),
  T('c', 8, '립스틱 짙게 바르고', '5.11a', 4),
  T('c', 9, '미란길 2', '5.9', 5),
  T('c', 10, '미란길 3', '5.8', 5),
]
const tugu20b: Route[] = [
  T('c', 11, '미란길 4', '5.8', 5),
  T('c', 12, '개 같은 날의 오후', '5.11b', 6),
  T('c', 13, '더러운 세상을 떨쳐버리고', '5.11a', 5),
  T('c', 14, '불빛나라', '5.11a', 7, [MM], single('이름 불확실')),
  T('c', 15, '파미르', '5.11a', 5),
  T('c', 16, '윤택길', '5.11a', 5),
  T('c', 17, '중능과 선우길', '5.10c', 4, [MM], single('이름 불확실')),
  T('c', 18, '그냥 걸었어', '5.12a', 6),
  T('c', 19, '석경민 손님', '5.10b', 7),
]

// ── 할매바위 ────────────────────────────────────────────────
const HG = 'hguide'
const HT = 'htopo'
const H = (n: number, name: string, grade: string, len: number, bolts: number, fa: string | undefined, guideNo: number, sources: string[], check = single(), extra?: string) =>
  sp(n, name, grade, len, bolts, fa, { prefix: 'h', sources, check, notes: [`안내서 ${guideNo}번`, extra].filter(Boolean).join(' · ') })
const GT = [HG, HT]
const ok = (note?: string) => confirmed(note ?? '이름·난이도 일치 (길이는 자료마다 조금 다름)')

const halmae: Route[] = [
  H(1, '승진축하 1', '5.7', 12, 6, '정현진', 4, GT, ok()),
  H(2, '승진축하 2', '5.8', 16, 7, '정현진', 5, GT, ok()),
  H(3, '승진축하 3', '5.8', 17, 6, '정현진', 7, GT, ok()),
  H(4, '초심자', '5.9', 17, 8, '정현진', 8, GT, ok()),
  H(5, '추억만들기', '5.9', 18, 8, '정현진', 9, GT, ok()),
  H(6, 'J의 바위사랑', '5.10a', 18, 8, '정현진', 10, GT, ok()),
  H(7, 'Dreams Come True', '5.12a', 21, 13, '정현진', 15, GT, ok()),
  H(8, '나들이', '5.9', 13, 5, '김경식', 16, GT, ok()),
  H(9, '전문가', '5.10a', 13, 4, '최용수', 17, GT, ok()),
  H(10, '범칙금', '5.10a', 18, 7, '박충길', 18, GT, ok()),
  H(11, '왕포', '5.10a', 18, 7, '김은배', 19, GT, ok()),
  H(12, '석포', '5.10b', 18, 8, '권순인', 20, GT, single('개념도에서 난이도 표기 위치가 모호')),
  H(13, '곰소길', '5.10b', 18, 8, '윤길수', 21, GT, ok()),
  H(14, '봔트94', '5.10c', 18, 9, undefined, 22, GT, ok()),
  H(15, '사다리', '5.11c', 18, 9, '윤길수', 23, [HG, HT, 'ej'], confirmed()),
  H(16, '꽃뱀과 사마귀', '5.11d', 18, 8, '윤길수', 24, GT, single('개념도 난이도 표기 위치가 모호 (5.11c로 보이기도 함)')),
  H(17, '레드랜드', '5.10d', 18, 8, '주영', 25, GT, conflict(undefined, ['난이도', ['5.10d', [HG]], ['5.10b', [HT]]])),
  H(18, '아리랑할매', '5.10b', 12, 6, '주영', 26, GT, ok()),
  H(19, '쇠똥푸레', '5.11b', 8, 4, '남순현', 27, GT, ok()),
  H(20, '황토빛', '5.11c', 8, 4, '윤길수', 28, GT, single('개념도 난이도 표기 위치가 모호')),
  H(21, '봔트19', '5.11a', 8, 3, '남순현', 29, [HG, HT, 'ej'], conflict(undefined, ['난이도', ['5.11a', [HG]], ['5.11b', ['ej']]])),
  H(22, '삼곡', '5.11a', 7, 3, '이재준', 30, [HG, HT, 'ej'], confirmed()),
  H(23, '소쩍새', '5.10d', 8, 3, '유상열', 31, [HG, HT, 'ej'], conflict(undefined, ['난이도', ['5.10d', [HG]], ['5.11a', ['ej']]])),
  H(24, '이스라지', '5.11b', 15, 5, undefined, 32, GT, single()),
  H(25, '애기나리', '5.11a', 15, 5, '송귀봉', 33, GT, ok()),
  H(26, '청년Y길', '5.10a', 15, 5, '정현진', 34, GT, single()),
  H(27, 'Ull Sun', '5.10a', 15, 6, '정현진', 36, GT, ok()),
  H(28, '반쪽', '5.10a', 15, 6, '조봉춘', 37, GT, single()),
  H(29, '비명', '5.10d', 15, 7, '김재규', 38, GT, ok()),
  H(30, '왕거미 1', '5.10d', 15, 6, '윤길수', 40, GT, ok()),
  H(31, '왕거미 2', '5.10d', 15, 6, '권수용', 41, GT, ok()),
  H(32, '마무리', '5.11a', 15, 7, '윤길수', 42, GT, ok()),
  H(33, '애인만들기', '5.11a', 16, 7, '최정길', 43, GT, ok()),
  H(34, '결혼이야기', '5.10c', 17, 8, '최정길', 44, GT, ok()),
  H(35, '허니문', '5.11b', 16, 6, '최정길', 45, GT, ok()),
  H(36, '나비야 청산가자', '5.12c', 15, 6, '김정원', 46, GT, conflict(undefined, ['난이도', ['5.12c', [HG]], ['5.12b-c', [HT]]])),
  H(37, 'The Fly', '5.13c', 15, 6, '정현진', 47, GT, confirmed('개념도는 5.13 (세부 등급 없음)')),
  H(38, 'Bravo My Life', '5.12a', 15, 7, '정현진', 48, GT, ok()),
  H(39, 'Octopus (낙지)', '5.11a', 18, 7, '정현진', 49, GT, ok()),
  H(40, 'Ironpalms', '5.11c', 14, 5, '정현진', 50, GT, ok()),
  mp(41, '무등의 춤', [['5.10a', 20, 7], ['5.10a', 16, 5]], undefined, { prefix: 'h', sources: GT, notes: '안내서 51번 · 2피치', check: confirmed('개념도에도 있음') }),
]
const halmaeExtra: Route[] = [
  H(42, '키작은 아저씨', '5.7', 12, 5, '윤길수', 1, [HG], single('개념도에 없음 — 위치 확인 필요')),
  H(43, '들꽃', '5.7', 12, 5, '윤길수', 2, [HG], single('개념도에 없음')),
  H(44, '키다리 아저씨', '5.7', 12, 5, '윤길수', 3, [HG], single('개념도에 없음')),
  H(45, '솔무치', '5.9', 16, 6, '윤길수', 6, [HG], single('개념도에 없음')),
  H(46, '님의 탄생 팔일오', '5.9', 16, 7, '윤길수', 11, [HG], single('개념도에 없음 · 이름 불확실')),
  H(47, '휘게', '5.9', 16, 7, '윤길수', 12, [HG], single('개념도에 없음')),
  H(48, '비밀길', '5.10b', 15, 7, '윤길수', 13, [HG], single('개념도에 없음 · 이름 불확실')),
  H(49, '설거사', '5.10b', 15, 6, '윤길수', 14, [HG], single('개념도에 없음 · 이름 불확실')),
  H(50, 'KSCA2017', '5.10b', 15, 6, '윤길수', 35, [HG], single('개념도에 없음')),
  H(51, '청운', '5.10b', 15, 6, '윤길수', 39, [HG], single('개념도에 없음 · 이름 불확실')),
]

const lay = (routes: Route[], maxLen?: number) => autoLines(routes, { x0: 0.07, x1: 0.93, bottom: 0.93, top: 0.1, sway: 0.008, maxLen, ...byBolts })

const common = {
  region: '전라',
  rockType: '응회암',
  updatedAt: '2026-12-02',
}

export const sokbawi: Crag = {
  ...common,
  id: 'seonun-sokbawi',
  name: '선운산 속살바위',
  address: '전북 고창군 아산면 삼인리, 선운산도립공원 (선운사 위쪽)',
  location: { lat: 35.5, lng: 126.6, approximate: true },
  styles: ['sport'],
  description:
    '높이 약 70m, 폭 100m의 선운산 대표 하드프리 암장. 40여 개 루트, 5.12 이상 고난도가 많아 국내 정상급 클라이머들이 찾는다. 새내기(5.11b)·Zoo(5.12a) 등이 인기.',
  approach: '선운사 주차장에서 선운사를 지나 도솔제 방향 산길 (투구바위와 가까움)',
  cautions: [
    '도립공원 — 등반 가능 구역과 규정 확인',
    '로프 60m, 퀵드로 15개 정도 권장 (2022년 블로그)',
    '루트표가 오래되어 이후 개척된 루트(KCU 5.12d, 코리안 강 5.14a, 11월의 혁명 5.13b 등)는 위치 미확인',
  ],
  sources: sokSources,
  sectors: [
    { id: 'z23', name: '① 23구역 (1~8)', description: '속살바위 왼쪽 벽. 백암 1~3 등 입문 루트', topo: { aspect: 1.2, lines: lay(sok.slice(0, 8), 26) }, routes: sok.slice(0, 8) },
    { id: 'z24a', name: '② 24구역 (9~18)', topo: { aspect: 1.2, lines: lay(sok.slice(8, 18), 26) }, routes: sok.slice(8, 18) },
    { id: 'z24b', name: '③ 24구역 (19~28)', description: '노력하는 사람들, 늦깎이, 새내기, Zoo 등 인기 루트', topo: { aspect: 1.2, lines: lay(sok.slice(18, 28), 30) }, routes: sok.slice(18, 28) },
    { id: 'z25', name: '④ 25구역 (29~40)', topo: { aspect: 1.2, lines: lay(sok.slice(28, 39), 26) }, routes: sok.slice(28) },
  ],
}

export const tugubawi: Crag = {
  ...common,
  id: 'seonun-tugubawi',
  name: '선운산 투구바위',
  address: '전북 고창군 아산면, 선운산도립공원 (속살바위 위쪽 왼편)',
  location: { lat: 35.502, lng: 126.598, approximate: true },
  styles: ['sport'],
  description: '높이 15m 정도의 짧고 강한 오버행 암장. 겨울람보(5.13d)·오토메틱(5.14a) 등 최고난도 루트와 미란길 같은 5.8~5.9 루트가 함께 있다.',
  approach: '속살바위에서 위쪽으로 올라 왼쪽으로 조금 이동',
  cautions: ['도립공원 — 등반 가능 구역과 규정 확인', '루트표에 난이도가 빈 루트가 많음 — 현장 확인'],
  sources: [mmSource, geo, blog('kz2025', '선운산 투구바위 밴디트(Bandit) 5.12d', 'https://m.blog.naver.com/id21v/224109949663', '카이저 최충근', '2025-12-15', '밴디트 5.12d')],
  sectors: [
    { id: 't17', name: '① 17구역', topo: { aspect: 1.3, lines: lay(tugu17, 36) }, routes: tugu17 },
    { id: 't18a', name: '② 18·19구역 (1~11)', topo: { aspect: 1.3, lines: lay(tugu18, 28) }, routes: tugu18 },
    { id: 't18b', name: '③ 18·19구역 (12~22)', description: '샌드월, 진달래 탈춤, 오토메틱, 겨울람보', topo: { aspect: 1.3, lines: lay(tugu18b, 28) }, routes: tugu18b },
    { id: 't20a', name: '④ 20·21구역 (1~10)', description: '미란길 2~4 (5.8~5.9) 입문 루트 포함', topo: { aspect: 1.3, lines: lay(tugu20, 20) }, routes: tugu20 },
    { id: 't20b', name: '⑤ 20·21구역 (11~19)', topo: { aspect: 1.3, lines: lay(tugu20b, 20) }, routes: tugu20b },
  ],
}

export const halmaebawi: Crag = {
  ...common,
  id: 'seonun-halmae',
  name: '선운산 할매바위',
  address: '전북 고창군 (선운산 권역 할매바위)',
  location: { lat: 35.47, lng: 126.63, approximate: true },
  styles: ['sport', 'multipitch'],
  description: '평지에 솟은 바위 아래로 50여 개 루트가 줄지어 있는 하드프리 암장. 5.7~5.10 루트가 많아 입문·중급자에게 좋고, 5.13c(The Fly)까지 있다.',
  approach: '바위 바로 앞까지 차량 접근 가능 (주차 매너 주의)',
  cautions: ['주변 농지·주민 생활 공간 — 주차·소음·쓰레기 주의'],
  sources: [
    {
      id: HG,
      kind: 'guidebook',
      title: '할매바위 루트 안내 (인쇄물: 번호·난이도 YDS/프랑스·길이·볼트·개척자)',
      url: 'https://m.blog.naver.com/onulbawi/224466213777',
      author: '오늘바위 게시 (채울 2021년 블로그에도 같은 자료)',
      date: '2026-11',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '안내서 번호는 난이도 순서라 벽 위치와 다름 — 이 사이트는 개념도 순서(왼쪽→오른쪽)로 번호를 다시 매김',
    },
    blog(HT, '선운산 할매바위 암벽등반 (할매바위 개념도)', 'https://m.blog.naver.com/imemei/223371314368', '윤댕', '2024-03-03', '루트 이름·순서·난이도·길이가 적힌 개념도'),
    blog('ej', '[고창] 산 너머 남쪽에는 _ 속살바위/할매바위', 'https://m.blog.naver.com/ejmean/60126818094', '목각', '2011년경', '소쩍새, 봔트, 사다리, 삼곡 난이도'),
  ],
  sectors: [
    { id: 'h1', name: '① 1~10 (왼쪽)', description: '승진축하 1~3, 초심자 등 5.7~5.10a 입문 루트', topo: { aspect: 1.3, lines: lay(halmae.slice(0, 10)) }, routes: halmae.slice(0, 10) },
    { id: 'h2', name: '② 11~20', topo: { aspect: 1.3, lines: lay(halmae.slice(10, 20)) }, routes: halmae.slice(10, 20) },
    { id: 'h3', name: '③ 21~31', description: '7~8m 짧은 루트(봔트19~소쩍새)와 15m 루트', topo: { aspect: 1.3, lines: lay(halmae.slice(20, 31)) }, routes: halmae.slice(20, 31) },
    { id: 'h4', name: '④ 32~41 (오른쪽)', description: '허니문, 나비야 청산가자, The Fly, 무등의 춤(2피치)', topo: { aspect: 1.3, lines: lay(halmae.slice(31)) }, routes: halmae.slice(31) },
    { id: 'h5', name: '⑤ 위치 미확인 (안내서에만 있음)', description: '안내서에는 있지만 개념도에 없는 루트 — 최근 개척으로 보임', routes: halmaeExtra },
  ],
}
