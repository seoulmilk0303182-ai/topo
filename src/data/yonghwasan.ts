import { confirmed, conflict, mp, single, sp } from '../lib/routeHelpers'
import { vecTopo } from '../lib/vecTopo'
import type { Crag, Route, Source } from '../types'
import { ASPECT, BACK, CROPS, FRONT } from './yonghwasanVec'

/**
 * 춘천·화천 용화산 새남바위 · 장수바위
 *
 * 기준 자료: 「용화산 새남·장수바위 등반 가이드북」(강원대학교 산악회, 2023, 온라인 배포용 PDF —
 * 춘천클라이머스 카페 개념도 게시판). 2019~2023년 개보수 뒤의 피치별 길이·난이도·장비.
 * 교차 확인: 2019~2026 등반 기록. 2019년 기록은 개보수 전이라 값이 다른 곳이 많음.
 * 난이도 표기: 5.10- = 5.10a/b, 5.10 = 5.10b/c, 5.10+ = 5.10c/d (가이드북 표기법)
 */
const G = 'guide'
const v = (label: string, ...values: [string, string[]][]) => [label, ...values] as [string, ...[string, string[]][]]
const blog = (id: string, title: string, url: string, author: string, date: string, note: string): Source => ({
  id, kind: 'blog', title, url, author, date, permission: 'reference', accessedAt: '2026-12-02', note,
})

// ── 새남바위 ① 왼쪽 ─────────────────────────────────────────
const s1: Route[] = [
  mp(26, '오프위드 456', [['5.10a', 20], ['5.11+', 35]], '유현종, 우석주 (2020)', {
    prefix: 'y', type: 'trad', sources: [G],
    notes: '새남B 왼쪽 오프위드 크랙. 2피치 크럭스는 5호 캠을 쓰기 시작하는 1/3 지점. 크랙 안쪽 벌집 주의. 장비: 캠 0.4~3호 각 1, 4~5호 각 3, 6호 1',
    check: single(),
  }),
  mp(27, '새남B', [['5.10/A0', 30], ['5.10a', 30], ['5.10a', 15]], '변광제 외 강원대 산악회 (1972)', {
    prefix: 'y', type: 'trad', sources: [G, 'sk2026b'],
    notes: '새남바위 두 번째 루트. 등산로 철제 난간 쪽으로 접근 → 고정로프 앵커. 장비: 캠 0.4~6호 각 1, 퀵드로 5',
    check: confirmed('피치별 난이도 일치'),
  }),
  mp(1, '청룡', [['5.10a', 25], ['5.10+', 30], ['5.12b', 15]], '김수현 외 강원대 산악회 (1986)', {
    prefix: 'y', type: 'trad', sources: [G, 'sk2026b', 'lm2022'],
    notes: '용이 승천하는 듯한 크랙 라인. 2피치 침니→핑거 크랙, 3피치 5.12b. 장비: 캠 1~6호 각 1, 0.4~0.75호 각 2, 퀵드로 5',
    check: confirmed('1·2피치 일치'),
  }),
  sp(2, '역린', '5.11-', 30, undefined, '코오롱등산학교 강사진 (2021)', {
    prefix: 'y', sources: [G, 'lm2022'],
    notes: '청룡 1피치 변형 — 시작·끝이 청룡 1피치와 같음. 크럭스는 상단 볼트 있는 페이스. 장비: 캠 0.4~3호 각 1, 퀵드로 2',
    check: confirmed(),
  }),
  mp(3, '매', [['5.10a', 30], ['5.10+', 35], ['5.10b', 35]], '최승조 외 강원대 산악회 (1977)', {
    prefix: 'y', type: 'trad', sources: [G, 'sk2026a', 'kj2026', 'ej2019'],
    notes: '상단 거대한 덧장 바위가 매의 날개처럼 생김. 2피치 오프위드가 크럭스. 피치마다 앵커 외 볼트 1개 정도 — 캠 위주. 장비: 0.4~2호 각 1, 3~4호 각 2, 5~6호 각 1',
    check: conflict(
      '최근 기록은 가이드북과 일치 — 2019년 값은 개보수 전',
      v('1피치', ['5.10a', [G, 'sk2026a', 'kj2026']], ['5.9', ['ej2019']]),
      v('2피치', ['5.10+', [G, 'sk2026a']], ['5.11a', ['ej2019']]),
      v('3피치', ['5.10b', [G]], ['5.10a', ['ej2019']]),
    ),
  }),
  sp(4, '4x4 no.4', '5.10b', 20, 3, '눈먼고래 (2010년대 중반)', {
    prefix: 'y', sources: [G],
    notes: '크랙. 볼트를 안 쓰면 3·4호 중형 캠 추가. 장비: 캠 0.5~4호 각 1, 퀵드로 3',
    check: single(),
  }),
  mp(5, '마담', [['5.10a', 25], ['5.10a/A0', 15], ['5.11+', 35]], '홍성욱 외 강원대 산악회 (1988)', {
    prefix: 'y', type: 'trad', sources: [G],
    notes: '용화산에서 가장 멋진 크랙으로 꼽힘. 2019년 개보수의 시작 — 과도한 볼트를 정리해 크랙 본연의 재미를 살림. 장비: 캠 0.2~0.3, 1~4호 각 1, 0.4~0.75호 각 2, 퀵드로 5',
    check: single('피치별 난이도는 가이드북만 확인'),
  }),
]

