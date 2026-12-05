import { splitCapital } from './groups'
import { useEffect, useState, useSyncExternalStore } from 'react'
import index from '../data/gen/index.json'
import type { Crag } from '../types'

/**
 * 기본 암장 데이터 (scripts/build-data.mjs 가 미리 계산해 나눠 둔 것).
 *  - 색인(builtIn): 목록·지도·검색용. 루트는 이름·등급만 있고 개념도·설명·출처는 없다.
 *  - 전체 데이터: 암장마다 따로 된 파일이라 그 암장을 열 때만 받는다 (loadCrag / useCrag).
 */
const builtIn = index as unknown as Crag[]
const files = import.meta.glob<Crag>('../data/gen/c/*.json', { import: 'default' })
const loaded = new Map<string, Crag>()

export function loadCrag(id: string): Promise<Crag | undefined> {
  const mine = cache.find((c) => c.id === id)
  if (mine) return Promise.resolve(mine)
  const hit = loaded.get(id)
  if (hit) return Promise.resolve(hit)
  const f = files[`../data/gen/c/${id}.json`]
  if (!f) return Promise.resolve(undefined)
  return f().then((c) => {
    loaded.set(id, c)
    return c
  })
}

/** 암장 한 곳의 전체 데이터. 받는 동안 loading: true */
export function useCrag(id: string | undefined): { crag?: Crag; loading: boolean; failed?: boolean } {
  const user = useUserCrags()
  const ready = id ? (user.find((c) => c.id === id) ?? loaded.get(id)) : undefined
  const [state, setState] = useState<{ id?: string; crag?: Crag; failed?: boolean }>({})
  useEffect(() => {
    if (!id || ready) return
    let live = true
    loadCrag(id).then(
      (crag) => live && setState({ id, crag }),
      () => live && setState({ id, failed: true }),
    )
    return () => {
      live = false
    }
  }, [id, ready])
  if (ready) return { crag: ready, loading: false }
  if (state.id === id) return { crag: state.crag, loading: false, failed: state.failed }
  return { loading: !!id }
}

/**
 * 편집기에서 만든 암장(내 개념도)을 브라우저 localStorage에 저장.
 * 앱(Capacitor)으로 감싸도 같은 방식으로 동작한다. 서버/DB가 붙으면
 * 이 파일만 교체하면 된다.
 */
const KEY = 'kct.userCrags.v1'
const listeners = new Set<() => void>()

let cache: Crag[] = load()

function load(): Crag[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Crag[]) : []
  } catch {
    return []
  }
}

function emit() {
  listeners.forEach((l) => l())
}

function persist(next: Crag[]) {
  localStorage.setItem(KEY, JSON.stringify(next)) // 용량 초과 시 throw → 호출부에서 처리
  cache = next
  emit()
}

export function saveUserCrag(crag: Crag) {
  const rest = cache.filter((c) => c.id !== crag.id)
  persist([...rest, crag])
}

export function deleteUserCrag(id: string) {
  persist(cache.filter((c) => c.id !== id))
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = load()
      cb()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

export function useUserCrags(): Crag[] {
  return useSyncExternalStore(subscribe, () => cache)
}

export function isUserCrag(id: string) {
  return cache.some((c) => c.id === id)
}

/** 기본 데이터(색인) + 내 개념도 */
export function useAllCrags(): Crag[] {
  const user = useUserCrags()
  return [...builtIn, ...splitCapital(user)]
}
