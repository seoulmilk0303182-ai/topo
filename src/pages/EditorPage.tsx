import { useTitle } from '../lib/useTitle'
import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import GradeLegend from '../components/GradeLegend'
import TopoView from '../components/TopoView'
import { gradeColor, gradeValue, hardestPitch, ROUTE_TYPE_LABEL } from '../lib/grades'
import { resizeImage } from '../lib/image'
import { saveUserCrag, useUserCrags } from '../lib/store'
import type { Crag, Pitch, Point, Route, RouteType, Sector, Source, SourcePermission, TopoLine } from '../types'

const REGIONS = ['서울', '경기', '인천', '강원', '충청', '전라', '경상', '제주']
const TYPES: RouteType[] = ['sport', 'trad', 'multipitch', 'boulder', 'mixed']
const uid = () => Math.random().toString(36).slice(2, 9)
const today = () => new Date().toISOString().slice(0, 10)

/** '5.6/15/2, 5.10b/18' → 피치 목록 (난이도/길이/볼트) */
function parsePitches(text: string): Pitch[] {
  return text
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => {
      const [grade, len, bolts] = t.split('/').map((x) => x.trim())
      return { grade, lengthM: len ? Number(len) || undefined : undefined, bolts: bolts ? Number(bolts) || undefined : undefined }
    })
}
function pitchesToText(p?: Pitch[]) {
  return (p ?? []).map((x) => [x.grade, x.lengthM, x.bolts].filter((v) => v !== undefined && v !== '').join('/')).join(', ')
}

function newSector(n: number): Sector {
  return { id: uid(), name: `섹터 ${n}`, routes: [], topo: { aspect: 4 / 3, lines: [] } }
}

function newCrag(): Crag {
  return {
    id: 'my-' + uid(),
    name: '',
    region: REGIONS[0],
    address: '',
    location: { lat: 37.5, lng: 127.0, approximate: true },
    styles: ['sport'],
    description: '',
    sectors: [newSector(1)],
    sources: [],
    updatedAt: today(),
  }
}

