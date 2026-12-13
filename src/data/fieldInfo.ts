import type { Crag, FieldInfo, Source } from '../types'
import webInfo from './webInfo.json'

/**
 * 현장 정보: 하강·하산, 장비, 확보물 상태, 이용 제한, (접근 정보가 없던 암장의) 가는 길.
 * 근거는 「한국의 암벽」 개념도 쪽의 메모·본문(쪽수는 src) — 책 발행 이후 바뀌었을 수 있다.
 * alert 는 등반 금지·폐쇄처럼 꼭 봐야 하는 것: 암장 주의사항 칸(노란 상자)에 함께 보인다.
 */
const B = (...pages: string[]) => {
  const vols = [...new Set(pages.map((p) => p[0]))]
  return [`「한국의 암벽」 ${vols.map((v) => `${v}권 ${pages.filter((p) => p[0] === v).map((p) => p.slice(2)).join('·')}쪽`).join(', ')}`]
}

const INFO: Record<string, FieldInfo> = {
  insubong: { descent: '서면 하강지점(정상부 피톤·쌍볼트)에서 로프 하강. 동면은 귀바위·오아시스 쪽 하강지점 이용', src: B('1-94', '1-106', '1-111') },
  seoninbong: { descent: '허리테라스 아래 박쥐날개 크랙 쪽 소나무에서 60m 하강, 1·2피치와 허리테라스에 하강용 피톤', src: B('2-4', '2-5') },
  'bukhan-baegun': {
    descent: '일반 등산로 쪽으로 하강',
    approach: '도선사 주차장 → 인수산장 → 백운산장(약 30분) → 백운대 슬랩(약 5분)',
    src: B('1-120'),
  },
  'bukhan-nojeok': {
    descent: '정상 오른쪽으로 걸어서 하산',
    protection: '형제 루트는 확보물 노후',
    src: B('1-115', '1-116'),
  },
  ulsanbawi: { descent: '정상부에서 후면으로 하강(문리대·88볼트 위쪽)', protection: '오른쪽 끝 루트들은 확보물이 없거나 낡음', src: B('1-1') },
  'seorak-janggun-jeokbyeok': { descent: '장군봉 정상부 두 곳에서 하강. 장군봉 릿지에 하강용 쌍볼트', src: B('1-5') },
  mireukjanggun: { descent: '등반 후 왼쪽 확보지점에서 하강(30m → 60m → 30m), 숲지대를 걸어 코락길 소나무에서 마지막 하강', src: B('1-7', '1-8') },
  'bk-1': { descent: '로프 2동으로 하강 가능', gear: '로프 2동', src: B('1-6') },
  'bk-29': { descent: '바위 옆 내려가는 길로 걸어서', gear: '짧은 볼트 루트(8~10m, 볼트 4~6개)', src: B('1-46', '1-47') },
  jobisan: { gear: '로프 60m 1동, 퀵드로 10개', rules: '취사·야영 금지, 식수 지참', src: B('2-53') },
  'jecheon-jakseongsan': { descent: '등반 후 로워오프. 오른쪽 작은 바위는 꼭대기에서 하강 후 오른쪽 길로', gear: '퀵드로 6개, 로프 1동 (루트 10~20m)', src: B('2-68', '2-69') },
  'bk-103': { descent: '바위 오른쪽으로 걸어서 (등산로 없음)', gear: '퀵드로 6개, 로프 1동', approach: '도로에서 50m(5분), 하루 종일 해가 듦', src: B('2-71') },
  'bk-104': { approach: '울바위 옆 자연매표소에서 도로를 따라 15분 내려가면 왼쪽 넓은 계곡, 옆에 철다리', src: B('2-72') },
  'bk-106': { descent: '바위 오른쪽 상단으로 걸어서', protection: '하나 루트 상단 크랙 구간은 확보물 노후', src: B('2-74') },
  'bk-105': { descent: '정상부 피톤에서 2회 하강, 또는 걸어서', src: B('2-73') },
  'bk-107': { descent: '하강하거나, 정상으로 올라 걸어서', src: B('2-75') },
  'bk-108': { descent: '기존 B 위쪽 나무에서 나무하강', gear: '모든 루트 3피치 — 캠, 퀵드로', src: B('2-76') },
  'bk-109': { descent: '정상부(오버2 위) 피톤에서 하강. 출발점은 위 능선에서 하강해서 접근', src: B('2-77') },
  'bk-76': { descent: '리지 중간 하강용 피톤 설치', protection: '크랙의 하켄 등이 노후되어 불안', src: B('2-26') },
  'bk-75': { descent: '정상 피톤 옆에서 하강', protection: '3피치는 확보물을 직접 설치, 오른쪽 트래버스 주의', src: B('2-25') },
  'bk-77': { descent: '정상 피톤에서 하강', src: B('2-27') },
  'bk-48': { gear: '퀵드로 5개, 로프 50m 1동 (15m 내외)', rules: '여객터미널 앞이라 관광객 피해 주의, 검은 암질이라 초크 사용 금지, 낙석 주의', src: B('1-73') },
  'bk-51': { protection: '확보물 없음 (미개척 해벽, 보트로 접근)', descent: '어미바위는 정상 향나무 하강', rules: '낙석 위험', src: B('1-76') },
  'bk-52': { descent: '정상 부근 하강 쌍볼트·피톤, 알파인 2피치에서 하강 가능. 왼쪽 끝은 걸어서 이동', src: B('1-77') },
  'bk-53': {
    protection: '볼트·하켄을 녹물 때문에 모두 제거 — 위에서 슬링·로프로 확보 후 톱로핑만 가능',
    approach: '장승포 연안부두~능포동 사이 해안도로 중간 노면 주차대(5대)에서 계단으로 해변까지 약 150m',
    alert: '사실상 폐쇄된 암장 — 볼트가 모두 제거됨 (톱로핑만 가능)',
    src: B('1-78'),
  },
  'bk-56': { descent: '상단 두 곳 하강 지점(한 곳은 쌍볼트)', src: B('1-82') },
  'bk-116': {
    alert: '책 발행 당시 등반금지 상태 — 가기 전에 지역 산악회(전주 바위오름)에 문의',
    approach: '마이산 남부주차장 → 호수 지나 표지판에서 능선으로 바로 오르면 오페라하우스',
    src: B('2-90', '2-91'),
  },
  'bk-115': { descent: '정상에서 암마이봉 방향 사면으로 걸어서', approach: '마이산 남부주차장 → 매표소 → 탑사 방면, 호수 지나서', src: B('2-89') },
  'bk-122': { descent: '사모곡 바위는 2피치 확보점에서 30m 하강, 그 오른쪽은 15m + 40m 하강 후 바위 오른쪽 아래로', src: B('2-98') },
  'bk-123': { descent: '바위 오른쪽 끝(일몰과 함께 쪽)으로 걸어서', src: B('2-99') },
  'bk-124': { descent: '흑범 옆에서 15m 하강, 팔각정 방향으로 하산', src: B('2-100') },
  'bk-129': { descent: '벽 위 내려가는 길로 걷거나 하강진입 지점에서 하강해 해벽 아래로 진입', approach: '주차장에서 해안 산책로를 따라', src: B('2-105') },
  'bk-22': { descent: '바위 꼭대기 중앙, 또는 오른쪽 철다리 옆에서 하강', src: B('1-37') },
  'bk-25': { descent: '왼쪽으로 걸어 내려가거나, 정상에서 나무로 하강', src: B('1-41') },
  'bk-30': { descent: '박쥐 왼쪽 꼭대기, 날개 5피치·울대 3피치 옆 하강 지점', src: B('1-52') },
  'bk-34': { descent: '정상 오른쪽 어깨에서 하강', src: B('1-56') },
  'bk-36': { descent: '오른쪽 위 나무하강. 동·남벽 왼쪽 끝은 걸어서 정상으로', gear: '크랙 구간 캠 1~2호', src: B('1-58') },
  'bk-44': { descent: '릿지 끝에서 능선 따라 30m 오른 뒤 오른쪽으로 50m 트래버스 → 한백암 하산로', src: B('1-68') },
  'bk-45': { descent: '중앙벽 한백암 하산로', src: B('1-68', '1-69') },
  'bk-64': { descent: '리지로 걸어서 내려가거나 하강 지점 여러 곳, 약수암 쪽으로 하산', src: B('1-128') },
  'bk-60': { descent: '꼭대기와 왼쪽 중간에 하강용 피톤', src: B('1-119') },
  'bk-seodaemun-ansan': { descent: '서면중앙벽 선물 옆 하강 지점·나무하강', src: B('1-129') },
  'bk-84': { descent: '후면 둘 암장 꼭대기 하강용 쌍볼트·큰 소나무', approach: '수암동 공영주차장(무료)에서 약 15분', src: B('2-39', '2-40') },
  'bk-81': { descent: '오른쪽 바위에 하늘길 6피치 하강지점(쌍볼트)', src: B('2-31') },
  'bk-90': { descent: '왼쪽 아래 학도암 방향으로 하산', src: B('2-47') },
  'bk-97': { descent: 'OK 아래 내려가는 길', src: B('2-62') },
  'bk-99': { descent: '바위 오른쪽(우벽 쪽)으로 걸어서', src: B('2-65') },
  'bk-113': { descent: '한밭 출발점 쪽 내려가는 길, 민들레 리지 첫 구간 끝 안부에서 하강 가능', src: B('2-87') },
  'bk-114': { descent: '능선 곳곳 하강점에서 로프 하강(어느 등반가의 꿈·세월이 가면·처음처럼 종료점 등)', src: B('2-88') },
  'bk-118': { descent: '하모니 2피치 옆 하강', gear: '퀵드로 13개, 로프 2동', src: B('2-93') },
  'bk-121': { descent: '바위 가운데 재연·신들의 트래버스 출발점 부근으로', approach: '부안에서 용화마을(하서면 석상리)까지 차로 20분', src: B('2-97') },
  'bk-126': { descent: '용바위를 돌아서 내려가는 길', approach: '구례역 앞 도로에서 용서마을 방향, 제방 공터 또는 제각 부근 주차', src: B('2-102') },
  'seonun-tugubawi': { descent: '김유 루트 쪽 바위 끝으로 걸어서', src: B('2-80') },
  'seonun-sokbawi': { descent: 'A구역과 B구역 사이 바위 아래로', src: B('2-82') },
  'bk-112': { descent: '바위 왼쪽 끝으로 걸어서', src: B('2-83') },
  'daedun-yongmungol': { rules: '책바위 위 리지 출발점(전망대 부근)은 철망으로 통제, 돼지바위 쪽은 리지 등반 가능', src: B('2-86') },
  'bk-24': { descent: '바위 왼쪽으로 걸어서', src: B('1-40') },
  'bk-32': { descent: '북면 왼쪽·서남면 오른쪽으로, 서남면 꼭대기는 걸어서', src: B('1-54') },
  'bk-65': { descent: '왼쪽 제2전망대 또는 오른쪽 안양예술공원 방향 하산로', src: B('1-131') },
  'bk-95': { approach: '조령산휴게소(신풍리) 절골 표지판 → 기도원·기수련원 → 상암사 방향 → 중암 거쳐 야영장 옆. 승용차는 기도원 부근 주차', src: B('2-60') },
  'bk-38': { approach: '삼랑진역 → 원동역 쪽 약 1km 철도 건널목, 낙동강 쪽 작원마을 앞 공터 주차 → 30~40분', src: B('1-60') },
  'bk-10': { approach: '화천-춘천 도로변 의암댐식당 옆 주차, 도로 바로 위(50m)', src: B('1-22') },
  'bk-101': { approach: '우벽 앞 제방도로 끝 주차, 백석1교에서 약 100m', src: B('2-67') },
  'bk-119': { approach: '도로에서 1분, 고가도로 아래(신리 마을 옆 주차)', src: B('2-94') },
}

