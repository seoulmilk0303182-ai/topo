import { useTitle } from '../lib/useTitle'
import { has3D, sectorIn3D } from '../lib/faces3d'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Crumbs } from './RegionPage'
import { cragGroup, routeKey } from '../lib/groups'
import { dedupeSectors, numberSectors, type AltView, type HiddenDup } from '../lib/dedupe'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import GradeLegend from '../components/GradeLegend'
import RouteTable, { RouteDetail } from '../components/RouteTable'
import TopoView from '../components/TopoView'
import TopoFullscreen from '../components/TopoFullscreen'
import { Prose, Summary } from '../components/Prose'
import { SUMMARIES } from '../data/summaries'
import { GRADE_BANDS, gradeBand, gradeColor } from '../lib/grades'
import { numLabel } from '../lib/routeHelpers'
import { normQ, textMatch } from '../lib/search'
import { deleteUserCrag, useCrag, useUserCrags } from '../lib/store'
import type { Crag, FieldInfo, Route, Sector, Source, SourceKind } from '../types'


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

/** 주의사항: 휴대폰에서는 앞의 2개만 보이고 나머지는 눌러서 — 개념도까지 덜 내려가게 */
function Cautions({ list }: { list: string[] }) {
  const narrow = useNarrow()
  const [open, setOpen] = useState(false)
  const cut = narrow && !open && list.length > 2
  return (
    <ul className="cautions">
      {(cut ? list.slice(0, 2) : list).map((c) => (
        <li key={c}>⚠️ {c.replace(/^\s*⚠\uFE0F?\s*/, '')}</li>
      ))}
      {cut && (
        <li>
          <button className="cautions-more" onClick={() => setOpen(true)}>
            주의사항 {list.length - 2}개 더 보기 ▾
          </button>
        </li>
      )}
    </ul>
  )
}

/** 가로로 넘치는 줄: 마우스 휠로도 옆으로 넘기고, 더 있으면 오른쪽 끝을 흐리게 */
function useHScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
    const wheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const max = el.scrollWidth - el.clientWidth
      if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    check()
    el.addEventListener('scroll', check, { passive: true })
    el.addEventListener('wheel', wheel, { passive: false })
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', check)
      el.removeEventListener('wheel', wheel)
      ro.disconnect()
    }
  }, [])
  return [ref, more] as const
}

/** 카카오맵: 좌표를 알면 바로 길찾기, 모르면 검색 */
const kakaoNav = (n: { q: string; lat?: number; lng?: number }) =>
  n.lat && n.lng ? `https://map.kakao.com/link/to/${encodeURIComponent(n.q)},${n.lat},${n.lng}` : `https://map.kakao.com/link/search/${encodeURIComponent(n.q)}`

const longIntro = (c: { description?: string; approach?: string; parking?: string; rockType?: string }) =>
  [c.description, c.approach, c.parking, c.rockType].join('').length > 160

function headerBottom() {
  return (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 52) + (document.querySelector('.sector-nav')?.getBoundingClientRect().height ?? 0)
}

