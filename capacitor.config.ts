import type { CapacitorConfig } from '@capacitor/cli'

// 앱(iOS/Android) 설정. 웹 빌드(dist)를 앱 안에 넣는다 — `npm run build:app` 후 `npx cap sync`.
// appId 는 스토어에 처음 올린 뒤에는 바꿀 수 없다 (올리기 전에 원하면 여기와 android/ios 프로젝트에서 바꿀 것).
const config: CapacitorConfig = {
  appId: 'kr.batgil.app',
  appName: '바위길',
  webDir: 'dist',
  backgroundColor: '#fafaf9',
}

export default config
