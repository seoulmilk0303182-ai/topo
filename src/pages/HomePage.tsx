import { lazy, Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CragCard from '../components/CragCard'
import { REGION_ORDER, groupsOf, regionPath, routeCount } from '../lib/groups'
import { useAllCrags, useUserCrags } from '../lib/store'
import { CITIES, distanceKm, locate, setOrigin, useOrigin } from '../lib/geo'
import type { Crag } from '../types'

/** 첫 화면 조건 필터 (색인의 tags·styles 로 판단) */
const FILTERS: { k: string; label: string; title: string; test: (c: Crag) => boolean }[] = [
  { k: 'easy', label: '🔰 입문 루트 많음', title: '5.10a 이하 루트가 5개 이상', test: (c) => (c.tags?.easy ?? 0) >= 5 },
  { k: 'walk', label: '🚶 걷기 15분 이내', title: '주차 후 바위까지 15분 이내 (글에 적힌 곳만)', test: (c) => c.tags?.approachMin !== undefined && c.tags.approachMin <= 15 },
  { k: 'winter', label: '☀️ 겨울에 따뜻', title: '남향·양지 등 겨울 등반 추천으로 적힌 곳', test: (c) => !!c.tags?.winter },
  { k: 'summer', label: '🌲 여름에 시원', title: '북향·그늘 등 여름 등반 추천으로 적힌 곳', test: (c) => !!c.tags?.summer },
  { k: 'sport', label: '스포츠', title: '볼트가 박힌 스포츠 루트가 있는 곳', test: (c) => c.styles.includes('sport') },
  { k: 'multi', label: '멀티피치', title: '여러 피치 루트가 있는 곳', test: (c) => c.styles.includes('multipitch') },
]

/** 루트 이름으로 걸린 경우 어떤 루트인지 알려준다 */
function routeHint(c: Crag, query: string) {
  if ([c.name, c.address, c.region, c.group ?? ''].join(' ').toLowerCase().includes(query)) return undefined
  const names = [...new Set(c.sectors.flatMap((s) => [s.name, ...s.routes.map((r) => r.name)]).filter((n) => n.toLowerCase().includes(query)))]
  if (!names.length) return undefined
  return '찾은 루트·벽: ' + names.slice(0, 3).join(', ') + (names.length > 3 ? ` 외 ${names.length - 3}` : '')
}

const CragMap = lazy(() => import('../components/CragMap'))

export default function HomePage() {
  const all = useAllCrags()
  const crags = all.filter((c) => !c.demo)
  const userIds = new Set(useUserCrags().map((c) => c.id))
  const [q, setQ] = useState('')
  const [view, setView] = useState<'list' | 'map'>('list')
  const [on, setOn] = useState<Set<string>>(new Set())
  const origin = useOrigin()
  const [near, setNear] = useState(false)
  const [locState, setLocState] = useState<'idle' | 'busy' | string>('idle')
  const askNear = () => {
    if (near) {
      setNear(false)
      return
    }
    setNear(true)
    if (origin) return
    setLocState('busy')
    locate().then(
      (o) => {
        setOrigin(o)
        setLocState('idle')
      },
      (why: string) => setLocState(why),
    )
  }
  const filtering = on.size > 0 || near
  const filtered = useMemo(() => {
    const fs = FILTERS.filter((f) => on.has(f.k))
    const cs = crags.filter((c) => fs.every((f) => f.test(c)))
    if (near && origin) return cs.map((c) => ({ c, km: distanceKm(origin, c.location) })).sort((a, b) => a.km - b.km)
    return cs.map((c) => ({ c, km: undefined as number | undefined })).sort((a, b) => routeCount(b.c) - routeCount(a.c))
  }, [crags, on, near, origin])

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
          <div className="find-bar">
            <div className="chips" role="group" aria-label="조건으로 찾기">
              <button className={'chip near-chip' + (near ? ' on' : '')} onClick={askNear} aria-pressed={near}>
                📍 {near && origin ? `${origin.label} 가까운 순` : '내 주변'}
              </button>
              {FILTERS.map((f) => {
                const active = on.has(f.k)
                const n = crags.filter(f.test).length
                return (
                  <button
                    key={f.k}
                    className={'chip' + (active ? ' on' : '')}
                    title={f.title}
                    aria-pressed={active}
                    onClick={() => {
                      const next = new Set(on)
                      if (active) next.delete(f.k)
                      else next.add(f.k)
                      setOn(next)
                    }}
                  >
                    {f.label} <small>{n}</small>
                  </button>
                )
              })}
              {filtering && (
                <button className="chip ghost-chip" onClick={() => { setOn(new Set()); setNear(false) }}>
                  조건 해제
                </button>
              )}
            </div>
            {near && (locState === 'busy' ? (
              <p className="muted small loc-note">위치 찾는 중…</p>
            ) : (
              (locState !== 'idle' || origin) && (
                <div className="loc-pick">
                  <span className="muted small">{locState !== 'idle' ? `${locState} — 기준 도시를 고르세요:` : '기준 바꾸기:'}</span>
                  {CITIES.map((ct) => (
                    <button key={ct.label} className={'city' + (origin?.label === ct.label ? ' on' : '')} onClick={() => { setOrigin(ct); setLocState('idle') }}>
                      {ct.label}
                    </button>
                  ))}
                  {locState === 'idle' && (
                    <button className="city" onClick={() => { setLocState('busy'); locate().then((o) => { setOrigin(o); setLocState('idle') }, (why: string) => setLocState(why)) }}>
                      📍 내 위치
                    </button>
                  )}
                </div>
              )
            ))}
          </div>
        )}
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
          <CragMap crags={filtering ? filtered.map((x) => x.c) : crags} origin={near ? origin : null} />
        </Suspense>
      ) : filtering ? (
        <>
          <h2 className="list-title">
            {near && origin ? `${origin.label}에서 가까운 순` : '조건에 맞는 암장'} {filtered.length}곳
            {near && origin && <small className="muted"> · 직선거리</small>}
          </h2>
          <ul className="crag-grid">
            {filtered.map(({ c, km }) => (
              <CragCard key={c.id} c={c} km={km} mine={userIds.has(c.id)} showRegion />
            ))}
            {filtered.length === 0 && <p className="muted">조건에 맞는 암장이 없습니다. 조건을 줄여 보세요.</p>}
          </ul>
          {(on.has('winter') || on.has('summer') || on.has('walk')) && (
            <p className="muted small">계절·걷는 시간은 설명에 적혀 있는 암장만 걸러집니다. 아는 정보가 있으면 루트 댓글로 알려 주세요.</p>
          )}
        </>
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
