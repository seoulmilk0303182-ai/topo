import { Link } from 'react-router-dom'
import { gradeColor, gradeValue, ROUTE_TYPE_LABEL } from '../lib/grades'
import { routeCount } from '../lib/groups'
import { fmtKm } from '../lib/geo'
import type { Crag } from '../types'

export function gradeRange(crags: Crag[]): [string, string] | null {
  const rs = crags.flatMap((c) => c.sectors.flatMap((s) => s.routes)).filter((r) => !r.grade.includes('?') && gradeValue(r.grade) !== null)
  if (rs.length === 0) return null
  rs.sort((a, b) => gradeValue(a.grade)! - gradeValue(b.grade)!)
  return [rs[0].grade, rs[rs.length - 1].grade]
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

/** 카드에 붙이는 짧은 특징: 방향 · 어프로치 · 입문 루트 */
export function tagLine(c: Crag): string[] {
  const t = c.tags
  if (!t) return []
  return [
    t.aspect,
    t.approachMin === undefined ? null : t.approachMin === 0 ? '어프로치 없음' : t.approachMin >= 60 ? `걷기 ${Math.round(t.approachMin / 6) / 10}시간` : `걷기 ${t.approachMin}분`,
    t.easy >= 5 ? `5.10a 이하 ${t.easy}개` : null,
  ].filter(Boolean) as string[]
}

export default function CragCard({ c, mine, showRegion, hint, km }: { c: Crag; mine?: boolean; showRegion?: boolean; hint?: string; km?: number }) {
  const n = routeCount(c)
  const tags = tagLine(c)
  return (
    <li>
      <Link to={`/crag/${c.id}`} className="crag-card">
        <div className="crag-card-top">
          {showRegion && <span className="region">{c.region}</span>}
          {c.demo && <span className="tag demo">예시</span>}
          {mine && <span className="tag mine">내 개념도</span>}
          {km !== undefined && <span className="tag dist">{c.location.approximate ? '약 ' : ''}{fmtKm(km)}</span>}
        </div>
        <h2>{c.name}</h2>
        <p className="addr">{c.address}</p>
        {hint && <p className="hit-hint">{hint}</p>}
        {tags.length > 0 && <p className="crag-tags">{tags.join(' · ')}</p>}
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
