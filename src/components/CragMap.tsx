import 'leaflet/dist/leaflet.css'
import type { GeoJsonObject, Position } from 'geojson'
import L from 'leaflet'
import { useMemo, useState } from 'react'
import { GeoJSON, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router-dom'
import korea from '../data/koreaMap.json'
import { ROUTE_TYPE_LABEL } from '../lib/grades'
import { cragGroup, routeCount } from '../lib/groups'
import { IS_APP } from '../lib/env'
import type { Crag } from '../types'
import { GradeRange, gradeRange } from './CragCard'

/**
 * 바탕 지도: 앱에 내장한 시·도 경계(Natural Earth)를 항상 깔고,
 * 온라인 지도 타일은 불러올 수 있을 때만 그 위에 얹는다.
 * (외부 이미지를 막는 환경 — 예: claude.ai 아티팩트 — 에서도 지도가 보이도록)
 * 앱 빌드에서는 OSM 타일을 쓰지 않는다 (OSM 타일 서버 이용 정책 — 앱 지도는 카카오맵, KakaoMap.tsx).
 *
 * 읽기 쉽게:
 *  - 화면에서 가까이 붙은 암장은 숫자 동그라미 하나로 묶고 산·지역 이름을 붙인다 (누르면 확대)
 *  - 따로 떨어진 암장은 점 옆에 이름. 이름끼리 겹치면 덜 중요한(루트 적은) 쪽 이름은 숨기고
 *    점에 손을 올리면 보인다
 *  - 지도 타일이 없을 때는 도 이름을 옅게 깐다
 */
export default function CragMap({ crags }: { crags: Crag[] }) {
  const real = crags.filter((c) => !c.demo)
  const [tilesOk, setTilesOk] = useState(!IS_APP)
  const bounds = useMemo(() => {
    if (real.length === 0) return undefined
    const lats = real.map((c) => c.location.lat)
    const lngs = real.map((c) => c.location.lng)
    const pad = real.length === 1 ? 0.05 : 0.08
    return [
      [Math.min(...lats) - pad, Math.min(...lngs) - pad],
      [Math.max(...lats) + pad, Math.max(...lngs) + pad],
    ] as [[number, number], [number, number]]
  }, [real])

  return (
    <MapContainer
      key={real.length}
      bounds={bounds}
      boundsOptions={{ padding: [24, 24], maxZoom: 12 }}
      center={bounds ? undefined : [36.4, 127.8]}
      zoom={bounds ? undefined : 7}
      zoomSnap={0.25}
      zoomDelta={0.5}
      minZoom={6}
      maxZoom={14}
      className={tilesOk ? 'map map-tiles' : 'map map-vector'}
      scrollWheelZoom
    >
      {/* 타일이 보이면 내장 경계는 투명하게 (육지 위 타일을 가리지 않게) */}
      <GeoJSON
        key={tilesOk ? 'under-tiles' : 'alone'}
        data={korea as unknown as GeoJsonObject}
        attribution="경계 © Natural Earth"
        interactive={false}
        style={(f) =>
          tilesOk
            ? { opacity: 0, fillOpacity: 0 }
            : {
                color: '#c8c1b8',
                weight: 1,
                fillColor: f?.properties?.k ? '#f7f4ef' : '#ebe7e0',
                fillOpacity: 1,
              }
        }
      />
      {tilesOk && (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{ tileerror: () => setTilesOk(false) }}
        />
      )}
      {!tilesOk && <ProvinceLabels />}
      <CragLayer crags={real} />
    </MapContainer>
  )
}

// ── 도 이름 (타일이 없을 때만) ─────────────────────────────

const SHORT: Record<string, string> = {
  강원도: '강원',
  경기도: '경기',
  충청북도: '충북',
  충청남도: '충남',
  전라북도: '전북',
  전라남도: '전남',
  경상북도: '경북',
  경상남도: '경남',
  제주특별자치도: '제주',
  서울특별시: '서울',
}

/** 가장 큰 덩어리(외곽선)의 무게중심 */
function centroid(geom: { type: string; coordinates: unknown }): [number, number] | null {
  const polys = (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates) as Position[][][]
  let best: [number, number] | null = null
  let bestA = 0
  for (const poly of polys) {
    const ring = poly[0]
    let a = 0
    let cx = 0
    let cy = 0
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
      a += f
      cx += (ring[j][0] + ring[i][0]) * f
      cy += (ring[j][1] + ring[i][1]) * f
    }
    if (Math.abs(a) > bestA) {
      bestA = Math.abs(a)
      best = [cy / (3 * a), cx / (3 * a)]
    }
  }
  return best
}

// 시·도 경계 모양만으로는 이름 자리가 어색한 곳은 손으로 옮김
const NUDGE: Record<string, [number, number]> = { 경기도: [0.05, 0.25], 서울특별시: [0, 0] }

