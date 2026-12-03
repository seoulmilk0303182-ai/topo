import { HashRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import AboutPage from './pages/AboutPage'
import CragPage from './pages/CragPage'
import EditorPage from './pages/EditorPage'
import HomePage from './pages/HomePage'
import RegionPage, { GroupPage } from './pages/RegionPage'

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
          <Route path="editor" element={<EditorPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