/** 모바일(개념도와 목록이 위아래로 쌓이는 폭)인가 */
const NARROW = '(max-width: 859px)'
function useNarrow() {
  const [n, setN] = useState(() => window.matchMedia(NARROW).matches)
  useEffect(() => {
    const m = window.matchMedia(NARROW)
    const on = () => setN(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return n
}

const FIELD_ROWS: [keyof FieldInfo, string][] = [
  ['approach', '가는 길'],
  ['descent', '하강·하산'],
  ['gear', '장비'],
  ['protection', '확보물'],
  ['rules', '이용 규칙'],
]

/** 현장 정보: 기본은 접혀 있어 첫 화면을 어지럽히지 않는다 */
function FieldInfoBox({ f }: { f: FieldInfo }) {
  const rows = FIELD_ROWS.filter(([k]) => f[k])
  if (!rows.length && !f.park) return null
  const labels = [...rows.map(([, l]) => l), ...(f.park ? ['국립공원'] : [])]
  return (
    <details className="field-info">
      <summary>
        <b>현장 정보</b> <span className="muted">{labels.join(' · ')}</span>
      </summary>
      <dl className="facts">
        {rows.map(([k, l]) => (
          <div key={k} className="facts-row">
            <dt>{l}</dt>
            <dd>{f[k] as string}</dd>
          </div>
        ))}
        {f.park && (
          <div className="facts-row">
            <dt>국립공원</dt>
            <dd>
              {f.park} 구역 — 출입 통제 구간·등반 관련 공지를{' '}
              <a href="https://www.knps.or.kr" target="_blank" rel="noreferrer">
                국립공원공단 누리집
              </a>
              에서 확인
            </dd>
          </div>
        )}
      </dl>
      {f.src.length > 0 && <p className="muted small field-src">근거: {f.src.join(', ')} — {f.src.every((x) => x.startsWith('「')) ? '책이 나온 뒤' : '글을 쓴 뒤'} 바뀌었을 수 있으니 현장에서 확인하세요.</p>}
    </details>
  )
}

/** 다른 암장에 합친 옛 암장 주소 → 지금 주소 */
const MERGED: Record<string, string> = { 'bk-91': 'wonju-yesolam' }
/** 둘로 나눈 암장: 예전 주소는 고른 루트(?r=)를 보고 맞는 쪽으로 */
const SPLIT: Record<string, (r: string | null) => string> = {
  'bukhan-baegun-nojeok': (r) => (r && /^(n\d|b1p11[5-7]-)/.test(r) ? 'bukhan-nojeok' : 'bukhan-baegun'),
}

export default function CragPage() {
  const { id: raw } = useParams()
  const [sp] = useSearchParams()
  const id = raw && SPLIT[raw] ? SPLIT[raw](sp.get('r')) : raw && MERGED[raw] ? MERGED[raw] : raw
  const { crag, loading, failed } = useCrag(id)
  useTitle(crag?.name ?? (loading ? null : '암장을 찾을 수 없음'))
  if (loading) {
    return (
      <div className="page">
        <p className="muted">개념도 불러오는 중…</p>
      </div>
    )
  }
  if (!crag) {
    return (
      <div className="page">
        <p>{failed ? '암장 정보를 받지 못했습니다. 인터넷 연결을 확인해 주세요.' : '암장을 찾을 수 없습니다.'}</p>
        <Link to="/">← 목록으로</Link>
      </div>
    )
  }
  return <CragView key={crag.id} crag={crag} />
}

function CragView({ crag }: { crag: Crag }) {
  const id = crag.id
  const isMine = useUserCrags().some((c) => c.id === id)
  const navigate = useNavigate()
  const [bands, setBands] = useState<Set<string>>(new Set())
  const [kind, setKind] = useState<'all' | 'single' | 'multi'>('all')
  const [more, setMore] = useState(false)
  const [navRef, navMore] = useHScroll<HTMLElement>()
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

  // 여러 개념도에 겹친 루트는 한 번만 (나머지는 '다른 개념도'로)
  const { sectors: deduped, dupOf, alts } = dedupeSectors(crag.sectors)
  // 그림 없는 섹터의 번호가 사진 개념도 번호와 겹치지 않게, 사진에서 빠진 번호는 어디로 갔는지
  const { sectors: viewSectors, hidden } = numberSectors(crag.sectors, deduped, dupOf)
  const anyTopo = viewSectors.some((s) => s.topo?.lines.length)

  // 검색에서 루트 이름으로 들어오면(?find=) 그 루트를 펼친다(?r=)
  const [qp, setQp] = useSearchParams()
  const find = qp.get('find')
  useEffect(() => {
    if (!find) return
    const k = normQ(find)
    const rs = viewSectors.flatMap((s) => s.routes)
    const hit = rs.find((r) => normQ(r.name) === k) ?? rs.find((r) => textMatch(r.name, k))
    setQp(
      (p) => {
        p.delete('find')
        if (hit) p.set('r', hit.id)
        return p
      },
      { replace: true },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [find])

  const sum = isMine ? undefined : SUMMARIES[crag.id]
  const cragDescent = crag.field?.descent ?? crag.approach?.match(/하강\s*:\s*([^\n]+)/)?.[1]
  const mapUrl = `https://map.naver.com/p/search/${encodeURIComponent(crag.name)}`
  const pinUrl = `https://map.kakao.com/link/map/${encodeURIComponent(crag.name.replace(/,/g, ' '))},${crag.location.lat},${crag.location.lng}`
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
        {has3D(crag.id) && (
          <Link className="btn-3d" to={`/crag/${crag.id}/3d`}>
            ⛰ 3D로 보기
          </Link>
        )}
        <p className="addr">{crag.address}</p>
        <div className={'crag-intro' + (more || sum || !longIntro(crag) ? '' : ' clamped')}>
        {crag.description &&
          (sum?.desc && !more ? <Summary className="desc" lines={sum.desc} /> : <Prose className="desc" text={crag.description} />)}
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
              <dd>{sum?.approach && !more ? <Summary lines={sum.approach} /> : <Prose text={crag.approach} />}</dd>
            </>
          )}
          {crag.parking && (
            <>
              <dt>주차</dt>
              <dd>{crag.parking}</dd>
            </>
          )}
          {crag.nav && (
            <>
              <dt>길찾기</dt>
              <dd className="nav-row">
                <span>{crag.nav.q}</span>{' '}
                <a href={kakaoNav(crag.nav)} target="_blank" rel="noreferrer">
                  카카오맵
                </a>{' '}
                ·{' '}
                <a href={`https://map.naver.com/p/search/${encodeURIComponent(crag.nav.q)}`} target="_blank" rel="noreferrer">
                  네이버
                </a>
              </dd>
            </>
          )}
          {crag.find && (
            <>
              <dt>루트 찾기</dt>
              <dd>{crag.find}</dd>
            </>
          )}
          <dt>위치</dt>
          <dd>
            <a href={pinUrl} target="_blank" rel="noreferrer">
              카카오맵
            </a>{' '}
            ·{' '}
            <a href={mapUrl} target="_blank" rel="noreferrer">
              네이버 지도
            </a>{' '}
            ·{' '}
            <a href={osmUrl} target="_blank" rel="noreferrer">
              OSM
            </a>
            {crag.location.approximate && (
              <small className="muted"> ({crag.location.near ? `지도 핀은 ${crag.location.near} 기준` : '대략 위치'} · 현장 확인 필요)</small>
            )}
          </dd>
        </dl>
        </div>
        {sum ? (
          <button className="more-btn always" onClick={() => setMore(!more)} aria-expanded={more}>
            {more ? '요약만 보기 ▴' : '자세히 보기 ▾'}
          </button>
        ) : (
          longIntro(crag) && (
            <button className="more-btn" onClick={() => setMore(!more)} aria-expanded={more}>
              {more ? '접기 ▴' : '설명 더보기 ▾'}
            </button>
          )
        )}
        {crag.cautions && crag.cautions.length > 0 && <Cautions list={crag.cautions} />}
        {crag.field && <FieldInfoBox f={crag.field} />}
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

      {crag.sectors.every((s) => s.routes.length === 0) ? (
        <section className="empty">
          <h2>{crag.sectors.length === 0 ? '개념도 준비 중' : '루트 목록 준비 중'}</h2>
          <p>
            {crag.sectors.length === 0
              ? '아직 이 암장의 개념도가 없습니다.'
              : '아직 루트 이름·난이도가 정리되어 공개된 자료가 없습니다(개척 중인 암장이면 안내판이 생긴 뒤 채웁니다). 위의 가는 길·주차 정보와 아래 출처를 참고하세요.'}
          </p>
        </section>
      ) : (
        <>
          {viewSectors.length > 1 && (
            <nav ref={navRef} className={'sector-nav' + (navMore ? ' more' : '')} aria-label="섹터 바로가기">
              {viewSectors.map((s) => (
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
              {([['all', '전체'], ['single', '단피치'], ['multi', '멀티피치']] as const).map(([k, label]) => (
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
          </details>
          {viewSectors.map((s, i) => (
            <SectorBlock key={s.id} crag={crag.id} descent={cragDescent} sector={s} sources={crag.sources} matches={matches} prior={priorRoutes(viewSectors, i)} alts={alts} dupOf={dupOf} collapse={anyTopo} hidden={hidden.get(s.id)} repOf={(id) => viewSectors.flatMap((x) => x.routes).find((r) => r.id === id)} />
          ))}
          {!viewSectors.some((s) => s.routes.some(matches)) && (
            <div className="filter-empty">
              <p>고른 조건에 맞는 루트가 이 암장에는 없어요.</p>
              <button className="chip" onClick={() => { setBands(new Set()); setKind('all') }}>
                필터 해제
              </button>
            </div>
          )}
        </>
      )}

      <section className="sources">
        {crag.sources.length === 0 ? (
          <p className="muted">등록된 출처가 없습니다.</p>
        ) : (
          <details className="sources-list">
            <summary>출처 {crag.sources.length}곳 보기</summary>
          <ul>
            {crag.sources.map((s, i) => (
              <li key={i} id={`src-${i + 1}`}>
                <span className="src-num">[{i + 1}]</span>{' '}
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
          </details>
        )}
        <p className="muted small">마지막 업데이트: {crag.updatedAt}. 루트 정보는 현장 상황과 다를 수 있습니다. 등반 전 반드시 직접 확인하세요.</p>
      </section>
    </div>
  )
}

/** 앞 섹터(다른 개념도)에 이미 나온 루트: 이름 키 → 그때의 난이도 */
function priorRoutes(sectors: Sector[], i: number) {
  const m = new Map<string, string>()
  for (const s of sectors.slice(0, i))
    for (const r of s.routes) {
      const k = routeKey(r.name)
      if (k && !m.has(k)) m.set(k, r.grade)
    }
  return m
}

function SectorBlock({
  crag,
  sector,
  sources,
  matches,
  prior,
  alts,
  dupOf,
  collapse,
  descent,
  hidden,
  repOf,
}: {
  /** 암장 공통 하강 방법 (단피치 루트 설명에 한 줄로) */
  descent?: string
  /** 다른 섹터에 개념도가 있으면, 그림 없이 표만 있는 섹터는 접어 둔다 */
  collapse?: boolean
  crag: string
  sector: Sector
  sources: Source[]
  matches: (r: Route) => boolean
  prior: Map<string, string>
  alts: Map<string, AltView[]>
  dupOf: Map<string, string>
  /** 이 사진 개념도에서 다른 섹터에 같은 루트가 있어 목록에서 빠진 번호 */
  hidden?: HiddenDup[]
  repOf?: (id: string) => Route | undefined
}) {
  // 펼친 루트는 주소(?r=)에 남겨 링크로 공유할 수 있게
  const [params, setParams] = useSearchParams()
  const inSector = (rid: string | null) => !!rid && sector.routes.some((x) => x.id === rid)
  const [selected, setSel] = useState<string | null>(() => (inSector(params.get('r')) ? params.get('r') : null))
  // 목록·개념도에서 직접 고른 루트 — 주소(?r=)만 바뀐 것이니 스크롤하지 않는다
  const picked = useRef<string | null>(null)
  // 모바일: 어디서 골랐나. 개념도에서 고르면 설명을 개념도 바로 밑에, 목록에서 고르면 개념도를 설명 바로 위에 보여 준다
  const narrow = useNarrow()
  const [via, setVia] = useState<'topo' | 'list'>('list')
  const setSelected = (rid: string | null, from: 'topo' | 'list' = 'list') => {
    picked.current = rid
    setVia(from)
    setSel(rid)
    // 목록에서 고른 줄이 (위에 펼쳐져 있던 설명이 접히면서) 화면 위로 밀려 올라가면 다시 보이게
    if (rid && from === 'list' && window.matchMedia(NARROW).matches)
      requestAnimationFrame(() => {
        const el = document.getElementById(`route-${rid}`)
        if (!el) return
        const top = el.getBoundingClientRect().top
        if (top < headerBottom()) window.scrollBy({ top: top - headerBottom() - 8 })
      })
    setParams(
      (p) => {
        if (rid) p.set('r', rid)
        else if (inSector(p.get('r'))) p.delete('r')
        return p
      },
      { replace: true },
    )
  }
  // 그림이 없어 번호 순서대로 늘어놓은 배치도는 처음엔 접어 둔다 (큰 빈 그림이 목록을 밀어내지 않게)
  const [folded, setFolded] = useState(() => !!sector.topo && !sector.topo.image)
  // 링크로 들어오거나 다른 개념도의 '자세한 개념도' 표시를 누르면(?r= 이 바뀜) 그 루트를 펼치고 스크롤
  // 예전 링크가 목록에서 빠진 중복 루트를 가리키면 대표 루트로
  const wanted = params.get('r') && (dupOf.get(params.get('r')!) ?? params.get('r'))
  useEffect(() => {
    if (!wanted || !inSector(wanted) || wanted === picked.current) return
    setSel(wanted)
    setFolded(false)
    const t = setTimeout(() => {
      const el = document.getElementById(`route-${wanted}`)
      if (!el) return
      el.scrollIntoView({ block: 'start' })
      requestAnimationFrame(() => {
        if (window.matchMedia('(max-width: 859px)').matches) placeStacked(el, false, 'auto')
        else window.scrollBy(0, el.getBoundingClientRect().top - headerBottom() - 8)
      })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted])
  const topoRef = useRef<HTMLDivElement>(null)
  // 모바일: 링크로 들어왔거나 전체화면에서 '설명 보기'를 눌렀을 때만 쓰는 위치 맞춤.
  // 개념도와 행이 한 화면에 들어오면 개념도부터 보이게, 아니면 행을 위로 맞춘다
  function placeStacked(el: HTMLElement, viaTopo: boolean, behavior: ScrollBehavior) {
    const header = headerBottom()
    const r = el.getBoundingClientRect()
    const t = topoRef.current?.getBoundingClientRect()
    if (t && r.top - t.top < window.innerHeight * 0.62 - header) {
      if (t.top < header - 2 || r.top > window.innerHeight - 120) window.scrollBy({ top: t.top - header, behavior })
    } else if (r.top < header + 4 || r.top > window.innerHeight - 120 || !viaTopo) {
      window.scrollBy({ top: r.top - header - 8, behavior })
    }
  }
  const routes = [...sector.routes].sort((a, b) => a.number - b.number)
  const shown = routes.filter(matches)
  const dimmed = new Set(routes.filter((r) => !matches(r)).map((r) => r.id))
  const hasTopo = !!sector.topo && sector.topo.lines.some((l) => sector.routes.some((r) => r.id === l.routeId))
  // 그림 없이 번호 순서대로 늘어놓은 선 — 실제 위치가 아님을 알린다
  const schematic = hasTopo && !sector.topo!.image
  const drawnIds = new Set(hasTopo ? sector.topo!.lines.filter((l) => l.points.length > 1).map((l) => l.routeId) : [])
  const [listOpen, setListOpen] = useState(false)
  const [fs, setFs] = useState(false)
  const topoPick = narrow && hasTopo && via === 'topo' && selected ? (routes.find((r) => r.id === selected) ?? null) : null


  if (shown.length === 0) return null
  if (!hasTopo && collapse && !listOpen && !(wanted && inSector(wanted)))
    return (
      <section className="sector sector-listonly" id={`sector-${sector.id}`}>
        <button className="listonly-btn" onClick={() => setListOpen(true)} aria-expanded={false}>
          <b>{sector.name}</b>
          <span className="muted">
            {' '}
            · 그림 없이 표만 있는 루트 {shown.length}개 ▾
          </span>
        </button>
      </section>
    )
  return (
    <section className="sector" id={`sector-${sector.id}`}>
      <h2>
        {sector.name} <small className="muted">{shown.length < routes.length ? `${shown.length}/${routes.length}` : routes.length}개</small>
      </h2>
      {sector.description && <Prose className="sector-desc" text={sector.description} />}
      <div className={'sector-body' + (hasTopo ? '' : ' no-topo')}>
        {hasTopo && (
          <div className={'sector-topo' + (folded ? ' folded' : '')} ref={topoRef}>
            <button className="fold-btn" onClick={() => setFolded(!folded)} aria-expanded={!folded}>
              {folded ? (schematic ? '▼ 번호 배치도 펼치기 (실제 위치 아님)' : '▼ 개념도 펼치기') : '▲ 접기'}
            </button>
            {!folded && schematic && <p className="schematic-note">개념도 그림이 없어 번호 순서대로 늘어놓은 배치입니다 (실제 위치와 다를 수 있음)</p>}
            {!folded && <TopoView
              topo={sector.topo!}
              routes={routes}
              selectedId={selected}
              dimmedIds={dimmed}
              onSelect={(id) => setSelected(id, 'topo')}
              onExpand={() => setFs(true)}
            />}
            {!folded && topoPick && (
              <div className="topo-pick">
                <div className="topo-pick-head">
                  <span className="num" style={{ background: gradeColor(topoPick.grade) }}>
                    {numLabel(topoPick.number)}
                  </span>
                  <b>{topoPick.name}</b>
                  <span className="grade" style={{ color: gradeColor(topoPick.grade) }}>
                    {topoPick.grade}
                  </span>
                  <button className="topo-pick-x" onClick={() => setSelected(null, 'topo')} aria-label="닫기">
                    ×
                  </button>
                </div>
                <RouteDetail r={topoPick} crag={crag} descent={descent} view3d={sectorIn3D(crag, sector.id)} sources={sources} alts={alts} />
              </div>
            )}
            {fs && (
              <TopoFullscreen
                title={sector.name}
                topo={sector.topo!}
                routes={routes}
                selectedId={selected}
                dimmedIds={dimmed}
                onSelect={(id) => setSel(id)}
                onClose={(showInList) => {
                  setFs(false)
                  // 전체화면에서 고른 루트를 주소에도 반영하고, 원하면 목록의 설명으로 이동
                  setSelected(selected)
                  if (showInList && selected)
                    requestAnimationFrame(() => {
                      const el = document.getElementById(`route-${selected}`)
                      if (!el) return
                      if (window.matchMedia('(max-width: 859px)').matches) placeStacked(el, false, 'auto')
                      else el.scrollIntoView({ block: 'center' })
                    })
                }}
              />
            )}
          </div>
        )}
        <div className="sector-routes">
          <RouteTable
            crag={crag}
            descent={descent}
            view3d={sectorIn3D(crag, sector.id)}
            routes={shown}
            drawnIds={hasTopo ? drawnIds : undefined}
            selectedId={selected}
            expandedId={narrow && hasTopo && via === 'topo' ? null : selected}
            onSelect={(id) => setSelected(id, 'list')}
            inlineTopo={
              narrow && hasTopo && !folded
                ? (r) =>
                    drawnIds.has(r.id) ? (
                      <div className="inline-topo">
                        <TopoView topo={sector.topo!} routes={routes} selectedId={r.id} dimmedIds={dimmed} onExpand={() => setFs(true)} />
                      </div>
                    ) : null
                : undefined
            }
            sources={sources}
            prior={prior}
            alts={alts}
          />
          {hidden && hidden.length > 0 && (() => {
            // 그림 번호 그대로 '7번 양지길'처럼: 누르면 위에 정리된 같은 루트로 간다
            const items = [...hidden]
              .sort((a, b) => a.number - b.number)
              .map((h, i) => (
                <span key={h.repId + h.number} className="hidden-dup">
                  {i > 0 && ' · '}
                  <button className="linklike" onClick={() => setParams((p) => { p.set('r', h.repId); return p }, { replace: true })}>
                    {h.number}번 {repOf?.(h.repId)?.name ?? h.name}
                  </button>
                </span>
              ))
            return hidden.length > 6 ? (
              <details className="muted small hidden-dups">
                <summary>이 그림의 루트 {hidden.length}개는 위에 같은 루트가 따로 정리돼 있어요 (보기)</summary>
                <p>{items}</p>
              </details>
            ) : (
              <p className="muted small hidden-dups">
                이 그림에서 위에 같은 루트가 따로 정리된 것: {items}
              </p>
            )
          })()}
        </div>
      </div>
    </section>
  )
}
