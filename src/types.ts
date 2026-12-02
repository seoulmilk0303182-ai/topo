/** 정규화 좌표: 0~1 (개념도 이미지 폭/높이 기준 비율) */
export type Point = [number, number]

export type RouteType = 'sport' | 'trad' | 'multipitch' | 'boulder' | 'mixed'

export interface Route {
  id: string
  /** 개념도에 표시되는 번호 */
  number: number
  name: string
  /** YDS 표기 (예: "5.10a", "5.11c/d"). 볼더는 V 표기 */
  grade: string
  type: RouteType
  lengthM?: number
  bolts?: number
  pitches?: number
  firstAscent?: string
  notes?: string
}

export interface TopoLine {
  routeId: string
  points: Point[]
  /** 마지막 점에 확보점(앵커) 표시 여부. 기본 true */
  anchor?: boolean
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

export interface Source {
  title: string
  url?: string
  author?: string
  permission: SourcePermission
  accessedAt?: string
}

export interface Crag {
  id: string
  name: string
  /** 광역 지역 (예: "서울·경기") */
  region: string
  address: string
  location: { lat: number; lng: number; approximate?: boolean }
  rockType?: string
  styles: RouteType[]
  description: string
  approach?: string
  parking?: string
  cautions?: string[]
  sectors: Sector[]
  sources: Source[]
  /** 데모용 가상 데이터 여부 */
  demo?: boolean
  /** 데이터 마지막 확인일 (YYYY-MM-DD) */
  updatedAt: string
}
