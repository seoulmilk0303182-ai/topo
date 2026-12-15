import { useTitle } from '../lib/useTitle'
import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CragCard, { GradeRange, gradeRange } from '../components/CragCard'
import { ROUTE_TYPE_LABEL } from '../lib/grades'
import { cragGroup, groupLabel, withCity, groupPath, groupPlace, groupsOf, regionPath, shortName } from '../lib/groups'
import { useAllCrags, useUserCrags } from '../lib/store'
import type { RouteType } from '../types'
import { KAKAO_KEY } from '../lib/env'

// 카카오맵 키가 있으면 카카오맵, 없으면 내장 지도 (src/lib/env.ts)
const CragMap = lazy(() => (KAKAO_KEY ? import('../components/KakaoMap') : import('../components/CragMap')))

function useStyleFilter() {
  const [style, setStyle] = useState<RouteType | '전체'>('전체')
  const chips = (
    <div className="chips" role="group" aria-label="등반 형태">
      {(['전체', 'sport', 'trad', 'multipitch'] as const).map((s) => (
        <button key={s} className={s === style ? 'chip on' : 'chip'} onClick={() => setStyle(s)}>
          {s === '전체' ? '모든 형태' : ROUTE_TYPE_LABEL[s]}
        </button>
      ))}
    </div>
  )
  return { style, chips }
}

export function Crumbs({ region, group, crag }: { region: string; group?: string; crag?: string }) {
  // 암장 페이지에서: 묶음에 암장이 하나뿐이면(묶음 이름 = 암장) 묶음 단계는 건너뛴다
  const crags = useAllCrags()
  const members = group ? crags.filter((c) => !c.demo && c.region === region && cragGroup(c) === group) : []
  const groupHasMany = members.length > 1
  const label = group ? groupLabel(group, members) : ''
  return (
    <nav className="crumbs" aria-label="위치">
      <Link to="/">전체</Link>
      <span>›</span>
      {group || crag ? <Link to={regionPath(region)}>{region}</Link> : <b>{region}</b>}
      {group && (!crag || groupHasMany) && (
        <>
          <span>›</span>
          {crag ? <Link to={groupPath(region, group)}>{label}</Link> : <b>{label}</b>}
        </>
      )}
      {crag && (
        <>
          <span>›</span>
          <b>{crag}</b>
        </>
      )}
    </nav>
  )
}

export default function RegionPage() {
  const { region = '' } = useParams()
  const crags = useAllCrags().filter((c) => !c.demo && c.region === region)
  const { style, chips } = useStyleFilter()
  const [view, setView] = useState<'list' | 'map'>('list')
  const shown = crags.filter((c) => style === '전체' || c.styles.includes(style))
  const groups = groupsOf(shown, region)
  useTitle(region)
  if (crags.length === 0)
    return (
      <div className="page">
        <p>지역을 찾을 수 없습니다.</p>
        <Link to="/">← 처음으로</Link>
      </div>
    )

  return (
    <div className="page">
      <Crumbs region={region} />
      <h1 className="list-h1">{region}</h1>
      <p className="muted">
        {groups.length}개 지역 · 암장 {shown.length}곳 — 산·지역을 고르세요
      </p>
      <div className="filters">{chips}</div>
      <div className="seg">
        <button className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>
          목록
        </button>
        <button className={view === 'map' ? 'on' : ''} onClick={() => setView('map')}>
          지도
        </button>
      </div>
      {view === 'map' ? (
        <Suspense fallback={<div className="map muted">지도 불러오는 중…</div>}>
          <CragMap crags={shown} />
        </Suspense>
      ) : (
        <ul className="group-grid">
          {groups.map((g) => {
            const single = g.crags.length === 1
            const to = single ? `/crag/${g.crags[0].id}` : groupPath(region, g.name)
            return (
              <li key={g.name}>
                <Link to={to} className="group-card">
                  <div className="group-head">
                    <h2>{single ? withCity(g.crags[0].name, g.name, g.label) : g.label}</h2>
                    {!single && <span className="group-n">{g.crags.length}곳</span>}
                  </div>
                  {!single && groupPlace(g.crags) && <p className="group-place">{groupPlace(g.crags)}</p>}
                  <p className="group-sub">
                    {single
                      ? g.crags[0].address
                      : g.crags
                          .slice(0, 5)
                          .map((c) => shortName(c.name, g.name))
                          .join(' · ') + (g.crags.length > 5 ? ` 외 ${g.crags.length - 5}곳` : '')}
                  </p>
                  <div className="group-foot">
                    {g.routes > 0 ? (
                      <>
                        <span>루트 {g.routes}개</span>
                        <GradeRange range={gradeRange(g.crags)} />
                      </>
                    ) : (
                      <span className="muted">루트 준비 중</span>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
          {groups.length === 0 && <p className="muted">조건에 맞는 암장이 없습니다.</p>}
        </ul>
      )}
    </div>
  )
}

export function GroupPage() {
  const { region = '', group = '' } = useParams()
  const userIds = new Set(useUserCrags().map((c) => c.id))
  const crags = useAllCrags().filter((c) => !c.demo && c.region === region && cragGroup(c) === group)
  const { style, chips } = useStyleFilter()
  const shown = groupsOf(
    crags.filter((c) => style === '전체' || c.styles.includes(style)),
    region,
  ).flatMap((g) => g.crags)
  const label = groupLabel(group, crags)
  useTitle(label)

  return (
    <div className="page">
      <Crumbs region={region} group={group} />
      <h1 className="list-h1">{label}</h1>
      <p className="muted">
        {groupPlace(crags) && <>{groupPlace(crags)} · </>}암장 {shown.length}곳
      </p>
      <div className="filters">{chips}</div>
      <ul className="crag-grid">
        {shown.map((c) => (
          <CragCard key={c.id} c={c} mine={userIds.has(c.id)} />
        ))}
        {shown.length === 0 && <p className="muted">조건에 맞는 암장이 없습니다.</p>}
      </ul>
    </div>
  )
}
