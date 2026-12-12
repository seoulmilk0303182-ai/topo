import { autoLines, confirmed, conflict, mp, single, sp } from '../lib/routeHelpers'
import { photoTopo } from '../lib/vecTopo'
import { HANAGAE } from './photoRoutes'
import type { Crag, Route, Source } from '../types'

/** 저승봉·대둔산 용문골·원주 상바위 — 춘천클라이머스 카페 개념도(그림·표) + 등반기 */
const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]
const src = (id: string, kind: Source['kind'], title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind, title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})
const lay = (rs: Route[], maxLen: number, aspect = 1.1) => ({
  aspect,
  lines: autoLines(rs, { x0: 0.08, x1: 0.92, bottom: 0.94, top: 0.08, maxLen, sway: 0.01, lengthOf: (r) => (r.pitches?.length ?? 1) * 20 }),
})

// ── 제천 저승봉 (미인봉) ─────────────────────────────────────
const G = 'jsg'
const J = (n: number, name: string, rows: [string, number?][], fa: string, gear: string, extra: { sources?: string[]; check?: ReturnType<typeof single>; notes?: string } = {}) => {
  const notes = [extra.notes, `장비(캠멀롯 기준): ${gear}`].filter(Boolean).join(' · ')
  return rows.length > 1
    ? mp(n, name, rows, fa, { prefix: 'z', type: 'trad', sources: extra.sources ?? [G], check: extra.check ?? single(), notes })
    : { ...sp(n, name, rows[0][0], rows[0][1], undefined, fa, { prefix: 'z', sources: extra.sources ?? [G], check: extra.check ?? single(), notes }), type: 'trad' as const }
}
const jeoseung: Route[] = [
  J(1, '현아랑 아빠랑', [['5.10?', 15], ['?', 33], ['?/A0', 20]], '장형원', 'C4 0.3~0.75 각 2, 1~2 각 2, 3 1개', {
    sources: [G, 'nk2016'],
    notes: '가이드북 1피치 난이도가 "5.101"로 인쇄돼 읽을 수 없음. 2피치는 2016년 기록에 5.12',
  }),
  J(2, '째밍머쉰', [['5.10+', 30]], '문성욱', 'C4 0.5~0.75 각 1, 1~3 각 2, 4호 1', {
    sources: [G, 'rw2024'], check: confirmed('2024년 기록도 5.10+'), notes: '핸드 레이백 크랙. 확보물 설치 시 로프 유통 주의',
  }),
  J(3, '닥치고 등반', [['5.8', 15], ['5.12+ / C1', 15], ['5.11', 30], ['5.11-', 25]], '최석문', '캠 X4 0.1~0.2 각 1, C4 0.3~1 각 2, 2~4 각 1', {
    sources: [G, 'rw2024', 'nk2016', 'jm2016'],
    notes: '2피치 핑거크랙→오프위드→핸드크랙. 3피치는 자유등반 연결이 안 돼 인공 볼트로 펜듈럼하기도 함. ⚠️ 3피치에서 2피치로 하강 시 로프 길이 주의',
    check: conflict('1피치 5.8은 일치', v('2피치', ['5.12+ 또는 C1', [G]], ['5.11+ (2014 가이드북 사진)', ['nk2016']])),
  }),
  J(4, '이상과 현실', [['5.10+', 9]], '김은숙', 'C4 0.75~4 각 1'),
  J(5, '클라이밍 온 더 문', [['5.11b', 38], ['5.11a/A0', 30], ['5.11+', 31]], '문성욱', 'C3 1호, C4 0.3~0.5 각 2, 0.75~3 각 1', {
    sources: [G, 'nk2016', 'jm2016'], notes: '1피치 볼트 위치를 수정함(2016). 확보물 설치 시 로프 유통 주의',
  }),
  J(6, '천국의 계단', [['5.11a', 32], ['5.10b', 22], ['5.11-', 27], ['5.11-', 27]], '강태원', 'C4 0.4~3 각 1'),
  J(7, '앓던이', [['5.10d', 35], ['5.9', 40], ['5.11-', 25]], '이명희', 'C4 0.5~2 각 2, 3~4 각 1', {
    sources: [G, 'jm2016'], check: confirmed('5.10d 일치 (2016 기록)'), notes: "3피치는 '저승 오프위드'(5.11-)",
  }),
  J(8, '늙은 제자 못난 사부', [['5.9', 35], ['5.11-', 20]], '조연식, 장형원', 'C4 0.4~0.75 각 1, 1호 2, 3~4 각 1'),
  J(9, '종합 선물', [['5.12a', 20], ['5.11c/A0', 20], ['5.12b/c', 20]], '김진형', 'C4 0.3~0.75 각 1', { notes: '핸드크랙 위로 5.12b/c 페이스' }),
  J(10, '옷고름', [['5.11-', 35], ['5.12-', 20]], '장형원', 'C4 0.3~0.4 각 2'),
  { ...J(11, '손대고 발대고', [['?', 15]], '박미경', '-', { notes: '가이드북에 난이도 없음' }), type: 'sport' as const },
  J(12, '멈출수 없어', [['5.8', 30], ['5.11-', 17]], '최석문', 'C4 0.3~4 각 1'),
  J(13, '달빛 아래 춤을', [['5.12b', 30]], '문성욱', 'C3 00~1 각 1, C4 0.3~0.4 각 2, 0.5~0.75 각 1', { notes: '레이백·핑거 크랙' }),
  J(14, '고맙습니다', [['5.10-', 13]], '이명희', 'C4 0.5~1 각 1', { sources: [G, 'jm2016'], check: confirmed('2016 기록 5.10a'), notes: '핸드 크랙' }),
]

