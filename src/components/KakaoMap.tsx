import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KAKAO_KEY } from '../lib/env'
import type { Crag } from '../types'
import CragMap from './CragMap'

/**
 * 카카오맵 (JavaScript 키가 있을 때). 무료 사용량 안에서 쓴다 — 카카오 디벨로퍼스 앱 관리 > 통계 > 쿼터.
 * 키는 공개되는 값이라 코드에 넣어도 되지만, 키에 등록한 도메인/앱 주소에서만 지도가 뜬다.
 *  웹: 사이트 주소,  앱(Capacitor): Android https://localhost, iOS capacitor://localhost
 * 키가 없거나 지도를 못 불러오면 내장 지도(CragMap)를 보여 준다.
 */

/* 쓰는 것만 최소로 적은 카카오맵 타입 */
type LatLng = object
interface KMap {
  setBounds(b: object): void
  addControl(c: object, pos: unknown): void
  relayout(): void
}
interface Overlay {
  setMap(m: KMap | null): void
}
interface KakaoMaps {
  load(cb: () => void): void
  LatLng: new (lat: number, lng: number) => LatLng
  LatLngBounds: new () => { extend(p: LatLng): void }
  Map: new (el: HTMLElement, o: { center: LatLng; level: number }) => KMap
  CustomOverlay: new (o: { position: LatLng; content: HTMLElement; yAnchor?: number; xAnchor?: number; zIndex?: number; clickable?: boolean }) => Overlay
  ZoomControl: new () => object
  ControlPosition: { RIGHT: unknown }
}
declare global {
  interface Window {
    kakao?: { maps: KakaoMaps }
  }
}

let sdk: Promise<KakaoMaps> | null = null
function loadSdk(): Promise<KakaoMaps> {
  sdk ??= new Promise<KakaoMaps>((ok, no) => {
    const s = document.createElement('script')
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(KAKAO_KEY)}&autoload=false`
    s.async = true
    const timer = setTimeout(() => no(new Error('timeout')), 8000)
    s.onload = () => {
      const k = window.kakao?.maps
      if (!k) return no(new Error('no kakao'))
      k.load(() => {
        clearTimeout(timer)
        ok(k)
      })
    }
    s.onerror = () => no(new Error('load failed'))
    document.head.appendChild(s)
  }).catch((e) => {
    sdk = null
    throw e
  })
  return sdk
}

export default function KakaoMap({ crags }: { crags: Crag[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(!KAKAO_KEY)
  const navigate = useNavigate()
  const real = crags.filter((c) => !c.demo)
  const ids = real.map((c) => c.id).join(',')

  useEffect(() => {
    if (failed || !box.current) return
    let live = true
    const overlays: Overlay[] = []
    loadSdk().then(
      (k) => {
        if (!live || !box.current) return
        box.current.innerHTML = ''
        const map = new k.Map(box.current, { center: new k.LatLng(36.4, 127.8), level: 13 })
        map.addControl(new k.ZoomControl(), k.ControlPosition.RIGHT)
        let open: Overlay | null = null
        const b = new k.LatLngBounds()
        for (const c of real) {
          const pos = new k.LatLng(c.location.lat, c.location.lng)
          b.extend(pos)
          const dot = document.createElement('button')
          dot.className = 'kmap-dot'
          dot.title = c.name
          dot.setAttribute('aria-label', c.name)
          const card = document.createElement('div')
          card.className = 'kmap-card'
          const name = document.createElement('strong')
          name.textContent = c.name
          const addr = document.createElement('div')
          addr.textContent = c.address ?? ''
          const go = document.createElement('button')
          go.className = 'kmap-go'
          go.textContent = '개념도 보기 →'
          go.onclick = () => navigate(`/crag/${c.id}`)
          const close = document.createElement('button')
          close.className = 'kmap-x'
          close.textContent = '×'
          close.setAttribute('aria-label', '닫기')
          card.append(close, name, addr, go)
          const info = new k.CustomOverlay({ position: pos, content: card, yAnchor: 1.25, zIndex: 3, clickable: true })
          close.onclick = () => {
            info.setMap(null)
            open = null
          }
          dot.onclick = () => {
            open?.setMap(null)
            info.setMap(map)
            open = info
          }
          const ov = new k.CustomOverlay({ position: pos, content: dot, clickable: true, zIndex: 2 })
          ov.setMap(map)
          overlays.push(ov, info)
        }
        if (real.length) map.setBounds(b)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
      overlays.forEach((o) => o.setMap(null))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids, failed])

  if (failed) return <CragMap crags={crags} />
  return (
    <div className="map kmap" ref={box}>
      <p className="muted" style={{ padding: 12 }}>
        지도를 불러오는 중…
      </p>
    </div>
  )
}