// ── 새남바위 ② 가운데 ───────────────────────────────────────
const s2: Route[] = [
  sp(6, '분발B', '5.10b', 15, undefined, '이주용, 김여훈 (1991)', {
    prefix: 'y', type: 'trad', sources: [G, 'sk2026b'],
    notes: '마담과 춘클2010 사이 크랙. 아래는 넓고 위로 갈수록 좁아짐 — 다양한 재밍. 장비: 캠 0.4~5호 각 1',
    check: confirmed(),
  }),
  mp(8, '춘클 2010', [['5.10b', 30], ['A0', 30], ['A0', 20], ['?', 25]], '안경식, 김순봉 — 춘천클라이머스 (2010)', {
    prefix: 'y', sources: [G],
    notes: "1피치는 옛 '분발A'(1989)를 개보수한 것. 2피치부터 슬랩·크랙·가파른 페이스의 인공 구간. 장비: 캠 0.3~4호 각 1, 퀵드로 8~11",
    check: single('가이드북 안에서도 머리말은 "총 5피치 120m, 최고 5.10c·A0", 피치 표는 4피치까지만 있음'),
  }),
  sp(9, '코등', '5.8', 10, 1, '코오롱등산학교 강사진 (2021)', {
    prefix: 'y', type: 'trad', sources: [G],
    notes: '교육용 핸드크랙. 크랙 끝 볼트 1개 + 캠으로 직접 앵커 설치 → 분발B·춘클2010 앵커로 회수·하강',
    check: single(),
  }),
  sp(10, '사잇길', '5.9', 30, undefined, '삼악산우회 (1973)', {
    prefix: 'y', type: 'trad', sources: [G],
    notes: '원래 정상까지 3피치였으나 1피치만 보수. 상단에서 니바 가능. 장비: 캠 0.75~6호 각 1',
    check: single(),
  }),
  sp(11, '4x4 no.3', '5.9', 10, 4, '눈먼고래 (2010년대 중반)', {
    prefix: 'y', sources: [G],
    notes: '볼트를 안 쓰면 6·7·8호 대형 캠 필요',
    check: single(),
  }),
  mp(12, '새남A', [['5.9', 30], ['5.10', 30], ['5.10+', 35], ['5.8', 15]], '변광제, 김준형, 김갑석 (1972)', {
    prefix: 'y', type: 'trad', sources: [G, 'ej2019', 'sh2023'],
    notes: '새남바위 초등 루트. 1피치 침니, 2피치 시작 직후 작은 오버행 넘기가 어려움. 3피치 30m 크랙이 백미. 장비: 캠 0.3~1호 각 2, 2~4호 각 1, 퀵드로 2',
    check: conflict(
      '2019년 값은 개보수 전',
      v('1피치', ['5.9', [G]], ['5.8', ['ej2019', 'sh2023']]),
      v('2피치', ['5.10 (b/c)', [G]], ['5.10d', ['ej2019']]),
    ),
  }),
]

