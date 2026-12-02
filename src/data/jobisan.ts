import { confirmed, conflict, mp, single, sp } from '../lib/routeHelpers'
import type { Crag, Route, TopoLine, Variant } from '../types'

/**
 * 용인 조비산 암장
 *
 * 기준 자료: 루트 안내표(1~49번 + 좌벽), 2024·2026 블로그 개념도.
 * 교차 확인: 2020년 게시된 과거 개념도(난이도 다수 하향 조정 전), 블로그 등반기, 디시인사이드.
 * 동굴 루트는 선이 서로 얽혀 있어 출발 위치 순서만 정리했다.
 */

const T24 = 'topo2024'
const T26 = 'topo2026'
const OLD = 'oldtopo'
const TBL = 'table'

const old = (value: string): Variant => ({ label: '과거 개념도', values: [{ value, sources: [OLD] }] })

// ── 동굴 (루프) ─────────────────────────────────────────────
const cave: Route[] = [
  sp(1, '구름처럼', '5.12c', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(2, '오디세이', '5.13b', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26, OLD], check: { status: 'confirmed', variants: [old('5.12?')] } }),
  sp(3, '천룡지호', '5.12d', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(4, '천지', '5.13c', undefined, undefined, undefined, {
    prefix: 'c',
    sources: [T24, T26],
    check: conflict(undefined, ['난이도', ['5.13c', [T26]], ['5.13b', [T24]]]),
  }),
  sp(5, 'SuperStar', '5.14+', undefined, undefined, undefined, { prefix: 'c', sources: [T26], check: single('2026년 개념도에만 있음 — 신규 루트일 수 있음') }),
  sp(6, '운유도원', '5.13d', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(7, '블랙이글', '5.14+', undefined, undefined, undefined, {
    prefix: 'c',
    sources: [T24, T26],
    check: conflict(undefined, ['난이도', ['5.14+', [T26]], ['5.14d', [T24]]]),
  }),
  sp(8, '알바트로스', '5.13b', undefined, undefined, undefined, {
    prefix: 'c',
    sources: [T24, T26, OLD],
    check: conflict(undefined, ['난이도', ['5.13b', [T26]], ['5.13c', [T24]], ['5.14?', [OLD]]]),
  }),
  sp(9, 'MyWay', '5.13c', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26, OLD], check: { status: 'confirmed', variants: [old('5.14a')] } }),
  sp(10, '흐르는 강물처럼', '5.14b', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(11, '운요선경', '5.14a', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(12, '서편하늘의 그리움', '5.14c', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(13, '타이거', '5.13a/b', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(14, '옐로우세르팡', '5.12d', undefined, undefined, undefined, {
    prefix: 'c',
    sources: [T24, T26, OLD],
    check: conflict(undefined, ['난이도', ['5.12d', [T26]], ['5.13a', [T24]], ['5.13?', [OLD]]]),
  }),
  sp(15, '블랙홀', '5.13a', undefined, undefined, undefined, { prefix: 'c', sources: [T24, T26], check: confirmed() }),
  sp(16, '블랙카이트', '5.13c', undefined, undefined, undefined, {
    prefix: 'c',
    sources: [T24, T26],
    check: conflict(undefined, ['난이도', ['5.13c', [T26]], ['5.13c/d', [T24]]]),
  }),
]

// ── 정면벽 (동굴 오른쪽) ─────────────────────────────────────
const front: Route[] = [
  sp(1, '홍길동', '5.11b', undefined, undefined, undefined, { prefix: 'f', sources: [T24, T26, 'dc2024'], check: confirmed() }),
  sp(2, '붉은여우', '5.10d', undefined, undefined, undefined, { prefix: 'f', sources: [T24, T26, 'dc2024'], check: confirmed() }),
  sp(3, '산초', '5.11a', undefined, 5, undefined, { prefix: 'f', sources: [T24, T26, 'dc2024'], check: confirmed() }),
  sp(4, '진달래', '5.10b', undefined, 7, undefined, {
    prefix: 'f',
    sources: [T24, T26, 'b2024', OLD],
    check: {
      status: 'confirmed',
      note: "안내표의 '10월에 피는 진달래'(5.10d, 23m)와 같은 루트인지는 불확실",
      variants: [old('5.10c/d')],
    },
  }),
  sp(5, '크리스탈', '5.10c', undefined, 6, undefined, {
    prefix: 'f',
    sources: [T24, T26],
    check: confirmed("안내표의 '크리스탈 러브'(5.11c, 30m)는 연장 루트일 수 있음"),
  }),
  sp(6, '무심', '5.11d', undefined, 6, undefined, {
    prefix: 'f',
    sources: [T24, T26, OLD],
    check: { status: 'confirmed', variants: [{ label: '과거 개념도', values: [{ value: '무심 5.11c / 무심2 5.11d', sources: [OLD] }] }] },
  }),
  sp(7, '청산은 나를 보고', '5.11b', undefined, 6, undefined, {
    prefix: 'f',
    sources: [T24, T26],
    check: conflict(undefined, ['난이도', ['5.11b', [T26]], ['5.11c', [T24]]]),
  }),
]

// ── 우벽 (안내표 1~7번) ──────────────────────────────────────
const rightWall: Route[] = [
  sp(1, '금빛모래', '5.9', 14, 7, '정제이', {
    prefix: 'g',
    sources: [TBL, T26],
    check: { status: 'confirmed', variants: [{ label: '볼트 수', values: [{ value: '7개', sources: [TBL] }, { value: '6개', sources: [T26] }] }] },
  }),
  sp(2, '조비산 부엉이', '5.12d', 20, 8, '장덕현', { prefix: 'g', sources: [TBL, T24, T26, OLD], check: { status: 'confirmed', variants: [old('5.13a')] } }),
  sp(3, '스네이크', '5.10b', 21, 10, '강인석', {
    prefix: 'g',
    sources: [TBL, T24, T26, OLD],
    check: { status: 'confirmed', note: "과거 개념도에는 '5.11a 트래드 등반 코스'로 표기", variants: [old('5.11a (트래드)')] },
  }),
  sp(4, '조비산 고라니', '5.11b', 20, 8, '강인석', { prefix: 'g', sources: [TBL, T24, T26, OLD], check: { status: 'confirmed', variants: [old('5.12a')] } }),
  sp(5, '청룡', '5.10b', 11, 5, '강인석', {
    prefix: 'g',
    sources: [TBL, T24, T26, 'b2024'],
    notes: '톱로핑 시 로프 유통 주의. 첫 동작이 크럭스',
    check: confirmed(),
  }),
  sp(6, '백호', '5.10a', 11, 6, '강인석', { prefix: 'g', sources: [TBL, T24, T26, 'b2024'], notes: '톱로핑 시 로프 유통 주의', check: confirmed() }),
  sp(7, '시크릿 가든', '5.10a', 10, 5, '정제이', {
    prefix: 'g',
    sources: [TBL, T26, 'b2024'],
    notes: '직상 루트를 우회하면 5.9. 중간 턱 구간',
    check: confirmed(),
  }),
]

// ── 좌벽 ────────────────────────────────────────────────────
const leftWall: Route[] = [
  sp(1, '우미의 왈츠', '5.11a', undefined, 8, undefined, { prefix: 'l', sources: [T26], check: single() }),
  sp(2, '벽우', '5.10b', undefined, 6, undefined, { prefix: 'l', sources: [T24, T26], check: confirmed() }),
  sp(3, '첫나들이', '5.10d', undefined, 5, undefined, { prefix: 'l', sources: [T24, T26], check: confirmed("2026년 개념도 표기 '첫나드리'") }),
  sp(4, '쌍룡 1', '5.10c', undefined, 5, undefined, { prefix: 'l', sources: [T24, T26], check: confirmed() }),
  sp(5, '쌍룡 2', '5.10a/b', undefined, 4, undefined, { prefix: 'l', sources: [T24, T26, 'b2024'], check: confirmed("블로그에는 '쌍룡 10a'") }),
  sp(6, 'TO YOU', '5.10a', 10, 4, '정제이', { prefix: 'l', sources: [TBL, 'b2024'], notes: '직등. 안내표 좌벽 1번 — 개념도 위치 미확인', check: confirmed() }),
  sp(7, '울랄라', '5.7', 8, 3, '정제이', { prefix: 'l', sources: [TBL], notes: '안내표 좌벽 2번 — 개념도 위치 미확인', check: single() }),
  sp(8, '은빛모래', '5.9', 10, 4, '정제이', { prefix: 'l', sources: [TBL], notes: '빌레이 주의. 안내표 좌벽 3번 — 개념도 위치 미확인', check: single() }),
]

// ── 안내표의 나머지 루트 (개념도 위치 미확인) ─────────────────
const t = (n: number, name: string, grade: string, len: number | undefined, bolts: number | undefined, fa: string | undefined, notes?: string): Route =>
  sp(n, name, grade, len, bolts, fa, { prefix: 't', sources: [TBL], notes, check: single() })

const others: Route[] = [
  t(8, '아등바등', '5.9', 15, 6, '정제이'),
  { ...t(9, '굳세어라 금순아', '5.10a', 40, 12, '이명인', '1·2피치 합계 40m. 오래전 등반 흔적 있음'), type: 'multipitch' },
  t(10, '아이언팔스', '5.11c', 30, 15, '정제이', '기산심해 연장 루트. 첫 번째 턱에 슬링 80cm 1개'),
  t(11, '기산심해', '5.10d', 10, 6, '정제이'),
  t(12, '사선으로', '5.10d', 12, 5, '정제이'),
  t(13, '스핑크스', '5.12c', 25, 14, '정제이', '사선으로 연장 루트. 슬링 60cm 5개, 40cm 1개'),
  t(14, '옵티머스', '5.11c', 30, 13, '정제이', '슬링 60cm 1개, 40cm 1개'),
  t(15, '한결같이', '5.11a', 30, 12, '정제이'),
  t(16, '선배랑 후배랑 1', '5.11d', 30, 12, '벽우회, 정제이', '기존 볼트 7개에서 보수·연장 리볼팅'),
  t(17, '크리스탈 러브', '5.11c', 30, 12, '정제이', '⚠️ 낙석 주의'),
  t(18, 'EPNI', '5.10d', 30, 10, '정제이'),
  t(19, '엑스맨', '5.13a', 30, 9, '정제이'),
  t(20, '그랑블루', '5.10a', 13, 7, '정제이'),
  t(21, '서랍장', '5.10b', 12, 6, '정제이'),
  t(22, '부스럼', '5.9', 9, 4, '정제이', '⚠️ 낙석 주의'),
  t(23, '디스커버리', '5.10b', 15, 7, '정제이'),
  { ...t(24, '에스라인', '5.10b', undefined, 11, '정제이', '2피치 (1P 20m). 테라스 양호, 60m 로프 한 동으로 가능'), type: 'multipitch' },
  t(25, '코스모스', '5.10b', 14, 7, '정제이'),
  t(26, '선배랑 후배랑 2', '5.10d', 14, 7, '정제이', '미완 루트의 푸석 바위 제거 후 리볼팅'),
  t(27, '황금들녘', '5.10b', 18, 8, '정제이'),
  t(28, '(이름 없음)', '5.10b', 8, 4, undefined, '⚠️ 공업용 스틸 세트앙카가 절반가량 빠져 나와 있음 (안내표 기재) — 등반 전 반드시 확인'),
  mp(29, '앤트로드', [['?', 12], ['?', 8], ['?', 10]], '정제이', {
    prefix: 't',
    grade: '5.10b',
    sources: [TBL],
    notes: '3피치 교육길. 피치별 난이도 미표기(전체 5.10b). 테라스 양호, ⚠️ 낙석 주의',
    check: single(),
  }),
  t(30, '혹성탈출', '5.10d', 10, 4, '정제이', '턱 넘어설 때 확보 주의'),
  t(31, '나무의자', '5.10d', 10, 5, '정제이', '턱 넘어설 때 확보 주의'),
  t(32, '10월에 피는 진달래', '5.10d', 23, 11, '정제이', '⚠️ 상단 테라스 낙석 주의'),
  t(33, '고래의 꿈', '5.11c', 23, 12, '벽우회, 정제이', '기존 길 보수·연장 (안내표에 \'기존 b\' 표기)'),
  t(34, '선배의 꿈', '5.11b', 22, 12, '벽우회, 정제이', '기존 길 보수·연장 (안내표에 \'기존 a\' 표기)'),
  t(35, '우리들의 천국', '5.10c', 20, 9, '홍종열', '⚠️ 상단 두 번째 볼트 부근 대형 낙석 주의'),
  t(36, 'Fantasy Boy', '5.10a', 20, 10, '정제이', '⚠️ 낙석 주의'),
  t(37, '애증의 강', '5.10a', 11, 6, '정제이', '⚠️ 낙석 주의'),
  t(38, 'Stay High', '5.10a', 12, 7, '정제이', '고 서덕환 선배 추모길'),
  t(39, '벼락치기', '5.9', 10, 3, undefined, '동굴 우측 구간'),
  t(40, '평택갈매기', '5.11d', 14, 5, '홍종열', '확보점 체인 교체됨'),
  t(41, '백산', '5.12b', 12, 4, '홍종열', '확보점 행거·체인 교체됨'),
  t(42, '(이름 없음)', '5.10b', 13, 5, undefined, '⚠️ 4번째 볼트 부근 대형 낙석 주의'),
  t(43, '장비야 간다', '5.10d', 12, 4, '박세동', '⚠️ 하단 두 번째 행거 없음, 하단 낙석 주의'),
  t(44, 'THK', '5.10b', 10, 5, '정제이'),
  t(45, '칼로 물베기', '5.10d', 12, 5, '홍종열', '상단 행거 2개·확보점 체인 교체됨'),
  t(46, '꿈의 대화', '5.11a', 12, 6, '정제이', '직상'),
  t(47, '막내들의 합창', '5.10a', 10, 3, '최성기', '리볼팅·행거 전체 교체됨'),
  t(48, '개미와 바위꾼', '5.10b', 15, 6, '정제이', '엄지길 1피치 종료 지점'),
  mp(49, '엄지길', [['?', 20], ['?']], '정제이', { prefix: 't', grade: '5.10a', sources: [TBL], notes: '2피치 (1P 20m). 40m 로프로 하강 가능', check: single() }),
]

const L = (routeId: string, points: [number, number][]): TopoLine => ({ routeId, points })

export const jobisan: Crag = {
  id: 'jobisan',
  name: '조비산',
  region: '서울·경기',
  address: '경기 용인시 처인구 백암면 석천리 (조비산가든 석천리 384-3 부근)',
  location: { lat: 37.12, lng: 127.35, approximate: true },
  rockType: '석회암',
  styles: ['sport', 'trad', 'multipitch'],
  description:
    '수도권 대표 하드프리 암장. 정남향이라 겨울에도 따뜻하고, 깊은 동굴 입구에 5.12~5.14급 루프 루트가 모여 있다. 우벽·좌벽에는 5.9~5.11 루트가 많아 입문자도 많이 찾는다.',
  approach: '조비산가든에서 데크 계단을 따라 숲길 약 15~20분',
  parking: '조비산가든 지나 공터 (조비산가든 이용 시 문의)',
  cautions: [
    '낙석 주의 루트가 많음 — 헬멧 착용',
    '안내표에 행거 없음·앙카 빠짐 등 볼트 상태 경고가 있는 루트가 있음 (루트 설명 참고)',
    '최근 이용자가 크게 늘어 혼잡 — 루트 독점·소음·쓰레기 등 매너 주의 (2026년 커뮤니티 지적)',
    '앵커·퀵 교체 등 유지보수는 개척자·지역 클라이머의 자원봉사로 이뤄짐',
  ],
  updatedAt: '2026-12-02',
  sources: [
    {
      id: TBL,
      kind: 'board',
      title: '조비산 루트 안내표 (1~49번, 좌벽)',
      url: 'https://m.blog.naver.com/yoon3198/223671558887',
      author: '안내표 사진: 핀치',
      date: '2024-11-24',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '루트명·볼트·길이·난이도·개척자·특이사항(낙석, 볼트 상태). 블로그의 안내표 사진으로 판독',
    },
    {
      id: T24,
      kind: 'blog',
      title: '용인 조비산 개념도 암벽등반 나들이',
      url: 'https://m.blog.naver.com/yoon3198/223671558887',
      author: '핀치',
      date: '2024-11-24',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '동굴·정면벽·좌벽·우벽 개념도 사진',
    },
    {
      id: T26,
      kind: 'blog',
      title: '용인 조비산 하드프리 암장 가는법 개념도 어프로치',
      url: 'https://m.blog.naver.com/onulbawi/224385894987',
      author: '오늘바위',
      date: '2026-08-21',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '동굴·정면벽·좌벽·우벽 개념도 (볼트 수 표기 포함)',
    },
    {
      id: OLD,
      kind: 'blog',
      title: '경기 용인 조비산암장 가는길, 개념도',
      url: 'https://m.blog.naver.com/genie102517/221910954070',
      author: '지니',
      date: '2020-04-16',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '과거 개념도(장덕현·이영인·강인석 개척 표기, 무지개 티롤리안 포함). 현재보다 높은 난이도 표기가 많음',
    },
    {
      id: 'b2024',
      kind: 'blog',
      title: '경기도 용인 조비산암장',
      url: 'https://m.blog.naver.com/psychelim/223468858501',
      author: '새벽',
      date: '2024-06-04',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '등반기 — To you, 쌍룡, 시크릿가든, 백호, 청룡, 진달래 난이도',
    },
    {
      id: 'dc2024',
      kind: 'community',
      title: '조비산과 범굴암의 난이도 비교 (디시인사이드 스포츠클라이밍 갤러리)',
      url: 'https://gall.dcinside.com/mgallery/board/view/?id=sports_climbing&no=2491',
      date: '2024-04-15',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '홍길동·산초·붉은여우를 11대 루트로 언급',
    },
    {
      id: 'dc2026',
      kind: 'community',
      title: '요즘 조비산 왜 이러냐 (디시인사이드 암벽등반 갤러리)',
      url: 'https://gall.dcinside.com/mgallery/board/view/?id=rock_climbing&no=89312',
      date: '2026-08-29',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '이용자 급증과 등반 매너·장비 유지보수 문제 지적',
    },
    {
      id: 'kmga',
      kind: 'blog',
      title: '조비산암장 (경기도 용인) — 개척자 소개글',
      url: 'https://m.blog.naver.com/ajh0210a/100155023225',
      author: '石仙/강인석 글 재게시',
      date: '2011-11-12',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '암장 개요: 정남향, 동굴 루프 루트, 5.9~5.14, 트래드 루트, 주소',
    },
  ],
  sectors: [
    {
      id: 'right',
      name: '우벽 (안내표 1~7번)',
      description: '5.9~5.12d. 청룡·백호·시크릿가든은 입문자에게 인기',
      topo: {
        aspect: 0.72,
        lines: [
          L('g1', [[0.52, 0.9], [0.42, 0.62], [0.3, 0.32], [0.26, 0.13]]),
          L('g2', [[0.6, 0.895], [0.5, 0.553], [0.42, 0.053]]),
          L('g3', [[0.716, 0.892], [0.616, 0.592], [0.324, 0.316], [0.315, 0.047]]),
          L('g4', [[0.794, 0.889], [0.67, 0.526], [0.488, 0.263], [0.461, 0.042]]),
          L('g5', [[0.85, 0.889], [0.752, 0.526], [0.661, 0.358]]),
          L('g6', [[0.905, 0.882], [0.852, 0.553], [0.75, 0.345]]),
          L('g7', [[0.965, 0.88], [0.95, 0.6], [0.92, 0.36]]),
        ],
      },
      routes: rightWall,
    },
    {
      id: 'front',
      name: '정면벽 (동굴 오른쪽)',
      description: '동굴 오른쪽 끝에서 시작하는 5.10~5.11 루트',
      topo: {
        aspect: 0.716,
        lines: [
          L('f1', [[0.169, 0.879], [0.221, 0.579], [0.327, 0.337]]),
          L('f2', [[0.29, 0.884], [0.34, 0.605], [0.313, 0.434], [0.349, 0.337]]),
          L('f3', [[0.37, 0.884], [0.408, 0.684], [0.395, 0.461], [0.414, 0.316]]),
          L('f4', [[0.44, 0.884], [0.474, 0.632], [0.482, 0.329], [0.471, 0.161]]),
          L('f5', [[0.53, 0.889], [0.551, 0.737], [0.574, 0.395], [0.539, 0.138]]),
          L('f6', [[0.702, 0.889], [0.684, 0.566], [0.634, 0.263], [0.592, 0.132]]),
          L('f7', [[0.842, 0.879], [0.818, 0.539], [0.717, 0.316], [0.643, 0.136]]),
        ],
      },
      routes: front,
    },
    {
      id: 'cave',
      name: '동굴 (루프)',
      description:
        '깊이 30~40m 동굴 천장을 따라 나오는 5.12~5.14급 루트. 선이 서로 얽혀 있어 개념도 대신 출발 위치 순서(왼쪽→오른쪽)로 정리. 홍길동·붉은여우는 정면벽 참고',
      routes: cave,
    },
    {
      id: 'left',
      name: '좌벽',
      description: '쌍룡 1·2 등 5.10대 루트. 안쪽이라 추락 시 벽에 부딪히지 않도록 주의',
      topo: {
        aspect: 1.02,
        lines: [
          L('l1', [[0.252, 0.86], [0.264, 0.4], [0.135, 0.21]]),
          L('l2', [[0.301, 0.89], [0.329, 0.375], [0.267, 0.056]]),
          L('l3', [[0.405, 0.94], [0.491, 0.238], [0.452, 0.103]]),
          L('l4', [[0.663, 0.95], [0.638, 0.675], [0.567, 0.108]]),
          L('l5', [[0.758, 0.94], [0.82, 0.6], [0.712, 0.121]]),
        ],
      },
      routes: leftWall,
    },
    {
      id: 'others',
      name: '안내표의 나머지 루트 (8~49번)',
      description:
        "안내표에만 있고 개념도 위치를 아직 확인하지 못한 루트. 과거 개념도에는 '인연'(5.9, 2피치), '걸어서 하늘 끝까지'(5.9, 2피치), '크레이지'(5.10c), '스노우라인'(5.10b), 무지개 티롤리안(25m)도 있었음",
      routes: others,
    },
  ],
}
