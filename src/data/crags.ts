import { cleanName, cleanText } from '../lib/cleanText'
import type { Crag } from '../types'
import { withBook } from './book/bookHelpers'
import { applyBook } from './book/assemble'
import { assignGroups, splitCapital } from '../lib/groups'
import { fillFromResearch, fillFromSiblings } from '../lib/fillUnknown'
import { P002_JEOKBYEOK, P004_JANGGUN } from './book/v1_seorak'
import { ganhyeon } from './ganhyeon'
import { yonghwasan } from './yonghwasan'
import { jobisan } from './jobisan'
import { beomgulam } from './beomgulam'
import { insubong } from './insubong'
import { bukhanBaegun, bukhanNojeok } from './bukhanOther'
import { seoninbong } from './seoninbong'
import { dobongJaun } from './dobong'
import { gangchonYuseondae } from './gangchon'
import { daedunYongmun, hanagaeHaebyeok, jakseongsan, jeoseungbong, jinneolHaebyeok, wonjuSangbawi, yesolam } from './regional'
import { janggunJeokbyeok, mireukjanggun, seorakRidges, ulsanbawi } from './seorak'
import { halmaebawi, sokbawi, tugubawi } from './seonunsan'
import { yeongyeong } from './yeongyeong'
import { mergeWebSectors, webCrags } from './webCrags'
import { withFieldInfo } from './fieldInfo'
import { withPlaces } from './places'
import { withRouteGear } from './routeGear'
import { withNoteNumbers, withRouteFacts } from './routeFacts'
import { placeBelays } from '../lib/vecTopo'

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
const base: Crag[] = [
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
  insubong,
  bukhanBaegun,
  bukhanNojeok,
  seoninbong,
  dobongJaun,
  jobisan,
  beomgulam,
  ganhyeon,
  yonghwasan,
  gangchonYuseondae,
  wonjuSangbawi,
  yesolam,
  jeoseungbong,
  daedunYongmun,
  hanagaeHaebyeok,
  jakseongsan,
  jinneolHaebyeok,
  ulsanbawi,
  mireukjanggun,
  withBook(janggunJeokbyeok, [P004_JANGGUN, P002_JEOKBYEOK]),
  seorakRidges,
  yeongyeong,
  sokbawi,
  tugubawi,
  halmaebawi,
  ...webCrags,
]

/** 멀티피치인데 중간 확보점 표시가 없는 선은 피치 길이 비율대로 확보점을 둔다 (모든 자료 공통) */
function withBelays(list: Crag[]): Crag[] {
  return list.map((c) => ({
    ...c,
    sectors: c.sectors.map((s) => {
      if (!s.topo) return s
      const byId = new Map(s.routes.map((r) => [r.id, r]))
      return { ...s, topo: { ...s.topo, lines: s.topo.lines.map((l) => (byId.has(l.routeId) ? placeBelays(l, byId.get(l.routeId)!) : l)) } }
    }),
  }))
}

/** 북한 지역(금강산 등, 주소가 "북한 …"): 책에 실린 기록으로 남겨 두되, 지금은 갈 수 없다는 것을 맨 앞에 알린다. "북한산 …" 주소는 해당 없음 */
const withClosedNorth = (list: Crag[]): Crag[] =>
  list.map((c) =>
    /^북한(\s|$)/.test(c.address ?? '') ? { ...c, cautions: ['북한 지역이라 지금은 갈 수 없습니다 — 책에 실린 등반 기록으로 남겨 둔 것입니다', ...(c.cautions ?? [])] } : c,
  )

/** 화면용 글 다듬기: 자료 정리 과정 설명·블로그 아이디·영어 병기 빼기 (원문은 데이터 파일에 그대로) */
const withCleanText = (list: Crag[]): Crag[] =>
  list.map((c) => ({
    ...c,
    description: cleanText(c.description) ?? '',
    sectors: c.sectors.map((s) => ({
      ...s,
      description: cleanText(s.description),
      routes: s.routes.map((r) => ({
        ...r,
        name: cleanName(r.name),
        notes: cleanText(r.notes),
        pitches: r.pitches?.map((p) => (p.notes ? { ...p, notes: cleanText(p.notes) } : p)),
      })),
    })),
  }))

/** 용어 맞추기: 화면의 필터가 '단피치'이므로 설명·메모의 '싱글피치'도 '단피치'로 (출처 제목은 원문 그대로) */
const withTerms = (list: Crag[]): Crag[] =>
  list.map((c) => {
    const { sources, ...rest } = c
    return { ...(JSON.parse(JSON.stringify(rest).replace(/싱글\s?피치/g, '단피치')) as Omit<Crag, 'sources'>), sources }
  })

/**
 * 한 암장 안에서 섹터 이름이 같으면 (책의 두 쪽이 모두 '원주 간현암' 같은 경우) 구별되게 이름 뒤에 덧붙인다:
 * 책 섹터는 '(책 1권 12쪽)', 그 밖은 ②·③.
 */
const withDistinctSectorNames = (list: Crag[]): Crag[] =>
  list.map((c) => {
    const count = new Map<string, number>()
    for (const s of c.sectors) count.set(s.name, (count.get(s.name) ?? 0) + 1)
    if (![...count.values()].some((n) => n > 1)) return c
    const seen = new Map<string, number>()
    const sectors = c.sectors.map((s) => {
      if ((count.get(s.name) ?? 0) < 2) return s
      const bk = /^book(\d+)-(\d+)/.exec(s.id)
      if (bk) return { ...s, name: `${s.name} (책 ${bk[1]}권 ${bk[2]}쪽)` }
      const n = (seen.get(s.name) ?? 0) + 1
      seen.set(s.name, n)
      return n === 1 ? s : { ...s, name: `${s.name} ${'①②③④⑤⑥⑦⑧⑨'[n - 1] ?? n}` }
    })
    return { ...c, sectors }
  })

export const crags: Crag[] = withDistinctSectorNames(withTerms(withCleanText(withClosedNorth(withBelays(withNoteNumbers(withRouteFacts(withRouteGear(withFieldInfo(splitCapital(assignGroups(fillFromSiblings(fillFromResearch(withPlaces(applyBook(mergeWebSectors(base))))))))))))))))

export function getCrag(id: string) {
  return crags.find((c) => c.id === id)
}
