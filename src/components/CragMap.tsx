import 'leaflet/dist/leaflet.css'
import type { GeoJsonObject } from 'geojson'
import { useMemo, useState } from 'react'
import { CircleMarker, GeoJSON, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Link } from 'react-router-dom'
import korea from '../data/koreaMap.json'
import { IS_APP } from '../lib/env'
import type { Crag } from '../types'

/**
 * 바탕 지도: 앱에 내장한 시·도 경계(Natural Earth)를 항상 깔고,
 * 온라인 지도 타일은 불러올 수 있을 때만 그 위에 얹는다.
 * (외부 이미지를 막는 환경 — 예: claude.ai 아티팩트 — 에서도 지도가 보이도록)
 * 앱 빌드에서는 OSM 타일을 쓰지 않는다 (OSM 타일 서버 이용 정책 — 앱 지도는 카카오맵, KakaoMap.tsx).
 */
export default function CragMap({ crags }: { crags: Crag[] }) {
  const real = crags.filter((c) => !c.demo)
  const [tilesOk, setTilesOk] = useState(!IS_APP)
  const bounds = useMemo(() => {
    if (real.length === 0) return undefined
    const lats = real.map((c) => c.location.lat)
    const lngs = real.map((c) => c.location.lng)
    const pad = 0.15
    return [
      [Math.min(...lats) - pad, Math.min(...lngs) - pad],
      [Math.max(...lats) + pad, Math.max(...lngs) + pad],
    ] as [[number, number], [number, number]]
  }, [real])

  return (
    <MapContainer
      key={real.length}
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
            <Link to={`/crag/${c.id}`}>개념도 보기 →</Link>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