export const jeoseungbong: Crag = {
  id: 'jecheon-jeoseungbong',
  name: '제천 저승봉 (미인봉)',
  region: '충청',
  address: '충북 제천시 청풍면 학현리 (학현청풍명월펜션 건너편 미인봉 이정표)',
  location: { lat: 37.02, lng: 128.17, approximate: true },
  rockType: '화강암',
  styles: ['trad', 'multipitch'],
  description: '2014년 개척된 크랙 등반지. 캠으로 확보하는 2~4피치 크랙 루트가 모여 있다 (핑거·핸드·오프위드).',
  approach: '남제천IC → 청풍·수산 방향 11km → 청풍대교 건너기 전 학현마을로 좌회전 2km → 학현청풍명월펜션(제천시 청풍면 학현리 316) 건너편 미인봉 이정표 → 능선길 0.8km(약 20분)',
  cautions: ['대부분 캠 확보 — 루트별 장비 확인', '확보물 설치 시 로프 유통(드래그) 주의 (가이드북)', '⚠️ 닥치고 등반 3피치→2피치 하강 시 로프 길이 주의'],
  updatedAt: '2026-12-02',
  sources: [
    src(G, 'guidebook', '저승봉 클라이밍 가이드 (루트별 개념도 14쪽)', 'https://cafe.daum.net/chuncle/Fh5a/95', '춘천클라이머스 카페 (개척팀 가이드 재게시)', '2014', '루트명·개척자·피치별 난이도·길이·캠 장비 — 그림 개념도의 정보 상자에서 판독'),
    src('nk2016', 'blog', '저승봉 7', 'https://m.blog.naver.com/nonkarma/220748286541', 'nonkarma', '2016', '현아랑 아빠랑 2피치 5.12, 닥치고 등반 2피치 5.11+(2014 가이드북 사진)'),
    src('jm2016', 'blog', '[저승봉] 야생적인 등반이 하고 싶다면', 'https://m.blog.naver.com/jjunmh/220741304563', 'jjunmh', '2016-06-20', '앓던이 5.10d, 고맙습니다 5.10a 등'),
    src('rw2024', 'blog', '20240515 충북 제천 저승봉 등반', 'https://m.blog.naver.com/rawild/223449379683', 'rawild', '2024-05-17', '닥치고 등반 1피치 5.8, 째밍머쉰 2피치 5.10+'),
  ],
  sectors: [
    { id: 'z1', name: '① 1~7번', topo: lay(jeoseung.slice(0, 7), 110), routes: jeoseung.slice(0, 7) },
    { id: 'z2', name: '② 8~14번', topo: lay(jeoseung.slice(7), 110), routes: jeoseung.slice(7) },
  ],
}

