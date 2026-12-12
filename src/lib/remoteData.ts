/**
 * 원격 데이터 갱신 — 앱 심사 없이 암장·루트 자료만 새로 받는다.
 *
 * 저장소에 올리면 GitHub Actions(.github/workflows/data.yml)가 `npm run data` 결과를
 * data 브랜치에 올리고, 앱은 그 주소(DATA_URL)의 manifest.json 을 보고 바뀐 것만 받는다.
 *
 *   manifest.json  { v: 내용 해시, at: 만든 시각, index: 색인 해시, c: { 암장id: 파일 해시 } }
 *   index.json     목록·지도·검색용 색인
 *   c/<id>.json    암장 한 곳의 전체 데이터
 *   topos/<파일>   새로 생긴 개념도 그림 (앱에 없는 것만 여기서 받음)
 *
 * 받은 것은 IndexedDB 에 두고 다음부터는 인터넷 없이도 쓴다. 받기가 실패하거나 자료가
 * 이상하면 앱에 들어 있는 자료를 그대로 쓴다. 앱 업데이트로 들어온 자료가 더 새것이면
 * (at 비교) 앱 자료를 쓴다.
 */
import bundledManifest from '../data/gen/manifest.json'
import type { Crag } from '../types'
import { DATA_URL } from './env'

export type Manifest = { v: string; at: string; index: string; c: Record<string, string> }

export const bundled = bundledManifest as Manifest

// ── IndexedDB (키-값 하나짜리) ─────────────────────────────
const DB = 'batgil-data'
const STORE = 'kv'
let dbp: Promise<IDBDatabase> | null = null
function db(): Promise<IDBDatabase> {
  dbp ??= new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE)
    r.onsuccess = () => ok(r.result)
    r.onerror = () => no(r.error)
  })
  return dbp
}
function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return db().then(
    (d) =>
      new Promise((ok, no) => {
        const t = d.transaction(STORE, mode)
        const req = fn(t.objectStore(STORE))
        t.oncomplete = () => ok(req ? req.result : undefined)
        t.onerror = () => no(t.error)
        t.onabort = () => no(t.error)
      }),
  )
}
const get = <T>(k: string) => tx<T>('readonly', (s) => s.get(k) as IDBRequest<T>)
const put = (k: string, v: unknown) => tx('readwrite', (s) => void s.put(v, k))
const keys = () => tx<IDBValidKey[]>('readonly', (s) => s.getAllKeys())
const del = (ks: string[]) => tx('readwrite', (s) => ks.forEach((k) => s.delete(k)))

// ── 상태 ─────────────────────────────
/** 지금 쓰는 원격 판 (없으면 앱에 든 자료를 쓰는 중) */
let active: Manifest | null = null

const newer = (a: Manifest, b: Manifest) => a.v !== b.v && a.at > b.at
const okManifest = (m: unknown): m is Manifest =>
  !!m && typeof m === 'object' && typeof (m as Manifest).v === 'string' && typeof (m as Manifest).at === 'string' && typeof (m as Manifest).c === 'object'
const okIndex = (x: unknown): x is Crag[] =>
  Array.isArray(x) && x.length > 0 && x.every((c) => c && typeof c.id === 'string' && typeof c.name === 'string' && Array.isArray(c.sectors))
const okCrag = (c: unknown, id: string): c is Crag => !!c && (c as Crag).id === id && Array.isArray((c as Crag).sectors)

const cragKey = (id: string, h: string) => `c/${id}@${h}`

/**
 * 시작할 때: 예전에 받아 둔 판이 앱 자료보다 새것이면 그 색인을 돌려준다.
 * (main.tsx 에서 화면 그리기 전에 부름. IndexedDB 읽기라 금방 끝남)
 */
export async function cachedIndex(): Promise<Crag[] | null> {
  if (!DATA_URL || typeof indexedDB === 'undefined') return null
  try {
    const m = await get<Manifest>('manifest')
    if (!m || !newer(m, bundled)) return null
    const idx = await get<Crag[]>('index')
    if (!okIndex(idx)) return null
    active = m
    return idx
  } catch {
    return null
  }
}

/** 원격 판에서 바뀐 암장이면 받아 둔 것을 돌려준다. 앱 자료와 같으면 null (→ 앱 자료 사용) */
export async function remoteCrag(id: string): Promise<Crag | null> {
  if (!active) return null
  const h = active.c[id]
  if (!h || h === bundled.c[id]) return null
  const k = cragKey(id, h)
  const hit = await get<Crag>(k).catch(() => undefined)
  if (okCrag(hit, id)) return hit
  // 업데이트 때 못 받은 것 — 지금 받아 본다
  const c = await fetchJson(`c/${id}.json`)
  if (!okCrag(c, id)) return null
  await put(k, c).catch(() => {})
  return c
}

/** 이 암장이 앱에 없고 원격에만 있는가 */
export const remoteOnly = (id: string) => !!active?.c[id] && !bundled.c[id]

async function fetchJson(path: string): Promise<unknown> {
  const r = await fetch(DATA_URL + path, { cache: 'no-store' })
  if (!r.ok) throw new Error(`${r.status} ${path}`)
  return r.json()
}

let checking: Promise<Crag[] | null> | null = null

/**
 * 새 판이 있는지 확인하고, 있으면 색인과 바뀐 암장 파일을 모두 받아 둔다 (산에서 인터넷이
 * 없어도 보이게). 다 받은 뒤에만 manifest 를 바꿔 반쯤 받은 상태가 남지 않게 한다.
 * 새 색인을 돌려주고, 새것이 없으면 null.
 */
export function checkForUpdate(): Promise<Crag[] | null> {
  if (!DATA_URL || typeof indexedDB === 'undefined') return Promise.resolve(null)
  checking ??= (async () => {
    try {
      const m = await fetchJson('manifest.json')
      if (!okManifest(m) || !newer(m, active ?? bundled)) return null
      const idx = await fetchJson('index.json')
      if (!okIndex(idx)) return null
      const changed = Object.entries(m.c).filter(([id, h]) => h !== bundled.c[id] && h !== active?.c[id])
      const have = new Set((await keys()) ?? [])
      for (let i = 0; i < changed.length; i += 6) {
        await Promise.all(
          changed.slice(i, i + 6).map(async ([id, h]) => {
            const k = cragKey(id, h)
            if (have.has(k)) return
            const c = await fetchJson(`c/${id}.json`)
            if (okCrag(c, id)) await put(k, c)
          }),
        )
      }
      // 이전 판에서 남은 암장 파일 정리 (지금 판에서 쓰는 것만 남김)
      const want = new Set(Object.entries(m.c).map(([id, h]) => cragKey(id, h)))
      const stale = [...((await keys()) ?? [])].map(String).filter((k) => k.startsWith('c/') && !want.has(k))
      if (stale.length) await del(stale)
      await put('index', idx)
      await put('manifest', m)
      active = m
      return idx
    } catch {
      return null
    } finally {
      checking = null
    }
  })()
  return checking
}
