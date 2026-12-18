import { Link } from 'react-router-dom'
import { useState, type ReactNode } from 'react'
import { conflictNote, numLabel, splitGear, splitPitchNotes } from '../lib/routeHelpers'
import { useCommentCounts } from '../lib/comments'
import { COMMENTS_ON } from '../lib/env'
import { gradeColor, gradeValue, hardestPitch, isAid, routeTypeLabel } from '../lib/grades'
import { isUnknownName } from '../lib/groups'
import RouteComments from './RouteComments'
import TopoView from './TopoView'
import type { AltView } from '../lib/dedupe'
import type { CheckStatus, Route, Source } from '../types'

/** 대표 난이도가 피치표의 가장 어려운 피치보다 높으면 그 피치 난이도 (자료끼리 최고 난이도가 달라 높은 쪽을 대표로 쓴 경우) */
function pitchMaxBelow(r: Route): string | null {
  const gs = (r.pitches ?? []).map((p) => p.grade).filter((g) => g !== '?')
  if (gs.length < 2) return null
  const top = hardestPitch(gs)
  const tv = gradeValue(top)
  const rv = gradeValue(r.grade)
  return tv !== null && rv !== null && tv < rv ? top : null
}

interface Props {
  crag: string
  /** 이 섹터가 3D 보기에 올라가 있으면 '3D에서 보기' 링크 */
  view3d?: boolean
  routes: Route[]
  /** 개념도가 있는 섹터: 선이 그려진 루트 id (없는 루트엔 '선 없음' 표시) */
  drawnIds?: Set<string>
  selectedId?: string | null
  /** 설명을 펼칠 루트 (기본 = selectedId). 모바일에서 개념도를 눌러 고르면 설명은 개념도 밑에 나오므로 목록은 펼치지 않음 */
  expandedId?: string | null
  onSelect?: (id: string | null) => void
  /** 펼친 루트 설명 위에 넣을 것 (모바일: 개념도를 설명 바로 위에 다시 보여 줌) */
  inlineTopo?: (r: Route) => ReactNode
  /** 출처 id → 출처 (번호는 배열 순서 + 1) */
  sources?: Source[]
  /** 앞 개념도에 이미 나온 루트 (이름 키 → 그 난이도) */
  prior?: Map<string, string>
  /** 같은 루트가 나오는 다른 개념도 */
  alts?: Map<string, AltView[]>
  /** 암장 공통 하강 방법 */
  descent?: string
}

const CHECK: Record<CheckStatus, { icon: string; label: string; cls: string }> = {
  confirmed: { icon: '✓', label: '교차 확인', cls: 'ok' },
  conflict: { icon: '!', label: '자료마다 다름', cls: 'warn' },
  single: { icon: '1', label: '출처 1곳', cls: 'single' },
}

/** 같은 루트가 그려진 다른 개념도 (책·블로그·안내판) — 버튼을 눌러 펼친다 */
function AltTopos({ alts }: { alts: AltView[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="alt-topos">
      <button className="alt-btn" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? '▲ 다른 개념도 접기' : `▼ 다른 개념도 ${alts.length}개 보기`}
      </button>
      {open &&
        alts.map(({ sector, route }) => {
          const drawn = sector.topo?.lines.some((l) => l.routeId === route.id)
          const ps = route.pitches?.filter((p) => p.grade !== '?') ?? []
          return (
            <figure key={route.id} className="alt-topo">
              <figcaption>
                <b>{sector.name}</b>
                <span className="muted">
                  {' '}
                  · 이 개념도 기준 {route.grade}
                  {ps.length > 1 && ` (${route.pitches!.map((p) => p.grade).join(' / ')})`}
                </span>
              </figcaption>
              {drawn ? (
                <TopoView topo={sector.topo!} routes={sector.routes} selectedId={route.id} />
              ) : (
                <p className="muted small">이 개념도에는 선이 그려져 있지 않습니다.</p>
              )}
            </figure>
          )
        })}
    </div>
  )
}

/** 지금 주소(펼친 루트 ?r= 포함)를 공유하거나 복사 */
/** 이 루트로 바로 열리는 주소 */
function routeUrl(crag: string, rid: string) {
  const base = location.href.split('#')[0]
  return `${base}#/crag/${crag}?r=${encodeURIComponent(rid)}`
}