const provinces = (korea as unknown as { features: { properties: { n: string; k: number }; geometry: { type: string; coordinates: unknown } }[] }).features
  .filter((f) => f.properties.k && SHORT[f.properties.n])
  .map((f) => {
    const c = centroid(f.geometry)
    const d = NUDGE[f.properties.n] ?? [0, 0]
    return c ? { name: SHORT[f.properties.n], small: f.properties.n === '서울특별시', at: [c[0] + d[0], c[1] + d[1]] as [number, number] } : null
  })
  .filter((x) => x !== null)

function ProvinceLabels() {
  const map = useMap()
  const [zoom, setZoom] = useState(map.getZoom())
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  if (zoom > 9.5) return null
  return provinces.map((p) =>
    p.small && zoom < 8.5 ? null : (
      <Marker
        key={p.name}
        position={p.at}
        interactive={false}
        keyboard={false}
        zIndexOffset={-1000}
        icon={L.divIcon({ className: 'cm-prov', html: `<span>${p.name}</span>`, iconSize: [0, 0] })}
      />
    ),
  )
}

// ── 암장 점·묶음·이름 ─────────────────────────────

type Item = {
  key: string
  at: [number, number]
  crags: Crag[]
  /** 이름표 (묶음이면 산·지역 이름) */
  label: string
  /** 이름표를 놓은 쪽 (오른쪽·왼쪽·위·아래). null = 겹쳐서 숨김 */
  side: 'r' | 'l' | 't' | 'b' | null
  /** 묶음을 눌렀을 때 확대하면 풀리는가 (아니면 목록 팝업) */
  zoomable: boolean
}

const MERGE_PX = 32 // 점 중심이 이만큼 가까우면 묶음
const DOT_R = 7
const CLUSTER_R = 12

let ctx: CanvasRenderingContext2D | null = null
function textWidth(s: string) {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return s.length * 12
  ctx.font = '600 12.5px system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
  return ctx.measureText(s).width
}

function clusterLabel(cs: Crag[]) {
  const count = new Map<string, number>()
  for (const c of cs) count.set(cragGroup(c), (count.get(cragGroup(c)) ?? 0) + 1)
  const gs = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g)
  if (gs.length === 1) return gs[0]
  if (gs.length === 2) return `${gs[0]}·${gs[1]}`
  return `${gs[0]} 등`
}

type Box = [number, number, number, number] // x1 y1 x2 y2
const hit = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

function layout(crags: Crag[], map: L.Map, zoom: number, view: Box): Item[] {
  const weight = (c: Crag) => routeCount(c)
  const sorted = [...crags].sort((a, b) => weight(b) - weight(a))
  const groups: { px: L.Point; crags: Crag[] }[] = []
  for (const c of sorted) {
    const p = map.project([c.location.lat, c.location.lng], zoom)
    const g = groups.find((g) => g.px.distanceTo(p) < MERGE_PX)
    if (g) g.crags.push(c)
    else groups.push({ px: p, crags: [c] })
  }
  // 묶음 위치 = 구성원 평균
  const items = groups.map((g) => {
    const lat = g.crags.reduce((s, c) => s + c.location.lat, 0) / g.crags.length
    const lng = g.crags.reduce((s, c) => s + c.location.lng, 0) / g.crags.length
    const px = map.project([lat, lng], zoom)
    const multi = g.crags.length > 1
    let zoomable = false
    if (multi) {
      const b = L.latLngBounds(g.crags.map((c) => [c.location.lat, c.location.lng]))
      const max = map.getMaxZoom()
      const pts = g.crags.map((c) => map.project([c.location.lat, c.location.lng], max))
      const spread = Math.hypot(Math.max(...pts.map((q) => q.x)) - Math.min(...pts.map((q) => q.x)), Math.max(...pts.map((q) => q.y)) - Math.min(...pts.map((q) => q.y)))
      // 가장 크게 확대해도 붙어 있는 묶음(같은 바위의 여러 벽 등)은 확대 대신 목록
      zoomable = spread >= MERGE_PX && Math.min(map.getBoundsZoom(b.pad(0.3)), max) > zoom + 0.4
    }
    return { px, item: { key: g.crags.map((c) => c.id).join('+'), at: [lat, lng] as [number, number], crags: g.crags, label: multi ? clusterLabel(g.crags) : g.crags[0].name, side: null as Item['side'], zoomable } }
  })
  // 이름표 자리: 점들을 먼저 장애물로 두고, 큰 묶음·루트 많은 암장부터 오른쪽 → 왼쪽 → 위 → 아래 순으로 빈자리를 찾는다
  // (점 가장자리에 살짝 걸치는 건 괜찮게 장애물은 점보다 조금 작게)
  const boxes: Box[] = items.map(({ px, item }) => {
    const r = (item.crags.length > 1 ? CLUSTER_R : DOT_R) - 3
    return [px.x - r, px.y - r, px.x + r, px.y + r]
  })
  const inView = (b: Box) => b[0] >= view[0] + 4 && b[2] <= view[2] - 4 && b[1] >= view[1] + 4 && b[3] <= view[3] - 4
  const order = [...items].sort((a, b) => b.item.crags.length - a.item.crags.length || weight(b.item.crags[0]) - weight(a.item.crags[0]))
  for (const { px, item } of order) {
    const r = item.crags.length > 1 ? CLUSTER_R : DOT_R
    const w = textWidth(item.label) + 10
    const h = 20
    const right: Box = [px.x + r + 2, px.y - h / 2, px.x + r + 2 + w, px.y + h / 2]
    const left: Box = [px.x - r - 2 - w, px.y - h / 2, px.x - r - 2, px.y + h / 2]
    const top: Box = [px.x - w / 2, px.y - r - 1 - h, px.x + w / 2, px.y - r - 1]
    const bottom: Box = [px.x - w / 2, px.y + r + 1, px.x + w / 2, px.y + r + 1 + h]
    for (const [side, box] of [['r', right], ['l', left], ['t', top], ['b', bottom]] as const) {
      if (inView(box) && !boxes.some((b) => hit(b, box))) {
        item.side = side
        boxes.push(box)
        break
      }
    }
  }
  return items.map((x) => x.item)
}

