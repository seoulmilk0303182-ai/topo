import 'leaflet/dist/leaflet.css'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Link } from 'react-router-dom'
import type { Crag } from '../types'

export default function CragMap({ crags }: { crags: Crag[] }) {
  const real = crags.filter((c) => !c.demo)
  return (
    <MapContainer center={[36.4, 127.8]} zoom={7} className="map" scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {real.map((c) => (
        <CircleMarker
          key={c.id}
          center={[c.location.lat, c.location.lng]}
          radius={9}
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
