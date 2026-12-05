/**
 * 3D 보기용 면 배치. 섹터(벽 그림 한 장)를 바위의 어느 방위·높이에 감쌀지 정한다.
 * az: 면이 바라보는 방위(북 0°, 동 90°), w: 좌우 폭(도), h0·h1: 그림 아래·위가 닿는 높이(0 바닥 ~ 1 정상)
 * 그림의 왼쪽(u=0)은 그 면을 바라보는 사람 기준 왼쪽 = 방위가 큰 쪽.
 */
export interface Face3D {
  az: number
  w: number
  h0: number
  h1: number
  label: string
}

export const FACES_3D: Record<string, Record<string, Face3D>> = {
  // 인수봉: 동면 ①~④는 남→북 순서, 남면 ②(거룡~청맥)이 동쪽, ①(알핀로제스~)이 서쪽
  insubong: {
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
}

export const has3D = (cragId: string) => !!FACES_3D[cragId]