/** 국립공원 안 암장 — 통제 구간·공지는 공단 누리집에서 */
const PARK: [RegExp, string][] = [
  [/북한산|도봉산|인수봉|선인봉|백운대|노적봉|숨은벽|염초봉|우이암|오봉/, '북한산국립공원'],
  [/설악/, '설악산국립공원'],
  [/월출산/, '월출산국립공원'],
  [/무등산/, '무등산국립공원'],
  [/화양|속리산/, '속리산국립공원'],
  [/지리산/, '지리산국립공원'],
  [/월악산/, '월악산국립공원'],
]


/**
 * 인터넷 조사로 채운 가는 길·주차 (책에 없거나 바뀐 것). 원문은 출처로 남기고 사실만 요약한다.
 * approach·parking 은 암장에 값이 없을 때만 넣는다.
 */
type WebInfo = { approach?: string; parking?: string; descent?: string; gear?: string; protection?: string; rules?: string; alert?: string; src: Omit<Source, 'permission'>[] }
const ONUL = (id: string, title: string, date: string) => ({ kind: 'blog' as const, title, url: `https://m.blog.naver.com/onulbawi/${id}`, author: '오늘바위', date, note: '주차·어프로치 정리' })
const WEB: Record<string, WebInfo> = {
  'bk-62': {
    parking: '북한산생태공원 A 공영주차장 (은평구 불광동 630-4, 십여 대 — 자리가 적어 대중교통 권장, 3호선·6호선 불광역에서 걸어서 접근 가능)',
    approach: '주차장 앞 카페 건물 오른쪽 시멘트 비탈길로 약 20분 올라 등산로를 만나면 오른쪽으로 조금 내려가 암장 (총 20~25분). B 주차장 쪽 족두리봉 우회길은 1시간 가까이 걸리니 피할 것',
    src: [
      { kind: 'blog', title: '수리봉 암장 어프로치 (주차·들머리)', url: 'https://m.blog.naver.com/zhfal68/223619960306', author: 'zhfal68', date: '2024-10', note: '주차장·들머리·소요 시간, 개념도 컬러 사진' },
      { kind: 'blog', title: '9월 북한산 수리봉 암장', url: 'https://m.blog.naver.com/aimhigh777_/224420454711', author: 'aimhigh777_', date: '2025-09', note: '어프로치 22분 기록' },
      { kind: 'blog', title: '슬랩의 성지 수리봉', url: 'https://m.blog.naver.com/mylifeisforever/223712603822', author: 'mylifeisforever', date: '2024-12', note: '불광역 → 북한산 생태공원 → 족두리봉 방향 들머리' },
    ],
  },
  'bk-90': {
    parking: '학도암(노원구 중계로14다길 89) 앞 공터 — 평일만 가능, 주말은 노원침례교회(중계로14다길 79) 부근 공터. 둘 다 자리가 적음',
    approach: '학도암 오른쪽 길로 올라 이정표에서 왼쪽 등산로 → 볼더 바위 지나 넓은 공터에서 왼쪽 길 → 오른쪽에 암장 표지판 (10~15분, 나무에 흰 띠 표시)',
    src: [
      ONUL('224332032514', '불암산 학도암 한성대암장 슬랩등반 개념도 어프로치', '2025'),
      { kind: 'blog', title: '불암산 학도암 한성대암장 주차 및 어프로치', url: 'https://m.blog.naver.com/kyutang87/224238638751', author: 'kyutang87', date: '2025', note: '주말 주차 불가·임시 주차 공터' },
    ],
  },
  'bk-67': {
    parking: '삼막사 노상 공영주차장 (1일 6,000원, 화장실은 주차장)',
    approach: '주차장에서 삼막사 방향 도로 왼쪽 반사경 아래로 내려가 계곡 건넘 → 왼쪽 펜스 낀 샛길 → 다시 계곡 건너 오른쪽 완만한 길 (짧음, 남향)',
    src: [ONUL('224379193410', '안양 삼성산 숨은암장 가는법 개념도 어프로치', '2025')],
  },
  'bk-68': {
    parking: '안양예술공원 공영주차장',
    approach: '주차장에서 생태예술공원 방향 산길 → 명상의 숲 이정표 지나 삼막사 이정표 갈림길에서 오른쪽 → 핑크 리본 부근에서 왼쪽으로 빠져 오르면 용암장 (약 30분)',
    src: [ONUL('224400409027', '안양 삼성산 용암장 등반정보 개념도', '2025'), ONUL('224437765263', '안양 삼성산 용암장 개념도 어프로치', '2025')],
  },
  'bk-seodaemun-ansan': {
    approach: '3호선 무악재역 3번 출구 → 무악재 방향 3분, 오른쪽 골목으로 안산 쪽 콘크리트 길 → 왼쪽 계단 등산로 → 갈림길 오른쪽 → 약수터 지나 정자 옆 샛길 (대중교통 권장)',
    src: [{ kind: 'blog', title: '안산 암장 가는길 어프로치', url: 'https://m.blog.naver.com/alsgh5015/222646598326', author: 'alsgh5015', date: '2022-02', note: '무악재역에서 가는 길' }],
  },
  seoninbong: {
    parking: '도봉산 공영주차장 (08:00 개장, 10분당 170원) — 도봉산역에서 걸어도 됨',
    src: [ONUL('224480077615', '도봉산 공영 주차장과 석굴암 방향 선인봉 어프로치', '2025')],
  },
  'daedun-yongmungol': {
    parking: '대둔산 집단시설지구에서 대전 방향으로 약 300m 오른쪽 도로변 주차장 → 대전 쪽으로 50m 가다 왼쪽 용문골 등산로',
    descent: '대부분 루트를 따라 바로 하강',
    gear: '로프 2동, 대부분 퀵드로만으로 충분(크랙 구간 일부 프렌드). 식수는 용문골 암자(신선암)에서',
    protection: '노후 볼트는 대전산악연맹 구조대가 전체 보수 (2014년 기사 기준)',
    src: [{ kind: 'blog', title: '대둔산 용문골 암장 (월간 산 기사 발췌)', url: 'https://m.blog.naver.com/musemuse70/220213729746', author: 'musemuse70', date: '2014-12', note: '주차·접근 거리·장비·하강' }],
  },
  'seonun-sokbawi': {
    parking: '선운산도립공원 공영주차장(넓음) — 주차장에서 속살바위까지 40~50분(평지 35분 + 오르막 10분)',
    src: [{ kind: 'blog', title: '선운산 속살바위 투구바위 주차 어프로치 정보', url: 'https://m.blog.naver.com/heei407/223452164697', author: 'heei407', date: '2024-05', note: '주차장·구간별 소요 시간' }],
  },
  'seonun-tugubawi': {
    parking: '선운산도립공원 공영주차장 — 속살바위를 거쳐 약 50분',
    src: [{ kind: 'blog', title: '선운산 속살바위 투구바위 주차 어프로치 정보', url: 'https://m.blog.naver.com/heei407/223452164697', author: 'heei407', date: '2024-05', note: '주차장·구간별 소요 시간' }],
  },
}