// ── 새남바위 ③ 오른쪽 · 정상 ─────────────────────────────────
const geoin = mp(13, '거인길', [['5.11b/A0', 30], ['5.9', 40], ['5.10a', 30], ['5.7', 15]], '조광렬 외 타이탄 산악회 (1972)', {
  prefix: 'y', sources: [G, 'st2026', 'rw2024'],
  notes: '용화산에서 가장 대중적인 루트. 1피치 어려운 슬랩(볼트 직상, 프리 5.11 또는 A0), 2피치 레이백 지구력, 3피치 침니·오프위드. 장비: 캠 0.4~5호 각 1, 퀵드로 10',
  check: conflict('2~4피치 일치', v('1피치', ['5.11b', [G, 'rw2024']], ['5.11a', ['st2026']])),
})
const s3: Route[] = [
  geoin,
  mp(14, '황금궁전', [['5.11b', 35], ['5.10c', 40], ['5.10a', 35], ['5.10b', 25]], '이명규, 정용우 — 타이탄 산악회 (2000년대 후반)', {
    prefix: 'y', sources: [G],
    notes: '거인길 오른쪽 슬랩·페이스. 1피치 시작부가 크럭스, 2피치 슬랩도 만만치 않음. 3피치는 거인길 오프위드 오른쪽 디에드르 크랙. 퀵드로 11',
    check: single(),
  }),
  sp(15, '용화산의 전설', '5.11b', 20, 12, '윤길수, 남순현, 이재준 — 봔트클럽 (1996)', {
    prefix: 'y', sources: [G, 'st2026'],
    notes: '거인길 3피치 침니를 다 오른 뒤 천장 바로 옆에서 시작하는 오버행 트래버스. 용화산 사진 명소. 퀵드로 12',
    check: confirmed('2026년 기록 22m'),
  }),
]

// ── 장수바위 ────────────────────────────────────────────────
const js: Route[] = [
  mp(16, '곰', [['5.9', 30], ['5.8', 35]], '홍성욱, 심정식, 김명환 (1982)', {
    prefix: 'y', sources: [G, 'lm2022j'],
    notes: '모범적인 5.9 슬랩. 좌향 크랙으로 시작 → 작은 턱 위 왼쪽에 첫 볼트. 2피치는 쉬운 슬랩이지만 확보물 간격이 넓음',
    check: confirmed(),
  }),
  mp(17, '장수', [['5.9', 25], ['5.8', 25]], '변광제 외 강원대 산악회 (1972)', {
    prefix: 'y', type: 'trad', sources: [G, 'ob2026j'],
    notes: '장수바위 첫 루트. 넓은 침니 시작부가 가장 어려움. 침니 끝 나무에서 위로 가지 말고 아래 크랙을 따라감. 장비: 캠 0.75~6호 각 1, 퀵드로 5',
    check: confirmed(),
  }),
  mp(18, '찬란한 고독', [['5.9', 20], ['5.10', 25]], '김수현, 이종헌 (1990)', {
    prefix: 'y', sources: [G, 'lm2022j'],
    notes: '장수길 1피치로 시작해 나무에서 끊음 — 볼트 1개 + 크랙에 확보물로 앵커 직접 설치. 2피치 언더크랙으로 오른쪽 넘어간 뒤 슬랩',
    check: confirmed(),
  }),
  sp(19, '어린왕자', '5.11-', 25, 1, '김수현, 이주용, 이종헌 (1989)', {
    prefix: 'y', type: 'trad', sources: [G],
    notes: '단단하고 잘생긴 크랙. 빌레이 앵커용 0.4~0.75호 캠 필요. 장비: 캠 0.4~2호 각 1',
    check: single(),
  }),
  mp(24, '두더지', [['5.9'], ['5.9'], ['5.9'], ['5.7']], '코오롱등산학교 강사진 보수 (2024)', {
    prefix: 'y', sources: ['ob2026', 'sk2026a', G],
    notes: '가이드북(2023)에는 미보수 루트로 나오지만 2024년 보수됨. 짧은 멀티피치',
    check: confirmed('최고 난이도 5.9 일치. 피치 길이는 미확인'),
  }),
]

