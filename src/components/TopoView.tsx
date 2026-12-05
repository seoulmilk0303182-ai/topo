import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { numLabel } from '../lib/routeHelpers'
import { gradeColor, isAid } from '../lib/grades'
import type { Point, Route, Topo } from '../types'

const W = 1000

/** Catmull-Rom → Cubic Bezier: 손으로 찍은 점들을 부드러운 곡선으로 */
export function smoothPath(pts: [number, number][]): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`
  let d = `M${pts[0][0]},${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d
}

/**
 * 1차원 겹침 해소: 원하는 x 위치들을 최소 간격 gap 이상 떨어지게 하되,
 * 원래 위치에서 가능한 한 적게 움직인다. (min, max) 범위 안에 둔다.
 */
export function spread(xs: number[], gap: number, min: number, max: number): number[] {
  const order = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0])
  const n = order.length
  if (n === 0) return []
  const fit = Math.min(gap, n > 1 ? (max - min) / (n - 1) : gap)
  const p = order.map(([x]) => Math.min(max, Math.max(min, x)))
  for (let i = 1; i < n; i++) p[i] = Math.max(p[i], p[i - 1] + fit)
  if (p[n - 1] > max) {
    p[n - 1] = max
    for (let i = n - 2; i >= 0; i--) p[i] = Math.min(p[i], p[i + 1] - fit)
  }
  // 덩어리별로 원래 위치의 중심에 맞추기 (한쪽으로 쏠림 방지)
  let start = 0
  for (let i = 1; i <= n; i++) {
    if (i === n || p[i] - p[i - 1] > fit + 0.01) {
      const want = order.slice(start, i).reduce((a, [x]) => a + x, 0) / (i - start)
      const have = p.slice(start, i).reduce((a, b) => a + b, 0) / (i - start)
      let shift = want - have
      const lo = start === 0 ? min : p[start - 1] + fit
      const hi = i === n ? max : p[i] - fit
      shift = Math.max(lo - p[start], Math.min(hi - p[i - 1], shift))
      for (let k = start; k < i; k++) p[k] += shift
      start = i
    }
  }
  const out = new Array<number>(n)
  order.forEach(([, idx], k) => (out[idx] = p[k]))
  return out
}

interface Props {
  topo: Topo
  routes: Route[]
  selectedId?: string | null
  onSelect?: (routeId: string | null) => void
  /** 필터로 흐리게 처리할 루트 */
  dimmedIds?: Set<string>
  /** 편집 모드: 클릭 위치(정규화 좌표)를 전달 */
  onCanvasClick?: (p: Point) => void
  showPoints?: boolean
  imageBase?: string
  /** 전체화면 보기 안: 자동 확대 끄고, 바깥에서 확대한 배율만큼 기호를 작게 */
  fullscreen?: boolean
  extScale?: number
  /** 있으면 '크게 보기' 버튼을 보인다 */
  onExpand?: () => void
}

