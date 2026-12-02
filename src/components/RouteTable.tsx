import { gradeColor, ROUTE_TYPE_LABEL } from '../lib/grades'
import type { Route } from '../types'

interface Props {
  routes: Route[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
}

export default function RouteTable({ routes, selectedId, onSelect }: Props) {
  if (routes.length === 0) return <p className="muted">등록된 루트가 없습니다.</p>
  return (
    <ol className="route-list">
      {routes.map((r) => {
        const active = r.id === selectedId
        const meta = [
          ROUTE_TYPE_LABEL[r.type],
          r.lengthM ? `${r.lengthM}m` : null,
          r.bolts ? `볼트 ${r.bolts}` : null,
          r.pitches && r.pitches > 1 ? `${r.pitches}피치` : null,
        ].filter(Boolean)
        return (
          <li key={r.id}>
            <button
              className={'route-row' + (active ? ' active' : '')}
              onClick={() => onSelect?.(active ? null : r.id)}
              aria-pressed={active}
            >
              <span className="num" style={{ background: gradeColor(r.grade) }}>
                {r.number}
              </span>
              <span className="body">
                <strong>{r.name}</strong>
                <small>{meta.join(' · ')}</small>
                {active && (r.notes || r.firstAscent) && (
                  <small className="notes">
                    {r.notes}
                    {r.notes && r.firstAscent ? ' · ' : ''}
                    {r.firstAscent && `초등: ${r.firstAscent}`}
                  </small>
                )}
              </span>
              <span className="grade" style={{ color: gradeColor(r.grade) }}>
                {r.grade}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
