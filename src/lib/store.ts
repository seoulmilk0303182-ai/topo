import { splitCapital } from './groups'
import { useSyncExternalStore } from 'react'
import { crags as builtIn } from '../data/crags'
import type { Crag } from '../types'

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

/** 기본 데이터 + 내 개념도 */
export function useAllCrags(): Crag[] {
  const user = useUserCrags()
  return [...builtIn, ...splitCapital(user)]
}
