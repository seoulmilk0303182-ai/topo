/** 긴 설명을 읽기 쉽게: '주차:'·'하강:' 같은 항목은 줄을 나누고, 여러 문장은 한 줄에 한 문장씩 */

const LABELS = '주차|대중교통|하강|하산|장비|화장실|들머리|걷기|내비|출발|탈출|길|다른 길|가는 길|찾아가는 길'
const LABEL = new RegExp(`^(${LABELS}|[가-힣 ]{1,8}암장|[가-힣]{2,6}(?:길|릿지))\\s*:\\s*`)
const INLINE = new RegExp(`(?<=[.)])\\s+(?=(?:${LABELS})\\s*:)`)

type Block = { label?: string; items: string[] }

/** 문장 나누기 — '5.10c'·'2008.03.01'처럼 마침표 뒤에 띄어쓰기가 없는 숫자는 건드리지 않는다 */
export function sentences(t: string): string[] {
  return t
    .split(/(?<=[가-힣)\]'"’”%a-zA-Z]\.)\s+(?=\S)/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function blocks(text: string): Block[] {
  const out: Block[] = []
  for (const line of text.split('\n').flatMap((l) => l.split(INLINE))) {
    const t = line.trim()
    if (!t) continue
    const m = t.match(LABEL)
    const body = m ? t.slice(m[0].length) : t
    out.push({ label: m?.[1], items: sentences(body) })
  }
  return out
}

function Blocks({ list, className }: { list: Block[]; className?: string }) {
  return (
    <div className={'prose' + (className ? ' ' + className : '')}>
      {list.map((b, i) => (
        <div className={'prose-row' + (b.label ? ' labeled' : '')} key={i}>
          {b.label && <b className="prose-label">{b.label}</b>}
          {b.items.length > 1 ? (
            <ul>
              {b.items.map((s, j) => (
                <li key={j}>{s}</li>
              ))}
            </ul>
          ) : (
            <p>{b.items[0]}</p>
          )}
        </div>
      ))}
    </div>
  )
}

/** 원문 그대로, 줄만 나눠서 */
export function Prose({ text, className }: { text: string; className?: string }) {
  return <Blocks list={blocks(text)} className={className} />
}

/** 요약 줄 목록 ('주차: …'처럼 앞에 항목 이름이 있으면 굵게) */
export function Summary({ lines, className }: { lines: string[]; className?: string }) {
  const list = lines.map((l) => {
    const m = l.match(/^([^:：]{1,6})\s*:\s*/)
    return m ? { label: m[1], items: [l.slice(m[0].length)] } : { items: [l] }
  })
  // 항목 이름이 없는 줄은 한 덩어리 목록으로
  if (list.every((b) => !b.label)) return <Blocks list={[{ items: lines.length > 1 ? lines : [lines[0]] }]} className={(className ?? '') + ' summary'} />
  return <Blocks list={list} className={(className ?? '') + ' summary'} />
}
