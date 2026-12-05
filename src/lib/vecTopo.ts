import type { Point, Route, Topo, TopoLine } from '../types'

type Poly = [number, number][]

/** PDF 좌표 폴리라인 → crop 기준 0~1 좌표. 피치 길이 비율대로 중간 확보점 위치를 정한다 */
export function vecLine(route: Route, poly: Poly, crop: [number, number, number, number]): TopoLine {
  const [x0, y0, x1, y1] = crop
  const pts: Point[] = poly.map(([x, y]) => [+((x - x0) / (x1 - x0)).toFixed(4), +((y - y0) / (y1 - y0)).toFixed(4)])
  return placeBelays({ routeId: route.id, points: pts }, route)
}

/**
 * 멀티피치인데 중간 확보점이 없는 선에 피치 길이 비율대로 확보점을 둔다 (길이를 모르면 똑같이 나눔).
 * 그 위치에 점을 끼워 넣어 확보점을 정확히 둔다. 이미 확보점이 있거나 단피치면 그대로.
 */
export function placeBelays(line: TopoLine, route: Route): TopoLine {
  const pitches = route.pitches ?? []
  if (pitches.length < 2 || line.belays?.length || line.points.length < 2) return line
  const pts: Point[] = line.points.map((p) => [p[0], p[1]])
  const seg: number[] = [0]
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const total = seg[seg.length - 1] || 1
  const lens = pitches.map((p) => p.lengthM ?? 0)
  const sum = lens.reduce((a, b) => a + b, 0)
  const known = lens.every((l) => l > 0)
  const fr = known && sum > 0 ? lens.map((l) => l / sum) : pitches.map(() => 1 / pitches.length)
  const belays: number[] = []
  let acc = 0
  for (let k = 0; k < fr.length - 1; k++) {
    acc += fr[k]
    const target = acc * total
    let i = seg.findIndex((d) => d >= target)
    if (i <= 0) i = 1
    const t = (target - seg[i - 1]) / (seg[i] - seg[i - 1] || 1)
    if (t > 0.999) {
      // 이미 있는 점과 겹치면 그 점을 확보점으로
      belays.push(i)
      continue
    }
    const p: Point = [+(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t).toFixed(4), +(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t).toFixed(4)]
    pts.splice(i, 0, p)
    seg.splice(i, 0, target)
    for (let b = 0; b < belays.length; b++) if (belays[b] >= i) belays[b]++
    belays.push(i)
  }
  const ok = belays.filter((b) => b > 0 && b < pts.length - 1)
  return ok.length ? { ...line, points: pts, belays: ok } : line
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
