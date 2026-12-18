import { Link } from 'react-router-dom'
import { freeGrade, gradeColor, gradeValue, ROUTE_TYPE_LABEL } from '../lib/grades'
import { routeCount } from '../lib/groups'
import type { Crag } from '../types'

export function gradeRange(crags: Crag[]): [string, string] | null {
  const rs = crags.flatMap((c) => c.sectors.flatMap((s) => s.routes)).filter((r) => !r.grade.includes('?') && gradeValue(r.grade) !== null)
  if (rs.length === 0) return null
  rs.sort((a, b) => gradeValue(a.grade)! - gradeValue(b.grade)!)
  // '5.8/A4'처럼 인공 등급이 붙은 것은 자유등반 부분만 (A4가 가장 쉬운 쪽에 보이지 않게)
  return [freeGrade(rs[0].grade), freeGrade(rs[rs.length - 1].grade)]
}

export function GradeRange({ range }: { range: [string, string] | null }) {
  if (!range) return null
  if (range[0] === range[1]) return <b style={{ color: gradeColor(range[0]) }}>{range[0]}</b>
  return (
    <span>
      <b style={{ color: gradeColor(range[0]) }}>{range[0]}</b> ~ <b style={{ color: gradeColor(range[1]) }}>{range[1]}</b>
    </span>
  )
}

export default function CragCard({ c, mine, showRegion, hint, route }: { c: Crag; mine?: boolean; showRegion?: boolean; hint?: string; route?: string }) {
  const n = routeCount(c)
  return (
    <li>
      <Link to={`/crag/${c.id}` + (route ? `?find=${encodeURIComponent(route)}` : '')} className="crag-card">
        <div className="crag-card-top">
          {showRegion && <span className="region">{c.region}</span>}
          {c.demo && <span className="tag demo">예시</span>}
          {mine && <span className="tag mine">내 개념도</span>}
        </div>
        <h2>{c.name}</h2>
        <p className="addr">{c.address}</p>
        {hint && <p className="hit-hint">{hint}</p>}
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
              <GradeRange range={gradeRange([c])} />
            </>
          ) : (
            <span className="muted">개념도 준비 중</span>
          )}
        </div>
      </Link>
    </li>
  )
}
