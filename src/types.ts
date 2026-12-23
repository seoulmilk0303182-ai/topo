/** 정규화 좌표: 0~1 (개념도 이미지 폭/높이 기준 비율) */
export type Point = [number, number]

export type RouteType = 'sport' | 'trad' | 'multipitch' | 'boulder' | 'mixed'

export interface Pitch {
  /** YDS 또는 '인공'(A0 등 인공등반) */
  grade: string
  lengthM?: number
  bolts?: number
  /** 볼트 외 필요 장비 (예: '캠 4개') */
  gear?: string
  notes?: string
}

/** 출처끼리 값이 다를 때 각 값과 그 값을 적은 출처 */
export interface Variant {
  /** 예: '2피치 난이도', '길이', '개척자' */
  label: string
  values: { value: string; sources: string[] }[]
}

export type CheckStatus =
  /** 2개 이상 독립 출처가 일치 */
  | 'confirmed'
  /** 출처끼리 다른 값이 있음 → variants 참고 */
  | 'conflict'
  /** 출처 1개뿐 */
  | 'single'

export interface RouteCheck {
  status: CheckStatus
  variants?: Variant[]
  note?: string
}

export interface Route {
  id: string
  /** 개념도에 표시되는 번호 */
  number: number
  name: string
  /** YDS 표기 (예: "5.10a", "5.11c/d"). 볼더는 V 표기. 멀티피치는 가장 어려운 피치 */
  grade: string
  type: RouteType
  lengthM?: number
  bolts?: number
  /** 루트 전체에 필요한 장비 (예: '퀵드로 12개, 캠 0.3~3호') */
  gear?: string
  firstAscent?: string
  notes?: string
  /** 멀티피치: 피치별 정보 (피치마다 난이도가 다름) */
  pitches?: Pitch[]
  /** 이 루트 정보의 근거가 된 출처 id (Crag.sources[].id) */
  sources?: string[]
  /** 교차 확인 결과 */
  check?: RouteCheck
  /** 이 루트의 하강 방법 (예: '완등점 쌍볼트에서 로워다운') */
  descent?: string
  /** 출발점 찾는 단서 (예: '이름표 있음', '큰 소나무 오른쪽') */
  start?: string
}

export interface TopoLine {
  routeId: string
  points: Point[]
  /** 마지막 점에 확보점(앵커) 표시 여부. 기본 true */
  anchor?: boolean
  /** 멀티피치 중간 확보점이 있는 점의 인덱스 */
  belays?: number[]
}

export interface Topo {
  /**
   * 배경 이미지 경로. 직접 촬영했거나 사용 허락을 받은 사진만 사용.
   * 비어 있으면 도식(schematic) 배경으로 그림.
   */
  image?: string
  /** 이미지 원본 비율 (width / height) */
  aspect: number
  lines: TopoLine[]
  /** 같은 벽의 다른 루트 — 위치 감을 주는 옅은 회색 선 (번호 없음) */
  context?: Point[][]
}

export interface Sector {
  id: string
  name: string
  description?: string
  topo?: Topo
  routes: Route[]
}

export type SourcePermission =
  /** 작성자에게 사용 허락을 받음 */
  | 'granted'
  /** 사실 정보만 참고하고 링크로 출처 표기 */
  | 'reference'
  /** 직접 답사·등반으로 확인 */
  | 'original'

export type SourceKind = 'board' | 'blog' | 'cafe' | 'community' | 'wiki' | 'guidebook' | 'web' | 'field'

export interface Source {
  /** 루트에서 참조하는 짧은 id (예: 'board', 'blog2007') */
  id?: string
  kind?: SourceKind
  title: string
  url?: string
  author?: string
  permission: SourcePermission
  accessedAt?: string
  /** 글 작성일/촬영일 (자료가 얼마나 최신인지 판단용) */
  date?: string
  /** 이 출처에서 무엇을 참고했는지 */
  note?: string
}

/** 현장 정보 (암장 페이지에서 접어 두는 칸) */
export interface FieldInfo {
  /** 하강·하산 */
  descent?: string
  /** 필요 장비 */
  gear?: string
  /** 볼트·확보물 상태 */
  protection?: string
  /** 이용 규칙·제한 */
  rules?: string
  /** 가는 길 (암장에 approach 가 없을 때만) */
  approach?: string
  /** 등반 금지·폐쇄 등 꼭 봐야 하는 것 → 주의사항 칸에도 보임 */
  alert?: string
  /** 국립공원 이름 (통제 구간·공지 확인 안내) */
  park?: string
  /** 근거 */
  src: string[]
}

export interface Crag {
  id: string
  name: string
  /** 광역 지역 (예: "서울·경기") */
  region: string
  /** 묶음 이름 (예: "설악산"). 없으면 이름·주소에서 자동으로 정한다 */
  group?: string
  address: string
  /** near: 핀이 실제로 가리키는 것 (예: '의암댐'). places.ts */
  location: { lat: number; lng: number; approximate?: boolean; near?: string }
  rockType?: string
  styles: RouteType[]
  description: string
  approach?: string
  parking?: string
  cautions?: string[]
  field?: FieldInfo
  /** 길 안내: 내비에 넣을 주차장 이름·주소 (좌표를 알면 lat/lng) */
  nav?: { q: string; lat?: number; lng?: number }
  /** 벽 앞에서 루트 찾는 법 (예: '바위에 이름표 · 번호는 왼쪽부터') */
  find?: string
  sectors: Sector[]
  sources: Source[]
  /** 데모용 가상 데이터 여부 */
  demo?: boolean
  /** 데이터 마지막 확인일 (YYYY-MM-DD) */
  updatedAt: string
}