// ── 대둔산 용문골 ────────────────────────────────────────────
const C = 'dd74'
const D = (prefix: string, n: number, name: string, grade: string, pitches: number, len: number, bolts: number | undefined, fa: string | undefined, notes?: string): Route => {
  const r = sp(n, name, grade, len, bolts, fa, { prefix, sources: [C], check: single(), notes })
  return pitches > 1 ? { ...r, type: 'multipitch', pitches: Array.from({ length: pitches }, () => ({ grade: '?' })), notes: [`${pitches}피치 ${len}m (피치별 난이도·길이 자료 없음)`, notes].filter(Boolean).join(' · ') } : r
}
const sinseon: Route[] = [
  D('a', 1, '청춘', '5.9', 2, 40, 9, '전성일 (1990)'),
  D('a', 2, '시초', '5.10c', 1, 20, 10, '최정길 (1992)'),
  D('a', 3, 'M.C 로드 A', '5.10a', 5, 120, 8, 'M.C 산악 (1984)', '페이스·크랙·오버행 — 캠 필요'),
  D('a', 4, '조도', '5.10c', 1, 20, 8, '전북학산 (1988)'),
  D('a', 5, '신선 A', '5.10b', 4, 120, 8, '1960년대', '페이스·크랙·오버행 — 캠 필요'),
  D('a', 6, '부부', '5.10b', 2, 61, 14, '최정길 (1992)'),
  D('a', 7, '솜리', '5.10b', 2, 61, 9, '최정길 (1992)'),
  D('a', 8, '연합', '5.9', 2, 80, 8, '최정길 (1997)'),
  D('a', 9, '신선 B', '5.9', 1, 30, 8, '1960년대'),
  D('a', 10, '교육용 루트', '5.8', 1, 15, 7, '최정길 (1997)'),
  { ...D('a', 11, '새천년 리지', '5.10a', 5, 200, undefined, '대전시연맹 구조대', '슬랩·페이스·크랙 — 캠 필수'), type: 'trad' as const },
]
const chaek: Route[] = [
  D('b', 1, '첫 경험', '5.11b', 1, 18, 11, '최정길 (1990)'),
  D('b', 2, '꼭지', '5.11a', 1, 18, 8, '최정길 (1990)'),
  D('b', 3, '개구리', '5.10b', 1, 18, 6, '최정길 (1990)'),
  D('b', 4, '젊은날의 초상', '?', 1, 18, 6, '최정길 (1990)', '난이도 미기재'),
  D('b', 5, '가시내', '5.13a', 1, 15, 10, '최정길 (1990)', '페이스·오버행 — 용문골 최고 난이도'),
  D('b', 6, 'Y골', '5.10c/d', 1, 18, 7, '최정길 (1990)', '크랙'),
  { ...D('b', 7, 'V크랙', '5.9', 2, 65, 6, '1960년대', '침니·크랙 — 책을 펼친 모양'), type: 'trad' },
]
const pig: Route[] = [
  D('c', 1, '공악길', '5.10a', 1, 40, 11, '전주공전 (1987)'),
  D('c', 2, '성감대', '5.11c', 1, 20, 9, '최정길 (1990)'),
  D('c', 3, '비바리', '5.11b', 1, 20, 14, '최정길 (1994)'),
  D('c', 4, '무명길', '5.9', 1, 45, 7, undefined),
  D('c', 5, '곰소로 가는 길', '?', 1, 40, 9, '최정길 (1992)', '난이도 미기재'),
]
const wonak: Route[] = [
  D('d', 1, '원악 1', '5.9', 2, 75, 9, '원광대 산악부 (1980)'),
  D('d', 2, '원악 2', '5.9', 2, 70, 6, '원광대 산악부 (1991)'),
]

export const daedunYongmun: Crag = {
  id: 'daedun-yongmungol',
  name: '대둔산 용문골',
  region: '전라',
  address: '전북 완주군 운주면, 대둔산도립공원 용문골',
  location: { lat: 36.12, lng: 127.32, approximate: true },
  rockType: '화강암',
  styles: ['sport', 'multipitch'],
  description: '신선바위(교육장, 1~5피치)·책바위(용문골 최고 난이도)·돼지바위·원악암장으로 이뤄진 용문골 암장군. 볼트가 많아 퀵드로만으로도 대부분 오를 수 있다.',
  approach: '용문골 입구 → 추모비 야영터(약 40분) → 신선바위. 책바위는 신선바위 왼쪽 아래, 돼지바위는 신선바위에서 10시 방향',
  cautions: [
    '⚠️ 위문공연바위는 일반 등산로와 붙어 있어 관리소가 등반금지 표지판을 세움 — 등반하지 말 것',
    '돼지바위는 확보물이 노후됨 (카페 자료)',
    '장비(4인 1조): 로프 3동, 캠 1세트, 퀵드로 10, 보조 슬링',
    '하강은 등반 종료 지점에서 오른 길로 바로 하강',
  ],
  updatedAt: '2026-12-02',
  sources: [
    src(C, 'cafe', '대둔산 자연암장 (용문골 루트표)', 'https://cafe.daum.net/chuncle/Fh5a/74', '춘천클라이머스 카페', '2014', '신선·돼지·책·위문공연·원악 루트표 (난이도·피치·길이·볼트·개척자) — 옛 자료'),
    src('js', 'blog', '대둔산 용문골 암장', 'https://m.blog.naver.com/jaeilseo/150008884454', 'jaeilseo', '2000년대', '같은 루트표가 실린 옛 글 — 카페 표와 난이도가 같음(같은 원자료를 옮긴 것으로 보여 독립 확인은 아님). 개척자 이름 최정길·루트 이름 공악길은 이 글 기준으로 바로잡음'),
  ],
  sectors: [
    { id: 'sinseon', name: '신선바위 (교육장)', description: '1~5피치. 노후 볼트는 대부분 교체됨', topo: lay(sinseon.slice(0, 10), 120, 1.0), routes: sinseon },
    { id: 'chaek', name: '책바위', description: '폭 50m·높이 70m 오버행·페이스', topo: lay(chaek.slice(0, 6), 20, 1.4), routes: chaek },
    { id: 'pig', name: '돼지바위', description: '⚠️ 확보물 노후', routes: pig },
    { id: 'wonak', name: '원악암장', routes: wonak },
  ],
}

