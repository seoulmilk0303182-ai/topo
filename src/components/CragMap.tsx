import 'leaflet/dist/leaflet.css'
import type { GeoJsonObject, Position } from 'geojson'
import L from 'leaflet'
import { useMemo, useState } from 'react'
import { GeoJSON, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router-dom'
import korea from '../data/koreaMap.json'
import { ROUTE_TYPE_LABEL } from '../lib/grades'
import { cragGroup, groupLabel, routeCount } from '../lib/groups'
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
 *  - 점 하나 = 산·지역 하나, 이름표는 산·지역 이름만 (예: "용화산 새남·장수바위" → 용화산).
 *    눌러서 그 안의 암장을 고른다
 *  - 화면에서 겹치는 산·지역은 점 하나로 합치고 "북한산·도봉산"처럼 이름을 잇는다 (누르면 확대)
 *  - 이름끼리 겹치면 루트가 적은 쪽 이름은 숨기고, 점에 손을 올리면 보인다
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
      className="map map-vector"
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

// ── 산·지역 점과 이름 ─────────────────────────────

/** 지도에 찍는 한 곳 = 산·지역 하나 (예: 용화산, 북한산). 그 안의 암장은 눌러서 고른다 */
type Place = { key: string; name: string; at: [number, number]; crags: Crag[]; weight: number }

function placesOf(crags: Crag[]): Place[] {
  const m = new Map<string, Crag[]>()
  for (const c of crags) {
    const k = `${c.region}|${cragGroup(c)}`
    m.set(k, [...(m.get(k) ?? []), c])
  }
  return [...m.entries()].map(([key, cs]) => {
    // 위치: 구성 암장 평균에 가장 가까운 실제 암장 자리 (바다 한가운데 찍히지 않게)
    const lat = cs.reduce((s, c) => s + c.location.lat, 0) / cs.length
    const lng = cs.reduce((s, c) => s + c.location.lng, 0) / cs.length
    const near = cs.reduce((a, b) => (Math.hypot(b.location.lat - lat, b.location.lng - lng) < Math.hypot(a.location.lat - lat, a.location.lng - lng) ? b : a))
    const sorted = [...cs].sort((a, b) => routeCount(b) - routeCount(a))
    return { key, name: groupLabel(cragGroup(cs[0]), cs), at: [near.location.lat, near.location.lng], crags: sorted, weight: cs.reduce((s, c) => s + routeCount(c), 0) }
  })
}

type Item = {
  key: string
  at: [number, number]
  /** 화면에서 겹쳐 하나로 합친 산·지역들 (보통 하나) */
  places: Place[]
  label: string
  /** 이름표를 놓은 쪽 (오른쪽·왼쪽·위·아래). null = 겹쳐서 숨김 */
  side: 'r' | 'l' | 't' | 'b' | null
  /** 여러 곳이 합쳐진 점을 눌렀을 때 확대하면 풀리는가 (아니면 목록 팝업) */
  zoomable: boolean
}

const MERGE_PX = 22 // 점 중심이 이만큼 가까우면 하나로
const DOT_R = 7
const MULTI_R = 8

let ctx: CanvasRenderingContext2D | null = null
function textWidth(s: string) {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return s.length * 12
  ctx.font = '600 12.5px system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif'
  return ctx.measureText(s).width
}

const placesLabel = (ps: Place[]) => (ps.length === 1 ? ps[0].name : ps.length === 2 ? `${ps[0].name}·${ps[1].name}` : `${ps[0].name} 등`)

type Box = [number, number, number, number] // x1 y1 x2 y2
const hit = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

function layout(places: Place[], map: L.Map, zoom: number, view: Box): Item[] {
  const sorted = [...places].sort((a, b) => b.weight - a.weight)
  const merged: { px: L.Point; places: Place[] }[] = []
  for (const p of sorted) {
    const px = map.project(p.at, zoom)
    const g = merged.find((g) => g.px.distanceTo(px) < MERGE_PX)
    if (g) g.places.push(p)
    else merged.push({ px, places: [p] })
  }
  const items = merged.map((g) => {
    const multi = g.places.length > 1
    let zoomable = false
    if (multi) {
      const max = map.getMaxZoom()
      const pts = g.places.map((p) => map.project(p.at, max))
      const spread = Math.hypot(Math.max(...pts.map((q) => q.x)) - Math.min(...pts.map((q) => q.x)), Math.max(...pts.map((q) => q.y)) - Math.min(...pts.map((q) => q.y)))
      zoomable = spread >= MERGE_PX && Math.min(map.getBoundsZoom(L.latLngBounds(g.places.map((p) => p.at)).pad(0.3)), max) > zoom + 0.4
    }
    return { px: g.px, item: { key: g.places.map((p) => p.key).join('+'), at: g.places[0].at, places: g.places, label: placesLabel(g.places), side: null as Item['side'], zoomable } }
  })
  // 이름표 자리: 점들을 먼저 장애물로 두고(점보다 조금 작게), 루트 많은 곳부터 오른쪽 → 왼쪽 → 위 → 아래로 빈자리를 찾는다
  const radius = (it: Item) => (it.places.length > 1 ? MULTI_R : DOT_R)
  const boxes: Box[] = items.map(({ px, item }) => {
    const r = radius(item) - 3
    return [px.x - r, px.y - r, px.x + r, px.y + r]
  })
  const inView = (b: Box) => b[0] >= view[0] + 4 && b[2] <= view[2] - 4 && b[1] >= view[1] + 4 && b[3] <= view[3] - 4
  for (const { px, item } of items) {
    const r = radius(item)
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
  const dot = `<span class="cm-dot${it.places.length > 1 ? ' cm-multi' : ''}"></span>`
  const label = it.side ? `<span class="cm-label cm-${it.side}">${esc(it.label)}</span>` : ''
  return L.divIcon({ className: 'cm', html: dot + label, iconSize: [0, 0] })
}

function CragLayer({ crags }: { crags: Crag[] }) {
  const map = useMap()
  const places = useMemo(() => placesOf(crags), [crags])
  // 화면을 옮기거나 확대할 때마다 다시 배치 (이름표가 화면 밖으로 잘리지 않게)
  const [view, setView] = useState(() => ({ zoom: map.getZoom(), box: pixelBox(map) }))
  const update = () => setView({ zoom: map.getZoom(), box: pixelBox(map) })
  useMapEvents({ moveend: update, resize: update })
  const items = useMemo(() => layout(places, map, view.zoom, view.box), [places, map, view])

  return items.map((it) => (
    <Marker
      key={it.key}
      position={it.at}
      icon={icon(it)}
      zIndexOffset={Math.min(999, it.places.reduce((s, p) => s + p.weight, 0))}
      eventHandlers={
        it.zoomable
          ? { click: () => map.flyToBounds(L.latLngBounds(it.places.map((p) => p.at)).pad(0.3), { duration: 0.5, maxZoom: map.getMaxZoom() }) }
          : undefined
      }
    >
      {!it.side && (
        <Tooltip direction="top" offset={[0, -8]}>
          {it.label}
        </Tooltip>
      )}
      {!it.zoomable && (
        <Popup>
          <PlacePopup places={it.places} />
        </Popup>
      )}
    </Marker>
  ))
}

function PlacePopup({ places }: { places: Place[] }) {
  if (places.length === 1 && places[0].crags.length === 1) return <CragPopup c={places[0].crags[0]} />
  return (
    <div className="cm-pop">
      {places.map((p) => (
        <div key={p.key} className="cm-pop-place">
          <strong>{p.name}</strong>
          <span className="cm-pop-sub"> {p.crags[0].region}</span>
          <ul className="cm-pop-list">
            {p.crags.map((c) => (
              <li key={c.id}>
                <Link to={`/crag/${c.id}`}>{c.name}</Link> <span className="muted">루트 {routeCount(c)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function CragPopup({ c }: { c: Crag }) {
  const n = routeCount(c)
  const g = groupLabel(cragGroup(c), [c])
  return (
    <div className="cm-pop">
      <div className="cm-pop-sub">
        {c.region}
        {g && !c.name.startsWith(g) && !c.name.startsWith(cragGroup(c)) ? ` · ${g}` : ''}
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
