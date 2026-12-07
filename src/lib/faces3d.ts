/**
 * 3D 보기 설정.
 * - terrain: public/ 아래 지형 격자(JSON). Copernicus DEM GLO-30 에서 잘라 낸 것 (scratchpad 작업, 원점 = 바위 정상)
 * - summit: 바위 정상의 실제 해발(m). 30m 지형은 뾰족한 바위를 뭉개므로 바위는 따로 세운다
 * - footR: 정상에서 바위 기슭까지 대략의 수평 거리(m)
 * - faces: 섹터(벽 그림 한 장)를 바위의 어느 방위·높이에 감쌀지.
 *   az: 면이 바라보는 방위(북 0°, 동 90°), w: 좌우 폭(도), h0·h1: 그림 아래·위가 닿는 높이(0 기슭 ~ 1 정상).
 *   그림의 왼쪽(u=0)은 그 면을 바라보는 사람 기준 왼쪽 = 방위가 큰 쪽.
 * - peaks: 이름표를 붙일 주변 봉우리 (위도, 경도, 해발)
 */
export interface Face3D {
  az: number
  w: number
  h0: number
  h1: number
  label: string
}

export interface View3D {
  terrain: string
  summit: number
  footR: number
  /** 바위 모양: 밑면이 길쭉한 방향(axis, 도)과 정도(elong), 가장 가파른 면의 방위(steepAz), 돌출 바위 [방위, 높이 0~1, 크기] */
  shape: { axis: number; elong: number; steepAz: number; bump?: [number, number, number] }
  faces: Record<string, Face3D>
  peaks: [name: string, lat: number, lng: number, ele: number][]
  credit: string
}

export const VIEWS_3D: Record<string, View3D> = {
  // 인수봉: 동면 ①~④는 남→북 순서, 남면 ②(거룡~청맥)이 동쪽, ①(알핀로제스~)이 서쪽
  insubong: {
    terrain: 'terrain/insubong.json',
    summit: 811.1,
    footR: 125,
    shape: { axis: 15, elong: 0.12, steepAz: 70, bump: [56, 0.86, 0.11] }, // 귀바위
    faces: {
      'insubong-photo-s0': { az: 28, w: 22, h0: 0.08, h1: 0.93, label: '구조대' },
      east: { az: 62, w: 44, h0: 0.04, h1: 0.99, label: '동면 취나드 벽' },
      oasis: { az: 96, w: 24, h0: 0.14, h1: 0.97, label: '오아시스' },
      'east-left': { az: 120, w: 24, h0: 0.1, h1: 0.9, label: '동면 ①' },
      southeast: { az: 148, w: 32, h0: 0.03, h1: 0.97, label: '남동면' },
      south2: { az: 178, w: 28, h0: 0.05, h1: 0.95, label: '남면 ②' },
      south: { az: 206, w: 28, h0: 0.05, h1: 0.92, label: '남면 ①' },
      west: { az: 238, w: 36, h0: 0.06, h1: 0.97, label: '서면 ①' },
      west2: { az: 274, w: 36, h0: 0.1, h1: 0.95, label: '서면 ②' },
    },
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
  peaks: [
    ['자운봉 740m', 37.69972, 127.015, 740],
    ['만장봉 718m', 37.69861, 127.015, 718],
  ],
  credit: '지형: Copernicus DEM GLO-30 (© DLR e.V. 2010–2014, © Airbus Defence and Space 2014–2018, Copernicus·ESA 제공) · 정상 위치: OpenStreetMap · 자운봉·만장봉 위치는 지형에서 읽은 대략값',
}

export const has3D = (cragId: string) => !!VIEWS_3D[cragId]
