import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { gradeColor, ROUTE_TYPE_LABEL } from '../lib/grades'
import { numLabel } from '../lib/routeHelpers'
import TopoView from './TopoView'
import type { Route, Topo } from '../types'

interface Props {
  title: string
  topo: Topo
  routes: Route[]
  selectedId?: string | null
  onSelect: (id: string | null) => void
  dimmedIds?: Set<string>
  /** 닫기. showInList 면 목록에서 그 루트를 보여 달라는 뜻 */
  onClose: (showInList?: boolean) => void
}

const MAX = 6

// 휴대폰 '뒤로' 로 전체화면만 닫히게 — 열 때 기록을 하나 넣고, 닫을 때 그 기록을 되돌린다.
// (개발 모드 StrictMode 의 '붙였다 떼었다 다시 붙이기' 에도 기록이 하나만 남도록 되돌리기는 한 박자 늦춘다)
let backTimer: ReturnType<typeof setTimeout> | null = null
let onHistory = false

/**
 * 개념도 전체화면: 두 손가락으로 벌려 확대, 끌어서 이동, 두 번 톡 치면 확대/원래대로.
 * 데스크톱은 마우스 휠로 확대. 확대해도 번호·선 굵기는 화면 기준 크기 그대로.
 */
export default function TopoFullscreen({ title, topo, routes, selectedId, onSelect, dimmedIds, onClose }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ SW: 0, SH: 0, w: 0, h: 0 })
  const view = useRef({ s: 1, tx: 0, ty: 0 })
  const [symScale, setSymScale] = useState(1)

  // 화면 크기에 맞춰 그림 크기 정하기
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => {
      const SW = el.clientWidth
      const SH = el.clientHeight
      const w = Math.min(SW, SH * topo.aspect)
      setBox({ SW, SH, w, h: w / topo.aspect })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [topo.aspect])

  const apply = useCallback(
    (s: number, tx: number, ty: number) => {
      const { SW, SH, w, h } = box
      const ox = (SW - w) / 2
      const oy = (SH - h) / 2
      s = Math.min(MAX, Math.max(1, s))
      const cl = (t: number, size: number, S: number, o: number) => (size * s <= S ? (S - size * s) / 2 - o : Math.min(-o, Math.max(S - size * s - o, t)))
      tx = cl(tx, w, SW, ox)
      ty = cl(ty, h, SH, oy)
      view.current = { s, tx, ty }
      if (content.current) content.current.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`
    },
    [box],
  )
  useEffect(() => apply(view.current.s, view.current.tx, view.current.ty), [apply])

  /** 화면 점(px, py)을 중심으로 배율 s2 로 */
  const zoomAt = useCallback(
    (s2: number, px: number, py: number) => {
      const { s, tx, ty } = view.current
      const ox = (box.SW - box.w) / 2
      const oy = (box.SH - box.h) / 2
      s2 = Math.min(MAX, Math.max(1, s2))
      apply(s2, px - ox - ((px - ox - tx) * s2) / s, py - oy - ((py - oy - ty) * s2) / s)
    },
    [apply, box],
  )

  // 손가락·마우스
  const pts = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ moved: boolean; startDist: number; startS: number; last: { x: number; y: number } | null; mid: { x: number; y: number } | null }>({
    moved: false,
    startDist: 0,
    startS: 1,
    last: null,
    mid: null,
  })
  const suppress = useRef(false)
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null)

  const local = (e: { clientX: number; clientY: number }) => {
    const r = stage.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    const p = local(e)
    pts.current.set(e.pointerId, p)
    const g = gesture.current
    if (pts.current.size === 1) {
      g.moved = false
      g.last = p
    } else if (pts.current.size === 2) {
      const [a, b] = [...pts.current.values()]
      g.startDist = Math.hypot(a.x - b.x, a.y - b.y) || 1
      g.startS = view.current.s
      g.mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      g.moved = true
    }
  }

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!pts.current.has(e.pointerId) || !stage.current) return
      const p = local(e)
      const prev = pts.current.get(e.pointerId)!
      pts.current.set(e.pointerId, p)
      const g = gesture.current
      const { s, tx, ty } = view.current
      if (pts.current.size >= 2) {
        const [a, b] = [...pts.current.values()]
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        // 가운데 점 이동만큼 옮기고, 벌린 만큼 확대
        if (g.mid) apply(s, tx + mid.x - g.mid.x, ty + mid.y - g.mid.y)
        zoomAt((g.startS * d) / g.startDist, mid.x, mid.y)
        g.mid = mid
      } else {
        const dx = p.x - prev.x
        const dy = p.y - prev.y
        if (!g.moved && g.last && Math.hypot(p.x - g.last.x, p.y - g.last.y) > 8) g.moved = true
        if (g.moved) apply(s, tx + dx, ty + dy)
      }
    }
    const up = (e: PointerEvent) => {
      if (!pts.current.has(e.pointerId)) return
      const p = stage.current ? local(e) : { x: 0, y: 0 }
      pts.current.delete(e.pointerId)
      const g = gesture.current
      if (pts.current.size === 1) {
        // 두 손가락 중 하나를 뗐으면 남은 손가락으로 계속 이동
        g.last = [...pts.current.values()][0]
        g.mid = null
        return
      }
      if (pts.current.size > 0) return
      if (g.moved) {
        suppress.current = true
        setSymScale(view.current.s)
        return
      }
      // 두 번 톡: 확대 ↔ 원래대로
      const now = Date.now()
      const lt = lastTap.current
      if (lt && now - lt.t < 320 && Math.hypot(p.x - lt.x, p.y - lt.y) < 30) {
        lastTap.current = null
        suppress.current = true
        zoomAt(view.current.s < 1.6 ? 2.6 : 1, p.x, p.y)
        setSymScale(view.current.s)
      } else lastTap.current = { t: now, x: p.x, y: p.y }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [apply, zoomAt])

  // 휠 확대 (passive 가 아니어야 페이지 스크롤을 막을 수 있다)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    let t: ReturnType<typeof setTimeout>
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const p = local(e)
      zoomAt(view.current.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), p.x, p.y)
      clearTimeout(t)
      t = setTimeout(() => setSymScale(view.current.s), 120)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', wheel)
      clearTimeout(t)
    }
  }, [zoomAt])

  // 뒤 화면 스크롤 막기, Esc 로 닫기, ←/→ 로 루트 넘기기
  const drawn = routes
    .filter((r) => topo.lines.some((l) => l.routeId === r.id && l.points.length > 0))
    .sort((a, b) => a.number - b.number)
  const idx = drawn.findIndex((r) => r.id === selectedId)
  const step = (d: number) => {
    if (!drawn.length) return
    onSelect(drawn[(idx + d + drawn.length) % drawn.length].id)
  }
  const stepRef = useRef(step)
  stepRef.current = step
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const pendingList = useRef(false)
  useEffect(() => {
    if (backTimer) {
      clearTimeout(backTimer)
      backTimer = null
    } else {
      history.pushState({ ...(history.state ?? {}), topoFs: true }, '')
      onHistory = true
    }
    const pop = () => {
      if (!onHistory) return
      onHistory = false
      closeRef.current(pendingList.current)
    }
    window.addEventListener('popstate', pop)
    return () => {
      window.removeEventListener('popstate', pop)
      if (onHistory)
        backTimer = setTimeout(() => {
          backTimer = null
          if (!onHistory) return
          onHistory = false
          history.back()
        }, 0)
    }
  }, [])
  /** 닫기: 넣어 둔 기록을 되돌리고(→ popstate) 거기서 닫는다 */
  const close = (showInList = false) => {
    if (onHistory) {
      pendingList.current = showInList
      history.back()
    } else closeRef.current(showInList)
  }
  const closeKey = useRef(close)
  closeKey.current = close
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeKey.current()
      else if (e.key === 'ArrowRight') stepRef.current(1)
      else if (e.key === 'ArrowLeft') stepRef.current(-1)
    }
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', key)
    }
  }, [])

  const sel = routes.find((r) => r.id === selectedId)
  const ox = (box.SW - box.w) / 2
  const oy = (box.SH - box.h) / 2
  const meta = sel
    ? [ROUTE_TYPE_LABEL[sel.type], (sel.pitches?.length ?? 0) > 1 ? `${sel.pitches!.length}피치` : null, sel.lengthM ? `${sel.lengthM}m` : null, sel.bolts ? `볼트 ${sel.bolts}` : null].filter(Boolean).join(' · ')
    : ''

  return createPortal(
    <div className="topo-overlay" role="dialog" aria-modal="true" aria-label={`${title} 개념도 크게 보기`}>
      <div className="fs-bar">
        <b className="fs-title">{title}</b>
        <button className="fs-btn" onClick={() => { zoomAt(1, box.SW / 2, box.SH / 2); setSymScale(1) }} aria-label="원래 크기">
          ⤢
        </button>
        <button className="fs-btn" onClick={() => close()} aria-label="닫기">
          ✕
        </button>
      </div>
      <div
        className="fs-stage"
        ref={stage}
        onPointerDown={onPointerDown}
        onClickCapture={(e) => {
          if (suppress.current) {
            suppress.current = false
            e.stopPropagation()
            e.preventDefault()
          }
        }}
      >
        {box.w > 0 && (
          <div className="fs-content" ref={content} style={{ left: ox, top: oy, width: box.w, height: box.h }}>
            <TopoView topo={topo} routes={routes} selectedId={selectedId} onSelect={onSelect} dimmedIds={dimmedIds} fullscreen extScale={symScale} />
          </div>
        )}
        {!sel && <p className="fs-hint">두 손가락으로 벌려 확대 · 끌어서 이동 · 두 번 톡 치면 확대 · 선이나 번호를 누르면 루트 정보</p>}
      </div>
      <div className="fs-sheet">
        <button className="fs-step" onClick={() => step(-1)} aria-label="이전 루트" disabled={!drawn.length}>
          ‹
        </button>
        {sel ? (
          <div className="fs-route">
            <span className="num" style={{ background: gradeColor(sel.grade) }}>
              {numLabel(sel.number)}
            </span>
            <span className="fs-route-body">
              <b>{sel.name}</b>
              <small>{meta}</small>
            </span>
            <b className="fs-grade" style={{ color: gradeColor(sel.grade) }}>
              {sel.grade}
            </b>
            <button className="fs-list" onClick={() => close(true)}>
              설명 보기
            </button>
          </div>
        ) : (
          <div className="fs-route muted">루트 {drawn.length}개 — 화살표로 하나씩 넘겨 보세요</div>
        )}
        <button className="fs-step" onClick={() => step(1)} aria-label="다음 루트" disabled={!drawn.length}>
          ›
        </button>
      </div>
    </div>,
    document.body,
  )
}