// ── 원주 백운산 상바위 ───────────────────────────────────────
const S2 = 'cc47'
const sangbawi: Route[] = [
  mp(1, '입문길', [['5.9', 25, 7], ['5.8', 17, 3], ['5.9', 40, 9]], '김영진', { prefix: 's', sources: [S2], check: single() }),
  mp(2, '제대', [['5.10d', 23, 5], ['5.10b', 23, 5], ['5.11c', 30, 5]], '박용환', { prefix: 's', sources: [S2], check: single() }),
  mp(3, '입대', [['5.11b', 32, 8], ['5.6', 14, 1], ['5.10b', 21, 6]], '서강호', { prefix: 's', sources: [S2], check: single() }),
  sp(4, '영주', '5.11a', 30, 7, '김영진', { prefix: 's', sources: [S2], check: single() }),
  mp(5, '상석길', [['5.9', 28, 1, '캠 2'], ['5.6', 14, 1], ['5.9', 33, 3]], '최강열, 신승도', { prefix: 's', type: 'trad', sources: [S2], check: single() }),
  mp(6, '패랭이', [['5.10b', 37, 9], ['5.10d', 27, 8]], '서강호', { prefix: 's', sources: [S2], check: single() }),
  mp(7, '파트너', [['5.9', 30, 4], ['5.10c', 27, 8]], '서강호', { prefix: 's', sources: [S2], check: single() }),
]
export const wonjuSangbawi: Crag = {
  id: 'wonju-sangbawi',
  name: '원주 백운산 상바위',
  region: '강원',
  address: '강원 원주시 흥업면 매지리, 양안치고개 십자봉',
  location: { lat: 37.29, lng: 127.93, approximate: true },
  styles: ['multipitch', 'sport'],
  description: '1992년 치악산악회·상지대 산악회가 개척한 2~3피치 루트 7개.',
  approach: '원주→충주 19번 국도 20분 → 매지리에서 구길(양안치고개)로 → 고개 위 십자봉 입구 좌측 공터 주차 → 임도 25분 → 상바위 입구 팻말에서 오른쪽 오솔길 10분',
  parking: '양안치고개 십자봉 입구 좌측 공터',
  cautions: ['오래된 자료(1992 개척) — 볼트 상태 현장 확인'],
  updatedAt: '2026-12-02',
  sources: [
    src(S2, 'cafe', '원주 상바위 루트 개념도', 'https://cafe.daum.net/chuncle/Fh5a/47', '춘천클라이머스 카페', '2011-07-19', '루트별 피치 난이도·길이·볼트·개척자, 찾아가는 길'),
    src('dl2023s', 'blog', '원주 백운산 상바위 암장', 'https://m.blog.naver.com/dlthxhal1/223073526932', 'dlthxhal1', '2023-04-13', '암장 존재·접근 확인'),
  ],
  sectors: [{ id: 'main', name: '상바위', topo: lay(sangbawi, 90, 1.1), routes: sangbawi }],
}

// ── 무의도 하나개 해벽 ───────────────────────────────────────
const H1 = 'hn17'
const HN = (n: number, name: string, grade: string, bolts: number | undefined, notes?: string, sources = [H1], check = single()): Route =>
  sp(n, name, grade, 10, bolts, '윤길수', { prefix: 'n', sources, check, notes })
