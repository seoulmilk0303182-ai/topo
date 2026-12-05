import { useSyncExternalStore } from 'react'

export interface Origin {
  lat: number
  lng: number
  /** '내 위치' 또는 도시 이름 */
  label: string
}

/** 위치 권한을 못 받을 때 고르는 기준 도시 (시청 부근) */
export const CITIES: Origin[] = [
  { label: '서울', lat: 37.5665, lng: 126.978 },
  { label: '인천', lat: 37.4563, lng: 126.7052 },
  { label: '수원', lat: 37.2636, lng: 127.0286 },
  { label: '춘천', lat: 37.8813, lng: 127.7298 },
  { label: '원주', lat: 37.3422, lng: 127.9202 },
  { label: '강릉', lat: 37.7519, lng: 128.8761 },
  { label: '청주', lat: 36.6424, lng: 127.489 },
  { label: '대전', lat: 36.3504, lng: 127.3845 },
  { label: '전주', lat: 35.8242, lng: 127.148 },
  { label: '광주', lat: 35.1595, lng: 126.8526 },
  { label: '대구', lat: 35.8714, lng: 128.6014 },
  { label: '울산', lat: 35.5384, lng: 129.3114 },
  { label: '부산', lat: 35.1796, lng: 129.0756 },
  { label: '창원', lat: 35.2281, lng: 128.6811 },
  { label: '제주', lat: 33.4996, lng: 126.5312 },
]

/** 두 점 사이 직선거리(km) */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const toR = (d: number) => (d * Math.PI) / 180
  const dLat = toR(b.lat - a.lat)
  const dLng = toR(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function fmtKm(km: number) {
  return km < 10 ? `${km.toFixed(1)}km` : `${Math.round(km)}km`
}

// 기준 위치는 브라우저에 기억해 둔다 (다음에 열어도 거리순 유지)
const KEY = 'kct.origin.v1'
const subs = new Set<() => void>()
let origin: Origin | null = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return v && typeof v.lat === 'number' && typeof v.lng === 'number' ? v : null
  } catch {
    return null
  }
})()

export function setOrigin(o: Origin | null) {
  origin = o
  try {
    if (o) localStorage.setItem(KEY, JSON.stringify(o))
    else localStorage.removeItem(KEY)
  } catch {
    /* 저장 못 해도 이번 화면에서는 쓴다 */
  }
  subs.forEach((f) => f())
}

export function useOrigin() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => origin,
  )
}

/** 기기 위치 요청. 실패하면 이유 문자열 */
export function locate(): Promise<Origin> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject('이 브라우저는 위치 기능을 지원하지 않아요')
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, label: '내 위치' }),
      (e) => reject(e.code === 1 ? '위치 권한이 없어요' : '위치를 찾지 못했어요'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    )
  })
}
