import { useEffect } from 'react'

const SITE = '바위길'

/** 브라우저 탭·북마크·방문 기록에 보이는 제목. 비우면 사이트 기본 제목 */
export function useTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE}` : `${SITE} — 한국 야외 암장 개념도`
  }, [title])
}
