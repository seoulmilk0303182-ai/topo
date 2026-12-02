import type { MouseEvent } from 'react'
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

interface Props {
  topo: Topo
  routes: Route[]
  selectedId?: string | null
  onSelect?: (routeId: string | null) => void
  /** 편집 모드: 클릭 위치(정규화 좌표)를 전달 */
  onCanvasClick?: (p: Point) => void
  /** 편집 중 강조할 점 표시 */
  showPoints?: boolean
  imageBase?: string
}

export default function TopoView({ topo, routes, selectedId, onSelect, onCanvasClick, showPoints, imageBase }: Props) {
  const H = W / topo.aspect
  const byId = new Map(routes.map((r) => [r.id, r]))
  const toPx = (p: Point): [number, number] => [p[0] * W, p[1] * H]
  const s = W / 1000 // 선 굵기 스케일
  const imgSrc = topo.image
    ? /^(data:|blob:|https?:)/.test(topo.image)
      ? topo.image
      : (imageBase ?? import.meta.env.BASE_URL) + topo.image
    : null

  // 선택된 루트를 맨 위에 그리기
  const lines = [...topo.lines].sort((a, b) => Number(a.routeId === selectedId) - Number(b.routeId === selectedId))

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
    <div className="topo" style={{ aspectRatio: String(topo.aspect), maxWidth: `calc(78vh * ${topo.aspect})` }}>
      {imgSrc ? <img src={imgSrc} alt="" draggable={false} /> : <SchematicBg />}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onClick={handleClick}
        className={onCanvasClick ? 'editing' : undefined}
        role="img"
        aria-label="루트 개념도"
      >
        {lines.map((line) => {
          const route = byId.get(line.routeId)
          if (!route || line.points.length === 0) return null
          const color = gradeColor(route.grade)
          const pts = line.points.map(toPx)
          const d = smoothPath(pts)
          const dim = selectedId && selectedId !== route.id
          const active = selectedId === route.id
          const [sx, sy] = pts[0]
          const [ex, ey] = pts[pts.length - 1]
          const showAnchor = line.anchor !== false && pts.length > 1
          const labelY = Math.min(sy + 26 * s, H - 20 * s)
          return (
            <g
              key={line.routeId}
              className="topo-line"
              opacity={dim ? 0.28 : 1}
              onClick={(e) => {
                if (onCanvasClick) return
                e.stopPropagation()
                onSelect?.(active ? null : route.id)
              }}
            >
              {/* 탭 영역 */}
              {!onCanvasClick && <path d={d} stroke="transparent" strokeWidth={36 * s} fill="none" />}
              <path d={d} stroke="#fff" strokeWidth={(active ? 13 : 10) * s} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <path
                d={d}
                stroke={color}
                strokeWidth={(active ? 7 : 5) * s}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={route.type === 'trad' ? `${14 * s} ${10 * s}` : undefined}
              />
              {(line.belays ?? []).map((bi) => {
                const p = pts[bi]
                if (!p) return null
                return (
                  <g key={`b${bi}`}>
                    <circle cx={p[0]} cy={p[1]} r={8 * s} fill="#fff" />
                    <circle cx={p[0]} cy={p[1]} r={4.5 * s} fill={color} />
                  </g>
                )
              })}
              {active &&
                route.pitches &&
                route.pitches.length > 1 &&
                pitchLabelPositions(pts, line.belays ?? []).map(([x, y], k) => {
                  const pitch = route.pitches![k]
                  if (!pitch) return null
                  const label = `${k + 1}P ${pitch.grade}`
                  const w = (label.length * 12 + 18) * s
                  const left = x > W * 0.75
                  const bx = left ? x - w - 14 * s : x + 14 * s
                  const pc = isAid(pitch.grade) ? '#57534e' : gradeColor(pitch.grade)
                  return (
                    <g key={`p${k}`} className="pitch-label">
                      <rect x={bx} y={y - 16 * s} width={w} height={32 * s} rx={16 * s} fill="#fff" stroke={pc} strokeWidth={2.5 * s} />
                      <text x={bx + w / 2} y={y} dy="0.35em" textAnchor="middle" fontSize={19 * s} fontWeight={700} fill={pc}>
                        {label}
                      </text>
                    </g>
                  )
                })}
              {showAnchor && (
                <g>
                  <circle cx={ex} cy={ey} r={10 * s} fill="#fff" />
                  <circle cx={ex} cy={ey} r={6 * s} fill="none" stroke={color} strokeWidth={4 * s} />
                </g>
              )}
              <line x1={sx} y1={sy} x2={sx} y2={labelY - 16 * s} stroke="#fff" strokeWidth={3 * s} />
              <circle cx={sx} cy={labelY} r={18 * s} fill={color} stroke="#fff" strokeWidth={3.5 * s} />
              <text x={sx} y={labelY} dy="0.35em" textAnchor="middle" fontSize={18 * s} fontWeight={700} fill="#fff">
                {route.number}
              </text>
              {showPoints &&
                pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6 * s} fill="#fff" stroke="#111" strokeWidth={2 * s} />)}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** 각 피치 구간(출발점·중간 확보점·꼭대기 사이)의 가운데 위치 */
function pitchLabelPositions(pts: [number, number][], belays: number[]): [number, number][] {
  const bounds = [0, ...belays, pts.length - 1]
  const out: [number, number][] = []
  for (let i = 0; i < bounds.length - 1; i++) {
    const a = pts[bounds[i]]
    const b = pts[bounds[i + 1]]
    out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
  }
  return out
}

/** 사진이 없을 때 쓰는 단순한 바위 도식 배경 */
function SchematicBg() {
  return (
    <svg className="topo-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="#d6d3cd" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="#f5f4f1" />
      <path d="M6 96 L9 18 Q12 5 30 4 L72 3 Q90 4 93 18 L95 96 Z" fill="#e7e4de" />
      <path d="M6 96 L9 18 Q12 5 30 4 L72 3 Q90 4 93 18 L95 96 Z" fill="url(#hatch)" />
      <rect y="95" width="100" height="5" fill="#cbd5c0" />
    </svg>
  )
}
