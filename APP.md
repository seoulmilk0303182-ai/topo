# 바위길 앱 (iOS · Android)

웹과 같은 코드를 Capacitor 로 감싼 앱. `android/`, `ios/` 가 네이티브 프로젝트다.

## 앱 빌드가 웹과 다른 점 (`VITE_APP=1`, `src/lib/env.ts`)

| | 웹 (claude.ai 아티팩트) | 앱 |
|---|---|---|
| 댓글 | 있음 | **없음** — 익명 댓글은 신고·차단·금칙어 필터·연락처를 갖춘 서버가 필요 (스토어 UGC 규정). 서버를 붙이면 `src/lib/comments.ts` 교체 후 켬 |
| 서비스워커 | 있음 (PWA) | 없음 (파일이 앱 안에 들어 있음) |
| 자료 갱신 | 사이트 재게시 | `data` 브랜치에서 바뀐 암장만 받음 (아래) |
| 지도 | 내장 지도 + OSM 타일 | 카카오맵 (키가 있을 때) / 없으면 내장 지도만 |
| 위치 | 쓰지 않음 | 쓰지 않음 (위치 권한 요청 없음) |

## 자료 갱신 (앱 심사 없이)

1. 자료(`src/data/...`)를 고쳐 main 에 올린다.
2. `.github/workflows/data.yml` 이 `npm run data` 를 돌려 결과(`manifest.json`, `index.json`, `c/*.json`, `topos/`)를
   `data` 브랜치에 통째로 올린다.
3. 앱은 켤 때·다시 볼 때 `https://raw.githubusercontent.com/<저장소>/data/manifest.json` 을 확인해 바뀐 암장만 받고
   IndexedDB 에 저장한다 (산에서 인터넷이 없어도 보임). 받기 실패·이상한 자료면 앱에 든 자료를 쓴다.
   앱 업데이트로 들어온 자료가 더 새것이면 앱 자료를 쓴다 (`manifest.at` 비교).

화면·기능(코드)을 바꾼 것은 이 방법으로 안 바뀐다 — 그건 스토어 업데이트. (Apple 지침 2.5.2: 받은 자료는 화면에 보여 줄 내용일 뿐 코드가 아니므로 괜찮음)

## 카카오맵 키

1. https://developers.kakao.com → 내 애플리케이션 → 앱 추가 → 앱 키의 **JavaScript 키** 복사.
2. 앱 설정 > 플랫폼 > Web 에 도메인 등록: `https://localhost` (Android 앱), `capacitor://localhost` (iOS 앱), 웹 주소가 있으면 그것도.
3. 카카오맵 API 사용 설정을 켠다 (2026-07-21 이후 새 앱은 심사 없이 켜짐).
4. 저장소 최상위에 `.env` 파일: `VITE_KAKAO_KEY=복사한키` (JavaScript 키는 원래 공개되는 값이라 커밋해도 됨. 등록한 도메인에서만 동작).
5. 무료 사용량은 앱 관리 > 통계 > 쿼터에서 확인. 넘으면 지도가 안 뜨고 내장 지도로 바뀐다.

키가 등록 도메인에 안 맞거나 못 불러오면 자동으로 내장 지도(시·도 경계 + 암장 점)로 보인다.

## 빌드

Node 24 이상 필요 (Capacitor CLI).

```bash
npm run build:app      # VITE_APP=1 웹 빌드 + cap sync
```

- **Android**: `cd android && ./gradlew assembleDebug` → `android/app/build/outputs/apk/debug/app-debug.apk` (시험용, 바로 설치 가능).
  스토어용은 `./gradlew bundleRelease` + 서명 키(keystore) — 키는 잃어버리면 업데이트를 못 올리니 따로 보관, 저장소에 올리지 말 것.
- **iOS**: Mac + Xcode 필요. `npx cap open ios` → Signing 에서 팀 선택 → Product > Archive → App Store Connect 업로드.
  Mac 이 없으면 클라우드 빌드(Codemagic, Ionic Appflow, GitHub Actions macOS 러너) 사용.

## 스토어 비용 (2026-12 확인)

| 스토어 | 비용 | 비고 |
|---|---|---|
| Apple App Store | 연 $99 (Apple Developer Program) | 무료 방법 없음. 개인은 수수료 면제 대상 아님(비영리·교육·정부 기관만) |
| Google Play | 1회 $25 | 개인 계정은 출시 전 테스터 12명이 14일 시험하는 비공개 테스트 필요 |
| Samsung Galaxy Store | 무료 (가입비·연회비 없음) | 판매자 등록 필요 |
| ONE store | 등록비 확인 필요 | |
| APK 직접 배포 (GitHub Releases 등) | 무료 | 설치 시 "출처를 알 수 없는 앱" 허용 필요 |
| iOS 무료 대안 | PWA | 사파리에서 웹 주소 열고 "홈 화면에 추가" |

## 심사 준비물

- 개인정보 처리방침 주소: [PRIVACY.md](PRIVACY.md) (GitHub 에서 보이는 주소를 그대로 써도 됨)
- 앱 설명·스크린샷·아이콘(1024px: `ios/App/App/Assets.xcassets/AppIcon.appiconset`)
- 책 자료 사용 허가 확인 (받음 — 2026-12)
- appId `kr.batgil.app` (`capacitor.config.ts`) — 처음 올린 뒤에는 못 바꿈
