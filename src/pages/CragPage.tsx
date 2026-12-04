import { useEffect, useMemo, useRef, useState } from 'react'
import { Crumbs } from './RegionPage'
import { cragGroup, routeKey } from '../lib/groups'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import GradeLegend from '../components/GradeLegend'
import RouteTable from '../components/RouteTable'
import TopoView from '../components/TopoView'
import { GRADE_BANDS, gradeBand } from '../lib/grades'
import { deleteUserCrag, useAllCrags, useUserCrags } from '../lib/store'
import type { Route, Sector, Source, SourceKind, SourcePermission } from '../types'

const PERMISSION_LABEL: Record<SourcePermission, string> = {
  granted: '사용 허락',
  reference: '정보 참고',
  original: '직접 확인',
}

const KIND_LABEL: Record<SourceKind, string> = {
  board: '현장 안내판',
  blog: '블로그',
  cafe: '카페',
  community: '커뮤니티',
  wiki: '위키',
  guidebook: '가이드북',
  web: '웹',
  field: '현장 답사',
}

function CheckLegend() {
  return (
    <p className="check-legend">
      <span className="chk chk-ok">✓</span> 여러 출처 일치 <span className="chk chk-warn">!</span> 출처마다 다름 (루트를 눌러 확인){' '}
      <span className="chk chk-single">1</span> 출처 1곳
    </p>
  )
}

const longIntro = (c: { description?: string; approach?: string; parking?: string; rockType?: string }) =>
  [c.description, c.approach, c.parking, c.rockType].join('').length > 160