/** 블로그 조사 묶음 (webInfo.json): src 는 [제목, 주소, 글쓴이, 날짜, 메모] */
type RawWebInfo = Omit<WebInfo, 'src'> & { src: [string, string, string, string, string][] }
for (const [id, w] of Object.entries(webInfo as unknown as Record<string, RawWebInfo>)) {
  WEB[id] ??= { ...w, src: w.src.map(([title, url, author, date, note]) => ({ kind: 'blog' as const, title, url, author, date, note })) }
}

function withWeb(c: Crag): Crag {
  const w = WEB[c.id]
  if (!w) return c
  const sources = [...c.sources, ...w.src.filter((s) => !c.sources.some((o) => o.url === s.url)).map((s) => ({ ...s, permission: 'reference' as const }))]
  const extra: Partial<FieldInfo> = {}
  for (const k of ['descent', 'gear', 'protection', 'rules', 'alert'] as const) if (w[k] && !c.field?.[k]) extra[k] = w[k]
  const field = Object.keys(extra).length ? { ...(c.field ?? { src: [] }), ...extra, src: [...(c.field?.src ?? []), ...w.src.map((s) => `${s.author} 블로그`)] } : c.field
  return { ...c, approach: c.approach ?? w.approach, parking: c.parking ?? w.parking, sources, field }
}

export function withFieldInfo(crags: Crag[]): Crag[] {
  return crags.map(withWeb).map((c) => {
    const own = INFO[c.id]
    const text = `${c.name} ${c.address} ${c.group ?? ''}`
    let park = PARK.find(([re]) => re.test(text))?.[1]
    if (!park && /계룡산/.test(text) && c.region === '충청') park = '계룡산국립공원'
    if (!own && !park) return c.field?.alert ? { ...c, cautions: [c.field.alert, ...(c.cautions ?? [])] } : c
    const field: FieldInfo = { ...c.field, ...own, src: [...(c.field?.src ?? []), ...(own?.src ?? [])] }
    if (park) field.park = park
    if (field.approach && c.approach) delete field.approach
    const cautions = field.alert ? [field.alert, ...(c.cautions ?? [])] : c.cautions
    return { ...c, field, cautions }
  })
}