const hanagae: Route[] = [
  HN(1, '주목', '5.10b', 5),
  HN(2, '새솜', '5.10a', 5),
  HN(3, '쎄비주', '5.10a', 6),
  HN(4, '못살아', '5.11a', 6),
  HN(5, '바람남자', '5.10d', 5),
  { ...HN(6, '생공사', '5.10b', undefined, '크랙 — 캠으로 확보', [H1, 'dy2025'], confirmed()), type: 'trad' },
  HN(7, '은반', '5.10b', 5, undefined, [H1, 'dy2025'], confirmed()),
  HN(8, '정중', '5.10c', 5),
  HN(9, '수호천사', '5.9', 4),
  HN(10, '짱구박사', '5.8', 5, '코너'),
  HN(11, 'F4', '5.10a', 5),
  HN(12, '세레나데', '5.10c', 5),
  HN(13, '마루', '5.10a', 5),
  HN(14, '정다운', '5.10b', 4),
  HN(15, '2월29일생', '5.10b', 4),
  HN(16, '별천지', '5.10b', 5, undefined, [H1, 'dy2025'], confirmed()),
  HN(17, '큰엉아', '5.8', undefined, '톱로프 (Top)'),
  HN(18, '멍게', '5.8', undefined, '톱로프 (Top)'),
  HN(19, '개구리', '5.9', undefined, '톱로프 (Top)'),
  HN(20, '아루', '5.10a', undefined, '톱로프 (Top)'),
  HN(21, '쎌리', '5.10c', undefined, '톱로프 (Top)'),
  { ...HN(22, '썸머엔젤', '5.7', undefined, '중앙 크랙, 톱로프 (Top)'), type: 'trad' },
  { ...HN(23, '끼끼', '5.6', undefined, '오른쪽 크랙, 톱로프 (Top)'), type: 'trad' },
]
export const hanagaeHaebyeok: Crag = {
  id: 'muuido-hanagae',
  name: '무의도 하나개 해벽',
  region: '서울·경기',
  address: '인천 중구 무의동, 하나개해수욕장 오른쪽 해안',
  location: { lat: 37.383, lng: 126.42, approximate: true },
  rockType: '화강암',
  styles: ['sport'],
  description: '바다 바로 앞 해벽 암장. 제1구역 애스트로맨월(하나개월)에 10m 안팎의 5.6~5.11a 루트가 모여 있어 초급자에게 좋고, 바깥쪽 동죽골·까치놀골벽에는 5.12a까지 있다.',
  approach: '하나개해수욕장 공영주차장 → 해변을 따라 오른쪽 끝 (썰물 때 해변으로, 아니면 데크·산길)',
  parking: '하나개해수욕장 공영주차장 (유료)',
  cautions: [
    '⚠️ 물때 필수 확인 — 간조 2~3시간 전 도착. 제1구역 전면은 밀물 때 순식간에 물이 들어와 확보자가 고립될 수 있음',
    '루트 명패가 없어 찾기 어려움 — 개념도 사진 지참',
    '17~23번은 톱로프(Top) 표기',
  ],
  updatedAt: '2026-12-02',
  sources: [
    src(H1, 'cafe', '무의도 하나개암장 제1암장 루트 개념도 및 난이도 표', 'https://cafe.daum.net/chuncle/Fh5a/17', '춘천클라이머스 카페 (미리내 재게시)', '2010-03-09', '제1구역 애스트로맨월 루트조견표 23개 + 사진 개념도'),
    src('dy2025', 'blog', '[하드프리] 무의도 해벽 하나개암장', 'https://m.blog.naver.com/dailyyul/223762749616', 'dailyyul', '2025-02-16', '생공사·은반·별천지 5.10b, 물때'),
    src('gd2025', 'blog', '[무의도] 하나개 암장 맛보기 (+암장 정보)', 'https://m.blog.naver.com/guddyd5421/224035812970', '최형용', '2025-10-09', '구역별 난이도대, 물때'),
    src('ru2009', 'blog', '인천 무의도 하나개암장', 'https://m.blog.naver.com/run21ckj/50048245942', 'run21ckj', '2000년대', '개척 배경(애스트로맨 윤길수), 밀물 주의'),
  ],
  sectors: [
    { id: 'a', name: '제1구역 애스트로맨월 ① 1~13', description: '사진 개념도의 왼쪽→오른쪽 순서', topo: photoTopo('topos/hanagae.webp', 1.1423, [2, 2, 97, 98], hanagae.slice(0, 13).map((r) => ({ route: r, pts: HANAGAE[r.number] }))), routes: hanagae.slice(0, 13) },
    { id: 'b', name: '제1구역 ② 14~23', description: '17~23번은 톱로프', routes: hanagae.slice(13) },
  ],
}