export default function CragPage() {
  const { id } = useParams()
  const crag = useAllCrags().find((c) => c.id === id)
  const isMine = useUserCrags().some((c) => c.id === id)
  const navigate = useNavigate()
  const [bands, setBands] = useState<Set<string>>(new Set())
  const [kind, setKind] = useState<'all' | 'single' | 'multi'>('all')
  const [more, setMore] = useState(false)
  const matches = useMemo(
    () => (r: Route) => {
      if (bands.size && !bands.has(gradeBand(r.grade).key)) return false
      const multi = (r.pitches?.length ?? 0) > 1 || r.type === 'multipitch'
      if (kind === 'single' && multi) return false
      if (kind === 'multi' && !multi) return false
      return true
    },
    [bands, kind],
  )

  if (!crag) {
    return (
      <div className="page">
        <p>암장을 찾을 수 없습니다.</p>
        <Link to="/">← 목록으로</Link>
      </div>
    )
  }

  const mapUrl = `https://map.naver.com/p/search/${encodeURIComponent(crag.name)}`
  const osmUrl = `https://www.openstreetmap.org/?mlat=${crag.location.lat}&mlon=${crag.location.lng}#map=15/${crag.location.lat}/${crag.location.lng}`

  return (
    <div className={'page crag-page' + (crag.sectors.length > 1 ? '' : ' no-secnav')}>
      {crag.demo ? (
        <Link to="/" className="back">
          ← 처음으로
        </Link>
      ) : (
        <Crumbs region={crag.region} group={cragGroup(crag)} crag={crag.name} />
      )}
      <header className="crag-head">
        <div className="crag-card-top">
          {crag.demo && <span className="tag demo">예시 데이터</span>}
          {isMine && <span className="tag mine">내 개념도</span>}
        </div>
        <h1>{crag.name}</h1>
        <p className="addr">{crag.address}</p>
        <div className={'crag-intro' + (more || !longIntro(crag) ? '' : ' clamped')}>
        {crag.description && <p className="desc">{crag.description}</p>}
        <dl className="facts">
          {crag.rockType && (
            <>
              <dt>암질</dt>
              <dd>{crag.rockType}</dd>
            </>
          )}
          {crag.approach && (
            <>
              <dt>접근</dt>
              <dd>{crag.approach}</dd>
            </>
          )}
          {crag.parking && (
            <>
              <dt>주차</dt>
              <dd>{crag.parking}</dd>
            </>
          )}
          <dt>위치</dt>
          <dd>
            <a href={mapUrl} target="_blank" rel="noreferrer">
              네이버 지도
            </a>{' '}
            ·{' '}
            <a href={osmUrl} target="_blank" rel="noreferrer">
              OSM
            </a>
            {crag.location.approximate && <small className="muted"> (대략 위치 · 현장 확인 필요)</small>}
          </dd>
        </dl>
        </div>
        {longIntro(crag) && (
          <button className="more-btn" onClick={() => setMore(!more)} aria-expanded={more}>
            {more ? '접기 ▴' : '설명 더보기 ▾'}
          </button>
        )}
        {crag.cautions && crag.cautions.length > 0 && (
          <ul className="cautions">
            {crag.cautions.map((c) => (
              <li key={c}>⚠️ {c}</li>
            ))}
          </ul>
        )}
        {isMine && (
          <div className="row-actions">
            <Link className="btn" to={`/editor?id=${crag.id}`}>
              편집
            </Link>
            <button
              className="btn danger"
              onClick={() => {
                if (confirm(`'${crag.name}'을(를) 삭제할까요? 이 브라우저에 저장된 데이터가 지워집니다.`)) {
                  deleteUserCrag(crag.id)
                  navigate('/')
                }
              }}
            >
              삭제
            </button>
          </div>
        )}
      </header>

      {crag.sectors.length === 0 ? (
        <section className="empty">
          <h2>개념도 준비 중</h2>
          <p>
            아직 이 암장의 개념도가 없습니다. 직접 찍은 사진이나 허락받은 자료로{' '}
            <Link to="/editor">개념도를 만들어</Link> 기여해 주세요.
          </p>
        </section>
      ) : (
        <>
          {crag.sectors.length > 1 && (
            <nav className="sector-nav" aria-label="섹터 바로가기">
              {crag.sectors.map((s) => (
                <a key={s.id} href={`#sector-${s.id}`} onClick={(e) => {
                  e.preventDefault()
                  document.getElementById(`sector-${s.id}`)?.scrollIntoView({ behavior: 'smooth' })
                }}>
                  {s.name}
                  <small>{s.routes.length}</small>
                </a>
              ))}
            </nav>
          )}
          <div className="filter-bar">
            <div className="chips" role="group" aria-label="난이도 필터">
              {GRADE_BANDS.map((b) => {
                const on = bands.has(b.key)
                return (
                  <button
                    key={b.key}
                    className={'chip grade-chip' + (on ? ' on' : '')}
                    style={on ? { background: b.color, borderColor: b.color } : { borderColor: b.color, color: b.color }}
                    onClick={() => {
                      const next = new Set(bands)
                      if (on) next.delete(b.key)
                      else next.add(b.key)
                      setBands(next)
                    }}
                  >
                    {b.label}
                  </button>
                )
              })}
            </div>
            <div className="chips" role="group" aria-label="형태 필터">
              {([['all', '전체'], ['single', '싱글피치'], ['multi', '멀티피치']] as const).map(([k, label]) => (
                <button key={k} className={'chip' + (kind === k ? ' on' : '')} onClick={() => setKind(k)}>
                  {label}
                </button>
              ))}
              {(bands.size > 0 || kind !== 'all') && (
                <button className="chip ghost-chip" onClick={() => { setBands(new Set()); setKind('all') }}>
                  필터 해제
                </button>
              )}
            </div>
          </div>
          <details className="legend-box">
            <summary>기호 설명</summary>
            <GradeLegend />
            <CheckLegend />
          </details>
          {(() => {
            const best = bestRoutes(crag.sectors)
            return crag.sectors.map((s, i) => (
            <SectorBlock key={s.id} crag={crag.id} sector={s} sources={crag.sources} matches={matches} prior={priorRoutes(crag.sectors, i)} best={best} />
            ))
          })()}
        </>
      )}

      <section className="sources">
        <h2>출처</h2>
        {crag.sources.length === 0 ? (
          <p className="muted">등록된 출처가 없습니다.</p>
        ) : (
          <ul>
            {crag.sources.map((s, i) => (
              <li key={i} id={`src-${i + 1}`}>
                <span className="src-num">[{i + 1}]</span> <span className={`perm perm-${s.permission}`}>{PERMISSION_LABEL[s.permission]}</span>{' '}
                {s.kind && <span className="kind">{KIND_LABEL[s.kind]}</span>}{' '}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
                {s.author && <span className="muted"> · {s.author}</span>}
                {s.date && <span className="muted"> · {s.date} 작성</span>}
                {s.accessedAt && <span className="muted"> · {s.accessedAt} 확인</span>}
                {s.note && <div className="muted small src-note">{s.note}</div>}
              </li>
            ))}
          </ul>
        )}
        <p className="muted small">마지막 업데이트: {crag.updatedAt}. 루트 정보는 현장 상황과 다를 수 있습니다. 등반 전 반드시 직접 확인하세요.</p>
      </section>
    </div>
  )
}

