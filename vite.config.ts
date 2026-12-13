import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// 상대 경로(base './')로 빌드해야 GitHub Pages 하위 경로와 Capacitor 앱 모두에서 동작한다.
// 앱(Capacitor) 빌드에서는 서비스워커를 끈다 — 앱 안에 파일이 다 들어 있고, 자료 갱신은 src/lib/remoteData.ts 가 맡음
const IS_APP = process.env.VITE_APP === '1'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      disable: IS_APP,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'topos/*.svg'],
      manifest: {
        name: '바위길 — 한국 야외 암장 개념도',
        short_name: '바위길',
        description: '한국 야외 암장 루트와 개념도를 한눈에',
        lang: 'ko',
        theme_color: '#ea580c',
        background_color: '#fafaf9',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // 검색엔진용 정적 페이지(c/…, scripts/seo.mjs)는 앱 화면으로 바꿔치지 않는다
        navigateFallbackDenylist: [/\/c\//, /\.(xml|txt)$/],
        // 산속에서도 이미 본 지도 타일은 보이도록 캐시
        runtimeCaching: [
          {
            // 개념도 배경 그림: 한 번 본 암장은 산에서 신호가 없어도 그대로 보이게
            urlPattern: ({ url }) => url.pathname.includes('/topos/') && url.pathname.endsWith('.webp'),
            handler: 'CacheFirst',
            options: { cacheName: 'topo-images', expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 120 } },
          },
          {
            urlPattern: /^https:\/\/[abc]\.tile\.openstreetmap\.org\//,
            handler: 'CacheFirst',
            options: { cacheName: 'osm-tiles', expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
        ],
      },
    }),
  ],
})