// ── 제천 작성산 배바위 · 솔바위 ─────────────────────────────────
const JK = 'cc90'
const jakseong: Route[] = [
  sp(1, '1번', '5.9', 50, undefined, '제천 산악동호인 (1975)', { prefix: 'b', type: 'trad', sources: [JK], check: single(), notes: '크랙. 퀵드로 6 + 캠' }),
  sp(2, '2번', '5.6', 35, undefined, '제천 산악동호인 (1975)', { prefix: 'b', type: 'trad', sources: [JK], check: single(), notes: '크랙. 퀵드로 3 + 캠' }),
  mp(3, '3번', [['5.11a', 30], ['5.10d', 15], ['5.10d', 35]], '제천 산악동호인 (1975)', { prefix: 'b', sources: [JK], check: single(), notes: '슬랩·크랙·오버행. 퀵드로 10' }),
  mp(4, '4번', [['5.10a', 20], ['?', 22]], '제천 산악동호인 (1975)', { prefix: 'b', sources: [JK], check: single(), notes: '슬랩. 퀵드로 6. 4번 우측(45m 슬랩)도 있음' }),
  mp(5, '5번', [['?', 20], ['?', 35], ['5.9', 30]], '제천 산악동호인 (1980)', { prefix: 'b', sources: [JK], check: single(), notes: '슬랩·크랙. 퀵드로 8' }),
  mp(6, '6번', [['5.10d', 40], ['?', 15]], '제천 산악동호인 (1980)', { prefix: 'b', sources: [JK], check: single(), notes: '슬랩·크랙. 퀵드로 8 + 캠' }),
  mp(7, '7번', [['5.8', 25], ['?', 20], ['?', 20]], '제천 산악동호인 (1980)', { prefix: 'b', sources: [JK], check: single(), notes: '퀵드로 7 + 캠' }),
  mp(8, '소태길', [['5.11a', 20], ['?', 20], ['?', 20]], '제천 산악동호인 (1989)', { prefix: 'b', sources: [JK], check: single(), notes: '슬랩·오버행. 퀵드로 7 + 캠' }),
  mp(9, '8번', [['5.10a', 40], ['5.10a', 40], ['5.9', 42], ['?', 40]], '제천 산악동호인 (1980)', { prefix: 'b', sources: [JK], check: single(), notes: '162m. 퀵드로 8 + 캠' }),
  mp(10, '9번', [['?', 40], ['5.10a', 40], ['5.10b', 42], ['?', 40]], '제천 산악동호인 (1980)', { prefix: 'b', sources: [JK], check: single(), notes: '162m. 퀵드로 8 + 캠' }),
  mp(11, '10번', [['A0', 20], ['5.10c', 20]], '제천 산악동호인 (1986)', { prefix: 'b', sources: [JK], check: single(), notes: '오버행 인공등반. 퀵드로 10. 10번 우측(45m 슬랩)도 있음' }),
]
const solbawi: Route[] = [
  ['화려한 외출', '5.9'], ['재회', '5.10a'], ['솔밭', '5.10a'], ['곱추', '5.10b'], ['맨발에서 밴츠까지', '5.8'], ['계곡길', '5.10a'], ['너무 짧아요', '5.11b'],
].map(([name, grade], i) => sp(i + 1, name, grade, undefined, 6, '김성호, 김종이 (1994)', { prefix: 'o', sources: [JK], check: single(), notes: '10~20m 페이스·오버행 — 퀵드로 6' }))

export const jakseongsan: Crag = {
  id: 'jecheon-jakseongsan',
  name: '제천 작성산 배바위 · 솔바위',
  region: '충청',
  address: '충북 제천시 금성면 작성산 (산악체험장 방향)',
  location: { lat: 37.07, lng: 128.19, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'sport', 'trad'],
  description: '1975년부터 제천 산악동호인이 개척한 배바위(1~4피치 슬랩·크랙)와 짧은 페이스 루트의 솔바위(계곡바위). 배바위 오른쪽 능선에는 2014~15년 개척된 곰바위길 리지가 있다.',
  cautions: ['옛 자료 — 피치별 난이도 빈칸이 많고 교차 확인 자료 없음', '루트 이름 대신 번호로 부르는 루트가 많음'],
  updatedAt: '2026-12-02',
  sources: [
    src(JK, 'cafe', '작성산 배바위 개념도 (루트 개요표)', 'https://cafe.daum.net/chuncle/Fh5a/90', '춘천클라이머스 카페 (Man & Mountain 자료)', '2016', '배바위·솔바위 루트표 (피치별 난이도·길이·장비·개척 연도)'),
  ],
  sectors: [
    { id: 'bae', name: '배바위', topo: lay(jakseong.slice(0, 10), 162, 1.0), routes: jakseong },
    { id: 'sol', name: '솔바위 (계곡바위)', routes: solbawi },
  ],
}

