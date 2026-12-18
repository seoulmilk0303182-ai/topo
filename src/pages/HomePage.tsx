import { useTitle } from '../lib/useTitle'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { normQ, textMatch } from '../lib/search'
import CragCard from '../components/CragCard'
import { REGION_ORDER, groupsOf, regionPath, routeCount, routeKey } from '../lib/groups'
import { useAllCrags, useUserCrags } from '../lib/store'
import type { Crag } from '../types'
import { KAKAO_KEY } from '../lib/env'

/** 루트 이름으로 걸린 경우 어떤 루트인지 알려준다 */
function routeHint(c: Crag, query: string): { hint?: string; route?: string } {
  if ([c.name, c.group ?? ''].some((t) => textMatch(t, query, true)) || [c.address, c.region].some((t) => textMatch(t, query))) return {}
  // '비너스길'·'비너스' 처럼 같은 루트의 다른 표기는 한 번만
  const byKey = new Map<string, string>()
  for (const n of c.sectors.flatMap((s) => s.routes.map((r) => r.name)).filter((n) => textMatch(n, query))) {
    const k = routeKey(n) ?? n
    if (!byKey.has(k)) byKey.set(k, n)
  }
  const routes = [...byKey.values()]
  const names = [...new Set([...c.sectors.map((s) => s.name).filter((n) => textMatch(n, query)), ...routes])]
  if (!names.length) return {}
  return { hint: '찾은 루트·벽: ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ` 외 ${names.length - 3}` : ''), route: routes[0] }
}

// 카카오맵 키가 있으면 카카오맵, 없으면 내장 지도 (src/lib/env.ts)
const CragMap = lazy(() => (KAKAO_KEY ? import('../components/KakaoMap') : import('../components/CragMap')))

export default function HomePage() {
  useTitle(null)
  const all = useAllCrags()
  const crags = all.filter((c) => !c.demo)
  const userIds = new Set(useUserCrags().map((c) => c.id))
  // 검색어는 주소(?q=)에 남겨, 결과에서 암장을 열었다가 뒤로 와도 그대로
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const setQ = (v: string) =>
    setParams(
      (p) => {
        if (v) p.set('q', v)
        else p.delete('q')
        return p
      },
      { replace: true },
    )
  const [view, setView] = useState<'list' | 'map'>('list')

  const regions = useMemo(() => {
    const names = [...new Set(crags.map((c) => c.region))]
    names.sort((a, b) => (REGION_ORDER.indexOf(a) + 99) % 99 - (REGION_ORDER.indexOf(b) + 99) % 99)
    return names.map((r) => {
      const cs = crags.filter((c) => c.region === r)
      const groups = groupsOf(cs, r)
      return { name: r, crags: cs.length, routes: cs.reduce((n, c) => n + routeCount(c), 0), top: groups.slice(0, 4).map((g) => g.label) }
    })
  }, [crags])

  const totalRoutes = crags.reduce((n, c) => n + routeCount(c), 0)
  const query = normQ(q)
  const hits = query
    ? all.filter((c) =>
        [c.name, c.group ?? ''].some((t) => textMatch(t, query, true)) ||
        [c.address, c.region, ...c.sectors.flatMap((s) => [s.name, ...s.routes.map((r) => r.name)])].some((t) => textMatch(t, query)),
      )
    : []

  return (
    <div className="page">
      <section className="hero">
        <h1>한국 야외 암장 개념도</h1>
        <p>흩어진 개념도를 한 가지 보기 쉬운 형식으로. 루트를 누르면 바로 위치가 보입니다.</p>
        <p className="stats">
          암장 <b>{crags.length}</b>곳 · 루트 <b>{totalRoutes}</b>개
        </p>
        <input
          className="search"
          type="search"
          placeholder="암장, 산, 루트 이름으로 바로 찾기"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {!q.trim() && (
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

      {q.trim() ? (
        <>
          <h2 className="list-title">검색 결과 {hits.length}곳</h2>
          <ul className="crag-grid">
            {hits.map((c) => (
              <CragCard key={c.id} c={c} mine={userIds.has(c.id)} showRegion {...routeHint(c, query)} />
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
      {import.meta.env.DEV && all.some((c) => c.demo) && !query && view === 'list' && (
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
