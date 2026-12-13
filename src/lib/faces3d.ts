/**
 * 3D 보기 설정.
 * - terrain: public/ 아래 지형 격자(JSON). 원점 = 지형 JSON 의 summit(위도, 경도). x 동쪽·z 남쪽 m
 *   (30m: Copernicus DEM GLO-30 을 잘라 낸 것, 5m: 수치지형도 등고선으로 만든 것 — scripts/topo/terrain_*.py)
 * - rocks: 한 장면에 세우는 바위들. 바위마다
 *   - at: 바위 정상의 위도·경도 (없으면 지형 원점)
 *   - summit: 정상의 실제 해발(m). 30m 지형은 뾰족한 바위를 뭉개므로 바위는 따로 세운다
 *   - footR: 정상에서 바위 기슭까지 대략의 수평 거리(m)
 *   - faces: 섹터(벽 그림 한 장)를 바위의 어느 방위·높이에 감쌀지.
 *     az: 면이 바라보는 방위(북 0°, 동 90°), w: 좌우 폭(도), h0·h1: 그림 아래·위가 닿는 높이(0 기슭 ~ 1 정상).
 *     그림의 왼쪽(u=0)은 그 면을 바라보는 사람 기준 왼쪽 = 방위가 큰 쪽.
 *     label 이 같은 면은 단추 하나로 묶는다 (같은 벽을 그린 그림이 여러 장일 때)
 * - peaks: 이름표를 붙일 주변 봉우리 (위도, 경도, 해발)
 * - map: 5m 지형의 바탕 지도 축척 (설명 글에 씀)
 */
export interface Face3D {
  az: number
  w: number
  h0: number
  h1: number
  label: string
  /** 이 면 밑동(벽이 끝나는 곳)의 해발 m. 정상부가 평평하거나 중간에 턱이 있는 바위는 자동으로 찾으면 정상 가까이를 밑동으로 잡으므로 직접 준다 */
  foot?: number
}

export interface Rock3D {
  name: string
  at?: [lat: number, lng: number]
  summit: number
  footR: number
  /** 바위 모양: 밑면이 길쭉한 방향(axis, 도)과 정도(elong), 가장 가파른 면의 방위(steepAz), 돌출 바위 [방위, 높이 0~1, 크기] */
  shape: {
    axis: number
    elong: number
    steepAz: number
    bump?: [number, number, number]
  }
  faces: Record<string, Face3D>
}

export interface View3D {
  terrain: string
  rocks: Rock3D[]
  peaks: [name: string, lat: number, lng: number, ele: number][]
  credit: string
  map?: string
  /** 처음 카메라가 서는 방위 (기본 100°, 동쪽) */
  startAz?: number
}

export const VIEWS_3D: Record<string, View3D> = {
  // 인수봉: 동면 ①~④는 남→북 순서, 남면 ②(거룡~청맥)이 동쪽, ①(알핀로제스~)이 서쪽
  insubong: {
    terrain: 'terrain/insubong.json',
    map: '1:1000',
    rocks: [
      {
        name: '인수봉',
        summit: 811.1,
        footR: 125,
        shape: { axis: 15, elong: 0.12, steepAz: 70, bump: [56, 0.86, 0.11] }, // 귀바위
        faces: {
          'insubong-photo-s0': {
            az: 28,
            w: 22,
            h0: 0.08,
            h1: 0.93,
            label: '구조대',
          },
          east: { az: 62, w: 44, h0: 0.04, h1: 0.99, label: '동면 취나드 벽' },
          oasis: { az: 96, w: 24, h0: 0.14, h1: 0.97, label: '오아시스' },
          'east-left': { az: 120, w: 24, h0: 0.1, h1: 0.9, label: '동면 ①' },
          southeast: { az: 148, w: 32, h0: 0.03, h1: 0.97, label: '남동면' },
          south2: { az: 178, w: 28, h0: 0.05, h1: 0.95, label: '남면 ②' },
          south: { az: 206, w: 28, h0: 0.05, h1: 0.92, label: '남면 ①' },
          west: { az: 238, w: 36, h0: 0.06, h1: 0.97, label: '서면 ①' },
          west2: { az: 274, w: 36, h0: 0.1, h1: 0.95, label: '서면 ②' },
        },
      },
    ],
    peaks: [
      ['백운대 836m', 37.6589, 126.9778, 836],
      ['만경대 799m', 37.6564, 126.9797, 799],
    ],
    credit:
      '지형: 국토지리정보원 1:1000 수치지형도(2024) 등고선·표고점·산길 · 바위·숲 구분: 산림청 1:5000 임상도, Copernicus Sentinel-2 (2025-07-10) 위성영상 · 도엽 밖 가장자리: Copernicus DEM GLO-30 (© DLR e.V. 2010–2014, © Airbus Defence and Space 2014–2018, Copernicus·ESA 제공)',
  },
}