/** https 가 아니면 navigator.clipboard 가 없다 — 옛 방식(선택 후 복사)으로 */
function legacyCopy(text: string) {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'
  document.body.appendChild(ta)
  ta.select()
  ta.setSelectionRange(0, text.length)
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  ta.remove()
  return ok
}

/**
 * 루트 링크: 휴대폰은 공유 창(카톡 등), 아니면 복사. 둘 다 안 되는 환경(http, 막힌 iframe)에서는
 * 주소를 직접 보여 주어 길게 눌러 복사할 수 있게 한다.
 */
function ShareButton({ title, crag, rid }: { title: string; crag: string; rid: string }) {
  const [done, setDone] = useState(false)
  const [manual, setManual] = useState<string | null>(null)
  const copied = () => {
    setDone(true)
    setTimeout(() => setDone(false), 1500)
  }
  return (
    <>
      <button
        className="share-btn"
        onClick={async () => {
          const url = routeUrl(crag, rid)
          if (navigator.share && matchMedia('(pointer: coarse)').matches) {
            try {
              await navigator.share({ title, url })
              return
            } catch (e) {
              if ((e as Error)?.name === 'AbortError') return // 사용자가 공유 창을 닫음
            }
          }
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(url)
              return copied()
            }
          } catch {
            /* 아래 방식으로 */
          }
          if (legacyCopy(url)) return copied()
          setManual(url)
        }}
      >
        {done ? '✓ 링크 복사됨' : '🔗 루트 링크'}
      </button>
      {manual && (
        <span className="share-manual">
          <input readOnly value={manual} onFocus={(e) => e.currentTarget.select()} autoFocus aria-label="루트 주소" />
          <button className="share-x" onClick={() => setManual(null)} aria-label="닫기">
            ×
          </button>
        </span>
      )}
    </>
  )
}

const nameUnknown = isUnknownName

/** 비어 있는 정보 ("이름·난이도를") — 없으면 '' */
function missingInfo(r: Route) {
  const m = [
    nameUnknown(r.name) && '이름',
    (r.grade.includes('?') || r.pitches?.some((p) => p.grade.includes('?'))) && '난이도',
  ].filter(Boolean) as string[]
  if (!m.length) return ''
  return m.join('·') + (m[m.length - 1] === '이름' ? '을' : '를')
}