export default function TopoView({ topo, routes, selectedId, onSelect, dimmedIds, onCanvasClick, showPoints, imageBase, fullscreen, extScale = 1, onExpand }: Props) {
  const H = W / topo.aspect
  const ref = useRef<HTMLDivElement>(null)
  const [pxWidth, setPxWidth] = useState(600)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setPxWidth(Math.max(200, e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [zoomOff, setZoomOff] = useState(false)
  useEffect(() => setZoomOff(false), [selectedId])

  const byId = new Map(routes.map((r) => [r.id, r]))
  const toPx = (p: Point): [number, number] => [p[0] * W, p[1] * H]
  const imgSrc = topo.image
    ? /^(data:|blob:|https?:)/.test(topo.image)
      ? topo.image
      : (imageBase ?? import.meta.env.BASE_URL) + topo.image
    : null

  const lines = topo.lines
    .map((line) => ({ line, route: byId.get(line.routeId), pts: line.points.map(toPx) }))
    .filter((x): x is { line: typeof x.line; route: Route; pts: [number, number][] } => !!x.route && x.pts.length > 0)

  // ── 루트를 고르면 그 루트 쪽으로 확대 (편집 중에는 안 함) ──
  const zoom = (() => {
    const sel = !onCanvasClick && !fullscreen && !zoomOff && lines.find((l) => l.route.id === selectedId)
    if (!sel || sel.pts.length < 2) return null
    const xs = sel.pts.map((p) => p[0])
    const ys = sel.pts.map((p) => p[1])
    // 피치 라벨이 옆에 붙으니 가로 여백을 넉넉히
    const bw = Math.max(...xs) - Math.min(...xs) + W * 0.36
    const bh = Math.max(...ys) - Math.min(...ys) + H * 0.16
    const s = Math.min(2.6, W / bw, H / bh)
    if (s < 1.2) return null
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2
    const tx = Math.min(0, Math.max(W - W * s, W / 2 - cx * s))
    const ty = Math.min(0, Math.max(H - H * s, H / 2 - cy * s))
    return { s, tx, ty }
  })()
  /** 화면 1px 에 해당하는 viewBox 단위 — 기호를 화면 기준 고정 크기로 그린다 (확대하면 그만큼 작게) */
  const u = W / pxWidth / (zoom?.s ?? 1) / extScale
  const R = 12 * u // 번호 원 반지름 (화면 12px)

  // ── 번호 라벨 배치: 출발점 아래, 같은 줄끼리 겹치지 않게 ──
  const labelY0 = lines.map(({ pts }) => Math.min(pts[0][1] + R * 2.2, H - R - 4 * u))
  const rows: number[][] = []
  labelY0
    .map((y, i) => [y, i] as const)
    .sort((a, b) => a[0] - b[0])
    .forEach(([y, i]) => {
      const row = rows.find((r) => Math.abs(labelY0[r[0]] - y) < R * 2.4)
      if (row) row.push(i)
      else rows.push([i])
    })
  const labelPos: [number, number][] = lines.map(() => [0, 0])
  for (const row of rows) {
    const y = Math.max(...row.map((i) => labelY0[i]))
    const xs = spread(
      row.map((i) => lines[i].pts[0][0]),
      R * 2.25,
      R + 2 * u,
      W - R - 2 * u,
    )
    row.forEach((i, k) => (labelPos[i] = [xs[k], y]))
  }

  // 선택된 루트를 맨 위에
  const order = lines.map((_, i) => i).sort((a, b) => Number(lines[a].route.id === selectedId) - Number(lines[b].route.id === selectedId))

  const handleClick = (e: MouseEvent<SVGSVGElement>) => {
    if (!onCanvasClick) {
      if (e.target === e.currentTarget) onSelect?.(null)
      return
    }
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    onCanvasClick([Math.min(1, Math.max(0, +x.toFixed(4))), Math.min(1, Math.max(0, +y.toFixed(4)))])
  }

  return (
    <div
      className={'topo' + (fullscreen ? ' topo-fs' : '')}
      ref={ref}
      style={
        fullscreen
          ? { width: '100%', height: '100%' }
          : { aspectRatio: String(topo.aspect), maxWidth: `calc(70vh * ${topo.aspect})`, ['--a' as string]: topo.aspect, ['--mh' as string]: topo.aspect < 0.7 ? '58vh' : '42vh' }
      }
    >
      <div
        className="topo-zoom"
        style={zoom ? { transform: `translate(${(zoom.tx / W) * 100}%, ${(zoom.ty / H) * 100}%) scale(${zoom.s})` } : undefined}
      >
      {imgSrc ? <img src={imgSrc} alt="" draggable={false} /> : <SchematicBg />}
      <svg viewBox={`0 0 ${W} ${H}`} onClick={handleClick} className={onCanvasClick ? 'editing' : undefined} role="img" aria-label="루트 개념도">
        {(topo.context ?? []).map((pts, k) => (
          <path key={`ctx${k}`} d={smoothPath(pts.map(toPx))} stroke="#b3aa9e" strokeWidth={1.4 * u} fill="none" opacity={0.8} strokeLinecap="round" />
        ))}
        {order.map((i) => {
          const { line, route, pts } = lines[i]
          const color = gradeColor(route.grade)
          const d = smoothPath(pts)
          const active = selectedId === route.id
          const dim = (selectedId && !active) || (!active && dimmedIds?.has(route.id))
          const [sx, sy] = pts[0]
          const [ex, ey] = pts[pts.length - 1]
          const [lx, ly] = labelPos[i]
          const showAnchor = line.anchor !== false && pts.length > 1
          const select = (e: MouseEvent) => {
            if (onCanvasClick) return
            e.stopPropagation()
            onSelect?.(active ? null : route.id)
          }
          return (
            <g key={line.routeId} className="topo-line" opacity={dim ? 0.22 : 1} onClick={select}>
              {!onCanvasClick && <path d={d} stroke="transparent" strokeWidth={22 * u} fill="none" />}
              <path d={d} stroke="#fff" strokeWidth={(active ? 8 : 6) * u} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path
                d={d}
                stroke={color}
                strokeWidth={(active ? 4.5 : 3) * u}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={route.type === 'trad' ? `${8 * u} ${6 * u}` : undefined}
              />
              {(line.belays ?? []).map((bi) => {
                const p = pts[bi]
                if (!p) return null
                return (
                  <g key={`b${bi}`}>
                    <circle cx={p[0]} cy={p[1]} r={5.5 * u} fill="#fff" />
                    <circle cx={p[0]} cy={p[1]} r={3.2 * u} fill={color} />
                  </g>
                )
              })}
              {showAnchor && (
                <g>
                  <circle cx={ex} cy={ey} r={6.5 * u} fill="#fff" />
                  <circle cx={ex} cy={ey} r={3.8 * u} fill="none" stroke={color} strokeWidth={2.6 * u} />
                </g>
              )}
              {/* 출발점 → 번호 연결선 */}
              <path d={`M${sx},${sy} L${lx},${ly - R}`} stroke="#fff" strokeWidth={3.5 * u} fill="none" />
              <path d={`M${sx},${sy} L${lx},${ly - R}`} stroke={color} strokeWidth={1.6 * u} fill="none" />
              <circle cx={sx} cy={sy} r={2.6 * u} fill={color} stroke="#fff" strokeWidth={1.2 * u} />
              <circle cx={lx} cy={ly} r={R + (active ? 2 * u : 0)} fill={color} stroke="#fff" strokeWidth={2.2 * u} />
              <text x={lx} y={ly} dy="0.36em" textAnchor="middle" fontSize={(route.number >= 100 ? 10 : 12.5) * u} fontWeight={800} fill="#fff">
                {numLabel(route.number)}
              </text>
              {active && route.pitches && route.pitches.length > 1 && <PitchLabels pts={pts} belays={line.belays ?? []} route={route} u={u} />}
              {showPoints && pts.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={4.5 * u} fill="#fff" stroke="#111" strokeWidth={1.5 * u} />)}
            </g>
          )
        })}
      </svg>
      </div>
      {zoom && (
        <button className="zoom-out" onClick={() => setZoomOff(true)}>
          ⤢ 벽 전체
        </button>
      )}
      {onExpand && !onCanvasClick && (
        <button className="expand-btn" onClick={onExpand} aria-label="개념도 크게 보기">
          ⛶ 크게
        </button>
      )}
    </div>
  )
}

/** 선택한 멀티피치 루트의 피치별 난이도 라벨 (화면 고정 크기) */
function PitchLabels({ pts, belays, route, u }: { pts: [number, number][]; belays: number[]; route: Route; u: number }) {
  const bounds = [0, ...belays, pts.length - 1]
  const items: { x: number; y: number; label: string; color: string }[] = []
  for (let k = 0; k < bounds.length - 1; k++) {
    const pitch = route.pitches![k]
    if (!pitch || pitch.grade === '?') continue
    const a = pts[bounds[k]]
    const b = pts[bounds[k + 1]]
    items.push({
      x: (a[0] + b[0]) / 2,
      y: (a[1] + b[1]) / 2,
      label: `${k + 1}P ${pitch.grade}`,
      color: isAid(pitch.grade) ? '#44403c' : gradeColor(pitch.grade),
    })
  }
  const h = 22 * u
  const gap = h + 3 * u
  // 선 오른쪽·왼쪽 두 줄로 나눠 놓는다: 겹치면 반대쪽, 그래도 겹치면 덜 밀리는 쪽으로 민다
  const last: Record<'l' | 'r', number[]> = { l: [], r: [] }
  const placed = items.map((it) => {
    const w = (it.label.length * 7.4 + 14) * u
    const fits = { r: it.x + 10 * u + w <= W, l: it.x - 10 * u - w >= 0 }
    const pref: ('l' | 'r')[] = it.x > W * 0.62 ? ['l', 'r'] : ['r', 'l']
    const sides = pref.filter((sd) => fits[sd])
    if (!sides.length) sides.push(pref[0])
    const free = (sd: 'l' | 'r', y: number) => last[sd].every((y2) => Math.abs(y - y2) >= gap)
    let side = sides.find((sd) => free(sd, it.y))
    let y = it.y
    if (!side) {
      // 위로 밀어서 빈 자리 찾기 (피치는 아래→위로 이어지므로)
      const shifted = sides.map((sd) => {
        let yy = it.y
        while (!free(sd, yy)) yy -= gap / 2
        return { sd, yy }
      })
      shifted.sort((a, b) => Math.abs(a.yy - it.y) - Math.abs(b.yy - it.y))
      side = shifted[0].sd
      y = shifted[0].yy
    }
    last[side].push(y)
    return { ...it, w, y, oy: it.y, bx: side === 'l' ? it.x - w - 10 * u : it.x + 10 * u }
  })
  return (
    <g className="pitch-label">
      {placed.map((it, k) => {
        const { w, bx } = it
        const ys = placed.map((p) => p.y)
        const moved = Math.abs(it.y - it.oy) > h * 0.6
        return (
          <g key={k}>
            {moved && <path d={`M${it.x},${it.oy} L${bx < it.x ? bx + w : bx},${it.y}`} stroke={it.color} strokeWidth={1.2 * u} strokeDasharray={`${3 * u} ${2 * u}`} fill="none" />}
            <rect x={bx} y={ys[k] - h / 2} width={w} height={h} rx={h / 2} fill="#fff" stroke={it.color} strokeWidth={2 * u} />
            <text x={bx + w / 2} y={ys[k]} dy="0.36em" textAnchor="middle" fontSize={12.5 * u} fontWeight={800} fill={it.color}>
              {it.label}
            </text>
          </g>
        )
      })}
    </g>
  )
}

/** 사진이 없을 때 쓰는 단순한 바위 도식 배경 */
function SchematicBg() {
  return (
    <svg className="topo-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <rect width="100" height="100" fill="#f6f5f2" />
      <path d="M5 97 L8 16 Q11 4 28 3.5 L72 3 Q90 4 93 16 L96 97 Z" fill="#e9e6e0" />
      <rect y="96" width="100" height="4" fill="#d3dcc8" />
    </svg>
  )
}
