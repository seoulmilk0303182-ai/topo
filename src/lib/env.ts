/**
 * 빌드 종류별 설정 (.env 또는 빌드 명령 앞에 VITE_...=값).
 *
 *  VITE_APP=1        앱(Capacitor) 빌드: 댓글 없음, 서비스워커 없음, 원격 데이터 갱신 켬
 *  VITE_COMMENTS=0   웹에서도 댓글 숨김 (GitHub Pages 판 — 공유 댓글 저장소가 없으므로)
 *  VITE_DATA_URL     원격 데이터 주소 (끝에 / 포함). 앱 빌드 기본값 = 저장소의 data 브랜치
 *  VITE_KAKAO_KEY    카카오맵 JavaScript 키 (없으면 내장 지도만)
 *  VITE_SITE=1       공개 웹사이트 판: 검색엔진용 암장 목록(c/, scripts/seo.mjs)으로 가는 링크를 보인다
 */
const e = import.meta.env

export const IS_APP = e.VITE_APP === '1'

/** 댓글: 앱 1차 출시에서는 뺀다 (익명 댓글은 신고·차단·필터·연락처가 갖춰진 서버가 있어야 스토어 심사 통과) */
export const COMMENTS_ON = !IS_APP && e.VITE_COMMENTS !== '0'

/** data 브랜치 (GitHub Actions 가 main 에 올릴 때마다 새로 만듦 — .github/workflows/data.yml) */
export const DATA_URL: string = e.VITE_DATA_URL ?? (IS_APP ? 'https://raw.githubusercontent.com/seoulmilk0303182-ai/topo/data/' : '')

export const KAKAO_KEY: string = e.VITE_KAKAO_KEY ?? ''

/** 공개 웹사이트(GitHub Pages) 판인가 — c/ 정적 목록이 함께 올라가는 곳 */
export const IS_SITE = e.VITE_SITE === '1'
