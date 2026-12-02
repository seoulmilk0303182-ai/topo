import { GRADE_BANDS } from '../lib/grades'

export default function GradeLegend() {
  return (
    <div className="legend" aria-label="난이도 색상 범례">
      {GRADE_BANDS.map((b) => (
        <span key={b.key}>
          <i style={{ background: b.color }} />
          {b.label}
        </span>
      ))}
      <span>
        <i className="dash" /> 트래드
      </span>
      <span>
        <i className="anchor" /> 확보점
      </span>
      <span>
        <i className="ctx" /> 같은 벽의 다른 루트
      </span>
    </div>
  )
}
