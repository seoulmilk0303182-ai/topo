/**
 * 사용자 화면용 글 다듬기 — 자료를 어떻게 모으고 그렸는지(출처·판독·책 쪽수 등)는 빼고
 * 등반에 필요한 내용만 남긴다. 원문은 데이터 파일에 그대로 있고, 출처는 화면 아래 '출처'에 있다.
 */

// 이런 문장은 통째로 뺀다 (단 ' — ' 뒤에 실제 내용이 이어지면 그 뒷부분은 남긴다)
const META =
  /선 없음|좌표 없음|선 위치는|책의 표와 그림|책에 (?:없|명시)|책에는|책은 |표에는|표의 |「|」|\d+쪽|판독|이어 붙|배치(?:대로)? ?그|그렸|다시 그림|모은 그림|누르면|개념도 편집기|불일치|로 분류|바닥글|^번호\/|피치 구성은|bolts 는|단일 출처|독립 확인|옮겨 실|옮긴 것|블로그|후기 기준|출처 기준|이 페이지는|개념도.{0,20}(?:확보하지 못|없어|없음|않아)|그림(?:은|이)? 없어|위치 그림|표기되지 않아|목록 순서는|기준으로 그|순서대로 늘어놓|정리했|가이드북과 같|개념도 값|에만 있음|안내문[:의]|난이도표|이 표는|인쇄돼|읽을 수 없|\b[a-z][a-z0-9_]{3,} \d{4}\b/
// 안전에 관한 문장은 출처 얘기가 섞여 있어도 남긴다 (괄호 속 출처만 뺀다)
const SAFETY = /낙석|주의|위험|부서|깨져|깨지|흔들|녹슨|빠짐|헐거|통제|금지|폐쇄|사고/
// 괄호 속 출처 표시: (카페) (alsgh5015) (wskim3278, gksdnfl012) (현장 개념도 표기) (… 기준)
const ID = '[a-z][a-z0-9_]{3,}(?: \\d{4})?'
const SRC_PAREN = new RegExp(`\\s*\\((?:[^()]*(?:블로그|카페|출처|판독|표기|기준|책 |후기|대조)[^()]*|${ID}(?:\\s*[,·]\\s*${ID})*)\\)`, 'g')

function cleanSentence(s: string): string {
  const t = s.replace(SRC_PAREN, '').trim()
  if (!META.test(t) || SAFETY.test(t)) return t
  // 'A 기준 — 실제 내용' / 'A 기준: 실제 내용' → 뒤의 실제 내용만
  for (const sep of [/\s+—\s+/, /[:：]\s+/]) {
    const i = t.search(sep)
    if (i < 0) continue
    const tail = t.slice(i).replace(sep, '')
    const c = cleanSentence(tail)
    if (c) return c
  }
  return ''
}

export function cleanText(text: string | undefined): string | undefined {
  if (!text) return text
  const parts = text.split(/((?<=[.。])\s+|\s+·\s+|\s+‖\s+)/)
  const out: string[] = []
  for (let i = 0; i < parts.length; i += 2) {
    const c = cleanSentence(parts[i])
    if (!c) continue
    if (out.length) out.push(parts[i - 1] ?? ' ')
    out.push(c)
  }
  const r = out.join('').trim()
  return r || undefined
}

const HANGUL = /[가-힣]/
/**
 * 루트 이름의 영어 병기 빼기: '비너스 Venus' → '비너스', '하늘 (Haneul/Sky)' → '하늘',
 * '미상? (Unknown, 빨강)' → '미상? (빨강)'. 한글이 없는 이름은 그대로.
 */
export function cleanName(name: string): string {
  if (!HANGUL.test(name)) return name
  // 바깥에 한글이 없으면 영어가 본래 이름이므로 그대로 ('Happy birthday (생일)', '(이름 없음)')
  if (!HANGUL.test(name.replace(/\([^()]*\)/g, ''))) return name
  let s = name.replace(/\s*\(([^()]*)\)/g, (m, inner: string) => {
    const parts = inner.split(/\s*,\s*/)
    const keep = parts.filter((p) => HANGUL.test(p) || /[一-鿿]/.test(p) || /^[\d.~\-+/× ]+$/.test(p) || /^[A-Za-z]$/.test(p))
    if (keep.length === parts.length) return m
    return keep.length ? ` (${keep.join(', ')})` : ''
  })
  // 끝에 붙은 영어 단어(3글자 이상 단어가 하나라도 있는): '번개 Thunderbolt', 'PC샹그릴라 PC Shangrila'
  s = s.replace(/(?<=[가-힣)?\d])(?:\s+[A-Za-z][A-Za-z.'&-]*(?:\s+\d+)?)+$/, (m) => (/[A-Za-z][a-z]{2,}/.test(m) && !/^\s*(?:[A-Z]\d?|No\.?\s*\d+)$/i.test(m) ? '' : m))
  return s.trim() || name
}
