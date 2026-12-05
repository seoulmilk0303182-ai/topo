import { lazy, Suspense } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import AboutPage from './pages/AboutPage'
import CragPage from './pages/CragPage'
import HomePage from './pages/HomePage'
import RegionPage, { GroupPage } from './pages/RegionPage'

// three.js 가 커서 3D 보기는 따로 불러온다
const Crag3DPage = lazy(() => import('./pages/Crag3DPage'))
// 편집기는 쓰는 사람만
const EditorPage = lazy(() => import('./pages/EditorPage'))

/**
 * HashRouter: 정적 호스팅(GitHub Pages 등)과 Capacitor 앱 래핑 모두에서
 * 서버 설정 없이 동작하도록 해시 라우팅을 사용한다.
 */
export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="r/:region" element={<RegionPage />} />
          <Route path="r/:region/:group" element={<GroupPage />} />
          <Route path="crag/:id" element={<CragPage />} />
          <Route
            path="crag/:id/3d"
            element={
              <Suspense fallback={<p className="muted">3D 불러오는 중…</p>}>
                <Crag3DPage />
              </Suspense>
            }
          />
          <Route
            path="editor"
            element={
              <Suspense fallback={<p className="muted">편집기 불러오는 중…</p>}>
                <EditorPage />
              </Suspense>
            }
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
