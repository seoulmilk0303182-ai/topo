import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { gradeColor, gradeValue, ROUTE_TYPE_LABEL } from '../lib/grades'
import { useAllCrags, useUserCrags } from '../lib/store'
import type { Crag, RouteType } from '../types'

const CragMap = lazy(() => import('../components/CragMap'))

function routeCount(c: Crag) {
  return c.sectors.reduce((n, s) => n + s.routes.length, 0)
}

function gradeRange(c: Crag): [string, string] | null {
  const rs = c.sectors.flatMap((s) => s.routes).filter((r) => gradeValue(r.grade) !== null)
  if (rs.length === 0) return null
  rs.sort((a, b) => gradeValue(a.grade)! - gradeValue(b.grade)!)
  return [rs[0].grade, rs[rs.length - 1].grade]
}

export default function HomePage() {
  const crags = useAllCrags()
  const userIds = new Set(useUserCrags().map((c) => c.id))
  const [q, setQ] = useState('')
  const [region, setRegion] = useState('전체')
  const [style, setStyle] = useState<RouteType | '전체'>('전체')
  const [view, setView] = useState<'list' | 'map'>('list')

  const regions = useMemo(() => ['전체', ...new Set(crags.filter((c) => !c.demo).map((c) => c.region))], [crags])

  const totalRoutes = crags.filter((c) => !c.demo).reduce((n, c) => n + routeCount(c), 0)
  const filtered = [...crags].sort((a, b) => Number(!!a.demo) - Number(!!b.demo)).filter((c) => {
    if (region !== '전체' && c.region !== region) return false
    if (style !== '전체' && !c.styles.includes(style)) return false
    if (q) {
      const hay = [c.name, c.address, c.region, ...c.sectors.flatMap((s) => [s.name, ...s.routes.map((r) => r.name)])]
        .join(' ')
        .toLowerCase()
      if (!hay.includes(q.toLowerCase())) return false
    }
    return true
  })

  return (
    <div className="page">
      <section className="hero">
        <h1>한국 야외 암장 개념도</h1>
        <p>흩어진 개념도를 한 가지 보기 쉬운 형식으로. 루트를 누르면 바로 위치가 보입니다.</p>
        <p className="stats">
          암장 <b>{crags.filter((c) => !c.demo).length}</b>곳 · 루트 <b>{totalRoutes}</b>개 · 여러 자료 교차 확인
        </p>
        <input
          className="search"
          type="search"
          placeholder="암장, 지역, 루트 이름 검색"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="filters">
          <div className="chips" role="group" aria-label="지역">
            {regions.map((r) => (
              <button key={r} className={r === region ? 'chip on' : 'chip'} onClick={() => setRegion(r)}>
                {r}
              </button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="등반 형태">
            {(['전체', 'sport', 'trad', 'multipitch'] as const).map((s) => (
              <button key={s} className={s === style ? 'chip on' : 'chip'} onClick={() => setStyle(s)}>
                {s === '전체' ? '모든 형태' : ROUTE_TYPE_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
        <div className="seg">
          <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>
            목록
          </button>
          <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>
            지도
          </button>
        </div>
      </section>

      {view === 'map' ? (
        <Suspense fallback={<div className="map muted">지도 불러오는 중…</div>}>
          <CragMap crags={filtered} />
        </Suspense>
      ) : (
        <ul className="crag-grid">
          {filtered.map((c) => {
            const n = routeCount(c)
            const range = gradeRange(c)
            return (
              <li key={c.id}>
                <Link to={`/crag/${c.id}`} className="crag-card">
                  <div className="crag-card-top">
                    <span className="region">{c.region}</span>
                    {c.demo && <span className="tag demo">예시</span>}
                    {userIds.has(c.id) && <span className="tag mine">내 개념도</span>}
                  </div>
                  <h2>{c.name}</h2>
                  <p className="addr">{c.address}</p>
                  <div className="crag-card-meta">
                    {c.rockType && <span>{c.rockType}</span>}
                    {c.styles.map((s) => (
                      <span key={s}>{ROUTE_TYPE_LABEL[s]}</span>
                    ))}
                  </div>
                  <div className="crag-card-foot">
                    {n > 0 ? (
                      <>
                        <span>루트 {n}개</span>
                        {range &&
                          (range[0] === range[1] ? (
                            <b style={{ color: gradeColor(range[0]) }}>{range[0]}</b>
                          ) : (
                            <span>
                              <b style={{ color: gradeColor(range[0]) }}>{range[0]}</b> ~{' '}
                              <b style={{ color: gradeColor(range[1]) }}>{range[1]}</b>
                            </span>
                          ))}
                      </>
                    ) : (
                      <span className="muted">개념도 준비 중</span>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
          {filtered.length === 0 && <p className="muted">조건에 맞는 암장이 없습니다.</p>}
        </ul>
      )}
    </div>
  )
}
