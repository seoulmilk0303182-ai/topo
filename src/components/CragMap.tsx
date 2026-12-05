import 'leaflet/dist/leaflet.css'
import type { GeoJsonObject } from 'geojson'
import { useMemo, useState } from 'react'
import { CircleMarker, GeoJSON, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Link } from 'react-router-dom'
import korea from '../data/koreaMap.json'
import { routeCount } from '../lib/groups'
import { distanceKm, fmtKm, type Origin } from '../lib/geo'
import type { Crag } from '../types'

/**
 * 바탕 지도: 앱에 내장한 시·도 경계(Natural Earth)를 항상 깔고,
 * 온라인 지도 타일은 불러올 수 있을 때만 그 위에 얹는다.
 * (외부 이미지를 막는 환경 — 예: claude.ai 아티팩트 — 에서도 지도가 보이도록)
 */
export default function CragMap({ crags, origin }: { crags: Crag[]; origin?: Origin | null }) {
  const real = crags.filter((c) => !c.demo)
  const [tilesOk, setTilesOk] = useState(true)
  const bounds = useMemo(() => {
    if (real.length === 0) return undefined
    // 기준 위치가 있으면 가까운 10곳과 기준점이 보이게
    const pick = origin ? [...real].sort((a, b) => distanceKm(origin, a.location) - distanceKm(origin, b.location)).slice(0, 10) : real
    const lats = [...pick.map((c) => c.location.lat), ...(origin ? [origin.lat] : [])]
    const lngs = [...pick.map((c) => c.location.lng), ...(origin ? [origin.lng] : [])]
    const pad = 0.15
    return [
      [Math.min(...lats) - pad, Math.min(...lngs) - pad],
      [Math.max(...lats) + pad, Math.max(...lngs) + pad],
    ] as [[number, number], [number, number]]
  }, [real, origin])

  return (
    <MapContainer
      key={real.length + (origin ? `${origin.lat},${origin.lng}` : '')}
      bounds={bounds}
      center={bounds ? undefined : [36.4, 127.8]}
      zoom={bounds ? undefined : 7}
      maxZoom={13}
      className="map map-vector"
      scrollWheelZoom
    >
      <GeoJSON
        data={korea as unknown as GeoJsonObject}
        attribution="경계 © Natural Earth"
        style={(f) => ({
          color: '#a8a29e',
          weight: 1,
          fillColor: f?.properties?.k ? '#f5f1ea' : '#ece8e1',
          fillOpacity: 1,
        })}
      />
      {tilesOk && (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          eventHandlers={{ tileerror: () => setTilesOk(false) }}
        />
      )}
      {real.map((c) => (
        <CircleMarker
          key={c.id}
          center={[c.location.lat, c.location.lng]}
          radius={8}
          pathOptions={{ color: '#fff', weight: 2, fillColor: '#ea580c', fillOpacity: 0.95 }}
        >
          <Popup>
            <strong>{c.name}</strong>
            <br />
            {c.address}
            <br />
            루트 {routeCount(c)}개{origin && ` · ${origin.label}에서 ${fmtKm(distanceKm(origin, c.location))}`}
            <br />
            <Link to={`/crag/${c.id}`}>개념도 보기 →</Link>
          </Popup>
        </CircleMarker>
      ))}
      {origin && (
        <CircleMarker center={[origin.lat, origin.lng]} radius={7} pathOptions={{ color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }}>
          <Popup>{origin.label}</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  )
}
