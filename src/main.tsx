import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { DATA_URL } from './lib/env'
import { initData } from './lib/store'

const start = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

// 앱: 받아 둔 새 자료가 있으면 먼저 읽고 시작 (오래 걸리면 앱에 든 자료로 먼저 시작)
if (DATA_URL) void Promise.race([initData(), new Promise((r) => setTimeout(r, 800))]).finally(start)
else start()
