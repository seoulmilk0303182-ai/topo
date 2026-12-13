/** 검색어 맞추기: 띄어쓰기·가운뎃점·괄호 무시, 초성만 쳐도(ㅇㅅㅂ → 인수봉) 찾기 */
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'

export const normQ = (s: string) => s.toLowerCase().replace(/[\s·.,\-()[\]'"]/g, '')

const chosung = (s: string) =>
  [...s]
    .map((ch) => {
      const c = ch.charCodeAt(0) - 0xac00
      return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch
    })
    .join('')

/** q 는 normQ 를 거친 값. cho: 초성 검색도 받기(암장·산 이름에만 — 루트 이름까지 하면 너무 많이 걸린다) */
export function textMatch(text: string, q: string, cho = false): boolean {
  if (!q) return false
  const t = normQ(text)
  if (t.includes(q)) return true
  return cho && q.length >= 2 && /^[ㄱ-ㅎ]+$/.test(q) && chosung(t).startsWith(q)
}