// ── 사천 삼천포 진널 해벽 ─────────────────────────────────────
const JN = 'cc94'
const JR = (n: number, name: string, grade: string, bolts: number | undefined, sources = [JN], check = single(), notes?: string) =>
  sp(n, name, grade, undefined, bolts, undefined, { prefix: 'w', sources, check, notes })
const jinneol: Route[] = [
  JR(1, '인어공주', '5.10b', 5, [JN, 'jm'], confirmed('이름 확인 (난이도는 개념도만)')),
  JR(2, '파도소리', '5.11a', 6, [JN, 'jm'], confirmed('이름 확인 (난이도는 개념도만)')),
  JR(3, '수평선 너머', '5.10c', 6, [JN, 'jm'], confirmed('이름 확인 (난이도는 개념도만)')),
  JR(4, '병속에 담긴 편지', '5.10b', 5),
  JR(5, '당신의 하늘', '5.12a', undefined, [JN, 'jm'], confirmed('5.12a 일치')),
  JR(6, '부산갈매기', '5.12a/b', 7),
  JR(7, '달님하나 별님셋', '5.11b', 5),
  JR(8, 'Marann', '5.11c', 6),
  JR(9, '까만소', '5.12a', undefined, [JN, 'jm'], confirmed('이름 확인')),
  JR(10, '누나만세', '5.8', 3),
  JR(11, '사계절', '5.9', 3),
  JR(12, '도다리', '5.9', 4),
  JR(13, '홍합까기', '5.10c', 3),
  JR(14, '춘삼월의 만남', '5.10c', 4),
  { ...JR(15, '빠삐용', '5.11b', undefined, [JN, 'gi2024'], confirmed('이름 확인'), '볼더링 표기 (딥워터솔로잉 가능 구간)'), type: 'boulder' },
]
export const jinneolHaebyeok: Crag = {
  id: 'sacheon-jinneol',
  name: '사천 삼천포 진널 해벽',
  region: '경상',
  address: '경남 사천시 동서동, 진널 전망대 아래 해안',
  location: { lat: 34.93, lng: 128.07, approximate: true },
  styles: ['sport'],
  description: '바다 위 해벽 암장. 5.8~5.12 루트 14개와 딥워터솔로잉 가능한 볼더 구간이 있다.',
  approach: '진널 전망대를 목적지로 — 막힌 도로 앞에서 주차 후 해안으로',
  cautions: ['⚠️ 물때·파도 확인', '볼트 수가 적은 루트가 많음 (3~7개)'],
  updatedAt: '2026-12-02',
  sources: [
    src(JN, 'cafe', '[사천] 삼천포 진널 해벽 개념도', 'https://cafe.daum.net/chuncle/Fh5a/94', '춘천클라이머스 카페', '2016', '손글씨 루트 목록(이름·난이도·볼트 수)과 구역별 사진 개념도'),
    src('jm', 'blog', '[삼천포 진널해벽] 당신의 하늘', 'https://m.blog.naver.com/jjunmh/80188744330', 'jjunmh', '2010년대', '당신의 하늘 5.12a, 인어공주·파도소리·수평선너머·까만소 이름'),
    src('gi2024', 'blog', '경남 사천 삼천포 진널해벽, 딥워터솔로잉 가능한 자연암벽', 'https://m.blog.naver.com/growing_island/223563514954', '다이브', '2024-08-28', '주차·어프로치, 빠삐용 (2026-12 재확인 시 비공개 글로 바뀜)'),
  ],
  sectors: [
    { id: 'a', name: '진널 해벽 1~8', topo: lay(jinneol.slice(0, 8), 16, 1.3), routes: jinneol.slice(0, 8) },
    { id: 'b', name: '진널 해벽 9~15', topo: lay(jinneol.slice(8, 14), 16, 1.3), routes: jinneol.slice(8) },
  ],
}

// ── 원주 부론 예솔암 ─────────────────────────────────────────
const YS = 'cc101'
const Y = (p: string, n: number, name: string, grade: string, bolts: number | undefined, notes?: string) =>
  sp(n, name, grade, undefined, bolts, undefined, { prefix: p, sources: [YS], check: single(), notes })
