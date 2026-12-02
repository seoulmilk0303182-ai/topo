import type { Crag } from '../types'

/**
 * 암장 데이터.
 *
 * ⚠️ 데이터 원칙
 *  - 블로그/카페의 개념도 "이미지"는 저작물이므로 그대로 가져오지 않는다.
 *  - 루트명·난이도·길이·볼트 수 등 사실 정보만 참고하고, 개념도는 이 사이트
 *    형식(TopoLine 좌표)으로 새로 그린다. 참고한 글은 sources에 링크로 남긴다.
 *  - 배경 사진은 직접 촬영했거나 촬영자에게 허락받은 것만 사용한다.
 *  - 좌표에 approximate: true가 붙은 곳은 현장 확인 전의 대략 위치다.
 */
export const crags: Crag[] = [
  {
    id: 'demo',
    name: '데모 암장 (예시)',
    region: '샘플',
    address: '가상의 암장 — 개념도 표시 방식을 보여주기 위한 샘플',
    location: { lat: 36.5, lng: 127.8, approximate: true },
    rockType: '화강암(가상)',
    styles: ['sport', 'trad'],
    description:
      '루트 번호를 누르거나 개념도의 선을 누르면 해당 루트가 강조됩니다. 실제 암장 데이터는 개념도 편집기로 만들어 추가하세요. 이 암장의 루트는 모두 가상입니다.',
    approach: '주차장에서 도보 약 15분 (예시)',
    parking: '입구 공영주차장 (예시)',
    cautions: ['우천 후 바위가 젖어 있으면 등반 금지', '낙석 주의 — 헬멧 착용'],
    demo: true,
    updatedAt: '2026-12-02',
    sources: [{ title: '이 사이트에서 작성한 예시 데이터', permission: 'original' }],
    sectors: [
      {
        id: 'main-wall',
        name: '메인 월',
        description: '오후에 그늘이 지는 남서향 벽 (예시)',
        topo: {
          image: 'topos/demo-wall.svg',
          aspect: 4 / 3,
          lines: [
            { routeId: 'd1', points: [[0.17, 0.9], [0.16, 0.75], [0.15, 0.63], [0.17, 0.5], [0.2, 0.38]] },
            { routeId: 'd2', points: [[0.27, 0.9], [0.27, 0.75], [0.25, 0.62], [0.27, 0.45], [0.29, 0.3], [0.3, 0.2]] },
            { routeId: 'd3', points: [[0.36, 0.9], [0.355, 0.72], [0.35, 0.58], [0.345, 0.42], [0.37, 0.27], [0.38, 0.16]] },
            { routeId: 'd4', points: [[0.42, 0.9], [0.43, 0.73], [0.41, 0.58], [0.385, 0.45], [0.375, 0.3], [0.38, 0.12]], anchor: true },
            { routeId: 'd5', points: [[0.5, 0.9], [0.5, 0.74], [0.49, 0.6], [0.48, 0.47], [0.46, 0.3], [0.46, 0.14]] },
            { routeId: 'd6', points: [[0.58, 0.9], [0.58, 0.72], [0.56, 0.56], [0.57, 0.4], [0.58, 0.25], [0.58, 0.12]] },
            { routeId: 'd7', points: [[0.64, 0.9], [0.63, 0.74], [0.62, 0.6], [0.6, 0.47], [0.6, 0.41], [0.58, 0.36], [0.56, 0.22]] },
            { routeId: 'd8', points: [[0.71, 0.9], [0.7, 0.73], [0.68, 0.58], [0.67, 0.43], [0.66, 0.34], [0.64, 0.28], [0.63, 0.2]] },
          ],
        },
        routes: [
          { id: 'd1', number: 1, name: '첫걸음', grade: '5.8', type: 'sport', lengthM: 14, bolts: 6 },
          { id: 'd2', number: 2, name: '봄바람', grade: '5.9', type: 'sport', lengthM: 18, bolts: 7 },
          { id: 'd3', number: 3, name: '선반 위의 고양이', grade: '5.10a', type: 'sport', lengthM: 20, bolts: 8 },
          { id: 'd4', number: 4, name: '긴 크랙', grade: '5.9', type: 'trad', lengthM: 24, notes: '캠 0.5~3호 (예시)' },
          { id: 'd5', number: 5, name: '회색 슬랩', grade: '5.10c', type: 'sport', lengthM: 22, bolts: 9 },
          { id: 'd6', number: 6, name: '중앙 직상', grade: '5.11b', type: 'sport', lengthM: 23, bolts: 10 },
          { id: 'd7', number: 7, name: '처마 밑', grade: '5.12a', type: 'sport', lengthM: 21, bolts: 10, notes: '오버행 구간 크럭스 (예시)' },
          { id: 'd8', number: 8, name: '지붕 넘기', grade: '5.12c', type: 'sport', lengthM: 22, bolts: 11 },
        ],
      },
      {
        id: 'right-wall',
        name: '오른쪽 벽',
        description: '사진 없이 도식으로만 그린 개념도 예시',
        topo: {
          aspect: 3 / 4,
          lines: [
            { routeId: 'r1', points: [[0.25, 0.94], [0.24, 0.7], [0.27, 0.45], [0.25, 0.18]] },
            { routeId: 'r2', points: [[0.5, 0.94], [0.52, 0.72], [0.48, 0.5], [0.5, 0.26], [0.5, 0.1]] },
            { routeId: 'r3', points: [[0.75, 0.94], [0.76, 0.7], [0.72, 0.48], [0.62, 0.3], [0.56, 0.18]] },
          ],
        },
        routes: [
          { id: 'r1', number: 9, name: '아침 햇살', grade: '5.10b', type: 'sport', lengthM: 16, bolts: 7 },
          { id: 'r2', number: 10, name: '오른쪽 기둥', grade: '5.11a', type: 'sport', lengthM: 19, bolts: 8 },
          { id: 'r3', number: 11, name: '사선', grade: '5.13a', type: 'sport', lengthM: 18, bolts: 9 },
        ],
      },
    ],
  },
  {
    id: 'insubong',
    name: '인수봉',
    region: '서울·경기',
    address: '서울 강북구 우이동, 북한산국립공원',
    location: { lat: 37.6611, lng: 126.9868, approximate: true },
    rockType: '화강암',
    styles: ['multipitch', 'trad'],
    description:
      '북한산 백운대 옆의 거대한 화강암 봉우리. 크랙과 슬랩 위주의 멀티피치 루트가 많은 한국 암벽등반의 대표 등반지.',
    approach: '우이동 또는 도선사 방면에서 하루재를 넘어 접근',
    cautions: [
      '국립공원 탐방 규정(등반 신고·통제 구간)을 반드시 확인',
      '주말에는 루트가 매우 붐빔 — 낙석과 하강 줄 간섭 주의',
    ],
    updatedAt: '2026-12-02',
    sources: [
      { title: 'theCrag — Insubong', url: 'https://www.thecrag.com/en/climbing/south-korea/insubong', permission: 'reference', accessedAt: '2026-12-02' },
    ],
    sectors: [],
  },
  {
    id: 'seoninbong',
    name: '선인봉',
    region: '서울·경기',
    address: '서울 도봉구 도봉동, 북한산국립공원 도봉산 지구',
    location: { lat: 37.6935, lng: 127.017, approximate: true },
    rockType: '화강암',
    styles: ['multipitch', 'trad'],
    description: '도봉산의 대표 암봉. 인수봉과 함께 서울권 멀티피치 등반의 중심지.',
    approach: '도봉산역 방면 도봉탐방지원센터에서 접근',
    cautions: ['국립공원 탐방 규정(등반 신고·통제 구간)을 반드시 확인'],
    updatedAt: '2026-12-02',
    sources: [],
    sectors: [],
  },
  {
    id: 'jobisan',
    name: '조비산',
    region: '서울·경기',
    address: '경기 용인시 처인구 백암면',
    location: { lat: 37.12, lng: 127.35, approximate: true },
    rockType: '석회암',
    styles: ['sport'],
    description: '수도권에서 가까운 석회암 스포츠 클라이밍 암장.',
    cautions: ['사유지·마을 인접 — 소음, 주차, 쓰레기 관리에 특히 주의'],
    updatedAt: '2026-12-02',
    sources: [],
    sectors: [],
  },
  {
    id: 'ganhyeon',
    name: '간현암',
    region: '강원',
    address: '강원 원주시 지정면 간현리',
    location: { lat: 37.361, lng: 127.82, approximate: true },
    styles: ['sport'],
    description: '섬강변의 암장. 접근이 쉬워 입문자 교육 등반지로 많이 찾는다.',
    updatedAt: '2026-12-02',
    sources: [],
    sectors: [],
  },
  {
    id: 'ulsanbawi',
    name: '울산바위',
    region: '강원',
    address: '강원 고성군 토성면·속초시, 설악산국립공원',
    location: { lat: 38.1873, lng: 128.487, approximate: true },
    rockType: '화강암',
    styles: ['multipitch', 'trad'],
    description: '설악산의 거대한 화강암 암릉. 긴 트래드·멀티피치 루트가 모여 있다.',
    cautions: ['국립공원 등반 허가·통제 구간을 반드시 확인'],
    updatedAt: '2026-12-02',
    sources: [
      { title: 'theCrag — South Korea', url: 'https://www.thecrag.com/ko/climbing/south-korea', permission: 'reference', accessedAt: '2026-12-02' },
    ],
    sectors: [],
  },
  {
    id: 'seonunsan',
    name: '선운산',
    region: '전라',
    address: '전북 고창군 아산면, 선운산도립공원',
    location: { lat: 35.4986, lng: 126.6, approximate: true },
    styles: ['sport'],
    description: '호남권의 대표 스포츠 클라이밍 등반지. 속살바위 등 여러 암장이 있다.',
    cautions: ['도립공원 내 등반 가능 구역과 규정을 확인'],
    updatedAt: '2026-12-02',
    sources: [
      { title: '에스콰이어 코리아 — 자연 암벽 기사', url: 'https://www.esquirekorea.co.kr/article/71724', permission: 'reference', accessedAt: '2026-12-02' },
    ],
    sectors: [],
  },
]

export function getCrag(id: string) {
  return crags.find((c) => c.id === id)
}