export default function EditorPage() {
  useTitle('개념도 만들기')
  const [params] = useSearchParams()
  const userCrags = useUserCrags()
  const navigate = useNavigate()
  const initial = useMemo(() => {
    const existing = userCrags.find((c) => c.id === params.get('id'))
    return existing ? (structuredClone(existing) as Crag) : newCrag()
  }, [])

  const [crag, setCrag] = useState<Crag>(initial)
  const [sectorIdx, setSectorIdx] = useState(0)
  const [drawing, setDrawing] = useState<string | null>(null)
  const [rightsOk, setRightsOk] = useState(Boolean(initial.sectors[0]?.topo?.image))
  const [msg, setMsg] = useState('')
  const importRef = useRef<HTMLInputElement>(null)

  const sector = crag.sectors[sectorIdx]
  const topo = sector.topo ?? { aspect: 4 / 3, lines: [] }

  const patch = (p: Partial<Crag>) => setCrag((c) => ({ ...c, ...p }))
  const patchSector = (p: Partial<Sector>) =>
    setCrag((c) => ({ ...c, sectors: c.sectors.map((s, i) => (i === sectorIdx ? { ...s, ...p } : s)) }))
  const patchRoute = (id: string, p: Partial<Route>) => patchSector({ routes: sector.routes.map((r) => (r.id === id ? { ...r, ...p } : r)) })
  const setLines = (fn: (lines: TopoLine[]) => TopoLine[]) => patchSector({ topo: { ...topo, lines: fn(topo.lines) } })

  const addRoute = () => {
    const maxNum = Math.max(0, ...crag.sectors.flatMap((s) => s.routes.map((r) => r.number)))
    const r: Route = { id: uid(), number: maxNum + 1, name: '', grade: '5.10a', type: 'sport' }
    patchSector({ routes: [...sector.routes, r] })
    setDrawing(r.id)
  }

  const removeRoute = (id: string) => {
    patchSector({ routes: sector.routes.filter((r) => r.id !== id), topo: { ...topo, lines: topo.lines.filter((l) => l.routeId !== id) } })
    if (drawing === id) setDrawing(null)
  }

  const addPoint = (p: Point) => {
    if (!drawing) {
      setMsg('먼저 아래 목록에서 그릴 루트의 ✏️ 버튼을 누르세요.')
      return
    }
    setLines((lines) => {
      const found = lines.find((l) => l.routeId === drawing)
      if (found) return lines.map((l) => (l.routeId === drawing ? { ...l, points: [...l.points, p] } : l))
      return [...lines, { routeId: drawing, points: [p] }]
    })
  }

  const undoPoint = () =>
    drawing &&
    setLines((ls) =>
      ls.map((l) => {
        if (l.routeId !== drawing) return l
        const points = l.points.slice(0, -1)
        const belays = l.belays?.filter((b) => b < points.length - 1)
        return { ...l, points, belays: belays?.length ? belays : undefined }
      }),
    )
  const clearLine = () => drawing && setLines((ls) => ls.filter((l) => l.routeId !== drawing))
  const currentLine = topo.lines.find((l) => l.routeId === drawing)
  const toggleBelay = () =>
    drawing &&
    setLines((ls) =>
      ls.map((l) => {
        if (l.routeId !== drawing || l.points.length < 2) return l
        const idx = l.points.length - 1
        const has = l.belays?.includes(idx)
        const belays = has ? l.belays!.filter((b) => b !== idx) : [...(l.belays ?? []), idx]
        return { ...l, belays: belays.length ? belays : undefined }
      }),
    )

  const onImage = async (file?: File) => {
    if (!file) return
    try {
      const { dataUrl, aspect } = await resizeImage(file)
      patchSector({ topo: { ...topo, image: dataUrl, aspect } })
      setMsg('')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }

  const validate = (): string | null => {
    if (!crag.name.trim()) return '암장 이름을 입력하세요.'
    for (const s of crag.sectors) {
      if (s.topo?.image && !rightsOk) return '사진 사용 권리 확인란에 체크해 주세요.'
      for (const r of s.routes) {
        if (!r.name.trim()) return `${s.name}의 ${r.number}번 루트 이름이 비어 있습니다.`
        if (gradeValue(r.grade) === null) return `${r.name}: 난이도 형식을 확인하세요 (예: 5.10a, 5.11c/d, V4).`
      }
    }
    return null
  }

  const save = () => {
    const err = validate()
    if (err) return setMsg(err)
    const toSave = { ...crag, updatedAt: today() }
    try {
      saveUserCrag(toSave)
      navigate(`/crag/${toSave.id}`)
    } catch {
      setMsg('저장 공간이 부족합니다. 사진 수를 줄이거나 JSON으로 내보내 보관하세요.')
    }
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...crag, updatedAt: today() }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${crag.name || crag.id}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importJson = async (file?: File) => {
    if (!file) return
    try {
      const data = JSON.parse(await file.text()) as Crag
      if (!data.id || !Array.isArray(data.sectors)) throw new Error()
      if (data.sectors.length === 0) data.sectors = [newSector(1)]
      setCrag(data)
      setSectorIdx(0)
      setDrawing(null)
      setMsg('불러왔습니다. 저장을 눌러야 이 브라우저에 반영됩니다.')
    } catch {
      setMsg('올바른 개념도 JSON 파일이 아닙니다.')
    }
  }

  const updateSource = (i: number, p: Partial<Source>) => patch({ sources: crag.sources.map((s, j) => (j === i ? { ...s, ...p } : s)) })

  return (
    <div className="page editor">
      <h1>개념도 만들기</h1>
      <p className="muted">
        사진 위에 점을 찍으면 자동으로 매끄러운 루트 선이 그려집니다. 만든 개념도는 이 브라우저에 저장되며, JSON으로 내보내 공식 데이터에 기여할 수
        있습니다. <Link to="/about">데이터 원칙</Link>을 먼저 읽어주세요.
      </p>

      <details className="card" open={!crag.name}>
        <summary>1. 암장 정보 {crag.name && <span className="muted">— {crag.name}</span>}</summary>
        <div className="form-grid">
          <label>
            암장 이름*
            <input value={crag.name} onChange={(e) => patch({ name: e.target.value })} placeholder="예: 조비산" />
          </label>
          <label>
            지역
            <select value={crag.region} onChange={(e) => patch({ region: e.target.value })}>
              {REGIONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            주소
            <input value={crag.address} onChange={(e) => patch({ address: e.target.value })} placeholder="시·군·구 읍·면·동" />
          </label>
          <label>
            위도
            <input
              type="number"
              step="0.0001"
              value={crag.location.lat}
              onChange={(e) => patch({ location: { ...crag.location, lat: Number(e.target.value) } })}
            />
          </label>
          <label>
            경도
            <input
              type="number"
              step="0.0001"
              value={crag.location.lng}
              onChange={(e) => patch({ location: { ...crag.location, lng: Number(e.target.value) } })}
            />
          </label>
          <label>
            암질
            <input value={crag.rockType ?? ''} onChange={(e) => patch({ rockType: e.target.value || undefined })} placeholder="화강암, 석회암…" />
          </label>
          <fieldset>
            <legend>등반 형태</legend>
            {TYPES.map((t) => (
              <label key={t} className="inline">
                <input
                  type="checkbox"
                  checked={crag.styles.includes(t)}
                  onChange={(e) => patch({ styles: e.target.checked ? [...crag.styles, t] : crag.styles.filter((s) => s !== t) })}
                />
                {ROUTE_TYPE_LABEL[t]}
              </label>
            ))}
          </fieldset>
          <label className="wide">
            소개
            <textarea rows={2} value={crag.description} onChange={(e) => patch({ description: e.target.value })} />
          </label>
          <label className="wide">
            접근로
            <input value={crag.approach ?? ''} onChange={(e) => patch({ approach: e.target.value || undefined })} />
          </label>
          <label className="wide">
            주의사항 (한 줄에 하나)
            <textarea
              rows={2}
              value={(crag.cautions ?? []).join('\n')}
              onChange={(e) => patch({ cautions: e.target.value.split('\n').filter((l) => l.trim()) })}
            />
          </label>
        </div>
      </details>

      <section className="card">
        <h2>2. 섹터 · 개념도</h2>
        <div className="tabs">
          {crag.sectors.map((s, i) => (
            <button
              key={s.id}
              className={i === sectorIdx ? 'on' : ''}
              onClick={() => {
                setSectorIdx(i)
                setDrawing(null)
              }}
            >
              {s.name || `섹터 ${i + 1}`}
            </button>
          ))}
          <button
            onClick={() => {
              setCrag((c) => ({ ...c, sectors: [...c.sectors, newSector(c.sectors.length + 1)] }))
              setSectorIdx(crag.sectors.length)
              setDrawing(null)
            }}
          >
            + 섹터
          </button>
        </div>

        <div className="form-grid">
          <label>
            섹터 이름
            <input value={sector.name} onChange={(e) => patchSector({ name: e.target.value })} />
          </label>
          <label>
            설명
            <input value={sector.description ?? ''} onChange={(e) => patchSector({ description: e.target.value || undefined })} />
          </label>
        </div>

        <div className="image-row">
          <label className="btn">
            📷 벽 사진 올리기
            <input type="file" accept="image/*" hidden onChange={(e) => onImage(e.target.files?.[0])} />
          </label>
          {topo.image ? (
            <button className="btn ghost" onClick={() => patchSector({ topo: { ...topo, image: undefined } })}>
              사진 빼고 도식으로
            </button>
          ) : (
            <label>
              도식 비율{' '}
              <select value={topo.aspect.toFixed(3)} onChange={(e) => patchSector({ topo: { ...topo, aspect: Number(e.target.value) } })}>
                <option value={(4 / 3).toFixed(3)}>가로형 4:3</option>
                <option value={(1).toFixed(3)}>정사각형</option>
                <option value={(3 / 4).toFixed(3)}>세로형 3:4</option>
                <option value={(1 / 2).toFixed(3)}>긴 세로형 1:2 (멀티피치)</option>
              </select>
            </label>
          )}
          {crag.sectors.length > 1 && (
            <button
              className="btn danger ghost"
              onClick={() => {
                if (!confirm(`'${sector.name}' 섹터를 삭제할까요?`)) return
                setCrag((c) => ({ ...c, sectors: c.sectors.filter((_, i) => i !== sectorIdx) }))
                setSectorIdx(0)
                setDrawing(null)
              }}
            >
              섹터 삭제
            </button>
          )}
        </div>
        {topo.image && (
          <label className="rights">
            <input type="checkbox" checked={rightsOk} onChange={(e) => setRightsOk(e.target.checked)} />
            이 사진은 제가 직접 촬영했거나, 촬영자에게 사용 허락을 받았습니다. (블로그·카페의 개념도 이미지를 그대로 올리지 마세요)
          </label>
        )}

        <div className="draw-area">
          <div className="draw-topo">
            <TopoView topo={topo} routes={sector.routes} selectedId={drawing} onCanvasClick={addPoint} showPoints />
            <div className="draw-tools">
              {drawing ? (
                <>
                  <span>
                    ✏️ <b>{sector.routes.find((r) => r.id === drawing)?.number}번</b> 그리는 중 — 아래(출발점)부터 위(확보점)로 찍으세요
                  </span>
                  <button className="btn ghost" onClick={undoPoint} disabled={!currentLine?.points.length}>
                    ↶ 점 취소
                  </button>
                  <button className="btn ghost" onClick={clearLine} disabled={!currentLine}>
                    선 지우기
                  </button>
                  <button className="btn ghost" onClick={toggleBelay} disabled={!currentLine || currentLine.points.length < 2} title="멀티피치: 피치가 끝나는 점을 찍은 뒤 누르세요">
                    ◉ 마지막 점 = 중간 확보점
                  </button>
                  <label className="inline">
                    <input
                      type="checkbox"
                      checked={currentLine?.anchor !== false}
                      disabled={!currentLine}
                      onChange={(e) => setLines((ls) => ls.map((l) => (l.routeId === drawing ? { ...l, anchor: e.target.checked } : l)))}
                    />
                    확보점 표시
                  </label>
                  <button className="btn" onClick={() => setDrawing(null)}>
                    완료
                  </button>
                </>
              ) : (
                <span className="muted">루트의 ✏️ 버튼을 눌러 선을 그리세요.</span>
              )}
            </div>
            <GradeLegend />
          </div>

          <div className="route-editor">
            <table>
              <thead>
                <tr>
                  <th>번호</th>
                  <th>이름</th>
                  <th>난이도</th>
                  <th>형태</th>
                  <th>길이(m)</th>
                  <th>볼트</th>
                  <th title="멀티피치: 난이도/길이/볼트, 쉼표로 구분">피치 (예: 5.6/15, 5.10b/18)</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sector.routes.map((r) => {
                  const hasLine = topo.lines.some((l) => l.routeId === r.id && l.points.length > 1)
                  return (
                    <tr key={r.id} className={drawing === r.id ? 'drawing' : ''}>
                      <td>
                        <input type="number" className="num-in" value={r.number} onChange={(e) => patchRoute(r.id, { number: Number(e.target.value) })} />
                      </td>
                      <td>
                        <input value={r.name} onChange={(e) => patchRoute(r.id, { name: e.target.value })} placeholder="루트 이름" />
                      </td>
                      <td>
                        <input
                          className="grade-in"
                          value={r.grade}
                          style={{ borderColor: gradeColor(r.grade) }}
                          onChange={(e) => patchRoute(r.id, { grade: e.target.value })}
                        />
                      </td>
                      <td>
                        <select value={r.type} onChange={(e) => patchRoute(r.id, { type: e.target.value as RouteType })}>
                          {TYPES.map((t) => (
                            <option key={t} value={t}>
                              {ROUTE_TYPE_LABEL[t]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          className="num-in"
                          value={r.lengthM ?? ''}
                          onChange={(e) => patchRoute(r.id, { lengthM: e.target.value ? Number(e.target.value) : undefined })}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          className="num-in"
                          value={r.bolts ?? ''}
                          onChange={(e) => patchRoute(r.id, { bolts: e.target.value ? Number(e.target.value) : undefined })}
                        />
                      </td>
                      <td>
                        <input
                          className="pitch-in"
                          defaultValue={pitchesToText(r.pitches)}
                          placeholder="싱글피치는 비움"
                          onBlur={(e) => {
                            const pitches = parsePitches(e.target.value)
                            if (pitches.length === 0) return patchRoute(r.id, { pitches: undefined })
                            const total = pitches.reduce((n, p) => n + (p.lengthM ?? 0), 0)
                            patchRoute(r.id, {
                              pitches,
                              grade: hardestPitch(pitches.map((p) => p.grade)),
                              lengthM: total || r.lengthM,
                              type: r.type === 'sport' ? 'multipitch' : r.type,
                            })
                          }}
                        />
                      </td>
                      <td className="nowrap">
                        <button
                          className={'icon' + (drawing === r.id ? ' on' : '')}
                          title="선 그리기"
                          onClick={() => setDrawing(drawing === r.id ? null : r.id)}
                        >
                          ✏️
                        </button>
                        {hasLine ? <span title="선 있음">✅</span> : <span title="선 없음" className="muted">·</span>}
                        <button className="icon" title="삭제" onClick={() => removeRoute(r.id)}>
                          🗑
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <button className="btn" onClick={addRoute}>
              + 루트 추가
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>3. 출처</h2>
        <p className="muted small">참고한 글·책·현장 확인 여부를 남겨주세요. 블로그/카페 글은 링크만 남기고 이미지는 가져오지 않습니다.</p>
        {crag.sources.map((s, i) => (
          <div key={i} className="source-row">
            <input value={s.title} placeholder="제목" onChange={(e) => updateSource(i, { title: e.target.value })} />
            <input value={s.url ?? ''} placeholder="URL" onChange={(e) => updateSource(i, { url: e.target.value || undefined })} />
            <input value={s.author ?? ''} placeholder="작성자" onChange={(e) => updateSource(i, { author: e.target.value || undefined })} />
            <select value={s.permission} onChange={(e) => updateSource(i, { permission: e.target.value as SourcePermission })}>
              <option value="reference">정보 참고</option>
              <option value="granted">사용 허락</option>
              <option value="original">직접 확인</option>
            </select>
            <button className="icon" onClick={() => patch({ sources: crag.sources.filter((_, j) => j !== i) })}>
              🗑
            </button>
          </div>
        ))}
        <button className="btn ghost" onClick={() => patch({ sources: [...crag.sources, { title: '', permission: 'reference', accessedAt: today() }] })}>
          + 출처 추가
        </button>
      </section>

      {msg && <p className="msg">{msg}</p>}
      <div className="save-bar">
        <button className="btn primary" onClick={save}>
          저장하고 보기
        </button>
        <button className="btn ghost" onClick={exportJson}>
          JSON 내보내기
        </button>
        <button className="btn ghost" onClick={() => importRef.current?.click()}>
          JSON 불러오기
        </button>
        <input ref={importRef} type="file" accept="application/json" hidden onChange={(e) => importJson(e.target.files?.[0])} />
      </div>
    </div>
  )
}