const yJung: Route[] = [
  Y('m', 1, '몽몽', '5.10a', 10, '이름 불확실'), Y('m', 2, '꽁꼉이', '5.9', 7, '이름 불확실'), Y('m', 3, '뽀미', '5.10a', 7),
  Y('m', 4, '따뜻한 손', '5.10b', 7), Y('m', 5, '예솔', '5.10c', 6), Y('m', 6, '하이라이트', '5.12b', 6), Y('m', 7, '구름', '5.12a', 6),
  Y('m', 8, '갈매기', '5.12c', 7), Y('m', 9, '광대길', '5.12a', 7), Y('m', 10, '안정', '5.12b', 8),
  Y('m', 11, 'FM1', '?', 4, '난이도 미기재'), Y('m', 12, 'FM2', '?', 4, '난이도 미기재'), Y('m', 13, 'FM3', '?', 10, '난이도 미기재'),
  Y('m', 14, 'FM4', '?', 9, '난이도 미기재'), Y('m', 15, '비오는 날', '5.13a', 9), Y('m', 16, '들꽃', '5.12a', 7), Y('m', 17, 'FM5', '?', 8, '난이도 미기재'),
]
const ySo: Route[] = [
  Y('s', 1, '첫경험', '5.10a', 8), Y('s', 2, '헌길', '5.10a', 7), Y('s', 3, '희망', '5.9', 7), Y('s', 4, '쉐펠', '5.10a', 8),
  Y('s', 5, '독사', '5.10a', 7), Y('s', 6, '바람', '5.9', 7), Y('s', 7, '오늘', '5.10a', 6), Y('s', 8, '언정', '5.8', 5),
  Y('s', 9, '석이', '5.9', 5), Y('s', 10, '진주 친구', '5.10a', 5), Y('s', 11, '가슴', '5.10a', 5), Y('s', 12, '빠루홍', '5.9', 4),
]
const yDae: Route[] = [
  ['천국의 계단', '5.10b', '5.9~5.10b · 퀵드로 12 · 3·4피치 인공등반'],
  ['선비', '5.10a', '5.9~5.10a · 퀵드로 10'],
  ['몽내', '5.10b', '5.9~5.10b · 퀵드로 10'],
  ['FM의 전설', '5.11b', '5.9~5.11b · 캠 세트·슬링·퀵드로 9 · 1~3피치 크랙'],
  ['8848', '5.10b', '5.9~5.10b · 퀵드로 10'],
  ['쫑', '5.10d', '5.9~5.10d · 퀵드로 13'],
].map(([name, grade, notes], i) => ({ ...Y('d', i + 1, name, grade, undefined, `멀티피치 — 피치 난이도 범위 ${notes}`), type: 'multipitch' as const }))

export const yesolam: Crag = {
  id: 'wonju-yesolam',
  name: '예솔암 (원주 부론)',
  region: '강원',
  address: '강원 원주시 부론면 흥호리 635-6 부근 (여주 경계, 남한강변)',
  location: { lat: 37.21, lng: 127.73, approximate: true },
  styles: ['sport', 'multipitch'],
  description: '중암(5.9~5.13a)·소암(5.8~5.10a 입문)·대암(멀티피치 6개)으로 이뤄진 강변 암장.',
  parking: '주차 가능 (2024년 블로그)',
  cautions: ['강물이 불면 접근이 막힐 수 있음 (2025년 블로그)', '대암 천국의 계단 3·4피치는 인공등반'],
  updatedAt: '2026-12-02',
  sources: [
    src(YS, 'cafe', '예솔암 루트 개념도 (중암·소암·대암)', 'https://cafe.daum.net/chuncle/Fh5a/101', '춘천클라이머스 카페 (인터넷 사진 재게시)', '2018', '사진 개념도 속 루트표 — 이름·난이도·볼트 수 판독'),
    src('gs2024y', 'blog', '여주 예솔암 - 2024년 10월 4일', 'https://m.blog.naver.com/gaussmt/223611742861', 'gaussmt', '2024-10-08', '주소·주차'),
    src('rt2025', 'blog', '여수(여주) 예솔암', 'https://m.blog.naver.com/retire07/223889138504', '스토니', '2025-06-05', '물이 차서 접근 포기'),
  ],
  sectors: [
    { id: 'so', name: '소암 (입문)', topo: lay(ySo.slice(0, 10), 15, 1.4), routes: ySo },
    { id: 'jung', name: '중암', topo: lay(yJung.slice(0, 10), 15, 1.4), routes: yJung },
    { id: 'dae', name: '대암 (멀티피치)', description: '피치별 난이도는 범위만 있음', routes: yDae },
  ],
}
