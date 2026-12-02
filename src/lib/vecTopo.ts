import type { Point, Route, Topo, TopoLine } from '../types'

type Poly = [number, number][]

/** PDF 좌표 폴리라인 → crop 기준 0~1 좌표. 피치 길이 비율대로 중간 확보점 위치를 정한다 */
export function vecLine(route: Route, poly: Poly, crop: [number, number, number, number]): TopoLine {
  const [x0, y0, x1, y1] = crop
  const pts: Point[] = poly.map(([x, y]) => [+((x - x0) / (x1 - x0)).toFixed(4), +((y - y0) / (y1 - y0)).toFixed(4)])
  const seg: number[] = [0]
  for (let i = 1; i < poly.length; i++) seg.push(seg[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]))
  const total = seg[seg.length - 1] || 1
  const pitches = route.pitches ?? []
  const belays: number[] = []
  if (pitches.length > 1) {
    const lens = pitches.map((p) => p.lengthM ?? 0)
    const sum = lens.reduce((a, b) => a + b, 0)
    const fr = sum > 0 ? lens.map((l) => l / sum) : pitches.map(() => 1 / pitches.length)
    let acc = 0
    for (let k = 0; k < fr.length - 1; k++) {
      acc += fr[k]
      const target = acc * total
      let i = seg.findIndex((d) => d >= target)
      if (i <= 0) i = 1
      // 그 위치에 점을 끼워 넣어 확보점을 정확히 둔다
      const t = (target - seg[i - 1]) / (seg[i] - seg[i - 1] || 1)
      const p: Point = [+(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t).toFixed(4), +(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t).toFixed(4)]
      pts.splice(i, 0, p)
      seg.splice(i, 0, target)
      belays.push(i)
      for (let b = 0; b < belays.length - 1; b++) if (belays[b] >= i) belays[b]++
    }
  }
  return { routeId: route.id, points: pts, belays: belays.length ? belays : undefined }
}

export function vecTopo(
  image: string,
  aspect: number,
  crop: [number, number, number, number],
  routes: { route: Route; poly: Poly }[],
  context: Poly[] = [],
): Topo {
  const [x0, y0, x1, y1] = crop
  const norm = (poly: Poly): Point[] => poly.map(([x, y]) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)])
  return {
    image,
    aspect,
    lines: routes.map(({ route, poly }) => vecLine(route, poly, crop)),
    context: context.map(norm),
  }
}

/**
 * 사진·안내판 개념도 위에서 읽은 좌표(원본 이미지 기준 %)로 개념도를 만든다.
 * crop도 원본 이미지 기준 % ([x0, y0, x1, y1]).
 */
export function photoTopo(
  image: string,
  aspect: number,
  crop: [number, number, number, number],
  routes: { route: Route; pts: Poly }[],
  context: Poly[] = [],
): Topo {
  return vecTopo(image, aspect, crop, routes.map(({ route, pts }) => ({ route, poly: pts })), context)
}