// ── 미보수 루트 ─────────────────────────────────────────────
const unmaintained: Route[] = [
  { ...sp(20, '정면벽 (개벽)', '?', 110, undefined, undefined, { prefix: 'y', sources: [G], check: single() }), type: 'multipitch', notes: '⚠️ 미보수 — 5피치 110m. 확보물 상태 불명' },
  { ...sp(22, '거인길 천장길', '?', 30, undefined, '김명환, 심정식 외 (1982)', { prefix: 'y', sources: [G], check: single() }), notes: '⚠️ 미보수 — 새남바위 꼭대기 천장. 대부분을 용화산의 전설과 공유' },
  { ...sp(28, '노란잠수함', '?', undefined, undefined, undefined, { prefix: 'y', sources: [G], check: single() }), notes: '⚠️ 미보수' },
  { ...sp(21, '토종닭', '?', undefined, undefined, undefined, { prefix: 'y', sources: [G], check: single() }), notes: '⚠️ 미보수' },
  { ...sp(23, '여우', '?', undefined, undefined, undefined, { prefix: 'y', sources: [G], check: single() }), notes: '⚠️ 미보수' },
  { ...sp(25, '맘모스 크랙', '?', undefined, undefined, undefined, { prefix: 'y', sources: [G], check: single() }), notes: '⚠️ 미보수' },
]

const byNum = (n: number) => [...s1, ...s2, ...s3, ...js, ...unmaintained].find((r) => r.number === n)!
const F = (n: number) => FRONT[String(n)] as [number, number][]
const pick = (nums: number[], src = F) => nums.map((n) => ({ route: byNum(n), poly: src(n) }))
const ctx = (nums: number[], src = F) => nums.map((n) => src(n))
const ALL_FRONT = Object.keys(FRONT).map(Number)

const frontA = [1, 2, 3, 4, 5, 6, 8]
const frontB = [9, 10, 11, 12, 13, 14, 15]
const jangsu = [16, 17, 18, 19, 24]
const back = [26, 27]
const BK = (n: number) => BACK[String(n - 25 + 100)] as [number, number][]

