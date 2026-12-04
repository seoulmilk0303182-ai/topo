import { useSyncExternalStore } from 'react'

/** 즐겨찾기·최근 본 암장 — 이 기기의 localStorage에만 저장 */
const FAV = 'bawigil:favs'
const RECENT = 'bawigil:recent'
const MAX_RECENT = 8

const listeners = new Set<() => void>()
const cache = new Map<string, string[]>()

function read(key: string): string[] {
  if (!cache.has(key)) {
    let v: string[] = []
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]')
      if (Array.isArray(raw)) v = raw.filter((x) => typeof x === 'string')
    } catch {
      /* 손상된 값은 무시 */
    }
    cache.set(key, v)
  }
  return cache.get(key)!
}

function write(key: string, v: string[]) {
  cache.set(key, v)
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* 저장 불가(사생활 모드 등)면 이번 방문 동안만 유지 */
  }
  listeners.forEach((f) => f())
}

const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => listeners.delete(f)
}

export const useFavs = () => useSyncExternalStore(subscribe, () => read(FAV))
export const useRecent = () => useSyncExternalStore(subscribe, () => read(RECENT))

export function toggleFav(id: string) {
  const v = read(FAV)
  write(FAV, v.includes(id) ? v.filter((x) => x !== id) : [id, ...v])
}

export function markVisited(id: string) {
  const v = read(RECENT)
  if (v[0] === id) return
  write(RECENT, [id, ...v.filter((x) => x !== id)].slice(0, MAX_RECENT))
}