/** 앞 섹터(다른 개념도)에 이미 나온 루트: 이름 키 → 그때의 난이도 */
/** 같은 이름 루트 중 정보가 가장 많은 것 (피치 난이도 수 → 개념도 선 유무) */
function bestRoutes(sectors: Sector[]) {
  const m = new Map<string, { id: string; score: number; sector: string }>()
  for (const s of sectors)
    for (const r of s.routes) {
      const k = routeKey(r.name)
      if (!k) continue
      const score = (r.pitches?.filter((p) => p.grade !== '?').length ?? 0) * 10 + (s.topo?.lines.some((l) => l.routeId === r.id) ? 5 : 0) + (r.notes ? 1 : 0)
      const cur = m.get(k)
      if (!cur || score > cur.score) m.set(k, { id: r.id, score, sector: s.name })
    }
  return m
}

function priorRoutes(sectors: Sector[], i: number) {
  const m = new Map<string, string>()
  for (const s of sectors.slice(0, i))
    for (const r of s.routes) {
      const k = routeKey(r.name)
      if (k && !m.has(k)) m.set(k, r.grade)
    }
  return m
}

function SectorBlock({ crag, sector, sources, matches, prior, best }: { crag: string; sector: Sector; sources: Source[]; matches: (r: Route) => boolean; prior: Map<string, string>; best: Map<string, { id: string; score: number; sector: string }> }) {
  // 펼친 루트는 주소(?r=)에 남겨 링크로 공유할 수 있게
  const [params, setParams] = useSearchParams()
  const inSector = (rid: string | null) => !!rid && sector.routes.some((x) => x.id === rid)
  const [selected, setSel] = useState<string | null>(() => (inSector(params.get('r')) ? params.get('r') : null))
  const setSelected = (rid: string | null) => {
    setSel(rid)
    setParams(
      (p) => {
        if (rid) p.set('r', rid)
        else if (inSector(p.get('r'))) p.delete('r')
        return p
      },
      { replace: true },
    )
  }
  const [folded, setFolded] = useState(false)
  // 링크로 들어오거나 다른 개념도의 '자세한 개념도' 표시를 누르면(?r= 이 바뀜) 그 루트를 펼치고 스크롤
  const wanted = params.get('r')
  useEffect(() => {
    if (!wanted || !inSector(wanted)) return
    setSel(wanted)
    setFolded(false)
    const t = setTimeout(() => {
      const el = document.getElementById(`route-${wanted}`)
      if (!el) return
      el.scrollIntoView({ block: 'start' })
      // 모바일은 개념도가 위에 고정되니 그 아래로, 데스크톱은 상단바 아래로 맞춘다
      requestAnimationFrame(() => {
        const stacked = window.matchMedia('(max-width: 859px)').matches
        const header = (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 52) + (document.querySelector('.sector-nav')?.getBoundingClientRect().height ?? 0)
        const below = stacked && topoRef.current ? topoRef.current.getBoundingClientRect().bottom : header
        window.scrollBy(0, el.getBoundingClientRect().top - below - 8)
      })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted])
  const topoRef = useRef<HTMLDivElement>(null)
  const routes = [...sector.routes].sort((a, b) => a.number - b.number)
  const shown = routes.filter(matches)
  const dimmed = new Set(routes.filter((r) => !matches(r)).map((r) => r.id))
  const hasTopo = !!sector.topo && sector.topo.lines.length > 0
  // 그림 없이 번호 순서대로 늘어놓은 선 — 실제 위치가 아님을 알린다
  const schematic = hasTopo && !sector.topo!.image

  // 선택한 루트가 화면에 보이게. 모바일(개념도가 목록 위에 고정)과 데스크톱(옆에 고정)을 나눠 처리
  const fromTopo = useRef(false)
  useEffect(() => {
    if (!selected) return
    const viaTopo = fromTopo.current
    fromTopo.current = false
    const el = document.getElementById(`route-${selected}`)
    if (!el) return
    const stacked = window.matchMedia('(max-width: 859px)').matches
    requestAnimationFrame(() => {
      const r = el.getBoundingClientRect()
      const header = (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 52) + (document.querySelector('.sector-nav')?.getBoundingClientRect().height ?? 0)
      if (stacked) {
        // 개념도가 위에 고정 → 그 아래로 행을 맞춤 (가려진 경우에만)
        const topoBottom = topoRef.current ? topoRef.current.getBoundingClientRect().bottom : header
        if (r.top < topoBottom + 4 || (viaTopo && r.top > window.innerHeight - 80)) window.scrollBy({ top: r.top - topoBottom - 8, behavior: 'smooth' })
      } else if (r.top < header + 4 || r.top > window.innerHeight - 60) {
        // 데스크톱: 행이 화면 밖일 때만 최소한으로 스크롤 (누른 행은 그대로)
        window.scrollBy({ top: r.top < header + 4 ? r.top - header - 8 : r.top - window.innerHeight * 0.4, behavior: 'smooth' })
      }
    })
  }, [selected])

  if (shown.length === 0) return null
  return (
    <section className="sector" id={`sector-${sector.id}`}>
      <h2>
        {sector.name} <small className="muted">{shown.length < routes.length ? `${shown.length}/${routes.length}` : routes.length}개</small>
      </h2>
      {sector.description && <p className="sector-desc">{sector.description}</p>}
      <div className={'sector-body' + (hasTopo ? '' : ' no-topo')}>
        {hasTopo && (
          <div className={'sector-topo' + (folded ? ' folded' : '')} ref={topoRef}>
            <button className="fold-btn" onClick={() => setFolded(!folded)} aria-expanded={!folded}>
              {folded ? '▼ 개념도 펼치기' : '▲ 접기'}
            </button>
            {!folded && schematic && <p className="schematic-note">개념도 그림이 없어 번호 순서대로 늘어놓은 배치입니다 (실제 위치와 다를 수 있음)</p>}
            {!folded && <TopoView
              topo={sector.topo!}
              routes={routes}
              selectedId={selected}
              dimmedIds={dimmed}
              onSelect={(id) => {
                fromTopo.current = true
                setSelected(id)
              }}
            />}
          </div>
        )}
        <div className="sector-routes">
          <RouteTable
            crag={crag}
            routes={shown}
            selectedId={selected}
            onSelect={setSelected}
            sources={sources}
            prior={prior}
            best={best}
            onJump={(rid) => setParams((p) => (p.set('r', rid), p))}
          />
        </div>
      </div>
    </section>
  )
}
