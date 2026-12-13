import { useEffect } from 'react'
import { NavLink, Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { IS_SITE } from '../lib/env'

/** 링크로 다른 화면에 가면 맨 위부터 (뒤로 가기는 브라우저가 위치 복원) */
function ScrollTop() {
  const { pathname } = useLocation()
  const nav = useNavigationType()
  // 화면(pathname)이 바뀔 때만 — 같은 화면에서 ?r= 만 바뀌는(루트 선택) 경우는 그대로 둔다
  useEffect(() => {
    if (nav !== 'POP') window.scrollTo(0, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  return null
}

export default function Layout() {
  return (
    <div className="app">
      <ScrollTop />
      <header className="topbar">
        <NavLink to="/" className="brand">
          <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden>
            <path d="M3 28 L12 9 L17 17 L21 11 L29 28 Z" fill="#ea580c" />
            <path d="M12 9 L14.5 14 L11 15 Z" fill="#fff" />
          </svg>
          <span>바위길</span>
        </NavLink>
        <nav>
          <NavLink to="/" end>
            암장
          </NavLink>
          <NavLink to="/about">데이터 원칙</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      {IS_SITE && (
        <footer className="site-foot">
          <a href="./c/">전체 암장 목록</a> · <a href="./c/single-pitch/">단피치</a> ·{' '}
          <a href="./c/multipitch/">멀티피치</a> · <a href="./c/ridge/">릿지</a>
          <br />
          바위길 (rockrock.kro.kr) — 전국 암벽등반 개념도 · 자연암벽 클라이밍 루트 정보
        </footer>
      )}
    </div>
  )
}
