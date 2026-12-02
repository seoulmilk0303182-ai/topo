import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="app">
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
          <NavLink to="/editor">개념도 만들기</NavLink>
          <NavLink to="/about">데이터 원칙</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