function pixelBox(map: L.Map): Box {
  const b = map.getPixelBounds()
  return [b.min!.x, b.min!.y, b.max!.x, b.max!.y]
}

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)

function icon(it: Item) {
  const n = it.crags.length
  const dot = n > 1 ? `<span class="cm-n">${n}</span>` : '<span class="cm-dot"></span>'
  const label = it.side ? `<span class="cm-label cm-${it.side}${n > 1 ? ' cm-group' : ''}">${esc(it.label)}</span>` : ''
  return L.divIcon({ className: 'cm', html: dot + label, iconSize: [0, 0] })
}

function CragLayer({ crags }: { crags: Crag[] }) {
  const map = useMap()
  // 화면을 옮기거나 확대할 때마다 다시 배치 (이름표가 화면 밖으로 잘리지 않게)
  const [view, setView] = useState(() => ({ zoom: map.getZoom(), box: pixelBox(map) }))
  const update = () => setView({ zoom: map.getZoom(), box: pixelBox(map) })
  useMapEvents({ moveend: update, resize: update })
  const items = useMemo(() => layout(crags, map, view.zoom, view.box), [crags, map, view])

  return items.map((it) => (
    <Marker
      key={it.key}
      position={it.at}
      icon={icon(it)}
      zIndexOffset={it.crags.length > 1 ? 500 + it.crags.length : routeCount(it.crags[0])}
      title={it.side ? undefined : it.label}
      eventHandlers={
        it.zoomable
          ? {
              click: () =>
                map.flyToBounds(L.latLngBounds(it.crags.map((c) => [c.location.lat, c.location.lng])).pad(0.3), { duration: 0.5, maxZoom: map.getMaxZoom() }),
            }
          : undefined
      }
    >
      {!it.side && (
        <Tooltip direction="top" offset={[0, -8]}>
          {it.label}
        </Tooltip>
      )}
      {!it.zoomable && <Popup>{it.crags.length > 1 ? <ClusterPopup crags={it.crags} /> : <CragPopup c={it.crags[0]} />}</Popup>}
    </Marker>
  ))
}

function CragPopup({ c }: { c: Crag }) {
  const n = routeCount(c)
  const g = cragGroup(c)
  return (
    <div className="cm-pop">
      <div className="cm-pop-sub">
        {c.region}
        {g && g !== c.name ? ` · ${g}` : ''}
      </div>
      <strong>{c.name}</strong>
      <div className="cm-pop-meta">
        {n > 0 ? (
          <>
            루트 {n}개 · <GradeRange range={gradeRange([c])} />
          </>
        ) : (
          '개념도 준비 중'
        )}
        {c.styles.length > 0 && <> · {c.styles.map((s) => ROUTE_TYPE_LABEL[s]).join('·')}</>}
      </div>
      <Link to={`/crag/${c.id}`}>개념도 보기 →</Link>
    </div>
  )
}

function ClusterPopup({ crags }: { crags: Crag[] }) {
  return (
    <div className="cm-pop">
      <strong>{clusterLabel(crags)}</strong>
      <ul className="cm-pop-list">
        {crags.map((c) => (
          <li key={c.id}>
            <Link to={`/crag/${c.id}`}>{c.name}</Link> <span className="muted">루트 {routeCount(c)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