export const yonghwasan: Crag = {
  id: 'yonghwasan',
  name: '용화산 새남·장수바위',
  region: '강원',
  address: '강원 춘천시 사북면 · 화천군 하남면 경계, 용화산(878m)',
  location: { lat: 38.03, lng: 127.74, approximate: true },
  rockType: '화강암',
  styles: ['multipitch', 'trad', 'sport'],
  description:
    '1970년대부터 강원대학교 산악회 등이 개척한 크랙·멀티피치 대상지. 2019~2023년 대대적인 개보수를 거쳐 가이드북이 나왔다. 거인길·매·마담·청룡 등 캠을 쓰는 크랙 루트가 중심.',
  approach: '화천 방면 큰고개 주차장 → 바위터 → 새남바위. 대중교통은 춘천에서 사북3·3-1번 버스로 양통종점(약 1시간) → 큰고개까지 약 1시간 30분',
  parking: '큰고개 주차장',
  cautions: [
    '대부분 캠(프렌드)이 필요한 크랙 루트 — 루트별 장비 확인',
    '미보수 루트는 확보물 상태를 알 수 없음',
    '하강: 오프위드 456 → 새남 테라스에서 매·마담·거인길로 하강 또는 숲으로 걸어 내려감 (가이드북)',
    '크랙 깊은 곳에 벌집이 있을 수 있음',
  ],
  updatedAt: '2026-12-02',
  sources: [
    {
      id: G,
      kind: 'guidebook',
      title: '용화산 새남·장수바위 등반 가이드북 (2023, 온라인 배포용)',
      url: 'https://cafe.daum.net/chuncle/Fh5a/106',
      author: '강원대학교 산악회 · 춘천클라이머스 카페 게시',
      date: '2023 (카페 게시 2024-10-31)',
      permission: 'reference',
      accessedAt: '2026-12-02',
      note: '개보수 후 루트별 개척자·개척일·피치별 길이·난이도·장비·하강 정보',
    },
    blog('st2026', '춘천 용화산 새남바위 거인길 멀티 피치', 'https://m.blog.naver.com/seultree/224274698119', 'seultree', '2026-05-06', '거인길 피치별 길이·난이도, 용화산의 전설'),
    blog('rw2024', '20241020 용화산 거인길 등반', 'https://m.blog.naver.com/rawild/223628507659', 'rawild', '2024-10-22', '거인길 1~3피치'),
    blog('sk2026a', '용화산 매길, 두더지길', 'https://m.blog.naver.com/sunkook0309/224273461548', 'sunkook0309', '2026-05-03', '매 1·2피치, 두더지 1~4피치'),
    blog('sk2026b', '용화산 분발B, 새남B, 청룡길', 'https://m.blog.naver.com/sunkook0309/224273752497', 'sunkook0309', '2026-05-04', '새남B·청룡 피치별 난이도'),
    blog('kj2026', '용화산 새남바위 매길 2피치까지 등반', 'https://m.blog.naver.com/kjpyo/224442295446', 'kjpyo', '2026-10-15', '매 1피치 5.10a'),
    blog('lm2022', '용화산 청룡길, 역린 (청룡길 1피치 변형)', 'https://m.blog.naver.com/leemina_88/222749374789', '이미나', '2022-05-27', '청룡 1피치 25m 5.10a'),
    blog('lm2022j', '용화산 장수바위 루트 개념도 곰길 장수길 찬란한고독', 'https://m.blog.naver.com/leemina_88/222761362801', '이미나', '2022-06-06', '장수바위 개념도'),
    blog('ej2019', '크랙 등반#3 용화산 새남바위 매와 새남A', 'https://m.blog.naver.com/ejmean/221539678051', '목각', '2019-05-17', '개보수 전 매·새남A 피치별 길이·난이도'),
    blog('sh2023', '[용화산] 새남A 길고 긴 아름다운 크랙선', 'https://m.blog.naver.com/shadows18/223256653266', 'shadows18', '2023-11-06', '새남A 1피치 5.8'),
    blog('ob2026', '용화산 새남바위 장수바위 개념도 모음', 'https://m.blog.naver.com/onulbawi/224456235616', '오늘바위', '2026-10-28', '두더지길 2024년 보수, 최고 5.9'),
    blog('ob2026j', '용화산 장수바위 장수길 루트 개념도와 하강 정보', 'https://m.blog.naver.com/onulbawi/224463958509', '오늘바위', '2026-11-03', '장수길'),
  ],
  sectors: [
    {
      id: 'f1',
      name: '새남바위 정면 ① 1~8',
      description: '번호는 가이드북과 같음. 바위 그림과 선 위치는 가이드북 개념도의 벡터 선을 그대로 옮긴 것 (7번 분발A는 지금 8번 춘클 2010의 1피치). 점선은 같은 벽의 다른 루트',
      topo: vecTopo('topos/yonghwa-front.svg', ASPECT['yonghwa-front'], CROPS['yonghwa-front'], pick(frontA), ctx(ALL_FRONT.filter((n) => !frontA.includes(n) && n !== 22 && n < 16))),
      routes: frontA.map(byNum),
    },
    {
      id: 'f2',
      name: '새남바위 정면 ② 9~15',
      description: '용화산의 전설(15)은 거인길 3피치 끝, 천장 바로 옆에서 시작',
      topo: vecTopo('topos/yonghwa-front.svg', ASPECT['yonghwa-front'], CROPS['yonghwa-front'], pick(frontB), ctx(ALL_FRONT.filter((n) => !frontB.includes(n) && n < 16))),
      routes: frontB.map(byNum),
    },
    {
      id: 'js',
      name: '장수바위 16~19 · 24',
      description: '바위터 오른쪽. 24 두더지는 2024년 보수됨',
      topo: vecTopo('topos/yonghwa-jangsu.svg', ASPECT['yonghwa-jangsu'], CROPS['yonghwa-jangsu'], pick(jangsu), ctx([23, 25])),
      routes: jangsu.map(byNum),
    },
    {
      id: 'back',
      name: '새남바위 뒷면 26 · 27',
      description: '가이드북 10쪽 (뒷면 번호 1·2). 등반 후 새남 테라스에서 정상으로 올라 거인길·매·마담으로 하강하거나 숲으로 걸어 내려감',
      topo: vecTopo('topos/yonghwa-back.svg', ASPECT['yonghwa-back'], CROPS['yonghwa-back'], back.map((n) => ({ route: byNum(n), poly: BK(n) })), [BACK['103'], BACK['104']]),
      routes: back.map(byNum),
    },
    {
      id: 'un',
      name: '미보수 루트 20~23 · 25 · 28',
      description: '가이드북에 "미보수"로 실린 루트 — 확보물 상태를 알 수 없음',
      topo: vecTopo(
        'topos/yonghwa-full.svg',
        ASPECT['yonghwa-full'],
        CROPS['yonghwa-full'],
        [20, 21, 22, 23, 25].map((n) => ({ route: byNum(n), poly: F(n) })),
        ctx(ALL_FRONT.filter((n) => ![20, 21, 22, 23, 25].includes(n))),
      ),
      routes: unmaintained,
    },
  ],
}