export default function RouteTable({ crag, view3d, routes, drawnIds, selectedId, expandedId, onSelect, inlineTopo, sources = [], alts, descent }: Props) {
  const counts = useCommentCounts(crag)
  if (routes.length === 0) return <p className="muted">등록된 루트가 없습니다.</p>
  const expanded = expandedId === undefined ? selectedId : expandedId
  return (
    <ol className="route-list">
      {routes.map((r) => {
        const active = r.id === selectedId
        const np = r.pitches?.length ?? 0
        const meta = [
          routeTypeLabel(r),
          np > 1 ? `${np}피치` : null,
          r.lengthM ? `${r.lengthM}m` : null,
          r.bolts ? `볼트 ${r.bolts}` : null,
        ].filter(Boolean)
        const lower = pitchMaxBelow(r)
        return (
          <li key={r.id} id={`route-${r.id}`}>
            <button className={'route-row' + (active ? ' active' : '')} onClick={() => onSelect?.(active ? null : r.id)} aria-pressed={active} aria-expanded={active}>
              <span className="num" style={{ background: gradeColor(r.grade) }}>
                {numLabel(r.number)}
              </span>
              <span className="body">
                <strong>
                  {nameUnknown(r.name) ? <span className="name-unknown">이름 모름</span> : r.name}
                  {COMMENTS_ON && counts[r.id] ? <span className="cmt-count" title="댓글">💬 {counts[r.id]}</span> : null}
                </strong>
                <small>
                  {meta.join(' · ')}
                  {drawnIds && !drawnIds.has(r.id) && <span className="dup-tag noline" title="이 개념도에는 이 루트의 선이 없습니다">그림에 선 없음</span>}
                  {lower && (
                    <span className="dup-tag" title={`대표 난이도 ${r.grade}: 자료 중 높은 값 · 피치표에서 가장 어려운 피치: ${lower}`}>
                      피치표 최고 {lower}
                    </span>
                  )}
                </small>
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
            {expanded === r.id && (
              <>
                {inlineTopo?.(r)}
                <RouteDetail r={r} crag={crag} view3d={view3d} sources={sources} alts={alts} descent={descent} />
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** 메모에서 출발 위치를 말하는 짧은 문장 하나를 떼어 낸다 (예: '대슬랩 우측 비석 앞 크랙에서 출발') */
export function pickStart(notes?: string): { start: string; rest: string } | null {
  if (!notes) return null
  const parts = notes.split(/(?<=[.])\s+/)
  const i = parts.findIndex((x) => x.length <= 60 && /(에서|부근|앞|옆|아래|위)\s?출발(해|하는|함)?\.?$|출발점[은는]?\s/.test(x) && !/출발(이|부터)/.test(x))
  if (i < 0) return null
  const start = parts[i].replace(/\.$/, '')
  const rest = parts.filter((_, j) => j !== i).join(' ').trim()
  return { start, rest }
}

const ROPES = [40, 50, 60, 70, 80]
const singlePitch = (r: Route) => (r.pitches?.length ?? 1) <= 1 && r.type !== 'multipitch' && r.type !== 'boulder'

/** 펼친 루트 맨 위의 짧은 현장 정보: 출발점·하강·로프 */
export function routeFacts(r: Route, cragDescent?: string): [string, string][] {
  const out: [string, string][] = []
  if (r.start) out.push(['출발', r.start])
  // 싱글피치는 암장 공통 하강(로워다운 등)이 그대로 해당 — 첫 문장만
  // 80m 로프로도 내려올 수 없는 긴 루트는 암장의 걸어 내려오기 하강을 보여준다
  const tooLong = (r.lengthM ?? 0) > 40
  const first = cragDescent?.split(/(?<=[.다])\s/)[0].replace(/\.$/, '')
  const common = cragDescent && singlePitch(r) && (/로워|완등점|앵커|쌍볼트/.test(cragDescent) ? !tooLong : tooLong && /걸어|걷|하산로|등산로/.test(cragDescent)) ? first : undefined
  const d = r.descent ?? common
  if (d) out.push(['하강', d])
  if (singlePitch(r) && r.lengthM && r.lengthM >= 8) {
    const need = r.lengthM * 2
    const rope = ROPES.find((x) => x >= need)
    out.push(['로프', rope ? `${rope}m 이상 (${r.lengthM}m 로워다운${rope === need ? ' — 여유 없음, 끝 매듭' : ''})` : `${r.lengthM}m라 80m로도 로워다운이 어려울 수 있음 — 하강 확인`])
  }
  return out
}

/** 루트 한 줄을 펼쳤을 때의 설명 (피치표·장비·메모·출처). 모바일에서는 개념도 바로 밑에도 쓴다 */
export function RouteDetail({ r, crag, view3d, sources = [], alts, descent }: { r: Route; crag: string; view3d?: boolean; sources?: Source[]; alts?: Map<string, AltView[]>; descent?: string }) {
  const srcIndex = new Map(sources.map((s, i) => [s.id ?? `#${i}`, i + 1]))
  const ref = (id: string) => {
    const n = srcIndex.get(id)
    const src = sources[(n ?? 0) - 1]
    return (
      <a
        key={id}
        className="src-ref"
        href={src?.url && /^https:\/\//.test(src.url) ? src.url : undefined}
        title={src?.title}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          const el = document.getElementById(`src-${n}`)
          if (!el) return
          el.closest('details')?.setAttribute('open', '')
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
          el.classList.remove('flash')
          void el.offsetWidth
          el.classList.add('flash')
        }}
      >
        [{n ?? id}]
      </a>
    )
  }
  const np = r.pitches?.length ?? 0
  const more = alts?.get(r.id) ?? []
  const showPitches = np > 1 && r.pitches!.some((p) => p.grade !== '?' || p.lengthM)
  const pn = splitPitchNotes(showPitches ? r.notes : undefined, np)
  const { gear, rest: notes } = splitGear(showPitches ? pn.general : r.notes, r.gear)
  const cNote = r.check?.status === 'conflict' ? conflictNote(r.check.note) : ''
  // 볼트·장비가 피치별로 하나도 없으면 그 칸은 빼고 (전부 '-' 가 되지 않게)
  const pitchGear = showPitches && r.pitches!.some((p, i) => p.bolts ?? pn.bolts[i] ?? p.gear)
  // 메모 중 '…에서 출발' 같은 짧은 문장은 '출발' 줄로
  const sp = r.start ? null : pickStart(notes)
  const facts = routeFacts(sp ? { ...r, start: sp.start } : r, descent)
  const restNotes = sp ? sp.rest : notes
  return (
    <div className="route-detail">
      {facts.length > 0 && (
        <dl className="route-facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {showPitches && (
        <table className="pitch-table">
          <thead>
            <tr>
              <th>피치</th>
              <th>난이도</th>
              <th>길이</th>
              {pitchGear && <th>볼트/장비</th>}
            </tr>
          </thead>
          <tbody>
            {r.pitches!.map((p, i) => {
              const b = p.bolts ?? pn.bolts[i]
              const note = [p.notes, pn.byPitch[i]].filter(Boolean).join('. ')
              return [
                <tr key={i} className={note ? 'has-note' : undefined}>
                  <td>{i + 1}P</td>
                  <td style={{ color: isAid(p.grade) ? '#57534e' : gradeColor(p.grade), fontWeight: 700 }}>{p.grade === '?' ? '-' : p.grade}</td>
                  <td>{p.lengthM ? `${p.lengthM}m` : '-'}</td>
                  {pitchGear && <td>{[b ? `${b}개` : null, p.gear].filter(Boolean).join(' + ') || '-'}</td>}
                </tr>,
                note ? (
                  <tr key={`${i}n`} className="pitch-note">
                    <td />
                    <td colSpan={pitchGear ? 3 : 2}>{note}</td>
                  </tr>
                ) : null,
              ]
            })}
          </tbody>
        </table>
      )}
      {showPitches && pitchMaxBelow(r) && (
        <p className="muted pitch-gap">
          대표 난이도 {r.grade}: 자료 중 높은 값 · 위 피치표에서 가장 어려운 피치: {pitchMaxBelow(r)}
        </p>
      )}
      {gear && (
        <p className="route-gear">
          <b>장비</b> {gear}
        </p>
      )}
      {(r.firstAscent || restNotes) && (
        <p>
          {r.firstAscent && <>개척: {r.firstAscent}</>}
          {r.firstAscent && restNotes && <br />}
          {restNotes}
        </p>
      )}
      {r.check?.status === 'conflict' && (
        <div className="check-box chk-warn">
          <b>{CHECK.conflict.label}</b>
          {cNote && <span> — {cNote}</span>}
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
      {more.length > 0 && <AltTopos alts={more} />}
      <div className="detail-foot">
        {r.sources && r.sources.length > 0 && (
          <span className="muted small" title="번호는 페이지 맨 아래 '출처 보기' 목록의 번호입니다">
            출처 {r.sources.map(ref)} <span className="src-hint">(맨 아래 출처 목록 번호)</span>
          </span>
        )}
        {view3d && (
          <Link className="share-btn alt-3d" to={`/crag/${crag}/3d?r=${r.id}`}>
            ⛰ 3D에서 보기
          </Link>
        )}
        <ShareButton title={`${r.name} ${r.grade}`} crag={crag} rid={r.id} />
      </div>
      {COMMENTS_ON && missingInfo(r) && <p className="ask-info">이 루트의 {missingInfo(r)} 아시면 아래 댓글로 알려 주세요. 확인해서 반영합니다.</p>}
      {COMMENTS_ON && <RouteComments crag={crag} route={r.id} placeholder={missingInfo(r) ? `예: ${nameUnknown(r.name) ? '루트 이름, ' : ''}난이도, 볼트 수, 어디서 봤는지` : undefined} />}
    </div>
  )
}