VIEWS_3D.seoninbong = {
  // 선인봉: 동쪽을 바라보는 남북으로 긴 큰 벽. 동면 ①~⑦은 남→북, 남면 ①(양지·남측)이 서쪽
  terrain: 'terrain/seoninbong.json',
  rocks: [
    {
      name: '선인봉',
      summit: 708,
      footR: 130,
      shape: { axis: 5, elong: 0.42, steepAz: 95 },
      faces: {
        south1: { az: 208, w: 30, h0: 0.08, h1: 0.92, label: '남면 ①' },
        south2: { az: 176, w: 28, h0: 0.06, h1: 0.94, label: '남면 ②' },
        east1: { az: 146, w: 18, h0: 0.05, h1: 0.95, label: '동면 ①' },
        east2: { az: 128, w: 18, h0: 0.04, h1: 0.97, label: '동면 ②' },
        east3: { az: 111, w: 16, h0: 0.04, h1: 0.97, label: '동면 ③' },
        east4: { az: 96, w: 14, h0: 0.05, h1: 0.95, label: '동면 ④' },
        east5: { az: 77, w: 22, h0: 0.05, h1: 0.95, label: '동면 ⑤' },
        east6: { az: 58, w: 14, h0: 0.08, h1: 0.92, label: '동면 ⑥' },
        east7: { az: 41, w: 18, h0: 0.1, h1: 0.9, label: '동면 ⑦' },
      },
    },
  ],
  peaks: [
    ['자운봉 740m', 37.69972, 127.015, 740],
    ['만장봉 718m', 37.69861, 127.015, 718],
  ],
  credit:
    '지형: Copernicus DEM GLO-30 (© DLR e.V. 2010–2014, © Airbus Defence and Space 2014–2018, Copernicus·ESA 제공) · 정상 위치: OpenStreetMap · 자운봉·만장봉 위치는 지형에서 읽은 대략값',
}

export const has3D = (cragId: string) => !!VIEWS_3D[cragId]
/** 이 섹터(벽 그림)가 3D 보기에 붙어 있나 */
export const sectorIn3D = (cragId: string, sectorId: string) => !!VIEWS_3D[cragId]?.rocks.some((r) => r.faces[sectorId])

VIEWS_3D['bukhan-baegun-nojeok'] = {
  // 백운대·노적봉: 인수봉 지형과 같은 1:1000 수치지형도로 두 바위 가운데를 원점으로 새로 만든 5m 지형.
  // 백운대 슬랩 그림(bk1-120)은 일반등산로(위문 쪽)가 왼쪽, 숨은벽이 오른쪽 → 인수봉 쪽 동면.
  // 남서면(신동엽·김개남장군·녹두장군)은 구파발 쪽에서 붙고 위문·백운산장이 오른쪽.
  // 노적봉 서면 ①(bk1-116)의 왼쪽 끝 광클사랑에서 서면 ②(bk1-115)가 이어지고, 오른쪽 끝 '님은 먼 곳에'가 남서면.
  terrain: 'terrain/baegun.json',
  map: '1:1000',
  startAz: 230,
  rocks: [
    {
      name: '백운대',
      at: [37.65866, 126.978],
      summit: 836,
      footR: 160,
      shape: { axis: 0, elong: 0.1, steepAz: 200 },
      faces: {
        'book1-120': { az: 70, w: 50, h0: 0.05, h1: 0.95, foot: 705, label: '동면 (백운대 슬랩)' },
        'book1-126': { az: 178, w: 30, h0: 0.12, h1: 0.92, foot: 625, label: '남벽' },
        'book1-124': { az: 222, w: 34, h0: 0.04, h1: 0.97, foot: 565, label: '남서면' },
        'book1-125': { az: 222, w: 34, h0: 0.04, h1: 0.97, foot: 565, label: '남서면' },
        'book1-127': { az: 214, w: 22, h0: 0.04, h1: 0.6, foot: 565, label: '남서면' },
        baegun: { az: 214, w: 22, h0: 0.04, h1: 0.97, foot: 565, label: '남서면' },
      },
    },
    {
      name: '노적봉',
      at: [37.65352, 126.97734],
      summit: 716,
      footR: 150,
      shape: { axis: 0, elong: 0.1, steepAz: 230 },
      faces: {
        'book1-115': { az: 280, w: 30, h0: 0.05, h1: 0.8, foot: 575, label: '서면 ②' },
        'book1-116': { az: 242, w: 40, h0: 0.04, h1: 0.96, foot: 535, label: '서면 ①' },
        nojeok: { az: 226, w: 18, h0: 0.04, h1: 0.96, foot: 515, label: '남서면' },
        'book1-117': { az: 188, w: 40, h0: 0.04, h1: 0.96, foot: 530, label: '남면' },
      },
    },
  ],
  peaks: [
    ['인수봉 811m', 37.660212, 126.980178, 811],
    ['만경대 799m', 37.6564, 126.9797, 799],
  ],
  credit:
    '지형: 국토지리정보원 1:1000 수치지형도(2024) 등고선·표고점·산길 · 바위·숲 구분: 산림청 1:5000 임상도, Copernicus Sentinel-2 (2025-07-10) 위성영상 · 도엽 밖 가장자리: Copernicus DEM GLO-30 (© DLR e.V. 2010–2014, © Airbus Defence and Space 2014–2018, Copernicus·ESA 제공)',
}
