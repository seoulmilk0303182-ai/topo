import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CragCard from '../components/CragCard'
import { REGION_ORDER, groupsOf, regionPath, routeCount } from '../lib/groups'
import { useAllCrags, useUserCrags } from '../lib/store'
import { useFavs, useRecent } from '../lib/recent'
import type { Crag } from '../types'

/** 루트 이름으로 걸린 경우 어떤 루트인지 알려준다 */
function routeHint(c: Crag, query: string) {
  if ([c.name, c.address, c.region, c.group ?? ''].join(' ').toLowerCase().includes(query)) return undefined
  const names = [...new Set(c.sectors.flatMap((s) => [s.name, ...s.routes.map((r) => r.name)]).filter((n) => n.toLowerCase().includes(query)))]
  if (!names.length) return undefined
  return '찾은 루트·벽: ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ` 외 ${names.length - 3}` : '')
}

function QuickList({ title, ids, crags }: { title: string; ids: string[]; crags: Crag[] }) {
  const list = ids.map((id) => crags.find((c) => c.id === id)).filter((c): c is Crag => !!c)
  if (!list.length) return null
  return (
    <div className="quick">
      <h3>{title}</h3>
      <div className="quick-chips">
        {list.map((c) => (
          <Link key={c.id} to={`/crag/${c.id}`}>
            {c.name}
            <small>{c.region}</small>
          </Link>
        ))}
      </div>
    </div>
  )
}

const CragMap = lazy(() => import('../components/CragMap'))

export default function HomePage() {
  const all = useAllCrags()
  const crags = all.filter((c) => !c.demo)
  const userIds = new Set(useUserCrags().map((c) => c.id))
  const [q, setQ] = useState('')
  const [view, setView] = useState<'list' | 'map'>('list')
  const favs = useFavs()
  const recent = useRecent()

  const regions = useMemo(() => {
    const names = [...new Set(crags.map((c) => c.region))]
    names.sort((a, b) => (REGION_ORDER.indexOf(a) + 99) % 99 - (REGION_ORDER.indexOf(b) + 99) % 99)
    return names.map((r) => {
      const cs = crags.filter((c) => c.region === r)
      const groups = groupsOf(cs, r)
      return { name: r, crags: cs.length, routes: cs.reduce((n, c) => n + routeCount(c), 0), top: groups.slice(0, 4).map((g) => g.name) }
    })
  }, [crags])

  const totalRoutes = crags.reduce((n, c) => n + routeCount(c), 0)
  const query = q.trim().toLowerCase()
  const hits = query
    ? all.filter((c) =>
        [c.name, c.address, c.region, c.group ?? '', ...c.sectors.flatMap((s) => [s.name, ...s.routes.map((r) => r.name)])]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    : []

  return (
    <div className="page">
      <section className="hero">
        <h1>한국 야외 암장 개념도</h1>
        <p>흩어진 개념도를 한 가지 보기 쉬운 형식으로. 루트를 누르면 바로 위치가 보입니다.</p>
        <p className="stats">
          암장 <b>{crags.length}</b>곳 · 루트 <b>{totalRoutes}</b>개 · 여러 자료 교차 확인
        </p>
        <input
          className="search"
          type="search"
          placeholder="암장, 산, 루트 이름으로 바로 찾기"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {!query && (
          <div className="seg">
            <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>
              지역
            </button>
            <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>
              지도
            </button>
          </div>
        )}
      </section>

      {!query && (
        <>
          <QuickList title="★ 즐겨찾기" ids={favs} crags={crags} />
          <QuickList title="최근 본 암장" ids={recent.filter((id) => !favs.includes(id))} crags={crags} />
        </>
      )}

      {query ? (
        <>
          <h2 className="list-title">검색 결과 {hits.length}곳</h2>
          <ul className="crag-grid">
            {hits.map((c) => (
              <CragCard key={c.id} c={c} mine={userIds.has(c.id)} showRegion hint={routeHint(c, query)} />
            ))}
            {hits.length === 0 && <p className="muted">찾는 암장·루트가 없습니다.</p>}
          </ul>
        </>
      ) : view === 'map' ? (
        <Suspense fallback={<div className="map muted">지도 불러오는 중…</div>}>
          <CragMap crags={crags} />
        </Suspense>
      ) : (
        <ul className="region-grid">
          {regions.map((r) => (
            <li key={r.name}>
              <Link to={regionPath(r.name)} className="region-card">
                <h2>{r.name}</h2>
                <p className="region-count">
                  암장 {r.crags}곳 · 루트 {r.routes}개
                </p>
                <p className="region-top">{r.top.join(' · ')}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {all.some((c) => c.demo) && !query && view === 'list' && (
        <p className="muted small demo-link">
          예시 데이터: {all.filter((c) => c.demo).map((c) => (
            <Link key={c.id} to={`/crag/${c.id}`}>
              {c.name}
            </Link>
          ))}
        </p>
      )}
    </div>
  )
}
