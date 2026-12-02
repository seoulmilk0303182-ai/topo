import { numLabel } from '../lib/routeHelpers'
import { gradeColor, isAid, ROUTE_TYPE_LABEL } from '../lib/grades'
import type { CheckStatus, Route, Source } from '../types'

interface Props {
  routes: Route[]
  selectedId?: string | null
  onSelect?: (id: string | null) => void
  /** 출처 id → 출처 (번호는 배열 순서 + 1) */
  sources?: Source[]
}

const CHECK: Record<CheckStatus, { icon: string; label: string; cls: string }> = {
  confirmed: { icon: '✓', label: '교차 확인', cls: 'ok' },
  conflict: { icon: '!', label: '자료마다 다름', cls: 'warn' },
  single: { icon: '1', label: '출처 1곳', cls: 'single' },
}

export default function RouteTable({ routes, selectedId, onSelect, sources = [] }: Props) {
  if (routes.length === 0) return <p className="muted">등록된 루트가 없습니다.</p>
  const srcIndex = new Map(sources.map((s, i) => [s.id ?? `#${i}`, i + 1]))
  const ref = (id: string) => {
    const n = srcIndex.get(id)
    const src = sources[(n ?? 0) - 1]
    return (
      <a key={id} className="src-ref" href={`#src-${n}`} title={src?.title} onClick={(e) => e.stopPropagation()}>
        [{n ?? id}]
      </a>
    )
  }
  return (
    <ol className="route-list">
      {routes.map((r) => {
        const active = r.id === selectedId
        const np = r.pitches?.length ?? 0
        const meta = [
          ROUTE_TYPE_LABEL[r.type],
          np > 1 ? `${np}피치` : null,
          r.lengthM ? `${r.lengthM}m` : null,
          r.bolts ? `볼트 ${r.bolts}` : null,
        ].filter(Boolean)
        const chk = r.check ? CHECK[r.check.status] : null
        return (
          <li key={r.id} id={`route-${r.id}`}>
            <button className={'route-row' + (active ? ' active' : '')} onClick={() => onSelect?.(active ? null : r.id)} aria-pressed={active} aria-expanded={active}>
              <span className="num" style={{ background: gradeColor(r.grade) }}>
                {numLabel(r.number)}
              </span>
              <span className="body">
                <strong>
                  {r.name}
                  {chk && (
                    <span className={`chk chk-${chk.cls}`} title={chk.label}>
                      {chk.icon}
                    </span>
                  )}
                </strong>
                <small>{meta.join(' · ')}</small>
                {np > 1 && !active && r.pitches!.some((p) => p.grade !== '?') && (
                  <span className="pitch-strip" aria-label="피치별 난이도">
                    {r.pitches!.map((p, i) => (
                      <b key={i} style={{ color: isAid(p.grade) ? '#57534e' : gradeColor(p.grade) }}>
                        {p.grade}
                      </b>
                    ))}
                  </span>
                )}
              </span>
              <span className="grade" style={{ color: gradeColor(r.grade) }}>
                {r.grade}
              </span>
            </button>
            {active && (
              <div className="route-detail">
                {np > 1 && r.pitches!.some((p) => p.grade !== '?' || p.lengthM) && (
                  <table className="pitch-table">
                    <thead>
                      <tr>
                        <th>피치</th>
                        <th>난이도</th>
                        <th>길이</th>
                        <th>볼트/장비</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.pitches!.map((p, i) => (
                        <tr key={i}>
                          <td>{i + 1}P</td>
                          <td style={{ color: isAid(p.grade) ? '#57534e' : gradeColor(p.grade), fontWeight: 700 }}>{p.grade === '?' ? '-' : p.grade}</td>
                          <td>{p.lengthM ? `${p.lengthM}m` : '-'}</td>
                          <td>{[p.bolts ? `${p.bolts}개` : null, p.gear].filter(Boolean).join(' + ') || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {(r.firstAscent || r.notes) && (
                  <p>
                    {r.firstAscent && <>개척: {r.firstAscent}</>}
                    {r.firstAscent && r.notes && <br />}
                    {r.notes}
                  </p>
                )}
                {r.check && (
                  <div className={`check-box chk-${CHECK[r.check.status].cls}`}>
                    <b>{CHECK[r.check.status].label}</b>
                    {r.check.note && <span> — {r.check.note}</span>}
                    {r.check.variants?.map((v) => (
                      <div key={v.label} className="variant">
                        <span className="muted">{v.label}</span>
                        <span className="variant-vals">
                          {v.values.map((val) => (
                            <span key={val.value} className="variant-val">
                              <b>{val.value}</b> {val.sources.map(ref)}
                            </span>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {r.sources && r.sources.length > 0 && <p className="muted small">출처 {r.sources.map(ref)}</p>}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
