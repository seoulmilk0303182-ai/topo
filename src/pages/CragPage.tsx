import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import GradeLegend from '../components/GradeLegend'
import RouteTable from '../components/RouteTable'
import TopoView from '../components/TopoView'
import { deleteUserCrag, useAllCrags, useUserCrags } from '../lib/store'
import type { Sector, Source, SourceKind, SourcePermission } from '../types'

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

export default function CragPage() {
  const { id } = useParams()
  const crag = useAllCrags().find((c) => c.id === id)
  const isMine = useUserCrags().some((c) => c.id === id)
  const navigate = useNavigate()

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
    <div className="page crag-page">
      <Link to="/" className="back">
        ← 암장 목록
      </Link>
      <header className="crag-head">
        <div className="crag-card-top">
          <span className="region">{crag.region}</span>
          {crag.demo && <span className="tag demo">예시 데이터</span>}
          {isMine && <span className="tag mine">내 개념도</span>}
        </div>
        <h1>{crag.name}</h1>
        <p className="addr">{crag.address}</p>
        <p>{crag.description}</p>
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
          <GradeLegend />
          <CheckLegend />
          {crag.sectors.map((s) => (
            <SectorBlock key={s.id} sector={s} sources={crag.sources} />
          ))}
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

function SectorBlock({ sector, sources }: { sector: Sector; sources: Source[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  const routes = [...sector.routes].sort((a, b) => a.number - b.number)
  return (
    <section className="sector">
      <h2>{sector.name}</h2>
      {sector.description && <p className="muted">{sector.description}</p>}
      <div className="sector-body">
        {sector.topo && sector.topo.lines.length > 0 && (
          <div className="sector-topo">
            <TopoView topo={sector.topo} routes={routes} selectedId={selected} onSelect={setSelected} />
          </div>
        )}
        <div className="sector-routes">
          <RouteTable routes={routes} selectedId={selected} onSelect={setSelected} sources={sources} />
        </div>
      </div>
    </section>
  )
}
