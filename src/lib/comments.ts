import { useEffect, useSyncExternalStore } from 'react'
import { COMMENTS_ON } from './env'

/**
 * 루트별 댓글 + 댓글 좋아요/싫어요.
 *
 * 저장소
 *  - claude.ai 아티팩트로 열면: 공유 db (모든 방문자에게 보임)
 *      posts/<uid>  = { items: { <commentId>: Comment } }   ← 각자 자기 문서만 씀
 *      votes/<uid>  = { v: { "<authorUid>:<commentId>": 1 | -1 | 0 } }
 *  - 그 밖(로컬 개발, 앱 빌드): 이 기기의 localStorage — 다른 사람에게 보이지 않음
 *    (앱 단계에서 서버 DB로 바꿀 때 이 파일만 교체하면 된다)
 */
export interface CommentItem {
  crag: string
  route: string
  text: string
  at: number
}
export interface CommentView extends CommentItem {
  id: string
  author: string
  up: number
  down: number
  mine: 1 | -1 | 0
  own: boolean
}

type Backend = 'loading' | 'shared' | 'local'
interface State {
  backend: Backend
  uid: string | null
  posts: Record<string, Record<string, CommentItem>>
  votes: Record<string, Record<string, number>>
  names: Record<string, string>
  canWrite: boolean | null
  error: string | null
}

let state: State = { backend: 'loading', uid: null, posts: {}, votes: {}, names: {}, canWrite: null, error: null }
const listeners = new Set<() => void>()
const set = (p: Partial<State>) => {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any
let db: Any = null
let user: Any = null
let started = false
const LOCAL_KEY = 'kct.comments.v1'

function loadLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}')
    set({ backend: 'local', uid: 'me', posts: { me: raw.items ?? {} }, votes: { me: raw.votes ?? {} }, canWrite: true, names: { me: '나' } })
  } catch {
    set({ backend: 'local', uid: 'me', canWrite: true, names: { me: '나' } })
  }
}
function saveLocal() {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ items: state.posts.me ?? {}, votes: state.votes.me ?? {} }))
  } catch {
    /* 저장 공간 부족 등 — 무시 */
  }
}

async function resolveNames(ids: string[]) {
  if (!user?.profiles) return
  const need = ids.filter((id) => !(id in state.names))
  if (!need.length) return
  try {
    const ps = await user.profiles(need)
    const names = { ...state.names }
    for (const id of need) names[id] = ps?.[id]?.name || '이름 없음'
    set({ names })
  } catch {
    /* 이름은 없어도 됨 */
  }
}

async function start() {
  if (started) return
  started = true
  // claude.ai 아티팩트 런타임이 늦게 붙을 수 있어 잠깐 기다림
  let claude = (window as Any).claude
  for (let i = 0; i < 15 && !claude?.use; i++) {
    await new Promise((r) => setTimeout(r, 100))
    claude = (window as Any).claude
  }
  if (!claude?.use) return loadLocal()
  try {
    db = await claude.use('db')
    user = await claude.use('user')
  } catch {
    db = null
  }
  if (!db) return loadLocal()
  const uid: string | null = (await user?.id?.()) ?? null
  const canWrite: boolean | null = (await user?.can?.('data.write')) ?? null
  set({ backend: 'shared', uid, canWrite })
  const timer = setTimeout(() => state.error === null && Object.keys(state.posts).length === 0 && set({ error: '댓글을 아직 불러오지 못했습니다.' }), 10000)
  db.collection('posts').onSnapshot(
    (snap: Any) => {
      clearTimeout(timer)
      const posts: State['posts'] = {}
      for (const d of snap.docs) posts[d.id] = (d.data()?.items ?? {}) as Record<string, CommentItem>
      set({ posts, error: null })
      resolveNames(Object.keys(posts))
    },
    () => set({ error: '댓글 저장소에 연결할 수 없습니다.' }),
  )
  db.collection('votes').onSnapshot(
    (snap: Any) => {
      const votes: State['votes'] = {}
      for (const d of snap.docs) votes[d.id] = (d.data()?.v ?? {}) as Record<string, number>
      set({ votes })
    },
    () => {},
  )
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useComments(crag: string, route: string) {
  useEffect(() => {
    start()
  }, [])
  const s = useSyncExternalStore(subscribe, () => state)
  const tally: Record<string, { up: number; down: number }> = {}
  for (const v of Object.values(s.votes))
    for (const [k, n] of Object.entries(v)) {
      const t = (tally[k] ??= { up: 0, down: 0 })
      if (n === 1) t.up++
      else if (n === -1) t.down++
    }
  const mineVotes = (s.uid && s.votes[s.uid]) || {}
  const list: CommentView[] = []
  for (const [author, items] of Object.entries(s.posts))
    for (const [id, c] of Object.entries(items)) {
      if (c.crag !== crag || c.route !== route) continue
      const key = `${author}:${id}`
      list.push({
        ...c,
        id,
        author,
        up: tally[key]?.up ?? 0,
        down: tally[key]?.down ?? 0,
        mine: (mineVotes[key] as 1 | -1 | 0) ?? 0,
        own: author === s.uid,
      })
    }
  list.sort((a, b) => b.at - a.at)
  return { list, backend: s.backend, canWrite: s.canWrite, uid: s.uid, names: s.names, error: s.error }
}

/** 전체 댓글 수 (루트 목록 배지용) */
export function useCommentCounts(crag: string) {
  useEffect(() => {
    if (COMMENTS_ON) start()
  }, [])
  const s = useSyncExternalStore(subscribe, () => state)
  const counts: Record<string, number> = {}
  for (const items of Object.values(s.posts)) for (const c of Object.values(items)) if (c.crag === crag) counts[c.route] = (counts[c.route] ?? 0) + 1
  return counts
}

let writing: Promise<unknown> = Promise.resolve()
const serial = <T,>(fn: () => Promise<T>) => (writing = writing.then(fn, fn)) as Promise<T>

async function writeOwnPosts(items: Record<string, CommentItem>) {
  if (state.backend === 'local') {
    set({ posts: { ...state.posts, me: items } })
    return saveLocal()
  }
  if (!db || !state.uid) throw new Error('로그인이 필요합니다')
  await db.doc(`posts/${state.uid}`).set({ items })
}

export function addComment(crag: string, route: string, text: string) {
  const t = text.trim().slice(0, 500)
  if (!t) return Promise.resolve()
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  const mine = { ...(state.posts[state.uid ?? ''] ?? {}), [id]: { crag, route, text: t, at: Date.now() } }
  return serial(() => writeOwnPosts(mine))
}

export function deleteComment(id: string) {
  const mine = { ...(state.posts[state.uid ?? ''] ?? {}) }
  delete mine[id]
  return serial(() => writeOwnPosts(mine))
}

export function vote(author: string, id: string, value: 1 | -1) {
  const key = `${author}:${id}`
  const cur = (state.uid && state.votes[state.uid]) || {}
  const next = { ...cur, [key]: cur[key] === value ? 0 : value }
  if (state.backend === 'local') {
    set({ votes: { ...state.votes, me: next } })
    saveLocal()
    return Promise.resolve()
  }
  if (!db || !state.uid) return Promise.reject(new Error('로그인이 필요합니다'))
  return serial(() => db.doc(`votes/${state.uid}`).set({ v: next }))
}
