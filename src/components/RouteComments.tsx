import { useState } from 'react'
import { addComment, deleteComment, useComments, vote } from '../lib/comments'

function ago(t: number) {
  const s = (Date.now() - t) / 1000
  if (s < 60) return '방금'
  if (s < 3600) return `${Math.floor(s / 60)}분 전`
  if (s < 86400) return `${Math.floor(s / 3600)}시간 전`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}일 전`
  const d = new Date(t)
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`
}

export default function RouteComments({ crag, route, placeholder }: { crag: string; route: string; placeholder?: string }) {
  const { list, backend, canWrite, names, error } = useComments(crag, route)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const readOnly = canWrite === false

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    setMsg('')
    try {
      await fn()
    } catch {
      setMsg(backend === 'shared' ? '저장하지 못했습니다. 댓글을 쓰려면 이 페이지의 기여자(Contributor) 이상 권한이 필요합니다.' : '저장하지 못했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="comments" onClick={(e) => e.stopPropagation()}>
      <h4>
        댓글 <span className="muted">{list.length}</span>
      </h4>
      {backend === 'loading' && <p className="muted small">불러오는 중…</p>}
      {error && <p className="muted small">{error}</p>}
      {backend === 'local' && <p className="muted small">지금은 이 기기에만 저장됩니다 (다른 사람에게 보이지 않음).</p>}
      {list.length === 0 && backend !== 'loading' && <p className="muted small">첫 댓글을 남겨 주세요 — 볼트 상태, 크럭스, 실제 체감 난이도 등.</p>}
      <ul>
        {list.map((c) => (
          <li key={c.author + c.id} className="comment">
            <div className="comment-head">
              <b>{c.own ? '나' : names[c.author] || '…'}</b>
              <span className="muted">{ago(c.at)}</span>
              {c.own && (
                <button className="link-btn" disabled={busy} onClick={() => run(() => deleteComment(c.id))}>
                  삭제
                </button>
              )}
            </div>
            <p className="comment-text">{c.text}</p>
            <div className="votes">
              <button
                className={'vote' + (c.mine === 1 ? ' on up' : '')}
                aria-pressed={c.mine === 1}
                aria-label={`좋아요 ${c.up}`}
                disabled={busy || readOnly}
                onClick={() => run(() => vote(c.author, c.id, 1))}
              >
                👍 <span>{c.up}</span>
              </button>
              <button
                className={'vote' + (c.mine === -1 ? ' on down' : '')}
                aria-pressed={c.mine === -1}
                aria-label={`싫어요 ${c.down}`}
                disabled={busy || readOnly}
                onClick={() => run(() => vote(c.author, c.id, -1))}
              >
                👎 <span>{c.down}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
      {readOnly ? (
        <p className="muted small">보기 전용 권한이라 댓글을 쓸 수 없습니다.</p>
      ) : (
        <form
          className="comment-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            run(async () => {
              await addComment(crag, route, text)
              setText('')
            })
          }}
        >
          <textarea value={text} maxLength={500} rows={2} placeholder={placeholder ?? '이 루트에 대한 정보나 후기를 남겨 주세요'} onChange={(e) => setText(e.target.value)} />
          <button className="btn" disabled={busy || !text.trim()}>
            등록
          </button>
        </form>
      )}
      {msg && <p className="msg small">{msg}</p>}
    </div>
  )
}
